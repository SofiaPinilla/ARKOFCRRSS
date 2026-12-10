import json, subprocess, sys, base64, os, math, threading, http.server, socketserver, functools, time
import numpy as np
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(__file__))
from specs3d import F5, F7, DEMO, F7POS, F5_25, F5_26, F5_27
from specs_pov import POV01
from specs_dic3d import V as VD3
from specs_1320 import V as V1320
VD3 = {**VD3, **V1320}

ROOT = os.path.dirname(os.path.abspath(__file__))
SR = 44100; FPS = 30

def sh(cmd):
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

def load_wav(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def resolve_positions(spec):
    cur = dict(spec.get('base', {}))
    for sc in spec['scenes']:
        if isinstance(sc.get('pos'), dict):
            cur = {k: list(v) for k, v in sc['pos'].items()}
        sc['pos'] = {k: list(v) for k, v in cur.items()}
        ms = sorted(sc.get('moves', []), key=lambda m: m['t0'])
        last = {}
        for m in ms:
            if 'to' in m:
                last[m['id']] = (list(cur.get(m['id'], m['to'])), list(m['to'])); cur[m['id']] = list(m['to'])
        for m in ms:   # persecuciones: acaban pegadas a su marca, algo por detrás (aprox. de la posición final)
            if 'chase' in m and m['chase'] in cur:
                tx, tz = cur[m['chase']]; a, b = last.get(m['chase'], ([tx - 1, tz], [tx, tz]))
                hx, hz = b[0] - a[0], b[1] - a[1]; hn = (hx * hx + hz * hz) ** .5 or 1
                back = (m.get('off') or [.9, 0])[0]
                cur[m['id']] = [tx - hx / hn * back, tz - hz / hn * back]
        sc.setdefault('me', spec.get('me'))
        sc.setdefault('attackDir', 1)

def synth_music(dur, bpm=104, seed=3):
    rng = np.random.default_rng(seed)
    n = int(dur * SR); t = np.arange(n) / SR; out = np.zeros(n, np.float32)
    beat = 60 / bpm
    def env(length, decay):
        tt = np.arange(int(length * SR)) / SR; return np.exp(-tt * decay)
    # bombo
    for b in np.arange(0, dur, beat):
        i = int(b * SR); L = int(.35 * SR); tt = np.arange(L) / SR
        f = 120 * np.exp(-tt * 18) + 45
        k = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 9)
        out[i:i + L] += k[:max(0, min(L, n - i))] * .9
    # caja / palmas en 2 y 4
    for b in np.arange(beat, dur, 2 * beat):
        i = int(b * SR); L = int(.2 * SR)
        s = rng.standard_normal(L) * env(.2, 22)
        out[i:i + L] += s[:max(0, min(L, n - i))] * .35
    # hi-hat corcheas
    for b in np.arange(0, dur, beat / 2):
        i = int(b * SR); L = int(.05 * SR)
        h = np.diff(rng.standard_normal(L + 1)) * env(.05, 70)
        out[i:i + L] += h[:max(0, min(L, n - i))] * .12
    # bajo y pad (La m - Fa - Do - Sol)
    roots = [55.0, 43.65, 65.41, 49.0]
    bar = 4 * beat
    for bi, b in enumerate(np.arange(0, dur, bar)):
        r = roots[bi % 4]
        for s in range(8):
            i = int((b + s * beat / 2) * SR); L = int(beat / 2 * SR)
            tt = np.arange(L) / SR
            note = np.sign(np.sin(2 * np.pi * r * tt)) * .5 + np.sin(2 * np.pi * r * tt)
            out[i:i + L] += (note * np.exp(-tt * 6) * .18)[:max(0, min(L, n - i))]
        i = int(b * SR); L = int(bar * SR); tt = np.arange(L) / SR
        pad = sum(np.sin(2 * np.pi * r * 4 * m * tt + m) for m in (1, 1.2, 1.5)) * .03 * (1 - np.exp(-tt * 3))
        out[i:i + L] += pad[:max(0, min(L, n - i))]
    return out

def whoosh(length=.5, seed=1):
    rng = np.random.default_rng(seed); L = int(length * SR)
    noise = rng.standard_normal(L)
    tt = np.linspace(0, 1, L); envl = np.sin(np.pi * tt) ** 2
    # filtro paso bajo que barre
    out = np.zeros(L); a = 0
    for i in range(L):
        c = .02 + .5 * tt[i]; a += c * (noise[i] - a); out[i] = a
    return (out * envl * .9).astype(np.float32)

def build_audio(spec, wav_out):
    if not spec.get('audio'):
        durs = spec['durs']; total = sum(durs)
        mix = synth_music(total + .5)[:int(total * SR)] * .6
        w = whoosh(); start = 0
        for d in durs[:-1]:
            start += d; i = int((start - .25) * SR); mix[i:i + len(w)] += w[:len(mix) - i] * .5
        fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
        raw = os.path.join(ROOT, 'audio', spec['id'] + '_raw.f32'); mix.astype(np.float32).tofile(raw)
        sh(['ffmpeg', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', wav_out])
        return durs
    v = load_wav(os.path.join(ROOT, spec['audio']))
    cuts, pads = spec['cuts'], spec['pads']
    segs, durs = [], []
    for i in range(len(cuts) - 1):
        a, b = int(cuts[i] * SR), int(min(cuts[i + 1], len(v) / SR) * SR)
        s = v[a:b]; s = np.concatenate([s, np.zeros(int(pads[i] * SR), np.float32)])
        segs.append(s); durs.append(len(s) / SR)
    voice = np.concatenate(segs)
    total = len(voice) / SR
    music = synth_music(total + .5)[:len(voice)]
    # ducking
    envv = np.abs(voice); k = int(.15 * SR)
    sm = np.convolve(envv, np.ones(k) / k, mode='same')
    duck = np.where(sm > .01, .32, .75).astype(np.float32)
    duck = np.convolve(duck, np.ones(k) / k, mode='same')
    mix = voice * 1.0 + music * duck * .55
    # whooshes en transiciones
    w = whoosh(); start = 0
    for j, d in enumerate(durs[:-1]):
        start += d; i = int((start - .25) * SR)
        if not spec['scenes'][j + 1].get('noWipe'): mix[i:i + len(w)] += w[:len(mix) - i] * .5
    # sonido de cinta rebobinando en las escenas «VOLVAMOS»
    start = 0
    for j, d in enumerate(durs):
        if spec['scenes'][j].get('rewind'):
            L = int(min(d, 1.6) * SR); tt = np.arange(L) / SR; f = 900 - 500 * tt / max(tt[-1], .01)
            rw = (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .5 + np.random.randn(L) * .25) * np.exp(-((tt - tt[-1] / 2) ** 2) / (2 * (tt[-1] / 2.5) ** 2))
            i = int(start * SR); mix[i:i + L] += (rw.astype(np.float32) * .18)[:max(0, min(L, len(mix) - i))]
        start += d
    # tic-tac de la cuenta atrás en las pausas
    start = 0
    for j, d in enumerate(durs):
        if spec['scenes'][j].get('freeze'):
            for q in range(int(d)):
                i = int((start + q) * SR); L = int(.06 * SR); tt = np.arange(L) / SR
                tick = (np.sin(2 * np.pi * 1900 * tt) * np.exp(-tt * 90)).astype(np.float32) * .5
                mix[i:i + L] += tick[:max(0, min(L, len(mix) - i))]
        start += d
    fade = int(.6 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
    raw = os.path.join(ROOT, 'audio', spec['id'] + '_raw.f32')
    mix.astype(np.float32).tofile(raw)
    sh(['ffmpeg', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-ac', '2', wav_out])
    return durs

def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    handler.log_message = lambda *a: None
    httpd = socketserver.TCPServer(('127.0.0.1', 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd.server_address[1]

def render(spec, frames_only=None, out_dir='out'):
    os.makedirs(os.path.join(ROOT, out_dir), exist_ok=True)
    wav = os.path.join(ROOT, out_dir, spec['id'] + '.wav')
    durs = build_audio(spec, wav)
    resolve_positions(spec)
    start = 0
    for sc, d in zip(spec['scenes'], durs):
        sc['start'] = start; sc['dur'] = d; start += d
    total = start
    js = {k: spec.get(k) for k in ('sportLabel', 'pitch', 'ids', 'scenes', 'roles')}
    port = serve()
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'])
        pg = br.new_page(viewport={'width': 1080, 'height': 1920})
        pg.on('console', lambda m: print('[js]', m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: print('[pageerror]', e))
        pg.goto(f'http://127.0.0.1:{port}/render.html'); pg.wait_for_function('window.ready === true')
        pg.evaluate('s => window.setup(s)', js)
        n = int(total * FPS)
        if frames_only is not None:
            for f in frames_only:
                # avanzar estado (fases) de forma aproximada: renderizar frames previos cercanos
                for g in range(max(0, f - 8), f):
                    pg.evaluate(f'window.frame({g})')
                d = pg.evaluate(f'window.frame({f})')
                open(os.path.join(ROOT, out_dir, f'{spec["id"]}_f{f}.jpg'), 'wb').write(base64.b64decode(d.split(',')[1]))
            br.close(); return
        mp4 = os.path.join(ROOT, out_dir, spec['id'] + '.mp4')
        ff = subprocess.Popen(['ffmpeg', '-y', '-f', 'image2pipe', '-framerate', str(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', wav,
                               '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                               '-shortest', '-movflags', '+faststart', mp4], stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
        t0 = time.time()
        for f in range(n):
            d = pg.evaluate(f'window.frame({f})')
            ff.stdin.write(base64.b64decode(d.split(',')[1]))
            if f % 150 == 0: print(spec['id'], f, '/', n, f'{time.time() - t0:.0f}s', flush=True)
        ff.stdin.close(); ff.wait(); br.close()
        print('OK', mp4, f'{total:.1f}s')

if __name__ == '__main__':
    which = sys.argv[1]
    spec = VD3.get(which) or {'f5': F5, 'f7': F7, 'demo': DEMO, 'f7pos': F7POS, 'f5_25': F5_25, 'f5_26': F5_26, 'f5_27': F5_27, 'pov01': POV01}[which]
    if len(sys.argv) > 2:
        render(spec, frames_only=[int(x) for x in sys.argv[2].split(',')], out_dir='test')
    else:
        render(spec)

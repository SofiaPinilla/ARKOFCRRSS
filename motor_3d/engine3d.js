// ArkoFC · motor 3D (three.js) para reels 1080x1920
import * as THREE from './node_modules/three/build/three.module.js';

const W = 1080, H = 1920, FPS = 30;
const LIME = '#C6FB02', GOLD = '#FFD400';

// ---------- utilidades ----------
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

let S, renderer, scene, camera, cv3, out, ctx, sun, camState = null;
let players = {}, ball, ring, zoneMeshes = [], coneMesh;
const runPhase = {}; const lastPos = {};

// ---------- texturas ----------
function grassTexture(L, Wd, sport) {
  const ppm = 96, cw = Math.round(L * ppm), ch = Math.round(Wd * ppm);
  const c = document.createElement('canvas'); c.width = cw; c.height = ch;
  const g = c.getContext('2d');
  const stripes = sport === 'f7' ? 14 : 10;
  for (let i = 0; i < stripes; i++) {
    g.fillStyle = i % 2 ? '#3d8f45' : '#459b4c';
    g.fillRect(i * cw / stripes, 0, cw / stripes + 1, ch);
  }
  const r = rng(7);
  for (let i = 0; i < 60000; i++) {
    g.fillStyle = r() < .5 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.04)';
    g.fillRect(r() * cw, r() * ch, 2, 2);
  }
  const X = m => (m + L / 2) * ppm, Z = m => (m + Wd / 2) * ppm;
  g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 0.12 * ppm;
  const lw = g.lineWidth / 2;
  g.strokeRect(lw, lw, cw - 2 * lw, ch - 2 * lw);
  g.beginPath(); g.moveTo(cw / 2, 0); g.lineTo(cw / 2, ch); g.stroke();
  const cr = sport === 'f7' ? 6 : 3;
  g.beginPath(); g.arc(cw / 2, ch / 2, cr * ppm, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(cw / 2, ch / 2, .2 * ppm, 0, Math.PI * 2); g.fill();
  for (const s of [-1, 1]) {
    const gx = s * L / 2;
    if (sport === 'f5') {
      // área en D (6 m)
      const R = 6 * ppm, cx = X(gx);
      g.beginPath();
      g.arc(cx, Z(-1.5), R, s < 0 ? -Math.PI / 2 : Math.PI / 2, s < 0 ? 0 : Math.PI, false);
      g.lineTo(cx + (s < 0 ? R : -R), Z(1.5));
      g.arc(cx, Z(1.5), R, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI / 2 : Math.PI * 1.5, false);
      g.stroke();
      g.beginPath(); g.arc(X(gx - s * 6), Z(0), .18 * ppm, 0, 7); g.fill();
    } else {
      const d = 10, w = 24;
      g.strokeRect(s < 0 ? X(gx) : X(gx - d), Z(-w / 2), d * ppm, w * ppm);
      g.strokeRect(s < 0 ? X(gx) : X(gx - 4), Z(-5), 4 * ppm, 10 * ppm);
      g.beginPath(); g.arc(X(gx - s * 8), Z(0), .18 * ppm, 0, 7); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// Balón clásico (icosaedro truncado): 12 pentágonos negros y 20 hexágonos blancos con costuras.
// Se pinta en una textura equirectangular comprobando, para cada píxel, si cae dentro del pentágono
// del vértice del icosaedro más cercano (vértices del pentágono a 1/3 de cada arista).
function ballTexture() {
  const TW = 1024, TH = 512, c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const g = c.getContext('2d'), img = g.createImageData(TW, TH), d = img.data;
  const ph = (1 + Math.sqrt(5)) / 2, raw = [[-1, ph, 0], [1, ph, 0], [-1, -ph, 0], [1, -ph, 0], [0, -1, ph], [0, 1, ph], [0, -1, -ph], [0, 1, -ph], [ph, 0, -1], [ph, 0, 1], [-ph, 0, -1], [-ph, 0, 1]];
  const V = raw.map(v => { const n = Math.hypot(...v); return v.map(x => x / n); });
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  // para cada vértice: los 5 vecinos → vértices del pentágono en el plano tangente, ordenados por ángulo
  const pent = V.map(v => {
    const nb = V.filter(w => w !== v).sort((a, b) => dot(b, v) - dot(a, v)).slice(0, 5);
    const ex = Math.abs(v[0]) < .9 ? [1, 0, 0] : [0, 1, 0];
    let e1 = [ex[0] - v[0] * dot(ex, v), ex[1] - v[1] * dot(ex, v), ex[2] - v[2] * dot(ex, v)]; const n1 = Math.hypot(...e1); e1 = e1.map(x => x / n1);
    const e2 = [v[1] * e1[2] - v[2] * e1[1], v[2] * e1[0] - v[0] * e1[2], v[0] * e1[1] - v[1] * e1[0]];
    const pts = nb.map(w => { const q = [v[0] + (w[0] - v[0]) / 3, v[1] + (w[1] - v[1]) / 3, v[2] + (w[2] - v[2]) / 3]; const k = 1 / dot(q, v); return [dot(q, e1) * k, dot(q, e2) * k]; })
      .sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0]));
    return { v, e1, e2, pts };
  });
  const NB = V.map(v => V.map((w, i) => [i, dot(v, w)]).filter(([i, dd]) => dd < .999).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([i]) => i));
  const CR = V.map(a => V.map(b => { const c2 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; const n = Math.hypot(...c2) || 1; return c2.map(x => x / n); }));
  const edgeDist = (P, x, y) => { let m = 1e9, inside = true; for (let i = 0; i < 5; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % 5]; const ex2 = bx - ax, ey2 = by - ay, L = Math.hypot(ex2, ey2); const cr = (ex2 * (y - ay) - ey2 * (x - ax)) / L; if (cr < 0) inside = false; m = Math.min(m, Math.abs(cr)); } return [inside, m]; };
  for (let j = 0; j < TH; j++) {
    const lat = Math.PI / 2 - (j + .5) / TH * Math.PI;
    for (let i = 0; i < TW; i++) {
      const lon = (i + .5) / TW * Math.PI * 2 - Math.PI;
      // misma convención que SphereGeometry de three.js (u → ángulo phi alrededor de y)
      const P = [-Math.cos(lat) * Math.cos(lon + Math.PI), Math.sin(lat), Math.cos(lat) * Math.sin(lon + Math.PI)];
      let best = 0, bd = -2; for (let q = 0; q < 12; q++) { const dd = dot(P, V[q]); if (dd > bd) { bd = dd; best = q; } }
      const pe = pent[best], k = 1 / bd, x = dot(P, pe.e1) * k, y = dot(P, pe.e2) * k;
      const [inside, m] = edgeDist(pe.pts, x, y);
      // costuras de los hexágonos: líneas en los bordes de cada cara (aprox. por cercanía al punto medio entre vértices)
      let col = inside ? 28 : 244;
      if (m < .009) col = inside ? 28 : 150;
      if (!inside) {   // costura hexágono-hexágono = tercio central de cada arista del icosaedro
        for (const nb of NB[best]) { const n = CR[best][nb]; if (Math.abs(dot(P, n)) < .008 && dot(P, V[nb]) > .45) { col = 165; break; } }
      }
      const o = (j * TW + i) * 4; d[o] = d[o + 1] = d[o + 2] = col; d[o + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// Valla LED: dos paneles (lima/negro y negro/blanco) que se repiten a lo largo del muro.
// En cada fotograma se desliza un panel hacia la izquierda cada BOARD_STEP s, como la publicidad real de los estadios.
const BOARD_PANEL_M = 9, BOARD_STEP = 2.6, BOARD_SLIDE = .55;
let boardTex = null, boardRepeat = 1; const boardTexs = [];
function boardTexture() {
  const PW = 1440, PH = 144, c = document.createElement('canvas'); c.width = PW * 2; c.height = PH;
  const g = c.getContext('2d'); g.textBaseline = 'middle'; g.textAlign = 'center';
  const txt = 'PARTIDOS DE FÚTBOL CASTELLÓN';
  const panels = [['#C6FB02', '#0b0d0c'], ['#0b0d0c', '#ffffff']];
  panels.forEach(([bg, fg], i) => {
    const x0 = i * PW; g.fillStyle = bg; g.fillRect(x0, 0, PW, PH);
    let fs = 96; g.font = `italic ${fs}px Anton`; while (g.measureText(txt).width > PW - 140) { fs -= 2; g.font = `italic ${fs}px Anton`; }
    g.fillStyle = fg; g.fillText(txt, x0 + PW / 2, PH / 2 + 4);
    // balón y franja de color en los extremos del panel
    g.fillStyle = i ? '#C6FB02' : '#0b0d0c'; g.fillRect(x0, 0, 10, PH); g.fillRect(x0 + PW - 10, 0, 10, PH);
    // rejilla de píxeles LED
    g.fillStyle = 'rgba(0,0,0,0.13)'; for (let y = 0; y < PH; y += 6) g.fillRect(x0, y, PW, 2);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function boardOffset(t) {
  // paso n completado + fracción del deslizamiento en curso (ease)
  const n = Math.floor(t / BOARD_STEP), f = clamp((t - n * BOARD_STEP) / BOARD_SLIDE, 0, 1);
  return (n + ease(f)) * .5;   // medio ciclo de textura = un panel
}
function windowTexture(seed) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#8e9a90'; g.fillRect(0, 0, 64, 128);
  const r = rng(seed);
  for (let y = 8; y < 120; y += 18) for (let x = 6; x < 60; x += 15) {
    g.fillStyle = r() < .3 ? '#6f7c78' : '#55625f'; g.fillRect(x, y, 9, 11);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------- escenario ----------
function buildStadium() {
  const { L, Wd, sport } = S.pitch;
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });
  // césped exterior
  const outer = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), lam(0x2f6f37));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -0.01; outer.receiveShadow = true; scene.add(outer);
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(L, Wd), new THREE.MeshLambertMaterial({ map: grassTexture(L, Wd, sport) }));
  pitch.rotation.x = -Math.PI / 2; pitch.receiveShadow = true; scene.add(pitch);

  // porterías
  const gw = sport === 'f7' ? 6 : 3, gh = sport === 'f7' ? 2 : 2, gd = 1.2;
  const postM = lam(0xffffff, { flatShading: false });
  for (const s of [-1, 1]) {
    const gx = s * L / 2, grp = new THREE.Group();
    const mk = (geo, x, y, z, rz = 0, rx = 0) => { const m = new THREE.Mesh(geo, postM); m.position.set(x, y, z); m.rotation.z = rz; m.rotation.x = rx; m.castShadow = true; grp.add(m); };
    const pg = new THREE.CylinderGeometry(.06, .06, gh, 8);
    mk(pg, 0, gh / 2, -gw / 2); mk(pg, 0, gh / 2, gw / 2);
    mk(new THREE.CylinderGeometry(.06, .06, gw, 8), 0, gh, 0, 0, Math.PI / 2);
    // red
    const pts = [];
    const bx = s * gd;
    for (let i = 0; i <= 12; i++) { const z = -gw / 2 + gw * i / 12; pts.push(0, gh, z, bx, gh * .8, z); pts.push(bx, gh * .8, z, bx, 0, z); }
    for (let j = 0; j <= 6; j++) { const y = gh * j / 6; pts.push(bx, y * .8 + (y > 0 ? 0 : 0), -gw / 2, bx, y * .8, gw / 2); }
    for (const z of [-gw / 2, gw / 2]) for (let i = 0; i <= 6; i++) { const f = i / 6; pts.push(bx * f, gh - gh * .2 * f, z, bx * f, 0, z); }
    const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    grp.add(new THREE.LineSegments(ng, new THREE.LineBasicMaterial({ color: 0xdddddd, transparent: true, opacity: .75 })));
    grp.position.set(gx, 0, 0); scene.add(grp);
  }

  // vallas LED y gradas en U (lado lejano + fondos) con las esquinas redondeadas
  const zWall = -Wd / 2 - 3;
  const bt = boardTexture(); boardTex = bt;
  buildBowl(lam);
  const r = rng(11), m4 = new THREE.Matrix4();
  // árboles
  const nt = 70, trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.18, .25, 3, 5), lam(0x5a4a3a), nt);
  const crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.4, 0), lam(0xffffff), nt);
  const tg = [0x3e6b4a, 0x4d7a55, 0x355e40, 0x5a8460, 0x44704d];
  for (let i = 0; i < nt; i++) {
    const x = -L / 2 - 40 + i / nt * (L + 80) + r() * 2, z = zWall - 12 - r() * 6, s = .8 + r() * .7;
    m4.makeTranslation(x, 1.5, z); trunks.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, 3.6 + s * 1.4, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r() * 3, r())), new THREE.Vector3(s, s * 1.15, s));
    crowns.setMatrixAt(i, m4); crowns.setColorAt(i, new THREE.Color(tg[Math.floor(r() * tg.length)]));
  }
  scene.add(trunks, crowns);
  // edificios
  for (let i = 0; i < 16; i++) {
    const w = 8 + r() * 8, h = 14 + r() * 16, x = -L / 2 - 50 + i * ((L + 100) / 16) + r() * 3;
    const tex = windowTexture(i); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 6, h / 10);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8), new THREE.MeshLambertMaterial({ map: tex }));
    b.position.set(x, h / 2, zWall - 30 - r() * 10); scene.add(b);
  }
  // torres de luz
  for (const x of [0]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(.15, .2, 16, 6), lam(0x8a918c)); p.position.set(x, 8, zWall - 9); scene.add(p);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1, .4), lam(0x5c625e)); hd.position.set(x, 16, zWall - 9); scene.add(hd);
  }
  if (S.scenes.some(sc => sc.pov)) buildFullStadium(lam);
  // banquillo (lado cercano)
  const bench = new THREE.Mesh(new THREE.BoxGeometry(6, .5, .6), lam(0x8c938e)); bench.position.set(-6, .25, Wd / 2 + 3.2); bench.castShadow = true; scene.add(bench);
}



// ---------- público que vota (A/B) o celebra el gol con carteles ----------
const crowdSigns = []; let signTex = null; const farHeads = [];
function signTexture(txt, bg, fg) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 180; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 180); g.lineWidth = 12; g.strokeStyle = '#0b0b0b'; g.strokeRect(6, 6, 244, 168);
  g.fillStyle = fg; g.font = `italic ${txt.length > 2 ? 92 : 140}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 98);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function addSigns(parent, heads, seed) {
  if (!signTex) signTex = { A: signTexture('A', '#ffffff', '#0b0b0b'), B: signTexture('B', '#C6FB02', '#0b0b0b'), G: signTexture('¡GOL!', '#C6FB02', '#0b0b0b') };
  const r = rng(seed * 13 + 1), geo = new THREE.PlaneGeometry(.62, .44);
  const selA = [], selB = [];
  for (const h of heads) { const q = r(); if (q < .13) selA.push([...h, r() * 6.28]); else if (q < .3) selB.push([...h, r() * 6.28]); }
  const mk = (sel, tex) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }), Math.max(1, sel.length)); m.count = sel.length; m.visible = false; m.frustumCulled = false; parent.add(m); return m; };
  crowdSigns.push({ A: mk(selA, signTex.A), B: mk(selB, signTex.B), selA, selB });
}
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _sc = new THREE.Vector3(1, 1, 1);
function updateSigns(mode, t, k) {
  for (const cs of crowdSigns) {
    for (const [mesh, sel, key] of [[cs.A, cs.selA, 'A'], [cs.B, cs.selB, 'B']]) {
      mesh.visible = mode !== 'none' && sel.length > 0; if (!mesh.visible) continue;
      mesh.material.map = mode === 'gol' ? signTex.G : signTex[key];
      for (let i = 0; i < sel.length; i++) {
        const [x, y, z, ph] = sel[i], up = clamp(k * 1.4 - (ph / 6.28) * .4, 0, 1);
        const bob = (mode === 'gol' ? .16 : .07) * Math.abs(Math.sin(t * (mode === 'gol' ? 9 : 5) + ph));
        _v.set(x, y + .2 + .55 * easeOutBack(up) + bob * up, z + .05); _q.setFromAxisAngle(new THREE.Vector3(0, 0, 1), .12 * Math.sin(t * 3 + ph) * up);
        _sc.setScalar(Math.max(.001, up)); _m4.compose(_v, _q, _sc); mesh.setMatrixAt(i, _m4);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
}

// ---------- estadio completo (POV): gradas con público en los 4 lados, vallas, torres, cielo y paisaje ----------
function makeStand(len, steps, seed, lam) {
  const grp = new THREE.Group(); const r = rng(seed);
  for (let i = 0; i < steps; i++) {
    const h = .55 * (i + 1) + .5;
    const st = new THREE.Mesh(new THREE.BoxGeometry(len, h, 1.1), lam(i % 2 ? 0x6b7570 : 0x76807a));
    st.position.set(0, h / 2, -1.2 - i * 1.1); st.receiveShadow = true; grp.add(st);
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(len, 6.5, .4), lam(0x5a6460)); back.position.set(0, 3.25, -1.2 - steps * 1.1); grp.add(back);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(len, .3, steps * 1.1 + 1.5), lam(0x4b5350)); roof.position.set(0, 6.6, -1.2 - steps * 1.1 / 2); grp.add(roof);
  const n = Math.floor(len * steps * 1.8);
  const bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(.42, .62, .3), lam(0xffffff), n), heads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.14, 0), lam(0xffffff), n);
  const pal = [0x3c4a5c, 0x5b4a3e, 0x6e7781, 0x2f3d33, 0x8a7d6b, 0x47505e, 0x9a9e9a, 0x5c3f3f, 0x394a6b, 0xb7b0a2, 0xC6FB02, 0xd0d0d0];
  const skins = [0xe0b48f, 0xc99470, 0x8d5a3b, 0xf0c8a4]; const m4 = new THREE.Matrix4(); let k = 0; const hs = [];
  for (let i = 0; i < steps; i++) {
    const y = .55 * (i + 1) + .5, z = -1.2 - i * 1.1;
    for (let x = -len / 2 + .6; x < len / 2 - .6 && k < n; x += .55 + r() * .45) {
      if (r() < .1) continue;
      m4.makeTranslation(x + r() * .1, y + .32, z + (r() - .5) * .2); bodies.setMatrixAt(k, m4); bodies.setColorAt(k, new THREE.Color(pal[Math.floor(r() * pal.length)]));
      m4.makeTranslation(x, y + .78, z); heads.setMatrixAt(k, m4); heads.setColorAt(k, new THREE.Color(skins[Math.floor(r() * skins.length)])); hs.push([x, y + .78, z]); k++;
    }
  }
  bodies.count = heads.count = k; grp.add(bodies, heads); addSigns(grp, hs, seed);
  return grp;
}

// Estadio en U: grada lateral lejana + gradas de fondo detrás de las porterías, unidas por esquinas curvas
// (cada escalón sigue un rectángulo de esquinas redondeadas). Vallas LED: lateral y fondos se juntan en ángulo
// recto justo en la esquina, sin cruzarse. El lado cercano queda libre (banquillo, cámara).
function buildBowl(lam) {
  const { L, Wd } = S.pitch;
  const a = L / 2 + 3, b = Wd / 2 + 3, zN = Wd / 2 + 6, STEPS = 6;
  const mkBoard = (len, x, z, ry) => {
    const t = boardTex.clone(); t.needsUpdate = true; t.repeat.set(len / (2 * BOARD_PANEL_M), 1);
    if (boardTexs.length || x || z) boardTexs.push(t); else { boardTex.repeat.set(len / (2 * BOARD_PANEL_M), 1); }
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(len, .9, .2), [lam(0x111311), lam(0x111311), lam(0x111311), lam(0x111311), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), lam(0x111311)]);
    b2.position.set(x, .45, z); b2.rotation.y = ry; b2.castShadow = true; scene.add(b2);
  };
  mkBoard(2 * a, 0, -b - .1, 0);                                     // lateral lejana
  mkBoard(2 * b, a + .1, 0, -Math.PI / 2); mkBoard(2 * b, -a - .1, 0, Math.PI / 2);   // fondos
  // tramos del camino a la distancia d de la línea de vallas
  const segs = d => [
    { l: [-a, -b - d, a, -b - d] },
    { c: [a, -b, -Math.PI / 2, 0] }, { l: [a + d, -b, a + d, zN] },
    { c: [-a, -b, -Math.PI / 2, -Math.PI] }, { l: [-a - d, -b, -a - d, zN] },
  ];
  const box = (len, h, dep, x, z, phi, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, dep), lam(col)); m.position.set(x, h / 2, z); m.rotation.y = phi; m.receiveShadow = true; scene.add(m); };
  const along = (d, fn, step) => {   // recorre el camino: fn(x, z, phi) cada `step` metros (o por trozos si step es null)
    for (const sg of segs(d)) {
      if (sg.l) { const [x0, z0, x1, z1] = sg.l, len = Math.hypot(x1 - x0, z1 - z0), phi = -Math.atan2(z1 - z0, x1 - x0);
        if (step === null) fn((x0 + x1) / 2, (z0 + z1) / 2, phi, len);
        else for (let s = step / 2; s < len; s += step * (.85 + .3 * rr())) fn(x0 + (x1 - x0) * s / len, z0 + (z1 - z0) * s / len, phi); }
      else { const [cx, cz, t0, t1] = sg.c, arc = Math.abs(t1 - t0) * d;
        const N = step === null ? 14 : Math.max(1, Math.floor(arc / step));
        for (let k = 0; k < N; k++) { const th = t0 + (t1 - t0) * (k + .5) / N, phi = -(th + Math.PI / 2);
          fn(cx + d * Math.cos(th), cz + d * Math.sin(th), phi, step === null ? 2 * d * Math.sin(Math.abs(t1 - t0) / N / 2) + .12 : 0); } }
    }
  };
  const rr = rng(11);
  for (let i = 0; i < STEPS; i++) { const d = 1.2 + i * 1.1, h = .55 * (i + 1) + .5, col = i % 2 ? 0x6b7570 : 0x76807a;
    along(d, (x, z, phi, len) => box(len, h, 1.12, x, z, phi, col), null); }
  // muro trasero
  const dB = 1.2 + STEPS * 1.1 - .3; along(dB, (x, z, phi, len) => box(len, 5, .4, x, z, phi, 0x5a6460), null);
  // público
  const pos = [];
  for (let i = 0; i < STEPS; i++) { const d = 1.2 + i * 1.1, y = .55 * (i + 1) + .5;
    along(d, (x, z, phi) => { if (rr() > .1) pos.push([x, y, z, phi]); }, .62); }
  const n = pos.length, bodies = new THREE.InstancedMesh(new THREE.BoxGeometry(.42, .62, .3), lam(0xffffff), n), heads = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.14, 0), lam(0xffffff), n);
  const pal = [0x3c4a5c, 0x5b4a3e, 0x6e7781, 0x2f3d33, 0x8a7d6b, 0x47505e, 0x9a9e9a, 0x5c3f3f, 0x394a6b, 0xb7b0a2, 0xC6FB02, 0xd0d0d0];
  const skins = [0xe0b48f, 0xc99470, 0x8d5a3b, 0xf0c8a4], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), up = new THREE.Vector3(0, 1, 0);
  pos.forEach(([x, y, z, phi], k) => {
    q.setFromAxisAngle(up, phi); m4.compose(new THREE.Vector3(x, y + .32, z), q, one); bodies.setMatrixAt(k, m4); bodies.setColorAt(k, new THREE.Color(pal[Math.floor(rr() * pal.length)]));
    m4.makeTranslation(x, y + .78, z); heads.setMatrixAt(k, m4); heads.setColorAt(k, new THREE.Color(skins[Math.floor(rr() * skins.length)])); farHeads.push([x, y + .78, z]);
  });
  scene.add(bodies, heads); addSigns(scene, farHeads, 5);
}
function buildFullStadium(lam) {
  const { L, Wd } = S.pitch;
  const place = (obj, x, z, ry) => { obj.position.x = x; obj.position.z = z; obj.rotation.y = ry; scene.add(obj); };
  // gradas: cercana (frente a la lejana) y las dos de fondo, detrás de las porterías
  place(makeStand(L + 50, 6, 21, lam), 0, Wd / 2 + 3, Math.PI);
  // vallas LED en los otros tres lados (misma animación que la principal)
  const mkBoard = (len, x, z, ry) => {
    const t = boardTex.clone(); t.needsUpdate = true; t.repeat.set(len / (2 * BOARD_PANEL_M), 1); boardTexs.push(t);
    const b = new THREE.Mesh(new THREE.BoxGeometry(len, .9, .2), [lam(0x111311), lam(0x111311), lam(0x111311), lam(0x111311), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }), lam(0x111311)]);
    b.position.set(x, .45, z); b.rotation.y = ry; scene.add(b);
  };
  mkBoard(L + 6, 0, Wd / 2 + 2.6, Math.PI);
  // esquinas: muros y torres de luz
  for (const sx of [-1, 1]) for (const sz of [1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(9, 6, 9), lam(0x5f6864)); w.position.set(sx * (L / 2 + 8), 3, sz * (Wd / 2 + 7)); scene.add(w);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.18, .25, 22, 6), lam(0x8a918c)); pole.position.set(sx * (L / 2 + 8), 11, sz * (Wd / 2 + 7)); scene.add(pole);
    const hd = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.4, .5), lam(0x5c625e)); hd.position.set(sx * (L / 2 + 8), 22, sz * (Wd / 2 + 7)); hd.lookAt(0, 0, 0); scene.add(hd);
  }
  // cielo: cúpula con degradado (azul arriba, claro en el horizonte)
  const sky = new THREE.Mesh(new THREE.SphereGeometry(330, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 vp; void main(){ float h = clamp(vp.y*1.6,0.0,1.0); vec3 c = mix(vec3(0.82,0.88,0.9), vec3(0.36,0.58,0.86), h); gl_FragColor = vec4(c,1.0); }' }));
  scene.add(sky);
  scene.background = new THREE.Color(0xc9d8de); scene.fog = new THREE.Fog(0xc9d8de, 60, 260);
  // paisaje: anillo de árboles, colinas verdes y algún edificio
  const r = rng(77), m4 = new THREE.Matrix4(), nt = 220;
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .28, 3, 5), lam(0x5a4a3a), nt), crowns = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 0), lam(0xffffff), nt);
  const tg = [0x3e6b4a, 0x4d7a55, 0x355e40, 0x5a8460, 0x44704d];
  for (let i = 0; i < nt; i++) {
    const a = i / nt * Math.PI * 2 + r() * .02, R = 1 + .12 * r();
    const x = Math.cos(a) * (L / 2 + 22) * R, z = Math.sin(a) * (Wd / 2 + 22) * R * 1.25, s2 = .8 + r() * .8;
    m4.makeTranslation(x, 1.5, z); trunks.setMatrixAt(i, m4);
    m4.compose(new THREE.Vector3(x, 3.8 + s2 * 1.4, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(r(), r() * 3, r())), new THREE.Vector3(s2, s2 * 1.2, s2));
    crowns.setMatrixAt(i, m4); crowns.setColorAt(i, new THREE.Color(tg[Math.floor(r() * tg.length)]));
  }
  scene.add(trunks, crowns);
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, d = 150 + r() * 60;
    const hill = new THREE.Mesh(new THREE.SphereGeometry(40 + r() * 30, 16, 10), lam(r() < .5 ? 0x5f8a5a : 0x6e9563));
    hill.scale.set(1.6, .35 + r() * .2, 1); hill.position.set(Math.cos(a) * d, -4, Math.sin(a) * d); scene.add(hill);
  }
  for (let i = 0; i < 10; i++) {
    const a = r() * Math.PI * 2, d = 85 + r() * 40, w = 8 + r() * 8, h = 12 + r() * 18;
    const tex = windowTexture(100 + i); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(w / 6, h / 10);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8), new THREE.MeshLambertMaterial({ map: tex })); b.position.set(Math.cos(a) * d, h / 2, Math.sin(a) * d); b.lookAt(0, h / 2, 0); scene.add(b);
  }
  const ground = new THREE.Mesh(new THREE.CircleGeometry(320, 48), lam(0x557f4d)); ground.rotation.x = -Math.PI / 2; ground.position.y = -.05; scene.add(ground);
}

// ---------- jugadores ----------
// Escala: el jugador mide ~1,80 m (las porterías de F5 son de 3 × 2 m y las de F7 de 6 × 2 m).
const PSCALE = .905;
const DORSAL = { a: [0, 1, 4, 8, 10, 7, 6, 9], r: [0, 1, 5, 3, 11, 14, 6, 9] };
function numberTexture(num, fg, small) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 256); g.font = `italic ${small ? 150 : 190}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = fg === '#ffffff' ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.25)'; g.strokeText(String(num), 128, 136);
  g.fillStyle = fg; g.fillText(String(num), 128, 136);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function makePlayer(team, idx) {
  const r = rng(idx * 97 + (team === 'a' ? 3 : 51));
  const skins = [0xe8bf9a, 0xc9946f, 0x8b5a3c, 0xf1cda9, 0xa86f4c];
  const hairs = [0x2a1d14, 0x4a3020, 0x111111, 0x7a5a32, 0x1d1d1d];
  const gk = idx === 1;
  const shirt = team === 'a' ? (gk ? 0xFFD400 : 0xC6FB02) : (gk ? 0xd65ca0 : 0x1e1f22);
  const shorts = team === 'a' ? 0x111111 : 0xf2f2f2;
  const socks = team === 'a' ? 0x111111 : 0xf2f2f2;
  const glove = team === 'a' ? 0x1b1b1b : 0xf6f6f6;
  const skin = skins[Math.floor(r() * skins.length)], hair = hairs[Math.floor(r() * hairs.length)];
  const M = (c, e = 0) => new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: e });
  const shirtM = M(shirt, team === 'a' && !gk ? .18 : 0), skinM = M(skin), sockM = M(socks), shirtDark = M(new THREE.Color(shirt).multiplyScalar(.82).getHex());
  // esqueleto: g (posición y orientación) > tilt (inclina todo el cuerpo y se desplaza de lado en la estirada) > piernas + upper
  const g = new THREE.Group(); const tilt = new THREE.Group(); tilt.position.y = .95; g.add(tilt);
  const root = new THREE.Group(); root.position.y = -.95; tilt.add(root);
  const add = (parent, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; parent.add(m); return m; };
  const cyl = (r0, r1, l) => new THREE.CylinderGeometry(r0, r1, l, 20, 1);
  const sph = r0 => new THREE.SphereGeometry(r0, 20, 14);
  // piernas: segmentos troncocónicos que se estrechan hacia la articulación; la rótula tiene el mismo radio
  // que los dos segmentos que une, así la rodilla se dobla sin bulto ni hueco.
  const legs = [], knees = [], thighs = [];
  for (const s of [-1, 1]) {
    const hip = new THREE.Group(); hip.position.set(s * .1, .9, 0); root.add(hip);
    thighs.push(add(hip, sph(.094), skinM, 0, -.02, 0));
    thighs.push(add(hip, cyl(.094, .077, .42), skinM, 0, -.21, 0));              // muslo
    const knee = new THREE.Group(); knee.position.set(0, -.42, 0); hip.add(knee);
    thighs.push(add(knee, sph(.077), skinM, 0, 0, 0));               // rodilla (mismo radio: unión lisa)
    thighs.push(add(knee, cyl(.077, .068, .16), skinM, 0, -.08, 0));  // espinilla
    add(knee, cyl(.071, .055, .26), sockM, 0, -.27, 0);              // media
    add(knee, sph(.055), sockM, 0, -.4, 0);
    const shoe = add(knee, new THREE.CapsuleGeometry(.062, .14, 6, 14), M(0x151515), 0, -.44, .055); shoe.rotation.x = Math.PI / 2; shoe.scale.set(1.05, 1, .8);
    legs.push(hip); knees.push(knee);
  }
  const sh = add(root, new THREE.CylinderGeometry(.19, .2, .25, 24), M(shorts), 0, .96, 0); sh.scale.set(1, 1, .82);
  const upper = new THREE.Group(); upper.position.set(0, .95, 0); root.add(upper);
  const torso = add(upper, new THREE.CapsuleGeometry(.205, .3, 8, 24), shirtM, 0, .41, 0); torso.scale.set(1, 1, .8);
  add(upper, cyl(.058, .068, .12), skinM, 0, .72, 0);               // cuello
  // dorsal (espalda) y número pequeño en el pecho: franjas de cilindro pegadas a la camiseta
  const fg = team === 'a' ? '#0b0b0b' : '#ffffff';
  const num = DORSAL[team][idx] || idx;
  const backM = new THREE.MeshLambertMaterial({ map: numberTexture(num, fg), transparent: true, alphaTest: .4, polygonOffset: true, polygonOffsetFactor: -2 });
  const back = new THREE.Mesh(new THREE.CylinderGeometry(.209, .209, .27, 24, 1, true, Math.PI - .62, 1.24), backM); back.position.y = .03; torso.add(back);
  const frontM = new THREE.MeshLambertMaterial({ map: numberTexture(num, fg, true), transparent: true, alphaTest: .4, polygonOffset: true, polygonOffsetFactor: -2 });
  const front = new THREE.Mesh(new THREE.CylinderGeometry(.209, .209, .1, 16, 1, true, .12, .42), frontM); front.position.y = .1; torso.add(front);
  // brazos: hombro metido en el tronco (sin bola), manga troncocónica, codo del mismo radio que brazo y antebrazo
  const arms = [], elbows = [];
  for (const s of [-1, 1]) {
    const shd = new THREE.Group(); shd.position.set(s * .228, .6, 0); upper.add(shd);
    add(shd, sph(.074), shirtM, 0, 0, 0);
    add(shd, cyl(.074, .062, .13), shirtM, 0, -.065, 0);            // manga
    add(shd, gk ? cyl(.062, .054, .14) : cyl(.056, .05, .14), gk ? shirtM : skinM, 0, -.18, 0);   // brazo (portero: manga larga entera, sin cortes de piel)
    const elb = new THREE.Group(); elb.position.set(0, -.25, 0); shd.add(elb);
    add(elb, sph(gk ? .054 : .05), gk ? shirtM : skinM, 0, 0, 0);
    add(elb, gk ? cyl(.054, .046, .2) : cyl(.05, .042, .2), gk ? shirtM : skinM, 0, -.1, 0);  // antebrazo
    if (gk) {                                                          // guantes de portero: palma plana con dedos y pulgar
      const gM = M(glove), hand = new THREE.Group(); hand.position.set(0, -.2, 0); elb.add(hand);
      add(hand, cyl(.05, .058, .06), gM, 0, 0, 0);                                         // puño del guante
      const palm = add(hand, new THREE.CapsuleGeometry(.048, .05, 6, 14), gM, 0, -.075, 0); palm.scale.set(1.35, 1, .42);
      for (let f = 0; f < 4; f++) { const fg2 = add(hand, new THREE.CapsuleGeometry(.0135, .055, 4, 8), gM, -.039 + f * .026, -.15 - (f === 0 || f === 3 ? -.006 : .004), 0); fg2.scale.set(1, 1, .8); }
      const th = add(hand, new THREE.CapsuleGeometry(.015, .045, 4, 8), gM, -s * .06, -.07, .012); th.rotation.z = -s * .7;
    } else add(elb, sph(.052), skinM, 0, -.24, 0);
    arms.push(shd); elbows.push(elb);
  }
  // cabeza con cara (ojos, cejas, nariz, boca, orejas) mirando hacia +z (hacia delante)
  const head = new THREE.Group(); head.position.set(0, .88, 0); upper.add(head);
  const hd = add(head, new THREE.SphereGeometry(.15, 28, 20), skinM, 0, 0, 0); hd.scale.set(.93, 1.07, 1);
  const hairM = add(head, new THREE.SphereGeometry(.158, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2.15), M(hair), 0, .02, -.012);
  hairM.rotation.x = -.32;
  const white = M(0xf7f7f2), dark = M(0x1a1410);
  for (const s of [-1, 1]) {
    const eye = add(head, new THREE.SphereGeometry(.024, 14, 10), white, s * .05, .025, .128); eye.scale.set(1.15, .85, .5);
    add(head, new THREE.SphereGeometry(.013, 10, 8), dark, s * .05, .024, .14);
    const brow = add(head, new THREE.BoxGeometry(.052, .012, .012), M(hair), s * .052, .062, .138); brow.rotation.z = s * -.12;
    const ear = add(head, new THREE.SphereGeometry(.032, 12, 10), skinM, s * .14, .005, -.005); ear.scale.set(.5, 1, .8);
  }
  const nose = add(head, new THREE.SphereGeometry(.024, 12, 10), skinM, 0, -.012, .145); nose.scale.set(.85, 1.1, 1);
  const mouth = add(head, new THREE.BoxGeometry(.06, .012, .01), M(0x7a3b33), 0, -.068, .132); mouth.rotation.x = -.15;
  g.scale.setScalar(PSCALE);
  scene.add(g);
  const pr = rng(idx * 31 + (team === 'a' ? 7 : 19));
  return { g, tilt, upper, shorts: sh, thighs, legs, knees, arms, elbows, head, team, gk, stride: .9 + pr() * .22, ph0: pr() * 6.28, sp: 0, pose: null };
}

// ---------- gestos ----------
// Pose neutra: ángulos en radianes. Pierna/brazo: x negativo = hacia delante. tiltX negativo = cuerpo hacia atrás.
// tiltZ positivo = cuerpo cae hacia su izquierda (-x local). upX positivo = tronco hacia delante.
function basePose(amp, ph) {
  // rodilla: se dobla al recoger la pierna (detrás y avanzando) y llega casi recta al apoyo
  const kn = q => .06 + amp * (.15 + 1.35 * Math.max(0, Math.cos(q + Math.PI / 4)));
  return { kR: kn(ph), kL: kn(ph + Math.PI), eR: -.25 - 1.1 * amp, eL: -.25 - 1.1 * amp,
           lR: -Math.sin(ph) * amp, lL: Math.sin(ph) * amp, lRz: 0, lLz: 0,
           aR: Math.sin(ph) * amp * .9, aL: -Math.sin(ph) * amp * .9, aRz: .12, aLz: -.12,
           upX: amp * .2, upZ: 0, hX: 0, hY: 0, tX: 0, tZ: 0, lift: 0, spin: 0, sx: 0 };
}
const bell = k => Math.sin(Math.PI * clamp(k, 0, 1));
const seg = (k, a, b) => clamp((k - a) / (b - a), 0, 1);
// cada gesto modifica la pose según k∈[0,1] (y dir = ±1 cuando tiene lado)

const G = 9.8;
function diveFisica(p, t, dir, vy, vx) {
  const T0 = .3, h0 = .74, hLand = .2;                     // fin de la carga; altura de cadera al despegar y tumbado
  const tf = (vy + Math.sqrt(vy * vy + 2 * G * (h0 - hLand))) / G;   // tiempo de vuelo hasta tocar el suelo
  const ld = ease(clamp(t / T0, 0, 1));
  let h, x;
  if (t < T0) { h = lerp(.95, h0, ld); x = .25 * ld; }
  else if (t < T0 + tf) { const u = t - T0; h = h0 + vy * u - G * u * u / 2; x = .25 + vx * u; }
  else { const u = t - T0 - tf; h = hLand + .045 * Math.max(0, Math.sin(Math.min(u, .25) / .25 * Math.PI)) * Math.exp(-u * 3); x = .25 + vx * tf + vx * .15 * (1 - Math.exp(-u * 5)); }
  p.lift = h - .95; p.sx = dir * x;
  // rotación del cuerpo: continua desde el impulso hasta justo antes de tocar el suelo
  const rot = ease(clamp((t - T0 * .45) / (tf * .75 + T0 * .55), 0, 1));   // gira de lado ya en el impulso, no salta en vertical
  p.tZ = -dir * (.1 * ld * (1 - rot) + 1.5 * rot);
  const air = clamp((t - T0) / tf, 0, 1), land = clamp((t - T0 - tf) / .35, 0, 1);
  // piernas: la de impulso (contraria) se estira y queda atrás; la cercana se recoge en el vuelo
  const pushL = dir > 0 ? 'L' : 'R', nearL = dir > 0 ? 'R' : 'L';
  const tuck = Math.sin(Math.PI * air) * (1 - land);
  p['k' + pushL] = .75 * ld * (1 - air) + .1 + .25 * land; p['l' + pushL] = -.35 * ld * (1 - air) + .15 * air;
  p['k' + nearL] = .7 * ld * (1 - air) + .8 * tuck + .45 * land; p['l' + nearL] = -.3 * ld - .5 * tuck - .25 * land;
  p.lRz = .12 * air * (dir > 0 ? -1 : 1); p.lLz = .12 * air * (dir > 0 ? -1 : 1);
  // brazos: de la guardia (manos delante) a estirados hacia el balón durante el vuelo; tras caer, balón al pecho
  const reach = ease(clamp((t - T0 * .8) / (tf * .6), 0, 1));
  const armA = lerp(-.55, -2.9, reach) + 1.4 * ease(land);
  p.aR = armA; p.aL = armA + .06 * dir; p.aRz = .12 + .1 * reach; p.aLz = -.12 - .1 * reach;
  p.eR = lerp(-.9, -.1, reach) - 1.1 * ease(land); p.eL = p.eR;
  p.upX = .22 * ld * (1 - reach) + .08 * reach + .25 * land; p.hX = -.1 * reach + .2 * land;
}
export const GESTOS = {
  // ---- golpeos ----
  pase(p, k) { const w = seg(k, 0, .45), f = seg(k, .45, .7), r = seg(k, .7, 1);
    p.lR = k < .45 ? .5 * easeOut(w) : k < .7 ? lerp(.5, -.8, f) : lerp(-.8, 0, r);
    p.kR = k < .45 ? .9 * easeOut(w) : k < .7 ? lerp(.9, .15, f) : lerp(.15, .1, r);
    p.lRz = -.35 * bell(k); p.lL = -.05; p.kL = .3 * bell(k); p.lift = -.05 * bell(k);
    p.aL = -.2; p.aLz = -.55 * bell(k); p.eL = -.6; p.aR = .2; p.eR = -.5; p.upX = .15 * bell(k); },
  chut(p, k) { const w = seg(k, 0, .4), f = seg(k, .4, .58), r = seg(k, .58, 1);
    p.lR = k < .4 ? 1.0 * easeOut(w) : k < .58 ? lerp(1.0, -1.55, f) : lerp(-1.55, 0, r);
    p.kR = k < .4 ? 1.7 * easeOut(w) : k < .58 ? lerp(1.7, .05, f) : lerp(.05, .2, r);   // carga la rodilla y la suelta en el golpeo
    p.lL = .05; p.kL = .45 * bell(seg(k, .2, .8)); p.lift = -.08 * bell(seg(k, .2, .8)) + .06 * bell(seg(k, .6, .9));
    p.aLz = -1.0 * bell(k); p.aRz = .75 * bell(k); p.aL = -.5 * bell(k); p.eL = -.4; p.eR = -.5;
    p.upX = k < .5 ? -.18 * bell(k * 2) : .3 * bell((k - .5) * 2); },
  taconazo(p, k) { const f = seg(k, .35, .6); p.lR = k < .35 ? -.4 * seg(k, 0, .35) : lerp(-.4, .6, f) * (1 - seg(k, .75, 1));
    p.kR = k < .35 ? .2 : lerp(.2, 1.2, f) * (1 - seg(k, .75, 1)); p.kL = .25; p.upX = .2 * bell(k); p.aRz = .4; p.aLz = -.4; },
  despeje(p, k) { const w = seg(k, 0, .35), f = seg(k, .35, .55), r = seg(k, .55, 1);
    p.lR = k < .35 ? 1.1 * w : k < .55 ? lerp(1.1, -2.0, f) : lerp(-2.0, 0, r); p.kR = k < .35 ? 1.5 * w : k < .55 ? lerp(1.5, .0, f) : .3 * r;
    p.tX = -.25 * bell(seg(k, .3, .9)); p.lift = .12 * bell(seg(k, .45, .8)); p.kL = .3; p.aLz = -1.2 * bell(k); p.aRz = 1.0 * bell(k); p.eL = -.3; p.eR = -.3; },
  // ---- defensa ----
  barrida(p, k) { const e = easeOut(seg(k, 0, .35));
    p.tX = -1.15 * e; p.lift = -.66 * e; p.lR = -1.3 * e; p.kR = .1; p.lL = .25 * e; p.kL = 1.6 * e; p.lLz = -.15 * e;
    p.aR = .9 * e; p.aRz = .9 * e; p.eR = -.3; p.aL = .5 * e; p.aLz = -.5 * e; p.eL = -.9 * e; p.upX = .35 * e; p.hX = .3 * e; },
  entrada(p, k) { const e = bell(k); p.lift = -.2 * e; p.lR = -1.15 * e; p.kR = .15; p.lRz = -.25 * e; p.lL = .3 * e; p.kL = .9 * e;
    p.upX = .35 * e; p.aRz = .7 * e; p.aLz = -.7 * e; p.eR = -.6; p.eL = -.6; },
  proteger(p, k, dir = 1, t = 0) { const e = easeOut(seg(k, 0, .15)) * (1 - seg(k, .9, 1)); const sw = Math.sin(t * 6) * .08;
    p.lift = -.17 * e; p.lR = -.45 * e; p.kR = .75 * e; p.lL = .05 * e; p.kL = .6 * e; p.lRz = -.15 * e; p.lLz = .15 * e; p.upX = .35 * e; p.upZ = sw * e;
    p.aR = .4 * e; p.aL = .4 * e; p.aRz = 1.15 * e; p.aLz = -1.15 * e; p.eR = -.5 * e; p.eL = -.5 * e; p.hY = 1.0 * e; },
  // ---- portero ----
  // Estirada con física (tiempos reales, en segundos):
  //  · 0–0,3 s: se agacha y da un paso corto hacia el lado (carga);
  //  · impulso con la pierna CONTRARIA al lado de la estirada → vuelo balístico del centro de la cadera:
  //    h(t) = h0 + vy·t − ½·g·t² y desplazamiento lateral a vx constante (≈2,7 m/s, dato de estudios de porteros);
  //  · el cuerpo rota de pie a tumbado de lado de forma continua durante el vuelo (sin giros bruscos);
  //  · cae de LADO: cadera y antebrazo, pequeño rebote y se desliza frenando por el rozamiento.
  parada(p, k, dir = 1) { diveFisica(p, k * GESTO_INFO.parada[0], dir, 2.2, 1.9); },
  parada_baja(p, k, dir = 1) { diveFisica(p, k * GESTO_INFO.parada_baja[0], dir, .55, 2.3); },
  blocaje(p, k) { const e = easeOut(seg(k, 0, .35));
    p.aR = -1.15 * e; p.aL = -1.15 * e; p.aRz = -.15 * e; p.aLz = .15 * e; p.eR = -1.5 * e; p.eL = -1.5 * e;   // brazos recogidos contra el pecho
    p.upX = .4 * e; p.lift = -.14 * e; p.lR = -.3 * e; p.kR = .6 * e; p.lL = .1 * e; p.kL = .5 * e; p.hX = .25 * e; },
  cruz(p, k) { const e = easeOut(seg(k, 0, .3)) * (1 - seg(k, .85, 1));   // salida del portero «en cruz»
    p.lift = -.12 * e; p.lR = -.2 * e; p.lL = -.2 * e; p.lRz = .55 * e; p.lLz = -.55 * e; p.kR = .3 * e; p.kL = .3 * e;
    p.aR = -1.2 * e; p.aL = -1.2 * e; p.aRz = 1.1 * e; p.aLz = -1.1 * e; p.eR = -.1; p.eL = -.1; p.upX = .15 * e; },
  punos(p, k) { const j = bell(seg(k, 0, .8)), f = seg(k, .35, .55);
    p.lift = .5 * j; p.kR = 1.1 * j; p.kL = .5 * j; p.lR = -.6 * j;
    p.aR = lerp(-1.6, -2.9, f) * j; p.aL = lerp(-1.6, -2.9, f) * j; p.eR = lerp(-1.6, -.05, f) * j; p.eL = lerp(-1.6, -.05, f) * j; },
  saque_portero(p, k) { const c = easeOut(seg(k, 0, .4)), r = seg(k, .4, .65), f = seg(k, .65, 1);
    p.lift = -.3 * c * (1 - f); p.upX = .6 * c * (1 - f); p.lR = -.7 * c * (1 - f); p.kR = 1.1 * c * (1 - f); p.lL = .45 * c * (1 - f); p.kL = .5 * c * (1 - f);
    p.aR = k < .4 ? 1.4 * c : k < .65 ? lerp(1.4, -1.0, r) : lerp(-1.0, 0, f); p.eR = -.2; p.eL = -.9; p.aLz = -.4; },
  // ---- remates ----
  cabezazo(p, k) { const j = bell(seg(k, 0, .85)); p.lift = .6 * j;
    p.upX = k < .45 ? -.45 * seg(k, 0, .45) : lerp(-.45, .55, seg(k, .45, .65)) * (1 - seg(k, .8, 1));
    p.hX = k < .45 ? -.3 : .45 * bell(seg(k, .45, .8)); p.lR = .3 * j; p.kR = 1.3 * j; p.lL = .1 * j; p.kL = 1.0 * j;
    p.aR = -1.0 * j; p.aL = -1.0 * j; p.aRz = .7 * j; p.aLz = -.7 * j; p.eR = -1.2 * j; p.eL = -1.2 * j; },
  palomita(p, k) { const e = easeOut(seg(k, 0, .35)), down = seg(k, .55, 1);   // cabezazo en plancha
    p.tX = 1.35 * e; p.lift = .35 * bell(seg(k, 0, .6)) - .6 * easeOut(down); p.lR = .3 * e; p.lL = .2 * e; p.kR = .5 * e; p.kL = .7 * e;
    p.aR = -1.2 * e; p.aL = -1.2 * e; p.aRz = .5 * e; p.aLz = -.5 * e; p.eR = -.3; p.eL = -.3; p.hX = -.9 * e; },
  volea(p, k) { const e = bell(k); p.tZ = .55 * e; p.lift = .2 * e;
    p.lR = k < .5 ? lerp(.6, -1.5, seg(k, .25, .5)) : lerp(-1.5, 0, seg(k, .5, 1)); p.kR = k < .4 ? 1.3 * seg(k, 0, .3) : lerp(1.3, .05, seg(k, .4, .5));
    p.lRz = .6 * e; p.kL = .6 * e; p.aLz = -1.1 * e; p.aRz = .4 * e; p.eL = -.4; },
  chilena(p, k) { const r = easeOut(seg(k, .1, .6)); p.tX = -2.4 * r * (1 - seg(k, .75, 1)) - 1.4 * seg(k, .75, 1); p.lift = .75 * bell(seg(k, 0, .8)) - .72 * seg(k, .75, 1);
    p.lR = k < .5 ? lerp(.4, -1.9, seg(k, .3, .5)) : -1.9 * (1 - seg(k, .6, 1)); p.kR = k < .4 ? 1.4 * seg(k, .1, .4) : lerp(1.4, .05, seg(k, .4, .5));
    p.lL = .5 * r; p.kL = 1.3 * r; p.aRz = 1.2 * r; p.aLz = -1.2 * r; p.aR = .3; p.aL = .3; p.eR = -.3; p.eL = -.3; },
  // ---- regates y conducción ----
  conduccion(p, k) { const ph = k * Math.PI * 4; p.lR = -.35 * Math.max(0, Math.sin(ph)); p.kR = .5 * Math.max(0, Math.sin(ph)); p.upX = .18; p.hX = .35; },
  bicicleta(p, k, dir = 1) { const n = 2, ph = k * n, i = Math.floor(ph), f = ph - i, s = (i % 2 ? -1 : 1);
    const sw = bell(f); if (s > 0) { p.lR = -.5 * sw; p.kR = .8 * sw; p.lRz = -.9 * sw * (f < .5 ? 1 : -1) * .7; } else { p.lL = -.5 * sw; p.kL = .8 * sw; p.lLz = .9 * sw * (f < .5 ? 1 : -1) * .7; }
    p.tZ = .22 * s * sw; p.upZ = -.15 * s * sw; p.aRz = .6; p.aLz = -.6; p.eR = -.6; p.eL = -.6; p.lift = -.1; p.kR = Math.max(p.kR, .35); p.kL = Math.max(p.kL, .35); },
  ruleta(p, k) { p.spin = Math.PI * 2 * ease(seg(k, .1, .9)); p.lR = -.4 * bell(seg(k, .05, .5)); p.kR = .3 + .6 * bell(seg(k, .05, .5));
    p.lL = -.4 * bell(seg(k, .5, .95)); p.kL = .3 + .6 * bell(seg(k, .5, .95)); p.aRz = .9; p.aLz = -.9; p.eR = -.5; p.eL = -.5; p.lift = -.08; },
  recorte(p, k, dir = 1) { const e = bell(k); p.tZ = dir * .45 * e; p.lR = -.6 * e; p.kR = .6 * e; p.kL = .5 * e; p.lRz = dir * .5 * e; p.upX = .25 * e;
    p.aRz = .8 * e; p.aLz = -.8 * e; p.eR = -.6; p.eL = -.6; p.lift = -.12 * e; },
  amago(p, k) { const s = Math.sin(Math.PI * 2 * k); p.tZ = .35 * s; p.upZ = .2 * s; p.lR = -.3 * Math.max(0, s); p.lL = -.3 * Math.max(0, -s);
    p.kR = .4 + .3 * Math.max(0, s); p.kL = .4 + .3 * Math.max(0, -s); p.aRz = .5 + .4 * s; p.aLz = -.5 + .4 * s; p.eR = -.7; p.eL = -.7; p.lift = -.1 * Math.abs(s) - .05; },
  control(p, k) { const e = bell(k), a = easeOut(seg(k, 0, .45)) * (1 - seg(k, .7, 1)); p.lR = -.78 * a; p.kR = .62 * a + .1; p.kL = .35 * e; p.lRz = -.18 * a; p.upX = .12 * e; p.aRz = .4 * e; p.aLz = -.4 * e; p.eR = -.7; p.eL = -.7; p.hX = .3 * e; p.lift = -.06 * e; },
  // ---- comunicación ----
  pedir(p, k, dir, t = 0) { const e = easeOut(seg(k, 0, .2)) * (1 - seg(k, .85, 1)); p.aR = -2.7 * e + Math.sin(t * 9) * .15 * e; p.aRz = .2 * e; p.eR = -.15 * e + p.eR * (1 - e); p.hX = -.15 * e; },
  senalar(p, k) { const e = easeOut(seg(k, 0, .2)) * (1 - seg(k, .85, 1)); p.aR = -1.5 * e; p.aRz = .1 * e; p.eR = -.05 * e + p.eR * (1 - e); },
  lamentarse(p, k) { const e = easeOut(seg(k, 0, .25)) * (1 - seg(k, .9, 1));   // manos a la cabeza
    p.aR = -2.5 * e; p.aL = -2.5 * e; p.aRz = .9 * e; p.aLz = -.9 * e; p.eR = -2.3 * e; p.eL = -2.3 * e; p.hX = -.35 * e; p.upX = -.1 * e; },
  saque_banda(p, k) { const back = easeOut(seg(k, 0, .45)), thr = seg(k, .45, .65), rec = seg(k, .65, 1);
    const a = k < .45 ? -2.9 * back : k < .65 ? lerp(-2.9, -1.7, thr) : lerp(-1.7, 0, rec);
    p.aR = a; p.aL = a; p.aRz = .2; p.aLz = -.2;
    p.eR = k < .45 ? -1.7 * back : k < .65 ? lerp(-1.7, -.05, thr) : lerp(-.05, -.25, rec); p.eL = p.eR;   // codos doblados detrás de la cabeza y se estiran al soltar
    p.upX = k < .45 ? -.3 * back : lerp(-.3, .3, thr) * (1 - rec); p.lR = 0; p.lL = 0; p.kR = .15 + .2 * back; p.kL = .15 + .2 * back; p.lift = -.04 * back; },
  // ---- caídas y celebraciones ----
  caida(p, k) { const e = easeOut(seg(k, 0, .45)); p.tX = -1.45 * e; p.lift = -.74 * e + .2 * bell(seg(k, 0, .3));
    p.lR = -.7 * e; p.kR = .9 * e; p.lL = -.3 * e; p.kL = .4 * e; p.aR = -2.2 * bell(seg(k, 0, .5)) + .6 * e; p.aL = -2.0 * bell(seg(k, 0, .5)) + .6 * e;
    p.aRz = .8 * e; p.aLz = -.8 * e; p.eR = -.6; p.eL = -.6; },
  celebrar(p, k, dir, t = 0) { const j = Math.abs(Math.sin(k * Math.PI * 3)); p.lift = .45 * j; p.aR = -2.9 + Math.sin(t * 12) * .2; p.aL = -2.9 - Math.sin(t * 12) * .2;
    p.aRz = .4; p.aLz = -.4; p.eR = -.35; p.eL = -.35; p.lR = .1 * j; p.lL = .1 * j; p.kR = .2 + 1.1 * j; p.kL = .2 + 1.1 * j; p.hX = -.25; },
  avion(p, k, dir, t = 0) { const e = easeOut(seg(k, 0, .2)); p.aRz = 1.5 * e; p.aLz = -1.5 * e; p.eR = -.05; p.eL = -.05; p.upZ = .25 * Math.sin(t * 4) * e; p.tZ = .12 * Math.sin(t * 4) * e; },
  salto(p, k) { const j = bell(k); p.lift = .55 * j; p.lR = .1 * j; p.lL = .1 * j; p.kR = 1.0 * j; p.kL = 1.0 * j; p.aR = -1.2 * j; p.aL = -1.2 * j; p.eR = -.5; p.eL = -.5; },
  rodillas(p, k) { const e = easeOut(seg(k, 0, .3)); p.lift = -.42 * e; p.lR = -.05 * e; p.lL = -.05 * e; p.kR = 1.55 * e; p.kL = 1.55 * e;   // de rodillas: muslo vertical, espinilla en el suelo
    p.tX = -.2 * e; p.aR = -2.8 * e; p.aL = -2.8 * e; p.aRz = .5 * e; p.aLz = -.5 * e; p.eR = -.3; p.eL = -.3; p.hX = -.4 * e; },
};
// duración por defecto (s) e instante de contacto con el balón (fracción) de cada gesto
const LOCK = new Set(['parada', 'parada_baja', 'blocaje', 'cruz', 'barrida', 'caida', 'palomita', 'chilena', 'rodillas', 'entrada', 'punos']);
export const GESTO_INFO = {
  pase: [.55, .55], chut: [.75, .5], taconazo: [.55, .5], despeje: [.7, .45], cruz: [1.2, 0], punos: [.8, .45], palomita: [.9, .4],
  conduccion: [1.0, 0], lamentarse: [1.6, 0], avion: [2.0, 0], barrida: [.8, .35], entrada: [.6, .5], parada: [1.55, .42], parada_baja: [1.25, .42], blocaje: [.7, .35],
  cabezazo: [.8, .5], volea: [.7, .45], chilena: [1.0, .5], proteger: [2.0, 0], bicicleta: [1.0, 0], ruleta: [.8, 0],
  recorte: [.5, .45], amago: [.7, 0], pedir: [1.5, 0], senalar: [1.2, 0], saque_banda: [.9, .6], saque_portero: [.9, .6],
  control: [.5, .45], caida: [.8, 0], celebrar: [2.0, 0], salto: [.6, 0], rodillas: [1.5, 0],
};

// ---------- coreografía ----------
// S.scenes[i] = {type, dur, start, pos:{id:[x,z]}, moves:[{id,to,t0,t1}], ball:[...], labels, arrows, zones, cam, title, sub, ...}
function scenePosition(sc, id, u) {
  let p = sc.pos[id]; if (!p) return null;
  p = [p[0], p[1]];
  for (const m of (sc.moves || [])) {
    if (m.id !== id) continue;
    if (u <= m.t0) break;
    const k = ease(clamp((u - m.t0) / (m.t1 - m.t0), 0, 1));
    const from = [p[0], p[1]];
    p = [lerp(from[0], m.to[0], k), lerp(from[1], m.to[1], k)];
    if (u < m.t1) break;
  }
  return p;
}
// la secuencia de moves de un jugador debe estar ordenada por t0; resuelve la posición encadenando
function posAt(sc, id, u) {
  let p = sc.pos[id]; if (!p) return null; p = [p[0], p[1]];
  const ms = (sc.moves || []).filter(m => m.id === id).sort((a, b) => a.t0 - b.t0);
  for (const m of ms) {
    if (u <= m.t0) break;
    const k = ease(clamp((u - m.t0) / (m.t1 - m.t0), 0, 1));
    p = [lerp(p[0], m.to[0], k), lerp(p[1], m.to[1], k)];
    if (u < m.t1) break;
  }
  return p;
}
function resolvePt(sc, ref, u) { return typeof ref === 'string' ? posAt(sc, ref, u) : ref; }


// gestos de un jugador: los de sc.acts + uno automático por cada pase/chute que hace
function actsFor(sc, id) {
  if (!sc._acts) {
    const L = (sc.acts || []).map(a => ({ ...a }));
    for (const e of (sc.ball || [])) {
      if (e.type !== 'pass' && e.type !== 'shot') continue;
      const who = e.kicker || e.from; if (!who || typeof who !== 'string' || e.gesture === 'none') continue;
      const g = e.gesture || (e.type === 'shot' ? 'chut' : 'pase');
      const [D, c] = GESTO_INFO[g] || [.6, .5];
      L.push({ id: who, type: g, t0: e.t0 - D * c / sc.dur, dur: D, dir: e.dir || 1 });
    }
    sc._acts = L;
  }
  return sc._acts.filter(a => a.id === id);
}

function ballState(sc, u, tAbs) {
  // devuelve {x,z,y,owner}
  const evs = sc.ball || [];
  let st = null;
  for (const e of evs) {
    if (e.t > u && (e.type === 'hold' || e.type === 'rest')) continue;
    if (e.type === 'hold' && u >= e.t) st = { kind: 'hold', id: e.id };
    if (e.type === 'rest' && u >= e.t) st = { kind: 'rest', x: e.at[0], z: e.at[1], y: e.y ?? .17 };
    if ((e.type === 'pass' || e.type === 'shot') && u >= e.t0) {
      if (u < e.t1) {
        const a = e.fromPt || ballAtOwner(sc, e.from, e.t0);
        const b = resolvePt(sc, e.to, e.t1);
        const k = e.type === 'shot' ? easeOut((u - e.t0) / (e.t1 - e.t0)) : (u - e.t0) / (e.t1 - e.t0);
        const kk = e.type === 'shot' ? k : 1 - Math.pow(1 - k, 1.6);
        st = { kind: 'fly', x: lerp(a[0], b[0], kk), z: lerp(a[1], b[1], kk), y: lerp(e.y0 ?? .17, e.y1 ?? .17, kk) + (e.h || 0) * Math.sin(Math.PI * k), tx: b[0], tz: b[1] };
      } else {
        if (typeof e.to === 'string' && e.type !== 'shot') st = { kind: 'hold', id: e.to };
        else st = { kind: 'rest', x: e.to[0], z: e.to[1], y: e.yRest ?? (e.y1 && e.y1 > .5 ? .17 : e.y1) };
      }
    }
  }
  if (!st) return null;
  if (st.kind === 'hold') { const p = ballAtOwner(sc, st.id, u); return { x: p[0], z: p[1], y: .17, owner: st.id }; }
  return { x: st.x, z: st.z, y: st.y ?? .17, tx: st.tx, tz: st.tz };
}
function ballAtOwner(sc, id, u) {
  const p = posAt(sc, id, u), p2 = posAt(sc, id, Math.min(1, u + .02));
  let dx = p2[0] - p[0], dz = p2[1] - p[1]; const d = Math.hypot(dx, dz);
  const f = sc.facing && sc.facing[id] ? sc.facing[id] : null;
  if (d < 1e-3) { if (f) { dx = f[0]; dz = f[1]; } else { dx = sc.attackDir || 1; dz = 0; } }
  const n = Math.hypot(dx, dz) || 1;
  let off = .42;
  if (sc.pov && id === sc.pov.id) { off = sc.pov.ballLead ?? 1.45; if (sc.pov.lead) { let a = sc.pov.lead[0], b = a; for (const k of sc.pov.lead) { if (k.u <= u) a = k; } b = sc.pov.lead.find(k => k.u > u) || a; off = a === b ? a.v : lerp(a.v, b.v, ease((u - a.u) / (b.u - a.u))); } }
  return [p[0] + dx / n * off, p[1] + dz / n * off];
}

// ---------- montaje ----------
export async function setup(spec) {
  S = spec;
  await document.fonts.load('italic 80px Anton'); await document.fonts.load('italic 800 60px "Barlow Condensed"');
  cv3 = document.createElement('canvas'); cv3.width = W; cv3.height = H;
  renderer = new THREE.WebGLRenderer({ canvas: cv3, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false); renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  scene = new THREE.Scene();
  const fogC = 0x8fa196; scene.background = new THREE.Color(fogC); scene.fog = new THREE.Fog(fogC, 45, 130);
  camera = new THREE.PerspectiveCamera(50, W / H, .5, 400);
  scene.add(new THREE.HemisphereLight(0xdfeee4, 0x3b5a40, 1.5));
  sun = new THREE.DirectionalLight(0xffffff, 1.9);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 1; sc.far = 120;
  sun.shadow.bias = -0.0008; sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  buildStadium();
  for (const id of spec.ids) players[id] = makePlayer(id[0], parseInt(id.slice(1)));
  ball = new THREE.Mesh(new THREE.SphereGeometry(.15, 48, 32), new THREE.MeshLambertMaterial({ map: ballTexture() }));
  ball.castShadow = true; scene.add(ball);
  ring = new THREE.Mesh(new THREE.RingGeometry(.62, .8, 40), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: .95, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .03; scene.add(ring);
  coneMesh = new THREE.Mesh(new THREE.CircleGeometry(7, 32, -0.45, 0.9), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: .0, depthWrite: false }));
  coneMesh.rotation.x = -Math.PI / 2; coneMesh.position.y = .025; scene.add(coneMesh);
  if (spec.scenes.some(s => s.pov)) { camera.near = .05; camera.updateProjectionMatrix(); buildFpArms(); }
  out = document.createElement('canvas'); out.width = W; out.height = H; ctx = out.getContext('2d');
  document.body.appendChild(out);
  return true;
}

function sceneAt(t) {
  for (let i = 0; i < S.scenes.length; i++) { const s = S.scenes[i]; if (t < s.start + s.dur || i === S.scenes.length - 1) return [s, i]; }
}

function camAt(sc, u) {
  const ks = sc.cam.keys; let a = ks[0], b = ks[ks.length - 1];
  for (let i = 0; i < ks.length - 1; i++) if (u >= ks[i].u && u <= ks[i + 1].u) { a = ks[i]; b = ks[i + 1]; break; }
  const k = b.u === a.u ? 0 : ease(clamp((u - a.u) / (b.u - a.u), 0, 1));
  const g = (n, d) => lerp(a[n] ?? d, b[n] ?? d, k);
  return { x: g('x', 0), z: g('z', 0), dist: g('dist', 17), h: g('h', 17), yaw: g('yaw', 0) };
}

function project(x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(camera);
  return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z];
}

// ---------- frame ----------
export function frame(i) {
  const t = i / FPS;
  const [sc0, si] = sceneAt(t);
  const uR = clamp((t - sc0.start) / sc0.dur, 0, 1);
  // REBOBINAR («VOLVAMOS»): la escena anterior hacia atrás y rápida. REPETICIÓN («VELOCIDAD REAL»): una escena
  // anterior otra vez, a su velocidad real (la explicación con voz va más lenta). Se usa la coreografía de esa escena.
  let sc = sc0, u = uR;
  if (sc0.rewind || sc0.replayOf !== undefined) {
    const src = S.scenes[sc0.rewind ? si - 1 : sc0.replayOf];
    sc = Object.assign(Object.create(src), { start: sc0.start, dur: sc0.dur, rewind: sc0.rewind, replayOf: sc0.replayOf, noWipe: sc0.noWipe,
      title: sc0.title ?? src.title, sub: sc0.sub ?? src.sub, subY: sc0.subY ?? src.subY, decisions: sc0.decisions || [], freeze: false,
      labels: sc0.labels ?? src.labels, arrows: sc0.arrows || [], zones: sc0.zones || [], bubbles: sc0.bubbles || [], beams: sc0.beams || [], goal: sc0.rewind ? [] : src.goal });
    u = sc0.rewind ? 1 - ease(uR) : (sc0.replayFrom ?? 0) + uR * (1 - (sc0.replayFrom ?? 0));
  }
  // cámara
  const c = camAt(sc, u);
  const bs = ballState(sc, u, t);
  // CÁMARA QUE SIGUE LA ACCIÓN (por defecto en las escenas de consejo): el centro del plano va al balón y,
  // si el balón vuela, se adelanta hacia donde va (el receptor o la portería entra en plano antes de que llegue).
  // Se desactiva con cam.follow = false (planos fijos, campo completo).
  if (sc.type === 'tip' && sc.cam.follow !== false && !sc.positions && bs) {
    // puntos que tienen que verse: balón (peso 2, adelantado hacia donde va), protagonista (1) y jugadores con etiqueta (0,5)
    const lead = sc.cam.lead ?? .45;
    let bx = bs.x, bz = bs.z;
    if (bs.tx !== undefined) { bx = lerp(bs.x, bs.tx, lead); bz = lerp(bs.z, bs.tz, lead); }
    const pts = [[bs.x, bs.z, 1.2], [bx, bz, 1.0]];
    if (sc.me) { const p = posAt(sc, sc.me, u); if (p && (!sc.show || sc.show.includes(sc.me))) pts.push([p[0], p[1], 1.0]); }
    for (const id in (sc.labels || {})) if (id !== sc.me) { const p = posAt(sc, id, u); if (p) pts.push([p[0], p[1], .5]); }
    for (const z of (sc.zones || [])) if (u >= z.t0 && u <= (z.t1 ?? 1)) pts.push([z.at[0], z.at[1], .6]);
    let W0 = 0, mx = 0, mz = 0; for (const [x, z, w] of pts) { mx += x * w; mz += z * w; W0 += w; } mx /= W0; mz /= W0;
    let sx = 0, sz = 0; for (const [x, z] of pts) { sx = Math.max(sx, Math.abs(x - mx)); sz = Math.max(sz, Math.abs(z - mz)); }
    // zoom: si los puntos están separados, la cámara se abre (como máximo ×1,6)
    const D0 = Math.hypot(c.dist, c.h), half = D0 * .262 - 2.2, halfZ = D0 * .42 - 2.5;
    const zoom = clamp(Math.max(sx / Math.max(half, 1), sz / Math.max(halfZ, 1)), 1, 1.6);
    const wantX = mx, wantZ = mz + 1.0;
    if (!camState || camState.si !== si) camState = { x: wantX, z: wantZ, k: zoom, si };
    const a = sc.cam.smooth ?? .14;                                // suavizado por fotograma (≈0,3 s)
    camState.x += (wantX - camState.x) * a; camState.z += (wantZ - camState.z) * a; camState.k += (zoom - camState.k) * a * .6;
    c.x = camState.x; c.z = camState.z; c.dist *= camState.k; c.h *= camState.k;
    if (sc.freeze) { const zf = 1 - .16 * ease(u); c.dist *= zf; c.h *= zf; }   // pausa: acercamiento lento a la jugada
  }
  let povEye = null;
  if (sc.pov) povEye = povCamera(sc, u, t, si, bs);
  else {
    if (camera.fov !== 50) { camera.fov = 50; camera.updateProjectionMatrix(); }
    const cx = c.x + Math.sin(c.yaw) * c.dist, cz = c.z + Math.cos(c.yaw) * c.dist;
    camera.position.set(cx, c.h, cz); camera.lookAt(c.x - Math.sin(c.yaw) * 1.5, 0, c.z - Math.cos(c.yaw) * 1.5);
  }
  const dcam = Math.hypot(c.dist, c.h); if (sc.pov) { scene.fog.near = 70; scene.fog.far = 300; } else { scene.fog.near = Math.max(45, dcam * 1.4); scene.fog.far = scene.fog.near + 100; }
  sun.position.set(c.x + 14, 30, c.z + 22); sun.target.position.set(c.x, 0, c.z); sun.target.updateMatrixWorld();

  // jugadores
  const tA = sc.freeze ? sc.start : t;     // en una pausa (cuenta atrás) todo se queda quieto, también la respiración
  for (const id of S.ids) {
    const P = players[id]; const p = posAt(sc, id, u);
    if (!p || (sc.show && !sc.show.includes(id))) { P.g.visible = false; continue; }
    P.g.visible = true; P.upper.visible = !(sc.pov && sc.pov.id === id); P.shorts.visible = P.upper.visible; for (const m of P.thighs) m.visible = P.upper.visible;
    const key = id;
    const prev = lastPos[key];
    const cont = prev && (prev.si === si || prev.si === si - 1);
    let raw = 0;
    if (cont) raw = Math.hypot(p[0] - prev.x, p[1] - prev.z) * FPS;
    if (!sc.freeze) P.sp = cont ? lerp(P.sp, raw, .35) : raw;      // velocidad suavizada: arranca y frena sin tirones
    const speed = P.sp;
    if (!sc.freeze) runPhase[key] = (runPhase[key] ?? P.ph0) + speed / FPS * 2.6 * P.stride;
    // orientación
    let face;
    if (raw > .6 && cont) face = Math.atan2(p[0] - prev.x, p[1] - prev.z);
    else if (sc.facing && sc.facing[id]) face = Math.atan2(sc.facing[id][0], sc.facing[id][1]);
    else if (bs) face = Math.atan2(bs.x - p[0], bs.z - p[1]);
    else face = id[0] === 'a' ? Math.PI / 2 : -Math.PI / 2;
    const cur = P.g.rotation.y; let d = face - cur; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const locked = actsFor(sc, id).some(ac => LOCK.has(ac.type) && (u - ac.t0) * sc.dur > -.05 && ((u - ac.t0) * sc.dur < (ac.dur || (GESTO_INFO[ac.type] || [.8])[0]) + (ac.hold || 0)));
    if (!sc.freeze && !locked && !sc.rewind) P.g.rotation.y = cont ? cur + d * .16 : face;
    const amp = clamp(speed / 6.5, 0, 1) * .85, ph = runPhase[key] ?? P.ph0;
    const pose = basePose(amp, ph);
    // parado: posición de espera (rodillas flexionadas, peso que va de un pie a otro, respiración)
    const idle = 1 - clamp(speed / 1.2, 0, 1), w = P.ph0;
    pose.kR += .2 * idle; pose.kL += .2 * idle; pose.lR -= .08 * idle; pose.lL -= .08 * idle; pose.lift -= .035 * idle;
    pose.upX += (.08 + .02 * Math.sin(tA * 2.1 + w)) * idle; pose.tZ += .035 * Math.sin(tA * 1.3 + w) * idle;
    pose.aRz += .1 * idle; pose.aLz -= .1 * idle; pose.eR -= .25 * idle; pose.eL -= .25 * idle;
    pose.hY += .18 * Math.sin(tA * .7 + w * 2) * idle;
    if (P.gk && !sc.pov) {   // portero en guardia: más agachado, piernas abiertas, manos delante a la altura de la cintura
      pose.kR += .35 * idle; pose.kL += .35 * idle; pose.lR -= .2 * idle; pose.lL -= .2 * idle; pose.lift -= .08 * idle;
      pose.lRz -= .12 * idle; pose.lLz += .12 * idle; pose.upX += .18 * idle;
      pose.aR -= .55 * idle; pose.aL -= .55 * idle; pose.eR -= .55 * idle; pose.eL -= .55 * idle; pose.aRz += .15 * idle; pose.aLz -= .15 * idle;
    }
    // gestos explícitos (sc.acts) e implícitos (pases/chutes del balón)
    let inGesture = false;
    for (const ac of actsFor(sc, id)) {
      const D = ac.dur || (GESTO_INFO[ac.type] || [.8])[0];
      let k = (u - ac.t0) * sc.dur / D;
      if (k < 0) continue;
      if (k > 1) { if (ac.hold && (k - 1) * D < ac.hold) k = 1; else continue; }
      const fn = GESTOS[ac.type]; if (fn) { fn(pose, k, ac.dir || 1, tA); inGesture = true; }
    }
    // suavizado de la pose: cada articulación persigue su objetivo (sin saltos al empezar o acabar un gesto)
    if (P.pose && cont && !sc.freeze) {
      const al = inGesture ? .55 : .3;
      for (const kk in pose) pose[kk] = P.pose[kk] + (pose[kk] - P.pose[kk]) * al;
    } else if (P.pose && sc.freeze) Object.assign(pose, P.pose);
    P.pose = { ...pose };
    P.knees[1].rotation.x = pose.kR; P.knees[0].rotation.x = pose.kL; P.elbows[1].rotation.x = pose.eR; P.elbows[0].rotation.x = pose.eL;
    P.legs[1].rotation.x = pose.lR; P.legs[0].rotation.x = pose.lL; P.legs[1].rotation.z = pose.lRz; P.legs[0].rotation.z = pose.lLz;
    P.arms[1].rotation.x = pose.aR; P.arms[0].rotation.x = pose.aL; P.arms[1].rotation.z = pose.aRz; P.arms[0].rotation.z = pose.aLz;
    P.upper.rotation.x = pose.upX; P.upper.rotation.z = pose.upZ;
    P.tilt.rotation.set(pose.tX, pose.spin, pose.tZ); P.tilt.position.y = .95 + pose.lift; P.tilt.position.x = pose.sx || 0;
    P.head.rotation.set(pose.hX, pose.hY, 0);
    for (const lk of (sc.look || [])) if (lk.id === id && u > lk.t0 && u < lk.t1) {
      const k = Math.sin((u - lk.t0) / (lk.t1 - lk.t0) * Math.PI); P.head.rotation.y = k * 1.3 * (lk.dir || 1);
    }
    P.g.position.set(p[0], Math.abs(Math.sin(ph)) * .05 * amp, p[1]);
    lastPos[key] = { x: p[0], z: p[1], si };
  }
  if (bs) {
    ball.visible = true;
    const pb = lastPos.__ball;
    if (pb && pb.si === si) { const dx = bs.x - pb.x, dz = bs.z - pb.z; ball.rotation.z -= dx / .15; ball.rotation.x += dz / .15; }
    ball.position.set(bs.x, bs.y - .02, bs.z); lastPos.__ball = { x: bs.x, z: bs.z, si };
  } else ball.visible = false;
  // aro del protagonista
  const me = sc.me && posAt(sc, sc.me, u);
  if (me && !sc.pov) { ring.visible = true; ring.position.x = me[0]; ring.position.z = me[1]; const s = 1 + .08 * Math.sin(t * 6); ring.scale.set(s, s, s); } else ring.visible = false;
  // zonas 3D
  for (const z of zoneMeshes) scene.remove(z); zoneMeshes = [];
  for (const bm of (sc.beams || [])) {
    if (u < (bm.t0 ?? 0) || u > (bm.t1 ?? 1)) continue;
    const a = resolvePt(sc, bm.from, u), b = resolvePt(sc, bm.to, u); if (!a || !b) continue;
    const k = ease(clamp((u - (bm.t0 ?? 0)) * sc.dur / .4, 0, 1));
    const ex = lerp(a[0], b[0], k), ez = lerp(a[1], b[1], k), dx = ex - a[0], dz = ez - a[1], L2 = Math.hypot(dx, dz) || 1;
    const nx = -dz / L2, nz = dx / L2, w0 = (bm.w0 ?? .25) / 2, w1 = (bm.w1 ?? 1.4) / 2 * k;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([a[0] + nx * w0, .03, a[1] + nz * w0, a[0] - nx * w0, .03, a[1] - nz * w0, ex - nx * w1, .03, ez - nz * w1, ex + nx * w1, .03, ez + nz * w1], 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute([1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 3));
    geo.setAttribute('alpha', new THREE.Float32BufferAttribute([.65, .65, .12, .12], 1));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const col = new THREE.Color(bm.color || '#ffffff');
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: col } },
      vertexShader: 'attribute float alpha; varying float va; void main(){ va = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 c; varying float va; void main(){ gl_FragColor = vec4(c, va); }' });
    const m = new THREE.Mesh(geo, mat); scene.add(m); zoneMeshes.push(m);
  }
  for (const z of (sc.zones || [])) {
    if (u < z.t0 || u > (z.t1 ?? 1)) continue;
    const k = clamp((u - z.t0) * sc.dur / .4, 0, 1);
    if (z.rect) {
      const [w, dd] = z.rect, e = easeOutBack(k);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w * e, dd * e), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: .26 + .07 * Math.sin(t * 5), depthWrite: false }));
      m.rotation.x = -Math.PI / 2; m.position.set(z.at[0], .02, z.at[1]); scene.add(m); zoneMeshes.push(m);
      const eg = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(w * e, dd * e)), new THREE.LineBasicMaterial({ color: LIME }));
      eg.rotation.x = -Math.PI / 2; eg.position.set(z.at[0], .025, z.at[1]); scene.add(eg); zoneMeshes.push(eg);
      continue;
    }
    const m = new THREE.Mesh(new THREE.CircleGeometry(z.r * easeOutBack(k), 40), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: .28 + .08 * Math.sin(t * 5), depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(z.at[0], .02, z.at[1]); scene.add(m); zoneMeshes.push(m);
    const rg = new THREE.Mesh(new THREE.RingGeometry(z.r * easeOutBack(k) - .12, z.r * easeOutBack(k), 48), new THREE.MeshBasicMaterial({ color: LIME, transparent: true, opacity: .95, depthWrite: false }));
    rg.rotation.x = -Math.PI / 2; rg.position.set(z.at[0], .022, z.at[1]); scene.add(rg); zoneMeshes.push(rg);
  }
  // cono de visión
  coneMesh.material.opacity = 0;
  for (const cn of (sc.cones || [])) if (u > cn.t0 && u < cn.t1) {
    const p = posAt(sc, cn.id, u); const k = Math.sin(clamp((u - cn.t0) / (cn.t1 - cn.t0), 0, 1) * Math.PI);
    coneMesh.position.set(p[0], .025, p[1]); coneMesh.rotation.z = Math.atan2(cn.dir[1], cn.dir[0]) * -1; coneMesh.material.opacity = .35 * Math.min(1, k * 2);
  }

  {
    let mode = 'none', k = 0;
    for (const dc of (sc.decisions || [])) if (u >= dc.t0 && u <= (dc.t1 ?? 1) + .5) { mode = 'vote'; k = Math.max(k, dc.t0 < 0 ? 1 : (u - dc.t0) * sc.dur / .8); }
    for (const g of (sc.goal || [])) if (u > g.t) { mode = 'gol'; k = (u - g.t) * sc.dur / .7; }
    if (sc.type === 'close' && si > 0 && (S.scenes[si - 1].goal || []).length) { mode = 'gol'; k = 1; }
    updateSigns(mode, sc.freeze ? sc.start : t, clamp(k, 0, 1));
  }
  if (boardTex) { const o = boardOffset(t); boardTex.offset.x = o; for (const bt of boardTexs) bt.offset.x = o; }
  renderer.render(scene, camera);
  ctx.clearRect(0, 0, W, H);
  if (sc.freeze) { ctx.filter = 'saturate(0.3) brightness(0.82) contrast(1.05)'; ctx.drawImage(cv3, 0, 0); ctx.filter = 'none'; } else ctx.drawImage(cv3, 0, 0);
  // viñeta
  const vg = ctx.createRadialGradient(W / 2, H * .5, H * .35, W / 2, H * .5, H * .75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.38)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

  if (sc.rewind || sc.replayOf !== undefined) drawReplayFx(sc, u, t);
  if (sc.pov || (sc.decisions && sc.decisions.length) || sc.freeze) drawPovFx(sc, u, t);
  if (sc.type === 'tip') drawTip(sc, u, t);
  if (sc.type === 'povhook') drawPovHook(sc, u, t);
  if (sc.type === 'hook') drawHook(sc, u, t);
  if (sc.type === 'close') drawClose(sc, u, t);
  drawTransition(t);
  return out.toDataURL('image/jpeg', .9);
}


// ---------- POV (primera persona) ----------
// sc.pov = {id, look:[{u, at:'ball'|id|[x,z]}], sway:[{u0,u1,amt}], ballLead, eye, pitchDist, fov}
let povState = null;
function povTarget(sc, ref, u, bs) {
  if (ref === 'ball') { if (!bs) return null; return bs.tx !== undefined ? [lerp(bs.x, bs.tx, .5), lerp(bs.z, bs.tz, .5)] : [bs.x, bs.z]; }
  if (typeof ref === 'string') return posAt(sc, ref, u);
  return ref;
}
function povCamera(sc, u, t, si, bs) {
  const P = sc.pov, me = posAt(sc, P.id, u);
  let ref = 'ball'; for (const k of (P.look || [])) if (u >= k.u) ref = k.at;
  let tg = povTarget(sc, ref, u, bs) || [me[0] + 5, me[1]];
  let want = Math.atan2(tg[1] - me[1], tg[0] - me[0]);
  if (Math.hypot(tg[0] - me[0], tg[1] - me[1]) < 1.2) want = povState ? povState.yaw : 0;   // balón en los pies: no girar
  for (const w of (P.sway || [])) if (u > w.u0 && u < w.u1) want += w.amt * Math.sin(Math.PI * (u - w.u0) / (w.u1 - w.u0));
  const cont = povState && povState.si === si - 1 || (povState && povState.si === si);
  if (!povState || (!cont && !P.keep)) povState = { yaw: want, x: me[0], z: me[1], si, bob: 0 };
  let d = want - povState.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  povState.yaw += d * (P.smooth ?? .12); povState.si = si;
  const prev = lastPos['__pov']; let sp = 0; if (prev && prev.si === si) sp = Math.hypot(me[0] - prev.x, me[1] - prev.z) * FPS;
  lastPos['__pov'] = { x: me[0], z: me[1], si };
  povState.bob += sp / FPS * 2.6;
  const amp = clamp(sp / 6, 0, 1);
  const eye = (P.eye ?? 1.64) + Math.abs(Math.sin(povState.bob)) * .07 * amp;
  const side = Math.sin(povState.bob) * .05 * amp;
  // golpeo del protagonista: pequeño cabeceo de cámara
  let dip = 0; for (const e of (sc.ball || [])) if ((e.type === 'pass' || e.type === 'shot') && (e.kicker || e.from) === P.id) dip += .35 * Math.exp(-Math.pow((u - e.t0) * sc.dur / .12, 2));
  const fx = Math.cos(povState.yaw), fz = Math.sin(povState.yaw);
  const fov = (P.fov ?? 74) - (sc.freeze ? 9 * ease(u) : 0); if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  // al mirar abajo la cabeza se adelanta y baja un poco (como al buscar el balón con la vista)
  const pdNow = povState.pd ?? (P.pitchDist ?? 5.2), down = clamp((3.6 - pdNow) / 2.6, 0, 1);
  const fwd = .12 - .1 * down;
  camera.position.set(me[0] + fx * fwd - fz * side, eye - .1 * down, me[1] + fz * fwd + fx * side);
  let pd = P.pitchDist ?? 5.2;
  if (P.pitch) { let tgt = pd; for (const k of P.pitch) if (u >= k.u) tgt = k.d; povState.pd = (povState.pd ?? tgt) + (tgt - (povState.pd ?? tgt)) * .12; pd = povState.pd; }
  camera.lookAt(me[0] + fx * pd, -dip, me[1] + fz * pd);
  camera.rotation.z += Math.sin(povState.bob * .5) * .012 * amp;
  updateFpArms(sc, u, t, amp);
  return me;
}

// brazos en primera persona (hijos de la cámara): se balancean al correr y hacen gestos (pedir, señalar, celebrar)
let fpArms = null;
function buildFpArms() {
  scene.add(camera); fpArms = new THREE.Group(); camera.add(fpArms);
  const me = players[S.scenes.find(s => s.pov).pov.id];
  const skin = me.g.getObjectByProperty('type', 'Mesh');   // no se usa: el color de piel va abajo
  const M = c => new THREE.MeshLambertMaterial({ color: c });
  const sleeve = M(0xC6FB02), skinM = M(0xd9a982);
  fpArms.userData.arms = [];
  for (const s of [-1, 1]) {
    const sh = new THREE.Group(); sh.position.set(s * .25, -.34, .06); sh.scale.setScalar(.85); fpArms.add(sh);
    const up = new THREE.Mesh(new THREE.CylinderGeometry(.06, .055, .3, 14), sleeve); up.rotation.x = Math.PI / 2; up.position.z = -.12; sh.add(up);
    const el = new THREE.Group(); el.position.z = -.28; sh.add(el);
    const fa = new THREE.Mesh(new THREE.CylinderGeometry(.05, .042, .28, 14), skinM); fa.rotation.x = Math.PI / 2; fa.position.z = -.14; el.add(fa);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(.055, 14, 10), skinM); hand.scale.set(1, .8, 1.3); hand.position.z = -.3; el.add(hand);
    const th = new THREE.Mesh(new THREE.CapsuleGeometry(.018, .05, 4, 8), skinM); th.position.set(-s * .04, .02, -.29); th.rotation.z = s * .8; el.add(th);
    fpArms.userData.arms.push({ sh, el, s });
  }
  fpArms.visible = false;
}
function updateFpArms(sc, u, t, amp) {
  if (!fpArms) return;
  fpArms.visible = !!sc.pov && sc.pov.hands !== false;
  const ph = povState.bob;
  let mode = 'run'; for (const h of (sc.pov.hands || [])) if (u >= h.u0 && u <= h.u1) mode = h.pose;
  for (const A of fpArms.userData.arms) {
    // carrera: brazos alternos, el codo doblado; se asoman por abajo cuando van hacia delante
    const sw = Math.sin(ph + (A.s > 0 ? 0 : Math.PI)) * (.2 + .6 * amp);
    let rx = -.45 + sw, ry = A.s * .16, ex = .5 + .45 * Math.max(0, sw);
    if (mode === 'pedir' && A.s > 0) { rx = .7 + .06 * Math.sin(t * 9); ry = .12; ex = .25; }
    if (mode === 'senalar' && A.s > 0) { rx = .12; ry = .22; ex = .05; }
    if (mode === 'celebrar') { rx = .95 + .1 * Math.sin(t * 10 + A.s); ry = -A.s * .25; ex = .35; }
    if (mode === 'abrir') { rx = -.05; ry = A.s * .05; ex = .35; }
    if (sc.freeze) { rx = -.32; ry = A.s * .1; ex = .75; }
    A.sh.rotation.x += (rx - A.sh.rotation.x) * .3; A.sh.rotation.y += (ry - A.sh.rotation.y) * .3; A.el.rotation.x += (ex - A.el.rotation.x) * .3;
  }
}

function drawReplayFx(sc, u, t) {
  const chip = (txt, icon) => {
    ctx.save(); ctx.translate(W - 60, 395); ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.font = 'italic 800 44px "Barlow Condensed"';
    const tw = ctx.measureText(txt).width; ctx.fillStyle = 'rgba(8,10,9,0.9)'; rrect(-tw - 100, -34, tw + 124, 68, 12); ctx.fill(); ctx.strokeStyle = LIME; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = LIME; ctx.beginPath();
    if (icon === 'rew') { for (const o of [0, 26]) { ctx.moveTo(-tw - 50 - o, -17); ctx.lineTo(-tw - 76 - o, 0); ctx.lineTo(-tw - 50 - o, 17); } }
    else { ctx.moveTo(-tw - 80, -17); ctx.lineTo(-tw - 52, 0); ctx.lineTo(-tw - 80, 17); }
    ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(txt, 2, 3); ctx.restore(); ctx.textAlign = 'left';
  };
  if (sc.rewind) {   // efecto de cinta rebobinando: líneas, desplazamiento y tinte frío
    ctx.save(); ctx.globalAlpha = .18; ctx.fillStyle = '#9fd8ff'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = .22; ctx.fillStyle = '#000';
    for (let y = (t * 900) % 9; y < H; y += 9) ctx.fillRect(0, y, W, 3);
    ctx.globalAlpha = .55; ctx.fillStyle = '#fff'; const by = (t * 1400) % H; ctx.fillRect(0, by, W, 14); ctx.fillRect(0, (by + H * .55) % H, W, 6);
    ctx.restore(); chip(sc.chip || 'REBOBINA', 'rew');
  } else chip(sc.chip || 'A VELOCIDAD DE PARTIDO', 'play');
}
function drawPovFx(sc, u, t) {
  if (sc.freeze) {   // pausa: bordes lima que laten, barras de cine y distintivo de PAUSA
    const pl = .5 + .5 * Math.sin(u * sc.dur * Math.PI * 2);
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72);
    vg.addColorStop(0, 'rgba(198,251,2,0)'); vg.addColorStop(1, `rgba(198,251,2,${.1 + .12 * pl})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    const bar = 70 * easeOut(clamp(u * sc.dur / .3, 0, 1)); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bar * .0); 
    ctx.save(); ctx.translate(W - 60, 290); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.font = 'italic 800 44px "Barlow Condensed"'; const tw = ctx.measureText('PAUSA').width;
    ctx.fillStyle = 'rgba(8,10,9,0.9)'; rrect(-tw - 96, -34, tw + 120, 68, 12); ctx.fill(); ctx.strokeStyle = LIME; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = LIME; ctx.fillRect(-tw - 76, -17, 10, 34); ctx.fillRect(-tw - 60, -17, 10, 34);
    ctx.fillStyle = '#fff'; ctx.fillText('PAUSA', 2, 3); ctx.restore(); ctx.textAlign = 'left';
  }
  // marco de "cámara en mano": esquinas (solo POV)
  if (sc.pov) {
  ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 6; const m = 34, l = 70;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * l); ctx.lineTo(x, y); ctx.lineTo(x + sx * l, y); ctx.stroke(); }
  ctx.restore();
  }
  // decisiones A / B
  for (const dc of (sc.decisions || [])) {
    if (u < dc.t0 || u > (dc.t1 ?? 1)) continue;
    const tt = (u - dc.t0) * sc.dur, picked = u >= dc.tPick, kp = clamp((u - dc.tPick) * sc.dur / .3, 0, 1);
    const fadeOut = 1 - clamp(((u - (dc.t1 ?? 1)) * sc.dur + .3) / .3, 0, 1);
    ctx.save(); ctx.globalAlpha = fadeOut;
    if (!picked) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, H); }
    const y0 = dc.y ?? (sc.pov ? 1380 : 1760);
    [['A', dc.a], ['B', dc.b]].forEach(([k, txt], i) => {
      const ki = easeOutBack(clamp((tt - i * .12) / .35, 0, 1)); if (ki <= 0) return;
      const good = dc.pick === k, x = W / 2 + (i ? 255 : -255);
      ctx.save(); ctx.translate(x, y0); ctx.scale(ki * (picked && good ? 1 + .12 * easeOutBack(kp) : 1), ki * (picked && good ? 1 + .12 * easeOutBack(kp) : 1)); ctx.rotate(i ? .03 : -.03);
      ctx.globalAlpha = fadeOut * (picked && !good ? 1 - .55 * kp : 1);
      ctx.transform(1, 0, -.12, 1, 0, 0);
      ctx.fillStyle = picked && good ? LIME : 'rgba(10,12,11,0.92)'; ctx.fillRect(-225, -95, 450, 190);
      ctx.lineWidth = 8; ctx.strokeStyle = picked && good ? '#000' : LIME; ctx.strokeRect(-225, -95, 450, 190);
      ctx.fillStyle = picked && good ? '#000' : LIME; ctx.font = 'italic 64px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(k, 0, -45);
      let fs = 76; ctx.font = `italic ${fs}px Anton`; while (ctx.measureText(txt).width > 400) { fs -= 4; ctx.font = `italic ${fs}px Anton`; }
      ctx.fillStyle = picked && good ? '#000' : '#fff'; ctx.fillText(txt, 0, 30);
      ctx.restore();
      if (picked && !good) { const s2 = 70 * easeOutBack(kp); ctx.save(); ctx.globalAlpha = fadeOut; ctx.lineCap = 'round'; for (const [lw, cc] of [[28, '#000'], [15, '#ff3b3b']]) { ctx.lineWidth = lw; ctx.strokeStyle = cc; ctx.beginPath(); ctx.moveTo(x - s2, y0 - s2); ctx.lineTo(x + s2, y0 + s2); ctx.moveTo(x + s2, y0 - s2); ctx.lineTo(x - s2, y0 + s2); ctx.stroke(); } ctx.restore(); }
    });
    // cuenta atrás antes de elegir
    if (!picked && dc.count) {
      const remain = (dc.tPick - u) * sc.dur, n = Math.max(1, Math.ceil(remain)), fr = remain - Math.floor(remain);
      ctx.save(); ctx.translate(W / 2, sc.pov ? 990 : 505); const ks = 1 + .35 * Math.pow(fr, 3);
      ctx.beginPath(); ctx.arc(0, 0, 92, 0, 7); ctx.fillStyle = 'rgba(8,10,9,0.9)'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = LIME;
      ctx.beginPath(); ctx.arc(0, 0, 92, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fr); ctx.stroke();
      ctx.scale(ks, ks); ctx.font = 'italic 120px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; strokeText(String(n), 0, 6, LIME, 12); ctx.restore();
      ctx.save(); ctx.translate(W / 2, sc.pov ? 1170 : 665); ctx.rotate(-.03); ctx.font = 'italic 66px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const q = dc.q || '¿TÚ QUÉ HARÍAS?'; const qw = ctx.measureText(q).width + 60; ctx.transform(1, 0, -.15, 1, 0, 0);
      ctx.fillStyle = LIME; ctx.fillRect(-qw / 2, -46, qw, 92); ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.strokeRect(-qw / 2, -46, qw, 92); ctx.fillStyle = '#000'; ctx.fillText(q, 0, 4); ctx.restore();
    } else if (!picked) { const left = (dc.tPick - u) / (dc.tPick - dc.t0); ctx.lineWidth = 14; ctx.strokeStyle = LIME; ctx.beginPath(); ctx.arc(W / 2, y0 - 200, 46, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * left); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'italic 56px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; strokeText('?', W / 2, y0 - 197, '#fff', 10); }
    ctx.restore(); ctx.textAlign = 'left';
  }
}
function drawPovHook(sc, u, t) {
  const tt = u * sc.dur;
  const gr = ctx.createLinearGradient(0, 0, 0, 900); gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, 900);
  sportTag();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const k = i => easeOutBack(clamp((tt - .1 - i * .3) / .4, 0, 1));
  ctx.save(); ctx.translate(W / 2, 400); ctx.rotate(-.05); ctx.scale(k(0), k(0)); ctx.font = 'italic 190px Anton'; ctx.transform(1, 0, -.12, 1, 0, 0);
  const bw = ctx.measureText('POV').width + 80; ctx.fillStyle = LIME; ctx.fillRect(-bw / 2, -100, bw, 200); ctx.lineWidth = 10; ctx.strokeStyle = '#000'; ctx.strokeRect(-bw / 2, -100, bw, 200);
  ctx.fillStyle = '#000'; ctx.fillText('POV', 0, 8); ctx.restore();
  const fit = (txt, size) => { let s = size; ctx.font = `italic ${s}px Anton`; while (ctx.measureText(txt).width > 980) { s -= 4; ctx.font = `italic ${s}px Anton`; } };
  ctx.save(); ctx.translate(W / 2, 600); ctx.scale(k(1), k(1)); fit(sc.l1, 100); strokeText(sc.l1, 0, 0, '#fff', 14); ctx.restore();
  ctx.save(); ctx.translate(W / 2, 720); ctx.scale(k(2), k(2)); fit(sc.l2, 100); strokeText(sc.l2, 0, 0, LIME, 14); ctx.restore();
  ctx.textAlign = 'left';
}

// ---------- HUD ----------
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function sportTag() {
  ctx.font = 'italic 44px Anton'; const txt = S.sportLabel; const w = ctx.measureText(txt).width + 50;
  ctx.fillStyle = 'rgba(12,22,16,0.88)'; rrect(48, 170, w, 70, 12); ctx.fill();
  ctx.fillStyle = LIME; ctx.fillRect(48, 170, 10, 70);
  ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 76, 207);
}
function strokeText(txt, x, y, fill, sw = 12) { ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = sw; ctx.strokeText(txt, x, y); ctx.fillStyle = fill; ctx.fillText(txt, x, y); }
function legend() {
  ctx.font = 'italic 800 34px "Barlow Condensed"'; ctx.textBaseline = 'middle';
  const y = 205; let x = W - 330;
  ctx.fillStyle = LIME; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#000'; ctx.stroke();
  strokeText('TU EQUIPO', x + 24, y + 2, '#fff', 6);
  x += 175; ctx.fillStyle = '#1e1f22'; ctx.beginPath(); ctx.arc(x, y, 13, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
  strokeText('RIVAL', x + 24, y + 2, '#fff', 6);
}
function drawTip(sc, u, t) {
  // flechas
  for (const a of (sc.arrows || [])) {
    if (u < a.t0 || u > (a.t1 ?? 1)) continue;
    const k = easeOut(clamp((u - a.t0) * sc.dur / .5, 0, 1));
    const p0 = resolvePt(sc, a.from, a.t0), p1 = resolvePt(sc, a.to, a.fix ?? 1);
    drawArrow(p0, p1, k, a.kind, a.bend || 0);
    if (a.xAt && k > .6) { const [x, y] = project(a.xAt[0], .05, a.xAt[1]); const s2 = 34 * easeOutBack(clamp((k - .6) / .4, 0, 1));
      ctx.lineCap = 'round'; for (const [lw, c] of [[22, '#000'], [12, '#ff3b3b']]) { ctx.lineWidth = lw; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(x - s2, y - s2); ctx.lineTo(x + s2, y + s2); ctx.moveTo(x + s2, y - s2); ctx.lineTo(x - s2, y + s2); ctx.stroke(); } }
  }
  // etiquetas sobre jugadores
  const lab = sc.labels || {};
  const items = [];
  for (const id in lab) { const p = posAt(sc, id, u); if (!p) continue; const [x, y, z] = project(p[0], 2.2, p[1]); items.push({ id, x, y, txt: lab[id] }); }
  for (const it of items) { if (sc.pov && it.id === sc.pov.id) continue; drawLabel(it.x, sc.pov ? Math.max(it.y, 470) : it.y, it.txt, it.id === sc.me); }
  // posiciones marcadas (campo completo)
  if (sc.positions && S.roles) for (const id of S.ids) {
    if (lab[id] || (sc.show && !sc.show.includes(id))) continue;
    const p = posAt(sc, id, u); if (!p) continue;
    const [x, y] = project(p[0], 2.1, p[1]);
    const k = easeOutBack(clamp((u * sc.dur - .2 - (S.ids.indexOf(id) % 7) * .06) / .35, 0, 1));
    if (k > 0) roleTag(x, y, S.roles[id] || '', id[0] === 'a', k);
  }
  // bocadillos
  for (const b of (sc.bubbles || [])) if (u > b.t0 && u < b.t1) {
    const p = posAt(sc, b.id, u); let [x, y] = project(p[0], 2.35, p[1]); if (sc.pov) y = Math.max(y, 600);
    const k = easeOutBack(clamp((u - b.t0) * sc.dur / .3, 0, 1)); bubble(x + 40, y - 95, b.txt, k);
  }
  // marcadores: flecha lima que bota encima de un jugador
  for (const mk of (sc.markers || [])) if (u >= mk.t0 && u <= (mk.t1 ?? 1)) {
    const p = posAt(sc, mk.id, u); if (!p) continue; let [x, y, z] = project(p[0], 2.0, p[1]); if (z > 1) continue;
    const k = easeOutBack(clamp((u - mk.t0) * sc.dur / .3, 0, 1)), bob = sc.freeze ? 0 : Math.abs(Math.sin(t * 6)) * 16;
    ctx.save(); ctx.translate(x, y - 20 - bob); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(-30, -44); ctx.lineTo(30, -44); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = LIME; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = '#000'; ctx.stroke();
    if (mk.txt) { ctx.font = 'italic 46px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; strokeText(mk.txt, 0, -80, LIME, 10); }
    ctx.restore(); ctx.textAlign = 'left';
  }
  // zonas: texto
  for (const z of (sc.zones || [])) if (u > z.t0 && u < (z.t1 ?? 1) && z.label) {
    const [x, y] = project(z.at[0], 0, z.at[1] + (z.rect ? z.rect[1] / 2 : z.r) + .3); drawZoneLabel(x, y + 30, z.label);
  }
  // gol
  for (const g of (sc.goal || [])) if (u > g.t) { goalText(clamp((u - g.t) * sc.dur / .5, 0, 1), t); }
  sportTag(); legend();
  // título
  const tk = sc.noWipe ? 1 : easeOutBack(clamp(u * sc.dur / .45, 0, 1));
  ctx.save(); ctx.translate(52, 330); ctx.scale(tk, tk);
  ctx.font = 'italic 92px Anton'; ctx.textBaseline = 'alphabetic'; strokeText(sc.title, 0, 0, LIME, 16);
  const tw = ctx.measureText(sc.title).width; ctx.fillStyle = '#000'; ctx.fillRect(-2, 16, Math.min(220, tw) + 4, 16); ctx.fillStyle = LIME; ctx.fillRect(0, 18, Math.min(216, tw), 11);
  ctx.restore();
  subtitle(sc.sub, sc.noWipe ? 1 : clamp(u * sc.dur / .35, 0, 1), sc.subY);
}
function drawLabel(x, y, txt, me) {
  ctx.font = 'italic 800 40px "Barlow Condensed"'; const w = ctx.measureText(txt).width + 34, h = 54;
  ctx.fillStyle = me ? 'rgba(198,251,2,0.95)' : 'rgba(14,16,15,0.88)'; rrect(x - w / 2, y - h, w, h, 10); ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = me ? '#000' : 'rgba(198,251,2,0.9)'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 12, y); ctx.lineTo(x + 12, y); ctx.lineTo(x, y + 14); ctx.closePath(); ctx.fillStyle = me ? LIME : 'rgba(14,16,15,0.88)'; ctx.fill();
  ctx.fillStyle = me ? '#000' : '#fff'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.fillText(txt, x, y - h / 2 + 2); ctx.textAlign = 'left';
}
function roleTag(x, y, txt, ours, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = 'italic 800 30px "Barlow Condensed"'; const w = ctx.measureText(txt).width + 22, h = 38;
  ctx.fillStyle = ours ? 'rgba(198,251,2,0.95)' : 'rgba(14,16,15,0.9)'; rrect(-w / 2, -h, w, h, 8); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = ours ? '#000' : '#fff'; ctx.stroke();
  ctx.fillStyle = ours ? '#000' : '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, -h / 2 + 1);
  ctx.restore(); ctx.textAlign = 'left';
}
function drawZoneLabel(x, y, txt) {
  ctx.font = 'italic 800 42px "Barlow Condensed"'; const w = ctx.measureText(txt).width + 30;
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -.18, 1, 0, 0);
  ctx.fillStyle = LIME; ctx.fillRect(-w / 2, -26, w, 52); ctx.strokeStyle = '#000'; ctx.lineWidth = 5; ctx.strokeRect(-w / 2, -26, w, 52);
  ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 2); ctx.restore(); ctx.textAlign = 'left';
}
function drawArrow(p0, p1, k, kind, bend) {
  const N = 40, pts = [];
  const mx = (p0[0] + p1[0]) / 2 - (p1[1] - p0[1]) * bend, mz = (p0[1] + p1[1]) / 2 + (p1[0] - p0[0]) * bend;
  for (let i = 0; i <= N * k; i++) { const s = i / N; const x = (1 - s) * (1 - s) * p0[0] + 2 * (1 - s) * s * mx + s * s * p1[0], z = (1 - s) * (1 - s) * p0[1] + 2 * (1 - s) * s * mz + s * s * p1[1]; const q = project(x, .05, z); if (q[2] < 1) pts.push(q); }
  if (pts.length < 2) return;
  const col = kind === 'pass' ? LIME : kind === 'cut' ? '#ff3b3b' : '#ffffff';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, c] of [[17, 'rgba(0,0,0,0.85)'], [9, col]]) {
    ctx.setLineDash(kind === 'run' || kind === 'cut' ? [26, 18] : []); ctx.lineWidth = lw; ctx.strokeStyle = c;
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
  }
  ctx.setLineDash([]);
  const a = pts[pts.length - 1], b = pts[Math.max(0, pts.length - 4)], ang = Math.atan2(a[1] - b[1], a[0] - b[0]);
  ctx.save(); ctx.translate(a[0], a[1]); ctx.rotate(ang);
  ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-22, -20); ctx.lineTo(-22, 20); ctx.closePath();
  ctx.lineWidth = 7; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
function bubble(x, y, txt, k) {
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = 'italic 54px Anton'; const w = ctx.measureText(txt).width + 44, h = 82;
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 6;
  rrect(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-30, h / 2 - 3); ctx.lineTo(-52, h / 2 + 34); ctx.lineTo(-4, h / 2 - 3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(-28, h / 2 - 8, 22, 8);
  ctx.fillStyle = '#000'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4); ctx.restore(); ctx.textAlign = 'left';
}
function goalText(k, t) {
  const s = easeOutBack(k) * (1 + .03 * Math.sin(t * 14));
  ctx.save(); ctx.translate(W / 2, 760); ctx.rotate(-.08); ctx.scale(s, s);
  ctx.font = 'italic 190px Anton'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.strokeStyle = '#000'; ctx.lineWidth = 26; ctx.strokeText('¡GOOOL!', 0, 0); ctx.fillStyle = LIME; ctx.fillText('¡GOOOL!', 0, 0);
  ctx.restore(); ctx.textAlign = 'left';
}
function subtitle(lines, k, Y) {
  if (!lines) return;
  ctx.font = 'italic 800 64px "Barlow Condensed"';
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 90, h = 80 * lines.length + 40;
  const x = (W - w) / 2, y = (Y ?? 1440) + (1 - easeOut(k)) * 40;
  ctx.globalAlpha = k;
  ctx.save(); ctx.translate(x, y); ctx.transform(1, 0, -.12, 1, 0, 0);
  ctx.fillStyle = 'rgba(8,10,9,0.92)'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = LIME; ctx.fillRect(0, 0, 16, h);
  ctx.restore();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
  lines.forEach((l, i) => { ctx.fillStyle = i === lines.length - 1 && lines.length > 1 ? LIME : '#fff'; ctx.fillText(l, W / 2 - 4, y + 60 + i * 80); });
  ctx.textAlign = 'left'; ctx.globalAlpha = 1;
}
function tornBand(y0, y1, seed) {
  const r = rng(seed); ctx.beginPath(); ctx.moveTo(-20, y0);
  for (let x = 0; x <= W + 20; x += 24) ctx.lineTo(x, y0 + (r() - .5) * 26);
  for (let x = W + 20; x >= -20; x -= 24) ctx.lineTo(x, y1 + (r() - .5) * 26);
  ctx.closePath(); ctx.fillStyle = '#050505'; ctx.fill();
  for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.arc(r() * W, (r() < .5 ? y0 - 20 - r() * 50 : y1 + 20 + r() * 50), 3 + r() * 9, 0, 7); ctx.fill(); }
}
function drawHook(sc, u, t) {
  const tt = u * sc.dur;
  ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fillRect(0, 0, W, H);
  sportTag();
  const k0 = easeOut(clamp(tt / .35, 0, 1));
  ctx.save(); ctx.translate((1 - k0) * -W, 0); tornBand(700, 1180, 5); ctx.restore();
  const k1 = easeOutBack(clamp((tt - .15) / .4, 0, 1)), k2 = easeOutBack(clamp((tt - .45) / .4, 0, 1)), k3 = easeOutBack(clamp((tt - .8) / .4, 0, 1));
  const fit = (txt, max, size) => { ctx.font = `italic ${size}px Anton`; let s = size; while (ctx.measureText(txt).width > max && s > 40) { s -= 4; ctx.font = `italic ${s}px Anton`; } return s; };
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(W / 2, 820); ctx.scale(k1, k1); fit(sc.l1, 960, 120); strokeText(sc.l1, 0, 0, '#fff', 14); ctx.restore();
  ctx.save(); ctx.translate(W / 2, 960); ctx.scale(k2, k2); fit(sc.l2, 960, 120); strokeText(sc.l2, 0, 0, LIME, 14); ctx.restore();
  ctx.save(); ctx.translate(W / 2, 1110); ctx.rotate(-.05); ctx.scale(k3, k3);
  ctx.font = 'italic 84px Anton'; const bw = ctx.measureText(sc.box).width + 70;
  ctx.transform(1, 0, -.15, 1, 0, 0); ctx.fillStyle = LIME; ctx.fillRect(-bw / 2, -56, bw, 112); ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.strokeRect(-bw / 2, -56, bw, 112);
  ctx.fillStyle = '#000'; ctx.fillText(sc.box, 0, 4); ctx.restore();
  ctx.textAlign = 'left';
}
function drawClose(sc, u, t) {
  const tt = u * sc.dur;
  ctx.fillStyle = `rgba(4,8,5,${.72 * clamp(tt / .3, 0, 1)})`; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const k = i => easeOutBack(clamp((tt - .1 - i * .18) / .4, 0, 1));
  ctx.save(); ctx.translate(W / 2, 560); ctx.scale(k(0), k(0)); { let fs = 112; ctx.font = `italic ${fs}px Anton`; while (ctx.measureText(sc.q1).width > 980) { fs -= 4; ctx.font = `italic ${fs}px Anton`; } } strokeText(sc.q1, 0, 0, '#fff', 14); ctx.restore();
  ctx.save(); ctx.translate(W / 2, 690); ctx.scale(k(1), k(1)); ctx.font = 'italic 112px Anton'; strokeText('EN CASTELLÓN?', 0, 0, LIME, 14); ctx.restore();
  ctx.save(); ctx.translate(W / 2, 860); ctx.rotate(-.03); ctx.scale(k(2), k(2)); ctx.transform(1, 0, -.15, 1, 0, 0);
  ctx.fillStyle = LIME; ctx.fillRect(-470, -58, 940, 116); ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.strokeRect(-470, -58, 940, 116);
  { const cta = 'ÚNETE A NUESTRA COMUNIDAD DE WHATSAPP'; let fs = 70; ctx.font = `italic ${fs}px Anton`; while (ctx.measureText(cta).width > 880) { fs -= 2; ctx.font = `italic ${fs}px Anton`; }
    ctx.fillStyle = '#000'; ctx.fillText(cta, 0, 4); } ctx.restore();
  ctx.globalAlpha = clamp((tt - .7) / .3, 0, 1);
  ctx.font = 'italic 800 54px "Barlow Condensed"'; ctx.fillStyle = '#fff';
  ctx.fillText('PACHANGAS DE 1 HORA · TÚ VIENES Y JUEGAS', W / 2, 1020);
  ctx.fillText('SIN LIGAS · SIN TORNEOS · SIN COMPROMISO', W / 2, 1090);
  ctx.globalAlpha = 1;
  const kb = easeOutBack(clamp((tt - 1.0) / .4, 0, 1));
  ctx.save(); ctx.translate(W / 2, 1260); ctx.scale(kb, kb);
  ctx.fillStyle = LIME; rrect(-330, -90, 660, 180, 18); ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = '#000'; ctx.font = 'italic 76px Anton'; ctx.fillText('ENLACE EN LA BIO', 0, -26);
  ctx.font = 'italic 800 46px "Barlow Condensed"'; ctx.fillText('O ESCRÍBENOS POR DM', 0, 46); ctx.restore();
  const bob = Math.abs(Math.sin(t * 5)) * 26;
  ctx.save(); ctx.translate(W / 2, 1440 + bob); ctx.globalAlpha = kb;
  ctx.beginPath(); ctx.moveTo(-50, -40); ctx.lineTo(50, -40); ctx.lineTo(0, 30); ctx.closePath(); ctx.fillStyle = LIME; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.restore();
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}
function drawTransition(t) {
  for (let i = 1; i < S.scenes.length; i++) {
    if (S.scenes[i].noWipe) continue;
    const b = S.scenes[i].start, d = t - b;
    if (Math.abs(d) < .22) {
      const k = (d + .22) / .44; // 0..1
      const x = lerp(-W * 1.4, W * 1.4, ease(k));
      ctx.save(); ctx.translate(x, 0); ctx.beginPath(); ctx.moveTo(-200, -100); ctx.lineTo(W + 200, -100); ctx.lineTo(W - 300, H + 100); ctx.lineTo(-700, H + 100); ctx.closePath();
      ctx.fillStyle = LIME; ctx.fill(); ctx.lineWidth = 24; ctx.strokeStyle = '#000'; ctx.stroke(); ctx.restore();
    }
  }
}

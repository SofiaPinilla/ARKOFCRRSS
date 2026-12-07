# -*- coding: utf-8 -*-
# Vídeos 2D (pizarra) de diciembre 2026 (8-20/12). F5 con sport='f5'; F7 sin sport (por defecto).
# Coordenadas normalizadas: x 0-1 (izquierda-derecha), y 0 = portería rival (arriba), 1 = la tuya (abajo).
# La voz se graba sin cierre: el cierre (F5 o F7) se empalma al final de la toma.
import json, sys
from specs_fs import S, run, mv, drib, pas, shot, cut, ghost, tag, bub, zone, goal

CTA_F5 = "¿Quieres jugar a fútbol cinco en Castellón? ¡Únete a nuestra comunidad de WhatsApp! Enlace en la bio, o escríbenos por DM."
CTA_F7 = "¿Quieres jugar a fútbol siete en Castellón? ¡Únete a nuestra comunidad de WhatsApp! Enlace en la bio, o escríbenos por DM."

V = {}

# ---------- M 8/12 20:30 · F5 · Ganáis 2-0 ----------
V['f5_28_ganando'] = dict(sport='f5',
  hook=["¿GANÁIS 2-0", "Y OS RELAJÁIS?", "¡ASÍ LO CERRÁIS!"],
  hook_voice="¿Ganáis dos a cero... y os RELAJÁIS? ¡Así lo cerráis!",
  tts=["[excited] ¿Ganáis dos a cero... y os RELAJÁIS? ¡Así lo cerráis!",
       "[energetic] Uno: no subáis todos. Que siempre quede uno ATRÁS.",
       "[energetic] Dos: balón al pie, sin prisa... que corra el RIVAL.",
       "[energetic] Tres: y si os aprietan... ¡FUERA, sin complicarte!"],
  scenes=[
    S("1 · UNO ATRÁS", ["NO SUBÁIS TODOS:", "SIEMPRE QUEDA UNO ATRÁS"],
      "Uno: no subáis todos. Que siempre quede uno ATRÁS.",
      ball='y3', focus=('y2', 'TÚ'),
      ev=[drib('y3', [0.22, 0.36], 0.06, 0.35), run('y4', [0.74, 0.30], 0.08, 0.35), run('y5', [0.58, 0.22], 0.08, 0.35),
          run('y2', [0.62, 0.70], 0.12, 0.2), run('r5', [0.55, 0.66], 0.12, 0.25),
          bub('y2', '¡ME QUEDO!', 0.45, 0.4), zone([0.5, 0.80], 'SIEMPRE UNO', 0.55, 0.4, 0.09, 'lime')]),
    S("2 · SIN PRISA", ["BALÓN AL PIE, SIN PRISA:", "QUE CORRA EL RIVAL"],
      "Dos: balón al pie, sin prisa. Que corra el RIVAL.",
      ball='y2', focus=('y2', 'TÚ'),
      ev=[pas('y2', 'y3', 0.06, 0.15), run('r3', [0.22, 0.54], 0.08, 0.25),
          pas('y3', 'y2', 0.32, 0.15), run('r5', [0.52, 0.70], 0.3, 0.25),
          pas('y2', 'y4', 0.55, 0.16), run('r4', [0.78, 0.54], 0.58, 0.25), tag('r4', 'CORRIENDO', 0.8)]),
    S("3 · ¡FUERA!", ["SI OS APRIETAN...", "¡FUERA, SIN COMPLICARTE!"],
      "Tres: y si os aprietan... ¡fuera, sin complicarte!",
      ball='y2', focus=('y2', 'TÚ'), pos={'y2': [0.62, 0.82], 'r5': [0.55, 0.74], 'r3': [0.35, 0.72]},
      ev=[run('r5', [0.6, 0.78], 0.04, 0.2), ghost('y2', 'y3', 0.1, [0.45, 0.76]),
          pas('y2', [1.03, 0.62], 0.45, 0.16), zone([0.97, 0.62], 'FUERA', 0.6, 0.4, 0.07, 'lime')]),
  ])

# ---------- X 9/12 20:30 · F7 · El 2-3-1 ----------
S231 = {'y2': [0.27, 0.80], 'y3': [0.73, 0.80], 'y4': [0.12, 0.55], 'y5': [0.5, 0.60], 'y6': [0.88, 0.55], 'y7': [0.5, 0.30]}
V['f7_21_sistema_231'] = dict(
  hook=["¿JUGÁIS A FÚTBOL 7", "SIN SISTEMA?", "PRUEBA EL 2-3-1"],
  hook_voice="¿Jugáis a fútbol siete SIN sistema? Prueba el dos, tres, uno.",
  tts=["[excited] ¿Jugáis a fútbol siete SIN sistema? Prueba el dos, tres, uno.",
       "[energetic] Uno: dos atrás, ABIERTOS, para sacar el balón.",
       "[energetic] Dos: tres en el medio... dos por fuera y uno por DENTRO.",
       "[energetic] Tres: y uno arriba que FIJA a los centrales."],
  scenes=[
    S("1 · DOS ATRÁS", ["DOS ATRÁS, ABIERTOS,", "PARA SACAR EL BALÓN"],
      "Uno: dos atrás, abiertos, para sacar el balón.",
      ball='y1', focus=('y2', 'TÚ'), pos={'y2': [0.45, 0.80], 'y3': [0.55, 0.80], 'y4': [0.12, 0.55], 'y5': [0.5, 0.60], 'y6': [0.88, 0.55]},
      ev=[run('y2', [0.20, 0.82], 0.05, 0.3), run('y3', [0.80, 0.82], 0.05, 0.3),
          pas('y1', 'y2', 0.45, 0.18), tag('y2', 'DEFENSA', 0.7), tag('y3', 'DEFENSA', 0.75)]),
    S("2 · TRES EN MEDIO", ["DOS POR FUERA", "Y UNO POR DENTRO"],
      "Dos: tres en el medio. Dos por fuera y uno por dentro.",
      ball='y2', focus=('y5', 'TÚ'), pos=dict(S231, y2=[0.20, 0.82], y3=[0.80, 0.82]),
      ev=[tag('y4', 'BANDA', 0.08), tag('y6', 'BANDA', 0.18), tag('y5', 'MEDIOCENTRO', 0.28),
          pas('y2', 'y5', 0.45, 0.18), pas('y5', 'y6', 0.7, 0.18)]),
    S("3 · UNO ARRIBA", ["UNO ARRIBA QUE FIJA", "A LOS CENTRALES"],
      "Tres: y uno arriba que fija a los centrales.",
      ball='y5', focus=('y7', 'TÚ'), pos=dict(S231, y2=[0.20, 0.82], y3=[0.80, 0.82], r2=[0.40, 0.22], r3=[0.60, 0.22]),
      ev=[run('y7', [0.5, 0.20], 0.05, 0.25), tag('r2', 'FIJADO', 0.35), tag('r3', 'FIJADO', 0.42),
          zone([0.22, 0.32], 'ESPACIO', 0.5, 0.4, 0.08, 'lime'), pas('y5', [0.24, 0.32], 0.62, 0.2), run('y4', [0.24, 0.32], 0.55, 0.25)]),
  ])

# ---------- J 10/12 20:30 · F5 · Pívot: que te llegue ----------
V['f5_29_pivot_libre'] = dict(sport='f5',
  hook=["¿ERES EL PÍVOT", "Y NUNCA TE LLEGA?", "¡HAZ ESTO!"],
  hook_voice="¿Eres el pívot... y NUNCA te llega? ¡Haz esto!",
  tts=["[excited] ¿Eres el pívot... y NUNCA te llega? ¡Haz esto!",
       "[energetic] Uno: no te quedes pegado al defensa. Sal a un LADO.",
       "[energetic] Dos: si te sigue, deja el HUECO para el ala.",
       "[energetic] Tres: si chuta el ala... ¡tú al RECHACE!"],
  scenes=[
    S("1 · SAL A UN LADO", ["NO TE QUEDES PEGADO:", "SAL A UN LADO"],
      "Uno: no te quedes pegado al defensa. Sal a un lado.",
      ball='y2', focus=('y5', 'TÚ'), pos={'y5': [0.5, 0.28], 'r2': [0.5, 0.22]},
      ev=[ghost('y2', 'y5', 0.05, [0.5, 0.25]), run('y5', [0.68, 0.36], 0.3, 0.25), run('r2', [0.6, 0.28], 0.38, 0.3),
          pas('y2', 'y5', 0.6, 0.2), bub('y5', '¡AQUÍ!', 0.35, 0.3)]),
    S("2 · DEJA EL HUECO", ["SI TE SIGUE,", "DEJA EL HUECO AL ALA"],
      "Dos: si te sigue, deja el hueco para el ala.",
      ball='y2', focus=('y5', 'TÚ'), pos={'y5': [0.5, 0.30], 'r2': [0.5, 0.24]},
      ev=[run('y5', [0.80, 0.40], 0.05, 0.3), run('r2', [0.72, 0.34], 0.1, 0.3), zone([0.42, 0.24], 'HUECO', 0.4, 0.4, 0.08, 'lime'),
          run('y3', [0.40, 0.24], 0.45, 0.25), pas('y2', [0.40, 0.24], 0.55, 0.2)]),
    S("3 · AL RECHACE", ["SI CHUTA EL ALA,", "¡TÚ AL RECHACE!"],
      "Tres: si chuta el ala, ¡tú al rechace!",
      ball='y3', focus=('y5', 'TÚ'), pos={'y3': [0.30, 0.24], 'y5': [0.62, 0.30], 'r2': [0.58, 0.22]},
      ev=[pas('y3', [0.46, 0.06], 0.08, 0.14), run('y5', [0.50, 0.12], 0.12, 0.25), pas([0.46, 0.06], 'y5', 0.3, 0.12),
          shot('y5', 0.52, 0.54), goal(0.64)]),
  ])

# ---------- V 11/12 20:30 · F7 · El penalti ----------
PEN = {'y7': [0.5, 0.20], 'r1': [0.5, 0.055], 'y4': [0.3, 0.30], 'y6': [0.7, 0.30], 'r2': [0.35, 0.33], 'r3': [0.65, 0.33],
       'y5': [0.5, 0.40], 'r5': [0.42, 0.42], 'r6': [0.58, 0.42]}
V['f7_22_penalti'] = dict(
  hook=["¿TE TOCA TIRAR", "EL PENALTI?", "¡HAZ ESTO!"],
  hook_voice="¿Te toca tirar el PENALTI? ¡Haz esto!",
  tts=["[excited] ¿Te toca tirar el PENALTI? ¡Haz esto!",
       "[energetic] Uno: elige el lado ANTES de coger carrerilla... y no lo cambies.",
       "[energetic] Dos: raso y pegado al PALO. Ahí no llega nadie.",
       "[energetic] Tres: no mires al portero. Mira al balón... ¡y DISPARA!"],
  scenes=[
    S("1 · ELIGE ANTES", ["ELIGE EL LADO ANTES", "Y NO LO CAMBIES"],
      "Uno: elige el lado antes de coger carrerilla, y no lo cambies.",
      ball='y7', focus=('y7', 'TÚ'), pos=PEN,
      ev=[zone([0.42, 0.05], 'AQUÍ', 0.1, 0.8, 0.055, 'lime'), run('y7', [0.53, 0.26], 0.3, 0.25), bub('y7', 'IZQUIERDA', 0.5, 0.4)]),
    S("2 · RASO AL PALO", ["RASO Y PEGADO AL PALO:", "AHÍ NO LLEGA NADIE"],
      "Dos: raso y pegado al palo. Ahí no llega nadie.",
      ball='y7', focus=('y7', 'TÚ'), pos=PEN,
      ev=[ghost('y7', [0.5, 0.0], 0.06, [0.5, 0.06]), shot('y7', 0.5, 0.425, 0.12), mv('r1', [0.58, 0.06], 0.5, 0.15), goal(0.64)]),
    S("3 · ¡DISPARA!", ["NO MIRES AL PORTERO:", "MIRA AL BALÓN Y DISPARA"],
      "Tres: no mires al portero. Mira al balón, ¡y dispara!",
      ball='y7', focus=('y7', 'TÚ'), pos=PEN,
      ev=[bub('r1', '¡FALLA!', 0.05, 0.3), tag('y7', 'CONCENTRADO', 0.3), shot('y7', 0.55, 0.58, 0.12), mv('r1', [0.42, 0.06], 0.6, 0.15), goal(0.72)]),
  ])

# ---------- S 12/12 20:30 · F5 · Errores de la primera pachanga ----------
V['f5_30_errores'] = dict(sport='f5',
  hook=["3 ERRORES DE TU", "PRIMERA PACHANGA", "¡NO LOS COMETAS!"],
  hook_voice="Tres errores de tu PRIMERA pachanga de fútbol cinco. ¡No los cometas!",
  tts=["[excited] Tres errores de tu PRIMERA pachanga de fútbol cinco. ¡No los cometas!",
       "[energetic] Uno: ir TODOS detrás del balón. Así queda el campo vacío.",
       "[energetic] Dos: chutar desde tu campo... con el portero bien COLOCADO.",
       "[energetic] Tres: no hablar. Aquí no te conoce nadie: ¡PÍDELA!"],
  scenes=[
    S("1 · TODOS AL BALÓN", ["IR TODOS AL BALÓN", "Y DEJAR EL CAMPO VACÍO"],
      "Uno: ir todos detrás del balón. Así queda el campo vacío.",
      ball='r3', focus=('y3', 'TÚ'), pos={'r3': [0.22, 0.48]},
      ev=[run('y3', [0.25, 0.46], 0.05, 0.3), run('y4', [0.30, 0.50], 0.05, 0.3), run('y5', [0.28, 0.42], 0.05, 0.3), run('y2', [0.32, 0.56], 0.08, 0.3),
          pas('r3', 'r4', 0.5, 0.2), zone([0.75, 0.5], 'VACÍO', 0.62, 0.38, 0.1)]),
    S("2 · CHUTAR DE LEJOS", ["CHUTAR DESDE TU CAMPO", "CON EL PORTERO COLOCADO"],
      "Dos: chutar desde tu campo, con el portero bien colocado.",
      ball='y2', focus=('y2', 'TÚ'),
      ev=[ghost('y2', [0.5, 0.0], 0.05, None, 'bad'), shot('y2', 0.35, 0.5, 0.25), tag('r1', 'FÁCIL', 0.62), bub('y5', '¡PÁSALA!', 0.7, 0.28)]),
    S("3 · ¡PÍDELA!", ["NO HABLAR. AQUÍ NO TE", "CONOCE NADIE: ¡PÍDELA!"],
      "Tres: no hablar. Aquí no te conoce nadie: ¡pídela!",
      ball='y2', focus=('y4', 'TÚ'), pos={'y4': [0.80, 0.50]},
      ev=[bub('y4', '¡SOLO, SOLO!', 0.08, 0.35), pas('y2', 'y4', 0.42, 0.2), drib('y4', [0.70, 0.22], 0.65, 0.25)]),
  ])

for k, v in V.items():
    v['id'] = k
    v['cta_voice'] = CTA_F5 if v.get('sport') == 'f5' else CTA_F7

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/eng/specs_dic.json'
    json.dump(V, open(out, 'w'), ensure_ascii=False, indent=1)
    for k, v in V.items():
        for s in v['scenes']:
            for l in s['sub']:
                if len(l) > 27: print('LONG', k, l, len(l))
    print(len(V), 'videos')

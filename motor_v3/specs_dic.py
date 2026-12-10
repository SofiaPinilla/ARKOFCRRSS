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

# =====================  13–20/12 (temas inspirados en lo más viral de Tuki, con nuestro estilo)  =====================
# ---------- D 13/12 20:30 · F7 · Engáñale con la mirada ----------
V['f7_26_mirada'] = dict(
  hook=["¿SACAS EL BALÓN", "Y TE LO LEEN?", "¡ENGAÑA CON LA MIRADA!"],
  hook_voice="¿Sacas el balón desde atrás... y siempre te lo leen? ¡Engáñales con la mirada!",
  tts=["[excited] ¿Sacas el balón desde atrás... y siempre te lo leen? ¡Engáñales con la MIRADA!",
       "[energetic] Uno: si miras al compañero antes de pasar, el rival se ANTICIPA.",
       "[energetic] Dos: mira a un lado... y pásala al OTRO. El rival se va donde miras.",
       "[energetic] Tres: y si te la devuelven, de PRIMERAS, sin dejar que te encimen."],
  scenes=[
    S("1 · MIRAS AL QUE PASAS", ["SI MIRAS A QUIEN SE LA DAS,", "EL RIVAL SE ANTICIPA"],
      "Uno: si miras al compañero antes de pasar, el rival se ANTICIPA.",
      ball='y2', focus=('y2', 'TÚ'), pos={'r6': [0.70, 0.62], 'r5': [0.36, 0.60]},
      ev=[bub('y2', '¡LE MIRA!', 0.06, 0.3), ghost('y2', 'y4', 0.1, None, 'bad'), run('r6', [0.74, 0.74], 0.3, 0.2),
          cut('y2', 'y4', [0.72, 0.765], 0.42, 0.14), tag('r6', 'SE ANTICIPA', 0.62)]),
    S("2 · MIRA AL OTRO LADO", ["MIRA A UN LADO...", "Y PÁSALA AL OTRO"],
      "Dos: mira a un lado... y pásala al OTRO. El rival se va donde miras.",
      ball='y2', focus=('y2', 'TÚ'), pos={'r6': [0.70, 0.62], 'r5': [0.36, 0.60]},
      ev=[bub('y2', 'MIRO AQUÍ...', 0.05, 0.3), run('r6', [0.76, 0.72], 0.18, 0.25), run('r5', [0.5, 0.66], 0.2, 0.25),
          pas('y2', 'y3', 0.5, 0.17), tag('y3', 'SOLO', 0.7)]),
    S("3 · Y DE PRIMERAS", ["SI TE LA DEVUELVEN,", "¡DE PRIMERAS Y FUERA!"],
      "Tres: y si te la devuelven, de PRIMERAS, sin dejar que te encimen.",
      ball='y3', focus=('y2', 'TÚ'), pos={'y3': [0.18, 0.72], 'r7': [0.5, 0.62], 'r5': [0.30, 0.58]},
      ev=[pas('y3', 'y2', 0.06, 0.15), run('r7', [0.5, 0.74], 0.12, 0.25), pas('y2', 'y6', 0.3, 0.17),
          tag('y2', 'DE PRIMERAS', 0.45), drib('y6', [0.72, 0.42], 0.55, 0.3)]),
  ])

# ---------- L 14/12 20:30 · F7 · Córner: primer palo, segundo palo o en corto ----------
CORNER = {'y4': [0.03, 0.02], 'y7': [0.42, 0.20], 'y6': [0.56, 0.22], 'y5': [0.40, 0.32], 'y3': [0.22, 0.40], 'y2': [0.55, 0.55],
          'r1': [0.5, 0.03], 'r2': [0.44, 0.10], 'r3': [0.58, 0.11], 'r5': [0.50, 0.17], 'r6': [0.36, 0.17], 'r4': [0.62, 0.26], 'r7': [0.5, 0.40]}
V['f7_27_corner'] = dict(
  hook=["¿EN TUS CÓRNERS", "NUNCA PASA NADA?", "¡TRES OPCIONES!"],
  hook_voice="¿En tus córners nunca pasa nada? ¡Tienes tres opciones!",
  tts=["[excited] ¿En tus córners nunca pasa NADA? ¡Tienes tres opciones!",
       "[energetic] Uno: primer palo. Uno entra FUERTE y la peina hacia dentro.",
       "[energetic] Dos: segundo palo. Centro pasado, donde NADIE mira.",
       "[energetic] Tres: en corto. Se la das al que se acerca... y centras con MEJOR ángulo."],
  scenes=[
    S("1 · PRIMER PALO", ["UNO ATACA EL PRIMER PALO", "Y LA PEINA"],
      "Uno: primer palo. Uno entra FUERTE y la peina hacia dentro.",
      ball='y4', focus=('y7', 'TÚ'), pos=CORNER,
      ev=[run('y7', [0.38, 0.07], 0.05, 0.25), run('y6', [0.55, 0.08], 0.1, 0.25), pas('y4', 'y7', 0.3, 0.14),
          tag('y7', 'LA PEINA', 0.42), pas('y7', 'y6', 0.46, 0.1), shot('y6', 0.62, 0.56), goal(0.74)]),
    S("2 · SEGUNDO PALO", ["CENTRO AL SEGUNDO PALO,", "DONDE NADIE MIRA"],
      "Dos: segundo palo. Centro pasado, donde NADIE mira.",
      ball='y4', focus=('y6', 'TÚ'), pos=CORNER,
      ev=[zone([0.68, 0.08], 'NADIE MIRA', 0.08, 0.45, 0.07, 'lime'), run('y6', [0.68, 0.08], 0.1, 0.3),
          run('y7', [0.40, 0.07], 0.1, 0.25), pas('y4', 'y6', 0.32, 0.2), shot('y6', 0.58, 0.6), goal(0.7)]),
    S("3 · EN CORTO", ["EN CORTO AL QUE SE ACERCA", "Y CENTRA CON MEJOR ÁNGULO"],
      "Tres: en corto. Se la das al que se acerca... y centras con MEJOR ángulo.",
      ball='y4', focus=('y5', 'TÚ'), pos=CORNER,
      ev=[run('y5', [0.12, 0.08], 0.04, 0.22), pas('y4', 'y5', 0.28, 0.12), drib('y5', [0.22, 0.11], 0.42, 0.15),
          run('y7', [0.47, 0.09], 0.4, 0.2), pas('y5', 'y7', 0.62, 0.15), tag('y7', 'MEJOR ÁNGULO', 0.78)]),
  ])

# ---------- M 15/12 20:30 · F5 · Portero: sal cuando todavía conduce ----------
V['f5_34_portero_sal'] = dict(sport='f5',
  hook=["PORTERO:", "¿SALES TARDE?", "¡SAL ANTES!"],
  hook_voice="Portero: ¿sales siempre tarde al uno contra uno? ¡Sal antes!",
  tts=["[excited] Portero: ¿sales siempre TARDE al uno contra uno? ¡Sal antes!",
       "[energetic] Uno: si esperas a que frene y levante la cabeza... te regatea o te la PICA.",
       "[energetic] Dos: sal mientras todavía CONDUCE, cuando se le separa el balón del pie.",
       "[energetic] Tres: y al llegar, bajo y abierto. ¡Hazte GRANDE!"],
  scenes=[
    S("1 · SI SALES TARDE", ["SI ESPERAS A QUE FRENE,", "TE REGATEA O TE LA PICA"],
      "Uno: si esperas a que frene y levante la cabeza... te regatea o te la PICA.",
      ball='r5', focus=('y1', 'TÚ'), pos={'r5': [0.5, 0.52], 'y2': [0.62, 0.62]},
      ev=[drib('r5', [0.5, 0.80], 0.04, 0.34, 'rrun'), run('y2', [0.58, 0.72], 0.08, 0.3), run('y1', [0.5, 0.87], 0.42, 0.12),
          tag('y1', 'TARDE', 0.5), pas('r5', [0.53, 1.02], 0.6, 0.12), zone([0.53, 0.97], 'GOL', 0.7, 0.3, 0.06, 'red')]),
    S("2 · SAL MIENTRAS CONDUCE", ["SAL MIENTRAS CONDUCE,", "CON EL BALÓN SEPARADO"],
      "Dos: sal mientras todavía CONDUCE, cuando se le separa el balón del pie.",
      ball='r5', focus=('y1', 'TÚ'), pos={'r5': [0.5, 0.52], 'y2': [0.62, 0.62]},
      ev=[drib('r5', [0.5, 0.72], 0.04, 0.34, 'rrun'), run('y2', [0.58, 0.70], 0.08, 0.3), run('y1', [0.5, 0.77], 0.2, 0.2),
          tag('y1', '¡AHORA!', 0.24), pas('r5', 'y1', 0.42, 0.07), tag('r5', 'SIN TIEMPO', 0.6)]),
    S("3 · HAZTE GRANDE", ["BAJO Y ABIERTO:", "¡HAZTE GRANDE!"],
      "Tres: y al llegar, bajo y abierto. ¡Hazte GRANDE!",
      ball='r5', focus=('y1', 'TÚ'), pos={'r5': [0.5, 0.70], 'y1': [0.5, 0.82], 'y2': [0.6, 0.66]},
      ev=[zone([0.5, 0.835], 'GRANDE', 0.1, 0.6, 0.1, 'lime'), cut('r5', [0.58, 1.02], [0.52, 0.83], 0.45, 0.1),
          tag('y1', '¡PARADA!', 0.62)]),
  ])

# ---------- X 16/12 20:30 · F7 · La contra 3 contra 2 ----------
CONTRA_R = {'r4': [0.78, 0.50], 'r5': [0.44, 0.52], 'r6': [0.62, 0.55], 'r7': [0.32, 0.62]}
V['f7_28_contra_3v2'] = dict(
  hook=["¿ROBÁIS EN MEDIO", "Y SOIS TRES CONTRA DOS?", "¡ASÍ SE MATA!"],
  hook_voice="¿Robáis en el medio y sois tres contra dos? ¡Así se mata la contra!",
  tts=["[excited] ¿Robáis en el medio y sois tres contra DOS? ¡Así se mata la contra!",
       "[energetic] Uno: el primer pase, FUERA. A la banda, donde está el espacio.",
       "[energetic] Dos: el que pasa no se para. ¡Ataca el CENTRO del área!",
       "[energetic] Tres: el tercero llega de cara. ¡Pase ATRÁS... y gol!"],
  scenes=[
    S("1 · PRIMER PASE, FUERA", ["EL PRIMER PASE,", "A LA BANDA"],
      "Uno: el primer pase, FUERA. A la banda, donde está el espacio.",
      ball='y5', focus=('y5', 'TÚ'), pos={'y5': [0.5, 0.56], 'y6': [0.82, 0.54], 'y7': [0.22, 0.52], 'r2': [0.42, 0.30], 'r3': [0.60, 0.30],
                                         'r5': [0.45, 0.66], 'r6': [0.6, 0.68], 'r4': [0.85, 0.7], 'r7': [0.3, 0.72]},
      ev=[zone([0.86, 0.32], 'ESPACIO', 0.05, 0.45, 0.08, 'lime'), run('y6', [0.85, 0.42], 0.05, 0.25), pas('y5', 'y6', 0.25, 0.18),
          drib('y6', [0.86, 0.28], 0.48, 0.35), run('r3', [0.7, 0.28], 0.5, 0.3)]),
    S("2 · ATACA EL CENTRO", ["EL QUE PASA ATACA", "EL CENTRO DEL ÁREA"],
      "Dos: el que pasa no se para. ¡Ataca el CENTRO del área!",
      ball='y6', focus=('y5', 'TÚ'), pos={'y6': [0.86, 0.30], 'y5': [0.5, 0.46], 'y7': [0.24, 0.44], 'r2': [0.48, 0.22], 'r3': [0.70, 0.26], **CONTRA_R},
      ev=[run('y5', [0.52, 0.13], 0.05, 0.4), run('r2', [0.52, 0.16], 0.15, 0.35), run('r3', [0.8, 0.24], 0.1, 0.3),
          drib('y6', [0.86, 0.2], 0.1, 0.35), tag('y5', 'AL CENTRO', 0.35), tag('r2', 'LE SIGUE', 0.6)]),
    S("3 · PASE ATRÁS", ["EL TERCERO LLEGA DE CARA:", "¡PASE ATRÁS Y GOL!"],
      "Tres: el tercero llega de cara. ¡Pase ATRÁS... y gol!",
      ball='y6', focus=('y7', 'TÚ'), pos={'y6': [0.86, 0.2], 'y5': [0.52, 0.13], 'y7': [0.28, 0.40], 'r2': [0.52, 0.16], 'r3': [0.8, 0.24], **CONTRA_R},
      ev=[run('y7', [0.44, 0.25], 0.04, 0.32), pas('y6', 'y7', 0.36, 0.18), tag('y7', 'DE CARA', 0.5), shot('y7', 0.6, 0.42), goal(0.72)]),
  ])

# ---------- J 17/12 20:30 · F5 · Te sigue tu marca: frena y pídela ----------
V['f5_35_frena_pidela'] = dict(sport='f5',
  hook=["¿TE DESMARCAS", "Y TE SIGUEN PEGADO?", "¡FRENA Y PÍDELA!"],
  hook_voice="¿Te desmarcas y tu marca te sigue pegado? ¡Frena y pídela!",
  tts=["[excited] ¿Te desmarcas y tu marca te sigue PEGADO? ¡Frena y pídela!",
       "[energetic] Uno: picas al espacio... y te sigue pegado. El pase no SALE.",
       "[energetic] Dos: frena en SECO. Él sigue corriendo hacia atrás.",
       "[energetic] Tres: pídela. La recibes solo... ¡y de CARA!"],
  scenes=[
    S("1 · TE SIGUE", ["PICAS AL ESPACIO...", "Y TE SIGUE PEGADO"],
      "Uno: picas al espacio... y te sigue pegado. El pase no SALE.",
      ball='y2', focus=('y4', 'TÚ'), pos={'y4': [0.82, 0.58], 'r4': [0.78, 0.52]},
      ev=[run('y4', [0.83, 0.30], 0.05, 0.35), run('r4', [0.80, 0.27], 0.09, 0.35), tag('r4', 'PEGADO', 0.45),
          ghost('y2', 'y4', 0.55, [0.8, 0.4], 'bad')]),
    S("2 · FRENA EN SECO", ["FRENA EN SECO:", "ÉL SIGUE CORRIENDO"],
      "Dos: frena en SECO. Él sigue corriendo hacia atrás.",
      ball='y2', focus=('y4', 'TÚ'), pos={'y4': [0.83, 0.50], 'r4': [0.80, 0.46]},
      ev=[run('y4', [0.83, 0.40], 0.02, 0.16), run('r4', [0.80, 0.22], 0.05, 0.4), tag('y4', '¡FRENA!', 0.2), tag('r4', 'SIGUE', 0.55)]),
    S("3 · ¡PÍDELA!", ["LA RECIBES SOLO", "¡Y DE CARA!"],
      "Tres: pídela. La recibes solo... ¡y de CARA!",
      ball='y2', focus=('y4', 'TÚ'), pos={'y4': [0.83, 0.40], 'r4': [0.80, 0.22]},
      ev=[bub('y4', '¡AQUÍ!', 0.04, 0.3), pas('y2', 'y4', 0.3, 0.2), tag('y4', 'DE CARA', 0.52), drib('y4', [0.62, 0.22], 0.6, 0.3)]),
  ])

# ---------- V 18/12 20:30 · F7 · Defender al de banda ----------
BANDA = {'y3': [0.18, 0.66], 'r6': [0.14, 0.56], 'r5': [0.42, 0.44], 'y5': [0.36, 0.54]}
V['f7_29_defender_banda'] = dict(
  hook=["¿EL EXTREMO RIVAL", "TE GANA SIEMPRE?", "¡NO TE PEGUES!"],
  hook_voice="¿El extremo rival te gana siempre la espalda? ¡No te pegues tanto!",
  tts=["[excited] ¿El extremo rival te gana SIEMPRE la espalda? ¡No te pegues tanto!",
       "[energetic] Uno: si te pegas DEMASIADO, se la pican a la espalda y te gana.",
       "[energetic] Dos: a un metro, siempre ENTRE él y tu portería.",
       "[energetic] Tres: cuando la recibe... ¡ahora sí, ENCIMA! Que no pueda girarse."],
  scenes=[
    S("1 · SI TE PEGAS", ["DEMASIADO CERCA:", "TE GANA LA ESPALDA"],
      "Uno: si te pegas DEMASIADO, se la pican a la espalda y te gana.",
      ball='r5', focus=('y3', 'TÚ'), pos=dict(BANDA, y3=[0.16, 0.58]),
      ev=[tag('y3', 'PEGADO', 0.08), run('r6', [0.12, 0.80], 0.25, 0.32), pas('r5', [0.12, 0.80], 0.3, 0.28),
          run('y3', [0.15, 0.72], 0.34, 0.32), tag('r6', 'TE GANA', 0.66)]),
    S("2 · A UN METRO", ["A UN METRO,", "ENTRE ÉL Y TU PORTERÍA"],
      "Dos: a un metro, siempre ENTRE él y tu portería.",
      ball='r5', focus=('y3', 'TÚ'), pos=BANDA,
      ev=[zone([0.16, 0.62], '1 METRO', 0.08, 0.4, 0.06, 'lime'), run('r6', [0.12, 0.80], 0.4, 0.3),
          pas('r5', [0.12, 0.80], 0.45, 0.28), run('y3', [0.13, 0.79], 0.45, 0.22), tag('y3', 'LLEGAS ANTES', 0.75)]),
    S("3 · ¡AHORA ENCIMA!", ["CUANDO LA RECIBE,", "¡ENCIMA, QUE NO GIRE!"],
      "Tres: cuando la recibe... ¡ahora sí, ENCIMA! Que no pueda girarse.",
      ball='r5', focus=('y3', 'TÚ'), pos=BANDA,
      ev=[pas('r5', 'r6', 0.12, 0.18), run('y3', [0.15, 0.605], 0.3, 0.12), tag('r6', 'NO GIRA', 0.48), pas('r6', 'r5', 0.62, 0.2)]),
  ])

# ---------- S 19/12 20:30 · F5 · Tipos de porteros de pachanga (humor) ----------
V['f5_36_porteros_pachanga'] = dict(sport='f5',
  hook=["TIPOS DE PORTEROS", "DE PACHANGA", "¿CUÁL ERES TÚ?"],
  hook_voice="Tipos de porteros de pachanga. ¿Cuál eres tú?",
  tts=["[excited] Tipos de porteros de PACHANGA. ¿Cuál eres tú?",
       "[energetic] Uno: el que no sale de la línea ni aunque le PAGUEN.",
       "[energetic] Dos: el que se sube a rematar... y le meten gol desde MEDIO campo.",
       "[energetic] Tres: el que siempre la pega arriba... y FUERA. ¡Comenta cuál eres!"],
  scenes=[
    S("1 · EL QUE NO SALE", ["NO SALE DE LA LÍNEA", "NI AUNQUE LE PAGUEN"],
      "Uno: el que no sale de la línea ni aunque le PAGUEN.",
      ball='y5', focus=('r1', 'ÉL'), pos={'y5': [0.5, 0.40], 'r2': [0.62, 0.36]},
      ev=[drib('y5', [0.5, 0.14], 0.04, 0.38), tag('r1', 'NI SE MUEVE', 0.3), shot('y5', 0.5, 0.42), goal(0.62)]),
    S("2 · EL LÍBERO", ["SE SUBE A REMATAR...", "Y GOL DESDE MEDIO CAMPO"],
      "Dos: el que se sube a rematar... y le meten gol desde MEDIO campo.",
      ball='r2', focus=('y1', 'ÉL'), pos={'y1': [0.48, 0.30], 'r2': [0.5, 0.26], 'y2': [0.6, 0.5]},
      ev=[bub('y1', '¡VOY!', 0.02, 0.2), pas('r2', [0.5, 1.02], 0.22, 0.42), run('y1', [0.5, 0.62], 0.28, 0.45), tag('y1', '¿Y AHORA?', 0.5)]),
    S("3 · EL QUE LA PEGA", ["SIEMPRE LA PEGA ARRIBA...", "Y FUERA"],
      "Tres: el que siempre la pega arriba... y FUERA. ¡Comenta cuál eres!",
      ball='y1', focus=('y1', 'ÉL'),
      ev=[pas('y1', [1.06, 0.22], 0.15, 0.35), tag('y1', 'FUERA', 0.55), bub('y2', '¡OTRA VEZ!', 0.6, 0.3)]),
  ])

# ---------- D 20/12 20:30 · F7 · El pase al que pica ----------
PICA = {'y5': [0.44, 0.50], 'y7': [0.56, 0.30], 'r2': [0.52, 0.24], 'r3': [0.70, 0.27], 'r4': [0.3, 0.27], 'r5': [0.4, 0.42]}
V['f7_30_pase_al_que_pica'] = dict(
  hook=["¿TU COMPAÑERO PICA", "Y LE LLEGA ATRÁS?", "¡PÁSALA POR DELANTE!"],
  hook_voice="¿Tu compañero pica al espacio y el pase le llega atrás? ¡Pásala por delante!",
  tts=["[excited] ¿Tu compañero pica al espacio y el pase le llega ATRÁS? ¡Pásala por delante!",
       "[energetic] Uno: si se la das al pie, tiene que FRENAR... y le alcanzan.",
       "[energetic] Dos: pásala al ESPACIO. Donde va a estar, no donde está.",
       "[energetic] Tres: y con el peso JUSTO: que no tenga que frenar, ni le llegue al portero."],
  scenes=[
    S("1 · PASE AL PIE", ["SI SE LA DAS AL PIE,", "TIENE QUE FRENAR"],
      "Uno: si se la das al pie, tiene que FRENAR... y le alcanzan.",
      ball='y5', focus=('y7', 'TÚ'), pos=PICA,
      ev=[run('y7', [0.63, 0.15], 0.04, 0.3), pas('y5', [0.57, 0.27], 0.12, 0.25), run('y7', [0.58, 0.24], 0.38, 0.14),
          tag('y7', 'FRENA', 0.5), run('r2', [0.6, 0.22], 0.36, 0.2), tag('r2', 'LE ALCANZA', 0.66)]),
    S("2 · AL ESPACIO", ["PÁSALA AL ESPACIO,", "DONDE VA A ESTAR"],
      "Dos: pásala al ESPACIO. Donde va a estar, no donde está.",
      ball='y5', focus=('y7', 'TÚ'), pos=PICA,
      ev=[zone([0.66, 0.11], 'ESPACIO', 0.05, 0.5, 0.07, 'lime'), run('y7', [0.66, 0.11], 0.08, 0.38), run('r2', [0.6, 0.16], 0.1, 0.4),
          pas('y5', [0.66, 0.11], 0.14, 0.32), tag('y7', 'SIN FRENAR', 0.62)]),
    S("3 · CON PESO", ["NI MUY FUERTE NI FLOJA:", "QUE NO TENGA QUE FRENAR"],
      "Tres: y con el peso JUSTO: que no tenga que frenar, ni le llegue al portero.",
      ball='y5', focus=('y7', 'TÚ'), pos=PICA,
      ev=[ghost('y5', [0.72, 0.02], 0.04, None, 'bad'), run('y7', [0.64, 0.12], 0.3, 0.32), run('r2', [0.59, 0.17], 0.32, 0.3),
          pas('y5', 'y7', 0.34, 0.28), shot('y7', 0.72, 0.6), goal(0.84)]),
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

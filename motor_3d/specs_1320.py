# Vídeos 3D (estilo explicación, sin A/B) y POV (con A/B) del 15–20/12/2026. Motor con movimiento natural v2.1.
# Cortes: de los tiempos de palabra de la toma (audio/cuts_1320.json); si aún no hay voz, estimados por caracteres.
import json, os, re
from specs_dic3d import mk, close, C, P5, P7, IDS5, IDS7
from specs3d import F5, F7

HERE = os.path.dirname(os.path.abspath(__file__))
GUION = json.load(open(os.path.join(HERE, 'guiones_13_20.json')))
_CJ = os.path.join(HERE, 'audio', 'cuts_1320.json')
CUTS = json.load(open(_CJ)) if os.path.exists(_CJ) else {}
# frases que cierran cada escena (la última va hasta el final de la voz); el cierre de comunidad va aparte
BOUNDS = {
  'f7_31_perfilate': ['atrás?', 'comen.', '¡Rebobina!', 'delante.'],
  'f5_37_barrera':   ['salir?', 'tarde.', '¡Rebobina!', 'tiempo.'],
  'f5_38_uno_menos': ['otro?', 'solo.', '¡Rebobina!', 'balón.'],
  'f7_32_banda':     ['rivales?', 'solo.', '¡Rebobina!', 'portería.'],
  'pov02_nueve_f7':  ['espalda.', 'cara?', 'espacio!'],
  'pov03_presion_f5':['apretar.', 'compañero?', 'robo!'],
}
CLOSE_LEN = {'f5': 6.6, 'f7': 6.6}

def est_cuts(k, sport):
    """cortes aproximados (62 ms por carácter) mientras no hay voz"""
    txt = re.sub(r'\[[^\]]*\]\s*', '', GUION[k]); words = txt.split(); b = BOUNDS[k]
    segs, cur, bi = [], [], 0
    for w in words:
        cur.append(w)
        if bi < len(b) and w == b[bi]: segs.append(' '.join(cur)); cur = []; bi += 1
    if cur: segs.append(' '.join(cur))
    t, cuts = 0.0, [0.0]
    for s in segs: t += len(s) * .062 + .25; cuts.append(round(t, 2))
    cuts[-1] = round(t + .2, 2); cuts.append(round(t + .65 + CLOSE_LEN[sport], 2))
    return cuts

def cuts_of(k, sport): return CUTS.get(k) or est_cuts(k, sport)

V = {}
def tuki(k, sport, me, base, scenes, pads=(.2, 1.0, .5, .6, 1.9, 0)):
    s = mk(k, sport, me, base, scenes); s['cuts'] = cuts_of(k, sport); s['pads'] = list(pads)
    if not CUTS.get(k):   # sin voz todavía: duraciones estimadas (solo para revisar la coreografía)
        s.pop('audio', None); c = s['cuts']; s['durs'] = [round(c[i + 1] - c[i] + s['pads'][i], 2) for i in range(len(c) - 1)]
    return s

# ======================================================================================================
# M 15/12 13:30 · F7 · Recibes en el medio: mira antes y perfílate
B31 = {"a1":[-26,0],"a2":[-16,-5],"a3":[-16,6],"a4":[-6,-14],"a5":[-5,14],"a6":[-3,.6],"a7":[10,2],
       "r1":[26.5,0],"r2":[15,-5],"r3":[15,6],"r4":[7,-11],"r5":[7,11],"r6":[-1.6,1.1],"r7":[-11,6.5]}
V['f7_31_perfilate'] = tuki('f7_31_perfilate', 'f7', 'a6', B31, [
  {"type":"hook","l1":"¿RECIBES EN EL MEDIO","l2":"Y LA DEVUELVES ATRÁS?","box":"¡PERFÍLATE!",
   "ball":[{"type":"hold","id":"a2","t":0}],"facing":{"a6":[{"u":0,"d":[-1,0]}]},
   "moves":[{"id":"r6","to":[-2.1,1.0],"t0":0,"t1":1}],
   "cam":{"keys":[{"u":0,**C(-6,0,30,26,yaw=.35)},{"u":1,**C(-6,0,26,21)}]}},
  {"type":"tip","title":"1 · DE ESPALDAS Y SIN MIRAR","sub":["RECIBES DE ESPALDAS...","¡Y TE COMEN!"],"pos":B31,
   "facing":{"a6":[{"u":0,"d":[-1,0]}]},
   "moves":[{"id":"r6","to":[-2.5,.9],"t0":.08,"t1":.32},{"id":"a4","to":[2,-14],"t0":.15,"t1":.8},
            {"id":"r7","to":[-12,-3],"t0":.4,"t1":.8},{"id":"a6","to":[-3.6,.7],"t0":.35,"t1":.55}],
   "ball":[{"type":"hold","id":"a2","t":0},{"type":"pass","from":"a2","to":"a6","t0":.06,"t1":.3},
           {"type":"pass","from":"a6","to":"a2","t0":.6,"t1":.8}],
   "acts":[{"id":"a6","type":"control","t0":.28},{"id":"a6","type":"brazo","t0":.3,"vs":"r6","dur":1.4}],
   "labels":{"a6":"TÚ","r6":"TE APRIETA","a4":"EXTREMO"},
   "bubbles":[{"id":"a6","txt":"¡NO VEO NADA!","t0":.34,"t1":.58}],
   "beams":[{"from":"a6","to":"a4","w0":.4,"w1":2.0,"t0":.36,"t1":.6,"color":"#ff4d4d"}],
   "cam":{"keys":[{"u":0,**C(-7,-2,20,15,yaw=-1.25)},{"u":1,**C(-5,-2,20,15,yaw=-1.3)}],"follow":False}},
  {"type":"tip","rewind":True,"title":"1 · DE ESPALDAS Y SIN MIRAR","sub":["¡REBOBINA!",""],"cam":{"keys":[{"u":0,**C(-5,-2,20,15,yaw=-1.3)}],"follow":False}},
  {"type":"tip","title":"2 · MIRA Y PERFÍLATE","sub":["MIRA ANTES DE QUE LLEGUE,","ÁBRETE Y CONTROLA ADELANTE"],"pos":B31,
   "facing":{"a6":[{"u":0,"d":[-1,0]},{"u":.12,"d":[.15,-1]}]},
   "look":[{"id":"a6","t0":.02,"t1":.12,"dir":-1}],
   "moves":[{"id":"r6","to":[-2.5,.9],"t0":.12,"t1":.34},{"id":"a6","to":[.8,-1.6],"t0":.36,"t1":.56},
            {"id":"r6","chase":"a6","t0":.38,"t1":1,"lag":.3,"off":[.9,.6]},
            {"id":"a4","to":[12,-12.5],"t0":.2,"t1":.72},{"id":"a4","to":[17,-10.5],"t0":.72,"t1":1},
            {"id":"r4","chase":"a4","t0":.3,"t1":1,"lag":.4,"off":[1.2,1.0]},{"id":"a7","to":[13,1],"t0":.3,"t1":.8}],
   "ball":[{"type":"hold","id":"a2","t":0},{"type":"pass","from":"a2","to":"a6","t0":.18,"t1":.36},
           {"type":"pass","from":"a6","to":"a4","t0":.6,"t1":.74}],
   "acts":[{"id":"a6","type":"control","t0":.35}],
   "labels":{"a6":"TÚ","r6":"TE APRIETA","a4":"EXTREMO"},
   "bubbles":[{"id":"a6","txt":"¡MIRA!","t0":.02,"t1":.14}],
   "beams":[{"from":"a6","to":"a4","w0":.4,"w1":2.0,"t0":.42,"t1":.6,"color":"#C6FB02"}],
   "cam":{"keys":[{"u":0,**C(-9,-2,15,8.5,yaw=-1.25)},{"u":.5,**C(-2,-3,13,7.5,yaw=-1.3)},{"u":1,**C(8,-7,26,17,yaw=-.7)}],"follow":False}},
  {"type":"tip","replayOf":3,"replayFrom":.12,"replayTo":.95,"title":"2 · MIRA Y PERFÍLATE","sub":["Y DE AHÍ, AL HUECO,","¡PARA TU EXTREMO!"]},
  close('f7', [{"type":"hold","id":"a4","t":0}], [{"u":0,**C(10,-6,24,20)},{"u":1,**C(6,-4,30,26,yaw=-.2)}]),
])

# ======================================================================================================
# X 16/12 13:30 · F5 · La falta: que tu barrera no tape a tu portero
FK = [-12, 2]
B37 = {"a1":[-19.3,.2],"a2":[-15,-3.5],"a3":[-15.9,1.35],"a4":[-15.75,.75],"a5":[-9,-4],
       "r1":[18.6,0],"r2":[-4,-1],"r3":[-15.5,-1.5],"r4":[-13.8,3.1],"r5":[-16.2,3.6]}
B37b = dict(B37, **{"a1":[-19.35,-.45],"a3":[-15.85,1.5],"a4":[-15.7,2.15]})
_FK_CAM = [{"u":0,**C(-15.6,.8,13.5,9.2,yaw=-1.25)},{"u":1,**C(-15.4,.8,13.8,9.4,yaw=-1.25)}]
V['f5_37_barrera'] = tuki('f5_37_barrera', 'f5', 'a1', B37, [
  {"type":"hook","l1":"¿FALTA AL BORDE DEL ÁREA","l2":"Y TU PORTERO NI LA VE?","box":"¡COLOCA LA BARRERA!",
   "ball":[{"type":"rest","at":FK,"t":0}],"still":["a3","a4"],
   "cam":{"keys":[{"u":0,**C(-14,1,24,22,yaw=-.9)},{"u":1,**C(-15,1,13,9,yaw=-1.3)}]}},
  {"type":"tip","title":"1 · BARRERA EN MEDIO","sub":["LA BARRERA LE TAPA...","¡Y LA VE TARDE!"],"pos":B37,"still":["a3","a4","a1"],
   "moves":[{"id":"r4","to":[-12.5,2.3],"t0":.15,"t1":.36}],
   "ball":[{"type":"rest","at":FK,"t":0},{"type":"shot","kicker":"r4","fromPt":FK,"to":[-20.35,-1.0],"t0":.38,"t1":.55,"h":.9,"y1":.5}],
   "acts":[{"id":"a1","type":"parada_baja","t0":.52,"dir":1,"hold":3},{"id":"r4","type":"celebrar","t0":.7}],
   "labels":{"a1":"PORTERO","a3":"BARRERA"},
   "beams":[{"from":FK,"to":"a1","w0":.3,"w1":1.2,"t0":.05,"t1":.4,"color":"#ff4d4d"}],
   "bubbles":[{"id":"a1","txt":"¡NO LA VEO!","t0":.12,"t1":.36}],
   "cam":{"keys":_FK_CAM,"follow":False}},
  {"type":"tip","rewind":True,"title":"1 · BARRERA EN MEDIO","sub":["¡REBOBINA!",""],"cam":{"keys":[_FK_CAM[1]],"follow":False}},
  {"type":"tip","title":"2 · BARRERA AL PRIMER PALO","sub":["LA BARRERA, AL PRIMER PALO;","EL PORTERO, VIENDO EL BALÓN"],"pos":B37b,"still":["a3","a4"],
   "moves":[{"id":"r4","to":[-12.5,2.3],"t0":.3,"t1":.5},{"id":"a2","to":[-16.6,-3.4],"t0":.62,"t1":.76}],
   "ball":[{"type":"rest","at":FK,"t":0},
           {"type":"pass","from":"r4","fromPt":FK,"to":[-19.5,-1.05],"t0":.52,"t1":.64,"h":.8,"y1":.5,"gesture":"chut"},
           {"type":"pass","fromPt":[-19.5,-1.05],"to":[-16.7,-3.3],"t0":.65,"t1":.76,"gesture":"none"},
           {"type":"hold","id":"a2","t":.77},
           {"type":"pass","from":"a2","to":[-6,-8.5],"t0":.84,"t1":.98,"h":2.2,"gesture":"despeje"}],
   "acts":[{"id":"a1","type":"parada_baja","t0":.56,"dir":1,"hold":1.5}],
   "labels":{"a1":"PORTERO","a3":"BARRERA"},
   "zones":[{"at":[-20,1.2],"rect":[.8,.9],"label":"PRIMER PALO","t0":.05,"t1":.5}],
   "beams":[{"from":FK,"to":"a1","w0":.3,"w1":1.2,"t0":.08,"t1":.5,"color":"#C6FB02"}],
   "bubbles":[{"id":"a1","txt":"¡LA VEO!","t0":.2,"t1":.45}],
   "cam":{"keys":_FK_CAM,"follow":False}},
  {"type":"tip","replayOf":3,"replayFrom":.28,"replayTo":1,"title":"2 · BARRERA AL PRIMER PALO","sub":["Y SI RECHAZA,","¡TODOS ATENTOS AL REBOTE!"]},
  close('f5', [{"type":"rest","at":[-6,-8.5],"t":0}], [{"u":0,**C(-10,-2,22,19)},{"u":1,**C(-6,-1,28,24,yaw=-.2)}]),
])

# ======================================================================================================
# V 18/12 13:30 · F5 · Con uno menos: el triángulo (jugamos 4 contra 5: el a5 no está)
SHOW4 = ["a1","a2","a3","a4","r1","r2","r3","r4","r5"]
B38 = {"a1":[-18.6,0],"a2":[-13,-1],"a3":[-12,-5.5],"a4":[-11,5],"a5":[30,30],
       "r1":[18.6,0],"r2":[-1,0],"r3":[-7,-6],"r4":[-7,6],"r5":[-12.5,.8]}
B38b = dict(B38, **{"a2":[-14.5,-3.2],"a3":[-14.5,3.2],"a4":[-7.5,0]})
V['f5_38_uno_menos'] = tuki('f5_38_uno_menos', 'f5', 'a4', B38, [
  {"type":"hook","l1":"¿OS QUEDÁIS CON UNO MENOS","l2":"Y OS LLUEVEN GOLES?","box":"¡TRIÁNGULO!","show":SHOW4,
   "ball":[{"type":"hold","id":"r2","t":0}],
   "cam":{"keys":[{"u":0,**C(-6,0,27,24,yaw=1.0)},{"u":1,**C(-9,0,22,18,yaw=1.2)}],"follow":False}},
  {"type":"tip","title":"1 · CADA UNO A SU MARCA","sub":["SI CADA UNO PERSIGUE A SU MARCA,","SIEMPRE QUEDA UNO SOLO"],"pos":B38,"show":SHOW4,
   "moves":[{"id":"r3","to":[-13,-8.5],"t0":.08,"t1":.5},{"id":"r4","to":[-13,8.5],"t0":.08,"t1":.5},{"id":"r5","to":[-15,3.5],"t0":.1,"t1":.45},
            {"id":"a3","chase":"r3","t0":.1,"t1":1,"lag":.3,"off":[-.4,.6]},{"id":"a4","chase":"r4","t0":.1,"t1":1,"lag":.3,"off":[-.4,-.6]},
            {"id":"a2","chase":"r5","t0":.12,"t1":1,"lag":.3,"off":[-.5,-.4]},
            {"id":"r2","to":[-11.5,-.3],"t0":.18,"t1":.66}],
   "ball":[{"type":"hold","id":"r2","t":0},{"type":"shot","kicker":"r2","from":"r2","to":[-20.3,-.9],"t0":.7,"t1":.8}],
   "acts":[{"id":"r2","type":"celebrar","t0":.86}],
   "labels":{"r2":"SOLO"},
   "beams":[{"from":"r2","to":[-20,-.8],"w0":.4,"w1":1.6,"t0":.5,"t1":.72,"color":"#ff4d4d"}],
   "cam":{"keys":[{"u":0,**C(-9,0,22,18,yaw=1.2)},{"u":1,**C(-12,0,21,17,yaw=1.25)}],"follow":False}},
  {"type":"tip","rewind":True,"title":"1 · CADA UNO A SU MARCA","sub":["¡REBOBINA!",""],"show":SHOW4,"cam":{"keys":[{"u":0,**C(-12,0,21,17,yaw=1.25)}],"follow":False}},
  {"type":"tip","title":"2 · EL TRIÁNGULO","sub":["UNO ARRIBA Y DOS ATRÁS:","¡JUNTOS HACIA EL BALÓN!"],"pos":B38b,"show":SHOW4,
   "moves":[{"id":"r3","to":[-9,-7],"t0":.05,"t1":.3},{"id":"r4","to":[-9,7],"t0":.05,"t1":.3},
            {"id":"a4","to":[-8.5,-2.6],"t0":.3,"t1":.5},{"id":"a3","to":[-14.2,.8],"t0":.32,"t1":.52},{"id":"a2","to":[-14.2,-5.2],"t0":.32,"t1":.52},
            {"id":"a4","to":[-7.2,-.2],"t0":.58,"t1":.74},{"id":"a3","to":[-14.3,3.0],"t0":.6,"t1":.76},{"id":"a2","to":[-14.3,-3.0],"t0":.6,"t1":.76}],
   "ball":[{"type":"hold","id":"r2","t":0},{"type":"pass","from":"r2","to":"r3","t0":.24,"t1":.38},
           {"type":"pass","from":"r3","to":"r2","t0":.5,"t1":.62},
           {"type":"shot","kicker":"r2","from":"r2","to":[-19.6,.3],"t0":.8,"t1":.94,"y1":.9,"yRest":.9}],
   "acts":[{"id":"a1","type":"blocaje","t0":.88,"hold":2}],
   "labels":{"a4":"ARRIBA","a2":"ATRÁS","a3":"ATRÁS"},
   "beams":[{"from":"a4","to":"a2","w0":.12,"w1":.12,"t0":.08,"t1":1,"color":"#C6FB02"},{"from":"a2","to":"a3","w0":.12,"w1":.12,"t0":.08,"t1":1,"color":"#C6FB02"},
            {"from":"a3","to":"a4","w0":.12,"w1":.12,"t0":.08,"t1":1,"color":"#C6FB02"}],
   "cam":{"keys":[{"u":0,**C(-10,0,21,17,yaw=1.2)},{"u":1,**C(-11,0,21,17,yaw=1.25)}],"follow":False}},
  {"type":"tip","replayOf":3,"replayFrom":.2,"replayTo":1,"show":SHOW4,"title":"2 · EL TRIÁNGULO","sub":["CERRAD EL CENTRO...","¡Y QUE TIREN DE LEJOS!"]},
  dict(close('f5', [{"type":"hold","id":"a1","t":0}], [{"u":0,**C(-10,0,22,19)},{"u":1,**C(-6,0,28,24,yaw=-.2)}]), show=SHOW4),
])

# ======================================================================================================
# S 19/12 13:30 · F7 · Subes por la banda: si te salen dos, alguien está solo
B32 = {"a1":[-26,0],"a2":[-13,-6],"a3":[-13,6],"a4":[-1,-14],"a5":[2,14],"a6":[-3,-1],"a7":[12.5,-3.2],
       "r1":[26.5,0],"r2":[14,-6.5],"r3":[16,5],"r4":[9.6,-12],"r5":[6,9],"r6":[5,-1],"r7":[-8,3]}
V['f7_32_banda'] = tuki('f7_32_banda', 'f7', 'a4', B32, [
  {"type":"hook","l1":"¿SUBES POR LA BANDA","l2":"Y TE COMES A DOS?","box":"¡LEVANTA LA CABEZA!",
   "ball":[{"type":"hold","id":"a4","t":0}],
   "cam":{"keys":[{"u":0,**C(4,-8,30,26,yaw=.35)},{"u":1,**C(4,-8,26,21)}]}},
  {"type":"tip","title":"1 · TE COMES A DOS","sub":["SI TE SALEN DOS...","¡ALGUIEN SE HA QUEDADO SOLO!"],"pos":B32,
   "moves":[{"id":"a4","to":[7.2,-13.4],"t0":.04,"t1":.56},{"id":"r4","to":[8.5,-12.8],"t0":.12,"t1":.5},{"id":"r2","to":[9.7,-11],"t0":.08,"t1":.55},
            {"id":"r4","to":[4,-12.5],"t0":.68,"t1":1},{"id":"a7","to":[13.5,-3.6],"t0":.2,"t1":.6}],
   "ball":[{"type":"hold","id":"a4","t":0},{"type":"pass","from":"a4","to":"r4","t0":.56,"t1":.62,"gesture":"none"}],
   "acts":[{"id":"r4","type":"entrada","t0":.5},{"id":"a4","type":"lamentarse","t0":.7}],
   "labels":{"a4":"TÚ","a7":"SOLO","r2":"SALE"},
   "cam":{"keys":[{"u":0,**C(-1,-11.5,16,9,yaw=-1.42)},{"u":.5,**C(5,-10.5,16,9.5,yaw=-1.4)},{"u":1,**C(8,-8.5,20,13,yaw=-1.25)}],"follow":False}},
  {"type":"tip","rewind":True,"title":"1 · TE COMES A DOS","sub":["¡REBOBINA!",""],"cam":{"keys":[{"u":0,**C(8,-8.5,20,13,yaw=-1.25)}],"follow":False}},
  {"type":"tip","title":"2 · PASE POR DENTRO","sub":["EL QUE TE SALE DEJA SOLO","A TU DELANTERO: ¡PASE DENTRO!"],"pos":B32,
   "moves":[{"id":"a4","to":[6.6,-13.3],"t0":.04,"t1":.46},{"id":"r4","to":[8.2,-12.8],"t0":.16,"t1":.44},{"id":"r2","to":[9.4,-11],"t0":.08,"t1":.46},
            {"id":"a7","to":[14.6,-4.2],"t0":.36,"t1":.6},{"id":"a7","to":[17.5,-3],"t0":.6,"t1":.72},
            {"id":"r2","chase":"a7","t0":.5,"t1":1,"lag":.5,"off":[1.6,.8]},{"id":"a4","to":[14,-12],"t0":.5,"t1":.9}],
   "ball":[{"type":"hold","id":"a4","t":0},{"type":"pass","from":"a4","to":"a7","t0":.47,"t1":.6},
           {"type":"shot","kicker":"a7","from":"a7","to":[28.3,1.6],"t0":.74,"t1":.84}],
   "acts":[{"id":"a7","type":"control","t0":.59},{"id":"a7","type":"celebrar","t0":.88}],
   "labels":{"a4":"TÚ","a7":"DELANTERO","r2":"SALE"},
   "beams":[{"from":"a4","to":"a7","w0":.4,"w1":1.8,"t0":.32,"t1":.5,"color":"#C6FB02"}],
   "goal":[{"t":.86}],
   "cam":{"keys":[{"u":0,**C(-1,-11.5,16,9,yaw=-1.42)},{"u":.42,**C(6,-9,18,11,yaw=-1.3)},{"u":1,**C(15,-5,26,17,yaw=-.6)}],"follow":False}},
  {"type":"tip","replayOf":3,"replayFrom":.08,"replayTo":.92,"title":"2 · PASE POR DENTRO","sub":["SI SOLO TE SALE UNO,","AHÍ SÍ: ¡ENCÁRALO!"]},
  close('f7', [{"type":"rest","at":[28.3,1.6],"t":0}], [{"u":0,**C(12,-4,24,20)},{"u":1,**C(8,-2,30,26,yaw=-.2)}]),
])

# ======================================================================================================
# POV (con decisión A/B y pausa de 3 s). La voz lleva 3 s de silencio insertados tras la pregunta.
def pov_cuts(k, sport):
    if CUTS.get(k): return CUTS[k]
    c = est_cuts(k, sport)          # [0, hook, pregunta, resolución, final(+.2), total]
    return [c[0], c[1], c[2], round(c[2] + 3.0, 2)] + [round(x + 3.0, 2) for x in c[3:]]

def pov(k, sport, me, base, scenes, pads):
    f7 = sport == 'f7'
    s = {"id": k, "audio": f"audio/{k}_pausas.wav", "cuts": pov_cuts(k, sport), "pads": list(pads),
         "sportLabel": "FÚTBOL 7 · POV" if f7 else "FÚTBOL 5 · POV", "pitch": P7 if f7 else P5,
         "ids": IDS7 if f7 else IDS5, "roles": F7["roles"] if f7 else F5["roles"], "me": me, "base": base, "scenes": scenes}
    if not CUTS.get(k):
        s.pop('audio'); c = s['cuts']; s['durs'] = [round(c[i + 1] - c[i] + pads[i], 2) for i in range(len(c) - 1)]
    return s

def _P(id, **kw): return {"id": id, "ballLead": 1.0, **kw}
_CAM0 = {"keys": [{"u": 0, "x": 0}]}

# J 17/12 13:30 · POV F7 · Eres el 9 de espaldas: ¿te giras o la dejas de cara?
BP2 = {"a1":[-26,0],"a2":[-14,-6],"a3":[-14,6],"a4":[1,-13],"a5":[1,13],"a6":[-1,2],"a7":[11,.4],
       "r1":[26.5,0],"r2":[12.1,1.4],"r3":[15,7],"r4":[8,-10],"r5":[8,10],"r6":[3.5,4],"r7":[-8,0]}
V['pov02_nueve_f7'] = pov('pov02_nueve_f7', 'f7', 'a7', BP2, [
  {"type":"povhook","l1":"ERES EL NUEVE: TE LA METEN AL PIE","l2":"¿QUÉ HARÍAS TÚ?",
   "pov": _P("a7", look=[{"u":0,"at":"a6"},{"u":.28,"at":"r2"},{"u":.5,"at":"ball"}], pitch=[{"u":0,"d":7},{"u":.55,"d":2.4},{"u":.75,"d":1.2}],
             hands=[{"u0":0,"u1":.3,"pose":"pedir"}], lead=[{"u":0,"v":.5}]),
   "moves":[{"id":"r2","to":[11.9,1.2],"t0":.1,"t1":.9},{"id":"a6","to":[2,2],"t0":.5,"t1":1}],
   "ball":[{"type":"hold","id":"a6","t":0},{"type":"pass","from":"a6","to":"a7","t0":.36,"t1":.72}],
   "acts":[{"id":"a7","type":"control","t0":.7,"dur":.8}],
   "labels":{"r2":"PEGADO"},
   "facing":{"a7":[-1,.05]},"cam":_CAM0},
  {"type":"tip","title":"1 · DE ESPALDAS","sub":["EL CENTRAL, ENCIMA...","¿TE GIRAS O LA DEJAS DE CARA?"],"subY":1650,"pos":"prev",
   "pov": _P("a7", look=[{"u":0,"at":"ball"},{"u":.25,"at":"a6"}], pitch=[{"u":0,"d":1.2},{"u":.3,"d":6.5}], lead=[{"u":0,"v":.5}]),
   "moves":[{"id":"a6","to":[6.5,2.2],"t0":0,"t1":1},{"id":"r2","to":[11.8,1.0],"t0":0,"t1":.6},{"id":"r6","to":[5,4.2],"t0":0,"t1":1}],
   "ball":[{"type":"hold","id":"a7","t":0}],
   "acts":[{"id":"a6","type":"pedir","t0":.45,"dur":3}],
   "labels":{"a6":"LLEGA DE CARA","r2":"PEGADO"},
   "decisions":[{"t0":.55,"tPick":9,"t1":2,"a":"GIRARTE","b":"DE CARA","pick":"B"}],
   "facing":{"a7":[-1,.05]},"cam":_CAM0},
  {"type":"tip","freeze":True,"noWipe":True,"title":"1 · DE ESPALDAS","sub":["EL CENTRAL, ENCIMA...","¿TE GIRAS O LA DEJAS DE CARA?"],"subY":1650,"pos":"prev",
   "pov": _P("a7", look=[{"u":0,"at":"a6"}], pitch=[{"u":0,"d":6.5}]),
   "ball":[{"type":"hold","id":"a7","t":0}],
   "acts":[{"id":"a6","type":"pedir","t0":-.2,"dur":9}],
   "labels":{"a6":"LLEGA DE CARA"},
   "markers":[{"id":"a6","t0":.05,"txt":"¡DE CARA!"}],
   "arrows":[{"from":[10.3,.9],"to":[7,2.1],"kind":"pass","t0":.12}],
   "decisions":[{"t0":-1,"tPick":1.0,"t1":1.2,"a":"GIRARTE","b":"DE CARA","pick":"B","count":True}],
   "facing":{"a7":[-1,.05]},"cam":_CAM0},
  {"type":"tip","noWipe":True,"title":"1 · DE ESPALDAS","sub":["¡DE CARA! SE LA DEJAS","AL QUE LLEGA... ¡Y AL ESPACIO!"],"subY":1650,"pos":"prev",
   "pov": _P("a7", look=[{"u":0,"at":"a6"},{"u":.4,"at":[20,-3]},{"u":.8,"at":"a6"}], pitch=[{"u":0,"d":6.5},{"u":.04,"d":2.2},{"u":.25,"d":6.5}],
             hands=[{"u0":.75,"u1":1,"pose":"pedir"}], lead=[{"u":0,"v":.8}]),
   "moves":[{"id":"a7","to":[17.5,-3.2],"t0":.3,"t1":1},{"id":"a6","to":[8,2],"t0":0,"t1":.3},
            {"id":"r2","chase":"a7","t0":.32,"t1":1,"lag":.6,"off":[1.8,1.0]}],
   "ball":[{"type":"hold","id":"a7","t":0},{"type":"pass","from":"a7","to":"a6","t0":.06,"t1":.22}],
   "acts":[{"id":"a6","type":"control","t0":.22}],
   "labels":{"a6":"DE CARA"},
   "decisions":[{"t0":-1,"tPick":0,"t1":.25,"a":"GIRARTE","b":"DE CARA","pick":"B"}],
   "zones":[{"at":[19,-3.5],"rect":[4,3.5],"label":"ESPACIO","t0":.35,"t1":.95}],
   "facing":{"a7":[-1,.05]},"cam":_CAM0},
  {"type":"tip","title":"2 · TE LA DEVUELVE","sub":["¡Y GOL! SI EL CENTRAL NO TE SIGUE,","ENTONCES SÍ: GÍRATE"],"subY":1650,"pos":"prev",
   "pov": _P("a7", look=[{"u":0,"at":"ball"},{"u":.3,"at":[28,1.2]},{"u":.7,"at":"a6"}], pitch=[{"u":0,"d":3},{"u":.2,"d":1.4},{"u":.32,"d":7}],
             hands=[{"u0":.6,"u1":1,"pose":"celebrar"}], lead=[{"u":0,"v":.8}]),
   "moves":[{"id":"a7","to":[20.5,-3.5],"t0":0,"t1":.35},{"id":"r1","to":[26,-.8],"t0":.1,"t1":.4},{"id":"a6","to":[14,1],"t0":.2,"t1":1}],
   "ball":[{"type":"hold","id":"a6","t":0},{"type":"pass","from":"a6","to":"a7","t0":.02,"t1":.22},
           {"type":"shot","kicker":"a7","from":"a7","to":[28.3,1.7],"t0":.34,"t1":.46}],
   "acts":[{"id":"a7","type":"control","t0":.21},{"id":"r1","type":"parada","t0":.4,"dir":1,"hold":3},{"id":"a6","type":"celebrar","t0":.62}],
   "goal":[{"t":.5}],
   "cam":_CAM0},
  {"type":"close","q1":"¿QUIERES JUGAR A FÚTBOL 7",
   "pov": _P("a7", look=[{"u":0,"at":"a6"}], keep=True, hands=[{"u0":0,"u1":1,"pose":"celebrar"}], pitch=[{"u":0,"d":7}]),
   "pos":"prev","ball":[{"type":"rest","at":[28.4,1.7],"t":0}],
   "acts":[{"id":"a6","type":"celebrar","t0":0,"dur":2.0},{"id":"r1","type":"parada","t0":-2,"dir":1,"hold":9}],
   "cam":_CAM0},
], pads=(.3, 0, 0, .3, .9, 0))

# D 20/12 13:30 · POV F5 · Sales a apretar: ¿solo o con tu compañero?
BP3 = {"a1":[-18.6,0],"a2":[-5,.5],"a3":[-1.5,-3.2],"a4":[1,5],"a5":[3,1],
       "r1":[18.6,0],"r2":[10.5,-1.2],"r3":[9.5,-5.8],"r4":[8.5,6.5],"r5":[-2,0]}
V['pov03_presion_f5'] = pov('pov03_presion_f5', 'f5', 'a3', BP3, [
  {"type":"povhook","l1":"ERES EL ALA: VAS A APRETAR","l2":"¿QUÉ HARÍAS TÚ?",
   "pov": _P("a3", look=[{"u":0,"at":"r2"}], pitch=[{"u":0,"d":8}], lead=[{"u":0,"v":.5}]),
   "moves":[{"id":"a3","to":[1.5,-2.8],"t0":.2,"t1":1},{"id":"r2","to":[10.4,-1.2],"t0":0,"t1":1}],
   "ball":[{"type":"hold","id":"r1","t":0},{"type":"pass","from":"r1","to":"r2","t0":.15,"t1":.5}],
   "labels":{"r2":"SU CIERRE"},
   "cam":_CAM0},
  {"type":"tip","title":"1 · LA PRESIÓN","sub":["VAS A APRETAR AL CIERRE...","¿SOLO O CON TU COMPAÑERO?"],"subY":1650,"pos":"prev",
   "pov": _P("a3", look=[{"u":0,"at":"r2"},{"u":.45,"at":"a5"}], pitch=[{"u":0,"d":8}]),
   "moves":[{"id":"a3","to":[3,-2.5],"t0":0,"t1":1},{"id":"a5","to":[8,-4.2],"t0":0,"t1":1}],
   "ball":[{"type":"hold","id":"r2","t":0}],
   "labels":{"r2":"SU CIERRE","a5":"TU COMPAÑERO","r3":"LIBRE"},
   "decisions":[{"t0":.55,"tPick":9,"t1":2,"a":"SOLO","b":"EN PAREJA","pick":"B"}],
   "cam":_CAM0},
  {"type":"tip","freeze":True,"noWipe":True,"title":"1 · LA PRESIÓN","sub":["VAS A APRETAR AL CIERRE...","¿SOLO O CON TU COMPAÑERO?"],"subY":1650,"pos":"prev",
   "pov": _P("a3", look=[{"u":0,"at":[10,-3.2]}], pitch=[{"u":0,"d":8}]),
   "ball":[{"type":"hold","id":"r2","t":0}],
   "labels":{"r2":"SU CIERRE","a5":"TU COMPAÑERO","r3":"LIBRE"},
   "arrows":[{"from":[10.2,-1.6],"to":[9.6,-5.4],"kind":"cut","t0":.12,"xAt":[9.85,-3.6]}],
   "zones":[{"at":[8.6,-3.9],"r":1.0,"t0":.3}],
   "markers":[{"id":"a5","t0":.3,"txt":"¡TAPA EL PASE!"}],
   "decisions":[{"t0":-1,"tPick":1.0,"t1":1.2,"a":"SOLO","b":"EN PAREJA","pick":"B","count":True}],
   "cam":_CAM0},
  {"type":"tip","noWipe":True,"title":"1 · LA PRESIÓN","sub":["¡EN PAREJA! TÚ APRIETAS,","ÉL TAPA EL PASE... ¡Y ROBO!"],"subY":1650,"pos":"prev",
   "pov": _P("a3", look=[{"u":0,"at":"r2"},{"u":.7,"at":"ball"}], pitch=[{"u":0,"d":8},{"u":.5,"d":5}], hands=[{"u0":.2,"u1":.55,"pose":"abrir"}]),
   "moves":[{"id":"a5","to":[9.2,-3.6],"t0":0,"t1":.45},{"id":"a3","to":[9.2,-1.9],"t0":.04,"t1":.62},{"id":"r2","to":[11.2,-1.4],"t0":.2,"t1":.6}],
   "ball":[{"type":"hold","id":"r2","t":0},{"type":"pass","from":"r2","to":"a5","t0":.62,"t1":.72}],
   "acts":[{"id":"a5","type":"control","t0":.71},{"id":"r2","type":"lamentarse","t0":.8}],
   "labels":{"a5":"TU COMPAÑERO"},
   "markers":[{"id":"a5","t0":.74,"txt":"¡ROBO!"}],
   "decisions":[{"t0":-1,"tPick":0,"t1":.25,"a":"SOLO","b":"EN PAREJA","pick":"B"}],
   "cam":_CAM0},
  {"type":"tip","title":"2 · ¡ROBO!","sub":["¡ROBO!","Y DE AHÍ, DIRECTO A PORTERÍA"],"subY":1650,"pos":"prev",
   "pov": _P("a3", look=[{"u":0,"at":"ball"},{"u":.3,"at":[20,0]}], pitch=[{"u":0,"d":4},{"u":.22,"d":1.4},{"u":.4,"d":7}],
             hands=[{"u0":.65,"u1":1,"pose":"celebrar"}], lead=[{"u":0,"v":.8}]),
   "moves":[{"id":"a3","to":[13.5,-2.6],"t0":0,"t1":.4},{"id":"r1","to":[18.3,-.8],"t0":.1,"t1":.45}],
   "ball":[{"type":"hold","id":"a5","t":0},{"type":"pass","from":"a5","to":"a3","t0":.03,"t1":.22},
           {"type":"shot","kicker":"a3","from":"a3","to":[20.35,1.1],"t0":.4,"t1":.52}],
   "acts":[{"id":"a3","type":"control","t0":.21},{"id":"r1","type":"parada_baja","t0":.45,"dir":1,"hold":3},{"id":"a5","type":"celebrar","t0":.62}],
   "goal":[{"t":.55}],
   "cam":_CAM0},
  {"type":"close","q1":"¿QUIERES JUGAR A FÚTBOL 5",
   "pov": _P("a3", look=[{"u":0,"at":"a5"}], keep=True, hands=[{"u0":0,"u1":1,"pose":"celebrar"}], pitch=[{"u":0,"d":7}]),
   "pos":"prev","ball":[{"type":"rest","at":[20.4,1.1],"t":0}],
   "acts":[{"id":"a5","type":"celebrar","t0":0,"dur":2.0},{"id":"r1","type":"parada_baja","t0":-2,"dir":1,"hold":9}],
   "cam":_CAM0},
], pads=(.3, 0, 0, .3, .9, 0))

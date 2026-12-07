# Vídeos POV (primera persona). Coordenadas en metros: x = largo (portería rival en +20), z = ancho (z<0 grada).
from specs3d import F5

_POV = lambda **kw: {"id": "a4", "ballLead": 1.7, **kw}

POV01 = {
  "id": "pov01_ala_f5",
  "audio": "audio/pov01.mp3",
  "cuts": [0, 3.8, 9.95, 14.44, 19.82, 26.59], "pads": [0.3, 0.5, 0.6, 1.0, 1.0],
  "sportLabel": "FÚTBOL 5 · POV",
  "pitch": {"L": 40, "Wd": 20, "sport": "f5"},
  "ids": ["a1","a2","a3","a4","a5","r1","r2","r3","r4","r5"],
  "roles": F5["roles"],
  "me": "a4",
  "base": {"a1":[-17,0],"a2":[-5,1],"a3":[3,-6],"a4":[0,6.5],"a5":[10,0.5],
           "r1":[18.6,0],"r2":[12.6,1.4],"r3":[6,-4],"r4":[7,5],"r5":[9,-1]},
  "scenes": [
    # GANCHO: el cierre te la pasa; miras cómo llega
    {"type":"povhook","l1":"ERES EL ALA: TE LLEGA EL BALÓN","l2":"¿QUÉ HARÍAS TÚ?",
     "pov": _POV(look=[{"u":0,"at":"ball"}]),
     "moves":[{"id":"a4","to":[1.2,6.3],"t0":.3,"t1":1},{"id":"r4","to":[6.5,5.2],"t0":.2,"t1":1},
              {"id":"a5","to":[10.5,0.8],"t0":0,"t1":1},{"id":"a3","to":[4,-6.2],"t0":0,"t1":1},{"id":"a2","to":[-4,1],"t0":0,"t1":1}],
     "ball":[{"type":"hold","id":"a2","t":0},{"type":"pass","from":"a2","to":"a4","t0":.2,"t1":.75}],
     "cam":{"keys":[{"u":0,"x":0}]}},
    # 1 · TE ENCARA UNO: ¿regate o pase? → pase al pívot y arranca
    {"type":"tip","title":"1 · LEVANTA LA CABEZA","sub":["¿REGATE O PASE?","¡PASE AL PÍVOT Y ARRANCA!"],"subY":1650,
     "pov": _POV(look=[{"u":0,"at":"r4"},{"u":.3,"at":"a5"},{"u":.52,"at":"ball"},{"u":.72,"at":[16,6.5]}]),
     "moves":[{"id":"a4","to":[3.6,6.0],"t0":0,"t1":.45},{"id":"r4","to":[6.3,5.8],"t0":.05,"t1":.4},
              {"id":"a4","to":[9.6,7.7],"t0":.66,"t1":1},{"id":"r4","to":[5.6,4.4],"t0":.6,"t1":1},
              {"id":"a5","to":[11,1.4],"t0":.1,"t1":.5},{"id":"r2","to":[13,1.7],"t0":.1,"t1":.6},
              {"id":"r5","to":[8.5,-.5],"t0":0,"t1":1},{"id":"a3","to":[6,-6],"t0":.2,"t1":1},{"id":"r3","to":[7,-4.4],"t0":.2,"t1":1},
              {"id":"a2","to":[-2,1.5],"t0":0,"t1":1}],
     "ball":[{"type":"hold","id":"a4","t":0},{"type":"pass","from":"a4","to":"a5","t0":.5,"t1":.64}],
     "acts":[{"id":"a5","type":"pedir","t0":.2,"dur":1.6}],
     "labels":{"a5":"TU PÍVOT","r4":"TE ENCARA"},
     "bubbles":[{"id":"a5","txt":"¡SOLO!","t0":.4,"t1":.7}],
     "decisions":[{"t0":.17,"tPick":.39,"t1":.52,"a":"REGATE","b":"PASE","pick":"B"}],
     "cam":{"keys":[{"u":0,"x":0}]}},
    # 2 · TE LA DEVUELVE: amago a la izquierda y sales por la derecha
    {"type":"tip","title":"2 · AMAGA Y SAL","sub":["QUEDA UNO: AMAGA A LA IZQUIERDA...","¡Y SAL POR LA DERECHA!"],"subY":1650,
     "pov": _POV(look=[{"u":0,"at":"ball"},{"u":.3,"at":"r2"},{"u":.68,"at":[19,3.5]}],
                 sway=[{"u0":.42,"u1":.6,"amt":-.45}]),
     "moves":[{"id":"a4","to":[12.0,6.2],"t0":0,"t1":.32},{"id":"r2","to":[14.6,5.0],"t0":.05,"t1":.42},
              {"id":"a4","to":[12.4,5.8],"t0":.36,"t1":.5},
              {"id":"r2","to":[14.8,3.3],"t0":.46,"t1":.62},
              {"id":"a4","to":[16.0,7.0],"t0":.6,"t1":1},
              {"id":"a5","to":[12.5,0.4],"t0":.2,"t1":1},{"id":"r5","to":[11.5,-.2],"t0":0,"t1":1},
              {"id":"r1","to":[18.6,1.6],"t0":.3,"t1":1},{"id":"a3","to":[9,-5],"t0":0,"t1":1},{"id":"r3","to":[10,-3.6],"t0":0,"t1":1}],
     "ball":[{"type":"hold","id":"a5","t":0},{"type":"pass","from":"a5","to":"a4","t0":.02,"t1":.26}],
     "acts":[{"id":"a4","type":"amago","t0":.42,"dur":.7}],
     "labels":{"r2":"EL ÚLTIMO"},
     "arrows":[{"from":[12.8,6.1],"to":[16.4,7.2],"kind":"run","t0":.5,"t1":.85,"bend":-.1}],
     "cam":{"keys":[{"u":0,"x":0}]}},
    # 3 · SALE EL PORTERO: ¿picarla o cruzada? → cruzada y rasa al palo largo
    {"type":"tip","title":"3 · CRUZADA Y RASA","sub":["¿PICARLA O CRUZADA?","¡CRUZADA Y RASA AL PALO LARGO!"],"subY":1650,
     "pov": _POV(look=[{"u":0,"at":"r1"},{"u":.5,"at":[20,-1.1]},{"u":.84,"at":"a5"}], smooth=.1),
     "moves":[{"id":"a4","to":[16.8,5.0],"t0":0,"t1":.36},{"id":"r1","to":[19.0,2.9],"t0":.05,"t1":.45},
              {"id":"r2","to":[15.2,3.6],"t0":0,"t1":.55},
              {"id":"a5","to":[16.5,1.8],"t0":.66,"t1":1},{"id":"a3","to":[14,-2.5],"t0":.2,"t1":1},
              {"id":"r5","to":[14.5,0.5],"t0":0,"t1":1},{"id":"r3","to":[13,-2.2],"t0":0,"t1":1}],
     "ball":[{"type":"hold","id":"a4","t":0},{"type":"shot","kicker":"a4","from":"a4","to":[20.4,-1.25],"t0":.6,"t1":.7}],
     "acts":[{"id":"r1","type":"parada","t0":.59,"dir":-1,"hold":3},{"id":"a5","type":"celebrar","t0":.76,"dur":2.0},{"id":"a3","type":"celebrar","t0":.8,"dur":2.0}],
     "decisions":[{"t0":.18,"tPick":.41,"t1":.54,"a":"PICARLA","b":"CRUZADA","pick":"B"}],
     "goal":[{"t":.72}],
     "cam":{"keys":[{"u":0,"x":0}]}},
    {"type":"close","q1":"¿QUIERES JUGAR A FÚTBOL 5",
     "pov": _POV(look=[{"u":0,"at":"a5"}], keep=True),
     "ball":[{"type":"rest","at":[20.4,-1.15],"t":0}],
     "acts":[{"id":"a5","type":"celebrar","t0":0,"dur":2.0}],
     "cam":{"keys":[{"u":0,"x":0}]}}
  ]
}

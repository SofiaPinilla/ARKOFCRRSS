# Muestrario del motor v2 (9/12): basculación automática, defender de cara (retroceso y pasos laterales), conducción
# con toques, mirar antes de recibir y perfilarse, separación entre jugadores, portero que se coloca y salta antes del tiro.
from specs_dic3d import mk, C
B1 = {"a1":[-18.6,0],"a2":[-6,0],"a3":[-1,-6.5],"a4":[-1,6.5],"a5":[8,0],
      "r1":[18.6,0],"r2":[9.2,.3],"r3":[3,-4],"r4":[3,4],"r5":[5,0]}
B2 = {"a1":[-18.6,0],"a2":[-6,1],"a3":[0,-4],"a4":[2,6],"a5":[10,2.5],
      "r1":[18.6,0],"r2":[11,2],"r3":[6,-3.5],"r4":[5,4],"r5":[2,1]}
B3 = {"a1":[-18.6,0],"a2":[-2,2],"a3":[2,-6],"a4":[3,6.5],"a5":[9,.5],
      "r1":[18.6,0],"r2":[9.8,.8],"r3":[5,-4],"r4":[6,4],"r5":[3,1]}
B4 = {"a1":[-18.6,0],"a2":[-3,0],"a3":[6,-6],"a4":[12,7],"a5":[10,1],
      "r1":[18.6,0],"r2":[12,.5],"r3":[8,-4],"r4":[13,5.2],"r5":[6,1]}
DEMO_MOV2 = {**mk('demo_mov2', 'f5', 'a2', B1, [
  {"type":"tip","title":"TODO EL EQUIPO SE MUEVE","sub":["LA DEFENSA BASCULA","HACIA EL BALÓN"],"pos":B1,
   "moves":[{"id":"a3","to":[1,-6.8],"t0":.26,"t1":.4},{"id":"a2","to":[-5,1],"t0":.5,"t1":.62},{"id":"a4","to":[1.5,6.6],"t0":.8,"t1":1},
            {"id":"a5","to":[8.5,-2.5],"t0":.15,"t1":.4},{"id":"a5","to":[8.5,2.5],"t0":.6,"t1":.85}],
   "ball":[{"type":"hold","id":"a2","t":0},{"type":"pass","from":"a2","to":"a3","t0":.08,"t1":.22},
           {"type":"pass","from":"a3","to":"a2","t0":.42,"t1":.55},{"type":"pass","from":"a2","to":"a4","t0":.64,"t1":.79}],
   "cam":{"keys":[{"u":0,**C(1.5,0,22,20)},{"u":1,**C(1.5,0,22,20)}],"follow":False}},
  {"type":"tip","title":"DEFENDER DE CARA","sub":["RETROCEDE Y PASO LATERAL,","SIN DAR LA ESPALDA"],"pos":B2,
   "moves":[{"id":"a3","to":[9,-4.3],"t0":.04,"t1":.6},{"id":"a3","to":[11.8,-1],"t0":.6,"t1":.84},
            {"id":"r3","to":[11.2,-3.8],"t0":.1,"t1":.62},{"id":"r3","to":[12.9,-1.6],"t0":.62,"t1":.88}],
   "ball":[{"type":"hold","id":"a3","t":0},{"type":"shot","kicker":"a3","from":"a3","to":[20.3,.9],"t0":.89,"t1":.97}],
   "labels":{"a3":"CONDUCE","r3":"DE CARA"},"goal":[{"t":.98}],"me":"a3",
   "cam":{"keys":[{"u":0,**C(4,-3.5,11,6.5,yaw=-.35)},{"u":1,**C(11,-2.5,11,6.5,yaw=-.35)}]}},
  {"type":"tip","title":"MIRA ANTES DE RECIBIR","sub":["Y PERFÍLATE","HACIA LA PORTERÍA"],"pos":B3,
   "moves":[{"id":"a5","to":[11.8,-1.1],"t0":.64,"t1":.9},{"id":"r2","chase":"a5","t0":.5,"t1":1,"lag":.2,"off":[.45,.3]}],
   "ball":[{"type":"hold","id":"a2","t":0},{"type":"pass","from":"a2","to":"a5","t0":.46,"t1":.62},
           {"type":"shot","kicker":"a5","from":"a5","to":[20.3,-.9],"t0":.88,"t1":.96}],
   "acts":[{"id":"a5","type":"control","t0":.6},{"id":"a5","type":"brazo","t0":.3,"vs":"r2","dur":1.6}],
   "labels":{"a5":"MIRA ANTES","r2":"PEGADO"},"goal":[{"t":.97}],
   "cam":{"keys":[{"u":0,**C(8.5,.5,8,4.2,yaw=.3)},{"u":.6,**C(9,.5,8,4.2,yaw=.3)},{"u":1,**C(12,-.5,10,5,yaw=.15)}],"follow":False}},
  {"type":"tip","title":"EL PORTERO SE COLOCA","sub":["SIGUE AL BALÓN Y","SALTA ANTES DEL TIRO"],"pos":B4,
   "moves":[{"id":"a4","to":[13.6,-3.6],"t0":.05,"t1":.72},{"id":"r4","chase":"a4","t0":.08,"t1":.85,"lag":.35,"off":[.9,.5]}],
   "ball":[{"type":"hold","id":"a4","t":0},{"type":"shot","kicker":"a4","from":"a4","to":[20.3,1.2],"t0":.79,"t1":.88}],
   "labels":{"r1":"PORTERO","a4":"CONDUCE"},"goal":[{"t":.89}],
   "cam":{"keys":[{"u":0,**C(11,2,12,7,yaw=-1.3)},{"u":1,**C(13,-.5,12,7,yaw=-1.4)}],"follow":False}},
]), "durs":[6.0,5.5,4.8,5.2]}
DEMO_MOV2.pop('audio', None); DEMO_MOV2.pop('cuts', None)

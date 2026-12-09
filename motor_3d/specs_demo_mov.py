# Muestrario de movimientos naturales (9/12): golpeo sincronizado, pisar el balón, brazo, de espaldas y giro,
# defensor que persigue a su marca. Sin voz (durs fijas).
from specs_dic3d import mk, C, close
B = {"a1":[-18.6,0],"a2":[-4,0],"a3":[4,3],"a4":[-2,8],"a5":[12,0],
     "r1":[18.6,0],"r2":[13.0,.3],"r3":[2,-4],"r4":[5,6],"r5":[1,1.5]}
DEMO_MOV = {**mk('demo_mov', 'f5', 'a2', B, [
  {"type":"tip","title":"PASE Y CONTROL","sub":["EL BALÓN SALE CUANDO","EL PIE LO GOLPEA"],"pos":B,
   "moves":[{"id":"a3","to":[5,2.2],"t0":.0,"t1":.3},{"id":"a3","to":[8,1.2],"t0":.62,"t1":1}],
   "ball":[{"type":"hold","id":"a2","t":0},{"type":"pass","from":"a2","to":"a3","t0":.32,"t1":.52}],
   "acts":[{"id":"a3","type":"control","t0":.5}],
   "labels":{"a2":"PASE","a3":"CONTROL"},
   "cam":{"keys":[{"u":0,**C(-2.5,1,7.5,3.6,yaw=-1.15)},{"u":.45,**C(0,1.5,9,4.2,yaw=-1.0)},{"u":1,**C(3,2,9.5,4.4,yaw=-.75)}],"follow":False}},
  {"type":"tip","title":"DE ESPALDAS","sub":["BRAZO, PISA EL BALÓN","Y GÍRATE"],"pos":"prev","me":"a5",
   "facing":{"a5":[{"u":0,"d":[-1,0]},{"u":.6,"d":[1,-.35]}]},
   "moves":[{"id":"a5","to":[11.6,-.2],"t0":.15,"t1":.3},{"id":"a5","to":[14.6,-2.1],"t0":.6,"t1":.82},
            {"id":"r2","chase":"a5","t0":.3,"t1":1,"lag":.3,"off":[.85,.3]}],
   "ball":[{"type":"hold","id":"a3","t":0},{"type":"pass","from":"a3","to":"a5","t0":.02,"t1":.18},
           {"type":"shot","kicker":"a5","from":"a5","to":[20.3,.9],"t0":.86,"t1":.95}],
   "acts":[{"id":"a5","type":"control","t0":.17},{"id":"a5","type":"brazo","t0":.2,"vs":"r2","dur":2.2},
           {"id":"a5","type":"pisar","t0":.42},{"id":"a5","type":"giro","t0":.6}],
   "labels":{"a5":"PÍVOT","r2":"MARCA"},"goal":[{"t":.96}],
   "cam":{"keys":[{"u":0,**C(12.3,0,6.5,3.2,yaw=.35)},{"u":.55,**C(12.6,0,6.5,3.2,yaw=.35)},{"u":1,**C(15,-1,9,4.5,yaw=.2)}],"follow":False}},
  {"type":"tip","title":"LE GANAS LA ESPALDA","sub":["Y TU MARCA SIGUE","CORRIENDO DETRÁS"],
   "pos":{"a1":[-18.6,0],"a2":[-3,1],"a3":[0,-6],"a4":[0,6],"a5":[9,1],"r1":[18.6,0],"r2":[10,1],"r3":[1.6,-5],"r4":[4,5],"r5":[1,1.5]},"me":"a3",
   "moves":[{"id":"a3","to":[15.5,-5.2],"t0":.05,"t1":.74},{"id":"r3","chase":"a3","t0":.12,"t1":1,"lag":.28,"off":[.75,.5]},
            {"id":"a3","to":[17,-3.6],"t0":.74,"t1":1},{"id":"r5","to":[4,0],"t0":.3,"t1":.8}],
   "ball":[{"type":"hold","id":"a2","t":0},{"type":"pass","from":"a2","to":"a3","t0":.42,"t1":.66},
           {"type":"shot","kicker":"a3","from":"a3","to":[20.3,-.9],"t0":.69,"t1":.78}],
   "labels":{"a3":"TÚ","r3":"TU MARCA"},"goal":[{"t":.79}],
   "cam":{"keys":[{"u":0,**C(2,-5,11,6,yaw=-.9)},{"u":.7,**C(12,-4.5,11,6,yaw=-.9)},{"u":1,**C(15,-3,12,6.5,yaw=-.8)}],"follow":False}},
]), "durs":[3.2,6.0,5.5]}
DEMO_MOV.pop('audio', None); DEMO_MOV.pop('cuts', None)

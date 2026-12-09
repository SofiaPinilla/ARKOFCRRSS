# Maqueta del estilo @tukitelocuenta (fallo → VOLVAMOS → bien con cámara detrás → VELOCIDAD REAL)
import sys,copy; sys.path.insert(0,'.')
import build3d
from specs_dic3d import V, C
s=copy.deepcopy(V['f5_31_dos_contra_uno']); s.pop('audio'); s['id']='ttuki'
hook=s['scenes'][0]
pre={"a1":[-18.6,0],"a2":[-11,0],"a3":[-3,-5.5],"a4":[-2,5.5],"a5":[4,0],"r1":[18.6,0],"r2":[8,0],"r3":[2,-6],"r4":[-6,-2.5],"r5":[-5,4]}
TV=lambda x,z=0: {"u":0,**C(x,z,30,19)}
mal={"type":"tip","title":"1 · SI TE TIRAS...","sub":["TE TIRAS AL QUE LLEVA","EL BALÓN... Y PASE AL LIBRE"],"pos":pre,
 "moves":[{"id":"r4","to":[-9.5,-2.6],"t0":0,"t1":.35},{"id":"a2","to":[-9.8,-1.6],"t0":.15,"t1":.4},{"id":"r5","to":[-12,3.6],"t0":0,"t1":.6},
          {"id":"a1","to":[-18.4,1.2],"t0":.55,"t1":.75}],
 "ball":[{"type":"hold","id":"r4","t":0},{"type":"pass","from":"r4","to":"r5","t0":.38,"t1":.55},{"type":"shot","kicker":"r5","from":"r5","to":[-20.3,-1],"t0":.68,"t1":.78}],
 "acts":[{"id":"a2","type":"barrida","t0":.32,"hold":3}],
 "labels":{"a2":"TÚ","r5":"LIBRE"},"goal":[{"t":.8}],
 "cam":{"keys":[TV(-9),{"u":1,**C(-12,0,30,19)}]}}
rew={"type":"tip","rewind":True,"title":"1 · SI TE TIRAS...","sub":["¡VOLVAMOS!",""],"cam":{"keys":[TV(-10)]}}
bien={"type":"tip","title":"2 · AGUANTA EN MEDIO","sub":["SIN TIRARTE, EN MEDIO:","TAPAS EL PASE AL LIBRE"],"pos":pre,
 "moves":[{"id":"r4","to":[-10,-2.7],"t0":0,"t1":.45},{"id":"a2","to":[-12.6,.3],"t0":.05,"t1":.45},{"id":"r5","to":[-11,3.8],"t0":0,"t1":.6},{"id":"a1","to":[-18.6,-.6],"t0":.5,"t1":.7}],
 "ball":[{"type":"hold","id":"r4","t":0},{"type":"shot","kicker":"r4","from":"r4","to":[-19.1,-.6],"t0":.68,"t1":.82,"y1":1.15,"yRest":1.05}],
 "acts":[{"id":"a1","type":"blocaje","t0":.76,"hold":3}],
 "beams":[{"from":"r4","to":"r5","w0":.3,"w1":1.6,"t0":.2,"t1":.62,"color":"#ff4d4d"},{"from":"a2","to":[-11,3.0],"w0":.2,"w1":1.2,"t0":.3,"t1":.62,"color":"#C6FB02"}],
 "labels":{"a2":"TÚ","r5":"TAPADO"},
 "cam":{"keys":[{"u":0,**C(-6,-1,13,7,yaw=-1.25)},{"u":.6,**C(-9,-0.5,9,5.5,yaw=-1.35)},{"u":1,**C(-12,0,22,14,yaw=-.6)}],"follow":False}}
rep={"type":"tip","replayOf":3,"title":"2 · AGUANTA EN MEDIO","sub":["A VELOCIDAD REAL",""],"cam":{"keys":[TV(-12)]}}
close=s['scenes'][-1]
s['scenes']=[hook,mal,rew,bien,rep,close]; s['durs']=[2.5,4,1.6,5,2.6,3]
fr=[int(x*30) for x in (3.5,5.2,6.6,7.2,8.0,9.5,10.6,11.6,12.6)]
build3d.render(s, frames_only=fr, out_dir='test')
from PIL import Image
W=Image.new('RGB',(9*240,427))
for i,f in enumerate(fr): W.paste(Image.open(f'test/ttuki_f{f}.jpg').resize((240,427)),(i*240,0))
W.save('/tmp/tuki.jpg')

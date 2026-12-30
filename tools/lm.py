# Lightmaps entrauschen, kodieren, Räume packen
import numpy as np,ctypes,glob,json,os,sys
from PIL import Image
import oidn
def denoise(a):
    a=np.ascontiguousarray(a.astype(np.float32)); o=np.zeros_like(a); d=oidn.NewDevice(); oidn.CommitDevice(d); f=oidn.NewFilter(d,'RTLightmap')
    oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]); oidn.SetSharedFilterImage(f,'output',o,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f); print(oidn.GetDeviceError(d)); oidn.ReleaseFilter(f);oidn.ReleaseDevice(d); return o
out='/home/user/hotelspiel/assets/rooms/'; os.makedirs(out,exist_ok=True); MAN={}
if os.path.exists('/home/user/work/rooms/man.json'): MAN=json.load(open('/home/user/work/rooms/man.json'))
for f in sorted(glob.glob('/home/user/work/rooms/*.npy')):
    n=os.path.basename(f)[:-4]
    if n in MAN and '-f' not in sys.argv: continue
    if not os.path.exists(f'/home/user/work/rooms/{n}.json'): continue
    a=np.load(f).astype(np.float32); d=denoise(a); mx=float(np.percentile(d.max(-1),99.7)); mx=max(1.,min(mx,6.)); e=np.clip(d/mx,0,1)**(1/2.2)
    Image.fromarray((e*255+.5).astype('u1')).save(out+n+'.webp',quality=88,method=6)
    h=json.load(open(f'/home/user/work/rooms/{n}.json')); h['lm']=round(mx,3); MAN[n]=h
    open(out+n+'.bin','wb').write(__import__('gzip').compress(open(f'/home/user/work/rooms/{n}.bin','rb').read(),9))
    print(n,mx,h['ni']//3,h['nv'],os.path.getsize(out+n+'.webp')//1024,os.path.getsize(out+n+'.bin')//1024)
json.dump(MAN,open('/home/user/work/rooms/man.json','w')); json.dump(MAN,open(out+'rooms.json','w'),separators=(',',':'))

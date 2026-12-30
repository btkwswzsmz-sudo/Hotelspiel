import json,glob,numpy as np,os,struct
os.makedirs('game/assets/people',exist_ok=True)
H=[];buf=b''
for f in sorted(glob.glob('chars/*.json')):
    h=json.load(open(f)); b=open(f[:-4]+'bin','rb').read(); h['off']=len(buf); b+=b'\0'*(-len(b)%4); buf+=b; H.append(h)
A=[]
for f in sorted(glob.glob('chars/anim_*.npz')):
    z=np.load(f); q=np.round(z['q']*32767).astype('<i2'); p=z['p'].astype('<f4')
    n=os.path.basename(f)[5:-4]; T=len(q); walk='walk' in n or 'run' in n
    if walk: spd=float((p[-1,2]-p[0,2])/((T-1)/15)); p=p.copy(); p[:,2]=0;p[:,0]-=p[:,0].mean()
    b=q.tobytes(); b+=b'\0'*(-len(b)%4); o=len(buf); buf+=b; o2=len(buf); buf+=p.tobytes()
    A.append(dict(name=n,n=T,fps=15,q=o,p=o2,hip=float(z['hip']),**({'speed':spd} if walk else {})))
open('game/assets/people/people.bin','wb').write(buf); json.dump(dict(chars=H,anims=A),open('game/assets/people/people.json','w'))
for f in glob.glob('chars/*.webp'): open('game/assets/people/'+os.path.basename(f),'wb').write(open(f,'rb').read())
print(len(buf),[ (a['name'],a['hip'],a.get('speed')) for a in A])

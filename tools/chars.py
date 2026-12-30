import bpy,sys,os,glob,json,struct,math,re
import numpy as np
from mathutils import Matrix,Vector
from PIL import Image
R='/home/user/microsoft/microsoft-rocketbox/Assets/'
KEEP=['Pelvis','Spine','Spine1','Spine2','Neck','Head']+[s+' '+b for s in 'LR' for b in ('Clavicle','UpperArm','Forearm','Hand','Thigh','Calf','Foot','Toe0')]
KEEP=['Bip01 '+k for k in KEEP]
C=Matrix.Rotation(-math.pi/2,4,'X')
def load(p):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.wm.fbx_import(filepath=p)
    return [o for o in bpy.data.objects if o.type=='ARMATURE'][0]
def char(path):
    n=path.split('/')[-1]; d=R+'Avatars/'+path
    arm=load(f'{d}/Export/{n}.fbx')
    me=[o for o in bpy.data.objects if o.type=='MESH'][0]
    W=C@arm.matrix_world
    tex={}
    for i,m in enumerate(me.data.materials):
        k='head' if 'head' in m.name else 'opacity' if 'opac' in m.name else 'body'
        f=sorted(glob.glob(f'{d}/Textures/*{k}*color*.tga')); f and tex.setdefault(k,f[0])
    im={k:Image.open(f).convert('RGBA') for k,f in tex.items()}
    at=Image.new('RGBA',(1536,1024),(90,70,60,255))
    slot={'body':(0,0,1024),'head':(1024,0,512),'opacity':(1024,512,512)}
    for k,i in im.items():
        x,y,s=slot[k]; j=i.resize((s,s),Image.LANCZOS)
        if k!='opacity': j.putalpha(255)
        at.paste(j,(x,y))
    at.save(f'chars/{n}.webp',quality=80,alpha_quality=70,method=6)
    # bones
    bones=[b for b in arm.data.bones if b.name in KEEP]; bones.sort(key=lambda b:KEEP.index(b.name)); assert len(bones)==len(KEEP),n
    idx={b.name:i for i,b in enumerate(bones)}
    def up(b):
        while b and b.name not in idx: b=b.parent
        return b
    par=[idx[up(b.parent).name] if up(b.parent) else -1 for b in bones]
    def world(M):
        M=W@M; l,r,s=M.decompose(); return Matrix.LocRotScale(l,r,None)
    WB=[world(b.matrix_local) for b in bones]
    # decimate
    md=me.modifiers.new('d','DECIMATE'); md.ratio=min(1,5200/max(1,len(me.data.polygons))); 
    for m in list(me.modifiers):
        if m.type=='ARMATURE': me.modifiers.remove(m)
    dg=bpy.context.evaluated_depsgraph_get(); ev=me.evaluated_get(dg); D=ev.to_mesh(); D.calc_loop_triangles()
    names=[g.name for g in me.vertex_groups]
    g2=[ idx[up(arm.data.bones[x]).name] if x in arm.data.bones and up(arm.data.bones[x]) else 0 for x in names]
    MW=C@me.matrix_world; N3=MW.to_3x3().inverted().transposed()
    uv=D.uv_layers[0].data; cn=D.corner_normals
    V={};P=[];Nn=[];U=[];J=[];Wt=[];I=[]
    for t in D.loop_triangles:
        mat=me.data.materials[t.material_index].name; k='head' if 'head' in mat else 'opacity' if 'opac' in mat else 'body'
        x,y,s=slot[k]
        for li,vi in zip(t.loops,t.vertices):
            u,v=uv[li].uv; u-=math.floor(u) if not 0<=u<=1 else 0; v-=math.floor(v) if not 0<=v<=1 else 0
            no=(N3@cn[li].vector).normalized()
            key=(vi,round(u,4),round(v,4),k,round(no.x,1),round(no.y,1),round(no.z,1))
            if key not in V:
                V[key]=len(P); P.append(MW@D.vertices[vi].co); Nn.append(no); U.append(((x+u*s)/1536,(y+(1-v)*s)/1024))
                w={}
                for g in D.vertices[vi].groups: w[g2[g.group]]=w.get(g2[g.group],0)+g.weight
                w=sorted(w.items(),key=lambda q:-q[1])[:4]; S=sum(q[1] for q in w) or 1
                w=[(a,b/S) for a,b in w]+[(0,0)]*(4-len(w))
                J.append([q[0] for q in w]); Wt.append([q[1] for q in w])
            I.append(V[key])
    P=np.array(P);sc=float(np.abs(P).max());
    w8=np.round(np.array(Wt)*255).astype(int); w8[:,0]+=255-w8.sum(1)
    bl=[np.round(P/sc*32767).astype('<i2'),np.round(np.array(Nn)*127).astype('i1'),np.round(np.clip(np.array(U),0,1)*65535).astype('<u2'),np.array(J).astype('u1'),w8.astype('u1'),np.array(I).astype('<u2')]
    # pad pos/normals to 4 comps
    bl[0]=np.c_[bl[0],np.zeros(len(P),'<i2')]; bl[1]=np.c_[bl[1],np.zeros(len(P),'i1')]
    rest=[]
    for i,b in enumerate(bones):
        L=WB[i] if par[i]<0 else WB[par[i]].inverted()@WB[i]
        l,r,_=L.decompose(); rest.append([round(q,5) for q in (*l,r.x,r.y,r.z,r.w)])
    h=dict(name=n,nv=len(P),ni=len(I),scale=sc,rest=rest,parents=par,height=float(P[:,1].max()))
    open(f'chars/{n}.bin','wb').write(b''.join(x.tobytes() for x in bl)); json.dump(h,open(f'chars/{n}.json','w'))
    print(n,len(P),len(I)//3,h['height'],os.path.getsize(f'chars/{n}.webp')//1024,sorted(im), {k:i.size for k,i in im.items()},flush=True)
def anim(f,maxs):
    n=os.path.basename(f)[:-8]
    arm=load('/home/user/microsoft/microsoft-rocketbox/'+f)
    a=arm.animation_data.action; f0,f1=[int(x) for x in a.frame_range]
    sc=bpy.context.scene; fps=30
    step=2 ; loop='walk' in n or 'run' in n
    if not loop: f1=min(f1,f0+int(maxs*30)+12)
    F=[]
    for fr in range(f0,f1+1,step):
        sc.frame_set(fr); W=C@arm.matrix_world; row=[];Wm={}
        for k in KEEP:
            pb=arm.pose.bones[k]; l,r,s=(W@pb.matrix).decompose(); Wm[k]=Matrix.LocRotScale(l,r,None)
        def up(b):
            b=b.parent
            while b and b.name not in Wm: b=b.parent
            return b
        for k in KEEP:
            p=up(arm.pose.bones[k]); L=Wm[p.name].inverted()@Wm[k] if p else Wm[k]
            l,r,_=L.decompose(); row.append((l,r))
        F.append(row)
    if not loop: # crossfade the tail into the head
        k=6; T=len(F)-k
        for i in range(k):
            t=i/k
            F[i]=[(b[0].lerp(a_[0],t),b[1].slerp(a_[1],t)) for a_,b in zip(F[i],F[T+i])]
        F=F[:T]
    rh=(C@arm.matrix_world@arm.data.bones[KEEP[0]].matrix_local).translation.y
    q=np.array([[[*b[1].normalized()][1:]+[b[1].normalized().w] for b in r] for r in F])
    for i in range(1,len(q)):
        s=np.sign((q[i]*q[i-1]).sum(-1));s[s==0]=1;q[i]*=s[:,None]
    pos=np.array([[*r[0][0]] for r in F])
    print(n,len(F),pos[0],pos[-1],flush=True)
    np.savez(f'chars/anim_{n}.npz',q=q,p=pos,hip=rh)
S=[l.strip() for l in open('/tmp/sel.txt')]
if __name__=='__main__':
    k=int(sys.argv[1]); J=[('c',l.split('Avatars/')[1].split('/Export')[0]) for l in S if 'Avatars' in l and l.endswith('.fbx')]+[('a',l) for l in S if 'Animations' in l]
    for t,x in J[k::4]:
        char(x) if t=='c' else anim(x,6)

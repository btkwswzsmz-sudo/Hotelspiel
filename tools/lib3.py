import bpy,bmesh,math,random,json,struct,os,sys
import numpy as np
from mathutils import Matrix,Vector,Euler
from contextlib import contextmanager
H=3.3;D=7.0
TS=dict(oak=1.8,walnut=1.8,laminat=1.8,panel=2.0,marmor=2.4,nero=2.4,travertin=2.4,teppich_grau=2,teppich_beige=2,teppich_blau=2.4,teppich_smaragd=3.0,fliese=1.6,metro=1.2,mosaik=.8,mosaik_gold=.8,schiefer=1.6,beton=3,putz=2.5,tapete_streif=1.6,tapete_deko=1.8,tapete_blau=1.8,stoff=.35,samt=1.2)
class B:
    def __init__(s): s.parts=[];s.M=[Matrix.Identity(4)];s.spots=[];s.lights=[];s.sky=[];s.r=random.Random(5)
    @contextmanager
    def at(s,x=0,y=0,rot=0,z=0,sc=1):
        s.M.append(s.M[-1]@Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rot),4,'Z')@Matrix.Scale(sc,4))
        try: yield
        finally: s.M.pop()
    def add(s,bm,mat,col,uv=None):
        M=s.M[-1]; bm.verts.index_update()
        V=[M@v.co for v in bm.verts]; F=[[v.index for v in f.verts] for f in bm.faces]; bm.free()
        s.parts.append((V,F,mat,tuple(col)[:3],uv))
    def spot(s,k,x,y,rot=0,z=0):
        M=s.M[-1]; p=M@Vector((x,y,z)); a=math.degrees(M.to_euler().z)+rot
        s.spots.append(dict(k=k,x=round(p.x,2),z=round(-p.y,2),y=round(p.z,2),r=round((a+180)%360-180)))
    def light(s,x,y,z,e,col=(1,.82,.6),size=.12,kind='POINT',sy=None):
        p=s.M[-1]@Vector((x,y,z)); s.lights.append((p,e,col,size,kind,sy))
    # primitives
    def box(s,x,y,z,w,d,h,mat='paint',col=(1,1,1),bev=.012,seg=2,rot=None):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts: v.co=Vector((v.co.x*w,v.co.y*d,(v.co.z+.5)*h))
        b=min(bev,min(w,d,h)*.45)
        if b>.002: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=seg,profile=.5,affect='EDGES')
        T=Matrix.Translation((x,y,z))
        if rot: T=T@Euler([math.radians(q) for q in rot]).to_matrix().to_4x4()
        bm.transform(T); s.add(bm,mat,col)
    def lathe(s,x,y,z,pr,mat='paint',col=(1,1,1),seg=20,rot=None):
        bm=bmesh.new(); rings=[]
        for r,h in pr:
            if r<1e-4: rings.append([bm.verts.new((0,0,h))])
            else: rings.append([bm.verts.new((r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg),h)) for i in range(seg)])
        for a,b in zip(rings,rings[1:]):
            for i in range(seg):
                j=(i+1)%seg
                q=[a[0] if len(a)==1 else a[i]]+([] if len(a)==1 else [a[j]])+([b[0]] if len(b)==1 else [b[j],b[i]])
                if len(q)>2: bm.faces.new(q)
        T=Matrix.Translation((x,y,z))
        if rot: T=T@Euler([math.radians(q) for q in rot]).to_matrix().to_4x4()
        bm.transform(T); s.add(bm,mat,col)
    def cyl(s,x,y,z,r,h,mat='paint',col=(1,1,1),seg=18,r2=None,rot=None):
        r2=r if r2 is None else r2; b=min(.008,r*.2,h*.2)
        s.lathe(x,y,z,[(0,0),(r-b,0),(r,b),(r2,h-b),(max(r2-b,0),h),(0,h)],mat,col,seg,rot)
    def sph(s,x,y,z,r,mat='paint',col=(1,1,1),seg=14,sz=1):
        n=8; s.lathe(x,y,z,[(r*math.sin(math.pi*i/n),-r*sz*math.cos(math.pi*i/n)) for i in range(n+1)],mat,col,seg)
    def tube(s,a,b,r,mat='metal',col=(.8,.8,.8),seg=8):
        a,b=Vector(a),Vector(b); d=b-a; bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r,depth=d.length)
        bm.transform(Matrix.Translation((a+b)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4()); s.add(bm,mat,col)
    def cushion(s,x,y,z,w,d,h,mat='tx_stoff',col=(1,1,1),rot=None,puff=.35,n=7):
        bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=n,y_segments=n,size=.5)
        top=bm.verts[:]; 
        g=bmesh.ops.duplicate(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:]); bot=[e for e in g['geom'] if isinstance(e,bmesh.types.BMVert)]
        bmesh.ops.reverse_faces(bm,faces=[e for e in g['geom'] if isinstance(e,bmesh.types.BMFace)])
        for vs,sg in((top,1),(bot,-1)):
            for v in vs:
                u,t=v.co.x*2,v.co.y*2; e=max(0,(1-abs(u)**4)*(1-abs(t)**4))**puff
                v.co=Vector((u*.5*w*(1-.04*(1-abs(t))*0),t*.5*d,sg*h*.5*e))
        bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.0008)
        T=Matrix.Translation((x,y,z+h/2))
        if rot: T=T@Euler([math.radians(q) for q in rot]).to_matrix().to_4x4()
        bm.transform(T); s.add(bm,mat,col)
    def curtain(s,x0,x1,y,z0,z1,col,mat='tx_stoff',amp=.05,per=.17):
        bm=bmesh.new(); n=max(8,int((x1-x0)/per*8)); r=[]
        for zz in(z0,z1): r.append([bm.verts.new((x0+(x1-x0)*i/n,y+amp*math.sin(i/n*(x1-x0)/per*2*math.pi)*(1.15 if zz==z0 else .8),zz)) for i in range(n+1)])
        for i in range(n): bm.faces.new((r[0][i],r[0][i+1],r[1][i+1],r[1][i]))
        s.add(bm,mat,col)
    def plane(s,x,z,y,w,h,mat,col=(1,1,1),uv=True):
        bm=bmesh.new(); v=[bm.verts.new(c) for c in((x-w/2,y,z),(x+w/2,y,z),(x+w/2,y,z+h),(x-w/2,y,z+h))]; bm.faces.new(v)
        s.add(bm,mat,col,[(0,0),(1,0),(1,1),(0,1)] if uv else None)
    # furniture
    def plant(s,x,y,sc=1,pot=(.9,.9,.88),kind=0,mat='paint'):
        r=s.r
        with s.at(x,y,0,0,sc):
            s.lathe(0,0,0,[(0,0),(.16,0),(.21,.38),(.22,.42),(.19,.42),(.18,.36),(0,.36)],mat,pot,20)
            if kind==0: # palm
                for i in range(16):
                    a=i*2.4+r.random();L=r.uniform(.55,.95);u=r.uniform(.5,1.25); s.leaf((0,0,.36),a,L,u,.11,(.10+r.random()*.05,.27+r.random()*.1,.09))
            else: # fiddle leaf
                s.tube((0,0,.3),(.02,.02,1.35),.018,'paint',(.28,.2,.13),6)
                for i in range(30):
                    z=.6+i*.034; s.leaf((.01,.01,z),i*2.4,r.uniform(.28,.42),r.uniform(.1,.55),.15,(.07,.22+r.random()*.09,.08))
    def leaf(s,o,a,L,u,w,col):
        bm=bmesh.new(); n=5; l=[];rr=[];c=[]
        for i in range(n+1):
            t=i/n; h=L*t; X=h*.75*(1-.25*(u>.9)); Z=u*h*1.15-(t**2)*L*.75*u*.8; ww=w*math.sin(math.pi*min(1,t*.92+.06))*.5
            c.append(bm.verts.new((X,0,Z-.012))); l.append(bm.verts.new((X,ww,Z+.01)));rr.append(bm.verts.new((X,-ww,Z+.01)))
        for i in range(n): bm.faces.new((c[i],c[i+1],l[i+1],l[i]));bm.faces.new((rr[i],rr[i+1],c[i+1],c[i]))
        bm.transform(Matrix.Translation(o)@Matrix.Rotation(a,4,'Z')); s.add(bm,'leaf',col)
    def legs(s,w,d,h,r=.018,mat='metal',col=(.2,.2,.2),inset=.05):
        for i in(-1,1):
            for j in(-1,1): s.tube((i*(w/2-inset),j*(d/2-inset),0),(i*(w/2-inset*1.3),j*(d/2-inset*1.3),h),r,mat,col)
    def sofa(s,x,y,rot,w,col,mat='tx_stoff',leg=(.15,.15,.15),spots=None):
        with s.at(x,y,rot):
            s.legs(w,.85,.14,.02,'metal',leg,.08); s.box(0,0,.13,w,.86,.18,mat,col,.05,3)
            n=max(1,round((w-.36)/.72)); cw=(w-.36)/n
            for i in range(n):
                cx=-w/2+.18+cw*(i+.5); s.box(cx,-.04,.30,cw-.012,.70,.16,mat,col,.055,3); s.box(cx,.27,.44,cw-.03,.20,.40,mat,col,.075,3,(-10,0,0))
                s.spot('sit',cx,-.02,0) if spots is not False else 0
            for i in(-1,1): s.box(i*(w/2-.09),0,.16,.18,.88,.46,mat,col,.065,3)
            s.box(0,.37,.16,w,.16,.62,mat,col,.06,3)
    def armchair(s,x,y,rot,col,mat='tx_samt',leg=(.75,.58,.3)):
        with s.at(x,y,rot):
            s.legs(.7,.7,.18,.014,'metal',leg,.08); s.box(0,0,.17,.62,.62,.26,mat,col,.07,3)
            for a in range(-105,106,21):
                t=math.radians(a); s.box(.36*math.sin(t),.34*math.cos(t),.17,.17,.11,.55+.12*math.cos(t),mat,col,.05,2,(0,0,-a))
            s.spot('sit',0,-.03,0)
    def chair(s,x,y,rot,col,leg,mat='tx_stoff',wood=None,spot='dine'):
        with s.at(x,y,rot):
            s.legs(.44,.44,.44,.015,'metal' if not wood else 'paint',wood or leg,.03); s.cushion(0,0,.42,.47,.47,.09,mat,col,None,.2,6)
            s.box(0,.22,.50,.44,.05,.42,mat,col,.02,2,(-8,0,0))
            if spot: s.spot(spot,0,.0,0)
    def stool(s,x,y,col,leg,rot=180,mat='tx_samt'):
        with s.at(x,y,rot):
            s.cyl(0,0,0,.2,.02,'metal',leg);s.cyl(0,0,0,.02,.7,'metal',leg);s.lathe(0,0,.24,[(.15,0),(.16,.01),(.15,.02),(.14,.01),(.15,0)],'metal',leg,16)
            s.cyl(0,0,.68,.19,.09,mat,col,20); s.box(0,.17,.74,.32,.04,.2,mat,col,.02)
            s.spot('bar',0,.0,0,.27)
    def table(s,x,y,r,h,top,tcol,leg,cloth=False):
        if cloth: s.lathe(x,y,0,[(r*1.0,.25),(r*1.03,.45),(r*1.0,h-.03),(r*.98,h),(0,h)],'tx_stoff',(1,.99,.97),28)
        else: s.cyl(x,y,h-.035,r,.035,top,tcol,32)
        s.cyl(x,y,0,r*.55,.025,'metal',leg,24);s.cyl(x,y,0,.035,h-.03,'metal',leg,12)
    def setting(s,x,y,z,t):
        for a in(0,180):
            with s.at(x,y,a):
                s.lathe(0,-.2,z,[(0,.004),(.07,.004),(.12,.014),(.125,.018),(.07,.010),(0,.010)],'gloss',(.97,.97,.95),20)
                if t>1: s.glass(.12,-.10,z)
                s.box(-.15,-.2,z,.012,.18,.004,'metal',(.8,.8,.8),0);s.box(.15,-.2,z,.012,.18,.004,'metal',(.8,.8,.8),0)
        if t>=3:
            s.cyl(x,y,z,.035,.05,'glow',(1,.72,.35),12); s.light(x,y,z+.12,2.2,(1,.65,.3),.03)
            s.lathe(x+.02,y+.12,z,[(.03,0),(.035,.07),(.015,.13),(.02,.14)],'gloss',(.95,.95,.95),10)
            for i in range(5): s.sph(x+.02+.04*math.cos(i*1.3),y+.12+.04*math.sin(i*1.3),z+.2+.015*(i%2),.028,'paint',(.75,.12,.2) if t==4 else (.95,.9,.85),7)
    def glass(s,x,y,z,h=.17,liq=None): 
        s.lathe(x,y,z,[(.03,0),(.004,.006),(.004,h*.45),(.03,h*.58),(.034,h*.75),(.027,h)],'glass',(1,1,1),10)
        if liq: s.lathe(x,y,z,[(.004,h*.47),(.027,h*.58),(.03,h*.72),(0,h*.72)],'gloss',liq,10)
    def bottle(s,x,y,z,col,h=.3): s.lathe(x,y,z,[(0,0),(.034,0),(.036,.01),(.036,h*.58),(.013,h*.76),(.013,h*.97),(0,h)],'gloss',col,9)
    def pendant(s,x,y,z,r,col,e=26,shade='metal',warm=(1,.78,.52)):
        s.tube((x,y,z+.1),(x,y,H),.005,'metal',(.1,.1,.1),5); s.lathe(x,y,z,[(r,0),(r*.92,r*.35),(r*.5,r*.72),(.03,r*.86),(.03,r)],shade,col,22); s.lathe(x,y,z+.005,[(0,.0),(r*.86,0)],'glow',warm,18); s.light(x,y,z-.08,e,warm,r*.7)
    def floorlamp(s,x,y,col,e=22,h=1.55):
        s.cyl(x,y,0,.15,.02,'metal',col);s.cyl(x,y,0,.012,h,'metal',col,8);s.lathe(x,y,h-.05,[(.2,0),(.15,.28)],'glow',(1,.80,.55),22);s.light(x,y,h+.1,e,(1,.75,.48),.12)
    def tablelamp(s,x,y,z,col,e=9):
        s.lathe(x,y,z,[(0,0),(.07,0),(.07,.015),(.02,.03),(.05,.1),(.05,.14),(.012,.2),(.012,.26)],'metal',col,14);s.lathe(x,y,z+.22,[(.13,0),(.09,.18)],'glow',(1,.78,.52),18);s.light(x,y,z+.33,e,(1,.72,.45),.09)
    def chandelier(s,x,y,z,r,col,e=90):
        s.tube((x,y,z+.2),(x,y,H),.01,'metal',col)
        for k,(rr,zz) in enumerate(((r,0),(r*.68,.2),(r*.36,.38))):
            n=int(rr*34); s.lathe(x,y,z+zz,[(rr,0),(rr+.012,.012),(rr,.03),(rr-.012,.012),(rr,0)],'metal',col,36)
            for i in range(n):
                a=2*math.pi*i/n; s.lathe(x+rr*math.cos(a),y+rr*math.sin(a),z+zz-.17,[(0,0),(.016,.04),(.011,.16)],'glow' if i%2 else 'gloss',(1,.86,.66) if i%2 else (.98,.97,.95),6)
        s.light(x,y,z-.1,e,(1,.8,.55),r*.7)
    def picture(s,x,z,y,w,h,fr,seed=0):
        r=random.Random(seed); s.box(x,y-.02,z,w,.04,h,'metal',fr,.008); s.box(x,y-.042,z+.05,w-.1,.006,h-.1,'paint',(.95,.93,.88),0)
        pal=r.choice([[(.12,.23,.35),(.75,.52,.28),(.86,.80,.70)],[(.10,.28,.24),(.80,.65,.35),(.55,.20,.15)],[(.75,.35,.22),(.93,.80,.62),(.20,.22,.28)]])
        for i in range(5):
            ww=r.uniform(.2,.6)*(w-.25);hh=r.uniform(.15,.5)*(h-.25); s.box(x+r.uniform(-1,1)*(w-.24-ww)/2,y-.046-.001*i,z+.12+r.random()*(h-.24-hh),ww,.002,hh,'paint',r.choice(pal),0)
    def window(s,x,z,w,h,frame=(.95,.95,.94),cur=None,cmat='tx_stoff',n=2):
        y=D-.12; s.plane(x,z,y+.015,w,h,'sky'); s.sky.append((x,z,w,h))
        for i in range(n+1): s.box(x-w/2+w*i/n,y,z,.055,.06,h,'paint',frame,.005)
        for zz in(z-.03,z+h-.02): s.box(x,y,zz,w+.08,.08,.05,'paint',frame,.005)
        p=s.M[-1]@Vector((x,y-.06,z+h/2)); s.lights.append((p,w*h*11,(.80,.90,1),w,'WIN',h))
        if cur:
            s.tube((x-w/2-.35,y-.1,z+h+.16),(x+w/2+.35,y-.1,z+h+.16),.015,'metal',(.6,.5,.3)); s.curtain(x-w/2-.35,x-w/2+.10,y-.1,.03,z+h+.15,cur,cmat);s.curtain(x+w/2-.10,x+w/2+.35,y-.1,.03,z+h+.15,cur,cmat)
    def door(s,x,y=None,col=(.5,.35,.22),mat='tx_panel',metal=(.8,.65,.35)):
        y=y or D-.1; s.box(x,y,0,1.02,.09,2.16,'paint',(.93,.92,.9) if mat!='tx_panel' else col,.01);s.box(x,y-.03,0,.88,.07,2.08,mat,(1,1,1) if mat=='tx_panel' else col,.008);s.box(x+.34,y-.09,1.02,.12,.02,.02,'metal',metal,.004)
    def shell(s,W,fl,wall,wcol=(1,1,1),ceil=(.95,.95,.94),wains=None,trim=(.95,.95,.94),floorc=(1,1,1),side=None,down=0,dcol=(1,.88,.7),de=16):
        s.W=W; s.box(W/2,D/2,-.08,W,D,.08,'tx_'+fl,floorc,0); s.box(W/2,D-.05,0,W,.1,H,'tx_'+wall,wcol,0)
        for x in(.04,W-.04): s.box(x,D/2,0,.08,D,H,'tx_'+(side or wall),wcol,0)
        s.box(W/2,D/2,H,W,D,.06,'paint',ceil,0)
        if wains:
            m,c,h=wains; s.box(W/2,D-.115,0,W-.16,.03,h,m,c,0);s.box(W/2,D-.125,h,W-.16,.05,.04,'paint' if not trim[0]<.9 else 'metal',trim,.008)
            for x in(.095,W-.095): s.box(x,D/2,0,.03,D-.02,h,m,c,0)
        s.box(W/2,D-.115,0,W-.16,.03,.1,'paint',trim,.005); s.box(W/2,D-.13,H-.09,W-.16,.06,.09,'paint',ceil,.02)
        if down:
            nx=max(2,round(W/down))
            for i in range(nx):
                for y in(1.6,4.4): 
                    x=W*(i+.5)/nx; s.cyl(x,y,H-.012,.07,.012,'glow',dcol,14); s.light(x,y,H-.05,de,dcol,.07,'SPOT')

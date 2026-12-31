import sys,time
sys.path.insert(0,'/home/user/work')
from rooms3 import *
def build(name,t,mode,res=int(os.environ.get('RES','768')),spp=int(os.environ.get('SPP','64'))):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    b=B(); AREAS[name](b,t); sc=bpy.context.scene
    V=[];F=[];MI=[];CO=[];UV=[];mats=[]
    for v,f,m,c,u in b.parts:
        if m not in mats: mats.append(m)
        o=len(V); V+=v
        for q in f: F.append([i+o for i in q]);MI.append(mats.index(m));CO.append(c);UV.append(u)
    me=bpy.data.meshes.new('r'); me.from_pydata(V,[],F); me.polygons.foreach_set('material_index',MI)
    uv=me.uv_layers.new(name='UV'); lm=me.uv_layers.new(name='LM'); ca=me.color_attributes.new('C','FLOAT_COLOR','CORNER')
    co=np.array([tuple(v) for v in V])
    for p,c,u in zip(me.polygons,CO,UV):
        mt=mats[p.material_index]; s=TS.get(mt[3:],1.); n=p.normal; a=max(range(3),key=lambda i:abs(n[i]))
        for k,li in enumerate(p.loop_indices):
            q=co[me.loops[li].vertex_index]
            uv.data[li].uv=u[k] if u else ((q[0],q[1]) if a==2 else (q[1],q[2]) if a==0 else (q[0],q[2]))
            if not u: uv.data[li].uv/=s
            ca.data[li].color=(*c,1)
    me.set_sharp_from_angle(angle=math.radians(38)); 
    for p in me.polygons: p.use_smooth=True
    ob=bpy.data.objects.new('r',me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; ob.select_set(True)
    img=bpy.data.images.new('lm',res,res,float_buffer=True)
    for m in mats:
        M=bpy.data.materials.new(m); M.use_nodes=True; nt=M.node_tree; P=nt.nodes['Principled BSDF']; A=nt.nodes.new('ShaderNodeVertexColor');A.layer_name='C'; out=A.outputs[0]
        if m.startswith('tx_'):
            T=nt.nodes.new('ShaderNodeTexImage');T.image=bpy.data.images.load(f'/home/user/work/tex/{m[3:]}.webp',check_existing=True);U=nt.nodes.new('ShaderNodeUVMap');U.uv_map='UV';nt.links.new(U.outputs[0],T.inputs[0])
            X=nt.nodes.new('ShaderNodeMix');X.data_type='RGBA';X.blend_type='MULTIPLY';X.inputs[0].default_value=1; nt.links.new(T.outputs[0],X.inputs[6]);nt.links.new(out,X.inputs[7]);out=X.outputs[2]
        nt.links.new(out,P.inputs['Base Color']); P.inputs['Roughness'].default_value=.55
        if mode!='bake' and m in('metal','mirror'): P.inputs['Metallic'].default_value=1;P.inputs['Roughness'].default_value=.2 if m=='metal' else .03
        if mode!='bake' and m in('gloss','lack','tx_marmor','tx_nero'): P.inputs['Roughness'].default_value=.12
        if m=='glow': nt.links.new(A.outputs[0],P.inputs['Emission Color']);P.inputs['Emission Strength'].default_value=2.5
        if m=='sky': P.inputs['Emission Color'].default_value=(.65,.8,1,1);P.inputs['Emission Strength'].default_value=1.4
        if m in('glass','glass2','water'):
            tr=nt.nodes.new('ShaderNodeBsdfTransparent'); mx=nt.nodes.new('ShaderNodeMixShader');mx.inputs[0].default_value=.12; nt.links.new(tr.outputs[0],mx.inputs[1]);nt.links.new(P.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],nt.nodes['Material Output'].inputs[0])
        I=nt.nodes.new('ShaderNodeTexImage');I.image=img;U2=nt.nodes.new('ShaderNodeUVMap');U2.uv_map='LM';nt.links.new(U2.outputs[0],I.inputs[0]);nt.nodes.active=I
        me.materials.append(M)
    # Lichter
    for p,e,c,s,k,h in b.lights:
        if k in('WIN','AREA'):
            L=bpy.data.lights.new('l','AREA');L.shape='RECTANGLE';L.size=s;L.size_y=h;L.energy=e
        elif k=='SPOT': L=bpy.data.lights.new('l','SPOT');L.spot_size=math.radians(125);L.spot_blend=.7;L.energy=e*2.6;L.shadow_soft_size=s
        else: L=bpy.data.lights.new('l','POINT');L.energy=e*.8;L.shadow_soft_size=min(max(s,.05),.6)
        L.color=c; o=bpy.data.objects.new('l',L);o.location=p; sc.collection.objects.link(o)
        if k=='WIN': o.rotation_euler=(-math.pi/2,0,0)
    # weiches Fülllicht von vorn (offene Seite)
    L=bpy.data.lights.new('f','AREA');L.shape='RECTANGLE';L.size=b.W;L.size_y=2.6;L.energy=b.W*(7.5 if name not in('lounge','bar','casino') else 3.6);L.color=(1,.95,.90);o=bpy.data.objects.new('f',L);o.location=(b.W/2,-1.6,2.1);o.rotation_euler=(math.radians(78),0,0);sc.collection.objects.link(o)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.85,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.18
    sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=spp;cy.max_bounces=5;cy.diffuse_bounces=4;cy.sample_clamp_indirect=4;cy.sample_clamp_direct=20;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.transparent_max_bounces=6
    sc.render.threads_mode='FIXED';sc.render.threads=int(os.environ.get('TH','4'))
    if mode=='prev':
        cy.use_denoising=True; cy.samples=48; cam=bpy.data.cameras.new('c');cam.lens=30;o=bpy.data.objects.new('c',cam);o.location=(b.W/2,-b.W*.62-1.2,2.0);o.rotation_euler=(math.radians(86),0,0);sc.collection.objects.link(o);sc.camera=o
        sc.render.resolution_x=560;sc.render.resolution_y=int(560*3.6/b.W*1.15);sc.view_settings.view_transform='AgX';sc.render.filepath=f'/tmp/prev/{name}{t}.png';bpy.ops.render.render(write_still=True);return
    me.uv_layers.active=lm
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0,area_weight=0,scale_to_bounds=False);bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.average_islands_scale();bpy.ops.uv.pack_islands(rotate=True,margin=.0022,margin_method='FRACTION',shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT')
    print('uv',time.time(),flush=True);sc.render.bake.use_pass_direct=True;sc.render.bake.use_pass_indirect=True;sc.render.bake.use_pass_color=False;sc.render.bake.margin=3
    bpy.ops.object.bake(type='DIFFUSE',margin=3)
    px=np.array(img.pixels[:],dtype=np.float32).reshape(res,res,4)[::-1]
    np.save(f'rooms/{name}{t}.npy',px[...,:3].astype(np.float16))
    # Geometrie
    me.calc_loop_triangles(); cn=me.corner_normals; U=me.uv_layers['UV'].data;LU=me.uv_layers['LM'].data;CD=me.color_attributes['C'].data
    vm={};O=[];G={}
    for tr in me.loop_triangles:
        m=mats[tr.material_index]; ix=G.setdefault(m,[])
        for li,vi in zip(tr.loops,tr.vertices):
            n=cn[li].vector;u=U[li].uv;l=LU[li].uv;c=CD[li].color
            key=(vi,round(n.x,2),round(n.y,2),round(n.z,2),round(u.x,3),round(u.y,3),round(l.x,4),round(l.y,4),m)
            if key not in vm: vm[key]=len(O);q=co[vi];O.append((q[0],q[2],-q[1],n.x,n.z,-n.y,u.x,1-u.y,l.x,1-l.y,c[0],c[1],c[2]))
            ix.append(vm[key])
    A=np.array(O,dtype=np.float32); n=len(A)
    # 16-bit: Position mm/2, Normalen i8, uv0 *1024, uv1 u16, Farbe sRGB u8
    srgb=lambda x:np.where(x<=.0031308,12.92*x,1.055*np.clip(x,1e-9,1)**(1/2.4)-.055)
    parts=[np.c_[np.round(A[:,:3]*2000),np.zeros(n)].astype('<i2'),np.c_[np.round(A[:,3:6]*127),np.zeros(n)].astype('i1'),np.round(A[:,6:8]*1024).astype('<i2'),np.round(np.clip(A[:,8:10],0,1)*65535).astype('<u2'),np.c_[np.round(np.clip(srgb(np.clip(A[:,10:13],0,1)),0,1)*255),np.zeros(n)+255].astype('u1')]
    big=n>65535; idx=[];gr=[]
    for m,ix in G.items(): gr.append([m,len(idx),len(ix)]);idx+=ix
    parts.append(np.array(idx).astype('<u4' if big else '<u2'))
    h=dict(name=name,tier=t,W=b.W,nv=n,ni=len(idx),big=big,groups=gr,spots=b.spots,sky=b.sky)
    open(f'rooms/{name}{t}.bin','wb').write(b''.join(x.tobytes() for x in parts));json.dump(h,open(f'rooms/{name}{t}.json','w'))
    print(name,t,'tris',len(idx)//3,'verts',n,[g[0] for g in gr],flush=True)
if __name__=='__main__':
    mode=sys.argv[1]
    for a in sys.argv[2:]:
        t0=time.time(); build(a[:-1],int(a[-1]),mode); print(a,round(time.time()-t0,1),'s',flush=True)

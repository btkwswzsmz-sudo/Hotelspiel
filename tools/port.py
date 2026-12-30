import bpy,sys,glob,math,os
from mathutils import Vector
R='/home/user/microsoft/microsoft-rocketbox/Assets/'
sel=[l.strip() for l in open('/tmp/sel.txt')]; P=[l.split('/Export')[0].split('Avatars/')[1] for l in sel if 'Avatars' in l and l.endswith('.fbx')]
for p in P[int(sys.argv[1])::4]:
    n=p.split('/')[1]; bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
    bpy.ops.wm.fbx_import(filepath=f'{R}Avatars/{p}/Export/{n}.fbx'); arm=[o for o in bpy.data.objects if o.type=='ARMATURE'][0]; me=[o for o in bpy.data.objects if o.type=='MESH'][0]
    sx='f' if 'Female' in n else 'm'; bpy.ops.wm.fbx_import(filepath=f'{R}Animations/all_animations_max_motextr_static/{sx}_idle_neutral_01.max.fbx'); a2=[o for o in bpy.data.objects if o.type=='ARMATURE' and o!=arm][0]
    for b in arm.pose.bones:
        if b.name in a2.pose.bones and ('Finger' in b.name or not any(k in b.name for k in ('Eye','Mouth','Lip','Jaw','Tongue','Masseter','Caninus','lip','Cheek','brow','Nose'))): c=b.constraints.new('COPY_ROTATION');c.target=a2;c.subtarget=b.name
    sc.frame_set(60)
    for m in me.data.materials:
        k='head' if 'head' in m.name else 'opacity' if 'opac' in m.name else 'body'; nt=m.node_tree; nt.nodes.clear(); O=nt.nodes.new('ShaderNodeOutputMaterial');B=nt.nodes.new('ShaderNodeBsdfPrincipled');nt.links.new(B.outputs[0],O.inputs[0])
        def im(s,cs):
            f=sorted(glob.glob(f'{R}Avatars/{p}/Textures/*{k}*{s}*.tga')); 
            if not f: return None
            t=nt.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(f[0]);t.image.colorspace_settings.name=cs;return t
        c=im('color','sRGB');nt.links.new(c.outputs[0],B.inputs['Base Color'])
        if k=='opacity': nt.links.new(c.outputs[1],B.inputs['Alpha'])
        nn=im('normal','Non-Color')
        if nn: q=nt.nodes.new('ShaderNodeNormalMap');q.inputs[0].default_value=.8;nt.links.new(nn.outputs[0],q.inputs[1]);nt.links.new(q.outputs[0],B.inputs['Normal'])
        B.inputs['Roughness'].default_value=.55 if k=='head' else .75
        if k=='head': B.inputs['Subsurface Weight'].default_value=.12;B.inputs['Subsurface Radius'].default_value=(.01,.004,.002)
    for p2 in me.data.polygons: p2.use_smooth=True
    bpy.context.view_layer.update(); hd=arm.matrix_world@arm.pose.bones['Bip01 Head'].head; f=Vector((0,-1,0))
    eye=hd+Vector((0,0,.06)); cam=bpy.data.cameras.new('c');cam.lens=70;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co; tgt=eye+Vector((0,0,-.13)); co.location=tgt+Vector((.28,-1.62,.05)); co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
    for loc,e,c,s in(((-1.1,-1.5,.9),42,(1,.86,.70),.9),((1.3,-1.0,.2),14,(.75,.82,1),1.2),((.9,1.2,.9),60,(1,.62,.38),.5),((-1.0,1.1,.5),30,(1,.5,.45),.5)):
        L=bpy.data.lights.new('l','AREA');L.energy=e;L.color=c;L.size=s;o=bpy.data.objects.new('l',L);o.location=eye+Vector(loc);o.rotation_euler=(eye-o.location).to_track_quat('-Z','Y').to_euler();sc.collection.objects.link(o)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[1].default_value=.25
    sc.render.engine='CYCLES';sc.cycles.samples=56;sc.cycles.use_denoising=True;sc.render.threads_mode='FIXED';sc.render.threads=1;sc.render.film_transparent=True;sc.render.resolution_x=432;sc.render.resolution_y=540;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.render.image_settings.file_format='WEBP';sc.render.image_settings.color_mode='RGBA';sc.render.image_settings.quality=86
    sc.render.filepath=f'/home/user/hotelspiel/assets/people/p_{n}.webp';bpy.ops.render.render(write_still=True);print('ok',n,flush=True)

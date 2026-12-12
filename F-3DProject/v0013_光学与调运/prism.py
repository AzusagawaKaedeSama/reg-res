import sys, math, random, bpy
from pathlib import Path
from mathutils import Vector
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'v006_real_green_3d'))
from common_v006 import *
from common_v006 import _add_area_light
argv=sys.argv[sys.argv.index('--')+1:]
name, version=argv[:2]
cache=Path('E:/AgentData/Work/lab-promo-v13')/version
cache.mkdir(exist_ok=True,parents=True)
def shoot(scene,total,keys):
    scene.eevee.use_motion_blur=False
    scene.render.image_settings.file_format='JPEG'
    scene.render.image_settings.quality=97
    scene.render.resolution_percentage=100 if len(argv)>2 else 55
    scene.render.use_overwrite=False
    scene.render.filepath=str(cache/'f_####')
    if len(argv)>2:
        if not (here/(version+'.blend')).exists():
            bpy.ops.wm.save_as_mainfile(filepath=str(here/(version+'.blend')),copy=True)
        if len(argv)>3: scene.frame_start=int(argv[3])
        if len(argv)>4: scene.frame_end=int(argv[4])
        bpy.ops.render.render(animation=True)
    else:
        for f in keys:
            scene.frame_set(f)
            scene.render.filepath=str(cache/f'f_{f:04d}.jpg')
            bpy.ops.render.render(write_still=True)
def track(obj,points):
    for f,pt in points:kf(obj,'location',f,pt)
def prism():
    sc,cols=reset_scene('Glasshouse')
    total=879
    setup_render(sc,total,samples=14 if len(argv)>2 else 6,exposure=-.15)
    mats=make_real_green_materials()
    m=make_principled
    mats['stage_ceramic']=m("Basalt","#263C42",metallic=.25,roughness=.36)
    build_real_ceramic_studio(sc,cols,mats,(0,0,2.8),.9)
    bpy.data.objects['Studio_Floor'].scale=(18,18,1)
    sc.world.node_tree.nodes.get('Background').inputs['Color'].default_value=srgb_hex('#364A50')
    sc.eevee.bloom_threshold=.9
    sc.eevee.bloom_intensity=.092
    sc.eevee.bloom_radius=6.25
    for o in cols['50_LIGHTS'].objects:o.data.energy*=.34
    _add_area_light('Honey',(-3,3,5),(-.1,0,2.2),970,1.1,4.2,'#FFBF73',cols['50_LIGHTS'])
    _add_area_light('Slate',(4,-1,6),(0,0,3),720,.44,4.6,'#C2EDFF',cols['50_LIGHTS'])
    col=cols['10_HERO_GEO']
    def beam(name,pts,radius,mat,f0,f1):
        obj=make_tube(name,pts,radius,mat,col)
        for f,v in [(f0,0),(f1,1)]:kf(obj.data,'bevel_factor_end',f,v)
        return obj
    def luminous(n,c,e):
        return m(n,c,emission=c,emission_strength=e,metallic=.12,roughness=.18)
    honey=luminous('Sun','#FFE4A9',6)
    glass=m("Crown","#D3ECEF",metallic=.06,roughness=.067,transmission=.93,ior=1.5,coat=.54)
    glass.blend_method='OPAQUE'
    glass.shadow_method='NONE'
    glass.refraction_depth=1.1
    pts=[(x,y,z) for y in (-.81,.81) for x,z in [(-1.15,2.05),(1.15,2.05),(0,4.82)]]
    gem=make_mesh_object('Crown',pts,[(0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)],glass,col)
    for p in gem.data.polygons:p.use_smooth=False
    b=gem.modifiers.new("Hand polished","BEVEL");b.width=.049;b.segments=5;b.harden_normals=True
    edge=luminous('Edge','#BFE9F8',.71)
    for d in (0,3):
        make_tube("Facet",[pts[d+i] for i in (0,1,2,0)],.011,edge,col)
    for i in range(3):make_tube('Flint',[pts[i],pts[i+3]],.011,edge,col)
    # Contiguous optical path from a drawn wave through both faces.
    def profile(u):
        def g(c,w):return math.exp(-((u-c)/w)**2)
        return .49-.35*g(.15,.11)+.36*g(.434,.112)-.12*g(.55,.064)+.47*g(.766,.14)-.12*g(1,.08)
    startZ=3.02
    xface=(4.82-startZ)*1.15/2.77
    wave=[(-3.86+2.57*i/128,0,startZ+1.49*(profile(i/128)-profile(1))) for i in range(129)]
    beam("M(t)",wave,.032,honey,-48,142)
    beam('Incident',[wave[-1],(-xface,0,startZ),(.0,0,3.14)],.023,honey,140,218)
    def legend(name,x,z,color,f0,scale):
        obj=make_text(name,name,(x,-.035,z),scale,color,col,rot=(math.pi/2,0,0),extrude=.002)
        kf(obj,'scale',f0,(.001,)*3);kf(obj,'scale',f0+52,(1,)*3)
    legend('M(t)',-2.55,2.38,honey,48,.36)
    for j,(ratio,height,color,tag) in enumerate([(.40,4.92,'#FFAB4C','40%'),(.35,3.02,'#55E7D8','35%'),(.25,1.18,'#6AAEFF','25%')]):
        tint=luminous('line'+str(j),color,2.1)
        dark=m('Glass plane'+str(j),color,alpha=.21,metallic=.36,roughness=.16)
        dark.blend_method='BLEND';dark.shadow_method='NONE'
        t0=213+13*j
        h=3.14+(1-j)*.32
        px=(4.82-h)*1.15/2.77
        beam('Snell'+tag,[(0,0,3.14),(px,0,h),(1.45,0,height)],.023,tint,t0,t0+104)
        # The baseline becomes the load curve without a cut. Every ordinate including the first shares one multiplier.
        data=[(1.45+2.40*i/128,0,ratio*3.34*profile(i/128)) for i in range(129)]
        line=beam('Output '+tag,data,.028,tint,t0+100,t0+194)
        surf=make_mesh_object('Wafer '+tag,[(x,y,z0) for x,y,z in data for z0 in (0,z)],[(2*i,2*i+2,2*i+3,2*i+1) for i in range(128)],dark,col)
        for ob in (line,surf):
            ob.location.z=height
            for f,scale in [(t0+191,.001),(t0+295,1.065),(t0+330,.985),(t0+371,1.)]:
                kf(ob,'scale',f,(1,1,scale))
        foot=beam('Optical foot',[(1.45,0,height),(1.45,0,height+data[0][2])],.016,tint,t0+191,t0+288)
        legend(tag,2.70,height-.345,tint,t0+186,.315)
        # Preserve thickness while waves grow using shape keys on the spine.
        line.animation_data_clear()
        line.scale=(1,1,1)
        basis=line.shape_key_add(name='Baseline')
        wavekey=line.shape_key_add(name='Wave')
        for p in basis.data:p.co.z=0
        wavekey.slider_max=1.2
        for f,val in [(t0+191,0),(t0+295,1.065),(t0+330,.985),(t0+371,1.)]:
            wavekey.value=val;wavekey.keyframe_insert(data_path='value',frame=f)
    # Golden airborne dust and a fan of glancing rays. Use transparent shells to avoid volumetric flicker.
    dust=luminous('Dust','#FFE4A9',1.72)
    rng=random.Random(194)
    for i in range(100):
        r=rng.uniform(.004,.013)
        pt=Vector((rng.uniform(-4.3,4.3),rng.uniform(-.8,3.8),rng.uniform(.5,7)))
        v=make_mesh_object('Mote',[(r,0,0),(-r,0,0),(0,r,0),(0,0,r),(0,0,-r)],[(0,2,3),(1,3,2),(0,4,2),(1,2,4)],dust,col)
        track(v,[(1,pt),(total,pt+Vector((.48,.32,.84)))])
    # Soft shafts with smooth exponential falloff across and along the cone.
    fog=bpy.data.materials.new("Honey mist")
    fog.use_nodes=True;fog.blend_method='BLEND';fog.shadow_method='NONE'
    t=fog.node_tree;t.nodes.clear()
    def node(n):return t.nodes.new("ShaderNode"+n)
    def bind(o,i):
        if type(o) in (int,float):i.default_value=o
        else:t.links.new(o,i)
    def op(n,a,b):
        m=node("Math");m.operation=n;bind(a,m.inputs[0]);bind(b,m.inputs[1]);return m.outputs[0]
    coord=node('TexCoord');split=node('SeparateXYZ');bind(coord.outputs['Generated'],split.inputs[0])
    x=split.outputs[0];z=split.outputs[2]
    d=op("SUBTRACT",x,.5)
    deep=op("EXPONENT",op("MULTIPLY",-16,op("MULTIPLY",d,d)),0)
    k=op("MULTIPLY",deep,op("MULTIPLY",op("POWER",z,.82),.23))
    em=node("Emission");em.inputs[0].default_value=srgb_hex('#FFDC99')
    bind(k,em.inputs[1]);add=node("AddShader");bind(em.outputs[0],add.inputs[0])
    bind(node("BsdfTransparent").outputs[0],add.inputs[1]);bind(add.outputs[0],node("OutputMaterial").inputs[0])
    for i in range(4):
        cone=make_mesh_object("Mist field",[(-2,0,0),(2,0,0),(2,0,17),(-2,0,17)],[(0,1,2,3)],fog,col)
        cone.rotation_euler.y=-.56
        cone.scale.x=[1.3,.13,.37,.61][i]
        track(cone,[(1,(1.35+i*.68,1.85,-.35)),(total,(2.62+i*.56,1.85,-.35))])
    # Seamless matte sweep behind the optics.
    back=m("Velvet","#293C45",roughness=.99)
    sweep=[(6+5*math.sin(k*math.pi/32),5.001-5*math.cos(k*math.pi/32)) for k in range(17)]+[(11,30)]
    make_mesh_object('Cove',[(x,y,z) for y,z in sweep for x in (-40,40)],[(i*2,i*2+1,i*2+3,i*2+2) for i in range(17)],back,col)
    cam,target=make_single_camera(sc,"Dispersion",38,(-6,-11,5),(-1.6,0,3.22),cols)
    track(cam,[(1,(-6.4,-10.24,5.3)),(155,(-4.2,-11.18,4.55)),(343,(-2,-16.8,5.84)),(595,(2.4,-16.6,6.35)),(879,(6.65,-15.7,5.1))])
    track(target,[(1,(-1.63,0,3.49)),(150,(-1.31,0,3.28)),(350,(.0,0,3.04)),(605,(.12,0,2.98)),(879,(.30,0,3.16))])
    shoot(sc,total,[102,228,379,546,812])
prism()

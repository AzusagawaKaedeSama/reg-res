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
scene,cols=reset_scene("Storage module")
setup_render(scene,210,samples=28 if len(argv)>2 else 5,exposure=-.32)
scene.eevee.use_ssr=False
geo=cols['10_HERO_GEO']
m=make_principled
mats=make_real_green_materials()
build_real_ceramic_studio(scene,cols,mats,target=(0,.8,1.5))
scene.world.node_tree.nodes.get("Background").inputs["Color"].default_value=srgb_hex('#A8C0C9')
scene.eevee.bloom_intensity=.022
sleeve=m("Deep blue insulating film","#164865",metallic=.39,roughness=.33,coat=.24)
cover=m("Seal","#13353C",roughness=.52)
graphite=m("Graphite","#0F222A",metallic=.24,roughness=.34)
ceramic=m("Frosted deck","#BFD1CE",metallic=.39,roughness=.42)
copper=m("Copper","#CB7340",metallic=.88,roughness=.235)
steel=m("Stainless","#BBCCCE",metallic=.93,roughness=.21)
red=m("Positive","#FF7232",roughness=.32)
blue=m("Negative","#1E3039",roughness=.33)
white=m("Screen print","#DCEAE8",roughness=.49)
def box(n,pos,dims,mat,b=.012,col=geo):
    return make_box(n,pos,dims,mat,col,bevel=b,segments=3)
def pin(n,pos,r,h,mat,edges=32):
    return make_cylinder(n,pos,r,h,mat,geo,segs=edges,bevel=.005)
# A pair of edge-compression plates surrounds each bank. Adjacent poles alternate.
for i in range(-5,7):
    y=i*.618
    box("Prismatic cell",(0,y,1.0),(1.78,.6,1.98),sleeve,.044)
    box("Gasket",(0,y,1.983),(1.775,.593,.042),graphite,.018)
    box("Cell deck",(0,y,2.013),(1.762,.59,.043),ceramic,.018)
    box("Valve shoulder",(0,y,2.037),(.37,.219,.016),cover,.008)
    box("Pressure relief",(0,y,2.046),(.34,.186,.017),steel,.008)
    for q in (-1,1):
        g=box("Stamp",(0,y,2.055),(.28,.007,.004),graphite,.002)
        g.rotation_euler.z=q*.49
    for k in range(9):
        box("Wave seal",(-.22+k*.055,y-.198,2.037),(.009 if k%3==0 else .024,.038,.005),graphite,.001)
    for s in (-1,1):
        x=s*.564
        plus=(i%2==0)==(s>0)
        box("Insulated terminal",(x,y,2.064),(.357,.344,.074),red if plus else blue,.029)
        pin("Terminal",(x,y,2.128),.137,.059,steel)
        if plus and i<6:
            box("Busbar",(x,y+.309,2.183),(.236,.91,.056),copper,.023)
        pin("Cu seat",(x,y,2.183),.132,.056,copper)
        pin("Lock washer",(x,y,2.222),.097,.023,steel)
        pin("Hex nut",(x,y,2.262),.083,.071,steel,6)
        pin("Hex recess",(x,y,2.298),.038,.004,graphite,6)
        box("Polarity mark",(s*.294,y,2.038),(.096,.018,.006),graphite,.002)
        if plus:box("Positive mark",(s*.294,y,2.038),(.018,.096,.006),graphite,.002)
for y in (-3.515,4.133):
    box("Clamp",(0,y,1.04),(1.94,.21,2.08),graphite,.037)
    for i in range(-4,5):box("Extrusion",(i*.198,y+math.copysign(.103,y),1.04),(.062,.065,2.02),graphite)
for x in (-.909,.909):
    for z in (.43,1.48):box("Tension band",(x,.309,z),(.038,7.65,.148),steel)
unit=bpy.data.collections.new("LFP bank")
for obj in list(geo.objects):
    if obj.name.startswith('Studio_'):continue
    unit.objects.link(obj)
for x in (-4.66,-2.33,2.33,4.66):
    inst=make_empty("Module",(x,0,0),geo)
    inst.instance_type='COLLECTION'
    inst.instance_collection=unit
_add_area_light("Long specular",(-2.4,1.5,4.6),(0,.2,2),410,.66,4.9,'#CFFFF4',cols['50_LIGHTS'])
_add_area_light("Copper edge",(3.4,-.7,4.2),(0,0,1.9),284,1.6,3.6,'#FFE1B7',cols['50_LIGHTS'])
cam,look=make_single_camera(scene,'Cell track',52,(-1.7,-3.6,3.72),(0,-.55,2.13),cols)
track(cam,[(1,(-1.41,-3.91,3.03)),(99,(-2.04,-2.98,4.19)),(210,(-3.29,-2.18,6.04))])
track(look,[(1,(-.45,-1.65,2.22)),(99,(-.17,-.13,2.11)),(210,(.21,1.44,2.0))])
cam.data.dof.use_dof=True
cam.data.dof.focus_object=look
cam.data.dof.aperture_fstop=.65
shoot(scene,210,[21,62,115,169])

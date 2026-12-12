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
from mathutils import Matrix
scene,cols=reset_scene("Solar")
setup_render(scene,456, samples=24 if len(argv)>2 else 4,exposure=-.08)
scene.render.resolution_x=1080
scene.render.resolution_y=648
scene.eevee.use_ssr=False
mats=make_real_green_materials()
m=make_principled
mats['stage_ceramic']=m('Meadow','#95885D',roughness=.90)
build_real_ceramic_studio(scene,cols,mats,target=(0,0,1.2),scale=2)
bpy.data.objects['Studio_Floor'].scale=(8,8,1)
geo=cols['10_HERO_GEO']
# An actual laminated cell array with welded tabbing strips, aluminum frame and supports.
laminate=m('Glass laminate','#0D2647',metallic=.72,roughness=.235,coat=.5)
cell=m('Mono PERC','#102D59',metallic=.52,roughness=.205,coat=.44)
rail=mats['silver_metal']
bus=m('Conductors','#567B98',metallic=.32,roughness=.32)
def group(cubes,n,mat,parent):
    vs=[];fs=[]
    for x,y,z,w,d,h in cubes:
        k=len(vs)
        vs += [(x+i*w/2,y+j*d/2,z+l*h/2) for l in (-1,1) for i,j in [(-1,-1),(1,-1),(1,1),(-1,1)]]
        fs += [tuple(k+j for j in q) for q in [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]]
    o=make_mesh_object(n,vs,fs,mat,geo,parent=parent)
    for f in o.data.polygons:f.use_smooth=False
    return o
# Instanced PV modules. Rows are pitched south with a clear maintenance aisle.
unit=bpy.data.collections.new("Module")
root=make_empty("Rack",(0,0,1.35),geo)
root.rotation_euler.x=.394
objs=[root]
objs.append(group([(0,0,0,3.25,2.18,.06)],"Frame",rail,root))
objs.append(group([(0,0,.038,3.21,2.14,.018)],"Laminate",laminate,root))
objs.append(group([((i-8.5)*.177,(j-5.5)*.177,.052,.171,.171,.009) for i in range(18) for j in range(12)],"Wafers",cell,root))
objs.append(group([((i-8.5)*.177+d,0,.059,.0033,2.12,.002) for i in range(18) for d in (-.047,0,.047)]+[(0,(j-6)*.177,.059,3.2,.004,.002) for j in range(1,12)]+[(x,0,.061,.022,2.16,.014) for x in (-.535,.535)],"Busbar",bus,root))
objs.append(group([(x,0,.61,.08,.13,1.28) for x in (-1.1,1.1)]+[(x,0,.11,.35,.38,.22) for x in (-1.1,1.1)]+[(0,0,1.24,3.25,.13,.1)],'Posts',rail,None))
for obj in objs:unit.objects.link(obj)
for row in range(-3,13):
    for x in range(-7,8):
        if row==0 and x==0: continue
        inst=make_empty("Solar bank",(x*3.32,row*3.92,0),geo)
        inst.instance_type='COLLECTION';inst.instance_collection=unit
# Natural light, moving specular highlights and long shadows in the lanes.
ld=bpy.data.lights.new("Sun",'SUN');ld.energy=3.8;ld.angle=.074;ld.color=(1,.87,.67)
sun=bpy.data.objects.new('Sun',ld);geo.objects.link(sun);sun.rotation_euler=(.6,-.83,-.15)
_add_area_light("Long reflection",(-4,-2,6),(0,0,1),800,1.8,7,'#FFF0DC',cols['50_LIGHTS'])
scene.world.node_tree.nodes.get("Background").inputs["Color"].default_value=srgb_hex('#B8D2E8')
scene.eevee.bloom_intensity=.048
cam,look=make_single_camera(scene,'Flyover',39,(-4,-3,2),(0,0,1),cols)
if name=='solar':
    track(cam,[(1,(-3.8,-2.21,2.13)),(164,(-.35,-3.28,3.24)),(456,(5.9,-6.2,7.68))])
    track(look,[(1,(-2.85,-.12,1.32)),(198,(1,.12,1.16)),(456,(2.8,2.94,1.1))])
else:
    track(cam,[(1,(2.3,-4,19.5)),(260,(-3.79,3.42,11.6)),(456,(-6.85,9.12,6.25))])
    track(look,[(1,(4,0,0)),(260,(.05,8.17,.45)),(456,(-2.2,15.2,1.16))])
    sun.rotation_euler=(1.03,.87,.28)
    ld.color=(1,.72,.46)
shoot(scene,456,[5,130,312,442])

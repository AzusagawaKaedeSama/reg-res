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
def make_container(name: str, loc, body_mat, mats, cols):
    cw, cd, ch = 1.92, 0.92, 0.92
    root = make_empty(name + "_Root", loc, cols["10_HERO_GEO"], 0.15)
    make_box(name + "_Body", (0.0, 0.0, 0.0), (cw, cd, ch), body_mat, cols["10_HERO_GEO"], bevel=0.025, parent=root, pivot_bottom=True)
    for i in range(15):
        rx = -cw * 0.40 + i * (cw * 0.80 / 14.0)
        make_box(f"{name}_Rib_{i}", (rx, -cd * 0.5 - 0.012, ch * 0.5), (0.056, 0.026, ch * 0.86),
                 body_mat, cols["10_HERO_GEO"], bevel=0.008, parent=root)
    for sx in (-cw * 0.48, cw * 0.48):
        for sy in (-cd * 0.47, cd * 0.47):
            for sz in (0.04, ch - 0.04):
                make_box(f"{name}_C_{sx:.1f}_{sy:.1f}_{sz:.1f}", (sx, sy, sz), (0.09, 0.09, 0.08),
                         mats["champagne"], cols["20_MECHANISM"], parent=root)
    col=cols["20_MECHANISM"]
    for z in (.043,.875):
        make_box(name+"_rail",(0,-.48,z),(1.91,.04,.064),body_mat,col,.008,parent=root)
    for side in (-1,1):
        for d in (-1,1):
            make_box(name+"_door",(.977*side,.22*d,.45),(.035,.414,.785),body_mat,col,.01,parent=root)
            for a in (.12,.33):
                make_box(name+"_bar",(.999*side,a*d,.45),(.023,.029,.82),mats["silver_metal"],col,.008,parent=root)
            make_box(name+"_cap",(.985*side,.22*d,.45),(.043,.36,.025),mats["champagne"],col,.006,parent=root)
    for i in range(12):
        make_box(name+"_flute",(-.83+i*.15,0,.925),(.09,.80,.015),body_mat,col,.006,parent=root)
    return root


def build_scene_B2(mode: str, samples: int, total_frames: int):
    scene_name = "Scene_B2_Containers_v6"
    scene, cols = reset_scene(scene_name)
    setup_render(scene, total_frames, samples=samples, exposure=0.05)
    mats = make_real_green_materials("V6B2")
    build_real_ceramic_studio(scene, cols, mats, target=(0.0, 0.0, 1.15), scale=1.15)
    bpy.data.objects["Studio_Floor"].scale=(12,12,1)
    scene.eevee.use_ssr=False
    scene.eevee.gtao_factor=1.4
    scene.eevee.gtao_distance=0.9
    _add_area_light("Dock",(-4.3,4,5),(0,0,1),670,4,.86,"#FFD29A",cols["50_LIGHTS"])

    make_box("Yard_Pad", (0.0, 0.0, 0.06), (7.6, 3.6, 0.12), mats["ceramic_soft"], cols["40_STAGE"], bevel=0.03)

    dx, dy, dz = 2.16, 1.12, 0.946
    slots = [
        ("C_00_0", (-dx, -dy * 0.5, 0.12), mats["emerald_mid"], 14),
        ("C_01_0", ( 0.0, -dy * 0.5, 0.12), mats["emerald"],   28),
        ("C_02_0", ( dx, -dy * 0.5, 0.12), mats["amber_warm"], 42),
        ("C_00_1", (-dx,  dy * 0.5, 0.12), mats["emerald_mid"], 54),
        ("C_01_1", ( 0.0,  dy * 0.5, 0.12), mats["emerald_light"],   66),
        ("C_02_1", ( dx,  dy * 0.5, 0.12), mats["emerald"],  78),
        ("C_00_2", (-dx, -dy * 0.5, 0.12 + dz), mats["emerald"], 96),
        ("C_02_2", ( dx, -dy * 0.5, 0.12 + dz), mats["emerald_mid"], 118),
    ]
    for nm, loc, mat, f0 in slots:
        c = make_container(nm, loc, mat, mats, cols)
        kf(c, "scale", 1, (0.001, 0.001, 0.001))
        kf(c, "scale", f0, (0.001, 0.001, 0.001))
        kf(c, "scale", f0 + 18, (1.01, 1.01, 1.012))
        kf(c, "scale", f0 + 28, (1.0, 1.0, 1.0))
        kf(c, "scale", total_frames, (1.0, 1.0, 1.0))

    # 目标槽位：先落旧灰箱 -> 垂直高举退出 -> 全新工程绿顶替箱垂直精准落锁！
    out_box = make_container("Swap_Out", (0.0, -dy * 0.5, 0.12 + dz), mats["tech_blue"], mats, cols)
    kf(out_box, "scale", 1, (0.001, 0.001, 0.001))
    kf(out_box, "scale", 104, (0.001, 0.001, 0.001))
    kf(out_box, "scale", 122, (1.015, 1.015, 1.03))
    kf(out_box, "scale", 132, (1.0, 1.0, 1.0))
    kf(out_box, "location", 1, (0.0, -dy * 0.5, 0.12 + dz))

    y=-dy*.5
    seat=.12+dz
    track(out_box,[(155,(0,y,seat)),(208,(0,y,3.12)),(248,(-2.40,y,3.38)),(303,(-6.8,y,3.65)),(390,(-9.8,y,3.8))])
    in_box=make_container("Swap_In",(7,y,3.4),mats["coral_terracotta"],mats,cols)
    track(in_box,[(1,(11,y,3.45)),(216,(6.65,y,3.45)),(272,(1.88,y,3.42)),(299,(0,y,3.18)),(348,(0,y,seat)),(390,(0,y,seat))])
    # Clearance across the entire swept path, including corner castings and door bars.
    for f in range(1,391):
        scene.frame_set(f)
        assert abs(in_box.location.x-out_box.location.x)>2.08
        for mover in [in_box,out_box]:
            if abs(mover.location.x)>.10: assert mover.location.z>2.04
    brass=make_principled("Lifting yoke","#D99B36",metallic=.48,roughness=.24)
    for mover,incoming in [(out_box,False),(in_box,True)]:
        rig=make_empty('Hoist',(0,y,5),cols['20_MECHANISM'])
        make_box("Spreader",(0,0,.084),(1.92,.86,.146),brass,cols['20_MECHANISM'],.022,parent=rig)
        for side in [-1,1]:
            for z in [-.31,.31]:
                make_tube("Cable",[(side*.745,z,.16),(side*.745,z,16)],.011,mats["dark_ink"],cols["20_MECHANISM"],parent=rig)
            for j in range(3):
                plate=make_box("Marker",(side*(.55+.145*j),-.434,.084),(.061,.012,.124),mats["dark_ink"],cols['20_MECHANISM'],.004,parent=rig)
                plate.rotation_euler.y=side*.41
        for f in sorted(set(list(range(1,391,3))+[155,348,390])):
            scene.frame_set(f)
            offset=0
            if not incoming and f<155:offset=9*min(1,(155-f)/49)**2
            if incoming and f>348:offset=9*min(1,(f-348)/40)**2
            kf(rig,'location',f,(mover.location.x,y,mover.location.z+.935+offset))
    cam,look=make_single_camera(scene,"Quay",40,(7,-12,6),(0,0,1),cols)
    track(cam,[(1,(9,-12.5,8.2)),(130,(4.4,-14.2,6.5)),(240,(-.6,-16.2,5.6)),(390,(-7.6,-12.3,5.15))])
    track(look,[(1,(0,0,.35)),(124,(0,0,.78)),(235,(0,-.25,1.74)),(289,(0,-.3,1.55)),(390,(0,0,.64))])
    if len(argv)>2:
        for act in bpy.data.actions:
            for fc in act.fcurves:
                for pt in fc.keyframe_points: pt.co.x=1+(pt.co.x-1)*698/389
                fc.update()
        scene.frame_end=699
    shoot(scene,390,[90,225,255,311,382])
if name=='dock':build_scene_B2('check',12 if len(argv)>2 else 5,390)

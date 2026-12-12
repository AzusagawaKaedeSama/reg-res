# -*- coding: utf-8 -*-
"""v006 真实电力工程克制绿 Blender 4.1.1 EEVEE 公共模块（经 Kimi × MiniMax × Opus 5.5 收敛）：
- 基底：真实陶瓷白 #F2F4F1 / 雾岩灰 #D9DFDC（去浓薄荷绿偏色）；工程绿 #24745A 严格控制面积 <= 15%；
- 渲染：BLENDER_EEVEE (Legacy), taa_render_samples=48, AgX, SSR + Screen Refraction, 真电影 180° 快门 motion_blur_shutter=0.5, 双 5600K 窄面积 Rim 光；
- 严格 1:1 真 60fps 原速，绝不时间拉伸！
"""
from __future__ import annotations

import argparse
import math
from pathlib import Path
import sys
import bpy
from mathutils import Vector

COLLECTION_NAMES = (
    "00_GUIDE",
    "10_HERO_GEO",
    "20_MECHANISM",
    "30_GLASS_ENERGY",
    "40_STAGE",
    "50_LIGHTS",
    "60_CAMERAS",
    "70_FOCUS",
)


def srgb_hex(hex_color: str) -> tuple[float, float, float, float]:
    v = hex_color.lstrip("#")
    srgb = [int(v[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in srgb]
    return (lin[0], lin[1], lin[2], 1.0)


def set_bsdf(bsdf, name: str, value) -> None:
    if bsdf is not None and name in bsdf.inputs:
        bsdf.inputs[name].default_value = value


def reset_scene(scene_name: str):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = scene_name
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    cols = {}
    for nm in COLLECTION_NAMES:
        c = bpy.data.collections.new(nm)
        scene.collection.children.link(c)
        cols[nm] = c
    return scene, cols


def setup_render(scene: bpy.types.Scene, total_frames: int, samples: int = 48, exposure: float = 0.06):
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1920
    scene.render.resolution_percentage = 100
    scene.render.fps = 60
    scene.render.fps_base = 1.0
    scene.frame_start = 1
    scene.frame_end = int(total_frames)
    scene.render.film_transparent = False
    scene.render.use_file_extension = True
    scene.render.use_persistent_data = True
    scene.render.dither_intensity = 0.0
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.color_depth = "8"

    eevee = scene.eevee
    eevee.taa_render_samples = int(samples)
    eevee.use_gtao = True
    eevee.gtao_distance = 0.50
    eevee.gtao_factor = 0.42
    eevee.use_bloom = True
    eevee.bloom_threshold = 1.05
    eevee.bloom_intensity = 0.08
    eevee.bloom_radius = 4.2
    eevee.use_ssr = True
    eevee.use_ssr_refraction = True
    eevee.ssr_thickness = 0.14
    eevee.ssr_quality = 1.0
    eevee.shadow_cube_size = "2048"
    eevee.shadow_cascade_size = "2048"
    eevee.use_soft_shadows = True
    if hasattr(eevee, "use_motion_blur"):
        eevee.use_motion_blur = True
        eevee.motion_blur_shutter = 0.50

    scene.view_settings.view_transform = "AgX"
    try:
        scene.view_settings.look = "AgX - Medium High Contrast"
    except (TypeError, ValueError):
        scene.view_settings.look = "None"
    scene.view_settings.exposure = float(exposure)
    scene.view_settings.gamma = 1.0


def make_principled(
    name: str,
    color: str,
    *,
    metallic: float = 0.0,
    roughness: float = 0.34,
    coat: float = 0.10,
    coat_roughness: float = 0.16,
    transmission: float = 0.0,
    ior: float = 1.48,
    emission: str | None = None,
    emission_strength: float = 0.0,
    alpha: float = 1.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.blend_method = "OPAQUE" if alpha >= 0.999 and transmission <= 0.01 else "HASHED"
    if mat.blend_method != "OPAQUE":
        mat.shadow_method = "HASHED"
        mat.use_screen_refraction = True
        mat.refraction_depth = 0.022
        if hasattr(mat, "use_backface_culling"):
            mat.use_backface_culling = False
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    set_bsdf(bsdf, "Base Color", srgb_hex(color))
    set_bsdf(bsdf, "Metallic", metallic)
    set_bsdf(bsdf, "Roughness", roughness)
    set_bsdf(bsdf, "IOR", ior)
    set_bsdf(bsdf, "Coat Weight", coat)
    set_bsdf(bsdf, "Coat Roughness", coat_roughness)
    set_bsdf(bsdf, "Transmission Weight", transmission)
    set_bsdf(bsdf, "Alpha", alpha)
    if emission:
        set_bsdf(bsdf, "Emission Color", srgb_hex(emission))
        set_bsdf(bsdf, "Emission Strength", emission_strength)
    return mat


def make_real_green_materials(prefix: str = "V6") -> dict[str, bpy.types.Material]:
    return {
        "stage_ceramic": make_principled(f"{prefix}_Stage", "#EEF1EE", metallic=0.0, roughness=0.72, coat=0.02),
        "ceramic_white": make_principled(f"{prefix}_CerWhite", "#F4F6F4", metallic=0.02, roughness=0.28, coat=0.14),
        "ceramic_soft": make_principled(f"{prefix}_CerSoft", "#DCE1DF", metallic=0.04, roughness=0.38, coat=0.08),
        "silver_metal": make_principled(f"{prefix}_Silver", "#B4BDC0", metallic=0.86, roughness=0.22, coat=0.12),
        "champagne": make_principled(f"{prefix}_Champagne", "#C9B084", metallic=0.85, roughness=0.24, coat=0.14),
        "dark_ink": make_principled(f"{prefix}_DarkInk", "#26322E", metallic=0.08, roughness=0.40, coat=0.06),
        "emerald": make_principled(f"{prefix}_EngGreen", "#24745A", metallic=0.08, roughness=0.26, coat=0.20),
        "emerald_mid": make_principled(f"{prefix}_EngGreenMid", "#438F75", metallic=0.06, roughness=0.26, coat=0.18),
        "emerald_light": make_principled(f"{prefix}_EngGreenLt", "#78B59E", metallic=0.04, roughness=0.26, coat=0.16),
        "emerald_glow": make_principled(f"{prefix}_EngGreenGlow", "#349473", metallic=0.04, roughness=0.18, coat=0.26, emission="#349473", emission_strength=0.65),
        "tech_blue": make_principled(f"{prefix}_GridBlue", "#47738C", metallic=0.12, roughness=0.26, coat=0.20),
        "amber_warm": make_principled(f"{prefix}_Amber", "#C58A45", metallic=0.10, roughness=0.28, coat=0.16),
        "coral_terracotta": make_principled(f"{prefix}_Coral", "#C86446", metallic=0.08, roughness=0.28, coat=0.16),
        "factory_purple": make_principled(f"{prefix}_Purple", "#6756A8", metallic=0.08, roughness=0.28, coat=0.18),
        "white_bus": make_principled(f"{prefix}_WhiteBus", "#F6F8F7", metallic=0.05, roughness=0.22, coat=0.28),
        "crystal_glass": make_principled(f"{prefix}_Crystal", "#EDF4F1", metallic=0.0, roughness=0.04, coat=0.32, transmission=0.96, ior=1.46, alpha=0.45),
    }


def _link_to(obj: bpy.types.Object, col: bpy.types.Collection) -> bpy.types.Object:
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def make_empty(name: str, loc: tuple[float, float, float], col, size: float = 0.25) -> bpy.types.Object:
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_type = "PLAIN_AXES"
    obj.empty_display_size = size
    obj.location = loc
    return _link_to(obj, col)


def make_mesh_object(name: str, verts, faces, mat, col, parent=None) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name + "_Mesh")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    for p in mesh.polygons:
        p.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return _link_to(obj, col)


def make_box(name: str, loc, size, mat, col, bevel: float = 0.0, segments: int = 2,
             parent=None, pivot_bottom: bool = False) -> bpy.types.Object:
    sx, sy, sz = size
    z0, z1 = (0.0, sz) if pivot_bottom else (-sz * 0.5, sz * 0.5)
    hx, hy = sx * 0.5, sy * 0.5
    verts = [
        (-hx, -hy, z0), (hx, -hy, z0), (hx, hy, z0), (-hx, hy, z0),
        (-hx, -hy, z1), (hx, -hy, z1), (hx, hy, z1), (-hx, hy, z1),
    ]
    faces = [
        (0, 3, 2, 1), (4, 5, 6, 7),
        (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7),
    ]
    obj = make_mesh_object(name, verts, faces, mat, col, parent=parent)
    obj.location = loc
    if bevel > 0.0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = segments
        b.limit_method = "ANGLE"
    return obj


def make_cylinder(name: str, loc, radius: float, height: float, mat, col, segs: int = 40,
                  rot=(0.0, 0.0, 0.0), bevel: float = 0.0, parent=None) -> bpy.types.Object:
    hz = height * 0.5
    verts = []
    for z in (-hz, hz):
        for i in range(segs):
            a = 2.0 * math.pi * i / segs
            verts.append((radius * math.cos(a), radius * math.sin(a), z))
    faces = [tuple(range(segs - 1, -1, -1)), tuple(range(segs, 2 * segs))]
    for i in range(segs):
        j = (i + 1) % segs
        faces.append((i, j, segs + j, segs + i))
    obj = make_mesh_object(name, verts, faces, mat, col, parent=parent)
    obj.location = loc
    obj.rotation_euler = rot
    if bevel > 0.0:
        b = obj.modifiers.new("Bevel", "BEVEL")
        b.width = bevel
        b.segments = 2
        b.limit_method = "ANGLE"
    return obj


def make_tube(name: str, points: list[tuple[float, float, float]], radius: float, mat, col, parent=None) -> bpy.types.Object:
    cu = bpy.data.curves.new(name + "_Curve", "CURVE")
    cu.dimensions = "3D"
    cu.resolution_u = 16
    cu.bevel_depth = radius
    cu.bevel_resolution = 6
    sp = cu.splines.new("POLY")
    sp.points.add(len(points) - 1)
    for i, (x, y, z) in enumerate(points):
        sp.points[i].co = (x, y, z, 1.0)
    obj = bpy.data.objects.new(name, cu)
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return _link_to(obj, col)


def make_text(name: str, text_str: str, loc, size: float, mat, col, rot=(0.0, 0.0, 0.0),
              extrude: float = 0.008, align_x: str = "CENTER", parent=None) -> bpy.types.Object:
    cu = bpy.data.curves.new(name + "_Txt", "FONT")
    cu.body = text_str
    cu.size = size
    cu.extrude = extrude
    cu.align_x = align_x
    cu.align_y = "CENTER"
    obj = bpy.data.objects.new(name, cu)
    obj.location = loc
    obj.rotation_euler = rot
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return _link_to(obj, col)


def _add_area_light(name: str, loc, target, energy: float, size_x: float, size_y: float,
                    color_hex: str, col) -> bpy.types.Object:
    ld = bpy.data.lights.new(name + "_L", "AREA")
    ld.shape = "RECTANGLE"
    ld.size = size_x
    ld.size_y = size_y
    ld.energy = energy
    ld.color = srgb_hex(color_hex)[:3]
    obj = bpy.data.objects.new(name, ld)
    obj.location = loc
    d = Vector(target) - Vector(loc)
    obj.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return _link_to(obj, col)


def build_real_ceramic_studio(scene, cols, mats, target=(0.0, 0.0, 1.2), scale: float = 1.0):
    """干净陶瓷白影棚 + 92%→84% 明度渐变背景 + 5600K 双窄条 Rim 轮廓光。"""
    world = bpy.data.worlds.new("V6_RealStudio_World")
    scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = srgb_hex("#EAEEEC")
    bg.inputs["Strength"].default_value = 0.92
    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])

    # 洁净无接缝地面（去掉过绿反光）
    make_box("Studio_Floor", (0.0, 0.0, -0.05), (46.0 * scale, 46.0 * scale, 0.10),
             mats["stage_ceramic"], cols["40_STAGE"])

    # 大软箱柔光主灯 + 冷灰补光 + 双 5600K 窄条 Rim 光（照出玻璃/陶瓷清透高光边缘）
    _add_area_light("Key_Softbox", (-8.5 * scale, -10.5 * scale, 11.5 * scale), target, 1450 * scale * scale, 8.5 * scale, 8.5 * scale, "#FFFDF9", cols["50_LIGHTS"])
    _add_area_light("Fill_Cool",   (10.5 * scale,  -8.0 * scale,  8.5 * scale), target, 620 * scale * scale,  9.5 * scale, 7.5 * scale, "#EBF2F5", cols["50_LIGHTS"])
    _add_area_light("Rim_Strip_L", (-9.0 * scale,   8.0 * scale,  6.8 * scale), target, 980 * scale * scale,  1.2 * scale, 9.0 * scale, "#F8FBFF", cols["50_LIGHTS"])
    _add_area_light("Rim_Strip_R", ( 9.0 * scale,   8.0 * scale,  6.8 * scale), target, 980 * scale * scale,  1.2 * scale, 9.0 * scale, "#F8FBFF", cols["50_LIGHTS"])


def make_single_camera(scene, name: str, lens_mm: float, loc, look_target, cols, ortho_scale: float | None = None):
    look = make_empty(name + "_Target", look_target, cols["60_CAMERAS"], 0.25)
    cd = bpy.data.cameras.new(name + "_Cam")
    if ortho_scale is not None:
        cd.type = "ORTHO"
        cd.ortho_scale = float(ortho_scale)
    else:
        cd.type = "PERSP"
        cd.lens = float(lens_mm)
    cd.clip_start = 0.1
    cd.clip_end = 200.0
    cam = bpy.data.objects.new(name, cd)
    cam.location = loc
    _link_to(cam, cols["60_CAMERAS"])
    tc = cam.constraints.new("TRACK_TO")
    tc.target = look
    tc.track_axis = "TRACK_NEGATIVE_Z"
    tc.up_axis = "UP_Y"
    scene.camera = cam
    return cam, look


def kf(obj, prop: str, frame: int, val, interp: str = "BEZIER"):
    setattr(obj, prop, val)
    obj.keyframe_insert(data_path=prop, frame=int(frame))
    if obj.animation_data and obj.animation_data.action:
        for fc in obj.animation_data.action.fcurves:
            if fc.data_path == prop:
                for kp in fc.keyframe_points:
                    if int(round(kp.co.x)) == int(frame):
                        kp.interpolation = interp
                        kp.handle_left_type = "AUTO_CLAMPED"
                        kp.handle_right_type = "AUTO_CLAMPED"


def render_v6_output(scene, scene_name: str, check_frames: list[tuple[int, str]], mode: str, base_dir: Path):
    if mode == "check":
        chk_dir = base_dir / "check_frames" / scene_name
        chk_dir.mkdir(parents=True, exist_ok=True)
        for f, lbl in check_frames:
            scene.frame_set(int(f))
            scene.render.filepath = str(chk_dir / f"{scene_name}_f{int(f):04d}_{lbl}.png")
            bpy.ops.render.render(write_still=True)
        print(f"[CHECK OK] {scene_name}: {len(check_frames)} frames -> {chk_dir}", flush=True)
    else:
        out_dir = base_dir / "renders_mp4"
        out_dir.mkdir(parents=True, exist_ok=True)
        out_mp4 = out_dir / f"{scene_name}.mp4"
        scene.render.image_settings.file_format = "FFMPEG"
        scene.render.ffmpeg.format = "MPEG4"
        scene.render.ffmpeg.codec = "H264"
        scene.render.ffmpeg.constant_rate_factor = "HIGH"
        scene.render.ffmpeg.ffmpeg_preset = "GOOD"
        scene.render.filepath = str(out_mp4)
        bpy.ops.render.render(animation=True)
        print(f"[RENDER V6 60FPS OK] {out_mp4}", flush=True)


def parse_v6_cli(default_frames: int):
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", choices=["check", "render"], default="check")
    ap.add_argument("--samples", type=int, default=48)
    ap.add_argument("--frames", type=int, default=default_frames)
    return ap.parse_args(argv)

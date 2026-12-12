# -*- coding: utf-8 -*-
"""v007 真实绿科 3D · Scene B 3/4 侧视角光学水晶三棱镜等形分束（690f = 11.5s @ 60fps）：
- 保留 v005 广受好评的 3/4 侧视角透视纵深构图与连续环绕运镜（(-3.6,-15.8,6.0) -> (5.8,-13.8,7.4)）；
- 彻底修复 v005 两处缺点：
  1) 左侧 M(t) 曲线改用沿 Z 轴升起（zero horizontal X-compression!），全程保持 1:1 真实横向跨度；
  2) 棱镜右侧改用 3 条柔和弯曲 Snell 发光光学光束（BEZIER bevel_factor_end 0->1），删除生硬方杆！"""
from __future__ import annotations

import math
from pathlib import Path
import sys
import bpy

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from common_v006 import (
    build_real_ceramic_studio,
    kf,
    make_box,
    make_cylinder,
    make_mesh_object,
    make_principled,
    make_real_green_materials,
    make_single_camera,
    make_text,
    parse_v6_cli,
    render_v6_output,
    reset_scene,
    setup_render,
)

TOTAL_FRAMES = 690


def huadong_std_shape(u: float) -> float:
    h = u * 24.0
    v = (
        0.52
        - 0.30 * math.exp(-((h - 3.6) / 2.2) ** 2)
        + 0.36 * math.exp(-((h - 10.0) / 2.1) ** 2)
        - 0.10 * math.exp(-((h - 13.2) / 1.5) ** 2)
        + 0.48 * math.exp(-((h - 18.4) / 2.4) ** 2)
    )
    return max(0.18, min(1.0, v))


def make_curve_ribbon(name: str, x0: float, x1: float, y: float, thick_y: float,
                      z_base: float, amp: float, mat, col, samples: int = 84):
    verts, faces = [], []
    for i in range(samples):
        u = i / (samples - 1)
        x = x0 + (x1 - x0) * u
        zt = z_base + amp * huadong_std_shape(u)
        verts.extend((
            (x, y - thick_y * 0.5, z_base),
            (x, y - thick_y * 0.5, zt),
            (x, y + thick_y * 0.5, zt),
            (x, y + thick_y * 0.5, z_base),
        ))
    for i in range(samples - 1):
        a, b = i * 4, (i + 1) * 4
        faces.extend((
            (a, b, b + 1, a + 1),
            (a + 1, b + 1, b + 2, a + 2),
            (a + 2, b + 2, b + 3, a + 3),
            (a + 3, b + 3, b, a),
        ))
    faces.extend(((0, 1, 2, 3), (4 * samples - 1, 4 * samples - 2, 4 * samples - 3, 4 * samples - 4)))
    return make_mesh_object(name, verts, faces, mat, col)


def make_snell_tube(name: str, pts: list[tuple[float, float, float]], radius: float, mat, col):
    cu = bpy.data.curves.new(name + "_Ray", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 6
    cu.use_fill_caps = True
    sp = cu.splines.new("BEZIER")
    sp.bezier_points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        bp = sp.bezier_points[i]
        bp.co = p
        bp.handle_left_type = "AUTO"
        bp.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, cu)
    obj.data.materials.append(mat)
    col.objects.link(obj)
    return obj


def make_prism(name: str, cx: float, cy: float, cz: float, side: float, depth_y: float, mat, col):
    h = side * math.sqrt(3.0) * 0.5
    p0 = (cx - side * 0.5, cz - h / 3.0)
    p1 = (cx + side * 0.5, cz - h / 3.0)
    p2 = (cx, cz + 2.0 * h / 3.0)
    verts = []
    for dy in (-depth_y * 0.5, depth_y * 0.5):
        for px, pz in (p0, p1, p2):
            verts.append((px, cy + dy, pz))
    faces = [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    obj = make_mesh_object(name, verts, faces, mat, col)
    b = obj.modifiers.new("PrismBevel", "BEVEL")
    b.width = 0.035
    b.segments = 3
    return obj


def build_scene_B_side(mode: str, samples: int, total_frames: int):
    scene_name = "Scene_B_PrismSide_v7"
    scene, cols = reset_scene(scene_name)
    setup_render(scene, total_frames, samples=samples, exposure=0.05)
    mats = make_real_green_materials("V7PS")
    build_real_ceramic_studio(scene, cols, mats, target=(0.2, 0.0, 1.55), scale=1.15)

    # 洁净陶瓷光学台座
    make_box("Optical_Bench", (0.2, 0.0, 0.09), (11.8, 4.6, 0.18), mats["ceramic_white"], cols["40_STAGE"], bevel=0.04, segments=3)
    make_box("Optical_Track", (0.2, 0.0, 0.185), (11.2, 0.05, 0.015), mats["emerald_light"], cols["40_STAGE"])

    # 中央光学水晶三棱镜 + 底座（加绿灰玻璃质感与轮廓高光，立体透视一目了然）
    prism_x, prism_z = -0.55, 1.55
    make_cylinder("Prism_Pedestal", (prism_x, 0.0, 0.42), 0.72, 0.48, mats["ceramic_soft"], cols["10_HERO_GEO"], bevel=0.02)
    make_cylinder("Prism_Ring", (prism_x, 0.0, 0.67), 0.75, 0.05, mats["champagne"], cols["10_HERO_GEO"])
    prism_mat = make_principled("V7PS_CrystalPrism", "#C2E5D9", metallic=0.06, roughness=0.04, coat=0.72,
                                transmission=0.74, ior=1.50, alpha=0.84, emission="#D8F0E7", emission_strength=0.20)
    make_prism("Optical_Prism", prism_x, 0.0, prism_z, 1.65, 2.55, prism_mat, cols["30_GLASS_ENERGY"])

    # 左侧入射 M(t)（1:1 真实横向跨度，沿 Z 轴平滑升起，绝不横向压缩！）
    in_mat = make_principled("V7PS_Main_Std", "#24745A", metallic=0.06, roughness=0.20, coat=0.26,
                             emission="#24745A", emission_strength=0.26)
    in_ribbon = make_curve_ribbon("Input_Standard_Curve", -5.10, -1.45, 0.0, 0.22, 0.72, 1.62, in_mat, cols["30_GLASS_ENERGY"])
    lbl_mat = make_principled("V7PS_DarkInk", "#26322E", roughness=0.92, emission="#26322E", emission_strength=0.14)
    make_text("Lbl_In", "M(t)", (-3.25, -0.38, 0.42), 0.34, lbl_mat, cols["00_GUIDE"],
              rot=(math.pi * 0.5, 0.0, 0.0), extrude=0.014)

    kf(in_ribbon, "scale", 1, (1.0, 1.0, 0.002))
    kf(in_ribbon, "scale", 140, (1.0, 1.0, 1.0))
    kf(in_ribbon, "scale", total_frames, (1.0, 1.0, 1.0))

    # 入射激光主束（曲线右端 -> 三棱镜左入射面）
    ray_in_mat = make_principled("V7PS_RayIn", "#3EA982", roughness=0.10, emission="#3EA982", emission_strength=2.4, alpha=0.90)
    ray_in = make_snell_tube("Ray_In", [(-1.45, 0.0, 1.48), (-1.18, 0.0, 1.48), (-0.98, 0.0, 1.48)], 0.048, ray_in_mat, cols["30_GLASS_ENERGY"])
    kf(ray_in.data, "bevel_factor_end", 1, 0.0)
    kf(ray_in.data, "bevel_factor_end", 110, 0.0)
    kf(ray_in.data, "bevel_factor_end", 165, 1.0)
    kf(ray_in.data, "bevel_factor_end", total_frames, 1.0)

    # 右侧分束：3 条独立平行光带（与入射 1:1 等宽，沿 Y 轴三道平行轨道排布，柔和 Snell 折射光束接引！）
    lanes = [
        ("Lane_Thermal_40", -1.25, 0.40, 1.12, "#3B749E", mats["tech_blue"], "40%"),
        ("Lane_Storage_35",  0.00, 0.35, 0.94, "#24745A", mats["emerald"],   "35%"),
        ("Lane_Factory_25",  1.25, 0.25, 0.68, "#6A5CA4", mats["factory_purple"], "25%"),
    ]
    for idx, (nm, ly, share, amp, hex_c, solid_mat, pct_lbl) in enumerate(lanes):
        make_box(f"{nm}_Pedestal", (2.48, ly, 0.30), (3.85, 0.68, 0.24), mats["ceramic_soft"], cols["10_HERO_GEO"], bevel=0.025)
        make_box(f"{nm}_Trim", (2.48, ly, 0.425), (3.85, 0.68, 0.03), solid_mat, cols["10_HERO_GEO"])
        make_box(f"{nm}_TermBlock", (4.78, ly, 0.56), (0.62, 0.68, 0.76), solid_mat, cols["10_HERO_GEO"], bevel=0.03)
        make_text(f"{nm}_Pct", pct_lbl, (4.78, ly - 0.36, 0.58), 0.26, mats["ceramic_white"], cols["00_GUIDE"],
                  rot=(math.pi * 0.5, 0.0, 0.0), extrude=0.010)

        glow_mat = make_principled(f"V7PS_Glow_{nm}", hex_c, metallic=0.06, roughness=0.16, coat=0.25,
                                   emission=hex_c, emission_strength=0.35)
        ray_mat = make_principled(f"V7PS_Ray_{nm}", hex_c, roughness=0.10, emission=hex_c, emission_strength=2.5, alpha=0.90)
        ray_r = 0.036 * math.sqrt(share / 0.40)
        ray = make_snell_tube(
            f"Snell_{nm}",
            [(-0.08, ly * 0.28, 1.38), (0.28, ly * 0.70, 1.05), (0.65, ly, 0.44 + amp * 0.50)],
            ray_r, ray_mat, cols["30_GLASS_ENERGY"],
        )
        rib = make_curve_ribbon(nm, 0.65, 4.30, ly, 0.18, 0.44, amp, glow_mat, cols["30_GLASS_ENERGY"])
        f0 = 175 + idx * 45
        f1 = f0 + 165
        kf(ray.data, "bevel_factor_end", 1, 0.0)
        kf(ray.data, "bevel_factor_end", f0 - 20, 0.0)
        kf(ray.data, "bevel_factor_end", f0 + 40, 1.0)
        kf(ray.data, "bevel_factor_end", total_frames, 1.0)

        kf(rib, "scale", 1, (1.0, 1.0, 0.002))
        kf(rib, "scale", f0, (1.0, 1.0, 0.002))
        kf(rib, "scale", f1, (1.0, 1.0, 1.0))
        kf(rib, "scale", total_frames, (1.0, 1.0, 1.0))

    # 3/4 侧视角连续环绕运镜（30mm 广视野，左右 M(t) 与 40%/35%/25% 完整入画留白！）
    cam, look = make_single_camera(scene, "Cam_B_Side_v7", 30.0, (-3.6, -16.8, 6.4), (-0.8, 0.0, 1.28), cols)
    for f, cloc, lloc in [
        (1,   (-3.6, -16.8, 6.4), (-1.0, 0.0, 1.28)),
        (210, (-0.4, -16.2, 6.2), ( 0.0, 0.0, 1.22)),
        (450, ( 3.4, -15.8, 6.8), ( 0.8, 0.0, 1.15)),
        (690, ( 5.8, -15.0, 7.6), ( 0.8, 0.0, 1.10)),
    ]:
        kf(cam, "location", f, cloc)
        kf(look, "location", f, lloc)

    check_frames = [(45, "in_rise"), (170, "hit_prism"), (320, "split_snell"), (640, "final_side3q")]
    render_v6_output(scene, scene_name, check_frames, mode, BASE_DIR)


if __name__ == "__main__":
    args = parse_v6_cli(TOTAL_FRAMES)
    build_scene_B_side(args.mode, args.samples, args.frames)

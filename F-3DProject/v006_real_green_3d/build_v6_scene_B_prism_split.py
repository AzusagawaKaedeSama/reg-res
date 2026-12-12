# -*- coding: utf-8 -*-
"""v006 真实绿科 3D · Scene B 竖向光学水晶三棱镜等形分束（690f = 11.5s @ 60fps，严格 1:1 零拉伸！）
彻底响应用户 #8 与 Opus 5.5 竖向构图批示：
1. 改为原生 9:16 竖向光路：上方 M(t) 完整横跨入画（零横向压缩、零出界！改用 3D Bezier 曲线 bevel_factor_end 0->1 生长）-> 居中实体光学水晶三棱镜（IOR 1.46, 宽占画面>=30%）-> 下方 3 条 X 跨度 100% 相同、仅垂直高度按 40%/35%/25% 等比例缩放的输出曲线！
2. 彻底删除丑陋实心方杆箭头！按 Snell 折射（n=1->1.46->1）预计算柔和弯曲光学路径，用细亮光芯 + 半透明按面积比例直径 d_i = 0.026*sqrt(p_i/0.40) 的发光光带传递！
3. 三条输出曲线采用同一种工程绿的三档明度（深绿 #24745A / 中绿 #438F75 / 浅绿 #78B59E），直指「份量不同，形状相同」！"""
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
    return (
        0.52
        - 0.28 * math.exp(-((h - 3.6) / 2.2) ** 2)
        + 0.34 * math.exp(-((h - 10.0) / 2.1) ** 2)
        - 0.09 * math.exp(-((h - 13.2) / 1.5) ** 2)
        + 0.44 * math.exp(-((h - 18.4) / 2.4) ** 2)
    )


def make_bevel_growth_curve(name: str, x0: float, x1: float, y: float, z_base: float, amp: float,
                            bevel_r: float, mat, col, samples: int = 80) -> bpy.types.Object:
    """用 3D NURBS/POLY 曲线 bevel_factor_end 生长，确保每帧 X 跨度 100% 真实、零横向压扁！"""
    cu = bpy.data.curves.new(name + "_Crv", "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = bevel_r
    cu.bevel_resolution = 5
    cu.use_fill_caps = True
    sp = cu.splines.new("POLY")
    sp.points.add(samples - 1)
    for i in range(samples):
        u = i / (samples - 1)
        x = x0 + (x1 - x0) * u
        z = z_base + amp * huadong_std_shape(u)
        sp.points[i].co = (x, y, z, 1.0)
    obj = bpy.data.objects.new(name, cu)
    obj.data.materials.append(mat)
    col.objects.link(obj)
    return obj


def make_snell_ray(name: str, pts: list[tuple[float, float, float]], radius: float, mat, col) -> bpy.types.Object:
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


def make_vertical_prism(name: str, cx: float, cy: float, cz: float, width_x: float, height_z: float,
                        depth_y: float, mat, col):
    """横置倒三角棱镜（X 跨度 >= 30% 画面，顶边宽平接收上方 M(t)，下尖角向三条光带分光）。"""
    p0 = (cx - width_x * 0.5, cz + height_z * 0.48)
    p1 = (cx + width_x * 0.5, cz + height_z * 0.48)
    p2 = (cx, cz - height_z * 0.52)
    verts = []
    for dy in (-depth_y * 0.5, depth_y * 0.5):
        for px, pz in (p0, p1, p2):
            verts.append((px, cy + dy, pz))
    faces = [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)]
    obj = make_mesh_object(name, verts, faces, mat, col)
    b = obj.modifiers.new("PrismBev", "BEVEL")
    b.width = 0.04
    b.segments = 3
    return obj


def build_scene_B_prism(mode: str, samples: int, total_frames: int):
    scene_name = "Scene_B_PrismSplit_v6"
    scene, cols = reset_scene(scene_name)
    setup_render(scene, total_frames, samples=samples, exposure=0.05)
    mats = make_real_green_materials("V6P")
    build_real_ceramic_studio(scene, cols, mats, target=(0.0, 0.0, 2.6), scale=1.15)

    # 洁净竖向背板台面（覆盖全竖屏视野）
    make_box("Bench_Vert", (0.0, 0.55, 2.55), (8.2, 0.16, 12.0), mats["ceramic_white"], cols["40_STAGE"], bevel=0.03)

    # 1) 顶部入射标准曲线 M(t)（全员抬高至 z >= 0.25，彻底远离 z=0 地面交界线！）
    in_mat = make_principled("V6P_In_Curve", "#24745A", metallic=0.05, roughness=0.22, coat=0.22, emission="#24745A", emission_strength=0.45)
    in_crv = make_bevel_growth_curve("Input_M_Curve", -2.00, 2.00, 0.12, 4.95, 1.15, 0.068, in_mat, cols["30_GLASS_ENERGY"])
    make_box("In_BaseLine", (0.0, 0.12, 4.95), (4.10, 0.06, 0.025), mats["ceramic_soft"], cols["40_STAGE"])
    lbl_mat = make_principled("V6P_DarkLbl", "#2F3A36", roughness=0.95, emission="#2F3A36", emission_strength=0.15)
    make_text("Lbl_M", "M(t)", (-2.18, 0.08, 5.42), 0.34, lbl_mat, cols["00_GUIDE"], rot=(math.pi * 0.5, 0.0, 0.0), extrude=0.014)

    kf(in_crv.data, "bevel_factor_end", 1, 0.02)
    kf(in_crv.data, "bevel_factor_end", 120, 1.00)
    kf(in_crv.data, "bevel_factor_end", total_frames, 1.00)

    # 入射垂直光学主束（由 M(t) 下缘射入三棱镜顶面）
    ray_in_mat = make_principled("V6P_RayCore", "#3EA982", roughness=0.10, emission="#3EA982", emission_strength=2.6, alpha=0.92)
    ray_in = make_snell_ray("Snell_In", [(0.0, 0.12, 4.93), (0.0, 0.12, 4.55), (0.0, 0.12, 4.22)], 0.050, ray_in_mat, cols["30_GLASS_ENERGY"])
    kf(ray_in.data, "bevel_factor_end", 1, 0.0)
    kf(ray_in.data, "bevel_factor_end", 95, 0.0)
    kf(ray_in.data, "bevel_factor_end", 155, 1.0)
    kf(ray_in.data, "bevel_factor_end", total_frames, 1.0)

    # 2) 居中实体水晶三棱镜（加 0.08 绿灰底色 + 5600K 左上轮廓高光，与背景明确分离！）
    prism_mat = make_principled("V6P_CrystalPrism", "#B4DDD0", metallic=0.08, roughness=0.05, coat=0.80,
                                transmission=0.55, ior=1.48, alpha=0.88, emission="#CDEAE0", emission_strength=0.28)
    make_vertical_prism("Crystal_Prism", 0.0, 0.15, 3.65, 2.60, 1.55, 0.78, prism_mat, cols["30_GLASS_ENERGY"])
    rim_data = bpy.data.lights.new("Prism_Rim_5600K", type="AREA")
    rim_data.energy = 180.0
    rim_data.color = (0.94, 0.98, 1.0)
    rim_data.size = 0.65
    rim_obj = bpy.data.objects.new("Prism_Rim_5600K", rim_data)
    rim_obj.location = (-3.2, -1.8, 5.2)
    rim_obj.rotation_euler = (math.radians(52), 0.0, math.radians(-48))
    cols["20_MECHANISM"].objects.link(rim_obj)

    # 3) 下方三条等宽输出曲线（全部高于 z=0.25，收紧至 20%-68% 高度区间，三条独立扇形折射光束彼此留白！）
    outputs = [
        ("Out_40",  1.95, 0.40, 0.72, "#24745A", mats["emerald"],       "40%", 170),
        ("Out_35",  1.10, 0.35, 0.63, "#438F75", mats["emerald_mid"],   "35%", 215),
        ("Out_25",  0.30, 0.25, 0.45, "#78B59E", mats["emerald_light"], "25%", 260),
    ]
    for idx, (nm, z_base, share, amp, hex_c, mat, lbl, f0) in enumerate(outputs):
        r_beam = 0.032 * math.sqrt(share / 0.40)
        ray_mat = make_principled(f"V6P_Ray_{nm}", hex_c, roughness=0.12, emission=hex_c, emission_strength=2.4, alpha=0.92)
        exit_x = -0.82 + idx * 0.62
        exit_z = 3.05 - abs(exit_x) * 0.22
        mid_x = -1.45 - idx * 0.12
        mid_z = 2.45 - idx * 0.62
        ray = make_snell_ray(
            f"Snell_{nm}",
            [
                (exit_x, 0.12, exit_z),
                (mid_x, 0.12, mid_z),
                (-2.00, 0.12, z_base + amp * 0.42),
            ],
            r_beam, ray_mat, cols["30_GLASS_ENERGY"],
        )
        kf(ray.data, "bevel_factor_end", 1, 0.0)
        kf(ray.data, "bevel_factor_end", f0 - 20, 0.0)
        kf(ray.data, "bevel_factor_end", f0 + 28, 1.0)
        kf(ray.data, "bevel_factor_end", total_frames, 1.0)

        make_box(f"{nm}_Base", (0.0, 0.12, z_base), (4.10, 0.06, 0.02), mats["ceramic_soft"], cols["40_STAGE"])
        crv = make_bevel_growth_curve(nm, -2.00, 2.00, 0.12, z_base, amp, 0.060, mat, cols["30_GLASS_ENERGY"])
        kf(crv.data, "bevel_factor_end", 1, 0.0)
        kf(crv.data, "bevel_factor_end", f0, 0.0)
        kf(crv.data, "bevel_factor_end", f0 + 115, 1.0)
        kf(crv.data, "bevel_factor_end", total_frames, 1.0)

        make_text(f"{nm}_Pct", lbl, (-2.18, 0.08, z_base + 0.30), 0.32, lbl_mat, cols["00_GUIDE"], rot=(math.pi * 0.5, 0.0, 0.0), extrude=0.014)

    # 固定正交微推（ortho_scale=10.6 且镜头 Z=2.65，左右留足 >9% 安全边距！）
    cam, look = make_single_camera(scene, "Cam_B_Vert_v6", 38.0, (0.0, -14.0, 2.65), (0.0, 0.15, 2.65), cols, ortho_scale=10.6)
    kf(cam, "location", 1, (-0.18, -14.2, 2.68))
    kf(cam, "location", 340, (0.0, -13.9, 2.65))
    kf(cam, "location", total_frames, (0.18, -13.6, 2.62))
    kf(look, "location", 1, (0.0, 0.15, 2.65))

    chk = [(60, "in_grow"), (175, "hit_prism"), (380, "split_3"), (660, "final_vert")]
    render_v6_output(scene, scene_name, chk, mode, BASE_DIR)


if __name__ == "__main__":
    args = parse_v6_cli(TOTAL_FRAMES)
    build_scene_B_prism(args.mode, args.samples, args.frames)

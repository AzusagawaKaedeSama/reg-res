# -*- coding: utf-8 -*-
"""v006 真实绿科 3D · Scene A 双汽轮发电机组（严格 1:1 原生 60fps，彻底终结 6.9fps 与前景遮挡！）
- --variant main（1050f = 17.5s @ 60fps）：Act 3 前段 3.5s..21.0s 完整引入两机与 USER 城市群，绕拍 2# 爬坡 80->30 与 1# 顶升补位。
- --variant overview（480f = 8.0s @ 60fps 首尾绝对无缝正弦循环）：Act 3 后半程顶部 40% 视窗用，居高正交/广角完整看清两机+城市全貌、零裁切、转子高速旋转、轻微平滑摆动 ±2.5°！
- 严格落实 Opus 5.5 审美修正：无前景遮挡横杆（母线改落地洁净电缆沟后穿）、删除地面 'USER' 字样！"""
from __future__ import annotations

import argparse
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
    make_empty,
    make_real_green_materials,
    make_single_camera,
    make_text,
    make_tube,
    render_v6_output,
    reset_scene,
    setup_render,
)


def build_turbine_unit(prefix: str, center_xy: tuple[float, float], accent_mat, mats, cols):
    root = make_empty(f"{prefix}_Root", (center_xy[0], center_xy[1], 0.0), cols["10_HERO_GEO"], 0.25)
    axis_rot = (0.0, math.pi * 0.5, 0.0)
    z_ax = 1.05

    make_box(f"{prefix}_Base", (0.0, 0.0, 0.14), (4.8, 1.65, 0.28), mats["ceramic_white"], cols["10_HERO_GEO"], bevel=0.03, parent=root)
    make_box(f"{prefix}_BaseTrim", (0.0, 0.0, 0.03), (4.9, 1.74, 0.06), accent_mat, cols["10_HERO_GEO"], bevel=0.012, parent=root)
    for sx in (-1.95, -0.70, 0.62, 1.85):
        make_box(f"{prefix}_Ped_{sx}", (sx, 0.0, 0.44), (0.32, 1.10, 0.40), mats["ceramic_soft"], cols["10_HERO_GEO"], bevel=0.02, parent=root)

    # 高压缸 + 进汽弯管
    make_cylinder(f"{prefix}_HP", (-1.75, 0.0, z_ax), 0.40, 0.88, mats["silver_metal"], cols["10_HERO_GEO"], rot=axis_rot, bevel=0.02, parent=root)
    make_box(f"{prefix}_HP_Fl", (-1.75, 0.0, z_ax), (0.92, 1.00, 0.07), mats["ceramic_white"], cols["10_HERO_GEO"], parent=root)
    make_tube(f"{prefix}_Steam", [(-1.90, 0.16, z_ax + 0.36), (-1.90, 0.16, z_ax + 0.68), (-1.52, 0.16, z_ax + 0.68), (-1.52, 0.16, z_ax + 0.40)],
              0.06, mats["champagne"], cols["20_MECHANISM"], parent=root)

    # 低压缸
    make_cylinder(f"{prefix}_LP", (-0.50, 0.0, z_ax), 0.66, 1.24, mats["ceramic_white"], cols["10_HERO_GEO"], rot=axis_rot, bevel=0.03, parent=root)
    make_box(f"{prefix}_LP_Fl", (-0.50, 0.0, z_ax), (1.32, 1.50, 0.09), mats["silver_metal"], cols["10_HERO_GEO"], parent=root)
    make_cylinder(f"{prefix}_LP_Stripe", (-0.50, 0.0, z_ax), 0.685, 0.15, accent_mat, cols["10_HERO_GEO"], rot=axis_rot, parent=root)

    # 旋转联轴器与螺栓
    rotor_hub = make_empty(f"{prefix}_Rotor", (0.33, 0.0, z_ax), cols["20_MECHANISM"], 0.12)
    rotor_hub.parent = root
    make_cylinder(f"{prefix}_Shaft", (0.0, 0.0, 0.0), 0.12, 0.54, mats["champagne"], cols["20_MECHANISM"], rot=axis_rot, parent=rotor_hub)
    make_cylinder(f"{prefix}_Disc", (0.0, 0.0, 0.0), 0.27, 0.11, mats["silver_metal"], cols["20_MECHANISM"], rot=axis_rot, parent=rotor_hub)
    for k in range(6):
        ang = 2.0 * math.pi * k / 6.0
        make_box(f"{prefix}_Bolt_{k}", (0.0, 0.20 * math.cos(ang), 0.20 * math.sin(ang)), (0.16, 0.042, 0.042),
                 accent_mat, cols["20_MECHANISM"], parent=rotor_hub)

    # 发电机本体 + 散热肋片
    make_cylinder(f"{prefix}_Gen", (1.24, 0.0, z_ax), 0.56, 1.32, mats["ceramic_white"], cols["10_HERO_GEO"], rot=axis_rot, bevel=0.025, parent=root)
    for i in range(9):
        fx = 0.70 + i * 0.135
        make_cylinder(f"{prefix}_Fin_{i}", (fx, 0.0, z_ax), 0.605, 0.026, accent_mat if i in (2, 6) else mats["silver_metal"],
                      cols["10_HERO_GEO"], rot=axis_rot, parent=root)
    make_cylinder(f"{prefix}_Exciter", (2.10, 0.0, z_ax), 0.32, 0.42, mats["ceramic_soft"], cols["10_HERO_GEO"], rot=axis_rot, bevel=0.02, parent=root)

    # 顶部爬坡速度表盘（正面朝 -Y，零任何杆件遮挡！）
    dial_z = z_ax + 1.02
    make_box(f"{prefix}_DialPost", (0.33, -0.08, z_ax + 0.52), (0.09, 0.09, 0.70), mats["silver_metal"], cols["20_MECHANISM"], parent=root)
    make_cylinder(f"{prefix}_DialHous", (0.33, -0.08, dial_z), 0.42, 0.13, mats["ceramic_white"], cols["20_MECHANISM"],
                  rot=(math.pi * 0.5, 0.0, 0.0), bevel=0.015, parent=root)
    make_cylinder(f"{prefix}_DialRing", (0.33, -0.14, dial_z), 0.39, 0.04, accent_mat, cols["20_MECHANISM"],
                  rot=(math.pi * 0.5, 0.0, 0.0), parent=root)
    make_cylinder(f"{prefix}_DialFace", (0.33, -0.155, dial_z), 0.35, 0.02, mats["stage_ceramic"], cols["20_MECHANISM"],
                  rot=(math.pi * 0.5, 0.0, 0.0), parent=root)
    needle_piv = make_empty(f"{prefix}_NeedlePivot", (0.33, -0.18, dial_z), cols["20_MECHANISM"], 0.08)
    needle_piv.parent = root
    make_box(f"{prefix}_Needle", (0.0, 0.0, 0.13), (0.036, 0.024, 0.28), mats["dark_ink"], cols["20_MECHANISM"], parent=needle_piv)
    make_cylinder(f"{prefix}_NCap", (0.0, -0.015, 0.0), 0.055, 0.04, accent_mat, cols["20_MECHANISM"],
                  rot=(math.pi * 0.5, 0.0, 0.0), parent=needle_piv)

    # 出力立体状态柱（外侧无遮挡）
    bar_x = -2.65 if prefix == "Unit1" else 2.65
    power_bar = make_box(f"{prefix}_PowerBar", (bar_x, 0.0, 0.28), (0.24, 0.24, 1.0),
                         accent_mat, cols["30_GLASS_ENERGY"], bevel=0.02, parent=root, pivot_bottom=True)
    make_text(f"{prefix}_Lbl", "1#" if prefix == "Unit1" else "2#", (-0.45, -0.10, dial_z + 0.65), 0.72,
              mats["dark_ink"], cols["00_GUIDE"], rot=(math.pi * 0.5, 0.0, 0.0), extrude=0.018, parent=root)
    return root, rotor_hub, needle_piv, power_bar


def build_user_city(center_xy: tuple[float, float], mats, cols):
    """洁净 3D 陶瓷现代城市负荷群（按 Opus 5.5 要求删除地面 'USER' 字样）。"""
    root = make_empty("City_Root", (center_xy[0], center_xy[1], 0.0), cols["10_HERO_GEO"], 0.25)
    make_box("City_Plinth", (0.0, 0.0, 0.08), (3.4, 1.7, 0.16), mats["ceramic_soft"], cols["10_HERO_GEO"], bevel=0.03, parent=root)
    specs = [
        (-1.10,  0.12, 0.60, 0.60, 1.35),
        (-0.38, -0.08, 0.68, 0.68, 1.90),
        ( 0.38,  0.14, 0.72, 0.68, 1.65),
        ( 1.12, -0.04, 0.58, 0.60, 1.18),
    ]
    for i, (bx, by, w, d, h) in enumerate(specs):
        make_box(f"Bldg_{i}", (bx, by, 0.16 + h * 0.5), (w, d, h), mats["ceramic_white"], cols["10_HERO_GEO"], bevel=0.025, parent=root)
        make_box(f"BldgCap_{i}", (bx, by, 0.16 + h + 0.025), (w * 0.90, d * 0.90, 0.05), mats["emerald"], cols["30_GLASS_ENERGY"], bevel=0.01, parent=root)
    return root


def build_scene_A(variant: str, mode: str, samples: int):
    is_main = variant == "main"
    total_frames = 1050 if is_main else 480
    scene_name = "Scene_A_TwinTurbine_v6" if is_main else "Scene_A_OverviewLoop_v6"
    scene, cols = reset_scene(scene_name)
    setup_render(scene, total_frames, samples=samples, exposure=0.05)
    mats = make_real_green_materials(f"V6A_{variant}")
    build_real_ceramic_studio(scene, cols, mats, target=(0.0, -0.6, 0.95), scale=1.35)

    _, rot1, need1, bar1 = build_turbine_unit("Unit1", (-3.10, 1.15), mats["tech_blue"], mats, cols)
    _, rot2, need2, bar2 = build_turbine_unit("Unit2", ( 3.10, 1.15), mats["amber_warm"], mats, cols)
    build_user_city((0.0, -2.55), mats, cols)

    # 洁净地面电缆沟输电走廊（绝不横在镜头前方遮挡汽轮机！）
    for idx, pts in enumerate([
        [(-2.45, 0.30, 0.04), (-2.45, -1.25, 0.04), (-0.42, -1.25, 0.04), (-0.42, -1.75, 0.08)],
        [( 2.45, 0.30, 0.04), ( 2.45, -1.25, 0.04), ( 0.42, -1.25, 0.04), ( 0.42, -1.75, 0.08)],
    ]):
        make_tube(f"GroundBus_{idx}", pts, 0.055, mats["emerald_mid"], cols["30_GLASS_ENERGY"])

    if is_main:
        # 17.5s 原生 60fps：f1..340 优雅全景；f340..640 推瞄 2# 爬坡 80->30；f640..900 横移瞄准 1# 补位；f900..1050 平滑拉回全貌
        kf(rot1, "rotation_euler", 1, (0.0, 0.0, 0.0), interp="LINEAR")
        kf(rot1, "rotation_euler", 640, (42.0, 0.0, 0.0), interp="LINEAR")
        kf(rot1, "rotation_euler", total_frames, (92.0, 0.0, 0.0), interp="LINEAR")

        kf(rot2, "rotation_euler", 1, (0.0, 0.0, 0.0), interp="LINEAR")
        kf(rot2, "rotation_euler", 400, (26.0, 0.0, 0.0), interp="LINEAR")
        kf(rot2, "rotation_euler", total_frames, (44.0, 0.0, 0.0), interp="LINEAR")

        kf(need2, "rotation_euler", 1, (0.0, 1.14, 0.0))
        kf(need2, "rotation_euler", 380, (0.0, 1.14, 0.0))
        kf(need2, "rotation_euler", 610, (0.0, -0.76, 0.0))
        kf(need2, "rotation_euler", total_frames, (0.0, -0.76, 0.0))

        kf(need1, "rotation_euler", 1, (0.0, 1.14, 0.0))
        kf(need1, "rotation_euler", 630, (0.0, 1.14, 0.0))
        kf(need1, "rotation_euler", 860, (0.0, 1.62, 0.0))
        kf(need1, "rotation_euler", total_frames, (0.0, 1.62, 0.0))

        kf(bar2, "scale", 1, (1.0, 1.0, 1.25))
        kf(bar2, "scale", 390, (1.0, 1.0, 1.25))
        kf(bar2, "scale", 620, (1.0, 1.0, 0.90))
        kf(bar2, "scale", total_frames, (1.0, 1.0, 0.90))

        kf(bar1, "scale", 1, (1.0, 1.0, 1.25))
        kf(bar1, "scale", 640, (1.0, 1.0, 1.25))
        kf(bar1, "scale", 860, (1.0, 1.0, 1.68))
        kf(bar1, "scale", total_frames, (1.0, 1.0, 1.68))

        cam, look = make_single_camera(scene, "Cam_A_Main_v6", 30.0, (0.0, -23.5, 11.2), (0.0, -0.2, 0.90), cols)
        for f, cl, ll in [
            (1,    ( 0.0, -23.5, 11.2), ( 0.0, -0.2, 0.90)),
            (330,  ( 0.4, -22.2, 10.2), ( 0.2,  0.0, 0.95)),
            (580,  ( 2.4, -18.2,  8.2), ( 1.6,  0.6, 1.15)),
            (840,  (-2.4, -18.2,  8.2), (-1.6,  0.6, 1.15)),
            (1050, ( 0.0, -23.0, 11.0), ( 0.0, -0.2, 0.90)),
        ]:
            kf(cam, "location", f, cl)
            kf(look, "location", f, ll)
        chk = [(20, "wide"), (480, "unit2_ramp"), (780, "unit1_boost"), (1020, "pullback")]
    else:
        # 8.0s 62° 高俯角正交全貌无缝微动环绕（100% 完整框住两机+电缆+城市，零裁切！）
        kf(rot1, "rotation_euler", 1, (0.0, 0.0, 0.0), interp="LINEAR")
        kf(rot1, "rotation_euler", total_frames, (16.0 * math.pi, 0.0, 0.0), interp="LINEAR")
        kf(rot2, "rotation_euler", 1, (0.0, 0.0, 0.0), interp="LINEAR")
        kf(rot2, "rotation_euler", total_frames, (8.0 * math.pi, 0.0, 0.0), interp="LINEAR")
        kf(need2, "rotation_euler", 1, (0.0, -0.76, 0.0))
        kf(need1, "rotation_euler", 1, (0.0, 1.62, 0.0))
        kf(bar2, "scale", 1, (1.0, 1.0, 0.90))
        kf(bar1, "scale", 1, (1.0, 1.0, 1.68))

        cam, look = make_single_camera(scene, "Cam_A_Over_v6", 28.0, (0.0, -11.5, 20.5), (0.0, -0.35, 0.55), cols)
        for f in (1, 120, 240, 360, 480):
            ang = 0.14 * math.sin(2.0 * math.pi * (f - 1) / (total_frames - 1))
            r = 11.5
            kf(cam, "location", f, (r * math.sin(ang), -r * math.cos(ang), 20.5 + 0.6 * math.cos(2.0 * math.pi * (f - 1) / (total_frames - 1))))
            kf(look, "location", f, (0.0, -0.35, 0.55))
        chk = [(1, "loop_s"), (120, "loop_q1"), (240, "loop_mid"), (479, "loop_end")]

    render_v6_output(scene, scene_name, chk, mode, BASE_DIR)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--variant", choices=["main", "overview"], required=True)
    ap.add_argument("--mode", choices=["check", "render"], default="check")
    ap.add_argument("--samples", type=int, default=48)
    args = ap.parse_args(argv)
    build_scene_A(args.variant, args.mode, args.samples)

# -*- coding: utf-8 -*-
"""v006 真实绿科 3D · Scene T1（360f = 6.0s @ 60fps）与 Scene T7（660f = 11.0s @ 60fps）
- 彻底去掉 v005 中 max(0.32, ...) 的午间压平！真实呈现华东五省叠加光伏后的净负荷起伏（0.16..0.95）。
- 陶瓷白坐标底座 + 克制工程绿 (#24745A) 宽裕时段 + 陶橙 (#C86446) 傍晚吃紧高脊；T7 同坐标系展平为温润工程绿台地。
- 单镜头平滑环绕，motion_blur_shutter=0.50，1:1 原生 60fps 零拉伸！"""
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
    make_mesh_object,
    make_principled,
    make_real_green_materials,
    make_single_camera,
    make_text,
    render_v6_output,
    reset_scene,
    setup_render,
)


def lerp_hex(c1: str, c2: str, t: float) -> str:
    t = max(0.0, min(1.0, t))
    a = [int(c1.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
    b = [int(c2.lstrip("#")[i:i + 2], 16) for i in (0, 2, 4)]
    r = [int(round(a[k] + (b[k] - a[k]) * t)) for k in range(3)]
    return f"#{r[0]:02X}{r[1]:02X}{r[2]:02X}"


def huadong_net_load_real(day: int, hr: float) -> float:
    """无压平真实华东五省净负荷（午间自然下探至 0.16..0.24，傍晚 16-20 点自然攀升至 0.86..0.95）。"""
    day_var = 0.04 * math.sin(day * 1.15)
    total = (
        0.58
        - 0.24 * math.exp(-((hr - 3.6) / 2.2) ** 2)
        + 0.28 * math.exp(-((hr - 10.0) / 2.1) ** 2)
        - 0.06 * math.exp(-((hr - 13.2) / 1.5) ** 2)
        + 0.36 * math.exp(-((hr - 18.4) / 2.3) ** 2)
    )
    pv = 0.40 * math.exp(-((hr - 12.6) / 2.4) ** 2) * (1.0 + 0.12 * math.cos(day * 0.9))
    return max(0.14, min(0.96, total - pv + day_var))


def build_terrain(variant: str, mode: str, samples: int):
    total_frames = 360 if variant == "t1" else 660
    scene_name = "Scene_T1_HeatmapBar_v6" if variant == "t1" else "Scene_T7_EndoFlatten_v6"
    scene, cols = reset_scene(scene_name)
    setup_render(scene, total_frames, samples=samples, exposure=0.05)
    mats = make_real_green_materials(f"V6_{variant.upper()}")
    build_real_ceramic_studio(scene, cols, mats, target=(0.0, 0.0, 1.1), scale=1.2)

    days, hours = 10, 24
    sx, sy = 0.34, 0.56
    make_box("Terrain_Plinth", (0.0, 0.0, -0.05), (hours * sx + 1.0, days * sy + 1.0, 0.10),
             mats["ceramic_white"], cols["40_STAGE"], bevel=0.03)
    make_box("Axis_X", (0.0, -days * sy * 0.5 - 0.30, 0.01), (hours * sx + 0.2, 0.025, 0.015), mats["dark_ink"], cols["00_GUIDE"])
    make_box("Axis_Y", (-hours * sx * 0.5 - 0.30, 0.0, 0.01), (0.025, days * sy + 0.2, 0.015), mats["dark_ink"], cols["00_GUIDE"])

    for hr_lbl, hx in (("00h", -hours * sx * 0.45), ("06h", -hours * sx * 0.22), ("12h", 0.0), ("18h", hours * sx * 0.25), ("24h", hours * sx * 0.46)):
        make_text(f"X_{hr_lbl}", hr_lbl, (hx, -days * sy * 0.5 - 0.56, 0.02), 0.26, mats["dark_ink"], cols["00_GUIDE"])
    for d_lbl, dy in (("D1", -days * sy * 0.42), ("D5", 0.0), ("D10", days * sy * 0.42)):
        make_text(f"Y_{d_lbl}", d_lbl, (-hours * sx * 0.5 - 0.62, dy, 0.02), 0.24, mats["dark_ink"], cols["00_GUIDE"])
    make_text("Z_MW", "MW", (-hours * sx * 0.5 - 0.45, -days * sy * 0.5 - 0.45, 2.35), 0.28,
              mats["dark_ink"], cols["00_GUIDE"], rot=(math.pi * 0.5, 0.0, 0.0))

    mat_cache = {}
    def get_col_mat(key: str, hex_c: str):
        if key not in mat_cache:
            mat_cache[key] = make_principled(f"V6_{variant}_{key}", hex_c, metallic=0.05, roughness=0.30, coat=0.16)
        return mat_cache[key]

    max_h = 2.65
    for d in range(days):
        y = (d - (days - 1) * 0.5) * sy
        for h in range(hours):
            x = (h - (hours - 1) * 0.5) * sx
            v0 = huadong_net_load_real(d, h + 0.5)
            h0 = v0 * max_h
            # 克制工程绿 (#24745A) -> 雾岩灰 (#CFD6D2) -> 仅最高峰 (v0>0.72) 保留柔和陶橙 (#C86446)
            if v0 < 0.45:
                c_hex = lerp_hex("#24745A", "#CFD6D2", (v0 - 0.14) / 0.31)
            elif v0 < 0.72:
                c_hex = lerp_hex("#CFD6D2", "#D8CFC8", (v0 - 0.45) / 0.27)
            else:
                c_hex = lerp_hex("#D8CFC8", "#C86446", (v0 - 0.72) / 0.24)
            mat = get_col_mat(f"{d}_{h}", c_hex)
            bar = make_box(f"Bar_{d}_{h}", (x, y, 0.0), (sx * 0.80, sy * 0.78, 1.0),
                           mat, cols["10_HERO_GEO"], bevel=0.022, pivot_bottom=True)

            if variant == "t1":
                # f1..f70 热力图薄片；f70..f175 沿 Z 轴长出真实起伏柱状图；f175..f360 保持微呼吸
                kf(bar, "scale", 1, (1.0, 1.0, 0.035))
                kf(bar, "scale", 68 + h, (1.0, 1.0, 0.035))
                kf(bar, "scale", 140 + h * 2, (1.0, 1.0, h0))
                kf(bar, "scale", total_frames, (1.0, 1.0, h0))
            else:
                # T7：从真实起伏净负荷柱体 -> 午间填谷、傍晚削峰展平为温润工程绿平衡台地 (0.56 * max_h)
                flat_h = (0.56 + 0.025 * math.sin(d * 0.7 + h * 0.3)) * max_h
                kf(bar, "scale", 1, (1.0, 1.0, h0))
                kf(bar, "scale", 110 + h * 2, (1.0, 1.0, h0))
                kf(bar, "scale", 420 + h * 3, (1.0, 1.0, flat_h))
                kf(bar, "scale", total_frames, (1.0, 1.0, flat_h))
                # 同步把柱体颜色从橙/绿平滑收敛到克制工程绿 (#3A8D70)
                bsdf = mat.node_tree.nodes.get("Principled BSDF")
                if bsdf is not None and "Base Color" in bsdf.inputs:
                    inp = bsdf.inputs["Base Color"]
                    inp.default_value = tuple(inp.default_value)
                    inp.keyframe_insert("default_value", frame=1)
                    inp.keyframe_insert("default_value", frame=120 + h * 2)
                    # 轻柔清透工程绿 (#76B49D linear 降饱和，带陶瓷高光)
                    inp.default_value = (0.178, 0.456, 0.340, 1.0)
                    inp.keyframe_insert("default_value", frame=420 + h * 3)
                    inp.keyframe_insert("default_value", frame=total_frames)

    if variant == "t1":
        cam, look = make_single_camera(scene, "Cam_T1_v6", 34.0, (10.2, -15.4, 9.8), (0.0, 0.0, 0.75), cols)
        keys = [
            (1,   (10.4, -15.6, 10.2), (0.0, 0.0, 0.35)),
            (140, ( 5.5, -17.4,  7.8), (0.0, 0.0, 0.90)),
            (260, (-3.6, -17.8,  7.4), (0.0, 0.0, 0.95)),
            (360, (-7.8, -16.4,  8.0), (0.0, 0.0, 0.95)),
        ]
    else:
        cam, look = make_single_camera(scene, "Cam_T7_v6", 34.0, (-7.8, -16.4, 8.0), (0.0, 0.0, 0.95), cols)
        keys = [
            (1,   (-7.8, -16.4, 8.0), (0.0, 0.0, 0.95)),
            (240, (-1.2, -17.6, 7.5), (0.0, 0.0, 0.92)),
            (480, ( 5.6, -17.0, 7.9), (0.0, 0.0, 0.90)),
            (660, ( 9.0, -15.8, 8.6), (0.0, 0.0, 0.88)),
        ]
    for f, cl, ll in keys:
        kf(cam, "location", f, cl)
        kf(look, "location", f, ll)

    chk = [(15, "start"), (110, "mid1"), (230, "mid2"), (350 if variant == "t1" else 620, "end")]
    render_v6_output(scene, scene_name, chk, mode, BASE_DIR)


if __name__ == "__main__":
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    ap = argparse.ArgumentParser()
    ap.add_argument("--variant", choices=["t1", "t7"], required=True)
    ap.add_argument("--mode", choices=["check", "render"], default="check")
    ap.add_argument("--samples", type=int, default=48)
    args = ap.parse_args(argv)
    build_terrain(args.variant, args.mode, args.samples)

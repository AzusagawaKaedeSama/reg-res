# -*- coding: utf-8 -*-
"""v006 真实绿科 3D · Scene B2 标准集装箱（390f = 6.5s @ 60fps，严格 1:1 原生 60fps）
- 真实电力/航运工业配色：陶瓷白、电网钢蓝、克制工程绿、工厂紫靛，单镜头弹性生长 + 零穿模垂直抽出替换！"""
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
    make_empty,
    make_real_green_materials,
    make_single_camera,
    make_text,
    parse_v6_cli,
    render_v6_output,
    reset_scene,
    setup_render,
)

TOTAL_FRAMES = 390


def make_container(name: str, loc, body_mat, mats, cols):
    cw, cd, ch = 1.92, 0.92, 0.92
    root = make_empty(name + "_Root", loc, cols["10_HERO_GEO"], 0.15)
    make_box(name + "_Body", (0.0, 0.0, 0.0), (cw, cd, ch), body_mat, cols["10_HERO_GEO"], bevel=0.025, parent=root, pivot_bottom=True)
    for i in range(7):
        rx = -cw * 0.40 + i * (cw * 0.80 / 6.0)
        make_box(f"{name}_Rib_{i}", (rx, -cd * 0.5 - 0.012, ch * 0.5), (0.065, 0.024, ch * 0.84),
                 mats["ceramic_white"], cols["10_HERO_GEO"], bevel=0.008, parent=root)
    for sx in (-cw * 0.48, cw * 0.48):
        for sy in (-cd * 0.47, cd * 0.47):
            for sz in (0.04, ch - 0.04):
                make_box(f"{name}_C_{sx:.1f}_{sy:.1f}_{sz:.1f}", (sx, sy, sz), (0.09, 0.09, 0.08),
                         mats["champagne"], cols["20_MECHANISM"], parent=root)
    return root


def build_scene_B2(mode: str, samples: int, total_frames: int):
    scene_name = "Scene_B2_Containers_v6"
    scene, cols = reset_scene(scene_name)
    setup_render(scene, total_frames, samples=samples, exposure=0.05)
    mats = make_real_green_materials("V6B2")
    build_real_ceramic_studio(scene, cols, mats, target=(0.0, 0.0, 1.15), scale=1.15)

    make_box("Yard_Pad", (0.0, 0.0, 0.06), (7.6, 3.6, 0.12), mats["ceramic_soft"], cols["40_STAGE"], bevel=0.03)

    dx, dy, dz = 2.08, 1.08, 0.925
    slots = [
        ("C_00_0", (-dx, -dy * 0.5, 0.12), mats["emerald_mid"], 14),
        ("C_01_0", ( 0.0, -dy * 0.5, 0.12), mats["emerald"],   28),
        ("C_02_0", ( dx, -dy * 0.5, 0.12), mats["emerald_light"], 42),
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
        kf(c, "scale", f0 + 18, (1.06, 1.06, 1.06))
        kf(c, "scale", f0 + 28, (1.0, 1.0, 1.0))
        kf(c, "scale", total_frames, (1.0, 1.0, 1.0))

    # 目标槽位：先落旧灰箱 -> 垂直高举退出 -> 全新工程绿顶替箱垂直精准落锁！
    out_box = make_container("Swap_Out", (0.0, -dy * 0.5, 0.12 + dz), mats["dark_ink"], mats, cols)
    kf(out_box, "scale", 1, (0.001, 0.001, 0.001))
    kf(out_box, "scale", 104, (0.001, 0.001, 0.001))
    kf(out_box, "scale", 122, (1.06, 1.06, 1.06))
    kf(out_box, "scale", 132, (1.0, 1.0, 1.0))
    kf(out_box, "location", 1, (0.0, -dy * 0.5, 0.12 + dz))
    kf(out_box, "location", 185, (0.0, -dy * 0.5, 0.12 + dz))
    kf(out_box, "location", 240, (0.0, -dy * 0.5, 3.65))
    kf(out_box, "location", 278, (0.0, -dy * 0.5, 6.20))
    kf(out_box, "scale", 278, (1.0, 1.0, 1.0))
    kf(out_box, "scale", 290, (0.001, 0.001, 0.001))

    in_box = make_container("Swap_In", (0.0, -dy * 0.5, 6.20), mats["emerald"], mats, cols)
    kf(in_box, "scale", 1, (0.001, 0.001, 0.001))
    kf(in_box, "scale", 248, (0.001, 0.001, 0.001))
    kf(in_box, "scale", 258, (1.0, 1.0, 1.0))
    kf(in_box, "location", 248, (0.0, -dy * 0.5, 6.20))
    kf(in_box, "location", 285, (0.0, -dy * 0.5, 2.35))
    kf(in_box, "location", 322, (0.0, -dy * 0.5, 0.12 + dz))
    kf(in_box, "location", total_frames, (0.0, -dy * 0.5, 0.12 + dz))

    cam, look = make_single_camera(scene, "Cam_B2_v6", 38.0, (5.8, -13.6, 5.2), (0.0, 0.0, 1.05), cols)
    for f, cl, ll in [
        (1,   ( 5.8, -13.6, 5.2), (0.0, 0.0, 1.05)),
        (180, ( 1.8, -14.2, 5.0), (0.0, 0.0, 1.15)),
        (390, (-5.0, -13.8, 5.4), (0.0, 0.0, 1.12)),
    ]:
        kf(cam, "location", f, cl)
        kf(look, "location", f, ll)

    chk = [(60, "grow"), (215, "lift_out"), (310, "drop_in"), (375, "locked")]
    render_v6_output(scene, scene_name, chk, mode, BASE_DIR)


if __name__ == "__main__":
    args = parse_v6_cli(TOTAL_FRAMES)
    build_scene_B2(args.mode, args.samples, args.frames)

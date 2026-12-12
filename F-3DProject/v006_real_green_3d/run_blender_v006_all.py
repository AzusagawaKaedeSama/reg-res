# -*- coding: utf-8 -*-
"""v006 全部 6 套真 60fps 真实绿科 Blender 4.1.1 EEVEE 场景总控脚本：
- --mode check：先跑 6×4=24 张快速核验帧并拼合 `v006_六套真实绿科3D检查总表.jpg`（供肉眼 + AGY Opus 5.5 审美观控）
- --mode render：全帧 1:1 原生 60fps 渲染 -> 复制进 mh_v007/assets/media/ -> 抽取 JPEG 帧写入 frame_counts.json & frame_fps.json！"""
import json, pathlib, shutil, subprocess, sys, time
from PIL import Image, ImageDraw

NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)
BLENDER = r"D:\Blender\blender.exe"
V6_DIR = pathlib.Path(r"D:\2-视频制作\261029-实验室成果宣传\F-3DProject\v006_real_green_3d")
MH_MEDIA = pathlib.Path(r"D:\2-视频制作\261029-实验室成果宣传\C-MidwayMaterials\mh_v007\assets\media")
FRAMES_ROOT = pathlib.Path(r"E:\AgentData\Work\lab-promo-v4\v0007_video_frames")
FFMPEG = shutil.which("ffmpeg")
FFPROBE = shutil.which("ffprobe")

JOBS = [
    ("build_v6_scene_T1_T7_terrain.py", "Scene_T1_HeatmapBar_v6",  ["--variant", "t1"]),
    ("build_v6_scene_A_turbines.py",    "Scene_A_TwinTurbine_v6",  ["--variant", "main"]),
    ("build_v6_scene_A_turbines.py",    "Scene_A_OverviewLoop_v6", ["--variant", "overview"]),
    ("build_v6_scene_B_prism_split.py", "Scene_B_PrismSplit_v6",   []),
    ("build_v6_scene_B2_containers.py", "Scene_B2_Containers_v6",  []),
    ("build_v6_scene_T1_T7_terrain.py", "Scene_T7_EndoFlatten_v6", ["--variant", "t7"]),
]


def probe_nf(mp4: pathlib.Path) -> int:
    r = subprocess.run(
        [FFPROBE, "-v", "error", "-count_frames", "-select_streams", "v:0",
         "-show_entries", "stream=nb_read_frames", "-of", "default=noprint_wrappers=1:nokey=1", str(mp4)],
        capture_output=True, text=True, creationflags=NO_WINDOW,
    )
    return int(r.stdout.strip())


def main():
    mode = "render" if "--mode" in sys.argv and sys.argv[sys.argv.index("--") + 1 if "--" in sys.argv else sys.argv.index("--mode") + 1] == "render" else "check"
    samples = "32" if mode == "check" else "48"
    t0 = time.time()

    for script, sname, extra in JOBS:
        t_s = time.time()
        cmd = [BLENDER, "-b", "-P", str(V6_DIR / script), "--", *extra, "--mode", mode, "--samples", samples]
        print(f"[BLENDER V6 {mode.upper()}] {sname}...", flush=True)
        r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", creationflags=NO_WINDOW)
        if r.returncode != 0:
            print(r.stdout[-1500:], "\nSTDERR:", r.stderr[-1500:], flush=True)
            raise RuntimeError(f"Blender failed on {sname}")
        print(f"  [OK] {sname} in {time.time()-t_s:.1f}s", flush=True)

    if mode == "check":
        tw, th = 270, 480
        sheet = Image.new("RGB", (4 * tw, 6 * th), (242, 244, 241))
        for row, (_, sname, _) in enumerate(JOBS):
            pngs = sorted((V6_DIR / "check_frames" / sname).glob("*.png"))
            assert len(pngs) == 4, f"Missing check frames for {sname}: {len(pngs)}"
            for col, p in enumerate(pngs[:4]):
                im = Image.open(p).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
                d = ImageDraw.Draw(im)
                d.rectangle([0, 0, tw, 24], fill=(38, 50, 46))
                d.text((6, 5), f"{sname[6:18]} | {p.stem.split('_')[-1]}", fill=(242, 244, 241))
                sheet.paste(im, (col * tw, row * th))
        out_chk = V6_DIR / "v006_六套真实绿科3D检查总表.jpg"
        sheet.save(out_chk, "JPEG", quality=92)
        print(f"V6_CHECK_SHEET_OK -> {out_chk}", flush=True)
        return

    counts_p = FRAMES_ROOT / "frame_counts.json"
    fps_p = FRAMES_ROOT / "frame_fps.json"
    counts = json.loads(counts_p.read_text(encoding="utf-8")) if counts_p.is_file() else {}
    fps_map = json.loads(fps_p.read_text(encoding="utf-8")) if fps_p.is_file() else {}

    for _, sname, _ in JOBS:
        src = V6_DIR / "renders_mp4" / f"{sname}.mp4"
        dst = MH_MEDIA / f"{sname}.mp4"
        shutil.copy2(src, dst)
        nf = probe_nf(dst)
        fdir = FRAMES_ROOT / sname
        fdir.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [FFMPEG, "-hide_banner", "-loglevel", "error", "-nostdin", "-y",
             "-i", str(dst), "-q:v", "2", str(fdir / "f_%04d.jpg")],
            creationflags=NO_WINDOW, check=True,
        )
        counts[sname] = nf
        fps_map[sname] = 60.0
        print(f"  [INDEXED] {sname}: {nf}f @ 60.0fps", flush=True)

    counts_p.write_text(json.dumps(counts, indent=2), encoding="utf-8")
    fps_p.write_text(json.dumps(fps_map, indent=2), encoding="utf-8")
    print(f"ALL_6_BLENDER_V6_DONE in {(time.time()-t0)/60:.1f} min", flush=True)


if __name__ == "__main__":
    main()

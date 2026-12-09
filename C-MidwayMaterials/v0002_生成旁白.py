# 作者：Codex（GPT-6）· 2026-10-29
"""为论文视频初稿生成免费 Edge TTS 旁白、单词边界与核时记录。"""
import argparse
import asyncio
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time

TEMP_ROOT = Path("E:/AgentData/Work")
for variable in ("TEMP", "TMP", "TMPDIR"):
    os.environ[variable] = str(TEMP_ROOT)
os.environ["PYTHONIOENCODING"] = "utf-8"

import edge_tts

AUTHOR = "Codex (GPT-6)"
PROJECT = Path(__file__).resolve().parent.parent
MANIFEST = PROJECT / "C-MidwayMaterials/v0002_旁白.json"
SOURCE = PROJECT / "B-SourceMateries"
WORK = TEMP_ROOT / "lab-market-20261029-v0002/audio"
VOICE = "zh-CN-YunxiNeural"
RATE = "+5%"
NO_WINDOW = getattr(subprocess, "CREATE_NO_WINDOW", 0)

TIMELINE = [0, 20, 45, 70, 90, 115, 140, 165, 195, 220, 245, 270, 300, 325, 355, 420, 450]
SCRIPT = [
    (1, "电力平衡，能不能让更多人来解？", "《电力系统自动化》的读者朋友们，大家好！今天分享《以调节责任促内生安全：新型电力市场范式探索》。电力平衡这道题，能不能让更多人一起来解？"),
    (2, "傍晚与分散的知识", "傍晚，光伏出力下降，用电需求却还没有降下来。调度需要掌握全局，协调各方。但工厂哪道工序能调整，储能怎样运行更经济，经营者往往知道更多。怎样让这些分散的办法，成为系统可用的力量？"),
    (3, "怎样让贡献获得合理回报", "在现有框架中，各种约束主要汇总到中心，由中心形成运行安排。论文提出，资源进入了模型，经营者的知识和创造力，也需要进入解决问题的过程。系统需要的调节贡献，怎样才能对应经营回报？"),
    (4, "责任、自主权与收益", "生产承包责任制给我们一个启发：知道该完成什么，能够自己想办法，又能从改进中获益，各方的积极性才有发挥空间。调节责任制，也要把系统需要，变成各方能够主动承担的任务。"),
    (5, "责任来自系统需要", "看一个简化例子。两个时段，系统需要一百、一百五十兆瓦。假设甲成交四成，乙成交六成。各自份额不同，供给的共同形状和总量，都与系统需要对应。共同标准，让不同主体的供给可以比较、交易。"),
    (6, "尽责如何贡献平衡", "四十加六十，正好是一百；六十加九十，正好是一百五十。各方责任依据系统平衡需要确定。因此，把自己的那一份做好，就是在完成整体平衡的一部分。那么，自己的设备做不到，怎么办？"),
    (7, "组织资源共同履责", "甲的光伏，第一时段发出一百兆瓦，第二时段没有出力。甲可以组织其他资源履责。这里选择购买储能服务：第一时段充电六十兆瓦，第二时段放电六十兆瓦。同一责任，可以有不同的履责办法。"),
    (8, "实际交付共同完成平衡", "方案先经过安全校核和必要调整，再实际执行。在这个简化例子中，甲交付四十、六十兆瓦，加上乙的六十、九十，两个时段都满足需求。甲组织服务，储能实际充放电，乙兑现供给，各自行动共同完成平衡。交易约定分工，实际行动形成贡献。"),
    (9, "经营激励与持续贡献", "甲提前找办法，是为了履责，也为了降低成本。储能安排好充放电，是为了提供服务、获得回报。机制把可核验的贡献作为计量结算依据，让认真履约、提高效率有机会成为经营优势。改善经营，就与系统需要联系起来。"),
    (10, "从一次平衡到长期能力", "今天，这些行动完成一次平衡。今后，为了降低成本、争取订单，储能会改进运行，工厂会寻找可调整的工序，经营者会组织新的资源组合。明确的需求和获益机会，让原来没被发现的灵活性，有机会变成系统可用的能力。"),
    (11, "内生安全与调度职责", "这就是内生安全所期待的变化：支撑安全的行动和能力，持续产生于各方的经营活动。调度仍然统筹全局；商业计划执行前，要经过系统运营商的安全校核，并作必要调整。主体主动履责，与调度守住安全底线，共同发挥作用。"),
    (12, "光伏如何寻找更经济的履责办法", "再看光伏。承担消纳成本，为什么仍可能更有利？调节本来就有成本。责任明确，让服务有了需求；开放交易，让更多资源竞争提供服务。光伏可以比较不同组合，寻找更低的消纳成本，把低发电成本转化为供给竞争力。"),
    (13, "按贡献形成角色", "市场主体按贡献形成电能生产者与电能调节者，角色可以由不同设备和资源组合来承担。用户有机会获得更经济的供电，有灵活性的用户还能提供服务；调节资源靠有效服务争取订单。共同利益来自真实的成本改善。"),
    (14, "共同完善这一探索", "回到那个傍晚。调度掌握全局，各方提前组织资源，为自己的责任寻找更好的办法，也就在为系统平衡作贡献。今天有人愿意做，今后还有人愿意做得更好，安全就有了持续支撑。同样的逻辑还可用于年度、月度、日前等市场。"),
    (16, "邀请共同研究与论文入口", "欢迎学术界和业界同仁，共同讨论、检验和完善这一探索。论文《以调节责任促内生安全：新型电力市场范式探索》，作者何光宇，发表于《电力系统自动化》二零二六年第五十卷第九期。论文原文与研究信息，见画面中的入口。"),
]


def atomic_json(path, payload):
    temporary = path.with_suffix(path.suffix + ".writing")
    temporary.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    temporary.replace(path)


def initial_manifest():
    return {
        "author": AUTHOR,
        "created": "2026-10-29",
        "parent_version": "v0001_制作方案核对",
        "voice": VOICE,
        "rate": RATE,
        "tail_silence_seconds": 2,
        "status": "pending",
        "expert_slot": {"start": 355, "end": 420, "narration": None, "status": "等待真实专家素材"},
        "shots": [
            {
                "id": number,
                "start": TIMELINE[number - 1],
                "end": TIMELINE[number],
                "title": title,
                "narration": narration,
                "audio": f"../B-SourceMateries/v0002_旁白_{number:02d}.mp3",
                "duration": 0.0,
                "boundaries": [],
                "status": "pending",
            }
            for number, title, narration in SCRIPT
        ],
    }


def run(command, seconds):
    return subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                          timeout=seconds, check=True, creationflags=NO_WINDOW,
                          env=os.environ.copy())


def duration(path):
    probe = shutil.which("ffprobe")
    if not probe:
        raise RuntimeError("ffprobe is unavailable")
    result = run([probe, "-v", "error", "-show_entries", "format=duration", "-of", "json", str(path)], 15)
    return float(json.loads(result.stdout)["format"]["duration"])


async def fetch(narration, rate, temporary):
    stream = edge_tts.Communicate(narration, VOICE, rate=rate, boundary="WordBoundary",
                                  connect_timeout=15, receive_timeout=45)
    boundaries = []
    with temporary.open("wb") as audio_file:
        async for chunk in stream.stream():
            if chunk["type"] == "audio":
                audio_file.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                boundaries.append({"offset": round(chunk["offset"] / 10_000_000, 6),
                                   "duration": round(chunk["duration"] / 10_000_000, 6),
                                   "text": chunk["text"]})
    if temporary.stat().st_size < 1000 or not boundaries:
        raise RuntimeError("No complete audio and WordBoundary data received")
    return boundaries


async def generate(shot):
    number = shot["id"]
    final_audio = SOURCE / f"v0002_旁白_{number:02d}.mp3"
    final_json = final_audio.with_suffix(".json")
    if final_audio.exists() and final_json.exists():
        old = json.loads(final_json.read_text(encoding="utf-8"))
        digest = hashlib.sha256(final_audio.read_bytes()).hexdigest()
        if old.get("narration") == shot["narration"] and old.get("sha256") == digest and old.get("status") == "complete":
            print(json.dumps({"shot": number, "status": "reused", "duration": old["duration"]}), flush=True)
            return old
    rate = RATE
    for attempt in range(1, 4):
        temporary = WORK / f"shot_{number:02d}_raw.mp3"
        try:
            boundaries = await asyncio.wait_for(fetch(shot["narration"], rate, temporary), timeout=90)
            speech_duration = duration(temporary)
            slot = shot["end"] - shot["start"]
            if speech_duration + 2.05 > slot:
                if rate == "+12%":
                    raise RuntimeError(f"Shot {number} exceeds its slot at +12%: {speech_duration:.3f}s")
                rate = "+12%"
                print(json.dumps({"shot": number, "reason": "speech exceeded slot with two-second tail", "retry_rate": rate}), flush=True)
                continue
            ffmpeg = shutil.which("ffmpeg")
            if not ffmpeg:
                raise RuntimeError("ffmpeg is unavailable")
            run([ffmpeg, "-hide_banner", "-loglevel", "error", "-nostdin", "-y", "-i", str(temporary),
                 "-af", "apad=pad_dur=2", "-ar", "24000", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "96k", str(final_audio)], 25)
            final_duration = duration(final_audio)
            run([ffmpeg, "-hide_banner", "-loglevel", "error", "-nostdin", "-xerror", "-i", str(final_audio), "-f", "null", "-"], 20)
            if final_duration > slot + 0.05:
                raise RuntimeError(f"Shot {number} final audio exceeds time slot")
            metadata = {
                **shot, "author": AUTHOR, "voice": VOICE, "rate": rate,
                "duration": round(final_duration, 6), "speech_duration": round(speech_duration, 6),
                "tail_silence_seconds": 2, "boundaries": boundaries, "status": "complete",
                "sha256": hashlib.sha256(final_audio.read_bytes()).hexdigest(),
                "checks": {"ffprobe": "passed", "full_decode": "passed", "slot_with_tail": "passed"},
            }
            atomic_json(final_json, metadata)
            print(json.dumps({"shot": number, "status": "complete", "duration": final_duration, "rate": rate, "boundaries": len(boundaries)}), flush=True)
            return metadata
        except Exception as error:
            print(json.dumps({"shot": number, "attempt": attempt, "error": type(error).__name__, "detail": str(error)[:500]}), flush=True)
            if attempt == 3:
                raise
            await asyncio.sleep(attempt)
    raise RuntimeError(f"Shot {number} has no completed audio")


async def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--sample", action="store_true", help="Only synthesize technical shot 8")
    parser.add_argument("--initialize", action="store_true")
    args = parser.parse_args()
    for directory in (PROJECT, SOURCE, MANIFEST.parent, TEMP_ROOT):
        resolved = directory.resolve()
        if resolved.drive.upper() not in ("D:", "E:", "F:"):
            raise RuntimeError(f"Unexpected storage drive: {resolved}")
    WORK.mkdir(parents=True, exist_ok=True)
    manifest = initial_manifest()
    if MANIFEST.exists():
        stored = json.loads(MANIFEST.read_text(encoding="utf-8"))
        saved = {entry["id"]: entry for entry in stored.get("shots", [])}
        for index, shot in enumerate(manifest["shots"]):
            if saved.get(shot["id"], {}).get("narration") == shot["narration"]:
                manifest["shots"][index] = saved[shot["id"]]
    atomic_json(MANIFEST, manifest)
    if args.initialize:
        print(str(MANIFEST), flush=True)
        return
    for index, shot in enumerate(manifest["shots"]):
        if args.sample and shot["id"] != 8:
            continue
        manifest["shots"][index] = await generate(shot)
        manifest["status"] = "complete" if all(item["status"] == "complete" for item in manifest["shots"]) else "partial"
        atomic_json(MANIFEST, manifest)
    print(json.dumps({"manifest": str(MANIFEST), "status": manifest["status"]}, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    asyncio.run(main())

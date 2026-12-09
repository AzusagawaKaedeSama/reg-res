# 作者：Codex（GPT-6）· 2026-10-29
from pathlib import Path
import subprocess,os,json,re,shutil,hashlib
ROOT=Path(__file__).resolve().parent.parent;C=ROOT/'C-MidwayMaterials';W=Path(r'E:\AgentData\Work\lab-market-20261029-v0002');video=ROOT/'E-AePrOutput'/'v0002_视频初稿.mp4'
env={**os.environ,'TEMP':str(W),'TMP':str(W),'TMPDIR':str(W)}
def call(args,limit=90):
 r=subprocess.run(args,capture_output=True,timeout=limit,creationflags=0x08000000,env=env)
 if r.returncode:raise RuntimeError(r.stderr.decode('utf-8',errors='replace')[-2000:])
 return r
r=call(['ffmpeg','-hide_banner','-nostdin','-i',str(video),'-vn','-af','loudnorm=I=-18:TP=-1.5:LRA=11:print_format=json','-f','null','-'])
m=json.loads(re.findall(r'\{\s*"input_i"[\s\S]*?\}',r.stderr.decode('utf-8',errors='replace'))[-1])
report={'author':'Codex (GPT-6)','measured_input':m,'target_lufs':-18,'target_true_peak':-1.5,'applied':False}
if float(m['input_i']) < -21:
 raw=W/'raw-hyperframes.mp4';shutil.copyfile(video,raw)
 filt=f"loudnorm=I=-18:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true:print_format=json"
 normalized=W/'normalized.mp4';r=call(['ffmpeg','-y','-hide_banner','-nostdin','-i',str(video),'-map','0:v:0','-map','0:a:0','-c:v','copy','-af',filt,'-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',str(normalized)])
 def stream_hash(p):return call(['ffmpeg','-v','error','-i',str(p),'-map','0:v:0','-c','copy','-f','hash','-hash','sha256','-'],30).stdout.decode().strip()
 old_hash,new_hash=stream_hash(raw),stream_hash(normalized);assert old_hash==new_hash
 staging=video.with_name('v0002_视频初稿_响度整理中.mp4');shutil.copyfile(normalized,staging);staging.replace(video)
 report.update(applied=True,video_packet_sha256=old_hash,raw_render=str(raw),final_sha256=hashlib.sha256(video.read_bytes()).hexdigest())
 report['second_pass']=json.loads(re.findall(r'\{\s*"input_i"[\s\S]*?\}',r.stderr.decode('utf-8',errors='replace'))[-1])
(C/'v0002_响度记录.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(report,ensure_ascii=False))

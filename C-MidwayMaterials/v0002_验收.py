# 作者：Codex（GPT-6）· 2026-10-29
from pathlib import Path
import subprocess,json,hashlib,os,time
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parent.parent;W=Path(r'E:\AgentData\Work\lab-market-20261029-v0002');E=ROOT/'E-AePrOutput';C=ROOT/'C-MidwayMaterials'
env={**os.environ,'TEMP':str(W),'TMP':str(W),'TMPDIR':str(W)}
video=E/'v0002_视频初稿.mp4'
def run(args,limit):
 r=subprocess.run(args,capture_output=True,timeout=limit,creationflags=0x08000000,env=env)
 if r.returncode:raise RuntimeError(r.stderr.decode('utf-8',errors='replace')[-1800:])
 return r.stdout
probe=json.loads(run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(video)],20))
v=next(x for x in probe['streams'] if x['codec_type']=='video');a=next(x for x in probe['streams'] if x['codec_type']=='audio')
assert(v['width'],v['height'],v['avg_frame_rate'],v['nb_frames'])==(1920,1080,'25/1','11250')
assert abs(float(probe['format']['duration'])-450)<.1
run(['ffmpeg','-hide_banner','-nostdin','-v','error','-xerror','-threads','4','-i',str(video),'-f','null','-'],180)
times=[5,30,60,80,100,128,152,181,208,233,257,285,313,340,380,435]
for t in times:
 run(['ffmpeg','-y','-hide_banner','-loglevel','error','-ss',str(t),'-i',str(video),'-frames:v','1','-q:v','2',str(W/f'actual_{t}.jpg')],20)
contact=Image.new('RGB',(1600,1040),'#dae2e8');draw=ImageDraw.Draw(contact)
for i,t in enumerate(times):
 im=Image.open(W/f'actual_{t}.jpg');im.thumbnail((390,220));x=i%4*400+5;y=i//4*260+25;contact.paste(im,(x,y));draw.text((x,y-18),f'{t} s',fill='black')
contact.save(W/'actual-contact.jpg',quality=92)
Image.open(W/'actual_5.jpg').save(E/'v0002_预览.jpg',quality=94)
digest=hashlib.sha256(video.read_bytes()).hexdigest()
report={'author':'Codex (GPT-6)','version':'v0002','video':str(video),'sha256':digest,'bytes':video.stat().st_size,'duration':float(probe['format']['duration']),'video_stream':{k:v.get(k) for k in ['codec_name','width','height','avg_frame_rate','nb_frames','pix_fmt']},'audio_stream':{k:a.get(k) for k in ['codec_name','sample_rate','channels','duration']},'full_decode':'passed','sample_times':times,'contact_sheet':str(W/'actual-contact.jpg'),'visual_review':'pending_parent_inspection','human_review':'pending','temporary_voice':True}
(C/'v0002_验收记录.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))

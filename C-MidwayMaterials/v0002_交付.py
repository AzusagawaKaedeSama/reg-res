# 作者：Codex（GPT-6）· 2026-10-29
from pathlib import Path
from datetime import datetime,timezone,timedelta
import json,subprocess,hashlib,os,re,zipfile,urllib.request
ROOT=Path(__file__).resolve().parent.parent;C=ROOT/'C-MidwayMaterials';E=ROOT/'E-AePrOutput';H=ROOT/'H-ProjectPackage';H.mkdir(exist_ok=True)
W=Path(r'E:\AgentData\Work\lab-market-20261029-v0002')
env={**os.environ,'PYTHONIOENCODING':'utf-8','TEMP':str(W),'TMP':str(W),'TMPDIR':str(W),'NODE_OPTIONS':''}
qa=json.loads((C/'v0002_验收记录.json').read_text(encoding='utf-8'))
assert qa['full_decode']=='passed' and qa['visual_review']=='parent_checked_actual_frames'
video=E/'v0002_视频初稿.mp4';assert hashlib.sha256(video.read_bytes()).hexdigest()==qa['sha256']
review=E/'v0002_审阅.html';s=review.read_text(encoding='utf-8');s=re.sub(r"const MEDIA_SHA256\s*=\s*[^;]+",f"const MEDIA_SHA256 = '{qa['sha256']}'",s);assert qa['sha256'] in s;review.write_text(s,encoding='utf-8')
def run(args,limit=60):
 r=subprocess.run(args,capture_output=True,timeout=limit,creationflags=0x08000000,env=env)
 if r.returncode:raise RuntimeError(r.stdout.decode('utf-8',errors='replace')[-1800:]+r.stderr.decode('utf-8',errors='replace')[-1800:])
 return json.loads(r.stdout.decode('utf-8-sig'))
reg=run([r'D:\anaconda3\python.exe',r'D:\2-视频制作\0-工作流\审阅服务\skills\review-hub\scripts\register_review.py',str(review)],60)
assert reg['registered'];card=reg['card']
completed=datetime.now(timezone(timedelta(hours=8))).isoformat(timespec='seconds')
manifest=json.loads((C/'v0002_成片清单.json').read_text(encoding='utf-8'))
manifest.update(status='draft_render_complete',completed_at=completed,completed_time_source='实际渲染、完整解码、抽帧及父级检查完成回执',video_sha256=qa['sha256'],video=str(video),review_id=card['id'],review_url=card['url'],human_review='pending',recommended_version=None)
(C/'v0002_成片清单.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
package=H/'v0002_可编辑源文件.zip'
files=[]
for folder in ['A-ProjectPreparation','B-SourceMateries','C-MidwayMaterials','E-AePrOutput']:
 for f in (ROOT/folder).iterdir():
  if f.is_file() and (f.name.startswith('v0002_') or (folder=='A-ProjectPreparation' and f.name in ['video-script-storyboard.md','以调节责任促内生安全：新型电力市场范式探索_何光宇.pdf','视频摘要求(1).doc'])):
   if any(x in f.name for x in ['小样','预览截图','交付规格']):continue
   files.append(f)
with zipfile.ZipFile(package,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
 for f in files:z.write(f,f.relative_to(ROOT).as_posix())
 z.comment='作者：Codex（GPT-6）· 2026-10-29；v0002可编辑工程、媒体与旁白'.encode('utf-8')
listed=[(video,'视频初稿（7分30秒）','video'),(E/'v0002_预览.jpg','初稿预览','image'),(review,'视频审阅页','html'),(C/'v0002_机制演示.html','可操作原理演示','html'),(package,'可编辑源文件与媒体','archive'),(ROOT/'A-ProjectPreparation'/'v0002_制作记录.md','制作记录与下一轮事项','document')]
spec={'author':'Codex (GPT-6)','kind':'draft_work','family':'lab-market-summary-20261029','name':'实验室成果宣传：电力市场论文视频摘要','aliases':['实验室成果宣传','电力市场','调节责任','内生安全'],'version':'v0002','parent_version':'v0001','completed_at':completed,'completed_time_source':manifest['completed_time_source'],'source_manifest':str(C/'v0002_成片清单.json'),'source_thread':'01a186f1-4889-7f93-a15d-1b5f1a2845d4','review_id':card['id'],'review_url':card['url'],'summary':'7分30秒视频初稿，含临时AI旁白、同步字幕、机制动画和可操作原理演示。真人与专家素材在下一轮替换。','folder':str(ROOT),'files':[{'path':str(f),'title':title,'kind':kind,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f,title,kind in listed]}
(C/'v0002_交付规格.json').write_text(json.dumps(spec,ensure_ascii=False,indent=2),encoding='utf-8')
delivery=run([r'D:\anaconda3\python.exe',r'E:\AgentData\ReviewHub\project-catalog\register_delivery.py',str(C/'v0002_交付规格.json')],60)
receipt={'author':'Codex (GPT-6)','completed_at':completed,'review':reg,'delivery':delivery,'package_members':len(files),'video':qa}
(C/'v0002_完成回执.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'review_id':card['id'],'review_url':card['url'],'delivery':delivery,'package_members':len(files)},ensure_ascii=False))

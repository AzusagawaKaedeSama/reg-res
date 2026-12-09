# 作者：Codex（GPT-6）· 2026-10-29
from pathlib import Path
import subprocess,os,json,sys,time,re
ROOT=Path(__file__).resolve().parent.parent
C=ROOT/'C-MidwayMaterials';W=Path(r'E:\AgentData\Work\lab-market-20261029-v0002')
env={**os.environ,'NODE_OPTIONS':'','TEMP':str(W),'TMP':str(W),'TMPDIR':str(W),'PUPPETEER_TMP_DIR':str(W),'DO_NOT_TRACK':'1','HYPERFRAMES_SKIP_SKILLS':'1','HYPERFRAMES_EXTRACT_CACHE_DIR':str(W/'extract-cache'),'PRODUCER_FFMPEG_THREADS':'4'}
cli=r'D:\2-视频制作\1-调研与工具\261018-AI动效工作流配置\C-MidwayMaterials\runtime\node_modules\hyperframes\bin\hyperframes.mjs'
mode=sys.argv[1] if len(sys.argv)>1 else 'smoke'
composition=C/'v0002_初稿.html';out=W/'smoke.mp4';limit=240
if mode=='smoke':
 s=composition.read_text(encoding='utf-8')
 s=re.sub(r'<audio\b[^>]*></audio>','',s)
 s=s.replace('data-duration="450"','data-duration="3"').replace('let now=0;','let now=100;').replace('time:450,duration:450','time:103,duration:3').replace('paint(0);','paint(100);')
 composition=C/'v0002_小样.html';composition.write_text(s,encoding='utf-8')
elif mode=='audio':
 s=composition.read_text(encoding='utf-8')
 s=re.sub(r'<audio\b[^>]*></audio>','',s)
 audio='<audio id="voice-smoke" src="../B-SourceMateries/v0002_旁白_01.mp3" data-start="0.6" data-duration="5" data-track-index="2" data-volume="1"></audio>'
 s=s.replace('</div><script src="v0002_场景.js">',audio+'</div><script src="v0002_场景.js">')
 s=s.replace('data-duration="450"','data-duration="6"').replace('time:450,duration:450','time:6,duration:6')
 composition=C/'v0002_带声小样.html';composition.write_text(s,encoding='utf-8');out=W/'audio-smoke.mp4'
elif mode=='full':out=ROOT/'E-AePrOutput'/'v0002_视频初稿.mp4';limit=2400
else:raise SystemExit('smoke, audio or full')
args=['node','--require',str(C/'v0002_后台.cjs'),cli,'render',str(ROOT),'-c',composition.relative_to(ROOT).as_posix(),'-o',str(out),'--workers','1','--no-browser-gpu','--strict','--no-best-effort','--fps','25','--quality','draft','--no-low-memory-mode']
log=W/(mode+'-render.log')
start=time.time()
with log.open('w',encoding='utf-8') as f:
 p=subprocess.Popen(args,stdout=f,stderr=subprocess.STDOUT,env=env,creationflags=0x08000000)
 (W/(mode+'-process.json')).write_text(json.dumps({'author':'Codex (GPT-6)','pid':p.pid,'started':start,'limit_seconds':limit,'output':str(out),'args':args},ensure_ascii=False,indent=2),encoding='utf-8')
 try:code=p.wait(timeout=limit)
 except subprocess.TimeoutExpired:
  subprocess.run(['taskkill','/PID',str(p.pid),'/T','/F'],capture_output=True,timeout=15,creationflags=0x08000000);code=124
print(json.dumps({'author':'Codex (GPT-6)','mode':mode,'code':code,'elapsed':round(time.time()-start,2),'output':str(out),'log':str(log)},ensure_ascii=False))
raise SystemExit(code)

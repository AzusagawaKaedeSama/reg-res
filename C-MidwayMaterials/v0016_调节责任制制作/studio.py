from pathlib import Path
import subprocess as sp,os,sys,re,json,hashlib,time,math,shutil,socket
here=Path(__file__).resolve().parent
base=next(p for p in here.parents if p.name=='261029-实验室成果宣传')
v=Path('E:/AgentData/Work/lab-promo-v3' if os.name=='nt' else '/mnt/e/AgentData/Work/lab-promo-v3')
B=base/'B-SourceMateries'; C=base/'C-MidwayMaterials'; mh=C/'mh_v007'; st=mh/'src'
src=next((base/'Z-FinalOutput').glob('v2.0*/v2.0*成片.mp4'))
raw=B/'v0016_调节责任制实景/raw'; aud=B/'v0016_声画同步混音'
out=base/'E-AePrOutput/v0016_第三版审片'
fr=48000
if os.name=='nt':ff='E:/AgentData/Apps/cli-tools/ffmpeg/bin/ffmpeg.exe'
else:
 import imageio_ffmpeg
 ff=imageio_ffmpeg.get_ffmpeg_exe()
win={'creationflags':0x08000000} if os.name=='nt' else {}
def sha(f):
 with open(f,'rb') as fp:return hashlib.file_digest(fp,'sha256').hexdigest()
def data(p,x):
 with p.open('x',encoding='utf8') as f:json.dump(x,f,ensure_ascii=False,indent=2)
def run(args,dur=45,**kw):return sp.run([str(i) for i in args],timeout=dur,check=True,**kw,**win)
def state():
 import urllib.request
 q=0
 for port in (8190,8198):
  try:
   with urllib.request.urlopen('http://127.0.0.1:%s/queue'%port,timeout=.22) as fd:
    status=json.load(fd);q+=len(status['queue_running'])+len(status['queue_pending'])
  except OSError:pass
 a=sp.check_output(['nvidia-smi','--query-gpu=memory.used,memory.total,utilization.gpu','--format=csv,noheader,nounits'],timeout=4,**win).decode().splitlines()[0]
 used,cap,load=map(int,a.split(','))
 if os.name=='nt':
  import psutil
  mem=psutil.virtual_memory().available/2**30
 else:mem=int(re.search(r'MemAvailable:\s*(\d+)',Path('/proc/meminfo').read_text())[1])/1048576
 return mem>=5 and used<.7*cap and load<=50 and not q
def free():
 for _ in range(180):
  if state():return
  time.sleep(3)
 raise TimeoutError('Waiting for free resources')
def render(args,log,sec=1200,**kw):
 free()
 with (v/log).open('xb') as fd:
  p=sp.Popen([str(i) for i in args],stdout=fd,stderr=sp.STDOUT,**kw,**win)
  then=time.monotonic();busy=0;held=False
  try:
   while p.poll() is None:
    try:p.wait(3);break
    except sp.TimeoutExpired:pass
    if time.monotonic()-then>sec:raise TimeoutError(log)
    busy=0 if state() else busy+1
    if p.poll() is not None:break
    if busy>=2 and not held or not busy and held:
     if os.name=='nt':
      import psutil
      proc=psutil.Process(p.pid);proc.resume() if held else proc.suspend()
     else:
      import signal
      p.send_signal(signal.SIGCONT if held else signal.SIGSTOP)
     held=not held; print(log,'yield' if held else 'resume',flush=True)
  finally:
   if p.poll() is None:
    if held and os.name!='nt':p.send_signal(18)
    p.terminate()
  if p.returncode:raise RuntimeError(log+' '+(v/log).read_text(errors='replace')[-470:])

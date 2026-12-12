from compose import *
import numpy as np,soundfile as sf
from scipy.signal import correlate
def video(file):
 t0=time.monotonic();free()
 with (v/(file.stem+'check.log')).open('xb') as log:
  reader=sp.Popen([ff,'-nostdin','-hide_banner','-xerror','-threads','4','-filter_threads','1','-i',file,'-map','0:v','-vf','vfrdet,scale=180:320:flags=fast_bilinear,format=gray','-fps_mode','passthrough','-an','-f','rawvideo','-'],stdout=sp.PIPE,stderr=log,**win)
  means=[];diff=[];black=[];white=[];stills=[];prev=None;start=None
  try:
   while True:
    if time.monotonic()-t0>1050:raise TimeoutError(file.name)
    a=reader.stdout.read(180*320)
    if not a:break
    a=np.frombuffer(a,np.uint8);assert len(a)==180*320
    i=len(means);m=a.mean();means.append(m)
    if m<7:black.append(i)
    if m>246 and a.std()<4:white.append(i)
    d=np.abs(np.subtract(a,prev,dtype=np.int16)).mean() if prev is not None else 250
    diff.append(d)
    if d<.026:
     if start is None:start=i-1
    elif start is not None:
     if i-start>=27:stills.append([start,i-1])
     start=None
    prev=a
    if i%2400==2399:print(i+1,time.ctime(),flush=True);free()
   assert reader.wait(25)==0
  finally:
   if reader.poll() is None:reader.terminate()
  n=len(means)
  if start is not None and n-start>=27:stills.append([start,n-1])
  flashes=[i for i in range(1,n-1)if abs(means[i]-means[i-1])>35 and abs(means[i]-means[i+1])>35 and abs(means[i-1]-means[i+1])<20]
 err=(v/(file.stem+'check.log')).read_text(errors='replace')
 receipt=dict(checked=n,seconds=n/60,black=black,white=white,flashes=flashes,static_045=stills,vfr=re.findall(r'VFR:\S+',err),streams=[l.strip() for l in err.splitlines() if 'Stream #0:' in l and ('Video:' in l or 'Audio:' in l)][:2])
 print(receipt,flush=True);data(v/(file.stem+'video.json'),receipt)
 assert n==32490 and not (black or white or flashes) and all(b-a<90 for a,b in stills)
def audio(file):
 free();p=v/(file.stem+'_check.wav')
 render([ff,'-v','info','-nostdin','-xerror','-n','-threads','2','-i',file,'-vn','-filter_threads','1','-af','ebur128=peak=true:framelog=verbose','-c:a','pcm_s16le',p],file.stem+'level.log',260)
 info=sf.info(p)
 assert info.samplerate==48000 and info.channels==2
 out=[];notes=json.loads((aud/'v0016_终混点位.json').read_text())
 master=aud/'v0016_审片终混.wav'
 for row in notes:
  if row['type']=='bed':continue
  t=row['frame']/60;N=round(t*fr)-12000
  a=sf.read(p,start=N,frames=24000,dtype='float32')[0].mean(1)
  b=sf.read(master,start=N,frames=24000,dtype='float32')[0].mean(1)
  lag=int(correlate(a,b,mode='full',method='fft').argmax()-len(b)+1)
  c=round(float(np.corrcoef(a,b)[0,1]),6)
  fx=sf.read(aud/'v0016_同步拟音.wav',start=N,frames=24000,dtype='float32')[0]
  pwr=(fx*fx).mean(1); env=np.cumsum(np.r_[0.,pwr],dtype='float64')
  local=int(np.argmax(env[480:]-env[:-480])+240)
  out.append([t,lag,c,round((local-12000)/48,2)])
 levels=(v/(file.stem+'level.log')).read_text().split('Summary:')[-1][-460:]
 result={'aac_frequency':info.samplerate,'channels':info.channels,'samples':info.frames,'measurements':levels,'cue_compare':out,'maxLagSamples':max(abs(r[1])for r in out),'minCorr':min(r[2]for r in out),'maxFoleyPeakErrorMs':max(abs(r[3])for r in out)}
 print({k:r for k,r in result.items() if k!='cue_compare'},flush=True)
 data(v/(file.stem+'audio.json'),result)
 assert result['minCorr']>.94 and result['maxLagSamples']<=48 and info.frames>=25992000
if __name__=='__main__':
 file=v/(sys.argv[1]+'.mp4')
 for x in sys.argv[2:]:{'audio':audio,'video':video}[x](file)

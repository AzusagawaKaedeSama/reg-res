from studio import *
from check import audio,frames
import numpy as np,soundfile as sf
free()
root=next(B.glob('v0013_真实绿科*'))
voice=next(root.glob('stem_L1*')); music=next(root.glob('stem_L2*'))
N=541500*48
# Measured 50 ms masking around contacts. Corrections affect only the single original foley bus.
delta={8.75:1.0,13.67:1.0,24.95:2.,58.339:1.35,72.81:1.6,108.15:1.75,
 122.554:4.,163.47:1.5,231.12:2.2,238.094:2.,260.911:4.3,266.683:1.7,
 279.358:3.6,323.476:1.5,333.576:1.35,428.39:2.6,438.72:4.5,456.6:2.2,515.6:3.}
events=json.loads((aud/'v0016_声画点位.json').read_text())
foley=aud/'v0016_同步拟音.wav'
if not foley.exists():
 x,_=sf.read(aud/'foley.wav',dtype='float32')
 last=0
 for r in events:
  if r['type']=='bed':continue
  a=r['sample_at'];b=a+round(r['duration']*fr)
  assert a>=last
  d=delta.get(r['time'],0);r['fader_correction_db']=d
  x[a:b]*=10**(d/20)
  assert np.max(np.abs(x[a:b]))<.35
  r['peak_window_db']+=d;r['peak_db']+=d
  last=b
 sf.write(foley,x,fr,subtype='PCM_24')
 data(aud/'v0016_终混点位.json',events)
print('new bus',time.ctime(),flush=True)
master=aud/'v0016_审片终混.wav'
fc=('[0:a]highpass=f=60,loudnorm=I=-15.5:TP=-2:LRA=9,aresample=48000,asplit=3[vo][a][b];'
'[1:a]highpass=f=110,lowpass=f=12500,equalizer=f=1800:width_type=o:width=1.6:g=-3,volume=-14.5dB[m];'
'[m][a]sidechaincompress=threshold=0.055:ratio=3.5:attack=10:release=320:makeup=1[music];'
'[3:a][b]sidechaincompress=threshold=0.087:ratio=2.5:attack=5:release=155:makeup=1[fx];'
'[vo][music][2:a][fx]amix=inputs=4:normalize=0:dropout_transition=0,'
'alimiter=limit=-1.9dB:attack=5:release=60:latency=1:level=false,'
'loudnorm=I=-14.2:TP=-2:LRA=9:print_format=json,aresample=48000,apad,atrim=end_sample='+str(N)+'[out]')
if not master.exists():render([ff,'-nostdin','-n','-hide_banner','-filter_complex_threads','2','-i',voice,'-i',music,'-i',aud/'room.wav','-i',foley,'-filter_complex',fc,'-map','[out]','-ar','48000','-ac','2','-c:a','pcm_s24le',master],'balance.log',320)
assert sf.info(master).frames==N
render([ff,'-nostdin','-n','-hide_banner','-i',master,'-c:a','libmp3lame','-b:a','320k',v/'v0016_master.mp3'],'studio-final.log',120)

o=v/'review3.mp4'
if not o.exists():
 render([ff,'-hide_banner','-nostdin','-n','-i',v/'output-v3.mp4','-i',master,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-threads','2','-movflags','+faststart',o],'review3.log',380)
assert frames(o)==32490
def packet_sha(f):
 free()
 return sp.check_output([ff,'-v','error','-nostdin','-i',f,'-map','0:v:0','-c:v','copy','-f','hash','-hash','sha256','-'],timeout=130,**win).decode().strip()
q=packet_sha(o)
assert q==packet_sha(v/'output-v3.mp4')
print('video payload identical',q,flush=True)
data(v/'lastvideo.json',dict(sha256=sha(o),unchangedH264=q,video=json.loads((v/'output-v3video.json').read_text())))
from check_final import audio as verify_final_audio
verify_final_audio(o)

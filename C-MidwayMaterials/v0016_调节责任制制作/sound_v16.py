from studio import *
import numpy as np,soundfile as sf
from scipy import signal
free()
bank=B/'v0007_Freesound_SFX'
assets={int(i['fs_id'][3:]):i for i in json.loads((bank/'sfx_manifest.json').read_text())['clips'] if i['license']=='CC0'}
root=next(B.glob('v0013_真实绿科*'))
voice=next(root.glob('stem_L1*')); music=next(root.glob('stem_L2*'))
aud.mkdir(exist_ok=True);np.seterr(invalid='raise')
N=541500*48
# Sample windows on original files. Align strongest 10 ms of a contact, not file start.
samples={'switch':(275631,.353,.78),'relay':(486536,0,.71),'lever':(623712,0,.245),'lock':(545521,2.08,2.56),'slide':(444431,.28,.81),'sheet':(464302,.87,1.48),'glide':(449996,0,.82),'sweep':(648729,.18,1.31),'flip':(877976,.015,.40),'thump':(879272,0,.425),'glint':(562196,0,.74),'glass':(398661,.28,1.16),'rise':(859482,.31,2.52),'grid':(649260,3,19),'breeze':(481964,4,22)}
# global time, type, 45ms RMS ceiling dBFS, playback rate, signed pan, scene.
spots=[
(5.055,'switch',-31,1.25,0,'电价落到零'),
(8.75,'glide',-33,.77,-.15,'负电价继续下探'),
(13.67,'flip',-35,.73,.09,'黄昏转净负荷'),
(24.95,'rise',-34,1.18,.14,'晚峰扫到最高点'),
(31.55,'relay',-29,.91,0,'发用两侧扣合'),
(58.339,'switch',-30,1.05,.04,'出清线相交'),
(72.81,'sheet',-33,1.02,-.08,'文件划线'),
(108.15,'lever',-33,1.29,-.1,'时段切开'),
(121.159,'glide',-34,1.12,-.2,'午间充电'),
(122.554,'glide',-35,.79,.2,'傍晚释放'),
(163.470,'relay',-31,1.12,0,'母线接通'),
(174.66,'switch',-32,.86,.13,'出力限制落挡'),
(183.845,'glide',-35,1.02,0,'镜头上收'),
(196.48,'lever',-33,1.28,.13,'高峰多付'),
(201.58,'lever',-33,1.04,-.13,'低谷少付'),
(204.04,'thump',-32,1.25,0,'差额落定'),
(231.12,'slide',-33,.95,-.15,'标题面板展开'),
(238.094,'glide',-34,1.14,0,'多线归一'),
(245.903,'glint',-35,.85,.1,'棱镜首次分光'),
(260.911,'lock',-30,.92,.12,'吊具扣锁'),
(266.683,'thump',-29,.91,0,'箱体就位'),
(279.358,'sweep',-35,1.19,-.08,'调量叠回'),
(296.588,'slide',-33,1.27,-.18,'调量交易'),
(309.343,'switch',-30,.83,0,'100 变为 56'),
(323.476,'glide',-34,.82,.10,'光伏曲线整形'),
(333.576,'relay',-33,1.21,-.12,'自配储能'),
(378.7,'glide',-34,1.23,.14,'储能计划转向现货'),
(412.86,'flip',-34,.73,0,'约束分离'),
(428.39,'switch',-30,.97,0,'成交价格落定'),
(438.72,'glide',-32,.99,-.21,'工序前移七小时'),
(456.6,'sweep',-35,.97,.17,'跨时段转移负荷'),
(474.06,'slide',-35,1.13,.06,'年度细化到月度和日前'),
(484.7,'relay',-33,1.16,0,'安全校核'),
(494.45,'glide',-34,.88,-.13,'午间吸纳'),
(497.58,'flip',-35,.75,-.12,'工商业错峰'),
(501.63,'switch',-32,.84,0,'替量调量衔接'),
(515.6,'glint',-36,.80,.06,'内生安全收束'),
(535.58,'glass',-35,.94,0,'片尾标志')]
beds=[(.03,5.65,'breeze',-45,1.03),(10,13.78,'grid',-44,1.04),(433.34,440,'grid',-43,.89),(520.78,534.7,'breeze',-44,.94)]
memo={}; events=[]
def rms(a):return float(np.sqrt(np.mean(np.square(a,dtype='float64'))))
def db(x):return round(20*math.log10(x+1e-12),2)
def cue(bus,t,kind,target,rate,pan,note,end=None):
 key,left,right=samples[kind];meta=assets[key]
 if key not in memo:
  f=bank/meta['filename']
  a,s=sf.read(f,dtype='float32',always_2d=True);memo[key]=(a,s,sha(f))
 a,s,h=memo[key]
 a=a[round(left*s):round(right*s)]
 if a.shape[1]==1:a=np.repeat(a,2,axis=1)
 n=round(len(a)*fr/s/rate)
 y=signal.resample(a,n,axis=0).astype('float32')
 if end:y=y[:round((end-t)*fr)]
 cut=[60 if kind in ['thump','grid','rise'] else 120,4100 if end else 7600]
 y=signal.sosfilt(signal.butter(2,cut,fs=fr,btype='bandpass',output='sos'),y,axis=0)
 # leave room in the speech band
 y-=.37*signal.sosfilt(signal.butter(1,[1250,3550],fs=fr,btype='bandpass',output='sos'),y,axis=0)
 front,tail=(int(.75*fr),int(1.1*fr)) if end else (80,min(len(y)//3,4400))
 y[:front]*=np.sin(np.linspace(0,np.pi/2,front))[:,None]**2
 y[-tail:]*=np.cos(np.linspace(0,np.pi/2,tail))[:,None]**2
 y*=np.sqrt([1-pan,1+pan])
 y=.7*y+.3*y.mean(1,keepdims=True)
 power=(y*y).mean(axis=1);acc=np.cumsum(np.r_[0,power])
 def energy(n):return np.sqrt(np.maximum((acc[n:]-acc[:-n])/n,0))
 mark=int(energy(480).argmax()+240)
 level=energy(2160).max() if not end else rms(y)
 gain=min(10**(target/20)/level,10**((-32 if end else -17)/20)/abs(y).max())
 y*=gain;start=round(fr*t) if end else round(60*t)*800-mark
 bus[start:start+len(y)]+=y
 vo,_=sf.read(voice,start=max(0,round(t*fr)-7200),frames=14400,dtype='float32')
 events.append(dict(time=round(t,4),frame=round(60*t),type='bed' if end else 'accent',motion=note,sound=kind,id=key,license=meta['license'],stats=meta['freesound_stats'],desc=meta['description'],sha256=h,sample_at=start,source_window=[left,right],duration=round(len(y)/fr,4),peak_window_db=db(energy(2160).max()*gain),voice_near_db=db(rms(vo)),peak_db=db(abs(y).max()),speed=rate,pan=pan,offset_ms=None if end else round(1000*((start+mark)/fr-t),2)))
for name,ls in [('foley',spots),('room',beds)]:
 free();bus=np.zeros((N,2),'f')
 for row in ls:
  if name=='foley':cue(bus,*row)
  else:
   a,b,k,g,r=row;cue(bus,a,k,g,r,0,'环境底声',b)
 p=aud/(name+'.wav')
 assert not p.exists()
 sf.write(p,bus,fr,subtype='PCM_24')
 print(name,len(ls),db(abs(bus).max()),flush=True)
data(aud/'v0016_声画点位.json',sorted(events,key=lambda e:e['time']))
master=aud/'v0016_声画母带.wav'
fc=('[0:a]highpass=f=60,loudnorm=I=-15.5:TP=-2:LRA=9,aresample=48000,asplit=3[vo][a][b];'
'[1:a]highpass=f=110,lowpass=f=12500,equalizer=f=1800:width_type=o:width=1.6:g=-3,volume=-14.5dB[m];'
'[m][a]sidechaincompress=threshold=0.055:ratio=3.5:attack=10:release=320:makeup=1[music];'
'[3:a][b]sidechaincompress=threshold=0.087:ratio=2.5:attack=5:release=155:makeup=1[fx];'
'[vo][music][2:a][fx]amix=inputs=4:normalize=0:dropout_transition=0,'
'alimiter=limit=-1.9dB:attack=5:release=60:latency=1:level=false,'
'loudnorm=I=-14.2:TP=-2:LRA=9:print_format=json,aresample=48000,apad,atrim=end_sample='+str(N)+'[out]')
render([ff,'-nostdin','-n','-hide_banner','-filter_complex_threads','2','-i',voice,'-i',music,'-i',aud/'room.wav','-i',aud/'foley.wav','-filter_complex',fc,'-map','[out]','-ar','48000','-ac','2','-c:a','pcm_s24le',master],'mix16.log',320)
assert sf.info(master).frames==N
render([ff,'-nostdin','-n','-hide_banner','-i',master,'-c:a','libmp3lame','-b:a','320k',mh/'assets/audio/v0016_master.mp3'],'studio-audio.log',120)
print('master',sha(master),flush=True)

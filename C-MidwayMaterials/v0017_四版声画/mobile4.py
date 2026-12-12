from smart import *
from compose import boxes
from check_final import audio
from registry_v16 import lock,write_safe,winpath,rid
import struct,ntpath,datetime,urllib.request,urllib.parse

def summary():
 a=sp.run([ff,'-hide_banner','-nostdin','-i',final],timeout=10,capture_output=True).stderr.decode()
 lines=[l.strip() for l in a.splitlines() if 'Video:' in l or 'Audio:' in l or 'Duration:' in l]
 print(lines,flush=True)
 assert '1080x1920' in lines[1] and '60 fps' in lines[1] and 'h264' in lines[1] and 'aac' in lines[2] and '48000 Hz' in lines[2]
 with final.open('rb')as f:h=f.read(128)
 assert h[4:8]==b'ftyp' and 8<h.find(b'moov')<100
 assert frames(final)==frames(original)==32490
 b=boxes(final)
 offset=b.index(b'stts')
 entries,n,period=struct.unpack_from('>III',b,offset+8)
 assert entries==1 and n==32490 and period==256
 assert original.stat().st_size>final.stat().st_size and final.stat().st_size<100000000
 return lines
def test():
 free()
 lines=summary()
 if not (work/'decode.log').exists():
  step('decode',[ff,'-hide_banner','-nostdin','-xerror','-threads','5','-filter_threads','1','-i',final,'-map','0:v','-an','-vf','vfrdet,scale=180:320:flags=fast_bilinear,blackdetect=d=0.08:pic_th=0.992:pix_th=0.035,freezedetect=n=-65dB:d=1.5','-fps_mode','passthrough','-f','null','-'],650)
 log=(work/'decode.log').read_text()
 assert int(re.findall(r'frame=\s*(\d+)',log)[-1])==32490
 assert 'black_start:' not in log
 holds=list(zip(re.findall(r'freeze_start: ([\d.]+)',log),re.findall(r'freeze_end: ([\d.]+)',log)))
 assert len(holds)==3
 import numpy as np
 hold_check=[]
 for (a,b),(x,y) in zip(holds,[(443.316667,445.566667),(452.766667,454.383333),(538.866667,541.183333)]):
  assert abs(float(a)-x)<.01 and abs(float(b)-y)<.01
  def lumas(file):
   raw=sp.check_output([ff,'-nostdin','-v','error','-xerror','-threads','3','-ss',str(float(a)+.02),'-t',str(float(b)-float(a)-.04),'-i',file,'-map','0:v','-filter_threads','1','-vf','scale=270:480:flags=area,format=gray','-f','rawvideo','-'],timeout=40)
   return np.frombuffer(raw,dtype=np.uint8).reshape(-1,480*270)
  u=lumas(original);e=lumas(final)
  assert len(u)==len(e) and len(u)>85
  def dist(x,y):return float(np.abs(np.subtract(x,y,dtype=np.int16)).mean(axis=1).max())
  audit=dict(start=x,end=y,source_hold_luma_delta=dist(u,u[:1]),encoded_to_source=dist(e,u))
  print(audit,flush=True)
  assert audit['source_hold_luma_delta']<1 and audit['encoded_to_source']<1.8
  hold_check.append(audit)
 if not (v/'v4_mobileaudio.json').exists():audio(final)
 a=json.loads((v/'v4_mobileaudio.json').read_text())
 assert a['minCorr']>.94 and a['maxLagSamples']<=48 and len(a['cue_compare'])==38
 print('verified audio',a['minCorr'],a['maxLagSamples'],flush=True)
 checks={}
 for t in [0.,7.35,12.84,21.65,24.75,28.90,36.87,191.36,278.42,438.32,490.87,497.0,498.32,505.05,514.82,532.42]:
  key='sample'+str(t).replace('.','p')
  if not (work/(key+'.log')).exists():
   cmd=[ff,'-hide_banner','-nostdin','-xerror','-filter_complex_threads','2']
   for f in (final,original):cmd+=['-threads','2','-ss',str(t),'-t','0.4','-i',f]
   cmd+=['-filter_complex','[0:v][1:v]ssim=shortest=1[v]','-map','[v]','-an','-f','null','-']
   step(key,cmd,50)
  m=re.findall(r'All:([.\d]+)',(work/(key+'.log')).read_text())
  assert m,key
  checks[t]=float(m[-1])
 print('SSIM',checks,flush=True)
 res=dict(version='v0017',variant='x264',parent=winpath(original),parent_sha256=files['video'],path=winpath(dest),sha256=sha(final),bytes=final.stat().st_size,frames=32490,seconds=541.5,metadata=lines,source_holds=hold_check,sampled_ssim=checks,faststart=True,source_audio=winpath(wav),wav_sha256=files['audio'],aac_check=a,completed_at=datetime.datetime.now().astimezone().isoformat())
 data(work/'mobile_qa.json',res)
def publish():
 free()
 q=json.loads((work/'mobile_qa.json').read_text())
 assert q['sha256']==sha(final)
 if not dest.exists():
  with final.open('rb') as a,dest.open('xb') as b:shutil.copyfileobj(a,b,2**20)
 assert sha(dest)==q['sha256']
 item=dict(path=ntpath.normpath(winpath(dest)),sha256=q['sha256'],title='v4 手机压制版 · x264',kind='video',id='file-'+rid(dest),bytes=q['bytes'])
 proof=here/'v0017_x264压制回执.json'
 if not proof.exists():data(proof,q)
 assert json.loads(proof.read_text())['sha256']==item['sha256']
 def getrow(obj):
  family=next(y for y in obj['families'] if y['id']==record['id'])
  return next(y for y in family['versions'] if y['version']=='v0017')
 with lock(catalog.with_suffix('.lock')):
  old=catalog.read_bytes()
  root=json.loads(old);row=getrow(root)
  assert any(x['sha256']==q['parent_sha256'] for x in row['files'])
  prev=next((x for x in row['files'] if x['id']==item['id']),None)
  if prev:assert prev==item
  else:
   row['files'].append(item)
   root['revision']+=1
   root['updated_at']=datetime.datetime.now().astimezone().isoformat()
   write_safe(catalog,json.dumps(root,ensure_ascii=False,indent=2),old)
 assert item in getrow(json.loads(catalog.read_text()))['files']
 print('catalog',item,flush=True)
 endpoint='http://127.0.0.1:3955/'+urllib.parse.quote(winpath(dest).replace(':',''))
 for pos in (0,q['bytes']//2,q['bytes']-1024):
  with urllib.request.urlopen(urllib.request.Request(endpoint,headers={'Range':f'bytes={pos}-{pos+1023}'}),timeout=5) as fd,dest.open('rb') as local:
   local.seek(pos)
   assert fd.status==206 and fd.read(1024)==local.read(1024)
 print('3955 OK',winpath(dest),q['completed_at'],flush=True)
if __name__=='__main__':
 if 'test' in sys.argv:test()
 if 'publish' in sys.argv:publish()

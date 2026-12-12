from newrender import *
from mux import payloads,boxes
import struct,ntpath
from registry_v16 import catalog,lock,write_safe,winpath,rid
from review4 import movie,here,folder as family
original=movie
source=src4.with_name(src4.stem+'_x264.mp4')
dest=original.with_name(original.stem+'_x264.mp4')
work=cache/'mobile'
final=work/'v4_mobile.mp4'
fp=work/'v4.ffconcat'
record=next(x for x in json.loads(catalog.read_text())['families'] if x['id']==family)
files={'video':next(f['sha256']for item in record['versions'] if item['version']=='v0017' for f in item['files'] if 'x264' not in f['path']),'audio':json.loads((C/'v0016_调节责任制制作/v0016_x264压制回执.json').read_text())['wav_sha256']}
wav=aud/'v0016_审片终混.wav'
intervals=[(0,772,0),(772,2212,1),(2212,29451,0),(29451,30891,1),(30891,32490,0)]
def step(key,cmd,sec=180):
 print(key,time.ctime(),flush=True)
 render(cmd,'../lab-promo-v4-ceramic/mobile/'+key+'.log',sec,cwd=work)
def parts():
 free()
 assert files['video']==sha(movie)==json.loads((cache/'identity.json').read_text())['movie_sha']
 assert sha(source)=='55c636890dc4423abf7929e5235b10de429e41ee81c8c2f08b756817d5beebf4'
 assert not any(not any(s<=l<r<=e for s,e,rebuild in intervals if rebuild) for l,r,*_ in spans)
 b=boxes(source);k=b.index(b'stss')+8;n=struct.unpack_from('>I',b,k)[0]
 assert all(a+1 in struct.unpack_from('>'+str(n)+'I',b,k+4) for a,_,_ in intervals)
 pre=[ff,'-nostdin','-hide_banner','-n','-xerror','-stats_period','2','-filter_threads','1','-threads','3']
 opts=['-c:v','libx264','-preset','fast','-threads:v','7','-pix_fmt','yuvj420p','-color_range','pc','-colorspace','bt470bg','-profile:v','high','-level:v','4.2','-video_track_timescale','15360','-fps_mode:v','cfr','-b:v','1910k','-maxrate:v','6800k','-bufsize:v','12000k','-x264-params','keyint=480:min-keyint=24:scenecut=50:rc-lookahead=48:ref=3:bframes=4:aq-mode=1:aq-strength=0.85:deblock=1,1:psy-rd=0.5,0.0']
 lines=['ffconcat version 1.0']
 for i,(a,b,redo) in enumerate(intervals):
  tag='seg'+str(i);output=work/(tag+'.mp4')
  if not output.exists():
   seek=['-ss',str(a/60),'-i',movie if redo else source,'-map','0:v:0','-frames:v',str(b-a),'-an']
   if redo:
    if not (work/(tag+'_stats.json')).exists():
     step(tag+'p1',pre+seek+opts+['-pass','1','-passlogfile',tag,'-f','null','-'])
     data(work/(tag+'_stats.json'),dict(start=a,end=b,opts=opts))
    step(tag+'p2',pre+seek+opts+['-pass','2','-passlogfile',tag,'-movflags','+faststart',output],380)
   else: step(tag+'copy',pre+seek+['-c:v','copy','-video_track_timescale','15360',output])
  print(tag,frames(output),output.stat().st_size,flush=True)
  assert frames(output)==b-a
  lines+=["file '"+output.name+"'",'duration %.10f'%((b-a)/60)]
 if not fp.exists():
  with fp.open('x')as f:f.write('\n'.join(lines)+'\n')
 if not final.exists():step('join',pre+['-f','concat','-safe','0','-i',fp,'-i',source,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',final])
 print('bytes',final.stat().st_size,flush=True)
 assert frames(final)==32490 and final.stat().st_size<100000000
def verify():
 a,b=map(payloads,[source,final])
 for l,r,redo in intervals:
  assert (a[l:r]==b[l:r])==(not redo),(l,r)
 def audio(f):return sp.check_output([ff,'-nostdin','-v','error','-i',f,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-'],timeout=60).decode().strip()
 assert audio(source)==audio(final)
 print('unchanged regions and mobile sound verified',flush=True)
if __name__=='__main__':parts();verify()

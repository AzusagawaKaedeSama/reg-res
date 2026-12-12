from newrender import *
from compose import boxes
import struct
film=cache/'film4.mp4'
def join():
 lines=[]
 for line in (v/'output-v3.ffconcat').read_text().splitlines():
  if line.startswith('file '):
   nm=line.split("'")[1]
   p={'take1.mp4':cache/'take0.mp4','take4.mp4':cache/'take1.mp4'}.get(nm,v/nm)
   assert p.is_file()
   line="file '"+p.as_posix()+"'"
  lines.append(line)
 recipe=cache/'v4.ffconcat'
 with recipe.open('x') as f:f.write('\n'.join(lines)+'\n')
 render([ff,'-hide_banner','-nostdin','-n','-xerror','-f','concat','-safe','0','-i',recipe,'-i',src4,'-map','0:v:0','-map','1:a:0','-c','copy','-movflags','+faststart',film],'../lab-promo-v4-ceramic/mux.log',sec=450)
 assert frames(film)==32490
 print('joined',film,film.stat().st_size,flush=True)
def payloads(file):
 free()
 b=boxes(file)
 assert struct.unpack_from('>III',b,b.index(b'stts')+8)==(1,32490,256)
 i=b.index(b'stsz');w,n=struct.unpack_from('>II',b,i+8)
 assert w==0 and n==32490
 sizes=struct.unpack_from(f'>{n}I',b,i+16)
 def tab(key,m):
  i=b.index(key)+8;k=struct.unpack_from('>I',b,i)[0]
  return list(struct.iter_unpack('>'+'I'*m,b[i+4:i+4+4*k*m]))
 chunks=tab(b'stco',1);blocks=tab(b'stsc',3);blocks.append((len(chunks)+1,0,0))
 idx=0;packet=0;frame_hashes=[]
 buf=file.read_bytes()
 for no,(off,)in enumerate(chunks,1):
  while blocks[idx+1][0]<=no:idx+=1
  for _ in range(blocks[idx][1]):
   end=off+sizes[packet]
   h=hashlib.sha256()
   while off<end:
    l=struct.unpack_from('>I',buf,off)[0];off+=4
    if buf[off]&31 in (1,5):h.update(buf[off:off+l])
    off+=l
   assert off==end and h.digest()!=hashlib.sha256().digest()
   frame_hashes.append(h.digest())
   packet+=1
 assert packet==32490
 return frame_hashes
def audit():
 assert sha(src4)=='64b53664fe595fd7516b3c9bf097da92b6ec876b54441f8763c5a7f7a078aae2'
 a,b=map(payloads,(src4,film))
 changed=[i for i,(x,y) in enumerate(zip(a,b)) if x!=y]
 outside=[i for i in changed if not any(l<=i<r for l,r,*_ in spans)]
 print('diff',len(changed),len(outside),outside[:6],flush=True)
 assert not outside and len(changed)>1200
 def audio(f):
  return sp.check_output([ff,'-nostdin','-v','error','-i',f,'-map','0:a:0','-c','copy','-f','hash','-hash','sha256','-'],timeout=90).decode().strip()
 x=audio(src4)
 assert x==audio(film)
 result=dict(changed_vcl_samples=len(changed),verified_unchanged_outside=30990,spans=spans,audio_match=x,movie_sha=sha(film))
 print(result,flush=True);data(cache/'identity.json',result)
if __name__=='__main__':
 if 'join' in sys.argv:join()
 if 'audit' in sys.argv:audit()
 if 'decode' in sys.argv:
  from check_final import video
  video(film)

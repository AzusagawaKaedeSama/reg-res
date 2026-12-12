from sequence import *
import struct
def boxes(file):
 with open(file,'rb') as f:
  while True:
   x=f.read(8)
   if not x:break
   n,b=struct.unpack('>I4s',x)
   if n==1:n=struct.unpack('>Q',f.read(8))[0]-8
   if b==b'moov':return f.read(n-8)
   assert n>=8
   f.seek(n-8,1)
 raise RuntimeError(file)
def frames(p):
 b=boxes(p);return struct.unpack_from('>I',b,b.index(b'stsz')+12)[0]
def sourceClip(x):
 if x in ['peak','shift']:return v/(x+'.mp4')
 if x.startswith('v11'):return next((mh/'assets/media').glob(x+'*'))
 return raw/(x+'.mp4')
def section(i,tag):
 l,r,start,end,code=config[i]
 begin=round(start*60);n=round(end*60)-begin
 nm=tag+str(i);p=v/(nm+'.mp4')
 if p.exists():
  assert frames(p)==r-l
  return p
 args=[ff,'-hide_banner','-nostdin','-n','-ss',str(l/60),'-threads','2','-i',src]
 filters=['[0:v]trim=end_frame=%d,settb=1/60,setpts=N,scale=in_range=pc:out_range=tv,format=yuv420p[orig]'%(r-l)]
 moves=[['solar','v11_01','dusk'],['peak'],['factory'],['v11_17'],['shift'],['harbor','home']][i]
 for idx,name in enumerate(moves,1):
  args+=['-threads','2','-i',sourceClip(name)]
  full=name in ('peak','shift')
  filters.append(f'[{idx}:v]scale=1080:1920:in_range='+('pc' if full else 'tv')+':out_range=tv:flags=bicubic,setsar=1,format=yuv420p,'+('framerate=fps=60:flags=0,' if not full and name!='v11_17' else 'fps=60,')+'tpad=stop_mode=clone:stop_duration=1.5,trim=end_frame='+str(n)+f',settb=1/60,setpts=N[p{idx}]')
 prev='[p1]'
 fades=[[(5.09,.80),(9.61,.73)],[],[],[],[],[(6.95,.75)]][i]
 for ix,(at,dur) in enumerate(fades,2):
  m=f'[b{ix}]'
  filters.append(f'[p{ix}]format=yuva420p,fade=t=in:d={dur}:alpha=1,setpts=PTS+{round(60*at)}[f{ix}]')
  filters.append(prev+f'[f{ix}]overlay=eof_action=repeat:shortest=0,settb=1/60,setpts=N'+m)
  prev=m
 feed=prev+'trim=end_frame='+str(n)+',settb=1/60,setpts=N,'
 if i==3:
  # preserve the original chart above and the full subtitles below
  feed+="crop=1080:846:0:514,format=yuva420p,split[cloud][alpha];[alpha]alphaextract,geq=lum='255*min(1,min(Y/171,(H-Y)/163))'[mask];[cloud][mask]alphamerge,"
 else:feed+=subtitle(code)+',format=yuva420p,'
 if i==5:
  feed+='fade=t=out:s=831:n=40:color=0xEDF3EF,'
 intro=[0,12,22,40,13,16][i]
 if intro:feed+=f'fade=t=in:s=0:n={intro}:alpha=1,'
 outro=[11,12,11,33,12,5][i]
 feed+=f'fade=t=out:s={n-outro}:n={outro}:alpha=1,settb=1/60,setpts=PTS+{begin-l}[fg]'
 filters.append(feed)
 filters.append('[orig][fg]overlay=y='+str(514 if i==3 else 0)+":enable='gte(n,1)':eof_action=pass:repeatlast=0,scale=in_range=tv:out_range=pc,format=yuv420p,setrange=pc[screen]")
 args+=['-filter_complex_threads','3','-filter_complex',';'.join(filters),'-map','[screen]','-an','-frames:v',str(r-l),'-c:v','libx264','-preset','veryfast','-crf','15','-threads','4','-pix_fmt','yuv420p','-color_range','pc','-colorspace','bt470bg','-r','60','-video_track_timescale','15360','-g','150','-bf','3','-movflags','+faststart',p]
 print(nm,'start',time.ctime(),flush=True)
 render(args,nm+'.log',620,cwd=here)
 assert frames(p)==r-l,(frames(p),r-l)
 print(nm,'complete',time.ctime(),flush=True);return p
def copy(a,b):
 p=v/f'keep{a}-{b}.mp4'
 if not p.exists():
  render([ff,'-v','error','-nostdin','-n','-ss',str(a/60),'-i',src,'-map','0:v:0','-frames:v',str(b-a),'-c:v','copy',p],p.stem+'.log')
 assert frames(p)==b-a,(a,b,frames(p))
 return p
def assemble(lst,nm):
 a=0;clips=[]
 for i,(l,r,*other) in enumerate(config):
  if l>a:clips.append((a,l,copy(a,l)))
  clips.append((l,r,section(i,lst[i])))
  a=r
 if a<32490:clips.append((a,32490,copy(a,32490)))
 recipe=v/(nm+'.ffconcat')
 with recipe.open('x') as f:
  print('ffconcat version 1.0',file=f)
  for a,b,p in clips:print(f"file '{p.name}'\nduration {(b-a)/60:.10f}",file=f)
 print('mux',time.ctime(),flush=True)
 o=v/(nm+'.mp4')
 render([ff,'-hide_banner','-nostdin','-n','-f','concat','-safe','0','-i',recipe,'-i',aud/'v0016_声画母带.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-threads','2','-movflags','+faststart',o],nm+'.log',420)
 assert frames(o)==32490
 print('done',o.stat().st_size,flush=True)
if __name__=='__main__':
 for j in sys.argv[1:]:
  if j=='assemble':assemble(['take']*6,'output-v3')
  else:section(int(j),'take')

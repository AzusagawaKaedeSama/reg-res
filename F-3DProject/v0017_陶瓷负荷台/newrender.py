from cpu import isolate
isolate()
from studio import *
from compose import frames,subtitle
folder=Path(__file__).resolve().parent
cache=v.parent/'lab-promo-v4-ceramic'
src4=out/'v0016_调节责任制_v3审片.mp4'
# Shots are cut at the same keyframes as the v3 master.
spans=[(1250,1750,21.56,28.94,'rise'),(29470,30470,493.10,506.70,'balance')]
def draw(i,first,count,ss,args,tag,binary='board'):
 free()
 with (folder/'days.txt').open('rb')as fd:
  s=sp.Popen([cache/binary,str(i),str(first),str(count),str(ss)],stdin=fd,stdout=sp.PIPE)
  try:render(args,'../lab-promo-v4-ceramic/'+tag+'.log',sec=875,cwd=folder,stdin=s.stdout)
  finally:s.stdout.close()
  assert s.wait(6)==0
srcargs=['-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-framerate','60','-i','-']
def preview(i,t,prefix,binary='board',size=450):
 l,r,a,b,name=spans[i];key=prefix+str(i)+'f'+str(t)
 args=[ff,'-nostdin','-hide_banner','-n',*srcargs,'-filter_threads','1','-vf',f'settb=1/60,setpts={t},'+subtitle(name)+f',scale={size}:-2:flags=lanczos','-frames:v','1','-threads','1','-q:v','2',cache/(key+'.jpg')]
 draw(i,t,1,2,args,key,binary)
 print(key,flush=True)
def full(i,prefix,binary='board'):
 l,r,a,b,name=spans[i]
 key=prefix+str(i);p=cache/(key+'.mp4')
 first=round(a*60);N=round(b*60)-first
 # Use the v2 layer before and after the new scene to avoid double transitions over the v3 titles.
 args=[ff,'-nostdin','-hide_banner','-n','-ss',str(l/60),'-threads','2','-i',src,*srcargs]
 graph=(f'[0:v]trim=end_frame={r-l},settb=1/60,setpts=N,scale=in_range=pc:out_range=tv,format=yuv420p[prev];'
  f'[1:v]settb=1/60,setpts=N,format=yuv420p,'+subtitle(name)+f',format=yuva420p,fade=t=in:s=0:n=12:alpha=1,fade=t=out:s={N-12}:n=12:alpha=1,settb=1/60,setpts=PTS+{first-l}[new];'
  '[prev][new]overlay=eof_action=pass:repeatlast=0,scale=in_range=tv:out_range=pc,format=yuv420p,setrange=pc[complete]')
 args+=['-filter_complex_threads','2','-filter_complex',graph,'-map','[complete]','-an','-frames:v',str(r-l),'-c:v','libx264','-preset','fast','-crf','15','-threads','4','-pix_fmt','yuvj420p','-color_range','pc','-colorspace','bt470bg','-r','60','-video_track_timescale','15360','-g','150','-bf','3','-movflags','+faststart',p]
 print('start',name,time.ctime(),flush=True)
 draw(i,0,N,2,args,key,binary)
 assert frames(p)==r-l
 print('done',name,time.ctime(),flush=True)
if __name__=='__main__':
 for q in sys.argv[1:]:
  i,f=map(int,q.split(':'));preview(i,f,'p')

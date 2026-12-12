from studio import *
free()
for k in (0,1):
 name=['peak','shift'][k]
 N=[430,790][k]
 if 'proof' in sys.argv:name+='test'; N=1
 if (v/(name+'.mp4')).exists(): continue
 with (here/'hour.txt').open('rb') as file:
  gen=sp.Popen([v/'sculpt',str(k),str(289 if N==1 else 0),str(N)],stdin=file,stdout=sp.PIPE,**win)
  try:
   render([ff,'-v','warning','-nostdin','-n','-f','rawvideo','-pix_fmt','rgb24','-s','2160x2220','-r','60','-i','-','-filter_threads','2','-vf','scale=1080:1110:flags=lanczos:out_range=pc,pad=1080:1920:0:398:0x061720,format=yuv420p','-color_range','pc','-c:v','libx264','-preset','veryfast','-crf','14','-threads','3',v/(name+'.mp4')],name+'.log',620,stdin=gen.stdout)
  finally:gen.stdout.close()
  assert gen.wait(5)==0
  print(name,N,flush=True)

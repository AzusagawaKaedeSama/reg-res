from cpu import isolate
isolate()
from sequence import *
here=Path(__file__).resolve().parent
cache=v.parent/'lab-promo-v4-ceramic'
from fontTools.ttLib import TTFont
F={}
for k,n in [('DIN','DIN-Bold*'),('Alibaba','AlibabaPuHuiTi*')]:
 f=TTFont(next(fontdir.glob(n)))
 F[k]=f.getBestCmap(),f['hmtx'],f['hhea'].ascent-f['hhea'].descent
def check(width):
 high=[]; low=[];checked=0;frames=0
 z=min(width/1080,1230/1920);offset=(width-z*1080)*.5
 for q in here.glob('*_boxes.json'):
  if q.name=='lake_boxes.json':continue
  spans={}
  for a,b,x,y,sz,s,al,gap,face in json.loads(q.read_text()):
   name='DIN' if face=='DIN' else 'Alibaba'
   cmap,m,h=F[name]
   plain=re.sub(r'{[^}]*}', '',s)
   total=0
   for c in plain:
    if ord(c) not in cmap:
     low.append([name,c]);total+=sz*.8;continue
    total+=sz*m[cmap[ord(c)]][0]/h+gap
   left=x-total*{4:0,5:.5,6:1}[al]
   box=(left,y-sz*.53,left+total,y+sz*.53)
   if left<46 or left+total>1034 or box[1]<65 or box[3]>1800 or offset+left*z<0 or (left+total)*z+offset>width:high.append([q.stem,'bounds',plain])
   for t in range(a,b):
    for (X,Y,R,D),old in spans.setdefault(t,[]):
     if min(R,box[2])-max(X,box[0])>3 and min(D,box[3])-max(Y,box[1])>3:
      high.append([q.stem,'overlap',old,plain])
    spans[t].append((box,plain));checked+=1
  frames+=len(spans)
 result=dict(test='ASS glyph advance and simultaneous text bounds in letterboxed 9:16 video',viewport=[width,1230],activeFrames=frames,checks=checked,high=[list(i)for i in set(map(tuple,high))],fontFallbacks=[list(i)for i in set(map(tuple,low))])
 print(result)
 assert not high
 data(cache/f'video_type_{width}.json',result)
for w in (950,1280):check(w)

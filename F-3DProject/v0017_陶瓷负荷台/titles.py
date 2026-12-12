from art import *
import json
from pathlib import Path
root=Path(__file__).resolve().parent
green='1B7458'; resin='BD5336'; ink='18342F'; quiet='4E6D64'
def face(name,stage):
 end=stage.n
 alt=name=='balance'
 stage.text(16,end-18,80,182,42,'十日净负荷示意',quiet,space=4,fade=(370,295))
 if not alt:
  stage.text(25,end-18,75,302,84,'傍晚，净负荷攀升',ink,fade=(395,290))
  for y,x,s,c,st in [(425,83,'午间宽裕',green,43),(425,413,'傍晚吃紧',resin,85)]:
   stage.text(st,end-18,x+45,y,48,s,c,fade=(325,265))
   for f in range(st,end-18):
    a=ph(f,st,st+20)*(1-ph(f,end-34,end-18))
    stage.rect(f,f+1,2,x,y-12,x+25,y+13,c,a)
 else:
  for j,(start,finish,key,action) in enumerate([(28,163,'储能','午间充电'),(163,333,'工商业','错开工序'),(333,536,'市场','衔接替量与调量'),(536,end-17,'多方参与','提前分担调节')]):
   stage.text(start,finish,75,306,79,key+'  '+r'{\1c'+asscolor(green)+'}'+action,ink,fade=(215,210))
  for f in range(26,end-19):
   a=ph(f,24,64)*(1-ph(f,end-50,end-20))
   for j in range(3):
    left=81+j*305
    stage.rect(f,f+1,1,left,440,left+286,445,'AFBFB6',a*.74)
    k=ph(f,[41,163,333][j],[146,303,513][j])
    if k>.01:stage.rect(f,f+1,2,left,439,left+286*k,446,green,a)
 cap=7 if alt else 1
 text=(st_src/'lib/timeline_full_v13.ts').read_text()
 when=float(re.search(f'act{cap}Start: ([0-9.]+)',text)[1])
 cues=text.split(f'V12_ACT{cap}_CAPTIONS: CaptionCue[] = [')[1].split('];')[0]
 for left,right,words,hi in re.findall(r'start: ([0-9.]+), end: ([0-9.]+), text: "([^"]*)"(?:, highlight: "([^"]*)")?',cues):
  a=max(0,round((when+float(left))*60)-stage.a);b=min(end,round((when+float(right))*60)-stage.a)
  if a>=b:continue
  body=words
  if hi:body=words.replace(hi,'{\\1c'+asscolor(green)+'}'+hi+'{\\1c'+asscolor(ink)+'}')
  stage.text(a,b,540,1507,min(51,round(1040/len(words))),body,ink,5,fade=(64,54),style=r'\bord1.3\3c&HF7F9F5&\blur0.88')
 with (root/(name+'.ass')).open('x',encoding='utf8') as f:f.write(header+'\n'.join(stage.rows)+'\n')
 data(root/(name+'_boxes.json'),stage.bounds)
st_src=st
if __name__=='__main__':
 face('rise',Titles(21.56,28.94))
 face('balance',Titles(493.10,506.70))

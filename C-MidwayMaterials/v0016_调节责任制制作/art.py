from studio import *
teal='6AEDD0';ivory='FFF9E9';amber='FFB674';silver='BCD7D3';dark='081F2B'
font='Alibaba PuHuiTi 3.0 105 Heavy';din='DIN'
def smooth(x):
 x=max(0,min(1,x));return x*x*(3-2*x)
def ph(t,a,b):return smooth((t-a)/(b-a))
def timecode(f):
 cs=round(100*f/60)
 return f'{cs//360000}:{cs//6000%60:02}:{cs//100%60:02}.{cs%100:02}'
def asscolor(s):
 return '&H'+s[4:]+s[2:4]+s[:2]+'&'
header="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.601
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Label,Alibaba PuHuiTi 3.0 105 Heavy,48,&H00FFFFFF,&H00FFFFFF,&H300D1515,&H70051515,0,0,0,0,100,100,0,0,1,0,0,5,0,0,0,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
class Titles:
 def __init__(self,start,end):
  self.a=round(start*60);self.b=round(end*60);self.n=self.b-self.a
  self.rows=[];self.bounds=[]
 def at(self,f):return (f+self.a)/60
 def row(self,a,b,z,style,body):
  a=max(0,a);b=min(b,self.n)
  if b>a:self.rows.append(f'Dialogue: {z},{timecode(a)},{timecode(b)},Label,,0,0,0,,{{{style}}}{body}')
 def text(self,a,b,x,y,sz,body,clr=ivory,align=4,face=font,space=0,fade=(0,0),style='',z=4):
  tag=r'\an%d\pos(%d,%d)\fn%s\fs%d\fsp%d\1c%s\fad(%d,%d)'%(align,x,y,face,sz,space,asscolor(clr),*fade)
  self.row(a,b,z,tag+style,body)
  self.bounds.append([a,b,x,y,sz,body,align,space,face])
 def line(self,a,b,z,shape,color,opacity=1):
  if opacity<=0:return
  self.row(a,b,z,r'\an7\pos(0,0)\bord0\shad0\1c%s\alpha&H%02X&\p1'%(asscolor(color),round(255*(1-min(1,opacity)))),shape)
 def rect(self,a,b,z,l,t,r,d,color,opacity=1):
  self.line(a,b,z,'m %d %d l %d %d %d %d %d %d'%(l,t,r,t,r,d,l,d),color,opacity)
 def shade(self,knots,color=dark,a=0,b=5000):
  for (p,u),(q,vv) in zip(knots,knots[1:]):
   for y in range(p,q,6):
    op=u+(vv-u)*(y-p)/(q-p)
    if op>0:self.rect(a,b,0,0,y,1080,min(q,y+6),color,op)
 def captions(self,act):
  t=(st/'lib/timeline_full_v13.ts').read_text()
  start=float(re.search(f'act{act}Start: ([0-9.]+)',t)[1])
  lines=t.split(f'V12_ACT{act}_CAPTIONS: CaptionCue[] = [')[1].split('];')[0]
  for l,r,words,hi in re.findall(r'start: ([0-9.]+), end: ([0-9.]+), text: "([^"]*)"(?:, highlight: "([^"]*)")?',lines):
   a=max(0,round((start+float(l))*60)-self.a)
   b=min(self.n,round((start+float(r))*60)-self.a)
   if b<=a:continue
   text=words
   if hi:text=words.replace(hi,'{\\1c'+asscolor(teal)+'}'+hi+'{\\1c'+asscolor(ivory)+'}')
   self.text(a,b,540,1510,min(48,round(1000/len(words))),text,ivory,5,fade=(58,55),style=r'\bord1.4\blur1.0\shad2',z=8)
 def price(self):
  self.shade([(0,.91),(250,.85),(515,.68),(920,0),(1100,0),(1610,.74),(1920,.9)])
  self.text(0,590,79,192,55,'正午的现货电价',ivory,space=4,fade=(290,280))
  self.text(0,590,982,381,43,'元 / 千瓦时',silver,6,fade=(290,280))
  for i in range(590):
   t=self.at(i)
   val=.32*(1-ph(t,2.4,5.2))-.05*ph(t,5.5,7.6)-.15*ph(t,7.76,9.05)
   k=ph(t,.04,.67)*(1-ph(t,9.39,9.82))
   if k>0:
    body=('−' if val<-.005 else '')+format(abs(val),'.2f')
    self.text(i,i+1,72,349+24*(1-k),241,body,amber if val<-.005 else teal,4,din,style=r'\b900\alpha&H%02X&'%round(255*(1-k)))
    if t>=4.57:self.rect(i,i+1,2,88,477,88+906*ph(t,4.57,5.24),479,silver,.75*k)
  for n,(a,b) in enumerate([('山东','−0.10'),('四川','−0.05'),('浙江','−0.20')]):
   self.text(304+n*23,590,88+n*310,547,44,a,ivory,fade=(270,280))
   self.text(309+n*23,590,194+n*310,547,61,b,amber,4,din,fade=(270,280),style=r'\b700')
  self.text(595,815,540,216,85,'傍晚降临',ivory,5,space=8,fade=(430,240))
  self.text(615,815,540,326,43,'16:00 — 20:00  用电高峰窗口',amber,5,space=2,fade=(370,240))
  self.captions(1)
 def stone(self,tail=False):
  if not tail:
   self.text(20,self.n-18,85,210,42,'福建冬季   /   净负荷示意',silver,space=2,fade=(350,390))
   self.text(35,self.n-18,79,342,86,'傍晚，负荷攀升',ivory,fade=(440,410))
   self.text(62,self.n-18,87,471,43,'午间富余',teal,fade=(380,340))
   self.text(114,self.n-18,369,471,43,'傍晚吃紧',amber,fade=(380,340))
   self.captions(1)
  else:
   self.text(21,self.n-18,83,210,43,'调节责任制   /   移峰示意',silver,space=2,fade=(340,320))
   for j,(a,b,s1,s2) in enumerate([(32,161,'储能','午间充电'),(161,329,'工商业','错开工序'),(329,536,'市场','衔接替量与调量'),(536,self.n-26,'多方参与','提前分担调节')]):
    self.text(a,b,80,351,79,s1+'  '+r'{\1c'+asscolor(teal)+'}'+s2,ivory,fade=(250,220))
   for i in range(26,self.n-20):
    k=ph(i,24,70)*(1-ph(i,self.n-53,self.n-21))
    for j in range(3):
     x=86+j*299
     self.rect(i,i+1,2,x,470,x+284,473,silver,.35*k)
     p=ph(i,[33,161,329][j],[154,320,533][j])
     if p>0:self.rect(i,i+1,3,x,468,x+284*p,474,teal,.94*k)
   self.captions(7)
 def plant(self):
  self.shade([(0,.88),(224,.63),(548,0),(720,0),(1036,.77),(1313,.92),(1700,.65),(1920,.68)])
  self.text(16,self.n-18,84,194,65,'聚合商与虚拟电厂',ivory,fade=(460,280))
  self.text(44,self.n-20,94,986,40,'企业用电曲线示例',silver,fade=(350,200))
  self.text(304,self.n-18,980,985,42,'一道工序提前 7 小时',teal,6,fade=(250,250))
  def curve(h,s):
   return 1324-295*(.21+.23*ph(h,6,7)-.1*ph(h,11,12)+.11*ph(h,14,15)-.21*ph(h,20,21)+.4*(ph(h,s,s+.55)-ph(h,s+2,s+2.55)))
  for h in range(0,25,6):self.text(51,self.n-18,106+h*36,1374,32,f'{h}:00',silver,5,din,fade=(400,310))
  for f in range(40,self.n-12):
   t=self.at(f)-359.031;amt=ph(t,78.78,80.59);s=17.5-amt*7
   k=ph(f,40,93)*(1-ph(f,self.n-45,self.n-12)); draw=ph(t,74.44,78.85)
   self.rect(f,f+1,1,106,1324,970,1326,silver,.57*k)
   self.rect(f,f+1,2,106+s*36,1064,106+(s+2.5)*36,1324,teal,.17*k*ph(t,78.12,78.82))
   points=[(106+round(i*4.5),round(curve(i/8,s))) for i in range(1+int(draw*192))]
   if len(points)<2:continue
   shape='m %d %d l '%points[0]+' '.join('%d %d'%p for p in (points[1:]+[(x,y+6) for x,y in reversed(points)]))
   self.line(f,f+1,3,shape,teal,k)
   x,y=points[-1]
   self.rect(f,f+1,4,x-5,y-2,x+6,y+9,ivory,k)
  self.captions(6)
 def close(self):
  self.shade([(0,.65),(505,.29),(920,0),(1140,0),(1680,.30),(1920,.64)])
  for a,b,l1,l2 in [(29,296,'电力互替品','是市场范式变革'),(299,568,'打通多时间尺度','让调节主体成长'),(570,806,'欢迎交流合作','让用电更低碳灵活')]:
   self.text(a,b,81,224,61,l1,ivory,space=4,fade=(490,400))
   self.text(a+15,b,77,348,86,l2,ivory if a!=570 else 'FFE2AB',space=3,fade=(550,400))
   for i in range(a,b):
    k=ph(i,a+4,a+60)*(1-ph(i,b-25,b))
    self.rect(i,i+1,3,86,465,87+193*k,471,amber,k)

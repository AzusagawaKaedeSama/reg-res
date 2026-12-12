from art import *
config=[(0,1000,0,14.16,'price'),(1250,1750,21.56,28.94,'peak'),(25820,26570,432.93,440.39,'plant'),(27570,28320,463.13,470.44,'lake'),(29470,30470,493.10,506.70,'shift'),(31220,32105,520.07,534.70,'close')]
fontdir=mh/'assets/fonts'
def titles(code):
 left,right,a,b,title=config[code]
 t=Titles(a,b)
 if code==0:t.price()
 if code==1:t.stone()
 if code==2:t.plant()
 if code==4:t.stone(True)
 if code==5:t.close()
 return t
def prepare(path):
 for i in range(6):
  title=config[i][-1];t=titles(i)
  (path/(title+'.ass')).open('x',encoding='utf8').write(header+'\n'.join(t.rows)+'\n')
  data(path/(title+'_boxes.json'),t.bounds)
def subtitle(name):
 return "ass=filename="+name+".ass:fontsdir='"+str(fontdir).replace(':','\\:')+"'"
def one(i,name,filename,sec,stamp):
 start=config[i][2]
 ctx=round(60*(stamp-start))
 args=[ff,'-v','error','-nostdin','-n','-ss',str(sec),'-threads','2','-i',filename,'-filter_threads','2','-vf',f'scale=1080:1920,settb=1/60,setpts={ctx},'+subtitle(name)+',scale=405:720','-frames:v','1','-q:v','2','-threads','2',v/f'{name}{stamp}.jpg']
 run(args,cwd=here)
if __name__=='__main__':
 prepare(here)
 for i,s,l,t in [(0,'solar',2,2),(0,'solar',4.6,8.8),(0,'dusk',2,11.5),(1,'peak',3.5,24.8),(2,'factory',4.9,438.9),(4,'shift',7,500),(5,'harbor',3,524),(5,'home',5,532)]:
  f=(raw if s not in ('peak','shift') else v)/(s+'.mp4')
  one(i,config[i][-1],f,l,t)

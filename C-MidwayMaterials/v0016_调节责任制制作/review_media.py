from compose import *
import ntpath
from datetime import datetime
R=Path('E:/AgentData/ReviewHub' if os.name=='nt' else '/mnt/e/AgentData/ReviewHub')
movie=out/'v0016_调节责任制_v3审片.mp4'
art=out/'v0016_声画精修.review.json'
def winpath(p):
 s=str(p)
 if s.startswith('/mnt/'):s=s[5].upper()+':'+s[6:]
 return s.replace('\\','/')
def rid(p):return hashlib.sha256(ntpath.normpath(winpath(p)).lower().encode()).hexdigest()[:16]
card='review-'+rid(art)
folder='lab-market-summary-20261029'
videoid='file-'+rid(movie)
intro=[
 (7.58,'正午现货电价','光伏板的反光沿栅线移动，价格落到零时有一次机械轻响。'),
 (11.76,'傍晚降临','从光伏阵列接到傍晚输电塔，电流底声在进入图表前淡出。'),
 (24.84,'傍晚高峰','负荷按半小时分组，镜头由斜俯转向柱面。晚峰抬升时，音色由暗转亮。'),
 (436.60,'企业工序调整','镜头从交易桌转向生产现场，曲线在画面下部展开。工序前移时，声音向左收。'),
 (468.15,'年度蓄能计划','水库出现在年度曲线下方，月度曲线出现前淡出。'),
 (501.13,'移峰示意','回到同一座负荷模型，三次调整前后总量一致。扣合声标记替量和调量的衔接。'),
 (523.84,'结语上半段','保留出镜时段，临时用暮色港口承接研究结论。'),
 (532.46,'结语下半段','由码头暖光过渡到城市与窗灯，留出安静的收尾。')]
cueJump=[(3.65,'零电价'),(22.35,'晚峰'),(194.85,'高峰与低谷'),(244.5,'棱镜分光'),(259.7,'吊具与箱体'),(307.77,'100 到 56'),(436.83,'工序前移'),(493.28,'移峰'),(520.06,'结语')]
def grab(f,p,t,width=1080):
 if p.exists():
  assert p.stat().st_size>1000
  return
 run([ff,'-v','error','-n','-threads','2','-ss',str(t),'-i',f,'-filter_threads','1','-vf',f'scale={width}:-2','-frames:v','1','-threads','1',p],dur=35)
def prep():
 free();out.mkdir(parents=True,exist_ok=True)
 current=v/'output-v3.mp4'
 assert frames(current)==32490
 if not movie.exists():
  with current.open('rb') as a,movie.open('xb') as b:shutil.copyfileobj(a,b,4*1024*1024)
 assert sha(movie)==sha(current)
 print('mp4',movie,videoid,flush=True)
 poster=out/'v0016_封面帧.png'
 grab(movie,poster,0)
 items=[]
 for i,(ts,title,sub) in enumerate(intro):
  free()
  item={'id':f'v0016-{i}','no':i+1,'title':f'{int(ts//60):02d}:{ts%60:05.2f}  '+title,'sub':sub}
  for label,f,k in [('v2',src,'media'),('v3',movie,'compare')]:
   p=out/f'{label}_{i:02}.png'
   grab(f,p,ts)
   item[k]={'src':winpath(p),'w':1080,'h':1920,'label':label}
  items.append(item)
  print(i,title,flush=True)
 manifest=dict(schema='review.v1',mode='view',layout='compare',version='v0016',title='声画精修',scoring={'scale':7,'dims':['综合']},items=items,
 introVideo={'src':winpath(movie),'poster':winpath(poster),'title':'调节责任制 · v3 审片','prompt':'选一个声音落点试听，或从片头连续播放。','cues':[{'at':a,'label':b}for a,b in [cueJump[i] for i in (0,1,2,4,6,7)]]})
 if not art.exists():data(art,manifest)
 assert json.loads(art.read_text())==manifest
 grab(movie,v/(card+'.png'),0,504)
 print(card,videoid,flush=True)
if __name__=='__main__':prep()

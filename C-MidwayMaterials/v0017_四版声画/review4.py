from mux import film,cache,src4,base,C,sha,data,frames,v,free,sp,ff,shutil,Path,sys,json,mh
from review_media import R,winpath,rid,grab,folder
import registry_v16 as reg
from registry_v16 import lock,write_safe,catalog
from readback import fetch
import ntpath,datetime as dt
here=Path(__file__).resolve().parent
stage=base/'F-3DProject/v0017_陶瓷负荷台'
out=base/'E-AePrOutput/v0017_第四版审片'
movie=out/'v0017_调节责任制_v4审片.mp4'
art=out/'v0017_柱阵动效.review.json'
receipt=here/'v0017_核验回执.json'
card='review-'+rid(art)
reg.movie,reg.art,reg.out,reg.card=movie,art,out,card
intro=[
 (22.49,'十日分布','横向为一天中的时刻，纵深为十个不同的示意日。'),
 (24.00,'午间低谷','绿色标出净负荷低谷，各日的谷深和宽度都有差异。'),
 (25.90,'晚峰显现','视线逐渐放低，橙红色高峰在不同的时刻升起。'),
 (27.83,'侧看峰谷','从柱侧看十天的峰值、峰宽和时刻。'),
 (494.85,'储能充电','绿色低谷逐渐抬高，对应午间充电。'),
 (497.00,'错开工序','一部分需求从高峰移到午间，各日分别调整。'),
 (500.55,'市场衔接','随着替量与调量的衔接，晚峰回落。'),
 (504.65,'调节结果','高峰与低谷的差距缩小，保留各日差异。')]
cueJump=[(21.45,'柱阵升起'),(24.0,'晚峰'),(493.10,'储能'),(497.0,'工序调整'),(500.55,'市场衔接'),(504.65,'调节结果')]
def load(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def prep():
 free()
 ident=load(cache/'identity.json')
 assert frames(film)==32490 and sha(film)==ident['movie_sha']
 if not movie.exists():
  with film.open('rb')as a,movie.open('xb')as b:shutil.copyfileobj(a,b,2**22)
 assert sha(movie)==ident['movie_sha']
 print(movie,card,flush=True)
 poster=out/'v0017_封面帧.png'
 grab(movie,poster,0)
 items=[]
 for i,(ts,title,sub) in enumerate(intro):
  free()
  item={'id':f'v0017-{i}','no':i+1,'title':f'{int(ts//60):02d}:{ts%60:05.2f}  '+title,'sub':sub}
  for label,f,k in [('v3',src4,'media'),('v4',movie,'compare')]:
   p=out/f'{label}_{i:02}.png'
   grab(f,p,ts)
   item[k]={'src':winpath(p),'w':1080,'h':1920,'label':label}
  items.append(item)
 manifest=dict(schema='review.v1',mode='view',layout='compare',version='v0017',title='柱阵动效',scoring={'scale':7,'dims':['综合']},items=items,
 introVideo={'src':winpath(movie),'poster':winpath(poster),'title':'调节责任制 · v4 审片','prompt':'点时间标记回看两段负荷变化，向下可逐帧对照 v3 和 v4。','cues':[{'at':a,'label':b}for a,b in cueJump]})
 if not art.exists():data(art,manifest)
 assert load(art)==manifest
 grab(movie,v/(card+'.png'),25.9,504)
 print(len(items),card,flush=True)
def complete():
 comp=load(cache/'identity.json');scan=load(v/'film4video.json')
 assert scan['checked']==32490 and scan['seconds']==541.5 and not scan['black'] and not scan['white'] and not scan['flashes'] and not any(r-l>=90 for l,r in scan['static_045'])
 qa=[load(cache/f'video_type_{w}.json')for w in (950,1280)]
 assert all(not r['high'] and not r['fontFallbacks'] for r in qa)
 days=load(stage/'days.json')
 assert all(d['max_delta']<1e-10 for d in days['days'])
 assert sha(movie)==comp['movie_sha']
 http=[fetch(movie,i) for i in (0,movie.stat().st_size//2,movie.stat().st_size-512)]
 assert all('bytes' in x for x in http)
 for item in load(art)['items']:
  for k in ('media','compare'):fetch(out/Path(item[k]['src']).name)
 fetch(art)
 print(http,flush=True)
 if not receipt.exists():data(receipt,dict(version='v0017',completed_at=dt.datetime.now().astimezone().isoformat(),parent=winpath(src4),movie=winpath(movie),sha256=sha(movie),bytes=movie.stat().st_size,comparison=comp,decode=scan,layout=qa,http=http,days=days['days'],data_note=days['note'],card=card,entry=winpath(mh/'src/project.ts')))
def delivery():
 j=json.loads(receipt.read_text())
 files=[]
 for p,title,kind in [(movie,'调节责任制 v4 三维精修','video')]:
  assert p.is_file()
  files.append(dict(path=ntpath.normpath(winpath(p)),title=title,kind=kind,sha256=sha(p),id='file-'+rid(p),bytes=p.stat().st_size))
 assert files[0]['sha256']==j['sha256']
 record={'version':'v0017','parent_version':'v0016','completed_at':j['completed_at'],'completed_time_source':'v0017 核验回执','source_manifest':winpath(receipt),'source_thread':'01a26887-396c-7471-b6ca-acfe1c57203a','review_id':card,'review_url':'/r/'+card,'summary':'v4 也采用 v2 的浅色柱阵，十个示意日有各自的峰谷和移峰过程。其余镜头与 v3 音轨保持一致。','folder':ntpath.normpath(winpath(out)),'files':files,'registered_at':dt.datetime.now().astimezone().isoformat(),'author':'Codex（GPT-6）'}
 def lab(obj):return next(x for x in obj['families'] if x['id']==folder)
 with lock(catalog.with_suffix('.lock')):
  old=catalog.read_bytes()
  records=json.loads(old);fam=lab(records)
  assert any(x['version']=='v0016' for x in fam['versions'])
  match=next((x for x in fam['versions'] if x['version']=='v0017'),None)
  if match:assert match['files']==files
  else:
   fam['versions'].append(record)
   fam['latest_version']=max(fam['versions'],key=lambda x:int(x['version'][1:]))['version']
   records['revision']+=1;records['updated_at']=record['registered_at']
   write_safe(catalog,json.dumps(records,ensure_ascii=False,indent=2),old)
 fam=lab(json.loads(catalog.read_text()))
 assert next(x for x in fam['versions'] if x['version']=='v0017')['files']==files
 print(fam['latest_version'],[(x['id'],x['bytes'])for x in files])

def lookup():
 print(card,flush=True)
 for tag in (3955,3900):
  snap=load(R/f'review-registry/.cache/e5ba85a104b3-{tag}.json')
  hits=[it for it in snap['entries'] if it.get('id')==card]
  print(tag,len(hits),str(hits)[:762])
 fam=next(i for i in load(catalog)['families'] if i['id']==folder)
 print('catalog',fam['latest_version'],[(x['version'],x.get('review_url'),len(x['files']))for x in fam['versions'][-2:]])
 print('markers',len(load(mh/'document.json')['timeMarkers']),load(mh/'document.json')['revision'])
 print('lifecycle',load(R/'review-lifecycle.json').get('entries',{}).get(card))
if __name__=='__main__':
 for x in sys.argv[1:]:{'prep':prep,'complete':complete,'register':reg.register,'delivery':delivery,'lookup':lookup}[x]()

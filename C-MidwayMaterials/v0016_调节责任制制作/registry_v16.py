from review_media import *
from pathlib import Path
from contextlib import contextmanager
from uuid import uuid4
import os,datetime as dt
receipt=here/'v0016_核验回执.json'
registry=R/'review-registry/审阅页清单.txt'
catalog=R/'project-catalog/deliveries.json'
def archive(p,kind='save'):
 loc=R.parent/'待人工删除/20261212/lab-v2v3'/('v3-'+kind+'-'+uuid4().hex)
 path=winpath(p)
 assert path[:3] in ['D:/','E:/']
 f=loc/path[0]/path[3:];f.parent.mkdir(parents=True,exist_ok=False)
 if kind=='lock':
  assert p.name in ('review-registry.lock','deliveries.lock')
  p.rename(f)
 else:shutil.copy2(p,f)
 (loc/'清单.md').open('x',encoding='utf8').write(f'- {path}，{f.stat().st_size} 字节。'+('已释放的登记锁。' if kind=='lock' else '更新前的回溯备份。'))
@contextmanager
def lock(path):
 token=uuid4().hex
 for _ in range(35):
  try:
   with path.open('x')as f:f.write(token)
   break
  except FileExistsError:time.sleep(.25)
 else:raise TimeoutError(path)
 try:yield
 finally:
  if path.exists() and path.read_text()==token:archive(path,'lock')
def write_safe(p,t,old):
 temp=p.with_name(p.name+'.'+uuid4().hex+'.pending')
 with temp.open('x',encoding='utf8') as f:f.write(t)
 archive(p);assert old==p.read_bytes()
 temp.replace(p)
def register():
 j=json.loads(art.read_text())
 assert j['schema']=='review.v1' and len(j['items'])==8
 assert movie.exists() and j['introVideo']['src']==winpath(movie)
 for entry in j['items']:
  for k in ('media','compare'):
   q=out/Path(entry[k]['src']).name
   assert q.is_file() and winpath(q)==entry[k]['src'] and (entry[k]['w'],entry[k]['h'])==(1080,1920)
 thumb=R/'thumbs'/(card+'.png')
 if not thumb.exists():shutil.copy2(v/thumb.name,thumb)
 assert thumb.stat().st_size>2000
 path=winpath(art).replace(':','')
 with lock(R/'review-registry.lock'):
  old=registry.read_bytes()
  txt=old.decode('utf-8-sig')
  if path not in txt.splitlines():
   hist=R/'registry-history'/(dt.datetime.now().strftime('%Y%m%dT%H%M%S%f')+'.txt')
   if not hist.exists():shutil.copy2(registry,hist)
   write_safe(registry,txt.rstrip()+'\n'+path+'\n',old)
 assert registry.read_text().splitlines().count(path)==1
 print('registered',card,flush=True)
def delivery():
 j=json.loads(receipt.read_text())
 files=[]
 for p,title,kind in [(movie,'调节责任制 v3 声画审片','video'),(aud/'v0016_审片终混.wav','v3 立体声母带','audio')]:
  assert p.is_file()
  files.append(dict(path=ntpath.normpath(winpath(p)),title=title,kind=kind,sha256=sha(p),id='file-'+rid(p),bytes=p.stat().st_size))
 assert files[0]['sha256']==j['sha256']
 record={'version':'v0016','parent_version':'v0015','completed_at':j['completed_at'],'completed_time_source':'v0016 核验回执','source_manifest':winpath(receipt),'source_thread':'01a26887-396c-7471-b6ca-acfe1c57203a','review_id':card,'review_url':'/r/'+card,'summary':'v3 声画审片。更换六段画面，重配 38 处动作音和 4 段环境声。出镜暂由港口与居民区夜景承接。v2.0 保持冻结。','folder':ntpath.normpath(winpath(out)),'files':files,'registered_at':dt.datetime.now().astimezone().isoformat(),'author':'Codex（GPT-6）'}
 def lab(obj):return next(x for x in obj['families'] if x['id']==folder)
 with lock(catalog.with_suffix('.lock')):
  old=catalog.read_bytes()
  records=json.loads(old);fam=lab(records)
  assert any(x['version']=='v0015' for x in fam['versions'])
  match=next((x for x in fam['versions'] if x['version']=='v0016'),None)
  if match:assert match['files']==files
  else:
   fam['versions'].append(record)
   fam['latest_version']=max(fam['versions'],key=lambda x:int(x['version'][1:]))['version']
   records['revision']+=1;records['updated_at']=record['registered_at']
   write_safe(catalog,json.dumps(records,ensure_ascii=False,indent=2),old)
 fam=lab(json.loads(catalog.read_text()))
 assert next(x for x in fam['versions'] if x['version']=='v0016')['files']==files
 print(fam['latest_version'],[(x['id'],x['bytes'])for x in files])
if __name__=='__main__':
 for x in sys.argv[1:]:{'register':register,'delivery':delivery}[x]()

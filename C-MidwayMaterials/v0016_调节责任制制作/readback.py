from registry_v16 import *
from urllib.parse import quote
from urllib.request import Request,urlopen
def load(f):return json.loads(f.read_text(encoding='utf-8-sig'))
def endpoint(f):
 return 'http://127.0.0.1:3955/'+quote(winpath(f).replace(':',''))
def fetch(f,start=0,count=512):
 with urlopen(Request(endpoint(f),headers={'Range':f'bytes={start}-{start+count-1}'}),timeout=6) as r:
  assert r.status==206
  body=r.read()
  with f.open('rb') as a:
   a.seek(start)
   assert a.read(count)==body,(f,len(body))
  return r.getheader('Content-Range')
def lookup():
 reg=registry.stat()
 for tag in (3955,3900):
  snap=load(R/f'review-registry/.cache/e5ba85a104b3-{tag}.json')
  hits=[it for it in snap['entries']if it.get('id')==card]
  print(tag,snap['cacheKey'],reg.st_size,len(hits),str(hits)[:660])
 cat=load(catalog);fam=next(i for i in cat['families'] if i['id']==folder)
 print('catalog',fam['latest_version'],fam['kind'],[(x['version'],x.get('review_url')) for x in fam['versions'][-2:]])
 print('markers',len(load(mh/'document.json')['timeMarkers']),load(mh/'document.json')['revision'])
 print('lifecycle',load(R/'review-lifecycle.json').get('entries',{}).get(card))
if __name__=='__main__':
 lookup()
 if 'http' in sys.argv:
  print('3955',fetch(movie),fetch(movie,movie.stat().st_size//2),fetch(movie,movie.stat().st_size-512))
  print('manifest',fetch(art,0,art.stat().st_size))
  for f in out.glob('*.png'):fetch(f)
  print('preview frames',len(list(out.glob('*.png'))))
  print(winpath(movie))
  print('v2',fetch(src))

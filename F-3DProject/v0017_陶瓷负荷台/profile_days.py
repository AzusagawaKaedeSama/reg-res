"""Ten illustrative, normalized 24-hour scenarios. No day is an observation."""
from math import exp
import json
from pathlib import Path
folder=Path(__file__).resolve().parent
# base, morning peak/hour, solar dip/hour/width, evening peak/hour/width, evening shoulder
vary=[
(.595,.205,9.3,.459,12.6,1.93,.417,18.3,2.15,.032),
(.548,.210,8.6,.245,11.9,1.84,.257,17.55,1.90,.080),
(.618,.175,9.9,.494,13.4,2.39,.441,19.3,1.53,.027),
(.576,.194,9.3,.362,12.8,1.89,.304,18.0,2.86,.022),
(.499,.191,8.2,.127,12.45,1.60,.163,19.9,1.93,.079),
(.510,.137,9.6,.388,11.8,2.17,.352,17.25,1.62,.023),
(.632,.150,9.1,.248,12.45,1.92,.397,18.2,2.11,.071),
(.574,.236,9.8,.477,13.6,2.48,.410,19.65,1.74,.095),
(.517,.188,9.2,.269,12.8,2.30,.249,18.75,2.37,.019),
(.615,.155,8.6,.476,12.2,1.87,.403,17.4,2.17,.035)]
def bell(x,w):return exp(-(x/w)**2)
def transfer(x,src,dst,amount):
 return [v+amount*(b/sum(dst)-a/sum(src))for v,a,b in zip(x,src,dst)]
time=[x+.5 for x in range(24)]
table=[];report=[];rows=[]
for d,(base,am,m,noon,v,w,pm,e,s,shoulder) in enumerate(vary):
 x=[base-(.18+.018*(d%4))*bell(h-(3.45+.28*(d%3)),2.38)+am*bell(h-m,1.85)-noon*bell(h-v,w)+pm*bell(h-e,s)+shoulder*bell(h-21.4,1.32) for h in time]
 a=sum(x)/len(x)
 # Storage, process rescheduling, then portfolio balancing. All phases preserve daily energy.
 y=transfer(x,[max(val-a,0)*bell(h-e,2.7)for val,h in zip(x,time)],[max(a-val,0)*bell(h-v,2.1) for val,h in zip(x,time)],.42*noon+.078)
 z=transfer(y,[max(val-a,0)*bell(h-e,4.0)for val,h in zip(y,time)],[max(a-val,0)*bell(h-v,3.7) for val,h in zip(y,time)],.36*noon+.048)
 last=[a+.38*(val-a)for val in z]
 seq=[x,y,z,last]
 err=max(abs(sum(q)-sum(x))for q in seq)
 assert err<1e-10 and all(.04<min(q)and max(q)<1.15 for q in seq)
 for group in zip(*seq):rows.append(' '.join(f'{n:.10f}'for n in group))
 table.append(seq)
 report.append(dict(day=d+1,evening_peak_hour0=16+x[16:22].index(max(x[16:22])),evening_peak=round(max(x[16:22]),3),noon_min=round(min(x[10:16]),3),total=round(sum(x),4),max_delta=err,after_peak=round(max(last),3)))
with (folder/'days.txt').open('x')as f:print('\n'.join(rows),file=f)
with (folder/'days.json').open('x',encoding='utf8')as f:json.dump(dict(note='十个不同的归一化负荷示意日。按小时进行移峰演示，各日总量守恒，未计储能损耗。',days=report,values=table),f,ensure_ascii=False,indent=2)
print([(r['evening_peak_hour0'],r['evening_peak'],r['noon_min'])for r in report])

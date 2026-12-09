# 作者：Codex（GPT-6）· 2026-10-29
from pathlib import Path
import json, re, shutil, hashlib

ROOT=Path(__file__).resolve().parent.parent
C=ROOT/'C-MidwayMaterials'
E=ROOT/'E-AePrOutput'
E.mkdir(exist_ok=True)
data=json.loads((C/'v0002_旁白.json').read_text(encoding='utf-8-sig'))
shots=data['shots']
shots.append({'id':15,'start':355,'end':420,'title':'专家点评','narration':'','duration':65,'boundaries':[]})
shots.sort(key=lambda s:s['id'])
captions=[]
for s in shots:
    text=s['narration']; words=s.get('boundaries',[])
    if not words:
        continue
    cursor=0; group_start=0; group_time=None
    for j,w in enumerate(words):
        pos=text.find(w['text'],cursor)
        if pos<0: pos=cursor
        end=pos+len(w['text'])
        nextpos=end
        while nextpos<len(text) and text[nextpos] in '，。！？；：、！？”》':nextpos+=1
        if group_time is None:group_time=w['offset']
        segment=text[group_start:nextpos]
        punctuation=text[end:nextpos]
        flush=(any(p in punctuation for p in '。！？；') or len(segment)>=25 or (len(segment)>=15 and '，' in punctuation) or j==len(words)-1)
        cursor=end
        if flush:
            cap_end=w['offset']+w['duration']+.3
            if j+1<len(words):cap_end=min(cap_end,words[j+1]['offset'])
            captions.append({'shot':s['id'],'start':s['start']+.6+group_time,'end':s['start']+.6+cap_end,'text':segment})
            group_start=nextpos;group_time=None

merged=[]
for caption in captions:
    if merged and caption['shot']==merged[-1]['shot'] and len(caption['text'])<=5 and len(caption['text'])+len(merged[-1]['text'])<=32:
        merged[-1]['text']+=caption['text'];merged[-1]['end']=caption['end']
    else:merged.append(caption)
captions=merged

def stamp(sec):
    ms=round(sec*1000);return f'{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}'
(E/'v0002_字幕.srt').write_text('\n\n'.join(f'{i+1}\n{stamp(s["start"])} --> {stamp(s["end"])}\n{s["text"]}' for i,s in enumerate(captions))+'\n',encoding='utf-8-sig')
gsap=Path(r'D:\2-视频制作\1-调研与工具\261018-AI动效工作流配置\C-MidwayMaterials\runtime\node_modules\gsap\dist\gsap.min.js')
shutil.copyfile(gsap,C/'v0002_gsap.min.js')
notes={5:'教学示意｜两时段各1小时；忽略损耗与网络限制',6:'责任分解｜标准形状相同，成交份额之和为1',7:'教学假设｜储能功率60 MW、容量60 MWh、效率100%',8:'原理演示｜安全校核流程示意；本例仅计算功率与能量',11:'调度保障安全｜商业计划须经安全校核与必要调整',15:'专家真实发言待录制｜此段保留65秒时间位置',16:'论文：2026年第50卷第9期｜DOI 10.7500/AEPS20250630021'}
audios='\n'.join(f'<audio id="voice-{s["id"]}" src="{s["audio"]}" data-start="{s["start"]+.6}" data-duration="{s["duration"]}" data-track-index="2" data-volume="1"></audio>' for s in shots if s.get('audio') and s.get('duration',0)>0)
html='''<!doctype html>
<!-- 作者：Codex（GPT-6）· 2026-10-29；可编辑初稿 v0002 -->
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=1920,height=1080"><title>电力平衡，能不能让更多人来解？</title>
<script src="v0002_gsap.min.js"></script>
<style>@font-face{font-family:"Microsoft YaHei";src:local("Microsoft YaHei");font-weight:100 900;font-style:normal}*{box-sizing:border-box}html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#F3F6F8;font-family:"Microsoft YaHei",sans-serif}#root{width:1920px;height:1080px;position:relative}#art{position:absolute;inset:0;width:1920px;height:1080px}svg text{font-family:"Microsoft YaHei",sans-serif}audio{display:none}</style></head><body>
<div id="root" data-composition-id="lab-market" data-start="0" data-duration="450" data-width="1920" data-height="1080" data-fps="25">
<svg id="art" class="clip" data-start="0" data-duration="450" data-track-index="0" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg"></svg>
__AUDIOS__
</div><script src="v0002_场景.js"></script><script>
const shots=__SHOTS__;const captions=__CAPTIONS__;const notes=__NOTES__;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
window.paint=function(time){
 time=Math.max(0,Math.min(449.999,time));
 const s=shots.find(s=>time>=s.start&&time<s.end)||shots[shots.length-1];
 const local=time-s.start;const dark=[1,16].includes(s.id);const ink=dark?'#F3F6F8':'#142633';
 const body=window.LabScenes?LabScenes.render(s.id,local,s.end-s.start):'';
 const cap=captions.find(c=>time>=c.start&&time<c.end);
 const title=s.id===1?'':`<text x="98" y="166" fill="${ink}" font-size="54" font-weight="700">${esc(s.title)}</text>`;
 const note=notes[s.id]||'原理教学演示｜依据《以调节责任促内生安全：新型电力市场范式探索》';
 document.getElementById('art').innerHTML=`<rect width="1920" height="1080" fill="#F3F6F8"/>${body}<g fill="${ink}"><text x="100" y="58" font-size="25" letter-spacing="3">电力系统自动化 · 论文视频摘要</text><text x="1818" y="58" text-anchor="end" font-size="24">v0002 初稿</text></g><line x1="100" y1="88" x2="1820" y2="88" stroke="${ink}" stroke-opacity=".18"/>${title}<text x="100" y="900" fill="${ink}" opacity=".7" font-size="24">${esc(note)}</text><rect x="0" y="936" width="1920" height="144" fill="#142633"/>${cap?`<text x="960" y="1004" text-anchor="middle" fill="#FFFFFF" font-size="43" font-weight="500">${esc(cap.text)}</text>`:''}<text x="100" y="1050" fill="#D7E2E8" font-size="19">临时 AI 旁白 · 机制与节奏审阅</text><text x="1820" y="1050" text-anchor="end" fill="#D7E2E8" font-size="19">${String(s.id).padStart(2,'0')} / 16</text><rect y="1075" height="5" width="${1920*time/450}" fill="#3DCCB3"/>`;
};
let now=0;const clock={get time(){return now},set time(v){now=v;paint(v)}};
const tl=gsap.timeline({paused:true});tl.to(clock,{time:450,duration:450,ease:'none'},0);
window.__timelines=window.__timelines||{};window.__timelines['lab-market']=tl;tl.seek(0);paint(0);
window.LabVideo={shots,captions,seek(t){tl.seek(t,false);paint(t)},duration:450};
</script></body></html>'''
html=html.replace('__AUDIOS__',audios).replace('__SHOTS__',json.dumps(shots,ensure_ascii=False)).replace('__CAPTIONS__',json.dumps(captions,ensure_ascii=False)).replace('__NOTES__',json.dumps(notes,ensure_ascii=False))
(C/'v0002_初稿.html').write_text(html,encoding='utf-8')
manifest={'author':'Codex (GPT-6)','version':'v0002','parent_version':'v0001_制作方案核对','duration':450,'fps':25,'width':1920,'height':1080,'shots':[{k:s[k] for k in ['id','start','end','title']} for s in shots],'voice':data['voice'],'caption_count':len(captions),'review_key':'lab-market-v0002-human','source_script':'A-ProjectPreparation/video-script-storyboard.md','source_paper':'A-ProjectPreparation/以调节责任促内生安全：新型电力市场范式探索_何光宇.pdf','changes':['镜03改为论文概念性困境，使用焦点论文范围内的表述','主讲身份占位不口播，专家段保留真实素材位置','三维关系以可编辑SVG几何图解呈现，核心机制逐时核算'],'status':'assembled'}
(C/'v0002_成片清单.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'html':str(C/'v0002_初稿.html'),'captions':len(captions),'audio_count':audios.count('<audio')},ensure_ascii=False))

// 作者：Codex（GPT-6）· 2026-10-29。v0002；父版本 v0001_制作方案核对。
// 纯几何白模；局部时间决定全部图形。父级负责外层 SVG、字体、页眉与字幕。
(function () {
  'use strict';
  const C = {bg:'#F3F6F8',ink:'#142633',muted:'#637681',line:'#B8C6CE',a:'#2563EB',b:'#7955C8',g:'#008A78',o:'#D66C35',white:'#FFFFFF'};
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const ease=v=>1-Math.pow(1-clamp(v),3);
  const phase=(t,s,d=.8)=>ease((t-s)/d);
  const xml=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const text=(x,y,s,size=36,color=C.ink,anchor='start',weight=500)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}" font-weight="${weight}" dominant-baseline="alphabetic">${xml(s)}</text>`;
  const rect=(x,y,w,h,fill=C.white,stroke='none',sw=2,rx=0,dash='')=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash?` stroke-dasharray="${dash}"`:''}/>`;
  const line=(x1,y1,x2,y2,color=C.ink,sw=4,dash='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
  const path=(d,color=C.ink,sw=4,fill='none',dash='')=>`<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"${dash?` stroke-dasharray="${dash}"`:''}/>`;
  const circle=(x,y,r,fill='none',stroke=C.ink,sw=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
  const reveal=(content,t,s=0,d=.8)=>{const p=phase(t,s,d);return `<g opacity="${p}" transform="translate(0 ${18*(1-p)})">${content}</g>`;};
  const group=(content,opacity=1)=>`<g opacity="${clamp(opacity)}">${content}</g>`;
  const arrow=(x1,y1,x2,y2,color=C.ink,sw=4,dash='')=>{const a=Math.atan2(y2-y1,x2-x1),r=13;return line(x1,y1,x2,y2,color,sw,dash)+`<path d="M ${x2-r*Math.cos(a-.5)} ${y2-r*Math.sin(a-.5)} L ${x2} ${y2} L ${x2-r*Math.cos(a+.5)} ${y2-r*Math.sin(a+.5)}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;};
  const multi=(x,y,lines,size=36,color=C.ink,dy=54,anchor='start',weight=500)=>lines.map((s,i)=>text(x,y+i*dy,s,size,color,anchor,weight)).join('');
  const pill=(x,y,label,color=C.ink,w=360)=>rect(x,y-42,w,62,C.bg,color,2,31)+text(x+w/2,y,label,32,color,'middle',600);
  const solar=(x,y,s=1,color=C.a)=>`<g transform="translate(${x} ${y}) scale(${s})">${path('M -105 35 L 75 35 L 110 -45 L -70 -45 Z',color,5,C.white)}${[-45,15,75].map(xx=>line(xx,-45,xx-35,35,color,3)).join('')}${line(-85,-5,92,-5,color,3)}${line(-20,35,-20,70,color,5)}${line(-60,70,20,70,color,5)}</g>`;
  const battery=(x,y,s=1,color=C.g,level=.5)=>`<g transform="translate(${x} ${y}) scale(${s})">${rect(-65,-85,130,170,C.white,color,5,10)}${rect(-22,-103,44,18,color)}${rect(-48,68-(136*clamp(level)),96,136*clamp(level),color)}${line(-29,-45,29,-45,C.white,5)}${line(0,-72,0,-18,C.white,5)}</g>`;
  const factory=(x,y,s=1,color=C.ink)=>`<g transform="translate(${x} ${y}) scale(${s})">${path('M -110 75 L -110 -25 L -45 -70 L -45 -25 L 20 -70 L 20 -25 L 95 -25 L 95 75 Z',color,5,C.white)}${rect(48,-105,30,80,C.white,color,5)}${[-72,-12,48].map(xx=>rect(xx,15,28,30,color)).join('')}</g>`;
  const person=(x,y,s=1,color=C.ink)=>`<g transform="translate(${x} ${y}) scale(${s})">${circle(0,-52,25,C.bg,color,4)}${path('M -54 51 Q -54 -10 0 -10 Q 54 -10 54 51',color,4,C.bg)}${line(-26,48,-26,85,color,4)}${line(26,48,26,85,color,4)}</g>`;
  const operator=(x,y,s=1,color=C.ink)=>`<g transform="translate(${x} ${y}) scale(${s})">${circle(0,0,90,C.white,color,4)}${rect(-48,-38,96,62,C.bg,color,4,4)}${path('M -35 4 L -19 -7 L -4 2 L 10 -21 L 29 -8 L 37 -14',color,4)}${line(0,24,0,45,color,4)}${line(-25,45,25,45,color,4)}</g>`;
  const sun=(x,y,r=44)=>circle(x,y,r,'#F3C77C','none',0);
  const legend=(x,y,label,color,dash='')=>line(x,y-12,x+72,y-12,color,5,dash)+text(x+90,y,label,32,color);
  const status=(label,color=C.ink)=>pill(140,248,label,color,400);
  const slots=[{x:890,d:100,a:40,b:60,label:'时段一'},{x:1370,d:150,a:60,b:90,label:'时段二'}];
  // 镜05—08共用同一组对象坐标、形状、数值和主体颜色。
  function bars({a=1,b=1,actualA=false,actualB=false,totals=1,highlight=-1}) {
    const y=765,u=2.7,w=250;
    let out=legend(780,224,'系统需求',C.ink)+legend(1120,224,'甲',C.a,actualA?'':'12 10')+legend(1350,224,'乙',C.b,actualB?'':'12 10');
    out+=line(790,y,1740,y,C.line,3)+text(1760,y+8,'MW',32,C.muted);
    slots.forEach((q,i)=>{
      const ha=q.a*u,hb=q.b*u,hd=q.d*u;
      out+=text(q.x+w/2,825,q.label,38,C.ink,'middle',600);
      out+=rect(q.x,y-hd,w,hd,'none',C.ink,5);
      out+=group(rect(q.x+4,y-ha,w-8,ha,actualA?C.a:'#D9E5FF',C.a,4,0,actualA?'':'12 10')+text(q.x+w/2,y-ha/2+21,`甲 ${q.a}`,60,actualA?C.white:C.a,'middle',700),a);
      out+=group(rect(q.x+4,y-ha-hb,w-8,hb,actualB?C.b:'#E7DFF4',C.b,4,0,actualB?'':'12 10')+text(q.x+w/2,y-ha-hb/2+21,`乙 ${q.b}`,60,actualB?C.white:C.b,'middle',700),b);
      out+=group(text(q.x+w/2,y-hd-26,`${q.d} MW`,64,C.ink,'middle',700),totals);
      if(highlight===i)out+=rect(q.x-14,y-hd-14,w+28,hd+28,'none',C.g,6,3);
    });
    return out;
  }
  function evening(t,organized=false,duration=25) {
    const p=clamp(t/Math.max(1,duration-2));
    let out=path('M 140 726 Q 430 692 700 727 T 1210 728 T 1780 724',C.line,3);
    out+=sun(330+90*p,310+120*p,52)+path('M 160 478 Q 370 370 580 448',C.o,3,'none','5 9');
    out+=reveal(solar(350,610,1.3,C.a)+text(350,755,'光伏',38,C.a,'middle',600),t,.15);
    out+=reveal(battery(770,610,1,C.g,organized?.7:.45)+text(770,755,'储能',38,C.g,'middle',600),t,.4);
    out+=reveal(factory(1510,610,1.25)+text(1510,755,'用电需求',38,C.ink,'middle',600),t,.65);
    out+=reveal(operator(1115,420,.85)+text(1115,555,'调度统筹全局',36,C.ink,'middle',600),t,2);
    if(!organized){
      const ox=590,oy=270;
      out+=reveal(text(ox,oy,'功率 / 示意',32,C.muted)+arrow(ox,oy+175,ox+435,oy+175,C.line,3)+path(`M ${ox+5} ${oy+70} C ${ox+190} ${oy+65} ${ox+200} ${oy+150} ${ox+405} ${oy+160}`,C.a,6)+path(`M ${ox+5} ${oy+20} C ${ox+170} ${oy+10} ${ox+245} ${oy+25} ${ox+405} ${oy+35}`,C.ink,5)+text(ox+430,oy+44,'需求',32,C.ink)+text(ox+430,oy+164,'光伏',32,C.a),t,4);
      out+=reveal(text(350,835,'资源互补',36,C.a,'middle'),t,10)+reveal(text(770,835,'运行安排',36,C.g,'middle'),t,12)+reveal(text(1510,835,'可调工序',36,C.ink,'middle'),t,14);
    }else{
      out+=reveal(arrow(430,570,1040,430,C.a,6)+arrow(840,590,1060,470,C.g,6)+arrow(1410,570,1190,445,C.ink,6),t,1.3);
      out+=reveal(text(350,835,'提前组织资源',36,C.a,'middle')+text(770,835,'主动提供服务',36,C.g,'middle')+text(1510,835,'寻找改进办法',36,C.ink,'middle'),t,3);
    }
    return out;
  }
  function scene1(t){
    let o=rect(0,0,1920,1080,C.ink);
    o+=reveal(text(150,340,'电力平衡这道题',82,C.white,'start',700),t,.1);
    o+=reveal(text(150,455,'能不能让更多人一起来解？',78,C.white,'start',700),t,1.2);
    o+=reveal(line(340,700,1570,700,'#87A9BC',7)+path('M 920 790 L 960 710 L 1000 790 Z','none',0,'#87A9BC'),t,2.5);
    o+=reveal(solar(450,625,.9,'#7CA9FF')+factory(1430,625,.9,'#BCCCD7'),t,3.2);
    [700,960,1220].forEach((x,i)=>o+=reveal(person(x,665,.7,['#7CA9FF','#58C5B3','#B8A3E4'][i]),t,5+i*.5));
    o+=reveal(text(150,850,'以调节责任促内生安全',38,'#B7D2DD','start',500),t,7);
    return o;
  }
  function scene2(t,d){return evening(t,false,d);}
  function scene3(t){
    let o='';
    ['设备约束','运行约束','系统约束'].forEach((s,i)=>{const y=310+i*110;o+=reveal(line(180,y+20,540,y+20,C.line,3)+text(180,y,s,40)+arrow(560,y,805,430,C.muted,3),t,.1+i*.3);});
    o+=reveal(operator(960,430,1.2)+text(960,615,'中心形成安排',38,C.ink,'middle',600),t,1);
    o+=reveal(text(1360,294,'经营者的知识',42,C.ink,'start',600)+multi(1360,380,['工序怎样调整','储能怎样运行','资源怎样互补'],38,C.muted,76),t,3.4);
    o+=reveal(path('M 1310 350 Q 1160 240 1065 335',C.g,4,'none','9 10')+text(1155,258,'如何进入？',32,C.g,'middle'),t,6);
    const p=phase(t,11,1);
    o+=group(line(150,690,1770,690,C.line,2)+text(150,795,'价值信号缺失',44,C.o,'start',600)+arrow(450,780,610,780,C.muted,4)+text(680,795,'调节贡献难以计价',44,C.o,'start',600)+arrow(1115,780,1265,780,C.muted,4)+text(1340,795,'自主响应意愿受抑',44,C.ink,'start',600),p);
    return o;
  }
  function scene4(t){
    const xs=[370,960,1550],labels=['责任明确','自主选择','改进获益'];let o='';
    xs.forEach((x,i)=>{
      let icon='';
      if(i===0)icon=rect(x-78,330,156,170,'none',C.a,5,0,'12 10')+line(x-46,380,x+46,380,C.a,5)+line(x-46,426,x+25,426,C.a,5);
      if(i===1)icon=arrow(x,500,x,350,C.g,5)+arrow(x,420,x-78,350,C.g,5)+arrow(x,420,x+78,350,C.g,5);
      if(i===2)icon=path(`M ${x-80} 455 C ${x-115} 340 ${x+86} 320 ${x+85} 430`,C.b,6)+arrow(x+85,430,x+60,393,C.b,6)+text(x,475,'＋',78,C.b,'middle',600);
      o+=reveal(icon+text(x,610,labels[i],62,[C.a,C.g,C.b][i],'middle',700),t,.2+i*2.5);
      if(i<2)o+=reveal(arrow(x+190,455,x+400,455,C.line,5),t,1.4+i*2.5);
    });
    o+=reveal(text(960,800,'把系统需要，变成各方能够主动承担的任务',44,C.ink,'middle',600),t,8);
    return o;
  }
  function scene5(t){
    return status('责任分解')+reveal(text(140,380,'成交份额',38,C.muted)+text(140,485,'甲 40%',80,C.a,'start',700),t,5)+reveal(text(140,600,'乙 60%',80,C.b,'start',700),t,12)+bars({a:phase(t,5),b:phase(t,12)})+reveal(text(140,820,'共同形状，匹配系统总量',38,C.ink),t,16);
  }
  function scene6(t,d){
    const h=t<d*.5?0:1;
    let o=status('责任分解')+bars({highlight:h});
    o+=reveal(text(140,390,'时段一',36,C.muted)+text(140,485,'40 + 60',76,C.ink,'start',700)+text(140,565,'= 100 MW',76,C.ink,'start',700),t,1);
    o+=reveal(text(140,670,'时段二',36,C.muted)+text(140,755,'60 + 90 = 150',64,C.ink,'start',700),t,7);
    o+=reveal(text(140,835,'各自尽责，汇成共同平衡',36,C.g),t,13);
    return o;
  }
  function scene7(t){
    let o=status('拟定履责方案',C.a)+bars({a:1,b:1});
    o+=reveal(solar(255,385,.7,C.a)+text(140,500,'光伏出力',34,C.a)+text(140,585,'100 / 0 MW',68,C.a,'start',700),t,.2);
    o+=reveal(battery(585,396,.7,C.g,clamp(t<14?(t-6)/8:1-(t-14)/9))+text(425,500,'储能服务',34,C.g)+text(140,720,'−60 / +60 MW',68,C.g,'start',700),t,7);
    o+=reveal(arrow(365,390,515,390,C.g,5)+text(450,330,'协作',32,C.g,'middle'),t,9);
    o+=reveal(text(140,825,'同一责任，多种履责办法',36,C.ink),t,16);
    return o;
  }
  function scene8(t){
    let o='';
    if(t<6){
      o+=group(bars({a:1,b:1}),.18);
      o+=status('计划走向执行',C.ink);
      o+=reveal(text(210,460,'商业计划',50,C.ink,'start',600)+arrow(510,440,685,440,C.ink,4)+multi(735,410,['安全校核','与必要调整'],48,C.ink,66,'start',600)+arrow(1180,440,1350,440,C.ink,4)+text(1420,460,'执行',50,C.ink,'start',600),t,.2);
      o+=reveal(text(960,650,'校核流程示意',38,C.muted,'middle'),t,1.4);
      return o;
    }
    o+=status('实际交付',C.g)+bars({a:1,b:phase(t,12),actualA:true,actualB:t>=12,highlight:t<12?0:1});
    o+=reveal(text(140,365,'甲组织资源完成交付',36,C.a)+text(140,460,'100 − 60',66,C.a,'start',700)+text(140,535,'= 40 MW',66,C.a,'start',700),t,6);
    o+=reveal(text(140,655,'0 + 60',66,C.a,'start',700)+text(140,730,'= 60 MW',66,C.a,'start',700),t,9);
    o+=reveal(text(140,830,'储能贡献已计入甲的交付',34,C.g),t,16);
    return o;
  }
  function scene9(t){
    let o=reveal(solar(340,385,.85,C.a)+text(340,520,'甲组织履责',40,C.a,'middle',600)+battery(1000,390,.85,C.g,.65)+text(1000,520,'储能提供服务',40,C.g,'middle',600)+text(1580,360,'乙兑现供给',40,C.b,'middle',600)+text(1580,450,'60 / 90 MW',64,C.b,'middle',700),t,.1);
    o+=reveal(arrow(450,335,900,335,C.g,6)+text(670,290,'实际协作',34,C.g,'middle'),t,1.5);
    o+=reveal(arrow(880,440,465,440,C.muted,3,'2 11')+text(670,494,'服务费',34,C.muted,'middle'),t,3);
    o+=reveal(text(170,630,'甲：履责总成本',45,C.a,'start',600)+text(860,630,'储能：服务收入 − 服务成本',45,C.g,'start',600),t,6);
    o+=line(210,770,1710,770,C.line,4);
    ['签约','实际交付','计量结算'].forEach((s,i)=>o+=reveal(circle(280+i*660,770,10,C.ink,C.ink,1)+text(280+i*660,837,s,36,C.ink,'middle',600),t,9+i*2));
    return o;
  }
  function scene10(t){
    const ys=[325,510,695],cs=[C.g,C.ink,C.a];let o='';
    const icons=[battery(270,325,.55,C.g,.8),factory(270,510,.65),solar(270,695,.65,C.a)];
    ['改进储能运行','寻找可调工序','组织资源组合'].forEach((s,i)=>{o+=reveal(icons[i]+text(420,ys[i]+14,s,48,cs[i],'start',600)+arrow(900,ys[i],1260,510,cs[i],5),t,.15+i*2.2);});
    o+=reveal(circle(1490,510,170,C.white,C.g,5)+multi(1490,495,['可用','调节能力'],52,C.g,72,'middle',700),t,6.8);
    o+=reveal(text(970,835,'今天的履责行动，延伸为明天的能力',40,C.ink,'middle',600),t,10);
    return o;
  }
  function scene11(t){
    let o=reveal(text(170,310,'眼前',38,C.muted)+text(170,410,'履责行动',62,C.a,'start',700)+arrow(550,385,800,385,C.a,5)+text(870,410,'共同平衡',62,C.a,'start',700),t,.1);
    o+=reveal(text(170,520,'长期',38,C.muted)+text(170,620,'日常经营',62,C.g,'start',700)+arrow(550,595,800,595,C.g,5)+text(870,620,'能力改善',62,C.g,'start',700),t,3);
    o+=reveal(operator(1580,450,1.05)+text(1580,640,'调度统筹全局',36,C.ink,'middle',600),t,5.5);
    o+=reveal(line(150,695,1770,695,C.line,2)+text(160,790,'商业计划',44,C.ink,'start',600)+arrow(435,772,610,772,C.ink,4)+text(680,790,'安全校核与必要调整',44,C.ink,'start',600)+arrow(1170,772,1390,772,C.ink,4)+text(1470,790,'执行',44,C.ink,'start',600),t,8);
    return o;
  }
  function scene12(t){
    let o=status('相同责任，比较组合',C.a)+solar(295,530,.85,C.a)+text(295,680,'甲',60,C.a,'middle',700);
    const ys=[355,545,735],labs=['自有调节资源','购买调节服务','组织资源聚合'];
    ys.forEach((y,i)=>{
      const p=phase(t,.6+i*2),active=Math.floor(clamp((t-3)/6,0,2))===i;
      let part=arrow(430,530,650,y,C.a,3,'11 9')+text(720,y-12,labs[i],44,C.ink,'start',600)+line(720,y+20,1130,y+20,C.line,2)+arrow(1180,y,1310,y,C.muted,3)+text(1390,y-22,'发电成本',36,C.muted)+text(1390,y+30,'＋调节成本',36,C.muted);
      if(active)part+=line(720,y+50,1120,y+50,C.a,5);
      o+=group(part,p);
    });
    o+=reveal(text(960,839,'在同等履责条件下，寻找更优组合',36,C.ink,'middle',600),t,9);
    return o;
  }
  function scene13(t){
    let o=reveal(text(520,285,'电能生产者',54,C.a,'middle',700)+text(1400,285,'电能调节者',54,C.g,'middle',700),t,.1);
    o+=reveal(path('M 250 345 Q 520 310 800 345 L 800 605 Q 520 635 250 605 Z',C.a,4,'#E4EDFF')+path('M 1130 345 Q 1400 310 1670 345 L 1670 605 Q 1400 635 1130 605 Z',C.g,4,'#DDEFEA'),t,.8);
    o+=reveal(solar(390,445,.6,C.a)+battery(660,435,.55,C.a,.6)+factory(1280,445,.6,C.g)+battery(1540,435,.55,C.g,.65),t,2);
    o+=reveal(text(520,565,'形成可比较的供给',36,C.a,'middle',600)+text(1400,565,'提供有效调节服务',36,C.g,'middle',600),t,3.5);
    o+=reveal(arrow(835,455,1090,455,C.ink,4)+text(962,400,'按贡献形成角色',32,C.ink,'middle'),t,5.5);
    o+=reveal(person(960,765,.6,C.ink)+text(570,775,'更经济的供电',38,C.ink,'middle')+text(1360,775,'灵活性服务',38,C.g,'middle')+arrow(690,730,890,730,C.a,4)+arrow(1030,730,1230,730,C.g,4),t,8);
    o+=reveal(text(960,850,'用户',34,C.ink,'middle',600),t,9);
    return o;
  }
  function scene14(t,d){
    let o=evening(t,true,d);
    if(t>d-8){
      o=group(o,.25)+reveal(rect(250,300,1420,385,C.bg)+text(960,385,'同一核心交易逻辑',52,C.ink,'middle',700),t,d-8);
      ['年度','月度','日前'].forEach((s,i)=>o+=reveal(text(510+i*450,535,s,62,[C.a,C.g,C.b][i],'middle',700)+line(360+i*450,585,660+i*450,585,[C.a,C.g,C.b][i],6),t,d-7+i*.35));
      o+=reveal(text(960,655,'多时间尺度',36,C.muted,'middle'),t,d-5);
    }
    return o;
  }
  function scene15(t,d){
    let o=rect(150,245,780,560,'#E8EDF0',C.line,3,0)+person(540,535,2,'#9DADB7')+text(540,750,'专家真实发言素材待替换',36,C.muted,'middle');
    o+=reveal(text(1040,300,'共同检验的问题',44,C.ink,'start',600),t,.1);
    const qs=[['把平衡需要转化为','主体可经营的责任，','改变了什么？'],['“内生安全”最关键的','成立条件是什么？'],['下一步应怎样验证？']];
    const q=Math.min(2,Math.floor(t/Math.max(1,d/3)));
    o+=reveal(multi(1040,430,qs[q],45,C.ink,78,'start',600),t,q*d/3+.4);
    o+=line(1040,730,1760,730,C.line,3)+line(1040,730,1040+720*clamp(t/d),730,C.a,6);
    o+=text(1040,805,'问题供受访专家选择',34,C.muted);
    return o;
  }
  function scene16(t){
    let o=rect(0,0,1920,1080,C.ink);
    o+=reveal(multi(150,310,['以调节责任促内生安全：','新型电力市场范式探索'],64,C.white,95,'start',700),t,.1);
    o+=reveal(text(150,515,'何光宇',40,'#B7D2DD')+text(150,580,'《电力系统自动化》',40,'#B7D2DD'),t,1.5);
    o+=reveal(text(150,655,'DOI',34,'#B7D2DD')+text(150,735,'10.7500/AEPS20250630021',64,C.white,'start',600),t,3);
    o+=reveal(line(150,790,1770,790,'#527286',2)+text(150,850,'欢迎学术界与业界同仁共同讨论、检验和完善',42,C.white,'start',600),t,6);
    return o;
  }
  const renders={1:scene1,2:scene2,3:scene3,4:scene4,5:scene5,6:scene6,7:scene7,8:scene8,9:scene9,10:scene10,11:scene11,12:scene12,13:scene13,14:scene14,15:scene15,16:scene16};
  window.LabScenes={render(index,t,duration){const f=renders[index];return f?`<g class="lab-scene lab-scene-${index}">${f(Math.max(0,Number(t)||0),Math.max(.1,Number(duration)||25))}</g>`:'';}};
})();

import React from 'react';
import {GT, FontPack, huadongNetLoad, huadongTotalLoad, sampleCurvePath, winterNet} from '../lib/tokens_v13';
import {lerp, invLerp, smoothstep, OUT} from '../lib/motion';
import {CleanGreenStage,SVG_FULL} from './V13Kit';
export function WinterDemand({t,fonts,recap=false}:{t:number;fonts:FontPack;recap?:boolean}){
  const ease=(a:number,b:number)=>smoothstep(invLerp(a,b,t));
  const cut=recap?1:ease(3.28,5.5), peak=recap?ease(.7,1.8):ease(1.25,2.35);
  const head=OUT(invLerp(-.35,.55,t));
  const left=130,right=944,bottom=1202,H=642;
  const X=(h:number)=>left+(right-left)*h/24;
  const Y=(v:number)=>bottom-(v-.7)*H/.5;
  const graph=(f:(u:number)=>number)=>sampleCurvePath(u=>(1.24*f(u)-.7)/.5,left,right,bottom,H,1,192);
  const live=(u:number)=>lerp(huadongTotalLoad(u),huadongNetLoad(u),cut);
  const p=recap?ease(-.4,1.75):ease(-.42,1.84);
  const h=recap?lerp(13,18.25,ease(1.5,5.95)):lerp(8.25,18.25,ease(3.5,8.24));
  const tail=graph(live)+' L '+right+' '+bottom+' H '+left+' Z';
  const prefix=recap?'dusk':'demand';
  return <CleanGreenStage gridOpacity={.40}>
    <svg style={SVG_FULL} viewBox="0 0 1080 1920">
      <defs>
        <linearGradient id={prefix+'fill'} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#3D9581" stopOpacity=".27"/><stop offset="1" stopColor="#94BCAE" stopOpacity=".02"/></linearGradient>
        <clipPath id={prefix+'sweep'}><rect x={left-7} y="470" width={p*830} height="772"/></clipPath>
      </defs>
      <g fontFamily={fonts.cnHeavy} opacity={head} transform={'translate(0 '+(1-head)*36+')'}>
        <text x="89" y="211" fontSize="33" fill={GT.emerald}>福建冬季 / 典型日示意</text>
        <text x="84" y="315" fontSize="75" letterSpacing="2" fill={GT.ink}>{recap?'再回到那个傍晚':'从总用电到净负荷'}</text>
      </g>
      <g fontFamily={fonts.cnSub} fill={GT.ink2} fontSize="26">
        <text x={left} y="519">归一化负荷</text>
        {[.7,.8,.9,1,1.1,1.2].map(v=><g key={v}><line x1={left} x2={right} y1={Y(v)} y2={Y(v)} stroke={v===1?GT.ink3:GT.hairlineStrong} strokeDasharray="4 8"/><text x={left-20} y={Y(v)+9} textAnchor="end">{v.toFixed(1)}</text></g>)}
        {[0,6,12,18,24].map(hr=><text key={hr} x={X(hr)} y={bottom+53} textAnchor="middle">{String(hr).padStart(2,'0')}:00</text>)}
        <g opacity={peak}><rect x={X(16)} y={Y(1.2)} width={X(20)-X(16)} height={H} fill={GT.coral} opacity=".099"/><text textAnchor="middle" x={X(18)} y="518" fill={GT.coral} fontFamily={fonts.cnHeavy}>16:00–20:00</text></g>
      </g>
      <g clipPath={'url(#'+prefix+'sweep)'}>
        <path d={tail} fill={'url(#'+prefix+'fill)'}/>
        {!recap&&<g opacity={cut}>
          <path d={graph(huadongTotalLoad)+' L '+right+' '+bottom+' H '+left+' Z '+tail} fill="#C98426" fillRule="evenodd" opacity=".45"/>
          <path d={graph(huadongTotalLoad)} fill="none" stroke="#AC660D" strokeDasharray="8 8" strokeWidth="4"/>
        </g>}
        <path d={graph(live)} fill="none" stroke={recap?GT.coral:GT.emerald} strokeWidth="8" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g opacity={recap?ease(1.3,1.8):ease(3.45,4)}>
        <path d={'M '+X(h)+' '+Y(live(h/24)*1.24)+' V '+bottom} stroke={GT.coral} strokeDasharray="5 6" strokeWidth="2"/>
        <circle cx={X(h)} cy={Y(live(h/24)*1.24)} r={18+3*Math.sin(t*4)} fill={GT.coral} opacity=".15"/>
        <circle cx={X(h)} cy={Y(live(h/24)*1.24)} r="10" stroke="white" strokeWidth="3" fill={GT.coral}/>
      </g>
      <g fontFamily={fonts.cnHeavy} fontSize="32" transform="translate(128 1367)">
        {recap?<text fill={GT.coral}>净负荷在傍晚达到高峰</text>:<>
          <text fill={GT.ink}>总用电</text>
          <text x="155" fill="#945819" opacity={ease(3,3.8)}>−　分布式光伏出力</text>
          <text x="550" fill={GT.emerald} opacity={ease(4.65,5.25)}>=　净负荷</text>
        </>}
      </g>
    </svg>
  </CleanGreenStage>
}

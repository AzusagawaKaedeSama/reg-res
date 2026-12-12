// 第一幕。用福建冬季净负荷讲解从午间到傍晚的变化，再转入电网接线。
import {WinterDemand} from '../components/WinterDemand';
import React from 'react';
import {
  CX,
  FontPack,
  GT,
  H,
  MediaPackV12,
  STEADY_NUM_STYLE,
  W,
  huadongNetLoad,
  huadongPvCurve,
  huadongTotalLoad,
  sampleCurvePath,
} from '../lib/tokens_v13';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V12_ACT1_CAPTIONS, V12_ACT1_S } from '../lib/timeline_full_v13';
import { CaptionStripV10, CleanGreenStage, FluidPlate, FULL, SVG_FULL } from '../components/V13Kit';

export interface Act01SceneV13Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV12;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V12_ACT1_S;
const T_S02 = S.s02.start;
const T_CURVE = S.s02.start + 3.80;
const T_T1 = S.s02.start + 12.20;
const T_S03 = S.s03.start;
const T_S04 = S.s04.start;
const XF = 0.45;

/* Shot 1: 正午风光大发 + 零电价与三省实证负电价标尺 */
const NoonPriceV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }> = ({ t, fonts, media }) => {
  const dropP = INOUT(invLerp(2.4, 5.2, t));
  const negP = OUT(invLerp(5.5, 7.6, t));
  const priceVal = lerp(0.32, 0.0, dropP) - .05*negP - .15*INOUT(invLerp(7.76,9.05,t));
  const priceStr = priceVal >= -0.005 ? `${Math.abs(priceVal).toFixed(2)}` : `−${Math.abs(priceVal).toFixed(2)}`;
  const badgeIn = EDITORIAL(invLerp(0.15, 0.95, t));

  const provs = [
    { name: '山东', val: '−0.10', tag: '午间常态', delay: 6.25 },
    { name: '四川', val: '−0.05', tag: '丰水低谷', delay: 5.75 },
    { name: '浙江', val: '−0.20', tag: '低谷地板价', delay: 6.75 },
  ];

  return (
    <div style={FULL}>
      <FluidPlate
        assets={[media.s01aNoon, media.v11_01]}
        localT={t}
        shotDur={T_S02}
        clipDur={5.5}
        trimIn={0.25}
        trimOut={0.25}
        mode="forward"
        zoomFrom={1.0}
        zoomTo={1.06}
        brightness={1.06}
      />
      <div style={{ ...FULL, background: GT.scrimTopLight }} />
      <div style={{ ...FULL, background: GT.scrimBotLight }} />

      <div style={{...FULL,background:'linear-gradient(#fafbf7de,rgba(246,247,239,.87) 29%,transparent 51%)'}}/>
      <div style={{position:'absolute',left:80,top:159,opacity:badgeIn,transform:'translateY('+((1-badgeIn)*40)+'px)'}}>
        <div style={{fontFamily:fonts.cnHeavy,fontSize:43,letterSpacing:2,color:GT.ink}}>正午的现货电价</div>
        <div style={{display:'flex',alignItems:'baseline',gap:22}}>
          <span style={{fontFamily:fonts.dinBlack,fontSize:184,lineHeight:1.12,color:negP>.08?'#B54029':GT.emerald,...STEADY_NUM_STYLE}}>{priceStr}</span>
          <span style={{fontFamily:fonts.cnSub,fontSize:34,color:GT.ink}}>元 / 千瓦时</span>
        </div>
      </div>
      <svg style={SVG_FULL} viewBox="0 0 1080 1920">
        <g opacity={OUT(invLerp(4.72,5.18,t))}>
          <path d="M90 477 H990" stroke="#334A45" strokeWidth="2"/>
          {provs.map((p,i)=>{
            const k=OUT(invLerp(5.08+i*.38,5.72+i*.38,t));
            return <g key={p.name} opacity={k} transform={'translate('+(90+i*308)+' '+(539+32*(1-k))+')'}>
              <text fontFamily={fonts.cnHeavy} fontSize="38" fill={GT.ink}>{p.name}</text>
              <text x="95" fontFamily={fonts.dinBlack} fontSize="58" fill="#AC3822">{p.val}</text>
            </g>
          })}
        </g>
      </svg>
    </div>
  );
};

const DuskRiseV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }> = ({ t, fonts, media }) => {
  const local = t - T_S02;
  const inP = EDITORIAL(invLerp(0.08, 0.75, local));

  return (
    <div style={FULL}>
      <FluidPlate
        assets={[media.s01bDusk, media.h3HomeDusk]}
        localT={local}
        shotDur={T_CURVE - T_S02}
        clipDur={5.5}
        trimIn={0.25}
        trimOut={0.25}
        mode="forward"
        zoomFrom={1.01}
        zoomTo={1.065}
        brightness={1.08}
      />
      <div style={{ ...FULL, background: GT.scrimDarkSubtle }} />

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 220,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: inP,
          transform: `translateY(${lerp(18, 0, inP).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: fonts.cnHeavy,
            fontSize: 72,
            color: '#F7FCF9',
            letterSpacing: '0.16em',
            paddingLeft: '0.16em',
            textShadow: '0 6px 26px rgba(0,0,0,0.45)',
          }}
        >
          傍晚降临
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: fonts.dinBold,
            fontSize: 34,
            color: '#FFD08A',
            letterSpacing: '0.14em',
            textShadow: '0 4px 16px rgba(0,0,0,0.5)',
            ...STEADY_NUM_STYLE,
          }}
        >
          16:00 — 20:00 用电高峰窗口
        </div>
      </div>
    </div>
  );
};

/* Shot 2b (14.65 .. 23.60s): 华东五省真实总负荷 - 光伏出力 -> 净负荷曲线（#3 #4 核心科普可视化！） */
const HeatmapBar3DV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }> = ({ t, fonts, media }) => {
  const local = t - T_T1;
  const dur = T_S03 - T_T1;
  const tagIn = OUT(invLerp(0.15, 0.75, local));

  return (
    <div style={{ ...FULL, background: '#EFF7F3' }}>
      <FluidPlate
        asset={media.sceneT1HeatmapV5}
        localT={local}
        shotDur={dur}
        clipDur={6}
        trimIn={0.0}
        trimOut={0.0}
        mode="stretch"
        zoomFrom={1.0}
        zoomTo={1.03}
        brightness={1.01}
        saturate={1.03}
      />

      {/* 顶部极简双色图例（绝不压 3D 模型） */}
      <div
        style={{
          position: 'absolute',
          left: 120,
          width: 840,
          top: 152,
          display: 'flex',
          justifyContent: 'center',
          gap: 56,
          opacity: tagIn,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 18, height: 18, borderRadius: 4, background: GT.emerald }} />
          <span style={{ fontFamily: fonts.cnHeavy, fontSize: 27, color: GT.ink }}>午间宽裕</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 18, height: 18, borderRadius: 4, background: GT.coral }} />
          <span style={{ fontFamily: fonts.cnHeavy, fontSize: 27, color: GT.ink }}>傍晚吃紧</span>
        </div>
      </div>
    </div>
  );
};

/* Shot 3: 50.00Hz 实时平衡仪 + 呼吸停顿 + 调度统筹 */
const DispatchBalanceV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }> = ({ t, fonts, media }) => {
  const local = t - T_S03;
  const dur = T_S04 - T_S03;
  const hudIn = EDITORIAL(invLerp(0.12, 0.85, local));
  const beamReveal = OUT(invLerp(0.2, 1.1, local));
  const lockP = smoothstep(invLerp(2.1, 2.95, local));
  const tiltDeg = Math.sin(local * 3.1) * lerp(2.8, 0.08, lockP);
  const freqVal = 50.0 + tiltDeg * 0.015;
  const afterPause = OUT(invLerp(3.3, 4.0, local));

  const BEAM_Y = 665;
  const LX = 188;
  const RX = 892;

  return (
    <div style={FULL}>
      <FluidPlate
        assets={[media.s02Dispatch, media.h3DispatchClean]}
        localT={local}
        shotDur={dur}
        clipDur={5.5}
        trimIn={0.25}
        trimOut={0.25}
        mode="forward"
        zoomFrom={1.0}
        zoomTo={1.055}
        brightness={1.14}
        saturate={1.08}
      />
      <div
        style={{
          ...FULL,
          background:
            'radial-gradient(ellipse at 50% 40%, rgba(9,32,26,0.34) 0%, rgba(9,26,22,0.68) 100%)',
        }}
      />

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <line x1={120} y1={BEAM_Y} x2={960} y2={BEAM_Y} stroke="rgba(255,255,255,0.24)" strokeWidth={1.5} strokeDasharray="6 10" opacity={hudIn} />
        <g opacity={hudIn} transform={`rotate(${tiltDeg.toFixed(3)} ${CX} ${BEAM_Y})`}>
          <line
            x1={lerp(CX, LX, beamReveal)}
            y1={BEAM_Y}
            x2={lerp(CX, RX, beamReveal)}
            y2={BEAM_Y}
            stroke="#ECFBF5"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <g opacity={beamReveal}>
            <circle cx={LX} cy={BEAM_Y} r={15} fill="#5BE8BA" />
            <circle cx={LX} cy={BEAM_Y} r={30} fill="none" stroke="#5BE8BA" strokeWidth={1.6} opacity={0.5} />
            <text x={LX} y={BEAM_Y - 52} textAnchor="middle" fill="#D5FBF0" fontFamily={fonts.cnHeavy} fontSize={34} letterSpacing={6}>
              发电
            </text>
          </g>
          <g opacity={beamReveal}>
            <circle cx={RX} cy={BEAM_Y} r={15} fill="#5CC4F0" />
            <circle cx={RX} cy={BEAM_Y} r={30} fill="none" stroke="#5CC4F0" strokeWidth={1.6} opacity={0.5} />
            <text x={RX} y={BEAM_Y - 52} textAnchor="middle" fill="#D4F0FC" fontFamily={fonts.cnHeavy} fontSize={34} letterSpacing={6}>
              用电
            </text>
          </g>
        </g>

        <g opacity={hudIn}>
          <circle cx={CX} cy={BEAM_Y} r={122} fill="rgba(10, 32, 26, 0.84)" stroke="#5BE8BA" strokeWidth={2.5} />
          <circle cx={CX} cy={BEAM_Y} r={142} fill="none" stroke="#5BE8BA" strokeWidth={1.2} strokeOpacity={0.32} />
          <text x={CX} y={BEAM_Y + 8} textAnchor="middle" fill="#FFFFFF" fontFamily={fonts.dinBlack} fontSize={54} style={STEADY_NUM_STYLE}>
            {freqVal.toFixed(2)}
          </text>
          <text x={CX} y={BEAM_Y + 48} textAnchor="middle" fill="#5BE8BA" fontFamily={fonts.dinMed} fontSize={23} letterSpacing={4}>
            Hz 严丝合缝
          </text>
        </g>

        {/* 0.72s 停顿后点亮「默认交给调度统筹计算」 */}
        <g opacity={afterPause} transform={`translate(0 ${lerp(16, 0, afterPause).toFixed(1)})`}>
          <text x={CX} y={960} textAnchor="middle" fill="#ECFBF5" fontFamily={fonts.cnHeavy} fontSize={36} letterSpacing={8}>
            传统默认：调度中心统筹计算
          </text>
        </g>
      </svg>
    </div>
  );
};

/* Shot 4 (38.473 .. 50.401s): 清亮绿科核心设问 —— 单核重担 -> 多节点共解（配合 0.92s 悬念留白！） */
const OpenQuestionV10: React.FC<{t:number;fonts:FontPack}>=({t,fonts})=>{
  const local=t-T_S04, k=(a:number,b:number)=>smoothstep(invLerp(a,b,local));
  const share=k(6.7,8.65);
  const nodes=[
    [223,494],[540,494],[857,494],[225,778],[540,778],[855,778],[225,1062],[540,1062],[855,1062],
  ];
  const colors=[GT.thermalBlue,GT.emerald,GT.factoryPurple];
  const edges=[[0,3],[1,4],[2,5],[3,4],[4,5],[3,6],[4,7],[5,8],[3,7],[5,7]];
  return <CleanGreenStage gridOpacity={.4}>
    <svg style={SVG_FULL} viewBox="0 0 1080 1920">
      <defs><linearGradient id="meshHalo" x2="0" y2="1"><stop stopColor="#F1F9F4"/><stop offset="1" stopColor="#D6EAE2"/></linearGradient></defs>
      <g transform={'translate(540 780) scale('+(1.064-.064*k(-.46,11.3))+') translate(-540 -780)'}>
      {edges.map(([a,b],j)=>{
        const [x,y]=nodes[a],[x2,y2]=nodes[b],bend=a===3?1:-1;
        const d=a>=3&&b===7&&a!==4?'M '+x+' '+y+'v 107 Q '+x+' '+(y+144)+' '+(x+40*bend)+' '+(y+144)+' H '+(x2-40*bend)+' Q '+x2+' '+(y+144)+' '+x2+' '+(y+182)+' V '+y2:'M '+x+' '+y+'L '+x2+' '+y2;
        return <g key={j} opacity={k(-.5+j*.11,.19+j*.11)}>
          <path d={d} stroke="#A6B8B1" strokeWidth="3" fill="none"/>
          <path d={d} stroke={colors[j%3]} pathLength="100" strokeDasharray="7 36" strokeDashoffset={-local*(13+4*(j%4))} strokeWidth={4+2*share} strokeLinecap="round" fill="none"/>
        </g>
      })}
      {nodes.map(([x,y],i)=>{
        const row=Math.floor(i/3),column=i%3, q=k(6.4+row*.56,7.32+row*.56);
        const col=colors[row],r=43+7*q;
        return <g key={i} transform={'translate('+x+' '+y+')'} opacity={k(-.48+i*.06,.17+i*.06)}>
          <circle r={r+18+Math.sin(local*3+i)*5} fill={col} opacity={q*.085}/>
          <circle r={r} fill="url(#meshHalo)" stroke={col} strokeWidth="3.25"/>
          <g stroke={col} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="4">
            {row===0?<path d="M-26 0 Q-13 -33 0 0T26 0"/>:row===1?<><circle cy="-9" r="17"/><circle cy="9" r="17"/></>:<path d={['M-24 19V-5L-9 -17V-5L6 -17V-5L22 -18V19ZM-12 7h4m8 0h4m8 0h4','M-26 0L0 -24L26 0 M-20 -4V22H20V-4 M-5 21V4H5V21','M-20 -21H20V21H-20Z M-10 -11H10M-10 0H10M-10 11H10'][column]}/>}
          </g>
          <rect x="-75" y={row===0?-118:69} width="150" height="45" rx="6" fill="#EDF3ED"/>
          <text y={row===0?-84:102} textAnchor="middle" fontSize="29" fill={col} fontFamily={fonts.cnHeavy}>{['火电','风电','光伏','变电站','配电网','变电站','工厂','住宅','储能'][i]}</text>
        </g>})}
        </g>
        <g fontFamily={fonts.cnHeavy} fontSize="60" textAnchor="middle" fill={GT.ink}>
          <text x="540" y="245" opacity={1-share}>全网如何保持平衡？</text>
          <text x="540" y={245+40*(1-share)} opacity={share}>谁能一起解这道题？</text>
        </g>
        {['发电调出力','配网调储能','用电错峰'].map((label,i)=>{
          const p=k(7.25+i*.54,8.28+i*.54);
          return <text key={i} x={225+i*315} y={1344+(1-p)*44} opacity={p} fontFamily={fonts.cnHeavy} fill={colors[i]} textAnchor="middle" fontSize="40">{label}</text>
        })}
    </svg>
  </CleanGreenStage>
};
export const Act01SceneV13: React.FC<Act01SceneV13Props> = ({
  t,
  fonts,
  media,
  captions = V12_ACT1_CAPTIONS,
  captionT = t,
}) => {
  const f12 = smoothstep(invLerp(T_S02 - XF, T_S02 + 0.12, t));
  const f2b = smoothstep(invLerp(T_CURVE - XF, T_CURVE + 0.12, t));
  const fT1 = smoothstep(invLerp(T_T1 - XF, T_T1 + 0.12, t));
  const f3 = smoothstep(invLerp(T_S03 - XF, T_S03 + 0.12, t));
  const f4 = smoothstep(invLerp(T_S04 - XF, T_S04 + 0.12, t));

  const capTheme = t >= T_S02 && t < T_CURVE ? 'dark' : t >= T_S03 && t < T_S04 ? 'dark' : 'light';

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_S02 + 0.3 && <NoonPriceV10 t={t} fonts={fonts} media={media} />}
      {t >= T_S02 - XF && t < T_CURVE + 0.3 && (
        <div style={{ ...FULL, opacity: f12 }}><DuskRiseV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_CURVE - XF && t < T_T1 + 0.3 && (
        <div style={{ ...FULL, opacity: f2b }}><WinterDemand t={t-T_CURVE} fonts={fonts} /></div>
      )}
      {t >= T_T1 - XF && t < T_S03 + 0.3 && (
        <div style={{ ...FULL, opacity: fT1 }}><HeatmapBar3DV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_S03 - XF && t < T_S04 + 0.3 && (
        <div style={{ ...FULL, opacity: f3 }}><DispatchBalanceV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_S04 - XF && (
        <div style={{ ...FULL, opacity: f4 }}><OpenQuestionV10 t={t} fonts={fonts} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme={capTheme} fonts={fonts} />
    </div>
  );
};

// 第四幕。调节责任制、棱镜分光、双轨吊装与替量和调量。
import React from 'react';
import {
  CX,
  FontPack,
  GT,
  H,
  MediaPackV12,
  STEADY_NUM_STYLE,
  W,
  diffAreaPath,
  huadongTotalLoad,
  sampleCurvePath,
} from '../lib/tokens_v13';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V12_ACT4_CAPTIONS, V12_ACT4_S } from '../lib/timeline_full_v13';
import { CaptionStripV10, CleanGreenStage, EntityIcon, FluidPlate, FULL, SVG_FULL } from '../components/V13Kit';

export interface Act04SceneV15Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV12;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V12_ACT4_S;
// 末点按实际进度采样，面积与轮廓共用同一终点，零进度不挂载路径。
function drawLoad(x0: number, x1: number, y: number, h: number, progress: number) {
  const stop = Math.min(1, Math.max(0, progress));
  return Array.from({ length: Math.ceil(stop * 96) + 1 }, (_, i) => {
    const u = Math.min(i / 96, stop);
    return (i ? 'L' : 'M') + lerp(x0, x1, u).toFixed(1) + ',' + (y - huadongTotalLoad(u) * h).toFixed(1);
  }).join(' ');
}
const T_SLASH = S.s02.start;
const T_STDCURVE = S.s03.start;
const T_PRISM = S.s04.start;
const T_BOX = S.s05.start;
const T_SE_RE = S.s06.start;
const XF = 0.42;

/* Shot 1 (0 .. 10.078s): #14 承包责任制 —— 火电/储能/工厂严格三色分离！ */
const ContractTriadV10:React.FC<{t:number;fonts:FontPack}>=({t,fonts})=>{
  const start=EDITORIAL(invLerp(-.2,.66,t));
  const joins=INOUT(invLerp(1.4,4.7,t));
  const rules=[
    ['责任','交够约定的那份',GT.thermalBlue],
    ['自主','怎样完成，自己决定',GT.emerald],
    ['收益','省下来的归自己',GT.factoryPurple],
  ];
  return <CleanGreenStage gridOpacity={.42}>
    <svg style={SVG_FULL} viewBox="0 0 1080 1920">
      <g opacity={start} transform={'translate(0 '+(1-start)*30+')'}>
        <text x="102" y="214" fontFamily={fonts.cnSub} fontSize="35" fill={GT.emerald}>从承包责任制看电力平衡</text>
        <text x="96" y="335" fontFamily={fonts.cnHeavy} fontSize="78" fill={GT.ink}>每一方都有选择</text>
      </g>
      {rules.map(([label,rule,color],i)=>{
        const k=EDITORIAL(invLerp([4.65,5.91,7.37][i],[5.42,6.75,8.31][i],t));
        const y=780+i*208;
        const curve=(u:number)=>huadongTotalLoad(u)+(1-joins)*(.16*Math.sin(4*Math.PI*u+i*3)+.12*(i-1));
        return <g key={i}>
          <path d={sampleCurvePath(curve,100,978,663,205,OUT(invLerp(i*.3,1.7+i*.3,t)))} fill="none" stroke={color} strokeWidth={3+i} opacity={.65} strokeDasharray={joins===1?'28 56':undefined} strokeDashoffset={28*i-t*24}/>
          <g opacity={k} transform={'translate('+(1-k)*54+' '+y+')'}>
            <path d="M100 -68H970" stroke={GT.hairlineStrong} strokeWidth="1.4"/>
            <text x="102" y="52" fontFamily={fonts.cnHeavy} fontSize="40" fill={color}>{label}</text>
            <text x="346" y="52" fontFamily={fonts.cnHeavy} fontSize="58" fill={GT.ink}>{rule}</text>
          </g>
        </g>
      })}
    </svg>
  </CleanGreenStage>
};
const RegulationArtTitleV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = t - T_SLASH;
  const railP = OUT(invLerp(0.05, 0.72, local));
  const boxP = OUT(invLerp(0.18, 0.85, local));
  const subP = EDITORIAL(invLerp(0.85, 1.45, local));
  const chars = ['调', '节', '责', '任', '制'];

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.14)">
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 统一 -10deg 倾斜几何容器（收敛优雅，不再过斜！所有图形与内部五字严格同步斜切变形！） */}
        <g transform={`translate(${CX} 740) skewX(-10) translate(${-CX} -740)`}>
          {/* 错层翡翠绿投影底座（阶梯层叠微浮雕） */}
          <rect
            x={136}
            y={642}
            width={828 * boxP}
            height={210}
            rx={10}
            fill={GT.emeraldSoft}
            stroke={GT.emerald}
            strokeWidth={1.5}
            strokeOpacity={0.4}
          />
          {/* 主墨绿高雅平行四边形面板 */}
          <rect
            x={118}
            y={624}
            width={828 * boxP}
            height={210}
            rx={10}
            fill={GT.ink}
          />
          {/* 顶部/底部 2px 翡翠科技光轨描边 */}
          <line
            x1={118}
            y1={624}
            x2={118 + 828 * railP}
            y2={624}
            stroke={GT.emeraldBright}
            strokeWidth={4}
          />
          <line
            x1={946 - 828 * railP}
            y1={834}
            x2={946}
            y2={834}
            stroke={GT.emeraldBright}
            strokeWidth={4}
          />
          {/* 同步斜切形变的五字艺术字（带错层浅翡翠立体微浮雕） */}
          {chars.map((ch, i) => {
            const p = OUT(invLerp(0.28 + i * 0.10, 0.88 + i * 0.10, local));
            const tx = 212 + i * 160;
            const dy = lerp(34, 0, p);
            return (
              <g key={ch} opacity={p} transform={`translate(0 ${dy.toFixed(1)})`}>
                {/* 浮雕底层（错位 +5px, +5px 翡翠绿） */}
                <text
                  x={tx + 5}
                  y={770 + 5}
                  textAnchor="middle"
                  fill={GT.emerald}
                  fillOpacity={0.55}
                  fontFamily={fonts.cnHeavy}
                  fontSize={122}
                >
                  {ch}
                </text>
                {/* 锐利纯白主字 */}
                <text
                  x={tx}
                  y={770}
                  textAnchor="middle"
                  fill="#F7FCF9"
                  fontFamily={fonts.cnHeavy}
                  fontSize={122}
                >
                  {ch}
                </text>
              </g>
            );
          })}
        </g>

        {/* 下方清亮副题 */}
        <g opacity={subP} transform={`translate(0 ${lerp(18, 0, subP).toFixed(1)})`}>
          <text x={CX} y={962} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.dinBold} fontSize={26} letterSpacing={8}>
            REGULATION RESPONSIBILITY SYSTEM
          </text>
          <text x={CX} y={1030} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={40}>
            具体怎么运转？
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 3 (14.315 .. 23.194s): 海量用户曲线叠加汇聚为华东真实双峰标准曲线 M(t) */
const StandardCurveStackV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = t - T_STDCURVE;
  const stackP = INOUT(invLerp(0.4, 3.6, local));
  const mergeP = OUT(invLerp(3.2, 5.2, local));

  const X0 = 110;
  const X1 = 970;
  const YBOT = 1140;
  const CH = 545;

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.09)">

      <div style={{ position: 'absolute', left: 60, width: 960, top: 202, textAlign: 'center', opacity: EDITORIAL(invLerp(0.1, 0.8, local)) }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 52, color: GT.ink }}>全网用户曲线叠加</div>
        <div style={{ marginTop: 10, fontFamily: fonts.cnSub, fontSize: 25, color: GT.emerald }}>
          
        </div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
        {[0, 6, 12, 18, 24].map((hr) => {
          const x = lerp(X0, X1, hr / 24);
          return (
            <text key={hr} x={x} y={YBOT + 42} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.dinMed} fontSize={23} style={STEADY_NUM_STYLE}>
              {String(hr).padStart(2, '0')}:00
            </text>
          );
        })}

        {/* 10 条分散的个体用户曲线（紫/蓝/绿轻线条）逐渐叠合汇聚 */}
        {Array.from({ length: 10 }, (_, idx) => {
          const shift = (idx - 4.5) * 0.04;
          const fn = (u: number) => {
            const base = huadongTotalLoad(u);
            const jitter = 0.14 * Math.sin(u * 14 + idx * 1.4) + shift;
            return lerp(base + jitter, base, mergeP);
          };
          const op = (1 - mergeP * 0.65) * OUT(invLerp(idx * 0.06, 0.4 + idx * 0.06, stackP));
          return (
            <path
              key={idx}
              d={sampleCurvePath(fn, X0, X1, YBOT, CH, 1, 72)}
              fill="none"
              stroke={idx % 3 === 0 ? GT.factoryPurple : idx % 3 === 1 ? GT.thermalBlue : GT.emerald}
              strokeWidth={2}
              strokeOpacity={op * 0.52}
            />
          );
        })}

        {/* 叠加成型的主标准曲线 M(t)（醒目翡翠绿实线 + 轻盈半透面积） */}
        {mergeP > 0 && <path
          d={drawLoad(X0, X1, YBOT, CH, mergeP)}
          fill="none"
          stroke={GT.emerald}
          strokeWidth={7.5}
          strokeLinecap="round"
        />}
        <g opacity={OUT(invLerp(4.2, 5.4, local))}>
          <text x={CX} y={455} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={36}>
            标准曲线 M(t)
          </text>
          <text x={CX} y={572} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={24}>
            
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 4: 3/4 侧视 60fps 光学水晶三棱镜等形分束（不压扁！2D 仅留顶栏极简主标题，绝不与 3D 标签抢位） */
const PrismSplit3DV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }> = ({ t, fonts, media }) => {
  const local = t - T_PRISM;
  const dur = T_BOX - T_PRISM;
  const tagIn = OUT(invLerp(0.15, 0.85, local));

  return (
    <div style={{ ...FULL, background: '#EFF7F3' }}>
      <FluidPlate
        asset={media.sceneBPrismV5}
        localT={local}
        shotDur={dur}
        clipDur={879/60}
        trimIn={0.0}
        trimOut={0.0}
        mode="stretch"
        zoomFrom={1.0}
        zoomTo={1.02}
        brightness={1.01}
      />
      <div
        style={{
          position: 'absolute',
          left: 72,
          width: 936,
          top: 112,
          textAlign: 'center',
          pointerEvents: 'none',
          opacity: tagIn * 0.92,
          transform: `translateY(${lerp(10, 0, tagIn).toFixed(1)}px)`,
        }}
      >
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 52, lineHeight: 1.18, letterSpacing: '0.01em', color: '#FFFAEE',textShadow:'0 3px 19px #312b26' }}>
          同一条曲线，按份额交付
        </div>
      </div>
    </div>
  );
};

/* Shot 5: 海运集装箱单镜头无穿模弹性生长与顶替 */
const Container3DV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }> = ({ t, fonts, media }) => {
  const local = t - T_BOX;
  const dur = T_SE_RE - T_BOX;
  const tagIn = OUT(invLerp(0.15, 0.8, local));
  const sppIn = EDITORIAL(invLerp(8.1, 9.55, local));

  return (
    <div style={{ ...FULL, background: '#EFF7F3' }}>
      <FluidPlate
        asset={media.sceneB2ContainersV5}
        localT={local}
        shotDur={dur}
        clipDur={699/60}
        trimIn={0.0}
        trimOut={0.0}
        mode="stretch"
        zoomFrom={1.0}
        zoomTo={1.03}
        brightness={1.01}
      />
      <div style={{ position: 'absolute', left: 60, width: 960, top: 152, textAlign: 'center', opacity: tagIn * Math.abs(1 - 2*sppIn), background: 'linear-gradient(90deg,transparent,#f1f3eff5 21%,#f1f3eff5 79%,transparent)',padding:'20px 0' }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 50, color: GT.ink }}>
          {sppIn > 0.5 ? '电力互替品（SPP）' : '像海运集装箱统一尺寸'}
        </div>
        <div style={{ marginTop: 10, fontFamily: fonts.cnSub, fontSize: 26, color: GT.emerald }}>
          
        </div>
      </div>
    </div>
  );
};

/* Shot 6 (50.151 .. 67.236s): #18 替量 & 调量无遮挡箭头叠加演示（实时把调量叠回原始曲线变成标准替量！） */
const SeReOverlayV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = t - T_SE_RE;
  const seP = OUT(invLerp(0.2, 2.2, local));
  const devIn = OUT(invLerp(4.2, 6.0, local));       // 原始偏离曲线出现
  const arrowIn = OUT(invLerp(6.2, 8.2, local));     // 纯净双向箭头标示 -R / +R（曲线上零遮挡块！）
  const morphP = INOUT(invLerp(9.2, 13.8, local));   // 调量实时叠加回原始曲线 -> 严丝合缝整形成标准替量！
  const eqIn = OUT(invLerp(8.6, 10.2, local));

  const X0 = 110;
  const X1 = 970;
  const YBOT = 1150;
  const CH = 568;

  // 原始自然出力（午间偏高、傍晚偏低，且全周期积分总电量与标准曲线严格一致 -> 调量总和严格为 0！）
  const rawFn = (u: number) => {
    const std = huadongTotalLoad(u);
    // Identical compact lobes shifted by 6 h yield equal energy for either sign.
    const bump=(x:number)=>Math.abs(x)<.145 ? .095*(1+Math.cos(Math.PI*x/.145)) : 0;
    return std+bump(u-.5)-bump(u-.75);
  };
  // 动态叠加过程：从原始曲线平滑被调量“整形成”标准曲线！
  const liveFn = (u: number) => lerp(rawFn(u), huadongTotalLoad(u), morphP);

  // 3 根午间向下箭头 + 3 根傍晚向上箭头（仅干净细箭，绝不压遮挡卡片！）
  const downUs = [0.44, 0.50, 0.56];
  const upUs = [0.71, 0.77, 0.83];

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.10)">

      {/* 顶部双概念并排（无厚框，仅细分隔） */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          width: 912,
          top: 198,
          display: 'flex',
          justifyContent: 'space-between',
          borderBottom: `1.5px solid ${GT.hairline}`,
          paddingBottom: 22,
        }}
      >
        <div style={{ flex: 1, opacity: seP }}>
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 40, color: GT.emerald }}>替量（SE）</div>
          <div style={{ marginTop: 6, fontFamily: fonts.cnReg, fontSize: 24, color: GT.ink2 }}>交付曲线下的总电量</div>
        </div>
        <div style={{ width: 1.5, background: GT.hairline, margin: '0 28px' }} />
        <div style={{ flex: 1, opacity: devIn }}>
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 40, color: GT.thermalBlue }}>调量（RE）</div>
          <div style={{ marginTop: 6, fontFamily: fonts.cnReg, fontSize: 23, color: GT.ink2 }}>把功率从一个时段移到另一个时段</div>
        </div>
      </div>

      {/* 图表上方净空区说明文字（绝不压在曲线上！） */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          width: 912,
          top: 368,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: arrowIn,
        }}
      >
        <div style={{ fontFamily: fonts.cnSub, fontSize: 25, color: GT.amber }}>
          ↓ 午间富余向外挪出（−R）
        </div>
        <div style={{ fontFamily: fonts.dinBlack, fontSize: 32, color: GT.thermalBlue, opacity: eqIn, ...STEADY_NUM_STYLE }}>
          ∑ R = 0
        </div>
        <div style={{ fontFamily: fonts.cnSub, fontSize: 25, color: GT.thermalBlue }}>
          ↑ 傍晚缺口等额补齐（+R）
        </div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <marker id="arr-down" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke={GT.amber} strokeWidth="2.2" strokeLinecap="round" />
          </marker>
          <marker id="arr-up" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 1 1 L 9 5 L 1 9" fill="none" stroke={GT.thermalBlue} strokeWidth="2.2" strokeLinecap="round" />
          </marker>
        </defs>

        <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
        {[0, 6, 12, 18, 24].map((hr) => (
          <text key={hr} x={lerp(X0, X1, hr / 24)} y={YBOT + 42} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.dinMed} fontSize={23} style={STEADY_NUM_STYLE}>
            {String(hr).padStart(2, '0')}:00
          </text>
        ))}

        {/* 替量半透明翡翠绿面积 */}
        {seP > 0 && <path
          d={`${drawLoad(X0, X1, YBOT, CH, seP)} L${lerp(X0, X1, seP).toFixed(1)},${YBOT} L${X0},${YBOT} Z`}
          fill={GT.emerald}
          fillOpacity={0.14}
        />}

        {/* 调量正负差额半透明净面积色带（随叠加归零收敛！） */}
        {devIn > 0.05 && morphP < 0.98 && (
          <>
            <path d={diffAreaPath(liveFn, huadongTotalLoad, 'pos', X0, X1, YBOT, CH)} fill={GT.amber} fillOpacity={0.22 * devIn * (1 - morphP * 0.7)} />
            <path d={diffAreaPath(liveFn, huadongTotalLoad, 'neg', X0, X1, YBOT, CH)} fill={GT.thermalBlue} fillOpacity={0.22 * devIn * (1 - morphP * 0.7)} />
          </>
        )}

        {/* 目标标准曲线（翡翠绿实线） */}
        {seP > 0 && <path d={drawLoad(X0, X1, YBOT, CH, seP)} fill="none" stroke={GT.emerald} strokeWidth={6} strokeLinecap="round" />}

        {/* 原始自然曲线（淡灰虚线参照）与实时被调量整形叠加的曲线（暖琥珀 -> 严丝合缝重合翡翠绿！） */}
        {devIn > 0.05 && (
          <>
            <path d={sampleCurvePath(rawFn, X0, X1, YBOT, CH, 1)} fill="none" stroke={GT.ink3} strokeWidth={2.2} strokeDasharray="7 7" strokeOpacity={0.55} />
            <path
              d={sampleCurvePath(liveFn, X0, X1, YBOT, CH, 1)}
              fill="none"
              stroke={morphP > 0.85 ? GT.emeraldBright : GT.amber}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
          </>
        )}

        {/* 纯净矢量箭头（曲线上零文字遮挡块！仅细箭表达功率挪移方向） */}
        {arrowIn > 0.05 && (
          <g opacity={arrowIn * (1 - morphP * 0.55)}>
            {downUs.map((u) => {
              const x = lerp(X0, X1, u);
              const y1 = YBOT - liveFn(u) * CH + 6;
              const y2 = YBOT - huadongTotalLoad(u) * CH - 6;
              if (y2 - y1 < 12) return null;
              return <line key={u} x1={x} y1={y1} x2={x} y2={y2} stroke={GT.amber} strokeWidth={3} markerEnd="url(#arr-down)" />;
            })}
            {upUs.map((u) => {
              const x = lerp(X0, X1, u);
              const y1 = YBOT - liveFn(u) * CH - 6;
              const y2 = YBOT - huadongTotalLoad(u) * CH + 6;
              if (y1 - y2 < 12) return null;
              return <line key={u} x1={x} y1={y1} x2={x} y2={y2} stroke={GT.thermalBlue} strokeWidth={3} markerEnd="url(#arr-up)" />;
            })}
          </g>
        )}

        {/* 叠加完成状态提示（y=1275，彻底避开曲线与字幕） */}
        <text
          x={CX}
          y={1285}
          textAnchor="middle"
          fill={GT.emerald}
          fontFamily={fonts.cnHeavy}
          fontSize={34}
          opacity={OUT(invLerp(12.2, 13.6, local))}
        >
          实际出力 + 调量 = 约定的交付曲线
        </text>
      </svg>
    </CleanGreenStage>
  );
};

export const Act04SceneV15: React.FC<Act04SceneV15Props> = ({
  t,
  fonts,
  media,
  captions = V12_ACT4_CAPTIONS,
  captionT = t,
}) => {
  const fSlash = smoothstep(invLerp(T_SLASH - XF, T_SLASH + 0.12, t));
  const fStd = smoothstep(invLerp(T_STDCURVE - XF, T_STDCURVE + 0.12, t));
  const fPrism = smoothstep(invLerp(T_PRISM - XF, T_PRISM + 0.12, t));
  const fBox = smoothstep(invLerp(T_BOX - XF, T_BOX + 0.12, t));
  const fSeRe = smoothstep(invLerp(T_SE_RE - XF, T_SE_RE + 0.12, t));

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_SLASH + 0.3 && <ContractTriadV10 t={t} fonts={fonts} />}
      {t >= T_SLASH - XF && t < T_STDCURVE + 0.3 && (
        <div style={{ ...FULL, opacity: fSlash }}><RegulationArtTitleV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_STDCURVE - XF && t < T_PRISM + 0.3 && (
        <div style={{ ...FULL, opacity: fStd }}><StandardCurveStackV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_PRISM - XF && t < T_BOX + 0.3 && (
        <div style={{ ...FULL, opacity: fPrism }}><PrismSplit3DV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_BOX - XF && t < T_SE_RE + 0.3 && (
        <div style={{ ...FULL, opacity: fBox }}><Container3DV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_SE_RE - XF && (
        <div style={{ ...FULL, opacity: fSeRe }}><SeReOverlayV10 t={t} fonts={fonts} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme="light" fonts={fonts} />
    </div>
  );
};

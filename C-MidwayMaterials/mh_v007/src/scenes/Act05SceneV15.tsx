// 第五幕。按论文算例结算两机组，再比较光伏交付方式与三类主体。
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
  huadongPvCurve,
  huadongTotalLoad,
  pvBalancedTargetV12,
  sampleCurvePath,
} from '../lib/tokens_v13';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V12_ACT5_CAPTIONS, V12_ACT5_S } from '../lib/timeline_full_v13';
import { CaptionStripV10, CleanGreenStage, EntityIcon, FluidPlate, FULL, SVG_FULL } from '../components/V13Kit';

export interface Act05SceneV15Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV12;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V12_ACT5_S;
const T_PV = S.s04.start;
const T_PV_CMP = S.s06.start;
const T_ROLES = S.s07.start;
const XF = 0.45;

/* Shot 1: 重算两机组完整透明计算过程 */
const RecalcTwoUnitsV10: React.FC<{ t:number; fonts:FontPack }>=({t,fonts})=>{
  const ramp=(a:number,b:number)=>INOUT(invLerp(a,b,t));
  const p=ramp(.16,2.1), split=ramp(3.3,5.76), actual=ramp(7.18,9.2), buy=ramp(10.32,13.85);
  const q=ramp(16.9,18.52);
  const axes=[0,40,80,120];
  const y=(v:number)=>818-v*3.12;
  const x=[236,396,710,870], v=[88.5,58.5,111.5,41.5], ref=[98,49,102,51];
  const ink=GT.ink;
  return <CleanGreenStage gridOpacity={.50}>
    <svg style={SVG_FULL} viewBox="0 0 1080 1920">
      <g fontFamily={fonts.cnHeavy} opacity={OUT(invLerp(-.3,.57,t))}>
        <text x="80" y="193" fontSize="33" fill={GT.emerald}>两台机组重新结算</text>
        <text x="76" y="295" fontSize="64" fill={ink} opacity={1-q}>高峰和低谷，按 2∶1 交付</text>
        <text x="76" y="295" fontSize="64" fill={ink} opacity={q}>调节缺口由谁来付？</text>
      </g>
      <g opacity={p} transform={'translate(0 '+(1-p)*36+')'}>
        <text x="73" y="355" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize="25">时段电量 / MWh</text>
        {axes.map(tick=><g key={tick}>
          <line x1="132" x2="982" y1={y(tick)} y2={y(tick)} stroke={GT.hairlineStrong} strokeWidth="1.6" strokeDasharray={tick?'4 7':'none'}/>
          <text x="116" y={y(tick)+9} fontSize="26" textAnchor="end" fontFamily={fonts.dinMed} fill={GT.ink2}>{tick}</text>
        </g>)}
        {[0,1].map(i=><text key={i} x={316+474*i} y="392" textAnchor="middle" fontFamily={fonts.cnHeavy} fontSize="32" fill={i?GT.thermalBlue:GT.amber}>{i?'1 号机':'2 号机'}</text>)}
        {x.map((cx,i)=>{
          const k=ramp(.52+i*.15,2.1+i*.15);
          const height=lerp(i%2?50:100,lerp(ref[i],v[i],actual),split)*k;
          const col=i<2?GT.amber:GT.thermalBlue;
          return <g key={i}>
            <rect x={cx-49} y={y(height)} width="98" height={818-y(height)} fill={col} opacity=".87" rx="3"/>
            <text x={cx} y={y(height)+76} fill="#fff" fontSize="32" textAnchor="middle" fontFamily={fonts.dinBold} opacity={k}>{height.toFixed(1)}</text>
            <path d={'M'+(cx-68)+' '+y(ref[i])+'h136'} stroke={ink} strokeWidth="3" strokeDasharray="8 5" opacity={split}/>
            <text x={cx} y={y(Math.max(v[i],ref[i]))-21} fill={ink} fontFamily={fonts.cnSub} fontSize="24" textAnchor="middle" opacity={split}>应交 {ref[i]}</text>
            <text x={cx} y="866" fontSize="28" fontFamily={fonts.cnSub} textAnchor="middle" fill={ink}>{i%2?'低谷':'高峰'}</text>
          </g>
        })}
        <g opacity={buy} fill={GT.emerald}>
          <path d="M 620 655 H 494 l 15 -10 m -15 10 l 15 10" fill="none" stroke={GT.emerald} strokeWidth="4" strokeDasharray="9 3" strokeDashoffset={-t*27}/>
          <text x="554" y="624" fontSize="26" fontFamily={fonts.cnHeavy} textAnchor="middle">提供调量</text>
        </g>
      </g>
      <line x1="83" x2="997" y1="932" y2="932" stroke={GT.hairlineStrong} strokeWidth="2"/>
      <g opacity={actual*(1-q)} fontFamily={fonts.cnHeavy}>
        <text x="86" y="1040" fontSize="40" fill={ink}>2 号机</text>
        <text x="301" y="1040" fontSize="40" fill={GT.coral}>高峰少 9.5</text>
        <text x="665" y="1040" fontSize="40" fill={GT.emerald}>低谷多 9.5</text>
        <g opacity={buy} transform={'translate(0 '+(1-buy)*40+')'}>
          <text x="88" y="1168" fontSize="34" fill={GT.ink2}>向 1 号机购买 19 MWh 调量</text>
          <text x="84" y="1308" fontSize="76" fill={GT.emerald}>19 × 3.5 = 66.5 元</text>
        </g>
      </g>
      <g opacity={q} fontFamily={fonts.cnSub} fontSize="27" fill={GT.ink2}>
        <text x="84" y="991">相对正常爬坡的增量 / 元</text>
        <text x="644" y="991" textAnchor="end">原规则</text>
        <text x="965" y="991" textAnchor="end">调节责任制</text>
        {[['2 号机利润','+20','−2.3'],['1 号机利润','+60','+36.8'],['用户多付电费','+100','+56']].map(([label,a,b],i)=>{
          const k=ramp([17.91,20.56,23.7][i],[19.94,22.38,25.98][i]); const col=[GT.coral,GT.thermalBlue,GT.emerald][i];
          return <g key={i} opacity={k} transform={'translate(0 '+(1078+i*119+26*(1-k))+')'}>
            <text x="84" fontFamily={fonts.cnHeavy} fontSize="39" fill={ink}>{label}</text>
            <text x="644" textAnchor="end" fontFamily={fonts.dinBlack} fontSize="54">{a}</text>
            <path d="M690 -17H749L738 -28M749 -17L738 -6" stroke={GT.ink3} strokeWidth="3" fill="none"/>
            <text x="965" textAnchor="end" fontFamily={fonts.dinBlack} fontSize={i===2?84:60} fill={col}>{b}</text>
          </g>
        })}
      </g>
    </svg>
  </CleanGreenStage>
};
const PvShapingV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_PV);
  const retire = smoothstep(invLerp(T_ROLES - 0.63, T_ROLES - 0.06, t));
  const showRoutes = local >= T_PV_CMP - T_PV - 0.3;
  const routesIn = OUT(invLerp(T_PV_CMP - T_PV, T_PV_CMP - T_PV + 1.4, local));
  const shapeP = INOUT(invLerp(9.0, 14.8, local));

  const targetStd = (u: number) => pvBalancedTargetV12(u);
  const pvOnly = (u: number) => huadongPvCurve(u);
  const shapedLive = (u: number) => lerp(pvOnly(u), targetStd(u), shapeP);

  const X0 = 108;
  const X1 = 972;
  const YBOT = 1235;
  const CH = 465;

  return (
    <div style={FULL}>
      {/* 微距与高空阵列用 60 fps 三维镜头，中间两段为储能与风光场站 */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: 640, overflow: 'hidden' }}>
        {[
          {asset:media.h3PvCleanNativeV10, start:T_PV,clip:7.60},
          {asset:media.v11_08, start:T_PV+7.16,clip:6.55},
          {asset:media.h3Endogenous, start:T_PV+14.14,clip:6.55},
          {asset:media.h3PvGeometric,start:T_PV+20.20,clip:7.60},
        ].map(({asset,start,clip},i)=>{
          const stop=[T_PV+7.16,T_PV+14.14,T_PV+20.20,T_ROLES][i];
          if(t<start-.48||t>stop+.4)return null;
          return <div key={i} style={{position:'absolute',inset:0,opacity:i?smoothstep(invLerp(start-.4,start+.24,t)):1}}>
            <FluidPlate asset={asset} localT={t-start} shotDur={stop-start} clipDur={clip} trimIn={.04} trimOut={.05} zoomFrom={1.005} zoomTo={1.039} saturate={.9}/>
          </div>;
        })}
        <div
          style={{
            ...FULL,
            background:
              'linear-gradient(180deg, rgba(244,251,247,0.75) 0%, rgba(244,251,247,0.0) 32%), ' +
              'linear-gradient(0deg, #F2F9F5 0%, rgba(242,249,245,0.85) 20%, rgba(242,249,245,0.0) 48%)',
          }}
        />
      </div>

      {/* 下半区：清亮薄荷画布承载真实光伏曲线 + 调量差额叠合 / 自由比选三路线 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 600,
          width: W,
          height: H - 600,
          background: `linear-gradient(180deg, #F2F9F5 0%, ${GT.bgBot} 100%)`,
        }}
      />

      <svg style={{ ...SVG_FULL, zIndex: 20 }} viewBox={`0 0 ${W} ${H}`}>
        {/* 曲线图阶段（0..20s 充分展示光伏单峰 -> 真实差额 -> 叠合成电力互替品标准曲线！） */}
        <g opacity={1-routesIn}>
          <text x={CX} y={672} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={36}>
            {local<8.76?'日落后，光伏出力归零':'用调量补齐交付曲线'}
          </text>
          {/* 清晰图例横条（在曲线上方，零重叠！） */}
          <g transform="translate(0 715)">
            <circle cx={195} cy={0} r={7} fill={GT.amber} />
            <text x={212} y={8} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={23}>光伏出力</text>
            <circle cx={465} cy={0} r={7} fill={GT.emerald} />
            <text x={482} y={8} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={23}>约定出力</text>
            <circle cx={755} cy={0} r={7} fill={GT.thermalBlue} />
            <text x={772} y={8} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={23}>所购调量</text>
          </g>

          <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
          {[0, 6, 12, 18, 24].map((hr) => (
            <text key={hr} x={lerp(X0, X1, hr / 24)} y={YBOT + 38} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.dinMed} fontSize={22} style={STEADY_NUM_STYLE}>
              {String(hr).padStart(2, '0')}:00
            </text>
          ))}

          {/* 午间光伏高出标准线部分（暖琥珀半透明，需挪出 -R）与傍晚/早晚光伏归零缺口（科技蓝半透明，需购入 +R） */}
          <path d={diffAreaPath(shapedLive, targetStd, 'pos', X0, X1, YBOT, CH)} fill={GT.amber} fillOpacity={0.24 * (1 - shapeP * 0.6)} />
          <path d={diffAreaPath(shapedLive, targetStd, 'neg', X0, X1, YBOT, CH)} fill={GT.thermalBlue} fillOpacity={0.22 * (1 - shapeP * 0.6)} />

          <path d="M108 783V1235H972" stroke={GT.hairlineStrong} strokeWidth="2" fill="none"/>
          <text x="108" y="778" fontSize="21" fontFamily={fonts.cnSub} fill={GT.ink2}>相对功率</text>
          <text x="944" y="1324" fontSize="21" fontFamily={fonts.cnSub} fill={GT.ink2}>时刻</text>
          <path d={sampleCurvePath(pvOnly, X0, X1, YBOT, CH, 1)} fill="none" stroke={GT.amber} strokeWidth={2.5} strokeDasharray="7 6" strokeOpacity={0.65} />
          {/* 目标电力互替品标准双峰曲线（翡翠绿） */}
          <path d={sampleCurvePath(targetStd, X0, X1, YBOT, CH, 1)} fill="none" stroke={GT.emerald} strokeWidth={5.5} strokeLinecap="round" />
          {/* 动态叠合结果曲线 */}
          <path d={sampleCurvePath(shapedLive, X0, X1, YBOT, CH, 1)} fill="none" stroke={shapeP > 0.85 ? GT.emeraldBright : GT.amber} strokeWidth={4.5} />

          {/* 干净指示标注（位于曲线外侧，绝不压线） */}
          <text x={lerp(X0, X1, 0.52)} y={YBOT - 410} textAnchor="middle" fill={GT.amber} fontFamily={fonts.cnHeavy} fontSize={25}>
            午间移出
          </text>
          <text x={lerp(X0, X1, 0.80)} y={YBOT - 207} textAnchor="middle" fill={GT.thermalBlue} fontFamily={fonts.cnHeavy} fontSize={25}>
            傍晚补入
          </text>
        </g>

        {/* 三条低成本比选路径（49.5s 淡入，无厚重圆角卡片，开放三列直比） */}
        {showRoutes && (
          <g opacity={routesIn * (1 - retire)} transform={`translate(0 ${(lerp(24, 0, routesIn) - 24 * retire).toFixed(1)})`}>
            <text x={CX} y={688} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={40}>
              怎样补上傍晚的缺口？
            </text>
            <line x1={92} y1={735} x2={988} y2={735} stroke={GT.hairlineStrong} strokeWidth={1.6} />

            {[
              { kind: 'storage' as const, title: '自配储能', desc: '午存晚放自己补齐', color: GT.emerald, x: 224 },
              { kind: 'vpp' as const, title: '购买调量', desc: '在市场比价买服务', color: GT.thermalBlue, x: 540 },
              { kind: 'thermal' as const, title: '电源打捆', desc: '与火电水电互补组合', color: GT.factoryPurple, x: 856 },
            ].map((r, i) => {
              const k=OUT(invLerp([22,23.85,24.52][i],[22.65,24.45,25.21][i],local));
              return (
                <g key={r.title} opacity={k}>
                  <EntityIcon kind={r.kind} x={r.x} y={865} size={98} color={r.color} />
                  <text x={r.x} y={978} textAnchor="middle" fill={r.color} fontFamily={fonts.cnHeavy} fontSize={32}>
                    {r.title}
                  </text>
                  <text x={r.x} y={1020} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>
                    {r.desc}
                  </text>
                </g>
              );
            })}

            <line x1={92} y1={1095} x2={988} y2={1095} stroke={GT.hairline} strokeWidth={1.4} />
            <text x={CX} y={1175} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={34} opacity={OUT(invLerp(26.12,27.28,local))}>
              比较三种方案的总成本
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

/* Shot 3 (60.945 .. 80.378s): #20 三类市场角色（彻底去 AI 圆角左色条卡片！右侧空白直接绘三类专属曲线！） */
const ThreeRolesCurvesV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_ROLES);
  const intro = smoothstep(invLerp(T_ROLES - 0.19, T_ROLES + 0.43, t));

  const roles = [
    {
      num: '01',
      kind: 'home' as const,
      title: '普通用电主体',
      badge: '支付方',
      desc: '购买电力互替品 换来稳定供电',
      color: GT.factoryPurple,
      delay: 0.4,
      curveKind: 'load' as const,
    },
    {
      num: '02',
      kind: 'thermal' as const,
      title: '供电主体',
      badge: '交付替量',
      desc: '按标准形状交付 余力可售调量',
      color: GT.thermalBlue,
      delay: 6.2,
      curveKind: 'supply' as const,
    },
    {
      num: '03',
      kind: 'storage' as const,
      title: '调节主体',
      badge: '专产调量',
      desc: '净发电量为零 低充高放或移峰',
      color: GT.emerald,
      delay: 10.6,
      curveKind: 'reg' as const,
    },
  ];

  const regFn = (u: number) =>
    0.50 - 0.36 * Math.exp(-Math.pow((u - 0.48) / 0.10, 2)) + 0.36 * Math.exp(-Math.pow((u - 0.78) / 0.10, 2));

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.09)">

      <div style={{ position: 'absolute', left: 60, width: 960, top: 156 + 22 * (1 - intro), opacity: intro, textAlign: 'center' }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 50, color: GT.ink }}>谁买电，谁供电，谁调节？</div>
      </div>

      {/* 极简开放 3 行横线排版（绝无圆角矩形卡片与左侧粗色条！） */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {roles.map((r, idx) => {
          const yTop = 330 + idx * 335;
          const k = OUT(invLerp(r.delay, r.delay + 1.1, local));
          const drawP = OUT(invLerp(r.delay + 0.3, r.delay + 1.8, local));
          const cx0 = 560;
          const cx1 = 980;
          const yBot = yTop + 235;
          const ch = 170;

          return (
            <g key={r.title} opacity={k} transform={`translate(0 ${lerp(22, 0, k).toFixed(1)})`}>
              {/* 顶部 1.5px 极细编辑横线 */}
              <line x1={84} y1={yTop} x2={996} y2={yTop} stroke={GT.hairlineStrong} strokeWidth={1.5} />

              {/* 左侧信息列（x=84..520） */}
              <EntityIcon kind={r.kind} x={128} y={yTop + 88} size={64} color={r.color} />
              <text x={182} y={yTop + 76} fill={r.color} fontFamily={fonts.dinBlack} fontSize={22} style={STEADY_NUM_STYLE}>
                {r.num} {r.badge}
              </text>
              <text x={182} y={yTop + 124} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={36}>
                {r.title}
              </text>
              <text x={88} y={yTop + 190} fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={23}>
                {r.desc}
              </text>

              {/* 右侧空白区直嵌专属矢量曲线（x=560..980，零框零遮挡！） */}
              <line x1={cx0} y1={r.curveKind === 'reg' ? yTop + 150 : yBot} x2={cx1} y2={r.curveKind === 'reg' ? yTop + 150 : yBot} stroke={GT.hairlineStrong} strokeWidth={1.5} strokeDasharray={r.curveKind === 'reg' ? '5 5' : undefined} />

              {r.curveKind === 'load' && (
                <>
                  <path d={`${sampleCurvePath(huadongTotalLoad, cx0, cx1, yBot, ch, drawP)} L${lerp(cx0, cx1, drawP).toFixed(1)},${yBot} L${cx0},${yBot} Z`} fill={r.color} fillOpacity={0.14} />
                  <path d={sampleCurvePath(huadongTotalLoad, cx0, cx1, yBot, ch, drawP)} fill="none" stroke={r.color} strokeWidth={4.5} strokeLinecap="round" />
                  <text x={cx1} y={yTop + 56} textAnchor="end" fill={r.color} fontFamily={fonts.cnSub} fontSize={20}>全网双峰用电需求曲线</text>
                </>
              )}

              {r.curveKind === 'supply' && (
                <>
                  <path d={sampleCurvePath((u) => huadongTotalLoad(u) * 0.72, cx0, cx1, yBot, ch, drawP)} fill="none" stroke={r.color} strokeWidth={4.5} strokeLinecap="round" />
                  <path d={sampleCurvePath((u) => huadongTotalLoad(u) * 0.94, cx0, cx1, yBot, ch, drawP)} fill="none" stroke={GT.emerald} strokeWidth={2.5} strokeDasharray="6 5" />
                  <text x={cx1} y={yTop + 56} textAnchor="end" fill={r.color} fontFamily={fonts.cnSub} fontSize={20}>替量曲线 + 富余调量空间</text>
                </>
              )}

              {r.curveKind === 'reg' && (
                <>
                  <path d={diffAreaPath(regFn, () => 0.50, 'pos', cx0, cx1, yBot, ch)} fill={GT.emerald} fillOpacity={0.22 * drawP} />
                  <path d={diffAreaPath(regFn, () => 0.50, 'neg', cx0, cx1, yBot, ch)} fill={GT.thermalBlue} fillOpacity={0.22 * drawP} />
                  <path d={sampleCurvePath(regFn, cx0, cx1, yBot, ch, drawP)} fill="none" stroke={r.color} strokeWidth={4.5} strokeLinecap="round" />
                  <text x={cx1} y={yTop + 56} textAnchor="end" fill={r.color} fontFamily={fonts.cnSub} fontSize={20}>充放对称 净电量 ∑ = 0</text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </CleanGreenStage>
  );
};

export const Act05SceneV15: React.FC<Act05SceneV15Props> = ({
  t,
  fonts,
  media,
  captions = V12_ACT5_CAPTIONS,
  captionT = t,
}) => {
  const fPv = smoothstep(invLerp(T_PV - XF, T_PV + 0.12, t));
  const fRoles = smoothstep(invLerp(T_ROLES - XF, T_ROLES + 0.12, t));

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_PV + 0.3 && <RecalcTwoUnitsV10 t={t} fonts={fonts} />}
      {t >= T_PV - XF && t < T_ROLES + 0.3 && (
        <div style={{ ...FULL, isolation: "isolate", zIndex: 1, opacity: fPv }}><PvShapingV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_ROLES - XF && (
        <div style={{ ...FULL, isolation: "isolate", zIndex: 2, opacity: fRoles }}><ThreeRolesCurvesV10 t={t} fonts={fonts} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme="light" fonts={fonts} />
    </div>
  );
};

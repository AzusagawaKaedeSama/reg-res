// Act 2 V10 — 现行电价形成、十年交织实证、精准制度靶心与储能困境（117.569s）
// 严格落实：
// #7 清晰分时切片 + 报价集中优化出清边际电价动画
// #8 替换化工厂素材 -> 正宗现代双曲线冷却塔+汽机房实景 h3ThermalPlantV10
// #9 十年同步推进：政策档案卡片翻页 + 光学放大镜 + 国家能源局 2015–2025 真实风光装机逐年数据图（1.71→18.40亿千瓦）
// #10 删去正弦波！把风电与架空输电铁塔实景提前挪到交织段
// #11 精准画靶子：新能源起伏+网架条件 -> 急缺调节能力 -> 现行分时电价三大缺口
// #12 先褒扬储能抹平波动的价值（配全新阳光储能站 h3StorageParkV10），再设问，彻底去 AI 圆角左色条卡片，清晰对比台区储能 vs 用户侧储能！
import React from 'react';
import {
  CHINA_WIND_PV_DATA,
  CX,
  FontPack,
  GT,
  H,
  MediaPackV10,
  STEADY_NUM_STYLE,
  W,
  huadongNetLoad,
  sampleCurvePath,
} from '../lib/tokens_v10';
import { EDITORIAL, INOUT, MECH, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V10_ACT2_CAPTIONS, V10_ACT2_S } from '../lib/timeline_full_v10';
import { CaptionStripV10, CleanGreenStage, EntityIcon, FluidPlate, FULL, SVG_FULL, TopActTag } from '../components/V10Kit';

export interface Act02SceneV10Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV10;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V10_ACT2_S;
const T_THERMAL = S.s03.start; // 14.407 煤电和气电正宗电厂实景
const T_DECADE = S.s04.start;  // 26.692 2015-2025 政策翻页放大镜 + 真实风光装机增长图
const T_INTER = 47.00;         // 同步推进深度交织 -> 风电 + 输电铁塔提前登场（零正弦波！）
const T_TARGET = S.s05.start;  // 52.457 精准画靶心（调节能力缺口 + 分时电价未定价）
const T_ST_GOOD = S.s07.start; // 76.135 肯定储能价值（新储能实景 + 平抑波动演示）
const T_ST_WHY = 89.00;        // 设问利用率偏低 + 台区储能 vs 用户侧储能无框对比
const XF = 0.45;

/* Shot 1 (0 .. 14.407s): #7 按时段切块 + 报价阶梯集中优化出清边际电价 */
const MeritOrderV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const sliceP = OUT(invLerp(4.2, 6.8, t));
  const stepP = OUT(invLerp(7.8, 10.6, t));
  const clearP = OUT(invLerp(10.6, 12.6, t));

  const X0 = 115;
  const X1 = 965;
  const YBOT = 1175;
  const CH = 470;
  const slots = [
    { label: '水/核电', w: 170, h: 95, col: GT.emerald },
    { label: '主力煤电 A', w: 230, h: 210, col: GT.thermalBlue },
    { label: '主力煤电 B', w: 210, h: 295, col: '#2890C6' },
    { label: '气电顶峰', w: 180, h: 395, col: GT.amber },
  ];
  const demandX = X0 + 575;
  const clearY = YBOT - 295;

  return (
    <CleanGreenStage radialTint="rgba(14, 119, 174, 0.08)">
      <TopActTag label="现行电价形成机理" theme="light" fonts={fonts} />

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 196,
          textAlign: 'center',
          opacity: EDITORIAL(invLerp(0.15, 0.9, t)),
        }}
      >
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 52, color: GT.ink }}>分时段集中优化 · 统一边际出清</div>
        <div style={{ marginTop: 10, fontFamily: fonts.cnReg, fontSize: 24, color: GT.ink2 }}>
          一天切分为 24 / 96 个独立时段，各时段按最后中标机组统一结算
        </div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 顶部 24 小时切片条（y=360..445） */}
        <g opacity={OUT(invLerp(2.0, 3.6, t))}>
          <text x={X0} y={352} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={22}>
            一天切分为独立时段（每小时 / 每 15 分钟）
          </text>
          {Array.from({ length: 24 }, (_, i) => {
            const bx = X0 + i * ((X1 - X0) / 24);
            const bw = (X1 - X0) / 24 - 4;
            const active = i === 18;
            const p = OUT(invLerp(i * 0.03, 0.35 + i * 0.03, sliceP));
            return (
              <rect
                key={i}
                x={bx}
                y={374}
                width={bw}
                height={58 * Math.max(0.15, p)}
                rx={4}
                fill={active ? GT.emerald : i % 2 === 0 ? 'rgba(14,119,174,0.18)' : 'rgba(12,150,108,0.14)'}
                stroke={active ? GT.emerald : 'none'}
                strokeWidth={2}
              />
            );
          })}
          <text x={X0 + 18.5 * ((X1 - X0) / 24)} y={462} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.dinBold} fontSize={20} opacity={sliceP}>
            单时段切片出清 ↓
          </text>
        </g>

        {/* 下方阶梯报价出清图（y=640..1175） */}
        <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
        <line x1={X0} y1={YBOT - CH - 40} x2={X0} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
        <text x={X0 + 12} y={YBOT - CH - 16} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={22}>报价（元/度）</text>
        <text x={X1} y={YBOT + 42} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={22}>累计发电出力 →</text>

        {(() => {
          let curX = X0 + 16;
          return slots.map((sl, idx) => {
            const x = curX;
            curX += sl.w + 8;
            const k = OUT(invLerp(idx * 0.16, 0.45 + idx * 0.16, stepP));
            const bh = sl.h * k;
            const isMarginal = idx === 2;
            return (
              <g key={sl.label} opacity={k}>
                <rect
                  x={x}
                  y={YBOT - bh}
                  width={sl.w}
                  height={bh}
                  rx={6}
                  fill={sl.col}
                  fillOpacity={idx <= 2 ? 0.22 : 0.10}
                  stroke={sl.col}
                  strokeWidth={isMarginal ? 3.5 : 2}
                />
                <text x={x + sl.w * 0.5} y={YBOT - bh - 14} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnSub} fontSize={22}>
                  {sl.label}
                </text>
              </g>
            );
          });
        })()}

        {/* 需求竖线与统一出清边际电价横线 */}
        <g opacity={clearP}>
          <line x1={demandX} y1={YBOT - CH - 10} x2={demandX} y2={YBOT} stroke={GT.coral} strokeWidth={3} strokeDasharray="8 6" />
          <text x={demandX} y={YBOT - CH - 22} textAnchor="middle" fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize={25}>
            本时段用电需求
          </text>
          <line x1={X0} y1={clearY} x2={lerp(X0, X1 - 20, clearP)} y2={clearY} stroke={GT.emerald} strokeWidth={4} />
          <circle cx={demandX} cy={clearY} r={11} fill="#FFFFFF" stroke={GT.emerald} strokeWidth={5} />
          <rect x={X1 - 285} y={clearY + 14} width={275} height={46} rx={10} fill={GT.emerald} />
          <text x={X1 - 148} y={clearY + 45} textAnchor="middle" fill="#FFFFFF" fontFamily={fonts.cnHeavy} fontSize={23}>
            统一出清边际电价
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 2 (14.407 .. 26.692s): #8 正宗现代火电/气电冷却塔+汽机房实景（清亮日光，绝非化工厂！） */
const ThermalHeritageV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_THERMAL);
  const inP = EDITORIAL(invLerp(0.15, 0.9, local));

  return (
    <div style={FULL}>
      <FluidPlate
        asset={media.h3ThermalPlantV10 ?? media.s10Thermal}
        localT={local}
        shotDur={T_DECADE - T_THERMAL}
        clipDur={5.9}
        trimIn={0.3}
        trimOut={0.3}
        mode="pingpong"
        zoomFrom={1.0}
        zoomTo={1.06}
        brightness={1.04}
      />
      <div style={{ ...FULL, background: GT.scrimTopLight }} />
      <div style={{ ...FULL, background: GT.scrimBotLight }} />

      <TopActTag label="1980s–1990s · 欧美经典电力市场" theme="light" opacity={inP} fonts={fonts} />

      <div
        style={{
          position: 'absolute',
          left: 80,
          width: 920,
          top: 196,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: inP,
          transform: `translateY(${lerp(18, 0, inP).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            padding: '22px 42px',
            borderRadius: 20,
            background: 'rgba(255,255,255,0.88)',
            border: `1.5px solid rgba(14,119,174,0.22)`,
            boxShadow: '0 14px 38px rgba(13,38,32,0.10)',
            textAlign: 'center',
          }}
        >
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 44, color: GT.ink }}>煤电与气电主导时代</div>
          <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center', gap: 36, fontFamily: fonts.cnSub, fontSize: 25, color: GT.thermalBlue }}>
            <span>出力稳定可控</span>
            <span style={{ color: GT.ink3 }}>·</span>
            <span>系统调节充裕</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* Shot 3 (26.692 .. 47.00s): #9 十年同步推进 —— 政策档案卡片翻页 + 光学放大镜 + 2015–2025 国家能源局真实风光装机柱线图！ */
const PolicyAndGrowthV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_DECADE);
  // 政策三节点翻页与风光装机柱状图同步推进：
  // 0..3.2s -> 2015电改9号文；3.2..6.1s -> 2017首批8省试点；6.1..20.3s -> 2023—2025 陆续转正 + 装机从 1.7 跃升到 18.4 亿千瓦！
  const pageIdx = local < 3.2 ? 0 : local < 6.1 ? 1 : 2;
  const chartIn = OUT(invLerp(0.8, 1.8, local));
  const chartP = OUT(invLerp(1.2, 16.5, local));

  const docs = [
    { year: '2015', code: '中发〔2015〕9号', title: '《关于进一步深化电力体制改革的若干意见》', key: '管住中间 · 放开两头 · 建立电力现货市场', col: GT.thermalBlue },
    { year: '2017', code: '发改办能源〔2017〕1453号', title: '《关于开展电力现货市场建设试点工作的通知》', key: '广东 · 蒙西 · 浙江 · 山西 · 山东 · 福建 · 四川 · 甘肃', col: GT.emerald },
    { year: '2023—2025', code: '连续结算 → 正式运行', title: '省级电力现货市场陆续“转正”', key: '2023年底 山西 / 广东率先转正，山东 / 甘肃 / 蒙西 / 湖北 / 浙江接连跟进', col: GT.emeraldBright },
  ];

  // 纤细光学放大镜沿政策卡年份标头与右侧文号轻盈扫过（不遮挡正文，全程柔和呼吸！）
  const lensX = lerp(240, 820, 0.5 + 0.5 * Math.sin(local * 0.95));
  const lensY = 266;

  // 下半部 2015–2025 真实装机柱图（y=810..1290）
  const X0 = 104;
  const X1 = 976;
  const YBOT = 1280;
  const CH = 410;
  const maxGW = 20.0; // 20 亿千瓦刻度顶

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.09)">
      <TopActTag label="2015 — 2025 · 政策推进 × 风光跃升" theme="light" fonts={fonts} />

      {/* 上半部：政策文件翻页档案堆叠（#9 翻书翻页感 + 光学放大镜！） */}
      <div style={{ position: 'absolute', left: 96, top: 204, width: 888, height: 390 }}>
        {docs.map((doc, idx) => {
          const isCur = idx === pageIdx;
          const isPast = idx < pageIdx;
          const enterK = OUT(invLerp(idx === 0 ? 0 : idx === 1 ? 3.2 : 6.8, idx === 0 ? 0.65 : idx === 1 ? 4.0 : 7.6, local));
          const tx = isPast ? -44 - (pageIdx - idx) * 22 : lerp(90, 0, enterK);
          const ty = isPast ? -18 - (pageIdx - idx) * 14 : (idx - pageIdx) * 18;
          const rot = isPast ? -3.5 * (pageIdx - idx) : lerp(4, 0, enterK);
          const op = isPast ? 0.32 : isCur ? 1 : 0;
          return (
            <div
              key={doc.year}
              style={{
                position: 'absolute',
                inset: 0,
                background: '#FFFFFF',
                border: `1.5px solid ${isCur ? doc.col : GT.hairline}`,
                borderRadius: 16,
                padding: '32px 40px',
                boxShadow: isCur ? '0 22px 52px rgba(13, 38, 32, 0.11)' : '0 8px 20px rgba(13,38,32,0.05)',
                opacity: op,
                transform: `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`,
                zIndex: isCur ? 10 : idx,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: `1px solid ${GT.hairline}` }}>
                <span style={{ fontFamily: fonts.dinBlack, fontSize: 44, color: doc.col, ...STEADY_NUM_STYLE }}>{doc.year}</span>
                <span style={{ fontFamily: fonts.cnReg, fontSize: 21, color: GT.ink3 }}>{doc.code}</span>
              </div>
              <div style={{ marginTop: 22, fontFamily: fonts.cnHeavy, fontSize: 32, color: GT.ink, lineHeight: 1.38 }}>
                {doc.title}
              </div>
              <div style={{ marginTop: 20, fontFamily: fonts.cnSub, fontSize: 25, color: doc.col, lineHeight: 1.48 }}>
                {doc.key}
              </div>
            </div>
          );
        })}
      </div>

      {/* 光学放大镜聚焦圈（仅轻扫顶部年份/文号栏，绝不遮挡政策正文！） */}
      <svg style={{ ...SVG_FULL, zIndex: 25 }} viewBox={`0 0 ${W} ${H}`}>
        <g opacity={OUT(invLerp(0.6, 1.4, local)) * (1 - smoothstep(invLerp(13.5, 14.8, local)))}>
          <circle cx={lensX} cy={lensY} r={44} fill="rgba(22, 185, 133, 0.07)" stroke={GT.emerald} strokeWidth={2.4} strokeOpacity={0.75} />
          <circle cx={lensX} cy={lensY} r={37} fill="none" stroke="#FFFFFF" strokeWidth={1.5} strokeOpacity={0.85} />
          <line x1={lensX + 31} y1={lensY + 31} x2={lensX + 54} y2={lensY + 54} stroke={GT.emerald} strokeWidth={5} strokeLinecap="round" strokeOpacity={0.8} />
        </g>

        {/* 下半部：国家能源局 2015–2025 真实风光装机堆叠柱状图（与上方政策年份同步生长 1.71 -> 18.40 亿千瓦！） */}
        <g opacity={chartIn}>
          <text x={X0} y={762} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={30}>
            全国风电 + 光伏累计装机容量（亿千瓦）
          </text>
          <text x={X1} y={762} textAnchor="end" fill={GT.ink3} fontFamily={fonts.cnReg} fontSize={21}>
            数据来源：国家能源局历年统计
          </text>
          {/* 图例 */}
          <rect x={X0} y={786} width={18} height={14} rx={3} fill={GT.thermalBlue} />
          <text x={X0 + 26} y={799} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={21}>风电 (1.28 → 6.40)</text>
          <rect x={X0 + 245} y={786} width={18} height={14} rx={3} fill={GT.emerald} />
          <text x={X0 + 271} y={799} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={21}>光伏 (0.43 → 12.00)</text>

          <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
          {[5, 10, 15, 20].map((v) => {
            const yy = YBOT - (v / maxGW) * CH;
            return (
              <g key={v}>
                <line x1={X0} y1={yy} x2={X1} y2={yy} stroke={GT.hairline} strokeWidth={1} strokeDasharray="5 7" />
                <text x={X0 - 12} y={yy + 6} textAnchor="end" fill={GT.ink3} fontFamily={fonts.dinMed} fontSize={19} style={STEADY_NUM_STYLE}>
                  {v}
                </text>
              </g>
            );
          })}

          {CHINA_WIND_PV_DATA.map((d, idx) => {
            const bw = 48;
            const gap = (X1 - X0 - 20) / CHINA_WIND_PV_DATA.length;
            const bx = X0 + 14 + idx * gap;
            const k = OUT(invLerp(idx * 0.06, 0.36 + idx * 0.06, chartP));
            const hWind = (d.wind / maxGW) * CH * k;
            const hPv = (d.pv / maxGW) * CH * k;
            const isHero = idx === 0 || idx === 8 || idx === 10;
            return (
              <g key={d.year}>
                <rect x={bx} y={YBOT - hWind} width={bw} height={hWind} rx={3} fill={GT.thermalBlue} fillOpacity={0.85} />
                <rect x={bx} y={YBOT - hWind - hPv} width={bw} height={hPv} rx={3} fill={GT.emerald} fillOpacity={0.92} />
                <text x={bx + bw * 0.5} y={YBOT + 32} textAnchor="middle" fill={isHero ? GT.ink : GT.ink3} fontFamily={fonts.dinMed} fontSize={19} style={STEADY_NUM_STYLE}>
                  {String(d.year).slice(2)}年
                </text>
                {isHero && k > 0.7 && (
                  <text
                    x={bx + bw * 0.5}
                    y={YBOT - hWind - hPv - 12}
                    textAnchor="middle"
                    fill={idx === 10 ? GT.emerald : GT.ink}
                    fontFamily={fonts.dinBlack}
                    fontSize={idx === 10 ? 28 : 22}
                    style={STEADY_NUM_STYLE}
                  >
                    {d.total.toFixed(1)}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 4 (47.00 .. 52.457s): #10 删去正弦波！风电与架空输电铁塔实景提前登场表现深度交织！ */
const IntertwinedRealV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_INTER);
  const splitP = OUT(invLerp(0.1, 0.85, local));

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {/* 上半幅：风电实景；下半幅：高压架空输电铁塔实景，中间以斜切清亮翡翠分割线贯穿，全程流动！ */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: 980, overflow: 'hidden' }}>
        <FluidPlate asset={media.h3WindCurtail} localT={local} shotDur={5.5} clipDur={5.9} zoomFrom={1.0} zoomTo={1.06} brightness={1.08} />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 960, width: W, height: 960, overflow: 'hidden' }}>
        <FluidPlate asset={media.h3PylonCorridor} localT={local} shotDur={5.5} clipDur={5.9} zoomFrom={1.04} zoomTo={1.0} brightness={1.08} />
      </div>
      <div style={{ ...FULL, background: GT.scrimDarkSubtle }} />

      {/* 中央无框融合标牌 */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          width: 860,
          top: 902,
          padding: '22px 36px',
          borderRadius: 18,
          background: 'rgba(255,255,255,0.92)',
          border: `2px solid ${GT.emerald}`,
          boxShadow: '0 18px 46px rgba(9, 28, 22, 0.24)',
          textAlign: 'center',
          opacity: splitP,
          transform: `scale(${lerp(0.92, 1.0, splitP).toFixed(3)})`,
        }}
      >
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 38, color: GT.ink, letterSpacing: '0.08em' }}>
          现货市场建设 × 风光大规模并网
        </div>
        <div style={{ marginTop: 6, fontFamily: fonts.cnSub, fontSize: 24, color: GT.emerald, letterSpacing: '0.16em' }}>
          同步推进 · 深度交织的十年
        </div>
      </div>
    </div>
  );
};

/* Shot 5 (52.457 .. 76.135s): #11 精准画靶心（调节能力急缺 + 现行分时电价制度缺口！） */
const ProblemBullseyeV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_TARGET);
  const waveIn = OUT(invLerp(0.2, 1.4, local));
  const gapIn = OUT(invLerp(13.0, 14.5, local)); // s06 65.813s (local ≈ 13.35s) 切入现行分时电价制度缺口！

  const X0 = 110;
  const X1 = 970;
  const YMID = 560;
  const phase = local * 1.9;

  // 实时波动曲线示意（源荷剧烈起伏）
  const wavePts = Array.from({ length: 85 }, (_, i) => {
    const u = i / 84;
    const x = lerp(X0, X1, u);
    const y = YMID - (Math.sin(u * 11 + phase) * 62 + Math.cos(u * 21 - phase * 0.7) * 34);
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const gaps = [
    { num: '01', title: '只给离散时段电量定价', sub: '把连续发用电过程切成 24/96 块碎片', delay: 13.4 },
    { num: '02', title: '没有界定谁承担调节责任', sub: '波动成本被隐性摊入全网电价', delay: 16.5 },
    { num: '03', title: '无法为调节能力单独定价', sub: '灵活资源缺清晰回报，调节能力长期紧缺', delay: 19.2 },
  ];

  return (
    <CleanGreenStage radialTint="rgba(220, 79, 60, 0.08)">
      <TopActTag label="核心矛盾 · 论文直击靶心" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 196, textAlign: 'center', opacity: waveIn }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 50, color: GT.ink }}>
          新型电力系统最稀缺的是 <span style={{ color: GT.coral }}>调节能力</span>
        </div>
        <div style={{ marginTop: 12, fontFamily: fonts.cnSub, fontSize: 25, color: GT.ink2 }}>
          新能源大幅起伏 + 网架与灵活资源约束 → 零负电价、弃电与傍晚吃紧并存
        </div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 顶部波动与切片对比区（y=380..720） */}
        <line x1={X0} y1={YMID} x2={X1} y2={YMID} stroke={GT.hairlineStrong} strokeWidth={1.5} strokeDasharray="6 6" />
        {/* 离散切片垂直红线（随 s06 落下把连续波形切碎！） */}
        {gapIn > 0.05 && Array.from({ length: 9 }, (_, i) => {
          const sx = lerp(X0, X1, i / 8);
          return (
            <line
              key={i}
              x1={sx}
              y1={420}
              x2={sx}
              y2={lerp(420, 700, gapIn)}
              stroke={GT.coral}
              strokeWidth={1.8}
              strokeDasharray="5 5"
              strokeOpacity={0.55}
            />
          );
        })}
        <path d={wavePts} fill="none" stroke={GT.coral} strokeWidth={5} strokeLinecap="round" opacity={waveIn} />

        {/* 三处并发症状标尺（57..65s 期间依次显现） */}
        {[
          { lbl: '午间零 / 负电价', x: 250, t0: 7.5 },
          { lbl: '新能源弃风弃光', x: 540, t0: 8.6 },
          { lbl: '傍晚保供吃紧', x: 830, t0: 9.8 },
        ].map((it) => {
          const k = OUT(invLerp(it.t0, it.t0 + 0.65, local));
          return (
            <g key={it.lbl} opacity={k}>
              <circle cx={it.x} cy={748} r={7} fill={GT.coral} />
              <text x={it.x} y={788} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={26}>
                {it.lbl}
              </text>
            </g>
          );
        })}
      </svg>

      {/* 下半部：极简 1px 横线三项制度缺口（零 AI 圆角左色条卡片！y=865..1345） */}
      <div
        style={{
          position: 'absolute',
          left: 100,
          width: 880,
          top: 868,
          display: 'flex',
          flexDirection: 'column',
          gap: 28,
        }}
      >
        {gaps.map((g) => {
          const k = OUT(invLerp(g.delay, g.delay + 0.85, local));
          return (
            <div
              key={g.num}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 26,
                paddingBottom: 22,
                borderBottom: `1.5px solid ${GT.hairline}`,
                opacity: k,
                transform: `translateY(${lerp(20, 0, k).toFixed(1)}px)`,
              }}
            >
              <span style={{ fontFamily: fonts.dinBlack, fontSize: 38, color: GT.coral, lineHeight: 1.0, ...STEADY_NUM_STYLE }}>
                {g.num}
              </span>
              <div>
                <div style={{ fontFamily: fonts.cnHeavy, fontSize: 33, color: GT.ink }}>{g.title}</div>
                <div style={{ marginTop: 6, fontFamily: fonts.cnReg, fontSize: 24, color: GT.ink2 }}>{g.sub}</div>
              </div>
            </div>
          );
        })}
      </div>
    </CleanGreenStage>
  );
};

/* Shot 6a (76.135 .. 89.00s): #12 先褒扬储能 —— 清亮阳光储能站实景 + 午间存电/傍晚放电抹平波动动画！ */
const StoragePraiseV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_ST_GOOD);
  const flatP = INOUT(invLerp(2.8, 7.2, local));
  const X0 = 110;
  const X1 = 970;
  const YBOT = 1275;
  const CH = 310;

  const origFn = (u: number) => huadongNetLoad(u);
  const smoothFn = (u: number) => lerp(huadongNetLoad(u), 0.56, flatP * 0.78);

  return (
    <div style={FULL}>
      <FluidPlate
        asset={media.h3StorageParkV10 ?? media.s04Storage}
        localT={local}
        shotDur={T_ST_WHY - T_ST_GOOD}
        clipDur={5.9}
        trimIn={0.3}
        trimOut={0.3}
        mode="pingpong"
        zoomFrom={1.0}
        zoomTo={1.06}
        brightness={1.05}
      />
      <div style={{ ...FULL, background: GT.scrimTopLight }} />
      <div
        style={{
          ...FULL,
          background:
            'linear-gradient(0deg, rgba(244,251,247,0.96) 0%, rgba(244,251,247,0.88) 38%, rgba(244,251,247,0.0) 58%)',
        }}
      />

      <TopActTag label="最直观的物理工具 · 新型储能" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 196, textAlign: 'center', opacity: EDITORIAL(invLerp(0.15, 0.85, local)) }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 52, color: GT.ink }}>午间存电 · 傍晚放电</div>
        <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: 26, color: GT.emerald }}>
          直接抹平发用电起伏的优秀调节工具
        </div>
      </div>

      {/* 下半部透明嵌入削峰填谷动态曲线（零厚重圆角卡片） */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={1.8} />
        <path d={sampleCurvePath(origFn, X0, X1, YBOT, CH, 1)} fill="none" stroke={GT.coral} strokeWidth={3} strokeDasharray="8 6" strokeOpacity={0.55} />
        <path d={sampleCurvePath(smoothFn, X0, X1, YBOT, CH, 1)} fill="none" stroke={GT.emerald} strokeWidth={6} strokeLinecap="round" />
        <text x={lerp(X0, X1, 0.52)} y={YBOT - 185} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={26} opacity={OUT(invLerp(2.5, 3.8, local))}>
          ↑ 午间充电填谷
        </text>
        <text x={lerp(X0, X1, 0.78)} y={YBOT - 265} textAnchor="middle" fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize={26} opacity={OUT(invLerp(3.8, 5.2, local))}>
          ↓ 傍晚放电削峰
        </text>
      </svg>
    </div>
  );
};

/* Shot 6b (89.00 .. 117.569s): #12 设问利用率偏低 + 彻底去 AI 卡片化的台区储能 vs 用户侧储能辨析！ */
const StorageDilemmaV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_ST_WHY);
  const qIn = EDITORIAL(invLerp(0.15, 0.9, local));
  const splitIn = OUT(invLerp(5.8, 7.2, local));   // 随设问落地提前展开两类主体分化，避免空屏
  const rootIn = OUT(invLerp(13.5, 15.2, local));  // 提前点出共同制度堵点，视觉饱满平衡

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.08)">
      <TopActTag label="现实追问 · 储能为何闲置" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 72, width: 936, top: 196, textAlign: 'center', opacity: qIn }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 48, color: GT.ink, lineHeight: 1.32 }}>
          好用的储能，为何很多地方<span style={{ color: GT.coral }}>利用率偏低？</span>
        </div>
        <div style={{ marginTop: 14, fontFamily: fonts.cnReg, fontSize: 24, color: GT.ink2, opacity: OUT(invLerp(7.2, 8.2, local)) }}>
          除了早期强制配储一刀切、配置错位，更在于目标与规则没有拧到一起
        </div>
      </div>

      {/* 中部：开放式双栏无框编辑对照（仅靠一根中央 1.5px 竖线 + 顶部横线区分，零圆角左色条卡片！） */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <g opacity={splitIn}>
          <line x1={84} y1={430} x2={996} y2={430} stroke={GT.hairlineStrong} strokeWidth={1.5} />
          <line x1={CX} y1={430} x2={CX} y2={985} stroke={GT.hairline} strokeWidth={1.5} />
          <line x1={84} y1={985} x2={996} y2={985} stroke={GT.hairlineStrong} strokeWidth={1.5} />

          {/* 左栏：台区储能（配网侧） */}
          <EntityIcon kind="storage" x={300} y={530} size={86} color={GT.emerald} />
          <text x={300} y={626} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={36}>
            台区储能
          </text>
          <text x={300} y={672} textAnchor="middle" fill={GT.ink3} fontFamily={fonts.cnSub} fontSize={23}>
            归配网管辖
          </text>
          <text x={300} y={744} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={28}>
            首要目标：保台区防过载
          </text>
          <text x={300} y={792} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={23}>
            解决局域配变重过载与电压越限
          </text>
          <text x={300} y={848} textAnchor="middle" fill={GT.coral} fontFamily={fonts.cnSub} fontSize={23}>
            缺主网全时段市场化调节通道
          </text>

          {/* 右栏：用户侧分布式储能（工商业） */}
          <EntityIcon kind="factory" x={780} y={530} size={86} color={GT.factoryPurple} />
          <text x={780} y={626} textAnchor="middle" fill={GT.factoryPurple} fontFamily={fonts.cnHeavy} fontSize={36}>
            用户侧储能
          </text>
          <text x={780} y={672} textAnchor="middle" fill={GT.ink3} fontFamily={fonts.cnSub} fontSize={23}>
            工商业投资主体
          </text>
          <text x={780} y={744} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={28}>
            首要目标：吃峰谷价差回本
          </text>
          <text x={780} y={792} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={23}>
            盯紧固定价差套利与需量管理
          </text>
          <text x={780} y={848} textAnchor="middle" fill={GT.coral} fontFamily={fonts.cnSub} fontSize={23}>
            难凭系统调节贡献获得稳定收益
          </text>
        </g>

        {/* 底部汇聚共同结论（y=1050..1300，无框大字排印） */}
        <g opacity={rootIn} transform={`translate(0 ${lerp(18, 0, rootIn).toFixed(1)})`}>
          <text x={CX} y={1088} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={26} letterSpacing={4}>
            现行分时规则的共同堵点
          </text>
          <text x={CX} y={1156} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={40}>
            缺清晰价格信号引导 <tspan fill={GT.emerald}>怎样调节</tspan>
          </text>
          <text x={CX} y={1224} textAnchor="middle" fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize={40}>
            难靠提供调节服务获得稳定回报
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

export const Act02SceneV10: React.FC<Act02SceneV10Props> = ({
  t,
  fonts,
  media,
  captions = V10_ACT2_CAPTIONS,
  captionT = t,
}) => {
  const fThermal = smoothstep(invLerp(T_THERMAL - XF, T_THERMAL + 0.12, t));
  const fDecade = smoothstep(invLerp(T_DECADE - XF, T_DECADE + 0.12, t));
  const fInter = smoothstep(invLerp(T_INTER - XF, T_INTER + 0.12, t));
  const fTarget = smoothstep(invLerp(T_TARGET - XF, T_TARGET + 0.12, t));
  const fGood = smoothstep(invLerp(T_ST_GOOD - XF, T_ST_GOOD + 0.12, t));
  const fWhy = smoothstep(invLerp(T_ST_WHY - XF, T_ST_WHY + 0.12, t));

  const capTheme = t >= T_INTER && t < T_TARGET ? 'dark' : 'light';

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_THERMAL + 0.3 && <MeritOrderV10 t={t} fonts={fonts} />}
      {t >= T_THERMAL - XF && t < T_DECADE + 0.3 && (
        <div style={{ ...FULL, opacity: fThermal }}><ThermalHeritageV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_DECADE - XF && t < T_INTER + 0.3 && (
        <div style={{ ...FULL, opacity: fDecade }}><PolicyAndGrowthV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_INTER - XF && t < T_TARGET + 0.3 && (
        <div style={{ ...FULL, opacity: fInter }}><IntertwinedRealV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_TARGET - XF && t < T_ST_GOOD + 0.3 && (
        <div style={{ ...FULL, opacity: fTarget }}><ProblemBullseyeV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_ST_GOOD - XF && t < T_ST_WHY + 0.3 && (
        <div style={{ ...FULL, opacity: fGood }}><StoragePraiseV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_ST_WHY - XF && (
        <div style={{ ...FULL, opacity: fWhy }}><StorageDilemmaV10 t={t} fonts={fonts} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme={capTheme} fonts={fonts} />
    </div>
  );
};

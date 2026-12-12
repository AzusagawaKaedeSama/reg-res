// Act 2 V9 — 统一出清电价（暖纸）→ 1980s 煤气电实景 → 中国电改十年双轨 → 双螺旋交织 → 负电价/限电/阻塞三联 → 储能利用率困境
//
// 构图铁律：1080 × 1920；微信视频号 + B站绝对中轴 x = 540；安全区 x = 60..1020，y = 130..1390；
//           CaptionStrip 独占 y = 1472；零叠压、零 ImpactBurst、零闪帧、纯函数确定性渲染。
import React from 'react';
import { Video } from '@motionharness/sdk';
import {
  FontPack,
  MediaPack,
  STEADY_NUM_STYLE,
  W,
  H,
  WORLD,
  WorldMode,
} from '../lib/tokens';
import {
  OUT,
  INOUT,
  EDITORIAL,
  clamp01,
  invLerp,
  lerp,
  smoothstep,
  polarityWipeClip,
  curvePath,
  areaPath,
} from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V9_ACT2_CAPTIONS, V9_ACT2_S, V9_REEL } from '../lib/timeline_full_v9';
import { CaptionStrip, PaperGrainOverlay } from '../components/EditorialComponents';

export interface Act02SceneV9Props {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V9_ACT2_S;
const T_S02 = S.s02.start; // 4.336  按小时集中优化、统一出清电价
const T_S03 = S.s03.start; // 10.420 它最早诞生于上世纪八九十年代的欧美电力市场
const T_S04 = S.s04.start; // 18.569 在我国，2015 年开启新一轮电改……2023 年底……
const T_S05 = S.s05.start; // 32.194 现货市场建设和风光接入同步推进、持续交织
const T_S06 = S.s06.start; // 39.483 负电价、东北等地的限电、输电线路阻塞
const T_S07 = S.s07.start; // 46.552 各地最直接的应对是要求新能源配建储能
const ACT_END = V9_REEL.act2Dur + 1.1;

const XFADE = 0.42;
const WIPE_DUR = 0.50;
const MEDIA_MAX = 5.9;

const CX = 540;
const D = WORLD.dark;
const L = WORLD.light;
const CHAMPAGNE = '#E8C98E';
const TEAL_LIGHT = '#66D0BE';

const FULL: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  overflow: 'hidden',
};

const SVG_FULL: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  pointerEvents: 'none',
};

const VIDEO_COVER: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  objectFit: 'cover',
  display: 'block',
};

const TOP_BOTTOM_SCRIM =
  'linear-gradient(180deg, rgba(7,10,14,0.68) 0%, rgba(7,10,14,0.18) 26%, rgba(7,10,14,0.0) 48%), ' +
  'linear-gradient(0deg, rgba(7,10,14,0.82) 0%, rgba(7,10,14,0.34) 22%, rgba(7,10,14,0.0) 44%)';

function clampRange(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.min(hi, Math.max(lo, v));
}

function reveal(k: number, dy = 14): React.CSSProperties {
  const c = clamp01(k);
  return {
    opacity: c,
    transform: `translateY(${lerp(dy, 0, c).toFixed(2)}px)`,
  };
}

/* ------------------------------------------------------------------ */
/* Shot 1 & 2 (0.000 .. 10.420s): 暖纸 —— 24h 建筑标尺 → 统一出清阶梯    */
/* ------------------------------------------------------------------ */

const MERIT_BARS = [
  { h: 110, fill: '#B6B1A6' },
  { h: 168, fill: '#A29C90' },
  { h: 230, fill: '#8E887B' },
  { h: 300, fill: '#797265' },
  { h: 378, fill: '#B88435' },
  { h: 468, fill: '#D5CFC3' },
] as const;

const MeritPaperShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const headIn = EDITORIAL(invLerp(0.15, 0.85, t));

  // s01: 24h ruler (0..4.336s)
  const rulerDraw = OUT(invLerp(0.45, 2.2, t));
  const rulerOut = 1 - smoothstep(invLerp(T_S02 - 0.35, T_S02 + 0.15, t));

  // s02: merit order stepped blocks (4.336..10.420s)
  const meritIn = smoothstep(invLerp(T_S02, T_S02 + 0.45, t));
  const lineDraw = OUT(invLerp(T_S02 + 1.45, T_S02 + 2.65, t));
  const labelIn = OUT(invLerp(T_S02 + 2.2, T_S02 + 2.95, t));

  const BASE_Y = 1090;
  const CLEAR_Y = BASE_Y - 378; // 恰好切齐第 5 根边际柱顶（y = 712）
  const X0 = 150;
  const BAR_W = 112;
  const GAP = 22;

  return (
    <div style={{ ...FULL, background: L.bg }}>
      <PaperGrainOverlay mode="light" />

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 196,
          zIndex: 3,
          textAlign: 'center',
          ...reveal(headIn, 12),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 30,
            letterSpacing: '0.26em',
            paddingLeft: '0.26em',
            color: L.accent,
          }}
        >
          01 · 电价的形成
        </span>
      </div>

      {/* Sub-beat 1: 极简 24 小时建筑标尺 */}
      {rulerOut > 0.001 && (
        <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`} opacity={rulerOut}>
          <line
            x1={lerp(CX, 120, rulerDraw)}
            y1={740}
            x2={lerp(CX, 960, rulerDraw)}
            y2={740}
            stroke={L.ink}
            strokeWidth={2.5}
          />
          {Array.from({ length: 25 }, (_, hr) => {
            const x = lerp(120, 960, hr / 24);
            const major = hr % 6 === 0;
            const k = OUT(invLerp(0.5 + (Math.abs(hr - 12) / 12) * 0.85, 1.3 + (Math.abs(hr - 12) / 12) * 0.85, t));
            return (
              <g key={hr} opacity={k}>
                <line
                  x1={x}
                  y1={740}
                  x2={x}
                  y2={740 - (major ? 44 : 18)}
                  stroke={major ? L.ink : L.ink3}
                  strokeWidth={major ? 2.5 : 1.5}
                />
                {major && (
                  <text
                    x={x}
                    y={802}
                    textAnchor="middle"
                    fill={L.ink2}
                    fontFamily={fonts.dinMed}
                    fontSize={28}
                    style={STEADY_NUM_STYLE}
                  >
                    {String(hr).padStart(2, '0')}:00
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}

      {/* Sub-beat 2: 6 阶边际排序阶梯 + 水平统一出清线 */}
      {meritIn > 0.001 && (
        <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`} opacity={meritIn}>
          <line x1={120} y1={BASE_Y} x2={960} y2={BASE_Y} stroke={L.ink3} strokeWidth={2} />

          {MERIT_BARS.map((bar, idx) => {
            const k = OUT(invLerp(T_S02 + 0.15 + idx * 0.14, T_S02 + 0.95 + idx * 0.14, t));
            const h = bar.h * k;
            const x = X0 + idx * (BAR_W + GAP);
            return (
              <rect
                key={idx}
                x={x}
                y={BASE_Y - h}
                width={BAR_W}
                height={h}
                rx={8}
                fill={bar.fill}
                opacity={idx === 5 ? 0.55 : 0.92}
              />
            );
          })}

          {/* 水平深青统一出清线（严格在 y = 712，上方标签留足 42px 净空！） */}
          <line
            x1={120}
            y1={CLEAR_Y}
            x2={lerp(120, 960, lineDraw)}
            y2={CLEAR_Y}
            stroke={L.accent}
            strokeWidth={4}
            strokeLinecap="round"
          />

          {/* 右上方留白处单行小标（y = 540，完全远离第 6 根柱顶 y = 622！） */}
          <g opacity={labelIn}>
            <line
              x1={668}
              y1={568}
              x2={668}
              y2={CLEAR_Y - 10}
              stroke={L.accent}
              strokeWidth={1.8}
              strokeDasharray="5 6"
            />
            <text
              x={668}
              y={540}
              textAnchor="middle"
              fill={L.accent}
              fontFamily={fonts.cnHeavy}
              fontSize={38}
              letterSpacing={6}
            >
              统一出清价
            </text>
          </g>
        </svg>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 3 (10.420 .. 18.569s): 全新 1980s 汽轮机大厅实景                  */
/* ------------------------------------------------------------------ */

const Era1980sShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_S03);
  const asset = media.h3Turbine1980s ?? media.s10Thermal;
  const push = 1.0 + 0.045 * invLerp(0, T_S04 - T_S03 + WIPE_DUR, local);
  const hold = clampRange(local * 0.72, 0, MEDIA_MAX);

  const eraIn = EDITORIAL(invLerp(0.2, 1.0, local));
  const pillIn = OUT(invLerp(3.3, 4.2, local));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={asset} holdAt={hold} style={VIDEO_COVER} />
      </div>
      <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />

      {/* 上部居中年代大标（y = 185..345），下方 68% 全留给阳光汽轮机厅 */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 185,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div
          style={{
            fontFamily: fonts.dinCond,
            fontSize: 72,
            letterSpacing: '0.18em',
            paddingLeft: '0.18em',
            color: '#F7F2E7',
            textShadow: '0 4px 22px rgba(0,0,0,0.68)',
            ...STEADY_NUM_STYLE,
            ...reveal(eraIn, 14),
          }}
        >
          1980s — 1990s
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 44,
            ...reveal(pillIn, 12),
          }}
        >
          <span
            style={{
              fontFamily: fonts.cnSub,
              fontSize: 28,
              letterSpacing: '0.16em',
              color: CHAMPAGNE,
              textShadow: '0 2px 14px rgba(0,0,0,0.72)',
            }}
          >
            煤电 · 气电
          </span>
          <span style={{ width: 1.5, height: 22, background: 'rgba(241,239,232,0.4)' }} />
          <span
            style={{
              fontFamily: fonts.cnSub,
              fontSize: 28,
              letterSpacing: '0.16em',
              color: '#F3EFE7',
              textShadow: '0 2px 14px rgba(0,0,0,0.72)',
            }}
          >
            出力可控 · 调节灵活
          </span>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 4 (18.569 .. 32.194s): 暖纸 —— 中国电改十年 × 风光装机双轨        */
/* ------------------------------------------------------------------ */

const MILESTONES = [
  { year: '2015', label: '新一轮电改', x: 210, at: 18.7 },
  { year: '2017', label: '首批现货试点', x: 540, at: 21.75 },
  { year: '2023', label: '转入正式运行', x: 870, at: 24.48 },
] as const;

function windSolarGrowth(u: number): number {
  return clamp01(0.08 + 0.88 * Math.pow(u, 1.85));
}

const ChinaDecadeShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S04);
  const axisDraw = OUT(invLerp(0.25, 2.2, local));
  const curveDraw = OUT(invLerp(27.7 - T_S04, 30.8 - T_S04, local));
  const curveHeadIn = OUT(invLerp(27.5 - T_S04, 28.4 - T_S04, local));

  const AXIS_Y = 415;
  const BASE_Y = 1190;
  const PLOT_H = 380; // 最高点 y = 810，距上轨文字底 y = 510 留 300px 绝对留白！

  return (
    <div style={{ ...FULL, background: L.bg }}>
      <PaperGrainOverlay mode="light" />

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 182,
          zIndex: 3,
          textAlign: 'center',
          ...reveal(EDITORIAL(invLerp(0.15, 0.8, local)), 10),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 28,
            letterSpacing: '0.26em',
            paddingLeft: '0.26em',
            color: L.accent,
          }}
        >
          同步推进的十年
        </span>
      </div>

      <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`}>
        {/* 上轨：十年电改里程碑轴（y = 300..520） */}
        <line
          x1={150}
          y1={AXIS_Y}
          x2={lerp(150, 930, axisDraw)}
          y2={AXIS_Y}
          stroke={L.ink}
          strokeWidth={2.5}
        />

        {MILESTONES.map((m) => {
          const k = EDITORIAL(invLerp(m.at - T_S04, m.at - T_S04 + 0.72, local));
          return (
            <g key={m.year} opacity={k}>
              <circle cx={m.x} cy={AXIS_Y} r={11} fill={L.accent} stroke={L.bg} strokeWidth={4} />
              <text
                x={m.x}
                y={AXIS_Y - 46}
                textAnchor="middle"
                fill={L.ink}
                fontFamily={fonts.dinBlack}
                fontSize={52}
                style={STEADY_NUM_STYLE}
              >
                {m.year}
              </text>
              <text
                x={m.x}
                y={AXIS_Y + 62}
                textAnchor="middle"
                fill={L.ink2}
                fontFamily={fonts.cnSub}
                fontSize={28}
                letterSpacing={3}
              >
                {m.label}
              </text>
            </g>
          );
        })}

        {/* 下轨：风光装机跃升曲线（y = 740..1190，与上轨有 220px 宽呼吸带！） */}
        <text
          x={150}
          y={758}
          textAnchor="start"
          fill={L.gold}
          fontFamily={fonts.cnSub}
          fontSize={30}
          letterSpacing={5}
          opacity={curveHeadIn}
        >
          风电 · 光伏装机同步跃升
        </text>

        <line x1={150} y1={BASE_Y} x2={930} y2={BASE_Y} stroke={L.line} strokeWidth={2} opacity={curveHeadIn} />

        {curveDraw > 0.01 && (
          <>
            <path
              d={areaPath(windSolarGrowth, 150, 930, BASE_Y, PLOT_H, curveDraw, 120)}
              fill="rgba(184, 132, 53, 0.20)"
            />
            <path
              d={curvePath(windSolarGrowth, 150, 930, BASE_Y, PLOT_H, curveDraw, 120)}
              fill="none"
              stroke={L.gold}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 5 (32.194 .. 39.483s): 深曜石 —— 双螺旋丝带交织                  */
/* ------------------------------------------------------------------ */

function helixPath(phase: number, x0: number, x1: number, cy: number, amp: number, progress: number): string {
  const N = 120;
  const endN = Math.max(1, Math.round(N * clamp01(progress)));
  const pts: string[] = [];
  for (let i = 0; i <= endN; i++) {
    const u = i / N;
    const x = lerp(x0, x1, u);
    const y = cy + Math.sin(u * Math.PI * 3.0 + phase) * amp;
    pts.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

const HelixShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S05);
  const headIn = EDITORIAL(invLerp(0.18, 0.9, local));
  const draw = OUT(invLerp(0.25, 3.4, local));
  const phaseShift = local * 0.48;

  const goldD = helixPath(phaseShift, 90, 990, 740, 175, draw);
  const cyanD = helixPath(phaseShift + Math.PI, 90, 990, 740, 175, draw);

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <PaperGrainOverlay mode="dark" />

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 196,
          zIndex: 3,
          textAlign: 'center',
          ...reveal(headIn, 12),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 30,
            letterSpacing: '0.28em',
            paddingLeft: '0.28em',
            color: '#F2EEE5',
          }}
        >
          双线并行 · 持续交织
        </span>
      </div>

      {/* 图例严格在 y = 340，远离丝带最高点 y = 565（225px 净空） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 340,
          zIndex: 3,
          display: 'flex',
          justifyContent: 'center',
          gap: 64,
          opacity: headIn,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 28, height: 4, borderRadius: 99, background: D.gold }} />
          <span style={{ fontFamily: fonts.cnSub, fontSize: 28, color: CHAMPAGNE, letterSpacing: '0.1em' }}>
            风光并网
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 28, height: 4, borderRadius: 99, background: D.cyan }} />
          <span style={{ fontFamily: fonts.cnSub, fontSize: 28, color: '#8EE0F0', letterSpacing: '0.1em' }}>
            现货市场
          </span>
        </div>
      </div>

      <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`}>
        <line x1={90} y1={740} x2={990} y2={740} stroke="rgba(255,255,255,0.08)" strokeWidth={1.5} />
        {/* 香槟金丝带（外柔光 + 实芯） */}
        <path d={goldD} fill="none" stroke={D.gold} strokeWidth={18} strokeLinecap="round" opacity={0.14} />
        <path d={goldD} fill="none" stroke={D.gold} strokeWidth={5.5} strokeLinecap="round" />
        {/* 冷青丝带（外柔光 + 实芯） */}
        <path d={cyanD} fill="none" stroke={D.cyan} strokeWidth={18} strokeLinecap="round" opacity={0.14} />
        <path d={cyanD} fill="none" stroke={D.cyan} strokeWidth={5.5} strokeLinecap="round" />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 6 (39.483 .. 46.552s): 三联现实表征（全新无复用实景）             */
/* ------------------------------------------------------------------ */

const T_6B = 41.40;
const T_6C = 43.95;

const SymptomsTriptychShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local6a = Math.max(0, t - T_S06);
  const local6b = Math.max(0, t - T_6B);
  const local6c = Math.max(0, t - T_6C);

  const k6b = smoothstep(invLerp(T_6B, T_6B + 0.35, t));
  const k6c = smoothstep(invLerp(T_6C, T_6C + 0.35, t));

  const windAsset = media.h3WindCurtail ?? media.s01aNoon;
  const pylonAsset = media.h3PylonCorridor ?? media.s01bDusk;

  return (
    <div style={{ ...FULL, background: D.bg }}>
      {/* 6a: 负电价（精密暗格） */}
      {t < T_6B + 0.38 && (
        <div style={{ ...FULL, background: '#0B0E13' }}>
          <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
            {[360, 540, 720, 900, 1080].map((y) => (
              <line key={y} x1={80} y1={y} x2={1000} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth={1} />
            ))}
          </svg>
          <div
            style={{
              position: 'absolute',
              left: 60,
              width: 960,
              top: 205,
              textAlign: 'center',
              ...reveal(EDITORIAL(invLerp(0.08, 0.55, local6a)), 10),
            }}
          >
            <span style={{ fontFamily: fonts.cnSub, fontSize: 30, letterSpacing: '0.28em', color: '#F29A7E' }}>
              负电价
            </span>
          </div>
          <div
            style={{
              position: 'absolute',
              left: 60,
              width: 960,
              top: 640,
              textAlign: 'center',
              ...reveal(EDITORIAL(invLerp(0.12, 0.65, local6a)), 18),
            }}
          >
            <div
              style={{
                fontFamily: fonts.dinBlack,
                fontSize: 164,
                lineHeight: 1.0,
                color: D.accent,
                textShadow: '0 12px 44px rgba(224,106,71,0.34)',
                ...STEADY_NUM_STYLE,
              }}
            >
              −0.08
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: fonts.cnReg,
                fontSize: 28,
                letterSpacing: '0.16em',
                color: D.ink2,
              }}
            >
              元 / kWh
            </div>
          </div>
        </div>
      )}

      {/* 6b: 东北限电（全新雪原风电实景） */}
      {t >= T_6B && t < T_6C + 0.38 && (
        <div style={{ ...FULL, opacity: k6b }}>
          <div
            style={{
              ...FULL,
              transform: `scale(${(1.01 + 0.04 * invLerp(0, 2.8, local6b)).toFixed(4)})`,
              transformOrigin: '50% 50%',
            }}
          >
            <Video asset={windAsset} holdAt={clampRange(local6b * 1.15, 0, MEDIA_MAX)} style={VIDEO_COVER} />
          </div>
          <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />
          <div
            style={{
              position: 'absolute',
              left: 60,
              width: 960,
              top: 205,
              textAlign: 'center',
              ...reveal(OUT(invLerp(0.1, 0.55, local6b)), 10),
            }}
          >
            <span
              style={{
                fontFamily: fonts.cnSub,
                fontSize: 32,
                letterSpacing: '0.26em',
                color: '#F5F2EB',
                textShadow: '0 3px 16px rgba(0,0,0,0.72)',
              }}
            >
              东北 · 弃风限电
            </span>
          </div>
        </div>
      )}

      {/* 6c: 通道阻塞（全新高山输电走廊实景） */}
      {t >= T_6C && (
        <div style={{ ...FULL, opacity: k6c }}>
          <div
            style={{
              ...FULL,
              transform: `scale(${(1.01 + 0.04 * invLerp(0, 3.0, local6c)).toFixed(4)})`,
              transformOrigin: '50% 50%',
            }}
          >
            <Video asset={pylonAsset} holdAt={clampRange(local6c * 1.15, 0, MEDIA_MAX)} style={VIDEO_COVER} />
          </div>
          <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />
          <div
            style={{
              position: 'absolute',
              left: 60,
              width: 960,
              top: 205,
              textAlign: 'center',
              ...reveal(OUT(invLerp(0.1, 0.55, local6c)), 10),
            }}
          >
            <span
              style={{
                fontFamily: fonts.cnSub,
                fontSize: 32,
                letterSpacing: '0.26em',
                color: '#F5F2EB',
                textShadow: '0 3px 16px rgba(0,0,0,0.72)',
              }}
            >
              通道 · 线路阻塞
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 7 (46.552 .. 60.390s): 专属储能实景 + 顶部低利用率条 + 底部双卡    */
/* ------------------------------------------------------------------ */

const StorageDilemmaShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_S07);
  const push = 1.0 + 0.045 * invLerp(0, 14.5, local);
  const hold = clampRange(local * 0.42, 0, MEDIA_MAX);

  const gaugeIn = EDITORIAL(invLerp(0.4, 1.15, local));
  // 随 50.422s 旁白从满额滑落至低位（~24%）
  const dropP = INOUT(invLerp(50.3 - T_S07, 52.6 - T_S07, local));
  const fillRatio = lerp(0.82, 0.24, dropP);

  const card1In = EDITORIAL(invLerp(54.5 - T_S07, 55.4 - T_S07, local));
  const card2In = EDITORIAL(invLerp(58.2 - T_S07, 59.1 - T_S07, local));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={media.s04Storage} holdAt={hold} style={VIDEO_COVER} />
      </div>
      <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />

      {/* 顶部极简利用率建筑进度条（y = 195..320），中段 500px 全通透展示储能阵列！ */}
      <div
        style={{
          position: 'absolute',
          left: 160,
          width: 760,
          top: 196,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          ...reveal(gaugeIn, 14),
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <span
            style={{
              fontFamily: fonts.cnSub,
              fontSize: 28,
              letterSpacing: '0.18em',
              color: '#F4F0E8',
              textShadow: '0 2px 14px rgba(0,0,0,0.72)',
            }}
          >
            储能利用率
          </span>
          <span
            style={{
              fontFamily: fonts.cnSub,
              fontSize: 26,
              letterSpacing: '0.12em',
              color: dropP > 0.45 ? '#F29A7E' : CHAMPAGNE,
              textShadow: '0 2px 14px rgba(0,0,0,0.72)',
            }}
          >
            {dropP > 0.45 ? '闲置偏高' : '配建投运'}
          </span>
        </div>

        <div
          style={{
            width: '100%',
            height: 12,
            borderRadius: 99,
            background: 'rgba(255,255,255,0.16)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${(fillRatio * 100).toFixed(1)}%`,
              height: '100%',
              borderRadius: 99,
              background: dropP > 0.45 ? D.accent : CHAMPAGNE,
            }}
          />
        </div>
      </div>

      {/* 下部对称两张深曜石磨砂极简卡片（y = 1045..1215，距字幕 y = 1472 留 257px 净空） */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          width: 900,
          top: 1045,
          display: 'flex',
          gap: 48,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 170,
            borderRadius: 22,
            background: 'rgba(13, 17, 23, 0.84)',
            border: '1.5px solid rgba(255,255,255,0.16)',
            padding: '28px 34px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            ...reveal(card1In, 18),
          }}
        >
          <span style={{ fontFamily: fonts.dinBold, fontSize: 26, color: CHAMPAGNE, ...STEADY_NUM_STYLE }}>
            01
          </span>
          <span
            style={{
              fontFamily: fonts.cnSub,
              fontSize: 34,
              letterSpacing: '0.06em',
              color: '#F5F2EB',
            }}
          >
            不清楚怎么调
          </span>
        </div>

        <div
          style={{
            flex: 1,
            height: 170,
            borderRadius: 22,
            background: 'rgba(13, 17, 23, 0.84)',
            border: '1.5px solid rgba(255,255,255,0.16)',
            padding: '28px 34px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            ...reveal(card2In, 18),
          }}
        >
          <span style={{ fontFamily: fonts.dinBold, fontSize: 26, color: TEAL_LIGHT, ...STEADY_NUM_STYLE }}>
            02
          </span>
          <span
            style={{
              fontFamily: fonts.cnSub,
              fontSize: 34,
              letterSpacing: '0.06em',
              color: '#F5F2EB',
            }}
          >
            难靠调节变现
          </span>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root Composition                                                    */
/* ------------------------------------------------------------------ */

export const Act02SceneV9: React.FC<Act02SceneV9Props> = ({
  t,
  fonts,
  media,
  captions = V9_ACT2_CAPTIONS,
  captionT,
}) => {
  const time = clampRange(t, 0, ACT_END);
  const cTime = captionT ?? time;

  const showMerit = time < T_S03 + WIPE_DUR;
  const show1980s = time >= T_S03 && time < T_S04 + WIPE_DUR;
  const showDecade = time >= T_S04 && time < T_S05 + XFADE;
  const showHelix = time >= T_S05 && time < T_S06 + XFADE;
  const showSymptoms = time >= T_S06 && time < T_S07 + XFADE;
  const showStorage = time >= T_S07;

  const wipe1980s = invLerp(T_S03, T_S03 + WIPE_DUR, time);
  const wipeDecade = invLerp(T_S04, T_S04 + WIPE_DUR, time);
  const fadeHelix = smoothstep(invLerp(T_S05, T_S05 + XFADE, time));
  const fadeSymp = smoothstep(invLerp(T_S06, T_S06 + XFADE, time));
  const fadeStor = smoothstep(invLerp(T_S07, T_S07 + XFADE, time));

  const captionMode: WorldMode =
    time < T_S03 + WIPE_DUR * 0.45
      ? 'light'
      : time < T_S04 + WIPE_DUR * 0.45
        ? 'dark'
        : time < T_S05 + XFADE * 0.5
          ? 'light'
          : 'dark';

  return (
    <div style={{ ...FULL, background: L.bg }} data-act="act02-v9">
      {showMerit && (
        <div style={{ ...FULL, zIndex: 1 }}>
          <MeritPaperShot t={time} fonts={fonts} />
        </div>
      )}

      {show1980s && (
        <div
          style={{
            ...FULL,
            zIndex: 2,
            clipPath: wipe1980s < 1 ? polarityWipeClip(wipe1980s) : undefined,
          }}
        >
          <Era1980sShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showDecade && (
        <div
          style={{
            ...FULL,
            zIndex: 3,
            clipPath: wipeDecade < 1 ? polarityWipeClip(wipeDecade) : undefined,
          }}
        >
          <ChinaDecadeShot t={time} fonts={fonts} />
        </div>
      )}

      {showHelix && (
        <div style={{ ...FULL, zIndex: 4, opacity: fadeHelix }}>
          <HelixShot t={time} fonts={fonts} />
        </div>
      )}

      {showSymptoms && (
        <div style={{ ...FULL, zIndex: 5, opacity: fadeSymp }}>
          <SymptomsTriptychShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showStorage && (
        <div style={{ ...FULL, zIndex: 6, opacity: fadeStor }}>
          <StorageDilemmaShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      <CaptionStrip t={cTime} cues={captions} mode={captionMode} fonts={fonts} />
    </div>
  );
};

export default Act02SceneV9;

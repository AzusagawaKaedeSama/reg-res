// Act 4 V9 — 承包责任制 → 调节责任制 → 同形份额 → 光学棱镜 / 集装箱 → 替量与调量
//
// 构图：1080 × 1920；真实中轴 x = 540；水平安全区 x = 60..1020；
//       主视觉 y = 140..1380；CaptionStrip 独占 y = 1472 字幕带。
// 时间：严格使用 V9_ACT4_S / V9_ACT4_CAPTIONS；只演到 67.236s，不含落幕尾声。
// 纯函数：无随机数、无 RAF、无 CSS transition / animation、无 ImpactBurst。
import React from 'react';
import { Video } from '@motionharness/sdk';
import {
  FontPack,
  MediaPack,
  STEADY_NUM_STYLE,
  W,
  H,
  WORLD,
} from '../lib/tokens';
import {
  OUT,
  INOUT,
  MECH,
  EDITORIAL,
  clamp01,
  invLerp,
  lerp,
  smoothstep,
  polarityWipeClip,
  normGridCurve,
  userCurve,
  curvePath,
  areaPath,
} from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V9_ACT4_CAPTIONS, V9_ACT4_S } from '../lib/timeline_full_v9';
import { CaptionStrip, PaperGrainOverlay } from '../components/EditorialComponents';

export interface Act04SceneV9Props {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
}

/* ------------------------------------------------------------------ */
/* V9 时间轴与统一构图                                                  */
/* ------------------------------------------------------------------ */

const S = V9_ACT4_S;
const CHAPTER_START = S.s02.start; // 10.078
const CURVE_START = S.s03.start; // 14.315
const FILM_START = 34.0;
const FILM_PRISM_END = 38.4; // 集装箱解说 38.672s 前，棱镜段已完整播毕
const FILM_END = 50.8;
const CONCEPT_START = S.s06.start; // 50.151
const SCENE_END = S.s07.end; // 67.236

const VIDEO_PRISM_END = 3.67;
const VIDEO_MAX = 7.95;

const CX = 540;
const SAFE_X = 60;
const SAFE_W = 960;
const PLOT_X0 = 120;
const PLOT_X1 = 960;
const PLOT_W = PLOT_X1 - PLOT_X0; // 840，严格关于 x = 540 对称

const L = WORLD.light;
const D = WORLD.dark;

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
};

function clampRange(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function reveal(k: number, dy = 14): React.CSSProperties {
  const c = clamp01(k);
  return {
    opacity: c,
    transform: `translateY(${lerp(dy, 0, c).toFixed(2)}px)`,
  };
}

function centerLine(
  top: number,
  height: number,
  extra: React.CSSProperties = {},
): React.CSSProperties {
  return {
    position: 'absolute',
    left: SAFE_X,
    width: SAFE_W,
    top,
    height,
    lineHeight: `${height}px`,
    textAlign: 'center',
    whiteSpace: 'nowrap',
    ...extra,
  };
}

function phaseOpacity(
  t: number,
  inA: number,
  inB: number,
  outA: number,
  outB: number,
): number {
  return smoothstep(invLerp(inA, inB, t)) * (1 - smoothstep(invLerp(outA, outB, t)));
}

const PaperWorld: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={FULL}>
    <div style={{ ...FULL, background: L.bg }} />
    <PaperGrainOverlay mode="light" />
    {children}
  </div>
);

/* ------------------------------------------------------------------ */
/* Shot 4-01 — 暖白纸斜切 / 三条自主路径，同一份承诺                     */
/* ------------------------------------------------------------------ */

const CONTRACT_CX = [270, 540, 810] as const;
const CONTRACT_LABELS = ['火电', '储能', '工厂'] as const;
const CONTRACT_FNS: ReadonlyArray<(u: number) => number> = [
  (u) => clamp01(0.12 + 0.82 * normGridCurve(u)),
  (u) => clamp01(0.10 + 0.86 * userCurve(4, u)),
  (u) =>
    clamp01(
      0.22 +
        0.28 * smoothstep((u - 0.18) / 0.12) +
        0.34 * smoothstep((u - 0.58) / 0.14) -
        0.18 * smoothstep((u - 0.82) / 0.1),
    ),
];

const ContractShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const titleK = EDITORIAL(invLerp(0.28, 0.95, t));
  const promiseK = MECH(invLerp(4.95, 5.85, t));
  const savingK = OUT(invLerp(8.329, 9.18, t));

  return (
    <div style={FULL}>
      <div
        style={centerLine(158, 84, {
          fontFamily: fonts.cnHeavy,
          fontSize: 70,
          letterSpacing: '0.08em',
          color: L.ink,
          ...reveal(titleK, 18),
        })}
      >
        承包责任制
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {CONTRACT_CX.map((cx, i) => {
          const cardK = OUT(invLerp(0.85 + i * 0.16, 1.55 + i * 0.16, t));
          const pathK = EDITORIAL(invLerp(1.45 + i * 0.22, 3.35 + i * 0.22, t));
          const x = cx - 100;
          return (
            <g key={`contract-${CONTRACT_LABELS[i]}`} opacity={cardK}>
              <rect
                x={x}
                y={460}
                width={200}
                height={420}
                rx={4}
                fill={L.surface1}
                stroke={L.line}
                strokeWidth={1.5}
              />
              <line x1={cx - 82} y1={790} x2={cx + 82} y2={790} stroke={L.line} strokeWidth={1.5} />
              <path
                d={curvePath(CONTRACT_FNS[i], cx - 82, cx + 82, 790, 240, pathK, 72)}
                fill="none"
                stroke={i === 1 ? L.gold : L.accent}
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={`M${cx} 850 V${lerp(850, 1022, promiseK).toFixed(1)}`}
                fill="none"
                stroke={L.accent}
                strokeWidth={2}
                strokeOpacity={0.46 * promiseK}
              />
              <circle cx={cx} cy={1022} r={5 * promiseK} fill={L.accent} />
            </g>
          );
        })}

        <g opacity={promiseK}>
          <line x1={180} y1={1040} x2={900} y2={1040} stroke={L.accent} strokeWidth={3} />
          <line x1={180} y1={1040} x2={180} y2={1060} stroke={L.accent} strokeWidth={3} />
          <line x1={900} y1={1040} x2={900} y2={1060} stroke={L.accent} strokeWidth={3} />
        </g>
        <line
          x1={CX - 110 * savingK}
          y1={1186}
          x2={CX + 110 * savingK}
          y2={1186}
          stroke={L.gold}
          strokeWidth={5}
          strokeLinecap="round"
        />
      </svg>

      {CONTRACT_CX.map((cx, i) => {
        const labelK = OUT(invLerp(0.95 + i * 0.16, 1.55 + i * 0.16, t));
        return (
          <div
            key={`contract-label-${CONTRACT_LABELS[i]}`}
            style={{
              position: 'absolute',
              left: cx - 100,
              width: 200,
              top: 390,
              height: 48,
              lineHeight: '48px',
              textAlign: 'center',
              fontFamily: fonts.cnSub,
              fontSize: 34,
              letterSpacing: '0.12em',
              color: L.ink2,
              ...reveal(labelK, 10),
            }}
          >
            {CONTRACT_LABELS[i]}
          </div>
        );
      })}

      <div
        style={centerLine(1072, 68, {
          fontFamily: fonts.cnSub,
          fontSize: 46,
          letterSpacing: '0.10em',
          color: L.accent,
          ...reveal(promiseK, 12),
        })}
      >
        同一份承诺
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 4-02 — 居中极简斜切章头                                         */
/* ------------------------------------------------------------------ */

const ChapterShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - CHAPTER_START);
  const kIn = OUT(invLerp(0, 0.62, local));
  const kOut = 1 - INOUT(invLerp(S.s02.end + 0.08, CURVE_START - 0.08, t));
  const inset = 50 * (1 - kIn);

  return (
    <div style={{ ...FULL, opacity: kOut }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g clipPath={`inset(0 ${inset.toFixed(2)}% 0 ${inset.toFixed(2)}%)`}>
          <polygon points="60,770 1020,530 1020,930 60,1170" fill={L.accent} />
          <line x1={160} y1={1110} x2={920} y2={910} stroke={L.gold} strokeWidth={3} opacity={0.78} />
        </g>
      </svg>
      <div
        style={centerLine(764, 122, {
          fontFamily: fonts.cnHeavy,
          fontSize: 100,
          letterSpacing: '0.08em',
          color: L.accentInk,
          opacity: kIn,
          transform: `translateY(${lerp(24, 0, kIn).toFixed(2)}px)`,
        })}
      >
        调节责任制
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 4-03 — 万流叠加 / 标准曲线 / 三份同形份额与平稳顶替               */
/* ------------------------------------------------------------------ */

const FULL_BASE = 1030;
const FULL_HEIGHT = 540;
const SHARES = [0.46, 0.33, 0.21] as const;
const SHARE_BASES = [640, 875, 1080] as const;
const USER_COUNT = 12;

const AxisTicks: React.FC<{ y: number; opacity: number; fonts: FontPack }> = ({ y, opacity, fonts }) => (
  <g opacity={opacity}>
    {[0, 0.25, 0.5, 0.75, 1].map((u) => {
      const x = PLOT_X0 + PLOT_W * u;
      return <line key={`tick-${u}`} x1={x} y1={y} x2={x} y2={y + 10} stroke={L.ink3} strokeWidth={1.5} />;
    })}
    {['00:00', '06:00', '12:00', '18:00', '24:00'].map((label, i) => (
      <text
        key={label}
        x={PLOT_X0 + (PLOT_W * i) / 4}
        y={y + 48}
        textAnchor="middle"
        fill={L.ink3}
        fontFamily={fonts.dinMed}
        fontSize={22}
        style={STEADY_NUM_STYLE}
      >
        {label}
      </text>
    ))}
  </g>
);

const CurveShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const titleK =
    EDITORIAL(invLerp(CURVE_START + 0.08, CURVE_START + 0.72, t)) *
    (1 - smoothstep(invLerp(33.5, 33.94, t)));
  const axisK = OUT(invLerp(CURVE_START + 0.15, CURVE_START + 0.85, t));
  const standardK = EDITORIAL(invLerp(17.528, 19.832, t));
  const scaleK = INOUT(invLerp(23.55, 27.2, t));
  const spreadK = INOUT(invLerp(28.247, 30.628, t));
  // 在 3D 镜头从容淡入前完成置换；后续解说以完整结果承接「缺了谁都有人顶替」。
  const swapK = INOUT(invLerp(31.85, 33.94, t));
  const fullAxisK = axisK * (1 - spreadK);

  return (
    <div style={FULL}>
      <div
        style={centerLine(158, 84, {
          fontFamily: fonts.cnHeavy,
          fontSize: 70,
          letterSpacing: '0.10em',
          color: L.ink,
          ...reveal(titleK, 16),
        })}
      >
        标准曲线
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={fullAxisK}>
          {[0.25, 0.5, 0.75].map((v) => (
            <line
              key={`grid-${v}`}
              x1={PLOT_X0}
              y1={FULL_BASE - FULL_HEIGHT * v}
              x2={PLOT_X1}
              y2={FULL_BASE - FULL_HEIGHT * v}
              stroke={L.line}
              strokeWidth={1}
              strokeDasharray="3 12"
            />
          ))}
          <line x1={PLOT_X0} y1={FULL_BASE} x2={PLOT_X1} y2={FULL_BASE} stroke={L.ink3} strokeWidth={2} />
        </g>
        <AxisTicks y={FULL_BASE} opacity={fullAxisK} fonts={fonts} />

        {Array.from({ length: USER_COUNT }, (_, i) => {
          const drawK = EDITORIAL(invLerp(14.45 + i * 0.055, 16.35 + i * 0.055, t));
          const userOpacity =
            (1 - smoothstep(invLerp(17.7, 19.55, t))) * (1 - scaleK) * (0.22 + (i % 3) * 0.055);
          if (drawK <= 0.001 || userOpacity <= 0.001) return null;
          return (
            <path
              key={`user-${i}`}
              d={curvePath((u) => userCurve(i, u), PLOT_X0, PLOT_X1, FULL_BASE, FULL_HEIGHT, drawK, 96)}
              fill="none"
              stroke={i % 3 === 0 ? L.gold : i % 3 === 1 ? L.slateBlue : L.ink3}
              strokeWidth={2.4}
              strokeOpacity={userOpacity}
              strokeLinejoin="round"
            />
          );
        })}

        <path
          d={areaPath(normGridCurve, PLOT_X0, PLOT_X1, FULL_BASE, FULL_HEIGHT, standardK, 128)}
          fill={L.accent}
          opacity={0.13 * standardK * (1 - scaleK)}
        />
        <path
          d={curvePath(normGridCurve, PLOT_X0, PLOT_X1, FULL_BASE, FULL_HEIGHT, standardK, 128)}
          fill="none"
          stroke={L.accent}
          strokeWidth={9}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={standardK * (1 - scaleK)}
        />

        {SHARE_BASES.map((targetBase, i) => {
          const rowAxisK = spreadK * axisK;
          return (
            <g key={`share-axis-${i}`} opacity={rowAxisK}>
              <line x1={PLOT_X0} y1={targetBase} x2={PLOT_X1} y2={targetBase} stroke={L.line} strokeWidth={2} />
              <line x1={PLOT_X0} y1={targetBase} x2={PLOT_X0} y2={targetBase + 9} stroke={L.ink3} strokeWidth={2} />
              <line x1={PLOT_X1} y1={targetBase} x2={PLOT_X1} y2={targetBase + 9} stroke={L.ink3} strokeWidth={2} />
            </g>
          );
        })}

        {SHARES.map((share, i) => {
          if (scaleK <= 0.001) return null;
          const baseline = lerp(FULL_BASE, SHARE_BASES[i], spreadK);
          const height = FULL_HEIGHT * share * scaleK;
          const area = areaPath(normGridCurve, PLOT_X0, PLOT_X1, baseline, height, 1, 128);
          const line = curvePath(normGridCurve, PLOT_X0, PLOT_X1, baseline, height, 1, 128);
          const shareColor = i === 1 ? '#287B72' : L.accent;

          if (i !== 1) {
            return (
              <g key={`share-${i}`} opacity={scaleK}>
                <path d={area} fill={shareColor} opacity={0.17} />
                <path d={line} fill="none" stroke={shareColor} strokeWidth={7} strokeLinejoin="round" />
              </g>
            );
          }

          return (
            <g key={`share-${i}`}>
              <g
                opacity={scaleK * (1 - swapK)}
                transform={`translate(0 ${(-76 * OUT(swapK)).toFixed(2)})`}
              >
                <path d={area} fill={shareColor} opacity={0.17} />
                <path d={line} fill="none" stroke={shareColor} strokeWidth={7} strokeLinejoin="round" />
              </g>
              <g
                opacity={scaleK * swapK}
                transform={`translate(0 ${(76 * (1 - INOUT(swapK))).toFixed(2)})`}
              >
                <path d={area} fill={L.gold} opacity={0.12 * (1 - swapK)} />
                <path
                  d={line}
                  fill="none"
                  stroke={L.gold}
                  strokeWidth={15}
                  strokeLinejoin="round"
                  opacity={0.14 * Math.sin(Math.PI * swapK)}
                />
                <path d={area} fill={shareColor} opacity={0.17} />
                <path d={line} fill="none" stroke={shareColor} strokeWidth={7} strokeLinejoin="round" />
              </g>
            </g>
          );
        })}

        {SHARES.map((share, i) => (
          <text
            key={`share-label-${i}`}
            x={CX}
            y={SHARE_BASES[i] + 40}
            textAnchor="middle"
            fill={L.ink2}
            fontFamily={fonts.dinBold}
            fontSize={25}
            opacity={spreadK}
            style={STEADY_NUM_STYLE}
          >
            {`${Math.round(share * 100)}%`}
          </text>
        ))}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 4-04 — 新版 3D：棱镜折射 → 标准集装箱矩阵 → 电力互替品            */
/* ------------------------------------------------------------------ */

function filmVideoAt(t: number): number {
  if (t <= FILM_PRISM_END) {
    return lerp(0, VIDEO_PRISM_END, invLerp(FILM_START, FILM_PRISM_END, t));
  }
  return lerp(VIDEO_PRISM_END, VIDEO_MAX, invLerp(FILM_PRISM_END, FILM_END, t));
}

const FilmShot: React.FC<{ t: number; fonts: FontPack; asset: MediaPack['scene3dB'] }> = ({
  t,
  fonts,
  asset,
}) => {
  const holdAt = clampRange(filmVideoAt(t), 0, VIDEO_MAX);
  const titleA = phaseOpacity(t, 34.18, 34.68, 38.02, 38.4);
  const titleB = phaseOpacity(t, 38.56, 39.04, 45.55, 45.85);
  const titleC = phaseOpacity(t, 45.96, 46.42, 50.14, 50.5);

  return (
    <div style={FULL}>
      <Video
        asset={asset}
        holdAt={holdAt}
        style={{
          position: 'absolute',
          inset: 0,
          width: W,
          height: H,
          objectFit: 'cover',
          display: 'block',
        }}
      />

      <div
        style={centerLine(150, 82, {
          fontFamily: fonts.cnSub,
          fontSize: 52,
          letterSpacing: '0.035em',
          color: L.ink,
          ...reveal(titleA, 12),
        })}
      >
        不同曲线 · 经规则标准化
      </div>
      <div
        style={centerLine(150, 82, {
          fontFamily: fonts.cnSub,
          fontSize: 52,
          letterSpacing: '0.035em',
          color: L.ink,
          ...reveal(titleB, 12),
        })}
      >
        海运集装箱 · 直接互换堆放
      </div>
      <div
        style={centerLine(146, 100, {
          fontFamily: fonts.cnHeavy,
          fontSize: 82,
          letterSpacing: '0.10em',
          color: L.accent,
          ...reveal(titleC, 14),
        })}
      >
        电力互替品
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 4-05 — 居中清爽版「替量 vs 调量」/ 单块跨时段转移 / ∑R = 0       */
/* ------------------------------------------------------------------ */

interface Pt {
  x: number;
  y: number;
}

function cubicPoint(p0: Pt, c1: Pt, c2: Pt, p3: Pt, u: number): Pt {
  const k = clamp01(u);
  const m = 1 - k;
  const a = m * m * m;
  const b = 3 * m * m * k;
  const c = 3 * m * k * k;
  const d = k * k * k;
  return {
    x: a * p0.x + b * c1.x + c * c2.x + d * p3.x,
    y: a * p0.y + b * c1.y + c * c2.y + d * p3.y,
  };
}

const REG_BASE = 1120;
const REG_HEIGHT = 120;
const sourceRegulation = (u: number): number => -Math.exp(-Math.pow((u - 0.5) / 0.075, 2));
const targetRegulation = (u: number): number => Math.exp(-Math.pow((u - 0.75) / 0.075, 2));
const mismatchCurve = (u: number): number =>
  clamp01(
    normGridCurve(u) +
      0.16 * Math.exp(-Math.pow((u - 0.48) / 0.1, 2)) -
      0.15 * Math.exp(-Math.pow((u - 0.76) / 0.1, 2)),
  );

const ConceptShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const titleK = EDITORIAL(invLerp(50.7, 51.3, t));
  const energyK = EDITORIAL(invLerp(50.35, 52.1, t));
  const mismatchK = phaseOpacity(t, 54.19, 54.95, 56.75, 58.0);
  const lowerK = EDITORIAL(invLerp(56.45, 57.35, t));
  const regulationK = EDITORIAL(invLerp(S.s07.start, S.s07.start + 0.85, t));
  const moveK = INOUT(invLerp(60.461, 63.35, t));
  const sourceK = OUT(invLerp(60.461, 61.45, t));
  const targetK = OUT(invLerp(62.35, 63.35, t));
  const equationK = OUT(invLerp(58.75, 59.55, t));
  const blockK = OUT(invLerp(58.85, 59.45, t));
  const block = cubicPoint(
    { x: 540, y: 1160 },
    { x: 565, y: 920 },
    { x: 720, y: 920 },
    { x: 750, y: 1040 },
    moveK,
  );

  return (
    <div style={FULL}>
      <div
        style={centerLine(150, 84, {
          fontFamily: fonts.cnHeavy,
          fontSize: 68,
          letterSpacing: '0.08em',
          color: L.ink,
          ...reveal(titleK, 16),
        })}
      >
        替量与调量
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {/* 上半区：完整的能量面积实体（标题居于曲线上方留白区，零叠压） */}
        <g opacity={energyK}>
          <text x={CX} y={320} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnHeavy} fontSize={54} letterSpacing={9}>
            替量
          </text>
          <text x={CX} y={366} textAnchor="middle" fill={L.ink2} fontFamily={fonts.cnReg} fontSize={26} letterSpacing={5}>
            能量价值
          </text>
        </g>

        <g opacity={energyK}>
          <line x1={PLOT_X0} y1={690} x2={PLOT_X1} y2={690} stroke={L.ink3} strokeWidth={2} />
          <path
            d={areaPath(normGridCurve, PLOT_X0, PLOT_X1, 690, 260, energyK, 128)}
            fill={L.accent}
            opacity={0.25}
          />
          <path
            d={curvePath(normGridCurve, PLOT_X0, PLOT_X1, 690, 260, energyK, 128)}
            fill="none"
            stroke={L.accent}
            strokeWidth={7}
            strokeLinejoin="round"
          />
          <AxisTicks y={690} opacity={0.82} fonts={fonts} />
        </g>

        <path
          d={curvePath(mismatchCurve, PLOT_X0, PLOT_X1, 690, 260, 1, 128)}
          fill="none"
          stroke={L.gold}
          strokeWidth={4}
          strokeDasharray="10 12"
          strokeLinecap="round"
          opacity={mismatchK}
        />

        <line x1={240} y1={800} x2={840} y2={800} stroke={L.line} strokeWidth={1.5} opacity={lowerK} />
        <path
          d="M540 752 V790 M530 780 L540 790 L550 780"
          fill="none"
          stroke={L.gold}
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={mismatchK}
        />

        {/* 下半区：同一电量从 12:00 移往 18:00，正负面积相抵 */}
        <g opacity={lowerK}>
          <text x={CX} y={882} textAnchor="middle" fill={L.ink} fontFamily={fonts.cnSub} fontSize={52} letterSpacing={9}>
            调量
          </text>
        </g>

        <g opacity={regulationK}>
          <line x1={PLOT_X0} y1={REG_BASE} x2={PLOT_X1} y2={REG_BASE} stroke={L.ink3} strokeWidth={2} />
          {[0, 0.25, 0.5, 0.75, 1].map((u) => {
            const x = PLOT_X0 + PLOT_W * u;
            return <line key={`reg-tick-${u}`} x1={x} y1={REG_BASE} x2={x} y2={REG_BASE + 10} stroke={L.ink3} strokeWidth={1.5} />;
          })}
          <path
            d={areaPath(sourceRegulation, PLOT_X0, PLOT_X1, REG_BASE, REG_HEIGHT, sourceK, 128)}
            fill={L.gold}
            opacity={0.31}
          />
          <path
            d={curvePath(sourceRegulation, PLOT_X0, PLOT_X1, REG_BASE, REG_HEIGHT, sourceK, 128)}
            fill="none"
            stroke={L.gold}
            strokeWidth={5}
          />
          <path
            d={areaPath(targetRegulation, PLOT_X0, PLOT_X1, REG_BASE, REG_HEIGHT, targetK, 128)}
            fill={L.accent}
            opacity={0.28}
          />
          <path
            d={curvePath(targetRegulation, PLOT_X0, PLOT_X1, REG_BASE, REG_HEIGHT, targetK, 128)}
            fill="none"
            stroke={L.accent}
            strokeWidth={5}
          />
          <path
            d="M540 1160 C565 920 720 920 750 1040"
            fill="none"
            stroke={L.accent}
            strokeWidth={2}
            strokeDasharray="5 12"
            opacity={0.36}
          />
          {['00:00', '06:00', '12:00', '18:00', '24:00'].map((label, i) => (
            <text
              key={`reg-label-${label}`}
              x={PLOT_X0 + (PLOT_W * i) / 4}
              y={1280}
              textAnchor="middle"
              fill={L.ink3}
              fontFamily={fonts.dinMed}
              fontSize={22}
              style={STEADY_NUM_STYLE}
            >
              {label}
            </text>
          ))}
        </g>

        <g
          opacity={blockK * regulationK}
          transform={`translate(${block.x.toFixed(2)} ${block.y.toFixed(2)}) rotate(${lerp(-5, 0, moveK).toFixed(2)})`}
        >
          <rect x={-34} y={-34} width={68} height={68} rx={8} fill={moveK < 0.55 ? L.gold : L.accent} />
          <line x1={-17} y1={-10} x2={17} y2={-10} stroke={L.accentInk} strokeWidth={3} opacity={0.72} />
          <line x1={-17} y1={2} x2={17} y2={2} stroke={L.accentInk} strokeWidth={3} opacity={0.72} />
          <line x1={-17} y1={14} x2={17} y2={14} stroke={L.accentInk} strokeWidth={3} opacity={0.72} />
        </g>

        <text
          x={CX}
          y={1350}
          textAnchor="middle"
          fill={L.accent}
          fontFamily={fonts.dinBold}
          fontSize={46}
          letterSpacing={3}
          opacity={equationK}
          style={STEADY_NUM_STYLE}
        >
          ∑R = 0
        </text>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export const Act04SceneV9: React.FC<Act04SceneV9Props> = ({
  t,
  fonts,
  media,
  captionT,
  captions,
}) => {
  const time = clampRange(t, 0, SCENE_END);
  const wipeP = invLerp(0, 0.34, time);
  const filmIn = smoothstep(invLerp(FILM_START, FILM_START + 0.45, time));
  const conceptIn = smoothstep(invLerp(CONCEPT_START, FILM_END, time));

  const showContract = time < CHAPTER_START + 0.58;
  const showChapter = time >= CHAPTER_START && time < CURVE_START;
  const showCurve = time >= CURVE_START && time < FILM_START + 0.46;
  const showFilm = time >= FILM_START && time < FILM_END;
  const showConcept = time >= CONCEPT_START;

  return (
    <div style={{ ...FULL, background: D.bg }} data-world="light">
      {/* 78° 极性斜切：暗底只承担开场，不构成额外叙事。 */}
      {wipeP < 1 && <div style={{ ...FULL, background: D.coldBg }} />}

      {showContract && (
        <div
          style={{
            ...FULL,
            clipPath: wipeP >= 1 ? undefined : polarityWipeClip(wipeP),
          }}
        >
          <PaperWorld>
            <ContractShot t={time} fonts={fonts} />
          </PaperWorld>
        </div>
      )}

      {showChapter && (
        <div style={{ ...FULL, opacity: smoothstep(invLerp(CHAPTER_START, CHAPTER_START + 0.42, time)) }}>
          <PaperWorld>
            <ChapterShot t={time} fonts={fonts} />
          </PaperWorld>
        </div>
      )}

      {showCurve && (
        <div
          style={{
            ...FULL,
            opacity:
              smoothstep(invLerp(CURVE_START, CURVE_START + 0.38, time)) *
              (1 - filmIn),
          }}
        >
          <PaperWorld>
            <CurveShot t={time} fonts={fonts} />
          </PaperWorld>
        </div>
      )}

      {showFilm && (
        <div style={{ ...FULL, opacity: filmIn * (1 - conceptIn) }}>
          <FilmShot t={time} fonts={fonts} asset={media.scene3dB} />
        </div>
      )}

      {showConcept && (
        <div style={{ ...FULL, opacity: conceptIn }}>
          <PaperWorld>
            <ConceptShot t={time} fonts={fonts} />
          </PaperWorld>
        </div>
      )}

      <div style={{ ...FULL, zIndex: 200, pointerEvents: 'none' }}>
        <CaptionStrip
          t={captionT ?? time}
          cues={captions ?? V9_ACT4_CAPTIONS}
          mode="light"
          fonts={fonts}
        />
      </div>
    </div>
  );
};

export default Act04SceneV9;

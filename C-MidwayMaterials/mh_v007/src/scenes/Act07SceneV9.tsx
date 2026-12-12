// Act 7 V9 — 18:00 首尾呼应 → C7 工业陶瓷平衡演进 → 基岩 / 光纤 / 同心稳定核「内生安全」
//             → 日出能源河谷与十二节点光网 → 上海交通大学暗金扫光电影落幕。
// 正文 35.645s；0.45s 呼吸；落幕 5.40s。全部主视觉以 x=540 为中轴，字幕固定在 y=1472。
import React from 'react';
import { Image, Video } from '@motionharness/sdk';
import {
  W,
  H,
  WORLD,
  FontPack,
  MediaPack,
  STEADY_NUM_STYLE,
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
  curvePath,
  areaPath,
} from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import {
  V9_ACT7_CAPTIONS,
  V9_ACT7_S,
  V9_REEL,
} from '../lib/timeline_full_v9';
import { CaptionStrip, PaperGrainOverlay } from '../components/EditorialComponents';

export interface Act07SceneV9Props {
  /** 本地秒：0..actDur；actDur+0.45 起进入 5.40s 电影落幕。 */
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
  /** 需与 captions 所属时间轴一致；默认严格使用 V9_REEL.act7Dur。 */
  actDur?: number;
}

/* ------------------------------------------------------------------ */
/* Timeline, safe grid & deterministic helpers                         */
/* ------------------------------------------------------------------ */

const S = V9_ACT7_S;
const T03 = S.s03.start;
const T04 = S.s04.start;
const T05 = S.s05.start;
const H3_PUSH_END = T05 + 0.8;
const OUTRO_GAP = 0.45;
const OUTRO_DUR = V9_REEL.outroDur;
const XFADE = 0.45;

const MEDIA_MAX = 5.9;
const C7_MAX = 7.95;

const CX = 540;
const SAFE_X0 = 60;
const SAFE_X1 = 1020;
const SAFE_W = SAFE_X1 - SAFE_X0;
const CORE_Y = 680;

const D = WORLD.dark;
const CYAN = '#67D4DB';
const TEAL = '#62C6AC';
const CHAMPAGNE = '#E8C98E';
const WARM_WHITE = '#FFF9ED';

const FULL: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  overflow: 'hidden',
};

const FILL: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
};

const SVG_FULL: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
};

const VIDEO_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  objectFit: 'cover',
  display: 'block',
};

const COMMON_SCRIM =
  'linear-gradient(180deg, rgba(6,10,14,.52) 0%, rgba(6,10,14,.08) 18%, rgba(6,10,14,0) 42%), ' +
  'linear-gradient(0deg, rgba(6,9,13,.84) 0%, rgba(6,9,13,.42) 22%, rgba(6,9,13,0) 48%)';

function clampRange(value: number, lo: number, hi: number): number {
  if (!Number.isFinite(value)) return lo;
  return Math.min(hi, Math.max(lo, value));
}

function useStableId(prefix: string): string {
  return `${prefix}-${React.useId().replace(/:/g, '')}`;
}

function reveal(k: number, dy = 14): React.CSSProperties {
  const p = clamp01(k);
  return {
    opacity: p,
    transform: `translateY(${lerp(dy, 0, p).toFixed(2)}px)`,
  };
}

function centerLine(top: number, height: number, extra: React.CSSProperties): React.CSSProperties {
  return {
    position: 'absolute',
    left: SAFE_X0,
    top,
    width: SAFE_W,
    height,
    lineHeight: `${height}px`,
    textAlign: 'center',
    whiteSpace: 'nowrap',
    ...extra,
  };
}

type Pt = { x: number; y: number };
type Bez = readonly [Pt, Pt, Pt, Pt];

function bezD(curve: Bez): string {
  const [p0, c1, c2, p3] = curve;
  return `M${p0.x.toFixed(1)},${p0.y.toFixed(1)} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}`;
}

function bezPt(curve: Bez, u: number): Pt {
  const [p0, c1, c2, p3] = curve;
  const m = 1 - u;
  const a = m * m * m;
  const b = 3 * m * m * u;
  const c = 3 * m * u * u;
  const d = u * u * u;
  return {
    x: a * p0.x + b * c1.x + c * c2.x + d * p3.x,
    y: a * p0.y + b * c1.y + c * c2.y + d * p3.y,
  };
}

function bezLen(curve: Bez): number {
  let length = 0;
  let previous = curve[0];
  for (let i = 1; i <= 48; i += 1) {
    const point = bezPt(curve, i / 48);
    length += Math.hypot(point.x - previous.x, point.y - previous.y);
    previous = point;
  }
  return length;
}

/* ------------------------------------------------------------------ */
/* Shot 7-01 — s01+s02: 18:00 minimal flip clock & soft dusk peak       */
/* ------------------------------------------------------------------ */

const CLOCK_FROM = ['1', '7', ':', '5', '9'] as const;
const CLOCK_TO = ['1', '8', ':', '0', '0'] as const;
const CLOCK_KIND: ReadonlyArray<'digit' | 'colon'> = ['digit', 'digit', 'colon', 'digit', 'digit'];
const CLOCK_DELAY = [0, 0, 0, 0.05, 0.12] as const;
const FLIP_H = 164;

const FlipSlot: React.FC<{
  from: string;
  to: string;
  kind: 'digit' | 'colon';
  delay: number;
  width: number;
  local: number;
  fonts: FontPack;
}> = ({ from, to, kind, delay, width, local, fonts }) => {
  const still = kind === 'colon' || from === to;
  const oldP = still ? 0 : MECH(invLerp(0.12 + delay, 0.48 + delay, local));
  const newP = still ? 1 : MECH(invLerp(0.38 + delay, 0.76 + delay, local));
  const halfBase: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    width: '100%',
    height: '50%',
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
  };
  const glyph: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: FLIP_H,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: D.ink,
    fontFamily: fonts.dinBlack,
    ...STEADY_NUM_STYLE,
  };
  const half = (
    value: string,
    position: 'top' | 'bottom',
    style: React.CSSProperties,
    key: string,
  ): React.ReactElement => (
    <div key={key} style={{ ...halfBase, [position === 'top' ? 'top' : 'bottom']: 0, ...style }}>
      <span style={{ ...glyph, transform: position === 'bottom' ? `translateY(${-FLIP_H / 2}px)` : 'none' }}>
        {value}
      </span>
    </div>
  );

  return (
    <div
      style={{
        position: 'relative',
        flex: `0 0 ${width}px`,
        width,
        height: FLIP_H,
        overflow: 'hidden',
        borderRadius: kind === 'colon' ? 0 : 5,
        background: kind === 'colon' ? 'transparent' : 'rgba(13,18,23,.88)',
        boxShadow: kind === 'colon' ? 'none' : 'inset 0 0 0 1px rgba(238,231,215,.16)',
        transformStyle: 'preserve-3d',
      }}
    >
      {kind === 'colon' ? (
        <span style={glyph}>{to}</span>
      ) : (
        <>
          {half(from, 'bottom', { zIndex: 1, opacity: oldP < 1 ? 1 : 0 }, 'old-bottom')}
          {half(to, 'top', { zIndex: 2, opacity: newP > 0 ? 1 : 0 }, 'new-top')}
          {half(from, 'top', {
            zIndex: 4,
            transformOrigin: '50% 100%',
            transform: `rotateX(${(-90 * oldP).toFixed(2)}deg)`,
          }, 'old-top')}
          {half(to, 'bottom', {
            zIndex: 3,
            transformOrigin: '50% 0%',
            transform: `rotateX(${(90 * (1 - newP)).toFixed(2)}deg)`,
          }, 'new-bottom')}
          <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: D.bg, opacity: 0.8, zIndex: 5 }} />
        </>
      )}
    </div>
  );
};

const DUSK_CHART = { x0: 120, x1: 960, base: 1280, h: 500 } as const;

function duskPressure(u: number, peak: number): number {
  return 0.10 +
    0.07 * Math.exp(-Math.pow((u - 0.34) / 0.22, 2)) +
    0.70 * peak * Math.exp(-Math.pow((u - 0.75) / 0.068, 2));
}

const Shot01Dusk: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({ t, fonts, media }) => {
  const clipId = useStableId('a7v9-dusk');
  const local = Math.max(0, t);
  const holdAt = clampRange(local * 0.86, 0, MEDIA_MAX);
  const push = 1 + 0.035 * invLerp(0, T03, local);
  const chartP = OUT(invLerp(S.s02.start - 0.08, S.s02.start + 0.72, local));
  const peakP = INOUT(invLerp(S.s02.start + 0.12, S.s02.end - 0.25, local));
  const line = curvePath((u) => duskPressure(u, peakP), DUSK_CHART.x0, DUSK_CHART.x1, DUSK_CHART.base, DUSK_CHART.h, 1, 96);
  const area = areaPath((u) => duskPressure(u, peakP), DUSK_CHART.x0, DUSK_CHART.x1, DUSK_CHART.base, DUSK_CHART.h, 1, 96);
  const x18 = lerp(DUSK_CHART.x0, DUSK_CHART.x1, 0.75);
  const apexY = DUSK_CHART.base - duskPressure(0.75, peakP) * DUSK_CHART.h;
  const clockBreath = 1 + 0.006 * Math.sin(local * 2.1) * (1 - invLerp(0.8, 1.4, local));

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={media.s01bDusk} holdAt={holdAt} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FILL, background: COMMON_SCRIM }} />
      <div style={{ ...FILL, background: 'radial-gradient(ellipse at 50% 42%, rgba(8,12,16,0) 20%, rgba(8,12,16,.46) 100%)' }} />

      <div
        style={{
          position: 'absolute',
          left: 200,
          top: 174,
          width: 680,
          height: 218,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${clockBreath.toFixed(4)})`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            columnGap: 12,
            direction: 'ltr',
            perspective: '900px',
            fontFamily: fonts.dinBlack,
            fontSize: 128,
            lineHeight: 1,
            ...STEADY_NUM_STYLE,
          }}
        >
          {CLOCK_FROM.map((from, index) => (
            <FlipSlot
              key={`a7v9-clock-${index}`}
              from={from}
              to={CLOCK_TO[index]}
              kind={CLOCK_KIND[index]}
              delay={CLOCK_DELAY[index]}
              width={CLOCK_KIND[index] === 'colon' ? 42 : 118}
              local={local}
              fonts={fonts}
            />
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={clipId}>
            <rect x={DUSK_CHART.x0} y={720} width={(DUSK_CHART.x1 - DUSK_CHART.x0) * chartP} height={600} />
          </clipPath>
          <linearGradient id={`${clipId}-area`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={D.accent} stopOpacity={0.30} />
            <stop offset="100%" stopColor={D.accent} stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <g clipPath={`url(#${clipId})`} opacity={chartP}>
          <path d={area} fill={`url(#${clipId}-area)`} />
          <path d={line} fill="none" stroke="#E89A78" strokeWidth={3.2} strokeLinecap="round" />
          <line x1={DUSK_CHART.x0} y1={DUSK_CHART.base} x2={DUSK_CHART.x1} y2={DUSK_CHART.base} stroke={D.ink2} strokeOpacity={0.32} strokeWidth={1.2} />
          <line x1={x18} y1={DUSK_CHART.base} x2={x18} y2={apexY} stroke={CHAMPAGNE} strokeOpacity={0.38} strokeWidth={1.2} strokeDasharray="5 13" />
          <circle cx={x18} cy={apexY} r={5.5} fill={CHAMPAGNE} />
          <circle cx={x18} cy={apexY} r={17 + 5 * peakP} fill="none" stroke={CHAMPAGNE} strokeOpacity={0.24} strokeWidth={1.2} />
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 7-02 — s03: full-bleed C7, only three frameless micro labels     */
/* ------------------------------------------------------------------ */

const C7_LABELS = [
  { text: '午间充电', at: V9_ACT7_CAPTIONS[3].start + 0.08, cx: 230, color: '#1F6D67' },
  { text: '工序错峰', at: V9_ACT7_CAPTIONS[4].start + 0.08, cx: 540, color: '#B88435' },
  { text: '替量与调量衔接', at: V9_ACT7_CAPTIONS[5].start + 0.08, cx: 850, color: '#2E607E' },
] as const;

const Shot02C7: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T03);
  const hasC7 = media.scene3dC7 != null;
  const asset = hasC7 ? media.scene3dC7 : media.s04Storage;
  const holdAt = hasC7
    ? clampRange(local * (C7_MAX / (T04 - T03)), 0, C7_MAX)
    : clampRange(local * 0.44, 0, MEDIA_MAX);
  const push = 1 + 0.012 * invLerp(0, T04 - T03, local);

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 52%' }}>
        <Video asset={asset} holdAt={holdAt} style={VIDEO_STYLE} />
      </div>
      {/* 明亮雪花石膏影棚保持清透，仅顶部极轻暖白过渡护字 */}
      <div style={{ ...FILL, background: 'linear-gradient(180deg, rgba(243,240,232,.72) 0%, rgba(243,240,232,.18) 12%, rgba(243,240,232,0) 22%)' }} />
      {C7_LABELS.map((label, index) => {
        const p = OUT(invLerp(label.at - T03, label.at - T03 + 0.58, local));
        return (
          <div
            key={`c7-label-${index}`}
            style={{
              position: 'absolute',
              left: label.cx - 170,
              top: 164,
              width: 340,
              textAlign: 'center',
              fontFamily: fonts.cnSub,
              fontSize: index === 2 ? 25 : 27,
              lineHeight: '42px',
              letterSpacing: '0.08em',
              color: '#181B1E',
              whiteSpace: 'nowrap',
              ...reveal(p, 9),
            }}
          >
            {label.text}
            <div style={{ width: 34 * p, height: 2.5, margin: '8px auto 0', background: label.color, opacity: 0.85 * p }} />
          </div>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 7-03 — s04: bedrock → self-organizing fibers → stable core      */
/* ------------------------------------------------------------------ */

const FIBER_COLORS = [CYAN, CHAMPAGNE, TEAL, '#8BDDD2', '#D7B778', '#75BED3'] as const;

function fiberCurve(side: -1 | 1, lane: number): Bez {
  const p0: Pt = { x: 140 + lane * 68, y: 1128 - (lane % 2) * 8 };
  const c1: Pt = { x: 112 + lane * 76, y: 966 - lane * 17 };
  const c2: Pt = { x: 298 + lane * 29, y: 512 + lane * 44 };
  const p3: Pt = { x: 420 + lane * 12, y: 610 + lane * 28 };
  if (side === -1) return [p0, c1, c2, p3];
  const mirror = (point: Pt): Pt => ({ x: 2 * CX - point.x, y: point.y });
  return [mirror(p0), mirror(c1), mirror(c2), mirror(p3)];
}

const FIBERS: ReadonlyArray<{ curve: Bez; length: number; color: string; side: -1 | 1; lane: number }> =
  Array.from({ length: 12 }, (_, index) => {
    const side: -1 | 1 = index < 6 ? -1 : 1;
    const lane = index % 6;
    const curve = fiberCurve(side, lane);
    return { curve, length: bezLen(curve), color: FIBER_COLORS[lane], side, lane };
  });

const Shot03Endogenous: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({ t, fonts, media }) => {
  const glowId = useStableId('a7v9-fiber-glow');
  const baseGradientId = useStableId('a7v9-bedrock');
  const local = Math.max(0, t - T04);
  const baseP = MECH(invLerp(0.02, 1.28, local));
  const valueP = OUT(invLerp(1.85, 3.85, local));
  const photoP = EDITORIAL(invLerp(5.55, 8.45, local));
  const coreP = EDITORIAL(invLerp(5.0, 8.45, local));
  const titleP = EDITORIAL(invLerp(8.48, 9.55, local));
  const breatheIn = smoothstep(invLerp(7.7, 8.7, local));
  const breath = 1 + 0.022 * Math.sin(Math.max(0, local - 7.7) * 2.15) * breatheIn;
  const photoAsset = media.h3Endogenous ?? media.s13Horizon;
  const holdAt = clampRange(local * 0.52, 0, MEDIA_MAX);
  const photoScale = 1.025 + 0.045 * invLerp(T04, H3_PUSH_END, t);

  return (
    <div style={{ ...FULL, background: '#071014' }}>
      <div style={{ ...FILL, background: 'radial-gradient(ellipse at 50% 40%, #153139 0%, #09161B 44%, #070C10 100%)' }} />
      <div style={{ ...FULL, opacity: 0.78 * photoP, transform: `scale(${photoScale.toFixed(4)})`, transformOrigin: '50% 48%' }}>
        <Video asset={photoAsset} holdAt={holdAt} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FILL, background: COMMON_SCRIM, opacity: 0.72 + 0.28 * photoP }} />
      <div
        style={{
          ...FILL,
          background: 'radial-gradient(ellipse at 50% 36%, rgba(5,14,17,.08) 0%, rgba(5,12,16,.20) 38%, rgba(5,10,14,.72) 100%)',
          opacity: 0.72 + 0.28 * photoP,
        }}
      />
      <PaperGrainOverlay mode="dark" />

      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, zIndex: 1 }}>
        <defs>
          <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <linearGradient id={baseGradientId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#286C78" />
            <stop offset="48%" stopColor={CYAN} />
            <stop offset="52%" stopColor={CHAMPAGNE} />
            <stop offset="100%" stopColor="#806A42" />
          </linearGradient>
          <radialGradient id={`${glowId}-core`}>
            <stop offset="0%" stopColor={WARM_WHITE} stopOpacity={0.96} />
            <stop offset="30%" stopColor={CYAN} stopOpacity={0.68} />
            <stop offset="100%" stopColor={CYAN} stopOpacity={0} />
          </radialGradient>
        </defs>

        {/* 沉稳青金基岩：只有水平托底，没有任何柱状图。 */}
        <g transform={`translate(${CX} 0) scale(${baseP.toFixed(4)} 1) translate(${-CX} 0)`} opacity={1 - 0.22 * photoP}>
          <rect x={110} y={1128} width={860} height={62} rx={4} fill={`url(#${baseGradientId})`} fillOpacity={0.17} />
          <rect x={110} y={1128} width={860} height={2} fill={`url(#${baseGradientId})`} />
          <line x1={150} y1={1150} x2={930} y2={1150} stroke={CYAN} strokeOpacity={0.18} strokeWidth={1} />
          <line x1={210} y1={1172} x2={870} y2={1172} stroke={CHAMPAGNE} strokeOpacity={0.13} strokeWidth={1} />
          <line x1={60} y1={1190} x2={1020} y2={1190} stroke={CYAN} strokeOpacity={0.16} strokeWidth={1} />
        </g>
        <text x={CX} y={1240} textAnchor="middle" fill={D.ink2} fontFamily={fonts.dinMed} fontSize={21} letterSpacing={7} opacity={0.68 * baseP} style={STEADY_NUM_STYLE}>
          N−1
        </text>

        {/* 市场价值以基岩上的香槟金刻度被感知，不增加解释性屏幕文案。 */}
        <g opacity={0.52 * valueP * (1 - 0.35 * photoP)} stroke={CHAMPAGNE} strokeWidth={1.4}>
          {Array.from({ length: 17 }, (_, index) => {
            const x = 220 + index * 40;
            const major = index % 4 === 0;
            return <line key={`value-tick-${index}`} x1={x} y1={1118} x2={x} y2={major ? 1098 : 1108} />;
          })}
        </g>

        {/* 十二条对称光纤：日常经营中的微小力量自组织汇入稳定核。 */}
        <g opacity={1 - 0.28 * photoP}>
          {FIBERS.map((fiber, index) => {
            const delay = 1.95 + fiber.lane * 0.38 + (fiber.side === 1 ? 0.16 : 0);
            const p = INOUT(invLerp(delay, 6.0 + fiber.lane * 0.31, local));
            const d = bezD(fiber.curve);
            const dash = `${(fiber.length * p).toFixed(1)} ${fiber.length.toFixed(1)}`;
            const end = fiber.curve[3];
            return (
              <g key={`fiber-${index}`}>
                <path d={d} fill="none" stroke={fiber.color} strokeWidth={9} strokeLinecap="round" strokeDasharray={dash} opacity={0.12 * p} filter={`url(#${glowId})`} />
                <path d={d} fill="none" stroke={fiber.color} strokeWidth={2.2} strokeLinecap="round" strokeDasharray={dash} opacity={0.68 * p} />
                <circle cx={end.x} cy={end.y} r={3.8 * p} fill={fiber.color} opacity={0.75 * coreP} />
              </g>
            );
          })}
        </g>

        {/* 几何对称的自平衡同心谐振环，核心坐标严格为 (540,680)。 */}
        <g transform={`translate(${CX} ${CORE_Y}) scale(${(coreP * breath).toFixed(4)}) translate(${-CX} ${-CORE_Y})`} opacity={coreP}>
          <circle cx={CX} cy={CORE_Y} r={196} fill={`url(#${glowId}-core)`} opacity={0.17 + 0.05 * breatheIn} />
          {[58, 96, 138, 182].map((radius, index) => (
            <circle
              key={`core-ring-${radius}`}
              cx={CX}
              cy={CORE_Y}
              r={radius}
              fill="none"
              stroke={index % 2 === 0 ? CYAN : CHAMPAGNE}
              strokeWidth={index === 2 ? 1.8 : 1.2}
              strokeOpacity={0.62 - index * 0.09}
              strokeDasharray={index === 1 ? '3 10' : index === 3 ? '1 13' : undefined}
            />
          ))}
          <circle cx={CX} cy={CORE_Y} r={22} fill={WARM_WHITE} fillOpacity={0.88} />
          <circle cx={CX} cy={CORE_Y} r={34} fill="none" stroke={WARM_WHITE} strokeOpacity={0.38} strokeWidth={1.2} />
          <path d={`M${CX},${CORE_Y - 13} L${CX + 13},${CORE_Y} L${CX},${CORE_Y + 13} L${CX - 13},${CORE_Y} Z`} fill="#0C343B" />
          {[0, 90, 180, 270].map((angle) => {
            const rad = (angle * Math.PI) / 180;
            return (
              <line
                key={`core-axis-${angle}`}
                x1={CX + Math.sin(rad) * 148}
                y1={CORE_Y - Math.cos(rad) * 148}
                x2={CX + Math.sin(rad) * 170}
                y2={CORE_Y - Math.cos(rad) * 170}
                stroke={CHAMPAGNE}
                strokeOpacity={0.58}
                strokeWidth={1.4}
              />
            );
          })}
        </g>
      </svg>

      <div
        style={centerLine(880, 126, {
          fontFamily: fonts.cnSerif,
          fontSize: 96,
          letterSpacing: '0.16em',
          paddingLeft: '0.16em',
          color: WARM_WHITE,
          textShadow: '0 6px 36px rgba(4,8,12,.92), 0 0 56px rgba(4,8,12,.72), 0 0 28px rgba(103,212,219,.24)',
          zIndex: 2,
          ...reveal(titleP, 16),
        })}
      >
        内生安全
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 7-04 — s05 + breath: sunrise panorama & converging 12-node net  */
/* ------------------------------------------------------------------ */

const NET = { cx: CX, cy: 760, rx: 390, ry: 350 } as const;
const NET_EDGES: ReadonlyArray<readonly [number, number]> = Array.from({ length: 24 }, (_, index) => {
  const a = Math.floor(index / 2);
  const b = (a + (index % 2 === 0 ? 1 : 2)) % 12;
  return [a, b] as const;
});

function netOrder(index: number): number {
  return (index * 5) % 12;
}

function netNode(index: number, gather: number): Pt {
  const angle = ((index * 30 + 15) * Math.PI) / 180;
  const spread = lerp(1.16, 1, gather);
  return {
    x: NET.cx + NET.rx * spread * Math.sin(angle),
    y: NET.cy - NET.ry * spread * Math.cos(angle),
  };
}

const Shot04Network: React.FC<{ t: number; media: MediaPack; outroAt: number }> = ({ t, media, outroAt }) => {
  const local = Math.max(0, t - T05);
  const horizonP = smoothstep(invLerp(0.12, 2.75, local));
  const gather = INOUT(invLerp(0.12, 2.85, local));
  const netOut = 1 - smoothstep(invLerp(outroAt - OUTRO_GAP, outroAt, t));
  const h3Asset = media.h3Endogenous ?? media.s13Horizon;
  const h3Hold = clampRange((t - T04) * 0.52, 0, MEDIA_MAX);
  const horizonHold = clampRange(local * 0.85, 0, MEDIA_MAX);
  const h3Scale = 1.025 + 0.045 * invLerp(T04, H3_PUSH_END, t);
  const horizonScale = 1 + 0.035 * invLerp(0, outroAt - T05, local);

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${h3Scale.toFixed(4)})`, transformOrigin: '50% 48%' }}>
        <Video asset={h3Asset} holdAt={h3Hold} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, opacity: horizonP, transform: `scale(${horizonScale.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={media.s13Horizon} holdAt={horizonHold} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FILL, background: COMMON_SCRIM }} />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={netOut}>
          {NET_EDGES.map(([a, b], index) => {
            const start = 0.20 + Math.max(netOrder(a), netOrder(b)) * 0.065;
            const p = smoothstep(invLerp(start, start + 0.68, local));
            const pa = netNode(a, gather);
            const pb = netNode(b, gather);
            const length = Math.hypot(pb.x - pa.x, pb.y - pa.y);
            return (
              <line
                key={`net-edge-${index}`}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={index % 3 === 0 ? CHAMPAGNE : CYAN}
                strokeWidth={1.35}
                strokeOpacity={0.34 * p}
                strokeDasharray={`${(length * p).toFixed(1)} ${length.toFixed(1)}`}
              />
            );
          })}
          {Array.from({ length: 12 }, (_, index) => {
            const p = OUT(invLerp(0.08 + netOrder(index) * 0.065, 0.58 + netOrder(index) * 0.065, local));
            const point = netNode(index, gather);
            const color = index % 3 === 0 ? CHAMPAGNE : CYAN;
            return (
              <g key={`net-node-${index}`} opacity={p}>
                <circle cx={point.x} cy={point.y} r={4.5} fill={color} />
                <circle cx={point.x} cy={point.y} r={12 + 3 * gather} fill="none" stroke={color} strokeWidth={1} strokeOpacity={0.30} />
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 7-05 — 5.40s SJTU specular sweep cinema outro                   */
/* ------------------------------------------------------------------ */

const OutroSJTU: React.FC<{ t: number; fonts: FontPack; media: MediaPack; outroAt: number }> = ({ t, fonts, media, outroAt }) => {
  const local = clampRange(t - outroAt, 0, OUTRO_DUR);
  const studioP = smoothstep(invLerp(0.02, 1.22, local));
  const sweepP = invLerp(0, 1.4, local);
  const sweepX = lerp(-520, 1420, INOUT(sweepP));
  const sweepOpacity = Math.sin(Math.PI * sweepP) * 0.52;
  const frameP = OUT(invLerp(0.06, 1.38, local));
  const logoP = EDITORIAL(invLerp(0.60, 1.62, local));
  const logoSweepP = invLerp(0.84, 2.18, local);
  const mainP = EDITORIAL(invLerp(1.40, 2.28, local));
  const lockP = INOUT(invLerp(1.40, 3.20, local));
  const lineP = OUT(invLerp(1.55, 2.70, local));
  const subP = OUT(invLerp(2.30, 3.10, local));
  const creditP = OUT(invLerp(2.76, 3.58, local));
  const paperP = OUT(invLerp(3.08, 3.90, local));
  const settleP = smoothstep(invLerp(3.20, 3.85, local));
  const quietBreath = 0.5 + 0.5 * Math.sin(Math.max(0, local - 3.2) * 1.35);
  const horizonHold = clampRange((t - T05) * 0.85, 0, MEDIA_MAX);
  const horizonScale = 1 + 0.035 * invLerp(0, outroAt - T05, t - T05);
  const titleTracking = lerp(0.34, 0.14, lockP).toFixed(3);

  return (
    <div style={{ ...FULL, background: '#08090C' }}>
      {/* 与 Shot 7-04 使用同一视频时钟和推近曲线，入落幕时背景无跳帧。 */}
      <div style={{ ...FULL, transform: `scale(${horizonScale.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={media.s13Horizon} holdAt={horizonHold} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FILL, background: COMMON_SCRIM }} />
      <div
        style={{
          ...FILL,
          opacity: studioP,
          background:
            `radial-gradient(ellipse at 50% 36%, rgba(126,91,43,${(0.25 + 0.035 * quietBreath * settleP).toFixed(3)}) 0%, rgba(45,34,24,.16) 35%, rgba(8,9,12,0) 64%), ` +
            'linear-gradient(180deg, #080A0E 0%, #111114 42%, #16130F 69%, #08090C 100%)',
        }}
      />
      <div style={{ ...FILL, background: 'radial-gradient(ellipse at 50% 46%, rgba(0,0,0,0) 32%, rgba(0,0,0,.64) 100%)', opacity: studioP }} />

      {/* Phase 1：斜向金属高光带，同步牵引坐标微光纹与几何框线。 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: -260,
          width: 250,
          height: 2380,
          transform: `translateX(${sweepX.toFixed(2)}px) rotate(17deg)`,
          transformOrigin: '50% 50%',
          background: 'linear-gradient(90deg, rgba(255,244,214,0) 0%, rgba(255,244,214,.05) 23%, rgba(255,250,231,.74) 49%, rgba(232,201,142,.12) 70%, rgba(232,201,142,0) 100%)',
          mixBlendMode: 'screen',
          opacity: sweepOpacity,
        }}
      />
      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, opacity: studioP }}>
        <g stroke={CHAMPAGNE} fill="none">
          {Array.from({ length: 13 }, (_, index) => {
            const y = 310 + index * 66;
            const width = (index % 3 === 0 ? 880 : index % 3 === 1 ? 690 : 790) * frameP;
            return (
              <line
                key={`outro-coordinate-${index}`}
                x1={CX - width / 2}
                y1={y}
                x2={CX + width / 2}
                y2={y}
                strokeWidth={0.8}
                strokeOpacity={index % 3 === 0 ? 0.12 : 0.055}
              />
            );
          })}
          <rect
            x={150}
            y={286}
            width={780}
            height={922}
            rx={4}
            strokeWidth={1}
            strokeOpacity={0.22 * frameP}
            strokeDasharray="3404"
            strokeDashoffset={3404 * (1 - frameP)}
          />
          <path d={`M150,350 V286 H214 M866,286 H930 V350 M150,1142 V1208 H214 M866,1208 H930 V1142`} strokeWidth={2} strokeOpacity={0.52 * frameP} />
        </g>
      </svg>

      {/* Phase 2：完整横向红标落在温润磨砂暖白徽章上，无深底脏边。 */}
      <div
        style={{
          position: 'absolute',
          left: 190,
          top: 330,
          width: 700,
          height: 250,
          borderRadius: 30,
          overflow: 'hidden',
          background: 'linear-gradient(145deg, rgba(255,255,251,.99) 0%, rgba(255,249,237,.98) 58%, rgba(238,226,204,.98) 100%)',
          boxShadow: '0 24px 90px rgba(0,0,0,.38), 0 0 70px rgba(232,201,142,.17), inset 0 1px 0 rgba(255,255,255,.95)',
          opacity: logoP,
          transform: `translateY(${lerp(18, 0, logoP).toFixed(2)}px) scale(${lerp(0.88, 1, logoP).toFixed(4)})`,
        }}
      >
        <Image
          asset={media.sjtuLogo}
          style={{ position: 'absolute', left: 40, top: 23, width: 620, height: 204, objectFit: 'contain', display: 'block' }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: -110,
            width: 130,
            height: 480,
            transform: `translateX(${lerp(-190, 820, INOUT(logoSweepP)).toFixed(2)}px) rotate(18deg)`,
            background: 'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.86) 48%, rgba(255,255,255,0) 100%)',
            mixBlendMode: 'screen',
            opacity: Math.sin(Math.PI * logoSweepP) * 0.68,
          }}
        />
      </div>

      {/* Phase 3：宋楷主字字距呼吸收缩，两侧香槟金延长线同步拉开。 */}
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g stroke={CHAMPAGNE} strokeWidth={1.4} opacity={0.74 * lineP}>
          <line x1={CX - 240 - 190 * lineP} y1={754} x2={CX - 240} y2={754} />
          <line x1={CX + 240} y1={754} x2={CX + 240 + 190 * lineP} y2={754} />
          <circle cx={CX - 240 - 190 * lineP} cy={754} r={2.2} fill={CHAMPAGNE} stroke="none" />
          <circle cx={CX + 240 + 190 * lineP} cy={754} r={2.2} fill={CHAMPAGNE} stroke="none" />
        </g>
      </svg>
      <div
        style={centerLine(688, 126, {
          fontFamily: fonts.cnSerif,
          fontSize: 84,
          letterSpacing: `${titleTracking}em`,
          paddingLeft: `${titleTracking}em`,
          color: WARM_WHITE,
          textShadow: '0 3px 28px rgba(0,0,0,.58)',
          ...reveal(mainP, 16),
        })}
      >
        内生安全
      </div>

      {/* Phase 4：副题与学术落款逐行轻落，最终保持极低幅微光呼吸。 */}
      <div
        style={centerLine(866, 52, {
          fontFamily: fonts.cnReg,
          fontSize: 30,
          letterSpacing: '0.035em',
          color: '#E7E0D2',
          ...reveal(subP, 12),
        })}
      >
        电力平衡这道题，终于可以让更多人一起来解了
      </div>
      <div
        style={{
          position: 'absolute',
          left: CX - 34,
          top: 968,
          width: 68,
          height: 1,
          background: CHAMPAGNE,
          opacity: 0.62 * creditP,
          transform: `scaleX(${creditP.toFixed(3)})`,
        }}
      />
      <div
        style={centerLine(1010, 38, {
          fontFamily: fonts.cnReg,
          fontSize: 22,
          letterSpacing: '0.018em',
          color: '#BBB4A8',
          ...reveal(creditP, 10),
        })}
      >
        上海交通大学何光宇教授团队 · 《电力系统自动化》2026, 50(9)
      </div>
      <div
        style={centerLine(1060, 38, {
          fontFamily: fonts.cnReg,
          fontSize: 22,
          letterSpacing: '0.025em',
          color: '#99958D',
          ...reveal(paperP, 10),
        })}
      >
        系列论文《适应新型电力系统的电力互替品市场》
      </div>
      <div
        style={{
          position: 'absolute',
          left: CX - 2,
          top: 1168,
          width: 4,
          height: 4,
          borderRadius: '50%',
          background: CHAMPAGNE,
          opacity: paperP * (0.40 + 0.14 * quietBreath * settleP),
          boxShadow: `0 0 ${12 + 6 * quietBreath * settleP}px rgba(232,201,142,.44)`,
        }}
      />
      <div style={{ ...FULL, zIndex: 3, opacity: 0.55, pointerEvents: 'none' }}>
        <PaperGrainOverlay mode="dark" />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export const Act07SceneV9: React.FC<Act07SceneV9Props> = ({
  t,
  fonts,
  media,
  captionT,
  captions,
  actDur = V9_REEL.act7Dur,
}) => {
  const safeActDur = Math.max(0, Number.isFinite(actDur) ? actDur : V9_REEL.act7Dur);
  const outroAt = safeActDur + OUTRO_GAP;
  const endAt = outroAt + OUTRO_DUR;
  const time = clampRange(t, 0, endAt);

  const showDusk = time < T03 + XFADE;
  const showC7 = time >= T03 && time < T04 + XFADE;
  const showEndogenous = time >= T04 && time < T05 + XFADE;
  const showNetwork = time >= T05 && time < outroAt;
  const showOutro = time >= outroAt;

  const duskOpacity = 1 - smoothstep(invLerp(T03, T03 + XFADE, time));
  const c7Opacity = smoothstep(invLerp(T03, T03 + XFADE, time));
  const networkOpacity = smoothstep(invLerp(T05, T05 + XFADE, time));
  const endogenousWipe = invLerp(T04, T04 + XFADE, time);

  return (
    <div style={{ ...FULL, background: D.bg }} data-world="dark" data-scene="act07-v9">
      {showDusk && (
        <div style={{ ...FULL, opacity: duskOpacity }}>
          <Shot01Dusk t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showC7 && (
        <div style={{ ...FULL, opacity: c7Opacity }}>
          <Shot02C7 t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showEndogenous && (
        <div style={{ ...FULL, clipPath: endogenousWipe >= 1 ? undefined : polarityWipeClip(endogenousWipe) }}>
          <Shot03Endogenous t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showNetwork && (
        <div style={{ ...FULL, opacity: networkOpacity }}>
          <Shot04Network t={time} media={media} outroAt={outroAt} />
        </div>
      )}

      {showOutro && <OutroSJTU t={time} fonts={fonts} media={media} outroAt={outroAt} />}

      {time < safeActDur && (
        <div style={{ ...FULL, zIndex: 200, pointerEvents: 'none' }}>
          <CaptionStrip
            t={captionT ?? time}
            cues={captions ?? V9_ACT7_CAPTIONS}
            mode={time >= T03 + 0.22 && time < T04 + 0.22 ? 'light' : 'dark'}
            fonts={fonts}
          />
        </div>
      )}
    </div>
  );
};

export default Act07SceneV9;

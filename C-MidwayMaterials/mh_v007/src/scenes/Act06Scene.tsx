// Act 6 — 行业落地：火电灵活性改造 → 独立储能三阶段 → 水电/工厂现实约束与调度漏斗
//          → 边界契约黑盒 → 聚合商/虚拟电厂上门扫描 → 阻塞错峰与多周期衔接 → N-1 安全校核
// Local time: 0.000..78.865s (V8_ACT6_S 1.00x, sample-locked)
import React from 'react';
import { Video } from '@motionharness/sdk';
import {
  W,
  H,
  SAFE,
  WORLD,
  FontPack,
  MediaPack,
  WorldMode,
  STEADY_NUM_STYLE,
  displayFont,
} from '../lib/tokens';
import {
  OUT,
  INOUT,
  WHIP,
  SNAP,
  MECH,
  EDITORIAL,
  clamp01,
  invLerp,
  lerp,
  smoothstep,
  polarityWipeClip,
  normGridCurve,
  curvePath,
  areaPath,
  scrambleNumber,
  staggerP,
} from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V8_ACT6_CAPTIONS } from '../lib/timeline_full_v8';
import { PaperGrainOverlay, CaptionStrip } from '../components/EditorialComponents';

export interface Act06SceneProps {
  t: number; // local seconds in [0, 78.865]
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
}

/* ------------------------------------------------------------------ */
/* Shared geometry, palette & helpers                                  */
/* ------------------------------------------------------------------ */

const D = WORLD.dark;
const L = WORLD.light;
const GREEN = '#4FC08A'; // 翠绿畅通（仅暗曜石世界内的“降温”语义）

/** H3 clips are 6.45s — holdAt is always clamped inside the asset. */
const H3_MAX = 6.4;

/** 主视觉硬安全区：x=72..908, y=130..1420（避让右侧 150px 与底部字幕带） */
const VX0 = 72;
const VX1 = 908;
const VY0 = 130;
const VY1 = 1420;
const VW = VX1 - VX0;

/** 10-shot cut ledger (seconds, left-closed / right-open) */
const SHOT = {
  s01: 0.0,
  s02: 2.85,
  s03: 13.55,
  s03b: 19.5,
  s03c: 24.5,
  s04: 29.65,
  s04b: 34.0,
  s04c: 38.5,
  s04d: 43.0,
  s05: 46.85,
  s06: 54.55,
  s07: 65.45,
  s07b: 70.8,
  s08: 74.95,
  end: 78.865,
} as const;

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

const VIDEO_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  objectFit: 'cover',
  display: 'block',
};

const SCRIM_DARK =
  'linear-gradient(180deg, rgba(8,10,13,.86) 0%, rgba(8,10,13,.52) 17%, rgba(8,10,13,.14) 38%, rgba(8,10,13,.34) 64%, rgba(8,10,13,.88) 100%)';

const clampRange = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

const hexToRgb = (hex: string): [number, number, number] => {
  const s = hex.replace('#', '');
  return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)];
};

const mixHex = (a: string, b: string, k: number): string => {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const c = A.map((v, i) => Math.round(lerp(v, B[i], clamp01(k))));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
};

type Pt = { x: number; y: number };

/** Stable, colon-free SVG defs id (mirrors the shared kit so url(#id) never breaks). */
function useStableId(prefix: string): string {
  return `${prefix}-${React.useId().replace(/:/g, '')}`;
}

/** 确定性哈希 [0,1)：本场景不使用任何随机数发生器 */
const hash1 = (n: number): number => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const triWave = (x: number): number => {
  const f = x - Math.floor(x);
  return Math.abs(f * 2 - 1) * 2 - 1;
};

/** 现货电价：锯齿 + 阶跃，shift 让整条曲线随时间横向滚动 */
const spotPrice = (u: number, shift: number): number => {
  const x = u * 5.2 + shift;
  const a = 0.3 * triWave(x);
  const b = 0.18 * Math.sin(x * 7.3 + 1.1);
  const c = 0.12 * Math.sin(x * 17.9 + 0.4);
  const d = 0.16 * (hash1(Math.floor(x * 9)) - 0.5);
  return clampRange(0.5 + a + b + c + d, 0.04, 0.98);
};

const polarPt = (cx: number, cy: number, r: number, deg: number): [number, number] => {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.sin(rad), cy - r * Math.cos(rad)];
};

/** Clockwise arc from a0 (degrees, 0 = 12 o'clock) */
const arcD = (cx: number, cy: number, r: number, a0: number, span: number): string => {
  const s = clampRange(span, 0, 359.9);
  if (s <= 0.05) return '';
  const [x0, y0] = polarPt(cx, cy, r, a0);
  const [x1, y1] = polarPt(cx, cy, r, a0 + s);
  const large = s > 180 ? 1 : 0;
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 ${large} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
};

const polyLen = (pts: ReadonlyArray<Pt>): number => {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  return len;
};

const polyD = (pts: ReadonlyArray<Pt>): string =>
  pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

const polyAt = (pts: ReadonlyArray<Pt>, k: number): { x: number; y: number; deg: number } => {
  const total = polyLen(pts);
  let target = clamp01(k) * total;
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (seg <= 0) continue;
    if (target <= seg || i === pts.length - 1) {
      const u = clamp01(target / seg);
      return {
        x: lerp(pts[i - 1].x, pts[i].x, u),
        y: lerp(pts[i - 1].y, pts[i].y, u),
        deg: (Math.atan2(pts[i].y - pts[i - 1].y, pts[i].x - pts[i - 1].x) * 180) / Math.PI,
      };
    }
    target -= seg;
  }
  const last = pts[pts.length - 1];
  return { x: last.x, y: last.y, deg: 0 };
};

/** 折线前 k 比例的部分（用于沿路径的光流描边，避免 CSS clip-path） */
const polyPartial = (pts: ReadonlyArray<Pt>, k: number): Pt[] => {
  const total = polyLen(pts);
  let target = clamp01(k) * total;
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    if (seg <= 0) continue;
    if (target >= seg) {
      out.push(pts[i]);
      target -= seg;
      continue;
    }
    const u = target / seg;
    out.push({ x: lerp(pts[i - 1].x, pts[i].x, u), y: lerp(pts[i - 1].y, pts[i].y, u) });
    break;
  }
  return out;
};

const quadPt = (p0: Pt, c: Pt, p1: Pt, u: number): Pt => {
  const m = 1 - u;
  return {
    x: m * m * p0.x + 2 * m * u * c.x + u * u * p1.x,
    y: m * m * p0.y + 2 * m * u * c.y + u * u * p1.y,
  };
};

const bezPt = (p0: Pt, c1: Pt, c2: Pt, p3: Pt, u: number): Pt => {
  const m = 1 - u;
  const a = m * m * m;
  const b = 3 * m * m * u;
  const c = 3 * m * u * u;
  const d = u * u * u;
  return {
    x: a * p0.x + b * c1.x + c * c2.x + d * p3.x,
    y: a * p0.y + b * c1.y + c * c2.y + d * p3.y,
  };
};

const bezD = (p0: Pt, c1: Pt, c2: Pt, p3: Pt): string =>
  `M${p0.x.toFixed(1)},${p0.y.toFixed(1)} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}`;

type ShotProps = { t: number; fonts: FontPack; media: MediaPack };

/** 标题区（y=132..284，严格落在 titleTop 之下、视觉区之上） */
const ShotTitle: React.FC<{
  text: string;
  sub: string;
  p: number;
  ps: number;
  mode: WorldMode;
  fonts: FontPack;
}> = ({ text, sub, p, ps, mode, fonts }) => {
  const pal = WORLD[mode];
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: SAFE.x,
          top: 132,
          width: SAFE.w,
          fontFamily: displayFont(mode, fonts),
          fontSize: 84,
          lineHeight: '96px',
          letterSpacing: '-0.02em',
          color: pal.ink,
          whiteSpace: 'nowrap',
          opacity: p,
          transform: `translateY(${lerp(18, 0, p).toFixed(1)}px)`,
        }}
      >
        {text}
      </div>
      <div
        style={{
          position: 'absolute',
          left: SAFE.x,
          top: 244,
          width: SAFE.w,
          fontFamily: mode === 'dark' ? fonts.cnSub : fonts.cnReg,
          fontSize: 30,
          lineHeight: '40px',
          letterSpacing: '0.02em',
          color: pal.ink2,
          whiteSpace: 'nowrap',
          opacity: ps,
        }}
      >
        {sub}
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* 6-01 0.00–2.85 暖白纸行业展开章头：粗线建筑索引卡                      */
/* ------------------------------------------------------------------ */

const INDEX_ROWS = [
  { no: '01', label: '火电', note: '灵活性改造' },
  { no: '02', label: '储能', note: '两充两放' },
  { no: '03', label: '水电与工厂', note: '多重硬约束' },
  { no: '04', label: '阻塞与安全', note: '错峰与底线' },
] as const;

const CARD = { y0: 352, y1: 1380, rowTop0: 372, rowH: 250 };

const IndexGlyph: React.FC<{ kind: number; x: number; y: number; color: string }> = ({ kind, x, y, color }) => {
  const common = { fill: 'none', stroke: color, strokeWidth: 4, strokeLinecap: 'square' as const };
  if (kind === 0) {
    // 冷却塔
    return (
      <g {...common}>
        <path d={`M${x + 16},${y + 110} L${x + 36},${y + 46} L${x + 84},${y + 46} L${x + 104},${y + 110}`} />
        <path d={`M${x + 44},${y + 30} q10,-16 20,0`} />
        <path d={`M${x + 62},${y + 14} q8,-12 16,0`} />
      </g>
    );
  }
  if (kind === 1) {
    // 储能电芯
    return (
      <g {...common}>
        <rect x={x + 12} y={y + 44} width={90} height={56} />
        <path d={`M${x + 102},${y + 62} h10 v20 h-10`} />
        <path d={`M${x + 32},${y + 56} v32 M${x + 52},${y + 56} v32 M${x + 72},${y + 56} v32`} />
      </g>
    );
  }
  if (kind === 2) {
    // 闸门 + 厂房屋顶
    return (
      <g {...common}>
        <path d={`M${x + 8},${y + 110} L${x + 30},${y + 40} L${x + 52},${y + 110}`} />
        <path d={`M${x + 8},${y + 72} h18`} />
        <path d={`M${x + 66},${y + 110} v-46 h44 v46`} />
        <path d={`M${x + 66},${y + 64} l11,-14 l11,14 l11,-14 l11,14`} />
      </g>
    );
  }
  // 阻塞瓶颈
  return (
    <g {...common}>
      <path d={`M${x + 10},${y + 56} h34 l16,22 l16,-22 h34`} />
      <path d={`M${x + 10},${y + 104} h100`} />
      <circle cx={x + 60} cy={y + 78} r={7} />
    </g>
  );
};

const Shot01Index: React.FC<ShotProps> = ({ t, fonts }) => {
  const clipId = useStableId('a6idx');
  const local = t - SHOT.s01;
  const open = OUT(invLerp(0, 0.5, local));
  const sweep = clamp01((local - 0.35) / 2.2) * 3; // 0..3
  const idx = Math.min(2, Math.floor(sweep));
  const markerY = CARD.rowTop0 + (idx + smoothstep(sweep - idx)) * CARD.rowH;
  const active = Math.min(3, Math.round(sweep));

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: L.bg }} />
      <PaperGrainOverlay mode="light" />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={clipId}>
            <rect x={VX0} y={VY0} width={VW * open} height={VY1 - VY0} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <rect x={VX0} y={CARD.y0} width={VW} height={CARD.y1 - CARD.y0} fill={L.surface1} />
          <rect x={VX0} y={CARD.y0} width={VW} height={12} fill={L.ink} />
          <rect
            x={VX0}
            y={CARD.y0}
            width={VW}
            height={CARD.y1 - CARD.y0}
            fill="none"
            stroke={L.ink}
            strokeWidth={4}
          />
          {INDEX_ROWS.map((row, i) => {
            const rowTop = CARD.rowTop0 + i * CARD.rowH;
            const p = OUT(invLerp(0.28 + i * 0.3, 0.78 + i * 0.3, local));
            const isActive = i === active;
            return (
              <g key={row.no} opacity={p}>
                <line x1={VX0} y1={rowTop} x2={VX0 + VW * p} y2={rowTop} stroke={L.ink} strokeWidth={4} />
                <text
                  x={104}
                  y={rowTop + 118}
                  fill={L.ink3}
                  fontFamily={fonts.dinBlack}
                  fontSize={56}
                  style={STEADY_NUM_STYLE}
                >
                  {row.no}
                </text>
                <IndexGlyph kind={i} x={196} y={rowTop + 44} color={isActive ? L.accent : L.ink2} />
                <text
                  x={348}
                  y={rowTop + 142}
                  fill={isActive ? L.ink : L.ink2}
                  fontFamily={fonts.cnHeavy}
                  fontSize={64}
                  letterSpacing="-0.01em"
                  transform={`translate(${(-26 * (1 - p)).toFixed(1)} 0)`}
                >
                  {row.label}
                </text>
                <text
                  x={888}
                  y={rowTop + 136}
                  textAnchor="end"
                  fill={L.ink3}
                  fontFamily={fonts.cnReg}
                  fontSize={28}
                >
                  {row.note}
                </text>
              </g>
            );
          })}
          <rect x={VX0} y={markerY} width={10} height={CARD.rowH} fill={L.accent} />
        </g>
      </svg>
      <ShotTitle
        text="具体行业"
        sub="变化会很直接"
        p={OUT(invLerp(0.02, 0.5, local))}
        ps={OUT(invLerp(0.25, 0.8, local))}
        mode="light"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-02 2.85–13.55 全屏 H3 冷却塔 + 爬坡响应折线                         */
/* ------------------------------------------------------------------ */

const TH_BARS = [430, 372, 318, 268, 222, 180];
const TH_BASE = 1180;
const RAMP_PTS: Pt[] = [
  { x: 500, y: TH_BASE },
  { x: 560, y: TH_BASE },
  { x: 720, y: 600 },
  { x: 880, y: 600 },
];
const RAMP_LEN = polyLen(RAMP_PTS);
const SLASH_LEN = Math.hypot(358, 420);
const DECLINE_PTS: Pt[] = TH_BARS.map((h, i) => ({ x: 116 + i * 52, y: TH_BASE - h - 26 }));

const Shot02Thermal: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const local = t - SHOT.s02;
  const hold = clampRange(local * 0.6, 0, H3_MAX);
  const push = 1 + 0.06 * invLerp(0, 10.7, local);
  const kTitle = OUT(invLerp(0.05, 0.6, local));
  const kSub = OUT(invLerp(0.3, 0.9, local));
  const kDecline = OUT(invLerp(1.0, 1.8, local));
  const kCut = SNAP(invLerp(2.6, 2.95, local));
  const dim = 1 - 0.55 * kCut;
  const kTagL = OUT(invLerp(2.95, 3.45, local));
  const kOld = OUT(invLerp(4.5, 5.1, local));
  const kRamp = OUT(invLerp(4.9, 5.9, local));
  const kFlow = OUT(invLerp(6.3, 7.1, local));
  const kTagR = OUT(invLerp(6.7, 7.3, local));
  const tip = polyAt(RAMP_PTS, kRamp);
  const flow = (local * 190) % 120;
  const declineLen = polyLen(DECLINE_PTS);
  const declineTip = polyAt(DECLINE_PTS, kDecline);

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 46%' }}>
        <Video asset={media.s10Thermal} holdAt={hold} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, background: SCRIM_DARK }} />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {/* 左：利用小时数下滑柱 */}
        <text x={96} y={470} fill={D.ink} fontFamily={fonts.cnSub} fontSize={30}>
          利用小时数
        </text>
        <line x1={96} y1={TH_BASE} x2={430} y2={TH_BASE} stroke={D.ink3} strokeWidth={2} />
        {TH_BARS.map((h, i) => {
          const grow = staggerP(local, i, 0.1, 0.55);
          const bx = 96 + i * 52;
          const bh = h * grow;
          return (
            <g key={i}>
              <rect x={bx} y={TH_BASE - bh} width={40} height={bh} fill={D.ink2} fillOpacity={0.5 * dim} />
              <rect x={bx} y={TH_BASE - bh - 4} width={40} height={4} fill={D.ink} opacity={dim} />
            </g>
          );
        })}
        <path
          d={polyD(DECLINE_PTS)}
          fill="none"
          stroke={D.ink3}
          strokeWidth={3}
          strokeDasharray={`${declineLen.toFixed(1)} ${declineLen.toFixed(1)}`}
          strokeDashoffset={(declineLen * (1 - kDecline)).toFixed(1)}
        />
        {kDecline > 0.02 && (
          <polygon
            points="0,0 -20,-9 -20,9"
            fill={D.ink3}
            transform={`translate(${declineTip.x.toFixed(1)} ${declineTip.y.toFixed(1)}) rotate(${declineTip.deg.toFixed(1)})`}
          />
        )}
        <text x={430} y={930} textAnchor="end" fill={D.ink3} fontFamily={fonts.cnSub} fontSize={26} opacity={kDecline}>
          走低
        </text>
        {/* 一刀划清 */}
        <line
          x1={72}
          y1={640}
          x2={430}
          y2={1060}
          stroke={D.accent}
          strokeWidth={5}
          strokeDasharray={`${SLASH_LEN.toFixed(1)} ${SLASH_LEN.toFixed(1)}`}
          strokeDashoffset={(SLASH_LEN * (1 - kCut)).toFixed(1)}
        />
        {kCut > 0.02 && <rect x={420} y={1050} width={20} height={20} fill={D.accent} opacity={kCut} />}

        {/* 右：灵活性改造后爬坡能力 */}
        <text x={500} y={470} fill={D.ink} fontFamily={fonts.cnSub} fontSize={30} opacity={kOld}>
          灵活性改造后 · 爬坡能力
        </text>
        <line x1={500} y1={TH_BASE} x2={880} y2={TH_BASE} stroke={D.ink3} strokeWidth={2} opacity={kOld} />
        <line
          x1={500}
          y1={TH_BASE}
          x2={860}
          y2={990}
          stroke={D.ink3}
          strokeWidth={3}
          strokeDasharray="10 10"
          opacity={0.8 * kOld}
        />
        <text x={860} y={1060} textAnchor="end" fill={D.ink3} fontFamily={fonts.cnSub} fontSize={24} opacity={kOld}>
          改造前
        </text>
        <path
          d={polyD(RAMP_PTS)}
          fill="none"
          stroke={D.gold}
          strokeWidth={5}
          strokeLinecap="square"
          strokeDasharray={`${RAMP_LEN.toFixed(1)} ${RAMP_LEN.toFixed(1)}`}
          strokeDashoffset={(RAMP_LEN * (1 - kRamp)).toFixed(1)}
        />
        {kRamp > 0.02 && (
          <path
            d={polyD(polyPartial(RAMP_PTS, kRamp))}
            fill="none"
            stroke="#FFF4D6"
            strokeWidth={5}
            strokeDasharray="40 80"
            strokeDashoffset={-flow}
            strokeOpacity={0.85}
          />
        )}
        {kRamp > 0.02 && (
          <polygon
            points="0,0 -26,-12 -26,12"
            fill={D.gold}
            transform={`translate(${tip.x.toFixed(1)} ${tip.y.toFixed(1)}) rotate(${tip.deg.toFixed(1)})`}
          />
        )}
        {/* 调量流向收入 */}
        <line
          x1={884}
          y1={616}
          x2={884}
          y2={1236}
          stroke={D.gold}
          strokeWidth={3}
          strokeDasharray={`${620 * kFlow} ${620}`}
        />
        {kFlow > 0.02 && (
          <line
            x1={884}
            y1={616}
            x2={884}
            y2={616 + 620 * kFlow}
            stroke="#FFF4D6"
            strokeWidth={3}
            strokeDasharray="18 42"
            strokeDashoffset={-flow}
            strokeOpacity={0.8}
          />
        )}

        {/* 底部两枚结论签 */}
        <g opacity={kTagL}>
          <rect x={96} y={1240} width={334} height={90} fill="rgba(224,106,71,0.14)" stroke={D.accent} strokeWidth={2} />
          <rect x={96} y={1240} width={10} height={90} fill={D.accent} />
          <text x={268} y={1300} textAnchor="middle" fill={D.ink} fontFamily={fonts.cnSub} fontSize={38}>
            按贡献算账
          </text>
        </g>
        <g opacity={kTagR}>
          <rect x={480} y={1240} width={428} height={90} fill="rgba(240,180,90,0.16)" stroke={D.gold} strokeWidth={2} />
          <text x={694} y={1300} textAnchor="middle" fill={D.gold} fontFamily={fonts.cnSub} fontSize={38}>
            出售调量 → 新收入
          </text>
          <path d="M438,1285 h30 M460,1275 l10,10 l-10,10" fill="none" stroke={D.gold} strokeWidth={3} />
        </g>
      </svg>
      <ShotTitle
        text="火电 · 灵活性改造"
        sub="利用小时数走低 · 按贡献而不是按身份算账"
        p={kTitle}
        ps={kSub}
        mode="dark"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-03a 13.55–19.50 暖白纸：固定分时 · 两充两放                          */
/* ------------------------------------------------------------------ */

const STEP_BLOCKS = [
  { h0: 2, h1: 5, v: -0.5, kind: 'charge' },
  { h0: 8, h1: 11, v: 1, kind: 'discharge' },
  { h0: 13, h1: 16, v: -0.5, kind: 'charge' },
  { h0: 19, h1: 22, v: 1, kind: 'discharge' },
] as const;

const hourX = (h: number): number => VX0 + (h / 24) * VW;
const STEP_BASE = 1010;
const STEP_SCALE = 250;

const STEP_PTS: Pt[] = (() => {
  const pts: Pt[] = [{ x: hourX(0), y: STEP_BASE }];
  STEP_BLOCKS.forEach((b) => {
    pts.push({ x: hourX(b.h0), y: STEP_BASE });
    pts.push({ x: hourX(b.h0), y: STEP_BASE - b.v * STEP_SCALE });
    pts.push({ x: hourX(b.h1), y: STEP_BASE - b.v * STEP_SCALE });
    pts.push({ x: hourX(b.h1), y: STEP_BASE });
  });
  pts.push({ x: hourX(24), y: STEP_BASE });
  return pts;
})();

const STEP_LEN = polyLen(STEP_PTS);

const stepValueAt = (h: number): number => {
  const b = STEP_BLOCKS.find((blk) => h >= blk.h0 && h < blk.h1);
  return b ? b.v : 0;
};

const Shot03Fixed: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - SHOT.s03;
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));
  const kDraw = EDITORIAL(invLerp(0.3, 1.7, local));
  const cursorH = lerp(0, 24, INOUT(invLerp(1.8, 5.6, local)));
  const cursorX = hourX(cursorH);
  const cursorY = STEP_BASE - stepValueAt(cursorH) * STEP_SCALE;
  const kRev = OUT(invLerp(4.1, 4.7, local));

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: L.bg }} />
      <PaperGrainOverlay mode="light" />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <line x1={VX0} y1={STEP_BASE} x2={VX1} y2={STEP_BASE} stroke={L.ink} strokeWidth={2} />
        {STEP_BLOCKS.map((b, i) => {
          const k = OUT(invLerp(0.45 + i * 0.22, 1.0 + i * 0.22, local));
          const x = hourX(b.h0);
          const w = hourX(b.h1) - hourX(b.h0);
          const up = b.v > 0;
          const h = Math.abs(b.v) * STEP_SCALE;
          const y = up ? STEP_BASE - h : STEP_BASE;
          return (
            <g key={i} transform={`translate(0 ${STEP_BASE}) scale(1 ${k.toFixed(3)}) translate(0 ${-STEP_BASE})`}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                fill={up ? L.gold : L.accent}
                fillOpacity={up ? 0.92 : 0.86}
              />
              <text
                x={x + w / 2}
                y={up ? STEP_BASE - h / 2 + 12 : STEP_BASE + h / 2 + 12}
                textAnchor="middle"
                fill={L.bg}
                fontFamily={fonts.cnSub}
                fontSize={32}
              >
                {up ? '放' : '充'}
              </text>
            </g>
          );
        })}
        <path
          d={polyD(STEP_PTS)}
          fill="none"
          stroke={L.ink}
          strokeWidth={4}
          strokeLinejoin="miter"
          strokeDasharray={`${STEP_LEN.toFixed(1)} ${STEP_LEN.toFixed(1)}`}
          strokeDashoffset={(STEP_LEN * (1 - kDraw)).toFixed(1)}
        />
        {[0, 6, 12, 18, 24].map((h) => (
          <g key={h}>
            <line x1={hourX(h)} y1={STEP_BASE + 140} x2={hourX(h)} y2={STEP_BASE + 156} stroke={L.ink3} strokeWidth={2} />
            <text
              x={hourX(h)}
              y={STEP_BASE + 190}
              textAnchor={h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}
              fill={L.ink3}
              fontFamily={fonts.dinMed}
              fontSize={26}
              style={STEADY_NUM_STYLE}
            >
              {`${String(h).padStart(2, '0')}:00`}
            </text>
          </g>
        ))}
        {/* 时间游标 */}
        <line x1={cursorX} y1={690} x2={cursorX} y2={STEP_BASE + 140} stroke={L.ink2} strokeWidth={2} strokeDasharray="8 8" opacity={0.55} />
        <circle cx={cursorX} cy={cursorY} r={10} fill={L.ink} />
        {/* 收益明明白白 */}
        <g opacity={kRev}>
          <rect x={VX0} y={1250} width={VW} height={90} fill={L.surface2} stroke={L.line} strokeWidth={2} />
          <rect x={VX0} y={1250} width={12} height={90} fill={L.gold} />
          <text x={120} y={1308} fill={L.ink} fontFamily={fonts.cnSub} fontSize={34}>
            收益明明白白
          </text>
          <text x={888} y={1306} textAnchor="end" fill={L.ink2} fontFamily={fonts.cnReg} fontSize={26}>
            每天两充两放 · 固定分时
          </text>
        </g>
      </svg>
      <ShotTitle
        text="独立储能"
        sub="固定分时 · 两充两放"
        p={kTitle}
        ps={kSub}
        mode="light"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-03b 19.50–24.50 暗曜石硬切：现货剧烈波动                             */
/* ------------------------------------------------------------------ */

const Shot03Volatility: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - SHOT.s03b;
  const shift = local * 0.55;
  const whip = WHIP(invLerp(0, 0.35, local));
  const reveal = OUT(invLerp(0.05, 0.8, local));
  const fn = (u: number): number => spotPrice(u, shift);
  const line = curvePath(fn, VX0, VX1, 1160, 470, reveal, 120);
  const area = areaPath(fn, VX0, VX1, 1160, 470, reveal, 120);
  const needle = 120 + 740 * spotPrice(0.98, shift);
  const kTitle = OUT(invLerp(0.02, 0.5, local));
  const kSub = OUT(invLerp(0.25, 0.8, local));

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: D.bg }} />
      <PaperGrainOverlay mode="dark" />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ ...SVG_FULL, transform: `scale(${lerp(1.06, 1, whip).toFixed(4)})`, transformOrigin: '50% 58%' }}
      >
        {[1, 2, 3, 4].map((k) => (
          <line key={k} x1={VX0} y1={1160 - k * 117.5} x2={VX1} y2={1160 - k * 117.5} stroke={D.line} strokeWidth={1.5} />
        ))}
        <line x1={VX0} y1={1160} x2={VX1} y2={1160} stroke={D.ink3} strokeWidth={2} />
        <path d={area} fill={D.accent} fillOpacity={0.16} />
        <path d={line} fill="none" stroke={D.accent} strokeWidth={4} vectorEffect="non-scaling-stroke" />
        {/* 收益指针 */}
        <text x={120} y={1262} fill={D.ink2} fontFamily={fonts.cnSub} fontSize={26}>
          收益指针
        </text>
        <text x={860} y={1262} textAnchor="end" fill={D.ink3} fontFamily={fonts.cnSub} fontSize={26}>
          价差
        </text>
        <line x1={120} y1={1300} x2={860} y2={1300} stroke={D.ink3} strokeWidth={3} />
        <line x1={120} y1={1290} x2={120} y2={1310} stroke={D.ink3} strokeWidth={3} />
        <line x1={860} y1={1290} x2={860} y2={1310} stroke={D.ink3} strokeWidth={3} />
        <line x1={needle} y1={1160} x2={needle} y2={1300} stroke={D.accent} strokeWidth={2} strokeDasharray="6 8" opacity={0.7} />
        <polygon points={`${needle.toFixed(1)},1298 ${(needle - 13).toFixed(1)},1270 ${(needle + 13).toFixed(1)},1270`} fill={D.accent} />
      </svg>
      <ShotTitle
        text="现货市场"
        sub="电价波动剧烈 · 单靠吃价差像在赌行情"
        p={kTitle}
        ps={kSub}
        mode="dark"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-03c 24.50–29.65 全屏 H3 储能 + 青绿稳态带                            */
/* ------------------------------------------------------------------ */

const Shot03Channel: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const local = t - SHOT.s03c;
  const hold = clampRange(local * 0.9, 0, H3_MAX);
  const push = 1 + 0.05 * invLerp(0, 5.15, local);
  const kTitle = OUT(invLerp(0.05, 0.6, local));
  const kSub = OUT(invLerp(0.3, 0.9, local));
  const center = 1050;
  const w = lerp(150, 34, OUT(invLerp(0.7, 3.8, local)));
  const N = 72;
  const top: string[] = [];
  const bot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const x = VX0 + u * VW;
    top.push(`${x.toFixed(1)},${(center - w * (0.62 + 0.38 * Math.sin(u * 9 + local * 1.2))).toFixed(1)}`);
    bot.push(`${x.toFixed(1)},${(center + w * (0.62 + 0.38 * Math.sin(u * 7 + local * 0.9 + 1))).toFixed(1)}`);
  }
  const bandD = `M${top.join(' L')} L${bot.slice().reverse().join(' L')} Z`;
  const centerLine = curvePath(
    (u) => 0.5 + 0.5 * Math.sin(u * 5 + local * 0.6),
    VX0,
    VX1,
    center + 12,
    24,
    1,
    72,
  );
  const residual = curvePath(
    (u) => clampRange(0.5 + (spotPrice(u, local * 0.4) - 0.5) * 1.7, 0, 1),
    VX0,
    VX1,
    center + w * 0.85,
    w * 1.7,
    1,
    120,
  );
  const kTag = OUT(invLerp(3.8, 4.3, local));

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 44%' }}>
        <Video asset={media.s04Storage} holdAt={hold} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, background: SCRIM_DARK }} />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <path d={bandD} fill={D.cyan} fillOpacity={0.2} stroke={D.cyan} strokeWidth={1.5} strokeOpacity={0.7} />
        <path d={residual} fill="none" stroke={D.accent} strokeWidth={3} strokeOpacity={0.75} />
        <path d={centerLine} fill="none" stroke={D.cyan} strokeWidth={4} />
        <text x={96} y={860} fill={D.cyan} fontFamily={fonts.cnSub} fontSize={30}>
          出售调节服务
        </text>
        <text x={852} y={860} textAnchor="end" fill={D.ink2} fontFamily={fonts.cnSub} fontSize={28}>
          预期波动
        </text>
        <g stroke={D.ink} strokeWidth={2}>
          <line x1={868} y1={center - w} x2={868} y2={center + w} />
          <line x1={858} y1={center - w} x2={878} y2={center - w} />
          <line x1={858} y1={center + w} x2={878} y2={center + w} />
        </g>
        <g opacity={kTag}>
          <rect x={300} y={1270} width={380} height={84} fill="rgba(88,196,220,0.16)" stroke={D.cyan} strokeWidth={2} />
          <text x={490} y={1326} textAnchor="middle" fill={D.cyan} fontFamily={fonts.cnSub} fontSize={38}>
            收入预期更稳
          </text>
        </g>
      </svg>
      <ShotTitle
        text="多一条调节通道"
        sub="出售调节服务 · 收入预期更加稳定"
        p={kTitle}
        ps={kSub}
        mode="dark"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-04a 29.65–34.00 水电站剖面：防洪 / 灌溉 / 航运                       */
/* ------------------------------------------------------------------ */

const Shot04Hydro: React.FC<ShotProps> = ({ t, fonts }) => {
  const damClipId = useStableId('a6dam');
  const local = t - SHOT.s04;
  const level = 770 + 26 * Math.sin(local * 1.15);
  const gateY = lerp(720, 900, 0.5 + 0.5 * Math.sin(local * 1.9));
  const boatX = 600 + ((local * 62) % 160);
  const flow = (local * 140) % 60;
  const k1 = OUT(invLerp(0.9, 1.35, local));
  const k2 = OUT(invLerp(1.6, 2.05, local));
  const k3 = OUT(invLerp(2.3, 2.75, local));
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));

  const dam = 'M430,1180 L430,640 L520,640 L560,1180 Z';

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: D.bg }} />
      <PaperGrainOverlay mode="dark" />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={damClipId}>
            <path d={dam} />
          </clipPath>
        </defs>
        {/* 上游水库 */}
        <rect x={VX0} y={level} width={358} height={1180 - level} fill={D.cyan} fillOpacity={0.2} />
        <line x1={VX0} y1={level} x2={430} y2={level} stroke={D.cyan} strokeWidth={3} />
        <line x1={VX0} y1={700} x2={430} y2={700} stroke={D.ink3} strokeWidth={2} strokeDasharray="12 10" />
        <text x={84} y={688} fill={D.ink2} fontFamily={fonts.cnSub} fontSize={24}>
          汛限水位
        </text>
        {/* 坝体 */}
        <path d={dam} fill={D.surface2} stroke={D.ink3} strokeWidth={2} />
        <g clipPath={`url(#${damClipId})`} stroke={D.line} strokeWidth={2}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={i} x1={420} y1={700 + i * 80} x2={580} y2={640 + i * 80} />
          ))}
        </g>
        {/* 闸门 */}
        <path d="M500,620 H584" fill="none" stroke={D.ink3} strokeWidth={3} />
        <line x1={568} y1={620} x2={568} y2={gateY} stroke={D.ink2} strokeWidth={2} />
        <rect x={556} y={gateY} width={24} height={1180 - gateY} fill={D.ink} />
        {/* 下游河道 */}
        <rect x={580} y={1130} width={328} height={50} fill={D.cyan} fillOpacity={0.2} />
        <line x1={580} y1={1130} x2={VX1} y2={1130} stroke={D.cyan} strokeWidth={3} />
        <line x1={VX0} y1={1180} x2={VX1} y2={1180} stroke={D.ink3} strokeWidth={2} />
        {/* 船 */}
        <rect x={boatX} y={1108} width={54} height={22} fill={D.ink2} />
        <rect x={boatX + 12} y={1092} width={24} height={16} fill={D.ink2} />
        {/* 灌溉渠 */}
        <path d="M620,1128 Q700,1000 880,940" fill="none" stroke={D.gold} strokeWidth={4} />
        <path
          d="M620,1128 Q700,1000 880,940"
          fill="none"
          stroke="#FFF4D6"
          strokeWidth={4}
          strokeDasharray="18 42"
          strokeDashoffset={-flow}
        />
        <polygon points="884,938 862,930 868,954" fill={D.gold} />

        {/* 三项硬约束 */}
        <g opacity={k1}>
          <line x1={200} y1={616} x2={200} y2={level} stroke={D.accent} strokeWidth={2} strokeDasharray="8 8" />
          <rect x={96} y={560} width={160} height={56} fill="rgba(224,106,71,0.16)" stroke={D.accent} strokeWidth={2} />
          <text x={176} y={600} textAnchor="middle" fill={D.accent} fontFamily={fonts.cnSub} fontSize={32}>
            防洪
          </text>
        </g>
        <g opacity={k2}>
          <line x1={720} y1={836} x2={722} y2={1010} stroke={D.gold} strokeWidth={2} strokeDasharray="8 8" />
          <rect x={640} y={780} width={160} height={56} fill="rgba(240,180,90,0.16)" stroke={D.gold} strokeWidth={2} />
          <text x={720} y={820} textAnchor="middle" fill={D.gold} fontFamily={fonts.cnSub} fontSize={32}>
            灌溉
          </text>
        </g>
        <g opacity={k3}>
          <line x1={828} y1={1216} x2={828} y2={1132} stroke={D.cyan} strokeWidth={2} strokeDasharray="8 8" />
          <rect x={748} y={1216} width={160} height={56} fill="rgba(88,196,220,0.16)" stroke={D.cyan} strokeWidth={2} />
          <text x={828} y={1256} textAnchor="middle" fill={D.cyan} fontFamily={fonts.cnSub} fontSize={32}>
            航运
          </text>
        </g>
      </svg>
      <ShotTitle text="水电" sub="防洪 · 灌溉 · 航运 三项硬约束" p={kTitle} ps={kSub} mode="dark" fonts={fonts} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-04b 34.00–38.50 循环寿命衰减弧 + 订单排产甘特                        */
/* ------------------------------------------------------------------ */

const JUMPS = [0.9, 1.8, 2.7] as const;
const CYCLE_STEPS = [1.0, 0.94, 0.88, 0.82] as const;
const GANTT_STATES: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[0.04, 0.52], [0.04, 0.38], [0.1, 0.46], [0.04, 0.4]],
  [[0.2, 0.6], [0.28, 0.66], [0.16, 0.52], [0.24, 0.62]],
  [[0.42, 0.86], [0.5, 0.9], [0.38, 0.74], [0.44, 0.84]],
  [[0.66, 0.96], [0.72, 0.98], [0.62, 0.88], [0.7, 0.94]],
];
const GANTT_LABELS = ['订单甲', '订单乙', '订单丙', '订单丁'];
const GANTT_X0 = 540;
const GANTT_W = 360;

/** 三次同步跳变：返回 0..3 的连续台阶进度 */
const jumpProgress = (local: number): number => {
  let k = 0;
  for (let i = 0; i < JUMPS.length; i++) k += MECH(invLerp(JUMPS[i], JUMPS[i] + 0.25, local));
  return k;
};

const Shot04Cycle: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - SHOT.s04b;
  const jk = jumpProgress(local);
  const idx = Math.min(2, Math.floor(jk));
  const frac = clamp01(jk - idx);
  const cap = lerp(CYCLE_STEPS[idx], CYCLE_STEPS[idx + 1], frac);
  const cx = 250;
  const cy = 800;
  const kRing = OUT(invLerp(0.1, 0.9, local));
  const cycles = scrambleNumber(0, 1200, invLerp(0.2, 4.2, local));
  const cursorX = lerp(GANTT_X0, GANTT_X0 + GANTT_W, invLerp(0.3, 4.2, local));
  const pulse = JUMPS.reduce((acc, j) => Math.max(acc, local >= j ? 1 - invLerp(j, j + 0.4, local) : 0), 0);
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));
  const orbit = local * 120;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: D.bg }} />
      <PaperGrainOverlay mode="dark" />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <text x={cx} y={580} textAnchor="middle" fill={D.ink2} fontFamily={fonts.cnSub} fontSize={28}>
          电芯循环
        </text>
        <circle cx={cx} cy={cy} r={150} fill="none" stroke={D.line} strokeWidth={14} />
        {Array.from({ length: 48 }, (_, i) => {
          const [x0, y0] = polarPt(cx, cy, 168, i * 7.5);
          const [x1, y1] = polarPt(cx, cy, 180, i * 7.5);
          return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={D.ink3} strokeWidth={i % 4 === 0 ? 2 : 1} />;
        })}
        <path d={arcD(cx, cy, 150, 0, 360 * cap * kRing)} fill="none" stroke={D.gold} strokeWidth={14} />
        <circle
          cx={polarPt(cx, cy, 150, orbit)[0]}
          cy={polarPt(cx, cy, 150, orbit)[1]}
          r={9}
          fill={D.cyan}
        />
        <text x={cx} y={cy + 6} textAnchor="middle" fill={D.ink} fontFamily={fonts.cnSub} fontSize={52}>
          循环
        </text>
        <text x={cx} y={cy + 52} textAnchor="middle" fill={D.ink2} fontFamily={fonts.cnSub} fontSize={26}>
          寿命衰减
        </text>
        <text
          x={cx}
          y={1040}
          textAnchor="middle"
          fill={D.ink}
          fontFamily={fonts.dinBlack}
          fontSize={52}
          style={STEADY_NUM_STYLE}
        >
          {cycles}
        </text>
        <text x={cx} y={1084} textAnchor="middle" fill={D.ink2} fontFamily={fonts.cnSub} fontSize={24}>
          循环次数
        </text>

        {/* 工厂订单排产 */}
        <text x={GANTT_X0} y={520} fill={D.ink2} fontFamily={fonts.cnSub} fontSize={28}>
          工厂排产
        </text>
        <line x1={GANTT_X0} y1={548} x2={GANTT_X0 + GANTT_W} y2={548} stroke={D.ink3} strokeWidth={2} />
        {GANTT_STATES.map((states, row) => {
          const [a0, a1] = states[idx];
          const [b0, b1] = states[idx + 1];
          const s = lerp(a0, b0, frac);
          const e = lerp(a1, b1, frac);
          const y = 560 + row * 72;
          const colors = [D.gold, D.cyan, D.ink2, D.accent];
          return (
            <g key={row}>
              <text x={528} y={y + 32} textAnchor="end" fill={D.ink2} fontFamily={fonts.cnSub} fontSize={26}>
                {GANTT_LABELS[row]}
              </text>
              <rect x={GANTT_X0} y={y} width={GANTT_W} height={44} fill={D.surface1} stroke={D.line} strokeWidth={1.5} />
              <rect x={GANTT_X0 + s * GANTT_W} y={y + 6} width={(e - s) * GANTT_W} height={32} fill={colors[row]} />
            </g>
          );
        })}
        <line
          x1={cursorX}
          y1={540}
          x2={cursorX}
          y2={846}
          stroke={D.ink}
          strokeWidth={2}
          strokeDasharray="6 8"
          opacity={0.6}
        />
        {/* 同步跳变脉冲 */}
        <line x1={cx} y1={900} x2={GANTT_X0 + GANTT_W} y2={900} stroke={D.accent} strokeWidth={3} opacity={pulse} />
        <rect x={GANTT_X0} y={880} width={GANTT_W} height={40} fill={D.accent} opacity={pulse * 0.18} />
      </svg>
      <ShotTitle
        text="寿命与订单"
        sub="储能考虑循环寿命 · 工厂排产跟着订单变"
        p={kTitle}
        ps={kSub}
        mode="dark"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-04c 38.50–43.00 全屏 H3 工厂：熟悉的班次 vs 未知的用电曲线            */
/* ------------------------------------------------------------------ */

const SHIFT_ROWS = [
  { label: '早班', load: 0.9 },
  { label: '中班', load: 0.68 },
  { label: '晚班', load: 0.85 },
] as const;

const Shot04Factory: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const blurId = useStableId('a6blur');
  const local = t - SHOT.s04c;
  const hold = clampRange(local * 1.2, 0, H3_MAX);
  const push = 1 + 0.05 * invLerp(0, 4.5, local);
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));
  const kLeft = OUT(invLerp(0.4, 1.0, local));
  const kRight = OUT(invLerp(1.3, 1.9, local));
  const wobble = local * 0.35;
  const unknown = curvePath((u) => spotPrice(u, wobble), 524, 884, 1140, 380, 1, 72);
  const qOpacity = 0.34 + 0.1 * Math.sin(local * 2.4);

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 48%' }}>
        <Video asset={media.s11Factory} holdAt={hold} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, background: SCRIM_DARK }} />
      <div style={{ ...FULL, background: 'rgba(11,13,16,0.42)' }} />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <filter id={blurId} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
        </defs>
        {/* 左：产线功率 / 班次 */}
        <g opacity={kLeft}>
          <rect x={VX0} y={620} width={398} height={560} fill="rgba(11,13,16,0.74)" stroke={D.line} strokeWidth={2} />
          <text x={96} y={672} fill={D.ink} fontFamily={fonts.cnSub} fontSize={28}>
            产线功率 · 班次
          </text>
          <text x={446} y={672} textAnchor="end" fill={D.gold} fontFamily={fonts.cnSub} fontSize={26}>
            √ 熟悉
          </text>
          {SHIFT_ROWS.map((row, i) => {
            const y = 740 + i * 140;
            return (
              <g key={row.label}>
                <text x={96} y={y + 34} fill={D.ink} fontFamily={fonts.cnSub} fontSize={30}>
                  {row.label}
                </text>
                <rect x={200} y={y} width={220} height={40} fill={D.surface1} stroke={D.line} strokeWidth={1.5} />
                <rect x={200} y={y} width={220 * row.load * kLeft} height={40} fill={D.ink} />
                <text x={446} y={y + 32} textAnchor="end" fill={D.gold} fontFamily={fonts.cnSub} fontSize={28}>
                  √
                </text>
              </g>
            );
          })}
        </g>
        {/* 右：未知的用电曲线 */}
        <g opacity={kRight}>
          <rect x={500} y={620} width={408} height={560} fill="rgba(11,13,16,0.74)" stroke={D.line} strokeWidth={2} />
          <text x={524} y={672} fill={D.ink2} fontFamily={fonts.cnSub} fontSize={28}>
            自家用电曲线
          </text>
          <text x={884} y={672} textAnchor="end" fill={D.accent} fontFamily={fonts.cnSub} fontSize={26}>
            未知
          </text>
          <path d={unknown} fill="none" stroke={D.ink2} strokeWidth={8} strokeOpacity={0.6} filter={`url(#${blurId})`} />
          <text
            x={704}
            y={1010}
            textAnchor="middle"
            fill={D.ink}
            fontFamily={fonts.dinBlack}
            fontSize={260}
            opacity={qOpacity}
            filter={`url(#${blurId})`}
          >
            ?
          </text>
        </g>
      </svg>
      <ShotTitle
        text="工厂"
        sub="熟悉产线功率和班次 · 未必清楚用电曲线"
        p={kTitle}
        ps={kSub}
        mode="dark"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-04d 43.00–46.85 三股约束涌向统一调度模型窄口 · 卡堵闪红               */
/* ------------------------------------------------------------------ */

const JAM_T = 2.6;
const STRANDS = [
  { p0: { x: 182, y: 486 }, c1: { x: 182, y: 700 }, c2: { x: 470, y: 700 }, p3: { x: 505, y: 900 }, color: D.cyan },
  { p0: { x: 504, y: 486 }, c1: { x: 504, y: 640 }, c2: { x: 505, y: 760 }, p3: { x: 505, y: 900 }, color: D.gold },
  { p0: { x: 798, y: 486 }, c1: { x: 798, y: 700 }, c2: { x: 540, y: 700 }, p3: { x: 505, y: 900 }, color: D.accent },
] as const;
const SOURCE_BOXES = [
  { x: 72, label: '水电约束', color: D.cyan },
  { x: 394, label: '储能寿命', color: D.gold },
  { x: 688, label: '工厂订单', color: D.accent },
] as const;

const Shot04Funnel: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - SHOT.s04d;
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));
  const kFunnel = OUT(invLerp(0.1, 0.8, local));
  const jamK = invLerp(JAM_T, JAM_T + 0.12, local);
  const pulse = local >= JAM_T ? 0.5 + 0.5 * Math.sin((local - JAM_T) * 9) : 0;
  const flash = jamK * (0.35 + 0.65 * pulse);
  const travel = Math.min(local, JAM_T) * 0.42;
  const spread = lerp(1, 0.22, OUT(invLerp(JAM_T, JAM_T + 0.5, local)));
  const flow = (Math.min(local, JAM_T) * 160) % 60;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: D.bg }} />
      <PaperGrainOverlay mode="dark" />
      <div
        style={{
          ...FULL,
          background: 'radial-gradient(circle at 47% 48%, rgba(224,106,71,0.5) 0%, rgba(224,106,71,0) 46%)',
          opacity: flash * 0.5,
        }}
      />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {SOURCE_BOXES.map((box, i) => (
          <g key={box.label} opacity={OUT(invLerp(0.1 + i * 0.12, 0.6 + i * 0.12, local))}>
            <rect x={box.x} y={430} width={220} height={56} fill={D.surface1} stroke={box.color} strokeWidth={2} />
            <text x={box.x + 110} y={468} textAnchor="middle" fill={box.color} fontFamily={fonts.cnSub} fontSize={28}>
              {box.label}
            </text>
          </g>
        ))}
        {/* 漏斗 */}
        <g opacity={kFunnel} fill="none" stroke={D.ink2} strokeWidth={2}>
          <path d="M72,540 H908" stroke={D.ink3} strokeDasharray="10 10" />
          <path d="M72,540 L470,900 V990" />
          <path d="M908,540 L540,900 V990" />
        </g>
        {STRANDS.map((s, i) => (
          <g key={i}>
            <path d={bezD(s.p0, s.c1, s.c2, s.p3)} fill="none" stroke={s.color} strokeWidth={4} strokeOpacity={0.45} />
            <path
              d={bezD(s.p0, s.c1, s.c2, s.p3)}
              fill="none"
              stroke={s.color}
              strokeWidth={4}
              strokeDasharray="18 42"
              strokeDashoffset={-flow}
            />
            {Array.from({ length: 6 }, (_, j) => {
              const raw = (travel + j / 6) % 1;
              const u = 1 - (1 - raw) * spread;
              const p = bezPt(s.p0, s.c1, s.c2, s.p3, u);
              return <circle key={j} cx={p.x} cy={p.y} r={8} fill={s.color} />;
            })}
          </g>
        ))}
        <rect x={470} y={900} width={70} height={90} fill={D.accent} opacity={flash} />
        <text
          x={505}
          y={962}
          textAnchor="middle"
          fill={D.ink}
          fontFamily={fonts.cnSub}
          fontSize={44}
          opacity={jamK}
        >
          ×
        </text>
        <text x={560} y={956} fill={D.accent} fontFamily={fonts.cnSub} fontSize={30} opacity={jamK}>
          卡堵
        </text>
        <rect
          x={340}
          y={990}
          width={300}
          height={120}
          fill={D.surface1}
          stroke={mixHex(D.ink2, D.accent, jamK)}
          strokeWidth={2}
          opacity={kFunnel}
        />
        <text x={490} y={1062} textAnchor="middle" fill={D.ink} fontFamily={fonts.cnSub} fontSize={34} opacity={kFunnel}>
          统一调度模型
        </text>
      </svg>
      <ShotTitle text="统一调度模型" sub="千差万别 · 很难塞进去" p={kTitle} ps={kSub} mode="dark" fonts={fonts} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-05 46.85–54.55 极性反转暖白纸：边界契约黑盒                          */
/* ------------------------------------------------------------------ */

const BOX = { x0: VX0, x1: VX1, y0: 430, y1: 980 };
const GLYPH_CX = [240, 490, 740];
const GLYPH_LABELS = ['工厂班次', '水库水位', '电池循环'];
const DELIVERY_BASE = 1300;
const DELIVERY_H = 200;

const Shot05Contract: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - SHOT.s05;
  const kTitle = OUT(invLerp(0.2, 0.75, local));
  const kSub = OUT(invLerp(0.45, 1.0, local));
  const kBox = OUT(invLerp(0.15, 0.9, local));
  const kLink = OUT(invLerp(0.7, 1.3, local));
  const kCurve = OUT(invLerp(1.0, 2.4, local));
  const cursorU = INOUT(invLerp(2.4, 4.4, local));
  const cursorX = lerp(VX0, VX1, cursorU);
  const cursorY = DELIVERY_BASE - normGridCurve(cursorU) * DELIVERY_H;
  const kCheck = OUT(invLerp(4.5, 5.0, local));
  const boost = 60 * INOUT(invLerp(4.3, 6.2, local));
  const angles = [16 * local + boost, -(14 * local + boost * 0.8), 20 * local + boost * 1.2];
  const line = curvePath(normGridCurve, VX0, VX1, DELIVERY_BASE, DELIVERY_H, kCurve, 96);
  const area = areaPath(normGridCurve, VX0, VX1, DELIVERY_BASE, DELIVERY_H, kCurve, 96);

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: L.bg }} />
      <PaperGrainOverlay mode="light" />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {/* 契约方盒 */}
        <g opacity={kBox}>
          <rect
            x={BOX.x0}
            y={BOX.y0}
            width={BOX.x1 - BOX.x0}
            height={BOX.y1 - BOX.y0}
            fill="rgba(31,109,103,0.06)"
            stroke={L.ink}
            strokeWidth={2}
          />
          <rect
            x={BOX.x0 + 12}
            y={BOX.y0 + 12}
            width={BOX.x1 - BOX.x0 - 24}
            height={BOX.y1 - BOX.y0 - 24}
            fill="none"
            stroke={L.line}
            strokeWidth={1}
          />
          <text x={100} y={488} fill={L.ink} fontFamily={fonts.cnSub} fontSize={30}>
            内部 · 各家自己决定
          </text>
          <text x={880} y={488} textAnchor="end" fill={L.accent} fontFamily={fonts.cnSub} fontSize={26}>
            自由安排
          </text>
        </g>
        {GLYPH_CX.map((cx, i) => (
          <g key={cx} opacity={kBox}>
            <circle cx={cx} cy={700} r={98} fill="none" stroke={L.line} strokeWidth={2} strokeDasharray="8 10" />
            <g transform={`translate(${cx} 700) rotate(${angles[i].toFixed(2)})`}>
              {i === 0 && (
                <g fill={L.ink2}>
                  <rect x={-52} y={-42} width={104} height={20} />
                  <rect x={-52} y={-10} width={70} height={20} />
                  <rect x={-52} y={22} width={90} height={20} />
                </g>
              )}
              {i === 1 && (
                <g fill="none" stroke={L.ink2} strokeWidth={5}>
                  <rect x={-48} y={-44} width={96} height={88} />
                  <path d="M-48,6 q12,-12 24,0 t24,0 t24,0 t24,0" />
                  <path d="M-48,26 h96" />
                </g>
              )}
              {i === 2 && (
                <g fill="none" stroke={L.ink2} strokeWidth={6}>
                  <path d={arcD(0, 0, 46, 20, 300)} />
                  <polygon points="16,-52 34,-38 12,-30" fill={L.ink2} stroke="none" />
                </g>
              )}
            </g>
            <text x={cx} y={884} textAnchor="middle" fill={L.ink2} fontFamily={fonts.cnReg} fontSize={28}>
              {GLYPH_LABELS[i]}
            </text>
          </g>
        ))}

        {/* 只考核对外交付曲线 */}
        <path
          d="M490,980 V1084 M478,1068 L490,1084 L502,1068"
          fill="none"
          stroke={L.accent}
          strokeWidth={3}
          opacity={kLink}
        />
        <text x={VX0} y={1076} fill={L.ink} fontFamily={fonts.cnSub} fontSize={30} opacity={kLink}>
          对外交付曲线
        </text>
        <text x={VX1} y={1076} textAnchor="end" fill={L.accent} fontFamily={fonts.cnSub} fontSize={28} opacity={kLink}>
          只考核这一条
        </text>
        <line x1={VX0} y1={DELIVERY_BASE} x2={VX1} y2={DELIVERY_BASE} stroke={L.ink3} strokeWidth={2} opacity={kCurve} />
        <path d={area} fill={L.accent} fillOpacity={0.14} />
        <path d={line} fill="none" stroke={L.accent} strokeWidth={4} />
        <line x1={cursorX} y1={1090} x2={cursorX} y2={DELIVERY_BASE} stroke={L.accent} strokeWidth={2} />
        <circle cx={cursorX} cy={cursorY} r={10} fill={L.accent} />
        <g opacity={kCheck}>
          <rect x={250} y={1318} width={480} height={76} fill="rgba(31,109,103,0.10)" stroke={L.accent} strokeWidth={2} />
          <text x={490} y={1370} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnSub} fontSize={34}>
            √ 对外交付 · 核验通过
          </text>
        </g>
      </svg>
      <ShotTitle
        text="调节责任制"
        sub="只考核对外交付曲线 · 内部各家自己决定"
        p={kTitle}
        ps={kSub}
        mode="light"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-06 54.55–65.45 暖白纸：聚合商 / 虚拟电厂上门扫描与错峰                 */
/* ------------------------------------------------------------------ */

const SCAN_WIN = { x0: VX0, x1: VX1, y0: 420, y1: 900 };
const LOAD_BASE = 1340;
const LOAD_H = 240;
const SHIFT_BLOCKS = [
  { label: '热处理', sx: 660, dx: 350 },
  { label: '空压', sx: 744, dx: 434 },
  { label: '冷库', sx: 828, dx: 518 },
] as const;
const BLOCK_W = 76;
const BLOCK_H = 110;
const BLOCK_Y = 1150;

const factoryLoad = (u: number, peak: number): number => {
  const morning = 0.22 * Math.exp(-Math.pow((u - 0.3) / 0.14, 2));
  const evening = peak * 0.62 * Math.exp(-Math.pow((u - 0.8) / 0.12, 2));
  return clampRange(0.28 + morning + evening, 0.05, 1);
};

const Shot06Scan: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const sharpClipId = useStableId('a6sharp');
  const blurClipId = useStableId('a6soft');
  const blurFilterId = useStableId('a6scanBlur');
  const local = t - SHOT.s06;
  const hold = clampRange(local * 0.5, 0, H3_MAX);
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));
  const kWin = OUT(invLerp(0.1, 0.7, local));
  const scanK = INOUT(invLerp(1.0, 5.2, local));
  const beamX = lerp(SCAN_WIN.x0, SCAN_WIN.x1, scanK);
  const beamOn = local >= 1.0 && local <= 5.2;
  const kId = OUT(invLerp(6.6, 7.2, local));
  const kArc = OUT(invLerp(7.4, 8.6, local));
  const kMove = INOUT(invLerp(8.2, 9.8, local));
  const peak = lerp(1, 0.58, INOUT(invLerp(9.4, 10.6, local)));
  const fn = (u: number): number => factoryLoad(u, peak);
  const sharpLine = curvePath(fn, VX0, VX1, LOAD_BASE, LOAD_H, 1, 96);
  const sharpArea = areaPath(fn, VX0, VX1, LOAD_BASE, LOAD_H, 1, 96);
  const dash = (local * 160) % 120;
  const cursorU = clamp01(((local - 5.2) * 0.22) % 1);
  const cursorX = VX0 + cursorU * VW;
  const cursorY = LOAD_BASE - fn(cursorU) * LOAD_H;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: L.bg }} />
      <PaperGrainOverlay mode="light" />
      {/* 工厂实景视窗 */}
      <div
        style={{
          position: 'absolute',
          left: SCAN_WIN.x0,
          top: SCAN_WIN.y0,
          width: SCAN_WIN.x1 - SCAN_WIN.x0,
          height: SCAN_WIN.y1 - SCAN_WIN.y0,
          overflow: 'hidden',
          opacity: kWin,
          background: D.bg,
        }}
      >
        <Video
          asset={media.s11Factory}
          holdAt={hold}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(11,13,16,.46) 0%, rgba(11,13,16,.14) 46%, rgba(11,13,16,.42) 100%)',
          }}
        />
        <svg viewBox={`0 0 ${VW} 480`} style={{ position: 'absolute', inset: 0, width: VW, height: 480 }}>
          <g stroke={L.accent} strokeWidth={1} opacity={0.3 * scanK}>
            {Array.from({ length: 9 }, (_, i) => (
              <line key={`v${i}`} x1={(i + 1) * 83.6} y1={0} x2={(i + 1) * 83.6} y2={480} />
            ))}
            {Array.from({ length: 5 }, (_, i) => (
              <line key={`h${i}`} x1={0} y1={(i + 1) * 80} x2={VW} y2={(i + 1) * 80} />
            ))}
          </g>
        </svg>
        {beamOn && (
          <>
            <div
              style={{
                position: 'absolute',
                left: beamX - SCAN_WIN.x0 - 76,
                top: 0,
                width: 76,
                height: 480,
                background: 'linear-gradient(90deg, rgba(88,196,220,0) 0%, rgba(88,196,220,0.42) 100%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: beamX - SCAN_WIN.x0 - 2,
                top: 0,
                width: 4,
                height: 480,
                background: '#8FE3F2',
              }}
            />
          </>
        )}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={sharpClipId}>
            <rect x={VX0} y={1060} width={Math.max(0, beamX - VX0)} height={320} />
          </clipPath>
          <clipPath id={blurClipId}>
            <rect x={beamX} y={1060} width={Math.max(0, VX1 - beamX)} height={320} />
          </clipPath>
          <filter id={blurFilterId} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <rect x={SCAN_WIN.x0} y={SCAN_WIN.y0} width={VW} height={480} fill="none" stroke={L.ink} strokeWidth={3} opacity={kWin} />
        <line x1={VX0} y1={LOAD_BASE} x2={VX1} y2={LOAD_BASE} stroke={L.ink3} strokeWidth={2} />
        {/* 已测绘：精确曲线 */}
        <g clipPath={`url(#${sharpClipId})`}>
          <path d={sharpArea} fill={L.accent} fillOpacity={0.14} />
          <path d={sharpLine} fill="none" stroke={L.accent} strokeWidth={4} />
          <path
            d={sharpLine}
            fill="none"
            stroke={L.bg}
            strokeWidth={4}
            strokeDasharray="30 90"
            strokeDashoffset={-dash}
            strokeOpacity={0.7}
          />
        </g>
        {/* 未测绘：模糊曲线 */}
        <g clipPath={`url(#${blurClipId})`}>
          <path d={sharpLine} fill="none" stroke={L.ink3} strokeWidth={8} strokeOpacity={0.6} filter={`url(#${blurFilterId})`} />
        </g>
        {local > 5.2 && <circle cx={cursorX} cy={cursorY} r={9} fill={L.ink} />}
        {/* 时段标注 */}
        <text x={742} y={1090} textAnchor="middle" fill={L.ink2} fontFamily={fonts.cnSub} fontSize={26} opacity={kId}>
          晚高峰
        </text>
        <text x={390} y={1090} textAnchor="middle" fill={L.ink2} fontFamily={fonts.cnSub} fontSize={26} opacity={kId}>
          午间低谷
        </text>
        {/* 可错峰工序块 */}
        {SHIFT_BLOCKS.map((b) => {
          const sx = b.sx + BLOCK_W / 2;
          const dx = b.dx + BLOCK_W / 2;
          const c1: Pt = { x: (sx + dx) / 2, y: 1010 };
          const p0: Pt = { x: sx, y: BLOCK_Y };
          const p3: Pt = { x: dx, y: BLOCK_Y };
          const pos = quadPt(p0, c1, p3, kMove);
          const arcLen = 760;
          const headDeg = (Math.atan2(p3.y - c1.y, p3.x - c1.x) * 180) / Math.PI;
          return (
            <g key={b.label}>
              <path
                d={`M${p0.x},${p0.y} Q${c1.x},${c1.y} ${p3.x},${p3.y}`}
                fill="none"
                stroke={L.accent}
                strokeWidth={3}
                strokeDasharray={`${arcLen * kArc} ${arcLen}`}
              />
              {kArc > 0.05 && (
                <polygon
                  points="0,0 -22,-10 -22,10"
                  fill={L.accent}
                  transform={`translate(${p3.x.toFixed(1)} ${p3.y.toFixed(1)}) rotate(${headDeg.toFixed(1)})`}
                />
              )}
              <g transform={`translate(${(pos.x - BLOCK_W / 2).toFixed(1)} ${pos.y.toFixed(1)})`}>
                <rect
                  width={BLOCK_W}
                  height={BLOCK_H}
                  fill={kId > 0.5 ? L.accent : L.ink2}
                  fillOpacity={kId > 0.5 ? 0.92 : 0.5}
                  stroke={L.ink}
                  strokeWidth={2}
                />
                <text
                  x={BLOCK_W / 2}
                  y={BLOCK_H / 2 + 8}
                  textAnchor="middle"
                  fill={L.bg}
                  fontFamily={fonts.cnSub}
                  fontSize={22}
                  opacity={kId}
                >
                  {b.label}
                </text>
              </g>
            </g>
          );
        })}
        <text x={VX0} y={1378} fill={L.ink3} fontFamily={fonts.cnSub} fontSize={24}>
          凌晨
        </text>
        <text x={VX1} y={1378} textAnchor="end" fill={L.ink3} fontFamily={fonts.cnSub} fontSize={24}>
          夜间
        </text>
      </svg>
      <ShotTitle
        text="聚合商 · 虚拟电厂"
        sub="上门摸清用电曲线 · 找出能错开的设备和工序"
        p={kTitle}
        ps={kSub}
        mode="light"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-07a 65.45–70.80 输电走廊阻塞：以时间换空间                            */
/* ------------------------------------------------------------------ */

const AXIS_X0 = 180;
const AXIS_W = 700;
const PEAK_COLS = [660, 706, 752];
const SHIFT_TARGETS = [0.1, 0.26, 0.4, 0.56, 0.7, 0.9];
const BLOCK_ORDER = [0, 3, 1, 4, 2, 5];

const Shot07Congestion: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - SHOT.s07;
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));
  const kRuler = OUT(invLerp(1.0, 1.9, local));
  const coolK = SNAP(invLerp(4.2, 4.8, local));
  const lineColor = mixHex(D.accent, GREEN, coolK);
  const priceK = 0.3 + 0.55 * smoothstep(invLerp(1.9, 4.2, local));
  const priceY = 1180 - 400 * priceK * kRuler;
  const flow = (local * 200) % 140;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: D.bg }} />
      <PaperGrainOverlay mode="dark" />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {/* 输电走廊 */}
        {[170, 810].map((x) => (
          <g key={x} fill="none" stroke={D.ink2} strokeWidth={3}>
            <path d={`M${x - 26},700 L${x - 8},500 L${x + 8},500 L${x + 26},700`} />
            <path d={`M${x - 34},520 h68 M${x - 28},560 h56 M${x - 22},600 h44`} />
          </g>
        ))}
        {[520, 560, 600].map((y, i) => (
          <g key={y}>
            <path d={`M204,${y} Q490,${y + 44} 776,${y}`} fill="none" stroke={lineColor} strokeWidth={14} strokeOpacity={0.22} />
            <path d={`M204,${y} Q490,${y + 44} 776,${y}`} fill="none" stroke={lineColor} strokeWidth={4} />
            {i === 1 && (
              <path
                d={`M204,${y} Q490,${y + 44} 776,${y}`}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={4}
                strokeDasharray="26 114"
                strokeDashoffset={-flow}
                strokeOpacity={0.8}
              />
            )}
          </g>
        ))}
        <text
          x={490}
          y={452}
          textAnchor="middle"
          fill={D.accent}
          fontFamily={fonts.cnSub}
          fontSize={30}
          opacity={1 - invLerp(0, 0.4, coolK)}
        >
          高峰阻塞 · 过载
        </text>
        <text
          x={490}
          y={452}
          textAnchor="middle"
          fill={GREEN}
          fontFamily={fonts.cnSub}
          fontSize={30}
          opacity={invLerp(0.6, 1, coolK)}
        >
          跨时段错峰 · 畅通
        </text>

        {/* 调量价格标尺 */}
        <text x={96} y={748} fill={D.ink2} fontFamily={fonts.cnSub} fontSize={26} opacity={kRuler}>
          调量价格
        </text>
        <line x1={110} y1={1180} x2={110} y2={1180 - 400 * kRuler} stroke={D.ink} strokeWidth={3} />
        {Array.from({ length: 11 }, (_, i) => {
          const y = 1180 - i * 40;
          if (y < 1180 - 400 * kRuler) return null;
          return <line key={i} x1={110} y1={y} x2={i % 5 === 0 ? 136 : 124} y2={y} stroke={D.ink} strokeWidth={2} />;
        })}
        <polygon points={`112,${priceY.toFixed(1)} 138,${(priceY - 12).toFixed(1)} 138,${(priceY + 12).toFixed(1)}`} fill={D.gold} />

        {/* 时间轴 */}
        <line x1={AXIS_X0} y1={1180} x2={AXIS_X0 + AXIS_W} y2={1180} stroke={D.ink3} strokeWidth={2} />
        {[0, 0.25, 0.5, 0.75, 1].map((u) => {
          const x = AXIS_X0 + u * AXIS_W;
          return (
            <g key={u}>
              <line x1={x} y1={1180} x2={x} y2={1196} stroke={D.ink3} strokeWidth={2} />
              <text
                x={x}
                y={1228}
                textAnchor={u === 0 ? 'start' : u === 1 ? 'end' : 'middle'}
                fill={D.ink3}
                fontFamily={fonts.dinMed}
                fontSize={24}
                style={STEADY_NUM_STYLE}
              >
                {`${String(u * 24).padStart(2, '0')}:00`}
              </text>
            </g>
          );
        })}
        {/* 高峰能量块平移错开 */}
        {SHIFT_TARGETS.map((u, i) => {
          const col = BLOCK_ORDER[i] % 3;
          const row = Math.floor(BLOCK_ORDER[i] / 3);
          const fromX = PEAK_COLS[col];
          const toX = AXIS_X0 + u * AXIS_W - 20;
          const k = INOUT(invLerp(2.4 + i * 0.08, 3.9 + i * 0.08, local));
          const x = lerp(fromX, toX, k);
          const y = 1100 + row * 42;
          return (
            <rect
              key={i}
              x={x}
              y={y}
              width={40}
              height={36}
              fill={mixHex(D.gold, GREEN, coolK * 0.5)}
              opacity={0.92}
            />
          );
        })}
      </svg>
      <ShotTitle
        text="输电线路阻塞"
        sub="以时间换空间 · 调量价格引导跨时段错峰"
        p={kTitle}
        ps={kSub}
        mode="dark"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-07b 70.80–74.95 年度 → 月度 → 日前 三层时间环咬合                    */
/* ------------------------------------------------------------------ */

const RING_C = { x: 490, y: 900 };
const RINGS = [
  { r: 330, w: 10, color: D.gold, ticks: 24, start: 0.2, label: '年度' },
  { r: 240, w: 8, color: D.cyan, ticks: 12, start: 1.0, label: '月度' },
  { r: 150, w: 6, color: D.ink, ticks: 8, start: 1.8, label: '日前' },
] as const;
const LOCK_T = 2.9;

const Shot07Rings: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - SHOT.s07b;
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));
  const lockK = MECH(invLerp(2.5, LOCK_T + 0.2, local));
  const spin = local < LOCK_T ? local - (local * local) / (2 * LOCK_T) : LOCK_T / 2;
  const pulseR = 150 + ((Math.max(0, local - LOCK_T) * 110) % 190);
  const pulseO = local >= LOCK_T ? 0.28 * (1 - ((Math.max(0, local - LOCK_T) * 110) % 190) / 190) : 0;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: D.bg }} />
      <PaperGrainOverlay mode="dark" />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {local >= LOCK_T && (
          <circle cx={RING_C.x} cy={RING_C.y} r={pulseR} fill="none" stroke={D.gold} strokeWidth={3} opacity={pulseO} />
        )}
        {RINGS.map((ring, i) => {
          const k = OUT(invLerp(ring.start, ring.start + 0.7, local));
          const dir = i % 2 === 0 ? 1 : -1;
          const angle = dir * 46 * spin;
          return (
            <g key={ring.label}>
              <circle cx={RING_C.x} cy={RING_C.y} r={ring.r} fill="none" stroke={D.line} strokeWidth={ring.w} />
              <path d={arcD(RING_C.x, RING_C.y, ring.r, 0, 360 * k)} fill="none" stroke={ring.color} strokeWidth={ring.w} />
              <g transform={`rotate(${angle.toFixed(2)} ${RING_C.x} ${RING_C.y})`}>
                {Array.from({ length: ring.ticks }, (_, j) => {
                  const deg = (j / ring.ticks) * 360;
                  const [x0, y0] = polarPt(RING_C.x, RING_C.y, ring.r + 14, deg);
                  const [x1, y1] = polarPt(RING_C.x, RING_C.y, ring.r + 26, deg);
                  return <line key={j} x1={x0} y1={y0} x2={x1} y2={y1} stroke={ring.color} strokeWidth={3} opacity={k} />;
                })}
              </g>
            </g>
          );
        })}
        {/* 逐级衔接咬合点 */}
        <circle cx={RING_C.x + 195} cy={RING_C.y} r={8} fill={D.gold} opacity={lockK} />
        <circle cx={RING_C.x + 285} cy={RING_C.y} r={8} fill={D.cyan} opacity={lockK} />
        {/* 环标签（带底板，压住刻度线） */}
        {RINGS.map((ring) => {
          const y = RING_C.y - ring.r - 24;
          const k = OUT(invLerp(ring.start + 0.2, ring.start + 0.8, local));
          return (
            <g key={`${ring.label}-label`} opacity={k}>
              <rect x={RING_C.x - 62} y={y - 36} width={124} height={46} fill={D.bg} />
              <text x={RING_C.x} y={y} textAnchor="middle" fill={ring.color} fontFamily={fonts.cnSub} fontSize={34}>
                {ring.label}
              </text>
            </g>
          );
        })}
        <text x={RING_C.x} y={RING_C.y + 12} textAnchor="middle" fill={D.ink2} fontFamily={fonts.cnSub} fontSize={30}>
          逐级衔接
        </text>
      </svg>
      <ShotTitle text="多周期逐级衔接" sub="年度 → 月度 → 日前" p={kTitle} ps={kSub} mode="dark" fonts={fonts} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 6-08 74.95–78.865 全屏 H3 调度中心 + N-1 安全校核底线                   */
/* ------------------------------------------------------------------ */

const SHIELD_C = { x: 490, y: 760 };
const SHIELD_PATH = 'M490,640 L590,676 V770 Q590,850 490,900 Q390,850 390,770 V676 Z';
const CHECK_PATH = 'M440,770 L478,808 L546,730';

const Shot08Safety: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const local = t - SHOT.s08;
  const hold = clampRange(local, 0, H3_MAX);
  const push = 1 + 0.05 * invLerp(0, 3.915, local);
  const kTitle = OUT(invLerp(0.05, 0.55, local));
  const kSub = OUT(invLerp(0.3, 0.85, local));
  const kRing = OUT(invLerp(0.4, 1.4, local));
  const kInner = OUT(invLerp(0.8, 1.6, local));
  const kShield = OUT(invLerp(1.2, 1.9, local));
  const kCheck = OUT(invLerp(1.9, 2.3, local));
  const kPass = OUT(invLerp(2.3, 2.7, local));
  const kBase = OUT(invLerp(0.2, 1.0, local));
  const markerX = lerp(VX0, VX1, invLerp(1.0, 3.9, local));
  const kTag = OUT(invLerp(2.5, 3.0, local));
  const fadeOut = 0.34 * invLerp(3.5, 3.915, local);
  const shieldLen = 760;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 42%' }}>
        <Video asset={media.s02Dispatch} holdAt={hold} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, background: SCRIM_DARK }} />
      <div style={{ ...FULL, background: 'rgba(11,13,16,0.30)' }} />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {/* 盾环 */}
        <path d={arcD(SHIELD_C.x, SHIELD_C.y, 180, 0, 360 * kRing)} fill="none" stroke={D.gold} strokeWidth={8} />
        <path d={arcD(SHIELD_C.x, SHIELD_C.y, 152, 180, 360 * kInner)} fill="none" stroke={D.cyan} strokeWidth={3} />
        <path
          d={SHIELD_PATH}
          fill="rgba(88,196,220,0.12)"
          stroke={D.cyan}
          strokeWidth={4}
          strokeDasharray={`${shieldLen * kShield} ${shieldLen}`}
        />
        <path
          d={CHECK_PATH}
          fill="none"
          stroke={GREEN}
          strokeWidth={12}
          strokeLinecap="square"
          strokeDasharray={`${170 * kCheck} ${170}`}
        />
        <text x={SHIELD_C.x} y={990} textAnchor="middle" fill={D.cyan} fontFamily={fonts.cnSub} fontSize={30} opacity={kPass}>
          校验通过
        </text>
        {/* 安全基线 */}
        <line
          x1={VX0}
          y1={1180}
          x2={VX1}
          y2={1180}
          stroke={D.gold}
          strokeWidth={4}
          strokeDasharray={`${VW * kBase} ${VW}`}
        />
        {Array.from({ length: 17 }, (_, i) => {
          const x = VX0 + i * 52.25;
          if (x > VX0 + VW * kBase) return null;
          return <line key={i} x1={x} y1={1180} x2={x} y2={i % 4 === 0 ? 1204 : 1194} stroke={D.gold} strokeWidth={2} />;
        })}
        <line x1={markerX} y1={1140} x2={markerX} y2={1180} stroke={GREEN} strokeWidth={3} />
        <polygon points={`${markerX.toFixed(1)},1180 ${(markerX - 12).toFixed(1)},1156 ${(markerX + 12).toFixed(1)},1156`} fill={GREEN} />
        <g opacity={kTag}>
          <rect x={250} y={1262} width={480} height={86} fill="rgba(88,196,220,0.14)" stroke={D.cyan} strokeWidth={2} />
          <text x={490} y={1320} textAnchor="middle" fill={D.cyan} fontFamily={fonts.cnSub} fontSize={40}>
            √ 守住安全底线
          </text>
        </g>
      </svg>
      <div style={{ ...FULL, background: '#05070A', opacity: fadeOut }} />
      <ShotTitle
        text="N-1 安全校核"
        sub="执行之前 · 调度照旧守住安全底线"
        p={kTitle}
        ps={kSub}
        mode="dark"
        fonts={fonts}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export const Act06Scene: React.FC<Act06SceneProps> = ({ t, fonts, media, captionT, captions }) => {
  const tt = clampRange(t, 0, SHOT.end);

  // 78° 正交斜缝：暗曜石 → 暖白纸
  const wipeP = invLerp(SHOT.s05, SHOT.s05 + 0.3, tt);
  const wipeE = 1 - Math.pow(1 - clamp01(wipeP), 3);
  const seamTop = (178 * wipeE * W) / 100;
  const seamBot = ((-37.8 + 178 * wipeE) * W) / 100;

  const inS01 = tt < SHOT.s02;
  const inS02 = tt >= SHOT.s02 && tt < SHOT.s03;
  const inS03a = tt >= SHOT.s03 && tt < SHOT.s03b;
  const inS03b = tt >= SHOT.s03b && tt < SHOT.s03c;
  const inS03c = tt >= SHOT.s03c && tt < SHOT.s04;
  const inS04a = tt >= SHOT.s04 && tt < SHOT.s04b;
  const inS04b = tt >= SHOT.s04b && tt < SHOT.s04c;
  const inS04c = tt >= SHOT.s04c && tt < SHOT.s04d;
  const inS04d = tt >= SHOT.s04d && tt < SHOT.s05 + 0.3;
  const inS05 = tt >= SHOT.s05 && tt < SHOT.s06;
  const inS06 = tt >= SHOT.s06 && tt < SHOT.s07;
  const inS07a = tt >= SHOT.s07 && tt < SHOT.s07b;
  const inS07b = tt >= SHOT.s07b && tt < SHOT.s08;
  const inS08 = tt >= SHOT.s08;

  // 字幕极性严格跟随当前镜头的背景世界
  const isLightWorld =
    tt < SHOT.s02 ||
    (tt >= SHOT.s03 && tt < SHOT.s03b) ||
    (tt >= SHOT.s05 + 0.14 && tt < SHOT.s07);

  return (
    <div style={{ position: 'absolute', inset: 0, width: W, height: H, overflow: 'hidden', background: D.bg }}>
      {inS01 && <Shot01Index t={tt} fonts={fonts} media={media} />}
      {inS02 && <Shot02Thermal t={tt} fonts={fonts} media={media} />}
      {inS03a && <Shot03Fixed t={tt} fonts={fonts} media={media} />}
      {inS03b && <Shot03Volatility t={tt} fonts={fonts} media={media} />}
      {inS03c && <Shot03Channel t={tt} fonts={fonts} media={media} />}
      {inS04a && <Shot04Hydro t={tt} fonts={fonts} media={media} />}
      {inS04b && <Shot04Cycle t={tt} fonts={fonts} media={media} />}
      {inS04c && <Shot04Factory t={tt} fonts={fonts} media={media} />}
      {inS04d && <Shot04Funnel t={tt} fonts={fonts} media={media} />}
      {inS05 && (
        <div style={{ position: 'absolute', inset: 0, clipPath: wipeP >= 1 ? undefined : polarityWipeClip(wipeP) }}>
          <Shot05Contract t={tt} fonts={fonts} media={media} />
        </div>
      )}
      {wipeP > 0 && wipeP < 1 && (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, zIndex: 40 }}>
          <line x1={seamTop} y1={0} x2={seamBot} y2={H} stroke={L.ink} strokeWidth={4} />
        </svg>
      )}
      {inS06 && <Shot06Scan t={tt} fonts={fonts} media={media} />}
      {inS07a && <Shot07Congestion t={tt} fonts={fonts} media={media} />}
      {inS07b && <Shot07Rings t={tt} fonts={fonts} media={media} />}
      {inS08 && <Shot08Safety t={tt} fonts={fonts} media={media} />}

      <CaptionStrip
        t={captionT ?? t}
        cues={captions ?? V8_ACT6_CAPTIONS}
        mode={isLightWorld ? 'light' : 'dark'}
        fonts={fonts}
      />
    </div>
  );
};

export default Act06Scene;

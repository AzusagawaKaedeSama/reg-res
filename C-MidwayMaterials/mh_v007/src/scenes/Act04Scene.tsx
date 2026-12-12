// Act 4 — 78° Polarity Flip -> 承包责任制 -> 调节责任制 -> 标准曲线 -> 份额等比缩放/互换/堆叠
//          -> 全屏 3D S06 v003 集装箱矩阵墙「电力互替品」-> 替量/调量 ∑R=0 -> 上海交大内生安全尾声
// Local time: 0.000..70.029s (ACT4_S 1.00x) + 70.029..74.250s (SJTU Cinema Outro)
import React from 'react';
import { Image, Video } from '@motionharness/sdk';
import { W, H, WORLD, FontPack, MediaPack, STEADY_NUM_STYLE } from '../lib/tokens';
import {
  clamp01,
  lerp,
  invLerp,
  smoothstep,
  OUT,
  INOUT,
  SNAP,
  MECH,
  EDITORIAL,
  polarityWipeClip,
  normGridCurve,
  userCurve,
  curvePath,
  areaPath,
} from '../lib/motion';
import { ACT4_CAPTIONS, CaptionCue } from '../lib/timeline_100x';
import {
  PaperGrainOverlay,
  CaptionStrip,
  ImpactBurst,
  DiagonalSlashCard,
  DoubleLayerConcept,
} from '../components/EditorialComponents';

export interface Act04SceneProps {
  t: number; // local seconds in [0, 74.25]
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
  hideOutro?: boolean;
}

/* ------------------------------------------------------------------ */
/* Shared geometry & palette                                           */
/* ------------------------------------------------------------------ */

const L = WORLD.light;
const D = WORLD.dark;

// 24h plot geometry (shared by 4-01 / 4-02 / 4-04..4-07 — never re-laid-out)
const X0 = 132;
const X1 = 852;
const BASE_Y = 1260;
const FULL_H = 620;

// Extrusion vector v = (42, -28) (DSH 02 §3.5.1)
const VX = 42;
const VY = -28;

const TAN12 = Math.tan((12 * Math.PI) / 180);

const SHOT = {
  s02: 5.5,
  s03: 11.95,
  s04: 16.3,
  s05: 25.2,
  s06: 31.2,
  s07: 35.6,
  s08: 40.1,
  s09: 52.75,
  s10: 70.05,
  end: 74.25,
} as const;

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

interface Pt {
  x: number;
  y: number;
}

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

const bezTanDeg = (p0: Pt, c1: Pt, c2: Pt, p3: Pt, u: number): number => {
  const m = 1 - u;
  const dx = 3 * m * m * (c1.x - p0.x) + 6 * m * u * (c2.x - c1.x) + 3 * u * u * (p3.x - c2.x);
  const dy = 3 * m * m * (c1.y - p0.y) + 6 * m * u * (c2.y - c1.y) + 3 * u * u * (p3.y - c2.y);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
};

const bezLen = (p0: Pt, c1: Pt, c2: Pt, p3: Pt): number => {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= 48; i++) {
    const p = bezPt(p0, c1, c2, p3, i / 48);
    len += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return len;
};

const bezD = (p0: Pt, c1: Pt, c2: Pt, p3: Pt): string =>
  `M${p0.x.toFixed(1)} ${p0.y.toFixed(1)} C${c1.x.toFixed(1)} ${c1.y.toFixed(1)} ${c2.x.toFixed(1)} ${c2.y.toFixed(1)} ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`;

const SVG_FULL: React.CSSProperties = { position: 'absolute', inset: 0 };

/* ------------------------------------------------------------------ */
/* 4-01 底层：冷蓝旧闭环残影（仅在 18 帧极性翻转期间可见）                */
/* ------------------------------------------------------------------ */

const DarkRemnant: React.FC = () => {
  const cx = 540;
  const cy = 900;
  const spokes: React.ReactNode[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    const x1 = cx + Math.cos(a) * 150;
    const y1 = cy + Math.sin(a) * 150;
    const x2 = cx + Math.cos(a) * 520;
    const y2 = cy + Math.sin(a) * 520;
    spokes.push(
      <line key={`s${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={D.cyan} strokeWidth={1.5} opacity={0.22} />,
      <circle key={`n${i}`} cx={x2} cy={y2} r={7} fill={D.cyan} opacity={0.42} />,
    );
  }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
      <rect width={W} height={H} fill={D.coldBg} />
      {spokes}
      <circle cx={cx} cy={cy} r={300} fill="none" stroke={D.cyan} strokeWidth={2} opacity={0.5} />
      <circle cx={cx} cy={cy} r={150} fill="none" stroke={D.accent} strokeWidth={4} opacity={0.72} />
      <path
        d={`M${cx + 106} ${cy - 106} A150 150 0 0 1 ${cx + 150} ${cy + 12}`}
        fill="none"
        stroke={D.accent}
        strokeWidth={10}
        opacity={0.85}
      />
    </svg>
  );
};

/** 1px 信号色缝线：严格贴合 polarityWipeClip 的 78° 斜边 */
const SeamLine: React.FC<{ p: number }> = ({ p }) => {
  const c = clamp01(p);
  const e = 1 - Math.pow(1 - c, 3);
  const x1 = ((178 * e) / 100) * W;
  const x2 = ((-37.8 + 178 * e) / 100) * W;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
      <line x1={x1} y1={0} x2={x2} y2={H} stroke={L.accent} strokeWidth={1} />
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* 4-01 + 4-02 责任契约世界                                             */
/* ------------------------------------------------------------------ */

const GRID_V: number[] = [];
for (let i = 0; i <= 12; i++) GRID_V.push(X0 + i * 60);
const GRID_H: number[] = [];
for (let j = 0; j <= 10; j++) GRID_H.push(640 + j * 62);

// [col, row, wCells, hCells] — 60 x 62 cells, 田野般的建筑网格
const BLOCKS: [number, number, number, number][] = [
  [0, 0, 2, 1], [3, 0, 1, 2], [5, 0, 2, 1], [8, 0, 3, 1], [11, 0, 1, 2],
  [0, 2, 1, 2], [2, 3, 2, 1], [5, 2, 2, 2], [8, 2, 1, 2], [10, 3, 2, 1],
  [0, 5, 2, 1], [3, 5, 1, 2], [5, 5, 2, 1], [7, 5, 3, 1], [11, 5, 1, 2],
  [0, 8, 3, 1], [4, 8, 2, 1], [7, 8, 2, 2], [10, 8, 2, 1],
];

const WIN_X = 72;
const WIN_W = 320;
const WIN_H = 230;
const WIN_Y = [430, 700, 970];
const WIN_LABELS = ['火电', '储能', '工厂'];
const WIN_EDGE_X = WIN_X + WIN_W; // 392
const winEdgeY = (y: number): number => y + WIN_H / 2 - (TAN12 * WIN_W) / 2;

// 三条各自独立弯曲的内部路径 -> 同一条深青责任基准线
const PATH_DEFS: { u: number; c1: Pt; c2: Pt }[] = [
  { u: 0.74, c1: { x: 150, y: -95 }, c2: { x: -130, y: -90 } },
  { u: 0.9, c1: { x: 170, y: 118 }, c2: { x: -160, y: -112 } },
  { u: 0.58, c1: { x: 78, y: 80 }, c2: { x: -74, y: 78 } },
];

const SUBTITLES: { text: string; a: number; b: number }[] = [
  { text: '交够该交的那份', a: -1, b: 5.5 },
  { text: '怎么完成自己决定', a: 5.75, b: 9.15 },
  { text: '省下来的归自己', a: 9.4, b: 11.55 },
];

const GOLD_T0 = 9.3;

interface SlantedWindowProps {
  y: number;
  label: string;
  asset: any;
  holdAt: number;
  tx: number;
  fonts: FontPack;
}

/** 12° 锐利斜切视窗：外层 skewY(-12°)，内层反向补偿保证实景不歪 */
const SlantedWindow: React.FC<SlantedWindowProps> = ({ y, label, asset, holdAt, tx, fonts }) => (
  <div style={{ position: 'absolute', left: WIN_X, top: y, width: WIN_W, height: WIN_H, transform: `translateX(${tx.toFixed(1)}px)` }}>
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: 'skewY(-12deg)',
        overflow: 'hidden',
        background: D.surface1,
        border: '1px solid rgba(24, 27, 30, 0.22)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -90,
          top: -90,
          width: WIN_W + 180,
          height: WIN_H + 180,
          transform: 'skewY(12deg)',
        }}
      >
        <Video
          asset={asset}
          holdAt={holdAt}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </div>
    </div>
    <div
      style={{
        position: 'absolute',
        left: 18,
        top: WIN_H - 78,
        height: 46,
        padding: '0 16px',
        display: 'flex',
        alignItems: 'center',
        background: L.bg,
        color: L.ink,
        fontFamily: fonts.cnSub,
        fontSize: 28,
        letterSpacing: '0.04em',
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </div>
  </div>
);

interface ContractFieldProps {
  t: number;
  fonts: FontPack;
  media: MediaPack;
}

const ContractField: React.FC<ContractFieldProps> = ({ t, fonts, media }) => {
  // —— 4-01：建筑网格错峰 2f 展开，责任基准曲线 scaleY 0→1 / 60f
  const gridDim = 1 - 0.45 * invLerp(SHOT.s02, SHOT.s02 + 0.5, t);
  const curveK = EDITORIAL(invLerp(0.32, 1.32, t));
  // —— 4-02 退出：11.55–11.95 逐项收回
  const exitK = invLerp(11.55, 11.95, t);
  const curveDraw = 1 - SNAP(exitK);

  const gridLines: React.ReactNode[] = [];
  GRID_V.forEach((x, i) => {
    const k = OUT(invLerp(0.32 + i * 0.0333, 0.32 + i * 0.0333 + 0.32, t));
    if (k > 0) {
      gridLines.push(
        <line key={`v${i}`} x1={x} y1={640} x2={x} y2={640 + 620 * k} stroke={L.line} strokeWidth={1} opacity={0.75} />,
      );
    }
  });
  GRID_H.forEach((y, j) => {
    const k = OUT(invLerp(0.52 + j * 0.0333, 0.52 + j * 0.0333 + 0.36, t));
    if (k > 0) {
      gridLines.push(
        <line key={`h${j}`} x1={X0} y1={y} x2={X0 + (X1 - X0) * k} y2={y} stroke={L.line} strokeWidth={1} opacity={0.75} />,
      );
    }
  });
  BLOCKS.forEach(([c, r, cw, rh], i) => {
    const k = OUT(invLerp(0.7 + i * 0.0333, 0.7 + i * 0.0333 + 0.42, t));
    if (k <= 0) return;
    const bx = X0 + c * 60 + 6;
    const bw = cw * 60 - 12;
    const bh = rh * 62 - 12;
    const by = 640 + r * 62 + 6;
    gridLines.push(
      <g key={`b${i}`} transform={`translate(0 ${by + bh}) scale(1 ${k.toFixed(3)}) translate(0 ${-(by + bh)})`}>
        <rect x={bx} y={by} width={bw} height={bh} fill={L.surface2} stroke={L.line} strokeWidth={1} />
      </g>,
    );
  });

  // —— 4-02：三条内部路径 + 盈余暖金块回流
  const pathNodes: React.ReactNode[] = [];
  const goldNodes: React.ReactNode[] = [];
  if (t >= SHOT.s02) {
    PATH_DEFS.forEach((def, i) => {
      const p0: Pt = { x: WIN_EDGE_X, y: winEdgeY(WIN_Y[i]) };
      const p3: Pt = { x: X0 + def.u * (X1 - X0), y: BASE_Y - normGridCurve(def.u) * FULL_H };
      const c1: Pt = { x: p0.x + def.c1.x, y: p0.y + def.c1.y };
      const c2: Pt = { x: p3.x + def.c2.x, y: p3.y + def.c2.y };
      const len = bezLen(p0, c1, c2, p3);
      const kDraw = OUT(invLerp(5.95 + i * 0.0833, 5.95 + i * 0.0833 + 0.9, t)) * (1 - SNAP(exitK));
      const kNode = OUT(invLerp(6.75 + i * 0.0833, 6.75 + i * 0.0833 + 0.3, t)) * (1 - invLerp(11.55, 11.8, t));
      const kPort = OUT(invLerp(5.9 + i * 0.0833, 5.9 + i * 0.0833 + 0.3, t)) * (1 - invLerp(11.55, 11.8, t));

      if (kDraw > 0) {
        pathNodes.push(
          <path
            key={`p${i}`}
            d={bezD(p0, c1, c2, p3)}
            fill="none"
            stroke={L.accent}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={`${len.toFixed(1)} ${len.toFixed(1)}`}
            strokeDashoffset={(len * (1 - kDraw)).toFixed(1)}
          />,
        );
      }
      if (kPort > 0) {
        pathNodes.push(
          <circle key={`o${i}`} cx={p0.x} cy={p0.y} r={9 * kPort} fill={L.bg} stroke={L.accent} strokeWidth={3} />,
        );
      }
      if (kNode > 0) {
        pathNodes.push(<circle key={`e${i}`} cx={p3.x} cy={p3.y} r={9 * kNode} fill={L.accent} />);
      }

      for (let j = 0; j < 3; j++) {
        const st = GOLD_T0 + i * 0.13 + j * 0.44;
        const ph = invLerp(st, st + 1.0, t);
        if (ph > 0 && ph < 1) {
          const u = 1 - INOUT(ph);
          const p = bezPt(p0, c1, c2, p3, u);
          const ang = bezTanDeg(p0, c1, c2, p3, u);
          const op = Math.min(clamp01((1 - u) / 0.08), clamp01(u / 0.06));
          goldNodes.push(
            <g key={`g${i}-${j}`} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${ang.toFixed(1)})`} opacity={op}>
              <rect x={-17} y={-10} width={34} height={20} fill={L.gold} />
            </g>,
          );
        }
        const pulse = invLerp(st + 0.95, st + 1.35, t);
        if (pulse > 0 && pulse < 1) {
          goldNodes.push(
            <circle
              key={`r${i}-${j}`}
              cx={p0.x}
              cy={p0.y}
              r={lerp(10, 40, OUT(pulse))}
              fill="none"
              stroke={L.gold}
              strokeWidth={3}
              opacity={1 - pulse}
            />,
          );
        }
      }
    });
  }

  const assets = [media.s10Thermal, media.s04Storage, media.s11Factory];

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={gridDim}>{gridLines}</g>

        {/* 深青责任基准曲线（4-01 scaleY 升起；4-02 作为三路径共同汇合的基准线） */}
        <g transform={`translate(0 ${BASE_Y}) scale(1 ${curveK.toFixed(4)}) translate(0 ${-BASE_Y})`}>
          <path d={areaPath(normGridCurve, X0, X1, BASE_Y, FULL_H, curveDraw)} fill={L.accent} opacity={0.08} />
          <path
            d={curvePath(normGridCurve, X0, X1, BASE_Y, FULL_H, curveDraw)}
            fill="none"
            stroke={L.accent}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>

        {pathNodes}
        {goldNodes}
      </svg>

      {/* 大号主标（极性翻转前已在亮世界就位，由 78° 斜缝揭示，绝不重新排版） */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 140,
          fontFamily: fonts.cnHeavy,
          fontSize: 96,
          lineHeight: 1,
          letterSpacing: '0.02em',
          color: L.ink,
          whiteSpace: 'nowrap',
        }}
      >
        承包责任制
      </div>

      {SUBTITLES.map((s) => {
        const k = (s.a < 0 ? 1 : OUT(invLerp(s.a, s.a + 0.4, t))) * (1 - invLerp(s.b, s.b + 0.2, t));
        if (k <= 0.001) return null;
        return (
          <div
            key={s.text}
            style={{
              position: 'absolute',
              left: 72,
              top: 268,
              fontFamily: fonts.cnReg,
              fontSize: 34,
              lineHeight: 1.1,
              letterSpacing: '0.04em',
              color: L.ink2,
              whiteSpace: 'nowrap',
              opacity: k,
              filter: k < 0.99 ? `blur(${lerp(6, 0, k).toFixed(1)}px)` : 'none',
            }}
          >
            {s.text}
          </div>
        );
      })}

      {/* 三扇 12° 斜切实景视窗 */}
      {t >= SHOT.s02 &&
        WIN_Y.map((y, i) => {
          const kIn = OUT(invLerp(SHOT.s02 + i * 0.0833, SHOT.s02 + i * 0.0833 + 0.5, t));
          const kOut = SNAP(invLerp(11.55 + i * 0.0333, 11.55 + i * 0.0333 + 0.28, t));
          return (
            <SlantedWindow
              key={WIN_LABELS[i]}
              y={y}
              label={WIN_LABELS[i]}
              asset={assets[i]}
              holdAt={clampRange(t - SHOT.s02 - i * 0.1, 0, 6.45)}
              tx={lerp(-460, 0, kIn) - 520 * kOut}
              fonts={fonts}
            />
          );
        })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4-04 .. 4-07 标准曲线 / 份额等比缩放 / 直接互换 / 层层堆叠            */
/* ------------------------------------------------------------------ */

const SHARES = [
  { s: 0.4, color: L.accent, label: '40%' },
  { s: 0.35, color: L.gold, label: '35%' },
  { s: 0.25, color: L.slateBlue, label: '25%' },
];
const ROW_BASE = [1260, 972, 715]; // 三行分离基线（行间 40px 间隙）
const STACK_BASE = [1260, 1012, 795]; // 无缝堆叠基线（合计 = 完整标准曲线）
const NORM_BASE = 1120; // 4-06 临时归一化重合基线

const TITLES: { text: string; a: number; b: number }[] = [
  { text: '标准曲线', a: 22.5, b: SHOT.s05 },
  { text: '等比例缩小', a: SHOT.s05, b: SHOT.s06 },
  { text: '直接互换', a: SHOT.s06, b: SHOT.s07 },
  { text: '层层堆叠', a: SHOT.s07, b: SHOT.s08 },
];

interface LayerGeo {
  baseY: number;
  s: number;
  xOff: number;
  dx: number;
  dy: number;
  p5: number;
  slot: number;
  pull: number;
}

function layerGeo(i: number, t: number): LayerGeo {
  const sh = SHARES[i];
  const slot = i === 0 ? 2 : i === 2 ? 0 : 1; // 4-06 互换后的插槽
  const p5 = OUT(invLerp(SHOT.s05 + i * 0.0667, SHOT.s05 + i * 0.0667 + 0.95, t));
  const q = INOUT(invLerp(SHOT.s06, SHOT.s06 + 0.85, t)) * (1 - INOUT(invLerp(33.1, 33.95, t)));
  const conv = SNAP(invLerp(32.05, 32.45, t)) * (1 - invLerp(33.1, 33.3, t));
  const sw = INOUT(invLerp(34.05, 35.25, t));
  const st = INOUT(invLerp(SHOT.s07, 36.9, t));
  const pull = i === 1 ? SNAP(invLerp(37.3, 37.63, t)) : 0;

  let baseY = lerp(BASE_Y, ROW_BASE[i], p5);
  baseY = lerp(baseY, NORM_BASE, q);
  baseY = lerp(baseY, ROW_BASE[slot], sw);
  baseY = lerp(baseY, STACK_BASE[slot], st);

  // 24h 时间轴宽度绝对不变：只有竖向 scaleY 以基线为锚缩放
  const s = lerp(lerp(1, sh.s, p5), 1, q);

  const arc = Math.sin(Math.PI * sw) * 130;
  const xOff = (i === 0 ? -arc : i === 2 ? arc : 0) - 1000 * pull;
  const sep = q * (1 - conv) * i * 0.75;

  return { baseY, s, xOff, dx: VX * sep, dy: VY * sep, p5, slot, pull };
}

const SAMPLES = 96;

/** 4-04：24 条用户曲线按纵向真实相加（Σ 严格等于 normGridCurve） */
function buildStack(k: number): { top: string; band: string }[] {
  const cum: number[] = new Array<number>(SAMPLES + 1).fill(0);
  const out: { top: string; band: string }[] = [];
  for (let i = 0; i < 24; i++) {
    const tops: string[] = [];
    const bases: string[] = [];
    for (let n = 0; n <= SAMPLES; n++) {
      const u = n / SAMPLES;
      const w = lerp(userCurve(i, u), normGridCurve(u) / 24, k);
      const base = k * cum[n];
      cum[n] += w;
      const x = X0 + u * (X1 - X0);
      tops.push(`${x.toFixed(1)},${(BASE_Y - (base + w) * FULL_H).toFixed(1)}`);
      bases.push(`${x.toFixed(1)},${(BASE_Y - base * FULL_H).toFixed(1)}`);
    }
    out.push({
      top: `M${tops.join(' L')}`,
      band: `M${tops.join(' L')} L${bases.reverse().join(' L')} Z`,
    });
  }
  return out;
}

interface CurveWorldProps {
  t: number;
  fonts: FontPack;
}

const CurveWorld: React.FC<CurveWorldProps> = ({ t, fonts }) => {
  const m = INOUT(invLerp(39.3, 40.05, t)); // 边缘规整化 -> 矩形轮廓
  const kAxis = OUT(invLerp(SHOT.s04, SHOT.s04 + 0.6, t));
  const kTick = OUT(invLerp(SHOT.s04 + 0.35, SHOT.s04 + 0.8, t));
  const kStack = INOUT(invLerp(19.8, 22.4, t));
  const kFill = OUT(invLerp(22.5, 23.2, t));
  const kExt = OUT(invLerp(23.0, 24.3, t)) * (1 - invLerp(SHOT.s05, SHOT.s05 + 0.35, t));
  const solidOpacity = 1 - invLerp(SHOT.s05, SHOT.s05 + 0.3, t);
  const q = INOUT(invLerp(SHOT.s06, SHOT.s06 + 0.85, t)) * (1 - INOUT(invLerp(33.1, 33.95, t)));
  const kSweep = invLerp(32.45, 33.1, t);
  const sw = INOUT(invLerp(34.05, 35.25, t));

  const shapeFn = (u: number): number => lerp(normGridCurve(u), 1, m);

  /* ---------- 坐标轴 ---------- */
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const axisNodes = (
    <g>
      <line x1={X0} y1={BASE_Y} x2={X0 + (X1 - X0) * kAxis} y2={BASE_Y} stroke={L.ink} strokeWidth={1.5} />
      <line x1={X0} y1={BASE_Y} x2={X0} y2={BASE_Y - FULL_H * kAxis} stroke={L.line} strokeWidth={1} />
      <line x1={X1} y1={BASE_Y} x2={X1} y2={BASE_Y - FULL_H * kAxis} stroke={L.line} strokeWidth={1} />
      {ticks.map((u, i) => {
        const x = X0 + u * (X1 - X0);
        return (
          <g key={`t${i}`} opacity={kTick}>
            <line x1={x} y1={BASE_Y} x2={x} y2={BASE_Y + 12} stroke={L.ink3} strokeWidth={1.5} />
            <text
              x={x}
              y={BASE_Y + 44}
              textAnchor="middle"
              fontFamily={fonts.dinMed}
              fontSize={24}
              fill={L.ink3}
              style={STEADY_NUM_STYLE}
            >
              {String(i * 6)}
            </text>
          </g>
        );
      })}
    </g>
  );

  /* ---------- 4-04 A/B：24 条用户曲线飞入 + 纵向真实相加 ---------- */
  const stackNodes: React.ReactNode[] = [];
  if (t < 23.25) {
    const stack = buildStack(kStack);
    for (let i = 0; i < 24; i++) {
      const k = OUT(invLerp(SHOT.s04 + 0.05 + i * 0.035, SHOT.s04 + 0.05 + i * 0.035 + 0.95, t));
      if (k <= 0) continue;
      const dir = i % 4;
      const sx = dir === 0 ? -760 : dir === 1 ? 760 : ((i * 37) % 160) - 80;
      const sy = dir === 2 ? -980 : dir === 3 ? 980 : ((i * 53) % 240) - 120;
      const tx = lerp(sx, 0, k);
      const ty = lerp(sy, 0, k);
      const bandOp = 0.14 * (1 - invLerp(22.5, 23.2, t));
      stackNodes.push(
        <g key={`u${i}`} transform={`translate(${tx.toFixed(1)} ${ty.toFixed(1)})`} opacity={clamp01(k * 3)}>
          {bandOp > 0.001 && <path d={stack[i].band} fill={L.accent} opacity={bandOp} />}
          <path d={stack[i].top} fill="none" stroke={L.accent} strokeWidth={1.6} opacity={lerp(0.5, 0.85, kStack)} />
        </g>,
      );
    }
  }

  /* ---------- 4-04 C：深青实色填充 + 沿 v=(42,-28) 挤出立体厚度 ---------- */
  const solidNodes: React.ReactNode[] = [];
  if (t >= 22.5 && t < SHOT.s05 + 0.35) {
    const ex = VX * kExt;
    const ey = VY * kExt;
    const frontPts: string[] = [];
    const backPts: string[] = [];
    for (let n = 0; n <= SAMPLES; n++) {
      const u = n / SAMPLES;
      const x = X0 + u * (X1 - X0);
      const y = BASE_Y - normGridCurve(u) * FULL_H;
      frontPts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
      backPts.push(`${(x + ex).toFixed(1)},${(y + ey).toFixed(1)}`);
    }
    const yEnd = BASE_Y - normGridCurve(1) * FULL_H;
    solidNodes.push(
      <g key="solid" opacity={solidOpacity} style={{ filter: 'drop-shadow(0 16px 16px rgba(70, 58, 38, 0.10))' }}>
        {kExt > 0.001 && (
          <>
            <path d={areaPath(normGridCurve, X0, X1, BASE_Y, FULL_H)} transform={`translate(${ex.toFixed(1)} ${ey.toFixed(1)})`} fill="color-mix(in srgb, #1F6D67 72%, #181B1E)" />
            <path d={`M${frontPts.join(' L')} L${backPts.reverse().join(' L')} Z`} fill="color-mix(in srgb, #1F6D67 56%, #F3F0E8)" />
            <path
              d={`M${X1} ${yEnd.toFixed(1)} L${(X1 + ex).toFixed(1)} ${(yEnd + ey).toFixed(1)} L${(X1 + ex).toFixed(1)} ${(BASE_Y + ey).toFixed(1)} L${X1} ${BASE_Y} Z`}
              fill="color-mix(in srgb, #1F6D67 72%, #181B1E)"
            />
          </>
        )}
        <path d={areaPath(normGridCurve, X0, X1, BASE_Y, FULL_H, kFill)} fill={L.accent} opacity={0.92} />
        <path
          d={curvePath(normGridCurve, X0, X1, BASE_Y, FULL_H, kFill)}
          fill="none"
          stroke={L.ink}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>,
    );
  }

  /* ---------- 4-05..4-07：份额曲线（scaleX=1 恒定，仅基线锚点竖向缩放） ---------- */
  const layerNodes: React.ReactNode[] = [];
  const labelNodes: React.ReactNode[] = [];
  if (t >= SHOT.s05) {
    const order = t < 34.05 ? [0, 1, 2] : [2, 1, 0]; // 按目标插槽自下而上绘制
    order.forEach((i) => {
      const g = layerGeo(i, t);
      const sh = SHARES[i];
      const x0 = X0 + g.xOff + g.dx;
      const x1 = X1 + g.xOff + g.dx;
      const yb = g.baseY + g.dy;
      const h = g.s * FULL_H;
      const col = mixHex(L.accent, sh.color, g.p5);
      layerNodes.push(
        <g key={`L${i}`}>
          <path d={areaPath(shapeFn, x0, x1, yb, h)} fill={col} opacity={0.92} />
          <path d={curvePath(shapeFn, x0, x1, yb, h)} fill="none" stroke={col} strokeWidth={3} strokeLinejoin="round" />
        </g>,
      );
      const kLabel =
        clamp01((g.p5 - 0.4) / 0.6) * (1 - q) * (1 - Math.sin(Math.PI * sw)) * (1 - m) * (1 - g.pull);
      if (kLabel > 0.001) {
        labelNodes.push(
          <text
            key={`lb${i}`}
            x={72 + g.dx}
            y={yb - h / 2 + 10}
            fontFamily={fonts.dinBold}
            fontSize={26}
            fill={sh.color}
            opacity={kLabel}
            style={STEADY_NUM_STYLE}
          >
            {sh.label}
          </text>,
        );
      }
    });
  }

  /* ---------- 4-06：归一化完全重合时的光影扫过（证明 100% 几何全等） ---------- */
  const sweepNodes: React.ReactNode[] = [];
  if (kSweep > 0 && kSweep < 1) {
    const sx = lerp(X0 - 200, X1 + 40, kSweep);
    sweepNodes.push(
      <g key="sweep" clipPath="url(#act04-sweep-clip)">
        <rect x={sx} y={NORM_BASE - FULL_H - 40} width={150} height={FULL_H + 80} fill={L.bg} opacity={0.62} transform={`skewX(-18)`} />
      </g>,
    );
  }

  /* ---------- 4-07：警示红缺口 + 同形新模块飞入补齐 ---------- */
  const gapNodes: React.ReactNode[] = [];
  const kGap = invLerp(37.3, 37.45, t) * (1 - invLerp(38.3, 38.5, t));
  if (kGap > 0.001) {
    gapNodes.push(
      <g key="gap" opacity={kGap}>
        <path d={areaPath(shapeFn, X0, X1, STACK_BASE[1], 0.35 * FULL_H)} fill={L.alert} opacity={0.16} />
        <path d={areaPath(shapeFn, X0, X1, STACK_BASE[1], 0.35 * FULL_H)} fill="url(#act04-hatch)" />
        <path
          d={curvePath(shapeFn, X0, X1, STACK_BASE[1], 0.35 * FULL_H)}
          fill="none"
          stroke={L.alert}
          strokeWidth={3}
          strokeDasharray="10 8"
        />
      </g>,
    );
  }
  const replNodes: React.ReactNode[] = [];
  if (t >= 38.1) {
    const kIn = MECH(invLerp(38.1, 38.5, t));
    const xo = lerp(1000, 0, kIn);
    replNodes.push(
      <g key="repl">
        <path d={areaPath(shapeFn, X0 + xo, X1 + xo, STACK_BASE[1], 0.35 * FULL_H)} fill={L.gold} opacity={0.92} />
        <path
          d={curvePath(shapeFn, X0 + xo, X1 + xo, STACK_BASE[1], 0.35 * FULL_H)}
          fill="none"
          stroke={L.ink}
          strokeWidth={3}
          strokeLinejoin="round"
        />
      </g>,
    );
  }

  /* ---------- 4-05+：完整标准曲线虚线参照 ---------- */
  const ghostOp = 0.9 * invLerp(SHOT.s05, SHOT.s05 + 0.4, t) * (1 - q) * (1 - m);
  const ghostNodes =
    ghostOp > 0.001 ? (
      <path
        key="ghost"
        d={curvePath(normGridCurve, X0, X1, BASE_Y, FULL_H)}
        fill="none"
        stroke={L.line}
        strokeWidth={2}
        strokeDasharray="6 8"
        opacity={ghostOp}
      />
    ) : null;

  /* ---------- 4-07 末：矩形轮廓（Match-cut 3D 集装箱） ---------- */
  const rectNodes =
    m > 0.001 ? (
      <rect
        key="rect"
        x={X0}
        y={BASE_Y - FULL_H}
        width={X1 - X0}
        height={FULL_H}
        fill="none"
        stroke={L.ink}
        strokeWidth={3}
        opacity={m}
      />
    ) : null;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id="act04-sweep-clip">
            <path d={areaPath(normGridCurve, X0, X1, NORM_BASE, FULL_H)} />
          </clipPath>
          <pattern id="act04-hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1={0} y1={0} x2={0} y2={14} stroke={L.alert} strokeWidth={2} opacity={0.6} />
          </pattern>
        </defs>

        {axisNodes}
        {ghostNodes}
        {layerNodes}
        {stackNodes}
        {solidNodes}
        {gapNodes}
        {replNodes}
        {sweepNodes}
        {rectNodes}
      </svg>

      {TITLES.map((ti) => {
        const k = OUT(invLerp(ti.a, ti.a + 0.4, t)) * (1 - invLerp(ti.b - 0.2, ti.b, t));
        if (k <= 0.001) return null;
        return (
          <div
            key={ti.text}
            style={{
              position: 'absolute',
              left: 72,
              top: 140,
              fontFamily: fonts.cnHeavy,
              fontSize: 80,
              lineHeight: 1,
              letterSpacing: '0.02em',
              color: L.ink,
              whiteSpace: 'nowrap',
              opacity: k,
              filter: k < 0.99 ? `blur(${lerp(7, 0, k).toFixed(1)}px)` : 'none',
              transform: `translateY(${lerp(18, 0, k).toFixed(1)}px)`,
            }}
          >
            {ti.text}
          </div>
        );
      })}

      {labelNodes.length > 0 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, pointerEvents: 'none' }}>
          {labelNodes}
        </svg>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4-08 全屏 3D S06 v003 集装箱矩阵墙 + 两次卡帧冲击 + 「电力互替品」     */
/* ------------------------------------------------------------------ */

interface ContainerWallProps {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  clipLeft: number; // 0..100 (%) — t09 竖切时左侧被亮世界吃掉的比例
}

const ContainerWall: React.FC<ContainerWallProps> = ({ t, fonts, media, clipLeft }) => {
  const hold = clampRange(t - SHOT.s08, 0, 11.95);
  const kTitle = OUT(invLerp(47.2, 48.2, t));
  const kLine = OUT(invLerp(47.7, 48.6, t));
  const b1 = t - 43.2; // B1 f185 棱镜整形
  const b2 = t - 49.95; // B3 f590 整墙总锁定
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        clipPath: clipLeft > 0.001 ? `inset(0 0 0 ${clipLeft.toFixed(2)}%)` : undefined,
      }}
    >
      <Video
        asset={media.scene3dB}
        holdAt={hold}
        style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', display: 'block' }}
      />

      {b1 >= 0 && b1 < 0.15 && (
        <ImpactBurst localT={b1} recipe="I3" anchorX={0.48} anchorY={0.46} accentColor={L.accent} />
      )}
      {b2 >= 0 && b2 < 0.15 && (
        <ImpactBurst localT={b2} recipe="I1" anchorX={0.5} anchorY={0.5} accentColor={L.gold} />
      )}

      {/* 上部纯洁影棚留白区的核心概念揭示（零英文装饰） */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 148,
          fontFamily: fonts.cnHeavy,
          fontSize: 88,
          lineHeight: 1,
          letterSpacing: '0.02em',
          color: L.ink,
          whiteSpace: 'nowrap',
          opacity: kTitle,
          filter: kTitle < 0.99 ? `blur(${lerp(8, 0, kTitle).toFixed(1)}px)` : 'none',
          transform: `translateY(${lerp(20, 0, kTitle).toFixed(1)}px)`,
        }}
      >
        电力互替品
      </div>
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 258,
          width: 452 * kLine,
          height: 3,
          background: L.accent,
        }}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 4-10 上海交大内生安全电影感尾声                                      */
/* ------------------------------------------------------------------ */

interface OutroProps {
  t: number;
  fonts: FontPack;
  media: MediaPack;
}

const FOG = 'linear-gradient(180deg, rgba(243,240,232,0.74) 0%, rgba(243,240,232,0.62) 46%, rgba(243,240,232,0.24) 76%, rgba(243,240,232,0.10) 100%)';

const Outro: React.FC<OutroProps> = ({ t, fonts, media }) => {
  const kIn = smoothstep(invLerp(SHOT.s10, SHOT.s10 + 0.2, t)); // 12 帧柔溶
  const hold = clampRange(t - SHOT.s10, 0, 6.45);
  const kLogo = OUT(invLerp(70.35, 70.95, t));
  const kMain = OUT(invLerp(70.6, 71.25, t));
  const kSub = OUT(invLerp(70.95, 71.6, t));
  const kSrc = OUT(invLerp(71.3, 71.95, t));

  const fade = (k: number): React.CSSProperties => ({
    opacity: k,
    filter: k < 0.99 ? `blur(${lerp(6, 0, k).toFixed(1)}px)` : 'none',
    transform: `translateY(${lerp(14, 0, k).toFixed(1)}px)`,
  });

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Video
        asset={media.s13Horizon}
        holdAt={hold}
        style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', display: 'block', opacity: kIn }}
      />
      <div style={{ position: 'absolute', inset: 0, background: FOG, opacity: kIn }} />

      <div style={{ position: 'absolute', left: 72, top: 0, width: 836, height: 1520, textAlign: 'center' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 500, ...fade(kLogo) }}>
          <Image
            asset={media.sjtuLogo}
            style={{ width: 260, height: 110, objectFit: 'contain', display: 'inline-block' }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 690,
            fontFamily: fonts.cnSerif,
            fontSize: 76,
            lineHeight: 1,
            letterSpacing: '0.10em',
            color: L.ink,
            whiteSpace: 'nowrap',
            ...fade(kMain),
          }}
        >
          内生安全
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 800,
            fontFamily: fonts.cnReg,
            fontSize: 34,
            lineHeight: 1.2,
            letterSpacing: '0.04em',
            color: L.ink2,
            whiteSpace: 'nowrap',
            ...fade(kSub),
          }}
        >
          电力平衡这道题，让更多人一起来解
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 874,
            display: 'flex',
            justifyContent: 'center',
            ...fade(kSub),
          }}
        >
          <div style={{ width: 72, height: 2, background: L.accent }} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 902,
            fontFamily: fonts.cnReg,
            fontSize: 22,
            lineHeight: 1.2,
            letterSpacing: '0.02em',
            color: L.ink3,
            whiteSpace: 'nowrap',
            ...fade(kSrc),
          }}
        >
          上海交通大学何光宇教授团队 · 《电力系统自动化》2026, 50(9)
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export const Act04Scene: React.FC<Act04SceneProps> = ({ t, fonts, media, captionT, captions, hideOutro = false }) => {
  const tt = clampRange(t, 0, hideOutro ? SHOT.s10 - 0.02 : SHOT.end);

  const wipeP = invLerp(0, 0.3, tt); // 18 帧 78° 正交斜缝
  const wipeDone = wipeP >= 1;

  const inField = tt < SHOT.s03;
  const inCard = tt >= SHOT.s03 && tt < SHOT.s04;
  const inCurve = tt >= SHOT.s04 && tt < SHOT.s08;
  const inDouble = tt >= SHOT.s09 && tt < SHOT.s10 + 0.2;
  const inWall = tt >= SHOT.s08 && tt < SHOT.s09 + 0.3;
  const inOutro = tt >= SHOT.s10;

  const wipeL = OUT(invLerp(SHOT.s09, SHOT.s09 + 0.3, tt)) * 100; // t09 干净暖白竖切

  return (
    <div style={{ position: 'absolute', inset: 0, width: W, height: H, overflow: 'hidden', background: L.bg }}>
      {/* 4-01 底层冷蓝旧闭环残影 */}
      {!wipeDone && <DarkRemnant />}

      {/* 4-01 / 4-02 暖白责任契约世界（由 78° 斜缝揭示） */}
      {inField && (
        <div style={{ position: 'absolute', inset: 0, clipPath: wipeDone ? undefined : polarityWipeClip(wipeP) }}>
          <div style={{ position: 'absolute', inset: 0, background: L.bg }} />
          <PaperGrainOverlay mode="light" />
          <ContractField t={tt} fonts={fonts} media={media} />
        </div>
      )}
      {!wipeDone && <SeamLine p={wipeP} />}

      {/* 4-03 舟系 12° 斜切报幕《调节责任制》 */}
      {inCard && <DiagonalSlashCard t={tt - SHOT.s03} title="调节责任制" fonts={fonts} />}

      {/* 4-04 .. 4-07 标准曲线 / 份额缩放 / 互换 / 堆叠 */}
      {inCurve && (
        <div style={{ position: 'absolute', inset: 0 }}>
          <div style={{ position: 'absolute', inset: 0, background: L.bg }} />
          <PaperGrainOverlay mode="light" />
          <CurveWorld t={tt} fonts={fonts} />
        </div>
      )}

      {/* 4-09 双层透视《替量 / 调量》∑R = 0（t09 竖切自左揭示） */}
      {inDouble && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: wipeL >= 99.999 ? undefined : `inset(0 ${(100 - wipeL).toFixed(2)}% 0 0)`,
          }}
        >
          <div style={{ position: 'absolute', inset: 0, background: L.bg }} />
          <PaperGrainOverlay mode="light" />
          <DoubleLayerConcept t={tt - SHOT.s09} fonts={fonts} />
        </div>
      )}

      {/* 4-08 全屏 3D 集装箱矩阵墙 */}
      {inWall && <ContainerWall t={tt} fonts={fonts} media={media} clipLeft={wipeL} />}

      {/* 4-10 电影感落幕尾声 */}
      {!hideOutro && inOutro && <Outro t={tt} fonts={fonts} media={media} />}

      {(hideOutro || tt < SHOT.s10) && <CaptionStrip t={captionT ?? tt} cues={captions ?? ACT4_CAPTIONS} mode="light" fonts={fonts} />}
    </div>
  );
};

export default Act04Scene;

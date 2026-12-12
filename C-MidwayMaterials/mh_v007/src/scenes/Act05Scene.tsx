// Act 5 — 规则重算 / 责任闭环 / 黑金账本三连击 / 光伏曲线整形 / 隐形成本显形
//          -> 三路径自由比选 -> 三类市场主体三层建筑剖面
// Local time: 0.000..70.200s; editorial content and V8 captions end at 69.508s.
import React from 'react';
import { Video } from '@motionharness/sdk';
import {
  W,
  H,
  SAFE,
  WORLD,
  FontPack,
  MediaPack,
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
  curvePath,
  areaPath,
  pvCurve,
  normGridCurve,
  scrambleNumber,
  staggerP,
} from '../lib/motion';
import { V8_ACT5_S, V8_ACT5_CAPTIONS } from '../lib/timeline_full_v8';
import type { CaptionCue } from '../lib/timeline_100x';
import {
  PaperGrainOverlay,
  CaptionStrip,
  ImpactBurst,
} from '../components/EditorialComponents';

export interface Act05SceneProps {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
}

const D = WORLD.dark;
const L = WORLD.light;
const TEAL = '#67C7B1';
const GREEN = '#78C69B';
const RED = '#E06A47';

/** V8_ACT5_S is the source of truth; intermediate cuts use exact caption anchors. */
const CUT = {
  s01: V8_ACT5_S.s01.start,
  s02: V8_ACT5_S.s02.start,
  s03: V8_ACT5_S.s03.start,
  s04: V8_ACT5_S.s04.start,
  s05: 32.821,
  s06: V8_ACT5_S.s06.start,
  s07: V8_ACT5_S.s07.start,
  end: V8_ACT5_S.s07.end,
  tail: 70.2,
} as const;

const HIT = {
  unit2: 12.174,
  unit1: 14.807,
  users: 17.607,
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

const clampRange = (v: number, lo: number, hi: number): number =>
  v < lo ? lo : v > hi ? hi : v;

const revealStyle = (p: number, distance = 18): React.CSSProperties => ({
  opacity: clamp01(p),
  transform: `translateY(${lerp(distance, 0, clamp01(p)).toFixed(2)}px)`,
  filter: p < 0.995 ? `blur(${lerp(5, 0, clamp01(p)).toFixed(2)}px)` : 'none',
});

interface Pt {
  x: number;
  y: number;
}

const cubicPoint = (p0: Pt, c1: Pt, c2: Pt, p3: Pt, u: number): Pt => {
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
};

/** Filled band between two curves; sign selects surplus or deficit. */
const differenceBandPath = (
  a: (u: number) => number,
  b: (u: number) => number,
  u0: number,
  u1: number,
  x0: number,
  x1: number,
  baseY: number,
  height: number,
  positive: boolean,
): string => {
  const samples = 56;
  const upper: Pt[] = [];
  const lower: Pt[] = [];
  for (let i = 0; i <= samples; i += 1) {
    const u = lerp(u0, u1, i / samples);
    const av = a(u);
    const bv = b(u);
    const hi = positive ? Math.max(av, bv) : Math.min(av, bv);
    const lo = positive ? Math.min(av, bv) : Math.max(av, bv);
    const x = lerp(x0, x1, u);
    upper.push({ x, y: baseY - hi * height });
    lower.push({ x, y: baseY - lo * height });
  }
  return [
    ...upper.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`),
    ...lower.reverse().map((p) => `L${p.x.toFixed(1)},${p.y.toFixed(1)}`),
    'Z',
  ].join(' ');
};

/* ------------------------------------------------------------------ */
/* Shared editorial furniture                                          */
/* ------------------------------------------------------------------ */

interface SceneHeadingProps {
  index: string;
  title: string;
  note: string;
  fonts: FontPack;
  mode: 'dark' | 'light';
  accent?: string;
  progress?: number;
}

const SceneHeading: React.FC<SceneHeadingProps> = ({
  index,
  title,
  note,
  fonts,
  mode,
  accent = mode === 'light' ? L.accent : D.gold,
  progress = 1,
}) => {
  const palette = WORLD[mode];
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.x,
        top: 130,
        width: SAFE.w,
        zIndex: 20,
        ...revealStyle(progress, 14),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
        <div style={{ width: 42, height: 5, background: accent }} />
        <div
          style={{
            fontFamily: fonts.dinBold,
            fontSize: 19,
            letterSpacing: '0.14em',
            color: palette.ink3,
            ...STEADY_NUM_STYLE,
          }}
        >
          {index}
        </div>
      </div>
      <div
        style={{
          fontFamily: displayFont(mode, fonts),
          fontSize: 52,
          lineHeight: 1.12,
          letterSpacing: '0.025em',
          color: palette.ink,
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </div>
      <div
        style={{
          marginTop: 13,
          fontFamily: fonts.cnReg,
          fontSize: 25,
          lineHeight: 1.25,
          color: palette.ink2,
          whiteSpace: 'nowrap',
        }}
      >
        {note}
      </div>
    </div>
  );
};

const ArchitecturalGrid: React.FC<{ mode: 'dark' | 'light'; perspective?: boolean }> = ({
  mode,
  perspective = false,
}) => {
  const palette = WORLD[mode];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL} aria-hidden="true">
      <g fill="none" stroke={palette.line} strokeWidth={1} strokeOpacity={mode === 'light' ? 0.44 : 0.34}>
        {Array.from({ length: 9 }, (_, i) => {
          const x = 72 + i * 104.5;
          return perspective ? (
            <line key={i} x1={540} y1={366} x2={x} y2={1420} />
          ) : (
            <line key={i} x1={x} y1={330} x2={x} y2={1420} />
          );
        })}
        {Array.from({ length: 10 }, (_, i) => {
          const y = 380 + i * 104;
          return <line key={i} x1={72} y1={y} x2={908} y2={y} />;
        })}
        <rect x={72.5} y={330.5} width={835} height={1089} strokeOpacity={0.7} />
      </g>
      <g fill={palette.ink3} fontSize={15} fontFamily="monospace" opacity={0.66}>
        <text x={72} y={1408}>00</text>
        <text x={908} y={1408} textAnchor="end">24 / 60 FPS</text>
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* 5-01 / 5-02 — Warm-paper generator architectural sections            */
/* ------------------------------------------------------------------ */

interface GeneratorUnitProps {
  x: number;
  y: number;
  w: number;
  h: number;
  index: 1 | 2;
  color: string;
  fonts: FontPack;
  progress: number;
  active?: boolean;
}

const GeneratorUnit: React.FC<GeneratorUnitProps> = ({
  x,
  y,
  w,
  h,
  index,
  color,
  fonts,
  progress,
  active = true,
}) => {
  const d = 28;
  const p = clamp01(progress);
  const rotorRotation = index === 1 ? -12 : 18;
  return (
    <g opacity={p * (active ? 1 : 0.48)} transform={`translate(0 ${lerp(34, 0, p).toFixed(1)})`}>
      <polygon
        points={`${x},${y} ${x + d},${y - 20} ${x + w + d},${y - 20} ${x + w},${y}`}
        fill={L.surface1}
        stroke={color}
        strokeWidth={2}
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - 20} ${x + w + d},${y + h - 20} ${x + w},${y + h}`}
        fill={L.surface2}
        stroke={color}
        strokeWidth={2}
      />
      <rect x={x} y={y} width={w} height={h} fill={L.surface1} stroke={color} strokeWidth={active ? 3 : 1.5} />
      <line x1={x} y1={y + h * 0.72} x2={x + w} y2={y + h * 0.72} stroke={L.line} strokeWidth={2} />
      <line x1={x + 18} y1={y + h * 0.82} x2={x + w - 18} y2={y + h * 0.82} stroke={L.line} />
      <text
        x={x + 22}
        y={y + 58}
        fill={color}
        fontFamily={fonts.dinBlack}
        fontSize={52}
        style={STEADY_NUM_STYLE}
      >
        0{index}
      </text>
      <text x={x + w - 20} y={y + 50} textAnchor="end" fill={L.ink2} fontFamily={fonts.cnSub} fontSize={24}>
        {index} 号机
      </text>
      <g transform={`rotate(${rotorRotation} ${x + w / 2} ${y + h * 0.42})`}>
        <circle cx={x + w / 2} cy={y + h * 0.42} r={w * 0.245} fill="none" stroke={color} strokeWidth={9} />
        <circle cx={x + w / 2} cy={y + h * 0.42} r={w * 0.15} fill={L.bg} stroke={L.line} strokeWidth={3} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const cx = x + w / 2;
          const cy = y + h * 0.42;
          return (
            <line
              key={i}
              x1={cx + Math.cos(a) * w * 0.07}
              y1={cy + Math.sin(a) * w * 0.07}
              x2={cx + Math.cos(a) * w * 0.21}
              y2={cy + Math.sin(a) * w * 0.21}
              stroke={color}
              strokeWidth={7}
              strokeLinecap="square"
            />
          );
        })}
        <circle cx={x + w / 2} cy={y + h * 0.42} r={14} fill={color} />
      </g>
      <text x={x + 22} y={y + h - 28} fill={L.ink3} fontFamily={fonts.cnReg} fontSize={20}>
        建筑剖面 / 责任单元
      </text>
      <path
        d={`M${x + 16},${y + h + 16} H${x + w - 16}`}
        stroke={color}
        strokeWidth={5}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - p}
      />
    </g>
  );
};

const UserShield: React.FC<{ fonts: FontPack; protectedP: number; quiet?: boolean }> = ({
  fonts,
  protectedP,
  quiet = false,
}) => (
  <g>
    <path
      d="M150 1238 Q490 1134 830 1238 L810 1334 Q490 1412 170 1334 Z"
      fill={L.surface1}
      stroke={L.accent}
      strokeWidth={lerp(1.5, 4, protectedP)}
      strokeOpacity={quiet ? 0.5 : 0.65 + protectedP * 0.35}
    />
    <path
      d="M188 1260 Q490 1172 792 1260"
      fill="none"
      stroke={L.accent}
      strokeWidth={2}
      strokeDasharray="0.025 0.020"
      opacity={0.28 + protectedP * 0.52}
      pathLength={1}
      strokeDashoffset={(1 - protectedP) * 0.08}
    />
    <text x={490} y={1278} textAnchor="middle" fill={L.ink} fontFamily={fonts.cnHeavy} fontSize={31}>
      全体用户 · 隔热盾
    </text>
    <text x={490} y={1324} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnSub} fontSize={25}>
      {quiet ? '稳定供电 / 不再承接偏差' : '不再全时段分摊'}
    </text>
    <text x={490} y={1370} textAnchor="middle" fill={L.ink3} fontFamily={fonts.cnReg} fontSize={19}>
      屏障完好 · 责任不越界
    </text>
  </g>
);

const Shot01Recompute: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = t - CUT.s01;
  const titleP = OUT(invLerp(0.05, 0.65, local));
  const p1 = staggerP(local, 0, 0.16, 0.78, EDITORIAL);
  const p2 = staggerP(local, 1, 0.16, 0.78, EDITORIAL);
  const ruleP = MECH(invLerp(1.65, 2.35, local));
  const camera = 1 + 0.018 * INOUT(invLerp(0.2, 3.8, local));
  return (
    <div style={{ ...FULL, background: L.bg }}>
      <ArchitecturalGrid mode="light" />
      <div
        style={{
          position: 'absolute',
          left: SAFE.x,
          top: 144,
          width: SAFE.w,
          textAlign: 'center',
          zIndex: 10,
          ...revealStyle(titleP, 16),
        }}
      >
        <div style={{ fontFamily: fonts.cnSub, fontSize: 22, color: L.accent, letterSpacing: '0.20em' }}>
          第五幕 · 规则重算
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: fonts.cnHeavy,
            fontSize: 59,
            lineHeight: 1.1,
            color: L.ink,
            letterSpacing: '0.035em',
            whiteSpace: 'nowrap',
          }}
        >
          规则重算 · 两台发电机
        </div>
        <div style={{ marginTop: 18, fontFamily: fonts.cnReg, fontSize: 25, color: L.ink2 }}>
          同一系统缺口 · 换一条责任边界
        </div>
      </div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <marker id="a5-s01-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={8} markerHeight={8} orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={L.accent} />
          </marker>
        </defs>
        <g transform={`translate(540 900) scale(${camera.toFixed(4)}) translate(-540 -900)`}>
          <GeneratorUnit x={140} y={560} w={260} h={330} index={1} color={L.gold} fonts={fonts} progress={p1} />
          <GeneratorUnit x={568} y={560} w={260} h={330} index={2} color={L.slateBlue} fonts={fonts} progress={p2} />
          <g opacity={ruleP}>
            <path d="M434 700 H524" stroke={L.accent} strokeWidth={3} markerEnd="url(#a5-s01-arrow)" />
            <text x={480} y={666} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnSub} fontSize={23}>
              重新记账
            </text>
            <rect x={655} y={805} width={92} height={48} fill={L.alert} opacity={0.88} />
            <text x={701} y={884} textAnchor="middle" fill={L.alert} fontFamily={fonts.cnReg} fontSize={20}>
              调节偏差
            </text>
          </g>
          <UserShield fonts={fonts} protectedP={ruleP} quiet />
          <g opacity={ruleP} fontFamily={fonts.cnSub} fontSize={23}>
            <text x={270} y={1010} textAnchor="middle" fill={L.gold}>替量交付 + 调量服务</text>
            <text x={700} y={1010} textAnchor="middle" fill={L.slateBlue}>偏差先归责</text>
            <line x1={156} y1={1050} x2={824} y2={1050} stroke={L.line} strokeWidth={2} />
            <text x={490} y={1110} textAnchor="middle" fill={L.ink} fontFamily={fonts.cnHeavy} fontSize={32}>
              谁造成偏差，谁负责补齐
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
};

const Shot02ClosedLoop: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = t - CUT.s02;
  const enter = OUT(invLerp(0, 0.55, local));
  const tradeP = INOUT(invLerp(0.95, 3.25, local));
  const moneyP = MECH(invLerp(2.15, 4.30, local));
  const shieldP = OUT(invLerp(4.15, 5.35, local));
  const push = 1 + 0.032 * Math.sin(clamp01(local / 7.6) * Math.PI);
  const p0 = { x: 710, y: 620 };
  const c1 = { x: 710, y: 390 };
  const c2 = { x: 340, y: 390 };
  const p3 = { x: 270, y: 620 };
  const packet = cubicPoint(p0, c1, c2, p3, tradeP);
  const cash = cubicPoint(
    { x: 710, y: 890 },
    { x: 710, y: 1080 },
    { x: 350, y: 1080 },
    { x: 270, y: 890 },
    moneyP,
  );
  return (
    <div style={{ ...FULL, background: L.bg }}>
      <ArchitecturalGrid mode="light" />
      <SceneHeading
        index="05—02 / 责任闭环"
        title="调节偏差，自己补齐"
        note="2 号机直接购买调量 · 资金流不再经过全体用户"
        fonts={fonts}
        mode="light"
        progress={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <marker id="a5-trade-arrow" viewBox="0 0 12 12" refX={10} refY={6} markerWidth={11} markerHeight={11} orient="auto">
            <path d="M0 0 L12 6 L0 12 Z" fill={L.accent} />
          </marker>
          <marker id="a5-cash-arrow" viewBox="0 0 12 12" refX={10} refY={6} markerWidth={10} markerHeight={10} orient="auto">
            <path d="M0 0 L12 6 L0 12 Z" fill={L.gold} />
          </marker>
        </defs>
        <g transform={`translate(540 880) scale(${push.toFixed(4)}) translate(-540 -880)`}>
          <GeneratorUnit x={140} y={620} w={260} h={310} index={1} color={L.gold} fonts={fonts} progress={enter} />
          <GeneratorUnit x={580} y={620} w={260} h={310} index={2} color={L.slateBlue} fonts={fonts} progress={enter} />

          <path
            d="M710 620 C710 390 340 390 270 620"
            fill="none"
            stroke={L.accent}
            strokeWidth={6}
            markerEnd="url(#a5-trade-arrow)"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - tradeP}
          />
          <path
            d="M710 890 C710 1080 350 1080 270 890"
            fill="none"
            stroke={L.gold}
            strokeWidth={4}
            markerEnd="url(#a5-cash-arrow)"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - moneyP}
          />
          <g opacity={enter}>
            <text x={540} y={424} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnHeavy} fontSize={28}>
              调量交易弧线 · R
            </text>
            <text x={540} y={1056} textAnchor="middle" fill={L.gold} fontFamily={fonts.cnSub} fontSize={25}>
              资金流 · 自购调量补齐
            </text>
          </g>

          <g opacity={1 - smoothstep(invLerp(1.15, 2.5, local))}>
            <rect x={664} y={794} width={100} height={58} fill={L.alert} />
            <text x={714} y={878} textAnchor="middle" fill={L.alert} fontFamily={fonts.cnSub} fontSize={21}>
              调节偏差块
            </text>
            <path d="M714 958 V1174" stroke={L.alert} strokeWidth={3} strokeDasharray="8 10" opacity={0.5} />
            <text x={714} y={1134} textAnchor="middle" fill={L.alert} fontFamily={fonts.cnReg} fontSize={18}>旧路径 / 向下分摊</text>
          </g>

          {tradeP > 0.015 && tradeP < 0.995 && (
            <g transform={`translate(${packet.x.toFixed(2)} ${packet.y.toFixed(2)})`}>
              <rect x={-27} y={-21} width={54} height={42} fill={L.alert} opacity={1 - tradeP} />
              <rect x={-27} y={-21} width={54} height={42} fill={L.accent} opacity={tradeP} />
              <text x={0} y={8} textAnchor="middle" fill={L.accentInk} fontFamily={fonts.dinBold} fontSize={22}>R</text>
            </g>
          )}
          {moneyP > 0.015 && moneyP < 0.995 && (
            <g transform={`translate(${cash.x.toFixed(2)} ${cash.y.toFixed(2)})`}>
              <circle r={22} fill={L.gold} />
              <text x={0} y={8} textAnchor="middle" fill={L.accentInk} fontFamily={fonts.dinBold} fontSize={23}>¥</text>
            </g>
          )}
          <g opacity={tradeP}>
            <rect x={250} y={794} width={82} height={58} fill={L.accent} />
            <text x={291} y={878} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnSub} fontSize={21}>
              调量补齐
            </text>
          </g>
          <UserShield fonts={fonts} protectedP={shieldP} />
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5-03 — Dark obsidian ledger, three editorial impacts                 */
/* ------------------------------------------------------------------ */

const Shot03Ledger: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const enter = WHIP(invLerp(CUT.s03, CUT.s03 + 0.34, t));
  const flip = MECH(invLerp(HIT.unit2, HIT.unit2 + 0.72, t));
  const old2 = 1 - smoothstep(invLerp(HIT.unit2 + 0.12, HIT.unit2 + 0.48, t));
  const new2 = smoothstep(invLerp(HIT.unit2 + 0.28, HIT.unit2 + 0.68, t));
  const lock1 = MECH(invLerp(HIT.unit1, HIT.unit1 + 0.66, t));
  const costP = invLerp(HIT.users, HIT.users + 0.96, t);
  const cost = scrambleNumber(100, 56, costP, 24);
  const costLock = MECH(invLerp(HIT.users + 0.64, HIT.users + 0.96, t));
  const burst2 = t - (HIT.unit2 + 0.62);
  const burstUsers = t - (HIT.users + 0.80);
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div
        style={{
          ...FULL,
          background: `radial-gradient(ellipse at 50% 38%, #1B1B19 0%, ${D.bg} 66%)`,
        }}
      />
      <ArchitecturalGrid mode="dark" />
      <SceneHeading
        index="05—03 / 论文六表 6 · 实数复核"
        title="账本剧变 · 三笔记账"
        note="原规则 → 调节责任制 / 收益与责任重新对齐"
        fonts={fonts}
        mode="dark"
        accent={D.gold}
        progress={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={enter} transform={`translate(${lerp(34, 0, enter).toFixed(1)} 0)`}>
          <line x1={96} y1={362} x2={884} y2={362} stroke={D.gold} strokeWidth={2} />
          <line x1={520} y1={390} x2={520} y2={752} stroke={D.line} strokeWidth={2} />
          <line x1={96} y1={786} x2={884} y2={786} stroke={D.line} strokeWidth={2} />

          {/* 第一拍：+20 翻转并跌破零线。 */}
          <text x={112} y={420} fill={D.ink2} fontFamily={fonts.cnSub} fontSize={27}>2 号机 · 调节偏差责任</text>
          <text x={112} y={462} fill={D.ink3} fontFamily={fonts.cnReg} fontSize={21}>原多赚 → 自购调量后微亏</text>
          <line x1={112} y1={620} x2={474} y2={620} stroke={D.ink3} strokeWidth={2} />
          <text x={474} y={608} textAnchor="end" fill={D.ink3} fontFamily={fonts.dinMed} fontSize={17}>ZERO</text>
          <g
            opacity={old2}
            transform={`translate(0 ${lerp(0, -30, flip).toFixed(1)}) translate(292 576) scale(1 ${Math.max(0.04, 1 - flip).toFixed(3)}) translate(-292 -576)`}
          >
            <text
              x={292}
              y={576}
              textAnchor="middle"
              fill={D.ink}
              fontFamily={fonts.dinCond}
              fontSize={150}
              style={STEADY_NUM_STYLE}
            >
              +20
            </text>
          </g>
          <g
            opacity={new2}
            transform={`translate(0 ${lerp(-42, 0, flip).toFixed(1)}) translate(292 724) scale(1 ${Math.max(0.04, flip).toFixed(3)}) translate(-292 -724)`}
          >
            <text
              x={292}
              y={724}
              textAnchor="middle"
              fill={RED}
              fontFamily={fonts.dinCond}
              fontSize={142}
              style={STEADY_NUM_STYLE}
            >
              -2.3
            </text>
            <text x={444} y={754} textAnchor="end" fill={RED} fontFamily={fonts.cnSub} fontSize={25}>微亏</text>
          </g>

          {/* 第二拍：正当服务收入机械锁定。 */}
          <text x={570} y={420} fill={D.ink2} fontFamily={fonts.cnSub} fontSize={27}>1 号机 · 提供调节服务</text>
          <g opacity={1 - lock1}>
            <text x={574} y={488} fill={D.ink3} fontFamily={fonts.dinMed} fontSize={34}>原多赚 +60</text>
            <line x1={568} y1={476} x2={770} y2={476} stroke={RED} strokeWidth={3} />
          </g>
          <g opacity={lock1} transform={`translate(0 ${lerp(18, 0, lock1).toFixed(1)})`}>
            <text
              x={566}
              y={604}
              fill={GREEN}
              fontFamily={fonts.dinCond}
              fontSize={126}
              style={STEADY_NUM_STYLE}
            >
              +36.8
            </text>
            <path
              d="M558 484 V454 H872 V484 M558 626 V656 H872 V626"
              fill="none"
              stroke={GREEN}
              strokeWidth={3}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - lock1}
            />
            <text x={570} y={710} fill={GREEN} fontFamily={fonts.cnHeavy} fontSize={31}>正当增收</text>
            <text x={868} y={710} textAnchor="end" fill={D.ink3} fontFamily={fonts.cnReg} fontSize={21}>调量服务已结算</text>
          </g>

          {/* 第三拍：100 → 56，数字与费用面积同步压缩 44%。 */}
          <text x={112} y={858} fill={D.ink2} fontFamily={fonts.cnSub} fontSize={29}>用户多付电费</text>
          <text x={112} y={902} fill={D.ink3} fontFamily={fonts.cnReg} fontSize={22}>全时段分摊退潮</text>
          <text
            x={104}
            y={1200}
            fill={costLock > 0.98 ? D.ink : D.gold}
            fontFamily={fonts.dinCond}
            fontSize={258}
            style={STEADY_NUM_STYLE}
          >
            {cost}
          </text>
          <text x={116} y={1270} fill={D.ink3} fontFamily={fonts.cnReg} fontSize={22}>原规则 100 / 新规则 56</text>
          <line x1={612} y1={914} x2={612} y2={1348} stroke={D.line} strokeWidth={2} />
          <text x={664} y={952} fill={D.ink3} fontFamily={fonts.cnReg} fontSize={21}>费用面积</text>
          <line x1={656} y1={1240} x2={866} y2={1240} stroke={D.ink3} strokeWidth={2} />
          <rect
            x={676}
            y={1240 - cost * 2.2}
            width={176 * (cost / 100)}
            height={cost * 2.2}
            fill={costLock > 0.96 ? GREEN : D.gold}
            fillOpacity={0.78}
          />
          <path d="M660 1240 V1008 M660 1240 H860" fill="none" stroke={D.ink3} strokeWidth={1.5} />
          <g opacity={costLock}>
            <text x={656} y={1328} fill={GREEN} fontFamily={fonts.dinBlack} fontSize={56} style={STEADY_NUM_STYLE}>
              ↓44%
            </text>
            <text x={862} y={1382} textAnchor="end" fill={GREEN} fontFamily={fonts.cnSub} fontSize={23}>面积肉眼可见缩减</text>
          </g>
        </g>
      </svg>
      <ImpactBurst localT={burst2} recipe="I1" anchorX={0.27} anchorY={0.35} accentColor={RED} />
      <ImpactBurst localT={burstUsers} recipe="I2" anchorX={0.39} anchorY={0.57} accentColor={D.gold} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5-04 — Full-screen noon PV footage -> vector perspective curves      */
/* ------------------------------------------------------------------ */

const Shot04PvCurves: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - CUT.s04);
  const holdAt = clampRange(local * 0.52, 0, 6.4);
  const camera = lerp(1.075, 1, OUT(invLerp(0, 6.4, local)));
  const chartP = EDITORIAL(invLerp(21.30, 23.20, t));
  const pvP = OUT(invLerp(23.00, 26.40, t));
  const gridP = OUT(invLerp(29.853, 31.05, t));
  const labelP = OUT(invLerp(30.10, 31.15, t));
  const x0 = 110;
  const x1 = 870;
  const base = 1210;
  const height = 560;
  const noonBand = differenceBandPath(pvCurve, normGridCurve, 0.18, 0.64, x0, x1, base, height, true);
  const duskBand = differenceBandPath(pvCurve, normGridCurve, 0.64, 0.90, x0, x1, base, height, false);
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${camera.toFixed(4)})`, transformOrigin: '50% 42%' }}>
        <Video
          asset={media.s01aNoon}
          holdAt={holdAt}
          style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover', display: 'block' }}
        />
      </div>
      <div
        style={{
          ...FULL,
          background:
            'linear-gradient(180deg, rgba(11,13,16,.88) 0%, rgba(11,13,16,.30) 28%, rgba(11,13,16,.18) 52%, rgba(11,13,16,.88) 100%)',
        }}
      />
      <div style={{ ...FULL, background: D.bg, opacity: chartP * 0.76 }} />
      <SceneHeading
        index="05—04 / 光伏曲线整形"
        title="单峰出力 × 全网标准形状"
        note="中午冲顶、日落归零 / 实景逐步转为责任坐标"
        fonts={fonts}
        mode="dark"
        accent={D.gold}
        progress={OUT(invLerp(CUT.s04, CUT.s04 + 0.65, t))}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <marker id="a5-pv-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={8} markerHeight={8} orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={D.gold} />
          </marker>
        </defs>
        <g opacity={chartP} transform={`translate(0 ${lerp(34, 0, chartP).toFixed(1)})`}>
          {/* 透视坐标地坪，所有主线仍约束于安全区。 */}
          <g fill="none" stroke={D.line} strokeWidth={1.4}>
            {Array.from({ length: 9 }, (_, i) => {
              const x = lerp(x0, x1, i / 8);
              return <line key={i} x1={540} y1={390} x2={x} y2={base} strokeOpacity={0.62} />;
            })}
            {Array.from({ length: 7 }, (_, i) => {
              const y = 520 + i * 112;
              const inset = (base - y) * 0.095;
              return <line key={i} x1={x0 + inset} y1={y} x2={x1 - inset} y2={y} strokeOpacity={0.55} />;
            })}
          </g>
          <line x1={x0} y1={base} x2={x1} y2={base} stroke={D.ink3} strokeWidth={2} />
          {[0, 6, 12, 18, 24].map((hour) => {
            const x = lerp(x0, x1, hour / 24);
            return (
              <g key={hour}>
                <line x1={x} y1={base} x2={x} y2={base + 12} stroke={D.ink3} strokeWidth={2} />
                <text x={x} y={base + 46} textAnchor="middle" fill={D.ink2} fontFamily={fonts.dinMed} fontSize={21}>
                  {String(hour).padStart(2, '0')}:00
                </text>
              </g>
            );
          })}

          <path d={areaPath(pvCurve, x0, x1, base, height, pvP)} fill={D.gold} fillOpacity={0.20 * pvP} />
          <path d={noonBand} fill={D.gold} fillOpacity={0.24 * gridP} />
          <path d={duskBand} fill={RED} fillOpacity={0.40 * gridP} />
          <path
            d={curvePath(pvCurve, x0, x1, base, height, pvP)}
            fill="none"
            stroke={D.gold}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path
            d={curvePath(normGridCurve, x0, x1, base, height, gridP)}
            fill="none"
            stroke={TEAL}
            strokeWidth={4}
            strokeDasharray="0.018 0.014"
            pathLength={1}
            strokeDashoffset={(1 - gridP) * 0.08}
          />
          <g opacity={pvP}>
            <circle cx={lerp(x0, x1, 0.45)} cy={base - pvCurve(0.45) * height} r={9} fill={D.gold} />
            <path d="M452 620 V520 H350" fill="none" stroke={D.gold} strokeWidth={2} markerEnd="url(#a5-pv-arrow)" />
            <text x={154} y={498} fill={D.gold} fontFamily={fonts.cnHeavy} fontSize={30}>光伏单峰</text>
            <text x={154} y={540} fill={D.ink2} fontFamily={fonts.cnReg} fontSize={22}>中午冲顶 / 日落归零</text>
          </g>
          <g opacity={labelP}>
            <text x={134} y={780} fill={D.gold} fontFamily={fonts.cnSub} fontSize={25}>中午多出部分</text>
            <text x={134} y={818} fill={D.ink2} fontFamily={fonts.cnReg} fontSize={20}>形状不等于全网需求</text>
            <path d="M664 760 H842" stroke={RED} strokeWidth={3} />
            <text x={842} y={724} textAnchor="end" fill={RED} fontFamily={fonts.cnHeavy} fontSize={28}>傍晚缺口</text>
            <text x={842} y={800} textAnchor="end" fill={D.ink2} fontFamily={fonts.cnReg} fontSize={21}>需购调量补齐</text>
            <text x={870} y={1110} textAnchor="end" fill={TEAL} fontFamily={fonts.cnSub} fontSize={22}>全网标准曲线 M</text>
          </g>
          <g opacity={labelP}>
            <line x1={188} y1={1330} x2={892} y2={1330} stroke={TEAL} strokeWidth={2} />
            <rect x={186} y={1352} width={8} height={8} fill={TEAL} />
            <text x={540} y={1382} textAnchor="middle" fill={D.ink} fontFamily={fonts.cnSub} fontSize={30}>
              按全网形状交付 · 需购调量
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5-05 — Warm-paper polarity return, hidden costs become measurable    */
/* ------------------------------------------------------------------ */

const Shot05HiddenCost: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = t - CUT.s05;
  const enter = OUT(invLerp(0, 0.55, local));
  const gather = INOUT(invLerp(34.70, 38.35, t));
  const frame = MECH(invLerp(35.10, 38.25, t));
  const finalP = OUT(invLerp(37.70, 38.70, t));
  return (
    <div style={{ ...FULL, background: L.bg }}>
      <ArchitecturalGrid mode="light" />
      <SceneHeading
        index="05—05 / 成本显形"
        title="隐形成本，显形归位"
        note="不是凭空新增，而是把系统里的调节成本重新看见"
        fonts={fonts}
        mode="light"
        progress={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={enter}>
          {/* 网络连线不是装饰：微粒原先落在不同系统节点。 */}
          <g fill="none" stroke={L.line} strokeWidth={1.5} opacity={0.66}>
            {Array.from({ length: 14 }, (_, i) => {
              const x1 = 110 + ((i * 173) % 680);
              const y1 = 470 + ((i * 227) % 700);
              const x2 = 110 + (((i + 5) * 173) % 680);
              const y2 = 470 + (((i + 5) * 227) % 700);
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
          </g>
          <g opacity={1 - finalP}>
            <text x={540} y={422} textAnchor="middle" fill={L.alert} fontFamily={fonts.cnSub} fontSize={28}>
              散在系统各处的调节成本
            </text>
          </g>
          <g opacity={finalP}>
            <text x={540} y={422} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnHeavy} fontSize={29}>
              调节成本 · 定量归位
            </text>
          </g>

          <rect x={190} y={680} width={600} height={450} fill={L.surface1} fillOpacity={0.72 * frame} />
          <rect
            x={190}
            y={680}
            width={600}
            height={450}
            fill="none"
            stroke={L.accent}
            strokeWidth={4}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - frame}
          />
          <path d="M190 654 V632 H790 V654 M166 680 H144 V1130 H166" fill="none" stroke={L.accent} strokeWidth={2} opacity={frame} />
          <text x={490} y={620} textAnchor="middle" fill={L.ink3} fontFamily={fonts.cnReg} fontSize={20} opacity={frame}>
            可计量的成本边界
          </text>

          {Array.from({ length: 42 }, (_, i) => {
            const sx = 110 + ((i * 173) % 680);
            const sy = 470 + ((i * 227) % 700);
            const tx = 250 + (i % 7) * 80;
            const ty = 750 + Math.floor(i / 7) * 58;
            const delay = (i % 7) * 0.035;
            const p = smoothstep(invLerp(delay, Math.min(1, 0.82 + delay), gather));
            const x = lerp(sx, tx, p);
            const y = lerp(sy, ty, p);
            const r = lerp(5 + (i % 3), 8, p);
            return (
              <g key={i}>
                {p < 0.98 && (
                  <line x1={sx} y1={sy} x2={x} y2={y} stroke={L.alert} strokeOpacity={0.13 * (1 - p)} strokeWidth={1.5} />
                )}
                <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={L.alert} opacity={0.58 + p * 0.34} />
              </g>
            );
          })}

          <g opacity={finalP}>
            <rect x={312} y={866} width={356} height={100} fill={L.bg} stroke={L.line} />
            <text x={490} y={930} textAnchor="middle" fill={L.ink} fontFamily={fonts.cnHeavy} fontSize={37}>
              成本从未消失
            </text>
            <text x={490} y={1212} textAnchor="middle" fill={L.ink} fontFamily={fonts.cnHeavy} fontSize={39}>
              显形 · 计量 · 归属
            </text>
            <text x={490} y={1264} textAnchor="middle" fill={L.ink2} fontFamily={fonts.cnReg} fontSize={24}>
              从系统暗处回到责任主体账面
            </text>
            <line x1={230} y1={1322} x2={750} y2={1322} stroke={L.line} strokeWidth={2} />
            <text x={490} y={1376} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnSub} fontSize={25}>
              可比较，才有真正的降本动力
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5-06 — Three equal-width decision channels and lowest-cost pointer   */
/* ------------------------------------------------------------------ */

const PathIcon: React.FC<{ kind: number; cx: number; cy: number; color: string; progress: number }> = ({
  kind,
  cx,
  cy,
  color,
  progress,
}) => {
  const p = clamp01(progress);
  if (kind === 0) {
    return (
      <g stroke={color} fill="none" strokeWidth={4} opacity={p}>
        <rect x={cx - 60} y={cy - 34} width={112} height={68} rx={4} />
        <path d={`M${cx + 52} ${cy - 15} H${cx + 64} V${cy + 15} H${cx + 52}`} />
        {[0, 1, 2].map((i) => (
          <rect
            key={i}
            x={cx - 46 + i * 31}
            y={cy - 20}
            width={22}
            height={40}
            fill={color}
            fillOpacity={0.28 + i * 0.2}
            stroke="none"
            transform={`translate(0 ${(1 - p) * 12})`}
          />
        ))}
        <path d={`M${cx - 12} ${cy - 48} L${cx - 28} ${cy - 4} H${cx - 5} L${cx - 20} ${cy + 42} L${cx + 22} ${cy - 14} H${cx - 2} Z`} fill={color} stroke="none" />
      </g>
    );
  }
  if (kind === 1) {
    return (
      <g stroke={color} fill="none" strokeWidth={5} opacity={p}>
        <path d={`M${cx - 70} ${cy + 10} C${cx - 38} ${cy - 62} ${cx + 40} ${cy - 62} ${cx + 68} ${cy + 4}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <path d={`M${cx + 68} ${cy - 10} C${cx + 38} ${cy + 62} ${cx - 40} ${cy + 62} ${cx - 68} ${cy - 4}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <path d={`M${cx + 46} ${cy - 4} L${cx + 70} ${cy + 6} L${cx + 60} ${cy - 20}`} />
        <path d={`M${cx - 46} ${cy + 4} L${cx - 70} ${cy - 6} L${cx - 60} ${cy + 20}`} />
        <circle cx={cx} cy={cy} r={19} fill={color} stroke="none" />
        <text x={cx} y={cy + 8} textAnchor="middle" fill={L.accentInk} fontSize={22} fontFamily="sans-serif" stroke="none">R</text>
      </g>
    );
  }
  return (
    <g stroke={color} fill="none" strokeWidth={3.5} opacity={p}>
      {[
        { x: cx - 60, y: cy - 42, label: '风' },
        { x: cx + 60, y: cy - 42, label: '光' },
        { x: cx - 60, y: cy + 42, label: '水' },
        { x: cx + 60, y: cy + 42, label: '火' },
      ].map((node, i) => (
        <g key={i}>
          <line x1={node.x} y1={node.y} x2={cx} y2={cy} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <circle cx={node.x} cy={node.y} r={24} fill={L.bg} />
          <text x={node.x} y={node.y + 8} textAnchor="middle" fill={color} stroke="none" fontSize={22} fontFamily="sans-serif">{node.label}</text>
        </g>
      ))}
      <circle cx={cx} cy={cy} r={28} fill={color} />
      <path d={`M${cx - 12} ${cy} H${cx + 12} M${cx} ${cy - 12} V${cy + 12}`} stroke={L.accentInk} strokeWidth={5} />
    </g>
  );
};

const Shot06Decision: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const enter = OUT(invLerp(CUT.s06, CUT.s06 + 0.55, t));
  const laneStarts = [40.00, 42.854, 46.570];
  const costStarts = [42.95, 44.20, 46.92];
  const costs = [0.92, 0.46, 0.68];
  const names = ['自建配储', '市场购买调量', '多能打捆协同'];
  const descriptors = ['电池充放 / 自己补缺口', '交易弧线 / 直接买服务', '风光水火 / 内部互补'];
  const qualitative = ['测算偏高', '当前最低', '测算居中'];
  const laneP = laneStarts.map((start) => EDITORIAL(invLerp(start, start + 0.68, t)));
  const costP = costStarts.map((start) => OUT(invLerp(start, start + 0.82, t)));
  const pointerP = INOUT(invLerp(47.35, 48.30, t));
  const pointerX = lerp(203, 490, pointerP);
  const stampP = SNAP(invLerp(48.28, 48.78, t));
  const x0 = 110;
  const x1 = 870;
  const base = 590;
  const chartH = 190;
  const duskBand = differenceBandPath(pvCurve, normGridCurve, 0.64, 0.90, x0, x1, base, chartH, false);
  return (
    <div style={{ ...FULL, background: L.bg }}>
      <ArchitecturalGrid mode="light" />
      <SceneHeading
        index="05—06 / 决策树仪表"
        title="三条路径 · 自由比选"
        note="聚焦 18:00–20:00 傍晚两小时红色缺口"
        fonts={fonts}
        mode="light"
        progress={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <marker id="a5-decision-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={8} markerHeight={8} orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill={L.accent} />
          </marker>
        </defs>
        <g opacity={enter}>
          <path d={duskBand} fill={L.alert} fillOpacity={0.38} />
          <path d={curvePath(normGridCurve, x0, x1, base, chartH, 1, 72)} fill="none" stroke={L.accent} strokeWidth={3} strokeDasharray="8 8" />
          <path d={curvePath(pvCurve, x0, x1, base, chartH, 1, 72)} fill="none" stroke={L.gold} strokeWidth={4} />
          <line x1={x0} y1={base} x2={x1} y2={base} stroke={L.ink3} strokeWidth={1.5} />
          <path d="M680 388 V366 H743 V388" fill="none" stroke={L.alert} strokeWidth={3} />
          <text x={762} y={386} fill={L.alert} fontFamily={fonts.dinBold} fontSize={21}>18:00–20:00</text>
          <path d="M712 388 V636" stroke={L.alert} strokeWidth={2} strokeDasharray="5 8" opacity={0.55} />
          <text x={112} y={394} fill={L.ink2} fontFamily={fonts.cnReg} fontSize={21}>缺口先定量，方案再比价</text>

          {/* 三条等宽通道：无刻度卡片，仅以制图分栏和测算条比较。 */}
          {[72, 359, 646].map((x) => (
            <line key={x} x1={x} y1={680} x2={x} y2={1230} stroke={L.line} strokeWidth={1.5} />
          ))}
          <line x1={908} y1={680} x2={908} y2={1230} stroke={L.line} strokeWidth={1.5} />
          <line x1={72} y1={680} x2={908} y2={680} stroke={L.ink3} strokeWidth={2} />
          <line x1={72} y1={1230} x2={908} y2={1230} stroke={L.ink3} strokeWidth={2} />

          {[0, 1, 2].map((i) => {
            const x = [72, 359, 646][i];
            const cx = x + 131;
            const selected = i === 1 && pointerP > 0.94;
            const barColor = selected ? L.accent : i === 0 ? L.alert : L.gold;
            return (
              <g key={i} opacity={laneP[i]} transform={`translate(0 ${lerp(26, 0, laneP[i]).toFixed(1)})`}>
                <text x={x + 20} y={724} fill={L.ink3} fontFamily={fonts.dinBold} fontSize={19}>0{i + 1}</text>
                <PathIcon kind={i} cx={cx} cy={798} color={selected ? L.accent : L.ink2} progress={laneP[i]} />
                <text x={cx} y={906} textAnchor="middle" fill={selected ? L.accent : L.ink} fontFamily={fonts.cnHeavy} fontSize={i === 2 ? 28 : 30}>
                  {names[i]}
                </text>
                <text x={cx} y={950} textAnchor="middle" fill={L.ink2} fontFamily={fonts.cnReg} fontSize={19}>
                  {descriptors[i]}
                </text>
                <text x={x + 22} y={1020} fill={L.ink3} fontFamily={fonts.cnReg} fontSize={19}>测算成本条</text>
                <rect x={x + 22} y={1052} width={218} height={18} fill={L.surface2} />
                <rect x={x + 22} y={1052} width={218 * costs[i] * costP[i]} height={18} fill={barColor} />
                <line x1={x + 22} y1={1090} x2={x + 240} y2={1090} stroke={L.line} />
                <text x={cx} y={1152} textAnchor="middle" fill={selected ? L.accent : L.ink2} fontFamily={fonts.cnSub} fontSize={24}>
                  {qualitative[i]}
                </text>
                {selected && (
                  <text x={cx} y={1198} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnHeavy} fontSize={22}>最优锁定</text>
                )}
              </g>
            );
          })}

          <g opacity={pointerP} transform={`translate(${pointerX.toFixed(2)} 650)`}>
            <path d="M-15 -12 H15 L0 12 Z" fill={L.accent} />
            <line x1={0} y1={-30} x2={0} y2={-12} stroke={L.accent} strokeWidth={4} />
          </g>
          <g opacity={stampP} transform={`translate(540 1320) rotate(${lerp(-7, -2, stampP).toFixed(2)}) scale(${lerp(1.18, 1, stampP).toFixed(3)})`}>
            <rect x={-238} y={-42} width={476} height={84} fill={L.bg} stroke={L.accent} strokeWidth={4} />
            <rect x={-228} y={-32} width={456} height={64} fill="none" stroke={L.accent} strokeWidth={1.5} />
            <text x={0} y={13} textAnchor="middle" fill={L.accent} fontFamily={fonts.cnHeavy} fontSize={34} letterSpacing={3}>
              哪条便宜走哪条
            </text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 5-07 — Dark three-storey architectural section, voice-led reveals    */
/* ------------------------------------------------------------------ */

interface FloorRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const FloorShell: React.FC<{
  rect: FloorRect;
  reveal: number;
  active: boolean;
  accent: string;
  children: React.ReactNode;
}> = ({ rect, reveal, active, accent, children }) => {
  const { x, y, w, h } = rect;
  const d = 30;
  return (
    <g opacity={reveal * (active ? 1 : 0.34)} transform={`translate(0 ${lerp(38, 0, reveal).toFixed(1)})`}>
      <polygon points={`${x},${y} ${x + d},${y - 21} ${x + w + d},${y - 21} ${x + w},${y}`} fill={D.surface2} stroke={accent} strokeWidth={active ? 2.5 : 1} />
      <polygon points={`${x + w},${y} ${x + w + d},${y - 21} ${x + w + d},${y + h - 21} ${x + w},${y + h}`} fill="#0E1217" stroke={accent} strokeWidth={active ? 2.5 : 1} />
      <rect x={x} y={y} width={w} height={h} fill={active ? D.surface1 : '#0E1115'} stroke={accent} strokeWidth={active ? 3 : 1.2} />
      <line x1={x} y1={y + h - 12} x2={x + w} y2={y + h - 12} stroke={accent} strokeWidth={active ? 5 : 2} />
      {children}
    </g>
  );
};

const LayerOneContent: React.FC<{ rect: FloorRect; fonts: FontPack; active: boolean }> = ({ rect, fonts, active }) => {
  const { x, y, w, h } = rect;
  const head = h * 0.26;
  const bodyH = h - head;
  const titleSize = clampRange(h * 0.105, 23, 38);
  const bodySize = clampRange(h * 0.088, 20, 29);
  const curveX0 = x + 30;
  const curveX1 = x + 252;
  const curveBase = y + h - 28;
  const curveH = Math.max(58, bodyH - 58);
  return (
    <g>
      <text x={x + 28} y={y + head * 0.67} fill={active ? D.ink : D.ink2} fontFamily={fonts.cnSub} fontSize={titleSize}>
        普通用电主体 · 支付方
      </text>
      <text x={x + w - 26} y={y + head * 0.64} textAnchor="end" fill={D.cyan} fontFamily={fonts.dinBold} fontSize={20}>01 / M</text>
      <line x1={x + 28} y1={y + head} x2={x + w - 28} y2={y + head} stroke={D.line} />
      <path d={curvePath(normGridCurve, curveX0, curveX1, curveBase, curveH, 1, 56)} fill="none" stroke={D.cyan} strokeWidth={4} />
      <path d={areaPath(normGridCurve, curveX0, curveX1, curveBase, curveH, 1, 56)} fill={D.cyan} fillOpacity={0.10} />
      <text x={(curveX0 + curveX1) / 2} y={y + head + 30} textAnchor="middle" fill={D.cyan} fontFamily={fonts.dinBold} fontSize={20}>标准形状 M</text>
      <text x={x + 300} y={y + head + bodyH * 0.24} fill={D.ink2} fontFamily={fonts.cnReg} fontSize={bodySize}>定义标准形状 M</text>
      <text x={x + 300} y={y + head + bodyH * 0.55} fill={D.ink} fontFamily={fonts.cnSub} fontSize={bodySize}>支付购买「电力互替品」</text>
      <text x={x + 300} y={y + head + bodyH * 0.85} fill={D.cyan} fontFamily={fonts.cnSub} fontSize={bodySize}>→ 换来稳定供电</text>
    </g>
  );
};

const LayerTwoContent: React.FC<{ rect: FloorRect; fonts: FontPack; active: boolean }> = ({ rect, fonts, active }) => {
  const { x, y, w, h } = rect;
  const head = h * 0.24;
  const mainSize = clampRange(h * 0.30, 66, 96);
  const arrowY = y + head + (h - head) * 0.42;
  return (
    <g>
      <text x={x + 28} y={y + head * 0.67} fill={active ? D.ink : D.ink2} fontFamily={fonts.cnSub} fontSize={clampRange(h * 0.105, 24, 37)}>
        供电主体 · 交付替量
      </text>
      <text x={x + w - 26} y={y + head * 0.64} textAnchor="end" fill={D.gold} fontFamily={fonts.dinBold} fontSize={20}>02 / E + R</text>
      <line x1={x + 28} y1={y + head} x2={x + w - 28} y2={y + head} stroke={D.line} />
      <text x={x + 38} y={y + head + mainSize} fill={D.gold} fontFamily={fonts.cnHeavy} fontSize={mainSize}>替量</text>
      <text x={x + 42} y={y + h - 32} fill={D.ink2} fontFamily={fonts.cnReg} fontSize={21}>主交付 · 能量价值</text>
      <path d={`M${x + 330} ${arrowY} H${x + w - 44}`} stroke={TEAL} strokeWidth={5} markerEnd="url(#a5-layer-arrow)" />
      <text x={x + 340} y={arrowY - 38} fill={D.ink2} fontFamily={fonts.cnReg} fontSize={21}>灵活有余</text>
      <text x={x + 340} y={arrowY + 50} fill={TEAL} fontFamily={fonts.cnSub} fontSize={25}>对外出售调量</text>
      <rect x={x + 340} y={arrowY + 76} width={Math.min(220, w - 390)} height={10} fill={TEAL} fillOpacity={0.5} />
    </g>
  );
};

const LayerThreeContent: React.FC<{ rect: FloorRect; fonts: FontPack; t: number }> = ({ rect, fonts, t }) => {
  const { x, y, w } = rect;
  const operationP = OUT(invLerp(65.281, 66.10, t));
  const zeroP = MECH(invLerp(60.601, 61.18, t));
  const flow = (t * 0.42) % 1;
  return (
    <g>
      <text x={x + 28} y={y + 46} fill={D.ink} fontFamily={fonts.cnSub} fontSize={29}>
        调节主体 · 储能 / 可调负荷 / 聚合商
      </text>
      <text x={x + w - 26} y={y + 44} textAnchor="end" fill={TEAL} fontFamily={fonts.dinBold} fontSize={20}>03 / R</text>
      <line x1={x + 28} y1={y + 68} x2={x + w - 28} y2={y + 68} stroke={D.line} />
      <g opacity={zeroP} transform={`translate(0 ${lerp(16, 0, zeroP).toFixed(1)})`}>
        <text x={x + 32} y={y + 137} fill={D.ink} fontFamily={fonts.dinBlack} fontSize={45} style={STEADY_NUM_STYLE}>
          净发电量 = 0
        </text>
      </g>
      <text x={x + w - 32} y={y + 132} textAnchor="end" fill={RED} fontFamily={fonts.cnSub} fontSize={28} opacity={operationP}>
        不提供替量
      </text>

      {/* 低谷蓝块充电 → 高峰金块放电。 */}
      <g opacity={operationP}>
        <rect x={x + 36} y={y + 190} width={146} height={102} fill={D.cyan} fillOpacity={0.28} stroke={D.cyan} strokeWidth={3} />
        <rect x={x + 50} y={y + 272 - 58 * operationP} width={118} height={58 * operationP} fill={D.cyan} />
        <text x={x + 109} y={y + 328} textAnchor="middle" fill={D.cyan} fontFamily={fonts.cnSub} fontSize={23}>低谷充电</text>
        <path d={`M${x + 198} ${y + 241} H${x + 256}`} stroke={D.ink2} strokeWidth={3} markerEnd="url(#a5-layer-arrow)" />
        <rect x={x + 276} y={y + 190} width={146} height={102} fill={D.gold} fillOpacity={0.24} stroke={D.gold} strokeWidth={3} />
        <rect x={x + 290} y={y + 204} width={118} height={74 * operationP} fill={D.gold} />
        <text x={x + 349} y={y + 328} textAnchor="middle" fill={D.gold} fontFamily={fonts.cnSub} fontSize={23}>高峰放电</text>
        <circle cx={lerp(x + 202, x + 250, flow)} cy={y + 241} r={5} fill={D.gold} />

        {/* 可调负荷把功率从高峰移向低谷，净能量仍为零。 */}
        <path d={`M${x + 472} ${y + 274} C${x + 502} ${y + 190} ${x + 548} ${y + 190} ${x + 580} ${y + 274} S${x + 646} ${y + 338} ${x + 674} ${y + 252}`} fill="none" stroke={D.ink3} strokeWidth={3} />
        <path d={`M${x + 472} ${y + 274} C${x + 514} ${y + 306} ${x + 548} ${y + 306} ${x + 580} ${y + 274} S${x + 634} ${y + 214} ${x + 674} ${y + 252}`} fill="none" stroke={TEAL} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - operationP} />
        <text x={x + 574} y={y + 356} textAnchor="middle" fill={TEAL} fontFamily={fonts.cnReg} fontSize={21}>负荷转移波形</text>
      </g>

      <line x1={x + 30} y1={y + 382} x2={x + w - 30} y2={y + 382} stroke={D.line} />
      <g opacity={operationP}>
        <text x={x + 34} y={y + 435} fill={D.ink2} fontFamily={fonts.cnReg} fontSize={23}>低充高放 + 负荷转移</text>
        <text x={x + 348} y={y + 440} fill={D.ink} fontFamily={fonts.cnSub} fontSize={25}>专门产出</text>
        <text x={x + w - 36} y={y + 448} textAnchor="end" fill={TEAL} fontFamily={fonts.cnHeavy} fontSize={58}>调量</text>
      </g>
    </g>
  );
};

const Shot07Roles: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const enter = OUT(invLerp(CUT.s07, CUT.s07 + 0.48, t));
  const reveal1 = EDITORIAL(invLerp(50.572, 51.30, t));
  const reveal2 = EDITORIAL(invLerp(56.879, 57.58, t));
  const reveal3 = EDITORIAL(invLerp(60.601, 61.36, t));
  const focus2 = INOUT(invLerp(56.35, 57.16, t));
  const focus3 = INOUT(invLerp(60.10, 60.98, t));
  const rect1: FloorRect = {
    x: lerp(lerp(120, 150, focus2), 170, focus3),
    y: lerp(lerp(500, 360, focus2), 330, focus3),
    w: lerp(lerp(700, 660, focus2), 620, focus3),
    h: lerp(lerp(380, 240, focus2), 200, focus3),
  };
  const rect2: FloorRect = {
    x: lerp(120, 150, focus3),
    y: lerp(680, 600, focus3),
    w: lerp(700, 660, focus3),
    h: lerp(370, 250, focus3),
  };
  const rect3: FloorRect = { x: 110, y: 875, w: 720, h: 485 };
  const layer2Active = t >= 56.879 && t < 60.601;
  const layer3Active = t >= 60.601;
  const note = t < 56.879
    ? '01 普通用电主体 · 支付方 / 定义标准形状 M'
    : t < 60.601
      ? '02 供电主体 · 交付替量 / 灵活有余出售调量'
      : '03 调节主体 · 净发电量 = 0 / 专门产出调量';
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, background: `radial-gradient(ellipse at 52% 50%, #142129 0%, ${D.bg} 68%)` }} />
      <ArchitecturalGrid mode="dark" perspective />
      <SceneHeading
        index="05—07 / 市场主体三层剖面"
        title="三类主体 · 各就其位"
        note={note}
        fonts={fonts}
        mode="dark"
        accent={layer3Active ? TEAL : layer2Active ? D.gold : D.cyan}
        progress={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <marker id="a5-layer-arrow" viewBox="0 0 12 12" refX={10} refY={6} markerWidth={10} markerHeight={10} orient="auto">
            <path d="M0 0 L12 6 L0 12 Z" fill={TEAL} />
          </marker>
        </defs>
        <g opacity={enter}>
          <line x1={86} y1={348} x2={86} y2={1360} stroke={D.line} strokeWidth={2} />
          <text x={74} y={404} fill={D.cyan} fontFamily={fonts.dinBold} fontSize={22} opacity={reveal1}>01</text>
          <text x={74} y={680} fill={D.gold} fontFamily={fonts.dinBold} fontSize={22} opacity={reveal2}>02</text>
          <text x={74} y={966} fill={TEAL} fontFamily={fonts.dinBold} fontSize={22} opacity={reveal3}>03</text>

          <FloorShell rect={rect1} reveal={reveal1} active={t < 56.879} accent={D.cyan}>
            <LayerOneContent rect={rect1} fonts={fonts} active={t < 56.879} />
          </FloorShell>
          {t >= 56.879 && (
            <FloorShell rect={rect2} reveal={reveal2} active={layer2Active} accent={D.gold}>
              <LayerTwoContent rect={rect2} fonts={fonts} active={layer2Active} />
            </FloorShell>
          )}
          {t >= 60.601 && (
            <FloorShell rect={rect3} reveal={reveal3} active={layer3Active} accent={TEAL}>
              <LayerThreeContent rect={rect3} fonts={fonts} t={t} />
            </FloorShell>
          )}
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root — polarity is always identical to the visible shot background  */
/* ------------------------------------------------------------------ */

export const Act05Scene: React.FC<Act05SceneProps> = ({ t, fonts, media, captionT, captions }) => {
  const time = clampRange(t, 0, CUT.tail);
  const isLightWorld = time < CUT.s03 || (time >= CUT.s05 && time < CUT.s07);
  const darkLedgerWipe = invLerp(CUT.s03, CUT.s03 + 0.30, time);
  const warmCostWipe = invLerp(CUT.s05, CUT.s05 + 0.30, time);
  const darkRolesWipe = invLerp(CUT.s07, CUT.s07 + 0.30, time);

  return (
    <div
      style={{ ...FULL, background: isLightWorld ? L.bg : D.bg }}
      data-world={isLightWorld ? 'light' : 'dark'}
      data-act05-time={time.toFixed(3)}
    >
      {time < CUT.s02 && <Shot01Recompute t={time} fonts={fonts} />}
      {time >= CUT.s02 && time < CUT.s03 + 0.30 && <Shot02ClosedLoop t={time} fonts={fonts} />}
      {time >= CUT.s03 && time < CUT.s04 && (
        <div style={{ ...FULL, clipPath: darkLedgerWipe >= 1 ? undefined : polarityWipeClip(darkLedgerWipe) }}>
          <Shot03Ledger t={time} fonts={fonts} />
        </div>
      )}
      {time >= CUT.s04 && time < CUT.s05 + 0.30 && <Shot04PvCurves t={time} fonts={fonts} media={media} />}
      {time >= CUT.s05 && time < CUT.s06 && (
        <div style={{ ...FULL, clipPath: warmCostWipe >= 1 ? undefined : polarityWipeClip(warmCostWipe) }}>
          <Shot05HiddenCost t={time} fonts={fonts} />
        </div>
      )}
      {time >= CUT.s06 && time < CUT.s07 + 0.30 && <Shot06Decision t={time} fonts={fonts} />}
      {time >= CUT.s07 && (
        <div style={{ ...FULL, clipPath: darkRolesWipe >= 1 ? undefined : polarityWipeClip(darkRolesWipe) }}>
          <Shot07Roles t={time} fonts={fonts} />
        </div>
      )}

      <PaperGrainOverlay mode={isLightWorld ? 'light' : 'dark'} />
      <div style={{ position: 'absolute', inset: 0, zIndex: 200, pointerEvents: 'none' }}>
        <CaptionStrip
          t={captionT ?? t}
          cues={captions ?? V8_ACT5_CAPTIONS}
          mode={isLightWorld ? 'light' : 'dark'}
          fonts={fonts}
        />
      </div>
    </div>
  );
};

export default Act05Scene;

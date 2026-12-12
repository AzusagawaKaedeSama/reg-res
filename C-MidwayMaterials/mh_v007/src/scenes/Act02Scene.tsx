// Act 2 — 电价机制溯源 / 双轨交织 / 三重症结 / 储能困局
// 1080×1920 · 60 fps · all motion is a pure function of local seconds.
import React from 'react';
import { Video } from '@motionharness/sdk';
import {
  FontPack,
  MediaPack,
  SAFE,
  STEADY_NUM_STYLE,
  W,
  H,
  WORLD,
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
  scrambleNumber,
  staggerP,
} from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V8_ACT2_S, V8_ACT2_CAPTIONS } from '../lib/timeline_full_v8';
import {
  PaperGrainOverlay,
  CaptionStrip,
  ImpactBurst,
} from '../components/EditorialComponents';

export interface Act02SceneProps {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
}

const D = WORLD.dark;
const L = WORLD.light;
const GOLD = D.gold;
const CYAN = D.cyan;
const ALERT = D.accent;
const S = V8_ACT2_S;
const H3_MAX = 6.4;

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

const layer = (z: number): React.CSSProperties => ({ ...FULL, zIndex: z });
const clampRange = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);
const numStyle = (family: string): React.CSSProperties => ({
  ...STEADY_NUM_STYLE,
  fontFamily: family,
  fontVariantNumeric: 'tabular-nums lining-nums',
});

function useStableId(prefix: string): string {
  return `${prefix}-${React.useId().replace(/:/g, '')}`;
}

function polar(cx: number, cy: number, r: number, degrees: number): [number, number] {
  const a = (degrees * Math.PI) / 180;
  return [cx + Math.sin(a) * r, cy - Math.cos(a) * r];
}

type ShotProps = { t: number; fonts: FontPack };
type MediaShotProps = ShotProps & { media: MediaPack };

/* ------------------------------------------------------------------ */
/* Shared editorial grammar                                            */
/* ------------------------------------------------------------------ */

const SceneHeader: React.FC<{
  kicker: string;
  title: string;
  note?: string;
  fonts: FontPack;
  mode?: 'dark' | 'light';
  accent?: string;
  p?: number;
}> = ({ kicker, title, note, fonts, mode = 'dark', accent = GOLD, p = 1 }) => {
  const palette = mode === 'light' ? L : D;
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE.x,
        top: 130,
        width: SAFE.w,
        zIndex: 20,
        opacity: p,
        transform: `translateY(${lerp(22, 0, OUT(p))}px)`,
        pointerEvents: 'none',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
        <span style={{ width: 38, height: 4, background: accent }} />
        <span
          style={{
            fontFamily: fonts.dinBold,
            fontSize: 18,
            lineHeight: '22px',
            letterSpacing: '0.18em',
            color: mode === 'light' ? L.ink3 : D.ink3,
            ...STEADY_NUM_STYLE,
          }}
        >
          {kicker}
        </span>
      </div>
      <div
        style={{
          fontFamily: displayFont(mode, fonts),
          fontSize: 58,
          lineHeight: '68px',
          letterSpacing: '-0.015em',
          color: palette.ink,
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </div>
      {note && (
        <div
          style={{
            marginTop: 10,
            fontFamily: mode === 'light' ? fonts.cnReg : fonts.cnSub,
            fontSize: 24,
            lineHeight: '32px',
            color: palette.ink2,
            whiteSpace: 'nowrap',
          }}
        >
          {note}
        </div>
      )}
    </div>
  );
};

const ArchitecturalGrid: React.FC<{ t: number; mode?: 'dark' | 'light' }> = ({ t, mode = 'dark' }) => {
  const color = mode === 'light' ? L.line : D.line;
  const scanY = 360 + ((t * 43) % 980);
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth={1} opacity={mode === 'light' ? 0.33 : 0.30}>
        {[72, 277, 490, 703, 908].map((x) => <line key={x} x1={x} y1={330} x2={x} y2={1420} />)}
        {[360, 620, 880, 1140, 1420].map((y) => <line key={y} x1={72} y1={y} x2={908} y2={y} />)}
        <path d="M72 348 V330 H90 M890 330 H908 V348 M72 1402 V1420 H90 M890 1420 H908 V1402" />
      </g>
      <line x1={72} y1={scanY} x2={908} y2={scanY} stroke={mode === 'light' ? L.accent : CYAN} strokeWidth={1} opacity={0.10} />
      <g fill={color} opacity={0.48}>
        {Array.from({ length: 25 }, (_, i) => <rect key={i} x={72 + i * 34.8} y={1416} width={1} height={i % 6 === 0 ? 8 : 4} />)}
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* 2-01 · 0.000–4.116 · 24 小时机械电价问号时钟                        */
/* ------------------------------------------------------------------ */

const Shot01PriceClock: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = Math.max(0, t - S.s01.start);
  const enter = EDITORIAL(invLerp(0, 0.55, local));
  const cx = 490;
  const cy = 860;
  const handAngle = -32 + local * 47;
  const [hx, hy] = polar(cx, cy, 245, handAngle);
  const tickAngle = Math.floor(local * 8);
  const bid = 0.356 + 0.034 * Math.sin(tickAngle * 0.83) + 0.009 * Math.cos(tickAngle * 1.71);
  return (
    <div style={{ ...FULL, background: `radial-gradient(ellipse at 45% 46%, #161D24 0%, ${D.bg} 66%)` }}>
      <ArchitecturalGrid t={local} />
      <SceneHeader
        kicker="02 / PRICE FORMATION"
        title="24 小时清算时钟"
        note="机械刻度逐格点亮 · 出价持续刷新"
        fonts={fonts}
        p={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <radialGradient id="a2-clock-core" cx="42%" cy="36%" r="70%">
            <stop offset="0%" stopColor="#202932" />
            <stop offset="72%" stopColor="#10151A" />
            <stop offset="100%" stopColor="#090C0F" />
          </radialGradient>
        </defs>
        <g transform={`translate(${lerp(0, 0, enter)} ${lerp(34, 0, enter)})`} opacity={enter}>
          <circle cx={cx + 12} cy={cy + 20} r={330} fill="#000000" opacity={0.20} filter="blur(18px)" />
          <circle cx={cx} cy={cy} r={328} fill="url(#a2-clock-core)" stroke={D.line} strokeWidth={2} />
          <circle cx={cx} cy={cy} r={272} fill="none" stroke={D.ink3} strokeOpacity={0.18} strokeWidth={1} />
          <circle
            cx={cx}
            cy={cy}
            r={309}
            fill="none"
            stroke={CYAN}
            strokeOpacity={0.28}
            strokeWidth={3}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - OUT(invLerp(0.08, 1.48, local))}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
          {Array.from({ length: 24 }, (_, i) => {
            const p = staggerP(local, i, 0.038, 0.32, MECH);
            const a = i * 15;
            const [x1, y1] = polar(cx, cy, i % 6 === 0 ? 270 : 281, a);
            const [x2, y2] = polar(cx, cy, 306, a);
            const active = i / 24 <= ((local * 5.2) % 24) / 24;
            return (
              <g key={i} opacity={0.16 + 0.84 * p}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={active ? GOLD : D.ink2} strokeWidth={i % 6 === 0 ? 6 : 3} />
                <circle cx={x2} cy={y2} r={i % 6 === 0 ? 4 : 2} fill={active ? GOLD : D.ink3} />
              </g>
            );
          })}
          {[
            ['00', 0], ['06', 90], ['12', 180], ['18', 270],
          ].map(([label, angle]) => {
            const [x, y] = polar(cx, cy, 242, Number(angle));
            return <text key={label} x={x} y={y + 8} textAnchor="middle" fill={D.ink3} fontSize={22} style={numStyle(fonts.dinMed)}>{label}</text>;
          })}
          <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={GOLD} strokeWidth={3} strokeOpacity={0.76} />
          <circle cx={hx} cy={hy} r={11} fill={D.bg} stroke={GOLD} strokeWidth={4} />
          <circle cx={hx} cy={hy} r={22} fill="none" stroke={GOLD} strokeOpacity={0.24 + 0.12 * Math.sin(local * 7)} strokeWidth={2} />
          <circle cx={cx} cy={cy} r={178} fill={D.bg} fillOpacity={0.91} stroke={D.line} strokeWidth={1.5} />
          <text x={cx} y={cy - 40} textAnchor="middle" fill={D.ink} fontSize={62} fontFamily={displayFont('dark', fonts)} letterSpacing="-0.02em">电价怎么来的？</text>
          <text x={cx} y={cy + 32} textAnchor="middle" fill={D.ink3} fontSize={20} fontFamily={fonts.cnReg} letterSpacing="0.12em">实时清算出价</text>
          <text x={cx} y={cy + 103} textAnchor="middle" fill={GOLD} fontSize={52} style={numStyle(fonts.dinBold)}>{bid.toFixed(3)}</text>
          <text x={cx} y={cy + 137} textAnchor="middle" fill={D.ink3} fontSize={18} fontFamily={fonts.cnReg}>元 / kWh</text>
        </g>
        <g opacity={enter} fontFamily={fonts.dinMed} fontSize={18} fill={D.ink3} style={STEADY_NUM_STYLE}>
          <text x={72} y={1368}>T+1 / HOURLY</text>
          <text x={908} y={1368} textAnchor="end">24 TICKS · ONE CLEARING PRICE</text>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2-02 · 4.116–9.860 · Merit-Order 阶梯出清 → 新能源错位                */
/* ------------------------------------------------------------------ */

const renewableWave = (u: number): number => {
  const triangle = Math.abs(((u * 5.0) % 1) * 2 - 1);
  return 0.16 + 0.68 * triangle + 0.09 * Math.sin(u * Math.PI * 18);
};

const Shot02MeritOrder: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = Math.max(0, t - S.s02.start);
  const enter = EDITORIAL(invLerp(S.s02.start, S.s02.start + 0.38, t));
  const demandP = MECH(invLerp(S.s02.start + 1.15, S.s02.start + 1.85, t));
  const clearP = OUT(invLerp(S.s02.start + 1.70, S.s02.start + 2.35, t));
  const renewP = EDITORIAL(invLerp(6.796, 7.30, t));
  const base = 1040;
  const priceY = 694;
  const demandX = 700;
  const heights = [170, 225, 285, 345, 405, 465, 525, 585];
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <ArchitecturalGrid t={local} />
      <SceneHeader
        kicker="MERIT-ORDER / 1H"
        title="集中优化 · 统一出清"
        note="报价由低到高，需求垂线切出同一价格"
        fonts={fonts}
        p={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={enter}>
          <text x={72} y={374} fill={D.ink3} fontSize={19} fontFamily={fonts.cnReg}>按小时统一出清价</text>
          <text x={908} y={386} textAnchor="end" fill={GOLD} fontSize={48} style={numStyle(fonts.dinBold)}>0.412 <tspan fontSize={21} fill={D.ink3}>元/kWh</tspan></text>
          <line x1={96} y1={base} x2={870} y2={base} stroke={D.ink3} strokeWidth={1.5} />
          <line x1={96} y1={440} x2={96} y2={base} stroke={D.ink3} strokeWidth={1.5} />
          {heights.map((height, i) => {
            const p = staggerP(local, i, 0.10, 0.62, MECH);
            const x = 110 + i * 90;
            const h = height * p;
            const color = i < 5 ? (i % 2 === 0 ? '#9B7040' : '#765638') : (i % 2 === 0 ? '#2E6D78' : '#28545F');
            return (
              <g key={i}>
                <rect x={x} y={base - h} width={90} height={h} fill={color} fillOpacity={0.74} stroke={i < 5 ? GOLD : CYAN} strokeOpacity={0.50} strokeWidth={1.2} />
                <line x1={x} y1={base - h} x2={x + 90} y2={base - h} stroke={i < 5 ? '#E2B878' : '#8DD8E5'} strokeWidth={3} opacity={p} />
                <text x={x + 45} y={base + 31} textAnchor="middle" fill={D.ink3} fontSize={16} style={numStyle(fonts.dinMed)}>{String(i + 1).padStart(2, '0')}</text>
              </g>
            );
          })}
          <text x={110} y={1110} fill={D.ink3} fontSize={19} fontFamily={fonts.cnReg}>火电 / 气电 · 报价阶梯</text>
          <text x={870} y={1110} textAnchor="end" fill={D.ink3} fontSize={18} fontFamily={fonts.cnReg}>报价由低到高 →</text>
          <line x1={demandX} y1={438} x2={demandX} y2={lerp(438, base + 4, demandP)} stroke={CYAN} strokeWidth={3} strokeDasharray="9 8" />
          <text x={demandX + 16} y={468} fill={CYAN} fontSize={20} fontFamily={fonts.cnSub} opacity={demandP}>需求</text>
          <line x1={110} y1={priceY} x2={lerp(110, demandX, clearP)} y2={priceY} stroke={GOLD} strokeWidth={5} />
          <line x1={110} y1={priceY + 9} x2={lerp(110, demandX, clearP)} y2={priceY + 9} stroke={ALERT} strokeWidth={1.5} opacity={0.82} />
          <circle cx={demandX} cy={priceY} r={10 + 5 * clearP} fill={D.bg} stroke={GOLD} strokeWidth={4} opacity={clearP} />
        </g>

        <g opacity={renewP} transform={`translate(0 ${lerp(36, 0, renewP)})`}>
          <rect x={72} y={1140} width={836} height={254} fill="#10151A" stroke={D.line} strokeWidth={1.5} />
          <text x={96} y={1180} fill={D.ink2} fontSize={20} fontFamily={fonts.cnSub}>新能源锯齿波形 × 固定小时格网</text>
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={104 + i * 94} y1={1200} x2={104 + i * 94} y2={1360} stroke={D.ink3} strokeOpacity={0.26} strokeWidth={1} strokeDasharray="4 6" />
          ))}
          <line x1={104} y1={1348} x2={856} y2={1348} stroke={D.ink3} strokeWidth={1} />
          <path d={curvePath(renewableWave, 104, 856, 1348, 132, renewP, 100)} fill="none" stroke={CYAN} strokeWidth={4} />
          {[2, 4, 6, 7].map((slot, i) => {
            const x = 104 + slot * 94;
            const p = OUT(invLerp(7.12 + i * 0.12, 7.48 + i * 0.12, t));
            return (
              <g key={slot} opacity={p}>
                <line x1={x - 13} y1={1210} x2={x + 13} y2={1236} stroke={ALERT} strokeWidth={4} />
                <line x1={x + 13} y1={1210} x2={x - 13} y2={1236} stroke={ALERT} strokeWidth={4} />
                <rect x={x - 30} y={1250} width={60} height={5} fill={ALERT} />
              </g>
            );
          })}
          <g transform={`translate(565 1240) rotate(-6)`} opacity={OUT(invLerp(7.72, 8.16, t))}>
            <rect x={0} y={0} width={318} height={92} fill={D.bg} fillOpacity={0.86} stroke={ALERT} strokeWidth={4} />
            <rect x={8} y={8} width={302} height={76} fill="none" stroke={ALERT} strokeWidth={1} />
            <text x={159} y={60} textAnchor="middle" fill={ALERT} fontSize={34} fontFamily={fonts.cnHeavy} letterSpacing="0.06em">非为新能源定制</text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2-03 · 9.860–17.669 · 极性翻入暖白纸欧美市场蓝图                     */
/* ------------------------------------------------------------------ */

const ValveUnit: React.FC<{
  cx: number;
  color: string;
  title: string;
  subtitle: string;
  angle: number;
  p: number;
  fonts: FontPack;
}> = ({ cx, color, title, subtitle, angle, p, fonts }) => {
  const cy = 850;
  return (
    <g opacity={p} transform={`translate(0 ${lerp(30, 0, p)})`}>
      <circle cx={cx} cy={cy} r={158} fill={L.surface1} stroke={L.line} strokeWidth={2} />
      <circle cx={cx} cy={cy} r={137} fill="none" stroke={color} strokeOpacity={0.48} strokeWidth={3} />
      {Array.from({ length: 17 }, (_, i) => {
        const a = -120 + i * 15;
        const [x1, y1] = polar(cx, cy, 111, a);
        const [x2, y2] = polar(cx, cy, i % 4 === 0 ? 133 : 125, a);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={L.ink2} strokeWidth={i % 4 === 0 ? 3 : 1.5} />;
      })}
      <g transform={`rotate(${angle} ${cx} ${cy})`}>
        <line x1={cx} y1={cy + 20} x2={cx} y2={cy - 105} stroke={color} strokeWidth={7} />
        <polygon points={`${cx},${cy - 123} ${cx - 9},${cy - 101} ${cx + 9},${cy - 101}`} fill={color} />
      </g>
      <circle cx={cx} cy={cy} r={20} fill={L.bg} stroke={color} strokeWidth={6} />
      <text x={cx} y={cy + 66} textAnchor="middle" fill={L.ink3} fontSize={17} fontFamily={fonts.dinMed} letterSpacing="0.12em">OUTPUT VALVE</text>
      <line x1={cx} y1={cy + 158} x2={cx} y2={cy + 232} stroke={color} strokeWidth={9} />
      <g transform={`rotate(${angle * 1.7} ${cx} ${cy + 238})`}>
        <circle cx={cx} cy={cy + 238} r={56} fill="none" stroke={color} strokeWidth={8} />
        <line x1={cx - 56} y1={cy + 238} x2={cx + 56} y2={cy + 238} stroke={color} strokeWidth={5} />
        <line x1={cx} y1={cy + 182} x2={cx} y2={cy + 294} stroke={color} strokeWidth={5} />
        <circle cx={cx} cy={cy + 238} r={11} fill={color} />
      </g>
      <text x={cx} y={1212} textAnchor="middle" fill={L.ink} fontSize={34} fontFamily={fonts.cnHeavy}>{title}</text>
      <text x={cx} y={1248} textAnchor="middle" fill={L.ink3} fontSize={18} fontFamily={fonts.dinBold} letterSpacing="0.14em">{subtitle}</text>
    </g>
  );
};

const Shot03WarmBlueprint: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = Math.max(0, t - S.s03.start);
  const wipe = OUT(invLerp(S.s03.start, S.s03.start + 0.72, t));
  const reveal = EDITORIAL(invLerp(S.s03.start + 0.30, S.s03.start + 1.10, t));
  const units = MECH(invLerp(12.80, 13.65, t));
  const command = 0.52 + 0.24 * Math.sin(local * 0.88) + 0.07 * Math.sin(local * 2.1);
  const patternId = useStableId('a2-blueprint');
  const edge = 1 - Math.pow(1 - clamp01(wipe), 3);
  const edgeTop = (178 * edge / 100) * W;
  const edgeBottom = ((-37.8 + 178 * edge) / 100) * W;
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <ArchitecturalGrid t={local} mode="dark" />
      <div style={{ ...FULL, background: L.bg, clipPath: polarityWipeClip(wipe) }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
          <defs>
            <pattern id={patternId} width={34} height={34} patternUnits="userSpaceOnUse">
              <path d="M34 0 H0 V34" fill="none" stroke={L.line} strokeWidth={0.7} opacity={0.42} />
            </pattern>
          </defs>
          <rect x={72} y={322} width={836} height={1098} fill={`url(#${patternId})`} />
          <rect x={72} y={322} width={836} height={1098} fill="none" stroke={L.line} strokeWidth={2} />
          <path d="M72 344 V322 H94 M886 322 H908 V344 M72 1398 V1420 H94 M886 1420 H908 V1398" fill="none" stroke={L.gold} strokeWidth={3} />
        </svg>
        <SceneHeader
          kicker="EU / US · POWER MARKET ARCHIVE"
          title="可控机组，灵活响应"
          note="煤电与气电跟随负荷指令平滑调节"
          fonts={fonts}
          mode="light"
          accent={L.gold}
          p={reveal}
        />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
          <g opacity={reveal}>
            <text x={72} y={374} fill={L.ink} fontSize={28} style={numStyle(fonts.dinBold)} letterSpacing="0.08em">1980s — 1990s</text>
            <text x={908} y={372} textAnchor="end" fill={L.ink3} fontSize={17} fontFamily={fonts.dinMed} letterSpacing="0.12em">LOAD FOLLOWING / PLATE 02</text>
            <line x1={72} y1={405} x2={908} y2={405} stroke={L.ink2} strokeWidth={1.5} />
            {Array.from({ length: 41 }, (_, i) => (
              <line key={i} x1={72 + i * 20.9} y1={405} x2={72 + i * 20.9} y2={405 + (i % 10 === 0 ? 18 : i % 5 === 0 ? 12 : 7)} stroke={L.ink2} strokeWidth={1} />
            ))}
            <path d={`M104 548 C250 548 290 ${532 - command * 45} 410 ${532 - command * 45} S650 ${548 - command * 80} 876 ${548 - command * 80}`} fill="none" stroke={L.accent} strokeWidth={3} strokeDasharray="10 7" strokeDashoffset={-local * 24} />
            <text x={104} y={494} fill={L.accent} fontSize={20} fontFamily={fonts.cnReg}>负荷指令 / LOAD COMMAND</text>
            <circle cx={490} cy={514 - command * 55} r={8} fill={L.bg} stroke={L.accent} strokeWidth={3} />
          </g>
          <ValveUnit cx={278} color={L.gold} title="煤电" subtitle="COAL / CONTROLLABLE" angle={-68 + command * 128} p={units} fonts={fonts} />
          <ValveUnit cx={702} color={L.accent} title="气电" subtitle="GAS / FLEXIBLE" angle={-62 + command * 122} p={units} fonts={fonts} />
          <g opacity={units}>
            <line x1={174} y1={1302} x2={806} y2={1302} stroke={L.line} strokeWidth={1} />
            <text x={490} y={1360} textAnchor="middle" fill={L.ink} fontSize={38} fontFamily={fonts.cnHeavy} letterSpacing="0.08em">出力可控 · 调节灵活</text>
            <text x={490} y={1398} textAnchor="middle" fill={L.ink3} fontSize={17} fontFamily={fonts.dinMed} letterSpacing="0.16em">MECHANICAL RESPONSE / STABLE OUTPUT</text>
          </g>
        </svg>
      </div>
      {wipe > 0.001 && wipe < 0.999 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, zIndex: 40, pointerEvents: 'none' }}>
          <line x1={edgeTop} y1={0} x2={edgeBottom} y2={H} stroke="#FFFDF4" strokeWidth={7} opacity={0.90} />
          <line x1={edgeTop - 12} y1={0} x2={edgeBottom - 12} y2={H} stroke={GOLD} strokeWidth={2} opacity={0.55} />
        </svg>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2-04 · 17.669–30.714 · 2015 / 2017 / 2023 双轨时间轴                 */
/* ------------------------------------------------------------------ */

const exponentialCapacity = (u: number): number => 0.045 + 0.955 * ((Math.exp(4.2 * u) - 1) / (Math.exp(4.2) - 1));

const Shot04DualTimeline: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = Math.max(0, t - S.s04.start);
  const enter = WHIP(invLerp(S.s04.start, S.s04.start + 0.30, t));
  const merge = INOUT(invLerp(26.5, S.s04.end, t));
  const areaP = smoothstep(invLerp(S.s04.start + 0.25, S.s04.end, t));
  const nodes = [
    { at: 17.669, year: 2015, label: '新一轮电改', x: 185, suffix: '' },
    { at: 20.731, year: 2017, label: '首批现货试点', x: 525, suffix: '' },
    { at: 23.343, year: 2023, label: '省份正式运行', x: 855, suffix: '年底' },
  ];
  return (
    <div style={{ ...FULL, background: `linear-gradient(180deg, #0B0D10 0%, #0D1217 100%)` }}>
      <ArchitecturalGrid t={local} />
      <SceneHeader
        kicker="CHINA / 2015—2023"
        title="十年双轨 · 同步推进"
        note="市场建设向前，风光装机向上"
        fonts={fonts}
        p={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g transform={`translate(${lerp(-80, 0, enter)} 0)`} opacity={enter}>
          <g transform={`translate(0 ${merge * 40})`}>
            <text x={72} y={408} fill={CYAN} fontSize={21} fontFamily={fonts.cnSub} letterSpacing="0.06em">轨道 A / 现货市场建设</text>
            <text x={908} y={408} textAnchor="end" fill={D.ink3} fontSize={17} fontFamily={fonts.dinMed} letterSpacing="0.12em">MARKET TRACK</text>
            <line x1={185} y1={610} x2={855} y2={610} stroke={D.line} strokeWidth={5} />
            <line x1={185} y1={610} x2={lerp(185, 855, OUT(invLerp(17.69, 25.2, t)))} y2={610} stroke={CYAN} strokeWidth={5} />
            <line x1={185} y1={610} x2={855} y2={610} stroke="#B7F0FA" strokeWidth={2} strokeDasharray="3 28" strokeDashoffset={-local * 46} opacity={0.78} />
            {nodes.map((node, i) => {
              const p = MECH(invLerp(node.at, node.at + 0.68, t));
              const pulse = 0.5 + 0.5 * Math.sin(local * 5.2 + i * 1.7);
              const year = scrambleNumber(2000, node.year, p, 31 + i * 9);
              return (
                <g key={node.year} opacity={p} transform={`translate(0 ${lerp(-24, 0, p)})`}>
                  <circle cx={node.x} cy={610} r={28 + pulse * 8} fill="none" stroke={CYAN} strokeOpacity={(0.16 + pulse * 0.16) * p} strokeWidth={2} />
                  <circle cx={node.x} cy={610} r={13} fill={D.bg} stroke={CYAN} strokeWidth={5} />
                  <circle cx={node.x} cy={610} r={4} fill="#C7F5FC" />
                  <text x={node.x} y={526} textAnchor="middle" fill={D.ink} fontSize={58} style={numStyle(fonts.dinBlack)}>{year}<tspan fontSize={23} fill={CYAN}>{node.suffix}</tspan></text>
                  <text x={node.x} y={686} textAnchor="middle" fill={D.ink2} fontSize={25} fontFamily={fonts.cnSub}>{node.label}</text>
                  <text x={node.x} y={722} textAnchor="middle" fill={D.ink3} fontSize={16} style={numStyle(fonts.dinMed)}>0{i + 1} / MILESTONE</text>
                </g>
              );
            })}
          </g>

          <g transform={`translate(0 ${-merge * 40})`}>
            <text x={72} y={804} fill={GOLD} fontSize={21} fontFamily={fonts.cnSub} letterSpacing="0.06em">轨道 B / 风电光伏大规模并网</text>
            <text x={908} y={804} textAnchor="end" fill={D.ink3} fontSize={17} fontFamily={fonts.dinMed} letterSpacing="0.12em">CAPACITY TRACK</text>
            <line x1={110} y1={1240} x2={870} y2={1240} stroke={D.ink3} strokeWidth={1.5} />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={110} y1={1240 - i * 120} x2={870} y2={1240 - i * 120} stroke={D.line} strokeWidth={1} strokeDasharray="3 10" />)}
            <path d={areaPath(exponentialCapacity, 110, 870, 1240, 380, areaP, 112)} fill={GOLD} fillOpacity={0.20 + merge * 0.12} />
            <path d={curvePath(exponentialCapacity, 110, 870, 1240, 380, areaP, 112)} fill="none" stroke={GOLD} strokeWidth={5} />
            <path d={curvePath(exponentialCapacity, 110, 870, 1240, 380, areaP, 112)} fill="none" stroke="#FFF0C5" strokeWidth={2} strokeDasharray="18 36" strokeDashoffset={-local * 58} opacity={0.72} />
            {[0.16, 0.38, 0.62, 0.84].map((u, i) => {
              const shown = areaP >= u ? 1 : 0;
              const x = 110 + u * 760;
              const y = 1240 - exponentialCapacity(u) * 380;
              return (
                <g key={u} opacity={shown}>
                  {i % 2 === 0 ? (
                    <g transform={`translate(${x} ${y - 24}) rotate(${local * 70 + i * 30})`}>
                      <circle r={7} fill={GOLD} />
                      {[0, 120, 240].map((a) => <path key={a} d="M0 0 L-5 -29 L0 -38 L5 -29 Z" fill={GOLD} transform={`rotate(${a})`} />)}
                    </g>
                  ) : (
                    <g transform={`translate(${x - 19} ${y - 30}) skewX(-12)`}>
                      <rect width={38} height={25} fill="none" stroke={GOLD} strokeWidth={3} />
                      <line x1={19} y1={0} x2={19} y2={25} stroke={GOLD} strokeWidth={1} />
                      <line x1={0} y1={12.5} x2={38} y2={12.5} stroke={GOLD} strokeWidth={1} />
                    </g>
                  )}
                </g>
              );
            })}
            <text x={110} y={1300} fill={D.ink2} fontSize={22} fontFamily={fonts.cnReg}>风电 + 光伏装机</text>
            <text x={870} y={1300} textAnchor="end" fill={GOLD} fontSize={24} fontFamily={fonts.cnSub}>指数级增长</text>
          </g>

          <g opacity={merge}>
            <path d={`M830 ${610 + merge * 40} C900 680 900 790 844 892`} fill="none" stroke={CYAN} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - merge} />
            <path d={`M870 ${860 - merge * 40} C912 842 904 878 844 892`} fill="none" stroke={GOLD} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - merge} />
            <circle cx={844} cy={892} r={11 + 5 * Math.sin(local * 6)} fill={D.bg} stroke={D.ink} strokeWidth={3} />
            <text x={908} y={1370} textAnchor="end" fill={D.ink2} fontSize={24} fontFamily={fonts.cnSub}>双轨逼近 / 同一十年</text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2-05 · 30.714–37.663 · 调度实景 + 青金双螺旋 / 分界线瓦解             */
/* ------------------------------------------------------------------ */

function helixPoint(u: number, phase: number, strand: 0 | 1): [number, number, number] {
  const a = u * Math.PI * 4.4 + phase + strand * Math.PI;
  const taper = 0.76 + 0.24 * Math.sin(u * Math.PI);
  return [490 + Math.sin(a) * 230 * taper, 446 + u * 746, Math.cos(a)];
}

function helixPath(phase: number, strand: 0 | 1): string {
  return Array.from({ length: 101 }, (_, i) => {
    const [x, y] = helixPoint(i / 100, phase, strand);
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
}

const Shot05Interwoven: React.FC<MediaShotProps> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - S.s05.start);
  const enter = OUT(invLerp(S.s05.start, S.s05.start + 0.48, t));
  const dissolve = OUT(invLerp(34.2, 35.20, t));
  const phase = local * 1.34;
  const push = 1 + 0.035 * invLerp(S.s05.start, S.s07.start, t);
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push})`, transformOrigin: '50% 44%' }}>
        <Video asset={media.s02Dispatch} holdAt={clampRange(local * 0.95, 0, H3_MAX)} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, background: 'linear-gradient(180deg, rgba(7,10,13,.90) 0%, rgba(7,10,13,.44) 28%, rgba(7,10,13,.52) 66%, rgba(7,10,13,.94) 100%)' }} />
      <SceneHeader
        kicker="TWO TRACKS / ONE DECADE"
        title="同步推进 · 持续交织"
        note="现货市场建设 × 风光接入"
        fonts={fonts}
        p={enter}
      />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={enter}>
          <rect x={72} y={350} width={836} height={1068} fill="none" stroke={D.ink} strokeOpacity={0.16} strokeWidth={1} />
          <text x={90} y={394} fill={D.ink3} fontSize={17} fontFamily={fonts.dinMed} letterSpacing="0.14em">DISPATCH / RENEWABLE DATA LINK</text>
          {Array.from({ length: 17 }, (_, i) => {
            const u = (i / 17 + local * 0.036) % 1;
            const a = helixPoint(u, phase, 0);
            const b = helixPoint(u, phase, 1);
            const depth = (a[2] + 1) / 2;
            return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={D.ink2} strokeWidth={1 + depth} strokeOpacity={0.10 + depth * 0.22} />;
          })}
          <path d={helixPath(phase, 0)} fill="none" stroke={CYAN} strokeWidth={8} strokeOpacity={0.26} />
          <path d={helixPath(phase, 1)} fill="none" stroke={GOLD} strokeWidth={8} strokeOpacity={0.26} />
          <path d={helixPath(phase, 0)} fill="none" stroke={CYAN} strokeWidth={3.5} />
          <path d={helixPath(phase, 1)} fill="none" stroke={GOLD} strokeWidth={3.5} />
          {Array.from({ length: 18 }, (_, i) => {
            const strand = (i % 2) as 0 | 1;
            const u = (i / 18 + local * 0.082) % 1;
            const [x, y, depth] = helixPoint(u, phase, strand);
            return <circle key={i} cx={x} cy={y} r={3.5 + (depth + 1) * 2.1} fill={strand === 0 ? '#C4F5FF' : '#FFF0C2'} opacity={0.46 + (depth + 1) * 0.25} />;
          })}
          <g>
            {Array.from({ length: 16 }, (_, i) => {
              const dir = i % 2 === 0 ? -1 : 1;
              const y = 440 + i * 48;
              return (
                <line
                  key={i}
                  x1={490}
                  y1={y}
                  x2={490}
                  y2={y + 25}
                  stroke={D.ink2}
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  opacity={(1 - dissolve) * 0.52}
                  transform={`translate(${dir * dissolve * (38 + (i % 4) * 14)} ${dissolve * (i % 3) * 16}) rotate(${dir * dissolve * 18} 490 ${y})`}
                />
              );
            })}
          </g>
          <g transform={`translate(0 ${lerp(20, 0, dissolve)})`} opacity={0.55 + 0.45 * dissolve}>
            <rect x={122} y={1300} width={736} height={74} fill={D.bg} fillOpacity={0.74} stroke={D.ink} strokeOpacity={0.18} />
            <text x={490} y={1349} textAnchor="middle" fill={D.ink} fontSize={30} fontFamily={fonts.cnSub} letterSpacing="0.035em">同步推进 · 持续交织 · 无分界线</text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2-06A · 37.663–39.400 · 负电价砸穿零线                                */
/* ------------------------------------------------------------------ */

const NEGATIVE_IMPACT = S.s06.start + 0.62;

const Shot06NegativePrice: React.FC<ShotProps> = ({ t, fonts }) => {
  const start = S.s06.start;
  const local = t - start;
  const enter = WHIP(invLerp(start, start + 0.20, t));
  const drop = SNAP(invLerp(start + 0.16, NEGATIVE_IMPACT, t));
  const after = OUT(invLerp(NEGATIVE_IMPACT, NEGATIVE_IMPACT + 0.22, t));
  const zeroY = 810;
  const cursorY = lerp(526, 1118, drop);
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <ArchitecturalGrid t={local} />
      <SceneHeader kicker="SYMPTOM 01 / PRICE" title="负电价" note="价格游标砸穿 0.00 零线" fonts={fonts} accent={ALERT} p={enter} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g transform={`translate(${lerp(-110, 0, enter)} 0)`} opacity={enter}>
          <rect x={72} y={zeroY} width={836} height={450} fill={ALERT} fillOpacity={0.04 + after * 0.16} />
          {[450, 570, 690, 810, 930, 1050, 1170].map((y) => <line key={y} x1={110} y1={y} x2={870} y2={y} stroke={y === zeroY ? D.ink2 : D.line} strokeWidth={y === zeroY ? 3 : 1} strokeDasharray={y === zeroY ? undefined : '4 9'} />)}
          <text x={110} y={zeroY - 22} fill={D.ink} fontSize={30} style={numStyle(fonts.dinBold)}>0.00</text>
          <text x={870} y={zeroY - 24} textAnchor="end" fill={D.ink3} fontSize={18} fontFamily={fonts.dinMed} letterSpacing="0.12em">ZERO PRICE LINE</text>
          <path d={`M110 650 L260 624 L390 690 L500 570 L610 602 L710 ${cursorY}`} fill="none" stroke={drop > 0.72 ? ALERT : CYAN} strokeWidth={6} strokeLinejoin="miter" />
          <line x1={110} y1={cursorY} x2={870} y2={cursorY} stroke={drop > 0.72 ? ALERT : CYAN} strokeWidth={2} strokeOpacity={0.64} />
          <polygon points={`710,${cursorY - 17} 730,${cursorY} 710,${cursorY + 17} 690,${cursorY}`} fill={drop > 0.72 ? ALERT : CYAN} />
          <g opacity={after} transform={`translate(0 ${lerp(28, 0, after)})`}>
            <text x={110} y={1210} fill={ALERT} fontSize={104} style={numStyle(fonts.dinBlack)}>−0.05</text>
            <text x={520} y={1206} fill={D.ink2} fontSize={25} fontFamily={fonts.cnReg}>元 / kWh</text>
            <text x={110} y={1300} fill={ALERT} fontSize={34} fontFamily={fonts.cnSub}>价格跌入负值区</text>
            <text x={110} y={1350} fill={D.ink3} fontSize={20} fontFamily={fonts.dinMed} letterSpacing="0.12em">PRICE BELOW ZERO</text>
          </g>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2-06B · 39.400–41.500 · 风光出力被限电闸刀削顶                        */
/* ------------------------------------------------------------------ */

const curtailedCurve = (u: number): number => 0.18 + 0.70 * Math.exp(-Math.pow((u - 0.57) / 0.19, 2)) + 0.07 * Math.sin(u * 28);

const Shot06Curtailment: React.FC<ShotProps> = ({ t, fonts }) => {
  const start = 39.4;
  const local = t - start;
  const enter = WHIP(invLerp(start, start + 0.17, t));
  const draw = OUT(invLerp(start, start + 0.52, t));
  const cut = SNAP(invLerp(start + 0.48, start + 0.84, t));
  const cutY = 790;
  const clipId = useStableId('a2-curtail');
  return (
    <div style={{ ...FULL, background: '#0D0E10' }}>
      <SceneHeader kicker="SYMPTOM 02 / CURTAILMENT" title="弃风弃光" note="东北等地 · 风光波峰被横向削去" fonts={fonts} accent={ALERT} p={enter} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={clipId}><rect x={72} y={cutY} width={836} height={500} /></clipPath>
        </defs>
        <g transform={`translate(${lerp(100, 0, enter)} 0)`} opacity={enter}>
          {[480, 640, 800, 960, 1120, 1240].map((y) => <line key={y} x1={72} y1={y} x2={908} y2={y} stroke={D.line} strokeWidth={1} />)}
          <path d={areaPath(curtailedCurve, 72, 908, 1240, 650, draw, 100)} fill={GOLD} fillOpacity={0.09} />
          <path d={curvePath(curtailedCurve, 72, 908, 1240, 650, draw, 100)} fill="none" stroke={GOLD} strokeOpacity={0.26} strokeWidth={4} strokeDasharray="8 9" />
          <g clipPath={`url(#${clipId})`}>
            <path d={areaPath(curtailedCurve, 72, 908, 1240, 650, 1, 100)} fill={GOLD} fillOpacity={0.30} />
            <path d={curvePath(curtailedCurve, 72, 908, 1240, 650, 1, 100)} fill="none" stroke={GOLD} strokeWidth={5} />
          </g>
          <g transform="translate(276 822)">
            <line x1={0} y1={0} x2={0} y2={386} stroke={D.ink2} strokeWidth={12} />
            <g transform={`rotate(${local * 164})`}>
              {[0, 120, 240].map((a) => <path key={a} d="M0 0 C-22 -56 -19 -142 0 -202 C20 -136 24 -54 0 0 Z" fill={D.ink2} stroke={CYAN} strokeOpacity={0.45} strokeWidth={2} transform={`rotate(${a})`} />)}
            </g>
            <circle r={24} fill={D.bg} stroke={CYAN} strokeWidth={6} />
          </g>
          <g opacity={1 - cut * 0.72} transform={`translate(0 ${-cut * 36})`}>
            <path d="M470 706 L516 632 L548 660 L594 574 L638 626 L688 590 L724 656" fill="none" stroke={ALERT} strokeWidth={6} />
          </g>
          <line x1={72} y1={cutY} x2={908} y2={cutY} stroke={ALERT} strokeWidth={3} strokeDasharray="12 8" opacity={0.76} />
          <g transform={`translate(0 ${lerp(-130, 0, cut)})`}>
            <rect x={72} y={cutY - 32} width={836 * cut} height={25} fill={ALERT} />
            <polygon points={`72,${cutY - 7} ${72 + 836 * cut},${cutY - 7} ${72 + 836 * cut - 34},${cutY + 22} 72,${cutY + 22}`} fill="#7D3527" />
            <line x1={72} y1={cutY + 24} x2={72 + 836 * cut} y2={cutY + 24} stroke="#FFC0A5" strokeWidth={3} opacity={cut} />
          </g>
          <text x={908} y={714} textAnchor="end" fill={ALERT} fontSize={28} fontFamily={fonts.cnSub} opacity={cut}>限电闸刀 / CUT</text>
          <text x={276} y={1330} textAnchor="middle" fill={D.ink2} fontSize={25} fontFamily={fonts.cnSub}>风电出力</text>
          <text x={716} y={1330} textAnchor="middle" fill={GOLD} fontSize={25} fontFamily={fonts.cnSub}>光伏波峰</text>
          <text x={908} y={1380} textAnchor="end" fill={ALERT} fontSize={20} fontFamily={fonts.dinMed} letterSpacing="0.12em">AVAILABLE ≠ DELIVERED</text>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 2-06C · 41.500–44.392 · 输电走廊瓶颈堆积                              */
/* ------------------------------------------------------------------ */

const Shot06Congestion: React.FC<ShotProps> = ({ t, fonts }) => {
  const start = 41.5;
  const local = t - start;
  const enter = WHIP(invLerp(start, start + 0.18, t));
  const overload = OUT(invLerp(start + 0.30, start + 0.92, t));
  const lanes = [620, 830, 1040];
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <ArchitecturalGrid t={local} />
      <SceneHeader kicker="SYMPTOM 03 / NETWORK" title="线路阻塞" note="高压走廊 · 电流粒子在瓶颈节点堆积" fonts={fonts} accent={ALERT} p={enter} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={enter} transform={`translate(${lerp(-90, 0, enter)} 0)`}>
          <g stroke={D.ink3} fill="none" strokeWidth={3} opacity={0.72}>
            <path d="M118 484 L72 1150 H164 Z M90 830 H146 M82 980 H154 M102 650 H134" />
            <path d="M862 484 L816 1150 H908 Z M834 830 H890 M826 980 H898 M846 650 H878" />
          </g>
          {lanes.map((y, lane) => (
            <g key={y}>
              <line x1={110} y1={y} x2={870} y2={y} stroke={D.line} strokeWidth={18} />
              <line x1={110} y1={y} x2={870} y2={y} stroke={overload > 0.4 ? ALERT : CYAN} strokeWidth={3} strokeOpacity={0.52 + overload * 0.35} />
              <path d={`M110 ${y} C330 ${y - 34 + lane * 34} 520 ${y + 24 - lane * 24} 620 ${y} S770 ${y} 870 ${y}`} fill="none" stroke={D.ink3} strokeWidth={1.4} />
              {Array.from({ length: 11 }, (_, i) => {
                const q = (local * (0.26 + lane * 0.025) + i / 11 + lane * 0.07) % 1;
                const queue = q > 0.66;
                const x = queue ? 566 + (i % 5) * 10 + Math.sin(local * 8 + i) * 3 : lerp(112, 566, q / 0.66);
                const py = y + Math.sin(i * 2.1 + local * 4) * (queue ? 13 : 4);
                return <circle key={i} cx={x} cy={py} r={queue ? 7 : 5} fill={queue ? ALERT : CYAN} opacity={0.52 + (i % 3) * 0.20} />;
              })}
              {Array.from({ length: 4 }, (_, i) => {
                const q = (local * 0.18 + i / 4 + lane * 0.11) % 1;
                return <circle key={`out-${i}`} cx={664 + q * 200} cy={y} r={4} fill={ALERT} opacity={0.28 + 0.30 * overload} />;
              })}
            </g>
          ))}
          <g transform="translate(620 830)">
            <rect x={-38} y={-264} width={76} height={528} fill={ALERT} fillOpacity={0.08 + overload * 0.13} stroke={ALERT} strokeWidth={3} />
            {[-210, 0, 210].map((y) => <rect key={y} x={-54} y={y - 12} width={108} height={24} fill={D.bg} stroke={ALERT} strokeWidth={4} />)}
            <circle r={78 + Math.sin(local * 7) * 9} fill="none" stroke={ALERT} strokeWidth={3} strokeOpacity={0.22 + overload * 0.28} />
            <circle r={112 + Math.sin(local * 5) * 12} fill="none" stroke={ALERT} strokeWidth={2} strokeOpacity={0.12 + overload * 0.20} />
          </g>
          <text x={620} y={1202} textAnchor="middle" fill={ALERT} fontSize={32} fontFamily={fonts.cnHeavy}>阻塞节点</text>
          <text x={620} y={1246} textAnchor="middle" fill={D.ink3} fontSize={18} fontFamily={fonts.dinMed} letterSpacing="0.14em">BOTTLENECK / FLOW OVERLOAD</text>
          <text x={110} y={1350} fill={D.ink2} fontSize={25} fontFamily={fonts.cnSub}>通量持续抵达</text>
          <text x={870} y={1350} textAnchor="end" fill={ALERT} fontSize={25} fontFamily={fonts.cnSub}>出口受限 · 潮流越限</text>
        </g>
      </svg>
    </div>
  );
};

const Shot06Symptoms: React.FC<ShotProps> = ({ t, fonts }) => {
  if (t < 39.4) return <Shot06NegativePrice t={t} fonts={fonts} />;
  if (t < 41.5) return <Shot06Curtailment t={t} fonts={fonts} />;
  return <Shot06Congestion t={t} fonts={fonts} />;
};

/* ------------------------------------------------------------------ */
/* 2-07 · 44.392–57.850 · 储能实景 / 配建—低利用—双通道锁死             */
/* ------------------------------------------------------------------ */

const StorageMatrix: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - S.s07.start;
  return (
    <g>
      <text x={72} y={388} fill={D.ink3} fontSize={18} fontFamily={fonts.dinMed} letterSpacing="0.14em">MANDATORY STORAGE / ARRAY ONLINE</text>
      {Array.from({ length: 5 }, (_, col) => {
        const p = staggerP(local, col, 0.30, 0.62, MECH);
        const x = 72 + col * 164;
        return (
          <g key={col} opacity={p} transform={`translate(0 ${lerp(70, 0, p)})`}>
            {Array.from({ length: 3 }, (_, row) => {
              const y = 470 + row * 202;
              return (
                <g key={row}>
                  <polygon points={`${x},${y + 18} ${x + 18},${y} ${x + 140},${y} ${x + 122},${y + 18}`} fill="#29323A" stroke={D.ink3} strokeWidth={1} />
                  <rect x={x} y={y + 18} width={140} height={132} fill="#151C22" stroke={CYAN} strokeOpacity={0.52} strokeWidth={2} />
                  <rect x={x + 14} y={y + 38} width={72} height={6} fill={CYAN} opacity={0.62} />
                  {Array.from({ length: 4 }, (_, vent) => <line key={vent} x1={x + 14} y1={y + 62 + vent * 13} x2={x + 86} y2={y + 62 + vent * 13} stroke={D.ink3} strokeWidth={3} />)}
                  <circle cx={x + 112} cy={y + 52} r={6} fill={CYAN} opacity={0.5 + 0.5 * Math.sin(local * 6 + col)} />
                  <text x={x + 112} y={y + 126} textAnchor="middle" fill={D.ink3} fontSize={14} style={numStyle(fonts.dinMed)}>ESS-{col + 1}{row + 1}</text>
                </g>
              );
            })}
            <line x1={x + 70} y1={1080} x2={x + 70} y2={1190} stroke={CYAN} strokeOpacity={0.40} strokeWidth={2} strokeDasharray="7 8" strokeDashoffset={-local * 26} />
          </g>
        );
      })}
      <line x1={142} y1={1190} x2={798} y2={1190} stroke={CYAN} strokeWidth={4} strokeOpacity={0.56} />
      <text x={72} y={1300} fill={D.ink} fontSize={34} fontFamily={fonts.cnSub}>新能源配建 · 逐列投入</text>
      <text x={72} y={1350} fill={D.ink3} fontSize={20} fontFamily={fonts.cnReg}>设备建成，只是第一步</text>
    </g>
  );
};

const UtilizationGauge: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - 48.2;
  const level = lerp(0.94, 0.18, INOUT(invLerp(48.28, 50.30, t)));
  const low = invLerp(0.42, 0.20, level);
  const fillH = 716 * level;
  return (
    <g>
      <text x={72} y={388} fill={D.ink3} fontSize={18} fontFamily={fonts.dinMed} letterSpacing="0.14em">UTILIZATION / CAPACITY IS NOT DISPATCH</text>
      <rect x={142} y={460} width={184} height={740} fill={D.bg} fillOpacity={0.68} stroke={D.ink3} strokeWidth={2} />
      <rect x={154} y={472} width={160} height={716} fill="#12181D" />
      <rect x={154} y={1188 - 716 * 0.25} width={160} height={716 * 0.25} fill={GOLD} fillOpacity={0.10} />
      <rect x={154} y={1188 - fillH} width={160} height={fillH} fill={low > 0.4 ? GOLD : CYAN} fillOpacity={0.64} />
      <line x1={142} y1={1188 - fillH} x2={326} y2={1188 - fillH} stroke={low > 0.4 ? '#FFE0A4' : '#C4F5FF'} strokeWidth={5} />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i}>
          <line x1={326} y1={1188 - i * 71.6} x2={326 + (i % 5 === 0 ? 24 : 13)} y2={1188 - i * 71.6} stroke={D.ink3} strokeWidth={2} />
          {i % 5 === 0 && <text x={362} y={1195 - i * 71.6} fill={D.ink3} fontSize={16} style={numStyle(fonts.dinMed)}>{i * 10}</text>}
        </g>
      ))}
      <text x={430} y={572} fill={D.ink2} fontSize={26} fontFamily={fonts.cnReg}>储能利用率 / 示意</text>
      <text x={420} y={738} fill={low > 0.4 ? GOLD : D.ink} fontSize={126} style={numStyle(fonts.dinBlack)}>{Math.round(level * 100)}<tspan fontSize={48}>%</tspan></text>
      <path d={`M780 580 L780 820`} fill="none" stroke={ALERT} strokeWidth={4} strokeDasharray="9 8" strokeDashoffset={-local * 32} opacity={0.74} />
      <polygon points="780,844 764,816 796,816" fill={ALERT} />
      <line x1={430} y1={814} x2={856} y2={814} stroke={D.line} strokeWidth={1} />
      <text x={430} y={914} fill={GOLD} fontSize={37} fontFamily={fonts.cnSub}>前期配置不当</text>
      <text x={430} y={970} fill={D.ink2} fontSize={25} fontFamily={fonts.cnReg}>容量建成 ≠ 有效调用</text>
      <text x={430} y={1040} fill={D.ink3} fontSize={20} fontFamily={fonts.cnReg}>进度柱由满格滑落至低位琥珀区</text>
      <rect x={72} y={1280} width={836} height={94} fill={D.bg} fillOpacity={0.72} stroke={GOLD} strokeOpacity={0.34} />
      <text x={490} y={1340} textAnchor="middle" fill={GOLD} fontSize={31} fontFamily={fonts.cnSub}>利用率偏低 / 前期配置不当</text>
    </g>
  );
};

const LockedChannels: React.FC<ShotProps> = ({ t, fonts }) => {
  const local = t - 52.5;
  const endP = INOUT(invLerp(56.35, 57.85, t));
  const channels = [
    { y: 680, label: '不知怎么调度', sub: 'DISPATCH RULES UNCLEAR', at: 52.50 },
    { y: 1030, label: '难靠调节稳定变现', sub: 'REVENUE PATH UNSTABLE', at: 55.15 },
  ];
  return (
    <g>
      <text x={72} y={388} fill={D.ink3} fontSize={18} fontFamily={fonts.dinMed} letterSpacing="0.14em">TWO CHANNELS / BOTH LOCKED</text>
      {channels.map((channel, i) => {
        const p = MECH(invLerp(channel.at, channel.at + 0.68, t));
        const y = channel.y;
        return (
          <g key={channel.y} opacity={0.34 + 0.66 * p}>
            <text x={110} y={y - 116} fill={i === 0 ? CYAN : GOLD} fontSize={36} fontFamily={fonts.cnSub}>{channel.label}</text>
            <text x={110} y={y - 76} fill={D.ink3} fontSize={17} fontFamily={fonts.dinMed} letterSpacing="0.12em">{channel.sub}</text>
            <line x1={110} y1={y} x2={870} y2={y} stroke={D.line} strokeWidth={24} />
            <line x1={110} y1={y} x2={600} y2={y} stroke={i === 0 ? CYAN : GOLD} strokeWidth={3} strokeDasharray="22 16" strokeDashoffset={-local * 74} opacity={0.80} />
            <line x1={704} y1={y} x2={870} y2={y} stroke={D.ink3} strokeWidth={3} strokeDasharray="5 14" opacity={0.25} />
            {Array.from({ length: 5 }, (_, j) => <circle key={j} cx={520 + j * 15} cy={y + Math.sin(local * 6 + j) * 8} r={5} fill={i === 0 ? CYAN : GOLD} opacity={0.35 + j * 0.10} />)}
            <g transform={`rotate(${lerp(-42, 0, p)} 612 ${y})`}>
              <line x1={612} y1={y} x2={714} y2={y} stroke={D.ink} strokeWidth={12} />
              <circle cx={714} cy={y} r={10} fill={D.ink} />
            </g>
            <circle cx={600} cy={y} r={13} fill={D.bg} stroke={D.ink2} strokeWidth={5} />
            <circle cx={726} cy={y} r={13} fill={D.bg} stroke={D.ink2} strokeWidth={5} />
            <g transform={`translate(664 ${y - 8})`} opacity={p}>
              <path d="M-23 -18 V-42 C-23 -78 23 -78 23 -42 V-18" fill="none" stroke={ALERT} strokeWidth={9} />
              <rect x={-39} y={-20} width={78} height={66} fill={ALERT} />
              <circle cy={8} r={8} fill={D.bg} />
              <rect x={-3} y={10} width={6} height={17} fill={D.bg} />
            </g>
            <text x={870} y={y + 70} textAnchor="end" fill={ALERT} fontSize={20} fontFamily={fonts.cnReg} opacity={p}>通道锁死</text>
          </g>
        );
      })}
      <g opacity={endP}>
        <rect x={0} y={0} width={W} height={H} fill="url(#a2-storage-vignette)" />
        {[142, 838].map((x, i) => (
          <g key={x} transform={`translate(${x} 1340) rotate(${(i === 0 ? 1 : -1) * local * 76})`}>
            <circle r={66} fill="none" stroke={i === 0 ? CYAN : GOLD} strokeWidth={8} strokeOpacity={0.62} />
            <circle r={38} fill="none" stroke={D.ink2} strokeWidth={3} />
            {[0, 60, 120, 180, 240, 300].map((a) => <line key={a} x1={0} y1={-40} x2={0} y2={-64} stroke={i === 0 ? CYAN : GOLD} strokeWidth={5} transform={`rotate(${a})`} />)}
          </g>
        ))}
        <line x1={180} y1={1408} x2={800} y2={1408} stroke={D.ink3} strokeWidth={2} />
      </g>
    </g>
  );
};

const Shot07Storage: React.FC<MediaShotProps> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - S.s07.start);
  const phase = t < 48.2 ? 0 : t < 52.5 ? 1 : 2;
  const phaseStart = phase === 0 ? S.s07.start : phase === 1 ? 48.2 : 52.5;
  const enter = WHIP(invLerp(phaseStart, phaseStart + 0.28, t));
  const title = phase === 0 ? '强制配建储能' : phase === 1 ? '利用率偏低' : '两道锁死的通道';
  const note = phase === 0 ? '新能源项目旁的储能方阵逐列点亮' : phase === 1 ? '从满格滑落 · 前期配置不当' : '调度不清 × 收益不稳';
  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${1 + local * 0.0025})`, transformOrigin: '50% 48%' }}>
        <Video asset={media.s04Storage} holdAt={clampRange(local * 0.48, 0, H3_MAX)} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, background: 'linear-gradient(180deg, rgba(7,10,13,.91) 0%, rgba(7,10,13,.66) 30%, rgba(7,10,13,.72) 72%, rgba(7,10,13,.96) 100%)' }} />
      <SceneHeader kicker={`STORAGE / PHASE 0${phase + 1}`} title={title} note={note} fonts={fonts} accent={phase === 0 ? CYAN : GOLD} p={enter} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <radialGradient id="a2-storage-vignette" cx="50%" cy="48%" r="70%">
            <stop offset="0%" stopColor={D.bg} stopOpacity={0} />
            <stop offset="58%" stopColor={D.bg} stopOpacity={0.08} />
            <stop offset="100%" stopColor={D.bg} stopOpacity={0.96} />
          </radialGradient>
        </defs>
        <g opacity={enter} transform={`translate(${lerp(phase === 1 ? 70 : -70, 0, enter)} 0)`}>
          {phase === 0 && <StorageMatrix t={t} fonts={fonts} />}
          {phase === 1 && <UtilizationGauge t={t} fonts={fonts} />}
          {phase === 2 && <LockedChannels t={t} fonts={fonts} />}
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Scene root — exact V8 sentence starts; previous shot spans VO gaps.  */
/* ------------------------------------------------------------------ */

export const Act02Scene: React.FC<Act02SceneProps> = ({ t, fonts, media, captionT, captions }) => {
  const time = clampRange(t, 0, 58.5);
  const isLightWorld = time >= S.s03.start && time < S.s04.start;

  return (
    <div style={{ ...FULL, background: D.bg }} data-world={isLightWorld ? 'light' : 'dark'}>
      <div style={layer(1)}>
        {time < S.s02.start && <Shot01PriceClock t={time} fonts={fonts} />}
        {time >= S.s02.start && time < S.s03.start && <Shot02MeritOrder t={time} fonts={fonts} />}
        {isLightWorld && <Shot03WarmBlueprint t={time} fonts={fonts} />}
        {time >= S.s04.start && time < S.s05.start && <Shot04DualTimeline t={time} fonts={fonts} />}
        {time >= S.s05.start && time < S.s06.start && <Shot05Interwoven t={time} fonts={fonts} media={media} />}
        {time >= S.s06.start && time < S.s07.start && <Shot06Symptoms t={time} fonts={fonts} />}
        {time >= S.s07.start && <Shot07Storage t={time} fonts={fonts} media={media} />}
      </div>

      <div style={{ ...FULL, zIndex: 50, pointerEvents: 'none' }}>
        <PaperGrainOverlay mode={isLightWorld ? 'light' : 'dark'} />
      </div>

      {time >= NEGATIVE_IMPACT && time < NEGATIVE_IMPACT + 1 / 30 && (
        <ImpactBurst
          localT={time - NEGATIVE_IMPACT}
          recipe="I1"
          anchorX={710 / W}
          anchorY={1118 / H}
          accentColor={ALERT}
        />
      )}

      <div style={{ position: 'absolute', inset: 0, zIndex: 200, pointerEvents: 'none' }}>
        <CaptionStrip
          t={captionT ?? time}
          cues={captions ?? V8_ACT2_CAPTIONS}
          mode={isLightWorld ? 'light' : 'dark'}
          fonts={fonts}
        />
      </div>
    </div>
  );
};

export default Act02Scene;

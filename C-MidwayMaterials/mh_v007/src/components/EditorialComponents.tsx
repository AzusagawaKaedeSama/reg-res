import React, { useId } from 'react';
import type { CSSProperties } from 'react';
import {
  H,
  STEADY_NUM_STYLE,
  W,
  WORLD,
  displayFont,
} from '../lib/tokens';
import type { FontPack } from '../lib/tokens';
import {
  INOUT,
  MECH,
  OUT,
  bezier,
  clamp01,
  invLerp,
  lerp,
  smoothstep,
} from '../lib/motion';
import type {
  CaptionStripProps,
  DiagonalSlashCardProps,
  DoubleLayerConceptProps,
  ImpactBurstProps,
  MechanicalDialFlapProps,
  PaperGrainProps,
  PrismReliefProps,
  SwayingCurveViewportProps,
} from './contracts';

const ROOT: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  overflow: 'hidden',
  pointerEvents: 'none',
};

const SVG_FULL: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
};

const PRISM_GROW = bezier(0.2, 0.72, 0.2, 1);
const FLIP_TOP = bezier(0.2, 0.75, 0.25, 1);

function useStableId(prefix: string): string {
  return `${prefix}-${useId().replace(/:/g, '')}`;
}

function frameAt(t: number): number {
  return Math.max(0, t * 60);
}

function points(values: ReadonlyArray<readonly [number, number]>): string {
  return values.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ');
}

function polar(cx: number, cy: number, radius: number, angle: number): [number, number] {
  const rad = (angle * Math.PI) / 180;
  return [cx + radius * Math.sin(rad), cy - radius * Math.cos(rad)];
}

/** Static paper grain: no time input, no animated turbulence, fixed seed. */
export const PaperGrainOverlay: React.FC<PaperGrainProps> = ({ mode }) => {
  const filterId = useStableId('paperNoise');
  return (
    <div
      aria-hidden="true"
      style={{
        ...ROOT,
        zIndex: 0,
        opacity: mode === 'dark' ? 0.035 : 0.05,
        mixBlendMode: mode === 'dark' ? 'soft-light' : 'multiply',
      }}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <filter id={filterId} x="0" y="0" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".72"
              numOctaves={3}
              seed="17"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
        </defs>
        <rect width={W} height={H} fill="#808080" filter={`url(#${filterId})`} />
      </svg>
    </div>
  );
};

/** One-line, safe-grid captions. No media backing is emitted by this media-agnostic contract. */
export const CaptionStrip: React.FC<CaptionStripProps> = ({ t, cues, mode, fonts }) => {
  const cue = cues.find((item) => t >= item.start && t < item.end);
  if (!cue) return null;

  const palette = WORLD[mode];
  const text = cue.text;
  const fadeIn = smoothstep(invLerp(cue.start, cue.start + 0.1, t));
  const fadeOut = 1 - smoothstep(invLerp(cue.end - 0.1, cue.end, t));
  const highlight = cue.highlight && text.includes(cue.highlight) ? cue.highlight : undefined;
  const highlightAt = highlight ? text.indexOf(highlight) : -1;
  const parts = highlight
    ? [text.slice(0, highlightAt), highlight, text.slice(highlightAt + highlight.length)]
    : [text];

  const backdrop = mode === 'dark' ? 'rgba(8, 10, 14, 0.56)' : 'rgba(243, 240, 232, 0.78)';
  const fontSize = text.length > 22 ? 29 : 33;
  const slideY = (1 - OUT(invLerp(cue.start, cue.start + 0.14, t))) * 6;

  return (
    <div
      aria-live="off"
      style={{
        position: 'absolute',
        left: 60,
        top: 1472,
        width: 960,
        zIndex: 60,
        pointerEvents: 'none',
        opacity: fadeIn * fadeOut,
        transform: `translateY(${slideY.toFixed(1)}px)`,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          maxWidth: 940,
          padding: '6px 20px',
          borderRadius: 8,
          background: backdrop,
          textShadow:
            mode === 'dark'
              ? '0 2px 10px rgba(0, 0, 0, 0.85), 0 0 2px rgba(0, 0, 0, 0.95)'
              : '0 1px 6px rgba(243, 240, 232, 0.9)',
          color: palette.ink,
          fontFamily: mode === 'dark' ? fonts.cnSub : fonts.cnReg,
          fontSize,
          fontWeight: mode === 'dark' ? 600 : 700,
          lineHeight: '44px',
          letterSpacing: '0.02em',
          textAlign: 'center',
          ...STEADY_NUM_STYLE,
        }}
      >
        {parts.map((part, index) => (
          <span key={`${index}-${part}`} style={index === 1 && highlight ? { color: palette.accent } : undefined}>
            {part}
          </span>
        ))}
      </div>
    </div>
  );
};

function ImpactRays({
  count,
  anchorX,
  anchorY,
  color,
  width,
}: {
  count: number;
  anchorX: number;
  anchorY: number;
  color: string;
  width: number;
}): React.ReactElement {
  const ax = anchorX * W;
  const ay = anchorY * H;
  return (
    <g stroke={color} strokeWidth={width} strokeLinecap="square">
      {Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2 + (index % 2) * 0.025;
        const inner = 52 + (index % 3) * 18;
        const outer = 2200;
        return (
          <line
            key={index}
            x1={ax + Math.cos(angle) * inner}
            y1={ay + Math.sin(angle) * inner}
            x2={ax + Math.cos(angle) * outer}
            y2={ay + Math.sin(angle) * outer}
          />
        );
      })}
    </g>
  );
}

function impactPolygon(anchorX: number, anchorY: number): string {
  const ax = anchorX * W;
  const ay = anchorY * H;
  return points(
    Array.from({ length: 16 }, (_, index): readonly [number, number] => {
      const angle = (index / 16) * Math.PI * 2;
      const radius = index % 2 === 0 ? 118 : 62;
      return [ax + Math.cos(angle) * radius, ay + Math.sin(angle) * radius] as const;
    }),
  );
}

/** Clean, non-flashing hairline kinetic pulse (replaces white/invert strobe frames to guarantee 0 flash frames). */
export const ImpactBurst: React.FC<ImpactBurstProps> = ({
  localT,
  recipe,
  anchorX = 0.5,
  anchorY = 0.46,
  accentColor = '#F1EFE8',
}) => {
  const durS = recipe === 'I1' ? 0.22 : recipe === 'I2' ? 0.28 : 0.34;
  if (localT < 0 || localT >= durS) return null;

  const p = OUT(clamp01(localT / durS));
  const fade = 1 - smoothstep(clamp01(localT / durS));
  const ax = clamp01(anchorX) * W;
  const ay = clamp01(anchorY) * H;
  const r1 = lerp(24, recipe === 'I3' ? 210 : 148, p);
  const r2 = lerp(12, recipe === 'I3' ? 128 : 88, p);

  return (
    <div aria-hidden="true" style={{ ...ROOT, zIndex: 120 }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <circle
          cx={ax}
          cy={ay}
          r={r1}
          fill="none"
          stroke={accentColor}
          strokeWidth={1.5}
          strokeOpacity={0.28 * fade}
        />
        <circle
          cx={ax}
          cy={ay}
          r={r2}
          fill="none"
          stroke={accentColor}
          strokeWidth={1}
          strokeOpacity={0.18 * fade}
        />
      </svg>
    </div>
  );
};

const CURVE_HOURS = [0, 6, 9, 12, 15, 18, 21, 24] as const;
const CURVE_PV = [0, 0.03, 0.45, 1, 0.62, 0.06, 0, 0] as const;
const CURVE_LOAD = [0.38, 0.32, 0.46, 0.55, 0.62, 0.92, 0.78, 0.4] as const;
const curveX = (hour: number): number => 64 + (hour / 24) * (804 - 64);
const curveY = (value: number): number => 728 - value * (728 - 64);

/** Monotone cubic Hermite path: preserves every datum and never overshoots below zero. */
function monotoneCurvePath(values: readonly number[]): string {
  const intervals = CURVE_HOURS.slice(1).map((hour, index) => hour - CURVE_HOURS[index]);
  const deltas = intervals.map((interval, index) => (values[index + 1] - values[index]) / interval);
  const slopes = values.map((_, index) => {
    if (index === 0) return deltas[0];
    if (index === values.length - 1) return deltas[deltas.length - 1];
    const before = deltas[index - 1];
    const after = deltas[index];
    if (before * after <= 0) return 0;
    const h0 = intervals[index - 1];
    const h1 = intervals[index];
    const w1 = 2 * h1 + h0;
    const w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / before + w2 / after);
  });

  const commands = [`M${curveX(CURVE_HOURS[0]).toFixed(2)},${curveY(values[0]).toFixed(2)}`];
  for (let index = 0; index < values.length - 1; index += 1) {
    const interval = intervals[index];
    commands.push(
      `C${curveX(CURVE_HOURS[index] + interval / 3).toFixed(2)},${curveY(values[index] + (slopes[index] * interval) / 3).toFixed(2)} ` +
      `${curveX(CURVE_HOURS[index + 1] - interval / 3).toFixed(2)},${curveY(values[index + 1] - (slopes[index + 1] * interval) / 3).toFixed(2)} ` +
      `${curveX(CURVE_HOURS[index + 1]).toFixed(2)},${curveY(values[index + 1]).toFixed(2)}`,
    );
  }
  return commands.join(' ');
}

const PV_PATH = monotoneCurvePath(CURVE_PV);
const LOAD_PATH = monotoneCurvePath(CURVE_LOAD);

export const SwayingCurveViewport: React.FC<SwayingCurveViewportProps> = ({
  t,
  fonts,
  mode = 'dark',
}) => {
  const revealId = useStableId('curveReveal');
  const palette = WORLD[mode];
  const f = frameAt(t);
  const reveal = OUT(invLerp(0, 48, f));
  const amplitude = f <= 120 ? 1 : smoothstep(clamp01((180 - f) / 60));
  const theta = 3.2 * Math.sin((2 * Math.PI * f) / 288) * amplitude;
  const phi = 1.2 * Math.cos((2 * Math.PI * f) / 288) * amplitude;
  const rigTransform = `rotateX(${phi.toFixed(4)}deg) rotateY(${theta.toFixed(4)}deg)`;
  const eventX = curveX(18);
  const eventY = curveY(CURVE_LOAD[5]);

  const viewportLayer: CSSProperties = {
    position: 'absolute',
    inset: 0,
    width: 836,
    height: 840,
  };

  return (
    <div style={{ ...ROOT, background: palette.bg, color: palette.ink }}>
      <div
        className="viewport instrument"
        style={{
          position: 'absolute',
          left: 72,
          top: 352,
          width: 836,
          height: 840,
          overflow: 'hidden',
          borderRadius: 4,
          background: palette.surface1,
          boxShadow: `inset 0 0 0 1px ${palette.line}, inset 0 1px 0 ${palette.surface2}`,
          perspective: '1400px',
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          className="far-rig"
          style={{ ...viewportLayer, transform: rigTransform, transformStyle: 'preserve-3d', willChange: 'transform' }}
        >
          <div style={{ ...viewportLayer, transform: 'translateZ(-220px) scale(1.1571429)' }}>
            <svg viewBox="0 0 836 840" style={viewportLayer}>
              <g fill="none" stroke={palette.line} strokeWidth="1" strokeOpacity=".58" vectorEffect="non-scaling-stroke">
                {[96, 240, 384, 528, 672].map((y) => <line key={y} x1="24" y1={y} x2="812" y2={y} />)}
                {[24, 174, 324, 512, 662, 812].map((x) => (
                  <line key={x} x1="418" y1="280" x2={x} y2="840" />
                ))}
              </g>
            </svg>
          </div>
        </div>

        <svg className="data-plane" viewBox="0 0 836 840" style={{ ...viewportLayer, transform: 'none' }}>
          <defs>
            <clipPath id={revealId}>
              <rect x="0" y="0" width={836 * reveal} height="840" />
            </clipPath>
          </defs>
          <line x1="64" y1="728" x2="804" y2="728" stroke={palette.line} strokeWidth="1.5" />
          <g clipPath={`url(#${revealId})`}>
            <path d={PV_PATH} fill="none" stroke={palette.accent} strokeWidth="4" vectorEffect="non-scaling-stroke" />
            <path d={LOAD_PATH} fill="none" stroke={palette.ink} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
          </g>
          <g opacity={reveal >= 0.74 ? 1 : 0}>
            <line x1={eventX} y1="64" x2={eventX} y2="728" stroke={palette.accent} strokeWidth="1.5" strokeOpacity=".64" />
            <circle cx={eventX} cy={eventY} r="8" fill={palette.accent} />
          </g>
          <line x1={curveX(12)} y1="728" x2={curveX(12)} y2="740" stroke={palette.ink3} strokeWidth="1.5" />
          <text x={curveX(12)} y="792" textAnchor="middle" fill={palette.ink2} fontFamily={fonts.dinMed} fontSize="28" style={STEADY_NUM_STYLE}>12:00</text>
          <text x="64" y="40" fill={palette.ink2} fontFamily={fonts.cnSub} fontSize="28">归一化</text>
        </svg>

        <div
          className="near-rig"
          style={{ ...viewportLayer, transform: rigTransform, transformStyle: 'preserve-3d', willChange: 'transform' }}
        >
          <div style={{ ...viewportLayer, transform: 'translateZ(180px) scale(.8714286)' }}>
            <svg viewBox="0 0 836 840" style={viewportLayer}>
              <path d="M0 0 H34 L52 840 H0 Z" fill={palette.surface2} stroke={palette.line} strokeWidth="1" />
              <path d="M836 0 H812 L800 840 H836 Z" fill={palette.surface2} stroke={palette.line} strokeWidth="1" />
            </svg>
          </div>
        </div>

        <svg className="fixed-frame" viewBox="0 0 836 840" style={{ ...viewportLayer, transform: 'none' }}>
          <g fill="none" stroke={palette.ink3} strokeWidth="1.5" strokeOpacity=".68">
            <path d="M16 48 V16 H48 M788 16 H820 V48 M16 792 V824 H48 M788 824 H820 V792" />
          </g>
        </svg>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, zIndex: 4 }}>
        <text x="72" y="224" fill={palette.ink} fontFamily={displayFont(mode, fonts)} fontSize="84" letterSpacing="-.02em">傍晚六点</text>
        <text x="908" y="224" textAnchor="end" fill={palette.ink} fontFamily={fonts.dinBlack} fontSize="56" style={STEADY_NUM_STYLE}>18:00</text>
        <text x="72" y="1512" fill={palette.ink2} fontFamily={fonts.cnSub} fontSize="28">富余→吃紧</text>
      </svg>
    </div>
  );
}

const PRISM_PV = [0.18, 0.38, 0.68, 1, 0.96, 0.82, 0.62, 0.42, 0.22, 0.06, 0, 0] as const;
const PRISM_LOAD = [0.46, 0.48, 0.5, 0.55, 0.58, 0.62, 0.66, 0.72, 0.82, 0.92, 0.88, 0.74] as const;
const PRISM_H = 260;

type PrismCell = {
  i: number;
  j: 0 | 2;
  value: number;
  x: number;
  yBase: number;
};

function prismCenter(i: number, j: number, value: number): { x: number; yBase: number; yTop: number } {
  const x = 418 + (i - j - 4.5) * 48;
  const yBase = 500 + (i + j) * 24;
  return { x, yBase, yTop: yBase - value * PRISM_H };
}

const PRISM_CELLS: PrismCell[] = ([0, 2] as const)
  .flatMap((j) => PRISM_PV.map((_, i): PrismCell => ({
    i,
    j,
    value: j === 0 ? PRISM_PV[i] : PRISM_LOAD[i],
    x: prismCenter(i, j, 0).x,
    yBase: prismCenter(i, j, 0).yBase,
  })))
  .sort((a, b) => (a.i + a.j) - (b.i + b.j) || a.j - b.j);

export const PrismRelief: React.FC<PrismReliefProps> = ({ t, fonts, mode = 'dark' }) => {
  const shadowId = useStableId('prismShadow');
  const palette = WORLD[mode];
  const f = frameAt(t);
  const b = prismCenter(9, 2, PRISM_LOAD[9]);
  const caliperTop = b.yBase - PRISM_LOAD[9] * PRISM_H;
  const caliperBottom = b.yBase - PRISM_PV[9] * PRISM_H;
  const caliperX = b.x + 72;
  const caliperP = OUT(invLerp(76, 90, f));
  const pvTop = `color-mix(in srgb, ${palette.ink} 72%, ${palette.surface2})`;
  const pvLeft = `color-mix(in srgb, ${palette.ink} 54%, ${palette.bg})`;
  const pvRight = `color-mix(in srgb, ${palette.ink} 36%, ${palette.bg})`;
  const accentLeft = `color-mix(in srgb, ${palette.accent} 76%, ${palette.bg})`;
  const accentRight = `color-mix(in srgb, ${palette.accent} 54%, ${palette.bg})`;

  return (
    <div style={{ ...ROOT, background: palette.bg, color: palette.ink }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <text x="72" y="216" fill={palette.ink} fontFamily={displayFont(mode, fonts)} fontSize="84" letterSpacing="-.02em">富余→缺口</text>
        <text x="72" y="1456" fill={palette.ink2} fontFamily={fonts.cnSub} fontSize="24">归一化</text>
      </svg>
      <svg viewBox="0 0 836 980" style={{ position: 'absolute', left: 72, top: 320, width: 836, height: 980 }}>
        <defs>
          <filter id={shadowId} x="-30%" y="-100%" width="160%" height="300%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>
        <g fill={palette.ink} opacity=".12" filter={`url(#${shadowId})`}>
          <ellipse cx="418" cy="648" rx="300" ry="48" />
          <ellipse cx="322" cy="696" rx="300" ry="48" />
        </g>
        <g fill="none" stroke={palette.line} strokeWidth="1.5" strokeOpacity=".7">
          <path d="M154 500 L730 764" />
          <path d="M58 548 L634 812" />
        </g>
        {PRISM_CELLS.map((cell) => {
          const start = (cell.j === 0 ? 12 : 24) + cell.i * 2;
          const growth = PRISM_GROW(invLerp(start, start + 30, f));
          if (growth <= 0) return null;
          const height = cell.value * PRISM_H * growth;
          const yTop = cell.yBase - height;
          const right = points([
            [cell.x + 48, yTop],
            [cell.x, yTop + 24],
            [cell.x, cell.yBase + 24],
            [cell.x + 48, cell.yBase],
          ]);
          const left = points([
            [cell.x - 48, yTop],
            [cell.x, yTop + 24],
            [cell.x, cell.yBase + 24],
            [cell.x - 48, cell.yBase],
          ]);
          const top = points([
            [cell.x, yTop - 24],
            [cell.x + 48, yTop],
            [cell.x, yTop + 24],
            [cell.x - 48, yTop],
          ]);
          return (
            <g key={`${cell.i}-${cell.j}`} className={cell.j === 0 ? 'prism-pv' : 'prism-load'}>
              <polygon className="face-right" points={right} fill={cell.j === 0 ? pvRight : accentRight} />
              <polygon className="face-left" points={left} fill={cell.j === 0 ? pvLeft : accentLeft} />
              <polygon
                className="face-top"
                points={top}
                fill={cell.j === 0 ? pvTop : palette.accent}
                stroke={palette.bg}
                strokeOpacity=".35"
                strokeWidth="1"
              />
            </g>
          );
        })}
        <g
          fill="none"
          stroke={palette.accent}
          strokeWidth="3"
          transform={`translate(${caliperX} ${caliperTop}) scale(1 ${caliperP}) translate(${-caliperX} ${-caliperTop})`}
        >
          <line x1={caliperX} y1={caliperTop} x2={caliperX} y2={caliperBottom} />
          <line x1={caliperX - 4} y1={caliperTop} x2={caliperX + 4} y2={caliperTop} />
          <line x1={caliperX - 4} y1={caliperBottom} x2={caliperX + 4} y2={caliperBottom} />
        </g>
        <g fill={palette.ink2} fontFamily={fonts.cnSub} fontSize="28">
          <text x={prismCenter(0, 0, 0).x - 40} y="424" textAnchor="end">光伏</text>
          <text x={prismCenter(0, 2, 0).x - 40} y="488" textAnchor="end">负荷</text>
        </g>
        <g fill={palette.ink2} fontFamily={fonts.dinMed} fontSize="28" style={STEADY_NUM_STYLE}>
          <text x={prismCenter(3, 0, 0).x} y="660" textAnchor="middle">12:00</text>
          <text x={b.x} y="888" textAnchor="middle">18:00</text>
        </g>
      </svg>
    </div>
  );
}

type FlipSlotProps = {
  oldValue: string;
  newValue: string;
  kind: 'digit' | 'sign' | 'dot';
  delayFrames: number;
  f: number;
  fonts: FontPack;
  first: boolean;
};

function FlipSlot({ oldValue, newValue, kind, delayFrames, f, fonts, first }: FlipSlotProps): React.ReactElement {
  const palette = WORLD.dark;
  const oldP = FLIP_TOP(invLerp(20 + delayFrames, 30 + delayFrames, f));
  const newP = FLIP_TOP(invLerp(30 + delayFrames, 40 + delayFrames, f));
  const width = kind === 'digit' ? 148 : kind === 'sign' ? 72 : 44;
  const halfBase: CSSProperties = {
    position: 'absolute',
    left: 0,
    width: '100%',
    height: '50%',
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
    transformStyle: 'preserve-3d',
  };
  const glyphBase: CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: 184,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: palette.ink,
    fontFamily: fonts.dinBlack,
    ...STEADY_NUM_STYLE,
  };
  const half = (
    value: string,
    position: 'top' | 'bottom',
    style: CSSProperties,
    key: string,
  ): React.ReactElement => (
    <div key={key} style={{ ...halfBase, [position === 'top' ? 'top' : 'bottom']: 0, ...style }}>
      <span style={{ ...glyphBase, transform: position === 'bottom' ? 'translateY(-92px)' : 'none' }}>{value}</span>
    </div>
  );

  return (
    <div
      className="flip-digit"
      data-kind={kind}
      style={{
        position: 'relative',
        flex: `0 0 ${width}px`,
        width,
        height: 184,
        marginLeft: first ? 0 : 16,
        overflow: 'hidden',
        borderRadius: kind === 'dot' ? 0 : 6,
        background: kind === 'dot' ? 'transparent' : palette.surface1,
        boxShadow: kind === 'dot' ? 'none' : `inset 0 0 0 1px ${palette.line}`,
        transformStyle: 'preserve-3d',
      }}
    >
      {half(oldValue, 'bottom', { zIndex: 1, opacity: f < 40 + delayFrames ? 1 : 0 }, 'old-bottom')}
      {half(newValue, 'top', { zIndex: 2, opacity: f >= 30 + delayFrames ? 1 : 0 }, 'new-top')}
      {half(oldValue, 'top', {
        zIndex: 4,
        transformOrigin: '50% 100%',
        transform: `rotateX(${-90 * oldP}deg)`,
      }, 'old-top')}
      {half(newValue, 'bottom', {
        zIndex: 3,
        transformOrigin: '50% 0%',
        transform: `rotateX(${90 * (1 - newP)}deg)`,
      }, 'new-bottom')}
      {kind !== 'dot' && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: palette.bg, opacity: 0.75, zIndex: 5 }} />
      )}
    </div>
  );
}

function dialArc(cx: number, cy: number, radius: number, startAngle: number, endAngle: number): string {
  const start = polar(cx, cy, radius, startAngle);
  const end = polar(cx, cy, radius, endAngle);
  const largeArc = endAngle - startAngle > 180 ? 1 : 0;
  return `M${start[0].toFixed(2)},${start[1].toFixed(2)} A${radius},${radius} 0 ${largeArc} 1 ${end[0].toFixed(2)},${end[1].toFixed(2)}`;
}

function MechanicalStage({
  t,
  variant,
  fonts,
  compact,
}: MechanicalDialFlapProps): React.ReactElement {
  const palette = WORLD.dark;
  const f = frameAt(t);
  const ramp = variant === 'ramp';
  const min = ramp ? 0 : -0.1;
  const max = ramp ? 100 : 0.1;
  const from = ramp ? 80 : 0;
  const to = ramp ? 30 : -0.05;
  const value = lerp(from, to, MECH(invLerp(12, 48, f)));
  const angle = -120 + ((value - min) / (max - min)) * 240;
  const lockP = smoothstep(invLerp(40, 48, f));
  const oldSlots = ramp ? ['8', '0'] : ['', '0', '.', '0', '0'];
  const newSlots = ramp ? ['3', '0'] : ['−', '0', '.', '0', '5'];
  const kinds = ramp
    ? ['digit', 'digit'] as const
    : ['sign', 'digit', 'dot', 'digit', 'digit'] as const;
  const rangeLabels = ramp
    ? [{ value: 0, label: '0' }, { value: 50, label: '50' }, { value: 100, label: '100' }]
    : [{ value: -0.1, label: '−0.10' }, { value: 0, label: '0' }, { value: 0.1, label: '0.10' }];

  return (
    <>
      <svg viewBox={`0 0 ${W} ${compact ? 1320 : H}`} style={{ ...SVG_FULL, height: compact ? 1320 : H }}>
        <text x="72" y="208" fill={palette.ink} fontFamily={fonts.cnSub} fontSize="84" letterSpacing="-.02em">{ramp ? '爬坡能力' : '负电价'}</text>
        {ramp && !compact && <text x="72" y="264" fill={palette.ink2} fontFamily={fonts.cnSub} fontSize="28">2号机</text>}
        <circle
          cx="420"
          cy="700"
          r="256"
          fill={palette.surface1}
          stroke={palette.line}
          strokeWidth="1"
          style={{ filter: 'drop-shadow(0 18px 24px rgba(0,0,0,.28))' }}
        />
        <circle cx="420" cy="700" r="204" fill={palette.bg} stroke={palette.surface2} strokeWidth="12" />
        <g stroke={palette.ink3} strokeLinecap="square">
          {Array.from({ length: 51 }, (_, index) => {
            const tickAngle = -120 + index * (240 / 50);
            const major = index % 5 === 0;
            const outer = polar(420, 700, 240, tickAngle);
            const inner = polar(420, 700, major ? 216 : 228, tickAngle);
            return <line key={index} x1={inner[0]} y1={inner[1]} x2={outer[0]} y2={outer[1]} strokeWidth={major ? 2 : 1} />;
          })}
        </g>
        <path d={dialArc(420, 700, 196, -120, angle)} fill="none" stroke={palette.accent} strokeWidth="4" />
        <g fill={palette.ink2} fontFamily={fonts.dinMed} fontSize="28" style={STEADY_NUM_STYLE}>
          {rangeLabels.map(({ value: labelValue, label }) => {
            const labelAngle = -120 + ((labelValue - min) / (max - min)) * 240;
            const position = polar(420, 700, 280, labelAngle);
            return <text key={label} x={position[0]} y={position[1] + 10} textAnchor="middle">{label}</text>;
          })}
        </g>
        <g transform={`translate(420 700) rotate(${angle})`}>
          <polygon points="0,-176 12,0 0,36 -12,0" fill={palette.ink} />
        </g>
        <circle cx="420" cy="700" r="18" fill={palette.surface2} stroke={palette.ink3} strokeWidth="1" />
        {ramp && !compact && <text x="852" y="1248" textAnchor="end" fill={palette.accent} fontFamily={fonts.cnSub} fontSize="28">调节变慢</text>}
      </svg>
      <div
        className="flip-panel"
        style={{
          position: 'absolute',
          left: 72,
          top: 1056,
          width: 836,
          height: 232,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 4,
          background: palette.surface1,
          boxShadow: `inset 0 0 0 1px ${palette.line}, 0 18px 48px rgba(0,0,0,${0.28 + lockP * 0.1})`,
        }}
      >
        <div
          className="flip-value"
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            direction: 'ltr',
            perspective: '900px',
            fontFamily: fonts.dinBlack,
            fontSize: 156,
            lineHeight: 1,
            ...STEADY_NUM_STYLE,
          }}
        >
          {oldSlots.map((oldValue, index) => (
            <FlipSlot
              key={`${variant}-${index}`}
              oldValue={oldValue}
              newValue={newSlots[index]}
              kind={kinds[index]}
              delayFrames={index === oldSlots.length - 1 ? 3 : 0}
              f={f}
              fonts={fonts}
              first={index === 0}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export const MechanicalDialFlap: React.FC<MechanicalDialFlapProps> = (props) => {
  const { compact = false } = props;
  if (compact) {
    return (
      <div style={{ position: 'absolute', right: 150, top: 352, width: 432, height: 528, overflow: 'hidden', pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: 1320, transform: 'scale(.4)', transformOrigin: '0 0' }}>
          <MechanicalStage {...props} compact />
        </div>
      </div>
    );
  }
  return (
    <div style={{ ...ROOT, background: WORLD.dark.bg }}>
      <MechanicalStage {...props} compact={false} />
    </div>
  );
};

export const DiagonalSlashCard: React.FC<DiagonalSlashCardProps> = ({
  t,
  title = '调节责任制',
  fonts,
}) => {
  const clipId = useStableId('slashClip');
  const f = frameAt(t);
  const enter = OUT(invLerp(0, 12, f));
  const exit = OUT(invLerp(242, 252, f));
  const clipX = 72 + 760 * exit;
  const clipWidth = 760 * Math.max(0, enter - exit);
  const blockP = OUT(invLerp(20, 28, f));
  const baselineP = OUT(invLerp(26, 34, f));

  return (
    <div style={{ ...ROOT, background: WORLD.light.bg }}>
      <PaperGrainOverlay mode="light" />
      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, zIndex: 1 }}>
        <defs>
          <clipPath id={clipId}>
            <rect x={clipX} y="0" width={clipWidth} height={H} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <path d="M72 662 L832 500 L832 732 L72 894 Z" fill="#181B1E" />
          <g fill={WORLD.light.bg} fontFamily={fonts.cnSub} fontSize="96" letterSpacing="-.02em">
            {Array.from(title).map((character, index) => {
              const p = OUT(invLerp(8 + index * 2, 18 + index * 2, f));
              return (
                <text
                  key={`${character}-${index}`}
                  x={116 + index * 96}
                  y={752 + 32 * (1 - p)}
                  opacity={p}
                  style={{ filter: `blur(${6 * (1 - p)}px)` }}
                >
                  {character}
                </text>
              );
            })}
          </g>
          <rect
            x="792"
            y="584"
            width="24"
            height="72"
            fill="#1F6D67"
            transform={`translate(792 584) scale(1 ${blockP}) translate(-792 -584)`}
          />
          <line
            x1="116"
            y1="800"
            x2="500"
            y2="800"
            stroke={WORLD.light.bg}
            strokeOpacity=".32"
            strokeWidth="1"
            transform={`translate(116 800) scale(${baselineP} 1) translate(-116 -800)`}
          />
        </g>
      </svg>
    </div>
  );
}

type CurvePoint = readonly [number, number];

function cubicPoint(p0: CurvePoint, p1: CurvePoint, p2: CurvePoint, p3: CurvePoint, u: number): CurvePoint {
  const v = 1 - u;
  return [
    v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0],
    v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1],
  ] as const;
}

const ENERGY_CURVES: ReadonlyArray<readonly [CurvePoint, CurvePoint, CurvePoint, CurvePoint]> = [
  [[70, 330], [140, 315], [190, 280], [250, 292]],
  [[250, 292], [320, 306], [360, 250], [430, 262]],
  [[430, 262], [500, 274], [560, 180], [625, 202]],
  [[625, 202], [675, 220], [710, 260], [730, 282]],
];

const ENERGY_SAMPLES: CurvePoint[] = ENERGY_CURVES.flatMap((curve, curveIndex) => (
  Array.from({ length: curveIndex === ENERGY_CURVES.length - 1 ? 9 : 8 }, (_, sampleIndex) => (
    cubicPoint(curve[0], curve[1], curve[2], curve[3], sampleIndex / 8)
  ))
));

const ENERGY_FRONT = 'M70 380 L70 330 C140 315 190 280 250 292 C320 306 360 250 430 262 C500 274 560 180 625 202 C675 220 710 260 730 282 L730 380 Z';
const REGULATION_SLICE = 'M120 820 C180 760 260 745 330 780 L360 820 Z';
const ENERGY_RIBBON = points([
  ...ENERGY_SAMPLES,
  ...ENERGY_SAMPLES.slice().reverse().map(([x, y]) => [x + 42, y - 28] as const),
]);

export const DoubleLayerConcept: React.FC<DoubleLayerConceptProps> = ({ t, fonts }) => {
  const prefix = useStableId('doubleLayer');
  const revealId = `${prefix}-frontReveal`;
  const hatchId = `${prefix}-cutHatch`;
  const shadowId = `${prefix}-solidShadow`;
  const palette = WORLD.light;
  // The shared 198-design-frame choreography is sample-locked to the 8.8 s hand-off.
  const f = t <= 8.8
    ? clamp01(t / 8.8) * 48
    : 48 + clamp01((t - 8.8) / 8.7) * 150;
  const extrusion = OUT(invLerp(0, 18, f));
  const frontReveal = OUT(invLerp(0, 36, f));
  const lowerReveal = OUT(invLerp(36, 48, f));
  const transfer = INOUT(invLerp(48, 78, f));
  const landed = f >= 78;
  const moving = f >= 48 && f < 78;
  const formulaOpacity = smoothstep(invLerp(90, 102, f));
  const mismatchOpacity = 1 - smoothstep(invLerp(48, 60, f));
  const backSamples = ENERGY_SAMPLES.map(([x, y]) => [x + 42 * extrusion, y - 28 * extrusion] as const);
  const liveRibbon = points([...ENERGY_SAMPLES, ...backSamples.slice().reverse()]);

  const slice = (key: string, transform: string, fill: string): React.ReactElement => (
    <use key={key} href="#regulationSlice" transform={transform} fill={fill} stroke={palette.accent} strokeWidth="1.5" />
  );

  return (
    <div style={{ ...ROOT, background: palette.bg }}>
      <PaperGrainOverlay mode="light" />
      <svg viewBox="0 0 836 1160" style={{ position: 'absolute', left: 72, top: 288, width: 836, height: 1160, zIndex: 1 }}>
        <defs>
          <path id="energyFront" d={ENERGY_FRONT} />
          <path id="regulationSlice" d={REGULATION_SLICE} />
          <clipPath id={revealId}>
            <rect x="70" y="120" width={660 * frontReveal} height="300" />
          </clipPath>
          <pattern id={hatchId} width="12" height="12" patternUnits="userSpaceOnUse">
            <rect width="12" height="12" fill={palette.bg} />
            <path d="M-3 3 L3 -3 M0 12 L12 0 M9 15 L15 9" fill="none" stroke={palette.accent} strokeWidth="1.5" />
          </pattern>
          <filter id={shadowId} x="-20%" y="-30%" width="150%" height="180%">
            <feDropShadow dx="0" dy="18" stdDeviation="9" floodColor="#463826" floodOpacity=".10" />
          </filter>
        </defs>

        <g stroke={palette.line} strokeWidth="1">
          <line x1="70" y1="420" x2="70" y2="650" />
          <line x1="730" y1="420" x2="730" y2="650" />
        </g>

        <g>
          <use
            href="#energyFront"
            transform={`translate(${84 * extrusion} ${-56 * extrusion})`}
            fill={`color-mix(in srgb, ${palette.accent} 18%, ${palette.bg})`}
          />
          <use
            href="#energyFront"
            transform={`translate(${42 * extrusion} ${-28 * extrusion})`}
            fill={`color-mix(in srgb, ${palette.accent} 32%, ${palette.bg})`}
          />
          <polygon points={extrusion >= 0.999 ? ENERGY_RIBBON : liveRibbon} fill={`color-mix(in srgb, ${palette.accent} 76%, ${palette.bg})`} />
          <polygon
            points={points([[70, 330], [70 + 42 * extrusion, 330 - 28 * extrusion], [70 + 42 * extrusion, 380 - 28 * extrusion], [70, 380]])}
            fill={`color-mix(in srgb, ${palette.accent} 76%, ${palette.bg})`}
          />
          <polygon
            points={points([[730, 282], [730 + 42 * extrusion, 282 - 28 * extrusion], [730 + 42 * extrusion, 380 - 28 * extrusion], [730, 380]])}
            fill={`color-mix(in srgb, ${palette.accent} 54%, ${palette.bg})`}
          />
          <g clipPath={`url(#${revealId})`} filter={`url(#${shadowId})`}>
            <use href="#energyFront" fill={palette.accent} fillOpacity=".90" />
            <use href="#energyFront" fill="none" stroke={palette.ink} strokeWidth="1.5" strokeOpacity=".32" />
          </g>
          <path d="M584 402 V384 H656 V402" fill="none" stroke={palette.alert} strokeWidth="3" opacity={mismatchOpacity} />
        </g>
        <text x="70" y="104" fill={palette.ink} fontFamily={fonts.cnReg} fontSize="28">替量</text>
        <text x="70" y="674" fill={palette.ink} fontFamily={fonts.cnReg} fontSize="28">调量</text>

        <line x1="70" y1="820" x2="730" y2="820" stroke={palette.ink} strokeWidth="1.5" opacity={lowerReveal} />
        {!moving && !landed && lowerReveal > 0 && (
          <g opacity={lowerReveal}>{slice('sourceSlice', 'translate(0 0)', `url(#${hatchId})`)}</g>
        )}
        {moving && slice(
          'movingSlice',
          `translate(${350 * transfer} ${-40 * Math.sin(Math.PI * transfer)})`,
          `url(#${hatchId})`,
        )}
        {landed && (
          <>
            {slice('minusSlice', 'translate(0 0)', `url(#${hatchId})`)}
            {slice('plusSlice', 'translate(350 0)', palette.accent)}
          </>
        )}

        <g fill={palette.ink2} fontFamily={fonts.dinMed} fontSize="28" style={STEADY_NUM_STYLE}>
          <text x="220" y="896" textAnchor="middle" opacity={lowerReveal}>12:00</text>
          <text x="570" y="896" textAnchor="middle" opacity={lowerReveal}>18:00</text>
        </g>
        {landed && (
          <g fill={palette.ink} fontFamily={fonts.dinBlack} fontSize="40" style={STEADY_NUM_STYLE}>
            <text x="220" y="850" textAnchor="middle">−A</text>
            <text x="570" y="850" textAnchor="middle">+A</text>
          </g>
        )}
        <text
          x="418"
          y="962"
          textAnchor="middle"
          fill={palette.ink}
          fontFamily={fonts.dinBlack}
          fontSize="40"
          opacity={formulaOpacity}
          style={STEADY_NUM_STYLE}
        >
          ∑R=0
        </text>
      </svg>
    </div>
  );
};

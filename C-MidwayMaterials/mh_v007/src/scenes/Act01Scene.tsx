// Act 1 — 10-Shot Multi-Scene Hook (0.000..40.000s, sample-locked to ACT1_S 1.00x)
// 1-01 正午 H3 实景 → 1-02 储能满仓/负电价 → 1-03 傍晚 H3 实景 → 1-04 双曲线视窗
// → 1-05 3D 泰拉棱柱地形 + 棱柱落差 → 1-06 啮合计时舱 → 1-07 调度大厅
// → 1-08 全网平衡球 → 1-09 单核过载问号 → 1-10 十二主体共解（末 0.5s 交 t06）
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
} from '../lib/tokens';
import {
  OUT,
  INOUT,
  WHIP,
  SNAP,
  MECH,
  clamp01,
  invLerp,
  lerp,
  smoothstep,
  areaPath,
  curvePath,
} from '../lib/motion';
import { ACT1_CAPTIONS, CaptionCue } from '../lib/timeline_100x';
import {
  PaperGrainOverlay,
  CaptionStrip,
  ImpactBurst,
  SwayingCurveViewport,
  PrismRelief,
  MechanicalDialFlap,
} from '../components/EditorialComponents';

export interface Act01SceneProps {
  t: number; // local seconds in [0, 40.0] (synced to ACT1_S 0.000..39.357s)
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
}

/* ------------------------------------------------------------------ */
/* Shared geometry, palette & helpers                                  */
/* ------------------------------------------------------------------ */

const D = WORLD.dark;
const GOLD = D.gold;
const CYAN = D.cyan;
const ALERT = D.accent;

/** 10-shot cut ledger (seconds, left-closed / right-open) */
const SHOT = {
  s01: 0.0,
  s02: 2.7,
  s03: 5.85,
  s04: 9.3,
  s05: 14.3,
  s05b: 17.4,
  s06: 19.95,
  s07: 23.35,
  s08: 27.15,
  s09: 31.1,
  s10: 35.1,
  end: 40.0,
} as const;

/** H3 clips are 6.45s, Blender C1 is 8.0s — holdAt is always clamped inside the asset. */
const H3_MAX = 6.4;
const C1_MAX = 7.95;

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

type ShotProps = { t: number; fonts: FontPack; media: MediaPack };

/** Stable, colon-free SVG defs id (mirrors the shared kit so url(#id) never breaks). */
function useStableId(prefix: string): string {
  return `${prefix}-${React.useId().replace(/:/g, '')}`;
}

/** Dark-world display heading (Sarasa Bold step-down, 84px, title zone y=128..320). */
const ShotTitle: React.FC<{ text: string; fonts: FontPack; p: number; color?: string }> = ({
  text,
  fonts,
  p,
  color = D.ink,
}) => (
  <div
    style={{
      position: 'absolute',
      left: SAFE.x,
      top: 132,
      width: SAFE.w,
      fontFamily: fonts.cnSub,
      fontSize: 84,
      lineHeight: '96px',
      letterSpacing: '-0.02em',
      color,
      whiteSpace: 'nowrap',
      opacity: p,
    }}
  >
    {text}
  </div>
);

/* ------------------------------------------------------------------ */
/* 1-01 0.00–2.70 正午：H3 全屏 + 金色 PV 盈余面积越过需求线 + 12:00      */
/* ------------------------------------------------------------------ */

const CHART = { x0: 72, x1: 908, base: 1330, h: 560 };
const DEMAND_Y = 1040;
const SUN = { x: 760, y: 480, r: 96 };

/** Noon PV surplus shape: sits exactly on the demand line at both ends, peaks at 12:00. */
const pvSurplus = (u: number): number => 0.5 + 0.5 * Math.exp(-Math.pow((u - 0.5) / 0.3, 2));

const Shot01Noon: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const clipId = useStableId('a1clip');
  const local = clampRange(t - SHOT.s01, 0, SHOT.s02 - SHOT.s01 + 0.5);
  const push = 1 + 0.07 * invLerp(0, 3.2, local); // 微推镜 1→1.07
  const grow = 1.35 * OUT(invLerp(0.12, 2.3, local)); // 面积 scaleY 0→1.35，越过需求线后溢出
  const wipe = OUT(invLerp(0.1, 0.42, local)); // t03 沿板边 18f
  const clock = OUT(invLerp(0.05, 0.5, local));
  const sun = OUT(invLerp(2.25, 2.7, local)); // t02 太阳光斑预长成 96px
  const flow = (local * 300) % 240;
  const area = areaPath(pvSurplus, CHART.x0, CHART.x1, CHART.base, CHART.h, 1, 96);
  const edge = curvePath(pvSurplus, CHART.x0, CHART.x1, CHART.base, CHART.h, 1, 96);

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 42%' }}>
        <Video asset={media.s01aNoon} holdAt={clampRange(local, 0, H3_MAX)} style={VIDEO_STYLE} />
      </div>
      <div
        style={{
          ...FULL,
          background:
            'linear-gradient(180deg, rgba(8,10,13,.76) 0%, rgba(8,10,13,.32) 20%, rgba(8,10,13,0) 38%, rgba(8,10,13,0) 60%, rgba(8,10,13,.66) 100%)',
        }}
      />
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={clipId}>
            <rect x={CHART.x0} y={340} width={836 * wipe} height={1010} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <line x1={CHART.x0} y1={CHART.base} x2={CHART.x1} y2={CHART.base} stroke={D.ink3} strokeWidth={1.5} />
          <g transform={`translate(0 ${CHART.base}) scale(1 ${grow.toFixed(4)}) translate(0 ${-CHART.base})`}>
            <path d={area} fill={GOLD} fillOpacity={0.42} />
            <path d={edge} fill="none" stroke={GOLD} strokeWidth={4} vectorEffect="non-scaling-stroke" />
            {/* 盈余光流：沿面积顶边持续向右冲向储能 */}
            <path
              d={edge}
              fill="none"
              stroke="#FFF4D6"
              strokeWidth={5}
              strokeDasharray="90 150"
              strokeDashoffset={-flow}
              strokeOpacity={0.9}
              vectorEffect="non-scaling-stroke"
            />
          </g>
          {/* 稳定需求线：全程不动，作对照 */}
          <line
            x1={CHART.x0}
            y1={DEMAND_Y}
            x2={CHART.x1}
            y2={DEMAND_Y}
            stroke={D.ink}
            strokeWidth={2}
            strokeDasharray="12 10"
            strokeOpacity={0.86}
          />
        </g>
        <text x={CHART.x1} y={DEMAND_Y - 16} textAnchor="end" fill={D.ink2} fontFamily={fonts.cnSub} fontSize={28}>
          需求
        </text>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: SAFE.x,
          top: 128,
          width: SAFE.w,
          textAlign: 'right',
          fontFamily: fonts.dinCond,
          fontSize: 176,
          lineHeight: '152px',
          color: D.ink,
          opacity: clock,
          transform: `translateY(${lerp(-24, 0, clock).toFixed(1)}px)`,
          ...STEADY_NUM_STYLE,
        }}
      >
        12:00
      </div>
      {sun > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: SUN.x - 130,
            top: SUN.y - 130,
            width: 260,
            height: 260,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, #FFF8E2 0%, #F6C777 55%, #F0B45A 73.8%, rgba(240,180,90,0) 100%)',
            transform: `scale(${sun.toFixed(4)})`,
          }}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-02 2.70–5.85 储能满仓：t02 圆形 Match-cut + 负电价机械翻牌           */
/* ------------------------------------------------------------------ */

const DIAL_DELAY = 1.6; // 翻牌在 local 2.40s（全局 5.10s）锁死，落在“负数”上
const LAMP = { x: 666, y: 632, r: 96 };

const Shot02Storage: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const local = clampRange(t - SHOT.s02, 0, SHOT.s03 - SHOT.s02 + 0.5);
  const open = OUT(invLerp(0, 0.5, local));
  const radius = lerp(SUN.r, 1700, open);
  const dialIn = OUT(invLerp(0.3, 0.8, local));
  const dialT = clampRange(local - DIAL_DELAY, 0, 4);
  const lockFrame = Math.floor((local - (DIAL_DELAY + 0.8)) * 60);
  const lamp = OUT(invLerp(2.7, 3.15, local)); // t02 储能指示灯预长成下一镜入口

  return (
    <div style={{ ...FULL, clipPath: `circle(${radius.toFixed(1)}px at ${SUN.x}px ${SUN.y}px)` }}>
      <div style={{ ...FULL, filter: 'saturate(.78) brightness(.84)' }}>
        <Video asset={media.s04Storage} holdAt={clampRange(local, 0, H3_MAX)} style={VIDEO_STYLE} />
      </div>
      <div
        style={{
          ...FULL,
          background:
            'linear-gradient(180deg, rgba(10,17,26,.62) 0%, rgba(10,17,26,.26) 30%, rgba(10,17,26,.16) 70%, rgba(10,17,26,.72) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: dialIn,
          transform: `translateY(${lerp(56, 0, dialIn).toFixed(1)}px)`,
        }}
      >
        <MechanicalDialFlap t={dialT} variant="price" compact fonts={fonts} />
      </div>
      {/* 2f 橙红冲击线：与 −0.05 锁死同帧 */}
      {lockFrame >= 0 && lockFrame < 2 && (
        <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
          <line x1={452} y1={820} x2={908} y2={820} stroke={ALERT} strokeWidth={lockFrame === 0 ? 8 : 3} />
          <line x1={470} y1={796} x2={430} y2={844} stroke={ALERT} strokeWidth={4} />
          <line x1={872} y1={796} x2={904} y2={844} stroke={ALERT} strokeWidth={4} />
        </svg>
      )}
      {lamp > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: LAMP.x - 130,
            top: LAMP.y - 130,
            width: 260,
            height: 260,
            borderRadius: '50%',
            background:
              'radial-gradient(circle, #FFF8E2 0%, #9FE3F2 55%, #58C4DC 73.8%, rgba(88,196,220,0) 100%)',
            transform: `scale(${lamp.toFixed(4)})`,
          }}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-03 5.85–9.30 傍晚：t02 指示灯 Match-cut + 18:00 翻牌 + PV 滑落       */
/* ------------------------------------------------------------------ */

const FLIP_H = 184;
const CLOCK_FROM = ['1', '7', ':', '5', '9'];
const CLOCK_TO = ['1', '8', ':', '0', '0'];
const CLOCK_KIND: ReadonlyArray<'digit' | 'colon'> = ['digit', 'digit', 'colon', 'digit', 'digit'];
const CLOCK_DELAY = [0, 0, 0, 2, 4];

const FlipSlot: React.FC<{
  from: string;
  to: string;
  f: number;
  delay: number;
  width: number;
  fonts: FontPack;
  kind: 'digit' | 'colon';
}> = ({ from, to, f, delay, width, fonts, kind }) => {
  const still = kind === 'colon' || from === to;
  const oldP = still ? 0 : MECH(invLerp(20 + delay, 30 + delay, f));
  const newP = still ? 1 : MECH(invLerp(30 + delay, 40 + delay, f));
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
        marginLeft: 16,
        overflow: 'hidden',
        borderRadius: kind === 'colon' ? 0 : 6,
        background: kind === 'colon' ? 'transparent' : D.surface1,
        boxShadow: kind === 'colon' ? 'none' : `inset 0 0 0 1px ${D.line}`,
        transformStyle: 'preserve-3d',
      }}
    >
      {kind === 'colon' ? (
        <span style={glyph}>{to}</span>
      ) : (
        <>
          {half(from, 'bottom', { zIndex: 1, opacity: f < 40 + delay ? 1 : 0 }, 'old-bottom')}
          {half(to, 'top', { zIndex: 2, opacity: f >= 30 + delay ? 1 : 0 }, 'new-top')}
          {half(from, 'top', { zIndex: 4, transformOrigin: '50% 100%', transform: `rotateX(${(-90 * oldP).toFixed(2)}deg)` }, 'old-top')}
          {half(to, 'bottom', { zIndex: 3, transformOrigin: '50% 0%', transform: `rotateX(${(90 * (1 - newP)).toFixed(2)}deg)` }, 'new-bottom')}
          <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: D.bg, opacity: 0.75, zIndex: 5 }} />
        </>
      )}
    </div>
  );
};

const DUSK_CHART = { x0: 72, x1: 908, base: 1330, h: 700 };
/** PV 出力自 12:00 峰值一路滑落到 18:00 归零。 */
const duskPv = (u: number): number => 0.02 + 0.93 * Math.exp(-Math.pow((u - 0.18) / 0.3, 2));

const Shot03Dusk: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const clipId = useStableId('a1clip');
  const local = clampRange(t - SHOT.s03, 0, SHOT.s04 - SHOT.s03 + 0.5);
  const open = OUT(invLerp(0, 0.5, local));
  const radius = lerp(LAMP.r, 1700, open);
  const push = 1 + 0.06 * invLerp(0, 3.9, local);
  const cool = smoothstep(invLerp(0.2, 2.6, local)); // 色温冷却
  const drop = OUT(invLerp(0.55, 1.75, local)); // t03 遮罩 72f 滑落
  const f = Math.max(0, (local - 0.25) * 60);
  const path = curvePath(duskPv, DUSK_CHART.x0, DUSK_CHART.x1, DUSK_CHART.base, DUSK_CHART.h, 1, 96);
  const area = areaPath(duskPv, DUSK_CHART.x0, DUSK_CHART.x1, DUSK_CHART.base, DUSK_CHART.h, 1, 96);
  const headX = DUSK_CHART.x0 + drop * (DUSK_CHART.x1 - DUSK_CHART.x0);
  const headY = DUSK_CHART.base - duskPv(drop) * DUSK_CHART.h;
  const maskX = DUSK_CHART.x0 + drop * 836;

  return (
    <div style={{ ...FULL, clipPath: `circle(${radius.toFixed(1)}px at ${LAMP.x}px ${LAMP.y}px)` }}>
      <div
        style={{
          ...FULL,
          transform: `scale(${push.toFixed(4)})`,
          transformOrigin: '50% 55%',
          filter: `saturate(${lerp(1, 0.7, cool).toFixed(3)}) brightness(${lerp(1, 0.88, cool).toFixed(3)})`,
        }}
      >
        <Video asset={media.s01bDusk} holdAt={clampRange(local, 0, H3_MAX)} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, background: `rgba(10,17,26,${lerp(0.06, 0.42, cool).toFixed(3)})` }} />
      <div
        style={{
          ...FULL,
          background: 'linear-gradient(180deg, rgba(8,10,13,.72) 0%, rgba(8,10,13,.24) 22%, rgba(8,10,13,0) 40%)',
        }}
      />
      {/* 顶部超大机械翻牌：17:59 → 18:00 锁定 */}
      <div
        style={{
          position: 'absolute',
          left: SAFE.x,
          top: 116,
          width: SAFE.w,
          height: 224,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 4,
          background: D.surface1,
          boxShadow: `inset 0 0 0 1px ${D.line}, 0 18px 48px rgba(0,0,0,.34)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            direction: 'ltr',
            perspective: '900px',
            fontFamily: fonts.dinBlack,
            fontSize: 156,
            lineHeight: 1,
            ...STEADY_NUM_STYLE,
          }}
        >
          {CLOCK_FROM.map((from, index) => (
            <FlipSlot
              key={`clock-${index}`}
              from={from}
              to={CLOCK_TO[index]}
              kind={CLOCK_KIND[index]}
              delay={CLOCK_DELAY[index]}
              width={CLOCK_KIND[index] === 'colon' ? 44 : 148}
              f={f}
              fonts={fonts}
            />
          ))}
        </div>
      </div>
      {/* 沿光伏板边缘滑落的金色 PV 曲线（t03 遮罩） */}
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={clipId}>
            <rect x={DUSK_CHART.x0} y={360} width={836 * drop} height={1000} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <path d={area} fill={GOLD} fillOpacity={0.2} />
          <path d={path} fill="none" stroke={GOLD} strokeWidth={5} vectorEffect="non-scaling-stroke" />
          <line x1={DUSK_CHART.x0} y1={DUSK_CHART.base} x2={DUSK_CHART.x1} y2={DUSK_CHART.base} stroke={D.ink3} strokeWidth={1.5} />
        </g>
        {drop > 0.01 && drop < 0.995 && (
          <g>
            <line x1={maskX} y1={360} x2={maskX} y2={DUSK_CHART.base} stroke={D.ink} strokeWidth={1.5} strokeOpacity={0.6} />
            <circle cx={headX} cy={headY} r={9} fill={GOLD} />
          </g>
        )}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-04 9.30–14.30 暗世界工程平面：三片错位遮罩 → SwayingCurveViewport     */
/* ------------------------------------------------------------------ */

const BAND_Y = [0, 640, 1280, 1920];
const BAND_SPEED = [1.25, 1.0, 0.78];
const BAND_DELAY = [0, 0.05, 0.1];

const AcFanIcon: React.FC<{ cx: number; cy: number; rot: number }> = ({ cx, cy, rot }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <circle r={30} fill="none" stroke={D.ink3} strokeWidth={1.5} />
    <g transform={`rotate(${rot.toFixed(2)})`} fill={CYAN}>
      {[0, 120, 240].map((a) => (
        <path key={a} d="M0 0 C8 -10 10 -22 0 -26 C-10 -22 -8 -10 0 0 Z" transform={`rotate(${a})`} />
      ))}
    </g>
    <circle r={4} fill={D.bg} />
  </g>
);

const LoadJumpIcon: React.FC<{ cx: number; cy: number; p: number }> = ({ cx, cy, p }) => (
  <g transform={`translate(${cx} ${cy})`} fill="none" stroke={GOLD} strokeWidth={4} strokeLinecap="square">
    <polyline points="-26,22 -8,22 -8,4 8,4 8,-12" />
    <polygon points="8,-28 20,-10 -4,-10" fill={GOLD} stroke="none" transform={`translate(0 ${lerp(8, 0, p).toFixed(1)})`} />
  </g>
);

const Shot04Curve: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = clampRange(t - SHOT.s04, 0, SHOT.s05 - SHOT.s04);
  const bands = BAND_SPEED.map((speed, i) => SNAP(invLerp(BAND_DELAY[i], BAND_DELAY[i] + 0.3 / speed, local)));
  const xs = bands.map((p) => W * p);
  const polygon = `polygon(0px 0px, ${xs[0].toFixed(1)}px 0px, ${xs[0].toFixed(1)}px ${BAND_Y[1]}px, ${xs[1].toFixed(1)}px ${BAND_Y[1]}px, ${xs[1].toFixed(1)}px ${BAND_Y[2]}px, ${xs[2].toFixed(1)}px ${BAND_Y[2]}px, ${xs[2].toFixed(1)}px ${BAND_Y[3]}px, 0px ${BAND_Y[3]}px)`;
  const push = 1 + 0.03 * invLerp(0, 5, local);
  const fanRot = local * 500;
  const jump = (local * 1.6) % 1;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, clipPath: polygon }}>
        <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 46%' }}>
          <SwayingCurveViewport t={local} fonts={fonts} mode="dark" />
        </div>
      </div>
      {/* 三片实物边界线：贴遮罩前沿 */}
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {bands.map((p, i) =>
          p > 0.01 && p < 0.99 ? (
            <line
              key={`band-${i}`}
              x1={xs[i]}
              y1={BAND_Y[i]}
              x2={xs[i]}
              y2={BAND_Y[i + 1]}
              stroke={i === 1 ? GOLD : D.ink}
              strokeWidth={3}
            />
          ) : null,
        )}
        {/* 右上角两个极简几何辅助元素：空调扇叶旋转 + 用电跃升 */}
        <AcFanIcon cx={800} cy={292} rot={fanRot} />
        <LoadJumpIcon cx={868} cy={292} p={OUT(jump)} />
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-05 14.30–19.95 硬切 3D 泰拉棱柱地形 → t09 色块擦切 PrismRelief       */
/* ------------------------------------------------------------------ */

const Shot05Terrain3D: React.FC<ShotProps> = ({ t, media }) => {
  const local = clampRange(t - SHOT.s05, 0, SHOT.s05b - SHOT.s05 + 0.3);
  // 3D C1（8.0s）取 1.6s→6.6s 段：午间金山塌陷为 18:00 峡谷的全过程
  const hold = clampRange(1.6 + local * 1.6, 0, C1_MAX);
  const push = 1 + 0.05 * invLerp(0, 3.4, local);
  const shift = smoothstep(invLerp(0.3, 2.9, local)); // 光色极性：富余金 → 吃紧橙红

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={media.scene3dC1} holdAt={hold} style={VIDEO_STYLE} />
      </div>
      <div
        style={{
          ...FULL,
          background: `linear-gradient(180deg, rgba(240,180,90,${(0.16 * (1 - shift)).toFixed(3)}) 0%, rgba(224,106,71,${(0.18 * shift).toFixed(3)}) 100%)`,
        }}
      />
      <div
        style={{
          ...FULL,
          background: 'linear-gradient(180deg, rgba(8,10,13,.52) 0%, rgba(8,10,13,0) 26%, rgba(8,10,13,0) 72%, rgba(8,10,13,.66) 100%)',
        }}
      />
    </div>
  );
};

const Shot05Prism: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = clampRange(t - SHOT.s05b, 0, SHOT.s06 - SHOT.s05b + 0.33);
  const wipe = SNAP(invLerp(0, 0.3, local)); // t09 色块擦切 18f
  const push = 1 + 0.035 * invLerp(0, 2.9, local);
  const scan = (local / 1.1) % 1;
  const whipP = invLerp(SHOT.s06 - SHOT.s05b, SHOT.s06 - SHOT.s05b + 0.33, local);
  const whipK = WHIP(whipP);
  const whipVel = Math.sin(clamp01(whipP) * Math.PI);
  const edgeX = W * wipe;

  return (
    <div style={FULL}>
      <div
        style={{
          ...FULL,
          transform: `translateX(${(-1160 * whipK).toFixed(1)}px) rotate(${(-3.4 * whipVel).toFixed(2)}deg)`,
          filter: whipVel > 0.02 ? `blur(${(14 * Math.pow(whipVel, 1.4)).toFixed(1)}px)` : undefined,
        }}
      >
        <div style={{ ...FULL, clipPath: `inset(0 ${(100 - 100 * wipe).toFixed(2)}% 0 0)` }}>
          <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 52%' }}>
            <PrismRelief t={local} fonts={fonts} mode="dark" />
          </div>
        </div>
        {/* 扫描线：保证棱柱定格后仍有数据变量在动 */}
        {wipe >= 0.999 && (
          <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
            <line
              x1={SAFE.x + SAFE.w * scan}
              y1={360}
              x2={SAFE.x + SAFE.w * scan}
              y2={1300}
              stroke={ALERT}
              strokeWidth={2}
              strokeOpacity={0.32}
            />
          </svg>
        )}
      </div>
      {/* t09 色块：橙红前沿 + 次级面跟随 */}
      {wipe > 0.001 && wipe < 0.999 && (
        <>
          <div style={{ position: 'absolute', left: edgeX - 96, top: 0, width: 96, height: H, background: D.surface2 }} />
          <div style={{ position: 'absolute', left: edgeX - 24, top: 0, width: 24, height: H, background: ALERT }} />
        </>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-06 19.95–23.35 暗钢计时舱：两条 60 齿对向啮合带 + 扫描游标 + 严丝合缝  */
/* ------------------------------------------------------------------ */

const PITCH = 41.8; // 20 齿可见窗口；整条带 60 齿 = 60 秒
const TOP_Y = 812;
const BOT_Y = 1004;
const TOOTH = 46;
const TOOTH_W = PITCH * 0.5;
const MESH_Y = (TOP_Y + BOT_Y) / 2;

const Shot06Chamber: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const clipId = useStableId('a1clip');
  const local = clampRange(t - SHOT.s06, 0, SHOT.s07 - SHOT.s06 + 0.6);
  const whipP = invLerp(0, 0.33, local); // t04 非对称 whip 20f
  const whipK = WHIP(whipP);
  const whipVel = Math.sin(clamp01(whipP) * Math.PI);
  const exitP = SNAP(invLerp(SHOT.s07 - SHOT.s06, SHOT.s07 - SHOT.s06 + 0.6, local)); // t05 穿入啮合点
  const phase = 18 * (1 - MECH(invLerp(0.4, 2.35, local)));
  const locked = phase <= 0.05;
  const lockFlash = locked ? Math.max(0, 1 - (local - 2.35) / 0.3) : 0;
  const scroll = (local * PITCH) % PITCH; // 每秒走一齿
  const err = (phase / 18) * (PITCH / 2); // 18° = 半齿错位，0° = 完全咬合
  const focus = OUT(invLerp(0.1, 0.6, local));
  const second = Math.floor(local);
  const stepP = MECH(clamp01((local - second) / 0.18));
  const cursorX = 72 + 3 * PITCH + (second + stepP) * PITCH;
  const topTeeth: number[] = [];
  const botTeeth: number[] = [];
  for (let i = -1; i <= 21; i += 1) {
    const x = 72 + PITCH * 0.25 + i * PITCH - scroll;
    topTeeth.push(x);
    botTeeth.push(x + PITCH / 2 + err);
  }

  return (
    <div
      style={{
        ...FULL,
        background: D.bg,
        transform: `translateX(${((1 - whipK) * 1160).toFixed(1)}px) rotate(${((1 - whipK) * -3.4).toFixed(2)}deg) scale(${lerp(1, 3.2, exitP).toFixed(4)})`,
        transformOrigin: `540px ${MESH_Y}px`,
        opacity: 1 - exitP,
        filter: whipVel > 0.02 || exitP > 0.02 ? `blur(${(14 * Math.pow(whipVel, 1.4) + 12 * exitP).toFixed(1)}px)` : undefined,
      }}
    >
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={clipId}>
            <rect x={72} y={TOP_Y - 130} width={836} height={BOT_Y - TOP_Y + 260} />
          </clipPath>
        </defs>
        {/* 计时舱背景刻度 */}
        <g stroke={D.line} strokeWidth={1} strokeOpacity={0.6}>
          {Array.from({ length: 21 }, (_, i) => (
            <line key={`tick-${i}`} x1={72 + i * PITCH} y1={560} x2={72 + i * PITCH} y2={600} />
          ))}
          <line x1={72} y1={560} x2={908} y2={560} />
        </g>
        <g clipPath={`url(#${clipId})`} style={{ filter: focus < 0.99 ? `blur(${lerp(10, 0, focus).toFixed(1)}px)` : undefined }}>
          {/* 发电带（金齿） */}
          <rect x={72} y={TOP_Y - 96} width={836} height={96} fill={D.surface2} stroke={D.line} strokeWidth={1} />
          {topTeeth.map((x, i) => (
            <rect key={`tt-${i}`} x={x} y={TOP_Y} width={TOOTH_W} height={TOOTH} fill={GOLD} />
          ))}
          {/* 用电带（青齿） */}
          <rect x={72} y={BOT_Y} width={836} height={96} fill={D.surface2} stroke={D.line} strokeWidth={1} />
          {botTeeth.map((x, i) => (
            <rect key={`bt-${i}`} x={x} y={BOT_Y - TOOTH} width={TOOTH_W} height={TOOTH} fill={CYAN} />
          ))}
          {/* 啮合线：锁死时亮起 */}
          <line
            x1={72}
            y1={MESH_Y}
            x2={908}
            y2={MESH_Y}
            stroke={locked ? GOLD : D.ink3}
            strokeWidth={locked ? 3 : 1}
            strokeOpacity={locked ? 0.55 + 0.45 * lockFlash : 0.5}
          />
        </g>
        {/* 扫描游标：每秒精准走一格 */}
        <g>
          <line x1={cursorX} y1={TOP_Y - 150} x2={cursorX} y2={BOT_Y + 150} stroke={D.ink} strokeWidth={2} />
          <polygon points={`${cursorX - 12},${TOP_Y - 168} ${cursorX + 12},${TOP_Y - 168} ${cursorX},${TOP_Y - 148}`} fill={D.ink} />
        </g>
        {/* 相位差读数：18.0° → 0.0° */}
        <text
          x={908}
          y={700}
          textAnchor="end"
          fontFamily={fonts.dinBlack}
          fontSize={72}
          fill={locked ? GOLD : D.ink}
          style={STEADY_NUM_STYLE}
        >
          {phase.toFixed(1)}°
        </text>
      </svg>
      <ShotTitle text="严丝合缝" fonts={fonts} p={OUT(invLerp(0.15, 0.6, local))} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-07 23.35–27.15 调度大厅：t05 隧道直推进入全屏 H3                      */
/* ------------------------------------------------------------------ */

const Shot07Dispatch: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const local = clampRange(t - SHOT.s07, 0, SHOT.s08 - SHOT.s07);
  const pushIn = SNAP(invLerp(0, 0.6, local));
  const scale = lerp(0.55, 1, pushIn) * (1 + 0.06 * invLerp(0, 3.8, local));
  const iris = lerp(120, 1700, pushIn);
  const label = OUT(invLerp(0.45, 0.95, local));

  return (
    <div style={{ ...FULL, clipPath: `circle(${iris.toFixed(1)}px at 540px 900px)` }}>
      <div style={{ ...FULL, transform: `scale(${scale.toFixed(4)})`, transformOrigin: '540px 900px' }}>
        <Video asset={media.s02Dispatch} holdAt={clampRange(local, 0, H3_MAX)} style={VIDEO_STYLE} />
      </div>
      <div
        style={{
          ...FULL,
          background: 'linear-gradient(180deg, rgba(8,10,13,.74) 0%, rgba(8,10,13,.28) 24%, rgba(8,10,13,0) 42%, rgba(8,10,13,0) 70%, rgba(8,10,13,.66) 100%)',
        }}
      />
      {/* 隧道深度环 */}
      {pushIn < 0.99 && (
        <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
          {[0, 1, 2, 3, 4, 5].map((k) => {
            const r = (120 + k * 150) * lerp(0.3, 6, pushIn);
            return (
              <circle
                key={`ring-${k}`}
                cx={540}
                cy={900}
                r={r}
                fill="none"
                stroke={k % 2 === 0 ? CYAN : D.ink3}
                strokeWidth={2}
                strokeOpacity={(1 - pushIn) * 0.8}
              />
            );
          })}
        </svg>
      )}
      {/* 极简标注：安全区内，绝不压调度员剪影 */}
      <ShotTitle text="调度统筹计算" fonts={fonts} p={label} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-08 27.15–31.10 全网平衡球：t05 反向拉远，幕墙缩成球核                 */
/* ------------------------------------------------------------------ */

const GLOBE = { cx: 540, cy: 930, R: 320 };

const Shot08Globe: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const local = clampRange(t - SHOT.s08, 0, SHOT.s09 - SHOT.s08 + 0.35);
  const pull = INOUT(invLerp(0, 0.7, local)); // t05 反向拉远 42f
  const coreR = lerp(1700, 112, pull);
  const coreScale = lerp(1.06, 0.26, pull); // 承接上一镜 1.06 推镜，无跳变
  const rot = local * 16;
  const title = OUT(invLerp(0.45, 0.95, local));
  const exitText = OUT(invLerp(SHOT.s09 - SHOT.s08, SHOT.s09 - SHOT.s08 + 0.23, local)); // 文先离场 14f
  const exitLayer = OUT(invLerp(SHOT.s09 - SHOT.s08 + 0.08, SHOT.s09 - SHOT.s08 + 0.42, local)); // 画面随后 20f
  const hold = clampRange(SHOT.s08 - SHOT.s07 + local, 0, H3_MAX);

  const nodes = Array.from({ length: 12 }, (_, n) => {
    const lon = ((n * 30 + rot) * Math.PI) / 180;
    const lat = ((n % 3) - 1) * 0.44;
    const depth = Math.cos(lon);
    return {
      key: n,
      x: GLOBE.cx + GLOBE.R * Math.cos(lat) * Math.sin(lon),
      y: GLOBE.cy - GLOBE.R * Math.sin(lat),
      depth,
    };
  });

  return (
    <div style={{ ...FULL, background: D.bg, transform: `translateX(${(90 * exitLayer).toFixed(1)}px)` }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {/* 经线：12 条错峰点亮并持续旋转 */}
        {Array.from({ length: 12 }, (_, k) => {
          const theta = (((k * 15 + rot) % 180) * Math.PI) / 180;
          const rx = Math.abs(Math.cos(theta)) * GLOBE.R;
          const lit = smoothstep(invLerp(0.3 + k * 0.05, 0.55 + k * 0.05, local));
          return (
            <ellipse
              key={`mer-${k}`}
              cx={GLOBE.cx}
              cy={GLOBE.cy}
              rx={Math.max(0.6, rx)}
              ry={GLOBE.R}
              fill="none"
              stroke={lit > 0.5 ? CYAN : D.line}
              strokeOpacity={lerp(0.4, 0.85, lit)}
              strokeWidth={lerp(1, 1.5, lit)}
            />
          );
        })}
        {/* 纬线 */}
        {[-0.55, 0, 0.55].map((ratio, k) => {
          const rx = GLOBE.R * Math.sqrt(1 - ratio * ratio);
          const lit = smoothstep(invLerp(0.9 + k * 0.08, 1.15 + k * 0.08, local));
          return (
            <ellipse
              key={`lat-${k}`}
              cx={GLOBE.cx}
              cy={GLOBE.cy + ratio * GLOBE.R}
              rx={rx}
              ry={rx * 0.16}
              fill="none"
              stroke={lit > 0.5 ? CYAN : D.line}
              strokeOpacity={lerp(0.4, 0.7, lit)}
              strokeWidth={1.5}
            />
          );
        })}
        <circle cx={GLOBE.cx} cy={GLOBE.cy} r={GLOBE.R} fill="none" stroke={D.ink2} strokeWidth={1.5} strokeOpacity={0.7} />
        {/* 平衡轨道环 */}
        <ellipse
          cx={GLOBE.cx}
          cy={GLOBE.cy}
          rx={GLOBE.R * 1.12}
          ry={GLOBE.R * 0.22}
          fill="none"
          stroke={D.ink3}
          strokeWidth={1.5}
          strokeDasharray="14 12"
          strokeDashoffset={-local * 60}
        />
        {/* 全网节点与连线 */}
        {nodes.map((n, i) => {
          const next = nodes[(i + 1) % nodes.length];
          const show = clamp01(n.depth * 1.6) * smoothstep(invLerp(1.0 + i * 0.04, 1.3 + i * 0.04, local));
          return (
            <g key={`node-${n.key}`} opacity={show}>
              {n.depth > 0 && next.depth > 0 && (
                <line x1={n.x} y1={n.y} x2={next.x} y2={next.y} stroke={CYAN} strokeWidth={1.5} strokeOpacity={0.5} />
              )}
              <circle cx={n.x} cy={n.y} r={7} fill={CYAN} />
            </g>
          );
        })}
        <circle cx={GLOBE.cx} cy={GLOBE.cy} r={112} fill="none" stroke={D.ink} strokeWidth={2} strokeOpacity={pull} />
      </svg>
      {/* 调度幕墙缩成球核 */}
      <div style={{ ...FULL, clipPath: `circle(${coreR.toFixed(1)}px at ${GLOBE.cx}px ${GLOBE.cy}px)` }}>
        <div
          style={{
            ...FULL,
            transform: `scale(${coreScale.toFixed(4)})`,
            transformOrigin: `${GLOBE.cx}px ${GLOBE.cy}px`,
          }}
        >
          <Video asset={media.s02Dispatch} holdAt={hold} style={VIDEO_STYLE} />
        </div>
      </div>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(-160 * exitText).toFixed(1)}px)` }}>
        <ShotTitle text="全网平衡" fonts={fonts} p={title * (1 - exitText)} />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-09 31.10–35.10 十六条路径涌向单核 → 打结过载 → 大问号               */
/* ------------------------------------------------------------------ */

const KNOT = { cx: 540, cy: 900 };
const PATH_COLORS = [GOLD, CYAN, D.ink, D.ink2];
const PATH_WIDTHS = [5, 3, 4, 2];

const KNOT_PATHS: string[] = Array.from({ length: 16 }, (_, i) => {
  const a = ((i * 22.5 + 11.25) * Math.PI) / 180;
  const p0 = [KNOT.cx + Math.cos(a) * 1020, KNOT.cy + Math.sin(a) * 1020];
  const p1 = [KNOT.cx + Math.cos(a + 0.42) * 660, KNOT.cy + Math.sin(a + 0.42) * 660];
  const p2 = [KNOT.cx + Math.cos(a - 0.5) * 240, KNOT.cy + Math.sin(a - 0.5) * 240];
  const p3 = [KNOT.cx + Math.cos(a + 1.57) * 26, KNOT.cy + Math.sin(a + 1.57) * 26];
  return `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} C${p1[0].toFixed(1)} ${p1[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} ${p3[0].toFixed(1)} ${p3[1].toFixed(1)}`;
});

const QUESTION_PATH = 'M430 730 C430 620 668 610 668 730 C668 800 540 800 540 880';

const Shot09Knot: React.FC<{ t: number }> = ({ t }) => {
  const local = clampRange(t - SHOT.s09, 0, SHOT.s10 - SHOT.s09 + 0.6);
  const wipe = SNAP(invLerp(0, 0.3, local)); // t09 色块推走上一世界 18f
  const over = smoothstep(invLerp(1.25, 2.25, local)); // 过载泛红
  const q = OUT(invLerp(2.0, 2.6, local)); // 问号 path morph 36f
  const spin = local * (40 + 130 * over);
  const knotR = lerp(150, 74, over) * (1 - 0.55 * q);
  const ringFrac = (local * 1.6) % 1;
  const edgeX = W * wipe;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, background: D.bg, clipPath: `inset(0 ${(100 - 100 * wipe).toFixed(2)}% 0 0)` }}>
        <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
          {KNOT_PATHS.map((d, i) => {
            const p = OUT(invLerp(0.15 + i * 0.033, 0.85 + i * 0.033, local));
            const base = PATH_COLORS[i % PATH_COLORS.length];
            const color = mixHex(base, ALERT, over * 0.85);
            return (
              <g key={`path-${i}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth={PATH_WIDTHS[i % PATH_WIDTHS.length]}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - p}
                  strokeOpacity={lerp(0.9, 0.55, q)}
                />
                {/* 涌向中心的流动脉冲 */}
                <path
                  d={d}
                  fill="none"
                  stroke={mixHex('#FFFFFF', ALERT, over)}
                  strokeWidth={PATH_WIDTHS[i % PATH_WIDTHS.length] + 1}
                  pathLength={1}
                  strokeDasharray="0.08 0.5"
                  strokeDashoffset={-((local * 0.35 + i * 0.07) % 0.58)}
                  strokeOpacity={0.85 * p}
                />
              </g>
            );
          })}
          {/* 打结：六道弧越拧越紧 */}
          <g transform={`translate(${KNOT.cx} ${KNOT.cy}) rotate(${spin.toFixed(2)})`} opacity={1 - 0.5 * q}>
            {[0, 60, 120, 180, 240, 300].map((a, k) => (
              <path
                key={`knot-${k}`}
                d={`M${(-knotR).toFixed(1)} 0 A${knotR.toFixed(1)} ${(knotR * 0.62).toFixed(1)} 0 0 1 ${knotR.toFixed(1)} 0`}
                fill="none"
                stroke={mixHex(D.ink, ALERT, over)}
                strokeWidth={lerp(4, 10, over)}
                transform={`rotate(${a + k * 12})`}
              />
            ))}
          </g>
          {/* 过载警示环 */}
          {over > 0.25 && (
            <circle
              cx={KNOT.cx}
              cy={KNOT.cy}
              r={90 + 260 * ringFrac}
              fill="none"
              stroke={ALERT}
              strokeWidth={3}
              strokeOpacity={(1 - ringFrac) * 0.6 * over}
            />
          )}
          <circle
            cx={KNOT.cx}
            cy={KNOT.cy}
            r={lerp(40, 62, over) * (1 - 0.7 * q) + 4 * Math.sin(local * 14) * over}
            fill={mixHex(D.ink, ALERT, over)}
          />
          {/* 中央路径拧成的大问号 */}
          <path
            d={QUESTION_PATH}
            fill="none"
            stroke={ALERT}
            strokeWidth={18}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - q}
          />
          <circle cx={540} cy={952} r={20} fill={ALERT} opacity={q >= 0.98 ? 1 : 0} />
        </svg>
      </div>
      {/* t09 色块前沿 */}
      {wipe > 0.001 && wipe < 0.999 && (
        <>
          <div style={{ position: 'absolute', left: edgeX - 96, top: 0, width: 96, height: H, background: D.surface2 }} />
          <div style={{ position: 'absolute', left: edgeX - 24, top: 0, width: 24, height: H, background: ALERT }} />
        </>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 1-10 35.10–40.00 爆裂重组：单核裂成 12 个角色节点，携曲线片段汇聚平衡环 */
/* ------------------------------------------------------------------ */

const RING = { cx: 540, cy: 930, r: 260 };
const NODE_R = 38;
const BURST_R = 330; // 540 + 330 + 38 = 908，右边界不越过安全框

const wedgePath = (i: number, r: number): string => {
  const a0 = ((i * 30 - 90) * Math.PI) / 180;
  const a1 = a0 + (30 * Math.PI) / 180;
  const x0 = RING.cx + Math.cos(a0) * r;
  const y0 = RING.cy + Math.sin(a0) * r;
  const x1 = RING.cx + Math.cos(a1) * r;
  const y1 = RING.cy + Math.sin(a1) * r;
  return `M${RING.cx} ${RING.cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`;
};

/** 12 个角色节点的极简几何图标（±20px 盒内） */
const roleIcon = (i: number): React.ReactElement => {
  const stroke = D.ink;
  const common = { fill: 'none', stroke, strokeWidth: 2.5, strokeLinecap: 'square' as const };
  switch (i % 12) {
    case 0: // 火电：冷却塔
      return (
        <g {...common}>
          <polygon points="-14,18 -8,-12 8,-12 14,18" />
          <line x1={-10} y1={-18} x2={10} y2={-18} stroke={GOLD} />
        </g>
      );
    case 1: // 光伏：斜置组件
      return (
        <g {...common}>
          <polygon points="-18,10 -6,-10 18,-10 6,10" />
          <line x1={-12} y1={0} x2={12} y2={0} stroke={GOLD} />
        </g>
      );
    case 2: // 风电：三叶
      return (
        <g {...common}>
          <line x1={0} y1={0} x2={0} y2={-18} />
          <line x1={0} y1={0} x2={16} y2={10} />
          <line x1={0} y1={0} x2={-16} y2={10} />
          <line x1={0} y1={4} x2={0} y2={20} stroke={CYAN} />
        </g>
      );
    case 3: // 储能：电池
      return (
        <g {...common}>
          <rect x={-14} y={-10} width={28} height={22} />
          <line x1={-5} y1={-16} x2={5} y2={-16} stroke={CYAN} />
          <line x1={-8} y1={1} x2={8} y2={1} stroke={CYAN} />
        </g>
      );
    case 4: // 工厂：锯齿屋顶
      return (
        <g {...common}>
          <polyline points="-18,16 -18,0 -6,0 -6,-10 6,-10 6,0 18,0 18,16" />
          <line x1={-18} y1={16} x2={18} y2={16} />
        </g>
      );
    case 5: // 充电桩
      return (
        <g {...common}>
          <rect x={-10} y={-16} width={20} height={32} />
          <line x1={0} y1={-6} x2={0} y2={6} stroke={GOLD} />
        </g>
      );
    case 6: // 聚合商：六边形
      return (
        <g {...common}>
          <polygon points="0,-18 16,-9 16,9 0,18 -16,9 -16,-9" />
          <circle cx={0} cy={0} r={4} fill={CYAN} stroke="none" />
        </g>
      );
    case 7: // 水电：双波
      return (
        <g {...common}>
          <path d="M-18 -6 C-10 -14 -2 -14 6 -6 C10 -2 14 -2 18 -6" stroke={CYAN} />
          <path d="M-18 8 C-10 0 -2 0 6 8 C10 12 14 12 18 8" />
        </g>
      );
    case 8: // 核电：原子
      return (
        <g {...common}>
          <circle cx={0} cy={0} r={4} fill={GOLD} stroke="none" />
          <ellipse cx={0} cy={0} rx={18} ry={7} />
          <ellipse cx={0} cy={0} rx={18} ry={7} transform="rotate(60)" />
          <ellipse cx={0} cy={0} rx={18} ry={7} transform="rotate(120)" />
        </g>
      );
    case 9: // 楼宇
      return (
        <g {...common}>
          <rect x={-12} y={-16} width={24} height={32} />
          <line x1={-12} y1={-4} x2={12} y2={-4} />
          <line x1={-12} y1={6} x2={12} y2={6} />
        </g>
      );
    case 10: // 居民：屋顶
      return (
        <g {...common}>
          <polygon points="-16,0 0,-16 16,0" />
          <polyline points="-12,-2 -12,16 12,16 12,-2" />
        </g>
      );
    default: // 电网：线路
      return (
        <g {...common}>
          <polyline points="-18,10 -6,-8 6,10 18,-10" stroke={CYAN} />
          <line x1={-18} y1={16} x2={18} y2={16} />
        </g>
      );
  }
};

const fragmentPoints = (i: number): string => {
  const pts: string[] = [];
  for (let k = 0; k <= 5; k += 1) {
    const x = -22 + k * 9;
    const y = Math.sin(k * 1.3 + i * 0.9) * 12 * (0.6 + ((i * 7 + k * 3) % 5) / 8);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
};

const Shot10Nodes: React.FC<{ t: number }> = ({ t }) => {
  const local = clampRange(t - SHOT.s10, 0, SHOT.end - SHOT.s10);
  const converge = INOUT(invLerp(1.7, 3.3, local));
  const ringP = OUT(invLerp(1.2, 2.2, local));
  const orbit = local * 0.12;
  const breath = local > 4.15 ? 0.5 - 0.5 * Math.cos(((local - 4.15) / 0.75) * Math.PI * 4) : 0;
  const wedges = Array.from({ length: 12 }, (_, i) =>
    wedgePath(i, 1700 * SNAP(invLerp(i * 0.033, i * 0.033 + 0.3, local))),
  );

  return (
    <div style={{ ...FULL, background: D.bg, clipPath: `path('${wedges.join(' ')}')` }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {/* 全网平衡环 */}
        <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="none" stroke={D.line} strokeWidth={1.5} />
        <circle
          cx={RING.cx}
          cy={RING.cy}
          r={RING.r}
          fill="none"
          stroke={CYAN}
          strokeWidth={3}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - ringP}
          strokeOpacity={0.75 + 0.25 * breath}
        />
        <circle
          cx={RING.cx}
          cy={RING.cy}
          r={RING.r + 14 + 10 * breath}
          fill="none"
          stroke={CYAN}
          strokeWidth={2}
          strokeOpacity={0.3 * breath}
        />
        {/* 中心裂开的放射线 */}
        {Array.from({ length: 12 }, (_, i) => {
          const a = ((i * 30 - 90) * Math.PI) / 180 + orbit;
          const burst = OUT(invLerp(0.05 + i * 0.033, 0.45 + i * 0.033, local));
          const r0 = 40 + 40 * burst;
          const r1 = r0 + 160 * burst * (1 - 0.6 * converge);
          return (
            <line
              key={`crack-${i}`}
              x1={RING.cx + Math.cos(a) * r0}
              y1={RING.cy + Math.sin(a) * r0}
              x2={RING.cx + Math.cos(a) * r1}
              y2={RING.cy + Math.sin(a) * r1}
              stroke={D.ink3}
              strokeWidth={1.5}
              strokeOpacity={0.6}
            />
          );
        })}
        {/* 12 个角色节点 + 各自携带的曲线片段 */}
        {Array.from({ length: 12 }, (_, i) => {
          const burst = OUT(invLerp(0.1 + i * 0.033, 0.5 + i * 0.033, local));
          const r = lerp(lerp(0, BURST_R, burst), RING.r, converge);
          const a = ((i * 30 - 90) * Math.PI) / 180 + orbit;
          const x = RING.cx + Math.cos(a) * r;
          const y = RING.cy + Math.sin(a) * r;
          const fragOffset = lerp(-74, -26, converge); // 曲线片段在节点内侧，随汇聚贴近平衡环
          const fx = x + Math.cos(a) * fragOffset;
          const fy = y + Math.sin(a) * fragOffset;
          return (
            <g key={`role-${i}`} opacity={burst}>
              <g transform={`translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${((a * 180) / Math.PI + 90).toFixed(1)})`}>
                <polyline
                  points={fragmentPoints(i)}
                  fill="none"
                  stroke={i % 2 === 0 ? GOLD : CYAN}
                  strokeWidth={3}
                />
              </g>
              <circle cx={x} cy={y} r={NODE_R} fill={D.surface1} stroke={D.line} strokeWidth={1.5} />
              <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>{roleIcon(i)}</g>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Act 1 root                                                          */
/* ------------------------------------------------------------------ */

export const Act01Scene: React.FC<Act01SceneProps> = ({ t, fonts, media, captionT, captions }) => {
  const time = clampRange(t, 0, SHOT.end);
  // 底图非视频的场景才挂纸纹（3D/H3 实景层不挂）
  const grain =
    (time >= SHOT.s04 && time < SHOT.s05) ||
    (time >= SHOT.s05b && time < SHOT.s07) ||
    time >= SHOT.s08;

  return (
    <div style={{ ...FULL, background: D.bg }}>
      {grain && <PaperGrainOverlay mode="dark" />}

      {time < SHOT.s02 + 0.5 && (
        <div style={layer(1)}>
          <Shot01Noon t={time} fonts={fonts} media={media} />
        </div>
      )}
      {time >= SHOT.s02 && time < SHOT.s03 + 0.5 && (
        <div style={layer(2)}>
          <Shot02Storage t={time} fonts={fonts} media={media} />
        </div>
      )}
      {time >= SHOT.s03 && time < SHOT.s04 + 0.5 && (
        <div style={layer(3)}>
          <Shot03Dusk t={time} fonts={fonts} media={media} />
        </div>
      )}
      {time >= SHOT.s04 && time < SHOT.s05 && (
        <div style={layer(4)}>
          <Shot04Curve t={time} fonts={fonts} />
        </div>
      )}
      {time >= SHOT.s05 && time < SHOT.s05b + 0.3 && (
        <div style={layer(5)}>
          <Shot05Terrain3D t={time} fonts={fonts} media={media} />
        </div>
      )}
      {time >= SHOT.s05b && time < SHOT.s06 + 0.33 && (
        <div style={layer(6)}>
          <Shot05Prism t={time} fonts={fonts} />
        </div>
      )}
      {time >= SHOT.s06 && time < SHOT.s07 + 0.6 && (
        <div style={layer(7)}>
          <Shot06Chamber t={time} fonts={fonts} />
        </div>
      )}
      {time >= SHOT.s07 && time < SHOT.s08 && (
        <div style={layer(8)}>
          <Shot07Dispatch t={time} fonts={fonts} media={media} />
        </div>
      )}
      {time >= SHOT.s08 && time < SHOT.s09 + 0.35 && (
        <div style={layer(9)}>
          <Shot08Globe t={time} fonts={fonts} media={media} />
        </div>
      )}
      {time >= SHOT.s09 && time < SHOT.s10 + 0.6 && (
        <div style={layer(10)}>
          <Shot09Knot t={time} />
        </div>
      )}
      {time >= SHOT.s10 && (
        <div style={layer(11)}>
          <Shot10Nodes t={time} />
        </div>
      )}

      {/* 14.30s 硬切冲击：唯一强拍 */}
      {time >= SHOT.s05 && time < SHOT.s05 + 0.1 && (
        <ImpactBurst localT={time - SHOT.s05} recipe="I2" anchorX={0.5} anchorY={0.55} accentColor={ALERT} />
      )}

      <div style={{ position: 'absolute', inset: 0, zIndex: 200, pointerEvents: 'none' }}>
        <CaptionStrip t={captionT ?? time} cues={captions ?? ACT1_CAPTIONS} mode="dark" fonts={fonts} />
      </div>
    </div>
  );
};

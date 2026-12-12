// Act 7 — 首尾呼应大结局：重回 18:00 傍晚 → 全屏 3D 泰拉棱柱储能填谷 → 78° 极性反转暖白纸「负担提前分散」
//          → 调度底线 × 市场标价双柱 → 有机曲线网格凝结「内生安全」→ 黄金地平线 12 节点光网
//          → 上海交通大学电影感落幕尾声
// Local time: 0.000..34.182s (V8_ACT7_S 1.00x, sample-locked) + 34.382..38.982s (SJTU Cinema Outro, FULL_REEL.outroStart 对齐)
import React from 'react';
import { Image, Video } from '@motionharness/sdk';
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
  invLerp,
  lerp,
  smoothstep,
  OUT,
  INOUT,
  MECH,
  polarityWipeClip,
  curvePath,
  areaPath,
} from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V8_ACT7_CAPTIONS, V8_ACT7_S } from '../lib/timeline_full_v8';
import { PaperGrainOverlay, CaptionStrip } from '../components/EditorialComponents';

export interface Act07SceneProps {
  /** local seconds in [0, actDur + 4.80]（第七幕朗读 34.182s + 上海交大电影尾声 4.600s） */
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
  /** 第七幕朗读时长，默认 34.182s；t >= actDur + 0.20 进入落幕尾声 */
  actDur?: number;
}

/* ------------------------------------------------------------------ */
/* Shared geometry, palette & helpers                                  */
/* ------------------------------------------------------------------ */

const D = WORLD.dark;
const L = WORLD.light;
const GREEN = '#4FC08A'; // 翠绿（暗曜石世界内的“充电 / 畅通”语义，沿用 Act 6）

/** H3 实景片段 6.45s —— holdAt 一律安全夹在 [0, 6.4] */
const H3_MAX = 6.4;
/** Blender 4.1.1 Scene C7 = 480 帧 = 8.0s —— holdAt 一律安全夹在 [0, 7.95] */
const C7_MAX = 7.95;
/** 10.0s 镜头内完整流畅演绎 C7 的 0.0..7.95s 三机位（约 9.58s 播完，余下定格稳态） */
const C7_RATE = 0.83;

/** 主视觉硬安全区：x=72..908, y=130..1420（避让右侧 150px 与底部 260px 字幕带） */
const VX0 = 72;
const VX1 = 908;
const VY0 = 130;
const VY1 = 1420;

/** 6-shot cut ledger (seconds, left-closed / right-open；outro / end 相对 actDur) */
const SHOT = {
  s01: 0.0,     // 7-01 呼应开场：重回 18:00 傍晚（s01 + s02）
  s02: 6.5,     // 7-02 全屏 3D C7 泰拉棱柱储能填谷（s03 前半）
  s03: 16.5,    // 7-03 极性反转暖白纸：负担提前分散（s03 后半）
  s04: 21.4,    // 7-04 调度 × 市场双柱 → 内生安全（s04）
  s05: 30.1,    // 7-05 黄金地平线 12 节点光网（s05）
  outro: 0.2,   // 7-06 上海交大落幕（actDur + 0.20）
  end: 4.8,     // 场景终点（actDur + 4.80）
} as const;

/** 第七幕旁白锚点（V8_ACT7_S）—— 所有口播对位均由此推导 */
const S = V8_ACT7_S;
const S02_AT = S.s02.start; // 1.446 过去调节需求没有渠道提前消化
const S05_AT = S.s05.start; // 30.849 电力平衡这道题，终于可以让更多人一起来解了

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

const clampRange = (v: number, lo: number, hi: number): number => (v < lo ? lo : v > hi ? hi : v);

/** Stable, colon-free SVG defs id (mirrors the shared kit so url(#id) never breaks). */
function useStableId(prefix: string): string {
  return `${prefix}-${React.useId().replace(/:/g, '')}`;
}

type Pt = { x: number; y: number };

type ShotProps = { t: number; fonts: FontPack; media: MediaPack };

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

const bezLen = (p0: Pt, c1: Pt, c2: Pt, p3: Pt): number => {
  let len = 0;
  let prev = p0;
  for (let i = 1; i <= 40; i++) {
    const p = bezPt(p0, c1, c2, p3, i / 40);
    len += Math.hypot(p.x - prev.x, p.y - prev.y);
    prev = p;
  }
  return len;
};

const bezD = (p0: Pt, c1: Pt, c2: Pt, p3: Pt): string =>
  `M${p0.x.toFixed(1)},${p0.y.toFixed(1)} C${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}`;

/** 24h 时间轴：0..24h 映射到安全区 x=72..908（第七幕全程复用，绝不重新排版） */
const AXIS = { x0: VX0, x1: VX1 };
const hourX = (hour: number): number => AXIS.x0 + (hour / 24) * (AXIS.x1 - AXIS.x0);

const AXIS_HOURS = [6, 12, 18, 24] as const;

/** 标题区（y=132..284，严格落在 titleTop 之下、视觉区之上） */
const ShotTitle: React.FC<{
  text: string;
  sub: string;
  p: number;
  ps: number;
  mode: 'dark' | 'light';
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
/* 7-01 0.00–6.50 呼应开场：重回 18:00 傍晚（与第一幕 1-03 首尾呼应）      */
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
          <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: D.bg, opacity: 0.75, zIndex: 5 }} />
        </>
      )}
    </div>
  );
};

const DUSK_CHART = { x0: VX0, x1: VX1, base: 1330, h: 560 };

/** 傍晚调节需求：18:00 处的集中尖峰（k 控制尖峰生长） */
const pressureCurve = (u: number, k: number): number =>
  0.1 +
  0.08 * Math.exp(-Math.pow((u - 0.35) / 0.2, 2)) +
  0.78 * k * Math.exp(-Math.pow((u - 0.75) / 0.055, 2));

const Shot01Dusk: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const clipId = useStableId('a7dusk');
  const local = clampRange(t - SHOT.s01, 0, SHOT.s02 - SHOT.s01 + 0.3);
  const hold = clampRange(local * 0.97, 0, H3_MAX); // 安全夹在 6.4s 内
  const push = 1 + 0.05 * invLerp(0, 6.6, local);
  const cool = smoothstep(invLerp(0.2, 3.2, local));
  const breatheAmp = 1 - smoothstep(invLerp(1.15, 1.75, local));
  const breathe = 1 + 0.012 * Math.sin(local * 2.4) * breatheAmp; // 前半句克制呼吸
  const f = Math.max(0, (local - 0.2) * 60); // 17:59 → 18:00 翻牌锁定在 ~0.93s
  const kChart = OUT(invLerp(S02_AT - 0.1, S02_AT + 0.6, local));
  const kSpike = OUT(invLerp(S02_AT + 0.1, S02_AT + 2.2, local));
  const kNote = OUT(invLerp(S02_AT + 0.05, S02_AT + 0.65, local));
  const kBurst = smoothstep(invLerp(3.85, 4.35, local)); // “只能被迫在傍晚集中爆发”
  const apexY = DUSK_CHART.base - pressureCurve(0.75, kSpike) * DUSK_CHART.h;
  const ringT = local >= 3.85 ? (local - 3.85) * 1.1 : 0;
  const ring1 = ringT % 1;
  const ring2 = (ringT + 0.5) % 1;
  const area = areaPath((u) => pressureCurve(u, kSpike), DUSK_CHART.x0, DUSK_CHART.x1, DUSK_CHART.base, DUSK_CHART.h, 1, 96);
  const line = curvePath((u) => pressureCurve(u, kSpike), DUSK_CHART.x0, DUSK_CHART.x1, DUSK_CHART.base, DUSK_CHART.h, 1, 96);
  const x18 = hourX(18);

  return (
    <div style={FULL}>
      <div
        style={{
          ...FULL,
          transform: `scale(${push.toFixed(4)})`,
          transformOrigin: '50% 52%',
          filter: `saturate(${lerp(1, 0.78, cool).toFixed(3)}) brightness(${lerp(1, 0.9, cool).toFixed(3)})`,
        }}
      >
        <Video asset={media.s01bDusk} holdAt={hold} style={VIDEO_STYLE} />
      </div>
      <div style={{ ...FULL, background: `rgba(10,17,26,${lerp(0.08, 0.42, cool).toFixed(3)})` }} />
      <div
        style={{
          ...FULL,
          background: 'linear-gradient(180deg, rgba(8,10,13,.78) 0%, rgba(8,10,13,.30) 22%, rgba(8,10,13,0) 40%)',
        }}
      />
      <div
        style={{
          ...FULL,
          background: 'linear-gradient(180deg, rgba(8,10,13,0) 52%, rgba(8,10,13,.70) 100%)',
        }}
      />

      {/* 顶部 18:00 翻牌时钟（与第一幕 1-03 完全同款，首尾呼应） */}
      <div
        style={{
          position: 'absolute',
          left: VX0,
          top: VY0,
          width: VX1 - VX0,
          height: 224,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 4,
          background: D.surface1,
          boxShadow: `inset 0 0 0 1px ${D.line}, 0 18px 48px rgba(0,0,0,.34)`,
          transform: `scale(${breathe.toFixed(4)})`,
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
              key={`a7clock-${index}`}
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

      {/* 后半句：18:00 红色傍晚压力尖峰脉冲 */}
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <defs>
          <clipPath id={clipId}>
            <rect x={DUSK_CHART.x0} y={DUSK_CHART.base - DUSK_CHART.h - 40} width={(VX1 - VX0) * kChart} height={DUSK_CHART.h + 60} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`} opacity={kChart}>
          <path d={area} fill={D.accent} fillOpacity={0.24} />
          <path d={line} fill="none" stroke={D.accent} strokeWidth={5} vectorEffect="non-scaling-stroke" />
          <line x1={DUSK_CHART.x0} y1={DUSK_CHART.base} x2={DUSK_CHART.x1} y2={DUSK_CHART.base} stroke={D.ink3} strokeWidth={1.5} />
          <line
            x1={x18}
            y1={DUSK_CHART.base}
            x2={x18}
            y2={DUSK_CHART.base - DUSK_CHART.h * 0.96}
            stroke={D.accent}
            strokeWidth={2}
            strokeDasharray="10 10"
            strokeOpacity={0.7}
          />
          {AXIS_HOURS.map((hour) => (
            <g key={`tick-${hour}`}>
              <line x1={hourX(hour)} y1={DUSK_CHART.base} x2={hourX(hour)} y2={DUSK_CHART.base + 12} stroke={D.ink3} strokeWidth={1.5} />
              <text
                x={hourX(hour)}
                y={DUSK_CHART.base + 46}
                textAnchor={hour === 24 ? 'end' : 'middle'}
                fill={D.ink2}
                fontFamily={fonts.dinMed}
                fontSize={26}
                style={STEADY_NUM_STYLE}
              >
                {String(hour).padStart(2, '0')}:00
              </text>
            </g>
          ))}
        </g>

        {local >= 3.85 && (
          <g fill="none" stroke={D.accent}>
            <circle cx={x18} cy={apexY} r={22 + 160 * ring1} strokeWidth={3} opacity={(1 - ring1) * 0.8 * kBurst} />
            <circle cx={x18} cy={apexY} r={22 + 160 * ring2} strokeWidth={3} opacity={(1 - ring2) * 0.8 * kBurst} />
          </g>
        )}
        {kChart > 0.02 && <circle cx={x18} cy={apexY} r={9} fill={D.accent} opacity={kChart} />}

        <text x={VX0} y={706} fill={D.ink} fontFamily={fonts.cnSub} fontSize={34} opacity={kNote}>
          调节需求
        </text>
        <text x={VX0} y={750} fill={D.ink2} fontFamily={fonts.cnReg} fontSize={26} opacity={kNote}>
          没有渠道提前消化
        </text>
        <text
          x={x18}
          y={apexY - 36}
          textAnchor="middle"
          fill={D.accent}
          fontFamily={fonts.cnSub}
          fontSize={30}
          opacity={kBurst}
          style={STEADY_NUM_STYLE}
        >
          18:00 集中爆发
        </text>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 7-02 6.50–16.50 全屏 3D C7：泰拉棱柱储能填谷 + 错峰平滑                 */
/* ------------------------------------------------------------------ */

/** C7 三机位（clip 时间）：0..2.67 傍晚缺口 → 2.67..5.67 微距棱柱抬升填谷 → 5.67..8.0 俯视中轴填平 */
const C7_PHASES = [
  { from: 0.0, to: 2.67, label: '傍晚缺口', color: D.accent },
  { from: 2.67, to: 5.67, label: '棱柱抬升 · 填谷', color: D.gold },
  { from: 5.67, to: 8.0, label: '中轴填平 · 稳态平衡', color: GREEN },
] as const;

const HUD_ROWS = [
  { y: 404, index: '01', text: '午间低谷 · 储能充电', color: GREEN },
  { y: 488, index: '02', text: '工商业工序 · 移峰至中午', color: D.gold },
  { y: 572, index: '03', text: '光伏 + 火电 · 替量与调量衔接', color: D.cyan },
] as const;

const RAIL = { y: 1366, gap: 12, labelY: 1338 };

const Shot02Terra: React.FC<ShotProps> = ({ t, fonts, media }) => {
  const local = clampRange(t - SHOT.s02, 0, SHOT.s03 - SHOT.s02 + 0.4);
  const hasC7 = media.scene3dC7 != null;
  const asset = hasC7 ? media.scene3dC7 : media.s04Storage; // 兜底：未接入 C7 时退回储能实景
  const holdMax = hasC7 ? C7_MAX : H3_MAX;
  const hold = clampRange(local * (hasC7 ? C7_RATE : 0.64), 0, holdMax);
  const clip = hasC7 ? hold : hold * (8.0 / H3_MAX); // 仅用于三机位进度指示
  const push = 1 + 0.02 * invLerp(0, 10, local);
  const kTitle = OUT(invLerp(0.05, 0.6, local));
  const k1 = OUT(invLerp(0.12, 0.78, local)); // 6.62s 午间低谷 · 储能充电
  const k2 = OUT(invLerp(2.12, 2.78, local)); // 8.62s 工商业工序 · 移峰至中午
  const k3 = OUT(invLerp(5.07, 5.73, local)); // 11.57s 光伏 + 火电 · 替量与调量衔接
  const charge = smoothstep(invLerp(0.5, 2.1, local));
  const shift = INOUT(invLerp(2.3, 3.6, local));
  const link = OUT(invLerp(5.2, 6.3, local));
  const flow = (local * 60) % 40;
  const segW = (VX1 - VX0 - RAIL.gap * 2) / 3;

  return (
    <div style={FULL}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={asset} holdAt={hold} style={VIDEO_STYLE} />
      </div>
      <div
        style={{
          ...FULL,
          background:
            'linear-gradient(180deg, rgba(8,10,13,.84) 0%, rgba(8,10,13,.50) 22%, rgba(8,10,13,.10) 42%, rgba(8,10,13,.30) 70%, rgba(8,10,13,.86) 100%)',
        }}
      />
      <ShotTitle text="错峰 · 填谷" sub="平衡负担提前消化，不再挤在傍晚" p={kTitle} ps={kTitle} mode="dark" fonts={fonts} />

      {/* 极简建筑 HUD：三枚标签随口播逐项浮现 */}
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <line x1={VX0 + 7} y1={HUD_ROWS[0].y} x2={VX0 + 7} y2={HUD_ROWS[2].y} stroke={D.line} strokeWidth={2} />

        {/* 01 午间低谷 · 储能充电（青绿指示灯 + 充电条） */}
        <g opacity={k1}>
          <rect x={VX0} y={HUD_ROWS[0].y - 8} width={14} height={14} fill={HUD_ROWS[0].color} />
          <rect x={VX0 - 4} y={HUD_ROWS[0].y - 12} width={22} height={22} fill="none" stroke={HUD_ROWS[0].color} strokeWidth={2} opacity={0.5} />
          <text x={104} y={HUD_ROWS[0].y + 8} fill={D.ink3} fontFamily={fonts.dinMed} fontSize={22} style={STEADY_NUM_STYLE}>
            01
          </text>
          <text x={140} y={HUD_ROWS[0].y + 12} fill={D.ink} fontFamily={fonts.cnSub} fontSize={32}>
            {HUD_ROWS[0].text}
          </text>
          <rect x={700} y={HUD_ROWS[0].y - 15} width={170} height={30} rx={4} fill="none" stroke={D.ink3} strokeWidth={2} />
          <rect x={704} y={HUD_ROWS[0].y - 11} width={162 * charge} height={22} fill={HUD_ROWS[0].color} fillOpacity={0.9} />
          <rect x={872} y={HUD_ROWS[0].y - 5} width={8} height={10} fill={D.ink3} />
        </g>

        {/* 02 工商业工序 · 移峰至中午（黄铜位移箭头 18:00 → 12:00） */}
        <g opacity={k2}>
          <rect x={VX0} y={HUD_ROWS[1].y - 8} width={14} height={14} fill={HUD_ROWS[1].color} />
          <rect x={VX0 - 4} y={HUD_ROWS[1].y - 12} width={22} height={22} fill="none" stroke={HUD_ROWS[1].color} strokeWidth={2} opacity={0.5} />
          <text x={104} y={HUD_ROWS[1].y + 8} fill={D.ink3} fontFamily={fonts.dinMed} fontSize={22} style={STEADY_NUM_STYLE}>
            02
          </text>
          <text x={140} y={HUD_ROWS[1].y + 12} fill={D.ink} fontFamily={fonts.cnSub} fontSize={32}>
            {HUD_ROWS[1].text}
          </text>
          <line
            x1={880}
            y1={HUD_ROWS[1].y}
            x2={880 - 160 * shift}
            y2={HUD_ROWS[1].y}
            stroke={HUD_ROWS[1].color}
            strokeWidth={4}
            strokeLinecap="square"
          />
          <polygon
            points="0,0 -22,-10 -22,10"
            fill={HUD_ROWS[1].color}
            transform={`translate(${(880 - 160 * shift).toFixed(1)} ${HUD_ROWS[1].y})`}
          />
          <text x={880} y={HUD_ROWS[1].y + 34} textAnchor="end" fill={D.ink3} fontFamily={fonts.dinMed} fontSize={20} style={STEADY_NUM_STYLE}>
            18:00
          </text>
          <text x={716} y={HUD_ROWS[1].y + 34} fill={D.ink2} fontFamily={fonts.dinMed} fontSize={20} opacity={shift} style={STEADY_NUM_STYLE}>
            12:00
          </text>
        </g>

        {/* 03 光伏 + 火电 · 替量与调量衔接（两点一线，市场内提前撮合） */}
        <g opacity={k3}>
          <rect x={VX0} y={HUD_ROWS[2].y - 8} width={14} height={14} fill={HUD_ROWS[2].color} />
          <rect x={VX0 - 4} y={HUD_ROWS[2].y - 12} width={22} height={22} fill="none" stroke={HUD_ROWS[2].color} strokeWidth={2} opacity={0.5} />
          <text x={104} y={HUD_ROWS[2].y + 8} fill={D.ink3} fontFamily={fonts.dinMed} fontSize={22} style={STEADY_NUM_STYLE}>
            03
          </text>
          <text x={140} y={HUD_ROWS[2].y + 12} fill={D.ink} fontFamily={fonts.cnSub} fontSize={32}>
            {HUD_ROWS[2].text}
          </text>
          <line
            x1={727}
            y1={HUD_ROWS[2].y}
            x2={727 + 126 * link}
            y2={HUD_ROWS[2].y}
            stroke={HUD_ROWS[2].color}
            strokeWidth={3}
            strokeDasharray="14 12"
            strokeDashoffset={-flow}
          />
          <circle cx={716} cy={HUD_ROWS[2].y} r={11} fill={D.gold} />
          <circle cx={864} cy={HUD_ROWS[2].y} r={11} fill={D.ink} opacity={link} />
          <rect
            x={790 - 8}
            y={HUD_ROWS[2].y - 8}
            width={16}
            height={16}
            fill={HUD_ROWS[2].color}
            transform={`rotate(45 790 ${HUD_ROWS[2].y})`}
            opacity={link}
          />
        </g>

        {/* 底部三机位进度轨（与 clip 时间严格同步） */}
        {C7_PHASES.map((phase, index) => {
          const x = VX0 + index * (segW + RAIL.gap);
          const k = invLerp(phase.from, phase.to, clip);
          const active = clip >= phase.from;
          return (
            <g key={`rail-${index}`} opacity={active ? 1 : 0.42}>
              <text x={x} y={RAIL.labelY} fill={active ? D.ink : D.ink2} fontFamily={fonts.cnReg} fontSize={22}>
                {phase.label}
              </text>
              <rect x={x} y={RAIL.y} width={segW} height={4} fill={D.ink3} fillOpacity={0.45} />
              <rect x={x} y={RAIL.y} width={segW * k} height={4} fill={phase.color} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 7-03 16.50–21.40 极性反转暖白纸：负担提前分散                          */
/* ------------------------------------------------------------------ */

const PAPER_CHART = { x0: VX0, x1: VX1, base: 940, h: 460 };

/** 分散前：18:00 集中陡峰 */
const peakCurve = (u: number): number =>
  0.3 + 0.14 * Math.exp(-Math.pow((u - 0.35) / 0.2, 2)) + 0.6 * Math.exp(-Math.pow((u - 0.75) / 0.06, 2));

/** 分散后：平缓安稳的净负荷 */
const flatCurve = (u: number): number => 0.44 + 0.05 * Math.exp(-Math.pow((u - 0.5) / 0.28, 2));

const netCurve = (u: number, k: number): number => lerp(peakCurve(u), flatCurve(u), k);

/** 6 组能量片提前散布到 10:00–16:00 */
const TARGET_HOURS = [10, 11.2, 12.4, 13.6, 14.8, 16] as const;
/** 6 个参与者节点 */
const NODE_X = [130, 274, 418, 562, 706, 850] as const;
const NODE_LABEL = ['储能', '工商业', '光伏', '火电', '聚合商', '可调负荷'] as const;
const NODE_Y = 1150;

const Shot03Disperse: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - SHOT.s03);
  const kTitle = OUT(invLerp(0.1, 0.7, local));
  const kChart = OUT(invLerp(0.2, 0.85, local));
  const kFlat = INOUT(invLerp(1.25, 2.85, local));
  const kBand = OUT(invLerp(1.0, 1.9, local));
  const kTag = OUT(invLerp(3.2, 3.9, local));
  const ghost = curvePath(peakCurve, PAPER_CHART.x0, PAPER_CHART.x1, PAPER_CHART.base, PAPER_CHART.h, 1, 96);
  const netArea = areaPath((u) => netCurve(u, kFlat), PAPER_CHART.x0, PAPER_CHART.x1, PAPER_CHART.base, PAPER_CHART.h, 1, 96);
  const netLine = curvePath((u) => netCurve(u, kFlat), PAPER_CHART.x0, PAPER_CHART.x1, PAPER_CHART.base, PAPER_CHART.h, 1, 96);
  const bandX0 = hourX(10);
  const bandX1 = hourX(16);

  return (
    <div style={FULL}>
      <ShotTitle
        text="负担提前分散"
        sub="18:00 的集中尖峰 → 更早的时段、更多的参与者"
        p={kTitle}
        ps={kTitle}
        mode="light"
        fonts={fonts}
      />
      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, zIndex: 1 }}>
        <g opacity={kChart}>
          {/* 更早时段 10:00–16:00 */}
          <rect x={bandX0} y={PAPER_CHART.base - PAPER_CHART.h} width={bandX1 - bandX0} height={PAPER_CHART.h} fill={L.accent} fillOpacity={0.07 * kBand} />
          <text x={(bandX0 + bandX1) / 2} y={PAPER_CHART.base - PAPER_CHART.h - 16} textAnchor="middle" fill={L.accent} fontFamily={fonts.dinMed} fontSize={22} opacity={kBand} style={STEADY_NUM_STYLE}>
            10:00 – 16:00
          </text>

          {/* 净负荷曲线：陡峰 → 平缓 */}
          <path d={netArea} fill={L.accent} fillOpacity={0.13} />
          <path d={ghost} fill="none" stroke={L.alert} strokeWidth={3} strokeDasharray="10 10" opacity={0.6 * (1 - 0.4 * kFlat)} />
          <path d={netLine} fill="none" stroke={L.accent} strokeWidth={5} />

          <line x1={PAPER_CHART.x0} y1={PAPER_CHART.base} x2={PAPER_CHART.x1} y2={PAPER_CHART.base} stroke={L.ink} strokeWidth={2} />
          {AXIS_HOURS.map((hour) => (
            <g key={`ptick-${hour}`}>
              <line x1={hourX(hour)} y1={PAPER_CHART.base} x2={hourX(hour)} y2={PAPER_CHART.base + 12} stroke={L.ink3} strokeWidth={2} />
              <text
                x={hourX(hour)}
                y={PAPER_CHART.base + 44}
                textAnchor={hour === 24 ? 'end' : 'middle'}
                fill={L.ink3}
                fontFamily={fonts.dinMed}
                fontSize={24}
                style={STEADY_NUM_STYLE}
              >
                {String(hour).padStart(2, '0')}:00
              </text>
            </g>
          ))}
        </g>

        {/* 6 组青金能量片：自 18:00 尖峰沿时间轴提前散布 */}
        {TARGET_HOURS.map((hour, i) => {
          const k = INOUT(invLerp(0.95 + i * 0.09, 2.15 + i * 0.09, local));
          if (k <= 0.001) return null;
          const srcX = hourX(18) + (i - 2.5) * 16;
          const srcY = PAPER_CHART.base - (0.34 + 0.09 * i) * PAPER_CHART.h;
          const dstX = hourX(hour);
          const dstY = PAPER_CHART.base - 18;
          const x = lerp(srcX, dstX, k);
          const y = lerp(srcY, dstY, k) - 110 * Math.sin(Math.PI * k);
          const w = lerp(30, 56, k);
          const h = lerp(64, 26, k);
          const color = i % 2 === 0 ? L.accent : L.gold;
          return (
            <rect
              key={`chip-${i}`}
              x={x - w / 2}
              y={y - h / 2}
              width={w}
              height={h}
              rx={6}
              fill={color}
              fillOpacity={0.88}
            />
          );
        })}

        {/* 能量片 → 参与者节点连线 */}
        {TARGET_HOURS.map((hour, i) => {
          const k = INOUT(invLerp(2.25 + i * 0.14, 3.15 + i * 0.14, local));
          if (k <= 0.001) return null;
          const p0: Pt = { x: hourX(hour), y: PAPER_CHART.base + 8 };
          const p3: Pt = { x: NODE_X[i], y: NODE_Y - 22 };
          const c1: Pt = { x: p0.x, y: p0.y + 90 };
          const c2: Pt = { x: p3.x, y: p3.y - 90 };
          const len = bezLen(p0, c1, c2, p3);
          return (
            <path
              key={`link-${i}`}
              d={bezD(p0, c1, c2, p3)}
              fill="none"
              stroke={i % 2 === 0 ? L.accent : L.gold}
              strokeWidth={2.5}
              strokeDasharray={`${(len * k).toFixed(1)} ${len.toFixed(1)}`}
              opacity={0.78}
            />
          );
        })}

        {/* 6 个参与者节点逐一亮起 */}
        {NODE_X.map((x, i) => {
          const k = OUT(invLerp(2.55 + i * 0.14, 3.15 + i * 0.14, local));
          const color = i % 2 === 0 ? L.accent : L.gold;
          return (
            <g key={`node-${i}`}>
              <circle cx={x} cy={NODE_Y} r={14} fill={L.bg} stroke={L.line} strokeWidth={2} />
              <circle cx={x} cy={NODE_Y} r={14 * k} fill={color} />
              <circle cx={x} cy={NODE_Y} r={14 + 12 * k} fill="none" stroke={color} strokeWidth={2} opacity={0.35 * k} />
              <text x={x} y={NODE_Y + 62} textAnchor="middle" fill={L.ink2} fontFamily={fonts.cnReg} fontSize={24} opacity={0.45 + 0.55 * k}>
                {NODE_LABEL[i]}
              </text>
            </g>
          );
        })}

        {/* 结论签 */}
        <g opacity={kTag}>
          <rect x={VX0} y={1282} width={VX1 - VX0} height={88} fill={L.surface1} stroke={L.line} strokeWidth={2} />
          <rect x={VX0} y={1282} width={10} height={88} fill={L.accent} />
          <text x={(VX0 + VX1) / 2} y={1340} textAnchor="middle" fill={L.ink} fontFamily={fonts.cnHeavy} fontSize={38}>
            分散到更早时段 · 更多参与者
          </text>
        </g>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 7-04 21.40–30.10 调度底线 × 市场标价 → 内生安全                        */
/* ------------------------------------------------------------------ */

const PILLAR = { base: 1320, h: 440, w: 120, leftX: 262, rightX: 598 };

type Bez = readonly [Pt, Pt, Pt, Pt];

/** 8 条有机曲线：自双柱柱顶向上生长、在中央交织成网格 */
const GRID_CURVES: ReadonlyArray<Bez> = [
  [{ x: 382, y: 880 }, { x: 392, y: 700 }, { x: 420, y: 560 }, { x: 495, y: 440 }],
  [{ x: 342, y: 880 }, { x: 332, y: 690 }, { x: 380, y: 540 }, { x: 430, y: 452 }],
  [{ x: 302, y: 880 }, { x: 262, y: 700 }, { x: 300, y: 560 }, { x: 372, y: 468 }],
  [{ x: 272, y: 880 }, { x: 212, y: 720 }, { x: 230, y: 590 }, { x: 312, y: 492 }],
  [{ x: 598, y: 880 }, { x: 588, y: 700 }, { x: 560, y: 560 }, { x: 485, y: 440 }],
  [{ x: 638, y: 880 }, { x: 648, y: 690 }, { x: 600, y: 540 }, { x: 550, y: 452 }],
  [{ x: 678, y: 880 }, { x: 718, y: 700 }, { x: 680, y: 560 }, { x: 608, y: 468 }],
  [{ x: 708, y: 880 }, { x: 768, y: 720 }, { x: 750, y: 590 }, { x: 668, y: 492 }],
];

const GRID_COLORS = [
  L.accent,
  L.slateBlue,
  L.slateBlue,
  L.slateBlue,
  L.accent,
  L.gold,
  L.gold,
  L.gold,
] as const;

const Shot04Pillars: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - SHOT.s04);
  const kLeft = MECH(invLerp(0.05, 0.85, local));
  const kRight = MECH(invLerp(0.95, 1.75, local));
  const kLeftLabel = OUT(invLerp(0.35, 0.95, local));
  const kRightLabel = OUT(invLerp(1.25, 1.85, local));
  const kShield = OUT(invLerp(0.85, 1.35, local));
  const kScale = OUT(invLerp(1.9, 2.7, local));
  const kSub = OUT(invLerp(3.4, 4.2, local));
  const kHero = OUT(invLerp(6.2, 7.1, local));
  const glow = kHero * (0.62 + 0.38 * Math.sin((local - 6.2) * 2.6));
  const leftH = PILLAR.h * kLeft;
  const rightH = PILLAR.h * kRight;
  const markerY = lerp(PILLAR.base - 60, PILLAR.base - 290, kScale);
  const shieldX = PILLAR.leftX + PILLAR.w / 2;
  const shieldY = PILLAR.base - PILLAR.h * 0.6;
  const shieldD = `M${shieldX},${shieldY - 32} L${shieldX + 26},${shieldY - 22} L${shieldX + 26},${shieldY + 2} C${shieldX + 26},${shieldY + 20} ${shieldX + 12},${shieldY + 30} ${shieldX},${shieldY + 34} C${shieldX - 12},${shieldY + 30} ${shieldX - 26},${shieldY + 20} ${shieldX - 26},${shieldY + 2} L${shieldX - 26},${shieldY - 22} Z`;

  return (
    <div style={FULL}>
      {/* 微光定格呼吸 */}
      <div
        style={{
          position: 'absolute',
          left: VX0,
          top: 120,
          width: VX1 - VX0,
          height: 420,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(31,109,103,0.20) 0%, rgba(31,109,103,0) 68%)',
          opacity: glow,
        }}
      />
      <svg viewBox={`0 0 ${W} ${H}`} style={{ ...SVG_FULL, zIndex: 1 }}>
        {/* 地坪基线 */}
        <line x1={VX0} y1={PILLAR.base} x2={VX1} y2={PILLAR.base} stroke={L.ink} strokeWidth={2.5} />
        {Array.from({ length: 9 }, (_, i) => (
          <line
            key={`base-${i}`}
            x1={VX0 + i * 104.5}
            y1={PILLAR.base}
            x2={VX0 + i * 104.5}
            y2={PILLAR.base + 10}
            stroke={L.ink3}
            strokeWidth={2}
          />
        ))}

        {/* 左柱：调度 · 守住安全底线（稳重青蓝盾线） */}
        <rect x={PILLAR.leftX} y={PILLAR.base - leftH} width={PILLAR.w} height={leftH} fill={L.slateBlue} fillOpacity={0.92} />
        <line
          x1={PILLAR.leftX - 26}
          y1={PILLAR.base - leftH}
          x2={PILLAR.leftX + PILLAR.w + 26}
          y2={PILLAR.base - leftH}
          stroke={L.slateBlue}
          strokeWidth={6}
          strokeLinecap="square"
        />
        <path d={shieldD} fill="none" stroke={L.bg} strokeWidth={3} opacity={kShield} />

        {/* 右柱：市场 · 标明调节价值（温润黄铜刻度） */}
        <rect
          x={PILLAR.rightX}
          y={PILLAR.base - rightH}
          width={PILLAR.w}
          height={rightH}
          fill={L.gold}
          fillOpacity={0.16}
          stroke={L.gold}
          strokeWidth={3}
        />
        {Array.from({ length: 22 }, (_, i) => {
          const y = PILLAR.base - 20 - i * 20;
          if (y < PILLAR.base - rightH + 8) return null;
          const major = i % 5 === 0;
          return (
            <line
              key={`scale-${i}`}
              x1={PILLAR.rightX + PILLAR.w - (major ? 34 : 20)}
              y1={y}
              x2={PILLAR.rightX + PILLAR.w - 6}
              y2={y}
              stroke={L.gold}
              strokeWidth={2}
            />
          );
        })}
        <line
          x1={PILLAR.rightX - 26}
          y1={PILLAR.base - rightH}
          x2={PILLAR.rightX + PILLAR.w + 26}
          y2={PILLAR.base - rightH}
          stroke={L.gold}
          strokeWidth={6}
          strokeLinecap="square"
        />
        <polygon
          points={`${PILLAR.rightX + PILLAR.w + 8},${markerY} ${PILLAR.rightX + PILLAR.w + 26},${markerY - 10} ${PILLAR.rightX + PILLAR.w + 26},${markerY + 10}`}
          fill={L.gold}
          opacity={kScale}
        />

        {/* 有机曲线网格：自双柱柱顶向上生长 */}
        {GRID_CURVES.map((curve, i) => {
          const k = INOUT(invLerp(2.4 + i * 0.16, 4.0 + i * 0.16, local));
          if (k <= 0.001) return null;
          const len = bezLen(curve[0], curve[1], curve[2], curve[3]);
          const kEnd = OUT(invLerp(4.0 + i * 0.16, 4.5 + i * 0.16, local));
          return (
            <g key={`grid-${i}`}>
              <path
                d={bezD(curve[0], curve[1], curve[2], curve[3])}
                fill="none"
                stroke={GRID_COLORS[i]}
                strokeWidth={3.5}
                strokeLinecap="round"
                strokeDasharray={`${(len * k).toFixed(1)} ${len.toFixed(1)}`}
              />
              <circle cx={curve[3].x} cy={curve[3].y} r={7 * kEnd} fill={GRID_COLORS[i]} />
            </g>
          );
        })}

        {/* 柱侧标注 */}
        <g opacity={kLeftLabel}>
          <text x={VX0} y={1130} fill={L.ink} fontFamily={fonts.cnHeavy} fontSize={52}>
            调度
          </text>
          <text x={VX0} y={1178} fill={L.ink2} fontFamily={fonts.cnReg} fontSize={26}>
            守住安全底线
          </text>
        </g>
        <g opacity={kRightLabel}>
          <text x={VX1} y={1130} textAnchor="end" fill={L.ink} fontFamily={fonts.cnHeavy} fontSize={52}>
            市场
          </text>
          <text x={VX1} y={1178} textAnchor="end" fill={L.ink2} fontFamily={fonts.cnReg} fontSize={26}>
            标明调节价值
          </text>
        </g>

        <text x={(VX0 + VX1) / 2} y={1372} textAnchor="middle" fill={L.ink2} fontFamily={fonts.cnReg} fontSize={24} opacity={kSub}>
          从各方的日常经营里自然长了出来
        </text>

        {/* 大字定格线 */}
        <line
          x1={(VX0 + VX1) / 2 - 60 * kHero}
          y1={372}
          x2={(VX0 + VX1) / 2 + 60 * kHero}
          y2={372}
          stroke={L.accent}
          strokeWidth={3}
        />
      </svg>

      {/* 凝结：内生安全 */}
      <div
        style={{
          position: 'absolute',
          left: VX0,
          top: 196,
          width: VX1 - VX0,
          textAlign: 'center',
          fontFamily: fonts.cnSerif,
          fontSize: 128,
          lineHeight: '150px',
          letterSpacing: '0.12em',
          paddingLeft: '0.12em',
          color: L.ink,
          whiteSpace: 'nowrap',
          opacity: kHero,
          filter: kHero < 0.99 ? `blur(${lerp(10, 0, kHero).toFixed(1)}px)` : 'none',
          transform: `translateY(${lerp(18, 0, kHero).toFixed(1)}px)`,
          zIndex: 2,
        }}
      >
        内生安全
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* 7-05 30.10–34.382 黄金地平线 12 节点光网 + 7-06 上海交大电影感落幕      */
/* ------------------------------------------------------------------ */

const FOG =
  'linear-gradient(180deg, rgba(243,240,232,0.74) 0%, rgba(243,240,232,0.62) 46%, rgba(243,240,232,0.24) 76%, rgba(243,240,232,0.10) 100%)';

const NET = { cx: 490, cy: 880, rx: 340, ry: 400 };

const netNode = (i: number): Pt => {
  const rad = ((i * 30 + 15) * Math.PI) / 180;
  return { x: NET.cx + NET.rx * Math.sin(rad), y: NET.cy - NET.ry * Math.cos(rad) };
};

/** 12 节点光网：相邻 + 隔一相连（共 24 条边） */
const NET_EDGES: ReadonlyArray<readonly [number, number]> = Array.from({ length: 24 }, (_, i) => {
  const a = Math.floor(i / 2);
  const b = (a + (i % 2 === 0 ? 1 : 2)) % 12;
  return [a, b] as const;
});

/** 节点点亮顺序：散落在四周（确定性置换，5 与 12 互质） */
const netOrder = (i: number): number => (i * 5) % 12;
const netLitAt = (i: number): number => 0.25 + netOrder(i) * 0.1;

const HorizonFinale: React.FC<{ t: number; fonts: FontPack; media: MediaPack; outroAt: number }> = ({
  t,
  fonts,
  media,
  outroAt,
}) => {
  const local = Math.max(0, t - SHOT.s05);
  const kIn = smoothstep(invLerp(0, 0.3, local)); // 12 帧柔溶
  const hold = clampRange(local * 0.72, 0, H3_MAX); // 安全夹在 6.4s 内
  const kOut = 1 - smoothstep(invLerp(outroAt - 0.05, outroAt + 0.25, t)); // 光网与主句让位给落幕
  const kSentence = OUT(invLerp(S05_AT - 0.05, S05_AT + 0.75, t)) * kOut;
  const kLine = OUT(invLerp(S05_AT + 0.1, S05_AT + 0.8, t)) * kOut;
  const netBreath = 0.82 + 0.18 * Math.sin(local * 2.2);

  const kLogo = OUT(invLerp(outroAt + 0.35, outroAt + 0.95, t));
  const kMain = OUT(invLerp(outroAt + 0.6, outroAt + 1.25, t));
  const kSub = OUT(invLerp(outroAt + 0.95, outroAt + 1.6, t));
  const kSrc = OUT(invLerp(outroAt + 1.3, outroAt + 1.95, t));
  const kSrc2 = OUT(invLerp(outroAt + 1.55, outroAt + 2.2, t));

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
      {/* 7-05 主句可读性轻雾（进入落幕即让位，保持与 Act 4 尾声完全一致的上海交大视觉礼仪） */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 44%, rgba(243,240,232,0.62) 0%, rgba(243,240,232,0) 64%)',
          opacity: kIn * kOut,
        }}
      />

      {/* 12 节点平衡光网 */}
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g opacity={kIn * kOut * netBreath}>
          {NET_EDGES.map(([a, b], index) => {
            const start = Math.max(netLitAt(a), netLitAt(b)) + 0.15;
            const k = smoothstep(invLerp(start, start + 0.7, local));
            if (k <= 0.001) return null;
            const pa = netNode(a);
            const pb = netNode(b);
            const len = Math.hypot(pb.x - pa.x, pb.y - pa.y);
            return (
              <line
                key={`edge-${index}`}
                x1={pa.x}
                y1={pa.y}
                x2={pb.x}
                y2={pb.y}
                stroke={index % 2 === 0 ? L.accent : L.gold}
                strokeWidth={2}
                strokeOpacity={0.55}
                strokeDasharray={`${(len * k).toFixed(1)} ${len.toFixed(1)}`}
              />
            );
          })}
          {Array.from({ length: 12 }, (_, i) => {
            const p = netNode(i);
            const k = OUT(invLerp(netLitAt(i), netLitAt(i) + 0.5, local));
            const color = i % 2 === 0 ? L.accent : L.gold;
            return (
              <g key={`net-${i}`}>
                <circle cx={p.x} cy={p.y} r={9 * k} fill={color} />
                <circle cx={p.x} cy={p.y} r={9 + 16 * k} fill="none" stroke={color} strokeWidth={2} opacity={0.35 * k} />
              </g>
            );
          })}
        </g>

        {/* 首尾点题主句 */}
        <g opacity={kSentence}>
          <line x1={NET.cx - 36 * kLine} y1={716} x2={NET.cx + 36 * kLine} y2={716} stroke={L.accent} strokeWidth={2} />
          <text x={NET.cx} y={808} textAnchor="middle" fill={L.ink} fontFamily={fonts.cnSerif} fontSize={56} letterSpacing="0.04em">
            电力平衡这道题
          </text>
          <text x={NET.cx} y={892} textAnchor="middle" fill={L.ink} fontFamily={fonts.cnSerif} fontSize={56} letterSpacing="0.04em">
            终于可以让更多人一起来解了
          </text>
        </g>
      </svg>

      {/* 7-06 上海交通大学电影感落幕（微信视频号/B站宽居中构图，中心轴 x=540） */}
      <div style={{ position: 'absolute', left: 60, top: 0, width: 960, height: 1520, textAlign: 'center' }}>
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
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 944,
            fontFamily: fonts.cnReg,
            fontSize: 22,
            lineHeight: 1.2,
            letterSpacing: '0.02em',
            color: L.ink3,
            whiteSpace: 'nowrap',
            ...fade(kSrc2),
          }}
        >
          系列论文《适应新型电力系统的电力互替品市场》
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export const Act07Scene: React.FC<Act07SceneProps> = ({
  t,
  fonts,
  media,
  captionT,
  captions,
  actDur = 34.182,
}) => {
  const outroAt = actDur + SHOT.outro; // 34.382 = FULL_REEL.outroStart - act7Start
  const endAt = actDur + SHOT.end;
  const tt = clampRange(t, 0, endAt);

  const wipeP = invLerp(SHOT.s03, SHOT.s03 + 0.3, tt); // 18 帧 78° 正交斜缝
  const wipeDone = wipeP >= 1;
  const isLightWorld = tt >= SHOT.s03 + 0.15;

  const inDusk = tt < SHOT.s02 + 0.25;
  const inTerra = tt >= SHOT.s02 && tt < SHOT.s03 + 0.35;
  const inPaper = tt >= SHOT.s03 && tt < SHOT.s05 + 0.35;
  const inHorizon = tt >= SHOT.s05;
  const showCaptions = tt < actDur + 0.15;

  const kDusk = 1 - smoothstep(invLerp(SHOT.s02, SHOT.s02 + 0.25, tt));
  const kTerra = smoothstep(invLerp(SHOT.s02, SHOT.s02 + 0.25, tt));
  const kSwap = smoothstep(invLerp(SHOT.s04 - 0.1, SHOT.s04 + 0.2, tt));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: W,
        height: H,
        overflow: 'hidden',
        background: tt >= SHOT.s03 ? L.bg : D.bg,
      }}
    >
      {/* 7-01 呼应开场：重回 18:00 傍晚 */}
      {inDusk && (
        <div style={{ ...FULL, opacity: kDusk }}>
          <Shot01Dusk t={tt} fonts={fonts} media={media} />
        </div>
      )}

      {/* 7-02 全屏 3D C7：泰拉棱柱储能填谷 + 错峰平滑 */}
      {inTerra && (
        <div style={{ ...FULL, opacity: kTerra }}>
          <Shot02Terra t={tt} fonts={fonts} media={media} />
        </div>
      )}

      {/* 7-03 / 7-04 暖白纸世界（由 78° 斜缝揭示） */}
      {inPaper && (
        <div style={{ ...FULL, clipPath: wipeDone ? undefined : polarityWipeClip(wipeP) }}>
          <div style={{ ...FULL, background: L.bg }} />
          <PaperGrainOverlay mode="light" />
          {tt < SHOT.s04 + 0.25 && (
            <div style={{ ...FULL, opacity: 1 - kSwap }}>
              <Shot03Disperse t={tt} fonts={fonts} />
            </div>
          )}
          {tt >= SHOT.s04 - 0.1 && (
            <div style={{ ...FULL, opacity: kSwap }}>
              <Shot04Pillars t={tt} fonts={fonts} />
            </div>
          )}
        </div>
      )}

      {/* 7-05 黄金地平线 12 节点光网 + 7-06 上海交大落幕 */}
      {inHorizon && <HorizonFinale t={tt} fonts={fonts} media={media} outroAt={outroAt} />}

      {showCaptions && (
        <CaptionStrip
          t={captionT ?? t}
          cues={captions ?? V8_ACT7_CAPTIONS}
          mode={isLightWorld ? 'light' : 'dark'}
          fonts={fonts}
        />
      )}
    </div>
  );
};

export default Act07Scene;

// Act 3 V9 — 极简三章式「成本账本」：一眼看懂「系统只多花 20 / 用户多付 100 / 电厂多收 80」
//
// Chapter 1（s01 + s02）  全屏 3D 双机实拍（media.scene3dA，Blender v004 480f = 8.0s）
// Chapter 2（s03 + s04）  暖白纸比例账本：实际发电成本 +20 → 高峰 +200 / 低谷 −100 → 净多付 +100
// Chapter 3（s05 + s06）  暗曜石拆账：20 : 60 : 20 = 100 → 全体用户兜底
//
// 构图铁律：全屏主视觉严格围绕画布真实中轴 x = 540 对称；水平安全区 x = 60..1020（960px）；
//           纵向 y = 140..1380；字幕条 <CaptionStrip /> 居中落在 y = 1472，下方留白 ≥ 90px。
// 纯函数：严禁 Math.random / RAF / CSS transition·animation；holdAt 一律 clamp 在 [0, 7.95]。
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
} from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V9_ACT3_CAPTIONS, V9_ACT3_S } from '../lib/timeline_full_v9';
import { CaptionStrip, PaperGrainOverlay } from '../components/EditorialComponents';

export interface Act03SceneV9Props {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
}

/* ------------------------------------------------------------------ */
/* 时间轴（V9_ACT3_S，act3Dur = 47.731s，场景渲染到 48.8s 收束）         */
/* ------------------------------------------------------------------ */

const S = V9_ACT3_S;
const T_S02 = S.s02.start; // 8.993  某天，2 号机的爬坡能力从 80 降到 30
const T_S03 = S.s03.start; // 18.305 按实际发电成本算，系统只多花了 20
const T_S04 = S.s04.start; // 21.996 可现货市场按小时统一边际定价
const T_S05 = S.s05.start; // 30.866 一进一出，用户多付 100
const T_S06 = S.s06.start; // 40.312 调节缺口被摊进全时段电价由全体用户买单
const SCENE_END = 48.8;    // 末 0.6s 克制呼吸，迎接第四幕暖白纸斜切

/** Chapter 1 → Chapter 2：0.35s 78° 极性擦入 */
const WIPE_START = T_S03 - 0.1;
const WIPE_END = WIPE_START + 0.35;

/* ------------------------------------------------------------------ */
/* 构图常量（x = 540 中轴，960px 安全宽）                                */
/* ------------------------------------------------------------------ */

const CX = 540;
const SAFE_X0 = 60;
const SAFE_W = 960;
const SIDE_CX_L = 230; // 540 − 310
const SIDE_CX_R = 850; // 540 + 310

/** 统一比例尺：1 单位 = 4.8px → 200 恰好占满 960px 安全宽，20 = 96px，100 = 480px */
const UNIT = SAFE_W / 200;
const W20 = 20 * UNIT; // 96
const W100 = 100 * UNIT; // 480
const W200 = 200 * UNIT; // 960

const D = WORLD.dark;
const L = WORLD.light;

/* ------------------------------------------------------------------ */
/* 纯函数工具                                                          */
/* ------------------------------------------------------------------ */

type RGB = readonly [number, number, number];

function hex(h: string): RGB {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) as number, ((n >> 8) & 255) as number, (n & 255) as number];
}

function mix(a: RGB, b: RGB, k: number): RGB {
  const c = clamp01(k);
  return [lerp(a[0], b[0], c), lerp(a[1], b[1], c), lerp(a[2], b[2], c)];
}

function css(c: RGB): string {
  return `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`;
}

function clampRange(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

/** 统一的「轻缓浮现」样式：只做透明度 + 极小位移，绝无夸张弹跳 */
function reveal(k: number, dy = 14): React.CSSProperties {
  const c = clamp01(k);
  return {
    opacity: c,
    transform: `translateY(${lerp(dy, 0, c).toFixed(2)}px)`,
  };
}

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

/** 色块内部的铺满图层（跟随父级尺寸，而不是画布尺寸） */
const FILL: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
};

/** 高质感色块的克制顶光（只加质感，不改变色相语义） */
const SHEEN =
  'linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0) 46%, rgba(0,0,0,0.12) 100%)';

/** 中段「拉丝暖金」的水平拉丝纹理 */
const BRUSHED =
  'repeating-linear-gradient(180deg, rgba(255,255,255,0.10) 0px, rgba(255,255,255,0.10) 1px, rgba(0,0,0,0.05) 1px, rgba(0,0,0,0.05) 3px)';

/** 居中单行文字容器（left = 60，width = 960，textAlign = center → 严格对齐 x = 540） */
function centerLine(top: number, height: number, extra: React.CSSProperties): React.CSSProperties {
  return {
    position: 'absolute',
    left: SAFE_X0,
    width: SAFE_W,
    top,
    height,
    lineHeight: `${height}px`,
    textAlign: 'center',
    whiteSpace: 'nowrap',
    ...extra,
  };
}

/* ------------------------------------------------------------------ */
/* Chapter 1 — 全屏 3D 双机实拍                                        */
/* ------------------------------------------------------------------ */

/** Blender v004 scene_A_twin_gen_v4.mp4 = 480f = 8.0s —— holdAt 一律安全夹在 [0, 7.95] */
const VIDEO_MAX = 7.95;
const VIDEO_PANORAMA_END = 3.0; // 0..3.0s 双机对称全景
const VIDEO_RAMP_END = 5.5; // 3.0..5.5s 黄铜爬坡表盘 80 → 30
const RAMP_LOCAL_END = 13.3; // 本地时间：爬坡盘结束、补位全景开始

function segEase(u: number): number {
  return lerp(u, smoothstep(u), 0.35);
}

/** 本地时间 → 视频时间（s01 走 0..3.0，s02 前半走 3.0..5.5，s02 后半走 5.5..7.95） */
function videoAt(t: number): number {
  if (t <= T_S02) {
    return lerp(0, VIDEO_PANORAMA_END, segEase(invLerp(0, T_S02, t)));
  }
  if (t <= RAMP_LOCAL_END) {
    return lerp(VIDEO_PANORAMA_END, VIDEO_RAMP_END, segEase(invLerp(T_S02, RAMP_LOCAL_END, t)));
  }
  return lerp(VIDEO_RAMP_END, VIDEO_MAX, segEase(invLerp(RAMP_LOCAL_END, T_S03, t)));
}

const VIDEO_STYLE: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  objectFit: 'cover',
  display: 'block',
};

/** 纯投影（无底盒）——保证 3D 机器永远不被文字压住 */
const PURE_SHADOW = '0 2px 18px rgba(0, 0, 0, 0.55), 0 1px 3px rgba(0, 0, 0, 0.62)';

/** 顶部 / 底部极克制的可读性渐变（不构成任何「底盒」） */
const SCRIM =
  'linear-gradient(180deg, rgba(8,10,13,0.70) 0%, rgba(8,10,13,0.34) 10%, rgba(8,10,13,0) 20%), ' +
  'linear-gradient(0deg, rgba(8,10,13,0.82) 0%, rgba(8,10,13,0.55) 18%, rgba(8,10,13,0.34) 32%, rgba(8,10,13,0) 46%)';

interface SideStatProps {
  cx: number;
  label: string;
  value: string;
  k: number;
  fonts: FontPack;
}

/** s01 底部两侧极简大数字：高峰 200 / 低谷 100 */
const SideStat: React.FC<SideStatProps> = ({ cx, label, value, k, fonts }) => (
  <div
    style={{
      position: 'absolute',
      left: cx - 160,
      width: 320,
      top: 1130,
      textAlign: 'center',
      ...reveal(k, 16),
    }}
  >
    <div
      style={{
        fontFamily: fonts.cnSub,
        fontSize: 36,
        lineHeight: '44px',
        letterSpacing: '0.14em',
        color: D.ink2,
        textShadow: PURE_SHADOW,
      }}
    >
      {label}
    </div>
    <div
      style={{
        fontFamily: fonts.dinBlack,
        fontSize: 116,
        lineHeight: '128px',
        color: D.ink,
        textShadow: PURE_SHADOW,
        ...STEADY_NUM_STYLE,
      }}
    >
      {value}
    </div>
  </div>
);

interface SideTagProps {
  cx: number;
  text: string;
  color: string;
  k: number;
  fonts: FontPack;
}

/** s02 底部两侧极简标注：1 号机 · 补位（暖金）/ 2 号机 · 降速（冷灰） */
const SideTag: React.FC<SideTagProps> = ({ cx, text, color, k, fonts }) => (
  <div
    style={{
      position: 'absolute',
      left: cx - 200,
      width: 400,
      top: 1200,
      height: 64,
      lineHeight: '64px',
      textAlign: 'center',
      fontFamily: fonts.cnSub,
      fontSize: 46,
      letterSpacing: '0.06em',
      color,
      textShadow: PURE_SHADOW,
      whiteSpace: 'nowrap',
      ...reveal(k, 14),
    }}
  >
    {text}
  </div>
);

const ChapterOne: React.FC<{ t: number; fonts: FontPack; asset: MediaPack['scene3dA'] }> = ({
  t,
  fonts,
  asset,
}) => {
  const holdAt = clampRange(videoAt(t), 0, VIDEO_MAX);
  const kIn = smoothstep(invLerp(0, 0.35, t));

  // 顶部主标：s01「两台相同发电机」→ s02「2 号机爬坡 80 → 30」（先后淡出再淡入，绝不同屏叠字）
  const kTitleA =
    smoothstep(invLerp(3.0, 3.6, t)) * (1 - smoothstep(invLerp(T_S02 - 0.45, T_S02 + 0.05, t)));
  const kTitleB =
    smoothstep(invLerp(T_S02 + 0.1, T_S02 + 0.75, t)) *
    (1 - smoothstep(invLerp(T_S03 - 0.6, T_S03 - 0.15, t)));

  // 底部两侧：s01 大数字 → s02 补位 / 降速标注
  const kSideOut = 1 - smoothstep(invLerp(T_S02 - 0.5, T_S02, t));
  const kPeak = smoothstep(invLerp(5.7, 6.3, t)) * kSideOut;
  const kValley = smoothstep(invLerp(6.4, 7.0, t)) * kSideOut;
  const kTagOut = 1 - smoothstep(invLerp(T_S03 - 0.6, T_S03 - 0.15, t));
  const kFill = smoothstep(invLerp(14.4, 15.0, t)) * kTagOut;
  const kSlow = smoothstep(invLerp(14.9, 15.5, t)) * kTagOut;

  return (
    <div style={FULL}>
      <Video asset={asset} holdAt={holdAt} style={{ ...VIDEO_STYLE, opacity: kIn }} />
      <div style={{ ...FULL, background: SCRIM, opacity: kIn }} />

      {/* s01 顶部主标 */}
      <div
        style={centerLine(168, 82, {
          fontFamily: fonts.cnSub,
          fontSize: 66,
          letterSpacing: '0.06em',
          color: D.ink,
          textShadow: PURE_SHADOW,
          ...reveal(kTitleA, 12),
        })}
      >
        两台相同发电机
      </div>

      {/* s02 顶部主标 */}
      <div
        style={centerLine(168, 82, {
          fontFamily: fonts.cnSub,
          fontSize: 62,
          letterSpacing: '0.04em',
          color: D.ink,
          textShadow: PURE_SHADOW,
          ...STEADY_NUM_STYLE,
          ...reveal(kTitleB, 12),
        })}
      >
        2 号机爬坡  80 → 30
      </div>

      {/* s01 底部两侧大数字 */}
      <SideStat cx={SIDE_CX_L} label="高峰" value="200" k={kPeak} fonts={fonts} />
      <SideStat cx={SIDE_CX_R} label="低谷" value="100" k={kValley} fonts={fonts} />

      {/* s02 底部两侧标注 */}
      <SideTag cx={SIDE_CX_L} text="1 号机 · 补位" color={D.gold} k={kFill} fonts={fonts} />
      <SideTag cx={SIDE_CX_R} text="2 号机 · 降速" color={D.ink2} k={kSlow} fonts={fonts} />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Chapter 2 — 暖白纸比例账本                                          */
/* ------------------------------------------------------------------ */

interface LedgerRowProps {
  textCy: number;
  barTop: number;
  barH: number;
  fullWidth: number;
  kText: number;
  kBar: number;
  kVal: number;
  color: string;
  equation: string;
  value: string;
  fonts: FontPack;
}

/** 一行「算式 + 严格按数值等比例宽度的实体色条」，色条以 x = 540 为中心向两侧展开 */
const LedgerRow: React.FC<LedgerRowProps> = ({
  textCy,
  barTop,
  barH,
  fullWidth,
  kText,
  kBar,
  kVal,
  color,
  equation,
  value,
  fonts,
}) => {
  const w = fullWidth * clamp01(kBar);
  return (
    <>
      <div
        style={centerLine(textCy - 32, 64, {
          fontFamily: fonts.cnHeavy,
          fontSize: 44,
          letterSpacing: '0.02em',
          color: L.ink,
          ...STEADY_NUM_STYLE,
          ...reveal(kText, 12),
        })}
      >
        {equation}
      </div>
      <div
        style={{
          position: 'absolute',
          left: CX - w / 2,
          top: barTop,
          width: w,
          height: barH,
          background: color,
          borderRadius: 3,
          opacity: w > 0.5 ? 1 : 0,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: fonts.dinBlack,
            fontSize: 56,
            lineHeight: 1,
            color: L.surface1,
            opacity: clamp01(kVal),
            ...STEADY_NUM_STYLE,
          }}
        >
          {value}
        </div>
      </div>
    </>
  );
};

const ChapterTwo: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  // s03：居中标题 + 巨幅 +20 + 短黄铜比例条
  const kTitleA =
    smoothstep(invLerp(T_S03 + 0.15, T_S03 + 0.75, t)) *
    (1 - smoothstep(invLerp(T_S04 - 0.1, T_S04 + 0.3, t)));
  const kTitleB = smoothstep(invLerp(T_S04 + 0.3, T_S04 + 0.8, t));
  const kNum = EDITORIAL(invLerp(T_S03 + 0.9, T_S03 + 1.7, t));
  const kRuler = smoothstep(invLerp(T_S03 + 0.4, T_S03 + 1.0, t));
  const kBar20 = MECH(invLerp(T_S03 + 1.9, T_S03 + 2.6, t));

  // s04：整块优雅上移，成为顶部安静的对照尺
  const kMove = INOUT(invLerp(T_S04 - 0.1, T_S04 + 0.85, t));

  const titleCy = lerp(560, 200, kMove);
  const titleFs = lerp(56, 34, kMove);
  const numCy = lerp(770, 278, kMove);
  const numFs = lerp(260, 92, kMove);
  const rulerY = lerp(990, 360, kMove);

  // s04：两行统一边际电价算式
  const kRow1Text = smoothstep(invLerp(23.55, 24.1, t));
  const kRow1Bar = MECH(invLerp(24.75, 25.95, t));
  const kRow1Val = smoothstep(invLerp(25.5, 26.1, t));
  const kRow2Text = smoothstep(invLerp(26.95, 27.5, t));
  const kRow2Bar = MECH(invLerp(27.75, 28.85, t));
  const kRow2Val = smoothstep(invLerp(28.45, 29.05, t));
  const kDivider = smoothstep(invLerp(28.8, 29.3, t));

  const bar20W = W20 * clamp01(kBar20);

  return (
    <div style={{ ...FULL, zIndex: 10 }}>
      {/* 对照尺：960px 细线 + 96px 黄铜条（= 20） */}
      <div
        style={{
          position: 'absolute',
          left: SAFE_X0,
          top: rulerY,
          width: SAFE_W,
          height: 1,
          background: L.line,
          opacity: kRuler,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: CX - bar20W / 2,
          top: rulerY - 10,
          width: bar20W,
          height: 20,
          background: L.gold,
          borderRadius: 2,
          opacity: bar20W > 0.5 ? 1 : 0,
        }}
      />

      {/* 标题：实际发电成本 → 实际多花 */}
      <div
        style={centerLine(titleCy - (titleFs * 1.2) / 2, titleFs * 1.2, {
          fontFamily: fonts.cnHeavy,
          fontSize: titleFs,
          letterSpacing: '0.06em',
          color: L.ink,
          ...reveal(kTitleA, 10),
        })}
      >
        实际发电成本
      </div>
      <div
        style={centerLine(titleCy - (titleFs * 1.2) / 2, titleFs * 1.2, {
          fontFamily: fonts.cnHeavy,
          fontSize: titleFs,
          letterSpacing: '0.06em',
          color: L.ink2,
          ...reveal(kTitleB, 0),
        })}
      >
        实际多花
      </div>

      {/* 巨幅 +20 */}
      <div
        style={centerLine(numCy - (numFs * 1.1) / 2, numFs * 1.1, {
          fontFamily: fonts.dinBlack,
          fontSize: numFs,
          color: L.gold,
          ...STEADY_NUM_STYLE,
          ...reveal(kNum, 0),
        })}
      >
        +20
      </div>

      {/* 第一行（高峰）：涨 1 元 × 200 → 陶红条 +200（占满 960px） */}
      <LedgerRow
        textCy={500}
        barTop={545}
        barH={80}
        fullWidth={W200}
        kText={kRow1Text}
        kBar={kRow1Bar}
        kVal={kRow1Val}
        color={L.alert}
        equation="高峰涨 1 元 × 200"
        value="+200"
        fonts={fonts}
      />

      {/* 第二行（低谷）：跌 1 元 × 100 → 黛蓝条 −100（严格一半宽 480px） */}
      <LedgerRow
        textCy={740}
        barTop={785}
        barH={80}
        fullWidth={W100}
        kText={kRow2Text}
        kBar={kRow2Bar}
        kVal={kRow2Val}
        color={L.slateBlue}
        equation="低谷跌 1 元 × 100"
        value="−100"
        fonts={fonts}
      />

      {/* 克制细横线：收敛出最终差额条 */}
      <div
        style={{
          position: 'absolute',
          left: CX - (SAFE_W * kDivider) / 2,
          top: 950,
          width: SAFE_W * kDivider,
          height: 2,
          background: L.line,
          opacity: kDivider > 0.01 ? 1 : 0,
        }}
      />
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* NetBar — 贯穿 Chapter 2 尾与 Chapter 3 的「用户多付 100」横条         */
/* ------------------------------------------------------------------ */

const NET_GROW0 = 29.35;
const NET_GROW1 = 30.25;
const NET_SPLIT0 = 33.0;
const NET_SPLIT1 = 33.9;

const NET_CY2 = 1130; // Chapter 2 底部
const NET_H2 = 110;
const NET_CY3 = 760; // Chapter 3 拆账
const NET_H3 = 160;
const NET_CY6 = 1150; // Chapter 3 收束（沉向千家万户）
const NET_H6 = 12;
const NET_GAP = 14; // 三段之间清晰留缝

const C_PAPER_INK: RGB = hex(L.ink);
const C_PAPER: RGB = hex(L.surface1);
const C_NEUTRAL: RGB = hex('#E8E3D8');
const C_COLD: RGB = hex('#868F98');
const C_GOLD: RGB = hex(D.gold);
const C_WARN: RGB = hex(D.accent);

const NetBar: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const kGrow = MECH(invLerp(NET_GROW0, NET_GROW1, t));
  const kMove = INOUT(invLerp(T_S05 + 0.05, T_S05 + 1.0, t));
  const kDark = smoothstep(invLerp(T_S05 - 0.05, T_S05 + 0.4, t));
  const kSplit = MECH(invLerp(NET_SPLIT0, NET_SPLIT1, t));
  const kSink = INOUT(invLerp(T_S06, T_S06 + 1.3, t));
  const kSettle = smoothstep(invLerp(T_S06 + 1.3, T_S06 + 2.1, t));

  // s06 一开始，拆账期的全部标注安静退场
  const kOut = 1 - smoothstep(invLerp(T_S06 - 0.05, T_S06 + 0.35, t));

  const width = lerp(W100 * clamp01(kGrow), SAFE_W, kMove);
  const height = lerp(lerp(NET_H2, NET_H3, kMove), NET_H6, kSink);
  const cy = lerp(lerp(NET_CY2, NET_CY3, kMove), NET_CY6, kSink);
  const top = cy - height / 2;

  const gap = NET_GAP * kSplit;
  const net = width - 2 * gap;
  const w1 = net * 0.2;
  const w2 = net * 0.6;
  const w3 = net * 0.2;
  const x0 = CX - width / 2;
  const x1 = x0 + w1 + gap;
  const x2 = x1 + w2 + gap;
  const cx1 = x0 + w1 / 2;
  const cx2 = x1 + w2 / 2;
  const cx3 = x2 + w3 / 2;

  const base = mix(C_PAPER_INK, C_NEUTRAL, kDark);
  const col1 = css(mix(base, C_COLD, kSplit));
  const col2 = css(mix(base, C_GOLD, kSplit));
  const col3 = css(mix(base, C_WARN, kSplit));

  // 整条「+100」在切分前可见，切分后让位给三段各自的数值
  const kWhole =
    smoothstep(invLerp(NET_GROW0 + 0.35, NET_GROW1 + 0.1, t)) *
    (1 - smoothstep(invLerp(NET_SPLIT0 - 0.15, NET_SPLIT0 + 0.3, t)));

  // s05 分段标注（严格对齐口播）
  const kNetLabel =
    smoothstep(invLerp(29.05, 29.6, t)) *
    (1 - smoothstep(invLerp(T_S05 + 0.05, T_S05 + 0.4, t)));
  const kHead = smoothstep(invLerp(T_S05 + 0.35, T_S05 + 0.95, t)) * kOut;
  const kBracket = OUT(invLerp(33.5, 34.3, t)) * kOut;
  const kSeg1 = smoothstep(invLerp(NET_SPLIT0 + 0.1, NET_SPLIT0 + 0.8, t)) * kOut;
  const kSeg2 = smoothstep(invLerp(35.35, 35.95, t)) * kOut;
  const kSeg3 = smoothstep(invLerp(36.9, 37.5, t)) * kOut;
  const kGlow = smoothstep(invLerp(36.9, 37.8, t)) * kOut;
  const kNote = smoothstep(invLerp(37.5, 38.1, t)) * kOut;

  const barOpacity = lerp(1, 0.5, kSettle);
  const dimOthers = lerp(1, 0.8, kGlow);

  const bracketCx = (x1 + x2 + w3) / 2;
  const bracketX1 = lerp(bracketCx, x1, kBracket);
  const bracketX2 = lerp(bracketCx, x2 + w3, kBracket);

  const valueStyle = (k: number): React.CSSProperties => ({
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: fonts.dinBlack,
    fontSize: 72,
    lineHeight: 1,
    color: D.accentInk,
    opacity: clamp01(k),
    ...STEADY_NUM_STYLE,
  });

  return (
    <div style={{ ...FULL, zIndex: 30, pointerEvents: 'none' }}>
      {/* Chapter 2 底部标签：差额条由两行算式收敛而来 */}
      <div
        style={centerLine(998, 64, {
          fontFamily: fonts.cnHeavy,
          fontSize: 42,
          letterSpacing: '0.04em',
          color: L.ink,
          ...STEADY_NUM_STYLE,
          ...reveal(kNetLabel, 10),
        })}
      >
        用户净多付
      </div>

      {/* 顶部安静标签：这条横条是什么 */}
      <div
        style={centerLine(318, 64, {
          fontFamily: fonts.cnSub,
          fontSize: 34,
          letterSpacing: '0.06em',
          color: D.ink2,
          ...STEADY_NUM_STYLE,
          ...reveal(kHead, 10),
        })}
      >
        用户多付 100
      </div>

      {/* 括号：中段 + 右段合标「电厂多收 +80」 */}
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        <g
          stroke={D.ink2}
          strokeWidth={2}
          fill="none"
          opacity={clamp01(kBracket)}
          strokeLinecap="square"
        >
          <line x1={bracketX1} y1={600} x2={bracketX2} y2={600} />
          <line x1={bracketX1} y1={600} x2={bracketX1} y2={660} />
          <line x1={bracketX2} y1={600} x2={bracketX2} y2={660} />
          <line x1={bracketCx} y1={600} x2={bracketCx} y2={572} />
        </g>
      </svg>
      <div
        style={{
          position: 'absolute',
          left: bracketCx - 300,
          width: 600,
          top: 495,
          height: 60,
          lineHeight: '60px',
          textAlign: 'center',
          fontFamily: fonts.cnSub,
          fontSize: 44,
          letterSpacing: '0.04em',
          color: D.gold,
          ...STEADY_NUM_STYLE,
          ...reveal(kBracket, 10),
        }}
      >
        电厂多收 +80
      </div>

      {/* 三段色块：严格 20 : 60 : 20，段间留缝 14px，绝不重叠 */}
      <div
        style={{
          position: 'absolute',
          left: x0,
          top,
          width: w1,
          height,
          background: col1,
          borderRadius: 3,
          overflow: 'hidden',
          opacity: barOpacity * dimOthers,
        }}
      >
        <div style={{ ...FILL, background: SHEEN }} />
        <div style={valueStyle(kSeg1)}>20</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: x1,
          top,
          width: w2,
          height,
          background: col2,
          borderRadius: 3,
          overflow: 'hidden',
          opacity: barOpacity * dimOthers,
        }}
      >
        <div style={{ ...FILL, background: SHEEN }} />
        <div style={{ ...FILL, background: BRUSHED, opacity: kSplit }} />
        <div style={valueStyle(kSeg2)}>+60</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: x2,
          top,
          width: w3,
          height,
          background: col3,
          borderRadius: 3,
          overflow: 'hidden',
          opacity: barOpacity,
          transform: `translateY(${(-8 * kGlow).toFixed(2)}px)`,
          boxShadow: `0 0 ${(44 * kGlow).toFixed(1)}px rgba(224, 106, 71, ${(0.55 * kGlow).toFixed(3)})`,
        }}
      >
        <div style={{ ...FILL, background: SHEEN }} />
        <div style={valueStyle(kSeg3)}>+20</div>
      </div>

      {/* 切分前的整条数值 */}
      <div
        style={{
          position: 'absolute',
          left: CX - 300,
          width: 600,
          top: cy - 40,
          height: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: fonts.dinBlack,
          fontSize: 72,
          lineHeight: 1,
          color: css(mix(C_PAPER, C_PAPER_INK, kDark)),
          opacity: clamp01(kWhole),
          ...STEADY_NUM_STYLE,
        }}
      >
        +100
      </div>

      {/* 分段名称（严格位于各自色块正下方，中段恰好落在 x = 540） */}
      <div
        style={{
          position: 'absolute',
          left: cx1 - 100,
          width: 200,
          top: 858,
          height: 64,
          lineHeight: '64px',
          textAlign: 'center',
          fontFamily: fonts.cnSub,
          fontSize: 32,
          letterSpacing: '0.02em',
          color: D.ink2,
          whiteSpace: 'nowrap',
          ...reveal(kSeg1, 10),
        }}
      >
        实际成本
      </div>
      <div
        style={{
          position: 'absolute',
          left: cx2 - 100,
          width: 200,
          top: 858,
          height: 64,
          lineHeight: '64px',
          textAlign: 'center',
          fontFamily: fonts.cnSub,
          fontSize: 32,
          letterSpacing: '0.02em',
          color: D.gold,
          whiteSpace: 'nowrap',
          ...reveal(kSeg2, 10),
        }}
      >
        1 号机多赚
      </div>
      <div
        style={{
          position: 'absolute',
          left: cx3 - 100,
          width: 200,
          top: 858,
          height: 64,
          lineHeight: '64px',
          textAlign: 'center',
          fontFamily: fonts.cnSub,
          fontSize: 32,
          letterSpacing: '0.02em',
          color: D.accent,
          whiteSpace: 'nowrap',
          ...reveal(kSeg3, 10),
        }}
      >
        2 号机多赚
      </div>
      <div
        style={{
          position: 'absolute',
          left: cx3 - 100,
          width: 200,
          top: 934,
          height: 44,
          lineHeight: '44px',
          textAlign: 'center',
          fontFamily: fonts.cnSub,
          fontSize: 26,
          letterSpacing: '0.02em',
          color: D.accent,
          whiteSpace: 'nowrap',
          ...reveal(kNote, 8),
        }}
      >
        变慢反而多赚
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Chapter 3 — 暗曜石冷静拆账与成本兜底                                */
/* ------------------------------------------------------------------ */

const STREAM_N = 24;
const streamX = (i: number): number => SAFE_X0 + (i * SAFE_W) / (STREAM_N - 1);

const ChapterThree: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const kLine1 = EDITORIAL(invLerp(T_S06 + 0.6, T_S06 + 1.35, t));
  const kLine2 = EDITORIAL(invLerp(45.0, 45.75, t));

  return (
    <div style={{ ...FULL, zIndex: 10 }}>
      {/* 中央克制两行大字 */}
      <div
        style={centerLine(430, 80, {
          fontFamily: fonts.cnSub,
          fontSize: 66,
          letterSpacing: '0.04em',
          color: D.ink,
          ...reveal(kLine1, 14),
        })}
      >
        缺口由全体用户兜底
      </div>
      <div
        style={centerLine(570, 80, {
          fontFamily: fonts.cnSub,
          fontSize: 66,
          letterSpacing: '0.04em',
          color: D.ink,
          ...reveal(kLine2, 14),
        })}
      >
        无人愿主动降本
      </div>

      {/* 细流：均匀落向底部千家万户微光圆点 */}
      <svg viewBox={`0 0 ${W} ${H}`} style={SVG_FULL}>
        {Array.from({ length: STREAM_N }, (_, i) => {
          const k = OUT(invLerp(T_S06 + 1.4 + i * 0.035, T_S06 + 2.3 + i * 0.035, t));
          if (k <= 0.001) return null;
          const x = streamX(i);
          const r = 4 + ((i * 7) % 3);
          return (
            <g key={`stream-${i}`}>
              <line
                x1={x}
                y1={1160}
                x2={x}
                y2={lerp(1160, 1292, k)}
                stroke={D.gold}
                strokeWidth={2}
                strokeOpacity={0.3 * k}
              />
              <circle cx={x} cy={1300} r={r * k} fill="#F6D7A0" />
              <circle cx={x} cy={1300} r={14 * k} fill={D.gold} opacity={0.16 * k} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root                                                                */
/* ------------------------------------------------------------------ */

export const Act03SceneV9: React.FC<Act03SceneV9Props> = ({
  t,
  fonts,
  media,
  captionT,
  captions,
}) => {
  const time = clampRange(t, 0, SCENE_END);

  const showVideo = time < WIPE_END;
  const showPaper = time >= WIPE_START && time < T_S05 + 0.55;
  const showDark = time >= T_S05 - 0.05;
  const wipeP = invLerp(WIPE_START, WIPE_END, time);
  const kDark = smoothstep(invLerp(T_S05 - 0.05, T_S05 + 0.45, time));
  const isLightWorld = time >= T_S03 - 0.05 && time < T_S05 + 0.15;

  return (
    <div style={{ ...FULL, background: D.bg }} data-world={isLightWorld ? 'light' : 'dark'}>
      {showVideo && <ChapterOne t={time} fonts={fonts} asset={media.scene3dA} />}

      {showPaper && (
        <div style={{ ...FULL, clipPath: wipeP >= 1 ? undefined : polarityWipeClip(wipeP) }}>
          <div style={{ ...FULL, background: L.bg }} />
          <PaperGrainOverlay mode="light" />
          <ChapterTwo t={time} fonts={fonts} />
        </div>
      )}

      {showDark && (
        <div style={{ ...FULL, opacity: kDark }}>
          <div style={{ ...FULL, background: D.bg }} />
          <PaperGrainOverlay mode="dark" />
          <ChapterThree t={time} fonts={fonts} />
        </div>
      )}

      {time >= NET_GROW0 && <NetBar t={time} fonts={fonts} />}

      <div style={{ ...FULL, zIndex: 200, pointerEvents: 'none' }}>
        <CaptionStrip
          t={captionT ?? time}
          cues={captions ?? V9_ACT3_CAPTIONS}
          mode={isLightWorld ? 'light' : 'dark'}
          fonts={fonts}
        />
      </div>
    </div>
  );
};

export default Act03SceneV9;

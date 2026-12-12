// Act 1 V9 — 午间负电价 → 18:00 翻牌 / 城市华灯 / C1 工业陶瓷负荷地形 → 零伪字调度平衡仪 → 暖纸提问「让更多人一起来解」
//
// 构图铁律：1080 × 1920；微信视频号 + B站绝对中轴 x = 540；安全区 x = 60..1020，y = 130..1390；
//           CaptionStrip 独占 y = 1472；零叠压、零 ImpactBurst、零闪帧、纯函数确定性渲染。
import React from 'react';
import { Video } from '@motionharness/sdk';
import {
  FontPack,
  MediaPack,
  STEADY_NUM_STYLE,
  W,
  H,
  WORLD,
  WorldMode,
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
import { V9_ACT1_CAPTIONS, V9_ACT1_S, V9_REEL } from '../lib/timeline_full_v9';
import { CaptionStrip, PaperGrainOverlay } from '../components/EditorialComponents';

export interface Act01SceneV9Props {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V9_ACT1_S;
const T_S02 = S.s02.start; // 5.420 到了傍晚六点
const T_HOME = 9.079;      // 家家户户却刚打开空调、开始做晚饭
const T_C1 = 12.60;        // 全网用电曲线反而向上攀升 → Tendril 3D C1
const T_S03 = S.s03.start; // 18.346 发电和用电每一秒都要严丝合缝地对上
const T_S04 = S.s04.start; // 25.454 可如果跳出来反思一下
const T_THESIS = 33.724;   // 电力平衡这道题，能不能让更多人一起来解？
const ACT_END = V9_REEL.act1Dur + 1.1; // 容许幕间 1.05s 呼吸平滑交接

const XFADE = 0.44;
const WIPE_DUR = 0.50;
const MEDIA_MAX = 5.9;
const C1_MAX = 7.95;

const CX = 540;
const D = WORLD.dark;
const L = WORLD.light;
const CHAMPAGNE = '#E8C98E';
const TEAL_GLOW = '#5EC9B8';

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
  pointerEvents: 'none',
};

const VIDEO_COVER: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  objectFit: 'cover',
  display: 'block',
};

const TOP_BOTTOM_SCRIM =
  'linear-gradient(180deg, rgba(7,10,14,0.68) 0%, rgba(7,10,14,0.22) 24%, rgba(7,10,14,0.02) 48%), ' +
  'linear-gradient(0deg, rgba(7,10,14,0.82) 0%, rgba(7,10,14,0.34) 22%, rgba(7,10,14,0.0) 44%)';

function clampRange(v: number, lo: number, hi: number): number {
  if (!Number.isFinite(v)) return lo;
  return Math.min(hi, Math.max(lo, v));
}

function reveal(k: number, dy = 14): React.CSSProperties {
  const c = clamp01(k);
  return {
    opacity: c,
    transform: `translateY(${lerp(dy, 0, c).toFixed(2)}px)`,
  };
}

/* ------------------------------------------------------------------ */
/* Shot 1 (0.000 .. 5.420s): 午间光伏大景 + 极简负电价数字徽组            */
/* ------------------------------------------------------------------ */

const NoonPriceShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const push = 1 + 0.045 * invLerp(0, T_S02 + XFADE, t);
  const hold = clampRange(t * 0.85, 0, MEDIA_MAX);

  const badgeIn = EDITORIAL(invLerp(0.15, 0.95, t));
  const dropP = INOUT(invLerp(2.15, 3.65, t));
  const priceVal = lerp(0.32, -0.08, dropP);
  const isNeg = priceVal < 0;
  const negBlend = smoothstep(invLerp(2.85, 3.45, t));
  const priceStr = `${priceVal >= 0 ? '+' : '−'}${Math.abs(priceVal).toFixed(2)}`;

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={media.s01aNoon} holdAt={hold} style={VIDEO_COVER} />
      </div>
      <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />

      {/* 顶部正中极简杂志数据徽组（y = 190..460），下半幅完全留给光伏大景 */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 196,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          ...reveal(badgeIn, 18),
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            marginBottom: 22,
          }}
        >
          <span
            style={{
              width: 34,
              height: 1.5,
              background: 'rgba(240,180,90,0.55)',
            }}
          />
          <span
            style={{
              fontFamily: fonts.dinMed,
              fontSize: 30,
              letterSpacing: '0.26em',
              color: CHAMPAGNE,
              textShadow: '0 2px 14px rgba(0,0,0,0.55)',
              ...STEADY_NUM_STYLE,
            }}
          >
            12:00
          </span>
          <span
            style={{
              width: 34,
              height: 1.5,
              background: 'rgba(240,180,90,0.55)',
            }}
          />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'center',
            gap: 14,
          }}
        >
          <span
            style={{
              fontFamily: fonts.dinBlack,
              fontSize: 132,
              lineHeight: 1.0,
              letterSpacing: '-0.02em',
              color: isNeg ? D.accent : '#F6F3EC',
              textShadow: isNeg
                ? `0 10px 40px rgba(224,106,71,${(0.42 * negBlend).toFixed(2)}), 0 4px 18px rgba(0,0,0,0.65)`
                : '0 6px 24px rgba(0,0,0,0.58)',
              ...STEADY_NUM_STYLE,
            }}
          >
            {priceStr}
          </span>
          <span
            style={{
              fontFamily: fonts.cnReg,
              fontSize: 28,
              letterSpacing: '0.06em',
              color: 'rgba(241,239,232,0.78)',
              textShadow: '0 2px 12px rgba(0,0,0,0.6)',
              whiteSpace: 'nowrap',
            }}
          >
            元 / kWh
          </span>
        </div>

        {/* 负电价零穿细标 */}
        <div
          style={{
            marginTop: 18,
            height: 36,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: negBlend,
            transform: `translateY(${lerp(8, 0, negBlend).toFixed(1)}px)`,
          }}
        >
          <span
            style={{
              fontFamily: fonts.cnSub,
              fontSize: 26,
              letterSpacing: '0.24em',
              color: '#F6B8A6',
              textShadow: '0 2px 14px rgba(0,0,0,0.7)',
            }}
          >
            负电价
          </span>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 2a (5.420 .. 9.079s): 落日光伏 + 12:00 → 18:00 工业翻牌钟        */
/* ------------------------------------------------------------------ */

const FLIP_FROM = ['1', '2', ':', '0', '0'] as const;
const FLIP_TO = ['1', '8', ':', '0', '0'] as const;
const FLIP_DELAY = [0, 0.14, 0, 0.24, 0.32] as const;

const SplitFlapCell: React.FC<{
  from: string;
  to: string;
  p: number;
  isColon: boolean;
  fonts: FontPack;
}> = ({ from, to, p, isColon, fonts }) => {
  if (isColon) {
    return (
      <div
        style={{
          width: 40,
          height: 158,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: fonts.dinBlack,
          fontSize: 108,
          color: CHAMPAGNE,
          textShadow: '0 4px 16px rgba(0,0,0,0.65)',
        }}
      >
        :
      </div>
    );
  }
  const changed = from !== to;
  const k = changed ? clamp01(p) : 1;
  const topFlip = clamp01(k * 2);
  const botFlip = clamp01((k - 0.5) * 2);
  const cardBg = 'rgba(14, 18, 24, 0.84)';
  const cardBorder = '1px solid rgba(232, 201, 142, 0.24)';

  const digitStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    width: 112,
    height: 158,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: fonts.dinBlack,
    fontSize: 116,
    color: '#F5F1E8',
    ...STEADY_NUM_STYLE,
  };

  return (
    <div
      style={{
        position: 'relative',
        width: 112,
        height: 158,
        perspective: 520,
      }}
    >
      {/* 上半底卡（目标新字） */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 112,
          height: 78,
          overflow: 'hidden',
          borderRadius: '14px 14px 3px 3px',
          background: cardBg,
          border: cardBorder,
          borderBottom: 'none',
        }}
      >
        <div style={{ ...digitStyle, top: 0 }}>{changed ? to : from}</div>
      </div>

      {/* 下半底卡（旧字） */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          width: 112,
          height: 78,
          overflow: 'hidden',
          borderRadius: '3px 3px 14px 14px',
          background: 'rgba(11, 14, 19, 0.88)',
          border: cardBorder,
          borderTop: 'none',
        }}
      >
        <div style={{ ...digitStyle, top: -80 }}>{changed && k >= 1 ? to : from}</div>
      </div>

      {/* 翻落前半片（旧字上半向下折） */}
      {changed && topFlip < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 112,
            height: 78,
            overflow: 'hidden',
            borderRadius: '14px 14px 3px 3px',
            background: cardBg,
            border: cardBorder,
            borderBottom: 'none',
            transformOrigin: '50% 100%',
            transform: `rotateX(${(-90 * topFlip).toFixed(2)}deg)`,
            backfaceVisibility: 'hidden',
          }}
        >
          <div style={{ ...digitStyle, top: 0 }}>{from}</div>
        </div>
      )}

      {/* 翻落后半片（新字下半展开） */}
      {changed && botFlip > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            bottom: 0,
            width: 112,
            height: 78,
            overflow: 'hidden',
            borderRadius: '3px 3px 14px 14px',
            background: 'rgba(11, 14, 19, 0.90)',
            border: cardBorder,
            borderTop: 'none',
            transformOrigin: '50% 0%',
            transform: `rotateX(${(90 * (1 - botFlip)).toFixed(2)}deg)`,
            backfaceVisibility: 'hidden',
          }}
        >
          <div style={{ ...digitStyle, top: -80 }}>{to}</div>
        </div>
      )}

      {/* 中缝发丝线 */}
      <div
        style={{
          position: 'absolute',
          left: 2,
          right: 2,
          top: 78,
          height: 2,
          background: 'rgba(0,0,0,0.65)',
        }}
      />
    </div>
  );
};

const DuskClockShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_S02);
  const push = 1 + 0.04 * invLerp(0, T_HOME - T_S02 + XFADE, local);
  const hold = clampRange(local * 0.9, 0, MEDIA_MAX);
  const clockIn = EDITORIAL(invLerp(0.08, 0.62, local));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={media.s01bDusk} holdAt={hold} style={VIDEO_COVER} />
      </div>
      <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />

      {/* 顶部正中 18:00 翻牌钟（y = 205..380） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 210,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 12,
          ...reveal(clockIn, 16),
        }}
      >
        {FLIP_FROM.map((ch, idx) => (
          <SplitFlapCell
            key={idx}
            from={ch}
            to={FLIP_TO[idx]}
            isColon={ch === ':'}
            p={MECH(invLerp(0.28 + FLIP_DELAY[idx], 0.96 + FLIP_DELAY[idx], local))}
            fonts={fonts}
          />
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 2b (9.079 .. 12.60s): 全新实景 h3HomeDusk 华灯初上                */
/* ------------------------------------------------------------------ */

const HomeDuskShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_HOME);
  const asset = media.h3HomeDusk ?? media.s01bDusk;
  const push = 1.01 + 0.045 * invLerp(0, T_C1 - T_HOME + XFADE, local);
  const hold = clampRange(local * 1.15, 0, MEDIA_MAX);
  const uiIn = EDITORIAL(invLerp(0.16, 0.85, local));
  const barGrow = OUT(invLerp(0.35, 2.2, local));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={asset} holdAt={hold} style={VIDEO_COVER} />
      </div>
      <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />

      {/* 上部极简无框微标 + 单根暖金攀升光条，85% 画面让给城市实景 */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 196,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          ...reveal(uiIn, 12),
        }}
      >
        <div
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 30,
            letterSpacing: '0.26em',
            paddingLeft: '0.26em',
            color: '#F5EFE4',
            textShadow: '0 3px 16px rgba(0,0,0,0.68)',
          }}
        >
          晚高峰 · 用电攀升
        </div>
        <div
          style={{
            marginTop: 22,
            width: 360,
            height: 4,
            borderRadius: 99,
            background: 'rgba(255,255,255,0.16)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${(100 * lerp(0.18, 0.92, barGrow)).toFixed(1)}%`,
              height: '100%',
              borderRadius: 99,
              background: `linear-gradient(90deg, ${CHAMPAGNE} 0%, ${D.accent} 100%)`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 2c (12.60 .. 18.346s): Tendril 3D C1 工业陶瓷负荷地形雕塑         */
/* ------------------------------------------------------------------ */

const Terra3DShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_C1);
  const dur = T_S03 - T_C1;
  const hold = clampRange(lerp(0.5, 7.85, clamp01(local / Math.max(0.1, dur))), 0, C1_MAX);
  const leftIn = OUT(invLerp(0.18, 0.78, local));
  const rightIn = OUT(invLerp(1.65, 2.35, local));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <Video asset={media.scene3dC1} holdAt={hold} style={VIDEO_COVER} />
      {/* 仅顶部极轻暗角保护两枚微标签，中部 85% 完全清透 */}
      <div
        style={{
          ...FULL,
          background:
            'linear-gradient(180deg, rgba(8,10,14,0.52) 0%, rgba(8,10,14,0.0) 22%), ' +
            'linear-gradient(0deg, rgba(8,10,14,0.72) 0%, rgba(8,10,14,0.0) 26%)',
        }}
      />

      {/* 顶部对称两枚无框微标（x = 290 / 790, y = 178），绝不遮挡 3D 雕塑 */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          width: 360,
          top: 178,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          ...reveal(leftIn, 10),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 28,
            letterSpacing: '0.2em',
            color: CHAMPAGNE,
            textShadow: '0 2px 14px rgba(0,0,0,0.68)',
          }}
        >
          午间 · 富余
        </span>
        <span
          style={{
            marginTop: 10,
            width: 36,
            height: 2,
            background: CHAMPAGNE,
            opacity: 0.75,
          }}
        />
      </div>

      <div
        style={{
          position: 'absolute',
          left: 610,
          width: 360,
          top: 178,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          ...reveal(rightIn, 10),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 28,
            letterSpacing: '0.2em',
            color: '#F29A7E',
            textShadow: '0 2px 14px rgba(0,0,0,0.68)',
          }}
        >
          傍晚 · 吃紧
        </span>
        <span
          style={{
            marginTop: 10,
            width: 36,
            height: 2,
            background: D.accent,
            opacity: 0.85,
          }}
        />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 3 (18.346 .. 25.454s): 全新零伪字调度厅 + 精密 50.00 Hz 平衡仪    */
/* ------------------------------------------------------------------ */

const DispatchBalanceShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_S03);
  const asset = media.h3DispatchClean ?? media.s02Dispatch;
  const push = 1.0 + 0.045 * invLerp(0, T_S04 - T_S03 + WIPE_DUR, local);
  const hold = clampRange(local * 0.82, 0, MEDIA_MAX);

  const hudIn = EDITORIAL(invLerp(0.18, 0.95, local));
  const beamReveal = OUT(invLerp(0.28, 1.15, local));
  // 模拟每时每刻微幅呼吸并迅速锁定水平（0.00 deg），纯粹物理美感
  const tiltDeg =
    Math.sin(local * 2.8) * lerp(2.4, 0.35, smoothstep(invLerp(0.4, 4.2, local)));
  const freqVal = 50.0 + tiltDeg * 0.012;

  const BEAM_Y = 660;
  const LEFT_X = 185;
  const RIGHT_X = 895;

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={asset} holdAt={hold} style={VIDEO_COVER} />
      </div>
      {/* 克制深曜石暗幕保证精密线条极清 */}
      <div
        style={{
          ...FULL,
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(8,12,18,0.44) 0%, rgba(8,11,16,0.72) 100%)',
        }}
      />

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 水平参考基线（虚线） */}
        <line
          x1={120}
          y1={BEAM_Y}
          x2={960}
          y2={BEAM_Y}
          stroke="rgba(241,239,232,0.22)"
          strokeWidth={1.5}
          strokeDasharray="6 10"
          opacity={hudIn}
        />

        {/* 动态精密平衡横梁 */}
        <g
          opacity={hudIn}
          transform={`rotate(${tiltDeg.toFixed(3)} ${CX} ${BEAM_Y})`}
        >
          <line
            x1={lerp(CX, LEFT_X, beamReveal)}
            y1={BEAM_Y}
            x2={lerp(CX, RIGHT_X, beamReveal)}
            y2={BEAM_Y}
            stroke="#F4EFE6"
            strokeWidth={3}
            strokeLinecap="round"
          />
          {/* 左端：发电（香槟金节点） */}
          <g opacity={beamReveal}>
            <circle cx={LEFT_X} cy={BEAM_Y} r={14} fill={D.gold} />
            <circle cx={LEFT_X} cy={BEAM_Y} r={28} fill="none" stroke={D.gold} strokeWidth={1.5} opacity={0.48} />
            <text
              x={LEFT_X}
              y={BEAM_Y - 52}
              textAnchor="middle"
              fill={CHAMPAGNE}
              fontFamily={fonts.cnSub}
              fontSize={32}
              letterSpacing={6}
            >
              发电
            </text>
          </g>
          {/* 右端：用电（冷青节点） */}
          <g opacity={beamReveal}>
            <circle cx={RIGHT_X} cy={BEAM_Y} r={14} fill={D.cyan} />
            <circle cx={RIGHT_X} cy={BEAM_Y} r={28} fill="none" stroke={D.cyan} strokeWidth={1.5} opacity={0.48} />
            <text
              x={RIGHT_X}
              y={BEAM_Y - 52}
              textAnchor="middle"
              fill="#9BE4F2"
              fontFamily={fonts.cnSub}
              fontSize={32}
              letterSpacing={6}
            >
              用电
            </text>
          </g>
        </g>

        {/* 中央支点精密频率环 */}
        <g opacity={hudIn}>
          <circle
            cx={CX}
            cy={BEAM_Y}
            r={118}
            fill="rgba(10, 14, 20, 0.82)"
            stroke="rgba(232,201,142,0.55)"
            strokeWidth={2}
          />
          <circle
            cx={CX}
            cy={BEAM_Y}
            r={136}
            fill="none"
            stroke="rgba(232,201,142,0.22)"
            strokeWidth={1.5}
          />
          <text
            x={CX}
            y={BEAM_Y + 8}
            textAnchor="middle"
            fill="#F5F1E8"
            fontFamily={fonts.dinBlack}
            fontSize={52}
            style={STEADY_NUM_STYLE}
          >
            {freqVal.toFixed(2)}
          </text>
          <text
            x={CX}
            y={BEAM_Y + 46}
            textAnchor="middle"
            fill={CHAMPAGNE}
            fontFamily={fonts.dinMed}
            fontSize={22}
            letterSpacing={4}
          >
            Hz
          </text>
        </g>

        {/* 下方净空处单行极简微标（距圆环底部 ≥ 140px） */}
        <text
          x={CX}
          y={945}
          textAnchor="middle"
          fill="rgba(241,239,232,0.78)"
          fontFamily={fonts.cnReg}
          fontSize={28}
          letterSpacing={10}
          opacity={OUT(invLerp(1.8, 2.7, local))}
        >
          调度统筹 · 实时平衡
        </text>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 4 (25.454 .. 36.702s): 暖白纸提问 —— 单核重担 → 十二节点协作网   */
/* ------------------------------------------------------------------ */

const NODE_COUNT = 12;
const RING_CY = 620;
const RING_R = 250;

const OUTER_NODES = Array.from({ length: NODE_COUNT }, (_, i) => {
  const rad = ((i * 360) / NODE_COUNT - 90) * (Math.PI / 180);
  return {
    x: CX + Math.cos(rad) * RING_R,
    y: RING_CY + Math.sin(rad) * RING_R,
    accent: i % 3 === 0 ? L.gold : L.accent,
  };
});

const OpenQuestionShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S04);
  const hubIn = EDITORIAL(invLerp(0.18, 1.05, local));
  const spokesIn = OUT(invLerp(0.55, 1.95, local));

  // 33.724s 末句核心提问：外围 12 节点依次点亮并结成协作环，中心负载舒缓
  const awaken = EDITORIAL(invLerp(T_THESIS - T_S04 - 0.25, T_THESIS - T_S04 + 1.45, local));
  const thesisIn = EDITORIAL(invLerp(T_THESIS - T_S04 + 0.05, T_THESIS - T_S04 + 1.1, local));

  return (
    <div style={{ ...FULL, background: L.bg }}>
      <PaperGrainOverlay mode="light" />

      <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`}>
        {/* 外围柔和协作环（随 awaken 优雅合拢） */}
        <circle
          cx={CX}
          cy={RING_CY}
          r={RING_R}
          fill="none"
          stroke={L.accent}
          strokeWidth={2.5}
          strokeDasharray={`${(2 * Math.PI * RING_R).toFixed(1)}`}
          strokeDashoffset={`${((1 - awaken) * 2 * Math.PI * RING_R).toFixed(1)}`}
          opacity={0.48 * awaken}
        />

        {/* 外围相隔节点微弱弦线（协作共振，零冗余文字） */}
        {OUTER_NODES.map((n, i) => {
          const next = OUTER_NODES[(i + 2) % NODE_COUNT];
          return (
            <line
              key={`chord-${i}`}
              x1={n.x}
              y1={n.y}
              x2={next.x}
              y2={next.y}
              stroke={L.accent}
              strokeWidth={1.2}
              opacity={0.14 * awaken}
            />
          );
        })}

        {/* 12 条向心辐条（前期紧绷深灰，唤醒后转为轻柔导引线） */}
        {OUTER_NODES.map((n, i) => {
          const k = OUT(invLerp(0.55 + i * 0.06, 1.35 + i * 0.06, local));
          const x2 = lerp(CX, n.x, k);
          const y2 = lerp(RING_CY, n.y, k);
          return (
            <line
              key={`spoke-${i}`}
              x1={CX}
              y1={RING_CY}
              x2={x2}
              y2={y2}
              stroke={awaken > 0.5 ? L.line : '#6B7278'}
              strokeWidth={lerp(2.2, 1.3, awaken)}
              opacity={lerp(0.55, 0.34, awaken) * spokesIn}
            />
          );
        })}

        {/* 12 枚外围参与节点（无拥挤文字，色彩从灰哑渐亮为深青/香槟金） */}
        {OUTER_NODES.map((n, i) => {
          const k = OUT(invLerp(0.95 + i * 0.05, 1.65 + i * 0.05, local));
          const lit = OUT(
            invLerp(T_THESIS - T_S04 - 0.15 + i * 0.06, T_THESIS - T_S04 + 0.55 + i * 0.06, local)
          );
          const r = lerp(11, 17, lit) * k;
          return (
            <g key={`node-${i}`} opacity={k}>
              <circle
                cx={n.x}
                cy={n.y}
                r={r + 10 * lit}
                fill={n.accent}
                opacity={0.16 * lit}
              />
              <circle
                cx={n.x}
                cy={n.y}
                r={r}
                fill={lit > 0.25 ? n.accent : '#A7A399'}
                stroke={L.bg}
                strokeWidth={3}
              />
            </g>
          );
        })}

        {/* 中央单核「调度」圆徽（y = 554..686，距外圈与底字均有超大净空） */}
        <g opacity={hubIn}>
          <circle
            cx={CX}
            cy={RING_CY}
            r={lerp(76, 66, awaken)}
            fill={L.ink}
          />
          <circle
            cx={CX}
            cy={RING_CY}
            r={lerp(90, 82, awaken)}
            fill="none"
            stroke={awaken > 0.5 ? L.accent : L.ink}
            strokeWidth={1.5}
            opacity={0.32}
          />
          <text
            x={CX}
            y={RING_CY + 11}
            textAnchor="middle"
            fill={L.bg}
            fontFamily={fonts.cnSub}
            fontSize={32}
            letterSpacing={6}
          >
            调度
          </text>
        </g>
      </svg>

      {/* 下方开阔留白区（y = 1040..1180，距圆环底 y=870 有 170px 净空，距字幕 y=1472 有 290px 净空） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 1046,
          height: 120,
          zIndex: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          ...reveal(thesisIn, 18),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSerif,
            fontSize: 64,
            lineHeight: 1.2,
            letterSpacing: '0.12em',
            paddingLeft: '0.12em',
            color: L.ink,
            whiteSpace: 'nowrap',
          }}
        >
          让更多人一起来解
        </span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root Composition                                                    */
/* ------------------------------------------------------------------ */

export const Act01SceneV9: React.FC<Act01SceneV9Props> = ({
  t,
  fonts,
  media,
  captions = V9_ACT1_CAPTIONS,
  captionT,
}) => {
  const time = clampRange(t, 0, ACT_END);
  const cTime = captionT ?? time;

  const showNoon = time < T_S02 + XFADE;
  const showDusk = time >= T_S02 && time < T_HOME + XFADE;
  const showHome = time >= T_HOME && time < T_C1 + XFADE;
  const showC1 = time >= T_C1 && time < T_S03 + XFADE;
  const showDisp = time >= T_S03 && time < T_S04 + WIPE_DUR;
  const showOpen = time >= T_S04;

  const kDusk = smoothstep(invLerp(T_S02, T_S02 + XFADE, time));
  const kHome = smoothstep(invLerp(T_HOME, T_HOME + XFADE, time));
  const kC1 = smoothstep(invLerp(T_C1, T_C1 + XFADE, time));
  const kDisp = smoothstep(invLerp(T_S03, T_S03 + XFADE, time));
  const wipeP = invLerp(T_S04, T_S04 + WIPE_DUR, time);

  const captionMode: WorldMode = time >= T_S04 + WIPE_DUR * 0.45 ? 'light' : 'dark';

  return (
    <div style={{ ...FULL, background: D.bg }} data-act="act01-v9">
      {showNoon && (
        <div style={{ ...FULL, zIndex: 1 }}>
          <NoonPriceShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showDusk && (
        <div style={{ ...FULL, zIndex: 2, opacity: kDusk }}>
          <DuskClockShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showHome && (
        <div style={{ ...FULL, zIndex: 3, opacity: kHome }}>
          <HomeDuskShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showC1 && (
        <div style={{ ...FULL, zIndex: 4, opacity: kC1 }}>
          <Terra3DShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showDisp && (
        <div style={{ ...FULL, zIndex: 5, opacity: kDisp }}>
          <DispatchBalanceShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showOpen && (
        <div
          style={{
            ...FULL,
            zIndex: 6,
            clipPath: wipeP < 1 ? polarityWipeClip(wipeP) : undefined,
          }}
        >
          <OpenQuestionShot t={time} fonts={fonts} />
        </div>
      )}

      <CaptionStrip t={cTime} cues={captions} mode={captionMode} fonts={fonts} />
    </div>
  );
};

export default Act01SceneV9;

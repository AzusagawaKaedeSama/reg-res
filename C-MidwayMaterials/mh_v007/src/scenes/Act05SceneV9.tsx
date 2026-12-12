// Act 5 V9 — 调节责任制重算两机组（100 → 56）→ 全新光伏几何大景 × 单峰缺口 → 三路比选 → 三类市场角色全景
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
  curvePath,
  areaPath,
} from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V9_ACT5_CAPTIONS, V9_ACT5_S, V9_REEL } from '../lib/timeline_full_v9';
import { CaptionStrip, PaperGrainOverlay } from '../components/EditorialComponents';

export interface Act05SceneV9Props {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V9_ACT5_S;
const T_S02 = S.s02.start; // 4.743  2 号机的调节偏差，由它自己花钱向 1 号机购买调量补齐
const T_S03 = S.s03.start; // 12.909 2 号机从多赚 20 变成微亏……用户多付的电费从 100 降到了 56
const T_S04 = S.s04.start; // 21.759 放到光伏身上
const T_S05 = S.s05.start; // 25.807 光伏白天是中午冲顶、日落归零的单峰
const T_S06 = S.s06.start; // 41.761 责任明确以后，光伏电站可以自由比较
const T_S07 = S.s07.start; // 53.148 各方角色也随之清晰
const ACT_END = V9_REEL.act5Dur + 1.1;

const XFADE = 0.44;
const WIPE_DUR = 0.50;
const MEDIA_MAX = 5.9;

const CX = 540;
const D = WORLD.dark;
const L = WORLD.light;
const CHAMPAGNE = '#E8C98E';
const TEAL_LIGHT = '#66D0BE';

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
/* Part 1 (0.000 .. 21.759s): 暖纸重算两机组 + 100 → 56 对照账本         */
/* ------------------------------------------------------------------ */

const RecalcPaperShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const headerIn = EDITORIAL(invLerp(0.15, 0.85, t));

  // Sub-beat A (0 .. 12.909s): 双机组直购调量图 → 底部全体用户静默隔离
  const diagramOut = 1 - smoothstep(invLerp(T_S03 - 0.45, T_S03 + 0.05, t));
  const unitsIn = EDITORIAL(invLerp(0.45, 1.35, t));
  const arcP = INOUT(invLerp(T_S02 + 0.35, T_S02 + 2.35, t));
  const tagIn = OUT(invLerp(T_S02 + 1.1, T_S02 + 1.85, t));
  const isoIn = OUT(invLerp(9.1, 10.1, t));

  // Sub-beat B (12.909 .. 21.759s): 三条宽幅居中结果账本（100 → 56）
  const ledgerIn = smoothstep(invLerp(T_S03 - 0.05, T_S03 + 0.45, t));
  const row1In = EDITORIAL(invLerp(T_S03 + 0.1, T_S03 + 0.85, t));
  const row2In = EDITORIAL(invLerp(15.55, 16.35, t));
  const row3In = EDITORIAL(invLerp(18.35, 19.05, t));
  const rollP = INOUT(invLerp(18.65, 19.65, t));
  const userNum = Math.round(lerp(100, 56, rollP));
  const pctIn = OUT(invLerp(19.35, 19.85, t));

  const ARC_LEN = 620;

  return (
    <div style={{ ...FULL, background: L.bg }}>
      <PaperGrainOverlay mode="light" />

      {/* 顶部极简章标 */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 186,
          zIndex: 3,
          textAlign: 'center',
          ...reveal(headerIn, 12),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 28,
            letterSpacing: '0.26em',
            paddingLeft: '0.26em',
            color: L.accent,
          }}
        >
          调节责任制 · 重算
        </span>
      </div>

      {/* Sub-beat A: 2号机 → 1号机 直接购买调量，全体用户安静隔离 */}
      {diagramOut > 0.001 && (
        <div style={{ ...FULL, zIndex: 2, opacity: diagramOut }}>
          <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
            {/* 弧顶微标（y = 355，距弧顶 y = 415 留 60px 净空） */}
            <text
              x={CX}
              y={355}
              textAnchor="middle"
              fill={L.accent}
              fontFamily={fonts.cnHeavy}
              fontSize={40}
              letterSpacing={8}
              opacity={tagIn}
            >
              购买调量
            </text>

            {/* 2号机(790) → 1号机(290) 结算弧线 */}
            <path
              d="M 790 555 C 745 390, 335 390, 290 555"
              fill="none"
              stroke={L.accent}
              strokeWidth={5}
              strokeLinecap="round"
              strokeDasharray={ARC_LEN}
              strokeDashoffset={(1 - arcP) * ARC_LEN}
            />
            {/* 箭头落点（左端 1 号机上方） */}
            <path
              d="M 274 532 L 290 558 L 312 537"
              fill="none"
              stroke={L.accent}
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={smoothstep(invLerp(0.82, 1.0, arcP))}
            />

            {/* 1 号机徽块（左，暖铜金） */}
            <g opacity={unitsIn} transform={`translate(0 ${lerp(18, 0, unitsIn).toFixed(1)})`}>
              <rect
                x={140}
                y={585}
                width={300}
                height={160}
                rx={22}
                fill={L.surface1}
                stroke={L.gold}
                strokeWidth={2.5}
              />
              <text
                x={290}
                y={658}
                textAnchor="middle"
                fill={L.ink}
                fontFamily={fonts.cnHeavy}
                fontSize={44}
                letterSpacing={4}
              >
                1 号机
              </text>
              <text
                x={290}
                y={706}
                textAnchor="middle"
                fill={L.gold}
                fontFamily={fonts.cnSub}
                fontSize={24}
                letterSpacing={3}
              >
                出售调量
              </text>
            </g>

            {/* 2 号机徽块（右，静蓝灰） */}
            <g opacity={unitsIn} transform={`translate(0 ${lerp(18, 0, unitsIn).toFixed(1)})`}>
              <rect
                x={640}
                y={585}
                width={300}
                height={160}
                rx={22}
                fill={L.surface1}
                stroke={L.slateBlue}
                strokeWidth={2.5}
              />
              <text
                x={790}
                y={658}
                textAnchor="middle"
                fill={L.ink}
                fontFamily={fonts.cnHeavy}
                fontSize={44}
                letterSpacing={4}
              >
                2 号机
              </text>
              <text
                x={790}
                y={706}
                textAnchor="middle"
                fill={L.slateBlue}
                fontFamily={fonts.cnSub}
                fontSize={24}
                letterSpacing={3}
              >
                承担偏差
              </text>
            </g>

            {/* 建筑级水平隔离线 + 底部静默全体用户 */}
            <g opacity={isoIn}>
              <line
                x1={lerp(CX, 140, isoIn)}
                y1={930}
                x2={lerp(CX, 940, isoIn)}
                y2={930}
                stroke={L.accent}
                strokeWidth={2.5}
              />
              <text
                x={CX}
                y={1016}
                textAnchor="middle"
                fill={L.ink2}
                fontFamily={fonts.cnSub}
                fontSize={34}
                letterSpacing={10}
              >
                全体用户 · 不再兜底
              </text>
            </g>
          </svg>
        </div>
      )}

      {/* Sub-beat B: 三条宽幅居中结果账本（y = 310..1070，彻底零叠压） */}
      {ledgerIn > 0.001 && (
        <div
          style={{
            position: 'absolute',
            left: 100,
            width: 880,
            top: 300,
            zIndex: 3,
            opacity: ledgerIn,
            display: 'flex',
            flexDirection: 'column',
            gap: 36,
          }}
        >
          {/* Row 1: 2 号机 */}
          <div
            style={{
              height: 168,
              borderRadius: 22,
              background: L.surface1,
              border: `1.5px solid ${L.line}`,
              padding: '0 44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              ...reveal(row1In, 16),
            }}
          >
            <span
              style={{
                fontFamily: fonts.cnHeavy,
                fontSize: 40,
                color: L.ink,
                letterSpacing: '0.06em',
              }}
            >
              2 号机
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 26 }}>
              <span
                style={{
                  fontFamily: fonts.dinBold,
                  fontSize: 42,
                  color: L.ink3,
                  textDecoration: 'line-through',
                  opacity: 0.65,
                  ...STEADY_NUM_STYLE,
                }}
              >
                +20
              </span>
              <span style={{ fontSize: 30, color: L.ink3 }}>→</span>
              <span
                style={{
                  fontFamily: fonts.cnHeavy,
                  fontSize: 44,
                  color: L.alert,
                  letterSpacing: '0.08em',
                }}
              >
                微亏
              </span>
            </div>
          </div>

          {/* Row 2: 1 号机 */}
          <div
            style={{
              height: 168,
              borderRadius: 22,
              background: L.surface1,
              border: `1.5px solid ${L.line}`,
              padding: '0 44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              ...reveal(row2In, 16),
            }}
          >
            <span
              style={{
                fontFamily: fonts.cnHeavy,
                fontSize: 40,
                color: L.ink,
                letterSpacing: '0.06em',
              }}
            >
              1 号机
            </span>
            <span
              style={{
                fontFamily: fonts.cnHeavy,
                fontSize: 42,
                color: L.accent,
                letterSpacing: '0.08em',
              }}
            >
              正当增收
            </span>
          </div>

          {/* Row 3: Hero 全体用户多付 100 → 56 */}
          <div
            style={{
              height: 310,
              borderRadius: 26,
              background: '#FFFFFF',
              border: `2.5px solid ${L.accent}`,
              boxShadow: '0 22px 54px rgba(31,109,103,0.12)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              ...reveal(row3In, 20),
            }}
          >
            <span
              style={{
                fontFamily: fonts.cnSub,
                fontSize: 30,
                letterSpacing: '0.18em',
                color: L.ink2,
              }}
            >
              全体用户多付电费
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 28 }}>
              <span
                style={{
                  fontFamily: fonts.dinBold,
                  fontSize: 54,
                  color: L.ink3,
                  textDecoration: 'line-through',
                  opacity: 0.52,
                  ...STEADY_NUM_STYLE,
                }}
              >
                100
              </span>
              <span style={{ fontSize: 40, color: L.accent }}>→</span>
              <span
                style={{
                  fontFamily: fonts.dinBlack,
                  fontSize: 136,
                  lineHeight: 0.95,
                  color: L.accent,
                  ...STEADY_NUM_STYLE,
                }}
              >
                {userNum}
              </span>
              <span
                style={{
                  fontFamily: fonts.dinBold,
                  fontSize: 34,
                  color: L.accent,
                  opacity: pctIn,
                  transform: `translateY(${lerp(8, 0, pctIn).toFixed(1)}px)`,
                  ...STEADY_NUM_STYLE,
                }}
              >
                −44%
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Part 2 (21.759 .. 41.761s): 全新光伏大景 × 单峰缺口叠加曲线            */
/* ------------------------------------------------------------------ */

function pvCurve(u: number): number {
  const d = (u - 0.5) / 0.165;
  return Math.exp(-d * d) * 0.92;
}

function gridStdCurve(u: number): number {
  const base = 0.34;
  const noonDip = -0.05 * Math.exp(-Math.pow((u - 0.5) / 0.14, 2));
  const morn = 0.24 * Math.exp(-Math.pow((u - 0.36) / 0.13, 2));
  const eve = 0.52 * Math.exp(-Math.pow((u - 0.77) / 0.11, 2));
  return clamp01(base + noonDip + morn + eve);
}

function deficitGapPath(x0: number, x1: number, baseY: number, height: number, progress: number): string {
  const N = 64;
  const uStart = 0.62;
  const uEnd = lerp(uStart, 0.94, clamp01(progress));
  if (uEnd <= uStart + 0.005) return '';
  const topPts: string[] = [];
  const botPts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const u = lerp(uStart, uEnd, i / N);
    const x = lerp(x0, x1, u);
    const gY = baseY - gridStdCurve(u) * height;
    const pY = baseY - pvCurve(u) * height;
    topPts.push(`${x.toFixed(1)},${Math.min(gY, pY).toFixed(1)}`);
    botPts.unshift(`${x.toFixed(1)},${pY.toFixed(1)}`);
  }
  return `M ${topPts.join(' L ')} L ${botPts.join(' L ')} Z`;
}

const PvGapShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_S04);
  const asset = media.h3PvGeometric ?? media.s01aNoon;
  const push = 1.0 + 0.05 * invLerp(0, T_S06 - T_S04, local);
  const hold = clampRange(local * 0.29, 0, MEDIA_MAX);

  const tagIn = EDITORIAL(invLerp(0.2, 0.9, local));
  const scrimP = smoothstep(invLerp(T_S05 - T_S04 - 0.3, T_S05 - T_S04 + 0.8, local));
  const pvDraw = OUT(invLerp(T_S05 - T_S04 + 0.1, T_S05 - T_S04 + 2.4, local));
  const stdDraw = OUT(invLerp(31.2 - T_S04, 33.4 - T_S04, local));
  const gapFill = smoothstep(invLerp(32.8 - T_S04, 34.8 - T_S04, local));

  const X0 = 110;
  const X1 = 970;
  const BASE_Y = 1120;
  const PLOT_H = 540; // 最高点约 y = 620，距顶部图例 y = 320 有 300px 净空！

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={asset} holdAt={hold} style={VIDEO_COVER} />
      </div>
      <div
        style={{
          ...FULL,
          background: `rgba(8, 11, 16, ${lerp(0.24, 0.68, scrimP).toFixed(3)})`,
        }}
      />

      {/* 顶部微标（y = 195） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 196,
          textAlign: 'center',
          ...reveal(tagIn, 12),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 30,
            letterSpacing: '0.28em',
            paddingLeft: '0.28em',
            color: CHAMPAGNE,
            textShadow: '0 2px 16px rgba(0,0,0,0.7)',
          }}
        >
          光伏电站
        </span>
      </div>

      {/* 图表上方洁净图例行（y = 315，绝不压曲线！） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 312,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 54,
          opacity: scrimP,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 14, height: 14, borderRadius: 99, background: D.gold }} />
          <span style={{ fontFamily: fonts.cnSub, fontSize: 27, color: '#F5EFE4', letterSpacing: '0.1em' }}>
            光伏单峰
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, opacity: stdDraw }}>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 99,
              background: TEAL_LIGHT,
            }}
          />
          <span style={{ fontFamily: fonts.cnSub, fontSize: 27, color: TEAL_LIGHT, letterSpacing: '0.1em' }}>
            傍晚缺口 · 需调量
          </span>
        </div>
      </div>

      {/* 极简双曲线 SVG（y = 560..1180） */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`} opacity={scrimP}>
        <line x1={X0} y1={BASE_Y} x2={X1} y2={BASE_Y} stroke="rgba(241,239,232,0.3)" strokeWidth={2} />

        {/* 傍晚缺口青色斜影 */}
        {gapFill > 0.01 && (
          <path
            d={deficitGapPath(X0, X1, BASE_Y, PLOT_H, gapFill)}
            fill="rgba(102, 208, 190, 0.42)"
            stroke="rgba(102, 208, 190, 0.72)"
            strokeWidth={2}
          />
        )}

        {/* 光伏午间单峰 */}
        <path
          d={areaPath(pvCurve, X0, X1, BASE_Y, PLOT_H, pvDraw, 128)}
          fill="rgba(240, 180, 90, 0.18)"
        />
        <path
          d={curvePath(pvCurve, X0, X1, BASE_Y, PLOT_H, pvDraw, 128)}
          fill="none"
          stroke={D.gold}
          strokeWidth={5.5}
          strokeLinecap="round"
        />

        {/* 全网标准曲线（白虚线） */}
        {stdDraw > 0.01 && (
          <path
            d={curvePath(gridStdCurve, X0, X1, BASE_Y, PLOT_H, stdDraw, 128)}
            fill="none"
            stroke="#F4F0E8"
            strokeWidth={4}
            strokeDasharray="12 10"
            strokeLinecap="round"
          />
        )}

        {/* 极简三时间刻度 */}
        {[
          { u: 0.2, lbl: '06:00' },
          { u: 0.5, lbl: '12:00' },
          { u: 0.78, lbl: '18:00' },
        ].map((tk) => (
          <text
            key={tk.lbl}
            x={lerp(X0, X1, tk.u)}
            y={BASE_Y + 46}
            textAnchor="middle"
            fill="rgba(241,239,232,0.72)"
            fontFamily={fonts.dinMed}
            fontSize={24}
            style={STEADY_NUM_STYLE}
          >
            {tk.lbl}
          </text>
        ))}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Part 3 (41.761 .. 53.148s): 暖纸极简 —— 傍晚两小时三路自主比选         */
/* ------------------------------------------------------------------ */

const ROUTES = [
  { num: '01', title: '自建储能', at: 45.0 },
  { num: '02', title: '购买调量', at: 46.6 },
  { num: '03', title: '多能打捆', at: 48.9 },
] as const;

const ThreeRoutesShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S06);
  const headIn = EDITORIAL(invLerp(0.15, 0.85, local));
  const mottoIn = EDITORIAL(invLerp(50.0 - T_S06, 51.1 - T_S06, local));

  return (
    <div style={{ ...FULL, background: L.bg }}>
      <PaperGrainOverlay mode="light" />

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 196,
          zIndex: 3,
          textAlign: 'center',
          ...reveal(headIn, 12),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 30,
            letterSpacing: '0.24em',
            paddingLeft: '0.24em',
            color: L.accent,
          }}
        >
          傍晚两小时 · 自主比选
        </span>
      </div>

      {/* 三张居中大气卡片（y = 336..952，每卡高 176px，间隙 44px） */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          width: 860,
          top: 336,
          zIndex: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 44,
        }}
      >
        {ROUTES.map((item, idx) => {
          const cardIn = EDITORIAL(invLerp(0.55 + idx * 0.22, 1.3 + idx * 0.22, local));
          const active = smoothstep(invLerp(item.at - T_S06 - 0.15, item.at - T_S06 + 0.45, local));
          return (
            <div
              key={item.num}
              style={{
                height: 176,
                borderRadius: 24,
                background: active > 0.5 ? '#FFFFFF' : L.surface1,
                border: `2px solid ${active > 0.5 ? L.accent : L.line}`,
                boxShadow: active > 0.5 ? '0 16px 40px rgba(31,109,103,0.10)' : 'none',
                padding: '0 48px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                ...reveal(cardIn, 18),
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
                <span
                  style={{
                    fontFamily: fonts.dinBlack,
                    fontSize: 42,
                    color: active > 0.5 ? L.accent : L.ink3,
                    ...STEADY_NUM_STYLE,
                  }}
                >
                  {item.num}
                </span>
                <span
                  style={{
                    fontFamily: fonts.cnHeavy,
                    fontSize: 46,
                    letterSpacing: '0.1em',
                    color: L.ink,
                  }}
                >
                  {item.title}
                </span>
              </div>

              {/* 右侧极简几何图标 */}
              <svg width={72} height={72} viewBox="0 0 72 72">
                {idx === 0 && (
                  <g stroke={active > 0.5 ? L.accent : L.ink3} strokeWidth={3} fill="none">
                    <rect x={14} y={18} width={44} height={36} rx={6} />
                    <line x1={26} y1={12} x2={46} y2={12} strokeLinecap="round" />
                    <rect
                      x={22}
                      y={27}
                      width={28 * active}
                      height={18}
                      rx={2}
                      fill={L.accent}
                      stroke="none"
                      opacity={0.75}
                    />
                  </g>
                )}
                {idx === 1 && (
                  <g stroke={active > 0.5 ? L.accent : L.ink3} strokeWidth={3} fill="none" strokeLinecap="round">
                    <path d="M 10 46 Q 24 14 36 36 T 62 24" />
                    <circle cx={58} cy={26} r={5} fill={active > 0.5 ? L.accent : L.ink3} stroke="none" />
                  </g>
                )}
                {idx === 2 && (
                  <g stroke={active > 0.5 ? L.accent : L.ink3} strokeWidth={3} fill="none">
                    <circle cx={27} cy={36} r={16} />
                    <circle cx={45} cy={36} r={16} />
                  </g>
                )}
              </svg>
            </div>
          );
        })}
      </div>

      {/* 底部宽阔留白区（y = 1070..1180）宋楷金句 */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 1072,
          zIndex: 3,
          textAlign: 'center',
          ...reveal(mottoIn, 16),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSerif,
            fontSize: 58,
            letterSpacing: '0.14em',
            paddingLeft: '0.14em',
            color: L.accent,
          }}
        >
          哪条便宜走哪条
        </span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Part 4 (53.148 .. 72.581s): 深曜石三层居中角色矩阵（零窄列拥挤）       */
/* ------------------------------------------------------------------ */

const ThreeRolesShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S07);
  const headIn = EDITORIAL(invLerp(0.15, 0.85, local));

  const r1In = EDITORIAL(invLerp(0.35, 1.25, local));
  const r2In = EDITORIAL(invLerp(59.65 - T_S07, 60.65 - T_S07, local));
  const r3In = EDITORIAL(invLerp(63.6 - T_S07, 64.7 - T_S07, local));

  const tiers = [
    {
      inP: r1In,
      role: '用电主体',
      sub: '支付方',
      accent: CHAMPAGNE,
      badges: ['购买 · 电力互替品'],
    },
    {
      inP: r2In,
      role: '供电主体',
      sub: '常规与新能源',
      accent: D.cyan,
      badges: ['交付 · 替量', '余力出售 · 调量'],
    },
    {
      inP: r3In,
      role: '调节主体',
      sub: '储能 · 负荷 · 聚合商',
      accent: TEAL_LIGHT,
      badges: ['净发电量 = 0', '专产 · 调量'],
    },
  ];

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <PaperGrainOverlay mode="dark" />

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 186,
          zIndex: 3,
          textAlign: 'center',
          ...reveal(headIn, 12),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 30,
            letterSpacing: '0.28em',
            paddingLeft: '0.28em',
            color: CHAMPAGNE,
          }}
        >
          三类市场角色
        </span>
      </div>

      {/* 三层宽幅磨砂玻璃架构卡（y = 290..1210，层高 254px，层距 74px） */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          width: 900,
          top: 290,
          zIndex: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 74,
        }}
      >
        {tiers.map((tier) => (
          <div
            key={tier.role}
            style={{
              height: 254,
              borderRadius: 26,
              background: 'rgba(20, 25, 33, 0.88)',
              border: `1.5px solid rgba(255,255,255,0.12)`,
              borderLeft: `6px solid ${tier.accent}`,
              padding: '0 44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 20px 50px rgba(0,0,0,0.34)',
              ...reveal(tier.inP, 20),
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <span
                style={{
                  fontFamily: fonts.cnSub,
                  fontSize: 44,
                  letterSpacing: '0.08em',
                  color: '#F4F1EA',
                }}
              >
                {tier.role}
              </span>
              <span
                style={{
                  fontFamily: fonts.cnReg,
                  fontSize: 26,
                  letterSpacing: '0.08em',
                  color: D.ink2,
                }}
              >
                {tier.sub}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16 }}>
              {tier.badges.map((b) => (
                <div
                  key={b}
                  style={{
                    padding: '12px 26px',
                    borderRadius: 99,
                    background: 'rgba(255,255,255,0.06)',
                    border: `1.5px solid ${tier.accent}`,
                    fontFamily: fonts.cnSub,
                    fontSize: 28,
                    letterSpacing: '0.08em',
                    color: tier.accent,
                    ...STEADY_NUM_STYLE,
                  }}
                >
                  {b}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root Composition                                                    */
/* ------------------------------------------------------------------ */

export const Act05SceneV9: React.FC<Act05SceneV9Props> = ({
  t,
  fonts,
  media,
  captions = V9_ACT5_CAPTIONS,
  captionT,
}) => {
  const time = clampRange(t, 0, ACT_END);
  const cTime = captionT ?? time;

  const showP1 = time < T_S04 + WIPE_DUR;
  const showP2 = time >= T_S04 && time < T_S06 + XFADE;
  const showP3 = time >= T_S06 && time < T_S07 + WIPE_DUR;
  const showP4 = time >= T_S07;

  const wipe2 = invLerp(T_S04, T_S04 + WIPE_DUR, time);
  const fade3 = smoothstep(invLerp(T_S06, T_S06 + XFADE, time));
  const wipe4 = invLerp(T_S07, T_S07 + WIPE_DUR, time);

  const captionMode: WorldMode =
    time < T_S04 + WIPE_DUR * 0.45
      ? 'light'
      : time < T_S06 + XFADE * 0.5
        ? 'dark'
        : time < T_S07 + WIPE_DUR * 0.45
          ? 'light'
          : 'dark';

  return (
    <div style={{ ...FULL, background: L.bg }} data-act="act05-v9">
      {showP1 && (
        <div style={{ ...FULL, zIndex: 1 }}>
          <RecalcPaperShot t={time} fonts={fonts} />
        </div>
      )}

      {showP2 && (
        <div
          style={{
            ...FULL,
            zIndex: 2,
            clipPath: wipe2 < 1 ? polarityWipeClip(wipe2) : undefined,
          }}
        >
          <PvGapShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showP3 && (
        <div style={{ ...FULL, zIndex: 3, opacity: fade3 }}>
          <ThreeRoutesShot t={time} fonts={fonts} />
        </div>
      )}

      {showP4 && (
        <div
          style={{
            ...FULL,
            zIndex: 4,
            clipPath: wipe4 < 1 ? polarityWipeClip(wipe4) : undefined,
          }}
        >
          <ThreeRolesShot t={time} fonts={fonts} />
        </div>
      )}

      <CaptionStrip t={cTime} cues={captions} mode={captionMode} fonts={fonts} />
    </div>
  );
};

export default Act05SceneV9;

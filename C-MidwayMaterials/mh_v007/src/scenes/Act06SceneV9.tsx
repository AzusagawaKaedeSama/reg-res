// Act 6 V9 — 火电按贡献爬坡 → 独立储能三段稳预期 → 水电/工厂现实约束 → 暖纸黑盒自决 → 聚合商错峰 → 以时间换空间 → N-1 底线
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
import { V9_ACT6_CAPTIONS, V9_ACT6_S, V9_REEL } from '../lib/timeline_full_v9';
import { CaptionStrip, PaperGrainOverlay } from '../components/EditorialComponents';

export interface Act06SceneV9Props {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V9_ACT6_S;
const T_S02 = S.s02.start; // 3.237  火电厂：按贡献算账，爬坡带来新收入
const T_S03 = S.s03.start; // 13.728 独立储能：两充两放 → 赌行情 → 调节服务更稳定
const T_S04 = S.s04.start; // 30.211 再看水电和工厂
const T_FACT = 36.2;       // 工厂排产跟着客户订单变动
const T_S05 = S.s05.start; // 44.284 这些千差万别的约束很难塞进统一的调度模型
const T_S06 = S.s06.start; // 48.175 而调节责任制换了思路：只考核对外交付曲线，内部自决
const T_S07 = S.s07.start; // 56.250 聚合商和虚拟电厂上门摸清曲线
const T_S08 = S.s08.start; // 68.302 遇到输电线路高峰阻塞，以时间换空间，多周期衔接
const T_S09 = S.s09.start; // 78.563 执行之前，调度照旧守住 N-1 安全校核的底线
const ACT_END = V9_REEL.act6Dur + 1.1;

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

const TOP_BOTTOM_SCRIM =
  'linear-gradient(180deg, rgba(7,10,14,0.72) 0%, rgba(7,10,14,0.22) 28%, rgba(7,10,14,0.02) 52%), ' +
  'linear-gradient(0deg, rgba(7,10,14,0.84) 0%, rgba(7,10,14,0.34) 22%, rgba(7,10,14,0.0) 44%)';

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
/* Shot 1 (0.000 .. 13.728s): 火电实景 + 按身份→按贡献 + 极简爬坡曲线     */
/* ------------------------------------------------------------------ */

function rampStepCurve(u: number): number {
  return clamp01(0.18 + 0.68 / (1 + Math.exp(-(u - 0.52) * 14)));
}

const ThermalRampShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const push = 1.0 + 0.045 * invLerp(0, T_S03 + WIPE_DUR, t);
  const hold = clampRange(t * 0.42, 0, MEDIA_MAX);

  const headIn = EDITORIAL(invLerp(0.15, 0.85, t));
  const shiftIn = EDITORIAL(invLerp(5.5, 6.4, t));
  const rampDraw = OUT(invLerp(9.35, 11.8, t));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={media.s10Thermal} holdAt={hold} style={VIDEO_COVER} />
      </div>
      <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />

      {/* 顶部章标（y = 186） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 186,
          textAlign: 'center',
          ...reveal(headIn, 12),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 28,
            letterSpacing: '0.28em',
            paddingLeft: '0.28em',
            color: CHAMPAGNE,
            textShadow: '0 2px 14px rgba(0,0,0,0.7)',
          }}
        >
          行业变化 · 火电厂
        </span>
      </div>

      {/* 按身份 → 按贡献（y = 278..355） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 284,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 32,
          ...reveal(shiftIn, 14),
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnReg,
            fontSize: 40,
            color: 'rgba(241,239,232,0.48)',
            textDecoration: 'line-through',
          }}
        >
          按身份
        </span>
        <span style={{ fontSize: 34, color: CHAMPAGNE }}>→</span>
        <span
          style={{
            fontFamily: fonts.cnSub,
            fontSize: 48,
            letterSpacing: '0.1em',
            color: CHAMPAGNE,
            textShadow: '0 4px 20px rgba(0,0,0,0.65)',
          }}
        >
          按贡献
        </span>
      </div>

      {/* 极简爬坡曲线（y = 540..840），严格不遮挡底部画面与字幕 */}
      {rampDraw > 0.01 && (
        <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
          <line x1={180} y1={830} x2={900} y2={830} stroke="rgba(241,239,232,0.28)" strokeWidth={1.8} />
          <path
            d={areaPath(rampStepCurve, 180, 900, 830, 260, rampDraw, 100)}
            fill="rgba(102, 208, 190, 0.16)"
          />
          <path
            d={curvePath(rampStepCurve, 180, 900, 830, 260, rampDraw, 100)}
            fill="none"
            stroke={TEAL_LIGHT}
            strokeWidth={5}
            strokeLinecap="round"
          />
          <text
            x={CX}
            y={505}
            textAnchor="middle"
            fill={TEAL_LIGHT}
            fontFamily={fonts.cnSub}
            fontSize={28}
            letterSpacing={6}
            opacity={OUT(invLerp(9.6, 10.5, t))}
          >
            灵活性爬坡 · 出售调量
          </text>
        </svg>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 2 (13.728 .. 30.211s): 暖纸 —— 独立储能三阶段收益演进             */
/* ------------------------------------------------------------------ */

const StorageEvolutionShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S03);
  const headIn = EDITORIAL(invLerp(0.15, 0.85, local));

  // 三个阶段平滑变形：两充两放(0..4.8s) → 剧烈价差(4.8..12.0s) → 托入调量稳预期(12.0..16.5s)
  const drawA = OUT(invLerp(0.3, 2.2, local));
  const volatileP = smoothstep(invLerp(18.5 - T_S03, 20.6 - T_S03, local));
  const stabP = smoothstep(invLerp(25.7 - T_S03, 27.6 - T_S03, local));

  const waveFn = (u: number): number => {
    const fixedWave =
      0.42 +
      0.24 * Math.tanh(Math.sin(u * Math.PI * 4) * 3.2);
    const spotWave =
      0.44 +
      0.34 * Math.sin(u * Math.PI * 7.2 + 0.4) * Math.cos(u * Math.PI * 3.1) +
      0.14 * Math.sin(u * Math.PI * 15.0);
    const calmWave = lerp(spotWave, 0.66 + 0.08 * Math.sin(u * Math.PI * 4.5), stabP);
    return clamp01(lerp(fixedWave, calmWave, volatileP));
  };

  const baseRibbonFn = (u: number): number => 0.34 + 0.04 * Math.sin(u * Math.PI * 2);

  const stageTitle =
    stabP > 0.45
      ? '调节服务 · 收益预期更稳'
      : volatileP > 0.45
        ? '现货价差 · 波动剧烈'
        : '固定分时 · 两充两放';

  const stageColor =
    stabP > 0.45 ? L.accent : volatileP > 0.45 ? L.alert : L.ink2;

  const X0 = 110;
  const X1 = 970;
  const BASE_Y = 1010;
  const PLOT_H = 540;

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
            letterSpacing: '0.26em',
            paddingLeft: '0.26em',
            color: L.accent,
          }}
        >
          独立储能 · 收益演进
        </span>
      </div>

      <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`}>
        <line x1={X0} y1={BASE_Y} x2={X1} y2={BASE_Y} stroke={L.line} strokeWidth={2} />

        {/* 第三阶段深青基底带（+ 调量调节服务） */}
        {stabP > 0.01 && (
          <path
            d={areaPath(baseRibbonFn, X0, X1, BASE_Y, PLOT_H, stabP, 120)}
            fill="rgba(31, 109, 103, 0.24)"
          />
        )}

        {/* 主演进曲线 */}
        <path
          d={curvePath(waveFn, X0, X1, BASE_Y, PLOT_H, drawA, 160)}
          fill="none"
          stroke={stageColor}
          strokeWidth={5.5}
          strokeLinecap="round"
        />
      </svg>

      {/* 底部净空阶段状态字（y = 1110，距图表底 y = 1010 有 100px 留白，距字幕 360px 留白） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 1110,
          zIndex: 3,
          textAlign: 'center',
        }}
      >
        <span
          style={{
            fontFamily: fonts.cnHeavy,
            fontSize: 40,
            letterSpacing: '0.12em',
            paddingLeft: '0.12em',
            color: stageColor,
          }}
        >
          {stageTitle}
        </span>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 3 (30.211 .. 48.175s): 水电拱坝 → 工厂产线 → 难塞入统一模型        */
/* ------------------------------------------------------------------ */

const ConstraintsShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const localH = Math.max(0, t - T_S04);
  const localF = Math.max(0, t - T_FACT);
  const localC = Math.max(0, t - T_S05);

  const hydroAsset = media.h3HydroDam ?? media.s13Horizon;
  const kFact = smoothstep(invLerp(T_FACT, T_FACT + XFADE, t));
  const kBox = smoothstep(invLerp(T_S05, T_S05 + 0.55, t));
  const pressP = INOUT(invLerp(0.35, 2.2, localC));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      {/* 3a: 水电拱坝实景 */}
      {t < T_FACT + XFADE && (
        <div style={{ ...FULL }}>
          <div
            style={{
              ...FULL,
              transform: `scale(${(1.0 + 0.045 * invLerp(0, 6.5, localH)).toFixed(4)})`,
              transformOrigin: '50% 50%',
            }}
          >
            <Video asset={hydroAsset} holdAt={clampRange(localH * 0.85, 0, MEDIA_MAX)} style={VIDEO_COVER} />
          </div>
          <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />
          <div
            style={{
              position: 'absolute',
              left: 60,
              width: 960,
              top: 196,
              display: 'flex',
              justifyContent: 'center',
              gap: 44,
              ...reveal(EDITORIAL(invLerp(0.2, 0.9, localH)), 12),
            }}
          >
            {['防洪', '灌溉', '航运'].map((lbl) => (
              <span
                key={lbl}
                style={{
                  fontFamily: fonts.cnSub,
                  fontSize: 32,
                  letterSpacing: '0.2em',
                  color: '#F5F1E8',
                  textShadow: '0 3px 16px rgba(0,0,0,0.75)',
                }}
              >
                {lbl}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 3b: 工业产线实景 */}
      {t >= T_FACT && (
        <div style={{ ...FULL, opacity: kFact }}>
          <div
            style={{
              ...FULL,
              transform: `scale(${(1.0 + 0.045 * invLerp(0, 12.0, localF)).toFixed(4)})`,
              transformOrigin: '50% 50%',
            }}
          >
            <Video asset={media.s11Factory} holdAt={clampRange(localF * 0.48, 0, MEDIA_MAX)} style={VIDEO_COVER} />
          </div>
          <div style={{ ...FULL, background: TOP_BOTTOM_SCRIM }} />
          <div
            style={{
              position: 'absolute',
              left: 60,
              width: 960,
              top: 196,
              display: 'flex',
              justifyContent: 'center',
              gap: 40,
              opacity: 1 - kBox,
              ...reveal(EDITORIAL(invLerp(0.2, 0.9, localF)), 12),
            }}
          >
            {['订单排产', '产线功率', '班次约束'].map((lbl) => (
              <span
                key={lbl}
                style={{
                  fontFamily: fonts.cnSub,
                  fontSize: 30,
                  letterSpacing: '0.14em',
                  color: CHAMPAGNE,
                  textShadow: '0 3px 16px rgba(0,0,0,0.75)',
                }}
              >
                {lbl}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 3c: 4 枚异形约束模块无法挤进中央刚性统一框 */}
      {kBox > 0.01 && (
        <div
          style={{
            ...FULL,
            zIndex: 3,
            background: `rgba(10, 13, 18, ${(0.80 * kBox).toFixed(3)})`,
            opacity: kBox,
          }}
        >
          <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
            {/* 中央小刚性模型框 */}
            <rect
              x={CX - 140}
              y={590}
              width={280}
              height={180}
              rx={16}
              fill="rgba(255,255,255,0.04)"
              stroke="rgba(241,239,232,0.55)"
              strokeWidth={2.5}
              strokeDasharray="8 8"
            />
            <text
              x={CX}
              y={692}
              textAnchor="middle"
              fill="#F3EFE8"
              fontFamily={fonts.cnSub}
              fontSize={30}
              letterSpacing={4}
            >
              统一调度模型
            </text>

            {/* 4 枚形态迥异的外围约束块向中心轻抵后受阻 */}
            {[
              { x: lerp(150, 270, pressP), y: 460, lbl: '水电防洪', col: D.cyan },
              { x: lerp(930, 810, pressP), y: 460, lbl: '储能寿命', col: TEAL_LIGHT },
              { x: lerp(150, 270, pressP), y: 900, lbl: '订单排产', col: CHAMPAGNE },
              { x: lerp(930, 810, pressP), y: 900, lbl: '产线班次', col: '#F29A7E' },
            ].map((item) => (
              <g key={item.lbl}>
                <rect
                  x={item.x - 95}
                  y={item.y - 44}
                  width={190}
                  height={88}
                  rx={16}
                  fill="rgba(20, 26, 34, 0.9)"
                  stroke={item.col}
                  strokeWidth={2}
                />
                <text
                  x={item.x}
                  y={item.y + 10}
                  textAnchor="middle"
                  fill={item.col}
                  fontFamily={fonts.cnSub}
                  fontSize={26}
                  letterSpacing={3}
                >
                  {item.lbl}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 4 (48.175 .. 56.250s): 暖纸 —— 黑盒内部自决 / 对外交付曲线        */
/* ------------------------------------------------------------------ */

function cleanOutCurve(u: number): number {
  return clamp01(0.32 + 0.16 * Math.sin(u * Math.PI * 2 - 0.8) + 0.42 * Math.exp(-Math.pow((u - 0.74) / 0.14, 2)));
}

const BlackBoxPaperShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S06);
  const boxIn = EDITORIAL(invLerp(0.2, 1.0, local));
  const lineIn = OUT(invLerp(1.6, 2.5, local));
  const curveDraw = OUT(invLerp(2.1, 4.2, local));

  return (
    <div style={{ ...FULL, background: L.bg }}>
      <PaperGrainOverlay mode="light" />

      <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`}>
        {/* 上半区：内部排产黑盒（y = 260..630） */}
        <g opacity={boxIn}>
          <rect
            x={130}
            y={260}
            width={820}
            height={360}
            rx={28}
            fill={L.surface1}
            stroke={L.ink3}
            strokeWidth={2}
            strokeDasharray="10 10"
          />
          <text
            x={CX}
            y={345}
            textAnchor="middle"
            fill={L.ink2}
            fontFamily={fonts.cnSub}
            fontSize={32}
            letterSpacing={8}
          >
            内部安排 · 各家自决
          </text>

          {/* 3 枚极简自主运转小几何块 */}
          <rect x={245} y={425} width={130} height={110} rx={16} fill={L.surface2} stroke={L.line} strokeWidth={2} />
          <circle cx={CX} cy={480} r={55} fill={L.surface2} stroke={L.gold} strokeWidth={2} />
          <polygon points="770,425 840,535 700,535" fill={L.surface2} stroke={L.slateBlue} strokeWidth={2} />
        </g>

        {/* 中央接口分割线（y = 708） */}
        <g opacity={lineIn}>
          <line x1={130} y1={708} x2={950} y2={708} stroke={L.accent} strokeWidth={2.5} />
          <path d="M 540 644 V 756 M 526 742 L 540 758 L 554 742" fill="none" stroke={L.accent} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* 下半区：对外交付曲线（y = 830..1190） */}
        <text
          x={CX}
          y={822}
          textAnchor="middle"
          fill={L.accent}
          fontFamily={fonts.cnHeavy}
          fontSize={38}
          letterSpacing={8}
          opacity={lineIn}
        >
          对外交付曲线
        </text>
        <line x1={140} y1={1190} x2={940} y2={1190} stroke={L.line} strokeWidth={2} opacity={lineIn} />
        {curveDraw > 0.01 && (
          <>
            <path
              d={areaPath(cleanOutCurve, 140, 940, 1190, 290, curveDraw, 120)}
              fill="rgba(31, 109, 103, 0.16)"
            />
            <path
              d={curvePath(cleanOutCurve, 140, 940, 1190, 290, curveDraw, 120)}
              fill="none"
              stroke={L.accent}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
          </>
        )}
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 5 (56.250 .. 68.302s): 深曜石 —— 聚合商 / 虚拟电厂柔性错峰        */
/* ------------------------------------------------------------------ */

const VppShiftShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S07);
  const vppIn = EDITORIAL(invLerp(4.6, 5.6, local));
  const tracksIn = EDITORIAL(invLerp(0.3, 1.3, local));
  const shiftP = INOUT(invLerp(7.4, 9.8, local));

  const tracks = [
    { y: 610, lbl: '核心产线', x: 420, w: 260, col: 'rgba(241,239,232,0.28)', border: 'rgba(241,239,232,0.55)', shift: 0 },
    { y: 780, lbl: '弹性工序 A', x: lerp(540, 190, shiftP), w: 220, col: 'rgba(102,208,190,0.24)', border: TEAL_LIGHT, shift: -350 },
    { y: 950, lbl: '弹性设备 B', x: lerp(610, 270, shiftP), w: 200, col: 'rgba(232,201,142,0.24)', border: CHAMPAGNE, shift: -340 },
  ];

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <PaperGrainOverlay mode="dark" />

      <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`}>
        {/* 顶部聚合商 / 虚拟电厂节点 */}
        <g opacity={vppIn}>
          <circle cx={CX} cy={290} r={96} fill="rgba(102,208,190,0.12)" stroke={TEAL_LIGHT} strokeWidth={2.5} />
          <text x={CX} y={284} textAnchor="middle" fill={TEAL_LIGHT} fontFamily={fonts.cnSub} fontSize={30} letterSpacing={4}>
            聚合商
          </text>
          <text x={CX} y={322} textAnchor="middle" fill={CHAMPAGNE} fontFamily={fonts.cnReg} fontSize={24} letterSpacing={3}>
            虚拟电厂
          </text>
          {/* 三条细腻引导光线 */}
          <line x1={CX} y1={386} x2={300} y2={610} stroke={TEAL_LIGHT} strokeWidth={1.4} strokeDasharray="6 8" opacity={0.42} />
          <line x1={CX} y1={386} x2={CX} y2={610} stroke={TEAL_LIGHT} strokeWidth={1.4} strokeDasharray="6 8" opacity={0.42} />
          <line x1={CX} y1={386} x2={780} y2={610} stroke={TEAL_LIGHT} strokeWidth={1.4} strokeDasharray="6 8" opacity={0.42} />
        </g>

        {/* 三条产线甘特错峰轨（y = 610 / 780 / 950） */}
        <g opacity={tracksIn}>
          {tracks.map((tr) => (
            <g key={tr.lbl}>
              <rect x={120} y={tr.y} width={840} height={88} rx={14} fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.10)" strokeWidth={1.5} />
              <rect x={tr.x} y={tr.y + 10} width={tr.w} height={68} rx={10} fill={tr.col} stroke={tr.border} strokeWidth={2.2} />
              <text
                x={tr.x + tr.w / 2}
                y={tr.y + 54}
                textAnchor="middle"
                fill="#F4F1EA"
                fontFamily={fonts.cnSub}
                fontSize={26}
                letterSpacing={3}
              >
                {tr.lbl}
              </text>
            </g>
          ))}
        </g>

        {/* 底部净空微标（y = 1150） */}
        <text
          x={CX}
          y={1152}
          textAnchor="middle"
          fill={CHAMPAGNE}
          fontFamily={fonts.cnSub}
          fontSize={30}
          letterSpacing={10}
          opacity={OUT(invLerp(8.0, 9.2, local))}
        >
          摸清曲线 · 错峰创收
        </text>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 6 (68.302 .. 78.563s): 以时间换空间 × 年度/月度/日前多周期衔接     */
/* ------------------------------------------------------------------ */

const TimeForSpaceShot: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S08);
  const headIn = EDITORIAL(invLerp(0.15, 0.85, local));
  const easeP = INOUT(invLerp(3.2, 5.8, local));

  const y1In = EDITORIAL(invLerp(6.2, 7.1, local));
  const y2In = EDITORIAL(invLerp(7.0, 7.9, local));
  const y3In = EDITORIAL(invLerp(7.8, 8.7, local));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <PaperGrainOverlay mode="dark" />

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
        <span style={{ fontFamily: fonts.cnSub, fontSize: 30, letterSpacing: '0.28em', color: TEAL_LIGHT }}>
          以时间换空间
        </span>
      </div>

      <svg style={{ ...SVG_FULL, zIndex: 2 }} viewBox={`0 0 ${W} ${H}`}>
        {/* 水平输电走廊（红拥堵 → 青色错峰分流） */}
        <line x1={120} y1={480} x2={960} y2={480} stroke="rgba(255,255,255,0.18)" strokeWidth={8} strokeLinecap="round" />
        {/* 高峰阻塞红点渐退 */}
        <circle cx={CX} cy={480} r={lerp(56, 22, easeP)} fill={D.accent} opacity={lerp(0.65, 0.14, easeP)} />
        <circle cx={CX} cy={480} r={lerp(26, 12, easeP)} fill={easeP > 0.5 ? TEAL_LIGHT : D.accent} />

        {/* 左右跨时段错峰滑移包 */}
        <circle cx={lerp(CX - 34, 240, easeP)} cy={480} r={18} fill={TEAL_LIGHT} opacity={0.9} />
        <circle cx={lerp(CX + 34, 840, easeP)} cy={480} r={18} fill={CHAMPAGNE} opacity={0.9} />

        <text x={CX} y={596} textAnchor="middle" fill={easeP > 0.5 ? TEAL_LIGHT : '#F29A7E'} fontFamily={fonts.cnSub} fontSize={28} letterSpacing={6}>
          {easeP > 0.5 ? '调量引导 · 跨时段错峰' : '输电通道 · 高峰阻塞'}
        </text>
      </svg>

      {/* 下部三阶缩进多周期衔接条（y = 770..1110，彻底零叠压） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 770,
          zIndex: 3,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 34,
        }}
      >
        {[
          { lbl: '年度周期', w: 840, col: 'rgba(232,201,142,0.55)', inP: y1In },
          { lbl: '月度周期', w: 620, col: 'rgba(102,208,190,0.72)', inP: y2In },
          { lbl: '日前周期', w: 400, col: TEAL_LIGHT, inP: y3In },
        ].map((bar) => (
          <div
            key={bar.lbl}
            style={{
              width: bar.w,
              height: 82,
              borderRadius: 16,
              background: 'rgba(20, 26, 34, 0.88)',
              border: `2px solid ${bar.col}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              ...reveal(bar.inP, 16),
            }}
          >
            <span style={{ fontFamily: fonts.cnSub, fontSize: 30, letterSpacing: '0.2em', color: '#F5F2EB' }}>
              {bar.lbl}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Shot 7 (78.563 .. 82.434s): 全新调度厅 + 克制 N − 1 安全校核地平线     */
/* ------------------------------------------------------------------ */

const NMinusOneShot: React.FC<{ t: number; fonts: FontPack; media: MediaPack }> = ({
  t,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_S09);
  const asset = media.h3DispatchClean ?? media.s02Dispatch;
  const push = 1.0 + 0.04 * invLerp(0, 5.0, local);
  const hold = clampRange(local * 0.9, 0, MEDIA_MAX);

  const lineDraw = OUT(invLerp(0.15, 1.35, local));
  const textIn = EDITORIAL(invLerp(0.25, 1.15, local));

  return (
    <div style={{ ...FULL, background: D.bg }}>
      <div style={{ ...FULL, transform: `scale(${push.toFixed(4)})`, transformOrigin: '50% 50%' }}>
        <Video asset={asset} holdAt={hold} style={VIDEO_COVER} />
      </div>
      <div
        style={{
          ...FULL,
          background:
            'radial-gradient(ellipse at 50% 45%, rgba(8,11,16,0.48) 0%, rgba(8,10,14,0.82) 100%)',
        }}
      />

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <line
          x1={lerp(CX, 140, lineDraw)}
          y1={700}
          x2={lerp(CX, 940, lineDraw)}
          y2={700}
          stroke={CHAMPAGNE}
          strokeWidth={2.5}
        />
        <text
          x={CX}
          y={652}
          textAnchor="middle"
          fill={CHAMPAGNE}
          fontFamily={fonts.dinBlack}
          fontSize={106}
          letterSpacing={8}
          opacity={textIn}
          style={STEADY_NUM_STYLE}
        >
          N − 1
        </text>
        <text
          x={CX}
          y={776}
          textAnchor="middle"
          fill="#F4F1EA"
          fontFamily={fonts.cnSub}
          fontSize={34}
          letterSpacing={12}
          opacity={textIn}
        >
          安全校核底线
        </text>
      </svg>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Root Composition                                                    */
/* ------------------------------------------------------------------ */

export const Act06SceneV9: React.FC<Act06SceneV9Props> = ({
  t,
  fonts,
  media,
  captions = V9_ACT6_CAPTIONS,
  captionT,
}) => {
  const time = clampRange(t, 0, ACT_END);
  const cTime = captionT ?? time;

  const showThermal = time < T_S03 + WIPE_DUR;
  const showStorage = time >= T_S03 && time < T_S04 + WIPE_DUR;
  const showConstraints = time >= T_S04 && time < T_S06 + WIPE_DUR;
  const showBlackBox = time >= T_S06 && time < T_S07 + XFADE;
  const showVpp = time >= T_S07 && time < T_S08 + XFADE;
  const showCongest = time >= T_S08 && time < T_S09 + XFADE;
  const showN1 = time >= T_S09;

  const wipeStor = invLerp(T_S03, T_S03 + WIPE_DUR, time);
  const wipeConst = invLerp(T_S04, T_S04 + WIPE_DUR, time);
  const wipeBBox = invLerp(T_S06, T_S06 + WIPE_DUR, time);
  const fadeVpp = smoothstep(invLerp(T_S07, T_S07 + XFADE, time));
  const fadeCong = smoothstep(invLerp(T_S08, T_S08 + XFADE, time));
  const fadeN1 = smoothstep(invLerp(T_S09, T_S09 + XFADE, time));

  const captionMode: WorldMode =
    time < T_S03 + WIPE_DUR * 0.45
      ? 'dark'
      : time < T_S04 + WIPE_DUR * 0.45
        ? 'light'
        : time < T_S06 + WIPE_DUR * 0.45
          ? 'dark'
          : time < T_S07 + XFADE * 0.5
            ? 'light'
            : 'dark';

  return (
    <div style={{ ...FULL, background: D.bg }} data-act="act06-v9">
      {showThermal && (
        <div style={{ ...FULL, zIndex: 1 }}>
          <ThermalRampShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showStorage && (
        <div
          style={{
            ...FULL,
            zIndex: 2,
            clipPath: wipeStor < 1 ? polarityWipeClip(wipeStor) : undefined,
          }}
        >
          <StorageEvolutionShot t={time} fonts={fonts} />
        </div>
      )}

      {showConstraints && (
        <div
          style={{
            ...FULL,
            zIndex: 3,
            clipPath: wipeConst < 1 ? polarityWipeClip(wipeConst) : undefined,
          }}
        >
          <ConstraintsShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      {showBlackBox && (
        <div
          style={{
            ...FULL,
            zIndex: 4,
            clipPath: wipeBBox < 1 ? polarityWipeClip(wipeBBox) : undefined,
          }}
        >
          <BlackBoxPaperShot t={time} fonts={fonts} />
        </div>
      )}

      {showVpp && (
        <div style={{ ...FULL, zIndex: 5, opacity: fadeVpp }}>
          <VppShiftShot t={time} fonts={fonts} />
        </div>
      )}

      {showCongest && (
        <div style={{ ...FULL, zIndex: 6, opacity: fadeCong }}>
          <TimeForSpaceShot t={time} fonts={fonts} />
        </div>
      )}

      {showN1 && (
        <div style={{ ...FULL, zIndex: 7, opacity: fadeN1 }}>
          <NMinusOneShot t={time} fonts={fonts} media={media} />
        </div>
      )}

      <CaptionStrip t={cTime} cues={captions} mode={captionMode} fonts={fonts} />
    </div>
  );
};

export default Act06SceneV9;

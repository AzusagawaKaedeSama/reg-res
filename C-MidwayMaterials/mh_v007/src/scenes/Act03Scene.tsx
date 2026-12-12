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
  SNAP,
  MECH,
  clamp01,
  invLerp,
  lerp,
  polarityWipeClip,
  toFrame,
} from '../lib/motion';
import { ACT3_CAPTIONS, CaptionCue } from '../lib/timeline_100x';
import {
  CaptionStrip,
  ImpactBurst,
  MechanicalDialFlap,
  PaperGrainOverlay,
} from '../components/EditorialComponents';

export interface Act03SceneProps {
  t: number;
  fonts: FontPack;
  media: MediaPack;
  captionT?: number;
  captions?: CaptionCue[];
}

const HIT_30 = toFrame(12.60) / 60;
const PEAK_IMPACT = toFrame(25.75 + 20 / 60) / 60;
const GOLD = WORLD.dark.gold;
const CYAN = WORLD.dark.cyan;
const ORANGE = WORLD.dark.accent;

const fullStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  overflow: 'hidden',
};

const svgStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
};

const videoStyle: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  objectFit: 'cover',
  display: 'block',
};

const numberStyle = (family: string): React.CSSProperties => ({
  ...STEADY_NUM_STYLE,
  fontFamily: family,
  textAlign: 'right',
});

interface SceneHeadingProps {
  title: string;
  note?: string;
  fonts: FontPack;
  mode?: 'dark' | 'light';
  accent?: string;
}

const SceneHeading: React.FC<SceneHeadingProps> = ({
  title,
  note,
  fonts,
  mode = 'dark',
  accent = GOLD,
}) => {
  const ink = mode === 'light' ? WORLD.light.ink : WORLD.dark.ink;
  const dim = mode === 'light' ? WORLD.light.ink2 : WORLD.dark.ink2;
  return (
    <div style={{ position: 'absolute', left: SAFE.x, top: 126, width: SAFE.w, zIndex: 20 }}>
      <div style={{ width: 42, height: 5, background: accent, marginBottom: 20 }} />
      <div
        style={{
          fontFamily: mode === 'light' ? fonts.cnHeavy : fonts.cnSub,
          fontSize: 48,
          lineHeight: 1.15,
          color: ink,
          letterSpacing: '0.02em',
        }}
      >
        {title}
      </div>
      {note && (
        <div style={{ marginTop: 12, fontFamily: fonts.cnReg, fontSize: 25, color: dim }}>{note}</div>
      )}
    </div>
  );
};

interface GearProps {
  cx: number;
  cy: number;
  r: number;
  teeth?: number;
  rotation: number;
  color: string;
  inner?: string;
}

const Gear: React.FC<GearProps> = ({ cx, cy, r, teeth = 16, rotation, color, inner = WORLD.dark.bg }) => (
  <g transform={`rotate(${rotation} ${cx} ${cy})`}>
    {Array.from({ length: teeth }, (_, i) => {
      const a = (i * 360) / teeth;
      return (
        <rect
          key={i}
          x={cx - r * 0.09}
          y={cy - r * 1.15}
          width={r * 0.18}
          height={r * 0.31}
          rx={2}
          fill={color}
          transform={`rotate(${a} ${cx} ${cy})`}
        />
      );
    })}
    <circle cx={cx} cy={cy} r={r * 0.91} fill={color} />
    <circle cx={cx} cy={cy} r={r * 0.61} fill={inner} stroke={color} strokeWidth={2} />
    <circle cx={cx} cy={cy} r={r * 0.18} fill={color} />
  </g>
);

type Scene3DAsset = MediaPack['scene3dA'];

const FullScreenVideo: React.FC<{ asset: Scene3DAsset; holdAt: number }> = ({ asset, holdAt }) => (
  <Video asset={asset} holdAt={holdAt} style={videoStyle} />
);

/* 世界 A：3D 双转子 → 顶视负荷体量 */
const LoadVolumeWorld: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = t - 5.50;
  const grow200 = OUT(invLerp(5.62, 6.48, t));
  const grow100 = OUT(invLerp(6.10, 6.88, t));
  const h200 = 600 * grow200;
  const h100 = 300 * grow100;
  const baseY = 1240;
  const top200 = baseY - h200;
  const top100 = baseY - h100;
  const reveal = OUT(invLerp(5.50, 5.86, t));
  const drift = Math.sin(local * 1.4) * 4;

  return (
    <div style={{ ...fullStyle, background: 'radial-gradient(ellipse at 50% 42%, #1A222A 0%, #0B0D10 68%)' }}>
      <SceneHeading title="同一负荷，两种体量" note="用户端高峰与低谷" fonts={fonts} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
        <defs>
          <linearGradient id="a3-load-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFD58B" />
            <stop offset="48%" stopColor={GOLD} />
            <stop offset="100%" stopColor="#9B6129" />
          </linearGradient>
          <linearGradient id="a3-load-cyan" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8DE5F2" />
            <stop offset="52%" stopColor={CYAN} />
            <stop offset="100%" stopColor="#245A6A" />
          </linearGradient>
          <filter id="a3-load-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="12" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        <g opacity={0.28}>
          {Array.from({ length: 12 }, (_, i) => (
            <line key={`v${i}`} x1={72 + i * 76} y1={360} x2={72 + i * 76} y2={1400} stroke="#4D5963" strokeWidth={1} />
          ))}
          {Array.from({ length: 12 }, (_, i) => (
            <line key={`h${i}`} x1={72} y1={400 + i * 84} x2={908} y2={400 + i * 84} stroke="#4D5963" strokeWidth={1} />
          ))}
        </g>

        <ellipse cx={250} cy={1272} rx={170} ry={34} fill="#000" opacity={0.48} />
        <ellipse cx={770} cy={1272} rx={170} ry={34} fill="#000" opacity={0.48} />

        <g transform={`translate(0 ${drift})`}>
          <polygon
            points={`110,${top200} 164,${top200 - 54} 404,${top200 - 54} 350,${top200}`}
            fill="#FFE0A6"
            opacity={0.92 * reveal}
          />
          <polygon
            points={`350,${top200} 404,${top200 - 54} 404,${baseY - 54} 350,${baseY}`}
            fill="#8C5425"
          />
          <rect x={110} y={top200} width={240} height={h200} fill="url(#a3-load-gold)" />
          {grow200 > 0.72 && (
            <>
              <text x={328} y={top200 + 188} textAnchor="end" fill={WORLD.dark.accentInk} fontSize={160} fontWeight={900} style={numberStyle(fonts.dinCond)}>200</text>
              <text x={328} y={top200 + 234} textAnchor="end" fill="#39230F" fontSize={28} fontFamily={fonts.cnSub}>高峰</text>
            </>
          )}
        </g>

        <g transform={`translate(0 ${-drift})`}>
          <polygon
            points={`650,${top100} 704,${top100 - 54} 944,${top100 - 54} 890,${top100}`}
            fill="#B3F0F7"
            opacity={0.90 * reveal}
          />
          <polygon
            points={`890,${top100} 944,${top100 - 54} 944,${baseY - 54} 890,${baseY}`}
            fill="#214B5A"
          />
          <rect x={650} y={top100} width={240} height={h100} fill="url(#a3-load-cyan)" />
          {grow100 > 0.72 && (
            <>
              <text x={868} y={top100 + 188} textAnchor="end" fill="#08232B" fontSize={160} fontWeight={900} style={numberStyle(fonts.dinCond)}>100</text>
              <text x={868} y={top100 + 234} textAnchor="end" fill="#103943" fontSize={28} fontFamily={fonts.cnSub}>低谷</text>
            </>
          )}
        </g>

        <path d="M350 1110 C420 1050 440 1050 480 1050" fill="none" stroke={GOLD} strokeWidth={5} opacity={0.62} />
        <path d="M600 1050 C634 1050 644 1080 650 1110" fill="none" stroke={CYAN} strokeWidth={5} opacity={0.62} />
        <Gear cx={510} cy={1050} r={69} rotation={local * 54} color={GOLD} inner="#11171C" />
        <Gear cx={608} cy={1082} r={48} rotation={-local * 78} color={CYAN} inner="#11171C" />
        <text x={608} y={1210} textAnchor="end" fill={WORLD.dark.ink2} fontSize={25} fontFamily={fonts.cnReg}>双机承接负荷</text>

        <g opacity={reveal}>
          <line x1={110} y1={1340} x2={890} y2={1340} stroke="#48515A" strokeWidth={2} />
          <line x1={110} y1={1330} x2={110} y2={1350} stroke="#8D969E" strokeWidth={2} />
          <line x1={650} y1={1330} x2={650} y2={1350} stroke="#8D969E" strokeWidth={2} />
          <text x={890} y={1390} textAnchor="end" fill={WORLD.dark.ink2} fontSize={25} fontFamily={fonts.cnReg}>实体高度严格二比一</text>
        </g>
      </svg>

      {/* t07：三片异速错位机械擦除 */}
      {[0, 1, 2].map((i) => {
        const p = SNAP(invLerp(5.50 + i * 0.05, 5.82 + i * 0.05, t));
        const dir = i === 1 ? -1 : 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              top: i * (H / 3),
              width: W,
              height: H / 3 + 2,
              background: i === 1 ? '#151C22' : '#0E1318',
              borderTop: '1px solid #35414B',
              borderBottom: '1px solid #080A0C',
              transform: `translateX(${dir * lerp(0, W + 180, p)}px)`,
              zIndex: 40,
              pointerEvents: 'none',
            }}
          />
        );
      })}
    </div>
  );
};

const WorldA: React.FC<{ t: number; fonts: FontPack; asset: Scene3DAsset }> = ({ t, fonts, asset }) => {
  if (t >= 5.50) return <LoadVolumeWorld t={t} fonts={fonts} />;
  const holdAt = 3.0 * clamp01(t / 5.50);
  const label1 = OUT(invLerp(0.45, 1.05, t));
  const label2 = OUT(invLerp(1.05, 1.65, t));
  return (
    <div style={{ ...fullStyle, background: WORLD.dark.bg }}>
      <FullScreenVideo asset={asset} holdAt={holdAt} />
      <div style={{ ...fullStyle, background: 'linear-gradient(180deg, rgba(5,8,11,.68), transparent 30%, transparent 70%, rgba(5,8,11,.72))' }} />
      <SceneHeading title="两台相同的发电机" note="同结构 · 同体量" fonts={fonts} />
      {[
        { name: '1 号机', x: 118, p: label1, color: GOLD, anchor: 330 },
        { name: '2 号机', x: 694, p: label2, color: CYAN, anchor: 750 },
      ].map((item) => (
        <div
          key={item.name}
          style={{
            position: 'absolute',
            left: item.x,
            top: 1270,
            width: 196,
            opacity: item.p,
            transform: `translateY(${lerp(18, 0, item.p)}px)`,
            color: item.color,
            borderTop: `2px solid ${item.color}`,
            paddingTop: 14,
            fontFamily: fonts.dinMed,
            fontSize: 31,
            letterSpacing: '0.08em',
            zIndex: 20,
          }}
        >
          {item.name}
          <div style={{ position: 'absolute', left: item.anchor - item.x, top: -128, width: 1, height: 112, background: item.color, opacity: 0.58 }} />
        </div>
      ))}
      <div style={{ position: 'absolute', left: 72, top: 1390, width: 836, height: 1, background: '#85909A', opacity: 0.35 }} />
    </div>
  );
};

/* 世界 B：微距卡阀、三帧冲击、俯视双管失衡 */
const WorldB: React.FC<{ t: number; fonts: FontPack; asset: Scene3DAsset }> = ({ t, fonts, asset }) => {
  const macro = t < 14.80;
  let holdAt: number;
  if (macro) {
    holdAt = t <= HIT_30
      ? 3.0 + 2.0 * invLerp(9.60, HIT_30, t)
      : 5.0 + 2.0 * invLerp(HIT_30, 14.80, t);
  } else {
    holdAt = 7.0 + 2.95 * invLerp(14.80, 18.85, t);
  }
  const dialIn = OUT(invLerp(9.66, 10.10, t));
  const compensation = Math.sin((t - 14.80) * 4.3);
  const lostStep = Math.sin((t - 14.80) * 7.1) * (1 - invLerp(17.8, 18.85, t));

  return (
    <div style={{ ...fullStyle, background: WORLD.dark.bg }}>
      <FullScreenVideo asset={asset} holdAt={Math.min(9.95, Math.max(0, holdAt))} />
      <div style={{ ...fullStyle, background: 'linear-gradient(180deg, rgba(6,8,10,.72), transparent 30%, transparent 66%, rgba(6,8,10,.80))' }} />

      {macro ? (
        <>
          <SceneHeading title="2 号机 · 爬坡阀" note="机械行程正在缩短" fonts={fonts} accent={ORANGE} />
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 560,
              width: W,
              height: 910,
              zIndex: 24,
              opacity: dialIn,
              transform: `translateY(${lerp(50, 0, dialIn)}px) scale(${lerp(0.95, 1, dialIn)})`,
              transformOrigin: '50% 100%',
            }}
          >
            {/* 本地 0.70s 时两位翻牌均完成，恰与 12.60s 的 30 止挡同帧咬合。 */}
            <MechanicalDialFlap t={Math.min(4, Math.max(0, t - 11.90))} variant="ramp" compact fonts={fonts} />
          </div>
          {t >= HIT_30 && t < HIT_30 + 3 / 60 && (
            <ImpactBurst localT={t - HIT_30} recipe="I3" anchorX={0.55} anchorY={0.54} accentColor="#E06A47" />
          )}
        </>
      ) : (
        <>
          <SceneHeading title="双管失衡" note="一台补位，一台失步" fonts={fonts} />
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ ...svgStyle, zIndex: 20 }}>
            <g transform="translate(72 326)">
              <rect width={368} height={148} fill="#0B0D10" fillOpacity={0.74} stroke={GOLD} strokeOpacity={0.6} />
              <rect width={7} height={148} fill={GOLD} />
              <text x={30} y={54} fill={GOLD} fontSize={32} fontFamily={fonts.dinMed}>1 号机</text>
              <text x={338} y={108} textAnchor="end" fill={WORLD.dark.ink} fontSize={38} fontFamily={fonts.cnSub}>补位 ↑↓</text>
              <rect x={30} y={126} width={160 + compensation * 42} height={5} fill={GOLD} />
            </g>
            <g transform="translate(540 326)">
              <rect width={368} height={148} fill="#0B0D10" fillOpacity={0.74} stroke={CYAN} strokeOpacity={0.45} />
              <rect width={7} height={148} fill="#71858B" />
              <text x={30} y={54} fill="#9BB4BA" fontSize={32} fontFamily={fonts.dinMed}>2 号机</text>
              <text x={338} y={108} textAnchor="end" fill="#9BB4BA" fontSize={38} fontFamily={fonts.cnSub}>失步</text>
              <rect x={30} y={126} width={104 + lostStep * 18} height={5} fill="#71858B" />
            </g>
            <g opacity={0.72}>
              <path d="M90 1280 H890" stroke="#66747E" strokeWidth={1} />
              <path d={`M90 1280 ${Array.from({ length: 25 }, (_, i) => {
                const x = 90 + i * 33.33;
                const y = 1280 + Math.sin(i * 0.72 + (t - 14.8) * 5) * 24;
                return `L${x.toFixed(1)} ${y.toFixed(1)}`;
              }).join(' ')}`} fill="none" stroke={GOLD} strokeWidth={3} />
              <text x={890} y={1340} textAnchor="end" fill={WORLD.dark.ink2} fontSize={25} fontFamily={fonts.cnReg}>高峰多发 · 低谷少发</text>
            </g>
          </svg>
        </>
      )}
    </div>
  );
};

/* 世界 C：暖白纸感、24 小时印章、实体物理天平 */
interface WeightProps {
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  color: string;
  side: string;
  top: string;
  ink: string;
  label: string;
  fonts: FontPack;
  fontSize: number;
  dropY?: number;
  opacity?: number;
}

const Weight: React.FC<WeightProps> = ({
  x, y, width, height, depth, color, side, top, ink, label, fonts, fontSize, dropY = 0, opacity = 1,
}) => (
  <g transform={`translate(0 ${dropY})`} opacity={opacity}>
    <polygon points={`${x},${y} ${x + depth},${y - depth * 0.55} ${x + width + depth},${y - depth * 0.55} ${x + width},${y}`} fill={top} />
    <polygon points={`${x + width},${y} ${x + width + depth},${y - depth * 0.55} ${x + width + depth},${y + height - depth * 0.55} ${x + width},${y + height}`} fill={side} />
    <rect x={x} y={y} width={width} height={height} fill={color} />
    <line x1={x + 14} y1={y + 18} x2={x + width - 14} y2={y + 18} stroke={ink} strokeOpacity={0.30} strokeWidth={2} />
    <text
      x={x + width - 18}
      y={y + height * 0.66}
      textAnchor="end"
      fill={ink}
      fontSize={fontSize}
      fontWeight={900}
      style={numberStyle(fonts.dinCond)}
    >
      {label}
    </text>
  </g>
);

const dropOffset = (t: number, start: number, duration: number, distance: number): number => {
  if (t < start) return -distance;
  if (t < start + duration) return -distance * (1 - OUT(invLerp(start, start + duration, t)));
  const bounce = invLerp(start + duration, start + duration + 0.28, t);
  return bounce > 0 && bounce < 1 ? -Math.sin(bounce * Math.PI) * 13 : 0;
};

const BalanceStage: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const peak = t >= 25.75;
  const valley = t >= 28.85;
  let angle = -3.2 * MECH(invLerp(19.30, 19.72, t));
  if (peak) angle = lerp(-3.2, 14.5, SNAP(invLerp(PEAK_IMPACT, PEAK_IMPACT + 0.34, t)));
  if (valley) angle = lerp(14.5, 7.8, OUT(invLerp(29.20, 29.65, t)));
  const camera = 1 + 0.018 * Math.sin((t - 18.85) * 0.72);
  const drop20 = dropOffset(t, 18.98, 0.40, 660);
  const drop200 = dropOffset(t, 25.75, 20 / 60, 850);
  const drop100 = dropOffset(t, 28.90, 0.40, 650);

  const title = valley ? '低谷回补之后' : peak ? '高峰统一边际定价' : '实际新增成本';
  const note = valley ? '天平仍无法回平' : peak ? '用户侧重负骤增' : '系统只多花';

  return (
    <div style={{ ...fullStyle, background: `radial-gradient(ellipse at 48% 38%, #FCFAF4 0%, ${WORLD.light.bg} 70%)` }}>
      <SceneHeading title={title} note={note} fonts={fonts} mode="light" accent={peak ? WORLD.light.alert : WORLD.light.gold} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
        <defs>
          <filter id="a3-paper-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="18" />
          </filter>
        </defs>
        <g transform={`translate(540 900) scale(${camera}) translate(-540 -900)`}>
          <ellipse cx={540} cy={1320} rx={340} ry={36} fill="#746B5B" opacity={0.14} filter="url(#a3-paper-shadow)" />
          <line x1={120} y1={1320} x2={900} y2={1320} stroke={WORLD.light.line} strokeWidth={2} />

          {/* 支点静止，横梁与实体砝码共同绕真实支点转动。 */}
          <polygon points="500,1298 580,1298 552,922 528,922" fill="#B9B2A4" />
          <polygon points="528,922 552,922 540,870" fill="#6E716A" />
          <rect x={448} y={1298} width={184} height={22} fill="#8D887D" />
          <circle cx={540} cy={900} r={26} fill="#D7D0C2" stroke="#777265" strokeWidth={3} />
          <circle cx={540} cy={900} r={8} fill="#777265" />

          <g transform={`rotate(${angle} 540 900)`}>
            <rect x={238} y={886} width={604} height={28} rx={3} fill="#6E716A" />
            <rect x={250} y={890} width={580} height={5} fill="#D8D1C4" opacity={0.7} />
            <line x1={320} y1={914} x2={320} y2={1080} stroke="#858073" strokeWidth={3} />
            <line x1={760} y1={914} x2={760} y2={1080} stroke="#858073" strokeWidth={3} />
            <line x1={180} y1={950} x2={320} y2={1080} stroke="#AAA395" strokeWidth={2} />
            <line x1={460} y1={950} x2={320} y2={1080} stroke="#AAA395" strokeWidth={2} />
            <line x1={650} y1={950} x2={760} y2={1080} stroke="#AAA395" strokeWidth={2} />
            <line x1={870} y1={950} x2={760} y2={1080} stroke="#AAA395" strokeWidth={2} />
            <ellipse cx={320} cy={1080} rx={250} ry={25} fill="#C9C2B5" stroke="#918B7E" strokeWidth={2} />
            <ellipse cx={760} cy={1080} rx={190} ry={25} fill="#C9C2B5" stroke="#918B7E" strokeWidth={2} />

            <Weight
              x={130} y={956} width={90} height={124} depth={18}
              color={WORLD.light.gold} side="#806027" top="#D9B56F" ink="#21180B"
              label="+20" fonts={fonts} fontSize={52} dropY={drop20}
              opacity={invLerp(18.94, 19.00, t)}
            />
            {peak && (
              <Weight
                x={600} y={680} width={300} height={400} depth={40}
                color={WORLD.light.alert} side="#7F2F20" top="#DF795F" ink="#FFF5E9"
                label="+200" fonts={fonts} fontSize={112} dropY={drop200}
              />
            )}
            {valley && (
              <Weight
                x={250} y={880} width={300} height={200} depth={40}
                color={WORLD.light.slateBlue} side="#1D4055" top="#6D96AA" ink="#F4F3EB"
                label="−100" fonts={fonts} fontSize={112} dropY={drop100}
              />
            )}
          </g>
        </g>

        <g fontFamily={fonts.cnReg} fontSize={25} fill={WORLD.light.ink2}>
          <text x={90} y={1390}>实际成本</text>
          <text x={900} y={1390} textAnchor="end">用户承担</text>
        </g>
        {!valley && !peak && (
          <g transform="translate(700 1190)">
            <line x1={0} y1={0} x2={180} y2={0} stroke={WORLD.light.gold} strokeWidth={2} />
            <text x={180} y={38} textAnchor="end" fill={WORLD.light.ink2} fontSize={25} fontFamily={fonts.cnReg}>轻倾 3.2°</text>
          </g>
        )}
        {peak && (
          <text x={900} y={1440} textAnchor="end" fill={WORLD.light.ink2} fontSize={25} fontFamily={fonts.cnReg}>
            {valley ? '回弹后仍倾斜 7.8°' : '暴倾 14.5°'}
          </text>
        )}
      </svg>

      {/* t09：暖白纸面上的朱红块面冲击，不做整页懒惰淡入。 */}
      {t >= 25.75 && t < 26.05 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: WORLD.light.alert,
            opacity: 0.16 * (1 - invLerp(25.75, 26.05, t)),
            clipPath: `polygon(0 0, ${100 * SNAP(invLerp(25.75, 26.05, t))}% 0, ${74 * SNAP(invLerp(25.75, 26.05, t))}% 100%, 0 100%)`,
            pointerEvents: 'none',
          }}
        />
      )}
      {t >= PEAK_IMPACT && t < PEAK_IMPACT + 2 / 60 && (
        <ImpactBurst localT={t - PEAK_IMPACT} recipe="I2" anchorX={0.70} anchorY={0.52} accentColor="#C4472B" />
      )}
    </div>
  );
};

const PriceStampWorld: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const camera = INOUT(invLerp(22.45, 23.35, t));
  const peakHours = new Set(Array.from({ length: 14 }, (_, i) => i + 7));
  return (
    <div style={{ ...fullStyle, background: `radial-gradient(ellipse at 50% 44%, #FCFAF4 0%, ${WORLD.light.bg} 74%)` }}>
      <SceneHeading title="24 小时统一边际定价" note="高峰时段，价格印章逐格落下" fonts={fonts} mode="light" accent={WORLD.light.alert} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
        <g transform={`translate(0 ${lerp(86, 0, camera)}) translate(0 790) scale(1 ${lerp(0.48, 1, camera)}) translate(0 -790)`}>
          <ellipse cx={540} cy={790} rx={442} ry={492} fill="none" stroke={WORLD.light.line} strokeWidth={2} strokeDasharray="3 12" />
          <ellipse cx={540} cy={790} rx={390} ry={438} fill="none" stroke={WORLD.light.gold} strokeOpacity={0.26} strokeWidth={2} />
          {Array.from({ length: 24 }, (_, i) => {
            const col = i % 6;
            const row = Math.floor(i / 6);
            const finalX = 72 + col * 136;
            const finalY = 410 + row * 190;
            const enter = OUT(invLerp(22.45 + i * 0.022, 22.93 + i * 0.022, t));
            const x = lerp(478, finalX, enter);
            const y = lerp(720, finalY, enter);
            const scale = lerp(0.30, 1, enter);
            const isPeak = peakHours.has(i);
            const stampOrder = i - 7;
            const stamp = isPeak ? MECH(invLerp(23.02 + stampOrder / 60, 23.38 + stampOrder / 60, t)) : 0;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${scale})`} opacity={enter}>
                <rect width={124} height={150} fill={WORLD.light.surface1} stroke={WORLD.light.line} strokeWidth={2} />
                <text x={108} y={38} textAnchor="end" fill={WORLD.light.ink3} fontSize={25} style={numberStyle(fonts.dinBold)}>
                  {String(i).padStart(2, '0')}
                </text>
                <line x1={14} y1={52} x2={110} y2={52} stroke={WORLD.light.line} />
                {isPeak ? (
                  <g opacity={stamp} transform={`translate(0 ${lerp(-56, 0, stamp)}) rotate(${lerp(-12, 0, stamp)} 62 100)`}>
                    <rect x={10} y={66} width={104} height={68} fill={WORLD.light.alert} />
                    <text x={101} y={124} textAnchor="end" fill="#FFF7ED" fontSize={58} fontWeight={900} style={numberStyle(fonts.dinCond)}>+1</text>
                  </g>
                ) : (
                  <circle cx={62} cy={100} r={13} fill="none" stroke={WORLD.light.line} strokeWidth={2} />
                )}
              </g>
            );
          })}
        </g>
        <text x={890} y={1370} textAnchor="end" fill={WORLD.light.ink2} fontSize={26} fontFamily={fonts.cnReg}>同一小时 · 同一边际价格</text>
      </svg>
    </div>
  );
};

const WorldC: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => (
  <div style={{ ...fullStyle, background: WORLD.light.bg }}>
    {t >= 22.45 && t < 25.75 ? <PriceStampWorld t={t} fonts={fonts} /> : <BalanceStage t={t} fonts={fonts} />}
  </div>
);

/* 世界 D：激光守恒账本 → 两条金流 → 三比一金锭 → 隧道直推 */
const LedgerCollision: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const collide = SNAP(invLerp(31.90, 32.36, t));
  const reveal = OUT(invLerp(32.30, 32.82, t));
  const operands = 1 - invLerp(32.30, 32.58, t);
  const laser = invLerp(31.98, 32.38, t);
  const laserOpacity = laser > 0 && laser < 1 ? Math.sin(laser * Math.PI) : 0;
  return (
    <div style={{ ...fullStyle, background: 'radial-gradient(ellipse at 52% 48%, #252014 0%, #0B0D10 66%)' }}>
      <SceneHeading title="一进一出" note="正负抵消，留下的才是用户净多付" fonts={fonts} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
        <defs>
          <filter id="a3-laser-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <linearGradient id="a3-net-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE3A5" />
            <stop offset="50%" stopColor={GOLD} />
            <stop offset="100%" stopColor="#A56A2C" />
          </linearGradient>
        </defs>
        <g opacity={operands}>
          <g transform={`translate(${lerp(72, 248, collide)} 620) rotate(${lerp(-8, 0, collide)} 130 170)`}>
            <rect width={260} height={340} fill={WORLD.light.alert} />
            <polygon points="260,0 302,-28 302,312 260,340" fill="#762B1E" />
            <text x={238} y={210} textAnchor="end" fill="#FFF4E8" fontSize={96} fontWeight={900} style={numberStyle(fonts.dinCond)}>+200</text>
          </g>
          <g transform={`translate(${lerp(650, 476, collide)} 790) rotate(${lerp(8, 0, collide)} 130 85)`}>
            <rect width={260} height={170} fill={WORLD.light.slateBlue} />
            <polygon points="260,0 302,-28 302,142 260,170" fill="#193A4D" />
            <text x={238} y={120} textAnchor="end" fill="#F2F4F2" fontSize={96} fontWeight={900} style={numberStyle(fonts.dinCond)}>−100</text>
          </g>
        </g>

        <g opacity={laserOpacity} filter="url(#a3-laser-glow)">
          <line x1={lerp(-160, 72, laser)} y1={1120} x2={lerp(540, 1240, laser)} y2={760} stroke="#FFF1B8" strokeWidth={8} />
          <line x1={lerp(-160, 72, laser)} y1={1120} x2={lerp(540, 1240, laser)} y2={760} stroke={GOLD} strokeWidth={24} strokeOpacity={0.30} />
        </g>

        <g opacity={reveal} transform={`translate(540 850) scale(${lerp(0.35, 1, reveal)}) translate(-540 -850)`}>
          <rect x={236} y={610} width={608} height={384} fill="url(#a3-net-gold)" />
          <polygon points="236,610 286,570 894,570 844,610" fill="#FFE2A0" />
          <polygon points="844,610 894,570 894,954 844,994" fill="#8B5726" />
          <text x={790} y={888} textAnchor="end" fill="#171008" fontSize={176} fontWeight={900} style={numberStyle(fonts.dinCond)}>+100</text>
          <text x={790} y={952} textAnchor="end" fill="#35220E" fontSize={36} fontFamily={fonts.cnHeavy}>用户多付</text>
        </g>
        <g opacity={reveal}>
          <line x1={236} y1={1080} x2={844} y2={1080} stroke={GOLD} strokeWidth={3} />
          <text x={844} y={1140} textAnchor="end" fill={WORLD.dark.ink2} fontSize={27} fontFamily={fonts.cnReg}>二百多掏 − 一百节省</text>
        </g>
      </svg>
    </div>
  );
};

const LedgerFlows: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const p = OUT(invLerp(34.95, 35.72, t));
  const flow = (t - 34.95) * 150;
  return (
    <div style={{ ...fullStyle, background: 'radial-gradient(ellipse at 50% 34%, #211D14 0%, #0B0D10 68%)' }}>
      <SceneHeading title="一百的真实去向" note="成本回流电网，额外收益进入电厂" fonts={fonts} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
        <defs>
          <linearGradient id="a3-wide-flow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFE0A0" />
            <stop offset="45%" stopColor={GOLD} />
            <stop offset="100%" stopColor="#8D5727" />
          </linearGradient>
        </defs>
        <text x={890} y={330} textAnchor="end" fill={WORLD.dark.ink2} fontSize={44} style={numberStyle(fonts.dinBold)}>100 − 20 = 80</text>
        <g transform={`translate(0 ${lerp(-30, 0, p)})`} opacity={p}>
          <path d="M540 450 C470 610 280 730 238 1240" fill="none" stroke="#A9B0B3" strokeWidth={64} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <path d="M540 450 C650 610 790 760 786 1240" fill="none" stroke="url(#a3-wide-flow)" strokeWidth={256} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
          <path d="M540 450 C470 610 280 730 238 1240" fill="none" stroke="#E3E6E4" strokeOpacity={0.55} strokeWidth={4} strokeDasharray="18 42" strokeDashoffset={flow * 0.7} />
          <path d="M540 450 C650 610 790 760 786 1240" fill="none" stroke="#FFF0C1" strokeOpacity={0.65} strokeWidth={6} strokeDasharray="24 46" strokeDashoffset={-flow * 1.3} />
        </g>
        <g opacity={invLerp(35.30, 35.72, t)}>
          <text x={312} y={938} textAnchor="end" fill={WORLD.dark.ink} fontSize={28} fontFamily={fonts.cnSub}>系统成本</text>
          <text x={312} y={1040} textAnchor="end" fill="#E4E6E2" fontSize={84} fontWeight={900} style={numberStyle(fonts.dinCond)}>+20</text>
          <text x={866} y={900} textAnchor="end" fill="#2C1B09" fontSize={31} fontFamily={fonts.cnHeavy}>电厂多收</text>
          <text x={866} y={1030} textAnchor="end" fill="#241607" fontSize={126} fontWeight={900} style={numberStyle(fonts.dinCond)}>+80</text>
          <text x={866} y={1090} textAnchor="end" fill="#493017" fontSize={25} fontFamily={fonts.cnSub}>宽带是窄带的四倍</text>
        </g>
        <g transform="translate(72 1300)" opacity={p}>
          <line x1={0} y1={0} x2={836} y2={0} stroke="#3A3E3E" />
          <text x={836} y={48} textAnchor="end" fill={WORLD.dark.ink2} fontSize={26} fontFamily={fonts.cnReg}>二十回流 · 八十向前</text>
        </g>
      </svg>
    </div>
  );
};

const LedgerIngots: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const split = SNAP(invLerp(37.85, 38.24, t));
  const read = OUT(invLerp(38.00, 38.34, t));
  const laser = invLerp(37.85, 38.16, t);
  return (
    <div style={{ ...fullStyle, background: 'radial-gradient(ellipse at 54% 48%, #292113 0%, #0B0D10 70%)' }}>
      <SceneHeading title="八十，按三比一分路" note="运转补位的一号与调节变慢的二号" fonts={fonts} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
        <defs>
          <linearGradient id="a3-ingot-gold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFE2A0" />
            <stop offset="52%" stopColor={GOLD} />
            <stop offset="100%" stopColor="#9A6027" />
          </linearGradient>
          <filter id="a3-ingot-laser" x="-40%" y="-80%" width="180%" height="260%">
            <feGaussianBlur stdDeviation="8" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <text x={890} y={330} textAnchor="end" fill={GOLD} fontSize={48} style={numberStyle(fonts.dinBold)}>+80</text>
        <g opacity={1 - split}>
          <rect x={242} y={520} width={596} height={260} fill="url(#a3-ingot-gold)" />
        </g>
        {laser > 0 && laser < 1 && (
          <line x1={72} y1={650} x2={lerp(72, 980, laser)} y2={650} stroke="#FFF3C5" strokeWidth={9} filter="url(#a3-ingot-laser)" />
        )}
        <g opacity={read}>
          <path d="M540 430 C420 480 340 500 360 560" fill="none" stroke={GOLD} strokeWidth={6} />
          <path d="M540 430 C700 460 780 500 800 560" fill="none" stroke={GOLD} strokeWidth={3} />
          <g transform={`translate(${lerp(242, 90, split)} 600)`}>
            <polygon points="0,0 42,-38 642,-38 600,0" fill="#FFE1A0" />
            <rect width={600} height={330} fill="url(#a3-ingot-gold)" />
            <polygon points="600,0 642,-38 642,292 600,330" fill="#8B5524" />
            <text x={520} y={86} textAnchor="end" fill="#3B250E" fontSize={32} fontFamily={fonts.cnHeavy}>1 号机</text>
            <text x={520} y={242} textAnchor="end" fill="#1B1107" fontSize={142} fontWeight={900} style={numberStyle(fonts.dinCond)}>+60</text>
          </g>
          <g transform={`translate(${lerp(650, 708, split)} 600)`}>
            <polygon points="0,0 28,-38 228,-38 200,0" fill="#FFE1A0" />
            <rect width={200} height={330} fill="url(#a3-ingot-gold)" />
            <polygon points="200,0 228,-38 228,292 200,330" fill="#8B5524" />
            <text x={178} y={82} textAnchor="end" fill="#3B250E" fontSize={27} fontFamily={fonts.cnHeavy}>2 号机</text>
            <text x={178} y={225} textAnchor="end" fill="#1B1107" fontSize={82} fontWeight={900} style={numberStyle(fonts.dinCond)}>+20</text>
          </g>
        </g>
        <g opacity={read}>
          <line x1={90} y1={1080} x2={896} y2={1080} stroke="#55462E" />
          <text x={896} y={1140} textAnchor="end" fill={WORLD.dark.ink2} fontSize={27} fontFamily={fonts.cnReg}>金锭宽度严格三比一</text>
          <circle cx={360} cy={1260} r={38} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="9 8" transform={`rotate(${(t - 37.85) * 90} 360 1260)`} />
          <circle cx={800} cy={1260} r={38} fill="none" stroke="#71858B" strokeWidth={5} strokeDasharray="9 8" transform={`rotate(${(t - 37.85) * 18} 800 1260)`} />
        </g>
      </svg>
    </div>
  );
};

const TunnelCloseup: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const p = SNAP(invLerp(39.65, 40.55, t));
  const reveal = invLerp(40.10, 40.52, t);
  const rotor = (t - 39.65) * 20;
  return (
    <div style={{ ...fullStyle, background: '#080A0C' }}>
      {/* 特写始终在底层运动，隧道推近后不是定格画面。 */}
      <div style={{ ...fullStyle, background: 'radial-gradient(circle at 64% 52%, #3A2B16 0%, #0B0D10 62%)', opacity: reveal }}>
        <SceneHeading title="2 号机 · 调节变慢" note="转子慢吞吞，收益却没有停下" fonts={fonts} />
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
          <defs>
            <radialGradient id="a3-rotor-metal" cx="35%" cy="28%" r="75%">
              <stop offset="0%" stopColor="#D5D9D5" />
              <stop offset="35%" stopColor="#707C80" />
              <stop offset="72%" stopColor="#252D32" />
              <stop offset="100%" stopColor="#101519" />
            </radialGradient>
            <linearGradient id="a3-hand-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE7AB" />
              <stop offset="55%" stopColor={GOLD} />
              <stop offset="100%" stopColor="#89511F" />
            </linearGradient>
          </defs>
          <g transform="translate(540 860)">
            <circle r={330} fill="#11181D" stroke="#354047" strokeWidth={18} />
            <circle r={278} fill="none" stroke="#69777C" strokeOpacity={0.42} strokeWidth={3} strokeDasharray="4 16" />
            <g transform={`rotate(${rotor})`}>
              {Array.from({ length: 8 }, (_, i) => (
                <path key={i} d="M-28 -42 C-96 -128 -86 -236 0 -264 C72 -224 84 -130 30 -42 Z" fill="url(#a3-rotor-metal)" transform={`rotate(${i * 45})`} />
              ))}
              <circle r={92} fill="url(#a3-rotor-metal)" stroke="#A1A9A7" strokeWidth={4} />
              <circle r={28} fill="#11171B" />
            </g>
          </g>
          <path d="M352 1070 C390 1190 482 1220 568 1130" fill="none" stroke="#657277" strokeWidth={54} strokeLinecap="round" />
          <path d="M720 1050 C730 1160 660 1200 568 1130" fill="none" stroke="#657277" strokeWidth={54} strokeLinecap="round" />
          <g transform="translate(446 1030)">
            <polygon points="0,0 36,-34 326,-34 290,0" fill="#FFE4A6" />
            <rect width={290} height={190} fill="url(#a3-hand-gold)" />
            <polygon points="290,0 326,-34 326,156 290,190" fill="#86501F" />
            <text x={262} y={137} textAnchor="end" fill="#1C1106" fontSize={112} fontWeight={900} style={numberStyle(fonts.dinCond)}>+20</text>
          </g>
          <text x={896} y={1380} textAnchor="end" fill={GOLD} fontSize={29} fontFamily={fonts.cnSub}>慢转 · 仍多赚</text>
        </svg>
      </div>

      <div
        style={{
          ...fullStyle,
          perspective: 1400,
          transformStyle: 'preserve-3d',
          transform: `scale(${lerp(1, 3.4, p)})`,
          transformOrigin: '690px 1040px',
          opacity: 1 - invLerp(0.72, 1, p),
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
          {Array.from({ length: 6 }, (_, i) => {
            const q = clamp01(p * 1.35 - i * 0.055);
            const scale = 0.26 + i * 0.19 + q * 2.25;
            return (
              <g key={i} transform={`translate(690 1040) scale(${scale}) translate(-690 -1040)`} opacity={(1 - q * 0.72) * (0.32 + i * 0.09)}>
                <rect x={420} y={770} width={540} height={540} fill="none" stroke={i % 2 ? GOLD : '#7B6848'} strokeWidth={5 - i * 0.45} />
                <rect x={448} y={798} width={484} height={484} fill="none" stroke={GOLD} strokeOpacity={0.25} strokeWidth={2} />
              </g>
            );
          })}
          <path d="M690 420 V760 M690 1320 V1460 M260 1040 H410 M970 1040 H1080" stroke={GOLD} strokeOpacity={0.35} strokeWidth={3} />
          <g transform="translate(600 920)">
            <rect width={180} height={240} fill={GOLD} />
            <polygon points="180,0 214,-32 214,208 180,240" fill="#84501F" />
            <text x={156} y={86} textAnchor="end" fill="#36220D" fontSize={26} fontFamily={fonts.cnHeavy}>2 号机</text>
            <text x={156} y={190} textAnchor="end" fill="#171006" fontSize={82} fontWeight={900} style={numberStyle(fonts.dinCond)}>+20</text>
          </g>
        </svg>
      </div>
    </div>
  );
};

const WorldD: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  if (t < 34.95) return <LedgerCollision t={t} fonts={fonts} />;
  if (t < 37.85) return <LedgerFlows t={t} fonts={fonts} />;
  if (t < 39.65) return <LedgerIngots t={t} fonts={fonts} />;
  return <TunnelCloseup t={t} fonts={fonts} />;
};

/* 世界 E：缺口撒入全天电价 → 全网张力兜底 → 锈色闭环 */
const SocializedGrid: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const reveal = OUT(invLerp(41.75, 42.55, t));
  const lineP = OUT(invLerp(43.00, 44.55, t));
  const users = Array.from({ length: 48 }, (_, i) => ({
    x: 90 + (i % 24) * 34.5,
    y: 1300 + Math.floor(i / 24) * 78 + (i % 3) * 8,
  }));
  return (
    <div style={{ ...fullStyle, background: `radial-gradient(ellipse at 50% 42%, #132535 0%, ${WORLD.dark.coldBg} 72%)` }}>
      <SceneHeading title="一个缺口，摊进全天" note="二十四格电价，连接全体用户" fonts={fonts} accent={CYAN} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
        <g opacity={0.30 + reveal * 0.45}>
          {Array.from({ length: 24 }, (_, cell) => {
            const col = cell % 6;
            const row = Math.floor(cell / 6);
            const sx = 72 + col * 136 + 62;
            const sy = 650 + row * 130 + 92;
            return Array.from({ length: 16 }, (_, j) => {
              const user = users[(cell * 7 + j * 3) % users.length];
              const bend = (user.x - sx) * 0.20;
              return (
                <path
                  key={`${cell}-${j}`}
                  d={`M${sx} ${sy} Q${sx + bend} ${(sy + user.y) / 2} ${user.x} ${user.y}`}
                  fill="none"
                  stroke={CYAN}
                  strokeWidth={0.72}
                  strokeOpacity={0.20}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - lineP}
                />
              );
            });
          })}
        </g>

        <g transform={`translate(540 500) scale(${lerp(1.25, 1, reveal)}) translate(-540 -500)`}>
          <path d="M476 450 L594 430 L626 508 L548 574 L460 532 Z" fill={GOLD} opacity={1 - invLerp(42.00, 42.60, t)} />
          <text x={590} y={418} textAnchor="end" fill={GOLD} fontSize={27} fontFamily={fonts.cnSub}>调节缺口</text>
        </g>

        {Array.from({ length: 24 }, (_, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          const x = 72 + col * 136;
          const y = 650 + row * 130;
          const shard = OUT(invLerp(41.90 + i / 60, 42.88 + i / 60, t));
          const shardX = lerp(540, x + 62, shard);
          const shardY = lerp(500, y + 50, shard);
          return (
            <g key={i}>
              <rect x={x} y={y} width={124} height={100} fill="#101E2A" stroke="#315066" strokeWidth={1.5} opacity={reveal} />
              <text x={x + 108} y={y + 34} textAnchor="end" fill="#7593A8" fontSize={22} style={numberStyle(fonts.dinBold)}>
                {String(i).padStart(2, '0')}
              </text>
              <g transform={`translate(${shardX} ${shardY}) rotate(${lerp(i * 19, 0, shard)}) scale(${lerp(1.8, 0.72, shard)})`}>
                <polygon points="-16,-10 18,-14 13,14 -12,10" fill={GOLD} />
                <line x1={-10} y1={0} x2={12} y2={0} stroke="#FFF0BD" strokeWidth={2} />
              </g>
            </g>
          );
        })}

        <g opacity={lineP}>
          {users.map((user, i) => (
            <g key={i}>
              <circle cx={user.x} cy={user.y} r={i % 4 === 0 ? 6 : 3.5} fill={i % 4 === 0 ? '#8DDDF0' : CYAN} />
              {i % 4 === 0 && <circle cx={user.x} cy={user.y} r={12} fill="none" stroke={CYAN} strokeOpacity={0.35} />}
            </g>
          ))}
          <text x={890} y={1450} textAnchor="end" fill="#92B7C9" fontSize={27} fontFamily={fonts.cnSub}>全体用户共同买单</text>
        </g>
      </svg>
    </div>
  );
};

const SafetyLoop: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = t - 45.65;
  const net = OUT(invLerp(45.65, 46.70, t));
  const loop = INOUT(invLerp(46.20, 48.30, t));
  const valveShake = Math.sin(local * 5.2) * 1.6 * (1 - invLerp(48.0, 49.4, t));
  return (
    <div style={{ ...fullStyle, background: `radial-gradient(ellipse at 50% 48%, #142838 0%, ${WORLD.dark.coldBg} 72%)` }}>
      <SceneHeading title="有人兜底，无人降本" note="故障阀门被全网张力稳稳托住" fonts={fonts} accent="#9B654A" />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={svgStyle}>
        <defs>
          <marker id="a3-loop-arrow" viewBox="0 0 12 12" refX={9} refY={6} markerWidth={12} markerHeight={12} orient="auto-start-reverse">
            <path d="M0 0 L12 6 L0 12 Z" fill="#A56B4D" />
          </marker>
          <radialGradient id="a3-valve-brass" cx="34%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#E2BD79" />
            <stop offset={0.48} stopColor="#9E743A" />
            <stop offset={1} stopColor="#45351F" />
          </radialGradient>
        </defs>

        {/* 多向张力线构成真正的承托网，而非装饰粒子。 */}
        <g opacity={net}>
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i / 36) * Math.PI * 2;
            const x = 540 + Math.cos(a) * 430;
            const y = 880 + Math.sin(a) * 440;
            const cx = 540 + Math.cos(a) * 100;
            const cy = 990 + Math.sin(a) * 50;
            return (
              <path
                key={i}
                d={`M${x.toFixed(1)} ${y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} 540 1010`}
                fill="none"
                stroke={CYAN}
                strokeWidth={1.2}
                strokeOpacity={0.26}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - net}
              />
            );
          })}
          {Array.from({ length: 7 }, (_, i) => (
            <ellipse key={i} cx={540} cy={940 + i * 18} rx={140 + i * 42} ry={36 + i * 12} fill="none" stroke={CYAN} strokeOpacity={0.18} strokeWidth={1.2} />
          ))}
        </g>

        <g transform={`rotate(${valveShake} 540 850)`} opacity={net}>
          <circle cx={540} cy={850} r={144} fill="#101B24" stroke="#5D6B6C" strokeWidth={12} />
          <polygon points="540,704 666,777 666,923 540,996 414,923 414,777" fill="url(#a3-valve-brass)" stroke="#D0AA64" strokeWidth={4} />
          <circle cx={540} cy={850} r={72} fill="#16232B" stroke="#B18B50" strokeWidth={9} />
          <g transform={`rotate(${-18 + valveShake} 540 850)`}>
            <rect x={522} y={688} width={36} height={324} rx={12} fill="#9E743A" />
            <rect x={378} y={832} width={324} height={36} rx={12} fill="#9E743A" />
            <circle cx={540} cy={850} r={30} fill="#D1AA64" />
          </g>
          <text x={620} y={1050} textAnchor="end" fill="#BDA777" fontSize={28} fontFamily={fonts.cnSub}>2 号机故障阀</text>
        </g>

        <path
          d="M540 444 A360 360 0 1 1 538 444"
          fill="none"
          stroke="#A56B4D"
          strokeWidth={12}
          strokeLinecap="round"
          markerEnd="url(#a3-loop-arrow)"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - loop}
        />
        <g fontFamily={fonts.cnSub} fontSize={31} fill="#C58A68" opacity={loop}>
          <text x={540} y={398} textAnchor="middle">缺口</text>
          <text x={884} y={930} textAnchor="end">全体买单</text>
          <text x={220} y={1190}>无人降本</text>
        </g>

        {/* 扳手刻意保持静止、黯淡，与持续承托的网线形成语义对照。 */}
        <g transform="translate(728 1110) rotate(-28)" opacity={0.34}>
          <path d="M18 0 C48 -16 84 -4 96 22 L64 30 L48 54 L58 76 C30 88 2 66 0 40 L116 232 L86 252 L-12 56 C-20 32 -8 10 18 0 Z" fill="#6B6C67" stroke="#9B654A" strokeWidth={4} />
          <circle cx={101} cy={224} r={16} fill="#0A111A" stroke="#9B654A" strokeWidth={4} />
        </g>
        <text x={890} y={1410} textAnchor="end" fill="#777C7C" fontSize={25} fontFamily={fonts.cnReg}>降本扳手 · 锈住</text>
      </svg>
    </div>
  );
};

const WorldE: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const crack = OUT(invLerp(49.70, 50.72, t));
  return (
    <div style={{ ...fullStyle, background: WORLD.dark.coldBg }}>
      {t < 45.65 ? <SocializedGrid t={t} fonts={fonts} /> : <SafetyLoop t={t} fonts={fonts} />}
      {t >= 49.70 && (
        <>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: WORLD.light.bg,
              clipPath: polarityWipeClip(0.045 * crack),
              transform: 'translateX(438px)',
              filter: 'drop-shadow(0 0 18px rgba(255,250,235,.95))',
              zIndex: 60,
              pointerEvents: 'none',
            }}
          />
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ ...svgStyle, zIndex: 61, pointerEvents: 'none' }}>
            <line
              x1={540}
              y1={lerp(940, 300, crack)}
              x2={540 + Math.tan((12 * Math.PI) / 180) * lerp(0, 1280, crack)}
              y2={lerp(940, 1580, crack)}
              stroke="#FFFDF4"
              strokeWidth={lerp(1, 7, crack)}
              opacity={0.84}
            />
          </svg>
        </>
      )}
    </div>
  );
};

export const Act03Scene: React.FC<Act03SceneProps> = ({ t, fonts, media, captionT, captions }) => {
  const time = Math.min(50.75, Math.max(0, t));
  const isLightWorld = time >= 18.85 && time < 31.90;
  const background = isLightWorld
    ? WORLD.light.bg
    : time >= 41.75
      ? WORLD.dark.coldBg
      : WORLD.dark.bg;

  return (
    <div style={{ ...fullStyle, background }} data-world={isLightWorld ? 'light' : 'dark'}>
      {time < 9.60 && <WorldA t={time} fonts={fonts} asset={media.scene3dA} />}
      {time >= 9.60 && time < 18.85 && <WorldB t={time} fonts={fonts} asset={media.scene3dA} />}
      {isLightWorld && <WorldC t={time} fonts={fonts} />}
      {time >= 31.90 && time < 41.75 && <WorldD t={time} fonts={fonts} />}
      {time >= 41.75 && <WorldE t={time} fonts={fonts} />}

      {(isLightWorld || time >= 31.90) && <PaperGrainOverlay mode={isLightWorld ? 'light' : 'dark'} />}
      <div style={{ position: 'absolute', inset: 0, zIndex: 200, pointerEvents: 'none' }}>
        <CaptionStrip
          t={captionT ?? time}
          cues={captions ?? ACT3_CAPTIONS}
          mode={isLightWorld ? 'light' : 'dark'}
          fonts={fonts}
        />
      </div>
    </div>
  );
};

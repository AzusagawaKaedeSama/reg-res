// v0010 清亮 3D 绿色科技风核心基础组件库：
// - FluidPlate：彻底解决 #1 & #27「所有视频不能停下来」+ #19 支持原生未补帧帧率播放，零静止零渐出卡死！
// - CleanGreenStage：清亮浅薄荷瓷白画布 + 极细翡翠几何网格（零暗沉、零脏噪点！）
// - CaptionStripV10：微信视频号/B站居中高清胶囊字幕（y=1472）
// - EntityIcons：高辨识度专业扁平矢量图标（火电/储能/工厂/水电/光伏/住宅/虚拟电厂，服务 #14 #21 #22）
// - ProfHeSummaryPlaceholder（#29）：何老师 1:1 圆形出镜实拍占位 + 同步互补字幕
// - SmartPowerLogoOutro（#28）：全新定制「智能用电网络」几何节点微网动态 Logo（零廉价扫光！）+ 论文完整信息与获取入口
import React from 'react';
import { Image, Video, useTime } from '@motionharness/sdk';
import { CX, FontPack, GT, H, STEADY_NUM_STYLE, W } from '../lib/tokens_v12';
import { CaptionCue } from '../lib/timeline_100x';
import { clamp01, EDITORIAL, INOUT, invLerp, lerp, OUT, smoothstep } from '../lib/motion';

export const FULL: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  overflow: 'hidden',
};

export const SVG_FULL: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: W,
  height: H,
  pointerEvents: 'none',
};

/** 陶瓷雾岩真实电网底板（带微弱持续网格漂移，消除纯图表死静帧） */
export const CleanGreenStage: React.FC<{
  gridOpacity?: number;
  radialTint?: string;
  children?: React.ReactNode;
}> = ({ gridOpacity = 1, radialTint = 'rgba(32, 116, 88, 0.05)', children }) => {
  const t = useTime();
  const gx = ((t * 6) % 72).toFixed(1);
  const gy = ((t * 3) % 72).toFixed(1);
  return (
    <div
      style={{
        ...FULL,
        background: `radial-gradient(ellipse at 50% 24%, ${radialTint} 0%, rgba(255,255,255,0) 62%), linear-gradient(180deg, ${GT.bgTop} 0%, ${GT.bgBot} 100%)`,
      }}
    >
      {gridOpacity > 0 && (
        <svg style={{ ...SVG_FULL, opacity: gridOpacity }} viewBox={`0 0 ${W} ${H}`}>
          <defs>
            <pattern id="gt-grid-72" width="72" height="72" patternUnits="userSpaceOnUse" patternTransform={`translate(${gx}, ${gy})`}>
              <path d="M 72 0 L 0 0 0 72" fill="none" stroke={GT.gridLine} strokeWidth="1" />
            </pattern>
          </defs>
          <rect width={W} height={H} fill="url(#gt-grid-72)" />
        </svg>
      )}
      {children}
    </div>
  );
};

/**
 * FluidPlate — 永动视频/3D序列播放器（#1 & #27 彻底消除任何起停静止帧，#19 支持未补帧原生帧率！）
 * 原理：
 * 1. 自动避开 AI 视频首尾减速区 [trimIn .. trimOut]；
 * 2. 若镜头总时长（含淡出）超过活跃区间，采用丝滑连续 ping-pong 或等速摊平，绝不撞墙停死！
 * 3. 同时叠加柔和匀速镜头推拉/平移（scale / pan），确保每一帧都在流动呼吸！
 */
export const FluidPlate: React.FC<{
  asset?: any;
  assets?: any[];
  localT: number;
  shotDur: number;
  clipDur?: number;
  trimIn?: number;
  trimOut?: number;
  mode?: 'stretch' | 'forward';
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  brightness?: number;
  saturate?: number;
  objectPosition?: string;
  style?: React.CSSProperties;
}> = ({
  asset,
  assets,
  localT,
  shotDur,
  clipDur = 6.50,
  trimIn = 0.22,
  trimOut = 0.26,
  zoomFrom = 1.0,
  zoomTo = 1.055,
  panXFrom = 0,
  panXTo = 0,
  brightness = 1.04,
  saturate = 1.05,
  objectPosition = '50% 50%',
  style,
}) => {
  const list = assets && assets.length > 0 ? assets : [asset];
  const n = list.length;
  const effTotal = Math.max(0.5, shotDur + 0.45);
  const segDur = effTotal / n;
  const xf = Math.min(0.45, segDur * 0.25);

  const usableStart = Math.max(0, trimIn);
  const usableEnd = Math.max(usableStart + 0.5, clipDur - trimOut);
  const span = usableEnd - usableStart;
  const u = Math.max(0, localT) / effTotal;
  const sc = lerp(zoomFrom, zoomTo, Math.min(1.15, u));
  const px = lerp(panXFrom, panXTo, Math.min(1.15, u));

  const rate = Math.min(1.0, span / Math.max(0.4, segDur + xf + 0.15));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        transform: `translateX(${px.toFixed(1)}px) scale(${sc.toFixed(4)})`,
        transformOrigin: '50% 50%',
        filter: `brightness(${brightness}) saturate(${saturate})`,
        ...style,
      }}
    >
      {list.map((curAsset, idx) => {
        const s0 = idx * segDur;
        const e0 = (idx + 1) * segDur;
        if (localT < s0 - xf || (idx < n - 1 && localT > e0 + xf)) return null;
        const segT = Math.max(0, localT - s0);
        const holdAt = Math.min(usableEnd, usableStart + segT * rate);
        const opacity = idx === 0 ? 1 : INOUT(invLerp(s0 - xf * 0.5, s0 + xf * 0.5, localT));
        return (
          <Video
            key={idx}
            asset={curAsset}
            holdAt={holdAt}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition,
              display: 'block',
              opacity,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * 清亮绿科居中字幕条（微信视频号 & B 站中轴 x=540, y=1472，零重叠、高对比）
 */
export const CaptionStripV10: React.FC<{
  t: number;
  cues: CaptionCue[];
  theme?: 'light' | 'dark';
  fonts: FontPack;
  hiddenRanges?: [number, number][];
}> = ({ t, cues, theme = 'light', fonts, hiddenRanges }) => {
  if (hiddenRanges?.some(([a, b]) => t >= a && t < b)) return null;
  const cue = cues.find((c) => t >= c.start && t < c.end);
  if (!cue) return null;

  const text = cue.text;
  const fadeIn = smoothstep(invLerp(cue.start, cue.start + 0.10, t));
  const fadeOut = 1 - smoothstep(invLerp(cue.end - 0.10, cue.end, t));
  const slideY = (1 - OUT(invLerp(cue.start, cue.start + 0.14, t))) * 6;
  const hl = cue.highlight && text.includes(cue.highlight) ? cue.highlight : undefined;
  const idx = hl ? text.indexOf(hl) : -1;
  const parts = hl ? [text.slice(0, idx), hl, text.slice(idx + hl.length)] : [text];
  const isLong = text.length > 21;

  const isLight = theme === 'light';
  const bg = isLight ? 'rgba(255, 255, 255, 0.88)' : 'rgba(9, 26, 21, 0.68)';
  const border = isLight ? '1px solid rgba(12, 150, 108, 0.18)' : '1px solid rgba(255, 255, 255, 0.16)';
  const ink = isLight ? GT.ink : '#F4FBF8';
  const hlColor = isLight ? GT.emerald : '#5BE8BA';

  return (
    <div
      style={{
        position: 'absolute',
        left: 54,
        top: 1472,
        width: 972,
        zIndex: 70,
        pointerEvents: 'none',
        opacity: fadeIn * fadeOut,
        transform: `translateY(${slideY.toFixed(1)}px)`,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'inline-block',
          maxWidth: 960,
          padding: '8px 24px',
          borderRadius: 999,
          background: bg,
          border,
          boxShadow: isLight
            ? '0 8px 26px rgba(13, 38, 32, 0.08)'
            : '0 8px 26px rgba(0, 0, 0, 0.32)',
          color: ink,
          fontFamily: fonts.cnSub,
          fontSize: 36,
          fontWeight: 700,
          lineHeight: '46px',
          letterSpacing: '0.02em',
          textAlign: 'center',
          ...STEADY_NUM_STYLE,
          whiteSpace: 'nowrap',
        }}
      >
        {parts.map((p, i) => (
          <span key={`${i}-${p}`} style={i === 1 && hl ? { color: hlColor } : undefined}>
            {p}
          </span>
        ))}
      </div>
    </div>
  );
};

/** 1.85× 真实官网政策截图光学放大镜（V12 融合） */
export const PolicyOpticalLoupeV12: React.FC<{
  src: any;
  docTitle: string;
  docYear: string;
  highlightLine: string;
  fx: number;
  fy: number;
  localF: number;
  durF: number;
  fonts: FontPack;
}> = ({ src, docTitle, docYear, highlightLine, fx, fy, localF, durF, fonts }) => {
  const enter = OUT(invLerp(6, 26, localF));
  const exit = 1 - invLerp(durF - 14, durF, localF);
  const loupeScale = lerp(0.84, 1.0, enter) * lerp(0.96, 1.0, exit);
  const loupeAlpha = clamp01(enter * exit);
  const lineReveal = OUT(invLerp(18, 38, localF));
  const loupeR = 230;
  const loupeCx = CX;
  const loupeCy = 700;
  const mag = 1.85;
  const imgX = loupeCx - fx * W * mag;
  const imgY = loupeCy - fy * H * mag;

  return (
    <div style={{ ...FULL, background: '#1A221F' }}>
      <Image
        asset={src}
        style={{
          width: W,
          height: H,
          objectFit: 'cover',
          filter: `brightness(${lerp(0.96, 0.45, loupeAlpha).toFixed(3)}) blur(${lerp(0, 4, loupeAlpha).toFixed(2)}px)`,
          transform: `scale(${lerp(1.0, 1.02, localF / Math.max(1, durF)).toFixed(4)})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: 150,
          padding: '18px 28px',
          borderRadius: 16,
          background: GT.surfaceGlass,
          backdropFilter: 'saturate(1.12) blur(10px)',
          border: `1px solid ${GT.hairline}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontFamily: fonts.cnSub, fontSize: 34, fontWeight: 700, color: GT.emerald, ...STEADY_NUM_STYLE }}>{docYear}</span>
        <span style={{ fontFamily: fonts.cnSub, fontSize: 32, fontWeight: 700, color: GT.ink }}>{docTitle}</span>
      </div>
      <div
        style={{
          position: 'absolute',
          left: loupeCx - loupeR,
          top: loupeCy - loupeR,
          width: loupeR * 2,
          height: loupeR * 2,
          borderRadius: '50%',
          overflow: 'hidden',
          opacity: loupeAlpha,
          transform: `scale(${loupeScale.toFixed(4)})`,
          boxShadow: '0 24px 60px rgba(10, 20, 16, 0.34)',
          border: `3px solid ${GT.emerald}`,
        }}
      >
        <Image
          asset={src}
          style={{
            position: 'absolute',
            left: imgX - (loupeCx - loupeR),
            top: imgY - (loupeCy - loupeR),
            width: W * mag,
            height: H * mag,
            maxWidth: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            boxShadow: `inset 0 0 0 14px rgba(42, 117, 158, 0.10), inset 0 0 0 6px rgba(32, 116, 88, ${(0.18 + 0.22 * lineReveal).toFixed(2)})`,
            pointerEvents: 'none',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 72,
          right: 72,
          top: loupeCy + loupeR + 34,
          padding: '18px 28px',
          borderRadius: 16,
          background: GT.surfaceGlass,
          backdropFilter: 'saturate(1.12) blur(10px)',
          border: `1px solid ${GT.hairline}`,
          opacity: loupeAlpha,
          textAlign: 'center',
        }}
      >
        <div style={{ fontFamily: fonts.cnSub, fontSize: 32, fontWeight: 700, color: GT.ink }}>{highlightLine}</div>
      </div>
    </div>
  );
};

export const TopActTag: React.FC<{
  label: string;
  theme?: 'light' | 'dark';
  opacity?: number;
  fonts: FontPack;
}> = () => null;

/* ========================================================================== */
/* 高辨识度专业扁平矢量主体 Icon（服务 #14 #21 #22，拒绝廉价圆圈或 emoji）         */
/* ========================================================================== */
export type EntityIconKind = 'thermal' | 'storage' | 'factory' | 'hydro' | 'pv' | 'home' | 'vpp';

export const EntityIcon: React.FC<{
  kind: EntityIconKind;
  x: number;
  y: number;
  size?: number;
  color: string;
}> = ({ kind, x, y, size = 56, color }) => {
  const s = size / 48;
  return (
    <g transform={`translate(${x - size * 0.5} ${y - size * 0.5}) scale(${s.toFixed(3)})`} fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
      {kind === 'thermal' && (
        <>
          {/* 双曲线冷却塔 + 厂房 */}
          <path d="M8 40 C12 29 12 20 10 11 H24 C22 20 22 29 26 40 Z" fill={`${color}18`} />
          <path d="M26 40 V24 H42 V40 Z" fill={`${color}12`} />
          <path d="M13 8 C14 5 18 5 19 8 M20 7 C22 4 26 5 26 8" strokeOpacity={0.75} />
          <line x1="5" y1="40" x2="44" y2="40" />
        </>
      )}
      {kind === 'storage' && (
        <>
          {/* 储能电池集装箱模块 + 闪电 */}
          <rect x="6" y="12" width="36" height="26" rx="4" fill={`${color}16`} />
          <path d="M14 12 V8 H20 V12 M28 12 V8 H34 V12" />
          <path d="M26 17 L19 26 H25 L22 34 L30 24 H24 Z" fill={color} stroke="none" />
        </>
      )}
      {kind === 'factory' && (
        <>
          {/* 锯齿工业厂房 + 排产烟囱 */}
          <path d="M6 40 V22 L16 15 V22 L26 15 V22 L36 15 V40 Z" fill={`${color}16`} />
          <path d="M36 40 V10 H42 V40" />
          <rect x="12" y="29" width="6" height="6" />
          <rect x="23" y="29" width="6" height="6" />
        </>
      )}
      {kind === 'hydro' && (
        <>
          {/* 拱坝 + 水位波纹 */}
          <path d="M6 12 H18 L24 38 H6 Z" fill={`${color}16`} />
          <path d="M20 18 C27 18 30 26 36 32" />
          <path d="M22 25 C28 25 32 32 38 37" />
          <path d="M6 39 C12 36 18 42 24 39 C30 36 36 42 42 39" />
        </>
      )}
      {kind === 'pv' && (
        <>
          {/* 斜向光伏矩阵 + 日照 */}
          <polygon points="8,34 15,18 40,18 33,34" fill={`${color}18`} />
          <line x1="12" y1="26" x2="36" y2="26" />
          <line x1="23" y1="18" x2="18" y2="34" />
          <line x1="31" y1="18" x2="26" y2="34" />
          <line x1="21" y1="34" x2="21" y2="41" />
          <line x1="14" y1="41" x2="28" y2="41" />
          <circle cx="11" cy="10" r="3.5" fill={color} stroke="none" />
        </>
      )}
      {kind === 'home' && (
        <>
          {/* 现代住宅建筑群 */}
          <path d="M8 40 V18 L18 11 L28 18 V40 Z" fill={`${color}15`} />
          <path d="M28 40 V23 H40 V40 Z" fill={`${color}10`} />
          <rect x="14" y="24" width="8" height="7" />
          <line x1="5" y1="40" x2="43" y2="40" />
        </>
      )}
      {kind === 'vpp' && (
        <>
          {/* 虚拟电厂多节点六边形聚合网络 */}
          <polygon points="24,6 39,15 39,33 24,42 9,33 9,15" fill={`${color}14`} />
          <circle cx="24" cy="24" r="4.5" fill={color} stroke="none" />
          <line x1="24" y1="19" x2="24" y2="9" />
          <line x1="28" y1="26" x2="37" y2="31" />
          <line x1="20" y1="26" x2="11" y2="31" />
          <circle cx="24" cy="8" r="2.5" fill={color} stroke="none" />
          <circle cx="38" cy="32" r="2.5" fill={color} stroke="none" />
          <circle cx="10" cy="32" r="2.5" fill={color} stroke="none" />
        </>
      )}
    </g>
  );
};

/* ========================================================================== */
/* #29 何光宇教授出镜总结占位段（16.5s：1:1 圆形画中画占位 + 互补同步字幕）       */
/* ========================================================================== */
export const ProfHeSummaryPlaceholder: React.FC<{
  t: number;
  dur: number;
  captions: CaptionCue[];
  fonts: FontPack;
}> = ({ t, dur, captions, fonts }) => {
  const enter = EDITORIAL(invLerp(0, 0.75, t));
  const exit = 1 - smoothstep(invLerp(dur - 0.55, dur, t));
  const ringRot = t * 14; // 柔和缓慢科技旋转外环，绝不静止！
  const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);

  // 底部 3 条互补观点提纲进度高亮（与字幕严格同步）
  const activeIdx = t < 5.8 ? 0 : t < 11.4 ? 1 : 2;
  const pillars = [
    { num: '01', title: '范式变革', desc: '破解安全 经济 绿色不可能三角' },
    { num: '02', title: '走深走实', desc: '多尺度衔接与市场主体培育' },
    { num: '03', title: '开放共创', desc: '让用电更满意 更灵活 更低碳' },
  ];

  return (
    <div style={{ ...FULL, opacity: exit }}>
      <CleanGreenStage radialTint="rgba(12, 150, 108, 0.11)">

        {/* 中央 1:1 圆形何老师实拍替换占位区（y=260..840，直径 520px） */}
        <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
          <g opacity={enter}>
            {/* 柔和呼吸外圈 + 旋转微刻轨道 */}
            <circle
              cx={CX}
              cy={545}
              r={284 + pulse * 6}
              fill="none"
              stroke={GT.emerald}
              strokeWidth={1.5}
              strokeOpacity={0.22 + pulse * 0.14}
            />
            <g transform={`rotate(${ringRot.toFixed(2)} ${CX} 545)`}>
              <circle
                cx={CX}
                cy={545}
                r={266}
                fill="none"
                stroke={GT.emerald}
                strokeWidth={2}
                strokeDasharray="18 14 4 14"
                strokeOpacity={0.55}
              />
            </g>
            {/* 1:1 圆形画面蒙版主体 */}
            <circle
              cx={CX}
              cy={545}
              r={246}
              fill="rgba(255,255,255,0.92)"
              stroke={GT.emerald}
              strokeWidth={3.5}
            />
            <circle
              cx={CX}
              cy={545}
              r={228}
              fill="rgba(220, 244, 234, 0.42)"
              stroke="rgba(12,150,108,0.28)"
              strokeWidth={1.5}
              strokeDasharray="6 6"
            />
            {/* 极简人像圆廓示意，方便后期对齐构图 */}
            <circle cx={CX} cy={492} r={54} fill="rgba(12,150,108,0.16)" stroke={GT.emerald} strokeWidth={2} />
            <path
              d={`M ${CX - 98} 635 C ${CX - 92} 572, ${CX + 92} 572, ${CX + 98} 635`}
              fill="rgba(12,150,108,0.12)"
              stroke={GT.emerald}
              strokeWidth={2}
            />
            <text
              x={CX}
              y={688}
              textAnchor="middle"
              fill={GT.emerald}
              fontFamily={fonts.cnSub}
              fontSize={22}
              letterSpacing={4}
            >
              何老师出镜圆形实拍占位区
            </text>
            <text
              x={CX}
              y={718}
              textAnchor="middle"
              fill={GT.ink3}
              fontFamily={fonts.dinMed}
              fontSize={18}
              letterSpacing={2}
            >
              CIRCLE VIDEO MASK 492 × 492 PX
            </text>
          </g>
        </svg>

        {/* 学者铭牌（y=865） */}
        <div
          style={{
            position: 'absolute',
            left: 60,
            width: 960,
            top: 862,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: enter,
            transform: `translateY(${lerp(16, 0, enter).toFixed(1)}px)`,
          }}
        >
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 44, color: GT.ink, letterSpacing: '0.14em', paddingLeft: '0.14em' }}>
            何光宇 教授
          </div>
          <div style={{ marginTop: 10, fontFamily: fonts.cnReg, fontSize: 24, color: GT.ink2, letterSpacing: '0.08em' }}>
            上海交通大学 电气工程学院 博士生导师
          </div>
        </div>

        {/* 三条极简横线提纲（无 AI 圆角框！y=1010..1330，随何老师 3 句发言逐条亮起） */}
        <div
          style={{
            position: 'absolute',
            left: 110,
            width: 860,
            top: 1015,
            display: 'flex',
            flexDirection: 'column',
            gap: 24,
            opacity: enter,
          }}
        >
          {pillars.map((it, idx) => {
            const active = idx === activeIdx;
            const past = idx < activeIdx;
            return (
              <div
                key={it.num}
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: 22,
                  paddingBottom: 18,
                  borderBottom: `1.5px solid ${active ? GT.emerald : GT.hairline}`,
                  opacity: active ? 1 : past ? 0.62 : 0.34,
                  transition: 'none',
                }}
              >
                <span style={{ fontFamily: fonts.dinBlack, fontSize: 28, color: active ? GT.emerald : GT.ink3, ...STEADY_NUM_STYLE }}>
                  {it.num}
                </span>
                <span style={{ fontFamily: fonts.cnHeavy, fontSize: 30, color: GT.ink, minWidth: 132 }}>
                  {it.title}
                </span>
                <span style={{ fontFamily: fonts.cnReg, fontSize: 25, color: GT.ink2 }}>
                  {it.desc}
                </span>
              </div>
            );
          })}
        </div>

        <CaptionStripV10 t={t} cues={captions} theme="light" fonts={fonts} />
      </CleanGreenStage>
    </div>
  );
};

/* ========================================================================== */
/* #28 全新定制「智能用电网络」极简几何动态 Logo + 论文信息与获取方式定版（7.5s） */
/* 零廉价扫光！节点脉冲生长 -> 双层六边形微网咬合 -> 完整论文题名/刊期/DOI/二维码  */
/* ========================================================================== */
const HEX_NODES = Array.from({ length: 6 }, (_, i) => {
  const rad = ((i * 60 - 90) * Math.PI) / 180;
  return {
    ox: Math.cos(rad) * 108,
    oy: Math.sin(rad) * 108,
    ix: Math.cos(rad + Math.PI / 6) * 58,
    iy: Math.sin(rad + Math.PI / 6) * 58,
  };
});

/* 真实可扫描二维码矩阵（目标：https://doi.org/10.7500/AEPS20250630021，31×31 含 1 格静区） */
const DOI_QR_ROWS = [
  '0000000000000000000000000000000',
  '0111111100001110011010011111110',
  '0100000101000001111010010000010',
  '0101110100110111011001010111010',
  '0101110100011111101010010111010',
  '0101110101001001000001010111010',
  '0100000100011110001110010000010',
  '0111111101010101010101011111110',
  '0000000000010111011110000000000',
  '0101010100011101110101000100100',
  '0010011010010101100110110010010',
  '0101111101110110011000100001110',
  '0010011000111000101111010100100',
  '0101000100001100011101110010110',
  '0110010011100010100111011010010',
  '0110111110011001101100011110110',
  '0100110010101111110111111110100',
  '0110100101111001110101110010110',
  '0001110001101101001010110011010',
  '0101111101110110010101111000110',
  '0010000000001100101010010110100',
  '0100100100111100010101111100000',
  '0000000001010110101101000101110',
  '0111111100010101010101010110110',
  '0100000100010111100011000110010',
  '0101110101010001011011111100100',
  '0101110100100111001001101101100',
  '0101110101000100010111001110010',
  '0100000100101001001110101000100',
  '0111111101001101011110011100110',
  '0000000000000000000000000000000',
];

const DOI_QR_PATH = (() => {
  const parts: string[] = [];
  for (let r = 0; r < DOI_QR_ROWS.length; r++) {
    const row = DOI_QR_ROWS[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '1') {
        parts.push(`M${c},${r}h1v1h-1z`);
      }
    }
  }
  return parts.join('');
})();

export const SmartPowerLogoOutro: React.FC<{
  t: number;
  dur: number;
  fonts: FontPack;
}> = ({ t, dur, fonts }) => {
  const ringP = OUT(invLerp(0.15, 1.45, t));
  const linkP = INOUT(invLerp(0.55, 1.95, t));
  const coreP = OUT(invLerp(1.20, 2.15, t));
  const brandIn = EDITORIAL(invLerp(1.65, 2.60, t));
  const paperIn = EDITORIAL(invLerp(2.35, 3.35, t));
  const qrIn = EDITORIAL(invLerp(3.05, 3.95, t));
  const slowSpin = t * 6.5; // 极缓慢精密呼吸旋转，绝不静止！
  const pulseWave = (t * 0.65) % 1;
  const endHold = 1; // 保持明亮体面收尾
  void dur;

  const LOGO_CY = 460;
  const outerPoly = HEX_NODES.map((n) => `${(CX + n.ox).toFixed(1)},${(LOGO_CY + n.oy).toFixed(1)}`).join(' ');
  const innerPoly = HEX_NODES.map((n) => `${(CX + n.ix).toFixed(1)},${(LOGO_CY + n.iy).toFixed(1)}`).join(' ');

  return (
    <div style={{ ...FULL, opacity: endHold }}>
      <CleanGreenStage radialTint="rgba(14, 159, 116, 0.14)">
        <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
          {/* 外圈细腻能量波纹（持续脉冲，绝不静止） */}
          <circle
            cx={CX}
            cy={LOGO_CY}
            r={118 + pulseWave * 74}
            fill="none"
            stroke={GT.emerald}
            strokeWidth={1.6}
            strokeOpacity={(1 - pulseWave) * 0.28 * coreP}
          />

          {/* 旋转外围精密微刻度环 */}
          <g transform={`rotate(${slowSpin.toFixed(2)} ${CX} ${LOGO_CY})`} opacity={ringP * 0.55}>
            <circle
              cx={CX}
              cy={LOGO_CY}
              r={142}
              fill="none"
              stroke={GT.emerald}
              strokeWidth={1.2}
              strokeDasharray="4 10"
            />
          </g>

          {/* 双层六边形「智能用电网络」几何拓扑徽标 */}
          <g opacity={ringP}>
            {/* 外层翡翠绿六边形主框 */}
            <polygon
              points={outerPoly}
              fill="rgba(12, 150, 108, 0.06)"
              stroke={GT.emerald}
              strokeWidth={3.6}
              strokeLinejoin="round"
              strokeDasharray={660}
              strokeDashoffset={(660 * (1 - ringP)).toFixed(1)}
            />
            {/* 内层科技青蓝交错六边形（咬合结构） */}
            <polygon
              points={innerPoly}
              fill="rgba(14, 119, 174, 0.08)"
              stroke={GT.thermalBlue}
              strokeWidth={2.4}
              strokeLinejoin="round"
              strokeDasharray={360}
              strokeDashoffset={(360 * (1 - linkP)).toFixed(1)}
            />
            {/* 中心枢纽向外 6 节点的双向能源连线 + 脉冲粒子 */}
            {HEX_NODES.map((n, idx) => {
              const ex = CX + n.ox * linkP;
              const ey = LOGO_CY + n.oy * linkP;
              const dotU = ((t * 0.8 + idx * 0.16) % 1);
              const px = lerp(CX, CX + n.ox, dotU);
              const py = lerp(LOGO_CY, LOGO_CY + n.oy, dotU);
              return (
                <g key={idx}>
                  <line x1={CX} y1={LOGO_CY} x2={ex} y2={ey} stroke={idx % 2 === 0 ? GT.emerald : GT.thermalBlue} strokeWidth={2.0} strokeOpacity={0.72} />
                  {linkP > 0.9 && (
                    <circle cx={px} cy={py} r={3.6} fill={idx % 2 === 0 ? GT.emeraldBright : GT.thermalBlue} opacity={0.85} />
                  )}
                  <circle cx={CX + n.ox} cy={LOGO_CY + n.oy} r={8.5 * ringP} fill="#FFFFFF" stroke={idx % 2 === 0 ? GT.emerald : GT.thermalBlue} strokeWidth={3} />
                </g>
              );
            })}
            {/* 核心动态能量核（智能用电双折脉冲符） */}
            <circle cx={CX} cy={LOGO_CY} r={26 * coreP} fill={GT.emerald} />
            <path
              d={`M ${CX + 4} ${LOGO_CY - 13} L ${CX - 7} ${LOGO_CY + 2} H ${CX + 2} L ${CX - 4} ${LOGO_CY + 13} L ${CX + 8} ${LOGO_CY - 2} H ${CX - 1} Z`}
              fill="#FFFFFF"
              opacity={coreP}
            />
          </g>
        </svg>

        {/* 品牌主标：智能用电网络（y=640） */}
        <div
          style={{
            position: 'absolute',
            left: 60,
            width: 960,
            top: 642,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: brandIn,
            transform: `translateY(${lerp(18, 0, brandIn).toFixed(1)}px)`,
          }}
        >
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 58, color: GT.ink, letterSpacing: '0.16em', paddingLeft: '0.16em' }}>
            智能用电网络
          </div>
          <div style={{ marginTop: 10, fontFamily: fonts.dinMed, fontSize: 20, color: GT.emerald, letterSpacing: '0.26em', paddingLeft: '0.26em' }}>
            SMART POWER CONSUMPTION NETWORK
          </div>
          <div style={{ marginTop: 14, fontFamily: fonts.cnSub, fontSize: 25, color: GT.ink2, letterSpacing: '0.10em' }}>
            上海交通大学 何光宇教授团队
          </div>
        </div>

        {/* 重点突出：论文题名、刊期、DOI 与原文获取方式（y=860..1460） */}
        <div
          style={{
            position: 'absolute',
            left: 88,
            width: 904,
            top: 868,
            borderTop: `2px solid ${GT.emerald}`,
            borderBottom: `1.5px solid ${GT.hairline}`,
            paddingTop: 34,
            paddingBottom: 34,
            opacity: paperIn,
            transform: `translateY(${lerp(20, 0, paperIn).toFixed(1)}px)`,
          }}
        >
          <div style={{ fontFamily: fonts.cnSub, fontSize: 22, color: GT.emerald, letterSpacing: '0.22em', marginBottom: 14 }}>
            核心成果论文 FEATURED PAPER
          </div>
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 38, color: GT.ink, lineHeight: 1.38 }}>
            《以调节责任促内生安全：新型电力市场范式探索》
          </div>
          <div style={{ marginTop: 16, fontFamily: fonts.cnReg, fontSize: 24, color: GT.ink2, lineHeight: 1.6 }}>
            何光宇｜《电力系统自动化》 2026 年 第 50 卷 第 9 期
          </div>
          <div style={{ marginTop: 8, fontFamily: fonts.dinMed, fontSize: 22, color: GT.thermalBlue, letterSpacing: '0.04em', ...STEADY_NUM_STYLE }}>
            DOI: 10.7500/AEPS20250630021
          </div>
          <div style={{ marginTop: 12, fontFamily: fonts.cnReg, fontSize: 21, color: GT.ink3 }}>
            系列研究：《适应新型电力系统的电力互替品市场》（一）至（七）
          </div>
        </div>

        {/* 原文获取方式强调栏 + 简洁几何二维码位（y=1245..1480） */}
        <div
          style={{
            position: 'absolute',
            left: 88,
            width: 904,
            top: 1248,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            opacity: qrIn,
            transform: `translateY(${lerp(16, 0, qrIn).toFixed(1)}px)`,
          }}
        >
          <div style={{ flex: 1, paddingRight: 32 }}>
            <div style={{ fontFamily: fonts.cnHeavy, fontSize: 30, color: GT.ink, marginBottom: 10 }}>
              论文原文获取方式
            </div>
            <div style={{ fontFamily: fonts.cnReg, fontSize: 23, color: GT.ink2, lineHeight: 1.55 }}>
              1. 检索期刊官网 <span style={{ fontFamily: fonts.dinBold, color: GT.emerald }}>aeps-info.com</span> 或中国知网
            </div>
            <div style={{ fontFamily: fonts.cnReg, fontSize: 23, color: GT.ink2, lineHeight: 1.55 }}>
              2. 扫描右侧二维码直达原文与完整系列论文
            </div>
          </div>

          {/* 100% 真实可扫码的 DOI 二维码（直达 https://doi.org/10.7500/AEPS20250630021） */}
          <div
            style={{
              width: 178,
              height: 178,
              background: '#FFFFFF',
              border: `2px solid ${GT.emerald}`,
              borderRadius: 14,
              padding: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 10px 28px rgba(12, 150, 108, 0.12)',
            }}
          >
            <svg width="136" height="136" viewBox="0 0 31 31" shapeRendering="crispEdges">
              <rect width="31" height="31" fill="#FFFFFF" />
              <path d={DOI_QR_PATH} fill={GT.ink} />
            </svg>
            <div style={{ marginTop: 4, fontFamily: fonts.dinMed, fontSize: 13, color: GT.emerald, letterSpacing: '0.08em' }}>
              SCAN DOI 原文
            </div>
          </div>
        </div>
      </CleanGreenStage>
    </div>
  );
};

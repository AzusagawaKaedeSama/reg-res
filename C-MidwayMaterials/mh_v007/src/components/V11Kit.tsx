// v0011 真实绿科 S 级核心基础组件库
// 严格执行：1.0x 前向不倒放 ForwardPlateV11、真果冻玻璃 V11Glass、1.85x 真实政策光学放大镜、
// 单一坐标轴图表框、仅有擦除/扫光两种 MG 转场、视听同位字幕避让、零中点符号
import React from 'react';
import { Video } from '@motionharness/sdk';
import { CX, FontPack, H, SAFE_V11, STEADY_NUM_STYLE, V11_PAL, V11_TYPE, W } from '../lib/tokens_v11';
import { CaptionCue } from '../lib/timeline_100x';
import { clamp01, EDITORIAL, invLerp, lerp, OUT } from '../lib/motion';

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

/** 真实电网陶瓷雾岩底板（92%→84% 亮度渐变，工程绿仅作微弱网格点缀） */
export const CleanRealStage: React.FC<{
  gridOpacity?: number;
  children?: React.ReactNode;
}> = ({ gridOpacity = 0.75, children }) => (
  <div style={{ ...FULL, background: V11_PAL.bgGradient }}>
    {gridOpacity > 0 && (
      <svg style={{ ...SVG_FULL, opacity: gridOpacity }} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <pattern id="v11-grid-72" width="72" height="72" patternUnits="userSpaceOnUse">
            <path d="M 72 0 L 0 0 0 72" fill="none" stroke={V11_PAL.gridLine} strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#v11-grid-72)" />
      </svg>
    )}
    {children}
  </div>
);

/** 真果冻玻璃浮层（仅用于曲线/网格/渲染之上，禁止 5px 阴影与彩色粗框） */
export const V11Glass: React.FC<{
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ style, children }) => (
  <div
    style={{
      background: V11_PAL.surfaceGlass,
      backdropFilter: 'saturate(1.12) blur(10px)',
      WebkitBackdropFilter: 'saturate(1.12) blur(10px)',
      border: `1px solid ${V11_PAL.surfaceGlassStroke}`,
      borderBottom: `1.5px solid rgba(32, 48, 43, 0.14)`,
      borderRadius: 18,
      ...style,
    }}
  >
    {children}
  </div>
);

/**
 * ForwardPlateV11 — 1.0x 纯前向播放器（零倒放、零 ping-pong、零变速拖拽）
 */
export const ForwardPlateV11: React.FC<{
  asset: any;
  localT: number;
  shotDur: number;
  clipDur?: number;
  trimIn?: number;
  trimOut?: number;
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
  localT,
  shotDur,
  clipDur = 5.9,
  trimIn = 0.25,
  trimOut = 0.25,
  zoomFrom = 1.0,
  zoomTo = 1.045,
  panXFrom = 0,
  panXTo = 0,
  brightness = 1.0,
  saturate = 1.0,
  objectPosition = 'center center',
  style,
}) => {
  const safeMax = Math.max(trimIn + 0.1, clipDur - trimOut);
  const videoTime = Math.min(safeMax, trimIn + Math.max(0, localT));
  const p = clamp01(localT / Math.max(0.05, shotDur));
  const scale = lerp(zoomFrom, zoomTo, p);
  const tx = lerp(panXFrom, panXTo, p);

  return (
    <div style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'hidden', ...style }}>
      <Video
        asset={asset}
        holdAt={videoTime}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition,
          transform: `translateX(${tx.toFixed(1)}px) scale(${scale.toFixed(4)})`,
          filter: `brightness(${brightness}) saturate(${saturate})`,
        }}
      />
    </div>
  );
};

/** 仅允许两种 MG 转场：擦除遮罩 (wipe) 与 轻柔扫光 (sweep) */
export const MgTransitionV11: React.FC<{
  kind: 'wipe' | 'sweep';
  progress: number; // 0..1
  children: React.ReactNode;
}> = ({ kind, progress, children }) => {
  const k = EDITORIAL(clamp01(progress));
  if (kind === 'wipe') {
    const pct = ((1 - k) * 100).toFixed(2);
    return (
      <div style={{ ...FULL, clipPath: `inset(0 0 ${pct}% 0)` }}>
        {children}
      </div>
    );
  }
  const sweepY = lerp(-240, H + 240, k);
  return (
    <div style={{ ...FULL, opacity: invLerp(0, 0.35, k) }}>
      {children}
      {k > 0.02 && k < 0.96 && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: sweepY,
            height: 220,
            background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(242,244,241,0.34) 50%, rgba(255,255,255,0) 100%)',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};

/** 真实官网政策截图 + 1.85x 光学放大镜（阻尼弹入，背景暗化 55% + 4px 模糊，+12f 绿线标注，外环 r>0.85 色散） */
export const PolicyOpticalLoupeV11: React.FC<{
  src: string;
  docTitle: string;
  docYear: string;
  highlightLine: string;
  fx: number; // 焦点比例 X 0..1
  fy: number; // 焦点比例 Y 0..1
  localF: number;
  durF: number;
  fonts: FontPack;
}> = ({ src, docTitle, docYear, highlightLine, fx, fy, localF, durF, fonts }) => {
  const enter = OUT(invLerp(6, 26, localF));
  const exit = 1 - invLerp(durF - 14, durF, localF);
  const loupeScale = lerp(0.84, 1.0, enter) * lerp(0.96, 1.0, exit);
  const loupeAlpha = clamp01(enter * exit);
  const lineReveal = OUT(invLerp(18, 38, localF)); // +12f 后绿线划过

  const loupeR = 230;
  const loupeCx = CX;
  const loupeCy = 700;
  const mag = 1.85;
  // 图片满屏 1080×1920，焦点在 (fx*W, fy*H)，放大后将其对齐至镜心 (loupeCx, loupeCy)
  const imgX = loupeCx - fx * W * mag;
  const imgY = loupeCy - fy * H * mag;

  return (
    <div style={{ ...FULL, background: '#1A221F' }}>
      {/* 背景真实官网页面（放大镜出现时暗化 55% + 4px 模糊） */}
      <img
        src={src}
        alt={docTitle}
        style={{
          width: W,
          height: H,
          objectFit: 'cover',
          filter: `brightness(${lerp(0.96, 0.45, loupeAlpha).toFixed(3)}) blur(${lerp(0, 4, loupeAlpha).toFixed(2)}px)`,
          transform: `scale(${lerp(1.0, 1.02, localF / Math.max(1, durF)).toFixed(4)})`,
        }}
      />

      {/* 顶部极简文件年份与文号（不超过 24 字，零中点） */}
      <V11Glass
        style={{
          position: 'absolute',
          left: SAFE_V11.left,
          right: SAFE_V11.left,
          top: SAFE_V11.top,
          padding: '18px 26px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightBold, color: V11_PAL.engGreen, ...STEADY_NUM_STYLE }}>
          {docYear}
        </span>
        <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink }}>
          {docTitle}
        </span>
      </V11Glass>

      {/* 1.85× 光学放大镜圆窗 */}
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
          border: `3px solid ${V11_PAL.engGreen}`,
        }}
      >
        <img
          src={src}
          alt=""
          style={{
            position: 'absolute',
            left: imgX - (loupeCx - loupeR),
            top: imgY - (loupeCy - loupeR),
            width: W * mag,
            height: H * mag,
            maxWidth: 'none',
          }}
        />
        {/* 镜心工程绿下划线标注 */}
        <div
          style={{
            position: 'absolute',
            left: 56,
            right: 56,
            top: loupeR + 36,
            height: 6,
            background: V11_PAL.engGreen,
            borderRadius: 3,
            transformOrigin: 'left center',
            transform: `scaleX(${lineReveal.toFixed(4)})`,
          }}
        />
        {/* 外环 r > 0.85 轻微光学色散 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            boxShadow: 'inset 0 0 0 14px rgba(59, 116, 158, 0.10), inset 0 0 0 6px rgba(36, 116, 90, 0.16)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* 放大镜下方要点摘录 */}
      <V11Glass
        style={{
          position: 'absolute',
          left: SAFE_V11.left,
          right: SAFE_V11.left,
          top: loupeCy + loupeR + 36,
          padding: '20px 28px',
          opacity: loupeAlpha,
          textAlign: 'center',
        }}
      >
        <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
          {highlightLine}
        </div>
      </V11Glass>
    </div>
  );
};

/** 专业单坐标轴图表框架（明确 X/Y 单位，无截断，无中点符号） */
export const AxisChartFrameV11: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  xLabel: string;
  yLabel: string;
  xTicks?: string[];
  fonts: FontPack;
  children?: React.ReactNode;
}> = ({ x, y, w, h, xLabel, yLabel, xTicks = ['00:00', '06:00', '12:00', '18:00', '24:00'], fonts, children }) => (
  <g>
    {/* 水平网格 */}
    {[0.25, 0.5, 0.75, 1].map((r, i) => (
      <line
        key={i}
        x1={x}
        y1={y + h * (1 - r)}
        x2={x + w}
        y2={y + h * (1 - r)}
        stroke={V11_PAL.gridLine}
        strokeWidth={1.5}
      />
    ))}
    {/* Y 轴与 X 轴 */}
    <line x1={x} y1={y} x2={x} y2={y + h} stroke={V11_PAL.hairline} strokeWidth={2} />
    <line x1={x} y1={y + h} x2={x + w} y2={y + h} stroke={V11_PAL.hairline} strokeWidth={2} />
    <text x={x + 8} y={y - 12} fill={V11_PAL.ink2} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis} fontWeight={V11_TYPE.weightMed}>
      {yLabel}
    </text>
    <text x={x + w} y={y + h + 64} textAnchor="end" fill={V11_PAL.ink2} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis} fontWeight={V11_TYPE.weightMed}>
      {xLabel}
    </text>
    {xTicks.map((tk, idx) => {
      const tx = x + (idx / Math.max(1, xTicks.length - 1)) * w;
      return (
        <text
          key={tk}
          x={tx}
          y={y + h + 28}
          textAnchor={idx === 0 ? 'start' : idx === xTicks.length - 1 ? 'end' : 'middle'}
          fill={V11_PAL.ink3}
          fontFamily={fonts.cnSub}
          fontSize={V11_TYPE.axis}
          style={STEADY_NUM_STYLE}
        >
          {tk}
        </text>
      );
    })}
    {children}
  </g>
);

/** 简洁电网主体矢量图标 */
export const EntityIconV11: React.FC<{
  kind: 'thermal' | 'storage' | 'factory' | 'pv' | 'wind' | 'hydro' | 'vpp' | 'user';
  size?: number;
  color?: string;
}> = ({ kind, size = 56, color }) => {
  const c =
    color ??
    (kind === 'thermal'
      ? V11_PAL.thermalBlue
      : kind === 'storage' || kind === 'vpp'
        ? V11_PAL.engGreen
        : kind === 'factory'
          ? V11_PAL.factoryViolet
          : kind === 'pv'
            ? V11_PAL.pvAmber
            : V11_PAL.ink);

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {kind === 'thermal' && (
        <>
          <path d="M12 52V28h16l4 8h20v16H12z" stroke={c} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M18 28V14h8v14M34 36V20h8v16" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
      {kind === 'storage' && (
        <>
          <rect x="14" y="16" width="36" height="36" rx="6" stroke={c} strokeWidth="3.2" />
          <path d="M24 10h16v6H24zM34 26l-7 10h7l-2 9 8-11h-7l1-8z" fill={c} />
        </>
      )}
      {kind === 'factory' && (
        <>
          <path d="M10 52V28l14 8V28l14 8V16h16v36H10z" stroke={c} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M20 44h6M32 44h6" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
      {kind === 'pv' && (
        <>
          <circle cx="44" cy="18" r="7" stroke={c} strokeWidth="3.2" />
          <path d="M10 48l10-18h26l8 18H10z" stroke={c} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M24 30l-4 18M36 30l2 18" stroke={c} strokeWidth="2.6" />
        </>
      )}
      {kind === 'wind' && (
        <>
          <path d="M32 28v26M22 54h20" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="32" cy="26" r="4" fill={c} />
          <path d="M32 22V8M35 28l12 7M29 28l-12 7" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
      {kind === 'hydro' && (
        <>
          <path d="M12 18h14l10 34H12V18z" stroke={c} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M34 38c6 0 8 8 18 8M36 48c5 0 7 4 16 4" stroke={c} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
      {kind === 'vpp' && (
        <>
          <circle cx="32" cy="16" r="6" stroke={c} strokeWidth="3.2" />
          <circle cx="16" cy="46" r="6" stroke={c} strokeWidth="3.2" />
          <circle cx="48" cy="46" r="6" stroke={c} strokeWidth="3.2" />
          <path d="M28 21l-9 19M36 21l9 19M22 46h20" stroke={c} strokeWidth="3" />
        </>
      )}
      {kind === 'user' && (
        <>
          <path d="M12 30L32 14l20 16v22H12V30z" stroke={c} strokeWidth="3.2" strokeLinejoin="round" />
          <rect x="26" y="36" width="12" height="16" stroke={c} strokeWidth="3" />
        </>
      )}
    </svg>
  );
};

/** 视听同位智能字幕条：当画面大字已承载同一语义时（hiddenRanges），自动隐藏底部重复胶囊 */
export const CaptionStripV11: React.FC<{
  cues: CaptionCue[];
  localT: number;
  hiddenRanges?: Array<[number, number]>;
  fonts: FontPack;
  darkBg?: boolean;
}> = ({ cues, localT, hiddenRanges = [], fonts, darkBg = false }) => {
  const isHidden = hiddenRanges.some(([s, e]) => localT >= s && localT <= e);
  if (isHidden) return null;

  const active = cues.find((c) => localT >= c.start && localT <= c.end);
  if (!active) return null;

  const cleanText = active.text.replace(/\u00B7/g, ' ');
  return (
    <div
      style={{
        position: 'absolute',
        left: SAFE_V11.left,
        right: SAFE_V11.left,
        top: SAFE_V11.captionY,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: '14px 28px',
          borderRadius: 14,
          background: darkBg ? 'rgba(18, 28, 25, 0.72)' : V11_PAL.surfaceGlass,
          backdropFilter: 'saturate(1.12) blur(10px)',
          WebkitBackdropFilter: 'saturate(1.12) blur(10px)',
          border: `1px solid ${darkBg ? 'rgba(244,247,245,0.16)' : V11_PAL.surfaceGlassStroke}`,
          fontFamily: fonts.cnSub,
          fontSize: 40,
          fontWeight: V11_TYPE.weightMed,
          color: darkBg ? V11_PAL.dawnInk : V11_PAL.ink,
          textAlign: 'center',
          lineHeight: 1.38,
        }}
      >
        {cleanText}
      </div>
    </div>
  );
};

/** 何老师 13.5s 圆形出镜总结占位 */
export const ProfHeSummaryV11: React.FC<{
  localT: number;
  dur: number;
  fonts: FontPack;
}> = ({ localT, dur, fonts }) => {
  const enter = OUT(invLerp(0, 0.65, localT));
  const exit = 1 - invLerp(dur - 0.5, dur, localT);
  const alpha = clamp01(enter * exit);

  const lines = [
    { s: 0.0, e: 4.5, t: '电力平衡这道题 正在让更多人一起解' },
    { s: 4.5, e: 9.2, t: '调节责任写进每一份电力互替品' },
    { s: 9.2, e: 13.5, t: '内生安全 就在每一次市场出清里' },
  ];
  const curLine = lines.find((l) => localT >= l.s && localT <= l.e)?.t ?? '';

  return (
    <CleanRealStage>
      <div
        style={{
          ...FULL,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: alpha,
          paddingBottom: 180,
        }}
      >
        <div
          style={{
            width: 440,
            height: 440,
            borderRadius: '50%',
            border: `2px dashed rgba(36, 116, 90, 0.42)`,
            background: 'rgba(242, 244, 241, 0.65)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
            何光宇 教授
          </div>
          <div style={{ marginTop: 14, fontFamily: fonts.cnSub, fontSize: V11_TYPE.axis, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>
            出镜总结预留机位
          </div>
        </div>
        {curLine && (
          <V11Glass style={{ marginTop: 56, padding: '18px 34px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink }}>
              {curLine}
            </div>
          </V11Glass>
        )}
      </div>
    </CleanRealStage>
  );
};

/** 真实感智能用电网络 Logo 尾版 + 论文信息 + DOI 二维码（零中点符号） */
export const SmartPowerLogoOutroV11: React.FC<{
  localT: number;
  dur: number;
  fonts: FontPack;
}> = ({ localT, dur, fonts }) => {
  const k = OUT(invLerp(0, 1.1, localT));
  const pulse = 0.5 + 0.5 * Math.sin(localT * 3.2);
  void dur;

  // 7x7 确定性微网 QR 矩阵
  const qrPattern = [
    '1110111',
    '1010101',
    '1111111',
    '0101010',
    '1110110',
    '1011011',
    '1110101',
  ];

  return (
    <CleanRealStage>
      <div
        style={{
          ...FULL,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: `0 ${SAFE_V11.left}px 160px`,
          opacity: k,
        }}
      >
        {/* 几何微网节点 Logo */}
        <svg width="240" height="240" viewBox="0 0 240 240" fill="none">
          <circle cx="120" cy="120" r={88 * k} stroke={V11_PAL.engGreen} strokeWidth="2.5" strokeDasharray="8 8" opacity={0.45 + 0.25 * pulse} />
          <path d="M120 42 L188 158 L52 158 Z" stroke={V11_PAL.ink} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M120 42 L120 120 M188 158 L120 120 M52 158 L120 120" stroke={V11_PAL.engGreen} strokeWidth="3.2" />
          <circle cx="120" cy="42" r="10" fill={V11_PAL.engGreen} />
          <circle cx="188" cy="158" r="10" fill={V11_PAL.thermalBlue} />
          <circle cx="52" cy="158" r="10" fill={V11_PAL.factoryViolet} />
          <circle cx="120" cy="120" r={13 + 3 * pulse} fill={V11_PAL.engGreen} />
        </svg>

        <div style={{ marginTop: 28, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink, textAlign: 'center' }}>
          上海交通大学 智能用电网络实验室
        </div>
        <div style={{ marginTop: 18, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.engGreen, textAlign: 'center' }}>
          《以调节责任促内生安全：新型电力市场范式探索》
        </div>

        <V11Glass style={{ marginTop: 34, padding: '22px 30px', display: 'flex', alignItems: 'center', gap: 26 }}>
          <svg width="110" height="110" viewBox="0 0 70 70">
            {qrPattern.map((row, ry) =>
              row.split('').map((cell, rx) =>
                cell === '1' ? <rect key={`${ry}-${rx}`} x={rx * 10} y={ry * 10} width="8.5" height="8.5" rx="1.5" fill={V11_PAL.ink} /> : null,
              ),
            )}
          </svg>
          <div>
            <div style={{ fontFamily: fonts.cnSub, fontSize: 26, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              电力系统自动化 AEPS 2025
            </div>
            <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: 26, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2, ...STEADY_NUM_STYLE }}>
              DOI 10.7500/AEPS20250630021
            </div>
          </div>
        </V11Glass>
      </div>
    </CleanRealStage>
  );
};

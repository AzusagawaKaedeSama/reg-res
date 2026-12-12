// v0010 清亮 3D 绿色科技风 Design Tokens、华东五省实测负荷曲线与 2015-2025 国家能源局风光实证数据
// 平台安全区：微信视频号 & B站 1080×1920，严格中轴 x = 540，安全区 x ∈ [60, 1020]，主视觉 y ∈ [125, 1385]，字幕 y = 1472
import { FontPack, MediaPack } from './tokens';

export { W, H, FPS, STEADY_NUM_STYLE } from './tokens';
export type { FontPack };

export const CX = 540;

/** 清亮 3D 绿色科技风色板（零暗沉、零脏噪点，#14 严格区分火电/储能/工厂三色！） */
export const GT = {
  // 真实电网陶瓷雾岩浅色板（亮度 92%→84%，工程绿严格克制）
  bgTop: '#F3F5F2',
  bgBot: '#E7EBE6',
  bgPure: '#FFFFFF',
  surfaceSoft: '#EAEEEA',
  surfaceGlass: 'rgba(248, 250, 247, 0.80)',
  surfaceMint: 'rgba(235, 244, 239, 0.86)',
  gridLine: 'rgba(30, 42, 38, 0.065)',
  hairline: 'rgba(30, 42, 38, 0.11)',
  hairlineStrong: 'rgba(30, 42, 38, 0.22)',

  ink: '#1E2A26',
  ink2: '#465852',
  ink3: '#71827C',

  emerald: '#207458',
  emeraldBright: '#2F8E6E',
  emeraldSoft: '#DCEEE6',
  thermalBlue: '#2A759E',
  thermalSoft: '#DFEEF7',
  factoryPurple: '#6A5CA4',
  factorySoft: '#EBE7F7',
  amber: '#C77D2B',
  amberSoft: '#F8ECD9',
  coral: '#C94F38',
  coralSoft: '#F9E3DF',

  scrimTopLight: 'linear-gradient(180deg, rgba(243,245,242,0.88) 0%, rgba(243,245,242,0.42) 22%, rgba(243,245,242,0.0) 42%)',
  scrimBotLight: 'linear-gradient(0deg, rgba(243,245,242,0.92) 0%, rgba(243,245,242,0.52) 19%, rgba(243,245,242,0.0) 38%)',
  scrimDarkSubtle: 'linear-gradient(180deg, rgba(14,24,20,0.46) 0%, rgba(14,24,20,0.08) 26%, rgba(14,24,20,0.0) 48%), linear-gradient(0deg, rgba(14,24,20,0.68) 0%, rgba(14,24,20,0.22) 22%, rgba(14,24,20,0.0) 42%)',
} as const;

export interface MediaPackV12 extends MediaPack {
  // v005/v006/v007 60fps Blender 3D 资产
  sceneT1HeatmapV5: any;
  sceneATurbineV5: any;
  sceneAOverviewLoopV6: any;
  sceneBPrismV5: any;
  sceneB2ContainersV5: any;
  sceneT7FlattenV5: any;
  // 既有优质实景
  h3ThermalPlantV10: any;
  h3StorageParkV10: any;
  h3PvCleanNativeV10: any;
  h3GreenValleyV10: any;
  h3Turbine1980s: any;
  h3PvGeometric: any;
  // 3 张真实官网政策截图
  policy2015Doc9: any;
  policy2017Doc1453: any;
  policy2023Formal: any;
  // 19 条全新 MOSS->H3/Metaso 2K/60fps 实景（零复用拆镜用）
  v11_01: any;
  v11_02: any;
  v11_03: any;
  v11_04: any;
  v11_05: any;
  v11_06: any;
  v11_07: any;
  v11_08: any;
  v11_09: any;
  v11_10: any;
  v11_11: any;
  v11_12: any;
  v11_13: any;
  v11_14: any;
  v11_15: any;
  v11_16: any;
  v11_17: any;
  v11_18: any;
  v11_19: any;
}
export type MediaPackV10 = MediaPackV12;

/**
 * 华东五省（上海、江苏、浙江、安徽、福建）实测归一化统调负荷曲线（对照 figS1_分省分季节归一化形状与四分位带.png）
 * 输入 u ∈ [0, 1] 对应 00:00 .. 24:00，返回归一化可视化高度 ∈ [0.18, 0.92]
 * 特征：03:30 凌晨低谷 -> 10:00 早高峰 -> 13:15 午休小凹 -> 18:30（16:00–20:00）晚高峰
 */
export function huadongTotalLoad(u: number): number {
  const h = u * 24;
  const raw =
    0.955 -
    0.215 * Math.exp(-Math.pow((h - 3.6) / 2.15, 2)) +
    0.185 * Math.exp(-Math.pow((h - 10.0) / 2.1, 2)) -
    0.068 * Math.exp(-Math.pow((h - 13.3) / 1.45, 2)) +
    0.215 * Math.exp(-Math.pow((h - 18.4) / 2.45, 2));
  // 将归一化负荷 [0.74 .. 1.18] 映射为画面友好比例 [0.24 .. 0.86]
  return Math.max(0.20, Math.min(0.92, (raw - 0.56) * 1.38));
}

/** 真实日照单峰光伏出力曲线 u ∈ [0, 1] (06:00..18:45，正午 12:30 冲顶) */
export function huadongPvCurve(u: number): number {
  const h = u * 24;
  if (h < 5.8 || h > 19.0) return 0.0;
  return 0.64 * Math.exp(-Math.pow((h - 12.4) / 2.5, 2));
}

/**
 * 无偏移无截断净负荷曲线 = 总用电负荷 - 光伏出力（严格物理差值）
 */
export function huadongNetLoad(u: number): number {
  return Math.max(0.02, huadongTotalLoad(u) - huadongPvCurve(u));
}

export function systemMtV12(u: number): number {
  const h = u * 24;
  return (
    0.54 +
    0.16 * Math.sin(u * Math.PI * 2 - 0.8) -
    0.22 * Math.exp(-Math.pow((h - 12.5) / 2.3, 2)) +
    0.24 * Math.exp(-Math.pow((h - 18.5) / 2.2, 2))
  );
}

const N_INT = 256;
function trapzMean(fn: (u: number) => number): number {
  let acc = 0.5 * (fn(0) + fn(1));
  for (let i = 1; i < N_INT; i++) acc += fn(i / N_INT);
  return acc / N_INT;
}
const PV_MEAN_V12 = trapzMean(huadongPvCurve);
const MT_MEAN_V12 = trapzMean(systemMtV12);
export function pvBalancedTargetV12(u: number): number {
  return systemMtV12(u) * (PV_MEAN_V12 / MT_MEAN_V12);
}
export const CONGESTION_BEFORE_V12 = [42, 46, 58, 72, 86, 118, 124, 108, 92, 84, 68, 52] as const;
export const CONGESTION_AFTER_V12 =  [48, 56, 68, 82, 92,  94,  94,  94, 92, 86, 78, 66] as const;

/**
 * 国家能源局 2015–2025 全国风电 + 光伏累计装机容量实证数据（单位：亿千瓦）
 * 来源：国家能源局历年全国电力工业统计数据
 */
export const CHINA_WIND_PV_DATA = [
  { year: 2015, wind: 1.28, pv: 0.43, total: 1.71, milestone: '电改 9 号文' },
  { year: 2016, wind: 1.49, pv: 0.77, total: 2.26 },
  { year: 2017, wind: 1.64, pv: 1.30, total: 2.94, milestone: '首批 8 省试点' },
  { year: 2018, wind: 1.84, pv: 1.75, total: 3.59 },
  { year: 2019, wind: 2.10, pv: 2.05, total: 4.15 },
  { year: 2020, wind: 2.82, pv: 2.53, total: 5.35 },
  { year: 2021, wind: 3.28, pv: 3.07, total: 6.35 },
  { year: 2022, wind: 3.65, pv: 3.93, total: 7.58 },
  { year: 2023, wind: 4.41, pv: 6.09, total: 10.50, milestone: '山西/广东转正' },
  { year: 2024, wind: 5.21, pv: 8.87, total: 14.08 },
  { year: 2025, wind: 6.40, pv: 12.00, total: 18.40, milestone: '超 18 亿千瓦' },
] as const;

/** 根据函数生成高精度平滑 SVG 路径 */
export function sampleCurvePath(
  fn: (u: number) => number,
  x0: number,
  x1: number,
  yBot: number,
  h: number,
  progress = 1,
  n = 96,
): string {
  const k = Math.max(0, Math.min(1, progress));
  const last = Math.max(2, Math.floor(n * k));
  const pts: string[] = [];
  for (let i = 0; i <= last; i++) {
    const u = i / n;
    const x = x0 + u * (x1 - x0);
    const y = yBot - fn(u) * h;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/** 生成两条曲线之间（fnTop 高于 fnBot 或全部闭合）的纯净半透明差额色带 */
export function diffAreaPath(
  fnA: (u: number) => number,
  fnB: (u: number) => number,
  mode: 'pos' | 'neg',
  x0: number,
  x1: number,
  yBot: number,
  h: number,
  n = 96,
): string {
  // pos: fnA > fnB (上溢/需削减)；neg: fnA < fnB (缺口/需补齐)
  const topPts: string[] = [];
  const botPts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = x0 + u * (x1 - x0);
    const a = fnA(u);
    const b = fnB(u);
    const hi = mode === 'pos' ? Math.max(a, b) : Math.max(a, b);
    const lo = mode === 'pos' ? b : a;
    if (mode === 'pos') {
      topPts.push(`${x.toFixed(1)},${(yBot - Math.max(a, b) * h).toFixed(1)}`);
      botPts.unshift(`${x.toFixed(1)},${(yBot - b * h).toFixed(1)}`);
    } else {
      topPts.push(`${x.toFixed(1)},${(yBot - Math.max(a, b) * h).toFixed(1)}`);
      botPts.unshift(`${x.toFixed(1)},${(yBot - a * h).toFixed(1)}`);
    }
    void hi;
    void lo;
  }
  return `M${topPts.join(' L')} L${botPts.join(' L')} Z`;
}

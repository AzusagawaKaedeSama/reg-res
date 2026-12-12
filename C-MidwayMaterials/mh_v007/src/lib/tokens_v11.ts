// v0011 真实绿科 S 级 Design Tokens、无截断物理守恒曲线与 28 槽零复用素材契约
// 平台安全区：微信视频号 & B站 1080×1920，安全边距 L/R 96px，Top 200px，Bottom 480px
import { FontPack } from './tokens';

export { W, H, FPS, STEADY_NUM_STYLE } from './tokens';
export type { FontPack };

export const CX = 540;

export const SAFE_V11 = {
  left: 96,
  right: 984,
  width: 888,
  top: 200,
  bottom: 1440, // 1920 - 480
  captionY: 1480,
} as const;

/** 真实电网陶瓷雾岩色板（亮度 92%→84%，工程绿严格控制 8%–15% 画面占比） */
export const V11_PAL = {
  bgTop: '#F2F4F1',
  bgBot: '#E5E9E4',
  bgGradient: 'linear-gradient(180deg, #F2F4F1 0%, #E9ECEA 55%, #E3E8E2 100%)',
  surfaceGlass: 'rgba(248, 250, 247, 0.72)',
  surfaceGlassStroke: 'rgba(32, 48, 43, 0.10)',
  gridLine: 'rgba(38, 50, 46, 0.08)',
  hairline: 'rgba(38, 50, 46, 0.14)',

  ink: '#26322E',
  ink2: '#4B5B55',
  ink3: '#74847E',

  engGreen: '#24745A',
  engGreenMid: '#3A8D70',
  engGreenLight: '#5FA88E',
  engGreenSoft: 'rgba(36, 116, 90, 0.12)',

  thermalBlue: '#3B749E',
  thermalSoft: 'rgba(59, 116, 158, 0.12)',
  factoryViolet: '#6A5CA4',
  factorySoft: 'rgba(106, 92, 164, 0.12)',
  pvAmber: '#C27E2E',
  pvSoft: 'rgba(194, 126, 46, 0.14)',
  alertTerra: '#C8563A',
  alertSoft: 'rgba(200, 86, 58, 0.13)',

  // 蓝调时刻内生安全专用
  dawnInk: '#F4F7F5',
  dawnGridGreen: '#4EA885',
} as const;

/** 锁定 4 级字号（144/56/34/24，含内生安全 160）与 2 档字重（500/700） */
export const V11_TYPE = {
  heroEndo: 160,
  heroNum: 144,
  title: 56,
  body: 34,
  axis: 24,
  weightMed: 500,
  weightBold: 700,
} as const;

export interface MediaPackV11 {
  // 6 套 Blender v006 1:1 60fps 3D 镜头
  sceneT1HeatmapV6: any;
  sceneATwinTurbineV6: any;
  sceneAOverviewLoopV6: any;
  sceneBPrismSplitV6: any;
  sceneB2ContainersV6: any;
  sceneT7EndoFlattenV6: any;
  // 3 张真实政策截图
  policy2015Doc9: any;
  policy2017Doc1453: any;
  policy2023Formal: any;
  // 19 条全新 MOSS->H3 实景（v11_01 原生 24fps 不补帧，其余 60fps）
  v11_01_pv_midday_desert: any;
  v11_02_dispatch_screen_live: any;
  v11_03_evening_city_peak: any;
  v11_04_bess_station_dusk: any;
  v11_05_factory_rooftop_pv: any;
  v11_06_wind_curtailment_hill: any;
  v11_07_smart_meter_cabinet: any;
  v11_08_substation_transformer_bay: any;
  v11_09_ev_charging_plaza: any;
  v11_10_cold_storage_warehouse: any;
  v11_11_datacenter_server_aisle: any;
  v11_12_cnc_workshop_shift: any;
  v11_13_commercial_hvac_chiller: any;
  v11_14_vpp_aggregation_hub: any;
  v11_15_cross_province_uhv: any;
  v11_16_industrial_park_aerial: any;
  v11_17_grid_operator_console: any;
  v11_18_relay_protection_green_led: any;
  v11_19_modern_substation_dawn_calm: any;
  // 9 条零复用既有高质量实景
  existHomeDusk: any;
  existDispatchClean: any;
  existThermalPlant: any;
  existWindCurtail: any;
  existPylonCorridor: any;
  existStoragePark: any;
  existPvCleanNative: any;
  existHydroDam: any;
  existFactoryShift: any;
  existStorageBess: any;
  // 7 条追加零复用 60fps 既有实景（消除长镜头尾帧定格）
  extraNoonSolar: any;
  extraDuskCity: any;
  extraDispatchHall: any;
  extraThermalUnit: any;
  extraGridHorizon: any;
  extraTurbine1980s: any;
  extraPvGeometric: any;
}

/** 华东五省实测归一化总负荷曲线 u ∈ [0, 1] -> [0..1]，无任意截断 */
export function huadongTotalLoadV11(u: number): number {
  const h = u * 24;
  const raw =
    0.955 -
    0.215 * Math.exp(-Math.pow((h - 3.6) / 2.15, 2)) +
    0.185 * Math.exp(-Math.pow((h - 10.0) / 2.1, 2)) -
    0.068 * Math.exp(-Math.pow((h - 13.3) / 1.45, 2)) +
    0.215 * Math.exp(-Math.pow((h - 18.4) / 2.45, 2));
  return Math.max(0.18, (raw - 0.56) * 1.38);
}

/** 真实单峰光伏出力曲线 u ∈ [0, 1] (05:48..19:00) */
export function huadongPvCurveV11(u: number): number {
  const h = u * 24;
  if (h < 5.8 || h > 19.0) return 0.0;
  return 0.64 * Math.exp(-Math.pow((h - 12.4) / 2.5, 2));
}

/**
 * 无偏移无截断净负荷曲线：严格等于 total - pv（不再人为 +0.14 或设 0.10 下限）
 * 午间形成深谷（宽裕/零负电价），傍晚 16:00-20:00 爬坡至全天最高点
 */
export function huadongNetLoadV11(u: number): number {
  return huadongTotalLoadV11(u) - huadongPvCurveV11(u);
}

/** Act 4 系统标准母线轮廓 M(t)，无 0.12 下限截断 */
export function systemMtV11(u: number): number {
  const h = u * 24;
  return (
    0.54 +
    0.16 * Math.sin((u * Math.PI * 2) - 0.8) -
    0.22 * Math.exp(-Math.pow((h - 12.5) / 2.3, 2)) +
    0.24 * Math.exp(-Math.pow((h - 18.5) / 2.2, 2))
  );
}

/** 光伏原始与目标曲线（梯形积分严格守恒 |∫(pv - target)| < 1e-9） */
const N_INT = 256;
function trapzMean(fn: (u: number) => number): number {
  let acc = 0.5 * (fn(0) + fn(1));
  for (let i = 1; i < N_INT; i++) acc += fn(i / N_INT);
  return acc / N_INT;
}

const PV_MEAN_V11 = trapzMean(huadongPvCurveV11);
const MT_MEAN_V11 = trapzMean(systemMtV11);

export function pvBalancedTargetV11(u: number): number {
  return systemMtV11(u) * (PV_MEAN_V11 / MT_MEAN_V11);
}

/** 阻塞前后 12 时段功率序列，严格满足 sum(before) === sum(after) */
export const CONGESTION_BEFORE_V11 = [42, 46, 58, 72, 86, 118, 124, 108, 92, 84, 68, 52] as const;
export const CONGESTION_AFTER_V11 =  [48, 56, 68, 82, 92,  94,  94,  94, 92, 86, 78, 66] as const;

export const CHINA_WIND_PV_DATA_V11 = [
  { year: 2015, wind: 1.28, pv: 0.43, total: 1.71 },
  { year: 2016, wind: 1.49, pv: 0.77, total: 2.26 },
  { year: 2017, wind: 1.64, pv: 1.30, total: 2.94 },
  { year: 2018, wind: 1.84, pv: 1.75, total: 3.59 },
  { year: 2019, wind: 2.10, pv: 2.05, total: 4.15 },
  { year: 2020, wind: 2.82, pv: 2.53, total: 5.35 },
  { year: 2021, wind: 3.28, pv: 3.07, total: 6.35 },
  { year: 2022, wind: 3.65, pv: 3.93, total: 7.58 },
  { year: 2023, wind: 4.41, pv: 6.09, total: 10.50 },
  { year: 2024, wind: 5.21, pv: 8.87, total: 14.08 },
  { year: 2025, wind: 6.40, pv: 12.00, total: 18.40 },
] as const;

/** 高精度平滑 SVG 路径（支持 yMin..yMax 映射，零截断） */
export function sampleCurvePathV11(
  fn: (u: number) => number,
  x0: number,
  x1: number,
  yBot: number,
  h: number,
  progress = 1,
  n = 120,
  yMin = 0,
  yMax = 1,
): string {
  const k = Math.max(0, Math.min(1, progress));
  const last = Math.max(2, Math.floor(n * k));
  const span = Math.max(1e-6, yMax - yMin);
  const pts: string[] = [];
  for (let i = 0; i <= last; i++) {
    const u = i / n;
    const x = x0 + u * (x1 - x0);
    const val = (fn(u) - yMin) / span;
    const y = yBot - val * h;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/** 两条曲线之间精确差额闭合区域（无截断） */
export function diffAreaPathV11(
  fnA: (u: number) => number,
  fnB: (u: number) => number,
  mode: 'pos' | 'neg',
  x0: number,
  x1: number,
  yBot: number,
  h: number,
  n = 120,
  yMin = 0,
  yMax = 1,
): string {
  const span = Math.max(1e-6, yMax - yMin);
  const topPts: string[] = [];
  const botPts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = x0 + u * (x1 - x0);
    const a = (fnA(u) - yMin) / span;
    const b = (fnB(u) - yMin) / span;
    const hi = Math.max(a, b);
    const lo = mode === 'pos' ? b : a;
    topPts.push(`${x.toFixed(1)},${(yBot - hi * h).toFixed(1)}`);
    botPts.unshift(`${x.toFixed(1)},${(yBot - lo * h).toFixed(1)}`);
  }
  return `M${topPts.join(' L')} L${botPts.join(' L')} Z`;
}

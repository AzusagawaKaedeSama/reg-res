// v0010 清亮 3D 绿色科技风 Design Tokens、华东五省实测负荷曲线与 2015-2025 国家能源局风光实证数据
// 平台安全区：微信视频号 & B站 1080×1920，严格中轴 x = 540，安全区 x ∈ [60, 1020]，主视觉 y ∈ [125, 1385]，字幕 y = 1472
import { FontPack, MediaPack } from './tokens';

export { W, H, FPS, STEADY_NUM_STYLE } from './tokens';
export type { FontPack };

export const CX = 540;

/** 清亮 3D 绿色科技风色板（零暗沉、零脏噪点，#14 严格区分火电/储能/工厂三色！） */
export const GT = {
  // 清亮主背景与层次
  bgTop: '#F6FBF8',
  bgBot: '#E8F3EE',
  bgPure: '#FFFFFF',
  surfaceSoft: '#ECF5F0',
  surfaceGlass: 'rgba(255, 255, 255, 0.86)',
  surfaceMint: 'rgba(235, 248, 242, 0.90)',
  gridLine: 'rgba(13, 138, 100, 0.075)',
  hairline: 'rgba(14, 42, 34, 0.13)',
  hairlineStrong: 'rgba(14, 42, 34, 0.26)',

  // 墨绿深字色阶（高清晰度，不发灰）
  ink: '#0D2620',
  ink2: '#36584E',
  ink3: '#68867D',

  // 核心语义与严格三主体独立色（#14：火电、储能、工厂绝不撞色！）
  emerald: '#0C966C',       // 储能 / 系统平衡 / 电力互替品标准 / 内生安全
  emeraldBright: '#16B985', // 亮翡翠高亮 / 填谷层
  emeraldSoft: '#D7F4E9',   // 浅玉绿底
  thermalBlue: '#0E77AE',   // 火电 / 1号灵活机组 / 供电主体 / 替量
  thermalSoft: '#DCEFF9',
  factoryPurple: '#6A4FC8', // 工厂 / 用电侧 / 聚合商与虚拟电厂
  factorySoft: '#EAE4FA',
  amber: '#DE7F22',         // 光伏出力 / 2号爬坡变慢机组 / 阳光暖点缀
  amberSoft: '#FCECD9',
  coral: '#DC4F3C',         // 傍晚吃紧 / 负电价 / 成本超支警示 / 线路阻塞
  coralSoft: '#FDE4E0',

  // 清亮实景罩层（拒绝死黑脏灰，只用轻柔清透渐层保护字迹）
  scrimTopLight: 'linear-gradient(180deg, rgba(244,251,247,0.86) 0%, rgba(244,251,247,0.42) 22%, rgba(244,251,247,0.0) 42%)',
  scrimBotLight: 'linear-gradient(0deg, rgba(244,251,247,0.92) 0%, rgba(244,251,247,0.52) 19%, rgba(244,251,247,0.0) 38%)',
  scrimDarkSubtle: 'linear-gradient(180deg, rgba(9,24,20,0.48) 0%, rgba(9,24,20,0.08) 26%, rgba(9,24,20,0.0) 48%), linear-gradient(0deg, rgba(9,24,20,0.68) 0%, rgba(9,24,20,0.22) 22%, rgba(9,24,20,0.0) 42%)',
} as const;

export interface MediaPackV10 extends MediaPack {
  // 5 套全新清亮 3D 绿色科技风 Blender v005 单镜头连续运镜资产
  sceneT1HeatmapV5: any;
  sceneATurbineV5: any;
  sceneBPrismV5: any;
  sceneB2ContainersV5: any;
  sceneT7FlattenV5: any;
  // 4 套全新清亮 MOSS -> TokenShare H3 实景（光伏绝不补帧！）
  h3ThermalPlantV10: any;
  h3StorageParkV10: any;
  h3PvCleanNativeV10: any;
  h3GreenValleyV10: any;
}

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
 * 净负荷曲线 = 总用电负荷 - 风光出力（常规电源兜底曲线）
 * 午间 11:00–14:30 深谷（宽裕/低负电价），傍晚 16:00–20:00 急速爬升至全天最高点！
 */
export function huadongNetLoad(u: number): number {
  const net = huadongTotalLoad(u) - huadongPvCurve(u) * 0.92 + 0.14;
  return Math.max(0.10, Math.min(0.96, net));
}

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

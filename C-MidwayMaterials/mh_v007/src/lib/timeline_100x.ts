// Sample-locked 1.00x Voiceover Timeline Ledger for v0007 3-Act S-Grade Hero Cut
// Source of truth: B-SourceMateries/v0008_正式配音_100x/voiceover_timeline_ledger_100x.json
// Total Hero Reel Duration = 165.00s (Act 1: 0..39.357s | Act 3: 40.000..90.024s | Act 4 + Outro: 90.750..165.000s)

export const REEL = {
  totalDur: 165.0,
  act1Start: 0.0,
  act1Dur: 39.357,
  act3Start: 40.0,
  act3Dur: 50.024,
  act4Start: 90.75,
  act4Dur: 70.029,
  outroStart: 160.779,
  outroDur: 4.221,
} as const;

export interface SentenceAnchor {
  id: string;
  start: number; // local seconds within its act
  end: number;   // local seconds within its act
  text: string;
}

export interface CaptionCue {
  start: number;
  end: number;
  text: string;      // <=18 chars single line
  highlight?: string;
}

// Act 1 local timestamps (0.000 -> 39.357s)
export const ACT1_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act01_s01', start: 0.000, end: 5.627, text: '中午风光大发，电多到用不完，有的地方电价甚至跌成了负数。' },
  s02: { id: 'act01_s02', start: 5.907, end: 19.750, text: '到了傍晚六点，太阳落山，光伏出力一路滑落，家家户户却刚打开空调、开始做晚饭，全网用电曲线反而向上攀升。富余和吃紧在一天之内来回切换。' },
  s03: { id: 'act01_s03', start: 20.030, end: 26.928, text: '发电和用电每一秒都要严丝合缝地对上，这件事我们一直默认交给调度统筹计算。' },
  s04: { id: 'act01_s04', start: 27.208, end: 39.357, text: '可如果跳出来反思一下：电力平衡必须在全网实现，但满足平衡的办法，一定要全都由调度替各方想出来吗？电力平衡这道题，能不能让更多人一起来解？' },
};

export const ACT1_CAPTIONS: CaptionCue[] = [
  { start: 0.00, end: 2.85, text: '中午风光大发，电多到用不完', highlight: '风光大发' },
  { start: 2.85, end: 5.63, text: '有的地方电价甚至跌成了负数', highlight: '负数' },
  { start: 5.91, end: 9.40, text: '傍晚六点，太阳落山，光伏滑落', highlight: '傍晚六点' },
  { start: 9.40, end: 14.30, text: '家家开空调做饭，用电反而攀升', highlight: '向上攀升' },
  { start: 14.30, end: 19.75, text: '富余和吃紧在一天之内来回切换', highlight: '来回切换' },
  { start: 20.03, end: 23.40, text: '发用每一秒都要严丝合缝地对上', highlight: '严丝合缝' },
  { start: 23.40, end: 26.93, text: '这件事一直默认交给调度统筹计算', highlight: '调度统筹' },
  { start: 27.21, end: 31.20, text: '电力平衡必须在全网实现', highlight: '全网实现' },
  { start: 31.20, end: 35.10, text: '办法一定要全由调度替各方想出吗？', highlight: '全由调度' },
  { start: 35.10, end: 39.36, text: '电力平衡这道题，能让更多人一起解吗？', highlight: '更多人' },
];

// Act 3 local timestamps (subtracted 104.323s -> 0.000..50.024s)
export const ACT3_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act03_s01', start: 0.000, end: 9.434, text: '问题究竟卡在哪里，一道小算例就能说明。假设电网里只有两台相同的发电机，用户高峰要用 二百，低谷要用 一百。' },
  s02: { id: 'act03_s02', start: 9.714, end: 18.683, text: '某天，2 号机的爬坡能力从 80 降到 30，跟不上负荷起落，逼着 1 号机高峰多发、低谷少发来补位。' },
  s03: { id: 'act03_s03', start: 18.963, end: 22.295, text: '按实际发电成本算，系统只多花了 20。' },
  s04: { id: 'act03_s04', start: 22.575, end: 31.756, text: '可现货市场按小时统一边际定价，高峰电价涨 1 块，用户多掏 二百；低谷电价跌 1 块，用户只省下 一百。' },
  s05: { id: 'act03_s05', start: 32.036, end: 41.608, text: '一进一出，用户多付 一百，多出来的 80 进了电厂口袋，1 号机多赚 60，连调节变慢的 2 号机也多赚了 20。' },
  s06: { id: 'act03_s06', start: 41.888, end: 50.024, text: '调节缺口被摊进全时段电价由全体用户买单，成本既然有人兜底，也就没有人愿意花力气把它降下来。' },
};

export const ACT3_CAPTIONS: CaptionCue[] = [
  { start: 0.00, end: 5.50, text: '假设电网里只有两台相同的发电机', highlight: '两台相同' },
  { start: 5.50, end: 9.43, text: '用户高峰要用 200，低谷要用 100', highlight: '200' },
  { start: 9.71, end: 14.50, text: '2 号机爬坡能力从 80 降到 30', highlight: '80 降到 30' },
  { start: 14.50, end: 18.68, text: '逼着 1 号机高峰多发、低谷少发补位', highlight: '1 号机' },
  { start: 18.96, end: 22.30, text: '按实际发电成本算，系统只多花 20', highlight: '只多花 20' },
  { start: 22.58, end: 25.80, text: '现货市场按小时统一边际定价', highlight: '边际定价' },
  { start: 25.80, end: 28.90, text: '高峰电价涨 1 块，用户多掏 200', highlight: '多掏 200' },
  { start: 28.90, end: 31.76, text: '低谷电价跌 1 块，只省下 100', highlight: '只省下 100' },
  { start: 32.04, end: 35.10, text: '一进一出，用户多付 100', highlight: '多付 100' },
  { start: 35.10, end: 38.20, text: '多出来的 80 进了电厂口袋', highlight: '80' },
  { start: 38.20, end: 41.61, text: '1 号多赚 60，变慢的 2 号也多赚 20', highlight: '多赚 20' },
  { start: 41.89, end: 45.80, text: '调节缺口摊进电价，由全体用户买单', highlight: '全体用户' },
  { start: 45.80, end: 50.02, text: '成本有人兜底，就没人愿降本', highlight: '有人兜底' },
];

// Act 4 local timestamps (subtracted 155.066s -> 0.000..70.029s)
export const ACT4_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act04_s01', start: 0.000, end: 11.731, text: '面对这种错位，上海交大何光宇教授团队从承包责任制里找到了思路：交够该交的那份，怎么完成自己决定，省下来的归自己。' },
  s02: { id: 'act04_s02', start: 12.011, end: 16.097, text: '放进电力系统，就是调节责任制。具体怎么运转？' },
  s03: { id: 'act04_s03', start: 16.377, end: 25.013, text: '把全网所有普通用户的用电曲线叠加起来，会得到一条有高有低的标准曲线，它的形状就是大家真正需要的电。' },
  s04: { id: 'act04_s04', start: 25.293, end: 39.863, text: '如果每个供电主体都按自己的市场份额，把这条曲线等比例缩小，交付一份形状完全相同的曲线，那么谁交出来的都一模一样，彼此可以直接互换、层层堆叠，缺了谁都有人顶替。' },
  s05: { id: 'act04_s05', start: 40.143, end: 52.519, text: '就像海运集装箱统一了外形尺寸，码头拿来就能直接互换和堆放。这种按全网用电形状交付、可以相互替代的完整曲线商品，就叫电力互替品。' },
  s06: { id: 'act04_s06', start: 52.799, end: 61.425, text: '曲线所围的总电量叫替量，体现能量本身的价值。要是自己的出力对不上这个形状，就去市场上购买调量。' },
  s07: { id: 'act04_s07', start: 61.705, end: 70.029, text: '它的全周期总电量为零，只把功率从一个时段挪到另一个时段，是一种曲线整形服务，体现平衡调节的价值。' },
};

export const ACT4_CAPTIONS: CaptionCue[] = [
  { start: 0.00, end: 5.50, text: '上海交大何光宇团队从承包制找思路', highlight: '承包制' },
  { start: 5.50, end: 11.73, text: '交够该交的那份，省下来的归自己', highlight: '归自己' },
  { start: 12.01, end: 16.10, text: '放进电力系统，就是调节责任制', highlight: '调节责任制' },
  { start: 16.38, end: 21.00, text: '所有普通用户用电曲线叠加成标准曲线', highlight: '标准曲线' },
  { start: 21.00, end: 25.01, text: '它的形状就是大家真正需要的电', highlight: '形状' },
  { start: 25.29, end: 30.80, text: '每个供电主体按市场份额等比例缩小', highlight: '等比例缩小' },
  { start: 30.80, end: 35.40, text: '形状完全相同，彼此可以直接互换', highlight: '直接互换' },
  { start: 35.40, end: 39.86, text: '层层堆叠，缺了谁都有人顶替', highlight: '层层堆叠' },
  { start: 40.14, end: 46.20, text: '像海运集装箱统一外形，直接互换堆放', highlight: '集装箱' },
  { start: 46.20, end: 52.52, text: '按全网形状交付的曲线商品叫电力互替品', highlight: '电力互替品' },
  { start: 52.80, end: 57.10, text: '曲线所围总电量叫替量，体现能量价值', highlight: '替量' },
  { start: 57.10, end: 61.42, text: '出力对不上形状，就去市场购买调量', highlight: '购买调量' },
  { start: 61.71, end: 65.90, text: '全周期总电量为零，把功率跨时段挪动', highlight: '总电量为零' },
  { start: 65.90, end: 70.03, text: '一种曲线整形服务，体现平衡调节价值', highlight: '曲线整形' },
];

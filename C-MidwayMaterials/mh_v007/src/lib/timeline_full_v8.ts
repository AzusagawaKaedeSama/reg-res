// Auto-generated 7-Act Full-Film Timeline Ledger (Native GPT-SoVITS v2 三角初华 uika 1.00x)
// Source of truth: B-SourceMateries/v0009_原生初华全片配音_100x/voiceover_ledger_v0009_uika_100x.json
import { CaptionCue, SentenceAnchor } from './timeline_100x';

export const FULL_REEL = {
  totalDur: 394.176,
  actGap: 0.65,
  act1Start: 0.0,
  act1Dur: 35.422,
  act2Start: 36.072,
  act2Dur: 57.85,
  act3Start: 94.572,
  act3Dur: 45.771,
  act4Start: 140.993,
  act4Dur: 63.878,
  act5Start: 205.521,
  act5Dur: 69.508,
  act6Start: 275.679,
  act6Dur: 78.865,
  act7Start: 355.194,
  act7Dur: 34.182,
  outroStart: 389.576,
  outroDur: 4.6,
} as const;

/** Piecewise-linear time remap so existing S-grade Act1/3/4 visuals hit every spoken anchor precisely */
export function remapPiecewise(t: number, pts: ReadonlyArray<readonly [number, number]>): number {
  if (pts.length === 0) return t;
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    if (t <= x1) {
      const u = x1 === x0 ? 0 : (t - x0) / (x1 - x0);
      return y0 + (y1 - y0) * u;
    }
  }
  return pts[pts.length - 1][1];
}

export const ACT1_REMAP: ReadonlyArray<readonly [number, number]> = [[0.000, 0.000], [5.200, 5.907], [17.666, 20.030], [24.434, 27.208], [35.422, 39.357], [36.072, 40.000]];
export const ACT3_REMAP: ReadonlyArray<readonly [number, number]> = [[0.000, 0.000], [8.533, 9.714], [17.505, 18.963], [20.976, 22.575], [29.386, 32.036], [38.492, 41.888], [45.771, 50.024], [46.421, 50.500]];
export const ACT4_REMAP: ReadonlyArray<readonly [number, number]> = [[0.000, 0.000], [9.738, 12.011], [13.635, 16.377], [22.054, 25.293], [35.956, 40.143], [47.094, 52.799], [55.437, 61.705], [63.878, 70.029]];

// === ACT 1 (dur=35.422s) ===
export const V8_ACT1_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act01_s01', start: 0.000, end: 4.900, text: "中午风光大发，电多到用不完，有的地方电价甚至跌成了负数。" },
  s02: { id: 'act01_s02', start: 5.200, end: 17.366, text: "到了傍晚六点，太阳落山，光伏出力一路滑落，家家户户却刚打开空调、开始做晚饭，全网用电曲线反而向上攀升。富余和吃紧在一天之内来回切换。" },
  s03: { id: 'act01_s03', start: 17.666, end: 24.134, text: "发电和用电每一秒都要严丝合缝地对上，这件事我们一直默认交给调度统筹计算。" },
  s04: { id: 'act01_s04', start: 24.434, end: 35.422, text: "可如果跳出来反思一下：电力平衡必须在全网实现，但满足平衡的办法，一定要全都由调度替各方想出来吗？电力平衡这道题，能不能让更多人一起来解？" },
};

export const V8_ACT1_CAPTIONS: CaptionCue[] = [
  { start: 0.000, end: 2.450, text: "中午风光大发，电多到用不完" },
  { start: 2.450, end: 4.900, text: "有的地方电价甚至跌成了负数", highlight: "负数" },
  { start: 5.200, end: 8.599, text: "到了傍晚六点，太阳落山，光伏出力一路滑落", highlight: "傍晚六点" },
  { start: 8.739, end: 11.912, text: "家家户户却刚打开空调、开始做晚饭" },
  { start: 11.912, end: 14.292, text: "全网用电曲线反而向上攀升", highlight: "向上攀升" },
  { start: 14.432, end: 17.366, text: "富余和吃紧在一天之内来回切换", highlight: "来回切换" },
  { start: 17.666, end: 20.762, text: "发电和用电每一秒都要严丝合缝地对上", highlight: "严丝合缝" },
  { start: 20.902, end: 24.134, text: "这件事我们一直默认交给调度统筹计算", highlight: "调度统筹" },
  { start: 24.434, end: 28.377, text: "可如果跳出来反思一下：电力平衡必须在全网实现" },
  { start: 28.517, end: 29.786, text: "但满足平衡的办法" },
  { start: 29.786, end: 32.324, text: "一定要全都由调度替各方想出来吗？" },
  { start: 32.464, end: 35.422, text: "电力平衡这道题，能不能让更多人一起来解？", highlight: "更多人" },
];

// === ACT 2 (dur=57.850s) ===
export const V8_ACT2_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act02_s01', start: 0.000, end: 3.816, text: "要回答这个问题，得先看看今天的电价是怎样形成的。" },
  s02: { id: 'act02_s02', start: 4.116, end: 9.560, text: "按小时集中优化、统一出清电价，这套办法并不是为新能源量身打造的。" },
  s03: { id: 'act02_s03', start: 9.860, end: 17.369, text: "它最早诞生于上世纪八九十年代的欧美电力市场，那时唱主角的是煤电和气电，出力可控，调节灵活。" },
  s04: { id: 'act02_s04', start: 17.669, end: 30.414, text: "在我国，2015 年开启新一轮电改，2017 年启动首批现货试点，直到 2023 年底才有省份转入正式运行，而这十年恰好也是风电光伏大规模并网的十年。" },
  s05: { id: 'act02_s05', start: 30.714, end: 37.363, text: "现货市场建设和风光接入同步推进、持续交织，中间并没有一条清晰的分界线。" },
  s06: { id: 'act02_s06', start: 37.663, end: 44.092, text: "负电价、东北等地的限电、输电线路阻塞，正是在这个交织过程中一步步显现出来的。" },
  s07: { id: 'act02_s07', start: 44.392, end: 57.850, text: "各地最直接的应对是要求新能源配建储能，可不少储能利用率依然偏低：一部分源于前期配置不当，更多的是在现行规则下，大家既不清楚怎么调度，也很难靠调节稳定变现。" },
};

export const V8_ACT2_CAPTIONS: CaptionCue[] = [
  { start: 0.000, end: 3.816, text: "要回答这个问题，得先看看今天的电价是怎样形成的" },
  { start: 4.116, end: 6.656, text: "按小时集中优化、统一出清电价", highlight: "统一出清电价" },
  { start: 6.796, end: 9.560, text: "这套办法并不是为新能源量身打造的" },
  { start: 9.860, end: 13.211, text: "它最早诞生于上世纪八九十年代的欧美电力市场" },
  { start: 13.351, end: 17.369, text: "那时唱主角的是煤电和气电，出力可控，调节灵活" },
  { start: 17.669, end: 20.591, text: "在我国，2015 年开启新一轮电改", highlight: "2015 年" },
  { start: 20.731, end: 23.203, text: "2017 年启动首批现货试点", highlight: "2017 年" },
  { start: 23.343, end: 26.423, text: "直到 2023 年底才有省份转入正式运行", highlight: "2023 年底" },
  { start: 26.563, end: 30.414, text: "而这十年恰好也是风电光伏大规模并网的十年" },
  { start: 30.714, end: 34.822, text: "现货市场建设和风光接入同步推进、持续交织", highlight: "持续交织" },
  { start: 34.962, end: 37.363, text: "中间并没有一条清晰的分界线" },
  { start: 37.663, end: 41.011, text: "负电价、东北等地的限电、输电线路阻塞", highlight: "负电价" },
  { start: 41.151, end: 44.092, text: "正是在这个交织过程中一步步显现出来的" },
  { start: 44.392, end: 48.002, text: "各地最直接的应对是要求新能源配建储能", highlight: "配建储能" },
  { start: 48.142, end: 52.041, text: "可不少储能利用率依然偏低：一部分源于前期配置不当" },
  { start: 52.181, end: 55.730, text: "更多的是在现行规则下，大家既不清楚怎么调度" },
  { start: 55.870, end: 57.850, text: "也很难靠调节稳定变现", highlight: "稳定变现" },
];

// === ACT 3 (dur=45.771s) ===
export const V8_ACT3_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act03_s01', start: 0.000, end: 8.233, text: "问题究竟卡在哪里，一道小算例就能说明。假设电网里只有两台相同的发电机，用户高峰要用 200，低谷要用 100。" },
  s02: { id: 'act03_s02', start: 8.533, end: 17.205, text: "某天，2 号机的爬坡能力从 80 降到 30，跟不上负荷起落，逼着 1 号机高峰多发、低谷少发来补位。" },
  s03: { id: 'act03_s03', start: 17.505, end: 20.676, text: "按实际发电成本算，系统只多花了 20。" },
  s04: { id: 'act03_s04', start: 20.976, end: 29.086, text: "可现货市场按小时统一边际定价，高峰电价涨 1 块，用户多掏 200；低谷电价跌 1 块，用户只省下 100。" },
  s05: { id: 'act03_s05', start: 29.386, end: 38.192, text: "一进一出，用户多付 100，多出来的 80 进了电厂口袋，1 号机多赚 60，连调节变慢的 2 号机也多赚了 20。" },
  s06: { id: 'act03_s06', start: 38.492, end: 45.771, text: "调节缺口被摊进全时段电价由全体用户买单，成本既然有人兜底，也就没有人愿意花力气把它降下来。" },
};

export const V8_ACT3_CAPTIONS: CaptionCue[] = [
  { start: 0.000, end: 2.916, text: "问题究竟卡在哪里，一道小算例就能说明" },
  { start: 3.056, end: 5.435, text: "假设电网里只有两台相同的发电机", highlight: "两台相同" },
  { start: 5.575, end: 8.233, text: "用户高峰要用 200，低谷要用 100", highlight: "200" },
  { start: 8.533, end: 12.654, text: "某天，2 号机的爬坡能力从 80 降到 30", highlight: "80 降到 30" },
  { start: 12.654, end: 13.965, text: "跟不上负荷起落" },
  { start: 14.105, end: 17.205, text: "逼着 1 号机高峰多发、低谷少发来补位", highlight: "补位" },
  { start: 17.505, end: 20.676, text: "按实际发电成本算，系统只多花了 20", highlight: "只多花了 20" },
  { start: 20.976, end: 23.517, text: "可现货市场按小时统一边际定价", highlight: "边际定价" },
  { start: 23.657, end: 26.421, text: "高峰电价涨 1 块，用户多掏 200", highlight: "200" },
  { start: 26.561, end: 29.086, text: "低谷电价跌 1 块，用户只省下 100", highlight: "100" },
  { start: 29.386, end: 31.490, text: "一进一出，用户多付 100", highlight: "100" },
  { start: 31.490, end: 33.755, text: "多出来的 80 进了电厂口袋", highlight: "80" },
  { start: 33.895, end: 35.327, text: "1 号机多赚 60", highlight: "多赚 60" },
  { start: 35.327, end: 38.192, text: "连调节变慢的 2 号机也多赚了 20", highlight: "多赚了 20" },
  { start: 38.492, end: 41.964, text: "调节缺口被摊进全时段电价由全体用户买单", highlight: "全体用户" },
  { start: 42.104, end: 45.771, text: "成本既然有人兜底，也就没有人愿意花力气把它降下来", highlight: "有人兜底" },
];

// === ACT 4 (dur=63.878s) ===
export const V8_ACT4_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act04_s01', start: 0.000, end: 9.438, text: "面对这种错位，上海交大何光宇教授团队从承包责任制里找到了思路：交够该交的那份，怎么完成自己决定，省下来的归自己。" },
  s02: { id: 'act04_s02', start: 9.738, end: 13.335, text: "放进电力系统，就是调节责任制。具体怎么运转？" },
  s03: { id: 'act04_s03', start: 13.635, end: 21.754, text: "把全网所有普通用户的用电曲线叠加起来，会得到一条有高有低的标准曲线，它的形状就是大家真正需要的电。" },
  s04: { id: 'act04_s04', start: 22.054, end: 35.656, text: "如果每个供电主体都按自己的市场份额，把这条曲线等比例缩小，交付一份形状完全相同的曲线，那么谁交出来的都一模一样，彼此可以直接互换、层层堆叠，缺了谁都有人顶替。" },
  s05: { id: 'act04_s05', start: 35.956, end: 46.794, text: "就像海运集装箱统一了外形尺寸，码头拿来就能直接互换和堆放。这种按全网用电形状交付、可以相互替代的完整曲线商品，就叫电力互替品。" },
  s06: { id: 'act04_s06', start: 47.094, end: 55.137, text: "曲线所围的总电量叫替量，体现能量本身的价值。要是自己的出力对不上这个形状，就去市场上购买调量。" },
  s07: { id: 'act04_s07', start: 55.437, end: 63.878, text: "它的全周期总电量为零，只把功率从一个时段挪到另一个时段，是一种曲线整形服务，体现平衡调节的价值。" },
};

export const V8_ACT4_CAPTIONS: CaptionCue[] = [
  { start: 0.000, end: 1.079, text: "面对这种错位" },
  { start: 1.079, end: 5.213, text: "上海交大何光宇教授团队从承包责任制里找到了思路", highlight: "承包责任制" },
  { start: 5.353, end: 9.438, text: "交够该交的那份，怎么完成自己决定，省下来的归自己", highlight: "自己决定" },
  { start: 9.738, end: 12.248, text: "放进电力系统，就是调节责任制", highlight: "调节责任制" },
  { start: 12.388, end: 13.335, text: "具体怎么运转？" },
  { start: 13.635, end: 16.588, text: "把全网所有普通用户的用电曲线叠加起来", highlight: "用电曲线" },
  { start: 16.728, end: 19.012, text: "会得到一条有高有低的标准曲线", highlight: "标准曲线" },
  { start: 19.152, end: 21.754, text: "它的形状就是大家真正需要的电" },
  { start: 22.054, end: 25.016, text: "如果每个供电主体都按自己的市场份额" },
  { start: 25.156, end: 29.348, text: "把这条曲线等比例缩小，交付一份形状完全相同的曲线", highlight: "等比例缩小" },
  { start: 29.488, end: 31.985, text: "那么谁交出来的都一模一样" },
  { start: 32.125, end: 35.656, text: "彼此可以直接互换、层层堆叠，缺了谁都有人顶替", highlight: "直接互换" },
  { start: 35.956, end: 38.493, text: "就像海运集装箱统一了外形尺寸", highlight: "海运集装箱" },
  { start: 38.493, end: 40.849, text: "码头拿来就能直接互换和堆放", highlight: "直接互换" },
  { start: 40.989, end: 42.984, text: "这种按全网用电形状交付" },
  { start: 42.984, end: 46.794, text: "可以相互替代的完整曲线商品，就叫电力互替品", highlight: "电力互替品" },
  { start: 47.094, end: 50.874, text: "曲线所围的总电量叫替量，体现能量本身的价值", highlight: "替量" },
  { start: 51.014, end: 55.137, text: "要是自己的出力对不上这个形状，就去市场上购买调量", highlight: "购买调量" },
  { start: 55.437, end: 57.235, text: "它的全周期总电量为零", highlight: "总电量为零" },
  { start: 57.235, end: 60.112, text: "只把功率从一个时段挪到另一个时段" },
  { start: 60.252, end: 63.878, text: "是一种曲线整形服务，体现平衡调节的价值", highlight: "曲线整形" },
];

// === ACT 5 (dur=69.508s) ===
export const V8_ACT5_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act05_s01', start: 0.000, end: 4.223, text: "用这套规则重算刚才那两台发电机，结果立刻变了样。" },
  s02: { id: 'act05_s02', start: 4.523, end: 11.874, text: "2 号机的调节偏差，由它自己花钱向 1 号机购买调量补齐，不再借全时段边际电价分摊给所有用户。" },
  s03: { id: 'act05_s03', start: 12.174, end: 20.264, text: "2 号机从多赚 20 变成微亏，1 号机靠提供调节正当增收，用户多付的电费从 100 降到了 56。" },
  s04: { id: 'act05_s04', start: 20.564, end: 24.092, text: "放到光伏身上，这套规则同样能把问题理顺。" },
  s05: { id: 'act05_s05', start: 24.392, end: 39.392, text: "光伏白天是中午冲顶、日落归零的单峰，过去发了电直接上网卖，现在要按全网形状交付、还得购买调量，看上去像吃了亏，但接入光伏所需的调节成本从来没有消失，只是散在系统各处。" },
  s06: { id: 'act05_s06', start: 39.692, end: 50.272, text: "责任明确以后，光伏电站可以自由比较：傍晚那两小时的缺口，是自己配储、购买调量，还是和其他电源打捆更划算，哪条便宜走哪条。" },
  s07: { id: 'act05_s07', start: 50.572, end: 69.508, text: "各方角色也随之清晰：普通用电主体是支付方，购买电力互替品换来稳定供电；供电主体交付替量，灵活有余的还能对外出售调量；储能、可调负荷和聚合商这类调节主体净发电量为零，不提供替量，专门靠低充高放和负荷转移产出调量。" },
};

export const V8_ACT5_CAPTIONS: CaptionCue[] = [
  { start: 0.000, end: 4.223, text: "用这套规则重算刚才那两台发电机，结果立刻变了样" },
  { start: 4.523, end: 5.870, text: "2 号机的调节偏差" },
  { start: 5.870, end: 8.565, text: "由它自己花钱向 1 号机购买调量补齐", highlight: "购买调量" },
  { start: 8.705, end: 11.874, text: "不再借全时段边际电价分摊给所有用户" },
  { start: 12.174, end: 14.667, text: "2 号机从多赚 20 变成微亏", highlight: "从多赚 20 变成微亏" },
  { start: 14.807, end: 17.467, text: "1 号机靠提供调节正当增收", highlight: "正当增收" },
  { start: 17.607, end: 20.264, text: "用户多付的电费从 100 降到了 56", highlight: "100" },
  { start: 20.564, end: 24.092, text: "放到光伏身上，这套规则同样能把问题理顺" },
  { start: 24.392, end: 27.741, text: "光伏白天是中午冲顶、日落归零的单峰", highlight: "单峰" },
  { start: 27.881, end: 29.713, text: "过去发了电直接上网卖" },
  { start: 29.853, end: 32.821, text: "现在要按全网形状交付、还得购买调量", highlight: "购买调量" },
  { start: 32.961, end: 34.341, text: "看上去像吃了亏" },
  { start: 34.341, end: 37.890, text: "但接入光伏所需的调节成本从来没有消失" },
  { start: 38.030, end: 39.392, text: "只是散在系统各处" },
  { start: 39.692, end: 42.714, text: "责任明确以后，光伏电站可以自由比较" },
  { start: 42.854, end: 46.430, text: "傍晚那两小时的缺口，是自己配储、购买调量", highlight: "购买调量" },
  { start: 46.570, end: 50.272, text: "还是和其他电源打捆更划算，哪条便宜走哪条", highlight: "哪条便宜走哪条" },
  { start: 50.572, end: 54.411, text: "各方角色也随之清晰：普通用电主体是支付方", highlight: "支付方" },
  { start: 54.551, end: 56.739, text: "购买电力互替品换来稳定供电", highlight: "电力互替品" },
  { start: 56.879, end: 60.461, text: "供电主体交付替量，灵活有余的还能对外出售调量", highlight: "替量" },
  { start: 60.601, end: 65.141, text: "储能、可调负荷和聚合商这类调节主体净发电量为零", highlight: "调节主体" },
  { start: 65.281, end: 69.508, text: "不提供替量，专门靠低充高放和负荷转移产出调量", highlight: "替量" },
];

// === ACT 6 (dur=78.865s) ===
export const V8_ACT6_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act06_s01', start: 0.000, end: 2.717, text: "放到具体行业里，变化会很直接。" },
  s02: { id: 'act06_s02', start: 3.017, end: 12.645, text: "对利用小时数走低的火电厂来说，按贡献而不是按身份算账，做好灵活性改造以后，扎实的爬坡能力本身就能出售调量带来新收入。" },
  s03: { id: 'act06_s03', start: 12.945, end: 28.548, text: "对独立储能来说，过去固定分时电价时期每天两充两放，收益明明白白；进入现货市场后电价波动剧烈，单靠吃价差越来越像在赌行情；多出一条出售调节服务的通道，收入预期就会更加稳定。" },
  s04: { id: 'act06_s04', start: 28.848, end: 42.161, text: "再看水电和工厂，水电站要兼顾防洪、灌溉和航运，储能要考虑循环寿命，工厂排产跟着客户订单变动，厂长熟悉产线功率和班次，但未必清楚自家的用电曲线。" },
  s05: { id: 'act06_s05', start: 42.461, end: 45.832, text: "这些千差万别的约束很难塞进统一的调度模型。" },
  s06: { id: 'act06_s06', start: 46.132, end: 53.567, text: "而调节责任制换了思路：它只考核每个主体对外交付的曲线，内部怎样安排由各家自己决定。" },
  s07: { id: 'act06_s07', start: 53.867, end: 65.159, text: "这不意味着工厂明天就会主动挪负荷，但只要调节有了清晰收益，聚合商和虚拟电厂就有理由上门，帮企业把用电曲线摸清楚，找出能错开的设备和工序。" },
  s08: { id: 'act06_s08', start: 65.459, end: 74.714, text: "遇到输电线路高峰阻塞，也可以以时间换空间，用调量价格引导跨时段错峰，再由年度、月度、日前多个周期逐级衔接。" },
  s09: { id: 'act06_s09', start: 75.014, end: 78.865, text: "执行之前，调度照旧守住 N-1 安全校核的底线。" },
};

export const V8_ACT6_CAPTIONS: CaptionCue[] = [
  { start: 0.000, end: 2.717, text: "放到具体行业里，变化会很直接" },
  { start: 3.017, end: 5.470, text: "对利用小时数走低的火电厂来说" },
  { start: 5.470, end: 7.398, text: "按贡献而不是按身份算账" },
  { start: 7.538, end: 9.030, text: "做好灵活性改造以后", highlight: "灵活性改造" },
  { start: 9.170, end: 12.645, text: "扎实的爬坡能力本身就能出售调量带来新收入", highlight: "新收入" },
  { start: 12.945, end: 17.569, text: "对独立储能来说，过去固定分时电价时期每天两充两放", highlight: "两充两放" },
  { start: 17.709, end: 21.849, text: "收益明明白白；进入现货市场后电价波动剧烈" },
  { start: 21.989, end: 24.518, text: "单靠吃价差越来越像在赌行情", highlight: "赌行情" },
  { start: 24.658, end: 28.548, text: "多出一条出售调节服务的通道，收入预期就会更加稳定", highlight: "更加稳定" },
  { start: 28.848, end: 33.329, text: "再看水电和工厂，水电站要兼顾防洪、灌溉和航运" },
  { start: 33.469, end: 37.716, text: "储能要考虑循环寿命，工厂排产跟着客户订单变动" },
  { start: 37.856, end: 42.161, text: "厂长熟悉产线功率和班次，但未必清楚自家的用电曲线", highlight: "用电曲线" },
  { start: 42.461, end: 45.832, text: "这些千差万别的约束很难塞进统一的调度模型" },
  { start: 46.132, end: 48.109, text: "而调节责任制换了思路", highlight: "调节责任制" },
  { start: 48.109, end: 51.074, text: "它只考核每个主体对外交付的曲线" },
  { start: 51.214, end: 53.567, text: "内部怎样安排由各家自己决定", highlight: "自己决定" },
  { start: 53.867, end: 56.640, text: "这不意味着工厂明天就会主动挪负荷" },
  { start: 56.780, end: 58.745, text: "但只要调节有了清晰收益" },
  { start: 58.745, end: 61.247, text: "聚合商和虚拟电厂就有理由上门", highlight: "虚拟电厂" },
  { start: 61.387, end: 65.159, text: "帮企业把用电曲线摸清楚，找出能错开的设备和工序", highlight: "用电曲线" },
  { start: 65.459, end: 68.894, text: "遇到输电线路高峰阻塞，也可以以时间换空间", highlight: "以时间换空间" },
  { start: 69.034, end: 71.184, text: "用调量价格引导跨时段错峰", highlight: "跨时段错峰" },
  { start: 71.324, end: 74.714, text: "再由年度、月度、日前多个周期逐级衔接" },
  { start: 75.014, end: 78.865, text: "执行之前，调度照旧守住 N-1 安全校核的底线", highlight: "N-1 安全校核" },
];

// === ACT 7 (dur=34.182s) ===
export const V8_ACT7_S: Record<string, SentenceAnchor> = {
  s01: { id: 'act07_s01', start: 0.000, end: 1.146, text: "再回到傍晚六点。" },
  s02: { id: 'act07_s02', start: 1.446, end: 6.204, text: "过去调节需求没有渠道提前消化，只能被迫在傍晚集中爆发。" },
  s03: { id: 'act07_s03', start: 6.504, end: 19.640, text: "现在储能在午间低谷充电，有条件的工商业把部分工序挪到中午，光伏和火电提前在市场里完成替量与调量的衔接，平衡负担就分散到了更早的时段、更多的参与者身上。" },
  s04: { id: 'act07_s04', start: 19.940, end: 30.549, text: "调度稳稳守住安全底线，市场把调节的价值标得明明白白，支撑平衡的能力从各方的日常经营里自然长了出来，这就是内生安全。" },
  s05: { id: 'act07_s05', start: 30.849, end: 34.182, text: "电力平衡这道题，终于可以让更多人一起来解了。" },
};

export const V8_ACT7_CAPTIONS: CaptionCue[] = [
  { start: 0.000, end: 1.146, text: "再回到傍晚六点", highlight: "傍晚六点" },
  { start: 1.446, end: 3.759, text: "过去调节需求没有渠道提前消化" },
  { start: 3.899, end: 6.204, text: "只能被迫在傍晚集中爆发" },
  { start: 6.504, end: 8.483, text: "现在储能在午间低谷充电", highlight: "午间低谷充电" },
  { start: 8.623, end: 11.426, text: "有条件的工商业把部分工序挪到中午", highlight: "挪到中午" },
  { start: 11.566, end: 15.475, text: "光伏和火电提前在市场里完成替量与调量的衔接", highlight: "替量" },
  { start: 15.615, end: 19.640, text: "平衡负担就分散到了更早的时段、更多的参与者身上", highlight: "分散" },
  { start: 19.940, end: 21.845, text: "调度稳稳守住安全底线" },
  { start: 21.845, end: 24.512, text: "市场把调节的价值标得明明白白" },
  { start: 24.652, end: 28.491, text: "支撑平衡的能力从各方的日常经营里自然长了出来", highlight: "自然长了出来" },
  { start: 28.631, end: 30.549, text: "这就是内生安全", highlight: "内生安全" },
  { start: 30.849, end: 34.182, text: "电力平衡这道题，终于可以让更多人一起来解了", highlight: "更多人" },
];

// 以《适应新型电力系统的电力互替品市场（六）协同竞价》表 1 为两时段算例。
// 保留双机实景、推近跟拍与俯视收幅。所有显示量由同一组出力、成本、结算单价计算。
import React from 'react';
import { Video } from '@motionharness/sdk';
import { CX, FontPack, GT, H, MediaPackV12, STEADY_NUM_STYLE, W } from '../lib/tokens_v13';
import { EDITORIAL, INOUT, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V12_ACT3_CAPTIONS, V12_ACT3_S } from '../lib/timeline_full_v13';
import { CaptionStripV10, CleanGreenStage, FULL, SVG_FULL } from '../components/V13Kit';

export interface Act03SceneV15Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV12;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V12_ACT3_S;
const T_COST = S.s03.start;
const T_PRICE = S.s04.start;
const T_SPLIT = S.s05.start;
const T_END = S.s06.start;
const blue = '#18628C';
const copper = '#A45818';
const green = GT.emerald;
const left = 112;
const right = W - left;
const width = right - left;
const stage = (t: number, a: number, b: number) => smoothstep(invLerp(a, b, t));
const lift = (t: number, a: number, b: number) => EDITORIAL(invLerp(a, b, t));
const translate = (x: number, y: number) => 'translate(' + x + ' ' + y + ')';
const sign = (x: number) => (x < 0 ? '−' : '+') + Math.abs(x);
const number = (x: number) => x.toLocaleString('en-US');
const cost = (p: number) => p * p / 20 + 20 * p + 50;

// 两时段各 1 小时。供给与需求始终平衡，2 号机每让出 1，1 号机就补足 1。
function settle(shift: number) {
  const p1 = [100 + shift, 50 - shift];
  const p2 = [100 - shift, 50 + shift];
  const load = p1.map((value, i) => value + p2[i]);
  const price = p1.map(value => value / 10 + 20);
  const fuel = (p: number[]) => cost(p[0]) + cost(p[1]);
  const pay = (p: number[]) => p[0] * price[0] + p[1] * price[1];
  const totalCost = fuel(p1) + fuel(p2);
  return { p1, p2, load, price, totalCost, bill: pay(load), profit: pay(load) - totalCost,
    costs: [fuel(p1), fuel(p2)], gains: [pay(p1) - fuel(p1), pay(p2) - fuel(p2)] };
}
const before = settle(0);
const after = settle(10);
const deltaCost = after.totalCost - before.totalCost;
const deltaPay = after.bill - before.bill;
const gains = after.gains.map((g, i) => g - before.gains[i]);

// 原生 1080×1920 的表盘圆心。帧来自 Scene_A_TwinTurbine_v6 的 1 基帧索引。
// 直接跟踪实际表盘，避免套用匀速轨迹导致横移换向时引线漂离。
const dials = [
  [1, 369, 865, 750, 865], [100, 369, 864, 749, 865], [180, 365, 865, 751, 865],
  [240, 362, 865, 750, 865], [300, 354, 866, 752, 866], [330, 347, 867, 751, 868],
  [370, 331, 867, 749, 870], [410, 306, 870, 738, 872], [450, 276, 872, 725, 875],
  [490, 240, 875, 709, 878], [530, 211, 874, 694, 881], [580, 196, 875, 688, 882],
  [610, 207, 875, 697, 882], [640, 231, 877, 722, 882], [670, 263, 878, 758, 881],
  [700, 304, 880, 799, 881], [730, 347, 881, 840, 880], [760, 388, 882, 878, 879],
  [790, 422, 882, 910, 877], [820, 441, 881, 929, 874], [840, 446, 881, 933, 873],
  [880, 435, 880, 914, 874], [920, 416, 875, 866, 870], [960, 394, 870, 815, 869],
  [1000, 376, 864, 776, 863], [1050, 366, 863, 756, 862],
];
function trackDial(frame: number, i: number) {
  const k = dials.findIndex(d => d[0] >= frame);
  const b = dials[k < 0 ? dials.length - 1 : k];
  const a = dials[Math.max(0, k - 1)];
  const u = invLerp(a[0], b[0], frame);
  return [lerp(a[1 + i * 2], b[1 + i * 2], u), lerp(a[2 + i * 2], b[2 + i * 2], u)];
}

type Moment = { t: number; fonts: FontPack };
const ShotAndTraces: React.FC<Moment & { media: MediaPackV12 }> = ({ t, fonts, media }) => {
  const compact = INOUT(invLerp(T_COST - 0.48, T_COST + 1.72, t));
  const exit = stage(t, T_SPLIT - 0.5, T_SPLIT + 0.40);
  const back = stage(t, 26.60, 27.42);
  // 主机位在 2 号机降速时移向右侧，到补位时移向左侧。俯视镜头的首尾姿态重合。
  const frame = Math.min(1050, 1 + 28 * (t + 0.5) + 0.82 * Math.max(0, t - 9.6) ** 2);
  // 计算展开时把俯视机位缓慢落稳，21 秒只用原镜头前 2.05 秒，避免环绕循环。
  const orbit = 2.05 * stage(t, 26.54, T_SPLIT + 0.40);
  const cy = lerp(951 + 88 * stage(t, 3.6, 11.1), 340 - 95 * exit, compact);
  const sc = lerp(1.024 - 0.023 * stage(t, 0, 9), 0.925 + 0.005 * stage(t, 28, 46.5), compact);
  const hero = stage(t, 0.4, 1.0) * (1 - stage(t, 4.5, 5.36));
  const wire = stage(t, 5.30, 6.62);
  const graphs = stage(t, 6.67, 7.53);
  const profile = stage(t, 19.04, 21.56);
  const now = settle(Math.round(10 * profile));
  const emphasize = [
    stage(t, 22.01, 22.56) * (1 - stage(t, 25.78, 26.36)),
    stage(t, 14.42, 15.10) * (1 - stage(t, 21.86, 22.44)),
  ];
  const active = Math.max(...emphasize);
  const slip = stage(t, 16.53, 17.92);
  const num = { ...STEADY_NUM_STYLE, fontFamily: fonts.dinBlack + ', ' + fonts.cnHeavy };
  const feather = 11 * compact;
  const plate: React.CSSProperties = {
    ...FULL, objectFit: 'cover',
    maskImage: 'linear-gradient(90deg, transparent, black ' + feather + '%, black ' + (100 - feather) + '%, transparent)',
  };
  return <>
    <div style={{
      ...FULL, opacity: 1 - exit, zIndex: 10,
      transform: 'translateY(' + (cy - 960) + 'px) scale(' + sc + ')',
      maskImage: 'linear-gradient(transparent 10%, black 43%, black 61%, transparent 68%)',
      filter: 'brightness(0.98) contrast(1.14) saturate(1.24)',
    }}>
      {back < 1 && <Video key="turbine" asset={media.sceneATurbineV5} holdAt={(frame - 1) / 60} style={plate} />}
      {back > 0 && <Video key="overview" asset={media.sceneAOverviewLoopV6} holdAt={orbit} style={{ ...plate, opacity: back }} />}
    </div>
    {compact < 1 && <svg style={{ ...SVG_FULL, zIndex: 16 }} viewBox={'0 0 ' + W + ' ' + H}
      fontFamily={fonts.cnHeavy} textAnchor="middle" fill={GT.ink}>
      <text x={CX} y={355 + 46 * (1 - hero)} fontSize="68" opacity={hero}>两台发电机的账本</text>
      <g opacity={1 - stage(t, 25.80, 26.67)}>
        {[0, 1].map(i => {
          const c = i === 0 ? blue : copper;
          const [px, py] = trackDial(frame, i);
          const x = CX + (px - CX) * sc;
          const y = cy + (py - 960) * sc;
          const xc = [219, 861][i];
          const z = emphasize[i];
          const pos = stage(t, 5.18 + i * 0.14, 6.04 + i * 0.14);
          const r = 32 + stage(frame, 325, 545) * 7;
          const end = lerp(262, 624, graphs);
          const d = 'M ' + x + ' ' + (y - r) + ' V ' + (y - r - 32) +
            ' C ' + x + ' 725 ' + xc + ' 765 ' + xc + ' 661 V ' + end;
          return <g key={i} opacity={1 - (active - z) * 0.54}>
            <circle cx={x} cy={y} r={r} stroke={c} strokeWidth={2.2 + z} fill="none"
              opacity={stage(t, 5.00, 5.48) * (0.45 + z * 0.5)} />
            <circle cx={x} cy={y} r={r + 7 + Math.sin(t * 5) * 2.6} stroke={c} strokeWidth={1.3}
              fill="none" opacity={z * 0.60} />
            <path d={d} pathLength="1" strokeDasharray="1 1" strokeDashoffset={1 - pos}
              fill="none" stroke={c} strokeWidth={1.8 + z} opacity={Math.min(1, pos * 7) * 0.65} />
            <circle cx={xc} cy={end} r={4.3} fill={c} opacity={pos} />
          </g>;
        })}
        {/* 两条输入母线汇于用电端，随后从三个节点分别展开同尺度的峰谷曲线。 */}
        {[blue, copper].map((c, i) => {
          const from = i === 0 ? 309 : 771;
          const to = i === 0 ? 441 : 639;
          const p = stage(t, 6.03 + i * 0.12, 6.61 + i * 0.12);
          return <g key={i} opacity={p}>
            <line x1={from} y1="211" x2={lerp(from, to, p)} y2="211" stroke={c} strokeWidth="2.4" />
            <circle cx={lerp(from, to, (t * 0.70) % 1)} cy="211" r="5.7" fill={c} opacity={p * p} />
          </g>;
        })}
        {[
          { x: 219, c: blue, title: '1 号机', p: now.p1, start: 9.50, hi: emphasize[0] },
          { x: CX, c: green, title: '用户负荷', p: now.load, start: 6.65, hi: 0 },
          { x: 861, c: copper, title: '2 号机', p: now.p2, start: 9.71, hi: emphasize[1] },
        ].map(({ x, c, title, p, start, hi }, i) => {
          const arrive = lift(t, [5.83, 6.35, 5.97][i], [6.45, 6.96, 6.60][i]);
          const reveal = stage(t, start, i === 1 ? 8.26 : start + 2.44);
          const y0 = 546 - p[0] * 1.07;
          const y1 = 546 - p[1] * 1.07;
          return <g key={i} transform={translate(x, (1 - arrive) * 58)} opacity={arrive}>
            <text y={227} fontSize={i === 1 ? 42 : 39} fill={c}>{title}</text>
            <g opacity={graphs * (1 - (active - hi) * 0.25)}>
              {[0, 100, 200].map(q => <line key={q} x1="-116" x2="116" y1={546 - q * 1.07} y2={546 - q * 1.07}
                stroke={GT.ink2} strokeWidth={q === 0 ? 1.75 : 1.1} opacity={q === 0 ? 0.42 : 0.24}
                strokeDasharray={q === 0 ? undefined : '4 7'} />)}
              {i !== 1 && <path d="M-91 439 L91 492.5" fill="none" stroke={c}
                strokeDasharray="6 7" strokeWidth={2.5} opacity={profile * 0.55} />}
              <path d={'M-91 ' + y0 + ' L' + lerp(-91, 91, reveal) + ' ' + lerp(y0, y1, reveal)}
                stroke={c} fill="none" strokeWidth={6 + hi * 2} strokeLinecap="round" opacity={Math.min(1, reveal * 8)} />
              {[-91, 91].map((px, j) => {
                const py = j === 0 ? y0 : y1;
                const visible = j === 0 ? stage(t, start, start + 0.46) : stage(reveal, 0.72, 1);
                return <g key={px}>
                  <text x={px} y={594} fill={GT.ink2} fontSize={29}>{j === 0 ? '高峰' : '低谷'}</text>
                  <g opacity={visible}>
                    <circle cx={px} cy={py} r={8 + hi * 2} fill={c} stroke={GT.bgTop} strokeWidth="3" />
                    <text x={px} y={py - 23 - 14 * (1 - visible)} style={num} fontSize={51} fill={c}>{p[j]}</text>
                  </g>
                </g>;
              })}
            </g>
          </g>;
        })}
        <g opacity={emphasize[1]} transform={translate(0, (1 - emphasize[1]) * 22)}>
          <text x={446} y={1354} textAnchor="end" fontSize="38">2 号机爬坡上限</text>
          <text x={478} y={1357} textAnchor="start" fontSize="54" fill={copper} style={num}>80</text>
          <path d="M565 1341 H635 M622 1328 L635 1341 L622 1354" stroke={copper} fill="none" strokeWidth={3}
            opacity={stage(t, 16.38, 16.77)} />
          <text x={662} y={1357} textAnchor="start" fontSize="54" fill={copper} style={num}
            opacity={stage(t, 16.57, 16.97)}>{Math.round(80 - 50 * slip)}</text>
          <text x={749} y={1354} textAnchor="start" fontSize="35" fill={GT.ink2} fontFamily={fonts.dinMed}>MW/h</text>
        </g>
        <g opacity={emphasize[0]} transform={translate(0, (1 - emphasize[0]) * 22)}>
          <text x={CX} y={1354} fontSize="40" fill={blue}>1 号机补位　高峰多发 10　低谷少发 10</text>
        </g>
      </g>
    </svg>}
  </>;
};

// 同尺上下排，矩形宽度是该时段电量，高度是统一结算单价，面积是实际电费。
// 每份单价升降只移动同样的 5.7 px。红绿增量带始终封闭在原、新价格线之间。
const ClearingRows: React.FC<Moment> = ({ t, fonts }) => {
  const enter = lift(t, T_PRICE - 0.04, T_PRICE + 0.7);
  const num = { ...STEADY_NUM_STYLE, fontFamily: fonts.dinBlack + ', ' + fonts.cnHeavy };
  return <g opacity={enter}>
    <text x={left} y={636} fontSize={43} fill={GT.ink}>统一边际定价</text>
    <text x={right} y={636} fontSize={31} textAnchor="end" fill={GT.ink2}>电量 × 单价</text>
    {[0, 1].map(i => {
      const peak = i === 0;
      const qty = after.load[i];
      const unitX = width / after.load[0];
      const unitY = 5.7;
      const a = T_PRICE + 0.30 + i * 0.42;
      const paint = lift(t, a, a + 0.62);
      const reprice = peak ? stage(t, 35.57, 37.40) : stage(t, 41.66, 43.17);
      const showDifference = peak ? stage(t, 37.75, 38.48) : stage(t, 43.34, 43.99);
      const showPayment = peak ? lift(t, 39.74, 40.48) : lift(t, 44.84, 45.50);
      const base = peak ? 932 : 1293;
      const old = before.price[i];
      const price = after.price[i];
      const delta = price - old;
      const y0 = -old * unitY;
      const y = -lerp(old, price, reprice) * unitY;
      const color = peak ? GT.coral : green;
      const focus = peak ? 1 - stage(t, 41.20, 41.84) : stage(t, 41.20, 41.84);
      const w = qty * unitX;
      const up = stage(t, a, a + 1.10);
      const startAt = peak ? 37.37 : 42.95;
      const tracer = stage(t, startAt, startAt + 1.72);
      return <g key={i} transform={translate(left, base + 22 * (1 - paint))} opacity={paint * (0.71 + focus * 0.29)}>
        <text y={-216} fontSize={38} fill={GT.ink}>{peak ? '高峰' : '低谷'}　{qty} 份</text>
        <text x={width} y={-216} textAnchor="end" fontSize={35} fill={GT.ink2} opacity={1 - reprice}>每份 {old} 元</text>
        <text x={width} y={-216} textAnchor="end" fontSize={35} fill={color} opacity={reprice}>每份 {old} → {price} 元</text>
        {[0, 100, 200].map(q => <line key={q} x1={q * unitX} x2={q * unitX} y1={-182} y2={5}
          stroke={GT.ink3} strokeWidth="1.4" strokeDasharray="4 7" opacity={0.49} />)}
        <line x1={0} x2={width} y1={0} y2={0} stroke={GT.ink3} strokeWidth={1.7} />
        {[after.p2[i], after.p1[i]].map((power, j) => {
          const x = j === 0 ? 0 : unitX * after.p2[i];
          const ww = power * unitX;
          const col = j === 0 ? copper : blue;
          const grow = stage(t, a + j * 0.24, a + 0.94 + j * 0.24);
          const hh = -y * grow;
          return <g key={j} transform={translate(x, 0)}>
            <rect y={-hh} width={ww} height={hh} fill={j === 0 ? GT.amber : GT.thermalBlue}
              fillOpacity={j === 0 ? 0.16 : 0.20} />
            <line x1={ww} x2={ww} y1={-hh} y2={0} stroke={col} strokeWidth={1.7} opacity={grow * 0.72} />
            <g textAnchor="middle" opacity={stage(grow, 0.43, 0.90)} transform={translate(ww / 2, -hh / 2)}>
              <text y="-5" fontSize="29" fill={col}>{2 - j} 号机</text>
              <text y="42" style={num} fontSize="46" fill={col}>{power}</text>
            </g>
          </g>;
        })}
        <g opacity={stage(up, 0.82, 1)}>
          <line x1="0" x2={w} y1={y0} y2={y0} stroke={GT.ink2} strokeWidth={1.5}
            strokeDasharray="4 5" opacity={reprice * 0.78} />
          <rect x="0" y={Math.min(y0, y)} width={w} height={Math.abs(y - y0)} fill={color} opacity={0.23} />
          <line x1="0" x2={w} y1={y} y2={y} stroke={reprice > 0 ? color : GT.ink2} strokeWidth="3.4" />
          <circle cx={w * tracer} cy={y} r="7" fill={color} opacity={Math.sin(Math.PI * tracer)} />
        </g>
        <g opacity={showDifference}>
          <text y="62" fontSize="34" fill={GT.ink2}>{sign(delta)} 元 × {qty} 份</text>
          <text x={width} y={62 + 12 * (1 - showPayment)} fontSize={40} textAnchor="end"
            fill={color} opacity={showPayment}>{peak ? '多付' : '少付'} {Math.abs(delta * qty)} 元</text>
        </g>
      </g>;
    })}
  </g>;
};

type RowProps = Moment & {
  y: number; start: number; label: string; old: number; amount: number; color: string;
};
const MoneyRow: React.FC<RowProps> = ({ t, fonts, y, start, label, old, amount, color }) => {
  const p = lift(t, start, start + 0.76);
  const reveal = stage(t, start + 0.18, start + 0.81);
  const delta = amount - old;
  return <g transform={translate(0, y + (1 - p) * 36)} opacity={p}>
    <text x={left} fontSize="38" fill={GT.ink}>{label}</text>
    <g fontFamily={fonts.dinBold} style={STEADY_NUM_STYLE} fontSize="47">
      <text x={518} textAnchor="end" fill={GT.ink2}>{number(old)}</text>
      <path d="M551 -16 H617 M606 -27 L617 -16 L606 -5" stroke={GT.ink3} strokeWidth="2.8" fill="none" />
      <text x={769} textAnchor="end" fill={GT.ink} opacity={reveal}>{number(amount)}</text>
      <text x={right} textAnchor="end" fill={color} fontSize="52" opacity={reveal}>{sign(delta)}</text>
    </g>
  </g>;
};

const RunningCost: React.FC<Moment> = ({ t, fonts }) => {
  const enter = lift(t, T_COST + 0.47, T_COST + 1.39);
  const leave = stage(t, T_PRICE - 0.49, T_PRICE + 0.11);
  const total = lift(t, 29.11, 29.86);
  return <g transform={translate(0, 55 * (1 - enter) - 42 * leave)} opacity={enter * (1 - leave)}>
    <text x={left} y={715} fontSize="52" fill={GT.ink}>发电成本</text>
    <text x={right} y={714} fontSize="32" textAnchor="end" fill={GT.ink2}>两时段合计（元）</text>
    <line x1={left} x2={right} y1="768" y2="768" stroke={GT.hairlineStrong} strokeWidth="2" />
    {[0, 1].map(i => <MoneyRow key={i} t={t} fonts={fonts} y={893 + 132 * i} start={27.18 + i * 0.47}
      label={(i + 1) + ' 号机'} old={before.costs[i]} amount={after.costs[i]} color={i === 0 ? blue : copper} />)}
    <line x1={left} x2={right} y1="1084" y2="1084" stroke={GT.hairlineStrong} strokeWidth="2" />
    <g opacity={total} transform={translate(0, (1 - total) * 28)}>
      <text x={left} y={1210} fontSize="40" fill={GT.ink}>系统合计</text>
      <text x={left} y={1290} fontSize="48" fill={GT.ink2}>{number(before.totalCost)} → {number(after.totalCost)}</text>
      <text x={right} y={1292} fontFamily={fonts.dinBlack} fontSize="141" textAnchor="end" fill={green}
        style={STEADY_NUM_STYLE}>{sign(deltaCost)}</text>
    </g>
  </g>;
};

// 付款增量先从下方推演升到页首。再按同一个“元→像素”比例把 100 分解为 20、60、20。
const Ledger: React.FC<Moment> = ({ t, fonts }) => {
  const move = INOUT(invLerp(T_SPLIT - 0.32, T_SPLIT + 0.93, t));
  const show = lift(t, T_SPLIT + 0.10, T_SPLIT + 0.75);
  const payment = lift(t, 47.30, 48.24);
  const division = stage(t, 48.44, 49.64);
  const notice = stage(t, T_END + 0.18, T_END + 1.64);
  const close = stage(t, 58.56, 60.09);
  const modes = [
    { label: '成本', value: deltaCost, color: green, from: 48.18, p: 0 },
    { label: '1 号机', value: gains[0], color: blue, from: 50.28, p: deltaCost },
    { label: '2 号机', value: gains[1], color: copper, from: 52.03, p: deltaCost + gains[0] },
  ];
  const unit = width / deltaPay;
  const yBar = 774;
  const open = lift(t, 47.36, 48.34);
  const leaveRoom = stage(t, 55.0, 57.2);
  return <g opacity={show} transform={translate(0, (1 - move) * 450 - 21 * leaveRoom)}>
    <text x={left} y="245" fontSize="58" fill={GT.ink}>用户净多付</text>
    <text x={right} y={265 + (1 - payment) * 24} fill={GT.coral} fontFamily={fonts.dinBlack}
      fontSize="147" textAnchor="end" style={STEADY_NUM_STYLE} opacity={payment}>{sign(deltaPay)}</text>
    <text x={left} y="335" fill={GT.ink2} fontSize="32">高峰多付 200 元，低谷少付 100 元</text>
    <line x1={left} x2={right} y1="382" y2="382" stroke={GT.hairlineStrong} strokeWidth="2" />
    <MoneyRow t={t} fonts={fonts} y={460} start={47.03} label="用户电费" old={before.bill} amount={after.bill} color={GT.coral} />
    <MoneyRow t={t} fonts={fonts} y={565} start={47.81} label="发电成本" old={before.totalCost} amount={after.totalCost} color={green} />
    <MoneyRow t={t} fonts={fonts} y={670} start={48.64} label="电厂利润" old={before.profit} amount={after.profit} color={GT.ink} />
    <g transform={translate(left, yBar)}>
      <rect x="0" y="0" width={width * open} height="116" fill={GT.coral}
        opacity={(1 - division) * 0.6 + 0.04} />
      {modes.map(({ label, value, from, color, p }, i) => {
        const grow = stage(t, from, from + 1.03);
        const dim = i === 2 ? 1 : (1 - close * 0.25);
        const ww = unit * value * grow;
        const center = ww / 2;
        const title = stage(grow, 0.58, 0.91);
        const focus = i === 2 ? close * 9 : 0;
        // 标注中心与柱段的活动质心共享 ww，段宽容得下文字时才显字。
        return <g key={i} transform={translate(p * unit, 0)} opacity={dim}>
          <rect x={0} y={-focus} width={ww} height={116 + 2 * focus} fill={color} />
          <g transform={translate(center, 58 - (1 - grow) * 12)}
            opacity={title} fill="#FCFEFB" textAnchor="middle">
            <text y={-9} fontSize="30">{label}</text>
            <text y={39} fontSize="47" style={STEADY_NUM_STYLE} fontFamily={fonts.dinBlack}>{sign(value)}</text>
          </g>
        </g>;
      })}
      <path d={'M' + unit * deltaCost + ' -12 v-16 H' + width + ' v16'}
        fill="none" stroke={GT.ink2} strokeWidth="2" opacity={stage(t, 49.05, 49.68)} />
    </g>
    {[0, 1].map(i => <MoneyRow key={i} t={t} fonts={fonts} y={1024 + 105 * i}
      start={modes[i + 1].from + 0.28} label={(i + 1) + ' 号机利润'}
      old={before.gains[i]} amount={after.gains[i]} color={i === 0 ? blue : copper} />)}
    <line x1={left} x2={right} y1="1204" y2="1204" stroke={GT.hairlineStrong} strokeWidth={2} opacity={notice} />
    <g opacity={notice * (1 - stage(t, 58.45, 58.93))}>
      <text x={CX} y={1336 + 22 * (1 - notice)} textAnchor="middle" fontSize="49" fill={GT.ink}>调节缺口，由全体用户买单</text>
    </g>
    <g opacity={close} transform={translate(CX, 1336 + (1 - close) * 31 - 7 * stage(t, 60, 64))}>
      <text textAnchor="middle" fontSize="49" fill={GT.ink}>爬坡变慢，<tspan fill={copper}>2 号机仍多赚 20 元</tspan></text>
    </g>
  </g>;
};

export const Act03SceneV15: React.FC<Act03SceneV15Props> = ({
  t, fonts, media, captions = V12_ACT3_CAPTIONS, captionT = t,
}) => {
  const off = stage(t, T_SPLIT - 0.35, T_SPLIT + 0.30);
  return (
    <CleanGreenStage radialTint="rgba(35, 117, 145, 0.06)" gridOpacity={0.72}>
      {t < T_SPLIT + 0.41 && <ShotAndTraces t={t} fonts={fonts} media={media} />}
      {t > T_COST && <svg style={{ ...SVG_FULL, zIndex: 24 }} viewBox={'0 0 ' + W + ' ' + H}
        fontFamily={fonts.cnHeavy} fill={GT.ink}>
        {t < T_PRICE + 0.15 && <RunningCost t={t} fonts={fonts} />}
        {t > T_PRICE - 0.05 && off < 1 && <g transform={translate(0, -130 * off)} opacity={1 - off}>
          <ClearingRows t={t} fonts={fonts} />
        </g>}
        {t > T_SPLIT - 0.32 && <Ledger t={t} fonts={fonts} />}
      </svg>}
      <CaptionStripV10 t={captionT} cues={captions} theme="light" fonts={fonts} />
    </CleanGreenStage>
  );
};

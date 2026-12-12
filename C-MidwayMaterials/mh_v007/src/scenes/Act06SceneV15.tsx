// 第六幕。镜头以幕内旁白秒数定位，机组功率和荷电量均为演示值。
import React from 'react';
import {
  CX,
  FontPack,
  GT,
  H,
  MediaPackV12,
  W,
  huadongTotalLoad,
  sampleCurvePath,
  CONGESTION_BEFORE_V12 as before,
  CONGESTION_AFTER_V12 as after,
} from '../lib/tokens_v13';
import { EDITORIAL, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V12_ACT6_CAPTIONS, V12_ACT6_S } from '../lib/timeline_full_v13';
import { CaptionStripV10, CleanGreenStage, FluidPlate, FULL, SVG_FULL } from '../components/V13Kit';

export interface Act06SceneV15Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV12;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V12_ACT6_S;
const T_STORAGE = S.s03.start;
const T_HYDRO = S.s04.start;
const T_PRICE = S.s07.start;
const T_CONGEST = S.s08.start;
const T_SCALES = S.s09.start;
const XF = 0.45;
const phase = (t: number, a: number, b: number) => smoothstep(invLerp(a, b, t));
const mint = '#85F3C8';
const honey = '#FFD595';
type Shot = Pick<Act06SceneV15Props, 't' | 'fonts' | 'media'>;

// 只在第一段管线实景上展示变化，给第二段冷却塔留足画面。
const ThermalFlex: React.FC<Shot> = ({ t, fonts, media }) => {
  const intro = EDITORIAL(invLerp(2.5, 3.36, t));
  const info = intro * (1 - phase(t, 6.3, 7.22));
  const growth = phase(t, 3.0, 5.55);
  return (
    <div style={FULL}>
      <FluidPlate
        assets={[media.v11_10, media.s10Thermal]}
        localT={t}
        shotDur={T_STORAGE}
        clipDur={6.55}
        zoomFrom={1.01}
        zoomTo={1.078}
        brightness={1}
        saturate={0.95}
      />
      {info > 0 && (
        <div style={{ ...FULL, opacity: info, background: 'linear-gradient(180deg,rgba(8,26,26,.90),rgba(8,26,26,.66) 25%,transparent 42%)' }}>
          <svg style={SVG_FULL} viewBox="0 0 1080 1920">
            <g transform={`translate(0 ${24 * (1 - intro)})`} fill="white" fontFamily={fonts.cnHeavy}>
              <text x="96" y="230" fontSize="51">
                火电厂的两笔账
              </text>
              {['发电利用小时', '调节能力'].map((label, i) => {
                const x = 98 + i * 470;
                const h = lerp(i ? 42 : 146, i ? 146 : 72, growth);
                return (
                  <g key={label} opacity={EDITORIAL(invLerp(2.8 + 1.15 * i, 3.65 + 1.15 * i, t))}>
                    <path d={`M${x} 460h400`} stroke="#fff" opacity=".5" strokeWidth="2" />
                    <rect x={x} y={460 - h} width="82" height={h} fill={i ? mint : '#B9DEFF'} />
                    <text x={x + 111} y="369" fontSize="32">
                      {label}
                    </text>
                    <text x={x + 111} y="425" fill={i ? mint : '#B9DEFF'} fontSize="39">
                      {i ? '爬坡增收' : '逐渐减少'}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      )}
    </div>
  );
};

// 一天 24 个整点报价。两份现货预测、同一储能物理边界，图中两条曲线共享横坐标。
const tou = Array.from({ length: 24 }, (_, h) => (h < 6 ? 0.22 : h < 11 ? 0.76 : h < 16 ? 0.24 : h < 21 ? 0.84 : 0.44));
const forecast = [
  0.27, 0.21, 0.13, 0.26, 0.24, 0.3, 0.54, 0.67, 0.43, 0.82, 0.66, 0.58, 0.24, 0.13, 0.19, 0.34, 0.78, 0.87, 0.61, 0.72, 0.53, 0.4, 0.37, 0.31,
];
const update = [
  0.32, 0.31, 0.26, 0.21, 0.15, 0.24, 0.35, 0.39, 0.62, 0.68, 0.86, 0.75, 0.47, 0.39, 0.27, 0.14, 0.19, 0.3, 0.47, 0.75, 0.95, 0.81, 0.55, 0.39,
];
// 离散状态 10/30/50/70/90%，首尾 10%，每小时最多±20%。只作图解，非实际电站指令。
function plan(price: number[]) {
  let best = [0, -Infinity, -Infinity, -Infinity, -Infinity];
  const parents: number[][] = [];
  for (const p of price) {
    const prev: number[] = [];
    best = best.map((_, end) => {
      let score = -Infinity;
      for (let start = Math.max(0, end - 1); start <= Math.min(4, end + 1); start++) {
        const q = start - end;
        const next = best[start] + (q > 0 ? p * 0.94 : q < 0 ? -p / 0.94 : 0) - Math.abs(q) * 0.05;
        if (next > score) {
          score = next;
          prev[end] = start;
        }
      }
      return score;
    });
    parents.push(prev);
  }
  const route = [0];
  for (let h = 23; h >= 0; h--) route.unshift(parents[h][route[0]]);
  return route.map((i) => 0.1 + i * 0.2);
}
const fixedSoc = Array.from(
  { length: 25 },
  (_, h) =>
    0.1 +
    0.2 * (Math.min(4, Math.max(0, h - 1)) - Math.min(4, Math.max(0, h - 7)) + Math.min(4, Math.max(0, h - 12)) - Math.min(4, Math.max(0, h - 17))),
);
const socA = plan(forecast),
  socB = plan(update);
const graphX = (h: number) => 166 + h * 33;
const graphY = (base: number, val: number) => base - val * 320;
function series(values: number[], base: number, step = false) {
  return values
    .map(
      (v, i) =>
        (i === 0 ? 'M' : step ? 'V' : 'L') +
        (i === 0 || !step ? graphX(i) + ' ' : '') +
        graphY(base, v).toFixed(2) +
        (step ? 'H' + graphX(i + 1) : ''),
    )
    .join(' ');
}
const windows = [
  [1, 5],
  [7, 11],
  [12, 16],
  [17, 21],
];
const RevenuePaths = [
  ['配合光伏', '午间充电，晚间放电', 26.08, GT.amber],
  ['响应配网邀约', '降低台区尖峰负荷', 28.075, GT.emerald],
  ['接入虚拟电厂', '聚合多台设备的调节能力', 29.313, GT.thermalBlue],
  ['园区互补', '错开相邻园区的用电高峰', 30.817, GT.factoryPurple],
] as const;

const StorageSpotAndCases: React.FC<Pick<Shot, 't' | 'fonts'>> = ({ t, fonts }) => {
  const spot = phase(t, 18.17, 19.55);
  const revision = phase(t, 20.18, 22.38);
  const socShift = phase(t, 18.49, 19.95),
    revised = phase(t, 20.46, 22.69);
  const cases = phase(t, 23.45, 24.25);
  const price = tou.map((p, i) => lerp(p, lerp(forecast[i], update[i], revision), spot));
  const soc = fixedSoc.map((s, i) => lerp(s, lerp(socA[i], socB[i], revised), socShift));
  const hr = t < 18.17 ? lerp(0, 24, invLerp(13.65, 17.83, t)) : lerp(6.8, 19.54, phase(t, 18.17, 23.37));
  const x = graphX(hr),
    k = Math.min(23, Math.floor(hr));
  const yPrice = graphY(702, price[k]),
    ySoc = graphY(1260, lerp(soc[k], soc[k + 1], hr - k));
  const reveal = EDITORIAL(invLerp(T_STORAGE - XF, 13.37, t));
  const title = spot < 0.5 ? '一天两充两放' : '预测变了，何时充放？';
  return (
    <CleanGreenStage gridOpacity={0.5}>
      <svg style={SVG_FULL} viewBox="0 0 1080 1920" fontFamily={fonts.cnSub}>
        {cases < 1 && (
          <g opacity={1 - cases} transform={`translate(0 ${(1 - reveal) * 32 - cases * 55})`}>
            <text x="95" y="215" fontFamily={fonts.cnHeavy} fontSize="60" fill={GT.ink} opacity={Math.abs(1 - spot * 2)}>
              {title}
            </text>
            <text x="959" y="210" textAnchor="end" fontSize="25" fill={GT.ink2}>
              单日示例
            </text>
            {[702, 1260].map((base, i) => (
              <g key={base}>
                <text
                  x="96"
                  opacity={Math.abs(1 - spot * 2)}
                  y={base - 370}
                  fill={i ? GT.emerald : GT.thermalBlue}
                  fontFamily={fonts.cnHeavy}
                  fontSize="33"
                >
                  {i ? '储能荷电状态 SOC' : spot < 0.5 ? '固定分时电价' : '现货电价预测'}
                </text>
                <text x="958" opacity={i ? Math.abs(1 - spot * 2) : 1} y={base - 370} fill={GT.ink2} textAnchor="end" fontSize="25">
                  {i ? (spot < 0.5 ? '充放电计划' : '拟定计划') : '元 / 千瓦时'}
                </text>
                {[0, 0.5, 1].map((v) => (
                  <g key={v}>
                    <line x1="166" x2="958" y1={graphY(base, v)} y2={graphY(base, v)} stroke={v ? GT.hairline : GT.hairlineStrong} strokeWidth="2" />
                    <text x="141" y={graphY(base, v) + 8} textAnchor="end" fontFamily={fonts.dinMed} fontSize="27" fill={GT.ink2}>
                      {i ? v * 100 + '%' : v.toFixed(1)}
                    </text>
                  </g>
                ))}
                {[0, 6, 12, 18, 24].map((h) => (
                  <g key={h}>
                    <line x1={graphX(h)} x2={graphX(h)} y1={base - 320} y2={base} stroke={GT.hairline} strokeDasharray="4 6" />
                    <text x={graphX(h)} y={base + 42} textAnchor="middle" fontFamily={fonts.dinMed} fontSize="26" fill={GT.ink2}>
                      {h + ':00'}
                    </text>
                  </g>
                ))}
              </g>
            ))}
            <g opacity={1 - spot}>
              {windows.map(([a, b], i) => {
                const active = phase(t, 13.55 + 0.76 * i, 14.18 + 0.76 * i);
                const color = i % 2 ? GT.factoryPurple : GT.emerald;
                return (
                  <g key={i}>
                    <rect x={graphX(a)} y="940" width={(b - a) * 33} height="320" fill={color} opacity={0.055 + active * 0.055} />
                    <text
                      x={graphX(a) + 66}
                      y="1373"
                      textAnchor="middle"
                      fontFamily={fonts.cnHeavy}
                      fontSize="30"
                      fill={color}
                      opacity={0.7 + 0.3 * active}
                    >
                      {i % 2 ? '放电' : '充电'}
                    </text>
                  </g>
                );
              })}
            </g>
            {[series(price, 702, true), series(soc, 1260)].map((d, i) => {
              const c = i ? GT.emerald : GT.thermalBlue;
              return (
                <g key={i} opacity={reveal}>
                  <path d={d + 'V' + (i ? 1260 : 702) + 'H166Z'} fill={c} opacity=".09" />
                  <path
                    d={d}
                    fill="none"
                    stroke={c}
                    strokeWidth="7"
                    strokeLinejoin="round"
                    pathLength="1"
                    strokeDasharray="1 1"
                    strokeDashoffset={1 - reveal}
                  />
                </g>
              );
            })}
            <g opacity={spot + phase(t, 13.65, 14.1) * (1 - spot) * (1 - phase(t, 17.75, 18.17))}>
              <path
                d={`M${x} ${yPrice}V714 M${x} 756V846 M${x} 910V${ySoc}`}
                fill="none"
                stroke={spot > 0.5 ? GT.coral : GT.ink2}
                strokeWidth="3.5"
                strokeDasharray="9 10"
                strokeDashoffset={-t * 29}
              />
              <circle cx={x} cy={yPrice} r="10" stroke="white" strokeWidth="4" fill={GT.thermalBlue} />
              <circle cx={x} cy={ySoc} r="10" stroke="white" strokeWidth="4" fill={GT.emerald} />
              <g opacity={spot}>
                <circle cx={x} cy="798" r="35" fill={GT.coral} />
                <text x={x} y="817" textAnchor="middle" fontFamily={fonts.dinBlack} fontSize="54" fill="white">
                  ?
                </text>
              </g>
            </g>
          </g>
        )}
        {cases > 0 && (
          <g opacity={cases * (1 - phase(t, 35.31, 35.94))} transform={`translate(0 ${65 * (1 - cases)})`}>
            <text x="96" y="221" fontFamily={fonts.cnHeavy} fontSize="59" fill={GT.ink}>
              储能还能卖什么？
            </text>
            <text x="96" y="318" fontFamily={fonts.cnHeavy} fontSize="61" fill={GT.emerald} opacity={EDITORIAL(invLerp(24.65, 25.65, t))}>
              调节服务
            </text>
            {RevenuePaths.map(([name, desc, start, color], i) => {
              const b = 553 + 236 * i,
                a = EDITORIAL(invLerp(start - 0.25, start + 0.55, t));
              const wave = (u: number, alt: number) => {
                const pulse = (center: number) => Math.exp(-(((u - center) / 0.16) ** 2));
                if (i === 0) return 0.12 + 0.72 * pulse(alt ? 0.73 : 0.46);
                if (i === 1) return 0.18 + (alt ? 0.36 : 0.74) * pulse(0.63);
                if (i === 2) return (alt ? 0.38 : 0.18) + (alt ? 0.38 : 0.18) * Math.cos(9 * u + 0.6);
                return 0.12 + 0.65 * pulse(alt ? 0.69 : 0.31);
              };
              return (
                <g key={name} opacity={a} transform={`translate(${24 * (1 - a)} 0)`}>
                  <path d={`M96 ${b - 149}H980`} stroke={GT.hairlineStrong} strokeWidth="2" />
                  <text x="95" y={b - 51} fontSize="56" fill={color} fontFamily={fonts.dinCond}>
                    0{i + 1}
                  </text>
                  <text x="192" y={b - 57} fontSize="40" fill={GT.ink} fontFamily={fonts.cnHeavy}>
                    {name}
                  </text>
                  <text x="193" y={b + 4} fontSize="29" fill={GT.ink2}>
                    {desc}
                  </text>
                  <path
                    d={sampleCurvePath((u) => wave(u, 0), 674, 976, b, 128)}
                    fill="none"
                    stroke={GT.ink3}
                    strokeWidth="3.5"
                    strokeDasharray="8 6"
                  />
                  <path
                    d={sampleCurvePath((u) => wave(u, 1), 674, 976, b, 128, EDITORIAL(invLerp(start, start + 1.3, t)))}
                    fill="none"
                    stroke={color}
                    strokeWidth="6"
                  />
                </g>
              );
            })}
            <path
              d="M96 1350H980"
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset={1 - phase(t, 32.3, 35.6)}
              stroke={GT.emerald}
              strokeWidth="4"
            />
          </g>
        )}
      </svg>
    </CleanGreenStage>
  );
};

// 以原始母带第六幕的绝对秒数给素材分配时段。叠化在切点前预滚，上一层始终实底。
const LiveCuts: React.FC<{ t: number; cuts: [number, any][]; end: number }> = ({ t, cuts, end }) => (
  <>
    {cuts.map(([start, asset], i) => {
      const next = cuts[i + 1]?.[0] ?? end;
      if (t < start - XF || t > next + 0.35) return null;
      return (
        <div key={i} style={{ ...FULL, opacity: i ? phase(t, start - 0.31, start + 0.12) : 1 }}>
          <FluidPlate
            asset={asset}
            localT={t - start}
            shotDur={next - start}
            clipDur={i === 1 ? 3.5 : 6.55}
            zoomFrom={i === 3 ? 1.088 : 1.02}
            zoomTo={i === 3 ? 1.125 : 1.074}
            panXFrom={i === 3 ? -30 : i % 2 ? 6 : -6}
            panXTo={i === 3 ? -44 : i % 2 ? -18 : 18}
            brightness={1.0}
            saturate={0.92}
          />
        </div>
      );
    })}
  </>
);

const clients = [
  {
    name: '水电站',
    rule: '防洪、灌溉、航运',
    color: GT.thermalBlue,
    light: '#95D9FF',
    curve: [0.27, 0.26, 0.26, 0.31, 0.53, 0.79, 0.75, 0.58, 0.42, 0.4, 0.48, 0.66, 0.93, 0.92, 0.66, 0.44, 0.29],
  },
  {
    name: '储能站',
    rule: '循环寿命、剩余电量',
    color: GT.emerald,
    light: mint,
    curve: [0.5, 0.19, 0.19, 0.19, 0.5, 0.5, 0.85, 0.85, 0.5, 0.15, 0.15, 0.5, 0.5, 0.81, 0.81, 0.5, 0.5],
  },
  {
    name: '制造厂',
    rule: '订单、生产班次',
    color: GT.factoryPurple,
    light: '#DBCAFF',
    curve: [0.2, 0.2, 0.2, 0.2, 0.3, 0.79, 0.79, 0.79, 0.79, 0.44, 0.86, 0.86, 0.86, 0.54, 0.36, 0.24, 0.2],
  },
] as const;
const power = (i: number, u: number) => {
  const values = clients[i].curve,
    x = u * (values.length - 1),
    n = Math.floor(x);
  return lerp(values[n], values[Math.min(n + 1, values.length - 1)], i === 0 ? x - n : phase(x - n, 0.85, 1));
};

const ConstraintsAndBlackbox: React.FC<Shot> = ({ t, fonts, media }) => {
  const early = 1 - phase(t, 45.24, 45.75);
  const load = phase(t, 45.4, 46.29) * (1 - phase(t, 48.03, 48.55));
  const overlay = phase(t, 48.57, 49.22);
  const ink = phase(t, 52.64, 54.16);
  const split = phase(t, 52.63, 54.01);
  const profile = phase(t, 54.07, 54.74);
  const p = invLerp(46.05, 48.25, t);
  const cuts: [number, any][] = [
    [T_HYDRO, media.h3HydroDam],
    [40.474, media.v11_11],
    [42.173, media.s11Factory],
    [45.43, media.v11_15],
    [49.03, media.v11_14],
  ];
  const current = t < 40.38 ? 0 : t < 42.09 ? 1 : 2;
  const start = [T_HYDRO, 40.474, 42.173][current];
  const end = [40.474, 42.173, 45.42][current];
  const a = EDITORIAL(invLerp(start - 0.1, start + 0.57, t)) * (1 - phase(t, end - 0.44, end - 0.1));
  const pinch = phase(t, 49.36, 50.53);
  const open = phase(t, 50.16, 51.56);
  const bottleneck = 1 - phase(t, 52.21, 53.25);
  const yMid = 856;
  return (
    <CleanGreenStage radialTint="rgba(16,122,118,.08)" gridOpacity={0.4}>
      {ink < 1 && (
        <div style={{ ...FULL, opacity: 1 - ink }}>
          <LiveCuts cuts={cuts} t={t} end={54.23} />
          <div style={{ ...FULL, background: 'linear-gradient(180deg,rgba(5,29,32,.78),rgba(5,29,32,.44) 26%,transparent 53%)' }} />
          <div style={{ ...FULL, opacity: load, background: 'linear-gradient(0deg,rgba(5,29,32,.9) 2%,rgba(5,29,32,.7) 40%,transparent 62%)' }} />
          <div style={{ ...FULL, background: 'rgba(6,29,36,.75)', opacity: overlay }} />
        </div>
      )}
      <svg style={SVG_FULL} viewBox="0 0 1080 1920" fontFamily={fonts.cnSub}>
        <g opacity={early * a} transform={`translate(0 ${24 * (1 - a)})`}>
          <text x="90" y="234" fill="white" fontFamily={fonts.cnHeavy} fontSize="62">
            {clients[current].name}
          </text>
          <text x="94" y="322" fill={clients[current].light} fontSize="39">
            {clients[current].rule}
          </text>
        </g>
        {load > 0 && (
          <g opacity={load}>
            <text x="90" y="230" fill="white" fontFamily={fonts.cnHeavy} fontSize="52">
              工厂的用电高峰在几点？
            </text>
            <text x="112" y="986" fill="white" fontSize="30">
              产线功率
            </text>
            <path d="M112 1264H966" stroke="#e2ebf3" strokeWidth="2" />
            <path
              d={sampleCurvePath((u) => power(2, u), 112, 966, 1264, 255, 1, 240)}
              fill="none"
              stroke="white"
              strokeWidth="3"
              strokeDasharray="7 8"
              opacity=".54"
            />
            <path
              d={sampleCurvePath((u) => power(2, u), 112, 966, 1264, 255, p, 240)}
              fill="none"
              stroke={mint}
              strokeWidth="7"
              opacity={phase(t, 45.95, 46.1)}
            />
            <circle cx={112 + p * 854} cy={1264 - 255 * power(2, p)} r="10" fill={mint} />
            {[0, 6, 12, 18, 24].map((h) => (
              <text key={h} x={112 + (h * 854) / 24} y="1318" textAnchor="middle" fill="white" fontSize="25" fontFamily={fonts.dinMed}>
                {h + ':00'}
              </text>
            ))}
          </g>
        )}
        {overlay > 0 && (
          <g opacity={overlay * (1 - phase(t, 59.26, 59.78))}>
            <g opacity={bottleneck}>
              <text x="88" y="221" fill="white" fontSize="54" fontFamily={fonts.cnHeavy}>
                不同的约束，怎么合在一起？
              </text>
              {/* 三种数据同时挤向有限的输入栅格。三路窄口对齐，但条件不兼容。 */}
              <g opacity={pinch}>
                <text x="785" y="656" fill={honey} fontSize="33" fontFamily={fonts.cnHeavy} textAnchor="middle">
                  统一调度模型
                </text>
                {Array.from({ length: 9 }, (_, j) => {
                  const x = 679 + j * 27;
                  const half = 152 - 56 * open + 12 * Math.cos(0.7 * j + 2 * t);
                  return (
                    <g key={j}>
                      <path d={`M${x} ${yMid - half}V${yMid + half}`} stroke="#C9F0E5" strokeOpacity=".66" strokeWidth="2" />
                      {[0, 1, 2, 3, 4].map((k) => (
                        <rect key={k} x={x - 4} y={yMid + half * (k - 2) * 0.4 - 4} width="8" height="8" fill="#D5F0EE" />
                      ))}
                    </g>
                  );
                })}
                {[0, 1].map((j) => (
                  <path
                    key={j}
                    d={`M646 ${yMid + (j ? 1 : -1) * 21}v${(j ? 1 : -1) * (115 - 33 * open)}h316`}
                    fill="none"
                    stroke={honey}
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                ))}
              </g>
            </g>
            <g opacity={ink}>
              <text x="89" y="220" fill={GT.ink} fontSize="56" fontFamily={fonts.cnHeavy}>
                各自安排，按曲线交付
              </text>
              <text x="92" y="360" fill={GT.ink2} fontSize="29">
                内部约束
              </text>
              <text x="962" y="360" textAnchor="end" fill={GT.ink2} fontSize="29">
                对外功率曲线示例
              </text>
            </g>
            {clients.map((item, i) => {
              const y = 565 + i * 291;
              const appear = EDITORIAL(invLerp(48.55 + i * 0.24, 49.25 + i * 0.24, t));
              const approach = EDITORIAL(invLerp(49.39 + i * 0.13, 50.49 + i * 0.13, t));
              const move = phase(t, 52.4 + i * 0.18, 54.08 + i * 0.18);
              const gateY = lerp(y, yMid + (i - 1) * 61, pinch);
              const xEnd = lerp(399, 635, approach) - open * (7 + 6 * Math.cos(t * 6 + i));
              const k = phase(t, 54.02 + i * 0.56, 55.98 + i * 0.56);
              const path = sampleCurvePath((u) => power(i, u), 472, 959, y + 88, 170, 1, 240);
              const glow = 1 - phase(t, 56.77 + i * 0.27, 57.88 + i * 0.27);
              const accent = ink < 0.5 ? item.light : item.color;
              return (
                <g key={i} opacity={appear}>
                  <line x1="90" x2="964" y1={y - 131} y2={y - 131} stroke={GT.hairlineStrong} strokeWidth="2" opacity={ink} />
                  <g
                    transform={`translate(${(1 - appear) * 27} ${8 * Math.sin(Math.PI * ink)})`}
                    opacity={1 - 0.85 * Math.pow(Math.sin(Math.PI * ink), 4)}
                  >
                    <text x="91" y={y - 9} fontFamily={fonts.cnHeavy} fontSize="43" fill={accent}>
                      {item.name}
                    </text>
                    <text x="93" y={y + 47} fontSize="29" fill={ink < 0.5 ? '#fff' : GT.ink2}>
                      {item.rule}
                    </text>
                  </g>
                  <g opacity={1 - move}>
                    <path
                      d={`M378 ${y} C495 ${y},${xEnd - 58} ${gateY},${xEnd} ${gateY}`}
                      stroke={item.light}
                      strokeWidth="4.5"
                      fill="none"
                      strokeDasharray="10 7"
                      strokeDashoffset={-67 * t}
                      opacity={approach}
                    />
                    <path d={`M${xEnd - 8} ${gateY - 11}l11 11-11 11`} fill="none" stroke={item.light} strokeWidth="4" opacity={approach} />
                    <path d={`M642 ${gateY - 16}v32`} stroke="#FF987A" strokeWidth="7" opacity={open} />
                  </g>
                  <g opacity={ink}>
                    <line
                      x1="472"
                      x2="959"
                      y1={y + (i === 1 ? 3 : 88)}
                      y2={y + (i === 1 ? 3 : 88)}
                      stroke={GT.ink3}
                      strokeOpacity=".75"
                      strokeWidth="2"
                    />
                    {i === 1 && (
                      <g fontSize="23" fill={GT.ink2}>
                        <text x="424" y={y - 34} textAnchor="end">
                          放电
                        </text>
                        <text x="424" y={y + 58} textAnchor="end">
                          充电
                        </text>
                      </g>
                    )}
                    <path d={path} fill="none" stroke={item.color} strokeWidth="3" strokeDasharray="7 8" opacity={0.32 * profile} />
                    <path
                      d={path}
                      pathLength="1"
                      fill="none"
                      stroke={item.color}
                      strokeWidth="6.5"
                      strokeDasharray="1 1"
                      strokeDashoffset={1 - k}
                      strokeLinejoin="round"
                    />
                    <circle cx={472 + 487 * k} cy={y + 88 - 170 * power(i, k)} r="9" fill={item.color} opacity={glow * profile} />
                    <path d={`M91 ${y + 83}h${230 * phase(t, 57.26 + i * 0.25, 58.55 + i * 0.25)}`} stroke={item.color} strokeWidth="4" />
                  </g>
                </g>
              );
            })}
            <g opacity={ink} fontSize="23" fill={GT.ink2} fontFamily={fonts.dinMed}>
              {[0, 12, 24].map((h) => (
                <text key={h} x={472 + (487 * h) / 24} y="1305" textAnchor="middle">
                  {h + ':00'}
                </text>
              ))}
            </g>
          </g>
        )}
      </svg>
    </CleanGreenStage>
  );
};

// 以实景交易席位承接出清图。识别负荷峰值后，将同一工序整段移峰，过程保持电量相等。
const ShopFloor: React.FC<Shot> = ({ t, media, fonts }) => {
  const read = EDITORIAL(invLerp(74.44, 78.85, t));
  const shift = phase(t, 78.78, 80.59);
  const base = (h: number) => 0.21 + 0.23 * phase(h, 6, 7) - 0.1 * phase(h, 11, 12) + 0.11 * phase(h, 14, 15) - 0.21 * phase(h, 20, 21);
  const task = (h: number, start: number) => 0.4 * (phase(h, start, start + 0.5) - phase(h, start + 2, start + 2.5));
  const curve = (u: number, k: number) => base(24 * u) + task(24 * u, 17.5 - 7 * k);
  const X = (h: number) => 118 + 35 * h;
  return (
    <div style={FULL}>
      <FluidPlate
        asset={media.v11_12}
        localT={t - 72.73}
        shotDur={T_CONGEST - 72.73}
        clipDur={6.55}
        zoomFrom={1.012}
        zoomTo={1.081}
        brightness={0.99}
      />
      <div style={{ ...FULL, background: 'linear-gradient(180deg,rgba(9,31,36,.84),transparent 38%,rgba(11,35,38,.86) 67%,rgba(11,35,38,.36))' }} />
      <svg style={{ ...SVG_FULL, opacity: 1 - phase(t, 80.32, 81.0) }} viewBox="0 0 1080 1920">
        <text x="89" y="226" fontFamily={fonts.cnHeavy} fontSize="56" fill="white" opacity={EDITORIAL(invLerp(74.04, 74.94, t))}>
          聚合商与虚拟电厂
        </text>
        <g opacity={read}>
          <text x="115" y="885" fill="#fff" fontFamily={fonts.cnHeavy} fontSize="35">
            企业用电曲线示例
          </text>
          <text x="958" textAnchor="end" y="885" fill={mint} fontFamily={fonts.cnHeavy} fontSize="32" opacity={shift}>
            一道工序提前 7 小时
          </text>
          <path d="M118 1250H958" stroke="#fff" strokeOpacity=".75" strokeWidth="2" />
          <path
            d={sampleCurvePath((u) => curve(u, 0), 118, 958, 1250, 320, 1, 192)}
            fill="none"
            stroke="#fff"
            opacity=".6"
            strokeWidth="3"
            strokeDasharray="8 8"
          />
          <rect x={X(17.5 - 7 * shift)} width="87.5" height="298" y="952" fill={mint} opacity={0.15 * phase(t, 78.05, 78.83)} />
          <path d={sampleCurvePath((u) => curve(u, shift), 118, 958, 1250, 320, read, 192)} fill="none" stroke={mint} strokeWidth="7" />
          {[0, 6, 12, 18, 24].map((h) => (
            <text key={h} x={X(h)} y="1308" fontFamily={fonts.dinMed} fontSize="25" textAnchor="middle" fill="#fff">
              {h + ':00'}
            </text>
          ))}
        </g>
      </svg>
    </div>
  );
};

// 两方报价的交点严格落在供给阶梯的第三阶；引线直接从同一点起笔。
const PricingAndVpp: React.FC<Shot> = ({ t, fonts, media }) => {
  const setup = EDITORIAL(invLerp(59.7, 61.38, t));
  const axes = phase(t, 60.4, 62.93);
  const priceDraw = phase(t, 65.43, 67.93);
  const request = phase(t, 63.07, 65.4);
  const clear = EDITORIAL(invLerp(68.06, 69.38, t));
  const answer = EDITORIAL(invLerp(69.25, 70.53, t));
  const vppPhase = phase(t, 72.4, 73.28);
  const X0 = 128,
    X1 = 952,
    YBOT = 1140;
  const eqX = lerp(X0, X1, 0.56),
    eqY = YBOT - 280;
  return (
    <CleanGreenStage gridOpacity={0.56}>
      {vppPhase < 1 && (
        <svg style={SVG_FULL} viewBox="0 0 1080 1920">
          <g opacity={1 - vppPhase} transform={`translate(0 ${-45 * vppPhase})`}>
            <text x="105" opacity={setup} y={228 + 29 * (1 - setup)} fontFamily={fonts.cnHeavy} fontSize="61" fill={GT.ink}>
              调节值多少钱？
            </text>
            <text x="107" y={326 + 17 * (1 - answer)} opacity={answer} fontFamily={fonts.cnHeavy} fontSize="51" fill={GT.emerald}>
              供需双方竞争定价
            </text>
            <path d={`M128 ${1140 - 617 * axes}V1140H${128 + 824 * axes}`} fill="none" stroke={GT.hairlineStrong} strokeWidth="2" />
            <text x="124" opacity={axes} y="492" fontFamily={fonts.cnSub} fontSize="29" fill={GT.ink2}>
              调量价格
            </text>
            <text x={X1} opacity={axes} y="1198" textAnchor="end" fontFamily={fonts.cnSub} fontSize="29" fill={GT.ink2}>
              调量交易规模
            </text>
            <path
              d={`M ${X0} ${YBOT - 65} H ${X0 + 180} V ${YBOT - 150} H ${X0 + 340} V ${YBOT - 280} H ${X0 + 540} V ${YBOT - 385} H ${X0 + 720} V ${YBOT - 470} H ${X1 - 20}`}
              fill="none"
              stroke={GT.emerald}
              strokeWidth="7"
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset={1 - priceDraw}
              strokeLinejoin="round"
            />
            <text x="930" y="623" textAnchor="end" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize="33" opacity={EDITORIAL(priceDraw)}>
              供方成本报价
            </text>
            <path
              d={`M${X0 + 40} ${YBOT - 465} L${X0 + 260} ${YBOT - 360} L${eqX} ${eqY} L${X1 - 60} ${YBOT - 110}`}
              fill="none"
              stroke={GT.amber}
              strokeWidth="7"
              pathLength="1"
              strokeDasharray="1 1"
              strokeDashoffset={1 - request}
            />
            <text x="170" y="623" fill={GT.amber} fontFamily={fonts.cnHeavy} fontSize="33" opacity={EDITORIAL(request)}>
              买方调量需求
            </text>
            <g opacity={clear}>
              <path
                d={`M${eqX} ${eqY}H${lerp(eqX, X0, clear)} M${eqX} ${eqY}V${lerp(eqY, YBOT, clear)}`}
                fill="none"
                stroke={GT.thermalBlue}
                strokeWidth="3"
                strokeDasharray="7 6"
              />
              <circle cx={eqX} cy={eqY} r={15 + clear * 78} fill="none" stroke={GT.thermalBlue} strokeWidth="3" opacity={1 - clear} />
              <circle cx={eqX} cy={eqY} r="14" fill="white" stroke={GT.thermalBlue} strokeWidth="6" />
              <circle cx={X0} cy={eqY} r="7" fill={GT.thermalBlue} />
              <text x="155" y="910" fill={GT.thermalBlue} fontSize="31" fontFamily={fonts.cnHeavy} opacity={answer}>
                出清价格
              </text>
            </g>
          </g>
        </svg>
      )}
      {vppPhase > 0 && (
        <div style={{ ...FULL, opacity: vppPhase }}>
          <ShopFloor t={t} fonts={fonts} media={media} />
        </div>
      )}
    </CleanGreenStage>
  );
};

// 同一组 12 个一小时数据，MW × 1 h = MWh。以转移为等量借贷，过渡帧与落点的总量一致。
const cap = Math.max(...after);
const sumMwh = (xs: readonly number[]) => xs.reduce<number>((sum, x) => sum + x, 0);
const mwh = sumMwh(before);
const congested = sumMwh(before.map((v) => Math.max(0, v - cap)));
// 从左至右匹配各时段的增减量。供给端、接收端的净变化由同一步生成。
function buildTransfers() {
  const needs = after.map((v, i) => Math.max(0, v - before[i]));
  const routes: { from: number; to: number; amount: number }[] = [];
  before.forEach((old, from) => {
    let source = old - after[from];
    for (let to = 0; source > 0 && to < needs.length; to++) {
      const amount = Math.min(source, needs[to]);
      if (amount > 0) routes.push({ from, to, amount });
      needs[to] -= amount;
      source -= amount;
    }
  });
  return routes;
}
const flow = buildTransfers();
const bx = (i: number) => 142 + i * 72.5;
const barTop = (y: number, value: number) => y - value * 2.29;

function transferFrame(t: number) {
  const current: number[] = [...before];
  const progress = flow.map(({ from, to, amount }, i) => {
    const start = 95.67 + i * 0.38;
    const p = phase(t, start, start + 1.43);
    current[from] -= amount * p;
    current[to] += amount * p;
    return p;
  });
  return { current, progress };
}

const TimeForSpace: React.FC<Pick<Shot, 't' | 'fonts'>> = ({ t, fonts }) => {
  const tradP = EDITORIAL(invLerp(80.8, 82.48, t));
  const trim = phase(t, 86.54, 88.93);
  const sppP = EDITORIAL(invLerp(90.01, 91.59, t));
  const { current, progress } = transferFrame(t);
  const loss = congested * trim;
  const moved = progress.reduce((s, p, i) => s + p * flow[i].amount, 0);
  const conclusion = phase(t, 100.1, 101.57);
  const headline = phase(t, 90.3, 91.34);
  const mechanism = phase(t, 83.65, 84.25);
  const stat = (amount: number) => Math.round(amount) + ' MWh';
  return (
    <CleanGreenStage radialTint="rgba(14,119,174,.06)" gridOpacity={0.48}>
      <svg style={{ ...SVG_FULL, opacity: 1 - phase(t, 102.8, 103.39) }} viewBox="0 0 1080 1920" fontFamily={fonts.cnSub}>
        <text x="101" y="203" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize="58" opacity={Math.abs(1 - 2 * headline)}>
          {headline < 0.5 ? '线路高峰阻塞' : '把电量移到空闲时段'}
        </text>
        <text x="105" y="268" fill={GT.ink2} fontSize="26">
          输电计划示例（12 小时）
        </text>
        <text x="978" y="268" fill={GT.ink2} fontSize="26" textAnchor="end">
          线路上限 {cap} MW
        </text>
        {[705, 1272].map((base, row) => {
          const upper = row === 0;
          const draw = upper ? tradP : sppP;
          const color = upper ? GT.thermalBlue : GT.emerald;
          const y = barTop(base, cap);
          return (
            <g key={base} opacity={draw}>
              <text x="104" opacity={upper ? Math.abs(1 - 2 * mechanism) : 1} y={base - 348} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize="36">
                {upper ? (mechanism < 0.5 ? '原计划' : '传统分时机制') : '电力互替品'}
              </text>
              <text x="971" y={base - 348} fill={upper && trim > 0 ? GT.coral : color} fontFamily={fonts.dinBlack} fontSize="43" textAnchor="end">
                {stat(upper ? mwh - loss : mwh)}
              </text>
              <path d={`M108 ${base}H970`} stroke={GT.hairlineStrong} strokeWidth="2" />
              {before.map((value, i) => {
                const x = bx(i);
                const shown = draw * (upper ? lerp(value, Math.min(value, cap), trim) : current[i]);
                const top = barTop(base, shown);
                const old = barTop(base, value);
                const newBase = Math.min(shown, cap, value);
                const shoulder = barTop(base, newBase);
                const over = value > cap;
                return (
                  <g key={i}>
                    <rect x={x - 25} y={shoulder} width="50" height={base - shoulder} fill={color} fillOpacity=".23" stroke={color} strokeWidth="2" />
                    {shown > newBase && (
                      <rect
                        x={x - 25}
                        y={top}
                        width="50"
                        height={shoulder - top}
                        fill={over ? (upper ? GT.coral : GT.amber) : GT.emerald}
                        fillOpacity=".87"
                      />
                    )}
                    {over && (
                      <rect
                        x={x - 25}
                        y={old}
                        width="50"
                        height={y - old}
                        fill="none"
                        stroke={upper ? GT.coral : GT.amber}
                        opacity={upper ? trim * 0.83 : (1 - conclusion) * 0.48}
                        strokeDasharray="5 5"
                        strokeWidth="2"
                      />
                    )}
                    <text x={x} y={base + 38} fill={GT.ink2} fontSize="24" fontFamily={fonts.dinMed} textAnchor="middle">
                      {i + 1}
                    </text>
                  </g>
                );
              })}
              <line x1="104" x2="974" y1={y} y2={y} stroke={upper ? GT.coral : GT.emerald} strokeDasharray="9 7" strokeWidth="2.4" />
            </g>
          );
        })}
        <text x="110" y="411" fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize="29" opacity={phase(t, 87.24, 88.78)}>
          弃电 {stat(loss)}
        </text>
        <path d="M100 799H979" stroke={GT.hairlineStrong} opacity={sppP} strokeWidth="2" />
        {flow.map(({ from, to }, i) => {
          const p = progress[i];
          if (!p) return null;
          const ax = bx(from),
            ay = barTop(1272, current[from]),
            dx = bx(to),
            dy = barTop(1272, current[to]);
          const bend = 925 + Math.min(48, 9 * (6 - Math.abs(from - to)));
          const path = `M${ax} ${ay} C${ax} ${bend},${dx} ${bend},${dx} ${dy}`;
          // 引线起止点取实时柱高。三阶贝塞尔两端切线垂直，接入柱顶时箭头朝下。
          const q = 1 - p;
          const dotX = ax * q * q * q + 3 * ax * q * q * p + 3 * dx * q * p * p + dx * p * p * p;
          const dotY = ay * q * q * q + 3 * bend * q * p + dy * p * p * p;
          const stay = i === 2 || i === flow.length - 1;
          const alpha = Math.min(1, p * 8) * (stay ? 1 : 0.88 * (1 - phase(p, 0.5, 1)));
          return (
            <g key={i} opacity={alpha}>
              <path d={path} stroke={GT.emerald} strokeWidth="3" strokeDasharray="8 6" strokeDashoffset={-t * 42} fill="none" />
              <circle cx={ax} cy={ay} r="4.5" fill={GT.emerald} />
              <circle cx={dotX} cy={dotY} r="7" fill={GT.emerald} opacity={1 - phase(p, 0.88, 1)} />
              <path d={`M${dx - 8} ${dy - 15}L${dx} ${dy}L${dx + 8} ${dy - 15}Z`} fill={GT.emerald} />
            </g>
          );
        })}
        <text x="110" y="1393" fontFamily={fonts.cnHeavy} fontSize="32" fill={GT.emerald} opacity={phase(t, 95.5, 96.1)}>
          转移 {stat(moved)}
        </text>
        <text x="970" y="1393" textAnchor="end" fontFamily={fonts.cnHeavy} fontSize="32" fill={GT.emerald} opacity={conclusion}>
          总电量保持不变
        </text>
      </svg>
    </CleanGreenStage>
  );
};

const MultiScaleConvergence: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_SCALES);
  const y1In = EDITORIAL(invLerp(0.42, 5.1, local)); // 年度粗轮廓
  const y2In = EDITORIAL(invLerp(8.1, 11.7, local)); // 月度细化微调
  const y3In = EDITORIAL(invLerp(10.65, 15.5, local)); // 日前精细动态调仓
  const n1In = EDITORIAL(invLerp(20.79, 22.52, local));
  const cursor = invLerp(117.1, 123.85, t);
  const alpha = phase(t, 117.1, 117.7) * (1 - phase(t, 123.4, 124.3));

  const X0 = 128;
  const X1 = 952;

  // 三级自相似曲线（从粗阶梯轮廓 -> 中等细化 -> 96点精细华东双峰曲线）
  const yearCoarse = (u: number) => (u < 0.25 ? 0.35 : u < 0.55 ? 0.65 : u < 0.85 ? 0.82 : 0.45);
  const monthMid = (u: number) => {
    const q = Math.min(11, Math.floor(u * 12)) / 12;
    return huadongTotalLoad(q + 0.04);
  };

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.10)">
      <div style={{ position: 'absolute', left: 60, width: 960, top: 156, textAlign: 'center' }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 46, color: GT.ink }}>从年度合约到日前计划</div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <g opacity={y1In}>
          <text x={X0} y={348} fill={GT.thermalBlue} fontFamily={fonts.cnHeavy} fontSize={30}>
            年度轮廓
          </text>
          <text x={X1} y={348} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={25}>
            安排水库蓄能和企业检修
          </text>
          <line x1={X0} y1={525} x2={X1} y2={525} stroke={GT.hairlineStrong} strokeWidth={1.6} />
          <path d={sampleCurvePath(yearCoarse, X0, X1, 525, 145, y1In, 48)} fill="none" stroke={GT.thermalBlue} strokeWidth={5} />
        </g>

        {/* 衔接下发箭头 1 -> 2 */}
        <path d="M 540 538 V 592" fill="none" stroke={GT.emerald} strokeWidth={3} strokeDasharray="5 4" opacity={y2In} />
        <polygon points="540,598 531,584 549,584" fill={GT.emerald} opacity={y2In} />

        {/* Level 2: 月度细化（y=615..820） */}
        <g opacity={y2In}>
          <text x={X0} y={638} fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={30}>
            月度调整
          </text>
          <text x={X1} y={638} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={25}>
            在年度合约上调整仓位
          </text>
          <line x1={X0} y1={815} x2={X1} y2={815} stroke={GT.hairlineStrong} strokeWidth={1.6} />
          <path
            d={sampleCurvePath(yearCoarse, X0, X1, 815, 145, 1, 48)}
            fill="none"
            stroke={GT.ink3}
            strokeWidth={1.8}
            strokeDasharray="6 6"
            strokeOpacity={0.45}
          />
          <path d={sampleCurvePath(monthMid, X0, X1, 815, 145, y2In, 72)} fill="none" stroke={GT.emerald} strokeWidth={5} />
        </g>

        {/* 衔接下发箭头 2 -> 3 */}
        <path d="M 540 828 V 882" fill="none" stroke={GT.emerald} strokeWidth={3} strokeDasharray="5 4" opacity={y3In} />
        <polygon points="540,888 531,874 549,874" fill={GT.emerald} opacity={y3In} />

        {/* Level 3: 日前精细曲线（y=905..1120） */}
        <g opacity={y3In}>
          <text x={X0} y={928} fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={30}>
            日前校准
          </text>
          <text x={X1} y={928} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={25}>
            结合最新天气和负荷预测
          </text>
          <line x1={X0} y1={1105} x2={X1} y2={1105} stroke={GT.hairlineStrong} strokeWidth={1.6} />
          <path
            d={sampleCurvePath(huadongTotalLoad, X0, X1, 1105, 145, y3In, 96)}
            fill="none"
            stroke={GT.emeraldBright}
            strokeWidth={6}
            strokeLinecap="round"
          />
        </g>

        {/* 同一时刻依次读出年度、月度和日前三条责任曲线。 */}
        {[yearCoarse, monthMid, huadongTotalLoad].map((fn, i) => {
          const x = lerp(X0, X1, cursor),
            base = 525 + 290 * i;
          const samples = [48, 72, 96][i];
          const n = cursor * samples;
          const v = lerp(fn(Math.floor(n) / samples), fn(Math.ceil(n) / samples), n % 1);
          return (
            <g key={base} opacity={alpha}>
              <line x1={x} x2={x} y1={base - 145} y2={base} stroke={GT.ink2} strokeDasharray="6 4" strokeWidth="2" />
              <circle cx={x} cy={base - v * 145} r="9" fill={[GT.thermalBlue, GT.emerald, GT.emeraldBright][i]} stroke="#fff" strokeWidth="3" />
            </g>
          );
        })}
        <g opacity={n1In} transform={`translate(0 ${lerp(20, 0, n1In).toFixed(1)})`}>
          <line x1={110} y1={1175} x2={110 + 860 * n1In} y2={1175} stroke={GT.emerald} strokeWidth={3} />

          <text x={CX} y={1248} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={34}>
            执行前仍需通过 N-1 安全校核
          </text>
          <text x={CX} y={1304} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={27}>
            调度保留必要的调整权
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

export const Act06SceneV15: React.FC<Act06SceneV15Props> = ({ t, fonts, media, captions = V12_ACT6_CAPTIONS, captionT = t }) => {
  const fSt = smoothstep(invLerp(T_STORAGE - XF, T_STORAGE + 0.12, t));
  const fHy = smoothstep(invLerp(T_HYDRO - XF, T_HYDRO + 0.12, t));
  const fPr = smoothstep(invLerp(T_PRICE - XF, T_PRICE + 0.12, t));
  const fCg = smoothstep(invLerp(T_CONGEST - XF, T_CONGEST + 0.12, t));
  const fSc = smoothstep(invLerp(T_SCALES - XF, T_SCALES + 0.12, t));

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_STORAGE + 0.3 && <ThermalFlex t={t} fonts={fonts} media={media} />}
      {t >= T_STORAGE - XF && t < T_HYDRO + 0.3 && (
        <div style={{ ...FULL, opacity: fSt }}>
          <StorageSpotAndCases t={t} fonts={fonts} />
        </div>
      )}
      {t >= T_HYDRO - XF && t < T_PRICE + 0.3 && (
        <div style={{ ...FULL, opacity: fHy }}>
          <ConstraintsAndBlackbox t={t} fonts={fonts} media={media} />
        </div>
      )}
      {t >= T_PRICE - XF && t < T_CONGEST + 0.3 && (
        <div style={{ ...FULL, opacity: fPr }}>
          <PricingAndVpp t={t} media={media} fonts={fonts} />
        </div>
      )}
      {t >= T_CONGEST - XF && t < T_SCALES + 0.3 && (
        <div style={{ ...FULL, opacity: fCg }}>
          <TimeForSpace t={t} fonts={fonts} />
        </div>
      )}
      {t >= T_SCALES - XF && (
        <div style={{ ...FULL, opacity: fSc }}>
          <MultiScaleConvergence t={t} fonts={fonts} />
        </div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme="light" fonts={fonts} />
    </div>
  );
};

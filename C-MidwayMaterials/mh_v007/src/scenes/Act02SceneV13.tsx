// 第二幕。时间均相对 47.039 s，依照已有分句落点切换。
import { Image } from '@motionharness/sdk';
import React from 'react';
import {
  CHINA_WIND_PV_DATA,
  CX,
  FontPack,
  GT,
  H,
  MediaPackV12,
  STEADY_NUM_STYLE,
  W,
  diffAreaPath,
  sampleCurvePath,
} from '../lib/tokens_v13';
import { EDITORIAL, OUT, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V12_ACT2_CAPTIONS, V12_ACT2_S } from '../lib/timeline_full_v13';
import { CaptionStripV10, CleanGreenStage, FluidPlate, FULL, SVG_FULL } from '../components/V13Kit';

export interface Act02SceneV13Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV12;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V12_ACT2_S;
const T_THERMAL = S.s03.start;
const T_DECADE = S.s04.start;
const T_INTER = 43.838;
const T_TARGET = S.s05.start;
const T_ST_GOOD = S.s07.start;
const T_ST_WHY = 87.959;
const XF = 0.45;

const rise = (t: number, a: number, b: number) => smoothstep(invLerp(a, b, t));
const enter = (t: number, a: number, b: number) => EDITORIAL(invLerp(a, b, t));
type Scene = React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }>;

// 选定时段，按报价排队，需求线与边际报价相交。
const MeritOrderV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const slide = lerp(400, 0, rise(t, 3.93, 6.76));
  const sliceP = rise(t, 3.9, 7.22);
  const stepP = rise(t, 7.72, 10.18);
  const clearP = rise(t, 10.7, 11.65);

  const X0 = 115;
  const X1 = 965;
  const YBOT = 1175;
  const CH = 470;
  const slots = [
    { label: '水电、核电', w: 170, h: 95, col: GT.emerald },
    { label: '主力煤电 A', w: 230, h: 210, col: GT.thermalBlue },
    { label: '主力煤电 B', w: 210, h: 295, col: '#2890C6' },
    { label: '调峰气电', w: 180, h: 395, col: GT.amber },
  ];
  const demandX = X0 + 575;
  const clearY = YBOT - 295;

  return (
    <CleanGreenStage radialTint="rgba(14, 119, 174, 0.08)">
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 152 + slide,
          textAlign: 'center',
          opacity: 0.85 + 0.15 * enter(t, -0.2, 0.48),
          transform: 'translateY(' + lerp(32, 0, enter(t, -0.34, 0.87)) + 'px)',
        }}
      >
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 62, color: GT.ink }}>电价是怎样形成的？</div>
      </div>

      <svg style={{ ...SVG_FULL, transform: 'translateY(' + slide + 'px)' }} viewBox={`0 0 ${W} ${H}`}>
        {/* 顶部 24 小时切片条（y=360..445） */}
        <g opacity={enter(t, 0.7, 1.7)}>
          <text x={X0} y={352} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={22}>
            一天的用电需求
          </text>
          {Array.from({ length: 24 }, (_, i) => {
            const bx = X0 + i * ((X1 - X0) / 24);
            const bw = (X1 - X0) / 24 - 4;
            const active = i === 18;
            const p = enter(t, 0.7 + 0.076 * i, 1.6 + 0.076 * i);
            const h = lerp(260 * demand(i), 58, sliceP) * p;
            return (
              <rect
                key={i}
                x={bx}
                y={374 + lerp(276 - h, 0, sliceP)}
                width={bw}
                height={h}
                rx={4}
                fill={active ? GT.emerald : i % 2 === 0 ? 'rgba(14,119,174,0.18)' : 'rgba(12,150,108,0.14)'}
                stroke={active ? GT.emerald : 'none'}
                strokeWidth={2}
              />
            );
          })}
          <text
            x={X0 + 18.5 * ((X1 - X0) / 24)}
            y={462}
            textAnchor="middle"
            fill={GT.emerald}
            fontFamily={fonts.dinBold}
            fontSize={28}
            opacity={rise(t, 6.6, 7.2)}
          >
            18:00 — 19:00
          </text>
        </g>

        <path
          d="M768 490 V522 Q768 550 740 550 H539 Q512 550 512 578 V606"
          stroke={GT.emerald}
          fill="none"
          strokeWidth={3}
          pathLength={1}
          strokeDasharray="1"
          strokeDashoffset={1 - rise(t, 6.7, 7.8)}
        />
        <g opacity={rise(t, 6.7, 7.6)}>
          <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
          <line x1={X0} y1={YBOT - CH - 40} x2={X0} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
          <text x={X0 + 12} y={YBOT - CH - 16} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={22}>
            报价（元/度）
          </text>
          <text x={X1} y={YBOT + 42} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={22}>
            累计出力
          </text>

          {(() => {
            let curX = X0 + 16;
            return slots.map((sl, idx) => {
              const x = curX;
              curX += sl.w + 8;
              const k = OUT(invLerp(idx * 0.16, 0.45 + idx * 0.16, stepP));
              const bh = sl.h * k;
              const isMarginal = idx === 2;
              return (
                <g key={sl.label} opacity={k}>
                  <rect
                    x={x}
                    y={YBOT - bh}
                    width={sl.w}
                    height={bh}
                    rx={6}
                    fill={sl.col}
                    fillOpacity={idx <= 2 ? 0.22 : 0.1}
                    stroke={sl.col}
                    strokeWidth={isMarginal ? 3.5 : 2}
                  />
                  <text
                    x={x + sl.w * (isMarginal ? 0.36 : 0.5)}
                    y={YBOT - 28}
                    textAnchor="middle"
                    fill={GT.ink}
                    opacity={rise(k, 0.5, 0.86)}
                    fontFamily={fonts.cnSub}
                    fontSize={22}
                  >
                    {sl.label}
                  </text>
                </g>
              );
            });
          })()}

          {/* 需求竖线与统一出清边际电价横线 */}
          <g opacity={clearP}>
            <line
              x1={demandX}
              y1={YBOT - CH - 10}
              x2={demandX}
              y2={YBOT}
              stroke={GT.coral}
              strokeWidth={3}
              strokeDasharray="8 6"
            />
            <text
              x={demandX}
              y={YBOT - CH - 22}
              textAnchor="middle"
              fill={GT.coral}
              fontFamily={fonts.cnHeavy}
              fontSize={25}
            >
              本时段用电需求
            </text>
            <line x1={X0} y1={clearY} x2={lerp(X0, X1 - 20, clearP)} y2={clearY} stroke={GT.emerald} strokeWidth={4} />
            <circle cx={demandX} cy={clearY} r={11} fill="#FFFFFF" stroke={GT.emerald} strokeWidth={5} />
            <text x={CX} y={1325} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={46}>
              边际机组的报价决定出清价
            </text>
          </g>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

// 两台机组的示意直接叠在实景上。两根轴带动发电机，流向与机械转动分开控制。
const ThermalHeritageV10: Scene = ({ t, fonts, media }) => {
  const intro = enter(t, 13.52, 14.5);
  const reveal = rise(t, 16.58, 17.23) * (1 - rise(t, 20.35, 21.15));
  const rate = 0.92 * t + 0.28 * Math.max(0, t - 18.88);
  return (
    <div style={FULL}>
      <FluidPlate
        assets={[media.v11_06, media.h3ThermalPlantV10, media.v11_03]}
        localT={t - T_THERMAL}
        shotDur={T_DECADE - T_THERMAL}
        clipDur={6.55}
        zoomFrom={1.03}
        zoomTo={1.11}
        brightness={0.97}
        saturate={0.84}
      />
      <div
        style={{
          ...FULL,
          background: 'linear-gradient(180deg,rgba(7,28,35,0.74),transparent 36%,transparent 58%,rgba(6,24,32,0.78))',
        }}
      />
      <div
        style={{
          ...FULL,
          opacity: reveal,
          background: 'linear-gradient(0deg,rgba(7,27,34,0.95) 23%,rgba(7,27,34,0.80) 53%,transparent 70%)',
        }}
      />
      <svg style={SVG_FULL} viewBox="0 0 1080 1920" fill="#FBFEFC">
        <g opacity={intro} transform={'translate(92 ' + lerp(243, 215, intro) + ')'}>
          <text fontFamily={fonts.dinBlack} fontSize={82} style={STEADY_NUM_STYLE}>
            1980s — 1990s
          </text>
          <text y={74} fontFamily={fonts.cnHeavy} fontSize={43}>
            欧美电力市场
          </text>
        </g>
        <defs>
          <linearGradient id="a2metal" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#F6FCFF" />
            <stop offset=".38" stopColor="#A5BEC5" />
            <stop offset=".71" stopColor="#486675" />
            <stop offset="1" stopColor="#96B3BA" />
          </linearGradient>
        </defs>
        <g opacity={reveal}>
          {[false, true].map((gas, i) => {
            const k = enter(t, 16.71 + i * 0.67, 17.53 + i * 0.67);
            const hue = gas ? '#9ADBF7' : '#FFD49D';
            const d = gas ? 'M241 0 H582' : 'M302 -24 V-68 H501 Q526 -68 526 -44 V0 H580';
            return (
              <g key={i} opacity={k} transform={'translate(' + lerp(-40, 0, k) + ' ' + (899 + 280 * i) + ')'}>
                <text x={92} y={14} fontFamily={fonts.cnHeavy} fill={hue} fontSize={49}>
                  {gas ? '气电' : '煤电'}
                </text>
                <g fill="none" stroke={hue} strokeWidth={8}>
                  <path d={d} opacity={0.25} />
                  <path d={d} strokeDasharray="40 48" strokeDashoffset={-rate * 120} />
                </g>
                <g fill="url(#a2metal)" stroke="#B6D7DF" strokeWidth={2.5}>
                  {gas ? (
                    <>
                      <path d="M250 -54 L363 -24 V24 L250 54 Z" />
                      {Array.from({ length: 5 }, (_, n) => (
                        <path
                          key={n}
                          d={'M' + (265 + n * 21) + ' ' + (-46 + n * 5) + ' v' + (92 - n * 10)}
                          stroke="#446673"
                          strokeWidth={5}
                        />
                      ))}
                      <path d="M387 -23 L416 -40 H478 L503 -20 V20 L478 40 H416 L387 23 Z" />
                      <path d="M404 -14 L473 0 L404 14 Z" fill="#FFF1C4" stroke={hue} />
                    </>
                  ) : (
                    <>
                      <path d="M245 -40 H361 V33 L328 57 H276 L245 33 Z" />
                      <path d="M265 -13 H339 M265 -25 H339" stroke="#3C5B66" strokeWidth={5} />
                      <path d="M288 31 Q270 18 301 -4 Q300 12 315 4 Q339 34 304 42 Z" fill="#FFCB79" stroke={hue} />
                    </>
                  )}
                  <rect x={693} y={-8} width={115} height={16} rx={5} />
                  <path d="M558 -27 L699 -58 V58 L558 27 Z" />
                  {Array.from({ length: 6 }, (_, n) => (
                    <g key={n}>
                      <path
                        d={'M' + (571 + n * 22) + ' ' + (-30 - 5 * n) + ' v' + (60 + 10 * n)}
                        stroke="#284657"
                        strokeWidth={5}
                      />
                      <circle
                        cx={571 + n * 22}
                        cy={Math.sin(rate * 10 + n * 0.18) * (24 + 5 * n)}
                        r={4}
                        fill="#E9F9FF"
                        stroke="none"
                      />
                    </g>
                  ))}
                  <rect x={800} y={-47} width={137} height={94} rx={22} />
                  <ellipse cx={931} cy={0} rx={27} ry={47} fill="#365864" />
                  <ellipse
                    cx={931}
                    cy={0}
                    rx={17}
                    ry={34}
                    fill="none"
                    stroke={hue}
                    strokeWidth={6}
                    strokeDasharray="7 8"
                    strokeDashoffset={-rate * 80}
                  />
                </g>
                <g textAnchor="middle" fontFamily={fonts.cnSub} fontSize={30}>
                  <text x={gas ? 380 : 303} y={111}>
                    {gas ? '压气、燃烧' : '锅炉'}
                  </text>
                  {!gas && (
                    <text x={430} y={-89} fill={hue}>
                      蒸汽
                    </text>
                  )}
                  <text x={631} y={111}>
                    {gas ? '燃气轮机' : '汽轮机'}
                  </text>
                  <text x={876} y={111}>
                    发电机
                  </text>
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};

// 框、笔迹和图片使用同一原始坐标系，避免镜头放大时标线漂移。
// 2015、2017 为发改委原网页；第三页为《中国能源报》报道，标出两份通知的正文。
type ArchivePage = {
  start: number;
  year: string;
  source: string;
  result: string;
  at: number;
  from: number;
  x: number;
  y: number;
  zoom: number;
  marks: [number, number, number, number][];
};
const pages: ArchivePage[] = [
  {
    start: T_DECADE,
    year: '2015',
    source: '国家发展改革委',
    result: '电改九号文落地',
    at: 26.32,
    from: 378,
    x: 212,
    y: 527,
    zoom: 2.2,
    marks: [[31, 532, 148, 25.63]],
  },
  {
    start: 27.431,
    year: '2017',
    source: '国家发展改革委',
    result: '首批 8 个地区试点',
    at: 29.12,
    from: 762,
    x: 463,
    y: 1237,
    zoom: 2.38,
    marks: [[386, 1238, 169, 28.53]],
  },
  {
    start: 30.148,
    year: '2023',
    source: '中国能源报   2024 年 1 月 1 日',
    result: '山西、广东率先正式运行',
    at: 33.38,
    from: 559,
    x: 747,
    y: 934,
    zoom: 1.62,
    marks: [
      [489, 912, 317, 31.2],
      [613, 967, 284, 32.37],
    ],
  },
];
const ReadSource: React.FC<{ t: number; page: ArchivePage; asset: any; fonts: FontPack }> = ({
  t,
  page: p,
  asset,
  fonts,
}) => {
  const u = t - p.start;
  const focus = rise(u, 0.04, 0.99);
  const z = lerp(0.89, p.zoom, focus) * (1 + 0.009 * u);
  const cx = lerp(531, p.x, focus),
    cy = lerp(p.from, p.y, focus);
  const take = enter(t, p.at, p.at + 0.54);
  return (
    <div
      style={{
        ...FULL,
        background: GT.bgTop,
        opacity: rise(u, -0.25, 0.06),
        transform: 'translateY(' + lerp(28, 0, enter(u, -0.25, 0.38)) + 'px)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: 73,
          top: 150,
          fontSize: 106,
          color: GT.emerald,
          fontFamily: fonts.dinBlack,
          ...STEADY_NUM_STYLE,
        }}
      >
        {p.year}
      </div>
      <div style={{ position: 'absolute', right: 78, top: 218, fontSize: 29, color: GT.ink2, fontFamily: fonts.cnSub }}>
        {p.source}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 331,
          width: 940,
          height: 766,
          background: 'white',
          overflow: 'hidden',
          boxShadow: '0 20px 50px rgba(26,52,40,0.10)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: W,
            height: H,
            transformOrigin: '0 0',
            transform: 'translate(' + (470 - cx * z) + 'px,' + (383 - cy * z) + 'px) scale(' + z + ')',
          }}
        >
          <Image asset={asset} style={{ width: W, height: H, display: 'block' }} />
          <svg style={SVG_FULL} viewBox="0 0 1080 1920" fill="none">
            {p.marks.map(([x, y, w, a], i) => {
              const m = rise(t, a, a + 0.43),
                ring = rise(t, a + 0.25, a + 0.73);
              return (
                <g key={i}>
                  <rect x={x - 2} y={y - 10} width={(w + 4) * m} height={20} fill="#F5C344" fillOpacity={0.34} />
                  <path
                    d={'M' + (x - 4) + ' ' + (y + 10) + ' q' + w / 2 + ' -1 ' + (w + 8) + ' 0'}
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={1 - m}
                    strokeWidth="1.6"
                    stroke={GT.emerald}
                    strokeLinecap="round"
                  />
                  <rect
                    x={x - 7}
                    y={y - 12}
                    width={w + 14}
                    height={24}
                    rx={10}
                    pathLength="1"
                    strokeDasharray="1"
                    strokeDashoffset={1 - ring}
                    stroke={GT.emerald}
                    strokeWidth={1.1}
                    opacity={ring}
                  />
                </g>
              );
            })}
          </svg>
        </div>
        <div
          style={{
            ...FULL,
            width: 940,
            height: 766,
            opacity: focus,
            background:
              'linear-gradient(to bottom,rgba(255,255,255,.87),rgba(255,255,255,.62) 29%,transparent 41%,transparent 59%,rgba(255,255,255,.74) 71%,rgba(255,255,255,.94))',
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          left: 76,
          top: 1186,
          width: 930,
          fontSize: 58,
          fontFamily: fonts.cnHeavy,
          color: GT.ink,
          opacity: take,
          transform: 'translateY(' + lerp(-38, 0, take) + 'px)',
        }}
      >
        {p.result}
      </div>
    </div>
  );
};

// 先读标题，再随“1.7 亿”“一路跃升”“超过 18 亿”依次出现首年、逐年差值和末年。
const PolicyAndGrowthV10: Scene = ({ t, fonts, media }) => {
  const originals = [media.policy2015Doc9, media.policy2017Doc1453, media.policy2023Formal];
  const chart = rise(t, 36.38, 36.96);
  const growth = rise(t, 40.95, 42.7);
  const x0 = 110,
    x1 = 974,
    y0 = 1238,
    height = 645;
  const step = (x1 - x0) / CHINA_WIND_PV_DATA.length;
  const reveal = enter(t, 36.5, 37.38);
  const legend = enter(t, 38.25, 39.23);
  return (
    <CleanGreenStage radialTint="rgba(12,150,108,.08)">
      {t < 36.96 &&
        pages.map((page, i) =>
          t >= page.start - XF && t < (pages[i + 1]?.start ?? 36.92) + 0.08 ? (
            <ReadSource key={page.year} page={page} t={t} fonts={fonts} asset={originals[i]} />
          ) : null,
        )}
      {chart > 0 && (
        <svg style={{ ...SVG_FULL, opacity: chart }} viewBox="0 0 1080 1920">
          <rect width={W} height={H} fill={GT.bgTop} opacity={1 - rise(t, 36.9, 37.95)} />
          <g transform={'translate(0 ' + lerp(304, 0, enter(t, 37.23, 38.96)) + ')'}>
            <text x={96} y={235} fill={GT.emerald} fontFamily={fonts.dinBold} fontSize={51} opacity={reveal}>
              2015 — 2025
            </text>
            {['全国', '风电', '与', '光伏', '累计装机'].map((str, i) => {
              const k = enter(t, 37.24 + 0.153 * i, 37.88 + 0.153 * i);
              return (
                <text
                  key={str}
                  x={[96, 234, 372, 441, 579][i]}
                  y={333 + 37 * (1 - k)}
                  fill={[GT.ink, GT.thermalBlue, GT.ink, GT.emerald, GT.ink][i]}
                  opacity={k}
                  fontFamily={fonts.cnHeavy}
                  fontSize={69}
                >
                  {str}
                </text>
              );
            })}
          </g>
          <g opacity={legend}>
            <text x={100} y={491} fontFamily={fonts.cnSub} fontSize={27} fill={GT.ink2}>
              亿千瓦
            </text>
            {['风电', '光伏'].map((name, i) => (
              <g key={name} transform={'translate(' + (720 + 145 * i) + ' 469)'}>
                <rect y={-1} width={26} height={26} fill={i ? GT.emerald : GT.thermalBlue} />
                <text x={42} y={22} fontFamily={fonts.cnSub} fontSize={29} fill={GT.ink}>
                  {name}
                </text>
              </g>
            ))}
            {[0, 5, 10, 15, 20].map((n) => {
              const y = y0 - (height * n) / 20;
              return (
                <g key={n}>
                  <path
                    d={'M' + x0 + ' ' + y + ' H' + x1}
                    stroke={n ? GT.hairline : GT.hairlineStrong}
                    strokeWidth={2}
                    strokeDasharray={n ? '6 10' : 'none'}
                  />
                  <text x={x0 - 17} y={y + 10} textAnchor="end" fontFamily={fonts.dinMed} fontSize={26} fill={GT.ink2}>
                    {n}
                  </text>
                </g>
              );
            })}
            {CHINA_WIND_PV_DATA.map((d, i) => {
              const a = i === 0 ? 39.37 : 40.84 + 0.143 * i;
              const k = enter(t, a, a + 0.65);
              const x = x0 + (i + 0.5) * step;
              const wh = (d.wind * height * k) / 20,
                ph = (d.pv * height * k) / 20;
              const hero = i === 0 || i === 10;
              return (
                <g key={d.year} transform={'translate(' + x + ' ' + y0 + ')'}>
                  <rect x={-26} y={-wh} width={52} height={wh} fill={GT.thermalBlue} />
                  <rect x={-26} y={-wh - ph} width={52} height={ph} fill={GT.emerald} />
                  <text textAnchor="middle" fontFamily={fonts.dinMed} y={46} fontSize={24} fill={hero ? GT.ink : GT.ink2}>
                    {d.year}
                  </text>
                  {(hero || i === 8) && (
                    <text
                      textAnchor="middle"
                      fontFamily={fonts.dinBlack}
                      y={-wh - ph - 17}
                      opacity={rise(k, 0.56, 1)}
                      fontSize={hero ? 46 : 30}
                      style={STEADY_NUM_STYLE}
                      fill={hero ? GT.emerald : GT.ink}
                    >
                      {d.total.toFixed(2)}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={x0} y={1370} fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={25} opacity={growth}>
              数据来源 国家能源局
            </text>
          </g>
        </svg>
      )}
    </CleanGreenStage>
  );
};

const IntertwinedRealV10: Scene = ({ t, fonts, media }) => {
  const local = t - T_INTER;
  return (
    <div style={FULL}>
      <FluidPlate
        assets={[media.h3WindCurtail, media.h3PylonCorridor]}
        localT={local}
        shotDur={T_TARGET - T_INTER}
        clipDur={6.55}
        zoomFrom={1.015}
        zoomTo={1.085}
        brightness={1.02}
        saturate={0.89}
      />
      <div style={{ ...FULL, background: GT.scrimDarkSubtle }} />
      <svg style={SVG_FULL} viewBox="0 0 1080 1920">
        {['现货市场建设', '风光大规模并网'].map((s, i) => {
          const k = enter(local, 0.03 + i * 1.27, 0.69 + i * 1.27);
          return (
            <g key={s} opacity={k} transform={'translate(90 ' + (219 + 100 * i + 24 * (1 - k)) + ')'}>
              <text fill="#FBFFFC" fontSize={62} fontFamily={fonts.cnHeavy}>
                {s}
              </text>
              <path d={'M0 21 H' + s.length * 61 * k} stroke={i ? '#A9EBC7' : '#B4DEF5'} strokeWidth={5} />
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// 同一个示意日贯穿报价、离散化和储能镜头。以下是相对功率，纵轴从零起；非省级实测值。
const bell = (h: number, c: number, w: number) => Math.exp(-Math.pow((h - c) / w, 2));
const demand = (h: number) =>
  0.58 - 0.15 * bell(h, 3.2, 2.8) + 0.23 * bell(h, 10.3, 3.6) + 0.13 * bell(h, 15, 2.4) + 0.32 * bell(h, 19.3, 2.65);
const windSolar = (h: number) => 0.1 + 0.045 * bell(h, 4, 3.7) + 0.51 * bell(h, 12.38, 3.27) + 0.07 * bell(h, 21.8, 1.75);
const residual = (u: number) => demand(24 * u) - windSolar(24 * u);
const xHour = (h: number) => 112 + (856 * h) / 24;
const Hours: React.FC<{ y: number; fonts: FontPack }> = ({ y, fonts }) => (
  <g fontFamily={fonts.dinMed} fontSize={27} fill={GT.ink2}>
    <line x1={112} x2={968} y1={y} y2={y} stroke={GT.hairlineStrong} strokeWidth={2} />
    {[0, 6, 12, 18, 24].map((h) => (
      <text key={h} x={xHour(h)} y={y + 40} textAnchor="middle">
        {String(h).padStart(2, '0')}:00
      </text>
    ))}
  </g>
);

const ProblemBullseyeV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const generation = enter(t, 48.52, 50.64);
  const load = enter(t, 50.43, 52.16);
  const net = rise(t, 52.17, 53.66);
  const intro = enter(t, 48.57, 49.46);
  const needed = rise(t, 53.4, 54.33);
  const slices = rise(t, 60.73, 61.26);
  const price = rise(t, 64.11, 64.74);
  const y0 = 929,
    h = 484;
  const y = (hour: number) => y0 - h * residual(hour / 24);
  const netPath = sampleCurvePath(residual, 112, 968, y0, h);
  const trace = rise(t, 53.52, 55.87);
  const hour = lerp(12.6, 19.2, trace);
  const demandDay = (u: number) => demand(u * 24);
  const renewableDay = (u: number) => windSolar(u * 24);
  return (
    <CleanGreenStage radialTint="rgba(35,116,102,.075)">
      <svg style={SVG_FULL} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id="a2net" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor={GT.thermalBlue} stopOpacity=".22" />
            <stop offset="1" stopColor={GT.thermalBlue} stopOpacity=".02" />
          </linearGradient>
        </defs>
        {['新能源出力的变化', '净负荷爬坡，谁来调节？', '连续运行，分时结算'].map((s, i) => {
          const k = [
            intro * (1 - rise(needed, 0, 0.47)),
            rise(needed, 0.47, 1) * (1 - rise(slices, 0, 0.47)),
            rise(slices, 0.47, 1),
          ][i];
          return (
            <text key={s} x={100} y={236 + 26 * (1 - k)} opacity={k} fontSize={64} fontFamily={fonts.cnHeavy} fill={GT.ink}>
              {s}
            </text>
          );
        })}
        <g opacity={intro}>
          <text x={110} y={369} fontFamily={fonts.cnSub} fontSize={27} fill={GT.ink2}>
            相对功率（示意）
          </text>
          <Hours y={y0} fonts={fonts} />
          {[0.25, 0.5, 0.75, 1].map((n) => (
            <path key={n} d={'M112 ' + (y0 - h * n) + ' H968'} stroke={GT.hairline} strokeDasharray="5 8" strokeWidth={2} />
          ))}
        </g>
        <g opacity={1 - net}>
          <path
            d={diffAreaPath(demandDay, renewableDay, 'pos', 112, 968, y0, h)}
            fill={GT.thermalBlue}
            opacity={0.12 * rise(t, 51.48, 52.09)}
          />
          {[renewableDay, demandDay].map((fn, i) => {
            const color = i ? GT.ink : GT.emerald;
            return (
              <g key={i} opacity={i ? load : generation}>
                <path
                  d={sampleCurvePath(fn, 112, 968, y0, h)}
                  fill="none"
                  stroke={color}
                  strokeWidth={7}
                  pathLength={1}
                  strokeDasharray="1"
                  strokeDashoffset={1 - (i ? load : generation)}
                  strokeLinecap="round"
                />
                <text x={i ? 553 : 746} y={369} fontSize={30} fontFamily={fonts.cnHeavy} fill={color}>
                  {i ? '用电需求' : '风光出力'}
                </text>
              </g>
            );
          })}
        </g>
        <g opacity={net}>
          <text x={962} y={369} textAnchor="end" fill={GT.thermalBlue} fontSize={30} fontFamily={fonts.cnHeavy}>
            净负荷
          </text>
          <path d={netPath + ' L968 929 H112 Z'} fill="url(#a2net)" opacity={1 - slices} />
          <path
            d={netPath}
            fill="none"
            stroke={GT.thermalBlue}
            strokeWidth={6}
            strokeLinecap="round"
            opacity={1 - 0.6 * slices}
          />
          <g opacity={rise(t, 53.47, 53.86) * (1 - slices)}>
            <path
              d={'M' + xHour(12.6) + ' ' + y(12.6) + ' L' + xHour(hour) + ' ' + y(hour)}
              fill="none"
              stroke={GT.coral}
              strokeWidth="3"
              strokeDasharray="7 7"
            />
            <circle cx={xHour(hour)} cy={y(hour)} r={12} fill={GT.bgTop} stroke={GT.coral} strokeWidth={6} />
            <text
              x={xHour(12.6)}
              y={y(12.6) + 53}
              textAnchor="middle"
              fill={GT.thermalBlue}
              fontFamily={fonts.cnSub}
              fontSize={28}
            >
              午间
            </text>
            <text
              x={xHour(19.2)}
              y={y(19.2) - 42}
              textAnchor="middle"
              opacity={trace}
              fill={GT.coral}
              fontFamily={fonts.cnSub}
              fontSize={28}
            >
              傍晚
            </text>
          </g>
        </g>
        {slices > 0 &&
          Array.from({ length: 24 }, (_, i) => {
            const x = xHour(i),
              k = enter(t, 61.01 + i * 0.082, 61.79 + i * 0.082);
            const bh = h * residual((i + 0.5) / 24) * k;
            return (
              <g key={i} opacity={k}>
                <rect
                  x={x + 2}
                  width={856 / 24 - 4}
                  height={bh}
                  y={y0 - bh}
                  fill={i === 18 ? GT.emerald : GT.thermalBlue}
                  fillOpacity={i === 18 ? 0.95 : 0.34}
                />
                <path
                  d={'M' + x + ' ' + y0 + ' v-' + h * k}
                  stroke={GT.thermalBlue}
                  strokeWidth={1.3}
                  opacity={0.42}
                  strokeDasharray="5 6"
                />
              </g>
            );
          })}
        <g opacity={1 - slices}>
          <text
            x={CX}
            y={1150}
            opacity={load * (1 - rise(needed, 0, 0.47))}
            textAnchor="middle"
            fontFamily={fonts.cnHeavy}
            fill={GT.ink}
            fontSize={45}
          >
            用电需求 − 风光出力 = 净负荷
          </text>
          <text
            x={CX}
            y={1150}
            opacity={rise(needed, 0.47, 1) * (1 - rise(t, 55.76, 56.19))}
            textAnchor="middle"
            fontFamily={fonts.cnHeavy}
            fill={GT.coral}
            fontSize={47}
          >
            短时间内需要更多调节能力
          </text>
          {['午间零负电价', '弃风弃光', '傍晚用电吃紧'].map((s, i) => {
            const k = enter(t, [56.14, 57.28, 58.46][i], [56.83, 57.95, 59.28][i]);
            return (
              <g key={i} opacity={k} transform={'translate(' + (239 + 300 * i) + ' ' + lerp(1192, 1154, k) + ')'}>
                <path d="M-121 -51 H121" stroke={i === 2 ? GT.coral : GT.emerald} strokeWidth={5} />
                <text y={15} textAnchor="middle" fontFamily={fonts.cnHeavy} fontSize={36} fill={GT.ink}>
                  {s}
                </text>
              </g>
            );
          })}
        </g>
        <text
          x={CX}
          y={1120}
          textAnchor="middle"
          fontFamily={fonts.cnHeavy}
          fontSize={46}
          fill={GT.ink}
          opacity={enter(t, 62.29, 63.19) * (1 - rise(price, 0, 0.5))}
        >
          一天切成 24 个时段
        </text>
        <g opacity={rise(price, 0.5, 1)}>
          <path d={'M' + xHour(18.5) + ' 993 V1031 H540 V1063'} fill="none" stroke={GT.emerald} strokeWidth={3} />
          <text x={CX} y={1138} fontFamily={fonts.cnHeavy} textAnchor="middle" fontSize={46} fill={GT.emerald}>
            时段电量 × 时段电价
          </text>
          <text
            x={CX}
            y={1237}
            fontFamily={fonts.cnSub}
            textAnchor="middle"
            fontSize={38}
            fill={GT.ink}
            opacity={enter(t, 65.8, 66.64)}
          >
            谁承担调节责任？
          </text>
          <text
            x={CX}
            y={1310}
            fontFamily={fonts.cnSub}
            textAnchor="middle"
            fontSize={38}
            fill={GT.coral}
            opacity={enter(t, 68.02, 68.88)}
          >
            调节能力怎么定价？
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

// 两个等面积的紧支撑脉冲表示理想充放电。支持区间之外严格为零，避免改动凌晨和深夜。
const cycle = (hour: number, center: number) => {
  const x = (hour - center) / 2.65;
  return Math.abs(x) < 1 ? 0.21 * (1 - x * x) ** 2 : 0;
};
const StoragePraiseV10: Scene = ({ t, fonts, media }) => {
  const charge = rise(t, 73.38, 74.86);
  const release = rise(t, 74.86, 76.17);
  const netAfter = (u: number) => residual(u) + charge * cycle(u * 24, 12.6) - release * cycle(u * 24, 19.2);
  const chart = rise(t, 70.92, 71.81) * (1 - rise(t, 77.92, 78.84));
  const y0 = 1300,
    h = 366;
  const intro = enter(t, 71.32, 72.22) * (1 - rise(t, 77.58, 78.37));
  const q = enter(t, 84.61, 85.68);
  return (
    <div style={FULL}>
      <FluidPlate
        assets={[media.h3StorageParkV10, media.s04Storage]}
        localT={t - T_ST_GOOD}
        shotDur={T_ST_WHY - T_ST_GOOD}
        clipDur={6.55}
        zoomFrom={1.025}
        zoomTo={1.125}
        panXFrom={-10}
        panXTo={22}
        brightness={0.99}
        saturate={0.84}
      />
      <div style={{ ...FULL, background: GT.scrimDarkSubtle }} />
      <div
        style={{
          ...FULL,
          opacity: chart,
          background: 'linear-gradient(0deg,rgba(245,249,246,.98) 0%,rgba(245,249,246,.95) 49%,rgba(245,249,246,0) 66%)',
        }}
      />
      <svg style={SVG_FULL} viewBox="0 0 1080 1920">
        <text x={92} y={243 + 24 * (1 - intro)} opacity={intro} fill="#FBFFFD" fontFamily={fonts.cnHeavy} fontSize={63}>
          储能如何削峰填谷？
        </text>
        {chart > 0 && (
          <g opacity={chart}>
            <text x={107} y={887} fontFamily={fonts.cnSub} fontSize={29} fill={GT.ink2}>
              净负荷（示意）
            </text>
            <Hours y={y0} fonts={fonts} />
            <path d={diffAreaPath(netAfter, residual, 'pos', 112, 968, y0, h)} fill={GT.emeraldBright} fillOpacity={0.4} />
            <path d={diffAreaPath(netAfter, residual, 'neg', 112, 968, y0, h)} fill={GT.coral} fillOpacity={0.4} />
            <path
              d={sampleCurvePath(residual, 112, 968, y0, h)}
              fill="none"
              stroke={GT.ink2}
              strokeWidth={3.5}
              strokeDasharray="9 6"
            />
            <path
              d={sampleCurvePath(netAfter, 112, 968, y0, h)}
              fill="none"
              stroke={GT.emerald}
              strokeWidth={6.5}
              strokeLinecap="round"
            />
            {[12.6, 19.2].map((center, i) => {
              const x = xHour(center),
                y = y0 - h * netAfter(center / 24);
              const c = i ? GT.coral : GT.emerald;
              const k = i ? release : charge;
              return (
                <g key={i} opacity={rise(k, 0, 0.4)}>
                  <text x={x} y={i ? 942 : 1005} fontSize={32} fontFamily={fonts.cnHeavy} fill={c} textAnchor="middle">
                    {i ? '傍晚放电' : '午间充电'}
                  </text>
                  <path d={'M' + x + ' ' + (i ? 960 : 1023) + ' V' + y} stroke={c} strokeWidth="2.5" strokeDasharray="5 4" />
                  <circle cx={x} cy={y} r={10} fill="white" stroke={c} strokeWidth={5} />
                </g>
              );
            })}
          </g>
        )}
        <g
          opacity={q}
          transform={'translate(92 ' + lerp(257, 225, q) + ')'}
          fill="#FFF"
          fontFamily={fonts.cnHeavy}
          fontSize={58}
        >
          <text>这么好用的储能</text>
          <text y={91} opacity={enter(t, 86.58, 87.26)}>
            为何利用率偏低？
          </text>
        </g>
      </svg>
    </div>
  );
};

// 两个场景各占一次完整画幅。主体名称和目标在淡出后沿用原有双栏位置，不保留小字说明。
const StorageDilemmaV10: Scene = ({ t, fonts, media }) => {
  const first = enter(t, 88.46, 89.44);
  const contrast = enter(t, 93.25, 94.57);
  const examples = rise(t, 96.84, 97.36) * (1 - rise(t, 101.73, 102.37));
  const goals = enter(t, 96.82, 97.56);
  const rows = [
    { title: '台区储能', aim: '防止配网过载', color: GT.emerald, at: 97.24 },
    { title: '用户侧储能', aim: '赚取峰谷价差', color: GT.factoryPurple, at: 99.54 },
  ];
  return (
    <CleanGreenStage>
      <svg style={SVG_FULL} viewBox="0 0 1080 1920">
        <text
          x={CX}
          y={lerp(365, 240, enter(t, 89.15, 90.63))}
          fontFamily={fonts.cnHeavy}
          fontSize={57}
          textAnchor="middle"
          fill={GT.ink}
        >
          储能为何利用率偏低？
        </text>
        <g opacity={first * (1 - goals)}>
          {[0, 1, 2, 3, 4].map((i) => {
            const k = enter(t, 89.52 + i * 0.18, 90.32 + i * 0.18);
            const x = 150 + i * 194;
            const load = [0.67, 0.86, 0.4, 0.7, 0.32][i];
            const mismatch = enter(t, 91.22 + i * 0.1, 92.27 + i * 0.1);
            return (
              <g key={i} opacity={k} transform={'translate(' + x + ' 917)'}>
                <rect
                  x={-55}
                  y={-382 * k}
                  width={110}
                  height={382 * k}
                  rx={10}
                  stroke={GT.emerald}
                  strokeWidth={4}
                  fill="none"
                />
                <rect x={-17} y={-382 * k - 12} width={34} height={11} fill={GT.emerald} />
                {[0, 1, 2, 3, 4, 5].map((j) => (
                  <rect
                    key={j}
                    x={-45}
                    width={90}
                    y={-(j + 1) * 61 * k}
                    height={55 * k}
                    rx={3}
                    fill={GT.emerald}
                    opacity={j < 3 ? 0.8 : 0.24}
                  />
                ))}
                <path d={'M-74 ' + -382 * load + ' H74'} stroke={GT.coral} strokeWidth={6} opacity={mismatch} />
              </g>
            );
          })}
          <line
            x1={76}
            x2={1004}
            y1={727}
            y2={727}
            stroke={GT.ink}
            strokeDasharray="6 6"
            strokeWidth={2.5}
            opacity={rise(t, 90.56, 91.32)}
          />
          <text
            x={CX}
            y={1095}
            textAnchor="middle"
            fill={GT.ink}
            fontSize={46}
            fontFamily={fonts.cnHeavy}
            opacity={1 - rise(contrast, 0, 0.45)}
          >
            配储一刀切
          </text>
          <text
            x={CX}
            y={1174}
            textAnchor="middle"
            fill={GT.coral}
            fontSize={41}
            fontFamily={fonts.cnHeavy}
            opacity={enter(t, 91.68, 92.36) * (1 - contrast)}
          >
            各地需求却不同
          </text>
          <text
            x={CX}
            y={1112 + 31 * (1 - contrast)}
            textAnchor="middle"
            fill={GT.ink}
            fontSize={48}
            fontFamily={fonts.cnHeavy}
            opacity={rise(contrast, 0.48, 1)}
          >
            储能目标
            <tspan fill={GT.coral} opacity={enter(t, 95.25, 96.11)}>
              与现行规则错位
            </tspan>
          </text>
        </g>
        <g opacity={goals}>
          <path d="M84 407 H996 M540 407 V843 M84 843 H996" stroke={GT.hairlineStrong} strokeWidth="2" />
          {rows.map((a, i) => (
            <g key={a.title} textAnchor="middle" opacity={enter(t, a.at, a.at + 0.68)}>
              <text x={310 + 460 * i} y={595} fontFamily={fonts.cnHeavy} fontSize={53} fill={a.color}>
                {a.title}
              </text>
              <text x={310 + 460 * i} y={702} fontFamily={fonts.cnSub} fontSize={40} fill={GT.ink}>
                {a.aim}
              </text>
            </g>
          ))}
          {['缺少价格信号，怎么调？', '提供调节，如何获得稳定回报？'].map((s, i) => {
            const k = enter(t, i ? 106.43 : 103.48, i ? 107.34 : 104.32);
            return (
              <text
                key={i}
                x={CX}
                y={1086 + i * 125 + 25 * (1 - k)}
                textAnchor="middle"
                fontFamily={fonts.cnHeavy}
                fill={i ? GT.emerald : GT.ink}
                fontSize={i ? 47 : 51}
                opacity={k}
              >
                {s}
              </text>
            );
          })}
        </g>
      </svg>
      {examples > 0 && (
        <div style={{ ...FULL, opacity: examples }}>
          <FluidPlate
            assets={[media.v11_04, media.v11_05]}
            localT={t - 97.22}
            shotDur={4.69}
            clipDur={6.55}
            zoomFrom={1.025}
            zoomTo={1.09}
            saturate={0.86}
            brightness={1}
          />
          <div
            style={{ ...FULL, background: 'linear-gradient(180deg,rgba(6,27,33,.74),transparent 50%,rgba(6,27,33,.65))' }}
          />
          <svg style={SVG_FULL} viewBox="0 0 1080 1920">
            {rows.map((a, i) => {
              const k = enter(t, a.at, a.at + 0.45);
              return (
                <g
                  key={a.title}
                  fill="#FBFFFD"
                  opacity={k * (i === 0 ? 1 - rise(t, 99.22, 99.54) : 1)}
                  transform={'translate(86 ' + lerp(250, 223, k) + ')'}
                >
                  <text fontFamily={fonts.cnHeavy} fontSize={69}>
                    {a.title}
                  </text>
                  <text fontFamily={fonts.cnSub} fontSize={43} y={85} opacity={enter(t, a.at + 0.56, a.at + 1.15)}>
                    {a.aim}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </CleanGreenStage>
  );
};

export const Act02SceneV13: React.FC<Act02SceneV13Props> = ({
  t,
  fonts,
  media,
  captions = V12_ACT2_CAPTIONS,
  captionT = t,
}) => {
  const fThermal = smoothstep(invLerp(T_THERMAL - XF, T_THERMAL + 0.12, t));
  const fDecade = smoothstep(invLerp(T_DECADE - XF, T_DECADE + 0.12, t));
  const fInter = smoothstep(invLerp(T_INTER - XF, T_INTER + 0.12, t));
  const fTarget = smoothstep(invLerp(T_TARGET - XF, T_TARGET + 0.12, t));
  const fGood = smoothstep(invLerp(T_ST_GOOD - XF, T_ST_GOOD + 0.12, t));
  const fWhy = smoothstep(invLerp(T_ST_WHY - XF, T_ST_WHY + 0.12, t));

  const capTheme =
    (t >= T_THERMAL && t < T_DECADE) ||
    (t >= T_INTER && t < T_TARGET) ||
    (t >= 78.3 && t < T_ST_WHY) ||
    (t >= 97.2 && t < 102.13)
      ? 'dark'
      : 'light';

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_THERMAL + 0.3 && <MeritOrderV10 t={t} fonts={fonts} />}
      {t >= T_THERMAL - XF && t < T_DECADE + 0.3 && (
        <div style={{ ...FULL, opacity: fThermal }}>
          <ThermalHeritageV10 t={t} fonts={fonts} media={media} />
        </div>
      )}
      {t >= T_DECADE - XF && t < T_INTER + 0.3 && (
        <div style={{ ...FULL, opacity: fDecade }}>
          <PolicyAndGrowthV10 t={t} fonts={fonts} media={media} />
        </div>
      )}
      {t >= T_INTER - XF && t < T_TARGET + 0.3 && (
        <div style={{ ...FULL, opacity: fInter }}>
          <IntertwinedRealV10 t={t} fonts={fonts} media={media} />
        </div>
      )}
      {t >= T_TARGET - XF && t < T_ST_GOOD + 0.3 && (
        <div style={{ ...FULL, opacity: fTarget }}>
          <ProblemBullseyeV10 t={t} fonts={fonts} />
        </div>
      )}
      {t >= T_ST_GOOD - XF && t < T_ST_WHY + 0.3 && (
        <div style={{ ...FULL, opacity: fGood }}>
          <StoragePraiseV10 t={t} fonts={fonts} media={media} />
        </div>
      )}
      {t >= T_ST_WHY - XF && (
        <div style={{ ...FULL, opacity: fWhy }}>
          <StorageDilemmaV10 t={t} fonts={fonts} media={media} />
        </div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme={capTheme} fonts={fonts} />
    </div>
  );
};

// Act 6 V10 — 火电转型、储能急促现货波动与四具体案例、多主体扁平Icon连线与黑箱外接口、调量竞争定价、阻塞以时间换空间对比与年/月/日前逐级收敛（138.821s）
// 严格落实：
// #21 储能进入现货市场电价过渡更快更急 + 可视化给出 4 个具体出售调量案例（配光伏削峰填谷 / 配网邀约 / 虚拟电厂内部需求响应 / 隔墙售电园区互补）
// #22 约束难塞入调度模型 -> 专业扁平主体 Icon 连线汇入受阻；只考核对外交付曲线 -> 各自独立外接口黑箱切换！
// #23 调量定价阶梯图（需求方+供给方竞争出清透明调量价 π_R）-> 顺滑引出虚拟电厂/聚合商帮工厂摸清曲线！
// #24 拆分两独立镜头：镜 A 清晰对比「传统分时限流弃电 vs 电力互替品以时间换空间（不减总电量、提高通道利用率）」；镜 B 演示「年度粗轮廓 -> 月度细化 -> 日前精细收敛」逐级下发衔接 + N-1 安全校核底线！
import React from 'react';
import {
  CX,
  FontPack,
  GT,
  H,
  MediaPackV10,
  STEADY_NUM_STYLE,
  W,
  huadongTotalLoad,
  sampleCurvePath,
} from '../lib/tokens_v10';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V10_ACT6_CAPTIONS, V10_ACT6_S } from '../lib/timeline_full_v10';
import { CaptionStripV10, CleanGreenStage, EntityIcon, FluidPlate, FULL, SVG_FULL, TopActTag } from '../components/V10Kit';

export interface Act06SceneV10Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV10;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V10_ACT6_S;
const T_STORAGE = S.s03.start;  // 13.728 独立储能：急促现货波动 -> 四大具体出售调量案例
const T_HYDRO = S.s04.start;    // 39.520 水电/储能/工厂异质约束 -> #22 扁平Icon连线受阻 & 黑箱外接口
const T_PRICE = S.s07.start;    // 65.559 #23 调量市场竞争定价 -> 聚合商/虚拟电厂帮工厂错峰
const T_CONGEST = S.s08.start;  // 88.554 #24A 输电阻塞对比：传统限流弃电 vs 以时间换空间
const T_SCALES = S.s09.start;   // 112.437 #24B 年度/月度/日前逐级细化收敛 + N-1 安全校核
const XF = 0.45;

/* Shot 1 (0 .. 13.728s): 火电厂灵活性改造 -> 爬坡能力直接出售调量增收 */
const ThermalFlexV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const barP = OUT(invLerp(5.0, 10.5, t));

  return (
    <div style={FULL}>
      <FluidPlate
        asset={media.h3ThermalPlantV10 ?? media.s10Thermal}
        localT={t}
        shotDur={T_STORAGE}
        clipDur={5.9}
        mode="pingpong"
        zoomFrom={1.0}
        zoomTo={1.06}
        brightness={1.04}
      />
      <div style={{ ...FULL, background: GT.scrimTopLight }} />
      <div style={{ ...FULL, background: 'linear-gradient(0deg, rgba(244,251,247,0.98) 0%, rgba(244,251,247,0.94) 44%, rgba(244,251,247,0.0) 64%)' }} />

      <TopActTag label="行业落地 01 · 传统火电转型" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 200, textAlign: 'center' }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 50, color: GT.ink }}>按贡献算账 · 爬坡能力直接变现</div>
      </div>

      {/* 底部清爽双柱转换示意 */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <g opacity={OUT(invLerp(3.2, 4.8, t))}>
          <line x1={120} y1={1285} x2={960} y2={1285} stroke={GT.hairlineStrong} strokeWidth={2} />
          {/* 发电利用小时数走低 */}
          <rect x={210} y={1285 - lerp(220, 125, barP)} width={210} height={lerp(220, 125, barP)} rx={8} fill={GT.thermalBlue} fillOpacity={0.25} stroke={GT.thermalBlue} strokeWidth={2.5} />
          <text x={315} y={1326} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={24}>单纯发电电量</text>
          <text x={315} y={1285 - lerp(220, 125, barP) - 14} textAnchor="middle" fill={GT.ink3} fontFamily={fonts.cnSub} fontSize={24}>利用小时数走低</text>

          {/* 灵活性改造 -> 出售调量新收入 */}
          <rect x={630} y={1285 - 260 * barP} width={210} height={260 * barP} rx={8} fill={GT.emerald} fillOpacity={0.28} stroke={GT.emerald} strokeWidth={3} />
          <text x={735} y={1326} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={26}>出售调量新收入</text>
          <text x={735} y={1285 - 260 * barP - 14} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={26}>扎实爬坡能力 ↑</text>
        </g>
      </svg>
    </div>
  );
};

/* Shot 2 (13.728 .. 39.520s): #21 独立储能急促现货波动 -> 四大具体落地案例微图解！ */
const StorageSpotAndCasesV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_STORAGE);
  // 0..12s：固定分时阶梯 -> 极快急促切换成现货锯齿剧烈波动（#21 过渡更快更急！）
  const sharpSwitch = clamp01((local - 4.6) / 0.55); // 仅 0.55s 干脆急切换！
  const casesIn = OUT(invLerp(12.2, 13.4, local));

  const X0 = 110;
  const X1 = 970;
  const YBOT = 1140;
  const CH = 440;

  const fixedTou = (u: number) => (u < 0.25 ? 0.22 : u < 0.45 ? 0.72 : u < 0.62 ? 0.25 : u < 0.85 ? 0.76 : 0.24);
  const spotWild = (u: number) => {
    const jitter =
      0.46 +
      0.32 * Math.sin(u * 26 + local * 5.2) * Math.cos(u * 11 - local * 2.8) +
      0.16 * Math.sin(u * 53 + local * 8.5);
    return Math.max(0.06, Math.min(0.95, jitter));
  };
  const livePrice = (u: number) => lerp(fixedTou(u), spotWild(u), sharpSwitch);

  const cases = [
    { num: '01', kind: 'pv' as const, title: '配合光伏削峰填谷', desc: '午间吸纳光伏过剩 · 傍晚高价放电售调量', color: GT.amber, delay: 14.2 },
    { num: '02', kind: 'storage' as const, title: '响应配网调节邀约', desc: '配合台区与配网需求 · 精准削峰获取服务费', color: GT.emerald, delay: 16.0 },
    { num: '03', kind: 'vpp' as const, title: '虚拟电厂内部响应', desc: '接入聚合平台 · 打包承接系统级调量订单', color: GT.thermalBlue, delay: 18.0 },
    { num: '04', kind: 'factory' as const, title: '隔墙售电园区互补', desc: '跨园区联动负荷曲线 · 双向互济稳预期', color: GT.factoryPurple, delay: 19.6 },
  ];

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.09)">
      <TopActTag label="行业落地 02 · 独立储能稳定变现" theme="light" fonts={fonts} />

      {/* 阶段 A：固定分时 -> 急促剧烈现货波动曲线（0..12.6s） */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <g opacity={1 - casesIn}>
          <text x={CX} y={248} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={48}>
            {sharpSwitch > 0.5 ? '现货市场电价剧烈起伏' : '过去固定分时 · 两充两放'}
          </text>
          <text x={CX} y={300} textAnchor="middle" fill={sharpSwitch > 0.5 ? GT.coral : GT.emerald} fontFamily={fonts.cnSub} fontSize={26}>
            {sharpSwitch > 0.5 ? '单靠吃峰谷价差，越来越像在赌行情' : '价差固定 · 收益明明白白'}
          </text>

          <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
          <line x1={X0} y1={YBOT - CH * 0.5} x2={X1} y2={YBOT - CH * 0.5} stroke={GT.hairline} strokeWidth={1.2} strokeDasharray="6 6" />
          <path
            d={sampleCurvePath(livePrice, X0, X1, YBOT, CH, 1, 110)}
            fill="none"
            stroke={sharpSwitch > 0.5 ? GT.coral : GT.emerald}
            strokeWidth={5.5}
            strokeLinejoin="round"
          />
        </g>

        {/* 阶段 B：开放 2×2 十字极细分割线四大具体落地案例（零 AI 圆角左色条卡片！12.2..25.8s） */}
        <g opacity={casesIn}>
          <text x={CX} y={246} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={46}>
            出售调量服务 · 四大稳定落地通道
          </text>
          {/* 极简开放十字网格线 */}
          <line x1={84} y1={318} x2={996} y2={318} stroke={GT.hairlineStrong} strokeWidth={1.5} />
          <line x1={CX} y1={318} x2={CX} y2={1295} stroke={GT.hairline} strokeWidth={1.5} />
          <line x1={84} y1={805} x2={996} y2={805} stroke={GT.hairline} strokeWidth={1.5} />
          <line x1={84} y1={1295} x2={996} y2={1295} stroke={GT.hairlineStrong} strokeWidth={1.5} />

          {cases.map((cs, i) => {
            const col = i % 2;
            const row = Math.floor(i / 2);
            const cx = col === 0 ? 310 : 770;
            const cy = row === 0 ? 465 : 950;
            const k = OUT(invLerp(cs.delay, cs.delay + 1.0, local));
            return (
              <g key={cs.num} opacity={k} transform={`translate(0 ${lerp(20, 0, k).toFixed(1)})`}>
                <circle cx={cx} cy={cy} r={66} fill="#FFFFFF" stroke={cs.color} strokeWidth={3} />
                <EntityIcon kind={cs.kind} x={cx} y={cy} size={62} color={cs.color} />
                <text x={cx} y={cy + 112} textAnchor="middle" fill={cs.color} fontFamily={fonts.dinBlack} fontSize={22}>
                  CASE {cs.num}
                </text>
                <text x={cx} y={cy + 154} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={32}>
                  {cs.title}
                </text>
                <text x={cx} y={cy + 202} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>
                  {cs.desc.split(' · ')[0]}
                </text>
                <text x={cx} y={cy + 236} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>
                  {cs.desc.split(' · ')[1]}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 3 (39.520 .. 65.559s): #22 多主体扁平 Icon 连线入调度受阻 -> 切换各自黑箱外接口！ */
const ConstraintsAndBlackboxV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_HYDRO);
  // 0..12s：水电大坝实景过渡到多主体异质约束；12..18s：5主体扁平 Icon 连线进调度模型受阻；18..26s：切换为各自独立外接口黑箱！
  const diagIn = OUT(invLerp(8.5, 10.2, local));
  const blockP = OUT(invLerp(14.0, 16.5, local));
  const bboxP = INOUT(invLerp(18.0, 20.5, local));

  const entities = [
    { kind: 'hydro' as const, name: '水电站', sub: '防洪 · 灌溉 · 航运', color: GT.thermalBlue, ax: 195, ay: 430 },
    { kind: 'storage' as const, name: '独立储能', sub: '循环寿命 · 荷电状态', color: GT.emerald, ax: 885, ay: 430 },
    { kind: 'factory' as const, name: '制造工厂', sub: '客户订单 · 班次功率', color: GT.factoryPurple, ax: 195, ay: 985 },
    { kind: 'pv' as const, name: '新能源场站', sub: '风光出力波动', color: GT.amber, ax: 885, ay: 985 },
  ];

  return (
    <div style={FULL}>
      {/* 前段水电大坝永动实景 */}
      {diagIn < 0.99 && (
        <div style={{ ...FULL, opacity: 1 - diagIn }}>
          <FluidPlate asset={media.h3HydroDam} localT={local} shotDur={11} clipDur={5.9} mode="pingpong" zoomFrom={1.0} zoomTo={1.06} brightness={1.05} />
          <div style={{ ...FULL, background: GT.scrimTopLight }} />
          <div style={{ ...FULL, background: GT.scrimBotLight }} />
          <TopActTag label="海量主体的真实约束" theme="light" fonts={fonts} />
          <div style={{ position: 'absolute', left: 60, width: 960, top: 204, textAlign: 'center' }}>
            <div style={{ fontFamily: fonts.cnHeavy, fontSize: 48, color: GT.ink }}>水电 · 储能 · 工厂 · 千差万别</div>
          </div>
        </div>
      )}

      {/* 后段清亮绿科：扁平主体 Icon 连线汇入调度受阻 -> 切换对外曲线接口！ */}
      {diagIn > 0.01 && (
        <div style={{ ...FULL, opacity: diagIn }}>
          <CleanGreenStage radialTint="rgba(12, 150, 108, 0.09)">
            <TopActTag label={bboxP > 0.4 ? '调节责任制 · 聚焦外部履约' : '集中调度模型瓶颈'} theme="light" fonts={fonts} />

            <div style={{ position: 'absolute', left: 60, width: 960, top: 196, textAlign: 'center' }}>
              <div style={{ fontFamily: fonts.cnHeavy, fontSize: 46, color: GT.ink }}>
                {bboxP > 0.4 ? '只考核对外交付曲线 · 内部各家自主' : '千差万别的约束，难塞进统一调度模型'}
              </div>
            </div>

            <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
              {/* 阶段 1：四主体扁平 Icon 引线汇向中央调度模型受阻（bboxP = 0） */}
              <g opacity={1 - bboxP}>
                {entities.map((e) => {
                  const mx = lerp(e.ax, CX, 0.72);
                  const my = lerp(e.ay, 705, 0.72);
                  return (
                    <g key={e.name}>
                      <line x1={e.ax} y1={e.ay} x2={mx} y2={my} stroke={e.color} strokeWidth={3} strokeDasharray="8 6" />
                      {/* 受阻红叉 */}
                      <g opacity={blockP}>
                        <circle cx={mx} cy={my} r={16} fill={GT.coralSoft} stroke={GT.coral} strokeWidth={2.5} />
                        <path d={`M ${mx - 6} ${my - 6} L ${mx + 6} ${my + 6} M ${mx + 6} ${my - 6} L ${mx - 6} ${my + 6}`} stroke={GT.coral} strokeWidth={2.5} />
                      </g>
                      <circle cx={e.ax} cy={e.ay} r={66} fill="#FFFFFF" stroke={e.color} strokeWidth={3.2} />
                      <EntityIcon kind={e.kind} x={e.ax} y={e.ay} size={62} color={e.color} />
                      <text x={e.ax} y={e.ay + 104} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={30}>{e.name}</text>
                      <text x={e.ax} y={e.ay + 138} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={21}>{e.sub}</text>
                    </g>
                  );
                })}
                {/* 中央调度模型框 */}
                <rect x={CX - 115} y={625} width={230} height={160} rx={18} fill="#FFFFFF" stroke={GT.coral} strokeWidth={3} />
                <text x={CX} y={696} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={30}>统一调度</text>
                <text x={CX} y={736} textAnchor="middle" fill={GT.coral} fontFamily={fonts.cnSub} fontSize={24}>约束过载受阻</text>
              </g>

              {/* 阶段 2（bboxP -> 1）：各主体换上独立形象黑箱外壳 + 对外输出统一规范曲线接口！ */}
              <g opacity={bboxP}>
                {entities.map((e, idx) => {
                  const ry = 355 + idx * 245;
                  return (
                    <g key={e.name}>
                      {/* 左侧：独立自主运行盒（专业 Icon + 内部自决） */}
                      <rect x={96} y={ry} width={370} height={186} rx={16} fill="#FFFFFF" stroke={e.color} strokeWidth={2.6} />
                      <EntityIcon kind={e.kind} x={166} y={ry + 93} size={66} color={e.color} />
                      <text x={228} y={ry + 78} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={30}>{e.name}</text>
                      <text x={228} y={ry + 116} fill={e.color} fontFamily={fonts.cnSub} fontSize={22}>内部运行自主安排</text>
                      <text x={228} y={ry + 150} fill={GT.ink3} fontFamily={fonts.cnReg} fontSize={19}>{e.sub}</text>

                      {/* 中间连接接口箭头 */}
                      <line x1={470} y1={ry + 93} x2={560} y2={ry + 93} stroke={GT.emerald} strokeWidth={3.5} />
                      <polygon points={`566,${ry + 93} 550,${ry + 84} 550,${ry + 102}`} fill={GT.emerald} />

                      {/* 右侧：统一标准对外交付曲线端口 */}
                      <line x1={585} y1={ry + 148} x2={968} y2={ry + 148} stroke={GT.hairlineStrong} strokeWidth={1.5} />
                      <path d={sampleCurvePath((u) => huadongTotalLoad(u) * 0.82, 590, 962, ry + 148, 110, 1, 64)} fill="none" stroke={GT.emerald} strokeWidth={4} strokeLinecap="round" />
                      <text x={966} y={ry + 36} textAnchor="end" fill={GT.emerald} fontFamily={fonts.cnSub} fontSize={20}>对外标准交付曲线 ✓</text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </CleanGreenStage>
        </div>
      )}
    </div>
  );
};

/* Shot 4 (65.559 .. 88.554s): #23 调节怎么定价（供需竞争出清阶梯） -> 聚合商/虚拟电厂上门帮工厂摸清曲线！ */
const PricingAndVppV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_PRICE);
  const priceDraw = OUT(invLerp(2.2, 8.8, local));
  const vppPhase = OUT(invLerp(12.2, 14.0, local));

  const X0 = 128;
  const X1 = 952;
  const YBOT = 1140;
  const CH = 520;
  const eqX = lerp(X0, X1, 0.56);
  const eqY = YBOT - CH * 0.54;

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.10)">
      <TopActTag label={vppPhase > 0.4 ? '商业闭环 · 聚合商主动挖潜' : '价格发现 · 如何为调节定价'} theme="light" fonts={fonts} />

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 阶段 A：竞争出清公开透明调量价格（0..13s） */}
        <g opacity={1 - vppPhase}>
          <text x={CX} y={248} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={48}>
            竞争发现 · 公开透明的调量价格
          </text>
          <text x={CX} y={298} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={25}>
            不靠补贴拍脑袋定 · 需求方与供给方同台出清
          </text>

          <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
          <line x1={X0} y1={YBOT - CH - 30} x2={X0} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
          <text x={X0 + 14} y={YBOT - CH - 6} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={23}>调量价格 π_R</text>
          <text x={X1} y={YBOT + 42} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={23}>调量交易规模 →</text>

          {/* 供给方按调节成本阶梯报价（蓝绿阶梯向上） */}
          <path
            d={`M ${X0} ${YBOT - 65} H ${X0 + 180} V ${YBOT - 150} H ${X0 + 340} V ${YBOT - 280} H ${X0 + 540} V ${YBOT - 385} H ${X0 + 720} V ${YBOT - 470} H ${X1 - 20}`}
            fill="none"
            stroke={GT.emerald}
            strokeWidth={5.5}
            strokeDasharray={1800}
            strokeDashoffset={(1800 * (1 - priceDraw)).toFixed(1)}
          />
          <text x={X1 - 25} y={YBOT - 486} textAnchor="end" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={26} opacity={priceDraw}>
            有余力方 · 按调节成本报价
          </text>

          {/* 需求方调量需求曲线（暖琥珀向下） */}
          <path
            d={`M ${X0 + 40} ${YBOT - 465} L ${X0 + 260} ${YBOT - 360} L ${eqX} ${eqY} L ${X1 - 60} ${YBOT - 110}`}
            fill="none"
            stroke={GT.amber}
            strokeWidth={5.5}
            strokeDasharray={1200}
            strokeDashoffset={(1200 * (1 - priceDraw)).toFixed(1)}
          />
          <text x={X0 + 52} y={YBOT - 486} fill={GT.amber} fontFamily={fonts.cnHeavy} fontSize={26} opacity={priceDraw}>
            需整形方 · 提出调量需求
          </text>

          {/* 市场出清均衡点 */}
          <g opacity={OUT(invLerp(6.2, 7.6, local))}>
            <line x1={X0} y1={eqY} x2={eqX} y2={eqY} stroke={GT.thermalBlue} strokeWidth={2.5} strokeDasharray="7 6" />
            <circle cx={eqX} cy={eqY} r={14} fill="#FFFFFF" stroke={GT.thermalBlue} strokeWidth={5} />
            <rect x={eqX + 22} y={eqY - 34} width={286} height={62} rx={12} fill={GT.thermalBlue} />
            <text x={eqX + 165} y={eqY + 6} textAnchor="middle" fill="#FFFFFF" fontFamily={fonts.cnHeavy} fontSize={26}>
              出清调量价 π_R
            </text>
          </g>
        </g>

        {/* 阶段 B：有了明码标价收益 -> 虚拟电厂主动上门帮工厂摸清曲线、错开工序！（12.2..23s） */}
        <g opacity={vppPhase}>
          <text x={CX} y={248} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={46}>
            有明码标价的收益 · 专业服务自然上门
          </text>

          {/* 左侧虚拟电厂 -> 箭头连向右侧制造工厂 */}
          <circle cx={260} cy={520} r={82} fill="#FFFFFF" stroke={GT.emerald} strokeWidth={3.5} />
          <EntityIcon kind="vpp" x={260} y={520} size={76} color={GT.emerald} />
          <text x={260} y={644} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={32}>聚合商 / 虚拟电厂</text>

          <path d="M 358 520 H 722" fill="none" stroke={GT.emerald} strokeWidth={4} strokeDasharray="10 7" strokeDashoffset={(-local * 45).toFixed(1)} />
          <polygon points="732,520 712,508 712,532" fill={GT.emerald} />
          <text x={540} y={492} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnSub} fontSize={24}>主动上门诊断 · 分成共赢</text>

          <circle cx={820} cy={520} r={82} fill="#FFFFFF" stroke={GT.factoryPurple} strokeWidth={3.5} />
          <EntityIcon kind="factory" x={820} y={520} size={76} color={GT.factoryPurple} />
          <text x={820} y={644} textAnchor="middle" fill={GT.factoryPurple} fontFamily={fonts.cnHeavy} fontSize={32}>制造工厂</text>

          {/* 下方扫描摸清工厂用电曲线 + 把高耗能工序挪至午间！ */}
          <line x1={115} y1={1200} x2={965} y2={1200} stroke={GT.hairlineStrong} strokeWidth={2} />
          <path d={sampleCurvePath(huadongTotalLoad, 115, 965, 1200, 380, 1)} fill="none" stroke={GT.factoryPurple} strokeWidth={4.5} strokeDasharray="8 6" strokeOpacity={0.5} />
          {/* 移峰后曲线 */}
          <path
            d={sampleCurvePath((u) => {
              const shift = INOUT(invLerp(16.2, 20.5, local));
              return huadongTotalLoad(u) + shift * (0.20 * Math.exp(-Math.pow((u - 0.50) / 0.09, 2)) - 0.22 * Math.exp(-Math.pow((u - 0.77) / 0.10, 2)));
            }, 115, 965, 1200, 380, 1)}
            fill="none"
            stroke={GT.emerald}
            strokeWidth={6}
            strokeLinecap="round"
          />
          <text x={CX} y={1272} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={30}>
            摸清用电曲线 → 挑出可错峰设备与工序 → 产出可售调量
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 5 (88.554 .. 112.437s): #24 镜 A —— 输电线路阻塞对比（传统分时限流弃电 vs 电力互替品以时间换空间！） */
const TimeForSpaceV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_CONGEST);
  const tradP = OUT(invLerp(2.4, 8.8, local));
  const sppP = OUT(invLerp(10.0, 18.5, local));
  const shiftP = INOUT(invLerp(13.5, 19.5, local));

  const X0 = 115;
  const X1 = 965;
  const LIMIT_H = 195;

  // 8 个时段原始线路潮流，其中第 5、6 时段超出通道极限 LIMIT_H！
  const bars = [110, 125, 105, 140, 265, 255, 130, 115];
  const bw = 78;
  const stepX = (X1 - X0 - 30) / bars.length;

  return (
    <CleanGreenStage radialTint="rgba(14, 119, 174, 0.09)">
      <TopActTag label="网络阻塞管理 · 为什么胜过传统分时" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 194, textAlign: 'center' }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 48, color: GT.ink }}>以时间换空间 · 不弃电提效率</div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 上排：传统分时机制（像高速限流 -> 拥堵小时直接压减发电 -> 红色弃电损失！） */}
        <g opacity={tradP}>
          <text x={X0} y={335} fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize={30}>
            传统分时机制：单时段硬限流 → 直接弃电
          </text>
          <line x1={X0} y1={670} x2={X1} y2={670} stroke={GT.hairlineStrong} strokeWidth={2} />
          <line x1={X0} y1={670 - LIMIT_H} x2={X1} y2={670 - LIMIT_H} stroke={GT.coral} strokeWidth={2.5} strokeDasharray="8 6" />
          <text x={X0 + 8} y={670 - LIMIT_H - 14} textAnchor="start" fill={GT.coral} fontFamily={fonts.cnSub} fontSize={21}>输电线路容量极限</text>

          {bars.map((bh, i) => {
            const x = X0 + 20 + i * stepX;
            const over = Math.max(0, bh - LIMIT_H);
            const keep = Math.min(bh, LIMIT_H);
            return (
              <g key={i}>
                <rect x={x} y={670 - keep} width={bw} height={keep} rx={5} fill={GT.thermalBlue} fillOpacity={0.28} stroke={GT.thermalBlue} strokeWidth={2} />
                {over > 0 && (
                  <>
                    <rect x={x} y={670 - bh} width={bw} height={over} rx={5} fill={GT.coral} fillOpacity={0.34} stroke={GT.coral} strokeWidth={2} strokeDasharray="5 4" />
                    <text x={x + bw * 0.5} y={670 - bh - 10} textAnchor="middle" fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize={20}>弃电!</text>
                  </>
                )}
              </g>
            );
          })}
          <text x={X1} y={716} textAnchor="end" fill={GT.coral} fontFamily={fonts.cnSub} fontSize={23}>
            全周期成交总电量被迫缩水
          </text>
        </g>

        {/* 中央分割线 */}
        <line x1={96} y1={766} x2={984} y2={766} stroke={GT.hairlineStrong} strokeWidth={1.5} opacity={sppP} />

        {/* 下排：电力互替品「以时间换空间」（把超限电量通过调量完整平移到空闲时段，总电量 100% 不减！） */}
        <g opacity={sppP}>
          <text x={X0} y={822} fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={30}>
            电力互替品：以时间换空间 → 总电量不减
          </text>
          <line x1={X0} y1={1190} x2={X1} y2={1190} stroke={GT.hairlineStrong} strokeWidth={2} />
          <line x1={X0} y1={1190 - LIMIT_H} x2={X1} y2={1190 - LIMIT_H} stroke={GT.emerald} strokeWidth={2.5} strokeDasharray="8 6" />
          <text x={X0 + 8} y={1190 - LIMIT_H - 68} textAnchor="start" fill={GT.emerald} fontFamily={fonts.cnSub} fontSize={21}>输电线路容量极限（全周期高效利用）</text>

          {bars.map((bh, i) => {
            const x = X0 + 20 + i * stepX;
            // 阻塞时段 (4,5) 的超限部分平移填充到空闲时段 (1,2,6)！
            let targetH = bh;
            if (i === 4) targetH = LIMIT_H - 4;
            if (i === 5) targetH = LIMIT_H - 4;
            if (i === 2) targetH = bh + 62;
            if (i === 6) targetH = bh + 66;
            const curH = lerp(bh, targetH, shiftP);
            const isMovedIn = (i === 2 || i === 6) && shiftP > 0.1;
            const origH = bh;
            return (
              <g key={i}>
                <rect x={x} y={1190 - Math.min(curH, origH)} width={bw} height={Math.min(curH, origH)} rx={5} fill={GT.emerald} fillOpacity={0.28} stroke={GT.emerald} strokeWidth={2} />
                {isMovedIn && (
                  <rect x={x} y={1190 - curH} width={bw} height={curH - origH} rx={5} fill={GT.emeraldBright} fillOpacity={0.65} stroke={GT.emerald} strokeWidth={2} />
                )}
                {(i === 4 || i === 5) && curH > LIMIT_H && (
                  <rect x={x} y={1190 - curH} width={bw} height={curH - LIMIT_H} rx={5} fill={GT.amber} fillOpacity={0.5} />
                )}
              </g>
            );
          })}

          {/* 清晰跨时段平移弧形箭头 */}
          <path d="M 555 965 Q 430 885 355 985" fill="none" stroke={GT.emerald} strokeWidth={3.5} strokeDasharray="7 5" opacity={shiftP} />
          <path d="M 665 965 Q 725 895 765 985" fill="none" stroke={GT.emerald} strokeWidth={3.5} strokeDasharray="7 5" opacity={shiftP} />

          <text x={CX} y={1272} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={32}>
            全周期总电量 100% 保留 · 同一条线路跑出更高综合利用率
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 6 (112.437 .. 138.821s): #24 镜 B —— 年度 -> 月度 -> 日前多时间尺度曲线逐级变细衔接 + N-1 安全校核！ */
const MultiScaleConvergenceV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_SCALES);
  const y1In = OUT(invLerp(1.6, 3.6, local));  // 年度粗轮廓
  const y2In = OUT(invLerp(8.2, 10.6, local)); // 月度细化微调
  const y3In = OUT(invLerp(13.5, 16.5, local));// 日前精细动态调仓
  const n1In = OUT(invLerp(22.2, 24.0, local));// 134.95s (local≈22.5s) N-1 安全校核底线

  const X0 = 128;
  const X1 = 952;

  // 三级自相似曲线（从粗阶梯轮廓 -> 中等细化 -> 96点精细华东双峰曲线）
  const yearCoarse = (u: number) => (u < 0.25 ? 0.35 : u < 0.55 ? 0.65 : u < 0.85 ? 0.82 : 0.45);
  const monthMid = (u: number) => {
    const q = Math.floor(u * 12) / 12;
    return huadongTotalLoad(q + 0.04);
  };

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.10)">
      <TopActTag label="多时间尺度自相似 · 逐级衔接收敛" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 194, textAlign: 'center' }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 46, color: GT.ink }}>年度 → 月度 → 日前 · 逐级变细调仓</div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* Level 1: 年度粗轮廓（y=320..520） */}
        <g opacity={y1In}>
          <text x={X0} y={348} fill={GT.thermalBlue} fontFamily={fonts.cnHeavy} fontSize={30}>01 年度市场 · 下发粗轮廓</text>
          <text x={X1} y={348} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>提前锁定水库蓄能 / 企业检修</text>
          <line x1={X0} y1={525} x2={X1} y2={525} stroke={GT.hairlineStrong} strokeWidth={1.6} />
          <path d={sampleCurvePath(yearCoarse, X0, X1, 525, 145, y1In, 48)} fill="none" stroke={GT.thermalBlue} strokeWidth={5} />
        </g>

        {/* 衔接下发箭头 1 -> 2 */}
        <path d="M 540 538 V 592" fill="none" stroke={GT.emerald} strokeWidth={3} strokeDasharray="5 4" opacity={y2In} />
        <polygon points="540,598 531,584 549,584" fill={GT.emerald} opacity={y2In} />

        {/* Level 2: 月度细化（y=615..820） */}
        <g opacity={y2In}>
          <text x={X0} y={638} fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={30}>02 月度市场 · 责任曲线细化</text>
          <text x={X1} y={638} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>基于年度合约动态微调仓位</text>
          <line x1={X0} y1={815} x2={X1} y2={815} stroke={GT.hairlineStrong} strokeWidth={1.6} />
          <path d={sampleCurvePath(yearCoarse, X0, X1, 815, 145, 1, 48)} fill="none" stroke={GT.ink3} strokeWidth={1.8} strokeDasharray="6 6" strokeOpacity={0.45} />
          <path d={sampleCurvePath(monthMid, X0, X1, 815, 145, y2In, 72)} fill="none" stroke={GT.emerald} strokeWidth={5} />
        </g>

        {/* 衔接下发箭头 2 -> 3 */}
        <path d="M 540 828 V 882" fill="none" stroke={GT.emerald} strokeWidth={3} strokeDasharray="5 4" opacity={y3In} />
        <polygon points="540,888 531,874 549,874" fill={GT.emerald} opacity={y3In} />

        {/* Level 3: 日前精细曲线（y=905..1120） */}
        <g opacity={y3In}>
          <text x={X0} y={928} fill={GT.emeraldBright} fontFamily={fonts.cnHeavy} fontSize={30}>03 日前市场 · 精细化收敛</text>
          <text x={X1} y={928} textAnchor="end" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>随天气负荷预测用替量/调量平仓</text>
          <line x1={X0} y1={1105} x2={X1} y2={1105} stroke={GT.hairlineStrong} strokeWidth={1.6} />
          <path d={sampleCurvePath(huadongTotalLoad, X0, X1, 1105, 145, y3In, 96)} fill="none" stroke={GT.emeraldBright} strokeWidth={6} strokeLinecap="round" />
        </g>

        {/* 底部调度 N-1 安全校核底线防线（y=1175..1330） */}
        <g opacity={n1In} transform={`translate(0 ${lerp(20, 0, n1In).toFixed(1)})`}>
          <line x1={110} y1={1175} x2={970} y2={1175} stroke={GT.emerald} strokeWidth={3} />
          <rect x={165} y={1202} width={750} height={106} rx={18} fill="#FFFFFF" stroke={GT.emerald} strokeWidth={3} />
          <text x={CX} y={1248} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={34}>
            物理执行前 · 调度守住 N-1 安全校核底线
          </text>
          <text x={CX} y={1286} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>
            市场主导经济性 · 调度保障安全性 · 保留必要调整权
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

export const Act06SceneV10: React.FC<Act06SceneV10Props> = ({
  t,
  fonts,
  media,
  captions = V10_ACT6_CAPTIONS,
  captionT = t,
}) => {
  const fSt = smoothstep(invLerp(T_STORAGE - XF, T_STORAGE + 0.12, t));
  const fHy = smoothstep(invLerp(T_HYDRO - XF, T_HYDRO + 0.12, t));
  const fPr = smoothstep(invLerp(T_PRICE - XF, T_PRICE + 0.12, t));
  const fCg = smoothstep(invLerp(T_CONGEST - XF, T_CONGEST + 0.12, t));
  const fSc = smoothstep(invLerp(T_SCALES - XF, T_SCALES + 0.12, t));

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_STORAGE + 0.3 && <ThermalFlexV10 t={t} fonts={fonts} media={media} />}
      {t >= T_STORAGE - XF && t < T_HYDRO + 0.3 && (
        <div style={{ ...FULL, opacity: fSt }}><StorageSpotAndCasesV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_HYDRO - XF && t < T_PRICE + 0.3 && (
        <div style={{ ...FULL, opacity: fHy }}><ConstraintsAndBlackboxV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_PRICE - XF && t < T_CONGEST + 0.3 && (
        <div style={{ ...FULL, opacity: fPr }}><PricingAndVppV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_CONGEST - XF && t < T_SCALES + 0.3 && (
        <div style={{ ...FULL, opacity: fCg }}><TimeForSpaceV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_SCALES - XF && (
        <div style={{ ...FULL, opacity: fSc }}><MultiScaleConvergenceV10 t={t} fonts={fonts} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme="light" fonts={fonts} />
    </div>
  );
};

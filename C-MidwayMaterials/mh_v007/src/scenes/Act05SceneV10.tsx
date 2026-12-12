// Act 5 V10 — 两机组重算推导、未补帧光伏实景与真实差额叠合、无AI卡片三类角色曲线（80.378s）
// 严格落实：
// #18 重算两台发电机给出透明计算过程与可视化曲线/柱图（2:1 形状、2号机缺口 +9.5/-9.5 购买 19 MWh 调量 -> 100 降到 56、2号机 +20->-2.3、1号机 +36.8）
// #19 光伏电站使用绝对未补帧原生帧率 H3（h3PvCleanNativeV10，零边缘抖动！）+ 按华东真实双峰标准曲线与单峰光伏画严格面积守恒的调量叠合图
// #20 三类市场角色彻底去掉圆角左色条 AI 卡片，改用极简 1px 横线分层，右侧空白处直接绘制各自专属示意曲线！
import React from 'react';
import {
  CX,
  FontPack,
  GT,
  H,
  MediaPackV10,
  STEADY_NUM_STYLE,
  W,
  diffAreaPath,
  huadongPvCurve,
  huadongTotalLoad,
  sampleCurvePath,
} from '../lib/tokens_v10';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V10_ACT5_CAPTIONS, V10_ACT5_S } from '../lib/timeline_full_v10';
import { CaptionStripV10, CleanGreenStage, EntityIcon, FluidPlate, FULL, SVG_FULL, TopActTag } from '../components/V10Kit';

export interface Act05SceneV10Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV10;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V10_ACT5_S;
const T_PV = S.s04.start;    // 29.491 放到光伏身上
const T_PV_CMP = S.s06.start;// 49.492 光伏电站自由比较三条路径
const T_ROLES = S.s07.start; // 60.945 三类市场角色各自曲线
const XF = 0.45;

/* Shot 1 (0 .. 29.491s): #18 重算两机组完整透明计算过程（曲线缺口 -> 买 19 MWh 调量 -> 前后结算对照） */
const RecalcTwoUnitsV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const step1 = OUT(invLerp(3.8, 7.6, t));   // 2:1 标准形状目标
  const step2 = OUT(invLerp(8.0, 14.5, t));  // 2号机受限 (88.5/58.5) 缺口 (+9.5/-9.5) 向 1号机买 19 MWh 调量
  const step3 = OUT(invLerp(19.2, 26.8, t)); // 结果对比柱图：用户 100->56、2号机 +20->-2.3、1号机 +36.8
  const userNum = Math.round(lerp(100, 56, INOUT(invLerp(25.2, 27.2, t))));

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.10)">
      <TopActTag label="调节责任制重算 · 过程全透明" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 196, textAlign: 'center', opacity: EDITORIAL(invLerp(0.1, 0.85, t)) }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 48, color: GT.ink }}>按 2 : 1 标准形状独立核算</div>
        <div style={{ marginTop: 8, fontFamily: fonts.cnReg, fontSize: 23, color: GT.ink2 }}>
          据《电力互替品市场（六）》表 6 · 替量 153 / 147 · 调量成交价 3.5
        </div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 上半区：2 号机曲线缺口与向 1 号机买 19 MWh 调量示意（y=335..735） */}
        <g opacity={step1}>
          {/* 左侧：2号机受限曲线 vs 2:1 标准责任虚线 */}
          <text x={280} y={358} textAnchor="middle" fill={GT.amber} fontFamily={fonts.cnHeavy} fontSize={26}>
            2 号机（爬坡受限 ≤ 30）
          </text>
          <line x1={105} y1={630} x2={455} y2={630} stroke={GT.hairlineStrong} strokeWidth={1.8} />
          {/* 2号机高峰实际 88.5 vs 目标 98（缺 +9.5） */}
          <rect x={145} y={630 - 177} width={96} height={177} rx={6} fill={GT.amber} fillOpacity={0.28} stroke={GT.amber} strokeWidth={2.4} />
          <rect x={145} y={630 - 196} width={96} height={19} rx={3} fill={GT.coral} fillOpacity={0.35 * step2} stroke={GT.coral} strokeWidth={2} strokeDasharray="4 3" />
          <text x={193} y={630 - 208} textAnchor="middle" fill={GT.coral} fontFamily={fonts.dinBold} fontSize={20} opacity={step2}>缺 +9.5</text>
          <text x={193} y={662} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={21}>高峰 88.5</text>

          {/* 2号机低谷实际 58.5 vs 目标 49（多 -9.5） */}
          <rect x={295} y={630 - 117} width={96} height={117} rx={6} fill={GT.amber} fillOpacity={0.28} stroke={GT.amber} strokeWidth={2.4} />
          <line x1={288} y1={630 - 98} x2={398} y2={630 - 98} stroke={GT.emerald} strokeWidth={2.6} strokeDasharray="5 4" />
          <text x={343} y={630 - 130} textAnchor="middle" fill={GT.amber} fontFamily={fonts.dinBold} fontSize={20} opacity={step2}>多 −9.5</text>
          <text x={343} y={662} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={21}>低谷 58.5</text>

          {/* 中央交易流向箭头：2号机直接花钱向 1号机买 19 MWh 调量！ */}
          <g opacity={step2}>
            <path d="M 468 515 H 612" fill="none" stroke={GT.emerald} strokeWidth={4} strokeDasharray="8 6" strokeDashoffset={(-t * 36).toFixed(1)} />
            <polygon points="616,515 600,505 600,525" fill={GT.emerald} />
            <text x={540} y={482} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.dinBlack} fontSize={26} style={STEADY_NUM_STYLE}>
              买 19 MWh
            </text>
            <text x={540} y={554} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={21}>
              调量费 66.5
            </text>
          </g>

          {/* 右侧：1 号机承接更多替量并出售调量补位 */}
          <text x={800} y={358} textAnchor="middle" fill={GT.thermalBlue} fontFamily={fonts.cnHeavy} fontSize={26}>
            1 号机（灵活补位）
          </text>
          <line x1={625} y1={630} x2={975} y2={630} stroke={GT.hairlineStrong} strokeWidth={1.8} />
          <rect x={665} y={630 - 223} width={96} height={223} rx={6} fill={GT.thermalBlue} fillOpacity={0.28} stroke={GT.thermalBlue} strokeWidth={2.4} />
          <text x={713} y={630 - 236} textAnchor="middle" fill={GT.thermalBlue} fontFamily={fonts.dinBold} fontSize={20}>顶升 111.5</text>
          <text x={713} y={662} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={21}>替量 153</text>

          <rect x={815} y={630 - 83} width={96} height={83} rx={6} fill={GT.thermalBlue} fillOpacity={0.28} stroke={GT.thermalBlue} strokeWidth={2.4} />
          <text x={863} y={630 - 96} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.dinBold} fontSize={20}>卖调量 19</text>
          <text x={863} y={662} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={21}>低谷 41.5</text>
        </g>

        {/* 下半区：旧机制 vs 调节责任制三行清晰横向对比（y=745..1345，无厚重卡片！） */}
        <g opacity={step3}>
          <line x1={96} y1={748} x2={984} y2={748} stroke={GT.hairlineStrong} strokeWidth={1.8} />
          <text x={96} y={796} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={29}>
            结算对比（相对爬坡正常场景）
          </text>
          <text x={984} y={796} textAnchor="end" fill={GT.emerald} fontFamily={fonts.cnSub} fontSize={23}>
            虚框：旧现货 ｜ 实柱：调节责任制
          </text>

          {/* Row 1: 2号机利润 +20 -> -2.3 */}
          <text x={96} y={880} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={28}>2 号机利润</text>
          <text x={96} y={914} fill={GT.ink3} fontFamily={fonts.cnReg} fontSize={21}>爬坡变慢自付调量费</text>
          <rect x={390} y={856} width={150} height={36} rx={6} fill="none" stroke={GT.coral} strokeWidth={2} strokeDasharray="6 4" />
          <text x={556} y={883} fill={GT.coral} fontFamily={fonts.dinBold} fontSize={25}>旧 +20</text>
          <rect x={365} y={898} width={25} height={36} rx={6} fill={GT.coral} />
          <text x={408} y={926} fill={GT.coral} fontFamily={fonts.dinBlack} fontSize={28}>新 −2.3（微亏）</text>

          <line x1={96} y1={966} x2={984} y2={966} stroke={GT.hairline} strokeWidth={1.2} />

          {/* Row 2: 1号机利润 +60 -> +36.8 正当增收 */}
          <text x={96} y={1026} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={28}>1 号机利润</text>
          <text x={96} y={1060} fill={GT.ink3} fontFamily={fonts.cnReg} fontSize={21}>靠多发电与调节正当增收</text>
          <rect x={390} y={1000} width={350} height={34} rx={6} fill="none" stroke={GT.ink3} strokeWidth={1.8} strokeDasharray="6 4" />
          <text x={755} y={1026} fill={GT.ink3} fontFamily={fonts.dinBold} fontSize={23}>旧 +60</text>
          <rect x={390} y={1042} width={220 * step3} height={36} rx={6} fill={GT.thermalBlue} />
          <text x={626} y={1070} fill={GT.thermalBlue} fontFamily={fonts.dinBlack} fontSize={28}>新 +36.8</text>

          <line x1={96} y1={1112} x2={984} y2={1112} stroke={GT.hairline} strokeWidth={1.2} />

          {/* Row 3: 用户多付电费 100 -> 56（大号聚焦数字！） */}
          <text x={96} y={1182} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={32}>用户多付电费</text>
          <text x={96} y={1218} fill={GT.emerald} fontFamily={fonts.cnSub} fontSize={23}>不再为单台机组变慢兜底</text>
          <rect x={390} y={1156} width={470} height={36} rx={6} fill="none" stroke={GT.coral} strokeWidth={2} strokeDasharray="6 4" />
          <text x={874} y={1183} fill={GT.coral} fontFamily={fonts.dinBold} fontSize={25}>旧 +100</text>
          <rect x={390} y={1202} width={lerp(470, 263, INOUT(invLerp(24.8, 27.2, t)))} height={46} rx={8} fill={GT.emerald} />
          <text x={672} y={1236} fill={GT.emerald} fontFamily={fonts.dinBlack} fontSize={44} style={STEADY_NUM_STYLE}>
            +{userNum}
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 2 (29.491 .. 60.945s): #19 未补帧平滑光伏实景 + 真实华东双峰与光伏单峰面积守恒调量叠合图！ */
const PvShapingV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_PV);
  const showRoutes = local >= T_PV_CMP - T_PV - 0.3;
  const routesIn = OUT(invLerp(T_PV_CMP - T_PV, T_PV_CMP - T_PV + 1.4, local));
  const shapeP = INOUT(invLerp(9.5, 15.8, local)); // 把单峰光伏通过调量整形成真实华东双峰标准曲线！

  // 光伏单峰面积与缩放后的华东标准双峰面积严格一致（保证调量净面积 = 0！）
  const targetStd = (u: number) => huadongTotalLoad(u) * 0.44;
  const pvOnly = (u: number) => huadongPvCurve(u) * 1.16;
  const shapedLive = (u: number) => lerp(pvOnly(u), targetStd(u), shapeP);

  const X0 = 108;
  const X1 = 972;
  const YBOT = 1235;
  const CH = 470;

  return (
    <div style={FULL}>
      {/* 上半区：原生未补帧高清光伏实景（绝不跑 RIFE，杜绝任何电池板边缘抖动！） */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: W, height: 640, overflow: 'hidden' }}>
        <FluidPlate
          asset={media.h3PvCleanNativeV10 ?? media.s01aNoon}
          localT={local}
          shotDur={T_ROLES - T_PV}
          clipDur={5.9}
          trimIn={0.25}
          trimOut={0.25}
          mode="pingpong"
          zoomFrom={1.0}
          zoomTo={1.05}
          brightness={1.04}
        />
        <div
          style={{
            ...FULL,
            background:
              'linear-gradient(180deg, rgba(244,251,247,0.75) 0%, rgba(244,251,247,0.0) 32%), ' +
              'linear-gradient(0deg, #F2F9F5 0%, rgba(242,249,245,0.85) 20%, rgba(242,249,245,0.0) 48%)',
          }}
        />
      </div>

      {/* 下半区：清亮薄荷画布承载真实光伏曲线 + 调量差额叠合 / 自由比选三路线 */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 600,
          width: W,
          height: H - 600,
          background: `linear-gradient(180deg, #F2F9F5 0%, ${GT.bgBot} 100%)`,
        }}
      />

      <TopActTag label="光伏接入 · 真实调量与路径比选" theme="light" fonts={fonts} />

      <svg style={{ ...SVG_FULL, zIndex: 20 }} viewBox={`0 0 ${W} ${H}`}>
        {/* 曲线图阶段（0..20s 充分展示光伏单峰 -> 真实差额 -> 叠合成电力互替品标准曲线！） */}
        <g opacity={1 - routesIn * 0.96}>
          <text x={CX} y={672} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={36}>
            真实光伏单峰 + 购买调量 = 完整电力互替品
          </text>
          {/* 清晰图例横条（在曲线上方，零重叠！） */}
          <g transform="translate(0 715)">
            <circle cx={195} cy={0} r={7} fill={GT.amber} />
            <text x={212} y={8} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={23}>原始光伏单峰</text>
            <circle cx={465} cy={0} r={7} fill={GT.emerald} />
            <text x={482} y={8} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={23}>电力互替品替量</text>
            <circle cx={755} cy={0} r={7} fill={GT.thermalBlue} />
            <text x={772} y={8} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={23}>所购调量</text>
          </g>

          <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
          {[0, 6, 12, 18, 24].map((hr) => (
            <text key={hr} x={lerp(X0, X1, hr / 24)} y={YBOT + 38} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.dinMed} fontSize={22} style={STEADY_NUM_STYLE}>
              {String(hr).padStart(2, '0')}:00
            </text>
          ))}

          {/* 午间光伏高出标准线部分（暖琥珀半透明，需挪出 -R）与傍晚/早晚光伏归零缺口（科技蓝半透明，需购入 +R） */}
          <path d={diffAreaPath(shapedLive, targetStd, 'pos', X0, X1, YBOT, CH)} fill={GT.amber} fillOpacity={0.24 * (1 - shapeP * 0.6)} />
          <path d={diffAreaPath(shapedLive, targetStd, 'neg', X0, X1, YBOT, CH)} fill={GT.thermalBlue} fillOpacity={0.22 * (1 - shapeP * 0.6)} />

          {/* 原始光伏虚线参照 */}
          <path d={sampleCurvePath(pvOnly, X0, X1, YBOT, CH, 1)} fill="none" stroke={GT.amber} strokeWidth={2.5} strokeDasharray="7 6" strokeOpacity={0.65} />
          {/* 目标电力互替品标准双峰曲线（翡翠绿） */}
          <path d={sampleCurvePath(targetStd, X0, X1, YBOT, CH, 1)} fill="none" stroke={GT.emerald} strokeWidth={5.5} strokeLinecap="round" />
          {/* 动态叠合结果曲线 */}
          <path d={sampleCurvePath(shapedLive, X0, X1, YBOT, CH, 1)} fill="none" stroke={shapeP > 0.85 ? GT.emeraldBright : GT.amber} strokeWidth={4.5} />

          {/* 干净指示标注（位于曲线外侧，绝不压线） */}
          <text x={lerp(X0, X1, 0.52)} y={YBOT - 385} textAnchor="middle" fill={GT.amber} fontFamily={fonts.cnHeavy} fontSize={25}>
            午间过剩 −R ↓
          </text>
          <text x={lerp(X0, X1, 0.80)} y={YBOT - 255} textAnchor="middle" fill={GT.thermalBlue} fontFamily={fonts.cnHeavy} fontSize={25}>
            ↑ 傍晚购入 +R 补齐
          </text>
        </g>

        {/* 三条低成本比选路径（49.5s 淡入，无厚重圆角卡片，开放三列直比） */}
        {showRoutes && (
          <g opacity={routesIn} transform={`translate(0 ${lerp(24, 0, routesIn).toFixed(1)})`}>
            <text x={CX} y={688} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={40}>
              责任明确后 · 哪条便宜走哪条
            </text>
            <line x1={92} y1={735} x2={988} y2={735} stroke={GT.hairlineStrong} strokeWidth={1.6} />

            {[
              { kind: 'storage' as const, title: '自配储能', desc: '午存晚放自己补齐', color: GT.emerald, x: 224 },
              { kind: 'vpp' as const, title: '购买调量', desc: '在市场比价买服务', color: GT.thermalBlue, x: 540 },
              { kind: 'thermal' as const, title: '电源打捆', desc: '与火电水电互补组合', color: GT.factoryPurple, x: 856 },
            ].map((r, i) => {
              const k = OUT(invLerp(i * 0.22, 0.45 + i * 0.22, routesIn));
              return (
                <g key={r.title} opacity={k}>
                  <circle cx={r.x} cy={865} r={66} fill="#FFFFFF" stroke={r.color} strokeWidth={3} />
                  <EntityIcon kind={r.kind} x={r.x} y={865} size={62} color={r.color} />
                  <text x={r.x} y={978} textAnchor="middle" fill={r.color} fontFamily={fonts.cnHeavy} fontSize={32}>
                    {r.title}
                  </text>
                  <text x={r.x} y={1020} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>
                    {r.desc}
                  </text>
                </g>
              );
            })}

            <line x1={92} y1={1095} x2={988} y2={1095} stroke={GT.hairline} strokeWidth={1.4} />
            <text x={CX} y={1175} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={34}>
              用市场竞争把系统消纳成本真正压下来
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

/* Shot 3 (60.945 .. 80.378s): #20 三类市场角色（彻底去 AI 圆角左色条卡片！右侧空白直接绘三类专属曲线！） */
const ThreeRolesCurvesV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_ROLES);

  const roles = [
    {
      num: '01',
      kind: 'home' as const,
      title: '普通用电主体',
      badge: '支付方',
      desc: '购买电力互替品 · 换来稳定供电',
      color: GT.factoryPurple,
      delay: 0.4,
      curveKind: 'load' as const,
    },
    {
      num: '02',
      kind: 'thermal' as const,
      title: '供电主体',
      badge: '交付替量',
      desc: '按标准形状交付 · 余力可售调量',
      color: GT.thermalBlue,
      delay: 6.2,
      curveKind: 'supply' as const,
    },
    {
      num: '03',
      kind: 'storage' as const,
      title: '调节主体',
      badge: '专产调量',
      desc: '净发电量为零 · 低充高放 / 移峰',
      color: GT.emerald,
      delay: 10.6,
      curveKind: 'reg' as const,
    },
  ];

  const regFn = (u: number) =>
    0.50 - 0.36 * Math.exp(-Math.pow((u - 0.48) / 0.10, 2)) + 0.36 * Math.exp(-Math.pow((u - 0.78) / 0.10, 2));

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.09)">
      <TopActTag label="边界清晰 · 三类市场角色" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 196, textAlign: 'center' }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 50, color: GT.ink }}>按贡献划分 · 各自曲线一目了然</div>
      </div>

      {/* 极简开放 3 行横线排版（绝无圆角矩形卡片与左侧粗色条！） */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {roles.map((r, idx) => {
          const yTop = 330 + idx * 335;
          const k = OUT(invLerp(r.delay, r.delay + 1.1, local));
          const drawP = OUT(invLerp(r.delay + 0.3, r.delay + 1.8, local));
          const cx0 = 560;
          const cx1 = 980;
          const yBot = yTop + 235;
          const ch = 170;

          return (
            <g key={r.title} opacity={k} transform={`translate(0 ${lerp(22, 0, k).toFixed(1)})`}>
              {/* 顶部 1.5px 极细编辑横线 */}
              <line x1={84} y1={yTop} x2={996} y2={yTop} stroke={GT.hairlineStrong} strokeWidth={1.5} />

              {/* 左侧信息列（x=84..520） */}
              <EntityIcon kind={r.kind} x={128} y={yTop + 88} size={64} color={r.color} />
              <text x={182} y={yTop + 76} fill={r.color} fontFamily={fonts.dinBlack} fontSize={22} style={STEADY_NUM_STYLE}>
                {r.num} · {r.badge}
              </text>
              <text x={182} y={yTop + 124} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={36}>
                {r.title}
              </text>
              <text x={88} y={yTop + 190} fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={23}>
                {r.desc}
              </text>

              {/* 右侧空白区直嵌专属矢量曲线（x=560..980，零框零遮挡！） */}
              <line x1={cx0} y1={r.curveKind === 'reg' ? yTop + 150 : yBot} x2={cx1} y2={r.curveKind === 'reg' ? yTop + 150 : yBot} stroke={GT.hairlineStrong} strokeWidth={1.5} strokeDasharray={r.curveKind === 'reg' ? '5 5' : undefined} />

              {r.curveKind === 'load' && (
                <>
                  <path d={`${sampleCurvePath(huadongTotalLoad, cx0, cx1, yBot, ch, drawP)} L${lerp(cx0, cx1, drawP).toFixed(1)},${yBot} L${cx0},${yBot} Z`} fill={r.color} fillOpacity={0.14} />
                  <path d={sampleCurvePath(huadongTotalLoad, cx0, cx1, yBot, ch, drawP)} fill="none" stroke={r.color} strokeWidth={4.5} strokeLinecap="round" />
                  <text x={cx1} y={yTop + 56} textAnchor="end" fill={r.color} fontFamily={fonts.cnSub} fontSize={20}>全网双峰用电需求曲线</text>
                </>
              )}

              {r.curveKind === 'supply' && (
                <>
                  <path d={sampleCurvePath((u) => huadongTotalLoad(u) * 0.72, cx0, cx1, yBot, ch, drawP)} fill="none" stroke={r.color} strokeWidth={4.5} strokeLinecap="round" />
                  <path d={sampleCurvePath((u) => huadongTotalLoad(u) * 0.94, cx0, cx1, yBot, ch, drawP)} fill="none" stroke={GT.emerald} strokeWidth={2.5} strokeDasharray="6 5" />
                  <text x={cx1} y={yTop + 56} textAnchor="end" fill={r.color} fontFamily={fonts.cnSub} fontSize={20}>替量曲线 + 富余调量空间</text>
                </>
              )}

              {r.curveKind === 'reg' && (
                <>
                  <path d={diffAreaPath(regFn, () => 0.50, 'pos', cx0, cx1, yBot, ch)} fill={GT.emerald} fillOpacity={0.22 * drawP} />
                  <path d={diffAreaPath(regFn, () => 0.50, 'neg', cx0, cx1, yBot, ch)} fill={GT.thermalBlue} fillOpacity={0.22 * drawP} />
                  <path d={sampleCurvePath(regFn, cx0, cx1, yBot, ch, drawP)} fill="none" stroke={r.color} strokeWidth={4.5} strokeLinecap="round" />
                  <text x={cx1} y={yTop + 56} textAnchor="end" fill={r.color} fontFamily={fonts.cnSub} fontSize={20}>充放对称 · 净电量 ∑ = 0</text>
                </>
              )}
            </g>
          );
        })}
      </svg>
    </CleanGreenStage>
  );
};

export const Act05SceneV10: React.FC<Act05SceneV10Props> = ({
  t,
  fonts,
  media,
  captions = V10_ACT5_CAPTIONS,
  captionT = t,
}) => {
  const fPv = smoothstep(invLerp(T_PV - XF, T_PV + 0.12, t));
  const fRoles = smoothstep(invLerp(T_ROLES - XF, T_ROLES + 0.12, t));

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_PV + 0.3 && <RecalcTwoUnitsV10 t={t} fonts={fonts} />}
      {t >= T_PV - XF && t < T_ROLES + 0.3 && (
        <div style={{ ...FULL, opacity: fPv }}><PvShapingV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_ROLES - XF && (
        <div style={{ ...FULL, opacity: fRoles }}><ThreeRolesCurvesV10 t={t} fonts={fonts} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme="light" fonts={fonts} />
    </div>
  );
};

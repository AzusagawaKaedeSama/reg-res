// Act 1 V10 — 清亮 3D 绿色科技风（0.000 .. 50.401s）
// 严格落实：
// #1 全程不停顿 FluidPlate 永动实景 + 单镜头连续绕拍 3D
// #2 零电价 + 实证负电价区间（山东/四川/浙江 -0.05 ~ -0.20 元/kWh）
// #3 #4 去掉“六点”和“反而”，用华东五省实测双峰总负荷曲线 - 光伏曲线 -> 净负荷曲线（下午 16:00–20:00 冲顶）
// #5 接入 Scene T1：平面 10天×24h 热力图 -> 沿 Z 轴丝滑长出 3D 柱状图 -> 单镜头侧转正面产品特写
// #6 配合两处重点停顿（34.002s 留 0.72s、46.503s 留 0.92s）做清晰呼吸视觉定格与主设问爆发！
import React from 'react';
import {
  CX,
  FontPack,
  GT,
  H,
  MediaPackV10,
  STEADY_NUM_STYLE,
  W,
  huadongNetLoad,
  huadongPvCurve,
  huadongTotalLoad,
  sampleCurvePath,
} from '../lib/tokens_v10';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V10_ACT1_CAPTIONS, V10_ACT1_S } from '../lib/timeline_full_v10';
import { CaptionStripV10, CleanGreenStage, FluidPlate, FULL, SVG_FULL, TopActTag } from '../components/V10Kit';

export interface Act01SceneV10Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV10;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V10_ACT1_S;
const T_S02 = S.s02.start; // 10.991 可一到傍晚
const T_CURVE = 14.65;     // 华东五省双峰总负荷 - 光伏 -> 净负荷曲线（16:00-20:00）
const T_T1 = 23.60;        // 净负荷快速攀升 + 富余吃紧来回切换 -> Scene T1 热力图长出 3D 柱状图
const T_S03 = S.s03.start; // 30.921 发电和用电每一秒严丝合缝 + 0.72s停顿 + 调度统筹
const T_S04 = S.s04.start; // 38.473 可如果跳出来反思 + 0.92s停顿 + 核心设问
const XF = 0.45;

/* Shot 1 (0 .. 10.991s): 正午风光大发 + 零电价与三省实证负电价标尺 */
const NoonPriceV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const dropP = INOUT(invLerp(2.4, 5.2, t));
  const negP = OUT(invLerp(5.5, 7.6, t));
  const priceVal = lerp(0.32, 0.0, dropP) - 0.12 * negP;
  const priceStr = priceVal >= -0.005 ? `${Math.abs(priceVal).toFixed(2)}` : `−${Math.abs(priceVal).toFixed(2)}`;
  const badgeIn = EDITORIAL(invLerp(0.15, 0.95, t));

  const provs = [
    { name: '四川', val: '−0.05', tag: '丰水低谷', delay: 5.75 },
    { name: '山东', val: '−0.10', tag: '午间常态', delay: 6.25 },
    { name: '浙江', val: '−0.20', tag: '低谷地板价', delay: 6.75 },
  ];

  return (
    <div style={FULL}>
      <FluidPlate
        asset={media.h3PvCleanNativeV10 ?? media.s01aNoon}
        localT={t}
        shotDur={T_S02}
        clipDur={5.9}
        trimIn={0.25}
        trimOut={0.25}
        mode="pingpong"
        zoomFrom={1.0}
        zoomTo={1.06}
        brightness={1.06}
      />
      <div style={{ ...FULL, background: GT.scrimTopLight }} />
      <div style={{ ...FULL, background: GT.scrimBotLight }} />

      <TopActTag label="午间现货 · 供大于求" theme="light" opacity={badgeIn} fonts={fonts} />

      {/* 顶部大字清亮玻璃数字标牌（无脏黑，无 AI 左侧竖条卡片） */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          width: 920,
          top: 192,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: badgeIn,
          transform: `translateY(${lerp(18, 0, badgeIn).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            padding: '24px 46px',
            borderRadius: 24,
            background: 'rgba(255,255,255,0.88)',
            border: `1.5px solid ${negP > 0.2 ? 'rgba(220,79,60,0.34)' : 'rgba(12,150,108,0.24)'}`,
            boxShadow: '0 18px 46px rgba(13, 38, 32, 0.12)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <span
              style={{
                fontFamily: fonts.dinBlack,
                fontSize: 118,
                lineHeight: 1.0,
                color: negP > 0.2 ? GT.coral : dropP > 0.85 ? GT.emerald : GT.ink,
                ...STEADY_NUM_STYLE,
              }}
            >
              {priceStr}
            </span>
            <span style={{ fontFamily: fonts.cnSub, fontSize: 28, color: GT.ink2 }}>元 / kWh</span>
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: fonts.cnSub,
              fontSize: 24,
              letterSpacing: '0.18em',
              color: negP > 0.2 ? GT.coral : GT.emerald,
            }}
          >
            {negP > 0.2 ? '零电价 → 局部省份负电价' : dropP > 0.7 ? '现货市场触及零电价' : '正午风光大发'}
          </div>
        </div>

        {/* 三省真实负电价横排极简标尺（5.6s 起逐个显现） */}
        <div
          style={{
            marginTop: 26,
            width: 820,
            display: 'flex',
            justifyContent: 'space-between',
            padding: '16px 32px',
            borderRadius: 18,
            background: 'rgba(255,255,255,0.86)',
            border: `1px solid ${GT.hairline}`,
            opacity: OUT(invLerp(5.55, 6.25, t)),
            transform: `translateY(${lerp(14, 0, OUT(invLerp(5.55, 6.25, t))).toFixed(1)}px)`,
          }}
        >
          {provs.map((p) => {
            const k = OUT(invLerp(p.delay, p.delay + 0.55, t));
            return (
              <div key={p.name} style={{ flex: 1, textAlign: 'center', opacity: k }}>
                <div style={{ fontFamily: fonts.cnHeavy, fontSize: 26, color: GT.ink }}>{p.name}</div>
                <div style={{ marginTop: 4, fontFamily: fonts.dinBlack, fontSize: 38, color: GT.coral, ...STEADY_NUM_STYLE }}>
                  {p.val}
                </div>
                <div style={{ marginTop: 2, fontFamily: fonts.cnReg, fontSize: 19, color: GT.ink3 }}>{p.tag}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* Shot 2a (10.991 .. 14.65s): 傍晚华灯渐起（去掉“六点”！） */
const DuskRiseV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_S02);
  const inP = EDITORIAL(invLerp(0.08, 0.75, local));

  return (
    <div style={FULL}>
      <FluidPlate
        asset={media.h3HomeDusk ?? media.s01bDusk}
        localT={local}
        shotDur={T_CURVE - T_S02}
        clipDur={5.9}
        trimIn={0.3}
        trimOut={0.3}
        zoomFrom={1.01}
        zoomTo={1.065}
        brightness={1.08}
      />
      <div style={{ ...FULL, background: GT.scrimDarkSubtle }} />
      <TopActTag label="傍晚时刻 · 光伏滑落" theme="dark" opacity={inP} fonts={fonts} />

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 220,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          opacity: inP,
          transform: `translateY(${lerp(18, 0, inP).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: fonts.cnHeavy,
            fontSize: 72,
            color: '#F7FCF9',
            letterSpacing: '0.16em',
            paddingLeft: '0.16em',
            textShadow: '0 6px 26px rgba(0,0,0,0.45)',
          }}
        >
          傍晚降临
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: fonts.dinBold,
            fontSize: 34,
            color: '#FFD08A',
            letterSpacing: '0.14em',
            textShadow: '0 4px 16px rgba(0,0,0,0.5)',
            ...STEADY_NUM_STYLE,
          }}
        >
          16:00 — 20:00 · 用电高峰窗口
        </div>
      </div>
    </div>
  );
};

/* Shot 2b (14.65 .. 23.60s): 华东五省真实总负荷 - 光伏出力 -> 净负荷曲线（#3 #4 核心科普可视化！） */
const NetLoadCurveV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_CURVE);
  const totalDraw = OUT(invLerp(0.15, 1.85, local));
  const pvDraw = OUT(invLerp(1.65, 3.30, local));
  const netDraw = OUT(invLerp(3.95, 5.95, local));
  const peakHighlight = OUT(invLerp(5.4, 6.6, local));

  const X0 = 110;
  const X1 = 970;
  const YBOT = 1185;
  const CH = 590;

  // 16:00–20:00 傍晚高峰区间 X 坐标
  const eveX0 = lerp(X0, X1, 16 / 24);
  const eveX1 = lerp(X0, X1, 20 / 24);
  const peakU = 18.4 / 24;
  const peakX = lerp(X0, X1, peakU);
  const peakY = YBOT - huadongNetLoad(peakU) * CH;

  const totalPath = sampleCurvePath(huadongTotalLoad, X0, X1, YBOT, CH, totalDraw);
  const pvPath = sampleCurvePath(huadongPvCurve, X0, X1, YBOT, CH, pvDraw);
  const netPath = sampleCurvePath(huadongNetLoad, X0, X1, YBOT, CH, netDraw);

  return (
    <CleanGreenStage radialTint="rgba(14, 159, 116, 0.08)">
      <TopActTag label="华东典型日曲线 · 净负荷解析" theme="light" fonts={fonts} />

      {/* 顶部清晰等式条：总用电负荷 − 风光出力 = 净负荷曲线 */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          width: 936,
          top: 205,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 18,
          opacity: OUT(invLerp(0.1, 0.8, local)),
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ width: 28, height: 4, borderRadius: 2, background: GT.thermalBlue }} />
          <span style={{ fontFamily: fonts.cnHeavy, fontSize: 28, color: GT.thermalBlue }}>总用电负荷</span>
        </div>
        <span style={{ fontFamily: fonts.dinBlack, fontSize: 32, color: GT.ink3 }}>−</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: pvDraw > 0.05 ? 1 : 0.3 }}>
          <span style={{ width: 28, height: 4, borderRadius: 2, background: GT.amber }} />
          <span style={{ fontFamily: fonts.cnHeavy, fontSize: 28, color: GT.amber }}>光伏出力</span>
        </div>
        <span style={{ fontFamily: fonts.dinBlack, fontSize: 32, color: GT.ink3 }}>=</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, opacity: netDraw > 0.05 ? 1 : 0.3 }}>
          <span style={{ width: 28, height: 5, borderRadius: 2, background: GT.coral }} />
          <span style={{ fontFamily: fonts.cnHeavy, fontSize: 30, color: GT.coral }}>净负荷曲线</span>
        </div>
      </div>

      {/* 极简副注：参照沪苏浙皖闽四季统调曲线形态 */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 264,
          textAlign: 'center',
          fontFamily: fonts.cnReg,
          fontSize: 22,
          color: GT.ink3,
          letterSpacing: '0.06em',
        }}
      >
        参照华东五省市（沪·苏·浙·皖·闽）真实双峰统调曲线形态
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 16:00–20:00 傍晚高峰浅珊瑚高亮带 */}
        <rect
          x={eveX0}
          y={450}
          width={eveX1 - eveX0}
          height={YBOT - 450}
          fill="rgba(220, 79, 60, 0.09)"
          opacity={OUT(invLerp(0.5, 1.5, local))}
        />
        <text
          x={(eveX0 + eveX1) * 0.5}
          y={484}
          textAnchor="middle"
          fill={GT.coral}
          fontFamily={fonts.cnSub}
          fontSize={23}
          opacity={OUT(invLerp(0.8, 1.6, local))}
        >
          傍晚 16:00–20:00
        </text>

        {/* 11:00–14:30 午间浅翡翠宽裕带 */}
        <rect
          x={lerp(X0, X1, 11 / 24)}
          y={450}
          width={lerp(X0, X1, 14.5 / 24) - lerp(X0, X1, 11 / 24)}
          height={YBOT - 450}
          fill="rgba(12, 150, 108, 0.07)"
          opacity={pvDraw}
        />
        <text
          x={lerp(X0, X1, 12.75 / 24)}
          y={484}
          textAnchor="middle"
          fill={GT.emerald}
          fontFamily={fonts.cnSub}
          fontSize={22}
          opacity={pvDraw}
        >
          午间宽裕谷
        </text>

        {/* 清晰坐标网格与时间刻度 */}
        {[0.25, 0.5, 0.75].map((u) => (
          <line key={u} x1={X0} y1={YBOT - u * CH} x2={X1} y2={YBOT - u * CH} stroke={GT.hairline} strokeWidth={1.2} strokeDasharray="6 8" />
        ))}
        <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
        {[0, 4, 8, 12, 16, 20, 24].map((hr) => {
          const x = lerp(X0, X1, hr / 24);
          return (
            <g key={hr}>
              <line x1={x} y1={YBOT} x2={x} y2={YBOT + 12} stroke={GT.hairlineStrong} strokeWidth={2} />
              <text x={x} y={YBOT + 44} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.dinMed} fontSize={24} style={STEADY_NUM_STYLE}>
                {String(hr).padStart(2, '0')}:00
              </text>
            </g>
          );
        })}

        {/* 曲线 1：华东总用电负荷（双峰：上午10点 + 傍晚16-20点） */}
        <path
          d={totalPath}
          fill="none"
          stroke={GT.thermalBlue}
          strokeWidth={netDraw > 0.2 ? 3.5 : 5}
          strokeOpacity={netDraw > 0.2 ? 0.55 : 0.95}
          strokeDasharray={netDraw > 0.2 ? '10 6' : undefined}
          strokeLinecap="round"
        />

        {/* 曲线 2：午间光伏出力 */}
        {pvDraw > 0.01 && (
          <path
            d={pvPath}
            fill="none"
            stroke={GT.amber}
            strokeWidth={netDraw > 0.2 ? 3.5 : 5}
            strokeOpacity={netDraw > 0.2 ? 0.55 : 0.95}
            strokeLinecap="round"
          />
        )}

        {/* 曲线 3：常规电源兜底的净负荷曲线（主角！粗珊瑚红，午间砸出深谷，傍晚急速冲顶！） */}
        {netDraw > 0.01 && (
          <path
            d={netPath}
            fill="none"
            stroke={GT.coral}
            strokeWidth={7.5}
            strokeLinecap="round"
          />
        )}

        {/* 傍晚净负荷最高点强聚焦标尺 */}
        <g opacity={peakHighlight}>
          <line x1={peakX} y1={peakY + 14} x2={peakX} y2={YBOT} stroke={GT.coral} strokeWidth={2} strokeDasharray="5 5" />
          <circle cx={peakX} cy={peakY} r={11} fill="#FFFFFF" stroke={GT.coral} strokeWidth={5} />
          <circle cx={peakX} cy={peakY} r={22 + Math.sin(local * 5) * 3} fill="none" stroke={GT.coral} strokeWidth={2} strokeOpacity={0.45} />
          <text x={peakX - 18} y={peakY - 26} textAnchor="end" fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize={30}>
            净负荷全天顶峰
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 2c (23.60 .. 30.921s): Scene T1 平面热力图长出 3D 净负荷柱状图（单镜头连续绕拍！） */
const HeatmapBar3DV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_T1);
  const dur = T_S03 - T_T1;
  const tagIn = OUT(invLerp(0.15, 0.75, local));

  return (
    <div style={{ ...FULL, background: '#EFF7F3' }}>
      <FluidPlate
        asset={media.sceneT1HeatmapV5}
        localT={local}
        shotDur={dur}
        clipDur={7.98}
        trimIn={0.0}
        trimOut={0.0}
        mode="stretch"
        zoomFrom={1.0}
        zoomTo={1.03}
        brightness={1.01}
        saturate={1.03}
      />
      <TopActTag label="多日 × 24h 净负荷热力立体演化" theme="light" opacity={tagIn} fonts={fonts} />

      {/* 顶部极简双色图例（绝不压 3D 模型） */}
      <div
        style={{
          position: 'absolute',
          left: 120,
          width: 840,
          top: 194,
          display: 'flex',
          justifyContent: 'center',
          gap: 56,
          opacity: tagIn,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 18, height: 18, borderRadius: 4, background: GT.emerald }} />
          <span style={{ fontFamily: fonts.cnHeavy, fontSize: 27, color: GT.ink }}>午间宽裕 · 深绿洼地</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 18, height: 18, borderRadius: 4, background: GT.coral }} />
          <span style={{ fontFamily: fonts.cnHeavy, fontSize: 27, color: GT.ink }}>傍晚吃紧 · 珊瑚高脊</span>
        </div>
      </div>
    </div>
  );
};

/* Shot 3 (30.921 .. 38.473s): 50.00Hz 实时平衡仪 + 0.72s 重点呼吸停顿 + 调度统筹 */
const DispatchBalanceV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_S03);
  const dur = T_S04 - T_S03;
  const hudIn = EDITORIAL(invLerp(0.12, 0.85, local));
  const beamReveal = OUT(invLerp(0.2, 1.1, local));
  // 34.002s 是停顿起始点（local ≈ 3.08s）：指针在停顿瞬间精准锁定 50.00 Hz 水平，随后亮起「调度统筹计算」
  const lockP = smoothstep(invLerp(2.4, 3.25, local));
  const tiltDeg = Math.sin(local * 3.1) * lerp(2.8, 0.08, lockP);
  const freqVal = 50.0 + tiltDeg * 0.015;
  const afterPause = OUT(invLerp(3.65, 4.35, local));

  const BEAM_Y = 665;
  const LX = 188;
  const RX = 892;

  return (
    <div style={FULL}>
      <FluidPlate
        asset={media.h3DispatchClean ?? media.s02Dispatch}
        localT={local}
        shotDur={dur}
        clipDur={5.9}
        trimIn={0.35}
        trimOut={0.35}
        mode="pingpong"
        zoomFrom={1.0}
        zoomTo={1.055}
        brightness={1.14}
        saturate={1.08}
      />
      <div
        style={{
          ...FULL,
          background:
            'radial-gradient(ellipse at 50% 40%, rgba(9,32,26,0.34) 0%, rgba(9,26,22,0.68) 100%)',
        }}
      />

      <TopActTag label="瞬时发用电平衡" theme="dark" opacity={hudIn} fonts={fonts} />

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <line x1={120} y1={BEAM_Y} x2={960} y2={BEAM_Y} stroke="rgba(255,255,255,0.24)" strokeWidth={1.5} strokeDasharray="6 10" opacity={hudIn} />
        <g opacity={hudIn} transform={`rotate(${tiltDeg.toFixed(3)} ${CX} ${BEAM_Y})`}>
          <line
            x1={lerp(CX, LX, beamReveal)}
            y1={BEAM_Y}
            x2={lerp(CX, RX, beamReveal)}
            y2={BEAM_Y}
            stroke="#ECFBF5"
            strokeWidth={3.5}
            strokeLinecap="round"
          />
          <g opacity={beamReveal}>
            <circle cx={LX} cy={BEAM_Y} r={15} fill="#5BE8BA" />
            <circle cx={LX} cy={BEAM_Y} r={30} fill="none" stroke="#5BE8BA" strokeWidth={1.6} opacity={0.5} />
            <text x={LX} y={BEAM_Y - 52} textAnchor="middle" fill="#D5FBF0" fontFamily={fonts.cnHeavy} fontSize={34} letterSpacing={6}>
              发电
            </text>
          </g>
          <g opacity={beamReveal}>
            <circle cx={RX} cy={BEAM_Y} r={15} fill="#5CC4F0" />
            <circle cx={RX} cy={BEAM_Y} r={30} fill="none" stroke="#5CC4F0" strokeWidth={1.6} opacity={0.5} />
            <text x={RX} y={BEAM_Y - 52} textAnchor="middle" fill="#D4F0FC" fontFamily={fonts.cnHeavy} fontSize={34} letterSpacing={6}>
              用电
            </text>
          </g>
        </g>

        <g opacity={hudIn}>
          <circle cx={CX} cy={BEAM_Y} r={122} fill="rgba(10, 32, 26, 0.84)" stroke="#5BE8BA" strokeWidth={2.5} />
          <circle cx={CX} cy={BEAM_Y} r={142} fill="none" stroke="#5BE8BA" strokeWidth={1.2} strokeOpacity={0.32} />
          <text x={CX} y={BEAM_Y + 8} textAnchor="middle" fill="#FFFFFF" fontFamily={fonts.dinBlack} fontSize={54} style={STEADY_NUM_STYLE}>
            {freqVal.toFixed(2)}
          </text>
          <text x={CX} y={BEAM_Y + 48} textAnchor="middle" fill="#5BE8BA" fontFamily={fonts.dinMed} fontSize={23} letterSpacing={4}>
            Hz · 严丝合缝
          </text>
        </g>

        {/* 0.72s 停顿后点亮「默认交给调度统筹计算」 */}
        <g opacity={afterPause} transform={`translate(0 ${lerp(16, 0, afterPause).toFixed(1)})`}>
          <text x={CX} y={960} textAnchor="middle" fill="#ECFBF5" fontFamily={fonts.cnHeavy} fontSize={36} letterSpacing={8}>
            传统默认：调度中心统筹计算
          </text>
        </g>
      </svg>
    </div>
  );
};

/* Shot 4 (38.473 .. 50.401s): 清亮绿科核心设问 —— 单核重担 -> 多节点共解（配合 0.92s 悬念留白！） */
const NODES_12 = Array.from({ length: 12 }, (_, i) => {
  const rad = ((i * 360) / 12 - 90) * (Math.PI / 180);
  const cols = [GT.emerald, GT.thermalBlue, GT.factoryPurple];
  return { x: CX + Math.cos(rad) * 255, y: 635 + Math.sin(rad) * 255, color: cols[i % 3] };
});

const OpenQuestionV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_S04);
  const hubIn = EDITORIAL(invLerp(0.15, 0.95, local));
  // 47.423s（local ≈ 8.95s）砸出终极设问，在 0.92s 停顿期间 12 节点依次点亮扩散！
  const spreadP = OUT(invLerp(7.85, 9.25, local));
  const thesisIn = EDITORIAL(invLerp(8.85, 9.75, local));
  const orbitDeg = local * 6.0;

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.12)">
      <TopActTag label="范式反思" theme="light" opacity={hubIn} fonts={fonts} />

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <g transform={`rotate(${orbitDeg.toFixed(2)} ${CX} 635)`}>
          <circle cx={CX} cy={635} r={255} fill="none" stroke={GT.emerald} strokeWidth={1.6} strokeDasharray="6 10" strokeOpacity={0.35 * spreadP} />
        </g>
        {NODES_12.map((nd, i) => {
          const p = OUT(invLerp(i * 0.04, 0.55 + i * 0.04, spreadP));
          const nx = lerp(CX, nd.x, p);
          const ny = lerp(635, nd.y, p);
          return (
            <g key={i} opacity={p}>
              <line x1={CX} y1={635} x2={nx} y2={ny} stroke={nd.color} strokeWidth={2.0} strokeOpacity={0.45} />
              <circle cx={nx} cy={ny} r={14} fill="#FFFFFF" stroke={nd.color} strokeWidth={4} />
            </g>
          );
        })}

        {/* 中央调度枢纽（轻盈退居协同节点） */}
        <g opacity={hubIn}>
          <circle cx={CX} cy={635} r={lerp(96, 74, spreadP)} fill="#FFFFFF" stroke={GT.emerald} strokeWidth={4} />
          <text x={CX} y={646} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={34}>
            调度
          </text>
        </g>
      </svg>

      {/* 终极主设问（y=1010..1240，距字幕 y=1472 留足 230px！） */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          width: 920,
          top: 1018,
          textAlign: 'center',
          opacity: thesisIn,
          transform: `translateY(${lerp(24, 0, thesisIn).toFixed(1)}px)`,
        }}
      >
        <div style={{ fontFamily: fonts.cnSub, fontSize: 34, color: GT.ink2, letterSpacing: '0.12em' }}>
          电力平衡这道题
        </div>
        <div style={{ marginTop: 14, fontFamily: fonts.cnHeavy, fontSize: 58, color: GT.emerald, letterSpacing: '0.06em' }}>
          能不能让更多人一起来解？
        </div>
      </div>
    </CleanGreenStage>
  );
};

export const Act01SceneV10: React.FC<Act01SceneV10Props> = ({
  t,
  fonts,
  media,
  captions = V10_ACT1_CAPTIONS,
  captionT = t,
}) => {
  const f12 = smoothstep(invLerp(T_S02 - XF, T_S02 + 0.12, t));
  const f2b = smoothstep(invLerp(T_CURVE - XF, T_CURVE + 0.12, t));
  const fT1 = smoothstep(invLerp(T_T1 - XF, T_T1 + 0.12, t));
  const f3 = smoothstep(invLerp(T_S03 - XF, T_S03 + 0.12, t));
  const f4 = smoothstep(invLerp(T_S04 - XF, T_S04 + 0.12, t));

  const capTheme = t >= T_S02 && t < T_CURVE ? 'dark' : t >= T_S03 && t < T_S04 ? 'dark' : 'light';

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_S02 + 0.3 && <NoonPriceV10 t={t} fonts={fonts} media={media} />}
      {t >= T_S02 - XF && t < T_CURVE + 0.3 && (
        <div style={{ ...FULL, opacity: f12 }}><DuskRiseV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_CURVE - XF && t < T_T1 + 0.3 && (
        <div style={{ ...FULL, opacity: f2b }}><NetLoadCurveV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_T1 - XF && t < T_S03 + 0.3 && (
        <div style={{ ...FULL, opacity: fT1 }}><HeatmapBar3DV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_S03 - XF && t < T_S04 + 0.3 && (
        <div style={{ ...FULL, opacity: f3 }}><DispatchBalanceV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_S04 - XF && (
        <div style={{ ...FULL, opacity: f4 }}><OpenQuestionV10 t={t} fonts={fonts} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme={capTheme} fonts={fonts} />
    </div>
  );
};

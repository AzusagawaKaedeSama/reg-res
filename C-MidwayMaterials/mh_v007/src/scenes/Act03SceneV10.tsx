// Act 3 V10 — 两台发电机小例子（68.735s，清亮 3D 绿色科技风）
// 严格落实用户 #13：
// 1. “小算例”已改为“小例子”；
// 2. 接入全新 Blender v005 真卧式汽轮发电机组×2 + 白色双回路输电母线 + 3D 用户建筑群（sceneATurbineV5），单镜头连续平滑运镜、绝不切镜！
// 3. 顶部空白区常驻极简清晰的「1号机 + 2号机 → 用户」两机供电线路示意图（带优雅入场与实时出力数字更新：100/50 -> 110/40 & 90/60）；
// 4. 在调节变慢讲清后（t ≈ 28s 起），3D 实物镜头蒙版平滑缩小并退居画幅上半部，下半部洁净分析纸面无缝展开「边际成本排序柱状图」一步步算清：
//    实际发电成本 +20 ｜ 高峰边际价 +1 × 200 = +200 ｜ 低谷边际价 -1 × 100 = -100 ｜ 用户净多付 +100（其中 80 进电厂：1号机 +60，2号机 +20）！
import React from 'react';
import { CX, FontPack, GT, H, MediaPackV10, STEADY_NUM_STYLE, W } from '../lib/tokens_v10';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V10_ACT3_CAPTIONS, V10_ACT3_S } from '../lib/timeline_full_v10';
import { CaptionStripV10, CleanGreenStage, FluidPlate, FULL, SVG_FULL, TopActTag } from '../components/V10Kit';

export interface Act03SceneV10Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV10;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V10_ACT3_S;
const T_RAMP = S.s02.start;   // 15.037 2号机爬坡 80 -> 30
const T_COST20 = S.s03.start; // 28.253 实际发电成本只多花 20 -> 实物缩小退居上半区，纸面排序图展开！
const T_PRICE = S.s04.start;  // 33.209 高峰涨1块多付200，低谷跌1块省100
const T_SPLIT = S.s05.start;  // 49.975 净多付100，80进电厂（1号+60，2号+20）
const T_END = S.s06.start;    // 59.421 调节缺口摊给全体用户

export const Act03SceneV10: React.FC<Act03SceneV10Props> = ({
  t,
  fonts,
  media,
  captions = V10_ACT3_CAPTIONS,
  captionT = t,
}) => {
  const dur = 68.735;
  // 实物画面退居上方窗口的平滑蒙版收缩进度（28.0..30.5s，零切镜！）
  const shrinkP = INOUT(invLerp(T_COST20 - 0.3, T_COST20 + 2.1, t));
  const diagIn = OUT(invLerp(1.6, 3.2, t));
  const shiftP = INOUT(invLerp(T_RAMP + 3.5, T_RAMP + 9.2, t)); // 出力从 (100,50)/(100,50) 平滑变到 (110,40)/(90,60)

  const u1Peak = Math.round(lerp(100, 110, shiftP));
  const u1Val = Math.round(lerp(50, 40, shiftP));
  const u2Peak = Math.round(lerp(100, 90, shiftP));
  const u2Val = Math.round(lerp(50, 60, shiftP));

  // 下半部纸面边际排序推导动画进度
  const paperIn = OUT(invLerp(T_COST20 + 0.6, T_COST20 + 2.0, t));
  const peakCalcP = OUT(invLerp(T_PRICE + 2.6, T_PRICE + 8.5, t));
  const valCalcP = OUT(invLerp(T_PRICE + 10.5, T_PRICE + 14.5, t));
  const ledgerP = OUT(invLerp(T_SPLIT + 0.3, T_SPLIT + 5.8, t));
  const conclP = OUT(invLerp(T_END + 0.4, T_END + 2.0, t));

  // 3D 视窗平滑收缩为上方洁净产品小窗（从全屏 1080×1920 -> 顶中 920×430 精致窗口，y=176..606）
  const winX = lerp(0, 80, shrinkP);
  const winY = lerp(0, 176, shrinkP);
  const winW = lerp(W, 920, shrinkP);
  const winH = lerp(H, 430, shrinkP);
  const winR = lerp(0, 22, shrinkP);

  // 纸面排序柱状图坐标系（y=645..1375，距字幕 y=1472 留足 97px！）
  const CX0 = 112;
  const CX1 = 968;

  return (
    <CleanGreenStage radialTint="rgba(14, 119, 174, 0.07)">
      <TopActTag label="两台发电机的小例子" theme="light" fonts={fonts} />

      {/* 3D 真汽轮发电机实物舞台（全程连续运镜 + 平滑蒙版缩小成分析示意窗！） */}
      <div
        style={{
          position: 'absolute',
          left: winX,
          top: winY,
          width: winW,
          height: winH,
          borderRadius: winR,
          overflow: 'hidden',
          border: shrinkP > 0.05 ? `1.5px solid rgba(14,42,34,${(0.18 * shrinkP).toFixed(2)})` : 'none',
          boxShadow: shrinkP > 0.05 ? `0 18px 42px rgba(13,38,32,${(0.10 * shrinkP).toFixed(2)})` : 'none',
          zIndex: 12,
        }}
      >
        <FluidPlate
          asset={media.sceneATurbineV5}
          localT={t}
          shotDur={dur}
          clipDur={7.98}
          trimIn={0.0}
          trimOut={0.0}
          mode="stretch"
          zoomFrom={1.0}
          zoomTo={1.04}
          brightness={1.03}
          saturate={1.06}
          objectPosition={`50% ${lerp(50, 62, shrinkP).toFixed(1)}%`}
        />
        {/* 全屏时柔和羽化底缘至浅薄荷底色（无缝过渡至字幕区并隐去边角裁切），缩入小窗时完全清透 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: 1 - shrinkP,
            background: 'linear-gradient(0deg, rgba(239,247,243,1.0) 0%, rgba(239,247,243,0.96) 22%, rgba(239,247,243,0.0) 34%)',
          }}
        />
      </div>

      {/* 常驻空白区的极简「两机组 → 用户」线路示意图（t=1.6s 优雅入场，随实物缩小彻底淡出至 0，零灰影残留！） */}
      <svg style={{ ...SVG_FULL, zIndex: 24 }} viewBox={`0 0 ${W} ${H}`}>
        <g
          opacity={diagIn * (1 - shrinkP)}
          transform={`translate(0 ${lerp(0, -40, shrinkP).toFixed(1)})`}
        >
          {/* 洁净浅白玻璃底托（不遮 3D 主体，位于上方空白区 y=185..425） */}
          <rect
            x={92}
            y={188}
            width={896}
            height={224}
            rx={18}
            fill="rgba(255, 255, 255, 0.88)"
            stroke={GT.hairline}
            strokeWidth={1.5}
          />
          {/* 洁净线路连线（左 1号机 & 右 2号机 -> 中央母线 -> 中下用户负荷） */}
          <path
            d="M 275 268 H 470 V 330 M 805 268 H 610 V 330"
            fill="none"
            stroke={GT.ink3}
            strokeWidth={2.6}
            strokeDasharray="6 6"
            strokeDashoffset={(-t * 28).toFixed(1)}
          />
          {/* 1号机节点（科技青蓝） */}
          <rect x={128} y={224} width={154} height={92} rx={12} fill={GT.thermalSoft} stroke={GT.thermalBlue} strokeWidth={2.4} />
          <text x={205} y={258} textAnchor="middle" fill={GT.thermalBlue} fontFamily={fonts.cnHeavy} fontSize={24}>1 号机</text>
          <text x={205} y={294} textAnchor="middle" fill={GT.ink} fontFamily={fonts.dinBold} fontSize={22} style={STEADY_NUM_STYLE}>
            峰{u1Peak} / 谷{u1Val}
          </text>

          {/* 2号机节点（暖琥珀，爬坡 80->30 高亮提示） */}
          <rect x={798} y={224} width={154} height={92} rx={12} fill={GT.amberSoft} stroke={shiftP > 0.1 ? GT.coral : GT.amber} strokeWidth={2.4} />
          <text x={875} y={258} textAnchor="middle" fill={shiftP > 0.1 ? GT.coral : GT.amber} fontFamily={fonts.cnHeavy} fontSize={24}>2 号机</text>
          <text x={875} y={294} textAnchor="middle" fill={GT.ink} fontFamily={fonts.dinBold} fontSize={22} style={STEADY_NUM_STYLE}>
            峰{u2Peak} / 谷{u2Val}
          </text>

          {/* 2号机爬坡降速标 */}
          <text
            x={875}
            y={352}
            textAnchor="middle"
            fill={GT.coral}
            fontFamily={fonts.dinBlack}
            fontSize={22}
            opacity={OUT(invLerp(T_RAMP + 0.6, T_RAMP + 1.8, t))}
            style={STEADY_NUM_STYLE}
          >
            爬坡 80 → 30
          </text>

          {/* 中央用户负荷 */}
          <rect x={442} y={310} width={196} height={78} rx={12} fill={GT.emeraldSoft} stroke={GT.emerald} strokeWidth={2.4} />
          <text x={540} y={343} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={23}>用户用电需求</text>
          <text x={540} y={374} textAnchor="middle" fill={GT.ink} fontFamily={fonts.dinBold} fontSize={22} style={STEADY_NUM_STYLE}>
            峰 200 · 谷 100
          </text>
        </g>

        {/* 实物上方精简状态角标（缩小后显示） */}
        <g opacity={shrinkP}>
          <rect x={100} y={196} width={220} height={40} rx={20} fill="rgba(255,255,255,0.92)" stroke={GT.thermalBlue} strokeWidth={1.5} />
          <text x={210} y={223} textAnchor="middle" fill={GT.thermalBlue} fontFamily={fonts.dinBold} fontSize={20} style={STEADY_NUM_STYLE}>
            1# 顶升 110 / 40
          </text>
          <rect x={760} y={196} width={220} height={40} rx={20} fill="rgba(255,255,255,0.92)" stroke={GT.coral} strokeWidth={1.5} />
          <text x={870} y={223} textAnchor="middle" fill={GT.coral} fontFamily={fonts.dinBold} fontSize={20} style={STEADY_NUM_STYLE}>
            2# 受限 90 / 60
          </text>
        </g>

        {/* ================================================================ */}
        {/* 下半部：洁净纸面「边际电价排序柱状图」逐步推演（y=635..1385）      */}
        {/* ================================================================ */}
        <g opacity={paperIn} transform={`translate(0 ${lerp(28, 0, paperIn).toFixed(1)})`}>
          {/* 顶部一行算清「系统实际多花成本 +20」 */}
          <line x1={CX0} y1={648} x2={CX1} y2={648} stroke={GT.hairlineStrong} strokeWidth={1.6} />
          <text x={CX0} y={696} fill={GT.ink2} fontFamily={fonts.cnSub} fontSize={24}>
            两机一增一减（±10 MW 补位）→ 系统实际发电成本仅增加
          </text>
          <text x={CX1} y={698} textAnchor="end" fill={GT.emerald} fontFamily={fonts.dinBlack} fontSize={40} style={STEADY_NUM_STYLE}>
            +20
          </text>

          {/* 排序边际电价对照双图（左：高峰 200 份，右：低谷 100 份，y=740..1030） */}
          <g opacity={OUT(invLerp(T_PRICE + 0.5, T_PRICE + 1.6, t))}>
            {/* 左子图：高峰边际电价排序柱（30 -> 31 涨 1 块 × 200 = +200） */}
            <text x={115} y={760} fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize={26}>
              高峰时段（负荷 200）
            </text>
            <line x1={115} y1={980} x2={505} y2={980} stroke={GT.hairlineStrong} strokeWidth={1.8} />
            {/* 2# 柱（90份，低成本先排序） */}
            <rect x={130} y={980 - 115} width={155} height={115} rx={6} fill={GT.amber} fillOpacity={0.22} stroke={GT.amber} strokeWidth={2.2} />
            <text x={207} y={935} textAnchor="middle" fill={GT.ink} fontFamily={fonts.dinBold} fontSize={22}>2# 发 90</text>
            {/* 1# 柱（110份，顶高推升边际电价 +1！） */}
            <rect
              x={295}
              y={980 - lerp(132, 174, peakCalcP)}
              width={195}
              height={lerp(132, 174, peakCalcP)}
              rx={6}
              fill={GT.thermalBlue}
              fillOpacity={0.24}
              stroke={GT.thermalBlue}
              strokeWidth={2.5}
            />
            <text x={392} y={935} textAnchor="middle" fill={GT.ink} fontFamily={fonts.dinBold} fontSize={22}>1# 顶到 110</text>
            {/* 边际出清红线推高 +1 块 -> 覆盖全部 200！ */}
            <line x1={115} y1={980 - 132} x2={505} y2={980 - 132} stroke={GT.ink3} strokeWidth={1.5} strokeDasharray="5 5" />
            <line x1={115} y1={980 - lerp(132, 174, peakCalcP)} x2={505} y2={980 - lerp(132, 174, peakCalcP)} stroke={GT.coral} strokeWidth={3.2} />
            <rect x={130} y={980 - 174} width={360} height={42} fill={GT.coral} fillOpacity={0.18 * peakCalcP} />
            <text x={310} y={1020} textAnchor="middle" fill={GT.coral} fontFamily={fonts.dinBlack} fontSize={26} opacity={peakCalcP} style={STEADY_NUM_STYLE}>
              +1 块 × 200 = 用户多付 +200
            </text>

            {/* 右子图：低谷边际电价排序柱（25 -> 24 跌 1 块 × 100 = -100） */}
            <text x={565} y={760} fill={GT.thermalBlue} fontFamily={fonts.cnHeavy} fontSize={26}>
              低谷时段（负荷 100）
            </text>
            <line x1={565} y1={980} x2={965} y2={980} stroke={GT.hairlineStrong} strokeWidth={1.8} />
            <rect x={585} y={980 - 110} width={175} height={110} rx={6} fill={GT.amber} fillOpacity={0.22} stroke={GT.amber} strokeWidth={2.2} />
            <text x={672} y={935} textAnchor="middle" fill={GT.ink} fontFamily={fonts.dinBold} fontSize={22}>2# 发 60</text>
            <rect
              x={770}
              y={980 - lerp(132, 92, valCalcP)}
              width={165}
              height={lerp(132, 92, valCalcP)}
              rx={6}
              fill={GT.thermalBlue}
              fillOpacity={0.22}
              stroke={GT.thermalBlue}
              strokeWidth={2.5}
            />
            <text x={852} y={942} textAnchor="middle" fill={GT.ink} fontFamily={fonts.dinBold} fontSize={22}>1# 压至 40</text>
            <line x1={565} y1={980 - 132} x2={965} y2={980 - 132} stroke={GT.ink3} strokeWidth={1.5} strokeDasharray="5 5" />
            <line x1={565} y1={980 - lerp(132, 92, valCalcP)} x2={965} y2={980 - lerp(132, 92, valCalcP)} stroke={GT.emerald} strokeWidth={3.2} />
            <text x={765} y={1020} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.dinBlack} fontSize={26} opacity={valCalcP} style={STEADY_NUM_STYLE}>
              −1 块 × 100 = 仅省 −100
            </text>
          </g>

          {/* 底部终极总账条（50s 展开：用户 +100 = 成本 20 + 1号机 +60 + 2号机 +20！） */}
          <g opacity={ledgerP}>
            <line x1={CX0} y1={1064} x2={CX1} y2={1064} stroke={GT.hairlineStrong} strokeWidth={1.8} />
            <text x={CX0} y={1114} fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={30}>
              一进一出：用户净多付
            </text>
            <text x={CX1} y={1118} textAnchor="end" fill={GT.coral} fontFamily={fonts.dinBlack} fontSize={52} style={STEADY_NUM_STYLE}>
              +100
            </text>

            {/* 100 的构成三段比例条（20% 实际成本 | 60% 1号机 | 20% 变慢的2号机！） */}
            <rect x={CX0} y={1148} width={(CX1 - CX0) * 0.20 * ledgerP} height={54} rx={6} fill={GT.emerald} fillOpacity={0.24} stroke={GT.emerald} strokeWidth={2} />
            <rect x={CX0 + (CX1 - CX0) * 0.21} y={1148} width={(CX1 - CX0) * 0.58 * ledgerP} height={54} rx={6} fill={GT.thermalBlue} fillOpacity={0.24} stroke={GT.thermalBlue} strokeWidth={2} />
            <rect x={CX0 + (CX1 - CX0) * 0.80} y={1148} width={(CX1 - CX0) * 0.20 * ledgerP} height={54} rx={6} fill={GT.coral} fillOpacity={0.26} stroke={GT.coral} strokeWidth={2.5} />

            <text x={CX0 + (CX1 - CX0) * 0.10} y={1184} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.dinBlack} fontSize={24}>成本 +20</text>
            <text x={CX0 + (CX1 - CX0) * 0.50} y={1184} textAnchor="middle" fill={GT.thermalBlue} fontFamily={fonts.dinBlack} fontSize={26}>1 号机多赚 +60</text>
            <text x={CX0 + (CX1 - CX0) * 0.90} y={1184} textAnchor="middle" fill={GT.coral} fontFamily={fonts.dinBlack} fontSize={24}>2 号机 +20</text>

            {/* 底部点睛结论（59.4s） */}
            <text
              x={CX}
              y={1282}
              textAnchor="middle"
              fill={GT.coral}
              fontFamily={fonts.cnHeavy}
              fontSize={36}
              opacity={conclP}
            >
              调节能力变慢反倒多赚 20 · 全体用户兜底
            </text>
            <text
              x={CX}
              y={1332}
              textAnchor="middle"
              fill={GT.ink2}
              fontFamily={fonts.cnReg}
              fontSize={24}
              opacity={conclP}
            >
              据《电力互替品市场（六）协同竞价》表 1 教学算例实算
            </text>
          </g>
        </g>
      </svg>

      <CaptionStripV10 t={captionT} cues={captions} theme="light" fonts={fonts} />
    </CleanGreenStage>
  );
};

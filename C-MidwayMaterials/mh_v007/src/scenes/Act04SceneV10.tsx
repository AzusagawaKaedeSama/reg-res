// Act 4 V10 — 承包责任制启发、调节责任制艺术字、三棱镜等形分束、集装箱弹性生长与替量/调量无遮挡叠加（67.236s）
// 严格落实：
// #14 承包责任制严格三主体三色分离：火电（科技青蓝）、储能（翡翠绿）、工厂（紫靛），绝不撞色！
// #15 「调节责任制」平行四边形收敛为优雅 -10deg，内部五字做同步倾斜形变 + 错层微浮雕艺术字 + 光轨入场！
// #16 接入全新 Blender v005 sceneBPrismV5（光学水晶三棱镜等形分束，绝不横向压缩曲线！）
// #17 接入全新 Blender v005 sceneB2ContainersV5（海运集装箱单镜头无穿模弹性生长与顶替！）
// #18 替量与调量重构：曲线上绝不压遮挡块！用干净双向矢量箭头展示将功率从午间挪到傍晚，并实时动画把调量叠加回原始曲线整形成标准替量！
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
  huadongTotalLoad,
  sampleCurvePath,
} from '../lib/tokens_v10';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V10_ACT4_CAPTIONS, V10_ACT4_S } from '../lib/timeline_full_v10';
import { CaptionStripV10, CleanGreenStage, EntityIcon, FluidPlate, FULL, SVG_FULL, TopActTag } from '../components/V10Kit';

export interface Act04SceneV10Props {
  t: number;
  fonts: FontPack;
  media: MediaPackV10;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V10_ACT4_S;
const T_SLASH = S.s02.start;     // 10.078 调节责任制艺术字
const T_STDCURVE = S.s03.start;  // 14.315 叠加普通用户曲线 -> 华东标准曲线
const T_PRISM = S.s04.start;     // 23.194 三棱镜等形分束（sceneBPrismV5）
const T_BOX = S.s05.start;       // 38.672 海运集装箱单镜头无穿模弹性生长（sceneB2ContainersV5）
const T_SE_RE = S.s06.start;     // 50.151 替量与调量无遮挡箭头叠合演示
const XF = 0.42;

/* Shot 1 (0 .. 10.078s): #14 承包责任制 —— 火电/储能/工厂严格三色分离！ */
const ContractTriadV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const headIn = EDITORIAL(invLerp(0.15, 0.95, t));
  const items = [
    { kind: 'thermal' as const, name: '火电主体', color: GT.thermalBlue, rule: '交够该交的那份', sub: '明确责任曲线', delay: 4.8 },
    { kind: 'storage' as const, name: '储能主体', color: GT.emerald, rule: '怎么完成自己决定', sub: '自主优化充放', delay: 6.2 },
    { kind: 'factory' as const, name: '工厂负荷', color: GT.factoryPurple, rule: '省下来的归自己', sub: '节余调节获益', delay: 7.6 },
  ];

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.10)">
      <TopActTag label="制度启发 · 上海交大何光宇教授团队" theme="light" opacity={headIn} fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 228, textAlign: 'center', opacity: headIn }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 56, color: GT.ink }}>从承包责任制找到破局思路</div>
        <div style={{ marginTop: 12, fontFamily: fonts.cnSub, fontSize: 26, color: GT.emerald, letterSpacing: '0.12em' }}>
          责权清晰 · 办法自主 · 改进获益
        </div>
      </div>

      {/* 三主体严格三色横排图解（无 AI 卡片框，极净图标+独立色标线） */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {items.map((it, idx) => {
          const cx = 210 + idx * 330;
          const k = OUT(invLerp(it.delay, it.delay + 0.85, t));
          return (
            <g key={it.name} opacity={k} transform={`translate(0 ${lerp(24, 0, k).toFixed(1)})`}>
              <circle cx={cx} cy={665} r={78} fill="#FFFFFF" stroke={it.color} strokeWidth={3.5} />
              <EntityIcon kind={it.kind} x={cx} y={665} size={70} color={it.color} />
              <text x={cx} y={792} textAnchor="middle" fill={it.color} fontFamily={fonts.cnHeavy} fontSize={32}>
                {it.name}
              </text>
              <line x1={cx - 64} y1={822} x2={cx + 64} y2={822} stroke={it.color} strokeWidth={3} />
              <text x={cx} y={878} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={26}>
                {it.rule}
              </text>
              <text x={cx} y={918} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={22}>
                {it.sub}
              </text>
            </g>
          );
        })}

        {/* 下方汇聚标尺 */}
        <g opacity={OUT(invLerp(7.8, 9.0, t))}>
          <line x1={210} y1={1020} x2={870} y2={1020} stroke={GT.hairlineStrong} strokeWidth={1.6} />
          <circle cx={210} cy={1020} r={6} fill={GT.thermalBlue} />
          <circle cx={540} cy={1020} r={6} fill={GT.emerald} />
          <circle cx={870} cy={1020} r={6} fill={GT.factoryPurple} />
          <text x={CX} y={1112} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={38}>
            火电 · 储能 · 工厂 各自独立权责，同台协同
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 2 (10.078 .. 14.315s): #15 「调节责任制」倾斜形变艺术字（优雅 -10deg 同步斜切 + 错层微浮雕 + 光轨！） */
const RegulationArtTitleV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_SLASH);
  const railP = OUT(invLerp(0.05, 0.72, local));
  const boxP = OUT(invLerp(0.18, 0.85, local));
  const subP = EDITORIAL(invLerp(1.65, 2.35, local));
  const chars = ['调', '节', '责', '任', '制'];

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.14)">
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        {/* 统一 -10deg 倾斜几何容器（收敛优雅，不再过斜！所有图形与内部五字严格同步斜切变形！） */}
        <g transform={`translate(${CX} 740) skewX(-10) translate(${-CX} -740)`}>
          {/* 错层翡翠绿投影底座（阶梯层叠微浮雕） */}
          <rect
            x={136}
            y={642}
            width={828 * boxP}
            height={210}
            rx={10}
            fill={GT.emeraldSoft}
            stroke={GT.emerald}
            strokeWidth={1.5}
            strokeOpacity={0.4}
          />
          {/* 主墨绿高雅平行四边形面板 */}
          <rect
            x={118}
            y={624}
            width={828 * boxP}
            height={210}
            rx={10}
            fill={GT.ink}
          />
          {/* 顶部/底部 2px 翡翠科技光轨描边 */}
          <line
            x1={118}
            y1={624}
            x2={118 + 828 * railP}
            y2={624}
            stroke={GT.emeraldBright}
            strokeWidth={4}
          />
          <line
            x1={946 - 828 * railP}
            y1={834}
            x2={946}
            y2={834}
            stroke={GT.emeraldBright}
            strokeWidth={4}
          />
          {/* 同步斜切形变的五字艺术字（带错层浅翡翠立体微浮雕） */}
          {chars.map((ch, i) => {
            const p = OUT(invLerp(0.28 + i * 0.10, 0.88 + i * 0.10, local));
            const tx = 212 + i * 160;
            const dy = lerp(34, 0, p);
            return (
              <g key={ch} opacity={p} transform={`translate(0 ${dy.toFixed(1)})`}>
                {/* 浮雕底层（错位 +5px, +5px 翡翠绿） */}
                <text
                  x={tx + 5}
                  y={770 + 5}
                  textAnchor="middle"
                  fill={GT.emerald}
                  fillOpacity={0.55}
                  fontFamily={fonts.cnHeavy}
                  fontSize={122}
                >
                  {ch}
                </text>
                {/* 锐利纯白主字 */}
                <text
                  x={tx}
                  y={770}
                  textAnchor="middle"
                  fill="#F7FCF9"
                  fontFamily={fonts.cnHeavy}
                  fontSize={122}
                >
                  {ch}
                </text>
              </g>
            );
          })}
        </g>

        {/* 下方清亮副题 */}
        <g opacity={subP} transform={`translate(0 ${lerp(18, 0, subP).toFixed(1)})`}>
          <text x={CX} y={962} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.dinBold} fontSize={26} letterSpacing={8}>
            REGULATION RESPONSIBILITY SYSTEM
          </text>
          <text x={CX} y={1030} textAnchor="middle" fill={GT.ink} fontFamily={fonts.cnHeavy} fontSize={40}>
            具体怎么运转？
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 3 (14.315 .. 23.194s): 海量用户曲线叠加汇聚为华东真实双峰标准曲线 M(t) */
const StandardCurveStackV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_STDCURVE);
  const stackP = INOUT(invLerp(0.4, 3.6, local));
  const mergeP = OUT(invLerp(3.2, 5.2, local));

  const X0 = 110;
  const X1 = 970;
  const YBOT = 1140;
  const CH = 500;

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.09)">
      <TopActTag label="第一步 · 汇聚全网标准形状" theme="light" fonts={fonts} />

      <div style={{ position: 'absolute', left: 60, width: 960, top: 202, textAlign: 'center', opacity: EDITORIAL(invLerp(0.1, 0.8, local)) }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 52, color: GT.ink }}>全网用户曲线叠加</div>
        <div style={{ marginTop: 10, fontFamily: fonts.cnSub, fontSize: 25, color: GT.emerald }}>
          得到大家真正需要的标准负荷形状 M(t)
        </div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
        {[0, 6, 12, 18, 24].map((hr) => {
          const x = lerp(X0, X1, hr / 24);
          return (
            <text key={hr} x={x} y={YBOT + 42} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.dinMed} fontSize={23} style={STEADY_NUM_STYLE}>
              {String(hr).padStart(2, '0')}:00
            </text>
          );
        })}

        {/* 10 条分散的个体用户曲线（紫/蓝/绿轻线条）逐渐叠合汇聚 */}
        {Array.from({ length: 10 }, (_, idx) => {
          const shift = (idx - 4.5) * 0.04;
          const fn = (u: number) => {
            const base = huadongTotalLoad(u);
            const jitter = 0.14 * Math.sin(u * 14 + idx * 1.4) + shift;
            return Math.max(0.12, lerp(base + jitter, base, mergeP * 0.85));
          };
          const op = (1 - mergeP * 0.65) * OUT(invLerp(idx * 0.06, 0.4 + idx * 0.06, stackP));
          return (
            <path
              key={idx}
              d={sampleCurvePath(fn, X0, X1, YBOT, CH, 1, 72)}
              fill="none"
              stroke={idx % 3 === 0 ? GT.factoryPurple : idx % 3 === 1 ? GT.thermalBlue : GT.emerald}
              strokeWidth={2}
              strokeOpacity={op * 0.52}
            />
          );
        })}

        {/* 叠加成型的主标准曲线 M(t)（醒目翡翠绿实线 + 轻盈半透面积） */}
        <path
          d={sampleCurvePath(huadongTotalLoad, X0, X1, YBOT, CH, mergeP)}
          fill="none"
          stroke={GT.emerald}
          strokeWidth={7.5}
          strokeLinecap="round"
        />
        <g opacity={OUT(invLerp(4.2, 5.4, local))}>
          <text x={CX} y={530} textAnchor="middle" fill={GT.emerald} fontFamily={fonts.cnHeavy} fontSize={36}>
            全网标准调节责任曲线 M(t)
          </text>
          <text x={CX} y={572} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.cnReg} fontSize={24}>
            早高峰 · 午间微凹 · 傍晚晚峰 —— 真实的电力需求轮廓
          </text>
        </g>
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 4 (23.194 .. 38.672s): #16 全新 Blender v005 光学水晶三棱镜等形分束（不压扁！） */
const PrismSplit3DV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_PRISM);
  const dur = T_BOX - T_PRISM;
  const tagIn = OUT(invLerp(0.15, 0.85, local));

  return (
    <div style={{ ...FULL, background: '#EFF7F3' }}>
      <FluidPlate
        asset={media.sceneBPrismV5}
        localT={local}
        shotDur={dur}
        clipDur={5.98}
        trimIn={0.0}
        trimOut={0.0}
        mode="stretch"
        zoomFrom={1.0}
        zoomTo={1.03}
        brightness={1.01}
      />
      <TopActTag label="光学分束 · 等比例缩放 · 形状完全相同" theme="light" opacity={tagIn} fonts={fonts} />
      <div style={{ position: 'absolute', left: 60, width: 960, top: 194, textAlign: 'center', opacity: tagIn }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 44, color: GT.ink }}>份额不同 · 形状一模一样</div>
        <div style={{ marginTop: 10, display: 'flex', justifyContent: 'center', gap: 36, fontFamily: fonts.cnSub, fontSize: 24 }}>
          <span style={{ color: GT.thermalBlue }}>● 主体 A 40%</span>
          <span style={{ color: GT.emerald }}>● 主体 B 35%</span>
          <span style={{ color: GT.factoryPurple }}>● 主体 C 25%</span>
        </div>
      </div>
    </div>
  );
};

/* Shot 5 (38.672 .. 50.151s): #17 全新 Blender v005 海运集装箱单镜头无穿模弹性生长与顶替！ */
const Container3DV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_BOX);
  const dur = T_SE_RE - T_BOX;
  const tagIn = OUT(invLerp(0.15, 0.8, local));
  const sppIn = EDITORIAL(invLerp(5.0, 6.2, local));

  return (
    <div style={{ ...FULL, background: '#EFF7F3' }}>
      <FluidPlate
        asset={media.sceneB2ContainersV5}
        localT={local}
        shotDur={dur}
        clipDur={5.98}
        trimIn={0.0}
        trimOut={0.0}
        mode="stretch"
        zoomFrom={1.0}
        zoomTo={1.03}
        brightness={1.01}
      />
      <TopActTag label="标准化商品 · 电力互替品" theme="light" opacity={tagIn} fonts={fonts} />
      <div style={{ position: 'absolute', left: 60, width: 960, top: 196, textAlign: 'center', opacity: tagIn }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 50, color: GT.ink }}>
          {sppIn > 0.3 ? '电力互替品（SPP）' : '像海运集装箱统一尺寸'}
        </div>
        <div style={{ marginTop: 10, fontFamily: fonts.cnSub, fontSize: 26, color: GT.emerald }}>
          直接互换 · 层层堆叠 · 缺了谁都有人顶替
        </div>
      </div>
    </div>
  );
};

/* Shot 6 (50.151 .. 67.236s): #18 替量 & 调量无遮挡箭头叠加演示（实时把调量叠回原始曲线变成标准替量！） */
const SeReOverlayV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const local = Math.max(0, t - T_SE_RE);
  const seP = OUT(invLerp(0.2, 2.2, local));
  const devIn = OUT(invLerp(4.2, 6.0, local));       // 原始偏离曲线出现
  const arrowIn = OUT(invLerp(6.2, 8.2, local));     // 纯净双向箭头标示 -R / +R（曲线上零遮挡块！）
  const morphP = INOUT(invLerp(9.2, 13.8, local));   // 调量实时叠加回原始曲线 -> 严丝合缝整形成标准替量！
  const eqIn = OUT(invLerp(8.6, 10.2, local));

  const X0 = 110;
  const X1 = 970;
  const YBOT = 1150;
  const CH = 470;

  // 原始自然出力（午间偏高、傍晚偏低，且全周期积分总电量与标准曲线严格一致 -> 调量总和严格为 0！）
  const rawFn = (u: number) => {
    const std = huadongTotalLoad(u);
    const delta = 0.24 * Math.exp(-Math.pow((u - 0.50) / 0.11, 2)) - 0.24 * Math.exp(-Math.pow((u - 0.77) / 0.11, 2));
    return Math.max(0.12, Math.min(0.95, std + delta));
  };
  // 动态叠加过程：从原始曲线平滑被调量“整形成”标准曲线！
  const liveFn = (u: number) => lerp(rawFn(u), huadongTotalLoad(u), morphP);

  // 3 根午间向下箭头 + 3 根傍晚向上箭头（仅干净细箭，绝不压遮挡卡片！）
  const downUs = [0.44, 0.50, 0.56];
  const upUs = [0.71, 0.77, 0.83];

  return (
    <CleanGreenStage radialTint="rgba(12, 150, 108, 0.10)">
      <TopActTag label="电能双重价值 · 替量与调量" theme="light" fonts={fonts} />

      {/* 顶部双概念并排（无厚框，仅细分隔） */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          width: 912,
          top: 198,
          display: 'flex',
          justifyContent: 'space-between',
          borderBottom: `1.5px solid ${GT.hairline}`,
          paddingBottom: 22,
        }}
      >
        <div style={{ flex: 1, opacity: seP }}>
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 40, color: GT.emerald }}>替量（SE）</div>
          <div style={{ marginTop: 6, fontFamily: fonts.cnReg, fontSize: 23, color: GT.ink2 }}>标准曲线所围总电量 · 能量价值</div>
        </div>
        <div style={{ width: 1.5, background: GT.hairline, margin: '0 28px' }} />
        <div style={{ flex: 1, opacity: devIn }}>
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 40, color: GT.thermalBlue }}>调量（RE）</div>
          <div style={{ marginTop: 6, fontFamily: fonts.cnReg, fontSize: 23, color: GT.ink2 }}>跨时段整形服务 · 平衡调节价值</div>
        </div>
      </div>

      {/* 图表上方净空区说明文字（绝不压在曲线上！） */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          width: 912,
          top: 368,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: arrowIn,
        }}
      >
        <div style={{ fontFamily: fonts.cnSub, fontSize: 25, color: GT.amber }}>
          ↓ 午间富余向外挪出（−R）
        </div>
        <div style={{ fontFamily: fonts.dinBlack, fontSize: 32, color: GT.thermalBlue, opacity: eqIn, ...STEADY_NUM_STYLE }}>
          ∑ R = 0
        </div>
        <div style={{ fontFamily: fonts.cnSub, fontSize: 25, color: GT.thermalBlue }}>
          ↑ 傍晚缺口等额补齐（+R）
        </div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <marker id="arr-down" viewBox="0 0 10 10" refX="5" refY="8" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 1 1 L 5 9 L 9 1" fill="none" stroke={GT.amber} strokeWidth="2.2" strokeLinecap="round" />
          </marker>
          <marker id="arr-up" viewBox="0 0 10 10" refX="5" refY="2" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M 1 9 L 5 1 L 9 9" fill="none" stroke={GT.thermalBlue} strokeWidth="2.2" strokeLinecap="round" />
          </marker>
        </defs>

        <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
        {[0, 6, 12, 18, 24].map((hr) => (
          <text key={hr} x={lerp(X0, X1, hr / 24)} y={YBOT + 42} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.dinMed} fontSize={23} style={STEADY_NUM_STYLE}>
            {String(hr).padStart(2, '0')}:00
          </text>
        ))}

        {/* 替量半透明翡翠绿面积 */}
        <path
          d={`${sampleCurvePath(huadongTotalLoad, X0, X1, YBOT, CH, seP)} L${lerp(X0, X1, seP).toFixed(1)},${YBOT} L${X0},${YBOT} Z`}
          fill={GT.emerald}
          fillOpacity={0.14}
        />

        {/* 调量正负差额半透明净面积色带（随叠加归零收敛！） */}
        {devIn > 0.05 && morphP < 0.98 && (
          <>
            <path d={diffAreaPath(liveFn, huadongTotalLoad, 'pos', X0, X1, YBOT, CH)} fill={GT.amber} fillOpacity={0.22 * devIn * (1 - morphP * 0.7)} />
            <path d={diffAreaPath(liveFn, huadongTotalLoad, 'neg', X0, X1, YBOT, CH)} fill={GT.thermalBlue} fillOpacity={0.22 * devIn * (1 - morphP * 0.7)} />
          </>
        )}

        {/* 目标标准曲线（翡翠绿实线） */}
        <path d={sampleCurvePath(huadongTotalLoad, X0, X1, YBOT, CH, seP)} fill="none" stroke={GT.emerald} strokeWidth={6} strokeLinecap="round" />

        {/* 原始自然曲线（淡灰虚线参照）与实时被调量整形叠加的曲线（暖琥珀 -> 严丝合缝重合翡翠绿！） */}
        {devIn > 0.05 && (
          <>
            <path d={sampleCurvePath(rawFn, X0, X1, YBOT, CH, 1)} fill="none" stroke={GT.ink3} strokeWidth={2.2} strokeDasharray="7 7" strokeOpacity={0.55} />
            <path
              d={sampleCurvePath(liveFn, X0, X1, YBOT, CH, 1)}
              fill="none"
              stroke={morphP > 0.85 ? GT.emeraldBright : GT.amber}
              strokeWidth={5.5}
              strokeLinecap="round"
            />
          </>
        )}

        {/* 纯净矢量箭头（曲线上零文字遮挡块！仅细箭表达功率挪移方向） */}
        {arrowIn > 0.05 && (
          <g opacity={arrowIn * (1 - morphP * 0.55)}>
            {downUs.map((u) => {
              const x = lerp(X0, X1, u);
              const y1 = YBOT - liveFn(u) * CH + 6;
              const y2 = YBOT - huadongTotalLoad(u) * CH - 6;
              if (y2 - y1 < 12) return null;
              return <line key={u} x1={x} y1={y1} x2={x} y2={y2} stroke={GT.amber} strokeWidth={3} markerEnd="url(#arr-down)" />;
            })}
            {upUs.map((u) => {
              const x = lerp(X0, X1, u);
              const y1 = YBOT - liveFn(u) * CH - 6;
              const y2 = YBOT - huadongTotalLoad(u) * CH + 6;
              if (y1 - y2 < 12) return null;
              return <line key={u} x1={x} y1={y1} x2={x} y2={y2} stroke={GT.thermalBlue} strokeWidth={3} markerEnd="url(#arr-up)" />;
            })}
          </g>
        )}

        {/* 叠加完成状态提示（y=1275，彻底避开曲线与字幕） */}
        <text
          x={CX}
          y={1285}
          textAnchor="middle"
          fill={GT.emerald}
          fontFamily={fonts.cnHeavy}
          fontSize={34}
          opacity={OUT(invLerp(12.2, 13.6, local))}
        >
          原始出力 + 调量整形 = 严丝合缝交付电力互替品
        </text>
      </svg>
    </CleanGreenStage>
  );
};

export const Act04SceneV10: React.FC<Act04SceneV10Props> = ({
  t,
  fonts,
  media,
  captions = V10_ACT4_CAPTIONS,
  captionT = t,
}) => {
  const fSlash = smoothstep(invLerp(T_SLASH - XF, T_SLASH + 0.12, t));
  const fStd = smoothstep(invLerp(T_STDCURVE - XF, T_STDCURVE + 0.12, t));
  const fPrism = smoothstep(invLerp(T_PRISM - XF, T_PRISM + 0.12, t));
  const fBox = smoothstep(invLerp(T_BOX - XF, T_BOX + 0.12, t));
  const fSeRe = smoothstep(invLerp(T_SE_RE - XF, T_SE_RE + 0.12, t));

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_SLASH + 0.3 && <ContractTriadV10 t={t} fonts={fonts} />}
      {t >= T_SLASH - XF && t < T_STDCURVE + 0.3 && (
        <div style={{ ...FULL, opacity: fSlash }}><RegulationArtTitleV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_STDCURVE - XF && t < T_PRISM + 0.3 && (
        <div style={{ ...FULL, opacity: fStd }}><StandardCurveStackV10 t={t} fonts={fonts} /></div>
      )}
      {t >= T_PRISM - XF && t < T_BOX + 0.3 && (
        <div style={{ ...FULL, opacity: fPrism }}><PrismSplit3DV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_BOX - XF && t < T_SE_RE + 0.3 && (
        <div style={{ ...FULL, opacity: fBox }}><Container3DV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_SE_RE - XF && (
        <div style={{ ...FULL, opacity: fSeRe }}><SeReOverlayV10 t={t} fonts={fonts} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme="light" fonts={fonts} />
    </div>
  );
};

// Act 7 V10 — 回到真实傍晚曲线、同坐标系三维削峰填谷（Scene T7）、永动内生安全晨光河谷（35.553s）
// 严格落实：
// #25 去掉“六点”，回到真实的华东傍晚（16:00–20:00）净负荷曲线呼应第一幕！
// #26 接入同第一幕坐标系的 Blender v005 Scene T7（10天×24h×净负荷功率），午间翡翠绿填谷+傍晚红脊削峰展平为温润翡翠绿平衡台地，单镜头全程绕拍不停顿！
// #27 内生安全实景（全新清亮晨光河谷 h3GreenValleyV10）全程 FluidPlate 永动推进，绝不停下来！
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
  sampleCurvePath,
} from '../lib/tokens_v10';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V10_ACT7_CAPTIONS, V10_ACT7_S } from '../lib/timeline_full_v10';
import { CaptionStripV10, CleanGreenStage, FluidPlate, FULL, SVG_FULL, TopActTag } from '../components/V10Kit';

export interface Act07SceneV10Props {
  t: number;
  actDur: number;
  fonts: FontPack;
  media: MediaPackV10;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V10_ACT7_S;
const T_T7 = S.s03.start;   // 6.973 储能午间充电 + 工序挪中午 + 替量调量衔接 -> Scene T7 同坐标削峰填谷！
const T_ENDO = S.s04.start; // 20.832 内生安全 + 让更多人一起来解 -> 永动晨光绿谷！
const XF = 0.48;

/* Shot 1 (0 .. 6.973s): #25 回到真实傍晚净负荷曲线（去掉“六点”，与第一幕严丝合缝首尾呼应） */
const ReturnDuskCurveV10: React.FC<{ t: number; fonts: FontPack }> = ({ t, fonts }) => {
  const drawP = OUT(invLerp(0.15, 2.2, t));
  const X0 = 110;
  const X1 = 970;
  const YBOT = 1160;
  const CH = 520;
  const eveX0 = lerp(X0, X1, 16 / 24);
  const eveX1 = lerp(X0, X1, 20 / 24);

  return (
    <CleanGreenStage radialTint="rgba(220, 79, 60, 0.08)">
      <TopActTag label="首尾呼应 · 回到那个傍晚" theme="light" fonts={fonts} />
      <div style={{ position: 'absolute', left: 60, width: 960, top: 204, textAlign: 'center', opacity: EDITORIAL(invLerp(0.1, 0.85, t)) }}>
        <div style={{ fontFamily: fonts.cnHeavy, fontSize: 54, color: GT.ink }}>再回到那个傍晚</div>
        <div style={{ marginTop: 10, fontFamily: fonts.cnSub, fontSize: 25, color: GT.coral }}>
          过去：调节需求无处提前消化，被迫在傍晚集中爆发
        </div>
      </div>

      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <rect x={eveX0} y={480} width={eveX1 - eveX0} height={YBOT - 480} fill="rgba(220, 79, 60, 0.10)" />
        <text x={(eveX0 + eveX1) * 0.5} y={518} textAnchor="middle" fill={GT.coral} fontFamily={fonts.cnHeavy} fontSize={24}>
          16:00–20:00 集中爆发
        </text>
        <line x1={X0} y1={YBOT} x2={X1} y2={YBOT} stroke={GT.hairlineStrong} strokeWidth={2} />
        {[0, 6, 12, 18, 24].map((hr) => (
          <text key={hr} x={lerp(X0, X1, hr / 24)} y={YBOT + 42} textAnchor="middle" fill={GT.ink2} fontFamily={fonts.dinMed} fontSize={23} style={STEADY_NUM_STYLE}>
            {String(hr).padStart(2, '0')}:00
          </text>
        ))}
        <path d={sampleCurvePath(huadongNetLoad, X0, X1, YBOT, CH, drawP)} fill="none" stroke={GT.coral} strokeWidth={7} strokeLinecap="round" />
      </svg>
    </CleanGreenStage>
  );
};

/* Shot 2 (6.973 .. 20.832s): #26 同第一幕坐标系三维削峰填谷（Scene T7 单镜头连续绕拍！） */
const Flatten3DV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV10 }> = ({ t, fonts, media }) => {
  const local = Math.max(0, t - T_T7);
  const dur = T_ENDO - T_T7;
  const tag1 = OUT(invLerp(0.2, 1.0, local));
  const tag2 = OUT(invLerp(2.4, 3.3, local));
  const tag3 = OUT(invLerp(5.4, 6.4, local));

  return (
    <div style={{ ...FULL, background: '#EFF7F3' }}>
      <FluidPlate
        asset={media.sceneT7FlattenV5}
        localT={local}
        shotDur={dur}
        clipDur={7.98}
        trimIn={0.0}
        trimOut={0.0}
        mode="stretch"
        zoomFrom={1.0}
        zoomTo={1.035}
        brightness={1.01}
        saturate={1.04}
      />
      <TopActTag label="多日 × 24h · 全社会协同展平" theme="light" opacity={tag1} fonts={fonts} />

      {/* 顶部三步极简微标（不压 3D 台地！） */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          width: 936,
          top: 194,
          display: 'flex',
          justifyContent: 'space-between',
          padding: '0 22px',
        }}
      >
        <div style={{ textAlign: 'center', opacity: tag1 }}>
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 27, color: GT.emerald }}>① 储能午间充电</div>
          <div style={{ marginTop: 4, fontFamily: fonts.cnReg, fontSize: 20, color: GT.ink2 }}>长出翡翠填谷层</div>
        </div>
        <div style={{ textAlign: 'center', opacity: tag2 }}>
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 27, color: GT.factoryPurple }}>② 工商业工序错峰</div>
          <div style={{ marginTop: 4, fontFamily: fonts.cnReg, fontSize: 20, color: GT.ink2 }}>傍晚红脊向中午挪移</div>
        </div>
        <div style={{ textAlign: 'center', opacity: tag3 }}>
          <div style={{ fontFamily: fonts.cnHeavy, fontSize: 27, color: GT.thermalBlue }}>③ 替量调量衔接</div>
          <div style={{ marginTop: 4, fontFamily: fonts.cnReg, fontSize: 20, color: GT.ink2 }}>收敛为翡翠平衡台地</div>
        </div>
      </div>
    </div>
  );
};

/* Shot 3 (20.832 .. 35.553s): #27 永动不停顿的清亮晨光智慧能源山谷 + 内生安全宋楷大字！ */
const EndogenousSafetyV10: React.FC<{ t: number; actDur: number; fonts: FontPack; media: MediaPackV10 }> = ({
  t,
  actDur,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_ENDO);
  const dur = Math.max(12, actDur - T_ENDO + 1.0);
  const titleIn = EDITORIAL(invLerp(8.0, 9.6, local)); // 29.7s 「这就是内生安全」
  const finalIn = EDITORIAL(invLerp(11.3, 12.6, local)); // 32.2s 「电力平衡这道题，终于可以让更多人一起来解了」
  const ringRot = local * 10; // 持续缓慢旋转光环，绝不静止！

  return (
    <div style={FULL}>
      {/* 全程不停顿 ping-pong + 匀速推进，覆盖到淡出何老师占位段最后一帧！ */}
      <FluidPlate
        asset={media.h3GreenValleyV10 ?? media.h3Endogenous}
        localT={local}
        shotDur={dur}
        clipDur={5.9}
        trimIn={0.28}
        trimOut={0.28}
        mode="pingpong"
        zoomFrom={1.0}
        zoomTo={1.09}
        brightness={1.03}
        saturate={1.08}
      />
      <div
        style={{
          ...FULL,
          background:
            'linear-gradient(180deg, rgba(10,34,26,0.44) 0%, rgba(10,34,26,0.10) 32%, rgba(10,34,26,0.06) 62%, rgba(10,30,24,0.68) 100%)',
        }}
      />

      <TopActTag label="以调节责任 · 促内生安全" theme="dark" fonts={fonts} />

      {/* 中央高对比翡翠玻璃徽章 + 宋楷典雅「内生安全」大字 */}
      <svg style={SVG_FULL} viewBox={`0 0 ${W} ${H}`}>
        <g opacity={OUT(invLerp(0.4, 1.8, local))}>
          <g transform={`rotate(${ringRot.toFixed(2)} ${CX} 585)`}>
            <circle cx={CX} cy={585} r={226} fill="none" stroke="rgba(255,255,255,0.52)" strokeWidth={1.8} strokeDasharray="10 14" />
          </g>
          <circle cx={CX} cy={585} r={198} fill="rgba(7, 34, 26, 0.72)" stroke="rgba(116, 245, 200, 0.88)" strokeWidth={2.8} />
          <circle cx={CX} cy={585} r={182} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.2} />
        </g>
      </svg>

      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 505,
          textAlign: 'center',
          opacity: titleIn,
          transform: `translateY(${lerp(20, 0, titleIn).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            fontFamily: fonts.cnSerif,
            fontSize: 96,
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '0.16em',
            paddingLeft: '0.16em',
            textShadow: '0 6px 26px rgba(4, 20, 15, 0.90)',
          }}
        >
          内生安全
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: fonts.dinBold,
            fontSize: 22,
            color: '#8CF7D3',
            letterSpacing: '0.26em',
            paddingLeft: '0.26em',
            textShadow: '0 3px 14px rgba(4,20,15,0.88)',
          }}
        >
          ENDOGENOUS SECURITY
        </div>
      </div>

      {/* 最终回扣金句（距字幕区 y=1472 留足空间！） */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          width: 920,
          top: 950,
          textAlign: 'center',
          opacity: finalIn,
          transform: `translateY(${lerp(18, 0, finalIn).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-block',
            padding: '18px 36px',
            borderRadius: 18,
            background: 'rgba(9, 32, 25, 0.64)',
            border: '1.5px solid rgba(91, 232, 186, 0.45)',
            fontFamily: fonts.cnHeavy,
            fontSize: 36,
            color: '#F4FBF8',
            letterSpacing: '0.06em',
          }}
        >
          电力平衡这道题 · 终于可以让更多人一起来解了
        </div>
      </div>
    </div>
  );
};

export const Act07SceneV10: React.FC<Act07SceneV10Props> = ({
  t,
  actDur,
  fonts,
  media,
  captions = V10_ACT7_CAPTIONS,
  captionT = t,
}) => {
  const fT7 = smoothstep(invLerp(T_T7 - XF, T_T7 + 0.12, t));
  const fEndo = smoothstep(invLerp(T_ENDO - XF, T_ENDO + 0.14, t));
  const capTheme = t >= T_ENDO ? 'dark' : 'light';

  return (
    <div style={{ ...FULL, background: GT.bgTop }}>
      {t < T_T7 + 0.3 && <ReturnDuskCurveV10 t={t} fonts={fonts} />}
      {t >= T_T7 - XF && t < T_ENDO + 0.3 && (
        <div style={{ ...FULL, opacity: fT7 }}><Flatten3DV10 t={t} fonts={fonts} media={media} /></div>
      )}
      {t >= T_ENDO - XF && (
        <div style={{ ...FULL, opacity: fEndo }}><EndogenousSafetyV10 t={t} actDur={actDur} fonts={fonts} media={media} /></div>
      )}

      <CaptionStripV10 t={captionT} cues={captions} theme={capTheme} fonts={fonts} />
    </div>
  );
};

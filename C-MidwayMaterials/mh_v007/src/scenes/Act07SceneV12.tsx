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
  MediaPackV12,
  STEADY_NUM_STYLE,
  W,
  huadongNetLoad,
  sampleCurvePath,
} from '../lib/tokens_v12';
import { EDITORIAL, INOUT, OUT, clamp01, invLerp, lerp, smoothstep } from '../lib/motion';
import { CaptionCue } from '../lib/timeline_100x';
import { V12_ACT7_CAPTIONS, V12_ACT7_S } from '../lib/timeline_full_v12';
import { CaptionStripV10, CleanGreenStage, FluidPlate, FULL, SVG_FULL } from '../components/V12Kit';

export interface Act07SceneV12Props {
  t: number;
  actDur: number;
  fonts: FontPack;
  media: MediaPackV12;
  captions?: CaptionCue[];
  captionT?: number;
}

const S = V12_ACT7_S;
const T_T7 = S.s03.start;
const T_ENDO = S.s04.start;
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
      <div style={{ position: 'absolute', left: 60, width: 960, top: 156, textAlign: 'center', opacity: EDITORIAL(invLerp(0.1, 0.85, t)) }}>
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
const Flatten3DV10: React.FC<{ t: number; fonts: FontPack; media: MediaPackV12 }> = ({ t, fonts, media }) => {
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
        clipDur={11.0}
        trimIn={0.0}
        trimOut={0.0}
        mode="stretch"
        zoomFrom={1.0}
        zoomTo={1.035}
        brightness={1.01}
        saturate={1.04}
      />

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

/* Shot 3: 蓝调晨光智慧能源山谷 + 160px 横排「内生安全」大字（无黑圈徽章、无刺眼全绿） */
const EndogenousSafetyV10: React.FC<{ t: number; actDur: number; fonts: FontPack; media: MediaPackV12 }> = ({
  t,
  actDur,
  fonts,
  media,
}) => {
  const local = Math.max(0, t - T_ENDO);
  const dur = Math.max(12, actDur - T_ENDO + 1.0);
  const titleIn = EDITORIAL(invLerp(7.2, 8.8, local));
  const titleOut = 1 - smoothstep(invLerp(9.6, 10.5, local));
  const finalIn = EDITORIAL(invLerp(10.5, 11.8, local));

  return (
    <div style={FULL}>
      <FluidPlate
        assets={[media.v11_18, media.v11_19, media.h3GreenValleyV10]}
        localT={local}
        shotDur={dur}
        clipDur={5.5}
        trimIn={0.25}
        trimOut={0.25}
        mode="forward"
        zoomFrom={1.0}
        zoomTo={1.07}
        brightness={1.02}
        saturate={1.05}
      />
      <div
        style={{
          ...FULL,
          background:
            'linear-gradient(180deg, rgba(6,25,42,0.22) 0%, rgba(6,25,42,0.06) 36%, rgba(6,25,42,0.04) 64%, rgba(6,25,42,0.62) 100%)',
        }}
      />

      {/* 顶部 1/3 蓝调天际线区：160px 横排「内生安全」主标（极简高对比，无黑圈，金句出现前平滑淡出） */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          width: 960,
          top: 490,
          textAlign: 'center',
          opacity: titleIn * titleOut,
          transform: `translateY(${lerp(24, 0, titleIn).toFixed(1)}px) scale(${lerp(0.985, 1.0, titleIn).toFixed(4)})`,
        }}
      >
        <div
          style={{
            fontFamily: fonts.cnHeavy,
            fontSize: 160,
            lineHeight: 1.05,
            color: '#F3F8F5',
            letterSpacing: '0.10em',
            paddingLeft: '0.10em',
            textShadow: '0 2px 24px rgba(4, 23, 38, 0.42), 0 1px 2px rgba(4, 23, 38, 0.30)',
          }}
        >
          内生安全
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: fonts.dinBold,
            fontSize: 22,
            color: 'rgba(234, 242, 239, 0.85)',
            letterSpacing: '0.26em',
            paddingLeft: '0.26em',
            textShadow: '0 2px 12px rgba(4, 23, 38, 0.55)',
          }}
        >
          ENDOGENOUS SECURITY
        </div>
      </div>

      {/* 最终回扣金句 */}
      <div
        style={{
          position: 'absolute',
          left: 80,
          width: 920,
          top: 980,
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
            background: 'rgba(6, 25, 38, 0.58)',
            border: '1.5px solid rgba(243, 248, 245, 0.32)',
            fontFamily: fonts.cnHeavy,
            fontSize: 36,
            color: '#F4FBF8',
            letterSpacing: '0.06em',
          }}
        >
          电力平衡这道题 终于可以让更多人一起来解了
        </div>
      </div>
    </div>
  );
};

export const Act07SceneV12: React.FC<Act07SceneV12Props> = ({
  t,
  actDur,
  fonts,
  media,
  captions = V12_ACT7_CAPTIONS,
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

      <CaptionStripV10
        t={captionT}
        cues={captions}
        theme={capTheme}
        fonts={fonts}
        hiddenRanges={[[T_ENDO + 7.2, T_ENDO + 10.6]]}
      />
    </div>
  );
};

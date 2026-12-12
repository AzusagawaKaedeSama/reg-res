import React from 'react';
import {
  AxisChartFrameV11,
  CaptionStripV11,
  CleanRealStage,
  ForwardPlateV11,
  FULL,
  SVG_FULL,
  V11Glass,
} from '../components/V11Kit';
import {
  FontPack,
  huadongNetLoadV11,
  MediaPackV11,
  SAFE_V11,
  sampleCurvePathV11,
  V11_PAL,
  V11_TYPE,
} from '../lib/tokens_v11';
import { V11_ACT7_CAPTIONS } from '../lib/timeline_full_v11';
import { invLerp, OUT } from '../lib/motion';

export const Act07SceneV11: React.FC<{
  localT: number;
  fonts: FontPack;
  media: MediaPackV11;
}> = ({ localT, fonts, media }) => {
  // #9 内生安全大字登场时段隐藏底部重复字幕
  const hiddenRanges: Array<[number, number]> = [[20.5, 24.4]];
  const isDarkBg = localT >= 16.2;

  return (
    <div style={FULL}>
      {/* 0..5.2s: 再回到那个傍晚（简洁净负荷晚高峰痛点对比，零素材复用） */}
      {localT < 5.2 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>
              再回到那个傍晚
            </div>
          </V11Glass>
          <svg style={SVG_FULL} viewBox="0 0 1080 1920">
            <AxisChartFrameV11 x={136} y={480} w={820} h={600} xLabel="时刻 h" yLabel="净负荷 MW" fonts={fonts}>
              <path
                d={sampleCurvePathV11(huadongNetLoadV11, 136, 956, 1080, 600, 1, 120, 0, 1)}
                fill="none"
                stroke={V11_PAL.alertTerra}
                strokeWidth="7"
                strokeLinecap="round"
              />
            </AxisChartFrameV11>
          </svg>
        </CleanRealStage>
      )}

      {/* 5.2..16.2s (660f exact): Blender 3D 削峰填谷展平为清透薄荷绿平衡台地 */}
      {localT >= 5.2 && localT < 16.2 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.sceneT7EndoFlattenV6}
            localT={localT - 5.2}
            shotDur={11.0}
            clipDur={11.0}
            trimIn={0}
            trimOut={0}
            zoomFrom={1.0}
            zoomTo={1.0}
          />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.engGreen }}>
              平衡负担提前分散化解
            </div>
          </V11Glass>
        </div>
      )}

      {/* 16.2..20.5s: 继保装置绿色微光 */}
      {localT >= 16.2 && localT < 20.5 && (
        <ForwardPlateV11
          asset={media.v11_18_relay_protection_green_led}
          localT={localT - 16.2}
          shotDur={4.3}
          brightness={0.92}
          saturate={0.95}
        />
      )}

      {/* 20.5..27.402s: 蓝调时刻现代变电站 + 160px 「内生安全」（无黑圆圈、无英文、10% 克制绿光流线） */}
      {localT >= 20.5 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.v11_19_modern_substation_dawn_calm}
            localT={localT - 20.5}
            shotDur={6.902}
            clipDur={5.9}
            brightness={0.92}
            saturate={0.90}
          />

          {/* 顶部 1/3 洁净蓝调天空中 160px 浅瓷白「内生安全」 */}
          <div
            style={{
              position: 'absolute',
              left: SAFE_V11.left,
              right: SAFE_V11.left,
              top: 260,
              textAlign: 'center',
              opacity: OUT(invLerp(20.6, 21.6, localT)),
            }}
          >
            <div
              style={{
                fontFamily: fonts.cnSub,
                fontSize: V11_TYPE.heroEndo,
                fontWeight: V11_TYPE.weightBold,
                color: V11_PAL.dawnInk,
                letterSpacing: '0.08em',
                textShadow: '0 8px 32px rgba(10, 20, 18, 0.35)',
              }}
            >
              内生安全
            </div>
          </div>

          {/* 仅占画面 ~10% 的克制工程绿微光输电走廊线 */}
          <svg style={SVG_FULL} viewBox="0 0 1080 1920">
            <path
              d="M 96 1220 Q 540 1140 984 1220"
              fill="none"
              stroke={V11_PAL.dawnGridGreen}
              strokeWidth="4"
              opacity={0.72}
              strokeDasharray="16 14"
              strokeDashoffset={-localT * 42}
            />
          </svg>
        </div>
      )}

      <CaptionStripV11 cues={V11_ACT7_CAPTIONS} localT={localT} hiddenRanges={hiddenRanges} fonts={fonts} darkBg={isDarkBg} />
    </div>
  );
};

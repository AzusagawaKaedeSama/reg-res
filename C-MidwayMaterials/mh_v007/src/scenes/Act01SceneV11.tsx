import React from 'react';
import {
  AxisChartFrameV11,
  CaptionStripV11,
  CleanRealStage,
  ForwardPlateV11,
  FULL,
  MgTransitionV11,
  SVG_FULL,
  V11Glass,
} from '../components/V11Kit';
import {
  FontPack,
  huadongNetLoadV11,
  huadongPvCurveV11,
  huadongTotalLoadV11,
  MediaPackV11,
  SAFE_V11,
  sampleCurvePathV11,
  STEADY_NUM_STYLE,
  V11_PAL,
  V11_TYPE,
} from '../lib/tokens_v11';
import { V11_ACT1_CAPTIONS, V11_REEL } from '../lib/timeline_full_v11';
import { clamp01, invLerp, OUT } from '../lib/motion';

export const Act01SceneV11: React.FC<{
  localT: number;
  fonts: FontPack;
  media: MediaPackV11;
}> = ({ localT, fonts, media }) => {
  const dur = V11_REEL.act1Dur;
  const hiddenRanges: Array<[number, number]> = [
    [3.8, 8.3],
    [23.7, 26.3],
    [36.7, dur],
  ];

  const isDarkBg = localT < 14.3 || (localT >= 23.5 && localT < 39.3);

  return (
    <div style={FULL}>
      {/* Shot 1 (0..8.3s): 午间风光大发与零/负电价（原生 24fps 光伏不补帧） */}
      {localT < 8.3 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.v11_01_pv_midday_desert}
            localT={localT}
            shotDur={8.3}
            clipDur={6.0}
            trimIn={0.2}
            trimOut={0.2}
            zoomFrom={1.0}
            zoomTo={1.04}
            brightness={0.82}
          />
          <V11Glass
            style={{
              position: 'absolute',
              left: SAFE_V11.left,
              right: SAFE_V11.left,
              top: SAFE_V11.top + 40,
              padding: '28px 32px',
              opacity: OUT(invLerp(0.4, 1.2, localT)),
            }}
          >
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>
              部分省份现货市场
            </div>
            <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: V11_TYPE.heroNum, fontWeight: V11_TYPE.weightBold, color: V11_PAL.alertTerra, lineHeight: 1.0, ...STEADY_NUM_STYLE }}>
              -0.20
              <span style={{ fontSize: V11_TYPE.title, marginLeft: 12 }}>元/度</span>
            </div>
            <div style={{ marginTop: 14, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              零电价甚至负电价
            </div>
          </V11Glass>
        </div>
      )}

      {/* Shot 2a (8.3..14.3s): 傍晚太阳落山与晚高峰到来 */}
      {localT >= 8.3 && localT < 14.3 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.existHomeDusk}
            localT={localT - 8.3}
            shotDur={6.0}
            clipDur={5.9}
            zoomFrom={1.01}
            zoomTo={1.05}
            brightness={0.86}
          />
          <V11Glass
            style={{
              position: 'absolute',
              left: SAFE_V11.left,
              right: SAFE_V11.left,
              top: SAFE_V11.top + 40,
              padding: '24px 32px',
            }}
          >
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              傍晚 16:00 到 20:00
            </div>
            <div style={{ marginTop: 10, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.alertTerra }}>
              光伏滑落 用电冲顶
            </div>
          </V11Glass>
        </div>
      )}

      {/* Shot 2b (14.3..17.5s): 华东五省无截断净负荷曲线 (total - pv) */}
      {localT >= 14.3 && localT < 17.5 && (
        <MgTransitionV11 kind="wipe" progress={invLerp(14.3, 14.75, localT)}>
          <CleanRealStage>
            <V11Glass
              style={{
                position: 'absolute',
                left: SAFE_V11.left,
                right: SAFE_V11.left,
                top: SAFE_V11.top,
                padding: '28px 32px',
              }}
            >
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
                净负荷曲线
              </div>
              <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>
                总用电减去风光出力
              </div>
            </V11Glass>

            <svg style={SVG_FULL} viewBox="0 0 1080 1920">
              <AxisChartFrameV11 x={136} y={480} w={820} h={640} xLabel="时刻 h" yLabel="归一化功率" fonts={fonts}>
                {(() => {
                  const p = OUT(invLerp(14.5, 16.5, localT));
                  const totalPath = sampleCurvePathV11(huadongTotalLoadV11, 136, 956, 1120, 640, 1, 120, 0, 1);
                  const pvPath = sampleCurvePathV11(huadongPvCurveV11, 136, 956, 1120, 640, 1, 120, 0, 1);
                  const netPath = sampleCurvePathV11(huadongNetLoadV11, 136, 956, 1120, 640, p, 120, 0, 1);
                  return (
                    <>
                      <path d={totalPath} fill="none" stroke={V11_PAL.ink3} strokeWidth="3.5" strokeDasharray="8 8" />
                      <path d={pvPath} fill="none" stroke={V11_PAL.pvAmber} strokeWidth="4" />
                      <path d={netPath} fill="none" stroke={V11_PAL.engGreen} strokeWidth="6.5" strokeLinecap="round" />
                    </>
                  );
                })()}
              </AxisChartFrameV11>
              <text x={160} y={1210} fill={V11_PAL.ink3} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis}>虚线 总负荷</text>
              <text x={420} y={1210} fill={V11_PAL.pvAmber} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis}>橙线 光伏出力</text>
              <text x={700} y={1210} fill={V11_PAL.engGreen} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis} fontWeight={700}>绿线 净负荷</text>
            </svg>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      {/* Shot 2c (17.5..23.5s): 6s Blender 3D 多日热力图长柱运镜 */}
      {localT >= 17.5 && localT < 23.5 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.sceneT1HeatmapV6}
            localT={localT - 17.5}
            shotDur={6.0}
            clipDur={6.0}
            trimIn={0}
            trimOut={0}
            zoomFrom={1.0}
            zoomTo={1.0}
          />
          <V11Glass
            style={{
              position: 'absolute',
              left: SAFE_V11.left,
              right: SAFE_V11.left,
              top: SAFE_V11.top,
              padding: '20px 28px',
            }}
          >
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              午间富余 傍晚吃紧
            </div>
          </V11Glass>
        </div>
      )}

      {/* Shot 3 (23.5..29.5s): 调度中心实时平衡 */}
      {localT >= 23.5 && localT < 29.5 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.v11_02_dispatch_screen_live}
            localT={localT - 23.5}
            shotDur={6.0}
            clipDur={5.9}
            brightness={0.82}
          />
          <V11Glass
            style={{
              position: 'absolute',
              left: SAFE_V11.left,
              right: SAFE_V11.left,
              top: SAFE_V11.top + 40,
              padding: '26px 32px',
            }}
          >
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              发电与用电 每一秒严丝合缝
            </div>
          </V11Glass>
        </div>
      )}

      {/* Shot 4a (29.5..35.0s): 调度统筹反思 */}
      {localT >= 29.5 && localT < 35.0 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.existDispatchClean}
            localT={localT - 29.5}
            shotDur={5.5}
            clipDur={5.9}
            brightness={0.84}
          />
        </div>
      )}

      {/* Shot 4b (35.0..39.255s): 全片核心提问 */}
      {localT >= 35.0 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.v11_03_evening_city_peak}
            localT={localT - 35.0}
            shotDur={4.255}
            clipDur={5.9}
            brightness={0.78}
          />
          <V11Glass
            style={{
              position: 'absolute',
              left: SAFE_V11.left,
              right: SAFE_V11.left,
              top: 520,
              padding: '36px 32px',
              textAlign: 'center',
              opacity: clamp01(invLerp(35.2, 36.0, localT)),
            }}
          >
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink, lineHeight: 1.32 }}>
              电力平衡这道题
            </div>
            <div style={{ marginTop: 14, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.engGreen, lineHeight: 1.32 }}>
              能不能让更多人一起来解
            </div>
          </V11Glass>
        </div>
      )}

      <CaptionStripV11 cues={V11_ACT1_CAPTIONS} localT={localT} hiddenRanges={hiddenRanges} fonts={fonts} darkBg={isDarkBg} />
    </div>
  );
};

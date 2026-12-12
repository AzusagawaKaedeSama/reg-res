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
  MediaPackV11,
  SAFE_V11,
  sampleCurvePathV11,
  systemMtV11,
  V11_PAL,
  V11_TYPE,
} from '../lib/tokens_v11';
import { V11_ACT4_CAPTIONS } from '../lib/timeline_full_v11';
import { invLerp, OUT } from '../lib/motion';

export const Act04SceneV11: React.FC<{
  localT: number;
  fonts: FontPack;
  media: MediaPackV11;
}> = ({ localT, fonts, media }) => {
  const hiddenRanges: Array<[number, number]> = [
    [7.9, 10.8], // 调节责任制大字居中
    [17.9, 24.0], // 份额不同 形状相同
  ];
  const isDarkBg = localT < 7.8;

  return (
    <div style={FULL}>
      {/* 0..7.8s: 承包责任制灵感 */}
      {localT < 7.8 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_16_industrial_park_aerial} localT={localT} shotDur={7.8} clipDur={5.9} brightness={0.78} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 440, padding: '32px 34px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              承包责任制的启发
            </div>
            <div style={{ marginTop: 14, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.engGreen }}>
              交够该交的 省下归自己
            </div>
          </V11Glass>
        </div>
      )}

      {/* 7.8..10.9s: 调节责任制 */}
      {localT >= 7.8 && localT < 10.9 && (
        <CleanRealStage>
          <div style={{ ...FULL, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 180, opacity: OUT(invLerp(7.8, 8.4, localT)) }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: 84, fontWeight: V11_TYPE.weightBold, color: V11_PAL.engGreen, letterSpacing: '0.06em' }}>
              调节责任制
            </div>
            <div style={{ marginTop: 22, width: 220, height: 4, borderRadius: 2, background: V11_PAL.engGreen }} />
          </div>
        </CleanRealStage>
      )}

      {/* 10.9..17.8s: 全网普通用户叠加出标准曲线 M(t) */}
      {localT >= 10.9 && localT < 17.8 && (
        <MgTransitionV11 kind="wipe" progress={invLerp(10.9, 11.35, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
                全网标准用电曲线 M(t)
              </div>
              <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2 }}>
                所有人真实用电叠加出的形状
              </div>
            </V11Glass>
            <svg style={SVG_FULL} viewBox="0 0 1080 1920">
              <AxisChartFrameV11 x={136} y={480} w={820} h={620} xLabel="时刻 h" yLabel="标准轮廓 M(t)" fonts={fonts}>
                {(() => {
                  const p = OUT(invLerp(11.4, 15.8, localT));
                  const d = sampleCurvePathV11(systemMtV11, 136, 956, 1100, 620, p, 120, 0, 1);
                  return <path d={d} fill="none" stroke={V11_PAL.engGreen} strokeWidth="7" strokeLinecap="round" />;
                })()}
              </AxisChartFrameV11>
            </svg>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      {/* 17.8..29.3s (690f exact): 竖向 9:16 水晶三棱镜分光 + 顶部唯一「份额不同 形状相同」 */}
      {localT >= 17.8 && localT < 29.3 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.sceneBPrismSplitV6}
            localT={localT - 17.8}
            shotDur={11.5}
            clipDur={11.5}
            trimIn={0}
            trimOut={0}
            zoomFrom={1.0}
            zoomTo={1.0}
          />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 130, padding: '20px 30px', textAlign: 'center' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              份额不同 形状相同
            </div>
          </V11Glass>
          {/* 清晰 #2F3A36 M(t) 标签，与 40%/35%/25% 左对齐并留出安全间距 */}
          <div
            style={{
              position: 'absolute',
              left: 88,
              top: 262,
              padding: '4px 10px',
              background: 'rgba(235, 238, 235, 0.94)',
              borderRadius: 6,
              fontFamily: fonts.cnSub,
              fontSize: 34,
              fontWeight: 700,
              color: '#2F3A36',
              opacity: 0.92,
            }}
          >
            M(t)
          </div>
        </div>
      )}

      {/* 29.3..35.8s (390f exact): 标准集装箱互换 + 电力互替品 */}
      {localT >= 29.3 && localT < 35.8 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.sceneB2ContainersV6}
            localT={localT - 29.3}
            shotDur={6.5}
            clipDur={6.5}
            trimIn={0}
            trimOut={0}
            zoomFrom={1.0}
            zoomTo={1.0}
          />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.engGreen }}>
              电力互替品
            </span>
            <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>
              标准外形 直接互换
            </span>
          </V11Glass>
        </div>
      )}

      {/* 35.8..51.539s: 替量（面积）+ 调量（总量为零的曲线整形服务）回扣叠加 */}
      {localT >= 35.8 && (
        <MgTransitionV11 kind="sweep" progress={invLerp(35.8, 36.25, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: localT < 42.5 ? V11_PAL.thermalBlue : V11_PAL.engGreen }}>
                {localT < 42.5 ? '替量 围出总电量' : '调量 全周期总电量为零'}
              </div>
              <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2 }}>
                {localT < 42.5 ? '体现能量本身的价值' : '把富余时段功率挪向紧缺时段'}
              </div>
            </V11Glass>

            <svg style={SVG_FULL} viewBox="0 0 1080 1920">
              <defs>
                <marker id="v11-arr-down" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
                  <path d="M 0 1 L 9 5 L 0 9 z" fill={V11_PAL.alertTerra} />
                </marker>
                <marker id="v11-arr-up" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
                  <path d="M 0 1 L 9 5 L 0 9 z" fill={V11_PAL.engGreen} />
                </marker>
              </defs>
              <AxisChartFrameV11 x={136} y={480} w={820} h={620} xLabel="时刻 h" yLabel="功率 MW" fonts={fonts}>
                {(() => {
                  const targetD = sampleCurvePathV11(systemMtV11, 136, 956, 1100, 620, 1, 120, 0, 1);
                  const flatFn = (u: number) => 0.56 + 0.04 * Math.sin(u * Math.PI * 2);
                  const shift = OUT(invLerp(44.5, 49.0, localT));
                  const curFn = (u: number) => flatFn(u) * (1 - shift) + systemMtV11(u) * shift;
                  const curD = sampleCurvePathV11(curFn, 136, 956, 1100, 620, 1, 120, 0, 1);
                  return (
                    <>
                      <path d={`${targetD} L956,1100 L136,1100 Z`} fill={V11_PAL.engGreenSoft} />
                      <path d={targetD} fill="none" stroke={V11_PAL.engGreen} strokeWidth="6" strokeDasharray="10 8" />
                      <path d={curD} fill="none" stroke={V11_PAL.thermalBlue} strokeWidth="6" strokeLinecap="round" />
                      {localT >= 43.0 && (
                        <>
                          <path d="M 540 760 L 540 870" stroke={V11_PAL.alertTerra} strokeWidth="5" markerEnd="url(#v11-arr-down)" />
                          <path d="M 760 850 L 760 660" stroke={V11_PAL.engGreen} strokeWidth="5" markerEnd="url(#v11-arr-up)" />
                        </>
                      )}
                    </>
                  );
                })()}
              </AxisChartFrameV11>
            </svg>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      <CaptionStripV11 cues={V11_ACT4_CAPTIONS} localT={localT} hiddenRanges={hiddenRanges} fonts={fonts} darkBg={isDarkBg} />
    </div>
  );
};

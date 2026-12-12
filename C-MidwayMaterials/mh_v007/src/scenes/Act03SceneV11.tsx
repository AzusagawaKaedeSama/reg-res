import React from 'react';
import {
  AxisChartFrameV11,
  CaptionStripV11,
  CleanRealStage,
  EntityIconV11,
  ForwardPlateV11,
  FULL,
  MgTransitionV11,
  SVG_FULL,
  V11Glass,
} from '../components/V11Kit';
import { FontPack, MediaPackV11, SAFE_V11, STEADY_NUM_STYLE, V11_PAL, V11_TYPE } from '../lib/tokens_v11';
import { V11_ACT3_CAPTIONS } from '../lib/timeline_full_v11';
import { invLerp, OUT } from '../lib/motion';

export const Act03SceneV11: React.FC<{
  localT: number;
  fonts: FontPack;
  media: MediaPackV11;
}> = ({ localT, fonts, media }) => {
  const hiddenRanges: Array<[number, number]> = [
    [37.1, 40.4], // 144px +100 与 20+60+20 比例条同屏
  ];

  // Top 40% 俯视循环槽位 (22.0..44.2s) 复用同一 8.0s 无缝俯视环绕的局部前向切片
  const overT = localT >= 22.0 ? (localT - 22.0) % 8.0 : 0;

  return (
    <div style={FULL}>
      {/* 0..4.5s: 渐进式披露 1 — 三主体极简示意图 */}
      {localT < 4.5 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              两台发电机的小例子
            </div>
          </V11Glass>

          <svg style={SVG_FULL} viewBox="0 0 1080 1920">
            <path d="M 280 650 L 280 910 L 440 910" fill="none" stroke={V11_PAL.thermalBlue} strokeWidth="4" strokeDasharray="8 8" />
            <path d="M 800 650 L 800 910 L 640 910" fill="none" stroke={V11_PAL.pvAmber} strokeWidth="4" strokeDasharray="8 8" />
          </svg>

          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, top: 470, width: 360, padding: '24px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}><EntityIconV11 kind="thermal" size={64} color={V11_PAL.thermalBlue} /></div>
            <div style={{ marginTop: 12, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>1 号机</div>
            <div style={{ marginTop: 6, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2, ...STEADY_NUM_STYLE }}>峰 100 / 谷 50</div>
          </V11Glass>

          <V11Glass style={{ position: 'absolute', right: SAFE_V11.left, top: 470, width: 360, padding: '24px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}><EntityIconV11 kind="thermal" size={64} color={V11_PAL.pvAmber} /></div>
            <div style={{ marginTop: 12, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>2 号机</div>
            <div style={{ marginTop: 6, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2, ...STEADY_NUM_STYLE }}>峰 100 / 谷 50</div>
          </V11Glass>

          <V11Glass style={{ position: 'absolute', left: 320, right: 320, top: 830, padding: '24px', textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center' }}><EntityIconV11 kind="user" size={64} color={V11_PAL.engGreen} /></div>
            <div style={{ marginTop: 10, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>用户需求</div>
            <div style={{ marginTop: 6, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.engGreen, fontWeight: 700, ...STEADY_NUM_STYLE }}>峰 200 谷 100</div>
          </V11Glass>
        </CleanRealStage>
      )}

      {/* 4.5..22.0s (1050f exact): 1:1 60fps Blender 双汽轮机动态演示 */}
      {localT >= 4.5 && localT < 22.0 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.sceneATwinTurbineV6}
            localT={localT - 4.5}
            shotDur={17.5}
            clipDur={17.5}
            trimIn={0}
            trimOut={0}
            zoomFrom={1.0}
            zoomTo={1.0}
          />
          {localT >= 10.8 && (
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '20px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightBold, color: V11_PAL.pvAmber, ...STEADY_NUM_STYLE }}>
                2# 爬坡 80→30
              </span>
              <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightBold, color: V11_PAL.thermalBlue, ...STEADY_NUM_STYLE }}>
                1# 补位 110 / 40
              </span>
            </V11Glass>
          )}
        </div>
      )}

      {/* 22.0..44.2s: 上部 40% 无缝 62° 俯视 + 下部单镜单图渐进式披露 */}
      {localT >= 22.0 && localT < 44.2 && (
        <CleanRealStage>
          <div style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 150, height: 500, borderRadius: 20, overflow: 'hidden', border: `1px solid ${V11_PAL.surfaceGlassStroke}` }}>
            <ForwardPlateV11
              asset={media.sceneAOverviewLoopV6}
              localT={overT}
              shotDur={8.0}
              clipDur={8.0}
              trimIn={0}
              trimOut={0}
              zoomFrom={1.0}
              zoomTo={1.0}
            />
          </div>

          {/* 镜 1 (22.0..29.5s): 实际发电成本只多 20 */}
          {localT < 29.5 && (
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 690, padding: '32px 34px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>
                两机一增一减 物理成本变化
              </div>
              <div style={{ marginTop: 14, fontFamily: fonts.cnSub, fontSize: V11_TYPE.heroNum, fontWeight: V11_TYPE.weightBold, color: V11_PAL.engGreen, lineHeight: 1.0, ...STEADY_NUM_STYLE }}>
                +20
              </div>
              <div style={{ marginTop: 18, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
                系统实际发电成本仅多花 20
              </div>
            </V11Glass>
          )}

          {/* 镜 2 (29.5..37.1s): 统一边际电价下的峰谷结算图 */}
          {localT >= 29.5 && localT < 37.1 && (
            <MgTransitionV11 kind="wipe" progress={invLerp(29.5, 29.9, localT)}>
              <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 690, height: 700, padding: '26px 30px' }}>
                <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
                  按小时统一边际定价结算
                </div>
                <svg width="820" height="540" viewBox="0 0 820 540" style={{ marginTop: 18 }}>
                  <AxisChartFrameV11 x={70} y={50} w={710} h={390} xLabel="时段" yLabel="边际电价变化" xTicks={['高峰 200份', '低谷 100份']} fonts={fonts}>
                    <rect x={140} y={110} width={180} height={330} rx={10} fill={V11_PAL.alertTerra} opacity={0.86} />
                    <text x={230} y={92} textAnchor="middle" fill={V11_PAL.alertTerra} fontFamily={fonts.cnSub} fontSize={V11_TYPE.body} fontWeight={700} style={STEADY_NUM_STYLE}>
                      +1×200 = +200
                    </text>
                    <rect x={490} y={275} width={180} height={165} rx={10} fill={V11_PAL.engGreen} opacity={0.84} />
                    <text x={580} y={255} textAnchor="middle" fill={V11_PAL.engGreen} fontFamily={fonts.cnSub} fontSize={V11_TYPE.body} fontWeight={700} style={STEADY_NUM_STYLE}>
                      -1×100 = -100
                    </text>
                  </AxisChartFrameV11>
                </svg>
              </V11Glass>
            </MgTransitionV11>
          )}

          {/* 镜 3 (37.1..44.2s): 唯一 144px 焦点 + 20+60+20 严格等比例堆叠条 */}
          {localT >= 37.1 && (
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 690, padding: '32px 34px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2 }}>
                一进一出 用户净多付
              </div>
              <div style={{ marginTop: 6, fontFamily: fonts.cnSub, fontSize: V11_TYPE.heroNum, fontWeight: V11_TYPE.weightBold, color: V11_PAL.alertTerra, lineHeight: 1.0, ...STEADY_NUM_STYLE }}>
                +100
              </div>
              {/* 20 : 60 : 20 严格按比例分块 */}
              <div style={{ marginTop: 28, display: 'flex', height: 64, borderRadius: 12, overflow: 'hidden', border: `1px solid ${V11_PAL.hairline}` }}>
                <div style={{ flex: 20, background: V11_PAL.engGreenSoft, color: V11_PAL.engGreen, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.cnSub, fontSize: V11_TYPE.axis, fontWeight: 700, ...STEADY_NUM_STYLE }}>
                  成本 +20
                </div>
                <div style={{ flex: 60, background: V11_PAL.thermalSoft, color: V11_PAL.thermalBlue, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.cnSub, fontSize: V11_TYPE.axis, fontWeight: 700, ...STEADY_NUM_STYLE }}>
                  1# 多赚 +60
                </div>
                <div style={{ flex: 20, background: V11_PAL.pvSoft, color: V11_PAL.pvAmber, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: fonts.cnSub, fontSize: V11_TYPE.axis, fontWeight: 700, ...STEADY_NUM_STYLE }}>
                  2# +20
                </div>
              </div>
            </V11Glass>
          )}
        </CleanRealStage>
      )}

      {/* 44.2..51.841s: 痛点收束 */}
      {localT >= 44.2 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 470, padding: '42px 36px', textAlign: 'center', opacity: OUT(invLerp(44.2, 45.0, localT)) }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink, lineHeight: 1.38 }}>
              调节变慢反而不亏甚至<span style={{ color: V11_PAL.alertTerra }}>多赚</span>
            </div>
            <div style={{ marginTop: 22, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink, lineHeight: 1.38 }}>
              调节缺口由全体用户兜底
            </div>
          </V11Glass>
        </CleanRealStage>
      )}

      <CaptionStripV11 cues={V11_ACT3_CAPTIONS} localT={localT} hiddenRanges={hiddenRanges} fonts={fonts} />
    </div>
  );
};

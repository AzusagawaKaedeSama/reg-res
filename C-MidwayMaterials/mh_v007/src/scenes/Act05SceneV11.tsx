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
import {
  diffAreaPathV11,
  FontPack,
  huadongPvCurveV11,
  MediaPackV11,
  pvBalancedTargetV11,
  SAFE_V11,
  sampleCurvePathV11,
  STEADY_NUM_STYLE,
  systemMtV11,
  V11_PAL,
  V11_TYPE,
} from '../lib/tokens_v11';
import { V11_ACT5_CAPTIONS } from '../lib/timeline_full_v11';
import { invLerp, OUT } from '../lib/motion';

export const Act05SceneV11: React.FC<{
  localT: number;
  fonts: FontPack;
  media: MediaPackV11;
}> = ({ localT, fonts, media }) => {
  const hiddenRanges: Array<[number, number]> = [[20.8, 23.1]];
  const isDarkBg = localT >= 23.2 && localT < 29.5;

  return (
    <div style={FULL}>
      {/* 0..15.4s: 调节责任制重算两台发电机 */}
      {localT < 15.4 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              按 2:1 标准形状交付
            </div>
            <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2 }}>
              2 号机向 1 号机购买调量补齐缺口
            </div>
          </V11Glass>

          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 440, padding: '30px 32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <EntityIconV11 kind="thermal" size={54} color={V11_PAL.pvAmber} />
                <div>
                  <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>2 号机</div>
                  <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.alertTerra }}>购调量 缺口自付</div>
                </div>
              </div>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.engGreen }}>→</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <EntityIconV11 kind="thermal" size={54} color={V11_PAL.thermalBlue} />
                <div>
                  <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>1 号机</div>
                  <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.engGreen }}>卖调量 正当增收</div>
                </div>
              </div>
            </div>
          </V11Glass>
        </CleanRealStage>
      )}

      {/* 15.4..23.2s: 用户多付从 100 降到 56 */}
      {localT >= 15.4 && localT < 23.2 && (
        <MgTransitionV11 kind="wipe" progress={invLerp(15.4, 15.85, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 380, padding: '36px 34px', textAlign: 'center' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2 }}>
                用户净多付电费变化
              </div>
              <div style={{ marginTop: 12, fontFamily: fonts.cnSub, fontSize: V11_TYPE.heroNum, fontWeight: V11_TYPE.weightBold, color: V11_PAL.engGreen, lineHeight: 1.0, ...STEADY_NUM_STYLE }}>
                100 → 56
              </div>
              <div style={{ marginTop: 22, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>
                2 号机从多赚 20 转为微亏
              </div>
            </V11Glass>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      {/* 23.2..29.5s: 光伏原生 24fps 全屏实景（不补帧、不分屏） */}
      {localT >= 23.2 && localT < 29.5 && (
        <ForwardPlateV11 asset={media.existPvCleanNative} localT={localT - 23.2} shotDur={6.3} clipDur={5.9} brightness={0.86} />
      )}

      {/* 29.5..38.2s: 光伏单峰 vs 严格面积守恒目标曲线 */}
      {localT >= 29.5 && localT < 38.2 && (
        <MgTransitionV11 kind="wipe" progress={invLerp(29.5, 29.95, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
                光伏单峰与调节缺口
              </div>
              <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2 }}>
                午间多发与傍晚缺口面积严格守恒
              </div>
            </V11Glass>

            <svg style={SVG_FULL} viewBox="0 0 1080 1920">
              <AxisChartFrameV11 x={136} y={480} w={820} h={620} xLabel="时刻 h" yLabel="归一化出力" fonts={fonts}>
                {(() => {
                  const p = OUT(invLerp(30.0, 34.0, localT));
                  const pvD = sampleCurvePathV11(huadongPvCurveV11, 136, 956, 1100, 620, 1, 120, 0, 0.72);
                  const tgtD = sampleCurvePathV11(pvBalancedTargetV11, 136, 956, 1100, 620, p, 120, 0, 0.72);
                  const surpArea = diffAreaPathV11(huadongPvCurveV11, pvBalancedTargetV11, 'pos', 136, 956, 1100, 620, 120, 0, 0.72);
                  const defArea = diffAreaPathV11(huadongPvCurveV11, pvBalancedTargetV11, 'neg', 136, 956, 1100, 620, 120, 0, 0.72);
                  return (
                    <>
                      <path d={surpArea} fill={V11_PAL.pvSoft} />
                      <path d={defArea} fill={V11_PAL.alertSoft} />
                      <path d={pvD} fill="none" stroke={V11_PAL.pvAmber} strokeWidth="5.5" />
                      <path d={tgtD} fill="none" stroke={V11_PAL.engGreen} strokeWidth="6" strokeDasharray="10 8" />
                    </>
                  );
                })()}
              </AxisChartFrameV11>
              <text x={220} y={1210} fill={V11_PAL.pvAmber} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis} fontWeight={700}>实线 光伏原始出力</text>
              <text x={580} y={1210} fill={V11_PAL.engGreen} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis} fontWeight={700}>虚线 互替品标准</text>
            </svg>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      {/* 38.2..47.0s: 责任明确后的三条自由比价路径 */}
      {localT >= 38.2 && localT < 47.0 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              哪条便宜走哪条
            </div>
          </V11Glass>

          {[
            { y: 420, icon: 'storage' as const, title: '自己配建储能', sub: '把午间电量存到傍晚' },
            { y: 630, icon: 'vpp' as const, title: '市场购买调量', sub: '向灵活资源买整形服务' },
            { y: 840, icon: 'thermal' as const, title: '与其他电源打捆', sub: '风光水火协同交付' },
          ].map((item) => (
            <V11Glass key={item.title} style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: item.y, padding: '26px 32px', display: 'flex', alignItems: 'center', gap: 24 }}>
              <EntityIconV11 kind={item.icon} size={58} />
              <div>
                <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>{item.title}</div>
                <div style={{ marginTop: 6, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2 }}>{item.sub}</div>
              </div>
            </V11Glass>
          ))}
        </CleanRealStage>
      )}

      {/* 47.0..62.362s: 三类市场角色与各自曲线 */}
      {localT >= 47.0 && (
        <MgTransitionV11 kind="sweep" progress={invLerp(47.0, 47.45, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
                三类清晰的市场角色
              </div>
            </V11Glass>

            {[
              { y: 390, kind: 'user' as const, role: '普通用电主体', desc: '购买互替品 稳定用电', color: V11_PAL.ink },
              { y: 630, kind: 'thermal' as const, role: '供电主体', desc: '交付替量 余力可售调量', color: V11_PAL.thermalBlue },
              { y: 870, kind: 'storage' as const, role: '调节主体', desc: '净电量零 专职产出调量', color: V11_PAL.engGreen },
            ].map((row, idx) => (
              <V11Glass key={row.role} style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: row.y, padding: '24px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <EntityIconV11 kind={row.kind} size={52} color={row.color} />
                  <div>
                    <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: row.color }}>{row.role}</div>
                    <div style={{ marginTop: 4, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink2 }}>{row.desc}</div>
                  </div>
                </div>
                <svg width="160" height="72" viewBox="0 0 160 72">
                  <path
                    d={
                      idx === 2
                        ? 'M 6 36 C 35 66, 60 66, 80 36 C 100 6, 125 6, 154 36'
                        : sampleCurvePathV11(systemMtV11, 6, 154, 66, 56, 1, 32, 0, 1)
                    }
                    fill="none"
                    stroke={row.color}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                  />
                </svg>
              </V11Glass>
            ))}
          </CleanRealStage>
        </MgTransitionV11>
      )}

      <CaptionStripV11 cues={V11_ACT5_CAPTIONS} localT={localT} hiddenRanges={hiddenRanges} fonts={fonts} darkBg={isDarkBg} />
    </div>
  );
};

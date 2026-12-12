import React from 'react';
import {
  AxisChartFrameV11,
  CaptionStripV11,
  CleanRealStage,
  EntityIconV11,
  ForwardPlateV11,
  FULL,
  MgTransitionV11,
  PolicyOpticalLoupeV11,
  SVG_FULL,
  V11Glass,
} from '../components/V11Kit';
import {
  CHINA_WIND_PV_DATA_V11,
  FontPack,
  MediaPackV11,
  SAFE_V11,
  STEADY_NUM_STYLE,
  V11_PAL,
  V11_TYPE,
} from '../lib/tokens_v11';
import { V11_ACT2_CAPTIONS } from '../lib/timeline_full_v11';
import { invLerp, OUT } from '../lib/motion';

export const Act02SceneV11: React.FC<{
  localT: number;
  fonts: FontPack;
  media: MediaPackV11;
}> = ({ localT, fonts, media }) => {
  const hiddenRanges: Array<[number, number]> = [
    [21.0, 29.4], // 政策放大镜阶段大字已展示年份与要点
    [70.7, 74.1], // 72px 设问同屏不重复
  ];
  const isDarkBg =
    localT < 5.5 ||
    (localT >= 11.2 && localT < 21.0) ||
    (localT >= 34.8 && localT < 91.549);

  return (
    <div style={FULL}>
      {/* 0..5.5s: 现行电价机制实景切入 */}
      {localT < 5.5 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.v11_08_substation_transformer_bay}
            localT={localT}
            shotDur={5.5}
            brightness={0.86}
          />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              现行电价是如何形成的
            </div>
          </V11Glass>
        </div>
      )}

      {/* 5.5..11.2s: 离散时段集中出清边际电价图 */}
      {localT >= 5.5 && localT < 11.2 && (
        <MgTransitionV11 kind="wipe" progress={invLerp(5.5, 5.95, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
                分时段统一出清边际电价
              </div>
              <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>
                每个独立时段按最高中标价统一结算
              </div>
            </V11Glass>
            <svg style={SVG_FULL} viewBox="0 0 1080 1920">
              <AxisChartFrameV11 x={136} y={480} w={820} h={580} xLabel="独立时段" yLabel="边际电价 元/MWh" xTicks={['0h', '6h', '12h', '18h', '24h']} fonts={fonts}>
                {[280, 260, 310, 390, 420, 360, 290, 240, 320, 480, 520, 380].map((v, i) => {
                  const p = OUT(invLerp(5.8 + i * 0.14, 6.4 + i * 0.14, localT));
                  const bh = (v / 600) * 560 * p;
                  const bx = 148 + i * 66;
                  const isPeak = v >= 450;
                  return (
                    <rect
                      key={i}
                      x={bx}
                      y={1060 - bh}
                      width={48}
                      height={bh}
                      rx={6}
                      fill={isPeak ? V11_PAL.alertTerra : V11_PAL.engGreen}
                      opacity={isPeak ? 0.88 : 0.78}
                    />
                  );
                })}
              </AxisChartFrameV11>
            </svg>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      {/* 11.2..21.0s: 煤电气电时代背景（全屏无分屏） */}
      {localT >= 11.2 && localT < 21.0 && (
        <div style={FULL}>
          <ForwardPlateV11
            asset={media.existThermalPlant}
            localT={localT - 11.2}
            shotDur={9.8}
            clipDur={10.0}
            brightness={0.86}
          />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              煤电与气电主导的时代
            </div>
            <div style={{ marginTop: 8, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>
              出力可控 调节充裕
            </div>
          </V11Glass>
        </div>
      )}

      {/* 21.0..24.4s (204f): 真实官网截图 1 — 2015 中发9号文 + 1.85x 光学放大镜 */}
      {localT >= 21.0 && localT < 24.4 && (
        <PolicyOpticalLoupeV11
          src={media.policy2015Doc9}
          docYear="2015"
          docTitle="中发〔2015〕9 号文"
          highlightLine="深化电力体制改革 稳步推进现货市场"
          fx={0.38}
          fy={0.27}
          localF={(localT - 21.0) * 60}
          durF={204}
          fonts={fonts}
        />
      )}

      {/* 24.4..26.9s (150f): 真实官网截图 2 — 2017 发改办能源1453号 */}
      {localT >= 24.4 && localT < 26.9 && (
        <PolicyOpticalLoupeV11
          src={media.policy2017Doc1453}
          docYear="2017"
          docTitle="发改办能源〔2017〕1453 号"
          highlightLine="启动首批 8 个地区电力现货市场试点"
          fx={0.38}
          fy={0.61}
          localF={(localT - 24.4) * 60}
          durF={150}
          fonts={fonts}
        />
      )}

      {/* 26.9..29.4s (150f): 真实官网截图 3 — 2023 山西/广东正式运行 */}
      {localT >= 26.9 && localT < 29.4 && (
        <PolicyOpticalLoupeV11
          src={media.policy2023Formal}
          docYear="2023"
          docTitle="国家能源局正式运行报道"
          highlightLine="山西 广东现货市场率先转入正式运行"
          fx={0.64}
          fy={0.56}
          localF={(localT - 26.9) * 60}
          durF={150}
          fonts={fonts}
        />
      )}

      {/* 29.4..34.8s: 2015-2025 风电光伏装机实证柱状图 1.7 -> 18.4 亿千瓦 */}
      {localT >= 29.4 && localT < 34.8 && (
        <MgTransitionV11 kind="sweep" progress={invLerp(29.4, 29.9, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px', display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
                十年风光装机跃升
              </div>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.engGreen, ...STEADY_NUM_STYLE }}>
                1.7 → 18.4 亿千瓦
              </div>
            </V11Glass>

            <svg style={SVG_FULL} viewBox="0 0 1080 1920">
              <AxisChartFrameV11 x={136} y={480} w={820} h={640} xLabel="年份" yLabel="装机容量 亿千瓦" xTicks={['2015', '2018', '2021', '2023', '2025']} fonts={fonts}>
                {CHINA_WIND_PV_DATA_V11.map((row, idx) => {
                  const p = OUT(invLerp(29.7 + idx * 0.18, 30.5 + idx * 0.18, localT));
                  const hTot = (row.total / 20.0) * 620 * p;
                  const hWind = (row.wind / 20.0) * 620 * p;
                  const hPv = hTot - hWind;
                  const bx = 152 + idx * 72;
                  return (
                    <g key={row.year}>
                      <rect x={bx} y={1120 - hWind} width={44} height={hWind} rx={4} fill={V11_PAL.engGreen} />
                      <rect x={bx} y={1120 - hTot} width={44} height={hPv} rx={4} fill={V11_PAL.pvAmber} />
                    </g>
                  );
                })}
              </AxisChartFrameV11>
              <text x={240} y={1220} fill={V11_PAL.engGreen} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis} fontWeight={700}>绿柱 风电</text>
              <text x={520} y={1220} fill={V11_PAL.pvAmber} fontFamily={fonts.cnSub} fontSize={V11_TYPE.axis} fontWeight={700}>橙柱 光伏</text>
            </svg>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      {/* 34.8..40.9s: 风光大规模并网与现货同步交织（全屏） */}
      {localT >= 34.8 && localT < 40.9 && (
        <ForwardPlateV11 asset={media.v11_06_wind_curtailment_hill} localT={localT - 34.8} shotDur={6.1} brightness={0.86} />
      )}

      {/* 40.9..46.0s: 弃风弃光与调节需求放大 */}
      {localT >= 40.9 && localT < 46.0 && (
        <ForwardPlateV11 asset={media.existWindCurtail} localT={localT - 40.9} shotDur={5.1} brightness={0.85} />
      )}

      {/* 46.0..51.6s: 网架输送约束 */}
      {localT >= 46.0 && localT < 51.6 && (
        <ForwardPlateV11 asset={media.existPylonCorridor} localT={localT - 46.0} shotDur={5.6} brightness={0.84} />
      )}

      {/* 51.6..59.5s: 现行规则痛点 — 只给度电定价，没法为调节定价 */}
      {localT >= 51.6 && localT < 59.5 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_07_smart_meter_cabinet} localT={localT - 51.6} shotDur={7.9} clipDur={5.9} brightness={0.74} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 440, padding: '32px 34px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              只给每一度电定价
            </div>
            <div style={{ marginTop: 18, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.alertTerra }}>
              缺少调节责任与调节定价
            </div>
          </V11Glass>
        </div>
      )}

      {/* 59.5..66.0s: 储能快剪 1/4 — 午间存电 傍晚放电 */}
      {localT >= 59.5 && localT < 66.0 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.existStoragePark} localT={localT - 59.5} shotDur={6.5} brightness={0.86} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.engGreen }}>
              储能 午存晚放抹平起伏
            </div>
          </V11Glass>
        </div>
      )}

      {/* 66.0..74.1s: 储能快剪 2/4 — 为什么好用却利用率偏低 */}
      {localT >= 66.0 && localT < 74.1 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_04_bess_station_dusk} localT={localT - 66.0} shotDur={8.1} clipDur={5.9} brightness={0.72} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 470, padding: '36px 32px', textAlign: 'center' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink, lineHeight: 1.35 }}>
              为什么这么好用的储能
            </div>
            <div style={{ marginTop: 14, fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.alertTerra, lineHeight: 1.35 }}>
              很多地方利用率却偏低
            </div>
          </V11Glass>
        </div>
      )}

      {/* 74.1..82.5s: 储能快剪 3/4 — 台区储能 vs 用户侧储能目标分化 */}
      {localT >= 74.1 && localT < 82.5 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_05_factory_rooftop_pv} localT={localT - 74.1} shotDur={8.4} clipDur={5.9} brightness={0.75} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 380, padding: '30px 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <EntityIconV11 kind="storage" size={54} color={V11_PAL.engGreen} />
              <div>
                <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>台区储能</div>
                <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>主要服务配网防过载</div>
              </div>
            </div>
            <div style={{ height: 1, background: V11_PAL.hairline, margin: '22px 0' }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <EntityIconV11 kind="factory" size={54} color={V11_PAL.factoryViolet} />
              <div>
                <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>用户侧储能</div>
                <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: V11_TYPE.weightMed, color: V11_PAL.ink2 }}>主要盯着峰谷价差回本</div>
              </div>
            </div>
          </V11Glass>
        </div>
      )}

      {/* 82.5..91.549s: 储能快剪 4/4 — 缺少清晰信号与稳定回报 */}
      {localT >= 82.5 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_09_ev_charging_plaza} localT={localT - 82.5} shotDur={9.049} clipDur={5.9} brightness={0.78} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 480, padding: '28px 32px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: V11_TYPE.weightBold, color: V11_PAL.ink }}>
              缺价格信号 难稳回报
            </div>
          </V11Glass>
        </div>
      )}

      <CaptionStripV11 cues={V11_ACT2_CAPTIONS} localT={localT} hiddenRanges={hiddenRanges} fonts={fonts} darkBg={isDarkBg} />
    </div>
  );
};

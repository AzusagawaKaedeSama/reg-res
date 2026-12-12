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
  CONGESTION_AFTER_V11,
  CONGESTION_BEFORE_V11,
  FontPack,
  MediaPackV11,
  SAFE_V11,
  STEADY_NUM_STYLE,
  V11_PAL,
  V11_TYPE,
} from '../lib/tokens_v11';
import { V11_ACT6_CAPTIONS } from '../lib/timeline_full_v11';
import { invLerp, OUT } from '../lib/motion';

/** Act 6 (dur=106.502s): 27 段高节奏快剪 (2.5-4.5s/镜)，零分屏，仅硬切+擦除/扫光 */
export const Act06SceneV11: React.FC<{
  localT: number;
  fonts: FontPack;
  media: MediaPackV11;
}> = ({ localT, fonts, media }) => {
  const isDarkBg =
    (localT >= 4.5 && localT < 17.3) ||
    (localT >= 21.5 && localT < 40.7) ||
    (localT >= 59.7 && localT < 74.8);

  return (
    <div style={FULL}>
      {/* Cut 1 (0..4.5s): 行业落地 真实变化（CleanRealStage 动效开场，无胶囊框，零素材复用） */}
      {localT < 4.5 && (
        <CleanRealStage>
          <div style={{ ...FULL, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingBottom: 180, opacity: OUT(invLerp(0.0, 0.7, localT)) }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>
              放到具体行业里
            </div>
            <div style={{ marginTop: 16, fontFamily: fonts.cnSub, fontSize: 72, fontWeight: 700, color: V11_PAL.engGreen }}>
              变化直接落地
            </div>
          </div>
        </CleanRealStage>
      )}

      {/* Cut 2 (4.5..10.3s): 火电灵活性改造出售调量 */}
      {localT >= 4.5 && localT < 10.3 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_17_grid_operator_console} localT={localT - 4.5} shotDur={5.8} brightness={0.80} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>火电 按贡献算账</div>
            <div style={{ marginTop: 6, fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.engGreen }}>爬坡能力直接出售调量</div>
          </V11Glass>
        </div>
      )}

      {/* Cut 3 (10.3..17.3s): 独立储能固定两充两放 -> 现货剧烈波动 */}
      {localT >= 10.3 && localT < 17.3 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.existStorageBess} localT={localT - 10.3} shotDur={7.0} clipDur={5.9} brightness={0.82} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>独立储能 告别赌行情</div>
          </V11Glass>
        </div>
      )}

      {/* Cut 4 (17.3..21.5s): 现货波动曲线快闪 */}
      {localT >= 17.3 && localT < 21.5 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.alertTerra }}>现货价差剧烈起伏</div>
          </V11Glass>
          <svg style={SVG_FULL} viewBox="0 0 1080 1920">
            <AxisChartFrameV11 x={136} y={480} w={820} h={520} xLabel="现货时段" yLabel="电价波动" fonts={fonts}>
              <path
                d="M 136 820 L 230 620 L 320 910 L 410 580 L 500 940 L 600 610 L 700 880 L 820 560 L 956 790"
                fill="none"
                stroke={V11_PAL.alertTerra}
                strokeWidth="6"
                strokeLinejoin="round"
              />
            </AxisChartFrameV11>
          </svg>
        </CleanRealStage>
      )}

      {/* Cut 5..7 (21.5..30.3s): 储能三条稳定变现通道快剪 */}
      {localT >= 21.5 && localT < 25.0 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_14_vpp_aggregation_hub} localT={localT - 21.5} shotDur={3.5} brightness={0.82} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '20px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.engGreen }}>配合光伏 削峰填谷</div>
          </V11Glass>
        </div>
      )}
      {localT >= 25.0 && localT < 30.3 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_13_commercial_hvac_chiller} localT={localT - 25.0} shotDur={5.3} brightness={0.82} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '20px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.engGreen }}>响应配网 与园区负荷互补</div>
          </V11Glass>
        </div>
      )}

      {/* Cut 8..10 (30.3..40.7s): 水电 + 工厂排班复杂约束快剪 */}
      {localT >= 30.3 && localT < 34.5 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.existHydroDam} localT={localT - 30.3} shotDur={4.2} brightness={0.85} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '20px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>水电 兼顾防洪灌溉航运</div>
          </V11Glass>
        </div>
      )}
      {localT >= 34.5 && localT < 37.5 && (
        <ForwardPlateV11 asset={media.existFactoryShift} localT={localT - 34.5} shotDur={3.0} brightness={0.84} />
      )}
      {localT >= 37.5 && localT < 40.7 && (
        <ForwardPlateV11 asset={media.v11_12_cnc_workshop_shift} localT={localT - 37.5} shotDur={3.2} brightness={0.84} />
      )}

      {/* Cut 11..13 (40.7..49.6s): 多元主体约束 -> 只考核对外交付曲线 */}
      {localT >= 40.7 && localT < 49.6 && (
        <MgTransitionV11 kind="wipe" progress={invLerp(40.7, 41.1, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>
                {localT < 43.8 ? '复杂内部约束 难塞进统一调度' : '只考核对外交付曲线'}
              </div>
            </V11Glass>
            <div style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 430, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
              {[
                { kind: 'hydro' as const, label: '水库防洪约束' },
                { kind: 'storage' as const, label: '电芯循环寿命' },
                { kind: 'factory' as const, label: '产线订单排班' },
                { kind: 'vpp' as const, label: '商业机密自留' },
              ].map((it) => (
                <V11Glass key={it.label} style={{ padding: '26px', display: 'flex', alignItems: 'center', gap: 16 }}>
                  <EntityIconV11 kind={it.kind} size={48} />
                  <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, fontWeight: 700, color: V11_PAL.ink }}>{it.label}</span>
                </V11Glass>
              ))}
            </div>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      {/* Cut 14..16 (49.6..59.7s): 调量竞争出清定价 */}
      {localT >= 49.6 && localT < 59.7 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.engGreen }}>
              竞争出清 公开透明的调量价格
            </div>
          </V11Glass>
          <svg style={SVG_FULL} viewBox="0 0 1080 1920">
            <AxisChartFrameV11 x={136} y={480} w={820} h={560} xLabel="调量 MW" yLabel="申报价格" xTicks={['0', '50', '100', '150']} fonts={fonts}>
              <path d="M 150 960 L 320 900 L 490 800 L 650 670 L 820 520" fill="none" stroke={V11_PAL.engGreen} strokeWidth="6" />
              <path d="M 150 560 L 340 640 L 520 750 L 720 880" fill="none" stroke={V11_PAL.thermalBlue} strokeWidth="6" />
              <circle cx={505} cy={768} r={14} fill={V11_PAL.alertTerra} />
            </AxisChartFrameV11>
          </svg>
        </CleanRealStage>
      )}

      {/* Cut 17..19 (59.7..67.7s): 聚合商与虚拟电厂上门帮企业找错峰工序 */}
      {localT >= 59.7 && localT < 63.7 && (
        <ForwardPlateV11 asset={media.v11_10_cold_storage_warehouse} localT={localT - 59.7} shotDur={4.0} brightness={0.85} />
      )}
      {localT >= 63.7 && localT < 67.7 && (
        <ForwardPlateV11 asset={media.v11_11_datacenter_server_aisle} localT={localT - 63.7} shotDur={4.0} brightness={0.85} />
      )}

      {/* Cut 20..23 (67.7..86.0s): 线路高峰阻塞 -> 以时间换空间 (sum(before) === sum(after)) */}
      {localT >= 67.7 && localT < 74.8 && (
        <div style={FULL}>
          <ForwardPlateV11 asset={media.v11_15_cross_province_uhv} localT={localT - 67.7} shotDur={7.1} clipDur={5.9} brightness={0.82} />
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '22px 28px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.alertTerra }}>输电线路高峰阻塞</div>
          </V11Glass>
        </div>
      )}
      {localT >= 74.8 && localT < 86.0 && (
        <MgTransitionV11 kind="sweep" progress={invLerp(74.8, 75.25, localT)}>
          <CleanRealStage>
            <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
              <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.engGreen }}>
                以时间换空间 总电量不变
              </div>
            </V11Glass>
            <svg style={SVG_FULL} viewBox="0 0 1080 1920">
              <AxisChartFrameV11 x={136} y={480} w={820} h={580} xLabel="时段" yLabel="线路潮流 MW" xTicks={['0h', '6h', '12h', '18h', '24h']} fonts={fonts}>
                <line x1={136} y1={1060 - (98 / 140) * 580} x2={956} y2={1060 - (98 / 140) * 580} stroke={V11_PAL.alertTerra} strokeWidth="3.5" strokeDasharray="10 8" />
                {CONGESTION_BEFORE_V11.map((vb, idx) => {
                  const va = CONGESTION_AFTER_V11[idx];
                  const k = OUT(invLerp(76.2, 81.5, localT));
                  const v = vb * (1 - k) + va * k;
                  const bh = (v / 140) * 580;
                  const bx = 148 + idx * 66;
                  const over = v > 98;
                  return (
                    <rect key={idx} x={bx} y={1060 - bh} width={48} height={bh} rx={6} fill={over ? V11_PAL.alertTerra : V11_PAL.engGreen} opacity={0.86} />
                  );
                })}
              </AxisChartFrameV11>
            </svg>
          </CleanRealStage>
        </MgTransitionV11>
      )}

      {/* Cut 24..26 (86.0..103.3s): 年度 -> 月度 -> 日前 多时间尺度逐级变细 */}
      {localT >= 86.0 && localT < 103.3 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: SAFE_V11.top, padding: '24px 30px' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.ink }}>
              年度 月度 日前 逐级变细
            </div>
          </V11Glass>
          {[
            { y: 420, tag: '年度', desc: '粗轮廓锁定水库与检修', t0: 86.5 },
            { y: 630, tag: '月度', desc: '随预测更新动态调仓', t0: 92.0 },
            { y: 840, tag: '日前', desc: '逐小时精准衔接平衡', t0: 97.0 },
          ].map((lvl) => (
            <V11Glass key={lvl.tag} style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: lvl.y, padding: '28px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: 0.35 + 0.65 * OUT(invLerp(lvl.t0, lvl.t0 + 1.2, localT)) }}>
              <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.engGreen }}>{lvl.tag}</span>
              <span style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.body, color: V11_PAL.ink }}>{lvl.desc}</span>
            </V11Glass>
          ))}
        </CleanRealStage>
      )}

      {/* Cut 27 (103.3..106.502s): 调度守住 N-1 安全校核底线（SVG N-1 拓扑图，零素材复用） */}
      {localT >= 103.3 && (
        <CleanRealStage>
          <V11Glass style={{ position: 'absolute', left: SAFE_V11.left, right: SAFE_V11.left, top: 310, padding: '38px 36px', textAlign: 'center' }}>
            <div style={{ fontFamily: fonts.cnSub, fontSize: V11_TYPE.title, fontWeight: 700, color: V11_PAL.engGreen, ...STEADY_NUM_STYLE }}>
              N-1 安全校核底线
            </div>
            <svg width="800" height="360" viewBox="0 0 800 360" style={{ marginTop: 28 }}>
              <circle cx="110" cy="180" r="30" fill={V11_PAL.thermalBlue} />
              <circle cx="690" cy="180" r="30" fill={V11_PAL.engGreen} />
              <path d="M 140 162 Q 400 32 660 162" fill="none" stroke={V11_PAL.alertTerra} strokeWidth="6" strokeDasharray="12 12" />
              <text x="400" y="76" textAnchor="middle" fill={V11_PAL.alertTerra} fontFamily={fonts.cnSub} fontSize={V11_TYPE.body} fontWeight={700}>单回故障断开</text>
              <path d="M 140 198 Q 400 328 660 198" fill="none" stroke={V11_PAL.engGreen} strokeWidth="8" />
              <text x="400" y="316" textAnchor="middle" fill={V11_PAL.engGreen} fontFamily={fonts.cnSub} fontSize={V11_TYPE.body} fontWeight={700}>备用通道安全兜底</text>
            </svg>
          </V11Glass>
        </CleanRealStage>
      )}

      <CaptionStripV11 cues={V11_ACT6_CAPTIONS} localT={localT} fonts={fonts} darkBg={isDarkBg} />
    </div>
  );
};

import { PowerCoverV14 } from './components/PowerCoverV14';
// 继承原组合和批注。六段以 60 fps 预合成，十日柱阵源文件见 F-3DProject/v0017_陶瓷负荷台，混音沿用第三版。
import React from 'react';
import { FPS } from './lib/tokens_v13';
import { Video, Instance, defineAudioComponent, defineComponent, field, useFont, useTime } from '@motionharness/sdk';
import masterAudioAsset from '../assets/audio/v0016_master.mp3';

import dinCondFont from '../assets/fonts/DINCond-Black.otf';
import dinBlackFont from '../assets/fonts/DIN-Black.otf';
import dinBoldFont from '../assets/fonts/DIN-Bold.otf';
import dinMedFont from '../assets/fonts/DIN-Medium.otf';
import cnHeavyFont from '../assets/fonts/AlibabaPuHuiTi-3-105-Heavy.ttf';
import cnSubFont from '../assets/fonts/SarasaGothicSC-Bold.ttf';
import cnRegFont from '../assets/fonts/SarasaGothicSC-Regular.ttf';
import cnSerifFont from '../assets/fonts/LXGWNeoZhiSong.ttf';

// 既有 60fps / 24fps 优质底材
import s01aNoonAsset from '../assets/media/S01a_noon_1080p60.mp4';
import s01bDuskAsset from '../assets/media/S01b_dusk_1080p60.mp4';
import s02DispatchAsset from '../assets/media/S02_dispatch_1080p60.mp4';
import s04StorageAsset from '../assets/media/S04_storage_1080p60.mp4';
import s10ThermalAsset from '../assets/media/S10_thermal_1080p60.mp4';
import s11FactoryAsset from '../assets/media/S11_factory_1080p60.mp4';
import s13HorizonAsset from '../assets/media/S13_horizon_1080p60.mp4';
import scene3dAAsset from '../assets/media/scene_A_v4.mp4';
import scene3dBAsset from '../assets/media/scene_B_v4.mp4';
import scene3dC1Asset from '../assets/media/scene_C1_v4.mp4';
import scene3dC7Asset from '../assets/media/scene_C7_v4.mp4';
import h3HomeDuskAsset from '../assets/media/H3_A1_home_dusk_1080p60.mp4';
import h3DispatchCleanAsset from '../assets/media/H3_A1_dispatch_clean_1080p60.mp4';
import h3WindCurtailAsset from '../assets/media/H3_A2_wind_curtail_1080p60.mp4';
import h3PylonCorridorAsset from '../assets/media/H3_A2_pylon_corridor_1080p60.mp4';
import h3HydroDamAsset from '../assets/media/H3_A6_hydro_dam_1080p60.mp4';
import h3EndogenousAsset from '../assets/media/H3_A7_endogenous_1080p60.mp4';
import sjtuLogoAsset from '../assets/media/sjtu_logo.png';
import h3ThermalPlantV10Asset from '../assets/media/H3_A2_thermal_plant_v10_1080p60.mp4';
import h3StorageParkV10Asset from '../assets/media/H3_A2_storage_park_v10_1080p60.mp4';
import h3PvCleanNativeV10Asset from '../assets/media/SolarV13.mp4';
import h3GreenValleyV10Asset from '../assets/media/H3_A7_green_valley_v10_1080p60.mp4';
import h3Turbine1980sAsset from '../assets/media/H3_A2_turbine_1980s_1080p60.mp4';
import h3PvGeometricAsset from '../assets/media/ArrayV13.mp4';

// 6 套 v006 / v007 真实绿科 1:1 60fps Blender 3D 镜头
import sceneT1HeatmapV6Asset from '../assets/media/Scene_T1_HeatmapBar_v6.mp4';
import sceneATurbineV6Asset from '../assets/media/Scene_A_TwinTurbine_v6.mp4';
import sceneAOverviewLoopV6Asset from '../assets/media/Scene_A_OverviewLoop_v6.mp4';
import sceneBPrismSideV7Asset from '../assets/media/PrismV13.mp4';
import sceneB2ContainersV6Asset from '../assets/media/DockV13.mp4';
import sceneT7FlattenV6Asset from '../assets/media/Scene_T7_EndoFlatten_v6.mp4';

// 3 张真实官网政策截图
import policy2015Doc9Asset from '../assets/media/policy_2015_doc9.png';
import policy2017Doc1453Asset from '../assets/media/policy_2017_doc1453.png';
import policy2023FormalAsset from '../assets/media/policy_2023_sx_gd_formal.png';

// 19 条全新 MOSS->H3/Metaso 2K/60fps 写实实景（零复用！）
import v11_01Asset from '../assets/media/v11_01_pv_midday_desert_1080p_native.mp4';
import v11_02Asset from '../assets/media/v11_02_substation_evening_peak_1080p60.mp4';
import v11_03Asset from '../assets/media/v11_03_gas_turbine_hall_1080p60.mp4';
import v11_04Asset from '../assets/media/v11_04_district_transformer_bess_1080p60.mp4';
import v11_05Asset from '../assets/media/v11_05_factory_bess_cabinets_1080p60.mp4';
import v11_06Asset from '../assets/media/v11_06_coal_unit_gauge_room_1080p60.mp4';
import v11_07Asset from '../assets/media/v11_07_port_containers_aerial_1080p60.mp4';
import v11_08Asset from '../assets/media/v11_08_pv_inverter_cabin_1080p60.mp4';
import v11_09Asset from '../assets/media/v11_09_residential_grid_night_1080p60.mp4';
import v11_10Asset from '../assets/media/v11_10_thermal_flex_retrofit_1080p60.mp4';
import v11_11Asset from '../assets/media/CellV13.mp4';
import v11_12Asset from '../assets/media/v11_12_spot_market_trading_desk_1080p60.mp4';
import v11_13Asset from '../assets/media/v11_13_ev_supercharge_dusk_1080p60.mp4';
import v11_14Asset from '../assets/media/v11_14_industrial_park_solar_bess_1080p60.mp4';
import v11_15Asset from '../assets/media/v11_15_factory_smart_line_diag_1080p60.mp4';
import v11_16Asset from '../assets/media/v11_16_hvdc_converter_hall_1080p60.mp4';
import v11_17Asset from '../assets/media/v11_17_pumped_storage_reservoir_1080p60.mp4';
import v11_18Asset from '../assets/media/v11_18_relay_protection_green_led_1080p60.mp4';
import v11_19Asset from '../assets/media/v11_19_modern_substation_dawn_calm_1080p60.mp4';

import { FontPack, GT, H, MediaPackV12, W } from './lib/tokens_v13';
import { invLerp, smoothstep } from './lib/motion';
import {
  V12_ACT1_CAPTIONS,
  V12_ACT2_CAPTIONS,
  V12_ACT3_CAPTIONS,
  V12_ACT4_CAPTIONS,
  V12_ACT5_CAPTIONS,
  V12_ACT6_CAPTIONS,
  V12_ACT7_CAPTIONS,
  V12_PROF_CAPTIONS,
  V12_REEL,
} from './lib/timeline_full_v13';
import { Act01SceneV13 } from './scenes/Act01SceneV13';
import { Act02SceneV13 } from './scenes/Act02SceneV13';
import { Act03SceneV15 } from './scenes/Act03SceneV15';
import { Act04SceneV15 } from './scenes/Act04SceneV15';
import { Act05SceneV15 } from './scenes/Act05SceneV15';
import { Act06SceneV15 } from './scenes/Act06SceneV15';
import { Act07SceneV15 } from './scenes/Act07SceneV15';
import { ProfHeSummaryPlaceholder, SmartPowerLogoOutro } from './components/V13Kit';

import v160 from '../assets/media/v0016_price.mp4';
import v171 from '../assets/media/v0017_rise.mp4';
import v162 from '../assets/media/v0016_plant.mp4';
import v163 from '../assets/media/v0016_lake.mp4';
import v174 from '../assets/media/v0017_balance.mp4';
import v165 from '../assets/media/v0016_close.mp4';
const v17Shots = [
  { start: 0, end: 1000, video: v160 },
  { start: 1250, end: 1750, video: v171 },
  { start: 25820, end: 26570, video: v162 },
  { start: 27570, end: 28320, video: v163 },
  { start: 29470, end: 30470, video: v174 },
  { start: 31220, end: 32105, video: v165 }
];
const XF_PRE = 0.42;
const XF_POST = 0.16;

const MasterAudioV12 = defineAudioComponent({
  id: 'v0012_master_audio',
  asset: masterAudioAsset,
});

export const FullFilmV17 = defineComponent({
  id: 'full_film_v12',
  parameters: {
    s01aNoon: field.asset({ label: 'S01a', accept: 'video', default: s01aNoonAsset }),
    s01bDusk: field.asset({ label: 'S01b', accept: 'video', default: s01bDuskAsset }),
    s02Dispatch: field.asset({ label: 'S02', accept: 'video', default: s02DispatchAsset }),
    s04Storage: field.asset({ label: 'S04', accept: 'video', default: s04StorageAsset }),
    s10Thermal: field.asset({ label: 'S10', accept: 'video', default: s10ThermalAsset }),
    s11Factory: field.asset({ label: 'S11', accept: 'video', default: s11FactoryAsset }),
    s13Horizon: field.asset({ label: 'S13', accept: 'video', default: s13HorizonAsset }),
    scene3dA: field.asset({ label: '3DA', accept: 'video', default: scene3dAAsset }),
    scene3dB: field.asset({ label: '3DB', accept: 'video', default: scene3dBAsset }),
    scene3dC1: field.asset({ label: '3DC1', accept: 'video', default: scene3dC1Asset }),
    scene3dC7: field.asset({ label: '3DC7', accept: 'video', default: scene3dC7Asset }),
    h3HomeDusk: field.asset({ label: 'H3 Home', accept: 'video', default: h3HomeDuskAsset }),
    h3DispatchClean: field.asset({ label: 'H3 Dispatch', accept: 'video', default: h3DispatchCleanAsset }),
    h3WindCurtail: field.asset({ label: 'H3 Wind', accept: 'video', default: h3WindCurtailAsset }),
    h3PylonCorridor: field.asset({ label: 'H3 Pylon', accept: 'video', default: h3PylonCorridorAsset }),
    h3HydroDam: field.asset({ label: 'H3 Hydro', accept: 'video', default: h3HydroDamAsset }),
    h3Endogenous: field.asset({ label: 'H3 Endo', accept: 'video', default: h3EndogenousAsset }),
    sjtuLogo: field.asset({ label: 'Logo', accept: 'image', default: sjtuLogoAsset }),
    sceneT1HeatmapV5: field.asset({ label: '3D-T1 v6', accept: 'video', default: sceneT1HeatmapV6Asset }),
    sceneATurbineV5: field.asset({ label: '3D-A v6', accept: 'video', default: sceneATurbineV6Asset }),
    sceneAOverviewLoopV6: field.asset({ label: '3D-A Over v6', accept: 'video', default: sceneAOverviewLoopV6Asset }),
    sceneBPrismV5: field.asset({ label: '三棱镜分光', accept: 'video', default: sceneBPrismSideV7Asset }),
    sceneB2ContainersV5: field.asset({ label: '双轨吊装', accept: 'video', default: sceneB2ContainersV6Asset }),
    sceneT7FlattenV5: field.asset({ label: '3D-T7 v6', accept: 'video', default: sceneT7FlattenV6Asset }),
    h3ThermalPlantV10: field.asset({ label: 'H3 Thermal', accept: 'video', default: h3ThermalPlantV10Asset }),
    h3StorageParkV10: field.asset({ label: 'H3 Storage', accept: 'video', default: h3StorageParkV10Asset }),
    h3PvCleanNativeV10: field.asset({ label: '光伏板近景', accept: 'video', default: h3PvCleanNativeV10Asset }),
    h3GreenValleyV10: field.asset({ label: 'H3 Valley', accept: 'video', default: h3GreenValleyV10Asset }),
    h3Turbine1980s: field.asset({ label: 'H3 1980s', accept: 'video', default: h3Turbine1980sAsset }),
    h3PvGeometric: field.asset({ label: '光伏阵列俯瞰', accept: 'video', default: h3PvGeometricAsset }),
    policy2015Doc9: field.asset({ label: 'Doc 2015', accept: 'image', default: policy2015Doc9Asset }),
    policy2017Doc1453: field.asset({ label: 'Doc 2017', accept: 'image', default: policy2017Doc1453Asset }),
    policy2023Formal: field.asset({ label: 'Doc 2023', accept: 'image', default: policy2023FormalAsset }),
    v11_01: field.asset({ label: 'v11_01', accept: 'video', default: v11_01Asset }),
    v11_02: field.asset({ label: 'v11_02', accept: 'video', default: v11_02Asset }),
    v11_03: field.asset({ label: 'v11_03', accept: 'video', default: v11_03Asset }),
    v11_04: field.asset({ label: 'v11_04', accept: 'video', default: v11_04Asset }),
    v11_05: field.asset({ label: 'v11_05', accept: 'video', default: v11_05Asset }),
    v11_06: field.asset({ label: 'v11_06', accept: 'video', default: v11_06Asset }),
    v11_07: field.asset({ label: 'v11_07', accept: 'video', default: v11_07Asset }),
    v11_08: field.asset({ label: 'v11_08', accept: 'video', default: v11_08Asset }),
    v11_09: field.asset({ label: 'v11_09', accept: 'video', default: v11_09Asset }),
    v11_10: field.asset({ label: 'v11_10', accept: 'video', default: v11_10Asset }),
    v11_11: field.asset({ label: '储能电芯微距', accept: 'video', default: v11_11Asset }),
    v11_12: field.asset({ label: 'v11_12', accept: 'video', default: v11_12Asset }),
    v11_13: field.asset({ label: 'v11_13', accept: 'video', default: v11_13Asset }),
    v11_14: field.asset({ label: 'v11_14', accept: 'video', default: v11_14Asset }),
    v11_15: field.asset({ label: 'v11_15', accept: 'video', default: v11_15Asset }),
    v11_16: field.asset({ label: 'v11_16', accept: 'video', default: v11_16Asset }),
    v11_17: field.asset({ label: 'v11_17', accept: 'video', default: v11_17Asset }),
    v11_18: field.asset({ label: 'v11_18', accept: 'video', default: v11_18Asset }),
    v11_19: field.asset({ label: 'v11_19', accept: 'video', default: v11_19Asset }),
    masterAudio: field.component({
      label: 'v0016声画混音母带',
      component: MasterAudioV12,
      editableTiming: true,
      timing: { start: 0, duration: V12_REEL.totalDur },
    }),
  },
  component(values) {
    const t = useTime();
    const fonts: FontPack = {
      dinCond: useFont(dinCondFont),
      dinBlack: useFont(dinBlackFont),
      dinBold: useFont(dinBoldFont),
      dinMed: useFont(dinMedFont),
      cnHeavy: useFont(cnHeavyFont),
      cnSub: useFont(cnSubFont),
      cnReg: useFont(cnRegFont),
      cnSerif: useFont(cnSerifFont),
    };
    // 保留冻结版 Studio 的批注与原始字段。只有旧素材的内容指纹匹配时才套用新版默认镜头。
    const media: MediaPackV12 = {
      ...values,
      sceneBPrismV5: values.sceneBPrismV5?.$asset === '3a308e1037ed98a0f518f42f5179a0c24271cdabf1fda8e9d294c03134786667' ? sceneBPrismSideV7Asset : (values.sceneBPrismV5 ?? sceneBPrismSideV7Asset),
      sceneB2ContainersV5: values.sceneB2ContainersV5?.$asset === '7b4fc60bb89280efe28b76d1def7ce1a8e3a9ea396a90552a6c60fccc8d862fc' ? sceneB2ContainersV6Asset : (values.sceneB2ContainersV5 ?? sceneB2ContainersV6Asset),
      h3PvCleanNativeV10: values.h3PvCleanNativeV10?.$asset === 'bac0e467e0faffb69d04fe012c966b875d3206a8ab014f17099223b08d34d174' ? h3PvCleanNativeV10Asset : (values.h3PvCleanNativeV10 ?? h3PvCleanNativeV10Asset),
      h3PvGeometric: values.h3PvGeometric?.$asset === '8642f5af19d26cda72e6dbf8cc0b8d64b8780dc073688d07c6bd3edd64eeefec' ? h3PvGeometricAsset : (values.h3PvGeometric ?? h3PvGeometricAsset),
      v11_11: values.v11_11?.$asset === '7a26671cbe4a886306e5b5264b78c60f23b76e96a95ea2b548fbb5f8328aa1b3' ? v11_11Asset : (values.v11_11 ?? v11_11Asset),
    };
    const R = V12_REEL;

    const frame = Math.floor(t * FPS + 1e-6);
    const shot = v17Shots.find(s => frame >= s.start && frame < s.end);
    if (shot) return (
      <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#061720' }}>
        <Instance value={values.masterAudio} />
        <Video asset={shot.video} holdAt={(frame - shot.start) / FPS} style={{ position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover' }} />
        {frame === 0 && <PowerCoverV14 />}
      </div>
    );
    const fade12 = smoothstep(invLerp(R.act2Start - XF_PRE, R.act2Start + XF_POST, t));
    const fade23 = smoothstep(invLerp(R.act3Start - XF_PRE, R.act3Start + XF_POST, t));
    const fade34 = smoothstep(invLerp(R.act4Start - XF_PRE, R.act4Start + XF_POST, t));
    const fade45 = smoothstep(invLerp(R.act5Start - XF_PRE, R.act5Start + XF_POST, t));
    const fade56 = smoothstep(invLerp(R.act6Start - XF_PRE, R.act6Start + XF_POST, t));
    const fade67 = smoothstep(invLerp(R.act7Start - XF_PRE, R.act7Start + XF_POST, t));
    const fadeProf = smoothstep(invLerp(R.profStart - XF_PRE, R.profStart + 0.25, t));
    const fadeOutro = smoothstep(invLerp(R.outroStart - XF_PRE, R.outroStart + 0.25, t));

    return (
      <div style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: GT.bgTop }}>
        <Instance value={values.masterAudio} />
        {t < R.act2Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
            <Act01SceneV13 t={t - R.act1Start} captions={V12_ACT1_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act2Start - XF_PRE && t < R.act3Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 15, opacity: fade12 }}>
            <Act02SceneV13 t={t - R.act2Start} captions={V12_ACT2_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act3Start - XF_PRE && t < R.act4Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 20, opacity: fade23 }}>
            <Act03SceneV15 t={t - R.act3Start} captions={V12_ACT3_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act4Start - XF_PRE && t < R.act5Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 25, opacity: fade34 }}>
            <Act04SceneV15 t={t - R.act4Start} captions={V12_ACT4_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act5Start - XF_PRE && t < R.act6Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 30, opacity: fade45 }}>
            <Act05SceneV15 t={t - R.act5Start} captions={V12_ACT5_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act6Start - XF_PRE && t < R.act7Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 35, opacity: fade56 }}>
            <Act06SceneV15 t={t - R.act6Start} captions={V12_ACT6_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act7Start - XF_PRE && t < R.profStart + 0.35 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 40, opacity: fade67 }}>
            <Act07SceneV15
              t={t - R.act7Start}
              actDur={R.act7Dur}
              captions={V12_ACT7_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}
        {t >= R.profStart - XF_PRE && t < R.outroStart + 0.35 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 45, opacity: fadeProf }}>
            <ProfHeSummaryPlaceholder
              t={Math.max(0, t - R.profStart)}
              dur={R.profDur}
              captions={V12_PROF_CAPTIONS}
              fonts={fonts}
            />
          </div>
        )}
        {t >= R.outroStart - XF_PRE && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 50, opacity: fadeOutro }}>
            <SmartPowerLogoOutro t={Math.max(0, t - R.outroStart)} dur={R.outroDur} fonts={fonts} />
          </div>
        )}
        {t >= 0 && t < 1 / FPS - 1e-8 && <PowerCoverV14 />}
      </div>
    );
  },
});

export default FullFilmV17;

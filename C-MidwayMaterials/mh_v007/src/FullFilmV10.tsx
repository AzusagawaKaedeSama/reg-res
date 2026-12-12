// FullFilmV10 — 清亮 3D 绿色科技风全片合成（590.195s = 9m50s @ 1080×1920 60fps）
// 7 幕正文（原生初华 1.00x + 全部 29 条意见落地）+ 16.5s 何老师圆形出镜总结占位 + 7.5s 全新定制「智能用电网络」动态 Logo 与论文信息定版
import React from 'react';
import { defineComponent, field, useFont, useTime } from '@motionharness/sdk';

import dinCondFont from '../assets/fonts/DINCond-Black.otf';
import dinBlackFont from '../assets/fonts/DIN-Black.otf';
import dinBoldFont from '../assets/fonts/DIN-Bold.otf';
import dinMedFont from '../assets/fonts/DIN-Medium.otf';
import cnHeavyFont from '../assets/fonts/AlibabaPuHuiTi-3-105-Heavy.ttf';
import cnSubFont from '../assets/fonts/SarasaGothicSC-Bold.ttf';
import cnRegFont from '../assets/fonts/SarasaGothicSC-Regular.ttf';
import cnSerifFont from '../assets/fonts/LXGWNeoZhiSong.ttf';

// 保留优质底材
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

// 全新 5 套清亮 3D 绿色科技风 Blender 4.1.1 v005 单镜头连续运镜资产
import sceneT1HeatmapV5Asset from '../assets/media/scene_T1_heatmap_v5.mp4';
import sceneATurbineV5Asset from '../assets/media/scene_A_turbine_v5.mp4';
import sceneBPrismV5Asset from '../assets/media/scene_B_prism_v5.mp4';
import sceneB2ContainersV5Asset from '../assets/media/scene_B2_box_v5.mp4';
import sceneT7FlattenV5Asset from '../assets/media/scene_T7_flatten_v5.mp4';

// 全新 4 套清亮 MOSS -> TokenShare MiniMax-H3 实景（光伏严禁补帧！）
import h3ThermalPlantV10Asset from '../assets/media/H3_A2_thermal_plant_v10_1080p60.mp4';
import h3StorageParkV10Asset from '../assets/media/H3_A2_storage_park_v10_1080p60.mp4';
import h3PvCleanNativeV10Asset from '../assets/media/H3_A5_pv_clean_v10_1080p_native.mp4';
import h3GreenValleyV10Asset from '../assets/media/H3_A7_green_valley_v10_1080p60.mp4';

import { FontPack, GT, H, MediaPackV10, W } from './lib/tokens_v10';
import { invLerp, smoothstep } from './lib/motion';
import {
  V10_ACT1_CAPTIONS,
  V10_ACT2_CAPTIONS,
  V10_ACT3_CAPTIONS,
  V10_ACT4_CAPTIONS,
  V10_ACT5_CAPTIONS,
  V10_ACT6_CAPTIONS,
  V10_ACT7_CAPTIONS,
  V10_PROF_CAPTIONS,
  V10_REEL,
} from './lib/timeline_full_v10';
import { Act01SceneV10 } from './scenes/Act01SceneV10';
import { Act02SceneV10 } from './scenes/Act02SceneV10';
import { Act03SceneV10 } from './scenes/Act03SceneV10';
import { Act04SceneV10 } from './scenes/Act04SceneV10';
import { Act05SceneV10 } from './scenes/Act05SceneV10';
import { Act06SceneV10 } from './scenes/Act06SceneV10';
import { Act07SceneV10 } from './scenes/Act07SceneV10';
import { ProfHeSummaryPlaceholder, SmartPowerLogoOutro } from './components/V10Kit';

const XF_PRE = 0.42;
const XF_POST = 0.16;

export const FullFilmV10 = defineComponent({
  id: 'full_film_v10',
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
    // v005 3D + v0010 H3
    sceneT1HeatmapV5: field.asset({ label: '3D-T1 热力长柱', accept: 'video', default: sceneT1HeatmapV5Asset }),
    sceneATurbineV5: field.asset({ label: '3D-A 真汽轮机', accept: 'video', default: sceneATurbineV5Asset }),
    sceneBPrismV5: field.asset({ label: '3D-B 棱镜分束', accept: 'video', default: sceneBPrismV5Asset }),
    sceneB2ContainersV5: field.asset({ label: '3D-B2 集装箱', accept: 'video', default: sceneB2ContainersV5Asset }),
    sceneT7FlattenV5: field.asset({ label: '3D-T7 削峰填谷', accept: 'video', default: sceneT7FlattenV5Asset }),
    h3ThermalPlantV10: field.asset({ label: 'H3-V10 真电厂', accept: 'video', default: h3ThermalPlantV10Asset }),
    h3StorageParkV10: field.asset({ label: 'H3-V10 储能站', accept: 'video', default: h3StorageParkV10Asset }),
    h3PvCleanNativeV10: field.asset({ label: 'H3-V10 原生无抖动光伏', accept: 'video', default: h3PvCleanNativeV10Asset }),
    h3GreenValleyV10: field.asset({ label: 'H3-V10 晨光绿谷', accept: 'video', default: h3GreenValleyV10Asset }),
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
    const media: MediaPackV10 = { ...values };
    const R = V10_REEL;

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
        {t < R.act2Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
            <Act01SceneV10 t={Math.max(0, t - R.act1Start)} captions={V10_ACT1_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act2Start - XF_PRE && t < R.act3Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 15, opacity: fade12 }}>
            <Act02SceneV10 t={Math.max(0, t - R.act2Start)} captions={V10_ACT2_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act3Start - XF_PRE && t < R.act4Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 20, opacity: fade23 }}>
            <Act03SceneV10 t={Math.max(0, t - R.act3Start)} captions={V10_ACT3_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act4Start - XF_PRE && t < R.act5Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 25, opacity: fade34 }}>
            <Act04SceneV10 t={Math.max(0, t - R.act4Start)} captions={V10_ACT4_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act5Start - XF_PRE && t < R.act6Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 30, opacity: fade45 }}>
            <Act05SceneV10 t={Math.max(0, t - R.act5Start)} captions={V10_ACT5_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act6Start - XF_PRE && t < R.act7Start + XF_POST + 0.08 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 35, opacity: fade56 }}>
            <Act06SceneV10 t={Math.max(0, t - R.act6Start)} captions={V10_ACT6_CAPTIONS} fonts={fonts} media={media} />
          </div>
        )}
        {t >= R.act7Start - XF_PRE && t < R.profStart + 0.35 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 40, opacity: fade67 }}>
            <Act07SceneV10
              t={Math.max(0, t - R.act7Start)}
              actDur={R.act7Dur}
              captions={V10_ACT7_CAPTIONS}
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
              captions={V10_PROF_CAPTIONS}
              fonts={fonts}
            />
          </div>
        )}
        {t >= R.outroStart - XF_PRE && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 50, opacity: fadeOutro }}>
            <SmartPowerLogoOutro t={Math.max(0, t - R.outroStart)} dur={R.outroDur} fonts={fonts} />
          </div>
        )}
      </div>
    );
  },
});

export default FullFilmV10;

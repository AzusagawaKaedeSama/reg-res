// Full 7-Act + SJTU Cinema Outro 1080x1920 @ 60fps Composition (v0009, 414.869s)
// Native GPT-SoVITS v2 三角初华 (uika) 1.00x (tiáo liàng verified) + Tendril/INX/ProArt Blender v004 3D + 8 Fresh MOSS->H3 Plates
import React from 'react';
import {
  defineComponent,
  field,
  useTime,
  useFont,
} from '@motionharness/sdk';

import dinCondFont from '../assets/fonts/DINCond-Black.otf';
import dinBlackFont from '../assets/fonts/DIN-Black.otf';
import dinBoldFont from '../assets/fonts/DIN-Bold.otf';
import dinMedFont from '../assets/fonts/DIN-Medium.otf';
import cnHeavyFont from '../assets/fonts/AlibabaPuHuiTi-3-105-Heavy.ttf';
import cnSubFont from '../assets/fonts/SarasaGothicSC-Bold.ttf';
import cnRegFont from '../assets/fonts/SarasaGothicSC-Regular.ttf';
import cnSerifFont from '../assets/fonts/LXGWNeoZhiSong.ttf';

// Core cinema plates
import s01aNoonAsset from '../assets/media/S01a_noon_1080p60.mp4';
import s01bDuskAsset from '../assets/media/S01b_dusk_1080p60.mp4';
import s02DispatchAsset from '../assets/media/S02_dispatch_1080p60.mp4';
import s04StorageAsset from '../assets/media/S04_storage_1080p60.mp4';
import s10ThermalAsset from '../assets/media/S10_thermal_1080p60.mp4';
import s11FactoryAsset from '../assets/media/S11_factory_1080p60.mp4';
import s13HorizonAsset from '../assets/media/S13_horizon_1080p60.mp4';

// Brand-new Tendril / INX / ProArt Industrial-Product Blender 4.1.1 v004 3D plates (480f @ 60fps)
import scene3dAAsset from '../assets/media/scene_A_v4.mp4';
import scene3dBAsset from '../assets/media/scene_B_v4.mp4';
import scene3dC1Asset from '../assets/media/scene_C1_v4.mp4';
import scene3dC7Asset from '../assets/media/scene_C7_v4.mp4';

// Brand-new zero-garbled-text MOSS -> TokenShare MiniMax-H3 1080p60 cinema plates
import h3HomeDuskAsset from '../assets/media/H3_A1_home_dusk_1080p60.mp4';
import h3DispatchCleanAsset from '../assets/media/H3_A1_dispatch_clean_1080p60.mp4';
import h3Turbine1980sAsset from '../assets/media/H3_A2_turbine_1980s_1080p60.mp4';
import h3WindCurtailAsset from '../assets/media/H3_A2_wind_curtail_1080p60.mp4';
import h3PylonCorridorAsset from '../assets/media/H3_A2_pylon_corridor_1080p60.mp4';
import h3PvGeometricAsset from '../assets/media/H3_A5_pv_geometric_1080p60.mp4';
import h3HydroDamAsset from '../assets/media/H3_A6_hydro_dam_1080p60.mp4';
import h3EndogenousAsset from '../assets/media/H3_A7_endogenous_1080p60.mp4';

import sjtuLogoAsset from '../assets/media/sjtu_logo.png';

import { W, H, WORLD, FontPack, MediaPack } from './lib/tokens';
import { invLerp, smoothstep } from './lib/motion';
import {
  V9_REEL,
  V9_ACT1_CAPTIONS,
  V9_ACT2_CAPTIONS,
  V9_ACT3_CAPTIONS,
  V9_ACT4_CAPTIONS,
  V9_ACT5_CAPTIONS,
  V9_ACT6_CAPTIONS,
  V9_ACT7_CAPTIONS,
} from './lib/timeline_full_v9';
import { Act01SceneV9 } from './scenes/Act01SceneV9';
import { Act02SceneV9 } from './scenes/Act02SceneV9';
import { Act03SceneV9 } from './scenes/Act03SceneV9';
import { Act04SceneV9 } from './scenes/Act04SceneV9';
import { Act05SceneV9 } from './scenes/Act05SceneV9';
import { Act06SceneV9 } from './scenes/Act06SceneV9';
import { Act07SceneV9 } from './scenes/Act07SceneV9';

const XFADE_PRE = 0.36;
const XFADE_POST = 0.14;

export const FullFilmV9 = defineComponent({
  id: 'full_film_v9',
  parameters: {
    s01aNoon: field.asset({ label: 'S01a 正午光伏', accept: 'video', default: s01aNoonAsset }),
    s01bDusk: field.asset({ label: 'S01b 傍晚落日', accept: 'video', default: s01bDuskAsset }),
    s02Dispatch: field.asset({ label: 'S02 调度大厅(旧备)', accept: 'video', default: s02DispatchAsset }),
    s04Storage: field.asset({ label: 'S04 储能电站', accept: 'video', default: s04StorageAsset }),
    s10Thermal: field.asset({ label: 'S10 火电冷却塔', accept: 'video', default: s10ThermalAsset }),
    s11Factory: field.asset({ label: 'S11 柔性工厂', accept: 'video', default: s11FactoryAsset }),
    s13Horizon: field.asset({ label: 'S13 日出地平线', accept: 'video', default: s13HorizonAsset }),
    scene3dA: field.asset({ label: '3D-A v4 双机组', accept: 'video', default: scene3dAAsset }),
    scene3dB: field.asset({ label: '3D-B v4 棱镜集装箱', accept: 'video', default: scene3dBAsset }),
    scene3dC1: field.asset({ label: '3D-C1 v4 陶瓷负荷地形', accept: 'video', default: scene3dC1Asset }),
    scene3dC7: field.asset({ label: '3D-C7 v4 陶瓷内生平衡', accept: 'video', default: scene3dC7Asset }),
    h3HomeDusk: field.asset({ label: 'H3-A1 华灯住宅', accept: 'video', default: h3HomeDuskAsset }),
    h3DispatchClean: field.asset({ label: 'H3-A1 零伪字调度厅', accept: 'video', default: h3DispatchCleanAsset }),
    h3Turbine1980s: field.asset({ label: 'H3-A2 80年代汽轮机', accept: 'video', default: h3Turbine1980sAsset }),
    h3WindCurtail: field.asset({ label: 'H3-A2 东北雪原限电', accept: 'video', default: h3WindCurtailAsset }),
    h3PylonCorridor: field.asset({ label: 'H3-A2 高压走廊阻塞', accept: 'video', default: h3PylonCorridorAsset }),
    h3PvGeometric: field.asset({ label: 'H3-A5 几何光伏阵列', accept: 'video', default: h3PvGeometricAsset }),
    h3HydroDam: field.asset({ label: 'H3-A6 水电拱坝', accept: 'video', default: h3HydroDamAsset }),
    h3Endogenous: field.asset({ label: 'H3-A7 日出能源河谷', accept: 'video', default: h3EndogenousAsset }),
    sjtuLogo: field.asset({ label: '交大校标', accept: 'image', default: sjtuLogoAsset }),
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

    const media: MediaPack = {
      s01aNoon: values.s01aNoon,
      s01bDusk: values.s01bDusk,
      s02Dispatch: values.s02Dispatch,
      s04Storage: values.s04Storage,
      s10Thermal: values.s10Thermal,
      s11Factory: values.s11Factory,
      s13Horizon: values.s13Horizon,
      scene3dA: values.scene3dA,
      scene3dB: values.scene3dB,
      scene3dC1: values.scene3dC1,
      scene3dC7: values.scene3dC7,
      h3HomeDusk: values.h3HomeDusk,
      h3DispatchClean: values.h3DispatchClean,
      h3Turbine1980s: values.h3Turbine1980s,
      h3WindCurtail: values.h3WindCurtail,
      h3PylonCorridor: values.h3PylonCorridor,
      h3PvGeometric: values.h3PvGeometric,
      h3HydroDam: values.h3HydroDam,
      h3Endogenous: values.h3Endogenous,
      sjtuLogo: values.sjtuLogo,
    };

    const R = V9_REEL;

    // 丝滑零闪帧幕间过渡（每一幕都在前幕后半呼吸窗口平滑淡入，色彩极性天然呼应）
    const fade12 = smoothstep(invLerp(R.act2Start - XFADE_PRE, R.act2Start + XFADE_POST, t));
    const fade23 = smoothstep(invLerp(R.act3Start - XFADE_PRE, R.act3Start + XFADE_POST, t));
    const fade34 = smoothstep(invLerp(R.act4Start - 0.16, R.act4Start + 0.06, t));
    const fade45 = smoothstep(invLerp(R.act5Start - XFADE_PRE, R.act5Start + XFADE_POST, t));
    const fade56 = smoothstep(invLerp(R.act6Start - XFADE_PRE, R.act6Start + XFADE_POST, t));
    const fade67 = smoothstep(invLerp(R.act7Start - XFADE_PRE, R.act7Start + XFADE_POST, t));

    const showAct1 = t < R.act2Start + XFADE_POST + 0.05;
    const showAct2 = t >= R.act2Start - XFADE_PRE && t < R.act3Start + XFADE_POST + 0.05;
    const showAct3 = t >= R.act3Start - XFADE_PRE && t < R.act4Start + 0.42;
    const showAct4 = t >= R.act4Start - 0.16 && t < R.act5Start + XFADE_POST + 0.05;
    const showAct5 = t >= R.act5Start - XFADE_PRE && t < R.act6Start + XFADE_POST + 0.05;
    const showAct6 = t >= R.act6Start - XFADE_PRE && t < R.act7Start + XFADE_POST + 0.05;
    const showAct7 = t >= R.act7Start - XFADE_PRE;

    const act1Local = Math.max(0, t - R.act1Start);
    const act2Local = Math.max(0, t - R.act2Start);
    const act3Local = Math.max(0, t - R.act3Start);
    const act4Local = Math.max(0, t - R.act4Start);
    const act5Local = Math.max(0, t - R.act5Start);
    const act6Local = Math.max(0, t - R.act6Start);
    const act7Local = Math.max(0, t - R.act7Start);

    return (
      <div
        style={{
          position: 'relative',
          width: W,
          height: H,
          overflow: 'hidden',
          background: WORLD.dark.bg,
        }}
      >
        {showAct1 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
            <Act01SceneV9
              t={act1Local}
              captionT={act1Local}
              captions={V9_ACT1_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {showAct2 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 15, opacity: fade12 }}>
            <Act02SceneV9
              t={act2Local}
              captionT={act2Local}
              captions={V9_ACT2_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {showAct3 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 20, opacity: fade23 }}>
            <Act03SceneV9
              t={act3Local}
              captionT={act3Local}
              captions={V9_ACT3_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {showAct4 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 25, opacity: fade34 }}>
            <Act04SceneV9
              t={act4Local}
              captionT={act4Local}
              captions={V9_ACT4_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {showAct5 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 30, opacity: fade45 }}>
            <Act05SceneV9
              t={act5Local}
              captionT={act5Local}
              captions={V9_ACT5_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {showAct6 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 35, opacity: fade56 }}>
            <Act06SceneV9
              t={act6Local}
              captionT={act6Local}
              captions={V9_ACT6_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {showAct7 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 40, opacity: fade67 }}>
            <Act07SceneV9
              t={act7Local}
              captionT={act7Local}
              captions={V9_ACT7_CAPTIONS}
              actDur={R.act7Dur}
              fonts={fonts}
              media={media}
            />
          </div>
        )}
      </div>
    );
  },
});

export default FullFilmV9;

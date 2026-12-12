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

import s01aNoonAsset from '../assets/media/S01a_noon_1080p60.mp4';
import s01bDuskAsset from '../assets/media/S01b_dusk_1080p60.mp4';
import s02DispatchAsset from '../assets/media/S02_dispatch_1080p60.mp4';
import s04StorageAsset from '../assets/media/S04_storage_1080p60.mp4';
import s10ThermalAsset from '../assets/media/S10_thermal_1080p60.mp4';
import s11FactoryAsset from '../assets/media/S11_factory_1080p60.mp4';
import s13HorizonAsset from '../assets/media/S13_horizon_1080p60.mp4';
import scene3dAAsset from '../assets/media/scene_A_dual_rotor.mp4';
import scene3dBAsset from '../assets/media/scene_B_s06_v003.mp4';
import scene3dC1Asset from '../assets/media/scene_C1_terra.mp4';
import sjtuLogoAsset from '../assets/media/sjtu_logo.png';

import { W, H, WORLD, FontPack, MediaPack } from './lib/tokens';
import { invLerp, shrinkCardTransform } from './lib/motion';
import { REEL } from './lib/timeline_100x';
import { Act01Scene } from './scenes/Act01Scene';
import { Act03Scene } from './scenes/Act03Scene';
import { Act04Scene } from './scenes/Act04Scene';

export const HeroFilmV7 = defineComponent({
  id: 'poster',
  parameters: {
    s01aNoon: field.asset({ label: 'S01a 正午光伏', accept: 'video', default: s01aNoonAsset }),
    s01bDusk: field.asset({ label: 'S01b 傍晚落日', accept: 'video', default: s01bDuskAsset }),
    s02Dispatch: field.asset({ label: 'S02 调度大厅', accept: 'video', default: s02DispatchAsset }),
    s04Storage: field.asset({ label: 'S04 储能电站', accept: 'video', default: s04StorageAsset }),
    s10Thermal: field.asset({ label: 'S10 冷却塔', accept: 'video', default: s10ThermalAsset }),
    s11Factory: field.asset({ label: 'S11 柔性工厂', accept: 'video', default: s11FactoryAsset }),
    s13Horizon: field.asset({ label: 'S13 地平线', accept: 'video', default: s13HorizonAsset }),
    scene3dA: field.asset({ label: '3D-A 双转子与爬坡阀', accept: 'video', default: scene3dAAsset }),
    scene3dB: field.asset({ label: '3D-B 棱镜压铸与矩阵墙', accept: 'video', default: scene3dBAsset }),
    scene3dC1: field.asset({ label: '3D-C1 泰拉棱柱负荷地形', accept: 'video', default: scene3dC1Asset }),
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
      sjtuLogo: values.sjtuLogo,
    };

    // t06-shrink card transition from Act 1 (0..40.0s) into Act 3 (40.0..90.75s)
    const pShrink13 = invLerp(39.32, 40.18, t);
    const sh13 = shrinkCardTransform(pShrink13);

    const showAct1 = t < 40.22;
    const showAct3 = t >= 39.30 && t < 91.18;
    const showAct4 = t >= 90.75;

    return (
      <div
        style={{
          position: 'relative',
          width: W,
          height: H,
          overflow: 'hidden',
          background: t >= REEL.act4Start + 0.32 ? WORLD.light.bg : WORLD.dark.bg,
        }}
      >
        {/* Act 3: 5 Distinct Visual Worlds (39.30..91.18s — sits beneath Act 1 during t06 shrink, and beneath Act 4 during 78° polarity wipe) */}
        {showAct3 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
            <Act03Scene t={Math.max(0, t - REEL.act3Start)} fonts={fonts} media={media} />
          </div>
        )}

        {/* Act 1: 10-Shot Multi-Scene Hook (0.00..40.22s — shrinks out cleanly via t06) */}
        {showAct1 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              transformOrigin: '50% 50%',
              transform:
                pShrink13 > 0
                  ? `translate(${sh13.tx.toFixed(1)}px, ${sh13.ty.toFixed(1)}px) rotate(${sh13.rot.toFixed(2)}deg) scale(${sh13.scale.toFixed(4)})`
                  : 'none',
              borderRadius: pShrink13 > 0 ? `${sh13.radius.toFixed(1)}px` : '0px',
              outline: pShrink13 > 0.01 ? `${(10 / sh13.scale) * Math.min(1, pShrink13 * 2)}px solid #F1EFE8` : 'none',
              boxShadow: pShrink13 > 0.01 ? '0 24px 64px rgba(0,0,0,0.55)' : 'none',
              overflow: 'hidden',
            }}
          >
            <Act01Scene t={Math.min(40.0, t)} fonts={fonts} media={media} />
          </div>
        )}

        {/* Act 4 + SJTU Outro: 78° Orthogonal Dark -> Warm Paper Polarity Wipe & Climax (90.75..165.00s) */}
        {showAct4 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 30 }}>
            <Act04Scene t={Math.max(0, t - REEL.act4Start)} fonts={fonts} media={media} />
          </div>
        )}
      </div>
    );
  },
});

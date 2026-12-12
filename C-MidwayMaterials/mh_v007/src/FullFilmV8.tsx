// Full 7-Act + SJTU Cinema Outro 1080x1920 @ 60fps Composition (v0008, 394.176s)
// Sample-locked to native GPT-SoVITS v2 三角初华 (uika) 1.00x full-film narration + 6-layer Freesound & Fireflies mix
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
import scene3dC7Asset from '../assets/media/scene_C7_terra.mp4';
import sjtuLogoAsset from '../assets/media/sjtu_logo.png';

import { W, H, WORLD, FontPack, MediaPack } from './lib/tokens';
import { invLerp, shrinkCardTransform, smoothstep, polarityWipeClip } from './lib/motion';
import {
  FULL_REEL,
  remapPiecewise,
  ACT1_REMAP,
  ACT3_REMAP,
  ACT4_REMAP,
  V8_ACT1_CAPTIONS,
  V8_ACT2_CAPTIONS,
  V8_ACT3_CAPTIONS,
  V8_ACT4_CAPTIONS,
  V8_ACT5_CAPTIONS,
  V8_ACT6_CAPTIONS,
  V8_ACT7_CAPTIONS,
} from './lib/timeline_full_v8';
import { Act01Scene } from './scenes/Act01Scene';
import { Act02Scene } from './scenes/Act02Scene';
import { Act03Scene } from './scenes/Act03Scene';
import { Act04Scene } from './scenes/Act04Scene';
import { Act05Scene } from './scenes/Act05Scene';
import { Act06Scene } from './scenes/Act06Scene';
import { Act07Scene } from './scenes/Act07Scene';

export const FullFilmV8 = defineComponent({
  id: 'full_film_v8',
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
    scene3dC7: field.asset({ label: '3D-C7 泰拉棱柱储能内生平衡', accept: 'video', default: scene3dC7Asset }),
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
      sjtuLogo: values.sjtuLogo,
    };

    const R = FULL_REEL;

    // 1 -> 2: t06 shrink card exit
    const pShrink12 = invLerp(R.act2Start - 0.65, R.act2Start + 0.18, t);
    const sh12 = shrinkCardTransform(pShrink12);

    // 2 -> 3: t06 shrink card exit into dual-rotor workshop
    const pShrink23 = invLerp(R.act3Start - 0.55, R.act3Start + 0.22, t);
    const sh23 = shrinkCardTransform(pShrink23);

    // 4 -> 5: subtle editorial warm-paper crossfade (0.35s)
    const pFade45 = smoothstep(invLerp(R.act5Start - 0.20, R.act5Start + 0.20, t));

    // 5 -> 6: 78-degree orthogonal wipe from Act 5 dark layer3 into Act 6 warm paper
    const pWipe56 = invLerp(R.act6Start - 0.15, R.act6Start + 0.28, t);

    // 6 -> 7: clean dusk cinema dissolve into 18:00 return
    const pFade67 = smoothstep(invLerp(R.act7Start - 0.25, R.act7Start + 0.20, t));

    const showAct1 = t < R.act2Start + 0.22;
    const showAct2 = t >= R.act2Start - 0.68 && t < R.act3Start + 0.26;
    const showAct3 = t >= R.act3Start - 0.58 && t < R.act4Start + 0.42;
    const showAct4 = t >= R.act4Start && t < R.act5Start + 0.25;
    const showAct5 = t >= R.act5Start - 0.22 && t < R.act6Start + 0.34;
    const showAct6 = t >= R.act6Start - 0.18 && t < R.act7Start + 0.25;
    const showAct7 = t >= R.act7Start - 0.28;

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
        {/* ACT 3 (under Act 2 during shrink, under Act 4 during 78-deg wipe) */}
        {showAct3 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 10 }}>
            <Act03Scene
              t={remapPiecewise(act3Local, ACT3_REMAP)}
              captionT={act3Local}
              captions={V8_ACT3_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {/* ACT 2 (under Act 1 during shrink, shrinks away into Act 3) */}
        {showAct2 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 15,
              transformOrigin: '50% 50%',
              transform:
                pShrink23 > 0
                  ? `translate(${sh23.tx.toFixed(1)}px, ${sh23.ty.toFixed(1)}px) rotate(${sh23.rot.toFixed(2)}deg) scale(${sh23.scale.toFixed(4)})`
                  : 'none',
              borderRadius: pShrink23 > 0 ? `${sh23.radius.toFixed(1)}px` : '0px',
              outline: pShrink23 > 0.01 ? `${(10 / sh23.scale) * Math.min(1, pShrink23 * 2)}px solid #F1EFE8` : 'none',
              boxShadow: pShrink23 > 0.01 ? '0 24px 64px rgba(0,0,0,0.55)' : 'none',
              overflow: 'hidden',
            }}
          >
            <Act02Scene
              t={act2Local}
              captionT={act2Local}
              captions={V8_ACT2_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {/* ACT 1 (shrinks cleanly into Act 2) */}
        {showAct1 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 20,
              transformOrigin: '50% 50%',
              transform:
                pShrink12 > 0
                  ? `translate(${sh12.tx.toFixed(1)}px, ${sh12.ty.toFixed(1)}px) rotate(${sh12.rot.toFixed(2)}deg) scale(${sh12.scale.toFixed(4)})`
                  : 'none',
              borderRadius: pShrink12 > 0 ? `${sh12.radius.toFixed(1)}px` : '0px',
              outline: pShrink12 > 0.01 ? `${(10 / sh12.scale) * Math.min(1, pShrink12 * 2)}px solid #F1EFE8` : 'none',
              boxShadow: pShrink12 > 0.01 ? '0 24px 64px rgba(0,0,0,0.55)' : 'none',
              overflow: 'hidden',
            }}
          >
            <Act01Scene
              t={remapPiecewise(act1Local, ACT1_REMAP)}
              captionT={act1Local}
              captions={V8_ACT1_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {/* ACT 4 (78-deg dark->warm-paper wipe built inside Act04Scene; hideOutro=true for full film!) */}
        {showAct4 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 25 }}>
            <Act04Scene
              t={remapPiecewise(act4Local, ACT4_REMAP)}
              captionT={act4Local}
              captions={V8_ACT4_CAPTIONS}
              hideOutro={true}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {/* ACT 5 (warm paper continuity from Act 4, transitions to Act 6) */}
        {showAct5 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 30, opacity: t < R.act5Start + 0.20 ? pFade45 : 1 }}>
            <Act05Scene
              t={act5Local}
              captionT={act5Local}
              captions={V8_ACT5_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {/* ACT 6 (78-deg wipe into industry warm paper) */}
        {showAct6 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 35,
              clipPath: pWipe56 < 1 ? polarityWipeClip(pWipe56) : undefined,
            }}
          >
            <Act06Scene
              t={act6Local}
              captionT={act6Local}
              captions={V8_ACT6_CAPTIONS}
              fonts={fonts}
              media={media}
            />
          </div>
        )}

        {/* ACT 7 + SJTU Cinema Outro */}
        {showAct7 && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 40, opacity: t < R.act7Start + 0.20 ? pFade67 : 1 }}>
            <Act07Scene
              t={act7Local}
              captionT={act7Local}
              captions={V8_ACT7_CAPTIONS}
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

export default FullFilmV8;

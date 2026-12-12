// Dual-World 1080x1920 Design Tokens & Safe Grid (DSH 02 Editorial Specification)
export const W = 1080;
export const H = 1920;
export const FPS = 60;

// Hard platform avoidance: Right 150px (x=930..1080), Bottom 260px (y=1660..1920)
export const SAFE = {
  x: 72,
  y: 96,
  w: 836,
  h: 1512,
  right: 908,
  bottom: 1608,
  titleTop: 128,
  titleBottom: 320,
  visualTop: 352,
  visualBottom: 1432,
  captionTop: 1464,
  captionBottom: 1584,
} as const;

/** 12-column grid within safe box (55px col + 16px gutter = 836px total) */
export const colX = (n: number): number => 72 + (n - 1) * 71;
export const colSpan = (cols: number): number => cols * 55 + (cols - 1) * 16;

export type WorldMode = 'dark' | 'light';

export const WORLD = {
  dark: {
    bg: '#0B0D10',
    surface1: '#11151A',
    surface2: '#181D23',
    ink: '#F1EFE8',
    ink2: '#AAB1B8',
    ink3: '#747D86',
    line: '#2B323B',
    accent: '#E06A47',     // Crisis / Negative Price / Deficit
    accentInk: '#0B0D10',
    gold: '#F0B45A',       // PV / Energy flow / Unit 1
    cyan: '#58C4DC',       // Load / Cold electrical line / Unit 2
    coldBg: '#0A111A',     // World E cold socialized cost canvas
    shadow: 'rgba(0, 0, 0, 0.28)',
  },
  light: {
    bg: '#F3F0E8',
    surface1: '#F8F5EE',
    surface2: '#E8E3D8',
    ink: '#181B1E',
    ink2: '#50565A',
    ink3: '#6E716A',
    line: '#CEC8BB',
    accent: '#1F6D67',     // Substitute / Regulation / Endogenous Safety
    accentInk: '#F3F0E8',
    gold: '#B88435',       // Brass / Warm energy solid
    alert: '#C4472B',      // World C warm-paper peak surge weight (+200)
    slateBlue: '#2E607E',  // World C valley offset (-100)
    shadow: 'rgba(70, 58, 38, 0.10)',
  },
} as const;

export interface FontPack {
  dinCond: string;
  dinBlack: string;
  dinBold: string;
  dinMed: string;
  cnHeavy: string;
  cnSub: string;
  cnReg: string;
  cnSerif: string;
}

export interface MediaPack {
  s01aNoon: any;
  s01bDusk: any;
  s02Dispatch: any;
  s04Storage: any;
  s10Thermal: any;
  s11Factory: any;
  s13Horizon: any;
  scene3dA: any;     // Blender Scene A: Twin Generators + Ramp Dial 80->30
  scene3dB: any;     // Blender Scene B: Optical Glass Prism -> Modular Containers
  scene3dC1: any;    // Blender Scene C1: Terra Prism Load Terrain (Noon->Canyon)
  scene3dC7?: any;   // Blender Scene C7: Terra Prism Storage Fill + Valley Balance (Act 7)
  // v0009 fresh zero-garbled-text MOSS -> MiniMax-H3 cinema plates (zero unintentional reuse!)
  h3HomeDusk?: any;      // Act 1: Dusk residential towers lighting up
  h3DispatchClean?: any; // Act 1: Clean zero-text panoramic dispatch hall
  h3Turbine1980s?: any;  // Act 2: Sunlit 1980s coal/gas turbine hall
  h3WindCurtail?: any;   // Act 2: Snowy Northeast wind farm curtailment
  h3PylonCorridor?: any; // Act 2: High-voltage mountain transmission corridor
  h3PvGeometric?: any;   // Act 5: High-altitude geometric solar arrays
  h3HydroDam?: any;      // Act 6: Majestic concrete hydroelectric arch dam
  h3Endogenous?: any;    // Act 7: Golden-hour sunrise integrated energy valley ("内生安全")
  sjtuLogo: any;
}

/** Dark-mode optical font-weight step-down (prevents white-on-black iris halation) */
export const displayFont = (mode: WorldMode, fonts: FontPack): string =>
  mode === 'dark' ? fonts.cnSub : fonts.cnHeavy;

export const STEADY_NUM_STYLE = {
  fontVariantNumeric: 'tabular-nums lining-nums' as const,
  fontFeatureSettings: '"tnum" 1, "lnum" 1',
  whiteSpace: 'nowrap' as const,
};

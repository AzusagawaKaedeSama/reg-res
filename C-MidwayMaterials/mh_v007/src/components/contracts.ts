// Exact shared component prop contracts so parallel DSH TSX workers compile with ZERO mismatches
import { FontPack, WorldMode } from '../lib/tokens';
import { CaptionCue } from '../lib/timeline_100x';

export interface PaperGrainProps {
  mode: WorldMode;
}

export interface CaptionStripProps {
  t: number;
  cues: CaptionCue[];
  mode: WorldMode;
  fonts: FontPack;
}

export interface ImpactBurstProps {
  /** Local seconds since impact start; active only when 0 <= localT < durationFrames/60 */
  localT: number;
  recipe: 'I1' | 'I2' | 'I3';
  anchorX?: number; // 0..1 normalized
  anchorY?: number; // 0..1 normalized
  accentColor?: string;
}

export interface SwayingCurveViewportProps {
  /** Local seconds in [0..6], drives curve mask reveal (0..0.8s) and parallax sway (0..3.0s) settling to 0 */
  t: number;
  fonts: FontPack;
  mode?: WorldMode;
}

export interface PrismReliefProps {
  /** Local seconds in [0..6], drives 12-col PV & Load prism growth + 18:00 projected vertical deficit caliper */
  t: number;
  fonts: FontPack;
  mode?: WorldMode;
}

export interface MechanicalDialFlapProps {
  /** Local seconds in [0..4] */
  t: number;
  variant: 'ramp' | 'price'; // 'ramp': 80->30 | 'price': 0.00->-0.05
  fonts: FontPack;
  /** Compact overlay mode (e.g. inset over H3/3D footage) vs full editorial stage */
  compact?: boolean;
}

export interface DiagonalSlashCardProps {
  /** Local seconds in [0..4.2] */
  t: number;
  title?: string; // defaults to '调节责任制'
  fonts: FontPack;
}

export interface DoubleLayerConceptProps {
  /** Local seconds in [0..17.5]: 0..8.8s emphasizes 替量 + mismatch, 8.8..17.5s runs single-slice 调量 arc transfer + ∑R=0 */
  t: number;
  fonts: FontPack;
}

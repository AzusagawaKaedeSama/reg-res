// Motion math, asymmetric velocity-peak curves, verified kit transitions & SVG curve helpers
export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

export function lerp(a: number, b: number, k: number): number {
  return a + (b - a) * k;
}

export function invLerp(a: number, b: number, v: number): number {
  if (b === a) return 0;
  return clamp01((v - a) / (b - a));
}

export function smoothstep(x: number): number {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
}

export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;
  const X = (u: number) => ((ax * u + bx) * u + cx) * u;
  const Y = (u: number) => ((ay * u + by) * u + cy) * u;
  const dX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 6; i++) {
      const d = dX(u);
      if (Math.abs(d) < 1e-6) break;
      u -= (X(u) - x) / d;
    }
    if (u < 0 || u > 1 || Math.abs(X(u) - x) > 1e-4) {
      let lo = 0;
      let hi = 1;
      u = x;
      for (let i = 0; i < 28; i++) {
        if (X(u) < x) lo = u;
        else hi = u;
        u = (lo + hi) / 2;
      }
    }
    return Y(u);
  };
}

// Calibrated asymmetric curves (DSH 01 & DSH 02 — peak velocity strictly in [0.26, 0.65])
export const OUT = bezier(0.16, 1, 0.3, 1);
export const INOUT = bezier(0.65, 0, 0.35, 1);
export const WHIP = bezier(0.60, 0, 1.0, 0.40);
export const SNAP = bezier(0.85, 0, 0.15, 1);
export const MECH = bezier(0.20, 0.75, 0.25, 1);         // Snappy mechanical lock, zero overshoot
export const EDITORIAL = bezier(0.215, 0.61, 0.355, 1);  // Smooth editorial reveal
export const SETTLE_BOUNCE = bezier(0.22, 1.08, 0.36, 1); // Subtle confirmation settle only

/** Deterministic frame-quantized helper */
export const toFrame = (s: number): number => Math.round(s * 60);

/** Staggered local progress for item i (delay in seconds, dur in seconds) */
export function staggerP(localT: number, idx: number, delayS: number, durS: number, ease = OUT): number {
  return ease(invLerp(idx * delayS, idx * delayS + durS, localT));
}

/** 78-degree orthogonal Dark -> Warm Paper polarity clip polygon (DSH 02 §2.6) */
export function polarityWipeClip(p: number): string {
  const c = clamp01(p);
  const e = 1 - Math.pow(1 - c, 3);
  const topX = 178 * e;
  const botX = -37.8 + 178 * e;
  return `polygon(0% 0%, ${topX.toFixed(2)}% 0%, ${botX.toFixed(2)}% 100%, 0% 100%)`;
}

/** t04-whip asymmetric camera whip-out/whip-in transform */
export function whipOutTransform(p: number, dir: 1 | -1 = -1): { tx: number; rot: number; blur: number } {
  const c = clamp01(p);
  const k = WHIP(c);
  const vel = Math.sin(c * Math.PI);
  return {
    tx: dir * 1160 * k,
    rot: dir * 3.4 * vel,
    blur: 14 * Math.pow(vel, 1.4),
  };
}

/** t06-shrink card shrink-away transform */
export function shrinkCardTransform(p: number): { scale: number; tx: number; ty: number; rot: number; radius: number } {
  const c = clamp01(p);
  const k1 = SNAP(clamp01(c / 0.62));
  const k2 = WHIP(clamp01((c - 0.62) / 0.38));
  return {
    scale: lerp(1, 0.42, k1),
    tx: -230 * k1 - 1260 * k2,
    ty: 36 * k1 + 210 * k2,
    rot: -3.2 * k1 - 13 * k2,
    radius: 24 * k1,
  };
}

/** Deterministic t11-number-jump digit scrambler (no Math.random!) */
export function scrambleNumber(from: number, to: number, p: number, seed = 24): number {
  const c = clamp01(p);
  if (c <= 0.02) return from;
  if (c >= 0.96) return to;
  const base = lerp(from, to, MECH(c));
  const f = Math.floor(c * 18);
  const jitter = ((f * 13 + seed) % 7 - 3) * (1 - c) * Math.max(1, Math.abs(to - from) * 0.08);
  return Math.round(base + jitter);
}

/** Normalized grid standard load curve M(t) in [0..1] */
export function normGridCurve(t: number): number {
  const morning = 0.34 * Math.exp(-Math.pow((t - 0.28) / 0.17, 2));
  const noonDip = -0.10 * Math.exp(-Math.pow((t - 0.50) / 0.11, 2));
  const evening = 0.68 * Math.exp(-Math.pow((t - 0.76) / 0.16, 2));
  return Math.max(0.18, Math.min(1.0, 0.28 + morning + noonDip + evening));
}

/** Noon-peak solar photovoltaic generation curve */
export function pvCurve(t: number): number {
  if (t < 0.08 || t > 0.78) return 0.02;
  return 0.02 + 0.96 * Math.exp(-Math.pow((t - 0.45) / 0.145, 2));
}

/** Dusk-surge residential load curve */
export function duskLoadCurve(t: number): number {
  const base = 0.34 + 0.16 * Math.exp(-Math.pow((t - 0.35) / 0.22, 2));
  const peak18 = 0.56 * Math.exp(-Math.pow((t - 0.75) / 0.14, 2));
  return Math.max(0.25, Math.min(0.98, base + peak18));
}

/** Deterministic individual user curve (for 24-user additive stacking in Act 4) */
export function userCurve(idx: number, t: number): number {
  const phase = 0.18 + ((idx * 37) % 100) / 145;
  const width = 0.09 + ((idx * 17) % 10) * 0.014;
  const amp = 0.35 + ((idx * 23) % 10) * 0.065;
  const bias = 0.15 + ((idx * 11) % 7) * 0.04;
  const spike = amp * Math.exp(-Math.pow((t - phase) / width, 2));
  const eve = (idx % 3 === 0 ? 0.42 : 0.24) * Math.exp(-Math.pow((t - 0.76) / 0.15, 2));
  return Math.min(1.0, bias + spike * 0.65 + eve);
}

/** Build SVG path string for curve y = fn(u) */
export function curvePath(
  fn: (u: number) => number,
  x0: number,
  x1: number,
  yBottom: number,
  height: number,
  progress = 1,
  samples = 96
): string {
  const n = Math.max(2, Math.floor(samples * clamp01(progress)));
  const pts: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / samples;
    const x = x0 + u * (x1 - x0);
    const y = yBottom - fn(u) * height;
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

/** Build closed area SVG path under curve y = fn(u) */
export function areaPath(
  fn: (u: number) => number,
  x0: number,
  x1: number,
  yBottom: number,
  height: number,
  progress = 1,
  samples = 96
): string {
  const n = Math.max(2, Math.floor(samples * clamp01(progress)));
  const pts: string[] = [`M${x0.toFixed(1)},${yBottom.toFixed(1)}`];
  let lastX = x0;
  for (let i = 0; i <= n; i++) {
    const u = i / samples;
    lastX = x0 + u * (x1 - x0);
    const y = yBottom - fn(u) * height;
    pts.push(`L${lastX.toFixed(1)},${y.toFixed(1)}`);
  }
  pts.push(`L${lastX.toFixed(1)},${yBottom.toFixed(1)} Z`);
  return pts.join(' ');
}

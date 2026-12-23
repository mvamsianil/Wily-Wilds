/** Shared world geometry. The hunt takes place on a strip of ground with fake depth: lower on screen = closer. */
export const VIEW_H = 1080;
export const WORLD_W = 3600;
export const HORIZON = 640;
export const LANES = [745, 865, 990] as const;

/** Size of anything standing at ground height y. */
export const scaleAt = (y: number) => 0.68 + ((y - LANES[0]) / (LANES[2] - LANES[0])) * 0.42;

export type Rng = () => number;
/** Small seeded generator (mulberry32), so every level always looks the same. */
export function seeded(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

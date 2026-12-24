import type { Rng } from './world';

/** Help that floats by during a hunt. The player throws a stone at it. */
export type Help = 'clock' | 'ice' | 'darts' | 'moon';
export const HELP: Record<Help, { icon: string; text: string; tint: number }> = {
  clock: { icon: 'i-clock', text: '+10 seconds!', tint: 0xffc13d },
  ice: { icon: 'i-ice', text: 'Frozen! It slows down', tint: 0x8fe9ff },
  darts: { icon: 'dart', text: '+2 darts!', tint: 0xff8a7d },
  moon: { icon: 'i-moon', text: 'Dreamy! It stays sleepy', tint: 0xb79bff },
};
export const EXTRA_TIME = 10;
export const EXTRA_DARTS = 2;
export const ICE_TIME = 6;
export const MOON_TIME = 10;
/** Each kind comes once at most, and no more than this many in one hunt. */
export const MAX_HELP = 2;
/** Seconds until help comes, from and to: the first time, and after that. */
export const FIRST_HELP = [20, 30] as const;
export const LATER_HELP = [25, 35] as const;
/** The wait runs this much faster while darts or time are nearly gone. */
export const HURRY = 2;
export const waitFor = ([a, b]: readonly [number, number], rng: Rng) => a + rng() * (b - a);

/** What comes next: whatever the player is about to run out of, otherwise a surprise. */
export function nextHelp(used: Help[], darts: number, timeShare: number, rng: Rng): Help | null {
  if (used.length >= MAX_HELP) return null;
  const left = (Object.keys(HELP) as Help[]).filter((h) => !used.includes(h));
  if (darts <= 2 && left.includes('darts')) return 'darts';
  if (timeShare < 0.3 && left.includes('clock')) return 'clock';
  return left[Math.floor(rng() * left.length)];
}

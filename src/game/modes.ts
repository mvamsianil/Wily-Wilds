import type { Level } from './data';

/** How hard the hunts are. The player can change it at any time in the main menu. */
export type Mode = 'easy' | 'medium' | 'difficult' | 'hard';
export interface ModeInfo {
  name: string;
  about: string;
  /** Added to the darts of a level. */
  darts: number;
  /** These four multiply what the level says. */
  time: number;
  speed: number;
  smart: number;
  hits: number;
  /** How quickly the creature shakes off sleep, 1 = normal. */
  wake: number;
  /** Share of the darts and of the time that must be left for a star. */
  share: number;
  /** How often help may float by in one hunt. */
  help: number;
  /** Multiplies the points of a catch. */
  reward: number;
}
export const MODES: Record<Mode, ModeInfo> = {
  easy: { name: 'Easy', about: 'One more dart and more time.\nThe creature is calmer.\nStars are easier to get.', darts: 1, time: 1.15, speed: 0.93, smart: 0.85, hits: 1, wake: 0.8, share: 0.4, help: 2, reward: 1 },
  medium: { name: 'Medium', about: 'The normal game.\nHelp floats by up to twice.', darts: 0, time: 1, speed: 1, smart: 1, hits: 1, wake: 1, share: 0.5, help: 2, reward: 1 },
  difficult: { name: 'Difficult', about: 'The creature is faster,\ncleverer and wakes sooner.\nHelp floats by only once.', darts: 0, time: 0.95, speed: 1.07, smart: 1.12, hits: 1.08, wake: 1.3, share: 0.5, help: 1, reward: 1.25 },
  hard: { name: 'Hard', about: 'One dart less and less time.\nThe creature is at its best.\nNo flying help.', darts: -1, time: 0.88, speed: 1.14, smart: 1.25, hits: 1.15, wake: 1.6, share: 0.5, help: 0, reward: 1.5 },
};
export const MODE_IDS = Object.keys(MODES) as Mode[];

/** The same level, made easier or harder. */
export function inMode(l: Level, mode: Mode): Level {
  const m = MODES[mode];
  const t = l.species.traits;
  const traits = { ...t, speed: t.speed * m.speed, smart: Math.min(1, t.smart * m.smart), hits: t.hits * m.hits, wake: m.wake };
  return { ...l, darts: l.darts + m.darts, time: Math.round(l.time * m.time), share: m.share, species: { ...l.species, traits } };
}

/** Asked once and kept on the device only. It doesn't change how hard the game is. */
export const AGES = ['12 or under', '13–20', '21–30', '31–40', '41–50', 'Over 50'] as const;
export type Age = (typeof AGES)[number];
export const isChild = (age: Age | null) => age === AGES[0];

import { Preferences } from '@capacitor/preferences';
import { LEVELS, PER } from './data';
import type { Rack } from './blasters';
import { AGES, isChild, MODES, type Age, type Mode } from './modes';

/** By creature, so adding levels never mixes up someone's progress. */
export interface Progress {
  stars: Record<string, number>;
  best: Record<string, number>;
}
/** Everything stays on the device. */
interface Save extends Rack {
  /** Every game mode has its own stars and best scores. */
  progress: Record<Mode, Progress>;
  /** null until the player has been asked. Never leaves the device. */
  age: Age | null;
  mode: Mode;
  /** Trophies count in all modes together. */
  caught: Record<string, number>;
  muted: boolean;
  vibrate: boolean;
  hints: string[];
  /** Finished hunts since the last ad. */
  hunts: number;
}
const KEY = 'save2';
/** Up to version 0.3.0 stars were stored by level number, in this order. */
const OLD = 'mango lemur hare fox jaguar rat cat raccoon squirrel neon mouse hamster hedgehog glider truffle pup koala weasel badger lion'.split(' ');
const byId = (list: (number | null)[] = []) => Object.fromEntries(list.flatMap((v, i) => (v && OLD[i] ? [[OLD[i], v]] : [])));
const blank = (): Progress => ({ stars: {}, best: {} });
export const save: Save = { progress: { easy: blank(), medium: blank(), difficult: blank(), hard: blank() }, points: 0, spent: 0, up: { power: 0, speed: 0, focus: 0 }, guns: [], gun: 'classic', age: null, mode: 'medium', caught: {}, muted: false, vibrate: true, hints: [], hunts: 0 };

type OldSave = Partial<Save> & Partial<Progress> & { kid?: boolean | null };
/**
 * Takes over a saved game, also from earlier versions. Up to 1.4.0 the age was only "under 12" or not, and set how hard the game was.
 * Later all modes shared one list of stars. Those go to medium, the only way to play for most of that time, or to easy for children.
 */
export function adopt({ kid, stars, best, ...saved }: OldSave) {
  if (kid) Object.assign(save, { age: AGES[0], mode: 'easy' });
  Object.assign(save, saved);
  if (!MODES[save.mode]) save.mode = 'medium';
  if (!stars) return;
  save.progress[save.mode === 'easy' && isChild(save.age) ? 'easy' : 'medium'] = { stars, best: best ?? {} };
  persist();
}

export async function load() {
  try {
    const { value } = await Preferences.get({ key: KEY });
    if (value) return adopt(JSON.parse(value));
    const old = (await Preferences.get({ key: 'save1' })).value;
    if (!old) return;
    const o = JSON.parse(old);
    adopt({ ...o, stars: byId(o.stars), best: byId(o.best) });
  } catch (e) {
    console.warn('Could not read the saved game', e);
  }
}
export const persist = () => void Preferences.set({ key: KEY, value: JSON.stringify(save) }).catch((e) => console.warn('Could not save', e));

/** Set for test builds only (npm run android:test), so testers can go straight to any level. */
export const ALL_OPEN = import.meta.env.VITE_ALL_OPEN === '1';
const idOf = (i: number) => LEVELS[i].species.id;
/** In the mode that is being played. */
export const starsOf = (i: number) => save.progress[save.mode].stars[idOf(i)] ?? 0;
export const bestOf = (i: number) => save.progress[save.mode].best[idOf(i)] ?? 0;
export const totalStars = (mode = save.mode) => Object.values(save.progress[mode].stars).reduce((a, b) => a + b, 0);
/** In whichever mode it went best, for the trophy room. */
export const topStars = (i: number) => Math.max(...Object.values(save.progress).map((p) => p.stars[idOf(i)] ?? 0));
export const topScore = (i: number) => Math.max(...Object.values(save.progress).map((p) => p.best[idOf(i)] ?? 0));

/** With all three stars a level is done, and can't be played again in the same mode. */
export const done = (i: number) => starsOf(i) >= 3;
/** The next level that still has something to win, or -1. */
export const nextOpen = (i: number) => LEVELS.findIndex((_, k) => k > i && !done(k));
export const unlocked = (i: number) => ALL_OPEN || i === 0 || starsOf(i - 1) > 0 || starsOf(i) > 0 || (i % PER === 0 && totalStars() >= i * 1.6);

/** Points only grow by how much a run beats the best one in this mode, so replaying an easy level can't farm them. */
export function record(level: number, stars: number, points: number) {
  const id = idOf(level);
  const p = save.progress[save.mode];
  const gain = Math.max(0, points - bestOf(level));
  save.points += gain;
  p.best[id] = Math.max(bestOf(level), points);
  p.stars[id] = Math.max(starsOf(level), stars);
  const first = !save.caught[id];
  save.caught[id] = (save.caught[id] ?? 0) + 1;
  persist();
  return { gain, first };
}
/** Every creature of the place has been caught in this mode. */
export function placeDone(level: number) {
  const from = level - (level % PER);
  return LEVELS.slice(from, from + PER).every((_, i) => starsOf(from + i) > 0);
}
/** Shows a hint once per player. */
export function once(id: string) {
  if (save.hints.includes(id)) return false;
  save.hints.push(id);
  persist();
  return true;
}
const RANKS: [number, string][] = [[0, 'Rookie Tracker'], [2500, 'Trail Scout'], [6000, 'Keen Eye'], [13000, 'Pathfinder'], [22000, 'Master Tracker'], [33000, 'Legend of the Wilds']];
export const rank = () => RANKS.filter(([p]) => save.points >= p).pop()![1];

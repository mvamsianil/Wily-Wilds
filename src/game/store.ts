import { Preferences } from '@capacitor/preferences';
import { LEVELS, PER } from './data';
import type { Rack } from './blasters';

/** Progress stays on the device. */
interface Save extends Rack {
  /** By creature, so adding levels never mixes up someone's progress. */
  stars: Record<string, number>;
  best: Record<string, number>;
  /** Under 12, for easier hunts. null until the player has been asked. Never leaves the device. */
  kid: boolean | null;
  caught: Record<string, number>;
  muted: boolean;
  vibrate: boolean;
  hints: string[];
}
const KEY = 'save2';
/** Up to version 0.3.0 stars were stored by level number, in this order. */
const OLD = 'mango lemur hare fox jaguar rat cat raccoon squirrel neon mouse hamster hedgehog glider truffle pup koala weasel badger lion'.split(' ');
const byId = (list: (number | null)[] = []) => Object.fromEntries(list.flatMap((v, i) => (v && OLD[i] ? [[OLD[i], v]] : [])));
export const save: Save = { stars: {}, best: {}, points: 0, spent: 0, up: { power: 0, speed: 0, focus: 0 }, guns: [], gun: 'classic', kid: null, caught: {}, muted: false, vibrate: true, hints: [] };

export async function load() {
  try {
    const { value } = await Preferences.get({ key: KEY });
    if (value) return void Object.assign(save, JSON.parse(value));
    const old = (await Preferences.get({ key: 'save1' })).value;
    if (!old) return;
    const o = JSON.parse(old);
    Object.assign(save, o, { stars: byId(o.stars), best: byId(o.best) });
    persist();
  } catch (e) {
    console.warn('Could not read the saved game', e);
  }
}
export const persist = () => void Preferences.set({ key: KEY, value: JSON.stringify(save) }).catch((e) => console.warn('Could not save', e));

/** Set for test builds only (npm run android:test), so testers can go straight to any level. */
export const ALL_OPEN = import.meta.env.VITE_ALL_OPEN === '1';
export const starsOf = (i: number) => save.stars[LEVELS[i].species.id] ?? 0;
export const bestOf = (i: number) => save.best[LEVELS[i].species.id] ?? 0;
export const totalStars = () => Object.values(save.stars).reduce((a, b) => a + b, 0);
export const unlocked = (i: number) => ALL_OPEN || i === 0 || starsOf(i - 1) > 0 || starsOf(i) > 0 || (i % PER === 0 && totalStars() >= i * 1.6);

/** Points only grow by how much a run beats the best one, so replaying an easy level can't farm them. */
export function record(level: number, stars: number, points: number) {
  const id = LEVELS[level].species.id;
  const gain = Math.max(0, points - bestOf(level));
  save.points += gain;
  save.best[id] = Math.max(bestOf(level), points);
  save.stars[id] = Math.max(starsOf(level), stars);
  const first = !save.caught[id];
  save.caught[id] = (save.caught[id] ?? 0) + 1;
  persist();
  return { gain, first };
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

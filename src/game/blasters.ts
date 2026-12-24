import { balance, bonus, type Wallet } from './upgrades';

/** Blasters are bought once and kept. 1 is the first blaster's value, and upgrades count on top of any of them. */
export interface Blaster {
  id: string;
  name: string;
  about: string;
  cost: number;
  /** How sleepy a hit makes the creature. */
  power: number;
  /** How fast a dart flies and the next one is ready. */
  speed: number;
  /** How far from the creature a tap may be and still hit. */
  accuracy: number;
}
export const BLASTERS: Blaster[] = [
  { id: 'classic', name: 'Classic', about: 'Good at everything.', cost: 0, power: 1, speed: 1, accuracy: 1 },
  { id: 'feather', name: 'Feather', about: 'Very quick darts.', cost: 8000, power: 1, speed: 1.4, accuracy: 1.1 },
  { id: 'eagle', name: 'Eagle Eye', about: 'Hard to miss with.', cost: 12000, power: 1, speed: 0.9, accuracy: 1.25 },
  { id: 'thumper', name: 'Thumper', about: 'Strong, but slow.', cost: 18000, power: 1.2, speed: 0.65, accuracy: 0.95 },
  { id: 'comet', name: 'Comet', about: 'The best there is.', cost: 40000, power: 1.25, speed: 1.25, accuracy: 1.2 },
];

export interface Rack extends Wallet {
  /** Blasters that were bought. The first one is always there. */
  guns: string[];
  gun: string;
}
export const blasterOf = (r: Rack) => BLASTERS.find((b) => b.id === r.gun) ?? BLASTERS[0];
export const owns = (r: Rack, b: Blaster) => b.cost === 0 || r.guns.includes(b.id);
/** Buys a blaster, or just picks it up if it is owned already. */
export function choose(r: Rack, b: Blaster) {
  if (!owns(r, b)) {
    if (balance(r) < b.cost) return false;
    r.spent += b.cost;
    r.guns.push(b.id);
  }
  r.gun = b.id;
  return true;
}
/** What a shot is worth right now: the blaster with the player's upgrades. */
export function shot(r: Rack) {
  const b = blasterOf(r);
  return { power: b.power * (1 + bonus(r, 'power')), delay: (1 - bonus(r, 'speed')) / b.speed, reach: b.accuracy * (1 + bonus(r, 'focus')) };
}

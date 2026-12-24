import type { Spot } from './brain';
import { PLACES } from '../places';
import type { Level, ThemeId } from './data';
import { LANES, WORLD_W, seeded } from './world';

export interface PropDef {
  key: string;
  w: number;
  h: number;
  /** Tall things are peeked around, low things are peeked over. */
  peek: 'side' | 'top';
  /** Where the creature stands to drink or eat, so that it reaches over it. */
  stand?: [number, number];
  /** Has writing on it, so it is never mirrored. */
  text?: boolean;
}

/** Every cover must be big enough to hide a crouching creature completely. */
export const COVERS: Record<ThemeId, PropDef[]> = {
  jungle: [
    { key: 'tree', w: 560, h: 900, peek: 'side' },
    { key: 'bush', w: 330, h: 225, peek: 'top' },
    { key: 'rock', w: 310, h: 215, peek: 'top' },
    { key: 'log', w: 400, h: 200, peek: 'top' },
    { key: 'fern', w: 330, h: 240, peek: 'top' },
    { key: 'totem', w: 210, h: 380, peek: 'side' },
  ],
  city: [
    { key: 'car', w: 460, h: 205, peek: 'top' },
    { key: 'cart', w: 330, h: 390, peek: 'side', text: true },
    { key: 'dumpster', w: 320, h: 225, peek: 'top', text: true },
    { key: 'booth', w: 200, h: 400, peek: 'side', text: true },
    { key: 'hedge', w: 350, h: 215, peek: 'top' },
    { key: 'kiosk', w: 340, h: 370, peek: 'side', text: true },
  ],
  kitchen: [
    { key: 'kettle', w: 300, h: 290, peek: 'side' },
    { key: 'toaster', w: 310, h: 225, peek: 'top' },
    { key: 'jar', w: 210, h: 310, peek: 'side', text: true },
    { key: 'pot', w: 370, h: 240, peek: 'top' },
    { key: 'bread', w: 360, h: 210, peek: 'top' },
    { key: 'milk', w: 200, h: 350, peek: 'side', text: true },
  ],
  football: [
    { key: 'dugout', w: 440, h: 265, peek: 'top', text: true },
    { key: 'ballcart', w: 310, h: 245, peek: 'top' },
    { key: 'adboard', w: 420, h: 205, peek: 'top', text: true },
    { key: 'scoreboard', w: 330, h: 390, peek: 'side', text: true },
    { key: 'drum', w: 270, h: 250, peek: 'side', text: true },
    { key: 'kitbag', w: 380, h: 210, peek: 'top', text: true },
  ],
};
export const OPEN: Record<ThemeId, { water: PropDef; food: PropDef }> = {
  jungle: { water: { key: 'pond', w: 360, h: 100, peek: 'top', stand: [-60, -62] }, food: { key: 'fruit', w: 190, h: 90, peek: 'top', stand: [-90, -8] } },
  city: { water: { key: 'hydrant', w: 260, h: 170, peek: 'top', stand: [-120, -20] }, food: { key: 'donuts', w: 200, h: 90, peek: 'top', stand: [-95, -8] } },
  kitchen: { water: { key: 'saucer', w: 280, h: 80, peek: 'top', stand: [-50, -46] }, food: { key: 'cheese', w: 190, h: 110, peek: 'top', stand: [-95, -8] } },
  football: { water: { key: 'sprinkler', w: 300, h: 150, peek: 'top', stand: [-110, -18] }, food: { key: 'popcorn', w: 170, h: 140, peek: 'top', stand: [-92, -8] } },
};

/** Something big that drives past now and then and blocks the shot. */
export const MOVERS: Partial<Record<ThemeId, PropDef>> = {
  city: { key: 'bus', w: 760, h: 330, peek: 'top' },
  football: { key: 'mower', w: 460, h: 300, peek: 'top' },
};

export interface Placed extends Spot {
  def: PropDef;
  flip: boolean;
}

for (const p of PLACES) {
  COVERS[p.id] = p.covers;
  OPEN[p.id] = { water: p.water, food: p.food };
  if (p.mover) MOVERS[p.id] = p.mover;
}

/** Things lying about that the creature can't resist. Whatever it carries slows it down a little. */
export const TREASURES = [
  { key: 't-vase', name: 'vase', weight: 0.12 },
  { key: 't-flower', name: 'flower', weight: 0.06 },
  { key: 't-book', name: 'book', weight: 0.08 },
  { key: 't-ball', name: 'ball', weight: 0.06 },
  { key: 't-teapot', name: 'teapot', weight: 0.1 },
  { key: 't-gem', name: 'gem', weight: 0.08 },
  { key: 't-drum', name: 'drum', weight: 0.12 },
  { key: 't-lamp', name: 'lamp', weight: 0.1 },
];
export interface Treasure extends Spot {
  key: string;
  name: string;
}
/** One to three per level, more in later levels, always different ones. They lie at the front, in plain sight. */
export function treasures(level: Level): Treasure[] {
  const rng = seeded(5000 + level.index * 131);
  const shuffled = <T,>(list: T[]) => list.map((v) => [rng(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  const step = (WORLD_W - 360) / 8;
  const gaps = shuffled([0, 1, 2, 3, 4, 5, 6, 7]);
  const items = shuffled(TREASURES);
  return Array.from({ length: [1, 1, 2, 2, 2, 3, 3, 3][level.index % 8] }, (_, i) => ({ id: 50 + i, kind: 'treasure', x: 180 + (gaps[i] + 0.5) * step, y: LANES[2] + 10, ...items[i] }));
}

/** Same level number, same scene. Water and food always stand in the open, between hiding places. */
export function layout(level: Level): Placed[] {
  const rng = seeded(1000 + level.index * 77);
  const slots = 9;
  const step = (WORLD_W - 360) / (slots - 1);
  const waterSlot = 2 + Math.floor(rng() * 2);
  const foodSlot = 5 + Math.floor(rng() * 2);
  const covers = COVERS[level.theme];
  let bag: PropDef[] = [];
  let lane = Math.floor(rng() * 3);
  const out: Placed[] = [];
  for (let i = 0; i < slots; i++) {
    const x = 180 + i * step + (rng() - 0.5) * 70;
    if (i === waterSlot || i === foodSlot) {
      const kind = i === waterSlot ? 'water' : 'food';
      out.push({ id: i, kind, x, y: LANES[1] + (rng() - 0.3) * 50, def: OPEN[level.theme][kind], flip: false });
      continue;
    }
    if (!bag.length) bag = [...covers].sort(() => rng() - 0.5);
    lane = (lane + 1 + Math.floor(rng() * 2)) % 3;
    out.push({ id: i, kind: 'cover', x, y: LANES[lane] + (rng() - 0.5) * 24, def: bag.pop()!, flip: rng() < 0.5 });
  }
  return out;
}

import type { Backdrop } from '../art/backdrops';
import type { Painter } from '../art/props';
import type { Traits } from '../game/brain';
import type { Air, Ear, Hat, Mark, Species, Tail } from '../game/data';
import type { PropDef } from '../game/layout';

/** One place with everything that belongs to it. To add a place, write a file like these and list it in index.ts. */
export interface Place {
  id: string;
  name: string;
  tagline: string;
  air: Air;
  species: Species[];
  covers: PropDef[];
  water: PropDef;
  food: PropDef;
  mover?: PropDef;
  props: Record<string, Painter>;
  backdrop: Backdrop;
}

/** S = sprinter, T = tough, G = glutton, B = brainy, L = legend. */
type Kind = 'S' | 'T' | 'G' | 'B' | 'L';
/** Name, kind, note in the trophy room, "fur dark light accent", "ear tail mark hat". */
export type Row = [name: string, kind: Kind, bio: string, colors: string, looks: string];

/** Creatures get cleverer from the first level of a place to its eighth. The kind adds the character. */
function traits(kind: Kind, slot: number): Traits {
  const k = slot / 7;
  const is = (x: Kind, v: number) => (kind === x ? v : 0);
  return {
    speed: 1 + 0.15 * k + is('S', 0.28) - is('T', 0.15) + is('L', 0.08),
    stamina: 0.82 + 0.15 * k - is('S', 0.18) + is('T', 0.1) + is('B', 0.08),
    thirst: 1.25 + 0.15 * k + is('S', 0.2),
    hunger: 1.35 + is('G', 0.4),
    smart: Math.min(1, 0.38 + 0.45 * k + is('B', 0.12) + is('L', 0.12)),
    hits: 3.2 + 0.75 * k + is('T', 0.55) + is('L', 0.5),
  };
}

type Def = [key: string, w: number, h: number, peek: 'side' | 'top', text?: 'text'];
type Open = [key: string, w: number, h: number, standX: number, standY: number];

interface Draft extends Omit<Place, 'species' | 'covers' | 'water' | 'food' | 'mover'> {
  species: Row[];
  covers: Def[];
  water: Open;
  food: Open;
  mover?: [key: string, w: number, h: number];
}

export function place(d: Draft): Place {
  // Painters are named after their place, so two places can both have a "box".
  const key = (k: string) => `${d.id}:${k}`;
  const open = ([k, w, h, x, y]: Open): PropDef => ({ key: key(k), w, h, peek: 'top', stand: [x, y] });
  return {
    ...d,
    props: Object.fromEntries(Object.entries(d.props).map(([k, v]) => [key(k), v])),
    covers: d.covers.map(([k, w, h, peek, text]) => ({ key: key(k), w, h, peek, text: !!text })),
    water: open(d.water),
    food: open(d.food),
    mover: d.mover && { key: key(d.mover[0]), w: d.mover[1], h: d.mover[2], peek: 'top' },
    species: d.species.map(([name, kind, bio, colors, looks], i) => {
      const [fur, dark, light, accent] = colors.split(' ');
      const [ear, tail, mark, hat] = looks.split(' ') as [Ear, Tail, Mark, Hat];
      return { id: name.toLowerCase().replace(/[^a-z]/g, ''), name, bio, rarity: kind === 'L' ? 3 : i < 3 ? 1 : 2, fur, dark, light, accent, ear, tail, mark, hat, traits: traits(kind, i) };
    }),
  };
}

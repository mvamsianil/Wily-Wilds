import { PLACES } from '../places';
import type { Traits } from './brain';

export type Ear = 'round' | 'cat' | 'long' | 'fox' | 'small' | 'floppy' | 'horn' | 'none';
export type Tail = 'curl' | 'bushy' | 'ring' | 'thin' | 'stub' | 'none';
export type Mark = 'face' | 'mask' | 'stripes' | 'spots' | 'spikes' | 'patch' | 'plain';
export type Hat =
  | 'none' | 'leaf' | 'scarf' | 'cap' | 'goggles' | 'chef' | 'headband' | 'crown' | 'flower'
  | 'grad' | 'glasses' | 'shades' | 'cowboy' | 'beanie' | 'wizard' | 'helmet' | 'pirate' | 'bow' | 'tophat';
export type ThemeId = string;
/** What a place sounds like. */
export type Air = 'nature' | 'street' | 'room' | 'crowd' | 'sea' | 'wind' | 'space';

export interface Species {
  id: string;
  name: string;
  /** Shown in the trophy room: how to outsmart it. */
  bio: string;
  rarity: 1 | 2 | 3;
  fur: string;
  dark: string;
  light: string;
  accent: string;
  ear: Ear;
  tail: Tail;
  mark: Mark;
  hat: Hat;
  traits: Traits;
}

export interface Level {
  index: number;
  theme: ThemeId;
  species: Species;
  darts: number;
  time: number;
  lures: number;
  /** Share of the darts and of the time that must be left for a star. */
  share: number;
}

export interface Theme {
  id: ThemeId;
  name: string;
  tagline: string;
  air: Air;
  species: Species[];
}

const t = (speed: number, stamina: number, thirst: number, hunger: number, smart: number, hits: number): Traits => ({ speed, stamina, thirst, hunger, smart, hits: Math.max(3.2, 0.9 + hits * 0.8) });

const CLASSIC: Theme[] = [
  {
    id: 'jungle',
    name: 'Whispering Jungle',
    tagline: 'Trees, ferns and mossy rocks',
    air: 'nature',
    species: [
      { id: 'mango', name: 'Mango Monkey', bio: 'Never far from fruit.', rarity: 1, fur: '#b8703a', dark: '#7a431f', light: '#f6d3a2', accent: '#ff9d2e', ear: 'round', tail: 'curl', mark: 'face', hat: 'none', traits: t(0.8, 0.8, 1, 1.7, 0.15, 2) },
      { id: 'lemur', name: 'Loopy Lemur', bio: 'Curious. It cannot resist one more peek.', rarity: 1, fur: '#8f97ab', dark: '#434a60', light: '#f3f3f7', accent: '#ffc83d', ear: 'round', tail: 'ring', mark: 'mask', hat: 'flower', traits: t(0.95, 0.9, 1.2, 1.3, 0.35, 2.5) },
      { id: 'coati', name: 'Cocoa Coati', bio: 'Eats, runs, eats again.', rarity: 1, fur: '#8a5a3c', dark: '#3f2416', light: '#f4dcc0', accent: '#ffb347', ear: 'small', tail: 'ring', mark: 'mask', hat: 'leaf', traits: t(1, 0.9, 1.2, 1.6, 0.5, 3) },
      { id: 'hare', name: 'Bolt Hare', bio: 'Very fast, but runs out of breath. Keep it running.', rarity: 2, fur: '#d9b48a', dark: '#94693f', light: '#fff1dd', accent: '#ff7a8a', ear: 'long', tail: 'stub', mark: 'plain', hat: 'leaf', traits: t(1.3, 0.55, 1.4, 1, 0.45, 3) },
      { id: 'sloth', name: 'Sly Sloth', bio: 'Slow feet, quick mind. It never forgets a dart.', rarity: 2, fur: '#a89a7c', dark: '#5a4c38', light: '#f3ead2', accent: '#7fc34e', ear: 'small', tail: 'stub', mark: 'mask', hat: 'flower', traits: t(0.8, 1.3, 1.1, 1.3, 0.9, 3) },
      { id: 'fox', name: 'Fern Fox', bio: 'Remembers every place you have shot at.', rarity: 2, fur: '#ee7a35', dark: '#8a3517', light: '#ffeeda', accent: '#5fbf4a', ear: 'fox', tail: 'bushy', mark: 'plain', hat: 'scarf', traits: t(1.05, 1, 1.4, 0.8, 0.75, 3) },
      { id: 'ocelot', name: 'Moon Ocelot', bio: 'Changes its mind halfway.', rarity: 2, fur: '#d8b27a', dark: '#4a2f1c', light: '#fff4df', accent: '#7ad0ff', ear: 'cat', tail: 'ring', mark: 'spots', hat: 'scarf', traits: t(1.2, 1, 1.4, 1.2, 0.85, 3.5) },
      { id: 'jaguar', name: 'Sun Jaguar', bio: 'Legend of the jungle. Tire it out, then strike.', rarity: 3, fur: '#f7b733', dark: '#6b3c12', light: '#fff2cc', accent: '#ff5d3d', ear: 'cat', tail: 'thin', mark: 'spots', hat: 'crown', traits: t(1.2, 1.1, 1.5, 1.1, 0.9, 4) },
    ],
  },
  {
    id: 'city',
    name: 'Sunset City',
    tagline: 'Cars, carts and shop fronts',
    air: 'street',
    species: [
      { id: 'rat', name: 'Pizza Rat', bio: 'Thinks with its stomach. Lures work wonders.', rarity: 1, fur: '#9a93a3', dark: '#5b5466', light: '#efe6ea', accent: '#e5483b', ear: 'round', tail: 'thin', mark: 'plain', hat: 'cap', traits: t(0.9, 0.9, 1, 1.8, 0.35, 2.5) },
      { id: 'cat', name: 'Alley Cat', bio: 'Patient. It can sit still all day.', rarity: 1, fur: '#5e6a86', dark: '#2d3449', light: '#dfe5f2', accent: '#ff5d73', ear: 'cat', tail: 'thin', mark: 'stripes', hat: 'scarf', traits: t(1.05, 0.9, 1.2, 1, 0.5, 3) },
      { id: 'pug', name: 'Postal Pug', bio: 'Short of breath. Make it run its whole round.', rarity: 1, fur: '#e3c08c', dark: '#4a3226', light: '#fff0d6', accent: '#3f6fd8', ear: 'small', tail: 'curl', mark: 'face', hat: 'cap', traits: t(1.05, 0.8, 1.4, 1.5, 0.6, 3.2) },
      { id: 'raccoon', name: 'Rooftop Raccoon', bio: 'A masked thief who dodges near misses.', rarity: 2, fur: '#8b8f98', dark: '#34373f', light: '#f1f1ec', accent: '#3fa7ff', ear: 'cat', tail: 'ring', mark: 'mask', hat: 'none', traits: t(1, 1.1, 1.3, 1.4, 0.65, 3) },
      { id: 'bunny', name: 'Subway Bunny', bio: 'Always late, always running. It needs a lot of water.', rarity: 2, fur: '#c7a8d8', dark: '#6d4a86', light: '#fdf3ff', accent: '#ffd447', ear: 'long', tail: 'stub', mark: 'plain', hat: 'headband', traits: t(1.35, 0.75, 1.6, 1.2, 0.7, 3) },
      { id: 'squirrel', name: 'Turbo Squirrel', bio: 'Blink and it is gone. It gets thirsty fast.', rarity: 2, fur: '#c2582c', dark: '#732c12', light: '#ffe6cd', accent: '#2ec4b6', ear: 'small', tail: 'bushy', mark: 'plain', hat: 'goggles', traits: t(1.4, 0.65, 1.7, 1.2, 0.7, 3.5) },
      { id: 'ferret', name: 'Taxi Ferret', bio: 'Knows every short cut in the city.', rarity: 2, fur: '#f2c641', dark: '#4b3a14', light: '#fff8dc', accent: '#2b2f3f', ear: 'small', tail: 'bushy', mark: 'stripes', hat: 'goggles', traits: t(1.3, 1, 1.3, 1.5, 0.85, 3.5) },
      { id: 'neon', name: 'Neon Fox', bio: 'Only seen at sunset. Save darts for its tired moments.', rarity: 3, fur: '#7b4dff', dark: '#33148a', light: '#d9fbff', accent: '#22f0d8', ear: 'fox', tail: 'bushy', mark: 'stripes', hat: 'crown', traits: t(1.25, 0.95, 1.5, 1.4, 0.92, 4.3) },
    ],
  },
  {
    id: 'kitchen',
    name: 'Midnight Kitchen',
    tagline: 'Pots, jars and loaves of bread',
    air: 'room',
    species: [
      { id: 'mouse', name: 'Cheddar Mouse', bio: 'You already know what it dreams of.', rarity: 1, fur: '#c9c4cf', dark: '#857d92', light: '#fff5f2', accent: '#ffc533', ear: 'round', tail: 'thin', mark: 'plain', hat: 'none', traits: t(1.05, 0.8, 1, 1.9, 0.45, 2.5) },
      { id: 'hamster', name: 'Chef Hamster', bio: 'Short legs, big lunch. Tires quickly.', rarity: 1, fur: '#f0b063', dark: '#b06d2a', light: '#fff6e6', accent: '#ffffff', ear: 'small', tail: 'stub', mark: 'face', hat: 'chef', traits: t(1.05, 0.8, 1.3, 1.5, 0.55, 3.2) },
      { id: 'butter', name: 'Butter Bunny', bio: 'Slips out of reach like butter.', rarity: 1, fur: '#ffe08a', dark: '#c08a2a', light: '#fffbe8', accent: '#ff7a8a', ear: 'long', tail: 'stub', mark: 'plain', hat: 'flower', traits: t(1.15, 0.8, 1.4, 1.3, 0.6, 3) },
      { id: 'hedgehog', name: 'Crumb Hedgehog', bio: 'Prickly, careful and always hungry.', rarity: 2, fur: '#c79a6c', dark: '#5d4030', light: '#ffeed6', accent: '#ff8fab', ear: 'small', tail: 'stub', mark: 'spikes', hat: 'flower', traits: t(1, 1.1, 1.2, 1.7, 0.75, 3.5) },
      { id: 'panda', name: 'Pepper Panda', bio: 'Loves to eat, hates to run. Hard to put to sleep.', rarity: 2, fur: '#f4f1ea', dark: '#2a2a36', light: '#ffffff', accent: '#ff6b5e', ear: 'round', tail: 'stub', mark: 'mask', hat: 'chef', traits: t(0.95, 0.9, 1.2, 1.8, 0.8, 4) },
      { id: 'glider', name: 'Sugar Glider', bio: 'Leaps away from darts. Aim ahead of it.', rarity: 2, fur: '#a9b4c9', dark: '#3c4763', light: '#ffffff', accent: '#ff9ecf', ear: 'long', tail: 'ring', mark: 'stripes', hat: 'goggles', traits: t(1.35, 0.9, 1.5, 1.3, 0.85, 3.5) },
      { id: 'chipmunk', name: 'Cinnamon Chipmunk', bio: 'Tiny pauses, sudden sprints. Watch the gaps.', rarity: 2, fur: '#c9743a', dark: '#5e2c14', light: '#ffeace', accent: '#38c1a8', ear: 'small', tail: 'bushy', mark: 'stripes', hat: 'scarf', traits: t(1.4, 0.95, 1.4, 1.5, 0.9, 3.5) },
      { id: 'truffle', name: 'King Truffle', bio: 'Royal, greedy and very clever. The final trophy.', rarity: 3, fur: '#ff9fb0', dark: '#b4506a', light: '#ffe3e6', accent: '#8e44ff', ear: 'cat', tail: 'curl', mark: 'spots', hat: 'crown', traits: t(1.3, 1, 1.4, 1.8, 1, 5) },
    ],
  },
  {
    id: 'football',
    name: 'Champions Ground',
    tagline: 'Dugouts, drums and kit bags',
    air: 'crowd',
    species: [
      { id: 'pup', name: 'Dribble Pup', bio: 'All energy, no plan. Let it run itself tired.', rarity: 1, fur: '#e8c48f', dark: '#8a5a30', light: '#fff6e6', accent: '#f0483e', ear: 'small', tail: 'curl', mark: 'face', hat: 'headband', traits: t(1.1, 0.7, 1.3, 1.5, 0.45, 2.5) },
      { id: 'koala', name: 'Keeper Koala', bio: 'Slow but hard to put to sleep. Follow up every hit.', rarity: 1, fur: '#9fb0bd', dark: '#4c5c6b', light: '#eef4f7', accent: '#38c172', ear: 'round', tail: 'stub', mark: 'plain', hat: 'cap', traits: t(0.85, 1, 1.1, 1.6, 0.55, 3.5) },
      { id: 'halftime', name: 'Halftime Hare', bio: 'Sprints for ten seconds, rests for five.', rarity: 1, fur: '#d6d9e0', dark: '#7b8296', light: '#ffffff', accent: '#38c172', ear: 'long', tail: 'stub', mark: 'plain', hat: 'headband', traits: t(1.35, 0.6, 1.4, 1.3, 0.65, 3) },
      { id: 'weasel', name: 'Winger Weasel', bio: 'The fastest on the pitch, and the thirstiest.', rarity: 2, fur: '#b06a3c', dark: '#5c2f18', light: '#fff0d8', accent: '#3fa7ff', ear: 'small', tail: 'bushy', mark: 'stripes', hat: 'headband', traits: t(1.45, 0.7, 1.6, 1.3, 0.75, 3) },
      { id: 'lynx', name: 'Referee Lynx', bio: 'Sees everything, forgives nothing.', rarity: 2, fur: '#cdb89a', dark: '#4e4031', light: '#fff7ea', accent: '#2b2f3f', ear: 'fox', tail: 'stub', mark: 'spots', hat: 'cap', traits: t(1.1, 1.1, 1.3, 1.4, 0.9, 3.5) },
      { id: 'badger', name: 'Captain Badger', bio: 'Reads the game and never hides in the same place twice.', rarity: 2, fur: '#7c8594', dark: '#262b36', light: '#f7f7f2', accent: '#ffb02e', ear: 'round', tail: 'stub', mark: 'mask', hat: 'scarf', traits: t(1.05, 1.1, 1.3, 1.5, 0.9, 3.5) },
      { id: 'cheetah', name: 'Striker Cheetah', bio: 'Nothing is faster. Only an empty tank stops it.', rarity: 2, fur: '#f6c25b', dark: '#3f2a18', light: '#fff5d6', accent: '#e5383b', ear: 'round', tail: 'thin', mark: 'spots', hat: 'headband', traits: t(1.55, 0.75, 1.6, 1.4, 0.9, 3.5) },
      { id: 'lion', name: 'Champion Lion', bio: 'King of the cup. It has never lost at home.', rarity: 3, fur: '#f2b04a', dark: '#a4501c', light: '#ffedc4', accent: '#e5383b', ear: 'round', tail: 'thin', mark: 'spikes', hat: 'crown', traits: t(1.22, 1, 1.4, 1.8, 0.95, 4.6) },
    ],
  },
];

/** Every place in the order it is unlocked. */
export const THEMES: Theme[] = [...CLASSIC, ...PLACES];

/** Levels in every place. */
export const PER = 8;
export const LEVELS: Level[] = THEMES.flatMap((th, ti) =>
  th.species.map((species, i) => ({
    index: ti * PER + i,
    theme: th.id,
    species,
    darts: Math.round(5.5 + species.traits.hits) + (species.rarity === 3 ? 1 : 0),
    time: 74 + species.rarity * 8,
    lures: species.rarity === 1 ? 1 : 2,
    share: 0.5,
  })),
);
export const SPECIES = THEMES.flatMap((th) => th.species);
export const themeOf = (id: ThemeId) => THEMES.find((x) => x.id === id)!;

/** Players under 12 get a slightly easier hunt: one more dart, more time, and a creature that is slower, less clever and sleepier. */
export function easier(l: Level): Level {
  const { traits } = l.species;
  return { ...l, darts: l.darts + 1, time: Math.round(l.time * 1.15), share: 0.4, species: { ...l.species, traits: { ...traits, speed: traits.speed * 0.93, smart: traits.smart * 0.85, wake: 0.8 } } };
}

/** 1 star for the catch, one for saving darts, one for being quick. */
export const earned = (l: Level, dartsLeft: number, timeLeft: number) => [true, dartsLeft >= l.darts * l.share, timeLeft >= l.time * l.share];
export const starsFor = (l: Level, dartsLeft: number, timeLeft: number) => earned(l, dartsLeft, timeLeft).filter(Boolean).length;
export function pointsFor(l: Level, dartsLeft: number, timeLeft: number, bonus: number) {
  return l.species.rarity * 500 + dartsLeft * 40 + Math.floor(timeLeft) * 5 + bonus;
}

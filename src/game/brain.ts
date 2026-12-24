import { clamp, scaleAt, type Rng } from './world';

/**
 * The creature's mind. No graphics in here, so it can be tested and balanced on its own.
 *
 * It hears darts, remembers which hiding places were shot at, and runs between cover.
 * What gives it away is its body: running tires it, and thirst and hunger grow until it must come out.
 */
export type State = 'hide' | 'peek' | 'move' | 'drink' | 'eat' | 'pant' | 'tease' | 'grab' | 'caught';
export type SpotKind = 'cover' | 'water' | 'food' | 'lure' | 'treasure';
/** How it makes fun of a hunter who fired at a peeking creature. */
export type Tease = 'laugh' | 'tongue' | 'wave';
const TEASES: Tease[] = ['laugh', 'tongue', 'wave'];
/** However much it carries, it never gets slower than this. */
const MAX_LOAD = 0.3;

export interface Spot {
  id: number;
  kind: SpotKind;
  x: number;
  y: number;
  /** Treasure only: how much it slows the creature that carries it. 0.1 = 10%. */
  weight?: number;
}

export interface Traits {
  /** Running speed, 1 = normal. */
  speed: number;
  /** How long it can run, 1 = normal. */
  stamina: number;
  /** How quickly it gets thirsty and hungry, 1 = normal. */
  thirst: number;
  hunger: number;
  /** 0 = careless, 1 = remembers danger, dodges and reacts fast. */
  smart: number;
  /** Sleep darts needed (weak moments and head hits count for more). */
  hits: number;
  /** How quickly it shakes off sleep, 1 = normal. */
  wake?: number;
}

export type BrainEvent = 'bolt' | 'arrive' | 'exhausted' | 'recovered' | 'dodge' | 'peek' | 'lureEaten' | 'tease' | 'grab' | 'caught';

const HOP_TIME = 0.5;

export class Brain {
  state: State = 'hide';
  spot: Spot | null;
  target: Spot | null = null;
  x: number;
  y: number;
  dir: 1 | -1 = 1;
  running = false;
  stamina = 1;
  thirst: number;
  hunger: number;
  alert = 0.15;
  sleep = 0;
  /** Which side it leans out of when peeking. */
  peekSide: 1 | -1 = 1;
  hop = 0;
  /** The way it teases right now, or did last. */
  tease: Tease | null = null;
  /** Treasure it has picked up, oldest first. */
  readonly carried: Spot[] = [];
  /** Seconds left of being frozen (slow), and of a sleep that doesn't wear off. */
  chill = 0;
  dream = 0;
  /** Time until it pops up to tease, or below zero if it won't. */
  private teaseIn = -1;
  private timer = 2;
  /** Delay before a scare turns into running. This is the player's window for a second dart. */
  private react = -1;
  private hopCooldown = 0;
  private danger = new Map<number, number>();
  /** Time until it reconsiders while on its way, and how often it may still change its mind. */
  private whim = 0;
  private turns = 0;
  private events: BrainEvent[] = [];

  constructor(
    readonly traits: Traits,
    readonly spots: Spot[],
    private rng: Rng,
    start?: Spot,
  ) {
    const covers = spots.filter((s) => s.kind === 'cover');
    this.spot = start ?? covers[Math.floor(rng() * covers.length)];
    this.x = this.spot.x;
    this.y = this.spot.y;
    this.thirst = 0.15 + rng() * 0.25;
    this.hunger = 0.1 + rng() * 0.25;
  }

  /** Out of breath: darts work better now. */
  get weak() {
    return this.state === 'pant';
  }
  /** Protected at water and food (lures too): it stands wide open there, so catching it would be too easy. */
  get safe() {
    return this.state === 'drink' || this.state === 'eat';
  }
  /** How much its treasure slows it down. */
  get load() {
    return Math.min(MAX_LOAD, this.carried.reduce((a, s) => a + (s.weight ?? 0), 0));
  }
  get hidden() {
    return this.state === 'hide';
  }
  get tiredness() {
    return 1 - this.stamina;
  }
  dangerOf(s: Spot) {
    return this.danger.get(s.id) ?? 0;
  }

  /** What it needs most right now, for the thought bubble. */
  get need(): 'water' | 'food' | 'rest' | null {
    if (this.state === 'pant' || this.stamina < 0.25) return 'rest';
    if (this.state === 'drink') return 'water';
    if (this.state === 'eat') return 'food';
    const top = Math.max(this.thirst, this.hunger);
    if (top < 0.5) return null;
    return this.thirst >= this.hunger ? 'water' : 'food';
  }

  drain(): BrainEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  update(dt: number) {
    if (this.state === 'caught') return;
    const { traits: t } = this;
    const effort = this.state === 'move' && this.running ? 1.8 : 1;
    this.thirst = clamp(this.thirst + (dt / 34) * t.thirst * effort);
    this.hunger = clamp(this.hunger + (dt / 46) * t.hunger * effort);
    this.alert = clamp(this.alert - dt * (0.085 - 0.03 * t.smart));
    // It slowly shakes the sleep off, so a hunt can't be won by plinking away from time to time.
    if (this.dream <= 0) this.sleep = clamp(this.sleep - dt * 0.016 * (t.wake ?? 1));
    this.dream -= dt;
    this.chill -= dt;
    this.hopCooldown -= dt;
    this.hop = Math.max(0, this.hop - dt / HOP_TIME);
    for (const [id, d] of this.danger) this.danger.set(id, d * Math.exp(-dt / (12 + 22 * t.smart)));

    if (this.react >= 0) {
      this.react -= dt;
      if (this.react < 0 && this.state !== 'pant') {
        this.goTo(this.pickCover(true), true);
        this.events.push('bolt');
      }
    }

    this.timer -= dt;
    switch (this.state) {
      case 'hide':
        this.recover(dt);
        if (this.teaseIn >= 0 && this.react < 0) {
          this.teaseIn -= dt;
          if (this.teaseIn < 0) this.startTease();
          break;
        }
        if (this.timer <= 0 && this.react < 0) this.decide();
        break;
      case 'tease':
        this.recover(dt * 0.5);
        if (this.timer <= 0) this.hide(0.4 + this.rng() * 1.6);
        break;
      case 'grab':
        if (this.timer <= 0) {
          this.take(this.spot!);
          this.leaveOpen();
        }
        break;
      case 'peek':
        this.recover(dt * 0.5);
        if (this.timer <= 0) this.hide(0.6 + this.rng() * 1.2);
        break;
      case 'drink':
        this.thirst = clamp(this.thirst - dt * 0.3);
        this.recover(dt);
        if (this.thirst < 0.05) this.leaveOpen();
        break;
      case 'eat':
        this.hunger = clamp(this.hunger - dt * 0.27);
        if (this.hunger < 0.05 || this.timer <= 0) {
          if (this.spot?.kind === 'lure') this.eatLure(this.spot);
          this.leaveOpen();
        }
        break;
      case 'pant':
        this.stamina = clamp(this.stamina + dt * 0.11);
        if (this.timer <= 0) {
          this.events.push('recovered');
          this.goTo(this.pickCover(false), this.alert > 0.4);
        }
        break;
      case 'move':
        this.move(dt);
    }
  }

  /** A dart or a pebble landed at (x, y). */
  hear(x: number, y: number, kind: 'dart' | 'pebble') {
    if (this.state === 'caught') return;
    const d = Math.hypot(x - this.x, y - (this.y - 70));
    const loud = clamp(1 - d / 1100);
    this.alert = clamp(this.alert + 0.05 + loud * (kind === 'dart' ? 0.4 : 0.25));
    for (const s of this.spots) {
      if (s.kind !== 'cover') continue;
      const near = Math.hypot(s.x - x, s.y - 90 - y);
      if (near < 260) this.danger.set(s.id, this.dangerOf(s) + (1 - near / 260) * (0.5 + this.traits.smart));
    }
    if (this.state === 'move') {
      if (d < 230 && this.traits.smart > 0.3 && this.hopCooldown <= 0 && this.stamina > 0.15) this.dodge();
      if (loud > 0.4) this.running = true;
      return;
    }
    if (this.state === 'pant') {
      this.stamina = clamp(this.stamina + loud * 0.06);
      return;
    }
    if (this.state === 'hide') {
      if (d < 280 && this.rng() < (kind === 'pebble' ? 1 : 0.8)) this.startle();
      else this.timer = Math.max(this.timer, 0.8 + this.alert);
      return;
    }
    if (loud > 0.45) this.startle();
    else if (this.state === 'peek') this.hide(1.5);
  }

  /** It sees the dart coming while it peeks: it ducks, and the dart is wasted. */
  duck(): boolean {
    if (this.state !== 'peek' && this.state !== 'tease') return false;
    // It teases once for each peek, so a second dart is not laughed at again.
    const tease = this.state === 'peek';
    this.alert = clamp(this.alert + 0.3);
    if (this.spot) this.danger.set(this.spot.id, this.dangerOf(this.spot) + 0.7);
    this.hide(0.4 + this.rng() * 2.2);
    this.teaseIn = tease ? 0.4 : -1;
    return true;
  }

  /** Hit by a sleep dart. `boost` is the player's power upgrade. Returns how much it counted for, without the upgrade. */
  hit(head: boolean, boost = 1): number {
    if (this.state === 'caught') return 0;
    if (this.safe) {
      this.alert = 1;
      this.startle();
      return 0;
    }
    const power = (head ? 1.5 : 1) + (this.weak ? 1 : 0);
    this.sleep = clamp(this.sleep + (power * boost) / this.traits.hits);
    this.alert = 1;
    if (this.sleep >= 0.999) {
      this.sleep = 1;
      this.state = 'caught';
      this.events.push('caught');
    } else {
      this.stamina = Math.max(this.stamina, 0.32);
      if (this.state === 'pant') this.timer = 0;
      if (this.state !== 'move') this.startle();
      else this.running = true;
    }
    return power;
  }

  addLure(s: Spot) {
    this.spots.push(s);
  }

  private startTease() {
    const other = TEASES.filter((t) => t !== this.tease);
    this.tease = other[Math.floor(this.rng() * other.length)];
    this.state = 'tease';
    this.timer = 1.3;
    this.events.push('tease');
  }

  private take(s: Spot) {
    const i = this.spots.indexOf(s);
    if (i < 0) return;
    this.spots.splice(i, 1);
    this.carried.push(s);
    this.events.push('grab');
  }

  private startle() {
    if (this.react < 0) this.react = 0.42 - 0.24 * this.traits.smart;
  }

  private dodge() {
    this.hop = 1;
    this.hopCooldown = 1.6 - this.traits.smart * 0.7;
    this.stamina = clamp(this.stamina - 0.07);
    this.events.push('dodge');
  }

  private recover(dt: number) {
    // A thirsty creature hardly gets its breath back, so waiting pays off for the hunter.
    this.stamina = clamp(this.stamina + dt * 0.075 * this.traits.stamina * (1 - 0.8 * this.thirst));
  }

  private hide(time: number) {
    this.state = 'hide';
    this.timer = time;
  }

  private decide() {
    const need = this.pickNeed();
    if (need) return this.goTo(need, this.alert > 0.45);
    const loot = this.alert < 0.6 && this.nearestTreasure();
    if (loot && this.rng() < 0.75) return this.goTo(loot, false);
    const here = this.spot && this.spot.kind === 'cover' ? this.dangerOf(this.spot) : 1;
    // Curious when calm: looks around before it moves on.
    if (here < 0.5 && this.rng() < 0.62) {
      this.state = 'peek';
      this.peekSide = this.rng() < 0.5 ? -1 : 1;
      this.dir = this.peekSide;
      this.timer = 0.9 + this.rng() * 1.1 - this.alert * 0.4;
      this.events.push('peek');
      return;
    }
    this.goTo(this.pickCover(false), this.alert > 0.35 || this.rng() < 0.35);
  }

  private nearestTreasure(): Spot | null {
    const list = this.spots.filter((s) => s.kind === 'treasure');
    return list.sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x))[0] ?? null;
  }

  private pickNeed(): Spot | null {
    let best: Spot | null = null;
    let bestScore = 0;
    for (const s of this.spots) {
      if (s.kind === 'cover' || s.kind === 'treasure') continue;
      const want = s.kind === 'water' ? this.thirst : this.hunger + (s.kind === 'lure' ? 0.3 : 0);
      const dist = Math.abs(s.x - this.x) / 3600;
      // Fear holds it back until the need is desperate.
      const score = want > 0.92 && s.kind !== 'lure' ? 2 - dist : want - 0.5 - this.alert * 0.7 - dist * 0.3;
      if (score > bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return best;
  }

  private pickCover(fleeing: boolean): Spot {
    let best: Spot | null = null;
    let bestScore = -Infinity;
    for (const s of this.spots) {
      if (s.kind !== 'cover' || s === this.spot || s === this.target) continue;
      const dist = Math.hypot(s.x - this.x, s.y - this.y) / 900;
      const score =
        this.rng() * 0.7 - this.dangerOf(s) * (0.4 + 1.6 * this.traits.smart) - dist * (0.6 + this.tiredness) + (fleeing && dist < 0.3 ? -0.5 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = s;
      }
    }
    return best!;
  }

  private goTo(s: Spot, run: boolean) {
    this.target = s;
    this.spot = null;
    this.teaseIn = -1;
    this.state = 'move';
    this.running = run;
    this.react = -1;
    this.whim = 0.3 + this.rng() * 0.9;
    this.turns = 2;
    if (s.x !== this.x) this.dir = s.x > this.x ? 1 : -1;
  }

  private leaveOpen() {
    this.goTo(this.pickCover(false), this.alert > 0.3);
  }

  private eatLure(s: Spot) {
    const i = this.spots.indexOf(s);
    if (i >= 0) this.spots.splice(i, 1);
    this.events.push('lureEaten');
  }

  /** On the way it may sprint, slow down or turn to another place, so its path can't be predicted. */
  private reconsider(dt: number) {
    this.whim -= dt;
    if (this.whim > 0 || this.target?.kind !== 'cover') return;
    this.whim = 0.35 + this.rng() * 0.8;
    const roll = this.rng();
    if (this.turns > 0 && roll < 0.15 + 0.3 * this.traits.smart) {
      this.turns--;
      const s = this.pickCover(false);
      this.target = s;
      if (s.x !== this.x) this.dir = s.x > this.x ? 1 : -1;
    } else if (roll > 0.6) this.running = !this.running || this.alert > 0.5;
    // A clever one saves its breath when nobody is chasing it.
    if (this.traits.smart > 0.5 && this.alert < 0.5 && this.stamina < 0.2) this.running = false;
  }

  private move(dt: number) {
    this.reconsider(dt);
    const s = this.target!;
    const { traits: t } = this;
    if (this.running && this.stamina <= 0) {
      this.state = 'pant';
      this.timer = 3.2 / Math.sqrt(t.stamina);
      this.target = null;
      this.events.push('exhausted');
      return;
    }
    // Sleepy creatures stumble along more slowly.
    const pace = (this.running ? 690 * t.speed : 270) * (1 - 0.35 * this.sleep) * (1 - this.load) * (this.chill > 0 ? 0.5 : 1) * scaleAt(this.y);
    this.stamina = clamp(this.stamina - (dt * (this.running ? 0.17 : 0.03)) / t.stamina);
    const dx = s.x - this.x;
    const dy = s.y - this.y;
    const dist = Math.hypot(dx, dy);
    const step = pace * dt;
    if (dist > step) {
      this.x += (dx / dist) * step;
      this.y += (dy / dist) * step;
      return;
    }
    this.x = s.x;
    this.y = s.y;
    this.spot = s;
    this.target = null;
    this.events.push('arrive');
    if (s.kind === 'cover') this.hide(1.1 + this.alert * 2 + this.rng() * 1.2);
    else if (!this.spots.includes(s)) this.goTo(this.pickCover(false), false);
    else if (s.kind === 'treasure') {
      this.state = 'grab';
      this.timer = 0.8;
    } else {
      this.state = s.kind === 'water' ? 'drink' : 'eat';
      this.timer = s.kind === 'lure' ? 3.4 : 6;
    }
  }
}

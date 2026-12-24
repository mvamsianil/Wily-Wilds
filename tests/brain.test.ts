import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Brain, type Spot, type Traits } from '../src/game/brain';
import { earned, LEVELS, PER, SPECIES, starsFor, THEMES } from '../src/game/data';
import { BLASTERS, choose, shot, type Rack } from '../src/game/blasters';
import { adReady, countHunt, pretendAds } from '../src/game/ads';
import { FIRST_HELP, HELP, LATER_HELP, waitFor, nextHelp, type Help } from '../src/game/help';
import { mailLink, problem } from '../src/game/feedback';
import { inMode, MODE_IDS, MODES } from '../src/game/modes';
import { COVERS, layout, treasures } from '../src/game/layout';
import { balance, bonus, buy, UPGRADES, type Wallet } from '../src/game/upgrades';
import { adopt, bestOf, done, nextOpen, record, save, starsOf, topStars, totalStars, unlocked } from '../src/game/store';
import { seeded } from '../src/game/world';
import { POLICY, POLICY_DATE } from '../src/scenes/privacy';
import page from '../docs/privacy-policy.md?raw';

vi.mock('@capacitor/preferences', () => ({ Preferences: { get: async () => ({ value: null }), set: async () => {} } }));

const DT = 1 / 60;
const make = (seed = 1, over: Partial<Traits> = {}) => {
  const traits = { ...LEVELS[5].species.traits, ...over };
  const spots: Spot[] = layout(LEVELS[5]).map(({ id, kind, x, y }) => ({ id, kind, x, y }));
  return new Brain(traits, spots, seeded(seed));
};
const run = (b: Brain, secs: number, each?: () => void) => {
  for (let i = 0; i < secs / DT; i++) {
    b.update(DT);
    each?.();
  }
};

describe('creature brain', () => {
  it('comes out for water and for food when left alone', () => {
    for (let s = 1; s < 20; s++) {
      const b = make(s);
      const seen = new Set<string>();
      run(b, 90, () => seen.add(b.state));
      expect(seen).toContain('drink');
      expect(seen).toContain('eat');
    }
  });

  it('leaves its hiding place when a dart lands close by', () => {
    let bolted = 0;
    for (let s = 1; s <= 100; s++) {
      const b = make(s);
      b.hear(b.x, b.y - 80, 'dart');
      run(b, 0.6);
      if (b.state === 'move') bolted++;
    }
    expect(bolted).toBeGreaterThan(60);
    expect(bolted).toBeLessThan(100);
  });

  it('is always flushed out by a pebble', () => {
    for (let s = 1; s <= 50; s++) {
      const b = make(s);
      b.hear(b.x, b.y - 80, 'pebble');
      run(b, 0.6);
      expect(b.state).toBe('move');
    }
  });

  it('remembers danger, and a smart one avoids it more than a careless one', () => {
    const visits = (smart: number) => {
      let n = 0;
      for (let s = 1; s <= 60; s++) {
        const b = make(s, { smart });
        const bad = b.spots.find((x) => x.kind === 'cover' && x !== b.spot)!;
        const watch = () => {
          if (b.spot === bad) n++;
        };
        for (let k = 0; k < 6; k++) {
          b.hear(bad.x, bad.y - 90, 'dart');
          run(b, 4, watch);
        }
      }
      return n;
    };
    expect(visits(1)).toBeLessThan(visits(0) * 0.7);
  });

  it('collapses from exhaustion when kept running, then recovers', () => {
    const b = make(4, { stamina: 0.5 });
    const ev = new Set<string>();
    for (let k = 0; k < 40; k++) {
      b.hear(b.x, b.y - 80, 'pebble');
      run(b, 1, () => b.drain().forEach((e) => ev.add(e)));
    }
    expect(ev).toContain('exhausted');
    expect(ev).toContain('recovered');
  });

  it('takes more from a dart in a weak moment and is caught in the end', () => {
    const b = make(5);
    expect(b.hit(false)).toBe(1);
    b.state = 'pant';
    expect(b.hit(true)).toBe(2.5);
    for (let i = 0; i < 4 && b.sleep < 1; i++) {
      b.state = 'pant';
      b.hit(true);
    }
    expect(b.state).toBe('caught');
    expect(b.hit(true)).toBe(0);
  });

  it.each(['drink', 'eat'] as const)('cannot be hit while it goes to %s, in any level, and runs off instead', (state) => {
    for (const l of LEVELS) {
      const b = new Brain(l.species.traits, layout(l), seeded(3));
      b.state = state;
      b.thirst = b.hunger = 1;
      expect(b.hit(true)).toBe(0);
      expect(b.sleep).toBe(0);
      let ran = false;
      run(b, 0.6, () => (ran ||= b.state === 'move' && b.running));
      expect(ran).toBe(true);
      expect(b.hit(false)).toBeGreaterThan(0);
    }
  });

  it('ducks from a dart while it peeks, and only then', () => {
    for (const l of LEVELS) {
      const b = new Brain(l.species.traits, layout(l), seeded(4));
      expect(b.duck()).toBe(false);
      b.state = 'peek';
      expect(b.duck()).toBe(true);
      expect(b.state).toBe('hide');
      expect(b.sleep).toBe(0);
    }
  });

  it('teases in one way after a miss at a peek, and all three ways turn up', () => {
    const seen = new Set<string>();
    for (let s = 1; s <= 40; s++) {
      const b = make(s);
      let last = '';
      for (let k = 0; k < 3; k++) {
        b.drain();
        Object.assign(b, { state: 'peek', react: -1 });
        b.duck();
        run(b, 0.6);
        expect(b.state).toBe('tease');
        expect(b.drain().filter((e) => e === 'tease')).toHaveLength(1);
        expect(b.tease).not.toBe(last);
        seen.add((last = b.tease!));
      }
      // A dart fired while it teases is wasted too, and doesn't start another tease.
      expect(b.duck()).toBe(true);
      run(b, 0.6);
      expect(b.drain()).not.toContain('tease');
    }
    expect([...seen].sort()).toEqual(['laugh', 'tongue', 'wave']);
  });

  it('collects treasure and gets slower, but never by more than 30%', () => {
    const speed = (b: Brain) => {
      const s = b.spots.find((x) => x.kind === 'cover' && Math.abs(x.x - b.x) > 900)!;
      Object.assign(b, { state: 'move', target: s, spot: null, running: true, stamina: 1, sleep: 0, whim: 9, react: -1 });
      const x = b.x;
      const y = b.y;
      b.update(DT);
      return Math.hypot(b.x - x, b.y - y);
    };
    const b = make(7);
    for (let i = 0; i < 3; i++) b.addLure({ id: 50 + i, kind: 'treasure', x: b.x + 150 * (i + 1), y: b.y, weight: 0.12 });
    const [x, y] = [b.x, b.y];
    const light = speed(b);
    for (let i = 0; i < 400 && b.carried.length < 3; i++) {
      Object.assign(b, { thirst: 0, hunger: 0, alert: 0 });
      run(b, 0.5);
    }
    expect(b.carried).toHaveLength(3);
    expect(b.spots.some((s) => s.kind === 'treasure')).toBe(false);
    expect(b.load).toBe(0.3);
    Object.assign(b, { x, y });
    expect(speed(b) / light).toBeCloseTo(0.7, 1);
  });

  it('runs at half speed while frozen, and stays sleepy under the moon', () => {
    const go = (chill: number) => {
      const b = make(3);
      const s = b.spots.find((x) => x.kind === 'cover' && Math.abs(x.x - b.x) > 900)!;
      Object.assign(b, { state: 'move', target: s, spot: null, running: true, whim: 9, chill });
      const [x, y] = [b.x, b.y];
      b.update(DT);
      return Math.hypot(b.x - x, b.y - y);
    };
    expect(go(5) / go(0)).toBeCloseTo(0.5, 5);
    const b = make(3);
    b.hit(false);
    const before = b.sleep;
    b.dream = 5;
    run(b, 4);
    expect(b.sleep).toBe(before);
    run(b, 4);
    expect(b.sleep).toBeLessThan(before);
  });

  it('does not always go where it set out to go', () => {
    let changed = 0;
    for (let s = 1; s <= 60; s++) {
      const b = make(s);
      b.hear(b.x, b.y - 80, 'pebble');
      run(b, 0.45);
      const first = b.target;
      let turned = false;
      run(b, 2.5, () => (turned ||= b.state === 'move' && b.target !== first && b.spot === null));
      if (turned) changed++;
    }
    expect(changed).toBeGreaterThan(8);
    expect(changed).toBeLessThan(55);
  });

  it('eats a lure once and the lure is gone', () => {
    const b = make(6);
    b.hunger = 0.6;
    b.thirst = 0;
    const lure: Spot = { id: 99, kind: 'lure', x: b.x + 200, y: 900 };
    b.addLure(lure);
    const ev: string[] = [];
    run(b, 20, () => ev.push(...b.drain()));
    expect(ev.filter((e) => e === 'lureEaten')).toHaveLength(1);
    expect(b.spots).not.toContain(lure);
  });
});

describe('levels', () => {
  it('have unique creatures, water, food and enough cover', () => {
    expect(new Set(SPECIES.map((s) => s.id)).size).toBe(LEVELS.length);
    for (const l of LEVELS) {
      const p = layout(l);
      expect(p.filter((x) => x.kind === 'water')).toHaveLength(1);
      expect(p.filter((x) => x.kind === 'food')).toHaveLength(1);
      expect(p.filter((x) => x.kind === 'cover')).toHaveLength(7);
      expect(layout(l)).toEqual(p);
    }
  });
  it('have one to three different treasures, always the same for a level', () => {
    for (const l of LEVELS) {
      const t = treasures(l);
      expect(t.length).toBeGreaterThanOrEqual(1);
      expect(t.length).toBeLessThanOrEqual(3);
      expect(new Set(t.map((x) => x.key)).size).toBe(t.length);
      expect(new Set(t.map((x) => x.x)).size).toBe(t.length);
      expect(treasures(l)).toEqual(t);
    }
  });
  it('only use cover big enough to hide in', () => {
    for (const d of Object.values(COVERS).flat()) {
      expect(d.w).toBeGreaterThanOrEqual(200);
      expect(d.h).toBeGreaterThanOrEqual(200);
    }
  });
  it('give one to three stars', () => {
    const l = LEVELS[0];
    expect(starsFor(l, 0, 0)).toBe(1);
    expect(THEMES.map((x) => x.species.length)).toEqual(THEMES.map(() => PER));
    expect(starsFor(l, l.darts, l.time)).toBe(3);
  });
});

describe('ads', () => {
  it('come after every third hunt, and after a finished place', () => {
    save.hunts = 0;
    expect([1, 2, 3, 4, 5, 6].map(() => countHunt(false, false))).toEqual([false, false, true, false, false, true]);
    expect(countHunt(true, false)).toBe(true);
    expect([1, 2, 3].map(() => countHunt(false, false))).toEqual([false, false, true]);
  });
  it('never come twice in one hunt, and an ad for help starts the count again', () => {
    save.hunts = 2;
    expect(countHunt(false, true)).toBe(false);
    expect(countHunt(true, true)).toBe(false);
    expect(save.hunts).toBe(0);
  });
  it('are not there without internet', () => {
    pretendAds(null);
    expect(adReady('help')).toBe(false);
  });
});

describe('power-ups', () => {
  it('leave the player alone for the first 20 seconds, and 25 after that', () => {
    for (const k of [0, 0.5, 1]) {
      expect(waitFor(FIRST_HELP, () => k)).toBeGreaterThanOrEqual(20);
      expect(waitFor(LATER_HELP, () => k)).toBeGreaterThanOrEqual(25);
    }
  });
  it('never come in hard mode, and once in difficult', () => {
    expect(nextHelp([], 0, 0, MODES.hard.help, () => 0)).toBeNull();
    expect(nextHelp([], 0, 0, MODES.difficult.help, () => 0)).toBe('darts');
    expect(nextHelp(['darts'], 0, 0, MODES.difficult.help, () => 0)).toBeNull();
  });
  it('bring what is running out, each kind once, and two at most', () => {
    expect(nextHelp([], 1, 0.9, 2, () => 0)).toBe('darts');
    expect(nextHelp([], 8, 0.1, 2, () => 0)).toBe('clock');
    expect(nextHelp(['darts'], 0, 0.1, 2, () => 0)).toBe('clock');
    for (let s = 1; s <= 50; s++) {
      const rng = seeded(s);
      const used: Help[] = [];
      for (let h = nextHelp(used, 9, 1, 2, rng); h; h = nextHelp(used, 9, 1, 2, rng)) {
        expect(HELP[h]).toBeDefined();
        used.push(h);
      }
      expect(used).toHaveLength(2);
      expect(new Set(used).size).toBe(2);
    }
  });
});

describe('blasters', () => {
  const rack = (points: number): Rack => ({ points, spent: 0, up: { power: 0, speed: 0, focus: 0 }, guns: [], gun: 'classic' });
  it('are paid for once and can be switched freely', () => {
    const r = rack(20000);
    const [classic, feather, eagle, thumper] = BLASTERS;
    expect(choose(r, feather)).toBe(true);
    expect(choose(r, eagle)).toBe(true);
    expect(balance(r)).toBe(0);
    expect(choose(r, thumper)).toBe(false);
    expect(r.gun).toBe('eagle');
    for (const b of [classic, feather, eagle]) expect(choose(r, b)).toBe(true);
    expect(balance(r)).toBe(0);
    expect(r.guns).toEqual(['feather', 'eagle']);
  });
  it('all differ, and only the dearest is better than the first at everything', () => {
    expect(new Set(BLASTERS.map((b) => [b.power, b.speed, b.accuracy].join())).size).toBe(BLASTERS.length);
    const better = BLASTERS.filter((b) => b.power > 1 && b.speed > 1 && b.accuracy > 1);
    expect(better.map((b) => b.id)).toEqual(['comet']);
    expect(Math.max(...BLASTERS.map((b) => b.cost))).toBe(better[0].cost);
  });
  it('work together with upgrades', () => {
    const r = { ...rack(0), gun: 'thumper', up: { power: 5, speed: 5, focus: 5 } };
    expect(shot(r).power).toBeCloseTo(1.2 * 1.25);
    expect(shot(r).delay).toBeCloseTo(0.75 / 0.65);
    expect(shot(r).reach).toBeCloseTo(0.95 * 1.25);
    expect(shot(rack(0))).toEqual({ power: 1, delay: 1, reach: 1 });
  });
});

describe('upgrades', () => {
  const wallet = (points: number): Wallet => ({ points, spent: 0, up: { power: 0, speed: 0, focus: 0 } });
  it('cost 5k to 25k, add 5% each and stop at level 5', () => {
    const w = wallet(75000);
    for (let i = 1; i <= 5; i++) {
      expect(buy(w, 'power')).toBe(true);
      expect(bonus(w, 'power')).toBeCloseTo(i * 0.05);
    }
    expect(balance(w)).toBe(0);
    expect(buy({ ...w, points: 1e6 }, 'power')).toBe(false);
  });
  it('cannot be bought without enough points, and earned points stay', () => {
    const w = wallet(4999);
    for (const u of UPGRADES) expect(buy(w, u)).toBe(false);
    w.points = 5000;
    expect(buy(w, 'focus')).toBe(true);
    expect([w.points, balance(w), w.up.focus]).toEqual([5000, 0, 1]);
  });
  it('make a hit count for more', () => {
    const [a, b] = [make(5), make(5)];
    a.hit(false);
    b.hit(false, 1.25);
    expect(b.sleep / a.sleep).toBeCloseTo(1.25, 5);
  });
});

describe('game modes', () => {
  it('change nothing in medium', () => {
    for (const l of LEVELS) expect(inMode(l, 'medium')).toEqual({ ...l, species: { ...l.species, traits: { ...l.species.traits, wake: 1 } } });
  });
  it('get harder step by step, and never pay less for it', () => {
    for (const l of LEVELS) {
      const [easy, , , hard] = MODE_IDS.map((m) => inMode(l, m));
      expect(easy.darts).toBeGreaterThan(hard.darts);
      MODE_IDS.slice(1).forEach((m, i) => {
        const [a, b] = [inMode(l, MODE_IDS[i]), inMode(l, m)];
        expect([b.index, b.species.id]).toEqual([a.index, a.species.id]);
        expect(b.time).toBeLessThan(a.time);
        expect(b.darts).toBeLessThanOrEqual(a.darts);
        expect(b.species.traits.speed).toBeGreaterThan(a.species.traits.speed);
        expect(b.species.traits.smart).toBeLessThanOrEqual(1);
        expect(b.species.traits.smart).toBeGreaterThanOrEqual(a.species.traits.smart);
        expect(MODES[m].reward).toBeGreaterThanOrEqual(MODES[MODE_IDS[i]].reward);
      });
    }
  });
  it('show exactly which stars were earned', () => {
    const l = LEVELS[0];
    expect(earned(l, 0, l.time)).toEqual([true, false, true]);
    expect(earned(l, l.darts, 0)).toEqual([true, true, false]);
  });
});

describe('places', () => {
  it('has at least 15, with 8 creatures each, and no two creatures share an id', () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(15);
    expect(LEVELS.length).toBe(THEMES.length * PER);
    expect(new Set(SPECIES.map((s) => s.id)).size).toBe(SPECIES.length);
    expect(new Set(THEMES.map((x) => x.id)).size).toBe(THEMES.length);
  });
  it('gives every place six hiding places that are big enough', () => {
    for (const { id } of THEMES) {
      expect(COVERS[id].length).toBe(6);
      for (const d of COVERS[id]) expect(d.w >= 200 && d.h >= 200, d.key).toBe(true);
    }
  });
});

/** A good hunter, who never fires at a peeking, drinking or eating creature, plays every level many times. Every level must be winnable, and later ones harder. */
describe('balance', () => {
  const DT = 1 / 30;
  const play = (level: (typeof LEVELS)[number], seed: number, skill: number) => {
    const rng = seeded(seed);
    const b = new Brain(level.species.traits, [...layout(level).map(({ id, kind, x, y }) => ({ id, kind, x, y })), ...treasures(level)], seeded(seed + 9999));
    let darts = level.darts;
    let wait = 1;
    for (let time = 0; time < level.time; time += DT) {
      b.update(DT);
      if (b.state === 'caught') return { win: true, darts, left: level.time - time };
      wait -= DT;
      if (wait > 0 || darts === 0) continue;
      if (b.safe || b.state === 'peek') continue;
      if (b.hidden) {
        if (rng() < DT / 7) {
          b.hear(b.x, b.y - 80, 'pebble');
          wait = 0.6;
        }
        continue;
      }
      darts--;
      wait = 0.8 + rng() * 0.8;
      const chance = skill * (b.weak ? 1 : b.running ? 0.35 / b.traits.speed : 0.65);
      if (b.hop <= 0 && rng() < chance) b.hit(rng() < 0.25);
      else b.hear(b.x + (rng() - 0.5) * 260, b.y - 80, 'dart');
    }
    return { win: false, darts, left: 0 };
  };
  it.each(THEMES.map((x) => x.id))('is fair for a good player: %s', { timeout: 30_000 }, (theme) => {
    const rows = LEVELS.filter((l) => l.theme === theme).map((l) => {
      const r = Array.from({ length: 150 }, (_, i) => play(l, i + 1, 0.8));
      const wins = r.filter((x) => x.win);
      return { name: l.species.name, win: wins.length / r.length, stars: wins.reduce((a, x) => a + starsFor(l, x.darts, x.left), 0) / wins.length };
    });
    console.log(rows.map((r) => `${r.name.padEnd(18)} win ${(r.win * 100).toFixed(0)}%  stars ${r.stars.toFixed(1)}`).join('\n'));
    for (const r of rows) expect(r.win).toBeGreaterThan(0.09);
    expect(rows[0].win).toBeGreaterThan(rows[PER - 1].win);
  });
});

describe('feedback', () => {
  const f = { rating: 4, message: 'Great & fun?\nMore foxes = better', name: 'Ana', email: 'ana@example.com' };
  it('puts everything into the mail, whatever characters are used', () => {
    const url = new URL(mailLink('team@example.com', f, '1.4.0'));
    expect(url.pathname).toBe('team@example.com');
    expect(url.searchParams.get('subject')).toBe('Wily Wilds feedback (4 of 5)');
    const body = url.searchParams.get('body')!;
    for (const part of [f.message, 'Rating: 4 of 5', 'Name: Ana', 'Email: ana@example.com', 'Game version: 1.4.0']) expect(body).toContain(part);
  });
  it('leaves out what was not filled in', () => {
    const body = new URL(mailLink('team@example.com', { rating: 0, message: 'Hi', name: ' ', email: '' }, '1.4.0')).searchParams.get('body')!;
    expect(body).toBe('Hi\r\n\r\nGame version: 1.4.0');
  });
  it('needs a message or stars, and a real email address if there is one', () => {
    expect(problem(f)).toBeNull();
    expect(problem({ ...f, message: '' })).toBeNull();
    expect(problem({ ...f, email: '' })).toBeNull();
    expect(problem({ rating: 0, message: '  ', name: '', email: '' })).toMatch(/write/);
    expect(problem({ ...f, email: 'ana@' })).toMatch(/email/);
  });
});

describe('progress', () => {
  beforeEach(() => {
    const blank = () => ({ stars: {}, best: {} });
    Object.assign(save, { progress: { easy: blank(), medium: blank(), difficult: blank(), hard: blank() }, points: 0, caught: {}, mode: 'easy', age: '21–30' });
  });
  it('is kept apart for every mode, while points and trophies are shared', () => {
    record(0, 2, 1000);
    expect([starsOf(0), bestOf(0), unlocked(1), save.points]).toEqual([2, 1000, true, 1000]);
    save.mode = 'hard';
    expect([starsOf(0), bestOf(0), unlocked(1), totalStars(), totalStars('easy')]).toEqual([0, 0, false, 0, 2]);
    expect(record(0, 1, 1500)).toEqual({ gain: 1500, first: false });
    expect([save.points, save.caught.mango, topStars(0)]).toEqual([2500, 2, 2]);
    save.mode = 'easy';
    expect([starsOf(0), bestOf(0)]).toEqual([2, 1000]);
  });
  it('closes a level at three stars, in that mode only, and NEXT skips it', () => {
    record(1, 2, 900);
    expect(done(1)).toBe(false);
    record(1, 3, 950);
    expect(done(1)).toBe(true);
    expect([nextOpen(-1), nextOpen(0), nextOpen(LEVELS.length - 1)]).toEqual([0, 2, -1]);
    save.mode = 'medium';
    expect(done(1)).toBe(false);
  });
  it('from before goes to medium, or to easy for children, and nothing is lost', () => {
    const old = { stars: { mango: 2, sloth: 3 }, best: { mango: 1185 }, points: 16045, spent: 15000 };
    adopt({ ...old, age: '21–30', mode: 'hard' });
    expect([save.mode, save.points, save.spent]).toEqual(['hard', 16045, 15000]);
    expect(save.progress.medium).toEqual({ stars: old.stars, best: old.best });
    expect([totalStars('hard'), totalStars('medium')]).toEqual([0, 5]);
  });
  it('of a child from version 1.4.0 lands in easy', () => {
    adopt({ kid: true, stars: { mango: 1 }, best: {} });
    expect([save.mode, save.age, totalStars('easy'), totalStars('medium')]).toEqual(['easy', '12 or under', 1, 0]);
  });
});

it('the public privacy policy says the same as the one in the game', () => {
  expect(page).toContain(`Valid from ${POLICY_DATE}`);
  for (const [head, text] of POLICY) expect(page).toContain(`## ${head}\n\n${text}`);
  expect(page.match(/^## /gm)).toHaveLength(POLICY.length);
});

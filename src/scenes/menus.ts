import Phaser from 'phaser';
import { CAST, critterTextures, dropCritters, themeTextures, thumbnail, uiTextures } from '../art/textures';
import { ambience, unlock } from '../game/audio';
import { LEVELS, PER, SPECIES, THEMES } from '../game/data';
import { ALL_OPEN, bestOf, rank, save, starsOf, totalStars, unlocked } from '../game/store';
import { FEEDBACK_TO, VERSION } from '../game/feedback';
import { balance } from '../game/upgrades';
import { isChild, MODES } from '../game/modes';
import { HORIZON } from '../game/world';
import { Critter } from './critter';
import { openFeedback } from './feedback';
import { Button, C, fadeTo, MODE_COLOR, label, onBack, openGuide, panel, rebuildOnResize, safe, switches, title } from './ui';


export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }
  create() {
    const { width: w, height: h } = this.scale;
    title(this, w / 2, h / 2 - 40, 'WILY WILDS', 110, '#ffc13d');
    const bar = this.add.rectangle(w / 2 - 250, h / 2 + 90, 0, 18, C.teal).setOrigin(0, 0.5);
    // One job per frame, so the progress bar moves while everything is painted.
    const jobs = [() => uiTextures(this), ...CAST.map((id) => () => critterTextures(this, id))];
    let i = 0;
    this.events.on('postupdate', () => {
      if (i < jobs.length) {
        jobs[i++]();
        bar.width = (500 * i) / jobs.length;
      } else if (i++ === jobs.length) {
        const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
        const go = q?.get('scene');
        if (go) this.scene.start(go, { level: Number(q!.get('level') ?? 0) });
        else this.scene.start(save.age === null ? 'Age' : 'Menu');
      }
    });
  }
}

export class Menu extends Phaser.Scene {
  private cast: { c: Critter; speed: number }[] = [];
  constructor() {
    super('Menu');
  }
  create() {
    const { width: w, height: h } = this.scale;
    ambience(null);
    themeTextures(this, 'jungle');
    this.add.image(-300, 0, 'jungle-far').setOrigin(0);
    this.add.image(-100, 0, 'jungle-mid').setOrigin(0);
    this.add.image(0, HORIZON, 'jungle-ground').setOrigin(0);
    this.add.image(w * 0.93, 1010, 'tree').setOrigin(0.5, 1).setScale(1.05);
    this.add.image(w * 0.075, 1000, 'totem').setOrigin(0.5, 1).setScale(1.15).setDepth(5);
    const starters = ['mango', 'fox', 'raccoon', 'hamster', 'jaguar'];
    this.cast = starters.map((id, i) => {
      const c = new Critter(this, w * (0.21 + i * 0.145), 985 + (i % 2) * 28, id);
      c.setScale(i > 2 ? -0.62 : 0.62, 0.62).setDepth(3);
      return { c, speed: 0.8 + i * 0.1 };
    });
    this.add.image(w * 0.6, 1066, 'bush').setOrigin(0.5, 1).setDepth(4).setScale(0.8);
    this.add.image(w / 2, 0, 'jungle-front').setOrigin(0.5, 0).setDepth(6);
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(w, h).setDepth(7);
    this.add.particles(0, 0, 'dot', { x: { min: 0, max: w }, y: { min: 200, max: 900 }, scale: { min: 0.15, max: 0.45 }, alpha: { start: 0.7, end: 0 }, lifespan: 5000, speedY: { min: -30, max: -8 }, speedX: { min: -14, max: 14 }, frequency: 160, tint: 0xf4ffb0, blendMode: 'ADD' }).setDepth(7);

    const t = title(this, w / 2, 190, 'WILY WILDS', 190, '#ffc13d').setDepth(8);
    t.setShadow(0, 12, '#8a3517', 0, true, false);
    this.tweens.add({ targets: t, scale: 1.03, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    label(this, w / 2, 318, 'They hide. They run. They get thirsty.', 44).setDepth(8).setShadow(0, 3, '#1d1a38', 6);
    new Button(this, w / 2, 470, { w: 420, h: 138, text: 'HUNT', size: 68, color: C.coral }, () => fadeTo(this, 'Map')).setDepth(8);
    new Button(this, w / 2 + 420, 474, { w: 380, h: 100, text: `MODE: ${MODES[save.mode].name.toUpperCase()}`, color: MODE_COLOR[save.mode], size: 36 }, () => fadeTo(this, 'Modes')).setDepth(8);
    const row: [string, string | undefined, number, () => void][] = [
      ['TROPHIES', 'i-trophy', C.violet, () => fadeTo(this, 'Trophies')],
      ['BLASTERS', 'dart', C.amber, () => fadeTo(this, 'Blasters')],
      ['UPGRADES', 'i-energy', C.blue, () => fadeTo(this, 'Upgrades')],
      ['HOW TO PLAY', undefined, C.teal, () => openGuide(this)],
    ];
    row.forEach(([text, icon, color, go], i) => {
      const b = new Button(this, w / 2 + (i - 1.5) * 366, 630, { w: 346, h: 100, text, icon, color, size: 38 }, go).setDepth(8);
      if (icon === 'dart') b.icon!.setScale(0.72).setAngle(-35);
    });
    label(this, safe(this).left + 36, 1056, 'Vamsi', 28, '#fff6e0').setOrigin(0, 1).setShadow(0, 2, '#1d1a38', 5).setDepth(8);
    label(this, safe(this).left + 36, 70, `Age: ${save.age ?? ''}`, 36).setOrigin(0, 0.5).setShadow(0, 3, '#1d1a38', 6).setDepth(8);
    label(this, safe(this).left + 36, 116, `Version ${VERSION}`, 28).setOrigin(0, 0.5).setShadow(0, 3, '#1d1a38', 6).setDepth(8);
    const edge = w - safe(this).right;
    // Not for children: it asks for a name and an email address.
    if (FEEDBACK_TO && !isChild(save.age)) new Button(this, edge - 168, 1004, { w: 264, h: 88, text: 'FEEDBACK', color: C.edge, size: 38 }, () => openFeedback(this)).setDepth(8);
    switches(this, [edge - 100, 96], [edge - 226, 96]).forEach((b) => b.setDepth(8));
    this.input.once('pointerdown', unlock);
    this.cameras.main.fadeIn(250, 20, 18, 43);
    rebuildOnResize(this);
    onBack(this, () => this.game.events.emit('exit'));
  }
  update(time: number, ms: number) {
    this.cast.forEach(({ c, speed }, i) => c.animate((time / 1000 + i * 1.7) % 8 < 1.6 ? 'cheer' : 'stand', Math.min(ms, 50) / 1000, speed));
  }
}

/** Title bar. With `cover`, lists can scroll away underneath it. */
export function header(s: Phaser.Scene, text: string, back: () => void, cover = false) {
  const { width: w, height: h } = s.scale;
  s.add.graphics().fillGradientStyle(0x2c2760, 0x2c2760, 0x14122b, 0x14122b, 1).fillRect(0, 0, w, h).setDepth(-1);
  if (cover) s.add.graphics().fillStyle(0x2b265d, 1).fillRect(0, 0, w, 168).fillStyle(0x0e0b22, 0.35).fillRect(0, 168, w, 6).setDepth(1);
  const { left, right } = safe(s);
  new Button(s, left + 110, 86, { w: 112, h: 96, icon: 'i-back', color: C.edge }, back).setDepth(2);
  title(s, w / 2, 86, text, 78).setDepth(2);
  onBack(s, back);
  label(s, w - right - 60, 66, `${rank()}`, 34, '#ffc13d').setOrigin(1, 0.5).setDepth(2);
  label(s, w - right - 60, 112, `${balance(save).toLocaleString('en')} points`, 32).setOrigin(1, 0.5).setDepth(2);
  s.cameras.main.fadeIn(200, 20, 18, 43);
}

/** Drag to scroll, with a little glide. Returns a check that tells a tap from a drag. */
function scroller(s: Phaser.Scene, box: Phaser.GameObjects.Container, axis: 'x' | 'y', min: number, max: number) {
  let start = 0;
  let last = 0;
  let moved = false;
  let v = 0;
  const set = (p: number) => (box[axis] = Phaser.Math.Clamp(p, min, max));
  s.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
    start = last = p[axis];
    moved = false;
    v = 0;
  });
  s.input.on('pointermove', (p: Phaser.Input.Pointer) => {
    if (!p.isDown) return;
    if (Math.abs(p[axis] - start) > 18) moved = true;
    if (moved) {
      v = v * 0.5 + (p[axis] - last) * 0.5;
      set(box[axis] + p[axis] - last);
    }
    last = p[axis];
  });
  s.events.on('update', glide);
  function glide() {
    if (s.input.activePointer.isDown || Math.abs(v) < 0.3) return;
    v *= 0.94;
    set(box[axis] + v);
  }
  s.events.once('shutdown', () => s.events.off('update', glide));
  return () => !moved;
}

export class LevelMap extends Phaser.Scene {
  constructor() {
    super('Map');
  }
  create() {
    ambience(null);
    const { width: w } = this.scale;
    header(this, 'CHOOSE A HUNT', () => fadeTo(this, 'Menu'));
    const cw = 520;
    const step = cw + 40;
    const total = THEMES.length * step - 40;
    const strip = this.add.container(0, 0);
    const min = Math.min(w - total - 60, (w - total) / 2);
    const max = Math.max(60, (w - total) / 2);
    const isTap = scroller(this, strip, 'x', min, max);
    // Start where the player is
    const next = LEVELS.findIndex((_, i) => !starsOf(i));
    const here = Math.floor((next < 0 ? 0 : next) / PER);
    strip.x = Phaser.Math.Clamp(w / 2 - here * step - cw / 2, min, max);
    const cards: { x: number; id: string; pic: Phaser.GameObjects.Image }[] = [];
    THEMES.forEach((th, ti) => {
      const x = ti * step + cw / 2;
      const pic = this.add.image(x, 560, 'panel').setDisplaySize(520, 640);
      cards.push({ x, id: th.id, pic });
      strip.add([
        pic,
        this.add.graphics().lineStyle(6, 0xfff6e0, 0.9).strokeRoundedRect(x - cw / 2, 240, cw, 640, 34),
        title(this, x, 300, th.name, 50),
        label(this, x, 354, th.tagline, 29).setShadow(0, 2, '#1d1a38', 5),
      ]);
      th.species.forEach((sp, i) => {
        const n = ti * PER + i;
        const open = unlocked(n);
        const [lx, ly] = [x + (i < 6 ? ((i % 3) - 1) * 155 : i === 6 ? -78 : 78), 458 + Math.floor(i / 3) * 152];
        const b = this.add.image(lx, ly, open ? 'medallion' : 'medallion0').setScale(0.84);
        strip.add([b, open ? title(this, lx, ly - 6, String(i + 1), 50, '#ffffff') : this.add.image(lx, ly - 6, 'i-lock').setScale(0.52)]);
        const got = starsOf(n);
        for (let k = 0; k < 3; k++) if (open) strip.add(this.add.image(lx + (k - 1) * 36, ly + 56 - (k === 1 ? -7 : 0), k < got ? 'star' : 'star0').setScale(0.36));
        if (sp.rarity === 3 && open) strip.add(this.add.image(lx + 40, ly - 42, 'i-trophy').setScale(0.4));
        const zone = this.add.zone(lx, ly + 8, 146, 146).setInteractive({ useHandCursor: open });
        strip.add(zone);
        zone.on('pointerup', () => {
          if (!isTap()) return;
          if (open) return fadeTo(this, 'Hunt', { level: n });
          this.tweens.add({ targets: b, x: lx + 8, duration: 50, yoyo: true, repeat: 3 });
        });
      });
    });
    // Paint one picture per frame, only those on screen or next to it.
    const paint = () => {
      const i = cards.findIndex((k) => k.x + strip.x > -step && k.x + strip.x < w + step);
      if (i < 0) return;
      const [k] = cards.splice(i, 1);
      thumbnail(this, k.id, 520, 640);
      k.pic.setTexture(`${k.id}-thumb`).setDisplaySize(520, 640);
    };
    while (cards.some((k) => k.x + strip.x > 0 && k.x + strip.x < w)) paint();
    this.events.on('update', paint);
    this.events.once('shutdown', () => this.events.off('update', paint));
    const tip = ALL_OPEN ? 'Test version: every level is open.' : 'Catch each creature to unlock the next. Stars open new places early.';
    label(this, w / 2, 965, `${totalStars()} of ${LEVELS.length * 3} stars  ·  ${MODES[save.mode].name} mode  ·  ${tip}`, 33, '#cfc8ff');
    rebuildOnResize(this);
  }
}

export class Trophies extends Phaser.Scene {
  private cast: Critter[] = [];
  private open = false;
  private place = 0;
  private all = false;
  constructor() {
    super('Trophies');
  }
  init(d: { place?: number; all?: boolean }) {
    this.place = d.place ?? 0;
    this.all = !!d.all;
  }
  /** One place at a time, so only eight creatures are ever painted. */
  create() {
    const { width: w } = this.scale;
    const got = (id: string) => (this.all ? 1 : save.caught[id] ?? 0);
    const n = SPECIES.filter((s) => save.caught[s.id]).length;
    header(this, `TROPHIES  ${n}/${SPECIES.length}`, () => fadeTo(this, 'Menu'));
    this.cast = [];
    this.open = false;
    this.events.once('shutdown', () => dropCritters(this, CAST));
    const th = THEMES[this.place];
    const mine = SPECIES.slice(this.place * PER, (this.place + 1) * PER);
    title(this, w / 2, 214, th.name, 58, '#ffc13d');
    label(this, w / 2, 268, `${mine.filter((s) => got(s.id)).length} of ${PER} caught  ·  Place ${this.place + 1} of ${THEMES.length}`, 32, '#cfc8ff');
    const go = (d: number) => this.scene.restart({ place: (this.place + d + THEMES.length) % THEMES.length, all: this.all });
    const s0 = safe(this);
    const side = 90 + Math.max(s0.left, s0.right);
    new Button(this, side, 620, { w: 120, h: 130, icon: 'i-back', color: C.violet }, () => go(-1));
    const next = new Button(this, w - side, 620, { w: 120, h: 130, icon: 'i-back', color: C.violet }, () => go(1));
    next.icon!.setFlipX(true);
    const step = Math.min(400, (w - side * 2 - 150) / 4);
    for (const row of [0, 1]) {
      const y = 590 + row * 370;
      this.add.rectangle(w / 2, y + 30, step * 4 + 20, 30, 0x8d5b38).setStrokeStyle(4, 0x5a3520);
      this.add.rectangle(w / 2, y + 18, step * 4 + 20, 7, 0xc98f5c);
    }
    mine.forEach((s, k) => {
      const i = this.place * PER + k;
      const x = w / 2 + ((k % 4) - 1.5) * step;
      const y = 590 + Math.floor(k / 4) * 370;
      this.add.image(x, y, 'pedestal').setOrigin(0.5, 0.75).setScale(1, 0.62);
      const c = new Critter(this, x, y - 30, s.id).setScale(0.5);
      if (!got(s.id)) c.silhouette(0x4b4488);
      else {
        this.cast.push(c);
        for (let q = 0; q < 3; q++) this.add.image(x + (q - 1) * 42, y + 32, q < starsOf(i) ? 'star' : 'star0').setScale(0.4);
      }
      this.add.zone(x, y - 110, step - 10, 330).setInteractive({ useHandCursor: true }).on('pointerup', () => !this.open && this.card(i));
    });
    rebuildOnResize(this);
  }
  private card(i: number) {
    this.open = true;
    const { width: w, height: h } = this.scale;
    const s = SPECIES[i];
    const got = save.caught[s.id] ?? 0;
    const shade = this.add.rectangle(0, 0, w, h, 0x0e0b22, 0.72).setOrigin(0).setInteractive();
    const p = panel(this, w / 2, h / 2, 1040, 600);
    const glow = this.add.image(w / 2 - 290, h / 2, 'dot').setScale(15).setAlpha(got ? 0.35 : 0.1).setTint([0x6fe0c8, 0x8fa8ff, 0xffc13d][s.rarity - 1]);
    const c = new Critter(this, w / 2 - 290, h / 2 + 190, s.id).setScale(0.9);
    if (got) this.cast.push(c);
    else c.silhouette(0x4b4488);
    const tx = w / 2 + 190;
    const all = [
      shade, p, glow, c,
      title(this, tx, h / 2 - 190, got ? s.name : '???', 66, '#ffc13d'),
      label(this, tx, h / 2 - 118, ['Common', 'Rare', 'Legendary'][s.rarity - 1], 34, ['#6fe0c8', '#a9bcff', '#ffc13d'][s.rarity - 1]),
      label(this, tx, h / 2, got ? s.bio : 'Not caught yet. Rumour has it:\n' + s.bio, 38, '#fff6e0', 500),
      label(this, tx, h / 2 + 175, got ? `Caught ${got} time${got > 1 ? 's' : ''}  ·  Best ${bestOf(i).toLocaleString('en')}` : `Lives in ${THEMES[Math.floor(i / PER)].name}`, 32, '#cfc8ff'),
    ];
    all.forEach((o) => o.setDepth(3));
    shade.once('pointerup', () => {
      this.open = false;
      this.cast = this.cast.filter((x) => x !== c);
      all.forEach((o) => o.destroy());
    });
  }
  update(time: number, ms: number) {
    this.cast.forEach((c, i) => c.animate((time / 1000 + i * 1.3) % 7 < 1.2 ? 'cheer' : 'stand', Math.min(ms, 50) / 1000));
  }
}

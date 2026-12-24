import Phaser from 'phaser';
import { FAR, MID, BACKDROPS } from '../art/backdrops';
import { PAD, themeTextures } from '../art/textures';
import { AD_DARTS, AD_TIME, adReady, countHunt, stockAds, watchForHelp } from '../game/ads';
import { ambience, sfx } from '../game/audio';
import { Brain, type Spot } from '../game/brain';
import { earned, LEVELS, pointsFor, themeOf, type Level } from '../game/data';
import { EXTRA_DARTS, EXTRA_TIME, FIRST_HELP, HELP, HURRY, ICE_TIME, LATER_HELP, MOON_TIME, nextHelp, waitFor, type Help } from '../game/help';
import { inMode, MODES } from '../game/modes';
import { layout, MOVERS, treasures, type Placed, type Treasure } from '../game/layout';
import { buzz } from '../game/native';
import { once, placeDone, record, save } from '../game/store';
import { blasterOf, shot } from '../game/blasters';
import { clamp, HORIZON, LANES, scaleAt, seeded, VIEW_H, WORLD_W } from '../game/world';
import { Critter, S, type Pose } from './critter';
import type { Hud } from './hud';
import { title } from './ui';

type Tool = 'dart' | 'pebble' | 'lure';
interface Prop {
  p: Placed;
  img: Phaser.GameObjects.Image;
}
const DRAG = 16;

export class Hunt extends Phaser.Scene {
  level!: Level;
  brain!: Brain;
  darts = 0;
  lures = 0;
  tool: Tool = 'dart';
  pebbleWait = 0;
  over = false;
  /** What an ad gave in this hunt. The star for it is lost, and it comes only once. */
  aided: 'darts' | 'time' | null = null;
  private clockLeft = 0;
  private props: Prop[] = [];
  private critter!: Critter;
  private shield!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Image;
  private bubble!: Phaser.GameObjects.Container;
  private bubbleIcon!: Phaser.GameObjects.Image;
  private blaster!: Phaser.GameObjects.Image;
  private leaves!: Phaser.GameObjects.Particles.ParticleEmitter;
  private dust!: Phaser.GameObjects.Particles.ParticleEmitter;
  private bus?: Phaser.GameObjects.Image;
  private busWait = 9;
  private reload = 0;
  private lean = { x: 0, y: 0 };
  private stepIn = 0;
  private pan = { id: -1, startX: 0, startY: 0, lastX: 0, dragging: false, v: 0 };
  private bonus = 0;
  private streak = 0;
  private loot = new Map<number, { t: Treasure; img: Phaser.GameObjects.Image }>();
  /** The power-up in the air, if any, which ones came already, and the wait for the next. */
  private help: { kind: Help; box: Phaser.GameObjects.Container; v: number; life: number; aimed: boolean } | null = null;
  private helped: Help[] = [];
  private helpWait = 0;
  private lureId = 100;
  private lureImgs = new Map<number, Phaser.GameObjects.Image>();

  constructor() {
    super('Hunt');
  }
  /** Seconds left. Phaser scenes already own a `time` clock, hence the name. */
  get secondsLeft() {
    return this.clockLeft;
  }

  create(data: { level: number }) {
    const base = LEVELS[data.level] ?? LEVELS[0];
    this.level = inMode(base, save.mode);
    const { theme, species } = this.level;
    themeTextures(this, theme);
    const look = BACKDROPS[theme];
    const { width: w, height: h } = this.scale;
    this.darts = this.level.darts;
    this.clockLeft = this.level.time;
    this.lures = this.level.lures;
    this.tool = 'dart';
    this.over = false;
    this.aided = null;
    stockAds();
    this.pebbleWait = this.reload = this.bonus = this.streak = 0;
    this.busWait = 9;
    this.bus = undefined;
    this.help = null;
    this.helped = [];
    this.helpWait = waitFor(FIRST_HELP, Math.random);
    this.lean = { x: 0, y: 0 };
    this.lureImgs.clear();
    this.pan = { id: -1, startX: 0, startY: 0, lastX: 0, dragging: false, v: 0 };

    this.add.image(0, 0, `${theme}-far`).setOrigin(0).setScrollFactor(FAR.scroll, 0).setDepth(0);
    this.add.image(0, 0, `${theme}-mid`).setOrigin(0).setScrollFactor(MID.scroll, 0).setDepth(1);
    this.add.image(0, HORIZON, `${theme}-ground`).setOrigin(0).setDepth(2);
    if (themeOf(theme).air !== 'street')
      for (let i = 0; i < 5; i++) {
        const ray = this.add.image(250 + i * 780, -60, 'ray').setOrigin(0.5, 0).setAngle(16).setScale(1.5, 1).setAlpha(0.16).setTint(look.haze).setBlendMode('ADD').setDepth(1500).setScrollFactor(0.85, 0);
        this.tweens.add({ targets: ray, alpha: 0.06, duration: 2600 + i * 500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      }
    this.props = layout(this.level).map((p) => {
      const s = scaleAt(p.y);
      this.add.image(p.x, p.y - 4, 'shadow').setDisplaySize(p.def.w * s * 1.25, 74 * s).setDepth(3);
      const img = this.add
        .image(p.x, p.y, p.def.key)
        .setOrigin(0.5, (p.def.h + PAD) / (p.def.h + PAD * 2))
        .setScale(s)
        .setFlipX(p.flip && !p.def.text)
        .setDepth(p.y);
      return { p, img };
    });

    this.loot.clear();
    for (const t of treasures(this.level)) {
      const s = scaleAt(t.y);
      this.add.image(t.x, t.y - 2, 'shadow').setDisplaySize(90 * s, 26 * s).setDepth(3).setName(`shadow${t.id}`);
      this.loot.set(t.id, { t, img: this.add.image(t.x, t.y, t.key).setOrigin(0.5, 0.9).setScale(s * 0.95).setDepth(t.y) });
    }
    const spots: Spot[] = [...this.props.map(({ p }) => ({ id: p.id, kind: p.kind, x: p.x, y: p.y })), ...treasures(this.level)];
    this.brain = new Brain(species.traits, spots, seeded(Date.now()));
    this.shadow = this.add.image(0, 0, 'shadow').setDepth(4);
    this.critter = new Critter(this, this.brain.x, this.brain.y, species.id);
    this.shield = this.add.image(0, 0, 'bubble').setTint(0x8fe9ff).setAlpha(0).setVisible(false);
    this.bubbleIcon = this.add.image(0, -10, 'i-water').setScale(0.68);
    this.bubble = this.add.container(0, 0, [this.add.image(0, 0, 'thought'), this.bubbleIcon]).setDepth(2000).setVisible(false);

    this.leaves = this.add.particles(0, 0, theme === 'jungle' ? 'leafbit' : 'dot', { speed: { min: 60, max: 260 }, angle: { min: 200, max: 340 }, gravityY: 500, rotate: { min: 0, max: 360 }, lifespan: 800, scale: { start: theme === 'jungle' ? 0.9 : 0.6, end: 0.2 }, alpha: { start: 1, end: 0 }, tint: look.bits, emitting: false }).setDepth(1900);
    this.dust = this.add.particles(0, 0, 'dot', { speed: { min: 10, max: 70 }, angle: { min: 190, max: 350 }, lifespan: 520, scale: { start: 0.9, end: 1.8 }, alpha: { start: 0.38, end: 0 }, tint: 0xf3e3c4, emitting: false }).setDepth(5);
    this.add.particles(0, 0, 'dot', { x: { min: 0, max: WORLD_W }, y: { min: 150, max: 950 }, scale: { min: 0.1, max: 0.4 }, alpha: { start: 0.65, end: 0 }, lifespan: 6000, speedX: { min: -18, max: 18 }, speedY: { min: -26, max: -4 }, frequency: 90, tint: look.dust, blendMode: 'ADD' }).setDepth(1800);
    this.add.image(w / 2, 0, `${theme}-front`).setOrigin(0.5, 0).setScrollFactor(0).setDepth(2500);
    this.add.image(0, 0, 'vignette').setOrigin(0).setDisplaySize(w, h).setScrollFactor(0).setDepth(2600).setName('vignette');
    this.blaster = this.add.image(w / 2, h + 120, `blaster-${blasterOf(save).id}`).setOrigin(0.5, 0.85).setScrollFactor(0).setDepth(2700).setScale(0.95);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, WORLD_W, VIEW_H);
    cam.scrollX = clamp(this.brain.x - w / 2 + (this.brain.x < WORLD_W / 2 ? 500 : -500), 0, WORLD_W - w);
    cam.fadeIn(300, 20, 18, 43);
    this.input.on('pointerdown', this.down, this);
    this.input.on('pointermove', this.drag, this);
    this.input.on('pointerup', this.up, this);
    const relayout = () => {
      this.blaster.x = this.scale.width / 2;
      (this.children.getByName('vignette') as Phaser.GameObjects.Image).setDisplaySize(this.scale.width, VIEW_H);
    };
    this.game.events.on('relayout', relayout);
    this.events.once('shutdown', () => {
      this.game.events.off('relayout', relayout);
      ambience(null);
    });
    ambience(themeOf(theme).air);
    this.scene.launch('Hud', { hunt: this });

    if (once('guide')) this.time.delayedCall(350, () => this.hud.guide());
    this.time.delayedCall(700, () => {
      this.hint('look', `Something is hiding here. Drag to look around ${themeOf(theme).name}.`);
      this.hint('tap', 'Tap to fire a sleep dart. You only get a few.');
      this.hint('needs', 'Watch its energy, water and food bars. When one runs low, it has to do something about it.');
      this.hint('tools', 'Throw a pebble to flush it out without using a dart, or place a lure.');
    });
  }

  private get hud() {
    return this.scene.get('Hud') as Hud;
  }
  private hint(id: string, text: string) {
    if (once(id)) this.hud.toast(text);
  }
  /** Stereo position of a sound, from where the camera is looking. */
  private panOf(x: number) {
    return clamp((x - this.cameras.main.midPoint.x) / (this.scale.width * 0.6), -1, 1);
  }
  setTool(t: Tool) {
    if (this.over || (t === 'lure' && this.lures <= 0) || (t === 'pebble' && this.pebbleWait > 0)) return;
    this.tool = this.tool === t ? 'dart' : t;
  }

  // ---------- Touch: drag to look, tap to act ----------
  private down(p: Phaser.Input.Pointer) {
    if (this.pan.id >= 0) return;
    this.pan = { id: p.id, startX: p.x, startY: p.y, lastX: p.x, dragging: false, v: 0 };
  }
  private drag(p: Phaser.Input.Pointer) {
    if (p.id !== this.pan.id || !p.isDown) return;
    if (!this.pan.dragging && Math.hypot(p.x - this.pan.startX, p.y - this.pan.startY) > DRAG) {
      this.pan.dragging = true;
      this.pan.lastX = p.x;
    }
    if (!this.pan.dragging) return;
    const dx = (p.x - this.pan.lastX) * 1.35;
    this.cameras.main.scrollX = clamp(this.cameras.main.scrollX - dx, 0, WORLD_W - this.scale.width);
    this.pan.v = this.pan.v * 0.6 - dx * 0.4 * 60;
    this.pan.lastX = p.x;
  }
  private up(p: Phaser.Input.Pointer) {
    if (p.id !== this.pan.id) return;
    const { dragging } = this.pan;
    this.pan.id = -1;
    if (!dragging && !this.over) this.act(p.x + this.cameras.main.scrollX, p.y);
  }

  private act(x: number, y: number) {
    // A tap on a power-up always throws a stone, whichever tool is chosen, so it never costs a dart.
    if (this.help && Math.hypot(x - this.help.box.x, y - this.help.box.y) < 125) return this.throwAtHelp();
    if (this.tool === 'lure') return this.placeLure(x, y);
    if (this.tool === 'pebble') return this.throwPebble(x, y);
    if (this.reload > 0) return;
    if (this.darts <= 0) return sfx.empty();
    this.darts--;
    const { delay } = shot(save);
    this.reload = 0.42 * delay;
    sfx.shoot();
    buzz('light');
    const cam = this.cameras.main;
    const sx = this.scale.width / 2;
    const ang = Math.atan2(y - VIEW_H, x - cam.scrollX - sx);
    this.blaster.setRotation(clamp(ang + Math.PI / 2, -0.9, 0.9));
    this.tweens.add({ targets: this.blaster, y: VIEW_H + 165, duration: 60, yoyo: true });
    const ducked = Math.hypot(x - this.critter.x, y - (this.critter.y - 90)) < 300 && this.brain.duck();
    const from = { x: cam.scrollX + sx + Math.cos(ang) * 190, y: VIEW_H - 40 + Math.sin(ang) * 120 };
    const dart = this.add.image(from.x, from.y, 'dart').setDepth(2400).setScale(1.5).setRotation(Math.atan2(y - from.y, x - from.x));
    const ret = this.add.image(x, y, 'reticle').setDepth(2401).setScale(1.1);
    this.tweens.add({ targets: ret, scale: 0.55, alpha: 0, duration: 330, onComplete: () => ret.destroy() });
    this.tweens.add({ targets: dart, x, y, scale: 0.62, duration: 150 * delay, onComplete: () => this.land(dart, x, y, ducked) });
  }

  /** What is in front at this point? Anything nearer than the creature blocks the dart. */
  private blockerAt(x: number, y: number): Phaser.GameObjects.Image | null {
    const list = [...this.props.map((q) => q.img), ...(this.bus ? [this.bus] : [])].filter((i) => i.depth > this.critter.depth).sort((a, b) => b.depth - a.depth);
    for (const img of list) {
      let lx = (x - img.x) / img.scaleX + img.width * img.originX;
      const ly = (y - img.y) / img.scaleY + img.height * img.originY;
      if (img.flipX) lx = img.width - lx;
      if (lx < 0 || ly < 0 || lx >= img.width || ly >= img.height) continue;
      if ((this.textures.getPixelAlpha(Math.floor(lx), Math.floor(ly), img.texture.key) ?? 0) > 120) return img;
    }
    return null;
  }

  private land(dart: Phaser.GameObjects.Image, x: number, y: number, ducked: boolean) {
    if (this.over) return dart.destroy();
    const blocked = this.blockerAt(x, y);
    const part = blocked || ducked || this.brain.hop > 0.15 && this.brain.hop < 0.9 ? null : this.critter.hitTest(x, y, shot(save).reach);
    if (part && this.brain.safe) {
      // The dart bounces off, and the noise sends it running.
      this.brain.hit(false);
      this.streak = 0;
      sfx.clink(this.panOf(x));
      this.tweens.add({ targets: this.shield, scale: this.shield.scale * 1.18, duration: 90, yoyo: true });
      this.tweens.add({ targets: dart, x: x + (x < this.critter.x ? -170 : 170), y: y + 150, angle: '+=400', alpha: 0, duration: 520, onComplete: () => dart.destroy() });
      return;
    }
    if (part) {
      dart.destroy();
      const power = this.brain.hit(part === 'head', shot(save).power);
      this.streak++;
      const pts = Math.round(power * 60) * this.streak;
      this.bonus += pts;
      const words = power >= 2.5 ? 'PERFECT!' : power >= 2 ? 'WEAK MOMENT!' : part === 'head' ? 'HEAD HIT!' : 'HIT!';
      this.pop(x, y - 60, `${words} +${pts}`, power >= 2 ? '#ffc13d' : '#ffffff', power >= 2 ? 66 : 52);
      sfx.hit(this.panOf(x));
      buzz('medium');
      this.cameras.main.shake(110, 0.004);
      const ring = this.add.circle(x, y, 30).setStrokeStyle(12, power >= 2 ? 0xffc13d : 0xffffff).setDepth(2300);
      this.tweens.add({ targets: ring, scale: 4, alpha: 0, duration: 330, onComplete: () => ring.destroy() });
      return;
    }
    this.streak = 0;
    sfx.thud(this.panOf(x));
    const prop = this.props.find((q) => q.img === blocked);
    if (prop) this.shake(prop, x, y, 12);
    else this.dust.emitParticleAt(x, y, 5);
    this.tweens.add({ targets: dart, alpha: 0, delay: 1200, duration: 400, onComplete: () => dart.destroy() });
    if (!ducked) this.brain.hear(x, y, 'dart');
  }

  /** Now and then help floats by where the player is looking. It comes sooner when darts or time run low. */
  private assist(dt: number) {
    const a = this.help;
    if (!a) {
      const timeShare = this.clockLeft / this.level.time;
      this.helpWait -= dt * (this.darts <= 2 || timeShare < 0.3 ? HURRY : 1);
      if (this.helpWait > 0) return;
      this.helpWait = waitFor(LATER_HELP, Math.random);
      const kind = nextHelp(this.helped, this.darts, timeShare, MODES[save.mode].help, Math.random);
      if (!kind) return void (this.helpWait = Infinity);
      this.helped.push(kind);
      const cam = this.cameras.main;
      const right = Math.random() < 0.5;
      const icon = this.add.image(0, 0, HELP[kind].icon);
      icon.setScale(96 / Math.max(icon.width, icon.height));
      const box = this.add.container(cam.midPoint.x + (right ? -1 : 1) * this.scale.width * 0.28, 390, [this.add.image(0, 0, 'dot').setScale(8).setTint(HELP[kind].tint).setAlpha(0.6), this.add.image(0, 0, 'bubble').setScale(0.52), icon]);
      box.setDepth(2350).setScale(0);
      this.tweens.add({ targets: box, scale: 1, duration: 320, ease: 'Back.out' });
      this.help = { kind, box, v: right ? 75 : -75, life: 10, aimed: false };
      sfx.chime(this.panOf(box.x));
      this.hint('help', 'Help is floating by! Tap it to throw a stone at it.');
      return;
    }
    if (a.aimed) return;
    a.life -= dt;
    a.box.x = clamp(a.box.x + a.v * dt, 100, WORLD_W - 100);
    a.box.y = 390 + Math.sin(a.life * 2.2) * 26;
    a.box.setAlpha(a.life < 2 ? 0.55 + 0.45 * Math.cos(a.life * 14) : 1);
    if (a.life > 0) return;
    a.box.destroy();
    this.help = null;
  }

  private throwAtHelp() {
    const a = this.help!;
    if (a.aimed) return;
    if (this.pebbleWait > 0) {
      this.pop(a.box.x, a.box.y - 130, 'Next stone in a moment', '#ffffff', 40);
      return sfx.empty();
    }
    a.aimed = true;
    this.tool = 'dart';
    this.pebbleWait = 3;
    sfx.toss();
    const stone = this.add.image(this.cameras.main.midPoint.x, VIEW_H, 'pebble').setDepth(2400).setScale(1.6);
    this.tweens.add({ targets: stone, x: a.box.x, y: a.box.y, scale: 0.9, angle: 300, duration: 300, onComplete: () => {
      stone.destroy();
      this.help = null;
      const { x, y } = a.box;
      a.box.destroy();
      if (this.over) return;
      if (a.kind === 'clock') this.clockLeft += EXTRA_TIME;
      else if (a.kind === 'darts') this.darts += EXTRA_DARTS;
      else if (a.kind === 'ice') this.brain.chill = ICE_TIME;
      else this.brain.dream = MOON_TIME;
      sfx.power(this.panOf(x));
      buzz('medium');
      this.pop(x, y, HELP[a.kind].text, '#ffc13d', 58);
      const ring = this.add.circle(x, y, 60).setStrokeStyle(12, HELP[a.kind].tint).setDepth(2340);
      this.tweens.add({ targets: ring, scale: 3, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
    } });
  }

  private throwPebble(x: number, y: number) {
    this.tool = 'dart';
    this.pebbleWait = 6;
    sfx.toss();
    const cam = this.cameras.main;
    const o = this.add.image(cam.scrollX + this.scale.width / 2, VIEW_H, 'pebble').setDepth(2400).setScale(1.6);
    this.tweens.add({ targets: o, x, duration: 420 });
    this.tweens.add({ targets: o, y: Math.min(y, 700) - 170, duration: 220, ease: 'Quad.out', onComplete: () =>
      this.tweens.add({ targets: o, y, scale: 0.8, duration: 200, ease: 'Quad.in', onComplete: () => {
        o.destroy();
        if (this.over) return;
        sfx.thud(this.panOf(x));
        this.dust.emitParticleAt(x, y, 6);
        const near = this.props.filter((q) => q.p.kind === 'cover' && Math.abs(q.p.x - x) < 220 * q.img.scaleX).sort((a, b) => b.p.y - a.p.y)[0];
        if (near) this.shake(near, x, y, 14);
        this.brain.hear(x, y, 'pebble');
      } }) });
  }

  private placeLure(x: number, y: number) {
    this.tool = 'dart';
    this.lures--;
    const gy = clamp(y, LANES[0], LANES[2]);
    const spot: Spot = { id: this.lureId++, kind: 'lure', x: clamp(x, 80, WORLD_W - 80), y: gy };
    this.brain.addLure(spot);
    const img = this.add.image(spot.x, gy - 300, 'lure').setOrigin(0.5, 0.9).setScale(scaleAt(gy)).setDepth(gy + 1);
    this.lureImgs.set(spot.id, img);
    this.tweens.add({ targets: img, y: gy, duration: 380, ease: 'Bounce.out' });
    sfx.toss();
  }

  private shake(q: Prop, x: number, y: number, n: number) {
    this.leaves.emitParticleAt(x, y, n);
    q.img.setAngle(0);
    this.tweens.add({ targets: q.img, angle: { from: -1.6, to: 1.6 }, duration: 55, yoyo: true, repeat: 2, onComplete: () => q.img.setAngle(0) });
  }
  private pop(x: number, y: number, text: string, color: string, size: number) {
    const t = title(this, x, y, text, size, color).setDepth(2450).setScale(0.4);
    this.tweens.add({ targets: t, scale: 1, duration: 180, ease: 'Back.out' });
    this.tweens.add({ targets: t, y: y - 110, alpha: 0, delay: 520, duration: 420, onComplete: () => t.destroy() });
  }
  update(_t: number, ms: number) {
    const dt = Math.min(ms, 50) / 1000;
    const cam = this.cameras.main;
    if (this.pan.id < 0 && Math.abs(this.pan.v) > 20) {
      cam.scrollX = clamp(cam.scrollX + this.pan.v * dt, 0, WORLD_W - this.scale.width);
      this.pan.v *= Math.exp(-dt * 5);
    }
    if (this.over) return;
    this.reload -= dt;
    this.pebbleWait -= dt;
    this.clockLeft -= dt;
    const b = this.brain;
    b.update(dt);
    this.react();
    this.place(dt);
    this.traffic(dt);
    if (this.over) return;
    this.assist(dt);
    if (this.clockLeft <= 0) this.runOut('time');
    // While more darts are floating by, there is still a chance.
    else if (this.darts === 0 && this.reload < -1.2 && this.help?.kind !== 'darts') this.runOut('darts');
  }

  private react() {
    const b = this.brain;
    for (const e of b.drain()) {
      if (e === 'dodge') this.pop(b.x, b.y - 260, 'Dodged!', '#8fe9ff', 44);
      else if (e === 'exhausted') {
        this.hint('weak', 'It is exhausted! Darts count for much more while it catches its breath.');
      } else if (e === 'tease') {
        sfx[b.tease!](this.panOf(b.x));
        this.hint('tease', 'It ducks when you fire while it peeks. Wait until it comes out.');
      } else if (e === 'grab') {
        const got = this.loot.get(b.carried[b.carried.length - 1].id)!;
        got.img.destroy();
        this.children.getByName(`shadow${got.t.id}`)?.destroy();
        this.critter.carry(got.t.key);
        sfx.grab(this.panOf(b.x));
        this.pop(b.x, b.y - 260, `Got the ${got.t.name}!`, '#8fe9ff', 44);
        this.hint('loot', 'It picked something up. The more it carries, the slower it gets.');
      } else if (e === 'lureEaten') {
        for (const [id, img] of this.lureImgs)
          if (!b.spots.some((s) => s.id === id)) {
            img.destroy();
            this.lureImgs.delete(id);
          }
      } else if (e === 'caught') this.win();
    }
  }
  private at(s: Spot | null) {
    return s ? this.props.find((q) => q.p.id === s.id) : undefined;
  }

  /** Put the puppet where the mind says it is. */
  private place(dt: number) {
    const b = this.brain;
    const c = this.critter;
    const s = scaleAt(b.y);
    const q = this.at(b.spot);
    let [ox, oy] = [0, 0];
    let pose: Pose = 'stand';
    if (b.state === 'hide') pose = 'crouch';
    else if (b.state === 'move') pose = b.running ? 'run' : 'walk';
    else if (b.state === 'pant') pose = 'pant';
    else if (b.state === 'drink' || b.state === 'eat' || b.state === 'grab') pose = 'dip';
    else if (b.state === 'tease') pose = b.tease!;
    if ((b.state === 'peek' || b.state === 'tease') && q) {
      // It comes up a bit further to tease, so that a waving arm can be seen.
      if (q.p.def.peek === 'top') oy = -(q.p.def.h - (b.state === 'tease' ? 52 : 88)) * s;
      else ox = b.peekSide * (q.p.def.key === 'tree' ? 128 : q.p.def.w / 2 + 22) * s;
    } else if (b.state === 'drink' || b.state === 'eat') {
      const [a, z] = q?.p.def.stand ?? [-70, -4];
      ox = a * s * b.dir;
      oy = z * s;
    }
    // Ducking is much quicker than leaning out.
    const ease = 1 - Math.exp(-dt * (b.state === 'hide' ? 26 : 9));
    this.lean.x += (ox - this.lean.x) * ease;
    this.lean.y += (oy - this.lean.y) * ease;
    const jump = b.hop > 0 ? Math.sin((1 - b.hop) * Math.PI) * 120 : 0;
    c.mood = b.stamina < 0.25 || b.sleep > 0.7 ? 'tired' : b.alert > 0.45 ? 'alert' : 'calm';
    c.frost(b.chill > 0);
    c.animate(pose, dt, 1 - b.sleep * 0.3);
    const crouch = pose === 'crouch' ? 0.84 : 1;
    c.setPosition(b.x + this.lean.x, b.y + this.lean.y - jump * s).setScale(S * s * b.dir * crouch, S * s * crouch).setDepth(b.y - 6);
    this.shadow.setPosition(c.x, b.y + (b.weak || b.safe ? this.lean.y : 0)).setDisplaySize(170 * s, 46 * s).setVisible(!['hide', 'peek', 'tease'].includes(b.state));
    // A water bubble shows that darts won't work now.
    this.shield.alpha = clamp(this.shield.alpha + (b.safe ? dt : -dt) * 5);
    this.shield.setVisible(this.shield.alpha > 0).setPosition(c.x + 14 * s * b.dir, c.y - 88 * s).setDepth(c.depth + 0.5);
    if (!this.tweens.isTweening(this.shield)) this.shield.setScale(0.74 * s);

    const need = b.need;
    this.bubble.setVisible(!!need && (b.weak || b.safe));
    if (need) {
      this.bubbleIcon.setTexture(`i-${need}`);
      this.bubble.setPosition(c.x + 40 * s, c.y - 330 * s + Math.sin(this.time.now / 260) * 6).setScale(s * 0.95);
    }

    // It gives nothing away: no rustling, no arrows. It is only heard while it can be seen.
    this.stepIn -= dt;
    const off = b.x - this.cameras.main.scrollX;
    if (this.stepIn > 0 || off < 0 || off > this.scale.width) return;
    const pan = this.panOf(b.x);
    if (b.state === 'move' && b.running) {
      this.stepIn = 0.15;
      sfx.step(pan);
      this.dust.emitParticleAt(b.x, b.y, 2);
    } else if (b.weak || b.safe) {
      this.stepIn = 1.05;
      (b.state === 'drink' ? sfx.slurp : b.state === 'eat' ? sfx.munch : sfx.pant)(pan);
    }
  }

  /** A bus or a mower drives past now and then and blocks the shot. */
  private traffic(dt: number) {
    const def = MOVERS[this.level.theme];
    if (!def) return;
    if (!this.bus) {
      this.busWait -= dt;
      if (this.busWait > 0) return;
      const right = Math.random() < 0.5;
      this.bus = this.add.image(right ? -500 : WORLD_W + 500, 1066, def.key).setOrigin(0.5, (def.h + PAD) / (def.h + PAD * 2)).setFlipX(!right).setDepth(1300);
      this.bus.setData('v', (right ? 1 : -1) * (def.w > 600 ? 640 : 420));
      (def.key === 'bus' ? sfx.horn : sfx.motor)(right ? -0.8 : 0.8);
      return;
    }
    this.bus.x += this.bus.getData('v') * dt;
    if (this.bus.x < -520 || this.bus.x > WORLD_W + 520) {
      this.bus.destroy();
      this.bus = undefined;
      this.busWait = 13 + Math.random() * 9;
    }
  }

  private win() {
    this.over = true;
    const c = this.critter;
    const left = Math.max(0, this.clockLeft);
    // What came from an ad earns no star and no points.
    const spare = this.aided === 'darts' ? 0 : this.darts;
    const quick = this.aided === 'time' ? 0 : left;
    const got = earned(this.level, spare, quick);
    const stars = got.filter(Boolean).length;
    const points = Math.round(pointsFor(this.level, spare, quick, this.bonus) * MODES[save.mode].reward);
    const before = placeDone(this.level.index);
    const { gain, first } = record(this.level.index, stars, points);
    const ad = countHunt(!before && placeDone(this.level.index), !!this.aided);
    sfx.win();
    buzz('heavy');
    this.bubble.setVisible(false);
    this.shield.setVisible(false);
    this.shadow.setVisible(false);
    c.setDepth(2200);
    c.frost(false);
    this.help?.box.setVisible(false);
    const sc = Math.abs(c.scaleY) / S;
    const ball = this.add.image(c.x, c.y - 105 * sc, 'bubble').setDepth(2201).setScale(0.1);
    this.tweens.add({ targets: ball, scale: 0.86 * sc, duration: 420, ease: 'Back.out' });
    this.tweens.add({ targets: c, y: c.y - 210, duration: 1500, ease: 'Sine.inOut' });
    this.tweens.add({ targets: ball, y: ball.y - 210, duration: 1500, ease: 'Sine.inOut' });
    this.leaves.emitParticleAt(c.x, c.y - 80, 20);
    const snooze = (_: number, ms: number) => c.active && c.animate('sleep', Math.min(ms, 50) / 1000);
    this.events.on('update', snooze);
    this.events.once('shutdown', () => this.events.off('update', snooze));
    this.time.delayedCall(1600, () => this.hud.result(true, { got, points, gain, first, reason: '', ad }));
  }
  /** Time or darts are gone. With internet, an ad can give a little more, once per hunt. */
  private runOut(what: 'darts' | 'time') {
    const reason = what === 'time' ? 'Time ran out and it slipped away.' : 'You ran out of darts.';
    // More darts are no use without time, and the other way round.
    const useful = what === 'time' ? this.darts > 0 : this.clockLeft > 5;
    if (this.aided || !useful || !adReady('help')) return this.lose(reason);
    this.over = true;
    this.pan.id = -1;
    this.pan.v = 0;
    this.scene.pause();
    this.hud.offer(what, async (yes) => {
      const watched = yes && (await watchForHelp());
      this.scene.resume();
      if (!watched) return this.lose(reason);
      this.aided = what;
      if (what === 'time') this.clockLeft = AD_TIME;
      else this.darts += AD_DARTS;
      this.reload = 0;
      this.over = false;
      this.hud.toast(what === 'time' ? `${AD_TIME} more seconds. Go!` : `${AD_DARTS} more darts. Make them count!`);
    });
  }
  private lose(reason: string) {
    this.over = true;
    const ad = countHunt(false, !!this.aided);
    sfx.lose();
    this.time.delayedCall(500, () => this.hud.result(false, { got: [], points: 0, gain: 0, first: false, reason, ad }));
  }
}

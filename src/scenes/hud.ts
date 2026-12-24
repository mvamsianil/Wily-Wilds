import { CAST, dropCritters } from '../art/textures';
import Phaser from 'phaser';
import { AD_DARTS, AD_TIME, showBreak } from '../game/ads';
import { sfx } from '../game/audio';
import { done, nextOpen, save } from '../game/store';
import { balance } from '../game/upgrades';
import { Critter } from './critter';
import type { Hunt } from './hunt';
import { Button, C, label, onBack, openGuide, panel, safe, switches, title } from './ui';

/** Everything that stays still on screen during a hunt. */
export class Hud extends Phaser.Scene {
  private hunt!: Hunt;
  private g!: Phaser.GameObjects.Graphics;
  private face!: Critter;
  private darts!: Phaser.GameObjects.Text;
  private clock!: Phaser.GameObjects.Text;
  private pebble!: Button;
  private lure!: Button;
  private toastBox?: Phaser.GameObjects.Container;
  private toasts: string[] = [];
  private overlay = false;
  private left = 0;
  /** What the back button does while an ad is offered. */
  private refuse: (() => void) | null = null;
  constructor() {
    super('Hud');
  }

  create(data: { hunt: Hunt }) {
    // The previous hunt is gone by now, so its creature can go too.
    dropCritters(this, [...CAST, (this.scene.get('Hunt') as Hunt).level.species.id]);
    this.hunt = data.hunt;
    this.overlay = false;
    this.refuse = null;
    this.toasts = [];
    this.toastBox = undefined;
    const { width: w, height: h } = this.scale;
    const { left: l, right } = safe(this);
    this.left = l;
    const r = w - right;
    panel(this, l + 292, 104, 540, 164, C.panel, 0.86);
    this.add.circle(l + 104, 100, 66, 0x443c84).setStrokeStyle(5, 0xfff6e0);
    this.face = new Critter(this, l + 90, 212, this.hunt.level.species.id).setScale(0.42).headOnly();
    label(this, l + 186, 50, this.hunt.level.species.name, 32).setOrigin(0, 0.5);
    this.g = this.add.graphics();
    this.add.image(l + 200, 92, 'i-moon').setScale(0.36);
    [['i-energy', 200], ['i-water', 316], ['i-food', 432]].forEach(([k, x]) => this.add.image(l + (x as number), 144, k as string).setScale(0.34));

    panel(this, w / 2, 70, 400, 96, C.panel, 0.86);
    this.add.image(w / 2 - 150, 68, 'dart').setScale(0.8).setAngle(-35);
    this.darts = title(this, w / 2 - 74, 66, '', 50);
    this.add.image(w / 2 + 40, 68, 'i-clock').setScale(0.6);
    this.clock = title(this, w / 2 + 122, 66, '', 50);

    new Button(this, r - 96, 88, { w: 108, h: 100, icon: 'i-pause', color: C.edge }, () => this.pause());
    this.pebble = new Button(this, r - 120, h - 122, { w: 150, h: 138, icon: 'pebble', color: C.teal }, () => this.hunt.setTool('pebble'));
    this.lure = new Button(this, r - 300, h - 122, { w: 150, h: 138, icon: 'lure', color: C.teal }, () => this.hunt.setTool('lure'));
    this.pebble.icon!.setScale(1.5).setY(-18);
    this.lure.icon!.setScale(0.72).setY(-20);
    label(this, r - 120, h - 80, 'Pebble', 28);
    label(this, r - 300, h - 80, 'Lure', 28).setName('lureText');

    onBack(this, () => (this.refuse ? this.refuse() : this.overlay ? undefined : this.pause()));
    const relayout = () => {
      if (this.overlay) return;
      const go = () => this.scene.restart({ hunt: this.hunt });
      if (this.scene.isPaused()) this.events.once('resume', go);
      else go();
    };
    this.game.events.on('relayout', relayout);
    const hide = () => this.pause();
    this.game.events.on('background', hide);
    this.events.once('shutdown', () => {
      this.game.events.off('relayout', relayout);
      this.game.events.off('background', hide);
    });
  }

  update(_t: number, ms: number) {
    const { brain: b, darts, secondsLeft: time, tool, pebbleWait, lures } = this.hunt;
    const g = this.g.clear();
    const l = this.left;
    const bar = (x: number, y: number, bw: number, bh: number, k: number, col: number) => {
      g.fillStyle(0x14122b, 0.85).fillRoundedRect(x, y, bw, bh, bh / 2);
      if (k > 0.03) g.fillStyle(col, 1).fillRoundedRect(x + 3, y + 3, Math.max(bh - 6, (bw - 6) * k), bh - 6, (bh - 6) / 2);
    };
    bar(l + 224, 78, 312, 28, b.sleep, 0xb79bff);
    const low = (k: number, col: number) => (k < 0.3 && Math.floor(this.time.now / 220) % 2 ? 0xff5d5d : col);
    bar(l + 222, 134, 74, 20, b.stamina, low(b.stamina, C.amber));
    bar(l + 338, 134, 74, 20, 1 - b.thirst, low(1 - b.thirst, C.blue));
    bar(l + 454, 134, 74, 20, 1 - b.hunger, low(1 - b.hunger, C.coral));
    this.face.mood = b.stamina < 0.3 ? 'tired' : b.alert > 0.5 ? 'alert' : 'calm';
    this.face.animate(b.state === 'caught' ? 'sleep' : 'stand', Math.min(ms, 50) / 1000);
    this.darts.setText(String(darts)).setColor(darts <= 3 ? '#ff8a7d' : '#fff6e0');
    this.clock.setText(`${Math.max(0, Math.ceil(time))}`).setColor(time < 15 ? '#ff8a7d' : '#fff6e0');
    this.pebble.setAlpha(pebbleWait > 0 ? 0.45 : 1).paint(tool === 'pebble' ? C.amber : C.teal);
    this.lure.setAlpha(lures > 0 ? 1 : 0.4).paint(tool === 'lure' ? C.amber : C.teal);
    (this.children.getByName('lureText') as Phaser.GameObjects.Text).setText(`Lure ${lures}`);
  }

  toast(text: string) {
    this.toasts.push(text);
    if (!this.toastBox) this.nextToast();
  }
  private nextToast() {
    const text = this.toasts.shift();
    this.toastBox = undefined;
    if (!text || this.overlay) return;
    const t = label(this, 0, 0, text, 38, '#1d1a38', 900);
    const bg = this.add.graphics().fillStyle(0xfff6e0, 0.96).fillRoundedRect(-t.width / 2 - 40, -t.height / 2 - 20, t.width + 80, t.height + 40, 34);
    const box = this.add.container(this.scale.width / 2, 130, [bg, t]).setAlpha(0);
    this.toastBox = box;
    this.tweens.add({ targets: box, y: 194, alpha: 1, duration: 260, ease: 'Back.out' });
    this.time.delayedCall(3900, () => this.tweens.add({ targets: box, alpha: 0, duration: 220, onComplete: () => (box.destroy(), this.nextToast()) }));
  }

  private leave(scene: string, data?: object) {
    this.scene.stop('Hunt');
    this.scene.start(scene, data);
  }

  /** How to play, shown by itself before the very first hunt. */
  guide() {
    if (this.overlay || this.hunt.over) return;
    this.scene.pause('Hunt');
    openGuide(this, () => !this.overlay && this.scene.resume('Hunt'));
  }

  pause() {
    if (this.overlay || this.hunt.over) return;
    this.overlay = true;
    this.toastBox?.setVisible(false);
    this.scene.pause('Hunt');
    const { width: w, height: h } = this.scale;
    const all: Phaser.GameObjects.GameObject[] = [];
    const close = () => {
      all.forEach((o) => o.destroy());
      this.overlay = false;
      this.toastBox?.setVisible(true);
      this.scene.resume('Hunt');
    };
    all.push(this.add.rectangle(0, 0, w, h, 0x0e0b22, 0.66).setOrigin(0).setInteractive(), panel(this, w / 2, h / 2, 640, 770), title(this, w / 2, h / 2 - 300, 'PAUSED', 80));
    all.push(...switches(this, [w / 2 - 235, h / 2 - 300], [w / 2 + 235, h / 2 - 300]));
    all.push(new Button(this, w / 2, h / 2 - 170, { w: 460, text: 'RESUME', color: C.teal }, close));
    all.push(new Button(this, w / 2, h / 2 - 32, { w: 460, text: 'HOW TO PLAY', color: C.violet }, () => openGuide(this)));
    all.push(new Button(this, w / 2, h / 2 + 106, { w: 460, text: 'RESTART', color: C.amber }, () => this.leave('Hunt', { level: this.hunt.level.index })));
    all.push(new Button(this, w / 2, h / 2 + 244, { w: 460, text: 'LEAVE HUNT', color: C.coral }, () => this.leave('Map')));
  }

  /** Time or darts ran out. The player chooses: watch an ad and go on, or end the hunt. */
  offer(what: 'darts' | 'time', answer: (yes: boolean) => void) {
    this.overlay = true;
    this.toasts = [];
    this.toastBox?.setVisible(false);
    const { width: w, height: h } = this.scale;
    const [x, y] = [w / 2, h / 2];
    const time = what === 'time';
    const all: Phaser.GameObjects.GameObject[] = [];
    const choose = (yes: boolean) => {
      if (!this.refuse) return;
      this.refuse = null;
      all.forEach((o) => o.destroy());
      this.overlay = false;
      answer(yes);
    };
    this.refuse = () => choose(false);
    all.push(this.add.rectangle(0, 0, w, h, 0x0e0b22, 0.66).setOrigin(0).setInteractive(), panel(this, x, y, 1000, 620));
    all.push(title(this, x, y - 215, time ? 'TIME IS UP!' : 'NO DARTS LEFT!', 78, '#ff8a7d'));
    all.push(this.add.image(x - 340, y - 40, time ? 'i-clock' : 'dart').setScale(time ? 1.5 : 1.7));
    all.push(label(this, x + 90, y - 80, `Watch an ad for ${time ? `${AD_TIME} more seconds` : `${AD_DARTS} more darts`}?`, 42, '#fff6e0', 640));
    all.push(label(this, x + 90, y + 32, `You then go without the star for ${time ? 'time' : 'darts'}.`, 32, '#cfc8ff', 640));
    all.push(new Button(this, x - 225, y + 190, { w: 420, h: 112, text: 'WATCH AD', color: C.teal, size: 46 }, () => choose(true)));
    all.push(new Button(this, x + 225, y + 190, { w: 420, h: 112, text: 'NO THANKS', color: C.edge, size: 46 }, () => choose(false)));
  }

  result(won: boolean, r: { got: boolean[]; points: number; gain: number; first: boolean; reason: string; ad: boolean }) {
    this.overlay = true;
    this.toastBox?.destroy();
    const { width: w, height: h } = this.scale;
    const { level } = this.hunt;
    this.add.rectangle(0, 0, w, h, 0x0e0b22, 0).setOrigin(0).setInteractive();
    this.tweens.add({ targets: this.children.list[this.children.list.length - 1], fillAlpha: 0.62, duration: 300 });
    const x = w / 2;
    const cy = h / 2;
    panel(this, x, cy, 1120, 720);
    const c = new Critter(this, x - 320, cy + 160, level.species.id).setScale(0.95);
    c.mood = 'calm';
    this.events.on('update', (_: number, ms: number) => c.active && c.animate(won ? 'sleep' : 'cheer', Math.min(ms, 50) / 1000));
    if (won) {
      this.add.image(x - 320, cy + 150, 'pedestal').setScale(1.5, 1.1).setOrigin(0.5, 0.2);
      this.add.image(x - 320, cy + 10, 'bubble').setScale(1.12);
    }
    const tx = x + 210;
    title(this, tx, cy - 270, won ? (r.first ? 'NEW TROPHY!' : done(level.index) ? 'LEVEL DONE!' : 'CAUGHT!') : 'IT GOT AWAY!', 78, won ? '#ffc13d' : '#ff8a7d');
    label(this, tx, cy - 195, level.species.name, 40);
    if (won) {
      const part = level.share === 0.5 ? 'Half the' : `${Math.round(level.share * 100)}% of the`;
      for (let i = 0; i < 3; i++) {
        this.add.image(tx + (i - 1) * 150, cy - 80 - (i === 1 ? 22 : 0), 'star0').setScale(1.1);
        // Each star stands for one thing, so only what was really earned lights up.
        const [name, small] = [['Caught', ''], this.hunt.aided === 'darts' ? ['Extra darts', 'from an ad'] : [part, 'darts left'], this.hunt.aided === 'time' ? ['Extra time', 'from an ad'] : [part, 'time left']][i];
        label(this, tx + (i - 1) * 150, cy + 18, small ? `${name}\n${small}` : name, 24, r.got[i] ? '#ffc13d' : '#a59fd0');
        if (r.got[i])
          this.time.delayedCall(350 + i * 330, () => {
            const s = this.add.image(tx + (i - 1) * 150, cy - 80 - (i === 1 ? 22 : 0), 'star').setScale(2.6).setAlpha(0);
            this.tweens.add({ targets: s, scale: 1.1, alpha: 1, duration: 260, ease: 'Back.out' });
            sfx.star(i);
          });
      }
      const pts = title(this, tx, cy + 98, '0', 66);
      this.tweens.addCounter({ from: 0, to: r.points, duration: 1100, delay: 300, onUpdate: (tw) => pts.setText(Math.round(tw.getValue() ?? 0).toLocaleString('en')) });
      label(this, tx, cy + 154, r.gain ? `+${r.gain.toLocaleString('en')} to your ${balance(save).toLocaleString('en')} points` : 'Beat your best score to earn more points', 30, '#cfc8ff');
      this.add.particles(x, cy - 380, 'chip', { x: { min: -700, max: 700 }, speedY: { min: 200, max: 460 }, speedX: { min: -60, max: 60 }, rotate: { start: 0, end: 720 }, lifespan: 3200, quantity: 3, frequency: 40, tint: [0xffc13d, 0xff6b5e, 0x36c5b0, 0x7a5cff, 0xffffff], duration: 1700 });
    } else {
      label(this, tx, cy - 100, r.reason, 38, '#fff6e0', 540);
      label(this, tx, cy + 50, `Hunter's note: ${level.species.bio}`, 34, '#cfc8ff', 540);
    }
    const next = won ? nextOpen(level.index) : -1;
    let leaving = false;
    // An ad between hunts comes after the result has been seen, never during a hunt.
    const on = async (scene: string, data?: object) => {
      if (leaving) return;
      leaving = true;
      if (r.ad) await showBreak();
      this.leave(scene, data);
    };
    const buttons: [string, number, () => void][] = [['MAP', C.violet, () => void on('Map')]];
    // With three stars there is nothing left to win here in this mode.
    if (!done(level.index)) buttons.unshift(['RETRY', next >= 0 ? C.teal : C.coral, () => void on('Hunt', { level: level.index })]);
    if (next >= 0) buttons.unshift(['NEXT', C.coral, () => void on('Hunt', { level: next })]);
    const three = buttons.length === 3;
    const step = three ? 212 : 300;
    buttons.forEach(([text, color, go], i) => new Button(this, tx + (i - (buttons.length - 1) / 2) * step, cy + 262, { w: step - 14, h: 112, text, color, size: three ? 42 : 48 }, go));
  }
}

import Phaser from 'phaser';
import { sfx } from '../game/audio';
import { BLASTERS, choose, owns } from '../game/blasters';
import { persist, save } from '../game/store';
import { balance, bonus, buy, COSTS, nextCost, STEP, UPGRADES, type Upgrade } from '../game/upgrades';
import { header } from './menus';
import { Button, C, fadeTo, label, onBack, panel, rebuildOnResize, title } from './ui';

/** Asked only once, before the first menu. The answer never leaves the device. */
export class Age extends Phaser.Scene {
  constructor() {
    super('Age');
  }
  create() {
    const { width: w, height: h } = this.scale;
    this.add.graphics().fillGradientStyle(0x2c2760, 0x2c2760, 0x14122b, 0x14122b, 1).fillRect(0, 0, w, h);
    title(this, w / 2, 250, 'HOW OLD ARE YOU?', 96, '#ffc13d');
    const pick = (kid: boolean) => {
      save.kid = kid;
      persist();
      fadeTo(this, 'Menu');
    };
    new Button(this, w / 2 - 290, 520, { w: 500, h: 190, text: 'UNDER 12', size: 72, color: C.teal }, () => pick(true));
    new Button(this, w / 2 + 290, 520, { w: 500, h: 190, text: '12 OR OLDER', size: 66, color: C.violet }, () => pick(false));
    label(this, w / 2, 770, 'This sets how hard the hunts are. The answer stays on this device.\nYou are asked only once, and it can’t be changed later.', 38, '#cfc8ff');
    this.cameras.main.fadeIn(250, 20, 18, 43);
    rebuildOnResize(this);
    onBack(this, () => this.game.events.emit('exit'));
  }
}

const TEXT: Record<Upgrade, { name: string; icon: string; about: string }> = {
  power: { name: 'POWER', icon: 'i-energy', about: 'Every hit makes the creature sleepier.' },
  speed: { name: 'SPEED', icon: 'dart', about: 'Darts fly faster and reload sooner.' },
  focus: { name: 'FOCUS', icon: 'reticle', about: 'More accuracy: darts hit a wider area.' },
};
const pct = (k: number) => `${Math.round(k * 100)}%`;

export class Upgrades extends Phaser.Scene {
  constructor() {
    super('Upgrades');
  }
  create() {
    const { width: w } = this.scale;
    header(this, 'UPGRADES', () => fadeTo(this, 'Menu'));
    title(this, w / 2, 218, `${balance(save).toLocaleString('en')} points to spend`, 56, '#ffc13d');
    label(this, w / 2, 278, 'Better scores earn more points. Spending them never lowers your rank.', 32, '#cfc8ff');
    UPGRADES.forEach((u, i) => {
      const x = w / 2 + (i - 1) * 540;
      const { name, icon, about } = TEXT[u];
      const level = save.up[u];
      const cost = nextCost(save, u);
      panel(this, x, 650, 500, 640);
      this.add.circle(x, 432, 78, 0x4b4488);
      const pic = this.add.image(x, 432, icon);
      pic.setScale(104 / Math.max(pic.width, pic.height));
      title(this, x, 550, name, 56);
      label(this, x, 630, about, 32, '#fff6e0', 420);
      COSTS.forEach((_, k) => this.add.rectangle(x + (k - 2) * 76, 716, 64, 24, k < level ? C.amber : 0x1b1836).setStrokeStyle(3, 0x6a63a0));
      const now = bonus(save, u);
      label(this, x, 772, cost === undefined ? `Now +${pct(now)}` : `Now +${pct(now)}, next +${pct(now + STEP)}`, 32, '#cfc8ff');
      if (cost === undefined) return void title(this, x, 868, 'COMPLETE', 52, '#6fe0c8');
      const can = balance(save) >= cost;
      const b = new Button(this, x, 868, { w: 400, h: 112, text: cost.toLocaleString('en'), icon: can ? 'i-trophy' : 'i-lock', size: 54, color: can ? C.coral : C.edge }, () => {
        if (!buy(save, u)) return void this.tweens.add({ targets: b, x: x + 8, duration: 50, yoyo: true, repeat: 3 });
        persist();
        sfx.star(save.up[u]);
        this.scene.restart();
      });
    });
    rebuildOnResize(this);
  }
}

/** Buy a blaster with points, or pick one you own. */
export class Blasters extends Phaser.Scene {
  constructor() {
    super('Blasters');
  }
  create() {
    const { width: w } = this.scale;
    header(this, 'BLASTERS', () => fadeTo(this, 'Menu'));
    title(this, w / 2, 206, `${balance(save).toLocaleString('en')} points to spend`, 52, '#ffc13d');
    label(this, w / 2, 260, 'Your upgrades work with every blaster.', 32, '#cfc8ff');
    const step = Math.min(380, (w - 60) / BLASTERS.length);
    const cw = step - 18;
    BLASTERS.forEach((g, i) => {
      const x = w / 2 + (i - (BLASTERS.length - 1) / 2) * step;
      const mine = owns(save, g);
      const used = save.gun === g.id;
      panel(this, x, 660, cw, 710);
      if (used) this.add.graphics().lineStyle(8, C.amber, 1).strokeRoundedRect(x - cw / 2, 305, cw, 710, 38);
      this.add.graphics().fillStyle(0x6a61b0, 1).fillRoundedRect(x - cw / 2 + 18, 318, cw - 36, 232, 24);
      this.add.image(x, 434, `blaster-${g.id}`).setScale(0.66);
      title(this, x, 588, g.name, 46, used ? '#ffc13d' : '#fff6e0');
      label(this, x, 636, g.about, 26, '#cfc8ff', cw - 24);
      const bars: [string, number][] = [['Power', g.power], ['Speed', g.speed], ['Accuracy', g.accuracy]];
      bars.forEach(([name, v], k) => {
        const y = 696 + k * 66;
        const bw = cw - 56;
        label(this, x - bw / 2, y, name, 26).setOrigin(0, 0.5);
        label(this, x + bw / 2, y, `${Math.round(v * 100)}%`, 26, v > 1 ? '#6fe0c8' : v < 1 ? '#ff9d92' : '#fff6e0').setOrigin(1, 0.5);
        const gfx = this.add.graphics();
        gfx.fillStyle(0x14122b, 1).fillRoundedRect(x - bw / 2, y + 18, bw, 16, 8);
        gfx.fillStyle([C.amber, C.blue, C.teal][k], 1).fillRoundedRect(x - bw / 2, y + 18, (bw * v) / 1.5, 16, 8);
      });
      const can = mine || balance(save) >= g.cost;
      const b = new Button(this, x, 946, { w: cw - 40, h: 92, text: used ? 'IN USE' : mine ? 'USE' : g.cost.toLocaleString('en'), icon: mine ? undefined : can ? 'i-trophy' : 'i-lock', size: 42, color: used ? C.edge : mine ? C.teal : can ? C.coral : C.edge }, () => {
        if (used) return;
        if (!choose(save, g)) return void this.tweens.add({ targets: b, x: x + 8, duration: 50, yoyo: true, repeat: 3 });
        persist();
        sfx.star(mine ? 0 : 2);
        this.scene.restart();
      });
    });
    rebuildOnResize(this);
  }
}

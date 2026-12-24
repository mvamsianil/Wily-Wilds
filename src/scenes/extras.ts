import Phaser from 'phaser';
import { sfx } from '../game/audio';
import { persist, save } from '../game/store';
import { balance, bonus, buy, COSTS, nextCost, STEP, UPGRADES, type Upgrade } from '../game/upgrades';
import { header } from './menus';
import { Button, C, fadeTo, label, onBack, panel, rebuildOnResize, title } from './ui';

/** Asked once, before the first menu, and again from the button in the main menu. The answer never leaves the device. */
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
    label(this, w / 2, 770, 'This sets how hard the hunts are. The answer stays on this device,\nand you can change it in the main menu.', 38, '#cfc8ff');
    this.cameras.main.fadeIn(250, 20, 18, 43);
    rebuildOnResize(this);
    onBack(this, () => (save.kid === null ? this.game.events.emit('exit') : fadeTo(this, 'Menu')));
  }
}

const TEXT: Record<Upgrade, { name: string; icon: string; about: string }> = {
  power: { name: 'POWER', icon: 'i-energy', about: 'Every hit makes the creature sleepier.' },
  speed: { name: 'SPEED', icon: 'dart', about: 'Darts fly faster and reload sooner.' },
  focus: { name: 'FOCUS', icon: 'reticle', about: 'Darts hit a wider area around your tap.' },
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

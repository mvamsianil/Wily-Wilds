import Phaser from 'phaser';
import { sfx } from '../game/audio';
import { BLASTERS, choose, owns } from '../game/blasters';
import { AGES, MODE_IDS, MODES } from '../game/modes';
import { LEVELS } from '../game/data';
import { VERSION } from '../game/feedback';
import { persist, save, totalStars } from '../game/store';
import { balance, bonus, buy, COSTS, nextCost, STEP, UPGRADES, type Upgrade } from '../game/upgrades';
import { canContact, openFeedback } from './feedback';
import { header } from './menus';
import { openPrivacy } from './privacy';
import { Button, C, fadeTo, flipSound, flipVibration, label, MODE_COLOR, onBack, openGuide, panel, rebuildOnResize, title } from './ui';

/** Asked only once, before the first menu. The answer never leaves the device. */
export class Age extends Phaser.Scene {
  constructor() {
    super('Age');
  }
  create() {
    const { width: w, height: h } = this.scale;
    this.add.graphics().fillGradientStyle(0x2c2760, 0x2c2760, 0x14122b, 0x14122b, 1).fillRect(0, 0, w, h);
    title(this, w / 2, 210, 'HOW OLD ARE YOU?', 96, '#ffc13d');
    AGES.forEach((age, i) => {
      new Button(this, w / 2 + ((i % 3) - 1) * 470, 440 + Math.floor(i / 3) * 200, { w: 440, h: 160, text: age.toUpperCase(), size: 58, color: C.violet }, () => {
        save.age = age;
        persist();
        fadeTo(this, 'Modes', { first: true });
      });
    });
    label(this, w / 2, 840, 'You are asked only once. The answer stays on this device\nand doesn’t change how hard the game is.', 38, '#cfc8ff');
    this.cameras.main.fadeIn(250, 20, 18, 43);
    rebuildOnResize(this);
    onBack(this, () => this.game.events.emit('exit'));
  }
}

/** How hard the hunts are. Shown once after the age, and from the main menu at any time. */
export class Modes extends Phaser.Scene {
  constructor() {
    super('Modes');
  }
  create(data: { first?: boolean }) {
    const { width: w } = this.scale;
    header(this, 'GAME MODE', () => fadeTo(this, 'Menu'));
    label(this, w / 2, 212, 'How hard should the hunts be? Each mode has its own stars, and you can switch at any time.', 34, '#cfc8ff');
    const step = Math.min(520, (w - 60) / MODE_IDS.length);
    const cw = step - 24;
    MODE_IDS.forEach((id, i) => {
      const m = MODES[id];
      const x = w / 2 + (i - (MODE_IDS.length - 1) / 2) * step;
      const used = !data.first && save.mode === id;
      panel(this, x, 610, cw, 640);
      if (used) this.add.graphics().lineStyle(8, C.amber, 1).strokeRoundedRect(x - cw / 2, 290, cw, 640, 38);
      for (let k = 0; k < MODE_IDS.length; k++) this.add.circle(x + (k - 1.5) * 54, 360, 19, k <= i ? MODE_COLOR[id] : 0x1b1836).setStrokeStyle(4, 0x6a63a0);
      title(this, x, 450, m.name, 64, used ? '#ffc13d' : '#fff6e0');
      label(this, x, 588, m.about, 30, '#fff6e0', cw - 30);
      label(this, x, 700, m.reward > 1 ? `+${Math.round((m.reward - 1) * 100)}% points` : 'Normal points', 34, m.reward > 1 ? '#6fe0c8' : '#cfc8ff');
      const got = totalStars(id);
      label(this, x, 748, got === LEVELS.length * 3 ? 'Completed!' : `${got} of ${LEVELS.length * 3} stars`, 30, '#ffc13d');
      new Button(this, x, 834, { w: cw - 60, h: 112, text: used ? 'IN USE' : 'CHOOSE', size: 48, color: used ? C.edge : MODE_COLOR[id] }, () => {
        save.mode = id;
        persist();
        fadeTo(this, 'Menu');
      });
    });
    rebuildOnResize(this, () => data);
  }
}

/** On top of the main menu, which waits until this is closed. */
export class Settings extends Phaser.Scene {
  constructor() {
    super('Settings');
  }
  create() {
    const { width: w, height: h } = this.scale;
    const [x, y] = [w / 2, h / 2];
    this.add.rectangle(0, 0, w, h, 0x0e0b22, 0.72).setOrigin(0).setInteractive();
    panel(this, x, y, 1080, 800);
    title(this, x, y - 318, 'SETTINGS', 80, '#ffc13d');
    const close = () => {
      this.scene.stop();
      this.scene.resume('Menu');
    };
    new Button(this, x + 458, y - 322, { w: 100, h: 92, icon: 'i-close', color: C.edge }, close);
    const at = (col: number, row: number) => [x + (col - 0.5) * 500, y - 170 + row * 138] as const;
    const o = { w: 470, h: 112, size: 40 };
    const flip = (col: number, name: string, on: () => boolean, icons: [string, string], go: () => void) => {
      const look = () => ({ text: `${name}: ${on() ? 'ON' : 'OFF'}`, icon: icons[on() ? 0 : 1] });
      const b: Button = new Button(this, ...at(col, 0), { ...o, ...look(), color: C.edge }, () => {
        go();
        b.caption!.setText(look().text);
        b.icon!.setTexture(look().icon);
      });
    };
    flip(0, 'SOUND', () => !save.muted, ['i-sound', 'i-mute'], flipSound);
    flip(1, 'VIBRATION', () => save.vibrate, ['i-vibrate', 'i-still'], flipVibration);
    new Button(this, ...at(0, 1), { ...o, text: `MODE: ${MODES[save.mode].name.toUpperCase()}`, color: MODE_COLOR[save.mode] }, () => {
      this.scene.stop('Menu');
      fadeTo(this, 'Modes');
    });
    new Button(this, ...at(1, 1), { ...o, text: 'HOW TO PLAY', color: C.teal }, () => openGuide(this));
    const contact = canContact();
    if (contact) new Button(this, ...at(0, 2), { ...o, text: 'FEEDBACK', color: C.coral }, () => openFeedback(this));
    new Button(this, contact ? at(1, 2)[0] : x, at(1, 2)[1], { ...o, w: contact ? o.w : 970, text: 'PRIVACY POLICY', color: C.violet }, () => openPrivacy(this));
    label(this, x, y + 236, `Age: ${save.age ?? 'not set'}   ·   Version ${VERSION}`, 34);
    label(this, x, y + 300, 'Developer: Vamsi', 34, '#cfc8ff');
    rebuildOnResize(this);
    onBack(this, close);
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

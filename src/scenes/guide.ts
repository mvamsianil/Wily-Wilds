import Phaser from 'phaser';
import { propTexture } from '../art/textures';
import { AD_DARTS, AD_TIME, HUNTS_PER_AD } from '../game/ads';
import { sfx } from '../game/audio';
import { save } from '../game/store';
import { Critter, type Pose } from './critter';
import { Button, C, label, onBack, panel, title } from './ui';

interface Card {
  head: string;
  text: string;
  draw: (x: number, y: number) => void;
}

/** How to play. The same for every place and level, opened from the menu, the pause screen and the first hunt. */
export class Guide extends Phaser.Scene {
  private page = 0;
  private from = '';
  private done?: () => void;
  private cast: { c: Critter; pose: Pose }[] = [];
  private items: Phaser.GameObjects.GameObject[] = [];
  constructor() {
    super('Guide');
  }

  create(data: { from: string; done?: () => void; page?: number }) {
    this.from = data.from;
    this.done = data.done;
    this.page = data.page ?? 0;
    propTexture(this, 'bush', 330, 225);
    const { width: w, height: h } = this.scale;
    this.add.rectangle(0, 0, w, h, 0x0e0b22, 0.8).setOrigin(0).setInteractive();
    panel(this, w / 2, h / 2, 1580, 960);
    onBack(this, () => (this.page ? this.turn(-1) : this.close()));
    const relayout = () => this.scene.restart({ from: this.from, done: this.done, page: this.page });
    this.game.events.on('relayout', relayout);
    this.events.once('shutdown', () => this.game.events.off('relayout', relayout));
    this.items = [];
    this.show();
  }

  private critter(id: string, pose: Pose, x: number, y: number, size = 0.52) {
    const c = new Critter(this, x, y, id).setScale(size);
    c.mood = pose === 'pant' ? 'tired' : pose === 'run' ? 'alert' : 'calm';
    this.cast.push({ c, pose });
    return c;
  }
  private pic(key: string, x: number, y: number, size = 1) {
    return this.add.image(x, y, key).setScale(size);
  }

  private pages(): { name: string; cards: Card[] }[] {
    const half = save.mode === 'easy' ? '40%' : 'half';
    return [
      {
        name: 'HOW TO PLAY',
        cards: [
          { head: 'Look around', text: 'Drag left or right. The creature is hiding somewhere in this place.', draw: (x, y) => {
            this.pic('bush', x, y + 20, 0.62);
            for (const s of [-1, 1]) this.add.triangle(x + s * 165, y + 20, 0, 0, s * 44, 38, 0, 76, C.amber).setOrigin(0);
          } },
          { head: 'Fire', text: 'Tap where you want the sleep dart to go. You only get a few.', draw: (x, y) => {
            this.critter('hare', 'run', x, y + 118);
            this.pic('reticle', x + 10, y - 6, 1.1);
          } },
          { head: 'Catch it', text: 'Hits fill the purple sleep bar, on the head even more. It wakes up slowly, so hurry.', draw: (x, y) => {
            this.critter('fox', 'sleep', x, y + 90, 0.42);
            this.pic('bubble', x, y, 0.68);
          } },
        ],
      },
      {
        name: 'WHAT IT NEEDS',
        cards: [
          { head: 'Energy', text: 'Running tires it. When it is worn out, it has to stop and catch its breath.', draw: (x, y) => void this.pic('i-energy', x, y, 2) },
          { head: 'Water', text: 'It gets thirsty and goes to the water. A thirsty creature stays tired.', draw: (x, y) => void this.pic('i-water', x, y, 2) },
          { head: 'Food', text: 'It gets hungry too. Watch the three small bars at the top left.', draw: (x, y) => void this.pic('i-food', x, y, 2) },
        ],
      },
      {
        name: 'YOUR TOOLS',
        cards: [
          { head: 'Pebble', text: 'Tap Pebble, then a hiding place. It runs out, and you keep your dart.', draw: (x, y) => void this.pic('pebble', x, y, 3.6) },
          { head: 'Lure', text: 'Tap Lure, then a spot on the ground. A hungry creature comes to eat it.', draw: (x, y) => void this.pic('lure', x, y, 1.8) },
          { head: 'Your eyes', text: 'It gives no sign when it moves, and may turn back halfway. Watch the gaps.', draw: (x, y) => {
            this.pic('bush', x - 135, y + 40, 0.42);
            this.pic('bush', x + 135, y + 40, 0.42);
            this.critter('hare', 'run', x, y + 80, 0.34);
          } },
        ],
      },
      {
        name: 'KNOW ITS TRICKS',
        cards: [
          { head: 'It ducks', text: 'Never fire while it peeks out. It ducks, and then it makes fun of you.', draw: (x, y) => {
            this.critter('raccoon', 'tongue', x, y + 96, 0.5);
            this.pic('bush', x, y + 92, 0.6);
          } },
          { head: 'Be patient', text: 'Hold your fire while it runs. Shoot when it walks or catches its breath.', draw: (x, y) => void this.critter('hare', 'pant', x, y + 118) },
          { head: 'Treasure', text: 'It likes to pick things up. Everything it carries slows it down.', draw: (x, y) => {
            this.critter('fox', 'walk', x + 40, y + 118).carry('t-vase');
            this.pic('t-flower', x - 145, y + 80, 0.9);
          } },
        ],
      },
      {
        name: 'EXTRA HELP',
        cards: [
          { head: 'It floats by', text: 'Now and then help flies past. Tap it to throw a stone. It never costs a dart.', draw: (x, y) => {
            this.pic('i-clock', x + 20, y - 30, 1);
            this.pic('bubble', x + 20, y - 30, 0.52);
            this.pic('pebble', x - 70, y + 90, 1.8);
          } },
          { head: 'What it does', text: 'Clock: more time. Snowflake: slows it down. Darts: two more. Moon: it stays sleepy.', draw: (x, y) => {
            for (const [k, dx, dy] of [['i-clock', -70, -65], ['i-ice', 70, -65], ['dart', -70, 65], ['i-moon', 70, 65]] as const) this.pic(k, x + dx, y + dy, 1.05);
          } },
          { head: 'Your points', text: 'Spend your points in the main menu on new blasters and better darts.', draw: (x, y) => void this.pic('blaster-comet', x, y, 0.8) },
        ],
      },
      {
        name: 'HELP FROM ADS',
        cards: [
          { head: 'Go on hunting', text: `Out of time or darts? Watch an ad for ${AD_TIME} more seconds or ${AD_DARTS} more darts, once per hunt.`, draw: (x, y) => {
            this.pic('i-clock', x - 80, y, 1.25);
            this.pic('dart', x + 85, y, 1.4);
          } },
          { head: 'It costs a star', text: 'Extra darts mean no star for darts. Extra time means no star for time.', draw: (x, y) => {
            for (const i of [-1, 0, 1]) this.pic(i === 1 ? 'star0' : 'star', x + i * 112, y - (i ? 0 : 26), 0.98);
          } },
          { head: 'Always free', text: `No need to watch: just try again. A short ad also comes after every ${HUNTS_PER_AD} hunts and each finished place.`, draw: (x, y) => void this.pic('i-trophy', x, y, 2.1) },
        ],
      },
      {
        name: 'STARS AND TROPHIES',
        cards: [
          { head: 'Three stars', text: `One for the catch, one for having ${half} of your darts left, one for ${half} of the time.`, draw: (x, y) => {
            for (const i of [-1, 0, 1]) this.pic('star', x + i * 112, y - (i ? 0 : 26), 0.98);
          } },
          { head: 'Trophies', text: 'Every new creature goes to your trophy room. Tap it there to read its secret.', draw: (x, y) => {
            this.pic('pedestal', x, y + 92, 0.95);
            this.critter('jaguar', 'cheer', x, y + 68, 0.42);
          } },
          { head: 'Points', text: 'Hits in a row give a bonus. Three stars finish a level, and every game mode has its own.', draw: (x, y) => void this.pic('i-trophy', x, y, 2.1) },
        ],
      },
    ];
  }

  private show() {
    this.items.forEach((o) => o.destroy());
    this.cast = [];
    const before = new Set(this.children.list);
    const { width: w, height: h } = this.scale;
    const all = this.pages();
    const { name, cards } = all[this.page];
    title(this, w / 2, h / 2 - 395, name, 76, '#ffc13d');
    cards.forEach((card, i) => {
      const x = w / 2 + (i - 1) * 500;
      const g = this.add.graphics();
      g.fillStyle(0x3a3470, 1).fillRoundedRect(x - 230, h / 2 - 320, 460, 610, 32);
      g.fillStyle(0x4b4488, 1).fillRoundedRect(x - 210, h / 2 - 300, 420, 300, 24);
      card.draw(x, h / 2 - 150);
      label(this, x, h / 2 + 46, card.head, 38, '#ffc13d');
      label(this, x, h / 2 + 84, card.text, 32, '#fff6e0', 415).setOrigin(0.5, 0);
    });
    all.forEach((_, i) => this.add.circle(w / 2 + (i - (all.length - 1) / 2) * 42, h / 2 + 390, i === this.page ? 13 : 8, i === this.page ? C.amber : 0x6a63a0));
    const last = this.page === all.length - 1;
    if (this.page) new Button(this, w / 2 - 560, h / 2 + 385, { w: 300, h: 100, text: 'BACK', color: C.edge }, () => this.turn(-1));
    else new Button(this, w / 2 - 560, h / 2 + 385, { w: 300, h: 100, text: 'SKIP', color: C.edge }, () => this.close());
    new Button(this, w / 2 + 560, h / 2 + 385, { w: 300, h: 100, text: last ? 'GOT IT' : 'NEXT', color: last ? C.coral : C.teal }, () => (last ? this.close() : this.turn(1)));
    this.items = this.children.list.filter((o) => !before.has(o));
  }
  private turn(by: number) {
    this.page += by;
    // After the tap has been handled: this removes the button that was tapped.
    this.time.delayedCall(0, () => this.show());
  }
  private close() {
    sfx.click();
    this.scene.stop();
    this.scene.resume(this.from);
    this.done?.();
  }
  update(_t: number, ms: number) {
    for (const { c, pose } of this.cast) c.animate(pose, Math.min(ms, 50) / 1000);
  }
}

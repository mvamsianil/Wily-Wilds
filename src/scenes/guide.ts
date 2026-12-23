import Phaser from 'phaser';
import { propTexture } from '../art/textures';
import { sfx } from '../game/audio';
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
          { head: 'Catch it', text: 'Each hit fills the purple sleep bar. It wakes up slowly, so hit it again soon.', draw: (x, y) => {
            this.critter('fox', 'sleep', x, y + 90, 0.42);
            this.pic('bubble', x, y, 0.68);
          } },
        ],
      },
      {
        name: 'WHAT IT NEEDS',
        cards: [
          { head: 'Energy', text: 'Running tires it. When it is worn out, it stops in the open to catch its breath.', draw: (x, y) => void this.pic('i-energy', x, y, 2) },
          { head: 'Water', text: 'It gets thirsty and must go to the water. A thirsty creature stays tired.', draw: (x, y) => void this.pic('i-water', x, y, 2) },
          { head: 'Food', text: 'It gets hungry and comes out to eat. Watch the three small bars at the top left.', draw: (x, y) => void this.pic('i-food', x, y, 2) },
        ],
      },
      {
        name: 'WHEN TO FIRE',
        cards: [
          { head: 'Best: resting or eating', text: 'Darts count for much more now. Hits on the head count extra too.', draw: (x, y) => {
            this.critter('mango', 'pant', x - 20, y + 118);
            this.pic('i-rest', x + 120, y - 90, 0.8);
          } },
          { head: 'Never: drinking', text: 'It is safe at the water, and darts bounce off. Fire when it walks away.', draw: (x, y) => {
            this.critter('raccoon', 'dip', x, y + 90, 0.42);
            this.pic('bubble', x, y, 0.74).setTint(0x8fe9ff);
          } },
          { head: 'Never: peeking', text: 'It sees your dart, ducks, and the dart is wasted. Wait until it leaves its cover.', draw: (x, y) => {
            this.critter('cat', 'stand', x, y + 78, 0.5);
            this.pic('bush', x, y + 62, 0.72);
          } },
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
        name: 'STARS AND TROPHIES',
        cards: [
          { head: 'Three stars', text: 'One for the catch, one for having half your darts left, one for half the time.', draw: (x, y) => {
            for (const i of [-1, 0, 1]) this.pic('star', x + i * 112, y - (i ? 0 : 26), 0.98);
          } },
          { head: 'Trophies', text: 'Every new creature goes to your trophy room. Tap it there to read its secret.', draw: (x, y) => {
            this.pic('pedestal', x, y + 92, 0.95);
            this.critter('jaguar', 'cheer', x, y + 68, 0.42);
          } },
          { head: 'Points', text: 'Hit it several times in a row for a bonus. Points raise your hunter rank.', draw: (x, y) => void this.pic('i-trophy', x, y, 2.1) },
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
    all.forEach((_, i) => this.add.circle(w / 2 + (i - 2) * 42, h / 2 + 390, i === this.page ? 13 : 8, i === this.page ? C.amber : 0x6a63a0));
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

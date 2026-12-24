import Phaser from 'phaser';
import { MOODS, PART, type Mood } from '../art/critter';
import { critterTextures } from '../art/textures';
import type { Tease } from '../game/brain';

export type Pose = 'stand' | 'crouch' | 'walk' | 'run' | 'dip' | 'pant' | 'sleep' | 'cheer' | Tease;
type Img = Phaser.GameObjects.Image;

/** Puppet built from painted parts. Local units are double size, see S. */
export const S = 0.5;
const HEAD_R = 128;
const BODY_R = 112;

export class Critter extends Phaser.GameObjects.Container {
  private tail: Img;
  private legB: Img;
  private legF: Img;
  private armB: Img;
  private armF: Img;
  private bodyImg: Img;
  private heads: Record<Mood, Img>;
  private head: Phaser.GameObjects.Container;
  private bag: Img[] = [];
  private t = Math.random() * 10;
  private k = { crouch: 0, dip: 0, lean: 0 };
  mood: Mood = 'calm';

  constructor(scene: Phaser.Scene, x: number, y: number, readonly id: string) {
    super(scene, x, y);
    critterTextures(scene, id);
    const part = (p: keyof typeof PART, suffix = '') =>
      scene.add.image(0, 0, `${id}-${p}${suffix}`).setOrigin(PART[p].ox / PART[p].w, PART[p].oy / PART[p].h);
    this.tail = part('tail');
    this.legB = part('leg', 'B');
    this.armB = part('arm', 'B');
    this.bodyImg = part('body');
    this.legF = part('leg', 'F');
    this.armF = part('arm', 'F');
    this.heads = Object.fromEntries(MOODS.map((m) => [m, part('head', `-${m}`)])) as Record<Mood, Img>;
    this.head = scene.add.container(0, 0, Object.values(this.heads));
    this.add([this.tail, this.legB, this.armB, this.legF, this.bodyImg, this.head, this.armF]);
    scene.add.existing(this);
    this.animate('stand', 0);
  }

  get parts() {
    return [this.tail, this.legB, this.armB, this.legF, this.bodyImg, this.armF, ...Object.values(this.heads)];
  }

  animate(pose: Pose, dt: number, pace = 1) {
    this.t += dt * pace;
    const t = this.t;
    const ease = 1 - Math.exp(-dt * 14);
    const to = (key: 'crouch' | 'dip' | 'lean', v: number) => (this.k[key] += (v - this.k[key]) * (dt ? ease : 1));
    to('crouch', pose === 'crouch' ? 1 : pose === 'sleep' ? 0.75 : pose === 'pant' ? 0.35 : 0);
    to('dip', pose === 'dip' ? 1 : 0);
    to('lean', pose === 'run' ? 1 : pose === 'walk' ? 0.25 : 0);
    const { crouch, dip, lean } = this.k;

    const moving = pose === 'run' || pose === 'walk';
    const step = t * (pose === 'run' ? 19 : 10);
    const swing = pose === 'run' ? 1 : pose === 'walk' ? 0.55 : 0;
    const breath = Math.sin(t * (pose === 'pant' ? 13 : 3)) * (pose === 'pant' ? 5 : 2.5);
    const bounce = moving ? -Math.abs(Math.sin(step)) * (pose === 'run' ? 26 : 9) : pose === 'cheer' ? -Math.abs(Math.sin(t * 6)) * 46 : pose === 'laugh' ? -Math.abs(Math.sin(t * 13)) * 16 : 0;

    const by = -124 + crouch * 34 + bounce;
    this.bodyImg.setPosition(0, by).setRotation(lean * 0.14 + dip * 0.2).setScale(1 + breath * 0.004, 1 - breath * 0.004 - crouch * 0.08);
    // Feet stay on the ground when it ducks, so they never stick out below its cover.
    const ly = -84 + bounce * 0.8;
    this.legB.setPosition(-46, ly).setRotation(Math.sin(step) * swing);
    this.legF.setPosition(38, ly).setRotation(Math.sin(step + Math.PI) * swing);
    const wave = pose === 'cheer' ? -2.5 + Math.sin(t * 12) * 0.25 : 0;
    this.armB.setPosition(20, by - 30).setRotation(wave || Math.sin(step + Math.PI) * swing * 1.1 - dip * 0.8);
    // Waving happens beside the face, not in front of it.
    const hello = pose === 'wave' ? -2.25 + Math.sin(t * 13) * 0.4 : 0;
    this.armF.setPosition(hello ? 118 : 58, by - (hello ? 62 : 26)).setScale(hello ? 1.25 : 1).setRotation(wave || hello || Math.sin(step) * swing * 1.1 - dip * 0.9 - (pose === 'stand' ? 0.12 : 0));
    this.tail.setPosition(-66, by + 38).setRotation(Math.sin(t * (moving ? 12 : 2.6)) * 0.12 - lean * 0.35).setScale(1 - crouch * 0.3);
    this.head
      .setPosition(34 + lean * 34 + dip * 62, by - 126 + crouch * 30 + breath * 0.8 + dip * (92 + Math.sin(t * 9) * 12))
      .setRotation(Math.sin(t * 1.7) * 0.03 + lean * 0.05 + dip * 0.42 + (pose === 'sleep' ? 0.22 : pose === 'laugh' ? -0.14 : pose === 'tongue' ? Math.sin(t * 11) * 0.12 : 0));
    this.bag.forEach((b, i) => b.setPosition(-104 + i * 12, by - 50 - i * 78).setRotation(Math.sin(t * (moving ? 12 : 2) + i) * 0.08 - 0.1));
    const face: Mood = pose === 'sleep' ? 'sleep' : pose === 'tongue' ? 'tongue' : pose === 'laugh' || pose === 'wave' ? 'laugh' : this.mood;
    for (const m of MOODS) this.heads[m].setVisible(m === face);
    return this;
  }

  /** Puts a treasure on its back, on top of what is there. */
  carry(key: string) {
    const img = this.scene.add.image(0, 0, key).setOrigin(0.5, 0.9).setScale(1.6);
    this.bag.push(img);
    this.addAt(img, 0);
  }

  /** Was the creature touched at this world position? `reach` above 1 makes it easier to hit. */
  hitTest(x: number, y: number, reach = 1): 'head' | 'body' | null {
    const lx = (x - this.x) / this.scaleX;
    const ly = (y - this.y) / this.scaleY;
    if (Math.hypot(lx - this.head.x, ly - this.head.y + 12) < HEAD_R * reach) return 'head';
    if (Math.hypot(lx - this.bodyImg.x, ly - this.bodyImg.y) < BODY_R * reach || (Math.abs(lx) < 70 * reach && ly > this.bodyImg.y && ly < 12)) return 'body';
    return null;
  }

  private icy = false;
  /** Light blue while it is frozen. */
  frost(on: boolean) {
    if (on === this.icy) return;
    this.icy = on;
    for (const p of this.parts) on ? p.setTint(0x9fdcff) : p.clearTint();
  }
  silhouette(color: number) {
    for (const p of this.parts) p.setTint(color).setTintMode(Phaser.TintModes.FILL);
    return this;
  }
  /** Only the head, for the portrait. */
  headOnly() {
    for (const p of [this.tail, this.legB, this.armB, this.legF, this.bodyImg, this.armF]) p.setVisible(false);
    return this;
  }
}

import Phaser from 'phaser';
import { applyMute, sfx, unlock } from '../game/audio';
import { buzz } from '../game/native';
import type { Mode } from '../game/modes';
import { persist, save } from '../game/store';

export const C = { ink: 0x1d1a38, panel: 0x2a2552, edge: 0x4b4488, cream: 0xfff6e0, amber: 0xffc13d, coral: 0xff6b5e, teal: 0x36c5b0, violet: 0x7a5cff, blue: 0x3fb4f0 };
export const MODE_COLOR: Record<Mode, number> = { easy: C.teal, medium: C.blue, difficult: C.violet, hard: C.coral };
export const css = (n: number) => '#' + n.toString(16).padStart(6, '0');

export function title(s: Phaser.Scene, x: number, y: number, text: string, size: number, color = '#fff6e0') {
  return s.add.text(x, y, text, { fontFamily: '"Lilita One"', fontSize: `${size}px`, color, stroke: '#1d1a38', strokeThickness: Math.max(4, size * 0.13), padding: { x: 6, y: 6 } }).setOrigin(0.5);
}
export function label(s: Phaser.Scene, x: number, y: number, text: string, size: number, color = '#fff6e0', width = 0) {
  return s.add
    .text(x, y, text, { fontFamily: 'Nunito', fontStyle: '800', fontSize: `${size}px`, color, align: 'center', lineSpacing: 4, ...(width ? { wordWrap: { width } } : {}) })
    .setOrigin(0.5);
}
export function panel(s: Phaser.Scene, x: number, y: number, w: number, h: number, fill = C.panel, a = 0.97) {
  const g = s.add.graphics({ x, y });
  g.fillStyle(0x0e0b22, 0.4).fillRoundedRect(-w / 2, -h / 2 + 12, w, h, 38);
  g.fillStyle(fill, a).fillRoundedRect(-w / 2, -h / 2, w, h, 38);
  g.lineStyle(5, C.edge, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 38);
  return g;
}

export interface ButtonOpts {
  w: number;
  h?: number;
  color?: number;
  text?: string;
  icon?: string;
  size?: number;
}
export class Button extends Phaser.GameObjects.Container {
  private face: Phaser.GameObjects.Graphics;
  readonly caption?: Phaser.GameObjects.Text;
  readonly icon?: Phaser.GameObjects.Image;
  constructor(s: Phaser.Scene, x: number, y: number, private o: ButtonOpts, onTap: () => void) {
    super(s, x, y);
    const h = o.h ?? 108;
    this.face = s.add.graphics();
    this.add(this.face);
    this.paint(o.color ?? C.amber);
    if (o.icon) {
      this.icon = s.add.image(o.text ? -o.w / 2 + h * 0.52 : 0, -4, o.icon);
      this.icon.setScale((h * 0.56) / this.icon.height);
      this.add(this.icon);
    }
    if (o.text) {
      this.caption = title(s, o.icon ? h * 0.24 : 0, -4, o.text, o.size ?? h * 0.42, '#ffffff');
      this.add(this.caption);
    }
    this.setSize(o.w, h + 12);
    this.setInteractive({ useHandCursor: true });
    this.on('pointerdown', () => {
      unlock();
      this.setScale(0.94);
    });
    this.on('pointerout', () => this.setScale(1));
    this.on('pointerup', () => {
      this.setScale(1);
      sfx.click();
      onTap();
    });
    s.add.existing(this);
  }
  paint(color: number) {
    const { w } = this.o;
    const h = this.o.h ?? 108;
    const r = Math.min(34, h / 2);
    const c = Phaser.Display.Color.IntegerToColor(color);
    this.face.clear();
    this.face.fillStyle(0x0e0b22, 0.35).fillRoundedRect(-w / 2, -h / 2 + 16, w, h, r);
    this.face.fillStyle(c.clone().darken(32).color, 1).fillRoundedRect(-w / 2, -h / 2 + 9, w, h, r);
    this.face.fillStyle(color, 1).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    this.face.fillStyle(0xffffff, 0.22).fillRoundedRect(-w / 2 + 10, -h / 2 + 7, w - 20, h * 0.34, r * 0.6);
    return this;
  }
}

/** Width of a camera notch on each side, in game units. Buttons and panels stay clear of it. */
export function safe(s: Phaser.Scene) {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)';
  document.body.append(probe);
  const css = getComputedStyle(probe);
  const k = s.scale.height / s.scale.displaySize.height;
  const side = (innerWidth - s.scale.displaySize.width) / 2;
  const fit = (v: string) => Math.max(0, parseFloat(v) - side) * k;
  const r = { left: fit(css.paddingLeft), right: fit(css.paddingRight) };
  probe.remove();
  return r;
}

/** Android back button and Escape go to the scene on top. */
export function onBack(s: Phaser.Scene, fn: () => void) {
  // Only the scene in use reacts, not one waiting behind the guide.
  const on = () => s.scene.isActive() && fn();
  s.game.events.on('back', on);
  s.events.once('shutdown', () => s.game.events.off('back', on));
}
/** Menus are simply rebuilt when a foldable or a window changes shape. */
export function rebuildOnResize(s: Phaser.Scene, data?: () => object) {
  const go = () => s.scene.restart(data?.());
  const fn = () => (s.scene.isPaused() ? s.events.once('resume', go) : go());
  s.game.events.on('relayout', fn);
  s.events.once('shutdown', () => s.game.events.off('relayout', fn));
}
export function fadeTo(s: Phaser.Scene, key: string, data?: object) {
  if (s.data.get('leaving')) return;
  s.data.set('leaving', true);
  s.cameras.main.fadeOut(180, 20, 18, 43);
  s.cameras.main.once('camerafadeoutcomplete', () => {
    s.data.set('leaving', false);
    s.scene.start(key, data);
  });
}
/** Opens How to play on top of a scene, which waits until it is closed. */
export function openGuide(s: Phaser.Scene, done?: () => void) {
  if (s.scene.isActive('Guide')) return;
  s.scene.pause();
  s.scene.launch('Guide', { from: s.scene.key, done });
  s.scene.bringToTop('Guide');
}
export function flipSound() {
  save.muted = !save.muted;
  applyMute();
  persist();
}
export function flipVibration() {
  save.vibrate = !save.vibrate;
  buzz('medium');
  persist();
}
/** The sound and vibration switches in the pause menu. The settings have the same as buttons. */
export function switches(s: Phaser.Scene, sound: [number, number], vibration: [number, number]) {
  const make = ([x, y]: [number, number], icon: () => string, flip: () => void) => {
    const b: Button = new Button(s, x, y, { w: 108, h: 100, icon: icon(), color: C.edge }, () => {
      flip();
      b.icon!.setTexture(icon());
    });
    return b;
  };
  return [
    make(sound, () => (save.muted ? 'i-mute' : 'i-sound'), flipSound),
    make(vibration, () => (save.vibrate ? 'i-vibrate' : 'i-still'), flipVibration),
  ];
}

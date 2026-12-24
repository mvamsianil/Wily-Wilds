import type { Scene, Textures } from 'phaser';
import { BLASTERS } from '../game/blasters';
import { SPECIES, type ThemeId } from '../game/data';
import { COVERS, MOVERS, OPEN } from '../game/layout';
import { HORIZON, seeded, VIEW_H, WORLD_W } from '../game/world';
import { BACKDROPS, FAR, MID } from './backdrops';
import { MOODS, PART, paintArm, paintBody, paintHead, paintLeg, paintTail } from './critter';
import { ball, blob, box, darker, ell, fs, glow, leaf, lighter, line, poly, TAU, vgrad, type Ctx } from './paint';
import { paintBlaster } from './blaster';
import { PROPS } from './props';
import { treasureTextures } from './treasure';

export function make(scene: Scene, key: string, w: number, h: number, paint: (c: Ctx) => void) {
  if (scene.textures.exists(key)) return;
  const t = scene.textures.createCanvas(key, Math.ceil(w), Math.ceil(h)) as Textures.CanvasTexture;
  paint(t.context);
  t.refresh();
}

export function critterTextures(scene: Scene, id: string) {
  const s = SPECIES.find((x) => x.id === id)!;
  const p = (part: keyof typeof PART, suffix: string, paint: (c: Ctx) => void) => make(scene, `${id}-${part}${suffix}`, PART[part].w, PART[part].h, paint);
  p('body', '', (c) => paintBody(c, s));
  p('tail', '', (c) => paintTail(c, s));
  for (const back of [true, false]) {
    p('leg', back ? 'B' : 'F', (c) => paintLeg(c, s, back));
    p('arm', back ? 'B' : 'F', (c) => paintArm(c, s, back));
  }
  for (const m of MOODS) p('head', `-${m}`, (c) => paintHead(c, s, m));
}

/** Creatures in the menu and the guide are always ready. The others are painted when they are needed. */
export const CAST = ['mango', 'fox', 'raccoon', 'hamster', 'jaguar', 'hare', 'cat'];
/** Frees every creature except the ones listed. */
export function dropCritters(scene: Scene, keep: string[]) {
  for (const { id } of SPECIES)
    if (!keep.includes(id) && scene.textures.exists(`${id}-body`))
      for (const k of ['body', 'tail', 'legB', 'legF', 'armB', 'armF', ...MOODS.map((m) => `head-${m}`)]) scene.textures.remove(`${id}-${k}`);
}

/** Room above and below a prop for leaves and shine that go past its edge. */
export const PAD = 24;
export function propTexture(scene: Scene, key: string, w: number, h: number) {
  make(scene, key, w + PAD * 2, h + PAD * 2, (c) => {
    c.translate(PAD, PAD);
    PROPS[key](c, w, h, seeded(key.length * 99 + key.charCodeAt(0)));
  });
}

/** Only one place is kept in memory: its backdrop and its props. */
export function themeTextures(scene: Scene, id: ThemeId) {
  const b = BACKDROPS[id];
  const drop = (key: string) => scene.textures.exists(key) && scene.textures.remove(key);
  for (const other of Object.keys(BACKDROPS)) {
    if (other === id) continue;
    for (const l of ['far', 'mid', 'ground', 'front']) drop(`${other}-${l}`);
    for (const d of [...COVERS[other], OPEN[other].water, OPEN[other].food, MOVERS[other]]) if (d && d.key !== 'bush') drop(d.key); // the guide shows the bush in every place
  }
  make(scene, `${id}-far`, FAR.w, 760, b.far);
  make(scene, `${id}-mid`, MID.w, 760, b.mid);
  make(scene, `${id}-ground`, WORLD_W, VIEW_H - HORIZON, b.ground);
  make(scene, `${id}-front`, 2600, 260, (c) => b.front(c, 2600, 260));
  for (const d of [...COVERS[id], OPEN[id].water, OPEN[id].food]) propTexture(scene, d.key, d.w, d.h);
  const m = MOVERS[id];
  if (m) propTexture(scene, m.key, m.w, m.h);
}

/** Small picture of a place for the level map. */
export function thumbnail(scene: Scene, id: ThemeId, w: number, h: number) {
  make(scene, `${id}-thumb`, w, h, (c) => {
    c.beginPath();
    c.roundRect(0, 0, w, h, 34);
    c.clip();
    const k = h / VIEW_H;
    c.scale(k, k);
    const b = BACKDROPS[id];
    c.save();
    c.translate(-560, 0);
    b.far(c);
    c.restore();
    b.mid(c);
    c.save();
    c.translate(0, HORIZON);
    b.ground(c);
    c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = vgrad(c, 0, h, 'rgba(20,18,43,.1)', 'rgba(20,18,43,.3)', 'rgba(20,18,43,.82)');
    c.fillRect(0, 0, w, h);
  });
}

const icon = (scene: Scene, key: string, paint: (c: Ctx) => void) => make(scene, `i-${key}`, 96, 96, paint);

export function uiTextures(scene: Scene) {
  make(scene, 'dot', 32, 32, (c) => glow(c, 16, 16, 16, '#ffffff'));
  make(scene, 'leafbit', 30, 16, (c) => leaf(c, 0, 8, 30, 9, 0, '#ffffff'));
  make(scene, 'chip', 14, 20, (c) => box(c, 0, 0, 14, 20, 3, '#ffffff'));
  make(scene, 'shadow', 200, 60, (c) => {
    c.scale(1, 0.3);
    glow(c, 100, 100, 100, '#0b1026', 0.55);
  });
  make(scene, 'vignette', 512, 256, (c) => {
    c.scale(1, 0.5);
    const g = c.createRadialGradient(256, 256, 170, 256, 256, 370);
    g.addColorStop(0, 'rgba(14,10,38,0)');
    g.addColorStop(1, 'rgba(14,10,38,.55)');
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 512);
  });
  make(scene, 'ray', 300, 1000, (c) => {
    c.fillStyle = vgrad(c, 0, 1000, 'rgba(255,255,255,.55)', 'rgba(255,255,255,0)');
    c.filter = 'blur(16px)';
    c.beginPath();
    c.moveTo(120, 0);
    c.lineTo(180, 0);
    c.lineTo(270, 1000);
    c.lineTo(30, 1000);
    c.fill();
  });
  make(scene, 'dart', 90, 26, (c) => {
    poly(c, [[0, 2], [26, 9], [26, 17], [0, 24], [9, 13]], '#ff5d73');
    box(c, 22, 7, 40, 12, 6, vgrad(c, 7, 19, '#ffffff', '#8fe9ff', '#4aa9dc'));
    line(c, [[62, 13], [86, 13]], '#dfe8f5', 4);
  });
  make(scene, 'pebble', 40, 34, (c) => blob(c, [[3, 20], [8, 4], [28, 2], [38, 16], [30, 32], [10, 32]], ball(c, 20, 17, 20, '#a8b0ba')));
  make(scene, 'lure', 110, 90, (c) => {
    ell(c, 55, 74, 50, 13, '#ffffff', '#7a8bb5', 4);
    poly(c, [[24, 68], [55, 14], [90, 68]], ball(c, 55, 46, 44, '#ffb743'), '#a8611a', 5);
    blob(c, [[36, 48], [55, 8], [76, 46], [66, 56], [56, 46], [46, 58]], '#fff4e2');
    ell(c, 55, 14, 11, 11, '#f0483e', '#8f1f24', 4);
  });
  treasureTextures(scene);
  make(scene, 'bubble', 360, 360, (c) => {
    const g = c.createRadialGradient(140, 120, 20, 180, 180, 176);
    g.addColorStop(0, 'rgba(255,255,255,.22)');
    g.addColorStop(0.72, 'rgba(150,235,255,.16)');
    g.addColorStop(1, 'rgba(120,210,255,.62)');
    ell(c, 180, 180, 174, 174, g, 'rgba(255,255,255,.85)', 6);
    ell(c, 112, 96, 46, 22, 'rgba(255,255,255,.75)', undefined, 0, -0.7);
    ell(c, 262, 270, 26, 12, 'rgba(255,255,255,.4)', undefined, 0, -0.7);
  });
  make(scene, 'thought', 130, 130, (c) => {
    ell(c, 65, 54, 52, 50, '#ffffff', '#2b2550', 5);
    ell(c, 34, 110, 11, 10, '#ffffff', '#2b2550', 5);
  });
  make(scene, 'reticle', 160, 160, (c) => {
    ell(c, 80, 80, 54, 54, null, 'rgba(20,14,43,.5)', 13);
    ell(c, 80, 80, 54, 54, null, '#ffffff', 6);
    for (let i = 0; i < 4; i++) {
      const [x, y] = [Math.cos((i * TAU) / 4), Math.sin((i * TAU) / 4)];
      line(c, [[80 + x * 36, 80 + y * 36], [80 + x * 72, 80 + y * 72]], '#ffffff', 7);
    }
    ell(c, 80, 80, 6, 6, '#ff5d73');
  });
  for (const { id } of BLASTERS) make(scene, `blaster-${id}`, 150, 330, (c) => paintBlaster(c, id));
  make(scene, 'star', 120, 120, (c) => star(c, 60, 62, 54, '#ffc83d', '#8a4f10'));
  make(scene, 'star0', 120, 120, (c) => star(c, 60, 62, 54, '#4a4478', '#2b2550'));
  make(scene, 'medallion', 130, 130, (c) => {
    ell(c, 65, 69, 58, 58, '#8a4f10');
    ell(c, 65, 62, 58, 58, ball(c, 65, 62, 64, '#ffc13d'), '#fff0c0', 5);
  });
  make(scene, 'medallion1', 130, 130, (c) => {
    ell(c, 65, 69, 58, 58, '#14614f');
    ell(c, 65, 62, 58, 58, ball(c, 65, 62, 64, '#36c5b0'), '#c9fff2', 5);
  });
  make(scene, 'medallion0', 130, 130, (c) => {
    ell(c, 65, 69, 58, 58, '#1b1836');
    ell(c, 65, 62, 58, 58, '#4a4478', '#6a63a0', 5);
  });
  make(scene, 'pedestal', 240, 90, (c) => {
    poly(c, [[34, 14], [206, 14], [230, 88], [10, 88]], vgrad(c, 0, 90, '#ffd98a', '#d98b32', '#7d431b'));
    ell(c, 120, 16, 96, 15, '#fff0c0', '#c9862f', 4);
  });
  icon(scene, 'water', (c) => {
    blob(c, [[48, -8], [80, 48], [72, 86], [48, 94], [24, 86], [16, 48]], ball(c, 48, 58, 40, '#3fb4f0'));
    ell(c, 36, 62, 6, 13, 'rgba(255,255,255,.75)', undefined, 0, 0.3);
  });
  icon(scene, 'food', (c) => {
    blob(c, [[48, 28], [74, 18], [92, 46], [78, 84], [48, 88], [18, 84], [4, 46], [22, 18]], ball(c, 48, 54, 42, '#ff5a52'));
    line(c, [[48, 30], [54, 12]], '#6b3d20', 7);
    leaf(c, 54, 18, 32, 12, -0.4, '#54b84a');
  });
  icon(scene, 'rest', (c) => {
    for (const [x, y, s] of [[10, 86, 1], [44, 56, 0.76], [68, 30, 0.54]]) {
      line(c, [[x, y - 34 * s], [x + 32 * s, y - 34 * s], [x, y], [x + 32 * s, y]], '#7a5cff', 10 * s);
    }
  });
  icon(scene, 'energy', (c) => poly(c, [[56, 4], [18, 54], [44, 54], [36, 92], [78, 38], [52, 38]], '#ffc83d', '#a8611a', 5));
  icon(scene, 'ice', (c) => {
    for (let i = 0; i < 6; i++) {
      const at = (r: number, turn = 0) => [48 + Math.cos((i * TAU) / 6 + turn) * r, 48 + Math.sin((i * TAU) / 6 + turn) * r];
      for (const [col, w] of [['#2f7fb8', 15], ['#c9f4ff', 8]] as const) {
        line(c, [[48, 48], at(38)], col, w);
        line(c, [at(36, -0.32), at(22), at(36, 0.32)], col, w * 0.8);
      }
    }
  });
  icon(scene, 'moon', (c) => {
    c.beginPath();
    c.arc(46, 48, 38, 0.35 * Math.PI, 1.62 * Math.PI);
    c.arc(66, 38, 30, 1.45 * Math.PI, 0.62 * Math.PI, true);
    c.closePath();
    fs(c, '#d8ccff', '#6a4fd0', 5);
  });
  icon(scene, 'clock', (c) => {
    ell(c, 48, 50, 38, 38, '#fff6e0', '#ff7a5c', 10);
    line(c, [[48, 50], [48, 28]], '#3a2f5c', 8);
    line(c, [[48, 50], [64, 58]], '#3a2f5c', 8);
  });
  icon(scene, 'pause', (c) => [26, 56].forEach((x) => box(c, x, 20, 16, 56, 6, '#fff6e0')));
  icon(scene, 'gear', (c) => {
    for (let i = 0; i < 8; i++) {
      const [x, y] = [Math.cos((i * TAU) / 8), Math.sin((i * TAU) / 8)];
      line(c, [[48 + x * 22, 48 + y * 22], [48 + x * 37, 48 + y * 37]], '#fff6e0', 15);
    }
    ell(c, 48, 48, 28, 28, '#fff6e0');
    ell(c, 48, 48, 12, 12, '#4b4488');
  });
  icon(scene, 'close', (c) => [[[26, 26], [70, 70]], [[70, 26], [26, 70]]].forEach((p) => line(c, p, '#fff6e0', 14)));
  icon(scene, 'back', (c) => line(c, [[58, 22], [32, 48], [58, 74]], '#fff6e0', 14));
  icon(scene, 'sound', (c) => {
    poly(c, [[14, 36], [32, 36], [54, 16], [54, 80], [32, 60], [14, 60]], '#fff6e0');
    for (const r of [16, 30]) {
      c.beginPath();
      c.arc(56, 48, r, -0.9, 0.9);
      fs(c, null, '#fff6e0', 7);
    }
  });
  icon(scene, 'mute', (c) => {
    poly(c, [[14, 36], [32, 36], [54, 16], [54, 80], [32, 60], [14, 60]], '#fff6e0');
    line(c, [[66, 38], [86, 58]], '#ff7a6b', 8);
    line(c, [[86, 38], [66, 58]], '#ff7a6b', 8);
  });
  for (const on of [true, false])
    icon(scene, on ? 'vibrate' : 'still', (c) => {
      box(c, 32, 14, 32, 68, 8, '#fff6e0');
      box(c, 38, 23, 20, 42, 3, '#4b4488');
      ell(c, 48, 74, 4, 4, '#4b4488');
      if (on) for (const s of [-1, 1]) for (const [d, h] of [[25, 17], [36, 9]]) line(c, [[48 + s * d, 48 - h], [48 + s * d, 48 + h]], '#fff6e0', 6);
      else line(c, [[16, 80], [80, 16]], '#ff7a6b', 9);
    });
  icon(scene, 'lock', (c) => {
    c.beginPath();
    c.arc(48, 40, 18, Math.PI, 0);
    fs(c, null, '#a8a0d8', 9);
    box(c, 22, 40, 52, 40, 9, '#a8a0d8');
    ell(c, 48, 58, 6, 8, '#4a4478');
  });
  icon(scene, 'trophy', (c) => {
    ell(c, 20, 32, 14, 15, null, '#d98b32', 7);
    ell(c, 76, 32, 14, 15, null, '#d98b32', 7);
    blob(c, [[20, 6], [76, 6], [76, 44], [54, 62], [42, 62], [20, 44]], ball(c, 48, 30, 38, '#ffc83d'));
    box(c, 42, 58, 12, 16, 0, '#d98b32');
    box(c, 26, 74, 44, 14, 5, '#d98b32');
  });
}
export function star(c: Ctx, x: number, y: number, r: number, col: string, edge: string) {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const k = i % 2 ? r * 0.52 : r;
    return [x + Math.cos(a) * k, y + Math.sin(a) * k];
  });
  poly(c, p, vgrad(c, y - r, y + r, lighter(col, 0.35), col, darker(col, 0.12)), edge, 8);
}

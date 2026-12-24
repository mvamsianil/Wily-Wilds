import type { Species } from '../game/data';
import { alpha, ball, blob, box, curve, darker, ell, leaf, lighter, line, mix, poly, TAU, vgrad, hgrad, type Ctx } from './paint';

/** Creatures are drawn as separate parts, so they can run, crouch and breathe. All sizes are at double resolution. */
export type Mood = 'calm' | 'alert' | 'tired' | 'sleep' | 'laugh' | 'tongue';
export const MOODS: Mood[] = ['calm', 'alert', 'tired', 'sleep', 'laugh', 'tongue'];
export const PART = {
  head: { w: 360, h: 380, ox: 180, oy: 240 },
  body: { w: 260, h: 220, ox: 130, oy: 110 },
  tail: { w: 260, h: 280, ox: 220, oy: 220 },
  leg: { w: 90, h: 100, ox: 40, oy: 16 },
  arm: { w: 80, h: 110, ox: 34, oy: 16 },
} as const;

const ink = (s: Species) => darker(s.dark, 0.55);
const LW = 7;

export function paintBody(c: Ctx, s: Species) {
  const { ox: x, oy: y } = PART.body;
  if (s.mark === 'spikes') spikes(c, s, x - 26, y - 6, 104, 92, Math.PI * 0.72, Math.PI * 1.75);
  ell(c, x, y, 102, 84, ball(c, x, y, 104, s.fur), ink(s), LW);
  c.save();
  c.beginPath();
  c.ellipse(x, y, 98, 80, 0, 0, TAU);
  c.clip();
  ell(c, x + 46, y + 34, 72, 74, s.light);
  if (s.mark === 'stripes') for (const i of [0, 1, 2]) curve(c, x - 78 + i * 36, y - 90, x - 58 + i * 36, y - 40, x - 82 + i * 34, y - 4, s.dark, 13);
  if (s.mark === 'spots') spots(c, s, [[-66, -28, 15], [-26, -52, 16], [-40, 4, 14], [-74, 22, 12], [16, -58, 12], [-14, -18, 11]], x, y);
  ell(c, x - 10, y + 92, 110, 36, alpha('#0b1026', 0.2));
  c.restore();
  if (s.hat === 'scarf') {
    blob(c, [[x - 6, y - 78], [x + 92, y - 66], [x + 96, y - 34], [x + 40, y - 34], [x - 16, y - 50]], s.accent, darker(s.accent, 0.45), 6);
    blob(c, [[x - 2, y - 62], [x - 74, y - 52], [x - 98, y - 14], [x - 70, y - 22], [x - 40, y - 30], [x + 4, y - 36]], darker(s.accent, 0.12), darker(s.accent, 0.45), 6);
  }
}
function spots(c: Ctx, s: Species, list: number[][], x: number, y: number) {
  for (const [dx, dy, r] of list) {
    ell(c, x + dx, y + dy, r, r * 0.85, s.dark);
    ell(c, x + dx + 2, y + dy + 1, r * 0.45, r * 0.4, mix(s.fur, s.dark, 0.35));
  }
}
function spikes(c: Ctx, s: Species, x: number, y: number, rx: number, ry: number, a0: number, a1: number) {
  for (let ring = 0; ring < 2; ring++)
    for (let i = 0; i <= 15; i++) {
      const a = a0 + ((a1 - a0) * (i + ring * 0.5)) / 15;
      const k = 1 - ring * 0.16;
      const [px, py] = [Math.cos(a), Math.sin(a)];
      const [bx, by] = [x + px * rx * 0.72 * k, y + py * ry * 0.72 * k];
      poly(c, [[bx - py * 13, by + px * 13], [x + px * rx * 1.18 * k, y + py * ry * 1.18 * k], [bx + py * 13, by - px * 13]], ring ? lighter(s.dark, 0.14) : s.dark, ink(s), 4);
    }
}

export function paintLeg(c: Ctx, s: Species, back: boolean) {
  const col = back ? darker(s.fur, 0.22) : s.fur;
  box(c, 18, 6, 44, 70, 22, col, ink(s), LW);
  ell(c, 48, 78, 32, 17, back ? darker(s.dark, 0.1) : s.dark, ink(s), LW);
}
export function paintArm(c: Ctx, s: Species, back: boolean) {
  box(c, 16, 6, 36, 78, 18, back ? darker(s.fur, 0.22) : s.fur, ink(s), LW);
  ell(c, 34, 84, 21, 19, s.dark, ink(s), LW);
}

export function paintTail(c: Ctx, s: Species) {
  const { ox: x, oy: y } = PART.tail;
  const o = ink(s);
  const path = (w: number, col: string, p: number[]) => {
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.stroke();
  };
  if (s.tail === 'none') return;
  if (s.tail === 'stub') return ell(c, x - 6, y - 8, 30, 27, s.light, o, LW);
  if (s.tail === 'thin' || s.tail === 'curl') {
    const p = s.tail === 'thin' ? [60, 250, 50, 150, 80, 70] : [30, 260, 0, 60, 90, 60];
    path(30, o, p);
    if (s.tail === 'curl') curve(c, 90, 60, 150, 66, 128, 118, o, 28);
    path(17, s.tail === 'thin' ? mix(s.fur, s.dark, 0.3) : s.fur, p);
    if (s.tail === 'curl') curve(c, 90, 60, 150, 66, 128, 118, s.fur, 15);
    if (s.tail === 'thin') ell(c, 80, 70, 14, 16, s.dark, o, 5);
    return;
  }
  // Big soft tails
  const shape = [[x + 4, y + 14], [x - 70, y + 36], [x - 170, y - 6], [x - 190, y - 110], [x - 150, y - 196], [x - 104, y - 190], [x - 70, y - 130], [x - 60, y - 60], [x, y - 34]];
  blob(c, shape, ball(c, x - 110, y - 90, 130, s.fur), o, LW);
  c.save();
  blob(c, shape, null);
  c.clip();
  if (s.tail === 'ring') for (let i = 0; i < 4; i++) curve(c, x - 230, y - 160 + i * 52, x - 120, y - 150 + i * 56, x - 30, y - 190 + i * 62, s.dark, 24);
  else {
    ell(c, x - 140, y - 180, 74, 62, s.light, undefined, 0, 0.3);
    curve(c, x - 90, y - 90, x - 90, y - 20, x - 20, y - 6, alpha(s.light.startsWith('#') ? s.light : '#ffffff', 0.35), 16);
  }
  c.restore();
  blob(c, shape, null, o, LW);
}

function ears(c: Ctx, s: Species, x: number, y: number) {
  const o = ink(s);
  const pink = mix(s.light, '#ff8d92', 0.45);
  if (s.ear === 'none') return;
  if (s.ear === 'floppy') {
    for (const [dx, rot] of [[-104, 0.38], [96, -0.34]]) ell(c, x + dx, y - 26, 34, 70, s.dark, o, LW, rot);
    return;
  }
  if (s.ear === 'horn') {
    for (const [dx, k] of [[-58, -1], [44, 1]]) {
      blob(c, [[x + dx - 18, y - 76], [x + dx + k * 22, y - 128], [x + dx + k * 6, y - 178], [x + dx + k * 48, y - 134], [x + dx + 20, y - 74]], '#f3e3c0', o, LW);
      ell(c, x + dx + k * 52, y - 62, 34, 17, s.fur, o, LW, k * -0.35);
    }
    return;
  }
  if (s.ear === 'round' || s.ear === 'small') {
    const r = s.ear === 'round' ? 48 : 30;
    const up = s.ear === 'round' ? -70 : -88;
    for (const [dx, k] of [[-92, 1], [66, 0.9]]) {
      ell(c, x + dx * (s.ear === 'small' ? 0.8 : 1), y + up, r * k, r * k, s.fur, o, LW);
      ell(c, x + dx * (s.ear === 'small' ? 0.8 : 1) + 3, y + up + 4, r * 0.6 * k, r * 0.6 * k, pink);
    }
  } else if (s.ear === 'long') {
    for (const [dx, rot] of [[-52, -0.32], [34, 0.1]]) {
      ell(c, x + dx + rot * 70, y - 142, 28, 82, s.fur, o, LW, rot);
      ell(c, x + dx + rot * 70 + 2, y - 136, 13, 58, pink, undefined, 0, rot);
    }
  } else {
    const h = s.ear === 'fox' ? 205 : 172;
    const w = s.ear === 'fox' ? 44 : 38;
    for (const [bx, lean] of [[-58, -30], [40, 24]]) {
      const tri = (k: number) => [[x + bx - w * k, y - 54], [x + bx + lean * k, y - 54 - (h - 54) * k], [x + bx + w * k, y - 62 - 10 * k]];
      poly(c, tri(1), s.fur, o, LW + 2);
      poly(c, tri(0.62), s.ear === 'fox' ? s.dark : pink);
    }
  }
}

export function paintHead(c: Ctx, s: Species, mood: Mood) {
  const { ox: x, oy: y } = PART.head;
  const o = ink(s);
  if (s.mark === 'spikes') spikes(c, s, x - 22, y - 12, 118, 106, Math.PI * 0.86, Math.PI * 1.72);
  ears(c, s, x, y);
  // Wide, soft cheeks
  const face = [[x - 84, y - 86], [x + 4, y - 112], [x + 88, y - 82], [x + 118, y - 6], [x + 98, y + 62], [x + 10, y + 88], [x - 92, y + 66], [x - 122, y - 4]];
  blob(c, face, ball(c, x, y - 6, 122, s.fur), o, LW);
  c.save();
  blob(c, face, null);
  c.clip();
  if (s.mark === 'face') {
    ell(c, x - 16, y - 8, 52, 54, s.light);
    ell(c, x + 58, y - 8, 48, 52, s.light);
  }
  if (s.mark === 'stripes') for (const i of [-1, 0, 1]) curve(c, x + 14 + i * 34, y - 116, x + 14 + i * 28, y - 84, x + 14 + i * 20, y - 58, s.dark, 13);
  if (s.mark === 'spots') spots(c, s, [[-84, -34, 14], [-58, -70, 14], [-14, -88, 12], [-96, 14, 12], [44, -84, 11]], x, y);
  if (s.mark === 'patch') ell(c, x + 66, y - 14, 58, 62, s.dark);
  ell(c, x + 34, y + 60, 82, 48, s.light);
  if (s.mark === 'mask') {
    blob(c, [[x - 96, y - 18], [x - 40, y - 42], [x + 20, y - 20], [x + 80, y - 40], [x + 126, y - 14], [x + 108, y + 26], [x + 24, y + 6], [x - 44, y + 34], [x - 108, y + 20]], s.dark);
    ell(c, x + 22, y - 72, 22, 34, s.light);
  }
  // Blush
  ell(c, x - 66, y + 40, 24, 15, 'rgba(255,90,110,.32)');
  ell(c, x + 104, y + 36, 18, 14, 'rgba(255,90,110,.32)');
  c.restore();

  const ex = [x - 20, x + 64];
  const ey = y - 6;
  // Laughing closes both eyes, sticking out the tongue comes with a wink.
  const shut = mood === 'sleep' || mood === 'laugh' ? ex : mood === 'tongue' ? [ex[0]] : [];
  const open = ex.filter((e) => !shut.includes(e));
  {
    for (const e of shut) {
      c.beginPath();
      if (mood === 'sleep') c.arc(e, ey - 6, 21, 0.15 * Math.PI, 0.85 * Math.PI);
      else c.arc(e, ey + 12, 22, 1.12 * Math.PI, 1.88 * Math.PI);
      c.strokeStyle = s.mark === 'mask' ? '#ffffff' : o;
      c.lineWidth = 9;
      c.lineCap = 'round';
      c.stroke();
    }
  }
  if (open.length) {
    const big = mood === 'alert' ? 1.14 : 1;
    open.forEach((e) => {
      const w = (e === ex[1] ? 24 : 27) * big;
      const h = 33 * big;
      ell(c, e, ey, w, h, '#ffffff', o, 6);
      const p = mood === 'alert' ? 0.5 : 0.76;
      ell(c, e + 5, ey + (mood === 'tired' ? 9 : 1), w * p, h * p, '#1b1530');
      ell(c, e + 5, ey + h * 0.35, w * p * 0.66, h * p * 0.36, alpha(s.accent, 0.75));
      ell(c, e - 2, ey - h * 0.28 + (mood === 'tired' ? 11 : 0), w * 0.28, h * 0.24, '#ffffff');
      if (mood === 'tired') {
        c.save();
        c.beginPath();
        c.ellipse(e, ey, w, h, 0, 0, TAU);
        c.clip();
        c.fillStyle = darker(s.fur, 0.12);
        c.fillRect(e - 40, ey - 50, 80, 48);
        c.restore();
        line(c, [[e - w, ey - 2], [e + w, ey - 2]], o, 6);
      }
    });
    if (mood === 'alert') {
      line(c, [[x - 48, y - 62], [x - 8, y - 72]], o, 9);
      line(c, [[x + 50, y - 72], [x + 86, y - 60]], o, 9);
    }
  }
  // Nose and mouth
  const nx = x + 32;
  const ny = y + 36;
  if (s.id === 'truffle') {
    ell(c, nx, ny + 4, 32, 23, mix(s.fur, s.dark, 0.25), o, 6);
    ell(c, nx - 11, ny + 4, 5, 8, o);
    ell(c, nx + 11, ny + 4, 5, 8, o);
  } else blob(c, [[nx - 18, ny - 9], [nx + 18, ny - 9], [nx + 10, ny + 9], [nx, ny + 14], [nx - 10, ny + 9]], mix(s.dark, '#2a1020', 0.55));
  const my = ny + (s.id === 'truffle' ? 32 : 18);
  if (mood === 'alert') ell(c, nx, my + 9, 11, 12, '#6b1e35', o, 5);
  else if (mood === 'tired') {
    ell(c, nx, my + 7, 19, 13, '#6b1e35', o, 5);
    box(c, nx - 9, my + 6, 20, 25, 10, '#ff7d92', o, 4);
  } else if (mood === 'laugh') {
    blob(c, [[nx - 36, my - 2], [nx, my + 3], [nx + 36, my - 2], [nx + 24, my + 32], [nx, my + 40], [nx - 24, my + 32]], '#6b1e35', o, 6);
    ell(c, nx, my + 27, 15, 8, '#ff7d92');
  } else if (mood === 'tongue') {
    curve(c, nx - 32, my, nx, my + 16, nx + 32, my, o, 6);
    box(c, nx - 13, my + 7, 28, 38, [4, 4, 14, 14], '#ff7d92', o, 5);
    line(c, [[nx + 1, my + 13], [nx + 1, my + 30]], '#d9506a', 4);
  } else {
    curve(c, nx, my - 4, nx - 4, my + 13, nx - 25, my + 7, o, 6);
    curve(c, nx, my - 4, nx + 4, my + 13, nx + 25, my + 7, o, 6);
    if (s.ear === 'long' || s.ear === 'small' || s.id === 'mouse' || s.id === 'rat') box(c, nx - 8, my + 5, 16, 13, 4, '#ffffff', o, 3);
  }
  hat(c, s, x, y);
}

function hat(c: Ctx, s: Species, x: number, y: number) {
  const a = s.accent;
  const o = darker(a, 0.5);
  if (s.hat === 'leaf') {
    leaf(c, x - 6, y - 96, 82, 34, -0.7, a === '#ff7a8a' ? '#5fc34e' : a);
    leaf(c, x - 6, y - 96, 66, 28, -2.3, '#48a83e');
  } else if (s.hat === 'cap') {
    blob(c, [[x - 92, y - 62], [x - 72, y - 134], [x + 8, y - 146], [x + 78, y - 116], [x + 88, y - 62], [x, y - 74]], ball(c, x, y - 100, 90, a), o, 7);
    blob(c, [[x + 30, y - 82], [x + 104, y - 88], [x + 158, y - 62], [x + 130, y - 52], [x + 40, y - 58]], darker(a, 0.12), o, 7);
    ell(c, x, y - 136, 11, 7, lighter(a, 0.3));
  } else if (s.hat === 'chef') {
    for (const [dx, dy, r] of [[-52, -146, 40], [46, -144, 38], [-4, -164, 48]]) ell(c, x + dx, y + dy, r, r, '#ffffff', '#8793a8', 7);
    ell(c, x - 4, y - 140, 60, 36, '#ffffff');
    box(c, x - 60, y - 128, 112, 46, 12, '#ffffff', '#8793a8', 7);
    for (const i of [0, 1, 2]) line(c, [[x - 34 + i * 30, y - 116], [x - 34 + i * 30, y - 96]], '#d5dbe6', 5);
  } else if (s.hat === 'crown') {
    const g = '#ffd447';
    poly(c, [[x - 66, y - 92], [x - 78, y - 166], [x - 36, y - 134], [x - 4, y - 184], [x + 28, y - 134], [x + 70, y - 166], [x + 58, y - 92]], ball(c, x, y - 130, 80, g), '#8a5410', 7);
    for (const [dx, dy] of [[-78, -168], [-4, -186], [70, -168]]) ell(c, x + dx, y + dy, 11, 11, a, '#8a5410', 5);
    ell(c, x - 4, y - 112, 13, 11, a, '#8a5410', 5);
  } else if (s.hat === 'goggles') {
    curve(c, x - 112, y - 50, x, y - 84, x + 110, y - 52, '#3a3348', 18);
    for (const e of [x - 22, x + 60]) {
      ell(c, e, y - 74, 34, 28, ball(c, e, y - 74, 38, a), '#3a3348', 9);
      ell(c, e - 10, y - 84, 10, 6, 'rgba(255,255,255,.8)', undefined, 0, -0.5);
    }
  } else if (s.hat === 'headband') {
    curve(c, x - 104, y - 48, x + 6, y - 92, x + 108, y - 46, o, 32);
    curve(c, x - 104, y - 48, x + 6, y - 92, x + 108, y - 46, a, 20);
    curve(c, x - 98, y - 55, x + 6, y - 97, x + 102, y - 53, 'rgba(255,255,255,.55)', 5);
  } else if (s.hat === 'flower') {
    const [fx, fy] = [x - 58, y - 84];
    for (let i = 0; i < 5; i++) ell(c, fx + Math.cos((i / 5) * TAU) * 21, fy + Math.sin((i / 5) * TAU) * 21, 17, 17, lighter(a, 0.12), o, 4);
    ell(c, fx, fy, 14, 14, '#fff4c2', o, 4);
  } else if (s.hat === 'grad') {
    box(c, x - 62, y - 118, 116, 44, 12, darker(a, 0.25), o, 7);
    poly(c, [[x - 112, y - 124], [x - 4, y - 162], [x + 104, y - 124], [x - 4, y - 90]], a, o, 7);
    line(c, [[x - 4, y - 126], [x + 84, y - 112], [x + 88, y - 72]], '#ffd447', 7);
    ell(c, x + 88, y - 66, 10, 14, '#ffd447');
  } else if (s.hat === 'glasses' || s.hat === 'shades') {
    const dark = s.hat === 'shades';
    for (const e of [x - 20, x + 64]) {
      if (dark) box(c, e - 38, y - 38, 76, 56, [12, 12, 28, 28], vgrad(c, y - 38, y + 18, a, '#17142c'), '#17142c', 8);
      else ell(c, e, y - 6, 40, 42, 'rgba(255,255,255,.14)', a, 9);
      if (dark) line(c, [[e - 22, y - 26], [e - 6, y - 26]], 'rgba(255,255,255,.8)', 7);
    }
    line(c, [[x + 18, y - 16], [x + 26, y - 16]], dark ? '#17142c' : a, 9);
    line(c, [[x - 58, y - 16], [x - 112, y - 24]], dark ? '#17142c' : a, 9);
  } else if (s.hat === 'cowboy') {
    blob(c, [[x - 70, y - 90], [x - 60, y - 168], [x - 6, y - 150], [x + 46, y - 168], [x + 58, y - 90]], ball(c, x, y - 130, 90, a), o, 7);
    line(c, [[x - 62, y - 100], [x + 52, y - 100]], darker(a, 0.4), 15);
    blob(c, [[x - 146, y - 112], [x - 80, y - 88], [x, y - 82], [x + 70, y - 88], [x + 138, y - 112], [x + 92, y - 62], [x, y - 56], [x - 100, y - 62]], a, o, 7);
  } else if (s.hat === 'beanie') {
    blob(c, [[x - 100, y - 58], [x - 82, y - 136], [x, y - 156], [x + 80, y - 132], [x + 94, y - 58], [x, y - 74]], ball(c, x, y - 100, 100, a), o, 7);
    for (const i of [-1, 0, 1]) curve(c, x + i * 34, y - 142 + Math.abs(i) * 8, x + i * 46, y - 110, x + i * 50, y - 80, darker(a, 0.18), 6);
    curve(c, x - 98, y - 58, x, y - 92, x + 94, y - 56, '#ffffff', 28);
    ell(c, x, y - 158, 24, 23, '#ffffff', '#b8c4d8', 5);
  } else if (s.hat === 'wizard') {
    poly(c, [[x - 72, y - 84], [x + 26, y - 226], [x + 66, y - 84]], vgrad(c, y - 226, y - 84, lighter(a, 0.25), a), o, 7);
    for (const [dx, dy, r] of [[-20, -112, 9], [24, -138, 7], [30, -100, 8], [16, -178, 5]]) ell(c, x + dx, y + dy, r, r, '#ffe27a');
    ell(c, x, y - 82, 116, 21, darker(a, 0.12), o, 7);
  } else if (s.hat === 'helmet') {
    c.beginPath();
    c.arc(x + 4, y - 16, 146, 0, TAU);
    c.fillStyle = 'rgba(190,232,255,.2)';
    c.fill();
    c.strokeStyle = '#e8f2ff';
    c.lineWidth = 11;
    c.stroke();
    ell(c, x - 66, y - 92, 28, 13, 'rgba(255,255,255,.75)', undefined, 0, -0.75);
    ell(c, x - 134, y - 6, 17, 30, a, o, 6);
  } else if (s.hat === 'pirate') {
    blob(c, [[x - 128, y - 78], [x - 82, y - 150], [x - 4, y - 172], [x + 74, y - 148], [x + 122, y - 78], [x, y - 96]], '#2a2440', '#120e24', 7);
    curve(c, x - 116, y - 88, x, y - 112, x + 110, y - 88, a, 9);
    ell(c, x - 4, y - 132, 17, 15, '#ffffff');
    for (const d of [-7, 7]) ell(c, x - 4 + d, y - 133, 4, 5, '#2a2440');
  } else if (s.hat === 'bow') {
    for (const k of [-1, 1]) blob(c, [[x - 40, y - 96], [x - 40 + k * 34, y - 134], [x - 40 + k * 62, y - 118], [x - 40 + k * 62, y - 76], [x - 40 + k * 34, y - 64]], ball(c, x - 40 + k * 34, y - 98, 40, a), o, 6);
    ell(c, x - 40, y - 97, 15, 17, lighter(a, 0.2), o, 5);
  } else if (s.hat === 'tophat') {
    box(c, x - 58, y - 194, 112, 112, [12, 12, 4, 4], hgrad(c, x - 58, x + 54, '#4b4668', '#1d1930'), '#0f0c1e', 7);
    box(c, x - 58, y - 118, 112, 24, 0, a);
    ell(c, x - 2, y - 82, 98, 18, '#2b2644', '#0f0c1e', 7);
  }
}

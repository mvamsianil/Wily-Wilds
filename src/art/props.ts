import type { Rng } from '../game/world';
import { alpha, ball, blob, box, curve, darker, ell, foliage, grain, hgrad, leaf, lighter, line, mix, poly, sign, vgrad, type Ctx } from './paint';

/** Every prop stands on the bottom edge of its w x h canvas. */
export type Painter = (c: Ctx, w: number, h: number, r: Rng) => void;

const tufts = (c: Ctx, r: Rng, x0: number, x1: number, y: number, n: number, col: string, len = 40) => {
  for (let i = 0; i < n; i++) leaf(c, x0 + ((x1 - x0) * i) / (n - 1), y, len * (0.6 + r() * 0.6), 8, -Math.PI / 2 + (r() - 0.5) * 1.1, mix(col, r() < 0.5 ? '#0f3a2a' : '#d9ef7a', r() * 0.35));
};
const wheel = (c: Ctx, x: number, y: number, r: number) => {
  ell(c, x, y, r, r, '#23222e');
  ell(c, x, y, r * 0.58, r * 0.58, ball(c, x, y, r * 0.6, '#c3cad6'));
  for (let i = 0; i < 5; i++) ell(c, x + Math.cos(i * 1.257) * r * 0.36, y + Math.sin(i * 1.257) * r * 0.36, r * 0.09, r * 0.09, '#59606e');
};

export const PROPS: Record<string, Painter> = {
  // ---------- Jungle ----------
  tree(c, w, h, r) {
    const x = w / 2;
    const trunk = [[x - 78, h - 360], [x - 92, h - 160], [x - 118, h - 50], [x - 190, h - 6], [x - 60, h - 14], [x, h - 4], [x + 80, h - 16], [x + 190, h - 4], [x + 112, h - 60], [x + 88, h - 170], [x + 82, h - 370], [x + 110, h - 620], [x - 100, h - 620]];
    blob(c, trunk, hgrad(c, x - 110, x + 120, '#a3703f', '#7d4f2b', '#4a2c1c'));
    c.save();
    blob(c, trunk, null);
    c.clip();
    grain(c, r, x - 100, h - 600, 210, 590, 110, 'rgba(40,18,10,.35)');
    grain(c, r, x - 90, h - 600, 60, 590, 26, 'rgba(255,214,150,.3)');
    ell(c, x + 14, h - 330, 24, 34, '#2b170f');
    ell(c, x + 17, h - 326, 16, 25, '#120a0a');
    for (let i = 0; i < 40; i++) ell(c, x - 110 + r() * 60, h - 260 + r() * 240, 8 + r() * 14, 5 + r() * 6, alpha('#7fb845', 0.5));
    c.restore();
    line(c, [[x + 40, h - 520], [x + 170, h - 640]], '#5d3a20', 38);
    line(c, [[x - 40, h - 500], [x - 170, h - 640]], '#7d4f2b', 38);
    for (const [dx, dy, rx, ry, col] of [[150, 610, 125, 95, '#2f7d43'], [-150, 620, 125, 98, '#358a48'], [0, 700, 195, 140, '#3f9c4c'], [-80, 770, 130, 90, '#52b04e'], [90, 780, 140, 95, '#4aa84c']] as const)
      foliage(c, r, x + dx, h - dy, rx, ry, col, 38);
    for (let i = 0; i < 4; i++) {
      const vx = x - 190 + i * 125;
      curve(c, vx, h - 600, vx + 24, h - 500, vx - 4, h - 420 + (i % 2) * 70, '#3b7a3a', 7);
      for (let k = 0; k < 5; k++) leaf(c, vx + 8, h - 580 + k * 32, 24, 8, k % 2 ? 0.5 : 2.6, '#63b54c');
    }
    tufts(c, r, x - 170, x + 170, h - 2, 26, '#4d9b3f', 52);
  },
  bush(c, w, h, r) {
    foliage(c, r, w * 0.25, h * 0.66, w * 0.24, h * 0.32, '#2f8a4a');
    foliage(c, r, w * 0.75, h * 0.64, w * 0.24, h * 0.33, '#2f8a4a');
    foliage(c, r, w * 0.5, h * 0.52, w * 0.33, h * 0.46, '#45a850');
    for (let i = 0; i < 13; i++) {
      const [x, y] = [w * (0.18 + r() * 0.64), h * (0.3 + r() * 0.5)];
      ell(c, x, y, 9, 9, ball(c, x, y, 9, '#ff5a6e'));
    }
    tufts(c, r, 14, w - 14, h, 24, '#3f9446', 44);
  },
  rock(c, w, h, r) {
    const p = [[14, h], [6, h * 0.62], [w * 0.16, h * 0.22], [w * 0.42, h * 0.02], [w * 0.7, h * 0.08], [w * 0.93, h * 0.4], [w - 4, h * 0.78], [w - 18, h]];
    blob(c, [...p, [w * 0.5, h + 12]], vgrad(c, 0, h, '#a9b5b0', '#75847f', '#46534f'));
    c.save();
    blob(c, [...p, [w * 0.5, h + 12]], null);
    c.clip();
    poly(c, [[w * 0.42, 0], [w * 0.52, h * 0.46], [w * 0.4, h], [w, h], [w, 0]], 'rgba(15,35,40,.22)');
    poly(c, [[w * 0.16, h * 0.2], [w * 0.3, h * 0.5], [w * 0.52, h * 0.46], [w * 0.42, 0]], 'rgba(255,255,255,.16)');
    line(c, [[w * 0.62, h * 0.5], [w * 0.7, h * 0.66], [w * 0.66, h * 0.8]], 'rgba(20,35,35,.5)', 4);
    for (let i = 0; i < 90; i++) ell(c, w * (0.12 + r() * 0.72), h * 0.06 + r() * r() * h * 0.36, 9 + r() * 13, 6 + r() * 7, mix('#4f8f3d', '#9ccc55', r()));
    c.restore();
    tufts(c, r, 10, w - 10, h, 22, '#4d9b3f', 46);
  },
  log(c, w, h, r) {
    const y = h * 0.2;
    box(c, 24, y, w - 60, h * 0.76, 60, vgrad(c, y, h, '#a87546', '#7c5130', '#432a1c'));
    c.save();
    c.beginPath();
    c.roundRect(24, y, w - 60, h * 0.76, 60);
    c.clip();
    for (let i = 0; i < 26; i++) curve(c, r() * w, y + r() * h * 0.76, r() * w, y + r() * h * 0.76, r() * w, y + 20 + r() * h * 0.7, 'rgba(45,22,12,.28)', 3);
    for (let i = 0; i < 80; i++) ell(c, 30 + r() * (w - 80), y + r() * r() * 46, 10 + r() * 12, 7 + r() * 6, mix('#4f8f3d', '#a6d45c', r()));
    c.restore();
    ell(c, w - 62, y + h * 0.38, 46, h * 0.38, '#e2b87f', '#5d3a20', 9);
    for (const k of [0.72, 0.46, 0.2]) ell(c, w - 62, y + h * 0.38, 46 * k, h * 0.38 * k, null, '#b98549', 4);
    for (const [x, s] of [[90, 1], [138, 0.7], [112, 0.55]]) {
      line(c, [[x, y + 14], [x, y - 14 * s]], '#fff0d8', 12 * s);
      blob(c, [[x - 28 * s, y - 10 * s], [x - 20 * s, y - 38 * s], [x + 20 * s, y - 38 * s], [x + 28 * s, y - 10 * s]], '#f2604b');
      ell(c, x - 6 * s, y - 26 * s, 4 * s, 3 * s, '#ffffff');
    }
    tufts(c, r, 10, w - 10, h, 26, '#4d9b3f', 48);
  },
  fern(c, w, h, r) {
    for (let i = 0; i < 15; i++) {
      const k = (i * 7) % 15;
      const a = -Math.PI / 2 + ((k - 7) / 7) * 1.25;
      const len = h * (0.86 - Math.abs(k - 7) * 0.018);
      const col = mix('#1f6b45', '#6cc655', i / 15);
      const [ex, ey] = [w / 2 + Math.cos(a) * len * 0.72, h - 14 + Math.sin(a) * len + Math.abs(k - 7) * 5];
      const [mx, my] = [w / 2 + Math.cos(a) * len * 0.25, h - len * 0.72];
      for (let j = 2; j < 15; j++) {
        const t = j / 15;
        const px = (1 - t) ** 2 * (w / 2) + 2 * t * (1 - t) * mx + t * t * ex;
        const py = (1 - t) ** 2 * h + 2 * t * (1 - t) * my + t * t * ey;
        const dir = Math.atan2(ey - my, ex - mx);
        for (const s of [-1, 1]) leaf(c, px, py, 56 * (1.15 - t * 0.75), 11, dir + s * 1.0, darker(col, s > 0 ? 0.16 : 0));
      }
      curve(c, w / 2, h, mx, my, ex, ey, darker(col, 0.3), 4);
    }
    foliage(c, r, w / 2, h - 58, w * 0.33, 64, '#2f8a4a', 32);
  },
  totem(c, w, h, r) {
    const x = w / 2;
    for (let i = 0; i < 3; i++) {
      const y = h - (i + 1) * 118 + 6;
      const ww = 172 - i * 8;
      box(c, x - ww / 2, y, ww, 120, 22, hgrad(c, x - ww / 2, x + ww / 2, '#b9b79a', '#8d8f78', '#565d50'), '#3a4138', 6);
      for (const s of [-1, 1]) {
        box(c, x + s * 40 - 22, y + 30, 44, 26, 10, '#2f3a34');
        ell(c, x + s * 40, y + 43, 8, 8, i === 1 ? '#7dffb0' : '#ffd36b');
      }
      poly(c, [[x, y + 44], [x - 14, y + 76], [x + 14, y + 76]], '#6c705c');
      box(c, x - 48, y + 86, 96, 16, 8, '#2f3a34');
      for (let k = 0; k < 4; k++) box(c, x - 40 + k * 22, y + 86, 13, 9, 2, '#d8d6bd');
    }
    for (let i = 0; i < 70; i++) ell(c, x - 84 + r() * 90, 16 + r() * h * 0.9, 6 + r() * 10, 5 + r() * 5, alpha('#7fb845', 0.6));
    curve(c, x + 84, 30, x + 50, 180, x + 88, h - 60, '#3b7a3a', 8);
    for (let k = 0; k < 9; k++) leaf(c, x + 74, 60 + k * 32, 26, 9, k % 2 ? 0.4 : 2.7, '#5bb04a');
    tufts(c, r, 4, w - 4, h, 18, '#4d9b3f', 50);
  },
  pond(c, w, h) {
    ell(c, w / 2, h / 2, w / 2 - 4, h / 2 - 4, '#6b5a3a');
    ell(c, w / 2, h / 2 + 2, w / 2 - 18, h / 2 - 13, vgrad(c, 0, h, '#1d7fa6', '#54d3e6'));
    ell(c, w * 0.4, h * 0.36, w * 0.2, 6, 'rgba(255,255,255,.5)');
    ell(c, w * 0.6, h * 0.62, w * 0.13, 4, 'rgba(255,255,255,.4)');
    for (const [x, y, s] of [[0.24, 0.6, 1], [0.76, 0.44, 0.8]]) {
      ell(c, w * x, h * y, 30 * s, 12 * s, '#4aa84c', '#24693a', 3);
      ell(c, w * x, h * y - 6, 10 * s, 7 * s, '#ff9ecf');
    }
    for (let i = 0; i < 12; i++) ell(c, w / 2 + Math.cos(i * 0.524) * (w / 2 - 14), h / 2 + Math.sin(i * 0.524) * (h / 2 - 11), 17, 11, i % 2 ? '#97a29c' : '#b7c1ba', '#5a6660', 3);
  },
  fruit(c, w, h) {
    for (const [x, y, r, col] of [[0.26, 0.7, 26, '#ff9d2e'], [0.74, 0.7, 26, '#ff5a5a'], [0.5, 0.68, 28, '#ffc53d'], [0.38, 0.4, 25, '#ff6b4a'], [0.62, 0.4, 25, '#ffa63d']] as const) {
      ell(c, w * x, h * y, r, r, ball(c, w * x, h * y, r, col), darker(col, 0.5), 4);
      leaf(c, w * x, h * y - r + 3, 20, 7, -0.6, '#4aa84c');
    }
  },
  // ---------- City ----------
  car(c, w, h) {
    const red = '#f0483e';
    // Dark underside, so feet can't be seen through the gap
    box(c, 70, h * 0.78, w - 140, h * 0.19, 8, '#1d1a2e');
    blob(c, [[w * 0.14, h * 0.5], [w * 0.26, h * 0.06], [w * 0.4, 0], [w * 0.64, 0], [w * 0.78, h * 0.1], [w * 0.92, h * 0.5]], darker(red, 0.12));
    poly(c, [[w * 0.27, h * 0.42], [w * 0.33, h * 0.13], [w * 0.49, h * 0.11], [w * 0.49, h * 0.42]], vgrad(c, 0, h * 0.4, '#ffd9a8', '#4a6b94'));
    poly(c, [[w * 0.53, h * 0.42], [w * 0.53, h * 0.11], [w * 0.68, h * 0.13], [w * 0.77, h * 0.42]], vgrad(c, 0, h * 0.4, '#ffd9a8', '#4a6b94'));
    box(c, 6, h * 0.4, w - 12, h * 0.5, [50, 60, 26, 26], vgrad(c, h * 0.4, h * 0.9, lighter(red, 0.25), red, darker(red, 0.38)));
    box(c, 0, h * 0.74, w, 22, 11, '#d6dbe4');
    line(c, [[w * 0.51, h * 0.44], [w * 0.51, h * 0.74]], darker(red, 0.4), 4);
    box(c, w * 0.54, h * 0.52, 36, 9, 4, '#ffe9d6');
    ell(c, w - 24, h * 0.56, 15, 19, '#fff6c9', '#c9862f', 4);
    box(c, 8, h * 0.5, 16, 30, 6, '#ffb02e');
    for (const x of [w * 0.22, w * 0.78]) {
      ell(c, x, h * 0.8, 50, 48, darker(red, 0.65));
      wheel(c, x, h - 40, 40);
    }
  },
  cart(c, w, h) {
    box(c, 84, h * 0.84, w - 168, h * 0.14, 6, '#2b1a20');
    line(c, [[60, h * 0.3], [60, h * 0.6]], '#dfe5ee', 9);
    line(c, [[w - 60, h * 0.3], [w - 60, h * 0.6]], '#dfe5ee', 9);
    box(c, 58, h * 0.3, w - 116, h * 0.3, 0, '#7a3b2c');
    box(c, 70, h * 0.36, w - 140, h * 0.2, 8, '#ffd98a');
    for (let i = 0; i < 4; i++) {
      box(c, 82 + i * 44, h * 0.42, 34, 15, 8, '#e08a3c');
      line(c, [[86 + i * 44, h * 0.43], [112 + i * 44, h * 0.43]], '#e5483b', 5);
    }
    for (let i = 0; i < 6; i++) box(c, 8 + (i * (w - 16)) / 6, 34, (w - 16) / 6, 88, [i ? 0 : 26, i === 5 ? 26 : 0, 26, 26], i % 2 ? '#fff6e8' : '#ff5d4a');
    box(c, 8, 30, w - 16, 20, 10, '#c93b30');
    box(c, 30, h * 0.56, w - 60, h * 0.32, 18, vgrad(c, h * 0.56, h * 0.88, '#ffb743', '#f08c2b', '#b0561a'));
    box(c, 24, h * 0.54, w - 48, 20, 10, '#dfe5ee');
    sign(c, 'HOT DOGS', w / 2, h * 0.73, 40, '#fffaf0');
    wheel(c, 84, h - 40, 40);
    wheel(c, w - 84, h - 40, 40);
  },
  dumpster(c, w, h) {
    box(c, 46, h - 30, w - 92, 28, 6, '#12292a');
    poly(c, [[10, 44], [w - 10, 44], [w - 26, h - 14], [26, h - 14]], vgrad(c, 40, h, '#4fb08a', '#2f7d68', '#1c4c47'));
    for (let i = 1; i < 6; i++) line(c, [[10 + (i * (w - 20)) / 6, 62], [22 + (i * (w - 44)) / 6, h - 22]], 'rgba(8,40,40,.35)', 9);
    box(c, 2, 34, w - 4, 26, 8, '#63c9a0');
    box(c, 6, 4, w * 0.48, 34, [16, 4, 4, 4], '#28433f');
    box(c, w * 0.51, 10, w * 0.47, 30, [4, 16, 4, 4], '#34544e');
    sign(c, 'PAWS', w / 2, h * 0.58, 50, 'rgba(255,255,255,.8)');
    for (const x of [50, w - 50]) ell(c, x, h - 12, 13, 12, '#23222e');
  },
  booth(c, w, h) {
    const red = '#d93a3a';
    box(c, 8, 20, w - 16, h - 24, [26, 26, 4, 4], hgrad(c, 0, w, lighter(red, 0.16), red, darker(red, 0.36)));
    box(c, 0, 14, w, 24, 10, darker(red, 0.12));
    box(c, 28, 46, w - 56, 32, 6, '#fff6e0');
    sign(c, 'PHONE', w / 2, 63, 26, '#a32626');
    for (let row = 0; row < 5; row++) for (let i = 0; i < 3; i++) box(c, 28 + i * 50, 92 + row * 52, 44, 45, 4, vgrad(c, 92, 340, '#ffcf9e', '#6b7fa8', '#3b4a70'));
    box(c, 4, h - 34, w - 8, 34, 5, darker(red, 0.3));
  },
  hedge(c, w, h, r) {
    foliage(c, r, w * 0.24, h * 0.42, w * 0.2, h * 0.38, '#3b9a58');
    foliage(c, r, w * 0.76, h * 0.42, w * 0.2, h * 0.38, '#3b9a58');
    foliage(c, r, w * 0.5, h * 0.4, w * 0.26, h * 0.4, '#4db060');
    for (let i = 0; i < 18; i++) ell(c, w * (0.12 + r() * 0.76), h * (0.16 + r() * 0.42), 8, 8, i % 2 ? '#ffd0e4' : '#ffe27a');
    box(c, 10, h * 0.62, w - 20, h * 0.38, 12, vgrad(c, h * 0.62, h, '#d7a48a', '#a8705c', '#6b4140'));
    box(c, 2, h * 0.58, w - 4, 24, 8, '#e8bfa4');
  },
  kiosk(c, w, h) {
    box(c, 16, 60, w - 32, h - 60, 8, vgrad(c, 60, h, '#4f8fd6', '#326bb0', '#234a80'));
    box(c, 40, 116, w - 80, 112, 6, '#1b2c4c');
    for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) {
      const col = ['#ff6b5e', '#ffd15c', '#6fe0c0', '#ff9ecf', '#fff3df', '#8fb8ff'][(i + k * 3) % 6];
      box(c, 50 + i * 60, 122 + k * 54, 50, 48, 3, col);
      box(c, 57 + i * 60, 129 + k * 54, 36, 9, 2, 'rgba(20,20,50,.55)');
    }
    box(c, 24, 232, w - 48, 22, 6, '#f2d3a4');
    for (let i = 0; i < 6; i++) box(c, 2 + (i * (w - 4)) / 6, 48, (w - 4) / 6, 50, [0, 0, 24, 24], i % 2 ? '#fff6e8' : '#ffb743');
    box(c, 0, 6, w, 50, 10, '#ff5d4a');
    sign(c, 'NEWS', w / 2, 33, 38, '#ffffff');
    box(c, 44, 272, w - 88, 72, 6, 'rgba(255,255,255,.12)');
  },
  bus(c, w, h) {
    const col = '#ffc02e';
    box(c, 6, 8, w - 12, h - 56, [34, 48, 18, 18], vgrad(c, 0, h, lighter(col, 0.3), col, darker(col, 0.3)));
    box(c, 6, h * 0.58, w - 12, 22, 0, '#e5483b');
    for (let i = 0; i < 6; i++) box(c, 34 + i * 108, 44, 94, 104, 14, vgrad(c, 44, 148, '#ffdcae', '#5f7fae', '#39537f'));
    box(c, w - 78, 44, 62, 124, [14, 30, 10, 14], vgrad(c, 44, 168, '#ffe5c0', '#5f7fae'));
    sign(c, 'CITY LINE', w * 0.4, h * 0.74, 38, '#7a3b0c');
    for (const x of [w * 0.2, w * 0.78]) {
      ell(c, x, h - 50, 60, 56, '#6b4310');
      wheel(c, x, h - 46, 46);
    }
    ell(c, w - 20, h * 0.68, 12, 16, '#fffbe0');
  },
  hydrant(c, w, h) {
    ell(c, w / 2, h - 24, w / 2 - 4, 22, vgrad(c, h - 46, h, '#3a86b8', '#7fd8f2'));
    ell(c, w * 0.4, h - 30, 50, 4, 'rgba(255,255,255,.6)');
    const x = w * 0.72;
    const red = '#e5402f';
    box(c, x - 28, 56, 56, h - 82, 8, hgrad(c, x - 28, x + 28, lighter(red, 0.3), red, darker(red, 0.4)));
    ell(c, x, 54, 34, 28, ball(c, x, 50, 34, red));
    box(c, x - 40, h - 40, 80, 18, 6, darker(red, 0.25));
    box(c, x - 40, 48, 80, 13, 6, lighter(red, 0.16));
    ell(c, x, 24, 11, 9, '#ffd15c');
    ell(c, x - 30, 92, 13, 15, '#ffd15c', '#8a5410', 4);
    for (const [o, l] of [[0, 9], [7, 5]]) curve(c, x - 40, 90 + o, w * 0.36, 78 + o, w * 0.28, h - 28, o ? '#eafcff' : '#6fd0f0', l);
  },
  donuts(c, w, h) {
    poly(c, [[24, 6], [w - 24, 6], [w - 10, 40], [10, 40]], '#ffb3d1', '#a8486f', 4);
    for (let i = 0; i < 4; i++) {
      const [x, col] = [40 + i * 40, ['#ff7eb0', '#7b4a2d', '#ffd15c', '#7fe0c8'][i]];
      ell(c, x, 40, 25, 20, '#e8b06a', '#8a5a2a', 4);
      ell(c, x, 37, 20, 14, col);
      ell(c, x, 38, 7, 5, '#8a5a2a');
    }
    box(c, 8, 46, w - 16, h - 50, 8, vgrad(c, 46, h, '#ffd3e4', '#ff9dc4'), '#a8486f', 4);
    sign(c, 'DONUTS', w / 2, 68, 25, '#a8325f');
  },
  // ---------- Kitchen ----------
  kettle(c, w, h) {
    const col = '#36b3a8';
    c.beginPath();
    c.arc(w * 0.46, h * 0.36, 86, Math.PI * 1.05, Math.PI * 1.95);
    c.strokeStyle = '#4b3226';
    c.lineWidth = 24;
    c.stroke();
    poly(c, [[w * 0.7, h * 0.56], [w - 6, h * 0.28], [w - 26, h * 0.22], [w * 0.64, h * 0.42]], darker(col, 0.18));
    blob(c, [[20, h - 4], [6, h * 0.66], [w * 0.16, h * 0.36], [w * 0.46, h * 0.26], [w * 0.76, h * 0.36], [w * 0.88, h * 0.66], [w * 0.82, h - 4], [w * 0.46, h + 4]], ball(c, w * 0.44, h * 0.62, 140, col));
    ell(c, w * 0.46, h * 0.34, 58, 15, lighter(col, 0.24));
    ell(c, w * 0.46, h * 0.27, 15, 15, '#ffd15c');
    ell(c, w * 0.24, h * 0.52, 15, 36, 'rgba(255,255,255,.5)', undefined, 0, 0.4);
    for (let i = 0; i < 4; i++) ell(c, 66 + i * 48, h * 0.78, 12, 12, '#fff3d6');
  },
  toaster(c, w, h) {
    box(c, 50, h - 30, w - 120, 28, 5, '#3a2430');
    for (const x of [w * 0.3, w * 0.56]) {
      box(c, x - 8, 0, 82, 90, 20, '#c9813d');
      box(c, x, 8, 66, 80, 14, '#f6cf8c');
    }
    box(c, 8, 48, w - 34, h - 62, [52, 52, 24, 24], vgrad(c, 48, h, '#ffe9e2', '#ff8f7d', '#b84a4a'));
    box(c, w * 0.2, 48, w * 0.58, 15, 7, '#5b2b33');
    box(c, 40, h * 0.5, w - 98, 20, 10, 'rgba(255,255,255,.45)');
    ell(c, w * 0.7, h * 0.76, 22, 22, '#fff3e0', '#8a3a3f', 6);
    line(c, [[w * 0.7, h * 0.76], [w * 0.74, h * 0.7]], '#8a3a3f', 6);
    box(c, w - 34, h * 0.42, 30, 22, 8, '#5b2b33');
    box(c, 36, h - 16, 46, 16, 5, '#3a2430');
    box(c, w - 110, h - 16, 46, 16, 5, '#3a2430');
  },
  jar(c, w, h, r) {
    box(c, 6, 40, w - 12, h - 42, 42, hgrad(c, 0, w, '#cfe9f2', '#a3c9dc', '#6f9ab5'));
    c.save();
    c.beginPath();
    c.roundRect(16, 70, w - 32, h - 84, 32);
    c.clip();
    c.fillStyle = '#9c5a2a';
    c.fillRect(0, 60, w, h);
    for (let i = 0; i < 46; i++) {
      const [x, y] = [18 + r() * (w - 36), 84 + r() * (h - 100)];
      ell(c, x, y, 28, 26, ball(c, x, y, 30, '#e0a050'), '#8a5320', 3);
      for (let k = 0; k < 4; k++) ell(c, x - 13 + r() * 26, y - 12 + r() * 24, 4, 4, '#4b2a18');
    }
    c.restore();
    box(c, 26, 80, 18, h - 130, 9, 'rgba(255,255,255,.5)');
    box(c, 30, h * 0.5, w - 60, 60, 10, '#fff6e2', '#8a5a2a', 4);
    sign(c, 'COOKIES', w / 2, h * 0.5 + 31, 32, '#7a4420');
    box(c, 0, 14, w, 46, 14, hgrad(c, 0, w, '#ff9f8a', '#e5604d', '#a33a3a'));
    ell(c, w / 2, 14, 24, 14, '#e5604d');
  },
  pot(c, w, h) {
    ell(c, 20, h * 0.46, 20, 17, null, '#43303a', 13);
    ell(c, w - 20, h * 0.46, 20, 17, null, '#43303a', 13);
    box(c, 26, h * 0.26, w - 52, h * 0.73, [10, 10, 56, 56], hgrad(c, 20, w - 20, '#8f9fd0', '#5b6cab', '#333f75'));
    box(c, 54, h * 0.36, 22, h * 0.42, 11, 'rgba(255,255,255,.36)');
    blob(c, [[26, h * 0.27], [w * 0.2, h * 0.1], [w * 0.5, h * 0.04], [w * 0.8, h * 0.1], [w - 26, h * 0.27]], vgrad(c, 0, h * 0.3, '#aab8e2', '#6677b6'));
    box(c, 16, h * 0.22, w - 32, 24, 12, '#c2cdef');
    ell(c, w / 2, h * 0.08, 25, 18, '#ffb743');
    for (let i = 0; i < 5; i++) poly(c, [[106 + i * 40, h * 0.6], [120 + i * 40, h * 0.69], [106 + i * 40, h * 0.78], [92 + i * 40, h * 0.69]], i % 2 ? '#ffd98a' : '#dfe6ff');
  },
  bread(c, w, h, r) {
    blob(c, [[2, h * 0.92], [4, h * 0.44], [w * 0.14, h * 0.04], [w * 0.5, h * 0.03], [w * 0.86, h * 0.04], [w - 4, h * 0.44], [w - 2, h * 0.92], [w * 0.5, h * 1.04]], vgrad(c, 0, h, '#f3b765', '#d08437', '#8a4d20'));
    for (let i = 0; i < 4; i++) {
      const x = 74 + i * 66;
      ell(c, x, h * 0.32, 15, 44, '#ffe2a8', '#b46d2c', 4, 0.5);
    }
    for (let i = 0; i < 40; i++) ell(c, 24 + r() * (w - 48), h * (0.14 + r() * 0.4), 5, 3, '#fff0c9', undefined, 0, r() * 3);
    box(c, 0, h - 18, w, 18, 6, '#8d5b38');
    box(c, 0, h - 18, w, 7, 4, '#b57c50');
  },
  milk(c, w, h) {
    poly(c, [[14, 96], [44, 34], [w - 44, 34], [w - 14, 96]], '#e6efff');
    poly(c, [[w * 0.5, 40], [w - 44, 34], [w - 14, 96]], '#bfd0ee');
    box(c, 40, 6, w - 80, 34, 5, '#5b93ea');
    box(c, 14, 94, w - 28, h - 96, 6, hgrad(c, 14, w - 14, '#ffffff', '#e8f0ff', '#adc2e8'));
    blob(c, [[14, h * 0.72], [50, h * 0.62], [100, h * 0.75], [150, h * 0.62], [w - 14, h * 0.7], [w - 14, h - 4], [14, h - 4]], '#5b93ea');
    sign(c, 'MILK', w / 2, h * 0.45, 56, '#3a6cc4');
    ell(c, 62, h * 0.84, 20, 15, '#ffffff', undefined, 0, 0.4);
    ell(c, 128, h * 0.88, 26, 14, '#ffffff', undefined, 0, -0.3);
  },
  saucer(c, w, h) {
    ell(c, w / 2, h / 2, w / 2 - 4, h / 2 - 4, '#ffffff', '#7a8bb5', 5);
    ell(c, w / 2, h / 2, w / 2 - 22, h / 2 - 14, null, '#8fb0f0', 5);
    ell(c, w / 2, h / 2 + 2, w / 2 - 38, h / 2 - 19, vgrad(c, 0, h, '#4aa9dc', '#a5ecff'));
    ell(c, w * 0.42, h * 0.42, 38, 4, 'rgba(255,255,255,.8)');
  },
  cheese(c, w, h) {
    poly(c, [[8, h * 0.52], [w * 0.7, 8], [w - 8, h * 0.44]], '#ffe07a', '#a86a10', 5);
    poly(c, [[8, h * 0.52], [w - 8, h * 0.44], [w - 8, h - 6], [8, h - 6]], vgrad(c, h * 0.4, h, '#ffc533', '#f09a1a'), '#a86a10', 5);
    for (const [x, y, r] of [[0.22, 0.76, 11], [0.46, 0.66, 14], [0.7, 0.8, 12], [0.86, 0.62, 9]]) ell(c, w * x, h * y, r, r, '#d67f12');
  },
  // ---------- Football ground ----------
  dugout(c, w, h) {
    box(c, 14, 40, w - 28, h - 42, [70, 70, 6, 6], vgrad(c, 40, h, '#3f6fd8', '#274a9e', '#182f6b'));
    box(c, 40, 78, w - 80, h - 122, [44, 44, 4, 4], vgrad(c, 78, h, '#16264f', '#22386e'));
    for (let i = 0; i < 4; i++) {
      box(c, 58 + i * 84, h * 0.46, 70, 86, [18, 18, 6, 6], vgrad(c, h * 0.46, h * 0.46 + 86, '#ff7a6b', '#c9332f'));
      box(c, 68 + i * 84, h * 0.5, 50, 12, 6, 'rgba(255,255,255,.35)');
    }
    box(c, 26, h - 52, w - 52, 50, 6, '#dfe7f5');
    box(c, 26, h - 52, w - 52, 13, 6, '#ffffff');
    box(c, 0, 26, w, 34, 17, '#6f9bf2');
    box(c, 90, 8, w - 180, 46, 12, '#ffffff');
    sign(c, 'HOME TEAM', w / 2, 32, 32, '#274a9e');
  },
  ballcart(c, w, h) {
    for (const [x, y] of [[74, 62], [155, 42], [236, 62], [114, 92], [196, 92], [50, 104], [262, 104]]) football(c, x, y, 40);
    poly(c, [[10, 98], [w - 10, 98], [w - 34, h - 34], [34, h - 34]], vgrad(c, 98, h, '#ffb02e', '#e0771a'));
    c.save();
    poly(c, [[10, 98], [w - 10, 98], [w - 34, h - 34], [34, h - 34]], null);
    c.clip();
    for (let i = -8; i < 20; i++) for (const s of [-1, 1]) line(c, [[i * 26, 98], [i * 26 + s * 130, h]], 'rgba(120,50,10,.35)', 5);
    c.restore();
    box(c, 2, 88, w - 4, 22, 11, '#ffd98a');
    box(c, 46, h - 42, w - 92, 40, 4, '#7a3a10');
    wheel(c, 66, h - 24, 24);
    wheel(c, w - 66, h - 24, 24);
  },
  adboard(c, w, h) {
    box(c, 0, 14, w, h - 14, 12, '#1d2440');
    box(c, 12, 26, w - 24, h - 52, 8, hgrad(c, 0, w, '#ff5d73', '#ff8f4a', '#ffc13d'));
    sign(c, 'GO GO GOAL!', w / 2, h * 0.5, 62, '#ffffff');
    football(c, w - 44, h * 0.5 + 40, 24);
    box(c, 0, 8, w, 14, 7, '#4a568a');
  },
  scoreboard(c, w, h) {
    box(c, 34, h * 0.56, w - 68, h * 0.44, 6, vgrad(c, h * 0.56, h, '#33415f', '#1c2540'));
    for (let i = 0; i < 5; i++) box(c, 52 + i * 48, h * 0.62, 32, h * 0.32, 5, i % 2 ? '#e5383b' : '#f7f3e8');
    box(c, 4, 10, w - 8, h * 0.56, 20, '#232c4a', '#4a5a8c', 8);
    box(c, 26, 32, w - 52, 44, 8, '#38c172');
    sign(c, 'MATCH DAY', w / 2, 55, 34, '#ffffff');
    for (const [x, n] of [[90, '3'], [w - 90, '2']] as const) {
      box(c, x - 52, 92, 104, 110, 12, '#0e1428');
      sign(c, n, x, 150, 96, '#ffd447');
    }
    ell(c, w / 2, 128, 8, 8, '#ffd447');
    ell(c, w / 2, 164, 8, 8, '#ffd447');
  },
  drum(c, w, h) {
    ell(c, w / 2, h / 2 + 8, w / 2 - 8, h / 2 - 8, '#b8272d', '#5d0f18', 8);
    ell(c, w / 2, h / 2 + 8, w / 2 - 32, h / 2 - 32, ball(c, w / 2, h / 2, 130, '#fff3dc'));
    for (let i = 0; i < 10; i++) ell(c, w / 2 + Math.cos(i * 0.628) * (w / 2 - 20), h / 2 + 8 + Math.sin(i * 0.628) * (h / 2 - 20), 8, 8, '#ffd447');
    sign(c, 'ROAR!', w / 2, h / 2 + 12, 62, '#b8272d');
    line(c, [[w * 0.2, 10], [w * 0.52, h * 0.3]], '#a8703a', 11);
    ell(c, w * 0.53, h * 0.31, 17, 17, '#ffd98a', '#8a5a2a', 4);
    poly(c, [[24, h], [70, h - 44], [w - 70, h - 44], [w - 24, h]], '#5d0f18');
  },
  kitbag(c, w, h) {
    curve(c, w * 0.26, h * 0.34, w * 0.5, -56, w * 0.74, h * 0.34, '#143a30', 20);
    blob(c, [[2, h * 0.9], [4, h * 0.36], [w * 0.14, h * 0.18], [w * 0.5, h * 0.14], [w * 0.86, h * 0.18], [w - 4, h * 0.36], [w - 2, h * 0.9], [w * 0.5, h * 1.05]], vgrad(c, h * 0.14, h, '#43c793', '#1f8a68', '#0f4a3f'));
    for (const x of [w * 0.26, w * 0.7]) box(c, x, h * 0.18, 24, h * 0.78, 4, '#f7f3e8');
    line(c, [[36, h * 0.32], [w - 36, h * 0.32]], '#0f4a3f', 7);
    ell(c, w * 0.52, h * 0.62, 46, 46, '#f7f3e8');
    sign(c, '10', w * 0.52, h * 0.63, 50, '#1f8a68');
  },
  sprinkler(c, w, h) {
    ell(c, w / 2, h - 26, w / 2 - 4, 24, vgrad(c, h - 50, h, '#2f86b8', '#86e0f5'));
    ell(c, w * 0.36, h - 32, 48, 4, 'rgba(255,255,255,.6)');
    const x = w * 0.66;
    for (const [dx, top] of [[-150, 26], [-96, 4], [70, 26], [-54, 34]]) curve(c, x, h - 84, x + dx * 0.55, top - 24, x + dx, h - 34, 'rgba(190,240,255,.85)', 6);
    box(c, x - 11, h - 84, 22, 60, 6, hgrad(c, x - 11, x + 11, '#e6ebf5', '#8794ad'));
    box(c, x - 26, h - 94, 52, 20, 8, '#38c172', '#146b3c', 4);
  },
  popcorn(c, w, h) {
    for (let i = 0; i < 26; i++) {
      const [x, y] = [30 + ((i * 37) % (w - 60)), 16 + ((i * 23) % 44)];
      ell(c, x, y, 14, 13, i % 3 ? '#fff6d8' : '#ffe08a', '#d9a441', 2);
    }
    poly(c, [[12, 52], [w - 12, 52], [w - 32, h - 2], [32, h - 2]], '#fff6ec');
    c.save();
    poly(c, [[12, 52], [w - 12, 52], [w - 32, h - 2], [32, h - 2]], null);
    c.clip();
    for (let i = 0; i < 4; i++) poly(c, [[14 + i * 42, 52], [36 + i * 42, 52], [46 + i * 31, h], [30 + i * 31, h]], '#e5383b');
    c.restore();
    poly(c, [[12, 52], [w - 12, 52], [w - 32, h - 2], [32, h - 2]], null, '#8f1f24', 4);
  },
  mower(c, w, h) {
    box(c, 20, h * 0.62, w * 0.66, h * 0.26, 14, '#2b2f3f');
    blob(c, [[w * 0.36, h * 0.84], [w * 0.36, h * 0.46], [w * 0.52, h * 0.34], [w * 0.86, h * 0.36], [w - 8, h * 0.56], [w - 8, h * 0.84]], vgrad(c, h * 0.34, h * 0.84, '#ffd447', '#f0a01e', '#b86a10'));
    box(c, w * 0.12, h * 0.2, 34, h * 0.4, 14, '#33384c');
    box(c, w * 0.12, h * 0.52, 110, 34, 14, '#454b63');
    line(c, [[w * 0.42, h * 0.5], [w * 0.36, h * 0.22]], '#33384c', 11);
    ell(c, w * 0.355, h * 0.21, 32, 11, '#33384c');
    line(c, [[w * 0.06, h * 0.62], [w * 0.06, 14], [w * 0.46, 14], [w * 0.5, h * 0.4]], '#33384c', 11);
    box(c, 6, 2, w * 0.5, 24, 12, '#e5383b');
    ell(c, w - 34, h * 0.54, 14, 16, '#fffbe0', '#b86a10', 4);
    box(c, w * 0.56, h * 0.5, 100, 12, 6, 'rgba(255,255,255,.5)');
    wheel(c, w * 0.22, h - 58, 58);
    wheel(c, w * 0.8, h - 40, 40);
  },
};

function football(c: Ctx, x: number, y: number, r: number) {
  ell(c, x, y, r, r, ball(c, x, y, r, '#f4f6fa'), '#2a3148', r * 0.09);
  const pent = (px: number, py: number, s: number) => poly(c, Array.from({ length: 5 }, (_, i) => [px + Math.sin(i * 1.257) * s, py - Math.cos(i * 1.257) * s]), '#2a3148');
  pent(x, y, r * 0.34);
  c.save();
  c.beginPath();
  c.arc(x, y, r * 0.96, 0, 7);
  c.clip();
  for (let i = 0; i < 5; i++) {
    const [dx, dy] = [Math.sin(i * 1.257), -Math.cos(i * 1.257)];
    line(c, [[x + dx * r * 0.34, y + dy * r * 0.34], [x + dx * r * 0.7, y + dy * r * 0.7]], '#2a3148', r * 0.07);
    pent(x + dx * r * 0.92, y + dy * r * 0.92, r * 0.28);
  }
  c.restore();
}

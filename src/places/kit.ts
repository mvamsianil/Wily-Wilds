import { alpha, blob, box, darker, ell, glow, lighter, line, poly, vgrad, type Ctx } from '../art/paint';
import type { Rng } from '../game/world';

/** Pieces that several places share. */
export const GW = 3600;
export const GH = 440;

export function cloud(c: Ctx, x: number, y: number, s: number, col = 'rgba(255,255,255,.88)') {
  for (const [dx, dy, k] of [[-74, 12, 44], [-22, -14, 58], [44, -4, 50], [94, 14, 36]]) ell(c, x + dx * s, y + dy * s, k * s * 1.25, k * s * 0.8, col);
}
export function hills(c: Ctx, r: Rng, w: number, base: number, amp: number, col: string, step = 170) {
  const p: number[][] = [[-120, 1000]];
  for (let x = -120; x <= w + 240; x += step) p.push([x, base - r() * amp]);
  blob(c, [...p, [w + 240, 1000]], col);
}
export function stars(c: Ctx, r: Rng, w: number, h: number, n: number) {
  for (let i = 0; i < n; i++) ell(c, r() * w, r() * h, 1 + r() * 2.4, 1 + r() * 2.4, alpha('#ffffff', 0.35 + r() * 0.65));
}
/** Sky seen through a window, with a frame. */
export function windowPane(c: Ctx, x: number, y: number, w: number, h: number, sky: string[], frame: string, view?: () => void) {
  box(c, x - 16, y - 16, w + 32, h + 32, 10, frame);
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = vgrad(c, y, y + h, ...sky);
  c.fillRect(x, y, w, h);
  view?.();
  poly(c, [[x + w * 0.1, y], [x + w * 0.3, y], [x + w * 0.05, y + h], [x - w * 0.15, y + h]], 'rgba(255,255,255,.14)');
  c.restore();
  box(c, x + w / 2 - 6, y, 12, h, 0, frame);
  box(c, x, y + h / 2 - 6, w, 12, 0, frame);
  box(c, x - 28, y + h + 12, w + 56, 20, 6, lighter(frame, 0.2));
}
/** Row of book spines. */
export function books(c: Ctx, r: Rng, x: number, y: number, w: number, h: number, cols: string[]) {
  let at = x;
  while (at < x + w - 14) {
    const bw = Math.min(14 + r() * 18, x + w - at);
    const bh = h * (0.68 + r() * 0.32);
    const col = cols[Math.floor(r() * cols.length)];
    box(c, at, y - bh, bw - 2, bh, 3, col);
    box(c, at + 2, y - bh * 0.8, bw - 6, 5, 1, 'rgba(255,255,255,.55)');
    at += bw;
  }
}
/** Floor boards or tiles that run away from the viewer. */
export function tiles(c: Ctx, a: string, b: string, size = 180) {
  c.fillStyle = a;
  c.fillRect(0, 0, GW, GH);
  const rows = [0, 34, 78, 134, 204, 292, 440];
  const mid = GW / 2;
  for (let i = 0; i < 6; i++) {
    const k = (y: number) => 1 + y / 620;
    for (let n = -16; n < 17; n++)
      if ((n + i) % 2 === 0) poly(c, [[mid + n * size * k(rows[i]), rows[i]], [mid + (n + 1) * size * k(rows[i]), rows[i]], [mid + (n + 1) * size * k(rows[i + 1]), rows[i + 1]], [mid + n * size * k(rows[i + 1]), rows[i + 1]]], b);
  }
}
export function boards(c: Ctx, cols: string[], gap: string) {
  c.fillStyle = vgrad(c, 0, GH, ...cols);
  c.fillRect(0, 0, GW, GH);
  [0, 40, 92, 158, 240, 340].forEach((y, i) => {
    line(c, [[0, y], [GW, y]], gap, 2 + i * 0.6);
    for (let x = (i % 2) * 230; x < GW; x += 470) line(c, [[x, y], [x, y + 40 + i * 14]], gap, 3);
  });
}
export function specks(c: Ctx, r: Rng, n: number, cols: string[], size = 5, y0 = 14) {
  for (let i = 0; i < n; i++) ell(c, r() * GW, y0 + r() * (GH - y0 - 14), size * (0.5 + r()), size * (0.3 + r() * 0.5), cols[Math.floor(r() * cols.length)]);
}
export function lightPools(c: Ctx, r: Rng, n: number, col = 'rgba(255,255,230,.12)') {
  for (let i = 0; i < n; i++) ell(c, r() * GW, 60 + r() * 330, 110 + r() * 160, 13 + r() * 16, col);
}
export function shade(c: Ctx, col = '#0b1026') {
  c.fillStyle = vgrad(c, 230, GH, alpha(col, 0), alpha(col, 0.35));
  c.fillRect(0, 230, GW, 210);
}
/** Lamps hanging from the ceiling. */
export function lamps(c: Ctx, w: number, col: string, n = 4) {
  for (let i = 0; i < n; i++) {
    const x = (w * (i + 0.5)) / n;
    glow(c, x, 66, 220, '#fff0b8', 0.42);
    line(c, [[x, -10], [x, 22]], '#2a2440', 7);
    poly(c, [[x - 24, 18], [x + 24, 18], [x + 82, 72], [x - 82, 72]], col);
    ell(c, x, 72, 82, 12, '#fff6d8');
  }
}
export function bunting(c: Ctx, w: number, cols: string[], depth = 200) {
  for (let s = 0; s < 4; s++) {
    const at = (t: number) => [(s + t) * (w / 4), 4 + depth * t * (1 - t)];
    line(c, Array.from({ length: 21 }, (_, i) => at(i / 20)), '#2a2f52', 5);
    for (let i = 0; i < 11; i++) {
      const a = at((i + 0.1) / 11);
      const b = at((i + 0.86) / 11);
      poly(c, [a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 50]], cols[(i + s) % cols.length]);
    }
  }
}
export function fringe(r: Rng, w: number, draw: (x: number, edge: number, k: number) => void, n = 70) {
  for (let i = 0; i < n; i++) draw((i / (n - 1)) * w, Math.abs(i / (n - 1) - 0.5) * 2, r());
}
/** Box with a lighter top edge: crates, counters, plinths. */
export function crate(c: Ctx, x: number, y: number, w: number, h: number, col: string, r = 10) {
  box(c, x, y, w, h, r, vgrad(c, y, y + h, lighter(col, 0.18), col, darker(col, 0.32)));
  box(c, x, y, w, Math.min(16, h * 0.14), r, lighter(col, 0.36));
}
export function planks(c: Ctx, x: number, y: number, w: number, h: number, n: number, col: string) {
  for (let i = 0; i < n; i++) {
    const py = y + (i * h) / n;
    box(c, x, py, w, h / n - 3, 5, vgrad(c, py, py + h / n, lighter(col, 0.16), darker(col, 0.14)));
    for (const s of [0.05, 0.95]) ell(c, x + w * s, py + h / n / 2, 4, 4, darker(col, 0.5));
  }
}
export function person(c: Ctx, x: number, y: number, s: number, i: number) {
  const shirt = ['#ff6b5e', '#4fc3d9', '#ffd15c', '#8a7bf0', '#5fc68a', '#ffffff'][i % 6];
  const skin = ['#f2c39b', '#a86b45', '#7a4a30', '#dca077'][i % 4];
  c.save();
  c.translate(x, y);
  c.scale(i % 2 ? -s : s, s);
  line(c, [[-6, -44], [-12, 0]], '#2f2b4d', 13);
  line(c, [[5, -44], [10, 0]], '#3c3764', 13);
  box(c, -19, -102, 38, 62, 16, shirt);
  line(c, [[0, -90], [18, -60]], darker(shirt, 0.18), 11);
  ell(c, 0, -120, 17, 18, skin);
  blob(c, [[-19, -118], [-16, -144], [10, -144], [18, -128], [-2, -130]], ['#2b1c18', '#6b3a1e', '#d9a34a'][i % 3]);
  c.restore();
}

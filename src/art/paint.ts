import type { Rng } from '../game/world';

export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
/** Mix two #rrggbb colours. */
export function mix(a: string, b: string, k: number) {
  const p = parse(a);
  const q = parse(b);
  return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join('');
}
export const lighter = (c: string, k = 0.25) => mix(c, '#ffffff', k);
export const darker = (c: string, k = 0.25) => mix(c, '#0b1026', k);
export const alpha = (c: string, a: number) => `rgba(${parse(c).join(',')},${a})`;
export const num = (c: string) => parseInt(c.slice(1), 16);

export function vgrad(c: Ctx, y0: number, y1: number, ...stops: string[]) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
export function hgrad(c: Ctx, x0: number, x1: number, ...stops: string[]) {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
/** Shading for round things, lit from the top left. */
export function ball(c: Ctx, x: number, y: number, r: number, base: string) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.15);
  g.addColorStop(0, lighter(base, 0.32));
  g.addColorStop(0.5, base);
  g.addColorStop(1, darker(base, 0.3));
  return g;
}
export function glow(c: Ctx, x: number, y: number, r: number, color: string, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(color, a));
  g.addColorStop(1, alpha(color, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}
type Fill = string | CanvasGradient;
export function fs(c: Ctx, fill: Fill | null, stroke?: string, w = 4) {
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.lineJoin = c.lineCap = 'round';
    c.stroke();
  }
}
export function ell(c: Ctx, x: number, y: number, rx: number, ry: number, fill: Fill | null, stroke?: string, w?: number, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, TAU);
  fs(c, fill, stroke, w);
}
export function box(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], fill: Fill | null, stroke?: string, lw?: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  fs(c, fill, stroke, lw);
}
/** Smooth closed shape through points. */
export function blob(c: Ctx, p: number[][], fill: Fill | null, stroke?: string, w?: number) {
  const n = p.length;
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  c.beginPath();
  const s = mid(p[n - 1], p[0]);
  c.moveTo(s[0], s[1]);
  for (let i = 0; i < n; i++) {
    const m = mid(p[i], p[(i + 1) % n]);
    c.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]);
  }
  c.closePath();
  fs(c, fill, stroke, w);
}
export function poly(c: Ctx, p: number[][], fill: Fill | null, stroke?: string, w?: number) {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  fs(c, fill, stroke, w);
}
export function line(c: Ctx, p: number[][], color: string, w: number) {
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  fs(c, null, color, w);
}
export function curve(c: Ctx, x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, color: string, w: number) {
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo(cx, cy, x1, y1);
  fs(c, null, color, w);
}
/** One pointed leaf, from its stem, growing in direction rot. */
export function leaf(c: Ctx, x: number, y: number, len: number, wid: number, rot: number, color: string, vein = true) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(len * 0.4, -wid, len, 0);
  c.quadraticCurveTo(len * 0.4, wid, 0, 0);
  c.fillStyle = color;
  c.fill();
  if (vein) {
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.4, wid, len, 0);
    c.lineTo(0, 0);
    c.fillStyle = 'rgba(4,30,20,.16)';
    c.fill();
  }
  c.restore();
}
/** A rounded mass of leaves: dark behind, bright where the light falls. */
export function foliage(c: Ctx, rng: Rng, x: number, y: number, rx: number, ry: number, base: string, size = 34) {
  ell(c, x, y, rx * 0.93, ry * 0.9, darker(base, 0.42));
  const n = Math.round((rx * ry) / (size * size * 0.16));
  for (let i = 0; i < n; i++) {
    const k = i / n;
    const a = rng() * TAU;
    const d = Math.sqrt(rng());
    const lx = x + Math.cos(a) * d * rx * 0.95 - k * rx * 0.06;
    const ly = y + Math.sin(a) * d * ry * 0.93 - k * ry * 0.1;
    const lit = Math.max(0, Math.min(1, 0.5 - (ly - y) / ry / 2 - (lx - x) / rx / 5));
    const tone = lit * 0.75 + rng() * 0.25;
    const col = tone < 0.5 ? mix(darker(base, 0.42), base, tone * 2) : mix(base, lighter(mix(base, '#ffe37a', 0.35), 0.18), (tone - 0.5) * 1.7);
    leaf(c, lx, ly, size * (0.75 + rng() * 0.5), size * 0.34, Math.atan2(ly - y, lx - x) + (rng() - 0.5) * 1.6, col);
  }
}
export function grain(c: Ctx, rng: Rng, x: number, y: number, w: number, h: number, n: number, color: string) {
  for (let i = 0; i < n; i++) {
    const gx = x + rng() * w;
    const gy = y + rng() * h;
    curve(c, gx, gy, gx + 3, gy + 14, gx - 1, gy + 18 + rng() * 34, color, 2 + rng() * 2);
  }
}
/** Text painted into a sign. */
export function sign(c: Ctx, text: string, x: number, y: number, size: number, color: string) {
  c.font = `${size}px "Lilita One"`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = color;
  c.fillText(text, x, y);
}

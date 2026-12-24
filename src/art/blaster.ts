import { box, darker, ell, vgrad, type Ctx } from './paint';
import { star } from './textures';

interface Look {
  barrel: [string, string];
  tip: string;
  grip: string;
  tank: [string, string];
  /** Barrel width */
  w: number;
  extra?: 'scope' | 'fins' | 'bands' | 'star';
}
const LOOK: Record<string, Look> = {
  classic: { barrel: ['#ffe08a', '#f7a92e'], tip: '#ff6b5e', grip: '#7a5cff', tank: ['#c9f7ff', '#4fc3e6'], w: 52 },
  feather: { barrel: ['#e9fff6', '#6fd8b4'], tip: '#ffffff', grip: '#2f9c86', tank: ['#fff6c9', '#ffd447'], w: 42, extra: 'fins' },
  eagle: { barrel: ['#cfe4ff', '#4f8fe0'], tip: '#ffc13d', grip: '#2c4f9e', tank: ['#ffffff', '#a9d4ff'], w: 48, extra: 'scope' },
  thumper: { barrel: ['#ff9a7a', '#d8432f'], tip: '#3b3550', grip: '#5a2a3c', tank: ['#ffe9a8', '#ff9f2e'], w: 80, extra: 'bands' },
  comet: { barrel: ['#d9c4ff', '#7a3ff0'], tip: '#22f0d8', grip: '#2a1a66', tank: ['#c4fff6', '#22d8c4'], w: 58, extra: 'star' },
};
const INK = '#3a2350';

/** Seen from behind, pointing up. 150 x 330, the hand holds it at the bottom. */
export function paintBlaster(c: Ctx, id: string) {
  const { barrel, tip, grip, tank, w, extra } = LOOK[id];
  const x = 75 - w / 2;
  if (extra === 'fins') for (const s of [-1, 1]) box(c, 75 + s * 34 - 11, 120, 22, 62, s < 0 ? [18, 2, 2, 8] : [2, 18, 8, 2], tip, INK, 6);
  box(c, x, 10, w, 190, [20, 20, 6, 6], vgrad(c, 0, 200, ...barrel), INK, 7);
  box(c, x - 9, 4, w + 18, 32, 13, tip, INK, 7);
  ell(c, 75, 17, w * 0.31, 6, INK);
  if (extra === 'bands') for (const y of [46, 176]) box(c, x - 4, y, w + 8, 14, 5, tip, INK, 5);
  box(c, 57, 64, 36, 100, 18, vgrad(c, 64, 164, ...tank), INK, 6);
  box(c, 64, 74, 8, 68, 4, 'rgba(255,255,255,.75)');
  if (extra === 'scope') {
    box(c, 60, 92, 30, 74, 10, '#2b2f4a', INK, 6);
    ell(c, 75, 92, 25, 25, '#2b2f4a', INK, 6);
    ell(c, 75, 92, 16, 16, '#8fe9ff');
    ell(c, 69, 86, 5, 5, '#ffffff');
  }
  if (extra === 'star') star(c, 75, 114, 27, '#ffc83d', '#8a4f10');
  box(c, 26, 184, 98, 140, 26, vgrad(c, 184, 330, grip, darker(grip, 0.35)), INK, 7);
  box(c, 44, 206, 62, 14, 7, 'rgba(255,255,255,.35)');
  for (const y of [240, 262]) box(c, 48, y, 54, 9, 4, 'rgba(20,10,60,.35)');
}

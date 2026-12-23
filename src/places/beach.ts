import { ball, blob, box, curve, darker, ell, glow, hgrad, leaf, lighter, line, poly, sign, vgrad } from '../art/paint';
import { seeded } from '../game/world';
import { cloud, fringe, hills, lightPools, planks, specks } from './kit';
import { place } from './place';

export const beach = place({
  id: 'beach',
  name: 'Coconut Beach',
  tagline: 'Boats, barrels and sandcastles',
  air: 'sea',
  species: [
    ['Sandy Seal', 'G', 'Will do anything for a fish.', '#8fa3b8 #46566a #eef5fb #ff9d5c', 'none stub plain none'],
    ['Beach Pup', 'S', 'Shakes itself dry right next to you.', '#e9bd78 #94622c #fff5e0 #36c5b0', 'floppy curl plain scarf'],
    ['Coconut Cat', 'T', 'Naps in the shade, claws in the sun.', '#e8694a #8a2a1a #ffe6d4 #ffd15c', 'cat stub stripes flower'],
    ['Surfing Squirrel', 'S', 'Catches every wave and no dart.', '#b9743c #5e3214 #ffeccf #2fa8e0', 'small bushy plain shades'],
    ['Lagoon Otter', 'B', 'Hides its best stones under its arm.', '#7d5a44 #3a2419 #ecd8c2 #36c5b0', 'small thin face none'],
    ['Lifeguard Lab', 'T', 'Always on duty, never off guard.', '#f2d59a #a8782f #fffaf0 #e5383b', 'floppy thin plain cap'],
    ['Tide Raccoon', 'B', 'Comes and goes with the tide.', '#8b97a6 #333d4a #f2f6f8 #ff9d5c', 'cat ring mask shades'],
    ['Captain Clawbeard', 'L', 'Buried his treasure and forgot where.', '#c46a34 #4a2110 #ffe6cb #ffd447', 'cat thin patch pirate'],
  ],
  covers: [
    ['boat', 440, 230, 'top', 'text'],
    ['castle', 340, 260, 'top'],
    ['barrel', 230, 265, 'side'],
    ['hut', 330, 400, 'side'],
    ['cooler', 330, 220, 'top', 'text'],
    ['palm', 420, 760, 'side'],
  ],
  water: ['pool', 320, 90, -66, -54],
  food: ['fish', 210, 100, -100, -6],
  props: {
    boat(c, w, h) {
      blob(c, [[0, 30], [w * 0.2, 48], [w * 0.8, 48], [w, 20], [w - 34, h * 0.72], [w - 90, h + 10], [90, h + 10], [36, h * 0.72]], vgrad(c, 30, h, '#4fb4d8', '#2a7fae', '#184f74'));
      for (const y of [96, 142, 186]) curve(c, 30 + y * 0.12, y, w / 2, y + 16, w - 30 - y * 0.12, y, 'rgba(8,40,70,.35)', 5);
      curve(c, 4, 38, w / 2, 64, w - 4, 30, '#fff3dc', 20);
      sign(c, 'SALTY', w / 2, 124, 54, '#fff3dc');
      line(c, [[70, 56], [180, -14]], '#b9803c', 13);
    },
    castle(c, w, h, r) {
      const s = vgrad(c, 0, h, '#f7dc9c', '#e3b566', '#b9843c');
      for (const [x, y, tw] of [[20, 70, 96], [w - 116, 70, 96], [w / 2 - 62, 24, 124]]) {
        box(c, x, y, tw, h - y, 6, s);
        for (let i = 0; i < 3; i++) box(c, x + (i * tw) / 3 + 3, y - 20, tw / 3 - 7, 26, 3, '#f7dc9c');
      }
      box(c, 0, h * 0.56, w, h * 0.44, [14, 14, 30, 30], s);
      box(c, w / 2 - 30, h - 84, 60, 84, [30, 30, 0, 0], '#8a5c26');
      for (const x of [68, w - 68]) box(c, x - 11, 104, 22, 36, 11, '#8a5c26');
      line(c, [[w / 2, 8], [w / 2, -34]], '#8a5c26', 5);
      poly(c, [[w / 2, -36], [w / 2 + 48, -24], [w / 2, -10]], '#ff5d5d');
      for (let i = 0; i < 40; i++) ell(c, r() * w, h * 0.6 + r() * h * 0.38, 3, 2, 'rgba(140,90,30,.35)');
      ell(c, 60, h - 34, 17, 14, '#ff9ecf');
    },
    barrel(c, w, h) {
      blob(c, [[20, 0], [w - 20, 0], [w + 6, h / 2], [w - 20, h], [20, h], [-6, h / 2]], hgrad(c, 0, w, '#d18f4c', '#a8662f', '#5e3414'));
      for (let i = 1; i < 6; i++) line(c, [[(i * w) / 6, 12], [(i * w) / 6, h - 8]], 'rgba(60,28,8,.35)', 5);
      for (const y of [42, h - 66]) box(c, 6, y, w - 12, 24, 5, hgrad(c, 0, w, '#9aa6b5', '#5d6878'));
      ell(c, w / 2, h / 2, 40, 40, '#f7e6c4');
      line(c, [[w / 2 - 20, h / 2 - 20], [w / 2 + 20, h / 2 + 20]], '#5e3414', 8);
      line(c, [[w / 2 + 20, h / 2 - 20], [w / 2 - 20, h / 2 + 20]], '#5e3414', 8);
    },
    hut(c, w, h) {
      box(c, 34, 120, w - 68, h - 122, 6, vgrad(c, 120, h, '#ff9d7a', '#e8694a'));
      for (let i = 0; i < 5; i++) if (i % 2) box(c, 34 + (i * (w - 68)) / 5, 120, (w - 68) / 5, h - 122, 0, '#fff3dc');
      box(c, w / 2 - 54, 210, 108, h - 212, [54, 54, 0, 0], '#2a7fae', '#1b5a80', 6);
      ell(c, w / 2 + 34, 310, 8, 8, '#ffd15c');
      poly(c, [[-4, 134], [w / 2, 4], [w + 4, 134]], '#36a8c0');
      poly(c, [[-4, 134], [w / 2, 4], [w / 2 - 40, 134]], '#5cc8dc');
      ell(c, w / 2, 92, 20, 20, '#fff3dc');
    },
    cooler(c, w, h) {
      box(c, 10, 62, w - 20, h - 64, 18, vgrad(c, 62, h, '#ff6b5e', '#d13a3a', '#8f2130'));
      box(c, 0, 22, w, 56, 18, vgrad(c, 22, 78, '#ffffff', '#cfdbe8'));
      curve(c, 60, 30, w / 2, -44, w - 60, 30, '#e8eef5', 15);
      box(c, w / 2 - 80, 112, 160, 62, 14, '#fff3dc');
      sign(c, 'COOL', w / 2, 145, 46, '#d13a3a');
    },
    palm(c, w, h, r) {
      const x = w / 2;
      blob(c, [[x - 72, h - 60], [x - 60, h - 200], [x - 26, h - 440], [x - 4, h - 640], [x + 40, h - 640], [x + 44, h - 430], [x + 62, h - 200], [x + 74, h - 60], [x + 126, h], [x - 126, h]], hgrad(c, x - 80, x + 80, '#d9a866', '#a8713a', '#6b4420'));
      for (let i = 0; i < 15; i++) curve(c, x - 66 + i * 3, h - 50 - i * 40, x + 6, h - 34 - i * 40, x + 66 - i * 2, h - 54 - i * 40, 'rgba(80,42,14,.4)', 6);
      for (let i = 0; i < 11; i++) {
        const a = -Math.PI * (0.02 + i * 0.096);
        const [ex, ey] = [x + 18 + Math.cos(a) * 205, h - 650 + Math.sin(a) * 90 + 60];
        curve(c, x + 18, h - 650, x + 18 + Math.cos(a) * 130, h - 700 + Math.sin(a) * 90, ex, ey, '#2f8a4a', 9);
        for (let k = 2; k < 12; k++) {
          const t = k / 12;
          const px = (1 - t) ** 2 * (x + 18) + 2 * t * (1 - t) * (x + 18 + Math.cos(a) * 130) + t * t * ex;
          const py = (1 - t) ** 2 * (h - 650) + 2 * t * (1 - t) * (h - 700 + Math.sin(a) * 90) + t * t * ey;
          for (const s of [-1, 1]) leaf(c, px, py, 58, 10, Math.PI / 2 + s * 0.7 + (r() - 0.5) * 0.3, i % 2 ? '#3da357' : '#56bf5e');
        }
      }
      for (const [dx, dy] of [[-12, 0], [34, 6], [14, 26]]) ell(c, x + dx, h - 640 + dy, 24, 24, ball(c, x + dx, h - 640 + dy, 24, '#7a4a24'));
      for (let i = 0; i < 18; i++) leaf(c, x - 120 + i * 14, h, 44 + r() * 30, 8, -Math.PI / 2 + (r() - 0.5), '#7fc35a');
    },
    pool(c, w, h) {
      ell(c, w / 2, h / 2, w / 2 - 3, h / 2 - 3, '#d9a95c');
      ell(c, w / 2, h / 2 + 2, w / 2 - 17, h / 2 - 11, vgrad(c, 0, h, '#1fa0c4', '#7cecec'));
      ell(c, w * 0.42, h * 0.38, 54, 5, 'rgba(255,255,255,.7)');
      ell(c, w - 60, h * 0.6, 17, 9, '#ff9d7a');
      ell(c, 40, h * 0.7, 20, 10, '#fff3dc');
    },
    fish(c, w, h) {
      box(c, 6, h - 34, w - 12, 32, 8, '#b9803c', '#6b4420', 4);
      for (const [x, y, col] of [[60, 50, '#5aa9e0'], [108, 34, '#ff9d5c'], [142, 54, '#7ac6a0']] as const) {
        poly(c, [[x - 40, y], [x - 66, y - 20], [x - 62, y + 20]], darker(col, 0.2));
        ell(c, x, y, 48, 23, ball(c, x, y, 48, col), darker(col, 0.5), 4);
        ell(c, x + 28, y - 5, 6, 6, '#ffffff');
        ell(c, x + 29, y - 5, 3, 3, '#1d1a38');
      }
    },
  },
  backdrop: {
    dust: 0xffffff,
    haze: 0xfff0b0,
    bits: [0xf7dc9c, 0xffffff, 0xe3b566],
    far(c) {
      const r = seeded(111);
      c.fillStyle = vgrad(c, 0, 470, '#1f9be0', '#7dd4f2', '#e9faf4');
      c.fillRect(0, 0, 3000, 480);
      glow(c, 1300, 150, 420, '#fffbd8', 1);
      ell(c, 1300, 150, 66, 66, '#fffdf0');
      for (let i = 0; i < 12; i++) cloud(c, i * 260 + r() * 80, 110 + r() * 190, 0.6 + r() * 0.7);
      hills(c, r, 700, 420, 110, '#7cbfb0', 120);
      c.save();
      c.translate(2100, 0);
      hills(c, r, 700, 430, 90, '#8accb8', 120);
      c.restore();
      c.fillStyle = vgrad(c, 440, 700, '#1f8fc4', '#38b8d8', '#8cecdf');
      c.fillRect(0, 440, 3000, 320);
      for (let i = 0; i < 150; i++) ell(c, r() * 3000, 456 + r() * 200, 20 + r() * 50, 2, 'rgba(255,255,255,.4)');
    },
    mid(c) {
      for (const [x, col] of [[420, '#ff6b5e'], [1650, '#ffd15c'], [2800, '#8a7bf0']] as const) {
        poly(c, [[x, 540], [x + 6, 300], [x + 118, 520]], '#ffffff');
        poly(c, [[x - 8, 530], [x - 8, 330], [x - 84, 520]], col);
        blob(c, [[x - 110, 542], [x + 140, 542], [x + 100, 588], [x - 76, 588]], '#a8562f');
      }
      for (let k = 0; k < 3; k++) {
        const y = 590 + k * 20;
        for (let x = -40; x < 3400; x += 170) curve(c, x, y + 9, x + 85, y - 13, x + 170, y + 9, 'rgba(255,255,255,.75)', 7 - k);
      }
      box(c, 0, 634, 3400, 60, 0, '#f3d596');
      // Beach umbrellas and pier
      for (const [x, a, b] of [[160, '#ff6b5e', '#fff3dc'], [980, '#36c5b0', '#fff3dc'], [2240, '#ffb02e', '#fff3dc'], [3200, '#8a7bf0', '#fff3dc']] as const) {
        line(c, [[x, 646], [x + 10, 430]], '#fff3dc', 9);
        for (let i = 0; i < 6; i++) poly(c, [[x + 12, 392], [x - 118 + i * 44, 480 - Math.sin((i / 6) * Math.PI) * 14], [x - 74 + i * 44, 480 - Math.sin(((i + 1) / 6) * Math.PI) * 14]], i % 2 ? a : b);
      }
      planks(c, 1240, 520, 300, 34, 1, '#a8713a');
      for (const x of [1260, 1380, 1500]) box(c, x, 540, 22, 110, 4, '#7a4a24');
    },
    ground(c) {
      const r = seeded(113);
      c.fillStyle = vgrad(c, 0, 440, '#f7dfa4', '#eec77c', '#c99648');
      c.fillRect(0, 0, 3600, 440);
      for (let i = 0; i < 130; i++) {
        const [x, y] = [r() * 3600, 14 + r() * 410];
        curve(c, x, y, x + 60, y - 12, x + 130, y, 'rgba(176,120,46,.28)', 4);
      }
      specks(c, r, 700, ['#fff3cf', '#c99648', '#b9843c'], 4);
      for (let i = 0; i < 34; i++) {
        const [x, y] = [r() * 3600, 30 + r() * 380];
        const col = ['#ff9ecf', '#ffffff', '#ff9d7a'][i % 3];
        for (let k = 0; k < 5; k++) leaf(c, x, y, 17, 5, k * 1.257, i % 2 ? '#ff8a5c' : lighter(col, 0.1), false);
      }
      lightPools(c, r, 14, 'rgba(255,250,210,.25)');
    },
    front(c, w) {
      const r = seeded(114);
      fringe(r, w, (x, e, k) => leaf(c, x, -16, (60 + e * e * 210) * (0.7 + k * 0.5), 15, Math.PI / 2 + (k - 0.5) * 1.3, k > 0.5 ? '#1d6b48' : '#2f8a58'), 80);
    },
  },
});

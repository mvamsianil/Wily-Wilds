import type { ThemeId } from '../game/data';
import { PLACES } from '../places';
import { HORIZON, seeded, VIEW_H, WORLD_W } from '../game/world';
import { alpha, blob, box, curve, darker, ell, foliage, glow, hgrad, leaf, lighter, line, mix, poly, sign, vgrad, type Ctx } from './paint';

/** Layer widths follow their scroll speed, so each one just covers the whole hunt. */
export const FAR = { scroll: 0.25, w: 3000 };
export const MID = { scroll: 0.6, w: 3400 };

export interface Backdrop {
  far: (c: Ctx) => void;
  mid: (c: Ctx) => void;
  ground: (c: Ctx) => void;
  /** Framing right in front of the camera, at the top edge. */
  front: (c: Ctx, w: number, h: number) => void;
  dust: number;
  haze: number;
  /** Little bits that fly off things that are hit. */
  bits: number[];
}
const H = VIEW_H;

export const BACKDROPS: Record<ThemeId, Backdrop> = {
  jungle: {
    dust: 0xd9ff9c,
    haze: 0xfff3b0,
    bits: [0x63b54c, 0xa6d45c, 0x2f8a4a],
    far(c) {
      const r = seeded(5);
      c.fillStyle = vgrad(c, 0, 760, '#5cc3c9', '#b6e8b8', '#fdf6bd');
      c.fillRect(0, 0, FAR.w, H);
      glow(c, 1050, 220, 620, '#fffbe0', 0.95);
      ell(c, 1050, 220, 74, 74, '#fffdf0');
      for (const [base, amp, col] of [[430, 120, '#92cfb0'], [510, 90, '#6db899'], [580, 70, '#4b9f80']] as const) {
        const p: number[][] = [[-100, H]];
        for (let x = -100; x <= FAR.w + 200; x += 150) p.push([x, base - r() * amp]);
        blob(c, [...p, [FAR.w + 200, H]], col);
      }
      for (let i = 0; i < 46; i++) {
        const x = r() * FAR.w;
        const h = 210 + r() * 170;
        line(c, [[x, 700], [x + 8, 700 - h]], '#3d8d74', 11);
        for (let k = 0; k < 7; k++) leaf(c, x + 8, 700 - h, 92, 13, -Math.PI + (k / 6) * Math.PI + (r() - 0.5) * 0.3, k % 2 ? '#3d8d74' : '#469a7e', false);
      }
    },
    mid(c) {
      const r = seeded(8);
      for (let i = 0; i < 15; i++) {
        const x = 100 + i * 232 + r() * 90;
        const w = 34 + r() * 36;
        c.fillStyle = hgrad(c, x - w, x + w, '#4a7a55', '#2a5647', '#1c4039');
        c.fillRect(x - w / 2, 0, w, 720);
        for (const s of [-1, 1]) poly(c, [[x + (s * w) / 2, 600], [x + s * w * 1.5, 712], [x, 712]], '#24503f');
        curve(c, x + 20, 20, x + 90, 240 + r() * 120, x + 170, 0, '#2f6b48', 7);
      }
      for (let i = 0; i < 26; i++) foliage(c, r, i * 140 + r() * 50, 20 + r() * 40, 130, 78 + r() * 50, mix('#1f6a4a', '#3b9356', r()), 40);
      for (let i = 0; i < 30; i++) foliage(c, r, i * 120 + r() * 40, 655 + r() * 24, 100 + r() * 30, 62 + r() * 34, mix('#1f6a4a', '#358a52', r()), 34);
    },
    ground(c) {
      const r = seeded(12);
      c.fillStyle = vgrad(c, 0, H - HORIZON, '#4f9a45', '#6fb84b', '#3f8a3e', '#1d5231');
      c.fillRect(0, 0, WORLD_W, H - HORIZON);
      const path: number[][] = [];
      for (let x = -100; x <= WORLD_W + 100; x += 200) path.push([x, 150 + r() * 40]);
      for (let x = WORLD_W + 100; x >= -100; x -= 200) path.push([x, 285 + r() * 50]);
      blob(c, path, 'rgba(208,170,100,.55)');
      for (let i = 0; i < 900; i++) {
        const [x, y] = [r() * WORLD_W, 8 + r() * 420];
        const s = 0.5 + y / 420;
        leaf(c, x, y, 26 * s, 5 * s, -Math.PI / 2 + (r() - 0.5), mix('#2f7d3a', '#b9e06a', r()), false);
      }
      for (let i = 0; i < 70; i++) {
        const [x, y] = [r() * WORLD_W, 30 + r() * 380];
        const col = ['#ff9ecf', '#fff3b0', '#ff8a5c', '#ffffff'][i % 4];
        for (let k = 0; k < 5; k++) ell(c, x + Math.cos(k * 1.257) * 6, y + Math.sin(k * 1.257) * 5, 5, 4, col);
        ell(c, x, y, 3, 3, '#e08a1c');
      }
      for (let i = 0; i < 60; i++) ell(c, r() * WORLD_W, 60 + r() * 360, 40 + r() * 80, 8 + r() * 12, 'rgba(255,246,160,.14)');
    },
    front(c, w) {
      const r = seeded(3);
      for (let i = 0; i < 90; i++) {
        const x = (i / 90) * w;
        const edge = Math.abs(x / w - 0.5) * 2;
        leaf(c, x, -14, (70 + edge * edge * 130) * (0.7 + r() * 0.5), 20, Math.PI / 2 + (r() - 0.5) * 1.2, mix('#0d3a2f', '#1f6a45', r()));
      }
    },
  },
  city: {
    dust: 0xffe0b0,
    haze: 0xffb27a,
    bits: [0xd9c6d6, 0xfff0d0],
    far(c) {
      const r = seeded(21);
      c.fillStyle = vgrad(c, 0, 700, '#3a3578', '#a34f8c', '#ff8a6b', '#ffd58a');
      c.fillRect(0, 0, FAR.w, H);
      glow(c, 1200, 520, 640, '#fff0b8', 0.9);
      ell(c, 1200, 520, 120, 120, '#fff3c4');
      for (let i = 0; i < 16; i++) ell(c, r() * FAR.w, 90 + r() * 260, 120 + r() * 200, 9 + r() * 14, 'rgba(255,190,170,.35)');
      for (const [col, lo, hi] of [['#b0617f', 250, 430], ['#7d4a80', 170, 360]] as const) {
        let x = -20;
        while (x < FAR.w) {
          const w = 80 + r() * 110;
          const h = lo + r() * (hi - lo);
          c.fillStyle = col;
          c.fillRect(x, 720 - h, w, h);
          if (r() < 0.35) line(c, [[x + w / 2, 720 - h], [x + w / 2, 670 - h]], col, 6);
          for (let k = 0; k < 14; k++) if (r() < 0.6) box(c, x + 12 + Math.floor(r() * ((w - 30) / 20)) * 20, 734 - h + Math.floor(r() * 9) * 24, 9, 13, 1, 'rgba(255,226,150,.75)');
          x += w + r() * 18;
        }
      }
    },
    mid(c) {
      const r = seeded(33);
      const names = ['BAKERY', 'TOYS', 'BOOKS', 'CAFE', 'RECORDS', 'FLOWERS', 'PIZZA', 'CINEMA', 'BIKES', 'TEA'];
      const cols = ['#e2725b', '#3f88a5', '#d9a441', '#7e5aa0', '#4a9a78', '#c4587e'];
      let x = 0;
      for (let i = 0; x < MID.w; i++) {
        const w = 300 + r() * 80;
        const top = 60 + r() * 150;
        const col = cols[i % cols.length];
        c.fillStyle = vgrad(c, top, 720, lighter(col, 0.12), darker(col, 0.28));
        c.fillRect(x, top, w, 720 - top);
        box(c, x - 6, top - 16, w + 12, 28, 4, darker(col, 0.35));
        const n = 3;
        for (let row = 0; top + 46 + row * 112 < 400; row++)
          for (let k = 0; k < n; k++) {
            const wx = x + (w / n) * k + w / n / 2 - 30;
            const wy = top + 40 + row * 112;
            const lit = r() < 0.55;
            box(c, wx - 6, wy - 6, 72, 92, [30, 30, 4, 4], darker(col, 0.32));
            box(c, wx, wy, 60, 80, [26, 26, 2, 2], lit ? vgrad(c, wy, wy + 80, '#fff0b5', '#ffb765') : vgrad(c, wy, wy + 80, '#8d7fb0', '#4a4578'));
            line(c, [[wx + 30, wy], [wx + 30, wy + 80]], darker(col, 0.32), 5);
            box(c, wx - 10, wy + 82, 80, 11, 3, lighter(col, 0.3));
          }
        // Shop front
        box(c, x + 14, 484, w - 28, 200, 6, darker(col, 0.5));
        box(c, x + 26, 522, w * 0.56, 142, 4, vgrad(c, 520, 670, '#fff3c0', '#ffbe6e'));
        for (let k = 0; k < 4; k++) box(c, x + 40 + k * 42, 616 - r() * 30, 30, 48, 5, cols[(i + k + 1) % 6]);
        box(c, x + w * 0.68, 526, w * 0.23, 158, 4, darker(col, 0.62));
        box(c, x + w * 0.705, 540, w * 0.18, 80, 4, '#ffd99a');
        for (let k = 0; k < 8; k++) box(c, x + 8 + (k * (w - 16)) / 8, 482, (w - 16) / 8, 44, [0, 0, 18, 18], k % 2 ? '#fff6e8' : lighter(col, 0.1));
        box(c, x + 24, 428, w - 48, 48, 8, '#2b2347');
        sign(c, names[i % names.length], x + w / 2, 453, 34, '#ffe7a6');
        x += w + 4;
      }
      box(c, 0, 684, MID.w, 60, 0, '#8d7a94');
      // People strolling home: far away, out of harm's reach
      for (let i = 0; i < 26; i++) {
        const px = 60 + r() * (MID.w - 120);
        const shirt = ['#ff6b5e', '#4fc3d9', '#ffd15c', '#8a7bf0', '#5fc68a', '#ffffff'][i % 6];
        const skin = ['#f2c39b', '#a86b45', '#7a4a30', '#dca077'][i % 4];
        const s = 0.88 + r() * 0.2;
        c.save();
        c.translate(px, 641);
        c.scale(r() < 0.5 ? -s : s, s);
        line(c, [[-6, -44], [-16, 0]], '#2f2b4d', 13);
        line(c, [[4, -44], [14, 0]], '#3c3764', 13);
        box(c, -19, -102, 38, 62, 16, shirt);
        line(c, [[0, -90], [18, -60]], darker(shirt, 0.18), 11);
        ell(c, 0, -120, 17, 18, skin);
        blob(c, [[-19, -118], [-16, -144], [10, -144], [18, -128], [-2, -130]], ['#2b1c18', '#6b3a1e', '#d9a34a'][i % 3]);
        if (i % 3 === 0) box(c, 12, -62, 24, 30, 4, '#c98b52');
        c.restore();
      }
    },
    ground(c) {
      const r = seeded(40);
      const gh = H - HORIZON;
      c.fillStyle = vgrad(c, 0, 130, '#b89aa0', '#d4b2a8');
      c.fillRect(0, 0, WORLD_W, 130);
      for (let x = 0; x < WORLD_W; x += 92) line(c, [[x, 40], [x - 26, 124]], 'rgba(90,60,90,.3)', 3);
      line(c, [[0, 80], [WORLD_W, 80]], 'rgba(90,60,90,.3)', 3);
      box(c, 0, 124, WORLD_W, 20, 0, '#eccdb6');
      box(c, 0, 142, WORLD_W, 14, 0, '#7d6580');
      c.fillStyle = vgrad(c, 156, gh, '#5b5277', '#463f63', '#2b2745');
      c.fillRect(0, 156, WORLD_W, gh);
      for (let i = 0; i < 1300; i++) ell(c, r() * WORLD_W, 160 + r() * 280, 2, 1.5, r() < 0.5 ? 'rgba(255,220,200,.18)' : 'rgba(10,8,30,.3)');
      for (let x = 60; x < WORLD_W; x += 250) poly(c, [[x + 12, 286], [x + 142, 286], [x + 130, 302], [x, 302]], '#ffd98a');
      for (let i = 0; i < 20; i++) ell(c, r() * WORLD_W, 190 + r() * 210, 70 + r() * 130, 8 + r() * 14, 'rgba(255,160,120,.13)');
      for (const mx of [700, 2150, 3150]) {
        ell(c, mx, 372, 60, 19, '#38325a', '#6f6690', 6);
        for (let k = -2; k < 3; k++) line(c, [[mx + k * 18, 361], [mx + k * 20, 383]], '#6f6690', 4);
      }
    },
    front(c, w) {
      const n = 26;
      c.beginPath();
      c.moveTo(0, 6);
      for (let i = 0; i < 4; i++) c.quadraticCurveTo((w / 4) * (i + 0.5), 96, (w / 4) * (i + 1), 6);
      c.strokeStyle = '#241c3d';
      c.lineWidth = 5;
      c.stroke();
      for (let i = 1; i < n; i++) {
        const t = ((i / n) * 4) % 1;
        const y = 6 + 180 * t * (1 - t);
        const col = ['#ffd15c', '#ff7a6b', '#6fe0c8', '#ff9ecf'][i % 4];
        glow(c, (i / n) * w, y + 16, 42, col, 0.6);
        ell(c, (i / n) * w, y + 14, 9, 12, lighter(col, 0.4));
      }
    },
  },
  kitchen: {
    dust: 0xfff1cf,
    haze: 0xffd9a0,
    bits: [0xffe7b8, 0xffffff],
    far(c) {
      c.fillStyle = vgrad(c, 0, 700, '#2c4a6b', '#3f6a80');
      c.fillRect(0, 0, FAR.w, H);
      for (let y = 0; y < 720; y += 92)
        for (let x = 0; x < FAR.w; x += 130) {
          const k = ((x * 7 + y * 13) % 5) / 5;
          box(c, x + ((y / 92) % 2) * 65 - 65, y, 122, 84, 8, mix('#3b6680', '#4f8296', k));
          box(c, x + ((y / 92) % 2) * 65 - 59, y + 5, 110, 9, 4, 'rgba(255,255,255,.1)');
        }
      for (const wx of [620, 1900]) {
        box(c, wx - 22, 58, 544, 452, 14, '#f3e2c8');
        c.save();
        c.beginPath();
        c.rect(wx, 80, 500, 408);
        c.clip();
        c.fillStyle = vgrad(c, 80, 490, '#0e1440', '#2e3a86', '#7d6bb8');
        c.fillRect(wx, 80, 500, 410);
        const r = seeded(wx);
        for (let i = 0; i < 70; i++) ell(c, wx + r() * 500, 80 + r() * 300, 1 + r() * 2, 1 + r() * 2, 'rgba(255,255,255,.85)');
        glow(c, wx + 350, 190, 190, '#fff6cf', 0.6);
        ell(c, wx + 350, 190, 52, 52, '#fff8dc');
        ell(c, wx + 368, 180, 10, 9, '#ecdca8');
        ell(c, wx + 338, 206, 8, 7, '#ecdca8');
        for (let i = 0; i < 7; i++) box(c, wx + i * 76, 430 - (i % 3) * 34, 66, 200, 4, '#1a1c4a');
        c.restore();
        box(c, wx + 242, 80, 16, 408, 0, '#f3e2c8');
        box(c, wx, 276, 500, 14, 0, '#f3e2c8');
        for (const s of [0, 1]) blob(c, s ? [[wx + 530, 40], [wx + 390, 40], [wx + 470, 250], [wx + 440, 500], [wx + 530, 500]] : [[wx - 30, 40], [wx + 110, 40], [wx + 30, 250], [wx + 60, 500], [wx - 30, 500]], hgrad(c, wx - 30, wx + 530, '#ff8a70', '#ffb39a', '#ff8a70'));
        glow(c, wx + 250, 330, 520, '#9fb4ff', 0.18);
      }
    },
    mid(c) {
      const r = seeded(52);
      for (let x = 60; x < MID.w; x += 1130) {
        // Shelf with crockery
        box(c, x, 268, 640, 26, 6, '#8d5b38');
        box(c, x, 268, 640, 9, 5, '#c08a58');
        for (const b of [70, 560]) poly(c, [[x + b, 294], [x + b + 22, 294], [x + b, 350]], '#6b4128');
        let px = x + 30;
        for (let i = 0; px < x + 570; i++) {
          const col = ['#ff8f7d', '#ffd15c', '#6fd0c0', '#f7f0e6', '#8fa8f0'][Math.floor(r() * 5)];
          if (i % 3 === 0) {
            ell(c, px + 50, 216, 52, 52, col, darker(col, 0.25), 4);
            ell(c, px + 50, 216, 31, 31, null, 'rgba(255,255,255,.55)', 5);
            px += 118;
          } else if (i % 3 === 1) {
            ell(c, px + 66, 236, 16, 18, null, col, 9);
            box(c, px, 204, 64, 64, [6, 6, 20, 20], vgrad(c, 204, 268, lighter(col, 0.2), darker(col, 0.15)));
            px += 96;
          } else {
            box(c, px, 158, 62, 110, 14, vgrad(c, 158, 268, lighter(col, 0.2), darker(col, 0.2)));
            box(c, px + 6, 140, 50, 24, 7, '#8d5b38');
            px += 78;
          }
        }
        // Hanging pans and spoons
        line(c, [[x + 700, 70], [x + 1080, 70]], '#d9a05a', 13);
        for (let i = 0; i < 4; i++) {
          const hx = x + 745 + i * 94;
          line(c, [[hx, 74], [hx, 184]], '#c9d3e2', 9);
          if (i % 2) ell(c, hx, 236, 25, 40, '#d9dfe9');
          else {
            ell(c, hx, 240, 52, 52, '#d97b4a', '#8a4526', 6);
            ell(c, hx, 240, 34, 34, '#e99a68');
          }
        }
        // Lamp light
        glow(c, x + 900, 480, 460, '#ffcf8a', 0.3);
      }
      box(c, 0, 648, MID.w, 90, 0, vgrad(c, 648, 738, '#7a5136', '#5a3a2a'));
      box(c, 0, 640, MID.w, 16, 4, '#a87650');
    },
    ground(c) {
      const r = seeded(60);
      const gh = H - HORIZON;
      c.fillStyle = vgrad(c, 0, gh, '#c98d5a', '#e0a76c', '#b87643', '#6f4028');
      c.fillRect(0, 0, WORLD_W, gh);
      const rows = [0, 62, 138, 226, 328, 440];
      rows.forEach((y, i) => {
        line(c, [[0, y], [WORLD_W, y]], 'rgba(80,38,20,.4)', 3 + i);
        for (let x = (i % 2) * 260; x < WORLD_W; x += 560) line(c, [[x, y], [x - 6, rows[i + 1] ?? gh]], 'rgba(80,38,20,.4)', 4);
      });
      for (let i = 0; i < 260; i++) {
        const [x, y] = [r() * WORLD_W, r() * gh];
        curve(c, x, y, x + 80, y + (r() - 0.5) * 14, x + 120 + r() * 140, y, 'rgba(100,52,26,.22)', 2 + r() * 2);
      }
      // Gingham cloth and crumbs
      for (const cx of [420, 1900, 3000]) {
        c.save();
        poly(c, [[cx, 110], [cx + 520, 110], [cx + 600, 350], [cx - 80, 350]], '#fff4ea');
        c.clip();
        for (let k = -2; k < 13; k++) poly(c, [[cx + k * 52, 110], [cx + 26 + k * 52, 110], [cx + 26 - 80 + k * 66, 350], [cx - 80 + k * 66, 350]], alpha('#e8604f', 0.42));
        for (let k = 0; k < 4; k++) box(c, cx - 100, 128 + k * 60, 800, 30, 0, alpha('#e8604f', 0.42));
        c.restore();
      }
      for (let i = 0; i < 110; i++) ell(c, r() * WORLD_W, 40 + r() * 380, 3 + r() * 6, 2 + r() * 4, mix('#8a4d20', '#f6cf8c', r()));
      for (let i = 0; i < 18; i++) ell(c, r() * WORLD_W, 60 + r() * 340, 120 + r() * 150, 14 + r() * 16, 'rgba(255,235,190,.13)');
    },
    front(c, w) {
      for (let i = 0; i < 3; i++) {
        const x = w * (0.16 + i * 0.34);
        glow(c, x, 60, 230, '#ffd58a', 0.5);
        line(c, [[x, -10], [x, 18]], '#2a1c20', 8);
        poly(c, [[x - 26, 14], [x + 26, 14], [x + 84, 74], [x - 84, 74]], '#e5604d');
        ell(c, x, 74, 84, 13, '#fff0c0');
      }
    },
  },
  football: {
    dust: 0xffffff,
    haze: 0xfff6d0,
    bits: [0xb5ec7a, 0x4fb84a, 0xffffff],
    far(c) {
      const r = seeded(71);
      c.fillStyle = vgrad(c, 0, 640, '#2f8fe0', '#86ccf5', '#e4f6ff');
      c.fillRect(0, 0, FAR.w, H);
      glow(c, 900, 130, 480, '#fffbe0', 0.9);
      for (let i = 0; i < 13; i++) {
        const [x, y, s] = [i * 240 + r() * 90, 80 + r() * 190, 0.6 + r() * 0.7];
        for (const [dx, dy, k] of [[-70, 12, 44], [-20, -14, 58], [44, -4, 50], [92, 14, 36]]) ell(c, x + dx * s, y + dy * s, k * s * 1.25, k * s * 0.8, 'rgba(255,255,255,.85)');
      }
      // Far side of the stadium
      blob(c, [[-200, 760], [-200, 330], [700, 290], [1500, 280], [2300, 290], [3200, 330], [3200, 760]], '#7fa6cf');
      box(c, 0, 330, FAR.w, 16, 0, '#a9c6e4');
      for (let i = 0; i < 9; i++) {
        const x = 130 + i * 350;
        line(c, [[x, 700], [x, 110]], '#6b8db5', 15);
        box(c, x - 74, 62, 148, 76, 10, '#5b7ba3');
        for (let k = 0; k < 8; k++) ell(c, x - 51 + (k % 4) * 34, 83 + Math.floor(k / 4) * 34, 12, 12, '#fffde8');
      }
    },
    mid(c) {
      const r = seeded(77);
      const top = 236;
      c.fillStyle = vgrad(c, top, 640, '#4a5f94', '#33446f');
      c.fillRect(0, top, MID.w, 420);
      // Roof with flags
      box(c, 0, top - 44, MID.w, 50, 0, vgrad(c, top - 44, top + 6, '#f4f7fc', '#b9c8e0'));
      for (let x = 60; x < MID.w; x += 230) {
        line(c, [[x, top - 40], [x, top - 150]], '#dfe7f5', 7);
        blob(c, [[x + 2, top - 150], [x + 50, top - 158], [x + 96, top - 142], [x + 92, top - 98], [x + 46, top - 108], [x + 2, top - 96]], ['#f0483e', '#ffc13d', '#38c172', '#3f6fd8'][Math.floor(x / 230) % 4]);
      }
      // A cheering crowd, far up in the stands
      const shirts = ['#f0483e', '#ffc13d', '#ffffff', '#3fa7ff', '#38c172', '#ff8f4a', '#b48cff'];
      const skins = ['#f2c39b', '#a86b45', '#7a4a30', '#dca077'];
      for (let row = 0; row < 8; row++) {
        const y = top + 44 + row * 41;
        box(c, 0, y + 15, MID.w, 9, 0, 'rgba(20,28,60,.35)');
        for (let x = 12 + (row % 2) * 15; x < MID.w; x += 31) {
          if (r() < 0.1 || x % 850 < 46) continue;
          const col = shirts[Math.floor(r() * 7)];
          const skin = skins[Math.floor(r() * 4)];
          const up = r() < 0.2 ? 6 : 0;
          if (up) for (const s of [-1, 1]) line(c, [[x + s * 8, y - 2], [x + s * 13, y - 25]], skin, 5);
          box(c, x - 11, y - 7 - up, 22, 26, 8, col);
          ell(c, x, y - 15 - up, 8, 9, skin);
          ell(c, x, y - 20 - up, 8, 5, ['#2b1c18', '#5b3520', '#d9a34a'][Math.floor(r() * 3)]);
        }
      }
      // A light haze keeps the crowd behind the action
      box(c, 0, top, MID.w, 420, 0, 'rgba(74,95,148,.42)');
      for (let x = 0; x < MID.w; x += 850) box(c, x + 4, top + 6, 44, 370, 0, '#7f92c0');
      box(c, 0, top + 4, MID.w, 26, 0, 'rgba(10,16,44,.35)');
      // Boards along the pitch
      const ads = [['PAW COLA', '#f0483e'], ['FAIR PLAY', '#38c172'], ['SNACK TIME', '#ff8f4a'], ['CUP FINAL', '#3f6fd8']];
      for (let i = 0; i * 340 < MID.w; i++) {
        box(c, i * 340, 574, 334, 72, 6, ads[i % 4][1]);
        box(c, i * 340, 574, 334, 9, 4, 'rgba(255,255,255,.4)');
        sign(c, ads[i % 4][0], i * 340 + 167, 613, 42, '#ffffff');
      }
      // Goals
      for (const gx of [560, 2420]) {
        for (let k = 0; k <= 16; k++) line(c, [[gx + k * 27, 428], [gx + k * 27, 648]], 'rgba(255,255,255,.4)', 2);
        for (let k = 0; k <= 8; k++) line(c, [[gx, 428 + k * 27], [gx + 432, 428 + k * 27]], 'rgba(255,255,255,.4)', 2);
        line(c, [[gx, 652], [gx, 424], [gx + 432, 424], [gx + 432, 652]], '#ffffff', 14);
      }
    },
    ground(c) {
      const r = seeded(83);
      const gh = H - HORIZON;
      c.fillStyle = vgrad(c, 0, gh, '#4fb84a', '#3fa443', '#237537');
      c.fillRect(0, 0, WORLD_W, gh);
      // Mown stripes, leaning away from the middle
      for (let i = -10; i < 11; i += 2) {
        const mid = WORLD_W / 2;
        poly(c, [[mid + i * 170, 0], [mid + (i + 1) * 170, 0], [mid + (i + 1) * 262, gh], [mid + i * 262, gh]], 'rgba(200,255,150,.17)');
      }
      line(c, [[0, 34], [WORLD_W, 34]], '#f4fff0', 9);
      line(c, [[WORLD_W / 2, 34], [WORLD_W / 2, gh]], '#f4fff0', 13);
      ell(c, WORLD_W / 2, 230, 470, 128, null, '#f4fff0', 12);
      ell(c, WORLD_W / 2, 230, 24, 9, '#f4fff0');
      for (const s of [-1, 1]) {
        const x = WORLD_W / 2 + s * 1240;
        line(c, [[x - 380, 34], [x - 440, 200], [x + 440, 200], [x + 380, 34]], '#f4fff0', 10);
        ell(c, x, 140, 17, 6, '#f4fff0');
      }
      for (let i = 0; i < 1000; i++) {
        const [x, y] = [r() * WORLD_W, 6 + r() * 425];
        leaf(c, x, y, 13 + y / 26, 3, -Math.PI / 2 + (r() - 0.5), mix('#237537', '#b5ec7a', r()), false);
      }
      for (let i = 0; i < 260; i++) box(c, r() * WORLD_W, 20 + r() * 400, 9, 5, 1, ['#f0483e', '#ffc13d', '#ffffff', '#3fa7ff'][i % 4]);
    },
    front(c, w) {
      const cols = ['#f0483e', '#ffc13d', '#38c172', '#3f6fd8', '#ffffff'];
      for (let s = 0; s < 4; s++) {
        const at = (t: number) => [(s + t) * (w / 4), 4 + 200 * t * (1 - t)];
        line(c, Array.from({ length: 21 }, (_, i) => at(i / 20)), '#23305c', 5);
        for (let i = 0; i < 11; i++) {
          const a = at((i + 0.1) / 11);
          const b = at((i + 0.86) / 11);
          poly(c, [a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 52]], cols[(i + s) % 5]);
        }
      }
    },
  },
};

for (const p of PLACES) BACKDROPS[p.id] = p.backdrop;

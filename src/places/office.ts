import { box, curve, ell, foliage, glow, hgrad, leaf, line, poly, sign, vgrad } from '../art/paint';
import { wheel } from '../art/shared';
import { seeded } from '../game/world';
import { books, lamps, lightPools, shade, specks, windowPane } from './kit';
import { place } from './place';

export const office = place({
  id: 'office',
  name: 'Overtime Office',
  tagline: 'Printers, plants and paperwork',
  air: 'room',
  species: [
    ['Intern Impala', 'S', 'Runs for coffee. Runs for everything.', '#d59a5e #7a4a22 #fff2dc #3f88c5', 'horn stub plain none'],
    ['Memo Mole', 'B', 'Leaves notes about where it is not.', '#6b6070 #332c38 #e8dce0 #ffd15c', 'none thin plain glasses'],
    ['Coffee Koala', 'G', 'Asleep without coffee, unstoppable with it.', '#b09a8c #5e4a40 #f6ece2 #7a4a2a', 'round none plain none'],
    ['Printer Porcupine', 'T', 'Jams on purpose.', '#8c7a6c #42352c #f0e2d2 #e8574a', 'small stub spikes none'],
    ['Deadline Dog', 'S', 'Always late, always fast.', '#c4864a #5e3614 #ffedd2 #e8574a', 'floppy thin face scarf'],
    ['Meeting Marmot', 'T', 'Could have been an email.', '#b5854e #5a3a1a #f7e4c4 #4fa36c', 'small bushy mask bow'],
    ['Auditor Lynx', 'B', 'Counts your darts before you do.', '#8f8fa6 #3f3f58 #f0f0f8 #2a2440', 'cat bushy stripes glasses'],
    ['The Big Boss', 'L', 'Owns the building. Hides in it anyway.', '#5d6b86 #232a3d #e6ebf5 #d9a441', 'round stub patch tophat'],
  ],
  covers: [
    ['desk', 430, 250, 'top', 'text'],
    ['printer', 310, 300, 'side'],
    ['cabinet', 230, 390, 'side'],
    ['chair', 270, 330, 'side'],
    ['boxes', 330, 270, 'top', 'text'],
    ['plant', 290, 370, 'side'],
  ],
  water: ['cooler', 270, 270, -124, -14],
  food: ['pizza', 220, 100, -104, -6],
  props: {
    desk(c, w, h) {
      box(c, 24, 86, w - 48, h - 88, 6, vgrad(c, 86, h, '#8a96b0', '#4d5872'));
      box(c, 0, 74, w, 28, 8, vgrad(c, 74, 102, '#f0d2a0', '#c0935a'));
      box(c, 150, -34, 170, 94, 10, '#2a2f45');
      box(c, 160, -25, 150, 72, 4, vgrad(c, -25, 47, '#5fc3e8', '#3a6fd8'));
      box(c, 222, 58, 26, 18, 0, '#2a2f45');
      for (let i = 0; i < 5; i++) box(c, 40, 62 - i * 11, 86, 9, 2, i % 2 ? '#ffffff' : '#e8e2d0');
      box(c, 352, 38, 38, 38, 7, '#e8574a');
      ell(c, 392, 56, 10, 12, null, '#e8574a', 6);
      sign(c, 'BUSY', w / 2, 172, 50, 'rgba(255,255,255,.5)');
    },
    printer(c, w, h) {
      box(c, 34, 0, w - 68, 60, 8, '#ffffff', '#c3cad6', 4);
      box(c, 0, 44, w, 116, 18, vgrad(c, 44, 160, '#eef2f7', '#b9c3d1'));
      box(c, 14, 150, w - 28, h - 152, 10, vgrad(c, 150, h, '#8d99ad', '#56617a'));
      box(c, w - 108, 66, 78, 46, 6, '#2a2f45');
      box(c, w - 100, 74, 40, 28, 3, '#6fe0c0');
      ell(c, w - 44, 88, 8, 8, '#ff6b5e');
      box(c, 24, 126, w * 0.5, 12, 6, '#5d6878');
      poly(c, [[40, 130], [150, 130], [166, 172], [24, 172]], '#ffffff');
      for (const y of [192, 242]) box(c, 34, y, w - 68, 38, 6, null, 'rgba(20,30,60,.35)', 4);
    },
    cabinet(c, w, h) {
      box(c, 0, 4, w, h - 6, 10, hgrad(c, 0, w, '#a3b0c6', '#7d8ba5', '#56627c'));
      for (let i = 0; i < 4; i++) {
        const y = 16 + i * 93;
        box(c, 14, y, w - 28, 82, 6, 'rgba(255,255,255,.16)', 'rgba(20,30,60,.35)', 4);
        box(c, w / 2 - 34, y + 48, 68, 12, 6, '#e8eef5');
        box(c, w / 2 - 26, y + 14, 52, 22, 3, '#fff6d8');
      }
      box(c, 24, 72, 64, 32, 2, '#ffffff');
    },
    chair(c, w, h) {
      box(c, 24, 0, w - 48, 220, 50, vgrad(c, 0, 220, '#3f88c5', '#24547f'));
      box(c, 48, 24, w - 96, 140, 34, 'rgba(255,255,255,.13)');
      for (const x of [2, w - 36]) box(c, x, 128, 34, 74, 15, '#2a2f45');
      box(c, 6, 190, w - 12, 62, 28, vgrad(c, 190, 252, '#4f9ad6', '#24547f'));
      box(c, 40, 244, w - 80, 58, 14, '#2a2f45');
      box(c, 14, h - 42, w - 28, 24, 12, '#3a4058');
      for (const x of [34, w / 2, w - 34]) wheel(c, x, h - 16, 16);
    },
    boxes(c) {
      for (const [x, y, bw, bh, col] of [[6, 118, 170, 152, '#d9a566'], [168, 132, 158, 138, '#c98f50'], [64, 8, 190, 124, '#e3b57a']] as const) {
        box(c, x, y, bw, bh, 6, vgrad(c, y, y + bh, col, '#a8713a'), '#7a4c20', 4);
        box(c, x + bw / 2 - 15, y, 30, bh, 0, 'rgba(255,240,200,.5)');
      }
      sign(c, 'FILES', 160, 78, 44, '#7a4c20');
    },
    plant(c, w, h, r) {
      foliage(c, r, w / 2, 170, 140, 150, '#4fa86a', 110);
      for (let i = 0; i < 24; i++) leaf(c, w / 2, 250, 170 + r() * 60, 34, -Math.PI * (0.1 + 0.8 * (i / 23)), i % 2 ? '#5fc07a' : '#2f8a55');
      poly(c, [[36, 226], [w - 36, 226], [w - 62, h], [62, h]], hgrad(c, 36, w - 36, '#ffffff', '#d5dce6', '#a3aebf'));
      box(c, 24, 214, w - 48, 32, 12, '#ffffff');
    },
    cooler(c, w, h) {
      ell(c, w * 0.36, h - 20, w * 0.34, 18, vgrad(c, h - 38, h, '#3f9fd8', '#a5e8fb'));
      const x = w - 72;
      box(c, x - 58, 0, 116, 124, [36, 36, 20, 20], hgrad(c, x - 58, x + 58, '#a5e4fa', '#5fb8e8'));
      for (const [dx, y, s] of [[-20, 50, 9], [16, 74, 7], [-6, 90, 5]]) ell(c, x + dx, y, s, s, 'rgba(255,255,255,.7)');
      box(c, x - 64, 114, 128, h - 122, 12, hgrad(c, x - 64, x + 64, '#ffffff', '#c3cedb'));
      box(c, x - 36, 146, 72, 50, 8, '#5d6878');
      ell(c, x - 14, 160, 8, 8, '#ff6b5e');
      ell(c, x + 14, 160, 8, 8, '#4fc3f0');
      curve(c, x - 36, 190, x - 84, 190, x - 92, h - 22, '#9be4fa', 9);
    },
    pizza(c, w, h) {
      poly(c, [[14, 44], [w - 14, 44], [w - 34, 0], [34, 0]], '#f0dcb8', '#b9803c', 4);
      box(c, 0, 42, w, h - 44, 8, '#e3c08a', '#a8713a', 4);
      ell(c, w / 2, 48, 88, 18, '#e0a24a');
      ell(c, w / 2, 46, 76, 13, '#ffd15c');
      for (const dx of [-46, -14, 22, 52]) ell(c, w / 2 + dx, 46, 13, 5, '#d9402f');
      sign(c, 'PIZZA', w / 2, 78, 26, '#a8432f');
    },
  },
  backdrop: {
    dust: 0xfff0c0,
    haze: 0xffc890,
    bits: [0xffffff, 0xd9a566],
    far(c) {
      c.fillStyle = vgrad(c, 0, 700, '#3b4a78', '#566a9c');
      c.fillRect(0, 0, 3000, 760);
      for (let i = 0; i < 6; i++) {
        const x = 40 + i * 500;
        windowPane(c, x, 70, 420, 440, ['#2a2f6e', '#8a5a9c', '#ff9d7a', '#ffd9a0'], '#dfe6f2', () => {
          const r = seeded(140 + i);
          glow(c, x + 300, 420, 260, '#ffe0a0', 0.8);
          for (let k = 0; k < 8; k++) {
            const bh = 90 + r() * 230;
            box(c, x + k * 56, 510 - bh, 50, bh, 2, k % 2 ? '#3a3568' : '#4c4480');
            for (let q = 0; q < 14; q++) if (r() < 0.55) box(c, x + k * 56 + 8 + (q % 2) * 20, 526 - bh + Math.floor(q / 2) * 34, 12, 16, 1, '#ffd98a');
          }
        });
      }
    },
    mid(c) {
      const r = seeded(142);
      const cols = ['#ff8a5c', '#36b3a4', '#ffd15c', '#8a7bf0'];
      for (let i = 0; i < 8; i++) {
        const x = 20 + i * 440;
        // Cubicle wall with notes, a clock and folders
        box(c, x, 420, 380, 232, 8, vgrad(c, 420, 652, '#a7b4cc', '#7f8eab'));
        box(c, x, 412, 380, 18, 6, '#e8eef6');
        box(c, x + 24, 452, 150, 96, 4, '#d9a566', '#8a5a2a', 5);
        for (let k = 0; k < 6; k++) box(c, x + 34 + (k % 3) * 46, 462 + Math.floor(k / 3) * 42, 36, 32, 2, ['#fff3a8', '#ffb8d0', '#b8f0d0'][Math.floor(r() * 3)]);
        if (i % 3 === 1) {
          line(c, [[x + 230, 586], [x + 230, 470]], '#6b7a94', 8);
          line(c, [[x + 200, 456], [x + 226, 470], [x + 270, 440]], '#6b7a94', 8);
          glow(c, x + 280, 470, 90, '#fff0b0', 0.7);
          poly(c, [[x + 256, 430], [x + 296, 420], [x + 312, 462], [x + 262, 470]], '#ffd15c');
        } else if (i % 3 === 2) {
          ell(c, x + 284, 500, 44, 44, '#ffffff', '#3a4058', 8);
          line(c, [[x + 284, 500], [x + 284, 470]], '#3a4058', 6);
          line(c, [[x + 284, 500], [x + 306, 510]], '#3a4058', 6);
        } else books(c, r, x + 200, 588, 160, 90, cols);
        box(c, x + 190, 586, 180, 14, 4, '#e3c08a');
      }
      box(c, 0, 640, 3400, 12, 0, '#3a4668');
    },
    ground(c) {
      const r = seeded(143);
      c.fillStyle = vgrad(c, 0, 440, '#5a6f9e', '#475a86', '#2b385c');
      c.fillRect(0, 0, 3600, 440);
      for (const y of [44, 104, 184, 290]) line(c, [[0, y], [3600, y]], 'rgba(20,28,60,.25)', 4);
      for (let i = -10; i < 24; i++) line(c, [[1800 + (i - 7) * 230, 0], [1800 + (i - 7) * 400, 440]], 'rgba(20,28,60,.25)', 4);
      specks(c, r, 700, ['#7f93c0', '#33426e', '#a3b3d6'], 4);
      for (let i = 0; i < 12; i++) {
        const [x, y] = [r() * 3500, 50 + r() * 340];
        poly(c, [[x, y], [x + 60, y - 8], [x + 76, y + 16], [x + 14, y + 26]], 'rgba(255,255,255,.75)');
      }
      lightPools(c, r, 16, 'rgba(255,220,160,.16)');
      shade(c);
    },
    front(c, w) {
      lamps(c, w, '#ff8a5c', 5);
    },
  },
});

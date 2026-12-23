import { alpha, ball, blob, box, curve, ell, glow, hgrad, leaf, line, mix, poly, vgrad, type Ctx } from '../art/paint';
import { seeded } from '../game/world';
import { bunting, hills, lightPools, planks, specks, stars } from './kit';
import { place } from './place';

function fir(c: Ctx, x: number, y: number, s: number, col: string) {
  box(c, x - 9 * s, y - 34 * s, 18 * s, 36 * s, 0, '#5a3a2a');
  for (let i = 0; i < 4; i++) {
    const top = y - (240 - i * 48) * s;
    const half = (40 + i * 21) * s;
    poly(c, [[x, top], [x + half, top + 88 * s], [x - half, top + 88 * s]], mix(col, '#0d2a3a', (3 - i) * 0.05));
    poly(c, [[x, top], [x + half * 0.5, top + 42 * s], [x + 8 * s, top + 34 * s], [x - 12 * s, top + 50 * s], [x - half * 0.5, top + 42 * s]], '#f2faff');
  }
}
const cap = (c: Ctx, x: number, y: number, w: number, d = 26) =>
  blob(c, [[x - 8, y + d * 0.6], [x + w * 0.1, y - d * 0.4], [x + w * 0.5, y - d * 0.75], [x + w * 0.9, y - d * 0.4], [x + w + 8, y + d * 0.6], [x + w * 0.8, y + d * 0.7], [x + w * 0.6, y + d * 0.35], [x + w * 0.35, y + d * 0.8], [x + w * 0.18, y + d * 0.4]], '#f8fdff');

export const snow = place({
  id: 'snow',
  name: 'Frosty Village',
  tagline: 'Igloos, sleds and snowmen',
  air: 'wind',
  species: [
    ['Snowball Stoat', 'S', 'Throws first, runs second.', '#ffffff #7a8ca8 #e8f2fc #e8433f', 'small thin plain scarf'],
    ['Mitten Kitten', 'G', 'Lost one mitten. Suspects you.', '#b9c6d8 #5a6b84 #ffffff #ff6fae', 'cat curl face beanie'],
    ['Husky Hustler', 'S', 'Pulls sleds for fun.', '#7d8ea6 #2c3a50 #ffffff #4fb4e8', 'fox bushy mask none'],
    ['Icicle Ibex', 'T', 'Stands where nobody can stand.', '#c9bfae #5e5446 #ffffff #8fd4f0', 'horn stub plain scarf'],
    ['Polar Puff', 'T', 'Looks like a snowdrift. Bites like one too.', '#f6fbff #8aa0b8 #dcecf8 #36b37e', 'round stub plain beanie'],
    ['Skiing Sable', 'S', 'Has never used the brakes.', '#6b4a38 #2c1a12 #f0dcc8 #ff8a3c', 'small bushy face goggles'],
    ['Aurora Arctic Fox', 'B', 'Leaves no tracks at all.', '#dfeaf8 #6a7fa8 #ffffff #6fe0c0', 'fox bushy plain bow'],
    ['Blizzard King', 'L', 'Winter is its idea.', '#a9c8ec #35507e #f4faff #9ff0ff', 'cat bushy stripes crown'],
  ],
  covers: [
    ['snowman', 270, 350, 'side'],
    ['igloo', 400, 240, 'top'],
    ['fir', 390, 640, 'side'],
    ['sled', 400, 230, 'top'],
    ['logs', 360, 225, 'top'],
    ['gifts', 310, 290, 'side'],
  ],
  water: ['hole', 340, 96, -66, -58],
  food: ['cocoa', 200, 120, -98, -8],
  props: {
    snowman(c, w, h) {
      const g = (y: number, r: number) => ball(c, w / 2, y, r * 1.2, '#dcebf8');
      ell(c, w / 2, h - 88, 126, 92, g(h - 88, 126));
      ell(c, w / 2, h - 196, 92, 78, g(h - 196, 92));
      line(c, [[50, h - 210], [-6, h - 262]], '#6b4326', 9);
      line(c, [[w - 50, h - 210], [w + 6, h - 256]], '#6b4326', 9);
      ell(c, w / 2, 92, 62, 58, g(92, 62));
      box(c, w / 2 - 62, h - 252, 124, 26, 12, '#e8433f');
      box(c, w / 2 + 22, h - 240, 28, 68, 8, '#c92f3a');
      for (const d of [-20, 20]) ell(c, w / 2 + d, 82, 7, 8, '#1d2438');
      poly(c, [[w / 2, 92], [w / 2 + 50, 104], [w / 2, 110]], '#ff8a3c');
      for (const y of [h - 190, h - 150, h - 100]) ell(c, w / 2, y, 8, 8, '#1d2438');
      box(c, w / 2 - 68, 30, 136, 17, 7, '#2a2f45');
      box(c, w / 2 - 42, -30, 84, 64, 8, '#2a2f45');
      box(c, w / 2 - 42, 12, 84, 15, 0, '#e8433f');
    },
    igloo(c, w, h) {
      c.beginPath();
      c.ellipse(w / 2, h, w / 2 - 4, h - 4, 0, Math.PI, 0);
      c.fillStyle = vgrad(c, 0, h, '#ffffff', '#cbe4f6', '#8fb8dc');
      c.fill();
      for (let i = 1; i < 5; i++) {
        const k = Math.sqrt(1 - (i / 5) ** 2);
        line(c, [[w / 2 - (w / 2 - 8) * k, h - (i / 5) * h], [w / 2 + (w / 2 - 8) * k, h - (i / 5) * h]], 'rgba(70,120,170,.35)', 5);
        for (let q = -3; q <= 3; q++) line(c, [[w / 2 + (q + (i % 2) / 2) * 56 * k, h - (i / 5) * h], [w / 2 + (q + (i % 2) / 2) * 59 * k, h - ((i - 1) / 5) * h]], 'rgba(70,120,170,.35)', 5);
      }
      box(c, w / 2 - 68, h - 122, 136, 122, [68, 68, 0, 0], '#dff0fb', '#7ba6cc', 6);
      box(c, w / 2 - 44, h - 94, 88, 94, [44, 44, 0, 0], '#28476e');
    },
    fir(c, w, h) {
      box(c, w / 2 - 38, h - 130, 76, 130, 6, hgrad(c, w / 2 - 38, w / 2 + 38, '#8a5a3a', '#4a2c1a'));
      for (let i = 0; i < 5; i++) {
        const top = i * 96;
        const half = 78 + i * 29;
        blob(c, [[w / 2, top], [w / 2 + half * 0.6, top + 108], [w / 2 + half, top + 180], [w / 2 + half * 0.4, top + 168], [w / 2, top + 188], [w / 2 - half * 0.4, top + 168], [w / 2 - half, top + 180], [w / 2 - half * 0.6, top + 108]].map(([x, y]) => [x, Math.min(y, h - 6)]), hgrad(c, w / 2 - half, w / 2 + half, '#4a9c7a', '#2a6a58', '#17443e'));
        blob(c, [[w / 2, top - 4], [w / 2 + half * 0.5, top + 88], [w / 2 + half * 0.2, top + 80], [w / 2, top + 104], [w / 2 - half * 0.24, top + 78], [w / 2 - half * 0.5, top + 88]], '#f2faff');
      }
      ['#ff6b5e', '#ffd15c', '#6fd0ff', '#ff9ecf', '#ffd15c', '#ff6b5e'].forEach((col, i) => ell(c, w / 2 + [-46, 52, -96, 84, 10, -20][i], [190, 230, 380, 400, 330, 470][i], 14, 14, ball(c, w / 2 + [-46, 52, -96, 84, 10, -20][i], [190, 230, 380, 400, 330, 470][i], 14, col)));
      blob(c, [[w / 2 - 130, h], [w / 2 - 70, h - 46], [w / 2, h - 62], [w / 2 + 80, h - 42], [w / 2 + 134, h]], '#e8f5ff');
    },
    sled(c, w, h) {
      for (const [x, y, s, col, rib] of [[84, 34, 92, '#36b37e', '#fff3dc'], [172, 4, 118, '#e8433f', '#ffd15c'], [282, 46, 82, '#8a7bf0', '#fff3dc']] as const) {
        box(c, x - s / 2 + 10, y, s, 130 - y, 8, col);
        box(c, x - 1, y, 19, 130 - y, 0, rib);
      }
      box(c, 8, 112, w - 50, h - 142, [14, 40, 20, 14], vgrad(c, 112, h, '#d9573f', '#8f2a24'));
      line(c, [[20, 128], [w - 66, 128]], '#ffd15c', 9);
      for (const x of [80, 200, 300]) box(c, x, h - 40, 14, 30, 0, '#7a4a24');
      curve(c, 0, h - 9, w * 0.6, h - 6, w - 40, h - 12, '#c98f50', 17);
      curve(c, w - 44, h - 12, w + 14, h - 30, w - 14, h - 88, '#c98f50', 17);
    },
    logs(c, w) {
      for (const [x, y] of [[62, 166], [180, 166], [298, 166], [121, 82], [239, 82]]) {
        ell(c, x, y, 62, 57, '#7a4a2a', '#42240f', 4);
        ell(c, x, y, 47, 43, '#e0b07a');
        for (const k of [0.72, 0.4]) ell(c, x, y, 47 * k, 43 * k, null, '#b07a44', 5);
      }
      cap(c, 72, 34, w - 144, 34);
      cap(c, 4, 116, 60, 20);
      cap(c, w - 64, 116, 60, 20);
    },
    gifts(c, _w, h) {
      const gift = (x: number, y: number, bw: number, bh: number, col: string, rib: string) => {
        box(c, x, y, bw, bh, 8, vgrad(c, y, y + bh, mix(col, '#ffffff', 0.15), mix(col, '#101030', 0.2)));
        box(c, x + bw / 2 - 14, y, 28, bh, 0, rib);
        box(c, x - 7, y, bw + 14, 32, 7, col);
        box(c, x + bw / 2 - 14, y, 28, 32, 0, rib);
        for (const s of [-1, 1]) ell(c, x + bw / 2 + s * 24, y - 12, 24, 14, null, rib, 10, s * 0.4);
      };
      gift(8, 132, 156, h - 132, '#36a8c0', '#ffffff');
      gift(158, 156, 144, h - 156, '#ffb02e', '#e8433f');
      gift(74, 24, 158, 128, '#e8433f', '#ffe27a');
    },
    hole(c, w, h) {
      ell(c, w / 2, h / 2, w / 2 - 3, h / 2 - 3, '#ffffff', '#a8cce8', 5);
      ell(c, w / 2, h / 2 + 2, w / 2 - 25, h / 2 - 15, vgrad(c, 0, h, '#123f6e', '#3f9fd0'));
      ell(c, w * 0.4, h * 0.42, 46, 4, 'rgba(255,255,255,.7)');
      poly(c, [[w - 116, h * 0.55], [w - 80, h * 0.4], [w - 58, h * 0.62]], '#dff2fc');
    },
    cocoa(c, _w, h) {
      for (const d of [0, 26]) curve(c, 66 + d, 24, 50 + d, 6, 70 + d, -16, 'rgba(255,255,255,.7)', 8);
      ell(c, 136, 74, 26, 21, null, '#e8433f', 13);
      box(c, 28, 34, 104, h - 38, [10, 10, 30, 30], hgrad(c, 28, 132, '#ff7a6b', '#d2323c'));
      ell(c, 80, 36, 52, 14, '#7a4424', '#ffffff', 5);
      for (const [x, y] of [[62, 30], [88, 26], [102, 36]]) box(c, x - 11, y - 9, 22, 18, 6, '#ffffff');
      ell(c, 170, h - 22, 28, 20, ball(c, 170, h - 22, 28, '#d9964a'));
      for (const x of [160, 176]) ell(c, x, h - 26, 5, 4, '#6b3a1e');
    },
  },
  backdrop: {
    dust: 0xffffff,
    haze: 0xc8e4ff,
    bits: [0xffffff, 0xdcf0ff],
    far(c) {
      const r = seeded(161);
      c.fillStyle = vgrad(c, 0, 650, '#1f2a68', '#44569e', '#a08ac8', '#ffc9b8');
      c.fillRect(0, 0, 3000, 760);
      stars(c, r, 3000, 330, 190);
      for (const [y, col] of [[120, '#6ff0c0'], [180, '#8fb8ff']] as const)
        for (let x = 0; x < 3000; x += 14) {
          const t = Math.sin(x / 210) * 50 + Math.sin(x / 90) * 18;
          c.fillStyle = vgrad(c, y + t - 40, y + t + 150, alpha(col, 0), alpha(col, 0.32), alpha(col, 0));
          c.fillRect(x, y + t - 40, 14, 190);
        }
      for (let i = 0; i < 9; i++) {
        const [x, ph] = [i * 380 + r() * 100, 200 + r() * 150];
        poly(c, [[x - 300, 660], [x, 650 - ph], [x + 300, 660]], '#6f7fbe');
        poly(c, [[x, 650 - ph], [x + 100, 650 - ph * 0.66], [x + 40, 650 - ph * 0.72], [x, 650 - ph * 0.58], [x - 46, 650 - ph * 0.72], [x - 100, 650 - ph * 0.66]], '#f0f6ff');
      }
      hills(c, r, 3000, 600, 60, '#b9c8ec');
    },
    mid(c) {
      const r = seeded(162);
      for (let i = 0; i < 30; i++) fir(c, i * 118 + r() * 60, 648, 0.8 + r() * 0.5, '#3a7a78');
      for (let i = 0; i < 6; i++) {
        const x = 90 + i * 580;
        const col = ['#c9574a', '#4a86b8', '#d99a3c'][i % 3];
        box(c, x, 450, 270, 204, 4, vgrad(c, 450, 654, mix(col, '#ffffff', 0.1), mix(col, '#1d1a48', 0.3)));
        planks(c, x, 450, 270, 204, 6, col);
        glow(c, x + 70, 540, 130, '#ffd98a', 0.75);
        for (const d of [38, 176]) {
          box(c, x + d, 506, 58, 66, 5, '#ffe6a0', '#fff6ea', 7);
          line(c, [[x + d + 29, 506], [x + d + 29, 572]], '#fff6ea', 5);
        }
        box(c, x + 110, 536, 52, 118, [26, 26, 0, 0], '#5a2f22');
        box(c, x + 200, 330, 38, 80, 0, '#8a5a4a');
        poly(c, [[x - 34, 460], [x + 135, 336], [x + 304, 460]], '#ffffff');
        poly(c, [[x - 6, 462], [x + 135, 364], [x + 276, 462]], mix(col, '#1d1a48', 0.45));
        cap(c, x + 192, 330, 54, 16);
        for (let k = 0; k < 9; k++) ell(c, x - 14 + k * 37, 474 + (k % 2) * 6, 6, 6, ['#ff6b5e', '#ffe27a', '#6fe0c0'][k % 3]);
      }
      hills(c, r, 3400, 652, 24, '#f2f9ff', 120);
    },
    ground(c) {
      const r = seeded(163);
      c.fillStyle = vgrad(c, 0, 440, '#f6fbff', '#d6e8f8', '#93b5da');
      c.fillRect(0, 0, 3600, 440);
      for (let i = 0; i < 70; i++) {
        const [x, y] = [r() * 3600, 20 + r() * 400];
        curve(c, x, y, x + 90, y - 18, x + 200, y, 'rgba(110,150,205,.28)', 7);
      }
      ell(c, 1850, 190, 620, 70, 'rgba(140,205,240,.55)', '#ffffff', 10);
      for (let i = 0; i < 12; i++) line(c, [[1400 + r() * 800, 160 + r() * 60], [1450 + r() * 800, 160 + r() * 60]], 'rgba(255,255,255,.5)', 4);
      specks(c, r, 300, ['#ffffff'], 6);
      lightPools(c, r, 14, 'rgba(255,215,190,.25)');
    },
    front(c, w) {
      const r = seeded(164);
      bunting(c, w, ['#ff6b5e', '#ffe27a', '#6fe0c0', '#8fb8ff'], 90);
      const edge: number[][] = [[-20, -40]];
      for (let i = 0; i <= 40; i++) edge.push([(i / 40) * w, 18 + r() * 22]);
      blob(c, [...edge, [w + 20, -40]], '#ffffff');
      for (let i = 0; i < 60; i++) leaf(c, (i / 59) * w, 16, 30 + r() * 62, 12, Math.PI / 2, '#d6efff', false);
    },
  },
});

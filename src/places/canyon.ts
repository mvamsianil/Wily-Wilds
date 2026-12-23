import { alpha, ball, blob, box, curve, darker, ell, glow, hgrad, leaf, line, mix, poly, sign, vgrad, type Ctx } from '../art/paint';
import { seeded } from '../game/world';
import { bunting, hills, lightPools, planks, specks } from './kit';
import { place } from './place';

function cactus(c: Ctx, x: number, y: number, s: number, col: string) {
  const g = hgrad(c, x - 44 * s, x + 44 * s, mix(col, '#ffffff', 0.25), col, darker(col, 0.3));
  line(c, [[x - 84 * s, y - 230 * s], [x - 84 * s, y - 158 * s], [x, y - 150 * s]], col, 42 * s);
  line(c, [[x + 84 * s, y - 280 * s], [x + 84 * s, y - 196 * s], [x, y - 186 * s]], darker(col, 0.14), 42 * s);
  box(c, x - 42 * s, y - 380 * s, 84 * s, 380 * s, [42 * s, 42 * s, 8 * s, 8 * s], g);
  for (const d of [-20, 0, 20]) line(c, [[x + d * s, y - 350 * s], [x + d * s, y - 14 * s]], 'rgba(10,60,40,.28)', 4 * s);
}

export const canyon = place({
  id: 'canyon',
  name: 'Red Canyon',
  tagline: 'Wagons, cacti and saloon doors',
  air: 'wind',
  species: [
    ['Dusty Jackrabbit', 'S', 'Faster than its own shadow.', '#d9b48a #80562c #fff2dc #c9473a', 'long stub plain scarf'],
    ['Saloon Skunk', 'T', 'Always gets a table to itself.', '#38323e #17131c #ffffff #d9a441', 'small bushy stripes bow'],
    ['Prairie Dog', 'B', 'Up, look, down. Up, look, down.', '#d49a5a #7d4c1e #ffeed0 #4f8a5a', 'small stub face none'],
    ['Cactus Hedgehog', 'T', 'Hugs are strictly forbidden.', '#c9a878 #4a6b3a #fff2d8 #ff6fae', 'small stub spikes flower'],
    ['Banjo Bobcat', 'G', 'Plays for beans.', '#c9854a #6b3a16 #ffeacc #2f86a8', 'cat stub stripes cowboy'],
    ['Outlaw Opossum', 'B', 'Wanted in nine counties.', '#b8b4bc #4a4450 #ffffff #c9473a', 'round thin mask scarf'],
    ['Rattlesnake Fox', 'S', 'Leaves only dust.', '#e0703c #6b2412 #ffe8d0 #ffd15c', 'fox bushy face goggles'],
    ['Bandit King', 'L', 'Robs trains between naps.', '#6e5a52 #241a18 #f2dfcc #ffd447', 'cat ring mask cowboy'],
  ],
  covers: [
    ['wagon', 440, 330, 'side'],
    ['cactus', 290, 400, 'side'],
    ['barrels', 340, 280, 'top'],
    ['boulder', 380, 240, 'top'],
    ['saloon', 330, 400, 'side', 'text'],
    ['crates', 330, 270, 'top', 'text'],
  ],
  water: ['oasis', 350, 100, -64, -60],
  food: ['beans', 200, 120, -98, -8],
  props: {
    wagon(c, w, h) {
      box(c, 26, 60, w - 52, 130, 0, '#d9c3a0');
      blob(c, [[14, 180], [20, 60], [70, 6], [w / 2, 22], [w - 70, 4], [w - 18, 60], [w - 14, 180], [w / 2, 190]], vgrad(c, 0, 190, '#fffaf0', '#e8d8bc', '#c4ab84'));
      for (const x of [130, w / 2, w - 130]) curve(c, x, 12, x + 10, 90, x, 186, 'rgba(130,90,50,.3)', 7);
      box(c, 6, 172, w - 12, h - 212, 8, vgrad(c, 172, h, '#b9713a', '#6b3a18'));
      line(c, [[16, 208], [w - 16, 208]], 'rgba(50,22,6,.45)', 6);
      for (const [x, r] of [[100, 72], [w - 96, 72]]) {
        ell(c, x, h - r, r, r, '#8a4a20', '#4a240c', 9);
        for (let i = 0; i < 6; i++) line(c, [[x, h - r], [x + Math.cos(i * 1.047) * r * 0.9, h - r + Math.sin(i * 1.047) * r * 0.9]], '#e0a86a', 9);
        ell(c, x, h - r, 15, 15, '#4a240c');
      }
    },
    cactus(c, w, h, r) {
      blob(c, [[w / 2 - 130, h], [w / 2 - 110, h - 80], [w / 2 - 40, h - 112], [w / 2 + 50, h - 104], [w / 2 + 116, h - 70], [w / 2 + 134, h]], ball(c, w / 2, h - 70, 130, '#4f9a5c'));
      cactus(c, w / 2, h, 1.03, '#4f9a5c');
      box(c, w / 2 - 66, h - 300, 132, 300, 60, hgrad(c, w / 2 - 66, w / 2 + 66, '#7cc47a', '#4f9a5c', '#2c6a42'));
      for (let i = 0; i < 40; i++) {
        const [x, y] = [w / 2 - 54 + r() * 108, h - 280 + r() * 260];
        line(c, [[x - 6, y - 5], [x + 6, y + 5]], '#f0ffd8', 3);
      }
      for (let k = 0; k < 6; k++) leaf(c, w / 2, h - 392, 30, 11, -Math.PI * (0.08 + k * 0.168), '#ff6fae');
      ell(c, w / 2, h - 394, 9, 9, '#ffe27a');
    },
    barrels(c, _w, h) {
      const one = (x: number, y: number, bw: number, bh: number) => {
        blob(c, [[x + 12, y], [x + bw - 12, y], [x + bw + 5, y + bh / 2], [x + bw - 12, y + bh], [x + 12, y + bh], [x - 5, y + bh / 2]], hgrad(c, x, x + bw, '#cf8c4a', '#9c5a26', '#54300f'));
        for (const d of [0.17, 0.74]) box(c, x + 2, y + bh * d, bw - 4, 15, 3, '#6d7686');
      };
      one(100, 0, 140, 140);
      one(8, 112, 158, h - 114);
      one(174, 112, 158, h - 114);
    },
    boulder(c, w, h) {
      blob(c, [[0, h], [10, 130], [70, 40], [170, 8], [270, 30], [350, 100], [w, h]], vgrad(c, 0, h, '#ef9a62', '#c9603a', '#7a2e22'));
      blob(c, [[40, 120], [80, 56], [170, 26], [250, 44], [180, 76], [90, 104]], 'rgba(255,220,170,.4)');
      for (const y of [120, 160, 200]) curve(c, 14, y, w / 2, y + 16, w - 24, y - 6, 'rgba(100,30,20,.3)', 7);
      for (let i = 0; i < 9; i++) leaf(c, 30 + i * 9, h, 46, 7, -Math.PI / 2 + (i - 4) * 0.16, '#a8a050');
    },
    saloon(c, w, h) {
      planks(c, 16, 96, w - 32, h - 98, 8, '#b9713a');
      box(c, 0, 16, w, 92, [12, 12, 0, 0], vgrad(c, 16, 108, '#8f3a2a', '#5e2018'), '#e0a84a', 8);
      sign(c, 'SALOON', w / 2, 65, 62, '#ffe0a0');
      box(c, 70, 160, w - 140, h - 162, 4, '#2c120c', '#e0a84a', 8);
      for (const x of [78, w / 2 + 3]) {
        box(c, x, 214, w / 2 - 82, 112, [30, 30, 6, 6], '#e0a84a', '#7a4a1a', 4);
        for (let i = 0; i < 4; i++) box(c, x + 10, 236 + i * 21, w / 2 - 102, 10, 3, '#a8702a');
      }
    },
    crates(c, _w, h) {
      for (const [x, y, s] of [[4, 120, 148], [166, 114, 156], [80, 0, 128]]) {
        planks(c, x, y, s, y === 0 ? 122 : h - y - 2, 4, '#cf955a');
        box(c, x + 4, y + 4, s - 8, (y === 0 ? 118 : h - y - 6) - 4, 4, null, '#7d4c1e', 11);
      }
      box(c, 104, 36, 80, 50, 4, '#c9473a');
      sign(c, 'TNT', 144, 62, 42, '#fff3dc');
    },
    oasis(c, w, h) {
      ell(c, w / 2, h / 2, w / 2 - 3, h / 2 - 3, '#a8603a');
      ell(c, w / 2, h / 2 + 2, w / 2 - 17, h / 2 - 11, vgrad(c, 0, h, '#1f8a9c', '#7ce4dc'));
      ell(c, w * 0.42, h * 0.36, 52, 5, 'rgba(255,255,255,.7)');
      for (let i = 0; i < 12; i++) leaf(c, w - 60 + i * 4, h * 0.6, 62, 7, -Math.PI / 2 + (i - 6) * 0.12, i % 2 ? '#6fae4a' : '#3f8a4a');
    },
    beans(c, w, h) {
      for (const [x, a] of [[30, 0.2], [w - 30, -0.2]]) line(c, [[x, h - 6], [w / 2 + a * 60, h - 34]], '#7a4422', 19);
      blob(c, [[76, h - 12], [86, h - 46], [100, h - 26], [112, h - 54], [126, h - 12]], '#ffb02e');
      box(c, 40, 34, 120, 58, [6, 6, 34, 34], vgrad(c, 34, 92, '#5d6678', '#2a2f40'));
      ell(c, 100, 36, 60, 15, '#a8432a', '#8d97a8', 6);
      for (let i = 0; i < 9; i++) ell(c, 62 + i * 9.6, 34 + (i % 3) * 4, 8, 5, '#e0703c');
    },
  },
  backdrop: {
    dust: 0xffd9a0,
    haze: 0xffc070,
    bits: [0xe8a060, 0xffd9a0],
    far(c) {
      const r = seeded(191);
      c.fillStyle = vgrad(c, 0, 660, '#ff8a52', '#ffb76a', '#ffe4a8');
      c.fillRect(0, 0, 3000, 760);
      glow(c, 1250, 330, 460, '#fff6c8', 1);
      ell(c, 1250, 330, 92, 92, '#fffbe4');
      for (let i = 0; i < 14; i++) ell(c, r() * 3000, 90 + r() * 260, 150 + r() * 140, 7 + r() * 9, 'rgba(255,240,215,.5)');
      for (let i = 0; i < 9; i++) {
        const [x, y, w] = [i * 370 + r() * 110, 350 + r() * 120, 120 + r() * 160];
        poly(c, [[x, 700], [x + 26, y + 60], [x + 40, y], [x + w - 34, y], [x + w - 16, y + 70], [x + w + 14, 700]], '#e8895a');
        box(c, x + 40, y, w - 74, 13, 0, '#ffb884');
      }
    },
    mid(c) {
      const r = seeded(192);
      for (let i = 0; i < 7; i++) {
        const [x, y, w] = [i * 520 + r() * 90, 330 + r() * 130, 230 + r() * 130];
        poly(c, [[x - 30, 660], [x + 8, y + 130], [x + 20, y + 50], [x + 44, y], [x + w - 40, y + 6], [x + w - 18, y + 60], [x + w, y + 140], [x + w + 40, 660]], vgrad(c, y, 660, '#d9643a', '#a8402c'));
        for (let k = 1; k < 6; k++) line(c, [[x + 18 - k * 6, y + k * 46], [x + w - 14 + k * 7, y + k * 46 + 6]], k % 2 ? 'rgba(255,190,130,.4)' : 'rgba(100,26,20,.3)', 11);
      }
      hills(c, r, 3400, 640, 30, '#cf7440', 150);
      for (let i = 0; i < 15; i++) cactus(c, 90 + i * 235 + r() * 90, 652, 0.3 + r() * 0.24, '#5a8a50');
      for (const x of [700, 2300]) {
        // Water tower
        for (const d of [0, 110]) line(c, [[x + d, 654], [x + 14 + d * 0.75, 490]], '#6b3a1c', 13);
        line(c, [[x, 620], [x + 100, 530]], '#6b3a1c', 8);
        planks(c, x - 12, 400, 136, 96, 5, '#a8683a');
        poly(c, [[x - 28, 404], [x + 56, 336], [x + 140, 404]], '#7a2e22');
      }
    },
    ground(c) {
      const r = seeded(193);
      c.fillStyle = vgrad(c, 0, 440, '#f2b06c', '#dd8a4c', '#96482c');
      c.fillRect(0, 0, 3600, 440);
      for (let i = 0; i < 90; i++) {
        const [x, y] = [r() * 3600, 14 + r() * 410];
        line(c, [[x, y], [x + 28, y + 9], [x + 62, y - 2], [x + 96, y + 7]], 'rgba(130,56,26,.26)', 4);
      }
      for (const y of [190, 250]) line(c, [[0, y], [3600, y]], 'rgba(110,50,26,.22)', 17);
      specks(c, r, 480, ['#ffdca8', '#a8542f', '#7a3420'], 6);
      for (let i = 0; i < 60; i++) {
        const [x, y] = [r() * 3600, 20 + r() * 400];
        for (let k = 0; k < 6; k++) leaf(c, x, y, 30, 4, -Math.PI / 2 + (k - 2.5) * 0.3, '#b9a24c', false);
      }
      lightPools(c, r, 14, alpha('#fff0c0', 0.2));
    },
    front(c, w) {
      box(c, -10, -20, w + 20, 50, 0, vgrad(c, -20, 30, '#7a4422', '#4a2410'));
      bunting(c, w, ['#c9473a', '#fff3dc', '#2f6f8a'], 100);
    },
  },
});

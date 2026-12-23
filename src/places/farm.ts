import { ball, blob, box, curve, ell, foliage, glow, hgrad, leaf, line, mix, poly, sign, vgrad } from '../art/paint';
import { wheel } from '../art/shared';
import { seeded } from '../game/world';
import { cloud, fringe, hills, lightPools, planks, specks } from './kit';
import { place } from './place';

export const farm = place({
  id: 'farm',
  name: 'Sunny Farm',
  tagline: 'Hay bales, tractors and pumpkins',
  air: 'nature',
  species: [
    ['Barnyard Bunny', 'G', 'Counts carrots instead of sheep.', '#cfa67a #7a522c #fff3e0 #ff8a3c', 'long stub plain none'],
    ['Haystack Hog', 'T', 'Mud is a lifestyle.', '#f2a7a2 #a8555c #ffe0dc #7fb845', 'cat curl plain leaf'],
    ['Milky Calf', 'G', 'Curious about gates. All gates.', '#f7f3ea #3a3034 #ffd6cf #e5483b', 'horn thin patch none'],
    ['Woolly Lamb', 'T', 'Soft outside, stubborn inside.', '#fdf8ee #57504e #f0dccb #7ab8f0', 'floppy stub plain bow'],
    ['Cornfield Coyote', 'S', 'Knows every row of corn.', '#c99a5c #66451f #fbeed6 #e5483b', 'fox bushy plain scarf'],
    ['Scarecrow Goat', 'B', 'Ate the scarecrow and took its job.', '#d9d2c4 #6e6556 #ffffff #b9803c', 'horn stub face cowboy'],
    ['Tractor Terrier', 'S', 'Drives better than the farmer.', '#a86a3c #4a2a14 #ffe9cc #4fa36c', 'floppy curl patch cap'],
    ['Sheriff Stallion', 'L', 'The fastest hooves in the county.', '#9c5a30 #3a1c0e #f3dcc0 #d9a441', 'cat bushy face cowboy'],
  ],
  covers: [
    ['hay', 340, 240, 'top'],
    ['tractor', 450, 310, 'side'],
    ['pumpkin', 310, 235, 'top'],
    ['fence', 390, 215, 'top'],
    ['coop', 330, 330, 'side'],
    ['cans', 270, 240, 'side', 'text'],
  ],
  water: ['trough', 320, 120, -30, -66],
  food: ['carrots', 210, 100, -98, -8],
  props: {
    hay(c, w, h, r) {
      box(c, 6, 10, w - 12, h - 12, 34, vgrad(c, 0, h, '#f8d673', '#e0ab3c', '#a8741c'));
      for (let i = 0; i < 170; i++) {
        const [x, y] = [18 + r() * (w - 60), 20 + r() * (h - 40)];
        line(c, [[x, y], [x + 12 + r() * 26, y + (r() - 0.5) * 12]], r() < 0.5 ? '#fff0a8' : '#b9801f', 3);
      }
      for (const x of [w * 0.28, w * 0.72]) box(c, x - 7, 8, 14, h - 10, 3, '#c0533a');
      for (let i = 0; i < 30; i++) leaf(c, 10 + r() * (w - 20), h, 36, 4, -Math.PI / 2 + (r() - 0.5) * 2, '#e0ab3c', false);
    },
    tractor(c, w, h) {
      box(c, 70, 10, 190, 26, 10, '#2f7d43');
      box(c, 84, 30, 14, 130, 0, '#2f5a38');
      box(c, 232, 30, 14, 130, 0, '#2f5a38');
      box(c, 98, 36, 134, 110, 4, 'rgba(190,232,250,.75)');
      box(c, 60, 130, w - 90, 130, 24, vgrad(c, 130, 260, '#5fbf5a', '#3f9c4c', '#25662f'));
      box(c, 60, 210, w - 90, 84, 6, '#1f3a2a');
      box(c, w - 76, 146, 40, 80, 8, '#28332c');
      line(c, [[w - 130, 134], [w - 130, 60]], '#3a3f4a', 15);
      ell(c, w - 40, 160, 13, 15, '#fff6c0');
      wheel(c, 120, h - 88, 88);
      ell(c, 120, h - 88, 42, 42, '#ffd15c');
      wheel(c, w - 84, h - 56, 56);
      ell(c, w - 84, h - 56, 25, 25, '#ffd15c');
    },
    pumpkin(c, w, h) {
      for (const [x, rx] of [[70, 66], [w - 70, 66], [118, 70], [w - 118, 70], [w / 2, 66]]) ell(c, x, h / 2 + 18, rx, h / 2 - 20, ball(c, x, h / 2 - 10, 110, '#f58a2c'), '#b0521a', 4);
      blob(c, [[w / 2 - 18, 44], [w / 2 - 10, 0], [w / 2 + 28, -10], [w / 2 + 20, 44]], '#5a8a3a');
      curve(c, w / 2 + 10, 34, w * 0.8, -4, w * 0.84, 60, '#5a8a3a', 7);
      leaf(c, w * 0.62, 26, 76, 32, 0.2, '#5fae48');
    },
    fence(c, w, h, r) {
      for (let i = 0; i < 6; i++) {
        const x = 6 + i * 64;
        poly(c, [[x, h], [x, 34], [x + 29, 6], [x + 58, 34], [x + 58, h]], hgrad(c, x, x + 58, '#ffffff', '#d5dbe2'));
      }
      for (const y of [66, 142]) box(c, 0, y, w, 24, 5, '#eef1f4', '#b9c2cc', 3);
      for (let i = 0; i < 8; i++) {
        const [x, y] = [26 + i * 48, 90 + r() * 60];
        line(c, [[x, h], [x, y]], '#4fa045', 5);
        for (let k = 0; k < 9; k++) leaf(c, x, y, 26, 7, k * 0.7, '#ffc83d', false);
        ell(c, x, y, 11, 11, '#7a4a1c');
      }
    },
    coop(c, w, h) {
      box(c, 30, 110, w - 60, h - 112, 6, '#c9473a');
      planks(c, 30, 110, w - 60, h - 112, 6, '#d9574a');
      poly(c, [[0, 128], [w / 2, 6], [w, 128]], '#f6ead2');
      poly(c, [[26, 124], [w / 2, 26], [w - 26, 124]], '#8a3a30');
      box(c, w / 2 - 50, 176, 100, h - 178, [50, 50, 0, 0], '#4a1f1a', '#fff3dc', 9);
      ell(c, w / 2, 90, 21, 21, '#ffe9a8', '#fff3dc', 6);
    },
    cans(c, w, h) {
      for (const [x, y] of [[70, 34], [w - 70, 34], [w / 2, 58]]) {
        box(c, x - 64, y + 44, 128, h - y - 46, 18, hgrad(c, x - 64, x + 64, '#eef3f8', '#b3bfcc', '#6d7a8a'));
        box(c, x - 40, y, 80, 56, 12, hgrad(c, x - 40, x + 40, '#eef3f8', '#8f9dac'));
        box(c, x - 48, y - 14, 96, 24, 12, '#d6dfe8');
      }
      sign(c, 'MILK', w / 2, h - 72, 40, '#4a6fa8');
    },
    trough(c, w, h) {
      ell(c, w / 2, 40, w / 2 - 14, 22, vgrad(c, 18, 62, '#2f8fc4', '#8fe4f2'));
      ell(c, w * 0.42, 34, 50, 4, 'rgba(255,255,255,.7)');
      box(c, 4, 42, w - 8, h - 46, 12, vgrad(c, 42, h, '#b97a42', '#7a4a24'));
      line(c, [[14, 78], [w - 14, 78]], 'rgba(50,24,8,.4)', 5);
      for (const x of [50, w - 60]) box(c, x, 42, 13, h - 46, 0, '#5d6878');
    },
    carrots(c, w, h) {
      for (const [x, a] of [[50, -0.25], [84, 0.1], [118, -0.1], [152, 0.25]]) {
        for (const d of [-0.4, 0, 0.4]) leaf(c, x + a * 20, 38, 42, 9, -Math.PI / 2 + d + a, '#5fbf4a');
        poly(c, [[x - 18, 38], [x + 18, 38], [x - a * 40, h]], '#ff8a3c', '#b84f14', 4);
      }
      box(c, 8, 60, w - 16, h - 62, 8, '#c08a4c', '#7a4a24', 4);
      line(c, [[14, 80], [w - 14, 80]], '#7a4a24', 4);
    },
  },
  backdrop: {
    dust: 0xfff6b0,
    haze: 0xfff0a0,
    bits: [0xf8d673, 0xe0ab3c, 0x5fbf4a],
    far(c) {
      const r = seeded(131);
      c.fillStyle = vgrad(c, 0, 640, '#58b8ee', '#b6e6f6', '#fff5cf');
      c.fillRect(0, 0, 3000, 760);
      glow(c, 700, 180, 480, '#fffbd8', 1);
      ell(c, 700, 180, 68, 68, '#fffdf0');
      for (let i = 0; i < 12; i++) cloud(c, i * 260 + r() * 100, 90 + r() * 200, 0.6 + r() * 0.8);
      hills(c, r, 3000, 450, 110, '#a9d886');
      hills(c, r, 3000, 530, 90, '#8cc868');
      for (let x = 0; x < 3000; x += 34) curve(c, x, 700, x + 60, 590, x + 180, 540, 'rgba(240,220,110,.35)', 8);
    },
    mid(c) {
      const r = seeded(132);
      for (const x of [260, 2100]) {
        // Barn and silo
        box(c, x + 420, 210, 130, 440, [64, 64, 0, 0], hgrad(c, x + 420, x + 550, '#e6ebf2', '#a9b4c2'));
        for (let k = 0; k < 7; k++) line(c, [[x + 420, 290 + k * 52], [x + 550, 290 + k * 52]], 'rgba(70,90,120,.3)', 4);
        poly(c, [[x, 652], [x, 380], [x + 60, 290], [x + 200, 220], [x + 340, 290], [x + 400, 380], [x + 400, 652]], vgrad(c, 220, 652, '#e05a48', '#a8332c'));
        line(c, [[x - 14, 388], [x + 56, 284], [x + 200, 210], [x + 344, 284], [x + 414, 388]], '#fff3dc', 17);
        box(c, x + 110, 440, 180, 212, 4, '#8a2a24', '#fff3dc', 11);
        line(c, [[x + 114, 446], [x + 286, 646]], '#fff3dc', 10);
        line(c, [[x + 286, 446], [x + 114, 646]], '#fff3dc', 10);
        box(c, x + 160, 310, 80, 74, 6, '#4a1f1a', '#fff3dc', 9);
      }
      for (const x of [1180, 3080]) {
        // Windmill
        poly(c, [[x - 50, 650], [x - 28, 320], [x + 28, 320], [x + 50, 650]], '#f2e6cc');
        ell(c, x, 318, 34, 26, '#c9473a');
        for (let k = 0; k < 4; k++) {
          const a = 0.5 + (k * Math.PI) / 2;
          line(c, [[x, 318], [x + Math.cos(a) * 170, 318 + Math.sin(a) * 170]], '#8a5a30', 9);
          poly(c, [[x + Math.cos(a) * 50, 318 + Math.sin(a) * 50], [x + Math.cos(a) * 170, 318 + Math.sin(a) * 170], [x + Math.cos(a + 0.24) * 165, 318 + Math.sin(a + 0.24) * 165], [x + Math.cos(a + 0.5) * 55, 318 + Math.sin(a + 0.5) * 55]], '#ffffff');
        }
      }
      for (let i = 0; i < 26; i++) foliage(c, r, i * 136 + r() * 40, 646, 90, 46 + r() * 26, mix('#4f9a45', '#7fc35a', r()), 32);
      for (let x = 0; x < 3400; x += 92) box(c, x, 594, 17, 66, 3, '#fff8ea');
      for (const y of [608, 634]) box(c, 0, y, 3400, 11, 2, '#fff8ea');
    },
    ground(c) {
      const r = seeded(133);
      c.fillStyle = vgrad(c, 0, 440, '#8cc84f', '#74b544', '#3f7d2c');
      c.fillRect(0, 0, 3600, 440);
      blob(c, [[-100, 160], [800, 130], [1800, 170], [2800, 130], [3700, 165], [3700, 300], [2800, 330], [1800, 296], [800, 336], [-100, 300]], 'rgba(196,142,78,.62)');
      for (const y of [196, 262]) for (let x = 0; x < 3600; x += 46) line(c, [[x, y], [x + 22, y + 7]], 'rgba(110,68,28,.35)', 6);
      for (let i = 0; i < 800; i++) {
        const [x, y] = [r() * 3600, 8 + r() * 420];
        leaf(c, x, y, 14 + y / 22, 3.6, -Math.PI / 2 + (r() - 0.5), mix('#4a8f34', '#d6f08a', r()), false);
      }
      specks(c, r, 120, ['#ffffff', '#ffe27a', '#ff9ecf'], 5);
      lightPools(c, r, 16, 'rgba(255,250,180,.18)');
    },
    front(c, w) {
      const r = seeded(134);
      fringe(r, w, (x, e, k) => leaf(c, x, -14, (54 + e * e * 130) * (0.7 + k * 0.5), 19, Math.PI / 2 + (k - 0.5) * 1.3, mix('#2f6b2f', '#5a9a3c', k)), 90);
      for (let i = 0; i < 9; i++) {
        const x = ((i + 0.5) / 9) * w;
        ell(c, x, 64 + (i % 2) * 26, 22, 22, ball(c, x, 64 + (i % 2) * 26, 22, '#e8433f'));
      }
    },
  },
});

import { alpha, ball, blob, box, curve, darker, ell, glow, hgrad, lighter, line, poly, sign, vgrad } from '../art/paint';
import { seeded } from '../game/world';
import { boards, books, bunting, cloud, hills, lightPools, shade, specks, windowPane } from './kit';
import { place } from './place';

const COLS = ['#e8574a', '#3f88c5', '#f2b134', '#4fa36c', '#8a5fc0', '#f7efe0'];

/** After school: the children have gone home. */
export const classroom = place({
  id: 'classroom',
  name: 'After School',
  tagline: 'Desks, globes and school bags',
  air: 'room',
  species: [
    ['Homework Hound', 'G', 'Ate the homework. All of it.', '#c98f55 #6b4220 #fff0d8 #3f88c5', 'floppy curl face none'],
    ['Pencil Possum', 'T', 'Plays dead when it is asked a question.', '#a9a7b3 #55525f #f6f3f8 #f2b134', 'round thin mask none'],
    ['Chalk Cat', 'S', 'Leaves white paw prints on everything.', '#f4f1ea #8d8a94 #ffffff #e8574a', 'cat thin patch bow'],
    ['Recess Rabbit', 'S', 'First one out when the bell rings.', '#b98a62 #6b4426 #ffeeda #4fa36c', 'long stub plain headband'],
    ['Library Lemming', 'B', 'Has read every book on hiding.', '#d99a4e #7a4a1c #fff3dc #8a5fc0', 'small stub face glasses'],
    ['Maths Mongoose', 'B', 'Works out your next move.', '#9c7a5a #4a3322 #f3e2cb #e8574a', 'small bushy stripes glasses'],
    ['Science Skunk', 'T', 'Do not ask about the experiment.', '#3a3a48 #17171f #ffffff #6fe05a', 'small bushy stripes goggles'],
    ['Professor Fox', 'L', 'Top of the class in everything.', '#d96a2b #6b2a10 #fff0dc #3d3a78', 'fox bushy plain grad'],
  ],
  covers: [
    ['desk', 380, 230, 'top'],
    ['globe', 250, 330, 'side'],
    ['bag', 270, 270, 'side', 'text'],
    ['books', 320, 235, 'top'],
    ['locker', 220, 400, 'side'],
    ['bin', 230, 225, 'top'],
  ],
  water: ['bottle', 260, 130, -100, -14],
  food: ['lunch', 200, 110, -98, -8],
  props: {
    desk(c, w, h) {
      box(c, 34, 60, w - 68, h - 62, 8, vgrad(c, 60, h, '#4f86b8', '#2c567f'));
      for (const x of [58, w / 2 + 10]) box(c, x, 84, w / 2 - 70, 100, 8, 'rgba(255,255,255,.14)');
      box(c, 0, 34, w, 34, 12, vgrad(c, 34, 68, '#f0bd76', '#c08040'));
      box(c, 40, 14, 120, 22, 4, '#e8574a');
      box(c, 48, 2, 106, 15, 4, '#f7efe0');
      for (const [x, k] of [[230, 0], [252, 1], [274, 2]]) line(c, [[x, 36], [x + 8, 4]], COLS[k + 1], 9);
    },
    globe(c, w, h) {
      box(c, 34, h - 60, w - 68, 58, 16, vgrad(c, h - 60, h, '#a8662f', '#6b3b18'));
      box(c, w / 2 - 50, h - 100, 100, 56, 8, '#8a5225');
      c.beginPath();
      c.arc(w / 2, 142, 128, -1.2, 1.9);
      c.strokeStyle = '#e0b24a';
      c.lineWidth = 13;
      c.stroke();
      ell(c, w / 2, 146, 114, 114, ball(c, w / 2, 146, 120, '#3f9fd8'));
      blob(c, [[70, 90], [120, 60], [142, 100], [112, 140], [130, 190], [96, 210], [80, 150]], '#63b85a');
      blob(c, [[168, 90], [210, 100], [222, 160], [186, 210], [160, 170]], '#63b85a');
      ell(c, 88, 80, 26, 12, 'rgba(255,255,255,.55)', undefined, 0, -0.7);
    },
    bag(c, w, h) {
      curve(c, w * 0.36, 34, w / 2, -26, w * 0.64, 34, '#7a2430', 14);
      box(c, 14, 20, w - 28, h - 22, [90, 90, 34, 34], vgrad(c, 20, h, '#f0605a', '#d23b45', '#8f2130'));
      box(c, 40, 128, w - 80, h - 150, 22, '#b52d3a', '#8f2130', 5);
      line(c, [[54, 158], [w - 54, 158]], '#ffd15c', 8);
      box(c, w / 2 - 34, 60, 68, 40, 8, '#ffd15c');
      sign(c, 'ABC', w / 2, 81, 28, '#8f2130');
      box(c, 0, 130, 26, h - 150, 12, '#b52d3a');
      box(c, w - 26, 130, 26, h - 150, 12, '#b52d3a');
    },
    books(c, w, h) {
      for (let i = 0; i < 6; i++) {
        const y = h - (i + 1) * 38 + 2;
        const x = [8, 22, 0, 30, 12, 40][i];
        const bw = w - 44 - (i % 3) * 8;
        box(c, x, y, bw, 38, 7, vgrad(c, y, y + 38, lighter(COLS[i], 0.12), darker(COLS[i], 0.25)));
        box(c, x + bw - 26, y + 5, 26, 28, 3, '#fff6e2');
        box(c, x + 30, y + 12, 90, 9, 3, 'rgba(255,255,255,.6)');
      }
      ell(c, w * 0.45, 0, 24, 22, ball(c, w * 0.45, 0, 24, '#e8433f'));
      line(c, [[w * 0.45, -14], [w * 0.47, -26]], '#6b3b18', 6);
    },
    locker(c, w, h) {
      box(c, 6, 0, w - 12, h - 8, 8, hgrad(c, 0, w, '#6fb7b0', '#4a938d', '#2f6a68'));
      for (const x of [16, w / 2 + 3]) {
        box(c, x, 14, w / 2 - 20, h - 36, 5, null, 'rgba(10,50,50,.45)', 5);
        for (let i = 0; i < 4; i++) box(c, x + 14, 40 + i * 18, w / 2 - 48, 8, 4, 'rgba(10,50,50,.5)');
        box(c, x + w / 2 - 38, h * 0.5, 10, 38, 5, '#e8f2f0');
      }
      ell(c, 62, h * 0.64, 23, 23, '#ffd15c');
      box(c, 0, h - 14, w, 14, 4, '#224f4e');
    },
    bin(c, w, h) {
      for (const [x, y, r] of [[60, 24, 32], [120, 14, 38], [176, 26, 32]]) ell(c, x, y, r, r * 0.8, '#fffaf0', '#cfc8b8', 4);
      poly(c, [[6, 38], [w - 6, 38], [w - 26, h], [26, h]], vgrad(c, 38, h, '#5a9be0', '#2d5a9a'));
      for (let i = 1; i < 6; i++) line(c, [[6 + (i * (w - 12)) / 6, 60], [26 + (i * (w - 52)) / 6, h - 14]], 'rgba(10,30,80,.28)', 7);
      box(c, 0, 30, w, 22, 11, '#8dbef2');
    },
    bottle(c, w, h) {
      ell(c, w * 0.42, h - 20, w * 0.41, 19, vgrad(c, h - 40, h, '#3f9fd8', '#9be4fa'));
      c.save();
      c.translate(w - 40, h - 44);
      c.rotate(-0.12);
      box(c, -110, -34, 130, 62, 18, vgrad(c, -34, 28, '#c8f3ff', '#5fc3e8'));
      box(c, -80, -34, 48, 62, 0, '#ff8a5c');
      box(c, -132, -20, 26, 36, 6, '#2d5a9a');
      c.restore();
    },
    lunch(c, w, h) {
      poly(c, [[24, 44], [92, 2], [120, 44]], '#f6d9a0', '#b9803c', 5);
      ell(c, 150, 30, 28, 27, ball(c, 150, 30, 28, '#e8433f'));
      box(c, 4, 40, w - 8, h - 42, 16, vgrad(c, 40, h, '#ffd15c', '#e39a22'), '#a8661a', 4);
      ell(c, w / 2, 74, 20, 20, '#fff6e0');
      sign(c, 'YUM', w / 2, 76, 20, '#a8661a');
    },
  },
  backdrop: {
    dust: 0xfff3c8,
    haze: 0xffe9b0,
    bits: [0xffffff, 0xffe9b0],
    far(c) {
      const r = seeded(101);
      c.fillStyle = vgrad(c, 0, 700, '#f3e2bd', '#e8cf9f');
      c.fillRect(0, 0, 3000, 760);
      for (const x of [160, 1010, 1860, 2600])
        windowPane(c, x, 90, 420, 330, ['#6fc4ee', '#c9ecf7', '#fff0c4'], '#ffffff', () => {
          cloud(c, x + 270, 170, 0.8);
          hills(c, seeded(x), 3000, 370, 40, '#8fcf7c', 130);
          glow(c, x + 90, 130, 180, '#fffbe0', 0.8);
        });
      for (let i = 0; i < 60; i++) ell(c, r() * 3000, r() * 640, 2, 2, 'rgba(160,110,50,.12)');
    },
    mid(c) {
      const r = seeded(102);
      for (let x = 60; x < 3400; x += 1130) {
        // Blackboard
        box(c, x + 180, 150, 620, 330, 8, '#a8662f');
        box(c, x + 198, 168, 584, 294, 4, vgrad(c, 168, 462, '#2f6b52', '#224f3e'));
        c.globalAlpha = 0.85;
        sign(c, ['2 + 2 = 4', 'HELLO!', 'NO RUNNING'][Math.floor(x / 1130) % 3], x + 490, 250, 74, '#f4fff4');
        curve(c, x + 260, 380, x + 330, 300, x + 400, 380, '#ffe27a', 7);
        ell(c, x + 560, 376, 34, 34, null, '#ff9ecf', 7);
        poly(c, [[x + 660, 410], [x + 700, 340], [x + 740, 410]], null, '#9fdcff', 7);
        c.globalAlpha = 1;
        box(c, x + 180, 462, 620, 22, 5, '#c98a4c');
        // Shelf of books
        box(c, x + 860, 250, 230, 400, 6, '#9c5f2c');
        for (let s = 0; s < 4; s++) {
          box(c, x + 874, 264 + s * 96, 202, 84, 2, '#5e3717');
          books(c, r, x + 878, 348 + s * 96, 194, 74, COLS);
        }
        // Drawings pinned to the wall
        for (let i = 0; i < 2; i++) {
          box(c, x + i * 84, 220 + i * 36, 74, 92, 3, '#ffffff');
          ell(c, x + 37 + i * 84, 256 + i * 36, 17, 17, COLS[i]);
          box(c, x + 16 + i * 84, 284 + i * 36, 42, 9, 3, COLS[i + 2]);
        }
      }
      box(c, 0, 560, 3400, 90, 0, vgrad(c, 560, 650, '#7fb3a6', '#5d9488'));
      box(c, 0, 552, 3400, 14, 0, '#ffffff');
    },
    ground(c) {
      const r = seeded(103);
      boards(c, ['#d9a566', '#c98d4b', '#8f5a2a'], 'rgba(90,48,18,.35)');
      lightPools(c, r, 16, 'rgba(255,240,190,.2)');
      specks(c, r, 90, ['#ffffff', '#ffe9b0', '#e8574a', '#3f88c5'], 5);
      for (const x of [500, 1700, 2900]) ell(c, x, 230, 330, 74, alpha('#4f86b8', 0.4), alpha('#ffffff', 0.4), 8);
      shade(c);
    },
    front: (c, w) => bunting(c, w, COLS, 170),
  },
});

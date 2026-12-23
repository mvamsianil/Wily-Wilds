import { alpha, ball, blob, box, curve, ell, foliage, glow, hgrad, line, poly, sign, vgrad } from '../art/paint';
import { seeded } from '../game/world';
import { lightPools, shade, stars } from './kit';
import { place } from './place';

const HULL = ['#eef3fb', '#b4c1d8', '#74839f'];

export const space = place({
  id: 'space',
  name: 'Star Station',
  tagline: 'Rockets, robots and moon rocks',
  air: 'space',
  species: [
    ['Rocket Rabbit', 'S', 'Three, two, one, gone.', '#f2f4fa #7d88a8 #ffffff #ff6b5e', 'long stub plain helmet'],
    ['Moon Mouse', 'G', 'Was told the moon is made of cheese.', '#b4bac8 #5a6178 #f6f7fb #ffd15c', 'round thin plain helmet'],
    ['Orbit Otter', 'B', 'Goes round and round and behind you.', '#7a5a4c #352420 #ecd6c4 #4fd8e8', 'small thin face goggles'],
    ['Meteor Mastiff', 'T', 'Dented two satellites.', '#8f6a50 #42291c #f0dac4 #ff8a3c', 'floppy thin patch helmet'],
    ['Nebula Neko', 'S', 'Made of stardust and mischief.', '#8a6ff0 #3a2494 #e6dcff #6ffff0', 'cat curl stripes none'],
    ['Robot Raccoon', 'B', 'Beeps when it lies.', '#9fb0c8 #3a4860 #e8f2ff #6fe05a', 'cat ring mask goggles'],
    ['Gravity Gorilla', 'T', 'Weighs nothing, hits like everything.', '#4a5068 #1f2234 #c4c9dc #ff6fae', 'round none face helmet'],
    ['Galaxy Emperor', 'L', 'Ruler of everything you can see from here.', '#3f3a9c #15124a #ffd9f4 #ffe27a', 'fox bushy stripes crown'],
  ],
  covers: [
    ['rocket', 260, 430, 'side'],
    ['console', 400, 250, 'top'],
    ['robot', 260, 370, 'side'],
    ['cargo', 340, 260, 'top', 'text'],
    ['dome', 350, 290, 'top'],
    ['rock', 370, 235, 'top'],
  ],
  water: ['tank', 270, 220, -120, -14],
  food: ['tray', 210, 110, -100, -8],
  mover: ['rover', 520, 300],
  props: {
    rocket(c, w, h) {
      for (const s of [-1, 1]) blob(c, [[w / 2 + s * 66, h - 180], [w / 2 + s * 126, h - 90], [w / 2 + s * 128, h - 6], [w / 2 + s * 60, h - 54]], s < 0 ? '#ff6b5e' : '#c93a44');
      blob(c, [[w / 2, 0], [w / 2 + 70, 100], [w / 2 + 92, 230], [w / 2 + 74, h - 30], [w / 2 - 74, h - 30], [w / 2 - 92, 230], [w / 2 - 70, 100]], hgrad(c, w / 2 - 92, w / 2 + 92, ...HULL));
      blob(c, [[w / 2, 0], [w / 2 + 48, 66], [w / 2 + 62, 104], [w / 2 - 62, 104], [w / 2 - 48, 66]], '#ff6b5e');
      ell(c, w / 2, 186, 47, 47, '#3a4a78', '#ffd15c', 11);
      ell(c, w / 2 - 14, 170, 14, 9, 'rgba(255,255,255,.6)', undefined, 0, -0.6);
      box(c, w / 2 - 80, 288, 160, 23, 4, '#ff6b5e');
      box(c, w / 2 - 64, h - 40, 128, 38, 8, '#3a4460');
      box(c, w / 2 - 13, h - 110, 26, 96, 13, '#c93a44');
    },
    console(c, w, h) {
      poly(c, [[20, 76], [w - 20, 76], [w, h], [0, h]], vgrad(c, 76, h, '#5a6a94', '#28304c'));
      poly(c, [[46, 8], [w - 46, 8], [w - 14, 96], [14, 96]], vgrad(c, 8, 96, ...HULL));
      box(c, 74, 20, 112, 56, 6, '#14213c');
      curve(c, 82, 60, 128, 10, 178, 60, '#6fffb8', 5);
      box(c, 204, 20, 112, 56, 6, '#14213c');
      ell(c, 260, 48, 21, 21, null, '#6fd8ff', 5);
      for (let i = 0; i < 9; i++) ell(c, 60 + i * 35, 122, 10, 10, ['#ff6b5e', '#ffd15c', '#6fffb8'][i % 3]);
      box(c, 40, 150, w - 80, h - 172, 10, 'rgba(255,255,255,.1)');
      for (let i = 0; i < 5; i++) box(c, 60 + i * 60, 168, 38, 44, 6, i % 2 ? '#6fd8ff' : '#8a7bf0');
    },
    robot(c, w, h) {
      line(c, [[w / 2, 40], [w / 2, -6]], '#8d99b4', 8);
      glow(c, w / 2, -10, 40, '#ff6b5e', 0.8);
      ell(c, w / 2, -10, 13, 13, '#ff6b5e');
      box(c, 54, 26, w - 108, 124, 34, hgrad(c, 54, w - 54, ...HULL));
      box(c, 72, 56, w - 144, 62, 26, '#14213c');
      for (const d of [-26, 26]) ell(c, w / 2 + d, 87, 13, 15, '#6fffe8');
      box(c, 24, 144, w - 48, 168, 32, hgrad(c, 24, w - 24, ...HULL));
      for (const x of [0, w - 38]) box(c, x, 156, 38, 126, 19, '#6fa0d8');
      box(c, 70, 180, w - 140, 74, 10, '#3a4a78');
      for (let i = 0; i < 3; i++) ell(c, 96 + i * 34, 217, 12, 12, ['#ff6b5e', '#ffd15c', '#6fffb8'][i]);
      box(c, 18, h - 64, w - 36, 62, 30, '#3a4460');
      for (const x of [56, w / 2, w - 56]) ell(c, x, h - 33, 21, 21, '#8d99b4');
    },
    cargo(c) {
      for (const [x, y, bw, bh, col] of [[0, 116, 166, 142, '#f58a3c'], [174, 116, 166, 142, '#4a78d0'], [72, 0, 196, 118, '#36b3a4']] as const) {
        box(c, x, y, bw, bh, 14, vgrad(c, y, y + bh, col, '#2a3050'));
        box(c, x + 13, y + 13, bw - 26, bh - 26, 8, null, 'rgba(255,255,255,.35)', 5);
        for (const [dx, dy] of [[0, 0], [bw - 32, 0], [0, bh - 32], [bw - 32, bh - 32]]) box(c, x + dx, y + dy, 32, 32, 9, '#dfe7f4');
      }
      sign(c, 'MARS', 170, 60, 52, '#ffffff');
    },
    dome(c, w, h, r) {
      box(c, 0, 186, w, h - 188, 16, vgrad(c, 186, h, '#b4c1d8', '#4d5a7c'));
      box(c, 10, 176, w - 20, 26, 12, '#eef3fb');
      for (let i = 0; i < 7; i++) ell(c, 40 + i * 45, 240, 11, 11, i % 2 ? '#6fffb8' : '#ffd15c');
      c.save();
      c.beginPath();
      c.ellipse(w / 2, 180, w / 2 - 20, 172, 0, Math.PI, 0);
      c.fillStyle = 'rgba(150,220,240,.95)';
      c.fill();
      c.clip();
      foliage(c, r, w / 2, 170, 140, 110, '#4fb86a', 110);
      for (const [x, y] of [[110, 120], [180, 80], [240, 130]]) ell(c, x, y, 17, 17, ball(c, x, y, 17, '#ff6fae'));
      c.restore();
      c.beginPath();
      c.ellipse(w / 2, 180, w / 2 - 20, 172, 0, Math.PI, 0);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 7;
      c.stroke();
      curve(c, 54, 130, 74, 52, 144, 28, 'rgba(255,255,255,.8)', 11);
    },
    rock(c, w, h) {
      blob(c, [[0, h], [12, 120], [70, 34], [180, 6], [290, 36], [356, 120], [w, h]], vgrad(c, 0, h, '#a8a4d0', '#6f6a9e', '#38345c'));
      for (const [x, y, s] of [[110, 90, 36], [220, 70, 25], [270, 150, 40], [80, 180, 27], [180, 180, 21]]) {
        ell(c, x, y, s, s * 0.7, '#544f80');
        ell(c, x + 4, y + 5, s * 0.8, s * 0.52, '#7a75a8');
      }
      for (const [x, y] of [[40, h - 24], [330, h - 40], [306, h - 8]]) {
        glow(c, x, y - 40, 60, '#6fffe8', 0.6);
        poly(c, [[x - 17, y + 20], [x - 11, y - 46], [x + 2, y - 78], [x + 15, y - 40], [x + 17, y + 20]], '#8ffff0');
      }
    },
    tank(c, w, h) {
      ell(c, w * 0.38, h - 20, w * 0.36, 18, vgrad(c, h - 38, h, '#2f8fe0', '#9befff'));
      const x = w - 66;
      box(c, x - 60, 8, 120, h - 26, 40, hgrad(c, x - 60, x + 60, ...HULL));
      box(c, x - 34, 46, 68, 100, 22, '#2f8fe0', '#ffffff', 7);
      for (const [dx, y, s] of [[-10, 116, 8], [12, 90, 6], [-4, 70, 5]]) ell(c, x + dx, y, s, s, 'rgba(255,255,255,.75)');
      curve(c, x - 58, 168, x - 88, 164, x - 92, h - 24, '#9befff', 10);
      box(c, x - 80, 156, 30, 22, 8, '#3a4460');
    },
    tray(c, w, h) {
      box(c, 0, h - 34, w, 32, 15, vgrad(c, h - 34, h, '#eef3fb', '#74839f'));
      box(c, 14, 28, 56, 52, 10, '#ff8a3c', '#ffffff', 5);
      ell(c, 110, 50, 34, 29, ball(c, 110, 50, 34, '#ffe27a'));
      for (const [x, y] of [[100, 42], [120, 56], [118, 38]]) ell(c, x, y, 6, 5, '#d9a441');
      box(c, 152, 12, 36, 68, 12, '#6fd8ff', '#ffffff', 5);
      box(c, 160, -6, 20, 20, 5, '#ff6b5e');
    },
    rover(c, w, h) {
      box(c, 30, 130, w - 60, 100, 34, vgrad(c, 130, 230, ...HULL));
      box(c, 210, 40, 210, 110, [54, 54, 12, 12], '#4a78d0');
      box(c, 230, 56, 170, 72, [40, 40, 8, 8], '#bff0ff');
      line(c, [[120, 134], [120, 40]], '#74839f', 11);
      ell(c, 120, 34, 52, 20, '#eef3fb', '#74839f', 6, -0.4);
      box(c, 50, 168, w - 100, 17, 6, '#ff6b5e');
      for (const x of [90, w / 2, w - 90]) {
        ell(c, x, h - 52, 52, 52, '#2a3050');
        ell(c, x, h - 52, 28, 28, '#8d99b4');
      }
    },
  },
  backdrop: {
    dust: 0x8fe8ff,
    haze: 0x8f9cff,
    bits: [0x8fffe8, 0xffffff],
    far(c) {
      const r = seeded(201);
      c.fillStyle = vgrad(c, 0, 700, '#0a0a30', '#1f1658', '#4a2a86');
      c.fillRect(0, 0, 3000, 760);
      for (let i = 0; i < 16; i++) glow(c, r() * 3000, r() * 600, 200 + r() * 240, ['#8a3fd0', '#2f6fe0', '#e05fb0'][i % 3], 0.3);
      stars(c, r, 3000, 700, 520);
      ell(c, 760, 330, 172, 172, ball(c, 760, 330, 190, '#ff9d6a'));
      for (const [y, k] of [[260, 0.9], [320, 1], [390, 0.92]]) curve(c, 760 - 165 * k, y, 760, y + 32, 760 + 165 * k, y, 'rgba(180,70,60,.4)', 19);
      ell(c, 760, 340, 290, 48, null, '#ffd9a0', 15, -0.2);
      ell(c, 2060, 250, 120, 120, ball(c, 2060, 250, 130, '#4fa8f0'));
      blob(c, [[1980, 210], [2040, 170], [2070, 220], [2030, 270], [2010, 320]], '#6fcf7a');
      blob(c, [[2090, 250], [2150, 230], [2160, 290], [2110, 320]], '#6fcf7a');
      ell(c, 1420, 160, 48, 48, ball(c, 1420, 160, 52, '#d6d9e8'));
    },
    mid(c) {
      for (let i = 0; i < 6; i++) {
        // Station frame with open windows on space
        const x = i * 600;
        box(c, x - 34, 120, 68, 532, 8, hgrad(c, x - 34, x + 34, '#8d9cc0', '#5a6890', '#38425f'));
        for (let k = 0; k < 6; k++) box(c, x - 13, 150 + k * 76, 26, 44, 5, k % 2 ? '#2a3354' : '#6fd8ff');
        box(c, x, 520, 600, 132, 0, vgrad(c, 520, 652, '#6a7aa4', '#3a4568'));
        box(c, x, 510, 600, 17, 0, '#c4d0e6');
        for (let k = 0; k < 4; k++) {
          const px = x + 62 + k * 132;
          box(c, px, 546, 108, 78, 8, '#28314f', '#8d9cc0', 5);
          if (k % 2) for (let q = 0; q < 6; q++) ell(c, px + 22 + (q % 3) * 32, 568 + Math.floor(q / 3) * 32, 9, 9, ['#ff6b5e', '#6fffb8', '#ffd15c'][(q + i) % 3]);
          else line(c, Array.from({ length: 9 }, (_, q) => [px + 10 + q * 11, 585 + Math.sin(q * 1.7 + i) * 21]), '#6fffe8', 5);
        }
        poly(c, [[x - 34, 120], [x + 34, 120], [x + 130, 60], [x - 130, 60]], '#5a6890');
      }
      box(c, 0, 0, 3400, 66, 0, vgrad(c, 0, 66, '#28314f', '#5a6890'));
      for (let x = 60; x < 3400; x += 200) {
        glow(c, x + 50, 70, 120, '#a8f0ff', 0.45);
        box(c, x, 60, 100, 13, 6, '#dffaff');
      }
    },
    ground(c) {
      const r = seeded(203);
      c.fillStyle = vgrad(c, 0, 440, '#7484ac', '#4d5a84', '#242b48');
      c.fillRect(0, 0, 3600, 440);
      for (const y of [6, 48, 108, 190, 300]) line(c, [[0, y], [3600, y]], 'rgba(12,16,44,.4)', 6);
      for (let i = -12; i < 26; i++) line(c, [[1800 + (i - 7) * 210, 0], [1800 + (i - 7) * 370, 440]], 'rgba(12,16,44,.4)', 6);
      for (const y of [150, 244]) {
        line(c, [[0, y], [3600, y]], alpha('#6fffe8', 0.25), 25);
        line(c, [[0, y], [3600, y]], '#8ffff0', 7);
      }
      for (const x of [500, 1800, 3100]) {
        ell(c, x, 196, 270, 66, 'rgba(255,176,46,.22)', '#ffb02e', 9);
        for (let k = 0; k < 3; k++) poly(c, [[x - 80 + k * 60, 172], [x - 50 + k * 60, 196], [x - 80 + k * 60, 220], [x - 62 + k * 60, 220], [x - 30 + k * 60, 196], [x - 62 + k * 60, 172]], '#ffb02e');
      }
      lightPools(c, r, 22, 'rgba(160,240,255,.16)');
      shade(c);
    },
    front(c, w) {
      for (const s of [0, 1]) {
        const x = (d: number) => (s ? w - d : d);
        for (const [d, sag, col] of [[260, 150, '#2a3354'], [200, 220, '#ff6b5e'], [140, 270, '#38425f']] as const) curve(c, x(-20), sag + 40, x(d * 0.5), sag, x(d), -20, col, 19);
      }
      box(c, 0, -20, w, 38, 0, '#1f2744');
    },
  },
});

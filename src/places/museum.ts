import { ball, blob, box, curve, ell, glow, hgrad, line, poly, vgrad, type Ctx } from '../art/paint';
import { seeded } from '../game/world';
import { lamps, lightPools, shade, tiles } from './kit';
import { place } from './place';

const STONE = ['#f0e8d8', '#cbbfa8', '#8c7f6c'];
function plinth(c: Ctx, w: number, h: number, y: number) {
  box(c, 14, y, w - 28, h - y, 5, vgrad(c, y, h, '#e8dfce', '#a89a84'));
  box(c, 0, y, w, 24, 6, '#fff8ea');
  box(c, 0, h - 26, w, 26, 6, '#cbbfa8');
}

export const museum = place({
  id: 'museum',
  name: 'Grand Museum',
  tagline: 'Statues, dinosaurs and mummies',
  air: 'room',
  species: [
    ['Dusty Dormouse', 'T', 'Asleep since the Bronze Age.', '#c4a078 #6b4c2c #fff0dc #8a5fc0', 'round bushy plain none'],
    ['Guide Gazelle', 'S', 'This way please. Quickly please.', '#d9a066 #7a4a1e #fff4e0 #2f86a8', 'horn thin face scarf'],
    ['Night Guard Gopher', 'B', 'Knows where all the cameras point.', '#a87a4c #523414 #f7e4c8 #2a3a5e', 'small stub plain cap'],
    ['Marble Meerkat', 'B', 'Pretends to be a statue. Quite well.', '#e6e0d4 #8c8474 #ffffff #b9a878', 'small thin mask none'],
    ['Fossil Fennec', 'S', 'Digs for bones at closing time.', '#f2cf9a #a8743a #fff8ea #c9573a', 'long bushy plain cowboy'],
    ['Painter Panther', 'T', 'Its masterpiece is getting away.', '#3d3a52 #1a1828 #c9c4e0 #ff6fae', 'cat thin plain bow'],
    ['Mummy Mongoose', 'G', 'Four thousand years without lunch.', '#e8dcc0 #7a6a4c #fff8e8 #36b3a4', 'small thin stripes headband'],
    ['Pharaoh Lynx', 'L', 'Everything here used to be its own.', '#e0a83c #2a3a78 #fff0c8 #36b3d4', 'cat curl stripes crown'],
  ],
  covers: [
    ['bust', 250, 390, 'side'],
    ['vase', 260, 340, 'side'],
    ['coffin', 230, 410, 'side'],
    ['dino', 380, 290, 'top'],
    ['case', 380, 260, 'top'],
    ['bench', 400, 210, 'top'],
  ],
  water: ['fountain', 330, 130, -40, -72],
  food: ['basket', 200, 120, -98, -8],
  props: {
    bust(c, w, h) {
      plinth(c, w, h, 212);
      const g = hgrad(c, 40, w - 30, ...STONE);
      blob(c, [[30, 216], [44, 166], [104, 148], [160, 148], [212, 168], [222, 216]], g);
      box(c, 102, 110, 54, 60, 10, g);
      ell(c, 128, 74, 58, 72, g);
      for (let i = 0; i < 11; i++) ell(c, 128 + Math.cos(Math.PI + (i / 10) * Math.PI) * 58, 58 + Math.sin(Math.PI + (i / 10) * Math.PI) * 50, 19, 18, i % 2 ? '#f0e8d8' : '#d5c9b2');
      for (const d of [-20, 24]) ell(c, 128 + d, 74, 9, 5, '#8c7f6c');
      line(c, [[130, 76], [138, 98], [126, 100]], '#8c7f6c', 5);
      curve(c, 114, 116, 128, 124, 144, 114, '#8c7f6c', 5);
      box(c, w / 2 - 42, 262, 84, 38, 4, '#d9a441');
    },
    vase(c, w, h) {
      plinth(c, w, h, 254);
      for (const s of [-1, 1]) curve(c, w / 2 + s * 40, 40, w / 2 + s * 132, 56, w / 2 + s * 88, 130, '#a8432f', 15);
      blob(c, [[w / 2 - 48, 4], [w / 2 + 48, 4], [w / 2 + 34, 52], [w / 2 + 104, 122], [w / 2 + 74, 210], [w / 2 + 42, 258], [w / 2 - 42, 258], [w / 2 - 74, 210], [w / 2 - 104, 122], [w / 2 - 34, 52]], hgrad(c, w / 2 - 100, w / 2 + 100, '#e88a4c', '#c9573a', '#7a2a1e'));
      for (let i = 0; i < 9; i++) poly(c, [[44 + i * 20, 158], [54 + i * 20, 138], [64 + i * 20, 158]], '#2a1c1a');
      line(c, [[42, 166], [w - 42, 166]], '#2a1c1a', 7);
      line(c, [[46, 130], [w - 46, 130]], '#2a1c1a', 7);
    },
    coffin(c, w, h) {
      blob(c, [[60, 34], [w / 2, 0], [w - 60, 34], [w - 2, 120], [w - 26, h - 30], [w - 40, h], [40, h], [26, h - 30], [2, 120]], hgrad(c, 0, w, '#ffd76a', '#e0a02a', '#94611a'), '#5a3a10', 5);
      blob(c, [[64, 66], [w / 2, 24], [w - 64, 66], [w - 48, 160], [w / 2, 172], [48, 160]], '#2f6fb8');
      ell(c, w / 2, 100, 43, 50, '#f2c88a');
      for (const d of [-17, 17]) {
        ell(c, w / 2 + d, 94, 9, 6, '#1d1a38');
        line(c, [[w / 2 + d, 94], [w / 2 + d * 2, 96]], '#1d1a38', 4);
      }
      curve(c, w / 2 - 14, 122, w / 2, 132, w / 2 + 14, 122, '#8a4a2a', 5);
      for (let i = 0; i < 6; i++) box(c, 26 + i * 2, 188 + i * 34, w - 52 - i * 4, 18, 6, ['#2f6fb8', '#d2483c', '#36b3a4'][i % 3]);
      line(c, [[62, 214], [w / 2, 260], [w - 62, 214]], '#5a3a10', 7);
    },
    dino(c, w, h) {
      box(c, 0, 200, w, h - 200, 8, vgrad(c, 200, h, '#8a5a34', '#4a2c18'));
      box(c, 0, 194, w, 20, 6, '#c98f50');
      box(c, w / 2 - 60, 232, 120, 34, 4, '#d9a441');
      const b = '#f7edd4';
      blob(c, [[20, 150], [40, 74], [130, 24], [250, 34], [340, 90], [362, 132], [330, 154], [220, 160], [190, 200], [60, 200]], ball(c, 160, 90, 230, b), '#a8946c', 5);
      ell(c, 142, 92, 34, 31, '#3a2c20');
      ell(c, 310, 100, 12, 8, '#3a2c20');
      blob(c, [[150, 176], [330, 166], [344, 186], [310, 204], [130, 206]], b, '#a8946c', 5);
      for (let i = 0; i < 8; i++) poly(c, [[196 + i * 19, 156], [214 + i * 19, 154], [206 + i * 19, 182]], '#ffffff', '#a8946c', 3);
    },
    case(c, w, h) {
      box(c, 10, 116, w - 20, h - 118, 8, vgrad(c, 116, h, '#7a4a30', '#3f2418'));
      box(c, 0, 106, w, 22, 6, '#c98f50');
      box(c, 16, 0, w - 32, 108, 10, 'rgba(190,230,245,.55)', '#ffffff', 6);
      for (const [x, col] of [[86, '#e8433f'], [190, '#36c5a0'], [294, '#8a7bf0']] as const) {
        glow(c, x, 66, 56, col, 0.5);
        poly(c, [[x - 32, 58], [x - 16, 34], [x + 16, 34], [x + 32, 58], [x, 96]], col, '#ffffff', 3);
        poly(c, [[x - 12, 58], [x, 36], [x + 12, 58], [x, 94]], 'rgba(255,255,255,.4)');
      }
      poly(c, [[34, 4], [84, 4], [44, 104], [20, 104]], 'rgba(255,255,255,.4)');
      box(c, w / 2 - 56, 164, 112, 34, 4, '#d9a441');
    },
    bench(c, w, h) {
      box(c, 26, 92, w - 52, h - 94, 8, vgrad(c, 92, h, '#8a2f3c', '#4f1722'));
      box(c, 0, 26, w, 82, 30, vgrad(c, 26, 108, '#d9485a', '#a32c3e'));
      for (let i = 0; i < 6; i++) ell(c, 50 + i * 60, 64, 8, 7, '#ffd15c');
      for (const x of [26, w - 52]) box(c, x, 104, 26, h - 104, 6, '#d9a441');
      box(c, 80, 6, 90, 24, 3, '#ffffff');
      box(c, 86, 12, 40, 12, 1, '#4fb4e8');
    },
    fountain(c, w, h) {
      curve(c, w * 0.6, 26, w * 0.42, -30, w * 0.36, 40, '#a5e8fb', 7);
      curve(c, w * 0.6, 26, w * 0.78, -30, w * 0.84, 40, '#a5e8fb', 7);
      ell(c, w / 2, 48, w / 2 - 8, 25, vgrad(c, 22, 74, '#2f8fc4', '#8fe4f6'), '#f0e8d8', 9);
      blob(c, [[0, 48], [w * 0.25, 74], [w * 0.75, 74], [w, 48], [w - 40, 100], [w - 90, h], [90, h], [40, 100]], vgrad(c, 48, h, '#f0e8d8', '#a89a84'));
    },
    basket(c, w, h) {
      curve(c, 28, 54, w / 2, -44, w - 28, 54, '#a8713a', 12);
      ell(c, 66, 44, 25, 24, ball(c, 66, 44, 25, '#e8433f'));
      ell(c, 136, 44, 25, 24, ball(c, 136, 44, 25, '#7fc34a'));
      box(c, 82, 16, 40, 50, 12, '#e0a24a');
      poly(c, [[8, 54], [w - 8, 54], [w - 28, h], [28, h]], vgrad(c, 54, h, '#d9a566', '#8a5a2a'));
      for (let i = 0; i < 9; i++) line(c, [[20 + i * 19, 58], [34 + i * 16, h - 4]], 'rgba(80,44,14,.4)', 5);
      for (const y of [78, 98]) line(c, [[16, y], [w - 16, y]], 'rgba(80,44,14,.4)', 5);
      blob(c, [[20, 52], [60, 58], [110, 52], [100, 84], [64, 96]], '#f7f0e8');
    },
  },
  backdrop: {
    dust: 0xffe9b0,
    haze: 0xffd890,
    bits: [0xf0e8d8, 0xcbbfa8],
    far(c) {
      c.fillStyle = vgrad(c, 0, 700, '#274a5c', '#36687a', '#4a8090');
      c.fillRect(0, 0, 3000, 760);
      for (let i = 0; i < 6; i++) {
        const x = i * 500 + 250;
        c.beginPath();
        c.moveTo(x - 170, 560);
        c.lineTo(x - 170, 270);
        c.arc(x, 270, 170, Math.PI, 0);
        c.lineTo(x + 170, 560);
        c.fillStyle = vgrad(c, 100, 560, '#16283e', '#2f4a68');
        c.fill();
        c.strokeStyle = '#d9c9a0';
        c.lineWidth = 15;
        c.stroke();
        glow(c, x + 60, 230, 140, '#f6f0d0', 0.6);
        ell(c, x + 60, 230, 32, 32, '#fdf8e0');
        for (const k of [-1, 0, 1]) line(c, [[x + k * 80, 110], [x + k * 80, 560]], '#d9c9a0', 8);
        line(c, [[x - 170, 320], [x + 170, 320]], '#d9c9a0', 8);
      }
    },
    mid(c) {
      const r = seeded(172);
      const pics = [
        (x: number, y: number) => { ell(c, x + 100, y + 60, 34, 34, '#ffd15c'); for (let k = 0; k < 4; k++) curve(c, x, y + 110 + k * 13, x + 100, y + 90 + k * 13, x + 200, y + 114 + k * 13, ['#4fb4e8', '#2f86c8', '#36b3a4', '#1d5a78'][k], 14); },
        (x: number, y: number) => { blob(c, [[x + 50, y + 150], [x + 66, y + 84], [x + 134, y + 84], [x + 150, y + 150]], '#3a3560'); ell(c, x + 100, y + 60, 29, 34, '#f2c39b'); blob(c, [[x + 64, y + 80], [x + 66, y + 30], [x + 100, y + 12], [x + 134, y + 30], [x + 136, y + 80], [x + 118, y + 40], [x + 82, y + 40]], '#4a2a1c'); },
        (x: number, y: number) => { for (let k = 0; k < 7; k++) box(c, x + 10 + r() * 130, y + 10 + r() * 90, 30 + r() * 40, 24 + r() * 34, 0, ['#e8433f', '#ffd15c', '#2f6fd8', '#1d1a38', '#ffffff'][k % 5]); },
      ];
      box(c, 0, 520, 3400, 134, 0, vgrad(c, 520, 654, '#7a4a30', '#523020'));
      for (let x = 12; x < 3400; x += 170) box(c, x, 542, 146, 90, 4, null, '#a86f46', 6);
      box(c, 0, 512, 3400, 15, 0, '#d9a441');
      for (let i = 0; i < 6; i++) {
        const x = 140 + i * 570;
        glow(c, x + 100, 260, 210, '#fff0c0', 0.5);
        box(c, x - 24, 236, 248, 204, 8, '#e0a83c', '#8a5a1a', 5);
        box(c, x - 4, 256, 208, 164, 2, ['#f7ead0', '#b9d8c8', '#f0f0ea'][i % 3]);
        c.save();
        c.beginPath();
        c.rect(x, 260, 200, 156);
        c.clip();
        pics[i % 3](x, 260);
        c.restore();
        // Column between the paintings
        const cx = x + 370;
        box(c, cx - 48, 200, 96, 452, 0, hgrad(c, cx - 48, cx + 48, ...STONE));
        for (const d of [-30, -10, 10, 30]) line(c, [[cx + d, 244], [cx + d, 608]], 'rgba(110,96,76,.35)', 6);
        box(c, cx - 68, 180, 136, 48, 8, '#f7f0e2');
        box(c, cx - 64, 612, 128, 40, 6, '#e6dcc8');
      }
    },
    ground(c) {
      const r = seeded(173);
      tiles(c, '#f0e2c4', '#8c5a4a', 200);
      c.fillStyle = vgrad(c, 0, 440, 'rgba(255,240,210,.1)', 'rgba(50,24,20,.42)');
      c.fillRect(0, 0, 3600, 440);
      poly(c, [[0, 150], [3600, 150], [3600, 262], [0, 262]], 'rgba(190,40,62,.86)');
      for (const y of [160, 252]) line(c, [[0, y], [3600, y]], '#ffd15c', 7);
      lightPools(c, r, 18, 'rgba(255,240,190,.22)');
      shade(c);
    },
    front(c, w) {
      lamps(c, w, '#d9a441', 4);
      for (const s of [0, 1]) blob(c, (s ? [[w - 210, -20], [w - 110, 74], [w - 60, 210], [w + 30, 300], [w + 30, -20]] : [[210, -20], [110, 74], [60, 210], [-30, 300], [-30, -20]]), hgrad(c, s ? w - 200 : 0, s ? w : 200, '#8f2436', '#c23a50'));
    },
  },
});

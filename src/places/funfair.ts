import { ball, blob, box, curve, ell, glow, hgrad, line, poly, sign, vgrad, type Ctx } from '../art/paint';
import { seeded } from '../game/world';
import { bunting, fringe, lightPools, person, shade, specks, stars } from './kit';
import { place } from './place';

/** Striped canvas roof with a wavy edge. */
function awning(c: Ctx, x: number, y: number, w: number, h: number, n: number, a: string, b: string) {
  const s = w / n;
  for (let i = 0; i < n; i++) {
    poly(c, [[x + w * 0.1 + i * s * 0.8, y], [x + w * 0.1 + (i + 1) * s * 0.8, y], [x + (i + 1) * s, y + h], [x + i * s, y + h]], i % 2 ? a : b);
    ell(c, x + (i + 0.5) * s, y + h, s / 2, s * 0.42, i % 2 ? a : b);
  }
}

export const funfair = place({
  id: 'funfair',
  name: 'Funfair Night',
  tagline: 'Tents, balloons and prize stalls',
  air: 'crowd',
  species: [
    ['Candyfloss Cub', 'G', 'Sticky paws, sticky getaway.', '#f7b4d4 #a8557c #fff0f8 #8fd4ff', 'round stub plain bow'],
    ['Juggling Gerbil', 'S', 'Drops nothing except hints.', '#e0ab66 #7d5220 #fff4dc #e8433f', 'round thin plain none'],
    ['Carousel Colt', 'S', 'Goes round in circles. Very fast circles.', '#f4efe6 #a8764c #ffffff #8a7bf0', 'cat bushy patch bow'],
    ['Popcorn Poodle', 'G', 'Butter, salt, vanish.', '#fdf6e4 #b5986a #ffffff #e8433f', 'floppy curl plain cap'],
    ['Mirror Marten', 'B', 'Which one is the real one?', '#7a5570 #33203a #f4dcea #6fe0f0', 'small bushy mask shades'],
    ['Strongman Bulldog', 'T', 'Lifts the bell and the hammer.', '#c99c7a #6a4430 #fff2e4 #2f6fd8', 'small stub patch tophat'],
    ['Fortune Ferret', 'B', 'Saw you coming.', '#8a6fa8 #3c2852 #f0e4fa #ffd447', 'small thin face wizard'],
    ['Ringmaster Lion', 'L', 'The show goes on, with or without you.', '#eda83c #a8431c #fff2d4 #e8433f', 'round thin mane tophat'],
  ],
  covers: [
    ['tent', 390, 410, 'side'],
    ['ticket', 240, 400, 'side', 'text'],
    ['prizes', 400, 260, 'top', 'text'],
    ['horse', 350, 330, 'side'],
    ['cannon', 380, 250, 'top'],
    ['drum', 320, 230, 'top'],
  ],
  water: ['tub', 290, 120, -30, -66],
  food: ['corn', 190, 140, -96, -8],
  mover: ['train', 700, 300],
  props: {
    tent(c, w, h) {
      box(c, 24, 170, w - 48, h - 172, 0, '#fff3e0');
      for (let i = 0; i < 9; i += 2) box(c, 24 + (i * (w - 48)) / 9, 170, (w - 48) / 9, h - 172, 0, '#e8433f');
      poly(c, [[w / 2, 200], [w / 2 + 68, h], [w / 2 - 68, h]], '#4a1a3a');
      for (const s of [-1, 1]) poly(c, [[w / 2, 196], [w / 2 + s * 90, h], [w / 2 + s * 46, h]], '#ffd15c');
      for (let i = 0; i < 8; i++) poly(c, [[w / 2, 30], [(i * w) / 8, 166], [((i + 1) * w) / 8, 166]], i % 2 ? '#fff3e0' : '#e8433f');
      for (let i = 0; i < 8; i++) ell(c, ((i + 0.5) * w) / 8, 166, w / 16, 21, i % 2 ? '#e8433f' : '#ffd15c');
      line(c, [[w / 2, 34], [w / 2, -16]], '#8a5a2a', 7);
      poly(c, [[w / 2, -18], [w / 2 + 56, -4], [w / 2, 12]], '#6fe0f0');
    },
    ticket(c, w, h) {
      box(c, 18, 90, w - 36, h - 92, 8, hgrad(c, 18, w - 18, '#4a5fd0', '#33409c', '#222b6e'));
      box(c, 38, 134, w - 76, 106, 12, '#ffe9a8', '#ffd15c', 8);
      box(c, 54, 150, w - 108, 74, 6, '#4a2a5a');
      box(c, 28, 238, w - 56, 22, 6, '#ffd15c');
      for (let i = 0; i < 4; i++) box(c, 36 + i * 44, 276, 32, 104, 6, 'rgba(255,255,255,.14)');
      awning(c, 0, 14, w, 78, 6, '#e8433f', '#fff3e0');
      box(c, 24, -8, w - 48, 52, 12, '#ffd15c');
      sign(c, 'TICKETS', w / 2, 19, 41, '#8a2433');
    },
    prizes(c, w, h) {
      for (const [x, col] of [[74, '#ff9ecf'], [158, '#8fd4ff'], [242, '#ffd15c'], [326, '#a5e88a']] as const) {
        for (const d of [-24, 24]) ell(c, x + d, 14, 15, 15, col);
        ell(c, x, 42, 38, 36, ball(c, x, 42, 38, col));
        for (const d of [-12, 12]) ell(c, x + d, 36, 5, 6, '#1d1a38');
        ell(c, x, 50, 13, 9, '#ffffff');
        ell(c, x, 47, 5, 4, '#1d1a38');
      }
      box(c, 0, 74, w, h - 76, 10, vgrad(c, 74, h, '#36b3a4', '#1c6a66'));
      for (let i = 0; i < 10; i++) ell(c, 20 + i * 40, 78, 21, 24, i % 2 ? '#fff3e0' : '#e8433f');
      sign(c, 'WIN!', w / 2, 176, 88, '#ffe27a');
    },
    horse(c, w, h) {
      box(c, 12, h - 56, w - 24, 54, 12, vgrad(c, h - 56, h, '#e8433f', '#8f1d2a'));
      for (let i = 0; i < 8; i++) ell(c, 36 + i * 40, h - 28, 9, 9, '#ffe27a');
      box(c, w / 2 - 9, -30, 18, h - 26, 8, hgrad(c, w / 2 - 9, w / 2 + 9, '#ffe9a0', '#d9a02a'));
      const b = '#fff6ec';
      for (const [x, d] of [[92, -18], [126, 10], [220, -6], [250, 30]]) box(c, x + d * 0.3, 186, 27, h - 236, 10, '#ead8c8');
      blob(c, [[60, 130], [130, 96], [230, 104], [268, 150], [250, 226], [160, 240], [80, 226], [50, 180]], ball(c, 160, 160, 130, b));
      blob(c, [[216, 140], [236, 60], [270, 22], [318, 50], [340, 92], [310, 106], [286, 96], [272, 170]], ball(c, 270, 90, 90, b));
      blob(c, [[262, 10], [238, 44], [212, 110], [232, 130], [250, 80], [276, 36]], '#8a7bf0');
      blob(c, [[56, 140], [16, 150], [6, 220], [30, 252], [40, 200], [68, 176]], '#8a7bf0');
      ell(c, 296, 62, 7, 9, '#1d1a38');
      blob(c, [[118, 92], [206, 96], [214, 158], [160, 176], [112, 156]], '#e8433f', '#ffd15c', 8);
    },
    cannon(c, _w, h) {
      c.save();
      c.translate(140, 130);
      c.rotate(-0.3);
      box(c, -120, -66, 330, 132, [60, 22, 22, 60], vgrad(c, -66, 66, '#7f6ff0', '#4a3ab0', '#2a2170'));
      box(c, 178, -78, 40, 156, 12, '#ffd15c');
      box(c, 10, -68, 26, 136, 4, '#ffd15c');
      ell(c, 100, 0, 24, 24, '#ffe27a');
      c.restore();
      box(c, 50, h - 90, 230, 72, 14, '#c9382f');
      for (const [x, r] of [[106, 66], [258, 48]]) {
        ell(c, x, h - r, r, r, '#e8433f', '#8f1d2a', 6);
        for (let i = 0; i < 4; i++) line(c, [[x - Math.cos(i * 0.785) * r * 0.8, h - r - Math.sin(i * 0.785) * r * 0.8], [x + Math.cos(i * 0.785) * r * 0.8, h - r + Math.sin(i * 0.785) * r * 0.8]], '#ffd15c', 7);
        ell(c, x, h - r, r * 0.25, r * 0.25, '#ffd15c');
      }
    },
    drum(c, w, h) {
      box(c, 0, 26, w, h - 28, [10, 10, 40, 40], hgrad(c, 0, w, '#4fb4e8', '#2f6fd8', '#1b3f86'));
      for (let i = 0; i < 6; i++) poly(c, [[(i * w) / 6, 50], [((i + 0.5) * w) / 6, h - 30], [((i + 1) * w) / 6, 50]], i % 2 ? '#ffd15c' : '#fff3e0');
      ell(c, w / 2, 28, w / 2, 25, '#e8433f');
      ell(c, w / 2, 24, w / 2 - 14, 17, '#fff3e0');
      box(c, 0, h - 42, w, 22, 8, '#e8433f');
      for (const s of [-1, 1]) ell(c, w / 2 + s * 40, 10, 34, 12, '#ffd15c');
    },
    tub(c, w, h) {
      ell(c, w / 2, 40, w / 2 - 10, 22, vgrad(c, 18, 62, '#2f8fd4', '#8fe4fa'));
      for (const [x, col] of [[88, '#ffd15c'], [146, '#ffd15c'], [204, '#ff9ecf']] as const) {
        ell(c, x, 36, 21, 12, ball(c, x, 36, 21, col));
        ell(c, x + 13, 20, 12, 12, col);
        poly(c, [[x + 23, 18], [x + 34, 22], [x + 23, 26]], '#ff8a3c');
        ell(c, x + 16, 17, 2.6, 3, '#1d1a38');
      }
      poly(c, [[2, 44], [w - 2, 44], [w - 24, h], [24, h]], vgrad(c, 44, h, '#e8433f', '#8f1d2a'));
      for (let i = 1; i < 6; i++) ell(c, (i * w) / 6, 82, 13, 13, '#ffe27a');
    },
    corn(c, _w, h) {
      ell(c, 62, 40, 50, 45, ball(c, 62, 40, 50, '#ff9ecf'));
      ell(c, 42, 28, 20, 17, 'rgba(255,255,255,.4)');
      poly(c, [[44, 76], [80, 76], [62, h]], '#fff3e0', '#c9a87a', 3);
      box(c, 112, 60, 66, h - 62, 6, '#ffffff');
      for (const x of [112, 138, 164]) box(c, x, 60, 13, h - 62, 0, '#e8433f');
      for (const [x, y] of [[118, 54], [138, 42], [158, 50], [174, 58], [146, 58]]) ell(c, x, y, 16, 14, '#fff0b8', '#e0b860', 3);
    },
    train(c, _w, h) {
      for (const [x, col] of [[0, '#ffb02e'], [236, '#36b3a4']] as const) {
        box(c, x + 4, 120, 216, h - 158, 26, vgrad(c, 120, h, col, col));
        for (const d of [66, 156]) {
          ell(c, x + d, 92, 31, 31, d === 66 ? '#f2c39b' : '#a86b45');
          blob(c, [[x + d - 34, 90], [x + d - 26, 54], [x + d + 26, 54], [x + d + 34, 90], [x + d, 70]], d === 66 ? '#6b3a1e' : '#2b1c18');
        }
        box(c, x + 4, 150, 216, 17, 0, '#fff3e0');
        for (const d of [54, 168]) ell(c, x + d, h - 34, 33, 33, '#2a2440', '#ffd15c', 9);
      }
      box(c, 470, 96, 226, h - 134, [20, 60, 30, 20], '#e8433f');
      box(c, 480, 14, 110, 100, 12, '#8f1d2a', '#ffd15c', 8);
      box(c, 622, 36, 40, 66, 8, '#2a2440');
      ell(c, 676, 160, 18, 18, '#fff6c0');
      for (const d of [524, 644]) ell(c, d, h - 36, 36, 36, '#2a2440', '#ffd15c', 9);
    },
  },
  backdrop: {
    dust: 0xffe27a,
    haze: 0xff9ecf,
    bits: [0xff9ecf, 0xffe27a, 0x6fe0f0],
    far(c) {
      const r = seeded(181);
      c.fillStyle = vgrad(c, 0, 660, '#1a1450', '#46277e', '#a8418c', '#ff9d7a');
      c.fillRect(0, 0, 3000, 760);
      stars(c, r, 3000, 360, 170);
      // Rollercoaster in the distance
      for (let x = 0; x < 3000; x += 44) line(c, [[x, 680], [x, 480 - Math.sin(x / 190) * 90 - Math.sin(x / 75) * 20]], 'rgba(60,24,90,.55)', 5);
      for (const d of [0, 14]) line(c, Array.from({ length: 152 }, (_, i) => [i * 20, 480 + d - Math.sin((i * 20) / 190) * 90 - Math.sin((i * 20) / 75) * 20]), d ? '#5a2a86' : '#ff6fae', 7);
    },
    mid(c) {
      const r = seeded(182);
      for (const x of [640, 2700]) {
        // Big wheel
        const y = 370;
        glow(c, x, y, 330, '#ffb0e0', 0.35);
        poly(c, [[x - 110, 654], [x - 8, y], [x + 8, y], [x + 110, 654], [x + 90, 654], [x, y + 50], [x - 90, 654]], '#5a3a9c');
        ell(c, x, y, 220, 220, null, '#ffe27a', 9);
        ell(c, x, y, 190, 190, null, '#ff6fae', 6);
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const [px, py] = [x + Math.cos(a) * 220, y + Math.sin(a) * 220];
          line(c, [[x, y], [px, py]], 'rgba(255,255,255,.55)', 4);
          const col = ['#ff6b5e', '#ffd15c', '#6fe0f0', '#8a7bf0'][i % 4];
          box(c, px - 23, py + 6, 46, 36, [6, 6, 18, 18], col);
          box(c, px - 25, py - 12, 50, 12, 6, '#fff3e0');
        }
        ell(c, x, y, 27, 27, '#ffe27a');
      }
      for (const [x, a] of [[1200, '#e8433f'], [1680, '#36a8d4'], [2170, '#8a5fd0'], [60, '#36b3a4'], [3180, '#ffb02e']] as const) {
        box(c, x - 160, 470, 320, 184, 0, '#fff3e0');
        for (let i = 0; i < 9; i += 2) box(c, x - 160 + i * 35.6, 470, 35.6, 184, 0, a);
        for (let i = 0; i < 8; i++) poly(c, [[x, 300], [x - 184 + i * 46, 474], [x - 138 + i * 46, 474]], i % 2 ? '#fff3e0' : a);
        for (let i = 0; i < 8; i++) ell(c, x - 161 + i * 46, 474, 23, 15, i % 2 ? a : '#ffe27a');
        poly(c, [[x, 500], [x + 46, 654], [x - 46, 654]], '#3a1a4a');
        poly(c, [[x, 254], [x + 46, 268], [x, 284]], '#ffe27a');
        line(c, [[x, 254], [x, 304]], '#fff3e0', 5);
      }
      for (let i = 0; i < 20; i++) person(c, 60 + i * 172 + r() * 60, 650, 0.8 + r() * 0.2, i);
      for (let i = 0; i < 80; i++) {
        const x = i * 43;
        const y = 420 + Math.abs(Math.sin(x / 270)) * 46;
        glow(c, x, y, 20, '#ffe27a', 0.7);
        ell(c, x, y, 6, 7, '#fff6c8');
      }
    },
    ground(c) {
      const r = seeded(183);
      c.fillStyle = vgrad(c, 0, 440, '#c98a8a', '#a8627c', '#5a2f5c');
      c.fillRect(0, 0, 3600, 440);
      for (let i = 0; i < 9; i++) {
        const x = i * 420;
        poly(c, [[x, 0], [x + 200, 0], [x + 120 + (x - 1500) * 0.14, 440], [x - 120 + (x - 1500) * 0.14, 440]], 'rgba(255,226,170,.13)');
      }
      specks(c, r, 420, ['#ff9ecf', '#ffe27a', '#6fe0f0', '#ffffff', '#ff6b5e'], 6);
      lightPools(c, r, 26, 'rgba(255,210,130,.24)');
      shade(c, '#1a0a30');
    },
    front(c, w) {
      const r = seeded(184);
      bunting(c, w, ['#ff6b5e', '#ffe27a', '#6fe0f0', '#ff9ecf'], 160);
      fringe(r, w, (x, e, k) => {
        if (e < 0.72) return;
        const y = 40 + k * 190;
        const col = ['#ff6b5e', '#ffd15c', '#6fe0f0', '#ff9ecf', '#8a7bf0'][Math.floor(k * 5)];
        curve(c, x, y + 40, x + 12, y + 110, x, y + 170, 'rgba(255,255,255,.5)', 3);
        ell(c, x, y, 38, 46, ball(c, x, y, 42, col));
      }, 46);
    },
  },
});

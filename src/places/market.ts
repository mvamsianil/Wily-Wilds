import { ball, box, curve, ell, hgrad, line, poly, sign, vgrad } from '../art/paint';
import { wheel } from '../art/shared';
import { seeded } from '../game/world';
import { bunting, crate, lamps, lightPools, shade, tiles } from './kit';
import { place } from './place';

export const market = place({
  id: 'market',
  name: 'Snack Market',
  tagline: 'Trolleys, melons and freezers',
  air: 'room',
  species: [
    ['Coupon Cat', 'G', 'Two fish for the price of none.', '#f0a860 #a85a20 #fff4e0 #e8433f', 'cat thin stripes none'],
    ['Trolley Pup', 'S', 'Races trolleys down aisle five.', '#b8c0cc #5a6474 #ffffff #ff8a3c', 'floppy curl patch goggles'],
    ['Melon Mole', 'G', 'Knocks on every melon. Eats every melon.', '#7a6a78 #3a3040 #f2dfe2 #63b54c', 'none stub plain leaf'],
    ['Frosty Ferret', 'S', 'Lives behind the ice cream.', '#e8eef5 #7a8ca8 #ffffff #4fb4e8', 'small thin mask beanie'],
    ['Checkout Chinchilla', 'B', 'Never picks the slow queue.', '#a8adc0 #585d74 #f8f8ff #ff6fae', 'round bushy plain bow'],
    ['Bargain Boar', 'T', 'Nobody pushes in front of it.', '#8a6a58 #40291f #edd8c8 #ffd15c', 'cat curl spikes none'],
    ['Security Squirrel', 'B', 'Watches twelve cameras at once.', '#96602f #452a10 #ffe6c4 #2a3a5e', 'small bushy face shades'],
    ['Midnight Snacker', 'L', 'The reason the shelves are empty.', '#4a4468 #1d1934 #d9d2f0 #ffd447', 'cat ring mask crown'],
  ],
  covers: [
    ['trolley', 360, 260, 'top'],
    ['stand', 390, 270, 'top', 'text'],
    ['fridge', 240, 410, 'side', 'text'],
    ['tins', 320, 300, 'side'],
    ['till', 420, 240, 'top', 'text'],
    ['melons', 340, 240, 'top'],
  ],
  water: ['spill', 280, 130, -106, -14],
  food: ['cake', 200, 120, -98, -8],
  props: {
    trolley(c, w, h) {
      for (const [x, y, rad, col] of [[90, 50, 34, '#63b54c'], [160, 40, 38, '#ffb02e'], [230, 52, 34, '#e8433f']] as const) ell(c, x, y, rad, rad, ball(c, x, y, rad, col));
      box(c, 184, -10, 46, 80, 6, '#5fa8f0');
      poly(c, [[20, 58], [w - 40, 58], [w - 76, h - 62], [56, h - 62]], vgrad(c, 58, h, '#e6ecf3', '#a3b0c0'));
      for (let i = 1; i < 10; i++) line(c, [[20 + i * 30, 60], [56 + i * 23, h - 64]], 'rgba(40,60,90,.35)', 5);
      for (const y of [90, 126, 162]) line(c, [[36, y], [w - 52, y]], 'rgba(40,60,90,.35)', 5);
      box(c, 0, 44, w - 26, 20, 10, '#e8433f');
      line(c, [[w - 36, 52], [w - 4, 22]], '#e8433f', 17);
      box(c, 46, h - 66, w - 116, 38, 6, '#5d6b80');
      wheel(c, 84, h - 22, 22);
      wheel(c, w - 104, h - 22, 22);
    },
    stand(c, w, h, r) {
      for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
        const x = 40 + i * 39;
        const col = i < 3 ? '#e8433f' : i < 6 ? '#ffb02e' : '#7fc34a';
        ell(c, x, 56 - row * 28 + r() * 8, 26, 25, ball(c, x, 50 - row * 28, 26, col), 'rgba(60,20,10,.3)', 3);
      }
      crate(c, 0, 68, w, h - 70, '#c98f50');
      for (const x of [w / 3, (w * 2) / 3]) box(c, x - 6, 70, 12, h - 74, 0, '#8a5a2a');
      box(c, 24, 118, w - 48, 82, 10, '#2f6b52');
      sign(c, 'FRESH!', w / 2, 161, 62, '#fff6d8');
    },
    fridge(c, w, h) {
      box(c, 0, 0, w, h - 4, 14, hgrad(c, 0, w, '#5fb8f0', '#2f7fc4', '#1d5088'));
      box(c, 18, 62, w - 36, h - 116, 8, vgrad(c, 62, h, '#eafaff', '#a8dcf5'));
      const cols = ['#ff6b5e', '#ffd15c', '#6fcf7a', '#8a7bf0', '#ff9ecf'];
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 5; x++) {
          box(c, 28 + x * 38, 84 + y * 74, 28, 48, 8, cols[(x * 2 + y) % 5]);
          box(c, 36 + x * 38, 74 + y * 74, 12, 14, 3, '#ffffff');
        }
        box(c, 18, 132 + y * 74, w - 36, 7, 0, '#8d9db4');
      }
      poly(c, [[40, 62], [96, 62], [46, h - 54], [18, h - 54], [18, 160]], 'rgba(255,255,255,.3)');
      sign(c, 'ICE COLD', w / 2, 34, 42, '#ffffff');
    },
    tins(c, w, h) {
      const cols = ['#e8433f', '#ffb02e', '#36a8c0'];
      for (let row = 0; row < 4; row++) {
        const n = 4 - (row > 1 ? row - 1 : 0);
        for (let i = 0; i < n; i++) {
          const tw = 80;
          const x = w / 2 + (i - n / 2) * tw;
          const y = h - (row + 1) * 74;
          box(c, x, y, tw - 1, 74, 10, hgrad(c, x, x + tw, '#e8eef5', '#a3b0c0'));
          box(c, x, y + 12, tw - 1, 50, 0, cols[(i + row) % 3]);
          ell(c, x + tw / 2, y + 37, 18, 17, '#fff6e0');
          ell(c, x + tw / 2, y + 37, 9, 9, cols[(i + row + 1) % 3]);
        }
      }
    },
    till(c, w, h) {
      box(c, 0, 66, w, h - 68, 10, vgrad(c, 66, h, '#ff8a3c', '#c9541a'));
      box(c, 0, 56, w, 30, 8, '#3a4058');
      for (let i = 0; i < 8; i++) box(c, 12 + i * 34, 62, 24, 8, 3, '#5d6680');
      box(c, w - 130, -8, 100, 68, 8, '#2a2f45');
      box(c, w - 120, 0, 80, 36, 4, '#7ff0c0');
      box(c, 40, 20, 50, 40, 5, '#8a7bf0');
      ell(c, 128, 40, 21, 20, ball(c, 128, 40, 21, '#e8433f'));
      box(c, 160, 6, 32, 54, 8, '#ffffff');
      sign(c, 'PAY HERE', w / 2, 160, 66, '#fff6e0');
    },
    melons(c, w, h) {
      for (const [x, y] of [[70, 96], [w - 70, 96], [w / 2, 88], [118, 50], [w - 118, 50]]) {
        ell(c, x, y, 66, 54, ball(c, x, y, 66, '#4fa84a'), '#1f5a2a', 4);
        for (const d of [-34, -10, 14, 38]) curve(c, x + d, y - 40, x + d * 1.4, y, x + d, y + 42, '#2a7038', 9);
      }
      crate(c, 4, 120, w - 8, h - 122, '#d9a566');
      for (const y of [160, 200]) line(c, [[8, y], [w - 8, y]], '#8a5a2a', 5);
    },
    spill(c, w, h) {
      ell(c, w * 0.44, h - 24, w * 0.42, 22, vgrad(c, h - 46, h, '#3fa4dc', '#a5ebfb'));
      ell(c, w * 0.34, h - 30, 38, 5, 'rgba(255,255,255,.75)');
      c.save();
      c.translate(w - 58, h - 52);
      c.rotate(-0.15);
      box(c, -86, -40, 130, 72, 16, vgrad(c, -40, 32, '#d8f5ff', '#6fc8ec'));
      box(c, -50, -40, 54, 72, 0, '#2f7fc4');
      box(c, -112, -22, 30, 36, 6, '#e8433f');
      c.restore();
    },
    cake(c, w, h) {
      ell(c, w / 2, h - 12, w / 2 - 4, 11, '#ffffff', '#b8c4d8', 4);
      box(c, 26, 48, w - 52, h - 62, [16, 16, 6, 6], vgrad(c, 48, h, '#ff9ecf', '#e0609c'));
      box(c, 26, 78, w - 52, 11, 0, '#fff6e0');
      for (let i = 0; i < 6; i++) ell(c, 42 + i * 23, 52, 14, 13, '#fff6ee');
      for (const x of [68, 100, 132]) ell(c, x, 34, 12, 12, ball(c, x, 34, 12, '#e8433f'));
    },
  },
  backdrop: {
    dust: 0xffffff,
    haze: 0xfff3d0,
    bits: [0xffffff, 0xff8a3c, 0x7fc34a],
    far(c) {
      c.fillStyle = vgrad(c, 0, 700, '#d9f0ea', '#a9dcd4');
      c.fillRect(0, 0, 3000, 760);
      for (let x = 0; x < 3000; x += 250) {
        line(c, [[x, 0], [1500 + (x - 1500) * 0.6, 190]], 'rgba(60,130,130,.2)', 5);
        box(c, x + 60, 60, 130, 20, 8, '#ffffff');
      }
      box(c, 0, 190, 3000, 100, 0, '#e8574a');
      for (let x = 0; x < 3000; x += 480) sign(c, ['FRUIT', 'BREAD', 'SWEETS'][(x / 480) % 3], x + 240, 242, 66, '#fff6e0');
    },
    mid(c) {
      const r = seeded(152);
      const cols = ['#ff6b5e', '#ffb02e', '#ffe27a', '#6fcf7a', '#4fb4e8', '#8a7bf0', '#ff9ecf', '#ffffff'];
      for (let i = 0; i < 8; i++) {
        const x = i * 440;
        box(c, x + 6, 300, 420, 352, 8, '#5a7a8c');
        for (let s = 0; s < 4; s++) {
          const y = 384 + s * 84;
          box(c, x + 16, y - 74, 400, 76, 0, '#35505e');
          let at = x + 22;
          while (at < x + 384) {
            const n = 1 + Math.floor(r() * 3);
            const kind = r();
            const col = cols[Math.floor(r() * cols.length)];
            const pw = 22 + r() * 16;
            for (let k = 0; k < n && at < x + 384; k++) {
              if (kind < 0.35) {
                box(c, at + 2, y - 50, pw - 5, 50, 9, col);
                box(c, at + pw / 2 - 6, y - 62, 11, 15, 3, '#ffffff');
              } else if (kind < 0.7) {
                box(c, at, y - 60, pw - 2, 60, 3, col);
                box(c, at + 4, y - 40, pw - 10, 15, 2, 'rgba(255,255,255,.7)');
              } else ell(c, at + pw / 2, y - 17, pw / 2, 17, ball(c, at + pw / 2, y - 17, 18, col));
              at += pw;
            }
          }
          box(c, x + 10, y, 412, 12, 2, '#f7f3e8');
          for (let k = 0; k < 4; k++) box(c, x + 40 + k * 100, y + 1, 38, 10, 2, '#ffd15c');
        }
      }
    },
    ground(c) {
      const r = seeded(153);
      tiles(c, '#f4f0e2', '#b9dcd6', 190);
      c.fillStyle = vgrad(c, 0, 440, 'rgba(255,255,255,.15)', 'rgba(60,110,120,.3)');
      c.fillRect(0, 0, 3600, 440);
      lightPools(c, r, 20, 'rgba(255,255,255,.4)');
      shade(c, '#17405a');
    },
    front(c, w) {
      lamps(c, w, '#36a8c0', 5);
      bunting(c, w, ['#e8574a', '#fff6e0', '#36b3a4'], 100);
    },
  },
});

import { ball, box, curve, ell, glow, hgrad, line, poly, sign, vgrad, type Ctx } from '../art/paint';
import { wheel } from '../art/shared';
import { seeded } from '../game/world';
import { boards, bunting, lamps, lightPools, shade } from './kit';
import { place } from './place';

function basketball(c: Ctx, x: number, y: number, r: number) {
  ell(c, x, y, r, r, ball(c, x, y, r, '#f08a3c'), '#4a2110', r * 0.08);
  line(c, [[x, y - r], [x, y + r]], '#4a2110', r * 0.07);
  line(c, [[x - r, y], [x + r, y]], '#4a2110', r * 0.07);
  curve(c, x - r * 0.7, y - r * 0.7, x - r * 0.1, y, x - r * 0.7, y + r * 0.7, '#4a2110', r * 0.07);
  curve(c, x + r * 0.7, y - r * 0.7, x + r * 0.1, y, x + r * 0.7, y + r * 0.7, '#4a2110', r * 0.07);
}

export const court = place({
  id: 'court',
  name: 'Slam Dunk Court',
  tagline: 'Ball racks, benches and trophies',
  air: 'crowd',
  species: [
    ['Rebound Rabbit', 'S', 'Whatever goes up, it gets there first.', '#f2ece0 #8a7a66 #ffffff #f05a28', 'long stub plain headband'],
    ['Bench Bear', 'T', 'Has never left the bench. Loves the bench.', '#8a5a38 #452815 #f0d6b8 #2f6fd8', 'round stub face cap'],
    ['Towel Terrier', 'G', 'Keeps the towels, and the snacks inside them.', '#d9c3a0 #7c6038 #fff8ea #36c5b0', 'small curl patch scarf'],
    ['Buzzer Badger', 'B', 'Waits until the very last second.', '#6d7486 #23262f #f6f6f2 #ffc13d', 'round stub mask headband'],
    ['Dunking Dingo', 'S', 'Jumps first and thinks later.', '#e0904a #7a3f14 #fff0da #8a4fd8', 'fox bushy plain headband'],
    ['Referee Zebu', 'T', 'Thick skin. Hears no complaints.', '#b9b3aa #544c44 #f7f4ee #23262f', 'horn thin stripes none'],
    ['Playmaker Puma', 'B', 'Looks left and goes right.', '#c9986a #5c3a20 #fff0dc #2f6fd8', 'cat thin plain shades'],
    ['Slam Tiger', 'L', 'Most valuable player, nine years running.', '#f58a2c #3a1c0c #fff3dc #ffd447', 'cat thin stripes crown'],
  ],
  covers: [
    ['rack', 360, 250, 'top'],
    ['bench', 420, 220, 'top', 'text'],
    ['machine', 230, 400, 'side', 'text'],
    ['trophy', 260, 390, 'side', 'text'],
    ['mats', 370, 230, 'top'],
    ['speaker', 230, 330, 'side'],
  ],
  water: ['jug', 270, 160, -112, -14],
  food: ['nachos', 200, 110, -98, -8],
  mover: ['cleaner', 440, 300],
  props: {
    rack(c, w, h) {
      box(c, 16, 60, w - 32, h - 90, 8, vgrad(c, 60, h, '#33415f', '#1c2540'));
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 4; i++) basketball(c, 62 + i * 79, 48 + row * 88, 42);
        box(c, 4, 88 + row * 88, w - 8, 16, 8, '#c3cad6');
      }
      box(c, 0, 20, 16, h - 44, 8, '#8d97a8');
      box(c, w - 16, 20, 16, h - 44, 8, '#8d97a8');
      for (const x of [40, w - 40]) wheel(c, x, h - 22, 22);
    },
    bench(c, w, h) {
      box(c, 34, 40, w - 68, h - 44, 10, vgrad(c, 40, h, '#2f6fd8', '#1b3f86'));
      sign(c, 'HOME', w / 2, h * 0.68, 64, 'rgba(255,255,255,.85)');
      box(c, 0, 26, w, 34, 14, vgrad(c, 26, 60, '#ffd15c', '#e39a22'));
      box(c, 70, 4, 110, 30, 8, '#ffffff');
      box(c, 70, 18, 110, 7, 0, '#e5383b');
      basketball(c, w - 90, 2, 28);
    },
    machine(c, w, h) {
      box(c, 4, 4, w - 8, h - 6, 16, hgrad(c, 0, w, '#f0605a', '#d2323c', '#8f1d2a'));
      box(c, 20, 60, w - 78, 230, 8, '#16203c');
      const cols = ['#ffd15c', '#6fe0c0', '#ff9ecf', '#8fb8ff', '#ff8a5c'];
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) box(c, 28 + x * 34, 70 + y * 56, 25, 40, 7, cols[(x + y * 2) % 5]);
        box(c, 20, 112 + y * 56, w - 78, 6, 0, '#5d6878');
      }
      box(c, w - 48, 90, 30, 70, 5, '#16203c');
      for (let i = 0; i < 3; i++) ell(c, w - 33, 184 + i * 24, 8, 8, '#ffd15c');
      box(c, 30, 314, w - 60, 46, 8, '#16203c');
      sign(c, 'FIZZ', w / 2, 34, 44, '#ffffff');
    },
    trophy(c, w, h) {
      box(c, 20, h - 190, w - 40, 188, 10, vgrad(c, h - 190, h, '#3a3560', '#1d1a38'));
      box(c, 44, h - 150, w - 88, 60, 8, '#ffd15c');
      sign(c, 'MVP', w / 2, h - 119, 46, '#7a4a10');
      box(c, 8, h - 204, w - 16, 26, 8, '#544d86');
      for (const s of [-1, 1]) ell(c, w / 2 + s * 74, 64, 32, 36, null, '#e0a02a', 13);
      poly(c, [[w / 2 - 78, 8], [w / 2 + 78, 8], [w / 2 + 46, 124], [w / 2 - 46, 124]], hgrad(c, w / 2 - 78, w / 2 + 78, '#fff0b0', '#ffc83d', '#c9821a'));
      box(c, w / 2 - 17, 120, 34, 46, 0, '#e0a02a');
      box(c, w / 2 - 56, 160, 112, 28, 6, '#ffc83d');
    },
    mats(c, w, h) {
      ['#e5383b', '#2f6fd8', '#ffc13d', '#36b37e'].forEach((col, i) => {
        const y = h - (i + 1) * 55;
        box(c, (i % 2) * 14, y, w - 14, 56, 16, col);
        box(c, (i % 2) * 14 + 12, y + 6, w - 40, 11, 5, 'rgba(255,255,255,.35)');
        box(c, (i % 2) * 14, y + 42, w - 14, 14, [0, 0, 14, 14], 'rgba(0,0,30,.2)');
      });
    },
    speaker(c, w, h) {
      box(c, 2, 2, w - 4, h - 4, 16, hgrad(c, 0, w, '#4a4f66', '#2b2f42', '#171a28'));
      for (const [y, r] of [[82, 50], [218, 82]]) {
        ell(c, w / 2, y, r + 10, r + 10, '#8d97a8');
        ell(c, w / 2, y, r, r, ball(c, w / 2, y, r, '#23263a'));
        ell(c, w / 2, y, r * 0.38, r * 0.38, ball(c, w / 2, y, r * 0.4, '#f05a28'));
      }
    },
    jug(c, w, h) {
      ell(c, w * 0.4, h - 22, w * 0.39, 20, vgrad(c, h - 42, h, '#2f86c8', '#8fe4fa'));
      const x = w - 70;
      box(c, x - 58, 34, 116, h - 56, 18, vgrad(c, 34, h, '#ff9d3c', '#e0641a'));
      box(c, x - 64, 14, 128, 34, 12, '#ffffff');
      box(c, x - 40, 78, 80, 34, 6, '#ffffff');
      curve(c, x - 58, 106, x - 86, 104, x - 90, h - 26, '#9be4fa', 9);
    },
    nachos(c, w, h) {
      for (const [x, y, a] of [[44, 34, 0.2], [84, 20, -0.3], [124, 30, 0.4], [156, 40, -0.1], [102, 44, 0.1]]) poly(c, [[x - 34, y + 26], [x + a * 30, y - 24], [x + 34, y + 24]], '#ffc83d', '#c9821a', 4);
      poly(c, [[4, 48], [w - 4, 48], [w - 26, h - 2], [26, h - 2]], '#e5383b', '#8f1d2a', 4);
      sign(c, 'CRUNCH', w / 2, 78, 32, '#fff3dc');
    },
    cleaner(c, w, h) {
      box(c, 20, 110, w - 60, h - 150, 34, vgrad(c, 110, h, '#5fd0c0', '#2a9484', '#17584f'));
      box(c, 50, 40, 150, 100, 20, '#23263a');
      box(c, 210, 70, 130, 60, 14, '#ffd15c');
      sign(c, 'SHINY', w * 0.48, 180, 50, '#ffffff');
      line(c, [[330, 110], [360, 20]], '#23263a', 12);
      ell(c, 362, 18, 38, 10, '#23263a');
      box(c, w - 130, h - 42, 130, 38, 14, '#ff9ecf');
      wheel(c, 90, h - 40, 40);
      wheel(c, 250, h - 34, 34);
    },
  },
  backdrop: {
    dust: 0xfff0d0,
    haze: 0xffe0a0,
    bits: [0xffffff, 0xffc13d],
    far(c) {
      c.fillStyle = vgrad(c, 0, 700, '#2b2350', '#50367e', '#8a4a86');
      c.fillRect(0, 0, 3000, 760);
      for (let x = 0; x < 3000; x += 300) {
        poly(c, [[x, 0], [x + 36, 0], [x + 160, 200], [x + 124, 200]], 'rgba(255,255,255,.07)');
        poly(c, [[x + 300, 0], [x + 264, 0], [x + 140, 200], [x + 176, 200]], 'rgba(255,255,255,.07)');
        glow(c, x + 150, 110, 210, '#ffe6a8', 0.55);
        box(c, x + 92, 92, 116, 26, 8, '#fff8dc');
      }
      box(c, 0, 196, 3000, 20, 0, '#1f1940');
    },
    mid(c) {
      const r = seeded(122);
      const shirts = ['#e5383b', '#ffc13d', '#2f6fd8', '#36b37e', '#f7f4ee', '#b48cff'];
      const skins = ['#f2c39b', '#a86b45', '#7a4a30', '#dca077'];
      for (let row = 0; row < 7; row++) {
        const y = 270 + row * 44;
        box(c, 0, y + 6, 3400, 44, 0, row % 2 ? '#3a2f66' : '#443775');
        for (let x = 14 + (row % 2) * 17; x < 3400; x += 36) {
          if (r() < 0.16) continue;
          box(c, x - 13, y - 8, 26, 32, 9, shirts[Math.floor(r() * 6)]);
          ell(c, x, y - 17, 9, 10, skins[Math.floor(r() * 4)]);
        }
      }
      box(c, 0, 230, 3400, 350, 0, 'rgba(58,40,110,.45)');
      const ads = [['SLAM', '#e5383b'], ['BOUNCE!', '#2f6fd8'], ['FIZZ', '#f08a3c'], ['TEAM PAW', '#36b37e']];
      for (let i = 0; i * 300 < 3400; i++) {
        box(c, i * 300, 572, 296, 74, 6, ads[i % 4][1]);
        sign(c, ads[i % 4][0], i * 300 + 148, 611, 46, '#ffffff');
      }
      for (const x of [380, 1700, 3020]) {
        box(c, x + 90, 330, 26, 320, 4, '#8d97a8');
        box(c, x, 180, 206, 142, 10, '#ffffff', '#e5383b', 10);
        box(c, x + 66, 244, 74, 54, 2, null, '#e5383b', 8);
        ell(c, x + 103, 326, 48, 10, null, '#f05a28', 11);
        for (let k = -3; k < 4; k++) line(c, [[x + 103 + k * 15, 332], [x + 103 + k * 9, 392]], '#ffffff', 4);
        line(c, [[x + 66, 356], [x + 140, 356]], '#ffffff', 4);
      }
    },
    ground(c) {
      const r = seeded(123);
      boards(c, ['#eebb74', '#dd9b50', '#a8662a'], 'rgba(120,64,20,.3)');
      const m = 1800;
      line(c, [[0, 36], [3600, 36]], '#ffffff', 9);
      line(c, [[m, 36], [m, 440]], '#ffffff', 12);
      ell(c, m, 230, 400, 110, 'rgba(229,56,59,.55)', '#ffffff', 12);
      sign(c, 'SLAM', m, 232, 110, 'rgba(255,255,255,.75)');
      for (const x of [560, 3040]) {
        poly(c, [[x - 250, 36], [x + 250, 36], [x + 310, 230], [x - 310, 230]], 'rgba(47,111,216,.5)', '#ffffff', 10);
        ell(c, x, 232, 230, 60, null, '#ffffff', 10);
      }
      lightPools(c, r, 16, 'rgba(255,255,255,.2)');
      shade(c);
    },
    front(c, w) {
      lamps(c, w, '#e5383b', 5);
      bunting(c, w, ['#e5383b', '#ffc13d', '#2f6fd8'], 90);
    },
  },
});

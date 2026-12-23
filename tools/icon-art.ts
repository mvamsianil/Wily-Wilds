import { alpha, blob, box, curve, ell, glow, leaf, line, poly, TAU, vgrad, type Ctx } from '../src/art/paint';

/** App icon, drawn on a 1024 square. */
export function background(c: Ctx) {
  const g = c.createRadialGradient(512, 470, 40, 512, 512, 760);
  [[0, '#fff27a'], [0.26, '#ffb01f'], [0.52, '#ff4d5e'], [0.78, '#a3189c'], [1, '#3d0c78']].forEach(([k, v]) => g.addColorStop(k as number, v as string));
  c.fillStyle = g;
  c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU + 0.08;
    const ray = c.createRadialGradient(512, 480, 100, 512, 480, 800);
    ray.addColorStop(0, 'rgba(255,255,220,.55)');
    ray.addColorStop(1, 'rgba(255,220,120,0)');
    c.fillStyle = ray;
    c.beginPath();
    c.moveTo(512, 480);
    c.arc(512, 480, 900, a, a + 0.17);
    c.fill();
  }
}

function reticle(c: Ctx) {
  const ring = (r: number, w: number, col: string | CanvasGradient) => {
    c.beginPath();
    c.arc(512, 486, r, 0, TAU);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  };
  const gold = vgrad(c, 120, 860, '#fff0a0', '#ffd23f', '#ffb000', '#d97400');
  c.shadowColor = 'rgba(60,0,60,.55)';
  c.shadowBlur = 34;
  c.shadowOffsetY = 12;
  ring(368, 80, '#4a0d4e');
  c.shadowColor = 'transparent';
  ring(368, 56, gold);
  ring(384, 9, 'rgba(255,255,255,.8)');
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(512, 486);
    c.rotate((i * TAU) / 4);
    box(c, -36, -474, 72, 178, 26, '#4a0d4e');
    box(c, -24, -462, 48, 154, 18, '#ffe27a');
    box(c, -15, -454, 13, 138, 5, '#ffffff');
    c.restore();
  }
}

function fox(c: Ctx) {
  const O = '#4a1024';
  const fur = vgrad(c, 180, 840, '#ffb347', '#ff7a1f', '#e0480f');
  for (const s of [-1, 1]) {
    const X = (d: number) => 512 + s * d;
    blob(c, [[X(92), 330], [X(150), 200], [X(262), 96], [X(312), 210], [X(318), 380], [X(250), 470], [X(140), 420]], s < 0 ? '#ff8f2c' : '#ee6012', O, 22);
    blob(c, [[X(168), 330], [X(196), 236], [X(252), 172], [X(280), 260], [X(276), 376], [X(214), 392]], '#6b1a3c');
    blob(c, [[X(190), 360], [X(214), 286], [X(250), 236], [X(262), 320], [X(246), 390]], '#ff9fae');
  }
  // Face with tufts on the cheeks
  blob(c, [[512, 262], [640, 292], [748, 400], [800, 520], [864, 648], [764, 670], [690, 752], [588, 824], [512, 856], [436, 824], [334, 752], [260, 670], [160, 648], [224, 520], [276, 400], [384, 292]], fur, O, 24);
  blob(c, [[512, 560], [600, 520], [700, 560], [806, 640], [740, 654], [670, 732], [582, 800], [512, 828], [442, 800], [354, 732], [284, 654], [218, 640], [324, 560], [424, 520]], vgrad(c, 520, 812, '#fffdf4', '#ffe3c0'));
  poly(c, [[512, 300], [556, 420], [530, 560], [494, 560], [468, 420]], 'rgba(255,236,180,.5)');
  for (const [x, y, r] of [[424, 330, 0.5], [512, 306, 0], [600, 330, -0.5]]) leaf(c, x, y - 40, 86, 20, Math.PI / 2 + r * 0.4, '#d9450f', false);
  // Sly eyes that look straight at you
  for (const s of [-1, 1]) {
    const x = 512 + s * 132;
    glow(c, x, 530, 130, '#fff27a', 0.55);
    c.save();
    c.translate(x, 530);
    c.scale(s, 1);
    blob(c, [[-88, 34], [-52, -40], [26, -76], [96, -72], [90, 6], [38, 62], [-40, 66]], '#ffffff', O, 17);
    c.beginPath();
    blob(c, [[-76, 30], [-44, -28], [26, -62], [84, -60], [78, 4], [34, 50], [-36, 54]], '#fffef4');
    ell(c, 8, -4, 51, 56, vgrad(c, -60, 52, '#0f9a6a', '#5dff9a'), '#0a4a3c', 8);
    ell(c, 8, -4, 19, 46, '#10131f');
    c.restore();
    ell(c, x - 16, 500, 19, 21, '#ffffff');
    ell(c, x + 26, 552, 9, 10, '#ffffff');
    // Heavy lid and brow give the cheeky look
    c.save();
    c.translate(x, 530);
    c.scale(s, 1);
    blob(c, [[-104, 22], [-60, -52], [24, -92], [116, -94], [112, -56], [30, -44], [-48, -12]], '#f26a18');
    line(c, [[-92, 22], [-50, -22], [28, -54], [106, -66]], O, 17);
    line(c, [[-74, -84], [10, -128], [92, -136]], O, 32);
    c.restore();
  }
  // Nose, smirk and one tooth
  curve(c, 512, 700, 470, 762, 398, 722, O, 16);
  curve(c, 512, 700, 580, 776, 672, 684, O, 16);
  curve(c, 662, 678, 684, 676, 690, 660, O, 14);
  poly(c, [[588, 737], [626, 727], [614, 776]], '#ffffff', O, 8);
  blob(c, [[446, 628], [512, 612], [578, 628], [560, 680], [512, 704], [464, 680]], '#2a0f22', O, 8);
  ell(c, 490, 642, 25, 11, 'rgba(255,255,255,.85)', undefined, 0, -0.15);
  for (const s of [-1, 1]) for (const [dy, k] of [[0, 1], [34, 0.86]]) line(c, [[512 + s * 206, 680 + dy], [512 + s * (206 + 100 * k), 664 + dy * 1.5]], 'rgba(74,16,36,.55)', 7);
}

function leaves(c: Ctx) {
  const row = (y: number, n: number, len: number, col: string[], seed: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const k = Math.abs(Math.sin(i * 12.9898 + seed) * 43758.5) % 1;
      const x = -40 + t * 1104;
      const up = Math.abs(t - 0.5) * 150;
      const a = -Math.PI / 2 + (t - 0.5) * 1.5 + (k - 0.5) * 0.5;
      leaf(c, x, y, len + up + k * 50, 66, a, '#063b34');
      leaf(c, x, y + 10, len + up + k * 50 - 22, 52, a, col[i % col.length]);
    }
  };
  row(1010, 19, 206, ['#0a6a4c', '#0c7a55'], 1);
  row(1062, 17, 206, ['#149a62', '#1fb56a'], 3);
  row(1120, 15, 214, ['#2bd487', '#7df08a', '#3fe08c'], 5);
  box(c, -400, 1000, 1824, 700, 0, '#1fb56a');
}

/** Draws something with a thick bright edge and a shadow, like a sticker. */
function sticker(c: Ctx, paint: (c: Ctx) => void, edge: string, size: number) {
  const make = () => {
    const el = document.createElement('canvas');
    el.width = el.height = 1024;
    return el;
  };
  const art = make();
  paint(art.getContext('2d')!);
  const flat = make();
  const f = flat.getContext('2d')!;
  for (let i = 0; i < 40; i++) f.drawImage(art, Math.cos((i / 40) * TAU) * size, Math.sin((i / 40) * TAU) * size);
  f.globalCompositeOperation = 'source-in';
  f.fillStyle = edge;
  f.fillRect(0, 0, 1024, 1024);
  c.save();
  c.shadowColor = alpha('#3a0036', 0.6);
  c.shadowBlur = 40;
  c.shadowOffsetY = 18;
  c.drawImage(flat, 0, 0);
  c.restore();
  c.drawImage(art, 0, 0);
}

export function subject(c: Ctx) {
  reticle(c);
  sticker(c, fox, '#fff8e4', 15);
}
export { leaves };
export function gloss(c: Ctx) {
  for (const [x, y, k] of [[150, 170, 62], [884, 250, 44], [842, 120, 26]]) {
    glow(c, x, y, k * 1.9, '#fff8c0', 0.8);
    blob(c, [[x, y - k], [x + k * 0.13, y - k * 0.13], [x + k, y], [x + k * 0.13, y + k * 0.13], [x, y + k], [x - k * 0.13, y + k * 0.13], [x - k, y], [x - k * 0.13, y - k * 0.13]], '#ffffff');
  }
  c.fillStyle = vgrad(c, 0, 420, 'rgba(255,255,255,.24)', 'rgba(255,255,255,0)');
  c.beginPath();
  c.ellipse(512, 0, 760, 330, 0, 0, TAU);
  c.fill();
}

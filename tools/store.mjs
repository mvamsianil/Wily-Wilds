// Makes the pictures for the Google Play page from the real game, in docs/store. Usage: node tools/store.mjs [name...]
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';

const only = process.argv.slice(2);
const out = 'docs/store';
mkdirSync(out, { recursive: true });
process.env.VITE_FEEDBACK_EMAIL = 'test@example.com'; // never the real address
const server = await createServer({ logLevel: 'error', server: { port: 5204 } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });

/** Puts the creature somewhere and looks at it. `find` picks the spot. */
const pose = (state, find, more = '') => `(g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const q = b.spots.find((s) => ${find}) ?? b.spots[0]; Object.assign(b, { state: '${state}', spot: q, x: q.x, y: q.y, timer: 9, thirst: 0.8, hunger: 0.4, sleep: 0.35, react: -1, dir: 1, peekSide: 1 ${more} }); h.cameras.main.scrollX = q.x - g.scale.width * 0.5; }`;
const cover = (peek) => `s.kind === 'cover' && s.x > 900 && s.x < 2600 && h.props.find((p) => p.p.id === s.id)?.p.def.peek === '${peek}'`;
const scenes = {
  menu: ['Menu', 0],
  peek: ['Hunt', 7, pose('peek', cover('top')), 900],
  // It runs in front of everything, and the camera follows it.
  run: ['Hunt', 8 + 3, `(g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; Object.assign(b, { state: 'move', target: { ...b.spots[0], x: 2900, y: 900 }, spot: null, x: 1420, y: 900, dir: 1, running: true, react: -1, sleep: 0.35 }); setTimeout(() => (h.cameras.main.scrollX = b.x - g.scale.width * 0.45), 330); }`, 360],
  drink: ['Hunt', 28, pose('drink', "s.kind === 'water'"), 900],
  tease: ['Hunt', 9 * 8 + 1, pose('tease', cover('top'), ", tease: 'laugh'"), 700],
  space: ['Hunt', 14 * 8 + 7, pose('peek', cover('top')), 900],
  map: ['Map', 0],
  trophies: ['Trophies', 0],
};
const catches = { mango: 3, lemur: 1, hare: 2, sloth: 1, fox: 2, coati: 1, jaguar: 1, rat: 2, cat: 1, pup: 1 };
const save = JSON.stringify({ age: '21–30', mode: 'medium', muted: true, points: 9200, hints: ['guide', 'look', 'tap', 'needs', 'tools', 'weak', 'loot', 'help', 'safe'], caught: catches, progress: { easy: { stars: {}, best: {} }, medium: { stars: { mango: 3, lemur: 3, hare: 2, sloth: 3, fox: 2, coati: 2, jaguar: 2, rat: 3, cat: 2 }, best: {} }, difficult: { stars: {}, best: {} }, hard: { stars: {}, best: {} } } });
// Only the picture of the menu, without its buttons.
const bare = `(g) => { const m = g.scene.getScene('Menu'); m.tweens.killAll(); for (const o of m.children.list) if (o.caption || o.icon || /Developer/.test(o.text ?? '')) o.setVisible(false); const [name, line] = m.children.list.filter((o) => o.visible && o.text); name.setScale(1.1).setY(330); line.setY(500).setScale(1.25); }`;

const jobs = [['feature-graphic', [1024, 500, 1], ['Menu', 0, bare]]];
Object.entries(scenes).forEach(([name, scene], i) => {
  jobs.push([`phone-${i + 1}-${name}`, [960, 540, 2], scene]);
  if (['menu', 'peek', 'drink', 'map'].includes(name)) jobs.push([`tablet-${i + 1}-${name}`, [1280, 720, 2], scene]);
});
const queue = jobs.filter(([n]) => !only.length || only.includes(n));
let bad = 0;
const worker = async () => {
  while (queue.length) {
    const [name, [width, height, deviceScaleFactor], [scene, level, act, wait = 800]] = queue.shift();
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript((s) => localStorage.setItem('CapacitorStorage.save2', s), save);
    await page.goto(`http://localhost:5204/?scene=${scene}&level=${level}`);
    await page.waitForFunction((s) => window.game?.scene.isActive(s) && (s !== 'Hunt' || window.game.scene.isActive('Hud')), scene, { timeout: 45000 }).catch((e) => errors.push(e.message));
    await page.waitForTimeout(1500);
    if (act) await page.evaluate(`(${act})(window.game)`).catch((e) => errors.push(e.message));
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${out}/${name}.png` });
    if (errors.length) bad++;
    console.log(name.padEnd(18), `${width * deviceScaleFactor}×${height * deviceScaleFactor}`, errors.length ? 'ERRORS ' + errors.join(' | ').slice(0, 300) : 'ok');
    await page.close();
  }
};
await Promise.all([1, 2, 3].map(worker));
await browser.close();
await server.close();
process.exit(bad ? 1 : 0);

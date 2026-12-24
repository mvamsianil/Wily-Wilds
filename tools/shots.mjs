// Opens the real game in Chrome, several pages at once, and saves screenshots. Usage: node tools/shots.mjs <folder> [name...]
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { mkdirSync } from 'node:fs';

const [out = 'shots', ...only] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
process.env.VITE_FEEDBACK_EMAIL = 'test@example.com'; // never the real address
const server = await createServer({ logLevel: 'error', server: { port: 5200 } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
const all = {
  menu: ['Menu', 0],
  map: ['Map', 0],
  trophies: ['Trophies', 0],
  card: ['Trophies', 0, (g) => g.scene.getScene('Trophies').card(4)],
  jungle: ['Hunt', 0, null, 3500],
  city: ['Hunt', 11, null, 3500],
  kitchen: ['Hunt', 17, null, 3500],
  drink: ['Hunt', 5, (g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const w = b.spots.find((s) => s.kind === 'water'); Object.assign(b, { state: 'drink', spot: w, x: w.x, y: w.y, thirst: 0.95 }); h.cameras.main.scrollX = w.x - 900; }, 900],
  drinkFootball: ['Hunt', 31, (g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const w = b.spots.find((s) => s.kind === 'water'); Object.assign(b, { state: 'drink', spot: w, x: w.x, y: w.y, thirst: 0.95 }); h.cameras.main.scrollX = w.x - 900; }, 900],
  football: ['Hunt', 24, null, 1500],
  football2: ['Hunt', 28, (g) => { const h = g.scene.getScene('Hunt'); h.cameras.main.scrollX = 1300; h.busWait = 0; h.brain.hear(h.brain.x, h.brain.y - 80, 'pebble'); }, 3600],
  trophies2: ['Trophies', 0, (g) => { const s = g.scene.getScene('Trophies'); s.children.list.find((o) => o.type === 'Container' && o.list.length > 20).y = -300; }],
  drinkCity: ['Hunt', 13, (g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const w = b.spots.find((s) => s.kind === 'water'); Object.assign(b, { state: 'drink', spot: w, x: w.x, y: w.y, thirst: 0.95 }); h.cameras.main.scrollX = w.x - 900; }, 900],
  drinkKitchen: ['Hunt', 23, (g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const w = b.spots.find((s) => s.kind === 'water'); Object.assign(b, { state: 'drink', spot: w, x: w.x, y: w.y, thirst: 0.95 }); h.cameras.main.scrollX = w.x - 900; }, 900],
  guide0: ['Menu', 0, (g) => { const m = g.scene.getScene('Menu'); m.scene.pause(); m.scene.launch('Guide', { from: 'Menu', page: 0 }); }, 1200],
  guide1: ['Menu', 0, (g) => { const m = g.scene.getScene('Menu'); m.scene.pause(); m.scene.launch('Guide', { from: 'Menu', page: 1 }); }, 1200],
  guide2: ['Menu', 0, (g) => { const m = g.scene.getScene('Menu'); m.scene.pause(); m.scene.launch('Guide', { from: 'Menu', page: 2 }); }, 1200],
  guide3: ['Menu', 0, (g) => { const m = g.scene.getScene('Menu'); m.scene.pause(); m.scene.launch('Guide', { from: 'Menu', page: 3 }); }, 1200],
  guide4: ['Menu', 0, (g) => { const m = g.scene.getScene('Menu'); m.scene.pause(); m.scene.launch('Guide', { from: 'Menu', page: 4 }); }, 1200],
  peek: ['Hunt', 9, (g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const q = b.spots.find((s) => h.props.find((p) => p.p.id === s.id)?.p.def.peek === 'top' && s.kind === 'cover' && s.x > 800); Object.assign(b, { state: 'peek', spot: q, x: q.x, y: q.y, timer: 9 }); h.cameras.main.scrollX = q.x - 900; }, 900],
  pause: ['Hunt', 1, (g) => g.scene.getScene('Hud').pause()],
  run: ['Hunt', 15, (g) => { const h = g.scene.getScene('Hunt'); h.brain.hear(h.brain.x, h.brain.y - 80, 'pebble'); }, 700],
  win: ['Hunt', 7, (g) => { const h = g.scene.getScene('Hunt'); for (let i = 0; i < 6; i++) h.brain.hit(true); }, 5200],
  lose: ['Hunt', 19, (g) => { g.scene.getScene('Hunt').clockLeft = 0.1; }, 2500],
};
for (const [name, tease, peek, level] of [['laugh', 'laugh', 'top', 9], ['tongue', 'tongue', 'side', 5], ['wave', 'wave', 'top', 0]])
  all[name] = ['Hunt', level, `(g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const q = b.spots.find((s) => h.props.find((p) => p.p.id === s.id)?.p.def.peek === '${peek}' && s.kind === 'cover' && s.x > 500 && s.x < 3000); Object.assign(b, { state: 'tease', tease: '${tease}', spot: q, x: q.x, y: q.y, timer: 9, react: -1, dir: 1, peekSide: 1 }); h.cameras.main.scrollX = q.x - 900; }`, 900];
all.loot = ['Hunt', 7, `(g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const t = b.spots.filter((s) => s.kind === 'treasure'); for (const s of t.slice(0, 2)) { b.take(s); h.react(); } const c = t[2]; Object.assign(b, { state: 'move', target: { ...c, x: c.x + 60 }, spot: null, x: c.x - 330, y: c.y, dir: 1, running: false, react: -1, thirst: 0, hunger: 0 }); h.cameras.main.scrollX = c.x - 1100; }`, 700];
all.age = ['Age', 0];
all.modes = ['Modes', 0];
all.settings = ['Menu', 0, (g) => g.scene.getScene('Menu').settings()];
all.winDone = ['Hunt', 9, (g) => { const h = g.scene.getScene('Hunt'); for (let i = 0; i < 6; i++) h.brain.hit(true); }, 5200];
all.upgrades = ['Upgrades', 0];
all.blasters = ['Blasters', 0];
all.comet = ['Hunt', 0, (g) => { const h = g.scene.getScene('Hunt'); h.blaster.setTexture('blaster-thumper'); }];
for (const kind of ['clock', 'ice', 'darts', 'moon'])
  all[`help-${kind}`] = ['Hunt', 25, `(g) => { const h = g.scene.getScene('Hunt'); const r = Math.random; const k = ['clock', 'ice', 'darts', 'moon'].indexOf('${kind}'); h.helped = []; h.helpWait = 0; Math.random = () => (k + 0.1) / 4; h.assist(0.01); Math.random = r; ${kind === 'ice' ? "const b = h.brain; b.chill = 9; b.hear(b.x, b.y - 80, 'pebble'); h.cameras.main.scrollX = b.x - 1100; h.help.box.x = b.x + 300;" : ''} }`, 700];
for (const page of [5, 6]) all[`guide${page}`] = ['Menu', 0, `(g) => { const m = g.scene.getScene('Menu'); m.scene.pause(); m.scene.launch('Guide', { from: 'Menu', page: ${page} }); }`, 1200];
const withAds = "window.pretendAds({ load: async () => {}, show: async () => true }); const h = g.scene.getScene('Hunt');";
all.adTime = ['Hunt', 9, `(g) => { ${withAds} setTimeout(() => (h.clockLeft = 0.05), 200); }`, 1500];
all.adDarts = ['Hunt', 9, `(g) => { ${withAds} setTimeout(() => (h.darts = 0), 200); }`, 3500];
all.adWin = ['Hunt', 9, `(g) => { ${withAds} h.aided = 'darts'; for (let i = 0; i < 9; i++) h.brain.hit(true); }`, 5200];
all.winQuick = ['Hunt', 7, (g) => { const h = g.scene.getScene('Hunt'); h.darts = 1; for (let i = 0; i < 6; i++) h.brain.hit(true); }, 5200];
// One wide view and one of the water for every place, by its number: node tools/shots.mjs <folder> wide4 water4
const goTo = (kind) => `(g) => { const h = g.scene.getScene('Hunt'); const b = h.brain; const w = b.spots.find((s) => s.kind === '${kind}'); Object.assign(b, { state: '${kind === 'water' ? 'drink' : 'eat'}', spot: w, x: w.x, y: w.y, thirst: 0.95, hunger: 0.95 }); h.cameras.main.scrollX = w.x - 900; }`;
for (let i = 0; i < 15; i++) {
  all[`wide${i}`] = ['Hunt', i * 8 + 1, "(g) => { g.scene.getScene('Hunt').cameras.main.scrollX = 300; }", 700];
  all[`far${i}`] = ['Hunt', i * 8 + 4, "(g) => { g.scene.getScene('Hunt').cameras.main.scrollX = 1250; }", 700];
  all[`water${i}`] = ['Hunt', i * 8 + 7, goTo('water'), 900];
  all[`food${i}`] = ['Hunt', i * 8 + 2, goTo('food'), 900];
  all[`shelf${i}`] = ['Trophies', 0, `(g) => g.scene.start('Trophies', { place: ${i}, all: true })`, 1200];
}
const save = JSON.stringify({ stars: [3, 2, 3, 1, 2, 3, 1], best: [1500, 1200, 2300, 1900, 3100, 900, 800], points: 9200, caught: { mango: 3, lemur: 1, hare: 2, fox: 1, jaguar: 1, rat: 2, cat: 1, pup: 1, koala: 1, weasel: 1, badger: 1, lion: 1 }, muted: true, hints: ['look', 'tap', 'needs', 'tools', 'guide', 'safe', 'weak'] });
// Four at a time: quick, without starving the games of frames.
const queue = Object.entries(all).filter(([n]) => !only.length || only.includes(n));
const worker = async () => {
  while (queue.length) {
    const [name, [scene, level, act, wait = 800]] = queue.shift();
    const page = await browser.newPage({ viewport: { width: 1170, height: 540 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await page.addInitScript((s) => localStorage.setItem('CapacitorStorage.save1', s), save);
    await page.goto(`http://localhost:5200/?scene=${scene}&level=${level}`);
    await page.waitForFunction((s) => window.game?.scene.isActive(s) && (s !== 'Hunt' || window.game.scene.isActive('Hud')), scene, { timeout: 45000 }).catch((e) => errors.push(e.message));
    await page.waitForTimeout(500);
    if (process.env.STILL) await page.evaluate(() => (window.game.scene.getScene('Hunt').clockLeft = 99)).catch(() => 0);
    if (act) await page.evaluate(`(${act})(window.game)`).catch((e) => errors.push(e.message));
    await page.waitForTimeout(wait);
    await page.screenshot({ path: `${out}/${name}.png` });
    const fps = await page.evaluate(() => Math.round(window.game?.loop.actualFps ?? 0));
    console.log(name.padEnd(9), errors.length ? 'ERRORS ' + errors.join(' | ').slice(0, 600) : 'ok', `${fps} fps`);
    await page.close();
  }
};
await Promise.all([1, 2, 3, 4].map(worker));
await browser.close();
await server.close();
process.exit(0);

// Plays with real taps and drags, the way a player would, and checks what happens.
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
const server = await createServer({ logLevel: 'error' });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1170, height: 540 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
let failed = 0;
const check = (name, ok, info = '') => {
  if (!ok) failed++;
  console.log(ok ? 'PASS' : 'FAIL', name, info);
};
const at = (x, y) => page.mouse.click(x / 2, y / 2); // game units to screen pixels
const scene = (s) => page.waitForFunction((k) => window.game?.scene.isActive(k), s, { timeout: 30000 });
const hunt = (f) => page.evaluate(`(() => { const h = game.scene.getScene('Hunt'); const b = h.brain; const cam = h.cameras.main; return (${f})(h, b, cam); })()`);

await page.goto('http://localhost:5199/');
await scene('Age');
await page.waitForTimeout(500);
await at(1170 + 290, 520);
await scene('Menu');
await page.waitForTimeout(500);
await at(110, 70);
await page.waitForTimeout(500);
check('age is shown but cannot be changed', await page.evaluate(() => game.scene.isActive('Menu') && game.scene.getScene('Menu').children.list.some((o) => o.text === 'Age: 12+')));
await page.reload();
await page.waitForFunction(() => window.game?.scene.isActive('Menu') || window.game?.scene.isActive('Age'));
check('age is asked only once', await page.evaluate(() => game.scene.isActive('Menu')));
// Progress from version 0.3.0 must survive the change to eight levels per place.
const old = await browser.newPage();
await old.addInitScript(() => localStorage.setItem('CapacitorStorage.save1', JSON.stringify({ stars: [3, null, 2, 0, 0, 1], best: [900, null, 800, 0, 0, 700], points: 2400, caught: { mango: 1, hare: 1, rat: 1 }, muted: false, hints: [] })));
await old.goto('http://localhost:5199/');
await old.waitForFunction(() => window.game?.scene.isActive('Age'));
const kept = await old.evaluate(() => JSON.parse(localStorage.getItem('CapacitorStorage.save2')));
check('old progress is kept', kept.stars.mango === 3 && kept.stars.hare === 2 && kept.stars.rat === 1 && !kept.stars.lemur && kept.points === 2400);
await old.close();
await page.waitForTimeout(500);
await at(1170, 470);
await scene('Map');
await page.waitForTimeout(400);
const zone = (i) => page.evaluate((k) => { const z = game.scene.getScene('Map').children.list.filter((o) => o.type === 'Container').flatMap((o) => o.list).filter((o) => o.type === 'Zone')[k]; const m = z.getWorldTransformMatrix(); return [m.tx, m.ty]; }, i);
await at(...(await zone(2)));
await page.waitForTimeout(400);
const lv1 = await zone(0);
check('locked level does not open', await page.evaluate(() => game.scene.isActive('Map')));
await at(...lv1);
await scene('Guide');
check('guide opens before the first hunt and the hunt waits', await page.evaluate(() => game.scene.isPaused('Hunt') && game.scene.isPaused('Hud')));
for (let i = 0; i < 6; i++) {
  await page.waitForTimeout(250);
  await at(1170 + 560, 540 + 385);
}
await page.waitForTimeout(500);
check('hunt starts', await page.evaluate(() => game.scene.isActive('Hunt') && !game.scene.isActive('Guide')));

const full = await hunt('(h) => h.darts');
const x0 = await hunt('(h, b, cam) => { cam.scrollX = 600; return cam.scrollX; }');
await page.mouse.move(700, 300);
await page.mouse.down();
await page.mouse.move(500, 300, { steps: 6 });
await page.mouse.up();
await page.waitForTimeout(500);
const [x1, d1] = await hunt('(h, b, cam) => [cam.scrollX, h.darts]');
check('drag looks around and fires nothing', x1 > x0 + 300 && d1 === full, `${x0} -> ${Math.round(x1)}, darts ${d1}`);

// A creature in the open is hit; one behind cover is not.
const pose = (state) => hunt(`(h, b, cam) => {
  h.pan.v = 0;
  const s = b.spots.find((q) => q.kind === '${{ drink: 'water', eat: 'food', pant: 'food', hide: 'cover', peek: 'cover' }[state]}' && q.x > 700 && q.x < 2900);
  Object.assign(b, { state: '${state}', spot: s, x: s.x - ${state === 'pant' ? 230 : 0}, y: s.y, thirst: 1, hunger: 1, timer: 9, react: -1, hop: 0, dir: 1 });
  cam.scrollX = s.x - 1100;
}`);
const chest = () => hunt('(h, b, cam) => [h.critter.x - cam.scrollX, h.critter.y - 62 * Math.abs(h.critter.scaleY) * 2]');
await pose('drink');
await page.waitForTimeout(600);
await at(...(await chest()));
await page.waitForTimeout(450);
let r = await hunt('(h, b) => [b.sleep, h.darts, b.state]');
check('dart bounces off a drinking creature', r[0] === 0 && r[1] === full - 1, r.join(' '));
await hunt('(h) => { h.darts++; }');
await pose('eat');
await page.waitForTimeout(600);
await at(...(await chest()));
await page.waitForTimeout(450);
r = await hunt('(h, b) => [b.sleep, h.darts, b.state]');
check('dart bounces off an eating creature', r[0] === 0 && r[1] === full - 1, r.join(' '));
await pose('pant');
await page.waitForTimeout(600);
await at(...(await chest()));
await page.waitForTimeout(450);
r = await hunt('(h, b) => [b.sleep, h.darts, b.state]');
check('dart hits a creature that is out of breath', r[0] > 0.4 && r[1] === full - 2, r.join(' '));
await pose('hide');
await page.waitForTimeout(700);
const before = (await hunt('(h, b) => [b.sleep]'))[0];
await at(...(await chest()));
await page.waitForTimeout(300);
r = await hunt('(h, b) => [b.sleep, h.darts]');
check('cover blocks the dart', r[0] <= before && r[1] === full - 3, r.join(' '));

await pose('peek');
await page.waitForTimeout(700);
const calm = (await hunt('(h, b) => [b.sleep]'))[0];
await at(...(await hunt('(h, b, cam) => [h.critter.x - cam.scrollX, h.critter.y - 125 * Math.abs(h.critter.scaleY) * 2]')));
await page.waitForTimeout(260);
r = await hunt('(h, b) => [b.sleep, h.darts, b.state]');
check('it ducks when fired at while peeking, and the dart is wasted', r[0] <= calm && r[1] === full - 4 && r[2] === 'hide', r.join(' '));

await pose('hide');
await page.waitForTimeout(300);
await at(2340 - 120, 1080 - 122);
check('pebble is picked up', (await hunt('(h) => h.tool')) === 'pebble');
await at(1100, 700);
await page.waitForTimeout(1300);
r = await hunt('(h, b) => [b.state, h.darts]');
check('pebble flushes it out for free', r[0] !== 'hide' && r[1] === full - 4, r.join(' '));

await at(2340 - 300, 1080 - 122);
await at(1100, 860);
await page.waitForTimeout(300);
check('lure is placed', await hunt("(h, b) => h.lures === 0 && b.spots.some((s) => s.kind === 'lure')"));

// Help floats by: a tap throws a stone, even with darts chosen.
const help = async (kind) => {
  await hunt(`(h) => { h.help?.box.destroy(); h.help = null; h.helped = ['clock', 'ice', 'darts', 'moon'].filter((k) => k !== '${kind}').slice(0, 1); h.helpWait = 0; h.pebbleWait = 0; const r = Math.random; const left = ['clock', 'ice', 'darts', 'moon'].filter((k) => !h.helped.includes(k)); Math.random = () => (left.indexOf('${kind}') + 0.1) / left.length; h.assist(0.01); Math.random = r; }`);
  await page.waitForTimeout(400);
  const had = await hunt('(h) => [h.secondsLeft, h.darts]');
  await at(...(await hunt('(h, b, cam) => [h.help.box.x - cam.scrollX, h.help.box.y]')));
  await page.waitForTimeout(450);
  return [had, await hunt('(h, b) => [h.secondsLeft, h.darts, b.chill, b.dream]')];
};
let [was, is] = await help('clock');
check('clock adds time and costs no dart', is[0] > was[0] + 8 && is[1] === was[1], `${was[0].toFixed(1)} -> ${is[0].toFixed(1)}`);
[was, is] = await help('darts');
check('darts add two', is[1] === was[1] + 2, `${was[1]} -> ${is[1]}`);
[was, is] = await help('ice');
check('snowflake freezes the creature', is[2] > 4);
[was, is] = await help('moon');
check('moon keeps it sleepy', is[3] > 8);

await page.keyboard.press('Escape');
await page.waitForTimeout(300);
const t0 = await hunt('(h) => h.secondsLeft');
await page.waitForTimeout(700);
check('pause stops the clock', (await hunt('(h) => h.secondsLeft')) === t0);
const flags = () => page.evaluate(() => { const s = JSON.parse(localStorage.getItem('CapacitorStorage.save2')); return [s.muted, s.vibrate]; });
await at(1170 - 235, 240);
await at(1170 + 235, 240);
await page.waitForTimeout(300);
const off = await flags();
await at(1170 - 235, 240);
await at(1170 + 235, 240);
await page.waitForTimeout(300);
const on = await flags();
check('sound and vibration can be switched in the pause menu', off[0] !== on[0] && off[1] === false && on[1] === true, `${off} / ${on}`);
await at(1170, 508);
await page.waitForTimeout(400);
check('guide opens from pause', await page.evaluate(() => game.scene.isActive('Guide')));
await page.keyboard.press('Escape');
await page.waitForTimeout(400);
check('closing it returns to pause', await page.evaluate(() => !game.scene.isActive('Guide') && game.scene.isActive('Hud') && game.scene.isPaused('Hunt')));
await at(1170, 370);
await page.waitForTimeout(500);
check('resume carries on', (await hunt('(h) => h.secondsLeft')) < t0);

for (let i = 0; i < 8 && !(await hunt('(h) => h.over')); i++) {
  await pose('pant');
  await page.waitForTimeout(600);
  await at(...(await chest()));
  await page.waitForTimeout(500);
}
check('creature is caught', await hunt("(h, b) => h.over && b.state === 'caught'"));
await page.waitForTimeout(4200);
await page.screenshot({ path: `${process.argv[2] ?? 'shots'}/played.png` });
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('CapacitorStorage.save2')));
check('trophy and points are saved', saved.caught.mango === 1 && saved.points > 500 && saved.stars.mango >= 1, `${saved.points} points, ${saved.stars.mango} stars`);
await at(1170 + 210 - 212, 540 + 262);
await page.waitForTimeout(1800);
check('NEXT opens level 2', await hunt('(h) => h.level.index === 1 && !h.over'));
// Points buy an upgrade, once there are enough of them.
const shop = await browser.newPage();
await shop.addInitScript(() => localStorage.setItem('CapacitorStorage.save2', JSON.stringify({ points: 6000, kid: false })));
shop.on('pageerror', (e) => errors.push(e.message));
await shop.setViewportSize({ width: 1170, height: 540 });
await shop.goto('http://localhost:5199/?scene=Upgrades');
await shop.waitForFunction(() => window.game?.scene.isActive('Upgrades'));
await shop.waitForTimeout(400);
const wallet = () => shop.evaluate(() => { const s = JSON.parse(localStorage.getItem('CapacitorStorage.save2')); return [s.points, s.spent, s.up.power, s.up.speed]; });
await shop.mouse.click(1170 / 2 - 270, 868 / 2);
await shop.waitForTimeout(500);
await shop.mouse.click(1170 / 2, 868 / 2);
await shop.waitForTimeout(500);
const owned = await wallet();
check('an upgrade is bought, and the next is refused without points', owned.join() === '6000,5000,1,0', owned.join(' '));
const shown = (key) => shop.evaluate((k) => game.scene.getScene(k).children.list.map((o) => o.text).filter((t) => /points/.test(t ?? '')), key);
check('every place shows the points that are left', (await shown('Upgrades')).filter((t) => t.startsWith('1,000 points')).length === 2, (await shown('Upgrades')).join(' | '));
const guns = await browser.newPage({ viewport: { width: 1170, height: 540 } });
guns.on('pageerror', (e) => errors.push(e.message));
await guns.addInitScript(() => localStorage.setItem('CapacitorStorage.save2', JSON.stringify({ points: 14000, spent: 5000, up: { power: 1, speed: 0, focus: 0 }, kid: false })));
await guns.goto('http://localhost:5199/?scene=Blasters');
await guns.waitForFunction(() => window.game?.scene.isActive('Blasters'));
await guns.waitForTimeout(400);
const rack = () => guns.evaluate(() => { const s = JSON.parse(localStorage.getItem('CapacitorStorage.save2')); return [s.spent, s.gun, (s.guns ?? []).join('+')].join(' '); });
const card = async (i) => { await guns.mouse.click((1170 + (i - 2) * 380) / 2, 946 / 2); await guns.waitForTimeout(500); };
await card(1);
const bought = await rack();
await card(3);
const refused = await rack();
await card(0);
check('a blaster is bought once, refused without points, and can be switched', bought === '13000 feather feather' && refused === bought && (await rack()) === '13000 classic feather', `${bought} | ${await rack()}`);
await guns.close();
await shop.close();
await page.bringToFront();
await page.waitForTimeout(1200);
const fps = await page.evaluate(() => Math.round(game.loop.actualFps));
check('runs smoothly', fps >= 50, `${fps} fps`);
check('no errors', !errors.length, errors.join(' | ').slice(0, 500));
await browser.close();
await server.close();
process.exit(failed ? 1 : 0);

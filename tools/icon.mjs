// Draws the launcher and store icons from the game's own art.
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { mkdirSync, writeFileSync } from 'node:fs';
const server = await createServer({ logLevel: 'error', server: { port: 5201 } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.goto('http://localhost:5201/');
await page.waitForFunction(() => window.game?.scene.isActive('Menu'));
// kind: full = square, round = round, back/fore = the two layers Android moves separately (the middle 66 of 108 is always visible)
const draw = (size, kind) =>
  page.evaluate(async ([size, kind]) => {
    const art = await import('/tools/icon-art.ts');
    const el = document.createElement('canvas');
    el.width = el.height = size;
    const c = el.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.scale(size / 1024, size / 1024);
    if (kind === 'round') { c.beginPath(); c.arc(512, 512, 512, 0, 7); c.clip(); }
    if (kind !== 'fore') art.background(c);
    if (kind === 'back') return el.toDataURL('image/png').split(',')[1];
    c.save();
    const k = kind === 'fore' ? 0.67 : kind === 'round' ? 0.92 : 1.02;
    c.translate(512, 512); c.scale(k, k); c.translate(-512, -500);
    art.subject(c);
    c.restore();
    c.save();
    if (kind === 'fore') { c.translate(512, 512); c.scale(0.8, 0.8); c.translate(-512, -552); art.leaves(c); }
    else { c.translate(0, 70); art.leaves(c); }
    c.restore();
    if (kind !== 'fore') art.gloss(c);
    return el.toDataURL('image/png').split(',')[1];
  }, [size, kind]);
const put = async (path, size, kind) => writeFileSync(path, Buffer.from(await draw(size, kind), 'base64'));
const res = 'android/app/src/main/res/mipmap-';
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  await put(`${res}${d}/ic_launcher.png`, 48 * k, 'full');
  await put(`${res}${d}/ic_launcher_round.png`, 48 * k, 'round');
  await put(`${res}${d}/ic_launcher_foreground.png`, 108 * k, 'fore');
  await put(`${res}${d}/ic_launcher_background.png`, 108 * k, 'back');
}
mkdirSync('public', { recursive: true });
mkdirSync('docs/store', { recursive: true });
await put('public/icon.png', 192, 'full');
await put('docs/store/icon-512.png', 512, 'full');
await browser.close();
await server.close();
process.exit(0);

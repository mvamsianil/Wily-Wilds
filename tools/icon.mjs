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
// kind: full = square icon, fore = adaptive foreground (safe zone is the middle 66/108), round = round icon
const draw = (size, kind) =>
  page.evaluate(([size, kind]) => {
    const el = document.createElement('canvas');
    el.width = el.height = size;
    const c = el.getContext('2d');
    c.scale(size / 512, size / 512);
    if (kind !== 'fore') {
      if (kind === 'round') { c.beginPath(); c.arc(256, 256, 256, 0, 7); c.clip(); }
      const g = c.createRadialGradient(256, 190, 20, 256, 256, 380);
      g.addColorStop(0, '#8ff0c8'); g.addColorStop(0.55, '#1f9a80'); g.addColorStop(1, '#0d4a4a');
      c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    }
    const src = (k) => game.textures.get(k).getSourceImage();
    const k = kind === 'fore' ? 0.62 : 1;
    c.translate(256, 256); c.scale(k, k); c.translate(-256, -256);
    c.drawImage(src('fox-head-calm'), 58, 14, 396, 418);
    const bush = src('bush');
    c.drawImage(bush, 6, 300, 500, 500 * bush.height / bush.width);
    return el.toDataURL('image/png').split(',')[1];
  }, [size, kind]);
const put = async (path, size, kind) => writeFileSync(path, Buffer.from(await draw(size, kind), 'base64'));
const res = 'android/app/src/main/res/mipmap-';
for (const [d, k] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  await put(`${res}${d}/ic_launcher.png`, 48 * k, 'full');
  await put(`${res}${d}/ic_launcher_round.png`, 48 * k, 'round');
  await put(`${res}${d}/ic_launcher_foreground.png`, 108 * k, 'fore');
}
mkdirSync('public', { recursive: true });
mkdirSync('docs/store', { recursive: true });
await put('public/icon.png', 192, 'full');
await put('docs/store/icon-512.png', 512, 'full');
await browser.close();
await server.close();
process.exit(0);

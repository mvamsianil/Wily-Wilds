// Visits every place in one session and checks for errors and leftover pictures in memory.
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
const server = await createServer({ logLevel: 'error', server: { port: 5203 } });
await server.listen();
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1170, height: 540 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto('http://localhost:5203/?scene=Hunt&level=0');
for (let i = 0; i < 15; i++) {
  if (i) await page.evaluate((n) => { game.scene.stop('Hud'); game.scene.getScene('Hunt').scene.start('Hunt', { level: n }); }, i * 8 + 3);
  await page.waitForFunction((n) => { const h = game.scene.getScene('Hunt'); return game.scene.isActive('Hunt') && h.level?.index === n && h.brain; }, i ? i * 8 + 3 : 0, { timeout: 20000 });
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => { let mb = 0; let n = 0; for (const t of Object.values(game.textures.list)) { const s = t.source[0]; mb += (s.width * s.height * 4) / 1048576; n++; } return [game.scene.getScene('Hunt').level.theme, n, Math.round(mb)]; });
  console.log(r[0].padEnd(10), `${r[1]} pictures, ${r[2]} MB`);
}
console.log(errors.length ? 'ERRORS ' + errors.join(' | ').slice(0, 500) : 'no errors');
await browser.close();
await server.close();
process.exit(0);

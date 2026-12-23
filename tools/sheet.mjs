// Puts screenshots side by side in one picture. Usage: node tools/sheet.mjs <folder> <out name> <columns> <name...>
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const [dir, out, cols, ...names] = process.argv.slice(2);
const w = Math.floor(1880 / cols);
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage({ viewport: { width: w * cols, height: 100 } });
await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},${w}px)">${names.map((n) => `<img style="width:${w - 4}px;margin:2px" src="data:image/png;base64,${readFileSync(`${dir}/${n}.png`, 'base64')}">`).join('')}`);
await p.screenshot({ path: `${dir}/${out}.png`, fullPage: true });
await b.close();

// Pemakaian: node render.js <folder-episode> <folder-output-frame> [frame...]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const [ep, out, ...rest] = process.argv.slice(2); const only = rest.map(Number);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  pg.on('pageerror', e => { console.error('ERR', e.message); process.exit(1); });
  await pg.goto('file://' + path.resolve(ep, 'scene.html'));
  await pg.evaluate(() => document.fonts.ready);
  const total = await pg.evaluate(() => window.TOTAL);
  const frames = only.length ? only : [...Array(total).keys()];
  for (const f of frames) {
    const url = await pg.evaluate(f => window.renderFrame(f), f);
    fs.writeFileSync(`${out}/f_${String(f).padStart(4, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('rendered', frames.length, 'of', total);
  await b.close();
})();

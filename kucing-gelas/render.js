// Render scene.html frame demi frame ke PNG
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const out = process.argv[2], only = process.argv.slice(3).map(Number);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 720, height: 1280 } });
  pg.on('pageerror', e => { console.error('ERR', e.message); process.exit(1); });
  await pg.goto('file://' + path.resolve(__dirname, 'scene.html'));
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

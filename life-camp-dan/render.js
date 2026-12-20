// Pemakaian:
//   node render.js frame <nomor> [<nomor>...]      -> simpan PNG pratinjau ke folder cek/
//   node render.js video <output.mp4> [audio] [mulai_detik_audio]
// Video dirender paralel (beberapa tab Chromium), tiap bagian langsung di-encode ffmpeg, lalu digabung.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const DIR = __dirname, URL_ = 'file://' + path.join(DIR, 'scene.html');

async function openPage(b) {
  const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => { console.error('ERR', e.message); process.exit(1); });
  pg.on('console', m => { if (m.type() === 'error') console.error('console:', m.text()); });
  await pg.goto(URL_);
  await pg.evaluate(() => window.READY);
  return pg;
}

(async () => {
  const [mode, ...args] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  if (mode === 'frame') {
    const pg = await openPage(b); fs.mkdirSync(path.join(DIR, 'cek'), { recursive: true });
    for (const f of args.map(Number)) {
      const url = await pg.evaluate(f => window.renderFrame(f, 'image/png'), f);
      fs.writeFileSync(path.join(DIR, 'cek', `f_${f}.png`), Buffer.from(url.split(',')[1], 'base64'));
    }
    console.log('TOTAL frame:', await pg.evaluate(() => window.TOTAL));
  } else {
    const [out, audio, aStart = '0'] = args;
    const total = await (await openPage(b)).evaluate(() => window.TOTAL);
    const N = Math.max(1, os.cpus().length - 1), per = Math.ceil(total / N);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'lc-'));
    console.log(`render ${total} frame (${(total / 30).toFixed(1)} dtk) dengan ${N} tab`);
    await Promise.all([...Array(N).keys()].map(async w => {
      const pg = await openPage(b);
      const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', path.join(tmp, `p${w}.mp4`)]);
      for (let f = w * per; f < Math.min(total, (w + 1) * per); f++) {
        const url = await pg.evaluate(f => window.renderFrame(f), f);
        if (!ff.stdin.write(Buffer.from(url.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
        if (f % 150 === 0) console.log(`tab ${w}: frame ${f}`);
      }
      ff.stdin.end(); await new Promise(r => ff.on('close', r));
    }));
    fs.writeFileSync(path.join(tmp, 'list.txt'), [...Array(N).keys()].map(w => `file 'p${w}.mp4'`).join('\n'));
    const cat = ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt')];
    if (audio) execFileSync('ffmpeg', [...cat, '-ss', aStart, '-i', audio, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', out], { stdio: 'inherit' });
    else execFileSync('ffmpeg', [...cat, '-c', 'copy', out], { stdio: 'inherit' });
    fs.rmSync(tmp, { recursive: true });
    console.log('selesai:', out);
  }
  await b.close();
})();

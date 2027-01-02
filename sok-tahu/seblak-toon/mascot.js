// mascot.js — Sok Tahu mascot sprites (20 expressions) with a baked, boiling ink outline + ground shadow
import { hash, TAU } from '/core/lib.js';
import { g } from './toon.js';
const NAMES = ['01_normal_confident', '02_happy', '03_laughing_hard', '04_touched', '05_crying_hard', '06_sad', '07_angry', '08_furious', '09_annoyed', '10_thinking',
  '11_curious', '12_suspicious', '13_shocked', '14_scared', '15_confused', '16_embarrassed', '17_smug', '18_in_love', '19_sleepy', '20_fired_up'];
export const EX = {}; for (const n of NAMES) EX[n.slice(3)] = n; for (const n of NAMES) EX[n] = n;
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const TI = {}, FR = {};
function silhouette(im) { const c = document.createElement('canvas'); c.width = c.height = 700; const x = c.getContext('2d'); x.drawImage(im, 30, 30); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1b1422'; x.fillRect(0, 0, 700, 700); return c; }
await Promise.all(NAMES.map(async n => {
  TI[n] = [await img(`img/${n}__nomouth.png`), await img(`img/${n}__mouth.png`)];
  const sil = silhouette(TI[n][0]); FR[n] = [];
  for (let b = 0; b < 3; b++) {
    const c = document.createElement('canvas'); c.width = c.height = 700; const x = c.getContext('2d'); const r = 13 + b * 1.2;
    for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; x.drawImage(sil, Math.cos(a) * r + (hash(b * 31 + i) - .5) * 2.5, Math.sin(a) * r + (hash(b * 17 + i) - .5) * 2.5); }
    FR[n].push(c);
  }
}));
// draw in screen space: centre (cx,cy), size px, expression e (short or full name), mouth level 0..3
export function tahuAt(cx, cy, size, e, m, t, rot = 0, { shadow = true, flip = false } = {}) {
  const n = EX[e] || EX.normal_confident; const [base, mo] = TI[n]; g.setTransform(1, 0, 0, 1, 0, 0);
  const b = Math.floor(t * 12) % 3, wob = (hash(b * 9.1) - .5) * .02;
  g.save(); g.translate(cx, cy); g.rotate(rot + wob); const s = size / 640; g.scale(flip ? -s : s, s); g.translate(-320, -330);
  if (shadow) { g.fillStyle = 'rgba(27,20,34,.28)'; g.beginPath(); g.ellipse(320, 640, 230, 34, 0, 0, TAU); g.fill(); }
  g.drawImage(FR[n][b], -30, -30); g.drawImage(base, 0, 0);
  const k = [1, 1.3, 1.6, 1.95][m] || 1; g.save(); g.translate(313, 400); g.scale(1 + (k - 1) * .25, k); g.translate(-313, -400); g.drawImage(mo, 0, 0); g.restore();
  g.restore();
}

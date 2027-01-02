// Warung Bang Jali — Sci-Fi Sitcom Toon sample (seblak s02–s04, 24.72 s)
import { clamp, lerp, seg, ss, eio, eo, back, hash, track, TAU } from '/core/lib.js';
import * as T from './toon.js';
import { INK, init, frame, push, pop, translate, scale, rotate, reset, shape, fillOnly, stroke, rect, rr, ell, spline, text, bands, g, S } from './toon.js';
import { jali, lu, warung, table, box, bowl, cat, motor, C } from './cast.js';

const W = 1920, H = 1080, DUR = 24.72; window.DUR = DUR;
const cv = document.getElementById('c'); init(cv);
await Promise.all(['800 40px "Baloo 2"', '400 40px "Titan One"'].map(f => document.fonts.load(f, 'Aa')));
const DATA = await (await fetch('data.json')).json();
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });
const EXPR = ['01_normal_confident', '13_shocked', '02_happy', '17_smug', '03_laughing_hard', '20_fired_up'];
const TI = {}; for (const e of EXPR) TI[e] = [await img(`img/${e}__nomouth.png`), await img(`img/${e}__mouth.png`)];
// bake a thick ink outline around each mascot pose so it sits in the toon line world
const FR = {};
function silhouette(im, col) { const c = document.createElement('canvas'); c.width = c.height = 700; const x = c.getContext('2d'); x.drawImage(im, 30, 30); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, 700, 700); return c; }
for (const e of EXPR) {
  const sil = silhouette(TI[e][0], '#1b1422'), out = [];
  for (let b = 0; b < 3; b++) {
    const c = document.createElement('canvas'); c.width = c.height = 700; const x = c.getContext('2d');
    const r = 13 + b * 1.2; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU; x.drawImage(sil, Math.cos(a) * r + (hash(b * 31 + i) - .5) * 2.5, Math.sin(a) * r + (hash(b * 17 + i) - .5) * 2.5); }
    out.push(c);
  }
  FR[e] = out;
}

const q12 = t => Math.floor(t * 12 + 1e-6) / 12;                 // characters on twos
const mouthAt = t => DATA.mouth[clamp(Math.round(t * 30), 0, DATA.mouth.length - 1)] || 0;
// viseme from the word being spoken: wide for i/e, round for o/u, shut for m/b/p
function viseme(t) {
  const w = DATA.words.find(w => t >= w[1] && t < w[2]); if (!w) return { w: 1, o: 1 };
  const s = w[0].toLowerCase().replace(/[^a-z]/g, ''); if (!s) return { w: 1, o: 1 };
  const i = Math.min(s.length - 1, Math.floor((t - w[1]) / (w[2] - w[1]) * s.length)), ch = s[i];
  if ('mbp'.includes(ch)) return { w: 1, o: 0 };
  let v = ch; for (let d = 0; d < s.length && !'aiueo'.includes(v); d++) v = 'aiueo'.includes(s[i + d]) ? s[i + d] : 'aiueo'.includes(s[i - d]) ? s[i - d] : v;
  return { a: { w: 1.05, o: 1.1 }, i: { w: 1.4, o: .55 }, e: { w: 1.3, o: .7 }, o: { w: .62, o: 1.05 }, u: { w: .5, o: .8 } }[v] || { w: 1, o: 1 };
}
const who = t => (t < 8.04 || t >= 18.72) ? 'tahu' : 'jali';
function cam(cx, cy, z, shake = 0, t = 0) { reset(); translate(W / 2, H / 2); if (shake) { const f = Math.floor(t * 24); translate((hash(f) - .5) * shake * 2, (hash(f + 77) - .5) * shake * 2); } scale(z); translate(-cx, -cy); }

// ---------- world ----------
const PAL = { sky: ['#ffb347', '#ffc870', '#ffdc9a'], wallA: '#2a9d8f', wallB: '#e76f51', wallC: '#f4a261', floor: '#e9c46a', floorS: '#d4a94a' };
function street(t) { T.S.t = t;
  bands(PAL.sky, -1500, -620);
  // shophouses
  const walls = [[-1600, PAL.wallC], [-900, PAL.wallA], [-200, PAL.wallB], [500, PAL.wallA], [1200, PAL.wallC]];
  for (const [x0, col] of walls) {
    shape(rect(x0, -1100, 700, 1100), { fill: col, lw: 6, shade: () => fillOnly(rect(x0 + 610, -1100, 90, 1100), 'rgba(0,0,0,.14)', { boil: .3 }) });
    shape(rect(x0 - 10, -1130, 720, 40), { fill: '#8d3b2a', lw: 6 });
    for (const wx of [x0 + 90, x0 + 410]) shape(rr(wx, -1020, 200, 200, 12), { fill: '#264653', lw: 5, shade: () => fillOnly(rect(wx + 100, -1030, 8, 220), INK, { boil: .2 }) });
    shape(rr(x0 + 60, -720, 580, 720, 6), { fill: '#c9ced4', lw: 6, shade: () => { for (let k = 0; k < 26; k++) fillOnly(rect(x0 + 60, -700 + k * 27, 580, 4), 'rgba(27,20,34,.35)', { boil: .2 }); } });
  }
  for (const [y0, p] of [[-860, 0], [-830, 1.7]]) stroke(spline([[-2000, y0], [0, y0 + 110 + Math.sin(T.S.t * 1.4 + p) * 14], [2000, y0 - 20]], false), 5);
  shape(rect(-2400, -8, 4800, 900), { fill: PAL.floor, lw: 6, shade: () => { for (let k = 0; k < 30; k++) fillOnly(rect(-2400 + k * 170, -10, 8, 900), PAL.floorS, { boil: .3 }); } });
}

// ---------- boxes ----------
const BOX = [];
for (let i = 0; i < 26; i++) {
  const r = hash(i * 7.1), r2 = hash(i * 3.3 + 1);
  const layer = i < 10 ? 0 : i < 18 ? 1 : i < 23 ? 2 : 3, col = [i, i - 10, i - 18, i - 23][layer];
  BOX.push({ x: 560 + col * 118 + layer * 58 + (r - .5) * 20, y: -layer * 86, a: (r2 - .5) * .12, tl: 5.85 + i * .07 + r * .05, spin: (r - .5) * 4 });
}
BOX.push({ x: 250, y: -640, a: .2, tl: 7.0, spin: 3, onHead: true });       // one lands on Jali's head

// ---------- poses ----------
// Jali: [aFx,aFy,aBx,aBy,lid,eyeS,bIn,bUp,sm,lean,tilt]
const JK = track([
  [0, [24, 190, -14, 190, .15, 1, 0, 0, .4, 0, 0]], [.7, [30, 200, -14, 190, .15, 1, 0, .1, .5, .02, 0]], [1.0, [60, -300, 70, 120, .1, 1.05, -.2, .3, .8, -.05, -.1]], [2.25, [60, -300, 70, 120, .1, 1.05, -.2, .3, .8, -.05, -.1]],
  [2.55, [150, -70, -150, -70, 0, 1.08, 0, .5, 1, -.09, -.08]], [3.9, [150, -70, -150, -70, 0, 1.08, 0, .5, 1, -.09, -.08]], [4.4, [60, 120, -60, 120, .3, 1, .3, 0, .1, 0, 0]],
  [5.0, [40, 60, -40, 60, 0, 1.25, .9, .3, -.7, .05, .06]], [5.75, [30, 100, -30, 100, 0, 1.3, 1, .5, -.7, 0, 0]], [6.05, [70, -270, -70, -270, 0, 1.5, 1, .9, -.9, 0, 0]],
  [7.9, [70, -270, -70, -270, 0, 1.5, 1, .9, -.9, 0, 0]], [8.35, [18, 190, -14, 190, .4, 1, -.6, 0, .6, 0, .08]], [9.75, [18, 190, -14, 190, .4, 1, -.6, 0, .6, 0, .08]],
  [10.0, [60, 90, -14, 190, .45, 1, -.6, 0, .6, .04, .08]], [10.35, [160, -40, -14, 190, .2, 1.05, -.2, .3, .9, -.07, 0]], [12.5, [160, -40, -14, 190, .2, 1.05, -.2, .3, .9, -.07, 0]],
  [12.9, [60, 60, -60, 60, .5, 1, -.7, 0, .8, 0, .12]], [15.45, [100, 40, -30, 170, .55, .95, -.8, .1, .7, -.12, .16]], [17.15, [100, 40, -30, 170, .55, .95, -.8, .1, .7, -.12, .16]],
  [17.35, [40, -310, -20, 180, 0, 1.25, -.3, .7, .2, -.04, -.1]], [18.45, [40, -310, -20, 180, 0, 1.25, -.3, .7, .2, -.04, -.1]], [18.9, [18, 190, -14, 190, .2, 1, 0, 0, .5, 0, 0]],
  [21.6, [18, 190, -14, 190, .2, 1, 0, .2, .8, 0, 0]], [24.72, [18, 190, -14, 190, .1, 1, 0, .4, 1, 0, 0]]]);
// Lu: [lid,eyeS,bIn,bUp,sm,tilt,nerv,pupil]
const UK = track([
  [8.0, [0, 1, .3, 0, .1, 0, 0, 4.2]], [10.2, [0, 1, .3, 0, .1, 0, 0, 4.2]], [10.5, [0, 1.38, .2, .6, .5, -.1, 0, 3]], [11.7, [0, 1.38, .2, .6, .5, -.1, 0, 3]],
  [11.95, [0, 1, 0, .4, 1, .08, 0, 4.2]], [12.6, [0, 1, 0, .4, 1, .08, 0, 4.2]], [13.0, [.45, 1, -.2, 0, -.2, 0, 0, 4.2]], [15.4, [.3, 1.1, .8, .1, -.5, 0, .35, 3.6]],
  [18.15, [0, 1.5, 1, .6, -.6, .06, .8, 2.6]], [18.72, [0, 1.5, 1, .6, -.6, .06, .8, 2.6]], [21.5, [0, 1.15, .8, .2, .6, 0, .4, 3.6]], [24.72, [0, 1.1, .6, .3, 1, 0, .45, 3.6]]]);

const JX = 230, UX1 = -290;
// handshake: both hands meet at one world point
const HS = [-40, -320], HF = 22.4, HZ = 22.75;   // contact, freeze ends
function reach(X, face, s, sh, pt) { return [(pt[0] - X) / (face * s) - sh[0], pt[1] / s - sh[1]]; }

function jaliState(t) {
  const tq = q12(t), k = JK(tq);
  const P = { x: JX, y: 0, s: 1, face: -1, t, armF: { h: [k[0], k[1]], bend: 18 }, armB: { h: [k[2], k[3]], bend: -18 }, lid: k[4], eyeS: k[5], brow: { inner: k[6], up: k[7] }, lean: k[9], headTilt: k[10], look: [0, 0] };
  const vs = viseme(tq), o = who(t) === 'jali' ? mouthAt(tq) / 3 * .85 * vs.o : 0;
  P.mouth = { o: o * (t > 17.3 && t < 18.3 ? 1.6 : 1), sm: k[8], w: (o > .05 ? vs.w : 1) + o * .15 };
  // drag: the forearm bends against the direction it is moving
  const kp = JK(Math.max(0, tq - 1 / 12)); P.armF.bend = 18 + clamp((k[0] - kp[0]) * .9 - (k[1] - kp[1]) * .4, -45, 45); P.armB.bend = -18 + clamp((k[2] - kp[2]) * .9, -45, 45);
  // overshoot after the big gestures
  for (const [t0, a] of [[2.55, -.05], [6.05, .04], [10.35, -.05], [17.35, .05]]) if (t > t0) P.lean += a * Math.exp(-(t - t0) * 5) * Math.sin((t - t0) * 16);
  if (t > 6.05 && t < 7.95) { P.mouth = { o: .95, sm: -.8, w: 1.15 }; P.nerv = .9; P.look = [0, -.8]; P.pupil = 3; }
  if (t > 4.9 && t < 5.75) { P.sweat = t * 1.6; P.look = [-.3, .3]; }
  if (t > 2.55 && t < 3.9) P.closed = true;
  if (t > 10.3 && t < 12.55) P.hold = 'bowl';
  if ((t > 17.3 && t < 18.5) || (t > 1.0 && t < 2.3)) P.armF.point = true;
  if (t > 15.4 && t < 17.2) P.look = [.6, .1];
  if (!P.closed && (tq % 3.3) < .12 && !(t > 5 && t < 8)) P.blink = true;
  // anticipation squash before big moves, landing squash for the box on the head
  P.sq = 1 - .06 * Math.sin(Math.PI * seg(t, 5.75, 6.05)) + .05 * Math.sin(Math.PI * seg(t, 6.05, 6.35)) - .12 * Math.exp(-Math.max(0, t - 7.0) * 6) * (t > 7.0) * Math.cos((t - 7.0) * 30);
  P.bob = -Math.abs(Math.sin(tq * 7)) * 8 * (o > .05);
  if (t > 21.9) {
    const u = ss(seg(t, 21.9, 22.4)), shake = t > HZ ? Math.sin((t - HZ) * 20) * 26 * (1 - seg(t, 23.7, 24.3)) : 0;
    const hr = reach(JX, -1, 1, [86, -404], [HS[0], HS[1] + shake]);
    P.armF.h = [lerp(k[0], hr[0], u), lerp(k[1], hr[1], u)]; P.armF.bend = 10;
    if (t > 23.2) P.closed = true;
  }
  if (t > 7.0 && t < 8.04) { P.eyeS = 1.5; P.lid = 0; P.mouth = { o: .3, sm: -.6 }; }
  return P;
}
function luState(t) {
  const tq = q12(t), k = UK(Math.max(8, tq));
  const walkU = seg(t, 8.3, 9.9), step2 = seg(t, 21.55, 22.05);
  const x = lerp(lerp(-1150, UX1, walkU), HS[0] - 150, ss(step2));
  const walking = (walkU > 0 && walkU < 1) || (step2 > 0 && step2 < 1);
  const ph = tq * 12;
  const P = { x, y: 0, s: 1, face: 1, t, lid: k[0], eyeS: k[1], brow: { inner: k[2], up: k[3] }, headTilt: k[5], nerv: k[6], pupil: k[7], look: [.4, 0],
    legL: walking ? [Math.sin(ph) * 22, -Math.max(0, Math.cos(ph)) * 16] : [0, 0], legR: walking ? [-Math.sin(ph) * 22, -Math.max(0, -Math.cos(ph)) * 16] : [0, 0],
    armF: { h: [10 - (walking ? Math.sin(ph) * 30 : 0), 110], bend: 14 }, armB: { h: [-10 + (walking ? Math.sin(ph) * 30 : 0), 110], bend: -14 }, mouth: { o: 0, sm: k[4] } };
  P.bob = walking ? -Math.abs(Math.sin(ph)) * 10 : 0;
  P.lean = -.1 * Math.sin(Math.PI * seg(t, 8.1, 8.3)) + (walking ? .07 : 0) + (t > 9.9 ? .08 * Math.exp(-(t - 9.9) * 6) * Math.sin((t - 9.9) * 18) : 0);
  if (walking) { P.armF.h[0] = 10 - Math.sin(ph - .7) * 34; P.armB.h[0] = -10 + Math.sin(ph - .7) * 34; P.armF.bend = 14 + Math.cos(ph - .7) * 20; P.armB.bend = -14 - Math.cos(ph - .7) * 20; }
  if (t > 10.5 && t < 11.7) { P.mouth = { o: .35, sm: .4 }; P.look = [.8, .2]; }
  if (t > 11.95 && t < 12.6) { P.closed = true; P.armF.h = [50, 40]; P.armB.h = [50, 40]; P.sq = 1.04; }
  if (t > 15.4 || (t > 14.0 && t < 14.55)) P.sweat = t * 1.6;
  if (t > 14.0 && t < 14.55) { P.eyeS = 1.6; P.pupil = 2.3; P.brow = { inner: 1, up: .8 }; P.mouth = { o: .5, sm: -.9, w: .8 }; P.nerv = 1.1; P.look = [.2, 0]; P.headTilt = -.06; P.lid = 0; P.blink = false; P.closed = false; }
  if (t > 18.15 && t < 18.72) P.mouth = { o: .25, sm: -.7, w: .6 };
  if (t > 21.5) P.mouth = { o: .2, sm: 1, w: 1.2 };
  if (t > 21.9) {
    const u = ss(seg(t, 21.9, 22.4)), shake = t > HZ ? Math.sin((t - HZ) * 20) * 26 * (1 - seg(t, 23.7, 24.3)) : 0;
    const hr = reach(x, 1, 1, [54, -262], [HS[0] - 10, HS[1] + shake + 6]);
    P.armF.h = [lerp(10, hr[0], u), lerp(110, hr[1], u)]; P.armF.bend = 10;
    P.bob = Math.sin((t - HZ) * 20) * 5 * (t > HZ) * (1 - seg(t, 23.7, 24.3));
  }
  if (!P.closed && ((tq + 1.7) % 2.9) < .1 && P.eyeS < 1.2) P.blink = true;
  return P;
}

// ---------- tahu (channel mascot, raster cut-out) ----------
function tahuAt(cx, cy, size, e, m, t, rot = 0) {
  const [base, mo] = TI[e]; g.setTransform(1, 0, 0, 1, 0, 0);
  const b = Math.floor(t * 12) % 3, wob = (hash(b * 9.1) - .5) * .02;
  g.save(); g.translate(cx, cy); g.rotate(rot + wob); const s = size / 640; g.scale(s, s); g.translate(-320, -330);
  g.fillStyle = 'rgba(27,20,34,.28)'; g.beginPath(); g.ellipse(320, 640, 230, 34, 0, 0, TAU); g.fill();
  g.drawImage(FR[e][b], -30, -30); g.drawImage(base, 0, 0);
  const k = [1, 1.3, 1.6, 1.95][m] || 1; g.save(); g.translate(313, 400); g.scale(1 + (k - 1) * .25, k); g.translate(-313, -400); g.drawImage(mo, 0, 0); g.restore();
  g.restore();
}
function tahuExpr(t) {
  if (t < 5.7) return '01_normal_confident'; if (t < 8.04) return '13_shocked'; if (t < 18.72) return '02_happy';
  if (t < 20.64) return '17_smug'; if (t < 21.5) return '20_fired_up'; return '03_laughing_hard';
}

// ---------- inserts ----------
function kontrakInsert(t) {
  const u = seg(t, 12.7, 13.05);
  cam(0, 0, lerp(1.0, 1.12, seg(t, 12.7, 15.45)));
  bands(['#f3ead3', '#efe3c6', '#eadcb9'], -700, 700);
  push(); translate(0, lerp(900, 0, back(u, 1.3))); rotate(-.03);
  shape(rr(-420, -330, 840, 660, 18), { fill: '#fffaf0', lw: 8, shade: () => fillOnly(rect(320, -340, 110, 680), '#efe6d2', { boil: .3 }) });
  text('KONTRAK', 0, -240, { font: '400 74px "Titan One"', fill: '#c0392b' });
  text('100 HARI', 0, -150, { font: '400 96px "Titan One"', fill: INK });
  const lines = [['✔  Seblak tiap hari, GRATIS', 13.2, '#2a9d8f'], ['✘  Makan yang laen = BATAL', 13.75, '#c0392b'], ['★  Dibayar Rp50.000 / hari', 14.6, '#b7791f']];
  lines.forEach(([s, t0, col], i) => { const k = back(seg(t, t0, t0 + .25), 2); if (k > 0) { push(); translate(-330, -30 + i * 90); scale(k); text(s, 0, 0, { font: '800 50px "Baloo 2"', fill: col, align: 'left' }); pop(); } });
  stroke(spline([[120, 250], [180, 220], [240, 262], [300, 226], [360, 250]], false), 6, { line: '#264653' });
  text('tanda tangan:', -80, 250, { font: '800 30px "Baloo 2"', fill: '#8a7a60' });
  pop();
}
function moneyWorld(t) {
  const z = t > 20.64 ? lerp(1.0, 1.25, eo(seg(t, 20.64, 21.0))) : lerp(1.0, 1.05, seg(t, 18.72, 20.64));
  cam(0, 0, z, t > 20.64 && t < 21.0 ? 10 : 0, t);
  bands(['#7b2cbf', '#9d4edd', '#c77dff'], -700, 700);
  // sunburst
  for (let i = 0; i < 14; i++) { push(); rotate(i / 14 * TAU + t * .2); fillOnly([[0, 0], [1400, -120], [1400, 120]], i % 2 ? 'rgba(255,214,90,.25)' : 'rgba(255,255,255,.08)', { boil: .2 }); pop(); }
  const a = back(seg(q12(t), 19.0, 19.35), 2);
  if (a > 0) { push(); translate(-380, -150); scale(a); text('Rp50.000', 0, 0, { font: '400 120px "Titan One"', fill: '#fff6e0', outlineW: 14 }); pop(); }
  const b = back(seg(q12(t), 19.9, 20.2), 2);
  if (b > 0) { push(); translate(-380, -20); scale(b); text('× 100 hari', 0, 0, { font: '400 80px "Titan One"', fill: '#ffd166', outlineW: 12 }); pop(); }
  const c = back(seg(q12(t), 20.64, 20.95), 2.4);
  if (c > 0) { push(); translate(-380, 170); rotate(-.05); scale(c); text('= Rp5.000.000!', 0, 0, { font: '400 112px "Titan One"', fill: '#ffd166', outlineW: 16 }); pop(); }
}

// swirl: the screen gets stirred like red seblak broth (entries into the contract and money worlds)
function swirl(t, tc) {
  const u = seg(t, tc - .22, tc + .22); if (u <= 0 || u >= 1) return;
  const cov = Math.sin(Math.PI * u), rot = (u - .5) * 5 + (tc > 15 ? -1 : 1) * u * 2; reset();
  if (cov > .85) T.screenRect('#c1271a');
  for (let k = 0; k < 6; k++) {
    const L = [], R = [];
    for (let i = 0; i <= 40; i++) { const r = i / 40 * 1400, a = rot + k * TAU / 6 + r * .0045, wd = cov * (r * .62 + 40); const nx = -Math.sin(a), ny = Math.cos(a);
      L.push([960 + Math.cos(a) * r + nx * wd, 540 + Math.sin(a) * r + ny * wd]); R.push([960 + Math.cos(a) * r - nx * wd, 540 + Math.sin(a) * r - ny * wd]); }
    shape([...L, ...R.reverse()], { fill: k % 2 ? '#d8321f' : '#f26b3a', lw: 6 });
  }
  for (let j = 0; j < 7; j++) { const a = rot * 1.4 + j * 1.9, r = 160 + j * 95; push(); translate(960 + Math.cos(a) * r, 540 + Math.sin(a) * r); rotate(a); shape(ell(0, 0, 34 * cov, 18 * cov, 12), { fill: ['#f7e3a1', '#7fc25a', '#fff'][j % 3], lw: 5 }); pop(); }
}
function freezeFX(t) {
  if (t < HF || t > HZ + .25) return;
  const u = seg(t, HF, HF + .2), k = back(u, 2.5); reset(); cam(...shot(t).slice(1, 4));
  push(); translate(HS[0], HS[1] + 10); scale(k * .55); rotate(t * .8);
  const st = []; for (let i = 0; i < 20; i++) { const r = i % 2 ? 60 : 150; const a = i / 20 * TAU; st.push([Math.cos(a) * r, Math.sin(a) * r]); }
  shape(st, { fill: '#ffd166', lw: 7, alpha: 1 - seg(t, HZ, HZ + .25) }); pop();
  T.screenRect('#fff', .35 * (1 - seg(t, HF, HF + .12)));
}

// ---------- subtitles ----------
const SUBS = [
  [0.35, 2.35, 'N', 'Ceritanye, Bang Jali banting setir'], [2.35, 3.6, 'N', 'dari gorengan ke seblak.'], [3.6, 5.6, 'N', 'Masalahnye, die salah order.'], [5.7, 8.0, 'N', 'Kerupuk tiga ratus bungkus.'],
  [8.3, 10.93, 'J', 'Gini aje. Lu makan seblak aye'], [10.93, 12.7, 'J', 'tiap hari, gratis.'], [12.7, 15.45, 'J', 'Asal seratus hari kagak makan nyang laen,'], [15.45, 17.25, 'J', 'aye bayar lima puluh rebu sehari.'], [17.25, 18.7, 'J', 'Buat konten!'],
  [19.0, 21.5, 'N', 'Lima puluh rebu kali seratus, lima juta.'], [21.58, 24.6, 'N', 'Lu jabat tangannye sebelum die berubah pikiran.'],
];
const SPK = { N: ['SOK TAHU', '#f6c34a'], J: ['BANG JALI', '#c0392b'] };
window.TEXTS = t => SUBS.filter(s => t >= s[0] && t < s[1]).map(s => ({ id: 'sub' + SUBS.indexOf(s), text: s[3], x0: 300, y0: H - 140, x1: W - 300, y1: H - 50 }));
function subs(t) {
  const s = SUBS.find(s => t >= s[0] && t < s[1]); if (!s) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 52px "Baloo 2"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const w = g.measureText(s[3]).width, y = H - 64;
  g.lineWidth = 11; g.strokeStyle = '#000'; g.strokeText(s[3], W / 2, y); g.fillStyle = '#fff'; g.fillText(s[3], W / 2, y);
  const [name, col] = SPK[s[2]]; reset(); const px = W / 2 - w / 2 - 30;
  push(); translate(px, y - 18); shape(rr(-190, -26, 190, 52, 26), { fill: col, lw: 5 }); text(name, -95, 2, { font: '800 28px "Baloo 2"', fill: s[2] === 'J' ? '#fff' : INK }); pop();
}
function tag() {
  reset(); push(); translate(150, 70); rotate(-.03); shape(rr(-110, -30, 220, 60, 14), { fill: '#e8502e', lw: 5 }); text('KHAYALAN', 0, 2, { font: '800 32px "Baloo 2"', fill: '#fff6e0' }); pop();
}

// ---------- shots ----------
function shot(t) {
  if (t < 2.3) return ['world', 120, -380, lerp(.9, .98, ss(seg(t, 0, 2.3)))];
  if (t < 3.2) return ['world', 560, -690, lerp(2.3, 2.42, seg(t, 2.3, 3.2)), t > 3.05 && t < 3.2 ? 8 : 0, 'sign'];
  if (t < 5.7) return ['world', 200, -560, lerp(2.0, 2.35, seg(t, 3.2, 5.7)), t > 5.05 && t < 5.25 ? 6 : 0];
  if (t < 8.04) { let sh = 0; for (const b of BOX) if (t > b.tl && t < b.tl + .12) sh = 8; return ['world', 330, -420, lerp(.86, .8, seg(t, 5.7, 8.04)), sh]; }
  if (t < 12.7) return ['world', -20, -360, lerp(1.18, 1.3, seg(t, 8.04, 12.7))];
  if (t >= 14.0 && t < 14.55) return ['world', UX1 + 4, -390, 2.5, 4];
  if (t < 15.45) return ['kontrak'];
  if (t < 17.25) return ['world', 200, -560, lerp(2.0, 2.25, seg(t, 15.45, 17.25))];
  if (t < 18.15) return ['world', 190, -600, 1.85, t > 17.5 && t < 17.9 ? 9 : 0];
  if (t < 18.72) { const u = eio(seg(t, 18.15, 18.3)); return ['world', lerp(190, UX1 + 10, u), lerp(-600, -400, u), lerp(1.85, 2.3, u)]; }
  if (t < 21.5) return ['money'];
  const pin = t > HF - .05 && t < HZ + .3 ? Math.sin(Math.PI * seg(t, HF - .05, HZ + .3)) * .22 : 0;
  return ['world', lerp(-40, HS[0], pin * 3), lerp(-340, HS[1], pin * 2), lerp(1.32, 1.18, ss(seg(t, 21.5, 24.72))) + pin];
}

// ---------- sound events ----------
const EV = [];
for (const b of BOX) EV.push({ t: b.tl, type: 'thump', v: b.onHead ? 1 : .5 + hash(b.x) * .3 });
EV.push({ t: 7.0, type: 'boing' }, { t: 2.45, type: 'flip' }, { t: 2.62, type: 'flip' }, { t: 2.8, type: 'flip' }, { t: 3.05, type: 'ding' }, { t: 12.5, type: 'swirl' }, { t: 18.52, type: 'swirl' }, { t: 14.0, type: 'gulp' }, { t: HF, type: 'tring' }, { t: .2, type: 'motor' }, { t: 22.9, type: 'motor' }, { t: 13.2, type: 'pop' }, { t: 13.75, type: 'pop' }, { t: 14.6, type: 'pop' },
  { t: 18.15, type: 'whip' }, { t: 19.0, type: 'pop' }, { t: 19.9, type: 'pop' }, { t: 20.64, type: 'cash' }, { t: HZ, type: 'squeak' }, { t: 6.05, type: 'yelp' }, { t: 10.35, type: 'pop' });
for (let k = 0; k < 8; k++) EV.push({ t: 8.3 + k * .2, type: 'step' });
for (const c of [2.3, 3.2, 5.7, 8.04, 14.0, 14.55, 15.45, 21.5]) EV.push({ t: c, type: 'swish' });
EV.sort((a, b) => a.t - b.t); window.EV = EV;

// ---------- render ----------
window.render = t => {
  frame(t); T.screenRect('#1b1422');
  const sh = shot(t);
  if (sh[0] === 'world') {
    cam(sh[1], sh[2], sh[3], sh[4] || 0, t);
    street(t);
    // a motorbike crosses far behind in the wide shots
    if (t < 2.3) motor(lerp(-1500, 1700, seg(t, .2, 2.3)), -10, t * 18, 1, .8);
    if (t > 22.9) motor(lerp(1400, -1500, seg(t, 22.9, 24.72)), -10, -t * 18, -1, .8);
    const fu = seg(t, 2.45, 3.05), flip = 3 * (1 - (1 - fu) ** 2.2), spin = fu > 0 && fu < 1 ? 1 - fu * .6 : 0;
    const sway = t > 3.05 ? .07 * Math.exp(-(t - 3.05) * 2.2) * Math.sin((t - 3.05) * 9) : 0;
    warung(560, 0, { flip, t, spin, sway });
    if (t > 8.04 && t < 12.7) cat(lerp(-1300, 900, seg(t, 8.04, 12.7)), 0, t * 14, 1, .9);
    table(-60, 0, t);
    // boxes behind the characters
    for (const b of BOX) {
      if (t < b.tl - .6 || b.onHead) continue;
      const u = seg(t, b.tl - .6, b.tl), y = b.y - (1 - u * u) * 1600, sq = t > b.tl ? 1 - .2 * Math.exp(-(t - b.tl) * 10) * Math.cos((t - b.tl) * 30) : 1;
      push(); translate(b.x, y); scale(1 / Math.sqrt(sq), sq); box(0, 0, b.a + b.spin * (1 - u)); pop();
    }
    if (t > 8.0) lu(luState(t));
    if (sh[5] !== 'sign') jali(jaliState(t));
    const hb = BOX[BOX.length - 1];
    if (t > hb.tl - .6 && t < 8.1) { const u = seg(t, hb.tl - .6, hb.tl); push(); translate(JX - 10, -690 - (1 - u * u) * 1400 + (t > hb.tl ? Math.sin((t - hb.tl) * 18) * 6 * Math.exp(-(t - hb.tl) * 4) : 0)); box(0, 0, .15 * (1 - u) + .08, .9); pop(); }
  } else if (sh[0] === 'kontrak') kontrakInsert(t);
  else moneyWorld(t);

  // tahu narrator
  const e = tahuExpr(t), m = who(t) === 'tahu' ? Math.min(3, mouthAt(q12(t))) : 0;
  const hop = (t0, d = .35, h = 40) => { const u = seg(t, t0, t0 + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) * h : 0; };
  if (t < 2.3 || (t >= 5.7 && t < 8.04)) tahuAt(1700, 800 - hop(5.75) - hop(7.0), 330, e, m, t);
  if (t >= 18.72 && t < 21.5) tahuAt(1580, 600 - hop(20.64, .4, 60), 620, e, m, t, -.04);
  if (t >= 21.5) { const k = back(seg(t, 21.55, 21.9), 1.6); if (k > 0) tahuAt(1690, 820 - hop(23.2) - hop(23.9), 340 * k, e, m, t, Math.sin(t * 8) * .04); }
  freezeFX(t); swirl(t, 12.7); swirl(t, 18.72);
  tag(); subs(t);
};
window.READY = true;

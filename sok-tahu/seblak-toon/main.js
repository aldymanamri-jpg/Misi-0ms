// 100 Hari Cuma Seblak — full film in the Sci-Fi Sitcom Toon style (timing from the original VO timeline, 336.6 s)
import { clamp, lerp, seg, ss, eio, eo, back, hash, TAU } from '/core/lib.js';
import * as TT from './toon.js';
import { INK, init, frame, push, pop, translate, scale, rotate, reset, shape, fillOnly, stroke, rect, rr, ell, arc, spline, noodle, text, bands, dot, g } from './toon.js';
import { jali, lu, warung, table, box, bowl, cat, motor, C } from './cast.js';
import { engkong, dokter, germ, sensor, chili, fire, calendar, wcDoor, ember, gayung, keran, galon, spoon, notebook, tensi, room, wcRoom, puskesmas, desk, board } from './cast2.js';
import { eye, mouth as mouthShape } from './face.js';

const W = 1920, H = 1080;
const cv = document.getElementById('c'); init(cv);
await Promise.all(['800 40px "Baloo 2"', '400 40px "Titan One"'].map(f => document.fonts.load(f, 'Aa')));
const TL = await (await fetch('timeline.json')).json();
const { tahuAt } = await import('./mascot.js');
const { warungScene, WEV, swirl, street, cam } = await import('./scene_warung.js');
const DUR = TL.total; window.DUR = DUR;

// ---------- timeline helpers ----------
const SEG = {}; const CARDS = [];
for (const s of TL.segments) { if (s.id === 'card') CARDS.push(s); else SEG[s.id] = s; }
const norm = s => s.toLowerCase().replace(/[^a-z0-9-]/g, '');
const A = (sid, w, occ = 0) => { let n = -1; for (const x of SEG[sid].words) if (norm(x.t) === norm(w) && ++n === occ) return SEG[sid].start + x.s; throw new Error('cue ' + sid + ' ' + w); };
const Ae = (sid, w, occ = 0) => { let n = -1; for (const x of SEG[sid].words) if (norm(x.t) === norm(w) && ++n === occ) return SEG[sid].start + x.e; throw new Error('cue ' + sid + ' ' + w); };
const S0 = sid => SEG[sid].start, S1 = sid => SEG[sid].start + SEG[sid].dur;
const WORDS = []; for (const s of TL.segments) if (s.words) for (const w of s.words) WORDS.push({ t: w.t, s: s.start + w.s, e: s.start + w.e, who: s.who, sid: s.id });
const fr = T => clamp(Math.round(T * 30), 0, TL.mouth.length - 1);
const mN = T => TL.mouth[fr(T)] || 0, mJ = T => TL.mouthJ[fr(T)] || 0, mK = T => TL.mouthK[fr(T)] || 0, mD = T => TL.mouthD[fr(T)] || 0;
const q12 = t => Math.floor(t * 12 + 1e-6) / 12;
function viseme(t) {
  const w = WORDS.find(w => t >= w.s && t < w.e); if (!w) return { w: 1, o: 1 };
  const s = norm(w.t).replace(/[^a-z]/g, ''); if (!s) return { w: 1, o: 1 };
  const i = Math.min(s.length - 1, Math.floor((t - w.s) / (w.e - w.s) * s.length)), ch = s[i];
  if ('mbp'.includes(ch)) return { w: 1, o: 0 };
  let v = ch; for (let d = 0; d < s.length && !'aiueo'.includes(v); d++) v = 'aiueo'.includes(s[i + d]) ? s[i + d] : 'aiueo'.includes(s[i - d]) ? s[i - d] : v;
  return { a: { w: 1.05, o: 1.1 }, i: { w: 1.4, o: .55 }, e: { w: 1.3, o: .7 }, o: { w: .62, o: 1.05 }, u: { w: .5, o: .8 } }[v] || { w: 1, o: 1 };
}
const talkMouth = (T, m, sm = .3, gain = 1) => { const v = viseme(q12(T)), o = m / 3 * .85 * v.o * gain; return { o, w: (o > .05 ? v.w : 1) + o * .15, sm }; };
const pk = (T, t0, d = .3, amt = 2) => back(seg(T, t0, t0 + d), amt);          // pop-in scale
const hop = (T, t0, d = .35, h = 40) => { const u = seg(T, t0, t0 + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) * h : 0; };
const blinkAt = (T, ph = 0) => ((q12(T) + ph) % 3.1) < .1;
const shakeAt = (T, t0, d = .25, amp = 10) => T > t0 && T < t0 + d ? amp * (1 - (T - t0) / d) : 0;

// ---------- characters with sensible defaults ----------
function LU(T, o = {}) {
  const P = { x: 0, y: 0, s: 1, face: 1, t: T, lid: 0, eyeS: 1, brow: { inner: .3, up: 0 }, mouth: { o: 0, sm: .2 }, look: [.3, 0], armF: { h: [10, 110], bend: 14 }, armB: { h: [-10, 110], bend: -14 } };
  Object.assign(P, o); if (!o.closed && !o.noBlink && P.eyeS < 1.25 && blinkAt(T, 1.3)) P.blink = true; return P;
}
function walk(T, P, on = true, spread = 0, speed = 12) {
  if (!on) return P; const ph = q12(T) * speed;
  P.legL = [-spread + Math.sin(ph) * 22, -Math.max(0, Math.cos(ph)) * 16]; P.legR = [spread - Math.sin(ph) * 22, -Math.max(0, -Math.cos(ph)) * 16];
  P.armF = { h: [10 - Math.sin(ph - .7) * 34, 110], bend: 14 + Math.cos(ph - .7) * 20 }; P.armB = { h: [-10 + Math.sin(ph - .7) * 34, 110], bend: -14 - Math.cos(ph - .7) * 20 };
  P.bob = -Math.abs(Math.sin(ph)) * 10; P.lean = (P.lean || 0) + .05; return P;
}
function JALI(T, o = {}) {
  const P = { x: 0, y: 0, s: 1, face: -1, t: T, lid: .2, eyeS: 1, brow: { inner: 0, up: 0 }, look: [0, 0], armF: { h: [24, 190], bend: 18 }, armB: { h: [-14, 190], bend: -18 }, lean: 0, headTilt: 0 };
  P.mouth = talkMouth(T, mJ(T), o.sm ?? .4, o.gain ?? 1);
  P.bob = -Math.abs(Math.sin(q12(T) * 7)) * 8 * (mJ(T) > 0);
  Object.assign(P, o); if (!o.closed && blinkAt(T, .4)) P.blink = true; return P;
}
// eating: the hand swings between the bowl and the mouth; at the mouth the spoon's bowl sits right in the open mouth
function EAT(T, { rate = 1.1, hold = null, sm = .6, tilt = 0, s = 1 } = {}) {
  const c = hold ?? ss(clamp(Math.sin(T * TAU * rate) * .9 + .5, 0, 1));
  const ca = Math.cos(tilt), sa = Math.sin(tilt), mx = 4 + 36 * ca - 60 * sa, my = -372 + 36 * sa + 60 * ca;   // mouth in body coords
  const hx = lerp(170, 118, c), hy = lerp(-130, -232, c);
  return {
    headTilt: tilt, armF: { h: [hx - 54, hy + 262], bend: 24 },
    item: (x, y) => {
      if (c > .55) { const a = Math.atan2(my - y, mx - x), d = Math.hypot(mx - x, my - y); spoon(x, y, a, d / 104); }
      else spoon(x, y, -.9, .85);
    },
    mouth: { o: c > .55 ? .55 : .12, sm: c > .55 ? .2 : sm, w: c > .55 ? .8 : 1 },
  };
}
const TAHU = (T, x, y, size, e, rot = 0, o) => tahuAt(x, Math.min(y, 930 - size * .5), size, e, Math.min(3, mN(q12(T))), T, rot, o);
function luHead(x, s = 1) { return [x + 4 * s, -372 * s]; }

// ---------- screen-space helpers ----------
function bg(cols) { reset(); bands(cols, 0, H, 0, W); }
function sunburst(T, cx, cy, col = 'rgba(255,255,255,.12)', n = 14, sp = .2) { reset(); for (let i = 0; i < n; i++) { push(); translate(cx, cy); rotate(i / n * TAU + T * sp); fillOnly([[0, 0], [2400, -200], [2400, 200]], i % 2 ? col : 'rgba(0,0,0,0)', { boil: .2 }); pop(); } }
function label(str, x, y, size, col, k = 1, { rot = 0, outline = 0, font = 'Titan One', weight = 400, align = 'center' } = {}) {
  if (k <= 0) return; y = Math.min(y, 900 - size * .5); reset(); push(); translate(x, y); rotate(rot); scale(k);
  text(str, 0, 0, { font: `${weight} ${size}px "${font}"`, fill: col, outlineW: outline, align }); pop();
}
function pill(str, x, y, size, fill, col, k = 1, rot = 0) {
  if (k <= 0) return; y = Math.min(y, 900 - size * .8); reset(); g.font = `800 ${size}px "Baloo 2"`; const w = g.measureText(str).width + size * 1.2;
  push(); translate(x, y); rotate(rot); scale(k); shape(rr(-w / 2, -size * .75, w, size * 1.5, size * .75), { fill, lw: 6 }); text(str, 0, 2, { font: `800 ${size}px "Baloo 2"`, fill: col }); pop();
}
function cross(x, y, r, k = 1) { if (k <= 0) return; y = Math.min(y, 900 - r * .7); reset(); push(); translate(x, y); scale(k); for (const a of [.785, -.785]) { push(); rotate(a); shape(rr(-r, -16, r * 2, 32, 14), { fill: '#e63946', lw: 6 }); pop(); } pop(); }
function check(x, y, r, k = 1) { if (k <= 0) return; y = Math.min(y, 880 - r); reset(); push(); translate(x, y); scale(k); stroke([[-r, 0], [-r * .3, r * .7], [r, -r * .8]], 34); stroke([[-r, 0], [-r * .3, r * .7], [r, -r * .8]], 18, { line: '#52b788' }); pop(); }
function thought(x, y, w, h, fn, k = 1) {
  if (k <= 0) return; reset(); push(); translate(x, y); scale(k);
  const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, r = 1 + (i % 2) * .09; pts.push([Math.cos(a) * w / 2 * r, Math.sin(a) * h / 2 * r]); }
  shape(spline(pts), { fill: '#fff', lw: 6 }); shape(ell(-w * .3, h * .62, 22, 16, 12), { fill: '#fff', lw: 5 }); shape(ell(-w * .4, h * .85, 12, 9, 10), { fill: '#fff', lw: 4 });
  fn && fn(); pop();
}
function arrowS(x0, y0, x1, y1, col = '#ffd166', k = 1) {
  if (k <= 0) return; reset(); const x2 = lerp(x0, x1, k), y2 = lerp(y0, y1, k), a = Math.atan2(y1 - y0, x1 - x0);
  stroke([[x0, y0], [x2, y2]], 22); stroke([[x0, y0], [x2, y2]], 10, { line: col });
  push(); translate(x2, y2); rotate(a); shape([[10, 0], [-30, -26], [-30, 26]], { fill: col, lw: 6 }); pop();
}

// ---------- sound cues ----------
const EV = []; const ev = (t, type, v = 1) => EV.push({ t, type, v });

// =====================================================================
// SCENES (each takes global time T)
// =====================================================================

// ---- s01 hook ----
function hook(T) {
  const sid = 's01', pagi = A(sid, 'Pagi,'), siang = A(sid, 'siang,'), malem = A(sid, 'malem:'), dan = A(sid, 'Dan'), atas = A(sid, 'Seblak', 2), cebok = A(sid, 'cebok.'), ini = A(sid, 'Ini'), gue = A(sid, 'Gue');
  if (T < pagi - .08) {       // calendar spinning to 100
    bg(['#ff6b35', '#ff8c42', '#ffa552']); sunburst(T, 960, 540);
    const d = Math.min(100, Math.floor(1 + 99 * eo(seg(T, .1, pagi - .25))));
    reset(); push(); translate(760, 560); rotate(Math.sin(T * 9) * .05 * (d < 100)); calendar(0, 0, 1.6, d, T); pop();
    TAHU(T, 1460, 650, 560, 'fired_up', -.05);
    return;
  }
  if (T < dan - .1) {          // pagi / siang / malem: seblak
    const k = T < siang - .05 ? 0 : T < malem - .05 ? 1 : 2;
    bg([['#ffd166', '#ffe29a', '#fff1c1'], ['#48cae4', '#90e0ef', '#caf0f8'], ['#22223b', '#3a3a6b', '#4a4e69']][k]);
    reset(); const sx = [300, 960, 1620][k];
    if (k === 0) shape(ell(1600, 200, 90, 90, 24), { fill: '#ffb703', lw: 7 });
    if (k === 1) shape(ell(960, 140, 100, 100, 24), { fill: '#fff3b0', lw: 7 });
    if (k === 2) { shape(ell(1600, 200, 80, 80, 24), { fill: '#fff3b0', lw: 7 }); fillOnly(ell(1640, 180, 70, 70, 24), '#3a3a6b', { boil: .3 }); }
    cam(0, -330, 1.55); const ph = Math.sin(T * 9);
    lu(LU(T, { x: -40, face: 1, eyeS: 1.05, lid: .1, brow: { inner: -.2, up: .3 }, look: [.5, -.2], ...EAT(T, { rate: 1.6, sm: .9 }) }));
    bowl(160, -200, 1.4, T);
    label(['PAGI', 'SIANG', 'MALEM'][k], 960, 150, 110, '#fff', pk(T, [pagi, siang, malem][k]), { outline: 14 });
    label('SEBLAK', 1500, 860, 120, '#d8321f', pk(T, A(sid, 'seblak.')), { outline: 14, rot: -.06 });
    return;
  }
  if (T < atas - .08) {        // day 50: seblak nggak cuma masuk dari atas
    bg(['#ff8c42', '#ffa552', '#ffc078']);
    reset(); push(); translate(380, 480); calendar(0, 0, 1.1, 50, T); pop();
    cam(0, -370, 2.6, 0, T);
    lu(LU(T, { x: 0, eyeS: 1.15, brow: { up: .4, inner: 0 }, ...EAT(T, { rate: 1.8, sm: .5 }) }));
    arrowS(1250, 160, 1120, 470, '#ffd166', ss(seg(T, A(sid, 'masuk'), A(sid, 'masuk') + .35)));
    pill('MASUK DARI ATAS', 1350, 130, 48, '#fff', INK, pk(T, A(sid, 'masuk')));
    return;
  }
  if (T < ini - .08) {         // seblak buat cebok: the WC door
    bg(['#264653', '#2a9d8f', '#3aa99b']);
    const z = lerp(1.0, 1.25, seg(T, atas, ini)); cam(0, -330, z, shakeAt(T, cebok, .4, 14), T);
    wcDoor(0, 0, 1, T, { steam: 1, fireK: T > cebok ? .6 : 0 });
    ember(-380, 0, .9, T); gayung(-380, -190, .8, -.4);
    label('CEBOK?!', 960, 170, 140, '#ff5d5d', pk(T, cebok, .3, 2.6), { outline: 16, rot: .05 });
    TAHU(T, 1620, 760, 380, T > cebok ? 'shocked' : 'suspicious');
    return;
  }
  if (T < gue - .08) {         // ini cerita gimana...
    bg(['#ffd166', '#ffe29a', '#fff1c1']); sunburst(T, 960, 540, 'rgba(255,140,60,.18)');
    label('100 HARI', 700, 360, 170, '#d8321f', pk(T, ini, .35), { outline: 18, rot: -.04 });
    label('CUMA SEBLAK', 700, 540, 130, '#264653', pk(T, A(sid, 'cerita'), .35), { outline: 0, rot: -.04 });
    reset(); push(); translate(700, 820); rotate(-.04); bowl(0, 0, 2.2, T); pop();
    TAHU(T, 1480, 640, 620, 'smug', .04);
    return;
  }
  bg(['#e63946', '#f1505c', '#ff6b6b']); sunburst(T, 960, 560, 'rgba(255,214,90,.3)', 16, .5);
  label('SOK TAHU', 960, 190, 150, '#fff6e0', pk(T, A(sid, 'Sok'), .35), { outline: 18 });
  TAHU(T, 960, 660 - hop(T, A(sid, 'pegangan!'), .4, 60), 640 * (1 + .08 * pk(T, A(sid, 'pegangan!'), .3, 3) - .08), 'fired_up', Math.sin(T * 7) * .04);
}

// ---- title cards ----
const CARD_SUB = {}; for (const c of CARDS) CARD_SUB[c.start] = c;
function card(T, c) {
  const l = T - c.start, col = c.color;
  bg([col, col, col]); sunburst(T, 960, 540, 'rgba(255,255,255,.16)', 16, .6);
  const k = back(seg(l, 0, .35), 2), out = seg(l, c.dur - .2, c.dur);
  const day = (c.label.match(/\d+/) || [])[0];
  reset(); push(); translate(960 - out * 2400, 0);
  if (day) { push(); translate(-420, 540); rotate(-.06); scale(k); calendar(0, 0, 1.3, day, T, seg(l, .2, .7)); pop(); }
  else { push(); translate(-420, 540); rotate(-.06); scale(k); shape(rr(-170, -220, 340, 440, 18), { fill: '#fffaf0', lw: 8 }); text('KONTRAK', 0, -150, { font: '400 52px "Titan One"', fill: '#c0392b' }); for (let i = 0; i < 5; i++) fillOnly(rect(-120, -80 + i * 50, 240, 10), '#d6ccb4', { boil: .3 }); pop(); }
  push(); translate(220, 470); scale(k); text(c.label, 0, 0, { font: '400 150px "Titan One"', fill: '#fff', outlineW: 18 }); pop();
  push(); translate(220, 650); scale(back(seg(l, .25, .6), 2)); text(c.sub, 0, 0, { font: '800 80px "Baloo 2"', fill: INK, outlineW: 0 }); pop();
  pop();
}

// ---- s05 day 3: why it's addictive (FAKTA) ----
function h3(T) {
  const sid = 's05', kep = A(sid, 'Kepedesan,'), ini = A(sid, 'Ini'), zat = A(sid, 'Zat'), otak = A(sid, 'Otak'), efek = A(sid, 'Efeknye:');
  if (T < kep - .08) {
    cam(-40, -400, 1.5); room(T); calendar(-900, -760, .9, 3, T);
    table(230, 0, T);
    lu(LU(T, { x: -120, lid: .45, brow: { inner: -.5, up: .2 }, ...EAT(T, { rate: .9, sm: 1, tilt: -.06 }) }));
    const bk = pk(T, A(sid, 'jenius.'), .3, 2.5);
    if (bk > 0) { const [hx] = luHead(-120); cam(-40, -400, 1.5); push(); translate(hx + 20, -560); scale(bk); shape(spline([[-40, -60], [0, -100], [40, -60], [30, -10], [-30, -10]]), { fill: '#ffd166', lw: 6 }); shape(rr(-24, -12, 48, 30, 6), { fill: '#adb5bd', lw: 5 }); for (let i = 0; i < 6; i++) { const a = -2.6 + i * .42; stroke([[Math.cos(a) * 90, -50 + Math.sin(a) * 90], [Math.cos(a) * 120, -50 + Math.sin(a) * 120]], 6); } pop(); }
    TAHU(T, 1700, 830, 300, 'smug');
    return;
  }
  if (T < ini - .08) {
    const [hx, hy] = luHead(0); cam(hx + 10, hy + 10, 2.7, 4, T); room(T);
    lu(LU(T, { x: 0, fire: T > kep ? 1 : 0, sweat: T * 1.8, tears: T > A(sid, 'keringetan,') ? 1 : 0, mouth: { o: .6, sm: T > A(sid, 'tapi') ? 1 : -.3, w: 1.2 }, eyeS: 1.2, brow: { inner: .6, up: .5 }, nerv: .4, lid: 0 }));
    label('KEPEDESAN', 420, 200, 80, '#fb5607', pk(T, kep), { outline: 12, rot: -.08 });
    label('KERINGETAN', 1500, 260, 70, '#48cae4', pk(T, A(sid, 'keringetan,')), { outline: 12, rot: .06 });
    label('...SENENG?', 1400, 860, 90, '#ffd166', pk(T, A(sid, 'seneng?')), { outline: 12, rot: -.04 });
    return;
  }
  if (T < zat - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    reset(); board(160, 120, 1100, 760);
    if (T < A(sid, 'Pedes') - .05) label('INI FAKTANYE', 710, 500, 120, '#ffd166', pk(T, ini), { outline: 14, rot: -.03 });
    label('PEDES', 450, 330, 120, '#ff5d5d', pk(T, A(sid, 'Pedes')), { outline: 12 });
    label('=', 700, 330, 120, '#fff', pk(T, A(sid, 'bukan')));
    label('RASA', 930, 330, 120, '#fff', pk(T, A(sid, 'rasa,')), { outline: 12 }); cross(930, 330, 140, pk(T, A(sid, 'rasa,') + .25));
    label('SINYAL SAKIT', 710, 620, 130, '#ffd166', pk(T, A(sid, 'sinyal'), .35, 2.5), { outline: 14, rot: -.03 });
    for (let k = 0; k < 2; k++) { const kk = pk(T, A(sid, 'sakit.') + k * .1); if (kk > 0) { reset(); push(); translate(300 + k * 820, 620); scale(kk); shape([[0, -80], [40, -10], [10, -10], [30, 80], [-30, 0], [0, 0]], { fill: '#ffd166', lw: 6 }); pop(); } }
    TAHU(T, 1580, 720, 520, 'thinking');
    return;
  }
  if (T < otak - .08) {        // capsaicin -> TRPV1 sensors on the tongue
    bg(['#14213d', '#1d3557', '#24406b']);
    reset(); shape(spline([[200, 1000], [240, 640], [520, 520], [960, 500], [1400, 520], [1680, 640], [1720, 1000]]), { fill: '#f28482', lw: 8, shade: () => fillOnly(rect(940, 520, 10, 480), '#e5606a', { boil: .3 }) });
    const cz = seg(T, zat, A(sid, 'nempel')), hitT = A(sid, 'nempel') + .3;
    reset(); push(); translate(lerp(1700, 1500, cz), lerp(160, 220, cz)); rotate(-.5 + Math.sin(T * 3) * .1); chili(0, 0, 2.2, 0); pop();
    label('CAPSAICIN', 1480, 360, 56, '#ffd166', pk(T, A(sid, 'capsaicin')), { outline: 10 });
    for (let i = 0; i < 5; i++) {
      const sx = 450 + i * 250, sy = 600 - Math.sin(i / 4 * Math.PI) * 60, hit = clamp((T - hitT - i * .12) * 4, 0, 1);
      const u = clamp((T - A(sid, 'nempel') - i * .12) / .4, 0, 1);
      if (u > 0 && u < 1) { reset(); dot(lerp(1500, sx, u), lerp(240, sy - 100, u) - Math.sin(u * Math.PI) * 120, 16, '#d8321f'); }
      reset(); sensor(sx, sy, 1.1, hit * (T > hitT ? .6 + .4 * Math.sin(T * 20) : 0), 0, T, i);
      if (hit > .9) { reset(); dot(sx, sy - 100, 14, '#d8321f'); }
    }
    pill('SENSOR PANAS TRPV1', 960, 880, 56, '#ffd166', INK, pk(T, A(sid, 'TRPV1.')));
    TAHU(T, 240, 240, 300, 'curious');
    return;
  }
  if (T < efek - .08) {        // brain alarm -> endorphins
    bg(['#14213d', '#1d3557', '#24406b']);
    const alarm = T < A(sid, 'terus'), sir = Math.sin(T * 14) > 0;
    reset(); push(); translate(800, 520); scale(1 + (alarm ? Math.sin(T * 20) * .02 : 0));
    const br = []; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, r = 1 + (i % 2) * .07; br.push([Math.cos(a) * 300 * r, Math.sin(a) * 220 * r]); }
    shape(spline(br), { fill: '#ffafcc', lw: 8, shade: () => { for (let k = 0; k < 5; k++) fillOnly(spline([[-220 + k * 100, -120], [-180 + k * 100, -40], [-230 + k * 100, 60], [-200 + k * 100, 130], [-190 + k * 100, 120], [-220 + k * 100, 50], [-170 + k * 100, -40], [-210 + k * 100, -120]]), '#f48fb1', { boil: .3 }); } });
    eye(-70, -20, 44, 56, { pupil: alarm ? 3 : 6, lw: 6, skin: '#ffafcc', lid: alarm ? 0 : .5 }); eye(70, -20, 44, 56, { pupil: alarm ? 3 : 6, lw: 6, skin: '#ffafcc', lid: alarm ? 0 : .5 });
    mouthShape(0, 90, 90, { o: alarm ? .8 : .1, sm: alarm ? -.8 : 1, lw: 6 });
    if (alarm) { shape(rr(-50, -330, 100, 80, 30), { fill: sir ? '#ff5d5d' : '#a4161a', lw: 6 }); for (let k = 0; k < 5; k++) { const a = -2.6 + k * .4; stroke([[Math.cos(a) * 80, -300 + Math.sin(a) * 80], [Math.cos(a) * 130, -300 + Math.sin(a) * 130]], 8, { line: sir ? '#ffd166' : '#fff' }); } }
    pop();
    if (alarm) label('KEBAKARAN!', 800, 160, 110, '#ff5d5d', pk(T, A(sid, 'kebakaran,')), { outline: 14, rot: -.05 });
    else {
      for (let i = 0; i < 14; i++) { const v = ((T - A(sid, 'terus')) * .6 + hash(i) ) % 1, x = 200 + hash(i * 3) * 1300, y = -60 + v * 1200; reset(); push(); translate(x, y); rotate(hash(i) * 2); shape(spline([[0, 30], [-40, -10], [-22, -34], [0, -16], [22, -34], [40, -10]]), { fill: '#ff8fab', lw: 5 }); pop(); }
      label('ENDORFIN', 800, 160, 110, '#ffd166', pk(T, A(sid, 'endorfin')), { outline: 14 });
    }
    TAHU(T, 1620, 760, 420, alarm ? 'scared' : 'in_love');
    return;
  }
  const [hx, hy] = luHead(0); cam(hx, hy + 40, 2.3); room(T);
  lu(LU(T, { x: 0, eyeS: 1.2, lid: 0, brow: { inner: -.3, up: .4 }, blush: 1, mouth: { o: .3, sm: 1, w: 1.2 }, armF: { h: [80, -180], bend: 0 }, item: (x, y, a) => bowl(x + 10, y - 20, .8, T) }));
  label('ENAK', 420, 240, 110, '#ffd166', pk(T, A(sid, 'enak,')), { outline: 14, rot: -.06 });
  label('PENGEN LAGI!', 1480, 260, 100, '#ff5d5d', pk(T, A(sid, 'pengen')), { outline: 14, rot: .06 });
}
// ---- s06 Engkong ----
function engkongScene(T) {
  const sid = 's06', skr = A(sid, 'Sekarang'), nangis = A(sid, 'nangis');
  const E = (o = {}) => Object.assign({ x: 0, y: 0, face: -1, t: T, mouth: talkMouth(T, mK(T), .3), brow: { inner: .3 }, lid: .3 }, o);
  if (T < skr - .08) {
    cam(-60, -380, 1.55); street(T); warung(900, 0, { flip: 1, t: T });
    engkong(E({ x: 160, armF: { h: [60, -120], bend: 10, fist: true }, brow: { inner: -.4, up: .3 }, lean: .02 }));
    lu(LU(T, { x: -320, face: 1, mouth: { o: .1, sm: .6 }, look: [.5, 0] }));
    return;
  }
  const [hx] = [160]; cam(120, -430, 2.2, shakeAt(T, nangis, .3, 8), T); street(T);
  const cry = T > nangis;
  engkong(E({ x: 160, tears: cry ? 1.2 : 0, mouth: cry ? { o: .6 + Math.sin(T * 14) * .15, sm: -1, w: 1.2 } : talkMouth(T, mK(T), -.2), brow: { inner: cry ? 1 : .6, up: .2 }, lid: cry ? 0 : .2, closed: cry, nerv: cry ? .5 : 0 }));
  push(); translate(-120, -400); scale(pk(T, A(sid, 'sambel'))); shape(ell(0, 0, 90, 30, 24), { fill: '#fbfbfb', lw: 6 }); shape(ell(0, -8, 80, 20, 24), { fill: '#c1121f', lw: 5, shade: () => { for (let i = 0; i < 6; i++) fillOnly(ell(-50 + i * 20, -10, 7, 4, 6), '#780000', { boil: .3 }); } }); pop();
  label('SAMBEL', 480, 200, 90, '#c1121f', pk(T, A(sid, 'sambel')), { outline: 12 });
}

// ---- s07 day 15: the heat travels (FAKTA) ----
function gutTube(T, lit, fireU) {
  reset();
  const P = [[960, 130], [960, 300], [760, 360], [700, 470], [900, 520], [1200, 520], [1260, 620], [1060, 680], [760, 700], [700, 800], [900, 860], [960, 960]];
  const sp = spline(P, false, 10);
  stroke(sp, 90); stroke(sp, 74, { line: '#f4a3a8' }); stroke(sp, 20, { line: '#e5606a' });
  const n = 9; for (let i = 0; i < n; i++) { const p = sp[Math.floor(i / (n - 1) * (sp.length - 1))]; sensor(p[0] + 80, p[1] + 30, .55, lit > i / n ? .9 : 0, 0, T, i); }
  if (fireU >= 0 && fireU <= 1) { const p = sp[Math.floor(fireU * (sp.length - 1))]; fire(p[0], p[1] + 30, .45, T, 3); }
}
function h15(T) {
  const sid = 's07', masuk = A(sid, 'Masuk'), soal = A(sid, 'Soalnye'), makanye = A(sid, 'Makanye'), lu0 = A(sid, 'Lu'), bang = A(sid, 'Bang');
  if (T < masuk - .08) {
    bg(['#f97316', '#fb8a3c', '#fca363']); sunburst(T, 960, 540);
    reset(); calendar(500, 560, 1.2, 15, T);
    reset(); push(); translate(lerp(900, 1300, seg(T, A(sid, 'pindah'), A(sid, 'lokasi.') + .4)), 560 + Math.sin(T * 10) * 20); fire(0, 80, 1.3, T, 2); eye(-20, 0, 18, 22, { pupil: 4, lw: 5, skin: '#fb5607' }); eye(20, 0, 18, 22, { pupil: 4, lw: 5, skin: '#fb5607' }); pop();
    label('PINDAH LOKASI', 1250, 230, 80, '#fff', pk(T, A(sid, 'pindah')), { outline: 12 });
    TAHU(T, 1700, 840, 320, 'smug');
    return;
  }
  if (T < soal - .08) {
    bg(['#264653', '#2a9d8f', '#3aa99b']); reset(); shape(rect(955, 0, 10, H), { fill: INK, lw: 0 });
    label('MASUK', 480, 200, 110, '#fff', pk(T, masuk), { outline: 12 });
    reset(); push(); translate(480, 700); scale(pk(T, masuk)); fire(0, 0, 1, T, 1); pop();
    label('KELUAR', 1440, 200, 110, '#fff', pk(T, A(sid, 'keluar')), { outline: 12 });
    reset(); push(); translate(1440, 900); scale(.55 * pk(T, A(sid, 'keluar'))); wcDoor(0, 0, 1, T, { fireK: T > A(sid, 'panas.') ? 1.3 : .4 }); pop();
    label('LEBIH PANAS', 1440, 330, 70, '#ffd166', pk(T, A(sid, 'lebih')), { outline: 12, rot: .05 });
    return;
  }
  if (T < makanye - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    const u = seg(T, A(sid, 'sepanjang'), A(sid, 'ujungnye.') + .4);
    gutTube(T, u, u > 0 ? u : -1);
    label('TRPV1 DI SEPANJANG', 300, 200, 56, '#ffd166', pk(T, A(sid, 'sensor')), { outline: 10, align: 'center' });
    label('SALURAN CERNA', 300, 270, 56, '#ffd166', pk(T, A(sid, 'saluran')), { outline: 10 });
    label('SAMPE UJUNG', 1560, 900, 64, '#ff5d5d', pk(T, A(sid, 'ujungnye.')), { outline: 10 });
    TAHU(T, 1640, 360, 380, 'curious');
    return;
  }
  if (T < lu0 - .08) {
    bg(['#ffd166', '#ffe29a', '#fff1c1']); sunburst(T, 960, 540, 'rgba(255,120,40,.18)');
    label('KERASA...', 760, 250, 90, '#264653', pk(T, makanye));
    label('2x', 760, 540, 380, '#fb5607', pk(T, A(sid, 'dua'), .35, 3), { outline: 24, rot: -.08 });
    reset(); push(); translate(1300, 760); scale(pk(T, A(sid, 'dua') + .1)); fire(0, 0, 1.2, T, 4); pop();
    reset(); push(); translate(1550, 760); scale(pk(T, A(sid, 'kali.'))); fire(0, 0, 1.2, T, 9); pop();
    return;
  }
  if (T < bang - .08) {        // walking bow-legged
    const x = lerp(-700, 500, seg(T, lu0, bang));
    cam(x, -340, 1.4); street(T);
    lu(walk(T, LU(T, { x, mouth: { o: .2, sm: -.7, w: .7 }, brow: { inner: 1, up: .2 }, eyeS: 1.1, sweat: T * 2, nerv: .3 }), true, 46, 9));
    label('NGANGKANG', 960, 180, 110, '#fff', pk(T, A(sid, 'ngangkang.')), { outline: 14, rot: -.05 });
    return;
  }
  // Jali writes it down
  if (T < A(sid, 'hari', 1) - .05) { cam(120, -520, 2.0); street(T); warung(900, 0, { flip: 1, t: T }); jali(JALI(T, { x: 200, lid: .45, brow: { inner: -.3 }, look: [.4, .6], armF: { h: [-60, 40], bend: 30 }, armB: { h: [60, 60], bend: -30 }, sm: .6 })); reset(); push(); translate(1250, 720); rotate(.1); notebook(0, 0, .7, T, 0); pop(); return; }
  bg(['#f4a261', '#f6b27a', '#f8c292']);
  reset(); push(); translate(960, 540); rotate(-.05); notebook(0, 0, 2.2, T, seg(T, A(sid, 'hari', 1), A(sid, 'idup.') + .3)); pop();
  reset(); push(); translate(lerp(900, 1100, (T * 2) % 1), 700); rotate(-.6); shape(rr(-10, -140, 20, 160, 6), { fill: '#ffb703', lw: 5 }); pop();
  TAHU(T, 1700, 860, 300, 'laughing_hard');
}

// ---- s08 day 30: no fiber, sugar spikes (FAKTA) ----
function gutWorld(T) { bg(['#ffb4a2', '#ffc2b4', '#ffd0c6']); reset(); for (let i = 0; i < 8; i++) stroke(spline([[-100, 120 + i * 130], [500, 80 + i * 130 + Math.sin(T + i) * 20], [1100, 140 + i * 130], [2100, 100 + i * 130]], false), 14, { line: 'rgba(229,96,106,.35)' }); }
function h30(T) {
  const sid = 's08', isi = A(sid, 'Isi'), kenyang = A(sid, 'Kenyang'), padahal = A(sid, 'Padahal'), terus = A(sid, 'Terus'), dua = A(sid, 'Dua'), lu0 = A(sid, 'Lu', 2);
  if (T < isi - .08) { bg(['#a3e635', '#b5ed5e', '#c7f386']); reset(); calendar(960, 560, 1.4, 30, T); TAHU(T, 1600, 820, 320, 'normal_confident'); return; }
  if (T < kenyang - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    const k = pk(T, isi, .4); reset(); push(); translate(720, 560); scale(k);
    shape(ell(0, 0, 380, 380, 48), { fill: '#f4f4f4', lw: 8 });
    const parts = [[.72, '#f7e3a1', 'TEPUNG'], [.2, '#d8321f', 'kuah'], [.08, '#7fc25a', 'sayur']]; let a0 = -Math.PI / 2;
    for (const [p, col] of parts) { const a1 = a0 + p * TAU, pts = [[0, 0]]; for (let i = 0; i <= 24; i++) pts.push([Math.cos(lerp(a0, a1, i / 24)) * 330, Math.sin(lerp(a0, a1, i / 24)) * 330]); shape(pts, { fill: col, lw: 6 }); a0 = a1; }
    text('TEPUNG', 60, 60, { font: '400 90px "Titan One"', fill: '#8a5a1a' });
    pop();
    pill('KERUPUK', 1400, 380, 64, '#f7e3a1', INK, pk(T, A(sid, 'kerupuk,')), -.04);
    pill('MAKARONI', 1400, 540, 64, '#ffd166', INK, pk(T, A(sid, 'makaroni.')), .04);
    TAHU(T, 1640, 840, 320, 'thinking');
    return;
  }
  if (T < padahal - .08) {
    const [hx, hy] = luHead(0); cam(hx + 60, hy + 160, 1.9); room(T);
    lu(LU(T, { x: 0, lid: .45, mouth: { o: 0, sm: 1 }, armF: { h: [40, 40], bend: 20 }, armB: { h: [-40, 40], bend: -20 }, sq: 1 - .04 * Math.sin(T * 3) }));
    reset(); push(); translate(1420, 560); scale(pk(T, A(sid, 'serat'))); shape(rr(-200, -60, 400, 120, 30), { fill: '#fff', lw: 7 }); shape(rr(-190, -50, 20 + 4 * Math.sin(T * 20), 100, 24), { fill: '#ff5d5d', lw: 0, stroke: false }); text('SERAT: 0', 0, -110, { font: '400 70px "Titan One"', fill: '#fff', outlineW: 12 }); pop();
    label('KENYANG ✓', 400, 200, 80, '#52b788', pk(T, kenyang), { outline: 12 });
    return;
  }
  if (T < terus - .08) {
    gutWorld(T);
    const down = seg(T, A(sid, 'jumlahnye'), A(sid, 'turun.') + .6);
    for (let i = 0; i < 10; i++) {
      const gone = hash(i * 5.3) < down; if (gone && hash(i * 2.1) < down * 1.2) continue;
      reset(); germ(300 + (i % 5) * 300, 380 + Math.floor(i / 5) * 280, 70, 'good', T < A(sid, 'Kalau') ? .2 : -.8, T, i);
      if (T > A(sid, 'makanannye') && T < A(sid, 'Kalau') + 1) { reset(); push(); translate(300 + (i % 5) * 300 + 60, 460 + Math.floor(i / 5) * 280); shape(ell(0, 0, 44, 14, 16), { fill: '#fff', lw: 5 }); pop(); }
    }
    label('BAKTERI BAIK', 960, 150, 90, '#2d6a4f', pk(T, A(sid, 'bakteri')), { outline: 0 });
    label('MAKANANNYE: SERAT', 960, 960, 70, '#fff', pk(T, A(sid, 'makanannye')), { outline: 12 });
    if (T > A(sid, 'turun.')) arrowS(1700, 300, 1700, 800, '#ff5d5d', ss(seg(T, A(sid, 'turun.'), A(sid, 'turun.') + .4)));
    return;
  }
  if (T < dua - .08) {        // blood sugar rollercoaster
    bg(['#14213d', '#1d3557', '#24406b']); reset(); board(120, 110, 1680, 820, '#0b2545');
    stroke([[240, 820], [1700, 820]], 8, { line: '#fff' }); stroke([[240, 820], [240, 200]], 8, { line: '#fff' });
    text('GULA DARAH', 380, 180, { font: '800 50px "Baloo 2"', fill: '#fff' });
    const curve = x => 760 - 520 * Math.exp(-(((x - 700) / 160) ** 2)) + 120 * Math.exp(-(((x - 1150) / 140) ** 2));
    const u = seg(T, A(sid, 'Naik'), dua - .1), xe = lerp(260, 1680, u), pts = [];
    for (let x = 260; x <= xe; x += 12) pts.push([x, curve(x)]);
    if (pts.length > 1) { stroke(pts, 20); stroke(pts, 10, { line: '#ff5d5d' }); const p = pts[pts.length - 1]; reset(); push(); translate(p[0], p[1] - 50); lu(LU(T, { x: 0, y: 0, s: .22, mouth: { o: .6, sm: u < .35 ? 1 : -1 }, eyeS: 1.3, lid: 0 })); pop(); }
    label('TEPUNG PUTIH → GULA', 960, 540, 70, '#ffd166', T < A(sid, 'Naik') ? pk(T, A(sid, 'tepung', 1)) : 0, { outline: 12 });
    label('NAIK CEPET', 700, 250, 60, '#ffd166', pk(T, A(sid, 'Naik')), { outline: 10 });
    label('TURUN CEPET', 1200, 900, 60, '#ffd166', pk(T, A(sid, 'turun', 1)), { outline: 10 });
    TAHU(T, 1660, 330, 280, 'shocked');
    return;
  }
  if (T < lu0 - .08) {
    const [hx, hy] = luHead(0); cam(hx, hy + 60, 2.3); room(T);
    const ng = T > A(sid, 'ngantuk');
    lu(LU(T, { x: 0, lid: ng ? .7 : .2, bags: 1, mouth: ng ? { o: .8, sm: 0, w: .8 } : { o: .1, sm: -.6 }, brow: { inner: .7 }, headTilt: ng ? .12 : 0 }));
    pill('+2 JAM', 420, 200, 70, '#fff', INK, pk(T, dua));
    label('LAPER', 1450, 260, 90, '#ff5d5d', pk(T, A(sid, 'laper')), { outline: 12 });
    label('NGANTUK', 1450, 860, 90, '#9b5de5', pk(T, A(sid, 'ngantuk')), { outline: 12 });
    return;
  }
  // asleep on the bowl, then the kerupuk print
  const up = T > A(sid, 'Muka');
  cam(0, -300, 2.0); room(T); shape(rr(-300, -200, 600, 40, 10), { fill: '#a8683a', lw: 7 }); bowl(30, -210, 1.4, T);
  if (!up) { push(); translate(0, 0); lu(LU(T, { x: -40, closed: true, headTilt: 1.0, lean: .3, y: 40, mouth: { o: .15, sm: 0 } })); pop(); text('Z z z', 260, -430 - ((T * 30) % 30), { font: '800 60px "Baloo 2"', fill: '#fff', outlineW: 8 }); }
  else lu(LU(T, { x: -80, print: 1, lid: .5, mouth: { o: 0, sm: -.2 }, eyeS: 1, look: [.5, 0] }));
  if (up) label('CETAK KERUPUK', 1320, 200, 80, '#f7e3a1', pk(T, A(sid, 'nyetak')), { outline: 12, rot: .05 });
}

// ---- s09 day 50: water's off ----
function h50(T) {
  const sid = 's09', air = A(sid, 'Air'), galonT = A(sid, 'Galon'), kbl = A(sid, 'Lu'), di = A(sid, 'Di'), kon = A(sid, 'Kontraknye'), mikir = A(sid, 'Lu', 1), ambil = A(sid, 'Lu', 2);
  if (T < air - .08) { bg(['#0b132b', '#1c2541', '#3a506b']); reset(); calendar(960, 560, 1.4, 50, T); label('HARI KE-50', 960, 150, 90, '#38bdf8', pk(T, .0 + S0(sid)), { outline: 12 }); return; }
  if (T < galonT - .08) {
    bg(['#38bdf8', '#7dd3fc', '#bae6fd']); reset(); push(); translate(760, 360); scale(2.2); keran(0, 0, 1, 0, T); pop();
    const v = ((T - air) * 1.2) % 1; reset(); shape(ell(955, 480 + v * 80, 14, 20 * (1 - v * .3), 10), { fill: '#48cae4', lw: 5 });
    label('PAM MATI', 960, 820, 130, '#fff', pk(T, A(sid, 'mati.')), { outline: 16, rot: -.04 });
    return;
  }
  if (T < kbl - .08) { bg(['#38bdf8', '#7dd3fc', '#bae6fd']); cam(0, -200, 2); room(T, { window: false }); push(); translate(0, 0); rotate(seg(T, galonT + .3, galonT + .7) * 1.5); galon(0, 0, 1.2, 1); pop(); label('GALON ABIS', 960, 180, 110, '#fff', pk(T, A(sid, 'abis.')), { outline: 14 }); return; }
  if (T < di - .08) { const [hx, hy] = luHead(0); cam(hx, hy + 120, 2.0, 5, T); room(T); lu(LU(T, { x: 0, nerv: 1.3, sweat: T * 3, eyeS: 1.3, pupil: 3, lid: 0, brow: { inner: 1, up: .6 }, mouth: { o: .2, sm: -.9, w: .6 }, legL: [14, 0], legR: [-14, 0], armF: { h: [-20, 100], bend: 30 }, armB: { h: [20, 100], bend: -30 } })); label('KEBELET!', 1450, 220, 110, '#ff5d5d', pk(T, A(sid, 'kebelet.')), { outline: 14, rot: .06 }); return; }
  if (T < kon - .08) {
    const z = lerp(1.2, 1.7, ss(seg(T, di, kon))); cam(200, -250, z); wcRoom(T); ember(0, 0, 1.2, T); keran(560, -520, 1.2, 0, T);
    reset(); fillOnly(rect(0, 0, W, H), 'rgba(10,10,30,.35)'); cam(200, -250, z); push(); translate(0, -150); fillOnly(ell(0, 0, 240 * (1 + Math.sin(T * 3) * .03), 260, 30), 'rgba(255,220,150,.25)', { boil: .3 }); pop();
    label('SATU EMBER', 960, 160, 90, '#fff', pk(T, A(sid, 'satu')), { outline: 12 });
    label('KUAH SEBLAK SISA JUALAN', 960, 900, 70, '#ff5d5d', pk(T, A(sid, 'kuah')), { outline: 12 });
    return;
  }
  if (T < mikir - .08) { bg(['#f3ead3', '#efe3c6', '#eadcb9']); reset(); push(); translate(960, 540); rotate(-.03); shape(rr(-420, -300, 840, 600, 18), { fill: '#fffaf0', lw: 8 }); text('KONTRAK', 0, -210, { font: '400 74px "Titan One"', fill: '#c0392b' }); text('CUMA', 0, -40, { font: '400 120px "Titan One"', fill: INK }); push(); translate(0, 120); scale(pk(T, A(sid, 'seblak.'), .3)); fillOnly(rect(-300, -60, 600, 110), '#ffd166', { boil: .4 }); text('SEBLAK', 0, 0, { font: '400 130px "Titan One"', fill: '#d8321f' }); pop(); pop(); return; }
  if (T < ambil - .08) {
    const [hx, hy] = luHead(0); cam(hx + 80, hy + 20, 2.2); wcRoom(T);
    const ok = T > A(sid, 'yaudah,');
    lu(LU(T, { x: 0, lid: ok ? .55 : .2, brow: { inner: ok ? .9 : .3, up: ok ? 0 : .5 }, mouth: { o: 0, sm: ok ? -.3 : .1, skew: ok ? .5 : 0 }, look: ok ? [0, .4] : [.6, -.6], headTilt: ok ? .06 : -.08, nerv: .5 }));
    thought(1400, 300, 500, 300, () => { bowl(0, 20, 1.6, T); }, pk(T, mikir + .2));
    label('SERBA SEBLAK', 1400, 520, 60, '#d8321f', pk(T, A(sid, 'serba')), { outline: 10 });
    return;
  }
  const z = lerp(1.8, 2.4, ss(seg(T, ambil, S1(sid)))); cam(0, -300, z); wcRoom(T); ember(0, 0, 1.2, T);
  const lift = ss(seg(T, A(sid, 'gayung.') - .2, A(sid, 'gayung.') + .5));
  gayung(40, lerp(-180, -420, lift), 1.0, lerp(-.4, .3, lift));
  reset(); fillOnly(rect(0, 0, W, 90), INK); fillOnly(rect(0, H - 90, W, 90), INK);
}

// ---- s10 first splash (door only, polite) + FAKTA ----
function skinPatch(T, x, y, w, h, n, hitU, oilU = 0, seed = 0) {
  reset(); shape(rr(x, y, w, h, 40), { fill: '#f2c9a0', lw: 7, shade: () => fillOnly(rect(x + w - 80, y, 80, h), '#d9a57c', { boil: .3 }) });
  if (oilU > 0) fillOnly(ell(x + w / 2, y + h / 2, w * .5 * oilU, h * .45 * oilU, 30), 'rgba(255,150,30,.45)', { boil: .5 });
  for (let i = 0; i < n; i++) { const sx = x + 60 + hash(i * 3.1 + seed) * (w - 120), sy = y + 110 + hash(i * 7.7 + seed) * (h - 150); const d = Math.hypot(sx - x - w / 2, sy - y - h / 2) / (w * .5); sensor(sx, sy, .45, hitU > d ? .9 : 0, 0, T, i + seed); }
}
function cebok1(T) {
  const sid = 's10', lima = A(sid, 'Lima'), keb = A(sid, 'kebakaran!'), sen = A(sid, 'Sensor'), lu1 = A(sid, 'Lu'), soal = A(sid, 'Soalnye'), kuah = A(sid, 'Kuah');
  if (T < sen - .08) {
    const burst = T > keb;
    bg(burst ? ['#e63946', '#f1505c', '#ff6b6b'] : ['#264653', '#2a9d8f', '#3aa99b']);
    cam(0, -330, burst ? 1.25 : lerp(1.0, 1.12, seg(T, S0(sid), keb)), burst ? shakeAt(T, keb, 1.0, 20) + 4 : 0, T);
    wcDoor(0, 0, 1, T, { steam: burst ? 0 : .6, fireK: burst ? 1.3 : 0, glow: burst ? .5 : 0 });
    if (!burst) {
      label('~ ANGET ~', 960, 180, 90, '#ffd166', pk(T, A(sid, 'anget,')), { outline: 12 });
      label('wangi kencur', 960, 290, 60, '#fff', pk(T, A(sid, 'wangi')), { outline: 10, font: 'Baloo 2', weight: 800 });
      if (T > lima) { const n = 5 - Math.floor((T - lima) / ((keb - lima) / 5)); label(String(clamp(n, 1, 5)), 1600, 300, 220, '#fff', 1, { outline: 20 }); pill('DETIK', 1600, 450, 50, '#ffd166', INK, 1); }
      TAHU(T, 1660, 840, 320, 'suspicious');
    } else label('KEBAKARAN!', 960, 190, 160, '#ffd166', pk(T, keb, .3, 3), { outline: 18, rot: -.05 });
    return;
  }
  if (T < lu1 - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    skinPatch(T, 140, 260, 760, 560, 5, T > A(sid, 'kulit') ? 2 : 0, 0, 1);
    skinPatch(T, 1020, 260, 760, 560, 26, T > A(sid, 'rapet') ? 2 : 0, 0, 7);
    label('KULIT', 520, 180, 70, '#fff', pk(T, A(sid, 'kulit')), { outline: 10 });
    label('SELAPUT LENDIR', 1400, 180, 70, '#ffd166', pk(T, A(sid, 'selaput')), { outline: 10 });
    label('SENSORNYE RAPET!', 1400, 900, 76, '#ff5d5d', pk(T, A(sid, 'rapet')), { outline: 12, rot: -.03 });
    return;
  }
  if (T < soal - .08) {
    bg(['#e63946', '#f1505c', '#ff6b6b']); cam(0, -330, 1.3, 8, T);
    wcDoor(0, 0, 1, T, { fireK: 1.6 + .3 * Math.sin(T * 9), glow: .6 });
    const u = ((T - lu1) * 1.8) % 1; if (T > A(sid, 'nyiram')) { push(); translate(-60 + u * 120, -700 - Math.sin(u * Math.PI) * 180); for (let k = 0; k < 6; k++) shape(ell(k * 24 - 60, hash(k) * 30, 16, 12, 10), { fill: '#d8321f', lw: 4 }); pop(); }
    label('NYIRAM LAGI', 960, 170, 110, '#fff', pk(T, A(sid, 'nyiram')), { outline: 14 });
    label('MAKIN PANAS!', 960, 930, 120, '#ffd166', pk(T, A(sid, 'panas!')), { outline: 16, rot: .04 });
    return;
  }
  if (T < kuah - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    for (const [bx, lab, oil] of [[560, 'AIR', 0], [1360, 'LEMAK / MINYAK', 1]]) {
      reset(); shape([[bx - 200, 300], [bx + 200, 300], [bx + 180, 860], [bx - 180, 860]], { fill: 'rgba(200,230,255,.25)', lw: 8 });
      fillOnly([[bx - 190, 460], [bx + 190, 460], [bx + 178, 850], [bx - 178, 850]], oil ? 'rgba(255,183,3,.7)' : 'rgba(72,202,228,.7)', { boil: .4 });
      const mix = oil ? ss(seg(T, A(sid, 'larut'), A(sid, 'lemak,') + .8)) : 0;
      for (let i = 0; i < 12; i++) { const cx = bx - 120 + hash(i * 3 + oil) * 240, cy = oil ? lerp(480, 500 + hash(i * 9) * 330, mix) : 470 + (i % 3) * 8; reset(); dot(oil ? cx : bx - 60 + (i % 4) * 14, cy, oil ? 11 : 13, '#d8321f'); }
      label(lab, bx, 230, 64, oil ? '#ffd166' : '#8ecae6', pk(T, oil ? A(sid, 'lemak,') : A(sid, 'air.')), { outline: 10 });
      if (oil) check(bx, 950, 50, pk(T, A(sid, 'lemak,') + .3)); else cross(bx, 950, 60, pk(T, A(sid, 'air.')));
    }
    label('CAPSAICIN LARUT DI...', 960, 110, 64, '#fff', pk(T, A(sid, 'capsaicin')), { outline: 10 });
    return;
  }
  bg(['#14213d', '#1d3557', '#24406b']);
  const sp = seg(T, A(sid, 'nyebar.') - .8, A(sid, 'pedesnye.') + .5);
  skinPatch(T, 360, 240, 1200, 640, 30, sp * 1.6, sp * 1.1, 3);
  label('BERMINYAK → NEMPEL & NYEBAR', 960, 150, 70, '#ffd166', pk(T, A(sid, 'berminyak,')), { outline: 12 });
  TAHU(T, 1720, 880, 300, 'scared');
}
// ---- s11 Jali bursts in ----
function jaliWoy(T) {
  const sid = 's11', woy = A(sid, 'Woy!');
  cam(0, -440, 1.5, shakeAt(T, woy, .35, 14), T); wcRoom(T);
  wcDoor(-420, 0, 1, T, { steam: .6 });
  const run = ss(seg(T, S0(sid), woy + .15));
  jali(JALI(T, { x: lerp(1000, 280, run), eyeS: 1.4, lid: 0, pupil: 3, brow: { inner: -.8, up: .2 }, armF: { h: [60, -330], bend: 0, fist: true }, armB: { h: [-60, 100], bend: -20 }, sm: -.6, gain: 1.5, lean: -.08, sq: 1 + .06 * Math.sin(T * 20) * (run < 1) }));
  label('WOY!', 1500, 200, 180, '#ff5d5d', pk(T, woy, .3, 3), { outline: 18, rot: .08 });
  if (T > A(sid, 'maling?!')) label('MALING?!', 1450, 900, 110, '#fff', pk(T, A(sid, 'maling?!')), { outline: 14 });
}
// ---- s12 days 51-53: stinging and itching (FAKTA) ----
function cebok2(T) {
  const sid = 's12', kuahT = A(sid, 'Kuahnye'), h53 = A(sid, 'Hari', 1), sisa = A(sid, 'Sisa'), kalau = A(sid, 'Kalau'), dan = A(sid, 'Dan', 3);
  if (T < kuahT - .08) {
    const x = lerp(-300, 300, seg(T, S0(sid), kuahT)); cam(x, -360, 1.5); street(T);
    reset(); push(); translate(300, 300); calendar(0, 0, .8, 51, T); pop(); cam(x, -360, 1.5);
    lu(walk(T, LU(T, { x, mouth: { o: .15, sm: -.9, w: .7 }, brow: { inner: 1 }, lid: .3, nerv: .5 }), true, 10, 6));
    label('PERIH', 1400, 220, 130, '#ff5d5d', pk(T, A(sid, 'perih.')), { outline: 16, rot: -.05 });
    return;
  }
  if (T < h53 - .08) {
    bg(['#14213d', '#1d3557', '#24406b']); reset(); shape(rr(200, 300, 1000, 520, 40), { fill: '#f2c9a0', lw: 8 });
    stroke([[420, 560], [520, 520], [620, 580], [720, 530], [820, 590], [920, 540]], 14, { line: '#e5606a' });
    const f = seg(T, A(sid, 'garam'), A(sid, 'lecet') + .6);
    for (let i = 0; i < 14; i++) { const v = clamp(f * 1.4 - i * .05, 0, 1); reset(); push(); translate(400 + hash(i) * 560, lerp(120, 540 + hash(i + 5) * 30, v)); rotate(hash(i * 3) * 2); shape(rect(-12, -12, 24, 24), { fill: '#fff', lw: 4 }); pop(); }
    if (f > .8) for (let k = 0; k < 6; k++) { reset(); const a = k * 1.05 + T * 2; stroke([[670 + Math.cos(a) * 160, 560 + Math.sin(a) * 100], [670 + Math.cos(a) * 220, 560 + Math.sin(a) * 140]], 8, { line: '#ffd166' }); }
    label('GARAM + LECET', 700, 200, 80, '#fff', pk(T, A(sid, 'garam')), { outline: 12 });
    reset(); push(); translate(1520, 560); scale(pk(T, A(sid, 'laut.'), .35) * .9); shape(ell(0, 0, 230, 230, 40), { fill: '#48cae4', lw: 8, shade: () => { for (let k = 0; k < 3; k++) fillOnly(spline([[-240, -40 + k * 80], [-120, -80 + k * 80], [0, -40 + k * 80], [120, -80 + k * 80], [240, -40 + k * 80], [240, -10 + k * 80], [-240, -10 + k * 80]]), '#90e0ef', { boil: .4 }); } }); text('= AIR LAUT', 0, 300, { font: '400 64px "Titan One"', fill: '#fff', outlineW: 10 }); pop();
    return;
  }
  if (T < sisa - .08) {
    const [hx, hy] = luHead(0); cam(hx, hy + 160, 1.7, 4, T); street(T);
    reset(); push(); translate(300, 300); calendar(0, 0, .8, 53, T); pop(); cam(hx, hy + 160, 1.7, 4, T);
    const sc = Math.sin(T * 30);
    lu(LU(T, { x: 0, nerv: 1.2, mouth: { o: .5, sm: -.3, w: 1.2 }, eyeS: 1.2, lid: 0, brow: { inner: .8, up: .4 }, armF: { h: [40 + sc * 20, 60], bend: 40 }, armB: { h: [-40 - sc * 20, 60], bend: -40 } }));
    label('GATEEEL!', 1450, 240, 130, '#9b5de5', pk(T, A(sid, 'gateeel.')), { outline: 16, rot: .06 });
    return;
  }
  if (T < kalau - .08) {
    bg(['#14213d', '#1d3557', '#24406b']); reset(); shape(rr(160, 240, 1600, 660, 50), { fill: '#f2c9a0', lw: 8 });
    for (let k = 0; k < 5; k++) { reset(); const v = (T * .5 + k / 5) % 1; stroke(spline([[300 + k * 320, 880 - v * 200], [320 + k * 320, 840 - v * 200], [290 + k * 320, 800 - v * 200]], false), 8, { line: `rgba(255,255,255,${.6 * (1 - v)})` }); }
    const items = [['MINYAK', A(sid, 'minyak,'), '#ffb703'], ['TEPUNG', A(sid, 'tepung,'), '#fff'], ['PENYEDAP', A(sid, 'penyedap'), '#e9ecef']];
    items.forEach(([s, t0, col], i) => { for (let j = 0; j < 5; j++) { const k = pk(T, t0 + j * .05); if (k > 0) { reset(); push(); translate(320 + i * 160 + hash(j + i * 9) * 240, 360 + hash(j * 3 + i) * 200); scale(k); shape(ell(0, 0, 22, 16, 12), { fill: col, lw: 4 }); pop(); } } pill(s, 360 + i * 240, 200, 44, col, INK, pk(T, t0)); });
    label('ANGET + LEMBAB', 1400, 200, 56, '#ff8fab', pk(T, A(sid, 'anget')), { outline: 10 });
    const gk = seg(T, A(sid, 'bakteri'), A(sid, 'jamur.') + 1);
    for (let i = 0; i < 7; i++) if (gk > i / 8) { reset(); germ(900 + (i % 4) * 220, 520 + Math.floor(i / 4) * 200, 50 + gk * 20, i % 2 ? 'bad' : 'bac', 1, T, i); }
    pill('BAKTERI & JAMUR', 1250, 940, 52, '#9b5de5', '#fff', pk(T, A(sid, 'bakteri')));
    return;
  }
  if (T < dan - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    label('DERMATITIS IRITAN', 960, 180, 100, '#ffd166', pk(T, A(sid, 'dermatitis')), { outline: 14 });
    const L = [['MERAH', 'merah,', '#ff5d5d', 0], ['PERIH', 'perih,', '#fb5607', 1], ['GATEL', 'gatel,', '#9b5de5', 0], ['LECET', 'lecet.', '#e5606a', 1]];
    L.forEach(([s, w, col, oc], i) => { const k = pk(T, A(sid, w, oc)); if (k > 0) { reset(); push(); translate(330 + i * 420, 560); scale(k); shape(ell(0, 0, 150, 150, 30), { fill: col, lw: 8 }); text(s, 0, 240, { font: '400 64px "Titan One"', fill: '#fff', outlineW: 10 }); pop(); } });
    pill('KALAU KENA TERUS-TERUSAN', 960, 900, 48, '#fff', INK, pk(T, kalau));
    return;
  }
  const x = lerp(-600, 500, seg(T, dan, S1(sid)));
  cam(x - 200, -300, 1.2); street(T);
  for (let i = 0; i < 3; i++) if (T > A(sid, 'kucing') + i * .3) cat(x - 300 - i * 190, 0, T * 14 + i, 1, .9);
  lu(walk(T, LU(T, { x, nerv: .6, look: [-.8, 0], eyeS: 1.2, brow: { inner: .8, up: .3 }, mouth: { o: .1, sm: -.6 }, headTilt: -.05 }), true, 10, 10));
  label('3 EKOR', 1500, 200, 120, '#ffd166', pk(T, A(sid, 'Tiga')), { outline: 14, rot: .05 });
}

// ---- s13 day 70: salt and dulled sensors (FAKTA) ----
function h70(T) {
  const sid = 's13', kuah = A(sid, 'Kuah'), kem = A(sid, 'Kemenkes'), tiga = A(sid, 'Tiga'), badan = A(sid, 'Badan'), terus = A(sid, 'Terus'), level = A(sid, 'Level'), ini = A(sid, 'Ini'), tapi = A(sid, 'Tapi'), lu0 = A(sid, 'Lu', 1);
  if (T < kuah - .08) { bg(['#ef4444', '#f26464', '#f58585']); reset(); calendar(960, 560, 1.4, 70, T); return; }
  if (T < kem - .08) {
    bg(['#f3ead3', '#efe3c6', '#eadcb9']); reset(); push(); translate(960, 760); bowl(0, 0, 3, T); pop();
    reset(); push(); translate(1000, 300); rotate(2.5 + Math.sin(T * 12) * .2); shape(rr(-60, -120, 120, 220, 30), { fill: '#fff', lw: 7 }); shape(rr(-60, -150, 120, 60, 20), { fill: '#adb5bd', lw: 6 }); pop();
    for (let i = 0; i < 20; i++) { const v = (T * 2 + hash(i)) % 1; reset(); fillOnly(rect(960 + hash(i * 4) * 160, 400 + v * 280, 10, 10), '#fff'); }
    label('TINGGI GARAM', 960, 160, 110, '#264653', pk(T, A(sid, 'garam.')), { outline: 0 });
    return;
  }
  if (T < tiga - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    reset(); push(); translate(700, 560); scale(pk(T, kem)); spoon(-250, 0, 0, 3.4); for (let i = 0; i < 9; i++) fillOnly(rect(60 + (i % 3) * 20, -30 + Math.floor(i / 3) * 14, 14, 12), '#fff'); pop();
    label('±1 SENDOK TEH', 800, 330, 90, '#fff', pk(T, A(sid, 'satu')), { outline: 12 });
    label('≈ 5 GRAM / HARI', 800, 780, 70, '#ffd166', pk(T, A(sid, 'sehari.')), { outline: 10 });
    pill('ANJURAN KEMENKES', 800, 190, 48, '#52b788', '#fff', pk(T, kem));
    TAHU(T, 1620, 760, 420, 'normal_confident');
    return;
  }
  if (T < badan - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    reset(); stroke([[180, 480], [1740, 480]], 10, { line: '#ff5d5d' }); text('BATAS', 1640, 440, { font: '800 44px "Baloo 2"', fill: '#ff5d5d' });
    for (let i = 0; i < 3; i++) { const k = pk(T, tiga + i * .25); if (k > 0) { reset(); push(); translate(480 + i * 480, 900); scale(k); bowl(0, 0, 1.6, T); pop(); reset(); const hgt = 160 * k; shape(rr(440 + i * 480, 800 - hgt * (i + 1) * .9, 80, hgt * (i + 1) * .9, 10), { fill: '#fff', lw: 6 }); } }
    label('LEWAT JAUH!', 960, 200, 110, '#ffd166', pk(T, A(sid, 'lewat')), { outline: 14, rot: -.04 });
    return;
  }
  if (T < terus - .08) {
    const [hx, hy] = luHead(0); cam(hx, hy + 60, 2.4); room(T);
    lu(LU(T, { x: 0, puff: ss(seg(T, A(sid, 'sembab,') - .2, A(sid, 'sembab,') + .3)), lid: .45, mouth: { o: 0, sm: -.3, w: .7 }, brow: { inner: .6 }, armF: { h: [60, -40], bend: 10 } }));
    label('MUKA SEMBAB', 420, 220, 80, '#fff', pk(T, A(sid, 'muka')), { outline: 12, rot: -.05 });
    label('JARI BENGKAK', 1500, 860, 80, '#fff', pk(T, A(sid, 'jari')), { outline: 12, rot: .05 });
    return;
  }
  if (T < ini - .08) {
    const [hx, hy] = luHead(0); cam(hx, hy + 40, 2.5, 0, T); room(T);
    const bored = T > level;
    lu(LU(T, { x: 0, lid: bored ? .55 : .2, brow: bored ? { inner: -.1, up: 0 } : { inner: -.5, up: .3 }, look: bored ? [0, .3] : [.6, 0], ...EAT(T, { rate: .7, hold: bored ? null : 1, sm: bored ? -.1 : .1 }) }));
    if (bored) { reset(); shape(rr(1380, 240, 80, 600, 30), { fill: '#fff', lw: 7 }); fillOnly(rr(1386, 540, 68, 294, 26), '#fb5607'); label('LV 5', 1420, 190, 70, '#fff', 1, { outline: 10 }); label('biasa aje', 1420, 920, 60, '#fff', pk(T, A(sid, 'biasa')), { outline: 10, font: 'Baloo 2', weight: 800 }); }
    else label('...ANEH', 1500, 220, 90, '#fff', pk(T, A(sid, 'aneh.')), { outline: 12 });
    return;
  }
  if (T < tapi - .08) {
    bg(['#14213d', '#1d3557', '#24406b']);
    const tired = seg(T, A(sid, 'sensornye'), A(sid, 'peka.') + .4);
    for (let i = 0; i < 5; i++) { reset(); sensor(360 + i * 300, 700, 1.3, (1 - tired) * (Math.sin(T * 20 + i) > 0 ? .8 : .4), tired, T, i); }
    for (let i = 0; i < 8; i++) { const v = ((T * .8 + i / 8) % 1); reset(); dot(300 + hash(i) * 1300, lerp(160, 560, v), 12, '#d8321f'); }
    label('CAPEK & KURANG PEKA', 960, 200, 90, '#ffd166', pk(T, A(sid, 'capek')), { outline: 12 });
    pill('INI NYATA', 960, 340, 50, '#52b788', '#fff', pk(T, ini));
    return;
  }
  if (T < lu0 - .08) {
    bg(['#ffd166', '#ffe29a', '#fff1c1']); reset(); push(); translate(960, 480); scale(pk(T, tapi, .35)); shape([[0, -300], [300, 220], [-300, 220]], { fill: '#ffb703', lw: 12 }); text('!', 0, 60, { font: '400 300px "Titan One"', fill: INK }); pop();
    label('BUKAN BERARTI AMAN', 960, 880, 100, '#d8321f', pk(T, A(sid, 'bukan')), { outline: 0 });
    return;
  }
  const [hx, hy] = luHead(0); cam(hx, hy + 120, 1.9, 0, T); room(T);
  lu(LU(T, { x: 0, eyeS: 1.15, lid: 0, brow: { inner: -.7, up: .2 }, mouth: { o: .3, sm: .8 }, armF: { h: [60, -260], bend: 0, fist: true } }));
  reset(); shape(rr(1380, 240, 80, 600, 30), { fill: '#fff', lw: 7 }); const lv = ss(seg(T, A(sid, 'sepuluh.'), A(sid, 'sepuluh.') + .4)); fillOnly(rr(1386, lerp(540, 246, lv), 68, lerp(294, 588, lv), 26), '#d8321f');
  label(lv > .5 ? 'LV 10' : 'LV 5', 1420, 190, 70, '#fff', 1, { outline: 10 });
}
function jaliLevel(T) {
  const sid = 's14', aye = A(sid, 'Aye');
  cam(120, -480, 1.9, shakeAt(T, A(sid, 'sepuluh?'), .3, 10), T); street(T); warung(900, 0, { flip: 1, t: T });
  const sh = T < aye;
  jali(JALI(T, { x: 200, eyeS: sh ? 1.5 : 1.1, lid: 0, pupil: sh ? 2.6 : 5, brow: { inner: sh ? .2 : 1, up: sh ? .9 : .4 }, sm: sh ? -.5 : -.8, gain: 1.3, armF: sh ? { h: [40, -320], bend: 0 } : { h: [140, -60], bend: 20 }, armB: sh ? { h: [-40, -320], bend: 0 } : { h: [-140, -60], bend: -20 }, nerv: sh ? .6 : 0 }));
  if (!sh) { push(); translate(-40, -520); scale(pk(T, A(sid, 'cabe'))); shape(ell(0, 0, 70, 24, 20), { fill: '#d4a373', lw: 6 }); chili(-10, -20, .5, .2); chili(20, -24, .45, -.3); pop(); }
  label('LEVEL 10?!', 1450, 220, 130, '#ff5d5d', pk(T, A(sid, 'sepuluh?')), { outline: 16, rot: .05 });
}

// ---- s15 day 85 + the motorbike ----
function h85(T) {
  const sid = 's15', lu0 = A(sid, 'Lu'), bang = A(sid, 'Bang');
  if (T < lu0 - .08) { bg(['#a855f7', '#b673f8', '#c491fa']); reset(); calendar(960, 560, 1.4, 85, T); return; }
  if (T < bang - .08) {
    cam(0, -400, 1.5); room(T);
    shape(rr(-260, -180, 160, 30, 8), { fill: '#e63946', lw: 6 }); for (const px of [-250, -120]) stroke([[px, -150], [px, 0]], 8);
    const jump = T < A(sid, 'badan');
    const yo = jump ? -Math.abs(Math.sin((T - lu0) * 7)) * 60 : 0;
    lu(LU(T, { x: -40, y: yo, eyeS: jump ? 1.3 : 1, lid: jump ? 0 : .6, bags: 1, brow: { inner: 1 }, mouth: jump ? { o: .5, sm: -.8, w: .7 } : { o: 0, sm: -.8 }, headTilt: jump ? 0 : .12, lean: jump ? 0 : .1, armF: { h: [10, 130], bend: 0 }, armB: { h: [-10, 130], bend: 0 } }));
    label('KAGAK BISA DUDUK', 1400, 200, 70, '#fff', pk(T, A(sid, 'duduk,')), { outline: 12 });
    label('LEMES', 1400, 330, 80, '#9b5de5', pk(T, A(sid, 'lemes,')), { outline: 12 });
    label('SARIAWAN', 1400, 460, 70, '#ff8fab', pk(T, A(sid, 'sariawan')), { outline: 12 });
    return;
  }
  const off = (T - bang) * 900; cam(0, -420, 1.35); push(); translate(-off % 1400, 0); street(T); push(); translate(1400, 0); street(T); pop(); pop();
  const bob = Math.sin(T * 24) * 4;
  jali(JALI(T, { x: 60, y: -80 + bob, s: .8, face: 1, lid: .2, brow: { inner: -.2 }, armF: { h: [150, 40], bend: 10, fist: true }, armB: { h: [120, 60], bend: 10 }, sm: .5 }));
  motor(0, bob * .5, T * 30, 1, 1.9, false);
  lu(LU(T, { x: -160, y: -230 + bob, s: .8, face: 1, nerv: .5, eyeS: 1.2, lid: 0, brow: { inner: 1, up: .4 }, mouth: { o: .3, sm: -.6 }, armF: { h: [60, -200], bend: -20 }, armB: { h: [-60, -200], bend: 20 } }));
  for (let k = 0; k < 6; k++) { const v = ((T * 2 + k / 6) % 1); stroke([[400 - v * 1600, -300 - k * 60], [300 - v * 1600, -300 - k * 60]], 6, { alpha: .6 }); }
  label('BERDIRI DI JOK BELAKANG', 960, 180, 70, '#fff', pk(T, A(sid, 'berdiri')), { outline: 12 });
}
// ---- s16 puskesmas ----
function dokterScene(T) {
  const sid = 's16', terus = A(sid, 'Terus'), kok = A(sid, 'Kok', 1), mas = A(sid, 'Mas.', 1);
  const D = (o = {}) => Object.assign({ x: 380, y: 0, face: -1, t: T, mouth: talkMouth(T, mD(T), .1), lid: .15 }, o);
  if (T < terus - .08) {
    cam(0, -420, 1.35); puskesmas(T);
    dokter(D({ armF: { h: [-80, 40], bend: 10, point: true } })); desk(300, 0, 1); tensi(200, -300, 1, seg(T, S0(sid) + .3, A(sid, 'tinggi,') + .3));
    lu(LU(T, { x: -380, lid: .5, bags: 1, brow: { inner: 1 }, mouth: { o: 0, sm: -.6 } }));
    pill('TENSI TINGGI', 480, 160, 50, '#ff5d5d', '#fff', pk(T, A(sid, 'tinggi,')));
    pill('KURANG SERAT', 960, 160, 50, '#52b788', '#fff', pk(T, A(sid, 'serat,')));
    pill('KURANG VITAMIN', 1440, 160, 50, '#ffb703', INK, pk(T, A(sid, 'vitamin.')));
    return;
  }
  if (T < mas - .08) {
    cam(140, -520, 2.0); puskesmas(T); desk(300, 0, 1);
    const sniff = T > kok;
    dokter(D({ lean: -.08, headTilt: -.1, brow: { inner: .3, up: .6 }, lid: .35, look: [.5, .3], sniff: sniff ? 1 : 0 }));
    lu(LU(T, { x: -300, nerv: .7, sweat: T * 2, lid: 0, eyeS: 1.2, brow: { inner: 1 }, mouth: { o: 0, sm: -.6, skew: .5 }, look: [.6, 0] }));
    if (sniff) label('...KENCUR?', 1450, 230, 90, '#e9a23b', pk(T, A(sid, 'kencur?')), { outline: 12 });
    return;
  }
  cam(360, -440, 2.6); puskesmas(T); dokter(D({ lid: .5, brow: { inner: -.6, up: 0 }, look: [.4, 0], mouth: talkMouth(T, mD(T), -.2) }));
  reset(); fillOnly(rect(0, 0, W, 80), INK); fillOnly(rect(0, H - 80, W, 80), INK);
}
function twist(T) {
  const x = lerp(-300, 300, seg(T, S0('s17'), S1('s17')));
  bg(['#f4a261', '#e76f51', '#9d4edd']); cam(x, -360, 1.4); street(T);
  lu(walk(T, LU(T, { x, lid: .4, brow: { inner: -.6 }, mouth: talkMouth(T, mN(T) * .6, -.6) }), true, 0, 8));
  const [hx, hy] = luHead(x); push(); translate(hx + 40, hy - 170); for (let k = 0; k < 4; k++) stroke(spline([[-60, 0], [-20, -40], [20, 20], [60, -30]], false), 6, { line: '#264653' }); pop();
  reset(); fillOnly(rect(0, 0, W, H), 'rgba(150,60,20,.15)');
}
function jaliTwist(T) {
  const sid = 's18', pam = A(sid, 'PAM'), lu0 = A(sid, 'Lu'), lag = A(sid, 'Lagian'), ceb = A(sid, 'Cebok');
  if (T < pam - .08) { cam(120, -480, 1.9, 0, T); street(T); warung(900, 0, { flip: 1, t: T }); jali(JALI(T, { x: 200, eyeS: 1.3, brow: { inner: -.2, up: .7 }, sm: .2 })); return; }
  if (T < lu0 - .08) {
    bg(['#38bdf8', '#7dd3fc', '#bae6fd']); reset(); calendar(560, 560, 1.2, 51, T);
    reset(); push(); translate(1100, 360); scale(1.8); keran(0, 0, 1, pk(T, A(sid, 'nyala')), T); pop();
    label('PAM NYALA!', 1300, 900, 100, '#fff', pk(T, A(sid, 'nyala')), { outline: 14 });
    return;
  }
  if (T < lag - .08) { cam(120, -500, 2.2); street(T); warung(900, 0, { flip: 1, t: T }); jali(JALI(T, { x: 200, lid: .4, brow: { inner: -.4, up: .3 }, sm: .8, armF: { h: [-160, -40], bend: 20, point: true }, lean: -.06 })); return; }
  if (T < ceb - .08) { bg(['#f3ead3', '#efe3c6', '#eadcb9']); reset(); push(); translate(960, 540); rotate(-.03); shape(rr(-420, -300, 840, 600, 18), { fill: '#fffaf0', lw: 8 }); text('KONTRAK', 0, -200, { font: '400 74px "Titan One"', fill: '#c0392b' }); text('soal', 0, -60, { font: '800 80px "Baloo 2"', fill: INK }); push(); translate(0, 110); scale(pk(T, A(sid, 'makan.'))); fillOnly(rect(-260, -70, 520, 130), '#ffd166', { boil: .4 }); text('MAKAN', 0, 0, { font: '400 140px "Titan One"', fill: '#d8321f' }); pop(); pop(); return; }
  cam(120, -480, 1.9, shakeAt(T, A(sid, 'Tong!'), .3, 8), T); street(T); warung(900, 0, { flip: 1, t: T });
  const laugh = T > A(sid, 'Tong!');
  jali(JALI(T, { x: 200, closed: laugh, lid: .3, brow: { inner: -.2, up: .5 }, sm: 1, gain: laugh ? 0 : 1, ...(laugh ? { mouth: { o: .8 + Math.sin(T * 20) * .15, sm: 1, w: 1.2 } } : {}), armF: { h: [60, 40], bend: 30 }, armB: { h: [-60, 40], bend: -30 }, bob: laugh ? Math.sin(T * 20) * 10 : 0 }));
  label('CEBOK KAGAK DIITUNG!', 960, 190, 90, '#fff', pk(T, ceb), { outline: 14 });
}
function keranReveal(T) {
  const sid = 's19', air = A(sid, 'Air'), tiga = A(sid, 'Tiga'), keranT = A(sid, 'Keran', 1);
  if (T < tiga - .08) {
    cam(560, -600, 2.0); wcRoom(T); ember(0, 0, 1.2, T);
    keran(560, -620, 1.4, ss(seg(T, air - .2, air + .3)), T, -seg(T, A(sid, 'puter'), air) * 1.6);
    label('AIR NGOCOR', 1500, 220, 90, '#48cae4', pk(T, A(sid, 'ngocor.')), { outline: 12 });
    return;
  }
  if (T < keranT - .08) { const [hx, hy] = luHead(0); cam(hx, hy + 30, 2.8); wcRoom(T); lu(LU(T, { x: 0, noBlink: true, lid: .55, eyeS: 1, pupil: 2.5, brow: { inner: 0, up: -.1 }, mouth: { o: 0, sm: -.2, w: .6 }, look: [0, 0] })); label('35 HARI', 1500, 260, 140, '#fff', pk(T, tiga, .4), { outline: 16 }); return; }
  const z = lerp(2.2, 1.0, ss(seg(T, keranT, keranT + 1.0))); cam(250, -350, z); wcRoom(T); ember(0, 0, 1.2, T); keran(560, -620, 1.4, 1, T);
  lu(LU(T, { x: -200, noBlink: true, lid: .55, pupil: 2.5, mouth: { o: 0, sm: -.2, w: .6 }, look: [.8, -.2] }));
  arrowS(1550, 180, 1350, 300, '#ffd166', ss(seg(T, A(sid, 'sebelah'), A(sid, 'sebelah') + .4)));
  pill('DI SEBELAH LU', 1550, 140, 50, '#ffd166', INK, pk(T, A(sid, 'sebelah')));
}

// ---- s20 the fix (FAKTA) ----
function h100(T) {
  const sid = 's20', tapi = A(sid, 'Tapi'), dan = A(sid, 'Dan'), begitu = A(sid, 'Begitu'), irit = A(sid, 'Iritasi'), kalau = A(sid, 'Kalau', 1);
  if (T < tapi - .08) { cam(-40, -400, 1.5); room(T); calendar(-900, -760, .9, 86 + Math.floor(seg(T, S0(sid), tapi) * 14), T); table(230, 0, T); lu(LU(T, { x: -120, lid: .2, ...EAT(T, { rate: .8, sm: .6 }) })); TAHU(T, 1700, 830, 300, 'happy'); return; }
  if (T < dan - .08) {
    bg(['#22c55e', '#4ad07a', '#72db97']); sunburst(T, 760, 620, 'rgba(255,255,255,.15)');
    reset(); push(); translate(760, 700); scale(3.2); shape(spline([[-66, -10], [66, -10], [50, 40], [0, 52], [-50, 40]]), { fill: '#f4f4f4', lw: 3 }); shape(ell(0, -10, 66, 16, 26), { fill: '#f4a261', lw: 3 }); pop();
    const items = [['kerupuk', '#f7e3a1', A(sid, 'kerupuk')], ['telor', '#fff', A(sid, 'telor,')], ['sawi', '#52b788', A(sid, 'sawi,')], ['wortel', '#fb8500', A(sid, 'wortel,')]];
    items.forEach(([s, col, t0], i) => { const u = seg(T, t0, t0 + .35); if (u > 0) { const n = i === 0 ? 2 : 3; for (let j = 0; j < n; j++) { reset(); push(); translate(620 + i * 70 + j * 30, lerp(200, 650 + (j % 2) * 10, eo(u))); rotate(j); if (i === 1) { shape(ell(0, 0, 40, 30, 16), { fill: '#fff', lw: 5 }); shape(ell(0, 0, 18, 16, 12), { fill: '#ffb703', lw: 4 }); } else if (i === 2) shape(spline([[-40, 0], [0, -30], [40, 0], [0, 20]]), { fill: col, lw: 5 }); else if (i === 3) shape(rr(-30, -12, 60, 24, 10), { fill: col, lw: 5 }); else shape(ell(0, 0, 34, 22, 14), { fill: col, lw: 5 }); pop(); } } pill(i === 0 ? 'KERUPUK DIKIT' : s.toUpperCase(), 1450, 200 + i * 110, 50, col === '#fff' ? '#ffe8a3' : col, INK, pk(T, t0)); });
    pill('KUAH KAGAK KEASINAN', 1450, 640, 46, '#fff', INK, pk(T, A(sid, 'kuah')));
    pill('LEVEL 1', 1450, 750, 50, '#e63946', '#fff', pk(T, A(sid, 'level')));
    return;
  }
  if (T < begitu - .08) { cam(560, -500, 1.6); wcRoom(T); keran(560, -620, 1.4, 1, T); push(); translate(200, -300); shape(rr(-70, -40, 140, 80, 30), { fill: '#ffafcc', lw: 6 }); pop(); for (let k = 0; k < 8; k++) { const v = (T * .6 + k / 8) % 1; shape(ell(150 + hash(k) * 200, -360 - v * 300, 20 + hash(k * 2) * 20, 20 + hash(k * 2) * 20, 14), { fill: 'rgba(255,255,255,.7)', lw: 4 }); } label('AIR BERSIH + SABUN', 960, 180, 90, '#fff', pk(T, A(sid, 'bersih')), { outline: 14 }); check(960, 880, 60, pk(T, A(sid, 'sabun.'))); return; }
  if (T < irit - .08) {
    gutWorld(T); const up = seg(T, A(sid, 'bakteri'), A(sid, 'hari.', 1) + .5);
    for (let i = 0; i < 10; i++) if (hash(i * 1.7) < up + .2) { reset(); germ(300 + (i % 5) * 300, 380 + Math.floor(i / 5) * 280, 70, 'good', 1, T, i); reset(); push(); translate(300 + (i % 5) * 300 + 70, 440 + Math.floor(i / 5) * 280); rotate(.4); shape(spline([[-30, 0], [0, -22], [30, 0], [0, 14]]), { fill: '#52b788', lw: 4 }); pop(); }
    label('POLA MAKAN DIBENERIN', 960, 150, 80, '#2d6a4f', pk(T, A(sid, 'pola')), { outline: 0 });
    pill('BAKTERI USUS MULAI BERUBAH DALAM HITUNGAN HARI', 960, 960, 44, '#fff', INK, pk(T, A(sid, 'berubah')));
    return;
  }
  if (T < kalau - .08) {
    bg(['#14213d', '#1d3557', '#24406b']); const heal = seg(T, irit, kalau);
    reset(); shape(rr(360, 260, 1200, 560, 50), { fill: '#f2c9a0', lw: 8 }); fillOnly(ell(960, 540, 400 * (1 - heal), 180 * (1 - heal), 30), 'rgba(230,80,70,.6)', { boil: .4 });
    for (let k = 0; k < 7; k++) { reset(); const a = k * .9 + T; push(); translate(960 + Math.cos(a) * 480, 540 + Math.sin(a) * 240); scale(heal); shape([[0, -30], [8, -8], [30, 0], [8, 8], [0, 30], [-8, 8], [-30, 0], [-8, -8]], { fill: '#fff3b0', lw: 4 }); pop(); }
    label('IRITASI RINGAN BIASANYA MEMBAIK', 960, 160, 64, '#ffd166', pk(T, irit), { outline: 10 });
    pill('KALAU PEMICUNYE DISETOP', 960, 920, 50, '#52b788', '#fff', pk(T, A(sid, 'pemicunye')));
    return;
  }
  cam(0, -420, 1.35); puskesmas(T); dokter({ x: 200, y: 0, face: -1, t: T, lid: .1, mouth: { o: 0, sm: 1 }, armF: { h: [60, -260], bend: 0 } });
  reset(); push(); translate(1450, 480); scale(pk(T, A(sid, 'periksa'))); shape(rr(-240, -240, 480, 480, 40), { fill: '#fff', lw: 8 }); fillOnly(rr(-50, -170, 100, 340, 14), '#e63946'); fillOnly(rr(-170, -50, 340, 100, 14), '#e63946'); pop();
  pill('LECET / INFEKSI? PERIKSA KE TENAGA KESEHATAN', 960, 940, 42, '#fff', INK, pk(T, kalau));
}
// ---- s21 day 100 + message ----
function akhir(T) {
  const sid = 's21', malem = A(sid, 'Malemnye'), itu = A(sid, 'Itu'), seblak = A(sid, 'Seblak'), nah = A(sid, 'Nah,'), komen = A(sid, 'Komen!');
  if (T < malem - .08) {
    cam(-20, -420, 1.35); street(T); warung(900, 0, { flip: 1, t: T });
    jali(JALI(T, { x: 280, lid: .45, brow: { inner: .6 }, sm: -.4, armF: { h: [-120, -60], bend: 10 } }));
    lu(LU(T, { x: -260, eyeS: 1.2, lid: 0, brow: { inner: -.4, up: .5 }, mouth: { o: .4, sm: 1, w: 1.2 }, armF: { h: [80, -240], bend: 0 }, armB: { h: [-80, -240], bend: 0 } }));
    const mk = pk(T, A(sid, 'juta.')); if (mk > 0) { push(); translate(-240, -760); scale(mk); rotate(-.05); shape(rr(-260, -70, 520, 140, 14), { fill: '#b7e4c7', lw: 7 }); text('Rp5.000.000', 0, 4, { font: '400 74px "Titan One"', fill: '#1b4332' }); pop(); }
    for (let i = 0; i < 30; i++) { const v = ((T - S0(sid)) * .5 + hash(i)) % 1; reset(); push(); translate(hash(i * 3) * W, v * H); rotate(T * 3 + i); fillOnly(rect(-10, -6, 20, 12), ['#ffd166', '#ff5d5d', '#52b788', '#48cae4'][i % 4]); pop(); }
    reset(); calendar(220, 240, .6, 100, T);
    return;
  }
  if (T < itu - .08) {
    bg(['#0b132b', '#1c2541', '#3a506b']); cam(0, -330, 1.0); wcDoor(0, 0, 1, T, { glow: 0 });
    for (let k = 0; k < 10; k++) { const v = (T * .4 + k / 10) % 1; push(); translate(-200 + hash(k) * 400, -600 - v * 300); rotate(T + k); shape([[0, -24], [6, -6], [24, 0], [6, 6], [0, 24], [-6, 6], [-24, 0], [-6, -6]], { fill: '#caf0f8', lw: 3, alpha: 1 - v }); pop(); }
    label('ADEM.', 960, 200, 160, '#caf0f8', pk(T, A(sid, 'Adem.'), .5, 1.5), { outline: 16 });
    label('air keran', 960, 940, 60, '#fff', pk(T, A(sid, 'keran.')), { outline: 10, font: 'Baloo 2', weight: 800 });
    return;
  }
  if (T < seblak - .08) { const [hx, hy] = luHead(0); cam(hx, hy + 40, 2.5); bg(['#0b132b', '#1c2541', '#3a506b']); cam(hx, hy + 40, 2.5); lu(LU(T, { x: 0, closed: true, blush: 1, mouth: { o: .2, sm: 1, w: 1.3 }, headTilt: -.1 })); for (let k = 0; k < 6; k++) { const a = k * 1.05 + T * .8; push(); translate(hx + Math.cos(a) * 200, hy + Math.sin(a) * 160); shape([[0, -20], [5, -5], [20, 0], [5, 5], [0, 20], [-5, 5], [-20, 0], [-5, -5]], { fill: '#fff3b0', lw: 3 }); pop(); } label('PALING NIKMAT', 1460, 220, 90, '#ffd166', pk(T, A(sid, 'nikmat')), { outline: 12 }); return; }
  if (T < nah - .08) {
    bg(['#ffd166', '#ffe29a', '#fff1c1']);
    reset(); push(); translate(520, 620); scale(pk(T, seblak)); bowl(0, 0, 2.4, T); pop(); check(520, 330, 60, pk(T, A(sid, 'salah.')));
    reset(); push(); translate(1100, 780); scale(pk(T, A(sid, 'tempat.'))); ember(0, 0, 1.2, T); pop(); cross(1100, 480, 90, pk(T, A(sid, 'tempat.') + .2));
    label('SEBLAK KAGAK SALAH', 520, 150, 60, '#264653', pk(T, seblak), {});
    label('SALAH TEMPAT', 1100, 150, 60, '#d8321f', pk(T, A(sid, 'salah', 2)), {});
    TAHU(T, 1620, 700, 420, 'smug');
    return;
  }
  if (T < komen - .08) {
    bg(['#48cae4', '#7dd3fc', '#bae6fd']); sunburst(T, 700, 540, 'rgba(255,255,255,.2)');
    label('100 HARI, 1 MAKANAN', 720, 200, 90, '#fff', pk(T, A(sid, 'ditantang')), { outline: 14 });
    label('PILIH APA?', 720, 860, 120, '#ffd166', pk(T, A(sid, 'pilih')), { outline: 16 });
    const k = Math.floor((T - nah) * 2.5) % 3;
    reset(); push(); translate(720, 540); scale(pk(T, A(sid, 'makanan,'))); if (k === 0) { shape(ell(0, 40, 200, 70, 30), { fill: '#fff', lw: 7 }); shape(ell(0, -10, 150, 110, 30), { fill: '#fffaf0', lw: 7 }); } else if (k === 1) { bowl(0, 30, 2.6, T); } else { shape(ell(0, 0, 160, 160, 30), { fill: '#e9c46a', lw: 7 }); for (let i = 0; i < 5; i++) dot(-80 + i * 40, -20 + (i % 2) * 40, 14, '#b5651d'); } pop();
    label('?', 1150, 500, 260, '#fff', 1, { outline: 18, rot: Math.sin(T * 4) * .1 });
    TAHU(T, 1560, 720, 480, 'curious');
    return;
  }
  bg(['#e63946', '#f1505c', '#ff6b6b']); sunburst(T, 960, 540, 'rgba(255,214,90,.25)', 16, .5);
  reset(); push(); translate(620, 480); scale(pk(T, komen, .35, 2.5)); shape(spline([[-300, -200], [300, -200], [320, 160], [-60, 160], [-200, 280], [-160, 160], [-320, 160]]), { fill: '#fff', lw: 10 }); text('KOMEN!', 0, -20, { font: '400 130px "Titan One"', fill: '#e63946' }); pop();
  label('JANGAN JAWAB SEBLAK', 620, 900, 80, '#fff', pk(T, A(sid, 'Jangan')), { outline: 14 });
  TAHU(T, 1480, 640, 620, T > A(sid, 'Jangan') ? 'laughing_hard' : 'fired_up', Math.sin(T * 6) * .03);
}
function endscreen(T) {
  const l = T - SEG.endscreen.start;
  bg(['#ff6b35', '#ff8c42', '#ffa552']); sunburst(T, 960, 540, 'rgba(255,255,255,.12)', 14, .15);
  reset(); for (const x of [180, 1060]) { shape(rr(x, 300, 680, 383, 24), { fill: 'rgba(27,20,34,.35)', lw: 8 }); }
  label('TONTON JUGA!', 960, 190, 110, '#fff', pk(T, SEG.endscreen.start + .2), { outline: 14 });
  TAHU(T, 960, 880, 340, 'happy', Math.sin(T * 3) * .05);
}

// ---------- labels: FAKTA / KHAYALAN + sources ----------
const FACT = [
  ['s05', 'Pedes', null, 'Caterina dkk. 1997, Nature 389'], ['s07', 'Soalnye', 'kali.', 'Caterina dkk. 1997, Nature 389'], ['s08', 'Isi', 'berat.', 'David dkk. 2014, Nature 505'],
  ['s10', 'Sensor', 'banget.', 'Anand & Bley 2011, Br J Anaesth'], ['s10', 'Soalnye', null, 'Anand & Bley 2011; Weinberg 1981, NEJM'],
  ['s12', 'Kuahnye', 'laut.', 'DermNet / AAD: dermatitis iritan'], ['s12', 'Sisa', ['lecet.', 1], 'DermNet / AAD: dermatitis iritan'],
  ['s13', 'Kuah', 'bengkak.', 'Permenkes No. 30/2013 jo. 63/2015'], ['s13', 'Ini', 'aman.', 'Anand & Bley 2011, Br J Anaesth'],
  ['s20', 'Begitu', null, 'David dkk. 2014; DermNet / AAD'],
].map(([sid, w0, w1, src]) => [A(sid, w0) - .1, w1 ? Ae(sid, ...[].concat(w1)) + .3 : S1(sid), src]);
function tag(T) {
  if (T > SEG.endscreen.start) return;
  const card = CARDS.find(c => T >= c.start && T < c.start + c.dur); if (card) return;
  const f = FACT.find(f => T >= f[0] && T < f[1]);
  reset(); push(); translate(150, 70); rotate(-.03); shape(rr(-110, -30, 220, 60, 14), { fill: f ? '#2a9d8f' : '#e8502e', lw: 5 }); text(f ? 'FAKTA' : 'KHAYALAN', 0, 2, { font: '800 32px "Baloo 2"', fill: '#fff6e0' }); pop();
  if (f) { reset(); g.font = '800 24px "Baloo 2"'; text('Sumber: ' + f[2], 290, 70, { font: '800 24px "Baloo 2"', fill: '#fff', outlineW: 6, align: 'left' }); }
  if (T < 4.2) { const k = 1 - seg(T, 3.8, 4.2); reset(); push(); translate(960, 60); scale(1); shape(rr(-520, -28, 1040, 56, 28), { fill: 'rgba(27,20,34,.85)', lw: 0, stroke: false, alpha: k }); text('Cerita khayalan. Jangan ditiru. Bukan saran medis.', 0, 2, { font: '800 30px "Baloo 2"', fill: '#fff' }); pop(); }
}

// ---------- subtitles (auto-chunked from word timings) ----------
const SUBS = [];
for (const s of TL.segments) {
  if (!s.words) continue; let cur = [];
  const flush = () => { if (!cur.length) return; SUBS.push({ a: s.start + cur[0].s - .05, b: s.start + cur[cur.length - 1].e + .25, who: s.who, text: cur.map(w => w.t).join(' ') }); cur = []; };
  s.words.forEach((w, i) => { cur.push(w); const txt = cur.map(x => x.t).join(' '); const next = s.words[i + 1]; if (!next || (/[.!?]$/.test(w.t) && cur.length >= 2) || (/[,:]$/.test(w.t) && txt.length > 18) || txt.length + (next ? next.t.length + 1 : 0) > 46) flush(); });
}
for (let i = 0; i < SUBS.length - 1; i++) SUBS[i].b = Math.min(SUBS[i].b, SUBS[i + 1].a);
const SPK = { nar: ['SOK TAHU', '#f6c34a', INK], jali: ['BANG JALI', '#c0392b', '#fff'], engkong: ['ENGKONG', '#2f6f8f', '#fff'], dokter: ['DOKTER', '#e07a9b', '#fff'] };
window.TEXTS = t => SUBS.filter(s => t >= s.a && t < s.b).map(s => ({ id: 'sub' + SUBS.indexOf(s), text: s.text, x0: 300, y0: H - 140, x1: W - 300, y1: H - 50 }));
function subs(T) {
  const s = SUBS.find(s => T >= s.a && T < s.b); if (!s) return;
  g.setTransform(1, 0, 0, 1, 0, 0); g.font = '800 52px "Baloo 2"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  const w = g.measureText(s.text).width, y = H - 64;
  g.lineWidth = 11; g.strokeStyle = '#000'; g.strokeText(s.text, W / 2, y); g.fillStyle = '#fff'; g.fillText(s.text, W / 2, y);
  const [name, col, tc] = SPK[s.who] || SPK.nar; reset(); g.font = '800 28px "Baloo 2"'; const pw = g.measureText(name).width + 50, px = W / 2 - w / 2 - 24;
  push(); translate(px, y - 18); shape(rr(-pw, -26, pw, 52, 26), { fill: col, lw: 5 }); text(name, -pw / 2, 2, { font: '800 28px "Baloo 2"', fill: tc }); pop();
}

// ---------- dispatch ----------
const WS = S0('s02');
const SCN = [
  [0, 's01', hook], [WS, 'warung', T => warungScene(T - WS)], [S0('s05'), 's05', h3], [S0('s06'), 's06', engkongScene], [S0('s07'), 's07', h15], [S0('s08'), 's08', h30],
  [S0('s09'), 's09', h50], [S0('s10'), 's10', cebok1], [S0('s11'), 's11', jaliWoy], [S0('s12'), 's12', cebok2], [S0('s13'), 's13', h70], [S0('s14'), 's14', jaliLevel],
  [S0('s15'), 's15', h85], [S0('s16'), 's16', dokterScene], [S0('s17'), 's17', twist], [S0('s18'), 's18', jaliTwist], [S0('s19'), 's19', keranReveal],
  [S0('s20'), 's20', h100], [S0('s21'), 's21', akhir], [SEG.endscreen.start, 'end', endscreen],
];
window.render = T => {
  frame(T); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#1b1422'; g.fillRect(0, 0, W, H);
  const card0 = CARDS.find(c => T >= c.start && T < c.start + c.dur);
  if (card0) card(T, card0);
  else { let sc = SCN[0]; for (const s of SCN) if (T >= s[0]) sc = s; sc[2](T); }
  tag(T); subs(T);
};

// ---------- events for the mix ----------
for (const e of WEV) ev(e.t + WS, e.type, e.v);
for (const c of CARDS) { ev(c.start, 'card'); ev(c.start + c.dur - .2, 'swish'); }
// pops for every label that appears: collect from word cues used above (subset, tuned by ear)
const POPS = [['s01', 'Seratus'], ['s01', 'seblak.'], ['s01', 'masuk'], ['s01', 'Ini'], ['s01', 'Sok'], ['s05', 'jenius.'], ['s05', 'Pedes'], ['s05', 'rasa,'], ['s05', 'TRPV1.'], ['s05', 'endorfin'], ['s05', 'enak,'], ['s05', 'pengen'],
  ['s07', 'pindah'], ['s07', 'masuk'], ['s07', 'keluar'], ['s07', 'dua'], ['s08', 'kerupuk,'], ['s08', 'makaroni.'], ['s08', 'Naik'], ['s08', 'laper'], ['s09', 'satu'], ['s10', 'anget,'], ['s10', 'kulit'], ['s10', 'selaput'], ['s10', 'air.'], ['s10', 'lemak,'],
  ['s12', 'garam'], ['s12', 'merah,'], ['s12', 'gatel,'], ['s13', 'satu'], ['s13', 'Tiga'], ['s13', 'muka'], ['s13', 'jari'], ['s16', 'tinggi,'], ['s16', 'serat,'], ['s16', 'vitamin.'],
  ['s20', 'kerupuk'], ['s20', 'telor,'], ['s20', 'sawi,'], ['s20', 'wortel,'], ['s20', 'level'], ['s21', 'nikmat'], ['s21', 'Komen!']];
for (const [s, w] of POPS) ev(A(s, w), 'pop');
const BIG = [['s01', 'cebok.', 'boom'], ['s01', 'pegangan!', 'tring'], ['s05', 'kebakaran,', 'alarm'], ['s05', 'sakit.', 'zap'], ['s06', 'nangis', 'sob'], ['s07', 'ngangkang.', 'boing'], ['s07', 'idup.', 'ding'], ['s08', 'nol.', 'buzz'], ['s08', 'kerupuk.', 'boing'],
  ['s09', 'mati.', 'buzz'], ['s09', 'kebelet.', 'yelp'], ['s09', 'gayung.', 'boom'], ['s10', 'kebakaran!', 'boom'], ['s10', 'panas!', 'boom'], ['s11', 'Woy!', 'boom'], ['s12', 'perih.', 'zap'], ['s12', 'gateeel.', 'boing'], ['s12', 'ekor.', 'meow'],
  ['s13', 'sepuluh.', 'tring'], ['s14', 'sepuluh?', 'boom'], ['s15', 'belakang.', 'boing'], ['s16', 'kencur?', 'sniff'], ['s16', 'seblak.', 'boom'], ['s18', 'nyala', 'ding'], ['s18', 'Tong!', 'boing'], ['s19', 'ngocor.', 'water'], ['s19', 'hari.', 'boom'],
  ['s20', 'sabun.', 'ding'], ['s21', 'juta.', 'cash'], ['s21', 'Adem.', 'tring'], ['s21', 'seblak.', 'boing']];
for (const [s, w, ty] of BIG) ev(A(s, w, s === 's21' && w === 'seblak.' ? 2 : 0), ty);
ev(A('s07', 'Lu'), 'stepsLong'); ev(A('s15', 'Bang'), 'motor'); ev(A('s17', 'Pulang'), 'stepsLong'); ev(A('s12', 'Dan', 3), 'stepsLong');
EV.sort((a, b) => a.t - b.t); window.EV = EV;
window.CHAPTERS = TL.segments.map(s => ({ t: s.start, id: s.id, scene: s.scene }));
window.READY = true;

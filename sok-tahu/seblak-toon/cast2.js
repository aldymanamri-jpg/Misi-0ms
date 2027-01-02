// cast2.js — Engkong, the puskesmas doctor, germs, sensors, props and the extra sets for the full film
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text, bands } from './toon.js';
import { eye, mouth, hand } from './face.js';

function brows2(xs, y, { inner = 0, up = 0, th = 10, col = INK } = {}) {
  xs.forEach((x, i) => {
    const r = i === 0, yi = y - up - inner * 12, yo = y - up + inner * 5;
    const a = [x - 26, r ? yo : yi], b = [x + 26, r ? yi : yo];
    shape(spline([a, [x, Math.min(a[1], b[1]) - 6], b, [b[0], b[1] + th], [x, Math.min(a[1], b[1]) - 6 + th], [a[0], a[1] + th]]), { fill: col, lw: 3 });
  });
}
const jitter = (P, k) => P.nerv ? (hash(Math.floor((P.t || 0) * 12) * k) - .5) * 8 * P.nerv : 0;

// ——— Engkong: thin grandpa, bald with white tufts, thick glasses, batik shirt, cane ———
export function engkong(P) {
  const f = P.face ?? 1, s = P.s ?? 1;
  push(); translate(P.x + jitter(P, 2.7), P.y + (P.bob || 0)); scale(s * f, s);
  for (const sx of [-1, 1]) { shape(noodle([sx * 22, -160], [sx * 26, -12], 0, 24, 20), { fill: '#6b4f3a', lw: 6 }); shape(rr(sx * 26 - 26, -16, 56, 18, 8), { fill: '#3b2a20', lw: 5 }); }
  push(); rotate(P.lean ?? .06);
  // cane
  stroke([[-96, -10], [-84, -230]], 14); stroke([[-96, -10], [-84, -230]], 7, { line: '#a0642c' });
  shape(noodle([-52, -290], [-86, -226], -20, 22, 18), { fill: '#c99b72', lw: 6 }); hand(-86, -226, 1.8, 17, '#c99b72', { fist: true });
  // sarung + batik shirt
  shape([[-62, -180], [60, -180], [70, -40], [-70, -40]], { fill: '#2f6f8f', lw: 6, shade: () => { for (let i = 0; i < 5; i++) fillOnly(rect(-70 + i * 30, -190, 10, 160), '#24566f', { boil: .3 }); } });
  shape(spline([[0, -330], [58, -314], [74, -220], [64, -170], [0, -164], [-64, -170], [-74, -220], [-58, -314]]), {
    fill: '#b5651d', lw: 7, shade: () => { for (let i = 0; i < 8; i++) fillOnly(ell(-50 + (i % 4) * 34, -290 + Math.floor(i / 4) * 60, 12, 12, 10), '#f2d388', { boil: .3 }); fillOnly(rect(36, -340, 50, 180), 'rgba(0,0,0,.15)', { boil: .3 }); }
  });
  // head
  push(); translate(8, -410); rotate(P.headTilt ?? 0);
  shape(ell(-64, 10, 13, 18, 12), { fill: '#c99b72', lw: 6 });
  shape(spline([[0, -78], [52, -68], [72, -14], [66, 44], [34, 82], [-10, 86], [-48, 66], [-66, 22], [-66, -30], [-42, -70]]), { fill: '#c99b72', lw: 7, shade: () => fillOnly(ell(-50, 20, 24, 56, 14), '#a97c55', { boil: .3 }) });
  for (const [x, y] of [[-62, -34], [-50, -60], [64, -40]]) shape(ell(x, y, 18, 12, 10), { fill: '#f4f4f4', lw: 5 });
  for (let k = 0; k < 3; k++) stroke(arc(-10 + k * 8, -50 + k * 10, 20, 6, .3, 2.8, 8), 3);   // forehead wrinkles
  const lid = P.blink ? 1 : P.lid ?? .3;
  eye(4, -2, 20, 22, { lid: P.closed ? 0 : lid, closed: P.closed, look: P.look || [0, 0], pupil: 4, skin: '#c99b72', lw: 5 });
  eye(48, -4, 17, 20, { lid: P.closed ? 0 : lid, closed: P.closed, look: P.look || [0, 0], pupil: 3.6, skin: '#c99b72', lw: 5 });
  for (const [cx, r] of [[4, 30], [48, 26]]) stroke(ell(cx, -2, r, r * .9, 24), 6);   // glasses
  stroke([[30, -4], [24, -4]], 5);
  const br = P.brow || {}; brows2([4, 48], -40, { inner: br.inner ?? .3, up: br.up || 0, th: 9, col: '#f4f4f4' });
  shape(spline([[30, 8], [42, 28], [56, 34], [50, 46], [32, 44]]), { fill: '#c99b72', lw: 5 });
  const m = P.mouth || {};
  mouth(30, 64, 40, { o: m.o || 0, sm: m.sm ?? .2, w: m.w ?? 1, lw: 5, teeth: false });
  shape(spline([[0, 56], [30, 46], [62, 56], [58, 64], [30, 56], [4, 64]]), { fill: '#f4f4f4', lw: 4 });   // white moustache
  if (P.tears) { const u = (P.t * 4) % 1; for (const [ex, d] of [[4, -1], [48, 1]]) { stroke([[ex + d * 10, 18], [ex + d * 18, 50 + u * 40], [ex + d * 14, 100 + u * 30]], 12 * P.tears, { line: '#7fd3ff' }); } }
  pop();
  // front arm
  const arm = P.armF || { h: [20, 120], bend: 14 };
  const sh = [48, -300], hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
  shape(noodle(sh, hp, arm.bend ?? 0, 20, 16), { fill: '#c99b72', lw: 6 }); shape(noodle(sh, [sh[0] + arm.h[0] * .35, sh[1] + arm.h[1] * .35], 0, 30, 26), { fill: '#b5651d', lw: 6 });
  hand(hp[0], hp[1], Math.atan2(arm.h[1], arm.h[0]), 16, '#c99b72', { fist: !!arm.fist });
  pop(); pop();
}

// ——— Dokter: puskesmas doctor in a hijab and white coat, stethoscope ———
export function dokter(P) {
  const f = P.face ?? 1, s = P.s ?? 1;
  push(); translate(P.x, P.y + (P.bob || 0)); scale(s * f, s);
  push(); rotate(P.lean ?? 0);
  // coat body
  shape(spline([[0, -330], [62, -316], [82, -200], [86, -20], [0, -10], [-86, -20], [-82, -200], [-62, -316]]), {
    fill: '#fbfbfb', lw: 7, shade: () => { fillOnly(rect(44, -340, 60, 340), '#dde3ea', { boil: .3 }); fillOnly(spline([[-20, -320], [20, -320], [10, -200], [-10, -200]]), '#2a9d8f', { boil: .2 }); }
  });
  stroke([[0, -200], [0, -20]], 4);
  shape(rr(30, -230, 40, 50, 6), { fill: '#fbfbfb', lw: 4 }); stroke([[40, -230], [40, -250]], 4, { line: '#e63946' });
  // stethoscope
  stroke(spline([[-34, -318], [-46, -250], [-10, -210], [30, -240], [34, -318]], false), 6, { line: '#3d405b' }); shape(ell(-10, -206, 12, 12, 10), { fill: '#c9ced4', lw: 4 });
  // head + hijab
  push(); translate(4, -408); rotate(P.headTilt ?? 0);
  shape(spline([[0, -100], [70, -84], [96, -10], [86, 80], [40, 120], [-40, 120], [-86, 80], [-96, -10], [-70, -84]]), { fill: '#e07a9b', lw: 7, shade: () => fillOnly(ell(-64, 30, 30, 80, 14), '#c25c7e', { boil: .3 }) });
  shape(spline([[0, -64], [50, -56], [64, -6], [56, 50], [26, 76], [-20, 76], [-50, 50], [-60, -6], [-48, -56]]), { fill: '#e8b48c', lw: 6 });
  const lid = P.blink ? 1 : P.lid ?? .15, look = P.look || [0, 0];
  eye(-6, -6, 20, 24, { lid: P.closed ? 0 : lid, closed: P.closed, look, pupil: 4, skin: '#e8b48c', lw: 5 });
  eye(38, -8, 17, 22, { lid: P.closed ? 0 : lid, closed: P.closed, look, pupil: 3.6, skin: '#e8b48c', lw: 5 });
  const br = P.brow || {}; brows2([-6, 38], -42, { inner: br.inner || 0, up: br.up || 0, th: 7 });
  const sn = P.sniff || 0;
  shape(spline([[18, 4], [30, 24 - sn * 4], [40, 30], [32, 40], [16, 36]]), { fill: '#e8b48c', lw: 5 });
  if (sn) for (let k = 0; k < 3; k++) { const v = ((P.t || 0) * 2 + k / 3) % 1; stroke(spline([[80 - v * 40, 40 - k * 10], [70 - v * 40, 30 - k * 10], [60 - v * 40, 40 - k * 10]], false), 4, { line: '#e9a23b', alpha: 1 - v }); }
  const m = P.mouth || {};
  mouth(16, 54, 34, { o: m.o || 0, sm: m.sm ?? .1, w: m.w ?? 1, lw: 5 });
  fillOnly(ell(-28, 30, 12, 7, 10), 'rgba(230,90,80,.35)', { boil: .2 });
  pop();
  const arm = P.armF || { h: [16, 150], bend: 16 };
  const sh = [54, -306], hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
  shape(noodle(sh, hp, arm.bend ?? 0, 34, 28), { fill: '#fbfbfb', lw: 6 });
  hand(hp[0], hp[1], Math.atan2(arm.h[1], arm.h[0]), 17, '#e8b48c', { fist: !!arm.fist });
  if (arm.point) { push(); translate(hp[0], hp[1]); rotate(Math.atan2(arm.h[1], arm.h[0])); shape(noodle([0, 0], [40, 0], 0, 12, 10), { fill: '#e8b48c', lw: 5 }); pop(); }
  pop(); pop();
}

// ——— germs ———
// kind: 'good' (green bacteria), 'bad' (purple fungus), mood: +1 happy .. -1 sad/hungry
export function germ(x, y, r, kind, mood, t, seed = 0) {
  const f = Math.floor(t * 12), wob = k => 1 + (hash(f * 1.3 + k + seed * 7) - .5) * .08;
  push(); translate(x, y + Math.sin(t * 4 + seed) * 6);
  const col = kind === 'good' ? '#7bd389' : kind === 'bad' ? '#9b5de5' : '#f4a261', sh = kind === 'good' ? '#4fa866' : kind === 'bad' ? '#6f3fb5' : '#d4793f';
  const pts = []; const N = kind === 'bad' ? 14 : 10;
  for (let i = 0; i < N; i++) { const a = i / N * TAU, rr = r * (kind === 'bad' && i % 2 ? 1.28 : 1) * wob(i); pts.push([Math.cos(a) * rr * 1.15, Math.sin(a) * rr]); }
  shape(kind === 'bad' ? pts : spline(pts), { fill: col, lw: 5, shade: () => fillOnly(ell(r * .4, r * .4, r * .7, r * .5, 12), sh, { boil: .3 }) });
  if (kind === 'good') for (let k = 0; k < 4; k++) { const a = k * 1.6 + t * 3 + seed; stroke([[Math.cos(a) * r * 1.1, Math.sin(a) * r], [Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.35]], 4); }
  eye(-r * .3, -r * .15, r * .22, r * .28, { pupil: 2.6, lid: mood < -.3 ? .45 : 0, lw: 4, skin: col });
  eye(r * .3, -r * .15, r * .22, r * .28, { pupil: 2.6, lid: mood < -.3 ? .45 : 0, lw: 4, skin: col });
  mouth(0, r * .35, r * .5, { o: mood > .5 ? .35 : 0, sm: mood, lw: 4, teeth: false });
  pop();
}
// TRPV1 receptor: a little keyhole sensor; hit 0..1 makes it blare (glow + alarm), tired 0..1 droops
export function sensor(x, y, s, hit, tired, t, seed = 0) {
  push(); translate(x, y); scale(s);
  const shake = hit ? (hash(Math.floor(t * 24) + seed) - .5) * 8 * hit : 0; translate(shake, 0);
  if (hit > .05) for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; stroke([[Math.cos(a) * 60, Math.sin(a) * 60 - 40], [Math.cos(a) * (70 + 30 * hit), Math.sin(a) * (70 + 30 * hit) - 40]], 6, { line: '#ffb703' }); }
  shape(rr(-34, -90, 68, 96, 30), { fill: hit > .3 ? '#ff5d5d' : '#8ecae6', lw: 6, shade: () => fillOnly(rect(10, -100, 30, 110), 'rgba(0,0,0,.15)', { boil: .3 }) });
  shape(spline([[-10, -60], [10, -60], [8, -42], [16, -16], [-16, -16], [-8, -42]]), { fill: INK, lw: 3 });
  const lid = tired * .6;
  eye(-14, -74, 10, 12, { pupil: 2.4, lid, lw: 4, skin: hit > .3 ? '#ff5d5d' : '#8ecae6' });
  eye(14, -74, 10, 12, { pupil: 2.4, lid, lw: 4, skin: hit > .3 ? '#ff5d5d' : '#8ecae6' });
  if (tired > .5) text('z', 40, -110 - ((t * 20) % 20), { font: '800 30px "Baloo 2"', fill: '#fff', outlineW: 5 });
  pop();
}
export function chili(x, y, s, a = 0, col = '#e63946') {
  push(); translate(x, y); rotate(a); scale(s);
  shape(spline([[-60, -10], [-20, -26], [40, -18], [80, 20], [60, 14], [10, 6], [-50, 12]]), { fill: col, lw: 6, shade: () => fillOnly(spline([[-40, 6], [40, 0], [70, 18], [20, 12]]), 'rgba(0,0,0,.18)', { boil: .3 }) });
  shape(spline([[-58, -6], [-80, -20], [-92, -12], [-74, 4]]), { fill: '#2a9d8f', lw: 5 });
  pop();
}
export function fire(x, y, s, t, seed = 0) {
  const f = Math.floor(t * 12);
  push(); translate(x, y); scale(s);
  for (const [col, k] of [['#fb5607', 1], ['#ffb703', .66], ['#fff3b0', .35]]) {
    const pts = [[-60 * k, 0]];
    for (let i = 0; i < 5; i++) { const xx = -60 * k + (i + .5) * 24 * k, hh = (120 + hash(f + i * 5 + seed) * 80) * k; pts.push([xx, -hh], [xx + 12 * k, -hh * .45]); }
    pts.push([60 * k, 0]);
    shape(pts, { fill: col, lw: k === 1 ? 6 : 0, stroke: k === 1 });
  }
  pop();
}
// ——— props ———
export function calendar(x, y, s, day, t = 0, tear = 0) {
  push(); translate(x, y); scale(s);
  shape(rr(-110, -150, 220, 280, 14), { fill: '#fffaf0', lw: 7 });
  shape(rr(-110, -150, 220, 70, 14), { fill: '#e63946', lw: 7 });
  text('HARI KE', 0, -114, { font: '800 34px "Baloo 2"', fill: '#fff' });
  text(String(day), 0, 30, { font: '400 130px "Titan One"', fill: INK });
  for (const rx of [-60, 60]) shape(rr(rx - 8, -170, 16, 40, 8), { fill: '#8d99ae', lw: 4 });
  if (tear > 0 && tear < 1) { push(); translate(tear * 240, -tear * 300); rotate(tear * 1.4); shape(rr(-110, -80, 220, 210, 8), { fill: '#fffaf0', lw: 6, alpha: 1 - tear }); pop(); }
  pop();
}
export function wcDoor(x, y, s, t, { open = 0, steam = 0, fireK = 0, glow = 0 } = {}) {
  push(); translate(x, y); scale(s);
  shape(rect(-220, -620, 440, 620), { fill: '#e9edc9', lw: 7, shade: () => fillOnly(rect(150, -630, 80, 640), 'rgba(0,0,0,.08)', { boil: .3 }) });
  shape(rr(-150, -560, 300, 560, 6), { fill: '#264653', lw: 7 });   // dark gap (visible when door opens)
  if (glow) fillOnly(rr(-150, -560, 300, 560, 6), `rgba(255,120,40,${glow})`, { boil: .3 });
  push(); translate(-150, 0); scale(Math.max(.05, 1 - open * .8), 1);
  shape(rr(0, -560, 300, 560, 6), { fill: '#a0642c', lw: 7, shade: () => { for (let i = 0; i < 4; i++) fillOnly(rect(20 + i * 70, -540, 10, 520), '#86501f', { boil: .3 }); } });
  shape(rr(90, -470, 120, 70, 10), { fill: '#fffaf0', lw: 5 }); text('WC', 150, -434, { font: '400 48px "Titan One"', fill: '#264653' });
  shape(ell(262, -280, 16, 16, 12), { fill: '#e9c46a', lw: 5 });
  pop();
  if (steam) for (let k = 0; k < 6; k++) { const v = (t * .7 + k / 6) % 1, xx = -140 + k * 56; stroke(spline([[xx, -560 - v * 200], [xx + 20, -600 - v * 200], [xx - 10, -640 - v * 200], [xx + 14, -680 - v * 200]], false), 10, { line: `rgba(230,70,50,${steam * (1 - v) * .8})` }); }
  if (fireK) { fire(-150, -556, .9 * fireK, t, 1); fire(150, -556, .8 * fireK, t, 3); fire(0, -570, 1.2 * fireK, t, 7); for (const sx of [-160, 160]) { push(); translate(sx, -300); rotate(sx > 0 ? 1.57 : -1.57); fire(0, 0, .6 * fireK, t, sx); pop(); } }
  pop();
}
export function ember(x, y, s, t, { red = true } = {}) {
  push(); translate(x, y); scale(s);
  shape([[-80, -160], [80, -160], [64, 0], [-64, 0]], { fill: '#e76f51', lw: 7, shade: () => fillOnly(rect(30, -170, 60, 180), 'rgba(0,0,0,.15)', { boil: .3 }) });
  shape(ell(0, -160, 80, 20, 24), { fill: red ? '#c1271a' : '#8ecae6', lw: 6, shade: () => { if (red) for (let i = 0; i < 5; i++) fillOnly(ell(-50 + i * 24, -160 + (i % 2) * 6, 10, 5, 8), i % 2 ? '#f7b267' : '#ffd166', { boil: .3 }); } });
  stroke(arc(0, -160, 96, 90, Math.PI * 1.1, Math.PI * 1.9, 16), 6);
  if (red) for (let k = 0; k < 3; k++) { const v = (t * .8 + k / 3) % 1; stroke(spline([[-30 + k * 30, -180 - v * 80], [-20 + k * 30, -200 - v * 80], [-34 + k * 30, -220 - v * 80]], false), 6, { line: `rgba(255,255,255,${.7 * (1 - v)})` }); }
  pop();
}
export function gayung(x, y, s, a = 0) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(40, -14, 120, 26, 12), { fill: '#219ebc', lw: 6 });
  shape(spline([[-60, -40], [50, -40], [46, 30], [0, 44], [-46, 30]]), { fill: '#219ebc', lw: 6, shade: () => fillOnly(rect(10, -46, 50, 90), '#126782', { boil: .3 }) });
  pop();
}
export function keran(x, y, s, flow = 0, t = 0, turn = 0) {
  push(); translate(x, y); scale(s);
  shape(rr(-20, -30, 110, 40, 14), { fill: '#adb5bd', lw: 6 });
  shape(rr(70, -10, 36, 50, 10), { fill: '#adb5bd', lw: 6 });
  push(); translate(20, -40); rotate(turn); shape(rr(-50, -12, 100, 24, 10), { fill: '#e63946', lw: 6 }); pop();
  if (flow > 0) { const w = 22 * flow; shape([[88 - w / 2, 40], [88 + w / 2, 40], [88 + w / 2 + 4, 600], [88 - w / 2 - 4, 600]], { fill: '#8ecae6', lw: 5, shade: () => { for (let k = 0; k < 4; k++) fillOnly(rect(84, 60 + ((t * 600 + k * 140) % 540), 8, 40), '#fff', { boil: .2 }); } }); }
  pop();
}
export function galon(x, y, s, empty = 1) {
  push(); translate(x, y); scale(s);
  shape(rr(-70, -220, 140, 220, 40), { fill: '#caf0f8', lw: 6, shade: () => { if (empty < 1) fillOnly(rect(-70, -220 * (1 - empty), 140, 220 * (1 - empty)), '#48cae4', { boil: .3 }); } });
  shape(rr(-30, -250, 60, 36, 8), { fill: '#0077b6', lw: 5 });
  pop();
}
export function spoon(x, y, a, s = 1) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rr(0, -6, 90, 12, 6), { fill: '#d9dde2', lw: 5 }); shape(ell(104, 0, 24, 14, 14), { fill: '#d9dde2', lw: 5, shade: () => fillOnly(ell(104, 2, 16, 8, 10), '#d8321f', { boil: .3 }) });
  pop();
}
export function notebook(x, y, s, t, lines = 0) {
  push(); translate(x, y); scale(s);
  shape(rr(-120, -160, 240, 320, 10), { fill: '#fdf6e3', lw: 7, shade: () => { for (let i = 0; i < 7; i++) fillOnly(rect(-110, -110 + i * 38, 220, 3), '#a8dadc', { boil: .2 }); fillOnly(rect(-90, -160, 4, 320), '#e76f51', { boil: .2 }); } });
  const L = ['Hari 15:', 'masih', 'idup.'];
  L.forEach((s2, i) => { const k = clamp(lines * 3 - i, 0, 1); if (k > 0) { push(); translate(-70, -90 + i * 76); scale(k, 1); text(s2, 0, 0, { font: '800 48px "Baloo 2"', fill: '#264653', align: 'left' }); pop(); } });
  pop();
}
export function tensi(x, y, s, v = 0) {
  push(); translate(x, y); scale(s);
  shape(rr(-70, -110, 140, 110, 14), { fill: '#f1faee', lw: 6 });
  shape(rr(-50, -94, 100, 50, 8), { fill: '#264653', lw: 4 });
  text(String(Math.round(lerp(110, 165, v))), 0, -68, { font: '800 38px "Baloo 2"', fill: v > .7 ? '#ff5d5d' : '#80ed99' });
  stroke(spline([[70, -30], [130, -10], [160, 40]], false), 8, { line: '#3d405b' });
  pop();
}
// ——— rooms ———
export function room(t, { wall = '#f6bd60', wall2 = '#f3b156', floor = '#84a59d', window = true, dark = 0 } = {}) {
  shape(rect(-2400, -1400, 4800, 1400), { fill: wall, lw: 6, shade: () => { for (let i = 0; i < 30; i++) fillOnly(rect(-2400 + i * 160, -1400, 60, 1400), wall2, { boil: .25 }); } });
  shape(rect(-2400, -160, 4800, 30), { fill: '#8d6e63', lw: 6 });
  if (window) {
    shape(rr(-760, -1060, 420, 380, 12), { fill: dark ? '#22223b' : '#a8dadc', lw: 7, shade: () => { if (dark) { dot(-480, -960, 24, '#fff3b0'); for (let k = 0; k < 6; k++) dot(-700 + hash(k) * 300, -1020 + hash(k + 9) * 250, 3, '#fff'); } else fillOnly(ell(-470, -940, 60, 30, 16), '#fff', { boil: .4 }); } });
    stroke([[-550, -1060], [-550, -680]], 7); stroke([[-760, -870], [-340, -870]], 7);
  }
  shape(rect(-2400, -8, 4800, 900), { fill: floor, lw: 6, shade: () => { for (let k = 0; k < 24; k++) fillOnly(rect(-2400 + k * 200, -10, 6, 900), 'rgba(0,0,0,.12)', { boil: .3 }); } });
  if (dark) fillOnly(rect(-2400, -1400, 4800, 2400), `rgba(20,16,50,${.35 * dark})`, { boil: 0 });
}
export function wcRoom(t) {
  shape(rect(-2400, -1400, 4800, 1400), { fill: '#bde0fe', lw: 6, shade: () => { for (let i = 0; i < 40; i++) fillOnly(rect(-2400 + i * 120, -1400, 4, 1400), '#90c2e7', { boil: .2 }); for (let j = 0; j < 14; j++) fillOnly(rect(-2400, -1400 + j * 120, 4800, 4), '#90c2e7', { boil: .2 }); } });
  shape(rr(300, -420, 560, 420, 10), { fill: '#48cae4', lw: 7, shade: () => fillOnly(rect(300, -420, 560, 60), '#90e0ef', { boil: .3 }) });   // bak mandi
  shape(rect(-2400, -8, 4800, 900), { fill: '#e0e1dd', lw: 6, shade: () => { for (let k = 0; k < 30; k++) fillOnly(rect(-2400 + k * 160, -10, 5, 900), '#b0b3b8', { boil: .3 }); } });
}
export function puskesmas(t) {
  shape(rect(-2400, -1400, 4800, 1400), { fill: '#d8f3dc', lw: 6, shade: () => fillOnly(rect(-2400, -520, 4800, 520), '#b7e4c7', { boil: .2 }) });
  shape(rr(-900, -1000, 360, 440, 10), { fill: '#fff', lw: 6 });
  text('CUCI', -720, -920, { font: '400 52px "Titan One"', fill: '#2a9d8f' }); text('TANGAN', -720, -860, { font: '400 52px "Titan One"', fill: '#2a9d8f' });
  shape(ell(-720, -720, 80, 60, 20), { fill: '#8ecae6', lw: 5 }); for (let k = 0; k < 4; k++) shape(ell(-770 + k * 34, -780 + (k % 2) * 30, 16, 16, 10), { fill: '#fff', lw: 3 });
  shape(rr(500, -1050, 300, 300, 150), { fill: '#fff', lw: 6 }); stroke([[650, -900], [650, -990]], 7); stroke([[650, -900], [710, -870]], 7);
  shape(rect(-2400, -8, 4800, 900), { fill: '#adb5bd', lw: 6, shade: () => { for (let k = 0; k < 30; k++) fillOnly(rect(-2400 + k * 160, -10, 5, 900), '#8d99ae', { boil: .3 }); } });
}
export function desk(x, y, s = 1) {
  push(); translate(x, y); scale(s);
  shape(rr(-260, -300, 520, 40, 10), { fill: '#d4a373', lw: 7 });
  shape(rect(-240, -262, 480, 262), { fill: '#faedcd', lw: 7, shade: () => fillOnly(rect(120, -262, 120, 262), '#e9d8a6', { boil: .3 }) });
  pop();
}
// a fact board: flat dark panel with a chalky frame
export function board(x0, y0, w, h, col = '#1d3557') {
  shape(rr(x0, y0, w, h, 26), { fill: col, lw: 8, shade: () => fillOnly(rect(x0 + w - 60, y0, 60, h), 'rgba(0,0,0,.18)', { boil: .3 }) });
}

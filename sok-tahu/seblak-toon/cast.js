// cast.js — Bang Jali, "lu", and the warung props, drawn with toon.js (origin at the feet, y down; face 1 = looks right)
import { clamp, lerp, hash, TAU } from '/core/lib.js';
import { INK, push, pop, translate, rotate, scale, shape, fillOnly, stroke, ell, arc, spline, rr, rect, noodle, quad, dot, text } from './toon.js';
import { eye, mouth, hand, sweat } from './face.js';

export const C = {
  jSkin: '#b8743f', jSkinS: '#8f5329', tee: '#f5f0e2', teeS: '#d6ccb4', sar: '#8a2436', sarS: '#641729', sarL: '#2f7f5f', sarG: '#f0c04a',
  peci: '#231c26', peciS: '#3c3340', towel: '#ef7d3a', towelS: '#c95c22', stache: '#1c1519', sandal: '#5b3a22',
  uSkin: '#e0a574', uSkinS: '#bf8150', shirt: '#2fb3a3', shirtS: '#1f8679', shorts: '#f2a93b', shortsS: '#c98320', hair: '#1f1a22', flip: '#e8392b',
};

// brows: a thick slab; inner = raise of the inner end (+ worried, − angry), up = raise both
function brows(x0, x1, y, { inner = 0, up = 0, th = 14 } = {}) {
  const one = (a, b, innerRight) => {
    const yi = y - up - inner * 14, yo = y - up + inner * 6, yA = innerRight ? yo : yi, yB = innerRight ? yi : yo;
    shape(spline([[a, yA], [(a + b) / 2, Math.min(yA, yB) - 8], [b, yB], [b, yB + th], [(a + b) / 2, Math.min(yA, yB) - 8 + th], [a, yA + th]]), { fill: INK, lw: 3 });
  };
  one(x0 - 30, x0 + 26, true); one(x1 - 24, x1 + 28, false);
}

// ——— Bang Jali ———
// P: {x,y,s,face,sq,bob,lean,t, lid,look,pupil,eyeS,closed, brow:{inner,up}, mouth:{o,w,sm,skew}, armF:{h,bend,fist,point}, armB, hold:'bowl', sweat, nerv}
export function jali(P) {
  const f = P.face ?? 1, s = P.s ?? 1, ner = P.nerv ?? 0;
  const jit = ner ? (hash(Math.floor((P.t || 0) * 12) * 3.3) - .5) * 7 * ner : 0;
  push(); translate(P.x + jit, P.y + (P.bob || 0)); scale(s * f * (1 / Math.sqrt(P.sq ?? 1)), s * (P.sq ?? 1));
  // sandals
  for (const sx of [-1, 1]) shape(spline([[sx * 50 - 40, 0], [sx * 50 - 36, -16], [sx * 50 + 30, -18], [sx * 50 + 62, -6], [sx * 50 + 58, 2]]), { fill: C.sandal, lw: 6 });
  push(); rotate(P.lean ?? 0);
  const shB = [-92, -408], shF = [86, -404];
  const drawArm = (sh, arm, front) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 40, 32), { fill: front ? C.jSkin : C.jSkinS, lw: 7 });
    const el = [sh[0] + arm.h[0] * .32, sh[1] + arm.h[1] * .32];
    shape(noodle(sh, el, 0, 58, 52), { fill: front ? C.tee : C.teeS, lw: 7 });
    const ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    if (front && P.hold === 'bowl') { hand(hp[0], hp[1], ang, 24, C.jSkin, { fist: true }); bowl(hp[0] + 20, hp[1] - 18, .9, P.t || 0); return; }
    if (arm.point) {
      push(); translate(hp[0], hp[1]); rotate(ang);
      shape(noodle([0, 0], [48, 0], 0, 16, 14), { fill: C.jSkin, lw: 6 });
      shape(ell(0, 0, 24, 22, 18), { fill: C.jSkin, lw: 6 }); pop(); return;
    }
    hand(hp[0], hp[1], ang, 24, front ? C.jSkin : C.jSkinS, { fist: !!arm.fist });
  };
  drawArm(shB, P.armB || { h: [-14, 190], bend: -18 }, false);
  // sarung
  const sar = [[-118, -262], [112, -262], [128, -16], [-126, -16]];
  shape(sar, {
    fill: C.sar, lw: 7, shade: () => {
      for (let i = -4; i < 6; i++) fillOnly(rect(-130 + i * 48, -270, 18, 270), C.sarL, { boil: .3 });
      for (let j = 0; j < 6; j++) fillOnly(rect(-140, -250 + j * 46, 300, 16), C.sarL, { boil: .3 });
      for (let i = -4; i < 6; i++) fillOnly(rect(-124 + i * 48, -270, 4, 270), C.sarG, { boil: .2 });
      fillOnly([[40, -270], [140, -270], [150, 0], [60, 0]], 'rgba(0,0,0,.18)', { boil: .3 });
    }
  });
  stroke([[10, -240], [24, -20]], 5);
  // tee + belly
  const body = spline([[0, -440], [84, -422], [136, -330], [138, -250], [0, -222], [-138, -250], [-134, -330], [-86, -422]]);
  shape(body, { fill: C.tee, lw: 7, shade: () => fillOnly(spline([[60, -450], [150, -330], [150, -230], [70, -230], [110, -330]]), C.teeS, { boil: .4 }) });
  stroke(arc(-6, -300, 40, 26, Math.PI * .15, Math.PI * .85, 10), 4);       // belly curve
  shape(rr(-124, -276, 248, 30, 12), { fill: C.sarS, lw: 6 });             // rolled sarung top
  // towel on the shoulder
  shape(spline([[-70, -436], [-20, -442], [-34, -330], [-58, -300], [-80, -330]]), { fill: C.towel, lw: 6, shade: () => { for (let k = 0; k < 3; k++) fillOnly(rect(-100, -410 + k * 34, 120, 8), '#f6c34a', { boil: .3 }); } });
  // neck + head
  shape(noodle([8, -430], [12, -470], 0, 60, 60), { fill: C.jSkinS, lw: 6 });
  push(); translate(14, -556); rotate(P.headTilt ?? 0); headJ(P); pop();
  drawArm(shF, P.armF || { h: [18, 190], bend: 18 }, true);
  pop();
  if (P.sweat != null) { const u = P.sweat % 1; sweat(-110, -640 + u * 50, 1.3); sweat(130, -610 + ((u + .5) % 1) * 50, 1.1); }
  pop();
}
function headJ(P) {
  shape(ell(-92, 8, 18, 26, 16), { fill: C.jSkin, lw: 6, shade: () => fillOnly(ell(-88, 10, 7, 13, 10), C.jSkinS, { boil: .3 }) });
  const HD = spline([[-10, -96], [60, -90], [100, -40], [106, 30], [86, 88], [30, 112], [-40, 104], [-90, 60], [-100, -10], [-76, -74]]);
  shape(HD, { fill: C.jSkin, lw: 7, shade: () => { fillOnly(spline([[-110, -20], [-60, -100], [-120, -110]]), C.jSkinS, { boil: .3 }); fillOnly(ell(-80, 30, 40, 70, 20), C.jSkinS, { boil: .3 }); } });
  // cheeks
  fillOnly(ell(-30, 46, 20, 11, 14), 'rgba(230,90,80,.35)', { boil: .2 });
  // peci
  shape(spline([[-88, -60], [-84, -122], [-40, -140], [40, -140], [92, -118], [98, -56], [4, -70]]), { fill: C.peci, lw: 7, shade: () => fillOnly(rect(-100, -150, 210, 22), C.peciS, { boil: .3 }) });
  // eyes (big, touching)
  const lid = P.blink ? 1 : clamp(P.lid ?? .12, 0, 1), look = P.look || [0, 0], es = P.eyeS ?? 1;
  eye(14, -4, 34 * es, 40 * es, { lid: P.closed ? 0 : lid, look, closed: P.closed, pupil: P.pupil ?? 5, skin: C.jSkin, lw: 6 });
  eye(78, -6, 28 * es, 35 * es, { lid: P.closed ? 0 : lid, look, closed: P.closed, pupil: (P.pupil ?? 5) * .9, skin: C.jSkin, lw: 6 });
  const br = P.brow || {};
  brows(14, 78, -58 - (es - 1) * 30, { inner: br.inner || 0, up: br.up || 0, th: 18 });
  // nose
  shape(spline([[52, 0], [66, 24], [92, 34], [92, 56], [60, 58], [44, 40]]), { fill: C.jSkin, lw: 6, shade: () => fillOnly(ell(82, 54, 14, 7, 10), C.jSkinS, { boil: .3 }) });
  // mouth + moustache
  const m = P.mouth || {};
  mouth(46 + (m.skew || 0) * 6, 82, 70, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? .3, skew: m.skew || 0, lw: 6 });
  const mo = (m.o || 0) * 10, curl = (m.sm ?? .3) * 10;
  shape(spline([[-6, 76 - curl], [18, 62], [50, 66 - mo * .3], [84, 60], [112, 72 - curl], [116, 56 - curl], [84, 44], [52, 52], [20, 46], [-10, 60 - curl]]), { fill: C.stache, lw: 5 });
}

// ——— "lu" ———
export function lu(P) {
  const f = P.face ?? 1, s = P.s ?? 1, ner = P.nerv ?? 0;
  const jit = ner ? (hash(Math.floor((P.t || 0) * 12) * 5.1) - .5) * 8 * ner : 0;
  push(); translate(P.x + jit, P.y + (P.bob || 0)); scale(s * f * (1 / Math.sqrt(P.sq ?? 1)), s * (P.sq ?? 1));
  const legL = P.legL || [0, 0], legR = P.legR || [0, 0];
  for (const [sx, lg] of [[-1, legL], [1, legR]]) {
    const hip = [sx * 24, -150], ank = [sx * 28 + lg[0], -22 + lg[1]];
    shape(noodle(hip, ank, 0, 26, 22), { fill: C.uSkin, lw: 6 });
    shape(spline([[ank[0] - 22, ank[1] + 20], [ank[0] - 20, ank[1] + 4], [ank[0] + 12, ank[1] + 2], [ank[0] + 40, ank[1] + 12], [ank[0] + 38, ank[1] + 22]]), { fill: C.flip, lw: 6 });
  }
  push(); rotate(P.lean ?? 0);
  const shB = [-56, -262], shF = [54, -262];
  const drawArm = (sh, arm, front) => {
    const hp = [sh[0] + arm.h[0], sh[1] + arm.h[1]];
    shape(noodle(sh, hp, arm.bend ?? 0, 22, 18), { fill: front ? C.uSkin : C.uSkinS, lw: 6 });
    shape(noodle(sh, [sh[0] + arm.h[0] * .28, sh[1] + arm.h[1] * .28], 0, 34, 30), { fill: front ? C.shirt : C.shirtS, lw: 6 });
    const ang = Math.atan2(hp[1] - sh[1], hp[0] - sh[0]);
    if (front && P.item) P.item(hp[0], hp[1], ang);
    hand(hp[0], hp[1], ang, 16, front ? C.uSkin : C.uSkinS, { fist: arm.fist || (front && !!P.item) });
  };
  drawArm(shB, P.armB || { h: [-10, 110], bend: -14 }, false);
  // shorts
  shape(spline([[-58, -180], [58, -180], [66, -110], [8, -104], [0, -130], [-8, -104], [-66, -110]]), { fill: C.shorts, lw: 6, shade: () => fillOnly(rect(24, -190, 60, 100), C.shortsS, { boil: .3 }) });
  // tee
  const body = spline([[0, -292], [58, -276], [70, -200], [62, -166], [0, -160], [-62, -166], [-70, -200], [-58, -276]]);
  shape(body, { fill: C.shirt, lw: 7, shade: () => fillOnly(spline([[24, -300], [80, -280], [90, -200], [70, -150], [40, -160], [60, -220]]), C.shirtS, { boil: .4 }) });
  text('?', -4, -214, { font: '400 58px "Titan One"', fill: '#f6c34a', outlineW: 6 });
  // head
  push(); translate(4, -372); rotate(P.headTilt ?? 0); headU(P); pop();
  drawArm(shF, P.armF || { h: [10, 110], bend: 14 }, true);
  pop();
  if (P.sweat != null) { const u = P.sweat % 1; sweat(-80, -470 + u * 40, 1); sweat(92, -450 + ((u + .5) % 1) * 40, .85); }
  pop();
}
function headU(P) {
  shape(ell(-70, 8, 14, 20, 14), { fill: C.uSkin, lw: 6 });
  shape(spline([[0, -84], [56, -74], [80, -20], [76, 40], [44, 80], [0, 88], [-44, 76], [-74, 36], [-78, -24], [-50, -74]]), { fill: C.uSkin, lw: 7, shade: () => fillOnly(ell(-60, 20, 30, 60, 16), C.uSkinS, { boil: .3 }) });
  // messy hair
  const tips = [[-80, -10], [-96, -56], [-70, -70], [-76, -112], [-34, -96], [-20, -140], [12, -104], [40, -136], [52, -92], [92, -100], [80, -40]];
  const hair = [[-74, 6]]; for (let i = 0; i < tips.length; i++) { hair.push(tips[i]); if (i < tips.length - 1) hair.push([(tips[i][0] + tips[i + 1][0]) / 2, (tips[i][1] + tips[i + 1][1]) / 2 + 24]); }
  hair.push([70, -50], [20, -60], [-40, -44]);
  shape(hair, { fill: C.hair, lw: 6 });
  const lid = P.blink ? 1 : clamp(P.lid ?? 0, 0, 1), look = P.look || [0, 0], es = P.eyeS ?? 1;
  eye(8, -4, 30 * es, 34 * es, { lid: P.closed ? 0 : lid, look, closed: P.closed, pupil: P.pupil ?? 4.2, skin: C.uSkin, lw: 6, jitter: P.nerv ? (hash(Math.floor((P.t || 0) * 24)) - .5) * 4 * P.nerv : 0 });
  eye(62, -6, 24 * es, 30 * es, { lid: P.closed ? 0 : lid, look, closed: P.closed, pupil: (P.pupil ?? 4.2) * .9, skin: C.uSkin, lw: 6 });
  const br = P.brow || {};
  brows(8, 62, -50 - (es - 1) * 26, { inner: br.inner ?? .6, up: br.up || 0, th: 10 });
  shape(ell(44, 34, 10, 8, 10), { fill: C.uSkinS, lw: 5 });
  if (P.puff) for (const [cx, r] of [[-30, 26], [78, 20]]) shape(ell(cx, 40, r * (1 + P.puff * .5), r * .8 * (1 + P.puff * .5), 16), { fill: '#eab489', lw: 5 });
  if (P.blush) fillOnly(ell(-24, 34, 18, 9, 12), `rgba(232,80,60,${.5 * P.blush})`, { boil: .2 });
  if (P.bags) for (const ex of [8, 62]) stroke(arc(ex, 28, 22, 10, .3, Math.PI - .3, 10), 4, { line: '#7b4d8f' });
  if (P.print) for (let i = 0; i < 9; i++) stroke(ell(-50 + (i % 3) * 34, 30 + Math.floor(i / 3) * 18 - 20, 8, 5, 8), 3, { line: '#b5733f' });
  const m = P.mouth || {};
  mouth(36, 60, 44, { o: m.o || 0, w: m.w ?? 1, sm: m.sm ?? -.2, skew: m.skew || 0, lw: 5 });
  if (P.tears) for (const [ex, d] of [[8, -1], [62, 1]]) { const u = (P.t * 3) % 1; for (let k = 0; k < 3; k++) { const v = (u + k / 3) % 1; shape(ell(ex + d * (20 + v * 60), 20 + v * 90, 9 * P.tears, 13 * P.tears, 10), { fill: '#7fd3ff', lw: 4 }); } }
  if (P.fire) { const f = Math.floor(P.t * 12); for (let k = 0; k < 5; k++) { const a = -.5 + k * .25 + (hash(f + k) - .5) * .2, L = (90 + hash(f * 3 + k) * 60) * P.fire; shape(spline([[36, 66], [36 + Math.cos(a) * L * .5 + 14, 66 + Math.sin(a) * L * .5 - 10], [36 + Math.cos(a) * L, 66 + Math.sin(a) * L], [36 + Math.cos(a) * L * .5 - 10, 66 + Math.sin(a) * L * .5 + 14]]), { fill: k % 2 ? '#ffb703' : '#fb5607', lw: 5 }); } }
}

// ——— props ———
export function bowl(x, y, s = 1, t = 0) {
  push(); translate(x, y); scale(s);
  shape(spline([[-66, -10], [66, -10], [50, 40], [0, 52], [-50, 40]]), { fill: '#f4f4f4', lw: 6, shade: () => fillOnly(rect(-80, 14, 160, 10), '#3f8fd1', { boil: .3 }) });
  shape(ell(0, -10, 66, 16, 26), { fill: '#d8321f', lw: 6, shade: () => { for (let i = 0; i < 7; i++) fillOnly(ell(-44 + i * 15, -12 + (i % 2) * 5, 9, 5, 8), ['#f7e3a1', '#fff', '#7fc25a'][i % 3], { boil: .3 }); } });
  for (let k = 0; k < 3; k++) { const ph = (t * 1.2 + k * .33) % 1, y0 = -30 - ph * 60, x0 = -30 + k * 30; stroke(spline([[x0, y0], [x0 + 10, y0 - 16], [x0 - 6, y0 - 32], [x0 + 8, y0 - 48]], false), 5, { line: `rgba(255,255,255,${.85 * (1 - ph)})` }); }
  pop();
}
export function box(x, y, a = 0, s = 1) {
  push(); translate(x, y); rotate(a); scale(s);
  shape(rect(-56, -84, 112, 84), { fill: '#c99a5a', lw: 6, shade: () => { fillOnly(rect(26, -90, 40, 100), '#a97a40', { boil: .3 }); fillOnly(rect(-10, -90, 18, 30), '#e2c48a', { boil: .3 }); } });
  shape(rr(-44, -60, 74, 32, 6), { fill: '#fff3d6', lw: 4 });
  text('KERUPUK', -7, -43, { font: '800 17px "Baloo 2"', fill: '#c0392b' });
  pop();
}
// the warung: tent, gerobak and the sign (flip 0..1 turns the board; side 0 = GORENGAN, 1 = SEBLAK)
export function warung(x, y, { flip = 0, t = 0, spin = 0, sway = 0 } = {}) {
  push(); translate(x, y);
  // poles
  for (const px of [-300, 300]) shape(rr(px - 10, -560, 20, 560, 8), { fill: '#8c8f96', lw: 6 });
  // gerobak
  shape(rr(-250, -300, 500, 250, 18), { fill: '#d48a45', lw: 7, shade: () => { fillOnly(rect(150, -310, 120, 270), '#a96a2f', { boil: .3 }); for (let i = 1; i < 6; i++) fillOnly(rect(-250 + i * 83, -290, 4, 230), '#8b5a2b', { boil: .3 }); } });
  text('PEDES  •  GURIH', 0, -170, { font: '800 38px "Baloo 2"', fill: '#fff6e0', outlineW: 8 });
  shape(rr(-220, -400, 440, 100, 10), { fill: '#d6f1f7', lw: 6, shade: () => { for (let i = 0; i < 16; i++) fillOnly(ell(-190 + (i % 8) * 54 + (i > 7 ? 24 : 0), -370 + (i > 7 ? 34 : 0), 22, 13, 12), ['#f7e3a1', '#f4a261', '#fbd4e0'][i % 3], { boil: .3 }); } });
  for (const px of [-160, 160]) { shape(ell(px, -40, 40, 40, 20), { fill: '#3b3b40', lw: 6 }); shape(ell(px, -40, 12, 12, 10), { fill: '#bbb', lw: 4 }); }
  // canopy
  const can = [[-350, -500], [-300, -610], [300, -610], [350, -500]];
  const scal = []; for (let i = 8; i >= 0; i--) { const xx = -350 + i * 87.5; scal.push([xx, -500]); if (i > 0) scal.push([xx - 43.75, -470]); }
  shape([...can, ...scal.slice(1)], { fill: '#e8502e', lw: 7, shade: () => { for (let i = 0; i < 8; i += 2) fillOnly([[-300 + i * 75, -620], [-300 + (i + 1) * 75, -620], [-350 + (i + 1) * 87.5, -460], [-350 + i * 87.5, -460]], '#f6c34a', { boil: .3 }); } });
  // sign: flip = x-scale through zero
  push(); translate(0, -610); rotate(sway); translate(0, -80);
  if (spin > .05) for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) stroke(arc(0, 0, 290 + k * 26, 80 + k * 14, sx > 0 ? -.5 : Math.PI - .5, sx > 0 ? .5 : Math.PI + .5, 14), 6, { alpha: clamp(spin, 0, 1) * (1 - k * .25) });
  const c = Math.cos(flip * Math.PI), side = Math.floor(flip + .5) % 2 === 1;
  scale(Math.max(.02, Math.abs(c)), 1);
  shape(rr(-250, -60, 500, 120, 16), { fill: side ? '#d8321f' : '#f6c34a', lw: 8 });
  if (Math.abs(c) > .25) text(side ? 'SEBLAK BANG JALI' : 'GORENGAN', 0, 4, { font: `400 ${side ? 54 : 70}px "Titan One"`, fill: side ? '#fff6e0' : '#7a3e12', outlineW: side ? 9 : 0 });
  pop();
  pop();
}
export function table(x, y, t = 0) {
  push(); translate(x, y);
  for (const px of [-120, 120]) shape(rr(px - 10, -150, 20, 150, 6), { fill: '#7a4b28', lw: 6 });
  shape(rr(-160, -170, 320, 30, 10), { fill: '#a8683a', lw: 7 });
  shape(rr(-140, -270, 130, 100, 8), { fill: '#d9dde2', lw: 6, shade: () => fillOnly(rect(-50, -280, 50, 120), '#b8bec6', { boil: .3 }) });
  for (let k = 0; k < 2; k++) { const ph = (t * .9 + k * .5) % 1, y0 = -290 - ph * 80, x0 = -100 + k * 50; stroke(spline([[x0, y0], [x0 + 12, y0 - 20], [x0 - 8, y0 - 40], [x0 + 10, y0 - 60]], false), 6, { line: `rgba(255,255,255,${.85 * (1 - ph)})` }); }
  bowl(60, -186, .7, t + .3);
  pop();
}

// street cat (walk phase ph, face ±1)
export function cat(x, y, ph, face = 1, s = 1) {
  push(); translate(x, y); scale(s * face, s);
  const lg = i => Math.sin(ph + i * Math.PI) * 14;
  for (const [lx, i] of [[-40, 0], [-20, 1], [30, 1], [50, 0]]) shape(noodle([lx, -40], [lx + lg(i), 0], 0, 14, 12), { fill: '#e89a3c', lw: 5 });
  stroke(spline([[-60, -60], [-96, -90 + Math.sin(ph * .5) * 10], [-90, -140], [-70, -150]], false), 12, { line: INK });
  stroke(spline([[-60, -60], [-96, -90 + Math.sin(ph * .5) * 10], [-90, -140], [-70, -150]], false), 6, { line: '#e89a3c' });
  shape(ell(0, -58, 66, 30, 20), { fill: '#e89a3c', lw: 6, shade: () => { for (let k = 0; k < 3; k++) fillOnly(rect(-30 + k * 22, -92, 9, 30), '#b8661e', { boil: .3 }); } });
  push(); translate(62, -88 + Math.abs(Math.sin(ph)) * -3);
  shape([[-24, -10], [-20, -44], [-2, -22], [14, -24], [24, -46], [30, -8]], { fill: '#e89a3c', lw: 5 });
  shape(ell(4, 0, 32, 26, 18), { fill: '#e89a3c', lw: 6 });
  shape(ell(-4, -4, 6, 8, 8), { fill: '#fff', lw: 3 }); shape(ell(16, -4, 6, 8, 8), { fill: '#fff', lw: 3 });
  shape(ell(-3, -3, 2.5, 4, 6), { fill: INK, lw: 0, stroke: false }); shape(ell(17, -3, 2.5, 4, 6), { fill: INK, lw: 0, stroke: false });
  shape(ell(7, 8, 4, 3, 6), { fill: '#e06b7a', lw: 2 });
  pop(); pop();
}
// motorbike with rider passing (wheel spin w)
export function motor(x, y, w, face = 1, s = 1, rider = true) {
  push(); translate(x, y); scale(s * face, s);
  for (const wx of [-90, 90]) { shape(ell(wx, -40, 40, 40, 20), { fill: '#2b2b30', lw: 6 }); shape(ell(wx, -40, 16, 16, 12), { fill: '#c9ced4', lw: 4 }); push(); translate(wx, -40); rotate(w); stroke([[-30, 0], [30, 0]], 4); stroke([[0, -30], [0, 30]], 4); pop(); }
  shape(spline([[-120, -70], [-40, -110], [60, -100], [120, -80], [100, -50], [-100, -50]]), { fill: '#3a86ff', lw: 6, shade: () => fillOnly(rect(-130, -74, 260, 14), '#1f5fcc', { boil: .3 }) });
  stroke([[80, -100], [110, -150]], 7); stroke([[96, -150], [126, -150]], 7);
  if (rider) {
  shape(noodle([-20, -110], [60, -140], 0, 22, 18), { fill: '#4a4e69', lw: 5 });
  shape(rr(-50, -210, 70, 100, 24), { fill: '#e63946', lw: 6 });
  shape(ell(-10, -250, 38, 36, 18), { fill: '#f1c453', lw: 6, shade: () => fillOnly(rect(0, -262, 40, 18), '#264653', { boil: .3 }) });
  }
  for (let k = 0; k < 3; k++) stroke([[-150 - k * 40, -60 - k * 18], [-210 - k * 50, -60 - k * 18]], 5, { alpha: .6 });
  pop();
}

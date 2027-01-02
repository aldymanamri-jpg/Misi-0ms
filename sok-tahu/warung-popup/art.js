// Paper-cut art for "Warung Bang Jali": characters (redrawn per pose) + set pieces + page art
import { mulberry, TAU, clamp } from './lib.js';
import { cv, finishCut, sh, blob, crescent, paperFill, INK, rr, smoothOpen } from './paper.js';

export const PPM = 5200;               // px per metre for props
const LW = 9, LW2 = 5;

// generic cut: draw(x, w, h) in a w×h box (px), returns item for cutMesh; anchor bottom-centre
export function cut(wm, hm, draw, o = {}) {
  const ppm = o.ppm || PPM, pad = o.pad ?? 26, w = Math.round(wm * ppm), h = Math.round(hm * ppm);
  const a = cv(w + pad * 2, h + pad * 2), x = a.getContext('2d'); x.translate(pad, pad); draw(x, w, h);
  const c = o.raw ? a : finishCut(a, o.border ?? 12);
  return { c, w: c.width / ppm, h: c.height / ppm, ax: o.ax ?? .5, ay: o.ay ?? 1 - pad / c.height, pad };
}

// ================= Bang Jali (faces left, 3/4) =================
export const J = { W: 780, H: 1200, base: 1150, shL: [262, 500], shR: [560, 505], arm: 300 };
const JSK = '#b87748', JSKS = '#98592f', TEE = '#f6f2e6', TEES = '#ddd3bd', PECI = '#221d22';

function arm(x, sx, sy, ang, len, skin, skinS, sleeve, sleeveS, o = {}) {
  x.save(); x.translate(sx, sy); x.rotate(ang);
  rr(x, -34, -20, 68, len * .62, 30); sh(x, skin, LW2 + 1);
  x.save(); x.translate(0, len * .55); x.rotate(o.elbow || 0);
  rr(x, -30, -14, 60, len * .5, 28); sh(x, skin, LW2 + 1);
  // hand
  x.translate(0, len * .5);
  if (o.point) {
    rr(x, -10, -6, 22, 92, 11); sh(x, skin, LW2);
    blob(x, 0, 6, 40, 36, .05, 5); sh(x, skin, LW2 + 1);
  } else {
    blob(x, 0, 14, 44, 46, .06, 7); sh(x, skin, LW2 + 1);
    x.beginPath(); x.moveTo(-14, 30); x.quadraticCurveTo(-4, 44, 8, 34); x.lineWidth = 4; x.strokeStyle = INK; x.stroke();
  }
  if (o.bowl) { // bowl of seblak on the palm
    x.save(); x.rotate(-ang - (o.elbow || 0)); x.translate(0, -26);
    x.beginPath(); x.moveTo(-120, -20); x.quadraticCurveTo(-110, 70, 0, 80); x.quadraticCurveTo(110, 70, 120, -20); x.closePath(); sh(x, '#f2f2f2', LW2 + 1);
    x.beginPath(); x.moveTo(-100, 20); x.quadraticCurveTo(0, 40, 100, 20); x.lineWidth = 7; x.strokeStyle = '#3f8fd1'; x.stroke();
    blob(x, 0, -20, 122, 26, .04, 9); sh(x, '#d8401f', LW2);
    const R = mulberry(4);
    for (let i = 0; i < 11; i++) { blob(x, -90 + R() * 180, -26 + R() * 14, 14 + R() * 10, 7 + R() * 5, .2, i); sh(x, ['#f7e7b0', '#fff', '#f2c14e', '#7fc25a'][i % 4], 3); }
    x.restore();
  }
  x.restore();
  // short sleeve over the upper arm (no outline on the shoulder side, so it joins the torso)
  if (sleeve) {
    x.beginPath(); x.moveTo(-44, -30); x.lineTo(44, -30); x.lineTo(46, len * .3); x.quadraticCurveTo(0, len * .36, -46, len * .3); x.closePath(); x.fillStyle = sleeve; x.fill();
    x.fillStyle = sleeveS; x.fillRect(18, -30, 28, len * .33);
    x.beginPath(); x.moveTo(-44, -10); x.lineTo(-46, len * .3); x.quadraticCurveTo(0, len * .36, 46, len * .3); x.lineTo(44, -10); x.lineWidth = LW2 + 1; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
  }
  x.restore();
}

function eye(x, ex, ey, p, s = 1) {
  const b = p.blink || 0;
  if (p.eyes === 'happy') { x.beginPath(); x.moveTo(ex - 22 * s, ey + 6); x.quadraticCurveTo(ex, ey - 26 * s, ex + 22 * s, ey + 6); x.lineWidth = 10; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); return; }
  if (b > .5) { x.beginPath(); x.moveTo(ex - 20 * s, ey); x.quadraticCurveTo(ex, ey + 12, ex + 20 * s, ey); x.lineWidth = 9; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); return; }
  const big = p.eyes === 'wide' ? 1.35 : 1;
  blob(x, ex, ey, 21 * s * big, 27 * s * big, .03, 2); sh(x, '#fff', 5);
  const lx = (p.look?.[0] ?? -.6) * 7, ly = (p.look?.[1] ?? 0) * 7;
  x.beginPath(); x.arc(ex + lx, ey + 3 + ly, 12 * s * (p.eyes === 'wide' ? .8 : 1), 0, TAU); x.fillStyle = INK; x.fill();
  x.beginPath(); x.arc(ex + lx + 4, ey - 2 + ly, 4 * s, 0, TAU); x.fillStyle = '#fff'; x.fill();
}
function brow(x, ex, ey, kind, side, s = 1, thick = 13) {
  // side: -1 = the brow towards the face's front (left), +1 = back
  const tilt = { flat: 0, up: -10, worry: -16 * side, angry: 16 * side, sly: side > 0 ? -14 : 6 }[kind || 'flat'] ?? 0;
  x.beginPath(); x.moveTo(ex - 26 * s, ey + tilt * (side < 0 ? 1 : -1) * .5); x.quadraticCurveTo(ex, ey - 12 - (kind === 'up' ? 10 : 0), ex + 26 * s, ey - tilt * (side < 0 ? 1 : -1) * .5);
  x.lineWidth = thick; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke();
}
function mouth(x, mx, my, m, w = 60, o = {}) {
  if (m <= 0 || m == null) {
    x.beginPath();
    if (o.grin) { x.moveTo(mx - w * .6, my - 6); x.quadraticCurveTo(mx, my + 30, mx + w * .6, my - 6); x.closePath(); sh(x, '#fff', 5); }
    else { x.moveTo(mx - w * .45, my); x.quadraticCurveTo(mx, my + (o.sad ? -14 : 16), mx + w * .45, my); x.lineWidth = 7; x.strokeStyle = INK; x.lineCap = 'round'; x.stroke(); }
    return;
  }
  const hgt = [0, 16, 28, 42][Math.min(3, m)] * (o.big || 1), ww = w * (.5 + m * .1);
  x.beginPath(); x.moveTo(mx - ww, my - 4); x.quadraticCurveTo(mx, my - 10, mx + ww, my - 4); x.quadraticCurveTo(mx + ww * .7, my + hgt * 1.6, mx, my + hgt * 1.5); x.quadraticCurveTo(mx - ww * .7, my + hgt * 1.6, mx - ww, my - 4); x.closePath();
  sh(x, '#5b1d24', 6);
  x.save(); x.clip(); blob(x, mx + 6, my + hgt * 1.4, ww * .6, hgt * .6, .05, 3); x.fillStyle = '#e0707a'; x.fill();
  x.fillStyle = '#fff'; x.fillRect(mx - ww, my - 12, ww * 2, 12); x.restore();
}

export function drawJali(x, p = {}) {
  const { W, H } = J; x.clearRect(0, 0, W, H);
  x.save(); x.translate(0, p.bob || 0);
  const armL = p.armL ?? .12, armR = p.armR ?? -.12;
  // back arm (screen right)
  arm(x, J.shR[0], J.shR[1], armR, J.arm, JSKS, '#80492a', TEES, '#c8bda5', { elbow: p.elbowR || 0, point: p.pointR });
  // sandals + feet
  for (const fx of [318, 470]) { blob(x, fx - 14, 1128, 76, 24, .04, fx); sh(x, '#5b3a22', LW2 + 1); blob(x, fx - 20, 1108, 56, 24, .05, fx + 1); sh(x, JSK, LW2); }
  // sarung (checked)
  const sar = () => { x.beginPath(); x.moveTo(236, 735); x.lineTo(556, 735); x.quadraticCurveTo(590, 930, 560, 1102); x.lineTo(232, 1102); x.quadraticCurveTo(206, 930, 236, 735); x.closePath(); };
  sar(); sh(x, '#8e2c3a', 0);
  x.save(); sar(); x.clip();
  for (let i = -8; i < 20; i++) { x.fillStyle = 'rgba(40,95,72,.75)'; x.fillRect(200 + i * 46, 700, 20, 420); x.fillStyle = 'rgba(40,95,72,.55)'; x.fillRect(180, 720 + i * 46, 440, 20); }
  for (let i = -8; i < 20; i++) { x.fillStyle = 'rgba(245,200,90,.7)'; x.fillRect(214 + i * 46, 700, 4, 420); x.fillRect(180, 734 + i * 46, 440, 4); }
  x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(470, 700, 200, 420);
  x.restore(); sar(); sh(x, null, LW);
  x.beginPath(); x.moveTo(400, 760); x.lineTo(420, 1100); x.lineWidth = LW2; x.strokeStyle = INK; x.stroke();
  // belly / tee
  const tee = () => blob(x, 398, 612, 210, 196, .035, 11);
  tee(); sh(x, TEE, 0); crescent(x, tee, TEES, -34, -16, TEE); tee(); sh(x, null, LW);
  x.beginPath(); x.moveTo(300, 760); x.quadraticCurveTo(398, 792, 510, 758); x.lineWidth = LW2; x.strokeStyle = INK; x.stroke();
  // belt of the sarung (rolled top)
  rr(x, 228, 718, 334, 40, 18); sh(x, '#6e1f2c', LW2 + 1);
  // towel on the shoulder
  x.beginPath(); x.moveTo(300, 420); x.quadraticCurveTo(350, 400, 420, 430); x.lineTo(395, 640); x.quadraticCurveTo(370, 655, 340, 640); x.closePath(); sh(x, '#e8683c', LW2 + 1);
  for (let k = 0; k < 3; k++) { x.beginPath(); x.moveTo(345 + k * 14, 470 + k * 50); x.lineTo(410 - k * 4, 470 + k * 50); x.lineWidth = 6; x.strokeStyle = '#f6c34a'; x.stroke(); }
  // neck
  rr(x, 318, 400, 120, 70, 30); sh(x, JSKS, LW2);
  // head
  x.save(); x.translate(0, p.nod || 0);
  const head = () => blob(x, 372, 292, 148, 150, .03, 21);
  blob(x, 500, 300, 30, 40, .05, 3); sh(x, JSK, LW2 + 1); // ear
  head(); sh(x, JSK, 0); crescent(x, head, JSKS, -30, -8, JSK); head(); sh(x, null, LW);
  // cheeks
  x.fillStyle = 'rgba(220,90,70,.22)'; x.beginPath(); x.ellipse(260, 350, 34, 20, 0, 0, TAU); x.ellipse(430, 352, 30, 18, 0, 0, TAU); x.fill();
  // peci
  x.beginPath(); x.moveTo(236, 208); x.quadraticCurveTo(240, 128, 250, 118); x.quadraticCurveTo(372, 96, 494, 124); x.quadraticCurveTo(506, 140, 504, 214); x.quadraticCurveTo(372, 192, 236, 208); x.closePath(); sh(x, PECI, LW);
  x.beginPath(); x.moveTo(254, 130); x.quadraticCurveTo(372, 112, 488, 134); x.lineWidth = 5; x.strokeStyle = '#4a4248'; x.stroke();
  // brows, eyes
  eye(x, 298, 288, p); eye(x, 396, 290, p, .92);
  brow(x, 296, 236, p.brow, -1, 1.1, 17); brow(x, 398, 238, p.brow, 1, 1, 17);
  // nose
  blob(x, 292, 334, 36, 30, .05, 8); sh(x, JSK, LW2 + 1); crescent(x, () => blob(x, 292, 334, 36, 30, .05, 8), JSKS, -10, -6, JSK); blob(x, 292, 334, 36, 30, .05, 8); sh(x, null, LW2 + 1);
  // mouth (below the moustache)
  mouth(x, 322, 398, p.mouth | 0, 66, { grin: p.grin });
  // moustache (thick, curled)
  x.beginPath(); x.moveTo(206, 372); x.quadraticCurveTo(230, 340, 290, 362); x.quadraticCurveTo(350, 342, 404, 360); x.quadraticCurveTo(440, 372, 446, 350);
  x.quadraticCurveTo(452, 392, 400, 390); x.quadraticCurveTo(350, 384, 300, 384); x.quadraticCurveTo(240, 394, 206, 372); x.closePath(); sh(x, '#1c1718', LW2);
  x.restore();
  // front arm (screen left)
  arm(x, J.shL[0], J.shL[1], armL, J.arm, JSK, JSKS, TEE, TEES, { elbow: p.elbowL || 0, point: p.pointL, bowl: p.bowl });
  x.restore();
}
// hand position in canvas px (front arm), for hand-shakes
export function jaliHand(p) {
  const a = p.armL ?? .12, e = p.elbowL || 0, L = J.arm;
  const ex = J.shL[0] - Math.sin(a) * L * .55, ey = J.shL[1] + Math.cos(a) * L * .55;
  return [ex - Math.sin(a + e) * L * .55, ey + Math.cos(a + e) * L * .55 + (p.bob || 0)];
}

// ================= "Lu" (young guy, faces right) =================
export const U = { W: 660, H: 1120, base: 1080, shL: [214, 520], shR: [430, 515], arm: 270 };
const USK = '#d49a68', USKS = '#b97c4b', SHIRT = '#f2bf2e', SHIRTS = '#d49b17';
export function drawLu(x, p = {}) {
  const { W, H } = U; x.clearRect(0, 0, W, H);
  x.save(); x.translate(0, p.bob || 0);
  const ph = p.walk || 0, st = p.stride || 0, sw = Math.sin(ph) * .42 * st;
  const leg = (hx, a, back) => {
    x.save(); x.translate(hx, 770); x.rotate(a);
    rr(x, -30, 0, 60, 250, 28); sh(x, back ? USKS : USK, LW2 + 1);
    blob(x, 24, 262, 64, 26, .04, hx); sh(x, back ? '#2f5f8e' : '#3c79b8', LW2 + 1);
    x.restore();
  };
  arm(x, U.shL[0], U.shL[1], (p.armL ?? .1) + sw * .8, U.arm, USKS, '#9b6338', SHIRTS, '#b9870f', {});
  leg(300, -sw, true); leg(360, sw, false);
  // shorts
  x.beginPath(); x.moveTo(236, 720); x.lineTo(430, 720); x.lineTo(446, 880); x.lineTo(340, 890); x.lineTo(330, 820); x.lineTo(318, 890); x.lineTo(222, 880); x.closePath(); sh(x, '#3d5f9c', LW);
  // tee
  const tee = () => { x.beginPath(); x.moveTo(218, 490); x.quadraticCurveTo(330, 456, 444, 488); x.quadraticCurveTo(462, 620, 440, 752); x.quadraticCurveTo(330, 772, 226, 752); x.quadraticCurveTo(204, 620, 218, 490); x.closePath(); };
  tee(); sh(x, SHIRT, 0); crescent(x, tee, SHIRTS, 30, -6, SHIRT); tee(); sh(x, null, LW);
  // question mark print
  x.font = '900 120px "Lilita One"'; x.fillStyle = '#e24a33'; x.textAlign = 'center'; x.fillText('?', 330, 680);
  rr(x, 292, 420, 80, 80, 30); sh(x, USKS, LW2);
  // head
  x.save(); x.translate(0, p.nod || 0);
  const head = () => blob(x, 340, 300, 128, 138, .03, 31);
  blob(x, 228, 310, 26, 36, .05, 4); sh(x, USK, LW2 + 1);
  head(); sh(x, USK, 0); crescent(x, head, USKS, 26, -8, USK); head(); sh(x, null, LW);
  // messy hair
  x.beginPath(); x.moveTo(210, 300);
  const R = mulberry(12), tips = [[200, 220], [224, 150], [270, 120], [300, 84], [350, 110], [392, 78], [420, 130], [470, 150], [466, 236]];
  x.quadraticCurveTo(196, 250, tips[0][0], tips[0][1]);
  for (let i = 1; i < tips.length; i++) { const [tx, ty] = tips[i], [px, py] = tips[i - 1]; x.quadraticCurveTo((tx + px) / 2 - 6 + R() * 12, (ty + py) / 2 + 34, tx, ty); }
  x.quadraticCurveTo(440, 190, 400, 200); x.quadraticCurveTo(330, 176, 260, 214); x.quadraticCurveTo(230, 250, 210, 300); x.closePath(); sh(x, '#201a1c', LW);
  x.fillStyle = 'rgba(220,90,70,.2)'; x.beginPath(); x.ellipse(430, 350, 28, 16, 0, 0, TAU); x.fill();
  eye(x, 360, 296, { ...p, look: p.look || [.6, 0] }, .9); eye(x, 440, 298, { ...p, look: p.look || [.6, 0] }, .85);
  brow(x, 360, 248, p.brow, 1, .9, 12); brow(x, 440, 250, p.brow, -1, .85, 12);
  x.beginPath(); x.moveTo(470, 320); x.quadraticCurveTo(500, 348, 470, 360); x.lineWidth = LW2 + 1; x.strokeStyle = INK; x.stroke();
  mouth(x, 430, 396, p.mouth | 0, 46, { grin: p.grin });
  x.restore();
  arm(x, U.shR[0], U.shR[1], (p.armR ?? -.1) - sw * .8, U.arm, USK, USKS, SHIRT, SHIRTS, { elbow: p.elbowR || 0 });
  x.restore();
}
export function luHand(p) {
  const a = p.armR ?? -.1, e = p.elbowR || 0, L = U.arm;
  const ex = U.shR[0] - Math.sin(a) * L * .55, ey = U.shR[1] + Math.cos(a) * L * .55;
  return [ex - Math.sin(a + e) * L * .55, ey + Math.cos(a + e) * L * .55 + (p.bob || 0)];
}

// ================= Set pieces =================
export function tent(w = .17, h = .15) {
  return cut(w, h, (x, W, H) => {
    // poles
    for (const px of [W * .06, W * .94]) { rr(x, px - 9, H * .22, 18, H * .78, 8); sh(x, '#8c8f96', LW2); }
    // gerobak / counter
    const cy = H * .52;
    rr(x, W * .1, cy, W * .8, H * .42, 14); sh(x, '#c9894a', LW);
    for (let i = 1; i < 6; i++) { x.beginPath(); x.moveTo(W * .1 + i * W * .8 / 6, cy + 10); x.lineTo(W * .1 + i * W * .8 / 6, cy + H * .42 - 10); x.lineWidth = 3; x.strokeStyle = '#8b5a2b'; x.stroke(); }
    // glass case with kerupuk
    rr(x, W * .16, cy - H * .2, W * .68, H * .2, 10); sh(x, 'rgba(210,240,250,.95)', LW2 + 1);
    const R = mulberry(5);
    for (let i = 0; i < 26; i++) { blob(x, W * .2 + R() * W * .6, cy - H * .05 - R() * H * .11, 16 + R() * 12, 10 + R() * 8, .25, i); sh(x, ['#f7e3a1', '#f4a261', '#fbd4e0', '#fff4d6'][i % 4], 3); }
    x.font = `700 ${Math.round(H * .085)}px Fredoka`; x.textAlign = 'center'; x.fillStyle = '#fff6e0'; x.strokeStyle = INK; x.lineWidth = 6;
    x.strokeText('PEDES  •  GURIH', W / 2, cy + H * .26); x.fillText('PEDES  •  GURIH', W / 2, cy + H * .26);
    // wheels
    for (const px of [W * .24, W * .76]) { x.beginPath(); x.arc(px, H * .96, H * .05, 0, TAU); sh(x, '#3b3b40', LW2); x.beginPath(); x.arc(px, H * .96, H * .018, 0, TAU); sh(x, '#bbb', 3); }
    // canopy with scallops
    x.beginPath(); x.moveTo(-W * .02, H * .24); x.lineTo(W * .08, H * .02); x.lineTo(W * .92, H * .02); x.lineTo(W * 1.02, H * .24);
    const n = 8; for (let i = n; i > 0; i--) { const x0 = -W * .02 + (i / n) * W * 1.04, x1 = -W * .02 + ((i - 1) / n) * W * 1.04; x.quadraticCurveTo((x0 + x1) / 2, H * .31, x1, H * .24); }
    x.closePath(); sh(x, '#e8502e', 0);
    x.save(); x.clip(); for (let i = 0; i < n; i += 2) { x.fillStyle = '#f6c34a'; x.beginPath(); x.moveTo(W * .08 + i * W * .84 / n, H * .02); x.lineTo(W * .08 + (i + 1) * W * .84 / n, H * .02); x.lineTo(-W * .02 + (i + 1) * W * 1.04 / n, H * .32); x.lineTo(-W * .02 + i * W * 1.04 / n, H * .32); x.fill(); }
    x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(0, H * .19, W * 1.1, H * .2); x.restore();
    x.beginPath(); x.moveTo(-W * .02, H * .24); x.lineTo(W * .08, H * .02); x.lineTo(W * .92, H * .02); x.lineTo(W * 1.02, H * .24);
    for (let i = n; i > 0; i--) { const x0 = -W * .02 + (i / n) * W * 1.04, x1 = -W * .02 + ((i - 1) / n) * W * 1.04; x.quadraticCurveTo((x0 + x1) / 2, H * .31, x1, H * .24); }
    x.closePath(); sh(x, null, LW);
  });
}
// table with a steaming pot and bowls
export function table(w = .1, h = .045) {
  return cut(w, h, (x, W, H) => {
    for (const px of [W * .12, W * .88]) { rr(x, px - 10, H * .45, 20, H * .55, 6); sh(x, '#7a4b28', LW2); }
    rr(x, 0, H * .36, W, H * .14, 10); sh(x, '#a8683a', LW);
    // pot
    x.beginPath(); x.moveTo(W * .12, H * .08); x.lineTo(W * .14, H * .36); x.lineTo(W * .44, H * .36); x.lineTo(W * .46, H * .08); x.closePath(); sh(x, '#d9dde2', LW2 + 1);
    rr(x, W * .1, H * .02, W * .38, H * .08, 8); sh(x, '#b8bec6', LW2);
    for (const bx of [W * .58, W * .78]) {
      x.beginPath(); x.moveTo(bx - W * .09, H * .22); x.quadraticCurveTo(bx - W * .08, H * .37, bx, H * .37); x.quadraticCurveTo(bx + W * .08, H * .37, bx + W * .09, H * .22); x.closePath(); sh(x, '#f4f4f4', LW2);
      blob(x, bx, H * .22, W * .09, H * .04, .04, bx); sh(x, '#d8401f', 4);
    }
  });
}
export function steam(h = .03, seed = 1) {
  return cut(h * .35, h, (x, W, H) => {
    const R = mulberry(seed); x.beginPath(); const pts = [];
    for (let i = 0; i <= 6; i++) pts.push([W * .5 + Math.sin(i * 1.3 + R() * 2) * W * .28, H - i * H / 6]);
    smoothOpen(x, pts); x.lineWidth = W * .22; x.strokeStyle = '#ffffff'; x.lineCap = 'round'; x.stroke();
  }, { border: 6 });
}
export function kardus(w = .03, h = .022, seed = 1) {
  return cut(w, h, (x, W, H) => {
    const R = mulberry(seed);
    x.beginPath(); x.moveTo(0, H * .18); x.lineTo(W * .16, 0); x.lineTo(W, 0); x.lineTo(W, H * .82); x.lineTo(W * .84, H); x.lineTo(0, H); x.closePath(); sh(x, '#c79a5e', LW2 + 1);
    x.beginPath(); x.moveTo(0, H * .18); x.lineTo(W * .84, H * .18); x.lineTo(W, 0); x.moveTo(W * .84, H * .18); x.lineTo(W * .84, H); x.lineWidth = 5; x.strokeStyle = INK; x.stroke();
    x.fillStyle = 'rgba(0,0,0,.14)'; x.beginPath(); x.moveTo(W * .84, H * .18); x.lineTo(W, 0); x.lineTo(W, H * .82); x.lineTo(W * .84, H); x.fill();
    rr(x, W * .1, H * .36, W * .64, H * .4, 8); sh(x, '#fff3d6', 4);
    x.font = `800 ${Math.round(H * .2)}px Fredoka`; x.textAlign = 'center'; x.fillStyle = '#c0392b'; x.fillText('KERUPUK', W * .42, H * .63);
    x.beginPath(); x.moveTo(W * .35, H * .18); x.lineTo(W * .35 + R() * 4, H * .32); x.lineWidth = 10; x.strokeStyle = 'rgba(200,170,110,.9)'; x.stroke();
  }, { border: 8 });
}
export function plant(h = .07, seed = 3) {
  return cut(h * .6, h, (x, W, H) => {
    x.beginPath(); x.moveTo(W * .25, H * .72); x.lineTo(W * .75, H * .72); x.lineTo(W * .68, H); x.lineTo(W * .32, H); x.closePath(); sh(x, '#c8643b', LW2 + 1);
    const R = mulberry(seed);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .3, l = H * (.45 + R() * .25); x.save(); x.translate(W * .5, H * .72); x.rotate(a + Math.PI / 2); blob(x, 0, -l / 2, W * .09, l / 2, .06, i); sh(x, i % 2 ? '#4fae4c' : '#3c8f3d', LW2); x.restore(); }
  });
}
export function bench(w = .07, h = .025) {
  return cut(w, h, (x, W, H) => {
    for (const px of [W * .1, W * .9]) { rr(x, px - 8, H * .3, 16, H * .7, 5); sh(x, '#2f6b8f', LW2); }
    rr(x, 0, H * .12, W, H * .26, 8); sh(x, '#3f8fc0', LW);
  });
}
export function lpg(h = .032) {
  return cut(h * .6, h, (x, W, H) => {
    rr(x, W * .08, H * .2, W * .84, H * .8, W * .3); sh(x, '#7cc24a', LW);
    rr(x, W * .32, 0, W * .36, H * .22, 8); sh(x, '#9aa0a6', LW2);
    x.font = `800 ${Math.round(H * .13)}px Fredoka`; x.textAlign = 'center'; x.fillStyle = '#fff'; x.fillText('3kg', W / 2, H * .66);
  });
}
// flat printed board (two faces for flipping slat signs), returns canvas
export function fit(x, text, maxW, px, font) { x.font = `${font.replace('#', px)}`; const w = x.measureText(text).width; if (w > maxW) x.font = font.replace('#', Math.floor(px * maxW / w)); }
export function board(wm, hm, fn, col = '#fff6e0', o = {}) {
  const ppm = o.ppm || PPM * 1.6, pad = 20, W = Math.round(wm * ppm), H = Math.round(hm * ppm), a = cv(W + pad * 2, H + pad * 2), x = a.getContext('2d');
  x.translate(pad, pad); rr(x, 0, 0, W, H, 18); sh(x, col, LW); x.save(); rr(x, 0, 0, W, H, 18); x.clip(); fn(x, W, H); x.restore(); rr(x, 0, 0, W, H, 18); sh(x, null, LW);
  return finishCut(a, 10);
}

// ================= Pages =================
export const PW = 2048, PH = Math.round(2048 * .296 / .434);
export function backdrop() {
  const c = cv(PW, PH), x = c.getContext('2d');
  paperFill(x, PW, PH, '#bfe3ec', 3);
  // sun
  x.beginPath(); x.arc(1760, 240, 110, 0, TAU); sh(x, '#ffd35c', LW);
  // clouds
  for (const [cx, cy, s] of [[360, 200, 1], [1100, 150, .8]]) { for (const [dx, dy, r] of [[-90, 20, 70], [0, -10, 95], [95, 20, 70]]) { x.beginPath(); x.arc(cx + dx * s, cy + dy * s, r * s, 0, TAU); x.fillStyle = '#fffaf0'; x.fill(); } }
  // shophouses (ruko)
  const blocks = [[0, 430, '#f1c94a', '#d9ad2f'], [520, 380, '#8fd1b8', '#6fb69b'], [1030, 450, '#f4a7a0', '#e08a82'], [1540, 400, '#f1c94a', '#d9ad2f']];
  for (const [bx, by, col, shade] of blocks) {
    const bw = 520; x.beginPath(); x.rect(bx, by, bw, PH - by); sh(x, col, LW);
    x.fillStyle = shade; x.fillRect(bx + bw - 40, by + 6, 34, PH - by);
    x.beginPath(); x.rect(bx - 10, by - 30, bw + 20, 40); sh(x, '#b5533c', LW);  // roof edge
    // upper windows
    for (const wx of [bx + 70, bx + 300]) { rr(x, wx, by + 80, 150, 170, 12); sh(x, '#5d8aa8', LW2 + 1); x.beginPath(); x.moveTo(wx + 75, by + 80); x.lineTo(wx + 75, by + 250); x.moveTo(wx, by + 165); x.lineTo(wx + 150, by + 165); x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); }
    // rolling shutter
    const sy = by + 330; rr(x, bx + 50, sy, bw - 120, PH - sy, 6); sh(x, '#b9bec4', LW2 + 1);
    for (let yy = sy + 24; yy < PH; yy += 26) { x.beginPath(); x.moveTo(bx + 56, yy); x.lineTo(bx + bw - 76, yy); x.lineWidth = 3; x.strokeStyle = 'rgba(58,42,36,.45)'; x.stroke(); }
  }
  // cables
  x.lineWidth = 5; x.strokeStyle = INK;
  for (const y0 of [330, 360]) { x.beginPath(); x.moveTo(0, y0); x.quadraticCurveTo(PW / 2, y0 + 120, PW, y0 - 20); x.stroke(); }
  return c;
}
export function groundPage() {
  const c = cv(PW, PH), x = c.getContext('2d');
  paperFill(x, PW, PH, '#e2cfa8', 5, .08);
  x.strokeStyle = 'rgba(58,42,36,.28)'; x.lineWidth = 4;
  for (let i = 0; i < 14; i++) { x.beginPath(); x.moveTo(i * 160 + 40, 0); x.lineTo(i * 160 - 120, PH); x.stroke(); }
  for (let j = 1; j < 7; j++) { x.beginPath(); x.moveTo(0, j * 200); x.lineTo(PW, j * 200 + 10); x.stroke(); }
  // gutter drain along the back
  x.fillStyle = '#9a9a90'; x.fillRect(0, 60, PW, 70); x.strokeStyle = INK; x.lineWidth = 6; x.strokeRect(-10, 60, PW + 20, 70);
  for (let i = 0; i < 40; i++) { x.beginPath(); x.moveTo(i * 52, 64); x.lineTo(i * 52, 126); x.lineWidth = 3; x.stroke(); }
  return c;
}
export function coverCanvases() {
  const w = 2048, h = Math.round(2048 * .30 / .44), c = cv(w, h), x = c.getContext('2d'), m = cv(w, h), y = m.getContext('2d');
  x.fillStyle = '#9c2f27'; x.fillRect(0, 0, w, h);
  const R = mulberry(3);
  for (let i = 0; i < h; i += 3) { x.fillStyle = `rgba(0,0,0,${.05 + R() * .07})`; x.fillRect(0, i, w, 1.2); }
  for (let i = 0; i < w; i += 3) { x.fillStyle = `rgba(255,255,255,${.02 + R() * .04})`; x.fillRect(i, 0, 1.2, h); }
  y.fillStyle = 'rgb(0,235,0)'; y.fillRect(0, 0, w, h);
  const both = fn => { x.save(); fn(x, '#e6b656'); x.restore(); y.save(); fn(y, 'rgb(0,90,255)'); y.restore(); };
  both((k, col) => { k.strokeStyle = col; k.lineWidth = 10; k.strokeRect(90, 90, w - 180, h - 180); k.lineWidth = 4; k.strokeRect(120, 120, w - 240, h - 240); });
  both((k, col) => { k.fillStyle = col; k.textAlign = 'center'; k.font = '190px "Lilita One"'; k.fillText('Warung', w / 2, h * .42); k.font = '230px "Lilita One"'; k.fillText('Bang Jali', w / 2, h * .66); k.font = '80px Fredoka'; k.fillText('~ sebuah cerita khayalan ~', w / 2, h * .82); });
  return { c, m };
}

// Warung Bang Jali — paper pop-up sample (seblak s02–s04, 24.72 s)
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clamp, lerp, seg, ss, eio, eo, back, spring, mulberry, track } from './lib.js';
import * as A from './art.js';
import { cv, finishCut, INK } from './paper.js';
import { makeBook, texOf, PG } from './book.js';
import { cutMesh, mats, blobShadow, thread } from './cutmesh.js';
import { makePost } from './post.js';

const W = innerWidth || 1920, H = innerHeight || 1080;
const DUR = 24.72; window.DUR = DUR;
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'); ov.width = W; ov.height = H; const OX = ov.getContext('2d');
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(30, W / H, .004, 30);
const post = makePost(renderer, scene, cam, W, H);

await Promise.all(['600 40px Fredoka', '700 40px Fredoka', '40px "Lilita One"'].map(f => document.fonts.load(f, 'Aa')));
const DATA = await (await fetch('data.json')).json();
const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });

// ---------- room ----------
const hdr = await new RGBELoader().loadAsync('/core/assets/polyhaven/lythwood_lounge_2k.hdr'); hdr.mapping = THREE.EquirectangularReflectionMapping;
scene.environment = hdr; scene.background = hdr; scene.backgroundBlurriness = .25; scene.environmentIntensity = .75; scene.backgroundIntensity = .8;
scene.backgroundRotation.set(0, 2.3, 0); scene.environmentRotation.set(0, 2.3, 0);
const tl = new THREE.TextureLoader();
const wt = n => { const t = tl.load(`/core/assets/polyhaven/walnut_${n}.jpg`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 1.4); t.anisotropy = 12; return t; };
const wdiff = wt('diff'); wdiff.colorSpace = THREE.SRGBColorSpace;
const desk = new THREE.Mesh(new THREE.BoxGeometry(2.6, .04, 1.7), new THREE.MeshStandardMaterial({ map: wdiff, normalMap: wt('nor'), roughnessMap: wt('rough'), color: '#c9a88a', envMapIntensity: .8 }));
desk.position.set(0, -.02, .25); desk.receiveShadow = true; scene.add(desk);
const lamp = (await new GLTFLoader().loadAsync('/core/assets/polyhaven/desk_lamp_arm_01/desk_lamp_arm_01.gltf')).scene;
lamp.position.set(-.36, 0, .5); lamp.scale.setScalar(.55); lamp.rotation.y = -.76;
lamp.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; if (o.material.name.includes('light')) { o.material = o.material.clone(); o.material.emissive = new THREE.Color('#ffd9a0'); o.material.emissiveIntensity = 5; } } });
scene.add(lamp);
const sun = new THREE.DirectionalLight('#fff1dc', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); sun.shadow.bias = -.00008; sun.shadow.normalBias = .0003; sun.shadow.radius = 4;
Object.assign(sun.shadow.camera, { left: -.32, right: .32, top: .32, bottom: -.32, near: .1, far: 3 }); sun.position.set(-.3, .6, .8); sun.target.position.set(0, .05, .14); scene.add(sun, sun.target);


// ---------- book ----------
const book = makeBook(A.coverCanvases()); scene.add(book.root);
book.groundMat.map = texOf(A.groundPage()); book.backMat.map = texOf(A.backdrop());
book.groundMat.needsUpdate = book.backMat.needsUpdate = true;
const S = book.stage;
const EV = [];

// pop-up pieces: rise around their bottom edge, far ones first
const POPS = [];
function popper(item, x, z, t0, o = {}) {
  const g = new THREE.Group(); g.position.set(x, o.y || 0, z);
  const m = cutMesh(item, o); g.add(m); (o.parent || S).add(g);
  const r = { g, m, t0, sway: o.sway || 0, ph: x * 40 }; POPS.push(r); EV.push({ t: t0 + .12, type: 'pop', v: o.v ?? .6 }); return r;
}
const OPEN0 = .15, OPEN1 = 1.55;
const rise = z => 1.35 + z * 3.2;           // spine (z=0) first
popper(A.plant(.075, 3), -.18, .06, rise(.06), { sway: .02 });
const TENT = popper(A.tent(.17, .15), .07, .05, rise(.05));
popper(A.lpg(.032), .175, .1, rise(.1));
popper(A.table(.1, .045), .075, .125, rise(.125));
const STEAM = [0, 1, 2].map(i => popper(A.steam(.028, i + 1), .046 + i * .01, .124, rise(.125) + .15, { y: .04, sway: .12, v: .25 }));
popper(A.bench(.075, .026), -.15, .13, rise(.13));
popper(A.plant(.05, 8), .2, .2, rise(.2), { sway: .03 });

// flipping slat sign: front canvas → back canvas, n vertical slats, hinge through the middle
function slatSign(cF, cB, wm, n) {
  const hm = wm * cF.height / cF.width, g = new THREE.Group();
  const cB2 = cB;
  const tF = texOf(cF), tB = texOf(cB2), mF = mats(tF), mB = mats(tB), sl = [];
  for (let i = 0; i < n; i++) {
    const sg = new THREE.Group(), w = wm / n;
    const mk = (m, flip) => { const geo = new THREE.PlaneGeometry(w, hm); const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setX(k, (i + uv.getX(k)) / n); const me = new THREE.Mesh(geo, m.front); me.customDepthMaterial = m.depth; me.castShadow = true; me.receiveShadow = true; if (flip) me.rotation.x = Math.PI; return me; };
    sg.add(mk(mF, false), mk(mB, true)); sg.position.x = -wm / 2 + w * (i + .5); g.add(sg); sl.push(sg);
  }
  g.userData = { hm, set: (t, t0, d = .5) => sl.forEach((s, i) => { s.rotation.x = Math.PI * back(seg(t, t0 + i * .09, t0 + i * .09 + d), 1.2); }) };
  return g;
}
const signF = A.board(.13, .032, (x, w, h) => {
  x.fillStyle = '#f6c34a'; x.fillRect(0, 0, w, h);
  x.font = `800 ${h * .62}px "Lilita One"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#7a3e12'; x.fillText('GORENGAN', w / 2, h * .55);
});
const signB = A.board(.13, .032, (x, w, h) => {
  x.fillStyle = '#d8321f'; x.fillRect(0, 0, w, h);
  A.fit(x, 'SEBLAK BANG JALI', w * .9, h * .56, '800 #px "Lilita One"'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff6e0'; x.strokeStyle = INK; x.lineWidth = 8;
  x.strokeText('SEBLAK BANG JALI', w / 2, h * .56); x.fillText('SEBLAK BANG JALI', w / 2, h * .56);
});
const SIGN = slatSign(signF, signB, .13, 5); SIGN.position.set(0, .16, .004); TENT.g.add(SIGN);
EV.push(...[0, 1, 2, 3, 4].map(i => ({ t: 2.62 + i * .09, type: 'flip' })));

// ---------- characters ----------
function dyn(Wp, Hp, hm, basePx) {
  const c = cv(Wp, Hp), t = texOf(c), wm = hm * Wp / Hp;
  const geo = new THREE.PlaneGeometry(wm, hm); geo.translate(0, hm / 2 - hm * (Hp - basePx) / Hp, 0);
  const m = new THREE.MeshStandardMaterial({ map: t, alphaTest: .5, alphaToCoverage: true, roughness: .85, side: THREE.FrontSide });
  const bm = new THREE.MeshStandardMaterial({ color: '#efe8da', map: t, alphaTest: .5, roughness: .9, side: THREE.BackSide });
  bm.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb = vec3(.94,.91,.85);'); }; bm.customProgramCacheKey = () => 'dynback';
  const mesh = new THREE.Mesh(geo, m), bk = new THREE.Mesh(geo, bm); mesh.castShadow = true; mesh.receiveShadow = true;
  mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .5, side: THREE.DoubleSide });
  const root = new THREE.Group(), body = new THREE.Group(); body.add(mesh, bk); root.add(body);
  const art = cv(Wp, Hp);
  let key = '';
  return { root, body, c, t, art, wm, hm, px: hm / Hp, redraw(k, fn) { if (k === key) return; key = k; const a = art.getContext('2d'); a.clearRect(0, 0, Wp, Hp); fn(a); const f = finishCut(art, 16); const x = c.getContext('2d'); x.clearRect(0, 0, Wp, Hp); x.drawImage(f, 0, 0); t.needsUpdate = true; } };
}
const keyOf = p => JSON.stringify(p, (k, v) => typeof v === 'number' ? Math.round(v * 30) / 30 : v);
const JH = .054, UH = .047;
const jali = dyn(A.J.W, A.J.H, JH * A.J.H / (A.J.base - 90), A.J.base); S.add(jali.root);
const lu = dyn(A.U.W, A.U.H, UH * A.U.H / (A.U.base - 70), A.U.base); S.add(lu.root);
const jShadow = blobShadow(.018, .45), uShadow = blobShadow(.016, .45); S.add(jShadow, uShadow);

// tahu narrator: the channel mascot as a cut-out standing at the page's front corner
const EXPR = ['01_normal_confident', '13_shocked', '02_happy', '17_smug', '03_laughing_hard'];
const TI = {}; for (const e of EXPR) TI[e] = [await img(`img/${e}__nomouth.png`), await img(`img/${e}__mouth.png`)];
const tahu = dyn(640, 640, .05, 585); S.add(tahu.root); const tShadow = blobShadow(.018, .45); S.add(tShadow);
function drawTahu(x, e, m) {
  const [base, mo] = TI[e]; x.drawImage(base, 0, 0);
  const k = [1, 1.25, 1.5, 1.8][m] || 1, cx = 313, cy = 400;
  x.save(); x.translate(cx, cy); x.scale(1 + (k - 1) * .25, k); x.translate(-cx, -cy); x.drawImage(mo, 0, 0); x.restore();
}

// ---------- boxes of kerupuk ----------
const BOX = [], RB = mulberry(77);
for (let i = 0; i < 30; i++) {
  const layer = i < 14 ? 0 : i < 24 ? 1 : 2, col = layer === 0 ? i : layer === 1 ? i - 14 : i - 24;
  const bx = .09 + (col % 5) * .027 + layer * .012 + (RB() - .5) * .006, bz = .19 + Math.floor(col / 5) * .03 + (RB() - .5) * .008;
  const g = new THREE.Group(); g.add(cutMesh(A.kardus(.028, .021, i + 1))); S.add(g);
  const tLand = 5.85 + i * .058 + RB() * .06;
  BOX.push({ g, bx, bz, by: layer * .0185, tLand, spin: (RB() - .5) * 5, ry: (RB() - .5) * .5 });
  EV.push({ t: tLand, type: 'thump', v: .35 + RB() * .3 });
}

// ---------- kontrak card on strings ----------
const kontrak = new THREE.Group();
{
  const c = A.board(.07, .05, (x, w, h) => {
    x.fillStyle = '#fff8e6'; x.fillRect(0, 0, w, h);
    x.textAlign = 'center'; x.fillStyle = '#c0392b'; x.font = `800 ${h * .16}px "Lilita One"`; x.fillText('KONTRAK', w / 2, h * .2);
    x.fillStyle = INK; x.font = `800 ${h * .2}px "Lilita One"`; x.fillText('100 HARI', w / 2, h * .42);
    x.textAlign = 'left'; x.font = `600 ${h * .085}px Fredoka`;
    ['✔ seblak tiap hari, gratis', '✘ makan yang laen = batal', '★ Rp50.000 / hari'].forEach((s, i) => x.fillText(s, w * .08, h * (.6 + i * .13)));
    x.strokeStyle = '#c0392b'; x.lineWidth = 6; x.beginPath(); x.moveTo(w * .6, h * .95); x.quadraticCurveTo(w * .75, h * .85, w * .92, h * .93); x.stroke();
  });
  const m = cutMesh({ c, w: c.width / (A.PPM * 1.6), h: c.height / (A.PPM * 1.6), ax: .5, ay: 0 });
  kontrak.add(m);
  for (const dx of [-.028, .028]) { const th = thread(.2); th.position.set(dx, -.002, -.0005); kontrak.add(th); }
}
S.add(kontrak); EV.push({ t: 13.05, type: 'string' });

// ---------- sum sign (slats) ----------
const sumF = A.board(.11, .034, (x, w, h) => { x.fillStyle = '#fff2c2'; x.fillRect(0, 0, w, h); A.fit(x, 'Rp50.000 × 100', w * .9, h * .46, '800 #px "Lilita One"'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = INK; x.fillText('Rp50.000 × 100', w / 2, h * .54); });
const sumB = A.board(.11, .034, (x, w, h) => { x.fillStyle = '#2e9e5b'; x.fillRect(0, 0, w, h); A.fit(x, '= Rp5.000.000', w * .9, h * .5, '800 #px "Lilita One"'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff6e0'; x.strokeStyle = INK; x.lineWidth = 8; x.strokeText('= Rp5.000.000', w / 2, h * .54); x.fillText('= Rp5.000.000', w / 2, h * .54); });
const SUM = slatSign(sumF, sumB, .11, 6); const sumG = new THREE.Group(); sumG.add(SUM);
for (const dx of [-.045, .045]) { const th = thread(.2); th.position.set(dx, SUM.userData.hm / 2 - .001, -.0006); sumG.add(th); }
S.add(sumG); EV.push({ t: 18.95, type: 'string' }); EV.push(...[0, 1, 2, 3, 4, 5].map(i => ({ t: 20.62 + i * .09, type: 'flip' })));

// ---------- timing helpers ----------
const mouthAt = t => DATA.mouth[Math.max(0, Math.min(DATA.mouth.length - 1, Math.round(t * 30)))] || 0;
const talking = t => (t < 8.04 || t >= 18.72) ? 'tahu' : 'jali';
const blinkAt = (t, s) => { const p = (t + s) % 3.7; return p < .12 ? 1 : 0; };
const JX = -.02, JZ = .17, UZ = .178;

// Jali pose over time (keyed, eased)
const jArm = track([[0, [.12, -.12, 0]], [2.2, [.12, -.12, 0]], [2.6, [1.05, -1.0, -.4]], [3.5, [1.0, -1.0, -.4]], [3.9, [.3, -.25, 0]], [5.8, [.3, -.25, 0]], [6.1, [2.4, -2.4, .3]], [7.9, [2.3, -2.3, .3]], [8.3, [.15, -.2, 0]],
  [9.7, [.2, -.2, 0]], [10.1, [1.15, -.2, -1.0]], [12.5, [1.15, -.2, -1.0]], [12.9, [.5, -.3, 0]], [13.2, [.8, -.3, 0]], [15.4, [.8, -.3, 0]], [15.7, [.3, -1.1, -.5]], [17.1, [.3, -1.1, -.5]], [17.35, [2.6, -.2, 0]], [18.4, [2.6, -.2, 0]], [18.8, [.2, -.2, 0]],
  [21.6, [.2, -.2, 0]], [22.2, [1.25, -.2, 0]], [24.72, [1.25, -.2, 0]]]);
function jaliPose(t) {
  const [aL, aR, eL] = jArm(t);
  const p = { armL: aL, armR: aR, elbowL: eL, blink: blinkAt(t, .3), brow: 'flat', look: [-.6, 0], mouth: talking(t) === 'jali' ? mouthAt(t) : 0 };
  if (t > 2.3 && t < 3.9) { p.eyes = 'happy'; p.grin = true; }
  if (t > 5.6 && t < 8.2) { p.eyes = 'wide'; p.brow = 'worry'; p.look = [0, -1]; p.mouth = Math.max(p.mouth, 2); }
  if (t > 10.0 && t < 12.6) p.bowl = true;
  if (t > 11.7 && t < 12.5) { p.eyes = 'happy'; }
  if (t > 12.7 && t < 17.2) p.brow = 'sly';
  if (t > 17.2 && t < 18.6) { p.pointL = true; p.brow = 'up'; }
  if (t > 21.5) { p.grin = p.mouth === 0; p.brow = 'up'; p.eyes = t > 23.2 ? 'happy' : undefined; }
  p.bob = talking(t) === 'jali' ? -Math.abs(Math.sin(t * 9)) * 6 * (p.mouth > 0) : 0;
  if (t > 22.5) { const sk = Math.sin((t - 22.5) * 18) * .07 * (1 - seg(t, 23.6, 24.2)); p.armL += sk; }
  return p;
}
// Lu: pops in at the left, walks to stand before Jali, steps in for the handshake
const UX0 = -.19, UX1 = -.105;
function luState(t) {
  const w = seg(t, 8.6, 10.3), w2 = seg(t, 21.55, 22.2);
  const p = { blink: blinkAt(t, 1.1), look: [.6, 0], brow: 'flat', armL: .1, armR: -.1, mouth: 0 };
  p.walk = (w * .085 + w2 * .02) / .02 * Math.PI; p.stride = (w > 0 && w < 1) || (w2 > 0 && w2 < 1) ? 1 : 0;
  if (t > 10.4 && t < 12.6) { p.eyes = 'wide'; p.brow = 'up'; }
  if (t > 12.6 && t < 18.7) { p.brow = 'worry'; p.look = [.6, -.4]; }
  if (t > 18.7 && t < 21.4) { p.eyes = 'wide'; p.mouth = 1; }
  const hs = seg(t, 21.9, 22.5);
  p.armR = lerp(-.1, -1.3, eio(hs));
  if (t > 22.5) { p.armR += Math.sin((t - 22.5) * 18) * .07 * (1 - seg(t, 23.6, 24.2)); p.grin = true; }
  let x = lerp(UX0, UX1, w), y = 0;
  // handshake: step so the hands meet
  if (t > 21.5) {
    const jp = jaliPose(Math.min(t, 24.6)), jh = A.jaliHand({ ...jp, armL: 1.25, elbowL: 0, bob: 0 }), uh = A.luHand({ armR: -1.3 });
    const jhx = JX + (jh[0] - A.J.W / 2) * jali.px, uhx = (uh[0] - A.U.W / 2) * lu.px;
    x = lerp(UX1, jhx - uhx + .002, ss(w2));
  }
  y = Math.abs(Math.sin(p.walk)) * .0012 * p.stride;
  const k = back(seg(t, 8.05, 8.45), 1.6);
  return { p, x, y, k };
}

// tahu: hop on big beats
function tahuState(t) {
  let e = '01_normal_confident';
  if (t > 5.6 && t < 8.04) e = '13_shocked'; else if (t >= 8.04 && t < 18.72) e = '02_happy'; else if (t >= 18.72 && t < 21.5) e = '17_smug'; else if (t >= 21.5) e = '03_laughing_hard';
  const m = talking(t) === 'tahu' ? Math.min(3, mouthAt(t)) : 0;
  const hop = (t0, d = .45, h = .014) => { const u = seg(t, t0, t0 + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) * h : 0; };
  const y = hop(5.75) + hop(21.2, .5, .018) + hop(23.95, .4, .01);
  const tx = lerp(.17, .03, ss(seg(t, 21.2, 21.7)));
  return { e, m, y, x: tx, z: lerp(.262, .195, ss(seg(t, 21.2, 21.7))) };
}

// ---------- camera (key lists; a new list = a hard cut) ----------
const SHOTS = [
  [0, track([[0, [.03, .42, .82, 0, .05, .13, 30, 1.6]], [2.35, [.04, .30, .66, .01, .05, .14, 30, 1.6]]])],
  [2.35, track([[2.35, [.03, .095, .43, .055, .12, .06, 30, 3.5]], [5.05, [.045, .10, .35, .06, .12, .07, 30, 3.5]]])],
  [5.05, track([[5.05, [.13, .085, .52, .09, .05, .17, 30, 2.2]], [8.04, [.09, .30, .64, .06, .035, .16, 30, 2.2]]])],
  [8.04, track([[8.04, [-.2, .05, .43, -.18, .035, .16, 30, 4.5]], [10.3, [-.11, .05, .40, -.09, .035, .17, 30, 4.5]], [12.7, [-.075, .05, .38, -.06, .04, .17, 30, 4.5]]])],
  [12.7, track([[12.7, [.02, .066, .40, .01, .058, .155, 30, 4]], [15.45, [.015, .064, .37, .008, .055, .155, 30, 4]]])],
  [15.45, track([[15.45, [-.03, .058, .30, -.024, .055, .17, 30, 7]], [18.72, [-.024, .056, .255, -.022, .056, .17, 30, 7]]])],
  [18.72, track([[18.72, [-.05, .15, .50, -.03, .06, .14, 30, 2.6]], [21.5, [-.04, .17, .56, -.02, .055, .14, 30, 2.6]]])],
  [21.5, track([[21.5, [-.035, .05, .35, -.035, .035, .19, 30, 4.5]], [24.72, [-.02, .058, .40, -.025, .04, .19, 30, 4.5]]])],
];
const shotAt = t => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s[1](t); };

// ---------- HUD ----------
const SUBS = [
  [0.35, 2.35, 'Ceritanye, Bang Jali banting setir'], [2.35, 3.6, 'dari gorengan ke seblak.'], [3.6, 5.6, 'Masalahnye, die salah order.'], [5.7, 8.1, 'Kerupuk tiga ratus bungkus.'],
  [8.3, 10.93, 'Gini aje. Lu makan seblak aye'], [10.93, 12.7, 'tiap hari, gratis.'], [12.7, 15.45, 'Asal seratus hari kagak makan nyang laen,'], [15.45, 17.25, 'aye bayar lima puluh rebu sehari.'], [17.25, 19.0, 'Buat konten!'],
  [19.0, 21.58, 'Lima puluh rebu kali seratus, lima juta.'], [21.58, 24.6, 'Lu jabat tangannye sebelum die berubah pikiran.'],
];
window.TEXTS = t => SUBS.filter(s => t >= s[0] && t < s[1]).map((s, i) => ({ id: 'sub' + SUBS.indexOf(s), text: s[2], x0: 300, y0: H - 130, x1: W - 300, y1: H - 50 }));
function drawHUD(t) {
  OX.clearRect(0, 0, W, H);
  // KHAYALAN tag (paper label)
  OX.save(); OX.translate(70, 60); OX.rotate(-.04);
  OX.fillStyle = '#fffdf7'; OX.beginPath(); OX.roundRect(-10, -8, 250, 66, 14); OX.fill();
  OX.fillStyle = '#e8502e'; OX.beginPath(); OX.roundRect(0, 0, 230, 50, 10); OX.fill(); OX.lineWidth = 5; OX.strokeStyle = INK; OX.stroke();
  OX.font = '700 30px Fredoka'; OX.fillStyle = '#fff6e0'; OX.textAlign = 'center'; OX.textBaseline = 'middle'; OX.fillText('KHAYALAN', 115, 27); OX.restore();
  // subtitles
  const s = SUBS.find(s => t >= s[0] && t < s[1]);
  if (s) {
    const a = Math.min(seg(t, s[0], s[0] + .12), 1 - seg(t, s[1] - .1, s[1]));
    OX.save(); OX.globalAlpha = a; OX.font = '600 46px Fredoka'; OX.textAlign = 'center'; OX.textBaseline = 'alphabetic'; OX.lineJoin = 'round';
    OX.shadowColor = 'rgba(0,0,0,.35)'; OX.shadowBlur = 10; OX.shadowOffsetY = 3; OX.lineWidth = 11; OX.strokeStyle = '#3a2a24'; OX.strokeText(s[2], W / 2, H - 70);
    OX.shadowColor = 'transparent'; OX.fillStyle = '#fff6e0'; OX.fillText(s[2], W / 2, H - 70); OX.restore();
  }
  // action word: Rp5.000.000!
  const u = seg(t, 20.7, 21.0), v = 1 - seg(t, 21.9, 22.15);
  if (u > 0 && v > 0) {
    const k = back(u, 2.2) * v; OX.save(); OX.translate(W * .64, H * .34); OX.rotate(-.06); OX.scale(k, k);
    for (let i = 0; i < 16; i++) { OX.rotate(Math.PI / 8); OX.fillStyle = i % 2 ? 'rgba(255,214,90,.55)' : 'rgba(255,255,255,.35)'; OX.beginPath(); OX.moveTo(0, 0); OX.lineTo(520, -40); OX.lineTo(520, 40); OX.fill(); }
    OX.font = 'italic 150px "Lilita One"'; OX.textAlign = 'center'; OX.textBaseline = 'middle'; OX.lineJoin = 'round';
    const g = OX.createLinearGradient(0, -70, 0, 70); g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#f0a020');
    OX.lineWidth = 34; OX.strokeStyle = '#fffdf7'; OX.strokeText('Rp5 JUTA!', 0, 0); OX.lineWidth = 16; OX.strokeStyle = INK; OX.strokeText('Rp5 JUTA!', 0, 0); OX.fillStyle = g; OX.fillText('Rp5 JUTA!', 0, 0); OX.restore();
  }
}

// walk steps for sound
for (let k = 1; k <= 8; k++) EV.push({ t: 8.6 + k * (1.7 / 8.5), type: 'step' });
EV.push({ t: OPEN0, type: 'creak' }, { t: OPEN1 - .05, type: 'boardthump' }, { t: 8.12, type: 'pop', v: .7 }, { t: 22.5, type: 'puff' }, { t: 21.7, type: 'hop' }, { t: 5.9, type: 'hop' });
for (const sh of SHOTS.slice(1)) EV.push({ t: sh[0], type: 'swish', v: .35 });
EV.sort((a, b) => a.t - b.t); window.EV = EV;

// ---------- render ----------
window.render = t => {
  book.setOpen(Math.PI / 2 * eio(seg(t, OPEN0, OPEN1)));
  for (const r of POPS) {
    const k = back(seg(t, r.t0, r.t0 + .45), 1.7);
    r.g.visible = k > .002; r.g.rotation.x = -(Math.PI / 2) * (1 - k); r.g.rotation.z = r.sway * Math.sin(t * 2.1 + r.ph) * k;
  }
  for (const s of STEAM) s.g.position.y = .04 + (t * .004 + s.ph * .001) % .006;
  SIGN.userData.set(t, 2.62, .55);

  // Jali
  const jk = back(seg(t, rise(JZ), rise(JZ) + .45), 1.7);
  const jp = jaliPose(t); jali.redraw(keyOf(jp), x => A.drawJali(x, jp));
  jali.root.position.set(JX, 0, JZ); jali.root.rotation.x = -(Math.PI / 2) * (1 - jk); jali.root.visible = jk > .002;
  const jsq = 1 + (t > 5.6 && t < 6.0 ? Math.sin(seg(t, 5.6, 6.0) * Math.PI) * .06 : 0);
  jali.body.scale.set(1 / Math.sqrt(jsq), jsq, 1);
  jShadow.position.set(JX, .0004, JZ + .002); jShadow.visible = jk > .9;

  // Lu
  const L = luState(t); lu.redraw(keyOf(L.p), x => A.drawLu(x, L.p));
  lu.root.position.set(L.x, L.y, UZ); lu.root.rotation.x = -(Math.PI / 2) * (1 - L.k); lu.root.visible = L.k > .002;
  uShadow.position.set(L.x, .0004, UZ + .002); uShadow.visible = L.k > .9;

  // tahu
  const T = tahuState(t), tk = back(seg(t, rise(.26) - .1, rise(.26) + .35), 1.7);
  tahu.redraw(T.e + T.m, x => drawTahu(x, T.e, T.m));
  tahu.root.position.set(T.x, T.y, T.z); tahu.root.rotation.x = -(Math.PI / 2) * (1 - tk); tahu.root.visible = tk > .002;
  const sq = T.y > 0 ? 1.06 : (1 - Math.max(0, Math.sin(t * 8)) * .015 * (T.m > 0));
  tahu.body.scale.set(1 / Math.sqrt(sq), sq, 1);
  tShadow.position.set(T.x, .0004, T.z + .002); tShadow.visible = tk > .9; tShadow.scale.setScalar(1 - T.y * 20);

  // boxes: fall from above, tumble, land with squash
  for (const b of BOX) {
    const tf = b.tLand - .55, u = seg(t, tf, b.tLand);
    b.g.visible = t >= tf;
    const y = b.by + (1 - u * u) * .22, sqz = t > b.tLand ? 1 - Math.sin(seg(t, b.tLand, b.tLand + .18) * Math.PI) * .18 : 1;
    b.g.position.set(b.bx, y, b.bz); b.g.rotation.set(0, b.ry * u, b.spin * (1 - u)); b.g.scale.set(1 + (1 - sqz) * .5, sqz, 1);
  }
  // kontrak drops on strings and swings
  const kd = seg(t, 12.95, 14.2); kontrak.visible = t > 12.95;
  kontrak.position.set(.04, lerp(.32, .118, spring(kd * 1.2, 6, .3)) + ss(seg(t, 18.5, 19.2)) * .3, .145); kontrak.rotation.z = Math.sin((t - 12.95) * 3.2) * .06 * (1 - seg(t, 13.5, 16.5));
  // sum sign
  const sd = seg(t, 18.85, 19.9); sumG.visible = t > 18.85 && t < 21.6;
  sumG.position.set(-.06, lerp(.34, .105, spring(sd * 1.2, 6, .3)) + seg(t, 21.2, 21.6) * .25, .13); sumG.rotation.z = Math.sin((t - 18.85) * 3) * .05 * (1 - seg(t, 19.5, 21));
  SUM.userData.set(t, 20.62, .5);

  // camera
  const c = shotAt(t);
  cam.position.set(c[0], c[1], c[2]); cam.fov = c[6]; cam.lookAt(c[3], c[4], c[5]); cam.updateProjectionMatrix();
  post.dof.focus = Math.hypot(c[0] - c[3], c[1] - c[4], c[2] - c[5]); post.dof.aper = c[7]; post.dof.maxCoc = 12;
  post.vig.uniforms.warm.value = .05; post.vig.uniforms.fade.value = Math.min(1, t / .25 + .2) * (1 - seg(t, DUR - .3, DUR) * .0);
  post.bloom.strength = .06;
  post.composer.render();
  drawHUD(t);
};
window.READY = true;

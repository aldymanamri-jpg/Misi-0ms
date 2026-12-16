// Maskot Ruang Editor: kucing pixel art (dipakai ulang di semua episode)
// Membutuhkan fungsi global lerp(a,b,t). drawCat(pose, p, tailPhase) menggambar ke kanvas `spr` (72x72).
// ===== Kucing pixel art =====
// Digambar di kanvas kecil 72x72, dipertajam (alpha di-threshold + outline), lalu diperbesar 3x tanpa smoothing.
const SP = 72, SCALE = 3;
const spr = document.createElement('canvas'); spr.width = SP; spr.height = SP;
const sx = spr.getContext('2d');
const C = { fur: '#f2a65a', dark: '#c8743a', belly: '#fff1dc', pink: '#f7a1b5', eye: '#79d98a', ink: '#1a1530', collar: '#4f7cff', bell: '#ffd34d' };

function ell(x, y, rx, ry, col) { sx.fillStyle = col; sx.beginPath(); sx.ellipse(x, y, rx, ry, 0, 0, 7); sx.fill(); }
function tri(a, b, c, col) { sx.fillStyle = col; sx.beginPath(); sx.moveTo(...a); sx.lineTo(...b); sx.lineTo(...c); sx.closePath(); sx.fill(); }
function limb(x1, y1, x2, y2, w, col) { sx.strokeStyle = col; sx.lineWidth = w; sx.lineCap = 'round'; sx.beginPath(); sx.moveTo(x1, y1); sx.lineTo(x2, y2); sx.stroke(); }

// pose: 'push' | 'watch' | 'shock' | 'smug' ; p = parameter animasi
function drawCat(pose, p, tailPhase) {
  sx.clearRect(0, 0, SP, SP);
  const puff = pose === 'shock' ? 1.12 : 1;
  const bob = pose === 'shock' ? -3 : 0;
  // ekor
  const tw = Math.sin(tailPhase) * 5;
  sx.strokeStyle = C.fur; sx.lineWidth = 6; sx.lineCap = 'round';
  sx.beginPath(); sx.moveTo(54, 64); sx.quadraticCurveTo(70, 58, 64 + tw * 0.4, 38 + (pose === 'shock' ? -8 : 0)); sx.stroke();
  sx.strokeStyle = C.dark; sx.lineWidth = 6;
  sx.beginPath(); sx.moveTo(64 + tw * 0.4, 42 + (pose === 'shock' ? -8 : 0)); sx.lineTo(64 + tw * 0.4, 38 + (pose === 'shock' ? -8 : 0)); sx.stroke();
  // badan
  ell(44, 54 + bob, 17 * puff, 15 * puff, C.fur);
  ell(38, 57 + bob, 9, 10, C.belly);
  sx.fillStyle = C.dark; sx.fillRect(50, 44 + bob, 6, 2); sx.fillRect(52, 50 + bob, 6, 2); sx.fillRect(52, 56 + bob, 5, 2);
  // kaki belakang & depan
  ell(55, 67, 7, 4, C.fur);
  if (pose !== 'push') { ell(36, 68, 4.5, 3.5, C.belly); }
  ell(45, 68, 4.5, 3.5, C.belly);
  // kepala
  const hx = pose === 'watch' ? 31 : 34, hy = (pose === 'watch' ? 31 : 28) + bob;
  // telinga (menempel ke belakang saat kaget)
  if (pose === 'shock') {
    tri([hx - 14, hy - 6], [hx - 22, hy - 12], [hx - 6, hy - 11], C.fur);
    tri([hx + 8, hy - 11], [hx + 22, hy - 13], [hx + 14, hy - 4], C.fur);
  } else {
    tri([hx - 14, hy - 5], [hx - 13, hy - 20], [hx - 3, hy - 12], C.fur);
    tri([hx + 4, hy - 12], [hx + 14, hy - 20], [hx + 15, hy - 4], C.fur);
    tri([hx - 12, hy - 7], [hx - 11.5, hy - 15], [hx - 6, hy - 11], C.pink);
    tri([hx + 7, hy - 11], [hx + 12.5, hy - 15], [hx + 13, hy - 7], C.pink);
  }
  ell(hx, hy, 16, 13.5, C.fur);
  sx.fillStyle = C.dark; sx.fillRect(hx - 4, hy - 13, 2, 5); sx.fillRect(hx, hy - 13, 2, 6); sx.fillRect(hx + 4, hy - 13, 2, 5);
  ell(hx, hy + 6, 8, 5.5, C.belly);
  // kalung + lonceng
  sx.fillStyle = C.collar; sx.fillRect(hx - 9, hy + 12, 20, 3);
  ell(hx + 1, hy + 17, 2.6, 2.6, C.bell);
  // mata
  sx.fillStyle = C.ink;
  if (pose === 'smug') {
    sx.fillRect(hx - 9, hy - 1, 5, 2); sx.fillRect(hx - 10, hy - 2, 2, 1);
    sx.fillRect(hx + 4, hy - 1, 5, 2); sx.fillRect(hx + 8, hy - 2, 2, 1);
  } else if (pose === 'shock') {
    ell(hx - 6, hy - 1, 4.5, 5, '#fff'); ell(hx + 6, hy - 1, 4.5, 5, '#fff');
    ell(hx - 6, hy, 1.6, 1.6, C.ink); ell(hx + 6, hy, 1.6, 1.6, C.ink);
  } else {
    const lx = pose === 'watch' ? -1.5 : -1, ly = pose === 'watch' ? 1.2 : 0;
    ell(hx - 6, hy - 1, 3.4, 4, C.eye); ell(hx + 6, hy - 1, 3.4, 4, C.eye);
    sx.fillStyle = C.ink; sx.fillRect(hx - 7 + lx, hy - 3 + ly, 2, 4); sx.fillRect(hx + 5 + lx, hy - 3 + ly, 2, 4);
    sx.fillStyle = '#fff'; sx.fillRect(hx - 5, hy - 4, 1, 1); sx.fillRect(hx + 7, hy - 4, 1, 1);
  }
  // hidung & mulut
  tri([hx - 2, hy + 3], [hx + 2, hy + 3], [hx, hy + 5], C.pink);
  sx.fillStyle = C.ink;
  if (pose === 'shock') { ell(hx, hy + 8, 2.2, 2.6, C.ink); }
  else if (pose === 'smug') { sx.fillRect(hx - 3, hy + 7, 2, 1); sx.fillRect(hx - 1, hy + 6, 2, 1); sx.fillRect(hx + 1, hy + 7, 2, 1); }
  else { sx.fillRect(hx - 2, hy + 6, 1, 1); sx.fillRect(hx + 1, hy + 6, 1, 1); }
  // pipi merah muda
  ell(hx - 11, hy + 4, 2.2, 1.4, 'rgba(255,140,160,0.9)'); ell(hx + 11, hy + 4, 2.2, 1.4, 'rgba(255,140,160,0.9)');
  // tangan
  if (pose === 'push') {
    const px = lerp(22, 4, p); // ujung kaki depan memanjang ke kiri
    limb(36, 50, px + 2, 62, 5.5, C.fur); ell(px, 62, 3.5, 3, C.belly);
  } else if (pose === 'shock') {
    limb(32, 46 + bob, 18, 30 + bob, 5, C.fur); ell(17, 28 + bob, 3.2, 3.2, C.belly);
    limb(54, 46 + bob, 66, 30 + bob, 5, C.fur); ell(67, 28 + bob, 3.2, 3.2, C.belly);
  } else if (pose === 'watch') {
    limb(36, 52, 26, 64, 5, C.fur); ell(25, 65, 3.5, 3, C.belly);
  } else {
    ell(36, 68, 4.5, 3.5, C.belly);
  }
  // pertajam: threshold alpha + outline gelap 1px
  const im = sx.getImageData(0, 0, SP, SP), d = im.data;
  const solid = new Uint8Array(SP * SP);
  for (let i = 0; i < SP * SP; i++) { if (d[i * 4 + 3] >= 110) { d[i * 4 + 3] = 255; solid[i] = 1; } else d[i * 4 + 3] = 0; }
  for (let y = 0; y < SP; y++) for (let x = 0; x < SP; x++) {
    const i = y * SP + x; if (solid[i]) continue;
    if ((x > 0 && solid[i - 1]) || (x < SP - 1 && solid[i + 1]) || (y > 0 && solid[i - SP]) || (y < SP - 1 && solid[i + SP])) {
      d[i * 4] = 0x1a; d[i * 4 + 1] = 0x15; d[i * 4 + 2] = 0x30; d[i * 4 + 3] = 255;
    }
  }
  sx.putImageData(im, 0, 0);
}


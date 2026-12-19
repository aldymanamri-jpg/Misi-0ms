// Elemen bersama seri Ruang Editor: ruangan, judul, timeline, CTA, maskot.
// Butuh global: W, H, TOTAL, lerp, rng, ctx, dan lib/cat.js.
const FONT = 'Inter, "DejaVu Sans", sans-serif', MONO = '"JetBrains Mono", "DejaVu Sans Mono", monospace';
const CAT_X = 505, DESK_Y = 700;
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
// ---------- Latar: ruang editor malam ----------
const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
(function () {
  const g = bg.getContext('2d');
  let gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#120c2a'); gr.addColorStop(0.55, '#1c1442'); gr.addColorStop(1, '#0a0718');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // panel akustik di dinding
  for (let y = 250; y < 640; y += 62) for (let x = 14; x < W; x += 62) {
    g.fillStyle = ((x + y) / 62) % 2 < 1 ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.02)';
    g.beginPath(); g.roundRect(x, y, 54, 54, 6); g.fill();
  }
  // lampu LED neon di dinding
  const neon = g.createLinearGradient(0, 0, W, 0);
  neon.addColorStop(0, '#ff4fd8'); neon.addColorStop(0.5, '#7a5cff'); neon.addColorStop(1, '#22d3ee');
  g.save(); g.shadowColor = '#a855f7'; g.shadowBlur = 30; g.fillStyle = neon; g.fillRect(0, 238, W, 5); g.restore();
  // meja
  gr = g.createLinearGradient(0, DESK_Y, 0, DESK_Y + 30);
  gr.addColorStop(0, '#3a2f5c'); gr.addColorStop(1, '#221a3d');
  g.fillStyle = gr; g.fillRect(0, DESK_Y, W, 30);
  g.fillStyle = '#5b4c8a'; g.fillRect(0, DESK_Y, W, 3);
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, DESK_Y + 30, W, 14);
  // tanaman kecil di kiri
  g.fillStyle = '#6b4a8a'; g.beginPath(); g.roundRect(24, DESK_Y - 52, 40, 52, 6); g.fill();
  g.fillStyle = '#3fbf7f';
  for (const [x, y, a] of [[44, DESK_Y - 70, -0.5], [36, DESK_Y - 62, -1.1], [52, DESK_Y - 64, 0.5], [44, DESK_Y - 82, 0]]) {
    g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, 7, 20, 0, 0, 7); g.fill(); g.restore();
  }
  // kaki monitor
  g.fillStyle = '#2b2448'; g.fillRect(262, 640, 36, 52); g.beginPath(); g.roundRect(210, 688, 140, 12, 5); g.fill();
  // keyboard
  g.fillStyle = '#2b2448'; g.beginPath(); g.roundRect(150, DESK_Y + 6, 260, 16, 5); g.fill();
  g.fillStyle = 'rgba(160,140,255,0.35)';
  for (let i = 0; i < 18; i++) g.fillRect(160 + i * 14, DESK_Y + 10, 10, 3);
  // vinyet
  const vg = g.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 900);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
})();


function drawHeader(EPISODE, JUDUL, SUBJUDUL) {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  // lencana seri
  ctx.font = `800 17px ${FONT}`;
  const badge = `TANTANGAN 0 ms  •  #${EPISODE}`, bw = ctx.measureText(badge).width + 36;
  rr(W / 2 - bw / 2, 70, bw, 34, 17);
  const bgr = ctx.createLinearGradient(W / 2 - bw / 2, 0, W / 2 + bw / 2, 0); bgr.addColorStop(0, '#ff4fd8'); bgr.addColorStop(1, '#7a5cff');
  ctx.fillStyle = bgr; ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillText(badge, W / 2, 88);
  // judul
  ctx.font = `800 40px ${FONT}`; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineJoin = 'round'; ctx.strokeText(JUDUL, W / 2, 150); ctx.lineJoin = 'miter'; ctx.fillStyle = '#fff'; ctx.fillText(JUDUL, W / 2, 150);
  ctx.font = `700 20px ${FONT}`; ctx.fillStyle = '#ffd34d'; ctx.fillText(SUBJUDUL, W / 2, 196);

}

function drawTimeline(f) {
  // timeline ala editor video (generik)
  const tx = 60, ty = 968, tw = 600;
  rr(tx, ty, tw, 92, 12); ctx.fillStyle = 'rgba(12,10,28,0.9)'; ctx.fill();
  ctx.strokeStyle = 'rgba(160,140,255,0.25)'; ctx.lineWidth = 1.5; ctx.stroke();
  // penggaris
  ctx.fillStyle = 'rgba(200,190,255,0.35)'; ctx.font = `600 11px ${FONT}`; ctx.textAlign = 'center';
  for (let s = 0; s <= 10; s++) { const x = tx + 16 + s / 10 * (tw - 32); ctx.fillRect(x, ty + 8, 1, 8); if (s % 2 === 0) { ctx.textAlign = s === 0 ? 'left' : s === 10 ? 'right' : 'center'; ctx.fillText(`00:${String(s).padStart(2, '0')}`, x, ty + 24); } }
  ctx.textAlign = 'center';
  // klip
  const clips = [[0, .22, '#7a5cff'], [.22, .51, '#ff4fd8'], [.51, .77, '#22d3ee'], [.77, 1, '#f59e0b']];
  for (const [a, b, c] of clips) { rr(tx + 16 + a * (tw - 32) + 1, ty + 34, (b - a) * (tw - 32) - 2, 22, 5); ctx.fillStyle = c; ctx.globalAlpha = 0.75; ctx.fill(); ctx.globalAlpha = 1; }
  rr(tx + 16, ty + 62, (tw - 32), 18, 5); ctx.fillStyle = 'rgba(74,222,128,0.35)'; ctx.fill();
  ctx.strokeStyle = 'rgba(74,222,128,0.8)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 0; i <= 140; i++) { const x = tx + 16 + i / 140 * (tw - 32), a = Math.abs(Math.sin(i * 1.7) * Math.sin(i * 0.31)) * 7 + 1; ctx.moveTo(x, ty + 71 - a); ctx.lineTo(x, ty + 71 + a); }
  ctx.stroke();
  // playhead
  const phx = tx + 16 + (f / (TOTAL - 1)) * (tw - 32);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(phx - 1.5, ty + 28, 3, 58);
  ctx.beginPath(); ctx.moveTo(phx - 7, ty + 26); ctx.lineTo(phx + 7, ty + 26); ctx.lineTo(phx, ty + 34); ctx.fill();

}

function drawCTA(CTA, AKUN) {
  // CTA & watermark
  ctx.textAlign = 'center';
  ctx.font = `800 21px ${FONT}`;
  const cw = ctx.measureText(CTA).width + 44;
  rr(W / 2 - cw / 2, 1090, cw, 46, 23); ctx.fillStyle = '#ffd34d'; ctx.fill();
  ctx.fillStyle = '#1a1530'; ctx.fillText(CTA, W / 2, 1114);
  ctx.font = `700 17px ${FONT}`; ctx.fillStyle = 'rgba(200,190,255,0.7)';
  ctx.fillText(`${AKUN}  ·  Ruang Editor`, W / 2, 1168);
}

function drawMascot(pose, f, bang, p = 0) {
  drawCat(pose, p, f * 0.3);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(CAT_X + 125, DESK_Y + 2, 70, 8, 0, 0, 7); ctx.fill();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, CAT_X, DESK_Y - SP * SCALE + 6, SP * SCALE, SP * SCALE);
  ctx.imageSmoothingEnabled = true;
  if (bang) {
    ctx.font = `900 46px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 6; ctx.strokeStyle = '#1a1530'; ctx.fillStyle = bang;
    ctx.strokeText('!', CAT_X + 60, DESK_Y - 225); ctx.fillText('!', CAT_X + 60, DESK_Y - 225);
  }
}

function drawMonitorFrame(mx, my, mw, mh, glowColor) {
  const glow = ctx.createRadialGradient(mx + mw / 2, my + mh / 2, 50, mx + mw / 2, my + mh / 2, 380);
  glow.addColorStop(0, glowColor); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 150, W, 700);
  rr(mx - 12, my - 12, mw + 24, mh + 24, 18); ctx.fillStyle = '#0c0a1a'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#3b3366'; ctx.stroke();
}

function sparkle(x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * .3, y - s * .3); ctx.lineTo(x + s, y); ctx.lineTo(x + s * .3, y + s * .3);
  ctx.lineTo(x, y + s); ctx.lineTo(x - s * .3, y + s * .3); ctx.lineTo(x - s, y); ctx.lineTo(x - s * .3, y - s * .3); ctx.fill();
}

// Panel skor timing (ms) bersama untuk episode bertipe "pause tepat waktu".
// opt: { counter: 'GEMBOK 3/10', perfectText: 'TERBUKA!', lateLabel: 'TERLALU TELAT', range: 500, total: 300 }
function judgeTiming(ms, lateLabel) {
  if (ms === 0) return ['SEMPURNA!', '#4ade80'];
  if (Math.abs(ms) <= 67) return ['HAMPIR!', '#fde047'];
  if (ms < 0) return ms < -300 ? ['TERLALU CEPAT', '#f87171'] : ['CEPAT', '#fb923c'];
  return ms > 300 ? [lateLabel || 'TERLALU TELAT', '#f87171'] : ['TELAT', '#fb923c'];
}
function drawTimingPanel(f, ms, opt) {
  const [label, col] = judgeTiming(ms, opt.lateLabel), perfect = ms === 0, close = Math.abs(ms) <= 67;
  const RANGE = opt.range || 500;
  const px = 60, py = 780, pw = 600, ph = 150;
  ctx.save(); ctx.shadowColor = perfect ? 'rgba(74,222,128,0.75)' : 'rgba(0,0,0,0.6)'; ctx.shadowBlur = perfect ? 32 : 18;
  rr(px, py, pw, ph, 20); const pg = ctx.createLinearGradient(0, py, 0, py + ph);
  pg.addColorStop(0, perfect ? 'rgba(12,60,36,0.97)' : 'rgba(30,24,62,0.96)'); pg.addColorStop(1, perfect ? 'rgba(6,34,20,0.97)' : 'rgba(12,10,30,0.96)');
  ctx.fillStyle = pg; ctx.fill(); ctx.restore();
  rr(px, py, pw, ph, 20); ctx.lineWidth = perfect ? 4 : close ? 3 : 2;
  ctx.strokeStyle = perfect ? '#4ade80' : close ? 'rgba(253,224,71,0.85)' : 'rgba(160,140,255,0.4)'; ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.font = `700 15px ${FONT}`; ctx.fillStyle = '#b3acdd';
  ctx.textAlign = 'left'; ctx.fillText(opt.counter, px + 30, py + 30);
  ctx.textAlign = 'right'; ctx.fillText(perfect ? opt.perfectText : `FRAME ${String(f + 1).padStart(3, '0')}/${opt.total}`, px + pw - 30, py + 30);
  ctx.font = `800 31px ${FONT}`; ctx.fillStyle = col;
  ctx.textAlign = 'left'; ctx.fillText(label, px + 30, py + 70);
  ctx.textAlign = 'right'; ctx.fillText(`${ms > 0 ? '+' : ''}${ms} ms`, px + pw - 30, py + 70);
  const bx = px + 30, bw = pw - 60, by = py + 104;
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  g.addColorStop(0, '#ef4444'); g.addColorStop(0.3, '#fb923c'); g.addColorStop(0.43, '#fde047'); g.addColorStop(0.5, '#4ade80');
  g.addColorStop(0.57, '#fde047'); g.addColorStop(0.7, '#fb923c'); g.addColorStop(1, '#ef4444');
  rr(bx, by, bw, 10, 5); ctx.fillStyle = g; ctx.fill();
  ctx.fillStyle = '#4ade80'; ctx.fillRect(bx + bw / 2 - 1.5, by - 8, 3, 26);
  const m = bx + bw / 2 + Math.max(-1, Math.min(1, ms / RANGE)) * bw / 2;
  ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 6; rr(m - 4, by - 12, 8, 34, 4); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore();
  ctx.font = `600 13px ${FONT}`; ctx.fillStyle = '#8f88bd';
  ctx.textAlign = 'left'; ctx.fillText(`-${RANGE}ms`, bx, by + 30);
  ctx.textAlign = 'right'; ctx.fillText(`+${RANGE}ms`, bx + bw, by + 30);
  ctx.textAlign = 'center'; ctx.fillStyle = '#4ade80'; ctx.font = `700 13px ${FONT}`; ctx.fillText('0 ms', bx + bw / 2, by + 30);
}

// Kerangka layar monitor bersama: bar atas aplikasi + garis scan. body(mx,my,mw,mh) menggambar isi layar.
function drawScreen(mx, my, mw, mh, title, rightText, rightColor, glow, body) {
  drawMonitorFrame(mx, my, mw, mh, glow);
  ctx.save(); rr(mx, my, mw, mh, 8); ctx.clip();
  ctx.fillStyle = '#14112b'; ctx.fillRect(mx, my, mw, mh);
  body();
  ctx.fillStyle = '#14112b'; ctx.fillRect(mx, my, mw, 34);
  [['#ff5f57', 0], ['#febc2e', 1], ['#28c840', 2]].forEach(([col, i]) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(mx + 20 + i * 18, my + 17, 5, 0, 7); ctx.fill(); });
  ctx.font = `600 14px ${FONT}`; ctx.fillStyle = '#9b93c9'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, mx + mw / 2, my + 17);
  if (rightText) { ctx.textAlign = 'right'; ctx.font = `700 12px ${FONT}`; ctx.fillStyle = rightColor; ctx.fillText(rightText, mx + mw - 14, my + 17); }
  ctx.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = my; y < my + mh; y += 4) ctx.fillRect(mx, y, mw, 1);
  ctx.restore();
}

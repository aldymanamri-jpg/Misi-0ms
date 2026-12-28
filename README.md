# Misi-0ms

Video pendek "tantangan pause" (9:16, 30 fps, ±10 detik, loop) yang dibuat sepenuhnya dengan kode:
HTML Canvas menggambar setiap frame, Playwright/Chromium mengekspor frame, Python (numpy) menyintesis
efek suara, dan ffmpeg menggabungkan semuanya jadi MP4.

## Isi

| Folder | Isi |
|---|---|
| `kucing-gelas/` | Video awal: kucing menjatuhkan gelas, "Pause Sebelum Gelasnya Pecah!" |
| `jiwasraya/` | Video "Skandal Jiwasraya" bergaya noir (tidak terkait Ruang Editor) |
| `ruang-editor/` | Seri **Tantangan 0 ms** untuk @ruangedit.video (promo CapCut Pro) |
| `ruang-editor/lib/` | Elemen bersama seri: maskot kucing pixel art (`cat.js`), ruangan, judul, timeline, CTA (`room.js`) |
| `ruang-editor/ep01-kode-promo/` | #1 Pause di Frame Kode Promo |
| `ruang-editor/ep02-harga-termurah/` | #2 Pause di Harga Termurah (Rp 49.000) |
| `ruang-editor/ep03-watermark/` | #3 Pause Sebelum Kena Watermark |
| `ruang-editor/ep04-beat/` | #4 Pause Tepat di Beat |
| `ruang-editor/ep05-gembok/` | #5 Pause Saat Gembok Terbuka |
| `ruang-editor/ep06-kopi/` | #6 Pause Sebelum Kopinya Tumpah |
| `ruang-editor/RENCANA-SERI.md` | Rencana 8 episode, jadwal, aturan promo, caption |

Setiap episode berisi `scene.html` (gambar per frame + blok konfigurasi di atas), `sfx.py` (audio),
dan MP4 hasil akhirnya.

## Kebutuhan
Node.js + `playwright` (Chromium), Python 3 + `numpy`, `ffmpeg`.

## Render ulang sebuah episode
```
cd ruang-editor
node render.js ep03-watermark frames
python3 ep03-watermark/sfx.py audio.wav
ffmpeg -framerate 30 -i frames/f_%04d.png -i audio.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -shortest hasil.mp4
```
Pratinjau satu frame: buka `scene.html?f=NOMOR_FRAME` di browser.

Video kucing-gelas: `cd kucing-gelas && node render.js frames && python3 sfx.py sfx.wav`, lalu ffmpeg seperti di atas.

# Seri "Tantangan 0 ms" — Ruang Editor

Seri video pendek (10 detik, 9:16, loop) yang mengajak penonton pause di frame yang tepat,
sekaligus mempromosikan CapCut Pro. Maskot tetap: kucing oranye pixel art.

## Identitas seri (sama di setiap episode)
- Lencana atas: **TANTANGAN 0 ms • #n**
- Maskot kucing oranye berkalung biru
- Warna: ungu gelap + neon pink/ungu/cyan, kuning untuk CTA, hijau = berhasil
- Watermark: `@ruangedit.video · Ruang Editor`
- Panel status + timeline editor di bawah

## Daftar episode
| # | Judul | Mekanik | Pesan promo |
|---|-------|---------|-------------|
| 1 | Pause di Frame Kode Promo! | Kode palsu berputar, kode asli muncul 1 frame (3x) | Screenshot kode → DM = diskon |
| 2 | Pause di Harga Termurah! | Harga berputar, harga promo muncul sekejap | Harga yang kamu dapat = harga kamu hari ini |
| 3 | Pause Sebelum Kena Watermark! | Stempel WATERMARK melaju ke video, pause tepat saat menyentuh (10 percobaan) | Pro = tanpa watermark |
| 4 | Pause Tepat di Beat! | Timeline bergulir di bawah playhead tetap, pause saat beat TARGET pas di playhead (10 percobaan, kecepatan berbeda) | Edit makin pas di beat |
| 5 | Pause Saat Gembok Terbuka! | Kucing melempar kunci ke gembok di kartu efek premium, pause tepat saat gembok terbuka (10 efek) | Buka semua efek premium |
| 6 | Pause Sebelum Kopinya Tumpah! | Kucing menyenggol cangkir, minuman mengalir ke keyboard; pause tepat saat menyentuh keyboard (10 minuman) | Projek aman di cloud |
| 7 | Pause Sebelum Render Gagal! | Progress bar render vs. listrik padam | Export cepat & aman |
| 8 | FINAL: Pause di 0 ms untuk Hadiah Besar | Gabungan semua mekanik | Giveaway 1 akun Pro |

## Jadwal
- 1 episode setiap 2 hari (atau setiap hari jam 19.00–21.00).
- Sematkan (pin) komentar berisi aturan dan batas waktu promo.
- Episode berikutnya diumumkan di akhir caption: "Besok #2: harga termurah".

## Aturan promo (sematkan di komentar)
1. Pause tepat saat panel berubah hijau.
2. Screenshot, lalu kirim ke DM.
3. Berlaku sampai [tanggal]. Satu akun satu kali.

## Caption Episode 1
> 99% orang gagal pause di frame ini 😼
> Kode promo asli cuma muncul 1 frame (0,03 detik). Dapat? Screenshot → DM, diskon CapCut Pro langsung aktif.
> Komen "DAPAT" kalau berhasil, komen "NYERAH" kalau mata udah capek 😂
> #capcut #capcutpro #editvideo #tantangan #ruangeditor

## Caption Episode 2
> Harga CapCut Pro di video ini berubah tiap 0,06 detik 👀
> Harga TERMURAH cuma muncul 1 frame. Pause, screenshot, kirim ke DM. Harga yang kamu dapat = harga kamu hari ini.
> Komen harga yang kamu dapat! Siapa yang berhasil dapat 49rb? 😼
> #capcut #capcutpro #editvideo #tantangan #ruangeditor

## Caption Episode 3
> Videomu udah bagus, terus… DUK! kena watermark 😭
> Pause tepat saat stempel menyentuh video. Ada 10 kesempatan, bisa dapat SEMPURNA berapa kali?
> Nggak mau ribet? CapCut Pro = export tanpa watermark. DM aja 😼
> #capcut #capcutpro #editvideo #tantangan #ruangeditor

## Caption Episode 4
> Editor sejati pasti bisa pause PAS di beat 🎧
> Tunggu beat TARGET lewat di bawah playhead, dengerin clap-nya, PAUSE! 10 kesempatan, makin lama makin cepat 😼
> Komen skor terbaikmu (0 ms = editor dewa).
> #capcut #capcutpro #editvideo #beatsync #tantangan #ruangeditor

## Caption Episode 5
> 10 efek premium masih kegembok 🔒 Bisa bukain semuanya?
> Pause tepat saat kunci masuk dan gembok kebuka. Yang dapat SEMPURNA, komen efek favoritmu!
> Mau semua efek premium kebuka beneran? CapCut Pro, DM aja 😼
> #capcut #capcutpro #editvideo #efekvideo #tantangan #ruangeditor

## Caption Episode 6
> Editan 3 jam belum di-save… terus kucingmu lewat 😭☕
> Pause tepat saat minumannya nyentuh keyboard. 10 minuman, bisa selamatkan berapa?
> Biar projek aman di cloud, pakai CapCut Pro. DM aja 😼
> #capcut #capcutpro #editvideo #kucing #tantangan #ruangeditor

## Membuat episode baru
1. Salin folder episode terakhir (mis. `ep06-kopi`) → `ep07-...`, lalu ubah bagian KONFIGURASI EPISODE di `scene.html`.
   Ruangan, judul, timeline, CTA, maskot, panel skor ms (`drawTimingPanel`) dan layar monitor (`drawScreen`) ada di `lib/room.js` dan `lib/cat.js`, jadi tampilan seri tetap konsisten.
2. Pratinjau: buka `scene.html?f=97` di browser (angka = nomor frame).
3. Render:
   ```
   node render.js ep01-kode-promo frames
   python3 ep01-kode-promo/sfx.py audio.wav
   ffmpeg -framerate 30 -i frames/f_%04d.png -i audio.wav -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac -shortest hasil.mp4
   ```

Catatan: pakai branding Ruang Editor sendiri. Jangan pakai logo/desain resmi CapCut sehingga
akun terlihat seperti akun resmi CapCut.

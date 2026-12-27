# Auto Pilot Sok Tahu: panduan tiap putaran

Channel: **Sok Tahu** (@soktahubanget, UCMMwSKOQojwMWgaGBhk9R2A). Narator: maskot tahu goreng berkacamata hitam, suara Gemini "Fenrir", logat Betawi ringan (gaya, bukan ejekan).

## Aturan tetap (dari pemilik channel)
- Bahasa santai Indonesia + logat Betawi ringan ("nyang", "kagak", "-nye"). Fakta harus netral dan dicek, sumber ditulis di layar & deskripsi. Label "cerita khayalan" / "fakta penelitian" / "bercanda".
- Jangan niru konten kreator lain. Jangan gambar/niru suara orang nyata.
- **Upload Short langsung PUBLIK**, tanpa nunggu persetujuan, tapi cek stills dulu.
- File hasil (out/, audio, public/*.wav, mp4) **jangan di-commit**. Yang di-commit cuma kode/naskah/spec/log.
- Jangan tanya soal commit/repo ke pemilik. Jangan pakai Windsor buat YouTube; pakai Zapier (YouTubeV4CLIAPI).
- Jangan minta API key di chat. Gemini key ada di network secret environment (header `x-goog-api-key: placeholder`).

## Tiap putaran: bikin 2 Short dan upload
0. **Utang upload dulu:** kalau di log ada baris `(nunggu upload)`, cek playlist uploads channel (raw GET `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=UUMMwSKOQojwMWgaGBhk9R2A&maxResults=10`, query ditaruh di url) biar nggak dobel, lalu upload pakai Drive id di catatan (metadata: lihat naskah + aturan di bawah). Kalau Zapier bilang 429/"throttled", jangan diulang-ulang: coba sekali lagi di akhir putaran, kalau masih gagal biarin `(nunggu upload)` dan lanjut bikin Short (video baru juga ditandai nunggu upload).
1. `git fetch origin claude/gifted-ritchie-wdv0n3 && git checkout claude/gifted-ritchie-wdv0n3` (kalau belum), lalu `cd sok-tahu/animasi-tes && npm ci` (kalau node_modules belum ada). Install yt-dlp nggak perlu.
2. Buka `sok-tahu/IDE-MINGGU-*.md` (minggu terbaru) dan `sok-tahu/autopilot-log.md`. Ambil **2 ide berikutnya** yang belum ada di log, urut sesuai jadwal. Kalau ide minggu ini habis, tulis `IDE-MINGGU-<n+1>.md` dulu dengan pola yang sama (28 Short, 6 format digilir: BYG, MF, GK, T3, INT, HOR), lalu lanjut.
3. Per Short (contoh lengkap: `sok-tahu/s-jangkrik/` + `animasi-tes/src/mesin/shorts/jangkrik.tsx`):
   - Cek faktanya (WebSearch kalau perlu). Kalau fakta nggak bisa dipastikan, ganti ide dan catat di log.
   - Buat folder `sok-tahu/s-<nama>/` berisi `naskah.json` (8–10 baris, total 35–50 detik; who/voice/text; opsi gap, tick, sfx, notes) dan `meta.json` (`{"name":"mesin/<nama>","twist":"lXX","end":"lYY","bgm":"<mood>","bgm_gain":0.9}`). Daftar mood ada di `sok-tahu/backsound/README.md`.
   - Suara: `sok-tahu/short-lib/buat.sh sok-tahu/s-<nama>` (TTS Gemini, timing kata, mix). Suara narator "Fenrir"; karakter lain "Puck", "Leda", "Kore".
   - **Kalau Gemini kehabisan kuota** (semua model 429/FAILED): bikin baris yang gagal pakai ElevenLabs (tool `creative_generate_speech`, voice dari `creative_list_voices`), simpan jadi `audio/lXX.mp3`, lalu jalankan lagi `python3 short-lib/align.py <dir> && python3 short-lib/mesin.py <dir>`. Kalau kredit ElevenLabs juga habis: berhenti, catat di log, lanjut putaran berikutnya.
   - Spec: `animasi-tes/src/mesin/shorts/<nama>.tsx` (pakai blok: title, card, count, verdict, num, rank, timer, notes, crowd, rain, char, person, bubble, stamp, dan emo cuma buat aksen; latar utama set. Lihat bagian **Visual** di bawah). Daftarkan di `animasi-tes/src/mesin/index.ts`.
   - `npx tsc --noEmit -p .` (abaikan error lama ep01–ep04), lalu stills: `node vstills.mjs <scratch> "M-<Nama>:<10–14 frame>"` → contact sheet ffmpeg → **lihat gambarnya**, benerin teks ketutup/kepotong/kosong.
   - Render: `npx remotion render src/index.ts M-<Nama> out/mesin/raw.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 --crf=20 --log=error`, lalu loudnorm (`-af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy -c:a aac -b:a 192k`). Cek durasi, blackdetect=0, loudness sekitar -14.
   - ⚠️ Kredensial YOUTUBE_* di environment sekarang nyambung ke channel pribadi **Aldy Mana**, BUKAN Sok Tahu. `upload.py` otomatis nolak (`SALAH CHANNEL`). Jadi pakai **jalur Zapier** di bawah. `upload.py` baru boleh dipakai kalau token udah diganti ke channel Sok Tahu.
   - Upload langsung (cuma kalau token = Sok Tahu): tulis meta `{"title","description","tags":[...]}` ke file di scratchpad, lalu `python3 sok-tahu/short-lib/upload.py <video.mp4 hasil loudnorm> <meta.json>` (pakai env YOUTUBE_CLIENT_ID/SECRET/REFRESH_TOKEN, ngeprint `ID <videoId>`). Kalau `TOKEN GAGAL` atau `SALAH CHANNEL`, pakai jalur Zapier di bawah dan catat di log bahwa token YouTube perlu diperbarui pemilik.
   - Jalur Zapier (utama untuk sekarang): kompres di bawah 7 MB (2-pass libx264, `-b:v` sesuai durasi; ≤55 detik = 860k di 1080×1920), upload ke Google Drive folder `1VVd0L3dW-qOIaZhdeaXAhgRNL0B0oUK0` (base64Content = `sha256:<hash>:<path>`), share anyoneWithLink reader, lalu Zapier `upload_video` dengan video = `https://drive.google.com/uc?export=download&id=<id>`.
   - Metadata: judul pendek + emoji + `#shorts`; deskripsi = ringkasan, `🎁 1.000 LIKE = Rp100.000 buat 1 orang beruntung yang komen!`, `📚 Sumber: ...`, disclaimer (logat Betawi cuma gaya ngomong, suara narasi AI, cerita khayalan kalau ada), hashtag; 8–10 tag; category_id 24; privacy public; made_for_kids false; default_language & default_audio_language "id".
4. Tulis ke `sok-tahu/autopilot-log.md`: tanggal, judul, video ID, format, backsound, catatan. Commit (kode/naskah/spec/log aja) dan push ke `claude/gifted-ritchie-wdv0n3`.
5. Seminggu sekali (putaran pertama tiap Senin): tarik analytics (Zapier raw GET `youtubeanalytics.googleapis.com/v2/reports`, dimensions=video, 7 hari terakhir) dan tulis ringkasan + format paling bagus di log. Ide minggu depan diberatin ke format yang menang.

## Visual: animasi sendiri, bukan emoji (wajib, dari pemilik channel)
- **Dilarang bikin Short yang isinya cuma emoji di atas latar gradasi.** Pemilik nggak mau, dan YouTube bisa nganggep itu konten massal/template (bahaya buat review AdSense).
- Tiap Short wajib punya **minimal 1 karakter utama yang digambar sendiri** (SVG, gaya 2,5D seperti `src/s25/`): badan, mata yang kedip/lirik, ekspresi, mulut gerak pas ngomong, pose/gerak. Plus **set latar** (`bg: { set: ... }` atau set baru), bukan cuma grad polos di sebagian besar beat.
- Pakai yang udah ada dulu: maskot tahu, `k: "char"` (cat, fish, roach, baby), `k: "person"`, set dari `s25/Sets25.tsx`. Karakter yang belum ada (mis. kura-kura, hiu, semut, petir, sosok horor) → **gambar komponen SVG baru** di `src/s25/` (contoh: `Kecoak.tsx`, `Ikan.tsx`), daftarkan sebagai pilihan baru di `k: "char"` di `Mesin.tsx`, dan commit supaya bisa dipakai ulang putaran berikutnya.
- Udah ada di `s25/Nyamuk.tsx`: `k: "char", c: "mosquito"` (nyamuk, `male` buat jantan, `belly` 0–1 kenyang darah), set `kamar` (kamar tidur malem, `dark`), `k: "prop"` dengan `p`: `sleeper` (orang tidur di ranjang: `awake`, `bump`, `slap`), `co2`, `flower`, `hole` (lubang + sekop, `g` ukuran). Semua item bisa `anim: [["prop", dari, sampai, nilai0, nilai1]]` dan `move: [dari, sampai, dx, dy]`. Contoh: `shorts/nyamuk.tsx`, `shorts/lubang.tsx`.
- Properti penting di cerita (kasur, gedung, timbangan, stopwatch, dll.) juga digambar, bukan emoji.
- Emoji **cuma boleh buat aksen kecil**: ikon di kartu/judul, reaksi kecil. Maksimal sekitar 20% elemen layar, dan nggak boleh jadi tokoh utama. `k: "toon"` (wajah di atas emoji) juga dihitung emoji, jangan dipakai sebagai tokoh utama.
- Pas cek stills: kalau ada beat yang isinya cuma teks + emoji, benerin dulu sebelum render.
- Lebih baik 2 Short yang bagus per putaran daripada buru-buru. Kalau waktu nggak cukup buat 2, bikin 1 aja yang beres dan catat di log.

## Tempo & efek suara (wajib)
- `buat.sh` otomatis ngerapihin suara (`rapih.py`): buang diam awal/akhir, jeda tengah kalimat dipendekin, tempo 1,08. Jeda antar baris default 0,1 detik; pakai `gap` lebih besar cuma buat momen sengaja (hitung mundur, punchline).
- Kalimat narasi pendek-pendek dan padat; target 35–50 detik.
- Efek suara jangan itu-itu aja. Selain pop/whoosh/ding/stamp/boom/scratch/tick/riser/slurp/sparkle/click/heart/thud/crowd/honk/bell, ada: boing, slide_up, slide_down, womp (gagal), tada, rimshot (punchline), drumroll (sebelum jawaban), zap, glitch, camera, cash (duit), heartbeat, gong, type, bubble_pop, swish; horor: creak, whisper, sting. Pemanggilan berulang otomatis divariasi nadanya. Tiap Short minimal 6 jenis efek beda.
- Efek meme asli dari myinstants ada di `sok-tahu/sfx-mi/` (panggil pakai nama file tanpa .mp3): vineboom, bruh, rizz, catlaugh, huhcat, animewow, ledakan, kaget, buzzer, tulang, kentut, drumroll, benar, salah, biola-sedih, dundun, jangkrik-sepi, tepuk, ketawa, tada2, kaching, boing2, siul-jatuh, siul-slide, scratch2, ohno, notif, tegang, riser-sinema; horor: bel-horor, pintu-horor, detak, flatline, jumpscare. Pakai 2–3 efek meme per Short buat momen paling lucu/kaget, jangan semua baris. Jangan pakai suara orang nyata/tokoh publik dari myinstants.

## Batas & catatan
- Kuota upload YouTube API sekitar 6 video/hari (1.600 unit per upload).
- Video panjang (>7 MB) nggak bisa diupload lewat jalur ini. Render-nya boleh, tapi upload tetap oleh pemilik.
- Backsound banyak yang lagu berhak cipta → bisa kena klaim Content ID (pemilik udah tahu dan milih tetap pakai).

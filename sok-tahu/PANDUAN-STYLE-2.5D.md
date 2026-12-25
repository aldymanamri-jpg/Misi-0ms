# Panduan Style Animasi "Sok Tahu" — 2,5D (standar mulai Short Kucing)

Referensi utama: `animasi-tes/src/kucing/Short.tsx` + `animasi-tes/src/kucing/Cat.tsx`
Hasil acuan: `animasi-tes/out/kucing/kucing-ngomong-25d.mp4`

## 1. Format
- 9:16, 1080x1920, 30 fps, 35–60 detik (Short).
- **Full layar.** Jangan pakai pita/frame atas-bawah. Scene 1920x1080 ditampilkan lewat kamera `Win` (scale ≥ 1920/1080, nempel lantai).
- Ending **loop**: frame terakhir = komposisi frame pertama (posisi kamera, pose, latar sama persis).

## 2. Struktur cerita (wajib, dari pelajaran video referensi)
1. Detik pertama langsung aneh/kocak (karakter sudah ngomong di frame 0).
2. Siapa + taruhannya.
3. Masalah makin parah (2–3 eskalasi).
4. Twist ("Tapi tunggu…").
5. Jawaban/fakta di akhir (fakta dicek, sumber tampil di layar).
6. Kalimat terakhir nyambung ke kalimat pertama (loop).

## 3. Look 2,5D
- **Karakter bervolume** (`Cat vol` default true): gradasi terang kiri-atas → gelap kanan-bawah, rim light biru tipis (`#CFEFFF`, opacity ~0.5), kilau di kepala, bayangan bawah kepala, bayangan lantai di-blur.
- **Dua plane**: `Win bg={<Env/>}` = latar soft-focus (blur 3–6px, parallax 0.55) ; `children` = karakter tajam + drop-shadow lembut.
- **Cahaya per suasana** (`light`): `pagi` / `warung` (sinar matahari miring + debu), `siang`, `malam` (biru + glow bulan), `pink` (momen manis), `none` (latar polos/burst). Selalu ada vignette.
- Close-up emosi pakai latar gradien/burst polos + speed lines.

## 4. Akting (jangan "boneka diam")
- Kucing: kuping (`up/back/perk`), ekor (`wag/swish/up/puff/down`), kaki depan (`paw`, `pawL` derajat), `lean`, `headTilt`, mata (`half/wide/side/happy/heart/star`), `angry`, `vein` 💢, `sweat`.
- Masuk/lompat selalu pakai **squash & stretch** (`squash`, `hopPose`, `jump`).
- Lip-sync kucing: `talk(f, who)` → bentuk mulut per vokal (A/E/I/O/U/M) + bukaan dari track suara kucing. Kucing figuran: `chatter`.
- Gestur ngikutin kata (ngetuk kaki pas kesel, nunjuk pas sombong, nampar pas "murahan", bisik pas gosip).

## 5. Kamera & edit
- **Ganti shot tiap ±1,5–2 detik** (Short kucing: 22 shot / 42 detik). Campur wide ↔ close-up.
- Punch-in (snap zoom) di kata kunci: `punch={[[frame, 0.06–0.12]]}`.
- Shake di momen keras: `shake={[[frame, 8–26]]}`.
- FX hemat tapi tepat: `Speed` (garis kecepatan), `Impact` (bintang tabrakan), `Rain` (hujan emoji, mulai y 420 biar nggak nutup judul), `Freeze` (pause hitam-putih buat twist).
- Transisi: kebanyakan `cut`; `whip` buat pindah lokasi; `zoom`/`flash` buat aksen.

## 6. Layout aman (layar 1080x1920)
| Elemen | Posisi |
|---|---|
| Giveaway (banner ~3,5 dtk lalu pill) | atas, `GiveFront` |
| Judul (Titles) | y 330, kiri 30 / kanan 230 |
| Maskot tahu | x 955, y 430, size 210 |
| Label pembicara (🐱 SI OREN) | y 808, tengah |
| Caption | y 1000 (tengah layar) |
| Kepala karakter | di bawah y ~1090 (jangan ketutup caption) |
| Label "cerita khayalan / fakta penelitian" | kanan bawah y 1858 |
| Sumber fakta | kiri bawah y 1850 |

## 7. Audio
- Narator: Gemini TTS voice **Fenrir** (logat Betawi = gaya bicara, bukan ngejek).
- Kucing/karakter: voice lain (Kucing: **Puck**). Teks TTS **polos**, jangan pakai instruksi gaya (ikut kebaca).
- BGM original "sneaky pizzicato" + SFX sintetis, ducking di bawah suara, loudnorm −14 LUFS.
- Build: `short-kucing/build/{tts.py, align2.py, mix.py}` → `public/kucing/short.wav` + `src/kucing/data.json`.

## 8. Konten
- Netral & fiksi: tanpa pejabat/partai/merek nyata; tandai "cerita khayalan".
- Fakta dicek dulu, sumber ditulis di layar.

## 9. Render & cek
- Stills dulu: `node vstills.mjs <dir> "Comp:fr,fr"` → contact sheet → cek tabrakan teks/karakter.
- Render: `npx remotion render src/index.ts <Comp> out/... --browser-executable=$B --concurrency=4 --crf=20` lalu loudnorm.
- 2,5D render ±10–15 menit per 42 detik (blur). Cek durasi + blackdetect.

## 10. Belum (next upgrade)
- Shading volume buat karakter manusia (`Person`), langkah kaki, gestur lebih luwes.
- SFX disinkron ke aksi baru (lompat, mangkok terbang, pause), caption warna per pembicara, suara kucing lebih "kucing".

## Kit bersama (dipakai mulai Short bayi/kecoak/ikan)
- `animasi-tes/src/s25/Kit.tsx`: `makeData(data.json)` → K, L, W(kata), D, talk(f, who); Win, Light (pagi/siang/malam/warung/pink/biru/air/none), Titles, Speaker (map nama), Tag, Meong, Speed, Impact, Rain, Freeze(at, from, to), Source, ReadGrad, Lift, chatter.
- `s25/Critters.tsx`: Baby, Roach (headless, spiracles, walk), Fish (mas/cupang/arwana, crown, press), Aquarium (dirty, tally; anak2nya pakai koordinat lokal tank).
- `s25/Sets25.tsx`: DeliveryRoom, Bassinet, Kitchen(dark), LivingRoom, Cabinet, Calendar, PetShop, Lab, Prehistoric, Womb, PitchChart, Lever, prop SVG (Sign/Phone/Note/Clip/Frame/Cup).
- Audio: `short-lib/mixlib.py` + `short-<nama>/build/mix.py` (isi GAP, cue SFX C, EXTRA(), TWIST, END). SFX baru: cry, skitter, bubble, splash, slap.
- Posisi balon teks di dalam Win ikut zoom: cek still, targetnya layar y ≈ 850–950 (di bawah narator, di atas caption 1000).
- Close-up subjek di lantai (y 1065): pakai `ay={1065} sy={1900}` + z 1.3–1.5, atau fokus ke kepala (ay = y kepala, sy ≈ 1350–1500).

## Aturan tata letak teks (revisi Des 2026)
- Caption cuma di bawah: `<VCaptions d={D} y={1610} />`.
- Tidak ada Titles (teks di samping tahu). Kalau sudah ada caption, jangan tambah teks lagi.
- Speaker tag di atas caption: `<Speaker ... top={1440} />`.
- Stamp di y 1775 (di bawah caption). Pengecualian: "MITOS ❌" di 1420.
- Muka karakter harus di atas layar y ~1450. Caranya: perbesar karakter (kecoak h ≥ 400 untuk shot lebar), atau buat close-up yang fokus ke kepala (ay = y kepala, sy 1150–1280).
- Bubble/props jangan menutupi muka. Cek still dulu sebelum render.

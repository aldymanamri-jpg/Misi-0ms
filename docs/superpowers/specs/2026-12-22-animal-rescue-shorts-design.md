# Shorts "Hewan Ditolong" (larva/parasit) dengan narasi Indonesia

## Kenapa
Pemilik channel Aldy Mana ingin variasi selain kompilasi Idealis. Contoh yang ia kirim:
- I8_gjMb8UI4 (lovebird, 272 jt views)
- Xu-OroM90SA ("OH BEGITU!", narasi Indonesia, 440 rb)
- tppQaQZ8qB0 (botfly di hidung kucing)

Ketiganya memakai video orang lain yang diberi narasi baru. Format seperti ini terbukti ditonton banyak orang.

## Tujuan
- Setiap hari upload 1 Short otomatis: video hewan yang ditolong (larva, botfly, parasit, kutu dikeluarkan dari kucing, burung, anjing, tupai, dll.) dengan narasi suara bahasa Indonesia yang menceritakan kejadiannya.
- Jadwal total jadi **2 upload per hari**: 1 kompilasi Idealis dan 1 video hewan, menggantikan 3 Idealis per hari.

## Bukan tujuan
- Membuat konten AI dari nol.
- Mengklip podcast.
- Mengambil video dari YouTube. Cara 1 (cari dan download dari YouTube) ditunda.

## Yang dianggap gagal
- Narasi tidak sesuai dengan yang terlihat di video, misalnya bilang "kucing" padahal tupai, atau bilang berhasil padahal belum.
- Video yang sama diupload dua kali.
- Ada layar hitam atau suara narasi terpotong.
- Upload Idealis ikut rusak.

## Batasan
- Berjalan di sesi terjadwal Claude Code cloud. Yang tersedia hanya Gemini API lewat proxy (teks, video, dan TTS jalan; gambar 0 kuota), yt-dlp, ffmpeg, dan uploader youtube-uploader. Tidak ada MCP dan tidak bisa push ke GitHub.
- Download YouTube diblokir. TikTok per akun lancar, sedangkan TikTok per hashtag tidak bisa.
- Video yang sudah dipakai dicatat di deskripsi video YouTube (ID TikTok), sama seperti pipeline Idealis.
- Kuota Gemini gratis sering habis (429/503), jadi perlu rencana cadangan.

## Pendekatan (dipilih: 2)
1. **Cari dan download dari YouTube.** Bahan paling banyak, tapi perlu `*.googlevideo.com` dan berisiko diblokir sebagai bot. Ditunda.
2. **Daftar akun TikTok sumber, diambil bergiliran.** Download sudah terbukti lancar. Bahannya terbatas pada daftar akun. **Ini yang dipilih pengguna.**
3. **Gabungan 1 dan 2 dengan cadangan otomatis.** Paling kuat, tapi kerjanya paling banyak.

Sumber video bebas: video siapa pun yang sesuai tema boleh dipakai, tanpa perlu izin (pilihan "A" dari pengguna). Pengguna sudah diberi tahu risikonya: klaim hak cipta, label "konten daur ulang" yang menghalangi monetisasi, dan batasan umur untuk konten medis.

## Desain
**Daftar sumber:** file `automation/animal_sources.txt`, berisi 5–10 akun TikTok penyelamatan hewan atau dokter hewan yang rutin posting video bertema ini. Akun-akun ini dicari saat build.

**Langkah tiap kali jalan** (`automation/animal_short.py`):
1. Ambil daftar video dari semua akun sumber (cache 3 hari, seperti `videos.tsv`). Saring yang durasinya 10–90 detik dan belum pernah dipakai. Pilih yang views-nya paling tinggi.
2. Gemini menonton video (versi proxy kecil) dan mengembalikan JSON berisi:
   - apakah video sesuai tema (kalau tidak, pindah ke kandidat berikutnya),
   - nama hewan dan masalahnya,
   - potongan terbaik 20–45 detik,
   - narasi per kalimat dengan waktu mulai, dengan aturan: hanya menceritakan yang terlihat, nada dramatis tapi hangat, diakhiri ajakan komentar,
   - judul dan hook.
3. TTS Gemini dengan satu suara tetap untuk semua video, gaya bercerita. Tiap kalimat ditempatkan di waktu mulainya. Kalimat yang terlalu panjang dipercepat sedikit atau dipotong agar tidak menabrak kalimat berikutnya.
4. Edit:
   - Frame 1080x1920: video di tengah, latar video yang sama diblur.
   - Teks kuning muncul per kata atau per frasa di bagian bawah, sesuai narasi.
   - Teks hook di atas selama 3 detik pertama.
   - Suara asli dikecilkan, misalnya -18 dB, di bawah narasi.
   - Loudnorm.
   - Musik: tidak ada (belum ada sumber musik berlisensi). SFX pakai yang sudah ada, dipakai hemat.
5. Upload: judul Indonesia dari Gemini ditambah 😱/🥺, kategori 15 (Pets & Animals), publik. Deskripsi berisi hashtag dan "Sumber video TikTok: @akun <id>".

**Kalau Gemini gagal:** jangan upload. Narasi yang salah lebih buruk daripada tidak upload. Tulis alasannya di log.

**Jadwal:** satu task terjadwal dengan 2 jam: **11:46 WIB untuk Idealis** (jam saat #6 tembus 9 rb) dan **18:46 WIB untuk video hewan**. Prompt task memilih skrip berdasarkan jam. *(Usulan saya, bisa diubah.)*

## Diserahkan ke builder
- Akun-akun sumber mana saja yang dipakai.
- Nama suara TTS.
- Ukuran dan posisi teks.
- Angka-angka saringan.
- Cara menulis prompt Gemini.

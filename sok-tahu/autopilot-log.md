# Log Auto Pilot

| Tanggal | Judul | Video ID | Format | Backsound | Catatan |
|---|---|---|---|---|---|
| 2026-12-25 | Mitos atau Fakta? Jangkrik Bisa Jadi Termometer | Um67425ugFQ | MF | upbeat-jelasin | Short percobaan mesin (bukan dari jadwal) |
| 2026-12-26 | Bayangin Kambing Lu Bisa Ngomong | otia2rn2mH4 | BYG | comedy-moment | KESASAR ke channel Aldy Mana (NPfW-4JROGY), dibiarin di sana atas permintaan pemilik. Di-upload ulang ke Sok Tahu via Zapier 26 Des. Drive 1UaPgMv6MiTTD4ww6D6UvHk-n1fa7XjB3 |
| 2026-12-26 | Kilat Nggak Pernah Nyamber Tempat yang Sama 2x? | A43ZI5640Mc | MF | plot-twist | KESASAR ke channel Aldy Mana (mzm7OnG__Tc), dibiarin di sana atas permintaan pemilik. Di-upload ulang ke Sok Tahu via Zapier 26 Des. Drive 1ITHod57BPG_hVQW9D4QfRUyLLGUvajA_ |
| 2026-12-26 | MISI 0 MS #1: Pause Pas 0,00! | DN-1y2nsS-0 | INT | phonk | Suara ElevenLabs (Gemini habis). Drive 1HYaxPx2WNx4Q-PM5WIDmu7ZVxY8KC46W |
| 2026-12-26 | Ketindihan Jam 3 Pagi | X5975Rrx4TU | HOR | dark-seram | Suara ElevenLabs (Gemini habis). Tayang 27 Des. Drive 1zyS4OIHrHSVQQs9kaWkdDMpuSpvtXteV |
| 2026-12-27 | 3 Hewan Paling Panjang Umur | 3KUXBKhN50Y | T3 | tips | Dibikin auto pilot. Kode/naskah nggak ke-push (403), cuma ada di patch short-umur-semut.patch |
| 2026-12-27 | Gimana Kalau Semua Semut di Dunia Ditimbang? | tD18Woxyt8k | GK | upbeat-jelasin | Dibikin auto pilot. Kode/naskah nggak ke-push (403), cuma ada di patch short-umur-semut.patch |
| 2026-12-27 | Bayangin Nyamuk Bisa Ngomong | fRpQLgdOdrI | BYG | lucu-komedi | Karakter sendiri: nyamuk Mimi/Jojo, kamar tidur, orang tidur, CO2, bunga (s25/Nyamuk.tsx). Drive 1_mZhQW3KPdO24nPlAgjLpp7dd5KY2iAz |
| 2026-12-27 | Tebak-tebakan: Makin Dikurangin Makin Gede? | 8SepNJAJeP8 | INT | momen-aneh | Karakter sendiri: Engkong + lubang galian (prop hole). Drive 19_h9SKCyRgM0Te0nMZBrhH0xBPFA0ec7 |
| 2026-12-28 | VIDEO PANJANG: BTS di GBK: Indonesia Untung Berapa? (16:9, 4:56) | eXXu4wZ21o8 | FAKTA | orisinal (musik.py) | Upload manual oleh user; judul/deskripsi/tag/chapter diisi via Zapier. Foto asli BIGHIT + White House, Bang Jali, suara Vik/Tommy |
| 2026-12-28 | Seberapa Kaya BTS? Diitung Pake Tahu Goreng | PLgOgWVC7uU | FAKTA | upbeat-jelasin | Foto asli BIGHIT + White House, Bang Jali, suara Vik/Tommy. Drive 18EFKY8riRsAwhX7hKH293KhukubX9SkO |
| 2026-12-29 | Kalau BTS Mampir ke Rumah Lu | zm90g2g2C6I | KHAYALAN | comedy-moment | Emak/Engkong + kepala foto White House, suara Vik/Mama Mini/Eyang. Upload via resumable (lihat catatan) |
| 2026-12-29 | BTS Konser di GBK, Indonesia Untung Berapa? | GNDlFYwtlPg | FAKTA | upbeat-jelasin | Bang Jali, foto White House, suara Vik/Tommy. Drive 1vJ0TwCZgUW2yocIQHQr0OLiAUbE83CuQ |
| 2026-12-29 | Gimana Kalau Lu Nggak Tidur 11 Hari? | 6DbPn3DJP7Q | GK | kekacauan | Bang Melek + jam/kopi/rambu, suara Vik/Tom |

> **Catatan upload (29 Des):** action Zapier `youtube_upload_video` ke-throttle terus (28–29 Des). Jalur yang jalan: `youtube_make_api_mutating_request` POST `https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status` (header `X-Upload-Content-Type: video/mp4`, body JSON snippet+status) → ambil header `location` → `curl -X PUT -H "Content-Type: video/mp4" --data-binary @file.mp4 "<location>"`. Cek `channelTitle` = Sok Tahu di respons.

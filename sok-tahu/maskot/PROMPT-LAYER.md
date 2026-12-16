# Prompt ChatGPT — Pisah Layer Maskot Sok Tahu

Tujuan: memecah maskot jadi potongan PNG transparan supaya bisa digerakkan dengan kode (Remotion).

## Cara pakai
1. Buka chat baru di ChatGPT, **upload `maskot-utama.png`**.
2. Kirim **Prompt 0** dulu (aturan umum), lalu prompt 1, 2, 3, … satu per satu di chat yang sama.
3. Tiap hasil: download PNG, beri nama sesuai kolom "Nama file", taruh di `sok-tahu/maskot/layer/`.
4. Kalau hasilnya geser posisi/ukuran, bilang: *"Same canvas, same position and scale as the reference. Only change what I asked."*

---

## Prompt 0 — Aturan umum (kirim pertama)

```
This is my mascot "Sok Tahu": a fried tofu cube with black sunglasses and a cocky grin.
I want to animate it in code, so I need it split into separate transparent PNG layers.

Rules for EVERY image I ask for next:
- Exactly the same art style, colors, lighting, angle and proportions as the reference.
- Square canvas 1024x1024, fully transparent background (real PNG transparency, no checkerboard, no white).
- The tofu stays in exactly the same position and size on the canvas in every image,
  so the layers line up perfectly when stacked.
- Only draw the part I ask for. Nothing else: no shadow, no text, no extra decorations.
Reply "OK" if you understand.
```

---

## Layer dasar

| # | Nama file | Prompt |
|---|---|---|
| 1 | `badan.png` | `Draw ONLY the tofu body with NO face at all: no eyes, no eyebrows, no mouth, no sunglasses, no yellow sparkle lines. Keep the fried texture where the face was, so it looks like a plain tofu cube. Same position and size as the reference.` |
| 2 | `bayangan.png` | `Draw ONLY the soft brown shadow under the tofu, nothing else. Same position as the reference.` |
| 3 | `kacamata.png` | `Draw ONLY the black sunglasses, exactly as they sit on the face in the reference (same angle, size, position, reflections). Nothing else.` |
| 4 | `alis-normal.png` | `Draw ONLY the two eyebrows exactly as in the reference. Nothing else.` |
| 5 | `alis-naik.png` | `Draw ONLY the two eyebrows, raised high (surprised). Same style and same place on the face.` |
| 6 | `alis-marah.png` | `Draw ONLY the two eyebrows, angled down toward the center (annoyed / ngegas). Same style and place.` |
| 7 | `alis-songong.png` | `Draw ONLY the two eyebrows, one raised and one flat (smug, cocky). Same style and place.` |
| 8 | `kilau.png` | `Draw ONLY the yellow sparkle lines from the top-left of the reference. Nothing else.` |

## Mulut (untuk lip-sync) — semua di posisi mulut yang sama persis

| # | Nama file | Prompt |
|---|---|---|
| 9 | `mulut-tutup.png` | `Draw ONLY the mouth: closed, a confident smirk line. Same place, same size and style as the reference mouth. Nothing else.` |
| 10 | `mulut-kecil.png` | `Draw ONLY the mouth: slightly open, small gap, talking. Same place and style.` |
| 11 | `mulut-lebar.png` | `Draw ONLY the mouth: wide open like the reference (teeth and tongue visible). Same place and style.` |
| 12 | `mulut-o.png` | `Draw ONLY the mouth: round "O" shape, like saying "ooh". Same place and style.` |
| 13 | `mulut-e.png` | `Draw ONLY the mouth: wide flat "E/I" shape, teeth showing, like saying "eee". Same place and style.` |
| 14 | `mulut-mbp.png` | `Draw ONLY the mouth: lips pressed together tightly, like saying "M/B/P". Same place and style.` |

## Ekspresi tambahan

| # | Nama file | Prompt |
|---|---|---|
| 15 | `mulut-kaget.png` | `Draw ONLY the mouth: shocked, open, jaw dropped. Same place and style.` |
| 16 | `mulut-nyengir.png` | `Draw ONLY the mouth: awkward embarrassed grin, teeth clenched (caught being wrong). Same place and style.` |
| 17 | `mata.png` | `Draw ONLY the eyes that would be behind the sunglasses: cartoon eyes in the same style, for when the sunglasses slide down. Same place on the face. Nothing else.` |
| 18 | `mata-kedip.png` | `Draw ONLY the eyes closed (blinking), same place and style.` |
| 19 | `keringat.png` | `Draw ONLY one cartoon sweat drop on the upper right side of the tofu, same style. Nothing else.` |

## Tangan (opsional — buat nunjuk / pegang kopi)

| # | Nama file | Prompt |
|---|---|---|
| 20 | `tangan-kanan-tunjuk.png` | `Draw ONLY a small cartoon arm and hand in the same style (tofu-colored, simple, rubber-hose style), attached at the right side of the tofu, pointing up with the index finger. Nothing else.` |
| 21 | `tangan-kiri-gelas.png` | `Draw ONLY a small cartoon arm and hand on the left side of the tofu holding a plastic cup of iced palm-sugar coffee with a straw. Same style. Nothing else.` |
| 22 | `tangan-kiri-diam.png` | `Draw ONLY a small cartoon arm resting down on the left side of the tofu. Same style. Nothing else.` |

---

## Cek hasil (sebelum dipakai)
- [ ] Background benar-benar transparan (buka di HP/galeri, kelihatan kotak-kotak = transparan; putih = gagal).
- [ ] Semua 1024x1024.
- [ ] Kalau ditumpuk (badan → bayangan → alis → mulut → kacamata), posisinya pas.

Kalau background masih putih/kotak-kotak palsu, cukup kirim semua PNG ke Claude — bisa dihapus & diratakan posisinya pakai kode.

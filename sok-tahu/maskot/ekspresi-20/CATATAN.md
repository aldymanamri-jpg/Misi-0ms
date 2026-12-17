# Aset ekspresi Sok Tahu (20 ekspresi)

Sumber: `Sok_Tahu_Assets_Layered.zip`, kiriman user tanggal 2026-12-17. Ini aset resmi karakter.

- Kanvas: PNG RGBA 320x320. Tiap ekspresi punya nama file yang sama di semua folder.
- Folder:
  - `01_Mata`: mata dan alis
  - `02_Mulut`: mulut
  - `03_Kacamata`: kacamata
  - `04_Bentuk_Tahu`: satu badan dasar (`00_base_tahu.png`)
  - `05_Lain_lain`: efek
  - `06_Ekspresi_Utuh`: sprite utuh, kualitas paling bagus
- Urutan tumpuk layer: base → mata → mulut → kacamata → efek.
- 20 ekspresi:
  1. normal_confident
  2. happy
  3. laughing_hard
  4. touched
  5. crying_hard
  6. sad
  7. angry
  8. furious
  9. annoyed
  10. thinking
  11. curious
  12. suspicious
  13. shocked
  14. scared
  15. confused
  16. embarrassed
  17. smug
  18. in_love
  19. sleepy
  20. fired_up

Catatan teknis:
- Badan dasar hasil inpainting. Ada pita tekstur samar melintang di bagian tengah.
- Beberapa layer membawa sisa tepi: di kacamata ada garis tipis, dan rona merah "angry" ikut hilang di layer.
- Untuk tampilan besar, `06_Ekspresi_Utuh` paling aman. Resolusi 320px bakal blur kalau maskot ditampilkan di atas sekitar 350px.

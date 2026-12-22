# Rencana Implementasi: Shorts "Hewan Ditolong"

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Setiap hari otomatis membuat dan mengupload 1 Short hewan ditolong dengan narasi Indonesia, berdampingan dengan 1 kompilasi Idealis.

**Architecture:** `automation/animal_short.py` sudah bisa merender satu video dari `--video/--account`. Yang perlu ditambahkan ada tiga:
1. Daftar akun sumber dan pemilih video yang belum pernah dipakai.
2. Pembaca "ID yang sudah dipakai" dari deskripsi channel. Fungsi ini dipakai bersama dengan pipeline Idealis.
3. Upload lewat youtube-uploader.

Setelah itu, task terjadwal yang sudah ada diubah: dari 3 jam menjadi 2 jam (11:46 WIB dan 18:46 WIB). Prompt task memilih skrip berdasarkan jam saat dijalankan.

**Tech Stack:** Python 3 stdlib, yt-dlp, ffmpeg, Pillow, Gemini API lewat proxy (curl), node + youtube-uploader (`npx ts-node youtube-upload.ts`), pytest untuk unit test.

**Spec:** `docs/superpowers/specs/2026-12-22-animal-rescue-shorts-design.md`

## Global Constraints
- Berjalan di sesi terjadwal cloud: tanpa MCP dan tanpa push ke GitHub. Semua catatan "sudah dipakai" dibaca dari deskripsi video YouTube.
- Pilih video TikTok berdurasi 10–90 detik dan belum dipakai. Utamakan yang views-nya tertinggi.
- Kalau Gemini gagal atau video tidak relevan / ada teks bawaan, coba kandidat berikutnya (maksimal 3). Kalau semuanya gagal, **jangan upload**; keluar dengan pesan alasan.
- Upload publik, kategori **15** (Pets & Animals). Judul dari Gemini ditambah " 😱".
- Deskripsi berakhir dengan `Sumber video TikTok @<akun>: <id>`.
- Jadwal: `CRON_TZ=Asia/Jakarta 46 11,18 * * *`. Jam 11 menjalankan Idealis, jam 18 menjalankan hewan.
- Upload Idealis tidak boleh berubah perilakunya, selain cara membaca state yang dipindah ke modul bersama.

## Review Focus
1. **Semua akun sumber gagal di-list** (TikTok menolak). Cache lama harus tetap dipakai. Kalau tidak ada cache, keluar tanpa upload. Tes: `test_candidates_keep_cache_when_listing_fails`.
2. **ID TikTok dari akun hewan sama polanya dengan Idealis** (`7\d{18}`), sehingga kedua pipeline berbagi satu set "sudah dipakai". Ini aman karena ID TikTok unik. Tes: `test_used_ids_from_descriptions`.
3. **Video lama berawalan 6...** (misalnya `6988137904593702149` dari @tanyaj828) tidak cocok dengan pola `7\d{18}`, sehingga bisa terpakai dua kali. Pola harus menjadi `[67]\d{18}`. Tes: `test_used_ids_include_old_6_prefix`.
4. **Uploader gagal atau tidak mengembalikan link.** Skrip harus keluar dengan kode ≠ 0 dan menulis log. Tes: `test_upload_failure_exits_nonzero` dengan menjalankan perintah palsu.
5. **Prompt task terjadwal dijalankan di luar jam 11/18** (fire manual). Prompt harus punya aturan: jam WIB < 15 → Idealis, selain itu → hewan. Cara cek: baca prompt di `get_trigger`.

---

### Task 1: Modul state channel bersama

**Files:**
- Create: `automation/channel.py`
- Modify: `automation/daily_compilation.py` (`channel_state()` memanggil modul baru)
- Test: `tests/test_channel.py`

**Interfaces:**
- Produces:
  - `ids_from_descriptions(lines: list[str]) -> set[str]`. Input berupa baris JSON `{"title","description"}` dari `channel-state.js`. Menggunakan regex `\b([67]\d{18})\b`.
  - `last_number(lines: list[str]) -> int`. Mengambil nilai maksimum `Idealis #(\d+)` di judul, atau 0.
  - `read_channel() -> list[str]`. Menjalankan `node channel-state.js`; kalau gagal, `sys.exit` dengan pesan.

- [ ] **Step 1: Tulis test**
```python
from automation.channel import ids_from_descriptions, last_number
L = ['{"title":"3 Tantangan Logika Idealis #7 🤯","description":"Sumber video TikTok @idealis92: 7509665708083514680 7570933820573125906"}',
     '{"title":"Ngeri! Larva di Leher Kucing 😱","description":"Sumber video TikTok @tanyaj828: 6988137904593702149"}']
def test_used_ids_from_descriptions():
    assert {"7509665708083514680", "7570933820573125906"} <= ids_from_descriptions(L)
def test_used_ids_include_old_6_prefix():
    assert "6988137904593702149" in ids_from_descriptions(L)
def test_last_number():
    assert last_number(L) == 7
```
- [ ] **Step 2:** `python3 -m pytest tests/test_channel.py -q` → FAIL (module missing)
- [ ] **Step 3:** Buat `automation/channel.py` (tambahkan juga `tests/__init__.py` dan `automation/__init__.py` kosong). Ubah `daily_compilation.channel_state()` supaya mengembalikan `(ids_from_descriptions(l), last_number(l))` dengan `l = read_channel()`.
- [ ] **Step 4:** pytest PASS. Jalankan juga `python3 -c "import sys; sys.path.insert(0,'automation'); import daily_compilation as d; print(len(d.channel_state()[0]), d.channel_state()[1])"`. Hasilnya harus jumlah ID > 20 dan nomor ≥ 7.
- [ ] **Step 5:** Commit `"Share channel state between pipelines; count 6-prefixed TikTok ids"`

### Task 2: Akun sumber dan pemilih kandidat

**Files:**
- Create: `automation/animal_sources.txt` (satu akun per baris; `#` untuk komentar)
- Modify: `automation/animal_short.py`
- Test: `tests/test_animal_pick.py`

**Interfaces:**
- Consumes: `channel.ids_from_descriptions`, `channel.read_channel`.
- Produces:
  - `load_sources(path) -> list[str]`.
  - `list_candidates(accounts, cache: pathlib.Path, lister=_ytdlp_list) -> list[tuple[str, int, float, str, str]]`. Isi tuple: `(id, views, dur, account, title)`. Cache berupa TSV `automation/state/animal_videos.tsv`, di-refresh kalau umurnya > 3 hari. Kalau hasil listing kosong untuk semua akun, cache lama tetap dipakai.
  - `pick(cands, used: set[str], n=3) -> list[tuple]`. Mengambil video berdurasi 10–90 detik yang belum dipakai, diurutkan dari views tertinggi.

- [ ] **Step 1: Tulis test**
```python
def test_pick_filters_and_orders():
    c = [("1"*19,5,40,"a",""),("2"*19,9,40,"a",""),("3"*19,99,200,"a",""),("4"*19,50,30,"b","")]
    assert [x[0] for x in pick(c, used={"4"*19})] == ["2"*19, "1"*19]
def test_load_sources_skips_comments(tmp_path):
    p = tmp_path/"s.txt"; p.write_text("# x\ntanyaj828\n\n@bigfoot.monkey\n")
    assert load_sources(p) == ["tanyaj828", "bigfoot.monkey"]
def test_candidates_keep_cache_when_listing_fails(tmp_path):
    cache = tmp_path/"c.tsv"; cache.write_text("6988137904593702149\t24100000\t42\ttanyaj828\tkitten\n")
    os.utime(cache, (0, 0))  # stale
    assert list_candidates(["tanyaj828"], cache, lister=lambda a: [])[0][0] == "6988137904593702149"
```
- [ ] **Step 2:** pytest → FAIL
- [ ] **Step 3:** Implementasikan ketiga fungsi. `_ytdlp_list(account)` menjalankan `yt-dlp --flat-playlist --print "%(id)s\t%(view_count)s\t%(duration)s\t%(title)s" https://www.tiktok.com/@<account>`. Isi `animal_sources.txt` dengan akun yang listing-nya berhasil dan videonya tidak punya teks bawaan. Minimal `tanyaj828` dan `bigfoot.monkey`. Cari 3–8 akun tambahan lewat web search dan cek tiap akun dengan yt-dlp. **Jangan** masukkan @strangeincidents, karena videonya sudah ber-caption.
- [ ] **Step 4:** pytest PASS
- [ ] **Step 5:** Commit `"Animal Shorts: source accounts and unused-video picker"`

### Task 3: Jalan otomatis dan upload

**Files:**
- Modify: `automation/animal_short.py` (`main()`)
- Test: `tests/test_animal_upload.py`

**Interfaces:**
- Consumes: `pick`, `list_candidates`, `load_sources`, `read_channel`, `ids_from_descriptions`, serta `analyze` dan `build` yang sudah ada.
- Produces:
  - CLI `python3 automation/animal_short.py [--dry-run] [--video ID --account A]`. Tanpa `--video`, kandidat dipilih otomatis.
  - `upload(out, title, desc, cmd=None) -> str`. Mengembalikan link youtu.be; kalau gagal, `SystemExit`.
  - Baris stdout `UPLOADED https://youtu.be/...` saat berhasil.

- [ ] **Step 1: Tulis test**
```python
def test_upload_failure_exits_nonzero(tmp_path):
    with pytest.raises(SystemExit):
        upload(tmp_path/"x.mp4", "t", "d", cmd=["false"])
def test_description_has_source():
    assert description("Kucing", "tanyaj828", "6988137904593702149").endswith(
        "Sumber video TikTok @tanyaj828: 6988137904593702149")
```
- [ ] **Step 2:** pytest → FAIL
- [ ] **Step 3:** Implementasikan:
  - `description(animal, account, vid) -> str`, berisi kalimat ajakan, hashtag `#shorts #hewan #kucing #penyelamatanhewan #anabul`, lalu baris sumber.
  - `upload()`, yang menjalankan `npx ts-node youtube-upload.ts -v <out> -t <title> -d <desc> --tags "hewan,penyelamatan hewan,larva,botfly,kucing,anabul,shorts" -c 15 -p public` di `.claude/skills/youtube-uploader/scripts`.
  - `main()`: ambil `used` dari channel, lalu `pick(...)`. Untuk tiap kandidat (maksimal 3), download, `analyze` dan `build` dalam try/except. Kalau gagal, catat ke stderr dan lanjut ke kandidat berikutnya. Kalau semua gagal: `sys.exit("No usable animal video; nothing uploaded.")`. Judul upload: `info["title"][:95] + " 😱"`. Dengan `--dry-run`, cetak judul dan tidak upload.
- [ ] **Step 4:** Jalankan pytest (PASS), lalu `python3 automation/animal_short.py --dry-run`. Hasilnya harus `Built output/hewan-<id>.mp4` dan `[dry-run] would upload: ...`. Video yang terpilih bukan video yang sudah ada di channel.
- [ ] **Step 5:** Commit dan push `"Animal Shorts: automatic pick, retry and upload"`

### Task 4: Jadwal 2x sehari

**Files:** tidak ada. Perubahan dilakukan pada task terjadwal `trig_01HRtp2RF1Pfa4gBbqSErqTU`.

- [ ] **Step 1:** `update_trigger` dengan:
  - `cron_expression: "CRON_TZ=Asia/Jakarta 46 11,18 * * *"`
  - `name: "Upload Shorts harian (Idealis siang, Hewan malam)"`
  - prompt dengan langkah clone/install/cek env yang sama seperti sekarang, ditambah `pip install -q pillow` dan aturan: `H=$(TZ=Asia/Jakarta date +%H)`; kalau `H < 15`, jalankan `python3 automation/daily_compilation.py`, selain itu `python3 automation/animal_short.py`. Keduanya ditulis ke `/tmp/run.log` dan dilaporkan dari baris `UPLOADED`.
- [ ] **Step 2:** `get_trigger` dan pastikan cron serta prompt sesuai, lalu cek `next_run_at`.
- [ ] **Step 3:** Laporkan ke pengguna: jadwal baru dan upload pertama video hewan jam 18:46 WIB.

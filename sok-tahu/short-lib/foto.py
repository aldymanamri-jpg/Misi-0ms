#!/usr/bin/env python3
"""Ambil foto asli dari Wikimedia Commons (cuma lisensi bebas), simpan + catat kredit.
Pakai: foto.py <nama-short> <kunci> "<kata pencarian>" [indeks]
Hasil: animasi-tes/public/foto/<short>/<kunci>.jpg dan kredit di foto/<short>/kredit.json"""
import sys, json, time, re, os, urllib.request, urllib.parse, html
UA = "EduVideoAssetFetcher/1.0 (educational short videos)"
OK = re.compile(r"^(public domain|pd|cc0|cc by(-sa)?( \d\.\d)?|cc-by(-sa)?-\d\.\d)", re.I)
ROOT = os.path.join(os.path.dirname(__file__), "..", "animasi-tes", "public", "foto")

def get(url, tries=6):
    for i in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=40)
            return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 429 and i < tries - 1:
                time.sleep(15 * (i + 1)); continue
            raise

def clean(s): return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()

def main():
    short, key, q = sys.argv[1:4]
    idx = int(sys.argv[4]) if len(sys.argv) > 4 else 0
    p = {"action": "query", "format": "json", "generator": "search", "gsrnamespace": 6, "gsrsearch": q, "gsrlimit": 20,
         "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime", "iiurlwidth": 1600}
    d = json.loads(get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)))
    pages = sorted(d.get("query", {}).get("pages", {}).values(), key=lambda x: x.get("index", 99))
    good = []
    for pg in pages:
        ii = pg["imageinfo"][0]; m = ii.get("extmetadata", {})
        lic = clean(m.get("LicenseShortName", {}).get("value"))
        if not OK.match(lic) or ii["width"] < 800 or ii.get("mime","image/jpeg") not in ("image/jpeg","image/png","image/tiff","image/webp"): continue
        good.append({"title": pg["title"], "lic": lic, "artist": clean(m.get("Artist", {}).get("value"))[:80], "url": ii.get("thumburl") or ii["url"], "page": ii.get("descriptionurl"), "w": ii["width"], "h": ii["height"]})
    if not good: print("TIDAK ADA foto berlisensi bebas untuk:", q); sys.exit(2)
    for i, g in enumerate(good[:8]): print(i, g["lic"], g["w"], "x", g["h"], "|", g["title"][:70], "|", g["artist"][:40])
    g = good[min(idx, len(good) - 1)]
    out = os.path.join(ROOT, short); os.makedirs(out, exist_ok=True)
    img = get(g["url"])
    if len(img) < 20000: print("GAGAL unduh foto (terlalu kecil)"); sys.exit(3)
    open(os.path.join(out, f"{key}.jpg"), "wb").write(img)
    kp = os.path.join(out, "kredit.json"); kr = json.load(open(kp)) if os.path.exists(kp) else {}
    kr[key] = {"judul": g["title"], "lisensi": g["lic"], "oleh": g["artist"] or "Wikimedia Commons", "sumber": g["page"]}
    json.dump(kr, open(kp, "w"), ensure_ascii=False, indent=1)
    print("SIMPAN", key, "->", g["title"], "|", g["lic"], "|", g["artist"])

main()

#!/usr/bin/env python3
"""Daily "3 Tantangan Logika" compilation: pick 3 unused TikTok videos from
@idealis92, cut the best part of each, add title/countdown/transitions/SFX,
upload to YouTube with the youtube-uploader skill, and record what was used.

Usage: python3 automation/daily_compilation.py [--dry-run]
Needs: yt-dlp, ffmpeg, node deps in .claude/skills/youtube-uploader/scripts,
and YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET / YOUTUBE_REFRESH_TOKEN in env.
"""
import base64, datetime, json, os, pathlib, re, subprocess, sys, tempfile, time

ROOT = pathlib.Path(__file__).resolve().parent
REPO = ROOT.parent
STATE, SFX = ROOT / "state", ROOT / "sfx"
UPLOADER = REPO / ".claude/skills/youtube-uploader/scripts"
ACCOUNT = "https://www.tiktok.com/@idealis92"
FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
GEMINI_MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash"]
GEMINI = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent"
VF = "scale=1080:1920:flags=lanczos,eq=saturation=1.2:contrast=1.05,fps=30"
ENC = "-c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 160k -ar 44100 -ac 2".split()
SFX_FOR = {"fail": ["trombone", "boing"], "success": ["tada"], "money": ["kaching"], "surprise": ["huh"]}
SFX_VOL = {"huh": 2.0, "trombone": 1.3, "tada": 2.2, "airhorn": 3.5, "kaching": 2.0, "boing": 2.0}
BLACK = 0.3


def sh(cmd, **kw):
    return subprocess.run(cmd, check=True, **kw)


def ff(*args):
    sh(["ffmpeg", "-v", "error", "-y", *args])


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def list_videos():
    """TikTok listing, cached in state/videos.tsv; refreshed when older than 3 days (keeps the cache if TikTok refuses)."""
    cache = STATE / "videos.tsv"
    fresh = cache.exists() and time.time() - cache.stat().st_mtime < 3 * 86400
    if not fresh:
        for attempt in range(3):
            r = subprocess.run(["yt-dlp", "--flat-playlist", "--no-warnings", "--print",
                                "%(id)s\t%(view_count)s\t%(duration)s\t%(title)s", ACCOUNT],
                               capture_output=True, text=True)
            lines = [l for l in r.stdout.splitlines() if l.split("\t")[0].isdigit()]
            if len(lines) > 100:
                cache.write_text("\n".join(lines) + "\n")
                break
            print(f"TikTok listing attempt {attempt + 1} failed: {r.stderr[-200:]}", file=sys.stderr)
            time.sleep(60)
    if not cache.exists():
        sys.exit("No TikTok listing available; nothing uploaded.")
    vids = []
    for line in cache.read_text().splitlines():
        p = line.split("\t")
        if len(p) >= 3 and p[0].isdigit():
            views = int(p[1]) if p[1].isdigit() else 0
            try:
                dur = float(p[2])
            except ValueError:
                dur = 0
            vids.append((p[0], views, dur, p[3] if len(p) > 3 else ""))
    return vids


def gemini(path, mime, prompt):
    body = {"contents": [{"parts": [{"inline_data": {"mime_type": mime, "data": base64.b64encode(path.read_bytes()).decode()}},
                                    {"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json"}}
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(body, f)
    try:
        for attempt in range(1):  # 503 (busy) / 429 (quota): move on to the next model right away
            for model in GEMINI_MODELS:
                r = subprocess.run(["curl", "-s", "--max-time", "90", "-X", "POST", GEMINI.format(model),
                                    "-H", "Content-Type: application/json", "-H", "x-goog-api-key: dummy", "-d", "@" + f.name],
                                   capture_output=True, text=True)
                try:
                    d = json.loads(r.stdout)
                    return json.loads(d["candidates"][0]["content"]["parts"][0]["text"])
                except (ValueError, KeyError, IndexError):
                    print(f"Gemini {model} failed: {r.stdout[:160]!r}", file=sys.stderr)
        raise RuntimeError("Gemini gave no usable answer")
    finally:
        os.unlink(f.name)


def loudest_window(video, dur, length=20.0):
    """Climax guess without Gemini: the window ending ~4 s after the loudest second in the 2nd half."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    import array
    a = array.array("h", raw)
    sec = [sum(x * x for x in a[i:i + 8000]) for i in range(0, len(a) - 8000, 8000)]
    half = len(sec) // 2
    peak = max(range(half, len(sec)), key=lambda i: sec[i]) if len(sec) > half else int(dur)
    end = min(dur, peak + 4.0)
    return [max(10.0, end - length), end]


def analyze(video, work):
    """Ask Gemini for a label, 1-2 parts (25-35 s total) and SFX events; validate, else fall back."""
    dur = duration(video)
    climax = loudest_window(video, dur)
    # label None -> build() shows "Level Mudah/Sedang/Sulit"; "ta-da" on the loudest moment
    fallback = {"label": None, "parts": [[0, 8.0], climax], "events": [{"t": climax[1] - 4.0, "type": "success"}]}
    # Small proxy (~1-2 MB) so the Gemini request is fast; Gemini samples ~1 fps anyway
    src, mime = work / (video.stem + "_proxy.mp4"), "video/mp4"
    ff("-i", str(video), "-vf", "scale=270:-2,fps=2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "34",
       "-c:a", "aac", "-ac", "1", "-b:a", "32k", str(src))
    prompt = (f"Video tantangan logika berhadiah uang dari kreator Idealis, durasi {dur:.1f} detik. "
              "Kembalikan JSON saja: {\"label\": nama benda/tantangan 1 kata yang TERLIHAT di video (contoh: Sampah, Bola, Magnet, Gelas), "
              "\"parts\": [[mulai, selesai], ...] 1 atau 2 potongan berurutan, total 25-35 detik, yang mencakup penjelasan "
              "tantangan dan klimaks (berhasil/gagal/serah uang), \"events\": [{\"t\": detik, \"type\": \"fail|success|money|surprise\"}] "
              "maksimal 4 momen paling jelas}. Semua waktu dalam detik dari awal video, mulai < selesai.")
    try:
        a = gemini(src, mime, prompt)
        parts = sorted([[float(s), float(e)] for s, e in a["parts"]])
        ok = all(0 <= s < e <= dur + 0.5 for s, e in parts) and 20 <= sum(e - s for s, e in parts) <= 40
        ok = ok and all(parts[i][1] <= parts[i + 1][0] for i in range(len(parts) - 1))
        label = re.sub(r"[^A-Za-z0-9 ]", "", str(a.get("label", ""))).strip().title()[:14] or "Tantangan"
        events = [e for e in a.get("events", []) if e.get("type") in SFX_FOR and isinstance(e.get("t"), (int, float))]
        if ok:
            return {"label": label, "parts": [[s, min(e, dur)] for s, e in parts], "events": events}
        print("Gemini parts invalid, using fallback:", parts, file=sys.stderr)
        fallback["label"] = label
    except Exception as ex:  # network / JSON problems: keep going with the fallback cut
        print("Gemini failed, using fallback:", ex, file=sys.stderr)
    return fallback


def drawtext(text, size, color, border, bcolor, x, y):
    return f"drawtext=fontfile={FONT}:text='{text}':fontsize={size}:fontcolor={color}:borderw={border}:bordercolor={bcolor}:x={x}:y={y}"


def build(picks, number, work, out):
    """picks: list of (id, info) ordered #3, #2, #1. Returns final mp4 path."""
    title = (drawtext("3 TANTANGAN LOGIKA", 84, "0xE5141B", 7, "0xFFD400", "(w-text_w)/2", 150) + "," +
             drawtext(f"IDEALIS #{number}", 104, "0xE5141B", 8, "0xFFD400", "(w-text_w)/2", 250))
    level = {3: "Level Mudah", 2: "Level Sedang", 1: "Level Sulit"}
    labels = {3 - i: info["label"] or level[3 - i] for i, (_, info) in enumerate(picks)}
    seg_files, sfx_at, t0, fail_n = [], [], 0.0, 0
    for i, (vid, info) in enumerate(picks):
        rank = 3 - i
        parts, t_part = [], t0
        for j, (s, e) in enumerate(info["parts"]):
            pf = work / f"p{rank}_{j}.mp4"
            ff("-ss", f"{s:.2f}", "-to", f"{e:.2f}", "-i", str(work / f"{vid}.mp4"), "-vf", VF, "-af", "aresample=44100", *ENC, str(pf))
            plen = duration(pf)
            for ev in info["events"]:
                if s <= ev["t"] < e:
                    names = SFX_FOR[ev["type"]]
                    name = names[fail_n % len(names)] if ev["type"] == "fail" else names[0]
                    fail_n += ev["type"] == "fail"
                    at = t_part + ev["t"] - s
                    sfx_at.append((name, at))
                    if ev["type"] == "success" and rank == 1:
                        sfx_at.append(("airhorn", at + 1.8))
            parts.append(pf)
            t_part += plen
        lst = work / f"l{rank}.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in parts))
        raw = work / f"raw{rank}.mp4"
        ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(raw))
        items = []
        for n in range(rank, 4):
            color = "0xFFD400" if n == rank else "white"
            items.append(drawtext(f"{n}. {labels[n]}", 64, color, 5, "black", 60, 1250 + (n - 1) * 90))
        seg = work / f"seg{rank}.mp4"
        ff("-i", str(raw), "-vf", title + "," + ",".join(items), *ENC, str(seg))
        seg_files.append(seg)
        t0 = t_part + BLACK
    blk = work / "blk.mp4"
    ff("-f", "lavfi", "-i", f"color=black:s=1080x1920:r=30:d={BLACK}", "-f", "lavfi", "-i",
       f"anoisesrc=d={BLACK}:c=pink:a=0.6,highpass=f=800,lowpass=f=6000,afade=t=in:d=0.12,afade=t=out:st=0.12:d=0.18,aformat=channel_layouts=stereo",
       *ENC, "-shortest", str(blk))
    allt = work / "all.txt"
    allt.write_text(f"file '{seg_files[0]}'\nfile '{blk}'\nfile '{seg_files[1]}'\nfile '{blk}'\nfile '{seg_files[2]}'\n")
    joined = work / "joined.mp4"
    ff("-f", "concat", "-safe", "0", "-i", str(allt), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "160k", "-ar", "44100", str(joined))
    inputs, fc, mix = [], "", "[0:a]"
    for k, (name, at) in enumerate(sfx_at, 1):
        ms = int(at * 1000)
        inputs += ["-i", str(SFX / f"{name}.mp3")]
        fc += f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,volume={SFX_VOL[name]},adelay={ms}|{ms}[s{k}];"
        mix += f"[s{k}]"
    fc += f"{mix}amix=inputs={len(sfx_at) + 1}:normalize=0:duration=first,alimiter=limit=0.9[a]"
    ff("-i", str(joined), *inputs, "-filter_complex", fc, "-map", "0:v", "-map", "[a]",
       "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(out))
    return sfx_at


def channel_state():
    """Used TikTok IDs and last number, read back from the channel itself (descriptions carry the IDs),
    so scheduled sessions that cannot push to GitHub still never repeat a video."""
    r = subprocess.run(["node", "channel-state.js"], cwd=UPLOADER, capture_output=True, text=True)
    if r.returncode:
        sys.exit("Could not read channel state; nothing uploaded. " + r.stderr[-300:])
    used, last = set(), 0
    for line in r.stdout.splitlines():
        v = json.loads(line)
        used |= set(re.findall(r"\b(7\d{18})\b", v["description"]))
        m = re.search(r"Idealis #(\d+)", v["title"])
        if m:
            last = max(last, int(m.group(1)))
    return used, last


def main():
    dry = "--dry-run" in sys.argv
    used = set((STATE / "used_ids.txt").read_text().split())
    number = int((STATE / "counter.txt").read_text().strip())
    ch_used, ch_last = channel_state()
    used |= ch_used
    number = max(number, ch_last) + 1
    vids = [v for v in list_videos() if v[0] not in used and 30 <= v[2] <= 180]
    if len(vids) < 3:
        sys.exit(f"Only {len(vids)} unused TikTok videos left; nothing uploaded.")
    top3 = sorted(vids, key=lambda v: -v[1])[:3]
    order = sorted(top3, key=lambda v: v[1])  # least viewed first -> #3, most viewed last -> #1
    work = pathlib.Path(tempfile.mkdtemp(prefix="daily_"))
    picks = []
    for vid, views, _, ttl in order:
        sh(["yt-dlp", "-q", "--no-warnings", "-o", str(work / f"{vid}.%(ext)s"),
            f"{ACCOUNT}/video/{vid}"])
        info = analyze(work / f"{vid}.mp4", work)
        print(f"{vid} views={views} label={info['label']} parts={info['parts']} events={info['events']}")
        picks.append((vid, info))
    out = REPO / "output" / f"idealis-{number}.mp4"
    out.parent.mkdir(exist_ok=True)
    sfx_at = build(picks, number, work, out)
    print("SFX:", sfx_at)
    print(f"Built {out} ({out.stat().st_size / 1e6:.1f} MB, {duration(out):.1f} s)")
    labels = ", ".join(info["label"] or "tantangan seru" for _, info in reversed(picks))
    yt_title = f"3 Tantangan Logika Idealis #{number} 🤯 #pikirkansecaralogika"
    desc = (f"3 tantangan logika dari Idealis92: {labels}. Kamu bisa jawab yang mana? Tulis di komentar! "
            "#pikirkansecaralogika #masterlogika #idealis92 #shorts\n\n"
            "Sumber video TikTok @idealis92: " + " ".join(vid for vid, _ in picks))
    if dry:
        print("[dry-run] would upload:", yt_title)
        return
    r = subprocess.run(["npx", "ts-node", "youtube-upload.ts", "-v", str(out), "-t", yt_title, "-d", desc,
                        "--tags", "pikirkan secara logika,master logika,idealis92,tantangan logika,teka teki,shorts",
                        "-c", "24", "-p", "public"], cwd=UPLOADER, capture_output=True, text=True)
    print(r.stdout[-800:], r.stderr[-800:])
    m = re.search(r"https://youtu\.be/[\w-]+", r.stdout)
    if r.returncode or not m:
        sys.exit("Upload failed; state not updated.")
    ids = [vid for vid, _ in picks]
    with open(STATE / "used_ids.txt", "a") as f:
        f.write("".join(i + "\n" for i in ids))
    (STATE / "counter.txt").write_text(f"{number}\n")
    with open(STATE / "uploads.log", "a") as f:
        f.write(f"{datetime.datetime.utcnow():%Y-%m-%d %H:%M}Z\t{number}\t{','.join(ids)}\t{m.group(0)}\n")
    print("UPLOADED", m.group(0))


if __name__ == "__main__":
    main()

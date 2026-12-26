#!/usr/bin/env python3
"""Long (8-12 min, 16:9) "Top N Tantangan Logika Idealis" compilation, for watch hours.

Counts down from #N to #1 (most viewed last). Each clip: the vertical TikTok in the middle over a blurred copy,
the rank and challenge on the left, NO!/YES! pops, whoosh between clips, SFX and a backsound. The description has
chapters. Clips already used in an earlier compilation (its description lists their IDs) are skipped; Shorts may
share clips with a compilation.

Usage: python3 automation/long_compilation.py [--dry-run] [--n 15] [--work DIR]
"""
import json, pathlib, re, subprocess, sys, tempfile, textwrap

ROOT = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))
import daily_compilation as dc  # noqa: E402
from channel import TIKTOK_ID, read_channel  # noqa: E402
from music import bed, fetch  # noqa: E402

FONT = dc.FONT
W, H = 1920, 1080
FG_W = 608  # 9:16 clip at full height
PANEL = (W - FG_W) // 2  # width of each side panel
MOODS = ["comedy-moment", "lucu-komedi", "plot-twist", "momen-aneh", "upbeat-explain"]
SERIES = "Tantangan Logika Idealis"
VOL = {"huh": 2.0, "trombone": 1.3, "tada": 2.2, "airhorn": 3.5, "kaching": 2.0, "boing": 2.0}


def compilation_ids(lines):
    """(TikTok IDs used by earlier compilations, how many compilations exist)."""
    used, n = set(), 0
    for line in lines:
        v = json.loads(line)
        if SERIES in v["title"] and re.match(r"Top \d+", v["title"]):
            n += 1
            used |= set(TIKTOK_ID.findall(v["description"]))
    return used, n


def pick(vids, used, n):
    """n most viewed unused videos of 30-180 s, ordered for a countdown: least viewed first (#n), best last (#1)."""
    ok = [v for v in vids if v[0] not in used and 30 <= v[2] <= 180]
    return sorted(sorted(ok, key=lambda v: -v[1])[:n], key=lambda v: v[1])


def chapters(starts, labels):
    """YouTube chapters: first at 0:00, each at least 10 s long."""
    out = []
    for t, label in zip(starts, labels):
        m, s = divmod(int(t), 60)
        out.append(f"{m}:{s:02d} {label}")
    return "\n".join(out)


def text_file(work, name, text):
    f = work / f"{name}.txt"
    f.write_text(text)
    return f


def clip(work, vid, info, rank, total, out):
    """One 1920x1080 segment; returns its moments (time, kind) for SFX."""
    parts = []
    for j, (s, e) in enumerate(info["parts"]):
        pf = work / f"lp{rank}_{j}.mp4"
        dc.ff("-ss", f"{s:.2f}", "-to", f"{e:.2f}", "-i", str(work / f"{vid}.mp4"),
              "-vf", "scale=1080:1920,fps=30", "-af", "aresample=44100", *dc.ENC, str(pf))
        parts.append((pf, s, e))
    lst = text_file(work, f"ll{rank}", "".join(f"file '{p}'\n" for p, _, _ in parts))
    raw = work / f"lraw{rank}.mp4"
    dc.ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(raw))
    moments, t = [], 0.0
    for pf, s, e in parts:
        for ev in info["events"]:
            if s <= ev["t"] < e:
                moments.append((t + ev["t"] - s, "climax" if ev.get("guess") else ev["type"]))
        t += dc.duration(pf)
    # Layout: blurred background, clip in the middle, rank + challenge on the left, series tag on the right
    left = PANEL // 2
    items = [f"[0:v]split[a][b];[a]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},boxblur=30:5,"
             f"eq=brightness=-0.25[bg];[b]scale={FG_W}:{H},eq=saturation=1.2:contrast=1.05[fg];"
             f"[bg][fg]overlay=(W-w)/2:0"]
    draw = [f"drawtext=fontfile={FONT}:text='#{rank}':fontsize=220:fontcolor=0xFFD400:borderw=10:bordercolor=black"
            f":x={left}-text_w/2:y=150"]
    for k, line in enumerate(textwrap.wrap(info["challenge"] or "TANTANGAN LOGIKA", 16)[:5]):
        f = text_file(work, f"lc{rank}_{k}", line)
        draw.append(f"drawtext=fontfile={FONT}:textfile='{f}':fontsize=54:fontcolor=white:borderw=5:bordercolor=black"
                    f":x={left}-text_w/2:y={460 + k * 72}")
    right = W - PANEL // 2
    tag = text_file(work, "ltag", "KAMU BISA?")
    draw.append(f"drawtext=fontfile={FONT}:textfile='{tag}':fontsize=64:fontcolor=white:borderw=6:bordercolor=black"
                f":x={right}-text_w/2:y=420")
    left_n = text_file(work, f"lleft{rank}", f"{rank - 1} lagi menuju #1" if rank > 1 else "INI YANG TERSULIT!")
    draw.append(f"drawtext=fontfile={FONT}:textfile='{left_n}':fontsize=40:fontcolor=0xFFD400:borderw=4:bordercolor=black"
                f":x={right}-text_w/2:y=520")
    for mt, kind in moments:
        if kind in dc.POP:
            word, color = dc.POP[kind]
            draw.append(dc.drawtext(word, 200, color, 12, "white", "(w-text_w)/2", 440,
                                    f":enable='between(t,{mt:.2f},{mt + dc.POP_LEN:.2f})'"))
    fc = items[0] + "," + ",".join(draw) + "[v]"
    dc.ff("-i", str(raw), "-filter_complex", fc, "-map", "[v]", "-map", "0:a", *dc.ENC, str(out))
    return moments


def thumbnail(work, video, at, text, out):
    from PIL import Image, ImageDraw, ImageFont
    frame = work / "thumb_src.jpg"
    dc.ff("-ss", f"{at:.2f}", "-i", str(video), "-frames:v", "1", str(frame))
    img = Image.open(frame).convert("RGB")
    bg = img.resize((1280, int(img.height * 1280 / img.width))).crop((0, 0, 1280, 720))
    from PIL import ImageFilter, ImageEnhance
    bg = ImageEnhance.Brightness(bg.filter(ImageFilter.GaussianBlur(18))).enhance(0.6)
    fg = img.resize((int(img.width * 720 / img.height), 720))
    bg.paste(fg, (1280 - fg.width, 0))
    d = ImageDraw.Draw(bg)
    font = ImageFont.truetype(FONT, 96)
    y = 120
    for line in textwrap.wrap(text, 12)[:4]:
        d.text((50, y), line, font=font, fill=(255, 212, 0), stroke_width=8, stroke_fill=(0, 0, 0))
        y += 120
    bg.save(out, quality=92)


def main():
    dry = "--dry-run" in sys.argv
    args = sys.argv[1:]
    n = int(args[args.index("--n") + 1]) if "--n" in args else 15
    work = pathlib.Path(args[args.index("--work") + 1]) if "--work" in args else pathlib.Path(tempfile.mkdtemp(prefix="long_"))
    work.mkdir(parents=True, exist_ok=True)
    used, done = compilation_ids(read_channel())
    number = done + 1
    picks = pick(dc.list_videos(), used, n)
    if len(picks) < n:
        sys.exit(f"Only {len(picks)} unused videos; nothing uploaded.")
    segs, sfx, starts, labels, t0, fails = [], [], [], [], 0.0, 0
    for i, (vid, views, _, ttl) in enumerate(picks):
        rank = n - i
        if not (work / f"{vid}.mp4").exists():
            dc.sh(["yt-dlp", "-q", "--no-warnings", "-o", str(work / f"{vid}.%(ext)s"), f"{dc.ACCOUNT}/video/{vid}"])
        cache = work / f"{vid}.analysis.json"
        if cache.exists():
            info = json.loads(cache.read_text())
        else:
            info = dc.analyze(work / f"{vid}.mp4", work)
            cache.write_text(json.dumps(info))
        info["challenge"] = dc.challenge_text(ttl)
        seg = work / f"lseg{rank}.mp4"
        moments = clip(work, vid, info, rank, n, seg)
        for mt, kind in moments:
            kind = "success" if kind == "climax" else kind
            names = dc.SFX_FOR[kind]
            sfx.append((names[fails % len(names)] if kind == "fail" else names[0], t0 + mt))
            fails += kind == "fail"
        starts.append(t0)
        labels.append(f"#{rank} {(info['challenge'] or info.get('label') or 'Tantangan').capitalize()}")
        segs.append(seg)
        t0 += dc.duration(seg)
        if rank > 1:
            sfx.append(("whoosh", max(0.0, t0 - dc.WHOOSH / 2)))
        print(f"#{rank} {vid} views={views} {info['challenge']!r} parts={info['parts']}", flush=True)
    dc.ff("-f", "lavfi", "-i", f"anoisesrc=d={dc.WHOOSH}:c=pink:a=0.6,highpass=f=800,lowpass=f=6000,"
          f"afade=t=in:d=0.15,afade=t=out:st=0.15:d=0.2,aformat=channel_layouts=stereo", str(work / "whoosh.wav"))
    joined = work / "ljoined.mp4"
    lst = text_file(work, "lall", "".join(f"file '{s}'\n" for s in segs))
    dc.ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5",
          "-c:a", "aac", "-b:a", "160k", "-ar", "44100", str(joined))
    total = dc.duration(joined)
    # Audio: programme + SFX + backsound. The backsound mood changes every ~4 clips so 10 minutes do not drag.
    inputs, fc, mix = [], "[0:a]asplit[prog][key];", "[prog]"
    for k, (name, at) in enumerate(sfx, 1):
        inputs += ["-i", str(work / "whoosh.wav" if name == "whoosh" else dc.SFX / f"{name}.mp3")]
        ms = int(at * 1000)
        fc += f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,volume={VOL.get(name, 1.0)},adelay={ms}|{ms}[s{k}];"
        mix += f"[s{k}]"
    track = fetch(MOODS[number % len(MOODS)], work)
    n_in = len(sfx) + 1
    if track:
        inputs += ["-i", str(track)]
        fc += bed(len(sfx) + 1, total, "[key]", "mus") + ";"
        mix += "[mus]"
        n_in += 1
    else:
        fc += "[key]anullsink;"
    fc += f"{mix}amix=inputs={n_in}:normalize=0:duration=first,alimiter=limit=0.9[a]"
    out = dc.REPO / "output" / f"kompilasi-{number}.mp4"
    out.parent.mkdir(exist_ok=True)
    dc.ff("-i", str(joined), *inputs, "-filter_complex", fc, "-map", "0:v", "-map", "[a]",
          "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p",
          "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(out))
    print(f"Built {out} ({out.stat().st_size / 1e6:.0f} MB, {total / 60:.1f} min)")
    best_vid = picks[-1][0]
    best = json.loads((work / f"{best_vid}.analysis.json").read_text())
    thumb = work / "thumb.jpg"
    thumbnail(work, work / f"{best_vid}.mp4", best["parts"][-1][1] - 3, f"TOP {n} TANTANGAN TERSULIT", thumb)
    title = f"Top {n} {SERIES} Paling Susah, Kamu Bisa Jawab? 🤯 (Kompilasi #{number})"
    desc = (f"Kompilasi {n} tantangan logika paling susah dari Idealis92, dari #{n} sampai #1 yang paling sulit. "
            "Berapa yang bisa kamu jawab? Tulis skor kamu di komentar!\n\n"
            + chapters(starts, labels)
            + "\n\n#idealis92 #tantanganlogika #pikirkansecaralogika #tekateki\n\n"
            "Sumber video TikTok @idealis92: " + " ".join(v[0] for v in picks))
    print("TITLE", title)
    if dry:
        print(desc)
        print("[dry-run] thumbnail", thumb)
        return
    r = subprocess.run(["npx", "ts-node", "youtube-upload.ts", "-v", str(out), "-t", title, "-d", desc,
                        "--tags", "idealis92,tantangan logika,teka teki,kompilasi idealis,pikirkan secara logika",
                        "-c", "24", "-p", "public", "--thumbnail", str(thumb)], cwd=dc.UPLOADER, capture_output=True, text=True)
    print(r.stdout[-800:], r.stderr[-800:])
    m = re.search(r"https://youtu\.be/[\w-]+", r.stdout)
    if r.returncode or not m:
        sys.exit("Upload failed.")
    print("UPLOADED", m.group(0))


if __name__ == "__main__":
    main()

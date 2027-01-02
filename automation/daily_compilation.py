#!/usr/bin/env python3
"""Daily "3 Tantangan Logika" compilation: pick 3 unused TikTok videos from
@idealis92, cut the best part of each, add hook text, 3-2-1 ranking, whoosh cuts and SFX,
upload to YouTube with the youtube-uploader skill, and record what was used.

Usage: python3 automation/daily_compilation.py [--dry-run]
Needs: yt-dlp, ffmpeg, node deps in .claude/skills/youtube-uploader/scripts,
and YOUTUBE_CLIENT_ID / YOUTUBE_CLIENT_SECRET / YOUTUBE_REFRESH_TOKEN in env.
"""
import base64, datetime, json, os, pathlib, re, subprocess, sys, tempfile, textwrap, time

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
POP = {"fail": ("NO!", "0xFF2A2A"), "success": ("YES!", "0x2EE65C")}  # meme text flashed on these moments
POP_LEN, ZOOM, ZOOM_LEN = 0.7, 1.18, 1.6  # seconds on screen; punch-in factor and length at the climax
WHOOSH = 0.35  # whoosh over each cut, starting a little before it (no black frames: they look like the end)


def challenge_text(caption):
    """TikTok caption -> on-screen challenge, e.g. 'PINDAHKAN TANPA DI ISI AIR DULUAN?'. Empty if nothing usable."""
    t = re.sub(r"#\S+|@\S+", " ", caption or "")
    t = re.sub(r"[^A-Za-z0-9 ,.!?-]", " ", t)
    t = re.sub(r"\s+", " ", t).strip(" ,.-")
    if not t:
        return ""
    t = t[:60].rsplit(" ", 1)[0] if len(t) > 60 else t
    return t.upper() + ("" if t[-1] in "?!" else "?")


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
    fallback = {"label": None, "parts": [[0, 8.0], climax], "events": [{"t": climax[1] - 4.0, "type": "success", "guess": True}]}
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


def drawtext(text, size, color, border, bcolor, x, y, extra=""):
    return f"drawtext=fontfile={FONT}:text='{text}':fontsize={size}:fontcolor={color}:borderw={border}:bordercolor={bcolor}:x={x}:y={y}{extra}"


def textlines(work, name, text, size, y0, width=22, extra=""):
    """Centered multi-line text; each line read from a file so captions need no escaping."""
    out = []
    for k, line in enumerate(textwrap.wrap(text, width)):
        f = work / f"{name}_{k}.txt"
        f.write_text(line)
        out.append(f"drawtext=fontfile={FONT}:textfile='{f}':fontsize={size}:fontcolor=white:borderw=6:bordercolor=black"
                   f":box=1:boxcolor=black@0.45:boxborderw=14:x=(w-text_w)/2:y={y0 + k * int(size * 1.35)}{extra}")
    return out


def build(picks, number, work, out):
    """picks: list of (id, info) ordered #3, #2, #1. Returns final mp4 path."""
    # Only two texts on screen: the hook (the challenge) on top, the 3-2-1 ranking at the bottom
    short = lambda c: " ".join(c.rstrip("?!").title().split()[:3])
    labels = {3 - i: info["label"] or (short(info["challenge"]) if info["challenge"] else "Tantangan")
              for i, (_, info) in enumerate(picks)}
    seg_files, sfx_at, t0, fail_n = [], [], 0.0, 0
    for i, (vid, info) in enumerate(picks):
        rank = 3 - i
        parts, t_part, moments = [], t0, []  # moments: (time within this clip, event type)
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
                    # a guessed moment (no Gemini) gets the zoom but no YES!/NO!: the outcome is unknown
                    moments.append((at - t0, "climax" if ev.get("guess") else ev["type"]))
                    if ev["type"] == "success" and rank == 1:
                        sfx_at.append(("airhorn", at + 1.8))
            parts.append(pf)
            t_part += plen
        lst = work / f"l{rank}.txt"
        lst.write_text("".join(f"file '{p}'\n" for p in parts))
        raw = work / f"raw{rank}.mp4"
        ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(raw))
        # Punch-in zoom on the climax (last success/money moment, else the last event)
        climax = [t for t, k in moments if k in ("success", "money", "climax")] or [t for t, _ in moments]
        items = []
        if climax:
            a = max(0.0, climax[-1] - 0.4)
            b = a + ZOOM_LEN
            z = f"if(between(it,{a:.2f},{b:.2f}),1+{ZOOM - 1}*min(1,(it-{a:.2f})/0.15),1)"
            items.append(f"zoompan=z='{z}':d=1:s=1080x1920:fps=30:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'")
        for t, k in moments:
            if k in POP:
                word, color = POP[k]
                items.append(drawtext(word, 230, color, 12, "white", "(w-text_w)/2", 760,
                                      f":enable='between(t,{t:.2f},{t + POP_LEN:.2f})'"))
        for n in range(rank, 4):
            color = "0xFFD400" if n == rank else "white"
            items.append(drawtext(f"{n}. {labels[n]}", 60, color, 5, "black", 60, 1250 + (n - 1) * 85))
        items += textlines(work, f"c{rank}", info["challenge"] or "3 TANTANGAN LOGIKA", 72, 170,
                           extra=":enable='lt(t,10)'")  # hook only for the first 10 s of each clip
        seg = work / f"seg{rank}.mp4"
        ff("-i", str(raw), "-vf", ",".join(items), *ENC, str(seg))
        seg_files.append(seg)
        t0 = t_part
        if rank > 1:
            sfx_at.append(("whoosh", max(0.0, t0 - WHOOSH / 2)))
    ff("-f", "lavfi", "-i", f"anoisesrc=d={WHOOSH}:c=pink:a=0.6,highpass=f=800,lowpass=f=6000,"
       f"afade=t=in:d=0.15,afade=t=out:st=0.15:d=0.2,aformat=channel_layouts=stereo", str(work / "whoosh.wav"))
    allt = work / "all.txt"
    allt.write_text("".join(f"file '{s}'\n" for s in seg_files))
    joined = work / "joined.mp4"
    ff("-f", "concat", "-safe", "0", "-i", str(allt), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5", "-c:a", "aac", "-b:a", "160k", "-ar", "44100", str(joined))
    inputs, fc, mix = [], "[0:a]asplit[prog][key];", "[prog]"
    for k, (name, at) in enumerate(sfx_at, 1):
        ms = int(at * 1000)
        inputs += ["-i", str(work / "whoosh.wav" if name == "whoosh" else SFX / f"{name}.mp3")]
        fc += f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,volume={SFX_VOL.get(name, 1.0)},adelay={ms}|{ms}[s{k}];"
        mix += f"[s{k}]"
    # Backsound (rotating comedy moods), ducked under the clips' own sound
    from music import IDEALIS_ROTATION, bed, fetch
    track = fetch(IDEALIS_ROTATION[number % len(IDEALIS_ROTATION)], work)
    n_in = len(sfx_at) + 1
    if track:
        inputs += ["-i", str(track)]
        fc += bed(len(sfx_at) + 1, duration(joined), "[key]", "mus") + ";"
        mix += "[mus]"
        n_in += 1
    else:
        fc += "[key]anullsink;"
    fc += f"{mix}amix=inputs={n_in}:normalize=0:duration=first,alimiter=limit=0.9[a]"
    ff("-i", str(joined), *inputs, "-filter_complex", fc, "-map", "0:v", "-map", "[a]",
       "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(out))
    return sfx_at


TEASER = 1.3  # seconds of the payoff shown first, so the first second already makes people stay


def teaser_at(info):
    """Source time where the teaser starts: just before the last success/money moment, else the last event,
    else 3 s before the end of the last part."""
    evs = sorted(info["events"], key=lambda e: e["t"])
    pay = [e["t"] for e in evs if e["type"] in ("success", "money")] or [e["t"] for e in evs]
    return round(pay[-1] - 0.6, 2) if pay else info["parts"][-1][1] - 3.0


def build_one(vid, info, number, work, out):
    """Single-challenge Short (~30-40 s): 1.3 s teaser of the payoff, whoosh, then the challenge and result.
    Hook on top for 10 s, NO!/YES! pops, punch-in zoom on the climax, SFX and a backsound."""
    src = work / f"{vid}.mp4"
    tz = max(0.0, teaser_at(info))
    teaser = work / "t0.mp4"
    ff("-ss", f"{tz:.2f}", "-t", f"{TEASER}", "-i", str(src), "-vf", VF, "-af", "aresample=44100", *ENC, str(teaser))
    parts, t_part, moments, sfx_at, fail_n = [], 0.0, [], [], 0
    for j, (s, e) in enumerate(info["parts"]):
        pf = work / f"p1_{j}.mp4"
        ff("-ss", f"{s:.2f}", "-to", f"{e:.2f}", "-i", str(src), "-vf", VF, "-af", "aresample=44100", *ENC, str(pf))
        for ev in info["events"]:
            if s <= ev["t"] < e:
                names = SFX_FOR[ev["type"]]
                name = names[fail_n % len(names)] if ev["type"] == "fail" else names[0]
                fail_n += ev["type"] == "fail"
                at = t_part + ev["t"] - s
                sfx_at.append((name, at))
                moments.append((at, "climax" if ev.get("guess") else ev["type"]))
                if ev["type"] in ("success", "money"):
                    sfx_at.append(("airhorn", at + 1.8))
        parts.append(pf)
        t_part += duration(pf)
    lst = work / "l1.txt"
    lst.write_text("".join(f"file '{p}'\n" for p in parts))
    raw = work / "raw1.mp4"
    ff("-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(raw))
    items = []
    climax = [t for t, k in moments if k in ("success", "money", "climax")] or [t for t, _ in moments]
    if climax:
        a = max(0.0, climax[-1] - 0.4)
        z = f"if(between(it,{a:.2f},{a + ZOOM_LEN:.2f}),1+{ZOOM - 1}*min(1,(it-{a:.2f})/0.15),1)"
        items.append(f"zoompan=z='{z}':d=1:s=1080x1920:fps=30:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'")
    for t, k in moments:
        if k in POP:
            word, color = POP[k]
            items.append(drawtext(word, 230, color, 12, "white", "(w-text_w)/2", 760,
                                  f":enable='between(t,{t:.2f},{t + POP_LEN:.2f})'"))
    items += textlines(work, "c1", info["challenge"] or "TANTANGAN LOGIKA", 72, 170, extra=":enable='lt(t,10)'")
    main = work / "seg1.mp4"
    ff("-i", str(raw), "-vf", ",".join(items), *ENC, str(main))
    # teaser with a "tunggu endingnya" tag, then the challenge
    tag = work / "tag.txt"
    tag.write_text("TUNGGU ENDINGNYA!")
    tseg = work / "seg0.mp4"
    ff("-i", str(teaser), "-vf", f"drawtext=fontfile={FONT}:textfile='{tag}':fontsize=84:fontcolor=0xFFD400:borderw=8"
       ":bordercolor=black:x=(w-text_w)/2:y=230", *ENC, str(tseg))
    t0 = duration(tseg)
    sfx_at = [(n, a + t0) for n, a in sfx_at] + [("whoosh", max(0.0, t0 - WHOOSH / 2))]
    ff("-f", "lavfi", "-i", f"anoisesrc=d={WHOOSH}:c=pink:a=0.6,highpass=f=800,lowpass=f=6000,"
       f"afade=t=in:d=0.15,afade=t=out:st=0.15:d=0.2,aformat=channel_layouts=stereo", str(work / "whoosh.wav"))
    allt = work / "all.txt"
    allt.write_text(f"file '{tseg}'\nfile '{main}'\n")
    joined = work / "joined.mp4"
    ff("-f", "concat", "-safe", "0", "-i", str(allt), "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5",
       "-c:a", "aac", "-b:a", "160k", "-ar", "44100", str(joined))
    inputs, fc, mix = [], "[0:a]asplit[prog][key];", "[prog]"
    for k, (name, at) in enumerate(sfx_at, 1):
        ms = int(at * 1000)
        inputs += ["-i", str(work / "whoosh.wav" if name == "whoosh" else SFX / f"{name}.mp3")]
        fc += f"[{k}:a]aresample=44100,aformat=channel_layouts=stereo,volume={SFX_VOL.get(name, 1.0)},adelay={ms}|{ms}[s{k}];"
        mix += f"[s{k}]"
    from music import IDEALIS_ROTATION, bed, fetch
    track = fetch(IDEALIS_ROTATION[number % len(IDEALIS_ROTATION)], work)
    n_in = len(sfx_at) + 1
    if track:
        inputs += ["-i", str(track)]
        fc += bed(len(sfx_at) + 1, duration(joined), "[key]", "mus") + ";"
        mix += "[mus]"
        n_in += 1
    else:
        fc += "[key]anullsink;"
    fc += f"{mix}amix=inputs={n_in}:normalize=0:duration=first,alimiter=limit=0.9[a]"
    ff("-i", str(joined), *inputs, "-filter_complex", fc, "-map", "0:v", "-map", "[a]",
       "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(out))
    return sfx_at


def youtube_title(infos, number):
    """Emotional title like the channel's past hits ("Idealis Kalah..."), from the outcomes Gemini saw.
    A guessed outcome (Gemini down) makes no claim. Ends with "Idealis #N", which channel.py reads back."""
    known = [i for i in infos if i["events"] and not any(e.get("guess") for e in i["events"])]
    lost = sum(any(e["type"] in ("success", "money") for e in i["events"]) for i in known)
    if lost == 3:
        lead = "Idealis Kalah 3x Berturut-turut! 😭"
    elif lost:
        lead = f"Idealis Kalah {lost}x! 😭" if lost > 1 else "Idealis Kalah! 😭"
    elif len(known) == len(infos) and all(any(e["type"] == "fail" for e in i["events"]) for i in known):
        lead = "Gagal! Idealis Menang 😎" if len(infos) == 1 else "Semua Gagal! Idealis Menang Telak 😎"
    else:
        lead = "Kamu Bisa Jawab? 🤔"
    tail = f" | Tantangan Logika Idealis #{number} 🤯"
    hook = (infos[-1]["challenge"] or "").capitalize()
    room = 100 - len(lead) - len(tail) - 1
    if len(hook) > room:
        hook = hook[:room].rsplit(" ", 1)[0]
    return f"{lead} {hook}{tail}" if hook else lead + tail


def channel_state():
    """Used TikTok IDs and last number, read back from the channel (see channel.py)."""
    from channel import ids_from_descriptions, last_number, read_channel
    lines = read_channel()
    return ids_from_descriptions(lines), last_number(lines)


def main():
    dry = "--dry-run" in sys.argv
    used = set((STATE / "used_ids.txt").read_text().split())
    number = int((STATE / "counter.txt").read_text().strip())
    ch_used, ch_last = channel_state()
    used |= ch_used
    number = max(number, ch_last) + 1
    vids = [v for v in list_videos() if v[0] not in used and 30 <= v[2] <= 180]
    if not vids:
        sys.exit("No unused TikTok videos left; nothing uploaded.")
    # One challenge per Short (shorter Shorts are watched to the end more often; the 3-in-1 lost viewers)
    order = sorted(vids, key=lambda v: -v[1])[:1]
    work = pathlib.Path(tempfile.mkdtemp(prefix="daily_"))
    picks = []
    for vid, views, _, ttl in order:
        sh(["yt-dlp", "-q", "--no-warnings", "-o", str(work / f"{vid}.%(ext)s"),
            f"{ACCOUNT}/video/{vid}"])
        info = analyze(work / f"{vid}.mp4", work)
        info["challenge"] = challenge_text(ttl)
        print(f"{vid} views={views} label={info['label']} challenge={info['challenge']!r} parts={info['parts']} events={info['events']}")
        picks.append((vid, info))
    out = REPO / "output" / f"idealis-{number}.mp4"
    out.parent.mkdir(exist_ok=True)
    sfx_at = build_one(picks[0][0], picks[0][1], number, work, out)
    print("SFX:", sfx_at)
    print(f"Built {out} ({out.stat().st_size / 1e6:.1f} MB, {duration(out):.1f} s)")
    yt_title = youtube_title([info for _, info in picks], number)
    challenge = picks[0][1]["challenge"].capitalize() or "Tantangan logika seru"
    desc = (f"Tantangan logika dari Idealis92: {challenge}\n\nKamu bisa jawab? Tulis caranya di komentar! "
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

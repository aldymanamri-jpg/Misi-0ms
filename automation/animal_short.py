#!/usr/bin/env python3
"""Animal-rescue Short: take a TikTok video of an animal having a larva/parasite removed,
let Gemini pick the best 20-45 s and write an Indonesian narration, voice it with Gemini TTS,
and edit a 1080x1920 video (blurred background, word captions, hook text).

Usage: python3 automation/animal_short.py --video <tiktok_id> --account <name> [--out path]
Does not upload (sample/spike stage).
"""
import argparse, base64, json, pathlib, re, subprocess, sys, tempfile, time, wave

ROOT = pathlib.Path(__file__).resolve().parent
REPO = ROOT.parent
FONT = "/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
TEXT_MODELS = ["gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash", "gemini-3.5-flash"]
TTS_MODELS = ["gemini-3.8-flash-tts", "gemini-2.5-flash-preview-tts"]
VOICE = "Charon"  # warm, storytelling male voice
sys.path.insert(0, str(ROOT))
from music import MOODS, bed, fetch as fetch_music  # noqa: E402

MAXW = 960  # px: on-screen text never wider than this


def fit(text, size):
    """Largest font size <= size at which text fits in MAXW px."""
    from PIL import ImageFont
    while size > 36 and ImageFont.truetype(FONT, size).getlength(text) > MAXW:
        size -= 4
    return size


API = "https://generativelanguage.googleapis.com/v1beta/models/{}:generateContent"


def load_sources(path):
    """Account names from a text file: one per line, '#' comments, optional leading '@'."""
    out = []
    for line in pathlib.Path(path).read_text().splitlines():
        line = line.split("#", 1)[0].strip().lstrip("@")
        if line:
            out.append(line)
    return out


def _ytdlp_list(account):
    r = subprocess.run(["yt-dlp", "--flat-playlist", "--no-warnings", "--print",
                        "%(id)s\t%(view_count)s\t%(duration)s\t%(title)s", f"https://www.tiktok.com/@{account}"],
                       capture_output=True, text=True)
    return [l for l in r.stdout.splitlines() if l.split("\t")[0].isdigit()]


def list_candidates(accounts, cache, lister=_ytdlp_list):
    """(id, views, dur, account, title) for every video of the source accounts. Cached in a TSV for 3 days;
    if TikTok gives nothing, the old cache is kept."""
    cache = pathlib.Path(cache)
    if not (cache.exists() and time.time() - cache.stat().st_mtime < 3 * 86400):
        rows = []
        for acc in accounts:
            got = lister(acc)
            print(f"{acc}: {len(got)} videos", file=sys.stderr)
            for l in got:
                vid, views, dur, title = (l.split("\t", 3) + ["", "", ""])[:4]
                rows.append("\t".join([vid, views, dur, acc, title.replace("\n", " ")]))
        if rows:
            cache.parent.mkdir(parents=True, exist_ok=True)
            cache.write_text("\n".join(rows) + "\n")
    if not cache.exists():
        sys.exit("No TikTok listing available; nothing uploaded.")
    out = []
    for line in cache.read_text().splitlines():
        p = line.split("\t")
        if len(p) >= 4 and p[0].isdigit() and p[3] in accounts:  # an account taken off the list drops out at once
            try:
                out.append((p[0], int(p[1]) if p[1].isdigit() else 0, float(p[2]), p[3], p[4] if len(p) > 4 else ""))
            except ValueError:
                continue
    return out


# The source accounts also post unrelated clips; only titles that name the theme are candidates
THEME = re.compile(r"bot ?fl|larva|cuterebra|warble|wolf ?worm|maggot|mango ?worm|parasit|\btick|belatung|kutu|caplak", re.I)


ANIMALS = [("kucing", r"\bcats?\b|kitt|kitten|feline|kucing"), ("anjing", r"\bdogs?\b|pupp|chihuahua|canine|anjing")]
PARASITES = [("kutu", r"\btick|caplak|kutu"), ("ulat", r"mango ?worm|wolf ?worm"),
             ("larva", r"bot ?fl|larva|cuterebra|warble|maggot|belatung")]


CAT_ACCOUNTS = {"tanyaj828", "kellykurtzhals", "megan.blanco", "morganbollinger8"}  # kitten rescuers


def kind(title, account=""):
    """(animal, parasite) from a TikTok title (cut short by TikTok, so a kitten rescuer's account counts as a cat),
    so consecutive uploads can differ."""
    t = title.lower()
    animal = next((a for a, rx in ANIMALS if re.search(rx, t)), "kucing" if account in CAT_ACCOUNTS else "lainnya")
    parasite = next((p for p, rx in PARASITES if re.search(rx, t)), "lainnya")
    return animal, parasite


def recent_kinds(lines, cands):
    """Kinds of the channel's animal uploads, newest first (the uploads list is newest first)."""
    titles = {c[0]: (c[4], c[3]) for c in cands}
    out = []
    for line in lines:
        d = json.loads(line)["description"]
        m = re.search(r"Sumber video TikTok @([\w.]+): ([67]\d{18})", d)
        if m and m.group(1) != "idealis92" and m.group(2) in titles:
            out.append(kind(*titles[m.group(2)]))
    return out


def pick(cands, used, n=3, recent=()):
    """Unused on-theme videos of 10-90 s, most viewed first, but not the same animal + parasite as the last
    upload (nor, if there is a choice, the one before)."""
    recent = list(recent)
    ok = [c for c in cands if c[0] not in used and 10 <= c[2] <= 90 and THEME.search(c[4])]
    penalty = lambda c: 2 if recent[:1] == [kind(c[4], c[3])] else 1 if kind(c[4], c[3]) in recent[1:2] else 0
    return sorted(ok, key=lambda c: (penalty(c), -c[1]))[:n]


def ff(*args):
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args], check=True)


def duration(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                         capture_output=True, text=True, check=True).stdout
    return float(out.strip())


def call(models, body):
    """POST to the first model that answers; returns the first part of the first candidate."""
    with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False) as f:
        json.dump(body, f)
    for model in models:
        r = subprocess.run(["curl", "-s", "--max-time", "180", "-X", "POST", API.format(model),
                            "-H", "Content-Type: application/json", "-H", "x-goog-api-key: dummy", "-d", "@" + f.name],
                           capture_output=True, text=True)
        try:
            return json.loads(r.stdout)["candidates"][0]["content"]["parts"][0]
        except (ValueError, KeyError, IndexError):
            print(f"{model} failed: {r.stdout[:160]!r}", file=sys.stderr)
    raise RuntimeError("no Gemini model answered")


def analyze(video, work):
    dur = duration(video)
    proxy = work / "proxy.mp4"
    ff("-i", str(video), "-vf", "scale=360:-2,fps=4", "-c:v", "libx264", "-preset", "veryfast", "-crf", "32",
       "-c:a", "aac", "-ac", "1", "-b:a", "32k", str(proxy))
    prompt = (
        f"Video ini berdurasi {dur:.1f} detik. Kamu penulis narasi channel Shorts Indonesia tentang hewan yang ditolong. "
        "Tonton videonya dengan teliti, lalu kembalikan JSON saja:\n"
        "{\"relevan\": true/false (apakah video menunjukkan hewan yang larva/parasit/benda asing dikeluarkan dari tubuhnya),\n"
        " \"teks_bawaan\": true/false (apakah ada subtitle/caption/teks besar yang tertanam di video, selain watermark kecil),\n"
        " \"hewan\": nama hewan dalam bahasa Indonesia,\n"
        " \"mulai\": detik, \"selesai\": detik (potongan terbaik 20-45 detik yang mencakup masalah, proses, dan hasil),\n"
        " \"musik\": satu kunci backsound yang paling cocok dengan suasana video, dari daftar: "
        + ", ".join(f"{k} ({v[1]})" for k, v in MOODS.items()) + ",\n"
        " \"hook\": teks hook 3-6 kata huruf kapital untuk layar,\n"
        " \"judul\": judul YouTube bahasa Indonesia maks 70 karakter, memancing rasa penasaran,\n"
        " \"narasi\": [{\"t\": detik dari awal VIDEO ASLI, \"teks\": satu kalimat pendek}] 5-8 kalimat}.\n"
        "Aturan narasi: bahasa Indonesia santai tapi dramatis dan hangat, seperti bercerita ke teman. "
        "HANYA ceritakan yang benar-benar terlihat; jangan mengarang nama, tempat, atau hasil yang tidak terlihat. "
        "Kalimat pertama harus jadi hook kuat. Tiap kalimat maks 12 kata. Total semua kata narasi maksimal "
        "(selesai - mulai) x 2.2, supaya terbaca dengan tempo wajar. Kalimat terakhir mengajak penonton berkomentar. "
        "Urutan dan t kalimat mengikuti kejadian di video; semua t di antara mulai dan selesai.")
    part = call(TEXT_MODELS, {"contents": [{"parts": [
        {"inline_data": {"mime_type": "video/mp4", "data": base64.b64encode(proxy.read_bytes()).decode()}},
        {"text": prompt}]}], "generationConfig": {"responseMimeType": "application/json"}})
    a = json.loads(part["text"])
    s, e = float(a["mulai"]), min(float(a["selesai"]), dur)
    if not a.get("relevan") or a.get("teks_bawaan") or not (0 <= s < e and 15 <= e - s <= 50):
        raise RuntimeError(f"video not usable: {a}")
    lines = sorted(((float(n["t"]) - s, n["teks"].strip()) for n in a["narasi"] if s <= float(n["t"]) < e))
    return {"src_dur": dur, "music": a.get("musik") if a.get("musik") in MOODS else "dreamy-sad", "start": s, "end": e, "hook": a["hook"], "title": a["judul"], "animal": a["hewan"], "lines": lines}


def tts_body(text):
    """TTS request with the narration alone: the backup TTS model reads any style instruction aloud,
    which shifted every sentence and caption by one."""
    return {"contents": [{"parts": [{"text": text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}


def tts(text, out):
    part = call(TTS_MODELS, tts_body(text))
    data, mime = base64.b64decode(part["inlineData"]["data"]), part["inlineData"]["mimeType"]
    raw = out.with_suffix(".raw.wav")
    if mime.startswith("audio/wav") or data[:4] == b"RIFF":
        raw.write_bytes(data)
    else:  # raw 16-bit PCM, 24 kHz mono
        with wave.open(str(raw), "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes(data)
    ff("-i", str(raw), "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
       "silenceremove=start_periods=1:start_threshold=-45dB,areverse", str(out))
    return out


def sentence_bounds(wav, texts):
    """Start/end of each sentence inside one narration track. Expected cut points come from text length;
    each is moved to the longest pause near it (10 ms energy frames)."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(wav), "-ac", "1", "-ar", "8000", "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    import array
    x = array.array("h", raw)
    fr = [sum(abs(v) for v in x[i:i + 80]) / 80 for i in range(0, len(x) - 80, 80)]  # 10 ms frames
    quiet = [e < max(fr) * 0.04 for e in fr]
    runs, i = [], 0  # (start_frame, end_frame) of quiet runs >= 80 ms
    while i < len(quiet):
        if quiet[i]:
            j = i
            while j < len(quiet) and quiet[j]:
                j += 1
            if j - i >= 8:
                runs.append((i, j))
            i = j
        else:
            i += 1
    total, lens = len(fr), [len(t) + 8 for t in texts]
    cuts, acc, used = [], 0, set()
    for L in lens[:-1]:
        acc += L
        exp = total * acc / sum(lens)
        near = [r for r in runs if abs((r[0] + r[1]) / 2 - exp) < total * 0.12 and r not in used
                and (not cuts or r[0] > cuts[-1][1])]
        best = max(near, key=lambda r: (r[1] - r[0]) - abs((r[0] + r[1]) / 2 - exp) * 0.05, default=None)
        if best is None:
            best = (int(exp), int(exp))
        used.add(best)
        cuts.append(best)
    edges = [0] + [v for c in cuts for v in c] + [total]
    return [(edges[2 * k] / 100, edges[2 * k + 1] / 100) for k in range(len(texts))]


def place(wanted, durs, clip_len, gap=0.2, lead=0.25, tail=0.3):
    """Start time for each line: as close to its wanted moment as possible, never overlapping, all inside
    the clip. Lines go forward from their wanted time; if the end is too tight they are pulled earlier.
    None if the speech cannot fit at all."""
    if lead + sum(durs) + gap * (len(durs) - 1) > clip_len - tail:
        return None
    at, cursor = [], lead
    for w, d in zip(wanted, durs):
        at.append(max(w, cursor))
        cursor = at[-1] + d + gap
    limit = clip_len - tail
    for k in range(len(at) - 1, -1, -1):  # backward pass: pull lines earlier where they run past the end
        at[k] = min(at[k], limit - durs[k])
        limit = at[k] - gap
    return at


def build(video, info, work, out):
    clip_len = info["end"] - info["start"]
    # One TTS call for the whole narration (natural flow, one request), cut into sentences,
    # each placed at the moment Gemini gave for it (later if the previous one is still talking)
    texts = [t for _, t in info["lines"]]
    voice = work / "voice.wav"
    if not voice.exists():
        tts(" ".join(texts), voice)
    pieces = []
    for k, (a, b) in enumerate(sentence_bounds(voice, texts)):
        pf = work / f"s{k}.wav"
        ff("-i", str(voice), "-af", f"atrim={a:.2f}:{b + 0.05:.2f},asetpts=PTS-STARTPTS", str(pf))
        pieces.append((pf, duration(pf)))
    speed = 1.0
    while True:
        at = place([t for t, _ in info["lines"]], [d / speed for _, d in pieces], clip_len)
        if at is not None:
            placed = [(a, d / speed, text, pf) for a, (_, text), (pf, d) in zip(at, info["lines"], pieces)]
            break
        need = sum(d / speed + 0.2 for _, d in pieces) + 0.55 - clip_len
        if info["end"] < info["src_dur"] - 0.1:  # first lengthen the clip, as far as the video goes
            info["end"] = min(info["src_dur"], info["end"] + max(need, 0.5))
            clip_len = info["end"] - info["start"]
        elif speed < 1.25:
            speed = min(1.25, speed + 0.05)
        else:
            raise RuntimeError("narration does not fit the clip")
    # Captions: 2-3 word chunks spread over each line's audio
    caps = []
    for at, d, text, _ in placed:
        words = text.split()
        chunks = [" ".join(words[i:i + 2]) for i in range(0, len(words), 2)]
        for j, c in enumerate(chunks):
            caps.append((at + d * j / len(chunks), at + d * (j + 1) / len(chunks), c))
    draws = []
    for k, (a, b, c) in enumerate(caps):
        f = work / f"cap{k}.txt"
        f.write_text(c.upper())
        draws.append(f"drawtext=fontfile={FONT}:textfile='{f}':fontsize={fit(c.upper(), 88)}:fontcolor=0xFFE600:borderw=8:bordercolor=black"
                     f":x=(w-text_w)/2:y=1380:enable='between(t,{a:.2f},{b:.2f})'")
    import textwrap
    for k, line in enumerate(textwrap.wrap(info["hook"].upper(), 18)[:2]):
        hook = work / f"hook{k}.txt"
        hook.write_text(line)
        draws.append(f"drawtext=fontfile={FONT}:textfile='{hook}':fontsize={fit(line, 84)}:fontcolor=white:borderw=6:bordercolor=black"
                     f":box=1:boxcolor=0xE5141B@0.92:boxborderw=18:x=(w-text_w)/2:y={230 + k * 120}:enable='lt(t,3.5)'")
    vf = ("[0:v]split[a][b];[a]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,boxblur=30:3,"
          "eq=brightness=-0.08[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2,fps=30," + ",".join(draws) + "[v]")
    inputs, mix = [], "[0:a]volume=0.6[o];"
    for k, (at, d, text, pf) in enumerate(placed, 1):
        ms = int(at * 1000)
        inputs += ["-i", str(pf)]
        tempo = f"atempo={speed:.2f}," if speed > 1 else ""
        mix += f"[{k}:a]{tempo}aresample=44100,aformat=channel_layouts=stereo,adelay={ms}|{ms}[n{k}];"
    # narration on top; the original sound ducks under it and comes back up in the pauses
    mix += "".join(f"[n{k}]" for k in range(1, len(placed) + 1))
    mix += f"amix=inputs={len(placed)}:normalize=0,apad,asplit=3[nv1][nv2][nv3];"
    mix += "[o][nv1]sidechaincompress=threshold=0.015:ratio=14:attack=15:release=450[duck];"
    track = fetch_music(info.get("music", "dreamy-sad"), work)
    if track:  # backsound under everything, ducked further while the narrator talks
        k = len(placed) + 1
        inputs += ["-i", str(track)]
        mix += bed(k, info["end"] - info["start"], "[nv3]", "mus") + ";"
        mix += "[duck][nv2][mus]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5[a]"
    else:
        mix += "[nv3]anullsink;[duck][nv2]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5[a]"
    ff("-ss", f"{info['start']:.2f}", "-to", f"{info['end']:.2f}", "-i", str(video), *inputs,
       "-filter_complex", vf + ";" + mix, "-map", "[v]", "-map", "[a]",
       "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-maxrate", "6M", "-bufsize", "12M", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-movflags", "+faststart", str(out))
    return placed


UPLOADER = REPO / ".claude/skills/youtube-uploader/scripts"
SOURCES = ROOT / "animal_sources.txt"
CACHE = ROOT / "state" / "animal_videos.tsv"


def description(animal, account, vid):
    return (f"Kasihan banget {animal.lower()} ini... untung akhirnya ditolong. Kamu bakal tega lihatnya nggak? "
            f"Tulis di komentar!\n\n#shorts #hewan #{re.sub(r'[^a-z]', '', animal.lower()) or 'hewan'} #penyelamatanhewan #anabul\n\n"
            f"Sumber video TikTok @{account}: {vid}")


def upload(out, title, desc, cmd=None):
    """Upload with the youtube-uploader skill (Pets & Animals, public). Returns the youtu.be link or exits."""
    cmd = cmd or ["npx", "ts-node", "youtube-upload.ts", "-v", str(out), "-t", title, "-d", desc,
                  "--tags", "hewan,penyelamatan hewan,larva,botfly,kucing,anabul,shorts", "-c", "15", "-p", "public"]
    r = subprocess.run(cmd, cwd=UPLOADER, capture_output=True, text=True)
    print(r.stdout[-800:], r.stderr[-800:])
    m = re.search(r"https://youtu\.be/[\w-]+", r.stdout)
    if r.returncode or not m:
        sys.exit("Upload failed.")
    return m.group(0)


def make(vid, account, work, out):
    """Download, analyze and edit one video; returns the analysis (raises if the video is not usable)."""
    src = work / f"{vid}.mp4"
    if not src.exists():
        subprocess.run(["yt-dlp", "-q", "--no-warnings", "-o", str(src),
                        f"https://www.tiktok.com/@{account}/video/{vid}"], check=True)
    cache = work / "analysis.json"
    info = json.loads(cache.read_text()) if cache.exists() else analyze(src, work)
    cache.write_text(json.dumps(info, ensure_ascii=False))
    placed = build(src, info, work, out)
    print("narration:", [(round(a, 1), round(d, 1), t) for a, d, t, _ in placed], "clip", info["start"], info["end"])
    print(f"Built {out} ({out.stat().st_size / 1e6:.1f} MB, {duration(out):.1f} s)")
    return info


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", help="one TikTok id (with --account); default: pick automatically")
    ap.add_argument("--account")
    ap.add_argument("--dry-run", action="store_true", help="build but do not upload")
    ap.add_argument("--work", help="reuse a work dir (keeps download, Gemini answer and voice)")
    args = ap.parse_args()
    if args.video:
        todo = [(args.video, 0, 0, args.account, "")]
    else:
        from channel import ids_from_descriptions, read_channel
        lines, cands = read_channel(), list_candidates(load_sources(SOURCES), CACHE)
        todo = pick(cands, ids_from_descriptions(lines), n=6, recent=recent_kinds(lines, cands))  # some get rejected (burned-in text)
        if not todo:
            sys.exit("No unused on-theme TikTok video left; nothing uploaded.")
    (REPO / "output").mkdir(exist_ok=True)
    for vid, views, _, account, _ in todo:
        work = pathlib.Path(args.work) if args.work else pathlib.Path(tempfile.mkdtemp(prefix="animal_"))
        out = REPO / "output" / f"hewan-{vid}.mp4"
        try:
            info = make(vid, account, work, out)
        except Exception as ex:  # Gemini down, off-theme, burned-in text...: try the next one
            print(f"skip {account}/{vid}: {ex}", file=sys.stderr)
            continue
        title = info["title"][:95] + " 😱"
        if args.dry_run:
            print("[dry-run] would upload:", title)
            return
        print("UPLOADED", upload(out, title, description(info["animal"], account, vid)))
        return
    sys.exit("No usable animal video; nothing uploaded.")


if __name__ == "__main__":
    main()

"""Backsounds chosen by the channel owner, by mood. The songs are not stored in the (public) repo:
each run downloads the one it needs from its TikTok link. No music if the download fails."""
import pathlib, subprocess, sys

MOODS = {  # key: (TikTok link, when to use it)
    "dreamy-sad": ("https://vt.tiktok.com/ZStJXDkA1/", "sedih, haru, dreamy"),
    "comedy-moment": ("https://vt.tiktok.com/ZStJ4NULT/", "momen komedi"),
    "dark-seram": ("https://vt.tiktok.com/ZStJ4FoN4/", "gelap, menyeramkan"),
    "upbeat-explain": ("https://vt.tiktok.com/ZStJXKnkj/", "menjelaskan sesuatu, upbeat"),
    "chaos-coming": ("https://vt.tiktok.com/ZStJ4Qv56/", "kekacauan yang akan datang"),
    "marah": ("https://vt.tiktok.com/ZStJ4UTMa/", "nuansa marah"),
    "heartbreak": ("https://vt.tiktok.com/ZStJ4fyjL/", "patah hati"),
    "santai": ("https://vt.tiktok.com/ZStJVfshg/", "santai"),
    "momen-aneh": ("https://vt.tiktok.com/ZStJVxaUu/", "momen aneh"),
    "phonk": ("https://vt.tiktok.com/ZStJVSuaX/", "phonk/funk, keren"),
    "klasik": ("https://vt.tiktok.com/ZStJVbYRm/", "klasik, emosional"),
    "plot-twist": ("https://vt.tiktok.com/ZStJVr3PN/", "plot twist"),
    "makanan-anggun": ("https://vt.tiktok.com/ZStJVxcpB/", "makanan, klasik anggun"),
    "tips": ("https://vt.tiktok.com/ZStJV4XCn/", "tips"),
    "lucu-komedi": ("https://vt.tiktok.com/ZStJV4Fax/", "lucu, komedi"),
    "scifi-twist": ("https://vt.tiktok.com/ZStJVmutV/", "sci-fi, plot hole, twist"),
    "misteri": ("https://vt.tiktok.com/ZStJqJ2CU/", "misteri"),
}
IDEALIS_ROTATION = ["comedy-moment", "lucu-komedi", "plot-twist", "momen-aneh"]


def fetch(mood, work):
    """Path to the mood's audio (m4a) in work, or None if it cannot be downloaded."""
    if mood not in MOODS:
        return None
    out = pathlib.Path(work) / f"bgm-{mood}.m4a"
    if not out.exists():
        r = subprocess.run(["yt-dlp", "-q", "--no-warnings", "-x", "--audio-format", "m4a",
                            "-o", str(out.with_suffix(".%(ext)s")), MOODS[mood][0]], capture_output=True, text=True)
        if r.returncode or not out.exists():
            print(f"backsound {mood} unavailable: {r.stderr[-200:]}", file=sys.stderr)
            return None
    return out


def bed(idx, length, key_label, out_label):
    """Filter: input idx looped/trimmed to length, quiet bed (-27 LUFS), fades, ducked under key_label
    (the voice or original sound), producing out_label."""
    return (f"[{idx}:a]aloop=loop=-1:size=2e9,atrim=0:{length:.2f},asetpts=PTS-STARTPTS,aresample=44100,"
            f"aformat=channel_layouts=stereo,loudnorm=I=-27:TP=-6,afade=t=in:d=0.8,"
            f"afade=t=out:st={max(0.0, length - 1.5):.2f}:d=1.5[bg{idx}];"
            f"[bg{idx}]{key_label}sidechaincompress=threshold=0.02:ratio=6:attack=20:release=500[{out_label}]")

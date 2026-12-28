"""Backsound orisinal (disintesis sendiri, bebas hak cipta) buat video panjang.
Hasil: ../../backsound-aman/<mood>.wav  (mood: upbeat, comedy, tips, twist, sad)
Semua nada, akor, dan drum dibikin dari nol pakai numpy -> aman dari klaim Content ID."""
import numpy as np, wave, os

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../backsound-aman/")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)

def hz(n):  # nomor MIDI -> frekuensi
    return 440.0 * 2 ** ((n - 69) / 12)

def env(n, a=0.01, d=0.15, s=0.6, r=0.1):
    t = np.arange(n) / SR; L = n / SR
    e = np.where(t < a, t / max(a, 1e-4), 1.0)
    e = np.where((t >= a) & (t < a + d), 1 - (1 - s) * (t - a) / max(d, 1e-4), e)
    e = np.where(t >= a + d, s, e)
    rel = np.clip((L - t) / max(r, 1e-4), 0, 1)
    return e * rel

def osc(f, n, kind="tri"):
    t = np.arange(n) / SR; ph = (f * t) % 1.0
    if kind == "sin": return np.sin(2 * np.pi * f * t)
    if kind == "tri": return 2 * np.abs(2 * ph - 1) - 1
    if kind == "saw": return 2 * ph - 1
    if kind == "sq": return np.sign(np.sin(2 * np.pi * f * t)) * 0.6
    raise ValueError(kind)

def lp(x, k):  # low-pass sederhana (moving average berulang)
    k = max(1, int(k))
    for _ in range(2):
        x = np.convolve(x, np.ones(k) / k, mode="same")
    return x

def note(buf, t0, dur, midi, amp, kind="tri", **e):
    s = int(t0 * SR); n = int(dur * SR)
    if s >= len(buf): return
    n = min(n, len(buf) - s)
    buf[s:s + n] += osc(hz(midi), n, kind) * env(n, **e) * amp

def kick(buf, t0, amp=0.9):
    s = int(t0 * SR); n = int(0.25 * SR); n = min(n, len(buf) - s)
    if n <= 0: return
    t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 30)
    buf[s:s + n] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14) * amp

def noise_hit(buf, t0, dur, amp, smooth):
    s = int(t0 * SR); n = int(dur * SR); n = min(n, len(buf) - s)
    if n <= 0: return
    t = np.arange(n) / SR; x = rng.standard_normal(n)
    if smooth > 1: x = x - lp(x, smooth)  # high-pass kasar
    buf[s:s + n] += x * np.exp(-t / (dur / 4)) * amp

def song(bpm, bars, prog, style):
    beat = 60 / bpm; L = bars * 4 * beat
    N = int(L * SR) + SR
    pad = np.zeros(N); bass = np.zeros(N); lead = np.zeros(N); drum = np.zeros(N)
    for b in range(bars):
        root, quality = prog[b % len(prog)]
        third = 3 if quality == "m" else 4
        chord = [root, root + third, root + 7]
        t0 = b * 4 * beat
        # pad / akor
        if style in ("upbeat", "twist", "tips"):
            for c in chord: note(pad, t0, 4 * beat, c + 12, 0.07, "saw", a=0.08, d=0.4, s=0.7, r=0.3)
        if style == "sad":
            for c in chord + [root + 14]: note(pad, t0, 4 * beat, c + 12, 0.06, "sin", a=0.6, d=0.5, s=0.8, r=0.8)
        if style == "comedy":  # akor staccato ala pizzicato
            for k in (0, 2):
                for c in chord: note(pad, t0 + k * beat + beat * 0.5, beat * 0.25, c + 12, 0.07, "tri", a=0.003, d=0.08, s=0.2, r=0.05)
        # bass
        if style == "comedy":  # tuba-style oom-pah
            for k in range(4):
                n_ = root - 12 if k % 2 == 0 else root - 5
                note(bass, t0 + k * beat, beat * 0.45, n_, 0.32, "tri", a=0.005, d=0.12, s=0.5, r=0.05)
        elif style == "sad":
            note(bass, t0, 4 * beat, root - 12, 0.18, "sin", a=0.3, d=0.5, s=0.8, r=0.6)
        else:
            for k in range(8):
                n_ = root - 12 if k % 4 != 3 else root - 12 + 7
                note(bass, t0 + k * beat / 2, beat * 0.42, n_, 0.26, "saw" if style == "upbeat" else "tri", a=0.005, d=0.1, s=0.6, r=0.04)
        # lead / arpeggio
        if style in ("upbeat", "tips", "twist"):
            pat = [0, 1, 2, 1, 2, 0, 1, 2] if style != "twist" else [0, 2, 1, 2, 0, 2, 1, 0]
            step = beat / 2
            for k, idx in enumerate(pat):
                m = chord[idx] + 24
                amp = 0.08 if style == "upbeat" else 0.06
                note(lead, t0 + k * step, step * 0.8, m, amp, "sq" if style == "upbeat" else "tri", a=0.004, d=0.1, s=0.3, r=0.05)
        if style == "comedy":
            mel = [7, 9, 7, 4, 5, 4, 2, 0]
            for k, m in enumerate(mel):
                if (b + k) % 3 == 2: continue
                note(lead, t0 + k * beat / 2, beat * 0.35, root + 24 + m - (root % 12), 0.07, "sq", a=0.003, d=0.06, s=0.4, r=0.04)
        if style == "sad":
            for k, idx in enumerate([0, 2, 1, 2]):
                note(lead, t0 + k * beat, beat * 1.6, chord[idx] + 24, 0.05, "sin", a=0.02, d=0.6, s=0.3, r=0.6)
        # drum
        for k in range(4):
            tb = t0 + k * beat
            if style == "upbeat":
                kick(drum, tb)
                if k % 2 == 1: noise_hit(drum, tb, 0.18, 0.25, 0)
                noise_hit(drum, tb + beat / 2, 0.05, 0.08, 8)
                noise_hit(drum, tb, 0.05, 0.06, 8)
            elif style == "comedy":
                if k % 2 == 0: kick(drum, tb, 0.6)
                else: noise_hit(drum, tb, 0.08, 0.12, 4)
            elif style == "tips":
                if k == 0 or k == 2: kick(drum, tb, 0.5)
                noise_hit(drum, tb + beat / 2, 0.04, 0.05, 8)
            elif style == "twist":
                kick(drum, tb, 0.7)
                if k == 3: noise_hit(drum, tb, 0.25, 0.2, 0)
    mixd = {"pad": pad, "bass": lp(bass, 6), "lead": lead, "drum": drum}
    y = mixd["pad"] + mixd["bass"] + mixd["lead"] + mixd["drum"] * 0.9
    y = lp(y, 2)
    y = y[: int(L * SR)]
    # sambung mulus pas di-loop: crossfade ekor ke awal
    f = int(0.3 * SR); y[:f] = y[:f] * np.linspace(0, 1, f) + y[-f:] * np.linspace(1, 0, f)
    y = y[:-f]
    y = y / np.max(np.abs(y)) * 0.85
    return y.astype(np.float32)

C, D, E, F, G, A, B = 60, 62, 64, 65, 67, 69, 71
TRACKS = {
    "upbeat": (118, 16, [(C, ""), (G - 12, ""), (A - 12, "m"), (F - 12, "")], "upbeat"),
    "comedy": (132, 16, [(F - 12, ""), (C, ""), (F - 12, ""), (C, ""), (B - 13, ""), (F - 12, ""), (C, ""), (F - 12, "")], "comedy"),
    "tips":   (96, 16, [(D, "m"), (B - 13, ""), (F - 12, ""), (C, "")], "tips"),
    "twist":  (104, 16, [(A - 12, "m"), (F - 12, ""), (D, "m"), (E, "")], "twist"),
    "sad":    (70, 8, [(C, ""), (A - 12, "m"), (F - 12, ""), (G - 12, "")], "sad"),
}
for name, (bpm, bars, prog, style) in TRACKS.items():
    y = song(bpm, bars, prog, style)
    st = np.stack([y, np.roll(y, int(0.012 * SR))], 1)  # stereo lebar dikit
    with wave.open(OUT + name + ".wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
    print(name, round(len(y) / SR, 1), "s")

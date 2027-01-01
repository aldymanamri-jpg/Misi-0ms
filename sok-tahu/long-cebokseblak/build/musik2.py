"""Backsound orisinal v2 (disintesis dari nol, aman Content ID) — lebih hidup dari v1:
petikan ukulele/gitar (Karplus-Strong), electric piano FM, bass, drum lengkap (kick/snare/clap/hat/shaker),
reverb, sidechain, dan aransemen intro-verse-reff-break biar nggak kerasa muter-muter.
Hasil: ../../backsound-aman/v2/<mood>[2].wav"""
import numpy as np, wave, os
SR = 48000
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../backsound-aman/v2/")
os.makedirs(OUT, exist_ok=True)

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)
def lp1(x, a):  # one-pole low-pass (vectorized-ish via cumulative trick is hard; use simple IIR in chunks)
    y = np.empty_like(x); acc = 0.0
    for i in range(0, len(x), 4096):
        c = x[i:i + 4096]; o = np.empty_like(c)
        for j in range(len(c)): acc += a * (c[j] - acc); o[j] = acc
        y[i:i + 4096] = o
    return y
def box(x, k):
    k = max(1, int(k)); c = np.cumsum(np.insert(x, 0, 0.0)); y = (c[k:] - c[:-k]) / k
    return np.concatenate([y, np.zeros(k - 1)])
def hp(x, k): return x - box(x, k)

def pluck(f, dur, bright=0.5, decay=0.996, rng=None):
    n = int(dur * SR); P = max(2, int(SR / f)); rng = rng or np.random.default_rng(int(f * 10))
    y = np.zeros(n + P + 1)
    burst = rng.uniform(-1, 1, P); burst = bright * burst + (1 - bright) * box(burst, 3)
    y[:P] = burst
    for s in range(P, n + P, P):
        e = min(s + P, n + P); L = e - s
        prev = y[s - P:s - P + L]; prev2 = y[s - P + 1:s - P + 1 + L] if s - P + 1 + L <= len(y) else prev
        y[s:e] = decay * 0.5 * (prev + prev2[:L])
    out = y[:n]; t = np.arange(n) / SR
    return out * np.minimum(1, (dur - t) / 0.05)

def ep(f, dur, amp=1.0):  # electric piano FM
    n = int(dur * SR); t = np.arange(n) / SR
    I = 2.2 * np.exp(-t * 5) + 0.3
    y = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.6)
    y += 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 4)
    return y * np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.06) * amp

def pad(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * f * (1 + d) * t + p) for d, p in [(0, 0), (0.004, 1), (-0.004, 2)]) / 3
    y += 0.3 * sum(np.sin(2 * np.pi * 2 * f * (1 + d) * t) for d in (0.003, -0.003)) / 2
    return y * np.minimum(1, t / 0.35) * np.minimum(1, (dur - t) / 0.4)

def bell(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.002)

def bassn(f, dur, kind="round"):
    n = int(dur * SR); t = np.arange(n) / SR
    if kind == "pluck": y = pluck(f, dur, 0.2, 0.997) * 1.6
    else:
        ph = (f * t) % 1; saw = 2 * ph - 1
        y = 0.7 * np.sin(2 * np.pi * f * t) + 0.3 * box(saw, 12)
    return y * np.minimum(1, t / 0.005) * np.minimum(1, (dur - t) / 0.03) * np.exp(-t * 1.2)

rngd = np.random.default_rng(3)
def kick(n=int(0.35 * SR)):
    t = np.arange(n) / SR; f = 48 + 110 * np.exp(-t * 35)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) + 0.3 * hp(rngd.standard_normal(n), 3) * np.exp(-t * 200)
def snare(n=int(0.25 * SR)):
    t = np.arange(n) / SR
    return 0.55 * np.sin(2 * np.pi * 190 * t) * np.exp(-t * 25) + 0.6 * hp(rngd.standard_normal(n), 4) * np.exp(-t * 16)
def clap(n=int(0.3 * SR)):
    t = np.arange(n) / SR; x = hp(rngd.standard_normal(n), 3); e = np.zeros(n)
    for o in (0, 0.011, 0.022): e += np.exp(-np.maximum(0, t - o) * 60) * (t >= o)
    return x * (e + 0.5 * np.exp(-t * 12)) * 0.6
def hat(n=int(0.06 * SR), open_=False):
    n = int((0.25 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return box(hp(rngd.standard_normal(n), 2), 2) * np.exp(-t * (14 if open_ else 80)) * 0.28
def shaker():
    n = int(0.09 * SR); t = np.arange(n) / SR
    return box(hp(rngd.standard_normal(n), 2), 2) * np.sin(np.pi * t / t[-1]) ** 2 * 0.11
def tom(f=110):
    n = int(0.4 * SR); t = np.arange(n) / SR; ff = f * (1 + 0.6 * np.exp(-t * 20))
    return np.sin(2 * np.pi * np.cumsum(ff) / SR) * np.exp(-t * 8)

def reverb(x, secs=1.6, wet=0.2, seed=1):
    r = np.random.default_rng(seed); n = int(secs * SR); t = np.arange(n) / SR
    ir = r.standard_normal(n) * np.exp(-t * 6.5 / secs); ir = box(ir, 4); ir /= np.sqrt(np.sum(ir ** 2))
    L = len(x) + n; F = 1 << int(np.ceil(np.log2(L)))
    y = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:len(x)]
    return x + wet * y

class Song:
    def __init__(s, bpm, bars):
        s.b = 60 / bpm; s.N = int((bars * 4 * s.b + 3) * SR)
        s.tr = {k: np.zeros(s.N) for k in ("drum", "bass", "chord", "lead", "pad")}
    def add(s, k, t0, x, g=1.0):
        i = int(t0 * SR); m = min(len(x), s.N - i)
        if m > 0: s.tr[k][i:i + m] += x[:m] * g

SCALE = {"maj": [0, 2, 4, 5, 7, 9, 11], "min": [0, 2, 3, 5, 7, 8, 10]}
def chord_notes(root, q, ext=False):
    t = 3 if q == "m" else 4; c = [root, root + t, root + 7]
    if ext: c.append(root + (10 if q == "m" else 11))
    return c

def melody_bar(rng, root, mode, rhythm, prev):
    sc = SCALE[mode]; out = []; deg = prev
    for pos, dur in rhythm:
        deg = int(np.clip(deg + rng.choice([-2, -1, -1, 0, 1, 1, 2]), 0, 9))
        m = root + 12 * (deg // 7) + sc[deg % 7]
        out.append((pos, dur, m))
    return out, deg

def make(name, bpm, prog, mode, key, style, bars=32, seed=1):
    rng = np.random.default_rng(seed); S = Song(bpm, bars); b = S.b
    # aransemen: 0-3 intro, 4-11 verse, 12-19 reff, 20-23 break, 24-31 reff2
    sec = lambda i: "intro" if i < 4 else "verse" if i < 12 else "reff" if i < 20 else "break" if i < 24 else "reff2"
    # motif melodi 2 bar diulang + variasi
    rhythms = {"bouncy": [(0, .5), (.5, .5), (1, 1), (2, .5), (2.75, .25), (3, 1)],
               "flow": [(0, 1), (1, .5), (1.5, .5), (2, 1.5), (3.5, .5)],
               "sparse": [(0, 2), (2, 1), (3, 1)]}
    motifs = {}; deg = 4
    for v in range(2):
        mb = []
        for k in range(2):
            r = rhythms["bouncy" if style in ("comedy", "upbeat") else "flow" if style != "sad" else "sparse"]
            notes, deg = melody_bar(rng, key + 12, mode, r, deg); mb.append(notes)
        motifs[v] = mb
    for i in range(bars):
        t0 = i * 4 * b; root, q = prog[i % len(prog)]; cn = chord_notes(root, q, ext=style in ("tips", "upbeat"))
        part = sec(i); full = part in ("reff", "reff2"); drums_on = part not in ("intro",) and not (part == "break" and i % 4 < 2)
        # --- chord instrument ---
        if style == "comedy":  # ukulele strum pola D-DU-UDU
            for pos, g in [(0, 1), (1, .7), (1.5, .6), (2.5, .6), (3, .8), (3.5, .6)]:
                for j, c in enumerate(cn + [cn[0] + 12]):
                    S.add("chord", t0 + pos * b + j * 0.012, pluck(hz(c + 12), b * 0.9, 0.7, 0.993), 0.22 * g)
        elif style == "upbeat":  # EP stab + gitar funk
            for pos in ([0, 1.5, 2.5] if full else [0, 2]):
                for c in cn: S.add("chord", t0 + pos * b, ep(hz(c + 12), b * 0.8), 0.16)
            if full:
                for k in range(8):
                    if k % 2: S.add("chord", t0 + k * b / 2, pluck(hz(cn[k % 3] + 24), 0.12, 0.9, 0.98), 0.12)
        elif style == "tips":  # lofi EP chord panjang
            for c in cn: S.add("chord", t0 + 0.02 * c % 0.05, ep(hz(c + 12), 4 * b), 0.14)
        elif style == "twist":  # pizz ostinato
            for k in range(8):
                S.add("chord", t0 + k * b / 2, pluck(hz(cn[[0, 2, 1, 2, 0, 2, 1, 2][k]] + 12), 0.18, 0.5, 0.985), 0.28)
        elif style == "sad":
            for k, c in enumerate(cn + [cn[1] + 12]):
                S.add("chord", t0 + k * b, pluck(hz(c + 12), 3 * b, 0.35, 0.998), 0.2)
        # pad
        if style in ("twist", "sad", "tips") or full:
            for c in cn[:3]: S.add("pad", t0, pad(hz(c), 4 * b), 0.05 if style != "sad" else 0.07)
        # --- bass ---
        if part != "intro" or style == "sad":
            if style == "comedy":
                for k in range(4): S.add("bass", t0 + k * b, bassn(hz(root - 12 + (0 if k % 2 == 0 else 7)), b * 0.5, "pluck"), 0.5)
            elif style == "upbeat":
                for pos, iv in [(0, 0), (.75, 0), (1.5, 12), (2, 0), (2.75, 7), (3.5, 10)]:
                    S.add("bass", t0 + pos * b, bassn(hz(root - 12 + iv), b * 0.4), 0.5)
            elif style == "tips":
                for pos, iv in [(0, 0), (2.5, 7)]: S.add("bass", t0 + pos * b, bassn(hz(root - 12 + iv), b * 1.4), 0.45)
            elif style == "twist":
                S.add("bass", t0, bassn(hz(root - 12), 4 * b), 0.45)
            else:
                S.add("bass", t0, bassn(hz(root - 12), 4 * b), 0.35)
        # --- lead ---
        if part in ("verse", "reff", "reff2") and style != "twist" or (style == "twist" and full):
            mot = motifs[0 if part == "verse" else 1][i % 2]
            for pos, dur, m in mot:
                if style == "comedy": S.add("lead", t0 + pos * b, bell(hz(m + 12), dur * b * 1.2), 0.16)
                elif style == "upbeat": S.add("lead", t0 + pos * b, pluck(hz(m + 12), dur * b, 0.8, 0.995), 0.2)
                elif style == "tips": S.add("lead", t0 + pos * b, bell(hz(m + 12), dur * b * 1.5), 0.08)
                elif style == "sad": S.add("lead", t0 + pos * b, pluck(hz(m + 12), dur * b * 1.5, 0.3, 0.999), 0.18)
                else: S.add("lead", t0 + pos * b, bell(hz(m), dur * b), 0.1)
        # --- drums ---
        if drums_on:
            for k in range(4):
                tb = t0 + k * b
                if style == "comedy":
                    S.add("drum", tb, kick(), 0.5 if k % 2 == 0 else 0)
                    if k % 2: S.add("drum", tb, snare(), 0.35); S.add("drum", tb, clap(), 0.2 if full else 0)
                    for h in range(2): S.add("drum", tb + h * b / 2 + (0.02 if h else 0), shaker(), 1.0)
                elif style == "upbeat":
                    S.add("drum", tb, kick(), 0.75)
                    if k % 2: S.add("drum", tb, clap(), 0.45); S.add("drum", tb, snare(), 0.25)
                    for h in range(4 if full else 2): S.add("drum", tb + h * b / (4 if full else 2), hat(), 0.6 if h % 2 else 0.35)
                    if full and k == 3 and i % 4 == 3: S.add("drum", tb + b / 2, hat(open_=True), 0.5)
                elif style == "tips":
                    sw = 0.08 * b
                    if k in (0, 2): S.add("drum", tb + (sw if k == 2 else 0), kick(), 0.55)
                    if k in (1, 3): S.add("drum", tb, snare(), 0.28)
                    for h in range(2): S.add("drum", tb + h * (b / 2 + sw), hat(), 0.25)
                elif style == "twist":
                    if k == 0: S.add("drum", tb, kick(), 0.7)
                    if k == 2 and full: S.add("drum", tb, tom(90), 0.5)
                    for h in range(4): S.add("drum", tb + h * b / 4, hat(), 0.18 if h % 2 else 0.3)
                elif style == "sad" and full:
                    if k == 0: S.add("drum", tb, kick(), 0.35)
            # fill tiap 8 bar
            if i % 8 == 7 and style in ("comedy", "upbeat", "twist"):
                for h, f_ in enumerate([200, 160, 130, 100]): S.add("drum", t0 + 3 * b + h * b / 4, tom(f_), 0.35)
    T = S.tr
    # sidechain dari kick (pompa) buat upbeat
    if style == "upbeat":
        n = len(T["pad"]); t = (np.arange(n) / SR) % b; sc = 1 - 0.5 * np.exp(-t * 9)
        T["pad"] *= sc; T["chord"] *= 0.6 + 0.4 * sc
    mix = T["drum"] * 0.9 + box(T["bass"], 3) + T["chord"] + T["lead"] + T["pad"]
    mix = box(mix, 3); mix = reverb(mix, 1.4 if style != "sad" else 2.4, 0.16 if style != "sad" else 0.3, seed)
    L = int(bars * 4 * b * SR); y = mix[:L].copy()
    tail = mix[L:L + int(0.6 * SR)]; y[:len(tail)] += tail  # ekor reverb nyambung ke awal (loop mulus)
    y = np.tanh(y / np.max(np.abs(y)) * 1.4) / np.tanh(1.4) * 0.9
    st = np.stack([y, np.roll(y, int(0.009 * SR))], 1)
    with wave.open(OUT + name + ".wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype(np.int16).tobytes())
    print(name, round(L / SR, 1), "s")

C, D, E, F, G, A, B = 60, 62, 64, 65, 67, 69, 71
make("comedy",  120, [(F - 12, ""), (C - 12, ""), (D - 12, "m"), (A - 12 - 12 + 12, "m")], "maj", F - 12, "comedy", seed=11)
make("comedy2", 126, [(C - 12, ""), (A - 12, "m"), (F - 12, ""), (G - 12, "")], "maj", C - 12, "comedy", seed=12)
make("upbeat",  114, [(A - 12, "m"), (F - 12, ""), (C - 12, ""), (G - 12, "")], "min", A - 12, "upbeat", seed=21)
make("upbeat2", 118, [(D - 12, "m"), (B - 13, ""), (F - 12, ""), (C - 12, "")], "min", D - 12, "upbeat", seed=22)
make("tips",    86,  [(D - 12, "m"), (G - 12, ""), (C - 12, ""), (A - 12, "m")], "min", D - 12, "tips", seed=31)
make("twist",   100, [(A - 12, "m"), (F - 12, ""), (D - 12, "m"), (E - 12, "")], "min", A - 12, "twist", seed=41)
make("sad",     72,  [(C - 12, ""), (A - 12, "m"), (F - 12, ""), (G - 12, "")], "maj", C - 12, "sad", bars=16, seed=51)

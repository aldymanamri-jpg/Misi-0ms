# Audio Episode 3: beat + whoosh saat stempel mendekat + DUK saat menempel + pop saat diangkat
import numpy as np, wave, sys, re, json, os
SR, FPS = 44100, 30
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene.html')).read()
cfg = json.loads(re.search(r'<script id="cfg" type="application/json">(.*?)</script>', src, re.S).group(1))
CYC, LAND, N = cfg['frame_per_percobaan'], cfg['frame_sentuh'], cfg['percobaan']
n = int(SR * CYC * N / FPS); out = np.zeros(n); rng = np.random.default_rng(9)
def add(t, sig, g=1.0):
    i = int(t * SR); m = min(len(sig), n - i)
    if m > 0: out[i:i + m] += sig[:m] * g
def lp(x, a):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y
for d in range(N):
    t0 = d * CYC / FPS
    m = int(SR * 0.25); tt = np.arange(m) / SR   # kick di awal siklus
    add(t0, np.sin(2 * np.pi * (45 + 110 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12), 0.45)
    for k in (0.25, 0.75):
        hm = int(SR * 0.05); add(t0 + k, np.diff(rng.standard_normal(hm), prepend=0) * np.exp(-np.arange(hm) / SR / 0.012), 0.07)
    # whoosh naik
    ws, we = 3 / FPS, LAND / FPS; m = int(SR * (we - ws)); tt = np.linspace(0, 1, m)
    add(t0 + ws, lp(rng.standard_normal(m), 0.04) * tt ** 2, 0.9)
    # DUK! stempel menempel
    ti = t0 + LAND / FPS; m = int(SR * 0.35); tt = np.arange(m) / SR
    add(ti, np.sin(2 * np.pi * (70 + 120 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.09), 1.0)
    m2 = int(SR * 0.08); add(ti, lp(rng.standard_normal(m2), 0.3) * np.exp(-np.arange(m2) / SR / 0.02), 0.7)
    # pop saat diangkat
    tp = t0 + (LAND + 5) / FPS; m = int(SR * 0.08); tt = np.arange(m) / SR
    add(tp, np.sin(2 * np.pi * (300 + 900 * tt / 0.08) * tt) * np.exp(-tt / 0.025), 0.25)
out = out / np.max(np.abs(out)) * 0.85
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')

# Audio Episode 5: beat + kunci terbang + KLIK gembok + arpeggio terbuka + klang gembok jatuh
import numpy as np, wave, sys, re, json, os
SR, FPS = 44100, 30
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene.html')).read()
cfg = json.loads(re.search(r'<script id="cfg" type="application/json">(.*?)</script>', src, re.S).group(1))
CYC, LAND, N = cfg['frame_per_percobaan'], cfg['frame_buka'], cfg['percobaan']
n = int(SR * CYC * N / FPS); out = np.zeros(n); rng = np.random.default_rng(21)
def add(t, sig, g=1.0):
    i = int(round(t * SR)); m = min(len(sig), n - i)
    if m > 0: out[i:i + m] += sig[:m] * g
def tone(freqs, dur, decay):
    tt = np.arange(int(SR * dur)) / SR
    return sum(np.sin(2 * np.pi * f * tt) * a for f, a in freqs) * np.exp(-tt / decay)
def lp(x, a):
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y
for d in range(N):
    t0 = d * CYC / FPS
    m = int(SR * 0.25); tt = np.arange(m) / SR
    add(t0, np.sin(2 * np.pi * (45 + 110 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12), 0.45)   # kick
    hm = int(SR * 0.05); add(t0 + 0.25, np.diff(rng.standard_normal(hm), prepend=0) * np.exp(-np.arange(hm) / SR / 0.012), 0.07)
    # kunci terbang: whoosh + gemerincing kecil
    m = int(SR * (LAND - 1) / FPS); add(t0 + 1 / FPS, lp(rng.standard_normal(m), 0.05) * np.sin(np.linspace(0, np.pi, m)) ** 2, 0.6)
    for k in range(3): add(t0 + (2 + k * 3) / FPS, tone([(rng.uniform(4000, 6500), 1)], 0.08, 0.015), 0.08)
    # KLIK gembok terbuka
    ti = t0 + LAND / FPS; m = int(SR * 0.03)
    add(ti, np.diff(rng.standard_normal(m), prepend=0) * np.exp(-np.arange(m) / SR / 0.004), 0.9)
    add(ti, tone([(2200, 1), (3300, .5)], 0.06, 0.01), 0.4)
    # arpeggio terbuka C-E-G-C
    for k, f in enumerate((1046.5, 1318.5, 1568.0, 2093.0)):
        add(ti + 0.03 + k * 0.05, tone([(f, 1), (f * 2, .25)], 0.35, 0.1), 0.18)
    # klang gembok jatuh
    add(t0 + (LAND + 9) / FPS, tone([(620, 1), (1490, .6), (2380, .4)], 0.3, 0.06), 0.15)
out = out / np.max(np.abs(out)) * 0.85
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')

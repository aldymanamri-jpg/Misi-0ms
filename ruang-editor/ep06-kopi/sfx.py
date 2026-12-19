# Audio Episode 6: beat + gesekan cangkir + tuang + BYUR + korsleting + bunyi error
import numpy as np, wave, sys, re, json, os
SR, FPS = 44100, 30
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene.html')).read()
cfg = json.loads(re.search(r'<script id="cfg" type="application/json">(.*?)</script>', src, re.S).group(1))
CYC, LAND, N = cfg['frame_per_percobaan'], cfg['frame_kena'], cfg['percobaan']
n = int(SR * CYC * N / FPS); out = np.zeros(n); rng = np.random.default_rng(33)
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
    add(t0, np.sin(2 * np.pi * (45 + 110 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12), 0.4)  # kick
    hm = int(SR * 0.05); add(t0 + 0.25, np.diff(rng.standard_normal(hm), prepend=0) * np.exp(-np.arange(hm) / SR / 0.012), 0.06)
    m = int(SR * 4 / FPS); add(t0, lp(rng.standard_normal(m), 0.08) * np.sin(np.linspace(0, np.pi, m)), 0.5)  # gesekan
    add(t0 + 9 / FPS, tone([(900, 1), (1700, .5)], 0.12, 0.03), 0.3)                                       # tok cangkir terguling
    m = int(SR * (LAND - 9) / FPS); tt = np.arange(m) / SR                                                  # tuang (glug)
    add(t0 + 9 / FPS, lp(rng.standard_normal(m), 0.06) * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * tt)) * np.linspace(0.3, 1, m), 0.7)
    ti = t0 + LAND / FPS; m = int(SR * 0.3)                                                                  # BYUR
    add(ti, lp(rng.standard_normal(m), 0.35) * np.exp(-np.arange(m) / SR / 0.07), 1.0)
    m = int(SR * 0.35); tt = np.arange(m) / SR                                                               # korsleting
    buzz = np.sign(np.sin(2 * np.pi * 120 * tt)) * (rng.random(m) > 0.4) * np.exp(-tt / 0.15)
    add(ti + 1 / FPS, buzz, 0.12)
    for k, f in enumerate((660, 440)): add(ti + (3 + k * 3) / FPS, tone([(f, 1), (f * 1.5, .3)], 0.12, 0.08), 0.18)  # error
out = out / np.max(np.abs(out)) * 0.85
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')

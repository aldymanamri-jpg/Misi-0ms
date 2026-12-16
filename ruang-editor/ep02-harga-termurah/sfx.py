# Audio Episode 2: beat + tik + bunyi per tingkat harga (dibaca dari konfigurasi di scene.html)
import numpy as np, wave, sys, re, json, os
SR, FPS, TOTAL, HOLD = 44100, 30, 300, 2
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene.html')).read()
cfg = json.loads(re.search(r'<script id="cfg" type="application/json">(.*?)</script>', src, re.S).group(1))
n = int(SR * TOTAL / FPS); out = np.zeros(n); rng = np.random.default_rng(5)
def add(t, sig, g=1.0):
    i = int(t * SR); m = min(len(sig), n - i)
    if m > 0: out[i:i + m] += sig[:m] * g
def tone(freqs, dur, decay):
    tt = np.arange(int(SR * dur)) / SR
    return sum(np.sin(2 * np.pi * f * tt) * a for f, a in freqs) * np.exp(-tt / decay)
for b in range(20):  # kick + hi-hat 120 BPM, loop mulus
    t0 = b * 0.5; m = int(SR * 0.25); tt = np.arange(m) / SR
    add(t0, np.sin(2 * np.pi * (45 + 110 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12), 0.55)
    hm = int(SR * 0.05); hat = np.diff(rng.standard_normal(hm), prepend=0)
    add(t0 + 0.25, hat * np.exp(-np.arange(hm) / SR / 0.012), 0.08)
tick = tone([(2400, 1)], 0.012, 0.003)
for f in range(0, TOTAL, HOLD): add(f / FPS, tick, 0.16)
termurah, super_, hemat = cfg['tier']
for f in hemat['frame'][::2]: add(f / FPS, tone([(1320, 1), (2640, .3)], 0.4, 0.1), 0.22)
for f in super_['frame']:
    add(f / FPS, tone([(1568, 1), (3136, .3)], 0.4, 0.1), 0.25); add(f / FPS + 0.07, tone([(2093, 1), (4186, .3)], 0.45, 0.12), 0.25)
for f in termurah['frame']:  # ka-ching
    t0 = f / FPS; m = int(SR * 0.06)
    add(t0, np.diff(rng.standard_normal(m), prepend=0) * np.exp(-np.arange(m) / SR / 0.015), 0.5)
    add(t0 + 0.05, tone([(1568, 1), (2093, .8), (2637, .7), (3136, .4)], 0.9, 0.25), 0.3)
    for k in range(6): add(t0 + 0.08 + k * 0.035, tone([(rng.uniform(3500, 6000), 1)], 0.1, 0.02), 0.12)
out = out / np.max(np.abs(out)) * 0.85
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')

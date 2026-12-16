# Audio Episode 1: beat 120 BPM + "tik" tiap kode berganti + "ting" di frame kode asli
import numpy as np, wave, sys, re
SR, FPS, TOTAL, HOLD = 44100, 30, 300, 2
src = open(__file__.replace('sfx.py', 'scene.html')).read()
REAL = [int(x) for x in re.search(r'FRAME_ASLI = \[([^\]]*)\]', src).group(1).split(',')]
n = int(SR * TOTAL / FPS); out = np.zeros(n); rng = np.random.default_rng(3)
def add(t, sig, g=1.0):
    i = int(t * SR); m = min(len(sig), n - i)
    if m > 0: out[i:i + m] += sig[:m] * g
# kick + hi-hat (20 ketukan pas = loop mulus)
for b in range(20):
    t0 = b * 0.5; m = int(SR * 0.25); tt = np.arange(m) / SR
    add(t0, np.sin(2 * np.pi * (45 + 110 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12), 0.55)
    hm = int(SR * 0.05); hat = rng.standard_normal(hm); hat = np.diff(hat, prepend=0)
    add(t0 + 0.25, hat * np.exp(-np.arange(hm) / SR / 0.012), 0.08)
# tik setiap kode berganti
m = int(SR * 0.012); tt = np.arange(m) / SR; tick = np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt / 0.003)
for f in range(0, TOTAL, HOLD): add(f / FPS, tick, 0.18)
# ting di frame kode asli
m = int(SR * 0.7); tt = np.arange(m) / SR
ting = (np.sin(2 * np.pi * 1760 * tt) + 0.6 * np.sin(2 * np.pi * 2640 * tt) + 0.3 * np.sin(2 * np.pi * 3520 * tt)) * np.exp(-tt / 0.18)
for f in REAL: add(f / FPS, ting, 0.35)
out = out / np.max(np.abs(out)) * 0.85
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', REAL)

# Audio Episode 4: musik 120 BPM (kick, hi-hat, bass) + clap tepat di beat target tiap percobaan
import numpy as np, wave, sys, re, json, os
SR, FPS = 44100, 30
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene.html')).read()
cfg = json.loads(re.search(r'<script id="cfg" type="application/json">(.*?)</script>', src, re.S).group(1))
CYC, LAND, N = cfg['frame_per_percobaan'], cfg['frame_beat'], cfg['percobaan']
dur = CYC * N / FPS; n = int(SR * dur); out = np.zeros(n); rng = np.random.default_rng(11)
def add(t, sig, g=1.0):
    i = int(round(t * SR)); m = min(len(sig), n - i)
    if m > 0: out[i:i + m] += sig[:m] * g
def bp_noise(m, a):  # noise "terang" sederhana
    x = rng.standard_normal(m); return np.diff(x, prepend=0) * a
beat = 0.5; nb = int(round(dur / beat))
bass = [55.0, 43.65, 65.41, 49.0]  # A1 F1 C2 G1
for b in range(nb):
    t0 = b * beat; m = int(SR * 0.25); tt = np.arange(m) / SR
    add(t0, np.sin(2 * np.pi * (45 + 110 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12), 0.6)   # kick
    hm = int(SR * 0.05); add(t0 + 0.25, bp_noise(hm, 1) * np.exp(-np.arange(hm) / SR / 0.012), 0.09)  # hat
    f = bass[(b // 2) % 4]; m = int(SR * 0.45); tt = np.arange(m) / SR                         # bass
    add(t0, (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)) * np.minimum(1, tt / 0.01) * np.exp(-tt / 0.3), 0.35)
for d in range(N):  # clap di beat target
    ti = (d * CYC + LAND) / FPS
    for k, dt in enumerate((0, 0.008, 0.017)):
        m = int(SR * 0.15); add(ti + dt, bp_noise(m, 1) * np.exp(-np.arange(m) / SR / (0.012 if k < 2 else 0.06)), 0.35)
    m = int(SR * 0.3); tt = np.arange(m) / SR
    add(ti, np.sin(2 * np.pi * 880 * tt) * np.exp(-tt / 0.08), 0.12)  # aksen nada
out = out / np.max(np.abs(out)) * 0.85
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok')

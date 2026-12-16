# Sintesis efek suara: gesekan -> siulan jatuh -> kaca pecah (berulang tiap siklus)
import numpy as np, wave, sys
SR, FPS, CYCLE, DROPS, PUSH_END, LAND = 44100, 30, 38, 8, 8, 21
rng = np.random.default_rng(7)
total = int(SR * CYCLE * DROPS / FPS) + SR // 10
out = np.zeros(total)

def add(start, sig):
    i = int(start * SR); out[i:i + len(sig)] += sig[:max(0, total - i)]

def lowpass(x, a):  # filter satu kutub sederhana
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += a * (v - acc); y[i] = acc
    return y

for d in range(DROPS):
    t0 = d * CYCLE / FPS
    # 1) gesekan gelas di meja
    n = int(SR * PUSH_END / FPS)
    scrape = lowpass(rng.standard_normal(n), 0.08) * np.sin(np.linspace(0, np.pi, n)) * 0.5
    add(t0, scrape)
    # 2) siulan jatuh (nada turun)
    dur = (LAND - PUSH_END) / FPS; n = int(SR * dur); t = np.arange(n) / SR
    freq = np.linspace(1500, 600, n); ph = 2 * np.pi * np.cumsum(freq) / SR
    env = np.minimum(1, t / 0.05) * np.linspace(0.6, 1, n)
    add(t0 + PUSH_END / FPS, np.sin(ph) * env * 0.12)
    # 3) kaca pecah: ledakan noise terang + denting-denting tinggi
    ti = t0 + LAND / FPS
    n = int(SR * 0.45); t = np.arange(n) / SR
    noise = rng.standard_normal(n); bright = noise - lowpass(noise, 0.25)
    add(ti, bright * np.exp(-t / 0.06) * 0.9)
    add(ti, lowpass(rng.standard_normal(int(SR*0.12)), 0.05) * np.exp(-np.arange(int(SR*0.12))/SR/0.03) * 1.2)  # dentum
    for k in range(9):
        f = rng.uniform(2800, 7000); dt = rng.uniform(0, 0.22); m = int(SR * 0.35); tt = np.arange(m) / SR
        add(ti + dt, np.sin(2 * np.pi * f * tt) * np.exp(-tt / rng.uniform(0.04, 0.12)) * rng.uniform(0.08, 0.2))

out = out / np.max(np.abs(out)) * 0.85
pcm = (np.stack([out, out], 1) * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print('ok', total / SR, 's')

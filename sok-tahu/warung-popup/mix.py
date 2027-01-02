# Sound for the pop-up sample: original voice stems + synthesized paper foley + a small music-box cue → out/mix.wav
import json, os, subprocess, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
import sfx
from sfx import SR, add, noise, env_exp, bp, hp, lp, t_, norm, compress, limit
HERE = os.path.dirname(os.path.abspath(__file__))
E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; EV = E['ev']
N = int(DUR * SR) + SR
def buf(): return np.zeros((N, 2), np.float32)
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).copy()

# voice
VO = buf()
VOICE = os.path.join(HERE, '../long-cebokseblak/audio')
for s, at in [('s02', .4), ('s03', 8.339), ('s04', 19.018)]:
    v = hp(load(os.path.join(VOICE, s + '.mp3')), 90); v = compress(v / (np.abs(v).max() + 1e-9) * .9, .3, 3)
    add(VO, v, at, 1.0)
vo_env = np.abs(VO[:, 0]); k = int(.05 * SR); vo_env = np.convolve(vo_env, np.ones(k) / k, 'same')

# paper foley
rng = np.random.default_rng(3)
def crinkle(d=.12, v=1.):
    x = bp(noise(d), 2500, 9000) * env_exp(d, d / 4)
    x *= (rng.random(len(x)) < .25) * 1.6 + .2
    return norm(x, .5 * v)
def snap(v=1.):
    d = .09; tt = t_(d); f = 900 * np.exp(-tt * 30) + 300
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .018)
    c = crinkle(.1, .7); out = np.zeros(max(len(s), len(c))); out[:len(s)] += s * .6; out[:len(c)] += c
    return norm(out, .55 * v)
def thumpc(v=1.):
    d = .22; tt = t_(d); s = np.sin(2 * np.pi * (140 * np.exp(-tt * 12) + 70) * tt) * env_exp(d, .05)
    c = crinkle(.08, .6); s[:len(c)] += c * .5; return norm(s, .7 * v)
def tap(v=1.): d = .05; return norm(bp(noise(d), 1500, 6000) * env_exp(d, .008), .25 * v)
def tink(v=1.):
    d = .6; tt = t_(d); return norm(sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(2400, 1), (3610, .5), (5230, .25)]) * env_exp(d, .12), .22 * v)
def swish(d=.3, v=1.):
    x = bp(noise(d), 800, 5000) * np.sin(np.pi * np.linspace(0, 1, int(round(d * SR)))) ** 2; return norm(x, .22 * v)
def creak(v=1.):
    d = 1.1; tt = t_(d); f = 190 + 40 * np.sin(tt * 3)
    pulse = (np.sin(2 * np.pi * np.cumsum(f) / SR) > .96).astype(float)
    x = bp(pulse + noise(d) * .02, 300, 2500) * np.sin(np.pi * np.clip(tt / d, 0, 1)); return norm(x, .35 * v)
def puff(v=1.): d = .35; return norm(lp(noise(d), 900) * env_exp(d, .08), .4 * v)
def boing(v=1.):
    d = .35; tt = t_(d); f = 300 + 500 * tt / d; return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12), .2 * v)

FX = buf()
for e in EV:
    t, ty, v = e['t'], e['type'], e.get('v', 1)
    pan = float(rng.uniform(-.3, .3))
    if ty == 'pop': add(FX, snap(v), t, 1, pan)
    elif ty == 'flip': add(FX, snap(.5), t, 1, pan); add(FX, crinkle(.06, .6), t + .04, 1, pan)
    elif ty == 'thump': add(FX, thumpc(v), t, 1, pan)
    elif ty == 'step': add(FX, tap(.9), t, 1, -.2)
    elif ty == 'string': add(FX, tink(1), t, 1, 0); add(FX, swish(.4, .6), t - .1, 1, 0)
    elif ty == 'creak': add(FX, creak(1), t, 1, 0)
    elif ty == 'boardthump': add(FX, thumpc(.8), t, 1, 0)
    elif ty == 'swish': add(FX, swish(.28, v * 2), t - .14, 1, 0)
    elif ty == 'puff': add(FX, puff(1), t, 1, 0); add(FX, crinkle(.2, .8), t, 1, 0)
    elif ty == 'hop': add(FX, boing(1), t, 1, .3)

# music box cue (original): I–vi–IV–V in C at 112 bpm, with a stop before the offer and a lift on the payoff
MU = buf(); bpm = 112; beat = 60 / bpm
def note(m, d=.9, v=1.):
    f = 440 * 2 ** ((m - 69) / 12); tt = t_(d)
    x = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * 2 * f * tt) + .12 * np.sin(2 * np.pi * 3.01 * f * tt)) * env_exp(d, .28) * (1 - np.exp(-tt * 400))
    return (x * .12 * v).astype(np.float32)
prog = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
mel = [76, 74, 72, 74, 76, 79, 77, 76, 72, 74, 76, 72, 71, 72, 74, 79]
t = .2; i = 0
while t < DUR - .3:
    silent = 7.6 < t < 8.5        # a breath before "Gini aje."
    if not silent:
        ch = prog[(i // 8) % 4]
        if i % 2 == 0: add(MU, note(ch[(i // 2) % 3] - 12, 1.2, .8), t, 1, -.25)
        if i % 4 in (0, 3) or t > 18.7: add(MU, note(mel[i % 16], .8, .9 if t < 18.7 else 1.15), t, 1, .25)
    t += beat / 2; i += 1
duck = 1 - .55 * np.clip(vo_env / (vo_env.max() * .25), 0, 1)
MU *= duck[:, None]

tone = lp(noise(DUR + 1), 400) * .006
ROOM = buf(); add(ROOM, tone.astype(np.float32), 0, 1)
out = VO * 1.0 + FX * .9 + MU * .55 + ROOM
out[:, 0] = limit(out[:, 0], .95); out[:, 1] = limit(out[:, 1], .95)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out/mix.wav'), out[:int(DUR * SR)], SR)
print('mix ok', DUR)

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

def blip(f0, f1, d, v=1.):
    tt = t_(d); f = np.linspace(f0, f1, len(tt)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, d / 3), .3 * v)
def ding(v=1.):
    d = 1.0; tt = t_(d); return norm(sum(np.sin(2 * np.pi * f * tt) * a for f, a in [(1320, 1), (2640, .4), (3960, .15)]) * env_exp(d, .25), .3 * v)
def cash(v=1.):
    out = np.zeros(int(SR * 1.2)); c = ding(1.2); out[:len(c)] += c
    tw = twinkle(1); out[:len(tw)] += tw[:len(out)]
    return out
def slide(f0, f1, d, v=1.):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.5; return (x * .16 * v).astype(np.float32)
def soft(v=1.):   # gentle airy cut swoosh: low sine glide, no noise
    return slide(260, 520, .22, .8 * v)
def twinkle(v=1.):
    out = np.zeros(int(SR * 1.0))
    for k, f in enumerate([2093, 2637, 3136, 4186]): tt = t_(.4); x = np.sin(2 * np.pi * f * tt) * env_exp(.4, .1) * .12; s0 = int(k * .06 * SR); out[s0:s0 + len(x)] += x
    return out
def squeak(v=1.): return blip(900, 1600, .18, v) + 0
def thumpc(v=1.):   # cardboard thud: low sine + soft low-passed knock, no hiss
    d = .2; tt = t_(d); x = np.sin(2 * np.pi * (120 * np.exp(-tt * 14) + 60) * tt) * env_exp(d, .05)
    k = lp(noise(d), 600) * env_exp(d, .015); return norm(x + k * .6, .6 * v)
def tap(v=1.):
    d = .06; tt = t_(d); return norm(np.sin(2 * np.pi * 700 * tt) * env_exp(d, .01), .18 * v)
FX = buf()
for e in EV:
    t, ty, v = e['t'], e['type'], e.get('v', 1)
    pan = float(rng.uniform(-.3, .3))
    if ty == 'thump': add(FX, thumpc(v), t, 1, pan)
    elif ty == 'boing': add(FX, boing(1.4), t, 1, 0)
    elif ty == 'flip': add(FX, slide(400, 1200, .35, 1), t, 1, 0)
    elif ty == 'ding': add(FX, ding(.8), t, 1, 0)
    elif ty == 'whoosh': add(FX, slide(300, 700, .3, 1), t - .05, 1, 0)
    elif ty == 'whip': add(FX, slide(900, 350, .18, 1), t, 1, 0)
    elif ty == 'pop': add(FX, blip(500, 1100, .09, 1), t, 1, pan)
    elif ty == 'cash': add(FX, cash(1), t, 1, 0)
    elif ty == 'squeak': add(FX, squeak(.8), t, 1, 0); add(FX, squeak(.6), t + .18, 1, 0)
    elif ty == 'yelp': add(FX, blip(700, 1500, .25, .7), t, 1, 0)
    elif ty == 'step': add(FX, tap(1.2), t, 1, -.3)
    elif ty == 'swirl': add(FX, slide(220, 900, .25, 1.1), t, 1, -.4); add(FX, slide(900, 260, .25, 1.0), t + .22, 1, .4)
    elif ty == 'gulp': add(FX, blip(420, 180, .16, .9), t, 1, 0); add(FX, blip(380, 160, .12, .6), t + .2, 1, 0)
    elif ty == 'tring': add(FX, twinkle(1.4), t, 1, 0); add(FX, ding(1.0), t, 1, 0)
    elif ty == 'motor':
        d = 2.1; tt = t_(d); f = 70 + 18 * np.sin(tt * 2) - 20 * (tt / d); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); x = lp(x, 700) * np.sin(np.pi * tt / d) ** 2 * .05
        add(FX, x.astype(np.float32), t, 1, 0)
    elif ty == 'swish': add(FX, soft(1), t - .06, 1, 0)

# score (original): theremin-like lead over analog bass + square arpeggio, A minor, 118 bpm; dead air before "Gini aje."
MU = buf(); beat = 60 / 118
def sq(f, d, v):
    tt = t_(d); x = (np.sin(2 * np.pi * f * tt) + .2 * np.sin(6 * np.pi * f * tt)) * env_exp(d, d / 2.5); return x * .045 * v
def bass(f, d, v):
    tt = t_(d); x = (np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt) + .15 * np.sin(6 * np.pi * f * tt)) * np.minimum(1, tt * 60) * env_exp(d, d * .8); return x * .14 * v
def ther(f, d, v):
    tt = t_(d); vib = 1 + .012 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / .15)
    x = (np.sin(2 * np.pi * np.cumsum(f * vib) / SR) + .18 * np.sin(4 * np.pi * np.cumsum(f * vib) / SR)) * np.minimum(1, tt * 20) * np.minimum(1, (d - tt) * 12); return x * .09 * v
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
roots = [45, 41, 43, 40]; arps = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]]
lead = [(0, 69, 2), (2, 72, 1), (3, 71, 1), (4, 69, 2), (6, 67, 1), (7, 64, 1), (8, 65, 2), (10, 64, 1), (11, 62, 1), (12, 64, 4)]
bar = beat * 4
for b in range(int(DUR / bar) + 1):
    t0 = .05 + b * bar; ci = b % 4
    for k in range(4):
        tt = t0 + k * beat
        if 7.6 < tt < 8.34 or tt > DUR - .2: continue
        add(MU, bass(mf(roots[ci]), beat * .9, 1).astype(np.float32), tt, 1, 0)
        for j in range(2): add(MU, sq(mf(arps[ci][(k * 2 + j) % 3] + 12), beat * .45, 1).astype(np.float32), tt + j * beat / 2, 1, .3)
    if b % 4 == 0:
        for st, m, dl in lead:
            tt = t0 + st * beat / 1
            if tt < DUR - .3 and not (7.6 < tt < 8.34): add(MU, ther(mf(m), dl * beat, 1).astype(np.float32), tt, 1, -.2)
duck = 1 - .6 * np.clip(vo_env / (vo_env.max() * .25), 0, 1)
MU *= duck[:, None]

tone = lp(noise(DUR + 1), 250) * .003
ROOM = buf(); add(ROOM, tone.astype(np.float32), 0, 1)
sf.write(os.path.join(HERE, 'out/bed.wav'), (MU[:, 0] * .6 / .62).astype(np.float32), SR)
out = VO * 1.0 + FX * .85 + MU * .6 + ROOM
out[:, 0] = limit(out[:, 0], .95); out[:, 1] = limit(out[:, 1], .95)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out/mix.wav'), out[:int(DUR * SR)], SR)
print('mix ok', DUR)

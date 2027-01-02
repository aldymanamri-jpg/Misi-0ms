# Sound for the full toon film: original VO stems at the timeline positions + tonal toon SFX + an original synth score per chapter
import json, os, subprocess, sys
import numpy as np
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, os.path.join(LIB, 'core/audio'))
from sfx import SR, add, noise, env_exp, lp, t_, norm, compress, limit
import soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__))
TL = json.load(open(os.path.join(HERE, 'timeline.json')))
E = json.load(open(os.path.join(HERE, 'events.json'))); EV = E['ev']; DUR = E['dur']
N = int(DUR * SR) + SR
def buf(): return np.zeros((N, 2), np.float32)
def load(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32).copy()
def f32(x): return np.asarray(x, np.float32)

# ---- voice: same placement as the original timeline (segment start + lead-in) ----
PRE = dict(s01=.15, s02=.4, s03=.3, s04=.3, s05=.4, s06=.3, s07=.4, s08=.4, s09=.4, s10=.3, s11=.2, s12=.3, s13=.4, s14=.3, s15=.4, s16=.3, s17=.3, s18=.3, s19=.3, s20=.4, s21=.4)
VOICE = os.path.join(HERE, '../long-cebokseblak/audio')
VO = buf()
for s in TL['segments']:
    if s['id'] not in PRE: continue
    a = load(os.path.join(VOICE, s['id'] + '.mp3')); hop = SR // 50
    e = np.array([np.sqrt(np.mean(a[i:i + hop] ** 2)) for i in range(0, len(a) - hop, hop)]); act = e[e > .02]
    a = a * (.12 / (np.sqrt(np.mean(act ** 2)) if len(act) else .1))
    a = a - lp(a, 90)                                  # gentle high-pass
    add(VO, f32(compress(a, .3, 2.5)), s['start'] + PRE[s['id']], 1.0)
vo_env = np.abs(VO[:, 0]); k = int(.08 * SR); vo_env = np.convolve(vo_env, np.ones(k) / k, 'same')

# ---- tonal SFX (no hiss) ----
rng = np.random.default_rng(5)
def slide(f0, f1, d, v=1.):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d)
    return f32(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 1.5 * .16 * v)
def blip(f0, f1, d, v=1.):
    tt = t_(d); f = np.linspace(f0, f1, len(tt)); return f32(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, d / 3), .3 * v))
def bell(freqs, d=1.0, v=1., dec=.25):
    tt = t_(d); return f32(norm(sum(np.sin(2 * np.pi * f * tt) * a for f, a in freqs) * env_exp(d, dec), .3 * v))
def ding(v=1.): return bell([(1320, 1), (2640, .4), (3960, .15)], 1.0, .8 * v)
def twinkle(v=1.):
    out = np.zeros(int(SR * 1.0), np.float32)
    for k, f in enumerate([2093, 2637, 3136, 4186]): tt = t_(.4); x = np.sin(2 * np.pi * f * tt) * env_exp(.4, .1) * .12 * v; s0 = int(k * .06 * SR); out[s0:s0 + len(x)] += x
    return out
def boom(v=1.):
    d = 1.0; tt = t_(d); return f32(np.sin(2 * np.pi * np.cumsum(110 * np.exp(-tt * 3) + 38) / SR) * env_exp(d, .35) * .55 * v)
def thump(v=1.):
    d = .2; tt = t_(d); return f32(np.sin(2 * np.pi * (120 * np.exp(-tt * 14) + 60) * tt) * env_exp(d, .05) * .5 * v)
def tap(v=1.): d = .06; tt = t_(d); return f32(np.sin(2 * np.pi * 700 * tt) * env_exp(d, .01) * .18 * v)
def boing(v=1.):
    d = .5; tt = t_(d); f = 180 + 420 * tt / d + 60 * np.sin(tt * 60); return f32(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .2) * .22 * v)
def alarm(v=1.):
    d = 1.2; tt = t_(d); f = np.where((tt * 4) % 1 < .5, 880, 660); return f32(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, (d - tt) * 5) * .09 * v)
def buzz(v=1.):   # wrong-answer: two descending soft tones
    out = np.zeros(int(SR * .7), np.float32); a = blip(330, 310, .28, .9 * v); b = blip(262, 240, .36, .9 * v)
    out[:len(a)] += a; s0 = int(.3 * SR); out[s0:s0 + len(b)] += b[:len(out) - s0]; return out
def sob(v=1.):
    d = 1.0; tt = t_(d); f = 520 - 200 * tt + 40 * np.sin(tt * 30); return f32(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) * .12 * v)
def meow(v=1.):
    d = .45; tt = t_(d); f = 600 + 500 * np.sin(np.pi * tt / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .4 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return f32(x * np.sin(np.pi * tt / d) * .09 * v)
def water(v=1.):
    out = np.zeros(int(SR * 1.5), np.float32)
    for k in range(18): b = blip(500 + rng.random() * 700, 900 + rng.random() * 900, .05, .5 * v); s0 = int(rng.random() * 1.4 * SR); out[s0:s0 + len(b)] += b[:len(out) - s0]
    return out
def cash(v=1.): out = np.zeros(int(SR * 1.2), np.float32); c = ding(1.2 * v); out[:len(c)] += c; tw = twinkle(v); out[:len(tw)] += tw; return out
def motor(d=3.0, v=1.):
    tt = t_(d); f = 70 + 18 * np.sin(tt * 2); x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)); return f32(lp(x, 600) * np.sin(np.pi * tt / d) ** .5 * .04 * v)
def card(v=1.):
    out = np.zeros(int(SR * 1.0), np.float32); a = slide(260, 900, .3, 1.1); out[:len(a)] += a; b = boom(.5); s0 = int(.35 * SR); out[s0:s0 + len(b[:len(out) - s0])] += b[:len(out) - s0]; return out
FX = buf()
for e in EV:
    t, ty, v = e['t'], e['type'], e.get('v', 1)
    pan = float(rng.uniform(-.3, .3))
    if ty == 'thump': add(FX, thump(v), t, 1, pan)
    elif ty == 'boing': add(FX, boing(1.2), t, 1, 0)
    elif ty == 'flip': add(FX, slide(400, 1200, .3, 1), t, 1, 0)
    elif ty == 'ding': add(FX, ding(1), t, 1, 0)
    elif ty == 'whoosh': add(FX, slide(300, 700, .3, 1), t - .05, 1, 0)
    elif ty == 'whip': add(FX, slide(900, 350, .18, 1), t, 1, 0)
    elif ty == 'pop': add(FX, blip(500, 1100, .09, .8), t, 1, pan)
    elif ty == 'cash': add(FX, cash(1), t, 1, 0)
    elif ty == 'squeak': add(FX, blip(900, 1600, .18, .8), t, 1, 0); add(FX, blip(900, 1600, .18, .6), t + .18, 1, 0)
    elif ty == 'yelp': add(FX, blip(700, 1500, .25, .7), t, 1, 0)
    elif ty == 'step': add(FX, tap(1.2), t, 1, -.3)
    elif ty == 'stepsLong':
        for k in range(8): add(FX, tap(1.0), t + k * .22, 1, -.2 + (k % 2) * .4)
    elif ty == 'swish': add(FX, slide(260, 520, .22, .8), t - .06, 1, 0)
    elif ty == 'swirl': add(FX, slide(220, 900, .25, 1.1), t, 1, -.4); add(FX, slide(900, 260, .25, 1.0), t + .22, 1, .4)
    elif ty == 'gulp': add(FX, blip(420, 180, .16, .9), t, 1, 0); add(FX, blip(380, 160, .12, .6), t + .2, 1, 0)
    elif ty == 'tring': add(FX, twinkle(1.4), t, 1, 0); add(FX, ding(1.0), t, 1, 0)
    elif ty == 'motor': add(FX, motor(3.0 if t > 100 else 2.1), t, 1, 0)
    elif ty == 'card': add(FX, card(1), t, 1, 0)
    elif ty == 'boom': add(FX, boom(1), t, 1, 0)
    elif ty == 'alarm': add(FX, alarm(1), t, 1, 0)
    elif ty == 'zap': add(FX, blip(1400, 300, .2, .8), t, 1, 0)
    elif ty == 'buzz': add(FX, buzz(1), t, 1, 0)
    elif ty == 'sob': add(FX, sob(1), t, 1, 0)
    elif ty == 'meow': add(FX, meow(1), t, 1, -.3); add(FX, meow(.8), t + .5, 1, .1); add(FX, meow(.7), t + .95, 1, .4)
    elif ty == 'sniff': add(FX, blip(300, 420, .1, .6), t, 1, 0); add(FX, blip(300, 460, .12, .6), t + .16, 1, 0)
    elif ty == 'water': add(FX, water(1), t, 1, 0)

# ---- original score: per-chapter key, tempo and instrumentation ----
MU = buf()
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
def pl(f, d, v):
    tt = t_(d); return f32((np.sin(2 * np.pi * f * tt) + .2 * np.sin(6 * np.pi * f * tt)) * env_exp(d, d / 2.5) * .045 * v)
def bass(f, d, v):
    tt = t_(d); return f32((np.sin(2 * np.pi * f * tt) + .35 * np.sin(4 * np.pi * f * tt)) * np.minimum(1, tt * 60) * env_exp(d, d * .8) * .13 * v)
def ther(f, d, v):
    tt = t_(d); vib = 1 + .012 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / .15); ph = np.cumsum(f * vib) / SR
    return f32((np.sin(2 * np.pi * ph) + .18 * np.sin(4 * np.pi * ph)) * np.minimum(1, tt * 20) * np.minimum(1, (d - tt) * 12) * .08 * v)
def pad(f, d, v):
    tt = t_(d); return f32(sum(np.sin(2 * np.pi * f * r * tt) for r in (1, 1.5, 2)) * np.minimum(1, tt / .4) * np.minimum(1, (d - tt) / .4) * .02 * v)
MOODS = {   # root midi, chord offsets per bar, bpm, lead motif (beat, semitone, len), layers
  'comedy': (45, [0, -4, -2, -5], 118, [(0, 12, 2), (2, 15, 1), (3, 14, 1), (4, 12, 2), (6, 10, 1), (7, 7, 1)], 'bal'),
  'fact':   (48, [0, 5, -3, 7], 100, [(0, 16, 1.5), (2, 19, 1), (4, 17, 2), (6, 14, 1)], 'bp'),
  'tense':  (40, [0, 0, 1, 0], 90, [], 'bd'),
  'fire':   (43, [0, 0, -2, -2], 140, [(0, 12, 1), (1, 13, 1), (2, 12, 1), (3, 10, 1)], 'bal'),
  'sad':    (45, [0, -4, -7, -5], 76, [(0, 12, 3), (3, 10, 1), (4, 8, 4)], 'lp'),
  'twist':  (42, [0, 6, 0, 6], 96, [(0, 12, 1), (2, 18, 2)], 'bp'),
  'happy':  (48, [0, 5, 7, 5], 120, [(0, 16, 1), (1, 19, 1), (2, 21, 2), (4, 19, 1), (5, 16, 1), (6, 14, 2)], 'bal'),
}
CH = dict(s01='happy', card='comedy', s02=None, s03=None, s04=None, s05='fact', s06='comedy', s07='comedy', s08='fact', s09='tense', s10='fire', s11='fire', s12='comedy',
          s13='fact', s14='comedy', s15='sad', s16='sad', s17='twist', s18='twist', s19='twist', s20='happy', s21='happy', endscreen='happy')
runs = []
for s in TL['segments']:
    m = CH.get(s['id'], 'comedy')
    if s['id'] == 'card': m = 'comedy'
    if runs and runs[-1][0] == m: runs[-1][2] = s['start'] + s['dur']
    else: runs.append([m, s['start'], s['start'] + s['dur']])
# the warung section keeps the approved sample's own score
wst = next(s['start'] for s in TL['segments'] if s['id'] == 's02')
try:
    smp, sr0 = sf.read(os.path.join(HERE, '../warung-toon/out/music.wav'), dtype='float32')
except Exception: smp = None
for m, a0, a1 in runs:
    if m is None: continue
    root, prog, bpm, lead, lay = MOODS[m]; beat = 60 / bpm; bar = beat * 4; nb = int((a1 - a0) / bar) + 1
    seg = np.zeros((int((a1 - a0 + 2) * SR), 2), np.float32)
    for b in range(nb):
        t0 = b * bar; ch = root + prog[b % len(prog)]
        if 'b' in lay:
            for k in range(4): add(seg, bass(mf(ch), beat * .9, 1), t0 + k * beat, 1, 0)
        if 'a' in lay:
            for k in range(8): add(seg, pl(mf(ch + 24 + [0, 3, 7, 12][k % 4] + (4 if m == 'happy' and k % 4 == 1 else 0)), beat * .45, 1), t0 + k * beat / 2, 1, .3)
        if 'p' in lay: add(seg, pad(mf(ch + 12), bar, 1), t0, 1, 0)
        if 'd' in lay: add(seg, bass(mf(ch), beat * 1.8, 1.2), t0, 1, 0); add(seg, pad(mf(ch + 12), bar, 1.3), t0, 1, 0)
        if 'l' in lay and b % 2 == 0 or ('a' in lay and b % 4 == 0):
            for st, semi, dl in lead: add(seg, ther(mf(root + semi + 12), dl * beat, 1), t0 + st * beat, 1, -.2)
    n = int((a1 - a0) * SR); seg = seg[:n]; f = int(.5 * SR)
    seg[:f] *= np.linspace(0, 1, f)[:, None]; seg[-f:] *= np.linspace(1, 0, f)[:, None]
    s0 = int(a0 * SR); MU[s0:s0 + n] += seg[:len(MU) - s0]
# silence as punchline: drop the music under a few beats
def hole(t0, t1):
    a, b = int(t0 * SR), int(t1 * SR); r = int(.08 * SR); MU[a:b] *= 0; MU[a - r:a] *= np.linspace(1, 0, r)[:, None]; MU[b:b + r] *= np.linspace(0, 1, r)[:, None]
SEG = {s['id']: s for s in TL['segments']}
def wt(sid, w, occ=0):
    n = -1
    for x in SEG[sid]['words']:
        if ''.join(c for c in x['t'].lower() if c.isalnum()) == w and (n := n + 1) == occ: return SEG[sid]['start'] + x['s']
hole(wt('s16', 'mas', 1) - .3, SEG['s17']['start'] + .2)
hole(wt('s19', 'tiga') - .2, wt('s19', 'keran', 1) + 1.0)
duck = 1 - .65 * np.clip(vo_env / (vo_env.max() * .2), 0, 1)
MU *= duck[:, None]

# warung section: reuse the sample's finished FX+music bed (its VO is excluded: we place the stems ourselves)
WB = os.path.join(HERE, '../warung-toon/out/bed.wav')
if os.path.exists(WB):
    bed, _ = sf.read(WB, dtype='float32'); add(MU, bed[:, 0] if bed.ndim > 1 else bed, wst, 1, 0)

tone = lp(noise(DUR + 1), 250) * .002
ROOM = buf(); add(ROOM, f32(tone), 0, 1)
out = VO + FX * .8 + MU * .62 + ROOM
out[:, 0] = limit(out[:, 0], .95); out[:, 1] = limit(out[:, 1], .95)
sf.write(os.path.join(HERE, 'out/mix.wav'), out[:int(DUR * SR)], SR)
print('mix ok', round(DUR, 2))

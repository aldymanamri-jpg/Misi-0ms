# Efek suara tambahan + variasi acak. Di-exec dari mixlib setelah sfx() asli ada.
_sfx_old=sfx; _rs=np.random.default_rng(7); _cnt={}
def _env(n,a,r): return env(n,a,r)
def _tone(f,dur,shape="sine"):
    t=np.arange(int(dur*SR))/SR
    if shape=="square": return np.sign(np.sin(2*np.pi*f*t)).astype(np.float32)
    if shape=="saw": return (2*((f*t)%1)-1).astype(np.float32)
    return np.sin(2*np.pi*f*t).astype(np.float32)
def _sweep(f0,f1,dur,shape="sine"):
    n=int(dur*SR); fr=np.geomspace(f0,f1,n); ph=2*np.pi*np.cumsum(fr)/SR
    y=np.sin(ph) if shape=="sine" else np.sign(np.sin(ph)) if shape=="square" else 2*((ph/(2*np.pi))%1)-1
    return y.astype(np.float32)
def _new(name):
    if name=="boing":
        n=int(0.5*SR); t=np.arange(n)/SR; f=220+180*np.sin(2*np.pi*14*t)*np.exp(-t*5)
        return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*5)*0.6).astype(np.float32)
    if name=="slide_up": y=_sweep(400,1600,0.35); return y*np.linspace(0.2,0.6,len(y)).astype(np.float32)
    if name=="slide_down": y=_sweep(1500,350,0.4); return y*np.linspace(0.6,0.15,len(y)).astype(np.float32)
    if name=="womp":  # trombone gagal
        out=[]
        for i,f in enumerate([392,370,349,311]):
            d=0.28 if i<3 else 0.7; t=np.arange(int(d*SR))/SR
            v=f*(1+0.02*np.sin(2*np.pi*6*t)) if i==3 else f+0*t
            y=(np.sin(2*np.pi*np.cumsum(v)/SR)+0.5*np.sin(4*np.pi*np.cumsum(v)/SR))*np.minimum(1,t*30)*np.exp(-t*(1.2 if i==3 else 3))
            out.append(y)
        return (np.concatenate(out)*0.3).astype(np.float32)
    if name=="tada":
        out=np.zeros(int(0.9*SR),np.float32)
        for i,m in enumerate([60,64,67,72]):
            y=pizz(note_f(m+12),0.6,1.3); s=int(i*0.06*SR); out[s:s+len(y)]+=y[:len(out)-s]*0.35
        return out
    if name=="rimshot":  # ba-dum-tss
        out=np.zeros(int(1.1*SR),np.float32)
        def drum(f0,d): t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*f0*t*np.exp(-t*6))*np.exp(-t*18)).astype(np.float32)
        for s,y in [(0,drum(180,0.2)),(0.16,drum(130,0.25))]: a=int(s*SR); out[a:a+len(y)]+=y*0.7
        c=noise(int(0.7*SR)); c=c-lp(c,0.5); c*=np.exp(-np.arange(len(c))/SR*5); a=int(0.36*SR); out[a:a+len(c)]+=c*0.25
        return out
    if name=="drumroll":
        n=int(1.2*SR); out=np.zeros(n,np.float32); k=0
        while True:
            a=int(k*0.035*SR)
            if a>=n-2000: break
            y=noise(1800)*np.exp(-np.arange(1800)/SR*60); out[a:a+1800]+=y*(0.15+0.25*k/34); k+=1
        return out
    if name=="zap": y=_sweep(2200,180,0.25,"square"); return (y*np.exp(-np.arange(len(y))/SR*8)*0.25).astype(np.float32)
    if name=="glitch":
        y=_tone(300,0.3,"square")*0.2; idx=(np.arange(len(y))//400)%3==0; y[idx]=noise(int(idx.sum()))*0.2; return y.astype(np.float32)
    if name=="camera":
        a=noise(int(0.03*SR))*0.5; b=noise(int(0.06*SR))*np.exp(-np.arange(int(0.06*SR))/SR*60)*0.4
        return np.concatenate([a,np.zeros(int(0.05*SR),np.float32),b]).astype(np.float32)
    if name=="cash":
        y=pizz(note_f(88),0.5,1.5)*0.5; c=noise(int(0.15*SR))*0.15; out=np.zeros(int(0.7*SR),np.float32); out[:len(c)]+=c; out[int(0.1*SR):int(0.1*SR)+len(y)]+=y; return out
    if name=="heartbeat":
        out=np.zeros(int(0.9*SR),np.float32)
        for s in (0,0.22):
            t=np.arange(int(0.15*SR))/SR; y=np.sin(2*np.pi*55*t)*np.exp(-t*25); a=int(s*SR); out[a:a+len(y)]+=y*0.9
        return out
    if name=="gong":
        t=np.arange(int(2.0*SR))/SR; y=sum(np.sin(2*np.pi*f*t)*w for f,w in [(110,1),(167,0.6),(231,0.4),(298,0.3)])*np.exp(-t*1.5)*np.minimum(1,t*80)
        return (y*0.25).astype(np.float32)
    if name=="type":
        out=np.zeros(int(0.6*SR),np.float32)
        for i in range(6):
            a=int((i*0.09+_rs.uniform(0,0.02))*SR); y=noise(600)*np.exp(-np.arange(600)/SR*120); out[a:a+600]+=y*0.4
        return out
    if name=="bubble_pop": y=_sweep(300,1200,0.08); return (y*np.exp(-np.arange(len(y))/SR*30)*0.5).astype(np.float32)
    if name=="swish": n=noise(int(0.3*SR)); n=lp(n,0.15)*np.sin(np.linspace(0,np.pi,len(n)))*0.8; return n.astype(np.float32)
    if name=="creak":  # pintu horor
        n=int(1.2*SR); t=np.arange(n)/SR; f=90+60*np.sin(2*np.pi*0.7*t)
        y=np.sign(np.sin(2*np.pi*np.cumsum(f)/SR))*(0.5+0.5*np.sin(2*np.pi*23*t))*np.sin(np.linspace(0,np.pi,n))
        return (lp(y.astype(np.float32),0.25)*0.25).astype(np.float32)
    if name=="whisper":  # desis horor
        n=noise(int(1.0*SR)); n=(n-lp(n,0.3))*np.sin(np.linspace(0,np.pi,len(n)))**2*0.25; return n.astype(np.float32)
    if name=="sting":  # nada kaget horor
        t=np.arange(int(1.2*SR))/SR; y=sum(_tone(note_f(m),1.2,"saw")*0.2 for m in [48,49,55,61])*np.exp(-t*2.2)*np.minimum(1,t*200)
        return lp(y.astype(np.float32),0.35)
    return None
NEW=["boing","slide_up","slide_down","womp","tada","rimshot","drumroll","zap","glitch","camera","cash","heartbeat","gong","type","bubble_pop","swish","creak","whisper","sting"]
# pengganti biar nggak itu-itu aja: tiap pemanggilan pop/whoosh/ding/stamp kadang diganti saudaranya
ALT={"pop":["pop","bubble_pop","pop","boing"],"whoosh":["whoosh","swish","whoosh","slide_up"],"ding":["ding","ding","cash","tada"],"stamp":["stamp","stamp","rimshot"],"sparkle":["sparkle","tada","sparkle"],"thud":["thud","thud","womp"],"scratch":["scratch","scratch","glitch"]}
def _resamp(y,k):
    if abs(k-1)<1e-3: return y
    idx=np.arange(0,len(y)-1,k); return np.interp(idx,np.arange(len(y)),y).astype(np.float32)
_MI=os.path.abspath(ROOT+"/../sfx-mi"); _micache={}
def _mi(name):
    if name not in _micache: _micache[name]=load_mp3(f"{_MI}/{name}.mp3")*0.55
    return _micache[name]
MI=sorted(f[:-4] for f in os.listdir(_MI) if f.endswith(".mp3")) if os.path.isdir(_MI) else []
for k,extra in {"pop":["boing2"],"stamp":["vineboom"],"thud":["vineboom"],"ding":["benar"],"scratch":["scratch2"],"boom":["ledakan"],"riser":["riser-sinema"]}.items():
    if all(e in MI for e in extra): ALT.setdefault(k,[k]); ALT[k]=ALT[k]+extra
def sfx(name):
    n=_cnt.get(name,0); _cnt[name]=n+1
    real=name
    if name in ALT and n>0: real=ALT[name][n%len(ALT[name])]
    if real in MI: return _mi(real)  # rekaman asli myinstants: jangan di-resample
    y=_new(real) if real in NEW else _sfx_old(real)
    return _resamp(y,float(_rs.uniform(0.88,1.14)))

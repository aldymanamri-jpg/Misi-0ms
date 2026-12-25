"""Shared Short mixer. Caller sets ROOT, NAME, GAP, C, EXTRA(fn), TWIST, END."""
import json, numpy as np, os, re, wave, subprocess
SRC=open(ROOT+"/../ep04-bapak-wapres/build/timeline.py").read().split("\n")
def block(a,b): return "\n".join(SRC[a-1:b])
SR=48000; FPS=30
exec(block(9,14))            # load_mp3
exec(block(92,155))          # rng, env, noise, lp, fastlp, sweep, sfx
exec(block(202,219))         # BGM synths
exec(open(ROOT+"/../short-lib/sfx2.py").read())  # efek tambahan + variasi
BASS=[[38,45,38,45],[38,45,37,36],[34,41,34,41],[33,40,33,37]]
MEL=[[62,None,65,None,64,63,62,None],[None,None,69,None,68,None,67,None],[65,None,62,None,58,None,62,63],[64,None,61,None,57,None,None,None]]
MEL2=[[69,None,None,70,69,None,65,None],[62,None,None,64,65,None,66,None],[67,None,65,None,62,None,58,None],[57,58,59,60,61,None,None,None]]
def meow(dur=0.55,f0=620):
    n=int(dur*SR); t=np.arange(n)/SR; x=t/dur
    f=f0*(1+0.55*np.sin(np.pi*np.clip(x*1.1,0,1)))-120*x
    ph=2*np.pi*np.cumsum(f)/SR
    y=np.sin(ph)+0.5*np.sin(2*ph)+0.3*np.sin(3*ph)+0.12*np.sin(4*ph)
    e=np.minimum(1,t/0.04)*np.clip((dur-t)/0.18,0,1)
    return (y*e*0.35).astype(np.float32)

def cry(dur=0.9,f0=430):  # bayi "oeek"
    n=int(dur*SR); t=np.arange(n)/SR; x=t/dur
    f=f0*(1+0.35*np.sin(np.pi*np.clip(x*1.3,0,1)))+18*np.sin(2*np.pi*6*t)
    ph=2*np.pi*np.cumsum(f)/SR
    y=np.sin(ph)+0.7*np.sin(2*ph)+0.45*np.sin(3*ph)+0.25*np.sin(4*ph)+0.1*np.sin(5*ph)
    e=np.minimum(1,t/0.06)*np.clip((dur-t)/0.25,0,1)
    return (y*e*0.22).astype(np.float32)
def skitter(dur=0.6):  # kaki kecoak
    n=int(dur*SR); y=np.zeros(n,np.float32); r=np.random.RandomState(7)
    for k in range(int(dur*38)):
        i=int(r.uniform(0,n-400)); m=400; y[i:i+m]+=(r.randn(m)*np.exp(-np.arange(m)/40)).astype(np.float32)*r.uniform(0.3,1)
    return (y*0.12).astype(np.float32)
def bubble(k=5,dur=0.7):
    n=int(dur*SR); y=np.zeros(n,np.float32); r=np.random.RandomState(3)
    for j in range(k):
        i=int(j*n/k*0.9); m=int(0.06*SR); tt=np.arange(m)/SR; f0=r.uniform(500,1100)
        y[i:i+m]+=(np.sin(2*np.pi*np.cumsum(f0*(1+tt*14))/SR)*np.exp(-tt*45)).astype(np.float32)
    return (y*0.3).astype(np.float32)
def splash(dur=0.7):
    n=int(dur*SR); t=np.arange(n)/SR; r=np.random.RandomState(5)
    y=r.randn(n).astype(np.float32); y=y-fastlp(y,6); y=fastlp(y,3)
    return (y*np.exp(-t*6)*np.minimum(1,t/0.01)*0.4).astype(np.float32)
def slap():
    n=int(0.25*SR); t=np.arange(n)/SR; r=np.random.RandomState(9)
    y=r.randn(n).astype(np.float32)*np.exp(-t*40)+np.sin(2*np.pi*120*t)*np.exp(-t*25)
    return (y*0.45).astype(np.float32)
naskah=json.load(open(ROOT+"/naskah.json"))
t=0.12; vo=[]; lines=[]; words=[]
for x in naskah:
    a=load_mp3(ROOT+f"/audio/{x['id']}.mp3"); ws=json.load(open(ROOT+f"/audio/{x['id']}.words.json"))
    if x["who"]!="nar": a=a*1.05
    vo.append((t,a,x["who"]))
    ww=[{"t":w["text"],"s":round(t+w["start"],3),"e":round(t+w["end"],3),"who":x["who"]} for w in ws]
    lines.append({"id":x["id"],"who":x["who"],"start":round(t,3),"end":round(t+len(a)/SR,3),"text":x["text"]})
    words+=ww; t+=len(a)/SR+GAP[x["id"]]
TOTAL=t; N=int(round(TOTAL*SR)); hop=SR//FPS; nf=int(np.ceil(N/hop))
voice=np.zeros(N+SR,np.float32); VW={}
for st,a,who in vo:
    s=int(st*SR); voice[s:s+len(a)]+=a; VW.setdefault(who,np.zeros(N+SR,np.float32))[s:s+len(a)]+=a
voice=voice[:N]
def mouthof(v):
    rms=np.array([np.sqrt(np.mean(v[i*hop:(i+1)*hop]**2)+1e-12) for i in range(nf)])
    ref=np.percentile(rms[rms>0.003],90) if np.any(rms>0.003) else 1
    lv=np.clip(rms/ref,0,1.2); m=[]
    for i,q in enumerate(lv):
        m.append(0 if q<0.12 else 1 if q<0.4 else (2 if i%7 else 3) if q<0.8 else (2 if (i//3)%3 else 3))
    return m,lv
MO={w:mouthof(v)[0] for w,v in VW.items()}; _,lv=mouthof(voice)
speaking=(lv>0.12).astype(np.float32)
fx=np.zeros(N+3*SR,np.float32)
def norm(s): return re.sub(r"[^a-z0-9]","",s.lower())
def wt(lid,w,occ=0,end=False):
    L=[l for l in lines if l["id"]==lid][0]; k=-1
    for q in words:
        if L["start"]-0.01<=q["s"]<=L["end"]+0.01 and norm(q["t"])==norm(w):
            k+=1
            if k==occ: return q["e"] if end else q["s"]
    raise SystemExit(f"cue {lid} {w}")
def put(tt,x,g=1.0):
    s=int(max(0,tt)*SR); fx[s:s+len(x)]+=x*g
cache={}
for lid,w,name,off,g in C:
    put(wt(lid,w)+off,sfx(name),g)
EXTRA()
fx=fx[:N]
# BGM sections
def add(buf,i,x,g=1.0):
    if i>=len(buf) or i<0: return
    m=min(len(x),len(buf)-i); buf[i:i+m]+=x[:m]*g
music=np.zeros(N+2*SR,np.float32)
L={l["id"]:l for l in lines}
SECT=[(0,L[TWIST]["start"]-0.05,"happy"),(L[TWIST]["start"]+0.9,L[END]["start"],"chill"),(L[END]["start"],TOTAL,"tense")]
for st,en,mood in SECT:
    tb=st;k=0
    while tb<en:
        bi=k%4; ph=(k//4)%2; mel=(MEL if ph==0 else MEL2)[bi]
        for b in range(4): add(music,int((tb+b*beat)*SR),sbass(note_f(BASS[bi][b])),0.30)
        for j,nt in enumerate(mel):
            if nt is None or (mood=="chill" and j%2): continue
            up=12 if mood=="happy" else 0
            add(music,int((tb+j*e8+(SW if j%2 else 0))*SR),pizz(note_f(nt+up),0.3,1.2 if up else 1.0),0.16 if up else 0.18)
        if mood=="happy":
            for b in (1,3): add(music,int((tb+b*beat)*SR),SNAP,0.35)
            for b in range(4): add(music,int((tb+b*beat+e8+SW)*SR),BRUSH,0.5)
        if mood=="tense":
            for j,nt in enumerate(mel):
                if nt is not None: add(music,int((tb+j*e8+(SW if j%2 else 0))*SR),clar(note_f(nt-12),e8*0.7),0.07)
            for b in range(4): add(music,int((tb+b*beat+e8+SW)*SR),BRUSH,0.35)
        tb+=4*beat;k+=1
    a=int(st*SR); b=int(min(en,TOTAL)*SR); f=int(0.15*SR)
    music[b:int((en+2)*SR)]=0
    if b-a>2*f: music[a:a+f]*=np.linspace(0,1,f); music[b-f:b]*=np.linspace(1,0,f)
music=music[:N]
if globals().get("BGM_FILE"):
    _raw=subprocess.run(["ffmpeg","-v","error","-i",BGM_FILE,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    _b=np.frombuffer(_raw,np.float32).copy(); _b/=max(1e-6,np.sqrt(np.mean(_b**2)))*12  # rms ~ -22 dB
    _xf=int(1.5*SR); out=np.zeros(N,np.float32); pos=0
    while pos<N:
        seg=_b.copy(); seg[:_xf]*=np.linspace(0,1,_xf); seg[-_xf:]*=np.linspace(1,0,_xf)
        m=min(len(seg),N-pos); out[pos:pos+m]+=seg[:m]; pos+=len(_b)-_xf
    out[-int(1.0*SR):]*=np.linspace(1,0,int(1.0*SR)); music=out*BGM_GAIN
sp=np.repeat(speaking,hop)[:N]; sp=np.concatenate([sp,np.zeros(max(0,N-len(sp)))])
duck=np.clip(fastlp(sp.astype(np.float32),int(0.25*SR))*1.5,0,1); music*=(1-0.72*duck)
mix=voice+music*0.9+fx*0.8; mix=mix/np.max(np.abs(mix))*0.89
os.makedirs(ROOT+f"/../animasi-tes/public/{NAME}",exist_ok=True); os.makedirs(ROOT+f"/../animasi-tes/src/{NAME}",exist_ok=True)
OUT=ROOT+f"/../animasi-tes/public/{NAME}/short.wav"
with wave.open(OUT,"wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
json.dump({"fps":FPS,"frames":int(np.ceil(TOTAL*FPS)),"lines":lines,"words":words,"mouth":MO},open(ROOT+f"/../animasi-tes/src/{NAME}/data.json","w"))
print("TOTAL",round(TOTAL,2),"frames",int(np.ceil(TOTAL*FPS)))
for l in lines: print(l["id"],l["who"],round(l["start"]*30),round(l["end"]*30),l["text"])

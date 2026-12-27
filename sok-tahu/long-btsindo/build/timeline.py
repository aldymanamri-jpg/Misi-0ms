"""Timeline + mix (VO + backsound + SFX) buat video panjang 'BTS di Indonesia' (16:9)."""
import json, subprocess, numpy as np, os, re, wave
ROOT=os.path.dirname(os.path.abspath(__file__))+"/.."
A=os.environ.get("VO_DIR",ROOT+"/audio")+"/"; OUT=ROOT+"/../animasi-tes/public/btsindo/"; BG=ROOT+"/../backsound/"; MI=ROOT+"/../sfx-mi/"
os.makedirs(OUT,exist_ok=True)
SR=48000; FPS=30
naskah={x["id"]:x for x in json.load(open(ROOT+"/naskah.json"))}
def dec(p):
    raw=subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).copy()
def load_vo(p):
    a=dec(p); hop=SR//50; e=np.array([np.sqrt(np.mean(a[i:i+hop]**2)) for i in range(0,len(a)-hop,hop)])
    act=e[e>0.02]; r=np.sqrt(np.mean(act**2)) if len(act) else 0.1
    return a*(0.12/r)
def C(l,sub,col): return ("card",{"dur":3.0,"label":l,"sub":sub,"color":col})
SEQ=[("intro",{"dur":3.2}),
 ("s01",{"pre":0.4,"post":0.8}),("s02",{"pre":0.4,"post":0.8}),
 C("BAB 1","Seberapa Kaya BTS?","#FFD23F"),
 ("s03",{"pre":0.5,"post":0.7}),("s04",{"pre":0.4,"post":0.7}),("s05",{"pre":0.4,"post":0.9}),
 C("BAB 2","Mesin Duit Korea","#4ADE80"),
 ("s06",{"pre":0.5,"post":0.9}),
 C("BAB 3","BTS di GBK","#C084FC"),
 ("s07",{"pre":0.5,"post":0.7}),("s08",{"pre":0.4,"post":0.7}),("s09",{"pre":0.4,"post":0.8}),("s10",{"pre":0.4,"post":0.9}),
 C("BAB 4","Kenape Kite Segitunye?","#60A5FA"),
 ("s11",{"pre":0.5,"post":0.9}),("s12",{"pre":0.5,"post":1.2}),
 ("endscreen",{"dur":15.0})]
segments=[]; vo=[]; t=0.0
for kind,cfg in SEQ:
    if kind.startswith("s"):
        a=load_vo(A+kind+".mp3"); words=json.load(open(A+kind+".words.json"))
        pre,post=cfg["pre"],cfg["post"]; dur=pre+len(a)/SR+post
        vo.append((t+pre,a,naskah[kind]["who"]))
        segments.append({"id":kind,"scene":naskah[kind]["scene"],"who":naskah[kind]["who"],"start":round(t,3),"dur":round(dur,3),
            "words":[{"t":w["text"],"s":round(w["start"]+pre,3),"e":round(w["end"]+pre,3)} for w in words]})
    else:
        dur=cfg["dur"]; s={"id":kind,"scene":kind,"start":round(t,3),"dur":dur}; s.update({k:v for k,v in cfg.items() if k!="dur"}); segments.append(s)
    t+=dur
TOTAL=t; N=int(round(TOTAL*SR))
voice=np.zeros(N+SR,np.float32); tracks={"nar":np.zeros(N+SR,np.float32),"jali":np.zeros(N+SR,np.float32)}
for st,a,who in vo:
    s=int(st*SR); voice[s:s+len(a)]+=a; tracks[who][s:s+len(a)]+=a
voice=voice[:N]
hop=SR//FPS; nf=int(np.ceil(N/hop))
def mouth_of(x):
    rms=np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop]**2)+1e-12) for i in range(nf)])
    ref=np.percentile(rms[rms>0.003],90) if np.any(rms>0.003) else 1
    lv=np.clip(rms/ref,0,1.2); m=[]
    for i,v in enumerate(lv):
        m.append(0 if v<0.12 else 1 if v<0.4 else (2 if i%7 else 3) if v<0.8 else (2 if (i//3)%3 else 3))
    return m,lv
mouth,lv=mouth_of(tracks["nar"][:N]); mouthJ,_=mouth_of(tracks["jali"][:N])
_,lvall=mouth_of(voice)
speaking=(lvall>0.12).astype(np.float32)
# ---- SFX ----
rng=np.random.default_rng(7)
def fastlp(x,win):
    if win<=1: return x
    c=np.cumsum(np.insert(x,0,0)); y=(c[win:]-c[:-win])/win; return np.concatenate([y,np.zeros(win-1)])
def sweep(f0,f1,d): n=int(d*SR); f=np.geomspace(f0,f1,n); return np.sin(2*np.pi*np.cumsum(f)/SR).astype(np.float32)
def env(n,a,r): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-t/max(r,1e-4))
def synth(name):
    if name=="whoosh": n=int(0.55*SR); x=rng.standard_normal(n).astype(np.float32); y=fastlp(x-fastlp(x,6),3); return (y*np.hanning(n)*0.35).astype(np.float32)
    if name=="boom": n=int(1.4*SR); return ((sweep(120,35,1.4)*env(n,0.003,0.45)+fastlp(rng.standard_normal(n),40)*env(n,0.001,0.15)*2)*0.8).astype(np.float32)
    if name=="pop": return (sweep(900,300,0.09)*env(int(0.09*SR),0.002,0.03)*0.5).astype(np.float32)
    if name=="ding": n=int(1.2*SR); tt=np.arange(n)/SR; return (sum(np.sin(2*np.pi*f*tt)*a for f,a in [(1318,1),(2637,.4)])*np.exp(-tt*3.5)*0.25).astype(np.float32)
    if name=="stamp": n=int(0.35*SR); return ((sweep(200,60,0.35)*env(n,0.001,0.08)+fastlp(rng.standard_normal(n),8)*env(n,0.001,0.03))*0.7).astype(np.float32)
    if name=="riser": n=int(2.0*SR); x=rng.standard_normal(n); x=x-fastlp(x,3); return (x*np.linspace(0,1,n)**2*0.25+sweep(200,1200,2.0)*np.linspace(0,1,n)**2*0.15).astype(np.float32)
    if name=="crowd": n=int(3.0*SR); x=fastlp(rng.standard_normal(n),6)-fastlp(rng.standard_normal(n),60); return (x*np.hanning(n)*0.6).astype(np.float32)
    p=MI+name+".mp3"; x=dec(p); return (x/max(1e-6,np.max(np.abs(x)))*0.5).astype(np.float32)
CUES=[("s01","ungu.",0,"vineboom",0),("s01","macet,",0,"notif",0),("s01","siapa",0,"bruh",0.3),("s01","GBK.",0,"crowd",0),("s01","mulai!",0,"whoosh",0),
 ("s02","seratus",0,"kaching",0),("s02","Gas!",0,"whoosh",0),
 ("s03","hadiah",0,"tada2",0),("s03","lembar",0,"stamp",0),("s03","seratus",0,"kaching",0),("s03","gaji!",0,"vineboom",0),
 ("s04","dua",2,"ding",0),("s04","tiga?",0,"scratch2",0),("s04","royalti",0,"kaching",0),
 ("s05","berape?",0,"drumroll",0),("s05","cucu!",0,"ketawa",0),
 ("s06","tiga",0,"kaching",0),("s06","tujuh",0,"stamp",0),("s06","deg-degan.",0,"detak",0),
 ("s07","GBK",0,"crowd",0),("s07","seratus",0,"ding",0),("s07","asing,",0,"pop",0),
 ("s08","lima",0,"vineboom",0),("s08","personel",0,"stamp",0),("s08","seratus",0,"notif",0),
 ("s09","triliun",0,"kaching",0),("s09","dulu.",0,"scratch2",0),("s09","Coldplay",0,"pop",0),("s09","ngitung.",0,"ding",0),
 ("s10","laris,",0,"tada2",0),("s10","Malaysia!",0,"boing2",0),
 ("s11","parasosial.",0,"ding",0),("s11","temen.",0,"pop",0),("s11","makan.",0,"bruh",0),
 ("s12","kaya",0,"kaching",0),("s12","Komen",0,"pop",0),("s12","subscribe",0,"notif",0.2)]
segmap={s["id"]:s for s in segments}
def norm(x): return re.sub(r"[^a-z0-9-]","",x.lower())
def wt(sid,w0,occ):
    n=-1
    for w in segmap[sid]["words"]:
        if norm(w["t"])==norm(w0):
            n+=1
            if n==occ: return segmap[sid]["start"]+w["s"]
    print("WARN cue",sid,w0,occ); return None
fx=np.zeros(N+4*SR,np.float32); cache={}
def put(tt,x,g=1.0):
    s=int(max(0,tt)*SR); m=min(len(x),len(fx)-s); fx[s:s+m]+=x[:m]*g
for sid,w0,occ,name,off in CUES:
    tt=wt(sid,w0,occ)
    if tt is None: continue
    if name not in cache: cache[name]=synth(name)
    put(tt+off,cache[name])
for s in segments:
    if s["id"]=="card": put(s["start"],synth("whoosh")); put(s["start"]+0.5,synth("boom"),0.6)
    if s["id"]=="intro": put(0,synth("riser")); put(2.0,synth("boom")); put(2.0,synth("tada2"),0.6)
fx=fx[:N]
# ---- backsound per bab ----
MOOD={"intro":"upbeat-jelasin","s01":"upbeat-jelasin","s02":"upbeat-jelasin","s03":"upbeat-jelasin","s04":"upbeat-jelasin","s05":"comedy-moment",
 "s06":"tips","s07":"upbeat-jelasin","s08":"upbeat-jelasin","s09":"plot-twist","s10":"comedy-moment","s11":"dreamy-sad","s12":"upbeat-jelasin","endscreen":"upbeat-jelasin"}
bgcache={}; music=np.zeros(N+SR,np.float32); runs=[]
for s in segments:
    m=MOOD.get(s["id"])
    if runs and runs[-1][0]==m and m is not None: runs[-1][2]=s["start"]+s["dur"]
    else: runs.append([m,s["start"],s["start"]+s["dur"]])
for m,a0,a1 in runs:
    if m is None: continue
    if m not in bgcache: x=dec(BG+m+".mp3"); bgcache[m]=x/max(1e-6,np.sqrt(np.mean(x**2)))*0.05
    x=bgcache[m]; n=int((a1-a0)*SR); rep=np.tile(x,int(np.ceil(n/len(x)))+1)[:n].copy()
    f=int(0.5*SR)
    if n>2*f: rep[:f]*=np.linspace(0,1,f); rep[-f:]*=np.linspace(1,0,f)
    s=int(a0*SR); music[s:s+n]+=rep
music=music[:N]
sp=np.repeat(speaking,hop)[:N]; sp=np.concatenate([sp,np.zeros(max(0,N-len(sp)))])
duck=np.clip(fastlp(sp.astype(np.float32),int(0.25*SR))*1.5,0,1); music*=(1-0.65*duck)
mix=voice+music+fx*0.8; mix=mix/np.max(np.abs(mix))*0.89
with wave.open(OUT+"mix.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
tl={"fps":FPS,"total":round(TOTAL,3),"frames":int(np.ceil(TOTAL*FPS)),"segments":segments,"mouth":mouth,"mouthJ":mouthJ}
json.dump(tl,open(ROOT+"/../animasi-tes/src/btsindo/timeline.json","w"))
print("TOTAL",round(TOTAL,1),"s =",round(TOTAL/60,2),"min, frames",tl["frames"])

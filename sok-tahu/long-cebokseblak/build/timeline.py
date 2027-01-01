"""Timeline + mix (VO + backsound orisinal + SFX) buat video panjang 100 hari seblak (16:9)."""
import json, subprocess, numpy as np, os, re, wave
ROOT=os.path.dirname(os.path.abspath(__file__))+"/.."
A=os.environ.get("VO_DIR",ROOT+"/audio")+"/"; OUT=ROOT+"/../animasi-tes/public/seblak/"; BG=ROOT+"/../backsound-aman/"; MI=ROOT+"/../sfx-mi/"  # BG = musik orisinal dari musik.py (aman hak cipta)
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
def C(l,sub,col): return ("card",{"dur":2.4,"label":l,"sub":sub,"color":col})
SEQ=[
 ("s01",{"pre":0.15,"post":0.8}),
 C("KONTRAK","100 Hari Cuma Seblak","#FF6B35"),
 ("s02",{"pre":0.4,"post":0.4}),("s03",{"pre":0.3,"post":0.5}),("s04",{"pre":0.3,"post":0.8}),
 C("HARI 3","Kok Nagih?","#FFD23F"),
 ("s05",{"pre":0.4,"post":0.5}),("s06",{"pre":0.3,"post":0.9}),
 C("HARI 15","Masuk Panas, Keluar...","#F97316"),
 ("s07",{"pre":0.4,"post":0.8}),
 C("HARI 30","Serat Nol","#A3E635"),
 ("s08",{"pre":0.4,"post":0.8}),
 C("HARI 50","Air Mati","#38BDF8"),
 ("s09",{"pre":0.4,"post":0.5}),("s10",{"pre":0.3,"post":0.4}),("s11",{"pre":0.2,"post":0.5}),("s12",{"pre":0.3,"post":0.8}),
 C("HARI 70","Lidah Kebal","#EF4444"),
 ("s13",{"pre":0.4,"post":0.4}),("s14",{"pre":0.3,"post":0.8}),
 C("HARI 85","Tumbang","#A855F7"),
 ("s15",{"pre":0.4,"post":0.4}),("s16",{"pre":0.3,"post":0.6}),("s17",{"pre":0.3,"post":0.3}),("s18",{"pre":0.3,"post":0.5}),("s19",{"pre":0.3,"post":0.9}),
 C("HARI 100","Garis Finis","#22C55E"),
 ("s20",{"pre":0.4,"post":0.5}),("s21",{"pre":0.4,"post":1.2}),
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
voice=np.zeros(N+SR,np.float32); tracks={k:np.zeros(N+SR,np.float32) for k in ("nar","jali","engkong","dokter")}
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
mouth,lv=mouth_of(tracks["nar"][:N]); mouthJ,_=mouth_of(tracks["jali"][:N]); mouthK,_=mouth_of(tracks["engkong"][:N]); mouthD,_=mouth_of(tracks["dokter"][:N])
_,lvall=mouth_of(voice)
speaking=(lvall>0.12).astype(np.float32)
# ---- rencana shot kamera (variasi framing per kalimat) ----
import zlib
FACT={"s01","s05","s07","s08","s10","s12","s13","s15","s20","s21"}  # adegan padat teks/diagram: kamera kalem
PRESETS=["ML","MR","CU","DU","TR","PU","LO"]
def plan_shots(seg):
    W=seg["words"]; end=seg["dur"]; cuts=[0.0]
    for i,w in enumerate(W[:-1]):
        if re.search(r"[.!?:]$",w["t"]):
            c=W[i+1]["s"]-0.08
            if c-cuts[-1]>=2.0 and end-c>=1.6: cuts.append(round(c,3))
    # shot kepanjangan (>4.8s): potong di koma
    out=[cuts[0]]
    for a,b in zip(cuts,cuts[1:]+[end]):
        t=a
        while b-t>4.8:
            cand=[W[i+1]["s"]-0.06 for i,w in enumerate(W[:-1]) if w["t"].endswith(",") and t+1.8<=W[i+1]["s"]<=b-1.6]
            nxt=min(cand,key=lambda x:abs(x-(t+3.2))) if cand else t+3.4
            if b-nxt<1.6: break
            out.append(round(nxt,3)); t=nxt
        if b!=end: out.append(b)
    h=zlib.crc32(seg["id"].encode()); shots=[]; last="W"
    for k,t in enumerate(out):
        if k==0: pr="W"
        else:
            nxt_t=out[k+1] if k+1<len(out) else end
            opts=[x for x in PRESETS if x!=last and not (x=="CU" and nxt_t-t>3.2)]
            pr=opts[(h//7+k*5)%len(opts)]
        shots.append({"s":round(t,3),"p":pr,"tr":"whip" if k>0 and (h+k)%3==0 else "cut","c":1 if seg["id"] in FACT else 0}); last=pr
    return shots
for sg in segments:
    if sg.get("words"): sg["shots"]=plan_shots(sg)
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
CUES=[("s01","seblak.",0,"vineboom",0),("s01","cebok.",0,"kentut",0),("s01","pegangan!",0,"whoosh",0),
 ("s02","salah",0,"bruh",0),("s02","tiga",0,"stamp",0),
 ("s03","gratis.",0,"kaching",0),("s03","konten!",0,"tada2",0),
 ("s04","juta.",0,"kaching",0),("s04","pikiran.",0,"pop",0),
 ("s05","jenius.",0,"ding",0),("s05","sakit.",0,"vineboom",0),("s05","kebakaran,",0,"ledakan",0),("s05","endorfin",0,"rizz",0),
 ("s06","nangis",0,"ketawa",0),
 ("s07","panas,",1,"siul-jatuh",0),("s07","ngangkang.",0,"boing2",0),("s07","idup.",0,"ding",0),
 ("s08","nol.",0,"buzzer",0),("s08","laper",0,"ohno",0),("s08","kerupuk.",1,"bruh",0),
 ("s09","mati.",0,"flatline",0),("s09","kebelet.",0,"tegang",0),("s09","gayung.",0,"dundun",0),
 ("s10","kebakaran!",0,"ledakan",0),("s10","panas!",0,"kaget",0),("s10","nyebar.",0,"scratch2",0),
 ("s11","Woy!",0,"vineboom",0),
 ("s12","perih.",0,"salah",0),("s12","gateeel.",0,"boing2",0),("s12","ekor.",0,"huhcat",0),
 ("s13","bengkak.",0,"boing2",0),("s13","aneh.",0,"tegang",0),("s13","sepuluh.",0,"animewow",0),
 ("s14","itu!",0,"ketawa",0),
 ("s15","belakang.",0,"bruh",0),
 ("s16","kencur?",0,"huhcat",0),("s16","seblak.",0,"vineboom",0),
 ("s18","nyala",0,"scratch2",0),("s18","Tong!",0,"ketawa",0),
 ("s19","ngocor.",0,"tada2",0),("s19","lu.",0,"bruh",0.2),
 ("s20","sabun.",0,"ding",0),
 ("s21","juta.",0,"kaching",0),("s21","Adem.",0,"rizz",0),("s21","Komen!",0,"pop",0),("s21","seblak.",2,"vineboom",0)]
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
for sg in segments:
    for sh in sg.get("shots",[])[1:]:
        if sh["tr"]=="whip": put(sg["start"]+sh["s"]-0.18,synth("whoosh"),0.7)
fx=fx[:N]
# ---- backsound per bab ----
MOOD={"intro":"upbeat","s01":"upbeat","s02":"comedy","s03":"comedy","s04":"comedy","s05":"upbeat","s06":"comedy","s07":"comedy","s08":"tips",
 "s09":"twist","s10":"comedy","s11":"comedy","s12":"comedy","s13":"tips","s14":"comedy","s15":"sad","s16":"sad","s17":"twist","s18":"twist","s19":"comedy",
 "s20":"upbeat","s21":"upbeat","endscreen":"upbeat"}
bgcache={}; music=np.zeros(N+SR,np.float32); runs=[]
BG2=BG+"v2/"; VAR={"comedy":["comedy","comedy2"],"upbeat":["upbeat","upbeat2"]}
SKIP={"comedy":8.0,"comedy2":7.62,"upbeat":8.42,"upbeat2":8.14,"tips":11.16,"twist":9.6,"sad":0.0}  # lewati intro 4 bar
for s in segments:
    m=MOOD.get(s["id"])
    if runs and runs[-1][0]==m and m is not None: runs[-1][2]=s["start"]+s["dur"]
    else: runs.append([m,s["start"],s["start"]+s["dur"]])
cnt={}; head={}
for m,a0,a1 in runs:
    if m is None: continue
    k=cnt.get(m,0); cnt[m]=k+1; tr=VAR.get(m,[m])[k%len(VAR.get(m,[m]))]
    if tr not in bgcache: x=dec(BG2+tr+".wav"); bgcache[tr]=x/max(1e-6,np.sqrt(np.mean(x**2)))*0.085
    x=bgcache[tr]; n=int((a1-a0)*SR); p0=head.get(tr,int(SKIP[tr]*SR))
    rep=np.tile(x,int(np.ceil((n+p0)/len(x)))+1)[p0:p0+n].copy(); head[tr]=(p0+n)%len(x)
    f=int(0.6*SR)
    if n>2*f: rep[:f]*=np.linspace(0,1,f); rep[-f:]*=np.linspace(1,0,f)
    s=int(a0*SR); music[s:s+n]+=rep
music=music[:N]
sp=np.repeat(speaking,hop)[:N]; sp=np.concatenate([sp,np.zeros(max(0,N-len(sp)))])
duck=np.clip(fastlp(sp.astype(np.float32),int(0.25*SR))*1.5,0,1); music*=(1-0.55*duck)
mix=voice+music+fx*0.8; mix=mix/np.max(np.abs(mix))*0.89
with wave.open(OUT+"mix.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype(np.int16).tobytes())
tl={"fps":FPS,"total":round(TOTAL,3),"frames":int(np.ceil(TOTAL*FPS)),"segments":segments,"mouth":mouth,"mouthJ":mouthJ,"mouthK":mouthK,"mouthD":mouthD}
json.dump(tl,open(ROOT+"/../animasi-tes/src/seblak/timeline.json","w"))
print("TOTAL",round(TOTAL,1),"s =",round(TOTAL/60,2),"min, frames",tl["frames"])

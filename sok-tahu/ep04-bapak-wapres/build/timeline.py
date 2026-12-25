"""Builds timeline.json (for Remotion) + full mixed audio (VO+BGM+SFX) for Sok Tahu ep04."""
import json, subprocess, numpy as np, os
ROOT=os.path.dirname(os.path.abspath(__file__))+"/.."
A=ROOT+"/audio/"; OUT=ROOT+"/../animasi-tes/public/ep04/"
os.makedirs(OUT,exist_ok=True)
SR=48000; FPS=30
naskah={x["id"]:x for x in json.load(open(ROOT+"/naskah.json"))}

def load_mp3(p):
    raw=subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    a=np.frombuffer(raw,dtype=np.float32).copy()
    hop=SR//50; e=np.array([np.sqrt(np.mean(a[i:i+hop]**2)) for i in range(0,len(a)-hop,hop)])
    act=e[e>0.02]; r=np.sqrt(np.mean(act**2)) if len(act) else 0.1
    return a*(0.12/r)

# ---- sequence: chapter cards (no VO) + scenes with padding + holds ----
# holds: (word text, occurrence index 0-based, seconds of silence inserted AFTER that word)
SEQ=[
 ("intro",{"dur":3.2}),
 ("s01",{"pre":0.4,"post":1.0,"holds":[]}),
 ("card",{"dur":3.0,"label":"#BAPAKLUWAPRES","sub":"(cerita fiksi)","color":"#FFD23F"}),
 ("s02",{"pre":0.6,"post":1.0,"holds":[]}),
 ("s03",{"pre":0.5,"post":1.0,"holds":[]}),
 ("card",{"dur":3.0,"label":"HARI PERTAMA","sub":"jadi Wapres","color":"#4ADE80"}),
 ("s04",{"pre":0.6,"post":1.0,"holds":[]}),
 ("s05",{"pre":0.4,"post":1.0,"holds":[]}),
 ("s06",{"pre":0.6,"post":1.0,"holds":[]}),
 ("s07",{"pre":0.4,"post":0.8,"holds":[]}),
 ("s08",{"pre":0.6,"post":1.0,"holds":[]}),
 ("s09",{"pre":0.6,"post":1.2,"holds":[]}),
 ("s10",{"pre":0.6,"post":1.0,"holds":[]}),
 ("s11",{"pre":0.5,"post":1.0,"holds":[]}),
 ("s12",{"pre":0.8,"post":1.2,"holds":[]}),
 ("card",{"dur":3.0,"label":"CEK REALITA","sub":"balik ke dunia nyata","color":"#60A5FA"}),
 ("s13",{"pre":0.6,"post":1.0,"holds":[]}),
 ("s14",{"pre":0.4,"post":0.8,"holds":[]}),
 ("s15",{"pre":0.8,"post":1.2,"holds":[]}),
 ("s16",{"pre":0.8,"post":1.2,"holds":[]}),
 ("endscreen",{"dur":20.0}),
]
segments=[]; vo=[]; t=0.0
for kind,cfg in SEQ:
    if kind.startswith("s"):
        sid=kind; a=load_mp3(A+sid+".mp3"); words=json.load(open(A+sid+".words.json"))
        # insert holds
        cuts=[]
        for (wt,occ,sec) in cfg["holds"]:
            n=-1
            for i,w in enumerate(words):
                if w["text"]==wt:
                    n+=1
                    if n==occ: cuts.append((w["end"],sec,i)); break
            else: raise SystemExit(f"hold word not found {sid} {wt}")
        cuts.sort()
        pieces=[]; prev=0.0; shift=0.0; nw=[dict(w) for w in words]
        for (tt,sec,i) in cuts:
            s=int(prev*SR); e=int((tt+0.05)*SR)
            pieces.append(a[s:e]); pieces.append(np.zeros(int(sec*SR),np.float32)); prev=tt+0.05
            for j in range(i+1,len(nw)): nw[j]["start"]+=sec; nw[j]["end"]+=sec
        pieces.append(a[int(prev*SR):])
        a2=np.concatenate(pieces)
        pre=cfg["pre"]; post=cfg["post"]
        dur=pre+len(a2)/SR+post
        vo.append((t+pre,a2))
        for w in nw: w["start"]=round(w["start"]+pre,3); w["end"]=round(w["end"]+pre,3)
        segments.append({"id":sid,"scene":naskah[sid]["scene"],"start":round(t,3),"dur":round(dur,3),"words":[{"t":w["text"],"s":w["start"],"e":w["end"]} for w in nw]})
    else:
        dur=cfg["dur"]; seg={"id":kind,"scene":kind,"start":round(t,3),"dur":dur}
        seg.update({k:v for k,v in cfg.items() if k!="dur"}); segments.append(seg)
    t+=dur
TOTAL=t
N=int(round(TOTAL*SR))
voice=np.zeros(N+SR,np.float32)
for (st,a) in vo:
    s=int(st*SR); voice[s:s+len(a)]+=a
voice=voice[:N]
# frame-level mouth envelope
hop=SR//FPS; nf=int(np.ceil(N/hop))
rms=np.array([np.sqrt(np.mean(voice[i*hop:(i+1)*hop]**2)+1e-12) for i in range(nf)])
ref=np.percentile(rms[rms>0.003],90) if np.any(rms>0.003) else 1
lv=np.clip(rms/ref,0,1.2)
mouth=[]
for i,v in enumerate(lv):
    if v<0.12: m=0
    elif v<0.4: m=1
    elif v<0.8: m=2 if i%7 else 3
    else: m=2 if (i//3)%3 else 3
    mouth.append(m)
speaking=(lv>0.12).astype(np.float32)

# ---- SFX synth ----
rng=np.random.default_rng(7)
def env(n,a=0.005,r=0.2):
    t=np.arange(n)/SR; e=np.minimum(1,t/max(a,1e-4))*np.exp(-t/max(r,1e-4)); return e
def noise(n): return rng.standard_normal(n).astype(np.float32)
def lp(x,k): # simple one-pole lowpass, k in (0,1)
    y=np.empty_like(x); acc=0.0
    for i in range(len(x)): acc+=k*(x[i]-acc); y[i]=acc
    return y
def fastlp(x,win):
    if win<=1: return x
    c=np.cumsum(np.insert(x,0,0)); y=(c[win:]-c[:-win])/win; return np.concatenate([y,np.zeros(win-1)])
def sweep(f0,f1,dur,shape="sine"):
    n=int(dur*SR); f=np.geomspace(f0,f1,n); ph=2*np.pi*np.cumsum(f)/SR; return np.sin(ph).astype(np.float32)
def sfx(name):
    if name=="whoosh":
        n=int(0.55*SR); x=noise(n); w=np.hanning(n); y=x-fastlp(x,6); y=fastlp(y,3)
        return (y*w*0.35).astype(np.float32)
    if name=="pop":
        return (sweep(900,300,0.09)*env(int(0.09*SR),0.002,0.03)*0.5).astype(np.float32)
    if name=="ding":
        n=int(1.2*SR); t=np.arange(n)/SR; y=sum(np.sin(2*np.pi*f*t)*a for f,a in [(1318,1),(2637,.4),(3951,.15)])
        return (y*np.exp(-t*3.5)*0.25).astype(np.float32)
    if name=="boom":
        n=int(1.4*SR); y=sweep(120,35,1.4)*env(n,0.003,0.45)+fastlp(noise(n),40)*env(n,0.001,0.15)*2
        return (y*0.8).astype(np.float32)
    if name=="stamp":
        n=int(0.35*SR); y=sweep(200,60,0.35)*env(n,0.001,0.08)+fastlp(noise(n),8)*env(n,0.001,0.03)
        return (y*0.7).astype(np.float32)
    if name=="scratch":
        n=int(0.45*SR); t=np.arange(n)/SR; f=600+500*np.sin(2*np.pi*7*t); x=noise(n)*np.sin(2*np.pi*np.cumsum(f)/SR)
        return (fastlp(x,4)*np.hanning(n)*0.5).astype(np.float32)
    if name=="tick":
        n=int(0.05*SR); return (noise(n)*env(n,0.0005,0.006)*0.35).astype(np.float32)
    if name=="riser":
        n=int(2.0*SR); x=noise(n); x=x-fastlp(x,3); y=x*np.linspace(0,1,n)**2*0.25+sweep(200,1200,2.0)*np.linspace(0,1,n)**2*0.15
        return y.astype(np.float32)
    if name=="slurp":
        n=int(0.7*SR); t=np.arange(n)/SR; x=fastlp(noise(n),12)*(0.6+0.4*np.sin(2*np.pi*14*t)); return (x*np.hanning(n)*1.2).astype(np.float32)
    if name=="sparkle":
        out=np.zeros(int(0.9*SR),np.float32)
        for k,f in enumerate([1568,2093,2637,3136]):
            s=int(k*0.08*SR); n=len(out)-s; tt=np.arange(n)/SR; out[s:]+=np.sin(2*np.pi*f*tt)*np.exp(-tt*6)*0.12
        return out
    if name=="click":
        n=int(0.03*SR); return (sweep(3000,1500,0.03)*env(n,0.0005,0.008)*0.4).astype(np.float32)
    if name=="heart":
        out=np.zeros(int(0.8*SR),np.float32)
        for s in (0,0.22):
            n=int(0.2*SR); b=sweep(80,45,0.2)*env(n,0.002,0.06); i=int(s*SR); out[i:i+n]+=b*0.9
        return out
    if name=="thud":
        n=int(0.6*SR); y=sweep(90,30,0.6)*env(n,0.002,0.18)+fastlp(noise(n),20)*env(n,0.001,0.05)*1.5
        return (y*0.9).astype(np.float32)
    if name=="crowd":
        n=int(3.0*SR); x=fastlp(noise(n),6)-fastlp(noise(n),60); w=np.hanning(n)
        return (x*w*0.6).astype(np.float32)
    if name=="honk":
        n=int(0.5*SR); t=np.arange(n)/SR; y=np.sign(np.sin(2*np.pi*415*t))*0.5+np.sign(np.sin(2*np.pi*523*t))*0.5
        return (fastlp(y.astype(np.float32),8)*env(n,0.01,0.3)*0.25).astype(np.float32)
    if name=="bell":  # notification bell
        n=int(1.0*SR); t=np.arange(n)/SR; y=(np.sin(2*np.pi*1760*t)+0.5*np.sin(2*np.pi*2640*t))*np.exp(-t*5)
        return (y*0.22).astype(np.float32)
    raise KeyError(name)

# SFX cues: (scene id, word text, occurrence, sfx, offset seconds relative to word start)
CUES=[
 ("s01","Jam",0,"tick",0),("s01","Jam",1,"whoosh",-0.2),("s01","mobil",0,"honk",0),("s01","ngetok",0,"thud",0),("s01","Selamat",0,"sparkle",0),("s01","jatoh.",0,"thud",0),("s01","Kate",0,"scratch",-0.2),("s01","fiksi",0,"stamp",0),
 ("s02","Pasal",0,"stamp",0),("s02","dua",0,"pop",0),("s02","MPR",0,"pop",0),("s02","enam",0,"ding",0),("s02","viral.",0,"bell",0),("s02","menang.",0,"boom",0),
 ("s03","Nyokap",0,"pop",0),("s03","Adek",0,"pop",0),("s03","mandi",0,"scratch",-0.1),
 ("s04","Paspampres",0,"stamp",0),("s04","disterilin.",0,"thud",0),("s04","Kangkungnye",0,"tick",0),("s04","protes:",0,"scratch",-0.1),
 ("s05","dua",0,"pop",0),("s05","dua",2,"pop",0),("s05","Total",0,"ding",0),("s05","rumah",0,"pop",0),("s05","mobil,",0,"pop",0),("s05","ajudan,",0,"pop",0),("s05","pohon",0,"sparkle",0),
 ("s06","rapat,",0,"pop",0),("s06","sambutan,",0,"pop",0),("s06","kunjungan",0,"pop",0),("s06","Lima",0,"stamp",0),("s06","diem.",0,"tick",0),("s06","Ditolak.",0,"stamp",0),("s06","Ditolak.",1,"stamp",0),("s06","kabur.",0,"whoosh",-0.1),
 ("s07","subscribe",0,"click",0.2),("s07","langganan",0,"bell",0),
 ("s08","Menurut",0,"stamp",0),("s08","membantu",0,"ding",0),("s08","ekonomi,",0,"pop",0),("s08","pendidikan,",0,"pop",0),("s08","daerah",0,"pop",0),("s08","RT.",0,"sparkle",0),("s08","juta",0,"boom",0),
 ("s09","berhenti.",0,"tick",0),("s09","makan",0,"scratch",-0.2),("s09","hening.",0,"thud",0),("s09","ketawa.",0,"crowd",0),("s09","trending",0,"bell",0),
 ("s10","diaspal.",0,"thud",0),("s10","foto.",0,"click",0),("s10","naik.",0,"ding",0),("s10","kaos:",0,"pop",0),("s10","seratus",0,"sparkle",0),
 ("s11","sebelas",0,"tick",0),("s11","story,",0,"bell",0),("s11","dikawal.",0,"stamp",0),("s11","macet.",0,"honk",0),
 ("s12","Sendirian.",0,"heart",0),("s12","dengerin.",0,"heart",0),
 ("s13","sendirian.",0,"stamp",0),("s13","Presiden,",0,"pop",0),("s13","DPR,",0,"pop",0),("s13","menteri,",0,"pop",0),("s13","aturan.",0,"pop",0),("s13","rumit.",0,"thud",0),
 ("s14","Subscribe",0,"bell",0.2),
 ("s15","kebangun.",0,"whoosh",-0.2),("s15","mimpi.",0,"boom",0),("s15","makan",0,"heart",0),("s15","Rumah",0,"sparkle",0),
 ("s16","makan",0,"pop",0),("s16","komen.",0,"pop",0),("s16","pin.",0,"ding",0),
]
segmap={s["id"]:s for s in segments}
import re
def norm(x): return re.sub(r"[^a-z0-9-]","",x.lower())
def wordtime(sid,wt,occ):
    n=-1
    for w in segmap[sid]["words"]:
        if norm(w["t"])==norm(wt):
            n+=1
            if n==occ: return segmap[sid]["start"]+w["s"]
    print(f"WARN cue word not found {sid} {wt} {occ}"); return None
fx=np.zeros(N+3*SR,np.float32)
cache={}
for (sid,wt,occ,name,off) in CUES:
    tt=wordtime(sid,wt,occ)
    if tt is None: continue
    tt+=off
    if name not in cache: cache[name]=sfx(name)
    s=int(max(0,tt)*SR); x=cache[name]; fx[s:s+len(x)]+=x
# chapter card / intro sfx
for s in segments:
    if s["id"]=="card":
        st=int(s["start"]*SR); x=sfx("whoosh"); fx[st:st+len(x)]+=x; x=sfx("boom")*0.6; i=int((s["start"]+0.5)*SR); fx[i:i+len(x)]+=x
    if s["id"]=="intro":
        x=sfx("riser"); fx[0:len(x)]+=x; x=sfx("boom"); i=int(2.0*SR); fx[i:i+len(x)]+=x; x=sfx("sparkle"); fx[i:i+len(x)]+=x
fx=fx[:N]

# ---- BGM synth (original): "sneaky" pizzicato tiptoe ----
BPM=108; beat=60/BPM; e8=beat/2; SW=0.12*beat  # swing on offbeats
def note_f(n): return 440*2**((n-69)/12)
def pizz(f,dur=0.32,bright=1.0):
    n=int(dur*SR); t=np.arange(n)/SR
    y=np.sin(2*np.pi*f*t)+0.5*bright*np.sin(2*np.pi*2*f*t)*np.exp(-t*18)+0.25*bright*np.sin(2*np.pi*3*f*t)*np.exp(-t*28)
    y*=np.exp(-t*(9+f/220)); a=int(0.003*SR); y[:a]*=np.linspace(0,1,a)
    return y.astype(np.float32)
def sbass(f,dur=0.22):
    n=int(dur*SR); t=np.arange(n)/SR
    y=(np.sin(2*np.pi*f*t)+0.45*np.sin(2*np.pi*2*f*t)+0.15*np.sin(2*np.pi*3*f*t))*np.exp(-t*11)
    a=int(0.004*SR); y[:a]*=np.linspace(0,1,a); return y.astype(np.float32)
def clar(f,dur):
    n=int(dur*SR); t=np.arange(n)/SR; vib=1+0.004*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/0.15)
    ph=2*np.pi*f*np.cumsum(vib)/SR
    y=np.sin(ph)+0.35*np.sin(3*ph)+0.15*np.sin(5*ph)+0.06*np.sin(7*ph)
    e=np.minimum(1,t/0.03)*np.minimum(1,(dur-t)/0.05).clip(0,1); return (y*e).astype(np.float32)
SNAP=((noise(int(0.08*SR))-fastlp(noise(int(0.08*SR)),6))*env(int(0.08*SR),0.0005,0.012)*0.9).astype(np.float32)
BRUSH=(fastlp(noise(int(0.12*SR)),2)*env(int(0.12*SR),0.002,0.04)*0.25).astype(np.float32)
# 4-bar phrase in D minor: Dm Dm Bb A7. bass = staccato tiptoe quarters (root/fifth)
BASS=[[38,45,38,45],[38,45,37,36],[34,41,34,41],[33,40,33,37]]
MEL=[[62,None,65,None,64,63,62,None],[None,None,69,None,68,None,67,None],
     [65,None,62,None,58,None,62,63],[64,None,61,None,57,None,None,None]]
MEL2=[[69,None,None,70,69,None,65,None],[62,None,None,64,65,None,66,None],
      [67,None,65,None,62,None,58,None],[57,58,59,60,61,None,None,None]]  # creeping chromatic run up
MOOD={"intro":"bright","s01":"tense","s02":"chill","s03":"happy","s04":"happy","s05":"bright","s06":"happy","s07":"happy",
 "s08":"chill","s09":"tense","s10":"happy","s11":"chill","s12":"dark","s13":"chill","s14":"happy","s15":"dark","s16":"happy","endscreen":"happy"}
def add(buf,i,x,g=1.0):
    if i>=len(buf) or i<0: return
    m=min(len(x),len(buf)-i); buf[i:i+m]+=x[:m]*g
music=np.zeros(N+2*SR,np.float32)
for s in segments:
    mood=MOOD.get(s["id"]) if s["id"]!="card" else None
    if mood is None: continue
    st=s["start"]; en=s["start"]+s["dur"]
    bar=4*beat; k=0; tb=st
    shift={"bright":5,"happy":0,"chill":0,"tense":0,"dark":-5}[mood]  # bright = G minor-ish lift, dark = lower
    while tb<en:
        bi=k%4; ph=(k//4)%2; mel=(MEL if ph==0 else MEL2)[bi]
        for b in range(4):  # tiptoe bass
            if mood=="dark" and b%2: continue
            add(music,int((tb+b*beat)*SR),sbass(note_f(BASS[bi][b]+shift)),0.30)
        for j,nt in enumerate(mel):  # pizzicato melody, swung
            if nt is None: continue
            if mood=="chill" and j%2: continue
            if mood=="dark" and j not in (0,4): continue
            tt=tb+j*e8+(SW if j%2 else 0)
            up=12 if mood in ("bright","happy") else 0
            add(music,int(tt*SR),pizz(note_f(nt+shift+up),0.3,1.2 if up else 1.0),0.16 if up else 0.18)
        if mood in ("happy","bright"):   # finger snaps on 2 & 4 + brush
            for b in (1,3): add(music,int((tb+b*beat)*SR),SNAP,0.35)
            for b in range(4): add(music,int((tb+b*beat+e8+SW)*SR),BRUSH,0.5)
        if mood=="tense" and ph==1:      # sneaky clarinet doubling, staccato
            for j,nt in enumerate(mel):
                if nt is None: continue
                add(music,int((tb+j*e8+(SW if j%2 else 0))*SR),clar(note_f(nt+shift-12),e8*0.7),0.07)
        if mood=="tense":
            for b in range(4): add(music,int((tb+b*beat+e8+SW)*SR),BRUSH,0.35)
        if mood=="dark":
            for b in range(4): add(music,int((tb+b*beat)*SR),sfx("tick"),0.5)
        tb+=bar; k+=1
    a=int(st*SR); b=int(min(en,TOTAL)*SR); f=int(0.4*SR)
    if b-a>2*f:
        music[a:a+f]*=np.linspace(0,1,f); music[b-f:b]*=np.linspace(1,0,f)
# vinyl crackle bed
cr=np.zeros(N,np.float32); idx=rng.integers(0,N,int(TOTAL*25)); cr[idx]=rng.uniform(-0.25,0.25,len(idx)).astype(np.float32)
music=music[:N]+fastlp(cr,2)*0.3
# ducking from speech
sp=np.repeat(speaking,hop)[:N]; sp=np.concatenate([sp,np.zeros(max(0,N-len(sp)))])
duck=fastlp(sp.astype(np.float32),int(0.25*SR)); duck=np.clip(duck*1.5,0,1)
music*= (1-0.72*duck)
mix=voice*1.0+music*0.9+fx*0.8
peak=np.max(np.abs(mix)); mix=mix/peak*0.89
import wave
pcm=(np.clip(mix,-1,1)*32767).astype(np.int16)
with wave.open(OUT+"mix.wav","wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
tl={"fps":FPS,"total":round(TOTAL,3),"frames":int(np.ceil(TOTAL*FPS)),"segments":segments,"mouth":mouth}
json.dump(tl,open(ROOT+"/../animasi-tes/src/ep04/timeline.json","w"))
print("TOTAL",TOTAL, "min", TOTAL/60, "frames", tl["frames"])

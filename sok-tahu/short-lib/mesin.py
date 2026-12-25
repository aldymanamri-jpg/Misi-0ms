"""Mesin Short mixer. usage: python3 mesin.py <short-dir>
naskah.json lines may carry: gap (sec after line), sfx [[word,name,off,gain]],
tick n (n ticks spread over the gap), notes {"seq":[midi..],"step":0.45,"lead":0.2} (played in the gap)
meta.json: {"name":"mesin/xxx","twist":"l05","end":"l09","bgm":"comedy-moment","bgm_gain":1.0}  (bgm = file in sok-tahu/backsound)"""
import os, sys, json
ROOT=os.path.abspath(sys.argv[1]); M=json.load(open(ROOT+"/meta.json")); NAME=M["name"]; TWIST=M["twist"]; END=M["end"]
_N=json.load(open(ROOT+"/naskah.json"))
if M.get("bgm"): BGM_FILE=os.path.dirname(os.path.abspath(__file__))+f"/../backsound/{M['bgm']}.mp3"; BGM_GAIN=M.get("bgm_gain",1.0)
GAP={x["id"]:x.get("gap",0.1) for x in _N}
C=[(x["id"],s[0],s[1],s[2] if len(s)>2 else 0,s[3] if len(s)>3 else 0.8) for x in _N for s in x.get("sfx",[])]
def EXTRA():
    for x in _N:
        L=[l for l in lines if l["id"]==x["id"]][0]; e=L["end"]; g=GAP[x["id"]]
        if x.get("tick"):
            n=x["tick"]
            for i in range(n): put(e+0.2+i*(g-0.4)/n,sfx("tick"),0.9)
            put(e+g-0.15,sfx("ding"),0.8)
        if x.get("notes"):
            nt=x["notes"]; st=nt.get("step",0.45); t0=e+nt.get("lead",0.25)
            for i,m in enumerate(nt["seq"]):
                if m: put(t0+i*st,pizz(note_f(m),st*0.95,1.2),0.9)
        if x.get("pop_in"): put(L["start"]-0.05,sfx("pop"),0.6)
exec(open(os.path.dirname(os.path.abspath(__file__))+"/mixlib.py").read())

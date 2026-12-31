"""Timing per kata: tanda baca dikunci ke jeda nyata di audio (DP), lalu suku kata dibagi di dalam tiap potongan."""
import json, re, subprocess, numpy as np, os, sys
D=os.path.dirname(os.path.abspath(__file__))+"/../"; SR=16000
def load(p):
    raw=subprocess.run(["ffmpeg","-v","error","-i",p,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32)
def syl(w):
    w=re.sub(r"[^a-z]","",w.lower()); return max(1,len(re.findall(r"[aiueo]+",w)))
def activity(a):
    hop=SR//100
    e=np.array([np.sqrt(np.mean(a[i:i+hop]**2)) for i in range(0,len(a)-hop,hop)])
    thr=max(0.01,np.percentile(e,60)*0.18); act=e>thr
    i=0;n=len(act)
    while i<n:
        if not act[i]:
            j=i
            while j<n and not act[j]: j+=1
            if j-i<8 and i>0 and j<n: act[i:j]=True
            i=j
        else: i+=1
    return act
def gaps_of(act, mn=14):
    g=[];i=0;n=len(act)
    while i<n:
        if not act[i]:
            j=i
            while j<n and not act[j]: j+=1
            if j-i>=mn and i>0 and j<n: g.append((i,j))
            i=j
        else: i+=1
    return g
for x in json.load(open(D+"naskah.json")):
    if len(sys.argv)>1 and x["id"] not in sys.argv[1:]: continue
    a=load(D+f"audio/{x['id']}.mp3"); act=activity(a); n=len(act)
    cum=np.concatenate([[0],np.cumsum(act)])
    idx=np.flatnonzero(act); first,last=idx[0],idx[-1]+1
    words=x["text"].split(); S=[syl(w) for w in words]
    # boundaries after word k where punctuation
    B=[k for k,w in enumerate(words[:-1]) if re.search(r"[.,?!:]$",w)]
    pen=[1.2 if re.search(r"[.?!:]$",words[k]) else 0.35 for k in B]
    G=[g for g in gaps_of(act) if g[0]>first and g[1]<last]
    cs=np.concatenate([[0],np.cumsum(S)])
    rate=(cum[last]-cum[first])/cs[-1]  # active frames per syllable
    # anchors: index into B (-1 start, len(B) end) and G (-1 start, len(G) end)
    def bpos(i): return 0 if i==-1 else (len(words) if i==len(B) else B[i]+1)
    def gend(j): return first if j==-1 else G[j][1]
    def gstart(j): return last if j==len(G) else G[j][0]
    def cost(i0,j0,i1,j1):
        d=cum[gstart(j1)]-cum[gend(j0)]; e=(cs[bpos(i1)]-cs[bpos(i0)])*rate
        c=(d-e)**2/(e+30)
        c+=sum(pen[i0+1:i1])*30
        c+=sum((G[j][1]-G[j][0]) for j in range(j0+1,j1))*1.2
        return c
    NB,NG=len(B),len(G)
    INF=1e18; dp={(-1,-1):(0,None)}
    order=[(i,j) for i in range(-1,NB+1) for j in range(-1,NG+1)]
    for (i1,j1) in order:
        if (i1,j1)==(-1,-1): continue
        if (i1==NB)!=(j1==NG): continue
        if i1==-1 or j1==-1: continue
        best=(INF,None)
        for (i0,j0),(v,_) in list(dp.items()):
            if i0<i1 and j0<j1:
                c=v+cost(i0,j0,i1,j1)
                if c<best[0]: best=(c,(i0,j0))
        if best[1] is not None: dp[(i1,j1)]=best
    node=(NB,NG); anchors=[]
    while node is not None:
        anchors.append(node); node=dp[node][1]
    anchors=anchors[::-1]
    out=[None]*len(words)
    for (i0,j0),(i1,j1) in zip(anchors,anchors[1:]):
        f0,f1=gend(j0),gstart(j1); w0,w1=bpos(i0),bpos(i1)
        seg=np.flatnonzero(act[f0:f1])+f0
        if len(seg)==0: seg=np.arange(f0,max(f1,f0+1))
        tot=cs[w1]-cs[w0]
        for k in range(w0,w1):
            s0=(cs[k]-cs[w0])/tot; s1=(cs[k+1]-cs[w0])/tot
            st=seg[min(len(seg)-1,int(s0*len(seg)))]/100
            en=seg[min(len(seg)-1,max(0,int(s1*len(seg))-1))]/100+0.01
            out[k]={"text":words[k],"type":"word","start":round(st,3),"end":round(max(en,st+0.08),3)}
    json.dump(out,open(D+f"audio/{x['id']}.words.json","w"),ensure_ascii=False)
    used=sum(1 for a_ in anchors[1:-1])
    print(x["id"],"tanda",NB,"jeda",NG,"terkunci",used)

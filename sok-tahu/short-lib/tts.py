import json,base64,urllib.request,urllib.error,subprocess,time,os,sys
ROOT=os.path.abspath(sys.argv[1])
d=json.load(open(ROOT+"/naskah.json"))
only=sys.argv[2:]
models=["gemini-3.8-flash-tts","gemini-3.8-flash-lite-tts","gemini-3.1-flash-tts-preview","gemini-2.5-flash-preview-tts"]
dead=set()
for s in d:
    sid=s["id"]; os.makedirs(ROOT+"/audio",exist_ok=True); out=f"{ROOT}/audio/{sid}"
    if only and sid not in only: continue
    if os.path.exists(out+".mp3") and not only: continue
    body={"contents":[{"parts":[{"text":(s["style"]+": "+s["text"]) if s.get("style") else s["text"]}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":s.get("voice","Fenrir")}}}}}
    pcm=None
    for attempt in range(8):
        live=[m for m in models if m not in dead]
        if not live: break
        model=live[0]
        try:
            req=urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",data=json.dumps(body).encode(),headers={"Content-Type":"application/json","x-goog-api-key":"placeholder"})
            r=json.load(urllib.request.urlopen(req,timeout=240))
            pcm=base64.b64decode(r["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]); break
        except urllib.error.HTTPError as e:
            msg=e.read()[:300]; print(sid,model,"HTTP",e.code,msg,flush=True)
            if e.code in (429,404) and (b"PerDay" in msg or b"per_day" in msg.lower() or e.code==404 or b"quota" in msg.lower()): dead.add(model)
            else: time.sleep(20)
        except Exception as e:
            print(sid,"err",e,flush=True); time.sleep(15)
    if pcm is None: print("FAILED",sid,flush=True); continue
    open(out+".pcm","wb").write(pcm)
    subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar","24000","-ac","1","-i",out+".pcm","-b:a","160k",out+".mp3"],check=True)
    os.remove(out+".pcm")
    n=len(s["text"].split()); dur=len(pcm)/48000
    print("ok",sid,model,round(dur,1),"s",round(n/dur,2),"w/s",flush=True)

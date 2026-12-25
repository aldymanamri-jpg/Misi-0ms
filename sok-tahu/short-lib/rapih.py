"""Rapihin suara TTS biar nggak lambat: buang diam di awal/akhir, pendekin jeda di tengah kalimat, percepat dikit.
usage: python3 rapih.py <short-dir> [tempo=1.08]   (asli disimpan di audio/raw/, cuma diproses sekali)"""
import os, sys, glob, shutil, subprocess
D=os.path.abspath(sys.argv[1]); TEMPO=float(sys.argv[2]) if len(sys.argv)>2 else 1.08
os.makedirs(D+"/audio/raw",exist_ok=True)
F=("silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.03,"
   "areverse,silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.06,areverse,"
   "silenceremove=stop_periods=-1:stop_duration=0.22:stop_threshold=-42dB:stop_silence=0.16,"
   f"atempo={TEMPO}")
for p in sorted(glob.glob(D+"/audio/l*.mp3")):
    raw=D+"/audio/raw/"+os.path.basename(p)
    if os.path.exists(raw): continue
    shutil.move(p,raw)
    subprocess.run(["ffmpeg","-v","error","-y","-i",raw,"-af",F,"-b:a","160k",p],check=True)
    d=lambda f: float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f],capture_output=True,text=True).stdout)
    print("rapih",os.path.basename(p),round(d(raw),2),"->",round(d(p),2))

"""Upload video ke YouTube langsung (tanpa Zapier) pakai env YOUTUBE_CLIENT_ID/SECRET/REFRESH_TOKEN.
usage: python3 upload.py <video.mp4> <meta.json>   meta: {"title","description","tags":[...]}  -> print 'ID <videoId>'"""
import json,sys,subprocess,os,tempfile
E=os.environ
t=json.loads(subprocess.run(["curl","-s","-m","30","https://oauth2.googleapis.com/token","-d","client_id="+E["YOUTUBE_CLIENT_ID"],"-d","client_secret="+E["YOUTUBE_CLIENT_SECRET"],"-d","refresh_token="+E["YOUTUBE_REFRESH_TOKEN"],"-d","grant_type=refresh_token"],capture_output=True,text=True).stdout)
if "access_token" not in t: print("TOKEN GAGAL", t.get("error"), t.get("error_description")); sys.exit(2)
tok=t["access_token"]
SOKTAHU="UCMMwSKOQojwMWgaGBhk9R2A"
ch=json.loads(subprocess.run(["curl","-s","-m","30","-H",f"Authorization: Bearer {tok}","https://www.googleapis.com/youtube/v3/channels?part=id&mine=true"],capture_output=True,text=True).stdout)
ids=[c["id"] for c in ch.get("items",[])]
if SOKTAHU not in ids: print("SALAH CHANNEL: kredensial ini bukan channel Sok Tahu", ids, "- JANGAN upload, pakai Zapier"); sys.exit(3)
path=sys.argv[1]; meta=json.load(open(sys.argv[2])); size=os.path.getsize(path)
body={"snippet":{"title":meta["title"],"description":meta["description"],"tags":meta.get("tags",[]),"categoryId":"24","defaultLanguage":"id","defaultAudioLanguage":"id"},
      "status":{"privacyStatus":meta.get("privacy","public"),"selfDeclaredMadeForKids":False}}
bf=tempfile.NamedTemporaryFile("w",suffix=".json",delete=False); bf.write(json.dumps(body)); bf.close()
h=subprocess.run(["curl","-s","-m","60","-D","-","-o","/dev/null","-X","POST",
 "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=true",
 "-H",f"Authorization: Bearer {tok}","-H","Content-Type: application/json; charset=UTF-8",
 "-H",f"X-Upload-Content-Length: {size}","-H","X-Upload-Content-Type: video/mp4","--data-binary","@"+bf.name],capture_output=True,text=True).stdout
loc=[l.split(": ",1)[1].strip() for l in h.splitlines() if l.lower().startswith("location:")]
if not loc: print("INIT GAGAL", h[:300]); sys.exit(1)
r=subprocess.run(["curl","-s","-m","900","-X","PUT",loc[0],"-H",f"Authorization: Bearer {tok}","-H","Content-Type: video/mp4","--data-binary","@"+path],capture_output=True,text=True).stdout
try: d=json.loads(r); print("ID", d["id"], d["status"]["privacyStatus"], d["snippet"]["title"])
except Exception: print("UPLOAD GAGAL", r[:500]); sys.exit(1)

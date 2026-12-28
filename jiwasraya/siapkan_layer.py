# Memecah aset asli (aset/) menjadi lapisan animasi (layer/ + layer/layers.js)
from PIL import Image, ImageDraw, ImageFilter
import numpy as np, json, os
from scipy import ndimage as nd
D=os.path.dirname(os.path.abspath(__file__)); P=46; meta={}
def load(n): return np.array(Image.open(f'{D}/aset/{n}.png').convert('RGBA'))
def disk(r): y,x=np.ogrid[-r:r+1,-r:r+1]; return x*x+y*y<=r*r
def poly(pts): 
    m=Image.new('L',(1080,1920));ImageDraw.Draw(m).polygon(pts,fill=255);return np.array(m)>0
def grow(m,r): return nd.distance_transform_edt(~m)<=r
def shrink(m,r): return nd.distance_transform_edt(m)>r
def paper(m,close,edge):
    q=np.pad(m,60); q=nd.binary_fill_holes(shrink(grow(q,close),close)|q); return grow(q,edge)[60:-60,60:-60]
def save(name,arr,back=None,shadow=True):
    im=Image.fromarray(arr)
    c=Image.new('RGBA',(1080+2*P,1920+2*P))
    if back is not None:
        b=Image.new('RGBA',im.size,(244,241,235,255)); a=Image.fromarray((back*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1)); b.putalpha(a); c.alpha_composite(b,(P,P))
    c.alpha_composite(im,(P,P))
    if shadow:
        a=c.getchannel('A').filter(ImageFilter.GaussianBlur(13)).point(lambda v:int(v*.6))
        s=Image.new('RGBA',c.size); s.paste((0,0,0,255),(9,15),a); s.putalpha(Image.composite(s.getchannel('A'),Image.new('L',c.size),s.getchannel('A').point(lambda v:255 if v else 0))); 
        sh=Image.new('RGBA',c.size,(0,0,0,0)); aa=Image.new('L',c.size); aa.paste(a,(9,15)); sh.putalpha(aa); sh.alpha_composite(c); c=sh
    x0,y0,x1,y1=c.getbbox(); c.crop((x0,y0,x1,y1)).save(f'{D}/layer/{name}.png')
    meta[name]=[x0-P,y0-P,x1-x0,y1-y0]
def only(a,m): b=a.copy(); b[...,3]=np.where(m,b[...,3],0); return b
for n,c,e in[('koin',6,10),('detektif',16,11),('duo',14,10)]:
    a=load(n); save(n,a,paper(a[...,3]>60,c,e))
for n in['map','kertas']: save(n,load(n))
save('gedung',load('gedung'),shadow=False)
# palu -> tangan, blok, percikan
a=load('palu'); l,_=nd.label(a[...,3]>20,np.ones((3,3))); ar=nd.sum(a[...,3]>20,l,range(1,_+1)); o=np.argsort(-ar)+1
near=lambda m:grow(m,2)
h,b=l==o[0],l==o[1]; sp=np.isin(l,o[2:])
save('tangan',only(a,near(h)),paper(h,4,10)); save('blok',only(a,near(b)),paper(b,4,10)); save('percik',only(a,near(sp)),shadow=False)
# what -> panel, tulisan
a=load('what'); big=paper(a[...,3]>200,1,0)
w=poly([(0,1160),(60,1085),(160,1078),(250,1090),(330,1140),(425,1150),(425,1215),(345,1240),(335,1275),(295,1275),(230,1252),(70,1250),(0,1190)])
wm=only(a,w); lum=a[...,:3].mean(2)
l,k=nd.label(w&(lum>150)&(a[...,3]>200)); ar=nd.sum(w,l,range(1,k+1)); letters=np.isin(l,[i+1 for i in range(k) if ar[i]>900])
blk=grow(letters,13)&w; t=np.zeros_like(a); t[blk]=[0,0,0,255]; t[letters]=[255,255,255,255]; save('what',t,grow(blk,7))
pn=a.copy(); pn[...,3]=np.where(w,0,pn[...,3]); xx=np.arange(1080)[None,:].repeat(1920,0); pn[w&(xx>332)]=[0,0,0,255]; pn[w&(xx>313)&(xx<320)]=[0,0,0,255]
rect=np.zeros((1920,1080),bool); rect[277:1644,160:1048]=1; pn[...,3]=np.where(rect,pn[...,3],0); save('panel',pn,rect)
# grafik -> lilin merah & 3 panah
g=load('grafik'); red=(g[...,3]>150)|((g[...,0]>215)&(g[...,1]<100)&(g[...,3]>140)); red&=np.arange(1920)[:,None]>815; save('lilin',only(g,red),shadow=False)
for i,(x,y) in enumerate([(0,108),(329,276),(658,400)]):
    m=poly([(x+105,y),(x+318,y),(x+318,y+476),(x+422,y+476),(x+211,y+768),(x,y+476),(x+105,y+476)])&(g[...,3]>60)
    t=np.zeros_like(g); t[m]=[226,38,34,255]; bar=m&(g[...,0]>60)&(np.arange(1920)[:,None]<y+310)
    for lv,(r,c) in enumerate([((0,95),[120,30,28]),((95,205),[160,34,30]),((205,310),[196,38,34])]):
        q=np.zeros(m.shape,bool); q[y+r[0]:y+r[1]]=1; t[bar&q]=c+[255]
    save(f'panah{i+1}',t)
# papan -> papan bersih, sherlock, papan klip, dokumen sensor
a=load('papan'); blackm=(a[...,:3].max(2)<14)&(a[...,3]>200)
core=grow(shrink(blackm,9),10)&blackm; l,k=nd.label(core); s=l==(1+np.argmax(nd.sum(core,l,range(1,k+1))))
glass=poly([(400,925),(500,925),(500,960),(545,1000),(530,925),(590,925),(592,1010),(560,1085),(560,1160),(500,1170),(400,1180)])&(a[...,3]>60)
sher=(s|glass|(poly([(395,1010),(470,1010),(470,1205),(395,1205)])&(a[...,3]>60)))
doc=poly([(443,1425),(733,1496),(722,1590),(690,1730),(652,1840),(612,1922),(300,1840),(345,1740),(380,1622),(424,1606),(430,1540)])&(a[...,3]>60)&~s
bd=np.zeros(s.shape,bool); bd[385:900,0:592]=1; bd&=(a[...,3]>60)
clip=(a[...,3]>30)&~s&~doc&~bd&~glass&(np.arange(1080)[None,:]>430)
save('sherlock',only(a,sher)); save('dokumen',only(a,doc)); 
cp=poly([(455,935),(660,860),(690,805),(740,830),(935,845),(1079,1180),(1079,1470),(735,1558),(690,1540)])
save('klip',only(a,clip&grow(cp,6)),cp)
bb=a.copy(); hole=grow(s,3)&poly([(0,440),(500,420),(556,836),(0,866)]); rng=np.random.default_rng(1); n=rng.normal(0,9,s.shape)
for c in range(3): bb[...,c]=np.where(hole,np.clip(74+n-c,0,255),bb[...,c]).astype('uint8')
fr=grow(s,3)&poly([(0,866),(556,836),(588,860),(0,895)]); bb[fr]=[48,47,42,255]; bb[hole,3]=255; bd2=poly([(0,418),(522,393),(588,858),(0,895)])
br=only(bb,bd2); br[...,:3]=np.clip(br[...,:3]*1.5,0,255); save('papan',br)
# dinding -> latar vertikal
w=Image.open(f'{D}/aset/dinding.png').convert('RGB').crop((2,650,1058,1348)).rotate(90,expand=True); W,H=w.size; tw=int(H*1180/2060); w=w.crop(((W-tw)//2,0,(W-tw)//2+tw,H)).resize((1180,2060),Image.LANCZOS); w.save(f'{D}/layer/dinding.jpg',quality=92)
json.dump(meta,open(f'{D}/layer/meta.json','w')); open(f'{D}/layer/layers.js','w').write('window.LAYERS='+json.dumps(meta))
print(meta)

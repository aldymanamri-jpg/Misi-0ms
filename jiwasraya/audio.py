# python3 audio.py <narasi.wav 44100 stereo> <keluaran.wav>  -> narasi + musik (10%) + SFX
# argumen ke-3 (opsional): simpan musik saja, volume penuh
import numpy as np, sys, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; DUR=25.4; N=int(SR*DUR); R=np.random.default_rng(7)
BGM=0.10; SFX=0.30      # volume musik (relatif narasi) & SFX
def rd(p):
    w=wave.open(p); return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768
def flt(x,k,f,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
tt=lambda d:np.arange(int(d*SR))/SR
def norm(x): return x/np.abs(x).max()
sfx=np.zeros((N,2))
def put(t,x,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,N-i)]; sfx[i:i+len(x),0]+=x*g*min(1,1-pan); sfx[i:i+len(x),1]+=x*g*min(1,1+pan)
def pop(f=520,d=.11): t=tt(d); return np.sin(2*np.pi*np.cumsum(f*(1+1.3*np.exp(-t*60)))/SR)*np.exp(-t*38)*np.minimum(1,t*900)
def whoosh(d=.42,lo=350,hi=3200):
    t=tt(d); n=R.normal(size=len(t)); a,b=flt(n,'bandpass',[lo,lo*3]),flt(n,'bandpass',[hi*.5,hi*1.6]); k=t/d
    return norm((a*(1-k)+b*k)*np.sin(np.pi*k)**2.2)
def thud(f=62,d=.5): t=tt(d); return norm(np.sin(2*np.pi*np.cumsum(f*(1+2*np.exp(-t*35)))/SR)*np.exp(-t*9)+.35*flt(R.normal(size=len(t)),'low',900)*np.exp(-t*45))
def clink(f): t=tt(.5); return norm(sum(np.sin(2*np.pi*f*m*t)*np.exp(-t*(9+5*i)) for i,m in enumerate([1,1.51,2.33,3.1])))
def wood(): t=tt(.35); return norm(sum(np.sin(2*np.pi*f*t)*np.exp(-t*q) for f,q in[(210,24),(480,34),(910,50),(1700,80)])+.5*R.normal(size=len(t))*np.exp(-t*160))
def tear(d=.6): t=tt(d); n=flt(R.normal(size=len(t)),'bandpass',[900,6500]); g=np.repeat(R.random(len(t)//260+1),260)[:len(t)]**2; return norm(n*g*np.exp(-t*3.2))
def glass(d=1.2):
    t=tt(d); x=flt(R.normal(size=len(t)),'high',2500)*np.exp(-t*16)*.8
    for _ in range(46):
        a=R.random()**1.8*.62*d; i=int(a*SR); u=t[:len(t)-i]; x[i:]+=np.sin(2*np.pi*R.uniform(2200,7800)*u)*np.exp(-u*R.uniform(16,50))*R.uniform(.1,.45)
    return norm(x)
for t,p in[(0,0),(1.36,.4),(3.44,-.2),(7.26,0),(12.02,-.4),(15.04,.4),(19.66,0)]: put(t,whoosh(),.55,p)
put(.2,thud(),.8); put(.75,pop(560),.7,.3); put(.78,clink(2100),.22,.3); put(2.62,pop(400,.16),1,-.3); put(2.64,thud(90,.25),.45)
put(3.62,pop(470,.14),.9)
for i in range(5): put(3.66+i*.075,clink(1900+i*170),.24,(i-2)*.12)
for i in range(16): put(4.0+i*.052,pop(1300+i*45,.03),.16)
put(4.85,clink(2700),.35)
t=tt(1.5);w=flt(R.normal(size=len(t)),'bandpass',[500,4200])*np.sin(np.pi*t/1.5)**1.5; put(5.62,norm(w),.42); put(6.87,thud(55,.7),1)
put(7.62,thud(110,.25),.5); put(7.5,tear(.3),.25)
for i in range(5): put(8.55+i*.13,pop(420+i*95),.6,(i-2)*.12)
put(9.2,whoosh(.45,600,4200),.35,.2)
put(10.34,tear(),.95)
for i,a in enumerate([10.72,10.92,11.12]): put(a,whoosh(.26),.45,(i-1)*.4); put(a+.2,thud(80-8*i,.35),.6,(i-1)*.3)
put(11.47,thud(48,.9),1)
put(12.2,pop(430),.8,-.3); put(12.42,whoosh(.32),.45,.4); put(12.85,tear(.3),.28,-.2)
put(13.72,whoosh(.36,300,1800),.35); put(14.3,wood(),1.5,.2); put(14.3,thud(70,.6),1); put(14.55,thud(120,.3),.8)
put(15.6,pop(480),.75); put(16.22,pop(620),.75)
for a in(16.67,16.8,16.98): put(a,glass(.35),.4,(a-16.8))
put(17.3,glass(),1.05); put(17.3,thud(52,.8),1)
put(18.1,pop(450),.7,-.4); put(18.25,whoosh(.36),.35,-.3); put(18.62,pop(540),.7,.4); put(19.08,pop(640),.7,.2); put(19.82,pop(400,.15),.85)
for i in range(18): put(20.88+i*.075,pop(380+R.random()*420,.07),.34,R.uniform(-.7,.7))
put(22.05,whoosh(.5,200,1500),.5); put(22.3,thud(42,1.3),1)
put(22.7,pop(560),.75); put(23.2,whoosh(.35),.3); put(23.55,wood(),.45)
# musik: drone D minor, denyut jantung, piano jarang
T=np.arange(N)/SR; m=np.zeros((N,2)); f=lambda n:440*2**((n-69)/12)
def pad(ns,a,b,g):
    e=np.clip((T-a)/1.6,0,1)*np.clip((b-T)/1.6,0,1)
    for n in ns:
        for c in(0,1):
            for d in(-.07,.06): 
                q=f(n+d*(1 if c else -1)); m[:,c]+=g*e*sum(np.sin(2*np.pi*q*k*T+R.random()*6)/k**1.6 for k in(1,2,3,4,5))
for a,b,ns in[(-2,6.8,[38,50,53,57]),(5.6,12.6,[34,46,53,58]),(11.4,17.9,[31,43,50,58]),(16.7,28,[38,45,50,53])]: pad(ns,a,b,.1)
m*=(1+.25*np.sin(2*np.pi*.13*T))[:,None]
def add(t,x,g):
    i=int(t*SR); x=x[:N-i]; m[i:i+len(x)]+=(x*g)[:,None]
b=.2
while b<24.6: add(b,thud(50,.4),.5); add(b+.24,thud(46,.35),.32); b+=1.25
for t0,n in[(.6,74),(2.9,69),(5.7,65),(8.0,70),(10.4,69),(12.6,74),(14.9,67),(17.4,62),(19.9,69),(22.1,65),(23.6,62)]:
    u=tt(3); add(t0,sum(np.sin(2*np.pi*f(n)*k*(1+.0004*k*k)*u)*np.exp(-u*(1.3+.8*k))/k for k in range(1,6)),.30)
ir=tt(2.2); ir=np.stack([flt(R.normal(size=len(ir)),'low',3500)*np.exp(-ir*2.6) for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
rev=lambda x:np.stack([fftconvolve(x[:,c],ir[:,c])[:N] for c in(0,1)],1)
m=m+.6*rev(m); s=sfx+.16*rev(sfx)
fade=np.clip((DUR-T)/.7,0,1)[:,None]*np.clip(T/.15,0,1)[:,None]
v=np.zeros((N,2)); q=rd(sys.argv[1])[:N]; v[:len(q)]=q
rms=lambda x:np.sqrt((x**2).mean()); m*=rms(v)/rms(m)*BGM*fade; s*=SFX*np.clip((DUR-T)/.3,0,1)[:,None]
db=lambda x:20*np.log10(rms(x)+1e-9); print('RMS narasi %.1f dB, musik %.1f dB, sfx %.1f dB'%(db(v),db(m),db(s)))
mix=v*.94+m+s; k=.8; a=np.abs(mix); mix=np.where(a>k,np.sign(mix)*(k+(.95-k)*np.tanh((a-k)/(.95-k))),mix)
print('puncak %.2f'%np.abs(mix).max())
def simpan(p,x):
    w=wave.open(p,'wb'); w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
simpan(sys.argv[2],mix)
if len(sys.argv)>3: simpan(sys.argv[3],norm(m)*.89)

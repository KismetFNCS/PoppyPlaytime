# cuts, cleans and layers clips. Reads untrusted wavs with scipy only.
import numpy as np,scipy.io.wavfile as W,scipy.signal as sg,subprocess,os
S=os.environ.get('SOUNDS','.')+'/'   # dl/<id>.wav in, enc/<name>_<n>.ogg out; SR=48000; _c={}
def load(i):
    i=str(i)
    if i in _c: return _c[i]
    sr,x=W.read(S+'dl/'+i+'.wav'); x=x.astype(np.float32)/32768
    if x.ndim>1: x=x.mean(1)
    if sr==44100: x=sg.resample_poly(x,160,147).astype(np.float32)
    _c[i]=x; return x
def env(x,w=480): return np.sqrt(np.convolve(x*x,np.ones(w)/w,'same'))[::240]
def events(x,gap=.12,th=.16):   # starts of separate sounds, loudest first: (peak, start, end) in seconds
    e=env(x); m=e.max(); on=e>m*th; out=[]; i=0; n=len(e); k=.005
    while i<n:
        if on[i]:
            j=i; last=i
            while j<n and (j-last)*k<gap:
                if on[j]: last=j
                j+=1
            out.append((float(e[i:last+1].max()),i*k,last*k)); i=j
        else: i+=1
    return sorted(out,reverse=True)
def seg(i,a,d,pre=.004,rate=1,lo=0,hi=0,rev=False,gain=1,stretch=1):
    x=load(i); s=max(0,int((a-pre)*SR)); y=x[s:s+int((d+pre)*SR*rate)].copy()
    if rate!=1: y=sg.resample(y,int(len(y)/rate))
    if lo: y=sg.sosfilt(sg.butter(2,lo,'hp',fs=SR,output='sos'),y)
    if hi: y=sg.sosfilt(sg.butter(2,hi,'lp',fs=SR,output='sos'),y)
    if rev: y=y[::-1]
    return y.astype(np.float32)*gain
def fade(y,i=.002,o=.06):
    y=y.copy(); n=min(len(y),max(1,int(i*SR))); y[:n]*=np.linspace(0,1,n); n=min(len(y),max(1,int(o*SR))); y[-n:]*=np.linspace(1,0,n)**1.5; return y
def mix(*p):    # (sound, at seconds, gain)
    n=max(int(a*SR)+len(y) for y,a,g in p); o=np.zeros(n,np.float32)
    for y,a,g in p: s=int(a*SR); o[s:s+len(y)]+=y*g
    return o
def norm(y,pk=.89,rms=None):
    y=y-y.mean(); y=y/(np.abs(y).max()+1e-9)*pk
    if rms:
        e=env(y); r=np.sqrt(np.mean(np.sort(e)[-max(4,len(e)//5):]**2)); g=rms/(r+1e-9)
        y=np.tanh(y*g*1.0)/np.tanh(max(1,g*pk))*pk if g>1 else y*g
    return y
def tail(y,d=.25,db=-30):    # ends the sound where it has died away
    e=env(y); m=e.max()*10**(db/20); k=np.where(e>m)[0]; n=min(len(y),int(k[-1]*240+d*SR)) if len(k) else len(y); return y[:n]
def room(y,t=.35,g=.18,hi=5000,seed=1):     # a little of the hall it happens in
    r=np.random.default_rng(seed); n=int(t*2.2*SR); h=r.standard_normal(n)*np.exp(-6.9*np.arange(n)/SR/t); h=sg.sosfilt(sg.butter(1,[180,hi],'bp',fs=SR,output='sos'),h); h[:int(.012*SR)]=0; h/=np.sqrt((h*h).sum()); z=np.concatenate([y,np.zeros(n//2,np.float32)]); return (z+g*sg.fftconvolve(z,h)[:len(z)]).astype(np.float32)
def loop(y,x=.5):        # the end folded under the start, so that it can go round for ever
    n=int(x*SR); a=y[:-n].copy(); k=np.linspace(0,1,n); a[:n]=a[:n]*np.sqrt(k)+y[-n:]*np.sqrt(1-k); return a
def save(y,path,kbps=40):
    y=np.clip(y,-1,1); p=subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','1','-i','-','-c:a','libopus','-b:a','%dk'%kbps,'-vbr','on','-application','audio',path],input=y.astype('<f4').tobytes()); return os.path.getsize(path)

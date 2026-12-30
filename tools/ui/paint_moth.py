import cv2, numpy as np
from PIL import Image, ImageDraw
rng=np.random.RandomState(11)
SS=2; W,H=760,900       # the right-hand pair of wings; the body's middle line is x=0
w,h=W*SS,H*SS
yy,xx=np.mgrid[0:h,0:w].astype(np.float32); xx/=SS; yy/=SS
def noise(sx,sy,seed,o=3):
    r=np.random.RandomState(seed); a=np.zeros((h,w),np.float32); amp=1; t=0
    for i in range(o):
        n=r.rand(max(2,int(h/sy)+2),max(2,int(w/sx)+2)).astype(np.float32); a+=amp*cv2.resize(n,(w,h),interpolation=cv2.INTER_CUBIC); t+=amp; amp*=.5; sx=max(2,sx/2); sy=max(2,sy/2)
    return a/t
def spline(P,n=26):
    P=np.array(P,np.float32); o=[]
    for i in range(len(P)):
        a,b,c,d=P[i-1],P[i],P[(i+1)%len(P)],P[(i+2)%len(P)]
        for k in range(n):
            t=k/n; o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return np.array(o)
def mix(a,b,k): return a*(1-k[...,None])+b*k[...,None]
C=lambda *q: np.array(q,np.float32)
def wing(P,root,a0,a1,pal,bands,seed,veins,spot):
    poly=spline(P); m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[np.round(poly*SS*16).astype(np.int32)],255,cv2.LINE_AA,4); m=m.astype(np.float32)/255
    dx,dy=xx-root[0],yy-root[1]; r=np.hypot(dx,dy); th=np.arctan2(dy,dx)
    # how far out the edge is in each direction
    pa=np.arctan2(poly[:,1]-root[1],poly[:,0]-root[0]); pr=np.hypot(poly[:,0]-root[0],poly[:,1]-root[1]); g=np.linspace(a0,a1,400); e=np.zeros(400)
    for i,q in enumerate(g): 
        s=np.abs(pa-q)<0.035; e[i]=pr[s].max() if s.any() else 0
    e=np.interp(g,g[e>0],e[e>0]); e=cv2.GaussianBlur(e.astype(np.float32)[None],(0,0),4)[0]
    v=np.clip((th-a0)/(a1-a0),0,1); u=r/np.maximum(20,np.interp(th,g,e))
    wob=(noise(60,60,seed)-.5); fine=noise(9,9,seed+1,2)-.5
    col=mix(pal[0][None,None]*np.ones((h,w,1),np.float32),pal[1],np.clip(u*1.05,0,1)**1.3)
    col*=(1+.5*wob+.25*fine)[...,None]
    for (at,wd,amp,fr,c,k) in bands:
        q=at+amp*np.sin(v*fr+seed)+amp*.7*np.sin(v*fr*2.7+1.3*seed)+.035*wob*2
        d=(u-q)/wd; b=np.exp(-d*d*1.6)*k; b=b*np.clip(.75+fine*1.6,0,1); col=mix(col,c,np.clip(b,0,1))
    # scalloped edge band
    sc=.945-.02*np.abs(np.sin(v*np.pi*veins)); b=np.clip((u-sc)/.02,0,1)*(1-np.clip((u-(sc+.034))/.012,0,1)*.6); col=mix(col,pal[2],np.clip(b*.85,0,1))
    # veins, and the light catching the ridge beside each
    for i in range(1,veins):
        vv=i/veins+.008*np.sin(u*7+i); d=(v-vv)*(a1-a0)*r; k=np.exp(-(d/1.5)**2)*np.clip(1.1-u*.35,0,1)*.5*np.clip((u-.08)*6,0,1); col=mix(col,pal[2]*.8,k); k2=np.exp(-((d-2.6)/1.8)**2)*.22*np.clip((u-.08)*6,0,1); col=mix(col,C(236,206,160),k2)
    # scales: fine streaks that run out from the root
    st=np.random.RandomState(seed+5).rand(64,900).astype(np.float32); st=cv2.GaussianBlur(st,(0,0),sigmaX=.8,sigmaY=1.6); st=(st-st.mean())/st.std()
    s=cv2.remap(st,(v*899).astype(np.float32),((u*63*3)%63).astype(np.float32),cv2.INTER_LINEAR); col*=(1+.11*s)[...,None]
    # rounded a little: lit from above, darker toward the body and under the front wing
    col*=(.62+.5*np.clip(u,0,1))[...,None]
    d=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5)/SS; col*=(.72+.28*np.clip(d/16,0,1))[...,None]
    # the hairy fringe
    im=Image.new('RGBA',(w,h),(0,0,0,0)); dr=ImageDraw.Draw(im)
    for i in range(0,len(poly)):
        for j in range(3):
            p=poly[i]+(poly[(i+1)%len(poly)]-poly[i])*rng.rand(); o=p-np.array(root); L=np.hypot(*o)
            if L<130: continue
            n=o/L; q=p+n*(5+rng.rand()*9)+rng.randn(2)*1.5; p0=p-n*4; c=pal[1]*(.45+.5*rng.rand()); dr.line([tuple(p0*SS),tuple(q*SS)],fill=(int(c[0]),int(c[1]),int(c[2]),170),width=2)
    fr=np.asarray(im).astype(np.float32); fa=fr[...,3]/255
    # the eye on the wing: soot, ochre, a wet dark ball and the light in it
    cx,cy,R=spot; q=np.hypot(xx-cx,(yy-cy)*1.02)/R; ring=lambda a,b,s:np.clip((q-a)/s,0,1)*np.clip((b-q)/s,0,1)
    qn=q+fine*.10
    col=mix(col,C(24,12,12),np.clip((1.12-qn)/.10,0,1)); col=mix(col,C(214,140,52)*(1+.25*fine)[...,None],np.clip((.92-qn)/.06,0,1)); col=mix(col,C(122,34,28)*(1+.3*fine)[...,None],np.clip((.72-qn)/.05,0,1)); col=mix(col,C(16,9,12),np.clip((.60-q)/.03,0,1))
    a=np.maximum(m,fa*(1-m)); out=np.where((m>.5)[...,None],col,fr[...,:3]*(1-m[...,None])+col*m[...,None])
    return out,a
RUST,TAN,SOOT,CREAM,WINE,OCHRE=C(92,44,28),C(176,122,76),C(30,17,15),C(226,196,150),C(108,26,30),C(200,132,56)
hind,ha=wing([(30,470),(120,455),(300,520),(430,610),(470,720),(400,800),(290,830),(190,800),(100,700),(40,590)],(10,480),-.25,1.62,(C(118,56,34),C(196,128,76),SOOT),
  [(.30,.05,.02,9,SOOT,.75),(.40,.035,.02,9,CREAM,.6),(.80,.05,.018,15,WINE,.9),(.87,.022,.018,15,CREAM,.75),(.13,.16,.0,3,WINE,.5)],4,9,(232,648,58))
fore,fa=wing([(26,400),(90,330),(230,215),(420,112),(600,60),(700,66),(716,120),(660,220),(600,330),(560,430),(470,500),(330,520),(180,500),(60,485)],(8,440),-.95,.42,(C(84,42,28),C(170,116,74),SOOT),
  [(.24,.045,.02,8,SOOT,.85),(.31,.03,.02,8,CREAM,.7),(.66,.04,.022,17,SOOT,.8),(.72,.035,.022,17,CREAM,.85),(.79,.05,.022,17,WINE,.7),(.10,.13,.0,3,WINE,.6),(.47,.14,.0,3,OCHRE,.35)],9,10,(392,300,62))
# the front wing's shadow on the back one
sh=cv2.GaussianBlur(np.roll(fa,(26,-6),(0,1)),(0,0),16); hind*=(1-.62*sh)[...,None]
A=fa+ha*(1-fa); O=(fore*fa[...,None]+hind*(ha*(1-fa))[...,None])/np.maximum(A,1e-3)[...,None]
wingim=Image.fromarray(np.dstack([np.clip(O,0,255),A*255]).astype(np.uint8)).resize((W,H),Image.LANCZOS)
# ---- the body: fur, drawn hair by hair from the back of it forward
BW,BH=360,760; k=3; im=Image.new('RGBA',(BW*k,BH*k),(0,0,0,0)); d=ImageDraw.Draw(im); cx=BW/2
def tuft(x,y,ang,L,c,wd=2,cv=.25):
    n=5; pts=[]; a=ang
    for i in range(n+1): pts.append((x*k,y*k)); x+=np.cos(a)*L/n; y+=np.sin(a)*L/n; a+=cv/n
    d.line(pts,fill=tuple(int(max(0,min(255,q))) for q in c)+(235,),width=wd,joint='curve')
# antennae: feathers
for s in (-1,1):
    x,y,a=cx+s*13,168,-np.pi/2+s*.42
    for i in range(74):
        nx,ny=x+np.cos(a)*2.4,y+np.sin(a)*2.4; d.line([(x*k,y*k),(nx*k,ny*k)],fill=(70,42,28,255),width=max(3,int(9-i*.08)))
        L=26*np.sin(min(1,(i+4)/74)*np.pi)**.8+2
        for t in (-1,1):
            b=a+t*1.05; d.line([(x*k,y*k),((x+np.cos(b)*L)*k,(y+np.sin(b)*L)*k)],fill=(int(120+40*rng.rand()),int(78+26*rng.rand()),46,220),width=3)
        x,y=nx,ny; a+=s*.0105
# belly, ring by ring, tail first
for y in np.arange(700,330,-3.2):
    t=(700-y)/370; hw=16+40*np.sin(np.clip(t*.86+.1,0,1)*np.pi*.62); ring=(int(t*9.0)%2==0)
    base=np.array((150,92,56) if ring else (62,28,24),np.float32)
    for i in range(30):
        q=rng.uniform(-1,1); sh=.42+.72*np.sqrt(max(0,1-q*q*.95))*(1 if q<.2 else .86); c=base*sh*(.8+.4*rng.rand()); tuft(cx+q*hw,y+rng.randn()*3,np.pi/2+q*.75,18+rng.rand()*12,c,4,-.2*q)
# the thorax: a thick cream and rust ruff with a dark mark like a face down its middle
for y in np.arange(410,196,-2.0):
    t=(410-y)/214; hw=26+54*np.sin(np.clip(t,0,1)*np.pi)**.7
    for i in range(34):
        q=rng.uniform(-1,1); sh=.40+.75*np.sqrt(max(0,1-q*q*.95)); f=abs(q)
        base=np.array((214,176,128),np.float32) if f>.42 else np.array((112,58,36),np.float32)
        if f<.30 and .30<t<.62: base=np.array((36,18,18),np.float32)
        c=base*sh*(.74+.45*rng.rand()); tuft(cx+q*hw,y+rng.randn()*3,np.pi/2+q*1.25+rng.randn()*.16,22+rng.rand()*16,c,4,-.3*q)
# head, and two wet black eyes
for y in np.arange(214,164,-1.6):
    t=(214-y)/50; hw=30*np.sqrt(max(0,1-(t-.35)**2*1.6))
    for i in range(24):
        q=rng.uniform(-1,1); c=np.array((150,96,58),np.float32)*(.45+.7*np.sqrt(max(0,1-q*q*.95)))*(.75+.45*rng.rand()); tuft(cx+q*hw,y,np.pi/2+q*1.4+rng.randn()*.2,13+rng.rand()*8,c,3,0)
for s in (-1,1):
    ex,ey=cx+s*22,188; d.ellipse([(ex-12)*k,(ey-12)*k,(ex+12)*k,(ey+12)*k],fill=(12,8,10,255)); d.ellipse([(ex-6-s)*k,(ey-8)*k,(ex-1-s)*k,(ey-3)*k],fill=(232,214,186,235)); d.arc([(ex-11)*k,(ey-11)*k,(ex+11)*k,(ey+11)*k],20,150,fill=(120,52,34,190),width=5)
bodyim=im.resize((BW,BH),Image.LANCZOS)
wingim.save('wing.png'); bodyim.save('body.png')
# together, on black
c=Image.new('RGBA',(W*2,H+40),(14,10,12,255)); r=wingim; l=wingim.transpose(Image.FLIP_LEFT_RIGHT); c.alpha_composite(r,(W,20)); c.alpha_composite(l,(0,20)); c.alpha_composite(bodyim,(W-BW//2,20+165)); c.convert('RGB').resize((1216,752),Image.LANCZOS).save('mothchk.png')

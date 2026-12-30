import cv2, numpy as np
from PIL import Image, ImageDraw
rng=np.random.RandomState(5); K=2; W,H=1180,380
m=np.zeros((H*K,W*K),np.uint8)
def poly(P,v=255): cv2.fillPoly(m,[np.round(np.array(P,np.float32)*K*16).astype(np.int32)],v,cv2.LINE_AA,4)
T,B=40,340; s=74
# M O T H, cut from old felt: heavy, a little uneven, each leaning its own way
x=30;  poly([(x+6,T+4),(x+88,T),(x+150,T+150),(x+214,T+2),(x+296,T+8),(x+304,B-4),(x+226,B),(x+220,T+148),(x+172,B-70),(x+128,B-72),(x+80,T+150),(x+76,B+2),(x-2,B-2)])
cx,cy=490,190; cv2.ellipse(m,(int(cx*K),int(cy*K)),(int(140*K),int(156*K)),4,0,360,255,-1,cv2.LINE_AA); cv2.ellipse(m,(int((cx+3)*K),int((cy+2)*K)),(int(66*K),int(82*K)),-6,0,360,0,-1,cv2.LINE_AA)
x=640; poly([(x,T+6),(x+232,T-4),(x+236,T+72),(x+158,T+76),(x+162,B+2),(x+80,B),(x+78,T+80),(x+2,T+82)])
x=896; poly([(x,T),(x+80,T+4),(x+84,T+108),(x+166,T+104),(x+164,T-2),(x+246,T+2),(x+250,B),(x+168,B-2),(x+168,T+182),(x+86,T+186),(x+82,B+4),(x-2,B)])
yy,xx=np.mgrid[0:H*K,0:W*K].astype(np.float32)
def noise(sz,seed):
    r=np.random.RandomState(seed); return cv2.resize(r.rand(int(H*K/sz)+3,int(W*K/sz)+3).astype(np.float32),(W*K,H*K),interpolation=cv2.INTER_CUBIC)-.5
# edges worn uneven
dxm=noise(26,1)*9+noise(9,2)*5; dym=noise(26,3)*9+noise(9,4)*5
f=cv2.remap(m.astype(np.float32)/255,(xx+dxm).astype(np.float32),(yy+dym).astype(np.float32),cv2.INTER_LINEAR)
# the holes: where moths have been at it - a few big ones off the edges, clusters of small ones
hole=np.zeros_like(f)
def bite(x,y,r):
    q=np.hypot(xx-x*K,(yy-y*K)*(.8+.4*rng.rand()))/(r*K)*(1+.32*noise(r*K*.7,rng.randint(9999))+.2*noise(max(5,r*K*.25),rng.randint(9999)))
    global hole; hole=np.maximum(hole,np.clip((1.04-q)/.06,0,1))
for x,y,r in ((46,300,24),(66,262,11),(92,316,8),(300,70,20),(322,104,9),(150,150,9),(168,176,6),(330,250,14),(372,120,20),(390,152,9),(608,250,24),(586,286,10),(560,316,7),(618,214,7),(500,56,10),(520,48,6),(664,56,17),(690,78,8),(852,96,15),(730,300,17),(752,276,8),(760,190,9),(792,322,7),(930,190,11),(948,214,7),(916,318,20),(944,300,8),(1128,70,20),(1104,92,9),(1090,250,12),(1118,290,20),(1136,262,8),(1020,176,8)): bite(x,y,r)
a=np.clip(f*(1-hole),0,1)
# felt: fibres every way, darker toward each cut edge, singed at the holes
fib=np.zeros((H*K,W*K),np.float32); im=Image.new('L',(W*K,H*K),128); d=ImageDraw.Draw(im)
for i in range(52000):
    x,y=rng.rand()*W*K,rng.rand()*H*K; t=rng.rand()*6.28; L=5+rng.rand()*13; v=int(128+rng.randn()*46); d.line([(x,y),(x+np.cos(t)*L*.6,y+np.sin(t)*L*.6),(x+np.cos(t+.5)*L,y+np.sin(t+.5)*L)],fill=max(0,min(255,v)),width=1)
fib=cv2.GaussianBlur(np.asarray(im).astype(np.float32),(0,0),.7)/128-1
s8=(a>.5).astype(np.uint8); dist=cv2.distanceTransform(s8,cv2.DIST_L2,5)/K
nh=cv2.GaussianBlur(hole*(f>.5),(0,0),7*K)*2.2
base=np.array([226,212,188],np.float32); col=base*(1+.30*fib+.12*noise(90,7)*2+.1*noise(24,8)*2)[...,None]
e=np.clip(dist/9,0,1); col*=(.55+.45*e)[...,None]; col=col*(1-np.clip(nh,0,.75)[...,None])+np.array([74,38,24],np.float32)*(1+.3*fib)[...,None]*np.clip(nh,0,.75)[...,None]
col*=(1.06-.26*(yy/(H*K)))[...,None]
# threads left hanging over the holes and off the edges
im=Image.fromarray(np.dstack([np.clip(col,0,255),a*255]).astype(np.uint8)); d=ImageDraw.Draw(im)
ed=np.argwhere((a>.4)&(a<.6)); 
for i in range(420):
    y,x=ed[rng.randint(len(ed))]; t=rng.rand()*6.28; L=6+rng.rand()**3*44; p=[]; X,Y=float(x),float(y)
    for j in range(7): p.append((X,Y)); X+=np.cos(t)*L/6; Y+=np.sin(t)*L/6+.5*j*(L/60); t+=rng.randn()*.35
    c=.55+.45*rng.rand(); d.line(p,fill=(int(222*c),int(204*c),int(176*c),210),width=2,joint='curve')
im=im.resize((W,H),Image.LANCZOS); bb=im.getchannel('A').getbbox(); im=im.crop(bb); print(im.size); im.save('word.png')
b=Image.new('RGBA',(im.width+60,im.height+60),(14,10,12,255)); b.alpha_composite(im,(30,30)); b.convert('RGB').save('wordchk.png')
im.resize((900,round(900*im.height/im.width)),Image.LANCZOS).save('word.webp',quality=80,alpha_quality=88,method=6)
Image.open('wing.png').resize((608,720),Image.LANCZOS).save('wing.webp',quality=80,alpha_quality=88,method=6); Image.open('body.png').resize((288,608),Image.LANCZOS).save('body.webp',quality=80,alpha_quality=88,method=6)

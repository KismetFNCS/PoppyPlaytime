# The white figure running on the black loading screen: the author's own picture of him (runner_src.png, white on black,
# four dots to one of their screen), cut at the joints and made to run. Frame 0 is the picture itself.
#   python runner_cut.py <runner_src.png> <out.webp>        prints the numbers for #entering .r in shell.html
import sys,cv2,numpy as np
from PIL import Image
A=cv2.imread(sys.argv[1],0).astype(np.float32)/255; h,w=A.shape; PAD=120; W=w+2*PAD; HH=h+2*PAD
A=cv2.copyMakeBorder(A,PAD,PAD,PAD,PAD,cv2.BORDER_CONSTANT,value=0); O=np.array([PAD,PAD],float)
def part(*polys):
    m=np.zeros((HH,W),np.uint8)
    for p in polys:
        if len(p)==3 and not hasattr(p[0],'__len__'): cv2.circle(m,(int(p[0]+PAD),int(p[1]+PAD)),int(p[2]),255,-1,cv2.LINE_AA)
        else: cv2.fillPoly(m,[np.array(p,np.int32)+PAD],255,cv2.LINE_AA)
    return A*(m.astype(np.float32)/255)
def rot(a,c,to=None):   # turn by a about c, then carry c to `to`
    to=c if to is None else to; k,s=np.cos(a),np.sin(a); c=np.array(c)+O; t=np.array(to)+O
    return np.array([[k,-s,t[0]-k*c[0]+s*c[1]],[s,k,t[1]-s*c[0]-k*c[1]]])
def warp(p,M): return cv2.warpAffine(p,M,(W,HH),flags=cv2.INTER_CUBIC)
ang=lambda a,b: np.arctan2(b[1]-a[1],b[0]-a[0])
core=part([(230,200),(600,200),(600,0),(1000,0),(1000,160),(790,250),(800,330),(822,405),(824,470),(800,530),(750,575),(690,598),(590,612),(560,590),(450,610),(400,582),(425,500),(400,488),(255,480)])
arm=part([(770,255),(1000,100),(1104,100),(1104,440),(960,400),(850,395),(812,380),(770,330)])
neck=(765,330)
# a leg: hip, ankle, toe; the thigh-and-calf piece and the blade (they share a disc at the ankle)
L={
 'rear':dict(h=(395,545),a=(196,712),t=(28,910),up=part([(430,495),(385,500),(290,545),(290,690),(210,670),(195,700),(205,735),(205,790),(260,790),(385,765),(385,600),(430,600)],(196,712,38)),lo=part([(0,992),(0,760),(150,660),(200,665),(215,700),(212,735),(190,790),(120,860)],(196,712,38))),
 'mid': dict(h=(655,575),a=(712,735),t=(826,935),up=part([(600,520),(690,520),(700,600),(735,660),(765,720),(735,765),(665,770),(636,660),(605,600)],(712,735,36)),lo=part([(740,690),(800,780),(850,940),(800,940),(735,800),(680,765)],(712,735,40))),
 'front':dict(h=(850,455),a=(948,742),t=(907,930),up=part([(780,480),(805,450),(835,400),(955,400),(955,690),(950,765),(892,785),(800,772),(782,735),(800,690),(795,600),(770,560)],(946,738,28)),lo=part([(915,750),(983,752),(985,800),(915,945),(895,945),(905,830)],(946,738,30))),
}
farA=part([(412,500),(455,500),(490,610),(470,690),(475,800),(455,800),(405,690)]); farB=part([(470,690),(505,655),(520,610),(535,500),(590,500),(592,600),(600,690),(540,700),(490,805),(478,805)])
farF=part([(955,640),(985,650),(1060,815),(1040,820),(985,745),(965,700)],(972,682,26))
def ik(H,T,l1,l2,side):
    d=np.array(T,float)-np.array(H,float); r=min(np.hypot(*d),(l1+l2)*0.998); u=d/np.hypot(*d); x=(r*r+l1*l1-l2*l2)/(2*r); y=np.sqrt(max(0,l1*l1-x*x)); return np.array(H)+u*x+np.array([-u[1],u[0]])*y*side, np.array(H)+u*r
def leg(k,T,dy):
    g=L[k]; H=np.array(g['h'],float)+[0,dy]; a0=np.array(g['a'],float); t0=np.array(g['t'],float); h0=np.array(g['h'],float)
    l1=np.hypot(*(a0-h0)); l2=np.hypot(*(t0-a0)); u,v=t0-h0,a0-h0; cr=u[0]*v[1]-u[1]*v[0]; K,E=ik(H,T,l1,l2,1 if cr>0 else -1)
    return np.maximum(warp(g['up'],rot(ang(H,K)-ang(h0,a0),h0,H)),warp(g['lo'],rot(ang(K,E)-ang(a0,t0),a0,K)))
def stride(t0,x0,x1,lift,p):   # from the picture's own toe out to the far end of its step and back: lifted one way, on the floor the other
    e=(1-np.cos(p*2*np.pi))/2; s=np.sin(p*2*np.pi); return e,s
N=12; F=[]
def frame(i):
    p=i/N; c=2*np.pi; e=(1-np.cos(p*c))/2; s=np.sin(p*c); dy=9*(1-np.cos(2*p*c))/2*-1+5*np.sin(2*p*c)
    up=lambda v: max(0,v)
    out=warp(core,rot(0.012*np.sin(2*p*c),(540,450),(540,450+dy)))
    n=np.maximum
    out=n(out,warp(arm,rot(0.10*np.sin(p*c)-0.05*(1-np.cos(2*p*c))/2,(800,290),(800,290+dy))))
    R,M_,Fr=L['rear']['t'],L['mid']['t'],L['front']['t']
    out=n(out,leg('rear',(R[0]+235*e,min(930,R[1]+20*e)-95*up(s)),dy))          # swings forward off the floor, drives back along it
    out=n(out,leg('mid',(M_[0]-300*e,M_[1]-5-85*up(-s)),dy))                       # planted ahead, drives back, then swings through
    out=n(out,leg('front',(Fr[0]+95*e,Fr[1]-110*up(s)),dy))      # reaches, and pulls
    out=n(out,warp(farA,rot(-0.52*e,(440,585),(440+60*e,588+dy-26*up(s)+14*up(-s)))))
    out=n(out,warp(farB,rot(-0.42*e,(560,590),(560+45*e,594+dy-26*up(-s)+14*up(s)))))
    # the far front leg: a thigh behind the near one, and the blade
    K=np.array([970,675],float)+[-105*e,dy+10*up(s)+14*e]; out=n(out,warp(farF,rot(0.62*e,(970,675),K)))
    if i: b=np.zeros((HH,W),np.uint8); [cv2.line(b,(int(a_[0]+PAD),int(a_[1]+dy+PAD)),(int(q[0]+PAD),int(q[1]+PAD)),255,t_,cv2.LINE_AA) for a_,q,t_ in (((850,545),K,52),((740,520),(845,548+dy),84))]; out=n(out,b.astype(np.float32)/255)
    return np.clip(out,0,1)
F=[n if i else np.maximum(n,A) for i,n in enumerate(frame(i) for i in range(N))]
U=np.max(F,0)>.2; ys=np.where(U.any(1))[0]; xs=np.where(U.any(0))[0]; y0,y1,x0,x1=ys[0]-6,ys[-1]+7,xs[0]-6,xs[-1]+7
H=340; WW=round((x1-x0)*H/(y1-y0)); S=np.zeros((H,WW*N),np.uint8)
for i,a in enumerate(F): S[:,i*WW:(i+1)*WW]=(cv2.resize(a[y0:y1,x0:x1],(WW,H),interpolation=cv2.INTER_AREA)*255).astype(np.uint8)
im=np.full((H,S.shape[1],4),255,np.uint8); im[...,3]=S; Image.fromarray(im).save(sys.argv[2],lossless=False,quality=60,alpha_quality=90,method=6)
# where it sits: the picture was the piece of a 1366 x 768 screen that starts at 1090, 520
px=lambda v:(v-PAD)/4; print('runW',WW,'runH',H,'frames',N,'right %.2f bottom %.2f height %.2f (e = 7.68 dots)'%((1366-1090-px(x1))/7.68,(768-520-px(y1))/7.68,(y1-y0)/4/7.68),'bytes',__import__('os').path.getsize(sys.argv[2]))

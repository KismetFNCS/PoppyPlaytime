# The white figure running on the black loading screen: twelve pictures of our own Prototype, filmed in the engine from
# the side with everything glowing white (runner_poses.js), cut out and laid side by side.
#   python runner_strip.py <folder with f00.jpg .. f11.jpg> <out.webp>
import sys,glob,cv2,numpy as np
from PIL import Image
F=sorted(glob.glob(sys.argv[1]+'/f*.jpg')); A=[]
for f in F:
    g=cv2.cvtColor(cv2.resize(cv2.imread(f),None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC),cv2.COLOR_BGR2GRAY)
    a=np.clip((g.astype(np.float32)-185)/35,0,1)
    b=(a>.5).astype(np.uint8)
    # the cable that drags behind him: thin, low and behind - whatever a 13-dot brush cannot paint, left of his tail
    o=cv2.dilate(cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((13,13),np.uint8)),np.ones((9,9),np.uint8))
    X=np.arange(a.shape[1])[None]; Y=np.arange(a.shape[0])[:,None]
    a=np.where((X<600)&(Y>1000)&(o==0),0,a)
    n,lab,st,_=cv2.connectedComponentsWithStats((a>.3).astype(np.uint8)); big=1+np.argmax(st[1:,4]); keep=np.isin(lab,[i for i in range(1,n) if st[i,4]>60 or i==big])
    A.append(a*cv2.dilate(keep.astype(np.uint8),np.ones((3,3),np.uint8)))
U=np.max(A,0)>.3; ys=np.where(U.any(1))[0]; xs=np.where(U.any(0))[0]; y0,y1,x0,x1=ys[0]-6,ys[-1]+7,xs[0]-6,xs[-1]+7
H=320; W=round((x1-x0)*H/(y1-y0)); out=np.zeros((H,W*len(A)),np.uint8)
for i,a in enumerate(A): out[:,i*W:(i+1)*W]=(cv2.resize(a[y0:y1,x0:x1],(W,H),interpolation=cv2.INTER_AREA)*255).astype(np.uint8)
im=np.full((H,out.shape[1],4),255,np.uint8); im[...,3]=out
Image.fromarray(im).save(sys.argv[2],lossless=False,quality=60,alpha_quality=88,method=6); print(W,H,len(A),__import__('os').path.getsize(sys.argv[2]))

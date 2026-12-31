import numpy as np, cv2, os, sys
from PIL import Image
I='/tmp/claude-0/-home-user-PoppyPlaytime/94efe5c3-c6da-59cd-9794-f8841c897cd4/images/'
OUT=sys.argv[1]
# ---- the six cards: crop inside the drawn border, take the two lines of text off, enlarge
im=cv2.cvtColor(np.array(Image.open(I+'362.webp').convert('RGB')),cv2.COLOR_RGB2BGR)
XS=[(21,245),(257,455),(468,665),(677,876),(888,1099),(1111,1322)]; Y0,Y1=184,574
g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(int)
mask=np.zeros(g.shape,np.uint8)
for i,(a,b) in enumerate(XS):
    for y0,y1 in ((480,500),(522,543)):
        reg=g[y0:y1,a+3:b-2]; bg=cv2.medianBlur(np.clip(g,0,255).astype(np.uint8),31)[y0:y1,a+3:b-2].astype(int)
        m=((reg>bg+38)&(reg>105)).astype(np.uint8)*255
        mask[y0:y1,a+3:b-2]=m
mask=cv2.dilate(mask,np.ones((3,3),np.uint8),iterations=2)
cl=cv2.inpaint(im,mask,4,cv2.INPAINT_TELEA)
# a little of the picture's own grain back where the letters were
rng=np.random.default_rng(3); n=rng.normal(0,3.0,g.shape)[...,None]
cl=np.where(mask[...,None]>0,np.clip(cl+n,0,255),cl).astype(np.uint8)
for i,(a,b) in enumerate(XS):
    c=cl[Y0+2:Y1-1,a+2:b-1]; h,w=c.shape[:2]; k=1.8
    c=cv2.resize(c,(round(w*k),round(h*k)),interpolation=cv2.INTER_LANCZOS4)
    bl=cv2.GaussianBlur(c,(0,0),1.6); c=cv2.addWeighted(c,1.45,bl,-0.45,0)
    Image.fromarray(cv2.cvtColor(c,cv2.COLOR_BGR2RGB)).save(f'{OUT}/card{i+1}.webp',quality=80,method=6)
    print(i+1,w,h,os.path.getsize(f'{OUT}/card{i+1}.webp'))
# ---- the chapter 6 page: every word off the picture
im=cv2.cvtColor(np.array(Image.open(I+'363.webp').convert('RGB')),cv2.COLOR_RGB2BGR)
b,gc,r=[im[...,k].astype(int) for k in range(3)]; g=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(int)
med=cv2.medianBlur(g.astype(np.uint8),41).astype(int)
mask=np.zeros(g.shape,np.uint8)
def white(x0,y0,x1,y1,d=30,lo=95):
    s=(slice(y0,y1),slice(x0,x1)); mask[s]|=(((g[s]>med[s]+d)&(g[s]>lo)).astype(np.uint8)*255)
white(112,60,230,82); white(114,174,520,238)
for y in (423,470,517,565,612,660): white(148,y-13,272,y+13)
s=(slice(92,154),slice(112,572)); pu=((r[s]-gc[s]>28)&(b[s]-gc[s]>28)&(gc[s]<45)).astype(np.uint8)*255; mask[s]|=pu; mask[147:154,114:570]=255
mask=cv2.dilate(mask,np.ones((3,3),np.uint8),iterations=2)
cl=cv2.inpaint(im,mask,5,cv2.INPAINT_TELEA); n=rng.normal(0,1.0,g.shape)[...,None]
cl=np.where(mask[...,None]>0,np.clip(cl+n,0,255),cl).astype(np.uint8)
H=1067; c=cv2.resize(cl,(1920,H),interpolation=cv2.INTER_LANCZOS4); bl=cv2.GaussianBlur(c,(0,0),1.4); c=cv2.addWeighted(c,1.4,bl,-0.4,0)
Image.fromarray(cv2.cvtColor(c,cv2.COLOR_BGR2RGB)).save(f'{OUT}/chapter6.webp',quality=78,method=6); print(os.path.getsize(f'{OUT}/chapter6.webp'))
# ---- the chapter select's screen: the dead-tape black with the words and cards off it, and its band of dropouts apart
im=np.array(Image.open(I+'362.webp').convert('L')).astype(np.uint8)
s=im.copy(); s[180:580,:]=0; s[45:102,455:895]=np.roll(im,-440,1)[45:102,455:895]
band=im[655:759].copy(); band[44:66,628:712]=im[655+44:655+66,840:924]
s[648:,:]=(s[560+20:560+20+759-648,:]) if False else 0
Image.fromarray(s).save(f'{OUT}/sel.webp',quality=60,method=6)
# (the band tiles: its right end fades into its left)
w=band.shape[1]; k=np.linspace(0,1,64)[None]; b=band.astype(float); b[:,-64:]=b[:,-64:]*(1-k)+b[:,:64]*k*0
Image.fromarray(b.clip(0,255).astype(np.uint8)).save(f'{OUT}/band.webp',quality=70,method=6)
print('sel',os.path.getsize(f'{OUT}/sel.webp'),'band',os.path.getsize(f'{OUT}/band.webp'))

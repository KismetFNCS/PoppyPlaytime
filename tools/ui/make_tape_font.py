# TAPE: our own on-screen-display lettering, in the manner of an old video recorder. Every glyph is a few strokes of a
# 2x2 dot brush on a 10 x 14 dot field, so the slants step like a real character generator's.
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
W,H=10,14
G={ # polylines on brush positions x 0..8, y 0..12 (y down); ';' starts a new stroke
'A':'0,12 0,4 4,0 8,4 8,12;0,7 8,7','B':'0,0 6,0 8,2 8,4 6,6 0,6;6,6 8,8 8,10 6,12 0,12 0,0','C':'8,2 6,0 2,0 0,2 0,10 2,12 6,12 8,10','D':'0,0 6,0 8,2 8,10 6,12 0,12 0,0',
'E':'8,0 0,0 0,12 8,12;0,6 6,6','F':'8,0 0,0 0,12;0,6 6,6','G':'8,2 6,0 2,0 0,2 0,10 2,12 6,12 8,10 8,6 5,6','H':'0,0 0,12;8,0 8,12;0,6 8,6','I':'2,0 6,0;4,0 4,12;2,12 6,12','J':'8,0 8,10 6,12 2,12 0,10 0,9',
'K':'0,0 0,12;8,0 2,6 8,12','L':'0,0 0,12 8,12','M':'0,12 0,0 4,4 8,0 8,12','N':'0,12 0,0;0,2 8,10;8,0 8,12','O':'2,0 6,0 8,2 8,10 6,12 2,12 0,10 0,2 2,0','P':'0,12 0,0 6,0 8,2 8,4 6,6 0,6',
'Q':'2,0 6,0 8,2 8,10 6,12 2,12 0,10 0,2 2,0;4,8 8,12','R':'0,12 0,0 6,0 8,2 8,4 6,6 0,6;4,6 8,10 8,12','S':'8,2 6,0 2,0 0,2 0,4 2,6 6,6 8,8 8,10 6,12 2,12 0,10','T':'0,0 8,0;4,0 4,12','U':'0,0 0,10 2,12 6,12 8,10 8,0',
'V':'0,0 0,8 4,12 8,8 8,0','W':'0,0 0,12 4,8 8,12 8,0','X':'0,0 0,2 8,10 8,12;8,0 8,2 0,10 0,12','Y':'0,0 0,3 4,7 8,3 8,0;4,7 4,12','Z':'0,0 8,0 8,2 0,10 0,12 8,12',
'0':'2,0 6,0 8,2 8,10 6,12 2,12 0,10 0,2 2,0;2,8 6,4','1':'1,3 4,0 4,12;1,12 7,12','2':'0,2 2,0 6,0 8,2 8,4 0,12 8,12','3':'0,2 2,0 6,0 8,2 8,4 6,6 3,6;6,6 8,8 8,10 6,12 2,12 0,10','4':'6,12 6,0 0,6 0,8 8,8',
'5':'8,0 0,0 0,5 6,5 8,7 8,10 6,12 2,12 0,10','6':'7,0 4,0 0,4 0,10 2,12 6,12 8,10 8,8 6,6 0,6','7':'0,0 8,0 8,3 3,8 3,12','8':'2,0 6,0 8,2 8,4 6,6 2,6 0,4 0,2 2,0;2,6 0,8 0,10 2,12 6,12 8,10 8,8 6,6','9':'1,12 4,12 8,8 8,2 6,0 2,0 0,2 0,4 2,6 8,6',
'.':'4,12 4,12',',':'4,11 4,12 3,13',':':'4,3 4,3;4,9 4,9','-':'1,6 7,6','%':'8,0 8,2 0,10 0,12;1,1 1,1;7,11 7,11',"'":'4,0 4,2','!':'4,0 4,8;4,12 4,12','?':'0,2 2,0 6,0 8,2 8,4 4,8;4,12 4,12','/':'8,0 8,2 0,10 0,12',
'(':'6,0 3,3 3,9 6,12',')':'2,0 5,3 5,9 2,12','[':'6,0 3,0 3,12 6,12',']':'2,0 5,0 5,12 2,12','+':'4,2 4,10;0,6 8,6','>':'1,1 6,6 1,11','<':'7,1 2,6 7,11','&':'8,12 1,5 1,2 3,0 5,2 5,4 0,9 0,10 2,12 4,12 8,8','"':'2,0 2,2;6,0 6,2','=':'1,4 7,4;1,8 7,8','_':'0,12 8,12','*':'4,2 4,8;1,3 7,7;7,3 1,7','#':'2,1 2,11;6,1 6,11;0,4 8,4;0,8 8,8',
'\u00b7':'4,6 4,6','\u2019':'4,0 4,2','\u2018':'4,0 4,2','\u2014':'0,6 8,6','\u25b6':'1,1 1,11;2,2 2,10;3,3 3,9;4,4 4,8;5,5 5,7;6,6 6,6'}
def dots(s):
    on=set()
    for st in s.split(';'):
        pts=[tuple(map(int,p.split(','))) for p in st.split()]
        for (x0,y0),(x1,y1) in zip(pts,pts[1:] or pts):
            n=max(abs(x1-x0),abs(y1-y0),1)
            for i in range(n+1):
                x=round(x0+(x1-x0)*i/n); y=round(y0+(y1-y0)*i/n)
                for dx in (0,1):
                    for dy in (0,1): on.add((x+dx,y+dy))
    return on
def loops(on):   # outline of the dots, corner to corner, solid on the right (TrueType: clockwise)
    e={}
    for x,y in on:
        if (x,y-1) not in on: e.setdefault((x,y),[]).append((x+1,y))
        if (x+1,y) not in on: e.setdefault((x+1,y),[]).append((x+1,y+1))
        if (x,y+1) not in on: e.setdefault((x+1,y+1),[]).append((x,y+1))
        if (x-1,y) not in on: e.setdefault((x,y+1),[]).append((x,y))
    out=[]
    while e:
        s=next(iter(e)); p=[s]; d=None; c=s
        while True:
            o=e[c]
            if len(o)>1 and d: o.sort(key=lambda q:-( (q[0]-c[0])*-d[1]+(q[1]-c[1])*d[0] ))   # at a touching corner, turn right
            n=o.pop(0)
            if not o: del e[c]
            d=(n[0]-c[0],n[1]-c[1]); c=n
            if c==s: break
            p.append(c)
        q=[p[i] for i in range(len(p)) if not ((p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])==(p[(i+1)%len(p)][0]-p[i][0],p[(i+1)%len(p)][1]-p[i][1]))]
        out.append(q)
    return out
U=70; ADV=int(11.5*U)
def glyph(on,dx=0):
    pen=TTGlyphPen(None)
    for q in loops(on):
        P=[(int((x+dx)*U),int((14-y)*U)) for x,y in q]
        pen.moveTo(P[0]); [pen.lineTo(p) for p in P[1:]]; pen.closePath()
    return pen.glyph()
names=['.notdef','space']; cmap={32:'space'}; gl={'.notdef':glyph(dots('0,0 8,0 8,12 0,12 0,0'),.75),'space':TTGlyphPen(None).glyph()}
for ch,s in G.items():
    n='u%04X'%ord(ch); names.append(n); cmap[ord(ch)]=n; gl[n]=glyph(dots(s),.75)
    if ch.isalpha() and ch.isupper(): cmap[ord(ch.lower())]=n
fb=FontBuilder(1000,isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(gl)
fb.setupHorizontalMetrics({n:(ADV,getattr(fb.font["glyf"][n],"xMin",0) or 0) for n in names}); fb.setupHorizontalHeader(ascent=1050,descent=-150)
fb.setupNameTable({'familyName':'Posie Tape','styleName':'Regular'}); fb.setupOS2(sTypoAscender=1050,sTypoDescender=-150,usWinAscent=1050,usWinDescent=150,sCapHeight=980); fb.setupPost()
fb.font.flavor='woff2'; fb.save('assets/ui/tape.woff2')

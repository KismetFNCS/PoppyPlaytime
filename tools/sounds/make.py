# cuts every sound of the game out of the recordings in $SOUNDS/dl and writes the list for pack.py to $SOUNDS/foley.json
import sys,json
from cutlib import *
OUT={}; USED={}
def E(i,k,d,**a):        # the k-th loudest sound in clip i, d seconds of it
    USED[str(i)]=1; e=[q for q in events(load(i),a.pop('gap',.12),a.pop('th',.16))]; return tail(seg(i,e[min(k,len(e)-1)][1],d,**a))
def C(i,a,d,**k): USED[str(i)]=1; return seg(i,a,d,**k)
def add(n,y,k=36,pk=.89,rms=None,i=.002,o=.06):
    y=fade(norm(y,pk,rms),i,o); OUT.setdefault(n,[]).append((y,k))
def lowhit(f=62,d=.22,g=1):    # the weight under a hit (a struck drum head)
    t=np.arange(int(d*SR))/SR; return (np.sin(2*np.pi*(f*t+f*.35*(1-np.exp(-t*26))/26*1.0))*np.exp(-t*18)).astype(np.float32)*g
N=norm
# ---- you walking: a heavy boot on tile, steel, wood, and in the wet
for i,k in [(138060,0),(138060,1),(138060,3),(138060,4),(138058,0),(138058,3)]: add('stepHard',mix((N(E(i,k,.3)),0,1),(lowhit(58,.14),0,.3)),32)
for k in range(5): add('stepMetal',mix((N(C(219303,[11.08,3.89,9.88,6.02,13.91][k],.36)),0,.8),(N(E(422687,0,.3,lo=300)),.01,.35),(lowhit(66,.12),0,.25)),32)
for k in range(5): add('stepWood',mix((N(E(119132,k,.34)),0,1),(lowhit(70,.12),0,.25)),32)
for i in (166961,166969,166953): add('stepWet',E(i,0,.55,rate=.9),32)
add('land',mix((N(E(187136,0,.5)),0,1),(N(E(138060,0,.3)),.02,.6),(lowhit(48,.25),0,.6)),32); add('land',mix((N(E(346692,0,.5)),0,1),(N(E(138058,0,.3)),.02,.6),(lowhit(50,.25),0,.6)),32)
for k in range(4): add('rustle',E(208689,[1,2,3,5][k],.45,gap=.2),28,.8)
# ---- his feet, and the big toys'
for k,(a,r) in enumerate([(209772,.62),(378558,.8),(209772,.7),(378558,.68)]): add('hugeStep',room(mix((N(E(a,0,.9,rate=r)),0,1),(N(E(340496,k,.4,rate=.55)),.02,.5),(lowhit(38,.5),0,.9),(N(E(390368,k,.5,rate=.8)),.16,.16)),.5,.14),36)
for k in range(3): add('softStep',mix((N(E(338211,k,.4,rate=.6,hi=1600)),0,1),(lowhit(50,.25),0,.6)),28)
# ---- metal
for k in range(4): add('clamp',mix((N(E(340523,k,.5)),0,1),(N(E(406197,0,.35,rate=1.5)),0,.45),(N(E(340636,0,.2)),.0,.4)),36)
for k in range(3): add('metalHit',mix((N(E(340495,k,.6)),0,.8),(N(E(340498,k,.7,rate=.8)),0,.7)),36)
for k in range(3): add('metalHit',mix((N(E(340496,k,.6,rate=.85)),0,1),(lowhit(70,.2),0,.4)),36)
for k in range(3): add('metalTap',E(340490,[0,2,4][k],.45,rate=1.15),28,.8)
add('metalTap',E(164561,0,.5),28,.8)
add('creak',C(323554,2.35,1.5),32,o=.3); add('creak',C(323550,.46,1.7),32,o=.3); add('creak',C(273466,1.15,1.6),32,o=.3); add('creak',C(335752,.15,1.5,rate=.8),32,o=.3)
add('groan',room(C(172407,.4,2.2,rate=.55),.8,.2),32,o=.5); add('groan',room(C(323554,2.35,1.6,rate=.42),.8,.2),32,o=.5)
for a in (.3,): add('grind',C(340606,.34,1.1,rate=.8),32,o=.2)
add('grind',C(340522,.05,1.1,rate=.7),32,o=.2); add('grind',C(340522,2.1,1.2,rate=.62),32,o=.2)
add('crush',room(mix((N(E(177959,0,1.4,rate=.75)),0,1),(N(C(340522,.05,1.0,rate=.5)),.05,.35),(lowhit(44,.5),0,.9)),.6,.15),36,o=.3); add('crush',room(mix((N(E(214232,0,1.1,rate=.6)),0,1),(N(E(386218,0,.6,rate=.6)),.1,.6),(N(C(323554,2.35,.8,rate=.5)),.05,.4)),.6,.15),36,o=.3)
add('crash',room(mix((N(E(177959,0,2.2)),0,1),(N(E(406197,0,1.0,rate=.7)),0,.8),(lowhit(42,.5),0,.9)),.6,.12),36,o=.4); add('crash',mix((N(C(367622,.03,2.6)),0,1),(N(E(340496,1,.6,rate=.6)),.1,.5)),36,o=.5); add('crash',mix((N(E(149899,0,1.6)),0,.9),(N(E(386218,0,.7,rate=.7)),.08,.8),(lowhit(50,.4),0,.8)),36,o=.4)
add('collapse',C(366086,.1,4.2,rate=.9),36,o=1.2); add('collapse',mix((N(C(132929,0,4.0)),0,1),(N(C(177959,.24,2.0,rate=.6)),.5,.4)),36,o=1.2)
for k,i in enumerate((346692,187136,146977)): add('thump',mix((N(E(i,0,.5,rate=.8)),0,1),(lowhit(46,.35),0,.8)),32)
# ---- switches, doors, lockers
for k in range(3): add('click',E(366897,k,.16,th=.3),28,.8)
add('click',E(330075,0,.14),28,.8)
for i in (113218,431448,232763): add('button',E(i,0,.2),28,.7)
for k in range(2): add('relay',mix((N(E(242866,0,.2)),0,.8),(N(E(249931,k,.2)),.05,.6),(N(E(340636,0,.2,rate=1.3)),.02,.3)),32)
for k in range(3): add('lever',mix((N(E(340636,0,.3,rate=.8)),0,.7),(N(E(395042,k,.4)),.08,.6),(N(E(214232,k%2,.7,rate=.9)),.26,1)),36)
for k in range(3): add('ratchet',C(147018,[4.49,2.27,3.92][k],.5),32)
add('doorSlam',room(N(C(369924,.05,1.2)),.7,.2),36,o=.3); add('doorSlam',room(mix((N(E(214232,0,1.1)),0,1),(lowhit(52,.4),0,.7)),.7,.2),36,o=.3); add('doorSlam',room(mix((N(C(406197,.3,1.4)),0,1),(lowhit(50,.4),0,.6)),.5,.12),36,o=.3)
add('doorSlide',mix((N(C(341186,.6,2.6)),0,1),(N(E(214232,1,.5)),0,.5)),32,o=.6); add('doorSlide',mix((N(C(341187,.35,2.6)),0,1),(N(E(235615,0,.5)),0,.5)),32,o=.6)
add('doorWood',mix((N(C(216881,.45,.5)),0,.6),(N(C(104102,.05,.85,rate=.8)),.2,1)),32,o=.2); add('doorWood',mix((N(C(216881,.45,.5)),0,.6),(N(C(323550,.9,1.2)),.2,.9)),32,o=.3)
add('doorLocked',mix((N(C(370732,.34,.6)),0,1),(N(E(164649,0,.4)),.05,.6)),32); add('doorLocked',mix((N(E(164649,0,.45)),0,.8),(N(C(370732,.06,.75)),.12,1)),32)
add('lockerOpen',mix((N(E(340636,0,.25)),0,.6),(N(C(104367,.5,.9)),.1,.8)),32,o=.2); add('lockerOpen',mix((N(E(322862,1,.4)),0,.8),(N(C(323550,2.0,.9,rate=1.3)),.1,.7)),32,o=.2)
add('lockerClose',C(235615,.63,1.1),36,o=.3); add('lockerClose',mix((N(E(322862,0,.6)),0,1),(N(C(235615,.63,.9)),.02,.6)),36,o=.3)
for a in (5.2,10.5,16.5): add('crate',C(188204,a,1.0,rate=.9),32,o=.2)
# ---- steam, motors, blasts
add('steam',C(327534,2.3,1.5),32,i=.01,o=.7); add('steam',C(327534,8,1.3,rate=1.1),32,i=.01,o=.7); add('steam',C(398077,.8,1.4),32,i=.01,o=.6)
add('steamLoop',loop(C(327534,5,3.0),.5),32,.6)
for k in range(3): add('piston',mix((N(E([386239,386242,386245][k],0,.5,rate=.7)),0,1),(N(C(327534,2.4+k,.5)),.08,.4),(lowhit(60,.25),0,.6)),36,o=.2)
for k,(i,a,d,r) in enumerate([(353526,.4,.9,1),(353526,3,.8,1.25),(379125,.3,.8,1),(353526,5,.9,.8)]): add('servo',C(i,a,d,rate=r),32,.7,i=.05,o=.12)
add('blast',mix((N(C(366088,0,2.8)),0,1),(lowhit(36,.7),0,.9)),36,o=.9); add('blast',mix((N(C(258195,0,2.4)),0,1),(N(C(367622,.6,1.6)),.3,.35)),36,o=.7); add('blast',C(268557,0,2.4),36,o=.9)
add('farBoom',C(147583,.1,2.6),28,o=.8)
add('whoosh',E(127197,0,.35),28,.8); add('whoosh',E(367182,0,.4,rate=.9),28,.8); add('whoosh',E(127196,0,.35),28,.8); add('whoosh',E(389590,0,.3),28,.8)
# the hand going out: air, the cable running off the drum, and home again
for k in range(3): add('handFire',mix((N(E([386239,386245,386239][k],0,.3,rate=1.3)),0,.8),(N(E([127197,127196,389590][k],0,.3)),.01,.7),(N(C(433861,11.34,.5,rate=1.5)),.05,.25),(lowhit(90,.1),0,.5)),36)
for k in range(2): add('retract',mix((N(C(433861,[.43,11.34][k],.45,rate=1.35)),0,.8),(N(C(353526,1+k,.5,rate=1.5)),0,.35)),32)
add('dock',mix((N(E(340636,0,.3)),0,.7),(N(E(340523,1,.35)),.02,.8),(lowhit(80,.12),0,.4)),32); add('dock',mix((N(E(340523,4,.35)),0,.9),(N(E(386218,0,.25,rate=1.4)),.01,.4),(lowhit(76,.12),0,.4)),32)
# ---- glass, sparks, fire
for i,k in ((380273,0),(164332,1),(422633,0)): add('glassCrack',E(i,k,.6),32)
add('glassBreak',C(115916,3.9,1.8),36,o=.5); add('glassBreak',mix((N(E(164542,0,.9)),0,1),(N(E(164328,0,1.0)),.05,.7)),36,o=.4); add('glassBreak',mix((N(E(164541,0,1.0)),0,1),(N(E(164332,0,.9)),.08,.6)),36,o=.4)
add('shock',mix((N(C(396240,.78,.5)),0,1),(N(C(232995,19.0,.3)),0,.5)),36,o=.15); add('shock',mix((N(C(396240,1.6,.6)),0,1),(N(C(232995,1.46,.5)),0,.4)),36,o=.15); add('shock',mix((N(C(396240,3.65,.6)),0,1),(N(C(232995,2.58,.5)),.05,.4)),36,o=.15)
add('elecLoop',loop(N(C(341609,1,3.4)),.6),32,.5)
add('static',C(232995,19.9,.7,lo=300),28,.7,o=.15); add('static',C(232995,21.1,1.0,lo=300),28,.7,o=.2); add('static',C(232995,2.58,.6,lo=300),28,.7,o=.15)
add('fireLoop',loop(C(363092,9.4,5.0),.8),32,.8); add('fireBurst',C(244926,.18,1.6),32,o=.6)
# ---- wet, bone
for k in range(4): add('squelch',E(365844,k,.5,gap=.2),32)
add('squelch',E(148972,0,.45),32); add('pour',C(346058,.86,1.4,rate=.75),32,o=.4)
for k in range(2): add('flesh',mix((N(C(160828,[1.38,7.0][k],.7)),0,.9),(N(C(172624,[3.85,4.54][k],.5,rate=.9)),0,.5),(N(E(365844,k,.5)),.05,.7)),36)
add('stab',mix((N(E(234237,0,.4)),.03,.6),(N(E(127197,0,.25)),0,.5),(N(E(365844,0,.5,rate=.9)),.05,1),(lowhit(70,.18),.04,.9)),36); add('stab',mix((N(E(166535,0,.9)),0,1),(N(E(365844,1,.4)),.05,.6),(lowhit(66,.18),.03,.8)),36)
add('rip',C(172624,3.85,.6),32); add('rip',C(172624,5.0,.5),32)
add('bone',E(174941,0,.3),32); add('bone',E(234235,0,.35),32); add('bone',mix((N(E(269117,0,.2)),0,1),(N(E(264480,0,.3)),.06,.7)),32); add('bone',mix((N(E(160828,0,.25)),0,1),(N(E(264480,1,.3)),.07,.7)),32)
# ---- people
for k in (0,1,2): add('hurt',E(128227,k,.55),32)
add('hurt',E(256603,0,.6),32); add('hurt',E(427972,0,.4),32)
add('gasp',E(344407,0,.5),28,.8); add('gasp',E(344415,0,.6),28,.8); add('gasp',E(180005,0,.7),28,.8)
add('cough',C(146873,.1,1.2),32); add('cough',C(272029,.05,.8),32); add('cough',C(383781,2.0,1.0),32)
add('maskBreath',C(256519,.05,2.1),28,.7,o=.2); add('maskBreath',C(256519,3.3,2.2),28,.7,o=.2)
# a heart: two soft blows through the chest
hb=lambda r:mix((N(E(146977,0,.3,rate=.5*r,hi=150)),0,1),(lowhit(46,.2),0,.7),(N(E(146977,0,.3,rate=.58*r,hi=170)),.26,.7),(lowhit(54,.16),.26,.45))
add('heart',hb(1),24,.85); add('heart',hb(1.06),24,.85)
# ---- him, and the other monsters
add('scream',room(mix((N(C(320345,3.0,1.9,rate=.95)),0,1),(N(C(222589,0,1.65,rate=.72)),.02,.75),(N(C(10362,.1,1.4,rate=.8)),0,.35),(lowhit(40,.8),0,.6)),.5,.14),40,.95,o=.5)
add('scream',room(mix((N(C(276577,.2,2.1)),0,.9),(N(C(169628,.1,1.9,rate=.66)),0,.8),(N(C(278138,.2,1.5,rate=.7)),0,.3),(lowhit(40,.8),0,.6)),.5,.14),40,.95,o=.5)
add('screech',mix((N(C(10362,.03,1.2)),0,1),(N(C(202072,.23,1.1,rate=1.3)),0,.5)),36,o=.25); add('screech',mix((N(C(10360,.02,1.1)),0,1),(N(C(261336,.35,.9,rate=1.4)),0,.5)),36,o=.25); add('screech',mix((N(C(278138,.3,1.0)),0,.8),(N(C(157890,4.0,.8,rate=1.35)),0,.7)),36,o=.25)
add('monsterHurt',mix((N(C(157890,2.3,.95,rate=.8)),0,1),(N(C(202072,.23,1.2)),0,.6)),36,o=.25); add('monsterHurt',mix((N(C(261336,.33,1.0,rate=.85)),0,1),(N(C(320345,1.66,.5)),0,.5)),36,o=.25); add('monsterHurt',mix((N(C(157890,.24,1.0,rate=.75)),0,1),(N(C(10360,1.75,.5)),.05,.3)),36,o=.25)
add('growl',C(261149,.05,1.8,rate=.9),32,i=.05,o=.4); add('growl',C(20208,1.6,2.0,rate=.8),32,i=.05,o=.5); add('growl',C(270383,.9,1.2,rate=.9),32,i=.03,o=.3)
add('snarl',C(270383,3.5,.9),36,o=.25); add('snarl',mix((N(C(372534,0,.6,rate=.55)),0,1),(N(C(20208,2.6,1.0)),0,.5)),36,o=.3)
add('whisper',C(143902,3.4,2.2),28,.6,i=.1,o=.5); add('whisper',C(316797,9.2,2.2),28,.6,i=.1,o=.5); add('whisper',C(193811,2.1,2.0),28,.6,i=.1,o=.5)
add('breathRattle',C(202095,.15,2.0,rate=.7),28,.7,i=.1,o=.5); add('breathRattle',C(240362,.02,1.0,rate=.6),28,.7,i=.1,o=.4)
# ---- alarms, bells, horns, phones
add('klaxon',room(C(242856,.03,1.8),.9,.18),32,.85,o=.2); add('alarm',room(C(381957,0,3.1),.9,.2),32,.8,o=.2)
add('warSiren',C(262278,1.0,6.0),32,.8,i=.4,o=1.5); add('fireBell',room(C(210513,0,2.9),.6,.12),32,.8,o=.2)
add('deny',mix((N(C(332563,.62,.22)),0,1),(N(C(332563,.9,.34)),.3,1)),28,.6); add('deny',mix((N(C(54047,.1,.2)),0,1),(N(C(54047,.5,.34)),.28,1)),28,.6)
add('callBell',C(221515,.27,1.6),28,.8,o=.6); add('cableBell',mix((N(C(149270,.15,1.6,rate=.8)),0,1),(N(C(149270,.15,1.6,rate=.8)),.34,.9)),28,.8,o=.6)
for i,a,d in ((127551,.95,.55),(127553,.6,.8),(127552,.24,.8),(125141,.05,.6)): add('bells',C(i,a,d),28,.75,o=.2)
add('phone',C(274288,.38,2.1),28,.75,o=.3); add('trainHorn',room(C(141273,.08,2.0,rate=.85),1.2,.3),32,o=.7); add('shipHorn',C(120832,3.0,1.8,rate=.9),28,.85,o=.5)
add('trainRush',C(277368,5.5,5.0),36,i=.5,o=1.4)
# ---- the drill, chains, things on rails
add('drillCough',C(340624,0,.55),36); add('drillCough',mix((N(C(386257,0,.5)),0,1),(N(C(340624,0,.5,rate=.9)),.05,.6)),36)
add('drillRun',loop(mix((N(C(386249,.1,2.8)),0,1),(N(C(340623,.2,1.9)),.0,.4)),.4),36,.8); add('drillBite',mix((N(C(318197,2,1.9)),0,1),(N(C(365844,19.9,.7)),.1,.5),(N(C(386249,.2,1.9,rate=.85)),0,.6)),36,o=.25)
for k in range(3): add('chain',E(390368,k,.8,gap=.3),32,o=.2)
add('haul',mix((N(C(386172,0,.45)),0,.8),(N(C(386172,0,.45,rate=1.06)),.42,.8),(N(C(379125,.3,1.1,rate=.8)),0,.4)),32,o=.2); add('rollLoop',loop(C(340633,4.0,3.6),.6),32,.8)
# ---- rooms: what you hear when nothing happens
add('ambVent',loop(C(241701,3,7.0),1.2),32,.5); add('ambPlant',loop(mix((N(C(31571,2,7.4)),0,1),(N(C(367175,2,7.4,hi=900)),0,.35)),1.2),32,.5); add('ambWind',loop(C(113173,.5,9.5),1.5),32,.5); add('ambHum',loop(C(232935,2,5.5),1.0),28,.4)
for k in range(4): add('drip',room(E([249806,249806,107112,107112][k],[0,1,0,3][k],.35),1.1,.35),28,.7,o=.4)
# ---- things you pick up
add('pickup',mix((N(E(208689,2,.3,gap=.2)),0,.5),(N(E(405531,0,.4)),.08,.8)),28,.75); add('pickup',mix((N(E(208689,3,.3,gap=.2)),0,.5),(N(E(237383,1,.35)),.08,.8)),28,.75); add('pickup',mix((N(E(208689,1,.3,gap=.2)),0,.6),(N(E(340490,7,.3)),.1,.4)),28,.75)
add('zip',C(328091,2.4,.8,rate=1.2),28,.7); add('tapeIn',mix((N(E(232763,0,.45)),0,.8),(N(E(330075,0,.12)),.38,.7),(N(C(118210,.6,1.0)),.45,.3)),28,.75); add('windUp',C(336606,0,1.4),28,.6)
add('nails',C(10362,.03,1.3,lo=500),32,.8,o=.25); add('nails',C(10360,.02,1.3,lo=500),32,.8,o=.25)
add('man',C(243380,.33,1.5),32,o=.3); add('man',C(222589,.0,1.5),32,o=.3); add('woman',C(222545,0,1.6),32,o=.4); add('woman',C(384213,.68,1.5),32,o=.4)
add('reel',C(118210,.6,2.0),28,.6,i=.1,o=.3)
if __name__=='__main__':
    import concurrent.futures as F
    jobs=[(n,i,y,k) for n,v in OUT.items() for i,(y,k) in enumerate(v)]
    with F.ThreadPoolExecutor(4) as p: sz=list(p.map(lambda j: save(j[2],S+'enc/%s_%d.ogg'%(j[0],j[1]),j[3]),jobs))
    lst={}
    for (n,i,y,k) in jobs: lst.setdefault(n,[]).append(S+'enc/%s_%d.ogg'%(n,i))
    json.dump(lst,open(S+'foley.json','w')); json.dump(USED,open(S+'used.json','w'))
    print(len(OUT),'sounds',len(jobs),'clips',sum(sz)//1024,'KB', '%.0f s'%sum(len(j[2])/SR for j in jobs))
    for n,v in OUT.items(): print(n,' '.join('%.2fs/%.2f'%(len(y)/SR,float(np.sqrt(np.mean(np.sort(env(y))[-max(4,len(env(y))//5):]**2)))) for y,k in v),end=' | ')

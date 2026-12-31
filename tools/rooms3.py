from lib3 import *
GOLD=(.86,.66,.33);CHR=(.80,.81,.83);BLK=(.09,.09,.10);BRASS=(.78,.60,.34);WHITE=(.96,.96,.95)
F=[None,(.30,.40,.55),(.42,.50,.42),(.09,.16,.33),(.04,.25,.18)]       # Stoff
F2=[None,(.55,.57,.60),(.78,.68,.55),(.55,.30,.16),(.86,.80,.70)]
MET=[None,CHR,BLK,BRASS,GOLD]
WOOD=[None,(.80,.72,.60),(.62,.44,.28),(.28,.17,.11),(.20,.12,.08)]
def lobby(b,t):
    W=12
    b.shell(W,['','fliese','oak','travertin','marmor'][t],['','putz','putz','panel','marmor'][t],[0,(.93,.95,.98),(.90,.86,.79),(1,1,1),(1,1,1)][t],wains=[0,None,None,None,None][t],down=[0,3,2.4,2.4,3][t],de=[0,20,20,17,14][t],dcol=(1,.95,.88) if t==1 else (1,.86,.66),trim=[0,WHITE,WHITE,(.3,.18,.12),GOLD][t])
    m=MET[t]
    # Rezeption links
    w=[0,2.4,3.0,3.6,4.2][t]; cx=.6+w/2; y=4.6
    b.box(cx,y,0,w,.62,1.02,['','paint','tx_oak','tx_panel','tx_nero'][t],[0,(.88,.90,.93),(1,1,1),(1,1,1),(1,1,1)][t],.02)
    b.box(cx,y-.04,1.02,w+.12,.76,.05,['','paint','paint','tx_nero','tx_marmor'][t],[0,(.35,.45,.60),WHITE,(1,1,1),(1,1,1)][t],.012)
    if t>1: b.box(cx,y-.33,.08,w-.1,.02,.03,'glow',(1,.75,.45),0); b.light(cx,y-.5,.12,10,(1,.7,.4),w*.4)
    if t==4:
        for i in range(9): b.box(.6+w*(i+.5)/9,y-.325,.14,.02,.02,.84,'metal',GOLD,.004)
    for i in range(1 if t<3 else 2):
        x=cx-.5+i*1.3; b.box(x,y+.02,1.07,.46,.03,.30,'gloss',(.06,.06,.07),.008,rot=(8,0,0)); b.cyl(x,y+.05,1.07,.09,.02,'metal',CHR); b.spot('desk',x,y+.75,0)
        b.spot('queue',x,y-1.0,180)
    b.spot('queue',cx+.9,y-1.9,170)
    b.lathe(cx+w/2-.4,y-.1,1.07,[(0,0),(.05,0),(.05,.012),(.035,.045),(.006,.055),(0,.06)],'metal',GOLD,16)
    # Rückwand
    if t==1:
        b.box(cx,D-.2,1.3,1.8,.12,.9,'paint',(.75,.70,.62));
        for i in range(12): b.box(cx-.75+i%6*.3,D-.28,1.45+i//6*.38,.18,.02,.2,'paint',(.9,.9,.85),.004)
    else:
        b.box(cx,D-.16,.9,w,.10,1.9,['','','tx_walnut','tx_tapete_blau','tx_mosaik_gold'][t],(1,1,1),.01); b.box(cx,D-.19,.86,w-.1,.04,.03,'glow',(1,.76,.46),0); b.light(cx,D-.4,1.0,18,(1,.72,.42),w*.4)
        for i in range(5 if t>2 else 3): b.sph(cx+(i-(2 if t>2 else 1))*.42,D-.26,1.95,.075,'metal',m,12)
    if t>2: b.pendant(cx-.9,y-.05,2.15,.2,m,14);b.pendant(cx+.9,y-.05,2.15,.2,m,14)
    # Eingang rechts hinten
    dx=W-1.9; g=[0,(.85,.86,.88),BLK,BRASS,GOLD][t]
    b.plane(dx,0.02,D-.112,2.3,2.7,'sky'); b.sky.append((dx,0,2.3,2.7)); b.lights.append((Vector((dx,D-.3,1.4)),40,(.8,.9,1),2.2,'WIN',2.6))
    for x in(-1.18,0,1.18): b.box(dx+x,D-.14,0,.07,.1,2.75,'metal',g)
    b.box(dx,D-.14,2.7,2.45,.1,.08,'metal',g);b.box(dx,D-.14,2.15,2.36,.05,.05,'metal',g)
    for x in(-.12,.12): b.tube((dx+x,D-.24,.8),(dx+x,D-.24,1.5),.018,'metal',g)
    b.box(dx,D-1.0,0,2.2,1.3,.012,'tx_samt',[0,(.25,.26,.28),(.22,.22,.22),(.35,.07,.08),(.45,.05,.08)][t],.004); b.spot('door',dx,D-.7,0)
    # Sitzgruppe
    sx=W-3.3
    if t>1: b.box(sx,2.1,0,4.2,2.7,.015,['','','tx_teppich_beige','tx_teppich_blau','tx_teppich_smaragd'][t],(1,1,1),.004)
    b.sofa(sx,3.15,0,[0,1.7,2.1,2.5,2.7][t],F[t],'tx_stoff' if t<3 else 'tx_samt',m)
    if t<3: b.chair(sx-1.6,1.9,90,F2[t],m,spot='sit');b.chair(sx+1.6,1.9,-90,F2[t],m,spot='sit')
    else: b.armchair(sx-1.75,1.9,75,F2[t],leg=m);b.armchair(sx+1.75,1.9,-75,F2[t],leg=m)
    b.table(sx,1.9,[0,.4,.45,.5,.6][t],.42,['','paint','tx_oak','tx_nero','tx_marmor'][t],(.9,.9,.9) if t==1 else (1,1,1),m)
    b.lathe(sx,1.9,.42,[(.05,0),(.08,.09),(.04,.17),(.05,.2)],'gloss',[0,WHITE,(.7,.5,.35),(.1,.2,.4),GOLD][t],14)
    for i in range(3): b.leaf((sx,1.9,.58),i*2.1,.28,1,.09,(.12,.33,.13))
    b.plant(W-.55,4.2,[0,.75,1,1.15,1.35][t],(.8,.8,.78) if t<3 else m,1,'paint' if t<3 else 'metal')
    if t>1: b.plant(5.4,6.4,[0,0,.95,1.2,1.4][t],(.25,.25,.26) if t<4 else GOLD,0,'paint' if t<4 else 'metal'); b.floorlamp(W-.6,3.0,m)
    if t==3: b.pendant(sx,2.1,2.2,.42,m,40)
    if t==4:
        b.chandelier(6.2,3.3,2.35,.75,GOLD,130); b.chandelier(sx,2.1,2.5,.45,GOLD,45)
        for x in(5.35,7.4): b.cyl(x,6.55,0,.2,H,'tx_marmor',(1,1,1),24); b.lathe(x,6.55,0,[(.27,0),(.27,.1),(.21,.18)],'metal',GOLD,24);b.lathe(x,6.55,H-.2,[(.21,0),(.28,.12),(.28,.2)],'metal',GOLD,24)
    b.picture(6.4 if t<4 else 6.4,1.35,D-.1,1.2 if t<4 else 1.4,.95,[0,(.3,.3,.3),BLK,BRASS,GOLD][t],t)
    # Lift
    lx=[0,4.3,4.9,0,0][t] or 7.9; 
    if t>2: b.box(lx,D-.12,0,1.3,.08,2.35,'metal',m,.01);b.box(lx-.27,D-.17,.02,.52,.03,2.15,'metal',CHR if t==3 else (.92,.75,.45),.004);b.box(lx+.27,D-.17,.02,.52,.03,2.15,'metal',CHR if t==3 else (.92,.75,.45),.004); b.box(lx,D-.17,2.2,.3,.02,.08,'glow',(1,.6,.25),0)
    # Kofferwagen
    with b.at(5.2,2.6,20):
        b.box(0,0,.16,.95,.5,.04,'tx_samt',[0,(.3,.3,.35),(.3,.3,.3),(.4,.08,.1),(.5,.06,.1)][t]); b.legs(.95,.5,.16,.04,'paint',BLK)
        for x in(-.45,.45): b.tube((x,0,.18),(x,0,1.5),.018,'metal',m)
        b.tube((-.45,0,1.5),(.45,0,1.5),.018,'metal',m); b.box(-.1,0,.2,.5,.3,.42,'paint',(.12,.3,.38),.04);b.box(.2,.02,.62,.42,.28,.2,'paint',(.5,.27,.13),.03);b.box(-.2,.02,.62,.3,.26,.3,'paint',(.65,.15,.15),.03)
    b.spot('stand',5.9,3.4,200);b.spot('stand',7.2,4.6,-30);b.spot('lift',lx if t>2 else 6.0,D-1.0,0)
def bar(b,t):
    W=9; m=MET[t]
    b.shell(W,['','laminat','oak','walnut','nero'][t],['','putz','panel','tapete_blau','tapete_deko'][t],[0,(.82,.78,.72),(.85,.85,.85),(1,1,1),(1,1,1)][t],ceil=[0,(.9,.9,.9),(.35,.32,.30),(.10,.11,.14),(.08,.08,.09)][t],down=[0,3,3,3,3][t],de=[0,18,14,9,8][t],dcol=(1,.80,.55),trim=[0,WHITE,(.2,.13,.09),BRASS,GOLD][t])
    y=4.7;w=5.4;cx=3.2
    b.box(cx,y,0,w,.55,1.05,['','paint','tx_panel','tx_samt','tx_nero'][t],[0,(.45,.30,.20),(1,1,1),(.08,.13,.28),(1,1,1)][t],.02)
    if t==3:
        for i in range(18): b.cyl(cx-w/2+.15+i*.3,y-.28,.05,.12,.95,'tx_samt',(.08,.13,.28),10)
    if t==4:
        for i in range(27): b.box(cx-w/2+.1+i*.2,y-.29,.08,.05,.03,.92,'metal',GOLD,.008)
    b.box(cx,y-.06,1.05,w+.16,.80,.055,['','tx_laminat','tx_walnut','tx_nero','tx_marmor'][t],(1,1,1),.015)
    b.box(cx,y-.4,.93,w,.02,.03,'glow',(1,.65,.32),0); b.light(cx,y-.6,.9,16,(1,.6,.3),w*.4)
    b.tube((cx-w/2,y-.42,.2),(cx+w/2,y-.42,.2),.02,'metal',m)
    for i in range(5): b.stool(cx-2.1+i*1.05,y-.85,F[t] if t!=3 else (.55,.28,.14),m)
    for i in range(3): b.glass(cx-1.6+i*1.4,y-.2,1.105,.17,r_c(b,i))
    # Rückregal
    b.box(cx,D-.35,0,w,.42,.95,['','paint','tx_panel','tx_panel','tx_nero'][t],(.5,.35,.24) if t==1 else (1,1,1));b.box(cx,D-.35,.95,w+.05,.46,.04,['','paint','tx_walnut','tx_nero','tx_marmor'][t],(.85,.85,.85) if t==1 else (1,1,1))
    if t>1: b.box(cx,D-.13,1.05,w,.03,1.95,'mirror',(.75,.77,.8),0)
    n=[0,2,3,4,4][t]
    for k in range(n):
        z=1.3+k*.42; b.box(cx,D-.24,z,w-.1,.22,.03,'glass2' if t>2 else 'paint',(.4,.27,.18) if t<3 else (.9,.95,1),.004); b.box(cx,D-.15,z-.015,w-.2,.02,.012,'glow',(1,.70,.38),0); 
        for i in range(int(w/.115)):
            if b.r.random()<.86: b.bottle(cx-w/2+.12+i*.115,D-.25,z+.03,b.r.choice([(.30,.12,.03),(.05,.18,.08),(.62,.38,.10),(.75,.78,.80),(.35,.03,.05),(.08,.10,.25),(.85,.60,.20)]),b.r.uniform(.25,.33))
        b.light(cx,D-.5,z+.1,7,(1,.68,.38),w*.4)
    for i in range(3 if t<4 else 4): b.pendant(cx-1.9+i*(1.9 if t<4 else 1.27),y-.1,2.1,[0,.14,.17,.18,.16][t],m,13)
    b.spot('barkeep',cx-1.2,y+.7,0);b.spot('barkeep',cx+1.2,y+.7,0)
    b.box(cx+.5,D-.4,.99,.5,.35,.34,'metal',(.75,.75,.77),.03)
    # Lounge rechts
    x=W-1.35
    if t>2: b.box(x-.1,2.5,0,2.3,2.8,.015,'tx_teppich_blau' if t==3 else 'tx_teppich_smaragd',(1,1,1),.004)
    b.table(x,2.4,.32,.55 if t>1 else .72,['','paint','tx_oak','tx_nero','tx_marmor'][t],(.9,.9,.88) if t==1 else (1,1,1),m)
    for yy,r in((3.5,0),(1.4,180)): b.armchair(x,yy,r,F2[t] if t!=4 else (.45,.06,.12),leg=m) if t>1 else b.chair(x,yy-.1,r,F[t],m,spot='sit')
    b.cyl(x,2.4,.55 if t>1 else .72,.03,.05,'glow',(1,.65,.3),10);b.light(x,2.4,.75,4,(1,.6,.3),.03)
    b.picture(W-1.4,1.3,D-.1,1.5,1.1,m,t+9)
    if t>2:
        with b.at(1.4,1.9,30): # Flügel / DJ
            b.box(0,0,.62,1.4,1.0,.28,'gloss',(.03,.03,.035),.12,4); b.box(0,-.6,.62,1.35,.25,.08,'gloss',(.03,.03,.035),.02); b.box(0,-.62,.70,1.15,.14,.015,'paint',WHITE,.002); b.legs(1.3,1.0,.62,.04,'gloss',(.03,.03,.035),.1)
            b.box(0,.12,.92,1.35,.9,.03,'gloss',(.03,.03,.035),.01,rot=(32,0,0)); b.spot('stand',0,-1.0,180)
    else: b.plant(.6,6.3,.9,(.7,.7,.68),0); b.table(1.5,2.0,.3,1.1,'paint',(.85,.85,.83) if t==1 else (.35,.22,.14),m); b.spot('stand',1.0,2.0,90);b.spot('stand',2.0,2.0,-90)
    b.spot('stand',5.2,2.3,20)
def r_c(b,i): return [(.85,.45,.10),(.55,.05,.12),(.80,.70,.25)][i%3]
def rest(b,t):
    W=12;m=MET[t]
    b.shell(W,['','laminat','oak','teppich_blau','teppich_smaragd'][t],['','putz','putz','panel','tapete_deko'][t],[0,(.97,.93,.85),(.80,.86,.80),(1,1,1),(1,1,1)][t],down=[0,3,3,3,3][t],de=[0,19,17,14,12][t],dcol=(1,.86,.66),wains=[0,None,('tx_oak',(1,1,1),1.0),None,('tx_marmor',(1,1,1),1.0)][t],trim=[0,WHITE,WHITE,(.3,.18,.12),GOLD][t])
    for i,x in enumerate((2.2,6,9.8)): b.window(x,.55 if t<3 else .25,2.0,2.2 if t<3 else 2.55,[0,WHITE,(.3,.3,.3),(.22,.14,.1),(.95,.93,.88)][t],None if t==1 else [0,0,(.85,.80,.70),(.08,.13,.28),(.05,.24,.18)][t],'tx_stoff' if t<3 else 'tx_samt')
    ps=[(1.7,1.5),(4.5,1.5),(7.5,1.5),(10.3,1.5),(3.1,4.3),(6,4.4),(8.9,4.3)]
    if t==4: ps=[(1.8,1.7),(6,1.6),(10.2,1.7),(3.7,4.4),(8.3,4.4)]
    for i,(x,y) in enumerate(ps):
        r=[0,.42,.45,.5,.6][t]; b.table(x,y,r,.75,['','paint','tx_walnut','',''][t] or 'paint',(.93,.93,.92) if t==1 else (1,1,1),m,t>2); b.setting(x,y,.752,t)
        for a in(90,-90) if t<4 else (90,-90,0): 
            q=math.radians(a); b.chair(x-math.sin(q)*(r+.28),y+math.cos(q)*(r+.28),a,F[t] if t!=1 else (.75,.35,.2),m,'tx_stoff' if t<3 else 'tx_samt',None if t>2 else (.55,.38,.24))
        if t>1: b.pendant(x,y,[0,0,1.95,2.0,2.1][t],[0,0,.2,.17,.15][t],m,14) if t<4 else 0
        b.spot('serve',x+.1,y-r-.55,180)
    if t==4: b.chandelier(3.7,3,2.45,.55,GOLD,70);b.chandelier(8.3,3,2.45,.55,GOLD,70)
    # Buffet
    if t<3:
        b.box(W-.6,4.9,0,.7,2.4,.9,'paint' if t==1 else 'tx_oak',(.88,.88,.88)); b.box(W-.6,4.9,.9,.76,2.46,.04,'paint',(.3,.3,.32))
        for i in range(4): b.lathe(W-.6,4.1+i*.55,.94,[(.0,.01),(.12,.01),(.17,.05),(.18,.05)],'gloss',WHITE,16); [b.sph(W-.6+b.r.uniform(-.09,.09),4.1+i*.55+b.r.uniform(-.09,.09),1.0,.045,'paint',[(.85,.55,.2),(.75,.12,.1),(.45,.6,.2),(.85,.75,.4)][i],7) for _ in range(9)]
    else:
        b.box(.55,5.2,0,.6,1.6,1.9,'tx_panel',(1,1,1));
        for k in range(5):
            for i in range(9): b.lathe(.86,4.55+i*.16,.25+k*.33,[(0,0),(.035,0),(.037,.05),(.014,.09)],'gloss',(.10,.03,.05),8,rot=(0,90,0))
    b.plant(W-.6 if t>2 else .6,6.2,[0,.8,1,1.2,1.4][t],(.8,.8,.78) if t<3 else m,t%2,'paint' if t<3 else 'metal')
    b.spot('pass',6,3.0,0);b.spot('stand',11.2,3.2,-60)
def kitchen(b,t):
    W=7; ST=(.72,.73,.75)
    b.shell(W,['','fliese','fliese','schiefer','schiefer'][t],'metro',(1,1,1) if t<4 else (.95,.97,1),down=2.4,de=20,dcol=(1,.96,.90))
    # Herdblock
    n=[0,1,2,2,3][t]; w=1.2*n; cx=W/2+.2
    b.box(cx,3.6,0,w+1.2,.95,.88,'metal',ST,.015); b.box(cx,3.6,.88,w+1.26,1.0,.04,'metal',(.8,.81,.82),.01)
    for i in range(n*2):
        x=cx-w/2+.3+i*.6
        for y in(3.4,3.85):
            b.cyl(x,y,.92,.17,.015,'paint',(.06,.06,.06),20); 
            if b.r.random()<.75: 
                c=b.r.choice([(.8,.8,.82),(.72,.40,.22) if t>2 else (.15,.15,.16)]); h=b.r.uniform(.06,.2); b.lathe(x,y,.935,[(0,0),(.13,0),(.14,h),(.135,h),(.125,.02),(0,.02)],'metal',c,20); b.lathe(x,y,.935+h*.7,[(0,0),(.13,0)],'paint',b.r.choice([(.8,.35,.1),(.75,.12,.06),(.85,.8,.55)]),14); b.tube((x+.13,y,.93+h*.8),(x+.36,y-.05,.95+h),.012,'paint',BLK)
        b.box(x,3.12,.2,.5,.02,.45,'gloss',(.05,.05,.06)); b.cyl(x,3.1,.76,.025,.03,'metal',CHR,rot=(90,0,0))
    b.box(cx,3.6,2.35,w+1.0,1.1,.5,'metal',ST,.03); b.box(cx,3.6,2.33,w+.6,.7,.02,'glow',(1,.93,.8),0); b.light(cx,3.6,2.25,35,(1,.92,.8),w*.4,'SPOT')
    b.tube((cx-w/2-.4,3.05,1.95),(cx+w/2+.4,3.05,1.95),.012,'metal',CHR)
    for i in range(int(w*3.2)): x=cx-w/2-.2+i*.3; b.lathe(x,3.05,1.62,[(0,0),(.09,.01),(.1,.05)],'metal',(.75,.42,.24) if t>2 else ST,14,rot=(90,0,0)); b.tube((x,3.05,1.7),(x,3.05,1.94),.008,'metal',ST)
    # Rückzeile
    b.box(W/2,D-.45,0,W-.4,.65,.88,'metal',ST,.012);b.box(W/2,D-.45,.88,W-.36,.7,.04,'metal',(.8,.81,.82))
    for x in(1.2,2.7,4.2,5.7): b.box(x,D-.79,.12,1.2,.015,.7,'metal',(.78,.79,.8),.006); b.box(x,D-.81,.72,.5,.02,.02,'metal',CHR)
    b.box(W-1.0,D-.45,.92,1.1,.6,1.2 if t>2 else .7,'metal',(.65,.66,.68),.02);b.box(W-1.1,D-.76,1.02,.7,.02,.9 if t>2 else .45,'gloss',(.05,.04,.04));b.box(W-1.1,D-.775,1.1,.5,.01,.03,'glow',(1,.5,.2),0)
    for z in(1.65,2.05): 
        b.box(2.4,D-.28,z,3.6,.32,.03,'metal',ST)
        for i in range(12): b.lathe(.8+i*.29,D-.28,z+.03,[(0,0),(.09,0),(.11,.02*b.r.randint(1,9)),(0,.02)],'gloss' if i%3 else 'metal',WHITE if i%3 else (.75,.42,.24),14)
    for i in range(7): b.sph(1.1+i%4*.16,D-.5+.1*(i//4),.97,.06,'paint',b.r.choice([(.8,.12,.08),(.9,.6,.1),(.3,.55,.15)]),9)
    b.box(2.3,D-.5,.92,.6,.36,.03,'tx_oak',(1,1,1)); b.lathe(3.2,D-.45,.92,[(.09,0),(.10,.25),(.095,.25),(.085,.02)],'gloss',(.85,.3,.2),14)
    b.box(.55,2.4,0,.8,1.4,.88,'metal',ST);b.box(.55,2.4,.88,.86,1.46,.04,'tx_marmor' if t>2 else 'metal',(1,1,1) if t>2 else (.8,.8,.8))
    for i in range(3): b.lathe(.55,1.95+i*.45,.925,[(0,0),(.13,.005),(.15,.02)],'gloss',WHITE,20);b.sph(.55,1.95+i*.45,.95,.05,'paint',(.65,.3,.15),9);b.sph(.61,1.98+i*.45,.94,.03,'paint',(.3,.5,.15),7)
    b.spot('cook',cx-.6,4.55,0);b.spot('cook',cx+.9,4.55,0);b.spot('cook',2.3,5.5,180);b.spot('pass',1.5,2.4,-90)
def room(b,t):
    W=6.6;m=MET[t]
    b.shell(W,['','teppich_grau','oak','teppich_blau','teppich_smaragd'][t],['','putz','tapete_streif','tapete_blau','panel'][t],[0,(.92,.94,.97),(1,1,1),(1.6,1.6,1.6) if 0 else (1,1,1),(1,1,1)][t],down=[0,3.3,3.3,3.3,3.3][t],de=[0,15,14,13,11][t],dcol=(1,.86,.68),trim=[0,WHITE,WHITE,BRASS,GOLD][t])
    bw=[0,1.4,1.7,1.9,2.2][t];x=2.35;L=2.05
    hb=['','paint','tx_oak','tx_samt','tx_samt'][t];hc=[0,(.70,.60,.48),(1,1,1),(.45,.24,.13),(.05,.27,.20)][t]; hh=[0,.95,1.15,1.45,1.9][t]
    with b.at(x,D-.12,0):
        b.box(0,-.05,0,bw+[0,.1,.5,.9,1.4][t],.10,hh,hb,hc,.03)
        if t>2:
            n=7 if t==3 else 9
            for i in range(n): b.box((i-(n-1)/2)*(bw+.7)/n,-.12,.45,(bw+.7)/n-.02,.09,hh-.5,hb,hc,.04,3)
        b.box(0,-.1-L/2,.08,bw,L,.24,hb if t>1 else 'paint',hc,.03); b.box(0,-.1-L/2,.32,bw-.04,L-.04,.22,'tx_stoff',WHITE,.07,3)
        b.cushion(0,-.1-L*.62,.44,bw+.14,L*.80,.20,'tx_stoff',WHITE,None,.25,12)
        b.cushion(0,-.1-L*.83,.51,bw+.20,L*.34,.16,'tx_samt' if t>2 else 'tx_stoff',[0,(.30,.42,.60),(.45,.55,.42),(.09,.16,.35),(.72,.55,.28)][t],None,.25,10)
        for i in(-1,1):
            b.cushion(i*bw*.24,-.40,.56,bw*.45,.42,.17,'tx_stoff',WHITE,(28,0,0),.45,8)
            if t>1: b.cushion(i*bw*.22,-.62,.60,bw*.34,.32,.14,'tx_samt',F2[t] if t!=4 else (.05,.27,.20),(38,0,i*6),.45,8)
        for i in(-1,1):
            nx=i*(bw/2+.36); b.box(nx,-.35,.12 if t>2 else 0,.46,.40,.42 if t>2 else .5,['','paint','tx_oak','tx_panel','tx_nero'][t],(.78,.70,.58) if t==1 else (1,1,1),.015); 
            if t>1 or i>0: b.tablelamp(nx,-.33,.54 if t>2 else .5,m if t>1 else WHITE,8)
        b.spot('bedL',-bw/2-.5,-1.4,90);b.spot('bedR',bw/2+.5,-1.4,-90);b.spot('bed',0,-.1-L*.5,0,.62)
    if t>1: b.picture(x,hh+.35,D-.1,[0,0,1.3,1.5,1.2][t],[0,0,.75,.8,.7][t],m,t+20)
    b.window(5.35,.75 if t<3 else .15,1.3 if t<3 else 1.6,1.6 if t<3 else 2.6,[0,WHITE,WHITE,(.2,.14,.1),(.93,.9,.85)][t],[0,(.55,.60,.68),(.80,.74,.62),(.10,.15,.30),(.05,.24,.18)][t],'tx_stoff' if t<3 else 'tx_samt')
    if t>1: b.box(x,3.5,0,bw+1.6,2.3,.02,'tx_samt',[0,0,(.80,.74,.64),(.70,.62,.52),(.88,.84,.76)][t],.006)
    # Schreibtisch / Sitzecke rechts
    if t<3:
        b.box(W-.4,3.2,.70,.58,1.3,.04,'tx_laminat' if t==1 else 'tx_oak',(1,1,1)); b.box(W-.4,2.6,0,.5,.04,.7,'paint',WOOD[t]);b.box(W-.4,3.8,0,.5,.04,.7,'paint',WOOD[t]); b.chair(W-1.05,3.2,90,F[t],m,spot='sit'); b.tablelamp(W-.35,3.7,.74,m,5)
        b.box(W-.12,3.1,1.35,.05,1.0,.58,'gloss',(.03,.03,.035),.01)
    else:
        b.armchair(5.5,4.7,-20,F2[t],leg=m); b.table(4.75,4.0,.26,.5,'tx_nero' if t==3 else 'tx_marmor',(1,1,1),m); b.glass(4.75,4.0,.5,.2,(.88,.70,.30)); b.floorlamp(6.2,5.5,m,16)
        b.box(W-.32,2.2,.35,.45,2.0,.4,'tx_panel',(1,1,1),.02);b.box(W-.13,2.2,1.1,.05,1.5,.85,'gloss',(.03,.03,.035),.012)
    if t==4:
        with b.at(1.2,1.55,0): # Wanne
            b.lathe(0,0,0,[(0,.02),(.42,.02),(.52,.2),(.60,.58),(.63,.60),(.61,.62),(.56,.58),(.47,.2),(.35,.12),(0,.11)],'gloss',WHITE,32); b.lathe(0,0,.48,[(0,0),(.54,0)],'water',(.6,.8,.85),24); b.tube((.72,0,0),(.72,0,.95),.02,'metal',GOLD);b.tube((.72,0,.95),(.45,0,.9),.018,'metal',GOLD)
        b.chandelier(3.3,3.2,2.55,.42,GOLD,38)
        b.lathe(4.3,2.0,0,[(.17,0),(.03,.02),(.025,.6),(.13,.66),(.15,.85),(.14,.86),(.11,.68),(0,.67)],'metal',CHR,18); b.bottle(4.3,2.0,.72,(.05,.18,.08),.32)
    b.door(.68 if t<4 else .62,col=(.92,.92,.90) if t<2 else (.5,.35,.22),mat='paint' if t<2 else 'tx_panel',metal=m)
    if t<4: b.box(.36,4.6,0,.55,1.1,2.1,['','paint','tx_oak','tx_panel'][t],WOOD[1] if t==1 else (1,1,1),.01);b.box(.64,4.6,.1,.012,.01,1.9,'paint',BLK,0)
    for i,(px,py) in enumerate(((1.4,2.9),(3.7,2.6),(4.6,5.4),(2.4,2.2),(5.2,2.4))): b.spot('dirt',px,py)
    b.spot('stand',3.9,2.1,-20);b.spot('stand',4.3,3.0,-120);b.spot('in',.75,5.9,0)
def spa(b,t):
    W=9;m=MET[t]
    b.shell(W,['','fliese','oak','travertin','marmor'][t],['','putz','travertin','travertin','nero'][t],[0,(.88,.94,.92),(1,1,1),(1,.97,.93),(1,1,1)][t],down=[0,3,3,3,3][t],de=[0,17,12,9,9][t],dcol=(1,.80,.56),trim=[0,WHITE,(.45,.3,.2),BRASS,GOLD][t])
    for i in range([0,1,2,2,2][t]):
        x=1.7+i*2.5
        with b.at(x,3.4,0):
            b.box(0,0,.12,.70,1.95,.42,['','paint','tx_oak','tx_walnut','tx_walnut'][t],(.8,.72,.6) if t==1 else (1,1,1),.03);b.box(0,0,.54,.78,2.0,.14,'tx_samt',[0,(.35,.55,.60),(.90,.87,.80),(.90,.87,.80),(.93,.90,.84)][t],.05,3)
            b.box(0,-.25,.68,.80,1.2,.04,'tx_stoff',[0,WHITE,WHITE,(.55,.30,.16),(.05,.27,.20)][t],.02); b.cushion(0,.78,.68,.42,.3,.10,'tx_stoff',WHITE,None,.4)
            for k in range(3): b.cyl(-.18+.16*k,-.65,.72,.055,.03,'gloss',(.13,.13,.14),12)
            b.spot('massage',-.75,.25,90);b.spot('stand',.95,-1.0,-40)
    # Kerzen & Handtücher
    b.box(.45,6.3,0,.6,.9,.75,['','paint','tx_oak','tx_walnut','tx_nero'][t],(.85,.8,.7) if t==1 else (1,1,1))
    for i in range(5): b.box(.45,6.2,.75+i*.07,.42,.5,.065,'tx_stoff',[WHITE,(.75,.85,.82)][i%2],.028)
    for i in range([0,2,4,7,10][t]):
        a,yy=b.r.uniform(1.4,5.4),6.55+b.r.uniform(-.15,.1); h=b.r.uniform(.08,.24); b.cyl(a,yy,0,.045,h,'glow',(1,.80,.55),12); b.light(a,yy-.1,h+.08,3.4,(1,.6,.28),.04)
    # Sauna rechts
    sx=W-1.75
    b.box(sx,5.3,0,3.1,.06,2.6,'tx_oak',(1,.92,.82));
    b.box(sx,D-.16,0,3.1,.08,2.6,'tx_oak',(1,.92,.82)); b.box(sx,4.0,.0,3.1,.05,.12,'tx_oak',(1,.92,.82))
    b.box(sx,4.75,0,3.0,1.0,.45,'tx_oak',(1.0,.90,.78),.015); b.box(sx,5.0,.45,3.0,.55,.42,'tx_oak',(1.0,.90,.78),.015); b.box(sx,5.24,1.15,2.8,.02,.03,'glow',(1,.6,.28),0); b.light(sx,5.0,1.3,24,(1,.55,.25),1.2)
    b.box(sx,4.0,2.5,3.1,.08,.1,'tx_oak',(1,.92,.82)); 
    for x in(-1.52,1.52): b.box(sx+x,4.0,0,.08,.08,2.55,'tx_oak',(1,.92,.82))
    b.box(sx,4.0,.12,3.0,.015,2.38,'glass',(1,1,1),0)
    b.box(sx+1.1,4.4,.0,.5,.5,.7,'metal',(.3,.3,.32)); [b.sph(sx+1.1+b.r.uniform(-.17,.17),4.4+b.r.uniform(-.17,.17),.74,.07,'paint',(.25,.24,.23),7) for _ in range(12)]
    b.spot('sauna',sx-.7,4.62,0,-.02);b.spot('sauna',sx+.2,4.62,0,-.02)
    # Liegen
    for i in range(2):
        with b.at(sx-.75+i*1.5,1.9,0): lounger(b,t)
    b.plant(5.75 if t<3 else 6.1,6.3,[0,.8,1.05,1.2,1.35][t],(.75,.75,.72) if t<4 else GOLD,0,'paint' if t<4 else 'metal'); b.plant(8.6,2.9,.8,(.7,.7,.68),1)
    if t>2: b.box(3.0,D-.14,1.0,3.0,.05,1.5,'tx_mosaik' if t==3 else 'tx_mosaik_gold',(1,1,1),.01); b.box(3,D-.2,.96,3.0,.03,.03,'glow',(1,.7,.4),0); b.light(3,D-.45,1.1,14,(1,.65,.35),1.2)
    b.spot('stand',5.1,1.8,60)
def lounger(b,t):
    b.box(0,-.15,.22,.66,1.3,.07,'paint' if t<2 else 'tx_oak',(.95,.95,.95) if t<2 else (1,1,1),.02);b.box(0,.70,.42,.66,.75,.07,'paint' if t<2 else 'tx_oak',(.95,.95,.95) if t<2 else (1,1,1),.02,rot=(38,0,0)); b.legs(.6,1.5,.24,.02,'paint',(.5,.5,.5) if t<2 else (.3,.2,.13))
    b.box(0,-.15,.29,.62,1.28,.08,'tx_stoff',[0,(.45,.70,.78),WHITE,(.93,.88,.78),(.95,.93,.88)][t],.035);b.box(0,.68,.50,.62,.74,.08,'tx_stoff',[0,(.45,.70,.78),WHITE,(.93,.88,.78),(.95,.93,.88)][t],.035,rot=(38,0,0)); b.spot('lounge',0,.12,0)
def pool(b,t):
    W=14;m=MET[t]
    x0,x1,y0,y1=2.2,W-3.4,1.1,5.2
    fl=['','fliese','fliese','travertin','marmor'][t];wl=['','fliese','putz','travertin','nero'][t]
    b.shell(W,fl,wl,[0,(.86,.94,.97),(.88,.95,.96),(1,1,1),(1,1,1)][t],down=0,trim=[0,WHITE,WHITE,BRASS,GOLD][t])
    b.parts.pop(0) # Boden ersetzen
    for(x,y,w,d) in((x0/2,D/2,x0,D),((x1+W)/2,D/2,W-x1,D),((x0+x1)/2,y0/2,x1-x0,y0),((x0+x1)/2,(y1+D)/2,x1-x0,D-y1)): b.box(x,y,-.08,w,d,.08,'tx_'+fl,(1,1,1),0)
    mo='tx_mosaik' if t<4 else 'tx_mosaik_gold'; cx=(x0+x1)/2;cy=(y0+y1)/2; w=x1-x0;d=y1-y0
    b.box(cx,cy,-.13,w,d,.03,'tx_mosaik',(1.0,1.1,1.1),0)
    for y,s in((y0,1),(y1,-1)): b.box(cx,y,-.12,w,.04,.12,mo,(1,1,1),0)
    for x in(x0,x1): b.box(x,cy,-.12,.04,d,.12,mo,(1,1,1),0)
    b.lights.append((Vector((cx,cy,.9)),45,(.45,.9,1),w*.8,'AREA',d*.8))
    bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=24,y_segments=12,size=.5); bm.transform(Matrix.Translation((cx,cy,-.025))@Matrix.Diagonal((w,d,1,1))); b.add(bm,'water',(.35,.75,.85))
    ec=(.95,.95,.95) if t<3 else (1,1,1)
    for a in((cx,y0-.1,w+.4,.2),(cx,y1+.1,w+.4,.2)): b.box(a[0],a[1],0,a[2],a[3],.035,'paint' if t<3 else 'tx_marmor',ec,.012)
    for x in(x0-.1,x1+.1): b.box(x,cy,0,.2,d,.035,'paint' if t<3 else 'tx_marmor',ec,.012)
    for i in(0,.5): b.tube((x1-.05+0,y1-1.2+i,-.1),(x1-.05,y1-1.2+i,.75),.02,'metal',CHR);b.tube((x1-.05,y1-1.2+i,.75),(x1+.35,y1-1.2+i,.75),.02,'metal',CHR);b.tube((x1+.35,y1-1.2+i,.75),(x1+.35,y1-1.2+i,.0),.02,'metal',CHR)
    n=[0,3,3,4,4][t]
    for i in range(n): b.window(W*(i+.5)/n,.3,W/n-.7,2.5,[0,WHITE,(.35,.35,.36),(.22,.15,.1),GOLD][t],None,n=3)
    b.lights.append((Vector((cx,cy,H-.1)),[0,120,120,85,70][t],(1,.93,.84),w*.7,'AREA',d*.6))
    for i in range(6): b.box(1.6+i*2.2,3.2,H-.02,.25,1.6,.02,'glow',(1,.93,.82),0)
    for i in range([0,2,3,3,4][t]):
        with b.at(W-1.0,1.5+i*1.35,-90): lounger(b,t)
    for i in range(1 if t<3 else 2):
        with b.at(1.05,2.0+i*1.8,90): lounger(b,t)
    b.plant(.7,6.2,[0,.9,1.2,1.4,1.5][t],(.8,.8,.78) if t<4 else GOLD,0,'paint' if t<4 else 'metal');b.plant(W-.7,6.35,[0,.9,1.2,1.4,1.5][t],(.8,.8,.78) if t<4 else GOLD,0,'paint' if t<4 else 'metal')
    if t>2:
        for x in(x0-.45,x1+.5): b.cyl(x,5.9,0,.18,H,'tx_marmor' if t==4 else 'tx_mosaik',(1,1,1),22)
    b.spot('stand',4.5,6.0,0);b.spot('stand',8.2,6.0,20);b.spot('stand',5.5,.55,180);b.spot('swim',4.5,3.2,90);b.spot('swim',8.5,2.4,-90)
def garage(b,t):
    W=14; n=[0,4,4,4,4][t]
    b.shell(W,'beton','beton',[0,(.85,.85,.85),(1.1,1.1,1.1),(1.2,1.2,1.2),(1.3,1.3,1.3)][t],ceil=(.6,.6,.6),floorc=[0,(.75,.75,.75),(.9,.9,.92),(.5,.53,.58),(.35,.36,.38)][t],trim=(.45,.45,.45))
    ac=[0,(.95,.75,.10),(.15,.45,.75),BRASS,GOLD][t]
    b.box(W/2,D-.13,1.0,W-.2,.02,.22,'paint' if t<3 else 'metal',ac,0)
    for i in range(n+1): b.box(1.0+i*2.75,3.9,.0,.09,4.6,.006,'paint',(.95,.95,.95) if t<3 else ac,0)
    for i in range(3): x=1.0+i*5.5; b.box(x if i else .35,1.2,0,.4,.4,H,'paint',(.8,.8,.8),.03);b.box(x if i else .35,1.2,.5,.42,.42,.5,'paint',ac,.03)
    for i in range(5): b.box(1.6+i*2.7,2.6,H-.08,.12,1.6,.06,'glow',(.95,.97,1) if t<3 else (1,.9,.75),.01); b.light(1.6+i*2.7,2.6,H-.15,26,(.93,.96,1) if t<3 else (1,.88,.7),.7)
    car=[None,[('klein',(.65,.10,.08)),('kombi',(.75,.76,.78))],[('klein',(.15,.35,.60)),('kombi',(.08,.09,.10)),('kombi',(.80,.80,.80))],[('kombi',(.04,.05,.08)),('limo',(.55,.57,.60)),('sport',(.60,.05,.05))],[('limo',(.015,.015,.02)),('sport',(.85,.62,.08)),('limo',(.75,.75,.72)),('sport',(.03,.12,.09))]][t]
    for i,(k,c) in enumerate(car):
        with b.at(2.38+i*2.75,3.7,0): auto(b,k,c)
    if t>1:
        with b.at(12.9,5.8,0): b.box(0,0,0,.35,.25,1.5,'paint',WHITE,.05);b.box(0,-.13,1.0,.2,.01,.25,'glow',(.3,.9,.5),0);b.tube((.1,-.15,.8),(.35,-.3,.3),.02,'paint',BLK)
    b.door(13.1,col=(.55,.57,.6),mat='paint') if t==1 else 0
    b.spot('car',12.6,2.0,-30);b.spot('stand',6.6,1.0,20)
def auto(b,k,c):
    # Profil (y-Länge, z) Front zeigt nach vorn (-y)
    P={'klein':(3.7,1.72,1.48,[(0,.50),(.05,.72),(.75,.88),(1.35,1.42),(1.9,1.48),(2.9,1.44),(3.45,.98),(3.7,.80)]),'kombi':(4.6,1.82,1.46,[(0,.50),(.06,.72),(1.0,.88),(1.75,1.38),(2.5,1.46),(3.9,1.41),(4.45,.98),(4.6,.75)]),
       'limo':(5.1,1.9,1.45,[(0,.50),(.05,.76),(1.35,.92),(2.15,1.38),(2.9,1.45),(3.7,1.34),(4.45,1.0),(5.05,.95),(5.1,.7)]),'sport':(4.5,1.95,1.18,[(0,.42),(.05,.58),(1.2,.78),(2.0,1.12),(2.5,1.18),(3.2,1.08),(4.2,.86),(4.5,.80)])}[k]
    L,W,h,pr=P; n=26; ys=[L*i/(n-1) for i in range(n)]
    top=np.interp(ys,[p[0] for p in pr],[p[1] for p in pr]); top=np.convolve(np.pad(top,2,'edge'),[.1,.2,.4,.2,.1],'valid')
    belt=np.interp(ys,[0,.06*L,.3*L,.8*L,L],[pr[0][1]+.02,.70 if k!='sport' else .60,.86 if k!='sport' else .76,.93 if k!='sport' else .82,.72])
    bm=bmesh.new(); R=[]; m=[(0,.18),(.93,.18),(1,.30),(1,.55)] 
    wh=[.17*L+.05,.81*L]
    for i,y in enumerate(ys):
        e=min(1,(min(y,L-y)/.55))**.45; hw=W/2*(.80+.20*e); be=min(belt[i],top[i]); g=max(0,top[i]-be)
        ring=[(0,.2),(hw*.90,.2),(hw*.99,.32),(hw,.52),(hw*.985,be-.03),(hw*.94,be),(hw*(.94-.30*min(1,g/.5)*.75),be+g*.88),(hw*(.78-.22*min(1,g/.5)) if g>.05 else hw*.75,be+g*.985),(0,top[i]+.015)]
        R.append([(x,y-L/2,z) for x,z in ring])
    V=[[ [bm.verts.new((sg*x,y,z)) for x,y,z in r] for r in R] for sg in(1,-1)]
    gl=bmesh.new()
    glass=[]
    for s,VV in enumerate(V):
        for i in range(n-1):
            for j in range(8):
                q=[VV[i][j],VV[i+1][j],VV[i+1][j+1],VV[i][j+1]]; q=q if s==0 else q[::-1]
                f=bm.faces.new(q); g=(top[i]-belt[i]>.10 and top[i+1]-belt[i+1]>.10)
                slope=abs(top[i+1]-top[i])/(ys[1]) 
                if (j==5 and g) or (j in(6,7) and slope>.30 and top[i]>belt[i]+.02): glass.append([tuple(v.co) for v in q])
    for VV in V: 
        bm.faces.new(VV[0] if VV is V[0] else VV[0][::-1]);bm.faces.new(VV[-1][::-1] if VV is V[0] else VV[-1])
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.001); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); b.add(bm,'lack',c)
    for q in glass:
        cen=sum((Vector(p) for p in q),Vector())/4; vs=[gl.verts.new(Vector(p)+(Vector(p)-Vector((0,cen.y,.6))).normalized()*.006) for p in q]
        gl.faces.new(vs)
    bmesh.ops.remove_doubles(gl,verts=gl.verts[:],dist=.004); b.add(gl,'gloss',(.02,.025,.03))
    for wy in wh:
        for s in(-1,1):
            r=.33 if k!='sport' else .35; x=s*(W/2-.10)
            b.lathe(x-.13,wy-L/2,r,[(0,0),(r-.03,0),(r,.03),(r,.23),(r-.03,.26),(0,.26)],'paint',(.045,.045,.05),24,rot=(0,90,0)); b.lathe(x+(.135 if s>0 else -.135),wy-L/2,r,[(0,.0),(r*.66,.0)],'metal',(.75,.76,.78),20,rot=(0,90 if s>0 else -90,0))
            for a in range(5): q=a*72*math.pi/180; b.box(x+s*.138,wy-L/2+math.cos(q)*r*.38,r+math.sin(q)*r*.38-.03,.006,.10,.06,'paint',(.05,.05,.06),0)
    z=.60 if k!='sport' else .50
    for s in(-1,1): b.box(s*(W/2-.32),-L/2+.035,z,.36,.08,.11,'glow',(.95,.97,1),.02,rot=(0,0,s*10));b.box(s*(W/2-.30),L/2-.03,z+.15,.34,.06,.09,'glow',(.9,.05,.03),.02,rot=(0,0,-s*10));b.box(s*(W/2+.05),-L*.16,.95 if k!='sport' else .80,.16,.10,.10,'lack',c,.04)
    b.box(0,-L/2+.01,.36,W*.55,.06,.16,'gloss',(.03,.03,.03),.02);b.box(0,-L/2-.015,.40,.46,.02,.10,'paint',WHITE,.003)
def lounge(b,t):
    W=6.6;m=MET[t]
    b.shell(W,['','walnut','walnut','teppich_blau','nero'][t],['','tapete_blau','panel','tapete_blau','tapete_deko'][t],(1,1,1),ceil=(.10,.09,.11),down=3.3,de=[0,9,8,7,6][t],dcol=(1,.62,.42),trim=[0,(.2,.13,.1),(.2,.13,.09),BRASS,GOLD][t],dcol2=None) if 0 else b.shell(W,['','walnut','walnut','teppich_blau','nero'][t],['','tapete_blau','panel','tapete_blau','tapete_deko'][t],(1,1,1),ceil=(.10,.09,.11),down=3.3,de=[0,11,10,9,8][t],dcol=(1,.62,.42),trim=[0,(.2,.13,.1),(.2,.13,.09),BRASS,GOLD][t])
    R=[0,(.42,.07,.12),(.45,.06,.12),(.40,.03,.10),(.45,.03,.10)][t]
    b.curtain(.15,2.2,D-.28,.02,3.1,R,'tx_samt',.07,.22);b.curtain(4.4,6.45,D-.28,.02,3.1,R,'tx_samt',.07,.22)
    b.box(3.3,D-.14,.5,2.0,.04,2.1,'mirror' if t>1 else 'paint',(.75,.7,.68) if t>1 else (.2,.1,.12),.01);b.box(3.3,D-.17,.45,2.1,.03,.03,'glow',(1,.45,.35),0);b.light(3.3,D-.5,.6,14,(1,.4,.32),.9)
    b.sofa(3.3,5.4,0,[0,2.1,2.4,2.8,3.2][t],R,'tx_samt',m); b.armchair(1.35,3.7,70,(.12,.12,.15) if t<4 else (.05,.24,.18),leg=m);b.armchair(5.25,3.7,-70,(.12,.12,.15) if t<4 else (.05,.24,.18),leg=m)
    if t>1: b.box(3.3,4.0,0,4.4,2.7,.018,'tx_samt',[0,0,(.25,.2,.2),(.55,.47,.42),(.7,.62,.52)][t],.005)
    b.table(3.3,4.1,.5,.42,'tx_walnut' if t<3 else 'tx_nero' if t<4 else 'tx_marmor',(1,1,1),m)
    b.lathe(3.45,4.2,.42,[(.07,0),(.11,.03),(.12,.22),(.11,.22),(.1,.04),(0,.03)],'metal',CHR if t<4 else GOLD,18);b.bottle(3.47,4.2,.5,(.05,.17,.08),.32)
    for x in(3.05,3.2): b.glass(x,3.95,.42,.2,(.90,.72,.32))
    for i in range(3+t): a=i*2.1;xx,yy=3.3+.36*math.cos(a),4.1+.36*math.sin(a); b.cyl(xx,yy,.42,.03,.05,'glow',(1,.6,.3),10)
    b.light(3.3,4.1,.8,8,(1,.55,.28),.2)
    b.floorlamp(.6,5.2,m,12);b.floorlamp(6.0,5.2,m,12)
    if t>2: b.chandelier(3.3,3.9,2.5,.42,m,26)
    b.plant(.6,1.6,1.05,(.1,.1,.1) if t<4 else GOLD,0,'paint' if t<4 else 'metal')
    b.spot('stand',4.5,2.6,-150);b.spot('stand',2.3,2.4,150)
def spieltisch(b,k,t,x,y,rot,m):
    # Roulette, Blackjack, Poker. Filz, Holzrand, Messing, Chips und Karten
    fz=[0,(.05,.30,.16),(.04,.26,.16),(.05,.10,.30),(.38,.03,.07)][t]; hz=['','tx_oak','tx_walnut','tx_walnut','tx_nero'][t]; led=[0,(.16,.10,.07),(.12,.07,.05),(.07,.05,.05),(.05,.04,.05)][t]
    CH=[(.75,.06,.08),(.05,.12,.45),(.92,.90,.84),(.03,.03,.035),(.05,.38,.16)]
    def chips(px,py,z,n):
        for i in range(n): b.cyl(px+b.r.uniform(-.002,.002),py+b.r.uniform(-.002,.002),z+i*.009,.026,.008,'gloss',CH[(i*3+int(px*50))%5] if n<5 else CH[int(abs(px*37+py*11))%5],12)
    def karte(px,py,z,a,rot=False): b.box(px,py,z,.063,.092,.002,'gloss',(.75,.10,.12) if rot else (.96,.96,.93),0,rot=(0,0,a))
    with b.at(x,y,rot):
        if k=='roulette':
            for i in(-.95,.95): b.box(i,0,0,.32,.62,.80,hz,(1,1,1),.03); b.box(i,0,0,.40,.70,.06,'metal',m,.01)
            b.box(0,0,.80,2.75,1.18,.09,hz,(1,1,1),.05,3); b.box(0,0,.875,2.62,1.05,.03,'tx_samt',fz,.02); b.box(0,-.585,.86,2.75,.07,.07,'gloss',led,.03,3);b.box(0,.585,.86,2.75,.07,.07,'gloss',led,.03,3);b.box(1.36,0,.86,.07,1.2,.07,'gloss',led,.03,3)
            for i in range(12):
                for j in range(3): b.box(-.28+i*.115,-.12+j*.15,.905,.105,.14,.0015,'paint',(.62,.05,.07) if (i+j*2+i//4)%2 else (.03,.03,.035),0)
            b.box(-.40,.03,.905,.10,.44,.0015,'paint',(.05,.45,.18),0)
            for j in range(3): b.box(-.12+j*.46,-.30,.905,.45,.14,.0015,'paint',(.93,.80,.50),0); b.box(-.12+j*.46,-.30,.9055,.435,.125,.0015,'tx_samt',fz,0)
            # Kessel
            with b.at(-.92,.02,0,.905):
                b.lathe(0,0,0,[(.40,0),(.42,.05),(.415,.10),(.39,.105),(.37,.07),(.30,.045),(.27,.05)],hz,(1,1,1),36); b.lathe(0,0,.035,[(.275,.01),(.205,.0),(.19,.02),(.10,.045),(.04,.06),(0,.06)],'tx_walnut',(1,1,1),36)
                for i in range(37):
                    a=2*math.pi*i/37; b.box(.24*math.cos(a),.24*math.sin(a),.043,.055,.034,.004,'gloss',(.05,.45,.18) if i==0 else (.62,.05,.07) if i%2 else (.03,.03,.035),0,rot=(0,0,math.degrees(a)))
                b.lathe(0,0,.09,[(.03,0),(.035,.02),(.012,.05),(.02,.08),(.012,.10),(0,.105)],'metal',m,16)
                for a in range(0,360,90): q=math.radians(a+20); b.tube((0,0,.12),(.12*math.cos(q),.12*math.sin(q),.115),.007,'metal',m,6); b.sph(.12*math.cos(q),.12*math.sin(q),.115,.014,'metal',m,8)
                b.sph(.21,.10,.06,.012,'gloss',(.98,.98,.96),8)
            for i in range(9): chips(-.15+b.r.random()*1.2,-.30+b.r.random()*.45,.907,b.r.randint(1,5))
            for i in range(6): chips(.30+i*.07,.42,.907,10)
            b.spot('croupier',.1,1.0,0); b.spot('spiel',.75,-1.0,180);b.spot('spiel',-.05,-1.05,180);b.spot('spiel',1.75,-.2,-90)
        elif k=='black':
            bm=bmesh.new()
            def halb(r,z,h,mat,col,n=26):
                bm=bmesh.new(); lo=[];hi=[]
                for i in range(n+1): a=math.pi+math.pi*i/n; lo.append(bm.verts.new((r*math.cos(a),r*.80*math.sin(a)+.30,z)));hi.append(bm.verts.new((r*math.cos(a),r*.80*math.sin(a)+.30,z+h)))
                bm.faces.new(hi);bm.faces.new(lo[::-1])
                for i in range(n+1): j=(i+1)%(n+1); bm.faces.new((lo[i],lo[j],hi[j],hi[i]))
                b.add(bm,mat,col)
            bm.free(); b.cyl(0,0,0,.34,.05,'metal',m,26); b.cyl(0,0,0,.13,.82,hz,(1,1,1),20,.20); halb(1.08,.80,.07,hz,(1,1,1)); halb(1.10,.865,.035,'gloss',led); halb(.99,.872,.034,'tx_samt',fz)
            for i in range(5):
                a=math.radians(205+i*32.5); px,py=.72*math.cos(a),.58*math.sin(a)+.30; b.lathe(px,py,.9065,[(.055,0),(.062,.0015),(.055,.0025)],'paint',(.93,.80,.50),20)
                if i!=2: chips(px,py,.908,b.r.randint(2,5)); karte(px*.78,py*.72+.10,.909,i*14-28); karte(px*.78+.025,py*.72+.115,.912,i*14-24)
            karte(-.05,.16,.909,0); karte(.03,.16,.909,0,True); b.box(.62,.17,.906,.13,.20,.09,'gloss',(.03,.03,.035),.012,rot=(-8,0,-25)); b.box(-.25,.23,.906,.5,.08,.018,'metal',m,.004)
            for i in range(7): chips(-.46+i*.065,.23,.92,7)
            b.spot('croupier',0,.80,0)
            for a,rr in((215,-58),(325,58)): q=math.radians(a); b.spot('spiel',1.28*math.cos(q),1.1*math.sin(q)+.2,rr+180 if 0 else (125 if a<270 else -125))
        else:
            for i in(-.55,.55): b.cyl(i,0,0,.24,.05,'metal',m,24); b.cyl(i,0,0,.09,.70,hz,(1,1,1),18,.14)
            def oval(ra,rb,z,h,mat,col,n=40):
                b.lathe(0,0,0,[(0,0)],mat,col) if 0 else None
                bm=bmesh.new(); lo=[];hi=[]
                for i in range(n): a=2*math.pi*i/n; c,s=math.cos(a),math.sin(a); e=abs(c)**.75*(1 if c>0 else -1),abs(s)**.75*(1 if s>0 else -1); lo.append(bm.verts.new((ra*e[0],rb*e[1],z)));hi.append(bm.verts.new((ra*e[0],rb*e[1],z+h)))
                bm.faces.new(hi);bm.faces.new(lo[::-1])
                for i in range(n): j=(i+1)%n; bm.faces.new((lo[i],lo[j],hi[j],hi[i]))
                b.add(bm,mat,col)
            oval(1.18,.66,.68,.06,hz,(1,1,1)); oval(1.20,.68,.735,.045,'gloss',led); oval(1.04,.53,.742,.042,'tx_samt',fz)
            for i in range(5): karte(-.18+i*.085,.02,.786,0)
            for i in range(9): chips(b.r.uniform(-.15,.15),-.16+b.r.uniform(-.05,.05),.787,b.r.randint(1,4))
            for px,py,a in((-.8,-.18,60),(.8,-.18,-60),(-.45,-.38,15),(.45,-.38,-15)): karte(px,py,.786,a,True);karte(px+.03,py+.012,.789,a+12,True);chips(px*1.12+.10,py*.95,.786,6);chips(px*1.12+.16,py*.95,.786,4)
            b.glass(.95,.12,.78,.15,(.85,.45,.10)); b.spot('croupier',0,1.0,0)
def casino(b,t):
    W=9.8;m=[0,(.62,.50,.32),BRASS,BRASS,GOLD][t]; R=[0,(.34,.05,.08),(.40,.04,.09),(.42,.02,.08),(.46,.02,.07)][t]
    b.shell(W,['','laminat','walnut','teppich_blau','nero'][t],['','tapete_streif','panel','tapete_deko','tapete_deko'][t],[0,(.55,.30,.28),(.90,.80,.78),(1,.80,.78),(1,.82,.80)][t],ceil=(.10,.07,.08),down=0,trim=[0,(.25,.14,.10),(.2,.12,.08),BRASS,GOLD][t],wains=[0,None,None,('tx_walnut',(1,1,1),.95),('tx_nero',(1,1,1),.95)][t],floorc=[0,(.55,.42,.36),(.85,.75,.70),(1,.75,.78),(1,1,1)][t])
    # Samtvorhang, Spiegel, kleine Bühne
    for x0,x1 in((3.0,4.35),(6.05,7.3)): b.curtain(x0,x1,D-.30,.02,3.15,R,'tx_samt',.07,.21); b.box((x0+x1)/2,D-.33,1.15,x1-x0+.02,.05,.05,'metal',m,.01) if t>1 else None
    b.box(5.2,D-.15,.35,1.8,.05,2.45,'mirror' if t>1 else 'paint',(.72,.60,.60) if t>1 else (.16,.05,.07),.01); b.box(5.2,D-.17,2.82,1.9,.04,.035,'glow',(1,.28,.30),0);b.box(5.2,D-.17,.32,1.9,.04,.035,'glow',(1,.28,.30),0); b.light(5.2,D-.6,1.6,44,(1,.34,.32),.9); b.lights.append((Vector((W/2,3.0,H-.1)),[0,46,50,54,54][t],(1,.72,.55),W*.7,'AREA',3.2))
    b.cyl(5.2,6.05,0,.85,.14,'gloss' if t>2 else 'tx_walnut',(.05,.03,.035) if t>2 else (1,1,1),40); b.lathe(5.2,6.05,.03,[(.855,0),(.862,.02),(.855,.04)],'glow',(1,.45,.30),40)
    b.cyl(5.62,5.72,.14,.10,.02,'metal',m,16); b.tube((5.62,5.72,.15),(5.62,5.72,1.52),.010,'metal',m); b.tube((5.62,5.72,1.52),(5.56,5.76,1.60),.012,'metal',m); b.sph(5.55,5.77,1.63,.035,'metal',(.75,.75,.78),10,1.25); b.spot('buehne',5.25,6.02,0,.14)
    # Bar links hinten
    bx,by,bw=1.55,4.85,2.3; b.box(bx,by,0,bw,.5,1.04,['','tx_walnut','tx_samt','tx_samt','tx_nero'][t],[0,(.8,.7,.65),R,(.10,.03,.10),(1,1,1)][t],.02)
    if t>1:
        for i in range(11): b.box(bx-bw/2+.12+i*.206,by-.26,.06,.03 if t>3 else .045,.03,.94,'metal',m,.006)
    b.box(bx,by-.05,1.04,bw+.14,.72,.05,['','tx_walnut','tx_walnut','tx_nero','tx_marmor'][t],(1,1,1),.015); b.box(bx,by-.36,.93,bw,.02,.03,'glow',(1,.40,.28),0); b.light(bx,by-.6,.85,12,(1,.42,.28),bw*.4)
    for i in range(3): b.stool(bx-.72+i*.72,by-.80,R if t!=3 else (.10,.12,.30),m)
    b.box(bx,D-.33,0,bw,.40,.92,'tx_walnut' if t<4 else 'tx_nero',(1,1,1)); b.box(bx,D-.13,1.0,bw,.03,1.9,'mirror',(.75,.66,.66),0)
    for k in range([0,2,3,4,4][t]):
        z=1.12+k*.44; b.box(bx,D-.24,z,bw-.1,.22,.028,'paint' if t<3 else 'glass2',(.25,.14,.10) if t<3 else (.95,.9,1),.004); b.box(bx,D-.15,z-.016,bw-.2,.02,.012,'glow',(1,.45,.30),0)
        for i in range(int(bw/.12)):
            if b.r.random()<.88: b.bottle(bx-bw/2+.12+i*.12,D-.25,z+.028,b.r.choice([(.30,.12,.03),(.05,.18,.08),(.62,.38,.10),(.75,.78,.80),(.45,.03,.07),(.10,.06,.22),(.85,.60,.20)]),b.r.uniform(.24,.33))
        b.light(bx,D-.5,z+.12,5,(1,.50,.32),bw*.4)
    for i in range(3): b.glass(bx-.8+i*.62,by-.16,1.09,.17,r_c(b,i))
    b.spot('barkeep',bx,by+.72,0)
    # Kasse mit Gitter und Tresor rechts hinten
    kx=8.62; b.box(kx,5.35,0,2.0,.42,1.05,['','tx_oak','tx_walnut','tx_walnut','tx_nero'][t],(1,1,1),.02); b.box(kx,5.30,1.05,2.06,.56,.04,'tx_nero' if t>1 else 'tx_walnut',(1,1,1),.01); b.box(kx,5.35,2.35,2.0,.12,.34,['','tx_oak','tx_walnut','tx_walnut','tx_nero'][t],(1,1,1),.02)
    for i in range(15): b.tube((kx-.95+i*.136,5.35,1.09),(kx-.95+i*.136,5.35,2.35),.009,'metal',m,6) if not 6<i<9 else b.tube((kx-.95+i*.136,5.35,1.42),(kx-.95+i*.136,5.35,2.35),.009,'metal',m,6)
    b.box(kx,5.35,1.40,1.95,.025,.03,'metal',m,.004); b.box(kx,5.27,2.44,.62,.01,.16,'glow',(1,.55,.25),0); b.light(kx,5.9,2.2,14,(1,.70,.42),.3)
    b.box(kx+.25,D-.55,0,.95,.72,1.45,'gloss',(.06,.07,.08),.03); b.box(kx+.25,D-.925,.08,.82,.04,1.28,'metal',(.38,.40,.43),.02); b.lathe(kx+.10,D-.95,.80,[(.12,0),(.13,.02),(.10,.04),(.0,.045)],'metal',m,20,rot=(90,0,0))
    for a in(0,60,120): q=math.radians(a); b.tube((kx+.10-.15*math.cos(q),D-1.0,.80-.15*math.sin(q)),(kx+.10+.15*math.cos(q),D-1.0,.80+.15*math.sin(q)),.010,'metal',m,6)
    for i in range(5+t*2): b.box(kx-.62+(i%4)*.09,5.38,1.09+(i//4)*.022,.075,.15,.02,'paint',(.42,.55,.40) if i%2 else (.60,.52,.38),.003)
    # Tische
    spieltisch(b,'roulette',t,2.25,2.35,0,m); spieltisch(b,'poker',t,5.25,3.55,0,m); spieltisch(b,'black',t,7.95,2.45,0,m)
    for x,y,r in((3.72,3.55,90),(6.78,3.55,-90),(5.25,2.55,180)): b.chair(x,y,r,R,m,'tx_samt',None if t>2 else (.30,.18,.12),'spiel')
    for x,y,r in((6.95,1.55,140),(8.95,1.55,-140)): b.stool(x,y,R,m,r)
    # Licht tief über den Tischen
    for x,y,w in((1.45,2.35,.27),(2.75,2.35,.27),(5.25,3.55,.36),(7.95,2.35,.33)): b.pendant(x,y,2.02 if y<3 else 1.95,w,[0,(.10,.22,.14),m,m,GOLD][t],[0,46,46,48,46][t],'metal',(1,.76,.50))
    if t>2: b.chandelier(5.2,5.0,2.55,.40 if t==3 else .52,m,24); b.box(5.0,2.2,0,9.4,4.0,.012,'tx_teppich_smaragd' if 0 else 'tx_samt',(.20,.03,.06) if t==3 else (.24,.02,.05),.003)
    for x in(.13,W-.13):
        for y in(1.4,3.2): b.box(x,y,1.75,.05,.12,.26,'metal',m,.01); b.sph(x+(.09 if x<1 else -.09),y,1.98,.055,'glow',(1,.55,.35),10); b.light(x+(.2 if x<1 else -.2),y,2.0,15,(1,.55,.38),.06)
    b.plant(3.15,6.15,.95,(.10,.08,.08) if t<4 else GOLD,0,'paint' if t<4 else 'metal')
    b.picture(9.3,1.4,D-.1,.6,.8,m,t+31) if 0 else None
    b.spot('stand',4.0,1.3,150);b.spot('stand',6.4,1.2,-150);b.spot('stand',3.6,4.7,40);b.spot('kasse',kx,4.6,180)
AREAS=dict(casino=casino,lobby=lobby,bar=bar,rest=rest,kitchen=kitchen,room=room,spa=spa,pool=pool,garage=garage,lounge=lounge)
def rohbau(b,t):
    W=6.6; b.shell(W,'beton','beton',(1,1,1),ceil=(.55,.55,.54),floorc=(.9,.9,.9),trim=(.5,.5,.5)); b.window(3.3,.8,1.6,1.7,(.7,.7,.7)); 
    for i in range(3): b.box(1.2+.05*i,4.6,.02+i*.12,1.3,.8,.11,'tx_oak',(.8,.75,.65),.01)
    b.lathe(4.7,3.8,0,[(.14,0),(.17,.32),(.16,.32),(.13,.02)],'paint',(.85,.85,.82),16);b.lathe(5.1,4.2,0,[(.14,0),(.17,.32),(.16,.32),(.13,.02)],'paint',(.2,.4,.7),16)
    with b.at(2.6,5.4,0):
        for s in(-1,1): b.tube((s*.3,-.35,0),(s*.2,0,1.9),.02,'metal',(.8,.8,.8));b.tube((s*.3,.35,0),(s*.2,0,1.9),.02,'metal',(.8,.8,.8))
        for k in range(6): b.box(0,-.32+k*.055,.25+k*.29,.55-.03*k,.08,.025,'metal',(.8,.8,.8))
    b.light(3.3,3,3,60,(1,.95,.88),.5); b.spot('stand',4.0,2.4,0)
AREAS['rohbau']=rohbau
def car(b,t):
    b.W=2.4
    with b.at(1.2,2.6,0): auto(b,'limo',(.02,.02,.025))
    b.light(1.2,2.6,4,260,(1,.98,.95),.6)
AREAS['car']=car

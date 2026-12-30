import numpy as np
from PIL import Image,ImageFilter
N=512; rng=np.random.default_rng(3)
def fbm(beta=2.,sx=1,sy=1,lo=0,seed=0):
    r=np.random.default_rng(seed); f=np.fft.fftfreq(N)*N; X,Y=np.meshgrid(f*sx,f*sy); k=np.hypot(X,Y); k[0,0]=1
    a=k**(-beta/2); a[k<lo]=0; a[0,0]=0
    z=np.fft.ifft2(np.fft.fft2(r.normal(size=(N,N)))*a).real; return (z-z.mean())/z.std()
def samp(a,dx,dy):
    y,x=np.mgrid[0:N,0:N]; return a[(y+dy).astype(int)%N,(x+dx).astype(int)%N]
def save(n,rgb): Image.fromarray(np.clip(rgb*255,0,255).astype('u1')).save(f'tex/{n}.webp',quality=84); 
def mix(a,b,t): t=np.clip(t,0,1)[...,None]; return np.array(a)*(1-t)+np.array(b)*t
def wood(n,a,b,planks=6,seed=1,gap=.55,rows=2):
    g=fbm(2.6,sx=9,sy=.8,seed=seed); fine=fbm(1.2,sx=14,sy=.7,seed=seed+1); ring=np.sin(g*3.2+fbm(3,sx=5,sy=1,seed=seed+2)*2)
    out=np.zeros((N,N,3)); H=N//planks
    r=np.random.default_rng(seed)
    y,x=np.mgrid[0:N,0:N]; p=np.minimum(y*planks//N,planks-1)
    sh=r.integers(0,N,planks)[p]; col=(x+sh)//(N//rows)%rows
    off=r.integers(0,N,(planks,rows))[p,col]; tone=r.uniform(-.35,.35,(planks,rows))[p,col]
    t=.45+.16*ring[(y+off)%N,(x+off*3)%N]+.10*fine[(y+off)%N,(x+off)%N]+tone*.5
    out=mix(a,b,t)
    e=np.minimum((y*planks)%N,N-(y*planks)%N)/planks; e2=(x+sh)%(N//rows); d=np.minimum(e/1.2,np.minimum(e2,N//rows-e2)/1.2)
    out*=(gap+(1-gap)*np.clip(d,0,1))[...,None]; save(n,out)
wood('oak',(.80,.62,.42),(.52,.35,.20),6,1); wood('walnut',(.40,.25,.16),(.17,.095,.06),6,5); wood('laminat',(.82,.74,.62),(.66,.56,.44),6,9); wood('panel',(.44,.28,.18),(.22,.125,.075),2,12,gap=.3,rows=1)
def marble(n,base,vein,vein2,seed,tiles=2,dens=1):
    w1,w2=fbm(3.4,seed=seed)*22,fbm(3.4,seed=seed+1)*22; m=samp(fbm(4.2,seed=seed+2),w1,w2); v=np.exp(-np.abs(m)*26/dens); m2=samp(fbm(3.8,seed=seed+3),w2,w1); v2=np.exp(-np.abs(m2)*22)
    o=mix(base,vein,v*.75)*(1+.03*fbm(2.5,seed=seed+4))[...,None]; o=o*(1-(v2*.35)[...,None])+np.array(vein2)*(v2*.35)[...,None]
    if tiles:
        y,x=np.mgrid[0:N,0:N];s=N//tiles; d=np.minimum(np.minimum(x%s,s-x%s),np.minimum(y%s,s-y%s)); o*=(.72+.28*np.clip(d/1.2,0,1))[...,None]
    save(n,o)
marble('marmor',(.93,.91,.88),(.60,.57,.55),(.78,.64,.42),20); marble('nero',(.075,.075,.085),(.55,.50,.42),(.75,.55,.25),30,dens=.6); marble('travertin',(.80,.71,.59),(.62,.50,.38),(.90,.84,.74),40)
y,x=np.mgrid[0:N,0:N]
def carpet(n,a,b,pat):
    noise=fbm(.3,seed=77)*.055; o=mix(a,b,pat)*(1+noise+.03*fbm(2,seed=78))[...,None]; save(n,o)
carpet('teppich_grau',(.36,.38,.42),(.30,.32,.36),((x//64+y//64)%2)*.8)
u=np.sin(x/N*2*np.pi*4)*np.cos(y/N*2*np.pi*4); 
carpet('teppich_beige',(.72,.63,.52),(.62,.53,.42),(np.abs(u)<.12)*.9)
dm=np.abs(((x*4/N)%1)-.5)+np.abs(((y*4/N)%1)-.5)
carpet('teppich_blau',(.07,.11,.22),(.62,.48,.26),(np.abs(dm-.42)<.022)*.8+(dm<.07)*.8)
r=np.hypot(((x*3/N)%1)-.5,((y*3/N)%1)-.5); th=np.arctan2(((y*3/N)%1)-.5,((x*3/N)%1)-.5)
carpet('teppich_smaragd',(.03,.17,.13),(.74,.57,.29),(np.abs(r-.33-.06*np.cos(8*th))<.014)*.9+(np.abs(r-.14-.04*np.cos(6*th))<.012)*.8+(np.hypot(((x*3/N+.5)%1)-.5,((y*3/N+.5)%1)-.5)<.05)*.8)
def tiles(n,a,g,k,seed,var=.05,ox=False):
    s=N//k; X=x+((y//s)%2)*(s//2 if ox else 0); d=np.minimum(np.minimum(X%s,s-X%s),np.minimum(y%s,s-y%s)); c=np.random.default_rng(seed).normal(size=(k,k))[(y//s)%k,(X//s)%k]
    o=np.array(a)*(1+var*c+.02*fbm(2,seed=seed))[...,None]; o*=(1+.06*np.clip((d-1.5)/5,0,1))[...,None]; o=np.where((d<1.8)[...,None],np.array(g),o); save(n,o)
tiles('fliese',(.90,.91,.91),(.70,.70,.69),4,1,.015); tiles('metro',(.93,.93,.91),(.72,.72,.70),8,2,.02,True); tiles('mosaik',(.10,.42,.50),(.55,.68,.70),16,3,.22); tiles('schiefer',(.20,.21,.22),(.12,.12,.125),2,4,.10); tiles('mosaik_gold',(.62,.47,.22),(.28,.22,.13),16,6,.28)
save('beton',np.array((.56,.56,.555))*(1+.07*fbm(2.2,seed=50)+.03*fbm(.8,seed=51))[...,None])
save('putz',np.array((.93,.92,.90))*(1+.012*fbm(1.0,seed=52))[...,None])
st=((x//32)%2)*1.; save('tapete_streif',mix((.78,.72,.62),(.70,.63,.52),st)*(1+.015*fbm(.8,seed=53))[...,None])
r2=np.hypot(((x*4/N)%1)-.5,((y*4/N)%1)-.5); r3=np.hypot(((x*4/N+.5)%1)-.5,((y*4/N+.5)%1)-.5)
dam=((np.abs(r2-.30-.09*np.cos(4*th*1))<.02)|(np.abs(r3-.22)<.02)|(r2<.06))*1.
fan=np.minimum(np.abs(np.sin(r2*2*np.pi*4)),1); save('tapete_deko',mix((.055,.12,.125),(.66,.50,.25),np.clip((np.abs(np.sin(np.minimum(r2,r3)*np.pi*9))<.16)*.8,0,1))*(1+.03*fbm(1,seed=54))[...,None])
save('tapete_blau',mix((.10,.15,.26),(.15,.21,.34),(np.abs(dm-.45)<.03)*1.)*(1+.03*fbm(1,seed=55))[...,None])
wv=(.5+.5*np.sin(x*2*np.pi/8))*(.5+.5*np.sin(y*2*np.pi/8+np.pi*((x//8)%2)))
save('stoff',np.array((1,1,1))*(.80+.14*wv+.03*fbm(1,seed=56))[...,None])
save('samt',np.array((1,1,1))*(.86+.05*fbm(1.8,seed=57)+.03*fbm(.4,seed=58))[...,None])
import glob
fs=sorted(glob.glob('tex/*.webp')); S=Image.new('RGB',(6*200,((len(fs)+5)//6)*200))
for i,f in enumerate(fs): S.paste(Image.open(f).resize((198,198)),(i%6*200,i//6*200))
S.save('/tmp/tex.png'); print(len(fs))

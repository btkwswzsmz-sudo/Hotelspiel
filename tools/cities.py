import pyarrow.parquet as pq,shapely,shapely.wkb as wkb,numpy as np,math,json,struct,random,os,sys
from shapely.geometry import box,Point,LineString
from shapely.strtree import STRtree
from collections import defaultdict,Counter
C={'hamburg':(53.5525,9.9950),'berlin':(52.5170,13.3950),'muenchen':(48.1385,11.5700),'koeln':(50.9400,6.9620),
'frankfurt':(50.1125,8.6725),'duesseldorf':(51.2255,6.7790),'stuttgart':(48.7790,9.1780),'wien':(48.2070,16.3695),'salzburg':(47.8030,13.0440)}
POI={'hamburg':[('Hauptbahnhof',53.5528,10.0067,'transit'),('Rathaus',53.5503,9.9920,'tour'),('Elbphilharmonie',53.5413,9.9841,'tour'),('Michel',53.5484,9.9787,'tour'),('Messe',53.5620,9.9770,'fair'),('Speicherstadt',53.5435,9.9990,'tour'),('Jungfernstieg',53.5530,9.9930,'shop'),('Gänsemarkt',53.5562,9.9890,'night')],
'berlin':[('Hauptbahnhof',52.5251,13.3705,'transit'),('Brandenburger Tor',52.5163,13.3777,'tour'),('Alexanderplatz',52.5219,13.4132,'shop'),('Museumsinsel',52.5190,13.3980,'tour'),('Gendarmenmarkt',52.5137,13.3927,'tour'),('Friedrichstraße',52.5203,13.3870,'transit'),('Checkpoint Charlie',52.5075,13.3904,'tour'),('Reichstag',52.5186,13.3762,'tour'),('Hackescher Markt',52.5225,13.4023,'night')],
'muenchen':[('Hauptbahnhof',48.1402,11.5600,'transit'),('Marienplatz',48.1374,11.5755,'tour'),('Frauenkirche',48.1386,11.5736,'tour'),('Theresienwiese',48.1316,11.5510,'fair'),('Odeonsplatz',48.1424,11.5776,'tour'),('Viktualienmarkt',48.1351,11.5763,'shop'),('Königsplatz',48.1459,11.5656,'tour'),('Stachus',48.1391,11.5660,'night')],
'koeln':[('Hauptbahnhof',50.9430,6.9589,'transit'),('Kölner Dom',50.9413,6.9583,'tour'),('Koelnmesse',50.9460,6.9800,'fair'),('Altstadt',50.9385,6.9618,'night'),('Heumarkt',50.9358,6.9600,'night'),('Neumarkt',50.9357,6.9479,'shop'),('Rudolfplatz',50.9365,6.9400,'night'),('MediaPark',50.9485,6.9440,'fair')],
'frankfurt':[('Hauptbahnhof',50.1071,8.6638,'transit'),('Römerberg',50.1104,8.6821,'tour'),('Kaiserdom',50.1106,8.6855,'tour'),('Alte Oper',50.1158,8.6718,'tour'),('Messe',50.1125,8.6525,'fair'),('Zeil',50.1145,8.6845,'shop'),('Bahnhofsviertel',50.1080,8.6690,'night'),('Hauptwache',50.1136,8.6790,'transit'),('Main Tower',50.1124,8.6722,'tour')],
'duesseldorf':[('Hauptbahnhof',51.2200,6.7943,'transit'),('Altstadt',51.2270,6.7745,'night'),('Königsallee',51.2225,6.7785,'shop'),('Rheinturm',51.2179,6.7617,'tour'),('Schlossturm',51.2276,6.7713,'tour'),('Rheinterrasse',51.2360,6.7702,'fair'),('Carlsplatz',51.2236,6.7731,'shop'),('Tonhalle',51.2322,6.7705,'tour')],
'stuttgart':[('Hauptbahnhof',48.7840,9.1818,'transit'),('Schlossplatz',48.7786,9.1797,'tour'),('Königstraße',48.7762,9.1765,'shop'),('Markthalle',48.7764,9.1801,'shop'),('Staatsoper',48.7803,9.1851,'tour'),('Liederhalle',48.7793,9.1682,'fair'),('Hans-im-Glück-Viertel',48.7738,9.1763,'night'),('Stadtbibliothek',48.7903,9.1819,'tour')],
'wien':[('Stephansdom',48.2085,16.3731,'tour'),('Hofburg',48.2065,16.3653,'tour'),('Staatsoper',48.2030,16.3691,'tour'),('Karlsplatz',48.2003,16.3695,'transit'),('Wien Mitte',48.2064,16.3849,'transit'),('MuseumsQuartier',48.2033,16.3587,'tour'),('Rathaus',48.2108,16.3573,'tour'),('Kärntner Straße',48.2050,16.3710,'shop'),('Bermudadreieck',48.2119,16.3755,'night'),('Kursalon',48.2037,16.3785,'fair'),('Naschmarkt',48.1985,16.3640,'night')],
'salzburg':[('Hauptbahnhof',47.8128,13.0457,'transit'),('Festung Hohensalzburg',47.7950,13.0476,'tour'),('Dom',47.7978,13.0470,'tour'),('Getreidegasse',47.8001,13.0432,'shop'),('Schloss Mirabell',47.8055,13.0419,'tour'),('Festspielhaus',47.7986,13.0421,'tour'),('Kongresshaus',47.8063,13.0438,'fair'),('Rudolfskai',47.7998,13.0472,'night'),('Linzer Gasse',47.8030,13.0470,'shop')]}
NAMES={'hamburg':'Hamburg','berlin':'Berlin','muenchen':'München','koeln':'Köln','frankfurt':'Frankfurt','duesseldorf':'Düsseldorf','stuttgart':'Stuttgart','wien':'Wien','salzburg':'Salzburg'}
R=1600
os.makedirs('game/assets/cities',exist_ok=True)
def run(c):
    la0,lo0=C[c]; kx=111320*math.cos(math.radians(la0)); ky=111200
    P=lambda a:np.c_[(a[:,0]-lo0)*kx,-(a[:,1]-la0)*ky]   # x east, z south
    B=box(-R,-R,R,R); rnd=random.Random(7)
    def rd(t): return pq.read_table(f'data/{c}_{t}.parquet').to_pylist()
    def geo(r): return shapely.transform(wkb.loads(r['geometry']),P)
    pool=[]; 
    def put(co):
        a=np.round(np.asarray(co)[:,:2]*10).astype(int); pool.append(a.reshape(-1)); return len(a)
    polys=lambda g:[p for p in (g.geoms if hasattr(g,'geoms') else [g]) if p.geom_type=='Polygon' and p.area>1]
    raw=[]
    for r in rd('building'):
        g=geo(r)
        for p in polys(g):
            if p.area<35 or not B.contains(p.centroid): continue
            if r['subtype']=='outbuilding' and p.area<80: continue
            h=r['height'] or (r['num_floors'] and r['num_floors']*3.3+1.5)
            raw.append([p.simplify(.6),h,r['num_floors'],r['class'],(r['names'] or {}).get('primary')])
    known=[(x[0].centroid.x,x[0].centroid.y,x[1]) for x in raw if x[1]]
    K=np.array(known)
    for x in raw:
        if not x[1]:
            q=x[0].centroid; d=(K[:,0]-q.x)**2+(K[:,1]-q.y)**2; i=np.argpartition(d,5)[:5]; x[1]=float(np.median(K[i,2]))*(rnd.uniform(.85,1.1)) if x[0].area>90 else rnd.uniform(4,9)
        x[1]=min(max(x[1],3),370)
    # roads
    W={'motorway':16,'trunk':15,'primary':14,'secondary':12,'tertiary':10,'residential':7.5,'unclassified':7.5,'living_street':6.5,'pedestrian':6,'service':4}
    roads=[];edges=[];named=[]
    nid={};npos=[]
    for r in rd('segment'):
        k=r['class']; g=geo(r)
        if r['subtype']=='rail':
            if k in('standard_gauge','light_rail') and not any(f and 'is_tunnel' in (f.get('values') or []) for f in (r['road_flags'] or [])):
                gg=g.intersection(B)
                for l in getattr(gg,'geoms',[gg]):
                    if l.geom_type=='LineString' and l.length>5: roads.append((l.simplify(1),-1))
            continue
        if k not in W: continue
        if any(f and 'is_tunnel' in (f.get('values') or []) for f in (r['road_flags'] or [])) and k!='primary': continue
        nm=(r['names'] or {}).get('primary')
        gg=g.intersection(B)
        for l in getattr(gg,'geoms',[gg]):
            if l.geom_type=='LineString' and l.length>3: roads.append((l.simplify(.8),W[k])); nm and k!='service' and named.append((l,nm,W[k]))
        if k in('service','pedestrian') : continue
        cs=sorted({(x['at'],x['connector_id']) for x in r['connectors']})
        for (a,i),(b,j) in zip(cs,cs[1:]):
            s=shapely.ops.substring(g,a,b,normalized=True) if True else None
            if s.geom_type!='LineString' or not B.contains(s): continue
            for q,pt in((i,s.coords[0]),(j,s.coords[-1])):
                if q not in nid: nid[q]=len(npos); npos.append(pt)
            if nid[i]!=nid[j]: edges.append((nid[i],nid[j],s.simplify(1),nm))
    adj=defaultdict(list)
    for e in edges: adj[e[0]].append(e[1]);adj[e[1]].append(e[0])
    seen={};comp=[]
    for s in range(len(npos)):
        if s in seen: continue
        st=[s];seen[s]=len(comp);n=0
        while st:
            u=st.pop();n+=1
            for v in adj[u]:
                if v not in seen: seen[v]=len(comp);st.append(v)
        comp.append(n)
    big=comp.index(max(comp)); edges=[e for e in edges if seen[e[0]]==big]
    # contract degree-2 nodes
    inc=defaultdict(dict);E={}
    for n,e in enumerate(edges): E[n]=[e[0],e[1],[tuple(p) for p in e[2].coords],e[3]]; inc[e[0]][n]=1;inc[e[1]][n]=1
    for u in list(inc):
        k=list(inc[u])
        if len(k)==2 and k[0]!=k[1]:
            a,b=E[k[0]],E[k[1]]
            if a[0]==a[1] or b[0]==b[1]: continue
            pa=a[2] if a[1]==u else a[2][::-1]; oa=a[0] if a[1]==u else a[1]
            pb=b[2] if b[0]==u else b[2][::-1]; ob=b[1] if b[0]==u else b[0]
            if oa==ob: continue
            E[k[0]]=[oa,ob,pa+pb[1:],a[3] or b[3]]; del E[k[1]]
            del inc[ob][k[1]]; inc[ob][k[0]]=1; inc[u]={}
    # water, green
    water=[];green=[]
    for t in('water','land_use'):
        for r in rd(t):
            if t=='land_use' and r['class'] not in('park','grass','garden','village_green','cemetery','grave_yard','pitch','meadow','recreation_ground','dog_park','allotments'): continue
            if t=='water' and r['subtype'] in('human_made',): continue
            g=geo(r)
            if 'Polygon' not in g.geom_type: continue
            for p in polys(shapely.make_valid(g).intersection(B)):
                if p.area<(150 if t=='land_use' else 60): continue
                (water if t=='water' else green).append(p.simplify(1.2))
    # sites
    pois=[(n,(lo-lo0)*kx,-(la-la0)*ky,t) for n,la,lo,t in POI[c]]
    nt=STRtree([n[0] for n in named]); off=np.array([(x[0].centroid.x,x[0].centroid.y) for x in raw if x[3] in('office','commercial')])
    cand=[]
    for i,(p,h,f,cl,nm) in enumerate(raw):
        if nm or cl not in('apartments','office','commercial','residential',None): continue
        if not 260<p.area<1500 or not 11<h<32: continue
        q=p.centroid
        if max(abs(q.x),abs(q.y))>1350 or p.area/p.minimum_rotated_rectangle.area<.72: continue
        j=nt.nearest(p); 
        if named[j][0].distance(p)>22 or named[j][2]<7: continue
        cand.append((i,q.x,q.y,named[j][1],p.area,f or round((h-1)/3.3)))
    dist=lambda s,t:min([math.hypot(s[1]-x,s[2]-y) for _,x,y,k in pois if k in t] or [2500])
    sites=[];rnd.shuffle(cand);used=set()
    wantsize=[(260,380),(260,380),(300,480),(300,480),(400,650),(400,650),(500,800),(600,1000),(700,1200),(850,1500),(300,600),(260,420)]
    for lo,hi in wantsize:
        best=None
        for s in cand:
            if not lo<=s[4]<=hi or s[3] in used: continue
            md=min([math.hypot(s[1]-t[1],s[2]-t[2]) for t in sites] or [900])
            if md<260: continue
            sc=min(md,900)/900+math.exp(-dist(s,('tour','transit','fair','night','shop'))/500)
            if not best or sc>best[0]: best=(sc,s)
        if best: sites.append(best[1]); used.add(best[1][3])
    S=[]
    for s in sites:
        n5=lambda d,k:round(100*math.exp(-d/k))
        S.append(dict(b=s[0],x=round(s[1]),z=round(s[2]),street=s[3],area=round(s[4]),floors=int(min(max(s[5],3),9)),
          near=min(pois,key=lambda p:math.hypot(p[1]-s[1],p[2]-s[2]))[0],
          loc=dict(tour=n5(dist(s,('tour',)),700),transit=n5(dist(s,('transit',)),800),fair=n5(dist(s,('fair','shop')),800),night=n5(dist(s,('night',)),700),biz=min(100,round(len(off) and 4*np.sum((off[:,0]-s[1])**2+(off[:,1]-s[2])**2<250**2))))))
    # labels for streets
    L={}
    for l,nm,w in named:
        if w>=10 and (nm not in L or l.length>L[nm][0]): m=l.interpolate(.5,normalized=True);a=l.interpolate(.45,normalized=True);b=l.interpolate(.55,normalized=True);L[nm]=(l.length,m.x,m.y,math.atan2(b.y-a.y,b.x-a.x))
    lab=[[k,round(v[1]),round(v[2]),round(v[3],2)] for k,v in sorted(L.items(),key=lambda q:-q[1][0])[:60]]
    H=dict(name=NAMES[c],R=R,pois=[[n,round(x),round(y),t] for n,x,y,t in pois],sites=S,labels=lab)
    H['buildings']=[[put(p.exterior.coords[:-1]),round(h)] for p,h,*_ in raw]
    H['buildings']=[v for a in H['buildings'] for v in a]
    H['roads']=[v for l,w in roads for v in (put(l.coords),w)]
    H['water']=[[put(r.coords[:-1]) for r in [p.exterior,*p.interiors]] for p in water]
    H['green']=[put(p.exterior.coords[:-1]) for p in green]
    ids={};
    for e in E.values():
        for u in e[:2]: ids.setdefault(u,len(ids))
    H['nodes']=len(ids); inv=sorted(ids,key=ids.get); put([npos[u] for u in inv])
    stn=[];H['edges']=[]
    for e in E.values():
        if e[3] and e[3] not in stn: stn.append(e[3])
        H['edges']+=[ids[e[0]],ids[e[1]],put(e[2]),stn.index(e[3]) if e[3] else -1]
    H['streets']=stn
    a=np.concatenate(pool); assert abs(a).max()<32767,abs(a).max()
    j=json.dumps(H,ensure_ascii=False,separators=(',',':')).encode(); j+=b' '*(-len(j)%4)
    open(f'game/assets/cities/{c}.bin','wb').write(struct.pack('<I',len(j))+j+a.astype('<i2').tobytes())
    print(c,'bld',len(raw),'roads',len(roads),'water',len(water),'green',len(green),'nodes',len(ids),'edges',len(E),'KB',os.path.getsize(f'game/assets/cities/{c}.bin')//1024)
    for s in S: print('  ',s['street'],s['area'],s['floors'],s['near'],s['loc'])
import shapely.ops
run(sys.argv[1])

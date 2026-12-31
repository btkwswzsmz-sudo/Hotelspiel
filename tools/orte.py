"""Sucht in jeder Stadt weitere Gebäude für Hotels (insgesamt 60). Die ersten zwölf bleiben unverändert, weil Spielstände ihre Nummer speichern.
Aufruf im Repo: python3 tools/orte.py DATENORDNER [stadt …]   (Daten: tools/fetch.py, Gebäude und Straßen)"""
import gzip, json, math, os, random, struct, sys, numpy as np, pyarrow.parquet as pq, shapely, shapely.wkb as wkb
from shapely.strtree import STRtree
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cities.py')).read(); exec(src[src.index('C={'):src.index('NAMES=')], globals())
D = sys.argv[1]; ZIEL = 60
W = {'primary': 14, 'secondary': 12, 'tertiary': 10, 'residential': 7.5, 'unclassified': 7.5, 'living_street': 6.5, 'pedestrian': 6}
def run(c):
    la0, lo0 = C[c]; kx = 111320 * math.cos(math.radians(la0)); ky = 111200; P = lambda a: np.c_[(a[:, 0] - lo0) * kx, -(a[:, 1] - la0) * ky]
    f = f'assets/cities/{c}.bin'; b = open(f, 'rb').read(); gz = b[:2] == b'\x1f\x8b'; b = gzip.decompress(b) if gz else b; n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n]); pool = np.frombuffer(b[4 + n:], '<i2') / 10
    alt = H['sites'][:12]; B = H['buildings']; i = 0; cen = []
    for k in range(0, len(B), 2): m = B[k] * 2; q = pool[i:i + m].reshape(-1, 2); i += m; p = shapely.Polygon(q); cen.append((p.centroid.x, p.centroid.y, p.area, B[k + 1]))
    cen = np.array(cen); geo = lambda r: shapely.transform(wkb.loads(r['geometry']), P); rnd = random.Random(11)
    named = []
    for r in pq.read_table(f'{D}/{c}_segment.parquet').to_pylist():
        nm = (r['names'] or {}).get('primary')
        if r['subtype'] == 'road' and nm and r['class'] in W and not any(w in nm.lower() for w in ('tunnel', 'brücke', 'steg', 'passage')): named.append((geo(r), nm, W[r['class']]))
    nt = STRtree([x[0] for x in named]); pois = [(n, (lo - lo0) * kx, -(la - la0) * ky, t) for n, la, lo, t in POI[c]]; cand = []; off = []
    for r in pq.read_table(f'{D}/{c}_building.parquet').to_pylist():
        g = geo(r)
        for p in (g.geoms if hasattr(g, 'geoms') else [g]):
            if p.geom_type != 'Polygon': continue
            q = p.centroid
            if r['class'] in ('office', 'commercial') and p.area > 35: off.append((q.x, q.y))
            if (r['names'] or {}).get('primary') or r['subtype'] in ('education', 'religious', 'medical', 'civic', 'military', 'transportation', 'industrial', 'entertainment') or r['class'] not in ('apartments', 'office', 'commercial', 'residential', 'retail', None): continue
            if not 240 < p.area < 1700 or max(abs(q.x), abs(q.y)) > 1400 or p.area / p.minimum_rotated_rectangle.area < .62: continue
            d = np.hypot(cen[:, 0] - q.x, cen[:, 1] - q.y); j = int(d.argmin())
            if d[j] > 2 or abs(cen[j, 2] / p.area - 1) > .1 or not 10 < cen[j, 3] < 34: continue
            L = sorted((named[k][0].distance(p), named[k][1], named[k][2]) for k in nt.query(p.buffer(70)))
            if not L or L[0][0] > 24 or L[0][2] < 6: continue
            quer = next((x[1] for x in L if x[1] != L[0][1] and x[0] < 60), None); cand.append((j, q.x, q.y, L[0][1], p.area, r['num_floors'] or round((cen[j, 3] - 1) / 3.3), quer))
    off = np.array(off or [(9e9, 9e9)]); dist = lambda x, y, t: min([math.hypot(x - a, y - b) for _, a, b, k in pois if k in t] or [2500]); S = list(alt); weg = {s['b'] for s in S}; namen = {s['street'] for s in S}; rnd.shuffle(cand)
    G = [(240, 420), (240, 420), (300, 520), (400, 700), (400, 700), (550, 950), (800, 1700)]; t = 0; ab = 230
    while len(S) < ZIEL and ab > 45:
        lo, hi = G[t % len(G)]; t += 1; best = None
        for s in cand:
            if s[0] in weg or not lo <= s[4] <= hi: continue
            name = s[3] if s[3] not in namen else f'{s[3]}, Ecke {s[6]}' if s[6] else None
            if not name or name in namen: continue
            md = min(math.hypot(s[1] - q['x'], s[2] - q['z']) for q in S)
            if md < ab: continue
            sc = min(md, 420) / 420 + .5 * math.exp(-dist(s[1], s[2], ('tour', 'transit', 'fair', 'night', 'shop')) / 500) + (.35 if s[3] not in namen else 0) + rnd.random() * .25
            if not best or sc > best[0]: best = (sc, s, name)
        if not best: ab -= 6; continue
        s, name = best[1:]; x, y = s[1:3]; n5 = lambda d, k: round(100 * math.exp(-d / k)); weg.add(s[0]); namen.add(name)
        S.append(dict(b=s[0], x=round(x), z=round(y), street=name, area=round(s[4]), floors=int(min(max(s[5], 3), 9)), near=min(pois, key=lambda p: math.hypot(p[1] - x, p[2] - y))[0],
            loc=dict(tour=n5(dist(x, y, ('tour',)), 700), transit=n5(dist(x, y, ('transit',)), 800), fair=n5(dist(x, y, ('fair', 'shop')), 800), night=n5(dist(x, y, ('night',)), 700), biz=int(min(100, round(4 * np.sum(np.hypot(off[:, 0] - x, off[:, 1] - y) < 250)))))))
    assert S[:12] == alt; H['sites'] = S; j = json.dumps(H, ensure_ascii=False, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    raus = struct.pack('<I', len(j)) + j + b[4 + n:]; open(f, 'wb').write(gzip.compress(raus, 9, mtime=0) if gz else raus); dd = [min(math.hypot(a['x'] - q['x'], a['z'] - q['z']) for q in S if q is not a) for a in S]
    print(c, len(S), 'Häuser aus', len(cand), 'kleinster Abstand', round(min(dd)), 'Fläche', min(s['area'] for s in S), max(s['area'] for s in S), 'Etagen', sorted({s['floors'] for s in S}), 'Ecken', sum('Ecke' in s['street'] for s in S), '|', '; '.join(s['street'] for s in S[12:20]), flush=True)
for c in sys.argv[2:] or C: run(c)

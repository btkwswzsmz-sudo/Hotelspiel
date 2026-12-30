import pyarrow.fs as fs, pyarrow.dataset as ds, pyarrow.compute as pc, pyarrow.parquet as pq, sys, time
C={'hamburg':(53.5525,9.9950),'berlin':(52.5170,13.3950),'muenchen':(48.1385,11.5700),'koeln':(50.9400,6.9620),
'frankfurt':(50.1125,8.6725),'duesseldorf':(51.2255,6.7790),'stuttgart':(48.7790,9.1780),'wien':(48.2070,16.3695),'salzburg':(47.8030,13.0440)}
s3=fs.S3FileSystem(anonymous=True,region='us-west-2')
R='overturemaps-us-west-2/release/2026-12-16.0/'
T={'building':('buildings',['id','geometry','bbox','height','num_floors','class','subtype','names']),
'segment':('transportation',['id','geometry','bbox','class','subtype','names','connectors','access_restrictions','road_flags']),
'water':('base',['geometry','bbox','class','subtype','names']),
'land_use':('base',['geometry','bbox','class','subtype','names']),
'infrastructure':None}
for t,(th,cols) in [(k,v) for k,v in T.items() if v]:
    t0=time.time()
    d=ds.dataset(R+f'theme={th}/type={t}/',filesystem=s3,format='parquet')
    cols=[c for c in cols if c in d.schema.names]
    for c,(la,lo) in C.items():
        if len(sys.argv)>1 and c not in sys.argv[1:]: continue
        dy=1700/111200; dx=1700/(111200*__import__('math').cos(la*3.14159/180))
        f=(pc.field('bbox','xmin')<lo+dx)&(pc.field('bbox','xmax')>lo-dx)&(pc.field('bbox','ymin')<la+dy)&(pc.field('bbox','ymax')>la-dy)
        tb=d.to_table(columns=cols,filter=f)
        pq.write_table(tb,f'data/{c}_{t}.parquet'); print(t,c,tb.num_rows,round(time.time()-t0),flush=True)

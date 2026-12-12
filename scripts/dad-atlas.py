# Dad's texture, cleaned up and at four times the detail (docs/3d-models.md, "A cleaner texture"). Run once, on
# Tripo's own texture and UVs; the files it wrote are the source now, so it's here as the record of how they were made
# (to run it again, take art/source/models/dad/ from before this script's commit):
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/dad-atlas.py
#
# then scripts/export-model.py and scripts/dad-texture.mjs as usual.
#
# Tripo's texture was 1024 px cut into about a thousand scraps (his face alone in 140), his eyes 85 px across, with
# fuzzy, wobbly edges between colors and a pale halo along them. Three steps:
#
#   1. New UVs: every piece is cut in two along its outline as seen from the front (a front and a back), so his face is
#      one island. Eyes, face, brows and horn get more texels than the rest; the sleeves (one flat yellow) fewer.
#   2. The old texture is baked onto the new UVs at 4096 px.
#   3. The picture is cleaned: faint blotches are flattened (edges kept), then every hard edge between two colors is
#      drawn again as a clean line: each region's own color is carried up to the edge from its calm inside, so the blur
#      and the halo go. Colors that fade into each other (the blush, the muzzle, shading) count as one region and are
#      left soft. Halved to 2048 px, which smooths the new edges, and bled outward past the islands for the mipmaps.
#
# Writes art/source/models/dad/dad-rig.blend (the UVs only) and dad-texture.png.
import bpy, bmesh, math, os
import numpy as np

repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
blend = os.path.join(repo, 'art/source/models/dad/dad-rig.blend')
texture = os.path.join(repo, 'art/source/models/dad/dad-texture.png')
# Blotches fainter than KAPPA are flattened. An edge is hard when the color changes faster than G0..G1 a pixel (of
# 4096); its zone is that grown by DIL. K palette colors; a pixel further than RES from the line between the two
# regions it lies between is a detail of its own (a nostril) and is left as painted. SMOOTH rounds the edges' wobble.
KAPPA = 0.03; G0, G1 = 0.004, 0.009; K = 20; RES = 0.07; DIL = 20; SMOOTH = 5.0

bpy.ops.wm.open_mainfile(filepath=blend, load_ui=False)
if any('atlas' in me.uv_layers for me in bpy.data.meshes):
    raise SystemExit('this file already has an atlas layer')
WEIGHT={'eye_L':3.2,'eye_R':3.2,'face_mesh':1.9,'brow_L':2.2,'brow_R':2.2,'horn':1.3,'hair_mesh':1.0,'head_bald':1.0,
        'sleeveL_mesh':0.35,'sleeveR_mesh':0.35}
objs=[o for o in bpy.data.objects if o.type=='MESH' and o.data.uv_layers]
for o in bpy.data.objects: o.hide_set(False); o.hide_viewport=False
bpy.ops.object.select_all(action='DESELECT')
for o in objs:
    me=o.data
    if 'atlas' in me.uv_layers: me.uv_layers.remove(me.uv_layers['atlas'])
    me.uv_layers.new(name='atlas', do_init=True)
    me.uv_layers.active=me.uv_layers['atlas']
    for p in me.polygons:
        p.hide=False; p.select=True
    if o.name=='head_bald':
        si=[i for i,m in enumerate(me.materials) if m.name=='scalp'][0]
        for p in me.polygons:
            if p.material_index==si: p.select=False; p.hide=True
    o.select_set(True)
bpy.context.view_layer.objects.active=objs[0]
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_mode(type='FACE')
bpy.ops.object.mode_set(mode='OBJECT')
for o in objs:
    me=o.data
    bm=bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table()
    R=o.matrix_world.to_3x3()
    cls=[1 if (R@f.normal).y<0 else 0 for f in bm.faces]
    for it in range(12):
        nc=list(cls)
        for f in bm.faces:
            ns=[g.index for e in f.edges for g in e.link_faces if g is not f]
            if ns:
                s_=sum(cls[i] for i in ns)
                if s_*2>len(ns): nc[f.index]=1
                elif s_*2<len(ns): nc[f.index]=0
        cls=nc
    for e in bm.edges:
        lf=e.link_faces
        e.seam = len(lf)==2 and cls[lf[0].index]!=cls[lf[1].index]
    bm.to_mesh(me); bm.free()
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.uv.unwrap(method='MINIMUM_STRETCH', margin=0.0)
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.average_islands_scale()
bpy.ops.object.mode_set(mode='OBJECT')
for o in objs:
    w=WEIGHT.get(o.name,1.0)
    uv=o.data.uv_layers['atlas'].data
    arr=np.empty(len(uv)*2,dtype=np.float32); uv.foreach_get('uv',arr); arr*=w; uv.foreach_set('uv',arr)
    if o.name=='head_bald':
        me=o.data
        for p in me.polygons:
            if p.hide:
                for li in p.loop_indices: uv[li].uv=(0.001,0.001)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True, margin_method='FRACTION', margin=0.004, shape_method='CONCAVE')
bpy.ops.mesh.reveal()
bpy.ops.object.mode_set(mode='OBJECT')
# bake
sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=1; sc.cycles.device='CPU'
SIZE=4096
target=bpy.data.images.new('bake',SIZE,SIZE,alpha=True); target.generated_color=(0,0,0,0)
pix=np.zeros(SIZE*SIZE*4,dtype=np.float32); target.pixels.foreach_set(pix)
for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt=m.node_tree
    o=[n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'][0]
    t=[n for n in nt.nodes if n.type=='TEX_IMAGE']
    if t:
        uvn=nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map='UVMap'
        nt.links.new(uvn.outputs['UV'], t[0].inputs['Vector']); t[0].interpolation='Cubic'
        em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(t[0].outputs['Color'], em.inputs['Color'])
        nt.links.new(em.outputs[0], o.inputs['Surface'])
    tn=nt.nodes.new('ShaderNodeTexImage'); tn.image=target
    for n in nt.nodes: n.select=False
    tn.select=True; nt.nodes.active=tn
sc.render.bake.use_clear=False; sc.render.bake.margin=0
for o in objs:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
    bpy.ops.object.bake(type='EMIT')
bpy.ops.object.select_all(action='DESELECT')
W = H = SIZE
px = np.empty(W * H * 4, dtype=np.float32); target.pixels.foreach_get(px); px = px.reshape(H, W, 4)
rgb = px[..., :3].copy(); cov = px[..., 3] > 0.5; del px
uvs = {}
for o in objs:
    arr = np.empty(len(o.data.loops) * 2, dtype=np.float32); o.data.uv_layers['atlas'].data.foreach_get('uv', arr); uvs[o.data.name] = arr

# The file as it was, with only the UVs changed (the bake's nodes and seams are not kept).
bpy.ops.wm.open_mainfile(filepath=blend, load_ui=False)
for name, arr in uvs.items():
    bpy.data.meshes[name].uv_layers['UVMap'].data.foreach_set('uv', arr)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_mainfile()

shift = np.roll
def fill(c,m):
    if m.all() or c.shape[0]<2: return c
    h,w=c.shape[:2]
    cm=(c*m[...,None]).reshape(h//2,2,w//2,2,3).sum((1,3)); mm_=m.reshape(h//2,2,w//2,2).sum((1,3))
    lo=fill(cm/np.maximum(mm_,1)[...,None],mm_>0)
    return np.where(m[...,None],c,np.repeat(np.repeat(lo,2,0),2,1))
def gauss(x,s):
    r=int(3*s+.5); k=np.exp(-np.arange(-r,r+1)**2/(2*s*s)).astype(np.float32); k/=k.sum()
    for ax in (0,1):
        y=np.zeros_like(x)
        for i,w in enumerate(k): y+=w*shift(x,i-r,ax)
        x=y
    return x
def dilate(x,r):
    for ax in (0,1):
        y=x.copy()
        for d in range(1,r+1):
            np.maximum(y,shift(x,d,ax),out=y); np.maximum(y,shift(x,-d,ax),out=y)
        x=y
    return x
I=fill(rgb,cov); del rgb
for it in range(40):
    acc=np.zeros_like(I)
    for ax in (0,1):
        for d in (1,-1):
            df=shift(I,d,ax)-I
            acc+=np.exp(-((np.abs(df).max(2,keepdims=True))/KAPPA)**2)*df
    I+=0.2*acc
del acc,df
B=gauss(I,2.0)
g=np.sqrt(((shift(B,-1,1)-shift(B,1,1))/2)**2+((shift(B,-1,0)-shift(B,1,0))/2)**2).max(2); del B
g=dilate(g,DIL)
t=np.clip((g-G0)/(G1-G0),0,1); gate=t*t*(3-2*t); del t,g
calm=cov&(gate<0.5)
# palette from the calm pixels
rng=np.random.default_rng(7)
ys,xs=np.nonzero(calm); pick=rng.choice(len(ys),min(300000,len(ys)),replace=False)
smp=I[ys[pick],xs[pick]]
cen=smp[rng.choice(len(smp),1)]
for i in range(K-1):  # farthest-point start
    d=((smp[:,None,:]-cen[None])**2).sum(2).min(1); cen=np.vstack([cen,smp[d.argmax()][None]])
for it in range(20):
    lab=((smp[:,None,:]-cen[None])**2).sum(2).argmin(1)
    for k in range(K):
        if (lab==k).any(): cen[k]=smp[lab==k].mean(0)
L=np.empty((H,W),dtype=np.int16)
for y0 in range(0,H,256):
    L[y0:y0+256]=((I[y0:y0+256,:,None,:]-cen[None,None])**2).sum(3).argmin(2)
size=np.array([(calm&(L==k)).sum() for k in range(K)])
adj=np.zeros((K,K))
for ax in (0,1):
    L2=shift(L,1,ax); ok=calm&shift(calm,1,ax)&(L!=L2)
    np.add.at(adj,(L[ok],L2[ok]),1)
adj=adj+adj.T
par=list(range(K))
def find(i):
    while par[i]!=i: i=par[i]
    return i
for i in range(K):
    for j in range(i):
        if size[i] and size[j] and adj[i,j]>4*np.sqrt(min(size[i],size[j])): par[find(i)]=find(j)
roots=sorted({find(i) for i in range(K) if size[i]})
for r in roots:
    print('region', [''.join('%02X' % int(v * 255) for v in cen[i]) for i in range(K) if find(i) == r and size[i]])
sup=np.array([roots.index(find(i)) if size[i] else -1 for i in range(K)])[L]
d1=np.full((H,W),9,np.float32); d2=d1.copy(); c1=I.copy(); c2=I.copy(); k1=np.full((H,W),-1,np.int16)
def field(k):
    m=calm&(sup==k)
    if m.sum()<200: return None,None
    C=fill(I,m); C=np.where(m[...,None],C,gauss(C,3.0))
    return C,m
for k in range(len(roots)):
    C,m=field(k)
    if C is None: continue
    pres=gauss(m.astype(np.float32),24.0)>0.05
    d=np.sqrt(((I-C)**2).sum(2)); d[~pres]=9
    b1=d<d1; b2=(~b1)&(d<d2)
    d2=np.where(b1,d1,np.where(b2,d,d2)); c2=np.where(b1[...,None],c1,np.where(b2[...,None],C,c2))
    d1=np.where(b1,d,d1); c1=np.where(b1[...,None],C,c1); k1[b1]=k
    del C,d,pres,m
# smooth the label map (wobbly edges), then take each region's own color field
best=np.zeros((H,W),np.float32); c1s=c1.copy()
for k in range(len(roots)):
    if not (k1==k).any(): continue
    s_=gauss((k1==k).astype(np.float32),SMOOTH)
    b=s_>best
    if b.any():
        C,m=field(k); best=np.where(b,s_,best); c1s=np.where(b[...,None],C,c1s); del C,m
v=c2-c1; vv=np.maximum((v*v).sum(2),1e-6)
tt=np.clip(((I-c1)*v).sum(2)/vv,0,1)*(d2<9)
res=np.sqrt(((I-(c1+tt[...,None]*v))**2).sum(2)); res[d1>=9]=9
ex=1-np.clip((res-RES)/(RES*0.5),0,1)
w=(gate*ex)[...,None]
out=I+w*(c1s-I)
out=gauss(out,0.6)
def down(x): h,w_=x.shape[:2]; return x.reshape(h//2,2,w_//2,2,-1).mean((1,3))
O=fill(down(out),down(cov[...,None].astype(np.float32))[...,0]>0.01)
res_ = np.ones((H // 2, W // 2, 4), dtype=np.float32); res_[..., :3] = np.clip(O, 0, 1)
o = bpy.data.images.new('out', W // 2, H // 2, alpha=False); o.pixels.foreach_set(res_.ravel())
o.filepath_raw = texture; o.file_format = 'PNG'; o.save()
print('wrote', os.path.relpath(blend, repo), 'and', os.path.relpath(texture, repo))

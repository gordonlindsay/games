"""Makes the proof's one player: python build.py <anny data/mpfb2> <ara3d-data assets> <work folder> <out folder>
Kit first, three runs that can go side by side:  python build.py ... shirt | shorts | feet
Then:                                            python build.py ... man"""
import gzip, hashlib, io, json, os, struct, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh
import numpy as np
from PIL import Image
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from kit import *
from mh import MH

ANNY, ARA, WORK, OUT, WHAT = sys.argv[1:6]
TALL = 1.8                                                   # the game's man is 1.8 m tall and is scaled from there
MEDIUM = dict(g='male', muscle=.75, ideal=.7, extra={'torso/torso-vshape-incr':.25, 'neck/measure-neck-circ-incr':.35})
BUILDS = {
    'medium.m':MEDIUM,
    'slim.m':dict(g='male', muscle=.42, weight=-.22, ideal=.7, extra={'torso/torso-vshape-incr':.2, 'neck/measure-neck-circ-incr':.15}),
    'stocky.m':dict(g='male', muscle=1.0, weight=.52, ideal=.45, extra={'neck/measure-neck-circ-incr':.7}),
    'medium.f':dict(g='female', muscle=.72, weight=0, ideal=.6),
    'slim.f':dict(g='female', muscle=.5, weight=-.25, ideal=.6),
    'stocky.f':dict(g='female', muscle=.9, weight=.5, ideal=.4),
}
BONES = ['pelvis', 'spine1', 'spine2', 'spine3', 'neck', 'head'] + [b + s for s in 'RL' for b in ('clav', 'arm', 'fore', 'twist', 'hand', 'finga', 'fingb', 'thua', 'thub', 'thigh', 'calf', 'foot', 'toe')]
RIG = {'Root':'pelvis', 'pelvis':'pelvis', 'spine_01':'spine1', 'spine_02':'spine2', 'spine_03':'spine3', 'neck_01':'neck', 'head':'head'}
for s, S in (('r', 'R'), ('l', 'L')):
    RIG.update({f'clavicle_{s}':'clav' + S, f'upperarm_{s}':'arm' + S, f'lowerarm_{s}':'fore' + S, f'hand_{s}':'hand' + S, f'thumb_01_{s}':'thua' + S, f'thumb_02_{s}':'thub' + S, f'thumb_03_{s}':'thub' + S,
        f'thigh_{s}':'thigh' + S, f'calf_{s}':'calf' + S, f'foot_{s}':'foot' + S, f'ball_{s}':'toe' + S})
    for f in ('index', 'middle', 'ring', 'pinky'): RIG.update({f'{f}_01_{s}':'finga' + S, f'{f}_02_{s}':'fingb' + S, f'{f}_03_{s}':'fingb' + S})
PARTS = ['skin', 'shirt', 'collar', 'shorts', 'sock', 'boot', 'eye']
SIZE = 1024
RECT = {'head':(0, 0, .5, .5), 'shirt':(.5, 0, 1, .5), 'arms':(0, .5, .375, 1), 'shorts':(.375, .5, .75, .875), 'legs':(.75, .5, 1, .75), 'socks':(.75, .75, 1, 1), 'boots':(.375, .875, .625, 1), 'collar':(.625, .875, .75, 1)}

bpy.ops.wm.read_factory_settings(use_empty=True)
mh = MH(ANNY)
def body_of(name):
    v = mh.body(**BUILDS[name]); return to_game(v), {k:[to_game(e) for e in q] for k, q in mh.joints(v).items() if q[0] is not None and q[1] is not None}
G, J = body_of('medium.m')

if WHAT != 'man':
    K = make(G, mh.faces, mh.group, J, WHAT)
    d = {}
    for k, o in K.items():
        if k in ('solid', 'bodyc'): continue
        modifier(o, 'TRIANGULATE'); apply(o); d[k + '|v'] = verts(o); d[k + '|f'] = np.array([list(p.vertices) for p in o.data.polygons])
    np.savez(os.path.join(WORK, f'kit_{WHAT}.npz'), **d); sys.exit()

hi = {}
for w in ('shirt', 'shorts', 'feet'):
    z = np.load(os.path.join(WORK, f'kit_{w}.npz'))
    for k in {q.split('|')[0] for q in z}: hi[k] = mesh_obj(k, z[k + '|v'], z[k + '|f'])
pel = J['pelvis'][0][2]; hem = pel - .055
cut(hi['shirt'], (0, 0, hem), (0, 0, -1))
cut(hi['shorts'], (0, 0, hem + .045), (0, 0, 1))
clear_of(hi['shirt'], tree(hi['shorts']), .005, .03)
bvhkit = {k:tree(o) for k, o in hi.items()}

# ---- the skin that shows
F = [f for f, g in zip(mh.faces, mh.group) if g == 'body']; FU = [u for u, g in zip(mh.fuv, mh.group) if g == 'body']
neck = J['neck_01'][0]
def along(p, k): a, b = J[k]; return np.dot(p - a, b - a)/np.dot(b - a, b - a)
def region(c):
    s = '_r' if c[0] > 0 else '_l'
    if c[2] > neck[2] - .045 and abs(c[0]) < .12: return 'head'
    if abs(c[0]) > .24 and c[2] > .75 and along(c, 'upperarm' + s) > .42: return 'arms'
    if c[2] < pel and along(c, 'thigh' + s) > .38 and along(c, 'calf' + s) < .19: return 'legs'
# the inside of the mouth and what no light reaches is left out
bodytree = BVHTree.FromPolygons([Vector(p) for p in G], F)
rng = np.random.default_rng(7); DIRS = rng.normal(size=(96, 3)); DIRS /= np.linalg.norm(DIRS, axis=1)[:, None]
def sky(trees, p, n, reach=1.0, away=.003):                  # how much of the sky a corner sees
    n = n/(np.linalg.norm(n) + 1e-9); o = Vector(p + n*away); got = tot = 0.
    for d in DIRS:
        k = float(d @ n)
        if k <= .05: continue
        tot += k; hit = any(t.ray_cast(o, Vector(d), reach)[0] is not None for t in trees)
        got += 0 if hit else k
    return got/tot
skin = {}
for f, u in zip(F, FU):
    c = G[f].mean(0); r = region(c)
    if not r: continue
    if r == 'head':
        n = np.cross(G[f[1]] - G[f[0]], G[f[2]] - G[f[0]])
        if c[1] > .02 and sky([bodytree], c, n, .5) < .012: continue
    skin.setdefault(r, []).append((f, u))
def with_uv(name, fu, v, uv):
    ids = sorted({i for f, _ in fu for i in f}); at = {i:n for n, i in enumerate(ids)}
    o = mesh_obj(name, v[ids], [[at[i] for i in f] for f, _ in fu]); l = o.data.uv_layers.new(name='mh')
    l.data.foreach_set('uv', np.array([uv[i] for _, u in fu for i in u]).ravel()); return o

def decimate(o, tris, heavy=None):
    modifier(o, 'TRIANGULATE'); apply(o); n = len(o.data.polygons)
    if n > tris:
        m = modifier(o, 'DECIMATE', ratio=tris/n)
        if heavy is not None:
            g = o.vertex_groups.new(name='h')
            for i, w in enumerate(heavy(verts(o))): g.add([i], float(w), 'REPLACE')
            m.vertex_group = 'h'; m.invert_vertex_group = True; m.vertex_group_factor = 1.0
        apply(o); o.vertex_groups.clear()
def unwrap(o, angle=1.15):
    for x in bpy.context.view_layer.objects: x.select_set(False)
    bpy.context.view_layer.objects.active = o; o.select_set(True)
    if 'uv' not in o.data.uv_layers: o.data.uv_layers.new(name='uv')
    o.data.uv_layers.active = o.data.uv_layers['uv']
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=angle, island_margin=.012, scale_to_bounds=True); bpy.ops.object.mode_set(mode='OBJECT')

face_y = G[mh.span('body')][:, 1]
heavy_head = lambda a: np.clip((a[:, 1] - .03)/.05, 0, 1)*np.clip(1 - np.abs(a[:, 0])/.075, .25, 1)*np.clip((a[:, 2] - 1.48)/.03, 0, 1)
heavy_hand = lambda a: np.clip((np.abs(a[:, 0]) - .47)/.03, 0, 1)*.8
lo = {}
lo['head'] = with_uv('head', skin['head'], G, mh.uv); decimate(lo['head'], 1900, heavy_head)
lo['arms'] = with_uv('arms', skin['arms'], G, mh.uv); decimate(lo['arms'], 1500, heavy_hand)
lo['legs'] = with_uv('legs', skin['legs'], G, mh.uv); decimate(lo['legs'], 260)
def copy(k): o = hi[k].copy(); o.data = hi[k].data.copy(); bpy.context.scene.collection.objects.link(o); return o
def join(name, ks):
    v, f, n = [], [], 0
    for k in ks: a = verts(hi[k]); v.append(a); f += [[i + n for i in p.vertices] for p in hi[k].data.polygons]; n += len(a)
    return mesh_obj(name, np.concatenate(v), f)
lo['shirt'] = copy('shirt'); decimate(lo['shirt'], 1300)
lo['shorts'] = copy('shorts'); decimate(lo['shorts'], 520)
lo['socks'] = join('socks', ['sock_r', 'sock_l']); decimate(lo['socks'], 340)
lo['boots'] = join('boots', ['boot_r', 'boot_l']); decimate(lo['boots'], 420)
lo['collar'] = copy('collar'); decimate(lo['collar'], 200)
for k in lo:
    if k != 'head': unwrap(lo[k])

# ---- one list of corners
suit = [f for f, g in zip(mh.faces, mh.group) if g == 'helper-tights']; tri = lambda fs: np.array([t for f in fs for t in ([f[0], f[1], f[2]], [f[0], f[2], f[3]])[:len(f) - 2]])
suitT, bodyT = tri(suit), tri(F); sm = part('solid2', G, suit)
treeOf = {'suit':(BVHTree.FromPolygons([Vector(p) for p in G], suitT.tolist()), suitT), 'body':(BVHTree.FromPolygons([Vector(p) for p in G], bodyT.tolist()), bodyT)}
bodyUV = np.array([t for u in FU for t in ([u[0], u[1], u[2]], [u[0], u[2], u[3]])[:len(u) - 2]])
def bary(p, a, b, c):
    v0, v1, v2 = b - a, c - a, p - a; d00, d01, d11, d20, d21 = v0 @ v0, v0 @ v1, v1 @ v1, v2 @ v0, v2 @ v1; k = d00*d11 - d01*d01
    if abs(k) < 1e-18: return np.array([1., 0, 0])
    y, z = (d11*d20 - d01*d21)/k, (d00*d21 - d01*d20)/k; return np.array([1 - y - z, y, z])
def frame(a, b, c):
    e = b - a; e /= np.linalg.norm(e) + 1e-12; n = np.cross(b - a, c - a); n /= np.linalg.norm(n) + 1e-12; return np.stack([e, np.cross(n, e), n])
W0 = np.zeros((len(G), len(BONES)))
for k, l in mh.w.items():
    if k in RIG:
        for i, w in l: W0[i, BONES.index(RIG[k])] += w
W0 /= np.maximum(W0.sum(1), 1e-9)[:, None]
for s, S in (('r', 'R'), ('l', 'L')):                        # the forearm turns with the hand, more and more towards the wrist
    a, b = J['lowerarm_' + s]; t = np.clip(((G - a) @ (b - a)/((b - a) @ (b - a)) - .25)/.65, 0, 1); i, j = BONES.index('fore' + S), BONES.index('twist' + S); W0[:, j] = W0[:, i]*t; W0[:, i] *= 1 - t
# cloth over a joint follows more gently than skin does
adj = [set() for _ in G]
for f in suit:
    for a, b in zip(f, f[1:] + f[:1]): adj[a].add(b); adj[b].add(a)
WS = W0.copy(); ids = [i for i in mh.span('helper-tights')]
for _ in range(5):
    n = WS.copy()
    for i in ids: n[i] = .5*WS[i] + .5*WS[list(adj[i])].mean(0)
    WS = n

P, U, part_of, base_of, tris, src, NV = [], [], [], [], [], [], []
kind = {'head':'skin', 'arms':'skin', 'legs':'skin', 'shirt':'shirt', 'shorts':'shorts', 'socks':'sock', 'boots':'boot', 'collar':'collar'}
hu = np.array([mh.uv[i] for _, u in skin['head'] for i in u]); huv0, huv1 = hu.min(0) - .004, hu.max(0) + .004
for k, o in lo.items():
    m = o.data; m.calc_loop_triangles(); a = verts(o); nn = normals(o); lay = m.uv_layers['mh' if k == 'head' else 'uv']; r = RECT[k]; seen = {}
    pad = 0 if k == 'head' else 3/SIZE
    for t in m.loop_triangles:
        q = []
        for li, vi in zip(t.loops, t.vertices):
            uv = np.array(lay.data[li].uv)
            if k == 'head': uv = (uv - huv0)/(huv1 - huv0)
            x = r[0] + pad + (r[2] - r[0] - 2*pad)*np.clip(uv[0], 0, 1); y = r[1] + pad + (r[3] - r[1] - 2*pad)*np.clip(1 - uv[1], 0, 1); key = (vi, round(x*4096), round(y*4096))
            if key not in seen:
                seen[key] = len(P); P.append(a[vi]); NV.append(nn[vi]); U.append((x, y)); part_of.append(PARTS.index(kind[k])); base_of.append('body' if kind[k] == 'skin' else 'suit'); src.append(k)
            q.append(seen[key])
        if len(set(q)) == 3: tris.append(q)
# the eyes: MakeHuman's own, the shader paints them from where each corner is round the eyeball
for side in 'rl':
    fs = [f for f, g in zip(mh.faces, mh.group) if g == f'helper-{side}-eye']; o = part('eye' + side, G, fs); decimate(o, 90); a = verts(o); c = J_eye = to_game(mh.body(**BUILDS['medium.m']))[mh.span(f'joint-{side}-eye')].mean(0); n0 = len(P)
    rad = np.linalg.norm(a - c, axis=1).max()
    for p, n in zip(a, normals(o)): P.append(p); NV.append(n); d = (p - c)/rad; U.append((.5 + d[0]*.5, .5 + d[2]*.5) if d[1] > 0 else (0, 0)); part_of.append(PARTS.index('eye')); base_of.append('eye' + side); src.append('eye')
    tris += [[n0 + i for i in p.vertices] for p in o.data.polygons]
P, U, NV, tris = np.array(P), np.array(U), np.array(NV), np.array(tris)
for i, k in enumerate(src):
    s = 'r' if P[i][0] > 0 else 'l'
    if k == 'legs': P[i] = P[i] - NV[i]*.026*np.clip((.47 - along(P[i], 'thigh_' + s))/.06, 0, 1)
    if k == 'arms': P[i] = P[i] - NV[i]*.012*np.clip((.585 - along(P[i], 'upperarm_' + s))/.06, 0, 1)
print('corners', len(P), 'triangles', len(tris))

# ---- weights, and where each corner sits on the plain body, so that any other build can be made from it
W = np.zeros((len(P), len(BONES))); bind = []
for i, (p, b) in enumerate(zip(P, base_of)):
    if b.startswith('eye'): W[i, BONES.index('head')] = 1; bind.append(None); continue
    t, T = treeOf[b]; q, n, f, d = t.find_nearest(Vector(p)); A = G[T[f]]; w = bary(np.array(q), *A); w = np.clip(w, 0, 1); w /= w.sum()
    W[i] = w @ (WS if b == 'suit' else W0)[T[f]]; bind.append((T[f], w, frame(*A) @ (p - w @ A)))
    if src[i] == 'boots':                                    # a boot does not bend like a bare foot
        s = 'R' if p[0] > 0 else 'L'; k = W[i, BONES.index('toe' + s)]; W[i] = 0; W[i, BONES.index('toe' + s)] = k; W[i, BONES.index('foot' + s)] = 1 - k
    if src[i] == 'collar':
        W[i] = 0; W[i, BONES.index('spine3')] = .8; W[i, BONES.index('neck')] = .2
# cloth: the weights run evenly from corner to corner, or a hoop would wander where he bends
ky = {}; wl = np.array([ky.setdefault((src[i],) + tuple(np.round(p*2e4).astype(int)), len(ky)) for i, p in enumerate(P)]); cn = np.bincount(wl); ed = np.unique(np.sort(np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]]), 1), axis=0); ew = np.unique(wl[ed], axis=0); dg = np.maximum(np.bincount(ew.ravel(), minlength=len(cn)), 1)
WW = np.zeros((len(cn), W.shape[1])); np.add.at(WW, wl, W); WW /= cn[:, None]; soft = np.zeros(len(cn), bool); soft[wl[[i for i, s in enumerate(src) if s in ('shirt', 'shorts')]]] = True
for _ in range(9):
    s = np.zeros_like(WW); np.add.at(s, ew[:, 0], WW[ew[:, 1]]); np.add.at(s, ew[:, 1], WW[ew[:, 0]]); WW[soft] = (.5*WW + .5*s/dg[:, None])[soft]
W = WW[wl]
top = np.argsort(-W, 1)[:, :4]; tw = np.take_along_axis(W, top, 1); tw /= tw.sum(1)[:, None]

# ---- how open each corner is to the sky
lowtree = BVHTree.FromPolygons([Vector(p) for p in P], tris.tolist()); ao = np.array([sky([lowtree], p, n, .45, .006) for p, n in zip(P, NV)])
for i, s in enumerate(src):
    if s == 'eye': ao[i] = .75
ao = np.clip(ao, 0, 1)

# ---- the shirt's pattern: where each corner is on the game's own flat shirt (x across, z from 0.93 to 1.44), sleeves by how far down the arm
pat = np.zeros((len(P), 2)); zt = neck[2] - .01
for i, (p, s) in enumerate(zip(P, src)):
    x, z = p[0], .93 + (p[2] - hem)/(zt - hem)*.51
    if s == 'shirt':
        k = 'upperarm_r' if x > 0 else 'upperarm_l'; t = along(p, k); arm = np.clip((abs(x) - .175)/.05, 0, 1)*np.clip(t/.15 + .4, 0, 1)
        z = z*(1 - arm) + (1.415 - .27*t)*arm
    if s == 'socks': z = along(p, 'calf_r' if x > 0 else 'calf_l')
    if s == 'boots': f = J['foot_r' if x > 0 else 'foot_l'][0]; x, z = p[1] - f[1], p[2]
    if s == 'shorts': x = abs(np.arctan2(p[1] - .0, abs(p[0]) - .09))
    pat[i] = x, z

# ---- the pictures: every fold as the way it faces (in his own space, so no tangents), and the skin's own marks
px = np.full((SIZE, SIZE, 3), 0.); mask = np.zeros((SIZE, SIZE), bool); alb = np.full((SIZE, SIZE, 3), .5)
big = {k:hi[k] for k in ('shirt', 'shorts', 'collar')}; big['socks'] = join('s2', ['sock_r', 'sock_l']); big['boots'] = join('b2', ['boot_r', 'boot_l'])
bodyN = np.zeros_like(G); 
for t in bodyT: n = np.cross(G[t[1]] - G[t[0]], G[t[2]] - G[t[0]]); bodyN[t] += n
bodyN /= np.maximum(np.linalg.norm(bodyN, axis=1), 1e-12)[:, None]
hiT = {k:(BVHTree.FromPolygons([v.co for v in o.data.vertices], [p.vertices for p in o.data.polygons]), np.array([list(p.vertices) for p in o.data.polygons]), verts(o), normals(o)) for k, o in big.items() if all(len(p.vertices) == 3 for p in o.data.polygons)}
skinpic = np.asarray(Image.open(os.path.join(ARA, 'textures/skin_young_caucasian_male.jpg')).convert('RGB')).astype(float)/255; SH, SW = skinpic.shape[:2]
def tap(im, u, v): x, y = np.clip(u*im.shape[1] - .5, 0, im.shape[1] - 1.001), np.clip((1 - v)*im.shape[0] - .5, 0, im.shape[0] - 1.001); i, j = int(x), int(y); a, b = x - i, y - j; return (im[j, i]*(1 - a) + im[j, i+1]*a)*(1 - b) + (im[j+1, i]*(1 - a) + im[j+1, i+1]*a)*b
def pack(path):
    b = gzip.open(path).read(); assert b[:4] == b'MHP1'; n = struct.unpack('<I', b[4:8])[0]; h = json.loads(b[8:8+n]); at = 8 + n; at += (-n) % 4; d = {}
    for a in h['arrays']: ty = {'Uint32Array':'<u4', 'Float32Array':'<f4', 'Uint8Array':'u1', 'Uint16Array':'<u2'}[a['type']]; d[a['name']] = np.frombuffer(b, ty, a['length'], at + a['offset'])
    return h['meta'], d
def proxy(path, dm):                                         # a MakeHuman hair or brow, fitted to this body (dm: MakeHuman's own space, decimetres)
    m, d = pack(path); r = d['refs'].reshape(-1, 3); w = d['weights'].reshape(-1, 3); o = d['offsets'].reshape(-1, 3); sc = [abs(dm[a][i] - dm[b][i])/k for i, (a, b, k) in enumerate(m['scale'])]
    v = (dm[r]*w[..., None]).sum(1) + o*sc; at = 0; f, fu = [], []
    for n in d['faceSizes'].tolist(): f.append(d['faceVerts'][at:at+n].tolist()); fu.append(d['faceUVs'][at:at+n].tolist()); at += n
    return to_game(v*.1), f, fu, d['uvs'].reshape(-1, 2), (r, w, o, m['scale'])
def dm_of(name): v = mh.body(**BUILDS[name]); return v*10
bv, bf, bfu, buv, _ = proxy(os.path.join(ARA, 'proxies/eyebrows_eyebrow002.pack'), dm_of('medium.m')); bt = tri(bf); btu = tri(bfu); browtree = BVHTree.FromPolygons([Vector(p) for p in bv], bt.tolist()); browpic = np.asarray(Image.open(os.path.join(ARA, 'textures/eyebrows_eyebrow002.png')).convert('RGBA')).astype(float)/255
for t in tris:
    s = src[t[0]]
    if s == 'eye': continue
    uv = U[t]*SIZE; x0, y0 = np.floor(uv.min(0) - 1).astype(int); x1, y1 = np.ceil(uv.max(0) + 1).astype(int); A = np.array([[*uv[0], 1], [*uv[1], 1], [*uv[2], 1]])
    if abs(np.linalg.det(A)) < 1e-9: continue
    I = np.linalg.inv(A)
    for y in range(max(0, y0), min(SIZE, y1)):
        for x in range(max(0, x0), min(SIZE, x1)):
            w = np.array([x + .5, y + .5, 1]) @ I
            if w.min() < -.02: 
                if w.min() < -.35 or mask[y, x]: continue
                edge = True
            else: edge = False
            w = np.clip(w, 0, 1); w /= w.sum(); p = w @ P[t]
            if s in hiT:
                T, tt, vv, nn = hiT[s]; q, n, f, d = T.find_nearest(Vector(p)); b = np.clip(bary(np.array(q), *vv[tt[f]]), 0, 1); n = b @ nn[tt[f]]
            else:
                T, tt = treeOf['body']; q, n, f, d = T.find_nearest(Vector(p)); b = np.clip(bary(np.array(q), *G[tt[f]]), 0, 1); n = b @ bodyN[tt[f]]; c = tap(skinpic, *(b @ mh.uv[bodyUV[f]]))
                if s == 'head' and p[1] > .06 and p[2] > 1.6:
                    q2, _, f2, d2 = browtree.ray_cast(Vector(p) - Vector(n)*.004, Vector(n), .02)
                    if q2 is not None: b2 = np.clip(bary(np.array(q2), *bv[bt[f2]]), 0, 1); k = tap(browpic, *(b2 @ buv[btu[f2]]))[3]*.8; c = c*(1 - k) + np.array([.16, .11, .08])*k
                alb[y, x] = c
            px[y, x] = n/(np.linalg.norm(n) + 1e-9); mask[y, x] |= not edge
sk = np.zeros_like(mask); 
for k in ('head', 'arms', 'legs'): r = RECT[k]; sk[int(r[1]*SIZE):int(r[3]*SIZE), int(r[0]*SIZE):int(r[2]*SIZE)] = True
cov = np.abs(px).sum(2) > 0; mean = np.median(alb[sk & cov].reshape(-1, 3), 0); print('skin mean', mean); alb[sk & cov] = np.clip(alb[sk & cov]/mean*.6, 0, 1); alb[~(sk & cov)] = .6
keep = [Image.fromarray(np.uint8(np.clip(px*.5 + .5, 0, 1)*255)), Image.fromarray(np.uint8(alb*255)).resize((512, 512), Image.LANCZOS)]

# ---- hair. The scrum cap and the headband are ours, off the scalp itself
HAIR = {'short':('short02', 1300), 'crop':('short04', 1000), 'big':('afro01', 1300), 'pony':('ponytail01', 1400), 'plait':('elvs_french_braid_variation', 1500), 'sideplait':('braid01', 1500), 'bunches':('elvs_double_mh_braid', 1600), 'bun':('rehmanpolanski_hair_bun_brown', 1400), 'bob':('bob02', 1200)}
hair = {}; pics = {}; webp = lambda im, q: (lambda b: (im.save(b, 'WEBP', quality=q, method=6), b.getvalue())[1])(io.BytesIO()); mid = J['head'][0]*.45 + J['head'][1]*.55
def add_hair(k, o, layer, cards):
    m = o.data; m.calc_loop_triangles(); a, nn = verts(o), normals(o); hp, hn, hu2, ht, seen = [], [], [], [], {}
    for t in m.loop_triangles:
        q = []
        for li, vi in zip(t.loops, t.vertices):
            c = m.uv_layers[layer].data[li].uv; key = (vi, round(c[0]*2048), round(c[1]*2048))
            if key not in seen: seen[key] = len(hp); hp.append(a[vi]); hn.append(nn[vi]); hu2.append((c[0] % 1.0001, (1 - c[1]) % 1.0001))
            q.append(seen[key])
        ht.append(q)
    hp, hn = np.array(hp), np.array(hn); out = hp - mid; out /= np.linalg.norm(out, axis=1)[:, None]; hn = np.where((hn*out).sum(1)[:, None] < 0, -hn, hn)*(1 - cards) + out*cards; hn /= np.linalg.norm(hn, axis=1)[:, None]; hair[k] = (hp, hn, np.array(hu2), np.array(ht)); print('hair', k, len(ht))
for k, (name, tris_) in HAIR.items():
    v, f, fu, uv, fit = proxy(os.path.join(ARA, f'proxies/hair_{name}.pack'), dm_of('medium.m')); o = mesh_obj('h' + k, v, f); l = o.data.uv_layers.new(name='uv'); l.data.foreach_set('uv', uv[np.array([i for q in fu for i in q])].ravel())
    decimate(o, tris_); add_hair(k, o, 'uv', .45)
    im = Image.open(os.path.join(ARA, f'textures/hair_{name}.png')).convert('RGBA').resize((384, 384), Image.LANCZOS); r = np.asarray(im).astype(float); g = r[..., :3] @ [.3, .59, .11]; al = r[..., 3]; md = np.median(g[al > 200]); g = np.clip(110 + (g - md)*min(1.6, 70/max(8., np.std(g[al > 200]))), 0, 255)
    pics['hair-' + k] = webp(Image.fromarray(np.uint8(np.stack([g, al, al*0], -1))), 76)
scalp = with_uv('scalp', skin['head'], G, mh.uv); smooth(scalp, 1); eyez = G[mh.span('joint-r-eye')].mean(0)[2]
def shell(name, keep, away, soft, tris_):
    o = scalp.copy(); o.data = scalp.data.copy(); bpy.context.scene.collection.objects.link(o); smooth(o, soft, False); a = verts(o); d = a - mid; d /= np.linalg.norm(d, axis=1)[:, None]; set_verts(o, a + d*away)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if not keep(np.array(f.calc_center_median()))], context='FACES'); bm.to_mesh(o.data); bm.free(); smooth(o, 4); decimate(o, tris_)
    l = o.data.uv_layers['mh']; a = verts(o)                  # round the head and up it
    for p in o.data.polygons:
        for li, vi in zip(p.loop_indices, p.vertices): q = a[vi] - mid; l.data[li].uv = (.5 + np.arctan2(q[0], q[1])/(2*np.pi)*.98, .5 + q[2]*2.2)
    return o
line = lambda c: eyez + .043 - np.clip((.050 - c[1])/.045, 0, 1)*.118 - np.clip((-.02 - c[1])/.04, 0, 1)*.012
add_hair('cap', shell('cap', lambda c: c[2] > line(c), .017, 14, 700), 'mh', .15)
add_hair('band', shell('band', lambda c: eyez + .046 + .10*min(0., c[1] - .06) < c[2] < eyez + .078 + .10*min(0., c[1] - .06), .013, 8, 260), 'mh', .3)
yy, xx = np.mgrid[0:256, 0:256]/256.; seam = np.minimum(np.abs((xx*8) % 1 - .5)*2, 1); g = 118 - 46*np.clip(1 - seam/.10, 0, 1) - 38*np.clip(1 - np.abs((yy*7) % 1 - .5)/.07, 0, 1); pics['hair-cap'] = webp(Image.fromarray(np.uint8(np.stack([g, g*0 + 255, g*0], -1))), 80)
pics['hair-band'] = webp(Image.fromarray(np.uint8(np.stack([yy*0 + 112, yy*0 + 255, yy*0], -1))), 60)

# ---- the other five builds, and the file
def rebuilt(name):
    v, j = body_of(name); a = np.zeros_like(P)
    for i, b in enumerate(bind):
        if b is None: s = base_of[i][3]; c0, c1 = G[mh.span(f'joint-{s}-eye')].mean(0), v[mh.span(f'joint-{s}-eye')].mean(0); a[i] = c1 + (P[i] - c0); continue
        t, w, off = b; A = v[t]; a[i] = w @ A + off @ frame(*A)
    d = a - P                                                # what changes from build to build changes gently along the cloth
    for _ in range(10):
        s = np.zeros_like(d); np.add.at(s, EDGE[:, 0], d[EDGE[:, 1]]); np.add.at(s, EDGE[:, 1], d[EDGE[:, 0]]); s /= DEG[:, None]; d[GENTLE] = (.4*d + .6*s)[GENTLE]; d = SAME(d)
    return v, P + d, j
key = {}; WELD = np.array([key.setdefault((src[i],) + tuple(np.round(p*2e4).astype(int)), len(key)) for i, p in enumerate(P)]); CNT = np.bincount(WELD)
EDGE = np.unique(np.sort(np.concatenate([tris[:, [0, 1]], tris[:, [1, 2]], tris[:, [2, 0]]]), 1), axis=0); DEG = np.maximum(np.bincount(EDGE.ravel(), minlength=len(P)), 1)
def SAME(d): s = np.zeros((len(CNT), 3)); np.add.at(s, WELD, d); return (s/CNT[:, None])[WELD]
GENTLE = np.array([s in ('shirt', 'shorts', 'collar', 'socks') for s in src])
def vnormals(a):
    n = np.zeros_like(a); key = {}; w = np.zeros(len(a), int)
    for i, p in enumerate(P): w[i] = key.setdefault(tuple(np.round(p*2e4).astype(int)) + (part_of[i],), len(key))
    s = np.zeros((len(key), 3))
    for t in tris: q = np.cross(a[t[1]] - a[t[0]], a[t[2]] - a[t[0]]); s[w[t]] += q
    n = s[w]; return n/np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
blob, head = b'', {'bones':BONES, 'parts':PARTS, 'corners':len(P), 'triangles':len(tris), 'arrays':{}, 'builds':{}, 'hair':{}}
def put(name, a, ty):
    global blob
    blob += b'\0'*((-len(blob)) % 4); head['arrays'][name] = [len(blob), int(np.asarray(a).size), ty]; blob += np.asarray(a).astype({'u16':'<u2', 'i16':'<i2', 'u8':'u1', 'i8':'i1'}[ty]).tobytes()
def names(j):
    d = {b:None for b in BONES}
    for k, (a, b) in j.items():
        if k == 'Root' or k not in RIG: continue
        n = RIG[k]
        if k[:5] in ('index', 'ring_', 'pinky') or '_03_' in k: continue
        d[n] = [a, b]
    for S in 'RL': a, b = d['fore' + S]; d['twist' + S] = [a, b]
    for s, S in (('r', 'R'), ('l', 'L')): d['finga' + S] = [(j[f'middle_01_{s}'][0] + j[f'ring_01_{s}'][0])/2, (j[f'middle_01_{s}'][1] + j[f'ring_01_{s}'][1])/2]; d['fingb' + S] = [(j[f'middle_02_{s}'][0] + j[f'ring_02_{s}'][0])/2, (j[f'middle_03_{s}'][1] + j[f'ring_03_{s}'][1])/2]
    return d
order = np.argsort([part_of[t[0]] for t in tris], kind='stable'); tris = tris[order]
put('index', tris.ravel(), 'u16'); put('uv', np.clip(U, 0, 1)*65535, 'u16'); put('part', part_of, 'u8'); put('ao', ao*255, 'u8'); put('bone', top, 'u8')
q = np.floor(tw*255 + .5).astype(int); q[:, 0] += 255 - q.sum(1); put('weight', q, 'u8'); put('pat', np.clip(pat*8192, -32767, 32767), 'i16')
def head_k0(): return TALL/G[mh.span('body')][:, 2].max()
base = None
for name in BUILDS:
    v, a, j = rebuilt(name); k = TALL/v[mh.span('body')][:, 2].max(); n = vnormals(a); base = n if base is None else base
    put('pos.' + name, np.round(a*k*16000), 'i16'); put('turn.' + name, np.clip((n - base)*127, -127, 127), 'i8')
    hd = [i for i in mh.span('body') if G[i][2] > neck[2] + .10]; Q = np.c_[G[hd]*head_k0(), np.ones(len(hd))]; fit = np.linalg.lstsq(Q, v[hd]*k, rcond=None)[0].T   # the hair goes with the head
    head['builds'][name] = {'hair':[round(float(x), 5) for x in fit.ravel()], 'joints':{b:[[round(float(x)*k, 4) for x in e] for e in q] for b, q in names(j).items()}, 'scale':k}
put('normal', base*127, 'i8')
k0 = head['builds']['medium.m']['scale']
for k, (a, n, u, t) in hair.items(): put(f'hair.{k}.pos', np.round(a*k0*16000), 'i16'); put(f'hair.{k}.normal', n*127, 'i8'); put(f'hair.{k}.uv', u*65535, 'u16'); put(f'hair.{k}.index', t.ravel(), 'u16'); head['hair'][k] = len(t)
pics['normal'], pics['skin'] = webp(keep[0], 84), webp(keep[1], 84); head['pictures'] = {}
for k, b in pics.items(): blob += b'\0'*((-len(blob)) % 4); head['pictures'][k] = [len(blob), len(b)]; blob += b
h = json.dumps(head, separators=(',', ':')).encode(); h += b' '*((-len(h)) % 4); raw = b'TLP1' + struct.pack('<I', len(h)) + h + blob; os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.startswith('people.'): os.remove(os.path.join(OUT, f))
name = f'people.{hashlib.sha256(raw).hexdigest()[:10]}.bin'; open(os.path.join(OUT, name), 'wb').write(raw); print(name, len(raw), 'zipped', len(gzip.compress(raw, 9)), {k:len(b) for k, b in pics.items()})

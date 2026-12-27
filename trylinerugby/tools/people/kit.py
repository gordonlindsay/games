"""The rugby kit, cut from MakeHuman's own body suit (helper-tights, CC0) and hung on the body with Blender's cloth.
Everything here is in the game's body space: x to his right, y ahead, z up, metres."""
import bpy, bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

def to_game(v): return np.stack([-v[..., 0], v[..., 2], v[..., 1]], -1)

def mesh_obj(name, v, f):
    m = bpy.data.meshes.new(name); m.from_pydata([tuple(map(float, p)) for p in v], [], [list(map(int, q)) for q in f]); m.update()
    o = bpy.data.objects.new(name, m); bpy.context.scene.collection.objects.link(o)
    return o

def part(name, v, faces):
    ids = sorted({i for f in faces for i in f}); at = {i:n for n, i in enumerate(ids)}
    return mesh_obj(name, v[ids], [[at[i] for i in f] for f in faces])

def cut(o, co, no, only=None):
    """Keep what is behind the plane; only(place): the part of him it may cut, when not all."""
    bm = bmesh.new(); bm.from_mesh(o.data); co, no = Vector(co), Vector(no)
    fs = [f for f in bm.faces if only is None or only(f.calc_center_median())]; g = set(fs) | {e for f in fs for e in f.edges} | {v for f in fs for v in f.verts}
    bmesh.ops.bisect_plane(bm, geom=list(g), plane_co=co, plane_no=no, clear_outer=only is None)
    if only: bmesh.ops.delete(bm, geom=[f for f in bm.faces if only(f.calc_center_median()) and (f.calc_center_median() - co).dot(no) > 0], context='FACES')
    bm.to_mesh(o.data); bm.free(); o.data.update()

def islands_keep(o, test):
    bm = bmesh.new(); bm.from_mesh(o.data); seen = set(); drop = []
    for v0 in bm.verts:
        if v0 in seen: continue
        isl = [v0]; seen.add(v0)
        for v in isl:
            for e in v.link_edges:
                w = e.other_vert(v)
                if w not in seen: seen.add(w); isl.append(w)
        if not test(np.array([v.co for v in isl])): drop += isl
    bmesh.ops.delete(bm, geom=drop, context='VERTS'); bm.to_mesh(o.data); bm.free(); o.data.update()

def verts(o):
    a = np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)
def set_verts(o, a): o.data.vertices.foreach_set('co', a.ravel()); o.data.update()
def normals(o):
    a = np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('normal', a); return a.reshape(-1, 3)
def neighbours(o):
    n = [[] for _ in o.data.vertices]
    for e in o.data.edges: a, b = e.vertices; n[a].append(b); n[b].append(a)
    return n
def rim(o):
    c = {}
    for p in o.data.polygons:
        for k in p.edge_keys: c[k] = c.get(k, 0) + 1
    return {i for k, n in c.items() if n == 1 for i in k}

def smooth(o, times, keep_rim=True, k=0.5):
    n = neighbours(o); r = rim(o) if keep_rim else set(); a = verts(o)
    for _ in range(times):
        b = a.copy()
        for i, l in enumerate(n):
            l2 = [j for j in l if j in r] if i in r else l
            if l2: b[i] = a[i]*(1 - k) + a[l2].mean(0)*k
        a = b
    set_verts(o, a)

def push(o, amount):
    """Along its normals by amount(places) metres."""
    a = verts(o); set_verts(o, a + normals(o)*np.asarray(amount(a))[:, None])

def modifier(o, kind, **kw):
    m = o.modifiers.new(kind, kind)
    for k, v in kw.items(): setattr(m, k, v)
    return m
def apply(o):
    dg = bpy.context.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); o.data = m
def subdivide(o, n=1): modifier(o, 'SUBSURF', levels=n, render_levels=n); apply(o)

def drape(o, body, pin, frames=45, mass=0.25, tension=25, bend=0.4, gap=0.004, shrink=0.0, gravity=1.0):
    """Lets the cloth fall on the body. pin: how firmly each corner is held, 0 to 1."""
    s = bpy.context.scene; s.frame_start = 1; s.frame_end = frames; s.gravity = (0, 0, -9.81*gravity)
    if not any(m.type == 'COLLISION' for m in body.modifiers): modifier(body, 'COLLISION')
    body.collision.thickness_outer = gap; body.collision.cloth_friction = 12
    g = o.vertex_groups.new(name='pin')
    for i, w in enumerate(pin):
        if w > 0: g.add([i], float(w), 'REPLACE')
    m = modifier(o, 'CLOTH'); q = m.settings
    q.quality = 8; q.mass = mass; q.tension_stiffness = tension; q.compression_stiffness = tension; q.shear_stiffness = tension*0.4; q.bending_stiffness = bend
    q.vertex_group_mass = 'pin'; q.pin_stiffness = 1.0; q.shrink_min = shrink; q.air_damping = 2
    m.collision_settings.collision_quality = 4; m.collision_settings.distance_min = gap; m.collision_settings.use_self_collision = False
    m.point_cache.frame_start = 1; m.point_cache.frame_end = frames
    for f in range(1, frames + 1): s.frame_set(f); bpy.context.view_layer.update()
    apply(o); s.frame_set(1); o.vertex_groups.clear()

def tree(o): 
    m = o.data; return BVHTree.FromPolygons([v.co for v in m.vertices], [p.vertices for p in m.polygons])
def clear_of(o, bvh, gap, inside=0.06):
    """No corner nearer the body than gap."""
    a = verts(o)
    for i, p in enumerate(a):
        q, n, _, d = bvh.find_nearest(Vector(p))
        if q is None: continue
        s = (Vector(p) - q).dot(n)
        if s < gap and d < inside: a[i] = np.array(q + n*gap) if s < 0 else p + np.array(n)*(gap - s)
    set_verts(o, a)

def make(v, faces, group, J, only=None):
    """v: the MakeHuman body in game space; J: joints in game space. Gives the kit's fine meshes."""
    suit = [f for f, g in zip(faces, group) if g == 'helper-tights']; skin = [f for f, g in zip(faces, group) if g == 'body']
    solid = part('solid', v, suit); smooth(solid, 2); body = part('bodyc', v, skin); hold = tree(solid)
    out = {'bodyc':body, 'solid':solid}; want = lambda k: only is None or only == k
    neck, pel, hip = J['neck_01'][0], J['pelvis'][0], J['thigh_l'][0]; top = neck[2]
    if want('shirt'):
        # the shirt
        o = part('shirt', v, suit); hem = pel[2] - 0.085
        cut(o, (0, 0, hem), (0, 0, -1)); cut(o, (0, neck[1], neck[2] - 0.012), (0, 0.42, 1))
        for s in 'lr':
            a, b = J['upperarm_' + s]; d = (b - a)/np.linalg.norm(b - a); cut(o, a + (b - a)*0.62, d, lambda p, k=(1 if s == 'r' else -1): p[0]*k > 0.235)
        subdivide(o); smooth(o, 6)
        def loose(a):
            z = a[:, 2]; t = np.clip((1.30 - z)/0.28, 0, 1); arm = np.clip((np.abs(a[:, 0]) - 0.21)/0.10, 0, 1)
            return 0.008 + 0.022*t*(1 - arm) + 0.013*arm
        push(o, loose); smooth(o, 4)
        a = verts(o); side = np.abs(a[:, 0]); z = a[:, 2]
        # cloth hangs from the chest rather than follow the waist in
        pin = np.clip((z - (top - 0.055))/0.02, 0, 1)
        subdivide(o); a = verts(o); pin = np.clip((a[:, 2] - (top - 0.05))/0.02, 0, 1)
        drape(o, solid, pin, frames=30, mass=0.25, tension=15, bend=0.12, gap=0.005)
        clear_of(o, hold, 0.004); out['shirt'] = o
        # the collar: a stand and a fall, open a little at the throat
        sh = out['shirt']; r = [i for i in rim(sh) if verts(sh)[i][2] > top - 0.09 and abs(verts(sh)[i][0]) < 0.13]; p = verts(sh)[r]; c = p.mean(0)
        ang = np.arctan2(p[:, 0] - c[0], p[:, 1] - c[1]); order = np.argsort(ang); p, ang = p[order], ang[order]
        N = 40; A = np.linspace(-np.pi, np.pi, N, endpoint=False) + np.pi/N; ring = np.stack([np.interp(A, ang, p[:, i], period=2*np.pi) for i in range(3)], -1)
        for _ in range(3): ring = (np.roll(ring, 1, 0) + 2*ring + np.roll(ring, -1, 0))/4
        way = ring - c; way[:, 2] = 0; way /= np.linalg.norm(way, axis=1)[:, None]; front = np.clip(1 - np.abs(A)/0.55, 0, 1)**1.2; up = np.array([0, 0.10, 1.0])
        h = 0.026*(1 - 0.75*front); rows = [ring - 0.006*up, ring + way*0.001 + up*(h*0.55)[:, None], ring - way*0.003 + up*h[:, None], ring + way*0.0045 + up*(h*1.04)[:, None],
            ring + way*0.0125 + up*(h*0.55)[:, None], ring + way*(0.021 + 0.004*front)[:, None] - up*(0.006 + 0.022*front)[:, None]]
        V = np.concatenate(rows); F = [[r*N + i, r*N + (i + 1) % N, (r + 1)*N + (i + 1) % N, (r + 1)*N + i] for r in range(len(rows) - 1) for i in range(N) if not (r >= 1 and i == N//2 - 1 and False)]
        out['collar'] = mesh_obj('collar', V, F)
        bm = bmesh.new(); bm.from_mesh(out['collar'].data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]); bm.to_mesh(out['collar'].data); bm.free(); subdivide(out['collar'])
    if want('shorts'):
        # the shorts: to the middle of the thigh, looser at the hem
        o = part('shorts', v, suit); cut(o, (0, 0, pel[2] + 0.055), (0, 0, 1))
        for s in 'lr':
            a, b = J['thigh_' + s]; d = (b - a)/np.linalg.norm(b - a); cut(o, a + (b - a)*0.50, d*np.array([0.35, 1, 1]))
        subdivide(o); smooth(o, 8)
        knee = J['calf_l'][0]
        push(o, lambda a: 0.007 + 0.024*np.clip((hip[2] + 0.03 - a[:, 2])/0.22, 0, 1)); smooth(o, 3); subdivide(o)
        a = verts(o); pin = np.clip((a[:, 2] - (pel[2] + 0.025))/0.02, 0, 1)
        drape(o, solid, pin, frames=36, mass=0.25, tension=18, bend=0.3, gap=0.006)
        clear_of(o, hold, 0.005); out['shorts'] = o
    if want('feet'):
        # the socks, up to the bottom of the knee, a turned top; and the boots
        for s in 'lr':
            side = 1 if s == 'r' else -1
            a, b = J['calf_' + s]; d = (b - a)/np.linalg.norm(b - a)
            o = part('sock_' + s, v, suit); cut(o, a + (b - a)*0.135, -d); cut(o, J['foot_' + s][0] + np.array([0, 0, -0.005]), (0, 0, -1)); islands_keep(o, lambda p: p[:, 0].mean()*side > 0 and p[:, 2].max() < 0.6)
            subdivide(o); smooth(o, 2); L = np.linalg.norm(b - a)
            def thick(p, a=a, d=d, L=L):
                t = ((p - a) @ d)/L; band = np.clip((0.235 - t)/0.012, 0, 1); rib = 0.0012*np.sin(np.clip(t - 0.7, 0, 1)*110)
                return 0.0035 + 0.0035*band + rib
            push(o, thick); out['sock_' + s] = o
            o = part('boot_' + s, v, suit); f = J['foot_' + s][0]
            cut(o, f + np.array([0, 0, 0.030]), (0, 0.28, 1)); islands_keep(o, lambda p: p[:, 0].mean()*side > 0 and p[:, 2].max() < 0.2)
            subdivide(o); smooth(o, 5); push(o, lambda p: 0.0065 + 0*p[:, 0])
            p = verts(o); low = p[:, 2].min(); toe = p[:, 1].max(); heel = p[:, 1].min(); u = (p[:, 1] - heel)/(toe - heel)
            sole = 0.012 + 0.016*np.clip((u - 0.72)/0.28, 0, 1)**2 + 0.004*np.clip(1 - u/0.3, 0, 1)   # flat under him, a little up at the toe
            z = p[:, 2] - low; k = np.clip(1 - z/0.03, 0, 1); p[:, 2] = np.maximum(p[:, 2] - low, sole*0 + z*(1 - k) + sole*k) 
            set_verts(o, p); out['boot_' + s] = o
    return out

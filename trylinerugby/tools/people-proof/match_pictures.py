"""The new player through the match's own picture route: the same camera, sun, size, light and dark line as tools/blender/build_players.py, whose own
reduce() and ink() are used, and the same tint as contact_sheet.py. Cycles stands in for Eevee, which needs a graphics chip.
python match_pictures.py <posed.json> <out.png>"""
import json, math, os, re, sys, tempfile
import bpy
import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.join(HERE, '../../assets/players'); src = open(os.path.join(HERE, '../blender/build_players.py')).read()
PX, SS, TILT = 64, 3, 10/22; PARTS = ['shirt', 'hoop', 'trim', 'shorts', 'socks', 'skin', 'hair', 'boots', 'shaved', 'eye', 'cap', 'line', 'lock']; PID = {n:i + 1 for i, n in enumerate(PARTS)}
exec(src[src.index('def reduce('):src.index('def crop(')])
W, H, OX, OY = 1.8, 2.5, .9, 2.1; TMP = os.path.join(tempfile.mkdtemp(), 'f.png')
KIT = dict(shirt='#1b2747', hoop='#f2b01e', trim='#f2b01e', shorts='#ece9df', socks='#1b2747', skin='#c69c7c', hair='#2a1d16', boots='#22252b', shaved='#8a6c58', eye='#120e0c', cap='#f2b01e', line='#0a120d', lock='#2a1d16')
rgb = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)
LUT = [None] + [np.stack([np.minimum(255, rgb(KIT[n])*min(s/255/.70, 1.06) + max(0, s/255 - .46)*62) for s in range(256)]) for n in PARTS]
def tint(shade, part, cov):
    out = np.zeros(part.shape + (4,)); s = np.uint8(np.clip(shade, 0, 1)*255)
    for i in range(1, len(LUT)): m = part == i; out[m, :3] = LUT[i][s[m]]
    out[..., 3] = cov*255; return Image.fromarray(np.uint8(out), 'RGBA')
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.render.film_transparent = True; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.look = 'None'
cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); s.collection.objects.link(cam); s.camera = cam; D = 60.; cam.location = (0, -D, D*TILT); cam.rotation_euler = (math.pi/2, 0, 0); cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36
px = PX*SS; w, h = round(W*px), round(H*px); s.render.resolution_x, s.render.resolution_y = w, h; cd.lens = 36*D*px/w; cd.shift_x = (w/2 - OX*px)/w; cd.shift_y = -(h/2 + D*TILT*px - OY*px)/w
sd = bpy.data.lights.new('s', 'SUN'); sd.energy = 2.25; sd.angle = math.radians(14); sun = bpy.data.objects.new('s', sd); s.collection.objects.link(sun); sun.rotation_mode = 'QUATERNION'; sun.rotation_quaternion = Vector((0, -.55, .84)).to_track_quat('Z', 'Y')
wo = bpy.data.worlds.new('w'); s.world = wo; wo.use_nodes = True; bg = wo.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (.55, .57, .6, 1)
def mat(name, pic=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; at = t.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'id'; em = t.nodes.new('ShaderNodeEmission'); t.links.new(at.outputs[0], em.inputs[0]); b = t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.8, .8, .8, 1); b.inputs['Roughness'].default_value = .8; o = t.nodes['Material Output']; m['a'] = pic or ''
    ends = {'lit':b.outputs[0], 'flat':em.outputs[0]}
    if pic:                                                   # hair is cut by its own picture
        im = t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(pic); im.image.colorspace_settings.name = 'Non-Color'; sep = t.nodes.new('ShaderNodeSeparateColor'); t.links.new(im.outputs[0], sep.inputs[0]); gt = t.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .42; t.links.new(sep.outputs[1], gt.inputs[0]); tr = t.nodes.new('ShaderNodeBsdfTransparent')
        for k in list(ends): mx = t.nodes.new('ShaderNodeMixShader'); t.links.new(gt.outputs[0], mx.inputs[0]); t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(ends[k], mx.inputs[2]); ends[k] = mx.outputs[0]
    return m, ends, o
def thing(name, v, f, col, m, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], f); me.polygons.foreach_set('use_smooth', [True]*len(f)); c = me.color_attributes.new('id', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[col, np.ones(len(v))].ravel().astype(np.float32)); me.materials.append(m)
    if uv is not None: l = me.uv_layers.new(name='uv'); l.data.foreach_set('uv', np.array([[uv[i][0], 1 - uv[i][1]] for t in f for i in t]).ravel())
    o = bpy.data.objects.new(name, me); s.collection.objects.link(o); return o
def read():
    im = bpy.data.images.load(TMP, check_existing=False); im.colorspace_settings.name = 'Non-Color'; a = np.empty(w*h*4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return np.flipud(a.reshape(h, w, 4))
mats = [mat('body')]
def render(kind, n, filt, view, amb):
    s.cycles.samples = n; s.cycles.use_denoising = False; s.cycles.pixel_filter_type = 'BOX' if kind == 'flat' else 'BLACKMAN_HARRIS'; s.cycles.filter_width = filt; s.view_settings.view_transform = view; bg.inputs['Strength'].default_value = amb; sun.hide_render = kind == 'flat'
    for m, e, o in mats: m.node_tree.links.new(e[kind], o.inputs['Surface'])
    s.render.filepath = TMP; bpy.ops.render.render(write_still=True); return read()
poses = json.load(open(sys.argv[1])); new = []
ID = {0:'skin', 1:'shirt', 2:'trim', 3:'shorts', 4:'socks', 5:'boots', 6:'eye'}
for p in poses:
    # one corner for each place, so the light runs smoothly over the seams of the picture sheet
    v = np.array(p['v']).reshape(-1, 3); part = np.array(p['part']); key = {}; at = np.array([key.setdefault((part[i],) + tuple(np.round(q*5e3).astype(int)), len(key)) for i, q in enumerate(v)]); first = np.unique(at, return_index=True)[1]; f = at[np.array(p['f']).reshape(-1, 3)]; f = [t for t in f.tolist() if len(set(t)) == 3]
    pid = np.array([PID[ID[k]] for k in part])/20; col = np.c_[pid, np.clip((np.array(p['pat']) + .5)/2.5, 0, 1), p['cuff']][first]; obs = [thing('m', v[first].tolist(), f, col, mats[0][0])]
    if p.get('hair'):
        q = p['hair']; hv = np.array(q['v']).reshape(-1, 3); png = os.path.join(os.path.dirname(TMP), q['name'] + '.png')
        if not os.path.exists(png): Image.open(os.path.join(HERE, 'out', f"hair-{q['name']}.webp")).save(png); mats.append(mat('h' + q['name'], png))
        obs.append(thing('h', hv.tolist(), np.array(q['f']).reshape(-1, 3).tolist(), np.tile([PID['hair']/20, 0, 0], (len(hv), 1)), next(m for m in mats if m[0].name == 'h' + q['name'])[0], np.array(q['uv']).reshape(-1, 2)))
    row = []
    for deg in range(0, 360, 45):
        for o in obs: o.rotation_euler = (0, 0, -math.radians(deg))
        lit = render('lit', 24, 1.5, 'Standard', .62); fl = render('flat', 1, .01, 'Raw', 0); a = fl[..., 3] > .5; ids = np.round(fl[..., 0]*20).astype(np.uint8); ids[~a] = 0; z = fl[..., 1]*2.5 - .5
        hoop = (ids == PID['shirt']) & (z < 1.365) & (np.floor((1.365 - z)/.075).astype(int) % 2 == 0); ids[hoop] = PID['hoop']; ids[(ids == PID['shirt']) | hoop] = np.where(fl[..., 2] > .551, PID['trim'], ids)[(ids == PID['shirt']) | hoop]; ids[(ids == PID['socks']) & (z < .235)] = PID['trim']
        row.append(tint(*ink(*reduce(lit[..., 0], ids))))
    for o in obs: bpy.data.objects.remove(o)
    new.append(row)
# today's, out of the game's own sheets
man = json.load(open(os.path.join(ART, 'players.json'))); pages = [np.asarray(Image.open(os.path.join(ART, f)).convert('RGB')) for f in man['pages']]
def bit(r): a = pages[r[0]][r[2]:r[2]+r[4], r[1]:r[1]+r[3]]; return tint(a[..., 0]/255, a[..., 1] >> 4, a[..., 2]/255)
def was(clip, fr, deg):
    c = man['clips'][clip]; flip = deg not in c['dirs']; d = 360 - deg if flip else deg; r = man['sprites']['medium.m'][clip][c['dirs'].index(d)*c['n'] + fr]; im = Image.new('RGBA', (round(W*PX), round(H*PX))); im.alpha_composite(bit(r), (round(OX*PX - r[5]), round(OY*PX - r[6]))); k = man['hair']['short'][r[7]]
    if k: im.alpha_composite(bit(k), (round(OX*PX + r[8] - k[5]), round(OY*PX + r[9] - k[6])))
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im
old = [[was('idle', 0, d) for d in range(0, 360, 45)], [was('sprint', 1, d) for d in range(0, 360, 45)], [was('sprint', 3, d) for d in range(0, 360, 45)]]
z = 2; cw, ch = round(1.62*PX)*z, round(2.46*PX)*z; font = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n) if os.path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default(n)
sheet = Image.new('RGBA', (cw*8 + 150, ch*4 + 130), (47, 106, 56, 255)); d = ImageDraw.Draw(sheet); rows = [('Today', old[0]), ('The proof', new[0]), ('Today', old[1]), ('The proof', new[1])]
for j, (name, row) in enumerate(rows):
    d.text((10, j*ch + ch//2), name, fill=(255, 216, 74) if 'proof' in name else (255, 255, 255), font=font(20))
    for i, im in enumerate(row): sheet.alpha_composite(im.resize((im.width*z, im.height*z), Image.LANCZOS).crop((im.width*z//2 - cw//2, im.height*z - ch, im.width*z//2 - cw//2 + cw, im.height*z)), (150 + i*cw, j*ch))
d.text((10, ch*4 + 50), 'Small, as\nin a match', fill=(255, 255, 255), font=font(16)); x = 150
for row in (old[1], new[1], old[2], new[2]):
    for im in row[1:5]: q = im.resize((round(im.width*.72), round(im.height*.72)), Image.LANCZOS); sheet.alpha_composite(q, (x, ch*4 + 120 - q.height + 14)); x += 66
    x += 24
sheet.convert('RGB').save(sys.argv[2]); print(sys.argv[2], sheet.size)

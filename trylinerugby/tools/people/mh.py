"""Reads the MakeHuman base mesh, its shape targets, its rig and its weights (all CC0, from the PyPI package `anny`) and gives a body as numbers.
Metres, x to his left as MakeHuman has it, y up, z ahead. Adults only: nothing but the `young` (adult) targets is ever read."""
import gzip, json, os
import numpy as np

class MH:
    def __init__(self, data):
        self.d = data
        v, self.uv, self.faces, self.fuv, self.group = [], [], [], [], []
        g = ''
        for line in open(os.path.join(data, '3dobjs/base.obj')):
            p = line.split()
            if not p: continue
            if p[0] == 'v': v.append([float(x) for x in p[1:4]])
            elif p[0] == 'vt': self.uv.append([float(x) for x in p[1:3]])
            elif p[0] == 'g': g = p[1]
            elif p[0] == 'f':
                q = [c.split('/') for c in p[1:]]
                self.faces.append([int(c[0]) - 1 for c in q]); self.fuv.append([int(c[1]) - 1 for c in q]); self.group.append(g)
        self.v0 = np.array(v); self.uv = np.array(self.uv); self.group = np.array(self.group)
        r = json.load(open(os.path.join(data, 'rigs/standard/rig.game_engine.json')))
        self.rig = r.get('bones', r)
        self.w = json.load(open(os.path.join(data, 'rigs/standard/weights.game_engine.json')))['weights']
        self.vg = json.load(open(os.path.join(data, 'mesh_metadata/basemesh_vertex_groups.json')))
        self.cache = {}

    def target(self, name):
        if name not in self.cache:
            assert 'child' not in name and 'baby' not in name
            d = np.zeros_like(self.v0)
            with gzip.open(os.path.join(self.d, 'targets', name + '.target.gz'), 'rt') as f:
                for line in f:
                    p = line.split()
                    if len(p) == 4 and p[0][0] != '#': d[int(p[0])] = [float(x) for x in p[1:]]
            self.cache[name] = d
        return self.cache[name]

    def body(self, g='male', muscle=1.0, weight=0.0, ideal=0.6, height=0.0, extra=None, cup=0.25):
        """muscle 0 average, 1 most; weight -1 least, 0 average, 1 most; height 0 average, 1 most."""
        v = self.v0.copy()
        for r in ('african', 'asian', 'caucasian'): v += self.target(f'macrodetails/{r}-{g}-young')/3
        m = {'averagemuscle':1 - muscle, 'maxmuscle':muscle}
        w = {'averageweight':1 - abs(weight), ('maxweight' if weight > 0 else 'minweight'):abs(weight)}
        for a, x in m.items():
            for b, y in w.items():
                if x*y == 0: continue
                v += x*y*self.target(f'macrodetails/universal-{g}-young-{a}-{b}')
                if ideal: v += x*y*ideal*self.target(f'macrodetails/proportions/{g}-young-{a}-{b}-idealproportions')
                if height: v += x*y*height*self.target(f'macrodetails/height/{g}-young-{a}-{b}-maxheight')
                if g == 'female': v += x*y*self.target(f'breast/female-young-{a}-{b}-averagecup-maxfirmness')*(1 - cup) if False else 0
        for k, x in (extra or {}).items(): v += x*self.target(k)
        v *= 0.1
        v[:, 1] -= v[self.span('body')][:, 1].min()
        return v

    def span(self, name):
        return np.concatenate([np.arange(a, b + 1) for a, b in self.vg[name]])

    def joints(self, v):
        """Where each bone starts and ends in this body: the middle of the little cube MakeHuman keeps at each joint."""
        out = {}
        for k, b in self.rig.items():
            e = []
            for end in ('head', 'tail'):
                q = b[end]
                if q['strategy'] == 'CUBE': e.append(v[self.span(q['cube_name'])].mean(0))
                elif q['strategy'] == 'MEAN': e.append(v[q['vertex_indices']].mean(0))
                elif q['strategy'] == 'VERTEX': e.append(v[q['vertex_index']])
                else: e.append(None)
            out[k] = e
        return out

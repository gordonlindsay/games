/* ---------- the 3D replay's men (23 Dec 2026) ----------
   The owner: "let's start with an initial 3d replay". The match draws its men from pictures, eight facings of a model that
   tools/blender/build_players.py makes from code. A camera cannot walk round a picture, so the replay needs the model itself. This section
   is that script's body, rig and poses in JavaScript: the same rings, joints and targets, so a man in a replay is the man in the match.
   Nothing is downloaded, and there is no library. Here it is only numbers (no canvas, no WebGL), so tools/replay-3d.mjs can check it in
   Node. src/replay-3d.js puts it on the screen. Nothing here reads a random number or touches a player.
   Body space is the script's: x to his right, y ahead of him, z up, in metres for a man 1.8 m tall, his feet at z 0. */
const R3_PARTS = ['shirt', 'hoop', 'trim', 'shorts', 'socks', 'skin', 'hair', 'boots', 'shaved', 'eye', 'cap', 'lock'];
const R3_BONES = ['pelvis', 'spine', 'chest', 'neck', 'head', 'thighR', 'shinR', 'footR', 'upperR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'upperL', 'foreL', 'handL'];
const R3_B = Object.fromEntries(R3_BONES.map((b, i) => [b, i]));
const R3_STYLES = ['short', 'shaved', 'big', 'cap', 'band', 'bun', 'pony', 'plait', 'sideplait', 'bunches', 'highpony', 'bob'];   // lookArtStyle's order
const R3_BUILDS = {
  slim:{ b:0.92, tw:0.84, td:0.84, sx:0.235, limb:0.80, hip:0.87, neck:0.86, belly:0.92, gut:0 },
  medium:{ b:1, tw:1, td:1, sx:0.275, limb:1, hip:0.85, neck:1, belly:1, gut:0 },
  stocky:{ b:1.12, tw:1.30, td:1.24, sx:0.345, limb:1.28, hip:0.81, neck:1.32, belly:1.12, gut:0.025 },
};
const R3_FEMALE = { sx:0.93, tup:0.93, hipw:1.08, waist:0.94, limb:0.96, neck:0.92 };
const R3_HEAD = 1.10, R3_NECK = 1.52, R3_ANKLE = 0.10, R3_SHOULDER = 1.375, R3_ELBOW = 1.09, R3_WRIST = 0.85;
const R3_SKULL = [0, 0.006, 1.63], R3_SKULL_R = [0.128, 0.138, 0.158];
const R3_BALL = [0.06, 0.25, 0.115];                         // the ball, in the chest's space: held up in both hands
const R3_FINE = 1.6;                                        // the script's mesh is seen at 60 pixels a metre, this one at 300: more sides to every ring

const r3BodyCache = new Map();
function r3Body(build, g) {                                 // one of six bodies: its sizes and its joints
  if (P3.on) return p3Body(build, g);                       // the new people (src/people-3d.js): the same poses on a real body
  const key = build + (g ? '.f' : '.m');
  let B = r3BodyCache.get(key);
  if (B) return B;
  B = { ...R3_BUILDS[build], tup:1, hipw:1, waist:1, key };
  if (g) for (const k in R3_FEMALE) B[k] = k === 'sx' || k === 'limb' || k === 'neck' ? B[k]*R3_FEMALE[k] : R3_FEMALE[k];
  B.knee = R3_ANKLE + (B.hip - R3_ANKLE)*0.53;
  B.hx = 0.10*B.tw**0.6*B.hipw**0.5;
  B.pivot = B.hip + 0.03;
  r3BodyCache.set(key, B);
  return B;
}

/* ---------- a mesh of rings and stretched spheres ---------- */
const r3Mesh = () => ({ v:[], w:[], f:[], p:[], o:[] });     // corners, their bones, faces, each face's part and the point it faces away from
const r3Vert = (m, p, w) => m.v.push(p) && m.w.push(w) - 1;
const r3Face = (m, idx, part, from) => { m.f.push(idx); m.p.push(R3_PARTS.indexOf(part)); m.o.push(from); };
const R3_X = [1, 0, 0], R3_Y = [0, 1, 0], R3_Z = [0, 0, 1];
// a ring: centre, its two radii, the part up to the next ring, [bone, weight, bone, weight], and its axes when they are not across and ahead
function r3Tube(m, rings, sides, open = false) {
  const segs = Math.round(sides*R3_FINE), ids = [];
  for (const [c, rx, ry, , w, ax = R3_X, ay = R3_Y] of rings) {
    const row = [];
    for (let j = 0; j < segs; j++) {
      const a = 2*Math.PI*j/segs, u = rx*Math.cos(a), v = ry*Math.sin(a);
      row.push(r3Vert(m, [c[0] + ax[0]*u + ay[0]*v, c[1] + ax[1]*u + ay[1]*v, c[2] + ax[2]*u + ay[2]*v], w));
    }
    ids.push(row);
  }
  const mid = (a, b) => a.map((v, i) => (v + b[i])/2);
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < segs; j++) {
    const k = (j + 1)%segs;
    r3Face(m, [ids[i][j], ids[i][k], ids[i+1][k], ids[i+1][j]], rings[i][3], mid(rings[i][0], rings[i+1][0]));
  }
  if (open) return;
  for (const i of [0, rings.length - 1]) {
    const c = r3Vert(m, rings[i][0].slice(), rings[i][4]), part = rings[Math.min(i, rings.length - 2)][3], from = rings[i ? i - 1 : 1][0];
    for (let j = 0; j < segs; j++) r3Face(m, [ids[i][j], ids[i][(j + 1)%segs], c], part, from);
  }
}
function r3Blob(m, c, r, part, w, nu, nv, { keep, shape, warp } = {}) {
  nu = Math.round(nu*R3_FINE); nv = Math.round(nv*R3_FINE);
  const grid = new Map(), dir = (i, j) => { const a = -Math.PI/2 + Math.PI*i/nv, b = 2*Math.PI*j/nu; return [Math.cos(a)*Math.cos(b), Math.cos(a)*Math.sin(b), Math.sin(a)]; };
  const at = (i, j) => {
    const pole = i === 0 || i === nv, key = Math.round(i*4096)*1e6 + (pole ? 0 : Math.round((j%nu)*4096));
    if (!grid.has(key)) {
      const d = dir(i, pole ? 0 : j%nu), k = shape ? shape(d) : 1, [h, z] = warp ? warp(d) : [1, 1];
      grid.set(key, r3Vert(m, [c[0] + r[0]*d[0]*k*h, c[1] + r[1]*d[1]*k*h, c[2] + r[2]*d[2]*k*z], w));
    }
    return grid.get(key);
  };
  for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) {
    let c4 = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]];
    if (keep) {                                             // keep is over 0 where the surface stays: a face across the line is cut along it, so a hairline is a line and not a row of teeth
      const k = c4.map(p => keep(dir(p[0], p[1])));
      if (k.every(v => v <= 0)) continue;
      if (k.some(v => v < 0)) c4 = c4.flatMap((p, n) => {
        const m1 = (n + 1)%4, q = c4[m1], cut = (k[n] > 0) !== (k[m1] > 0) ? k[n]/(k[n] - k[m1]) : -1;
        return [...(k[n] > 0 ? [p] : []), ...(cut >= 0 ? [[p[0] + (q[0] - p[0])*cut, p[1] + (q[1] - p[1])*cut]] : [])];
      });
    }
    const q = c4.map(p => at(p[0], p[1])).filter((a, n, l) => a !== l[(n + l.length - 1)%l.length]);
    if (q.length >= 3) r3Face(m, q, part, c);
  }
}
// Smooth, outward normals over welded corners, a corner for each part it belongs to, and the head and hair a little big for the body.
// Out: ten floats a corner: place, normal, part, two bones and the first one's weight.
const R3_STRIDE = 10;
function r3Finish(m) {
  const heads = m.w.map(w => w.length === 2 && w[0] === R3_B.head), big = p => { p[0] *= R3_HEAD; p[1] *= R3_HEAD; p[2] = R3_NECK + (p[2] - R3_NECK)*R3_HEAD; };
  m.v.forEach((p, i) => { if (heads[i]) big(p); });
  const from = m.f.map((f, i) => { const o = m.o[i].slice(); if (heads[f[0]]) big(o); return o; });
  const weld = new Map(), key = p => p.map(v => Math.round(v*2e4)).join(), at = m.v.map(p => { const k = key(p); let n = weld.get(k); if (!n) weld.set(k, n = [0, 0, 0]); return n; });
  const data = [], index = [], seen = new Map();
  const faces = m.f.map((f, i) => {
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let a = 0; a < f.length; a++) {
      const p = m.v[f[a]], q = m.v[f[(a + 1)%f.length]];
      nx += (p[1] - q[1])*(p[2] + q[2]); ny += (p[2] - q[2])*(p[0] + q[0]); nz += (p[0] - q[0])*(p[1] + q[1]);
      cx += p[0]/f.length; cy += p[1]/f.length; cz += p[2]/f.length;
    }
    if (hyp(nx, ny, nz) < 1e-9) return null;                 // a doubled ring of one size: nothing to see
    const o = from[i], out = nx*(cx - o[0]) + ny*(cy - o[1]) + nz*(cz - o[2]) < 0 ? -1 : 1;
    for (const a of f) { const n = at[a]; n[0] += nx*out; n[1] += ny*out; n[2] += nz*out; }
    return out < 0 ? f.slice().reverse() : f;
  });
  faces.forEach((f, i) => {
    if (!f) return;
    const ids = f.map(a => {
      const k = a*16 + m.p[i];
      if (!seen.has(k)) {
        const n = at[a], l = hyp(n[0], n[1], n[2]) || 1, w = m.w[a];
        seen.set(k, data.length/R3_STRIDE);
        data.push(...m.v[a], n[0]/l, n[1]/l, n[2]/l, m.p[i], w[0], w.length > 2 ? w[2] : w[0], w[1]);
      }
      return seen.get(k);
    });
    for (let a = 2; a < ids.length; a++) index.push(ids[0], ids[a-1], ids[a]);
  });
  return { data:new Float32Array(data), index:new Uint16Array(index) };
}

function r3BodyMesh(B) {
  if (B.mesh) return B.mesh;
  const m = r3Mesh(), b = R3_B, { tw, td, limb:r, sx, hx, hip, knee } = B;
  // the torso: a shirt that flares a little over the shorts, and a chest that tapers into the collar
  const { hipw:h, waist:wa, tup:u } = B;
  const table = [[0.93, 0.205*h, 0.150], [1.00, 0.195*(h + wa)/2, 0.140], [1.10, 0.205*B.belly*wa, 0.150*B.belly], [1.26, 0.240*u, 0.165], [1.36, 0.238*u, 0.145], [1.44, 0.105/tw, 0.092/td]];
  const prof = z => {
    for (let i = 0; i + 1 < table.length; i++) if (z <= table[i+1][0] + 1e-9) {
      const [a, ra, da] = table[i], [c, rb, db] = table[i+1], t = clamp((z - a)/(c - a), 0, 1);
      return [ra + (rb - ra)*t, da + (db - da)*t];
    }
    return table[5].slice(1);
  };
  const spine = z => (z < 1 ? [b.pelvis, 0.7, b.spine, 0.3] : z < 1.12 ? [b.spine, 1] : z < 1.24 ? [b.spine, 0.5, b.chest, 0.5] : [b.chest, 1]);
  const rings = [];
  for (const z of [0.93, 0.98, 1.03, 1.065, 1.10, 1.13, 1.16, 1.195, 1.23, 1.26, 1.29, 1.325, 1.36, 1.385, 1.415, 1.44]) {
    const [rx, ry] = prof(z);
    rings.push([[0, B.gut*Math.max(0, 1 - Math.abs(z - 1.1)/0.2), z], rx*tw, ry*td, 'shirt', spine(z)]);
  }
  r3Tube(m, rings, 14);
  for (const x of [-1, 1]) r3Blob(m, [x*(sx - 0.048), 0, 1.378], [0.104*r, 0.098*r, 0.068*r], 'shirt', [b.chest, 1], 8, 5);   // this and the sleeve are slimmer than the script's: those were sized to read at 60 pixels a metre, and balloon close to
  const sh = tw*h, P = [b.pelvis, 1];
  r3Tube(m, [[[0, 0, 1.01], 0.16*sh, 0.12*td, 'shorts', P], [[0, 0, 0.95], 0.178*sh, 0.132*td, 'shorts', P], [[0, 0, 0.90], 0.200*sh, 0.150*td, 'shorts', P], [[0, 0, hip - 0.08], 0.205*sh, 0.155*td, 'shorts', P]], 14);
  const nk = B.neck;
  r3Tube(m, [[[0, 0.002, 1.425], 0.098*nk, 0.088*nk, 'trim', [b.chest, 1]], [[0, 0.006, 1.468], 0.090*nk, 0.082*nk, 'trim', [b.chest, 0.6, b.neck, 0.4]]], 10);
  r3Tube(m, [[[0, 0, 1.43], 0.07*nk, 0.068*nk, 'skin', [b.chest, 1]], [[0, 0.004, 1.50], 0.066*nk, 0.066*nk, 'skin', [b.neck, 1]], [[0, 0.008, 1.56], 0.066*nk, 0.068*nk, 'skin', [b.neck, 0.01, b.head, 0.99]]], 8);
  for (const x of [1, -1]) {
    const s = x > 0 ? 'R' : 'L', lx = x*hx, T = b['thigh' + s], S = b['shin' + s], F = b['foot' + s], hem = hip - (hip - knee)*0.62;
    // the leg: shorts to the middle of the thigh, a bare knee, a band at the top of the sock
    r3Tube(m, [
      [[lx, 0, hip + 0.04], 0.115*r, 0.120*r, 'shorts', [T, 0.7, b.pelvis, 0.3]], [[lx, 0, hip - 0.06], 0.130*r, 0.135*r, 'shorts', [T, 1]], [[lx, 0, hem], 0.120*r, 0.125*r, 'shorts', [T, 1]],
      [[lx, 0, hem], 0.092*r, 0.098*r, 'skin', [T, 1]], [[lx, 0, knee + 0.07], 0.081*r, 0.086*r, 'skin', [T, 0.95, S, 0.05]], [[lx, 0, knee + 0.02], 0.078*r, 0.082*r, 'skin', [T, 0.6, S, 0.4]], [[lx, 0, knee - 0.05], 0.074*r, 0.078*r, 'skin', [S, 1]],
      [[lx, 0, knee - 0.07], 0.080*r, 0.084*r, 'trim', [S, 1]], [[lx, 0, knee - 0.13], 0.084*r, 0.092*r, 'trim', [S, 1]],
      [[lx, 0, knee - 0.13], 0.084*r, 0.092*r, 'socks', [S, 1]], [[lx, -0.008, knee - 0.21], 0.074*r, 0.082*r, 'socks', [S, 1]], [[lx, 0, R3_ANKLE + 0.04], 0.054*r, 0.058*r, 'socks', [S, 1]], [[lx, 0, R3_ANKLE - 0.02], 0.052*r, 0.054*r, 'socks', [S, 0.5, F, 0.5]],
    ], 9);
    const fr = 0.92 + 0.12*(r - 1);
    r3Tube(m, [[-0.085, 0.055, 0.040, 0.040], [-0.05, 0.070, 0.058, 0.070], [0.02, 0.062, 0.066, 0.062], [0.11, 0.044, 0.070, 0.044], [0.185, 0.034, 0.050, 0.028]].map(([y, z, rx, rz]) => [[lx, y, z], rx*fr, rz, 'boots', [F, 1], R3_X, R3_Z]), 9);
    // the arm: a sleeve with a cuff, a bare forearm, a mitten of a hand
    const ax = x*sx, U = [b['upper' + s], 1], Fo = [b['fore' + s], 1];
    r3Tube(m, [
      [[ax, 0, 1.425], 0.052*r, 0.056*r, 'shirt', U], [[ax, 0, 1.39], 0.080*r, 0.084*r, 'shirt', U], [[ax, 0, 1.33], 0.086*r, 0.087*r, 'shirt', U], [[ax, 0, 1.27], 0.085*r, 0.085*r, 'shirt', U], [[ax, 0, 1.205], 0.085*r, 0.084*r, 'trim', U], [[ax, 0, 1.165], 0.088*r, 0.087*r, 'trim', U],
      [[ax, 0, 1.165], 0.072*r, 0.072*r, 'skin', U], [[ax, 0, R3_ELBOW + 0.01], 0.072*r, 0.072*r, 'skin', [U[0], 0.5, Fo[0], 0.5]], [[ax, 0, R3_ELBOW - 0.08], 0.071*r, 0.071*r, 'skin', Fo], [[ax, 0, R3_WRIST + 0.02], 0.054*r, 0.056*r, 'skin', Fo],
    ], 8);
    r3Blob(m, [ax, 0.004, R3_WRIST - 0.045], [0.050*r**0.5, 0.058*r**0.5, 0.070], 'skin', [b['hand' + s], 1], 8, 5);
  }
  // the head: friendly, a narrower jaw, two eyes, a nose and ears
  const W = [b.head, 1];
  r3Blob(m, R3_SKULL, R3_SKULL_R, 'skin', W, 14, 9, { shape:d => 1 - 0.17*Math.max(0, -d[2])**1.4 });
  for (const x of [-1, 1]) {
    r3Blob(m, [x*0.0515, 0.118, 1.648], [0.0235, 0.012, 0.0275], 'eye', W, 6, 4);
    r3Blob(m, [x*0.120, -0.004, 1.626], [0.018, 0.030, 0.036], 'skin', W, 6, 4);
  }
  r3Blob(m, [0, 0.137, 1.605], [0.022, 0.022, 0.026], 'skin', W, 6, 4);
  r3Blob(m, [0, 0.121, 1.553], [0.036, 0.008, 0.0075], 'eye', W, 6, 3);
  return B.mesh = r3Finish(m);
}

// A smooth cord through [x, y, z, radius] points, for a tail or a plait: its rings stay square to the path. braid knots it, wide flattens it
function r3Rope(m, pts, { sub = 3, braid = 0, wide = 1 } = {}) {
  const n = pts.length - 1, at = i => pts[clamp(i, 0, n)], path = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < sub; j++) {
    const t = j/sub, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    const p = [0, 1, 2].map(k => 0.5*(2*b[k] + (c[k] - a[k])*t + (2*a[k] - 5*b[k] + 4*c[k] - d[k])*t*t + (3*b[k] - a[k] - 3*c[k] + d[k])*t*t*t));
    path.push([...p, b[3] + (c[3] - b[3])*t]);
  }
  path.push(at(n));
  const unit = v => { const l = hyp(v[0], v[1], v[2]) || 1; return v.map(x => x/l); };
  let ax = null;
  r3Tube(m, path.map((c, i) => {
    const p = path[Math.min(i + 1, path.length - 1)], q = path[Math.max(i - 1, 0)], T = unit([p[0] - q[0], p[1] - q[1], p[2] - q[2]]);
    ax ||= Math.abs(T[0]) < 0.8 ? R3_X : R3_Y;
    const d = ax[0]*T[0] + ax[1]*T[1] + ax[2]*T[2];
    ax = unit(ax.map((v, k) => v - T[k]*d));
    const ay = unit([T[1]*ax[2] - T[2]*ax[1], T[2]*ax[0] - T[0]*ax[2], T[0]*ax[1] - T[1]*ax[0]]);
    const k = braid ? 1 + braid*Math.cos(i*Math.PI/2) : 1, lean = braid ? c[3]*braid*0.9*Math.sin(i*Math.PI/2) : 0;
    return [[c[0] + ax[0]*lean, c[1] + ax[1]*lean, c[2] + ax[2]*lean], c[3]*k*wide, c[3]*k, 'lock', [R3_B.head, 1], ax, ay];
  }), 9);
}
function r3HairMesh(style) {
  const m = r3Mesh(), W = [R3_B.head, 1];
  const shell = (scale, keep, part, lump = 0, { nu = 16, nv = 10, c = R3_SKULL, u = 7, v = 5 } = {}) => r3Blob(m, c, R3_SKULL_R.map(r => r*scale), part, W, nu, nv,
    { keep, shape:d => 1 + lump*Math.sin(u*Math.atan2(d[1], d[0]) + 1.3)*Math.sin(v*Math.asin(clamp(d[2], -1, 1)) + 0.6) });
  const line = d => d[2] - 0.12 - 0.45*d[1] + 0.42*Math.max(0, -d[1]);   // a hairline high at the front and low at the back
  const [rx, ry] = R3_SKULL_R;
  switch (style) {
    case 'short': shell(1.075, line, 'hair', 0.035); break;
    case 'shaved': shell(1.018, line, 'shaved'); break;
    case 'big': shell(1.46, d => d[2] + 0.28 - 0.93*Math.max(0, d[1]), 'hair', 0.085, { nu:18, nv:12, c:[0, -0.012, 1.655], u:9, v:7 }); break;
    case 'cap':
      shell(1.115, d => d[2] + 0.42 - 0.95*Math.max(0, d[1]), 'cap', 0.022, { u:8, v:8 });
      r3Tube(m, [[[0, 0.03, 1.490], 0.118, 0.094, 'cap', W], [[0, 0.03, 1.515], 0.118, 0.094, 'cap', W]], 12, true);
      break;
    case 'band':
      shell(1.065, d => d[2] - 0.22 - 0.35*d[1] + 0.42*Math.max(0, -d[1]), 'hair', 0.04);
      r3Tube(m, [[[0, 0.006, 1.668], rx*1.09, ry*1.09, 'cap', W], [[0, 0.006, 1.712], rx*1.05, ry*1.05, 'cap', W]], 16, true);
      break;
    case 'bob': {                                           // the skull's own shape over the crown, then straight down past the jaw to a hem that flares, the face left open
      const clear = d => Math.max(Math.abs(Math.atan2(d[0], d[1])) - 56*Math.PI/180, d[2] - 0.52 + 0.18*d[0]);
      const warp = d => { if (d[2] >= 0) return [1, 1]; const t = -d[2]/0.72; return [(1 + 0.24*t*t)/Math.max(0.2, Math.sqrt(1 - d[2]*d[2])), 1.70]; };
      r3Blob(m, [0, -0.010, 1.630], [0.143, 0.158, 0.176], 'hair', W, 20, 14, { keep:d => Math.min(d[2] + 0.72, clear(d)), warp, shape:d => 1 + 0.018*Math.sin(13*Math.atan2(d[1], d[0])) });
      break;
    }
    default: shell(1.07, line, 'hair', 0.02);
  }
  if (style === 'bun') r3Blob(m, [0, -0.165, 1.775], [0.084, 0.078, 0.080], 'hair', W, 12, 8);
  else if (style === 'pony') {
    r3Tube(m, [[-0.125, 1.70, 0.040], [-0.175, 1.665, 0.058], [-0.205, 1.59, 0.066], [-0.215, 1.50, 0.056], [-0.205, 1.42, 0.034], [-0.195, 1.37, 0.012]].map(([y, z, r]) => [[0, y, z], r, r, 'hair', W]), 9);
    r3Blob(m, [0, -0.122, 1.705], [0.05, 0.03, 0.045], 'cap', W, 8, 5);
  } else if (style === 'plait') {
    [[-0.145, 1.655, 0.052], [-0.178, 1.585, 0.056], [-0.192, 1.515, 0.052], [-0.198, 1.45, 0.046], [-0.198, 1.39, 0.038]].forEach(([y, z, r], i) => r3Blob(m, [i%2 ? -0.012 : 0.012, y, z], [r, r, r*0.82], 'hair', W, 8, 5));
    r3Blob(m, [0, -0.198, 1.345], [0.032, 0.032, 0.026], 'cap', W, 8, 5);
  } else if (style === 'sideplait') r3Rope(m, [[-0.075, -0.128, 1.635, 0.050], [0.035, -0.135, 1.570, 0.060], [0.112, -0.098, 1.530, 0.060], [0.160, -0.030, 1.500, 0.058], [0.178, 0.050, 1.462, 0.056], [0.182, 0.125, 1.395, 0.054], [0.178, 0.178, 1.320, 0.051], [0.172, 0.198, 1.250, 0.046], [0.168, 0.202, 1.195, 0.036], [0.165, 0.202, 1.165, 0.016]], { sub:4, braid:0.22 });
  else if (style === 'bunches') for (const x of [-1, 1]) r3Rope(m, [[x*0.105, -0.030, 1.715, 0.034], [x*0.185, -0.040, 1.705, 0.064], [x*0.232, -0.045, 1.640, 0.074], [x*0.240, -0.045, 1.565, 0.064], [x*0.228, -0.040, 1.500, 0.040], [x*0.215, -0.035, 1.470, 0.014]]);
  else if (style === 'highpony') r3Rope(m, [[0, -0.040, 1.770, 0.056], [0, -0.090, 1.832, 0.066], [0, -0.158, 1.838, 0.072], [0, -0.212, 1.770, 0.072], [0, -0.236, 1.670, 0.064], [0, -0.238, 1.575, 0.044], [0, -0.228, 1.510, 0.020], [0, -0.224, 1.490, 0.008]], { wide:1.25 });
  return r3Finish(m);
}

/* ---------- a pose: where the hips, feet and hands are, as forty numbers, so any two can be mixed ----------
   0 hip x y z, 3 lean, 4 roll, 5 yaw, 6 twist, 7 bend, 8 side bend, 9 head turns x y z; a foot: x y z and its pitch, right 12, left 16; a hand:
   in the chest's space x y z, how far it is held to the ground instead (0 or 1), and x y z there, right 20, left 27; the elbows' poles, right 34, left 37.
   From 40 on, for the new people alone (p3Solve) and nought in every pose here: each foot's turn, knee and toes, then each palm's turn, wrist and curl */
const R3_POSE = 52;
function r3Pose(o) {
  const q = new Float32Array(R3_POSE), set = (at, v) => v.forEach((x, i) => { q[at + i] = x; });
  set(0, o.hip); set(3, [o.lean || 0, o.roll || 0, o.yaw || 0, o.twist || 0, o.bend || 0, o.sbend || 0]); set(9, o.head || [0, 0, 0]);
  set(12, o.foot[0]); set(16, o.foot[1]);
  for (const s of [0, 1]) { const h = o.hand[s], at = 20 + 7*s; if (h[3] === 'w') { q[at + 3] = 1; set(at + 4, h.slice(0, 3)); } else set(at, h.slice(0, 3)); }
  set(34, o.elbow ? o.elbow[0] : [0.45, -1, -0.25]); set(37, o.elbow ? o.elbow[1] : [-0.45, -1, -0.25]);
  return q;
}
function r3Mix(out, a, b, t, legs = t) {                    // legs: how much of b's hips and feet, when the arms move and the stride goes on
  for (let i = 0; i < 20; i++) out[i] = a[i] + (b[i] - a[i])*(i < 5 || i > 11 ? legs : t);
  for (let i = 34; i < R3_POSE; i++) out[i] = a[i] + (b[i] - a[i])*t;
  for (const at of [20, 27]) {
    const wa = a[at + 3], wb = b[at + 3], ca = (1 - t)*(1 - wa), cb = t*(1 - wb), ga = (1 - t)*wa, gb = t*wb;
    for (let i = 0; i < 3; i++) {
      const c = ca + cb > 0 ? (a[at + i]*ca + b[at + i]*cb)/(ca + cb) : 0, g = ga + gb > 0 ? (a[at + 4 + i]*ga + b[at + 4 + i]*gb)/(ga + gb) : 0;
      out[at + i] = c; out[at + 4 + i] = g;
    }
    out[at + 3] = ga + gb;
  }
  return out;
}
function r3Mirror(q) {                                      // the same pose the other way round
  const o = new Float32Array(q);
  o[0] = -q[0]; for (const i of [4, 5, 6, 8, 10, 11]) o[i] = -q[i];
  for (const [a, b, n] of [[12, 16, 4], [20, 27, 7], [34, 37, 3], [40, 43, 3], [46, 49, 3]]) for (let i = 0; i < n; i++) { o[a + i] = q[b + i]; o[b + i] = q[a + i]; }
  for (const i of [12, 16, 20, 24, 27, 31, 34, 37, 40, 43]) o[i] = -o[i];
  return o;
}
const r3Hug = [[R3_BALL[0] + 0.105, R3_BALL[1] - 0.02, R3_BALL[2] + 0.01], [R3_BALL[0] - 0.105, R3_BALL[1] + 0.04, R3_BALL[2] - 0.01]], R3_HUG_ELBOW = [[0.8, -0.7, -0.3], [-0.8, -0.7, -0.3]];
const r3HugOf = B => (B.pp ? { hand:p3Hug, elbow:P3_HUG_ELBOW } : { hand:r3Hug, elbow:R3_HUG_ELBOW });
const r3ClipCache = new Map();
function r3Clips(B) {                                       // the script's targets for this body, and four of the replay's own: the dive for the line
  let c = r3ClipCache.get(B.key);
  if (c) return c;
  const { hx, sx } = B, hz = B.pivot, A = R3_ANKLE, z0 = R3_SHOULDER - 1.18, hug = r3HugOf(B);
  const both = (f, l = f) => [f, [-l[0], ...l.slice(1)]];
  const idle = (b, br) => ({ hip:[0, 0, hz - 0.045 - b], lean:0.06, bend:0.02 + br, head:[-0.03, 0, 0], foot:[[hx*1.55, 0.05, A, 0], [-hx*1.55, -0.05, A, 0]],
    hand:both([sx + 0.055, 0.05, z0 - 0.50]), elbow:both([0.7, -1, 0]) });
  const stance = [[hx*1.3, 0.24, A, 0], [-hx*1.3, -0.22, A + 0.02, -0.3]];
  const poses = {
    idle:[idle(0, 0), idle(0.008, 0.025)],
    pass:[
      { hip:[0, 0, hz - 0.10], lean:0.20, yaw:-0.22, twist:-0.50, foot:stance, head:[-0.05, 0, 0.25], hand:[[0.32, 0.26, z0 - 0.32], [0.14, 0.38, z0 - 0.28]], elbow:[[0.9, -0.5, -0.3], [-0.5, -1, -0.3]] },
      { hip:[0, 0, hz - 0.09], lean:0.18, yaw:0.14, twist:0.34, foot:stance, head:[-0.05, 0, 0.45], hand:[[-0.02, 0.52, z0 - 0.15], [-0.28, 0.46, z0 - 0.13]], elbow:[[0.6, -0.6, -0.6], [-0.7, -0.5, -0.6]] },
      { hip:[0, 0, hz - 0.08], lean:0.14, yaw:0.26, twist:0.56, sbend:0.08, foot:stance, head:[-0.04, 0, 0.55], hand:[[-0.22, 0.56, z0 - 0.10], [-0.52, 0.36, z0 - 0.08]], elbow:[[0.5, -0.5, -0.8], [-0.6, -0.4, -0.8]] },
    ],
    sidestep:[
      { hip:[-0.09, 0.02, hz - 0.07], lean:0.20, roll:-0.05, sbend:-0.12, twist:0.08, head:[-0.08, -0.05, 0.12], foot:[[hx*0.9, 0.16, A + 0.03, -0.3], [-hx*2.0, 0.02, A, 0]], ...hug },
      { hip:[-0.17, 0.03, hz - 0.12], lean:0.24, roll:-0.13, sbend:-0.30, twist:0.16, head:[-0.1, -0.14, 0.20], foot:[[-hx*0.1, 0.10, A + 0.09, -0.5], [-hx*3.0, 0.02, A, 0]], ...hug },
      { hip:[-0.13, 0.05, hz - 0.16], lean:0.26, roll:-0.04, sbend:-0.10, head:[-0.1, 0, -0.05], foot:[[hx*0.5, 0.10, A + 0.13, -0.4], [-hx*3.3, 0, A, 0.05]], ...hug },
      { hip:[0.04, 0.08, hz - 0.09], lean:0.24, roll:0.12, sbend:0.14, twist:-0.10, head:[-0.1, 0.05, -0.18], foot:[[hx*3.0, 0.14, A + 0.07, 0.1], [-hx*2.9, -0.10, A + 0.03, -0.7]], ...hug },
      { hip:[0.16, 0.08, hz - 0.10], lean:0.22, roll:0.17, sbend:0.18, twist:-0.14, head:[-0.08, 0.08, -0.20], foot:[[hx*3.6, 0.10, A, 0], [-hx*0.7, -0.12, A + 0.12, -0.8]], ...hug },
      { hip:[0.09, 0.05, hz - 0.06], lean:0.20, roll:0.08, sbend:0.08, twist:-0.06, head:[-0.06, 0.03, -0.08], foot:[[hx*2.2, 0.08, A, 0], [hx*0.1, 0.12, A + 0.10, -0.3]], ...hug },
    ],
    tackle:[
      { hip:[0, -0.08, hz - 0.24], lean:0.72, bend:0.18, head:[-0.25, 0, 0], foot:[[hx*1.1, 0.30, A, 0.1], [-hx*1.1, -0.56, A + 0.05, -0.8]], hand:both([0.20, 0.45, z0 - 0.10]), elbow:both([0.7, -0.2, -1]) },
      { hip:[0, -0.12, hz - 0.36], lean:1.02, bend:0.15, head:[-0.45, 0, 0], foot:[[hx*1.1, 0.05, A, -0.3], [-hx*1.1, -0.70, A + 0.12, -1.0]], hand:both([0.08, 0.50, z0 - 0.02]), elbow:both([1, 0, -1]) },
      { hip:[0, -0.25, hz - 0.50], lean:1.34, bend:0.10, head:[-0.80, 0, 0], foot:[[hx, -0.78, A + 0.22, -1.3], [-hx, -0.92, A + 0.34, -1.3]], hand:both([0.14, 0.62, z0 + 0.04]), elbow:both([1, 0, -1]) },
    ],
    fall:[
      { hip:[0, 0.02, hz - 0.22], lean:0.62, bend:0.2, head:[-0.2, 0, 0], foot:[[hx*1.2, -0.18, A, -0.3], [-hx*1.2, -0.42, A + 0.10, -0.8]], hand:both([0.28, 0.36, z0 - 0.18]), elbow:both([0.8, -0.5, -0.3]) },
      { hip:[0, -0.04, hz - 0.44], lean:0.92, bend:0.2, head:[-0.45, 0, 0], foot:[[hx*1.2, -0.50, A + 0.02, -1.1], [-hx*1.2, -0.56, A + 0.02, -1.1]], hand:[[sx*0.9, 0.52, 0.10, 'w'], [-sx*0.9, 0.56, 0.10, 'w']], elbow:both([0.8, -0.3, -0.2]) },
      { hip:[0, -0.10, hz - 0.62], lean:1.30, bend:0.12, head:[-1.0, 0, 0], foot:[[hx*1.1, -0.72, A + 0.02, -1.4], [-hx*1.1, -0.76, A + 0.02, -1.4]], hand:[[sx*1.1, 0.55, 0.07, 'w'], [-sx*1.1, 0.62, 0.07, 'w']], elbow:both([0.9, -0.2, -0.1]) },
    ],
    lying:[{ hip:[0, -0.12, 0.155], lean:Math.PI/2 - 0.02, head:[-Math.PI/2 + 0.25, 0.75, 0], foot:[[hx*1.25, -0.82, 0.115, -2.55], [-hx, -0.82, 0.115, -2.55]], hand:[[sx + 0.16, 0.62, 0.06, 'w'], [-sx - 0.06, -0.02, 0.07, 'w']], elbow:both([1, 0, 0.4]) }],
    getup:[
      { hip:[0, -0.10, hz - 0.50], lean:1.10, bend:0.25, head:[-0.7, 0, 0], foot:[[hx*1.2, -0.60, A + 0.01, -1.25], [-hx*1.2, -0.64, A + 0.01, -1.25]], hand:both([sx*1.05, 0.46, 0.09, 'w']), elbow:both([0.8, -0.3, -0.2]) },
      { hip:[0, -0.06, hz - 0.36], lean:0.70, bend:0.25, head:[-0.35, 0, 0], foot:[[hx*1.2, 0.24, A, 0], [-hx*1.2, -0.42, A + 0.01, -1.15]], hand:[[0.26, 0.30, z0 - 0.38], [-0.26, 0.22, z0 - 0.40]], elbow:both([0.8, -0.5, -0.3]) },
      { hip:[0, -0.02, hz - 0.18], lean:0.34, bend:0.15, head:[-0.14, 0, 0], foot:[[hx*1.3, 0.12, A, 0], [-hx*1.3, -0.18, A, -0.3]], hand:[[sx + 0.06, 0.14, z0 - 0.44], [-sx - 0.06, 0.10, z0 - 0.46]], elbow:both([0.8, -0.9, -0.1]) },
    ],
    catch:[{ hip:[0, 0, hz - 0.08], lean:0.12, bend:0.04, head:[-0.04, 0, 0], foot:[[hx*1.5, 0.16, A, 0], [-hx*1.5, -0.12, A, -0.2]], hand:both([0.14, 0.38, z0 + 0.03]), elbow:both([0.8, -0.3, -0.8]) }],
    // down with the ball: on his front, the ball held out beside him in both hands
    hold:[{ hip:[0, -0.12, 0.155], lean:Math.PI/2 - 0.02, head:[-Math.PI/2 + 0.45, 0.35, 0], foot:[[hx*1.25, -0.82, 0.115, -2.55], [-hx, -0.82, 0.115, -2.55]], hand:[[0.27, 0.70, 0.13, 'w'], [0.06, 0.76, 0.13, 'w']], elbow:[[1, 0, 0.3], [-1, 0, 0.3]] }],
    // the dive: the launch off one foot, full stretch, the ball down first, the slide, and his head up for the camera. The engine scores the line crossed; how he goes over it is the replay's own
    dive:[
      { hip:[0, 0.06, hz - 0.20], lean:0.70, bend:0.14, head:[-0.40, 0, 0], foot:[[hx, 0.10, A, -0.4], [-hx, -0.62, A + 0.22, -1.0]], hand:[[0.15, 0.40, z0 - 0.02], [-0.06, 0.44, z0 - 0.04]], elbow:both([0.8, -0.4, -0.6]) },
      { hip:[0, 0.02, 0.60], lean:1.26, bend:0.06, head:[-0.85, 0, 0], foot:[[hx, -0.70, 0.42, -1.2], [-hx, -0.80, 0.56, -1.3]], hand:[[0.12, 0.44, z0 + 0.22], [-0.09, 0.46, z0 + 0.20]], elbow:both([0.9, -0.1, -0.8]) },
      { hip:[0, -0.02, 0.30], lean:1.60, bend:-0.04, head:[-1.20, 0, 0], foot:[[hx, -0.76, 0.30, -1.9], [-hx, -0.84, 0.44, -1.8]], hand:[[0.12, 0.98, 0.13, 'w'], [-0.09, 1.00, 0.13, 'w']], elbow:both([1, 0, 0.1]) },
      { hip:[0, -0.06, 0.165], lean:Math.PI/2 - 0.04, bend:-0.10, head:[-0.95, 0, 0], foot:[[hx*1.3, -0.78, 0.12, -2.45], [-hx*1.2, -0.76, 0.26, -2.35]], hand:[[0.12, 0.94, 0.125, 'w'], [-0.09, 0.96, 0.125, 'w']], elbow:both([1, 0, 0.2]) },
      { hip:[0, -0.06, 0.165], lean:Math.PI/2 - 0.12, bend:-0.34, head:[-0.12, 0, 0], foot:[[hx*1.3, -0.72, 0.16, -2.35], [-hx*1.2, -0.70, 0.34, -2.2]], hand:[[0.12, 0.84, 0.125, 'w'], [-0.09, 0.86, 0.125, 'w']], elbow:both([1, 0, 0.1]) },
    ],
  };
  if (B.pp) p3Poses(B, poses, both, hug);
  c = {};
  for (const k in poses) c[k] = poses[k].map(r3Pose);
  for (const k of ['pass', 'sidestep']) c[k + 'Flip'] = c[k].map(r3Mirror);
  c.ball = {};                                              // a man with the ball keeps both hands on it as he goes down
  for (const k of ['tackle', 'fall', 'getup']) c.ball[k] = poses[k].map(p => r3Pose({ ...p, ...hug }));
  for (const set of [c, c.ball]) for (const k of ['tackle', 'fall', 'lying', 'getup', 'hold', 'dive']) for (const q of set[k] || []) r3Settle(q, B);
  c.ball.lying = c.hold;
  r3ClipCache.set(B.key, c);
  return c;
}

// A picture 90 pixels high hides a hip or a shin that is ten centimetres into the turf. A camera at grass height does not: a pose on the ground is
// raised, once, until the lowest of him rests on it
function r3Settle(q, B) {
  if (B.pp) return p3Settle(q, B);
  const v = r3BodyMesh(B).data, out = { bones:new Float32Array(R3_BONES.length*12), ball:null, head:null, chest:null }, H = r3Settled ||= R3_BONES.map(b => (/^(pelvis|spine|chest|neck|head)$/.test(b) ? 0 : /^(thigh|shin)/.test(b) ? (b.endsWith('R') ? 1 : 2) : 3));
  for (let go = 0; go < 5; go++) {
    const b = r3Solve(q, B, out).bones, low = [0, 0, 0, 0];
    for (let o = 0; o < v.length; o += R3_STRIDE*2) {
      const z = k => { const a = v[o+k]*12 + 8; return b[a]*v[o] + b[a+1]*v[o+1] + b[a+2]*v[o+2] + b[a+3]; }, h = H[v[o+7]];
      low[h] = Math.min(low[h], z(7)*v[o+9] + z(8)*(1 - v[o+9]) + 0.012);
    }
    if (low[0] > -0.002 && low[1] > -0.002 && low[2] > -0.002) break;
    q[2] -= Math.min(low[0], 0.5*low[1], 0.5*low[2]); q[14] -= low[1]; q[18] -= low[2];
  }
}
let r3Settled = null;
const R3_SOLE = [[0.185, -0.066], [0.11, -0.098], [0.02, -0.098], [-0.085, -0.062]];   // the boot under the ankle: ahead, up
const r3Sole = p => { const c = Math.cos(p), s = Math.sin(p); let low = 0; for (const [y, z] of R3_SOLE) low = Math.min(low, y*s + z*c); return -low; };

/* ---------- the stride ----------
   A gait at any speed: half a step a, the part of the cycle f a foot is down, the knee's lift, the lean, the bob and the drop of the hips, the arms.
   A planted foot runs back at 2a/f metres a cycle, so a man whose cycle turns once every 2a/f metres never skates. Run and Sprint are the match's. */
const R3_GAITS = [
  { v:0.9, a:0.20, f:0.62, lift:0.05, lean:0.05, bob:-0.006, drop:0.045, arm:0.35 },
  { v:1.8, a:0.31, f:0.57, lift:0.08, lean:0.06, bob:-0.012, drop:0.050, arm:0.55 },
  { v:3.4, a:0.27, f:0.34, lift:0.18, lean:0.10, bob:0.014, drop:0.060, arm:0.80 },
  { v:5.6, a:0.255, f:0.22, lift:0.30, lean:0.16, bob:0.018, drop:0.062, arm:1.00 },
  { v:8.2, a:0.285, f:0.19, lift:0.40, lean:0.34, bob:0.022, drop:0.078, arm:1.25 },
];
function r3Gait(v) {
  const G = P3.on ? P3_GAITS : R3_GAITS; let i = 1;
  while (i < G.length - 1 && G[i].v < v) i++;
  const p = G[i-1], q = G[i], t = clamp((v - p.v)/(q.v - p.v), 0, 1), o = {};
  for (const k in p) o[k] = p[k] + (q[k] - p[k])*t;
  o.length = 2*o.a/o.f;
  return o;
}
function r3Step(t, g, out) {                                // one ankle over a cycle: planted and running back, then through the air
  t -= Math.floor(t);
  if (t < g.f) {
    const u = t/g.f, p = -0.55*Math.max(0, (u - 0.6)/0.4)**2;
    out[0] = g.a*(1 - 2*u); out[1] = R3_ANKLE + 0.13*Math.sin(-p); out[2] = p;
    return out;
  }
  const u = (t - g.f)/(1 - g.f), k = Math.min(1, g.lift/0.25);
  out[0] = -g.a + 2*g.a*u*u*(3 - 2*u);
  out[1] = R3_ANKLE + 0.06*(1 - u)**3 + g.lift*Math.sin(Math.PI*u**0.72);
  out[2] = -0.55*(1 - u)**1.5*(0.5 + 0.5*k) + 0.28*Math.max(0, (u - 0.72)/0.28);
  return out;
}
const r3Ankle = [0, 0, 0];
// phase 0 to 1, the right foot landing at 0; carry: how much of the ball he has; way: the line he runs on, turned from the way he faces, to his right
function r3Stride(out, B, phase, g, carry = 0, way = 0) {
  if (B.pp) return p3Stride(out, B, phase, g, carry, way);
  const { hx, sx } = B, fly = (g.f + 0.5)/2, swing = Math.cos(2*Math.PI*(phase - (1 + g.f)/2)), z0 = R3_SHOULDER - 1.18, big = Math.min(1, g.arm);
  out.fill(0);
  out[0] = 0.012*swing; out[2] = B.pivot - g.drop + g.bob*Math.cos(4*Math.PI*(phase - fly));
  out[3] = g.lean*(1 + 0.15*carry); out[4] = -0.03*swing; out[5] = 0.16*swing*big; out[6] = -(0.42 - 0.18*carry)*swing*big; out[7] = 0.08;
  out[9] = -out[3]*0.45; out[11] = 0.02*swing;
  const c = Math.cos(way), s = Math.sin(way);
  for (const x of [1, -1]) {
    const f = x > 0 ? 12 : 16, h = x > 0 ? 20 : 27, e = x > 0 ? 34 : 37, [y, z, p] = r3Step(phase + (x > 0 ? 0 : 0.5), g, r3Ankle), q = -swing*x;
    out[f] = x*hx*0.82 + s*y; out[f+1] = c*y; out[f+2] = z; out[f+3] = p;
    const hold = x > 0 ? r3Hug[0] : r3Hug[1], sway = 0.022*swing*big;
    const free = [x*(sx + 0.012), 0.03 + g.arm*0.27*q, z0 - 0.385 - 0.09*(1 - big) + 0.10*Math.max(0, q)**1.5 + 0.03*Math.max(0, -q)];
    for (let i = 0; i < 3; i++) out[h+i] = free[i] + ((hold[i] + (i ? 0 : sway)) - free[i])*carry;
    out[e] = x*(0.5 + 0.3*carry); out[e+1] = -1 + 0.3*carry; out[e+2] = -0.35 + 0.05*carry;
  }
  return out;
}

/* ---------- joints from a pose ---------- */
const r3Mul = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[3*i+j] = a[3*i]*b[j] + a[3*i+1]*b[3+j] + a[3*i+2]*b[6+j]; return o; };
const r3At = (m, x, y, z, o) => [o[0] + m[0]*x + m[1]*y + m[2]*z, o[1] + m[3]*x + m[4]*y + m[5]*z, o[2] + m[6]*x + m[7]*y + m[8]*z];
const r3Rx = a => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const r3Ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const r3Rz = a => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
const r3Unit = v => { const l = hyp(v[0], v[1], v[2]); return l > 1e-6 ? [v[0]/l, v[1]/l, v[2]/l] : [0, 1, 0]; };
const r3Cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const r3Dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
// Bones go out as three rows of four: the turn from where the bone was made to where it is, and the shift that keeps its joint on the joint
function r3Bone(out, bone, R, joint, rest) {
  const at = bone*12;
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) out[at + 4*i + j] = R[3*i+j];
    out[at + 4*i + 3] = joint[i] - R[3*i]*rest[0] - R[3*i+1]*rest[1] - R[3*i+2]*rest[2];
  }
}
// Two bones from a joint to a target, bent towards the pole. back: an arm, whose elbow goes behind it, as a knee goes ahead
function r3Limb(root, target, L1, L2, pole, back) {
  let d = [target[0] - root[0], target[1] - root[1], target[2] - root[2]], D = hyp(d[0], d[1], d[2]);
  const most = 0.998*(L1 + L2), least = Math.abs(L1 - L2) + 1e-3;
  const u = r3Unit(d); D = clamp(D, least, most);
  target = [root[0] + u[0]*D, root[1] + u[1]*D, root[2] + u[2]*D];
  const a = (L1*L1 - L2*L2 + D*D)/(2*D), h = Math.sqrt(Math.max(0, L1*L1 - a*a)), k = r3Dot(pole, u);
  const p = r3Unit([pole[0] - u[0]*k, pole[1] - u[1]*k, pole[2] - u[2]*k]);
  const mid = [root[0] + u[0]*a + p[0]*h, root[1] + u[1]*a + p[1]*h, root[2] + u[2]*a + p[2]*h];
  const y1 = r3Unit([mid[0] - root[0], mid[1] - root[1], mid[2] - root[2]]), q = r3Dot(p, y1), z1 = r3Unit([p[0] - y1[0]*q, p[1] - y1[1]*q, p[2] - y1[2]*q]);
  const x = r3Cross(y1, z1), y2 = r3Unit([target[0] - mid[0], target[1] - mid[1], target[2] - mid[2]]), z2 = r3Cross(x, y2), s = back ? -1 : 1;
  const turn = (y, z) => [s*x[0], s*z[0], -y[0], s*x[1], s*z[1], -y[1], s*x[2], s*z[2], -y[2]];
  return { A:turn(y1, z1), mid, C:turn(y2, z2), end:target };
}
const r3Solved = { bones:new Float32Array(R3_BONES.length*12), ball:[0, 0, 0], head:[0, 0, 0], chest:null };
function r3Solve(q, B, out = r3Solved) {
  if (B.pp) return p3Solve(q, B);
  const b = R3_B, bones = out.bones, hip = [q[0], q[1], q[2]];
  const Rp = r3Mul(r3Rz(q[5]), r3Mul(r3Ry(q[4]), r3Rx(-q[3]))), half = r3Mul(r3Rz(q[6]/2), r3Mul(r3Rx(-q[7]/2), r3Ry(q[8]/2)));
  r3Bone(bones, b.pelvis, Rp, hip, [0, 0, B.pivot]);
  const Rs = r3Mul(Rp, half), js = r3At(Rp, 0, 0, 1 - B.pivot, hip);
  r3Bone(bones, b.spine, Rs, js, [0, 0, 1]);
  const Rc = r3Mul(Rs, half), jc = r3At(Rs, 0, 0, 0.18, js);
  r3Bone(bones, b.chest, Rc, jc, [0, 0, 1.18]);
  const jn = r3At(Rc, 0, 0, 0.26, jc), Rh = r3Mul(r3Rz(q[11]), r3Mul(r3Ry(q[10]), r3Rx(q[9])));
  // the neck: halfway between the chest and the head
  const up = r3Unit([Rc[2] + Rh[2], Rc[5] + Rh[5], Rc[8] + Rh[8]]), ac = [Rc[0] + Rh[0], Rc[3] + Rh[3], Rc[6] + Rh[6]], k = r3Dot(ac, up);
  const nx = r3Unit([ac[0] - up[0]*k, ac[1] - up[1]*k, ac[2] - up[2]*k]), ny = r3Cross(up, nx), Rn = [nx[0], ny[0], up[0], nx[1], ny[1], up[1], nx[2], ny[2], up[2]];
  r3Bone(bones, b.neck, Rn, jn, [0, 0, 1.44]);
  const jh = r3At(Rn, 0, 0, 0.08, jn);
  r3Bone(bones, b.head, Rh, jh, [0, 0, 1.52]);
  out.head = r3At(Rh, 0, 0, 0.12, jh); out.chest = jc;
  const hands = [];
  for (const x of [1, -1]) {
    const s = x > 0 ? 'R' : 'L', f = x > 0 ? 12 : 16, h = x > 0 ? 20 : 27, e = x > 0 ? 34 : 37, lx = x*B.hx, ax = x*B.sx;
    const hj = r3At(Rp, lx, 0, B.hip - B.pivot, hip), leg = r3Limb(hj, [q[f], q[f+1], Math.max(q[f+2], r3Sole(q[f+3]))], B.hip - B.knee, B.knee - R3_ANKLE, r3At(Rp, x*0.15, 1, 0, [0, 0, 0]), false);
    r3Bone(bones, b['thigh' + s], leg.A, hj, [lx, 0, B.hip]);
    r3Bone(bones, b['shin' + s], leg.C, leg.mid, [lx, 0, B.knee]);
    r3Bone(bones, b['foot' + s], r3Mul(r3Rz(q[5]*0.5), r3Rx(q[f+3])), leg.end, [lx, 0, R3_ANKLE]);
    const sj = r3At(Rc, ax, 0, R3_SHOULDER - 1.18, jc), c = r3At(Rc, q[h], q[h+1], q[h+2], jc), w = q[h+3];
    const to = [0, 1, 2].map(i => c[i]*(1 - w) + q[h+4+i]*w);
    to[2] = Math.max(to[2], 0.085);
    const arm = r3Limb(sj, to, R3_SHOULDER - R3_ELBOW, R3_ELBOW - R3_WRIST, r3At(Rc, q[e], q[e+1], q[e+2], [0, 0, 0]), true);
    r3Bone(bones, b['upper' + s], arm.A, sj, [ax, 0, R3_SHOULDER]);
    r3Bone(bones, b['fore' + s], arm.C, arm.mid, [ax, 0, R3_ELBOW]);
    r3Bone(bones, b['hand' + s], arm.C, arm.end, [ax, 0, R3_WRIST]);
    hands.push(arm.end);
  }
  out.ball = [0, 1, 2].map(i => (hands[0][i] + hands[1][i])/2);
  return out;
}

/* ---------- a man through a recorded clip ----------
   The film is fifteen frames a second. The match's replay picks a picture for each; here the stride, the turn, the lean and every fall are read
   from the whole clip once, so the same instant always gives the same man, whichever way it is played. */
const R3_FALL = 4, R3_RISE = 5, R3_DIVE = 0.24, R3_TAU = Math.PI*2;
const r3Wrap = a => a - R3_TAU*Math.round(a/R3_TAU);
const r3Smooth = t => { t = clamp(t, 0, 1); return t*t*(3 - 2*t); };
function r3Blur(list, n) {                                  // a soft average over n frames each way
  return list.map((_, i) => { let s = 0, w = 0; for (let j = Math.max(0, i - n); j <= Math.min(list.length - 1, i + n); j++) { const k = n + 1 - Math.abs(i - j); s += list[j]*k; w += k; } return s/w; });
}
/* After a duel, and at some tackles, the match puts a man straight where he ends up, as much as 2.8 m in one step. Nobody sees it from up in the
   stand; from here he would vanish and come back. So a move no man could run is shared over the three frames on each side of it, as a lunge. The
   first place and the last stay as recorded */
function r3Lunge(x, y, F, rate) {
  const n = x.length, X = x.slice(), Y = y.slice(), time = k => Math.max(1e-3, rate ? (F[k].step - F[k-1].step)*rate : F[k].t - F[k-1].t);   // by the engine's count: on a phone that drops frames the clock and the steps part company
  const ran = (k, d) => (k > 0 && k < n && hyp(x[k] - x[k-1], y[k] - y[k-1]) <= 12*time(k) ? (d[k] - d[k-1])/time(k) : null);
  for (let k = 1; k < n; k++) {
    if (ran(k, x) !== null) continue;
    const a = Math.min(3, k - 1), b = Math.min(3, n - 1 - k), usual = d => { const l = [ran(k - 1, d), ran(k + 1, d)].filter(v => v !== null); return l.length ? time(k)*l.reduce((p, q) => p + q)/l.length : 0; };
    const ex = x[k] - x[k-1] - usual(x), ey = y[k] - y[k-1] - usual(y);
    for (let m = k - a; m < k + b; m++) { const w = r3Smooth((m - k + 1 + a)/(a + b + 1)) - (m >= k ? 1 : 0); X[m] += ex*w; Y[m] += ey*w; }
  }
  return [X, Y];
}
function r3Track(shot, i, held = shot.frames.map(f => f.held)) {
  const F = shot.frames, n = F.length, j = i*DAY_FILM.stride, p = M.players[i], look = lookOf(p), sc = look.h/1.8;
  const at = k => F[clamp(k, 0, n - 1)], col = o => F.map(f => f.poses[j + o]);
  const o = F[0], e = at(n - 2), rate = e.step > o.step ? (e.t - o.t)/(e.step - o.step) : 0;
  const [x, y] = r3Lunge(col(0), col(1), F, rate), state = col(6), vx = [], vy = [];
  for (let k = 0; k < n; k++) {                             // the last frame is stamped one step on, though two may have run at 30 frames a second: it is timed by the engine's own count
    const p = Math.max(0, k - 1), q = Math.min(n - 1, k + 1), a = F[p], b = F[q], dt = Math.max(1e-3, k >= n - 2 && rate ? (b.step - a.step)*rate : b.t - a.t);
    vx.push((x[q] - x[p])/dt); vy.push((y[q] - y[p])/dt);
  }
  const sx = r3Blur(vx, 2), sy = r3Blur(vy, 2), speed = sx.map((v, k) => hyp(v, sy[k]));
  let turn = 0;
  const raw = F.map((f, k) => { const a = Math.atan2(f.poses[j+3], f.poses[j+2]); turn = k ? turn + r3Wrap(a - turn) : a; return turn; }), yaw = r3Blur(raw, 2);
  const back = [], way = r3Blur(speed.map((v, k) => {
    let a = v > 0.8 ? r3Wrap(Math.atan2(sy[k], sx[k]) - yaw[k]) : 0;
    back[k] = Math.abs(a) > 1.9 ? -1 : 1;
    if (back[k] < 0) a = r3Wrap(a - Math.PI);
    return clamp(a, -1, 1);
  }), 2);
  const phase = [artStrideStart(p)];
  for (let k = 1; k < n; k++) phase[k] = phase[k-1] + back[k]*hyp(x[k] - x[k-1], y[k] - y[k-1])/(sc*r3Gait((speed[k] + speed[k-1])/2).length);
  const acc = (v, k) => (v[Math.min(n - 1, k + 1)] - v[Math.max(0, k - 1)])/Math.max(1e-3, at(k + 1).t - at(k - 1).t);
  const bank = r3Blur(sx.map((_, k) => clamp(0.055*(acc(sy, k)*Math.cos(yaw[k]) - acc(sx, k)*Math.sin(yaw[k])), -0.34, 0.34)*r3Smooth((speed[k] - 1)/3)), 2);
  const push = r3Blur(sx.map((_, k) => clamp(0.022*(acc(sx, k)*Math.cos(yaw[k]) + acc(sy, k)*Math.sin(yaw[k])), -0.16, 0.16)), 2);
  const holds = r3Blur(held.map(h => (h === i ? 1 : 0)), 1);
  const downs = [], throws = [], takes = [], steps = col(7), cuts = [];
  for (let k = 0; k < n; k++) {
    if (state[k] < 0 && !(k && state[k-1] < 0)) { let e = k; while (e + 1 < n && state[e+1] < 0) e++; downs.push({ s:k, e }); }
    if (F[k].release?.from === i && !(k && F[k-1].release?.from === i)) throws.push({ k, flip:F[k].release.flip });
    if (k && held[k] === i && held[k-1] < 0) takes.push(k);
    if (steps[k]) {                                         // each Side Step on its own, to the side he set off for
      const c = cuts[cuts.length-1], more = k && c?.e === k - 1 && steps[k]*steps[k-1] > 0 && Math.abs(steps[k]) >= Math.abs(steps[k-1]);
      if (more) c.e = k; else cuts.push({ s:k, e:k, right:steps[k]*Math.cos(yaw[k]) > 0 });
    }
  }
  if (state[n-1] > 0) downs.push({ s:n, e:n });             // still in the tackle as the film ends: he falls out of it after
  return { i, p, look, sc, body:r3Body(artBuild(look.b), look.g), x, y, vx:sx, vy:sy, state, speed, yaw, way, phase, bank, push, holds, downs, throws, takes, steps, cuts, tail:n > 1 ? Math.min(1, (F[n-1].t - F[n-2].t)*DAY_FILM.hz) : 1 };
}
const r3Read = (list, k, u) => { const a = list[k], b = list[Math.min(list.length - 1, k + 1)]; return a + (b - a)*u; };
function r3Curve(list, k, u) {                              // through the recorded places without a corner at each one
  const n = list.length - 1, b = list[k], c = list[Math.min(n, k + 1)], a = k ? list[k-1] : 2*b - c, d = k + 2 <= n ? list[k+2] : 2*c - b;
  return b + 0.5*u*(c - a + u*(2*a - 5*b + 4*c - d + u*(3*(b - c) + d - a)));
}
// Where he is, and the metres run past the last frame, where each man runs on and pulls up and the scorer slides
function r3Where(track, at, after = 0, dive = false) {
  const n = track.x.length - 1, k = Math.min(n, Math.floor(at)), u = at - k, x = r3Curve(track.x, k, u), y = r3Curve(track.y, k, u);
  if (!(after > 0) || (track.state[n] < 0 && !dive)) return [x, y, 0];
  const drag = dive ? 2.6 : 2.4, v = (1 - Math.exp(-drag*after))/drag;
  return [clamp(x + track.vx[n]*v, 0.6, 119.4), clamp(y + track.vy[n]*v, -1.5, 71.5), v];
}
const r3A = new Float32Array(R3_POSE), r3C = new Float32Array(R3_POSE);
function r3Keys(out, base, keys, u) {                       // u runs along base, key 1, key 2...; null is the base again
  const k = clamp(Math.floor(u), 0, keys.length - 2), t = r3Smooth(u - k);
  return r3Mix(out, keys[k] || base, keys[k+1] || base, t);
}
/* Where man `track` is at frame place `at` (4.5 is halfway between the fifth frame and the sixth), `after` seconds past the last one, and how he
   stands: { x, y, yaw, bank, speed, q (the pose) }. ball: where the ball is, for his eyes. line: he is the scorer, and this many seconds past the
   try line (under 0 before it): he dives. loose: nobody had the ball, and he goes down on it here, [x, y]. */
function r3Man(track, at, after, ball, line = null, loose = null) {
  const dive = line !== null;
  const n = track.x.length - 1, k = Math.min(n, Math.floor(at)), u = at - k, B = track.body, C = r3Clips(B), read = l => r3Read(l, k, u);
  let [x, y, on] = r3Where(track, at, after, dive);
  let speed = read(track.speed), phase = read(track.phase);
  let yaw = read(track.yaw);
  if (loose && dive && line > -R3_DIVE) {                   // to where his hands meet it, by the time he lands
    const w = r3Smooth((line + R3_DIVE)/0.42), a = Math.atan2(loose[1] - track.y[track.y.length - 1], loose[0] - track.x[track.x.length - 1]), reach = 0.86*track.sc;
    x += (loose[0] - Math.cos(a)*reach - x)*w; y += (loose[1] - Math.sin(a)*reach - y)*w; yaw += r3Wrap(a - yaw)*w;
  }
  const carry = r3Smooth(read(track.holds)), way = read(track.way);
  if (on > 0) { phase += speed*on/(track.sc*r3Gait(speed).length); speed *= 1 - on*(dive ? 2.6 : 2.4); }
  const g = r3Gait(speed); g.lean += read(track.push);
  let q = r3Stride(r3A, B, phase, g, carry, way), o = r3C;
  const swap = () => { const t = q; q = o; o = t; };
  const walk = r3Smooth((speed - 0.25)/0.7);
  if (walk < 1) {                                           // standing: his weight from foot to foot, slowly
    const hug = r3HugOf(B).hand, sway = 0.5 + 0.5*Math.sin(at*0.32 + track.i*1.7), S = r3Mix(new Float32Array(R3_POSE), C.idle[0], C.idle[1], sway);
    if (carry > 0) for (let i = 0; i < 3; i++) { S[20+i] += (hug[0][i] - S[20+i])*carry; S[27+i] += (hug[1][i] - S[27+i])*carry; }
    r3Mix(o, S, q, walk); swap();
  }
  const moving = r3Smooth((speed - 1)/2);
  for (const j of track.takes) {                            // hands out for a pass on its way
    const w = r3Smooth((at - (j - 4.5))/3)*(1 - r3Smooth((at - (j - 0.2))/1.6));
    if (w > 0) { r3Mix(o, q, C.catch[0], w, w*(1 - moving)); swap(); }
  }
  for (const { k:j, flip } of track.throws) {               // the wind-up is before the ball goes, the follow-through after it
    const s = at - (j - 0.6);
    if (s < -3 || s > 5) continue;
    const P = flip ? C.passFlip : C.pass, T = r3Keys(new Float32Array(R3_POSE), P[0], [P[0], P[1], P[2]], clamp((s + 0.9)/1.1, 0, 1.999)), w = r3Smooth((s + 3)/2)*(1 - r3Smooth((s - 2)/3));
    r3Mix(o, q, T, w, w*(1 - moving)); swap();
  }
  for (const { s, e, right } of track.cuts) {               // the Side Step: six pictures in 0.36 seconds, eased in and out, and one into the next
    const w = r3Smooth((at - s + 2)/2)*r3Smooth((e + 2 - at)/2)*r3Smooth((carry - 0.2)/0.5);
    if (!(w > 0)) continue;
    const c = clamp(at, s, e), f = Math.floor(c), a = Math.abs(track.steps[f]), b = Math.abs(track.steps[Math.min(e, f + 1)]), P = right ? C.sidestep : C.sidestepFlip;
    r3Mix(o, q, r3Keys(new Float32Array(R3_POSE), P[0], P, clamp(a + (b - a)*(c - f) - 1, 0, 4.999)), w); swap();
  }
  const set = carry > 0.5 ? C.ball : C, s0 = track.state[k], s1 = track.state[Math.min(n, k + 1)];
  if (s0 > 0 || s1 > 0) {                                   // a tackle: the lunge, the wrap, the dive
    const v = s0 > 0 && s1 > 0 ? s0 + (s1 - s0)*u : s0 > 0 ? s0 : s1, w = s0 > 0 && s1 > 0 || s1 < 0 ? 1 : s0 > 0 ? 1 - u : u;
    const T = r3Keys(new Float32Array(R3_POSE), set.tackle[0], set.tackle, clamp(v - 1, 0, 1.999));
    r3Mix(o, q, T, w); swap();
  }
  let down = 0;
  for (const { s, e } of track.downs) {
    const up = e < n, from = s - 1, to = e + 3, room = up ? Math.min(1, (to - Math.max(0, from))/((s ? R3_FALL : 0) + R3_RISE)) : 1, fall = s ? R3_FALL*room : 0, rise = up ? R3_RISE*room : 0;   // up by two frames after the match has him up: he is still slow then
    const now = (at > n - 1 ? n - 1 + (at - n + 1)*track.tail : at) + after*DAY_FILM.hz;   // a fall, or a man getting up, goes on past the end of the film; its last step can be a short one
    if (now < from || (now > to && up)) continue;
    const dived = s && track.state[s-1] > 0, lying = set.lying[0], base = dived && at >= s && now < from + fall ? r3Keys(new Float32Array(R3_POSE), set.tackle[0], set.tackle, clamp(track.state[s-1] - 1, 0, 1.999)) : new Float32Array(q);   // he falls out of the tackle he was in
    const falls = dived ? [null, set.fall[2], lying] : [null, set.fall[0], set.fall[1], set.fall[2], lying], rises = [lying, set.getup[0], set.getup[1], set.getup[2], null];
    if (fall && now < from + fall) { const t = (now - from)/fall; r3Keys(o, base, falls, t*(falls.length - 1)); down = t; }
    else if (rise && now > to - rise) { const t = (now - to + rise)/rise; r3Keys(o, base, rises, t*(rises.length - 1)); down = 1 - t; }
    else { o.set(lying); down = 1; }
    swap();
  }
  if (dive) {
    const t = line + R3_DIVE;                               // he leaves the ground a quarter of a second before the line
    if (t > 0) {
      const base = new Float32Array(q);
      r3Keys(o, base, [null, ...C.dive.slice(0, 4), C.dive[3], C.dive[4]], clamp(t < 0.575 ? t/0.115 : 5 + (t - 0.575)/0.28, 0, 5.999)); swap();
      down = Math.max(down, r3Smooth(t/0.4));
    }
  }
  if (ball && down < 0.5 && carry < 0.5) {                  // everyone without it watches the ball
    const a = r3Wrap(Math.atan2(ball[1] - y, ball[0] - x) - yaw), near = hyp(ball[0] - x, ball[1] - y);
    q[11] += (-clamp(a, -1.15, 1.15)*0.75 - q[11])*(1 - 2*down)*r3Smooth((near - 0.6)/1.5)*r3Smooth((2.75 - Math.abs(a))/0.5);
  }
  return { x, y, yaw, bank:read(track.bank)*(1 - down), speed, carry, down, step:{ phase, a:g.a, f:g.f, length:g.length, back:g.back || 0 }, q, body:B, sc:track.sc, wide:track.look.b/B.b, track };
}

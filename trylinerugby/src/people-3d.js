/* ---------- the 3D replay's new people (27 Dec 2026) ----------
   The owner, of the replay's men: "Too cartoony and blobby currently"; and of the proof beside them: "Yes put in to new 3d model". A real body: one
   mesh of 5,500 corners in six builds, in a kit cut and hung on it, on 32 bones. tools/people makes the file, from MakeHuman data in the public
   domain (tools/people/LICENCES.md). Nothing in it is from a real person, club or recording.
   Everything the replay and the close-ups know about where a man is and what he is doing is as it was. A pose is still src/replay-3d-men.js's list
   of numbers. Here is a second body for it (r3Body), a skeleton that takes the same pose (r3Solve), a stride and the big moves made for longer
   legs, and the drawing. The file comes in the background as a match begins. Until it is in, or if it never comes, or if a phone is too slow for
   it, the men are the ones of before. Changing over waits for a new scene. PEOPLE3D={"on":false} is the game before it.
   Drawing only: no random number, player, clock or camera of the match is read or touched. */
const PEOPLE3D = { on:true, file:'assets/people/people.66daf786af.bin' };
// PEOPLE3D_TUNE
const P3 = { state:'idle', on:false, slow:false, H:null, A:null, pics:null, info:null, gl:null, making:null, tried:0 };
const P3_BONES = ['pelvis', 'spine1', 'spine2', 'spine3', 'neck', 'head', ...['R', 'L'].flatMap(s => ['clav', 'arm', 'fore', 'twist', 'hand', 'finga', 'fingb', 'thua', 'thub', 'thigh', 'calf', 'foot', 'toe'].map(b => b + s))];
const P3_B = Object.fromEntries(P3_BONES.map((b, i) => [b, i]));
const P3_WEAR = { short:['short'], shaved:[], big:['big'], cap:['cap'], band:['crop', 'band'], bun:['bun'], pony:['pony'], plait:['plait'], sideplait:['sideplait'], bunches:['bunches'], highpony:['pony'], bob:['bob'] };   // R3_STYLES to what is put on the head

/* ---------- the file ---------- */
function p3Install(buf) {                                   // the numbers in it: no canvas and no WebGL, so tools/people-3d.mjs can check them in Node
  const view = new DataView(buf); if (view.getUint32(0, true) !== 0x31504c54) throw new Error('not a people file');
  const n = view.getUint32(4, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 8, n))), at = 8 + n, T = { u16:Uint16Array, i16:Int16Array, u8:Uint8Array, i8:Int8Array }, A = {};
  if (H.bones.join() !== P3_BONES.join()) throw new Error('its bones are not these');
  for (const [k, [o, len, ty]] of Object.entries(H.arrays)) A[k] = new T[ty](buf, at + o, len);
  // how far down the sleeve each corner is, for the cuff
  const J = H.builds['medium.m'].joints, P = A['pos.medium.m'], info = new Uint8Array(H.corners*4);
  for (let i = 0; i < H.corners; i++) {
    const p = [P[3*i]/16000, P[3*i+1]/16000, P[3*i+2]/16000]; info[4*i] = A.part[i]; info[4*i+1] = A.ao[i];
    if (A.part[i] === 1 && Math.abs(p[0]) > 0.2) { const [a, b] = J[p[0] > 0 ? 'armR' : 'armL'], d = p3Sub(b, a); info[4*i+2] = clamp(255*r3Dot(d, p3Sub(p, a))/r3Dot(d, d), 0, 255); }
  }
  p3Cut(H, A, info); Object.assign(P3, { H, A, info, file:buf, base:at }); return H;
}
/* What a patterned shirt needs to know of the cloth (p3Sewn, below). H.flat: for each build, how a corner's height and side become its place on the flat shirt. info's fourth: how much of a corner is
   sleeve, 0 to 255, evened out from corner to corner */
function p3Cut(H, A, info) {
  const N = H.corners, P = A['pos.medium.m'], shirt = []; for (let i = 0; i < N; i++) if (A.part[i] === 1) shirt.push(i);
  H.flat = {}; for (const b in H.builds) {
    const Q = A['pos.' + b]; let n = 0, z = 0, q = 0, zz = 0, zq = 0, xx = 0, xq = 0;
    for (const i of shirt) if (Math.abs(P[3*i]) < 2400) { const h = Q[3*i+2]/16000, v = A.pat[2*i+1]/8192, x = Q[3*i]/16000; n++; z += h; q += v; zz += h*h; zq += h*v; xx += x*x; xq += x*A.pat[2*i]/8192; }
    const a = (n*zq - z*q)/(n*zz - z*z); H.flat[b] = [a, (q - a*z)/n, xq/xx];
  }
  const same = new Map(), at = new Int32Array(N).fill(-1); let w = [], n = [];
  for (const i of shirt) { const k = P[3*i] + ',' + P[3*i+1] + ',' + P[3*i+2]; if (!same.has(k)) { same.set(k, w.length); w.push(0); n.push(0); } const j = at[i] = same.get(k); n[j]++; for (let c = 0; c < 4; c++) if (/^(arm|fore)/.test(H.bones[A.bone[4*i+c]])) w[j] += A.weight[4*i+c]; }
  w = w.map((v, j) => v/n[j]);
  for (let go = 0; go < 3; go++) { const s = w.slice(), k = w.map(() => 1); for (let t = 0; t < A.index.length; t += 3) if (at[A.index[t]] >= 0) for (let c = 0; c < 3; c++) { const a = at[A.index[t+c]], b = at[A.index[t+(c+1)%3]]; s[a] += w[b]; s[b] += w[a]; k[a]++; k[b]++; } w = s.map((v, j) => v/k[j]); }
  for (const i of shirt) info[4*i+3] = Math.round(w[at[i]]);
}
function p3Load() {                                         // once a match, over the network or from the service worker's precache
  if (!PEOPLE3D.on || P3.slow || P3.state !== 'idle' || P3.tried > 2 || typeof fetch !== 'function' || typeof createImageBitmap !== 'function') return;
  P3.state = 'loading'; P3.tried++;
  (async () => {
    const r = await fetch(PEOPLE3D.file); if (!r.ok) throw new Error('people: ' + r.status);
    const buf = await r.arrayBuffer(), H = p3Install(buf), pics = {};
    for (const [k, [o, len]] of Object.entries(H.pictures)) pics[k] = await createImageBitmap(new Blob([new Uint8Array(buf, P3.base + o, len)], { type:'image/webp' }), { premultiplyAlpha:'none', colorSpaceConversion:'none' });
    P3.pics = pics; P3.state = 'ready';
  })().catch(() => { P3.state = 'idle'; });                 // the next match tries again; the men of before play this one
}
const p3Coming = () => PEOPLE3D.on && !P3.slow && P3.state !== 'idle';   // here, or on their way
function p3Turn(on = PEOPLE3D.on && P3.state === 'ready' && !P3.slow) {   // only as a scene begins: a man does not change his body in the middle of one
  if (P3.on === on) return;
  P3.on = on; R3.shots = new WeakMap();
}
function p3Drop() {                                         // a phone too slow for them gets the men of before, at the size it first had
  if (!P3.on) return false;
  P3.slow = true; p3Turn(false); R3.scale = 0; R3.gaps.length = 0; return true;
}

/* ---------- small sums ---------- */
const p3Sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], p3Add = (a, b, k = 1) => [a[0] + b[0]*k, a[1] + b[1]*k, a[2] + b[2]*k], p3Len = (a, b) => hyp(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const p3Way = (R, v) => [R[0]*v[0] + R[1]*v[1] + R[2]*v[2], R[3]*v[0] + R[4]*v[1] + R[5]*v[2], R[6]*v[0] + R[7]*v[1] + R[8]*v[2]], p3Back = R => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
const p3About = (a, w) => { const c = Math.cos(w), s = Math.sin(w), k = 1 - c, [x, y, z] = a; return [c + x*x*k, x*y*k - z*s, x*z*k + y*s, y*x*k + z*s, c + y*y*k, y*z*k - x*s, z*x*k - y*s, z*y*k + x*s, c + z*z*k]; };
const p3Frame = (d, h) => { const x = r3Unit(d), z = r3Unit(r3Cross(x, h)), y = r3Cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
const p3Half = (A, B) => { const z = r3Unit([A[2] + B[2], A[5] + B[5], A[8] + B[8]]), a = [A[0] + B[0], A[3] + B[3], A[6] + B[6]], x = r3Unit(p3Add(a, z, -r3Dot(a, z))), y = r3Cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };

/* ---------- a body ----------
   What r3Body gives, for the new mesh: its sizes under the names the poses use, and what the skeleton needs again and again, worked out once */
const p3Bodies = new Map();
function p3Body(build, g) {
  const key = `${build}.${g ? 'f' : 'm'}`; let B = p3Bodies.get(key); if (B) return B;
  const J = P3.H.builds[key].joints, rest = b => J[b][0], sides = {};
  for (const S of ['R', 'L']) {
    const up = p3Sub(rest('fore' + S), rest('arm' + S)), fore = p3Sub(rest('hand' + S), rest('fore' + S)), n = r3Unit(r3Cross(up, fore)), th = p3Sub(rest('calf' + S), rest('thigh' + S)), ca = p3Sub(rest('foot' + S), rest('calf' + S));
    const flat = d => { const u = r3Unit(d); return r3Unit(p3Add([-1, 0, 0], u, u[0])); }, fd = r3Unit(p3Sub(J['finga' + S][1], J['finga' + S][0])), td = r3Unit(p3Sub(rest('thua' + S), rest('hand' + S))), pn = r3Unit(r3Cross(fd, td));
    sides[S] = { up:p3Back(p3Frame(up, n)), fore:p3Back(p3Frame(fore, n)), thigh:p3Back(p3Frame(th, flat(th))), calf:p3Back(p3Frame(ca, flat(ca))), U:hyp(...up), F:hyp(...fore), T:hyp(...th), C:hyp(...ca), fd, knuckle:r3Unit(r3Cross(pn, fd)), palm:p3Sub(rest('finga' + S), rest('hand' + S)), ankle:rest('foot' + S)[2] };
  }
  B = { ...R3_BUILDS[build], key:'new.' + key, name:key, pp:true, J, sides, hip:rest('thighR')[2], hx:rest('thighR')[0], sx:rest('armR')[0], knee:rest('calfR')[2], pivot:rest('pelvis')[2], ankle:rest('footR')[2], shoulder:rest('armR')[2] - rest('neck')[2] };
  p3Bodies.set(key, B); return B;
}
/* Two bones to a place, with a soft end, so that a limb never snaps straight */
function p3Limb(root, to, a, b, pole) {
  const d = p3Sub(to, root), u = r3Unit(d), most = a + b, soft = 0.965*most, end = 0.9985*most; let D = hyp(d[0], d[1], d[2]);
  if (D > soft) D = soft + (end - soft)*(1 - Math.exp((soft - D)/(end - soft)));
  D = Math.max(D, Math.abs(a - b) + 0.02);
  const l = (a*a - b*b + D*D)/(2*D), h = Math.sqrt(Math.max(1e-8, a*a - l*l)), p = r3Unit(p3Add(pole, u, -r3Dot(pole, u))), mid = p3Add(p3Add(root, u, l), p, h), tip = p3Add(root, u, D);
  return { mid, tip, a:r3Unit(p3Sub(mid, root)), b:r3Unit(p3Sub(tip, mid)), n:r3Cross(p, u) };
}
const P3_SOLE = [[0.205, 0.014], [0.13, 0], [0, 0], [-0.062, 0.004]];   // the boot: ahead of the ankle, and how far over its lowest
const p3Sole = (p, A) => { const c = Math.cos(p), s = Math.sin(p); let low = 9; for (const [y, z] of P3_SOLE) low = Math.min(low, y*s + (z - A)*c); return -low; };
const p3Turned = (lean, roll, yaw) => r3Mul(r3Rz(yaw), r3Mul(r3Ry(roll), r3Rx(-lean)));
/* A pose into bones, as r3Solve. The numbers past the fortieth are for this body alone, and nought is no change: each foot's turn, knee and toes, then each palm's turn, wrist and curl */
function p3Solve(q, B) {
  const J = B.J, bones = new Float32Array(P3_BONES.length*12), R = {}, at = {}, hands = [], fores = [];
  const put = (b, M, joint) => { R[b] = M; at[b] = joint; r3Bone(bones, P3_B[b], M, joint, J[b][0]); }, child = (p, b) => p3Add(at[p], p3Way(R[p], p3Sub(J[b][0], J[p][0])));
  put('pelvis', p3Turned(q[3], q[4], q[5]), [q[0], q[1], q[2]]);
  let M = R.pelvis; for (const [b, k, p] of [['spine1', 0.24, 'pelvis'], ['spine2', 0.33, 'spine1'], ['spine3', 0.43, 'spine2']]) { M = r3Mul(M, p3Turned(q[7]*k, q[8]*k, q[6]*k)); put(b, M, child(p, b)); }
  const Rh = r3Mul(r3Rz(q[11]), r3Mul(r3Ry(q[10]), r3Rx(q[9]))), Rc = R.spine3; put('neck', p3Half(Rc, Rh), child('spine3', 'neck')); put('head', Rh, child('neck', 'head'));
  const drop = B.shoulder - (R3_SHOULDER - 1.18), chest = (x, y, z) => p3Add(at.neck, p3Way(Rc, [x, y, z + drop])), Rb = p3Back(Rc), ahead = p3Way(R.pelvis, [0, 1, 0]);
  for (const S of ['R', 'L']) {
    const x = S === 'R' ? 1 : -1, r = x > 0, h = r ? 20 : 27, e = r ? 34 : 37, f = r ? 12 : 16, foot = r ? 40 : 43, hand = r ? 46 : 49, D = B.sides[S], w = q[h+3], c = chest(q[h], q[h+1], q[h+2]), to = [0, 1, 2].map(i => c[i]*(1 - w) + q[h+4+i]*w);
    to[2] = Math.max(to[2], 0.075);
    // the collarbone lifts and comes round with the arm
    const want = p3Way(Rb, r3Unit(p3Sub(to, child('spine3', 'arm' + S)))), lift = clamp(0.42*Math.max(0, want[2] + 0.25), 0, 0.6), round = clamp(0.34*want[1], -0.22, 0.34) + clamp(-want[0]*x*0.25, 0, 0.2);
    put('clav' + S, r3Mul(Rc, r3Mul(r3Rz(x*round), r3Ry(-x*lift))), child('spine3', 'clav' + S));
    const sh = child('clav' + S, 'arm' + S), a = p3Limb(sh, to, D.U, D.F, p3Way(Rc, [q[e], q[e+1], q[e+2]])), Rf = r3Mul(p3Frame(a.b, a.n), D.fore), turn = q[hand], curl = clamp(0.36 + q[hand+2], 0, 1.3);
    put('arm' + S, r3Mul(p3Frame(a.a, a.n), D.up), sh); put('fore' + S, Rf, a.mid); put('twist' + S, r3Mul(p3About(a.b, x*turn*0.85), Rf), a.mid);
    const Rw = r3Mul(p3About(a.n, q[hand+1]), r3Mul(p3About(a.b, x*turn), Rf)); put('hand' + S, Rw, a.tip);
    const Fa = r3Mul(Rw, p3About(D.knuckle, -x*curl)); put('finga' + S, Fa, child('hand' + S, 'finga' + S)); put('fingb' + S, r3Mul(Fa, p3About(D.knuckle, -x*curl*1.35)), child('finga' + S, 'fingb' + S));
    const Ta = r3Mul(Rw, p3About(D.fd, x*curl*0.35)); put('thua' + S, Ta, child('hand' + S, 'thua' + S)); put('thub' + S, r3Mul(Ta, p3About(D.knuckle, -x*curl*0.5)), child('thua' + S, 'thub' + S));
    hands.push(p3Add(a.tip, p3Way(Rw, D.palm), 0.9)); fores.push([a.tip, a.b]);
    // the leg. The poses' ankles are ten centimetres up; this boot is lower
    const p = q[f+3], z = Math.max(q[f+2] - (R3_ANKLE - D.ankle)*(1 - r3Smooth((q[f+2] - 0.12)/0.3)), p3Sole(p, D.ankle)), yaw = q[5]*0.5 + q[foot], hj = child('pelvis', 'thigh' + S);
    const pole = [ahead[0]*0.55 - Math.sin(yaw)*0.45 + x*(0.05 + q[foot+1]), ahead[1]*0.55 + Math.cos(yaw)*0.45, ahead[2]*0.55 + 0.001], g = p3Limb(hj, [q[f], q[f+1], z], D.T, D.C, pole);
    put('thigh' + S, r3Mul(p3Frame(g.a, g.n), D.thigh), hj); put('calf' + S, r3Mul(p3Frame(g.b, g.n), D.calf), g.mid);
    put('foot' + S, r3Mul(r3Rz(yaw), r3Rx(p)), g.tip); const tj = child('foot' + S, 'toe' + S), near = 1 - r3Smooth((tj[2] - 0.035)/0.06); put('toe' + S, r3Mul(r3Rz(yaw), r3Rx(p + clamp(-p, -0.05, 0.85)*near + q[foot+2])), tj);
  }
  // the ball: between his hands, a little ahead of them, or, when they are apart, in the crook of the right arm against his ribs
  const both = r3Smooth((0.52 - p3Len(hands[0], hands[1]))/0.16), two = p3Add([0, 1, 2].map(i => (hands[0][i] + hands[1][i])/2), p3Way(Rc, [0, 1, 0]), 0.03), [tip, along] = fores[0], in_ = r3Unit(p3Add(p3Way(Rc, [-1, 0, 0]), along, -r3Dot(p3Way(Rc, [-1, 0, 0]), along))), up = r3Cross(along, in_);
  const one = p3Add(p3Add(p3Add(tip, along, -0.045), in_, 0.075), up, up[2] < 0 ? -0.045 : 0.045);
  return { bones, R, at, one, ball:one.map((v, i) => v + (two[i] - v)*both), axis:r3Unit(p3Add(p3Way(Rc, [both, 0, 0]), along, 1 - both)), head:p3Add(at.head, p3Way(Rh, [0, 0.01, 0.12])), chest:p3Add(at.neck, p3Way(Rc, [0, 0.03, -0.26])) };
}
// the lowest of his trunk and arms, and of each leg, metres over the turf: a few hundred corners
const P3_LEG = P3_BONES.map(b => (/^(thigh|calf|foot|toe)/.test(b) ? (b.endsWith('R') ? 1 : 2) : /^(fore|twist|hand|fing|thu|arm)/.test(b) ? 3 : 0));
function p3Low(bones, B, step = 5) {
  const { A } = P3, P = A['pos.' + B.name], K = A.bone, W = A.weight, low = [9, 9, 9, 9];
  for (let i = 0; i < K.length/4; i += step) {
    const x = P[3*i]/16000, y = P[3*i+1]/16000, h = P[3*i+2]/16000; let z = 0;
    for (let k = 0; k < 4; k++) { const w = W[4*i+k]; if (w) { const o = K[4*i+k]*12 + 8; z += w/255*(bones[o]*x + bones[o+1]*y + bones[o+2]*h + bones[o+3]); } }
    const g = P3_LEG[K[4*i]]; if (z < low[g]) low[g] = z;
  }
  return low;
}
function p3Settle(q, B) {                                   // as r3Settle: a pose on the ground is raised, once, until he rests on it
  for (let go = 0; go < 6; go++) {
    const low = p3Low(p3Solve(q, B).bones, B, 3).map(v => Math.min(0, v + 0.012)); if (low[0] > -0.002 && low[1] > -0.002 && low[2] > -0.002) break;
    q[2] -= Math.min(low[0], 0.5*low[1], 0.5*low[2]); q[14] -= low[1]; q[18] -= low[2];
  }
}

/* ---------- his stride ----------
   Made by hand, for these legs: r3Gait's table with a longer step and fewer of them, and the foot rolling over its toes. Each row is how he runs at v metres a second.
   back: how far behind him the step is centred, for a man who leans into it */
const P3_GAITS = [
  { v:0.9, a:0.20, f:0.62, lift:0.05, lean:0.03, bob:-0.006, drop:0.040, arm:0.30, back:0.00 },
  { v:1.8, a:0.33, f:0.58, lift:0.09, lean:0.04, bob:-0.014, drop:0.055, arm:0.45, back:0.01 },
  { v:3.4, a:0.33, f:0.36, lift:0.24, lean:0.09, bob:0.022, drop:0.075, arm:0.75, back:0.03 },
  { v:5.6, a:0.36, f:0.26, lift:0.40, lean:0.20, bob:0.030, drop:0.075, arm:0.95, back:0.06 },
  { v:8.2, a:0.39, f:0.20, lift:0.54, lean:0.34, bob:0.034, drop:0.080, arm:1.15, back:0.09 },
];
const p3Hug = [[0.140, 0.285, 0.005], [-0.135, 0.295, 0.015]], P3_HUG_ELBOW = [[1, -0.5, -0.6], [-1, -0.5, -0.6]];   // the ball in both hands before his belt
function p3Step(t, g, A, out) {
  t -= Math.floor(t); const run = Math.min(1, g.lift/0.4), most = 0.55 + 0.45*run, toe = [0.135, -0.9*A];
  const off = p => { const c = Math.cos(p), s = Math.sin(p); return [toe[0]*(1 - c) + toe[1]*s, toe[1]*(1 - c) - toe[0]*s]; };   // where the ankle goes as he comes up on his toes, the toes staying put
  if (t < g.f) { const u = t/g.f, p = -most*Math.max(0, (u - 0.42)/0.58)**1.7, [y, z] = off(p); out[0] = g.a*(1 - 2*u) - g.back + y; out[1] = R3_ANKLE + z; out[2] = p; return out; }
  const u = (t - g.f)/(1 - g.f), [y0, z0] = off(-most), s = u*u*(3 - 2*u), from = -g.a - g.back + y0, to = g.a - g.back;
  out[0] = from + (to - from)*s + 0.05*run*Math.sin(Math.PI*u)*u; out[1] = R3_ANKLE + z0*(1 - u)**3 + g.lift*Math.sin(Math.PI*u**0.80)*(1 - 0.18*u);
  out[2] = -most*(1 - u)**1.3 - 0.45*run*Math.sin(Math.PI*Math.min(1, u*1.25)) + 0.16*r3Smooth((u - 0.7)/0.3)*(1 - r3Smooth((u - 0.92)/0.08));
  return out;
}
function p3Stride(out, B, phase, g, carry = 0, way = 0) {   // as r3Stride: the same places in the pose
  const fly = (g.f + 0.5)/2, swing = Math.cos(2*Math.PI*(phase - (1 + g.f)/2)), big = Math.min(1, g.arm), run = r3Smooth((g.lift - 0.10)/0.30), z0 = R3_SHOULDER - 1.18, c = Math.cos(way), s = Math.sin(way), tuck = carry*run;
  out.fill(0);
  out[0] = 0.014*swing; out[2] = B.pivot - g.drop + g.bob*Math.cos(4*Math.PI*(phase - fly));
  out[3] = g.lean*0.62; out[4] = -0.045*swing*big; out[5] = 0.17*swing*big; out[6] = -(0.50 - 0.10*carry)*swing*big; out[7] = 0.04 + g.lean*0.45 + 0.02*Math.cos(4*Math.PI*(phase - fly)); out[8] = 0.05*swing*big;
  out[9] = -0.05 - 0.10*g.lean; out[11] = 0.02*swing;
  for (const x of [1, -1]) {
    const r = x > 0, f = r ? 12 : 16, h = r ? 20 : 27, e = r ? 34 : 37, k = r ? 46 : 49, [y, z, p] = p3Step(phase + (r ? 0 : 0.5), g, B.ankle, r3Ankle), q = clamp(-swing*x, -1, 1), u = (q + 1)/2;
    out[f] = x*B.hx*(0.85 - 0.20*run) + s*y; out[f+1] = c*y; out[f+2] = z; out[f+3] = p;
    // the free arm: down by his side at a walk, bent and driving from the hip pocket to the chin at a sprint
    const walk = [x*(B.sx + 0.045), 0.05 + 0.24*g.arm*q, z0 - 0.475 + 0.05*q*q], pump = [x*(B.sx + 0.035 - 0.085*u), -0.13 + 0.45*u*(0.75 + 0.25*g.arm) - 0.03*g.arm, z0 - 0.335 + 0.20*u*u];
    const free = walk.map((v, i) => v + (pump[i] - v)*run), hug = p3Hug[r ? 0 : 1], crook = [0.215, 0.235, z0 - 0.208];
    // the ball: both hands on it when he is slow; at a run it goes under the right arm and the left one works
    const held = r ? hug.map((v, i) => v + (crook[i] - v)*tuck) : hug.map((v, i) => v + (free[i] - v)*tuck), sway = r ? 0.012*swing*big : 0;
    for (let i = 0; i < 3; i++) out[h+i] = free[i] + (held[i] + (i ? 0 : sway) - free[i])*carry;
    out[e] = x*(0.5 + 0.3*carry); out[e+1] = -1 + 0.2*carry; out[e+2] = -0.35;
    const grip = r ? carry : carry*(1 - tuck); out[k] = grip*(r ? 0.5 - 0.85*tuck : 0.5); out[k+1] = grip*(r ? -0.1 + 0.65*tuck : -0.1); out[k+2] = 0.30*run*(1 - grip) - 0.06*grip;
  }
  return out;
}
/* The big moves made again for a body with a waist, knees and shoulders. The same names, the same count of pictures and the same clocks as before; what is not here is the script's own pose on the new body */
function p3Poses(B, poses, both, hug) {
  const hz = B.pivot, hx = B.hx, A = R3_ANKLE, z0 = R3_SHOULDER - 1.18, reach = (y, z, x = 0.125) => ({ hand:[[x, y, z], [-x, y, z]], elbow:both([1, -0.1, -0.8]) });
  poses.sidestep = [
    { hip:[-0.02, 0.00, hz - 0.12], lean:0.24, roll:-0.05, bend:0.16, sbend:-0.20, twist:0.26, head:[-0.06, -0.08, 0.38], foot:[[0.08, 0.16, A + 0.07, -0.35], [-0.20, 0.10, A, 0]], ...hug },
    { hip:[-0.05, 0.02, hz - 0.17], lean:0.28, roll:0.05, bend:0.20, sbend:-0.14, twist:0.14, head:[-0.08, -0.04, 0.10], foot:[[0.02, 0.00, A + 0.22, -0.75], [-0.47, 0.13, A, 0]], ...hug },
    { hip:[0.02, 0.03, hz - 0.21], lean:0.32, roll:0.20, bend:0.20, sbend:-0.02, twist:-0.10, head:[-0.08, 0, -0.24], foot:[[0.12, 0.10, A + 0.27, -0.55], [-0.56, 0.05, A, -0.12]], ...hug },
    { hip:[0.12, 0.06, hz - 0.16], lean:0.36, roll:0.27, bend:0.16, sbend:0.10, twist:-0.26, head:[-0.06, 0.05, -0.38], foot:[[0.40, 0.27, A + 0.13, 0.05], [-0.54, -0.14, A + 0.05, -0.70]], ...hug },
    { hip:[0.14, 0.07, hz - 0.13], lean:0.34, roll:0.19, bend:0.14, sbend:0.10, twist:-0.24, head:[-0.06, 0.05, -0.30], foot:[[0.42, 0.15, A, 0], [-0.32, -0.32, A + 0.22, -1.05]], ...hug },
    { hip:[0.07, 0.05, hz - 0.10], lean:0.26, roll:0.08, bend:0.12, sbend:0.05, twist:-0.08, head:[-0.06, 0.03, -0.10], foot:[[0.24, -0.04, A + 0.02, -0.40], [0.00, 0.12, A + 0.28, -0.55]], ...hug },
  ];
  poses.tackle = [
    { hip:[0, 0, hz - 0.23], lean:0.72, bend:0.24, roll:0.02, head:[-0.22, 0, 0], foot:[[0.17, 0.26, A, -0.05], [-0.16, -0.42, A + 0.10, -0.75]], hand:both([0.34, 0.42, z0 - 0.04]), elbow:both([0.8, -0.6, -0.6]) },
    { hip:[0, 0, hz - 0.25], lean:1.06, bend:0.12, head:[-0.72, -0.22, 0.26], foot:[[0.16, -0.62, A + 0.10, -1.0], [-0.16, -0.40, A + 0.04, -0.70]], hand:both([0.12, 0.50, z0 - 0.02]), elbow:both([1, 0.1, -0.35]) },
    { hip:[0, -0.06, hz - 0.48], lean:1.28, bend:0.10, head:[-1.0, -0.18, 0.36], foot:[[0.16, -0.80, A + 0.12, -1.35], [-0.16, -0.76, A + 0.05, -1.20]], hand:both([0.14, 0.56, z0 + 0.02]), elbow:both([1, 0, -0.5]) },
  ];
  poses.dive = [
    { hip:[0, 0.05, hz - 0.03], lean:0.84, bend:0.16, roll:0.02, head:[-0.36, 0, 0], foot:[[0.11, 0.10, A + 0.37, -0.9], [-0.10, -0.64, A + 0.17, -1.15]], ...reach(0.41, z0 - 0.04) },
    { hip:[0, 0.02, 0.84], lean:1.30, bend:0, head:[-0.74, 0, 0], foot:[[0.13, -0.56, 0.66, -1.85], [-0.11, -0.82, 0.70, -2.05]], ...reach(0.42, z0 + 0.22) },
    { hip:[0, 0, 0.40], lean:1.62, bend:-0.05, head:[-1.0, 0, 0], foot:[[0.15, -0.76, 0.60, -2.3], [-0.13, -0.78, 0.74, -2.3]], hand:[[0.13, 1.06, 0.13, 'w'], [-0.13, 1.08, 0.13, 'w']], elbow:both([1, -0.1, -0.8]) },
    { hip:[0, 0, 0.17], lean:1.55, bend:-0.20, head:[-0.80, 0, 0], foot:[[0.17, -0.80, 0.27, -2.35], [-0.15, -0.76, 0.42, -2.4]], hand:[[0.13, 1.00, 0.115, 'w'], [-0.13, 1.02, 0.115, 'w']], elbow:both([1, -0.2, -0.8]) },
    { hip:[0, 0, 0.15], lean:1.49, bend:-0.34, head:[-0.34, 0.05, 0.12], foot:[[0.20, -0.80, 0.13, -2.35], [-0.17, -0.80, 0.14, -2.35]], hand:[[0.13, 0.84, 0.115, 'w'], [-0.13, 0.86, 0.115, 'w']], elbow:both([1, -0.3, -0.7]) },
  ];
  poses.fall[2] = { hip:[0, -0.10, 0.36], lean:1.34, bend:0.10, head:[-1.05, 0.10, 0.2], foot:[[0.17, -0.80, 0.24, -1.9], [-0.17, -0.78, 0.14, -1.7]], hand:[[0.32, 0.60, 0.12, 'w'], [-0.34, 0.64, 0.12, 'w']], elbow:both([1, -0.7, 0]) };
  poses.lying = [{ hip:[0, -0.12, 0.16], lean:Math.PI/2 - 0.04, bend:0.02, head:[-Math.PI/2 + 0.22, 0.55, 0.2], foot:[[0.19, -0.92, 0.13, -2.35], [-0.17, -0.94, 0.13, -2.45]], hand:[[0.36, 0.72, 0.11, 'w'], [-0.50, 0.44, 0.11, 'w']], elbow:[[1, -0.2, 0.1], [-1, 0.1, -0.2]] }];   // elbows out along the grass: one that points up pulls the sleeve off his shoulder
  poses.hold = [{ hip:[0, -0.12, 0.16], lean:Math.PI/2 - 0.04, bend:-0.06, head:[-Math.PI/2 + 0.40, 0.25, 0], foot:[[0.19, -0.92, 0.13, -2.35], [-0.17, -0.94, 0.13, -2.45]], hand:[[0.30, 0.72, 0.13, 'w'], [0.03, 0.78, 0.13, 'w']], elbow:both([1, -0.2, 0.1]) }];
}
/* the close-ups' own: knocked back off his feet over the tackler's shoulder, and the shoulder going in */
function p3Scenes(B, poses, both, back) {
  const hz = B.pivot, A = R3_ANKLE, z0 = R3_SHOULDER - 1.18;
  poses.back = [
    { ...back[0], hip:[0, -0.04, hz - 0.01], lean:-0.24, roll:0.04, bend:0.86, twist:-0.10, head:[-0.55, 0, 0.1], foot:[[0.13, 0.56, 0.46, 0.15], [-0.12, 0.24, 0.32, -0.42]] },
    { ...back[1], hip:[0.02, -0.30, 0.58], lean:-0.98, roll:0.10, bend:0.84, twist:-0.12, head:[0.08, 0.05, 0.12], foot:[[0.18, 0.40, 0.72, 0.45], [-0.15, 0.30, 0.54, 0.2]] },
    { ...back[2], hip:[0.03, -0.36, 0.15], lean:-1.48, roll:0.07, bend:0.24, head:[1.08, 0.08, 0.14], foot:[[0.26, 0.62, 0.12, 0.9], [-0.22, 0.50, 0.12, 0.9]] },   // both legs along the grass: the tackler's head is where a bent one would come down
  ];
  poses.wrap = [
    { hip:[0, -0.06, hz - 0.27], lean:0.84, bend:0.22, roll:-0.03, head:[-0.42, -0.18, 0.14], foot:[[0.17, 0.16, A, -0.10], [-0.16, -0.60, A + 0.13, -0.90]], hand:both([0.22, 0.48, z0 - 0.04]), elbow:both([1, 0.1, -0.35]) },
    { hip:[0, -0.04, hz - 0.20], lean:0.86, bend:0.14, roll:-0.03, head:[-0.52, -0.22, 0.20], foot:[[0.17, -0.36, A + 0.10, -0.85], [-0.16, 0.17, A + 0.05, -0.08]], hand:both([0.11, 0.52, z0 - 0.02]), elbow:both([1, 0.1, -0.35]) },
  ];
}
/* A tackler's arms go round the man he has hit and lock, whatever size the two of them are. q: his pose; o: where he stands; man: the other, stood already; w: how far the arms are round */
function p3Grip(q, B, sc, o, man, w) {
  if (!(w > 0) || !man.body.pp) return;
  const M = r3Stood.get(man); if (!M) return;
  const c = Math.cos(o.yaw), s = Math.sin(o.yaw), out = r3Smooth((man.down - 0.55)/0.35), k = w*(1 - 0.75*out);
  for (const [h, e, x, p] of [[20, 34, -0.075, 46], [27, 37, 0.085, 49]]) {
    const g = r3Point(man.model, p3Add(M.at.pelvis, p3Way(M.R.pelvis, [x*(1 + 2*out), -0.165 + 0.12*out, -0.10]))), dx = (g[0] - o.x)/sc, dy = (g[2] - o.y)/sc, v = [-s*dx + c*dy, c*dx + s*dy, Math.max(0.09, (g[1] - (o.lift || 0))/sc)], was = q[h+3], n = was + (1 - was)*k;
    for (let i = 0; i < 3; i++) q[h+4+i] = n > 0 ? (q[h+4+i]*was*(1 - k) + v[i]*(n - was*(1 - k)))/n : v[i];
    q[h+3] = n; const side = h === 20 ? 1 : -1; [side, 0.1, -0.35].forEach((v, i) => { q[e+i] += (v - q[e+i])*k; }); [1.2, 0.75, 0.3].forEach((v, i) => { q[p+i] += (v - q[p+i])*k; });
  }
}
// how far he has to go, on the ground, for his right shoulder to be at the other's belt
function p3Into(m, man) {
  const T = r3Stood.get(m), K = r3Stood.get(man); if (!T || !K) return [0, 0];
  const a = r3Point(m.model, p3Add(T.at.armR, p3Way(T.R.spine3, [0.02, 0.05, 0.06]))), b = r3Point(man.model, p3Add(K.at.pelvis, p3Way(K.R.pelvis, [0.02, 0.15, 0.10]))), d = [b[0] - a[0], b[2] - a[2]], l = hyp(d[0], d[1]), k = Math.min(1, 0.6/(l || 1));
  return [d[0]*k, d[1]*k];
}
const r3Stood = new WeakMap();                              // a man stood up to his skeleton, for whoever takes hold of him

/* ---------- drawing ---------- */
const P3_BAND = 'float band(float v,float at,float least){float w=max(least,fwidth(v)*.75);return smoothstep(at-w,at+w,v);}';   // a trim's edge, never thinner than the picture's own dots: the full finish's. The cheap one stays 1.31's to the pixel (tools/look-people.mjs)
const p3Shaders = () => {
  const bend = `
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aT;layout(location=3) in vec2 aU;layout(location=4) in vec4 aI;layout(location=5) in vec4 aB;layout(location=6) in vec4 aW;layout(location=7) in vec2 aQ;
uniform vec4 uBones[${P3_BONES.length*3}];uniform mat4 uModel,uView;uniform float uCap;
void bend(out vec4 W,out mat3 M){vec4 x=vec4(0.),y=vec4(0.),z=vec4(0.);for(int i=0;i<4;i++){int b=int(aB[i]+.5)*3;x+=uBones[b]*aW[i];y+=uBones[b+1]*aW[i];z+=uBones[b+2]*aW[i];}
 vec4 p=vec4(aP/16000.,1.);
 if(aI.x>3.5&&aI.x<4.5)p.xyz-=aN*.02*smoothstep(.90,.95,aQ.y/8192.);   // a sock goes in inside its boot
 if(uCap>.5&&aI.x<.5)p.xyz-=aN*.02*smoothstep(1.73,1.76,p.z);          // and the head inside its cap
 if(aI.x>.5&&aI.x<1.5){int t=(p.x>0.?${P3_B.thighR}:${P3_B.thighL})*3;float f=dot(vec3(uBones[0].z,uBones[1].z,uBones[2].z),vec3(uBones[t].z,uBones[t+1].z,uBones[t+2].z));p.z+=.08*(1.-clamp(f,0.,1.))*smoothstep(1.06,.95,p.z)*smoothstep(-.02,.06,p.y);}   // the front of a shirt rides up in a bend, and does not come out between the legs
 W=uModel*vec4(dot(x,p),dot(y,p),dot(z,p),1.);M=mat3(uModel)*transpose(mat3(x.xyz,y.xyz,z.xyz));}`;
  return {
    man:[R3_HEAD_GLSL + bend + `
uniform vec3 uEye;out vec3 vW,vR,vT,vN,vA,vB,vC;out vec4 vI;out vec2 vU,vQ;
void main(){vec4 W;mat3 M;bend(W,M);vW=W.xyz;vR=aP/16000.;vT=aT;vN=aN;vU=aU;vI=aI;vQ=aQ/8192.;vA=M[0];vB=M[1];vC=M[2];gl_Position=uView*W;
 float under=aI.x<.5?(vR.z>.5&&vR.z<1.&&abs(vR.x)<.29?.03:.008):aI.x>2.5&&aI.x<3.5?.018:0.;vec4 f=uView*vec4(W.xyz+normalize(W.xyz-uEye)*under,1.);gl_Position.z=f.z/f.w*gl_Position.w;}`,   // skin is a hair behind the cloth over it, and the shorts behind the shirt
    R3_HEAD_GLSL + R3_NOISE + R3_LIGHT + `
in vec3 vW,vR,vT,vN,vA,vB,vC;in vec4 vI;in vec2 vU,vQ;out vec4 o;
uniform sampler2D uKit,uNum,uNrm,uAlb;uniform vec2 uCell;uniform float uTeam,uMud,uWet,uNear,uRim,uSeed,uShaved,uBold;uniform vec3 uCol[${R3_PARTS.length}],uIris;
vec3 fold(vec3 t,vec3 v,float part){float k=part>.5&&part<3.5?.9:.22;return normalize(t+(t-v)*k+vT);}
void main(){
 float part=floor(vI.x+.5),ao=vI.y/255.;vec3 V=normalize(uEye-vW),nr=part>5.5?normalize(vN):fold(texture(uNrm,vU).xyz*2.-1.,normalize(vN),part),n=normalize(mat3(vA,vB,vC)*nr),base,trim=uCol[2];
 float gl=14.,sp=.02,soft=0.;
 if(part<.5){vec3 t=texture(uAlb,vU).rgb;base=uCol[5]*.80*pow(max(t/.6,0.),vec3(1.6));sp=.10;gl=22.;soft=1.;
  float scalp=smoothstep(1.660,1.690,vR.z-.30*max(0.,vR.y-.02)+.10*smoothstep(.0,-.08,vR.y)-.02+.055*smoothstep(.02,-.05,vR.y))*step(1.5,vR.z);
  base=mix(base,uCol[6],scalp*(uShaved>.5?.8*(n3(vR*900.)*.5+.5):.97));}
 else if(part<1.5){base=texture(uKit,vec2((clamp(vQ.x+.5,0.,1.)*.98+.01+uTeam)*.5,(1.5-vQ.y)/.6)).rgb;
  vec2 q=vec2(vQ.x+.15,1.385-vQ.y)/.30;if(vR.y<0.&&vI.z<60.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture(uNum,(uCell+q)*.25,-uBold);base=mix(base,t.rgb/mix(1.,max(t.a,.02),uBold),mix(t.a,smoothstep(.05,.5,t.a),uBold));}
  base=mix(base,trim,smoothstep(.548,.554,vI.z/255.));}
 else if(part<2.5)base=trim;
 else if(part<3.5)base=uCol[3];
 else if(part<4.5){base=mix(uCol[4],trim,smoothstep(.238,.232,vQ.y));base*=.93+.07*sin(atan(vR.y-.02,abs(vR.x)-.17)*46.);}
 else if(part<5.5){base=mix(uCol[7]*.35+.02,uCol[7],smoothstep(.014,.018,vQ.y));sp=.22;gl=38.;}
 else{vec2 e=(vU-.5)*2.;float r=length(e);base=vec3(.40,.36,.33);if(vU.x>0.){base=mix(base,uIris*.55,smoothstep(.70,.62,r));base=mix(base,vec3(.012),smoothstep(.36,.28,r));}base*=mix(1.,.45,smoothstep(.05,.45,e.y));sp=.7;gl=160.;}
 bool cloth=part>.5&&part<4.5;
 if(cloth){vec2 w=vU*900.;float k=1.-smoothstep(.15,.6,max(fwidth(w.x),fwidth(w.y)));base*=1.-.10*k*(.5+.5*sin(w.x*3.14)*sin(w.y*3.14));}
 float m=0.;
 if(uMud>0.&&part<5.5){float a=n3(vR*8.+uSeed*3.)*.62+n3(vR*21.+uSeed)*.38,low=smoothstep(1.35,.15,vR.z),knee=1.-smoothstep(.0,.2,abs(vR.z-.5));m=smoothstep(.86-.52*uMud,1.02-.42*uMud,a+.22*low+.16*knee)*min(1.,.5+uMud);base=mix(base,vec3(.105,.066,.034),m*.86);}
 base*=1.-.26*uWet*float(cloth);
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),d=max(0.,nl*.90+.10)*mix(.30,1.,s)*step(-.12,nl);d*=mix(s,1.,.12);
 float open=mix(.35,1.,ao)*mix(.70,1.,smoothstep(0.,.55,vW.y));
 vec3 c=base*(mix(uBounce,uSky,n.y*.5+.5)*open+uSunC*d*mix(.75,1.,ao));
 c+=soft*base*vec3(.34,.10,.05)*uSunC*smoothstep(-.25,.15,nl)*smoothstep(.45,.0,nl)*.45*mix(.4,1.,s);
 sp+=uWet*.10;c+=uSunC*pow(max(dot(n,normalize(uSun+V)),0.),gl)*sp*s*(1.-m*.6)*ao;
 float r=pow(1.-max(dot(n,V),0.),4.);c+=(uSky*.55+uSunC*.25)*r*uRim*(.35+.65*max(0.,n.y*.6+.4))*mix(vec3(1.),base,.45)*ao*(cloth?.8:.5);
 o=vec4(tone(haze(c,vW)),uNear);}`],
    hair:[R3_HEAD_GLSL + `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec2 aU;uniform vec4 uHead[3],uBack[3],uFit[3];uniform mat4 uModel,uView;out vec3 vW,vN;out vec2 vU;
void main(){vec4 p=vec4(aP/16000.+aN*.004,1.);p=vec4(dot(uFit[0],p),dot(uFit[1],p),dot(uFit[2],p),1.);float w=smoothstep(1.56,1.42,p.z);p.y-=.015*w;vec4 W=uModel*vec4(mix(vec3(dot(uHead[0],p),dot(uHead[1],p),dot(uHead[2],p)),vec3(dot(uBack[0],p),dot(uBack[1],p),dot(uBack[2],p)),w),1.);vW=W.xyz;vN=mat3(uModel)*vec3(dot(uHead[0].xyz,aN),dot(uHead[1].xyz,aN),dot(uHead[2].xyz,aN));vU=aU;gl_Position=uView*W;}`,
    R3_HEAD_GLSL + R3_LIGHT + `in vec3 vW,vN;in vec2 vU;out vec4 o;uniform sampler2D uPic;uniform vec3 uHair;uniform float uNear,uRim;
void main(){vec2 t=texture(uPic,vU).rg;float a=clamp((t.g-.42)/max(fwidth(t.g),.08)+.5,0.,1.);if(a<(uNear<1.?.5:.08))discard;vec3 n=normalize(vN),V=normalize(uEye-vW);
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),d=max(0.,nl*.7+.3)*mix(.25,1.,s),g=t.r/.43;vec3 c=uHair*pow(g,1.6)*(mix(uBounce,uSky,n.y*.5+.5)*.8+uSunC*d);
 c+=uSunC*(.035+.10*uHair)*pow(max(dot(n,normalize(uSun+V)),0.),16.)*g*s;c+=uSky*.10*pow(1.-max(dot(n,V),0.),3.)*uRim*g;o=vec4(tone(haze(c,vW)),uNear<1.?uNear:a);}`],
    edge:[R3_HEAD_GLSL + bend + 'uniform float uOut;void main(){vec4 W;mat3 M;bend(W,M);W.xyz+=normalize(M*aN)*uOut;gl_Position=uView*W;gl_Position.z+=.03;}', R3_HEAD_GLSL + 'out vec4 o;void main(){o=vec4(.003,.014,.009,.66);}'],   // the dark round a player of the match (src/match-3d.js)
    shade:[R3_HEAD_GLSL + bend + 'void main(){vec4 W;mat3 M;bend(W,M);gl_Position=uView*W;}', R3_HEAD_GLSL + 'out vec4 o;void main(){o=vec4(1.);}'],
  };
};
const P3_HUE = `
vec3 hue(vec3 h,float k){float rich=(h.x-h.z)/max(h.x,1e-3);return mix(h,dot(h,vec3(.3,.59,.11))*vec3(1.42,.90,.30),.58*clamp(rich,0.,1.)*k);}`;   // no ginger or blond is as bright as paint, on his head or in the stubble on it
/* The same man on the full setting (src/look-3d.js, and its switches): the ground's own light and grade; a knit in his kit, the hollows of its folds darker,
   light on its nap, the sky in it when it is wet; light through the edge of his skin, and a shine on it that comes and goes; strands in his hair. The folds
   are the hung cloth's own, from his normal map, so src/look-3d.js's are not laid on top. Its noise is read from the picture, where the cheap one works it out */
const p3Full = () => ({
  manFull:[p3Shaders().man[0], R3_HEAD_GLSL + R3_NOISE + R3_FINE_LIGHT + P3_HUE + `
in vec3 vW,vR,vT,vN,vA,vB,vC;in vec4 vI;in vec2 vU,vQ;out vec4 o;
uniform sampler2D uKit,uNum,uNrm,uAlb,uBump;uniform vec2 uCell;uniform float uTeam,uMud,uWet,uNear,uRim,uSeed,uShaved,uBold,uFace;uniform vec3 uCol[${R3_PARTS.length}],uIris,uBrow;
${P3_BAND}
uniform vec4 uPat[12];uniform float uSewn;
vec2 sewn(){vec4 P=vec4(vW,1.);int s=vQ.x>0.?6:9;float arm=max(0.,vI.w/242.-.05)*smoothstep(.02,.12,abs(vQ.x)),f=smoothstep(-.06,.06,vR.y);vec2 q=vQ;
 mat3x2 T=mat3x2(dot(uPat[0],P),dot(uPat[1],P),dot(uPat[2],P),dot(uPat[3],P),dot(uPat[4],P),dot(uPat[5],P));vec3 A=vec3(dot(uPat[s],P),dot(uPat[s+1],P),dot(uPat[s+2],P));
 for(int i=0;i<2;i++){vec3 w;w.x=mix(.82*(1.-smoothstep(.90,1.35,q.y)),.56*(1.-smoothstep(.98,1.42,q.y)),f);w.z=mix(smoothstep(.96,1.42,q.y),.18+.82*smoothstep(1.06,1.42,q.y),f);w.y=1.-w.x-w.z;q=mix(T*w,A.xy,arm);}
 q.y=mix(q.y,1.415-.27*A.z,smoothstep(.45,.95,arm));return q;}
void main(){
 float part=floor(vI.x+.5),ao=vI.y/255.;bool cloth=part>.5&&part<4.5,skin=part<.5;vec3 V=normalize(uEye-vW),N=normalize(vN),nr=N,base,trim=uCol[2];
 vec2 at=uSeed*vec2(.071,.113);vec4 grit=mix(texture(uBump,vR.xz*1.7+at,.7),texture(uBump,vR.yz*1.7+at+.37,.7),smoothstep(.45,.80,abs(N.x)));   // soft in z, fine in w: from the front and from the side, one going over into the other, a little blurred, so that it does not crawl
 vec3 step3=fwidth(vR);vec4 mat=vec4(14.,.035,.05,.34);float dip=0.,top=0.;   // how tight the shine is, how strong, how much of the sky, and the light on the nap
 if(part<5.5){vec3 t=texture(uNrm,vU).xyz*2.-1.,d=t-N;float k=part>.5&&part<3.5?.95:.22;nr=t+d*k+vT;dip=cloth?dot(d,d):0.;}
 if(skin){vec3 t=texture(uAlb,vU).rgb;base=uCol[5]*.80*pow(max(t/.6,0.),vec3(1.6));mat=vec4(24.,.085,.10,0.);
  float scalp=smoothstep(1.660,1.690,vR.z-.30*max(0.,vR.y-.02)+.10*smoothstep(.0,-.08,vR.y)-.02+.055*smoothstep(.02,-.05,vR.y))*step(1.5,vR.z);
  base*=mix(vec3(.95,.91,.89),vec3(1.05,1.04,1.03),grit.z);top=scalp;float thick=.97;if(uShaved>.5&&scalp>0.)thick=.6+.8*(n3(vR*900.)*.5-.25)*(1.-smoothstep(1.5,5.,900.*max(step3.x,max(step3.y,step3.z))));   // stubble, a grain at a time, until a grain is smaller than a dot of the picture
  base=mix(base,hue(uCol[6],1.),scalp*thick);
  if(uFace>0.&&vR.y>.09){float x=(abs(vR.x)-.0115)/.037,z=uFace+.0040*sin(x*2.5)-.0030*x,h=mix(.0034,.0012,x)*smoothstep(0.,.18,x);base=mix(base,hue(uBrow,1.),.80*smoothstep(h+.0011,h-.0007,abs(vR.z-z))*step(0.,x)*step(x,1.)*(.72+.28*n3(vec3(vR.x*2200.,vR.z*500.,1.))));}}   // the brows, in a picture near enough to show them (src/person-3d.js)
 else if(part<1.5){vec2 c=uSewn>.5?sewn():vQ;base=texture(uKit,vec2((clamp(c.x+.5,0.,1.)*.98+.01+uTeam)*.5,(1.5-c.y)/.6)).rgb;
  vec2 q=vec2(vQ.x+.15,1.385-vQ.y)/.30;if(vR.y<0.&&vI.z<60.&&q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture(uNum,(uCell+q)*.25,-uBold);base=mix(base,t.rgb/mix(1.,max(t.a,.02),uBold),mix(t.a,smoothstep(.05,.5,t.a),uBold));}
  base=mix(base,trim,band(vI.z/255.,.551,.003));}
 else if(part<2.5)base=trim;
 else if(part<3.5){base=uCol[3];mat=vec4(20.,.06,.09,.24);}
 else if(part<4.5){base=mix(uCol[4],trim,1.-band(vQ.y,.235,.003));base*=.93+.07*sin(atan(vR.y-.02,abs(vR.x)-.17)*46.);mat=vec4(9.,.015,.02,.44);}
 else if(part<5.5){base=mix(uCol[7]*.35+.02,uCol[7],smoothstep(.014,.018,vQ.y));mat=vec4(44.,.26,.10,0.);}
 else{vec2 e=(vU-.5)*2.;float r=length(e);base=vec3(.40,.36,.33);if(vU.x>0.){bool near=uFace>0.;base=mix(base,uIris*(near?1.1:.55),near?smoothstep(.56,.49,r):smoothstep(.70,.62,r));base=mix(base,vec3(.012),near?smoothstep(.24,.18,r):smoothstep(.36,.28,r));}base*=mix(1.,.45,smoothstep(.05,.45,e.y));mat=vec4(160.,.7,uFace>0.?.02:.08,0.);}
#ifdef CLOTH
 if(cloth){vec2 w=vU*900.;float k=1.-smoothstep(.15,.6,max(fwidth(w.x),fwidth(w.y)));vec2 c=sin(w*3.14);nr+=vec3(c.x,c.y,-c.x)*.10*k;base*=(1.-.12*k*(.5+.5*c.x*c.y))*(1.04-min(.34,dip*1.5))*(.90+.20*grit.w);}
#endif
 vec3 n=normalize(mat3(vA,vB,vC)*nr);
 float m=0.;
 if(uMud>0.&&part<5.5){float a=grit.z*.62+grit.w*.38,low=smoothstep(1.35,.15,vR.z),knee=1.-smoothstep(.0,.2,abs(vR.z-.5)),t=a+.22*low+.16*knee;
  m=smoothstep(.80-.52*uMud,1.16-.42*uMud,t)*min(1.,.5+uMud);if(skin)m*=.55*(1.-.85*smoothstep(1.50,1.60,vR.z));base=mix(base,vec3(.105,.066,.034)*(.7+.6*grit.w),m*.86);}   // thin on skin, and next to none on a face
 if(cloth)base/=(1.+.30*base)/(1.-.26*uWet);   // white cloth is not a lamp: its folds are still seen in the sun
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),nv=max(dot(n,V),0.),fe=(1.-nv)*(1.-nv),open=mix(.35,1.,ao)*mix(.62,1.,smoothstep(0.,.55,vW.y)),shut=mix(.75,1.,ao);vec3 c;
#ifdef SKIN
 if(skin){vec3 w=vec3(.25,.15,.11),d=max((vec3(nl)+w)/(1.+w),0.);d*=pow(vec3(max(s,.02)),vec3(.80,.96,1.02));
  c=base*(mix(uBounce,uSky,n.y*.5+.5)*vec3(1.02,1.,.98)*open+uSunC*d*shut)+uSunC*vec3(.34,.10,.05)*base*fe*(.35+.65*s)*(1.-.6*max(nl,0.))*.7;}
 else
#endif
 {float d=max(0.,nl*.90+.10)*mix(.30,1.,s)*step(-.12,nl);d*=mix(s,1.,.12);c=base*(mix(uBounce,uSky,n.y*.5+.5)*open+uSunC*d*shut);if(skin)c+=base*vec3(.34,.10,.05)*uSunC*smoothstep(-.25,.15,nl)*smoothstep(.45,.0,nl)*.45*mix(.4,1.,s);}
 float nh=max(dot(n,normalize(uSun+V)),0.);
#ifdef SHINE
 float wet=0.;
#ifdef WET
 wet=uWet*(1.-m*.5);
#endif
 float f=fe*fe,sp=(mat.y+wet*(skin?.10:.13))*(1.-m*.75)*(.55+.9*grit.w),up=reflect(-V,n).y;
 c+=uSunC*pow(nh,mix(mat.x,max(mat.x,40.),wet*.7))*sp*s*ao;
 c+=mix(uBounce,uSky*1.4,smoothstep(-.15,.45,up))*(mat.z+wet*(skin?.05:.16))*(1.-.8*top)*((skin?.10:.20)+f*1.2)*open*ao*(1.-m*.7);   // what lies flat over a dark face turns it grey: skin shows little of the sky, wet or dry, and the hairline next to none
 c+=base*(uSky+uSunC*.35*s)*mat.w*fe*open*(1.-wet*.6);
#else
 c+=uSunC*pow(nh,14.)*.02*s*ao;
#endif
 c+=(uSky*.55+uSunC*.25)*fe*fe*uRim*(.35+.65*max(0.,n.y*.6+.4))*mix(vec3(1.),base,.55)*ao*(cloth?.55:.40);
 o=vec4(tone(haze(c,vW)),uNear);}`],
  hairFull:[p3Shaders().hair[0].replace('out vec2 vU;', 'out vec2 vU;out vec3 vZ;').replace('vU=aU;', 'vU=aU;vZ=mat3(uModel)*vec3(uHead[0].z,uHead[1].z,uHead[2].z);'), R3_HEAD_GLSL + R3_FINE_LIGHT + P3_HUE + `in vec3 vW,vN,vZ;in vec2 vU;out vec4 o;uniform sampler2D uPic;uniform vec3 uHair;uniform float uNear,uRim,uWet,uCloth;
void main(){vec2 t=texture(uPic,vU).rg;float a=clamp((t.g-.42)/max(fwidth(t.g),.08)+.5,0.,1.);if(a<(uNear<1.?.5:.08))discard;vec3 n=normalize(vN),V=normalize(uEye-vW),H=normalize(uSun+V);
 float s=mix(1.,lit(vW,n),uShade),nl=dot(n,uSun),d=max(0.,nl*.7+.3)*mix(.25,1.,s),g=t.r/.43,nv=max(dot(n,V),0.),fe=(1.-nv)*(1.-nv),k=1.-.30*uWet;
 vec3 own=hue(uHair,1.-uCloth),c=own*k*pow(g,mix(1.7,1.5,uCloth))*(mix(uBounce,uSky,n.y*.5+.5)*mix(.62,.85,n.y*.5+.5)+uSunC*d);
#ifdef SHINE
 if(uCloth<.5){vec3 z=normalize(vZ-n*dot(vZ,n)+1e-4);float h=dot(normalize(z+n*(.06+.22*(g-1.))),H),j=dot(normalize(z-n*(.12-.22*(g-1.))),H),up=smoothstep(-.05,.35,nl)*s;   // two lights along the strands: the hair's outside, and through it, in its own colour
  c+=uSunC*up*g*(vec3(.030+.05*uWet)*pow(max(0.,1.-h*h),40.)+own*.22*pow(max(0.,1.-j*j),12.));}
 else c+=uHair*(uSky+uSunC*.35*s)*.22*fe+uSunC*(.012+.05*uWet)*pow(max(dot(n,H),0.),18.)*s;
#else
 c+=uSunC*uHair*.06*pow(max(dot(n,H),0.),16.)*g*s;
#endif
 c+=uSky*.07*fe*fe*uRim*g;o=vec4(tone(haze(c,vW)),uNear<1.?uNear:a);}`],
});
const P3_IRIS = ['#5b3a22', '#4a6b7a', '#3a2415', '#5d6b45'];
/* His programs: one shadow for both settings, and each setting's own man and hair. Only what is not there yet, and each kept as it is made */
const p3Wants = fine => (fine ? ['shade', 'edge', 'manFull', 'hairFull'] : ['shade', 'edge', 'man', 'hair']), p3Has = (gl, fine) => P3.gl?.gl === gl && p3Wants(fine).every(k => P3.gl.P[k]);
function* p3Make(G, fine = r3Fine()) {
  const S = p3Shaders();
  for (const k of p3Wants(fine)) if (!G.P[k]) {
    if (!S[k]) try { G.P[k] = r3FullProgram(G.gl, k, p3Full()); } catch (e) { if (G.gl.isContextLost()) throw e; R3.plain = R3.refused = true; R3.why = String(e && e.message || e); yield* p3Make(G, false); return; }   // a phone whose driver won't have it: the cheap setting
    else G.P[k] = r3Program(G.gl, S[k]);
    yield;
  }
}
function* p3Fit(gl, fine) { if (P3.gl?.gl === gl) yield* p3Make(P3.gl, fine); }
/* On to the graphics chip: the programs, the corners and the pictures, a piece at a time (s3Warm), or all at once when a picture needs them now: what is left of them, if it was half way */
function p3Open(gl) { const steps = P3.making?.gl === gl ? P3.making.steps : p3Steps(gl); P3.making = null; while (!steps.next().done); if (!p3Has(gl, r3Fine())) for (const _ of p3Make(P3.gl)); }
function* p3Steps(gl) {
  if (P3.gl?.gl === gl) { yield* p3Make(P3.gl); return; }
  const { H, A, pics, info } = P3, G = { gl, P:{}, vao:{}, hair:{}, tex:{}, lit:{} };
  yield* p3Make(G);
  gl.bindVertexArray(null);
  const buffer = (kind, d) => { const b = gl.createBuffer(); gl.bindBuffer(kind, b); gl.bufferData(kind, d, gl.STATIC_DRAW); return b; }, on = (i, b, n, ty, norm = false) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, ty, norm, 0, 0); };
  const X = {}; for (const k of ['uv', 'bone', 'weight', 'pat', 'normal']) X[k] = buffer(gl.ARRAY_BUFFER, A[k]); X.info = buffer(gl.ARRAY_BUFFER, info); const index = buffer(gl.ELEMENT_ARRAY_BUFFER, A.index);
  for (const k in H.builds) {
    const p = buffer(gl.ARRAY_BUFFER, A['pos.' + k]), t = buffer(gl.ARRAY_BUFFER, A['turn.' + k]), v = G.vao[k] = gl.createVertexArray(); gl.bindVertexArray(v);
    on(0, p, 3, gl.SHORT); on(1, X.normal, 3, gl.BYTE, true); on(2, t, 3, gl.BYTE, true); on(3, X.uv, 2, gl.UNSIGNED_SHORT, true); on(4, X.info, 4, gl.UNSIGNED_BYTE); on(5, X.bone, 4, gl.UNSIGNED_BYTE); on(6, X.weight, 4, gl.UNSIGNED_BYTE, true); on(7, X.pat, 2, gl.SHORT);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index); gl.bindVertexArray(null);
  }
  yield;
  const picture = (im, light) => { const t = gl.createTexture(), any = gl.getExtension('EXT_texture_filter_anisotropic'); gl.activeTexture(gl.TEXTURE0 + R3_UNIT.up); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, light ? gl.SRGB8_ALPHA8 : gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(any.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1)); return t; };
  G.tex.normal = picture(pics.normal); G.tex.skin = picture(pics.skin); yield;
  for (const k in H.hair) {
    const p = buffer(gl.ARRAY_BUFFER, A[`hair.${k}.pos`]), n = buffer(gl.ARRAY_BUFFER, A[`hair.${k}.normal`]), u = buffer(gl.ARRAY_BUFFER, A[`hair.${k}.uv`]), v = gl.createVertexArray(); gl.bindVertexArray(v); on(0, p, 3, gl.SHORT); on(1, n, 3, gl.BYTE, true); on(2, u, 2, gl.UNSIGNED_SHORT, true);
    buffer(gl.ELEMENT_ARRAY_BUFFER, A[`hair.${k}.index`]); gl.bindVertexArray(null); G.hair[k] = { v, n:H.hair[k]*3, t:picture(pics['hair-' + k]) }; if (Object.keys(G.hair).length%4 === 0) yield;
  }
  P3.gl = G;
}
/* Where the cloth is on the flat shirt, for a shirt with a pattern. Kept at each corner and carried straight across, it steps: under the chest the shirt is long thin triangles, some longer than a hoop is
   wide, and in a bend a long one cuts the corner its short neighbours go round. So it is worked out at each dot, from where the cloth is now, by the way back through each bone to the shirt as it hung.
   Twelve rows for the shader (sewn, in p3Full): across and up by his hips, his waist and his chest; then, for each arm, across, up and how far down it */
const p3Rows = new Float32Array(48);
function p3Sewn(m) {
  const { model:M, bones, body } = m, [a, b, c] = P3.H.flat[body.name], to = [0, 1, 2].map(i => { const x = M[4*i], y = M[4*i+1], z = M[4*i+2], l = x*x + y*y + z*z; return [x/l, y/l, z/l, -(x*M[12] + y*M[13] + z*M[14])/l]; });
  const back = (bone, j) => { const o = P3_B[bone]*12, r = [0, 0, 0, 0]; for (let i = 0; i < 3; i++) { const k = bones[o+4*i+j]; for (let n = 0; n < 4; n++) r[n] += k*to[i][n]; r[3] -= k*bones[o+4*i+3]; } return r; };
  const across = r => r.map(v => v*c), up = r => [r[0]*a, r[1]*a, r[2]*a, r[3]*a + b], put = (i, r) => p3Rows.set(r, 4*i), mid = j => { const u = back('spine1', j), v = back('spine2', j); return u.map((k, i) => 0.6*k + 0.4*v[i]); };
  put(0, across(back('pelvis', 0))); put(1, up(back('pelvis', 2))); put(2, across(mid(0))); put(3, up(mid(2))); put(4, across(back('spine3', 0))); put(5, up(back('spine3', 2)));
  for (const [i, S] of [[6, 'R'], [9, 'L']]) { const [p, q] = body.J['arm' + S], d = p3Sub(q, p), l = r3Dot(d, d), r = [0, 1, 2].map(j => back('arm' + S, j)); put(i, across(r[0])); put(i + 1, up(r[2])); put(i + 2, [0, 1, 2, 3].map(n => (d[0]*r[0][n] + d[1]*r[1][n] + d[2]*r[2][n] - (n > 2 ? r3Dot(p, d) : 0))/l)); }
  return p3Rows;
}
/* His mesh; skull: with the back of the head made whole, which the file leaves plain under the hair (src/person-3d.js) */
function p3Mesh(gl, m) { const G = P3.gl, v = m.skull && G.skull?.[m.body.name]; gl.bindVertexArray(v ? v.v : G.vao[m.body.name]); gl.drawElements(gl.TRIANGLES, v ? v.n : P3.H.triangles*3, gl.UNSIGNED_SHORT, 0); }
/* One man, in the shadow (light is null) or in the light. frame: something new each picture, so the light and the lens are set once in it. wear.fine: the full setting. The caller has seen that his programs are there (p3Has), and puts its own back */
function p3Man(gl, m, view, light, frame, k, wear) {
  const G = P3.gl, which = light ? (wear.fine ? 'manFull' : 'man') : 'shade', pr = G.P[which], set = (p, n, kind, ...v) => { const at = p.at[n]; if (at !== undefined && at !== null) gl[kind](at, ...v); }, bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  gl.useProgram(pr.p);
  if (G.lit[which] !== frame) {
    G.lit[which] = frame; set(pr, 'uView', 'uniformMatrix4fv', false, view);
    if (light) { light(pr); set(pr, 'uRim', 'uniform1f', wear.rim); set(pr, 'uKit', 'uniform1i', 3); set(pr, 'uNum', 'uniform1i', 4); set(pr, 'uNrm', 'uniform1i', R3_UNIT.folds); set(pr, 'uAlb', 'uniform1i', R3_UNIT.skin); bind(R3_UNIT.folds, G.tex.normal); bind(R3_UNIT.skin, G.tex.skin); }
  }
  set(pr, 'uModel', 'uniformMatrix4fv', false, m.model); set(pr, 'uBones', 'uniform4fv', m.bones);
  if (light) {
    set(pr, 'uCol', 'uniform3fv', k.cols); set(pr, 'uIris', 'uniform3fv', r3Hex(P3_IRIS[k.dark ? 2 : Math.max(0, m.track.i)%4])); set(pr, 'uTeam', 'uniform1f', m.track.p.team); set(pr, 'uCell', 'uniform2fv', k.cell); set(pr, 'uSeed', 'uniform1f', k.seed%100);
    set(pr, 'uNear', 'uniform1f', m.near ?? 1); set(pr, 'uMud', 'uniform1f', wear.mud); set(pr, 'uWet', 'uniform1f', wear.wet); set(pr, 'uBold', 'uniform1f', wear.bold || 0); set(pr, 'uShaved', 'uniform1f', k.hair === 'shaved' || k.bare ? 1 : 0); set(pr, 'uCap', 'uniform1f', k.hair === 'cap' ? 1 : 0); set(pr, 'uFace', 'uniform1f', k.face || 0); if (k.face) set(pr, 'uBrow', 'uniform3fv', k.brow);
    if (wear.fine) { const t = M.kit[m.track.p.team], on = (t.design || (t.hoops ? 'hoops' : 'plain')) !== 'plain'; set(pr, 'uSewn', 'uniform1f', on ? 1 : 0); if (on) set(pr, 'uPat', 'uniform4fv', p3Sewn(m)); }
  }
  p3Mesh(gl, m);
  const on = light ? P3_WEAR[k.hair] || P3_WEAR.short : []; if (!on.length) return;
  const top = wear.fine ? 'hairFull' : 'hair', h = G.P[top], whole = (m.near ?? 1) >= 1; gl.useProgram(h.p);
  if (G.lit[top] !== frame) { G.lit[top] = frame; light(h); set(h, 'uView', 'uniformMatrix4fv', false, view); set(h, 'uRim', 'uniform1f', wear.rim); set(h, 'uPic', 'uniform1i', R3_UNIT.hair); }
  set(h, 'uWet', 'uniform1f', wear.wet);
  set(h, 'uModel', 'uniformMatrix4fv', false, m.model); set(h, 'uHead', 'uniform4fv', m.bones.subarray(P3_B.head*12, P3_B.head*12 + 12)); set(h, 'uBack', 'uniform4fv', m.bones.subarray(P3_B.spine3*12, P3_B.spine3*12 + 12)); set(h, 'uFit', 'uniform4fv', P3.H.builds[m.body.name].hair); set(h, 'uNear', 'uniform1f', m.near ?? 1);
  if (whole) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  for (const name of on) { const w = G.hair[name], c = R3_PARTS.indexOf(name === 'cap' || name === 'band' ? 'cap' : 'hair')*3; set(h, 'uHair', 'uniform3fv', k.cols.subarray(c, c + 3)); set(h, 'uCloth', 'uniform1f', name === 'cap' || name === 'band' ? 1 : 0); bind(R3_UNIT.hair, w.t); gl.bindVertexArray(w.v); gl.drawElements(gl.TRIANGLES, w.n, gl.UNSIGNED_SHORT, 0); }
  if (whole) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
}
function p3Edge(gl, m, view, out) {                         // a thin dark line round him: himself again, swollen by out metres and set back, so that it shows only where he ends
  const pr = P3.gl.P.edge, at = pr.at; gl.useProgram(pr.p); gl.uniformMatrix4fv(at.uView, false, view); gl.uniformMatrix4fv(at.uModel, false, m.model); gl.uniform4fv(at.uBones, m.bones); gl.uniform1f(at.uOut, out);
  p3Mesh(gl, m);
}
/* No two faces quite alike: his head a little longer, wider or deeper, by his shirt and his side. His hair goes with it */
function p3Face(bones, joint, p) {
  const v = [0, 1, 2].map(i => 1 + [0.055, 0.05, 0.045][i]*(r3Hash(p.n*13 + i*31, p.team*57 + i*7 + 3) - 0.5)*2), o = P3_B.head*12;
  for (let r = 0; r < 3; r++) { let shift = 0; for (let i = 0; i < 3; i++) { shift += bones[o+4*r+i]*(1 - v[i])*joint[i]; bones[o+4*r+i] *= v[i]; } bones[o+4*r+3] += shift; }
}

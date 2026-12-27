/* A pose and the skeleton it makes. A pose is 54 numbers, so any two can be mixed and a list of them run through as a curve.
   0 hips x y z | 3 lean, roll, yaw of the pelvis | 6 bend, side, twist of the back, over three joints | 9 pitch, roll, yaw of the head, his own way of looking
   12 right foot: ankle x y z, pitch, yaw, how far out the knee points, toes | 19 left | 26 right hand: x y z from the collar in the chest's space, how far it is held to the ground instead, x y z there, the elbow's way x y z,
   the turn of the palm, the bend of the wrist, the curl of the fingers | 39 left | 52 shrug right, left */
const PO = 54;
function poMake(o, from = null) {
  const q = from ? Float32Array.from(from) : new Float32Array(PO), set = (at, v) => v && v.forEach((x, i) => { if (x !== null && x !== undefined) q[at + i] = x; });
  if (!from) { set(12, [0.12, 0, 0.09]); set(19, [-0.12, 0, 0.09]); set(33, [0.5, -1, -0.3]); set(46, [-0.5, -1, -0.3]); q[38] = q[51] = 0.35; }
  set(0, o.hip); set(3, o.pel); set(6, o.back); set(9, o.head); set(12, o.fr); set(19, o.fl); set(52, o.shrug);
  for (const [k, at] of [['hr', 26], ['hl', 39]]) { const h = o[k]; if (!h) continue; if (h.g) { q[at + 3] = 1; set(at + 4, h.g); } if (h.c) { q[at + 3] = h.w || 0; set(at, h.c); } set(at + 7, h.e); if (h.t !== undefined) q[at + 10] = h.t; if (h.b !== undefined) q[at + 11] = h.b; if (h.f !== undefined) q[at + 12] = h.f; }
  return q;
}
const PO_FLIP = q => { const o = Float32Array.from(q); o[0] = -q[0]; for (const i of [4, 5, 7, 8, 10, 11]) o[i] = -q[i];
  for (const [a, b, n] of [[12, 19, 7], [26, 39, 13], [52, 53, 1]]) for (let i = 0; i < n; i++) { o[a + i] = q[b + i]; o[b + i] = q[a + i]; } for (const i of [12, 16, 19, 23, 26, 30, 33, 39, 43, 46]) o[i] = -o[i]; return o; };
function poMix(a, b, t, legs = t) {
  const o = new Float32Array(PO); for (let i = 0; i < PO; i++) o[i] = a[i] + (b[i] - a[i])*(i < 5 || (i > 11 && i < 26) ? legs : t);
  for (const at of [26, 39]) { const wa = a[at+3], wb = b[at+3], ca = (1 - t)*(1 - wa), cb = t*(1 - wb), ga = (1 - t)*wa, gb = t*wb; for (let i = 0; i < 3; i++) { if (ca + cb > 0) o[at+i] = (a[at+i]*ca + b[at+i]*cb)/(ca + cb); if (ga + gb > 0) o[at+4+i] = (a[at+4+i]*ga + b[at+4+i]*gb)/(ga + gb); } }
  return o;
}
/* Through a list of [seconds, pose], with no corner at any of them and no overshoot past a key: a body has weight, it does not start and stop at each picture */
function poCurve(keys, t) {
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n-1][0]) return keys[n-1][1];
  let k = 0; while (keys[k+1][0] < t) k++;
  const [t1, b] = keys[k], [t2, c] = keys[k+1], [t0, a] = keys[Math.max(0, k-1)], [t3, d] = keys[Math.min(n-1, k+2)], h = t2 - t1, u = (t - t1)/h, o = new Float32Array(PO);
  const h00 = 2*u*u*u - 3*u*u + 1, h10 = u*u*u - 2*u*u + u, h01 = 3*u*u - 2*u*u*u, h11 = u*u*u - u*u;
  for (let i = 0; i < PO; i++) {
    const s = (c[i] - b[i])/h, s0 = t1 > t0 ? (b[i] - a[i])/(t1 - t0) : s, s1 = t3 > t2 ? (d[i] - c[i])/(t3 - t2) : s, m = (x, y) => (x*y <= 0 ? 0 : 2*x*y/(x + y)), m0 = k ? m(s0, s) : s*0.6, m1 = k < n - 2 ? m(s, s1) : 0;
    o[i] = h00*b[i] + h10*h*m0 + h01*c[i] + h11*h*m1;
  }
  return o;
}
const ppUnit = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0]/l, v[1]/l, v[2]/l]; }, ppSub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]], ppAdd = (a, b, k = 1) => [a[0]+b[0]*k, a[1]+b[1]*k, a[2]+b[2]*k];
const ppApply = (R, v) => [R[0]*v[0]+R[1]*v[1]+R[2]*v[2], R[3]*v[0]+R[4]*v[1]+R[5]*v[2], R[6]*v[0]+R[7]*v[1]+R[8]*v[2]], ppT = R => [R[0], R[3], R[6], R[1], R[4], R[7], R[2], R[5], R[8]];
const ppRot = (lean, roll, yaw) => r3Mul(r3Rz(yaw), r3Mul(r3Ry(roll), r3Rx(-lean)));
const ppAxis = (a, w) => { const c = Math.cos(w), s = Math.sin(w), k = 1 - c, [x, y, z] = a; return [c+x*x*k, x*y*k-z*s, x*z*k+y*s, y*x*k+z*s, c+y*y*k, y*z*k-x*s, z*x*k-y*s, z*y*k+x*s, c+z*z*k]; };
const ppFrame = (d, h) => { const x = ppUnit(d), z = ppUnit(r3Cross(x, h)), y = r3Cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
const ppAim = (rest, now) => r3Mul(now, ppT(rest));
const ppHalf = (A, B, t = 0.5) => { const m = (i, j) => { const v = [A[i]+(B[i]-A[i])*t, A[i+3]+(B[i+3]-A[i+3])*t, A[i+6]+(B[i+6]-A[i+6])*t]; return v; }; const z = ppUnit(m(2)), x0 = m(0), k = r3Dot(x0, z), x = ppUnit(ppAdd(x0, z, -k)), y = r3Cross(z, x); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; };
function ppTwo(root, to, L1, L2, pole) {                    // two bones to a place; a soft end, so a limb never snaps straight
  let d = ppSub(to, root), D = Math.hypot(...d); const u = ppUnit(d), most = L1 + L2, s = 0.965*most; if (D > s) D = s + (most*0.9985 - s)*(1 - Math.exp(-(D - s)/(most*0.9985 - s))); D = Math.max(D, Math.abs(L1 - L2) + 0.02);
  const a = (L1*L1 - L2*L2 + D*D)/(2*D), h = Math.sqrt(Math.max(1e-8, L1*L1 - a*a)); let p = ppAdd(pole, u, -r3Dot(pole, u)); p = ppUnit(p);
  const mid = ppAdd(ppAdd(root, u, a), p, h), end = ppAdd(root, u, D); return { mid, end, d1:ppUnit(ppSub(mid, root)), d2:ppUnit(ppSub(end, mid)), n:r3Cross(p, u) };
}
function ppSolve(q, build) {
  const J = PP.data.H.builds[build].joints, bones = new Float32Array(PP_BONES.length*12), R = {}, at = {};
  const put = (b, Rb, joint) => { R[b] = Rb; at[b] = joint; r3Bone(bones, PP_B[b], Rb, joint, J[b][0]); }, child = (p, b) => ppAdd(at[p], ppApply(R[p], ppSub(J[b][0], J[p][0])));
  put('pelvis', ppRot(q[3], q[4], q[5]), [q[0], q[1], q[2]]);
  let R0 = R.pelvis; for (const [b, k, p] of [['spine1', 0.24, 'pelvis'], ['spine2', 0.33, 'spine1'], ['spine3', 0.43, 'spine2']]) { R0 = r3Mul(R0, ppRot(q[6]*k, q[7]*k, q[8]*k)); put(b, R0, child(p, b)); }
  const Rh = ppRot(q[9], q[10], q[11]); put('neck', ppHalf(R.spine3, Rh), child('spine3', 'neck')); put('head', Rh, child('neck', 'head'));
  const base = at.neck, chest = v => ppAdd(base, ppApply(R.spine3, v)), hands = [];
  for (const S of ['R', 'L']) {
    const x = S === 'R' ? 1 : -1, h = S === 'R' ? 26 : 39, f = S === 'R' ? 12 : 19, w = q[h+3], c = chest([q[h], q[h+1], q[h+2]]), to = [0, 1, 2].map(i => c[i]*(1 - w) + q[h+4+i]*w);
    // the collarbone lifts and comes forward with the arm
    const rest = child('spine3', 'arm' + S), want = ppApply(ppT(R.spine3), ppUnit(ppSub(to, rest))), up = clamp(q[S === 'R' ? 52 : 53] + 0.42*Math.max(0, want[2] + 0.25), -0.15, 0.75), fwd = clamp(0.34*want[1], -0.22, 0.34), across = clamp(-want[0]*x*0.25, 0, 0.2);
    put('clav' + S, r3Mul(R.spine3, r3Mul(r3Rz(x*(fwd + across)), r3Ry(-x*up))), child('spine3', 'clav' + S));
    const sh = child('clav' + S, 'arm' + S), U = J['arm' + S], Fo = J['fore' + S], L1 = Math.hypot(...ppSub(Fo[0], U[0])), L2 = Math.hypot(...ppSub(J['hand' + S][0], Fo[0])), pole = ppApply(R.spine3, [q[h+7], q[h+8], q[h+9]]), a = ppTwo(sh, to, L1, L2, pole);
    const ru = ppSub(Fo[0], U[0]), rf = ppSub(J['hand' + S][0], Fo[0]), rn = r3Cross(ru, rf), rn2 = ppUnit(rn);
    put('arm' + S, ppAim(ppFrame(ru, rn2), ppFrame(a.d1, a.n)), sh);
    const RF = ppAim(ppFrame(rf, rn2), ppFrame(a.d2, a.n)); put('fore' + S, RF, a.mid);
    put('twist' + S, r3Mul(ppAxis(a.d2, x*q[h+10]*0.85), RF), a.mid);
    const RH = r3Mul(ppAxis(a.n, q[h+11]), r3Mul(ppAxis(a.d2, x*q[h+10]), RF)); put('hand' + S, RH, a.end);
    const fd = ppUnit(ppSub(J['finga' + S][1], J['finga' + S][0])), td = ppUnit(ppSub(J['thua' + S][0], J['hand' + S][0])), pn = ppUnit(r3Cross(fd, td)), ka = ppUnit(r3Cross(pn, fd)), curl = q[h+12];
    const F1 = r3Mul(RH, ppAxis(ka, -x*curl*1.0)); put('finga' + S, F1, child('hand' + S, 'finga' + S)); put('fingb' + S, r3Mul(F1, ppAxis(ka, -x*curl*1.35)), child('finga' + S, 'fingb' + S));
    const T1 = r3Mul(RH, ppAxis(fd, x*curl*0.35)); put('thua' + S, T1, child('hand' + S, 'thua' + S)); put('thub' + S, r3Mul(T1, ppAxis(ka, -x*curl*0.5)), child('thua' + S, 'thub' + S));
    hands.push(ppAdd(a.end, ppApply(RH, ppUnit(ppSub(J['finga' + S][0], J['hand' + S][0]))), 0.09));
    // the leg
    const T = J['thigh' + S], C = J['calf' + S], A = J['foot' + S], hj = child('pelvis', 'thigh' + S), yaw = q[f+4], out = q[f+5], pr = ppApply(R.pelvis, [0, 1, 0]), fy = [Math.sin(-yaw), Math.cos(yaw), 0];
    const kp = ppUnit([pr[0]*0.55 + fy[0]*0.45 + x*out, pr[1]*0.55 + fy[1]*0.45, pr[2]*0.55 + 0.001]), g = ppTwo(hj, [q[f], q[f+1], q[f+2]], Math.hypot(...ppSub(C[0], T[0])), Math.hypot(...ppSub(A[0], C[0])), kp);
    const orth = d => { const u = ppUnit(d), k = -u[0]; return ppUnit(ppAdd([-1, 0, 0], u, -k)); };
    put('thigh' + S, ppAim(ppFrame(ppSub(C[0], T[0]), orth(ppSub(C[0], T[0]))), ppFrame(g.d1, g.n)), hj); put('calf' + S, ppAim(ppFrame(ppSub(A[0], C[0]), orth(ppSub(A[0], C[0]))), ppFrame(g.d2, g.n)), g.mid);
    const Rf = r3Mul(r3Rz(yaw), r3Rx(q[f+3])); put('foot' + S, Rf, g.end);
    const tj = child('foot' + S, 'toe' + S), near = 1 - r3Smooth((tj[2] - 0.035)/0.06), flat = clamp(-q[f+3], -0.05, 0.85)*near + q[f+6]; put('toe' + S, r3Mul(r3Rz(yaw), r3Rx(q[f+3] + flat)), tj);
  }
  return { bones, R, at, hands, head:ppAdd(at.head, ppApply(Rh, [0, 0.01, 0.12])), chest:chest([0, 0.05, -0.18]), chestAt:chest };
}
/* the lowest of him, metres over the turf, every third corner */
function ppLow(bones, build, model) {
  const { A } = PP.data, P = A['pos.' + build], B = A.bone, W = A.weight; let low = 9;
  for (let i = 0; i < B.length/4; i += 3) { let z = 0; const x = P[3*i]/16000, y = P[3*i+1]/16000, h = P[3*i+2]/16000; for (let k = 0; k < 4; k++) { const w = W[4*i+k]; if (w) { const o = B[4*i+k]*12 + 8; z += w/255*(bones[o]*x + bones[o+1]*y + bones[o+2]*h + bones[o+3]); } } if (z < low) low = z; }
  return low;
}
const PP_HAIR = s => ({ short:'short', shaved:null, big:'big', cap:'crop', band:'short', bun:'pony', pony:'pony', plait:'plait', sideplait:'plait', bunches:'bob', highpony:'pony', bob:'bob' })[s] ?? null;
PROOF.new = (i, q, x, y, yaw, more = {}) => {
  const p = M.players[i], look = { ...lookOf(p), ...(more.look || {}) }, build = `${artBuild(look.b)}.${look.g ? 'f' : 'm'}`, s = ppSolve(q, build), sc = look.h/1.8, m = { pp:true, x, y, yaw, bank:more.bank || 0, sc, wide:1, solid:true, near:1, down:more.down || 0, track:{ i, p }, build, bones:s.bones, body:{} };
  m.model = r3ModelOf(m); if (more.lift) m.model[13] += more.lift; m.cols = artColoursOf(kitOf(p.team, p), look); m.hair = more.hair !== undefined ? more.hair : PP_HAIR(R3_STYLES[lookArtStyle(look.style)]); m.mud = more.mud || 0; m.rim = R3_SKIES[PROOF.shot.weather].rim;
  m.s = s; m.dark = look.skin > 2;
  let ball = null; m.axis = r3Unit([m.model[0], m.model[1] + 0.12, m.model[2]]);
  if (more.tuck) { const f = ppUnit(ppSub(s.at.handR, s.at.foreR)), c = s.R.spine3, l = [-c[0], -c[3], -c[6]], n = ppUnit(ppAdd(l, f, -r3Dot(l, f))), up = r3Cross(f, n), k = up[2] < 0 ? -1 : 1; ball = ppAdd(ppAdd(ppAdd(s.at.handR, f, -0.045), n, 0.075), up, 0.045*k); const g = r3Point(m.model, f), o = r3Point(m.model, [0, 0, 0]); m.axis = ppUnit(ppSub(g, o)); }
  else ball = more.ball ? s.chestAt(more.ball) : [0, 1, 2].map(k => (s.hands[0][k] + s.hands[1][k])/2); m.hold = r3Point(m.model, ball); m.head = r3Point(m.model, s.head); m.chest = r3Point(m.model, s.chest); return m;
};
PROOF.paint = (men, cam, more = {}) => { for (const m of men) m.eye = cam.eye; ppPaintFrame(PROOF.shot, { men, cam, way:more.way || [1, 1], keep:0, time:0, cheer:0, ball:more.ball || [0, 0.1, 0], axis:more.axis || [1, 0, 0], spin:0, held:more.held ?? 1 }); return more.raw ? null : R3.canvas.toDataURL('image/png'); };

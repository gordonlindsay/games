/* The recorded run as poses: each limb's own direction from the recording on this body's bones, so an ankle or a wrist is where this body puts it. */
const mvQ = q => { const l = Math.hypot(...q) || 1, [x, y, z, w] = q.map(v => v/l); return [1-2*(y*y+z*z), 2*(x*y-z*w), 2*(x*z+y*w), 2*(x*y+z*w), 1-2*(x*x+z*z), 2*(y*z-x*w), 2*(x*z-y*w), 2*(y*z+x*w), 1-2*(x*x+y*y)]; };
const mvV = v => [-v[0], v[2], v[1]];                        // MakeHuman's axes to the game's
const mvR = R => { const c = [[-1, 0, 0], [0, 0, 1], [0, 1, 0]].map(e => mvV(ppApply(R, e))); return [c[0][0], c[1][0], c[2][0], c[0][1], c[1][1], c[2][1], c[0][2], c[1][2], c[2][2]]; };   // the same turn, in the game's axes
const mvTurn = R => { const roll = -Math.asin(clamp(R[6], -1, 1)); return [-Math.atan2(R[7], R[8]), roll, Math.atan2(R[3], R[0])]; };   // back to lean, roll, yaw
function mvRecorded(id, build = 'medium.m') {
  const C = REC[id], nb = C.bones.length, J = PP.data.H.builds[build].joints, len = (a, b) => Math.hypot(...ppSub(J[b][0], J[a][0])), out = [];
  for (let f = 0; f < C.frames; f++) {
    const R = {}; C.bones.forEach((b, i) => { R[b] = mvR(mvQ(C.rot.slice(4*(f*nb + i), 4*(f*nb + i) + 4))); });
    const way = b => ppApply(R[b], mvV(C.dir[b])), P = R.Hips, chest = R.Spine2, q = new Float32Array(PO), set = (at, v) => v.forEach((x, i) => { q[at + i] = x; });
    const hip = [-C.hips[3*f]/1e4, C.hips[3*f+2]/1e4, J.pelvis[0][2]*C.hips[3*f+1]/1e4]; set(0, hip); set(3, mvTurn(P)); set(6, mvTurn(r3Mul(ppT(P), chest))); set(9, mvTurn(R.Head));
    const probe = poMake({ hip, pel:[q[3], q[4], q[5]], back:[q[6], q[7], q[8]], head:[q[9], q[10], q[11]] }), s = ppSolve(probe, build);
    for (const [S, side, fo, ha] of [['R', 'Right', 12, 26], ['L', 'Left', 19, 39]]) {
      const hj = ppAdd(s.at.pelvis, ppApply(s.R.pelvis, ppSub(J['thigh' + S][0], J.pelvis[0]))), kn = ppAdd(hj, way(side + 'UpLeg'), len('thigh' + S, 'calf' + S)), an = ppAdd(kn, way(side + 'Leg'), len('calf' + S, 'foot' + S)), F = mvTurn(R[side + 'Foot']);
      set(fo, [...an, -F[0], F[2], 0, 0]);
      const sh = s.at['arm' + S], el = ppAdd(sh, way(side + 'Arm'), len('arm' + S, 'fore' + S)), wr = ppAdd(el, way(side + 'ForeArm'), len('fore' + S, 'hand' + S)), Ct = ppT(s.R.spine3);
      set(ha, ppApply(Ct, ppSub(wr, s.at.neck))); const mid = ppAdd(sh, ppSub(wr, sh), 0.5); set(ha + 7, ppUnit(ppApply(Ct, ppSub(el, mid)))); q[ha + 12] = 0.55;
    }
    out.push(q);
  }
  return { q:out, duration:C.duration, speed:Math.hypot(...C.travel) };
}
/* ---------- moves ----------
   RECORDED: the run (Carnegie Mellon). It carries the sprint, and the way into the side step, the tackle and the dive.
   BY HAND: the cut itself, the hit and the fall, the dive. Feet are pinned to the turf where they are planted, whoever made the pose. */
function mvLine(keys, t) {                                  // one number through [seconds, value], no corners and no overshoot
  const n = keys.length; if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n-1][0]) return keys[n-1][1]; let k = 0; while (keys[k+1][0] < t) k++;
  const s = i => (keys[i+1][1] - keys[i][1])/(keys[i+1][0] - keys[i][0]), m = i => (i <= 0 ? s(0) : i >= n - 1 ? s(n - 2) : s(i-1)*s(i) <= 0 ? 0 : 2*s(i-1)*s(i)/(s(i-1) + s(i))), h = keys[k+1][0] - keys[k][0], u = (t - keys[k][0])/h;
  return (2*u*u*u - 3*u*u + 1)*keys[k][1] + (u*u*u - 2*u*u + u)*h*m(k) + (3*u*u - 2*u*u*u)*keys[k+1][1] + (u*u*u - u*u)*h*m(k+1);
}
const MV_MID = 0.19;                                        // where in the recorded cycle the right foot is under him
let mvRun = null;
function mvStride(ph, fast) {                                // the recorded run at a phase; fast 0 as it was, 1 a sprint: longer, higher, leaning into it
  mvRun ||= mvRecorded('run'); const Q = mvRun.q, n = Q.length - 1; ph -= Math.floor(ph); const f = ph*n, i = Math.floor(f), q = poMix(Q[i], Q[Math.min(n, i + 1)], f - i), k = fast;
  const drop = 0.066 + 0.012*k; q[2] -= drop; q[14] -= drop - 0.012*k; q[21] -= drop - 0.012*k; q[0] = 0;
  for (const a of [12, 19]) { q[a+1] = q[a+1]*(1 + 0.30*k) + 0.05*k; q[a+2] += Math.max(0, q[a+2] - 0.12)*0.32*k; q[a+4] *= 0.5; }
  q[3] += 0.17*k; q[6] += 0.07*k; q[9] = 0.06*k; q[11] *= 0.3; q[8] *= 1.15;
  for (const a of [26, 39]) { q[a+1] = 0.06 + (q[a+1] - 0.06)*(1 + 0.30*k); q[a+2] += 0.05*k*Math.max(0, q[a+1]*3); q[a+12] = 0.75; }
  return q;
}
// how the ball is held: under the right arm, or in both hands before the chest. b: 0 tucked, 1 both
const MV_TUCK = { c:[0.215, 0.235, -0.315], e:[0.75, -1, -0.25], t:-0.35, b:0.55, f:0.45 }, MV_TUCKED = [0.185, 0.115, -0.30];
const MV_BOTH = [{ c:[0.145, 0.27, -0.30], e:[1, -0.5, -0.6], t:0.5, b:-0.1, f:0.25 }, { c:[-0.135, 0.28, -0.28], e:[-1, -0.5, -0.6], t:0.5, b:-0.1, f:0.25 }], MV_BALL2 = [0.005, 0.315, -0.285];
function mvHold(q, both) {
  const a = poMake({ hr:MV_TUCK }, q), b = poMake({ hr:MV_BOTH[0], hl:MV_BOTH[1] }, q); return poMix(a, b, both, 0);
}
const mvBall = both => [0, 1, 2].map(k => MV_TUCKED[k] + (MV_BALL2[k] - MV_TUCKED[k])*both);
/* plants: { s:'R'|'L', a, b (seconds down), x, y (the ball of the foot on the pitch), yaw }; root(t): { x, y, yaw }; base(t): a pose. The feet go from plant to plant along the base's own swing */
function mvFeet(q, t, plants, root, base, sc) {
  const toe = [0, 0.135, -0.072];
  const world = (T, p) => { const r = root(T), c = Math.cos(r.yaw), s = Math.sin(r.yaw); return [r.x + sc*(c*p[1] - s*p[0]), r.y + sc*(s*p[1] + c*p[0]), p[2]]; }, local = (T, w) => { const r = root(T), c = Math.cos(r.yaw), s = Math.sin(r.yaw), dx = (w[0] - r.x)/sc, dy = (w[1] - r.y)/sc; return [-s*dx + c*dy, c*dx + s*dy, w[2]]; };
  for (const [S, at] of [['R', 12], ['L', 19]]) {
    const L = plants.filter(p => p.s === S), ball = T => { const b = T === t ? q : base(T), o = ppApply(r3Mul(r3Rz(b[at+4]), r3Rx(b[at+3])), toe); return world(T, ppAdd([b[at], b[at+1], b[at+2]], o)); };
    if (!L.length) continue;
    const off = (p, T) => { const b = ball(T); return [p.x - b[0], p.y - b[1], 0.018 - b[2]]; }; let d, inside = null; const k = L.findIndex(p => t < p.b);
    if (k < 0) d = off(L[L.length-1], L[L.length-1].b); else if (t >= L[k].a) { inside = L[k]; d = off(L[k], t); } else if (!k) d = off(L[0], L[0].a); else { const u = r3Smooth((t - L[k-1].b)/(L[k].a - L[k-1].b)), a = off(L[k-1], L[k-1].b), b = off(L[k], L[k].a); d = a.map((v, i) => v + (b[i] - v)*u); }
    const now = ball(t), w = local(t, [now[0] + d[0], now[1] + d[1], Math.max(0.018, now[2] + d[2])]);
    if (inside?.yaw !== undefined) q[at+4] = r3Wrap(inside.yaw - root(t).yaw)*r3Smooth(Math.min(t - inside.a + 0.03, inside.b - t + 0.03)/0.05);
    const o = ppApply(r3Mul(r3Rz(q[at+4]), r3Rx(q[at+3])), toe); q[at] = w[0] - o[0]; q[at+1] = w[1] - o[1]; q[at+2] = w[2] - o[2];
  }
  return q;
}
function mvPhase(plants, t) {                               // the recording's clock, set by where the feet come down
  const K = plants.map((p, i) => [(p.a + p.b)/2, p.ph ?? 0]); let ph = MV_MID + (plants[0].s === 'R' ? 0 : 0.5); K.forEach((k, i) => { k[1] = ph; ph += 0.5; });
  const n = K.length - 1; if (t <= K[0][0]) return K[0][1] - (K[0][0] - t)*0.5/(K[1][0] - K[0][0]); if (t >= K[n][0]) return K[n][1] + (t - K[n][0])*0.5/(K[n][0] - K[n-1][0]);
  let k = 0; while (K[k+1][0] < t) k++; return K[k][1] + (t - K[k][0])/(K[k+1][0] - K[k][0])*0.5;
}
// down to the turf, or up out of it. hold: 1 when he lies on it, 0 when only a dip into it is to be mended
function mvGround(i, q, look, hold, sink = 0.012) {
  const build = `${artBuild(look.b)}.${look.g ? 'f' : 'm'}`, low = ppLow(ppSolve(q, build).bones, build) + sink, d = low < 0 ? -low : -low*hold; q[2] += d; for (const a of [14, 21]) q[a] += d*(low < 0 ? 0.5 : 1); if (q[29]) q[32] += 0; return q;
}
const MOVE = {};
/* the sprint: 7.6 metres a second */
MOVE.sprint = { len:1.44, make(i, t, look, at = { x:60, y:35 }, both = 0) {
  const v = 7.6, T = 0.47, sc = look.h/1.8, root = u => ({ x:at.x + v*u, y:at.y, yaw:0 }), plants = [];
  for (let k = -1; k < 9; k++) { const m = k*T/2, R = k%2 === 0; plants.push({ s:R ? 'R' : 'L', a:m - 0.052, b:m + 0.052, x:at.x + v*m + 0.17*sc, y:at.y + (R ? 0.07 : -0.07)*sc, yaw:0 }); }
  const base = u => mvStride(mvPhase(plants, u), 1); let q = mvHold(base(t), both); q = mvFeet(q, t, plants, root, base, sc); q = mvGround(i, q, look, 0);
  return { q, ...root(t), ball:mvBall(both) };
} };
/* the side step: off his left foot, to his right. The run is recorded; the fake, the drop, the plant and the drive are by hand */
MOVE.sidestep = { len:1.7, make(i, t, look, at = { x:60, y:35 }) {
  const sc = look.h/1.8, X = [[0, 0], [0.45, 2.85], [0.70, 4.18], [0.86, 4.62], [1.0, 4.98], [1.25, 6.05], [1.75, 8.95]], Y = [[0, 0], [0.45, -0.05], [0.70, -0.14], [0.86, 0.02], [1.0, 0.34], [1.25, 1.30], [1.75, 3.25]];
  const W = [[0, 0], [0.55, -0.05], [0.72, -0.10], [0.88, 0.12], [1.02, 0.42], [1.25, 0.60], [1.75, 0.55]], root = u => ({ x:at.x + mvLine(X, u), y:at.y + mvLine(Y, u), yaw:mvLine(W, u) });
  const P = [['R', 0.00, 0.11], ['L', 0.24, 0.36], ['R', 0.47, 0.60], ['L', 0.70, 0.94], ['R', 1.05, 1.18], ['L', 1.31, 1.42], ['R', 1.54, 1.65]].map(([s, a, b]) => { const r = root((a + b)/2), side = s === 'R' ? 0.09 : -0.09; return { s, a, b, x:r.x + (Math.cos(r.yaw)*0.17 - Math.sin(r.yaw)*side)*sc, y:r.y + (Math.sin(r.yaw)*0.17 + Math.cos(r.yaw)*side)*sc, yaw:r.yaw }; });
  Object.assign(P[2], { y:P[2].y + 0.10 }); Object.assign(P[3], { x:at.x + 4.93, y:at.y - 0.60*sc, yaw:0.26 });   // the wide plant: well outside him, the foot already turned the way he will go
  const base = u => mvStride(mvPhase(P, u), 0.45 + 0.3*r3Smooth((u - 1.05)/0.3)), w = (a, b, c, d) => r3Smooth((t - a)/(b - a))*(1 - r3Smooth((t - c)/(d - c))); let q = base(t);
  const fake = w(0.44, 0.62, 0.70, 0.82), cut = w(0.66, 0.82, 0.92, 1.12), drive = w(0.88, 1.02, 1.12, 1.40), both = w(0.30, 0.50, 0.95, 1.2);
  q[2] += -0.05*fake - 0.155*cut - 0.06*drive; q[3] += 0.05*fake + 0.10*cut + 0.22*drive; q[4] += -0.05*fake + 0.17*cut + 0.24*drive; q[7] += -0.20*fake - 0.05*cut + 0.12*drive; q[8] += 0.28*fake - 0.10*cut - 0.30*drive; q[6] += 0.12*fake + 0.16*cut;
  q[11] += 0.42*fake - 0.35*cut - 0.45*drive; q[10] += -0.10*fake + 0.05*drive; q[9] -= 0.10*cut;
  q[24] = -0.12*cut; q[17] = 0.10*cut; q[15] += -0.2*cut; q[14] += 0.10*cut; q[22] += 0.35*w(0.70, 0.80, 0.84, 0.95) - 0.25*w(0.86, 0.94, 0.96, 1.02);   // flat on the plant, then up on the toes to push
  q = mvHold(q, both); const sw = -0.10*fake + 0.07*cut; q[26] += sw; q[39] += sw; if (drive) { q[40] += 0.10*drive*(1 - both); }
  q = mvFeet(q, t, P, root, base, sc); q = mvGround(i, q, look, 0); const b = mvBall(both); b[0] += sw;
  return { q, ...root(t), ball:b, both };
} };
const mvMade = (from, list) => list.map(([t, o]) => [t, poMake(o, from)]);
/* the dive for the line: run up recorded, the rest by hand. He leaves the ground at 0.70 s; the line is where at.x says, and the ball goes down on it or past it */
MOVE.dive = { len:2.3, make(i, t, look, at = { x:60, y:35 }) {
  const sc = look.h/1.8, X = [[0, -6.05], [0.70, -1.15], [1.16, 1.72], [1.42, 2.75], [1.75, 3.25], [2.2, 3.35]].map(([a, b]) => [a, b - 0.55]), root = u => ({ x:at.x + mvLine(X, u), y:at.y, yaw:0 });
  const P = [['L', 0.12, 0.23], ['R', 0.36, 0.47], ['L', 0.60, 0.74]].map(([s, a, b]) => { const r = root((a + b)/2); return { s, a, b, x:r.x + 0.17*sc, y:r.y + (s === 'R' ? 0.07 : -0.07)*sc, yaw:0 }; }), base = u => mvStride(mvPhase(P, u), 0.9);
  const both = r3Smooth((t - 0.42)/0.24); let q = mvHold(base(Math.min(t, 0.76)), both); q = mvFeet(q, Math.min(t, 0.76), P, root, base, sc);
  if (t > 0.60) {
    const w = r3Smooth((t - 0.60)/0.12), B = (c, gy = 0.98, w2 = 0, e = 0.9, f = 0.25, b = 0) => ({ hr:{ w:w2, g:[0.13, gy, 0.115], c:[c[0] + 0.125, c[1] - 0.02, c[2] - 0.02], e:[1, -0.1, e*-1], t:0.5, f, b }, hl:{ w:w2, g:[-0.13, gy + 0.02, 0.115], c:[c[0] - 0.125, c[1], c[2] - 0.02], e:[-1, -0.1, e*-1], t:0.5, f, b } });
    const K = mvMade(poMix(q, q, 0), [
      [0.60, { hip:[0, 0, 0.90], pel:[0.48, 0, 0], back:[0.22, 0, 0], head:[0.20, 0, 0], ...B([0.0, 0.32, -0.26]) }],
      [0.76, { hip:[0, 0.05, 0.93], pel:[0.82, 0.02, 0.05], back:[0.16, 0, -0.05], head:[0.35, 0, 0], fr:[0.11, 0.10, 0.46, -0.9, 0, 0, 0], fl:[-0.10, -0.62, 0.26, -1.15, 0, 0, 0], ...B([0.0, 0.42, -0.16]) }],
      [0.90, { hip:[0, 0.02, 0.92], pel:[1.18, 0.03, 0.03], back:[0.02, 0, 0], head:[0.62, 0, 0], fr:[0.13, -0.42, 0.62, -1.7, 0, 0, 0], fl:[-0.10, -0.80, 0.62, -1.9, 0, 0, 0], ...B([0.0, 0.44, 0.06]) }],
      [1.03, { hip:[0, 0, 0.66], pel:[1.50, 0.03, 0], back:[-0.06, 0, 0], head:[0.92, 0, 0], fr:[0.13, -0.76, 0.68, -2.1, 0, 0, 0], fl:[-0.12, -0.84, 0.76, -2.2, 0, 0, 0], ...B([0.0, 0.34, 0.27]) }],
      [1.16, { hip:[0, 0, 0.30], pel:[1.66, 0.02, 0], back:[-0.05, 0, 0], head:[1.02, 0, 0], fr:[0.15, -0.76, 0.56, -2.3, 0, 0, 0], fl:[-0.13, -0.78, 0.70, -2.3, 0, 0, 0], ...B([0.0, 0.17, 0.30], 1.02, 0.7) }],
      [1.28, { hip:[0, 0, 0.14], pel:[1.56, 0, 0], back:[-0.16, 0, 0], head:[0.98, 0, 0], fr:[0.16, -0.66, 0.52, -2.5, 0, 0, 0], fl:[-0.14, -0.58, 0.60, -2.6, 0, 0, 0], ...B([0.0, 0.12, 0.27], 0.98, 1) }],
      [1.52, { hip:[0, 0, 0.13], pel:[1.52, 0, 0], back:[-0.20, 0, 0.02], head:[0.90, 0, -0.1], fr:[0.18, -0.78, 0.20, -2.3, 0, 0, 0], fl:[-0.16, -0.74, 0.34, -2.4, 0, 0, 0], ...B([0.0, 0.12, 0.22], 0.92, 1) }],
      [1.80, { hip:[0, 0, 0.13], pel:[1.50, 0, 0], back:[-0.26, 0, 0.04], head:[0.62, 0.05, 0.1], fr:[0.20, -0.80, 0.11, -2.3, 0, 0, 0], fl:[-0.17, -0.80, 0.12, -2.3, 0, 0, 0], ...B([0.0, 0.14, 0.18], 0.86, 1) }],
      [2.30, { hip:[0, 0, 0.13], pel:[1.49, 0, 0], back:[-0.34, 0, 0.04], head:[0.34, 0.05, 0.25], fr:[0.20, -0.80, 0.11, -2.3, 0, 0, 0], fl:[-0.17, -0.80, 0.12, -2.3, 0, 0, 0], ...B([0.0, 0.16, 0.12], 0.80, 1) }],
    ]);
    q = poMix(q, poCurve(K, t), w, r3Smooth((t - 0.70)/0.08));
  }
  q = mvGround(i, q, look, r3Smooth((t - 1.10)/0.08)*0.9); return { q, ...root(t), ball:null, b2:t > 0.42 };
} };
/* the tackle, two men: who has the ball runs at 6 metres a second on the recorded run; the hit, the wrap and the fall are by hand. The tackler's right shoulder is held to the
   other's belt from the hit on, and his hands to the back of the other's thighs, whatever size the two of them are */
const MV_HIT = 0.72;
MOVE.tackle = { len:2.3, make(i, t, look, at = { x:60, y:35 }) {
  const sc = look.h/1.8, X = [[0, -4.35], [MV_HIT, -0.06], [MV_HIT + 0.10, 0.02], [2.3, 0.02]], root = u => ({ x:at.x + mvLine(X, u), y:at.y, yaw:0 }), h = MV_HIT;
  const P = [['L', 0.10, 0.21], ['R', 0.36, 0.47], ['L', 0.62, 0.78]].map(([s, a, b]) => { const r = root((a + b)/2); return { s, a, b, x:r.x + 0.15*sc, y:r.y + (s === 'R' ? 0.08 : -0.08)*sc, yaw:0 }; }), base = u => mvStride(mvPhase(P, u), 0.55);
  let q = mvHold(base(Math.min(t, h + 0.02)), 0); q = mvFeet(q, Math.min(t, h + 0.02), P, root, base, sc); const brace = r3Smooth((t - h + 0.22)/0.2); q[6] += 0.16*brace; q[9] += 0.18*brace; q[2] -= 0.03*brace;
  if (t > h) {
    const R = (o = {}) => ({ hr:{ c:[0.17 + (o.x || 0), 0.235, -0.31 + (o.z || 0)], e:[0.9, -0.9, -0.2], t:-0.2, b:0.4, f:0.35 } });
    const K = [[h, q], ...mvMade(q, [
      [h + 0.09, { hip:[0, 0.12, 0.90], pel:[0.02, 0, 0.05], back:[0.62, 0.05, -0.05], head:[0.62, 0, 0], fr:[0.12, 0.46, 0.34, -0.1, 0, 0, 0], fl:[-0.10, 0.02, 0.15, -0.55, 0, 0, 0], ...R(), hl:{ c:[-0.30, 0.42, -0.10], e:[-1, -0.6, 0], f:0.3 } }],
      [h + 0.22, { hip:[0, 0.00, 0.96], pel:[-0.28, 0.05, 0.12], back:[0.95, 0.05, -0.12], head:[0.62, 0, 0.1], fr:[0.13, 0.60, 0.48, 0.15, 0, 0, 0], fl:[-0.12, 0.24, 0.34, -0.45, 0, 0, 0], ...R(), hl:{ c:[-0.46, 0.38, 0.02], e:[-1, -0.6, 0.1], f:0.2 } }],
      [h + 0.40, { hip:[0.02, -0.28, 0.76], pel:[-0.80, 0.10, 0.18], back:[0.98, 0.04, -0.16], head:[0.24, 0, 0.12], fr:[0.16, 0.46, 0.74, 0.35, 0, 0.1, 0], fl:[-0.14, 0.34, 0.56, 0.0, 0, 0, 0], ...R(), hl:{ c:[-0.60, 0.16, 0.06], e:[-0.6, -1, 0.3], f:0.15 } }],
      [h + 0.56, { hip:[0.03, -0.52, 0.36], pel:[-1.22, 0.12, 0.20], back:[0.74, 0.02, -0.12], head:[-0.42, 0.05, 0.12], fr:[0.20, 0.24, 0.72, 0.55, 0, 0.15, 0], fl:[-0.16, 0.18, 0.55, 0.35, 0, 0, 0], ...R(), hl:{ c:[-0.62, -0.06, -0.10], e:[-0.4, -1, 0.3], f:0.1 } }],
      [h + 0.66, { hip:[0.03, -0.60, 0.14], pel:[-1.44, 0.10, 0.20], back:[0.42, 0, -0.08], head:[-0.86, 0.08, 0.12], fr:[0.22, 0.18, 0.58, 0.60, 0, 0.2, 0], fl:[-0.18, 0.18, 0.40, 0.55, 0, 0, 0], ...R(), hl:{ c:[-0.60, -0.02, -0.22], e:[-0.4, -1, 0.3], f:0.1 } }],
      [h + 0.82, { hip:[0.03, -0.63, 0.12], pel:[-1.50, 0.08, 0.20], back:[0.20, 0, -0.05], head:[-1.18, 0.10, 0.14], fr:[0.25, 0.10, 0.34, 0.45, 0, 0.3, 0], fl:[-0.20, 0.20, 0.20, 0.8, 0, 0, 0], ...R(), hl:{ c:[-0.48, 0.10, -0.24], e:[-0.7, -1, 0.2], f:0.25 } }],
      [h + 1.10, { hip:[0.04, -0.64, 0.12], pel:[-1.50, 0.07, 0.20], back:[0.24, 0, -0.05], head:[-0.98, 0.12, 0.16], fr:[0.27, 0.02, 0.10, 0.05, 0, 0.35, 0], fl:[-0.22, 0.22, 0.10, 1.0, 0, 0, 0], ...R(), hl:{ c:[-0.44, 0.10, -0.32], e:[-0.8, -1, 0.1], f:0.35 } }],
      [h + 1.58, { hip:[0.04, -0.64, 0.12], pel:[-1.50, 0.07, 0.20], back:[0.26, 0, -0.05], head:[-0.94, 0.10, 0.26], fr:[0.27, 0.02, 0.10, 0.05, 0, 0.35, 0], fl:[-0.22, 0.22, 0.10, 1.0, 0, 0, 0], ...R(), hl:{ c:[-0.42, 0.11, -0.34], e:[-0.8, -1, 0.1], f:0.35 } }],
    ])]; q = poCurve(K, t);
  }
  q = mvGround(i, q, look, r3Smooth((t - h - 0.60)/0.08)); return { q, ...root(t), ball:MV_TUCKED };
},
other(i, t, look, man) {                                     // man(t): the carrier at a time, as PROOF.new gives him
  const h = MV_HIT, sc = look.h/1.8, build = `${artBuild(look.b)}.${look.g ? 'f' : 'm'}`, yaw = Math.PI - 0.10, c = Math.cos(yaw), s = Math.sin(yaw);
  const belt = m => r3Point(m.model, ppAdd(m.s.at.pelvis, ppApply(m.s.R.pelvis, [0.02, 0.150, 0.10]))), back = (m, x) => { const out = r3Smooth((t - h - 0.42)/0.22); return r3Point(m.model, ppAdd(m.s.at.pelvis, ppApply(m.s.R.pelvis, [x*(1 + 2.0*out), -0.165 + 0.12*out, -0.10]))); };   // round him, then out from under him as he lands
  const free = { hr:{ c:[0.36, 0.40, -0.16], e:[0.8, -0.6, -0.6], f:0.15, t:0.2 }, hl:{ c:[-0.36, 0.40, -0.16], e:[-0.8, -0.6, -0.6], f:0.15, t:0.2 } }, z = mvStride(0, 0.1);
  const K = mvMade(z, [
    [h - 0.34, { hip:[0, 0, 0.86], pel:[0.40, 0, 0], back:[0.22, 0, 0], head:[0.10, 0, 0], ...free }],
    [h - 0.14, { hip:[0, 0, 0.74], pel:[0.72, 0, 0.05], back:[0.24, 0, 0], head:[0.20, 0, 0], fr:[0.17, 0.26, 0.10, -0.05, 0, 0.1, 0], fl:[-0.16, -0.42, 0.18, -0.75, 0, 0.1, 0], ...free }],
    [h, { hip:[0, 0, 0.70], pel:[0.90, -0.05, 0.08], back:[0.22, 0, 0], head:[0.45, -0.2, 0.15], fr:[0.17, 0.16, 0.09, -0.10, 0, 0.1, 0], fl:[-0.16, -0.58, 0.22, -0.90, 0, 0.1, 0] }],
    [h + 0.16, { hip:[0, 0, 0.78], pel:[0.86, -0.05, 0.08], back:[0.14, 0, 0], head:[0.55, -0.25, 0.2], fr:[0.17, -0.34, 0.20, -0.85, 0, 0.1, 0], fl:[-0.16, 0.16, 0.18, -0.10, 0, 0.1, 0] }],
    [h + 0.32, { hip:[0, 0, 0.74], pel:[1.04, -0.04, 0.05], back:[0.10, 0, 0], head:[0.75, -0.25, 0.3], fr:[0.16, -0.62, 0.18, -1.0, 0, 0.1, 0], fl:[-0.16, -0.40, 0.12, -0.70, 0, 0.1, 0] }],
    [h + 0.50, { hip:[0, 0, 0.52], pel:[1.26, -0.02, 0], back:[0.10, 0, 0], head:[1.0, -0.2, 0.4], fr:[0.16, -0.76, 0.20, -1.35, 0, 0.1, 0], fl:[-0.16, -0.70, 0.14, -1.20, 0, 0.1, 0] }],
    [h + 0.66, { hip:[0, 0, 0.30], pel:[1.36, 0, 0], back:[0.08, 0, 0], head:[1.15, -0.1, 0.5], fr:[0.17, -0.80, 0.24, -1.9, 0, 0.1, 0], fl:[-0.17, -0.78, 0.13, -1.7, 0, 0.1, 0] }],
    [h + 0.90, { hip:[0, 0, 0.20], pel:[1.38, 0, 0], back:[0.06, 0, 0], head:[1.2, 0, 0.55], fr:[0.18, -0.82, 0.12, -2.1, 0, 0.1, 0], fl:[-0.18, -0.80, 0.12, -2.1, 0, 0.1, 0] }],
    [h + 1.58, { hip:[0, 0, 0.19], pel:[1.37, 0, 0], back:[0.0, 0, 0], head:[1.0, 0, 0.55], fr:[0.20, -0.82, 0.12, -2.1, 0, 0.1, 0], fl:[-0.18, -0.80, 0.12, -2.1, 0, 0.1, 0] }],
  ]);
  // where he must be for his shoulder to be on the belt
  const place = (q, m) => { const v = ppSolve(q, build), a = ppAdd(v.at.armR, ppApply(v.R.spine3, [0.02, 0.05, 0.06])), b = belt(m), lift = clamp(b[1]/sc - a[2], -0.25, 0.25); return { lift, x:b[0] - sc*(c*a[1] - s*a[0]), y:b[2] - sc*(s*a[1] + c*a[0]) }; };
  const hit = place(poCurve(K, h), man(h)), run = [[0, 2.55], [h - 0.34, 1.42], [h - 0.12, 0.46], [h, 0]], P = [['R', 0.04, 0.18], ['L', 0.30, 0.44], ['R', 0.56, h + 0.04]].map(([o, a, b]) => { const d = mvLine(run, (a + b)/2), k = o === 'R' ? 0.13 : -0.13; return { s:o, a, b, x:hit.x - c*d + (c*0.22 - s*k)*sc, y:hit.y - s*d + (s*0.22 + c*k)*sc, yaw }; });
  const root = u => { const d = mvLine(run, u); return { x:hit.x - c*d, y:hit.y - s*d, yaw }; }, base = u => { const w = r3Smooth((u - (h - 0.50))/0.30), r = mvStride(mvPhase(P, u), 0.1), q = poCurve(K, u), o = poMix(r, q, w); if (u < h - 0.16) for (let k = 12; k < 26; k++) o[k] = r[k]; else { const g = r3Smooth((u - h + 0.16)/0.1); for (let k = 12; k < 26; k++) o[k] = r[k] + (q[k] - r[k])*g; } return o; };
  let q = base(t), at;
  if (t < h) { q = mvFeet(q, t, P, root, base, sc); at = root(t); } else { q = poCurve(K, t); const p = place(q, man(t)); at = { x:p.x, y:p.y, yaw }; q[2] += p.lift; const w = r3Smooth((t - h)/0.20); if (w < 1) {                                   // his feet go on from where they were, in the world, not in his new place
    const T = h - 0.001, r = root(T), f = mvFeet(base(T), T, P, root, base, sc), cr = Math.cos(r.yaw), sr = Math.sin(r.yaw);
    for (const k of [12, 19]) { const wx = r.x + sc*(cr*f[k+1] - sr*f[k]) - at.x, wy = r.y + sc*(sr*f[k+1] + cr*f[k]) - at.y, was = [(-s*wx + c*wy)/sc, (c*wx + s*wy)/sc, f[k+2], ...f.slice(k + 3, k + 7)]; for (let j = 0; j < 7; j++) q[k+j] = was[j] + (q[k+j] - was[j])*w; } } }
  const grip = r3Smooth((t - h + 0.08)/0.14);                 // the arms go round and lock
  if (grip > 0) { const m = man(t), down = r3Smooth((t - h - 0.42)/0.22); for (const [k, x] of [[26, -0.075], [39, 0.085]]) { const b = back(m, x), dx = (b[0] - at.x)/sc, dy = (b[2] - at.y)/sc; q[k+3] = grip; q[k+4] = -s*dx + c*dy; q[k+5] = c*dx + s*dy; q[k+6] = Math.max(0.05 + 0.06*down, b[1]/sc); q[k+12] = 0.15 + 0.55*grip; const o = k === 26 ? 1 : -1; for (const [j, v] of [[7, o], [8, 0.1 - 1.0*down], [9, -0.35], [10, 1.2], [11, 0.75]]) q[k+j] = q[k+j]*(1 - grip) + v*grip; } q[52] = 0.2*grip; q[53] = 0.2*grip; }
  q = mvGround(i, q, look, 0); return { q, ...at };
} };
/* standing: his weight on one leg, breathing. By hand */
MOVE.stand = { len:3, make(i, t, look, at = { x:60, y:35 }, ball = false) {
  const J = PP.data.H.builds[`${artBuild(look.b)}.${look.g ? 'f' : 'm'}`].joints, b = Math.sin(t*1.9), s = Math.sin(t*0.95), z = J.pelvis[0][2] - 0.030;
  let q = poMake({ hip:[0.030 + 0.006*s, 0, z], pel:[0.02, -0.035, 0.04], back:[0.03 + 0.012*b, 0.05, -0.05], head:[0.03, 0.01, 0.06*s], fr:[0.125, 0.0, J.footR[0][2], 0, -0.16, 0.05, 0], fl:[-0.165, 0.07, J.footL[0][2], 0, 0.28, 0.08, 0],
    hr:{ c:[0.265, 0.045 + 0.004*b, -0.600], e:[0.45, -1, 0.0], f:0.42, t:0.45 }, hl:{ c:[-0.275, 0.035, -0.605], e:[-0.45, -1, 0.0], f:0.42, t:0.45 }, shrug:[-0.05 + 0.02*b, -0.05 + 0.02*b] });
  if (ball) q = poMix(q, poMake({ hr:MV_TUCK }, q), 1, 0); q = mvGround(i, q, look, 1, 0.004); return { q, ...at, yaw:at.yaw || 0, ball:MV_TUCKED };
} };

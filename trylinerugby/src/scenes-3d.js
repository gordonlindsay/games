/* ---------- the close-ups in 3D (24 Dec 2026) ----------
   The owner asked for the 3D drawing to be used for cut scenes through the match: the tackle, making space, and the ball won on the ground.
   The four duels (Tackle, Get Past, Key Pass, Block) are drawn here with the 3D replay's men, ground and lights
   (src/replay-3d-men.js, src/replay-3d.js), and a ruck that is stolen shows the man who stole it.
   Drawing only. Where everyone is comes from duelPose, the 2D close-up's own rule, so what is seen is what the engine decided; the ring and the
   open lane are the same shapes (duelCues), laid on the 3D grass. Until the press is judged the lens is the 2D one, so the ring is the size and in the place it
   always was; after it the camera goes round to the hit. No random number is read: what makes one tackle unlike the next is where the two men
   were (s3Seed), how the press was judged, and the side stepped.
   The steal at a ruck is not a contest and takes no input: the engine has already turned the ball over. The world holds for it in real time, as for the
   Big Hit's hit-stop, with no step of the match taken. Not in Kids or Minis, whose rucks stay as they were.
   Without WebGL 2, on a slow phone, in Train Skills: the 2D close-up, and no ruck shown. SCENE3D.on = false is the game before this file. */
const SCENE3D = { on:true, ruck:true, gap:45, kept:1, steal:1.95, clear:1.75 };   // gap: match seconds between two rucks shown. kept: how many held rucks a half are shown (every steal is, the gap allowing). steal, clear: seconds each is on the screen
// SCENE3D_TUNE
const S3 = { ruck:null, last:-1e9, half:0, kept:0, match:null, warm:null, steps:null, from:0, gl:null, at:0, cut:null };
const s3Can = () => SCENE3D.on && REPLAY3D.on && !R3.off && !!M && !!dayCurrent() && M.players.length <= 16;
const s3Keeps = () => SCENE3D.on && (!!dayCurrent() || !!practice);         // a match being played keeps the 3D ground in memory between its close-ups
const s3Busy = () => !!S3.ruck || !!M?.cut?.duel;

/* ---------- the poses the replay has no need of ---------- */
const s3ClipCache = new Map();
function s3Clips(B) {
  let c = s3ClipCache.get(B.key);
  if (c) return c;
  const { hx, sx } = B, hz = B.pivot, A = R3_ANKLE, z0 = R3_SHOULDER - 1.18, hug = r3HugOf(B);
  const both = (f, l = f) => [f, [-l[0], ...l.slice(1)]], loose = { hand:both([sx + 0.22, 0.10, z0 - 0.12]), elbow:both([0.8, -0.6, -0.2]) };
  // knocked back: off his heels, sitting into it, down on his back with his knees bent
  const back = arms => [
    { hip:[0, -0.12, hz - 0.12], lean:-0.32, bend:0.30, head:[0.02, 0, 0], foot:[[hx*1.2, 0.34, A + 0.05, 0.35], [-hx*1.3, 0.12, A, 0.1]], ...arms },
    { hip:[0, -0.26, 0.48], lean:-0.88, bend:0.36, head:[0.34, 0, 0], foot:[[hx*1.4, 0.44, A + 0.26, 0.7], [-hx*1.5, 0.36, A + 0.08, 0.5]], ...arms },
    { hip:[0, -0.30, 0.17], lean:-1.46, bend:0.20, head:[1.02, 0, 0.12], foot:[[hx*1.5, 0.42, A, 0.05], [-hx*1.9, 0.52, A + 0.02, 0.2]], ...arms },
  ];
  const poses = {
    guard:[{ hip:[0, -0.03, hz - 0.17], lean:0.46, bend:0.14, head:[-0.16, 0, 0], foot:[[hx*2.1, 0.10, A, 0], [-hx*2.1, -0.10, A, -0.1]], hand:both([0.40, 0.34, z0 - 0.30]), elbow:both([0.9, -0.6, -0.4]) }],
    back:back(hug), sprawl:back(loose),
    // the wrap: his shoulder in the ribs, both arms round, driving through
    wrap:[
      { hip:[0, -0.10, hz - 0.22], lean:0.62, bend:0.18, head:[-0.24, 0.10, 0.25], foot:[[hx*1.2, 0.26, A, 0], [-hx*1.2, -0.50, A + 0.04, -0.7]], hand:both([0.27, 0.46, z0 - 0.06]), elbow:both([1, 0, -0.5]) },
      { hip:[0, -0.06, hz - 0.30], lean:0.80, bend:0.16, head:[-0.30, 0.14, 0.35], foot:[[hx*1.2, -0.34, A + 0.02, -0.7], [-hx*1.2, 0.22, A, 0]], hand:both([0.15, 0.52, z0 - 0.02]), elbow:both([1, 0, -0.5]) },
    ],
    // the hand-off: the ball in the left arm, the right one straight into the tackler
    fend:[{ hip:[0, 0.02, hz - 0.08], lean:0.20, roll:-0.05, twist:0.36, head:[-0.10, 0, -0.10], foot:[[hx*1.2, 0.20, A, 0], [-hx*1.2, -0.30, A + 0.05, -0.5]], hand:[[0.16, 0.60, z0 - 0.10], [-0.10, 0.24, z0 - 0.30]], elbow:[[0.7, -0.2, -0.7], [-0.9, -0.5, -0.3]] }],
    // the block: up on his toes, both hands in the lane
    reach:[{ hip:[0, 0.02, hz - 0.03], lean:0.10, bend:-0.04, head:[0.10, 0, 0], foot:[[hx*1.3, 0.18, A + 0.03, -0.3], [-hx*1.3, -0.24, A + 0.05, -0.5]], hand:both([0.15, 0.40, z0 + 0.30]), elbow:both([0.8, -0.1, -0.7]) }],
    // over the ball: feet wide and past it, hips high, back flat, hands on it; then he rips it up into his chest
    over:[
      { hip:[0, -0.30, hz - 0.18], lean:1.12, bend:0.24, head:[-0.52, 0, 0], foot:[[hx*2.5, 0.12, A, 0], [-hx*2.5, -0.16, A, -0.1]], hand:[[0.13, 0.40, 0.17, 'w'], [-0.10, 0.43, 0.15, 'w']], elbow:both([0.9, -0.3, 0.1]) },
      { hip:[0, -0.38, hz - 0.24], lean:1.02, bend:0.20, head:[-0.42, 0, 0.15], foot:[[hx*2.6, 0.14, A, 0], [-hx*2.6, -0.12, A, 0]], hand:[[0.13, 0.32, 0.30, 'w'], [-0.10, 0.35, 0.28, 'w']], elbow:both([0.9, -0.4, 0.1]) },
      { hip:[0, -0.12, hz - 0.12], lean:0.34, bend:0.10, head:[-0.10, 0, 0.2], foot:[[hx*2.2, 0.16, A, 0], [-hx*2.2, -0.20, A, -0.1]], ...hug },
    ],
  };
  if (B.pp) p3Scenes(B, poses, both, poses.back);
  c = {};
  for (const k in poses) c[k] = poses[k].map(r3Pose);
  for (const k of ['back', 'sprawl']) for (const q of c[k]) r3Settle(q, B);
  c.fendFlip = c.fend.map(r3Mirror);
  s3ClipCache.set(B.key, c);
  return c;
}

/* ---------- a man ----------
   o: x, y, yaw, dist (metres run since the scene began), v (the gait), carry (0 to 1), bank, down, lift, look ([x, y] for his eyes), and
   acts: [keys, u, w, legs] each laid over the last, u running along the keys (null is the stride again), w its weight, legs how much its legs count */
function s3Man(p, o) {
  const look = lookOf(p), sc = look.h/1.8, B = r3Body(artBuild(look.b), look.g), C = r3Clips(B), g = r3Gait(o.v ?? 5.4), carry = o.carry || 0;
  const phase = artStrideStart(p) + (o.dist || 0)/(sc*g.length); let q = r3Stride(new Float32Array(R3_POSE), B, phase, g, carry, 0);
  const still = 1 - r3Smooth(((o.v ?? 5.4) - 0.25)/0.7);
  if (still > 0) q = r3Mix(new Float32Array(R3_POSE), q, C.idle[0], still);
  for (const [keys, u, w = 1, legs = w] of o.acts || []) if (w > 0) q = r3Mix(new Float32Array(R3_POSE), q, r3Keys(new Float32Array(R3_POSE), q, keys, clamp(u, 0, keys.length - 1.001)), w, legs);
  if (o.look && !(o.down > 0.4)) { const a = r3Wrap(Math.atan2(o.look[1] - o.y, o.look[0] - o.x) - o.yaw); q[11] += (-clamp(a, -1.1, 1.1)*0.7 - q[11])*(1 - carry)*r3Smooth((2.7 - Math.abs(a))/0.5); }
  if (o.grip) p3Grip(q, B, sc, o, o.grip.man, o.grip.w);
  return r3Stand({ x:o.x, y:o.y, yaw:o.yaw, bank:(o.bank || 0)*(1 - (o.down || 0)), speed:o.v ?? 5.4, carry, down:o.down || 0, lift:o.lift || 0, solid:!!o.solid, step:{ phase, a:g.a, f:g.f, length:g.length, back:g.back || 0 }, q, body:B, sc, wide:look.b/B.b, track:{ i:M.players.indexOf(p), p, look, sc } });
}
const s3Seed = (x, y, k) => r3Hash(Math.round(x*37) + k*101, Math.round(y*41) + k*17);   // from where the moment happened: the same moment is the same picture
const s3Way = c => (c.kind === 'past' && c.act) || (c.s3.v[1] < 0.5 ? -1 : 1);   // the side a runner goes to get by
const s3Mix = (a, b, u) => a.map((v, i) => v + (b[i] - v)*u);

/* ---------- who does what in a duel ----------
   In the owner's frame, where he runs up +x. A is his way at the other man. Each entry of the scene is a man and his o above */
const s3Fall = (h, s) => clamp(h/s, 0, 1);
function s3Cast(c, t, P) {
  const A = Math.atan2(c.D.y, c.D.x), hit = t - c.tk, after = c.judged != null && t >= c.judged ? t - c.judged : -1, from = c.s3.start, mild = matchMild();
  const run = (a, b) => hyp(a.x - b.x, (a.y - b.y)*0.6), v = c.s3.v, U = { x:P.u.x, y:P.u.y, yaw:A, acts:[], solid:true }, O = { x:P.o.x, y:P.o.y + (P.o.shift || 0)*0.76, yaw:A + Math.PI, acts:[], solid:true };
  U.dist = run(P.u, from.u); O.dist = run(P.o, from.o); O.bank = -(P.o.shift || 0)*0.34;
  const B = p => { const l = lookOf(p); return r3Body(artBuild(l.b), l.g); }, cu = r3Clips(B(c.U)), co = r3Clips(B(c.O)), su = s3Clips(B(c.U)), so = s3Clips(B(c.O)), out = c.out;
  const step = (m, C, at, right) => { if (at >= 0 && at < 0.42) m.acts.push([right ? C.sidestep : C.sidestepFlip, at/0.36*5, r3Smooth(at/0.05)*r3Smooth((0.42 - at)/0.08)]); };
  const guard = (m, S, w) => m.acts.push([[S.guard[0], S.guard[0]], 0, w, w*0.45]);
  /* the two men of a made tackle. T goes in, K has the ball. how: 'drive' knocks him on to his back, 'wrap' takes him down on the spot, 'low' takes his legs */
  const made = (T, K, CT, ST, CK, SK, how, turn) => {
    T.y += (K.y - T.y)*0.92*r3Smooth((t - Math.max(c.judged, c.tk - 0.20))/0.22);   // K has stepped, and the tackle was made all the same: T goes with him
    const into = r3Smooth((t - Math.max(c.judged, c.tk - 0.16))/0.14), f = s3Fall(hit, how === 'drive' ? 0.36 : 0.40);
    if (how === 'low') T.acts.push([[null, CT.tackle[0], CT.tackle[2], CT.fall[2], CT.lying[0]], hit < 0 ? into*1.6 : 1.6 + f*2.4]);
    else T.acts.push([[null, ST.wrap[0], ST.wrap[1], CT.tackle[1], CT.fall[2], CT.lying[0]], hit < 0 ? into : 1 + r3Smooth(f)*4]);
    if (how !== 'low') T.hug = { on:K, w:into };             // the new people's arms go round him, and stay round
    if (hit > 0) {
      if (how === 'low') { K.acts.push([[null, CK.ball.fall[0], CK.ball.fall[1], CK.ball.fall[2], CK.hold[0]], f*4]); K.yaw += turn*0.95*r3Smooth(f); }
      else { K.acts.push([[null, SK.back[0], SK.back[1], SK.back[2]], f*3]); K.yaw += turn*(how === 'drive' ? 0.18 : 0.62)*r3Smooth(f); }
      const way = Math.cos(K.yaw - A) > 0 ? 1 : -1;          // apart by what two men on the ground need: K's legs under T's chest, not K's chest in T's
      const more = (how === 'low' ? -0.05 : how === 'drive' ? 0.10 : 0.35)*r3Smooth(f);
      K.x -= Math.cos(A)*way*more; K.y -= Math.sin(A)*way*more; T.lift = (how === 'low' ? 0 : 0.07)*r3Smooth((f - 0.35)/0.6);
      if (how !== 'low') { const on = how === 'drive' ? 0.46*r3Smooth(hit/0.09) : 0.42*r3Smooth((f - 0.2)/0.8); T.x += Math.cos(A)*way*-on; T.y += Math.sin(A)*way*-on; }   // he lands across his legs
      K.lift = how === 'low' ? 0.12*r3Smooth(f) : 0;
      K.down = r3Smooth(f); T.down = r3Smooth((f - 0.2)/0.8); T.dist = T.held; K.dist = K.held;
    }
  };
  const go = (m, a, b) => { m.held = run(b, a); };           // where a stride stopped, so the feet of a man on the ground do not run on
  const K0 = duelPose({ ...c, out:null, judged:null, act:null }, c.tk); go(U, from.u, K0.u); go(O, from.o, K0.o);
  // a man who misses: he dives at where the runner was, or is left sitting by the step
  const miss = (T, CT, ST, side, dive) => {
    const f = s3Fall(hit + 0.10, 0.44);
    if (f <= 0) return;
    if (dive) { T.acts.push([[null, CT.tackle[0], CT.tackle[1], CT.tackle[2], CT.fall[2], CT.lying[0]], f*5]); T.yaw += side*0.55*r3Smooth(f); }
    else { T.acts.push([[null, ST.sprawl[0], ST.sprawl[1], ST.sprawl[2]], f*3]); T.yaw -= side*0.5*r3Smooth(f); }
    T.down = r3Smooth((f - 0.2)/0.8); T.dist = Math.min(T.dist, T.held + 0.3);
  };
  const told = Math.max(-0.16, (c.judged ?? c.tk) - c.tk), quick = v => 5.4 + (v - 5.4)*r3Smooth((hit - told)/0.25);   // what a scene shows once it is judged begins there, from nothing
  const fend = (K, SK, side) => { if (runNoHand()) return; const w = r3Smooth((hit - told)/0.12)*r3Smooth((0.44 - hit)/0.14); K.acts.push([[(side > 0 ? SK.fend : SK.fendFlip)[0], (side > 0 ? SK.fend : SK.fendFlip)[0]], 0, w, w*0.25]); if (hit > told && hit < 0.48) K.tuck = [side > 0 ? 'L' : 'R', r3Smooth((hit - told)/0.16)*r3Smooth((0.48 - hit)/0.18)]; };
  const men = [[c.U, U], [c.O, O]], ball = { by:c.kind === 'tackle' || c.kind === 'block' ? 1 : 0 };
  let R = null;
  if (P.r) { R = { x:P.r.x, y:P.r.y, yaw:c.kind === 'block' ? A + Math.PI : A, acts:[], dist:run(P.r, from.r), solid:true }; if (c.kind === 'block') R.yaw = Math.PI; men.push([c.R, R]); }
  if (c.kind === 'past' || c.kind === 'pass') {
    U.carry = 1; O.look = [U.x, U.y];
    guard(O, so, 0.35 + 0.65*Math.max(P.o.commit || 0, r3Smooth((t - 0.45)/0.25)));
    if (c.kind === 'past' && c.act && after >= 0) { step(U, cu, after, c.act > 0); U.bank = 0.16*c.act*Math.sin(Math.PI*clamp(after/0.4, 0, 1)); }
    const side = s3Way(c);
    if (out === 'break') { miss(O, co, so, side, c.res !== 'perfect'); U.v = 5.4 + 2.4*r3Smooth(hit/0.25); }   // a perfect step sits him down; a good one leaves him diving at air
    else if (out === 'tackled') {
      const how = mild ? 'wrap' : c.res === 'late' ? 'low' : c.res === 'early' ? 'wrap' : 'drive';   // held on too long: his legs go. Too soon: wrapped up. The wrong way: straight into the shoulder
      made(O, U, co, so, cu, su, how, -side);
    } else if (out === 'broken') {
      const pass = r3Smooth((hit + 0.18)/0.24)*(c.kind === 'past' && c.act && c.res === 'early' ? 0 : 0.62);
      U.y += side*pass; O.y -= side*0.25*r3Smooth(hit/0.2);
      fend(U, su, -side); miss(O, co, so, side, false); U.v = quick(6.6);
    }
    if (c.kind === 'pass') {
      const keys = c.side > 0 ? cu.passFlip : cu.pass;
      if (P.u.fake) U.acts.push([[null, keys[0], keys[1], keys[0], null], after/0.2*4, 1, 0.2]);
      else if (P.ball) {
        const fl = clamp(after/0.35, 0, 1);
        U.acts.push([[keys[0], keys[1], keys[2]], after/0.12*2, r3Smooth((after + 0.02)/0.04)*r3Smooth((0.42 - after)/0.16), 0.2]); U.carry = 1 - r3Smooth(after/0.05);
        R.acts.push([[r3Clips(B(c.R)).catch[0], r3Clips(B(c.R)).catch[0]], 0, r3Smooth(after/0.12)*(1 - r3Smooth((after - 0.35)/0.12)), 0.15]); R.carry = r3Smooth((after - 0.35)/0.10); R.look = [U.x, U.y];
        ball.fly = [P.ball.x, P.ball.h, P.ball.y]; ball.out = r3Smooth(after/0.09); ball.in = r3Smooth((fl - 0.72)/0.28); ball.to = 2; ball.free = 1 - clamp(fl*fl*fl, 0, 1);
        if (out === 'drawn') { const f = s3Fall(hit + 0.04, 0.42); O.acts.push([[null, so.wrap[0], co.tackle[1], co.fall[2], co.lying[0]], f*4]); O.down = r3Smooth(f); O.y += -c.side*0.45*r3Smooth(f); U.y += c.side*0.35*r3Smooth(f); }   // he has hit a man without the ball, and slides off him
        else O.yaw += r3Wrap(Math.atan2(R.y - O.y, R.x - O.x) - O.yaw)*r3Smooth(after/0.3);   // early or covered: he is on to the runner
      }
      if (out === 'sold') { const f = r3Smooth(hit/0.3); O.yaw += r3Wrap(c.side*Math.PI/2 - O.yaw)*0.7*r3Smooth((after)/0.25); O.acts.push([[null, so.sprawl[0]], Math.min(0.9, f)]); U.v = 7.4; }
    }
  } else if (c.kind === 'tackle') {
    O.carry = 1; ball.by = 1; U.look = [O.x, O.y];
    guard(U, su, 0.3 + 0.7*r3Smooth((t - 0.40)/0.25));
    if (c.stepAt != null) step(O, co, t - c.stepAt, !(c.stepDir > 0));
    if (c.lean) O.bank = -(c.lean)*0.2;
    const side = c.stepDir || (v[1] < 0.5 ? -1 : 1);
    if (out === 'bighit') made(U, O, cu, su, co, so, mild ? 'wrap' : 'drive', side);
    else if (out === 'tackled') made(U, O, cu, su, co, so, c.res === 'early' && !mild ? 'low' : 'wrap', side);
    else if (out === 'missed') {
      const w = r3Smooth((hit + 0.20)/0.24);
      if (!c.stepDir) O.y += side*0.72*w; else O.y += side*0.15*w;
      U.y -= side*0.12*w; miss(U, cu, su, side, c.res === 'early' || v[2] < 0.5); U.yaw += side*0.25*w; O.v = quick(6.8);
      if (c.res !== 'early') fend(O, so, side);
      else O.lift = 0.10*Math.sin(Math.PI*clamp((hit + 0.05)/0.3, 0, 1));   // over the top of a dive that went in too soon
    }
    if (hit > -0.02 && U.acts.length > 1 && P.u.dive) U.dist = Math.min(U.dist, U.held + 0.4);
  } else {                                                  // Block: he goes for the lane; the passer throws across it, facing him
    const side = Math.sign(c.r0.y - c.o0.y) || 1, s = t - c.rel, keys = side > 0 ? co.pass : co.passFlip, got = out === 'intercept' && after >= 0, lane = Math.atan2(c.L.y - from.u.y, c.L.x - from.u.x);
    U.yaw = lane*0.6*(1 - r3Smooth((t - c.rel)/0.2)); O.yaw = Math.PI; O.v = 3.4; R.v = 3.8; U.look = [O.x, O.y];
    const up = r3Smooth((t - c.rel + 0.22)/0.2)*(got ? 1 - r3Smooth(after/0.12) : 1 - r3Smooth((t - c.tk - 0.25)/0.2));
    U.acts.push([[su.reach[0], su.reach[0]], 0, up, up*0.3]); U.carry = got ? r3Smooth(after/0.10) : 0; if (got) U.v = 7.2;
    const wind = P.o.wind || 0, pump = P.o.pump || 0;
    O.carry = s < 0 ? 1 - wind : 0;
    O.acts.push([keys, s < 0 ? (pump ? 1.1*Math.sin(Math.PI*clamp((t - 0.75)/0.3, 0, 1)) : r3Smooth((s + 0.1)/0.1)) : 1 + clamp(s/0.10, 0, 0.99), wind*r3Smooth((0.45 - s)/0.2), 0.3]);
    const len = hyp(c.P1.x - c.P0.x, c.P1.y - c.P0.y), lane0 = hyp(c.L.x - c.P0.x, c.L.y - c.P0.y) || 1, arrive = c.rel + 0.30*len/lane0, blocked = out === 'intercept' || out === 'knock', catchW = r3Smooth(s/0.12)*(blocked ? 1 - r3Smooth((after - 0.1)/0.2) : 1);
    R.acts.push([[r3Clips(B(c.R)).catch[0], r3Clips(B(c.R)).catch[0]], 0, catchW*(1 - r3Smooth((t - arrive)/0.12)*(blocked ? 0 : 1)), 0.2]); R.look = [O.x, O.y];
    if (P.ball) {
      ball.fly = [P.ball.x, P.ball.h, P.ball.y]; ball.out = r3Smooth(s/0.07); ball.to = got ? 0 : 2; ball.free = 1;
      ball.in = got ? r3Smooth(after/0.08) : blocked ? 0 : r3Smooth((t - arrive + 0.09)/0.09);
      if (!got && !blocked) R.carry = r3Smooth((t - arrive)/0.1);
    }
  }
  return { men, ball };
}

/* ---------- the lens ----------
   s3Aim is the 2D close-up's own projection as a real camera: from the same place, level, with the picture slid over the lens (shift) as the 2D one
   slides its horizon, so every place on the pitch falls on the same pixel. */
function s3Aim(c, cam, P, Pl) {
  const { camX, camY } = camAt(c, cam, P, Pl), z = Math.max(3, c.K.x - camX);
  return { eye:[camX, cam.h, camY], at:[camX + z, cam.h, camY], fov:2*Math.atan(V.H/2/cam.F), shift:[cam.cx/(V.W/2) - 1, 1 - cam.hz/(V.H/2)] };
}
const s3Orbit = (on, turn, back, high) => [on[0] - Math.cos(turn)*back, high, on[2] + Math.sin(turn)*back];   // turn 0 is behind the owner, a quarter turn is out to his right
const S3_END = {                                            // where the camera goes once it is judged: how far round, how near, how high, and what it watches: the owner, the ball, where they met, m, the owner and the man he has left, or p, the ball and the owner it has gone past
  'past:break':[1.25, 6.0, 1.15, 'm'], 'past:tackled':[1.28, 4.3, 0.95, 'k'], 'past:broken':[1.30, 4.7, 1.05, 'm'],
  'pass:drawn':[0.42, 7.4, 1.7, 'b'], 'pass:sold':[0.70, 5.4, 1.1, 'u'], 'pass:covered':[0.36, 7.8, 1.9, 'b'], 'pass:early':[0.36, 7.8, 1.9, 'b'], 'pass:tackled':[1.20, 4.8, 1.0, 'k'], 'pass:broken':[1.30, 5.0, 1.1, 'm'],
  'tackle:bighit':[1.36, 4.2, 0.80, 'k'], 'tackle:tackled':[1.16, 4.4, 0.95, 'k'], 'tackle:missed':[0.95, 4.9, 1.15, 'k'],
  'block:intercept':[1.95, 4.4, 1.15, 'u'], 'block:knock':[0.80, 4.8, 1.1, 'b'], 'block:pass':[0.50, 6.4, 1.4, 'p'],
};
function s3Lens(c, t, P, Pl, cam, ball) {
  const L = s3Aim(c, cam, P, Pl), v = c.s3.v;
  if (RM) return L;                                         // Reduced Motion: the one steady view
  const to = (E, w) => { L.eye = s3Mix(L.eye, E.eye, w); L.at = s3Mix(L.at, E.at, w); };
  // in: from lower, higher or wider, and still well before any tell. The end of it is the window's, which the 2D run-in shows as well: nothing here hints at a feint or a drift
  const settle = c.win[0] - 0.40, open = 1 - r3Ease((t - CUT_IN*0.5)/Math.max(0.1, settle - CUT_IN*0.5));
  if (open > 0 && c.judged == null) {
    const n = Math.floor(v[0]*4), d = [[0.2, -1.1, 0.5], [-1.4, 1.5, 0], [-0.6, 0.1, 2.0], [-0.6, 0.1, -2.0]][n];
    to({ eye:[L.eye[0] + d[0], L.eye[1] + d[1], L.eye[2] + d[2]], at:L.at }, open);
  }
  const E = c.out && S3_END[c.kind + ':' + c.out];
  if (E) {
    const soon = c.kind === 'block' || c.out === 'broken', start = soon ? c.judged : Math.max(c.judged, c.tk - 0.12), w = r3Ease((t - start)/(soon ? 0.36 : 0.46));
    if (w > 0) {
      const on = E[3] === 'u' ? [P.u.x, 0.9, P.u.y] : E[3] === 'b' ? [ball[0], 0.95, ball[2]] : E[3] === 'p' ? [ball[0]*0.55 + P.u.x*0.45, 0.95, ball[2]*0.55 + P.u.y*0.45] : E[3] === 'm' ? [(P.u.x + P.o.x)/2, 0.8, (P.u.y + P.o.y)/2] : [c.K.x + (c.out === 'bighit' ? 0.7 : 0), 0.62, c.K.y];
      let side = c.kind === 'pass' || c.kind === 'block' ? -cam.s : v[3] < 0.5 ? -1 : 1;                             // a pass is seen from the side it leaves; the rest from either
      if (c.out === 'broken') side = s3Way(c);              // the side he goes, so the hand-off is in front of him and not behind
      if (c.out === 'intercept') { const clear = s => { const e = s3Orbit([c.L.x + 2.5, 0, c.L.y], s*E[0], E[1], 0); return Math.min(hyp(e[0] - P.o.x, e[2] - P.o.y), hyp(e[0] - P.r.x, e[2] - P.r.y)); }; side = clear(1) > clear(-1) ? 1 : -1; }   // round to his face, by the side with room
      if (c.K.y > 64) side = -1; else if (c.K.y < 6) side = 1;                          // room for the camera inside the boards
      const turn = side*E[0]*(0.86 + 0.28*v[2]), back = E[1]*(0.94 + 0.14*v[1]), base = [L.at[0], L.at[1], L.at[2]], from = Math.atan2(L.eye[2] - on[2], on[0] - L.eye[0]), far = hyp(L.eye[0] - on[0], L.eye[2] - on[2]);
      L.eye = s3Orbit(on, from + (turn - from)*w, far + (back - far)*w, L.eye[1] + (E[2] - L.eye[1])*w); L.at = s3Mix(base, on, w); L.fov += (0.72 - L.fov)*w; L.shift = L.shift.map(v => v*(1 - w));
    }
    const dt = t - c.tk;
    if (!matchMild() && dt > 0 && dt < 0.25 && ['tackled', 'bighit'].includes(c.out)) { const a = (c.out === 'bighit' ? 0.030 : 0.014)*Math.exp(-dt/0.08); L.at = [L.at[0], L.at[1] + a*4*Math.sin(97*dt), L.at[2] + a*4*Math.cos(83*dt)]; }
  }
  return L;
}
function s3Project(L, W = V.W, H = V.H) {                   // a camera to a rule for the screen, the 2D close-up's: x, y and height to a place, the pixels a metre has there, and how deep it is
  const { f, s, u } = r3Look(L.eye, L.at), k = H/2/Math.tan(L.fov/2), [x0, y0] = L.shift || [0, 0];
  return (x, y, h) => { const d = [x - L.eye[0], h - L.eye[1], y - L.eye[2]], z = r3Dot(d, f); return z < 0.05 ? null : { sx:W/2*(1 + x0) + k*r3Dot(d, s)/z, sy:H/2*(1 - y0) - k*r3Dot(d, u)/z, k:k/z, z }; };
}
/* A man who is not in it can still stand where the lens is going. Faded out as it reached him he was seen through, and taller than the screen (24 Dec
   2026). The lens is known ahead, so he goes before it is near: one the run-in passes is not there at all, and one the look round comes up to goes at
   the press: in S3_GO seconds if he is in the picture then, while he is still small, and at once if he is not. s3InWay answers who they are between two
   moments, and of each whether he is in the picture at the first of them */
const S3_NEAR = 3.4, S3_GO = 0.10;                          // metres from the lens
const s3Still = (p, t) => [p.x + p.vx*0.35*t, p.y + p.vy*0.35*t];   // where a man who is not in it is at second t: the match is held, and he drifts on
function s3InWay(c, cam, from, to, step, behind) {          // step: seconds between looks, short for the look round, which is quick. behind: how far behind the lens a man still counts
  const out = new Map(), seen = new Set();
  for (let t = from; t < to + step; t += step) {
    const P = duelPose(c, t), { men, ball:b } = s3Cast(c, t, P), at = i => [men[i][1].x, 0.95, men[i][1].y];
    let ball = at(b.by); if (b.fly) ball = s3Mix(s3Mix(ball, b.fly, b.out), at(b.to), b.in);   // near enough: in his hands is within a stride of him
    const L = s3Cam(c.own, s3Lens(c, t, P, duelPose(c, RM ? t : Math.max(0, t - 0.12)), cam, ball)), wx = L.at[0] - L.eye[0], wy = L.at[2] - L.eye[2], proj = s3Project(L);
    for (const [p] of c.s3.rest) {
      const [x, y] = s3Still(p, t), dx = x - L.eye[0], dy = y - L.eye[2];
      if (t === from) { const q = proj(x, y, 1); if (q && q.sx > -0.6*q.k && q.sx < V.W + 0.6*q.k) seen.add(p); }
      if (hyp(dx, dy) < S3_NEAR && dx*wx + dy*wy > -behind*hyp(wx, wy)) out.set(p, seen.has(p));
    }
  }
  return out;
}
const s3World = own => ({ p:([x, h, y]) => { const w = toWorld(own, x, y); return [w.x, h, w.y]; }, yaw:own ? Math.PI : 0 });
function s3Cam(own, L) {                                    // a duel's lens, in the world and inside the boards
  const { p } = s3World(own), eye = p(L.eye);
  eye[0] = clamp(eye[0], -R3_EDGE, 120 + R3_EDGE); eye[2] = clamp(eye[2], -R3_EDGE, 70 + R3_EDGE);
  return { eye, at:p(L.at), fov:L.fov, shift:L.shift };
}
function s3Rest(cx, cy, busy, out) {                        // the men who are not in it, well clear of it, where the match has them
  for (const p of M.players) if (!busy.includes(p) && !(p.down > 0)) {
    const d = hyp(p.x - cx, p.y - cy); if (d < 7.5) continue;
    const v = hyp(p.vx, p.vy); out.push([p, v]);
  }
  return out;
}
/* Everything in one frame of a duel, as numbers in the world: the checks read this */
function s3Frame(c, t, P, Pl, cam) {
  if (!c.s3) {
    const k = [0, 1, 2, 3].map(i => s3Seed(c.u0.x + c.o0.y, c.u0.y + c.o0.x, i + 1)), w = toWorld(c.own, c.K.x, c.K.y);
    c.s3 = { v:k, start:duelPose({ ...c, out:null, judged:null, act:null }, CUT_IN), rest:s3Rest(w.x, w.y, [c.U, c.O, c.R], []), shot:{ weather:matchConditions(), wind:windNow(0), art:M.players.map(p => ({ wearShot:kitWear(p) })) } };
  }
  const cast = s3Cast(c, t, P), W = s3World(c.own), stand = ([p, o], grip) => {
    const w = toWorld(c.own, o.x, o.y), l = o.look && toWorld(c.own, o.look[0], o.look[1]);
    const m = s3Man(p, { ...o, x:w.x, y:w.y, yaw:o.yaw + W.yaw, look:l && [l.x, l.y], grip }); if (o.tuck) s3Tuck(m, ...o.tuck); return m;
  }, men = cast.men.map(e => stand(e));
  if (P3.on) cast.men.forEach(([p, o], i) => {              // the tackler again, now that the man he holds is stood: his shoulder at the other's belt, his arms round him
    if (!o.hug) return;
    const man = men[cast.men.findIndex(e => e[1] === o.hug.on)], w = o.hug.w, d = p3Into(men[i], man), w2 = toFrame(c.own, men[i].x + d[0]*w, men[i].y + d[1]*w);
    men[i] = stand([p, { ...o, x:w2.x, y:w2.y }], { man, w });
  });
  const b = cast.ball, hold = men[b.by].hold.slice(); let ball = hold, held = 1, who = men[b.by];
  if (b.fly) { ball = s3Mix(hold, W.p(b.fly), b.out); if (b.in > 0) { ball = s3Mix(ball, men[b.to].hold, b.in); who = men[b.to]; } held = Math.max(1 - b.out, b.in); }
  const inFrame = [ball[0], ball[1], ball[2]]; { const f = toFrame(c.own, ball[0], ball[2]); inFrame[0] = f.x; inFrame[2] = f.y; }
  const lens = s3Lens(c, t, P, Pl, cam, inFrame), wide = s3Cam(c.own, lens), S = c.s3;
  S.past ??= s3InWay({ ...c, out:null, judged:null, act:null }, cam, 0, Math.max(c.win[1], c.tk) + (M.two ? 0.5 : 0.2), 0.07, 0.3);   // two player: a step or a dummy can still put the hit back
  if (c.out != null) S.look ??= s3InWay(c, cam, c.judged, c.judged + (c.hold ?? DUEL_OUTRO + 0.1) + CUT_OUT, 0.035, S3_NEAR);
  for (const [p, v] of S.rest) {
    const show = S.past.has(p) ? 0 : S.look?.has(p) ? (S.look.get(p) ? 1 - r3Smooth((t - c.judged)/S3_GO) : 0) : 1, [x, y] = s3Still(p, t); if (show <= 0) continue;
    const m = s3Man(p, { x, y, yaw:Math.atan2(p.fy, p.fx), v:Math.min(v, 5), dist:v*0.35*t, look:[ball[0], ball[2]] }); m.show = show; men.push(m);
  }
  // where a man has come down, for the turf thrown up (src/look-3d.js)
  const lands = [], landed = m => { const age = t - c.tk - 0.24; if (age >= 0 && age < 0.62 && m.down > 0.2) lands.push({ x:m.x, y:m.y, age, power:c.out === 'bighit' ? 0.9 : 0.6, dx:0, dy:0 }); }; if (c.out && t > c.tk) men.slice(0, 2).forEach(landed);
  return { men, lands, ball, ...s3Axis(who, ball, held, t, b.fly ? r3Unit([c.P1 ? c.P1.x - c.P0.x : 0.1, 0, c.side || Math.sign(c.r0 ? c.r0.y - c.o0.y : 1) || 1]) : null), held, cam:wide, way:[dirOf(c.own), s3Side(wide)], keep:-1, time:t, cheer:c.good && t > c.judged ? r3Smooth((t - c.judged)/0.3) : 0.12, lens, cue:duelCues(c, P, t, s3Project(lens), lens.eye[1]) };
}
const s3Side = cam => (cam.eye[2] > cam.at[2] ? 1 : -1);
function s3Axis(who, ball, held, t, fly) {                  // which way the ball points: across the man who has it, along its line in the air
  const m = who.model, right = who.axis || r3Unit([m[0], m[1] + 0.12, m[2]]);
  if (!fly || held >= 1) return { axis:right, spin:0 };
  const s = r3Dot(right, fly) < 0 ? -1 : 1;
  return { axis:r3Unit(right.map((v, i) => v*held + s*fly[i]*(1 - held) + 1e-4)), spin:t*16*(1 - held) };
}
function s3Tuck(m, side, w) {                               // one hand off the ball: it is in the crook of the other arm, not halfway between the two. w: how far the hand is out, so that it goes across and does not jump
  const was = m.hold; let p;
  if (m.body.pp) {
    const S = r3Stood.get(m); if (side === 'R') p = S.one; else   // it may well run in that arm already
    p = p3Add(S.at['hand' + side], p3Way(S.R.spine3, [0.08, 0.05, 0.03]));
  } else {
    const at = R3_B['hand' + side]*12, x = (side === 'R' ? 1 : -1)*m.body.sx, r = [x*0.85, 0.05, R3_WRIST + 0.04], b = m.bones; p = [0, 1, 2].map(i => b[at + 4*i]*r[0] + b[at + 4*i + 1]*r[1] + b[at + 4*i + 2]*r[2] + b[at + 4*i + 3]);
  }
  m.hold = s3Mix(was, r3Point(m.model, p), w);
}

/* ---------- on to the screen ---------- */
function s3Show(shot, F) {                                  // answers false, having drawn nothing, when this phone can't
  if (!r3Open()) return false;
  try {
    if (!r3Pace()) return false;
    const { look } = r3PaintFrame(shot, F), gl = R3.gl;
    if (!gl || gl.isContextLost()) return false;
    ctx.save();
    try {
      ctx.drawImage(R3.canvas, 0, 0, V.W, V.H);
      if (shot.weather === 'rain' && !RM) { const l = hyp(look.s[0], look.s[2]) || 1; ctx.setLineDash([]); dayReplayRain({ W:V.W, H:V.H, r:{ x:look.s[0]/l, y:look.s[2]/l } }, F.time, shot.wind); }
    } finally { ctx.restore(); }
    return true;
  } catch (e) { const off = ++R3.lost > 2; r3Fail(e); R3.off = off; return false; }
}
/* The one door for a duel: draws it and answers true, or answers false for the 2D close-up. One that has begun in 2D stays in 2D */
function s3Duel(c, t, P, Pl, cam) {
  if (c.flat || !s3Can()) return false;
  if (S3.cut !== c) { S3.cut = c; R3.last = 0; p3Turn(); }
  const F = s3Frame(c, t, P, Pl, cam);
  if (!s3Show(c.s3.shot, F)) { c.flat = true; return false; }   // the ring and the lane are in the picture, under whoever stands on them
  if (M.two && c.out == null) {
    const proj = s3Project(F.lens);
    ctx.save();
    for (const [a, p] of [[P.u, c.U], [P.o, c.O]]) { const at = proj(a.x, a.y, 2.25); if (at) cutSeatTag(seatOfTeam(p.team), at.sx, at.sy, 0.4*at.k); }
    ctx.restore();
  }
  return true;
}
/* The first 3D picture of a match makes its shaders, its ground and its men, which takes a moment. It is done ahead, in the quiet before play: a
   little after the match comes up and a piece a frame, so neither the press that starts it nor any frame after waits for the whole (24 Dec 2026: it
   was all done on a match's first frame, about 0.15 s of it on the checks' software graphics). Play begun before it is done: it goes on at the next
   quiet moment, and a scene wanted sooner makes what is left at once (r3Stage). */
function* s3WarmSteps() {
  p3Load();                                                 // the new people (src/people-3d.js), while the ground is made
  if (!r3Open(true)) return;
  yield;
  const shot = { weather:matchConditions(), art:M.players.map(() => ({ wearShot:0 })) }, stage = r3StageSteps(shot), first = stage.next();
  if (!first.done) { const mine = R3.making = { gl:R3.gl, steps:stage }; yield; while (R3.making === mine) { if (stage.next().done) { if (R3.making === mine) R3.making = null; } yield; } }
  for (let n = 0; P3.state === 'loading' && n < 240; n++) yield;   // four seconds at most: after the first match they come from the phone's own store
  if (practice) { while (P3.state === 'loading') yield; return; }   // a Skill Game has no close-up in 3D: its players are made next (m3Fit)
  yield* s3WarmMen(shot);
  if (P3.on || P3.state !== 'loading') return;
  while (P3.state === 'loading') yield;                     // a slow line: they are made when they come, in the next quiet
  yield* s3WarmMen(shot);
}
function* s3WarmMen(shot) {                                 // whichever men it is to be, and one picture of them, which has the graphics chip finish its programs
  while (performance.now() - R3.last < 500) yield;          // never while a scene shows: nobody changes his body in the middle of one
  p3Turn(); if (P3.on && !p3Has(R3.gl, r3Fine())) { if (P3.making?.gl !== R3.gl) P3.making = { gl:R3.gl, steps:p3Steps(R3.gl) }; yield* P3.making.steps; P3.making = null; }
  const gl = R3.gl, men = [];
  for (const p of M.players) { men.push(s3Man(p, { x:p.x, y:p.y, yaw:0, v:0 })); const l = lookOf(p); s3Clips(r3Body(artBuild(l.b), l.g)); if (men.length%2 === 0) yield; }
  const S = r3Stage(shot);                                  // done already, unless something else was drawn in between
  for (const m of men) if (!m.body.pp && !S.meshes.has(m.body.key)) { r3Mesh3(gl, S, m.body.key, () => r3BodyMesh(m.body)); yield; }
  if (!P3.on) for (const { hair } of S.men) if (!S.meshes.has('hair.' + hair)) { r3Mesh3(gl, S, 'hair.' + hair, () => r3HairMesh(hair)); yield; }
  const picture = () => r3PaintFrame(shot, { men, ball:[60, 1, 35], axis:[1, 0, 0], spin:0, held:1, cam:{ eye:[52, 3, 35], at:[60, 1, 35], fov:0.8 }, way:[1, 1], keep:-1, time:0, cheer:0, cue:{ lane:null, ring:{ x:V.W/2, y:V.H*0.6, rx:40, ry:12, fill:null, ink:[255, 255, 255, 1], wide:2 } } });
  if (!P3.on) { r3Old(gl, S, r3Fine()); yield; }
  picture(); yield;
  // the cheap setting's own things too, while the full one shows: a phone that goes to it in play has them all, drawn once (r3Pace)
  if (!r3Fine()) return;
  while (!r3SpareStep()) yield;
  const people = P3.on ? P3.gl : null; if (R3.stage.lone || (R3.seen?.programs === S.programs && R3.seen.people === people)) return;
  while (performance.now() - R3.last < 500) yield;
  if (!r3Fine() || R3.gl !== gl) return;
  R3.plain = true; try { picture(); } finally { R3.plain = false; } R3.seen = { programs:S.programs, people };
}
const S3_WARM = 450;                                        // milliseconds after a match comes up before it begins: past the press that started it, and a double tap's second
function s3Warm() {
  if (S3.warm === M && !S3.steps) return;
  if (!(s3Can() || m3May()) || (practice ? !m3Quiet() : M.phase === 'play' || M.cut || M.paused)) return;
  if (S3.warm !== M) { S3.warm = M; S3.steps = (function* () { yield* s3WarmSteps(); yield* m3Fit(); })(); S3.from = performance.now() + S3_WARM; S3.gl = null; }
  if (performance.now() < S3.from) return;
  if (S3.gl && S3.gl !== R3.gl) { S3.steps = null; return; }   // the phone took the memory back part of the way: made when it is wanted
  // a piece a frame; as many as go into a few milliseconds while the opening waits for the players
  const till = performance.now() + (dayIntroOn() && P3.state === 'ready' && m3Soon() ? 10 : 0);
  try { do { if (S3.steps.next().done) S3.steps = null; S3.gl = R3.gl; } while (S3.steps && performance.now() < till && !m3Can()); } catch (e) { S3.steps = null; const off = ++R3.lost > 2; r3Fail(e); R3.off = off; }
}

/* ---------- a stolen ruck ----------
   Called by resolveRuck after it has given the ball to whoever won it. won: the defence stole it; or the attack kept it, and that is shown only
   after a dominant tackle, when the ball really was there to be won. */
function s3Ruck(s, won) {
  if (S3.match !== M) { S3.match = M; S3.last = -1e9; S3.half = 0; S3.kept = 0; }
  if (S3.half !== M.half) { S3.half = M.half; S3.kept = 0; }
  if (!SCENE3D.ruck || !s3Can() || !interactive() || matchMild() || M.phase !== 'play' || M.cut || S3.ruck || M.dclock - S3.last < SCENE3D.gap) return null;
  if (!won && (!(s.dom || s.tier === 'dom') || S3.kept >= SCENE3D.kept)) return null;
  const att = s.team, def = 1 - att, near = (team, not, down) => M.players.filter(p => p.team === team && !not.includes(p) && p.down > 0 === down).sort((a, b) => hyp(a.x - s.x, a.y - s.y) - hyp(b.x - s.x, b.y - s.y));
  const T = near(att, [], true)[0] || near(att, [M.ball.carrier], false)[0], thief = won && M.ball.carrier?.team === def ? M.ball.carrier : near(def, [s.tackler], false)[0], tackler = s.tackler || near(def, [thief], true)[0];
  if (!T || !thief || hyp(T.x - s.x, T.y - s.y) > 6) return null;
  const clear = near(att, [T], false).slice(0, 2), v = [0, 1, 2, 3].map(i => s3Seed(s.x, s.y, i + 9));
  if (!clear.length) return null;
  S3.last = M.dclock; if (!won) S3.kept++;
  let side = v[0] < 0.5 ? -1 : 1; if (s.y > 62) side = -1; else if (s.y < 8) side = 1;
  R3.last = 0; p3Turn();
  return S3.ruck = { M, t:0, exit:-1, won, x:s.x, y:s.y, d:dirOf(def), side, v, T, thief, tackler:tackler === thief ? null : tackler, clear, len:won ? SCENE3D.steal : SCENE3D.clear, press:false,
    rest:s3Rest(s.x, s.y, [T, thief, tackler, ...clear], []), shot:{ weather:matchConditions(), wind:windNow(0), art:M.players.map(p => ({ wearShot:kitWear(p) })) } };
}
/* Its men at second t. Up the thief's way is ahead; side is the camera's */
function s3RuckFrame(S, t) {
  const { d, side, v, won } = S, base = d > 0 ? 0 : Math.PI, at = (a, b) => [S.x + d*a, S.y + side*b], yaw = a => base + d*side*a;   // a: a turn towards the camera's side
  const B = p => { const l = lookOf(p); return r3Body(artBuild(l.b), l.g); }, men = [], put = (p, a, b, turn, o) => { const [x, y] = at(a, b); const m = s3Man(p, { x, y, yaw:yaw(turn), solid:true, ...o }); men.push(m); return m; };
  const CT = r3Clips(B(S.T)), CJ = r3Clips(B(S.thief)), SJ = s3Clips(B(S.thief)), lie = Math.PI/2 + 0.45*(v[1] - 0.5), up = r3Smooth((t - 1.05)/0.28), gone = won ? r3Smooth((t - 1.25)/0.6) : 0;
  // the man tackled: on his front across the ruck, the ball held out in both hands on the mark
  const reach = 0.86*lookOf(S.T).h/1.8, T = put(S.T, -Math.cos(lie)*reach + 0.06, -Math.sin(lie)*reach, lie, { v:0, down:1, acts:[[[CT.hold[0], CT.hold[0]], 0]] });
  if (S.tackler) { const C = r3Clips(B(S.tackler)); put(S.tackler, -1.5 - 0.5*v[2], -2.2 - 0.4*v[3], -2.2, { v:0, down:1 - r3Smooth((t - 0.7)/0.8), acts:[[[C.lying[0], C.getup[0], C.getup[1], C.getup[2], null], clamp((t - 0.35)/1.1, 0, 1)*4]] }); }
  // the thief: in low, feet past the ball, pulling against the men who come to shift him
  const come = r3Smooth(t/0.40), tug = r3Smooth((t - 0.55)/0.2)*(1 - up), rock = Math.sin(t*15)*0.035*tug;
  const hitAt = won ? 0.72 : 0.62, driven = won ? 0 : s3Fall(t - hitAt, 0.55), a0 = -2.6*(1 - come) - 0.50 + rock - 0.14*tug - 1.45*r3Smooth(driven) - 1.5*gone;
  const J = put(S.thief, a0, 0.02 + 0.35*gone, 0.25*(1 - come) + (won ? 2.3*gone : 0), { v:t < 0.4 ? 5.4*(1 - come) + 0.2 : 6*gone, dist:2.6*come + 1.9*gone, carry:won ? r3Smooth((t - 1.15)/0.15) : 0, down:r3Smooth((driven - 0.4)/0.6),
    acts:driven > 0 ? [[[SJ.over[1], SJ.sprawl[0], SJ.sprawl[1], SJ.sprawl[2]], driven*3]] : [[[null, SJ.over[0], SJ.over[1], SJ.over[0], SJ.over[1], SJ.over[2]], come < 1 ? come : 1 + clamp((t - 0.45)/0.6, 0, 1)*3 + up*0.99, 1 - gone]] });
  // the men who come to clear him out: too late, or just in time
  S.clear.forEach((p, n) => {
    const C = r3Clips(B(p)), Sx = s3Clips(B(p)), late = n*0.22 + (won ? 0.10 : 0), k = r3Smooth((t - late)/(hitAt + 0.02)), off = n ? -0.95 : 0.12 + 0.2*(v[3] - 0.5), stop = won ? 1.02 + n*0.25 : (n ? 1.15 : 0.62 - 1.5*r3Smooth(driven)), a = 5.4*(1 - k) + stop*k, low = r3Smooth((k - 0.55)/0.4), after = r3Smooth((t - 1.25)/0.4);
    put(p, a, off, Math.PI + (n ? 0.25 : 0), { v:5.6*(1 - k) + 0.15 + (won || n ? 0 : 3*driven*(1 - driven)), dist:5.4 - a, down:!won && !n ? 0.8*r3Smooth((driven - 0.5)/0.5) : 0, lift:!won && !n ? 0.14*r3Smooth((driven - 0.5)/0.5) : 0,
      acts:[[!won && !n ? [null, Sx.wrap[0], Sx.wrap[1], C.tackle[1], C.fall[2], C.lying[0]] : [null, Sx.wrap[0], Sx.wrap[1]], !won && !n ? low + driven*3.9 : low + 0.9*clamp((t - hitAt)/0.4, 0, 1), n ? low*(1 - 0.7*after) : low]] });
  });
  const ball = won ? s3Mix(T.hold, J.hold, r3Smooth((t - 0.92)/0.26)) : T.hold.slice(), who = won && t > 1.05 ? J : T;
  for (const [p, w] of S.rest) men.push(s3Man(p, { x:p.x, y:p.y, yaw:Math.atan2(p.fy, p.fx), v:Math.min(w, 1), dist:Math.min(w, 1)*t, look:[S.x, S.y] }));
  // the camera: low on the side the ball is held out to, coming round and in
  const w = RM ? 0.6 : r3Ease(t/(S.len*0.95)), from = 1.02 + 0.36*v[2], turn = from + (won ? 0.34 : -0.30)*w, far = 5.4 - 1.35*w + 0.5*v[1], [ox, oy] = at(-0.25 - (won ? 0.75*gone : 0.75*r3Smooth(driven)), 0.05);
  const eye = [clamp(ox + d*Math.cos(turn)*far, -R3_EDGE, 120 + R3_EDGE), 1.75 - 0.75*w + 0.5*v[3]*(1 - w), clamp(oy + side*Math.sin(turn)*far, -R3_EDGE, 70 + R3_EDGE)];
  const cam = { eye, at:[ox, 0.62 + 0.25*gone, oy], fov:0.74 };
  return { men, ball, ...s3Axis(who, ball, 1, t, null), held:1, cam, way:[d, side], keep:-1, time:t, cheer:won ? 0.15 + 0.85*r3Smooth((t - 1.0)/0.3) : 0.3*r3Smooth((t - 0.6)/0.3), who:{ T, J } };
}
function s3End() { if (!S3.ruck) return; S3.ruck = null; document.body?.classList?.remove('md-watching'); for (const inp of inputs) { inp.aPressed = inp.bPressed = inp.cPressed = false; inp.flick = 0; inp.mv = inp.gest = null; } }   // a tap that skipped it is not a pass
/* A frame of it, from the game's own loop: true while the world holds. A press skips it; a pause, or a phone that can't draw it, ends it */
/* The buttons are out of sight while it shows, so a tap or a click anywhere is the press that skips it. No control hears that one: it is not a pass, a kick or a sprint held down.
   A thumb put down on the stick's side still takes the stick (as zone's own pointerdown does, src/input-touch.js): it is steering when the scene ends, not dead until it lifts. */
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('pointerdown', e => {   // the document's, so after the window's own (a finger the page lost, src/input-touch.js), which would take this one for a stale hold
  const S = S3.ruck; if (!S || !S.t) return;
  if (S.t > 0.35) S.press = true;                           // one already on its way as the scene came up is not a skip
  if (e.preventDefault) e.preventDefault(); if (e.stopPropagation) e.stopPropagation();
  const z = zone.getBoundingClientRect(); if (e.clientX < z.left || e.clientX > z.right || e.clientY < z.top || e.clientY > z.bottom) return;
  if (input.stickId === null) grabStick(e); else input.stickNo = fingerOf(e);   // a second finger there, the first still down: turned away, as ever
}, true);
function s3Hold(dt) {
  s3Warm();
  const S = S3.ruck;
  if (!S) return false;
  if (S.M !== M || M.paused || M.phase !== 'play' || M.cut || document.hidden || !s3Can()) { s3End(); return false; }
  if (!S.t) document.body?.classList?.add('md-watching');
  S.t += dt;
  if (S.exit < 0 && (S.t >= S.len || (S.t > 0.35 && (S.press || humanSlots().some(i => i.aPressed || i.bPressed || i.cPressed || i.flick))))) S.exit = 0;
  else if (S.exit >= 0) S.exit += dt;
  if (S.exit >= CUT_OUT) { s3End(); return false; }
  const ease = u => 1 - Math.pow(1 - clamp(u, 0, 1), 3), into = ease(S.t/CUT_IN), out = S.exit > 0 ? ease(S.exit/CUT_OUT) : 0, W = V.W, H = V.H;
  if (into < 1 || out > 0) render(0);                        // the match as it stands, behind the wipe
  const F = s3RuckFrame(S, Math.min(S.t, S.len + CUT_OUT));
  ctx.save();
  ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0);
  if (RM) ctx.globalAlpha = Math.min(into, 1 - out);
  const left = RM ? 0 : out*W, right = RM ? W : into*W;
  ctx.beginPath(); ctx.rect(left, 0, Math.max(0, right - left), H); ctx.clip();
  const shown = s3Show(S.shot, F);
  if (shown) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H*0.07); ctx.fillRect(0, H*0.93, W, H*0.07); }
  ctx.restore();
  if (!shown) { s3End(); return false; }
  if (!RM) { ctx.save(); ctx.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); ctx.fillStyle = C.ctrl; if (into < 1) ctx.fillRect(right - 3, 0, 6, H); if (out > 0) ctx.fillRect(left - 3, 0, 6, H); ctx.restore(); }
  return true;
}

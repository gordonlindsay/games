/* ---------- the match's players in 3D (27 Dec 2026) ----------
   The owner, of samples beside the pictures of before: "Build the sturdier ones". In Low, Mid, High and Side the players of open play and of a ruck
   are the 3D replay's own people (src/people-3d.js), drawn as they are needed: every stride, every way they face, in their own kit.
   How: a player is asked for by the same clip and frame as before (artPose, src/render-art.js). What was asked for in one frame is drawn together at
   the start of the next, each in a cell of one WebGL picture, copied once to a plain canvas; the match then lays the cells down far to near, so that
   the rings, the ball and the posts keep their places. A pose is one frame old, which nobody can see; where a player stands is this frame's.
   The pictures of before are always underneath: until the people are in, with no WebGL 2, on a phone too slow, in the Skill Games, behind the menus,
   in scrums, lineouts and kicks at goal, and with more than sixteen on the pitch. MATCH3D={"on":false} is the game before it.
   Drawing only: no random number, player or clock of the match is touched. */
const MATCH3D = { on:true, size:1.08, wide:1.1, edge:0.6, ball:1.35, slow:25, gap:12, far:44 };   // size, wide: larger and broader than the replay's, to read from the high camera. edge: pixels of dark round them. slow: milliseconds a frame before it draws them smaller, then hands over. gap: milliseconds between two drawings of them. far: under this many dots to a metre a player throws no shadow on himself
// MATCH3D_TUNE
const M3_SHEET = 1024, M3_SHARP = [1.3, 1, 0.8], M3_TILE = 0.21;   // the picture's side; how many dots are drawn for each shown; a player's part of the shadow map
const M3 = { M:null, live:false, asked:[], sheet:null, sg:null, made:0, at:0, sharp:0, gaps:[], last:0, trial:0, was:0, sure:false, slow:false, again:0, shade:null };
const M3_LOW = new Set(['tackle', 'fall', 'lying', 'getup', 'bind', 'land', 'place']), M3_RUN = new Set(['run', 'sprint', 'carry', 'idle', 'carryidle']);

/* ---------- may it, and does it ---------- */
const m3Can = () => MATCH3D.on && !M3.slow && !M3.trial && !practice && !M.demo && P3.on && !!R3.gl && p3Has(R3.gl, false) && R3.stage?.match === M && !!R3.stage.programs.set && s3Can();   // the plain setting's programs, which are made after the full one's (r3SpareStep): the players are small here, and there are many
const m3Held = () => !!M.cut || !!M.paused || s3Busy() || dayWatching();   // something else has the 3D picture, or nothing moves: the last cells stay as they are
/* Once a frame of a behind view, before its men: draw what the last frame asked for */
function m3Frame() {
  if (M3.M !== M) { M3.M = M; M3.live = false; M3.asked.length = 0; M3.again = 0; M3.trial = 0; M3.gaps.length = 0; M3.last = 0; }
  if (m3Held()) { M3.last = 0; return; }
  if (MATCH3D.on && !R3.gl && M.phase !== 'play' && S3.warm === M && !S3.steps && M3.again < 3 && s3Can()) { M3.again++; S3.warm = null; }   // the phone took the 3D memory back while the game was away: made again in the quiet
  m3Pace();
  if (!m3Can()) { M3.live = false; M3.asked.length = 0; return; }
  if (!M3.live) { if (M.phase === 'play') { M3.asked.length = 0; return; } M3.live = true; }   // nobody changes his body in the middle of play
  if (!M3.asked.length) return;
  const now = performance.now(); if (now - M3.at < MATCH3D.gap) { M3.asked.length = 0; return; } M3.at = now;   // no more than about sixty a second, however fast the screen: heat and battery
  const all = M3.asked.splice(0);
  try { m3Make(all, false); } catch (e) { M3.slow = true; M3.live = false; if (typeof console !== 'undefined') console.warn('match in 3D:', e.message); }
}
/* A slow phone: first fewer dots, then the pictures of before. Those are timed as well: when they are no quicker the slowness is not ours (a phone
   saving its battery shows thirty frames a second whatever is drawn), and the people come back at the next stop */
function m3Pace() {
  const now = performance.now(), gap = now - M3.last, G = M3.gaps, first = !M3.last; M3.last = now;
  if (first || M.phase !== 'play' || (!M3.live && !M3.trial)) { if (M3.trial === 2 && M.phase !== 'play') M3.trial = 0; return; }
  if (M3.sure || M3.trial === 2 || (G.push(gap) < 60 && (G.length < 12 || G.reduce((a, b) => a + b, 0) < 1000))) return;
  const pace = G.sort((a, b) => a - b)[G.length >> 1];
  if (!M3.trial && pace > MATCH3D.slow && M3.sharp === M3_SHARP.length - 1 && M.players.some(p => p.bind || p.down > 0)) { G.length = 50; return; }   // it hands over at the next clear moment, and not in the middle of a tackle
  G.length = 0;
  if (M3.trial) { if (pace > M3.was*0.85) { M3.sure = true; M3.trial = 2; } else { M3.slow = true; M3.trial = 0; } return; }
  if (pace <= MATCH3D.slow) return;
  if (M3.sharp < M3_SHARP.length - 1) M3.sharp++; else { M3.was = pace; M3.trial = 1; }
}

/* ---------- a pose ----------
   Moves the replay has no use for, on the new body: tools/blender/build_players.py's, with a waist and knees */
const m3ClipCache = new Map();
function m3Clips(B) {
  let c = m3ClipCache.get(B.key); if (c) return c;
  const { hx, sx } = B, hz = B.pivot, A = R3_ANKLE, z0 = R3_SHOULDER - 1.18, hug = r3HugOf(B), both = (f, l = f) => [f, [-l[0], ...l.slice(1)]];
  const ready = (d, lean, head) => ({ hip:[0, -0.05, hz - d], lean, bend:0.14, head:[head, 0, 0], foot:[[hx*2, 0.20, A, 0], [-hx*2, -0.14, A, -0.1]], hand:both([0.26, 0.32, z0 - 0.20]), elbow:both([0.9, -0.6, -0.4]) });
  const bind = (d, lean, r, l) => ({ hip:[0, -0.20, hz - d], lean, bend:0.10, head:[-0.42, 0, 0], foot:[r, l], hand:both([0.24, 0.34, z0 - 0.06]), elbow:both([0.9, 0.1, -0.5]) });
  const poses = {
    crouch:[ready(0.10, 0.24, -0.08), ready(0.20, 0.48, -0.20), ready(0.32, 0.74, -0.34)],
    catch:[
      { hip:[0, 0, hz - 0.08], lean:0.12, bend:0.04, head:[-0.04, 0, 0], foot:[[hx*1.5, 0.16, A, 0], [-hx*1.5, -0.12, A, -0.2]], hand:both([0.14, 0.38, z0 + 0.03]), elbow:both([0.8, -0.3, -0.8]) },
      { hip:[0, 0, hz - 0.03], lean:-0.05, bend:-0.04, head:[0.42, 0, 0], foot:[[hx*1.4, 0.10, A, 0], [-hx*1.4, -0.10, A, -0.2]], hand:both([0.17, 0.30, z0 + 0.38]), elbow:both([0.9, -0.2, -0.4]) },
    ],
    reach:[
      { hip:[-0.05, 0, hz - 0.13], lean:0.22, roll:-0.06, sbend:-0.10, twist:0.18, head:[-0.08, 0, 0.28], foot:[[hx*1.2, 0.16, A, 0], [-hx*2.4, -0.08, A, -0.2]], hand:[[0.20, 0.20, z0 - 0.30], [-0.60, 0.20, z0 - 0.26]], elbow:[[0.8, -0.7, -0.3], [-0.5, -0.6, -0.6]] },
      { hip:[0, 0, hz - 0.06], lean:0.08, twist:0.08, head:[-0.02, 0, 0.20], foot:[[hx*1.4, 0.10, A, 0], [-hx*1.5, -0.08, A, -0.2]], hand:[[0.20, 0.14, z0 - 0.34], [-0.34, 0.16, z0 + 0.42]], elbow:[[0.8, -0.7, -0.3], [-0.8, -0.2, -0.5]] },
    ],
    bind:[
      bind(0.30, 0.86, [hx*1.5, 0.10, A, -0.2], [-hx*1.5, -0.30, A + 0.03, -0.7]),
      bind(0.27, 1.14, [hx*1.4, -0.36, A + 0.04, -0.9], [-hx*1.4, -0.80, A + 0.06, -1.0]),
      bind(0.26, 1.18, [hx*1.4, -0.16, A + 0.02, -0.7], [-hx*1.4, -0.92, A + 0.09, -1.1]),
    ],
    land:[
      { hip:[0, -0.14, hz - 0.34], lean:-0.10, bend:0.34, head:[0, 0, 0], foot:[[hx*1.3, 0.26, A, 0.1], [-hx*1.3, 0.10, A, 0.1]], ...hug },
      { hip:[0, -0.34, 0.26], lean:-0.62, bend:0.44, head:[-0.20, 0, 0], foot:[[hx*1.3, 0.40, A + 0.02, 0.4], [-hx*1.3, 0.28, A + 0.10, 0.5]], ...hug },
      { hip:[0, -0.52, 0.19], lean:-1.28, roll:0.42, bend:0.30, head:[-0.40, 0, 0.12], foot:[[hx*1.2, 0.04, A + 0.12, 0.7], [-hx*1.2, -0.10, A + 0.03, 0.6]], ...hug },
    ],
    place:[                                                 // head towards his own side: the ball tucked in, then both arms long to put it back
      { hip:[0, 0, 0.18], lean:-1.40, roll:0.34, bend:0.10, head:[0.70, 0, 0.10], foot:[[hx*1.2, 0.62, A + 0.05, 0.9], [-hx*1.2, 0.50, A + 0.02, 0.8]], ...hug },
      { hip:[0, 0, 0.17], lean:-1.46, roll:0.26, bend:0.02, head:[0.60, 0, 0.06], foot:[[hx*1.2, 0.74, A + 0.03, 1.0], [-hx*1.2, 0.64, A + 0.01, 0.9]], hand:[[0.10, -1.02, 0.13, 'w'], [-0.08, -1.02, 0.13, 'w']], elbow:[[0.7, 0, 0.7], [-0.7, 0, 0.7]] },
    ],
    kick:[
      { hip:[0.04, 0, hz - 0.10], lean:0.22, roll:-0.10, twist:-0.16, head:[-0.10, 0, -0.06], foot:[[hx*1.1, -0.50, A + 0.30, -1.0], [-hx*1.3, 0.10, A, 0]], hand:[[sx + 0.24, -0.02, z0 - 0.36], [-sx - 0.30, 0.24, z0 - 0.14]], elbow:[[0.9, -0.5, -0.2], [-0.9, -0.2, -0.5]] },
      { hip:[0.06, 0.04, hz - 0.08], lean:0.02, roll:0.08, twist:0.18, head:[-0.24, 0, -0.04], foot:[[hx, 0.30, A + 0.09, 0.5], [-hx*1.3, 0.10, A, 0]], hand:[[sx + 0.20, 0.10, z0 - 0.34], [-sx - 0.34, 0.10, z0 - 0.18]], elbow:[[0.9, -0.5, -0.2], [-0.9, -0.2, -0.5]] },
      { hip:[0.06, 0.10, hz - 0.04], lean:-0.18, roll:0.12, twist:0.30, head:[0.08, 0, -0.04], foot:[[hx*0.9, 0.66, A + 0.60, 0.7], [-hx*1.3, 0.10, A + 0.01, -0.4]], hand:[[sx + 0.14, 0.16, z0 - 0.26], [-sx - 0.36, -0.04, z0 - 0.12]], elbow:[[0.9, -0.5, -0.2], [-0.9, -0.2, -0.5]] },
    ],
  };
  c = {}; for (const k in poses) c[k] = poses[k].map(r3Pose);
  for (const k of ['bind', 'land', 'place']) for (const q of c[k]) r3Settle(q, B);
  m3ClipCache.set(B.key, c); return c;
}
const m3Blank = () => new Float32Array(R3_POSE);
/* clip and frame as artPose gives them; ph: his stride, 0 to 1; v: metres a second; arm: a hand held out at a tackler, 1 to his right, -1 to his left */
function m3Pose(B, clip, frame, ph, v, flip, arm = 0) {
  const C = r3Clips(B), own = m3Clips(B)[clip], keys = own || C[clip]; let q;
  if (clip === 'carry' || clip === 'carryidle') {           // his legs at his own pace; the ball always under the arm he runs with, or square in both hands when he stands
    q = r3Stride(m3Blank(), B, ph, r3Gait(clip === 'carryidle' ? 0.9 : v), 1, 0);
    if (clip === 'carry') q = r3Mix(m3Blank(), q, r3Stride(m3Blank(), B, ph, r3Gait(Math.max(5.6, v)), 1, 0), 1, 0);
    else for (const i of [12, 13, 14, 15, 16, 17, 18, 19]) q[i] = C.idle[0][i];
  } else if (clip === 'run' || clip === 'sprint') q = r3Stride(m3Blank(), B, ph, r3Gait(v), 0, 0);
  else q = keys ? keys[Math.min(keys.length - 1, frame)] : C.idle[0];
  if (arm) { const S = s3Clips(B); q = r3Mix(m3Blank(), q, (arm > 0 ? S.fend : S.fendFlip)[0], 1, 0.1); }
  return flip ? r3Mirror(q) : Float32Array.from(q);
}

/* ---------- asking for a player, and laying him down ---------- */
/* As artDraw, for a player of open play or a ruck: false when the pictures of before should draw him. ball: he has it */
function m3Draw(cam, at, p, s, kk, sc, ang, pose, ball) {
  if (!M3.live || M3.M !== M) return false;
  const m = s.m3 ||= { ph:artStrideStart(p), dist:s.dist, yaw:null, key:'', q:null, from:null, t0:0, cell:null, cv:null };
  if (!m3Held()) {
    const sp = hyp(p.vx, p.vy), clip = pose.clip, runs = M3_RUN.has(clip), arm = ball ? runHand(p) : null, h = hyp(p.fx, p.fy) || 1;
    // which way he faces: his own line when he runs, as near as the eight ways when the clip has turned him to something
    let to = runs ? Math.atan2((p.fx*cam.r.x + p.fy*cam.r.y)/h, (p.fx*cam.u.x + p.fy*cam.u.y)/h) : (s.d8 || 0)*45*D2R;
    const v = clip === 'sprint' ? 8.2 : clamp(sp, 1, 7.8), len = r3Gait(v).length*sc*MATCH3D.size, moved = s.dist - m.dist, back = sp > 0.5 && (p.vx*p.fx + p.vy*p.fy)/(h*sp) < -0.3;
    m.dist = s.dist; m.ph = (m.ph + (back ? -moved : moved)/len + 1000)%1;
    const dt = clamp(M.rt - (m.at ?? M.rt), 0, 0.1), was = m.yaw; m.at = M.rt; m.yaw = was == null ? to : was + r3Wrap(to - was)*(RM ? 1 : 1 - Math.exp(-dt*16));
    let hand = 0; if (arm) hand = Math.sin(r3Wrap(Math.atan2(Math.sin(arm.a)*cam.r.y + Math.cos(arm.a)*cam.r.x, Math.cos(arm.a)*cam.u.x + Math.sin(arm.a)*cam.u.y) - m.yaw)) >= 0 ? 1 : -1;
    const flip = pose.mirror && ART.man.clips[clip].dirs.length === 8;
    M3.asked.push({ p, m, clip, frame:pose.frame, key:clip + pose.frame*!runs + flip + hand, flip, hand, v, ball, px:kk*V.dpr*sc*MATCH3D.size, tilt:bvFlat(cam, s.z), wear:s.wearShot ?? kitWear(p) });
    if (!m.cell) { m3Make([M3.asked[M3.asked.length - 1]], true); }   // his first picture: now, and on his own
  }
  const c = m.cell; if (!c) return false;
  const k = kk*sc*MATCH3D.size;
  ctx.save(); ctx.translate(at.sx, at.sy);
  { const x = Math.abs(Math.sin(m.yaw)), w = (c.low ? 0.55 + 0.45*x : 0.46)*k, y = (c.low ? 0.85 - 0.30*x : 0.42)*k*bvFlat(cam, s.z); ctx.drawImage(m3Shade(), -w, -y, 2*w, 2*y); }
  if (ang) ctx.rotate(ang);
  ctx.scale(MATCH3D.wide, 1); ctx.drawImage(c.cv, c.x, c.y, c.w, c.h, -c.ox*k, -c.oy*k, c.wide*k, c.tall*k); ctx.restore();
  return true;
}
function m3Shade() {                                        // the soft dark on the grass under him, made once
  if (M3.shade) return M3.shade;
  const c = M3.shade = document.createElement('canvas'), n = 64; c.width = c.height = n;
  const g = c.getContext('2d'), s = g.createRadialGradient(n/2, n/2, 0, n/2, n/2, n/2); s.addColorStop(0, 'rgba(6,14,8,.58)'); s.addColorStop(0.55, 'rgba(6,14,8,.34)'); s.addColorStop(1, 'rgba(6,14,8,0)'); g.fillStyle = s; g.fillRect(0, 0, n, n); return c;
}

/* ---------- drawing them ---------- */
const m3Size = clip => (M3_LOW.has(clip) ? { low:true, wide:3.3, tall:2.6, foot:0.75 } : { low:false, wide:2.2, tall:clip === 'catch' || clip === 'reach' ? 2.95 : 2.5, foot:0.42 });
/* A place for each on the picture, in rows, the tallest first; everything a little smaller until it all goes in */
function m3Places(all, sharp) {
  for (let k = sharp; ; k *= 0.88) {
    let x = 0, y = 0, row = 0, fits = true;
    for (const a of all) {
      const z = m3Size(a.clip), w = Math.min(M3_SHEET, Math.ceil(z.wide*a.px*k)), h = Math.min(M3_SHEET, Math.ceil(z.tall*a.px*k));
      if (x + w > M3_SHEET) { x = 0; y += row + 2; row = 0; }
      if (y + h > M3_SHEET) { fits = false; break; }
      a.at = { x, y, w, h, ...z }; x += w + 2; row = Math.max(row, h);
    }
    if (fits) return;
  }
}
function m3Stand(a) {
  const { p, m } = a, look = lookOf(p), B = r3Body(artBuild(look.b), look.g); let q = m3Pose(B, a.clip, a.frame, m.ph, a.v, a.flip, a.hand);
  if (a.key !== m.key) { m.from = m.q; m.key = a.key; m.t0 = M.rt; }   // a change of movement goes over into it, and does not jump
  const u = m.from && !RM ? clamp((M.rt - m.t0)/0.11, 0, 1) : 1;
  if (u < 1) q = Float32Array.from(r3Mix(m3Blank(), m.from, q, r3Smooth(u))); else m.from = null;
  m.q = Float32Array.from(q);
  const man = r3Stand({ x:0, y:0, yaw:m.yaw, bank:0, speed:a.v, carry:a.ball ? 1 : 0, down:0, lift:0, solid:true, q, body:B, sc:1, wide:look.b/B.b, track:{ i:M.players.indexOf(p), p, look, sc:1 } });
  if (a.hand > 0) s3Tuck(man, 'L', 1);                      // the hand out is the one the ball was under
  man.near = 0.999; return man;                             // just short of whole: his hair is then cut clean at its edge, and not thinned
}
/* The ball he carries: a size up, and from behind out past his hip and before him, or his back would hide it from whoever is running him */
function m3Ball(man, yaw, hand) {
  const away = r3Smooth((Math.cos(yaw) - 0.25)/0.45), side = hand > 0 ? -1 : 1, R = [-Math.sin(man.yaw), 0, Math.cos(man.yaw)], out = 0.05 + 0.17*away, o = r3BallModel([man.hold[0] + side*R[0]*out, man.hold[1] + 0.03*away, man.hold[2] + side*R[2]*out], man.axis, 0);
  for (let i = 0; i < 12; i++) o[i] *= MATCH3D.ball; return { model:o, near:0.6*away };
}
function m3Make(all, alone) {
  const gl = R3.gl, st = R3.stage, sky = R3_SKIES[matchConditions()] || R3_SKIES.day, cv = R3.canvas; if (!gl || gl.isContextLost()) return;
  if (cv.width !== M3_SHEET || cv.height !== M3_SHEET) { cv.width = cv.height = M3_SHEET; }
  all = all.slice(0, 16).sort((a, b) => b.px*m3Size(b.clip).tall - a.px*m3Size(a.clip).tall); m3Places(all, M3_SHARP[M3.sharp]);
  const set = (pr, n, kind, ...v) => { const at = pr.at[n]; if (at !== undefined && at !== null) gl[kind](at, ...v); }, bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  const sun = r3Unit([-0.42, 0.86, 0.34]), over = r3Times(r3Box(2.1, 2.1, 5, 40), r3Look([sun[0]*20, 0.9 + sun[1]*20, sun[2]*20], [0, 0.9, 0]).m);   // over the lens's left shoulder, whatever way he runs
  for (const [i, a] of all.entries()) {
    a.man = m3Stand(a); const x = -0.63 + 2*M3_TILE*(i%4), y = -0.63 + 2*M3_TILE*Math.floor(i/4);
    a.sunM = r3Times([M3_TILE, 0, 0, 0, 0, M3_TILE, 0, 0, 0, 0, 1, 0, x, y, 0, 1], over); a.tile = [i%4, Math.floor(i/4)];
    // the match's own camera: upright, and the ground squashed. The x of the man's space goes away from it, and y is up
    const { wide, tall, foot } = a.at, Y = 2/tall, t = a.tilt; a.view = new Float32Array([0, Y*t, 0.12, 0, 0, Y, -0.12*t, 0, 2/wide, 0, 0, 0, 0, -1 + 2*foot/tall, 0, 1]);
  }
  gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.enable(gl.SCISSOR_TEST); bind(0, null);
  // each man's shadow on himself, in his own part of the one map
  gl.bindFramebuffer(gl.FRAMEBUFFER, st.shadowTo); gl.viewport(0, 0, R3_SHADOW, R3_SHADOW); gl.scissor(0, 0, R3_SHADOW, R3_SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
  for (const a of all) { const n = R3_SHADOW*M3_TILE, x0 = R3_SHADOW*(0.5 - 2*M3_TILE); gl.scissor(Math.ceil(x0 + a.tile[0]*n), Math.ceil(x0 + a.tile[1]*n), Math.floor(n) - 1, Math.floor(n) - 1); if (a.px >= MATCH3D.far) p3Man(gl, a.man, a.sunM, null, {}); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.scissor(0, 0, M3_SHEET, M3_SHEET); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  bind(0, st.shadow); bind(3, st.kit); bind(4, st.num);
  const wetter = matchConditions() === 'rain' ? 0.8 : 0.5;
  for (const a of all) {
    const c = a.at, y = M3_SHEET - c.y - c.h, man = a.man; gl.viewport(c.x, y, c.w, c.h); gl.scissor(c.x, y, c.w, c.h);
    const light = pr => { set(pr, 'uEye', 'uniform3fv', [-60, 60*a.tilt, 0]); set(pr, 'uSun', 'uniform3fv', sun); set(pr, 'uSunC', 'uniform3fv', sky.sun); set(pr, 'uSky', 'uniform3fv', sky.sky.map(v => v*1.15)); set(pr, 'uBounce', 'uniform3fv', sky.bounce); set(pr, 'uFogC', 'uniform3fv', [0, 0, 0]); set(pr, 'uFog', 'uniform1f', 0); set(pr, 'uShade', 'uniform1f', a.px < MATCH3D.far ? 0 : sky.shade); set(pr, 'uSunM', 'uniformMatrix4fv', false, a.sunM); set(pr, 'uShadow', 'uniform1i', 0); };
    p3Man(gl, man, a.view, light, {}, st.men[man.track.i], { mud:(a.wear & 7)/5*wetter, wet:(a.wear >> 3)/2, rim:sky.rim*1.5 });
    if (a.ball) {
      const pr = st.programs.set, b = m3Ball(man, a.m.yaw, a.hand), view = Float32Array.from(a.view); view[14] -= 0.12*b.near; gl.useProgram(pr.p); set(pr, 'uView', 'uniformMatrix4fv', false, view); light(pr); bind(1, st.set); set(pr, 'uSet', 'uniform1i', 1);
      set(pr, 'uStand', 'uniform3fv', sky.stand); set(pr, 'uShade', 'uniform1f', 0); set(pr, 'uGloss', 'uniform1f', 0.22); set(pr, 'uModel', 'uniformMatrix4fv', false, b.model); gl.bindVertexArray(st.ball.vao); gl.drawArrays(gl.TRIANGLES, 0, st.ball.n);
    }
    p3Edge(gl, man, a.view, MATCH3D.edge/a.px);
  }
  gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null);
  let to = M3.sheet, g = M3.sg;
  if (alone) { to = document.createElement('canvas'); to.width = all[0].at.w; to.height = all[0].at.h; to.getContext('2d').drawImage(cv, 0, 0, to.width, to.height, 0, 0, to.width, to.height); }
  else { if (!to) { to = M3.sheet = document.createElement('canvas'); to.width = to.height = M3_SHEET; g = M3.sg = to.getContext('2d'); g.globalCompositeOperation = 'copy'; } g.drawImage(cv, 0, 0); }   // copy: over what was there, with nothing to clear first
  for (const a of all) { const c = a.at; a.m.cell = { cv:to, x:alone ? 0 : c.x, y:alone ? 0 : c.y, w:c.w, h:c.h, wide:c.wide, tall:c.tall, ox:c.wide/2, oy:c.tall - c.foot, low:c.low }; }
  M3.made++;
}

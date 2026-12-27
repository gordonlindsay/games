/* ---------- the match's players in 3D (27 Dec 2026) ----------
   The owner, of samples beside the pictures of before: "Build the sturdier ones"; and "any modern phone is ok so no need to ... build an inferior low
   grade version". So there is one of it. The players of a match are the 3D replay's own people (src/people-3d.js), in its own finish, drawn as they are
   needed: in open play and at a ruck in Low, Mid, High and Side, and in every view at a scrum, a lineout, a maul and a kick at goal.
   How: a player is asked for by the same clip and frame as before (artPose, src/render-art.js). What was asked for in one frame is drawn together at
   the start of the next, each in a cell of one WebGL picture, copied once to a plain canvas; the match then lays the cells down in its own order, so
   that the rings, the ball and the posts keep their places. A pose is one frame old, which nobody can see; where a player stands is this frame's.
   The pictures of before are what shows until the people's file is in, with no WebGL 2, or if the graphics fail; and still in the Skill Games, behind
   the menus and with more than sixteen on the pitch. MATCH3D={"on":false} is the game before it.
   Drawing only: no random number, player or clock of the match is touched. */
const MATCH3D = { on:true, size:1.08, wide:1.1, edge:0.6, ball:1.35, gap:12, far:44 };   // size, wide: larger and broader than the replay's, to read from the high camera. edge: pixels of dark round them. gap: milliseconds between two drawings, so about sixty a second at most. far: under this many dots to a metre nobody can see a player's shadow on himself, and none is drawn
// MATCH3D_TUNE
const M3_SHEET = 1024, M3_SHARP = 1.3, M3_TILE = 0.21;      // the picture's side; dots drawn for each shown; a player's part of the shadow map
const M3 = { M:null, live:false, asked:[], sheets:{ pitch:null, cut:null }, made:0, at:0, tick:0, now:0, last:0, broken:false, again:0, shade:null };
const M3_LOW = new Set(['tackle', 'fall', 'lying', 'getup', 'bind', 'land', 'place']), M3_RUN = new Set(['run', 'sprint', 'carry', 'idle', 'carryidle']);

/* ---------- may it, and does it ---------- */
const m3Fine = () => (r3Fine() && R3.stage?.fine ? R3.stage.fine : null);
const m3Can = () => MATCH3D.on && !M3.broken && !practice && !M.demo && P3.on && !!R3.gl && R3.stage?.match === M && p3Has(R3.gl, !!m3Fine()) && !!(m3Fine()?.P.set || R3.stage.programs.set) && s3Can();
// Two lots of them: on the pitch, and in a set piece's or a kick's own picture (cut) over it. A lot keeps still while nothing of it moves or a 3D scene has the graphics
const m3Held = lot => !!M.paused || s3Busy() || (lot === 'pitch' && (!!M.cut || dayWatching()));
/* Once a frame, before any player is drawn: draw what the last frame asked for */
function m3Frame() {
  if (M3.M !== M) { M3.M = M; M3.live = false; M3.asked.length = 0; M3.again = 0; }
  const now = performance.now(); M3.now += clamp((now - M3.last)/1000, 0, 0.05); M3.last = now;
  if (MATCH3D.on && !R3.gl && M.phase !== 'play' && S3.warm === M && !S3.steps && M3.again < 3 && s3Can()) { M3.again++; S3.warm = null; }   // the phone took the 3D memory back while the game was away: made again in the quiet
  if (!m3Can()) { M3.live = false; M3.asked.length = 0; return; }
  if (!M3.live) { if (M.phase === 'play') { M3.asked.length = 0; return; } M3.live = true; }   // nobody changes his body in the middle of play
  if (s3Busy() || !M3.asked.length) { M3.asked.length = 0; return; }
  if (now - M3.at < MATCH3D.gap) { M3.asked.length = 0; return; }
  M3.at = now; M3.tick++; const all = M3.asked.splice(0);
  for (const lot of ['pitch', 'cut']) { const some = all.filter(a => a.lot === lot); if (some.length) m3Try(some, lot); }
}
function m3Try(some, lot) {
  try { m3Make(some, lot); } catch (e) { if (R3.gl && !R3.gl.isContextLost()) { M3.broken = true; if (typeof console !== 'undefined') console.warn('match in 3D:', e.message); } M3.live = false; }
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
      { hip:[0, 0, hz - 0.03], lean:-0.05, bend:-0.04, head:[0.42, 0, 0], foot:[[hx*1.4, 0.10, A, 0], [-hx*1.4, -0.10, A, -0.2]], hand:both([0.17, 0.26, z0 + 0.46]), elbow:both([0.9, -0.2, -0.4]) },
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
  if (clip === 'run' || clip === 'sprint' || clip === 'carry') {   // between two strides both boots are off the ground, and from high up that reads as floating: the lower one reaches down
    const low = Math.min(q[14], q[18]), d = Math.max(0, low - R3_ANKLE - 0.03)*0.9; for (const i of [14, 18]) q[i] -= d*Math.exp((low - q[i])/0.12);
  }
  if (arm) { const S = s3Clips(B); q = r3Mix(m3Blank(), q, (arm > 0 ? S.fend : S.fendFlip)[0], 1, 0.1); }
  return flip ? r3Mirror(q) : Float32Array.from(q);
}

/* ---------- asking for a player, and laying him down ---------- */
const m3Own = s => s.m3 ||= { ph:null, dist:0, yaw:null, key:'', q:null, from:null, t0:0, at:-9, cell:null };
const m3Cell = m => { const c = m.cell; return c && (c.lot ? c.no === M3.sheets[c.lot].no : M3.tick - c.tick < 3 || m3Held(c.of)) ? c : null; };   // his picture, unless its place on the sheet is another's by now
function m3Ask(lot, p, s, a) {                              // a: clip, frame, yaw, ph, v, flip, hand, ball, px, tilt. Answers his cell
  const m = m3Own(s);
  if (!m3Held(lot)) {
    const dt = M3.now - m.at; if (dt > 0.4) { m.q = m.from = m.yaw = null; m.key = ''; } m.at = M3.now;   // away a while: he starts afresh
    m.yaw = m.yaw == null ? a.yaw : m.yaw + r3Wrap(a.yaw - m.yaw)*(RM ? 1 : 1 - Math.exp(-dt*16)); m.ph = a.ph;
    const ask = { hand:0, ...a, lot, p, m, key:a.clip + (M3_RUN.has(a.clip) ? '' : a.frame) + !!a.flip + (a.hand || 0), wear:s.wearShot ?? kitWear(p) }; M3.asked.push(ask);
    if (!m3Cell(m)) m3Try([ask], null);                     // his first picture: now, and on his own
  }
  return m3Cell(m);
}
function m3Lay(c, x, y, k, ang, wide = MATCH3D.wide) { ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang); ctx.scale(wide, 1); ctx.drawImage(c.cv, c.x, c.y, c.w, c.h, -c.ox*k, -c.oy*k, c.wide*k, c.tall*k); ctx.restore(); }
/* As artDraw, for a player of open play or a ruck: false when the pictures of before should draw him. ball: he has it */
function m3Draw(cam, at, p, s, kk, sc, ang, pose, ball) {
  if (!M3.live || M3.M !== M) return false;
  const m = m3Own(s), k = kk*sc*MATCH3D.size, flat = bvFlat(cam, s.z); let c;
  if (m3Held('pitch')) c = m3Cell(m);
  else {
    const sp = hyp(p.vx, p.vy), clip = pose.clip, runs = M3_RUN.has(clip), arm = ball ? runHand(p) : null, h = hyp(p.fx, p.fy) || 1;
    // which way he faces: his own line when he runs, as near as the eight ways when the clip has turned him to something
    const yaw = runs ? Math.atan2((p.fx*cam.r.x + p.fy*cam.r.y)/h, (p.fx*cam.u.x + p.fy*cam.u.y)/h) : (s.d8 || 0)*45*D2R;
    const v = clip === 'sprint' ? 8.2 : clamp(sp, 1, 7.8), len = r3Gait(v).length*sc*MATCH3D.size, moved = s.dist - (m.ph == null ? s.dist : m.dist), back = sp > 0.5 && (p.vx*p.fx + p.vy*p.fy)/(h*sp) < -0.3; m.dist = s.dist;
    let hand = 0; if (arm) hand = Math.sin(r3Wrap(Math.atan2(Math.sin(arm.a)*cam.r.y + Math.cos(arm.a)*cam.r.x, Math.cos(arm.a)*cam.u.x + Math.sin(arm.a)*cam.u.y) - (m.yaw ?? yaw))) >= 0 ? 1 : -1;
    c = m3Ask('pitch', p, s, { clip, frame:pose.frame, yaw, ph:((m.ph ?? artStrideStart(p)) + (back ? -moved : moved)/len + 1000)%1, v, flip:pose.mirror && ART.man.clips[clip].dirs.length === 8, hand, ball, px:k*V.dpr, tilt:flat });
  }
  if (!c) return false;
  const x = Math.abs(Math.sin(m.yaw)), w = (c.low ? 0.55 + 0.45*x : 0.46)*k, y = (c.low ? 0.85 - 0.30*x : 0.42)*k*flat;
  const tx = at.sx + c.tread*Math.sin(m.yaw)*k, ty = at.sy - c.tread*Math.cos(m.yaw)*k*flat; ctx.drawImage(m3Shade(), tx - w, ty - y, 2*w, 2*y);   // his shadow is under the boot that bears him
  m3Lay(c, at.sx, at.sy, k, ang); return true;
}
/* A player in a set piece's or a kick's picture, his feet at x, y and k pixels to a metre. a as m3Ask's, and ang. The caller lays his shadow */
function m3Figure(p, s, x, y, k, a) {
  if (!M3.live || M3.M !== M) return false;
  k *= MATCH3D.size; const c = m3Ask('cut', p, s, { v:4, ph:0.12, ...a, px:k*V.dpr }); if (!c) return false;
  m3Lay(c, x, y, k, a.ang); return true;
}
/* Where the ball is in his hands, from his feet: metres across the screen and down it. Null when the pictures of before draw him */
function m3Hands(p, a) {
  if (!M3.live || M3.M !== M) return null;
  const look = lookOf(p), B = r3Body(artBuild(look.b), look.g), b = r3Solve(m3Pose(B, a.clip, a.frame, a.ph ?? 0.12, a.v ?? 4, a.flip), B).ball, c = Math.cos(a.yaw), s = Math.sin(a.yaw), l = a.ang || 0, x = (b[0]*c*look.b/B.b + b[1]*s)*MATCH3D.wide, y = -(b[2] + a.tilt*(b[1]*c - b[0]*s));
  return { x:(x*Math.cos(l) - y*Math.sin(l))*MATCH3D.size, y:(x*Math.sin(l) + y*Math.cos(l))*MATCH3D.size };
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
  if (a.key !== m.key) { m.from = m.q; m.key = a.key; m.t0 = M3.now; }   // a change of movement goes over into it, and does not jump
  const u = m.from && !RM ? clamp((M3.now - m.t0)/0.11, 0, 1) : 1;
  if (u < 1) q = Float32Array.from(r3Mix(m3Blank(), m.from, q, r3Smooth(u))); else m.from = null;
  m.q = Float32Array.from(q);
  { const low = Math.min(q[14], q[18]), a1 = Math.exp((low - q[14])/0.08), b1 = Math.exp((low - q[18])/0.08); a.tread = M3_LOW.has(a.clip) ? 0 : 0.8*(q[13]*a1 + q[17]*b1)/(a1 + b1); }   // how far ahead of him the boot that bears him is
  const man = r3Stand({ x:0, y:0, yaw:m.yaw, bank:0, speed:a.v, carry:a.ball ? 1 : 0, down:0, lift:0, solid:true, q, body:B, sc:1, wide:look.b/B.b, track:{ i:M.players.indexOf(p), p, look, sc:1 } });
  if (a.hand > 0) s3Tuck(man, 'L', 1);                      // the hand out is the one the ball was under
  man.near = 0.999; return man;                             // just short of whole: his hair is then cut clean at its edge, and not thinned
}
/* The ball he carries: a size up, and from behind out past his hip and before him, or his back would hide it from whoever is running him */
function m3Ball(man, yaw, hand, cut) {
  const away = cut ? 0 : r3Smooth((Math.cos(yaw) - 0.25)/0.45), side = hand > 0 ? -1 : 1, R = [-Math.sin(man.yaw), 0, Math.cos(man.yaw)], out = cut ? 0 : 0.05 + 0.17*away, o = r3BallModel([man.hold[0] + side*R[0]*out, man.hold[1] + 0.03*away, man.hold[2] + side*R[2]*out], man.axis, 0);
  for (let i = 0; i < 12; i++) o[i] *= cut ? 1.1 : MATCH3D.ball; return { model:o, near:0.6*away };
}
function m3Make(all, lot) {                                 // lot: which sheet they are for; null, one player on a canvas of his own
  const gl = R3.gl, st = R3.stage, fine = m3Fine(), alone = !lot, wx = matchConditions(), grade = LOOK3D.grade ? R3_GRADES[wx] || R3_GRADES.day : { sat:1, tint:[1, 1, 1], punch:0 }, sky = R3_SKIES[matchConditions()] || R3_SKIES.day, cv = R3.canvas; if (!gl || gl.isContextLost()) return;
  if (cv.width !== M3_SHEET || cv.height !== M3_SHEET) { cv.width = cv.height = M3_SHEET; }
  all = all.slice(0, 24).sort((a, b) => b.px*m3Size(b.clip).tall - a.px*m3Size(a.clip).tall); m3Places(all, M3_SHARP);
  const set = (pr, n, kind, ...v) => { const at = pr.at[n]; if (at !== undefined && at !== null) gl[kind](at, ...v); }, bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
  const sun = r3Unit([-0.42, 0.86, 0.34]), over = r3Times(r3Box(2.1, 2.1, 5, 40), r3Look([sun[0]*20, 0.9 + sun[1]*20, sun[2]*20], [0, 0.9, 0]).m);   // over the lens's left shoulder, whatever way he runs
  for (const [i, a] of all.entries()) {
    a.man = m3Stand(a); a.lit = i < 16 && a.px >= MATCH3D.far; const x = -0.63 + 2*M3_TILE*(i%4), y = -0.63 + 2*M3_TILE*Math.floor(i/4);
    a.sunM = r3Times([M3_TILE, 0, 0, 0, 0, M3_TILE, 0, 0, 0, 0, 1, 0, x, y, 0, 1], over); a.tile = [i%4, Math.floor(i/4)];
    // the match's own camera: upright, and the ground squashed. The x of the man's space goes away from it, and y is up
    const { wide, tall, foot } = a.at, Y = 2/tall, t = a.tilt; a.view = new Float32Array([0, Y*t, 0.12, 0, 0, Y, -0.12*t, 0, 2/wide, 0, 0, 0, 0, -1 + 2*foot/tall, 0, 1]);
  }
  gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL); gl.enable(gl.SCISSOR_TEST); bind(0, null);
  // each man's shadow on himself, in his own part of the one map
  gl.bindFramebuffer(gl.FRAMEBUFFER, st.shadowTo); gl.viewport(0, 0, R3_SHADOW, R3_SHADOW); gl.scissor(0, 0, R3_SHADOW, R3_SHADOW); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3);
  for (const a of all) if (a.lit) { const n = R3_SHADOW*M3_TILE, x0 = R3_SHADOW*(0.5 - 2*M3_TILE); gl.scissor(Math.ceil(x0 + a.tile[0]*n), Math.ceil(x0 + a.tile[1]*n), Math.floor(n) - 1, Math.floor(n) - 1); if (a.lit) p3Man(gl, a.man, a.sunM, null, {}); }
  gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.scissor(0, 0, M3_SHEET, M3_SHEET); gl.colorMask(true, true, true, true); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  bind(0, st.shadow); bind(3, st.kit); bind(4, st.num); if (fine) { bind(R3_UNIT.noise, fine.noise); bind(R3_UNIT.bump, fine.bump); }
  const wetter = matchConditions() === 'rain' ? 0.8 : 0.5;
  for (const a of all) {
    const c = a.at, y = M3_SHEET - c.y - c.h, man = a.man; gl.viewport(c.x, y, c.w, c.h); gl.scissor(c.x, y, c.w, c.h);
    const light = pr => { set(pr, 'uEye', 'uniform3fv', [-60, 60*a.tilt, 0]); set(pr, 'uSun', 'uniform3fv', sun); set(pr, 'uSunC', 'uniform3fv', sky.sun); set(pr, 'uSky', 'uniform3fv', sky.sky.map(v => v*1.15)); set(pr, 'uBounce', 'uniform3fv', sky.bounce); set(pr, 'uFogC', 'uniform3fv', [0, 0, 0]); set(pr, 'uFog', 'uniform1f', 0); set(pr, 'uShade', 'uniform1f', a.lit ? sky.shade : 0); set(pr, 'uSunM', 'uniformMatrix4fv', false, a.sunM); set(pr, 'uShadow', 'uniform1i', 0);
      if (fine) { set(pr, 'uNoise', 'uniform1i', R3_UNIT.noise); set(pr, 'uBump', 'uniform1i', R3_UNIT.bump); set(pr, 'uTint', 'uniform3fv', grade.tint); set(pr, 'uPunch', 'uniform2f', grade.sat, grade.punch); set(pr, 'uRain', 'uniform1f', wx === 'rain' ? 1 : 0); set(pr, 'uThru', 'uniform3fv', r3Unit([sun[0], -0.15, sun[2]])); set(pr, 'uDew', 'uniform1f', 0); set(pr, 'uTime', 'uniform1f', 1); } };
    p3Man(gl, man, a.view, light, {}, st.men[man.track.i], { mud:(a.wear & 7)/5*wetter, wet:(a.wear >> 3)/2, rim:sky.rim*1.5, fine:!!fine });
    if (a.ball) {
      const pr = fine?.P.set || st.programs.set, b = m3Ball(man, a.m.yaw, a.hand, a.lot === 'cut'), view = Float32Array.from(a.view); view[14] -= 0.12*b.near; gl.useProgram(pr.p); set(pr, 'uView', 'uniformMatrix4fv', false, view); light(pr); bind(1, st.set); set(pr, 'uSet', 'uniform1i', 1);
      set(pr, 'uStand', 'uniform3fv', sky.stand); set(pr, 'uShade', 'uniform1f', 0); set(pr, 'uGloss', 'uniform1f', 0.22); set(pr, 'uModel', 'uniformMatrix4fv', false, b.model); gl.bindVertexArray(st.ball.vao); gl.drawArrays(gl.TRIANGLES, 0, st.ball.n);
    }
    p3Edge(gl, man, a.view, MATCH3D.edge/a.px);
  }
  gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null);
  let sheet = null, to;
  if (alone) { to = document.createElement('canvas'); to.width = all[0].at.w; to.height = all[0].at.h; to.getContext('2d').drawImage(cv, 0, 0, to.width, to.height, 0, 0, to.width, to.height); }
  else {
    sheet = M3.sheets[lot]; if (!sheet) { const c = document.createElement('canvas'); c.width = c.height = M3_SHEET; sheet = M3.sheets[lot] = { cv:c, g:c.getContext('2d'), no:0 }; sheet.g.globalCompositeOperation = 'copy'; }   // copy: over what was there, with nothing to clear first
    sheet.no++; sheet.g.drawImage(cv, 0, 0); to = sheet.cv;
  }
  for (const a of all) { const c = a.at; a.m.cell = { cv:to, lot, of:a.lot, no:sheet ? sheet.no : 0, tick:M3.tick, x:alone ? 0 : c.x, y:alone ? 0 : c.y, w:c.w, h:c.h, wide:c.wide, tall:c.tall, ox:c.wide/2, oy:c.tall - c.foot, low:c.low, tread:a.tread }; }
  M3.made++;
}

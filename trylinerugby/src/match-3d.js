/* ---------- the match's players in 3D (27 Dec 2026) ----------
   The owner, of samples beside the pictures of before: "Build the sturdier ones"; and "any modern phone is ok so no need to ... build an inferior low
   grade version". So there is one of it. The players of a match are the 3D replay's own people (src/people-3d.js), in its own finish, drawn as they are
   needed: in open play and at a ruck in every view (Top's way of laying them is topCam, src/render-match.js), and in every view at a scrum, a lineout, a maul and a kick at goal.
   How: a player is asked for by the same clip and frame as before (artPose, src/render-art.js). What was asked for in one frame is drawn together at
   the start of the next, each in a cell of one WebGL picture, copied once to a plain canvas; the match then lays the cells down in its own order, so
   that the rings, the ball and the posts keep their places. A pose is one frame old, which nobody can see; where a player stands is this frame's.
   The Skill Games have them too (src/render-drill.js): there the ready card is the quiet, and a game's next go takes what the last one made.
   The pictures of before are what shows until the people's file is in, with no WebGL 2, or if the graphics fail (in Top those are the figures seen from above); and still behind the menus and with
   more than sixteen on the pitch. MATCH3D={"on":false} is the game before it.
   Drawing only: no random number, player or clock of the match is touched. */
const MATCH3D = { on:true, size:1.08, wide:1.1, edge:0.6, ball:1.35, rim:0.9, least:5, gap:12, far:44, turn:{ 1:[36, 44], '-1':[45, 50] } };   // size, wide: larger and broader than the replay's, to read from the high camera. edge: pixels of dark round them. gap: milliseconds between two drawings, so about sixty a second at most. far: under this many dots to a metre nobody can see a player's shadow on himself, and none is drawn
// MATCH3D_TUNE
const M3_EASE = 30;                                         // how fast one movement gives way to the next: a thirtieth of a second takes two thirds of it
const M3_SHEET = 1024, M3_SHARP = 1.3, M3_TILE = 0.21;      // the picture's side; dots drawn for each shown; a player's part of the shadow map
const M3 = { M:null, live:false, asked:[], sheets:{ pitch:null, cut:null }, made:0, at:0, tick:0, now:0, last:0, broken:false, again:0, shade:null, view:'', redo:0, dress:new WeakMap(), first:null, gather:null };
const M3_LOW = new Set(['tackle', 'fall', 'lying', 'getup', 'bind', 'land', 'place']), M3_RUN = new Set(['run', 'sprint', 'carry', 'hold', 'idle', 'carryidle']);   // hold: running with it in both hands (Ball Back, src/training.js)

/* ---------- may it, and does it ---------- */
// Its own say, and not the close-ups': one of those can go to a cheaper finish, the men of before or 2D when it is slow (R3.plain, P3.slow, R3.tired), and the match stays as it is. Only a driver that refuses the full finish (R3.refused) takes it from both
const m3Full = () => LOOK3D.on && !R3.refused, m3Fine = () => (m3Full() && R3.stage?.fine && p3Has(R3.gl, true) ? R3.stage.fine : null);
const m3May = () => MATCH3D.on && !M3.broken && SCENE3D.on && REPLAY3D.on && PEOPLE3D.on && (!R3.off || R3.tired) && !!M && (!!dayCurrent() || !!practice) && M.players.length <= 16;
const m3Keeps = () => m3May() && !!R3.gl && P3.gl?.gl === R3.gl;   // it needs the graphics, though a close-up has given up on them
const m3As = f => { const was = P3.on; P3.on = true; try { return f(); } finally { P3.on = was; } };   // the new people's bodies and strides, whoever the close-ups show
function* m3Fit() {                                         // after the close-ups' own things (s3Warm): whatever of the match's they did without
  if (!m3May() || P3.state !== 'ready' || !R3.gl || R3.stage?.match !== M) return;
  if (m3Full() && !R3.stage.fine) yield* r3Fit(R3.stage, true);
  if (P3.gl?.gl !== R3.gl) yield* p3Steps(R3.gl);
  if (!p3Has(R3.gl, m3Full())) yield* p3Fit(R3.gl, m3Full());
  if (!practice || M3.first === R3.gl || !M.players.length) return;
  // the first picture of all is the slow one: the graphics finish their programs in it. Here, and not in a Skill Game's play (a match has s3WarmMen's)
  yield; if (M3.first === R3.gl) return;                    // the card has drawn them meanwhile, and that was it
  const m = m3Own({}); m.yaw = 0; m3As(() => m3Make([{ lot:'cut', p:M.players[0], m, key:'idle', wear:0, clip:'idle', frame:0, yaw:0, ph:0.12, v:4, px:60, tilt:0.24, ball:true, one:true, hand:0 }], null));
}
// The quiet, when players may be made and may come in: a match's stops; and in a Skill Game its card, Watch How, and the first moment of a go, or of a
// round where a game counts each from nought, if all is made and drawn once already. Play pressed sooner: the pictures of before for that go
const m3Quiet = () => (practice ? practice.ready || practice.done || !!practice.demo || !!M.paused || (practice.elapsed < 1.5 && M3.first === R3.gl && !!R3.gl && S3.warm === M && !S3.steps) : M.phase !== 'play');
const m3Can = () => MATCH3D.on && !M3.broken && !M.demo && P3.state === 'ready' && !!R3.gl && R3.stage?.match === M && p3Has(R3.gl, !!m3Fine()) && !!(m3Fine()?.P.set || R3.stage.programs.set) && m3May();
// Two lots of them: on the pitch, and in a set piece's or a kick's own picture (cut) over it. A lot keeps still while nothing of it moves or a 3D scene has the graphics
const m3Held = lot => (!!M.paused && !M3.redo) || s3Busy() || (lot === 'pitch' && (!!M.cut || dayWatching()));
// Not here yet, but on their way: the opening waits for them (matchdayFrame). Not with no WebGL 2, nor when their file or their making has failed
const m3Soon = () => m3May() && !m3Can() && typeof WebGL2RenderingContext !== 'undefined' && !(S3.warm === M && !S3.steps) && !(P3.tried && P3.state === 'idle');
/* Once a frame, before any player is drawn: draw what the last frame asked for */
function m3Frame() {
  if (M3.M !== M) { M3.M = M; M3.live = false; M3.asked.length = 0; M3.again = 0; }
  const view = settings.cam + 'x' + V.W + 'x' + V.H + 'x' + V.dpr; if (view !== M3.view) { M3.view = view; M3.redo = 12; } else if (M3.redo) M3.redo--;   // the camera changed on the pause card, say: he is drawn again for it, though nothing moves
  const now = performance.now(); M3.now += clamp((now - M3.last)/1000, 0, 0.05); M3.last = now;
  if (practice && R3.stage?.drill && R3.stage.match !== M && R3.gl && P3.state === 'ready' && m3May()) r3Stage({ weather:'day' });   // another go, or the next game: the same ground and kits, and only the players are new
  if (MATCH3D.on && !R3.gl && m3Quiet() && S3.warm === M && !S3.steps && M3.again < 3 && m3May()) { M3.again++; S3.warm = null; }   // the phone took the 3D memory back while the game was away: made again in the quiet
  if (!m3Can()) { M3.live = false; M3.asked.length = 0; return; }
  if (!M3.live) { if (!m3Quiet()) { M3.asked.length = 0; return; } M3.live = true; }   // nobody changes his body in the middle of play
  if (s3Busy() || !M3.asked.length) { M3.asked.length = 0; return; }
  if (now - M3.at < MATCH3D.gap) { M3.asked.length = 0; return; }
  M3.at = now; M3.tick++; const all = M3.asked.splice(0);
  for (const lot of ['pitch', 'cut']) { const some = all.filter(a => a.lot === lot); if (some.length) m3Try(some, lot); }
}
function m3Try(some, lot) {
  try { m3As(() => m3Make(some, lot)); } catch (e) { if (R3.gl && !R3.gl.isContextLost()) { M3.broken = true; if (typeof console !== 'undefined') console.warn('match in 3D:', e.message); } M3.live = false; }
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
function m3Pose(B, clip, frame, ph, v, flip, arm = 0, aim = null) {
  const C = r3Clips(B), own = m3Clips(B)[clip], keys = own || C[clip]; let q;
  if (clip === 'carry' || clip === 'hold' || clip === 'carryidle') {           // his legs at his own pace; the ball always under the arm he runs with, or square in both hands when he stands
    if (flip) ph += 0.5;                                    // the ball in the other arm, and the same leg forward
    q = r3Stride(m3Blank(), B, ph, r3Gait(clip === 'carryidle' ? 0.9 : v), 1, 0);
    if (clip === 'hold') q = r3Mix(m3Blank(), q, r3Stride(m3Blank(), B, 0.12, r3Gait(0.9), 1, 0), 1, 0);
    else if (clip === 'carry') q = r3Mix(m3Blank(), q, r3Stride(m3Blank(), B, ph, r3Gait(Math.max(5.6, v)), 1, 0), 1, 0);
    else for (const i of [12, 13, 14, 15, 16, 17, 18, 19]) q[i] = C.idle[0][i];
  } else if (clip === 'run' || clip === 'sprint') q = r3Stride(m3Blank(), B, ph, r3Gait(v), 0, 0);
  else q = keys ? keys[Math.min(keys.length - 1, frame)] : C.idle[0];
  if (clip === 'run' || clip === 'sprint' || clip === 'carry' || clip === 'hold') {   // between two strides both boots are off the ground, and from high up that reads as floating: the lower one reaches down
    const low = Math.min(q[14], q[18]), d = Math.max(0, low - R3_ANKLE - 0.03)*0.9; for (const i of [14, 18]) q[i] -= d*Math.exp((low - q[i])/0.12);
  }
  if (arm) {
    const S = s3Clips(B); q = r3Mix(m3Blank(), q, (arm > 0 ? S.fend : S.fendFlip)[0], 1, 0.1);
    // held out along the line to the man it is for, from the shoulder, and never so straight ahead that his own back hides it (runHand)
    const w = arm*clamp(aim == null ? 0.75 : Math.abs(aim), 0.7, 2) + q[6], h = arm > 0 ? 20 : 27; q[h] = arm*B.sx + 0.60*Math.sin(w); q[h+1] = 0.60*Math.cos(w); q[h+2] = R3_SHOULDER - 1.18 - 0.03;
  }
  return flip ? r3Mirror(q) : Float32Array.from(q);
}

/* ---------- asking for a player, and laying him down ---------- */
const m3Own = s => s.m3 ||= { ph:null, dist:0, yaw:null, key:'', q:null, off:null, left:null, side:false, arm:0, to:null, hoist:0, ahead:0, out:0, front:false, one:null, slip:[0, 0, 0], slipAt:-9, seat:null, owed:0, at:-9, cell:null };
const m3Cell = m => { const c = m.cell; return c && (c.lot ? c.no === M3.sheets[c.lot].no : M3.tick - c.tick < 3 || m3Held(c.of)) ? c : null; };   // his picture, unless its place on the sheet is another's by now
function m3Ask(lot, p, s, a) {                              // a: clip, frame, yaw, ph, v, flip, hand, ball, px, tilt. Answers his cell
  const m = m3Own(s);
  const held = m3Held(lot); if (!held || !m3Cell(m)) {     // held, and never seen till now: the one picture of him
    const dt = M3.now - m.at; if (dt > 0.4) { m.q = m.off = m.yaw = m.left = m.to = null; m.key = ''; } m.at = M3.now;   // away a while: he starts afresh
    m.yaw = m.yaw == null ? a.yaw : m.yaw + r3Wrap(a.yaw - m.yaw)*(RM || M.paused ? 1 : 1 - Math.exp(-dt*16)); m.owed = Math.min(1, m.owed + dt); m.ph = a.ph; 
    { const go = v => (m.key ? 1 - Math.exp(-dt*v) : 1), h = a.hoist || 0, f = +!!a.front; m.hoist += (h - m.hoist)*go(24); m.ahead = a.hand && a.hand === m.out ? m.ahead + clamp(f - m.ahead, -dt*5, dt*5) : f; m.out = a.hand || 0; }   // Reduced Motion too: a ball that jumps is more motion, not less
    const ask = { hand:0, ...a, lot, p, m, key:a.clip + (M3_RUN.has(a.clip) ? '' : a.frame) + !!a.flip + (a.hand || 0), wear:s.wearShot ?? kitWear(p) }; if (!held && !M3.gather) M3.asked.push(ask);
    if (!m3Cell(m) || m.cell.ball !== !!ask.ball) { if (M3.gather) { M3.gather.push(ask); return null; } m3Try([ask], null); }   // his first picture, or the ball come to him or gone this very frame: now, and on his own
  }
  return m3Cell(m);
}
function m3Lay(c, x, y, k, ang, wide = MATCH3D.wide) { ctx.save(); ctx.translate(x, y); if (ang) ctx.rotate(ang); ctx.scale(wide, 1); ctx.drawImage(c.cv, c.x, c.y, c.w, c.h, -c.ox*k, -c.oy*k, c.wide*k, c.tall*k); ctx.restore(); }
/* As artDraw, for a player of open play or a ruck: false when the pictures of before should draw him. ball: he has it */
function m3Draw(cam, at, p, s, kk, sc, ang, pose, ball) { return M3.live && M3.M === M && m3As(() => m3Open(cam, at, p, s, kk, sc, ang, pose, ball)); }
/* Whether a man bound on to him is in the way of the lens, 0 to 1: the ball then goes up his chest, over the tackler's back, or it would be lost behind him */
function m3Hoist(cam, p) {
  const k = p.bind; if (!k || k.c !== p) return 0;
  return Math.max(0, ...[k.q, k.q2].map(q => (q && q.bindOff ? r3Smooth((-(q.bindOff.x*cam.u.x + q.bindOff.y*cam.u.y)/0.7 + 0.35)/0.45) : 0)));   // one level with him counts: he leans across
}
function m3Open(cam, at, p, s, kk, sc, ang, pose, ball) {
  const m = m3Own(s), k = kk*sc*MATCH3D.size, flat = bvFlat(cam, s.z); let c;
  if (m3Held('pitch') && (c = m3Cell(m))) { /* as he was. One not seen till now is drawn, once: under a close-up, and as a set piece or a kick slides away */ }
  else {
    const sp = hyp(p.vx, p.vy), clip = pose.clip, runs = M3_RUN.has(clip), arm = ball ? runHand(p) : null, h = hyp(p.fx, p.fy) || 1;
    // which way he faces: his own line when he runs, as near as the eight ways when the clip has turned him to something
    const yaw = runs ? Math.atan2((p.fx*cam.r.x + p.fy*cam.r.y)/h, (p.fx*cam.u.x + p.fy*cam.u.y)/h) : (s.d8 || 0)*45*D2R;
    const v = clip === 'sprint' ? 8.2 : clamp(sp, 1, 7.8), len = r3Gait(v).length*sc*MATCH3D.size, moved = s.dist - (m.ph == null ? s.dist : m.dist), back = sp > 0.5 && (p.vx*p.fx + p.vy*p.fy)/(h*sp) < -0.3; m.dist = s.dist;
    let hand = 0, aim = null; if (arm) { aim = r3Wrap(Math.atan2(Math.sin(arm.a)*cam.r.y + Math.cos(arm.a)*cam.r.x, Math.cos(arm.a)*cam.u.x + Math.sin(arm.a)*cam.u.y) - (m.yaw ?? yaw)); hand = m.arm && Math.abs(Math.sin(aim)) < 0.4 ? m.arm : Math.sin(aim) >= 0 ? 1 : -1; if (Math.sin(aim)*hand < 0) aim = hand*(Math.cos(aim) > 0 ? 0 : Math.PI); }
    // a hand out, and the ball under the far arm: seen beside him or before him, never between the two, where his back is. One or the other from when the arm goes out, and changed only when it would be lost
    if (hand) { const x = Math.asin(Math.abs(Math.sin(m.yaw ?? yaw)))/D2R, [lo, hi] = MATCH3D.turn[hand]; m.front = m.arm !== hand ? x > (lo + hi)/2 : x > (m.front ? lo : hi); }
    m.arm = hand;
    // the ball goes under the arm nearer the lens, or his back would hide it: the left when he runs to the left of the picture. Well past straight before it changes, so that it does not go to and fro
    if (clip !== 'kick' || !m.key) { const x = Math.sin(m.yaw ?? yaw); if (x < -0.34) m.side = true; else if (x > -0.1) m.side = false; }   // held through a goose step, or he would change legs in the middle of it
    const one = clip === 'carry' || clip === 'kick' || !!hand, tuck = !!ball && (hand ? hand > 0 : one && m.side);   // never in the hand held out, standing in a tackle or not
    c = m3Ask('pitch', p, s, { clip, frame:pose.frame, yaw, ph:((m.ph ?? artStrideStart(p)) + (back ? -moved : moved)/len + 1000)%1, v, flip:clip === 'carry' ? tuck && !hand : (pose.mirror && ART.man.clips[clip].dirs.length === 8) || (clip === 'kick' && tuck && !hand), hand, aim, tuck, ball, one, side:m.side, front:!!hand && m.front, hoist:ball ? m3Hoist(cam, p) : 0, px:k*V.dpr, tilt:flat });
  }
  if (!c) return false;
  const x = Math.abs(Math.sin(m.yaw)), w = (c.low ? 0.55 + 0.45*x : 0.46)*k, y = (c.low ? 0.85 - 0.30*x : 0.42)*k*flat;
  const tx = at.sx + c.tread*Math.sin(m.yaw)*k, ty = at.sy - c.tread*Math.cos(m.yaw)*k*flat; ctx.drawImage(m3Shade(), tx - w, ty - y, 2*w, 2*y);   // his shadow is under the boot that bears him
  m3Lay(c, at.sx, at.sy, k, ang); return true;
}
/* A player in a set piece's or a kick's picture, his feet at x, y and k pixels to a metre. a as m3Ask's, and ang. The caller lays his shadow */
function m3Figure(p, s, x, y, k, a) {
  if (!M3.live || M3.M !== M) return false;
  k *= MATCH3D.size; const c = m3As(() => m3Ask('cut', p, s, { v:4, ph:0.12, ...a, px:k*V.dpr })); if (!c) return false;
  m3Lay(c, x, y, k, a.ang); return true;
}
/* Several seen for the first time in one frame, as a pack in Driving is: made in one picture, not one after another. draw: what lays them, which lays nothing this once */
function m3Together(draw) { if (!M3.live || M3.M !== M) return; const all = M3.gather = []; try { draw(); } finally { M3.gather = null; } if (all.length > 1) m3Try(all, 'cut'); }
/* The carrier at a ruck: where his hands are in the picture of him that is about to be laid, and how far the ball still has to go to its mark. Null when the pictures of before draw him */
function m3Presents(s, toGo) {
  if (!M3.live || M3.M !== M || !s.m3) return null;
  const m = s.m3, c = m3Cell(m); if (!c || !c.hold) return null;
  const dt = clamp(M3.now - (m.toAt ?? -9), 0, 1); m.toAt = M3.now; m.to = m.to == null || RM || dt > 0.4 ? toGo : toGo + (m.to - toGo)*Math.exp(-dt*M3_EASE);
  return { hold:c.hold, tilt:c.tilt, toGo:m.to };
}
/* Where the ball is in his hands, from his feet: metres across the screen and down it. Null when the pictures of before draw him */
const m3Hands = (p, a) => (M3.live && M3.M === M ? m3As(() => m3Held2(p, a)) : null);
function m3Held2(p, a) {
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
  const { p, m } = a, look = lookOf(p), B = r3Body(artBuild(look.b), look.g); let q = m3Pose(B, a.clip, a.frame, m.ph, a.v, a.flip, a.hand, a.aim);
  // a change of movement goes over into it, and does not jump: how far he is from it dies away in a few hundredths of a second, so that he is never behind a clip whose pictures last seven
  const fade = RM ? 0 : Math.exp(-m.owed*M3_EASE); m.owed = 0;   // owed: since he was last drawn, which on a fast screen is not every frame
  if (a.sway != null) q = Float32Array.from(r3Mix(m3Blank(), q, r3Clips(B).idle[1], a.sway));   // standing about, he shifts his weight
  if (a.key !== m.key) { m.off = m.q && !RM ? m.q.map((v, i) => v - q[i]) : null; m.key = a.key; }
  if (m.off) { if (Math.max(...m.off.map(Math.abs))*fade < 0.004) m.off = null; else for (let i = 0; i < q.length; i++) q[i] += m.off[i] *= fade; }
  m.q = Float32Array.from(q); m.left = +!!a.tuck;   // the ball changes arms in one step, and never crosses his back
  { const low = Math.min(q[14], q[18]), a1 = Math.exp((low - q[14])/0.08), b1 = Math.exp((low - q[18])/0.08); a.tread = M3_LOW.has(a.clip) ? 0 : 0.8*(q[13]*a1 + q[17]*b1)/(a1 + b1); }   // how far ahead of him the boot that bears him is
  const man = r3Stand({ x:0, y:0, yaw:m.yaw, bank:0, speed:a.v, carry:a.ball ? 1 : 0, down:0, lift:0, solid:true, q, body:B, sc:1, wide:look.b/B.b, track:{ i:M.players.indexOf(p), p, look, sc:1 } });
  if (m.left > 0.01) {                                      // the ball in the crook of the left arm, and along it
    s3Tuck(man, 'L', m.left); const S = r3Stood.get(man), along = r3Unit(p3Sub(r3Point(man.model, S.at.handL), r3Point(man.model, S.at.foreL))); man.axis = r3Unit(s3Mix(man.axis, along, m.left));
  }
  if (a.loose) { const S = r3Stood.get(man); man.hold = r3Point(man.model, p3Add(S.at.handR, p3Way(S.R.spine3, [0.02, 0.05, -0.07]))); }   // in one swinging hand: not safe yet (Ball Back)
  man.near = 0.999; return man;                             // just short of whole: his hair is then cut clean at its edge, and not thinned
}
/* The ball he carries: a size up, and from behind out past his hip and before him, or his back would hide it from whoever is running him.
   far: under the arm away from the lens, as when the near one is held out at a man: then further out and ahead, and behind him, never across his back */
function m3Ball(man, yaw, m, cut, px, one, near) {
  const size = cut ? 1.1 : Math.max(MATCH3D.ball, MATCH3D.least*V.dpr/(0.158*px));   // never so small, far up the pitch, that it is lost: cutBall's own least
  const c = Math.cos(yaw), s = Math.sin(yaw), away = cut ? 0 : r3Smooth((c - 0.25)/0.45), side = (one ? m.left : near) ? -1 : 1, R = [-Math.sin(man.yaw), 0, Math.cos(man.yaw)], far = one ? r3Smooth((-side*s - 0.12)/0.25) : 0;   // one: under one arm. In both hands it stays in them, and what little it moves is to the side nearer the lens
  const past = cut ? 0 : far*r3Smooth((c + 0.45)/0.45), front = r3Smooth(m.ahead), turn = m.ahead > 0 && m.ahead < 1 ? past : 0;   // past: his body is in the way. front: before him, for whoever runs across the picture. turn: on its way from beside him to there, round the lens's side of him
  const out = cut ? 0 : (one ? 0.05 : 0) + (0.17 + 0.10*(size - MATCH3D.ball) + 0.09*(1 - r3Smooth(Math.abs(s)/0.4)) + 0.24*far)*away*(1 - past*front), on = past*(0.10*Math.abs(s) + (0.10 + 0.40*Math.max(0, c))*front), low = 0.17*past;   // low: what is further off stands higher in the picture, and it was up by his shoulder
  const o = r3BallModel([man.hold[0] + side*R[0]*out + R[2]*on, man.hold[1] + 0.03*away - low + (cut ? 0 : 0.24*m.hoist*(1 - away)), man.hold[2] + side*R[2]*out - R[0]*on], man.axis, 0);
  for (let i = 0; i < 12; i++) o[i] *= size; return { model:o, near:Math.max(0.6*away*(1 - far), turn) };
}
/* From under one arm into both hands or the other arm, or from one side of him to the other, it goes over in a few hundredths of a second, and does not jump: on the lens's side of him, for behind him it would be lost. o: where it belongs, moved to where it is */
function m3Slip(a, o) {
  const m = a.m, one = (a.one ?? true) ? 'arm' + m.left : 'hands' + !!a.side, dt = M3.now - m.slipAt; m.slipAt = M3.now;
  if (m.one == null || dt > 0.4 || a.lot === 'cut') m.slip = [0, 0, 0]; else if (one !== m.one) m.slip = m.slip.map((v, i) => m.seat[i] - o[12 + i]); else { const l = hyp(...m.slip), k = l > 0 ? Math.max(Math.exp(-dt*M3_EASE), 1 - 7*dt/l) : 0; m.slip = m.slip.map(v => v*k); }   // and at 7 metres a second at most: from one arm to the other is most of a metre
  m.one = one; for (let i = 0; i < 3; i++) o[12 + i] += m.slip[i]; m.seat = [o[12], o[13], o[14]];
}
/* What a Skill Game's player wears: made as he is first drawn, for a game picks its players as it goes */
function m3Dress(p) { let d = M3.dress.get(p); if (!d) M3.dress.set(p, d = r3Dress(p, 0)); return d; }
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
    p3Man(gl, man, a.view, light, {}, st.drill ? m3Dress(man.track.p) : st.men[man.track.i], { bold:1, mud:(a.wear & 7)/5*wetter, wet:(a.wear >> 3)/2, rim:sky.rim*1.5, fine:!!fine });
    if (!a.ball) a.m.one = null;
    if (a.ball) {
      const pr = fine?.P.set || st.programs.set, b = m3Ball(man, a.m.yaw, a.m, a.lot === 'cut', a.px, a.one ?? true, a.side), view = Float32Array.from(a.view); m3Slip(a, b.model); if (a.lot !== 'cut') b.near = Math.max(b.near, 0.6*r3Smooth(hyp(...a.m.slip)/0.12)*r3Smooth(Math.cos(a.m.yaw)/0.3)); a.seat = [b.model[14], b.model[13], b.model[12]]; view[14] -= 0.12*b.near; gl.useProgram(pr.p); set(pr, 'uView', 'uniformMatrix4fv', false, view); light(pr); bind(1, st.set); set(pr, 'uSet', 'uniform1i', 1);
      set(pr, 'uStand', 'uniform3fv', sky.stand); set(pr, 'uShade', 'uniform1f', 0); set(pr, 'uGloss', 'uniform1f', 0.22); set(pr, 'uModel', 'uniformMatrix4fv', false, b.model); gl.bindVertexArray(st.ball.vao); gl.drawArrays(gl.TRIANGLES, 0, st.ball.n);
      // the same dark rim as on the grass and in the air, or a white ball is lost on a white shirt: itself again with no light on it, a dot or so larger, just behind
      const rim = MATCH3D.rim*V.dpr/a.px, big = Float32Array.from(b.model), none = [0, 0, 0]; [0.158, 0.102, 0.102].forEach((r, i) => { const l = hyp(big[4*i], big[4*i+1], big[4*i+2]), k = 1 + rim/(r*l); for (let j = 0; j < 3; j++) big[4*i+j] *= k; });
      view[14] += 0.12*(2*rim + 0.03); set(pr, 'uView', 'uniformMatrix4fv', false, view); set(pr, 'uModel', 'uniformMatrix4fv', false, big); for (const n of ['uSunC', 'uSky', 'uBounce', 'uStand']) set(pr, n, 'uniform3fv', none); set(pr, 'uGloss', 'uniform1f', 0); gl.drawArrays(gl.TRIANGLES, 0, st.ball.n);
    }
    p3Edge(gl, man, a.view, MATCH3D.edge/a.px);
  }
  gl.disable(gl.SCISSOR_TEST); gl.bindVertexArray(null);
  let sheet = null, to;
  if (alone) { to = document.createElement('canvas'); to.width = all[0].at.w; to.height = all[0].at.h; to.getContext('2d').drawImage(cv, 0, 0, to.width, to.height, 0, 0, to.width, to.height); }
  else {
    sheet = M3.sheets[lot]; if (!sheet) { const c = document.createElement('canvas'); c.width = c.height = M3_SHEET; sheet = M3.sheets[lot] = { cv:c, g:c.getContext('2d'), no:0 }; sheet.g.globalCompositeOperation = 'copy'; }   // copy: over what was there, with nothing to clear first
    const used = Math.min(M3_SHEET, Math.max(...all.map(a => a.at.y + a.at.h)) + 1); sheet.no++; sheet.g.drawImage(cv, 0, 0, M3_SHEET, used, 0, 0, M3_SHEET, used); to = sheet.cv;   // the rows in use, and no more
  }
  for (const a of all) { const c = a.at; a.m.cell = { cv:to, lot, of:a.lot, no:sheet ? sheet.no : 0, tick:M3.tick, x:alone ? 0 : c.x, y:alone ? 0 : c.y, w:c.w, h:c.h, wide:c.wide, tall:c.tall, ox:c.wide/2, oy:c.tall - c.foot, low:c.low, tread:a.tread, hold:[a.man.hold[2], a.man.hold[1], a.man.hold[0]], tilt:a.tilt, ball:!!a.ball, seat:a.seat }; }
  M3.made++; M3.first = gl;
}

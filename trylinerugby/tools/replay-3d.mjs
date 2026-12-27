// The 3D replay (src/replay-3d-men.js, src/replay-3d.js). node tools/replay-3d.mjs (NO_BROWSER=1 leaves Chrome out, and so does GAME, whose page Chrome would not be showing). In Node: the models, the poses, the stride's planted feet, the camera and the way back to the
// 2D replay, all as numbers. In Chrome, where there is one: a real try drawn with WebGL 2, with the scorer and the ball where the camera says, a lost context, one lost while the ground is built, and the 2D replay once 3D is off. This is not a phone.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.env.SEED ??= '11';
const { T, rndCalls, reseed } = await import('./harness.mjs');
const D = T.debug, A = T.matchday, S = D.settings(), R = T.replay3d, N = Object.keys(R.bones).length, near = (a, b, e, m) => assert(Math.abs(a - b) <= e, `${m}: ${a} is not ${b}`);
Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false });
D.view(844, 390);
if (process.env.PEOPLE) { const f = fs.readFileSync(new URL('../' + T.people3d.cfg.file, import.meta.url)); T.people3d.install(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)); T.people3d.state.state = 'ready'; T.people3d.turn(true); }   // PEOPLE=1: the same numbers with the new people (tools/people-3d.mjs runs it so)
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };

/* ---------- 1. the models ---------- */
const bodies = []; if (!process.env.PEOPLE) for (const b of Object.keys(R.builds)) for (const g of [0, 1]) bodies.push(R.body(b, g));
const meshes = [...bodies.map(b => [b.key, R.bodyMesh(b)]), ...R.styles.map(s => ['hair ' + s, R.hairMesh(s)])];
for (const [name, m] of meshes) {
  const v = m.data, n = v.length/R.stride0; let bad = 0, top = 0, low = 9, against = 0;
  for (let i = 0; i < n; i++) {
    const o = i*R.stride0, l = Math.hypot(v[o+3], v[o+4], v[o+5]);
    if (!(Math.abs(l - 1) < 0.01) || !(v[o+6] >= 0 && v[o+6] < 12) || !(v[o+7] >= 0 && v[o+7] < N) || !(v[o+8] >= 0 && v[o+8] < N) || !(v[o+9] >= 0 && v[o+9] <= 1)) bad++;
    top = Math.max(top, v[o+2]); low = Math.min(low, v[o+2]);
  }
  for (let i = 0; i < m.index.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map(k => m.index[i+k]*R.stride0), e = [0, 1, 2].map(k => v[b+k] - v[a+k]), f = [0, 1, 2].map(k => v[c+k] - v[a+k]);
    const x = [e[1]*f[2] - e[2]*f[1], e[2]*f[0] - e[0]*f[2], e[0]*f[1] - e[1]*f[0]];
    if (x[0]*(v[a+3] + v[b+3] + v[c+3]) + x[1]*(v[a+4] + v[b+4] + v[c+4]) + x[2]*(v[a+5] + v[b+5] + v[c+5]) < 0) against++;
  }
  ok(!bad, `${name}: ${bad} corners with a broken normal, part, bone or weight`);
  ok(n < 65536 && Math.max(...m.index) < n, `${name}: an index past its corners`);
  ok(against < m.index.length/3*0.02, `${name}: ${against} faces turned inside out`);
  if (!name.startsWith('hair')) ok(top > 1.76 && top < 1.86 && low > -0.01 && low < 0.03, `${name}: a man 1.8 metres tall with his boots on the ground (${low} to ${top})`);
}

/* ---------- 2. poses: nobody through the ground, no bone stretched ---------- */
const solve = (q, B) => R.solve(q, B, { bones:new Float32Array(N*12), ball:null, head:null, chest:null });
const lowest = (m, bones) => { let z = 9; const v = m.data; for (let o = 0; o < v.length; o += R.stride0*3) { const at = k => { const b = v[o+k]*12 + 8; return bones[b]*v[o] + bones[b+1]*v[o+1] + bones[b+2]*v[o+2] + bones[b+3]; }; z = Math.min(z, at(7)*v[o+9] + at(8)*(1 - v[o+9])); } return z; };
const rigid = bones => { for (let b = 0; b < N; b++) { const r = bones.subarray(b*12, b*12 + 12), d = r[0]*(r[5]*r[10] - r[6]*r[9]) - r[1]*(r[4]*r[10] - r[6]*r[8]) + r[2]*(r[4]*r[9] - r[5]*r[8]); if (!(Math.abs(d - 1) < 0.01)) return false; } return true; };
for (const B of bodies) {
  const mesh = R.bodyMesh(B), C = R.clips(B);
  for (const [name, keys] of Object.entries({ ...C, ...Object.fromEntries(Object.entries(C.ball).map(([k, v]) => ['ball ' + k, v])) })) if (name !== 'ball') keys.forEach((q, i) => {
    ok(q.length === R.pose && q.every(Number.isFinite), `${B.key} ${name} ${i}: a pose of numbers`);
    const J = solve(q, B); ok(rigid(J.bones), `${B.key} ${name} ${i}: every bone keeps its shape`);
    const z = lowest(mesh, J.bones); ok(z > -0.06, `${B.key} ${name} ${i}: ${z.toFixed(3)} is through the ground`);
  });
}

/* ---------- 3. a planted foot stays where it is put, at every speed ---------- */
let slip = 0;
for (const B of bodies) for (const v of [1, 1.8, 3, 4.5, 6, 7.5, 9]) {
  const g = R.gait(v), q = new Float32Array(R.pose); let from = null;
  for (let k = 0; k <= 40; k++) {
    const phase = g.f*0.92*k/40, J = solve(R.stride(q, B, phase, g), B), b = R.bones.footR*12, a = [B.hx, 0, 0.1];
    const y = J.bones[b+4]*a[0] + J.bones[b+5]*a[1] + J.bones[b+6]*a[2] + J.bones[b+7] + phase*g.length;   // his own place plus the ground he has covered
    from ??= y; slip = Math.max(slip, Math.abs(y - from));
  }
}
ok(slip < 0.05, `a planted foot slides ${(slip*100).toFixed(1)} cm`);

/* ---------- 4. recorded tries ---------- */
// gap: the steps before the line at which the ball comes loose. kick: he kicks ahead, this high, and gathers it. only: the recorder starts this many steps out.
// where a place in the world (x, height, y) lands in a picture w by h, or null behind the camera
const seenAt = (cam, p, w, h) => {
  const f = cam.at.map((v, i) => v - cam.eye[i]), l = Math.hypot(...f), d = p.map((v, i) => v - cam.eye[i]), n = f.map(v => v/l), r = Math.hypot(n[0], n[2]), right = [-n[2]/r, 0, n[0]/r], up = [right[1]*n[2] - right[2]*n[1], right[2]*n[0] - right[0]*n[2], right[0]*n[1] - right[1]*n[0]], dot = a => a[0]*d[0] + a[1]*d[1] + a[2]*d[2], z = dot(n), t = Math.tan(cam.fov/2);
  return z > 0.1 ? [w/2 + dot(right)/(z*t)*h/2, h/2 - dot(up)/(z*t)*h/2] : null;
};

// slow: thirty frames a second, two steps in each, the last two not yet recorded when he scores
function attempt(team, y, weather, { gap = 0, kick = 0, only = 0, slow = false } = {}) {
  T.newMatch(0, 1, { halfLen:240, diff:1, duels:'live', headless:false });
  D.setMode('match'); D.setTwo(false); A.begin(); A.state().weather = weather;
  const m = T.M, c = m.players.filter(p => p.team === team)[3], dir = team ? -1 : 1, finish = team ? 9.6 : 110.4;
  Object.assign(m, { phase:'play', set:null, cut:null });
  Object.assign(c, { x:finish - 34*dir, y, vx:8*dir, vy:0, fx:dir, fy:0, down:0 });
  Object.assign(m.ball, { state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null });
  for (let i = 290; i >= 1; i--) {
    m.stepN++; c.x = m.ball.x = finish - 8*dir*i*T.STEP;
    if (i === gap) Object.assign(m.ball, { state:'loose', carrier:null, z:0 });
    if (kick && i <= 200 && i > 70) { const u = (200 - i)/130; Object.assign(m.ball, { state:'loose', carrier:null, z:4*kick*u*(1 - u) }); }
    if (kick && i === 70) Object.assign(m.ball, { state:'held', carrier:c, z:0 });
    if (i === only) A.state().rolling = null;
    if (!slow) A.tick(T.STEP); else if (i%2 && i > 1) A.tick(2*T.STEP);
  }
  m.stepN++; c.x = m.ball.x = finish; T.arcade.scoreTry(c);
  return { m, c, shot:A.state().lastTry, i:m.players.indexOf(c), dir };
}
const plain = m => JSON.stringify([m.score, m.phase, m.stepN, m.ball.x, m.ball.y, m.players.map(p => [p.x, p.y, p.vx, p.vy, p.fx, p.fy, p.down])]);
for (const [team, y, weather, how, says] of [[0, 34, 'day'], [1, 5, 'night'], [0, 66, 'rain'], [1, 40, 'day', { gap:12 }, 'a loose ball'], [0, 30, 'day', { kick:6 }, 'a chip'], [1, 50, 'day', { kick:12 }, 'a high kick ahead'], [0, 20, 'day', { only:38 }, 'a clip of 0.6 seconds'], [1, 45, 'day', { only:70 }, 'a clip of 1.2 seconds'], [0, 34, 'day', { slow:true }, '30 frames a second']]) {
  const { m, shot, i, dir } = attempt(team, y, weather, how), before = plain(m), rnd = rndCalls(), name = `team ${team}, ${weather}, ${y} m across${says ? ', ' + says : ''}`;
  ok(shot, name + ': recorded');
  const s = R.shot(shot); ok(s.scorer === i, `${name}: the scorer is the man who scored`);
  const seen = JSON.stringify(R.scene(shot, 0.61).men.map(q => [...q.bones, q.x, q.y]));
  near(Math.hypot(s.tracks[i].vx[s.n], s.tracks[i].vy[s.n]), 8, 0.6, `${name}: the speed he crosses at`); checks++;
  if (how?.only) ok(shot.span < 1.3, `${name}: a short clip (${shot.span})`);
  if (how?.kick) ok(Math.max(...shot.frames.map(f => f.z)) > how.kick*0.9, `${name}: the kick is in the clip`);
  { const at = p => { const q = R.scene(shot, p).men[i]; return [q.x, q.y]; }, pace = p => { const [a, b] = [at(p - 0.012), at(p + 0.012)]; return Math.hypot(b[0] - a[0], b[1] - a[1]); }, was = pace(s.line - 0.03), is = pace(s.line + 0.03); ok(is < was*1.6 && (how?.gap || is > was*0.6), `${name}: he crosses the line at one speed (${was.toFixed(2)}, then ${is.toFixed(2)})`); }
  let last = null, jump = 0, fast = 0, eye = null, cut = 0;
  for (let k = 0, frames = Math.round(A.replayDuration(shot)*60); k <= frames; k++) {   // as a phone plays it
    const p = k/frames, sc = R.scene(shot, p), cam = R.camera(s, p, sc.now), him = sc.men[i];
    assert(sc.men.every(q => [...q.bones, ...q.model, q.x, q.y].every(Number.isFinite)) && [...sc.ball, ...sc.axis, ...cam.eye, ...cam.at, cam.fov].every(Number.isFinite), `${name} at ${p}: a number is not a number`);
    assert(cam.eye[0] > -3.5 && cam.eye[0] < 123.5 && cam.eye[2] > -3.5 && cam.eye[2] < 73.5 && cam.eye[1] > 0.7 && cam.eye[1] < 15, `${name} at ${p}: the camera has left the ground (${cam.eye})`);
    if (p > 0.12) {                                         // the ball is in the picture, on a phone's 844 by 390
      const f = cam.at.map((v, n) => v - cam.eye[n]), l = Math.hypot(...f), d = sc.ball.map((v, n) => v - cam.eye[n]), z = (f[0]*d[0] + f[1]*d[1] + f[2]*d[2])/l, r = Math.hypot(f[0], f[2]), a = (-f[2]*d[0] + f[0]*d[2])/r, u = Math.sqrt(Math.max(0, d[0]**2 + d[1]**2 + d[2]**2 - z*z - a*a)), tan = Math.tan(cam.fov/2);
      assert(z > 1 && Math.abs(a) < z*tan*844/390*0.9 && u < z*tan*0.92, `${name} at ${p.toFixed(3)}: the ball is out of the picture`);
    }
    if (last) { const step = Math.max(...sc.men.map((q, n) => Math.hypot(q.head[0] - last.men[n].head[0], q.head[1] - last.men[n].head[1], q.head[2] - last.men[n].head[2]))); jump = Math.max(jump, step); fast = Math.max(fast, Math.hypot(...sc.ball.map((v, n) => v - last.ball[n]))); cut = Math.max(cut, Math.hypot(...cam.eye.map((v, n) => v - eye[n]))); }
    last = sc; eye = cam.eye;
  }
  ok(jump < 0.45, `${name}: a head jumps ${jump.toFixed(2)} m in a frame`); ok(fast < 0.7, `${name}: the ball jumps ${fast.toFixed(2)} m in a frame`); ok(cut < 0.6, `${name}: the camera cuts (${cut.toFixed(2)} m)`);
  const end = R.scene(shot, 1), him = end.men[i];
  ok((end.ball[0] - (team ? 10 : 110))*dir > 0 && end.ball[1] < 0.2, `${name}: he grounds it over the line (${end.ball})`);
  ok(him.head[1] < 0.75, `${name}: he is down on it`);
  ok(JSON.stringify(R.scene(shot, 0.61).men.map(q => [...q.bones, q.x, q.y])) === seen, `${name}: the same moment is the same picture`);
  ok(plain(m) === before && rndCalls() === rnd, `${name}: the match and its luck are as they were`);
}

// what a duel leaves in the film: a man put 2.2 m to one side at once, steps to both sides back to back, a tackle that ends on the floor, a man up in two frames
{
  const { shot, i } = attempt(0, 34, 'day'), wide = shot.frames.length, other = shot.frames[0].poses.length/8 - 2, tests = {
    'put 2.2 m to one side and down':(P, j, k) => { if (k >= 30) { P[j+1] += 2.2; P[j+6] = -1; } },
    'put 2.2 m on, still running':(P, j, k) => { if (k >= 30) P[j] += 2.2; },
    'put 2 m to one side in the last frame':(P, j, k) => { if (k === wide - 1) P[j+1] += 2; },
    'a tackle, then the floor':(P, j, k) => { P[j+6] = k < 28 ? 0 : k < 30 ? 1 : k < 34 ? 2 : -1; },
    'down for two frames':(P, j, k) => { P[j+6] = k === 30 || k === 31 ? -1 : 0; },
    'getting up as the film starts':(P, j, k) => { P[j+6] = k < 2 ? -1 : 0; },
    'put 2.8 m away and down':(P, j, k) => { if (k >= 30) { P[j] += 2; P[j+1] += 1.96; P[j+6] = -1; } },
    'steps left, right and left':(P, j, k) => { P[j+7] = k < 24 || k > 38 ? 0 : (k < 29 || k > 33 ? 1 : -1)*(1 + (k + 1)%5); },
  };
  for (const [says, change] of Object.entries(tests)) {
    const n = says.startsWith('steps') ? i : other, film = { ...shot, frames:shot.frames.map((f, k) => { const poses = Float32Array.from(f.poses); change(poses, n*8, k); return { ...f, poses }; }) };
    let last = null, jump = 0; const frames = Math.round(A.replayDuration(film)*60);
    for (let k = 0; k <= frames; k++) { const h = R.scene(film, k/frames).men[n].head; if (last) jump = Math.max(jump, Math.hypot(...h.map((v, a) => v - last[a]))); last = h; }
    ok(jump < 0.32, `${says}: his head jumps ${jump.toFixed(2)} m in a frame`);
    const end = R.shot(film).tracks[n], P = film.frames.at(-1).poses; ok(Math.hypot(end.x.at(-1) - P[n*8], end.y.at(-1) - P[n*8+1]) < 1e-4, `${says}: he ends where the match had him`);
  }
}
// how the men finish: a tackler still on the scorer goes over with him, a man half up gets up, and nobody hangs in the air as the film ends
{
  const { shot, i, dir } = attempt(1, 40, 'day'), other = 2, last = shot.frames.length - 1, end = shot.frames[last].poses, film = change => ({ ...shot, frames:shot.frames.map((f, k) => { const poses = Float32Array.from(f.poses); change(poses, other*8, k); return { ...f, poses }; }) });
  for (const st of [1, 2, 3]) {
    const it = film((P, j, k) => { P[j] = P[i*8] - 0.5*dir; P[j+1] = P[i*8+1] + 0.6; P[j+2] = dir; P[j+3] = 0; P[j+6] = k > last - 3 ? st : 0; }), n = Math.round(A.replayDuration(it)*60), line = R.shot(it).line; let was = null, jump = 0;
    for (let k = 0; k <= n; k++) { const h = R.scene(it, k/n).men[other].head; if (was) jump = Math.max(jump, Math.hypot(...h.map((v, a) => v - was[a]))); was = h; }
    const at = R.scene(it, line).men[other], then = R.scene(it, 1), q = then.men[other], c = then.men[i];
    ok(q.head[1] < 0.6 && (q.x - at.x)*dir > 0.5, `a tackler in frame ${st} as the film ends goes on and down (head ${q.head[1].toFixed(2)} m, ${((q.x - at.x)*dir).toFixed(2)} m on)`);
    ok(Math.hypot(q.x - c.x, q.y - c.y) < 1.6, `and stays with the scorer (${Math.hypot(q.x - c.x, q.y - c.y).toFixed(2)} m)`); ok(jump < 0.32, `and his head jumps ${jump.toFixed(2)} m in a frame`);
  }
  for (const up of [1, 2]) { const it = film((P, j, k) => { P[j+6] = k > last - 12 && k <= last - up ? -1 : 0; }), q = R.scene(it, 1).men[other]; ok(q.down === 0 && q.head[1] > 1.35*q.sc, `up ${up} frames before the end, he is on his feet by the end (${q.head[1].toFixed(2)} m)`); }
  // a phone that drops frames: a short step whose clock reads shorter still, and a man running at 9 m/s through it
  const step = k => (k < 30 ? 4*k : 4*k - 2), clock = k => (k < 30 ? k/15 : k/15 - 0.0447), it = film(() => {}); let was = null, jump = 0;
  it.frames.forEach((f, k) => { if (k < last) { f.step = shot.frames[0].step + step(k); f.t = shot.frames[0].t + clock(k); } else { f.step = it.frames[k-1].step + 4; f.t = it.frames[k-1].t + 1/60; } f.poses[other*8] = 60 + 9*(f.step - shot.frames[0].step)/60; f.poses[other*8+1] = 20; }); it.span = it.frames[last].t - it.frames[0].t;
  for (let k = 0, n = Math.round(A.replayDuration(it)*60); k <= n*0.7; k++) { const h = R.scene(it, k/n).men[other].head; if (was) jump = Math.max(jump, Math.hypot(...h.map((v, a) => v - was[a]))); was = h; }
  ok(jump < 0.24, `an uneven frame: a steady runner jumps ${jump.toFixed(2)} m in a frame`);
}
// Reduced Motion: the camera at the side is steady, and still wide enough for a kick ahead
D.setRM(true);
for (const [team, kick] of [[0, 6], [1, 12], [0, 0]]) {
  const { shot } = attempt(team, 34, 'day', kick ? { kick } : {}), s = R.shot(shot); let out = 0, tilt = [9, -9];
  for (let k = 8; k <= 200; k++) { const sc = R.scene(shot, k/200), cam = R.camera(s, k/200, sc.now), p = seenAt(cam, sc.ball, 844, 390); if (!p || p[0] < 0 || p[0] > 844 || p[1] < 0 || p[1] > 390) out++; const a = (cam.at[1] - cam.eye[1])/Math.hypot(cam.at[0] - cam.eye[0], cam.at[2] - cam.eye[2]); tilt = [Math.min(tilt[0], a), Math.max(tilt[1], a)]; }
  ok(out === 0, `Reduced Motion, a ${kick} m kick: the ball is out of the picture for ${out} of 193 moments`); ok(tilt[1] - tilt[0] < 0.12, `Reduced Motion, a ${kick} m kick: the view tilts (${(tilt[1] - tilt[0]).toFixed(3)})`);
}
D.setRM(false);

// a cover tackle: the film ends as the ball comes loose, and he goes down with it
for (const team of [0, 1]) {
  A.end(); reseed(5); const cam = S.cam; S.cam = 0;
  T.newMatch(0, 1, { halfLen:240, diff:0, duels:'off', humans:[true, true] }); D.setMode('match'); D.setTwo(true); A.begin();
  const m = T.M, c = m.players.filter(p => p.team === team)[6], q = m.players.filter(p => p.team !== team)[4], dir = team ? -1 : 1, line = team ? 10 : 110;
  Object.assign(m, { phase:'play', set:null, cut:null, dclock:10, clock:10, poss:team });
  for (const p of m.players) Object.assign(p, { x:50, y:5 + p.n*8, vx:0, vy:0, down:0, side:-1 });
  Object.assign(c, { x:line - 14*dir, y:12, hold:2 }); Object.assign(q, { x:c.x, y:22, vx:4*dir, vy:-6 }); Object.assign(m.ball, { state:'held', carrier:c, x:c.x, y:c.y, f:null, last:team });
  T.sides.setCtrl(team, c); T.sides.setCtrl(1 - team, q);
  for (let k = 0; k < 240 && m.phase === 'play'; k++) {
    const a = T.sides.inputOf(team), d = T.sides.inputOf(1 - team), dx = line - 3*dir - q.x, dy = 6 - q.y, l = Math.hypot(dx, dy) || 1;
    a.jx = k < 30 ? 0 : 0.9*dir; a.jy = k < 30 ? 0 : -0.43; d.jx = dx/l; d.jy = dy/l; T.update(T.STEP); A.record(T.STEP);
  }
  const shot = A.state().reel?.find(r => r.tackle), i = m.players.indexOf(c), name = `a cover tackle on team ${team}`; ok(shot, name + ': recorded');
  let last = null, jump = 0, away = 0, was = null, fall = 0;
  for (let k = 0; k <= 300; k++) { const sc = R.scene(shot, k/300), h = sc.men[i]; if (last) jump = Math.max(jump, Math.hypot(...sc.ball.map((v, n) => v - last[n]))); last = sc.ball; if (was) fall = Math.max(fall, Math.hypot(...h.head.map((v, n) => v - was[n]))); was = h.head; if (k > 240) away = Math.max(away, Math.hypot(...sc.ball.map((v, n) => v - h.hold[n]))); }
  ok(jump < 0.4, `${name}: the ball jumps ${jump.toFixed(2)} m in a frame`); ok(away < 0.05, `${name}: the ball is ${away.toFixed(2)} m from his hands as he goes down`);
  ok(fall < 0.32, `${name}: his head drops ${fall.toFixed(2)} m in a frame`); ok(R.scene(shot, 1).men[i].head[1] < 0.6, `${name}: he ends on the ground`);
  // the last step of the film can be a single sixtieth: he falls no faster for it
  { const F = shot.frames, n = F.length - 1, cut = { ...shot, frames:F.map((f, k) => (k < n ? f : { ...f, t:F[n-1].t + 1/60, step:F[n-1].step + 1 })) }; cut.span = cut.frames[n].t - F[0].t; let a = null, most = 0; for (let k = 0, all = Math.round(A.replayDuration(cut)*60); k <= all; k++) { const h = R.scene(cut, k/all).men[i].head; if (a) most = Math.max(most, Math.hypot(...h.map((v, d) => v - a[d]))); a = h; } ok(most < 0.3, `${name}, a short last step: his head drops ${most.toFixed(2)} m in a frame`); } D.setTwo(false); S.cam = cam;
}

/* ---------- 5. a slow phone, then no WebGL: the 2D replay, call for call ---------- */
{
  const real = performance.now, wait = (gap, n = 200) => { let t = 1000; performance.now = () => t; if (process.env.PEOPLE) { T.people3d.state.slow = false; T.people3d.turn(true); } Object.assign(R.state, { off:false, scale:0, last:0, gaps:[], why:'' }); let k = 0; while (k < n && R.pace()) t += typeof gap === 'function' ? gap(++k) : (k++, gap); return [k, R.state.scale, R.state.off]; };
  try {
    for (const [gap, says] of [[16.7, '60 frames a second'], [33.4, 'Low Power Mode'], [k => (k === 1 ? 900 : 16.7), 'a slow first frame'], [k => (k === 20 ? 60000 : 33.4), 'a minute in another app'], [k => (k%14 ? 16.7 : 1100), 'a hitch every fourteen frames']]) { const r = wait(gap); ok(r[0] === 200 && r[1] === 0 && !r[2], `${says}: the picture is left alone (${r})`); }
    { const r = wait(60); ok(r[0] === 200 && r[1] === 3 && !r[2], `60 ms a frame: the smallest picture, still in 3D (${r})`); }
    for (const [gap, most] of [[100, 61], [300, 8], [990, 7], [1001, 7], [3000, 7]]) { const r = wait(gap); ok(r[2] && r[0] <= most*(process.env.PEOPLE ? 2 : 1), `${gap} ms a frame: the 2D replay is back within ${most} frames (${r})`); }
  } finally { performance.now = real; Object.assign(R.state, { off:false, scale:0, last:0, gaps:[], why:'' }); }
}
{
  const { shot } = attempt(0, 34, 'day');
  const calls = on => { R.cfg.on = on; const out = []; A.drawReplay(0.5, shot); globalThis.__ctxSpy = (n, a) => out.push(n + a.filter(v => typeof v === 'number').join()); try { assert(A.drawReplay(0.5, shot)); } finally { globalThis.__ctxSpy = null; R.cfg.on = true; } return out.join('|'); };
  ok(!R.state.gl && calls(true) === calls(false), 'with no WebGL 2 the replay is the 2D one');
  globalThis.WebGL2RenderingContext = function () {};
  const make = document.createElement; let asked = 0;
  document.createElement = t => { const c = make.call(document, t); if (t !== 'canvas') return c; const get = c.getContext; return Object.assign(c, { getContext:(k, o) => (k === 'webgl2' ? (asked++, null) : get.call(c, k, o)) }); };
  ok(A.drawReplay(0.5, shot) && A.drawReplay(0.6, shot) && R.state.off && asked === 1, 'a phone that refuses WebGL 2 is asked once, and plays the 2D replay');
  document.createElement = make; delete globalThis.WebGL2RenderingContext; R.state.off = false;
  ok(A.drawReplay(NaN, shot) === false, 'no moment, no picture');
}
console.log(`3D replay: ${checks} checks passed (a planted foot slides at most ${(slip*100).toFixed(1)} cm)`);

/* ---------- 6. in Chrome ---------- */
const root = fileURLToPath(new URL('../', import.meta.url));
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
if (process.env.NO_BROWSER || process.env.GAME || !chrome || typeof WebSocket === 'undefined') { console.log('3D replay in a browser: skipped, ' + (process.env.NO_BROWSER ? 'NO_BROWSER is set' : process.env.GAME ? 'GAME is set' : 'no Chrome here')); process.exit(0); }
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.webmanifest':'application/json' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(go => server.listen(0, '127.0.0.1', go));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tryline-r3-')), wait = ms => new Promise(go => setTimeout(go, ms));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), 'about:blank'], { stdio:'ignore' });
let failed = null, dead = null; browser.on('error', e => { dead = e; });
const tidy = () => { try { browser.kill('SIGKILL'); fs.rmSync(dir, { recursive:true, force:true, maxRetries:5, retryDelay:100 }); } catch {} };
for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.once(s, () => { tidy(); process.exit(1); });   // stopped part of the way through: no Chrome left behind
try {
  let port = 0; for (let i = 0; i < 300 && !port && !dead; i++) { await wait(200); try { port = +fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }   // Chrome's own choice, so this can only ever be this run's Chrome
  if (!port) throw Error('3D replay in Chrome: Chrome did not start' + (dead ? ': ' + dead.message : ''));
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method:'PUT' })).json(), ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((go, no) => { ws.onopen = go; ws.onerror = ws.onclose = () => no(Error('3D replay in Chrome: Chrome closed before it answered')); });
  let id = 0; const pending = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Inspector.targetCrashed') { lose('the page crashed'); return; } if (pending.has(m.id)) { pending.get(m.id).go(m); pending.delete(m.id); } };
  const lose = why => { for (const p of pending.values()) p.no(Error('3D replay in Chrome: ' + why)); pending.clear(); };   // never a check that waits for ever
  ws.onclose = ws.onerror = () => lose('Chrome closed part of the way through'); setTimeout(() => lose('no answer in four minutes'), 240000).unref();
  const send = (method, params = {}) => new Promise((go, no) => { if (ws.readyState !== 1) { no(Error('3D replay in Chrome: Chrome has gone')); return; } pending.set(++id, { go, no }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression:x, returnByValue:true, awaitPromise:true }), e = r.result?.exceptionDetails; if (e || r.error) throw Error(r.error?.message || e.exception?.description || e.text); return r.result.result.value; };
  await send('Inspector.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width:844, height:390, deviceScaleFactor:2, mobile:true });
  await send('Page.navigate', { url:`http://127.0.0.1:${server.address().port}/index.html` });
  for (let i = 0; i < 200; i++) { await wait(200); if (await ev('!!window.__tryline && document.readyState === "complete"')) break; }
  const r = JSON.parse(await ev(`(async () => { const T = __tryline, D = T.debug, A = T.matchday, R = T.replay3d, S = D.settings(), out = {};
    if (typeof WebGL2RenderingContext === 'undefined' || !document.createElement('canvas').getContext('webgl2')) return JSON.stringify({ none:true });
    Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false });
    T.newMatch(0, 1, { halfLen:240, diff:1, duels:'live', headless:false }); D.setMode('match'); D.setTwo(false); A.begin();
    const m = T.M, c = m.players[3], end = 110.4; Object.assign(m, { phase:'play', set:null, cut:null }); Object.assign(c, { x:end - 34, y:34, vx:8, vy:0, fx:1, fy:0, down:0 }); Object.assign(m.ball, { state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null });
    for (let i = 290; i >= 1; i--) { m.stepN++; c.x = m.ball.x = end - 8*i*T.STEP; A.tick(T.STEP); } c.x = m.ball.x = end; T.arcade.scoreTry(c); m.paused = true;
    const canvas = document.querySelector('canvas'), g = canvas.getContext('2d');
    const look = u => { R.state.last = 0; const done = A.drawReplay(u), d = g.getImageData(0, 0, canvas.width, canvas.height).data, seen = new Set(); let sum = 0; for (let i = 0; i < d.length; i += 4*97) { seen.add((d[i] >> 4)*256 + (d[i+1] >> 4)*16 + (d[i+2] >> 4)); sum = (sum*31 + d[i] + d[i+1]*3 + d[i+2]*7) >>> 0; } return { done, gl:!!R.state.gl, colours:seen.size, sum }; };
    const seenAt = ${seenAt}, kits = m.kit.map(k => ({ ...k }));
    // the mean colour round a place in the world, and how much of it is near white
    const spot = (p, u, size) => { const L = A.state().lastTry, s = R.shot(L), sc = R.scene(L, u), at = seenAt(R.camera(s, u, sc.now), p(sc, s), canvas.width, canvas.height); if (!at) return null; const n = size*2, d = g.getImageData(Math.round(at[0]) - size, Math.round(at[1]) - size, n, n).data, c = [0, 0, 0]; let white = 0; for (let i = 0; i < d.length; i += 4) { for (let j = 0; j < 3; j++) c[j] += d[i+j]*4/d.length; if (Math.min(d[i], d[i+1], d[i+2]) > 120 && Math.max(d[i], d[i+1], d[i+2]) - Math.min(d[i], d[i+1], d[i+2]) < 60) white += 4/d.length; } return { c:c.map(Math.round), white:+white.toFixed(2) }; };
    const sky = () => { const d = g.getImageData(0, 0, canvas.width, Math.round(canvas.height*0.06)).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i+1] + d[i+2]; return Math.round(s*4/d.length/3); };
    const plain = () => JSON.stringify([m.score, m.phase, m.stepN, m.ball.x, m.ball.y, m.players.map(p => [p.x, p.y, p.vx, p.vy, p.fx, p.fy, p.down]), S, Object.entries(localStorage)]), was = plain();
    out.weather = {}; for (const w of ['day', 'rain', 'night']) for (const v of ['club', 'county', 'international']) { A.state().lastTry.weather = w; A.state().ground = { ...A.state().ground, id:v }; const l = look(0.7); out.weather[w + ' ' + v] = { ...l, sky:sky(), turf:spot((sc, s) => [sc.men[s.scorer].x - 1.2, 0, sc.men[s.scorer].y + 2.2*s.path[0]], 0.7, 8), error:R.state.gl?.getError() }; }
    A.state().lastTry.weather = 'day'; const paint = (a, b) => { Object.assign(m.kit[0], a); Object.assign(m.kit[1], b); R.close(); };
    out.men = []; for (const [col, other] of [['#e01010', '#10b0b0'], ['#1030e0', '#e0a010']]) { m.kit.forEach((k, t) => { for (const key of Object.keys(k)) if (typeof k[key] === 'string' && /^#/.test(k[key])) k[key] = t ? other : col; delete k.pattern; }); R.close(); const done = look(0.62).done; out.men.push({ done, chest:spot((sc, s) => sc.men[s.scorer].chest, 0.62, 6).c }); }
    look(0.97); out.ball = spot(sc => sc.ball, 0.97, 5); m.kit.forEach((k, t) => { for (const key in k) delete k[key]; Object.assign(k, kits[t]); }); R.close();
    out.why = R.state.why; const a = look(0.5), b = look(0.9), c2 = look(0.5); out.same = a.sum === c2.sum && a.sum !== b.sum;
    out.plain = plain() === was;
    const gl = R.state.gl; gl.getExtension('WEBGL_lose_context').loseContext(); for (let i = 0; i < 100 && R.state.gl === gl; i++) await new Promise(go => setTimeout(go, 100));
    out.lost = look(0.5); out.back = look(0.6); out.again = !!R.state.gl && R.state.gl !== gl && !R.state.gl.isContextLost();
    // lost while the ground is being built: that moment is 2D, and the next is 3D again. At every build: 2D for good
    const P = WebGL2RenderingContext.prototype, link = P.linkProgram, trip = n => { P.linkProgram = function (...a) { if (n-- > 0) this.getExtension('WEBGL_lose_context').loseContext(); return link.apply(this, a); }; };
    R.close(); R.state.lost = 0; trip(1); out.build = [look(0.3), look(0.32)].map(l => l.done && l.gl); R.close(); R.state.lost = 0; trip(1e9); out.never = [0.3, 0.31, 0.32, 0.33].map(u => look(u).done); out.off = R.state.off; P.linkProgram = link;
    { R.state.off = true; const l = look(0.5); out.flat = { done:l.done, gl:l.gl, colours:l.colours }; R.state.off = false; R.state.lost = 0; look(0.5); }
    R.close(); out.closed = !R.state.gl; return JSON.stringify(out); })()`));
  if (r.none) console.log('3D replay in a browser: skipped, this Chrome has no WebGL 2');
  else {
    for (const [k, v] of Object.entries(r.weather)) ok(v.done && v.gl && v.error === 0 && v.colours > 40, `Chrome, ${k}: drawn in 3D (${JSON.stringify(v)} ${r.why})`);
    const all = Object.values(r.weather), sky = w => ['club', 'county', 'international'].map(v => r.weather[w + ' ' + v].sky);
    ok(new Set(all.map(v => v.sum)).size === 9, 'Chrome: nine grounds and weathers, nine pictures'); ok(sky('night').every((v, i) => v < sky('day')[i]*0.8), `Chrome: darker by night (${sky('day')} by day, ${sky('night')} by night)`);
    for (const [k, v] of Object.entries(r.weather)) ok(v.turf && v.turf.c[1] > v.turf.c[0] && v.turf.c[1] > v.turf.c[2], `Chrome, ${k}: grass where the grass is (${JSON.stringify(v.turf)})`);
    { const [a, b] = r.men; ok(a.done && b.done && a.chest[0] - a.chest[2] > 60 && b.chest[2] - b.chest[0] > 35, `Chrome: the scorer where the camera says, in red and then in blue (${JSON.stringify(r.men)})`); }
    ok(r.ball && r.ball.white > 0.6, `Chrome: the ball where the camera says (${JSON.stringify(r.ball)})`);
    ok(r.build[0] === false && r.build[1] === true, `Chrome: lost during the build, 3D is back a moment later (${r.build})`); ok(r.never.every(Boolean) && r.off, `Chrome: lost at every build, the 2D replay plays and 3D stays off (${r.never}, ${r.off})`);
    ok(r.flat.done && !r.flat.gl && r.flat.colours > 10, `Chrome: with 3D off the 2D replay draws (${JSON.stringify(r.flat)})`);
    ok(r.same, 'Chrome: the same moment is the same picture, and another is not');
    ok(r.plain, 'Chrome: the match, the settings and the save are as they were');
    ok(r.lost.done && r.back.done && r.back.gl && r.again && r.back.colours > 40, 'Chrome: a lost context is made again (' + JSON.stringify([r.lost, r.back]) + ')'); ok(r.closed, 'Chrome: closed, it lets the context go');
    console.log(`3D replay in Chrome: drawn at three grounds in three weathers. ${checks} checks passed in all`);
  }
} catch (e) { failed = e; } finally { browser.kill(); server.close(); await wait(300); tidy(); }
if (failed) { console.error(failed); process.exit(1); }
process.exit(0);

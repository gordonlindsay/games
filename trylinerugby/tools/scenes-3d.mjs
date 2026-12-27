// The close-ups in 3D and the jackal (src/scenes-3d.js). node tools/scenes-3d.mjs (NO_BROWSER=1 leaves Chrome out, and so does GAME). In Node, as numbers: the ring where and as big as the 2D one, every outcome shown as the
// engine decided it, nobody jumping from frame to frame, the camera inside the boards, nobody seen through in front of it, when a ruck is shown, and a match the same with it on and off. In Chrome, where there is one: every scene drawn with WebGL 2, the ring on the grass and under the men, and a match the same while it draws.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.env.SEED ??= '11';
const { T, rndCalls, reseed } = await import('./harness.mjs');
const D = T.debug, A = T.matchday, X = T.scenes3d, R = T.replay3d, S = D.settings(), W = 844, H = 390;
Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false }); D.view(W, H);
if (process.env.PEOPLE) { const f = fs.readFileSync(new URL('../' + T.people3d.cfg.file, import.meta.url)); T.people3d.install(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)); T.people3d.state.state = 'ready'; T.people3d.turn(true); }   // PEOPLE=1: the same numbers with the new people (tools/people-3d.mjs runs it so)
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };
const open = (own = 0, more = {}) => { A.end(); T.newMatch(0, 3, { halfLen:240, diff:1, duels:'live', humans:[own === 0, own === 1], headless:false, ...more }); D.setMode('match'); D.setTwo(false); A.begin(); T.M.tut = null; return T.M; };

/* ---------- 1. every outcome of every duel ---------- */
const OUT = { past:[['break', 'perfect'], ['break', 'ok'], ['tackled', 'ok'], ['tackled', 'early'], ['tackled', 'late'], ['broken', 'early'], ['broken', 'late']],
  pass:[['drawn', 'perfect'], ['drawn', 'ok'], ['sold', 'ok'], ['covered', 'ok'], ['early', 'early'], ['tackled', 'late'], ['tackled', 'early'], ['broken', 'late']],
  tackle:[['bighit', 'perfect'], ['bighit', 'ok'], ['tackled', 'early'], ['tackled', 'late'], ['missed', 'early'], ['missed', 'late']],
  block:[['intercept', 'perfect'], ['knock', 'ok'], ['pass', 'early'], ['pass', 'late']] };
const cutOf = (kind, own, n) => { reseed(100 + n); const c = T.forceDuel(kind, own); T.M.tut = null; return c; };
function judge(c, out, res) {                                // as judgeDuel and settle leave it, for the outcome asked for
  if (c.kind === 'pass') { c.drift = out === 'sold' || out === 'covered'; c.fakeAt = null; c.driftAt = c.drift ? c.win[0] - 0.32 : null; }
  const at = res === 'perfect' ? c.centre : res === 'ok' ? c.win[0] + 0.02 : res === 'early' ? c.win[0] - 0.12 : c.win[1] + 0.017;
  const act = res === 'late' ? null : c.kind === 'past' ? (out === 'tackled' && res === 'ok' ? -c.open : c.open) : c.kind === 'pass' ? (out === 'sold' || (out === 'tackled' && res === 'early') ? 'dummy' : 'pass') : 1;
  return t => { if (t >= at && !c.out) Object.assign(c, { judged:at, res, act, out, good:['break', 'drawn', 'sold', 'bighit', 'intercept', 'knock'].includes(out) }); };
}
const frame = (c, t) => { const cam = D.duelCam(c), P = D.duelPose(c, t), Pl = D.duelPose(c, Math.max(0, t - 0.12)); return { cam, P, Pl, F:X.frame(c, t, P, Pl, cam) }; };
const flat = (c, cam, P, Pl) => { const { camX, camY } = D.camAt(c, cam, P, Pl); return (x, y, h) => { const z = x - camX; return { sx:cam.cx + cam.F*(y - camY)/z, sy:cam.hz + cam.F*(cam.h - h)/z, k:cam.F/z, z }; }; };
const apart = (a, b) => (!a && !b ? 0 : !a || !b || JSON.stringify([a.live, a.fill, a.ink, a.wide]) !== JSON.stringify([b.live, b.fill, b.ink, b.wide]) ? 1e9 : Math.max(...(a.pts ? a.pts.flatMap((p, i) => [p.sx - b.pts[i].sx, p.sy - b.pts[i].sy]) : ['x', 'y', 'rx', 'ry'].map(k => a[k] - b[k])).map(Math.abs)));   // two rings, or two lanes: the furthest any part of one is from the other, in pixels
let worst = { px:0, k:0, jump:0, cue:0 }; const pictures = new Set();
for (const own of [0, 1]) for (const kind of Object.keys(OUT)) for (const [out, res] of OUT[kind]) for (const n of [1, 2, 3]) {
  const m = open(own), c = cutOf(kind, own, n), set = judge(c, out, res), name = `${kind}, ${out} (${res}), side ${own}, deal ${n}`, calls = rndCalls(), was = JSON.stringify([m.score, m.stepN, m.players.map(p => [p.x, p.y, p.vx, p.vy, p.down])]);
  const end = Math.max(c.tk + 0.35, 1.3) + 0.1; let last = null, spots = [], F = null, P = null;
  for (let t = 0; t <= end; t += 1/60) {
    set(t); const f = frame(c, t); F = f.F; P = f.P;
    assert(F.men.every(q => [...q.bones, ...q.model].every(Number.isFinite)) && [...F.ball, ...F.axis, ...F.cam.eye, ...F.cam.at].every(Number.isFinite), `${name} at ${t.toFixed(2)}: a number is not a number`);
    assert(F.cam.eye[0] > -3.5 && F.cam.eye[0] < 123.5 && F.cam.eye[2] > -3.5 && F.cam.eye[2] < 73.5 && F.cam.eye[1] > 0.6, `${name} at ${t.toFixed(2)}: the camera is outside the ground`);
    if (!c.out && t > c.win[0] - 0.39) {                    // from before any tell: the ring and both men where the 2D close-up has them, and as big
      const two = flat(c, f.cam, P, f.Pl), three = X.project(F.lens);
      for (const a of [P.o, P.u, P.r].filter(Boolean)) { const p = two(a.x, a.y, 0), q = three(a.x, a.y, 0); worst.px = Math.max(worst.px, Math.hypot(p.sx - q.sx, p.sy - q.sy)); }
      const L = kind === 'block' ? c.L : P.o, p = two(L.x, L.y, 0), q = three(L.x, L.y, 0); worst.k = Math.max(worst.k, 1 - q.k/p.k);
      const own2 = X.cues(c, P, t, two, f.cam.h); worst.cue = Math.max(worst.cue, apart(F.cue.ring, own2.ring), apart(F.cue.lane, own2.lane));
    }
    assert(!!F.cue.ring === (!c.out && !(kind === 'block' && t < c.rel)) && (!F.cue.ring || F.cue.ring.live === (t >= c.win[0] && t <= c.win[1])), `${name} at ${t.toFixed(2)}: the ring shows until the press is judged, and is lit while it is open`);
    if (last) F.men.forEach((q, i) => { const was = last.get(q.track.p), e = [P.u, P.o, P.r][i], x = e && [e.x, e.y + (e.shift || 0)*0.76], ran = x && spots[i] ? Math.hypot(x[0] - spots[i][0], x[1] - spots[i][1]) : 0, j = was ? Math.hypot(...q.head.map((v, a) => v - was[a])) - ran : 0; if (j > worst.jump) worst = { ...worst, jump:j, at:`${name} at ${t.toFixed(2)}, man ${i}` }; });
    last = new Map(F.men.map(q => [q.track.p, q.head])); spots = [P.u, P.o, P.r].map(e => e && [e.x, e.y + (e.shift || 0)*0.76]);
  }
  if (out === 'tackled' || out === 'bighit') { const [a, b] = frame(c, c.tk + 0.06).F.men, d = Math.hypot(a.chest[0] - b.chest[0], a.chest[2] - b.chest[2]); ok(d < 1.0, `${name}: a tackle that was made has the two men together (${d.toFixed(2)} m apart)`); }
  // how it ends: on the ground whoever the engine put there, on his feet whoever it did not, and the ball where it says
  const [u, o] = F.men, r = P.r ? F.men[2] : null, low = q => q.head[1] < 0.85;
  const down = { past:{ break:[0, 1], tackled:[1, 1], broken:[0, 1] }, pass:{ drawn:[0, 1], sold:[0, 0], covered:[0, 0], early:[0, 0], tackled:[1, 1], broken:[0, 1] }, tackle:{ bighit:[1, 1], tackled:[1, 1], missed:[1, 0] }, block:{ intercept:[0, 0], knock:[0, 0], pass:[0, 0] } }[kind][out];
  ok(low(u) === !!down[0] && low(o) === !!down[1], `${name}: who is on the ground (heads at ${u.head[1].toFixed(2)} and ${o.head[1].toFixed(2)} m)`);
  const has = { drawn:r, covered:r, early:r, intercept:u, pass:r }[out] || (out === 'knock' ? null : kind === 'tackle' ? o : u), far = q => Math.hypot(...q.hold.map((v, a) => v - F.ball[a]));
  if (has) ok(far(has) < 0.05, `${name}: the ball is ${far(has).toFixed(2)} m from the man who has it`); else ok(Math.min(far(u), far(o), far(r)) > 0.4, `${name}: knocked down, and nobody has it`);
  const see = X.project(F.cam)(F.ball[0], F.ball[2], F.ball[1]); ok(see && see.sx > 0 && see.sx < W && see.sy > H*0.05 && see.sy < H*0.95, `${name}: the ball is in the picture at the end (${see && [see.sx | 0, see.sy | 0]})`);
  const spot = (q, v = q.chest) => { const p = X.project(F.cam)(v[0], v[2], v[1]); return p && p.sx > 20 && p.sx < W - 20 && p.sy > H*0.08 && p.sy < H*0.92 ? p : null; }, front = q => Math.cos(q.yaw)*(F.cam.eye[0] - q.x) + Math.sin(q.yaw)*(F.cam.eye[2] - q.y);
  if (kind === 'past' && (out === 'break' || out === 'broken')) ok(spot(u) && spot(o), `${name}: the runner and the man he has left are both in the picture`);
  if (out === 'intercept') ok(front(u) > 0.8 && spot(u, u.hold), `${name}: the camera ends in front of him (${front(u).toFixed(1)} m), the ball in sight`);
  if (kind === 'block') { const q = out === 'pass' ? r : u; ok(spot(u) && spot(q)?.k > 60, `${name}: the blocker is in the picture, and the man it came down to near enough to see (${spot(q)?.k.toFixed(0)} pixels a metre)`); }
  ok(rndCalls() === calls && JSON.stringify([m.score, m.stepN, m.players.map(p => [p.x, p.y, p.vx, p.vy, p.down])]) === was, `${name}: no random number read, and nobody moved`);
  pictures.add([kind, out, res, own].join() + F.cam.eye.map(v => v.toFixed(2)));
}
ok(worst.px < 1, `the men and the ring are where the 2D close-up has them (${worst.px.toFixed(1)} px away at most)`); ok(worst.k < 0.002, `the ring is as big as the 2D one (${(worst.k*100).toFixed(1)}% smaller at most)`);
ok(worst.cue < 1, `and the same ring: its place, both its radii, its colour and its line (${worst.cue.toFixed(2)} px at most)`);
{ // the open lane on Easy, and Player 2's pink
  open(0, { diff:0 }); const c = cutOf('past', 0, 1), t = c.win[0] - 0.1, { cam, P, Pl, F } = frame(c, t), two = X.cues(c, P, t, flat(c, cam, P, Pl), cam.h); ok(F.cue.lane && apart(F.cue.lane, two.lane) < 1, `Easy's open lane is where the 2D one is (${apart(F.cue.lane, two.lane).toFixed(2)} px)`);
  open(0, { humans:[true, true] }); D.setTwo(true); const d = cutOf('tackle', 1, 1), e = frame(d, d.centre).F.cue; D.setTwo(false); ok(!e.lane && e.ring?.live && e.ring.ink.join() === '255,95,210,1' && e.ring.fill.join() === '255,95,210,0.3', `Player 2's ring is pink (${JSON.stringify(e.ring)})`);
}
ok(worst.jump < 0.36, `a head jumps ${worst.jump.toFixed(2)} m in a frame, past what the engine moved him: ${worst.at}`);

/* ---------- 2. repeats differ, and nothing in the run-in tells ---------- */
{
  const seen = new Set(), body = new Set();
  for (const y of [18, 27, 35, 44, 52]) { open(); const c = cutOf('tackle', 0, 4); c.u0.y += y - 35; c.o0.y += y - 35; c.K.y += y - 35; c.cam = null; const set = judge(c, 'missed', 'late'); set(9); const { F } = frame(c, c.tk + 0.3); seen.add([F.cam.eye[0] - c.K.x, F.cam.eye[1], F.cam.eye[2] - c.K.y].map(v => v.toFixed(1)).join()); body.add([...F.men[0].bones.slice(0, 9)].map(v => v.toFixed(1)).join()); }
  ok(seen.size >= 4, `the same outcome in five places has ${seen.size} different cameras`); ok(body.size >= 2, `and ${body.size} different falls`);
  for (const [kind, tell] of [['past', c => { c.open = -c.open; }], ['pass', c => { c.drift = !c.drift; }]]) {
    open(); const c = cutOf(kind, 0, 6), t = c.win[0] - 0.36, eye = () => { c.s3 = null; c.feintAt = c.driftAt = c.fakeAt = null; return frame(c, t).F.cam.eye.map(v => v.toFixed(4)).join(); }, a = eye(); tell(c); ok(eye() === a, `${kind}: the camera gives nothing away before the tell`);
  }
}
/* ---------- 3. Kids and Minis: a stop, never a man knocked on to his back ---------- */
{
  const fall = kids => { open(0, kids ? { kids:true, diff:0 } : {}); if (kids) ok(T.contact.matchMild(), 'a Kids match is a gentle one'); const c = cutOf('tackle', 0, 5); judge(c, 'bighit', 'perfect')(9); const a = frame(c, c.tk + 0.6).F.men, b = frame(c, c.tk).F.men; return Math.abs(Math.sin(a[1].yaw - b[1].yaw)); };
  const kid = fall(true), big = fall(false); ok(kid > 0.45 && big < 0.25, `a Kids stop is a wrap that turns him down (${kid.toFixed(2)}); a Big Hit drives him straight back (${big.toFixed(2)})`);
}

/* ---------- 3b. the men who are not in it: never seen through in front of the lens ----------
   Every outcome with the others stood all round it, as near as a scene has them. A man fades out where he is in the lens's way: only from the press, in a
   tenth of a second, and before he is large; one the run-in passes was never there. Nobody comes back, and most of them are in the picture to the end. */
{
  const T0 = { tall:0, frames:0, close:0, pop:0, back:0, stay:0, all:0, went:0 }; let at = '';
  for (const own of [0, 1]) for (const kind of Object.keys(OUT)) for (const [out, res] of OUT[kind]) for (const n of [0, 1, 2]) {
    const m = open(own), c = cutOf(kind, own, n + 1), set = judge(c, out, res), K = T.kick.toWorld(own, c.K.x, c.K.y), others = m.players.filter(p => ![c.U, c.O, c.R].includes(p));
    others.forEach((p, i) => { const a = 2*Math.PI*(i + n/3)/others.length, r = 7.6 + 1.1*((i*2 + n)%4); Object.assign(p, { x:Math.max(1, Math.min(119, K.x + r*Math.cos(a))), y:Math.max(1, Math.min(69, K.y + r*Math.sin(a))), vx:3*Math.sin(i), vy:3*Math.cos(i*2), down:0 }); });
    const far = others.filter(p => Math.hypot(p.x - K.x, p.y - K.y) >= 7.5), seen = new Map(), faded = new Map(), gone = new Set(), inPic = new Set(), end = Math.max(c.tk + 0.35, 1.3) + 0.1; let first = true;
    for (let t = 0; t <= end; t += 1/60) {
      set(t); const { F } = frame(c, t), eye = F.cam.eye, pj = X.project(F.cam), way = [F.cam.at[0] - eye[0], F.cam.at[2] - eye[2]], here = new Map(F.men.filter(q => !q.solid).map(q => [q.track.p, q]));
      for (const p of far) {
        const q = here.get(p), was = seen.get(p); if (!q) { if (was > 0.1 && inPic.has(p)) { T0.pop++; at ||= `${kind} ${out} ${own} ${n} at ${t.toFixed(2)}`; } gone.add(p); seen.delete(p); continue; }
        if (gone.has(p)) T0.back++; const how = R.near(q, eye, -1), dx = q.x - eye[0], dy = q.y - eye[2]; seen.set(p, how);
        if (Math.hypot(dx, dy) < 3.2 && dx*way[0] + dy*way[1] > 0 && how > 0.95) T0.close++;
        const chest = pj(q.chest[0], q.chest[2], q.chest[1]); if (!chest || chest.sx < -0.45*chest.k || chest.sx > W + 0.45*chest.k) { inPic.delete(p); continue; } inPic.add(p); if (!(how > 0.05 && how < 0.95)) continue;
        T0.tall = Math.max(T0.tall, 1.8*q.sc*chest.k/H); faded.set(p, (faded.get(p) || 0) + 1); if (c.judged == null || t < c.judged) T0.close++;
      }
      if (first) { first = false; for (const p of far) if (!here.has(p)) T0.went++; }
    }
    T0.frames = Math.max(T0.frames, 0, ...faded.values()); T0.all += far.length; T0.stay += far.filter(p => seen.get(p) > 0.95).length;
  }
  ok(T0.tall < 0.8 && T0.frames <= 6, `a man seen through is ${(T0.tall*100).toFixed(0)}% of the picture tall at most, for ${T0.frames} frames at most`); ok(!T0.close, `nobody whole within 3.2 m of the lens, and nobody fading before the press (${T0.close})`);
  ok(!T0.pop && !T0.back, `nobody gone at a blow, and nobody back again (${T0.pop}, ${T0.back}: ${at})`); ok(T0.stay > T0.all*0.6, `${T0.stay} of ${T0.all} are there to the end`); ok(T0.went > 0, `${T0.went} were in the run-in's way, and never there`);
}

/* ---------- 4. the ruck ---------- */
function ruck(won, o = {}) {
  const m = open(o.own || 0, o.kids ? { kids:true, diff:0 } : {}); D.stage('tackle', 0); m.phase = 'play'; m.dclock = 100; const [a, b] = [m.players.filter(p => p.team === 1), m.players.filter(p => p.team === 0)], x = 52, y = o.y ?? 30;
  Object.assign(a[0], { x, y, down:1 }); Object.assign(b[0], { x:x - 1, y:y + 1, down:0.5 }); Object.assign(m.ball, { state:'held', carrier:won ? b[1] : a[1] });
  return { m, s:{ team:1, x, y, tackler:b[0], dom:!!o.dom } };
}
// tag rugby puts no arm out (24 Dec 2026): the same moment under Minis rules is the same picture but for the fend
for (const [kind, out, res, arm] of [['past', 'broken', 'late', true], ['tackle', 'missed', 'late', true], ['past', 'break', 'perfect', false]]) {
  const m = open(0), c = cutOf(kind, 0, 1), set = judge(c, out, res), shot = () => { let s = ''; for (let t = c.tk; t < c.tk + 0.3; t += 0.05) s += frame(c, t).F.men.map(q => [...q.bones].map(v => v.toFixed(3)).join()).join('|'); return s; };
  for (let t = 0; t <= c.tk + 0.35; t += 1/60) { set(t); frame(c, t); }
  const was = m.rules, a = shot(); m.rules = { ...was, id:'minis' }; const b = shot(); m.rules = was; ok(shot() === a && (a !== b) === arm, `${kind}, ${out}: ${arm ? 'the arm that comes out for an adult stays in for Minis' : 'with no fend in it, nothing changes for Minis'}`);
}
// the ball goes across to the other arm for a hand-off, and does not jump there (27 Dec 2026). Against his chest, both arms, both kinds
{
  let far = 0, where = ''; const sides = new Set(), sub = (a, b) => a.map((v, i) => v - b[i]);
  for (const [kind, out, res, who] of [['past', 'broken', 'late', 0], ['tackle', 'missed', 'late', 1]]) for (const v of [0.1, 0.35, 0.6, 0.85]) {
    open(0); const c = cutOf(kind, 0, 1), set = judge(c, out, res); set(0); frame(c, 0); c.s3.v[1] = v; if (kind === 'tackle') { c.stepAt = null; c.stepDir = 0; } sides.add(v < 0.5); let last = null;
    for (let t = 0; t < c.tk + 0.7; t += 1/60) { set(t); const F = frame(c, t).F, at = sub(F.ball, F.men[who].chest); if (last && t > c.tk - 0.25) { const j = Math.hypot(...sub(at, last)); if (j > far) { far = j; where = `${kind} ${v} at ${(t - c.tk).toFixed(2)}`; } } last = at; }
  }
  ok(far < 0.115, `the ball goes across for a hand-off, ${far.toFixed(2)} m in a frame at most (${where})`);
}
// a man put on his back in a big hit: his legs are along the grass, and not through the neck of the man who put him there
if (process.env.PEOPLE) for (const g of [0, 1]) for (const own of [0, 1]) for (const v of [0.1, 0.6]) {
  open(own); for (const p of T.M.players) T.behind.lookOf(p).g = g; const c = cutOf('tackle', own, 1), set = judge(c, 'bighit', 'perfect'); set(0); frame(c, 0); c.s3.v = [v, v, 0.5, 0.5]; let near = 9, arm = 9, up = -9;
  const place = (m, b) => { const q = T.people3d.stood(m).at[b], w = m.model; return [0, 1, 2].map(i => w[i]*q[0] + w[4+i]*q[1] + w[8+i]*q[2] + w[12+i]); }, off = (n, a, z) => { const d = z.map((x, i) => x - a[i]), u = Math.max(0, Math.min(1, d.reduce((s, x, i) => s + x*(n[i] - a[i]), 0)/d.reduce((s, x) => s + x*x, 0))); return Math.hypot(...n.map((x, i) => x - a[i] - d[i]*u)); };
  for (let t = c.tk + 0.4; t < c.tk + 1.2; t += 0.1) { set(t); const [A, K] = frame(c, t).F.men; ok(A.body.name.endsWith(g ? '.f' : '.m'), 'the build asked for');
    for (const S of ['R', 'L']) { for (const b of ['neck', 'head']) for (const [j, k] of [['calf', 'foot'], ['thigh', 'calf']]) near = Math.min(near, off(place(A, b), place(K, j + S), place(K, k + S))); const e = place(A, 'fore' + S); arm = Math.min(arm, off(A.head, place(A, 'arm' + S), e), off(A.head, e, place(A, 'hand' + S))); up = Math.max(up, e[1] - A.head[1]); } }
  ok(near > 0.10, `a big hit, side ${own}: his legs are ${near.toFixed(2)} m clear of the tackler's neck`); ok(arm > 0.12 && up < 0.05, `a big hit, side ${own}: the tackler's arms lie beside his head, ${arm.toFixed(2)} m from it, and no elbow stands up over it (${up.toFixed(2)} m)`);
}
for (const won of [true, false]) for (const y of [2, 30, 51, 68]) {
  const { m, s } = ruck(won, { y, dom:true }), calls = rndCalls(), was = JSON.stringify(m.players.map(p => [p.x, p.y, p.down])), G = X.ruck(s, won), name = `a ruck ${won ? 'stolen' : 'held'}, ${y} m across`; ok(G, name + ': shown');
  let last = null, jump = 0, F = null; ok(!won || G.thief === m.ball.carrier, `${name}: the thief is the man the engine gave it to`);
  for (let t = 0; t <= G.len + 0.25; t += 1/60) {
    F = X.ruckFrame(G, t); assert(F.men.every(q => [...q.bones, ...q.model].every(Number.isFinite)), name + ': a number is not a number');
    assert(F.cam.eye[2] > -3.5 && F.cam.eye[2] < 73.5, name + ': the camera is outside the ground'); const p = X.project(F.cam)(F.ball[0], F.ball[2], F.ball[1]); assert(p && p.sx > 0 && p.sx < W && p.sy > H*0.07 && p.sy < H*0.93, `${name} at ${t.toFixed(2)}: the ball is out of the picture`);
    if (last) F.men.forEach((q, i) => { jump = Math.max(jump, Math.hypot(...q.head.map((v, a) => v - last[i][a]))); }); last = F.men.map(q => q.head);
  }
  const far = q => Math.hypot(...q.hold.map((v, a) => v - F.ball[a])); ok(far(won ? F.who.J : F.who.T) < 0.05, `${name}: the ball ends with the side that has it`); ok(won ? F.who.J.head[1] > 1.2 : F.who.J.head[1] < 0.7, `${name}: the thief ends ${won ? 'on his feet' : 'on his back'} (head ${F.who.J.head[1].toFixed(2)} m)`);
  ok(jump < 0.36, `${name}: a head jumps ${jump.toFixed(2)} m in a frame`); ok(rndCalls() === calls && JSON.stringify(m.players.map(p => [p.x, p.y, p.down])) === was, `${name}: no random number read, and nobody moved`);
}
{
  let g = ruck(false); ok(!X.ruck(g.s, false), 'a ruck held after an ordinary tackle is not shown');
  g = ruck(true); ok(X.ruck(g.s, true), 'a steal is'); X.state.ruck = null; ok(!X.ruck(g.s, true), 'another straight after it is not'); g.m.dclock += X.cfg.gap + 1; ok(X.ruck(g.s, true), 'one later on is');
  X.state.ruck = null; g = ruck(false, { dom:true }); ok(X.ruck(g.s, false), 'one held after a dominant tackle is'); X.state.ruck = null; g.m.dclock += X.cfg.gap + 1; ok(!X.ruck(g.s, false), 'but once a half');
  g = ruck(true, { kids:true, diff:0 }); ok(!X.ruck(g.s, true), 'none in Kids'); X.cfg.on = false; g = ruck(true); ok(!X.ruck(g.s, true), 'none with the switch off'); X.cfg.on = true; X.cfg.ruck = false; ok(!X.ruck(g.s, true), 'none with its own switch off'); X.cfg.ruck = true;
  g = ruck(true); ok(X.ruck(g.s, true) && X.hold(1/60) === false && !X.state.ruck, 'with no WebGL 2 the match goes straight on');
}

/* ---------- 5. a match, the same with it on and off ---------- */
function play(on, steps) {                                   // a player who runs, passes and tackles by a fixed rule, every close-up drawn, the world held for every ruck shown
  X.cfg.on = on; reseed(81); const m = open();   // 81: a match with close-ups in it under the runner's moves (77 had none; 24 Dec 2026)
  let shown = 0; const log = [];
  for (let i = 0; i < steps && !m.over && m.phase !== 'break'; i++) {
    const inp = T.sides.inputOf(0); inp.jx = Math.sin(i/90) > -0.7 ? 1 : -0.4; inp.jy = Math.sin(i/37); if (i%97 === 0) inp.aPressed = true; if (i%211 === 0) inp.bPressed = true;
    T.update(T.STEP); if (m.tut) m.tut = null; if (m.cut) D.drawCut(); if (X.state.ruck) { shown++; X.state.ruck = null; }
    if (i%50 === 0) log.push(JSON.stringify([m.phase, m.clock, m.score, m.ball.x, m.ball.y, m.players.map(p => [p.x, p.y])]));
  }
  return { log:log.join('|'), calls:rndCalls(), duels:m.stats.duels, shown };
}
{ const r0 = rndCalls(), a = play(true, 12000), mid = rndCalls(), b = play(false, 12000); X.cfg.on = true; ok(a.log === b.log && mid - r0 === b.calls - mid, 'a match is the same, step for step, with the 3D close-ups on and off'); ok(a.duels > 0, `with ${a.duels} duels in it`); }
console.log(`3D close-ups: ${checks} checks passed (the ring at most ${worst.px.toFixed(1)} px from the 2D one's place)`);

/* ---------- 6. in Chrome ---------- */
const root = fileURLToPath(new URL('../', import.meta.url));
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
if (process.env.NO_BROWSER || process.env.GAME || !chrome || typeof WebSocket === 'undefined') { console.log('3D close-ups in a browser: skipped, ' + (process.env.NO_BROWSER ? 'NO_BROWSER is set' : process.env.GAME ? 'GAME is set' : 'no Chrome here')); process.exit(0); }
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.webmanifest':'application/json' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html')); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(go => server.listen(0, '127.0.0.1', go));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tryline-s3-')), wait = ms => new Promise(go => setTimeout(go, ms));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), 'about:blank'], { stdio:'ignore' });
let failed = null, dead = null; browser.on('error', e => { dead = e; });
const tidy = () => { try { browser.kill('SIGKILL'); fs.rmSync(dir, { recursive:true, force:true, maxRetries:5, retryDelay:100 }); } catch {} };
for (const s of ['SIGTERM', 'SIGINT', 'SIGHUP']) process.once(s, () => { tidy(); process.exit(1); });
try {
  let port = 0; for (let i = 0; i < 300 && !port && !dead; i++) { await wait(200); try { port = +fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
  if (!port) throw Error('Chrome did not start' + (dead ? ': ' + dead.message : ''));
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method:'PUT' })).json(), ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((go, no) => { ws.onopen = go; ws.onerror = ws.onclose = () => no(Error('Chrome closed before it answered')); });
  let id = 0; const pending = new Map(), lose = why => { for (const p of pending.values()) p.no(Error(why)); pending.clear(); };
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.method === 'Inspector.targetCrashed') lose('the page crashed'); else if (pending.has(m.id)) { pending.get(m.id).go(m); pending.delete(m.id); } };
  ws.onclose = ws.onerror = () => lose('Chrome closed part of the way through'); setTimeout(() => lose('no answer in four minutes'), 240000).unref();
  const send = (method, params = {}) => new Promise((go, no) => { if (ws.readyState !== 1) { no(Error('Chrome has gone')); return; } pending.set(++id, { go, no }); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async x => { const r = await send('Runtime.evaluate', { expression:x, returnByValue:true, awaitPromise:true }), e = r.result?.exceptionDetails; if (e || r.error) throw Error(r.error?.message || e.exception?.description || e.text); return r.result.result.value; };
  await send('Inspector.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width:844, height:390, deviceScaleFactor:1, mobile:true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source:'window.requestAnimationFrame = () => 0; window.__z = 1; window.__n = 0; Math.random = () => { __n++; __z = (Math.imul(__z, 1664525) + 1013904223) >>> 0; return __z/4294967296; };' });   // the page's own loop never turns: every step here is this check's. The game keeps the Math.random it loads with, so the seed goes in first
  await send('Page.navigate', { url:`http://127.0.0.1:${server.address().port}/index.html` });
  for (let i = 0; i < 200; i++) { await wait(200); if (await ev('!!window.__tryline && document.readyState === "complete"')) break; }
  // the new people first, as a phone has them: all that follows runs in one go, with no moment for a file to arrive in
  if (await ev('!!document.createElement("canvas").getContext("webgl2") && __tryline.people3d.cfg.on')) { let got = ''; await ev('__tryline.people3d.load(), 0'); for (let i = 0; i < 100 && got !== 'ready'; i++) { await wait(100); got = await ev('__tryline.people3d.state.state'); } ok(got === 'ready', `Chrome: the new people arrive (${got})`); }
  const r = JSON.parse(await ev(`(() => { const T = __tryline, D = T.debug, A = T.matchday, X = T.scenes3d, R = T.replay3d, S = D.settings(), out = { scenes:{} };
    if (typeof WebGL2RenderingContext === 'undefined' || !document.createElement('canvas').getContext('webgl2')) return JSON.stringify({ none:true });
    Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false });
    const cv = document.querySelector('canvas'), g = cv.getContext('2d'), sum = () => { const d = g.getImageData(0, 0, cv.width, cv.height).data, seen = new Set(); let s = 0; for (let i = 0; i < d.length; i += 388) { seen.add((d[i] >> 4)*256 + (d[i+1] >> 4)*16 + (d[i+2] >> 4)); s = (Math.imul(s, 31) + d[i] + d[i+1]*3 + d[i+2]*7) >>> 0; } return { sum:s, colours:seen.size }; };
    const open = () => { A.end(); T.newMatch(0, 3, { halfLen:240, diff:1, duels:'live', headless:false }); D.setMode('match'); D.setTwo(false); A.begin(); T.M.tut = null; return T.M; };
    const draw = () => { R.state.last = 0; const v = cv.width/innerWidth; g.setTransform(v, 0, 0, v, 0, 0); D.drawCut(); return sum(); };
    const OUT = ${JSON.stringify(OUT)};
    for (const kind in OUT) for (const [o, res] of OUT[kind]) { open(); const c = T.forceDuel(kind); T.M.tut = null; c.t = c.win[0] + 0.02; const a = draw(); Object.assign(c, { judged:c.centre, res, out:o, act:kind === 'past' ? c.open : kind === 'pass' ? 'pass' : 1 }); c.t = c.tk + 0.3; const b = draw(); out.scenes[kind + ' ' + o + ' ' + res] = { flat:!!c.flat, why:R.state.why, colours:Math.min(a.colours, b.colours), moved:a.sum !== b.sum, error:R.state.gl?.getError() }; }
    // the ring and the lane on the grass. all: where they are with nobody there, against the 2D ones over the same bare picture. seen: where they are with the men there, who cover the rest. feet: of the man in the ring, how many of his boots are in it, and how many it is drawn over
    out.grass = {}; { const v = cv.width/innerWidth, take = () => g.getImageData(0, 0, cv.width, cv.height).data, grab = (shot, F) => { R.state.last = 0; R.state.scale = 0; X.paint(shot, F); g.setTransform(v, 0, 0, v, 0, 0); g.globalAlpha = 1; g.drawImage(R.state.canvas, 0, 0, innerWidth, innerHeight); return take(); };
      const by = (a, b, i) => Math.abs(a[i] - b[i]) + Math.abs(a[i+1] - b[i+1]) + Math.abs(a[i+2] - b[i+2]), differ = (a, b) => { const s = new Set(); for (let i = 0; i < a.length; i += 4) if (by(a, b, i) > 24) s.add(i/4); return s; };
      for (const [kind, diff] of [['tackle', 1], ['past', 1], ['pass', 1], ['block', 1], ['past', 0]]) { A.end(); T.newMatch(0, 3, { halfLen:240, diff, duels:'live', headless:false }); D.setMode('match'); D.setTwo(false); A.begin(); T.M.tut = null; const c = T.forceDuel(kind); T.M.tut = null; const t = c.centre, P = D.duelPose(c, t), F = X.frame(c, t, P, D.duelPose(c, t - 0.12), D.duelCam(c)), shot = c.s3.shot, bare = { ...F, men:[] };
        const none = grab(shot, { ...bare, cue:null }), alone = grab(shot, bare); grab(shot, { ...bare, cue:null }); X.cue(c, P, t, X.project(F.lens), F.lens.eye[1]); const flat = take(), men = grab(shot, { ...F, cue:null }), full = grab(shot, F);
        const all = differ(none, alone), two = differ(none, flat), seen = differ(men, full); let both = 0, off = 0, stray = 0; for (const i of all) if (two.has(i)) both++; for (const i of new Set([...all, ...two])) off += by(alone, flat, 4*i)/3; for (const i of seen) if (!all.has(i)) stray++;
        let feet = 0, over = 0; if (kind !== 'block') { const m = F.men[1], b = m.bones, w = m.model, pj = X.project(F.cam); for (const [k, s] of [['footL', -1], ['footR', 1]]) for (const y of [0, 0.06]) { const J = m.body.pp && m.body.J[k][0], o = (J ? T.people3d.state.H.bones.indexOf(k) : R.bones[k])*12, q = J ? [J[0], J[1] + y, 0.06] : [s*m.body.hx, y, 0.06], p = [0, 1, 2].map(i => b[o+4*i]*q[0] + b[o+4*i+1]*q[1] + b[o+4*i+2]*q[2] + b[o+4*i+3]), at = pj(w[0]*p[0] + w[4]*p[1] + w[8]*p[2] + w[12], w[2]*p[0] + w[6]*p[1] + w[10]*p[2] + w[14], w[1]*p[0] + w[5]*p[1] + w[9]*p[2] + w[13]), i = Math.round(at.sy*v)*cv.width + Math.round(at.sx*v); if (all.has(i)) { feet++; if (seen.has(i)) over++; } } }
        out.grass[kind + (diff ? '' : ' on Easy')] = { all:all.size, two:two.size, both, off:+(off/(all.size + two.size - both)).toFixed(1), seen:seen.size, stray, feet, over, lane:!!F.cue.lane, error:R.state.gl.getError() }; } }
    { open(); const c = T.forceDuel('tackle'); T.M.tut = null; c.t = 0.9; const a = draw(); X.cfg.on = false; const b = draw(); X.cfg.on = true; c.flat = true; const d = draw(); out.off = b.sum === d.sum && a.sum !== b.sum; }
    const play = on => { X.cfg.on = on; __z = 99; __n = 0; const m = open(), log = []; let shown = 0, drawn = 0, t3 = 0;
      for (let i = 0; i < 9000 && !m.over && m.phase !== 'break'; i++) { const inp = T.sides.inputOf(0); inp.jx = Math.sin(i/90) > -0.7 ? 1 : -0.4; inp.jy = Math.sin(i/37); if (i%97 === 0) inp.aPressed = true; T.update(T.STEP); A.tick(T.STEP); if (m.tut) m.tut = null; if (m.phase === 'play' && i%2500 === 0 && !m.cut) T.forceDuel(['tackle', 'past', 'pass', 'block'][i/2500|0]); if (m.cut && i%9 === 0) { draw(); drawn++; if (m.cut.s3) t3++; }
        if (X.state.ruck) { shown++; for (let k = 0; k < 200 && X.state.ruck; k++) { R.state.last = 0; X.hold(0.05); } } if (i%25 === 0) log.push(JSON.stringify([m.phase, m.clock, m.score, m.ball.x, m.ball.y, m.players.map(p => [p.x, p.y])])); }
      return { log:log.join('|'), n:__n, z:__z, shown, drawn, t3 }; };
    const a = play(true), b = play(false), k = play(false); X.cfg.on = true; out.control = b.log === k.log && b.z === k.z; out.draws = a.n; out.same = a.log === b.log && a.z === b.z; out.drawn = a.drawn; out.t3 = a.t3; out.never = b.t3;
    { const m = open(); D.stage('tackle', 0); m.phase = 'play'; m.dclock = 100; const p1 = m.players.filter(p => p.team === 1), p0 = m.players.filter(p => p.team === 0); Object.assign(p1[0], { x:52, y:30, down:1 }); Object.assign(m.ball, { state:'held', carrier:p0[1] }); X.state.last = -1e9;
      const step = m.stepN, s = { team:1, x:52, y:30, tackler:p0[0] }; X.ruck(s, true); let n = 0; while (X.state.ruck && n < 400) { R.state.last = 0; if (!X.hold(1/60)) break; n++; if (n === 60) out.ruck = sum(); } out.held = n/60; out.still = m.stepN === step;
      X.state.last = -1e9; X.ruck(s, true); n = 0; while (X.state.ruck && n < 400) { R.state.last = 0; if (n === 30) T.sides.inputOf(0).aPressed = true; if (!X.hold(1/60)) break; n++; } out.skip = n/60; out.press = T.sides.inputOf(0).aPressed;
      const tap = at => { X.state.last = -1e9; X.ruck(s, true); let k = 0; while (X.state.ruck && k < 400) { R.state.last = 0; if (k === 30) { const e = { pointerId:7, pointerType:'touch', isPrimary:true, clientX:at[0], clientY:at[1], bubbles:true, cancelable:true }; (document.elementFromPoint(...at) || document.body).dispatchEvent(new PointerEvent('pointerdown', e)); } if (!X.hold(1/60)) break; k++; } const I = T.sides.inputOf(0), I0 = [I.aPressed, I.bPressed, I.cPressed, I.aDown, I.bDown, I.cDown].some(Boolean); I.stickId = null; I.stickNo = null; return [k/60, I0]; };
      const box = document.getElementById('btnA')?.getBoundingClientRect(); out.taps = [tap([innerWidth*0.5, innerHeight*0.4]), tap([innerWidth*0.12, innerHeight*0.8]), tap(box && box.width ? [box.x + box.width/2, box.y + box.height/2] : [innerWidth*0.9, innerHeight*0.8])]; }
    // made ahead a piece a frame: nothing on the first frames, all of it in the quiet, and the same picture as one made at once, or half ahead and half when it is wanted
    { const pic = ahead => { R.close(); R.state.off = false; __z = 7; open(); const M = T.M; X.state.warm = null; X.state.steps = null; const was = M.phase; M.phase = 'set'; X.warm(); const early = !!R.state.gl; X.state.from = 0; let n = 0; while (X.state.steps && n < ahead) { X.warm(); n++; } const ready = !!R.state.stage, half = !!R.state.making; M.phase = was; __z = 9; const c = T.forceDuel('tackle'); M.tut = null; c.t = 0.9; const p = draw(); return { early, n, ready, half, left:!!X.state.steps, making:!!R.state.making, sum:p.sum, colours:p.colours, why:R.state.why }; };
      out.warm = [pic(0), pic(8), pic(400)]; }
    return JSON.stringify(out); })()`));
  // a thumb lifted and put down again while the scene shows, by real touches: on the stick's side it is steering when the scene ends; on the other side it is nothing
  const thumbs = []; if (!r.none) for (const x of [130, 700]) {
    const touch = (type, dx = 0) => send('Input.dispatchTouchEvent', { type, touchPoints:type === 'touchEnd' ? [] : [{ x:x + dx, y:280, id:1 }] });
    await ev(`(() => { const T = __tryline, D = T.debug, X = T.scenes3d, R = T.replay3d; T.matchday.end(); D.startMatch(T.teams.NATIONS.find(n => n.id === 'ENG'), T.teams.NATIONS.find(n => n.id === 'SCO'), false); document.getElementById('md-skip')?.click(); const M = T.M; M.tut = null; M.phase = 'play'; M.cut = M.set = null; const p1 = M.players.filter(p => p.team === 1), p0 = M.players.filter(p => p.team === 0); Object.assign(p1[0], { x:52, y:30, down:1 }); Object.assign(M.ball, { state:'held', carrier:p0[1], f:null });
      X.state.last = -1e9; X.ruck({ team:1, x:52, y:30, tackler:p0[0] }, true); for (let i = 0; i < 40; i++) { R.state.last = 0; X.hold(1/60); } return !!X.state.ruck; })()`);
    await touch('touchStart'); const n = await ev(`(() => { const X = __tryline.scenes3d; let n = 0; while (X.state.ruck && n < 400) { __tryline.replay3d.state.last = 0; if (!X.hold(1/60)) break; n++; } return n; })()`);
    await touch('touchMove', 26); await touch('touchMove', 52); await wait(120); thumbs.push([n, ...JSON.parse(await ev(`(() => { const i = __tryline.sides.inputOf(0); return JSON.stringify([i.jx, i.jy, [i.aPressed, i.bPressed, i.cPressed, i.aDown, i.bDown, i.cDown].some(Boolean), i.flick]); })()`))]); await touch('touchEnd');
  }
  if (r.none) console.log('3D close-ups in a browser: skipped, this Chrome has no WebGL 2');
  else {
    for (const [k, v] of Object.entries(r.scenes)) ok(!v.flat && v.colours > 40 && v.moved && !v.error, `Chrome, ${k}: drawn in 3D (${JSON.stringify(v)})`);
    for (const [k, v] of Object.entries(r.grass)) { const say = `Chrome, ${k} (${JSON.stringify(v)})`; ok(!v.error && v.all > 700 && v.both > 0.97*Math.max(v.all, v.two) && v.off < 6, `${say}: the ring on the grass is the 2D one, place, size and colour`); ok(v.lane === k.endsWith('Easy') && !v.over && v.stray < 0.01*v.all && v.seen < 0.985*v.all && v.seen > 0.45*v.all, `${say}: it is under the men, and most of it is seen`); }
    ok(Object.values(r.grass).reduce((n, v) => n + v.feet, 0) >= 6, `Chrome: and there were boots standing in it (${Object.values(r.grass).map(v => v.feet)})`);
    ok(r.off, 'Chrome: with the switch off it is the 2D close-up'); ok(r.control && r.draws > 500, `Chrome: the same seed is the same match in 2D (${r.draws} draws)`); ok(r.same, 'Chrome: a match is the same, step for step and draw for draw, while it is drawn in 3D'); ok(r.t3 > 5 && !r.never, `Chrome: and it was (${r.t3} pictures, ${r.never} with it off)`);
    ok(r.ruck?.colours > 40 && r.still, 'Chrome: the jackal is drawn, and no step of the match is taken'); ok(r.held > 1.9 && r.held < 2.6, `Chrome: the world holds ${r.held.toFixed(2)} s for it`); ok(r.skip < 1 && !r.press, `Chrome: a press skips it (${r.skip.toFixed(2)} s) and is not a pass`); { const [none, part, all] = r.warm, say = JSON.stringify(r.warm); ok(!none.early && !part.early && !all.early, `Chrome: nothing is made on a match's first frame (${say})`); ok(!none.ready && part.half && !part.ready && all.ready && !all.left && all.n > 15 && all.n < 90, `Chrome: made ahead a piece a frame (${say})`); ok(all.colours > 40 && none.sum === all.sum && part.sum === all.sum && !part.making && !part.why && !all.why, `Chrome: the same picture made at once, half ahead or all ahead (${say})`); }
    ok(thumbs[0][0] < 60 && thumbs[0][1] > 0.9 && !thumbs[0][3] && !thumbs[0][4], `Chrome: a thumb back on the stick in the scene skips it, and steers when it ends (${JSON.stringify(thumbs[0])})`); ok(thumbs[1][0] < 60 && thumbs[1][1] === 0 && !thumbs[1][3], `Chrome: one on the other side skips it, and is nothing after (${JSON.stringify(thumbs[1])})`); ok(r.taps?.length === 3 && r.taps.every(([s, held]) => s < 1 && !held), `Chrome: so does a tap anywhere, and no button hears it (${JSON.stringify(r.taps)})`);
    console.log(`3D close-ups in Chrome: every outcome drawn. ${checks} checks passed in all`);
  }
} catch (e) { failed = e; } finally { browser.kill(); server.close(); await wait(300); tidy(); }
if (failed) { console.error(failed); process.exit(1); }
process.exit(0);

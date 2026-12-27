// The finish of the 3D pictures (src/look-3d.js) on the new people (src/people-3d.js). node tools/look-people.mjs (NO_BROWSER=1 leaves Chrome out, and so does GAME). In Node, as numbers: the dark is under their boots, and under
// whatever else of them is down; the turf comes up where a boot left it; and a slow phone goes one way, step by step, and settles. In Chrome, where there is one: every picture is where its shader looks for it, the grade and each switch
// reach the men, the cheap setting is 1.31's people to the pixel (tools/people/as-1.31.js), what either setting needs is made once and before play, going to the cheap one makes nothing, and what the men cost.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
process.env.SEED ??= '11';
const { T } = await import('./harness.mjs');
const D = T.debug, A = T.matchday, L = T.look3d, R = T.replay3d, X = T.scenes3d, P = T.people3d, root = new URL('../', import.meta.url);
Object.assign(D.settings(), { sound:false, presentation:false, commentary:false, fieldCalls:false }); D.view(844, 390);
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };
{ const f = fs.readFileSync(new URL(P.cfg.file, root)); P.install(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)); P.state.state = 'ready'; P.turn(true); }

/* ---------- 1. what touches the ground ---------- */
const H = P.state.H, G = P.state.A, B = Object.fromEntries(H.bones.map((b, i) => [b, i])), TRUNK = new Set(['pelvis', 'spine1', 'spine2', 'spine3', 'neck'].map(b => B[b]));
const open = (own = 0) => { A.end(); T.newMatch(0, 3, { halfLen:240, diff:1, duels:'live', humans:[own === 0, own === 1], headless:false }); D.setMode('match'); D.setTwo(false); A.begin(); T.M.tut = null; return T.M; };
const to = (m, p) => [m[0]*p[0] + m[4]*p[1] + m[8]*p[2] + m[12], m[1]*p[0] + m[5]*p[1] + m[9]*p[2] + m[13], m[2]*p[0] + m[6]*p[1] + m[10]*p[2] + m[14]];
const skin = (m, i) => { const V = G['pos.' + m.body.name], v = [V[3*i]/16000, V[3*i+1]/16000, V[3*i+2]/16000], q = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = G.weight[4*i+k]/255, o = G.bone[4*i+k]*12; if (w) for (let r = 0; r < 3; r++) q[r] += w*(m.bones[o+4*r]*v[0] + m.bones[o+4*r+1]*v[1] + m.bones[o+4*r+2]*v[2] + m.bones[o+4*r+3]); } return to(m.model, q); };
const out = new Float32Array(L.most.marks*7), tally = { boots:0, off:0, trunk:0, bare:0, stray:0, far:0 };
function under(scene, eye, name) {
  const men = scene.men.filter(m => Math.hypot(m.x - eye[0], m.y - eye[2]) < 16 && (m.near = 1)), n = L.marks(out, men, { ...scene, held:1, ball:[0, 9, 0] }, eye), M = []; assert(n < L.most.marks, `${name}: room for every mark`);
  for (let i = 0; i < n; i++) { const o = out.subarray(7*i, 7*i + 7); assert([...o].every(Number.isFinite), `${name}: a mark that is not a number`); M.push({ x:o[0], y:o[1], a:o[2], b:o[3], c:o[4], s:o[5], k:o[6] }); }
  const at = (q, x, y) => { const dx = x - q.x, dy = y - q.y; return Math.hypot((dx*q.c + dy*q.s)/q.a, (dy*q.c - dx*q.s)/q.b); }, dark = (x, y, small = false) => Math.max(0, ...M.filter(q => !small || q.b < 0.3).map(q => q.k*Math.max(0, 1 - at(q, x, y))**1.4)), low = [];
  for (const m of men) {
    for (let i = 0; i < H.corners; i += 3) { const p = skin(m, i), b = G.bone[4*i]; if (p[1] < 0.22) low.push(p); if (TRUNK.has(b) && G.part[i] === 1 && p[1] < 0.07) { tally.trunk++; if (dark(p[0], p[2]) < 0.10) tally.bare++; } }
    for (const s of ['R', 'L']) {                           // a boot flat on the turf: the middle of it, by its own corners
      let lo = 9, x = 0, y = 0, k = 0; for (let i = 0; i < H.corners; i++) if (G.part[i] === 5 && H.bones[G.bone[4*i]].endsWith(s)) { const p = skin(m, i); if (p[1] < 0.025) { x += p[0]; y += p[2]; k++; } lo = Math.min(lo, p[1]); }
      if (k > 8 && lo < 0.02) { tally.boots++; if (dark(x/k, y/k, true) < 0.30) tally.off++; }
    }
  }
  for (const q of M) if (q.b < 0.3 && q.k > 0.25) { tally.stray++; if (!low.some(p => at(q, p[0], p[2]) < 0.75)) tally.far++; }
}
{ const m = open(), c = m.players[3], end = 110.4; Object.assign(m, { phase:'play', set:null, cut:null }); Object.assign(c, { x:end - 34, y:34, vx:8, vy:0, fx:1, fy:0, down:0 }); Object.assign(m.ball, { state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null });
  for (let i = 290; i >= 1; i--) { m.stepN++; c.x = m.ball.x = end - 8*i*T.STEP; A.tick(T.STEP); } c.x = m.ball.x = end; T.arcade.scoreTry(c);
  const shot = A.state().lastTry, s = R.shot(shot); for (let k = 8; k <= 20; k++) { const sc = R.scene(shot, k/20); under(sc, R.camera(s, k/20, sc.now).eye, 'a try at ' + k/20); }
  // the turf a boot throws up comes from where its toes were
  const bits = new Float32Array(L.most.bits*12); let seen = 0, worst = 0;
  for (let k = 0; k <= 400; k++) { const sc = R.scene(shot, k/500); for (const m of sc.men) { const g = m.step; if (!g || m.speed < 3 || m.down > 0) continue; for (const [S, o] of [['R', 0], ['L', 0.5]]) { const t = g.phase + o - g.f, age = (t - Math.floor(t))*m.sc*g.length/m.speed; if (age > 0.012) continue;
    const J = P.stood(m), toe = to(m.model, J.at['toe' + S]), n = (m.near = 1, L.bits(bits, [m], { lands:[] }, 'rain', L.skies.rain, [m.x, 1, m.y])); let near = 9; for (let i = 0; i < n; i++) near = Math.min(near, Math.hypot(bits[12*i] - toe[0], bits[12*i+2] - toe[2])); seen++; worst = Math.max(worst, near); } } }
  ok(seen > 8 && worst < 0.16, `turf comes up where the boot was (${seen} strides, at most ${(worst*100).toFixed(0)} cm from the toes)`); }
for (const [kind, o] of [['tackle', 'bighit'], ['past', 'break'], ['past', 'tackled']]) { open(); const c = T.forceDuel(kind); T.M.tut = null; const F = t => X.frame(c, t, D.duelPose(c, t), D.duelPose(c, Math.max(0, t - 0.12)), D.duelCam(c)); F(0.3); Object.assign(c, { judged:c.centre, res:'perfect', out:o, act:kind === 'past' ? c.open : 1 }); for (const t of [-0.2, 0, 0.2, 0.4, 0.6]) { const f = F(c.tk + t); under(f, f.cam.eye, `${kind} ${o} ${t}`); } }
{ const m = open(); m.phase = 'play'; m.dclock = 100; const a = m.players.filter(p => p.team === 1), b = m.players.filter(p => p.team === 0); Object.assign(a[0], { x:52, y:30, down:1 }); Object.assign(b[0], { x:51, y:31, down:0.5 }); Object.assign(m.ball, { state:'held', carrier:b[1] }); X.state.last = -1e9; const S = X.ruck({ team:1, x:52, y:30, tackler:b[0], dom:true }, true); ok(S, 'a stolen ruck'); for (const t of [0.3, 0.8, 1.2, 1.6]) { const f = X.ruckFrame(S, t); under(f, f.cam.eye, 'a ruck at ' + t); } X.state.ruck = null; }
ok(tally.boots > 40 && tally.off <= tally.boots*0.02, `every boot on the turf has its shadow under it (${tally.boots} boots, ${tally.off} without)`);
ok(tally.trunk > 100 && tally.bare <= tally.trunk*0.04, `and so has a trunk that lies on it (${tally.trunk} places, ${tally.bare} without)`);
ok(tally.stray > 100 && tally.far === 0, `and no dark patch lies where nothing touches (${tally.stray} of them, ${tally.far} alone)`);

/* ---------- 2. a slow phone: the finish first, then the size of the picture, then the men of before, and then it settles ---------- */
{ const real = performance.now, st = R.state, run = cost => { let t = 1000; performance.now = () => t; P.state.slow = false; P.turn(true); Object.assign(st, { off:false, scale:0, plain:false, last:0, gaps:[], why:'', gl:null }); const seen = []; let last = 0; for (let k = 0; k < 3000; k++) { if (!R.pace()) { seen.push('2D'); break; } const now = `${st.plain ? 'cheap' : 'full'} ${P.state.on ? 'new' : 'old'} ${st.scale}`; if (seen.at(-1) !== now) { seen.push(now); last = k; } t += cost(!st.plain, P.state.on, st.scale); } assert(last < 400, `it settles (${seen})`); assert(new Set(seen).size === seen.length, `it never goes back (${seen})`); return seen.join(); };
  try {
    ok(run(() => 34) === 'full new 0', 'fast enough: all of it'); ok(run(full => (full ? 55 : 35)) === 'full new 0,cheap new 0', 'the finish is all that has to go');
    ok(run((full, on, k) => (full ? 60 : 50) - 8*k) === 'full new 0,cheap new 0,cheap new 1', 'then a smaller picture, no smaller than it has to be'); ok(run(() => 60) === 'full new 0,cheap new 0,cheap new 1,cheap new 2,cheap new 3', 'a little slow at every size: the new people stay');
    ok(run((full, on) => (on ? 90 : 30)) === 'full new 0,cheap new 1,cheap new 2,cheap new 3,cheap old 0', 'the new people are what is slow: the men of before, at the size it began with'); ok(run((full, on, k) => (on ? 95 : 60 - 10*k)) === 'full new 0,cheap new 1,cheap new 2,cheap new 3,cheap old 0,cheap old 1,cheap old 2', 'and smaller again if they need it');
    ok(run(() => 95) === 'full new 0,cheap new 1,cheap new 2,cheap new 3,cheap old 0,cheap old 1,cheap old 2,cheap old 3,2D', 'nothing helps: 2D, at the end of it'); ok(run(() => 300) === 'full new 0,cheap old 0,2D', 'no graphics chip at all: straight there');
  } finally { performance.now = real; P.state.slow = false; P.turn(true); Object.assign(st, { off:false, scale:0, plain:false, last:0, gaps:[], why:'' }); } }
console.log(`The finish on the new people: ${checks} checks passed`);

/* ---------- 3. in Chrome ---------- */
let there = false; for (const from of [import.meta.url, '/opt/node22/lib/node_modules/']) try { createRequire(from)('playwright'); there = true; break; } catch { /* the next place */ }
if (process.env.NO_BROWSER || process.env.GAME || !there) { console.log('The finish on the new people in a browser: skipped, ' + (process.env.NO_BROWSER ? 'NO_BROWSER is set' : process.env.GAME ? 'GAME is set' : 'Playwright is not installed')); process.exit(0); }
const { stage } = await import('./people/stage.mjs'), text = f => fs.readFileSync(fileURLToPath(new URL('people/' + f, import.meta.url)), 'utf8');
const { page, close } = await stage({ more:text('look.js') + '\nPROOF.L = L;\n' + text('as-1.31.js'), w:568, h:320, dpr:1 }), run = (f, ...a) => page.evaluate(x => PROOF.run(x), `(${f})(${a.map(v => JSON.stringify(v)).join()})`);
const errors = []; page.on('pageerror', e => errors.push(e.message));
try {
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; }); if (!await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))) { console.log('The finish on the new people in a browser: skipped, this Chrome has no WebGL 2'); await close(); process.exit(0); }
  ok(await run('() => L.load()') === 'ready', 'Chrome: the new people are in');
  await run(`() => {
    const gl2 = WebGL2RenderingContext.prototype, real = {}; PROOF.made = { programs:[], other:0 }; let src = new WeakMap();      // what is made on the graphics chip, and out of what
    for (const k of ['shaderSource', 'attachShader', 'linkProgram', 'bufferData', 'texImage2D']) { real[k] = gl2[k]; gl2[k] = function (a, b, ...c) { if (k === 'shaderSource') src.set(a, b); else if (k === 'attachShader') src.set(a, (src.get(a) || '') + src.get(b)); else if (k === 'linkProgram') PROOF.made.programs.push(src.get(a)); else PROOF.made.other++; return real[k].call(this, a, b, ...c); }; }
    const K = PROOF.K = {}, px = () => { const gl = R3.gl, d = new Uint8Array(4*R3.canvas.width*R3.canvas.height); gl.readPixels(0, 0, R3.canvas.width, R3.canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, d); return d; };
    K.fresh = () => { r3Close(); Object.assign(R3, { off:false, lost:0, plain:false, scale:0, why:'', last:0 }); P3.slow = false; p3Turn(true); r3Open(); };
    K.begin = () => { K.fresh(); L.open(); rnd = Math.random; };
    K.scenes = () => {                                      // a big hit as it lands, a man beaten, a stolen ruck, a try: the same each time they are painted
      const wear = s => Object.assign(s, { art:M.players.map((p, i) => ({ wearShot:16 + 2 + i%3 })) }), S = K.S = {};
      const try_ = wear(L.film(0, 22)); S.try = w => { try_.weather = w; const u = 0.9, sc = r3Scene(try_, u), { s, now } = sc; return [try_, { ...sc, cam:r3Camera(s, u, now), way:[s.dir, s.path[0]], keep:s.scorer, time:now.t, cheer:0 }]; };
      for (const [n, kind, out, t] of [['tackle', 'tackle', 'bighit', 0.45], ['step', 'past', 'break', 0.1]]) { M.cut = null; const d = L.duel(kind, 0, out, 'perfect'); d.frame(0.35); d.frame(d.c.centre); const sh = wear(d.c.s3.shot), F = d.frame(d.c.tk + t); S[n] = w => { sh.weather = w; return [sh, F]; }; }
      M.cut = null; M.phase = 'play'; M.dclock = 100; const a = M.players.filter(p => p.team === 1), b = M.players.filter(p => p.team === 0); Object.assign(a[0], { x:52, y:30, down:1 }); Object.assign(b[0], { x:51, y:31, down:0.5 }); Object.assign(M.ball, { state:'held', carrier:b[1] }); S3.last = -1e9; const k = s3Ruck({ team:1, x:52, y:30, tackler:b[0], dom:true }, true), rs = wear(k.shot); S3.ruck = null; const RF = s3RuckFrame(k, 0.95); S.ruck = w => { rs.weather = w; return [rs, RF]; };
    };
    K.paint = (n, w) => { const [shot, F] = K.S[n](w); r3PaintFrame(shot, { way:[1, 1], keep:0, time:0, cheer:0, held:1, spin:0, axis:[1, 0, 0], ...F }); return px(); };
    K.apart = (a, b, on = null, by = 9) => { let n = 0, of = 0; for (let i = 0; i < a.length; i += 4) { if (on && !on[i/4]) continue; of++; if (Math.abs(a[i] - b[i]) + Math.abs(a[i+1] - b[i+1]) + Math.abs(a[i+2] - b[i+2]) > by) n++; } return n/of; };
    K.mask = (n, w) => { const all = K.paint(n, w), was = p3Man; let without; try { p3Man = (gl, m, view, light, ...r) => (light ? undefined : was(gl, m, view, light, ...r)); without = K.paint(n, w); } finally { p3Man = was; } const on = new Uint8Array(all.length/4); let k = 0; for (let i = 0; i < on.length; i++) if (Math.abs(all[4*i] - without[4*i]) + Math.abs(all[4*i+1] - without[4*i+1]) + Math.abs(all[4*i+2] - without[4*i+2]) > 24) { on[i] = 1; k++; } return { on, k, all }; };
  }`);

  // every picture where its shader looks for it, whoever was drawn before
  const units = await run(`() => { const K = PROOF.K, bad = new Set(), seen = new Set(); K.begin(); K.scenes();
    for (const plain of [false, true]) { K.fresh(); R3.plain = plain; K.paint('ruck', 'rain'); const gl = R3.gl, own = () => { const s = R3.stage; return { uShadow:[s.shadow], uSet:[s.set], uTurf:[s.turf || s.set], uKit:[s.kit], uNum:[s.num], uNoise:[s.fine?.noise], uBump:[s.fine?.bump], uNrm:[P3.gl.tex.normal], uAlb:[P3.gl.tex.skin], uPic:Object.values(P3.gl.hair).map(h => h.t) }; };
      const look = () => { const p = gl.getParameter(gl.CURRENT_PROGRAM), was = gl.getParameter(gl.ACTIVE_TEXTURE); for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const u = gl.getActiveUniform(p, i); if (u.type !== gl.SAMPLER_2D && u.type !== gl.SAMPLER_2D_SHADOW) continue; const at = gl.getUniform(p, gl.getUniformLocation(p, u.name)); gl.activeTexture(gl.TEXTURE0 + at); const t = gl.getParameter(gl.TEXTURE_BINDING_2D); seen.add(u.name + (plain ? ' cheap' : ' full')); if (!t || !own()[u.name].includes(t)) bad.add((plain ? 'cheap ' : 'full ') + u.name); } gl.activeTexture(was); };
      for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced']) { const f = gl[k]; gl[k] = function (...a) { look(); return f.apply(this, a); }; }
      for (const n of ['ruck', 'try']) for (const w of ['day', 'rain', 'night']) K.paint(n, w); }
    return { bad:[...bad], seen:seen.size, error:R3.gl.getError(), why:R3.why }; }`);
  ok(!units.bad.length && units.seen >= 16 && !units.error && !units.why, `Chrome: every picture is where its shader looks for it (${JSON.stringify(units)})`);

  // the cheap setting is 1.31's people; the same moment is the same picture; the grade and every switch reach the men
  const cheap = await run(`() => { const K = PROOF.K, out = {}, now = p3Man; K.begin(); K.scenes(); for (const how of ['plain', 'off']) { K.fresh(); if (how === 'plain') R3.plain = true; else LOOK3D.on = false; for (const n of ['tackle', 'step', 'ruck', 'try']) for (const w of ['day', 'rain', 'night']) { const a = K.paint(n, w); let b; try { p3Man = OLD.man; b = K.paint(n, w); } finally { p3Man = now; } out[how + ' ' + n + ' ' + w] = K.apart(a, b, null, 0); } LOOK3D.on = true; } return { worst:Math.max(...Object.values(out)), n:Object.keys(out).length, why:R3.why, error:R3.gl.getError() }; }`);
  ok(cheap.worst === 0 && cheap.n === 24 && !cheap.why && !cheap.error, `Chrome: on the cheap setting they are 1.31's people, to the pixel (${JSON.stringify(cheap)})`);
  const full = await run(`() => { const K = PROOF.K, out = { again:0, men:{}, off:{} }; K.begin(); K.scenes(); const at = [['ruck', 'day'], ['tackle', 'rain'], ['try', 'night'], ['step', 'rain']], was = {};
    for (const [n, w] of at) { const m = was[n] = K.mask(n, w); out.again = Math.max(out.again, K.apart(m.all, K.paint(n, w), null, 0)); out.men[n] = m.k; }
    { const G = R3_GRADES.day, t = G.tint; G.tint = [1, 0.5, 1]; const p = K.paint('ruck', 'day'); G.tint = t; out.tint = K.apart(p, was.ruck.all, was.ruck.on); }
    for (const k of Object.keys(LOOK3D)) { LOOK3D[k] = false; K.fresh(); let men = 0, all = 0, bad = ''; for (const [n, w] of at) { const p = K.paint(n, w); men = Math.max(men, K.apart(p, was[n].all, was[n].on)); all = Math.max(all, K.apart(p, was[n].all)); } if (R3.why || R3.plain || R3.gl.getError()) bad = R3.why || 'plain or an error'; LOOK3D[k] = true; out.off[k] = { men:+men.toFixed(4), all:+all.toFixed(5), bad }; }
    return out; }`);
  ok(full.again === 0 && Object.values(full.men).every(k => k > 1500), `Chrome: the same moment is the same picture (${JSON.stringify(full.men)})`); ok(full.tint > 0.9, `Chrome: the grade reaches the men (${(full.tint*100).toFixed(0)} % of them)`);
  for (const [k, v] of Object.entries(full.off)) { ok(!v.bad && v.all > 0.0004, `Chrome, without ${k}: drawn, and it is missed (${JSON.stringify(v)})`); if (['cloth', 'shine', 'skin', 'wet', 'grade'].includes(k)) ok(v.men > 0.02, `Chrome, without ${k}: it is missed on the men (${JSON.stringify(v)})`); }

  // all of it made before play, once; and going to the cheap setting in play makes nothing
  const warm = await run(`() => { const K = PROOF.K, made = PROOF.made, twice = () => made.programs.length - new Set(made.programs).size, out = { cuts:[] }, quiet = () => { M.phase = 'set'; M.cut = null; S3.warm = S3.steps = null; s3Warm(); S3.from = 0; R3.last = -1e9; }, clear = () => { made.programs = []; made.other = 0; };
    K.begin(); K.scenes(); K.fresh(); clear(); quiet(); let n = 0; for (; n < 2000 && S3.steps; n++) s3Warm(); out.warm = { n, programs:made.programs.length, twice:twice(), gl:!!R3.gl, why:R3.why, plain:R3.plain };
    M.phase = 'play'; clear(); K.paint('ruck', M.weather || matchConditions()); out.first = { programs:made.programs.length, other:made.other };
    const now = performance.now, w = matchConditions(); let t = now.call(performance), k = 0; clear(); performance.now = () => t; R3.last = 0; try { for (; k < 80 && !R3.plain; k++) { t += 60; r3Pace(); K.paint('ruck', w); } } finally { performance.now = now; } K.paint('ruck', w); out.cheap = { k, programs:made.programs.length, other:made.other, plain:R3.plain, on:P3.on };
    quiet(); for (n = 0; n < 2000 && S3.steps; n++) s3Warm(); out.after = { n, programs:made.programs.length };
    // begun, and a scene wants it part of the way: it is finished, once, and there is no loose end
    for (const cut of [2, 9, 26, 40, 48, 54]) { K.fresh(); clear(); quiet(); for (n = 0; n < cut && S3.steps; n++) s3Warm(); const begun = made.programs.length; M.phase = 'play'; K.paint('ruck', w); const then = made.programs.length; M.phase = 'set'; R3.last = -1e9; for (n = 0; n < 2000 && S3.steps; n++) s3Warm(); out.cuts.push({ cut, begun, then, end:made.programs.length, twice:twice(), left:!!(S3.steps || R3.making || P3.making || R3.spare), why:R3.why }); }
    // a scene with nothing made ahead, on a slow phone: the full picture shows while the cheap one is made, a program a frame
    { K.fresh(); M.phase = 'play'; K.paint('ruck', w); t = now.call(performance); performance.now = () => t; R3.last = 0; let most = 0; k = 0; try { for (; k < 120 && !R3.plain; k++) { t += 60; clear(); r3Pace(); K.paint('ruck', w); most = Math.max(most, made.programs.length); } } finally { performance.now = now; } clear(); K.paint('ruck', w); out.cold = { k, most, plain:R3.plain, left:made.programs.length + made.other }; }
    // rain: its lamps are lit on the full setting only, so the two have a ground each
    { K.fresh(); M.phase = 'play'; K.paint('ruck', 'rain'); while (typeof r3SpareStep === 'function' && !r3SpareStep()); clear(); R3.plain = true; K.paint('ruck', 'rain'); out.rain = made.programs.length + made.other; }
    // a driver that will not have the people's full shaders
    { K.fresh(); const P = WebGL2RenderingContext.prototype, link = P.getProgramParameter; let no = 0; P.getProgramParameter = function (p, q) { if (q === this.LINK_STATUS && !no && /uIris/.test(made.programs.at(-1)) && /uTint/.test(made.programs.at(-1))) { no++; return false; } return link.call(this, p, q); }; let a; try { a = K.paint('ruck', 'day'); } catch (e) { out.threw = e.message; } P.getProgramParameter = link; const s = a && K.apart(a, (R3.why = '', K.fresh(), R3.plain = true, K.paint('ruck', 'day')), null, 0); out.refused = { no, same:s, off:R3.off }; }
    return out; }`);
  ok(warm.warm.gl && !warm.warm.plain && !warm.warm.why && warm.warm.twice === 0 && warm.first.programs + warm.first.other === 0, `Chrome: all of it is made in the quiet, once, and the first scene makes nothing (${JSON.stringify([warm.warm, warm.first])})`);
  ok(warm.cheap.plain && warm.cheap.on && warm.cheap.programs + warm.cheap.other === 0, `Chrome: going to the cheap setting in play makes nothing (${JSON.stringify(warm.cheap)})`); ok(warm.after.programs === 0, `Chrome: nor does the next quiet (${JSON.stringify(warm.after)})`);
  for (const v of warm.cuts) ok(v.twice === 0 && !v.left && !v.why && v.end === warm.warm.programs, `Chrome: wanted ${v.cut} steps in, it is finished, once (${JSON.stringify(v)})`);
  ok(warm.cold.plain && warm.cold.most <= 1 && warm.cold.left === 0, `Chrome: with nothing made ahead it is made a program a frame, behind the full picture (${JSON.stringify(warm.cold)})`); ok(warm.rain === 0, `Chrome: in the rain too (${warm.rain})`);
  ok(warm.refused.no === 1 && warm.refused.same === 0 && !warm.refused.off && !warm.threw, `Chrome: a driver that refuses the people's full shaders gets the cheap picture (${JSON.stringify(warm.refused)} ${warm.threw || ''})`);

  // what the men cost, on this machine: the two settings by turns
  const cost = await run(`() => { const K = PROOF.K, t = { full:[], cheap:[] }; K.begin(); K.scenes(); const men = K.S.ruck('day'); for (let i = 0; i < 13; i++) for (const k of ['full', 'cheap']) { R3.plain = k === 'cheap'; const at = p => { const was = p3Man; if (!p) p3Man = () => {}; const a = performance.now(); K.paint('ruck', 'day'); p3Man = was; return performance.now() - a; }; at(1); const a = at(1), b = at(0); if (i) t[k].push([a, a - b]); } R3.plain = false; const q = (l, i) => l.map(v => v[i]).sort((a, b) => a - b)[l.length >> 1]; return Object.fromEntries(Object.entries(t).map(([k, l]) => [k, [q(l, 0), q(l, 1)]])); }`);
  ok(cost.full[1] < cost.cheap[1]*1.25 + 3, `Chrome: the men cost ${cost.full[1].toFixed(0)} ms of a frame, and ${cost.cheap[1].toFixed(0)} on the cheap setting`); ok(!errors.length, 'no page errors: ' + errors.join('; '));
  console.log(`The finish on the new people in Chrome: a frame ${cost.full[0].toFixed(0)} ms, the men ${cost.full[1].toFixed(0)} of it; cheap ${cost.cheap[0].toFixed(0)} and ${cost.cheap[1].toFixed(0)}, drawn without a graphics chip. ${checks} checks passed in all`);
} finally { await close(); }
process.exit(0);

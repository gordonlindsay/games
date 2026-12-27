// How the 3D pictures are finished (src/look-3d.js). node tools/look-3d.mjs (NO_BROWSER=1 leaves Chrome out, and so does GAME). In Node, as numbers: the two textures tile and are the same each time, no chance of the game's is read, what
// is thrown up is worked out from the moment and is none with Reduced Motion, nothing asks for more room than it has, a slow phone goes to the cheap setting before a smaller picture, and the download it adds. In Chrome, where there is
// one: every shader compiles with every switch on, off, and off in turn, each switch changes the picture, the cheap setting is chosen where frames are slow and still draws, a driver that refuses the new shaders gets the cheap ones, and what a frame costs beside it.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
process.env.SEED ??= '11';
const { T, rndCalls } = await import('./harness.mjs');
const D = T.debug, A = T.matchday, L = T.look3d, R = T.replay3d, X = T.scenes3d, S = D.settings(), root = fileURLToPath(new URL('../', import.meta.url));
Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false }); D.view(844, 390);
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };

/* ---------- 1. the two textures ---------- */
const calls = rndCalls(), { noise, bump } = L.detail(), N = 256;
ok(noise.length === N*N*4 && bump.length === N*N*4, 'two small textures');
for (const [name, t] of [['noise', noise], ['bump', bump]]) for (let c = 0; c < 4; c++) {
  let low = 255, high = 0, sum = 0, seam = 0, inside = 0; for (let i = c; i < t.length; i += 4) { low = Math.min(low, t[i]); high = Math.max(high, t[i]); sum += t[i]; }
  for (let i = 0; i < N; i++) { const at = (x, y) => t[4*(y*N + x) + c]; seam += Math.abs(at(0, i) - at(N - 1, i)) + Math.abs(at(i, 0) - at(i, N - 1)); inside += Math.abs(at(128, i) - at(127, i)) + Math.abs(at(i, 128) - at(i, 127)); }
  ok(high - low > 90, `${name} ${c}: there is something in it (${low} to ${high})`); ok(sum/(N*N) > 95 && sum/(N*N) < 160, `${name} ${c}: even, on the whole (${(sum/N/N).toFixed(0)})`); ok(seam < inside*1.8 + 2*N*3, `${name} ${c}: it tiles with no seam (${seam} at the edge, ${inside} within)`);
}
ok(L.detail().noise === noise, 'made once'); ok(rndCalls() === calls, "no chance of the game's read");
ok(R.bones && Object.keys(L.matter).length === 12 && Object.values(L.matter).every(m => m.length === 4 && m.every(Number.isFinite)), 'a shine for every part of a man');
for (const [k, g] of Object.entries(L.grades)) ok(g.sat > 0.85 && g.sat < 1.15 && g.tint.every(v => Math.abs(v - 1) < 0.08) && g.punch < 0.5, `${k}: the grade is a gentle one`);

/* ---------- 2. a real try, and a tackle: what touches the ground and what is thrown up ---------- */
const open = (own = 0) => { A.end(); T.newMatch(0, 3, { halfLen:240, diff:1, duels:'live', humans:[own === 0, own === 1], headless:false }); D.setMode('match'); D.setTwo(false); A.begin(); T.M.tut = null; return T.M; };
const m = open(), c = m.players[3], end = 110.4; Object.assign(m, { phase:'play', set:null, cut:null }); Object.assign(c, { x:end - 34, y:34, vx:8, vy:0, fx:1, fy:0, down:0 }); Object.assign(m.ball, { state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null });
for (let i = 290; i >= 1; i--) { m.stepN++; c.x = m.ball.x = end - 8*i*T.STEP; A.tick(T.STEP); } c.x = m.ball.x = end; T.arcade.scoreTry(c);
const shot = A.state().lastTry, s = R.shot(shot), marks = new Float32Array(L.most.marks*7), bits = new Float32Array(L.most.bits*12); let most = [0, 0], air = 0, burst = 0;
const paint = (scene, eye, w = 'rain') => { marks.fill(0); bits.fill(0); const a = L.marks(marks, scene.men, scene, eye), b = L.bits(bits, scene.men, scene, w, L.skies[w], eye); assert([...marks.subarray(0, a*7), ...bits.subarray(0, b*12)].every(Number.isFinite), 'a number is not a number'); most = [Math.max(most[0], a), Math.max(most[1], b)]; for (let i = 0; i < b; i++) assert(bits[12*i+1] > 0 && bits[12*i+1] < 3 && bits[12*i+3] < 0.05, `turf ${bits[12*i+1].toFixed(2)} m up`); return [a, b, bits.slice(0, b*12)]; };
for (let k = 0; k <= 200; k++) { const sc = R.scene(shot, k/200), cam = R.camera(s, k/200, sc.now), [, b, was] = paint(sc, cam.eye); if (k%20 === 0) { paint(R.scene(shot, 0.3), cam.eye); const [, b2, again] = paint(R.scene(shot, k/200), cam.eye); ok(b === b2 && again.every((v, i) => v === was[i]), `at ${k/200}: the same moment is the same turf in the air`); } if (b) air++; if (sc.lands.length) burst++; }
ok(air > 60, `a sprint throws some up (${air} of 201 moments)`); ok(burst > 5, `and so does the dive (${burst} moments)`); ok(most[0] < L.most.marks && most[1] < L.most.bits, `room for all of it: ${most} of ${L.most.marks}, ${L.most.bits}`);
{ const sc = R.scene(shot, 0.95), eye = R.camera(s, 0.95, sc.now).eye, full = paint(sc, eye)[0]; L.cfg.contact = false; const plain = paint(sc, eye)[0]; L.cfg.contact = true; ok(full > plain && plain === sc.men.length + (sc.held < 0.5 || sc.ball[1] < 0.35 ? 1 : 0), `a shadow where each boot and body touches (${full}, and ${plain} without)`); }
{ const sc = R.scene(shot, 0.5), eye = R.camera(s, 0.5, sc.now).eye; D.setRM(true); ok(paint(sc, eye)[1] === 0, 'Reduced Motion: nothing in the air'); D.setRM(false); L.cfg.spray = false; ok(paint(sc, eye)[1] === 0, 'switched off: nothing in the air'); L.cfg.spray = true; }
{ const k = open(), d = T.forceDuel('tackle'); k.tut = null; const F = t => X.frame(d, t, D.duelPose(d, t), D.duelPose(d, t - 0.12), D.duelCam(d)); F(d.centre); Object.assign(d, { judged:d.centre, res:'perfect', out:'bighit', act:1 }); ok(F(d.tk - 0.05).lands.length === 0 && F(d.tk + 0.4).lands.length > 0, 'a big hit lands, and not before it is made'); }
const list = new Float32Array(L.near.most*2); let patches = 0;
for (let i = 0; i < 24; i++) for (const high of [0.8, 1.2, 2.5, 4]) for (const fov of [0.6, 0.75]) { const a = i/24*6.283, eye = [60 + 3.3*i%7, high, 35], at = [eye[0] + Math.cos(a)*5, 0.8, 35 + Math.sin(a)*5], [n, far] = L.blades({ eye, at, fov }, L.look(eye, at), list); patches = Math.max(patches, n); assert(n > 0 && far <= n && n <= L.near.most, `${n} metres of grass, ${far} far`); }
ok(L.blades({ eye:[60, 9, 35], at:[70, 1, 35], fov:0.6 }, L.look([60, 9, 35], [70, 1, 35]), list)[0] === 0, 'none from high up, where no blade is seen'); ok(patches < L.near.most, `blades in ${patches} metres at the most, room for ${L.near.most}`);
ok(rndCalls() - calls >= 0 && (() => { const n = rndCalls(); paint(R.scene(shot, 0.6), R.camera(s, 0.6, R.scene(shot, 0.6).now).eye); return rndCalls() === n; })(), "drawing reads no chance of the game's");

/* ---------- 3. a slow phone ---------- */
{ const real = performance.now, st = R.state, run = (gap, n) => { let t = 1000; performance.now = () => t; Object.assign(st, { off:false, scale:0, plain:false, last:0, gaps:[], why:'' }); const seen = []; for (let k = 0; k < n && R.pace(); k++) { t += gap; const now = `${st.plain ? 'cheap' : 'full'} ${st.scale}`; if (seen.at(-1) !== now) seen.push(now); } return seen; };
  try { ok(run(16.7, 200).join() === 'full 0' && run(33.4, 200).join() === 'full 0', 'sixty and thirty a second: the full setting'); ok(run(50, 200).join() === 'full 0,cheap 0,cheap 1,cheap 2,cheap 3', `slower: the cheap setting first, and then a smaller picture (${run(50, 200)})`); ok(run(90, 40).slice(0, 2).join() === 'full 0,cheap 1', 'slower still: both at once'); }
  finally { performance.now = real; Object.assign(st, { off:false, scale:0, plain:false, last:0, gaps:[], why:'' }); } }

/* ---------- 4. what it adds to the download ---------- */
{ const src = f => fs.readFileSync(path.join(root, 'src', f), 'utf8'), ground = src('ground-3d.js'), own = src('look-3d.js').length + ground.indexOf('/* ---------- the camera') - ground.indexOf('/* The full setting: leaves'); ok(own < 52000 && zlib.gzipSync(src('look-3d.js')).length < 20000, `${own} characters of it, under the 60 KB it may be`); }
console.log(`3D finish: ${checks} checks passed`);

/* ---------- 5. in Chrome ---------- */
let chromium = null; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch { /* not here */ }
if (process.env.NO_BROWSER || process.env.GAME || !chromium) { console.log('3D finish in a browser: skipped, ' + (process.env.NO_BROWSER ? 'NO_BROWSER is set' : process.env.GAME ? 'GAME is set' : 'Playwright is not installed')); process.exit(0); }
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
const server = http.createServer((q, r) => { const f = path.resolve(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch({ args:['--enable-unsafe-swiftshader'] });
try {
  const p = await (await browser.newContext({ viewport:{ width:844, height:390 }, deviceScaleFactor:1, serviceWorkers:'block' })).newPage(), errors = []; p.on('pageerror', e => errors.push(e.message)); await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction(() => window.__tryline?.look3d && document.readyState === 'complete');
  const r = await p.evaluate(() => { const T = __tryline, D = T.debug, A = T.matchday, R = T.replay3d, L = T.look3d, S = D.settings(), out = { off:{}, weather:{} }; window.requestAnimationFrame = () => 0;
    if (!document.createElement('canvas').getContext('webgl2')) return { none:true };
    Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false }); T.newMatch(0, 1, { halfLen:240, diff:1, duels:'live', headless:false }); D.setMode('match'); D.setTwo(false); A.begin();
    const m = T.M, c = m.players[3], end = 110.4; Object.assign(m, { phase:'play', set:null, cut:null }); Object.assign(c, { x:end - 34, y:34, vx:8, vy:0, fx:1, fy:0, down:0 }); Object.assign(m.ball, { state:'held', carrier:c, x:c.x, y:c.y, z:0, f:null }); for (let i = 290; i >= 1; i--) { m.stepN++; c.x = m.ball.x = end - 8*i*T.STEP; A.tick(T.STEP); } c.x = m.ball.x = end; T.arcade.scoreTry(c); m.paused = true;
    const cv = document.querySelector('canvas'), g = cv.getContext('2d'), look = (w, u, v = 'county') => { A.state().lastTry.weather = w; A.state().ground = { ...A.state().ground, id:v }; R.state.last = 0; const done = A.drawReplay(u); return { done, px:g.getImageData(0, 0, cv.width, cv.height).data, error:R.state.gl?.getError(), why:R.state.why, gl:!!R.state.gl, plain:R.state.plain }; };
    const apart = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i+1] - b[i+1]) + Math.abs(a[i+2] - b[i+2]) > 9) n++; return n/(a.length/4); }, fresh = () => { R.close(); Object.assign(R.state, { off:false, lost:0, plain:false, scale:0, why:'' }); };
    const moments = [['day', 0.93], ['rain', 0.9], ['night', 0.88]], full = {}; for (const [w, u] of moments) { const a = look(w, u); full[w] = a.px; out.weather[w] = { done:a.done, gl:a.gl, error:a.error, why:a.why, plain:a.plain, fine:!!R.state.stage?.fine, again:apart(a.px, look(w, u).px) }; }
    // each switch off in turn: it compiles, and something is not there
    for (const k of Object.keys(L.cfg)) { fresh(); L.cfg[k] = false; let gone = 0, bad = ''; for (const [w, u] of moments) { const a = look(w, u); if (!a.done || !a.gl || a.error || a.why || a.plain) bad += `${w}: ${a.why || a.error || 'not drawn'} `; gone = Math.max(gone, apart(a.px, full[w])); } L.cfg[k] = true; out.off[k] = { gone, bad }; }
    fresh(); for (const k of Object.keys(L.cfg)) if (k !== 'on') L.cfg[k] = false; { const a = look('rain', 0.9); out.bare = { done:a.done, why:a.why, error:a.error, plain:a.plain }; } for (const k in L.cfg) L.cfg[k] = true;
    // the cheap setting is the picture as it was before any of this
    fresh(); L.cfg.on = false; const was = moments.map(([w, u]) => look(w, u).px); L.cfg.on = true; fresh(); look('day', 0.93); R.state.plain = true; out.cheap = Math.max(...moments.map(([w, u], i) => apart(look(w, u).px, was[i]))); out.cheapDrawn = R.state.gl.getError() === 0 && !R.state.why;
    // chosen by itself: frames 60 ms apart
    { fresh(); const real = performance.now, st = R.state; let t = real.call(performance); performance.now = () => t; A.state().lastTry.weather = 'day'; st.last = 0; let n = 0, all = true; while (!st.plain && n < 60) { all = A.drawReplay(0.5 + n/200) && all; t += 60; n++; } const next = A.drawReplay(0.9); performance.now = real; out.slow = { n, all, next, plain:st.plain, off:st.off, gl:!!st.gl }; }
    // a driver that will not have the new ones
    { fresh(); const P = WebGL2RenderingContext.prototype, link = P.getProgramParameter; let refused = 0; P.getProgramParameter = function (p, k) { if (k === this.LINK_STATUS && !refused) { refused++; return false; } return link.call(this, p, k); }; const a = look('day', 0.93); P.getProgramParameter = link; out.refused = { refused, done:a.done, gl:a.gl, plain:a.plain, off:R.state.off, same:apart(a.px, was[0]) }; }
    // what a frame costs beside the cheap one, by turns, on this machine
    { fresh(); const px = new Uint8Array(4), take = plain => { R.state.plain = plain; R.state.last = 0; const t = performance.now(); A.drawReplay(0.93); const gl = R.state.gl; gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return performance.now() - t; }, a = [], b = []; A.state().lastTry.weather = 'day'; const fine = []; look('day', 0.93); for (let i = 0; i < 15; i++) a.push(take(false)); take(true); for (let i = 0; i < 15; i++) b.push(take(true)); const q = l => l.sort((x, y) => x - y)[l.length >> 2]; out.cost = [q(a), q(b)]; }
    fresh(); return out; });
  if (r.none) console.log('3D finish in a browser: skipped, this Chrome has no WebGL 2');
  else {
    for (const [w, v] of Object.entries(r.weather)) ok(v.done && v.gl && v.fine && !v.plain && !v.error && !v.why && v.again === 0, `Chrome, ${w}: every shader compiles, and the same moment is the same picture (${JSON.stringify(v)})`);
    for (const [k, v] of Object.entries(r.off)) ok(!v.bad && v.gone > 0.0004, `Chrome, without ${k}: drawn, and it is missed (${JSON.stringify(v)})`);
    ok(r.bare.done && !r.bare.why && !r.bare.error && !r.bare.plain, `Chrome, with every switch but the first off: drawn (${JSON.stringify(r.bare)})`); ok(r.cheap === 0 && r.cheapDrawn, `Chrome: the cheap setting is the picture as it was, to the pixel (${r.cheap})`);
    ok(r.slow.plain && r.slow.all && r.slow.next && !r.slow.off && r.slow.gl && r.slow.n <= 32, `Chrome: slow frames get the cheap setting by themselves, still in 3D (${JSON.stringify(r.slow)})`); ok(r.refused.refused === 1 && r.refused.done && r.refused.gl && r.refused.plain && !r.refused.off && r.refused.same === 0, `Chrome: a driver that refuses a new shader gets the cheap ones (${JSON.stringify(r.refused)})`);
    ok(r.cost[0] < r.cost[1]*1.5 + 4, `Chrome: a frame ${r.cost[0].toFixed(0)} ms, the cheap one ${r.cost[1].toFixed(0)} ms`); ok(!errors.length, 'no page errors: ' + errors.join('; '));
    console.log(`3D finish in Chrome: every switch, the cheap setting and a refused shader. A frame ${r.cost[0].toFixed(0)} ms, the cheap one ${r.cost[1].toFixed(0)} ms, drawn without a graphics chip. ${checks} checks passed in all`);
  }
} finally { await browser.close(); server.close(); }
process.exit(0);

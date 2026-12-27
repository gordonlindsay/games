// The 3D replay's new people (src/people-3d.js). node tools/people-3d.mjs. In Node, as numbers: the file, six bodies, every pose the replay and the close-ups have on each of them, a planted foot; then the replay's and the
// close-ups' own checks again with the new people in them (PEOPLE=1). In Chrome, where there is one: they come in by themselves, are drawn, give way to the men of before when a phone is slow, and a game whose file never comes plays as before
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const { T } = await import('./harness.mjs');
const { peopleAsset } = await import('./build.mjs');
const root = fileURLToPath(new URL('../', import.meta.url)), P = T.people3d, R = T.replay3d, X = T.scenes3d;
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };

/* ---------- 1. the file ---------- */
const [name] = peopleAsset(), f = fs.readFileSync(path.join(root, name)); ok(P.cfg.file === name, 'the game loads the file that is there');
ok(f.length < 1.2e6, `the whole of it is ${(f.length/1024).toFixed(0)} KB`);
const H = P.install(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)), A = P.state.A;
ok(H.corners < 65536 && Math.max(...A.index) < H.corners && A.index.length === H.triangles*3, 'every triangle has its corners');
for (let i = 0; i < H.corners; i++) { const w = [0, 1, 2, 3].reduce((s, k) => s + A.weight[4*i+k], 0); assert(w === 255 && [0, 1, 2, 3].every(k => A.bone[4*i+k] < H.bones.length), `corner ${i}: its weights`); } checks++;
for (const [k, [o, n]] of Object.entries(H.pictures)) ok(f.subarray(8 + f.readUInt32LE(4) + o, 8 + f.readUInt32LE(4) + o + n).toString('latin1', 8, 12) === 'WEBP', `${k}: a picture`);
for (const s of R.styles) ok(P.wear[s] && P.wear[s].every(h => H.hair[h] && H.pictures['hair-' + h]), `${s}: every hair style of the game has something to wear`);

/* ---------- 2. every pose on every body ---------- */
P.state.state = 'ready'; P.turn(true);
const bodies = []; for (const b of Object.keys(R.builds)) for (const g of [0, 1]) bodies.push(R.body(b, g));
ok(bodies.every(b => b.pp) && new Set(bodies.map(b => b.key)).size === 6, 'six bodies');
const N = H.bones.length, det = r => r[0]*(r[5]*r[10] - r[6]*r[9]) - r[1]*(r[4]*r[10] - r[6]*r[8]) + r[2]*(r[4]*r[9] - r[5]*r[8]); let deep = 0, arms = 0, where = '';
for (const B of bodies) {
  const V = A['pos.' + B.name]; let top = 0, low = 9; for (let i = 2; i < V.length; i += 3) { top = Math.max(top, V[i]/16000); low = Math.min(low, V[i]/16000); } ok(top > 1.76 && top < 1.86 && low > -0.02 && low < 0.03, `${B.key}: 1.8 metres tall with the boots on the ground (${low} to ${top})`);
  const C = R.clips(B), S = X.clips(B);
  for (const [n, keys] of [...Object.entries(C), ...Object.entries(C.ball).map(([k, v]) => ['ball ' + k, v]), ...Object.entries(S)]) if (n !== 'ball') keys.forEach((q, i) => {
    ok(q.length === R.pose && q.every(Number.isFinite), `${B.key} ${n} ${i}: a pose of numbers`); const J = R.solve(q, B);
    for (let b = 0; b < N; b++) assert(Math.abs(det(J.bones.subarray(b*12, b*12 + 12)) - 1) < 0.01, `${B.key} ${n} ${i}: ${H.bones[b]} keeps its shape`);
    const l = P.low(J.bones, B, 1), z = Math.min(l[0], l[1], l[2]); if (z < deep) { deep = z; where = `${B.key} ${n} ${i}`; } arms = Math.min(arms, l[3]);
  });
}
ok(arms > -0.10, `nor a hand by more than a few fingers (${(arms*100).toFixed(1)} cm)`); ok(deep > -0.05, `nobody more than a few centimetres into the turf (${(deep*100).toFixed(1)} cm: ${where})`);

/* ---------- 3. a planted foot stays, on its toes ---------- */
let slip = 0; const tj = (J, B) => { const b = H.bones.indexOf('footR')*12, a = B.J.toeR[0]; return J.bones[b+4]*a[0] + J.bones[b+5]*a[1] + J.bones[b+6]*a[2] + J.bones[b+7]; };
for (const B of bodies) for (const v of [1, 1.8, 3, 4.5, 6, 7.5, 9]) { const g = R.gait(v), q = new Float32Array(R.pose); let from = null; for (let k = 0; k <= 40; k++) { const phase = g.f*0.92*k/40, y = tj(R.solve(R.stride(q, B, phase, g), B), B) + phase*g.length; from ??= y; slip = Math.max(slip, Math.abs(y - from)); } }
ok(slip < 0.05, `a planted foot slides ${(slip*100).toFixed(1)} cm`);
console.log(`The new people: ${checks} checks passed (a planted foot slides at most ${(slip*100).toFixed(1)} cm, and the deepest anyone goes is ${(-deep*100).toFixed(1)} cm)`);

/* ---------- 4. the replay's and the close-ups' own checks, with the new people ---------- */
if (!process.env.QUICK) for (const t of ['replay-3d', 'scenes-3d']) { const r = spawnSync(process.execPath, [path.join(root, 'tools', t + '.mjs')], { env:{ ...process.env, PEOPLE:'1', NO_BROWSER:'1' }, encoding:'utf8', maxBuffer:1e8 }); assert(r.status === 0, `${t} with the new people:\n${(r.stderr || r.stdout).slice(-2500)}`); console.log('  with the new people: ' + r.stdout.trim().split('\n')[0]); }

/* ---------- 5. in Chrome ---------- */
ok(fs.readFileSync(path.join(root, 'sw.js'), 'utf8').includes(name), 'the service worker keeps the file, so they are there offline');
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
if (process.env.NO_BROWSER || process.env.GAME || !chrome || typeof WebSocket === 'undefined') { console.log('The new people in a browser: skipped'); process.exit(0); }
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png' }; let gone = false;
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'), f = path.join(root, u); if (u === '/sw.js' || (gone && u.includes('/people/')) || !f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control':'no-store' }); fs.createReadStream(f).pipe(r); });
await new Promise(go => server.listen(0, '127.0.0.1', go));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tryline-p3-')), wait = ms => new Promise(go => setTimeout(go, ms));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), 'about:blank'], { stdio:'ignore' });
let failed = null, dead = null; browser.on('error', e => { dead = e; });
try {
  let port = 0; for (let i = 0; i < 300 && !port && !dead; i++) { await wait(200); try { port = +fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
  if (!port) throw Error('Chrome did not start');
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method:'PUT' })).json(), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((go, no) => { ws.onopen = go; ws.onerror = () => no(Error('Chrome closed before it answered')); });
  let id = 0; const pending = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id).go(m); pending.delete(m.id); } }; const lose = why => { for (const p of pending.values()) p.no(Error(why)); pending.clear(); }; ws.onclose = () => lose('Chrome closed part of the way through'); setTimeout(() => lose('no answer in three minutes'), 180000).unref();
  const send = (method, params = {}) => new Promise((go, no) => { pending.set(++id, { go, no }); ws.send(JSON.stringify({ id, method, params })); }), ev = async x => { const r = await send('Runtime.evaluate', { expression:x, returnByValue:true, awaitPromise:true }), e = r.result?.exceptionDetails; if (e || r.error) throw Error(r.error?.message || e.exception?.description || e.text); return r.result.result.value; };
  await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width:844, height:390, deviceScaleFactor:1, mobile:true }); await send('Page.addScriptToEvaluateOnNewDocument', { source:'window.requestAnimationFrame = () => 0;' });
  const visit = async () => {
    await send('Page.navigate', { url:`http://127.0.0.1:${server.address().port}/index.html?${Date.now()}` }); for (let i = 0; i < 200; i++) { await wait(150); if (await ev('!!window.__tryline && document.readyState === "complete"')) break; }
    return JSON.parse(await ev(`(async () => { const T = __tryline, D = T.debug, A = T.matchday, X = T.scenes3d, R = T.replay3d, P = T.people3d, S = D.settings(), out = { scenes:{} };
      if (!document.createElement('canvas').getContext('webgl2')) return JSON.stringify({ none:true }); Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false });
      const cv = document.querySelector('canvas'), g = cv.getContext('2d'), look = () => { const d = g.getImageData(0, 0, cv.width, cv.height).data, seen = new Set(); let s = 0; for (let i = 0; i < d.length; i += 388) { seen.add((d[i] >> 4)*256 + (d[i+1] >> 4)*16 + (d[i+2] >> 4)); s = (Math.imul(s, 31) + d[i] + d[i+1]*3 + d[i+2]*7) >>> 0; } return { sum:s, colours:seen.size }; };
      const open = () => { A.end(); T.newMatch(0, 3, { halfLen:240, diff:1, duels:'live', headless:false }); D.setMode('match'); D.setTwo(false); A.begin(); T.M.tut = null; }, draw = () => { R.state.last = 0; const v = cv.width/innerWidth; g.setTransform(v, 0, 0, v, 0, 0); D.drawCut(); return look(); };
      // as a match begins: the warm-up asks for them, and has them on the graphics chip before any scene
      open(); const was = T.M.phase; T.M.phase = 'set'; X.warm(); X.state.from = 0; let n = 0; for (; n < 900 && (X.state.steps || !n); n++) { X.warm(); if (P.state.state === 'loading') await new Promise(go => setTimeout(go, 15)); } T.M.phase = was; out.warm = { n, on:P.state.on, state:P.state.state, up:!!P.state.gl, seen:!!P.state.gl?.lit.man && !!P.state.gl?.lit.shade && !!P.state.gl?.lit.hair };
      // a scene wanted part way through that: it finishes what was begun, and nothing goes up twice
      if (P.state.on) { R.close(); R.state.off = false; open(); X.state.warm = X.state.steps = null; const ph = T.M.phase; T.M.phase = 'set'; X.warm(); X.state.from = 0; for (let i = 0; i < 300 && !P.state.making; i++) X.warm(); X.warm(); X.warm(); const half = !!P.state.making; T.M.phase = ph; const c = T.forceDuel('tackle'); T.M.tut = null; c.t = c.win[0]; const a = draw(), G = P.state.gl; T.M.cut = null; T.M.phase = 'set'; R.state.last = -1e9; for (let i = 0; i < 300 && X.state.steps; i++) X.warm(); T.M.phase = ph; out.half = { half, once:!!G && P.state.gl === G, left:!!P.state.making || !!X.state.steps, colours:a.colours, why:R.state.why }; }
      for (const [kind, o, res] of [['tackle', 'bighit', 'perfect'], ['tackle', 'missed', 'late'], ['past', 'break', 'perfect'], ['pass', 'drawn', 'perfect'], ['block', 'intercept', 'perfect']]) { open(); const c = T.forceDuel(kind); T.M.tut = null; c.t = c.win[0] + 0.02; const a = draw(); Object.assign(c, { judged:c.centre, res, out:o, act:kind === 'past' ? c.open : kind === 'pass' ? 'pass' : 1 }); c.t = c.tk + 0.3; const b = draw(); out.scenes[kind] = { flat:!!c.flat, why:R.state.why, on:P.state.on, colours:Math.min(a.colours, b.colours), moved:a.sum !== b.sum, error:R.state.gl.getError() }; }
      { open(); const c = T.forceDuel('tackle'); T.M.tut = null; c.t = c.win[0] - 0.2; const a = draw(), b = draw(), had = P.state.on; P.drop(); const d = draw(); out.drop = { had, same:a.sum === b.sum, other:a.sum !== d.sum, on:P.state.on, flat:!!c.flat, colours:d.colours }; }
      // the hoops of a shirt, black on white, on him alone: each edge followed across the middle of his body, column by column, and how far it is from an even curve, in centimetres
      if (P.state.on || P.state.state === 'ready') { open(); P.state.slow = false; P.turn(true); const M = T.M, p = M.players[3], kit = { ...M.kit[p.team] }; Object.assign(M.kit[p.team], { fill:'#000000', trim:'#ffffff', design:'hoops', hoops:true, third:null }); R.state.stage.key = ''; Object.assign(R.state, { off:false, plain:false, scale:0 }); out.hoops = {};
        const shot = { weather:'day', art:M.players.map(() => ({ wearShot:0 })), frames:[] }, still = { ball:[60, 0.1, 40], axis:[1, 0, 0], way:[1, 1], keep:0, time:1, cheer:0, held:1, spin:0 };
        for (const g of [0, 1]) { const B = R.body('medium', g), C = R.clips(B), run = R.stride(new Float32Array(R.pose), B, 0.55, R.gait(6), 0, 0);
          for (const [name, q, back, up, from, to] of [['standing, front', C.idle[0], 0, 0, -0.10, 0.22], ['standing, back', C.idle[0], 1, 0, -0.10, 0.22], ['stooping, back', C.tackle[0], 1, 4, -0.16, 0.16], ['stepping, back', C.sidestep[2], 1, 2, -0.16, 0.16], ['running, front', run, 0, 0, -0.16, -0.01]]) {
            const J = R.solve(Float32Array.from(q), B), yaw = back ? 0 : Math.PI, c = Math.cos(yaw), s = Math.sin(yaw), man = { body:B, bones:J.bones, model:[-s, 0, c, 0, c, 0, s, 0, 0, 1, 0, 0, 52, 0, 30, 1], x:52, y:30, yaw, down:0, speed:0, solid:true, chest:[52, 1.2, 30], head:[52, 1.6, 30], hold:[52, 1, 30], step:null, track:{ i:3, p, sc:1 } };
            const mid = J.at.spine2, x = 52 + mid[1]*c, z = 30 + mid[0]*c, far = Math.hypot(9, up), cam = { eye:[x - 9, mid[2] + up, z], at:[x, mid[2], z], fov:2*Math.atan(0.25/far) }, paint = () => X.paint(shot, { ...still, men:[man], cam }); paint(); R.state.stage.men[3].cell = [3, 3]; paint();   // no number on his back
            const gl = R.state.gl, W = R.state.canvas.width, H = R.state.canvas.height, d = new Uint8Array(4*W*H), cm = 50/H, row = h => Math.round(H/2 + h*100/cm), edges = new Map(); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, d); let cols = 0, whole = 0;
            const line = []; for (let i = Math.round(W/2 - 9/cm); i <= W/2 + 9/cm; i++) { const at = []; let was = null; for (let j = row(from); j < row(to); j++) { const v = d[4*(j*W + i)] + d[4*(j*W + i) + 1] + d[4*(j*W + i) + 2], on = v > 300; if (was !== null && on !== was) at.push([j*cm, on]); was = on; } line.push(at); }
            // an edge is followed while it goes on; one that ends, or a new one in the middle of him, is a tear
            const open = [], done = []; let tears = 0; line.forEach((at, i) => { for (const e of open) e.met = false; for (const [h, on] of at) { let best = null; for (const e of open) if (!e.met && e.on === on && Math.abs(e.last - h) < 1.2 && (!best || Math.abs(e.last - h) < Math.abs(best.last - h))) best = e; if (best) { best.met = true; best.last = h; best.pts.push([i, h]); } else { open.push({ on, last:h, met:true, pts:[[i, h]] }); if (i && h > (row(from) + 1/cm)*cm + 1.5 && h < row(to)*cm - 2.5) tears++; } } for (const e of open.splice(0)) (e.met ? open : done).push(e); }); done.push(...open);
            let worst = 0; for (const { pts } of done) { if (pts.length < 9/cm) continue; const n = pts.length, u = pts.map(([i]) => (i - line.length/2)/line.length), S = [0, 1, 2, 3, 4].map(k => u.reduce((a, v) => a + v**k, 0)), Y = [0, 1, 2].map(k => pts.reduce((a, [, h], i) => a + h*u[i]**k, 0)), m = [[S[0], S[1], S[2], Y[0]], [S[1], S[2], S[3], Y[1]], [S[2], S[3], S[4], Y[2]]];
              for (let k = 0; k < 3; k++) for (let r = 0; r < 3; r++) if (r !== k) { const f = m[r][k]/m[k][k]; for (let v = k; v < 4; v++) m[r][v] -= f*m[k][v]; } const co = m.map((r, k) => r[3]/r[k]); whole++; worst = Math.max(worst, Math.sqrt(pts.reduce((a, [, h], i) => a + (h - co[0] - co[1]*u[i] - co[2]*u[i]**2)**2, 0)/n)); }
            out.hoops[(g ? 'her, ' : 'him, ') + name] = { edges:whole, off:+worst.toFixed(2), tears, why:R.state.why, error:gl.getError() }; } }
        Object.assign(M.kit[p.team], kit); R.state.stage.key = ''; }
      return JSON.stringify(out); })()`));
  };
  const r = await visit();
  if (r.none) console.log('The new people in a browser: skipped, this Chrome has no WebGL 2');
  else {
    ok(r.warm.on && r.warm.up, `Chrome: they are in, and on the graphics chip, before the first scene (${JSON.stringify(r.warm)})`);
    ok(r.warm.seen, `Chrome: and drawn once out of sight, so the first scene does not wait for the graphics chip (${JSON.stringify(r.warm)})`);
    ok(r.half.half && r.half.once && !r.half.left && r.half.colours > 40, `Chrome: a scene begun part of the way through finishes what was begun, once (${JSON.stringify(r.half)})`);
    for (const [k, v] of Object.entries(r.scenes)) ok(!v.flat && v.on && v.colours > 40 && v.moved && !v.error, `Chrome, ${k}: drawn with the new people (${JSON.stringify(v)})`);
    ok(r.drop.had && r.drop.same && r.drop.other && !r.drop.on && !r.drop.flat && r.drop.colours > 40, `Chrome: a phone too slow for them has the men of before, still in 3D (${JSON.stringify(r.drop)})`);
    if (process.env.VERBOSE) console.log(JSON.stringify(r.hoops, null, 1));
    ok(Object.keys(r.hoops || {}).length === 10, 'Chrome: hoops, on him and on her'); for (const [k, v] of Object.entries(r.hoops)) ok(!v.why && !v.error && v.edges >= 2 && v.off < (/stand/.test(k) ? 0.065 : /stoop/.test(k) ? 0.3 : 0.11) && !v.tears, `Chrome, ${k}: the edge of a hoop goes evenly round, with no step and no tear (${JSON.stringify(v)}: how many edges, and centimetres off an even curve)`);
    gone = true; const q = await visit(); ok(!q.warm.on && Object.values(q.scenes).every(v => !v.flat && !v.on && v.colours > 40 && !v.error), `Chrome: when the file never comes, the men of before play (${JSON.stringify(q)})`);
    console.log(`The new people in Chrome: drawn. ${checks} checks passed in all`);
  }
} catch (e) { failed = e; } finally { browser.kill(); server.close(); await wait(300); try { fs.rmSync(dir, { recursive:true, force:true, maxRetries:5, retryDelay:100 }); } catch {} }
if (failed) { console.error(failed); process.exit(1); }
process.exit(0);

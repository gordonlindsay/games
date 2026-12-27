// The match's players in 3D (src/match-3d.js). node tools/match-3d.mjs (NO_BROWSER=1 leaves Chrome out). In Node, as numbers: every clip and frame the match can ask for, on six bodies; the cells on the sheet.
// In Chrome, a real match: they come in before play and not in the middle of it, are drawn with nothing round them, leave the match step for step as it was, keep still under a close-up, are at the scrum, the lineout, the maul and the kick too, come back when the phone takes its graphics away, and give way when there is no file
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const { T } = await import('./harness.mjs');
const root = fileURLToPath(new URL('../', import.meta.url)), P = T.people3d, R = T.replay3d, N = T.match3d;
let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };

/* ---------- 1. a pose for everything the match asks for ---------- */
const f = fs.readFileSync(path.join(root, P.cfg.file)); P.install(f.buffer.slice(f.byteOffset, f.byteOffset + f.length)); P.state.state = 'ready'; P.turn(true);
const man = JSON.parse(fs.readFileSync(path.join(root, 'assets/players/players.json'), 'utf8')), still = R.clips(R.body('medium', 0)).idle[0]; let deep = 0, where = '';
for (const b of Object.keys(R.builds)) for (const g of [0, 1]) { const B = R.body(b, g);
  for (const [clip, c] of Object.entries(man.clips)) for (let i = 0; i < c.n; i++) for (const flip of [false, true]) for (const arm of [0, 1, -1]) {
    if (arm && clip !== 'carry') continue; const q = N.pose(B, clip, i, i/c.n, 5, flip, arm); assert(q.length === R.pose && q.every(Number.isFinite), `${B.key} ${clip} ${i}: a pose of numbers`);
    if (clip !== 'idle' && b === 'medium') assert(q.some((v, k) => Math.abs(v - still[k]) > 0.05), `${clip} ${i} has a pose of its own, and is not a man standing still`);
    const l = P.low(R.solve(q, B).bones, B, 3), z = Math.min(l[0], l[1], l[2]); if (z < deep) { deep = z; where = `${B.key} ${clip} ${i}`; }
  } checks++; }
let high = 0, down = 9; for (const b of Object.keys(R.builds)) for (const g of [0, 1]) for (const [clip, v] of [['run', 1.2], ['run', 3], ['run', 5.6], ['run', 7.6], ['sprint', 8.2], ['carry', 5], ['carry', 7.6]]) { const B = R.body(b, g); let least = 9; for (let k = 0; k < 24; k++) { const l = P.low(R.solve(N.pose(B, clip, 0, k/24, v, false), B).bones, B, 2), z = Math.min(l[1], l[2]); high = Math.max(high, z); least = Math.min(least, z); } down = Math.min(down, least); assert(least < 0.025, `${B.key} ${clip} at ${v}: a boot comes down on the ground (${(least*100).toFixed(1)} cm)`); }
ok(high < 0.12, `and between strides the lower boot is never far off it, so nobody floats over his shadow (${(high*100).toFixed(1)} cm)`);
ok(deep > -0.06, `nobody more than a few centimetres into the turf (${(deep*100).toFixed(1)} cm: ${where})`);

{ let off = 0; const B = R.body('medium', 0); for (const arm of [1, -1]) for (const aim of [0.7, 1, 1.4, 1.8]) { const J = R.solve(N.pose(B, 'carry', 0, 0.3, 6, false, arm, arm*aim), B), S = arm > 0 ? 'R' : 'L', h = J.at['hand' + S], a = J.at['arm' + S], d = Math.atan2(h[0] - a[0], h[1] - a[1]) - arm*aim; off = Math.max(off, Math.abs(Math.atan2(Math.sin(d), Math.cos(d)))); }
  ok(off < 0.35, `a hand held out points at the man it is for (${(off*57.3).toFixed(0)} degrees off at most)`); }

/* ---------- 2. the cells: none over another, none off the sheet, however near and however many ---------- */
const clips = Object.keys(man.clips);
for (const near of [20, 60, 120, 260, 700]) for (const n of [1, 5, 14, 16]) {
  const all = Array.from({ length:n }, (_, i) => ({ clip:clips[(i*5 + n)%clips.length], px:near*(1 - 0.6*i/16) })).sort((a, b) => b.px*N.size(b.clip).tall - a.px*N.size(a.clip).tall); N.places(all, 1.3);
  ok(all.every(a => a.at.x >= 0 && a.at.y >= 0 && a.at.x + a.at.w <= 1024 && a.at.y + a.at.h <= 1024), `${n} at ${near}: on the sheet`);
  ok(all.every((a, i) => all.every((b, j) => i >= j || a.at.x + a.at.w <= b.at.x || b.at.x + b.at.w <= a.at.x || a.at.y + a.at.h <= b.at.y || b.at.y + b.at.h <= a.at.y)), `${n} at ${near}: each on his own`);
}

console.log(`The match's players in 3D: ${checks} checks passed (the deepest anyone goes is ${(-deep*100).toFixed(1)} cm)`);

/* ---------- 3. in Chrome ---------- */
const chrome = [process.env.CHROME, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find(p => p && fs.existsSync(p));
if (process.env.NO_BROWSER || process.env.GAME || !chrome || typeof WebSocket === 'undefined') { console.log('The match in 3D in a browser: skipped'); process.exit(0); }
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.json':'application/json', '.webp':'image/webp', '.png':'image/png' }
const serve = gone => http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/index.html'), p = path.join(root, u); if (u === '/sw.js' || (gone && u.includes('/people/')) || !p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(p)] || 'application/octet-stream', 'cache-control':'no-store' }); fs.createReadStream(p).pipe(r); });
const wait = ms => new Promise(go => setTimeout(go, ms));
/* The page's checks, in parts, each in a Chrome of its own and side by side: one after another they were longer than a slow machine's patience. gone: the people's file never comes */
async function visit(parts, gone = false) {
const server = serve(gone), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tryline-m3-')); await new Promise(go => server.listen(0, '127.0.0.1', go));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + dir, '--no-first-run', '--no-default-browser-check', '--enable-unsafe-swiftshader', ...(process.platform === 'linux' ? ['--no-sandbox'] : []), 'about:blank'], { stdio:'ignore' });
let dead = null; browser.on('error', e => { dead = e; });
try {
  let port = 0; for (let i = 0; i < 300 && !port && !dead; i++) { await wait(200); try { port = +fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0]; } catch {} }
  if (!port) throw Error('Chrome did not start');
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method:'PUT' })).json(), ws = new WebSocket(tab.webSocketDebuggerUrl); await new Promise((go, no) => { ws.onopen = go; ws.onerror = () => no(Error('Chrome closed before it answered')); });
  let id = 0; const pending = new Map(); ws.onmessage = e => { const m = JSON.parse(e.data); if (pending.has(m.id)) { pending.get(m.id).go(m); pending.delete(m.id); } }; const lose = why => { for (const p of pending.values()) p.no(Error(why)); pending.clear(); }; ws.onclose = () => lose('Chrome closed part of the way through'); setTimeout(() => lose('no answer in ten minutes'), 600000).unref();
  const send = (method, params = {}) => new Promise((go, no) => { pending.set(++id, { go, no }); ws.send(JSON.stringify({ id, method, params })); }), ev = async x => { const r = await send('Runtime.evaluate', { expression:x, returnByValue:true, awaitPromise:true }), e = r.result?.exceptionDetails; if (e || r.error) throw Error(r.error?.message || e.exception?.description || e.text); return r.result.result.value; };
  await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width:844, height:390, deviceScaleFactor:1, mobile:true });
  await send('Page.addScriptToEvaluateOnNewDocument', { source:'window.requestAnimationFrame = () => 0; window.__z = 1; window.__n = 0; Math.random = () => { __n++; __z = (Math.imul(__z, 1664525) + 1013904223) >>> 0; return __z/4294967296; };' });
    await send('Page.navigate', { url:`http://127.0.0.1:${server.address().port}/index.html?${Date.now()}` }); for (let i = 0; i < 200; i++) { await wait(150); if (await ev('!!window.__tryline && document.readyState === "complete"')) break; }
    return JSON.parse(await ev(`(async () => { const HAS = k => ${JSON.stringify(parts)}.includes(k), T = __tryline, D = T.debug, A = T.matchday, X = T.scenes3d, R = T.replay3d, P = T.people3d, N = T.match3d, B = T.behind, S = D.settings(), out = {};
      if (!document.createElement('canvas').getContext('webgl2')) return JSON.stringify({ none:true }); Object.assign(S, { sound:false, presentation:false, commentary:false, fieldCalls:false, cam:3 }); N.cfg.gap = 0;
      const cv = document.querySelector('canvas'), g = cv.getContext('2d'), sum = () => { const d = g.getImageData(0, 0, cv.width, cv.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s = (Math.imul(s, 31) + d[i] + d[i+1]*3 + d[i+2]*7) >>> 0; return s; };
      const open = () => { __z = 99; __n = 0; A.end(); T.newMatch(0, 3, { halfLen:240, diff:1, duels:'off', headless:false }); D.setMode('match'); D.setTwo(false); A.begin(); T.M.tut = null; };
      B.artLoad?.(); for (let i = 0; i < 400 && B.ART.state !== 'ready'; i++) { D.setMode('match'); if (!T.M) open(); D.render(T.STEP); await new Promise(go => setTimeout(go, 20)); }
      const warm = async () => { const was = T.M.phase; T.M.phase = 'set'; X.state.warm = null; X.warm(); X.state.from = 0; for (let n = 0; n < 900 && X.state.steps; n++) { X.warm(); if (P.state.state === 'loading') await new Promise(go => setTimeout(go, 15)); } T.M.phase = was; };
      if (HAS('start')) {
      // begun before they are in: not in the middle of play, and at the next stop they are
      open(); await warm(); T.M.phase = 'play'; for (let i = 0; i < 4; i++) D.render(T.STEP); out.mid = N.state.live; T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); out.live = N.state.live; out.can = N.can();
      // drawn, with nothing round them
      T.M.phase = 'play'; D.render(0); D.render(0); const a = sum(); N.cfg.on = false; D.render(0); const b = sum(); N.cfg.on = true; out.other = a !== b; T.M.phase = 'set'; D.render(T.STEP); D.render(T.STEP);
      if (N.state.sheets.pitch) { const d = N.state.sheets.pitch.g.getImageData(0, 0, 1024, 1024).data; let clear = 0, solid = 0; for (let i = 3; i < d.length; i += 4) { if (!d[i]) clear++; else if (d[i] > 250) solid++; } out.sheet = { clear:clear/1048576, solid }; }
      out.error = R.state.gl?.getError();
      // the match, step for step, with them and without; and how many pictures of them that was
      const play = async on => { open(); await warm(); N.cfg.on = on; const log = [], made = N.state.made; for (let i = 0; i < 2600; i++) { const inp = T.sides.inputOf(0); inp.jx = Math.sin(i/90) > -0.7 ? 1 : -0.4; inp.jy = Math.sin(i/37); if (i%97 === 0) inp.aPressed = true; T.update(T.STEP); A.tick(T.STEP); if (T.M.tut) T.M.tut = null; if (i%20 === 0) D.render(T.STEP*20); if (i%50 === 0) log.push(JSON.stringify([T.M.phase, T.M.clock, T.M.score, T.M.ball.x, T.M.ball.y, T.M.players.map(p => [p.x, p.y])])); } return { log:log.join('|'), n:__n, made:N.state.made - made }; };
      const on = await play(true), off = await play(false); N.cfg.on = true; out.same = on.log === off.log && on.n === off.n; out.made = on.made; out.none = off.made;
      } if (HAS('play')) {
      // a close-up has the 3D picture to itself, and the people of the match wait under it; then they go on
      open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); T.M.phase = 'play'; const before = N.state.made, c = T.forceDuel('tackle'); T.M.tut = null; c.t = c.win[0]; R.state.last = 0; D.render(T.STEP); const seen = N.state.made; for (let i = 0; i < 4; i++) { R.state.last = 0; D.render(T.STEP); } out.cut = { still:N.state.made === seen, seen:seen - before, flat:!!c.flat, size:R.state.canvas?.width, why:R.state.why, clear:(() => { const q = document.createElement('canvas'); q.width = q.height = 40; const h = q.getContext('2d'); if (!R.state.canvas) return -1; R.state.last = 0; D.drawCut(); h.drawImage(R.state.canvas, 0, 0, 40, 40); return Math.min(...h.getImageData(0, 0, 40, 40).data.filter((_, i) => i%4 === 3)); })() };
      T.M.cut = null; for (let i = 0; i < 4; i++) D.render(T.STEP); out.after = { more:N.state.made > before, live:N.state.live, error:R.state.gl?.getError() };
      // a player out of the picture and back again never has another's cell: whoever is drawn has one made for him
      { open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); const p = T.M.players[2], m = B.BV.men.get(p), x = p.x; p.x = -400; for (let i = 0; i < 3; i++) D.render(T.STEP); const c = m?.m3?.cell; out.gone = !c || !N.cellOf(m.m3); p.x = x; }
      // the set pieces and the kick: drawn by them, in every view, and the ball in their hands
      out.cuts = {}; for (const cam of [3, 0]) for (const [k, go] of [['scrum', () => T.stamina.startScrum({ team:0, x:50, y:35 })], ['lineout', () => T.kids.startLineout({ team:0, x:50, y:70 })], ['goal', () => D.goalKick(0, 80, 25, 'conversion')]]) {
        S.cam = cam; open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); go(); const c = T.M.cut; if (!c) { out.cuts[k + cam] = 'none'; continue; } c.t = 0.6; const made = N.state.made; for (let i = 0; i < 4; i++) D.render(T.STEP); const a = sum(), more = N.state.made - made; N.cfg.on = false; D.render(0); D.render(0); const b = sum(); N.cfg.on = true; out.cuts[k + cam] = { more, other:a !== b, broken:N.state.broken, error:R.state.gl?.getError() }; T.M.cut = null; }
      S.cam = 3;
      // Reduced Motion: drawn all the same
      D.setRM(true); open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); const calm = N.state.made; for (let i = 0; i < 4; i++) D.render(T.STEP); out.calm = N.state.live && N.state.made > calm; D.setRM(false);
      // the phone takes the graphics away in the middle of play: the pictures of before at once, and the people again at the next stop
      open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); T.M.phase = 'play'; D.render(T.STEP); R.state.gl?.getExtension('WEBGL_lose_context')?.loseContext(); for (let i = 0; i < 40 && R.state.gl; i++) await new Promise(go => setTimeout(go, 25)); D.render(T.STEP); D.render(T.STEP); out.lost = { live:N.state.live, gl:!!R.state.gl, broken:N.state.broken };
      T.M.phase = 'set'; D.render(T.STEP); for (let i = 0; i < 900 && !N.state.live; i++) { X.warm(); X.state.from = 0; D.render(T.STEP); if (i%8 === 0) await new Promise(go => setTimeout(go, 1)); } const again = N.state.made; for (let i = 0; i < 3; i++) D.render(T.STEP); out.back = { live:N.state.live, more:N.state.made > again, error:R.state.gl?.getError() };
      // the camera changed on the pause card: everybody drawn again for it, and then left alone
      { S.cam = 3; open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); T.M.phase = 'play'; for (let i = 0; i < 4; i++) D.render(T.STEP); T.M.paused = true; for (let i = 0; i < 14; i++) D.render(T.STEP); const a = N.state.made; D.render(T.STEP); const still = N.state.made === a; S.cam = 2; for (let i = 0; i < 20; i++) D.render(T.STEP); const b = N.state.made;
        const wrong = T.M.players.filter(p => { const s = B.BV.men.get(p), m = s?.m3, c = B.BV.cam; if (!m?.cell || m.cell.no !== N.state.sheets.pitch.no) return false; const h = Math.hypot(p.fx, p.fy) || 1, y = Math.hypot(p.vx, p.vy) > 1 ? Math.atan2((p.fx*c.r.x + p.fy*c.r.y)/h, (p.fx*c.u.x + p.fy*c.u.y)/h) : null; return y != null && Math.cos(y - m.yaw) < 0.9; }).length; D.render(T.STEP); out.pause = { still, more:b - a, wrong, rest:N.state.made === b }; T.M.paused = false; S.cam = 3; }
      } if (['ball', 'low', 'mid', 'side', 'high'].some(HAS)) {
      // whichever way he runs, whoever is running him sees the ball, and its dark rim. And with a hand held out
      { open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); const p = T.M.players[1], C0 = B.BV.cam; out.ball = {}; out.free = []; const all = HAS('ball'); out.fine = { on:!!N.fine(), why:R.state.why || '' };
        if (all) for (const [name, t, k] of [['low', 0.3, 80], ['mid', 0.42, 70], ['side', 0.2, 70], ['high', 0.6, 45], ['far', 0.6, 15]]) for (const arm of [0, 1, -1]) { let least = 1e9, rim = 1e9, over = 0; for (let i = 0; i < 16; i++) { const a = i*Math.PI/8, cam = { ...C0, ch:t*22, wide:false, u:{ x:1, y:0 }, r:{ x:0, y:1 } }; Object.assign(p, { fx:Math.cos(a), fy:Math.sin(a), vx:Math.cos(a)*6, vy:Math.sin(a)*6, fend:arm ? 0.2 : 0, fendA:a + arm*0.9 });
            const go = size => { const c = [N.cfg.ball, N.cfg.rim, N.cfg.least]; if (!size) { N.cfg.ball = 0.001; N.cfg.rim = N.cfg.least = 0; } g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#3f8a4a'; g.fillRect(0, 0, 220, 240); const s = { wx:0, wy:0, z:22, dist:0, d8:0, cells:{} }; N.own(s).ph = 0.3; N.draw(cam, { sx:110, sy:200 }, p, s, k, 1, 0, { clip:'carry', frame:0 }, true); [N.cfg.ball, N.cfg.rim, N.cfg.least] = c; return g.getImageData(0, 0, 220, 240).data; };
            const u = go(false), w = go(true); let n = 0, dark = 0; for (let q = 0; q < u.length; q += 4) if (Math.abs(u[q] - w[q]) + Math.abs(u[q+1] - w[q+1]) + Math.abs(u[q+2] - w[q+2]) > 40) { n++; if (w[q] + w[q+1] + w[q+2] < 0.75*(u[q] + u[q+1] + u[q+2])) dark++; } if (k < 20) { least = Math.min(least, n); rim = Math.min(rim, dark); continue; } least = Math.min(least, n/(k*k)*4900); rim = Math.min(rim, dark/(k*k)*4900); }
          out.ball[name + arm] = [Math.round(least), Math.round(rim)]; } p.fend = 0;
        // the ball is never in the hand held out, running or standing in a tackle; and a man bound on between him and the lens, or level with him, sends it up his chest
        const cam = { ...C0, ch:9, wide:false, u:{ x:1, y:0 }, r:{ x:0, y:1 } }, shot = (yaw, clip, arm, off) => { Object.assign(p, { fx:Math.cos(yaw), fy:Math.sin(yaw), vx:0, vy:0, fend:arm ? 0.2 : 0, fendA:yaw + arm*0.9 }); p.bind = off ? { c:p, q:{ bindOff:off } } : null; const s = { wx:0, wy:0, z:22, dist:0, d8:0, cells:{} }; N.draw(cam, { sx:110, sy:200 }, p, s, 70, 1, 0, { clip, frame:0 }, true); p.bind = null; p.fend = 0; return s.m3; };
        if (all) for (const clip of ['carry', 'carryidle']) for (const arm of [1, -1]) out.free.push(shot(0, clip, arm)?.left); out.hoist = [{ x:-0.7, y:0 }, { x:0, y:0.7 }, { x:0.7, y:0 }, null].map(off => Math.round(100*shot(Math.PI, 'carry', 0, off)?.hoist));
        // every two degrees, either arm out, in every view: never between beside him and before him, where his back hides it
        const paint = (s, view, k, clip, frame, size) => { const c = [N.cfg.ball, N.cfg.rim, N.cfg.least]; if (!size) { N.cfg.ball = 0.001; N.cfg.rim = N.cfg.least = 0; } if (s.m3) s.m3.cell = null; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#3f8a4a'; g.fillRect(0, 0, 160, 180); N.draw({ ...cam, ch:view*22 }, { sx:80, sy:150 }, p, s, k, 1, 0, { clip, frame }, true); [N.cfg.ball, N.cfg.rim, N.cfg.least] = c; return g.getImageData(0, 0, 160, 180).data; },
          seen = (s, view, k, clip) => { const u = paint({ ...s, m3:s.m3 && { ...s.m3 } }, view, k, clip, 0, false), w = paint(s, view, k, clip, 0, true); let n = 0; for (let q = 0; q < u.length; q += 4) if (Math.abs(u[q] - w[q]) + Math.abs(u[q+1] - w[q+1]) + Math.abs(u[q+2] - w[q+2]) > 40) n++; return n; },
          stand = (deg, v, arm) => { const a = deg*Math.PI/180; Object.assign(p, { fx:Math.cos(a), fy:Math.sin(a), vx:Math.cos(a)*v, vy:Math.sin(a)*v, fend:arm ? 0.2 : 0, fendA:a + arm*0.9 }); }, fresh = () => { const s = { wx:0, wy:0, z:22, dist:0, d8:0, cells:{} }; N.own(s).ph = 0.3; return s; }, far = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
        out.round = {}; for (const [name, view, k] of [['low', 0.3, 80], ['mid', 0.42, 60], ['side', 0.2, 60], ['high', 0.6, 45]]) if (HAS(name)) for (const arm of [1, -1]) { const all = []; for (let d = 0; d < 360; d += 2) { stand(d, 6, arm); all.push(seen(fresh(), view, k, 'carry')); } const least = Math.min(...all); out.round[name + arm] = [Math.round(100*least/Math.max(...all)), 2*all.indexOf(least)]; }
        if (all) {
        // turning through it with the arm out, and stopping: no picture without it, and no jump
        out.turn = []; for (const arm of [1, -1]) { stand(0, 6, arm); const s = fresh(); let was = null, step = 0, least = 1e9; for (let f = 0; f < 78; f++) { stand(arm*f*70/60, 6, arm); N.state.now += 1/60; least = Math.min(least, seen(s, 0.42, 60, 'carry')); const c = s.m3?.cell?.seat; if (was && c && f > 2) step = Math.max(step, far(c, was)); was = c; } out.turn.push([Math.round(step*1000)/1000, least]); }
        out.stop = [-90, 90, 45, 180].map(d => { const s = fresh(); let was = null, step = 0; for (let f = 0; f < 30; f++) { stand(d, f < 12 ? 6 : 0, 0); s.d8 = ((Math.round(d/45)%8) + 8)%8; N.state.now += 1/60; paint(s, 0.42, 60, f < 12 ? 'carry' : 'carryidle', 0, true); const c = s.m3?.cell?.seat; if (was && c && f > 10) step = Math.max(step, far(c, was)); was = c; } return Math.round(step*1000)/1000; });
        // from one side of him to the other: stood with it and turning through straight, a hand held out put away or changed for the other. It goes over, seen all the way
        const over = (n, go) => { const s = fresh(); let was = null, step = 0, least = 1e9; for (let f = 0; f < n; f++) { const clip = go(f, s); N.state.now += 1/60; least = Math.min(least, seen(s, 0.42, 60, clip)); const c = s.m3?.cell?.seat; if (was && c && f > 2) step = Math.max(step, far(c, was)); was = c; } return [Math.round(step*1000)/1000, least]; };
        out.over = { stood:over(60, (f, s) => { const d = 30 - f; stand(d, 0, 0); s.d8 = ((Math.round(d/45)%8) + 8)%8; return 'carryidle'; }), away:over(30, f => { stand(90, 6, f < 12 ? 1 : 0); return 'carry'; }), swap:over(30, f => { stand(90, 6, f < 12 ? 1 : -1); return 'carry'; }), back:over(30, f => { stand(-90, 6, f < 12 ? -1 : 0); return 'carry'; }), arms:over(60, f => { stand(35 - f*1.2, 6, 0); return 'carry'; }) };
        // the goose step, to the left as to the right
        out.goose = [90, 60, 30].map(d => [d, -d].map(e => Math.min(...[0, 1, 2].map(frame => { stand(e, 5, 0); const s = fresh(); s.d8 = ((Math.round(e/45)%8) + 8)%8; const u = paint({ ...s, m3:{ ...s.m3 } }, 0.42, 60, 'kick', frame, false), w = paint(s, 0.42, 60, 'kick', frame, true); let n = 0; for (let q = 0; q < u.length; q += 4) if (Math.abs(u[q] - w[q]) + Math.abs(u[q+1] - w[q+1]) + Math.abs(u[q+2] - w[q+2]) > 40) n++; return n; }))));
        // heading a little left with the ball in his left arm, the step turns him to straight ahead: he keeps his arms and legs through it
        { const s = fresh(), was = []; for (let f = 0; f < 40; f++) { stand(f < 12 ? -40 : -15, 5, 0); s.d8 = 0; N.state.now += 1/60; const go = f >= 20; paint(s, 0.42, 60, go ? 'kick' : 'carry', go ? [1, 2, 2, 1][Math.floor((f - 20)/5)] : 0, true); if (f >= 19) was.push(s.m3?.left); } out.gooseKeeps = was.join(''); }
        // and straight out of a tackle broken with a hand out, either one: the ball by his middle, never in the hand held out
        out.gooseHand = [1, -1].flatMap(arm => [0, 90, -90, 180].map(d => Math.max(...[0, 1, 2].map(frame => { stand(d, 5, arm); const s = fresh(); s.d8 = ((Math.round(d/45)%8) + 8)%8; paint(s, 0.42, 60, 'kick', frame, true); const c = s.m3?.cell?.seat; return c ? Math.round(100*Math.hypot(c[0], c[2]))/100 : 9; }))));
        // in two hands it stays in them, facing left as facing right
        out.two = []; for (const [clip, frame] of [['carryidle', 0], ['sidestep', 2], ['pass', 1]]) for (const d of [90, 65, 45]) { const [a, b] = [d, -d].map(e => { stand(e, 0, 0); const s = fresh(); s.d8 = ((Math.round(e/45)%8) + 8)%8; paint(s, 0.2, 60, clip, frame, true); const c = s.m3?.cell; return c?.seat ? c.seat.map((v, i) => v - c.hold[i]) : [9, 9, 9]; }); out.two.push([clip + d, ...[Math.hypot(...a), Math.hypot(...b), Math.hypot(a[0] + b[0], a[1] - b[1], a[2] - b[2])].map(v => Math.round(v*1000)/1000)]); }
        // Reduced Motion: up his chest no faster
        { D.setRM(true); stand(180, 0, 0); const s = fresh(); paint(s, 0.42, 60, 'carry', 0, true); p.bind = { c:p, q:{ bindOff:{ x:-0.7, y:0 } } }; N.state.now += 1/60; paint(s, 0.42, 60, 'carry', 0, true); out.calmUp = s.m3?.hoist; p.bind = null; D.setRM(false); } } p.fend = 0; }
      } if (HAS('opening')) {
      // the opening of a match: it holds, empty, until they are made, and then it is theirs from the first moment. Without their file it does not wait
      { S.presentation = true; R.close(); X.state.warm = null; X.state.steps = null; open(); const d = A.state(), full = d.intro; let early = 0, empty = true; for (let i = 0; i < 900 && (i < 3 || N.soon()); i++) { X.warm(); X.state.from = 0; d.seen = undefined; A.tick(1/600); A.draw(); if (d.intro !== full && !N.can()) early++; if (N.soon() && d.opening?.art.some(a => Object.keys(a).length)) empty = false; if (P.state.state === 'loading') await new Promise(go => setTimeout(go, 15)); }
        const waited = d.wait; for (let i = 0; i < 40; i++) { d.seen = undefined; A.tick(1/60); A.draw(); } const art = d.opening?.art || [], sway = art.find(a => a.m3)?.m3, q = sway && [...sway.q]; for (let i = 0; i < 30; i++) { d.seen = undefined; A.tick(1/60); A.draw(); } out.opening = { early, empty, waited, on:d.intro < full, seen:art.filter(a => a.m3?.cell).length, old:art.filter(a => Object.keys(a).some(k => k !== 'm3')).length, moves:!!q && q.some((v, i) => Math.abs(v - sway.q[i]) > 0.002) }; A.skip?.(); d.intro = 0; S.presentation = false; }
      } if (HAS('rest')) {
      // a kick at goal sliding away: whoever comes into view under it is one of them. And the ball, on him and off him at once
      { S.cam = 1; open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); const men = () => T.M.players.map(p => B.BV.men.get(p)?.m3).filter(m => m && N.cellOf(m)), had = men(); D.goalKick(0, 80, 25, 'penalty'); T.M.cut.t = 0; for (const m of had) m.cell = null; D.render(0); const one = had.map(m => m.cell); D.render(0); out.slide = { had:had.length, old:had.filter(m => !m.cell).length, once:had.every((m, i) => m.cell === one[i]) }; T.M.cut = null; S.cam = 3;
        open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); T.M.phase = 'play'; const p = T.M.players[1], s = { wx:0, wy:0, z:22, dist:0, d8:0, cells:{} }, cam = { ...B.BV.cam, ch:9, wide:false, u:{ x:1, y:0 }, r:{ x:0, y:1 } }; out.pass = [true, false, true].map(b => { N.draw(cam, { sx:110, sy:200 }, p, s, 60, 1, 0, { clip:'carry', frame:0 }, b); return s.m3?.cell?.ball; }); }
      // the ball at a maul and a lineout: laid over the players, once and in one shape, however far the maul has wheeled and from the throw to the catch
      { const Q = CanvasRenderingContext2D.prototype, real = Q.drawImage; out.held = {}; const look = (name, go) => { go(); D.render(0); D.render(0); let order = [], ball = 0, last = 0; Q.drawImage = function (im, ...a) { order.push(im === N.state.sheets.cut?.cv ? 'man' : a.length === 4 && Math.abs(a[2]/a[3] - 1.5) < 1e-6 && Math.abs(a[0]/a[2] + 0.5) < 1e-6 ? 'ball' : ''); return real.call(this, im, ...a); }; try { D.render(0); } finally { Q.drawImage = real; } out.held[name] = [order.filter(o => o === 'man').length, order.filter(o => o === 'ball').length, order.lastIndexOf('ball') > order.lastIndexOf('man')]; };
        const ready = async () => { open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); T.M.phase = 'play'; };
        await ready(); { const M = T.M, a = M.players.filter(p => p.team === 0), b = M.players.filter(p => p.team === 1); a[0].x = 50; a[0].y = 35; const c = T.maul.fresh({ c:a[0], mate:a[1], q:b[0], q2:b[1], tier:'mid', t:0, T:1 }, false); c.men = [a[0], a[1], b[0], b[1]]; c.engaged = true; M.cut = c; for (const w of [-0.6, -0.3, 0, 0.3, 0.6, 0.9]) look('maul ' + w, () => { c.t = 2.4; c.ang = w; }); }
        await ready(); { T.kids.startLineout({ team:0, x:50, y:70 }); const c = T.M.cut; c.reach = [2.4, 2.35]; look('lineout before', () => { c.t = c.throwT - 0.15; }); c.thrown = true; c.jump = [c.arrive - 0.55, c.arrive - 0.4]; look('lineout air', () => { c.t = c.throwT + 0.4*c.flight; }); c.outcome = 'caught'; c.winner = 0; c.decidedAt = c.arrive; look('lineout caught', () => { c.t = c.arrive + 0.05; }); look('lineout held', () => { c.t = c.arrive + 0.2; }); } }
      // and on the run up to a kick at goal: out beyond his sleeve, where the pictures of before had it, and not on his back
      { S.cam = 3; open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); D.goalKick(0, 80, 25, 'conversion'); const Q = CanvasRenderingContext2D.prototype, real = Q.drawImage, G = T.M.cut.g; out.runup = [];
        for (const st of [0, 0.05, 0.1, 0.15]) { const at = [1, 0].map(on => { N.cfg.on = !!on; N.state.live = !!on; let b = null; const go = () => { T.M.cut.t = 3; G.stage = 'runup'; G.st = st; D.render(0); }; for (let i = 0; i < 4; i++) go(); Q.drawImage = function (im, ...a) { if (a.length === 4 && Math.abs(a[2]/a[3] - 1.5) < 1e-6) b = this.getTransform().e; return real.call(this, im, ...a); }; try { go(); } finally { Q.drawImage = real; } return b; }); out.runup.push(at.map(v => v && Math.round(v*10)/10)); } N.cfg.on = true; N.state.live = true; }
      // a close-up too slow for this phone goes to the cheap finish, the men of before and 2D: the match stays as it is, and so does the next
      { open(); await warm(); T.M.phase = 'set'; for (let i = 0; i < 4; i++) D.render(T.STEP); T.M.phase = 'play'; const real = performance.now; let t = real.call(performance); performance.now = () => t; R.state.last = 0; for (let i = 0; i < 200 && R.pace(); i++) t += 400; performance.now = real; const S1 = { slow:P.state.slow, plain:R.state.plain, off:R.state.off };
        const now = () => { const m = N.state.made; for (let i = 0; i < 4; i++) D.render(T.STEP); return { live:N.state.live, fine:!!N.fine(), more:N.state.made > m, error:R.state.gl?.getError() }; }; const here = now(); open(); await warm(); T.M.phase = 'set'; const next = now(); out.slow = { ...S1, here, next }; P.state.slow = false; Object.assign(R.state, { off:false, tired:false, plain:false }); P.turn(true); }
      } if (HAS('games')) {
      // the Skill Games: Watch How plays each through, with them and without. The same game to the step and the draw, in 3D from its ready card; and another go has them from its first picture
      const G = T.practice, $ = id => document.getElementById(id); out.games = {}; S.drillSeen = T.drills.DRILLS.map(d => d.id);
      const ready = async () => { for (let i = 0; i < 1500 && !N.state.live; i++) { X.warm(); X.state.from = 0; D.render(0); if (P.state.state === 'loading') await new Promise(go => setTimeout(go, 15)); } };
      for (const { id } of T.drills.DRILLS) {
        const play = async on => { __z = 77; __n = 0; N.cfg.on = on; G.start(id); __z = 77; __n = 0; const stood = G.state().ready; if (on) await ready(); const first = N.state.live, made = N.state.made; $('pr-watch').click(); const log = [], drew = new Set(); let old = 0;
          for (let i = 0; i < 4200 && G.state()?.demo; i++) { T.update(T.STEP); if (i%12 === 0) { D.render(T.STEP*12); const M = T.M; for (const p of M.players) { const m = B.BV.men.get(p)?.m3; if (m?.cell) drew.add(p); } } if (i%60 === 0) log.push(JSON.stringify([T.M.players.map(p => [p.x, p.y, p.down]), T.M.ball.x, T.M.ball.y, T.M.ball.z, G.state()?.stage])); }
          return { stood, first, log:log.join('|'), steps:log.length, n:__n, made:N.state.made - made, broken:N.state.broken, error:R.state.gl?.getError() || 0 }; };
        const a = await play(true); G.start(id); const stage = R.state.stage; D.render(T.STEP); const again = N.state.live && R.state.stage === stage; const b = await play(false); N.cfg.on = true;
        out.games[id] = { same:a.log === b.log && a.n === b.n, n:[a.n, b.n], steps:a.steps, stood:a.stood, first:a.first, made:a.made, none:b.made, broken:a.broken, error:a.error, again }; }
      G.leave(); D.render(T.STEP); out.left = { live:N.state.live, demo:!!T.M.demo };
      }
      return JSON.stringify(out); })()`));
} finally { browser.kill(); server.close(); await wait(300); try { fs.rmSync(dir, { recursive:true, force:true, maxRetries:5, retryDelay:100 }); } catch {} }
}
let failed = null;
try {
  const T0 = Date.now(), took = {}, timed = async (name, ...a) => { const v = await visit(...a); took[name] = Math.round((Date.now() - T0)/1000); return v; };
  const ends = await Promise.allSettled([timed('match', ['start', 'play']), timed('ball', ['ball']), timed('low and mid', ['low', 'mid']), timed('side and high', ['side', 'high']), timed('last', ['opening', 'rest']), timed('games', ['games']), timed('gone', ['start', 'opening'], true)]), bad = ends.find(e => e.status === 'rejected'); if (bad) throw bad.reason;   // all of them ended first, or a Chrome and its folder are left behind
  const pages = ends.map(e => e.value), [first, ball, near, far, last, skill, q] = pages, without = pages.filter(v => v.none).length; if (without && without < pages.length) throw Error(`${without} of ${pages.length} Chromes had no WebGL 2`);
  const r = { ...first, ...ball, ...last, round:{ ...near.round, ...far.round }, games:skill.games, left:skill.left }; if (!r.none) ok(Object.keys(r.round).length === 8, 'Chrome: all four views, either arm');
  if (r.none) console.log('The match in 3D in a browser: skipped, this Chrome has no WebGL 2');
  else {
    const say = JSON.stringify(r); ok(!r.mid && r.live && r.can, `Chrome: they come in at a stop, and not in the middle of play (${say})`); ok(r.other && !r.error, `Chrome: they are drawn (${say})`);
    ok(r.sheet && r.sheet.clear > 0.4 && r.sheet.solid > 2000, `Chrome: whole, with nothing round them (${say})`); ok(r.same && r.made > 60 && !r.none, `Chrome: the match is the same, step for step and draw for draw (${say})`);
    ok(r.cut.still && r.cut.seen <= 14 && !r.cut.flat && r.cut.clear === 255, `Chrome: a close-up has the 3D picture to itself, but for one picture of a player not seen till then, and it is seen through nowhere (${say})`); ok(r.after.more && r.after.live && !r.after.error, `Chrome: and they go on after it (${say})`);
    if (process.env.VERBOSE) console.log(JSON.stringify({ round:r.round, turn:r.turn, stop:r.stop, over:r.over, goose:r.goose, gooseHand:r.gooseHand, two:r.two, runup:r.runup, held:r.held, ball:r.ball, slow:r.slow, pause:r.pause }));
    ok(r.pause.still && r.pause.more > 3 && r.pause.rest && !r.pause.wrong, `Chrome: the camera changed while it is paused, they are drawn for the new one, and then left alone (${JSON.stringify(r.pause)})`);
    ok(r.ball.far0[0] > 45, `Chrome: far up the pitch the ball he carries is never smaller than the loose one's least (${r.ball.far0})`); ok(r.slide.had > 2 && r.slide.old === 0 && r.slide.once, `Chrome: a kick at goal sliding away, and players not seen till then: no pictures of before, and one drawing each (${JSON.stringify(r.slide)})`);
    ok(r.pass.join() === 'true,false,true', `Chrome: the ball is on him in the very frame he has it, and gone in the one he has not (${r.pass})`);
    for (const [k, [n, rim]] of Object.entries(r.ball)) if (!k.startsWith('far')) ok(n > (/-?1$/.test(k) ? 200 : 380) && (rim > 60 || /1$/.test(k)), `Chrome, ${k}: the ball is seen whichever way he runs, with its dark rim (${n} dots of it at the least, ${rim} of them dark)`);
    ok(r.free.join() === '1,0,1,0', `Chrome: a hand held out, the ball is under the other arm, running or stood in a tackle (${r.free})`); ok(r.hoist[0] === 100 && r.hoist[1] > 60 && !r.hoist[2] && !r.hoist[3], `Chrome: a tackler in the way sends the ball up his chest, and one behind him does not (${r.hoist})`);
    for (const [k, [least, at]] of Object.entries(r.round)) ok(least >= 35, `Chrome, ${k}: a hand held out, over a third of the ball is seen from every two degrees round (${least}% at ${at})`);
    ok(r.turn.every(([step, least]) => step > 0 && step < 0.12 && least > 100), `Chrome: turning with a hand held out, the ball is in every picture and does not jump (${JSON.stringify(r.turn)})`);
    for (const [k, [step, least]] of Object.entries(r.over)) ok(step < 0.18 && least > 100, `Chrome, ${k}: the ball goes over to his other side in sight, and does not jump (${step} m, ${least} dots)`);
    ok(/^1+$/.test(r.gooseKeeps), `Chrome: a goose step a little left of straight keeps the ball in the arm it was in (${r.gooseKeeps})`);
    ok(r.gooseHand.every(v => v < 0.75), `Chrome: a goose step with a hand out has the ball by him, under the other arm (${r.gooseHand})`);
    ok(r.goose.every(([a, b]) => a > 150 && b > 150), `Chrome: a goose step shows the ball, to the left as to the right (${JSON.stringify(r.goose)})`);
    ok(r.stop.every(v => v > 0 && v < 0.12), `Chrome: he stops, and the ball goes into both hands without a jump (${r.stop})`);
    ok(r.two.every(([, a, b, odd]) => a < 0.18 && b < 0.18 && odd < 0.01), `Chrome: a ball in two hands stays in them, left as right (${JSON.stringify(r.two)})`); ok(r.calmUp > 0 && r.calmUp < 0.5, `Chrome: Reduced Motion, up his chest as smoothly (${r.calmUp})`);
    ok(r.fine.on && !r.fine.why, `Chrome: the full finish is made, not the cheap one in its place (${JSON.stringify(r.fine)})`);
    ok(Object.keys(r.games).length === 10, 'Chrome: all ten Skill Games');
    for (const [k, g] of Object.entries(r.games)) { ok(g.same && g.steps > 3, `Chrome, ${k}: the Skill Game is the same, step for step and draw for draw, with them and without (${JSON.stringify(g)})`); ok(g.stood && g.first && g.made > 20 && !g.none && !g.broken && !g.error, `Chrome, ${k}: and they play it, from its ready card (${JSON.stringify(g)})`); ok(g.again, `Chrome, ${k}: another go has them from its first picture`); }
    ok(!r.left.live && r.left.demo, `Chrome: a Skill Game left, the match behind the menus has the pictures of before (${JSON.stringify(r.left)})`);
    for (const [k, [men, balls, over]] of Object.entries(r.held)) ok(men >= 7 && balls === 1 && over, `Chrome, ${k}: one ball, over the players (${JSON.stringify(r.held[k])})`);
    ok(r.runup.every(([a, b]) => a && b && Math.abs(a - b) < 14), `Chrome: on the run up the ball is where it was, out beyond his sleeve (${JSON.stringify(r.runup)})`);
    ok(r.slow.slow && r.slow.plain && r.slow.off && [r.slow.here, r.slow.next].every(v => v.live && v.fine && v.more && !v.error), `Chrome: a close-up too slow for the phone gives up, and the match, this one and the next, is as it was (${JSON.stringify(r.slow)})`);
    ok(!r.opening.early && r.opening.empty && r.opening.waited < 2.5 && r.opening.on && r.opening.seen > 5 && !r.opening.old && r.opening.moves, `Chrome: the opening waits for them, and has no pictures of before in it (${JSON.stringify(r.opening)})`);
    ok(r.gone, `Chrome: a player who has left the picture has no cell to come back to (${say})`);
    for (const [k, v] of Object.entries(r.cuts)) ok(v.more >= 2 && v.other && !v.broken && !v.error, `Chrome, ${k}: drawn with them (${JSON.stringify(v)})`);
    ok(r.calm, 'Chrome: Reduced Motion has them too'); ok(!r.lost.live && !r.lost.gl && !r.lost.broken, `Chrome: the graphics gone in play, the pictures of before are there at once (${say})`); ok(r.back.live && r.back.more && !r.back.error, `Chrome: and the people are back at the next stop (${say})`);
    ok(q.opening.on && !q.opening.seen && q.opening.old > 5 && !q.live && !q.made && q.same, `Chrome: when the file never comes, the pictures of before play (${JSON.stringify(q)})`);
    console.log(`The match in 3D in Chrome: played. ${checks} checks passed in all (seconds: ${JSON.stringify(took)})`);
  }
} catch (e) { failed = e; }
if (failed) { console.error(failed); process.exit(1); }
process.exit(0);

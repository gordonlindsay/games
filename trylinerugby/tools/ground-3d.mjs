// The club's ground in 3D (src/ground-3d.js). node tools/ground-3d.mjs. In Node, as numbers: every step of every part looks different, the crowd grows with fill, the summer's scaffolding, the boards, flags in the club's two
// colours and no others, the same ground the same every time with no chance of the game's drawn, and the camera clear of the stands all the way round. With TRYLINE_PLAYWRIGHT=1, in Chrome: it is drawn over the flat
// picture on Your Ground, a finger turns it, it is given back on leaving, and every way it can fail leaves the flat picture: switched off, no WebGL 2, too slow, a lost context. Reduced Motion: a still.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { T, rndCalls } = await import('./harness.mjs');
const X = T.ground3d; let checks = 0; const ok = (c, m) => { assert(c, m); checks++; };
const base = { cap:0, pitch:1, train:1, med:1, boards:6, fill:0.6, kit:'#112233', trim:'#aabbcc', works:[] }, top = { cap:4, pitch:5, train:5, med:5, boards:16, fill:0.9, kit:'#7a1f2b', trim:'#f0c419', works:[] };
const calls = rndCalls(), model = o => X.model(o), same = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer), Buffer.from(b.buffer)) === 0, light = c => [1, 3, 5].map(i => Math.fround((parseInt(c.slice(i, i + 2), 16)/255)**2.2));
const corners = (m, kind) => { const out = []; for (let i = 0; i < m.data.length; i += 12) if (m.data[i + 11] === kind) out.push([...m.data.slice(i, i + 12)]); return out; };

/* ---------- 1. every step seen ---------- */
for (const from of [base, top]) for (const [part, steps] of [['cap', [0, 1, 2, 3, 4]], ['train', [1, 2, 3, 4, 5]], ['med', [1, 2, 3, 4, 5]]]) {
  const all = steps.map(n => model({ ...from, [part]:n }));
  for (let i = 0; i < all.length; i++) { ok([...all[i].data, ...all[i].folk].every(Number.isFinite), `${part} ${steps[i]}: a number is not a number`); for (let j = 0; j < i; j++) ok(!same(all[i].data, all[j].data), `${part} ${steps[j]} and ${steps[i]} look the same`); }
}
ok(model(top).data.length > model({ ...top, pitch:4 }).data.length && !model({ ...top, pitch:4 }).data.some((v, i) => i%12 === 11 && v === 5), 'the best pitch is watered, and only it');   // the other pitches are the grass itself: seen in Chrome, below
{ const people = [0, 1, 2, 3, 4].map(cap => model({ ...base, cap }).people); ok(people.every((n, i) => !i || n > people[i - 1]), 'a bigger ground holds more people: ' + people.join(', ')); }
for (const cap of [0, 1, 2, 3, 4]) { const n = [0.15, 0.35, 0.6, 0.97].map(fill => model({ ...base, cap, fill }).people); ok(n.every((v, i) => !i || v > n[i - 1]), `ground ${cap}: the crowd by how full it is: ${n.join(', ')}`); }
for (const from of [base, { ...base, cap:1, pitch:2, train:2, med:2 }, { ...base, cap:2, pitch:3, train:3, med:3 }, { ...base, cap:3, pitch:4, train:4, med:4 }, top]) for (const part of ['cap', 'pitch', 'train', 'med']) ok(model({ ...from, works:[part] }).data.length > model(from).data.length, `${part} being built at ground ${from.cap}: the work is seen`);
{ const n = [6, 7, 12, 16].map(boards => model({ ...base, boards }).data.length); ok(n[1] > n[0] && n[2] - n[0] === 6*(n[1] - n[0]) && n[3] - n[0] === 10*(n[1] - n[0]), 'one more ad board is one more'); }
{ const lamps = [0, 1, 2, 3, 4].map(cap => corners(model({ ...base, cap }), 2).length); ok(!lamps[0] && !lamps[1] && lamps[2] && lamps[3] > lamps[2] && lamps[4] > lamps[3], 'floodlights from the third ground on'); }

/* ---------- 2. the club's colours, and nothing left to chance ---------- */
for (const cap of [0, 1, 2, 3, 4]) {
  const o = { ...top, cap }, cloth = corners(model(o), 1), seen = new Set(cloth.map(v => v.slice(6, 9).join())); ok(seen.size === 2 && [o.kit, o.trim].every(c => seen.has(light(c).join())), `ground ${cap}: flags in the club's two colours and no other`);
  const area = c => cloth.filter(v => v.slice(6, 9).join() === light(c).join() && v[4]).length, high = c => Math.max(...cloth.filter(v => v.slice(6, 9).join() === light(c).join()).map(v => v[1])); ok(high(o.kit) > high(o.trim) && area(o.kit) >= area(o.trim), 'plain halves, the kit over the trim');
}
ok(same(model(top).data, model(top).data) && same(model(top).folk, model(top).folk), 'the same ground the same each time');
ok([...model({ ...base, kit:'"><b>', trim:null }).data].every(Number.isFinite), 'a colour that is not one: the usual colours');
ok(rndCalls() === calls, 'no chance of the game\'s drawn');

/* ---------- 3. the camera: clear of everything, all the way round ---------- */
for (const cap of [0, 1, 2, 3, 4]) for (const train of [1, 3, 5]) for (const aspect of [1.3, 2.2, 2.9]) {
  const m = model({ ...top, cap, train }); let last = null;
  for (let i = 0; i <= 180; i++) {
    const c = X.camera(i*Math.PI/90, m.high, cap, aspect, train), away = Math.hypot(c.eye[0], c.eye[2]);
    assert(c.eye.every(Number.isFinite) && c.eye[1] > 34 && away > 84, `ground ${cap}: the camera is among the stands`);
    if (last) assert(Math.hypot(...c.eye.map((v, k) => v - last[k])) < 9, `ground ${cap}: the camera jumps`); last = c.eye;
  }
  checks++;
}
ok(X.show({ appendChild() {}, closest() {} }, base) === false && !X.state.gl, 'no WebGL 2: nothing drawn, and the flat picture stays');

/* ---------- 4. a slow phone ---------- */
{ const S = X.state, run = (gap, n = 15) => { let r = false; for (let i = 0; i < n && !r; i++) r = X.slow(gap); return r; }; S.gaps.length = 0; S.scale = 0;
  ok(!run(34) && S.scale === 0, 'thirty a second is not slow'); ok(!run(60) && S.scale === 1, 'slower: a smaller picture'); run(60); run(60); ok(S.scale === 3 && !run(60), 'down to the smallest, and it stays if that is enough'); ok(run(90), 'slow even then: the flat picture'); S.gaps.length = 0; S.scale = 0; ok(run(400), 'far too slow: at once'); S.gaps.length = 0; S.scale = 0; }

/* ---------- 5. in Chrome ---------- */
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER || process.env.GAME) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((q, r) => { const f = path.resolve(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), url = `http://127.0.0.1:${server.address().port}/`;
  const LOOK = () => { const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); C.job = null; T.profile.get().age = 'adult'; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); j.funds = 60000; T.teams.save(); C.hubOpen(); C.worksOpen(); C.worksTab('look'); };
  const state = p => p.evaluate(() => { const S = window.__tryline.ground3d.state, box = document.querySelector('.wk-pic'), c = box && box.querySelector('canvas'); return { gl:!!S.gl, off:S.off, frames:S.frames, at:S.at, over:!!c, shown:!!c && c.style.opacity === '1', flat:!!(box && box.querySelector('svg.wk-art')), size:c ? [c.clientWidth, c.clientHeight, box.clientWidth, box.clientHeight] : null }; });
  const page = async (more, before) => { const c = await browser.newContext({ viewport:{ width:844, height:390 }, deviceScaleFactor:1, hasTouch:true, serviceWorkers:'block', ...more }), p = await c.newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); if (before) await p.addInitScript(before); await p.goto(url); await p.waitForFunction(() => window.__tryline?.ground3d && window.__tryline.club); return p; };
  const until = (p, f, ms = 15000) => p.waitForFunction(f, null, { timeout:ms }).then(() => true, () => false), drawn = p => until(p, () => window.__tryline.ground3d.state.frames > 1);
  try {
    await Promise.all([
      (async () => {                                        // drawn, turned, left, lost
        const p = await page(); await p.evaluate(LOOK); ok(await drawn(p), 'drawn'); let s = await state(p); ok(s.shown && s.flat && s.size[0] === s.size[2] && s.size[1] === s.size[3], 'over the flat picture, the same size');
        const at = await p.evaluate(() => { const r = document.querySelector('.wk-pic').getBoundingClientRect(); return [r.x + r.width/2, r.y + r.height/2]; }), a0 = (await state(p)).at; ok(await until(p, `window.__tryline.ground3d.state.at > ${a0 + 0.02}`), 'the camera goes round by itself');
        await p.mouse.move(...at); await p.mouse.down(); const a1 = (await state(p)).at; await p.mouse.move(at[0] - 120, at[1], { steps:4 }); const a2 = (await state(p)).at; ok(a2 > a1 + 0.4, 'a finger turns it'); await p.mouse.up();
        // a drag that ends without a word: the page loses the focus, the capture goes, or only a new finger says so
        const press = id => p.evaluate(id => { const S = window.__tryline.ground3d.state; S.canvas.dispatchEvent(new PointerEvent('pointerdown', { pointerId:id, isPrimary:true, clientX:300, clientY:200, bubbles:true })); return S.held && S.held.id; }, id), held = () => p.evaluate(() => !!window.__tryline.ground3d.state.held);
        ok(await press(41) === 41, 'held'); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); ok(!await held(), 'another app: let go');
        await press(42); await p.evaluate(() => window.__tryline.ground3d.state.canvas.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId:42 }))); ok(!await held(), 'the capture lost: let go');
        await press(43); ok(await press(44) === 44, 'a new finger takes over from one that never lifted'); await p.evaluate(() => window.dispatchEvent(new Event('blur'))); const a3 = (await state(p)).at; ok(await until(p, `window.__tryline.ground3d.state.at > ${a3 + 0.02}`), 'and the camera goes on');
        // the pitch's five kinds, and every step of the rest, as pixels
        const sums = await p.evaluate(async () => { const X = window.__tryline.ground3d, S = X.state, box = document.querySelector('.wk-pic'), base = { cap:2, pitch:3, train:3, med:3, boards:8, fill:0.6, kit:'#7a1f2b', trim:'#f0c419', works:[] }, out = {}; cancelAnimationFrame(S.raf);
          for (const [k, list] of [['cap', [0, 1, 2, 3, 4]], ['pitch', [1, 2, 3, 4, 5]], ['train', [1, 2, 3, 4, 5]], ['med', [1, 2, 3, 4, 5]]]) { const px = []; for (const n of list) { X.show(box, { ...base, [k]:n }); cancelAnimationFrame(S.raf); S.raf = 0; S.at = -0.38; X.paint(1); const g = S.gl, d = new Uint8Array(g.drawingBufferWidth*g.drawingBufferHeight*4); g.readPixels(0, 0, g.drawingBufferWidth, g.drawingBufferHeight, g.RGBA, g.UNSIGNED_BYTE, d); px.push(d); }
            out[k] = Math.min(...px.slice(1).map((d, i) => { let n = 0; for (let q = 0; q < d.length; q += 4) if (Math.abs(d[q] - px[i][q]) + Math.abs(d[q + 1] - px[i][q + 1]) + Math.abs(d[q + 2] - px[i][q + 2]) > 24) n++; return n/(d.length/4); })); } return out; });
        for (const [k, v] of Object.entries(sums)) ok(v > 0.004, `${k}: each step is seen on the screen (the least change ${(v*100).toFixed(1)}% of the picture)`);
        await p.evaluate(() => window.__tryline.club.worksTab('ground')); ok(await until(p, () => !window.__tryline.ground3d.state.gl), 'left: the memory given back'); ok(await until(p, () => document.querySelectorAll('.wk-two canvas.cq-photo').length === 2) && await p.evaluate(() => !document.querySelector('.wk-two svg, .wk-two canvas:not(.cq-photo)') && !window.__tryline.ground3d.state.gl), 'now and next stay flat: two photos (src/photo-strips.js), nothing in 3D');
        for (let i = 0; i < 3; i++) { await p.evaluate(() => { const S = window.__tryline.ground3d.state; if (!S.gl) { window.__tryline.club.worksTab('staff'); window.__tryline.club.worksTab('look'); } }); assert(await drawn(p), 'back after ' + i); await p.evaluate(() => window.__tryline.ground3d.state.gl.getExtension('WEBGL_lose_context').loseContext()); assert(await until(p, i < 2 ? () => window.__tryline.ground3d.state.frames > 1 : () => window.__tryline.ground3d.state.off), i < 2 ? 'lost: it comes back' : 'lost three times: no more'); }
        s = await state(p); ok(!s.over && s.flat && s.off, 'after a third loss the flat picture stays'); ok(!p.errors.length, 'no page errors: ' + p.errors.join('; ')); await p.context().close();
      })(),
      (async () => {                                        // Reduced Motion: a still
        const p = await page({ reducedMotion:'reduce' }); await p.evaluate(LOOK); ok(await until(p, () => window.__tryline.ground3d.state.frames === 1), 'Reduced Motion: drawn'); const a = await state(p); await p.waitForTimeout(700); const b = await state(p); ok(b.frames === a.frames && b.at === a.at && b.shown, 'and still');
        const r = await p.evaluate(() => { const q = document.querySelector('.wk-pic').getBoundingClientRect(); return [q.x + q.width/2, q.y + q.height/2]; }); await p.mouse.move(...r); await p.mouse.down(); await p.mouse.move(r[0] + 90, r[1], { steps:3 }); await p.mouse.up(); await p.waitForTimeout(400); const c = await state(p); await p.waitForTimeout(400); const d = await state(p); ok(c.at < a.at - 0.3 && c.frames > a.frames && d.frames === c.frames && d.at === c.at, 'a finger turns it, and it stops where it is left'); const n0 = d.frames; await p.setViewportSize({ width:1000, height:420 }); ok(await until(p, `(() => { const S = window.__tryline.ground3d.state, r = S.canvas.getBoundingClientRect(); return S.frames > ${n0} && Math.abs(S.canvas.width/S.canvas.height - r.width/r.height) < 0.02; })()`), 'a new size: drawn again to fit'); const e = await state(p); await p.waitForTimeout(400); ok((await state(p)).frames === e.frames, 'once, and still again');
        await p.evaluate(() => window.__tryline.club.hubOpen()); ok(await until(p, () => !window.__tryline.ground3d.state.gl), 'and leaving a still gives the memory back too'); await p.context().close();
      })(),
      (async () => {                                        // switched off, and no WebGL 2
        const p = await page(); await p.evaluate(() => { window.__tryline.ground3d.cfg.on = false; }); await p.evaluate(LOOK); await p.waitForTimeout(300); let s = await state(p); ok(!s.over && s.flat && !s.gl, 'switched off: the flat picture'); await p.context().close();
        const q = await page({}, () => { const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...a) { return k === 'webgl2' ? null : get.call(this, k, ...a); }; }); await q.evaluate(LOOK); await q.waitForTimeout(300); s = await state(q); ok(!s.over && s.flat && s.off && !q.errors.length, 'no WebGL 2: the flat picture'); await q.context().close();
      })(),
    ]);
  } finally { await browser.close(); server.close(); }
})();
console.log(`The ground in 3D: ${checks} passed, 0 failed`);
process.exit(0);

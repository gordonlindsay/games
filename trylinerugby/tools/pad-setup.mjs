// Set Up Controller (src/pad-setup.js) and the pop-ups under a controller (the owner, 28 Dec 2026: "it's still confusing X with circle ... I could press a
// button and map it that way"; "the pop-ups are still not able to be selected by the game's controller"). In Chromium, on the real page:
//   1. eleven ways a controller can reach a page (a true standard one; PlayStation's own order, with a dial, with buttons for a d-pad, or under a standard
//      name; the letters swapped; a copy's order; a PlayStation 3's; too few buttons; one listed twice): set up press by press from Settings, kept over a
//      reload, and then X passes and changes player, Circle tackles, Square and Triangle do their own, X chooses on a menu and Circle goes back
//   2. what the card does with a press made twice, a skip, Cancel, Start Again, and a map in storage that is not whole
//   3. every card in a match and the first-time hint: the ring on it as it opens, and one X answers it; X pressed for a pass never does
//   4. the card and Settings' new button at five sizes: 44px, 11px words, nothing past an edge
//   node tools/pad-setup.mjs   (about a minute). ONLY=setup|card|pops|fit runs one part. Exits 1 on any failure.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const dir = fileURLToPath(new URL('../', import.meta.url)), only = process.env.ONLY || '', on = k => !only || only.split('|').includes(k);
let chromium = null; for (const from of [import.meta.url, (process.env.NODE_PATH || '/none') + '/']) { try { ({ chromium } = createRequire(from)('playwright')); break; } catch (e) { /* not here */ } }
if (!chromium || process.env.NO_BROWSER) { if (process.env.TRYLINE_PLAYWRIGHT && !process.env.NO_BROWSER) { console.error('Playwright was asked for and is not here'); process.exit(1); } console.log('Set Up Controller: skipped, no browser. 0 checks passed'); process.exit(0); }
let n = 0; const fails = [], ok = (c, m) => { n++; if (!c) { fails.push(m); console.log('FAIL', m); } }, wait = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json', '.webmanifest':'application/manifest+json' };
const server = http.createServer((q, r) => { const f = path.resolve(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${server.address().port}/`, browser = await chromium.launch();

const STD = { X:0, O:1, S:2, T:3, L1:4, R1:5, START:9, UP:12, DOWN:13, rs:[2, 3] }, RAW = { S:0, X:1, O:2, T:3, L1:4, R1:5, START:9, UP:'dial', rs:[2, 5] }, DIAL = [0, 0, 0, -1, -1, 0, 0, 0, 0, 9/7];
const std = (o = {}) => ({ index:0, id:'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)', mapping:'standard', n:17, axes:[0, 0, 0, 0], lay:STD, ...o });
const raw = (o = {}) => ({ index:0, id:'Wireless Controller (Vendor: 054c Product: 09cc)', mapping:'', n:14, axes:DIAL, lay:RAW, ...o });
const SHAPES = {
  'a standard one':[std()],
  'PlayStation\'s own order, a dial':[raw()],
  'PlayStation\'s own order, eighteen buttons':[raw({ n:18, axes:[0, 0, 0, 0, 0, 0], lay:{ ...RAW, UP:14, DOWN:15 } })],
  'called standard, in PlayStation\'s own order':[std({ lay:{ ...RAW, UP:12, DOWN:13, rs:[2, 3] } })],
  'called standard, eighteen buttons and the dial':[std({ n:14, axes:DIAL, lay:RAW })],
  'the letters swapped':[std({ id:'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)', lay:{ ...STD, X:1, O:0, S:3, T:2 } })],
  'a copy, Triangle first, a hat':[raw({ n:12, id:'Twin USB Joystick (Vendor: 0810 Product: 0001)', axes:[0, 0, 0, 0, 0, 0], lay:{ T:0, O:1, X:2, S:3, L1:4, R1:5, START:9, UP:'hat', rs:[3, 2] } })],
  'a PlayStation 3 one, X at 14':[raw({ n:17, id:'PLAYSTATION(R)3 Controller (Vendor: 054c Product: 0268)', axes:[0, 0, 0, 0], lay:{ START:3, L1:10, R1:11, T:12, O:13, X:14, S:15, UP:4, rs:[2, 3] } })],
  'ten buttons':[raw({ n:10, axes:[0, 0, 0, 0], lay:{ ...RAW, UP:null, rs:[2, 3] } })],
  'listed twice, one of them in its own order':[std(), raw({ index:1, lag:20 })],
  'listed twice, both called standard, one not':[std(), std({ index:1, id:'DUALSHOCK 4 Wireless Controller', lay:{ ...RAW, UP:12, DOWN:13, rs:[2, 3] } })],
};
const BALL = `(() => { const T = window.__tryline, D = T.debug; for (const k of ['a', 'b']) { let v = null; Object.defineProperty(T.input.as, k, { configurable:true, get:() => v, set:n => { v = n; if (n) window.__as = n; } }); }   /* what a press was for is asked and put away in one frame */
    window.ball = (team = 0) => { const M = T.M, us = M.players.filter(p => p.team === team), them = M.players.filter(p => p.team !== team), c = us[0], d = team ? -1 : 1; M.contact = M.set = M.cut = M.tut = null; M.phase = 'play'; M.tags = [];
      const put = () => { for (const p of M.players) Object.assign(p, { tcd:99, down:0, bind:null, offside:0 }); us.forEach((p, i) => { p.x = i ? 50 - 3*d : 50; p.y = i ? 35 + (i % 2 ? 1 : -1)*Math.ceil(i/2)*6 : 35; }); them.forEach((p, i) => { p.x = 50 + 14*d; p.y = 8 + i*9; }); M.clock = 20; };
      put(); Object.assign(M.ball, { state:'held', carrier:c, f:null, x:50, y:35, last:team }); c.hold = 1; c.side = -1; if (!team) T.sides.setCtrl(0, c); M.dclock += 3; clearInterval(window.__put); window.__put = setInterval(() => { if (M.phase === 'play' && M.ball.carrier === c && !M.paused && !M.cut) put(); }, 8); D.updateHud(); }; })()`;
async function page(devs, o = {}) {
  const x = await browser.newContext({ viewport:o.size || { width:1280, height:720 }, serviceWorkers:'block', reducedMotion:'reduce' }), p = await x.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => (r.request().url().startsWith(base) || /^(data|blob):/.test(r.request().url()) ? r.continue() : r.abort()));
  await p.addInitScript(({ devs, o }) => {
    if (o.pads && !localStorage.getItem('tryline.pads')) localStorage.setItem('tryline.pads', o.pads);
    if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify({ settings:{ union:'ENG', cam:2, camPick:true, tut:o.tut ? [] : ['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop', 'maul'], coach:!!o.coach, calls:0, played:9 } }));
    const list = devs.map(d => ({ d, g:{ index:d.index, connected:true, id:d.id, mapping:d.mapping, timestamp:0, axes:d.axes.slice(), buttons:Array.from({ length:d.n }, () => ({ pressed:false, touched:false, value:0 })) } }));
    navigator.getGamepads = () => { const out = [null, null, null, null]; for (const { g } of list) out[g.index] = { ...g, axes:g.axes.slice(), buttons:g.buttons.map(b => ({ ...b })) }; return out; };
    window.__set = (k, down) => { for (const { d, g } of list) { const go = () => {
      const L = d.lay, v = L[k];
      if (k === 'UP' && v === 'dial') g.axes[9] = down ? -1 : 9/7; else if (k === 'UP' && v === 'hat') g.axes[5] = down ? -1 : 0;
      else if (k === 'RIGHT2') g.axes[L.rs[0]] = down ? 1 : 0; else if (k === 'UP2') g.axes[L.rs[1]] = down ? -1 : 0; else if (k === 'STICK') g.axes[0] = down ? 1 : 0;
      else if (v != null && g.buttons[v]) g.buttons[v] = { pressed:down, touched:down, value:+down }; }; if (d.lag) setTimeout(go, d.lag); else go(); } };
  }, { devs, o });
  await p.goto(base + 'index.html'); await p.waitForFunction(() => window.__tryline?.debug); if (!o.first) await p.evaluate(() => Object.assign(window.__tryline.debug.settings(), { sound:false, commentary:false, presentation:false, hints:false }));
  await p.evaluate(() => { const T = window.__tryline, D = T.debug, X = T.teams; window.match = () => D.startMatch(X.NATIONS[0], X.NATIONS[3], false);
  }); await p.evaluate(BALL);
  const press = async (k, ms = 80, after = 60) => { await p.evaluate(k => window.__set(k, true), k); await wait(ms); await p.evaluate(k => window.__set(k, false), k); await wait(after); };
  return { x, p, errs, press, ask:() => p.evaluate(() => (document.getElementById('m-padset').hidden ? 'shut' : document.getElementById('ps-ask').textContent)), done:async () => { ok(!errs.length, 'page errors: ' + errs.join('; ')); await x.close(); } };
}
const openCard = async F => { await F.p.click('#b-set'); await F.p.waitForSelector('#b-padset', { state:'visible' }); await wait(500); await F.p.click('#b-padset'); await wait(150); };
const STEPS = ['X', 'O', 'S', 'T', 'L1', 'START', 'UP', 'RIGHT2', 'UP2'];
async function answer(F, devs) { const asked = [];
  for (const k of STEPS) { asked.push(await F.ask()); if (devs.every(d => k in d.lay && d.lay[k] == null)) { await F.p.click('#ps-skip'); await wait(200); continue; }
    const was = asked.at(-1); await F.press(k, 90, 0); await F.p.waitForFunction(w => document.getElementById('ps-ask').textContent !== w, was, { timeout:4000, polling:20 }).catch(() => ok(false, `${k} did not answer "${was}"`)); await wait(150); }
  return asked; }
const inPlay = async (F, k, team) => { await F.p.evaluate(t => window.ball(t), team); await wait(110); await F.p.evaluate(() => { const I = window.__tryline.input; window.__got = new Set(); window.__as = ''; clearInterval(window.__w); window.__w = setInterval(() => { for (const [k, d] of [['a', I.aDown], ['b', I.bDown], ['c', I.cDown]]) if (d) window.__got.add(k); if (window.__tryline.M.paused) window.__got.add('pause'); }, 3); }); await F.press(k, 170, 60); return F.p.evaluate(() => { clearInterval(window.__w); return [...window.__got].join() + (window.__as ? ':' + window.__as : ''); }); };
async function proper(F, name) {                              // as the game means it: X is X everywhere
  await F.p.evaluate(() => window.match()); await F.p.waitForFunction(() => window.__tryline.M.rt > 0.2, null, { timeout:20000, polling:40 });
  const WANT = [['X', 0, 'a:pass'], ['X', 1, 'b:switch'], ['O', 0, ''], ['O', 1, 'a:tackle'], ['S', 0, 'a:long'], ['T', 0, 'b:kick'], ['L1', 1, 'b:switch'], ['R1', 0, 'c'], ['START', 0, 'pause']];
  for (const [k, t, want] of WANT) { const got = await inPlay(F, k, t); ok(got === want, `${name}: ${k} ${t ? 'without' : 'with'} the ball is ${want || 'nothing'}, not ${got || 'nothing'}`); if (got === 'pause') await F.p.evaluate(() => window.__tryline.debug.resume()); }
  await F.p.evaluate(() => { const T = window.__tryline; clearInterval(window.__put); T.debug.exitMatch(); T.debug.goHome(); T.setFocus(document.getElementById('b-manage')); }); await wait(550);
  await F.press('X'); await wait(550); const a = await F.p.evaluate(() => [...document.querySelectorAll('.screen')].filter(s => !s.hidden).map(s => s.id).join()); await F.press('O'); await wait(200); const b = await F.p.evaluate(() => [...document.querySelectorAll('.screen')].filter(s => !s.hidden).map(s => s.id).join());
  ok(a === 's-manage' && b === 's-home', `${name}: X opens Manage and Circle goes back (${a}, then ${b})`);
}
if (on('setup')) {
  const one = async ([name, devs]) => { const F = await page(devs); await openCard(F); ok(await F.ask() !== 'shut', name + ': the card opens from Settings');
    const asked = await answer(F, devs); ok(new Set(asked).size === 9, `${name}: nine different things asked (${asked.join(', ')})`); ok(await F.ask() === 'Now Try It', `${name}: then Now Try It, not ${await F.ask()}`);
    for (const [k, want] of [['X', 'Pass or Switch'], ['O', 'Tackle'], ['S', 'Long Pass'], ['T', 'Kick'], ['L1', 'Switch'], ['UP', 'Run'], ['RIGHT2', 'Skill']]) { if (devs[0].lay[k] === null) continue; await F.press(k, 90, 70); const got = await F.ask(); ok(got === want, `${name}: trying ${k} says ${want}, not ${got}`); }
    if (process.env.SHOTS && name.startsWith('called standard, in')) await F.p.screenshot({ path:process.env.SHOTS + '/try.png' });
    await F.press('START', 90, 120); ok(await F.ask() === 'shut' && !(await F.p.evaluate(() => window.__tryline.M && window.__tryline.M.paused)), `${name}: Options is Done`);
    await F.p.reload(); await F.p.waitForFunction(() => window.__tryline?.debug); await F.p.evaluate(() => Object.assign(window.__tryline.debug.settings(), { sound:false, commentary:false, presentation:false, hints:false }));
    await F.p.evaluate(() => { const T = window.__tryline, D = T.debug, X = T.teams; window.match = () => D.startMatch(X.NATIONS[0], X.NATIONS[3], false); }); await F.p.evaluate(BALL); await wait(600); await proper(F, name); await F.done(); };
  const list = Object.entries(SHAPES).filter(([k]) => !process.env.SHAPE || k.includes(process.env.SHAPE)); for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map(one));
}
if (on('card')) {
  { const F = await page([raw()]); await openCard(F); await F.press('O', 90, 400); const q = await F.ask(); await F.press('O', 90, 400); ok(q === 'Press Circle' && await F.ask() === q && /done already/.test(await F.p.textContent('#ps-where')), `the first press is taken for X, and the same one again is not taken for Circle (${q}, then ${await F.ask()})`);
    ok(await F.p.evaluate(() => document.getElementById('hs-back').closest('[inert]') !== null), 'nothing under the card can be pressed'); await F.p.click('#ps-back'); await wait(100); await F.press('S', 90, 100); ok(await F.ask() === 'shut' && !(await F.p.evaluate(() => localStorage.getItem('tryline.pads'))), 'Cancel keeps nothing'); ok(await F.p.evaluate(() => ![...document.body.children].some(e => e.inert)), 'and the page answers again');
    await F.p.click('#b-padset'); for (let i = 0; i < 9; i++) { await wait(60); await F.p.click('#ps-skip'); } ok(await F.ask() === 'Now Try It', 'every step can be skipped'); await F.p.click('#ps-back'); await wait(100); ok(await F.ask() === 'Press X', 'Start Again goes back to X'); await F.p.keyboard.press('Escape'); ok(await F.ask() === 'shut', 'Escape is Cancel'); await F.done(); }
  const key = 'Wireless Controller (Vendor: 054c Product: 09cc)||14';
  for (const [name, m] of [['not JSON', '{'], ['a list', '[]'], ['too short', JSON.stringify({ [key]:{ b:[1, 2] } })], ['one button twice', JSON.stringify({ [key]:{ b:[1, 1, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11] } })], ['a stick that is none', JSON.stringify({ [key]:{ b:[2, 1, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11], rs:{ x:'2' } } })]]) {
    const F = await page([raw()], { pads:m }); await F.press('X'); await F.p.evaluate(() => window.__tryline.setFocus(document.getElementById('b-manage'))); await wait(550); await F.press('X'); await wait(200); ok(await F.p.evaluate(() => !document.getElementById('s-manage').hidden), `storage with ${name} is passed over, and the controller is read as before`); await F.done(); }
}
if (on('pops')) {
  const state = F => F.p.evaluate(() => { const D = window.__tryline.debug, l = D.navLayer(), f = D.focus(); return { layer:l && l.id, ring:f ? f.id || f.textContent.trim().slice(0, 24) : '', paused:!!(window.__tryline.M && window.__tryline.M.paused), drill:(window.__tryline.practice.state() || {}).ready ? 'ready' : window.__tryline.practice.state() ? 'on' : '' }; });
  const F = await page([std()]); await F.p.evaluate(() => window.match()); await F.p.waitForFunction(() => window.__tryline.M.rt > 0.2, null, { timeout:20000, polling:40 }); await F.p.evaluate(() => window.ball(0)); await F.press('R1', 120, 100);
  await F.press('START', 120, 300); let s = await state(F); ok(s.layer === 'm-pause' && s.ring === 'pz-resume', `Pause opens with the ring on Resume (${JSON.stringify(s)})`); await F.press('X', 120, 120); ok(!(await state(F)).paused, 'and one X plays on');
  const pen = () => F.p.evaluate(() => { window.ball(0); window.__tryline.debug.openPenalty(85, 35, 25); });
  await F.p.evaluate(() => window.__set('STICK', true)); await wait(150); await pen(); await wait(1300); s = await state(F); ok(s.layer === 'm-pen' && s.ring === 'p-goal', `the penalty card opens with the ring on Kick at Goal, and a stick still held from the run leaves it there (${JSON.stringify(s)})`);
  await F.p.evaluate(() => window.__set('STICK', false)); await wait(150); await F.press('X', 120, 150); ok((await state(F)).layer !== 'm-pen', 'and one X answers it'); await F.p.evaluate(() => { window.__tryline.M.cut = null; window.ball(0); });
  await pen(); const took = await F.p.evaluate(async () => { const e = document.getElementById('m-pen'), t0 = performance.now(), z = ms => new Promise(r => setTimeout(r, ms)); let at = 0; new MutationObserver(() => { if (e.hidden && !at) at = performance.now() - t0; }).observe(e, { attributes:true }); for (let i = 0; i < 24 && !at; i++) { window.__set('X', true); await z(80); window.__set('X', false); await z(i < 4 ? 150 : 600); } return Math.round(at); });
  ok(took > 880 && took < 9000, `X pressed for passes as it comes up does not answer it, and one after them does (${took}ms)`);   // timed in the page: a slow computer's frames only make it later await F.p.evaluate(() => { window.__tryline.M.cut = null; window.ball(0); });
  await F.p.evaluate(() => { const M = window.__tryline.M; clearInterval(window.__put); M.half = 1; window.__tryline.arcade.endHalf(); }); await F.p.waitForFunction(() => !document.getElementById('m-break').hidden, null, { timeout:20000, polling:50 }); await wait(1500); s = await state(F); ok(s.layer === 'm-break' && s.ring === 'br-go', `half time opens with the ring on its button (${JSON.stringify(s)})`); await F.press('X', 120, 200); ok((await state(F)).layer !== 'm-break', 'and one X goes on');
  await F.done();
  { const G = await page([std()]); await G.press('R1'); await G.p.evaluate(() => window.__tryline.practice.start('pass')); await wait(500); s = await state(G); for (let i = 0; i < 40 && s.drill !== 'ready'; i++) { await G.press('X', 100, 250); s = await state(G); } ok(s.drill === 'ready', `X skips Watch How to the ready card (${JSON.stringify(s)})`); await wait(700); s = await state(G); ok(/pr-/.test(s.ring), `which has a ring (${s.ring})`); await G.press('O', 120, 400); ok((await state(G)).drill === '', 'and Circle goes back from it'); await G.done(); }
  { const G = await page([std()], { coach:true }); await G.p.evaluate(() => { const h = document.getElementById('ph-hint'); window.__tryline.setFocus(document.getElementById('b-manage')); }); await G.press('X'); await wait(600); await G.p.evaluate(() => { document.getElementById('ph-hint').hidden = false; }); await G.press('O', 90, 120); let on1 = await G.p.evaluate(() => [document.getElementById('ph-hint').hidden, !document.getElementById('s-manage').hidden]); ok(on1.join() === 'true,true', `Circle puts a first-time hint away and stays on the page (${on1})`); await G.press('O', 90, 120); ok(await G.p.evaluate(() => !document.getElementById('s-home').hidden), 'and the next one goes back'); await G.done(); }
  { const G = await page([std()]); await G.press('R1'); await G.p.click('#b-set'); await wait(600); await G.p.evaluate(() => window.__tryline.setFocus(document.getElementById('b-lang'))); await G.press('X', 60, 0); const t0 = Date.now(); let shut = 0; for (let i = 0; i < 12 && !shut; i++) { await wait(240); await G.press('O', 60, 0); if (await G.p.evaluate(() => document.getElementById('m-lang').hidden)) shut = Date.now() - t0; } ok(shut > 400 && shut < 2500, `a card pressed again and again answers in the end (${shut}ms)`); await G.done(); }
}
if (on('fit')) for (const [w, h] of [[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]]) {
  const F = await page([std()], { size:{ width:w, height:h } }), at = `${w}x${h}`; await F.press('X'); await F.p.click('#b-set'); await wait(400);
  const look = sel => F.p.evaluate(sel => { const out = [], box = document.querySelector(sel), seen = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden' ? r : null; };
    for (const e of box.querySelectorAll('button')) { const r = seen(e); if (r && (r.height < 43.5 || r.left < 0 || r.right > innerWidth + 0.5 || r.top < 0 || r.bottom > innerHeight + 0.5 || e.scrollWidth > e.clientWidth + 1)) out.push(`${e.id || e.textContent} ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); }
    for (const e of box.querySelectorAll('*')) if (seen(e) && [...e.childNodes].some(q => q.nodeType === 3 && q.nodeValue.trim())) { const r = seen(e); if (parseFloat(getComputedStyle(e).fontSize) < 11 || r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5) out.push(`${e.id || e.className} "${e.textContent.slice(0, 20)}" ${getComputedStyle(e).fontSize}`); } return out; }, sel);
  let bad = await look('#hp-settings'); ok(!bad.length, `${at}: Settings holds the new button (${bad.join('; ')})`); if (process.env.SHOTS) await F.p.screenshot({ path:`${process.env.SHOTS}/settings-${w}x${h}.png` });
  await F.p.click('#b-padset'); await wait(150); for (let i = 0; i < 10; i++) { bad = await look('#m-padset'); ok(!bad.length, `${at}, step ${i + 1}: it all fits (${bad.join('; ')})`); if (process.env.SHOTS && [1, 4, 6, 7, 9].includes(i)) await F.p.screenshot({ path:`${process.env.SHOTS}/card-${w}x${h}-${i + 1}.png` }); if (i < 9) { await F.p.click('#ps-skip'); await wait(70); } } await F.done(); }
await browser.close(); server.close();
if (fails.length) { console.log(`Set Up Controller: ${fails.length} of ${n} FAILED`); process.exit(1); } console.log(`Set Up Controller: ${n} checks passed`);

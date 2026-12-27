// Head Coach's penalty calls and the Decisions slider in Watch (the owner's decisions of 24 Dec 2026; docs/head-coach/Club mode plan.md, "Penalty
// calls"). Headless, seeded, through the game's own calls (the last part in Chromium):
//   1. the model: asked and answered with the side's own call every time, the match is Instant's to the byte; what is offered is true (the odds, the
//      metres, the last play); each call does what it says
//   2. who is asked about a penalty: Full Auto never, Every Moment each one won, with the ball or without it (about 80 a season), Key Moments those its spacing leaves
//      (about 60; since 26 Dec 2026 the scrum and the man through take their turns with them: tools/coach-decisions.mjs has those); never on Kids
//   3. watched: the match waits; the assistant's call every time is Instant; a call leaves every event already shown as it was; Finish Now, a match
//      left and a reload keep the calls made and take the assistant's for the rest; a call is no tactics change
//   4. what they are worth: no way of calling them gains more than 6 wins in 100, and each of the three calls is right somewhere
//   5. saves: older and damaged ones; the slider's setting
//   6. the screen: headless, then by touch, a controller and the keyboard, in five languages at 844x390, 667x375 and 568x320 (TRYLINE_PLAYWRIGHT=1)
// node tools/coach-calls.mjs       (VERBOSE=1 lists every check)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T, reseed } = await import('./harness.mjs');
const U = T.coach, C = T.club, X = T.teams, D = T.debug, M = U.HCM, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
{ let now = Date.UTC(2026, 11, 24); Date.now = () => (now += 997); }
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const st = D.settings(); st.played = 99; st.kids = false; st.diff = 1;
const row = v => ({ row:{ pace:v, power:v, handling:v, kicking:v, stamina:v } }), A = row(3), B = row(3), won = m => (m.score[0] > m.score[1] ? 1 : m.score[0] === m.score[1] ? 0.5 : 0);
const card = c => c && canon({ ...c, talk:undefined, left:undefined, sim:undefined, layer:undefined });

// 1. the model
{
  let same = 0, n = 0, calls = 0, near = 0, good = 0, last = 0, lastOk = 0, goals = 0, exp = 0, shots = 0, taps = 0, lost = 0; const N = 2500;
  for (let q = 0; q < N; q++) {
    const seed = q*7919 + 11, a = U.model(A, B, { seed }), b = U.model(A, B, { seed, ask:(e, c) => c.a }); n++; if (canon(a) === canon(b)) same++;
    U.model(A, B, { seed, ask:(e, c, now, q2) => { if (q2 !== 'pen') return null; calls++; if (now.x >= M.pen.range) near++; if ((now.x >= M.pen.range) === (c.g > 0) && c.m === Math.round(Math.min(95, now.x + 18) - now.x) && (c.g || c.a === 'corner')) good++; return null; } });
    const p = U.model(A, B, { seed, ask:(e, c) => (c.g ? 'posts' : null) }); p.events.forEach((e, i) => { if (!e.call) return; const x = p.events[i + 1]; if (e.call.g) { shots++; exp += e.call.g/100; if (x.k === 'goal') goals++; } if (e.call.z) { last++; if (/^(goal|wide) (half|full|golden)|^touch lineout (turnover )?(half|full|golden)/.test(p.events.slice(i + 1, i + 5).map(y => y.k).join(' '))) lastOk++; } });
    U.model(A, B, { seed, ask:() => 'tap' }).events.forEach((e, i, all) => { if (e.k === 'tap') { taps++; if (all[i + 1].k === 'turnover' && all[i + 1].d === 4 && all[i + 1].t === e.t) lost++; } });
  }
  { let all = 0, bare = 0, theirs = 0; for (let q = 0; q < 400; q++) for (const e of U.model(A, B, { seed:q*7919 + 11 }).events) if (e.k === 'penalty') { if (e.s) theirs += e.call ? 1 : 0; else { all++; bare += e.call ? 0 : 1; } } ok(all > 1200 && !bare && !theirs, `every penalty you win is yours to call, attacking or defending, and none of theirs (${all}, ${bare} left out)`); }
  ok(same === n, `the side's own call every time: Instant to the byte, ${same} of ${n}`); ok(good === calls && calls > 3000, `what is offered is true: ${good} of ${calls}, ${near} in range`);
  ok(Math.abs(goals/shots - exp/shots) < 0.03, `Posts goes over as often as it says: ${(100*goals/shots).toFixed(1)}% of ${shots}, said ${(100*exp/shots).toFixed(1)}%`); ok(last > 50 && lastOk === last, `a kick marked the last play ends the half (${lastOk} of ${last})`); ok(taps > 3000 && Math.abs(lost/taps - M.tap.lost) < 0.03, `a tap is lost at once ${(100*lost/taps).toFixed(1)}% of ${taps}`);
}

// 2 and 3. watched
const start = (sd, nat = 'ENG') => { U.end(); U.start({ nat, cat:'men', seed:sd }); U.announce(); };
const play = (how, stop = null) => { let asked = 0; for (let i = 0; i < 20000 && U.watchState(); i++) { const w = U.watchState(); if (stop && stop(w, asked)) break; if (w.mode === 'full') break; if (w.mode === 'half') { U.watchSecond(); continue; } if (w.call) { asked++; how(w); continue; } U.watchFrame(0.25); } return asked; };
// the match's own answer at the screen's call: the assistant's penalty, a man who backs himself; a scrum has none, so Keep Hold (whatever the screen keeps of the question, U.watchAsk has it)
const upNow = w => U.watchAsk(w.m, w.at) || {}, isPen = w => !!w.call && upNow(w).q === 'pen', assist = w => w.m.events[w.at - 1].call.a, own = w => U.watchCallTap({ scrum:'hold', through:'go' }[upNow(w).q] || assist(w));
{
  const count = [0, 0, 0]; let same = 0, n = 0, key = true, last = 0, scrums = 0;
  for (const mode of [0, 1, 2]) for (let sd = 1; sd <= 12; sd++) {
    start(sd); st.calls = mode; const snap = JSON.stringify(U.get()); reseed(5); U.sim(); const a = card(U.last()); U.set(U.clean(JSON.parse(snap))); reseed(99); U.watchGo();
    last = -99; scrums = 0; count[mode] += play(w => { const a2 = w.m.asks.find(q => q.at === w.at); if (!a2 || (mode === 1 && !a2.led && w.at - last < U.CALL.apart)) key = false; last = w.at; if (a2 && a2.q === 'scrum') scrums++; own(w); }); if (!scrums) { n++; if (card(U.last()) === a) same++; } U.watchFinishTap();   // a scrum called is not what the match does anyway, so only those with none are Instant's
  }
  ok(same === n && n > 14, `the assistant's call every time, or Full Auto: the Instant card, ${same} of ${n}`); ok(count[0] === 0 && count[1] > 0 && count[2] > count[1], `asked in 12 matches: Full Auto ${count[0]}, Key Moments ${count[1]}, Every Moment ${count[2]}`); ok(key, 'Key Moments: only where there is a question, and never within eight events of the last, but for one let through');
  let every = 0, some = 0; const N = 6000; for (let q = 0; q < N; q++) { const m = U.model(A, B, { seed:q*7919 + 3, ask:() => null }), l = m.asks.filter(a => a.q === 'pen'); st.calls = 2; every += l.filter(a => U.watchAsk(m, a.at)).length; st.calls = 1; some += l.filter(a => U.watchAsk(m, a.at)).length; }
  ok(every*22/N > 72 && every*22/N < 88 && some*22/N > 55 && some*22/N < 71, `penalties asked about in a season of 22: Every Moment ${(every*22/N).toFixed(0)}, Key Moments ${(some*22/N).toFixed(0)}`);
}
{
  st.calls = 2; start(4); U.watchGo(); play(own, isPen); const w = U.watchState(), t = w.p, at = w.at; for (let i = 0; i < 200; i++) U.watchFrame(0.25); ok(w.call && w.at === at && w.p === t && w.mode === 'call', 'the match waits for the call'); U.watchPanel('tactics'); ok(U.watchState().mode === 'call', 'Tactics never covers it');
  const before = canon(w.m.events.slice(0, at)), left = U.watchLeft(); const other = assist(w) === 'tap' ? 'corner' : 'tap'; ok(!U.watchCallTap('nonsense') && U.watchCallTap(other), 'a call, and no other word'); const v = U.watchState(); ok(!v.call && v.mode === 'stats' && canon(v.m.events.slice(0, at)) === before && v.m.events[at].k === other, 'what was shown stands, and the call comes next'); ok(U.watchLeft() === left && U.get().live.w.lv.length === 0, 'no tactics change used'); ok(!U.watchCall(other, at), 'never called twice');
  X.save(); const kept = canon(U.get().live.w); const saved = memory['tryline.v1']; play(own); const on = card(U.last()); $('s-coach-watch').hidden = true; U.set(null); X.restore(JSON.parse(saved)); U.liveLoad(); ok(kept.includes('"cl"') && !U.get().live && card(U.last()) === on, 'the app closed after a call: loaded, played out as watching on would have been');
}
{
  // the first penalty called the other way, and nothing more asked (the slider on Full Auto): watched on to the end, or Finish Now there
  const once = () => { let done = false; return { how:w => { if (!done && isPen(w)) { done = true; U.watchCallTap(assist(w) === 'tap' ? 'corner' : 'tap'); st.calls = 0; } else own(w); }, done:() => done }; };
  let same = 0, n = 0; for (let sd = 1; sd <= 14; sd++) {
    st.calls = 2; start(sd); const snap = JSON.stringify(U.get()); let f = once(); U.watchGo(); play(f.how); const a = card(U.last()), hit = f.done(); U.watchFinishTap(); if (!hit) continue;
    st.calls = 2; U.set(U.clean(JSON.parse(snap))); f = once(); U.watchGo(); play(f.how, () => f.done()); U.watchFinishTap(); n++; if (card(U.last()) === a) same++;
  }
  ok(n > 5 && same === n, `Finish Now after a call: the assistant's for the rest, as watching on (${same} of ${n})`);
}
{ st.kids = true; st.diff = 0; st.calls = 2; start(4); U.watchGo(); const n = play(own); ok(n === 0 && !/hw-dec/.test($('hw-side').innerHTML), 'Kids: never asked, no slider'); U.watchFinishTap(); st.kids = false; st.diff = 1; }

// 4. what they are worth, equal sides: the same seeds for every way
{
  const last = (c, n) => (c.z ? (n.d > 0 ? 'corner' : n.d >= -3 && c.g >= 55 ? 'posts' : 'tap') : null);
  const best = (c, n) => last(c, n) || (n.x >= 85 ? 'tap' : 'corner'), ways = { Posts:c => (c.g ? 'posts' : null), Corner:() => 'corner', Tap:() => 'tap', Scrum:() => 'scrum', 'the best found':best, 'the best in Key Moments':(c, n, on) => (on ? best(c, n) : null) };
  // Key Moments' own spacing, the scrum and the man through (left alone here) taking their turns
  const spacing = () => { let at = -99, k = 0; return e => { const on = e - at >= U.CALL.apart && k < U.CALL.most; if (on) { at = e; k++; } return on; }; };
  const N = 9000, sum = {}; for (let q = 0; q < N; q++) { const seed = q*7919 + 77, b = won(U.model(A, B, { seed })); for (const k in ways) { const up = spacing(); sum[k] = (sum[k] || 0) + won(U.model(A, B, { seed, ask:(e, c, n, q2) => { const on = up(e); return q2 === 'pen' ? ways[k](c, n, on) : null; } })) - b; } }
  const g = Object.fromEntries(Object.entries(sum).map(([k, v]) => [k, 100*v/N])); ok(Object.values(g).every(v => v < 7.5) && g['the best found'] > 3, 'in 100 matches, over the assistant: ' + Object.entries(g).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(', '));   // 6 measured on 60,000 (standard error 0.5 here)
  { const n = 5000, worth = v => { const a = row(v), b = row(v); let d = 0; for (let q = 0; q < n; q++) { const seed = q*7919 + 77; d += won(U.model(a, b, { seed, ask:(e, c, x) => ways['the best found'](c, x) })) - won(U.model(a, b, { seed })); } return 100*d/n; }, lo = worth(1), hi = worth(5); ok(lo < 10.5 && hi > 2.5 && hi < 7.5, `the best found is worth more to a weak side: ${lo.toFixed(1)} at level 1, ${hi.toFixed(1)} at level 5`); }   // 8.3 and 4.9 measured on 30,000
  const at = { late:{ posts:[0, 0], corner:[0, 0], tap:[0, 0] } }; for (let q = 0; q < 24000; q++) { const seed = q*7919 + 5; let i = -1, k = -1, c0 = null; U.model(A, B, { seed, ask:(e, c, n) => { k++; if (i < 0 && c.z && n.t > 0.6 && n.d <= 0 && n.d >= -3 && c.g >= 50) { i = k; c0 = c; } return null; } }); if (i < 0) continue; for (const c of ['posts', 'corner', 'tap']) { let j = 0; const r = won(U.model(A, B, { seed, ask:() => (j++ === i ? c : null) })); at.late[c][0] += r; at.late[c][1]++; } void c0; }
  const v = c => at.late[c][0]/Math.max(1, at.late[c][1]); ok(at.late.posts[1] > 20 && v('posts') > v('corner') && v('tap') > v('corner'), `the last play, up to three behind and in range (${at.late.posts[1]}): Posts ${(100*v('posts')).toFixed(0)}, Tap ${(100*v('tap')).toFixed(0)}, Corner ${(100*v('corner')).toFixed(0)}`);
}

// 5. saves
{
  st.calls = 1; const W = { m0:0, lv:[], ht:null, at:40 }; const clean = cl => U.watchClean({ ...W, cl }).cl; ok(canon(clean([{ e:4, c:'tap' }, { e:9, c:'posts' }])) === canon([{ e:4, c:'tap' }, { e:9, c:'posts' }]), 'the calls round trip'); ok(!('cl' in U.watchClean(W)), 'none: nothing in the save');
  ok([[{ e:0, c:'tap' }], [{ e:3, c:'x' }], [null], 7, 'a', [{ e:2.5, c:'tap' }], [{ e:3, c:'toString' }]].every(b => !clean(b)) && clean([{ e:9, c:'tap' }, { e:9, c:'corner' }, { e:4, c:'tap' }]).length === 1, 'damaged ones dropped');
  st.calls = 2; X.save(); st.calls = 1; X.restore(JSON.parse(memory['tryline.v1'])); ok(D.settings().calls === 2, 'the slider is remembered'); for (const b of [7, '2', null]) { const s = JSON.parse(memory['tryline.v1']); s.settings.calls = b; D.settings().calls = 1; X.restore(s); ok(D.settings().calls === 1, `damaged: ${b}`); }
}

// 6. the screen
{
  const s = D.settings(); s.calls = 1; s.kids = false; s.diff = 1; start(4); U.watchGo(); ok(/id="hw-dec"/.test($('hw-side').innerHTML) && /Key Moments/.test($('hw-side').innerHTML), 'the slider over Tactics'); ok(U.watchDecide(0) && s.calls === 0 && !U.watchDecide(3) && !U.watchDecide(0), 'moved'); U.watchDecide(1);
  { play(own, w => isPen(w) && w.m.events[w.at - 1].call.g > 0); const w = U.watchState(), e = w.m.events[w.at - 1], h = $('hw-side').innerHTML, ids = [...h.matchAll(/data-call="(\w+)"/g)].map(m => m[1]), marked = [...h.matchAll(/data-call="(\w+)"[^>]*data-own/g)].map(m => m[1]);   // Scrum the fourth where the rules have it
    ok(ids.join() === upNow(w).opts.map(o => o.id).join() && ids.slice(0, 3).join() === 'posts,corner,tap' && marked.join() === assist(w) && e.call.g > 0 && e.call.g < 100 && h.includes(`${e.call.g}% chance`) && $('hw-tick').textContent.includes(`${Math.round(100 - e.x)} m out`), `Posts, Corner, Tap (${ids.join(' ')}), the assistant's marked (${marked}); how far out in the ticker (${$('hw-tick').textContent})`); U.watchFinishTap(); }
  s.calls = 2; start(4); U.watchGo(); U.watchPanel('tactics'); const W = U.watchState(), open = W.mode; play(own, isPen); const up = W.mode; U.watchCallTap('corner'); ok(open === 'tactics' && up === 'call' && W.mode === 'tactics', 'a call comes up over Tactics, and Tactics is back after it'); U.watchFinishTap(); s.calls = 1;
}
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const http = (await import('node:http')).default, path = (await import('node:path')).default, { createRequire } = await import('node:module'), { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  await Promise.all([[844, 390], [667, 375], [568, 320]].map(async ([w, h]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/calls-${n}-${w}.png` }) : null), calls = () => page.evaluate(() => window.__tryline.debug.settings().calls), open = () => page.evaluate(() => { const C = window.__tryline.coach; window.__tryline.debug.settings().calls = 1; C.end(); C.start({ nat:'ENG', cat:'men', seed:4 }); C.announce(); C.watchGo(); for (let i = 0; i < 30 || C.watchState().call; i++) { const c = C.watchState().call; if (c) C.watchCallTap(c.a); else C.watchFrame(0.25); } C.watchPause(); });   // paused, so no card comes up over the slider
    const toCall = () => page.evaluate(() => { const C = window.__tryline.coach; if (C.watchState().paused) C.watchPause(); for (let i = 0; i < 9000; i++) { const c = C.watchState().call; if (c && c.q === 'pen' && c.g > 0) break; if (c) C.watchCallTap(c.a); else C.watchFrame(0.25); } return C.watchState().at; }), mode = () => page.evaluate(() => window.__tryline.coach.watchState().mode);
    const fits = () => page.evaluate(() => { const S = document.getElementById('hw-side'), bad = []; if (S.scrollHeight > S.clientHeight + 1) bad.push('scrolls ' + (S.scrollHeight - S.clientHeight)); for (const e of S.querySelectorAll('*')) { if (e.closest('svg') || e.tagName === 'INPUT') continue; const r = e.getBoundingClientRect(); if (!r.height) continue; if (r.right > innerWidth + 1 || r.bottom > innerHeight + 1) bad.push('out ' + e.textContent.slice(0, 20)); const p = e.closest('.hw-call'); if (p && r.bottom > p.getBoundingClientRect().bottom + 0.5) bad.push('over ' + e.textContent.slice(0, 20)); if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') bad.push('cut ' + e.textContent.slice(0, 20)); } for (const b of S.querySelectorAll('.btn, .hw-range')) { const r = b.getBoundingClientRect(); if (r.height && r.height < 43.5) bad.push('small ' + b.textContent.slice(0, 12)); } return [...new Set(bad)]; });
    await open(); await wait(700); const r = await page.locator('#hw-dec').boundingBox(); await page.touchscreen.tap(r.x + r.width - 8, r.y + 3); await wait(100); ok(await calls() === 2, at + 'the slider by touch: Every Moment'); await page.touchscreen.tap(r.x + 8, r.y + r.height - 3); await wait(100); ok(await calls() === 0, at + 'Full Auto');
    await page.locator('#hw-dec').focus(); await page.keyboard.press('ArrowRight'); await wait(60); ok(await calls() === 1, at + 'the keyboard'); const ring = () => page.evaluate(() => { const x = document.querySelector('.padfocus'); return x ? x.dataset.call || x.id : null; }), move = (x, y) => page.evaluate(([x, y]) => { window.__tryline.navMove(0, x, y); }, [x, y]);
    await page.evaluate(() => window.__tryline.setFocus(document.getElementById('hw-tac'))); await move(0, -1); const r1 = await ring(); await move(1, 0); const c1 = await calls(), r2 = await ring(); await move(-1, 0); ok(r1 === 'hw-dec' && r2 === 'hw-dec' && c1 === 2 && await calls() === 1, at + `a controller: up to the slider, right and left step it (${[r1, c1, r2]})`);
    await toCall(); await wait(100); const [way, below] = await page.evaluate(() => { const c = window.__tryline.coach.watchState().call, ids = c.opts.map(o => o.id); return [c.a, ids[ids.indexOf(c.a) + 1]]; }); ok(await mode() === 'call' && await ring() === way, at + `the call: a controller's ring on the assistant's (${await ring()})`); await shot('call'); await move(0, 1); await wait(700); await page.evaluate(() => window.__tryline.navPress(0)); await wait(80); ok(await mode() === 'stats' && await page.evaluate(() => window.__tryline.coach.get().live.w.cl[0].c) === below, at + `down and pressed: the next (${below})`);
    await open(); await toCall(); await wait(700); await page.locator('[data-call="tap"]').tap(); await wait(80); ok(await mode() === 'stats' && await page.evaluate(() => window.__tryline.coach.get().live.w.cl[0].c) === 'tap', at + 'Tap by touch');
    for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) { await page.evaluate(q => window.__tryline.lang.set(q), l); await open(); await wait(120); let bad = await fits(); ok(!bad.length, at + `${l}: the slider fits${bad.length ? ': ' + bad.slice(0, 5) : ''}`); await shot('slider-' + l); await toCall(); await wait(120); bad = await fits(); ok(!bad.length, at + `${l}: the call fits${bad.length ? ': ' + bad.slice(0, 5) : ''}`); await shot('call-' + l); }
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }));
  await browser.close(); server.close();
})();
console.log(`Coach calls: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

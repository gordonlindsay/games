// Club mode: partnerships (the owner's decision of 24 Dec 2026; docs/head-coach/Club mode plan.md, "Partnerships"). Headless, seeded, through the
// game's own calls (the last part in Chromium):
//   1. starts together, counted alike however a game is played; kept through games missed and a summer; over when one leaves, or at a new club
//   2. what each step is worth, inside the mood's limit; nothing on Kids or at Minis, never for the nation
//   3. the warning before a sale or a release
//   4. saves: round trips, older and damaged ones
//   5. the links on the team sheet at 844x390, 667x375 and 568x320 in five languages, and the Key (TRYLINE_PLAYWRIGHT=1)
// node tools/club-pairs.mjs       (VERBOSE=1 lists every check, SHOTS=dir keeps screenshots)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, P = C.P;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 24); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v)), settings = D.settings(); settings.played = 99; settings.kids = false; settings.diff = 1;
const setAge = v => { T.profile.get().age = v; }; setAge('adult');
C.Q.n = C.Q.kids = 0;   // no dilemmas: they are club-ask's
const fresh = seed => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; return j; };
const season = j => { for (let g = 0; j.stage === 'tests' && g < 60; g++) H.sim(); };
const load = s => { X.restore(typeof s === 'string' ? JSON.parse(s) : s); setAge('adult'); C.mode = true; return C.job; }, text = () => { X.save(); return memory['tryline.v1']; }, reload = () => load(text());
const ids = (xi, k) => P.shirts[k].map(n => xi[n - 1]).sort((a, b) => a - b), set = (j, h, f) => { const xi = H.sheet(j).xi; j.pairs = { h:h ? [[ids(xi, 'h'), h]] : [], f:f ? [[ids(xi, 'f'), f]] : [] }; return H.sheet(j); };

// 1. counted, kept and over
{
  const bad = []; for (let sd = 1; sd <= 6; sd++) {
    const j = fresh(sd), mine = { h:{}, f:{} };
    for (let g = 0; j.stage === 'tests' && g < 60; g++) { const xi = H.sheet(j).xi.slice(); H.sim(); for (const k of ['h', 'f']) { const q = ids(xi, k).join(); mine[k][q] = (mine[k][q] || 0) + 1; if (C.pairStarts(j, k, xi) !== mine[k][q]) bad.push(`${sd} ${k}`); } }
    for (const k of ['h', 'f']) { const top = Object.values(mine[k]).sort((a, b) => b - a).slice(0, P.keep); if (canon(j.pairs[k].map(p => p[1])) !== canon(top)) bad.push(`${sd} ${k} total`); }
  }
  ok(!bad.length, 'six seasons: every start together counted' + (bad.length ? ': ' + bad.slice(0, 5) : ''));
  const j = fresh(3), xi = H.sheet(j).xi; for (let g = 0; g < 9; g++) C.pairGame(j, xi);
  const sw = xi.slice(); [sw[3], sw[4]] = [sw[4], sw[3]]; [sw[0], sw[2]] = [sw[2], sw[0]];
  ok(C.pairStarts(j, 'h', xi) === 9 && C.pairStarts(j, 'h', sw) === 9 && C.pairStarts(j, 'f', sw) === 9, 'whichever of the shirts each wears');
  const other = j.pool.find(m => !xi.includes(m.id)).id, out = xi.slice(); out[4] = other; for (let g = 0; g < 3; g++) C.pairGame(j, out);
  ok(C.pairStarts(j, 'h', out) === 3 && C.pairStarts(j, 'h', xi) === 9 && C.pairStarts(j, 'f', xi) === 12, 'three games missed: his partnership waits for him, the front row counts on');
  ok([0, 7, 8, 19, 20, 400].map(C.pairStep).join() === '0,0,1,1,2,2', 'Settled from 8, Trusted from 20');
  { const a = fresh(12), s = text(), one = f => { const k = load(s), was = H.sheet(k).xi.slice(); f(k); return canon([ids(was, 'h'), k.pairs]); };
    ok(one(() => H.sim()) === one(() => { H.watchStart(); H.watchFinish(); }), 'Watch as Instant'); void a;
    const k = load(s), t0 = k.totals.tests; C.skip('season', { move:false, star:false, youth:false, deal:false, market:false }); const J = C.job; const n = J.pairs.h.reduce((q, p) => q + p[1], 0); ok(n > 1 && n === J.totals.tests - t0, `and Skip Ahead (${n} games)`); void k; }
  { let kept = 0, wrong = 0; for (let sd = 1; sd <= 8; sd++) { const k = fresh(sd); season(k); const was = copy(k.pairs); k.board.strikes = 0; C.advance(); const here = new Set(k.pool.map(m => m.id)); for (const q of ['h', 'f']) for (const [who, n] of was[q]) { const row = k.pairs[q].find(p => p[0].join() === who.join()), stay = who.every(i => here.has(i)); if (stay ? !row || row[1] !== n : row) wrong++; else if (stay) kept++; } }
    ok(!wrong && kept > 20, `eight summers: ${kept} partnerships kept whole, each one with a player gone over`); }
  { const k = fresh(5); set(k, 25, 25); const xi0 = H.sheet(k).xi.slice(), who = xi0[3]; k.funds = 90000; ok(C.release(who) && !k.pairs.h.length && k.pairs.f.length === 1, 'released: the half-backs over, the front row as it was'); }
  { const k = fresh(5); season(k); k.stage = 'sacked'; k.offers = C.sackOffers(k); ok(C.take(k.offers[0]) && !C.job.pairs && !C.job.ask, 'a new club starts with none'); }
  { const k = fresh(9), men = k.pool.map(m => m.id), bad = []; k.pairs = { h:[], f:[] }; for (let a = 0; a < men.length; a++) for (let b = a + 1; b < men.length && k.pairs.h.length < P.keep; b++) k.pairs.h.push([[men[a], men[b]].sort((x, y) => x - y), 5]); const xi0 = H.sheet(k).xi.slice(); k.pairs.h = k.pairs.h.filter(p => p[0].join() !== ids(xi0, 'h').join()); while (k.pairs.h.length < P.keep) k.pairs.h.push([[men[men.length - 1], men[men.length - 2 - k.pairs.h.length % 5]].sort((x, y) => x - y), 5]);
    for (let g = 1; g <= 9; g++) { C.pairGame(k, xi0); if (C.pairStarts(k, 'h', xi0) !== g || k.pairs.h.length > P.keep) bad.push(g); } ok(!bad.length, `a new one counts from its first game when ${P.keep} older ones are kept`); }
}

// 2. what they are worth
{
  const j = fresh(13), f = H.ahead(j), s = set(j, 0, 0), m0 = H.moodNow(j, s), at = (h, q) => { set(j, h, q); return +(H.moodNow(j, s) - m0).toFixed(4); };
  ok(Math.abs(m0) < 0.3 && at(7, 7) === 0 && at(8, 0) === 0.15 && at(20, 0) === 0.3 && at(0, 8) === 0.15 && at(20, 20) === 0.6, `the mood up by 0.15, 0.3, and 0.6 with both Trusted (from ${m0.toFixed(2)})`);
  set(j, 99, 99); const top = j.pool.slice(); for (const m of top) m.form = 1; ok(H.moodNow(j, s) <= 1, 'never past the mood’s limit'); for (const m of top) m.form = 0;
  const them = H.modelUs(j, f, s, 0); them.home = 0; const N = 12000, win = m => { const a = H.modelUs(j, f, s, m); a.home = 0; let w = 0; for (let q = 0; q < N; q++) { const r = H.model(a, them, { seed:q*7919 + 3 }).score; w += r[0] > r[1] ? 1 : r[0] === r[1] ? 0.5 : 0; } return 100*w/N; }, e = win(0), up = win(0.6);
  ok(up > e - 0.2 && up - e < 1.6, `an even game, in 100: ${e.toFixed(1)} wins, ${up.toFixed(1)} with both Trusted`);
  set(j, 25, 25); settings.kids = true; settings.diff = 0; ok(C.pairMood(j, s) === 0, 'Kids: nothing'); settings.kids = false; settings.diff = 1; setAge('mini'); ok(C.pairMood(j, s) === 0, 'Minis: nothing'); setAge('junior'); ok(C.pairMood(j, s) === 0.6, 'Juniors: as adults'); setAge('adult');
  C.mode = false; H.start({ nation:'ENG', seed:5 }); const hc = H.get(); if (hc) { const was = H.moodNow(hc, H.sheet(hc)); hc.pairs = { h:[[ids(H.sheet(hc).xi, 'h'), 50]], f:[] }; ok(H.moodNow(hc, H.sheet(hc)) === was, 'never for the nation'); delete hc.pairs; } else ok(false, 'no national job to check'); H.set(null); C.mode = true;
}

// 3. what a sale or a release ends
{
  const j = fresh(5), s = set(j, 20, 8), m = n => j.pool.find(q => q.id === s.xi[n - 1]), say = n => { const L = C.pairLost(j, m(n)); return L ? C.pairSay(L).join(' | ') : ''; };
  ok(say(4) === `Ends a Trusted Pair | Half-backs, with ${H.name(m(5))}` && say(5).endsWith(H.name(m(4))), say(4)); ok(/^Ends a Settled Front Row \| With /.test(say(2)) && [1, 3].every(n => say(2).includes(H.name(m(n)))), say(2)); ok(!say(6), 'nothing for a centre');
  set(j, 7, 0); ok(!say(4), 'nor under 8 starts'); j.pairs = { h:[[ids(s.xi, 'h'), 9], [[s.xi[3], s.xi[5]].sort((a, b) => a - b), 30]], f:[] }; ok(say(4) === `Ends a Trusted Pair | Half-backs, with ${H.name(m(6))}`, 'the longest one is named');
}

// 4. saves
{
  const j = fresh(6); for (let g = 0; g < 9; g++) H.sim(); const a = canon(j); ok(canon(reload()) === a, 'round trips');
  const base = JSON.parse(text()), xi = H.sheet(C.job).xi, two = ids(xi, 'h'); let threw = [];
  for (const [i, bad] of [null, 7, 'x', [], {}, { h:7 }, { h:[7, null, [1], [[1, 2], 3, 4], ['ab', 3], [[1, 'a'], 3]] }, { h:[[two, -4]] }, { h:[[two, 1.5]] }, { h:[[[two[0], two[0]], 9]] }, { f:[[two, 9]] }, { h:[[[9999, 9998], 9]] }, { h:[[two, 1e9], [two, 3]] }, { h:Array(5000).fill([two, 9]) }].entries()) {
    try { const s = copy(base); s.club.pairs = bad; const k = load(s); if (!k) { threw.push(i + ' lost the job'); continue; } const R = k.pairs; if (R && (![R.h, R.f].every(Array.isArray) || R.h.length > 1 || R.f.length || R.h.some(p => p[1] > 999 || p[1] < 1))) threw.push(i + ' kept ' + canon(R)); H.moodNow(k, H.sheet(k)); H.sim(); } catch (e) { threw.push(i + ' ' + e.message); } }
  ok(!threw.length, 'damaged ones put right' + (threw.length ? ': ' + threw : ''));
  { const s = copy(base); delete s.club.pairs; const k = load(s); ok(k && !k.pairs && C.pairMood(k, H.sheet(k)) === 0, 'one from before partnerships starts from none'); H.sim(); ok(C.job.pairs.h.length === 1, 'and counts from its next game'); }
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
    await page.addInitScript(s => localStorage.setItem('tryline.v1', JSON.stringify(s)), { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    // up: the sheet with these starts, the captain at a shirt (0: as picked)
    await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0; C.job = null; C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; for (let g = 0; g < 10; g++) H.sim();
      window.up = (h, f, cap) => { const j = C.job, s = H.sheet(j), q = a => a.map(n => s.xi[n - 1]).sort((x, y) => x - y); j.pairs = { h:h ? [[q([4, 5]), h]] : [], f:f ? [[q([1, 2, 3]), f]] : [] }; if (cap) H.captain(s.xi[cap - 1]); H.sheetOpen(); };
      window.look = () => { const S = document.getElementById('s-coach-sheet'), P = document.getElementById('hz-pitch').getBoundingClientRect(), bad = [], box = e => e.getBoundingClientRect(), hit = (a, b) => a.left < b.right - .5 && b.left < a.right - .5 && a.top < b.bottom - .5 && b.top < a.bottom - .5, L = [...S.querySelectorAll('.hz-bond')];
        if (S.scrollHeight > S.clientHeight + 1) bad.push('scrolls'); for (const c of S.querySelectorAll('.hz-pitch .hz-pl')) { const r = box(c); if (r.bottom > P.bottom + .5 || r.right > P.right + .5) bad.push('card out'); for (const e of c.children) if (e.className.includes('hz-') && !e.className.includes('armb') && box(e).height && box(e).bottom > r.bottom + 1) bad.push('spills ' + e.className); }
        for (const b of L) { const t = box(b.querySelector('span')); if (t.bottom > P.bottom + .5 || t.top < P.top) bad.push('link out'); if (t.width > box(b).width) bad.push('word wider than its link'); for (const c of S.querySelectorAll('.hz-pitch .hz-pl, .hz-armb, #hz-note > *')) { const r = c.classList.contains('hz-pl') ? box(c) : box(c); if (hit(t, r)) bad.push(`${b.dataset.k} on ${c.className || c.id}`); } }
        return { n:L.length, words:L.map(b => b.textContent).join(), bad }; }; });
    const bad = []; let en = null;
    for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) { await page.evaluate(q => window.__tryline.lang.set(q), l); for (const [n, h1, f1, cap] of [['both', 20, 8, 6], ['cap4', 8, 20, 4], ['cap5', 20, 20, 5], ['cap7', 20, 20, 7], ['halves', 8, 0, 6], ['front', 0, 20, 5]]) { await page.evaluate(a => window.up(...a), [h1, f1, cap]); await wait(60); const r = await page.evaluate(() => window.look()), on = await page.evaluate(() => { const T = window.__tryline, H = T.coach; H.sheetTap(H.sheet(T.club.job).c); const q = window.look(); if (!document.getElementById('hz-c')) q.bad.push('no Captain button'); H.sheetCancel(); return q; }); if (on.n !== r.n) bad.push(`${l} ${n}: ${on.n} links with the captain shown`); r.bad.push(...on.bad); if (l === 'en' && n === 'both') en = r; if (r.n !== !!h1 + !!f1) bad.push(`${l} ${n}: ${r.n} links`); if (r.bad.length) bad.push(`${l} ${n}: ${[...new Set(r.bad)].slice(0, 3)}`); if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/pairs-${n}-${l}-${w}.png` }); } }
    ok(!bad.length, at + 'the links clear of every card and word, and of the Captain and Goal Kicker buttons with one of the seven shown, five languages' + (bad.length ? ': ' + bad.slice(0, 8).join(' | ') : '')); await page.evaluate(() => window.__tryline.lang.set('en'));
    ok(en && en.words === 'Settled,Trusted', at + 'the front row Settled, the half-backs Trusted');
    const none = await page.evaluate(() => { window.up(7, 7, 6); return window.look().n; }); ok(none === 0, at + 'no link before eight');
    await page.evaluate(() => { window.up(20, 20, 6); const T = window.__tryline, H = T.coach, j = T.club.job, s = H.sheet(j); H.swapMen(H.bench(j).find(m => m.pos === 5 && !m.knock).id, s.xi[4]); H.sheetOpen(); }); const after = await page.evaluate(() => window.look()); ok(after.n === 1 && after.words === 'Trusted' && !after.bad.length, at + 'another at 5: the half-backs’ link goes, the front row’s stays'); await page.evaluate(() => window.__tryline.coach.auto());
    await page.evaluate(() => { window.up(20, 20, 6); }); await wait(700); await page.locator('#s-coach-sheet [data-mn-menu]').tap(); await wait(700); await page.locator('#mn-help').tap(); await wait(120); const key = await page.evaluate(() => { const C = document.querySelector('.hk-key'), r = C.getBoundingClientRect(), L = [...document.querySelectorAll('#hk-keylist li')].pop(); L.scrollIntoView({ block:'nearest' }); const q = L.getBoundingClientRect(), b = document.getElementById('hk-keyclose').getBoundingClientRect(); return { say:L.textContent, ok:r.top >= -1 && r.bottom <= innerHeight + 1 && q.bottom <= innerHeight + 1 && b.height >= 43.5 }; }); if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/pairs-key-${w}.png` });
    ok(key.ok && /Settled after 8/.test(key.say), at + 'the Key, Menu\'s Help here, says what they are' + (key.ok ? '' : ' (off the screen)'));
    // a player picked up: the links make way for the badges, and come back
    { const r = await page.evaluate(() => { const T = window.__tryline, H = T.coach, seen = () => [...document.querySelectorAll('#hz-pitch .hz-bond')].filter(b => getComputedStyle(b).visibility !== 'hidden').length; window.up(20, 20, 6); const a = seen(); H.sheetTap(H.sheet(T.club.job).xi[5]); const o = seen(); H.sheetCancel(); H.sheetTap(H.bench(T.club.job)[0].id); const b = seen(); H.sheetCancel(); return [a, o, b, seen()].join(); }); ok(r === '2,2,0,2', at + `the links make way for a bench player's places, and are back after (${r}); a starter shown lights no places since 25 Dec 2026, so they stay`); }
    // the Key in each language: whole on the screen, its mark clear of its words
    { const no = []; for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) { await page.evaluate(q => { window.__tryline.lang.set(q); window.up(20, 20, 6); window.__tryline.coach.keyOpen(); }, l); await wait(60); const r = await page.evaluate(() => { const c = document.querySelector('.hk-key').getBoundingClientRect(), L = [...document.querySelectorAll('#hk-keylist li')].pop(), m = L.querySelector('.hz-bond > span').getBoundingClientRect(), t = L.querySelector('.hk-kt').getBoundingClientRect(); return [c.top < 0 || c.bottom > innerHeight ? 'off ' + Math.round(c.bottom - innerHeight) : '', m.right > t.left ? 'mark on words' : '', m.left < c.left ? 'mark out' : ''].filter(Boolean).join(' '); }); if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/pairs-key-${l}-${w}.png` }); if (r) no.push(l + ' ' + r); await page.evaluate(() => window.__tryline.coach.keyClose()); } ok(!no.length, at + 'the Key whole in five languages' + (no.length ? ': ' + no.join(' | ') : '')); }
    // a bid for one of a pair and of a front row, asked and armed: the warning there, both buttons whole in the panel; and the rows of Contracts
    { await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach; T.lang.set('en'); for (let sd = 1; sd < 40; sd++) { C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed:sd, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), sd)[0] }); for (let y = 0; y < 4; y++) { while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); if (j.stage === 'sacked' || C.bids(j).length) break; C.newSeason(); } if (j.stage !== 'sacked' && C.bids(j).length) break; } });
      const no = []; for (const l of langs(['en', 'fr', 'es', 'it', 'ja'])) for (const k of ['h', 'f']) for (const n of [8, 20, 21]) { const r = await page.evaluate(([l, k, n]) => { const T = window.__tryline, C = T.club, j = C.job, b = C.bids(j)[0], mates = j.pool.filter(m => m !== b.m).slice(0, k === 'h' ? 1 : 2); T.lang.set(l); const was = mates.map(m => m.s); mates.forEach((m, i) => { m.s = ['Moengangongo', 'Bezuidenhout'][i]; }); j.pairs = { h:[], f:[], [k]:[[[b.m.id, ...mates.map(m => m.id)].sort((x, y) => x - y), n]] }; const alone = n === 21 ? j.pool.filter(m => m !== b.m && m.pos === b.m.pos) : []; alone.forEach(m => { m.pos = b.m.pos % 7 + 1; }); C.marketOpen(); document.querySelectorAll('#mk-bar [data-view]')[2].click(); document.querySelector('#mk-list .mk-row').click();
        const S = document.getElementById('mk-side'), bad = [], look = q => { const p = S.getBoundingClientRect(), w = S.querySelector('.mk-pair'); if (!w) bad.push(q + ' no warning'); if (S.scrollHeight > S.clientHeight + 1) bad.push(`${q} scrolls ${S.scrollHeight - S.clientHeight}`); for (const b of S.querySelectorAll('button')) { const r = b.getBoundingClientRect(); if (r.bottom > p.bottom + .5 || r.bottom > innerHeight || r.height < 43.5) bad.push(q + ' ' + b.id); } }; look('asked'); window.__at = performance.now(); if (n === 21 && alone.length && l === 'en' && !/Nobody left/.test(S.querySelector('.mk-pair').textContent)) bad.push('nobody left unsaid'); alone.forEach(m => { m.pos = b.m.pos; }); mates.forEach((m, i) => { m.s = was[i]; }); return bad; }, [l, k, n]); if (process.env.SHOTS && n === 20) await page.screenshot({ path:`${process.env.SHOTS}/pairs-bid-${k}-${l}-${w}.png` }); if (r.length) no.push(`${l} ${k}${n}: ${r}`); }
      ok(!no.length, at + 'a bid that ends one: said, and Accept and Decline whole, five languages' + (no.length ? ': ' + no.slice(0, 6).join(' | ') : '')); await page.evaluate(() => window.__tryline.lang.set('en'));
      const deal = await page.evaluate(() => { const T = window.__tryline, C = T.club, j = C.job, m = j.pool.find(q => q.c === 0); if (!m) return 'none ending'; const o = j.pool.find(q => q !== m); j.pairs = { h:[[[m.id, o.id].sort((x, y) => x - y), 20]], f:[] }; m.rn = 0; const said = () => { C.dealsOpen(); C.dealsPick(m.id); return document.getElementById('dl-side').textContent; }, a = said(); m.rn = 1; const b = said(); return /Ends a Trusted Pair: Half-backs, with /.test(a) && !/Ends a/.test(b) ? '' : a + ' / ' + b; }); ok(!deal, at + 'let go at the season’s end says so too, a renewal nothing' + (deal ? ': ' + deal : '')); }
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }));
  await browser.close(); server.close();
})();
console.log(`Partnerships: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

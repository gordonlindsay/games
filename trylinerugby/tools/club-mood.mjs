// Character and mood at a club (26 Dec 2026, the owner: "Help me build a richer scenario and player management element"; src/club-mood.js). Headless, seeded:
//   1. a character: one of four, the same for as long as they are there and over a reload, nothing drawn for it, all four in a squad's worth
//   2. a game: a start lifts, being left out with a claim lowers, a claim is worse the better they are, never for a knock, a game off, a call-up or no claim
//   3. each character: Ambitious further off and on a losing run, Loyal never Wants Out, Hot-Headed faster, Professional keeps form; the news it makes
//   4. contracts: Unhappy asks more, Wants Out signs nothing (in the season, the summer, the assistant and Automatic), a new contract a fresh start
//   5. what it adds to the team's mood, inside its limit; Kids and Minis none of it, Juniors never Wants Out
//   6. the save: a reload to the byte, one from before it, a broken one
//   7. seasons left to the assistant: how many end unhappy and refuse, held to what it was tuned to
//   8. the screens at 844x390, 844x340, 667x375, 667x320 and 568x320 (TRYLINE_PLAYWRIGHT=1): nothing cut, the longest cases
// node tools/club-mood.mjs        (VERBOSE=1 lists every check, SHOTS=dir keeps screenshots)
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, X = T.teams, F = C.F;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
T.debug.settings().played = 99; C.Q.n = C.Q.kids = 0;
const age = v => { T.profile.get().age = v; }; age('adult');
const fresh = seed => { C.job = null; H.set(null); const at = C.floorFor({ union:'ENG', county:'SUR' }), j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(at, seed)[0] }); C.mode = true; return j; };
const play = j => { while (j.stage === 'tests') H.sim(); }, summer = j => { play(j); j.board.strikes = 0; C.advance(); return j; };
const load = save => { X.restore(copy(save)); age('adult'); C.mode = true; return C.job; };
/* A player of this character on the bench; like: at a starter's shirt, rated `gap` under them (over, below 0). */
const ID = c => { for (let s = 1; s < 200; s++) { const j = fresh(s), xi = H.sheet(j).xi, m = j.pool.find(x => !xi.includes(x.id) && x.age >= F.young && C.charOf(j, x).id === c); if (m) return { j, xi, m, on:j.pool.find(x => x.id === xi[m.pos - 1]) }; } };
const like = (q, gap) => { q.m.pos = q.on.pos = q.xi.indexOf(q.on.id) + 1; q.on.sk = q.on.sk.map(() => 60); for (let v = 1; v < 100; v++) { q.m.sk = q.m.sk.map(() => v); if (H.overall(q.on) - H.overall(q.m) <= gap) break; } };
const out = (q, n, run = 0) => { const news = []; for (let i = 0; i < n; i++) news.push(...C.moodGame(q.j, q.xi, run)); return news; };

// 1. a character
{
  const j = fresh(3), a = j.pool.map(m => C.charOf(j, m).id).join(), was = canon(j); play(j);
  ok(canon(fresh(3)) === was, 'a character is worked out, never kept or drawn');
  ok(a.split(',').every(c => C.CHARS.some(x => x.id === c)), 'one of the four each');
  const n = {}; for (let s = 1; s <= 40; s++) { const q = fresh(s); for (const m of q.pool) { const c = C.charOf(q, m).id; n[c] = (n[c] || 0) + 1; } }
  const all = Object.values(n), sum = all.reduce((x, y) => x + y, 0);
  ok(all.length === 4 && all.every(x => x/sum > 0.2 && x/sum < 0.3), 'the four in near equal numbers over forty clubs: ' + JSON.stringify(n));
  const k = fresh(3), m = k.pool[0], c = C.charOf(k, m).id; X.save(); const b = load(JSON.parse(memory['tryline.v1'])); ok(C.charOf(b, b.pool.find(x => x.id === m.id)).id === c, 'the same after a reload');
}

// 2. a game
{
  const q = ID('pro'); like(q, -3); ok(C.moodClaim(q.j, q.m, q.on) === 2, 'better than whoever has the shirt: the most of a claim');
  out(q, 1); ok(!q.m.md && q.m.lo === 1, 'left out once: nothing yet');
  out(q, 1); ok(q.m.md === -1, 'left out a second game: down');
  out(q, 20); ok(C.moodOf(q.j, q.m) === 'out' && q.m.md >= F.lo, 'left out for the season: Wants Out, and no lower than the floor');
  const xi = q.xi.slice(); xi[q.m.pos - 1] = q.m.id; q.m.md = F.low; C.moodGame(q.j, xi, 0); ok(q.m.md === F.low + F.up && !q.m.lo && C.moodOf(q.j, q.m) === 'fine', 'a start: up at once, and no longer left out');
  for (let i = 0; i < 30; i++) C.moodGame(q.j, xi, 0); ok(q.m.md === F.hi && C.moodOf(q.j, q.m) === 'happy', 'a run in the team: Happy, and no higher than the ceiling');
  const r = ID('pro'); like(r, 12); ok(C.moodClaim(r.j, r.m, r.on) === 0, 'far off whoever has it: no claim'); out(r, 20); ok(!r.m.md, 'with no claim, a season left out costs nothing');
  r.m.md = -8; out(r, 3); ok(r.m.md === -5, 'and a low mood mends by itself');
  const s = ID('pro'); like(s, 0); ok(C.moodClaim(s.j, s.m, s.on) === 1, 'as good: a claim'); out(s, 9); const slow = s.m.md; const t = ID('pro'); like(t, -3); out(t, 9); ok(t.m.md < slow && slow < 0, `faster for the better player (${t.m.md} against ${slow})`); out(s, 60); ok(s.m.md === F.out && C.moodOf(s.j, s.m) === 'out', 'behind one as good for good: Wants Out, and no lower');
  const u = ID('pro'); like(u, -3); u.m.knock = true; out(u, 9); ok(!u.m.md && !u.m.lo, 'a knock, or a game off, is never being left out');
  const v = ID('pro'); like(v, -3); v.j.squad = v.j.squad.filter(id => id !== v.m.id); out(v, 9); ok(!v.m.md && !v.m.lo, 'nor is a call-up');
}

// 3. each character
{
  // whatever the games left out, one a worse player kept out who Wants Out still does come summer, though one of the best seven (Codex on #125: at 11 games he signed)
  for (const c of ['pro', 'amb', 'hot']) { let n = 0; const bad = []; for (let g = 1; g <= 22; g++) { const q = ID(c); like(q, -3); q.m.sk = q.m.sk.map(() => 99); out(q, g); if (C.moodOf(q.j, q.m) !== 'out' || !C.bestSeven(q.j).has(q.m.id)) continue; n++; C.moodClose(q.j); if (C.moodOf(q.j, q.m) !== 'out') bad.push(g); } ok(n > 8 && !bad.length, `${c}: kept out by a worse player for any of ${n} lengths, Wants Out come summer` + (bad.length ? ', but not after ' + bad : '')); }
  const at = (c, gap) => { const q = ID(c); like(q, gap); return C.moodClaim(q.j, q.m, q.on); };
  let g = 0; for (let k = 1; k < 20; k++) if (at('amb', k) && !at('pro', k)) g++; ok(g > 0, `Ambitious: a claim from further off (${g} ratings more)`);
  const l = ID('loy'); like(l, -3); out(l, 30); ok(C.moodOf(l.j, l.m) === 'low', 'Loyal: Unhappy at the worst');
  const n = c => { const q = ID(c); like(q, -3); for (let i = 1; i < 40; i++) { out(q, 1); if (C.moodOf(q.j, q.m) === 'low') return i; } }; ok(n('hot') < n('pro'), `Hot-Headed: sooner Unhappy (${n('hot')} games against ${n('pro')})`);
  const h = ID('hot'), p = ID('pro'); for (const q of [h, p]) { like(q, -3); q.m.form = 0; }
  const hn = out(h, n('hot')), pn = out(p, n('pro')); ok(h.m.form === -1 && p.m.form === 0, 'going Unhappy costs a step of form, never a Professional’s');
  ok(hn.filter(x => x[1] === h.m).length === 1 && pn.filter(x => x[1] === p.m).length === 1, 'the news says so, once');
  const a = ID('amb'), xi = a.xi.slice(); xi[a.m.pos - 1] = a.m.id; for (let i = 0; i < 40; i++) C.moodGame(a.j, xi, 5); ok(C.moodOf(a.j, a.m) === 'low', 'Ambitious, starting through a long losing run: Unhappy, never Wants Out');
  const b = ID('pro'), yi = b.xi.slice(); yi[b.m.pos - 1] = b.m.id; for (let i = 0; i < 40; i++) C.moodGame(b.j, yi, 5); ok(C.moodOf(b.j, b.m) === 'happy', 'nobody else minds');
}

// 4. contracts
{
  const j = fresh(5), m = j.pool.find(x => x.c === 1), ask = C.extendAsk(j, m); m.md = F.low; ok(C.extendAsk(j, m) >= ask && C.extendWhy(j, m) !== 'mood', `Unhappy: asks more in the season (${ask} to ${C.extendAsk(j, m)}), and still signs`);
  m.md = F.out; ok(C.extendWhy(j, m) === 'mood' && C.extend(m.id, 1) === false && m.c === 1, 'Wants Out: signs nothing in the season');
  m.md = F.low; j.funds = 1e6; if (!C.extendWhy(j, m)) { C.extend(m.id, 1); ok(!m.md && m.c === 2, 'signed in the season: a fresh start'); }
  const s = fresh(6); play(s); s.board.strikes = 0; const e = s.pool.filter(x => x.c === 1 && x.age < 30); const best = e.sort((a, b) => H.overall(b) - H.overall(a))[0]; best.md = F.lo; C.advance();
  ok(best.c === 0 && !(best.rn > 0), 'the summer: the assistant never renews one who Wants Out, however good');
  ok([1, 2, 3].every(y => C.renewSet(s, best.id, y) === false) && !(best.rn > 0) && C.renewSet(s, best.id, 0) === true, 'nor can you; letting them go is all there is');
  C.dealsOpen(); C.dealsPick(best.id); const side = document.getElementById('dl-side').innerHTML; ok(/Won’t Sign a New Contract/.test(side) && /Wants Out/.test(side) && !/data-years/.test(side), 'the panel says so, with no years to pick');
  const stay = s.pool.find(x => x.c === 0 && x.rn > 0), under = s.pool.find(x => x.c > 0); stay.md = F.low; under.md = -9; under.lo = 7; C.newSeason();
  ok(!s.pool.includes(best), 'gone as the season starts'); ok(!stay.md, 'a renewal: a fresh start'); ok(under.md === -4 && !under.lo, 'the summer halves the rest');
  ok(s.pool.length >= C.M.min, 'and the squad is made up');
  { const k = fresh(6); play(k); k.board.strikes = 0; const seven = C.bestSeven(k), a = k.pool.filter(x => seven.has(x.id)), was = a.map(x => x.md | 0); a.forEach((x, i) => { x.md = i % 2 ? F.out : F.lo; }); C.moodClose(k);
    ok(a.every((x, i) => C.moodOf(k, x) === (i % 2 ? 'low' : 'out')) && was.length === 7, 'one of the best seven come summer will sign after all, unless a worse player kept them out'); const b = k.pool.find(x => !seven.has(x.id)); b.md = F.out; C.moodClose(k); ok(C.moodOf(k, b) === 'out', 'and nobody else'); }
}

// 5. the team, and who has none of it
{
  const j = fresh(8), s = H.sheet(j); ok(C.moodTeam(j, s) === 0, 'nothing at the start');
  for (const id of s.xi) j.pool.find(m => m.id === id).md = F.hi; const up = C.moodTeam(j, s); for (const m of j.pool) m.md = F.lo; const dn = C.moodTeam(j, s);
  ok(up > 0 && up <= F.team.max && dn < 0 && dn >= F.team.min, `a happy seven ${up.toFixed(2)}, an unhappy squad ${dn.toFixed(2)}, each inside its limit`);
  ok(H.moodNow(j, s) >= -1 && H.moodNow(j, s) <= 1, 'and the sum inside every mood’s');
  T.debug.settings().kids = true; T.debug.settings().diff = 0; ok(j.pool.every(m => C.moodOf(j, m) === 'fine') && C.moodTeam(j, s) === 0 && C.moodGame(j, s.xi, 0).length === 0, 'Kids: none of it'); T.debug.settings().kids = false; T.debug.settings().diff = 1;
  age('junior'); const k = fresh(8); if (C.band(k) === 'simple') { const xi = H.sheet(k).xi, m = k.pool.find(x => !xi.includes(x.id)); m.md = F.lo; ok(C.moodOf(k, m) === 'low', 'Juniors: Unhappy at the worst'); } else ok(C.band(k) === 'none', 'Juniors: no money, none of it'); age('adult');
}

// 6. the save
{
  const j = fresh(9); for (let i = 0; i < 14; i++) H.sim(); X.save(); const S = JSON.parse(memory['tryline.v1']), was = canon(j.pool), b = load(S);
  ok(b.pool.some(m => m.md) && canon(b.pool) === was, 'fourteen games in, every player over a reload to the byte');
  const old = copy(S); for (const m of old.club.pool) { delete m.md; delete m.lo; } const o = load(old); ok(o && o.pool.every(m => !m.md && !m.lo), 'a save from before it: everyone Fine');
  const bad = copy(S); bad.club.pool.forEach((m, i) => { m.md = [1e9, 'x', null, -99, 1.5, [], {}][i % 7]; m.lo = [-4, 'y', 1e9, null, {}, 2.5, []][i % 7]; }); const d = load(bad); let threw = ''; try { play(d); } catch (e) { threw = e.message; }
  ok(d && d.pool.every(m => (m.md ?? 0) >= F.lo && (m.md ?? 0) <= F.hi) && !threw, 'a broken one put right, and played on ' + threw);
}

// 7. seasons left to the assistant
{
  let low = 0, gone = 0, ends = 0, n = 0, early = 0;
  for (let s = 1; s <= 24; s++) { const j = fresh(s); for (let g = 1; j.stage === 'tests'; g++) { H.sim(); if (g === 10) early += j.pool.filter(m => C.moodOf(j, m) === 'out').length; } low += j.pool.filter(m => ['low', 'out'].includes(C.moodOf(j, m))).length; summer(j); const E = j.pool.filter(m => m.c === 0); ends += E.length; gone += E.filter(m => C.moodOf(j, m) === 'out').length; n++; }
  ok(low/n > 0.5 && low/n < 6, `unhappy at a season's end: ${(low/n).toFixed(1)} a club`); ok(!early, 'nobody Wants Out in the first ten games');
  ok(gone > 0 && gone/n < 1.5, `contracts refused: ${(gone/n).toFixed(2)} a season of ${(ends/n).toFixed(1)} ending`);
}

await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const http = (await import('node:http')).default, path = (await import('node:path')).default, { createRequire } = await import('node:module'), { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  await Promise.all([[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]].map(async ([w, h]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => localStorage.setItem('tryline.v1', JSON.stringify(s)), { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    await page.evaluate(() => { const T = window.__tryline, C = T.club, H = T.coach; T.debug.goHome(); H.set(null); T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0; C.job = null; C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; for (let g = 0; g < 10; g++) H.sim();
      window.who = c => C.job.pool.filter(m => C.charOf(C.job, m).id === c);
      window.fit = (id, sel) => { const S = document.getElementById(id), bad = []; if (S.hidden) return ['not up']; if (S.scrollHeight > S.clientHeight + 1) bad.push('scrolls ' + (S.scrollHeight - S.clientHeight));
        for (const e of S.querySelectorAll(sel)) { const p = (e.closest('.hn-col') || e.parentElement).getBoundingClientRect(), r = e.getBoundingClientRect(); if (!r.height) continue; if (e.scrollWidth > e.clientWidth + 1 || r.right > p.right + 1) bad.push('wide ' + e.textContent.slice(0, 24)); if (parseFloat(getComputedStyle(e).fontSize) < 10.9) bad.push('small ' + e.textContent.slice(0, 24)); }
        for (const c of S.querySelectorAll('.hn-col, .mk-side')) if (c.scrollHeight > c.clientHeight + 1) bad.push('panel ' + (c.scrollHeight - c.clientHeight)); return bad; }; });
    const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/mood-${n}-${w}x${h}.png` }) : null), bad = [];
    // the player's sheet: each character with each mood, with no special skill and with two, a starter who can be made captain too
    for (const c of ['amb', 'loy', 'hot', 'pro']) for (const md of [8, 0, -7, -12]) for (const star of [0, 1]) {
      const r = await page.evaluate(([c, md, star]) => { const T = window.__tryline, j = T.club.job, s = T.coach.sheet(j), of = window.who(c), m = of.find(x => s.xi.includes(x.id) && x.pos <= 3) || of.find(x => x.pos <= 3) || of[0], was = [m.md, m.lo, m.sk.slice()]; m.md = md; m.lo = md < 0 ? 12 : 0; if (star) m.sk = m.sk.map(() => 98); T.coach.manOpen(m.id, { to:'view' }); const b = window.fit('s-coach-player', '.hn-feel .hn-say, .hn-feel .cr-trait'), t = document.querySelector('.hn-feel')?.textContent || ''; window.undo = () => { [m.md, m.lo, m.sk] = was; }; return { b, t }; }, [c, md, star]);
      if (r.b.length || !r.t) bad.push(`${c} ${md}${star ? ' star' : ''}: ${r.b.join(', ') || 'none shown'}`); if (c === 'hot' && md === -12) await shot('player' + (star ? '-star' : '')); await page.evaluate(() => window.undo());
    }
    ok(!bad.length, at + 'the player’s sheet, each character and mood, whole' + (bad.length ? ': ' + bad.slice(0, 6).join(' | ') : ''));
    const sq = await page.evaluate(() => { const T = window.__tryline, C = T.club, j = C.job; j.pool.forEach((m, i) => { m.md = i % 2 ? -12 : -7; }); T.coach.squadOpen('view'); const S = document.getElementById('s-coach-squad'), out = []; for (const e of S.querySelectorAll('.hq-ln.moody')) { const r = e.getBoundingClientRect(), p = e.closest('button').getBoundingClientRect(); if (r.right > p.right - 2 || r.bottom > p.bottom - 1) out.push(e.closest('button').textContent); } return { n:S.querySelectorAll('.hq-ln.moody').length, out }; });
    await shot('squad'); ok(sq.n > 10 && !sq.out.length, at + `the squad: ${sq.n} say so, each inside its card` + (sq.out.length ? ': ' + sq.out.slice(0, 4) : ''));
    const deals = await page.evaluate(() => { const T = window.__tryline, C = T.club, j = C.job, m = j.pool.find(x => x.c === 1), bad = []; j.funds = 99999; for (const md of [-7, -12]) { m.md = md; C.dealsOpen(); C.dealsPick(m.id); bad.push(...window.fit('s-club-deals', '#dl-side .dl-line b, #dl-side .mk-off')); } const said = document.getElementById('dl-side').textContent; return { bad, said }; });
    await shot('deals'); ok(!deals.bad.length && /Won’t Sign/.test(deals.said), at + 'Contracts, Unhappy and Wants Out, the panel whole' + (deals.bad.length ? ': ' + deals.bad.join(' | ') : ''));
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }));
  await browser.close(); server.close();
})();
console.log(`Character and mood: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// The scout's report before a match (src/coach-scout.js; the owner, 26 Dec 2026: "Pre match scout report to help decide on tactics"). Headless, seeded,
// through the game's own calls:
//   1. when there is one, and what is in it: the five abilities of each side on the cards' scale, the weak side the match has, the stars its shirts have
//   2. what a club's scout knows at each level, one hired today from the match after this, and that a national team has all of it, as a season outside the books has
//   3. Use This Plan: sets what the scout knows, leaves the rest as the coach has it, and changes nothing else
//   4. it draws nothing and changes nothing: the same job after it, and the same match
//   5. the page: what it says at each level, Use This Plan by its button, Kids without it; and in the browser (TRYLINE_PLAYWRIGHT=1) at five phone sizes, every
//      level and plan whole with no scroll, by touch, keyboard and controller
//   6. the advice pays: every plan against the default tactics in the match model, over clubs and nations: in all, for each reason it gives, and what it says it
//      is worth against what it is, plan by plan
// node tools/coach-scout.mjs       (SEED 7; VERBOSE=1 lists every check; QUICK=1 plays a quarter of the matches; SHOTS=dir keeps pictures)
import fs from 'node:fs';
import { langs } from './langs.mjs';
process.env.SEED ??= '7';
const { T, rndCalls, helpSays } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = H.SCOUT, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const canon = v => JSON.stringify(v), settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false; T.profile.get().age = 'adult';
const UNIONS = ['ENG', 'FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA'], NATIONS = ['ENG', 'FRA', 'WAL', 'IRE', 'SCO', 'ITA', 'JPN', 'FIJ', 'ARG', 'AUS', 'NZL', 'RSA'];
const club = (seed, games = 0) => { C.job = null; H.set(null); const at = { union:UNIONS[seed % 7], county:'SUR' }, j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; for (let g = 0; g < games; g++) H.sim(); return j; };
const nation = (seed, games = 0) => { C.job = null; C.mode = false; H.set(null); H.start({ nat:NATIONS[seed % 12], cat:seed % 2 ? 'women' : 'men', seed }); const hc = H.get(); H.announce(H.squadPick(hc)); for (let g = 0; g < games && hc.stage === 'tests'; g++) H.sim(); return hc; };

// 1. what is in it
{
  const bad = new Set(); let n = 0, none = 0, stars = 0;
  for (let s = 1; s <= 60; s++) {
    const hc = s % 2 ? club(s, s % 9) : nation(s, s % 4), f = H.ahead(hc), r = H.scout(hc); if (hc.stage !== 'tests') { if (r) bad.add('a report with no match ahead'); continue; } n++;
    if (hc.staff) hc.staff.sc = 5;
    const q = H.scout(hc), tip = H.tacTip(hc);
    if (!q || canon(q.side) !== canon(f.teams[f.opp])) { bad.add('the other team'); continue; }
    if (![...q.us, ...q.them].every(v => Number.isInteger(v) && v >= 40 && v <= 99) || q.us.length !== 5 || q.them.length !== 5) bad.add('the five, 40 to 99');
    if (q.weak !== (tip ? tip.side : null) || q.plan.push !== (tip ? tip.push : 'centre')) bad.add('the weak side');
    if (canon(q.stars) !== canon([...T.traits.teamStars(q.side)].sort((a, b) => a[0] - b[0]).map(([k, ids]) => ({ n:k, ids })))) bad.add('their stars');
    if (!Object.entries(q.plan).every(([k, v]) => H.TAC[k].includes(v)) || Object.keys(q.plan).length !== 3 || q.plan.style === 'kick' || !(q.worth >= 0 && q.worth <= 12)) bad.add('the plan');
    none += !tip; stars += q.stars.length > 0;
  }
  ok(!bad.size && n >= 45, `what is in it, over ${n} matches (${[...bad].join(', ')}): the five of each side, 40 to 99, the match's own weak side, their stars by shirt, one of each tactic, never Kick`);
  ok(none > 3 && none < n/2 && stars > 0, `some have no weak side (${none}), some have stars (${stars})`);
  const hc = nation(4); hc.stage = 'squad'; ok(H.scout(hc) === null, 'none on Squad Day'); hc.stage = 'tests'; settings.kids = true; settings.diff = 0; ok(H.scout(hc) === null, 'none on Kids, who have no tactics'); settings.kids = false; settings.diff = 1; ok(!!H.scout(hc), 'and back again');
  ok(H.scoutOf(1) === 40 && H.scoutOf(5) === 99 && H.scoutOf(3) === 70, 'an ability on the cards\' scale: 1 is 40, 5 is 99');
}

// 2. what a scout knows
{
  const j = club(5), at = lv => { j.staff.sc = lv; return H.scout(j); }, L = [1, 2, 3, 4, 5].map(at);
  ok(L.every((r, i) => r.level === i + 1 && r.us.length === 5 && r.them.length === 5 && 'push' in r.plan), 'every level: the five of each side, the weak side and where to push');
  ok(canon(L.map(r => Object.keys(r.plan).join())) === canon(['push', 'push', 'push,shape', 'push,shape,style', 'push,shape,style']) && canon(L.map(r => 'worth' in r)) === canon([false, false, false, false, true]), 'level 3 adds the shape, level 4 the style, level 5 what the plan is worth');
  const top = (() => { for (let s = 1; s < 80; s++) { C.job = null; H.set(null); const q = C.start({ union:'ENG', county:'SUR', seed:s, id:C.offersAt(0, s)[0] || C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), s)[0] }); C.mode = true; q.staff.sc = 5; if (H.scout(q).stars.length) return q; } return null; })();
  if (top) { top.staff.sc = 1; const one = H.scout(top).stars.length; top.staff.sc = 2; ok(!one && H.scout(top).stars.length > 0, 'level 2 adds their stars'); } else { const hc = nation(8); ok(H.scout(hc).level === 5, 'no club here has a side with a star to name'); }
  { // up for the report and back down: nothing is read that was not paid for (the review of 26 Dec 2026)
    const j = club(9, 2), was = j.staff.sc; j.funds = 1e6; const up = C.staffMove('sc', 1), now = H.scout(j).level; H.sheetOpen(); H.sheetView('scout'); const says = $('hz-scout').innerHTML; H.sheetView('players'); H.sim(); ok(up && j.staff.sc === was + 1 && now === was && />New Scout from the Next Match</.test(says) && H.scout(j).level === was + 1, `a better scout hired today: this match's report is still level ${was}'s, and says so; the next is level ${was + 1}'s`);
    const k = club(9, 2); k.funds = 1e6; C.staffMove('sc', 1); C.staffMove('sc', -1); ok(k.staff.sc === was && H.scout(k).level === was, 'up and back down again: nothing more read'); C.staffMove('sc', 1); H.sim(); const q = H.scout(k).level; for (let g = 0; g < 6 && k.stage === 'tests' && !C.staffMove('sc', -1); g++) H.sim(); ok(q === was + 1 && k.staff.sc === was && H.scout(k).level === was + 1, 'and one going down a level still gives this match the report he is paid for'); }
  ok(H.scout(nation(8)).level === 5 && Object.keys(H.scout(H.get()).plan).length === 3, 'a national team has all of it');
  { settings.kids = true; settings.diff = 0; const j = club(6, 2); settings.kids = false; settings.diff = 1; H.sheetOpen(); H.sheetView('scout'); ok(!C.worksOpen() && H.scout(j).level === 5 && !/A level/.test($('hz-scout').innerHTML), 'and so has a season outside the books (begun on Kids): no staff to hire, so nothing kept back and no better scout spoken of'); H.sheetView('players'); }
}

// 3. Use This Plan
{
  const j = club(7); j.staff.sc = 3; H.tacSet(j, 'style', 'run'); H.tacSet(j, 'push', 'flanks'); const r = H.scout(j), was = JSON.parse(canon(j)); ok(!H.scoutSet(j, r), 'not the plan yet');
  ok(H.scoutUse(j) && canon(H.tac(j)) === canon({ shape:r.plan.shape, push:r.plan.push, style:'run' }) && H.scoutSet(j, H.scout(j)), 'the shape and the push set, the style, which a level 3 scout says nothing of, left as it was');
  const now = JSON.parse(canon(j)); delete now.tac; delete was.tac; ok(canon(now) === canon(was), 'and nothing else of the job changed');
  C.job = null; H.set(null); ok(H.scout(null) === null && H.scoutUse(null) === false, 'no job: nothing to use');
}

// 4. it draws nothing and changes nothing
{
  const hc = nation(6), a = canon(hc), before = rndCalls(); for (let i = 0; i < 20; i++) H.scout(hc); ok(canon(hc) === a && rndCalls() === before, 'twenty reports: the job to the byte as it was, no random number drawn');
}

// 5. the page
{
  const j = club(5), at = lv => { j.staff.sc = lv; H.sheetOpen(); H.sheetView('scout'); return $('hz-scout').innerHTML; }, L = [1, 2, 3, 4, 5].map(at);
  ok(H.viewNow() === 'scout' && !$('hz-scout').hidden && !$('hz-plan').hidden && $('hz-pitch').hidden && $('hz-tac').hidden && $('hz-form').hidden, 'Scout is the third view, and the only one up');
  const f = H.ahead(j), r = H.scout(j); ok(L.every(h => h.includes(f.teams[f.opp].name.split("'")[0]) && r.us.every(v => h.includes(`>${v}</b>`)) && r.them.every(v => h.includes(`>${v}</b>`))), 'at every level who they are, and the five of each side');
  ok(L.map(h => /Their Stars/.test(h)).join() === 'false,true,true,true,true' && L.every(h => !/scout names|New Scout/i.test(h)) && /Level 2 names their stars, 3 picks your shape, 4 your style, and 5 says what the plan is worth\./.test(helpSays('scout')), 'their stars from level 2, nothing under them, and what each level adds behind the ?');
  H.sheetLayer('watch'); const say = r => H.scoutWhy({ weak:null, worth:0, why:{ by:'pace' }, ...r }), all = [say({ plan:{ push:'centre' } }), say({ weak:'right', plan:{ push:'left', shape:'attack', style:'pass' } }), say({ plan:{ push:'centre', shape:'attack' }, why:{ by:'stamina' } }), say({ plan:{ push:'centre', shape:'defence' } }), say({ plan:{ push:'centre', shape:'defence' }, why:{ by:'stamina' } }), say({ plan:{ push:'centre', shape:'defence', style:'run' } }), say({ plan:{ push:'centre', shape:'neutral', style:'run' } }), say({ worth:4, plan:{ push:'centre' } })];
  ok(new Set(all).size === 8 && all[1] === 'Their right side is weak. Push left. You’re quicker, so attack.' && /4 more games in 100/.test(all[7]) && all.every(t => t.length < 130), 'why, in plain words, one way for each plan');
  { j.staff.sc = 5; H.sheetOpen(); H.sheetLayer('watch'); H.sheetView('scout'); const w = H.scoutWhy(H.scout(j)); H.sheetLayer('play'); const p = H.scoutWhy(H.scout(j)); H.sheetLayer('instant'); const i = H.scoutWhy(H.scout(j)); ok(/in 100/.test(w) && i === w && !/in 100/.test(p) && w.startsWith(p), 'what the plan is worth is said for Watch and Instant, and not for a match you play yourself'); }
  H.tacSet(j, 'push', 'flanks'); H.sheetView('players'); H.sheetView('scout'); const before = $('hz-use').textContent; ok(before === 'Use This Plan' && H.planUse() && /Plan Set/.test($('hz-use').textContent) && H.tac(j).push === H.scout(j).plan.push && H.planUse() === false, 'Use This Plan sets it and says so; pressed again there is nothing to do');
  H.tacSet(j, 'push', 'flanks'); H.sheetView('formation'); H.sheetView('scout'); ok($('hz-use').textContent === 'Use This Plan', 'changed by hand on Formation: it can be used again');
  settings.kids = true; settings.diff = 0; H.sheetOpen(); $('m-pages').hidden = true; $('mn-list').innerHTML = ''; $('hz-team').click(); ok($('m-pages').hidden && !$('mn-list').innerHTML && H.viewNow() === 'players' && !H.sheetView('scout'), 'Kids: no list under Tactics and no report'); settings.kids = false; settings.diff = 1; H.sheetView('players');
}
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, { fileURLToPath } = await import('node:url');
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`, LANGS = langs(['en', 'fr', 'es', 'it', 'ja']);
  const one = async ([w, h]) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], at = `${w}x${h}: `; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    await page.evaluate(() => {
      const T = window.__tryline, C = T.club, H = T.coach, D = T.debug; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;
      window.club = (seed, n = 3) => { D.goHome(); H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; for (let g = 0; g < n; g++) H.sim(); if (C.askNow(j)) C.askPick(1); return j; };
      window.nation = (nat, cat, seed, n) => { D.goHome(); C.job = null; C.mode = false; H.set(null); H.start({ nat, cat, seed }); H.announce(H.squadPick(H.get())); for (let g = 0; g < n; g++) H.sim(); return H.get(); };
      /* the view whole: no scroll, the two panels inside the screen and under the bar, nothing cut or under 11px (9 in another language, src/lang.js), every button 44px */
      window.whole = () => { const S = document.getElementById('s-coach-sheet'), out = [], box = e => e.getBoundingClientRect(), bar = box(document.getElementById('hz-bar')); if (S.scrollHeight > S.clientHeight + 1) out.push('scrolls ' + (S.scrollHeight - S.clientHeight));
        for (const id of ['hz-scout', 'hz-plan']) { const P = document.getElementById(id), r = box(P); if (P.scrollHeight > P.clientHeight + 1) out.push(`${id} over by ${P.scrollHeight - P.clientHeight}`); if (r.bottom > innerHeight + 0.5 || r.right > innerWidth + 0.5) out.push(id + ' off the screen'); if (r.top < bar.bottom - 0.5) out.push(id + ' under the bar');
          for (const e of P.querySelectorAll('*')) { if (!e.getClientRects().length || e.closest('svg')) continue; const q = box(e), c = getComputedStyle(e); if (e.tagName === 'BUTTON' && q.height < 43.5) out.push(`${e.id} ${Math.round(q.height)}px`); if (q.right > r.right - 2 || q.bottom > r.bottom - 1) out.push(`${(e.id || e.className || e.tagName).toString().slice(0, 20)} over the edge`); if (!e.children.length && e.textContent.trim()) { if (e.scrollWidth > e.clientWidth + 1 && c.display !== 'inline') out.push(e.textContent.trim().slice(0, 24) + ' cut'); if (e.scrollHeight > e.clientHeight + 2 && c.overflow === 'hidden') out.push(e.textContent.trim().slice(0, 24) + ' cut below'); if (parseFloat(c.fontSize) < (window.__tryline.lang.get() === 'en' ? 11 : 9)) out.push(e.textContent.trim().slice(0, 24) + ' small'); } } }
        for (const b of document.querySelectorAll('#hz-bar button')) if (b.offsetParent && (box(b).height < 43.5 || (!b.matches('.mb-tab') && b.scrollWidth > b.clientWidth + 1) || [...b.querySelectorAll('b, .mb-pg')].some(e => e.offsetParent && (e.scrollWidth > e.clientWidth + 1 && e.clientWidth || box(e).left < box(b).left - 0.5 || box(e).right > box(b).right + 0.5)) || box(b).right > innerWidth + 0.5)) out.push((b.textContent || 'the cog') + ' on the bar'); return out; };
      /* the list under Tactics, its three pages whole and 44px, Scout the one marked */
      window.listed = () => { const out = [], M = document.getElementById('m-pages'); document.getElementById('hz-team').click(); const B = [...document.querySelectorAll('#mn-list button')]; if (M.hidden || B.map(b => b.dataset.page).join() !== 'players,formation,scout') out.push('no list: ' + B.length); for (const b of B) { const q = b.getBoundingClientRect(); if (q.height < 43.5 || b.scrollWidth > b.clientWidth + 1 || q.top < 0 || q.left < 0 || q.bottom > innerHeight || q.right > innerWidth || (b.getAttribute('aria-current') === 'page') !== (b.dataset.page === 'scout')) out.push(b.textContent + ' in the list'); } document.getElementById('mn-listx').click(); if (!M.hidden) out.push('the list still up'); return out; };
    });
    const bad = []; for (const l of LANGS) for (const b of await page.evaluate(async l => { const T = window.__tryline, C = T.club, H = T.coach, out = [], z = ms => new Promise(r => setTimeout(r, ms)), say = async n => { H.sheetOpen(); H.sheetView('scout'); await z(20); for (const x of window.whole()) out.push(`${n}: ${x}`); }; T.lang.set(l);
      for (const s of [5, 9, 14]) { const j = window.club(s); for (const lv of [1, 2, 3, 4, 5]) { j.staff.sc = lv; await say(`club ${s}, level ${lv}`); } H.planUse(); await z(20); for (const x of [...window.whole(), ...window.listed()]) out.push(`club ${s}, set: ${x}`); H.sheetView('players'); }
      for (const [n, c, s, g] of [['ITA', 'men', 11, 2], ['ENG', 'women', 8, 0], ['WAL', 'men', 3, 1], ['FIJ', 'women', 5, 0], ['JPN', 'men', 21, 0]]) { window.nation(n, c, s, g); await say(`${n} ${c}`); H.sheetView('players'); }
      T.lang.set('en'); return out; }, l)) bad.push(`${l} ${b}`);
    ok(!bad.length, at + `the report at every level, three clubs and five nations, ${LANGS.length} language${LANGS.length > 1 ? 's' : ''}: whole, no scroll${bad.length ? ': ' + bad.length + ', ' + bad.slice(0, 8).join(' | ') : ''}`);
    // by touch, the keyboard and a controller
    await page.evaluate(() => { const j = window.club(5); j.staff.sc = 5; window.__tryline.coach.tacSet(j, 'push', 'flanks'); window.__tryline.club.hubOpen(); }); const tap = async sel => { await wait(430); await page.locator(sel).first().tap(); await wait(140); }, now = () => page.evaluate(() => { const H = window.__tryline.coach, j = window.__tryline.club.job; return { view:H.viewNow(), tac:H.tac(j), plan:H.scout(j).plan, use:document.getElementById('hz-use').textContent }; });
    const go = async v => { await tap('#hz-team'); await tap(`#mn-list [data-page="${v}"]`); };
    await tap('#cb-play'); await tap('#mn-list [data-page="scout"]'); const a = await now(); if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/scout-${w}x${h}.png` }); await tap('#hz-use'); const b = await now(); await go('formation'); const c = await now(); await go('players'); const d = await now();
    ok(a.view === 'scout' && a.tac.push === 'flanks' && a.use === 'Use This Plan' && JSON.stringify(b.tac) === JSON.stringify({ ...b.tac, ...b.plan }) && b.use === 'Plan Set' && c.view === 'formation' && d.view === 'players', at + `Scout from the list under Club's own Tactics, Use This Plan, then Formation with it on the lines, and Team (${a.view}, ${b.use}, ${JSON.stringify(b.tac)})`);
    const pad = await page.evaluate(async () => { const T = window.__tryline, H = T.coach, z = ms => new Promise(r => setTimeout(r, ms)), ring = () => document.querySelector('.padfocus') || {}, out = []; H.sheetView('scout'); await z(450); T.setFocus(document.getElementById('hz-team')); T.navMove(0, 0, 1); out.push(ring().id); T.navMove(0, 0, -1); out.push(!!ring().closest('#hz-bar')); T.setFocus(document.getElementById('hz-kick')); T.navMove(0, 0, 1); out.push(ring().id); T.setFocus(document.getElementById('hz-kick')); T.navMove(0, -1, 0); out.push(ring().id); for (let i = 0; i < 8; i++) T.navMove(0, -1, 0); out.push(ring().id); for (let i = 0; i < 8; i++) T.navMove(0, 1, 0); out.push(ring().id); T.setFocus(null); return out; });
    ok(pad.join() === 'hz-use,true,hz-use,hz-how,hz-home,hz-kick', at + `a controller: Down from Tactics is the button, Up the bar, Down from Kick Off the button, Left Watch and on along the bar to Club, Right back to Kick Off (${pad})`);
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  };
  await Promise.all([[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]].map(one));
  for (const [w, h] of [[1024, 768], [1440, 900]]) {   // a tablet and a computer: the report no taller than it needs, Use This Plan right under the plan, Kick Off where the other views have it
    const page = await (await browser.newContext({ viewport:{ width:w, height:h }, serviceWorkers:'block' })).newPage(); await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    const r = await page.evaluate(async () => { const T = window.__tryline, C = T.club, H = T.coach, box = id => { const q = document.getElementById(id).getBoundingClientRect(); return [q.top, q.height].map(Math.round); }; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0; T.debug.goHome(); H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; H.sim(); j.staff.sc = 5; H.sheetOpen(); await new Promise(r => setTimeout(r, 100)); const kick = box('hz-kick'); H.sheetView('scout'); await new Promise(r => setTimeout(r, 100)); const why = document.querySelector('.sc-why').getBoundingClientRect(); return { report:box('hz-scout'), gap:Math.round(box('hz-use')[0] - why.bottom), kick, now:box('hz-kick') }; });
    ok(r.report[1] <= 331 && r.gap >= 0 && r.gap <= 16 && String(r.kick) === String(r.now), `${w}x${h}: the report no taller than 330px, the button under the plan's reasons, Kick Off where it was (${JSON.stringify(r)})`); await page.context().close();
  }
  await browser.close(); server.close();
})();

// 6. the advice pays
{
  const M = process.env.QUICK ? 300 : 800, all = [], by = {}, said = []; const share = (a, b, tac, weak, seed) => { let w = 0; for (let i = 0; i < M; i++) { const r = H.model(a, b, { seed:seed + i, weak, levers:tac ? [{ e:0, h:1, side:0, tac }] : [] }); w += r.score[0] > r.score[1] ? 1 : r.score[0] === r.score[1] ? 0.5 : 0; } return 100*w/M; };
  for (let s = 1; s <= 72; s++) {
    const hc = s % 2 ? club(100 + s, s % 11) : nation(100 + s, s % 5); if (hc.stage !== 'tests') continue; if (hc.staff) hc.staff.sc = 5;
    const f = H.ahead(hc), r = H.scout(hc), a = H.modelUs(hc, f, H.sheet(hc)), b = H.modelThem(f), seed = 900000 + s*5000, base = share(a, b, null, r.weak, seed), g = share(a, b, r.plan, r.weak, seed) - base;
    all.push(g); said.push(r.worth); (by['push ' + r.why.push] ||= []).push(share(a, b, { push:r.plan.push }, r.weak, seed) - base); if (r.plan.shape !== 'neutral') (by['shape ' + r.why.shape] ||= []).push(share(a, b, { shape:r.plan.shape }, r.weak, seed) - base); if (r.plan.style === 'run') (by['style run'] ||= []).push(share(a, b, { style:'run' }, r.weak, seed) - base);
  }
  const mean = v => v.reduce((x, y) => x + y, 0)/v.length, se = v => Math.sqrt(v.reduce((x, y) => x + (y - mean(v))**2, 0)/Math.max(1, v.length - 1)/v.length), say = v => `${mean(v).toFixed(2)} (${se(v).toFixed(2)}, ${v.length} matches)`;
  console.log(`Scout: the plan against the default tactics, wins in 100: ${say(all)}; said ${mean(said).toFixed(2)}; ${Object.entries(by).map(([k, v]) => k + ' ' + say(v)).join('; ')}`);
  ok(mean(all) > 2 && mean(all) - 4*se(all) > 0, `the plan wins ${mean(all).toFixed(1)} more in 100 than the usual game, over ${all.length} matches`);
  ok(mean(by['push weak']) > 2, `a push at the weak side: ${mean(by['push weak']).toFixed(1)}`);
  for (const k of ['shape quicker', 'shape slower']) if ((by[k] || []).length >= 5) ok(mean(by[k]) > 0.2, `${k}: ${mean(by[k]).toFixed(1)}`);
  ok(Math.abs(mean(all) - mean(said)) < 1, `what a level 5 scout says it is worth is what it is: ${mean(said).toFixed(1)} said, ${mean(all).toFixed(1)} won`);
  { // and the plan that promised most: defend and run it tight, against a much quicker side, was said to win 5.7 and won 4.4 (the review of 26 Dec 2026)
    const claim = [], won = []; for (let s = 1; s < 500 && won.length < 24; s++) { const hc = s % 2 ? club(300 + s, s % 5) : nation(300 + s, s % 4); if (hc.stage !== 'tests') continue; if (hc.staff) hc.staff.sc = 5; const r = H.scout(hc); if (r.plan.style !== 'run' || r.plan.shape !== 'defence' || !r.weak) continue; const f = H.ahead(hc), a = H.modelUs(hc, f, H.sheet(hc)), b = H.modelThem(f), seed = 2e6 + s*5000; claim.push(r.worth); won.push(share(a, b, r.plan, r.weak, seed) - share(a, b, null, r.weak, seed)); }
    console.log(`Scout: defend and run it tight: said ${mean(claim).toFixed(2)}, won ${say(won)}`); ok(won.length === 24 && Math.abs(mean(claim) - mean(won)) < 1, `and of ${won.length} plans to defend and run it tight: ${mean(claim).toFixed(1)} said, ${mean(won).toFixed(1)} won`); }
}
C.job = null; H.set(null);
console.log(`Scout report: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

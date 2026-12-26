// Squad from the hub (src/ui-squad.js; the owner, 26 Dec 2026: "From squad I should be able to click on the player and see them, their mood / profile and
// contract status. I should be ok to release from there or renew contract"). Headless, seeded, through the page's own calls:
//   1. a card's one line: a call-up before a knock before tired legs before a low mood before the contract; a nation's caps; no contract on Kids
//   2. a tap only shows: the panel, whose it is, and the club to the byte as it was; the same card again, or another
//   3. from the panel: a year or two more, who stays in the close season, Release that asks, Keep, and Undo to the byte; what the rules refuse, refused
//   4. Full Profile and Back: the panel up again; Squad Day's own picking as it was
// and in the browser (TRYLINE_PLAYWRIGHT=1), at five phone sizes with real taps:
//   5. everyone in view with no scroll, each card 44px and its words whole, three deep to five deep at a shirt
//   6. the panel in every state: inside the screen, its buttons in view, nothing cut, the card it is about clear of it
//   7. by touch, by the keyboard and with a controller
// node tools/squad.mjs        (SEED 7; VERBOSE=1 lists every check, SHOTS=dir keeps pictures)
import fs from 'node:fs';
import { langs } from './langs.mjs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const canon = v => JSON.stringify(v), settings = D.settings(); settings.played = 99; settings.kids = false; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0; D.CONFIRM.gap = -1;
const club = (seed = 5, games = 3) => { C.job = null; H.set(null); const at = { union:'ENG', county:'SUR' }, j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; for (let g = 0; g < games; g++) H.sim(); return j; };
const summer = seed => { const j = club(seed, 60); j.board.strikes = 0; C.advance(); return j; };
const card = m => ($('hq-cols').innerHTML.split('<button').find(b => b.includes(`data-id="${m.id}"`)) || ''), line = m => (/<span class="hq-ln ([a-z]*)"[^>]*>([^<]*)</.exec(card(m)) || []).slice(1).join(':'), side = () => { const s = $('hq-side').innerHTML; return s + (s.includes('id="hq-deal"></div>') ? $('hq-deal').innerHTML : ''); }, up = () => H.squadUp();

// 1. a card's line
{
  const j = club(), m = j.pool.find(x => x.c === 2 && !x.knock); m.fit = 0; delete m.md;
  const say = f => { f(); H.squadOpen('view'); return line(m); }, got = [say(() => {}), say(() => { m.c = 1; }), say(() => { m.md = -8; }), say(() => { m.fit = 1; }), say(() => { m.knock = true; }), say(() => { j.squad = j.squad.filter(id => id !== m.id); })];
  ok(got[0] === ':2 Years' && got[1] === 'end:Ending' && got[2] === 'moody:Unhappy' && /^amber:/.test(got[3]) && /^amber:Knock/.test(got[4]) && got[5] === 'amber:Called Up', `one line a card, the most pressing: ${got.join(' | ')}`);
  ok(/21 Players|2\d Players|1\d Players/.test($('hq-eyebrow').textContent) && /\d+ Ending/.test($('hq-eyebrow').textContent) && $('hq-eyebrow').textContent.startsWith(j.name || H.ahead(j) && H.ahead(j).teams[0].name), `how many, and how many contracts are ending (${$('hq-eyebrow').textContent})`);
  ok((j.pool.length) === ($('hq-cols').innerHTML.match(/class="hq-man hq-row hq-card/g) || []).length, 'a card for everyone');
  { // what a dilemma's answer leaves behind (src/club-ask.js): a start owed, and a farewell season
    const q = club(6), xi = H.sheet(q).xi, o = q.pool.find(x => !xi.includes(x.id) && !x.knock && x.c > 1), g = q.pool.find(x => x !== o && !x.knock && x.c === 1); for (const x of [o, g]) { x.fit = 0; delete x.md; } const f = H.ahead(q);
    q.ask = { y:q.year, used:[], at:-1, owe:[{ id:o.id, by:f.round + 2 }], last:{ y:q.year, id:g.id } }; H.squadOpen('view'); const l = [line(o), line(g)]; H.squadCard(o.id); const why = side(); H.squadCard(g.id); const bye = side();
    ok(l.join() === 'amber:Owed,end:Retiring' && /Promised a start by Round/.test(why) && /Retires This Summer/.test(bye) && !/data-add/.test(bye) && (bye.match(/Retires This Summer/g) || []).length === 1, `a start owed and a farewell season, on the card and the panel (${l})`);
  }
  C.job = null; C.mode = false; H.set(null); H.start({ nat:'WAL', cat:'women', seed:6 }); H.announce(H.squadPick(H.get())); H.squadOpen('view'); const n = H.get().pool[0]; ok(/^[a-z]*:\d+ Caps?$/.test(line(n)), `a nation: caps (${line(n)})`);
  $('hq-deal').innerHTML = ''; H.squadCard(n.id); ok(up() === n.id && !/dl-rel|Contract|Mood/.test(side()) && /Caps/.test(side()) && /hz-stats/.test(side()) && /hq-full/.test(side()), 'and on the panel no contract, no mood: the five skills, caps, starts, fitness and Full Profile');
  const s = club(8); settings.kids = true; settings.diff = 0; $('hq-deal').innerHTML = ''; H.squadOpen('view'); H.squadCard(s.pool[0].id); ok(!/dl-rel|Contract|Mood/.test(side()) && /^[a-z]*:\d+ Games?$/.test(line(s.pool[0])), `Kids: no contract and no mood, games in the line's place (${line(s.pool[0])}; ${(/dl-rel|Contract|Mood/.exec(side()) || ['none'])[0]})`); settings.kids = false; settings.diff = 1;
}
// 2. a tap only shows
{
  const j = club(6), was = canon(j); H.squadOpen('view'); ok(up() === null, 'nobody\'s panel as it opens');
  const [a, b] = j.pool; H.squadCard(a.id); const first = up(); H.squadCard(b.id); const second = up(); H.squadCard(b.id); ok(first === a.id && second === b.id && up() === null, 'a card, another, and the same one again: theirs, theirs, away');
  for (const m of j.pool) { H.squadCard(m.id); if (!side().includes(H.name(m)) || !/id="hq-full"/.test(side()) || !(/Character/.test(side()) && /Mood/.test(side()) && /Contract/.test(side()))) ok(false, `${H.name(m)}: name, character, mood and contract on the panel`); }
  ok(canon(j) === was, `all ${j.pool.length} looked at: the club to the byte as it was`); ok(H.squadShut() === true && up() === null && H.squadShut() === false, 'the ×: away, and nothing more to put away');
}
// 3. from the panel
{
  const j = club(7), one = j.pool.find(m => m.c === 1 && !C.extendWhy(j, m)), three = j.pool.find(m => m.c === 3); H.squadOpen('view');
  H.squadCard(one.id); ok(/data-add="1"/.test(side()) && /Ends This Season/.test(side()), 'the last year of a contract: a year or two more'); ok(C.dealsExtend(2) && one.c === 3 && up() === one.id && /3 Years Left/.test(side()) && /signs for longer/.test(side()) && line(one) === ':3 Years', 'signed: the panel and the card say so, still theirs');
  H.squadCard(three.id); ok(!/data-add/.test(side()) && /last season/.test(side()) && /dl-rel/.test(side()), 'three years left: when it can be renewed, and Release');
  const was = canon(j), n = j.pool.length; C.dealsAsk(); ok(canon(j) === was && /Release .*\?/.test(side()) && /dl-keep/.test(side()) && !/hq-full/.test(side()), 'Release asks first'); C.dealsKeep(); ok(canon(j) === was && /dl-rel/.test(side()), 'Keep: nothing done');
  C.dealsAsk(); ok(C.dealsRelease() && j.pool.length === n - 1 && /has left the club/.test(side()) && /Undo/.test(side()) && !$('hq-undo').hidden && !card(three), 'yes: gone, their card too, and Undo on the panel and at the top');
  H.squadShut(); ok(!$('hq-undo').hidden, 'the panel away, Undo still at the top'); C.dealsUndo(); ok(canon(j) === was && !!card(three) && $('hq-undo').hidden, 'Undo: the club to the byte, and no more to undo');
  H.squadCard(three.id); C.dealsAsk(); C.dealsRelease(); H.squadOpen('view'); ok($('hq-undo').hidden && !C.dealsState().undo, 'the page left and opened again: nothing to undo');
  const out = club(9), w = out.pool.find(m => m.c === 1); w.md = -12; H.squadOpen('view'); H.squadCard(w.id); ok(/Won’t Sign/.test(side()) && !/data-add/.test(side()) && !C.dealsExtend(1) && w.c === 1, 'one who Wants Out signs nothing, and the panel says so');
  const k = summer(5), e = C.ending(k)[0]; H.squadOpen('view'); H.squadCard(e.id); ok(k.stage === 'close' && /data-years="0"/.test(side()) && !/dl-rel/.test(side()), 'the close season, a contract run out: who stays'); const rn = e.rn | 0; ok(C.dealsRenew(rn ? 0 : 1) === true && (e.rn | 0) === (rn ? 0 : 1) && line(e) === (rn ? 'end:Leaving' : ':Staying') && C.dealsRenew(rn), `Let Go or a year, changed and put back (${line(e)})`);
  // the Contracts page has its own panel again after it
  const q = club(6); H.squadOpen('view'); H.squadCard(q.pool[0].id); C.dealsOpen(); C.dealsPick(q.pool[1].id); C.dealsAsk(); ok(/dl-keep/.test($('dl-side').innerHTML) && C.dealsState().ask, 'Contracts after it: its own panel asks'); C.dealsKeep();
}
// 4. Full Profile and Back; Squad Day
{
  const j = club(6), m = j.pool[4]; H.squadOpen('view'); H.squadCard(m.id); H.manOpen(m.id, { to:'view', open:m.id }); ok($('hn-title').textContent === H.name(m), 'Full Profile: their page'); H.manBack(); ok(up() === m.id && !$('s-coach-squad').hidden, 'Back: the squad, their panel up'); H.manOpen(m.id, { to:'view' }); H.manBack(); ok(up() === null, 'and from anywhere else, the squad alone');
  C.job = null; C.mode = false; H.set(null); H.start({ nat:'ENG', cat:'men', seed:3 }); H.squadOpen('pick'); ok(/data-tick/.test($('hq-cols').innerHTML) && !/hq-card/.test($('hq-cols').innerHTML) && $('hq-side').hidden && !H.squadCard(H.get().pool[0].id), 'Squad Day: its rows and ticks as they were, no panel');
}
C.job = null; H.set(null);

// 5 to 7. the browser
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
      window.up = (n, seed = 5) => { D.goHome(); H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; for (let g = 0; g < n && j.stage === 'tests'; g++) H.sim(); if (C.askNow(j)) C.askPick(1); H.squadOpen('view'); return j; };
      window.late = seed => { const j = window.up(99, seed); j.board.strikes = 0; C.advance(); H.squadOpen('view'); return j; };
      const seen = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
      /* everything in view: the page has no scroll, a card at least 44px, its words inside it, whole and no smaller than they may be */
      window.cards = deep => { const S = document.getElementById('s-coach-squad'), out = [], all = [...S.querySelectorAll('.hq-card')]; if (!deep && S.scrollHeight > S.clientHeight + 1) out.push('the page scrolls ' + (S.scrollHeight - S.clientHeight)); if (!all.length) out.push('no cards');
        for (const c of all) { const r = c.getBoundingClientRect(), n = c.querySelector('.nm').textContent, hi = c.querySelector('.hq-rt').getBoundingClientRect(), nm = c.querySelector('.nm').getBoundingClientRect(); if (r.height < 43.5 || r.width < 43.5) out.push(`${n} ${Math.round(r.width)}x${Math.round(r.height)}`); if (!deep && r.bottom > innerHeight + 0.5) out.push(n + ' under the screen');
          for (const e of c.querySelectorAll('.nm, .hq-ln, .hq-rt')) { const q = e.getBoundingClientRect(); if (e.scrollWidth > e.clientWidth + 1 || q.right > r.right - 1 || q.left < r.left + 1 || q.bottom > r.bottom) out.push(`${n}: ${e.textContent} cut`); if (parseFloat(getComputedStyle(e).fontSize) < 10) out.push(`${n}: ${e.textContent} small`); }
          const st = c.querySelector('.hk-pot'); if (st) { const q = st.getBoundingClientRect(); if (q.right > hi.left + 0.5) out.push(n + ': the stars under the rating'); } if (nm.top < hi.bottom - 4 && nm.bottom > hi.top + 4 && nm.right > hi.left) out.push(n + ': the name into the rating'); }
        return out; };
      /* the panel: in the screen, no scroll in it, every button in view and 44px, nothing cut, and clear of its own card */
      window.panel = () => { const P = document.getElementById('hq-side'), out = [], r = P.getBoundingClientRect(), card = document.querySelector('.hq-card.sel'); if (P.hidden) return ['no panel']; if (r.left < 0 || r.right > innerWidth || r.top < 0 || r.bottom > innerHeight) out.push('out of the screen'); if (P.scrollHeight > P.clientHeight + 1) out.push('scrolls ' + (P.scrollHeight - P.clientHeight));
        for (const e of P.querySelectorAll('*')) { if (!seen(e) || e.closest('svg, .sq-face')) continue; const q = e.getBoundingClientRect(), c = getComputedStyle(e); if (e.tagName === 'BUTTON') { if (q.height < 43.5 || q.width < 43.5) out.push(`${e.id || e.textContent} ${Math.round(q.width)}x${Math.round(q.height)}`); if (q.bottom > r.bottom - 3 || q.right > r.right - 3) out.push((e.id || e.textContent) + ' over the edge'); }
          if (!e.children.length && e.textContent.trim()) { if (e.scrollWidth > e.clientWidth + 1 && c.display !== 'inline') out.push(e.textContent.trim().slice(0, 24) + ' cut'); if (parseFloat(c.fontSize) < 10) out.push(e.textContent.trim().slice(0, 24) + ' small'); if (q.right > r.right - 3) out.push(e.textContent.trim().slice(0, 24) + ' over the edge'); } }
        for (const b of document.querySelectorAll('.hq-card, #hq-back, #hq-key')) { const q = b.getBoundingClientRect(), x = q.left + q.width/2, y = q.top + q.height/2, under = x > r.left && x < r.right && y > r.top && y < r.bottom; if (q.width && b.inert !== under) out.push(`${b.id || b.querySelector('.nm').textContent} ${under ? 'under the panel, still on' : 'switched off in view'}`); }
        if (card) { const k = card.getBoundingClientRect(), hid = Math.max(0, Math.min(k.right, r.right) - Math.max(k.left, r.left)); if (hid > k.width*0.4) out.push(`${Math.round(hid)}px of ${Math.round(k.width)} of the card under it`); } return out; };
    });
    const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/squad-${n}-${w}x${h}.png` }) : null), on = () => page.evaluate(() => { const s = [...document.querySelectorAll('.screen')].find(x => !x.hidden); return s ? s.id : ''; });
    const bad = [];
    for (const l of LANGS) for (const b of await page.evaluate(async l => { const T = window.__tryline, C = T.club, H = T.coach, G = T.debug.CONFIRM, out = [], z = ms => new Promise(r => setTimeout(r, ms)), say = async (n, f = () => {}, deep = false) => { f(); await z(20); for (const x of window.cards(deep)) out.push(`${n}, cards: ${x}`); if (H.squadUp() != null) for (const x of window.panel()) out.push(`${n}, panel: ${x}`); };
      T.lang.set(l); G.gap = -1; let j = window.up(3); await say('three deep'); const names = [...j.pool].sort((a, b) => H.name(b).length - H.name(a).length);
      for (const s of [1, 4, 5, 7]) await say('shirt ' + s, () => { H.squadCard(j.pool.find(m => m.pos === s).id); });
      await say('the longest name, unhappy', () => { names[0].md = -8; names[0].lo = 12; H.squadOpen('view'); H.squadCard(names[0].id); }); await say('Wants Out in the last year', () => { const m = j.pool.find(x => x.c === 1); m.md = -12; m.lo = 9; H.squadOpen('view'); H.squadCard(m.id); });
      const last = j.pool.find(m => m.c === 1 && !C.extendWhy(j, m)); await say('the last year', () => H.squadCard(last.id)); await say('signed for longer', () => C.dealsExtend(2)); await say('released asked', () => { H.squadShut(); H.squadCard(names[1].id); C.dealsAsk(); }); const f = j.funds; await say('asked, into the red', () => { j.funds = 60; C.dealsKeep(); C.dealsAsk(); }); j.funds = f; await say('released', () => { C.dealsKeep(); C.dealsAsk(); C.dealsRelease(); }); C.dealsUndo(); H.squadShut();
      const four = j.pool.slice(0, 3); for (const m of four) j.pool.push({ ...m, id:900 + m.id, pos:4 }); j.pool.pop(); j.pool.pop(); await say('four deep at a shirt', () => H.squadOpen('view')); j.pool.push({ ...four[0], id:950, pos:4 }, { ...four[1], id:951, pos:4 }); await say('six deep at a shirt, which may scroll', () => H.squadOpen('view'), true); if (j.pool.filter(m => m.pos === 4).length < 6) out.push('not six deep');
      j = window.late(5); await say('the close season'); const e = C.ending(j); await say('run out', () => H.squadCard(e[0].id)); await say('run out, shirt 5 on', () => H.squadCard((e.find(m => m.pos > 4) || e[1]).id));
      T.profile.get().age = 'junior'; j = window.up(3); await say('Juniors, a shirt for a photo', () => { H.squadOpen('view'); H.squadCard(j.pool[3].id); }); for (const c of document.querySelectorAll('.hq-card, .hq-top')) { const g = c.querySelector('.sq-face .jersey'), r = g && g.getBoundingClientRect(); if (!r || r.height < 24 || r.width < 20 || c.querySelector('.sq-face canvas')) out.push(`Juniors: ${c.className.split(' ').pop()}, no shirt (${r ? Math.round(r.width) + 'x' + Math.round(r.height) : 'none'})`); } T.profile.get().age = 'adult';
      T.debug.goHome(); C.job = null; C.mode = false; H.set(null); H.start({ nat:'ENG', cat:'women', seed:4 }); H.announce(H.squadPick(H.get())); H.sim(); await say('a nation', () => H.squadOpen('view')); await say('a nation\'s player', () => H.squadCard(H.get().pool[8].id)); G.gap = 500; T.lang.set('en'); return out; }, l)) bad.push(`${l} ${b}`);
    ok(!bad.length, at + `everyone in view and the panel in every state, ${LANGS.length} language${LANGS.length > 1 ? 's' : ''}${bad.length ? ': ' + bad.length + ', ' + bad.slice(0, 8).join(' | ') : ''}`);
    // by touch
    await page.evaluate(() => { window.up(3); window.__tryline.club.hubOpen(); }); await wait(400);
    const state = () => page.evaluate(() => JSON.stringify(window.__tryline.club.job)), who = () => page.evaluate(() => window.__tryline.coach.squadUp()), tap = async sel => { await wait(420); await page.locator(sel).first().tap(); await wait(160); }, ids = await page.evaluate(() => window.__tryline.club.job.pool.map(m => [m.id, m.pos, m.c]));
    await tap('#cb-squad'); ok(await on() === 's-coach-squad', at + 'the hub\'s Squad'); const was = await state(), left = ids.find(m => m[1] === 1), right = ids.find(m => m[1] === 7), hook = ids.find(m => m[1] === 2);
    const box = async id => page.locator(`.hq-card[data-id="${id}"]`).boundingBox(), twice = async (x, y) => { await wait(420); await page.touchscreen.tap(x, y); await wait(90); await page.touchscreen.tap(x, y); await wait(200); };
    { const b = await box(left[0]); await twice(b.x + b.width/2, b.y + b.height/2); ok(await who() === left[0], at + 'a card tapped twice running: the panel, still up'); await shot('panel'); }
    await tap(`.hq-card[data-id="${hook[0]}"]`); ok(await who() === hook[0], at + 'another beside it: theirs'); { const b = await box(left[0]); await wait(420); await page.touchscreen.tap(b.x + b.width/2, b.y - 40); await wait(160); ok(await who() === null && await on() === 's-coach-squad', at + 'a tap beside it: away'); }
    await tap(`.hq-card[data-id="${right[0]}"]`); const r = await page.locator('#hq-side').boundingBox(); ok(r.x < 60, at + 'the winger\'s comes up on the other side'); await tap('#hq-x'); ok(await who() === null && await page.evaluate(() => document.querySelectorAll('#s-coach-squad [inert]').length) === 0, at + 'its ×, and nothing left switched off');
    await tap(`.hq-card[data-id="${hook[0]}"]`); { const b = await page.locator('#hq-x').boundingBox(); await twice(b.x + b.width/2, b.y + b.height/2); ok(await who() === null && await on() === 's-coach-squad', at + 'the × tapped twice running, Back under it: still the squad'); }
    await tap(`.hq-card[data-id="${ids.find(m => m[2] > 1)[0]}"]`); { const b = await page.locator('#dl-rel').boundingBox(); await twice(b.x + b.width/2, b.y + b.height/2); ok(await state() === was && await page.locator('#dl-yes').count() <= 1, at + 'Release tapped twice running releases nobody'); }
    if (await page.locator('#dl-yes').count() === 0) await tap('#dl-rel'); { const b = await page.locator('#dl-keep').boundingBox(); await wait(400); await twice(b.x + b.width*0.8, b.y + b.height/2); const got = [await state() === was, await on(), await page.locator('#dl-yes').count()]; ok(got.join() === 'true,s-coach-squad,0', at + `Keep tapped twice running, Full Profile under it: kept, and nothing more (${got})`); if (got[2] === 0) await tap('#dl-rel'); }
    await wait(500); { const b = await page.locator('#dl-yes').boundingBox(); await twice(b.x + b.width/2, b.y + b.height/2); } ok(JSON.parse(await state()).pool.length === ids.length - 1 && await page.locator('#hq-undo2').count() === 1, at + 'asked, and yes, twice running, with a card under it: gone, once, and Undo up'); await tap('#hq-undo2'); ok(await state() === was, at + 'Undo: the club to the byte'); await shot('undone');
    if (await who() === null) await tap(`.hq-card[data-id="${hook[0]}"]`); await tap('#hq-full'); ok(await on() === 's-coach-player', at + 'Full Profile: their page'); await tap('#hn-back'); ok(await on() === 's-coach-squad' && await who() != null, at + 'Back: their panel');
    await wait(420); await page.keyboard.press('Escape'); await wait(120); const a = [await who(), await on()]; await page.keyboard.press('Escape'); await wait(200); ok(a[0] === null && a[1] === 's-coach-squad' && await on() === 's-club', at + `Escape: the panel, then the page (${a}, ${await on()})`);
    const pad = await page.evaluate(async () => { const T = window.__tryline, z = ms => new Promise(r => setTimeout(r, ms)), ring = () => { const x = document.querySelector('.padfocus'); return x ? x.id || (x.classList.contains('hq-card') ? 'card ' + x.dataset.id : x.dataset.add || '?') : null; }, out = []; T.coach.squadOpen('view'); await z(500); const c = document.querySelector('.hq-card'); T.setFocus(c); T.navPress(0); await z(500); out.push(ring()); for (let i = 0; i < 6; i++) T.navMove(0, 0, 1); out.push(!!document.querySelector('.padfocus').closest('#hq-side')); T.navMove(0, -1, 0); T.navMove(0, -1, 0); out.push(!!document.querySelector('.padfocus').closest('#hq-side')); T.navBack(0); await z(100); out.push(ring() === 'card ' + c.dataset.id, T.coach.squadUp()); await z(450); T.navBack(0); await z(100); out.push([...document.querySelectorAll('.screen')].find(s => !s.hidden).id); T.setFocus(null); return out; });
    ok(pad.join() === 'hq-x,true,true,true,,s-club', at + `a controller: A opens it with the ring on its ×, the ring stays on it, B puts it away and is back on the card, then the hub (${pad})`);
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  };
  await Promise.all([[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]].map(one));
  await browser.close(); server.close();
})();
console.log(`Squad: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

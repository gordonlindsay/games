// Leagues, a club's table page (src/ui-club-leagues.js; the owner, 26 Dec 2026: "I'm in national league 2 north it's unclear what the structure look like. Let me see the league above and
// what's happening nationally so I can see what progress can look like"; built as the picture he approved). Headless, seeded:
//   1. the ladder: in every union, the top league first, each league of the job's chain once, yours marked, how many go up (none from the top)
//   2. every table is the true one for that round: counted again here from the fixtures and their results, at four points of a season; who leads, and where you are, as the Club page has it
//   3. the rounds: before the first, a league of fewer rounds than yours over before it, all over with yours, and then the clubs over the line go up and those under it go down
//   4. what a league brings: the rating on the scale of the shirts' numbers and near its clubs' own, better a league up; its usual crowd and money, from the game's own figures
//   5. your results, from the button under your own table (29 Dec 2026; in the page's head until then): every game of yours so far, the latest first, your score first; your season's record beside
//      it; on your own league alone
//   6. nothing is saved or drawn: a season with the page opened after every game is the season without it, to the byte
//   7. the ways in and back; a nation keeps its own table; Minis and Kids have it with no money
// and in the browser (TRYLINE_PLAYWRIGHT=1), at five phone sizes, the wide ones with an iPhone's own margins:
//   8. the page never scrolls, nothing cut, nothing under 11px, 44px targets, your league in view as it opens and the rows' lines with their words; every union, the longest names, a women's side
//   9. by touch: a league, Results, the table scrolled by a finger to its last club; the keyboard's Tab, Enter, End and Escape; a controller round it all
//  10. quick enough on a slow phone: opened, and a league tapped, with the processor slowed four times; and a tablet's page
// node tools/leagues.mjs        (SEED 7; VERBOSE=1 lists every check, SIZES=568x320 one size, FEW=60 how many faults a line lists, SHOTS=dir keeps pictures)
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T, helpSays } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const few = l => (l.length ? `: ${l.length}, ${l.slice(0, +process.env.FEW || 5).join(' | ')}` : '');
const memory = {}; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const settings = D.settings(); settings.played = 99; settings.kids = false; settings.diff = 1; D.CONFIRM.gap = -1; T.profile.get().age = 'adult'; T.store.setTier('full'); C.Q.n = C.Q.kids = 0;
const SCREENS = [...fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/class="screen[^"]*" id="([^"]+)"/g)].map(m => m[1]), qsa = document.querySelectorAll;
document.querySelectorAll = sel => (sel === '.screen' ? SCREENS.map($) : qsa(sel));   // every screen of the page, so the one up is the only one up (the harness knows a few)
const on = () => SCREENS.filter(id => !$(id).hidden).join() || 'none';
const start = (o = {}) => { D.goHome(); H.set(null); C.job = null; const union = o.union || 'ENG', county = union === 'ENG' ? 'SUR' : null, seed = o.seed || 5, floor = C.floorFor({ union, county }); const j = C.start({ union, county, seed, id:C.offersAt(floor, seed)[0], ...o }); C.mode = true; return j; };
const play = (j, n = 99) => { for (let g = 0; g < n && j.stage === 'tests'; g++) H.sim(); return j; };
const bare = s => s.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]*>/g, '|').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/\|+/g, '|').replace(/^\||\|$/g, '');
const rungs = () => [...$('lg-ladder').innerHTML.matchAll(/<button class="lg-rung( me)?" data-lg="(\d+)" aria-pressed="(\w+)">([\s\S]*?)<\/button>/g)].map(m => ({ me:!!m[1], i:+m[2], on:m[3] === 'true', words:bare(m[4]).split('|').filter(w => w.trim()) }));
/* The button under your own table: what it opens ('results' or 'table'), or '' with none. */
const sees = () => (/<button class="btn lg-see" id="lg-see" data-view="(\w+)">/.exec($('lg-side').innerHTML) || ['', ''])[1];
const side = () => { const h = $('lg-side').innerHTML, [, top, list, bring, mine] = h.match(/^<div class="lg-top">([\s\S]*?)<\/div><ol[^>]*>([\s\S]*?)<\/ol>\s*<div class="lg-bring lg-usual">((?:(?!<\/div>)[\s\S])*)<\/div>(?:<div class="lg-bring lg-foot">((?:(?!<\/div>)[\s\S])*)<\/div>)?$/) || []; return { top:bare(top || '').split('|'), mine:bare(mine || '').split('|').filter(Boolean), bring:bare(bring || '').split('|'), rows:[...(list || '').matchAll(/<li class="([^"]*)">([\s\S]*?)<\/li>/g)].map(m => ({ cls:m[1], words:bare(m[2]).split('|') })) }; };
/* A table counted from the fixtures and their results alone: 4 a win, 2 a draw, a bonus point for four tries and for losing by seven or fewer. */
const count = (j, i, rounds) => { const fx = C.fixtures(j, i), T1 = new Map(j.chain[i].ids.map(id => [id, { id, W:0, Pts:0, PD:0, TF:0 }]));
  for (let r = 0; r < rounds; r++) fx[r].forEach((p, f) => { const m = C.result(j, i, r, f); [[m.h, m.hs, m.as, m.ht], [m.a, m.as, m.hs, m.at]].forEach(([id, us, them, tries]) => { const x = T1.get(id); x.W += us > them; x.PD += us - them; x.TF += tries; x.Pts += (us > them ? 4 : us === them ? 2 : them - us <= 7 ? 1 : 0) + (tries >= 4 ? 1 : 0); }); });
  return [...T1.values()].sort((a, b) => b.Pts - a.Pts || b.PD - a.PD || b.TF - a.TF || (a.id < b.id ? -1 : 1)); };
const name = (j, id) => T.lang.side(C.team({ ...j, cat:'men' }, id));   // a club's own name: Women is in the page's head

// 1. the ladder
const UNIONS = ['ENG', 'FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA'];
{
  const bad = [];
  for (const union of UNIONS) {
    const j = play(start({ union }), 4); C.tableOpen(); const L = rungs(), n = j.chain.length;
    if (on() !== 's-club-leagues' || L.map(r => r.i).join() !== j.chain.map((c, i) => n - 1 - i).join()) bad.push(`${union}: ${L.map(r => r.i)}`);
    for (const r of L) { const mine = r.i === C.your(j), want = [String(n - r.i), C.divName(j.chain[r.i].k)];
      if (want.join() !== r.words.slice(0, 2).join() || r.me !== mine || r.on !== mine || r.words.slice(2).join() !== (mine ? 'You' : '')) bad.push(`${union} ${r.words}`); }
  }
  ok(!bad.length, `the ladder in ${UNIONS.length} unions: the top league first, each once, its number and its name, yours marked and the one shown${few(bad)}`);
}
// 2. the tables, 3. the rounds
{
  const bad = [], said = [], marks = []; let tables = 0;
  for (const seed of [5, 21]) for (const made of [null, { name:'Ferry Lane', id:'FLN', row:{} }]) {
    const j = start({ seed, ...(made ? { id:undefined, made, floor:C.floorFor({ union:'ENG', county:'SUR' }) } : {}) });
    for (const g of [0, 3, 9, 99]) {
      while (j.stage === 'tests' && C.games(j) < g) H.sim();
      C.tableOpen(); const last = C.lastRound(j), you = C.your(j);
      for (let i = 0; i < j.chain.length; i++) {
        C.leagueTap(i); const S = side(), of = C.fixtures(j, i).length, rounds = j.stage === 'done' ? of : Math.min(last, of), t = count(j, i, rounds), n = t.length; tables++;
        const rows = t.map((x, k) => [rounds ? String(k + 1) : '–', name(j, x.id), String(x.Pts), ...(rounds && i < j.chain.length - 1 && k === 1 ? ['Up'] : rounds && i > 0 && k === n - 2 ? ['Down'] : [])].join('|'));
        if (S.rows.map(x => x.words.join('|')).join('\n') !== rows.join('\n')) bad.push(`seed ${seed}, ${g} games, league ${i}`);
        if (S.top.join() !== [C.divName(j.chain[i].k), !rounds ? 'Before Round 1' : rounds === of ? 'Final Table' : `After Round ${rounds}`].join()) said.push(S.top.join());
        if (S.rows.filter(x => /\bme\b/.test(x.cls)).length !== (i === you ? 1 : 0)) marks.push(`league ${i}: your row`);
        const mine = S.rows.find(x => /\bme\b/.test(x.cls)); if (i === you && rounds && mine.words[0] !== String(C.placeNow(j))) said.push('not the Club page\'s place');
      }
    }
    // the season settled: the two over each line go up, the two under it down
    const T1 = j.chain.map((c, i) => count(j, i, C.fixtures(j, i).length).map(x => x.id)); C.tableOpen(); const lines = j.chain.map((c, i) => { C.leagueTap(i); const R = side().rows, u = R.findIndex(r => /\bup\b/.test(r.cls)), d = R.findIndex(r => /\bdown\b/.test(r.cls)); return { up:T1[i].slice(0, u + 1), down:d < 0 ? [] : T1[i].slice(d) }; });
    j.board.strikes = 0; const you = j.id; C.advance(); if (j.id === you) lines.forEach((l, i) => { for (const id of l.up) if (!j.chain[i + 1].ids.includes(id)) marks.push(`${id} not up from ${i}`); for (const id of l.down) if (!j.chain[i - 1].ids.includes(id)) marks.push(`${id} not down from ${i}`); if (l.up.length !== (i < lines.length - 1 ? 2 : 0) || l.down.length !== (i ? 2 : 0)) marks.push(`league ${i}: ${l.up.length} up, ${l.down.length} down`); });
  }
  ok(!bad.length, `${tables} tables, every league's at four points of four seasons, are what its fixtures and their results come to${few(bad)}`);
  ok(!said.length, `each says its round, and yours where you are, as the Club page has it${few(said)}`);
  ok(!marks.length, `your row marked on yours alone; the season over, the clubs over a line went up and those under it down${few(marks)}`);
}
{ // a league of fewer rounds than yours is over first, and says so while yours goes on
  const j = start({ union:'ENG', seed:5 }), i = j.chain.findIndex((c, k) => k !== C.your(j) && C.fixtures(j, k).length < C.fixtures(j, C.your(j)).length); let seen = i < 0 ? 'no shorter league' : '';
  if (i >= 0) { while (j.stage === 'tests' && C.lastRound(j) <= C.fixtures(j, i).length) H.sim(); C.tableOpen(); C.leagueTap(i); const a = side().top[1]; C.leagueTap(C.your(j)); seen = `${j.stage} ${a}; ${side().top[1]}`; }
  ok(/^tests Final Table; After Round \d+$/.test(seen), `a league of fewer rounds is over before yours (${seen})`);
}
// 4. what it brings
{
  const bad = [], moves = [];
  for (const union of UNIONS) { const j = play(start({ union, seed:8 }), 6); let was = 0; C.tableOpen();
    j.chain.forEach((c, i) => { C.leagueTap(i); const says = helpSays('leagues'), [b, w] = side().bring, r = (says.match(/Average Rating (\d+) for/) || [])[1], v = (says.match(/brings in (.*?)\.( |$)/) || [])[1], own = c.ids.map(id => X.overallOf(C.team(j, id))), mean = own.reduce((x, y) => x + y, 0)/own.length;
      if (b !== 'Usual Crowd' || w !== C.people(j, C.usualCrowd(i), i).toLocaleString('en-GB') || v !== C.money(C.usual(j, i).income)) bad.push(`${union} ${i}: ${[r, w, v]}`);
      if (+r !== X.overallOf(C.norm(c.k)) || Math.abs(+r - mean) > 2.5 || +r < was) bad.push(`${union} ${i}: rated ${r}, its clubs ${mean.toFixed(1)}, the one under it ${was}`); was = +r;
      const top = i === j.chain.length - 1, move = top && !i ? null : top ? /The top league: the bottom 2 go down/ : i ? /the top 2 go up a league and the bottom 2 go down/ : /the top 2 go up\. Nobody goes down/; if (move ? !move.test(says) : /go (up|down)/.test(says)) moves.push(`${union} ${i}: ${says.slice(0, 120)}`); }); }
  ok(!bad.length, `what each league brings, in ${UNIONS.length} unions: its usual crowd at the foot of its table, and behind the ? the rating of its clubs, on the shirts' own scale, near their average and no less a league up, and the usual money${few(bad)}`);
  ok(!moves.length, `and who goes up and down from it: nobody up from the top league, nobody down from the lowest${few(moves)}`);
}
// 5. your results
{
  const j = play(start({ seed:9 }), 8), bad = []; C.tableOpen(); if (sees() !== 'results') bad.push('no Results'); C.leagueTab('results'); if (sees() !== 'table') bad.push('no way back to the table');
  const fx = C.fixtures(j, C.your(j)), want = Object.keys(j.mine).map(Number).sort((a, b) => b - a).map(r => { const p = fx[r].find(q => q.includes(j.id)), home = p[0] === j.id, m = j.mine[r], [us, them] = home ? [m.hs, m.as] : [m.as, m.hs]; return [r + 1, name(j, home ? p[1] : p[0]), home ? 'Home' : 'Away', us > them ? 'Won' : us < them ? 'Lost' : 'Drawn', `${us} – ${them}`].join('|'); });
  const got = side().rows.map(r => r.words.join('|')); if (got.join('\n') !== want.join('\n') || got.length !== C.games(j)) bad.push(got[0]);
  { const tally = w => want.filter(x => x.split('|')[3] === w).length, rec = [`Won ${tally('Won')}`, tally('Drawn') ? `Drawn ${tally('Drawn')}` : '', `Lost ${tally('Lost')}`].filter(Boolean).join(' · '); if (side().mine.join('|') !== `Season ${j.year}|${rec}|Table`) bad.push(`your season beside it: ${side().mine}, not ${rec}`); }
  C.leagueTap(3); if (sees() || side().mine.length || C.leagues().view !== 'table') bad.push('another league has Results'); C.leagueTab('results'); if (C.leagues().view !== 'table') bad.push('Results of another league'); C.leagueTap(C.your(j)); if (sees() !== 'results' || side().rows.length !== j.chain[C.your(j)].ids.length) bad.push('yours again is not its table');
  C.leagueTap(99); C.leagueTap(-1); if (C.leagues().pick !== C.your(j)) bad.push('a league there is not');
  start({ seed:9 }); C.tableOpen(); if (sees() || side().mine.length) bad.push('Results before a game');
  ok(!bad.length, `your ${want.length} games, the latest first, your score first, and your season's record beside the button that shows them, on your own league alone (${want[0]})${few(bad)}`);
}
// 6. nothing saved, nothing drawn
{
  const run = look => { const j = start({ seed:12 }); while (j.stage === 'tests') { H.sim(); C.hubOpen(); if (look) { const was = JSON.stringify(j); C.tableOpen(); for (let i = 0; i < j.chain.length; i++) C.leagueTap(i); C.leagueTap(C.your(j)); C.leagueTab('results'); if (JSON.stringify(j) !== was) return 'the job moved'; $('lg-back').click(); } } return JSON.stringify(j); };
  const a = run(false), b = run(true); ok(a === b, `a season with the page opened after every game is the season without it, to the byte${a === b ? '' : ': ' + b.slice(0, 60)}`);
}
// 7. the ways in and back
{
  const j = play(start({ seed:5 }), 3), go = id => { $(id).click(); return on(); }; C.hubOpen();
  const way = [go('cb-table'), go('lg-back')]; play(j); j.board.strikes = 0; C.hubOpen(); way.push(on(), go('cv-table'), go('lg-back')); ok(way.join() === 's-club-leagues,s-club,s-club-end,s-club-leagues,s-club-end', `Table on the Club page and at the season's end, and Back to each (${way})`);
  D.goHome(); C.job = null; C.mode = false; H.set(null); H.start({ nat:'WAL', cat:'women', seed:6 }); H.announce(H.squadPick(H.get())); H.sim(); H.hub(); ok(go('hk-table') === 's-coach-table' && go('hkt-back') === 's-coach' && C.tableOpen() === false, 'a nation keeps its own table, and there is no Leagues without a club');
  H.set(null); settings.kids = true; settings.diff = 0; const k = play(start({ seed:5 }), 3); C.tableOpen(); const S = side(); ok(k.kids && rungs().length === k.chain.length && S.bring.length === 2 && /Average Rating/.test(helpSays('leagues')) && !/Money/.test(helpSays('leagues') + S.bring.join()) && S.rows.length === k.chain[0].ids.length, `Kids: the ladder and the tables, no money (${S.bring})`); settings.kids = false; settings.diff = 1;
}
C.job = null; H.set(null);

// 8 to 10. the browser
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  const PHONES = [[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]], SIZES = process.env.SIZES ? process.env.SIZES.split(',').map(s => s.split('x').map(Number)) : [...PHONES, [1024, 768]];
  for (const [w, h] of SIZES) {
    const inset = w === 844 ? 47 : 0, tablet = h > 560, at = `${w}x${h}: `, ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = []; page.on('pageerror', e => errors.push(e.message));
    if (inset) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets:{ top:0, left:inset, right:inset, bottom:21 } });
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    await page.evaluate(inset => {
      const T = window.__tryline, C = T.club, H = T.coach, D = T.debug, box = e => e.getBoundingClientRect(); T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;
      window.on = () => ([...document.querySelectorAll('.screen')].find(x => !x.hidden) || {}).id || '';
      window.club = (o = {}, games = 9) => { D.goHome(); H.set(null); C.job = null; const union = o.union || 'ENG', county = union === 'ENG' ? 'SUR' : null, seed = o.seed || 5, j = C.start({ union, county, seed, id:C.offersAt(C.floorFor({ union, county }), seed)[0], ...o }); C.mode = true; for (let g = 0; g < games && j.stage === 'tests'; g++) H.sim(); C.hubOpen(); return j; };
      /* what is wrong with the page as it is drawn */
      window.faults = () => {
        const S = document.getElementById('s-club-leagues'), out = [], list = document.getElementById('lg-list'), ladder = document.getElementById('lg-ladder'), R = { l:inset, r:innerWidth - inset };
        if (window.on() !== S.id) return ['on ' + window.on()]; if (S.scrollHeight > S.clientHeight + 1 || S.scrollWidth > S.clientWidth + 1) out.push('the page scrolls ' + (S.scrollHeight - S.clientHeight));
        for (const e of S.querySelectorAll('*')) { if (!e.getClientRects().length) continue; const words = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!words) continue; const r = document.createRange(), q = box(e); r.selectNodeContents(e); const t = r.getBoundingClientRect(), say = e.textContent.trim();
          if (parseFloat(getComputedStyle(e).fontSize) < 11) out.push(`${say} at ${getComputedStyle(e).fontSize}`); if (t.width > q.width + 0.6 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(say + ' cut'); if (t.left < R.l - 0.5 || t.right > R.r + 0.5) out.push(say + ' in the margin'); }
        for (const b of S.querySelectorAll('button')) { const q = box(b); if (b.getClientRects().length && (q.width < 43.5 || q.height < 43.5)) out.push(`${b.textContent} ${Math.round(q.width)}x${Math.round(q.height)}`); }
        for (const box1 of [ladder, list]) if (box1.scrollWidth > box1.clientWidth + 1) out.push(box1.id + ' scrolls across');
        const f = box(document.getElementById('lg-side')), foot = [...S.querySelectorAll('.lg-bring, .lg-see')].filter(e => e.getClientRects().length), mine = C.leagues().pick === C.your(C.job) && C.games(C.job) > 0; if (!foot.some(e => e.matches(mine ? '.lg-see' : '.lg-usual')) && (mine || innerHeight > 345)) out.push(mine ? 'no Results' : 'no usual crowd'); if (foot.some(e => box(e).bottom > f.bottom + 0.5)) out.push('what it brings is off the foot'); if (f.bottom > innerHeight - (inset ? 21 : 0) + 0.5) out.push('off the foot of the page'); if (S.classList.contains('has-bar') && Math.min(f.top, box(ladder).top, box(list).top) < box(S.querySelector('.mbar')).bottom - 0.5) out.push('under the bar'); /* with the season over it opens from the season's end, and has no bar */ if (box(list).height < 5*28) out.push('only ' + Math.round(box(list).height) + 'px of table');
        for (const e of list.querySelectorAll('li')) { const kids = [...e.children].filter(k => k.tagName !== 'EM' && k.getClientRects().length).map(k => { const r = document.createRange(); r.selectNodeContents(k); const q = k.textContent ? r.getBoundingClientRect() : box(k); return { l:q.left, r:q.right, t:q.top, b:q.bottom, s:k.textContent }; }); kids.forEach((a, i) => kids.slice(i + 1).forEach(c => { if (Math.min(a.r, c.r) - Math.max(a.l, c.l) > 0.5 && Math.min(a.b, c.b) - Math.max(a.t, c.t) > 2) out.push(`${a.s} on ${c.s}`); })); }
        for (const li of list.querySelectorAll('.up, .down')) { const em = li.querySelector('em'), q = em && box(em), up = li.classList.contains('up'), r = box(li); if (!em || Math.abs((q.top + q.bottom)/2 - (up ? r.bottom : r.top)) > 2.5) out.push('a line without its word on it'); for (const x of S.querySelectorAll('.lg-nm, .lg-list b, .lg-res .lg-w')) { const w = document.createRange(); w.selectNodeContents(x); const t = w.getBoundingClientRect(); if (q && Math.min(t.right, q.right) - Math.max(t.left, q.left) > 0 && Math.min(t.bottom - 3, q.bottom) - Math.max(t.top + 3, q.top) > 1) out.push(`${em.textContent} on ${x.textContent}`); } }
        return out; };
    }, inset);
    const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/leagues-${n}-${w}x${h}.png` }) : null), up = () => page.evaluate(() => window.on()), tap = async sel => { await wait(480); await page.locator(sel).first().tap(); await wait(120); return up(); };
    // 8. every league of every union as it is drawn, before the first round, in mid-season and with it over
    const drawn = await page.evaluate(async phone => { const T = window.__tryline, C = T.club, out = new Set(), z = () => new Promise(r => requestAnimationFrame(r)); let n = 0;
      const look = async who => { C.tableOpen(); await z(); const me = document.querySelector('.lg-rung.me').getBoundingClientRect(), box = document.getElementById('lg-ladder').getBoundingClientRect(); if (me.top < box.top - 1 || me.bottom > box.bottom + 1) out.add(who + ': yours out of view'); if (phone && document.querySelector('.lg-rung.me + *')) out.add('a rung inside a rung');
        const mine = () => { const m = document.querySelector('#lg-list li.me').getBoundingClientRect(), L = document.getElementById('lg-list').getBoundingClientRect(); return m.top >= L.top - 1 && m.bottom <= L.bottom + 1; }; if (!mine()) out.add(who + ': your own row out of view'); C.leagueTap((C.leagues().pick + 1) % C.job.chain.length); C.leagueTap(C.your(C.job)); if (!mine()) out.add(who + ': your own row out of view, back from another league');
        for (const v of ['table', 'results']) { C.leagueTab(v); if (v === 'results' && C.leagues().view !== v) continue; n++; for (const x of window.faults()) out.add(`${who}, your ${v}: ${x}`); }
        for (let i = 0; i < C.job.chain.length; i++) { C.leagueTap(i); n++; for (const x of window.faults()) out.add(`${who}, league ${i}: ${x}`); } };
      for (const union of ['ENG', 'FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA']) for (const games of union === 'ENG' ? [0, 9, 99] : [7]) { window.club({ union }, games); await look(`${union} after ${games}`); }
      for (const [cat, name] of [['men', 'Old Caterhamians Rugby F'], ['women', 'Llanfairpwllgwyngyllgoge']]) { window.club({ cat, id:undefined, floor:C.floorFor({ union:'ENG', county:'SUR' }), made:{ name, id:'LLA', kit:'#2050b0', trim:'#f2efe6', design:'plain' } }, 6); await look(name + ' ' + cat); }
      return { n, out:[...out] }; }, !tablet);
    ok(!drawn.out.length, at + `${drawn.n} tables as drawn: no scroll, nothing cut or on top of anything, 11px and 44px, yours in view as it opens${inset ? ', clear of an iPhone\'s margins' : ''}${few(drawn.out)}`);
    // 9. by touch
    await page.evaluate(() => { window.club(); }); await wait(300); const t = [await tap('#cb-table')]; await shot('yours'); const you = await page.evaluate(() => document.querySelector('.lg-top b').textContent); await tap('[data-lg="1"]'); await shot('above'); const above = await page.evaluate(() => [document.querySelector('.lg-top b').textContent, document.querySelector('[data-lg="1"]').getAttribute('aria-pressed'), !document.getElementById('lg-see')]);
    await tap('.lg-rung.me'); await tap('[data-view="results"]'); await shot('results'); const res = await page.evaluate(() => [document.querySelectorAll('.lg-res').length, __tryline.club.games(__tryline.club.job)]); await tap('[data-view="table"]');
    ok(t[0] === 's-club-leagues' && above[0] !== you && above[1] === 'true' && above[2] && res[0] === res[1] && res[0] === 9, at + `Table, the league above, yours again and its ${res[0]} results, by touch (${you}; ${above[0]})`); await tap('#lg-see'); const flip = await page.evaluate(() => [document.querySelectorAll('.lg-res').length > 0, document.getElementById('lg-see').dataset.view, document.getElementById('lg-see').textContent].join()); await tap('#lg-see'); ok(flip === 'true,table,Table' && await page.evaluate(() => !document.querySelector('.lg-res') && document.getElementById('lg-see').textContent === 'Results'), at + `its one button is Results over the table, and Table over the results (${flip})`);
    const last = () => page.evaluate(() => { const b = document.getElementById('lg-list'), q = b.getBoundingClientRect(), r = b.lastElementChild.getBoundingClientRect(); return r.bottom <= q.bottom + 1 && r.top >= q.top - 1; }), b = await page.locator('#lg-list').boundingBox(), first = await last();
    if (!tablet) { const swipe = async (x, y0, y1) => { await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x, y:y0 }] }); for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ x, y:y0 + (y1 - y0)*i/8 }] }); await wait(16); } await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); await wait(350); }; for (let k = 0; k < 6 && !await last(); k++) await swipe(b.x + b.width/2, b.y + b.height - 12, b.y + 12);
      ok(!first && await last() && await page.evaluate(() => document.getElementById('s-club-leagues').scrollTop === 0), at + 'a finger scrolls the table in its own box to the last club, the page still'); }
    // the keyboard
    await page.evaluate(() => { document.getElementById('lg-list').scrollTop = 0; document.getElementById('lg-home').focus(); }); const act = () => page.evaluate(() => { const a = document.activeElement; return a.dataset.lg != null ? 'lg' + a.dataset.lg : (a.matches('.mb-cog') ? 'cog' : a.id); }), path1 = [await act()]; for (let i = 0; i < 22 && path1[path1.length - 1] !== 'lg-see'; i++) { await page.keyboard.press('Tab'); path1.push(await act()); }
    await page.locator('#lg-list').focus(); await page.keyboard.press('End'); await wait(300); const end = await last(); await page.locator('[data-lg="2"]').focus(); await page.keyboard.press('Enter'); await wait(100); const key = [await page.evaluate(() => __tryline.club.leagues().pick), await act()]; await page.locator('.lg-rung.me').focus(); await page.keyboard.press('Enter'); await page.locator('#lg-see').focus(); await page.keyboard.press('Enter'); await wait(100); key.push(await page.evaluate(() => __tryline.club.leagues().view), await act()); await page.keyboard.press('Escape'); await wait(150);
    ok(path1.join() === 'lg-home,lg-squad,lg-team,lg-fin,cog,lg6,lg5,lg4,lg3,lg2,lg1,lg0,lg-list,lg-see' && end && key.join() === '2,lg2,results,lg-see' && await up() === 's-club', at + `the keyboard: Tab along the bar and round it, End to the last club, Enter on a league and on Results, which stays in hand, Escape back (${path1}; ${key})`);
    // a controller
    const pad = await page.evaluate(async () => { const T = window.__tryline, z = ms => new Promise(r => setTimeout(r, ms)), ring = () => { const f = document.querySelector('.padfocus'); return f ? (f.dataset.lg != null ? 'lg' + f.dataset.lg : f.dataset.page || f.id) : 'none'; }, out = [], mv = (x, y) => { T.navMove(0, x, y); out.push(ring()); };
      await z(620); T.setFocus(document.getElementById('cb-table')); T.navPress(0); await z(620); T.setFocus(null); mv(0, 0); mv(0, 1); mv(-1, 0); mv(0, -1); mv(0, -1); await z(500); T.navPress(0); await z(120); out.push('shows ' + T.club.leagues().pick); mv(1, 0); const L = document.getElementById('lg-list'); let n = 0; while (L.scrollTop + L.clientHeight < L.scrollHeight - 1 && n++ < 12) T.navMove(0, 0, 1); const r = L.lastElementChild.getBoundingClientRect(); out.push(ring(), r.bottom <= L.getBoundingClientRect().bottom + 1 ? 'whole' : 'cut'); mv(0, 1); T.navMove(0, 0, -1); out.push(/^lg\d|^lg-list$/.test(ring()) ? 'the page' : ring()); T.setFocus(L.scrollHeight > L.clientHeight + 1 ? L : document.querySelector('.lg-rung[aria-pressed="true"]')); mv(-1, 0); mv(-1, 0);
      for (let i = 0; i < 9; i++) T.navMove(0, 0, -1); out.push(ring()); const top = document.querySelector('[data-lg="6"]').getBoundingClientRect(), box = document.getElementById('lg-ladder').getBoundingClientRect(); out.push(top.top >= box.top - 1 ? 'seen' : 'hidden'); T.club.leagueTap(T.club.your(T.club.job)); T.setFocus(document.getElementById('lg-list')); for (let i = 0; i < 30 && ring() === 'lg-list'; i++) T.navMove(0, 0, 1); out.push(ring()); T.navPress(0); await z(60); out.push(T.club.leagues().view, ring()); mv(0, -1); T.navBack(0); await z(200); out.push(window.on()); T.setFocus(null); return out; });
    const want = tablet && pad[6] === 'lg2' ? 'lg2,lg2,whole,lg1,the page,lg2,lg2,lg-home,seen,lg-see,results,lg-see,lg-home' : 'lg-list,lg-list,whole,lg-list,the page,lg2,lg2,lg-home,seen,lg-see,results,lg-see,lg-list';   // a table all in view (a tablet's) is no stop; and Results is under the ladder's foot there, so Down goes to it and Left is back
    ok(pad.join() === `lg0,${tablet ? 'lg-see' : 'lg0'},lg0,lg1,lg2,shows 2,${want},s-club`, at + `a controller: up the ladder, a league shown, across to its table and down it to its end, where it stays, back, up to the bar and the tab you are in; Results pressed and still in hand; and B (${pad})`);
    if (w === 844 && h === 390) { // 10. a slow phone
      await cdp.send('Emulation.setCPUThrottlingRate', { rate:4 }); const ms = await page.evaluate(async () => { const T = window.__tryline, C = T.club, z = () => new Promise(r => setTimeout(r, 250)), out = []; for (let k = 0; k < 3; k++) { window.club({ seed:30 + k }, 20); await z(); const a = performance.now(); C.tableOpen(); const b = performance.now(); await z(); let most = 0; for (let i = 0; i < C.job.chain.length; i++) { const c = performance.now(); C.leagueTap(i); most = Math.max(most, performance.now() - c); await z(); } out.push([b - a, most]); } return [0, 1].map(i => Math.round(Math.min(...out.map(o => o[i])))); }); await cdp.send('Emulation.setCPUThrottlingRate', { rate:1 });
      ok(ms[0] < 600 && ms[1] < 400, at + `the processor four times slower: the page and its seven tables in ${ms[0]}ms, a league tapped in ${ms[1]}ms at most`); }
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  }
  await browser.close(); server.close();
})();
console.log(`Leagues: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

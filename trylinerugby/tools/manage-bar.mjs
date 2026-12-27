// The bar along the foot of Manage's pages: Club (or Nation), Team and Squad (mbarOn and manageTeam, src/ui-coach.js; the owner, 26 Dec 2026: "Screen menu should
// have club, team, squad along the bottom to free up screen space for each submenu"; shown wireframes). Headless, seeded, through the pages' own buttons:
//   1. where each tab leads, for a club, a nation, and both jobs on each one's turn, and whose page it is
//   2. the bar is on those pages and no other: not Squad Day's picking, the close season, a squad opened from the club's own page, or anything they open
//   3. Contracts and Transfers from Squad go back to Squad, History from the Club page to the Club page
//   and what a fresh reviewer of 1.16 found (26 Dec 2026): the gold button says what comes next and goes there; with both jobs the tabs are the side's whose match or
//   squad is up, its contracts and transfers can be reached in the summer, and a dilemma waiting comes before the match whichever page Team is on; the Club page says
//   the transfer window is open, and the bids; nobody is Not Picked before anybody has picked
// and in the browser (TRYLINE_PLAYWRIGHT=1), at five phone sizes with real taps:
//   4. the bar at the very foot, its tabs in the same place on every page, 44px and whole, the page you are on lit and said, and clear of an iPhone's margins
//   5. nothing scrolls, and nothing of the page is under the bar
//   6. by touch: round the three, a tab tapped twice, two tabs in quick succession; by the keyboard and with a controller, up to the page and along the bar
// node tools/manage-bar.mjs        (SEED 7; VERBOSE=1 lists every check, SHOTS=dir keeps pictures)
import fs from 'node:fs';
import { langs } from './langs.mjs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, $ = id => document.getElementById(id);
const LABEL = {}, label = id => LABEL[id] || ''; for (const id of ['cb-next', 'cb-jnat', 'cb-news']) $(id).setAttribute = (k, v) => { if (k === 'aria-label') LABEL[id] = v; };   // what the Club page's card, the nation's button on it and News say in full (the stand-in elements keep no attributes)
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const settings = D.settings(); settings.played = 99; settings.kids = false; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;
const SCREENS = [...fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/class="screen[^"]*" id="([^"]+)"/g)].map(m => m[1]), qsa = document.querySelectorAll;
document.querySelectorAll = sel => (sel === '.screen' ? SCREENS.map($) : qsa(sel));   // every screen of the page, so the one up is the only one up (the harness knows a few)
const on = () => SCREENS.filter(id => !$(id).hidden).join() || 'none', bar = () => $('s-coach-squad').classList.contains('has-bar');
const club = (seed = 5, games = 3) => { D.goHome(); C.job = null; H.set(null); const at = { union:'ENG', county:'SUR' }, j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; for (let g = 0; g < games && j.stage === 'tests'; g++) H.sim(); return j; };
const nation = (seed = 6) => { D.goHome(); C.job = null; C.mode = false; H.set(null); H.start({ nat:'WAL', cat:'women', seed }); return H.get(); };
const both = () => { const j = club(9, 0); for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); if (s === 1) { C.advance(); C.newSeason(); } } C.advance(); j.offered = true; C.callTake(); C.newSeason(); if (!$('s-club-paper').hidden) C.paperGo(); return j; };
/* Both jobs on to the club's season's end, the nation's steps played as they come. */
const played = j => { for (let g = 0; g < 200 && j.stage !== 'done'; g++) { C.sweep(); const hc = H.get(); if (C.nationDue()) { C.mode = false; if (hc.stage === 'squad') H.announce(H.squadPick(hc)); else if (hc.stage === 'tests') H.sim(); else if (hc.stage === 'done') H.advance(); else break; } else { C.mode = true; if (j.stage !== 'tests') break; H.sim(); } } C.mode = true; return j; };
const words = id => $(id).innerHTML.replace(/<[^>]*>/g, ' ').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim(), tile = id => ((new RegExp(`id="cb-${id}"[^>]*>(.*?)</button>`).exec($('cb-card').innerHTML) || [])[1] || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const go = id => { $(id).click(); return on(); }, text = id => $(id).textContent.replace(/\u00a0/g, ' ');

// 1. where each tab leads
{
  club(); C.hubOpen(); ok([go('cb-play'), go('hz-squad'), go('hq-team'), go('hz-home'), go('cb-squad'), go('hq-home')].join() === 's-coach-sheet,s-coach-squad,s-coach-sheet,s-club,s-coach-squad,s-club' && text('hz-homew') === 'Club' && text('hq-homew') === 'Club', 'a club: Team, Squad, Team, Club, Squad, Club');
  ok([go('cb-play'), go('hz-back'), go('cb-squad'), go('hq-back'), go('cb-back')].join() === 's-coach-sheet,s-club,s-coach-squad,s-club,s-home', 'Back on Team and Squad is the Club page, and there it is Menu: the main menu, in one tap');
  C.hubOpen(); ok([go('cb-skip'), go('hf-back'), go('cb-squad'), go('hq-skip'), go('hf-back'), go('hq-home'), go('cb-skip'), go('hf-back')].join() === 's-coach-skip,s-club,s-coach-squad,s-coach-skip,s-coach-squad,s-club,s-coach-skip,s-club', 'Skip Ahead from the Club page and from Squad: its Back is where it was opened');
  ok(words('cb-go') === 'Pick Team' && go('cb-go') === 's-coach-sheet' && go('hz-home') === 's-club' && ['shirt', 'boards', 'ground'].filter(k => C.sponsorOf(C.job, k)).length === 3 && !tile('sponsors') && !/Sponsors/.test(tile('money')), `the gold button, Pick Team, is the team; all three sponsors signed, and Money's row asks for none (${tile('money')})`);
  const hc = nation(); H.hub(); ok(on() === 's-coach' && [go('hk-play'), bar()].join() === 's-coach-squad,false' && go('hq-back') === 's-coach', 'a nation on its Squad Day: Team is the picking, with the whole screen, and its Back the nation\'s page');
  ok(words('hk-now') === 'Pick Squad' && [go('hk-now'), bar(), go('hq-back'), go('hk-squad'), bar(), !$('hq-go').hidden, go('hq-back')].join() === 's-coach-squad,false,s-coach,s-coach-squad,false,true,s-coach', 'so are Pick Squad, in gold, and Squad');
  H.announce(H.squadPick(hc)); H.hub(); ok(words('hk-now') === 'Pick Team' && go('hk-now') === 's-coach-sheet' && go('hz-home') === 's-coach', 'the squad picked: Pick Team, the match'); ok([go('hk-play'), go('hz-squad'), go('hq-home'), go('hk-squad'), go('hq-team'), go('hz-home')].join() === 's-coach-sheet,s-coach-squad,s-coach,s-coach-squad,s-coach-sheet,s-coach' && text('hz-homew') === 'Nation' && text('hq-homew') === 'Nation', 'a nation: the same three, its own page called Nation');
  const way = id => String($(id).classList.contains('mb-menu')); H.hub(); ok(way('hk-back') === 'true' && go('hk-back') === 's-home' && H.get() === hc && hc.stage === 'tests', `and its Menu is the main menu, the job as it was (${way('hk-back')})`);
  both(); C.hubOpen(); go('cb-jnat'); ok(way('hk-back') === 'false' && go('hk-back') === 's-club' && go('cb-back') === 's-home', `both jobs: the nation's page keeps its Back, to the club's (${way('hk-back')})`);
}
{ // both jobs: Team is whoever plays next, Squad the job whose page you are on
  const j = both(); C.hubOpen(); const mine = () => C.jobOf() === C.job;
  ok(C.next().job === 'club' && go('cb-play') === 's-coach-sheet' && mine() && go('hz-squad') === 's-coach-squad' && mine() && text('hq-homew') === 'Club' && go('hq-home') === 's-club', 'both jobs, the club\'s game next: Team and Squad are the club\'s');
  ok(go('cb-jnat') === 's-coach' && go('hk-squad') === 's-coach-squad' && !mine() && text('hq-homew') === 'Nation' && bar() && !/Not Picked/.test($('hq-cols').innerHTML) && go('hq-team') === 's-coach-sheet' && mine() && text('hz-homew') === 'Club' && go('hz-squad') === 's-coach-squad' && mine() && go('hq-home') === 's-club', 'from the nation\'s page: its squad, nobody Not Picked before Squad Day, and Team still the club\'s game, with the club\'s squad and page beside it');
  go('cb-jnat'); ok(words('hk-now') === 'Club Game First' && go('hk-now') === 's-coach-sheet' && mine() && go('hz-home') === 's-club' && go('cb-jnat') === 's-coach' && go('hk-back') === 's-club', 'there the gold button says Club Game First, and goes to it');
  go('cb-jnat'); go('hk-squad'); ok(go('hq-skip') === 's-coach-skip' && go('hf-back') === 's-coach-squad' && !mine() && text('hq-homew') === 'Nation' && go('hq-home') === 's-coach' && go('hk-back') === 's-club', 'Skip Ahead from the nation\'s squad, and Back: the nation\'s squad still');
  for (let g = 0; g < 60 && !C.nationDue(); g++) { C.mode = true; H.sim(); } C.hubOpen(); if (!$('s-club-paper').hidden) C.paperGo();
  ok(label('cb-next') === 'Next: England, Squad Day' && text('cb-opp') === 'Squad Day' && go('cb-squad') === 's-coach-squad' && mine() && go('hq-team') === 's-coach-squad' && !mine() && !bar(), `the nation's Squad Day next, which the Club page says (${text('cb-when')}, ${text('cb-opp')}): Squad is the club's still, Team the picking`);
  go('hq-back'); ok(on() === 's-coach' && go('hk-back') === 's-club' && words('cb-go') === 'Pick Squad England' && go('cb-go') === 's-coach-squad' && !mine() && !bar(), 'its Back the nation\'s page, and the Club page\'s gold button the same picking, with whose it is');
  C.mode = false; H.announce(H.squadPick(H.get())); C.hubOpen(); ok(go('cb-play') === 's-coach-sheet' && !mine() && text('hz-homew') === 'Nation' && go('hz-squad') === 's-coach-squad' && !mine() && go('hq-home') === 's-coach' && go('hk-back') === 's-club' && mine(), 'its match next: Team is the nation\'s, with its squad and its page beside it; Back from that is the club');
  { // the summer: the league over, the nation's Tests before the close season, and the club's contracts and transfers still a tap away
    const k = played(both()); k.board.strikes = 0; C.advance(); C.hubOpen(); if (!$('s-club-paper').hidden) C.paperGo();
    ok(on() === 's-club' && k.stage === 'close' && C.nationDue() && !$('cb-window').hidden && words('cb-window') === ['Transfers', C.bids(k).length || '', 'Open'].filter(Boolean).join(' ') && tile('tix') === 'Match Day Tickets: Normal' && tile('money').replace(' Sponsors', '') === 'Money ' + C.moneyNum(k.funds), `the summer with the nation's Tests first: the Club page, its transfers open (${words('cb-window')}; ${tile('tix')}; ${tile('money')})`);
    ok(go('cb-squad') === 's-coach-squad' && bar() && !$('hq-deals').hidden && !$('hq-market').hidden && [go('hq-deals'), go('dl-back'), go('hq-market'), go('mk-back'), go('hq-home'), go('cb-window'), go('mk-back')].join() === 's-club-deals,s-coach-squad,s-club-market,s-coach-squad,s-club,s-club-market,s-club', 'its Squad has the bar, Contracts and Transfers, and the way back from each');
  }
  { // a dilemma waiting comes first, from the nation's page too
    C.Q.n = 6; const k = both(); for (let g = 0; g < 40 && !C.nationDue() && !C.askNow(k); g++) { C.mode = true; H.sim(); } D.goHome(); T.club.manageOpen('nation'); $('mg-nation').click();
    ok(!C.nationDue() && !!C.askNow(k) && on() === 's-coach' && go('hk-play') === 's-club-ask' && !!C.askNow(k), 'a club\'s dilemma waiting, and Team on the nation\'s page: the dilemma, not the match'); C.Q.n = 0; C.job = j; C.mode = true; C.hubOpen();
  }
  // 2. where the bar is not
  $('cb-info').click(); ok(go('ci-squad') === 's-coach-squad' && !bar() && go('hq-back') === 's-club-info', 'the squad opened from the club\'s own page: no bar, and Back there');
}
{
  const j = club(5, 99); j.board.strikes = 0; C.advance(); C.hubOpen(); if (!$('s-club-paper').hidden) C.paperGo(); ok(on() === 's-coach-close', 'the close season'); H.squadOpen('view'); ok(!bar() && $('hq-deals').hidden && $('hq-market').hidden, 'its squad: no bar, and Contracts and Transfers are on its own page');
  const has = SCREENS.filter(id => $(id).classList.contains('has-bar')).sort().join(); ok(has === 's-club,s-coach,s-coach-sheet', `no other screen ever has it (${has}, and Squad while it is one of the three)`);
}
{ // the halfway window on the Club page, and the bids on its Squad tab
  let j = club(5, 3); C.hubOpen(); const shut = $('cb-window').hidden && $('cb-bids').hidden; let bid = null, none = null;
  for (let s = 1; s < 40 && !(bid && none); s++) { j = club(s, 0); while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); if (j.stage !== 'close') continue; C.newSeason(); while (j.stage === 'tests' && C.window(j) !== 'mid') H.sim(); if (j.funds < 0 || j.stage !== 'tests') continue; const n = C.bids(j).length; if (n ? bid : none) continue; if (C.askNow(j)) C.askPick(1); C.hubOpen(); if (!$('s-club-paper').hidden) C.paperGo(); const got = [on(), words('cb-window'), $('cb-bids').hidden ? '' : text('cb-bids'), n]; if (n) { bid = got; go('cb-play'); bid.push($('hz-bids').hidden ? '' : text('hz-bids'), go('hz-home'), go('cb-window'), go('mk-back')); } else none = got; }
  ok(shut && !!bid && !!none && bid[0] === 's-club' && bid[1] === `Transfers ${bid[3]} Until Round ${/\d+$/.exec(bid[1])}` && bid[2] === String(bid[3]) && bid[4] === bid[2] && bid.slice(5).join() === 's-club,s-club-market,s-club' && /^Transfers Until Round \d+$/.test(none[1]) && !none[2], `the transfer window on the Club page while it is open, and the bids there and on both Squad tabs (${bid && bid[1]}; ${none && none[1]})`);
}
// 3. back where they were opened
{
  club(); C.hubOpen(); go('cb-squad'); ok([go('hq-deals'), go('dl-back'), go('hq-market'), go('mk-deals'), go('dl-market'), go('mk-back'), go('hq-home')].join() === 's-club-deals,s-coach-squad,s-club-market,s-club-deals,s-club-market,s-coach-squad,s-club', 'Contracts and Transfers from Squad, and across: Back is Squad');
  C.dealsOpen(); ok(go('dl-back') === 's-club', 'opened from anywhere else, the club\'s page'); ok([go('cb-history'), go('hl-back')].join() === 's-club-history,s-club', 'History from the Club page: Back there'); $('cb-info').click(); ok([go('ci-history'), go('hl-back')].join() === 's-club-history,s-club-info', 'and from the board\'s page, there');
  settings.kids = true; settings.diff = 0; club(8); C.hubOpen(); ok([go('cb-play'), go('hz-squad'), go('hq-home')].join() === 's-coach-sheet,s-coach-squad,s-club' && $('hq-deals').hidden && !/data-desk/.test($('cb-card').innerHTML), 'Kids: the same three pages, with no money on them'); settings.kids = false; settings.diff = 1;
}
C.job = null; H.set(null);

// 4 to 6. the browser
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
    const load = async (lang = 'en') => { if (lang) await page.evaluate(l => { const T = window.__tryline; if (T) { T.debug.settings().union = { en:'ENG', fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[l]; T.teams.save(); } }, lang); await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); await page.evaluate(() => {   // opened again in the language: the page's own words are put into it as it loads
      const T = window.__tryline, C = T.club, H = T.coach, D = T.debug; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;
      window.on = () => ([...document.querySelectorAll('.screen')].find(x => !x.hidden) || {}).id || '';
      window.club = (seed = 5, games = 3) => { D.goHome(); H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)[0] }); C.mode = true; for (let g = 0; g < games && j.stage === 'tests'; g++) H.sim(); if (C.askNow(j)) C.askPick(1); return j; };
      window.nation = () => { D.goHome(); C.job = null; C.mode = false; H.set(null); H.start({ nat:'NZL', cat:'women', seed:4 }); H.announce(H.squadPick(H.get())); H.sim(); };
      window.both = () => { const j = window.club(9, 0); for (let s = 1; s <= 2; s++) { while (j.stage === 'tests') H.sim(); if (s === 1) { C.advance(); C.newSeason(); } } C.advance(); j.offered = true; C.callTake(); C.newSeason(); C.hubOpen(); if (!document.getElementById('s-club-paper').hidden) C.paperGo(); if (C.askNow(j)) C.askPick(1); return j; };
      /* the page that is up and its bar: { page, tabs, out } */
      window.bar = (inset = 0) => { const S = document.getElementById(window.on()), B = S.querySelector('.mbar'), box = e => e.getBoundingClientRect(), out = [], b = box(B), kids = [...B.children].filter(e => e.getClientRects().length && !e.classList.contains('mb-side')), here = kids.filter(e => e.getAttribute('aria-current') === 'page');
        if (Math.abs(b.bottom - innerHeight) > 0.5 || b.left > 0.5 || b.right < innerWidth - 0.5) out.push(`not along the foot (${[b.left, b.top, b.right, b.bottom].map(Math.round)})`); if (S.scrollHeight > S.clientHeight + 1 || S.scrollWidth > S.clientWidth + 1) out.push('the page scrolls ' + (S.scrollHeight - S.clientHeight));
        if (here.length !== 1 || here[0].tagName === 'BUTTON' || kids.filter(e => e.matches('.mb-tab')).length !== 3) out.push('the page you are on: ' + here.map(e => e.textContent)); if (getComputedStyle(here[0]).boxShadow === 'none') out.push('not lit');
        for (const e of B.querySelectorAll('button, .mb-tab')) { if (!e.getClientRects().length) continue; const r = box(e), words = e.querySelector('b') || e; if (r.width < 43.5 || r.height < 43.5) out.push(`${e.id || e.textContent} ${Math.round(r.width)}x${Math.round(r.height)}`); if (e.scrollWidth > e.clientWidth + 1 || words.scrollWidth > words.clientWidth + 1) out.push(e.textContent + ' cut'); if (r.left < inset - 0.5 || r.right > innerWidth - inset + 0.5) out.push(`${e.textContent} in the margin`); if (inset && box(words).bottom > innerHeight - 21) out.push(e.textContent + ' on the home bar'); for (const w of e.querySelectorAll('.mb-w, .hsub')) if (w.scrollWidth > w.clientWidth + 1) out.push(w.textContent + ' cut'); if (parseFloat(getComputedStyle(words).fontSize) < (window.__tryline.lang.get() === 'en' ? 11 : 9)) out.push(e.textContent + ' small'); }
        const under = [...S.querySelectorAll('.wrap button, .wrap .title, .wrap .cb-next')].filter(e => e.getClientRects().length && !e.closest('[data-scroll], .hz-blist') && box(e).bottom > b.top + 0.5); if (under.length) out.push('under the bar: ' + under.slice(0, 3).map(e => e.id || e.textContent.trim().slice(0, 20)));
        return { page:S.id, tabs:kids.map(e => [Math.round(box(e).left), Math.round(box(e).right)].join('-')).join(), top:Math.round(b.top), out }; };
    }); };
    await load();
    const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/bar-${n}-${w}x${h}.png` }) : null), on = () => page.evaluate(() => window.on()), bad = [];
    // 4 and 5: every page, a club, a nation and both jobs, in each language, and with an iPhone's margins on the wide phones
    for (const l of LANGS) { if (l !== 'en') await load(l); for (const inset of w > 800 ? [0, 47] : [0]) bad.push(...(await page.evaluate(async ([l, inset]) => { const T = window.__tryline, C = T.club, H = T.coach, out = [], z = ms => new Promise(r => setTimeout(r, ms)), R = document.documentElement.style, show = id => document.getElementById(id).click();
      if (T.lang.get() !== l) out.push(`in ${T.lang.get()}, not ${l}`); for (const [k, v] of [['--sal', '47px'], ['--sar', '47px'], ['--sab', '21px']]) inset ? R.setProperty(k, v) : R.removeProperty(k);
      for (const [who, up, first, tabs] of [['a club', () => { window.club(); C.hubOpen(); }, 's-club', ['cb-play', 'hz-squad', 'hq-home']], ['a nation', () => { window.nation(); H.hub(); }, 's-coach', ['hk-play', 'hz-squad', 'hq-home']], ['both jobs', () => { window.both(); C.hubOpen(); }, 's-club', ['cb-play', 'hz-squad', 'hq-home']]]) {
        up(); await z(600); const seen = []; for (const id of [null, ...tabs]) { if (id) { show(id); await z(520); } const b = window.bar(inset); seen.push(b); for (const x of b.out) out.push(`${l}${inset ? ' iPhone' : ''} ${who}, ${b.page}: ${x}`); }
        if (seen.map(b => b.page).join() !== [first, 's-coach-sheet', 's-coach-squad', first].join()) out.push(`${who}: ${seen.map(b => b.page)}`); if (new Set(seen.map(b => b.tabs + ' ' + b.top)).size !== 1) out.push(`${l}${inset ? ' iPhone' : ''} ${who}: the tabs move: ${seen.map(b => b.tabs + ' ' + b.top).join(' / ')}`); }
      for (const k of ['--sal', '--sar', '--sab']) R.removeProperty(k); return out; }, [l, inset]))); }
    if (LANGS.length > 1 || LANGS[0] !== 'en') await load();
    ok(!bad.length, at + `the bar at the foot of every page, its tabs in one place, whole and 44px, nothing under it and no scroll, ${LANGS.length} language${LANGS.length > 1 ? 's' : ''}${bad.length ? ': ' + bad.length + ', ' + bad.slice(0, 8).join(' | ') : ''}`);
    // 6. by touch
    await page.evaluate(() => { window.club(); window.__tryline.club.hubOpen(); }); await wait(600); const mid = async sel => { const b = await page.locator(sel).first().boundingBox(); return [b.x + b.width/2, b.y + b.height/2]; }, tap = async sel => { await wait(480); await page.locator(sel).first().tap(); await wait(180); return on(); }; await shot('club');
    const round = [await tap('#cb-play'), await tap('#hz-squad'), await tap('#hq-team'), await tap('#hz-home'), await tap('#cb-squad')]; await shot('squad'); ok(round.join() === 's-coach-sheet,s-coach-squad,s-coach-sheet,s-club,s-coach-squad', at + `round the three by touch (${round})`); await tap('#hq-home');
    const cdp = await ctx.newCDPSession(page), twice = []; for (const [from, sel, want] of [['s-club', '#cb-play', 's-coach-sheet'], ['s-coach-sheet', '#hz-squad', 's-coach-squad'], ['s-coach-squad', '#hq-team', 's-coach-sheet'], ['s-coach-sheet', '#hz-home', 's-club'], ['s-club', '#cb-squad', 's-coach-squad'], ['s-coach-squad', '#hq-back', 's-club']]) { if (await on() !== from) twice.push(`on ${await on()}, not ${from}`); await wait(520); const [x, y] = await mid(sel); await page.touchscreen.tap(x, y); const t = await page.evaluate(() => new Promise(r => setTimeout(() => r((performance.timeOrigin + performance.now())/1000), 0))); await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x, y }], timestamp:t + 0.02 }); await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[], timestamp:t + 0.05 }); await wait(360); if (await on() !== want) twice.push(`${sel}: ${await on()}`); }
    ok(!twice.length, at + `each tab, and Back, tapped twice running does it once${twice.length ? ': ' + twice.join('; ') : ''}`);
    await wait(520); { const a = await mid('#cb-play'), b = await mid('#cb-squad'); await page.touchscreen.tap(...a); await wait(160); await page.touchscreen.tap(...b); await wait(300); ok(await on() === 's-coach-squad', at + 'Team, then Squad straight after it: Squad'); }
    await wait(520); await page.keyboard.press('Escape'); await wait(200); const esc = [await on()]; await wait(520); await page.keyboard.press('Escape'); await wait(200); esc.push(await on()); ok(esc.join() === 's-club,s-home', at + `Escape: the Club page, then the main menu (${esc})`);
    const pad = await page.evaluate(async () => { const T = window.__tryline, z = ms => new Promise(r => setTimeout(r, ms)), ring = () => document.querySelector('.padfocus'), out = [], go = async id => { T.setFocus(document.getElementById(id)); T.navPress(0); await z(620); };
      window.club(); T.club.hubOpen(); await z(620); T.setFocus(null); T.navMove(0, 0, 1); out.push(ring().id); T.navMove(0, 0, -1); out.push(!!ring().closest('.cb-desk')); T.navMove(0, 0, 1); T.navMove(0, 0, 1); out.push(!!ring().closest('.mbar'));
      for (const [id, first, last] of [['cb-back', 'cb-back', 'cb-go'], ['hz-back', 'hz-back', 'hz-kick'], ['hq-back', 'hq-back', 'hq-skip']]) { if (id === 'hz-back') await go('cb-play'); if (id === 'hq-back') await go('hz-squad'); T.setFocus(document.getElementById(last)); for (let i = 0; i < 9; i++) T.navMove(0, -1, 0); const l = ring().id; for (let i = 0; i < 9; i++) T.navMove(0, 1, 0); out.push(l === first && ring().id === last); T.setFocus(document.getElementById(first)); T.navMove(0, 0, -1); out.push(!ring().closest('.mbar')); }
      T.navBack(0); await z(620); out.push(window.on()); T.navBack(0); await z(300); out.push(window.on(), ring() && ring().id); T.setFocus(null); return out; });
    ok(pad.join() === 'cb-go,true,true,true,true,true,true,true,true,s-club,s-home,b-manage', at + `a controller: the gold button first, Up to the page and Down to the bar, along it from end to end on all three, Up from it, and B, then B again to the main menu with the ring on Manage, not on a Quick Match (${pad})`);
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  };
  await Promise.all([[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]].map(one));
  await browser.close(); server.close();
})();
console.log(`Manage's bar: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

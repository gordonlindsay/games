// A quick double tap on a button that changes screen never presses what comes up under it (21 Dec 2026, the owner: "fix it now").
// The playtest found it on Head Coach's Pick Team (the second tap moved the captain's armband on the team sheet), Take the Job (Pick
// Squad), Squad (a man's page), the My Career page's own buttons and Announce Squad; the card and Squad Day had their own hold (PR 72).
// Now one hold covers every screen, card and home step that comes up after a press (tapUp, src/career-life.js). This tool:
//   1. maps every button that changes screen, from the home, each of its steps and each mode's first screen, two presses deep, by
//      pressing each control on each screen it reaches (at 844x390) and noting where it goes;
//   2. at 844x390, 667x375 and 568x320, by touch and by mouse, taps each of those buttons, then taps again 30 to 300ms later on what
//      came up there: on the control now under the finger, or, where nothing is, on the new screen's nearest control. The second tap
//      must press nothing (no click reaches any control) and leave the screen as the first tap brought it;
//   3. the same control tapped 500ms after that second tap (and after the screen was drawn, on a busy machine) must be pressed (a click reaches
//      it), so a deliberate tap still works. After Skip Ahead's Stop Here, which is held longer, and after its Continue, which may bring a dilemma, a second later (LATER);
//   4. a controller's A mashed on Pick Team, Pick Squad, Tactics, Take the Job and My Career presses nothing on what comes up, until a pause;
//   5. Two Player's one button (Pick Farnham, Pick Wimbledon, Kick Off) tapped three times quickly sets only the first side;
//   6. on a slow phone (the processor slowed six times), a second tap as the team picked in the Filter comes up never starts the match under it,
//      nor one on Change Club, as the team screen comes up, picks a team there; and no phone is left with a dead button.
//   7. the cards that come down from Manage's bar have no Close to see: a tab's list, the cog's Menu and Play, Watch or Instant are put away by a tap beside them or on the button
//      that brought them, and a second tap there presses nothing on the page they covered nor brings them back; a tap after a pause does press it.
// Needs Playwright and Chromium, and says so and passes where there are none. TAPS_ONLY=<text> tests the buttons whose screen, name or
// selector contains it; TAPS_PAR sets how many pages tap at once (4; the map is always drawn by four,
// which needs no timing). TAPS_PART=<n>/<of> tests one part of it: every part maps all the
// buttons and takes its own share of them, and sections 4 to 6 are dealt out the same way, so the parts together are the whole walk
// (.github/workflows/tryline-taps.yml runs them side by side).
import { serve } from './listing-shots.mjs';
import { createRequire } from 'node:module';

let chromium = null; try { chromium = createRequire(import.meta.url)('playwright').chromium; } catch (e) { /* not installed here */ }
if (process.env.NO_BROWSER || !chromium) { console.log(`Taps: skipped, ${chromium ? 'NO_BROWSER set' : 'Playwright is not installed'}. 0 passed, 0 failed`); process.exit(0); }
let browser; try { browser = await chromium.launch(); } catch (e) { console.log('Taps: skipped, Chromium would not start (' + e.message.split('\n')[0] + '). 0 passed, 0 failed'); process.exit(0); }
const server = await serve();
const url = `http://127.0.0.1:${server.address().port}/trylinerugby/index.html`;
let passed = 0, failed = 0;
const ok = (c, msg) => { if (c) passed++; else { failed++; console.log('FAIL ' + msg); } };
const wait = ms => new Promise(r => setTimeout(r, ms));
const PAR = +(process.env.TAPS_PAR || 4), ONLY = process.env.TAPS_ONLY || '';
const [PART, PARTS] = /^[1-9]\d*\/[1-9]\d*$/.test(process.env.TAPS_PART || '1/1') ? (process.env.TAPS_PART || '1/1').split('/').map(Number) : [0, 0];
if (!PART || PART > PARTS) { console.error('TAPS_PART is <n>/<of>, 2/8 say.'); process.exit(2); }
const mine = n => n % PARTS === PART - 1;                 // is the nth thing (from 0) this part's?
const share = t => [...(t.from + t.sel + t.to)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);   // a button's own number, whatever else is on the map: each part draws its own map, and one button more or less on one of them moves no other

// a player past the first match's teaching, on Easy, in England
const SAVE = { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:5, drillSeen:['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'] } };
const START = "{ name:'Sam', pos:'B', num:10, league:'sur', cat:'men', proMode:false, club:T.teams.CLUBS[3] }";
const CLUB_SUMMER = "const C = T.club, H = T.coach; H.set(null); C.job = null; T.profile.get().age = 'adult'; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0] }); C.mode = true; while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance();";
// where the map starts: each set up by the game's own calls, which press nothing, so no hold is waiting on any of them
const SEEDS = {
  home:'T.debug.goHome()',
  play:"T.debug.goHome(); T.home.open('match')",
  playSaved:"T.debug.goHome(); T.teams.newChamp(T.teams.NATIONS[0], T.teams.NATIONS.slice(1, 6)); T.debug.goHome(); T.home.open('match')",   // Continue Championship on top of Play (the review, 25 Dec 2026)
  comps:"T.debug.goHome(); T.home.open('champ')",
  drills:"T.debug.goHome(); T.home.open('drills')",
  settings:"T.debug.goHome(); T.home.open('settings', null, 'game')",
  team:"T.debug.goHome(); T.home.open('settings', null, 'team')",
  quick:"T.debug.openTeams('quick')",
  careerNew:'T.career.set(null); T.career.newOpen()',
  careerCard:`T.career.start(${START}); T.career.open()`,
  careerHub:`T.career.start(${START}); T.career.open(); if (T.careerLife.dilemma(T.career.get())) T.careerLife.pick(0); T.careerLife.settle()`,
  coachNew:'T.coach.set(null); T.coach.newOpen()',
  // (25 Dec 2026) a seeded job here too: with any seed the player of the match was sometimes theirs, whose name opens nothing, so the button the map
  // had was not one when the double tap came. Seed 1's first Test has one of yours
  coachHub:"T.coach.start({ nat:'ENG', cat:'men', seed:1 }); T.coach.hub()",
  coachTeam:"T.coach.start({ nat:'ENG', cat:'men', seed:1 }); T.coach.announce(T.coach.squadPick(T.coach.get())); T.coach.hub()",
  coachSheet:"T.coach.start({ nat:'ENG', cat:'men', seed:1 }); T.coach.announce(T.coach.squadPick(T.coach.get())); T.coach.hub(); T.coach.sheetOpen()",
  twoPlayer:'T.debug.openJoin()',
  profile:'T.profile.profileOpen()',
  duel:'T.sduel.open()',
  store:"T.debug.goHome(); T.store.gate('hard', () => {})",
  pause:"T.debug.openTeams('quick'); document.getElementById('t-go').click(); await new Promise(r => setTimeout(r, 1500)); T.debug.pause()",
  // (the review of the hold, 21 Dec 2026: the map never reached these) the setup, Players, Create Team and Name Your Squad, a cup, the Trophy
  // Cabinet, Head Coach's season's end and its close, and half time's card
  setup:'T.profile.open()',
  players:"T.players.open('team')",
  build:'T.stamina.openBuilder(null)',
  squad:'T.stamina.openBuilder(null); T.names.open()',
  cup:"T.debug.goHome(); const K = T.cups; K.set(K.cupNew('world', { user:T.teams.natList('men').find(t => t.id === 'ENG'), cat:'men' })); K.render(); for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== 's-cup'",
  cabinet:"T.debug.goHome(); T.cups.renderCabinet('home-history'); for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== 's-cabinet'",
  coachEnd:"const H = T.coach; H.start({ nat:'ENG', cat:'men', seed:1 }); H.announce(H.squadPick(H.get())); while (H.get().stage === 'tests') H.sim(); H.hub()",
  // (Stage 6a) a seeded job: retiring is each player's own now (a peak age of 31 to 33), so a job of any seed may have nobody retiring in
  // year 1 and the map's retired name would not be there when the double tap comes; seed 1 has one, and the Under-20s' rows
  coachClose:"const H = T.coach; H.start({ nat:'ENG', cat:'men', seed:1 }); H.announce(H.squadPick(H.get())); while (H.get().stage === 'tests') H.sim(); H.advance(); H.announce(); while (H.get().stage === 'tests') H.sim(); H.advance(); H.hub()",
  // (the swap, 22 Dec 2026) the same close season with the squad full: Promote brings up Make Room, whose rows a double tap must not press
  coachFull:"const H = T.coach; H.start({ nat:'ENG', cat:'men', seed:1 }); H.announce(H.squadPick(H.get())); while (H.get().stage === 'tests') H.sim(); H.advance(); H.announce(); while (H.get().stage === 'tests') H.sim(); H.advance(); const j = H.get(); H.academy(j, H.nation(j), H.HC.max - j.pool.length); H.hub()",
  // (Club 5, 23 Dec 2026) a club's close season, and its transfer market; mapped one press deep, the hub beyond is club-call's
  clubClose:`${CLUB_SUMMER} C.paperGo()`,
  clubPaper:`${CLUB_SUMMER} C.hubOpen()`,   // the season's paper and the club's history (24 Dec 2026)
  clubHistory:`${CLUB_SUMMER} C.histOpen()`,
  clubMarket:`${CLUB_SUMMER} C.marketOpen()`,
  clubDeals:`${CLUB_SUMMER} C.dealsOpen(); C.dealsPick(j.pool.find(m => m.c === 1 || m.c === 2).id)`,   // contracts, a player picked: Release and the rest beside them (25 Dec 2026)
  clubSquad:`${CLUB_SUMMER} C.newSeason(); H.squadOpen('view'); H.squadCard(j.pool.find(m => m.pos === 2).id)`,   // a player's panel over the squad, with their contract (26 Dec 2026)
  clubSkip:`${CLUB_SUMMER} C.newSeason(); C.hubOpen(); H.skipOpen()`,   // Skip Ahead's two choices (25 Dec 2026)
  clubRun:`${CLUB_SUMMER} C.newSeason(); C.N.stop = false; C.hubOpen(); if (C.askNow(j)) C.askPick(0); H.skipOpen(); C.skipGo('auto'); T.seasonRun.frame(1)`,   // Automatic, a result at a time (26 Dec 2026), one that has been up a second
  clubStop:`${CLUB_SUMMER} C.newSeason(); C.Q.n = C.Q.kids = 0; C.N.stop = false; C.hubOpen(); H.skipOpen(); C.skipGo('auto'); T.seasonRun.all(); await new Promise(r => setTimeout(r, 500))`,   // and stopped for the halfway transfers: Transfers, or Carry On, a page that came up by itself and holds every press for its first 0.9 seconds (tapSelf, src/career-life.js)
  clubBig:`${CLUB_SUMMER} C.newSeason(); C.Q.n = C.Q.kids = 0; C.hubOpen(); for (let g = 0; g < 9 && !C.bigUp(); g++) { if (C.askNow(j)) C.askPick(0); if (H.skipped() && !document.getElementById('hg-on').hidden) document.getElementById('hg-on').click(); else C.skipGo('auto'); T.seasonRun.all(); } await new Promise(r => setTimeout(r, 500))`,   // and stopped before a big game, its card over the Club page: Pick Team or Let It Run (26 Dec 2026)
  clubHub:`${CLUB_SUMMER} C.newSeason(); for (let g = 0; g < 9 && !document.getElementById('cb-news'); g++) { if (g) H.sim(); C.hubOpen(); if (C.askNow(j)) { C.askPick(0); C.hubOpen(); } }`,   // the Club page: News and the card behind it, its rows, its section's pages, the bar and Menu (29 Dec 2026)
  clubAsk:`${CLUB_SUMMER} C.newSeason(); H.sim(); H.sim(); j.funds = 9000; j.ask = { y:j.year, used:[], at:-1, now:{ r:H.ahead(j).round, id:'dinner', who:null, young:null } }; C.hubOpen()`,   // a club dilemma (24 Dec 2026)
  clubWorks:`${CLUB_SUMMER} C.worksOpen()`,           // staff and the ground (Club 6, 24 Dec 2026)
  clubMoney:`${CLUB_SUMMER} C.newSeason(); C.moneyShow()`,   // Finances: its pages along the top, in the season, and the bar and Menu (29 Dec 2026, src/ui-manage-nav.js)
  clubTrain:`${CLUB_SUMMER} C.newSeason(); H.squadOpen('view'); T.train.open()`,   // Training (27 Dec 2026): Change's squad in the six's place with Close where Change was, and Continue where Play and Coach Takes It were (their steps: FP)
  clubTickets:`${CLUB_SUMMER} C.worksOpen('tix')`,   // ticket prices (24 Dec 2026)
  // (25 Dec 2026) sponsors with offers to sign, a match-day idea to pick, the halfway talk over its card, and the talk over a result worth one
  clubSponsors:`${CLUB_SUMMER} C.sponsorsOpen()`,
  clubIdeas:`${CLUB_SUMMER} C.newSeason(); H.sim(); C.worksOpen('day')`,
  talkHalf:"const H = T.coach; H.start({ nat:'ENG', cat:'men', seed:1 }); H.announce(H.squadPick(H.get())); H.playGo(); T.matchday.skip(); T.arcade.endHalf()",
  talkFull:"const H = T.coach; H.start({ nat:'ENG', cat:'men', seed:1 }); H.announce(H.squadPick(H.get())); H.playGo(); T.matchday.skip(); T.M.half = 2; T.M.hc.ht = [0, 21]; T.M.score = [26, 24]; T.M.tries = [4, 3]; T.arcade.endHalf(); document.getElementById('br-go').click()",
  // (26 Dec 2026) an interview over a result: its three answers and No Comment, then the headline an answer made, with Continue where the third answer was
  interview:"const H = T.coach, I = T.interview; H.start({ nat:'ENG', cat:'men', seed:1 }); H.announce(H.squadPick(H.get())); H.sheetOpen(); H.simGo(); if (!I.up()) { I.ask(); I.open(); }",
  half:"T.debug.openTeams('quick'); document.getElementById('t-go').click(); await new Promise(r => setTimeout(r, 1500)); document.getElementById('md-skip').click(); T.debug.showBreak('half')",   // the intro over, as it is 40 minutes in (its Skip intro, 3.8s long, was still up)
};
const SIZES = [[844, 390], [667, 375], [568, 320]], DELAYS = [30, 120, 210, 300];
const LATER = { '#hx-stop':1000, '#hx-go':1000 };        // ms after the second tap that a deliberate one counts, where it is not 500: a slow second tap on Stop Here left the club for Manage, so that one place is held for 0.9s (tapSelf, src/career-life.js); and so is what comes up in place of a result, a dilemma or the season's end, as somebody tapping Continue through a season would have answered it
const LEAVE = /Language|Privacy|Support|Install|Delete|Remove|Reset|Restore|Buy|Unlock|Restore Purchases|£/i;   // leaves the page, pays, or wipes a save: not pressed here

// in the page before the game: every press and every click that reaches the window (a click the hold stops goes no further than the document)
const LOG = () => {
  window.__taps = [];
  const CTRL = 'button, a[href], [role=button], [role=tab], summary, label, input, select, [data-id], [data-o], [data-v]';
  addEventListener('pointerdown', () => window.__taps.push(['down', performance.now()]), true);
  addEventListener('click', e => { const t = e.target; e.tapsOn = t && t.closest ? t.closest(CTRL) : null; }, true);   // the control as pressed, before its listener redraws it
  addEventListener('click', e => { const c = e.tapsOn; if (c) window.__taps.push(['click', performance.now(), c.id || c.className || c.tagName]); });
  addEventListener('click', () => { if (window.__seen === 0) { window.__seen = Infinity; requestAnimationFrame(() => setTimeout(() => { window.__seen = performance.now(); }, 0)); } });   // when what the first tap brought was drawn: a slow screen's hold counts from then
};
const FP = `(() => { if (!window.__tryline || window.__tapsMark !== 1) return 'reloaded'; const T = window.__tryline, scr = [...document.querySelectorAll('.screen')].find(s => !s.hidden), mods = [...document.querySelectorAll('.modal')].filter(m => !m.hidden).map(m => m.id + (m.id === 'm-interview' ? ':' + T.interview.up().step : m.id === 'm-pages' ? ':' + ((document.querySelector('.screen:not([hidden]) .mb-tab[aria-expanded="true"]') || { dataset:{} }).dataset.sec || '') : m.id === 'm-mkask' ? ':' + document.getElementById('mka-list').className.split(' ').pop() : ''));
  const step = scr && scr.id === 's-home' ? (T.home.step() || 'modes') + (T.home.step() === 'settings' ? ':' + T.home.tab() : T.home.step() === 'match' && !document.getElementById('b-gcont').hidden ? ':saved' : '') : scr && scr.id === 's-career' && !document.getElementById('cr-ask').hidden ? 'card' : scr && scr.id === 's-coach' ? T.coach.get().stage : scr && scr.id === 's-coach-close' && T.club.mode ? 'club' : scr && scr.id === 's-coach-close' && T.coach.get().pool.length >= T.coach.HC.max ? 'full' : scr && scr.id === 's-coach-squad' ? (!document.getElementById('hq-side').hidden ? 'view:man' : document.getElementById('hq-go').hidden ? 'view' : 'pick') + (T.club.mode ? ':club' + (scr.classList.contains('has-bar') ? ':bar' : '') : '') : scr && scr.id === 's-club-train' ? (!document.getElementById('tn-list').hidden ? 'squad' : document.getElementById('tn-on') ? 'done' : 'six') : scr && /^s-club-(works|market|deals|sponsors|money|leagues|info)$/.test(scr.id) ? [scr.id === 's-club-works' ? T.club.worksState().tab : '', scr.classList.contains('has-bar') ? 'bar' : ''].filter(Boolean).join(':') : scr && scr.id === 's-setup' && T.profile.run() ? 'step' + T.profile.run().step : '';   // the card over the hub; Head Coach's hub at each stage (Pick Squad, then Pick Team), its close season with the squad full (the swap's Make Room), its squad to pick or to look at, and a club's, which has more pages beside it; a club's page with the bar (in the season) or its own head, and Staff & Ground, Tickets and Fundraising apart; the setup's step
  return [scr ? scr.id : '-', step, mods.join('+'), T.M && !T.M.demo ? 'match' : ''].join('|'); })()`;
const VIS = `const vis = e => !e.hidden && !e.closest('[hidden], [inert]') && !e.disabled && e.getBoundingClientRect().width > 0 && getComputedStyle(e).visibility !== 'hidden';
  const CTRL = 'button, a[href], [role=button], [role=tab], summary, label, input[type=checkbox], input[type=radio], [data-id], [data-o], [data-v]';
  const layerOf = () => window.__tryline.debug.navLayer() || [...document.querySelectorAll('.screen')].find(s => !s.hidden);`;
const CANDS = `(() => { ${VIS} const layer = layerOf(); if (!layer) return [];
  const sel = e => { if (e.id) return '#' + CSS.escape(e.id); const p = []; let x = e; while (x && !x.id) { p.unshift(':nth-child(' + ([...x.parentNode.children].indexOf(x) + 1) + ')'); x = x.parentNode; } return '#' + CSS.escape(x.id) + ' > ' + p.join(' > '); };
  const all = [...layer.querySelectorAll(CTRL)].filter(vis), top = all.filter(e => !all.some(o => o !== e && o.contains(e)));
  return [...new Set(top.map(sel))].map(s => { const e = document.querySelector(s); return [s, (e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 40)]; }); })()`;

/* What a page keeps for as long as its tab is open, emptied: the saves are cleared at every load (contextOf), and this was not. A country pressed in
   the setup leaves its language there to go on in, so the next screen opened in French, where Australia loads the page again and Argentina, in Spanish
   after Spain, does not: a map no phone has, and screens on it that never came up (25 Dec 2026). */
const fresh = page => page.evaluate(() => { try { sessionStorage.clear(); } catch (e) { /* a blank page has none */ } }).catch(() => {});
/* The game loaded afresh. A press can set off a load of its own (Add Player, a country in the setup), and on a slow machine that is still on its way
   when this one starts: one breaks the other off, and so on down the line of screens, each lost without a word (25 Dec 2026). So it is tried again. */
async function load(page) {
  await fresh(page);
  for (let n = 1; ; n++) try { await page.goto(url, { waitUntil:'load' }); return; } catch (e) { if (n > 5 || !/interrupted by another navigation|ERR_ABORTED/.test(e.message)) throw e; await wait(200*n); }
}
async function at(page, seed, path, settle = false) {   // a fresh page, the seed, then the path's buttons pressed by the game's own click (no pointer: nothing held)
  await load(page); await page.evaluate(() => document.fonts.ready);
  await page.evaluate(s => new Function('T', 'return (async () => { T.seasonRun.HX.hand = true; ' + s + ' })()')(window.__tryline), SEEDS[seed]);   // hand: Automatic's results wait for the walk (src/ui-coach-run.js), or the page would move on under the finger
  for (const s of path) { if (!await page.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, s)) return false; await wait(60); }
  await page.evaluate(() => { window.__tapsMark = 1; });   // gone if a press reloads the page (a language, another player)
  await wait(settle ? 600 : 80);   // as a person looks before pressing: the card's and Squad Day's own holds (careerAskAt, hkSquadAt) start with any call
  return true;
}
async function pool(jobs, run, contexts) {   // jobs run PAR at a time, each worker with a page per context
  let i = 0;
  await Promise.all(Array.from({ length:Math.min(PAR, jobs.length) }, async () => {
    const pages = new Map();
    const pageFor = async k => { if (!pages.has(k)) { const p = await contexts[k].newPage(); p.errors = []; p.on('pageerror', e => p.errors.push(e.message)); pages.set(k, p); } return pages.get(k); };
    while (i < jobs.length) {
      const job = jobs[i++]; try { await run(job, pageFor); } catch (e) { job.error = e.message.split('\n')[0]; }
      for (const p of pages.values()) if (p.url() !== 'about:blank') { await fresh(p); await p.goto('about:blank').catch(() => {}); }   // a page left on the game goes on drawing its match: six a worker, and the one being tapped had to share with them
    }
    for (const p of pages.values()) await p.close();
  }));
}
/* A page is made in a context of its own (24 Dec 2026). They shared one, so one storage: each load clears it (below), the game loads again when another
   tab changes who is playing (playersStorage, src/ui-players.js), and two pages could set each other off without end. Every screen still to be mapped by
   a page caught in it was then left out without a word, Head Coach's among them. */
const contexts = {};
const contextOf = (w, h, touch) => ({ async newPage() {
  const c = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
  await c.addInitScript(s => { try { localStorage.clear(); localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
  await c.addInitScript(LOG);
  // (28 Dec 2026) no WebGL: these machines have no graphics chip, and six pages drawing the 3D players in software left Second Half's first picture too late to be double tapped in time. The presses are the same with the pictures of before; the 3D ones have their own checks
  await c.addInitScript(() => { for (const C of [window.HTMLCanvasElement, window.OffscreenCanvas]) { if (!C) continue; const real = C.prototype.getContext; C.prototype.getContext = function (kind, ...o) { return /webgl/i.test(kind) ? null : real.call(this, kind, ...o); }; } });
  const p = await c.newPage(), close = p.close.bind(p); p.close = async () => { await close(); await c.close(); };
  return p;
} });
for (const [w, h] of SIZES) for (const touch of [true, false]) contexts[`${w}x${h} ${touch ? 'touch' : 'mouse'}`] = contextOf(w, h, touch);
const MAP = '844x390 mouse';

try {
  // 1. the map: each screen reached, each control on it pressed once, where it went
  const t0 = Date.now(), seen = new Map(), map = [], lost = [], queue = Object.keys(SEEDS).map(seed => ({ seed, path:[], depth:seed.startsWith('club') ? 1 : 0 }));
  let active = 0;
  await Promise.all(Array.from({ length:4 }, async () => {
    const page = await contexts[MAP].newPage();
    for (;;) {
      if (!queue.length) { if (!active) break; await wait(100); continue; }
      const st = queue.shift(); active++;
      try {
        if (!await at(page, st.seed, st.path)) continue;
        const from = await page.evaluate(FP);
        if (seen.has(from)) continue;
        seen.set(from, st);
        for (const [sel, name] of await page.evaluate(CANDS)) {
          if (LEAVE.test(name)) continue;
          let up = false;   // the pages of a context share one storage, so a page can load as another has just saved its club: only the screen first seen counts
          for (let n = 0; n < 5 && !up; n++) up = await at(page, st.seed, st.path) && await page.evaluate(FP) === from;
          if (!up) continue;
          const u0 = page.url();
          if (!await page.evaluate(s => { const e = document.querySelector(s); if (!e) return false; e.click(); return true; }, sel).catch(() => false)) continue;
          await wait(250);
          if (page.url() !== u0) continue;
          const to = await page.evaluate(FP).catch(() => null);
          if (!to || to === from || to === 'reloaded') continue;   // the page itself again (a language, another player): not a screen of this one
          map.push({ from, seed:st.seed, path:st.path, sel, name, to });
          if (st.depth < 2 && !seen.has(to)) queue.push({ seed:st.seed, path:[...st.path, sel], depth:st.depth + (/\|m-pages:/.test(to) ? 0 : 1) });   // a tab's list is no page of its own: what it opens is one press deep, as when the pages were a row (29 Dec 2026)
        }
      } catch (e) { lost.push(`${st.seed} ${st.path.join(' ')}: ${e.message.split('\n')[0].slice(0, 120)}`); } finally { active--; }
    }
    await page.close();
  }));
  map.sort((a, b) => (a.from + a.sel).localeCompare(b.from + b.sel));
  const screens = new Set(map.flatMap(t => [t.from, t.to]));
  console.log(`The map: ${map.length} buttons that change screen, across ${screens.size} screens, cards and steps (${((Date.now() - t0)/1000).toFixed(0)}s)`);
  for (const t of map) console.log(`  ${t.from.replace(/\|+$/, '')}  [${t.name}]  ->  ${t.to.replace(/\|+$/, '')}`);
  ok(!lost.length, `every screen reached could be mapped (${lost.length} lost: ${lost.slice(0, 3).join('; ')})`);
  for (const want of ['s-coach|squad||  #hk-play', 's-coach|tests||  #hk-play', 's-coach-new|||  #hk-go', 's-coach|squad||  #hk-squad', 's-coach-squad|pick||  #hq-go', 's-career|||  #cr-player', 's-seven|||  #seven-back'])
    ok(map.some(t => `${t.from}  ${t.sel}` === want), `the map has ${want.replace(/\|+/, ' ').replace(/\|/g, '')}, one the playtest found`);
  ok(map.some(t => t.from === 's-coach-squad|view||' && t.to === 's-coach-squad|view:man||') && map.some(t => t.from === 's-coach-squad|view:man||' && t.to.startsWith('s-coach-player')), 'the map has Head Coach\'s Squad opening a player\'s panel, and that their page, one the playtest found');
  { const on = name => map.some(t => t.from === 's-setup|step0||' && t.name === name); ok(on('New Zealand') && !on('Argentina'), 'each screen is opened on a clean tab: in the setup New Zealand goes straight on, and Argentina loads the page again in Spanish'); }
  // (26 Dec 2026) how a page works, behind its ?: the ? and its Close are double tapped with the rest, on a list, a panel and a page of tiles. Where the page has the bar it is
  // in Menu (29 Dec 2026): Menu's card, its Help and what that brings up, on Training, Money and Fundraising
  for (const [scr, q] of [['s-club-works', '#wk-help'], ['s-club-market', '#mk-help'], ['s-club-deals', '#dl-help'], ['s-club-sponsors', '#sp-help'], ['s-club-history', '#hl-help'], ['s-coach-close', '#hy-help'], ['s-duel', '#du-help']]) { const up = map.find(t => t.from.startsWith(scr) && t.sel === q); ok(up && /m-hkey/.test(up.to), `the map has the ? on ${scr}, and the card it brings up (${up ? up.to : 'none'})`); }
  for (const scr of ['s-club-train|six', 's-club-money|bar', 's-club-works|day:bar']) { const menu = map.find(t => t.from === scr + '||' && t.to === scr + '|m-menu|'), help = map.find(t => t.from === scr + '|m-menu|' && t.sel === '#mn-help');
    ok(menu && help && /m-hkey/.test(help.to) && ['#mn-set', '#mn-main'].every(q => map.some(t => t.from === scr + '|m-menu|' && t.sel === q && t.to.startsWith('s-home'))), `the map has the cog's Menu on ${scr.replace('|', ' ')}, its Settings, its Main Menu, and its Help with the card that brings up (${help ? help.to : 'none'})`); }
  // the bar's sections and each section's pages, in the list a tap on its tab brings down, from the Club page and from Money; and the card Kick Off's own button brings up, with its three ways to play. How each is put away is 7
  for (const [scr, tabs] of [['s-club|', { home:'#cb-home', squad:'#cb-squad', team:'#cb-play', fin:'#cb-fin' }], ['s-club-money|bar', { home:'#cm-home', squad:'#cm-squad', team:'#cm-team', fin:'#cm-fin' }]])
    for (const [sec, pages] of [['home', ['s-club-leagues|bar', 's-club-works|works:bar', 's-club-info|bar']], ['squad', ['s-coach-squad|view:club:bar', 's-club-market|bar', 's-club-deals|bar', 's-club-train|six']], ['team', ['s-coach-sheet|']], ['fin', ['s-club-money|bar', 's-club-works|tix:bar', 's-club-sponsors|bar', 's-club-works|day:bar']]]) {
      const up = map.find(t => t.from === scr + '||' && t.sel === tabs[sec]), on = map.filter(t => t.from === `${scr}|m-pages:${sec}|`).map(t => t.to), none = pages.filter(p => !on.includes(p + '||')); ok(up && up.to === `${scr}|m-pages:${sec}|` && !none.length && (sec !== 'team' || on.length === 3), `the map has the bar's ${tabs[sec]} on ${scr.replace('|', ' ')}, its list, and every page in it (${up ? up.to : 'none'}; ${none.join(', ') || 'all'})`); }
  // (30 Dec 2026) Home, first in the bar: the Club page in one tap, from Money and from a page of each other section
  for (const [scr, q] of [['s-club-money|bar', '#cm-hm'], ['s-club-leagues|bar', '#lg-hm'], ['s-club-market|bar', '#mk-hm']]) { const up = map.find(t => t.from === scr + '||' && t.sel === q); ok(up && up.to === 's-club|||', `the map has the bar's Home on ${scr.replace('|', ' ')}, to the Club page (${up ? up.to : 'none'})`); }
  ok(map.some(t => t.from === 's-coach-sheet|||' && t.sel === '#hz-how' && t.to === 's-coach-sheet||m-how|') && ['#hz-play', '#hz-watch', '#hz-sim'].every(q => map.some(t => t.from === 's-coach-sheet||m-how|' && t.sel === q && t.to === 's-coach-sheet|||')), 'the map has Play, Watch and Instant, on the card under their button');
  // (27 Dec 2026) Transfers' Search: each of its three choices' cards, one picked on it, and its Close; and a shirt's name on Squad, to Search at that shirt
  // (28 Dec 2026) told apart by what they ask: as one screen, whichever page got to one first was the one mapped, and Where has a single choice in a first season
  // (29 Dec 2026) once on each: in the close season, and with the bar
  for (const [what, least] of [['pos', 8], ['where', 1], ['age', 2]]) { const at = 'm-mkask:' + what, on = map.filter(t => t.from.endsWith('|' + at + '|'));
    ok(['', 'bar'].every(v => map.filter(t => t.from === `s-club-market|${v}||` && t.to === `s-club-market|${v}|${at}|`).length === 1) && on.some(t => t.sel === '#mka-close') && on.filter(t => t.sel !== '#mka-close' && t.to.startsWith('s-club-market') && !/m-mkask/.test(t.to)).length >= least, `the map has Search's ${what} card on Transfers, and what can be picked there (${on.length})`); }
  ok(map.some(t => t.from.startsWith('s-coach-squad') && /^\d ?[A-Z]|Search: /.test(t.name) && t.to.startsWith('s-club-market')), 'and a shirt\'s name on Squad, to Search at it');
  for (const [q, to] of [['#tn-change', 's-club-train|squad||'], ['#tn-coach', 's-club-train|done||'], ['#tn-go', '-||m-practice|match']]) { const up = map.find(t => t.from === 's-club-train|six||' && t.sel === q); ok(up && up.to === to, `the map has Training's ${q}, and what it brings up (${up ? up.to : 'none'})`); }
  ok(map.some(t => /m-hkey/.test(t.from) && t.sel === '#hk-keyclose' && !/m-hkey/.test(t.to)), 'and the card\'s Close');
  // (26 Dec 2026) the news, and the big game's card, which comes up by itself
  ok(map.some(t => t.sel === '#cb-news' && /m-hkey/.test(t.to)), 'the map has the news on the Club page, and its card'); ok(map.some(t => /m-big/.test(t.from) && t.sel === '#bg-run' && !/m-big/.test(t.to)) && map.some(t => /m-big/.test(t.from) && t.sel === '#bg-go' && t.to.startsWith('s-coach-sheet')), 'and the big game\'s card: Let It Run, and Pick Team to the team page');
  // a long list of like buttons (the Filter's clubs, the training games) tested by its first, a middle and its last;
  // and a page in a tab's list, which is one list whichever page it hangs over, from three of them
  const groups = new Map();
  for (const t of map) { const k = t.from.replace(/^.*\|(m-pages:\w+)\|$/, '$1') + ' ' + t.sel.replace(/:nth-child\(\d+\)/g, 'n') + ' ' + t.to; if (!groups.has(k)) groups.set(k, []); groups.get(k).push(t); }
  const whole = [...groups.values()].flatMap(g => [...new Set([g[0], g[Math.floor(g.length/2)], g[g.length - 1]])])
    .filter(t => !ONLY || (t.from + t.name + t.sel).includes(ONLY));
  const tested = whole.filter(t => mine(share(t)));
  if (PARTS > 1) console.log(`Part ${PART} of ${PARTS}: ${tested.length} of the ${whole.length} to test`);
  console.log(`Tested: ${tested.length} of them (each long list of like buttons by its first, middle and last), at ${SIZES.map(s => s.join('x')).join(', ')}, by touch and by mouse`);

  // 2 and 3. the double tap, and the deliberate tap after it
  const jobs = [];
  tested.forEach((t, i) => Object.keys(contexts).forEach((k, j) => jobs.push({ t, k, d:DELAYS[(i + j) % DELAYS.length] })));
  await pool(jobs, async (job, pageFor) => {
    const { t, k, d } = job, page = await pageFor(k), touch = k.endsWith('touch');
    const tap = q => (touch ? page.touchscreen.tap(q.x, q.y) : page.mouse.click(q.x, q.y));
    for (let attempt = 0; attempt < 5; attempt++) {   // a busy machine can be slower than a finger: a try whose second press came too late is tried again
      page.errors.length = 0; job.third = null;
      if (!await at(page, t.seed, t.path, true)) { job.skip = 'its screen would not come up'; return; }
      const p = await page.evaluate(s => {   // a point on the button the finger can reach: its middle, or the first point on it that is not covered
        const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block:'nearest', inline:'nearest' });
        const r = e.getBoundingClientRect();
        for (const [fx, fy] of [[0.5, 0.5], [0.3, 0.5], [0.7, 0.5], [0.5, 0.3], [0.5, 0.7]]) { const x = r.left + r.width*fx, y = r.top + r.height*fy, h = document.elementFromPoint(x, y); if (h && e.contains(h) && x >= 0 && y >= 0 && x < innerWidth && y < innerHeight) return { x, y }; }
        return null; }, t.sel);
      if (!p) { job.skip = 'not on the screen at this size'; return; }
      await page.evaluate(() => { window.__taps.length = 0; window.__seen = 0; });
      await tap(p); const t1 = Date.now();
      job.fp1 = await page.evaluate(FP).catch(() => 'reloaded');   // where the first tap went
      await wait(Math.max(0, d - (Date.now() - t1)));
      await tap(p); const t2 = Date.now();   // the second tap of the double tap, at the same point
      await wait(150);
      const r = await page.evaluate(`(() => { ${VIS} const fp = ${FP}, log = window.__taps.slice(), p = ${JSON.stringify(p)}, layer = layerOf();
        const under = document.elementFromPoint(p.x, p.y), u = under && under.closest(CTRL);
        let q = null, on = null;
        if (u && vis(u) && layer && layer.contains(u)) { q = p; on = u.id || u.className; }
        else { let bd = Infinity;   // nothing under the finger: the new screen's nearest control a tap can reach, for the deliberate tap
          for (const e of layer ? layer.querySelectorAll(CTRL) : []) { if (!vis(e)) continue; const b = e.getBoundingClientRect(), x = b.left + b.width/2, y = b.top + b.height/2, h = document.elementFromPoint(x, y);
            if (!h || !e.contains(h) || x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue; const dd = Math.hypot(x - p.x, y - p.y); if (dd < bd) { bd = dd; q = { x, y }; on = e.id || e.className; } } }
        return { fp, log, q, on, under:q === p }; })()`).catch(() => ({ fp:'reloaded', log:[], q:null, on:null, under:false }));
      const downs = r.log.filter(e => e[0] === 'down'), clicks = r.log.filter(e => e[0] === 'click');
      const first = clicks.find(e => !downs[1] || e[1] < downs[1][1]);   // the first tap's click, logged once its listeners have run: the new screen is up
      job.gap = downs[1] && first ? downs[1][1] - first[1] : null;
      if (job.gap != null && job.gap > 320 && attempt < 4) continue;
      job.fp2 = r.fp; job.on = r.on; job.under = r.under;
      job.landed = clicks.filter(e => downs[1] && e[1] > downs[1][1]).map(e => e[2]);
      if (job.fp1 === t.from) { job.skip = 'no screen change at this size'; return; }
      if (r.q && job.fp2 === job.fp1 && job.fp1 !== 'reloaded') {   // 500ms after the second tap (LATER), a deliberate tap on the new screen's control: it counts
        await page.waitForFunction(() => window.__seen !== Infinity, null, { polling:10, timeout:10000 }).catch(() => {});
        const ms = LATER[t.sel] || 500; await wait(Math.max(0, ms - (Date.now() - t2), ms - await page.evaluate(ms => (window.__seen ? performance.now() - window.__seen : ms), ms)));
        await page.evaluate(() => { window.__taps.length = 0; });
        await tap(r.q); await wait(150);
        job.third = await page.evaluate(`(() => ${FP} === 'reloaded' ? ['the page reloaded'] : window.__taps.filter(e => e[0] === 'click').map(e => e[2]))()`).catch(() => ['the page reloaded']);   // a language pressed loads the page again
      }
      break;
    }
    job.errors = page.errors.slice();
  }, contexts);

  const byButton = new Map();
  for (const j of jobs) { const key = `${j.t.from.replace(/\|+$/, '')} [${j.t.name}]`; if (!byButton.has(key)) byButton.set(key, []); byButton.get(key).push(j); }
  let collisions = 0, nearest = 0, skipped = 0, slow = 0, gaps = [];
  for (const [key, js] of byButton) {
    const bad = [], late = [];
    for (const j of js) {
      if (j.error) { bad.push(`${j.k}: ${j.error}`); continue; }
      if (j.skip) { skipped++; continue; }
      if (j.gap != null && j.gap > 320) { slow++; continue; }
      if (j.gap != null) gaps.push(j.gap);
      if (j.on) { if (j.under) collisions++; else nearest++; }
      if (j.landed.length || j.fp2 !== j.fp1) bad.push(`${j.k}, ${Math.round(j.gap)}ms: the second tap pressed ${j.landed.join(', ') || 'nothing'}${j.fp2 !== j.fp1 ? ` and went on to ${j.fp2}` : ''}`);
      if (j.third && !j.third.length) late.push(`${j.k}: ${j.on}`);
      if (j.errors.length) bad.push(`${j.k}: page errors ${j.errors.join('; ')}`);
    }
    // (the review of the hold, 21 Dec 2026) a button whose every try was skipped or too slow would pass untested: at least one of its six must count
    const counted = js.filter(j => !j.error && !j.skip && !(j.gap != null && j.gap > 320)).length;
    ok(counted > 0, `${key}: double-tapped at least once (${counted} of ${js.length}: ${js.filter(j => j.skip || j.gap > 320).map(j => `${j.k} ${j.skip || 'too slow five times'}`).join('; ') || 'none skipped'})`);
    const went = js.find(j => j.fp1);
    ok(!bad.length, `${key} -> ${went ? went.fp1.replace(/\|+$/, '') : '?'}: a double tap's second presses nothing (${bad.join('; ') || js.filter(j => !j.skip).map(j => `${j.k} ${Math.round(j.gap)}ms on ${j.on || 'nothing'}`).join('; ')})`);
    ok(!late.length, `${key}: the same tap 500ms after the second is pressed (${late.join('; ') || 'all'})`);
  }
  gaps.sort((a, b) => a - b);

  console.log(`Double taps: ${jobs.length - skipped - slow} (${skipped} not on the screen or no screen change at that size, ${slow} too slow five times on a busy machine); the second landing on a control of the new screen ${collisions} times (the rest on bare screen, the deliberate tap then on its nearest control: ${nearest}); from the new screen up to the second press ${Math.round(gaps[0])} to ${Math.round(gaps[gaps.length - 1])}ms`);
  // 4. a controller mashed (the review of the hold, 21 Dec 2026): A on a button that changes screen, then A again and again, 150 to 350ms
  //    apart. The first A on the new screen only puts the ring on, with no click to hold, and the third A pressed the screen's own button
  //    (Pick Team's Play: the match, past the team sheet; Pick Squad's Announce Squad; Take the Job's Pick Squad). Each A after the first
  //    presses nothing; A after a pause (600ms) presses as it should.
  const PADS = [['coachTeam', 'hk-now', 'Pick Team'], ['coachHub', 'hk-now', 'Pick Squad'], ['coachTeam', 'hk-play', 'Tactics'], ['coachHub', 'hk-play', 'Tactics on Squad Day'], ['coachNew', 'hk-go', 'Take the Job'], ['careerHub', 'cr-player', 'My Career']]
    .filter(([seed, id, name], i) => (!ONLY || (seed + id + name).includes(ONLY)) && mine(i));
  if (PADS.length) { const page = await contexts[MAP].newPage();
    for (const [seed, id, name] of PADS) {
      const bad = [];
      for (const gap of [150, 200, 250, 300, 350]) {
        await at(page, seed, [], true);
        if (!await page.evaluate(id => { const T = window.__tryline, e = document.getElementById(id); if (!e || e.hidden) return false; T.debug.setDev('pad'); T.home.ring(e); return T.debug.focus() === e; }, id)) { bad.push(`${gap}ms: ${id} would not take the ring`); continue; }
        const steps = [], w0 = Date.now();
        for (let k = 0; k < 5; k++) {
          await wait(Math.max(0, k*gap + (k === 4 ? 600 : 0) - (Date.now() - w0)));   // the fifth after a pause
          steps.push(await page.evaluate(() => { const T = window.__tryline, n = window.__taps.length; T.navPress(0); return window.__taps.slice(n).filter(e => e[0] === 'click').map(e => e[2]); }));
        }
        const fp = await page.evaluate(FP);
        if (!steps[0].length) bad.push(`${gap}ms: the first A pressed nothing`);
        const through = steps.slice(1, 4).flat();
        if (through.length) bad.push(`${gap}ms: A pressed ${through.join(', ')}`);
        if (!steps[4].length) bad.push(`${gap}ms: A after a pause pressed nothing (${fp})`);
      }
      ok(!bad.length, `${name} by a controller: A mashed 150 to 350ms apart presses nothing on what comes up, A after a pause does (${bad.join('; ') || 'all'})`);
    }
    await page.close(); }

  // 5. a button that stays but says a new thing (the review of the hold, 21 Dec 2026): Two Player's team screen, whose one button is Pick
  //    Farnham, then Pick Wimbledon, then Kick Off. Three quick taps picked both sides and kicked off before the second player chose; now the
  //    second and third press nothing, and a tap after a pause picks the second side as it should.
  if (mine(4) && (!ONLY || 'Two Player Pick'.includes(ONLY) || ONLY === 't-go')) for (const k of ['844x390 touch', '844x390 mouse', '568x320 touch']) {
    const page = await contexts[k].newPage(), touch = k.endsWith('touch'), bad = [];
    for (const gap of [100, 150, 250, 350]) {
      await at(page, 'twoPlayer', ['#j-go'], true);
      const p = await page.evaluate(() => { const b = document.getElementById('t-go'); if (!b || b.hidden) return null; b.scrollIntoView({ block:'nearest' }); const r = b.getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
      if (!p) { bad.push(`${gap}ms: no Pick button`); continue; }
      const label = () => page.evaluate(() => document.getElementById('t-go').textContent.trim());
      const l0 = await label(), w0 = Date.now(), n0 = await page.evaluate(() => window.__taps.length);
      for (let j = 0; j < 3; j++) { await wait(Math.max(0, j*gap - (Date.now() - w0))); await (touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)); }
      await wait(150);
      const c = await page.evaluate(n => window.__taps.slice(n).filter(e => e[0] === 'click').map(e => e[2]), n0), fp = await page.evaluate(FP), l1 = await label();
      if (c.length !== 1 || !fp.startsWith('s-teams') || l1 === l0) bad.push(`${gap}ms: "${l0}" tapped three times pressed ${c.length} (${c.join(', ')}), now ${fp.replace(/\|+$/, '')} "${l1}"`);
      await wait(600);
      const n1 = await page.evaluate(() => window.__taps.length);
      await (touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y)); await wait(150);
      const c2 = await page.evaluate(n => window.__taps.slice(n).filter(e => e[0] === 'click').map(e => e[2]), n1);
      if (c2.length !== 1) bad.push(`${gap}ms: "${l1}" tapped after a pause pressed ${c2.length}`);
    }
    ok(!bad.length, `Two Player's team screen at ${k}: Pick, Pick and Kick Off tapped 100 to 350ms apart sets only the first side, a tap after a pause the second (${bad.join('; ') || 'all'})`);
    await page.close();
  }

  // 6. a slow phone (24 Dec 2026): a team in the Filter lies over Kick Off. Putting the team on the screen took so long that the Filter's
  //    moment for a second tap (FL_TAP, src/ui-menus.js) had gone by the time it was drawn, and a second tap then started the match. The
  //    second tap lands within 320ms of the screen being drawn (a try that lands later is tried again); one after a pause does start it.
  if (mine(5) && (!ONLY || 'slow phone Filter'.includes(ONLY) || 's-teams||m-filter'.includes(ONLY))) {
    const page = await contexts['667x375 touch'].newPage(), cdp = await page.context().newCDPSession(page), bad = [];
    const slow = rate => cdp.send('Emulation.setCPUThrottlingRate', { rate });
    for (const gap of [20, 120]) for (let attempt = 0; attempt < 5; attempt++) {
      await slow(1); await at(page, 'quick', ['#t-find'], true);
      const p = await page.evaluate(() => {   // a team's row, at a point that has Kick Off under it; and when the screen after it is drawn, and when each finger lands
        window.__drawn = 0; window.__landed = [];
        addEventListener('click', () => { if (!window.__drawn) { window.__drawn = Infinity; requestAnimationFrame(() => setTimeout(() => { window.__drawn = performance.now(); }, 0)); } });
        addEventListener('pointerdown', e => window.__landed.push(e.timeStamp), true); window.__taps.length = 0;
        const g = document.getElementById('t-go').getBoundingClientRect();
        for (const e of document.querySelectorAll('#m-filter .fl-r.fl-t')) { const r = e.getBoundingClientRect(), x = (Math.max(r.left, g.left) + Math.min(r.right, g.right))/2, y = (Math.max(r.top, g.top) + Math.min(r.bottom, g.bottom))/2, h = document.elementFromPoint(x, y);
          if (r.left < g.right && r.right > g.left && r.top < g.bottom && r.bottom > g.top && h && e.contains(h)) return { x, y }; }
        return null; });
      if (!p) { bad.push(`${gap}ms: no team lies over Kick Off`); break; }
      await slow(6); await page.touchscreen.tap(p.x, p.y);
      await page.waitForFunction(() => window.__drawn > 0 && window.__drawn < Infinity, null, { polling:10, timeout:10000 });
      await wait(gap); await page.touchscreen.tap(p.x, p.y);
      await wait(700); await slow(1); await wait(200);
      const late = await page.evaluate(() => window.__landed[1] - window.__drawn);
      if (!(late <= 320)) { if (attempt === 4) bad.push(`${gap}ms: too slow five times`); continue; }
      const fp = await page.evaluate(FP), c = await page.evaluate(() => window.__taps.filter(e => e[0] === 'click').map(e => e[2]));
      if (fp !== 's-teams|||' || c.length !== 1) bad.push(`${Math.round(late)}ms after it was drawn: pressed ${c.join(', ')}, now ${fp.replace(/\|+$/, '')}`);
      else { await page.touchscreen.tap(p.x, p.y); await wait(400); const f2 = await page.evaluate(FP); if (!f2.endsWith('match')) bad.push(`Kick Off after a pause did nothing (${f2})`); }
      break;
    }
    ok(!bad.length, `a slow phone's Filter: a second tap as the picked team comes up starts nothing, Kick Off after a pause does (${bad.join('; ') || 'all'})`);
    await page.close();
  }
  // the same on Change Club (25 Dec 2026), whose place on the team screen has a team under it: every screen's hold (tapMark, src/career-life.js)
  // counted from before the screen could be seen, so a second tap 300ms after it was drawn picked a team too (made certain by 300ms more
  // before the drawing); and a tap whose own work took longer than the hold (600ms more of it) left no hold at all. The second taps land
  // within 320ms of the drawing, as above. One 500ms after it counts.
  if (mine(6) && (!ONLY || 'slow phone Change Club'.includes(ONLY) || 's-career-new||'.includes(ONLY) || 's-teams||'.includes(ONLY))) for (const k of ['568x320 touch', '667x375 touch', '844x390 touch']) {
    const page = await contexts[k].newPage(), cdp = await page.context().newCDPSession(page), bad = [], said = [];
    const slow = rate => cdp.send('Emulation.setCPUThrottlingRate', { rate });
    for (const [gap, work, draw] of [[60, 0, 0], [220, 0, 0], [300, 0, 0], [300, 0, 300], [120, 600, 0], [500, 0, 0]]) for (let attempt = 0; attempt < 5; attempt++) {
      await slow(1); await at(page, 'careerNew', [], true);
      const p = await page.evaluate(([work, draw]) => {
        window.__drawn = 0; window.__landed = []; const b = document.getElementById('cn-change');
        const busy = ms => { const t = performance.now(); while (performance.now() - t < ms); };
        b.addEventListener('click', () => busy(work), true);
        addEventListener('click', () => { if (!window.__drawn) { busy(draw); window.__drawn = Infinity; requestAnimationFrame(() => setTimeout(() => { window.__drawn = performance.now(); }, 0)); } });
        addEventListener('pointerdown', e => window.__landed.push(e.timeStamp), true); window.__taps.length = 0;
        b.scrollIntoView({ block:'nearest' }); const r = b.getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; }, [work, draw]);
      await slow(6); await page.touchscreen.tap(p.x, p.y);
      await page.waitForFunction(() => window.__drawn > 0 && window.__drawn < Infinity, null, { polling:10, timeout:10000 });
      await wait(await page.evaluate(gap => window.__drawn + gap - performance.now(), gap)); await page.touchscreen.tap(p.x, p.y);
      await wait(500); await slow(1); await wait(200);
      const r = await page.evaluate(() => ({ late:window.__landed[1] - window.__drawn, c:window.__taps.filter(e => e[0] === 'click').map(e => e[2]) })), fp = await page.evaluate(FP);
      if (gap < 500 && !(r.late <= 320)) { if (attempt === 4) bad.push(`${gap}ms: too slow five times`); continue; }
      if (gap < 500 ? r.c.length !== 1 || fp !== 's-teams|||' : r.c.length !== 2) bad.push(`${Math.round(r.late)}ms after it was drawn${work || draw ? `, ${work || draw}ms more ${work ? 'work' : 'drawing'}` : ''}: pressed ${r.c.join(', ')}, now ${fp.replace(/\|+$/, '')}`); else said.push(Math.round(r.late));
      break;
    }
    ok(!bad.length, `a slow phone's Change Club at ${k}: a second tap as the team screen comes up picks nothing, one 500ms after it is drawn does (${bad.join('; ') || said.join(', ') + 'ms'})`);
    await page.close();
  }
  // Continue Championship on top of Play pressed Competitions' own button, and a click inside a click has no finger of its own, so a device stalled
  // past the hold as it was tapped held nothing on the hub: on a small iPad (1133x744), where Play Match lies under its top third, a second tap played the match unseen
  if (mine(7) && (!ONLY || 'stalled Continue Championship'.includes(ONLY))) {
    const page = await contextOf(1133, 744, true).newPage(), said = []; let bad = 0, under = 0;
    for (const stall of [0, 500, 900]) {
      await at(page, 'playSaved', [], true);
      const p = await page.evaluate(stall => { const b = document.getElementById('b-gcont'), r = b.getBoundingClientRect(); b.addEventListener('click', () => { const t = performance.now(); while (performance.now() - t < stall); }, true); window.__taps.length = 0; window.__seen = 0; return { x:r.left + r.width/2, y:r.top + r.height*0.2 }; }, stall);
      await page.touchscreen.tap(p.x, p.y); await page.waitForFunction(() => window.__seen > 0 && window.__seen < Infinity, null, { polling:10, timeout:10000 });
      const on = await page.evaluate(p => { const e = document.elementFromPoint(p.x, p.y), c = e && e.closest('button'); return c ? c.id : ''; }, p); if (on) under++;
      await wait(60); await page.touchscreen.tap(p.x, p.y); await wait(500);
      const fp = await page.evaluate(FP); if (fp !== 's-hub|||') bad++; said.push(`${stall}ms: ${on || 'nothing'} under it, now ${fp.replace(/\|+$/, '')}`);
    }
    ok(!bad && under === 3, `Continue Championship on Play tapped twice at 1133x744 on a device stalled for a moment: the hub stays (${said.join('; ')})`);
    await page.close();
  }
  // and no phone is left with a dead button: a press from a phone whose taps' clock runs behind the page's was read as one from before the screen, and
  // a screen whose drawing is never told of (no frame comes) as one not yet seen, so every later tap in the same place was held for good
  if (mine(7) && (!ONLY || 'never a dead button'.includes(ONLY))) for (const [what, off, stop, pause] of [["a phone whose taps' clock is two seconds behind", -2, false, 900], ['a screen whose drawing is never told of', 0, true, 3700]]) {
    const page = await contexts['568x320 touch'].newPage(), cdp = await page.context().newCDPSession(page);
    await at(page, 'careerNew', [], true); await page.waitForFunction(() => performance.now() > 2600);   // Chromium takes no time from before the page: past the two seconds first
    const p = await page.evaluate(stop => { const b = document.getElementById('cn-change'); b.scrollIntoView({ block:'nearest' }); if (stop) window.requestAnimationFrame = () => 1; window.__taps.length = 0; const r = b.getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; }, stop);
    const tap = async () => { const timestamp = Date.now()/1000 + off; await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[p], timestamp }); await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[], timestamp:timestamp + 0.03 }); await wait(200); };
    await tap(); const up = await page.evaluate(FP); await wait(pause - 200); await tap();
    const c = await page.evaluate(() => window.__taps.filter(e => e[0] === 'click').map(e => e[2]));
    ok(up === 's-teams|||' && c.length === 2, `${what}: a tap ${pause}ms after Change Club, in the same place, is pressed (${c.join(', ')})`);
    await page.close();
  }
  // 7. Manage's cards put away (29 Dec 2026, src/ui-manage-nav.js): twice quickly beside one, over a button of the page under it, or twice on what brought it
  const CARDS = [['coachSheet', '#hz-team', 'm-pages', 's-coach-sheet|||'], ['coachSheet', '#s-coach-sheet [data-mn-menu]', 'm-menu', 's-coach-sheet|||'], ['coachSheet', '#hz-how', 'm-how', 's-coach-sheet|||']];
  for (const [n, [seed, sel, id, home]] of CARDS.entries()) { if (!mine(n) || (ONLY && !(home + sel + id).includes(ONLY))) continue;
    const bad = []; let done = 0;
    for (const k of Object.keys(contexts)) { const page = await contexts[k].newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); const tap = q => (k.endsWith('touch') ? page.touchscreen.tap(q.x, q.y) : page.mouse.click(q.x, q.y));
      for (const [way, d] of [['beside it', 60], ['beside it', 250], ['on its button', 60], ['on its button', 250]]) for (let attempt = 0; attempt < 5; attempt++) {
        await at(page, seed, [], true); const mid = await page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; }, sel);
        await tap(mid); await wait(700); if ((await page.evaluate(FP)).split('|')[2].split(':')[0] !== id) { bad.push(`${k}: ${sel} did not bring ${id}`); break; }
        const p = way === 'on its button' ? mid : await page.evaluate(`(() => { ${VIS} const M = document.getElementById('${id}'), S = [...document.querySelectorAll('.screen')].find(s => !s.hidden); M.style.visibility = 'hidden'; const spots = [...S.querySelectorAll(CTRL)].filter(e => vis(e) && !e.closest('.mbar')).map(e => { const r = e.getBoundingClientRect(), q = { x:r.left + r.width/2, y:r.top + r.height/2 }, h = document.elementFromPoint(q.x, q.y); return h && e.contains(h) ? q : null; }).filter(Boolean); M.style.visibility = ''; return spots.find(q => document.elementFromPoint(q.x, q.y) === M) || null; })()`);
        if (!p) { bad.push(`${k}: no button of the page beside ${id}`); break; }
        await page.evaluate(() => { window.__taps.length = 0; }); await tap(p); const t1 = Date.now(), one = await page.evaluate(FP); await wait(Math.max(0, d - (Date.now() - t1))); await tap(p); await wait(200);
        const [two, log] = await page.evaluate(`[${FP}, window.__taps.slice()]`), downs = log.filter(e => e[0] === 'down'); if (downs[1][1] - downs[0][1] > 320) { if (attempt === 4) bad.push(`${k}, ${way}: too slow five times`); continue; }
        const landed = log.filter(e => e[0] === 'click' && e[1] > downs[1][1]).map(e => e[2]); done++;
        if (one !== home || two !== home || landed.length) bad.push(`${k}, ${way}, ${d}ms: ${one}, then ${two}${landed.length ? ', pressed ' + landed.join(', ') : ''}`);
        else { await wait(500); await page.evaluate(() => { window.__taps.length = 0; }); await tap(p); await wait(150); if (!await page.evaluate(() => window.__taps.some(e => e[0] === 'click'))) bad.push(`${k}, ${way}, ${d}ms: a tap after a pause pressed nothing`); }
        break; }
      if (errors.length) bad.push(`${k}: page errors ${errors.join('; ')}`); await page.close(); }
    ok(!bad.length && done > 0, `${id} from ${sel}: put away by a tap beside it or on its button, a second at once pressing nothing and one after a pause pressing (${bad.join('; ') || done + ' ways'})`); }
} finally { await browser.close(); server.close(); }

console.log(`Taps: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// Automatic, a result at a time (s-coach-run, src/ui-coach-run.js; the owner, 26 Dec 2026: "Skipping ahead, I think you should still stop for results, moments to get, to be able to
// see what's going on with the season. Effectively, automatically just continue rather than skip right to the end"; asked how, "Every result, by itself"). Headless, seeded, the check
// holding the clock (T.seasonRun.HX.hand), so nothing waits a real second for a result:
//   1. a club, in three unions: the same season to the byte as Instant one by one, through the page with a hand on it: paused, hurried, stopped and pressed again, the app left, and the
//      app closed on a result and opened again; each result in the save before it is seen; one card a game, its score the book's, its place the table's, the results under it the ones
//      before it, and what it says comes next what does
//   2. both jobs over seasons with their summers, the Tests and the club's games in the calendar's order; and a nation alone, window after window: the same again
//   3. where it stops, each on its own screen: a dilemma, whose answer carries it on; the halfway transfers as they open, and in the red only with somebody to sign; Squad Day; a window's
//      end; a target missed twice running; the season's end, and never past it; the Full Game
//   4. its buttons, the words for what matters (none of the bad ones where the board only cheers), and what Minis, Kids and Juniors see; no money on a nation's
// and in the browser (TRYLINE_PLAYWRIGHT=1), at five phone sizes with real touches:
//   5. nothing scrolls, is cut or is under the bar, and the buttons are 44px and clear of an iPhone's margins: a club, a nation and both jobs, result after result
//   6. Pause, Carry On, Faster, Slower, Stop Here, Escape, Android's Back and a controller's B; the app hidden, the focus lost, the phone turned upright: paused, and still so on the way back
//   7. a finger tapping all through a season answers no dilemma and presses nothing that comes up by itself; nor does one resting since before it came up, nor a single tap half a
//      second after; a press after a pause counts
//   8. the game's own clock runs it; its buttons are never drawn again (the focus and a controller's ring stay); a result is said once; with reduced motion asked for nothing slides
// node tools/season-run.mjs        (SEED 7; RUN_SEEDS=4 seasons a union, RUN_SIZES=568x320 one size; VERBOSE=1 lists every check, SHOTS=dir keeps pictures)
import fs from 'node:fs';
import { langs } from './langs.mjs';
process.env.SEED ??= '7';
const { T, reseed, fire, fireDoc } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, S = T.store, R = T.seasonRun, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}, KEY = 'tryline.v1'; let writes = 0;
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { writes++; memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const settings = D.settings(), setAge = v => { T.profile.get().age = v; }; settings.played = 99; settings.kids = false; settings.diff = 1; setAge('adult'); S.setTier('full');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), ids = c => [...html.matchAll(new RegExp(`class="${c}[^"]*" id="([^"]+)"`, 'g'))].map(m => m[1]), SCREENS = ids('screen'), CARDS = ids('modal'), qsa = document.querySelectorAll;
for (const id of CARDS) $(id).hidden = true; document.querySelectorAll = sel => (sel === '.screen' ? SCREENS.map($) : sel === '.modal' ? CARDS.map($) : sel === '.screen, .modal' ? [...SCREENS, ...CARDS].map($) : qsa(sel));   // every screen and card of the page, so the one up is the only one up (the harness knows a few)
const on = () => SCREENS.filter(id => !$(id).hidden).join() || 'none', text = id => $(id).textContent.replace(/\u00a0/g, ' ');
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const plain = j => { const q = copy(j); for (const k of ['skip', 'layer', 'chose']) delete q[k]; for (const k of ['season', 'cup']) if (q[k]) delete q[k].id; return canon(q); };   // the job, without the buttons last pressed and the two ids read from the clock
const Q0 = [C.Q.n, C.Q.kids], asks = yes => { [C.Q.n, C.Q.kids] = yes ? Q0 : [0, 0]; };
const COUNTY = { ENG:'SUR' }, club = (seed, union = 'ENG') => { D.goHome(); H.set(null); C.job = null; const at = { union, county:COUNTY[union] || null }, j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; return j; };
/* A window or a season opened on the same chance whoever opens it: its draw is the game's to make, and nothing between two of them may move a result. */
const turn = f => { const h = H.get(), j = C.job; reseed([...canon([h && [h.year, h.win, h.stage, h.seed], j && [j.year, j.stage, j.seed]])].reduce((a, c) => (a*31 + c.charCodeAt(0)) | 0, 7)); return f(); };
const nation = (nat, seed) => { D.goHome(); C.job = null; C.mode = false; H.set(null); return H.start({ nat, cat:'men', seed }); };
const both = seed => { reseed(900 + seed); asks(false); const j = club(700 + seed); for (let y = 1; y <= 2; y++) { while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); if (y === 1) C.newSeason(); } asks(true); if (j.stage !== 'close') return null; j.offered = true; if (!C.callTake()) return null; C.newSeason(); C.mode = true; return j; };   // the Call taken after two seasons
const ANSWERS = [1, 0, 1, 1, 0, 0, 1, 0]; let rndHand = 1; const hand = () => { rndHand = (rndHand*1103515245 + 12345) % 2147483648; return rndHand/2147483648; };
R.HX.hand = true;

/* ---------- a season seen through by the page, a hand on it ---------- */
const auto = () => { H.skipOpen(); if (C.mode) C.skipGo('auto'); else H.skipGo('window'); }, home = () => (C.job ? C.hubOpen() : H.hub());
/* What the result on the page says, against the book: the faults in words. seen: the club's games before it; before: the place it had. */
function faults(v, seen, before) {
  const out = [], isClub = / · Season \d+$/.test(v.eyebrow), j = isClub ? C.job : H.get();
  if (!v.word || !v.title || v.sides.length !== 2 || !v.next[0] || !v.say) out.push('a gap in it');
  if (text('hx-title') !== v.title || text('hx-eyebrow') !== v.eyebrow || !$('hx-main').innerHTML.includes('hx-card ' + v.res)) out.push('not what is drawn');
  if (isClub) {
    const G = C.yourGames(j), r = +/\d+/.exec(v.title)[0] - 1, g = G.findIndex(x => x.r === r), m = j.mine[r], isHome = g >= 0 && G[g].p[0] === j.id, q = copy(j);
    if (g !== seen) out.push(`game ${g + 1} shown as the ${seen + 1}th`); if (!m) return [...out, 'not in the book'];
    const [us, them] = isHome ? [m.hs, m.as] : [m.as, m.hs]; if (v.sides[0].pts !== us || v.sides[1].pts !== them || v.sides[0].side.id !== j.id || v.sides[1].side.id !== G[g].p[isHome ? 1 : 0]) out.push('not the book\'s score');
    if (v.res !== (us > them ? 'w' : us < them ? 'l' : 'd') || !v.where[0].startsWith(isHome ? 'Home' : 'Away') || v.sides[0].lo !== us < them || v.sides[1].lo !== them < us) out.push('the wrong word for it');
    for (const k of Object.keys(q.mine)) if (+k > r) delete q.mine[k]; if (Object.keys(q.mine).length !== Object.keys(j.mine).length) q.stage = 'tests';   // both jobs: a later game may be in the book already
    const last = C.lastRound(q), table = C.table(q, C.your(q), last), place = table.findIndex(x => x.id === j.id) + 1, me = v.T.rows.find(x => x.me);
    if (v.T.place !== place || !me || me.n !== place || v.T.rows.length !== Math.min(6, table.length) || v.T.rows.some(x => table[x.n - 1].id !== x.id || table[x.n - 1].Pts !== x.pts)) out.push(`the table's place is ${place}, not ${v.T.place}`);
    if (before && v.moved !== before - place) out.push(`moved ${before - place}, not ${v.moved}`);
    if (v.past.length !== g || v.past.some((p, i) => { const x = G[g - 1 - i], w = j.mine[x.r], h = x.p[0] === j.id; return p.lbl !== `Round ${x.r + 1}` || p.side.id !== x.p[h ? 1 : 0] || p.us !== (h ? w.hs : w.as) || p.them !== (h ? w.as : w.hs); })) out.push('the results before it');
  } else {
    const W = j.season || j.tests || j.cup, u = W.user | 0, mine = rd => [].concat(rd).find(x => x.h === u || x.a === u), x = mine(W.results.filter(mine).pop() || []);   // your last match in it: a World Cup's others may have played since
    if (!x) return [...out, 'no Test in the book']; const [us, them] = x.h === u ? [x.hs, x.as] : [x.as, x.hs]; if (v.sides[0].pts !== us || v.sides[1].pts !== them || v.sides[1].side.name !== W.teams[x.h === u ? x.a : x.h].name) out.push(`not the Test's score (${v.sides.map(s => s.pts)}, not ${us},${them})`);
    if (j.season) { const T6 = v.T.rows, me = T6.find(y => y.me); if (T6.length !== 6 || !me || me.n !== v.T.place || T6.some((y, i) => i && y.pts > T6[i - 1].pts)) out.push('the Championship\'s table'); }
    if (j.tests && (v.T.ties.length !== 3 || !v.T.ties[j.tests.results.length - 1].now || v.T.ties.filter(t => t.res).length !== j.tests.results.length)) out.push('the Summer Tests'); if (j.cup && !v.T.head) out.push('what a World Cup match meant');
    if (/Crowd|Tickets|Transfer|Money/.test([...v.where, ...v.matter, v.news, v.say, $('hx-main').innerHTML].join(' '))) out.push('money on a nation\'s');
  }
  return out;
}
const savedJobs = () => { const s = JSON.parse(memory[KEY]); return canon([s.club, s.coach]); }, liveJobs = () => canon([C.job, H.get()]), noRound = t => { const [c, n] = JSON.parse(t); if (c) delete c.round; return canon([c, n]); };   // noRound: a club loaded in a round it sits out is on its next one
/* What came, against what the page said comes next: the next result's round, side and ground, or the screen it stops on. A dilemma comes before the game that was said. */
const BRINGS = [[/^Transfers$/, 's-coach-skipped'], [/^Season’s End$/, 's-club-end'], [/^End of the /, 's-coach-end,s-coach-skipped'], [/Squad Day$/, 's-coach-squad']];
const broken = (said, v) => { const stop = BRINGS.find(b => b[0].test(said)); if (!v) return !(stop ? stop[1] : 's-club-ask').split(',').includes(on()); return !!stop || said.replace(/^[^,]*, /, '').split(' v ')[0] !== v.title.split(' of ')[0] || said.split(' v ')[1] !== `${v.sides[1].side.name} · ${v.where[0].split(' · ')[0]}`; };
/* The game opened again from what is in the save, on another run of chance. */
function reload(seed) { const age = T.profile.get().age, was = liveJobs(); reseed(seed); C.job = null; H.set(null); X.restore(JSON.parse(memory[KEY])); setAge(age); C.mode = !!C.job; if (noRound(liveJobs()) !== noRound(was)) reload.lost = (reload.lost || 0) + 1; home(); }
/* On to `end`: every result looked at, with something done to it now and then; every stop answered as a player would. { seen, bad, did, stops } */
function through(seed, end) {
  rndHand = seed*77 + 1; const seen = [], bad = [], did = { closed:0, stopped:0, paused:0, left:0, speed:0 }, stops = {}, opens = { told:0, cut:0 }; let last = {}, i = 0, said = null, tried = 0, next = C.job ? C.games(C.job) : 0, unseen = 0, test = false;   // next: the club's next game to be shown; unseen: those of a Test week whose Test's card was the last one seen
  const count = k => { stops[k] = (stops[k] || 0) + 1; };
  home();
  for (let g = 0; g < 4000 && !end(); g++) {
    const at = on(), X0 = R.state();
    if (at !== 's-coach-run') { if (said && broken(said)) bad.push(`said "${said}", then ${at}`); said = null; }
    if (at === 's-coach-run') {
      tried = 0; const v = X0.v, isClub = / · Season \d+$/.test(v.eyebrow), key = (isClub ? 'club' : 'nation') + v.eyebrow;
      if (said && broken(said, v)) bad.push(`said "${said}", then ${v.title} v ${v.sides[1].side.name}, ${v.where[0]}`);
      for (const f of faults(v, next, last[isClub])) bad.push(`${v.eyebrow} ${v.title}: ${f}`); last[isClub] = v.T.place; if (isClub) next++;
      test = !isClub; R.frame(0); if (text('hx-live') !== v.say) bad.push('not said'); if (savedJobs() !== liveJobs()) bad.push(`${v.title}: seen before it was saved`);
      seen.push({ key, club:isClub, title:v.title }); said = v.next[0];
      const x = hand(), title = v.title, open = /transfer window is open/.test(v.matter[0]); if (open) { opens.told++; if (x < 0.2) opens.cut++; }   // cut: left on the very result that opened the window, whose card has said so
      if (x < 0.1) { did.closed++; reload(1000 + g); said = null; continue; }   // the app closed on it: opened again on the hub
      if (x < 0.2) { did.stopped++; $('hx-stop').click(); if (R.state() || on() === 's-coach-run') bad.push('Stop Here went on'); said = null; continue; }
      if (x < 0.35) { did.paused++; $('hx-pause').click(); if (text('hx-pause') !== 'Carry On') bad.push('Pause says ' + text('hx-pause')); R.frame(60); if (R.state() !== X0 || X0.v !== v) bad.push('paused, it went on'); $('hx-pause').click(); if (text('hx-pause') !== 'Pause') bad.push('Carry On says ' + text('hx-pause')); }
      else if (x < 0.45) { did.left++; fire('blur'); R.frame(60); fire('focus'); fireDoc('visibilitychange'); R.frame(60); if (X0.v !== v || !X0.paused) bad.push('left, it went on'); $('hx-pause').click(); }
      else if (x < 0.55) { did.speed++; $('hx-fast').click(); }
      const need = R.need(); R.frame(need*0.6); if (X0.v !== v || text('hx-title') !== title) bad.push('it went on early'); R.frame(need*0.41); if (R.state() === X0 && X0.v === v) bad.push('its time up, it stayed'); continue;
    }
    if (C.job && C.job.stage === 'tests') { const g = C.games(C.job); if (g > next) { if (test) unseen += g - next; else bad.push(`${g - next} games never shown`); } next = g; }
    if (++tried > 12) { bad.push('nothing more to press: ' + at); break; }
    if (at === 's-club-ask') { count('dilemma'); const run = !!C.run(); C.askTap(ANSWERS[i++ % 8]); if (run && on() !== 's-coach-run' && !['s-club-ask', 's-coach-skipped', 's-club-end', 's-coach-squad', 's-coach-end'].includes(on())) bad.push('answered, then ' + on()); continue; }
    if (at === 's-coach-skipped') { count(H.skipped().stop ? H.skipped().stop.id : 'none'); $('hg-go').click(); continue; }
    if (at === 's-club-market') { $('mk-back').click(); continue; }
    if (at === 's-coach-squad') { count('squad'); H.announce(H.squadPick(H.get())); home(); continue; }
    if (at === 's-coach-end') { count('window'); turn(() => $('hv-go').click()); continue; }
    if (at === 's-club-end') { count('season'); turn(() => $('cv-go').click()); next = 0; continue; }
    if (at === 's-club-paper') { C.paperGo(); continue; }
    if (at === 's-coach-close') { if (C.job && C.job.stage !== 'close') { bad.push('a close season too soon'); break; } turn(() => { if (C.job) C.newSeason(); else { H.youthAuto(H.get()); H.newYear(); } }); next = 0; home(); continue; }
    if (at === 's-club' || at === 's-coach') { last = { true:C.job && C.games(C.job) ? C.placeNow(C.job) : 0 }; auto(); continue; }
    bad.push('left on ' + at); break;
  }
  return { seen, bad, did, stops, unseen, opens };
}

// 1. a club: the same season to the byte, whatever is done to it
{
  const N = +process.env.RUN_SEEDS || 4, sum = { closed:0, stopped:0, paused:0, left:0, speed:0 }, stops = {}, opens = { told:0, cut:0 }; let same = 0, n = 0, games = 0, cards = 0; const bad = []; asks(true);
  for (const u of ['ENG', 'FRA', 'JPN']) for (let seed = 1; seed <= N; seed++) {
    n++; reseed(seed); const a = club(500 + seed, u); let i = 0; while (a.stage === 'tests') { if (C.askNow(a)) C.askPick(ANSWERS[i++ % 8]); a.sheet = null; delete a.away; H.sim(); a.sheet = null; delete a.away; } const one = plain(a), G = C.yourGames(a).length; games += G;   // Instant one by one, Pick For Me's seven each time
    reseed(seed); club(500 + seed, u); const r = through(seed, () => C.job.stage !== 'tests' && on() === 's-club-end');
    cards += r.seen.length; if (plain(C.job) === one) same++; else bad.push(`${u} ${seed} differs in ${Object.keys(a).filter(k => canon(a[k]) !== canon(C.job[k])).join()}`); if (r.seen.length !== G) bad.push(`${u} ${seed}: ${r.seen.length} results of ${G}`);
    bad.push(...r.bad.slice(0, 3).map(x => `${u} ${seed}: ${x}`)); for (const k in sum) sum[k] += r.did[k]; for (const k in opens) opens[k] += r.opens[k]; for (const k in r.stops) stops[k] = (stops[k] || 0) + r.stops[k];
  }
  ok(same === n && cards === games && !bad.length, `a club, ${n} seasons in three unions: the same to the byte as Instant one by one in ${same}, ${cards} results of ${games} each shown once as the book, the table and the next one have it${bad.length ? ': ' + bad.length + ', ' + bad.slice(0, 5).join(' | ') : ''}`);
  ok((n < 12 || Object.values(sum).every(x => x >= n/2)) && !reload.lost, `on the way: closed and opened ${sum.closed} times with nothing lost, stopped ${sum.stopped}, paused ${sum.paused}, left ${sum.left}, hurried or slowed ${sum.speed}${reload.lost ? '; lost ' + reload.lost : ''}`);
  ok(stops.dilemma >= n && opens.told === n && stops.window === n - opens.cut && Object.keys(stops).every(k => ['dilemma', 'window'].includes(k)), `it stopped for ${stops.dilemma} dilemmas, and for the halfway transfers ${stops.window} times, the season's one time each but ${opens.cut} where it was left on the result that opened them (${JSON.stringify(stops)})`);
}

// 2. both jobs, and a nation alone
{
  asks(true); let same = 0, n = 0, tests = 0, clubs = 0, missed = 0; const bad = [], stops = {}, sum = { closed:0, stopped:0 };
  const over = () => C.job.stage === 'close' && H.get().stage === 'close';
  for (let seed = 1; seed <= 3; seed++) {
    let j = both(seed); if (!j) continue; let i = 0; const before = H.get().totals.tests;   // step by step: whoever is next, by Instant
    for (let g = 0; g < 300 && !over(); g++) {
      const hc = H.get();
      if (C.nationDue()) { C.mode = false; if (hc.stage === 'squad') H.announce(H.squadPick(hc)); else if (hc.stage === 'tests') { hc.sheet = null; H.sim(); hc.sheet = null; j.sheet = null; delete j.away; } else turn(() => H.advance()); C.mode = true; continue; }
      if (j.stage === 'done') { turn(() => C.advance()); C.hubOpen(); if (on() === 's-club-paper') C.paperGo(); continue; } if (C.askNow(j)) C.askPick(ANSWERS[i++ % 8]); j.sheet = null; delete j.away; H.sim(); j.sheet = null; delete j.away;
    }
    const one = [plain(j), plain(H.get())], G = C.yourGames(j).length, news = H.get().totals.tests; if (!both(seed)) continue; n++; const r = through(seed, over);
    const t = r.seen.filter(x => !x.club).length, c = r.seen.length - t; tests += t; clubs += c; if (plain(C.job) === one[0] && plain(H.get()) === one[1]) same++; else bad.push(`${seed} differs in ${Object.keys(C.job).filter(k => canon(JSON.parse(one[0])[k]) !== canon(JSON.parse(plain(C.job))[k])).join()} / ${Object.keys(H.get()).filter(k => canon(JSON.parse(one[1])[k]) !== canon(JSON.parse(plain(H.get()))[k])).join()}`);
    bad.push(...r.bad.slice(0, 3).map(x => `${seed}: ${x}`)); if (c + r.unseen !== G || t !== news - before) bad.push(`${seed}: ${c} club games and ${r.unseen} unseen of ${G}, ${t} Tests of ${news - before}`); missed += r.unseen; for (const k in sum) sum[k] += r.did[k]; for (const k in r.stops) stops[k] = (stops[k] || 0) + r.stops[k];
    const first = r.seen.findIndex(x => !x.club), order = r.seen.slice(first, first + 4).map(x => (x.club ? 'c' : 'T')).join(''); if (!/^Tc/.test(order)) bad.push(`${seed}: the first Test, then ${order}`);
  }
  ok(n >= 2 && same === n && !bad.length, `both jobs, ${n} seasons with their summers: the club and the nation the same to the byte in ${same}; ${tests} Tests and ${clubs} club games, in the calendar's order, closed ${sum.closed} and stopped ${sum.stopped} times (${missed} times on a Test whose week's club game was in the book already)${bad.length ? ': ' + bad.slice(0, 5).join(' | ') : ''}`);
  ok(stops.squad >= 1 && stops.window >= 2*n && stops.season === n, `both jobs stop for Squad Day (${stops.squad}), the halfway transfers and a window's end (${stops.window}) and the season's end (${stops.season})`);
  C.job = null; let ns = 0, m = 0, shown = 0, played = 0; const nb = [], kinds = new Set(), nst = {};
  for (const [nat, seed] of [['ENG', 1], ['WAL', 2], ['JPN', 3], ['NZL', 4]]) {
    const until = k => () => (H.get().year - 1)*2 + (H.get().win === 'champ' ? 0 : 1) >= k && H.get().stage === 'squad';
    reseed(seed); nation(nat, seed); while (!until(8)()) { const hc = H.get(); if (hc.stage === 'squad') H.announce(H.squadPick(hc)); else if (hc.stage === 'tests') { hc.sheet = null; H.sim(); hc.sheet = null; } else if (hc.stage === 'done') turn(() => H.advance()); else turn(() => { H.youthAuto(hc); H.newYear(); }); } const one = plain(H.get()), t = H.get().totals.tests;
    reseed(seed); nation(nat, seed); const r = through(seed, until(8)); m++; shown += r.seen.length; played += t; for (const x of r.seen) kinds.add(x.key.split(' · ').pop()); if (plain(H.get()) === one) ns++; else nb.push(`${nat} differs in ${Object.keys(H.get()).filter(k => canon(JSON.parse(one)[k]) !== canon(JSON.parse(plain(H.get()))[k])).join()}`); nb.push(...r.bad.slice(0, 3).map(x => `${nat}: ${x}`)); for (const k in r.stops) nst[k] = (nst[k] || 0) + r.stops[k];
  }
  ok(ns === m && shown === played && !nb.length && kinds.size === 3, `a nation alone, ${m} of them for four years: the same to the byte in ${ns}, ${shown} Tests of ${played} shown (${[...kinds].join(', ')})${nb.length ? ': ' + nb.slice(0, 5).join(' | ') : ''}`);
  ok(nst.window === 8*m && Object.keys(nst).every(k => ['window', 'target'].includes(k)), `it stops at each window's end (${JSON.stringify(nst)})`);
}

// 3. where it stops
{
  asks(true); let j = club(71); C.hubOpen(); if (C.askNow(j)) C.askPick(0); $('hx-stop').click(); auto(); ok(on() === 's-coach-run' && R.state().v.title.startsWith('Round 1 of'), 'Automatic: the first result, at once');
  let rounds = 0; while (on() === 's-coach-run') { rounds++; R.step(); } const at = C.games(j); ok(on() === 's-club-ask' && C.run().tests === rounds && at === rounds && !R.state(), `a dilemma: its own screen, nothing more played (${rounds} games)`);
  C.askTap(1); ok(on() === 's-coach-run' && C.games(j) === at + 1 && !C.askNow(j), 'its answer goes back to the run: the next result'); R.all(); while (C.run()) { C.askTap(0); R.all(); }
  ok(on() === 's-coach-skipped' && R.done().stop.id === 'window' && R.done().tests === C.midAt(j)[0] && /window is open/.test(text('hg-line')) && /Transfers/.test($('hg-go').innerHTML), 'the halfway transfers as they open: the summary, with what was played since Automatic was first pressed'); $('hg-go').click(); ok(on() === 's-club-market', 'its button opens the market');
  C.hubOpen(); if (C.askNow(j)) C.askPick(0); auto(); ok(on() === 's-coach-run' && !/transfer window/.test(R.state().v.matter[0]), 'pressed again there: played on, not stopped for it twice'); R.all(); while (C.run()) { C.askTap(0); R.all(); }
  const y = [j.year, j.stage, C.games(j)].join(), end = plain(j); ok(on() === 's-club-end' && j.stage === 'done' && R.done().seasons.length === 1 && R.done().tests + C.midAt(j)[0] === C.yourGames(j).length, `the season's end: straight to its own screen (${y})`);
  C.skipGo('auto'); ok(on() === 's-club-end' && plain(j) === end && !R.state(), 'Automatic pressed on it: never past it'); C.advance(); C.hubOpen(); if (on() === 's-club-paper') C.paperGo(); ok(on() === 's-coach-close', 'the close season is yours');
  // in the red at halfway: it stops only with somebody to sign
  asks(false); for (const [men, want] of [[14, 's-club-end'], [13, 's-coach-skipped']]) { j = club(73); C.hubOpen(); auto(); while (C.games(j) < C.midAt(j)[0] - 1) R.step(); j.funds = -5000; j.pool.splice(men); const can = () => C.marketFree(j).some(x => !C.signWhy(j, x)); R.step(); const yes = [C.marketWhy(j), can(), R.state().v.matter[0]].join(' '); R.all(); while (C.run()) { C.askTap(0); R.all(); }
    ok(on() === want && (men === 13 ? R.done().stop.id === 'window' && /^red true .*transfer window/.test(yes) : /^red false/.test(yes) && !/transfer window/.test(yes)), `in the red at halfway with ${men} players: ${men === 13 ? 'it stops, for a free agent to make up the squad' : 'nothing to do there, so it plays on'} (${yes}, ${on()})`); }
  // the nation's: Squad Day, a window's end, a target missed twice running
  let hc = nation('SCO', 31); H.hub(); const day = on(); H.announce(H.squadPick(hc)); H.hub(); auto(); ok(day === 's-coach' && on() === 's-coach-run' && R.state().v.eyebrow === 'Scotland · Championship', 'a nation\'s Automatic: its first Test'); R.all(); ok(on() === 's-coach-end' && hc.stage === 'done' && R.done().tests === 5 && !R.done().stop, 'the window\'s end: its own screen');
  let missed = ''; for (let g = 0; g < 40 && !missed; g++) { if (hc.stage === 'done') H.advance(); if (hc.stage === 'close') { H.youthAuto(hc); H.newYear(); } H.hub(); auto(); R.all(); if (R.done().stop) missed = R.done().stop.id + ' ' + on(); } $('hg-go').click(); ok(missed === 'target s-coach-skipped' && on() === 's-coach-end', `a target missed twice running: said on the summary, then the window's end (${missed})`);
  // both jobs: Squad Day itself, the squad yours to pick, and on from there
  j = both(2); asks(false); home(); for (let g = 0; g < 4 && on() !== 's-coach-squad'; g++) { auto(); R.all(); } ok(on() === 's-coach-squad' && R.done().stop.id === 'squad' && !C.mode && H.get().stage === 'squad' && !$('s-coach-squad').classList.contains('has-bar'), 'both jobs: the nation\'s Squad Day opens, its squad to pick');
  H.announce(H.squadPick(H.get())); home(); auto(); ok(on() === 's-coach-run' && R.state().v.eyebrow === 'England · Championship' && R.state().v.title === 'Round 1 of 5', 'and pressed again it plays on, from the first Test'); $('hx-stop').click(); C.job = null; H.set(null);
  // the Full Game
  S.setTier('free'); asks(false); j = club(75); C.hubOpen(); auto(); let free = 0; while (on() === 's-coach-run') { free++; R.step(); } ok(free === 6 && C.games(j) === 6 && on() === 's-manage' && !$('m-store').hidden && j.stage === 'tests', `the free tier: ${free} games, then the Full Game's card over Manage, the club kept`); $('m-store').hidden = true;
  hc = nation('IRE', 6); H.announce(H.squadPick(hc)); H.hub(); auto(); R.all(); ok(hc.stage === 'done' && on() === 's-coach-end', 'a nation\'s free Championship: to its end'); S.setTier('full');
}

// 4. its buttons, what matters, and the young
{
  R.fast(false); asks(false); let j = club(81); C.hubOpen(); auto(); const X0 = R.state(), v = X0.v; ok(R.HX.normal === 2.6 && R.HX.fast === 1.2 && R.HX.more === 0.9 && R.need() === 2.6 + (v.more ? 0.9 : 0), `2.6 seconds a result (${R.need()})`);
  R.frame(1); const p = X0.p; $('hx-fast').click(); ok(text('hx-fast') === 'Slower' && X0.p === p && R.need() === 1.2 + (v.more ? 0.9 : 0), 'Faster: 1.2 seconds, the line where it was'); R.step(); ok(text('hx-fast') === 'Slower' && R.fast(), 'and it stays on'); $('hx-stop').click(); ok(on() === 's-club' && C.games(j) === 2 && !R.state(), 'Stop Here: the hub, at the next game');
  auto(); ok(text('hx-fast') === 'Slower' && R.need() < 2.2, 'and into the next run, till Slower'); $('hx-fast').click(); ok(text('hx-fast') === 'Faster' && !R.fast(), 'Slower');
  const Y = R.state(); fireDoc('visibilitychange'); document.hidden = true; fireDoc('visibilitychange'); document.hidden = false; fireDoc('visibilitychange'); R.frame(9); ok(R.state() === Y && Y.paused && text('hx-pause') === 'Carry On' && /^Paused/.test(text('hx-next')), `hidden and shown again: paused (${text('hx-next')})`); $('hx-pause').click();
  $('m-store').hidden = false; R.frame(0.01); $('m-store').hidden = true; R.frame(9); ok(R.state() === Y && Y.paused, 'a card over it: paused, and still when the card has gone'); $('hx-pause').click(); ok(!Y.paused, 'Carry On');
  const w0 = writes; R.step(); ok(writes === w0 + 1, 'a result, a save'); $('hx-stop').click();
  // what matters, against the table; none of the bad ones on Kids, where the board only cheers
  const said = {}, off = []; const lines = kids => { for (let seed = 1; seed <= 5; seed++) { settings.kids = kids; settings.diff = kids ? 0 : 1; j = club(500 + seed*13, seed % 2 ? 'ENG' : 'FRA'); for (let y = 1; y <= 2; y++) { C.hubOpen(); auto(); let was = 0; const i = C.your(j), top = i === j.chain.length - 1, floor = !i, n = j.chain[i].ids.length;
    while (on() === 's-coach-run' || on() === 's-coach-skipped') { if (on() === 's-coach-skipped') { C.hubOpen(); auto(); continue; } const q = R.state().v, now = q.T.place, m = (q.matter[0] || '').replace(/ · .*|The transfer window is open/, ''), up = top ? 0 : 2, safe = n - 2; let want = '';
      if (j.stage === 'done') { const o = C.outcome(j); want = o.champion ? 'Champions' : o.up ? 'Promoted' : o.down && !kids ? 'Relegated' : ''; } else if (was && now !== was) want = now === 1 ? 'Top of the table' : now <= up && was > up ? 'Into the promotion places' : now <= safe && was > safe ? `Out of the ${floor ? 'bottom two' : 'relegation places'}` : kids ? '' : now > safe && was <= safe ? `Into the ${floor ? 'bottom two' : 'relegation places'}` : now > up && was <= up ? 'Out of the promotion places' : '';
      if (m !== want) off.push(`${seed} ${q.title}: "${m}", not "${want}" (${was} to ${now})`); if (q.more !== !!q.matter.length) off.push('more'); if (m) said[(kids ? 'Kids ' : '') + m] = 1; was = now; R.step(); }
    if (j.stage === 'done') { j.board.strikes = 0; C.advance(); if (j.stage !== 'close') break; C.newSeason(); } } } }; lines(false); lines(true); settings.kids = false; settings.diff = 1;
  ok(!off.length && ['Top of the table', 'Into the promotion places', 'Out of the promotion places'].every(k => said[k]) && Object.keys(said).some(k => /^Into the (bottom|releg)/.test(k)) && !Object.keys(said).some(k => /^Kids (Into the (bottom|releg)|Out of the promotion|Relegated)/.test(k)), `what matters is said as the table has it, and only what is good on Kids (${Object.keys(said).join(', ')})${off.length ? ': ' + off.slice(0, 4).join(' | ') : ''}`);
  for (const [name, age, kids, day] of [['Adults', 'adult', false, true], ['Juniors', 'junior', false, false], ['Minis', 'mini', false, false], ['Kids', 'adult', true, false]]) { setAge(age); settings.kids = kids; settings.diff = kids ? 0 : 1; j = club(91); C.hubOpen(); if (C.askNow(j)) C.askPick(0); auto(); let homes = 0, crowds = 0, odd = 0; for (let g = 0; g < 8 && on() === 's-coach-run'; g++) { const q = R.state().v, card = $('hx-main').innerHTML; if (/^Home/.test(q.where[0])) homes++; if (/Crowd|Tickets/.test(card)) crowds++; if (!/class="sc"|hx-side/.test(card) || !/hx-tbl/.test(card)) odd++; R.step(); } if (R.state()) $('hx-stop').click();
    ok(homes > 1 && crowds === (day ? homes : 0) && !odd, `${name}: the score and the table${day ? ', and a home game\'s crowd and tickets' : ', and nothing of money'} (${crowds} of ${homes})`); }
  setAge('adult'); settings.kids = false; settings.diff = 1; asks(true); C.job = null; H.set(null);
}

// 5 to 8. the browser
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
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300); await page.evaluate(() => {
      const T = window.__tryline, C = T.club, H = T.coach, D = T.debug, R = T.seasonRun, $ = id => document.getElementById(id); T.store.setTier('full'); T.profile.get().age = 'adult'; const Q0 = [C.Q.n, C.Q.kids]; R.HX.hand = true;
      window.on = () => [...document.querySelectorAll('.screen, .modal')].filter(x => !x.hidden).map(x => x.id).join();
      window.asks = yes => { [C.Q.n, C.Q.kids] = yes ? Q0 : [0, 0]; };
      window.club = (seed = 5, union = 'ENG') => { D.goHome(); H.set(null); C.job = null; const at = { union, county:union === 'ENG' ? 'SUR' : null }, j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; return j; };
      window.auto = () => { if (C.job) C.hubOpen(); else H.hub(); if (window.on() === 's-club-ask') { C.askPick(0); C.hubOpen(); } H.skipOpen(); if (C.job) C.skipGo('auto'); else H.skipGo('window'); return window.on(); };
      /* what is wrong with the page as it is: a list in words. wide: the words themselves, as a box's own width is in whole pixels and half a pixel too many is an ellipsis */
      window.look = (inset = 0) => { const s = $('s-coach-run'), foot = $('hx-foot'), box = e => e.getBoundingClientRect(), b = box(foot), out = [], up = e => e.getClientRects().length && !e.closest('.sr'), wide = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().width; }; if (s.hidden) return [window.on()];
        if (s.scrollHeight > s.clientHeight + 1 || s.scrollWidth > s.clientWidth + 1) out.push(`scrolls ${s.scrollHeight - s.clientHeight}`); if (Math.abs(b.bottom - innerHeight) > 0.5 || b.left > 0.5 || b.right < innerWidth - 0.5) out.push('the bar is not along the foot');
        for (const e of s.querySelectorAll('.wrap *')) { if (!up(e)) continue; const r = box(e); if (r.height && r.bottom > b.top + 0.5) out.push(`${e.className || e.tagName} under the bar`); if (r.width && (r.left < inset - 0.5 || r.right > innerWidth - inset + 0.5)) out.push(`${e.className || e.tagName} off the side`); }
        for (const e of s.querySelectorAll('*')) { if (!up(e) || e.children.length || !e.textContent.trim()) continue; if (e.clientWidth && (e.scrollWidth > e.clientWidth + 1 || (/hidden|clip/.test(getComputedStyle(e).overflowX) && wide(e) > box(e).width + 0.05))) out.push('cut: ' + e.textContent.trim().slice(0, 40)); if (parseFloat(getComputedStyle(e).fontSize) < (T.lang.get() === 'en' ? 11 : 9)) out.push(`small: ${e.textContent.trim().slice(0, 30)}`); }
        for (const e of foot.querySelectorAll('button')) { const r = box(e); if (r.width < 43.5 || r.height < 43.5 || r.right > innerWidth - inset + 0.5 || r.left < inset - 0.5 || r.top < b.top || (inset && r.bottom > innerHeight - 21 + 0.5)) out.push(`${e.id} ${[r.left, r.top, r.width, r.height].map(Math.round)}`); }
        const rows = [...s.querySelectorAll('.hx-tbl li')], hs = rows.map(e => Math.round(box(e).height)); if (rows.length && (Math.max(...hs) - Math.min(...hs) > 1 || Math.min(...hs) < 18)) out.push('rows ' + hs); if (s.querySelectorAll('.btn.primary').length !== 1) out.push('not one main button'); return [...new Set(out)]; };
    });
    const tap = async id => { await wait(480); await page.locator('#' + id).tap(); await wait(120); return page.evaluate(() => window.on()); }, st = () => page.evaluate(() => { const X = window.__tryline.seasonRun.state(); return { on:window.on(), paused:!!(X && X.paused), title:document.getElementById('hx-title').textContent, pause:document.getElementById('hx-pause').textContent, fast:document.getElementById('hx-fast').textContent, p:X ? X.p : -1 }; });
    const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/run-${n}-${w}x${h}.png` }) : null);
    // 5. result after result, in each language, and with an iPhone's margins on the wide phones
    const bad = []; let looked = 0;
    for (const l of LANGS) for (const inset of w > 800 ? [0, 47] : [0]) { const r = await page.evaluate(async ([l, inset]) => { const T = window.__tryline, C = T.club, H = T.coach, R = T.seasonRun, out = [], RS = document.documentElement.style; let n = 0; T.lang.set(l); await document.fonts.ready;
        for (const [k, v] of [['--sal', '47px'], ['--sar', '47px'], ['--sab', '21px']]) inset ? RS.setProperty(k, v) : RS.removeProperty(k); window.asks(false);
        const see = who => { n++; for (const x of window.look(inset)) out.push(`${l}${inset ? ' iPhone' : ''} ${who}, ${R.state() ? R.state().v.title : ''}: ${x}`); };
        const run = (who, max = 60) => { window.auto(); for (let g = 0; g < max && R.state(); g++) { see(who); if (g % 5 === 2) { R.hold(); see(who + ', paused'); document.getElementById('hx-pause').click(); R.fast(!R.fast()); } R.step(); } };
        window.club(5); run('a club'); window.club(12, 'FRA'); run('a French club', 8); T.profile.get().age = 'mini'; window.club(7); run('Minis', 6); T.profile.get().age = 'adult';
        { C.job = null; C.mode = false; H.set(null); H.start({ nat:'ENG', cat:'women', seed:4 }); const hc = H.get(); for (let g = 0; g < 40 && !(hc.year === 4 && hc.win === 'world' && hc.stage === 'done'); g++) { if (hc.stage === 'squad') H.announce(H.squadPick(hc)); else if (hc.stage === 'done') H.advance(); else if (hc.stage === 'close') { H.youthAuto(hc); H.newYear(); } else if (hc.year === 2 || hc.year === 3) H.skip('window', {}); else run('a nation', 9); } }
        { const j = window.club(9); for (let y = 1; y <= 2; y++) { while (j.stage === 'tests') H.sim(); j.board.strikes = 0; C.advance(); if (y === 1) C.newSeason(); } j.offered = true; C.callTake(); C.newSeason(); C.mode = true; let t = 0; for (let g = 0; g < 30 && t < 3 && j.stage === 'tests'; g++) { const hc = H.get(); if (C.nationDue() && hc.stage !== 'tests') { C.mode = false; if (hc.stage === 'squad') H.announce(H.squadPick(hc)); else if (hc.stage === 'done') H.advance(); else break; C.mode = true; continue; } window.auto(); while (R.state()) { see('both jobs'); if (!/Season/.test(R.state().v.eyebrow) && l === 'en') t++; R.step(); } } }
        R.fast(false); for (const k of ['--sal', '--sar', '--sab']) RS.removeProperty(k); T.lang.set('en'); return { out, n }; }, [l, inset]); bad.push(...r.out); looked += r.n; }
    ok(!bad.length && looked > 60, at + `${looked} results looked at, a club, a nation and both jobs, ${LANGS.length} language${LANGS.length > 1 ? 's' : ''}: nothing scrolls, is cut or is under the bar${bad.length ? ': ' + bad.length + ', ' + bad.slice(0, 8).join(' | ') : ''}`);
    // 6. by touch, by key and by controller
    await page.evaluate(() => { window.asks(false); window.club(5); window.__tryline.club.hubOpen(); }); await wait(500); const way = [await tap('cb-skip'), await tap('hf-auto')]; await shot('first'); ok(way.join() === 's-coach-skip,s-coach-run', at + `Skip Ahead, Automatic: the first result (${way})`);
    await tap('hx-pause'); let a = await st(); await page.evaluate(() => window.__tryline.seasonRun.frame(30)); let b = await st(); ok(a.paused && a.pause === 'Carry On' && b.title === a.title, at + 'Pause holds it'); await tap('hx-pause'); await page.evaluate(() => { const R = window.__tryline.seasonRun; R.frame(R.need() + 0.01); }); a = await st(); ok(!a.paused && a.pause === 'Pause' && a.title !== b.title, at + `Carry On, and the next result (${b.title}, ${a.title})`);
    await tap('hx-fast'); a = await st(); await tap('hx-fast'); b = await st(); ok(a.fast === 'Slower' && b.fast === 'Faster', at + 'Faster, Slower');
    const keys = []; for (const [how, go] of [['Escape', () => page.keyboard.press('Escape')], ['a controller\'s B', () => page.evaluate(() => window.__tryline.navBack(0))], ['Android\'s Back', () => page.evaluate(() => window.__tryline.native.back())]]) { await wait(480); await go(); const x = await st(); await wait(480); await go(); const y = await st(); keys.push([how, x.paused && x.on === 's-coach-run' && !y.paused && y.on === 's-coach-run']); } ok(keys.every(k => k[1]), at + `Escape, a controller's B and Android's Back pause it and carry it on, and never leave it (${keys.filter(k => !k[1]).map(k => k[0]).join(', ') || 'all three'})`);
    const away = []; for (const [how, go, back] of [['hidden', () => page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable:true, value:true }); document.dispatchEvent(new Event('visibilitychange')); }), () => page.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); })], ['the focus lost', () => page.evaluate(() => window.dispatchEvent(new Event('blur'))), () => page.evaluate(() => window.dispatchEvent(new Event('focus')))], ['turned upright', () => page.setViewportSize({ width:h, height:w }), () => page.setViewportSize({ width:w, height:h })]]) {
      await page.evaluate(() => { window.__tryline.seasonRun.HX.hand = false; }); await go(); await wait(250); const x = await st(); await back(); await wait(350); const y = await st(); await page.evaluate(() => { window.__tryline.seasonRun.HX.hand = true; }); if (!(x.paused && y.paused && x.title === y.title && x.p === y.p && y.on === 's-coach-run')) away.push(`${how}: ${JSON.stringify([x, y])}`); const l = await page.evaluate(() => window.look()); if (l.length) away.push(`${how}, back: ${l}`); await tap('hx-pause'); if ((await st()).paused) away.push(how + ': Carry On'); }
    ok(!away.length, at + `hidden, the focus lost, the phone turned upright, and back: paused until Carry On${away.length ? ': ' + away.join(' | ') : ''}`);
    a = await st(); const played = await page.evaluate(() => window.__tryline.club.games(window.__tryline.club.job)); await wait(480); { const q = await page.locator('#hx-stop').boundingBox(); await page.touchscreen.tap(q.x + q.width/2, q.y + q.height/2); await wait(90); await page.touchscreen.tap(q.x + q.width/2, q.y + q.height/2); await wait(300); } b = await page.evaluate(() => [window.on(), window.__tryline.club.games(window.__tryline.club.job), window.__tryline.club.job.stage].join()); ok(b === `s-club,${played},tests`, at + `Stop Here, tapped twice: the hub at the next game, and nothing pressed there (${b})`);
    // 7. a finger tapping all through a season, on the game's own clock: where the answers come up, and on Faster; it answers no dilemma. Then a press after a pause
    const faster = await page.evaluate(() => { window.asks(true); Object.assign(window.__tryline.seasonRun.HX, { normal:0.16, fast:0.16, more:0, hand:false }); window.club(74); window.auto(); const f = document.getElementById('hx-fast').getBoundingClientRect(); return [f.left + f.width/2, f.top + f.height/2]; });
    let ups = 0, wrong = [], n = 0; const cdp = await ctx.newCDPSession(page), finger = async (x, y, hold = 20) => { await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x, y }] }); await wait(hold); await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); };
    const answers = [[w*0.3, h*0.6], [w*0.7, h*0.6], [w*0.5, h*0.8]], whole = w === 844 && h === 390; let stopAt = '';   // whole: a season to its end at one size, two dilemmas at the others
    for (const t0 = Date.now(); Date.now() - t0 < 90000 && (whole || ups < 2);) {
      const s = await page.evaluate(() => ({ on:window.on(), run:!!window.__tryline.club.run(), games:window.__tryline.club.games(window.__tryline.club.job) }));
      if (s.on === 's-coach-run') { await finger(...(n++ % 3 === 0 ? faster : answers[n % 3]), n % 4 === 0 ? 160 : 20); await wait(70); continue; }
      if (s.on === 's-club-ask') { // it came up by itself under the finger, which goes on for a second and a half
        const g0 = s.games; for (const t1 = Date.now(); Date.now() - t1 < 1500;) { await finger(...answers[n++ % 3]); await wait(90); } const r = await page.evaluate(() => ({ on:window.on(), games:window.__tryline.club.games(window.__tryline.club.job), ask:!!window.__tryline.club.askNow(window.__tryline.club.job) })); if (r.on !== 's-club-ask' || r.games !== g0 || !r.ask) wrong.push(`answered by the tapping: ${JSON.stringify(r)}`);
        await wait(700); await page.locator('#s-club-ask [data-o="0"]').tap(); await wait(60); const y = await page.evaluate(() => window.on()); if (y === 's-club-ask') wrong.push('a press after a pause did nothing'); ups++; continue; }
      stopAt += ' ' + s.on; for (const t1 = Date.now(); Date.now() - t1 < 1200;) { await finger(...answers[n++ % 3]); await wait(90); } const r = await page.evaluate(() => window.on()); if (r !== s.on) wrong.push(`${s.on} left by the tapping for ${r}`); if (s.on !== 's-coach-skipped') break; await wait(600); await page.evaluate(() => { const C = window.__tryline.club; C.hubOpen(); window.auto(); }); }
    const through1 = await page.evaluate(() => { const T = window.__tryline, C = T.club, R = T.seasonRun; Object.assign(R.HX, { normal:2.6, fast:1.2, more:0.9, hand:true }); return [C.games(C.job), C.yourGames(C.job).length, C.job.stage, window.on()]; });
    ok(ups >= 2 && !wrong.length && (!whole || (through1[0] === through1[1] && through1[2] === 'done' && through1[3] === 's-club-end' && stopAt === ' s-coach-skipped s-club-end')), at + `a finger tapping through ${whole ? 'a whole season' : through1[0] + ' games'} (${n} taps): ${ups} dilemmas came up under it and none was answered by it, and each took a press after a pause${stopAt ? '; nor did it press anything on' + stopAt : ''}${wrong.length ? ': ' + wrong.join(' | ') : ''}${whole ? ' (' + through1 + ')' : ''}`);
    // one press, no mash: a tap half a second after a dilemma or the season's end came up, with none before it, and a finger down since before it came up and lifted then; and a tap a second later
    const lone = [], touch = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints:at ? [{ x:at[0], y:at[1] }] : [] }), game = () => page.evaluate(() => { const C = window.__tryline.club; return [window.on(), C.games(C.job), C.job.stage, !!C.askNow(C.job)].join(); });
    for (const [what, sel] of [['s-club-ask', '#s-club-ask [data-o="1"]'], ['s-club-end', '#cv-go']]) { let place = null;   // the button's, from the first time it is up
      for (const how of ['a tap', 'a resting finger']) {
        await page.evaluate(ask => { window.asks(ask); window.club(77); window.auto(); }, what === 's-club-ask'); await wait(700); if (place) { await touch('touchStart', place); await wait(120); }
        const up = await page.evaluate(what => { const T = window.__tryline, C = T.club, R = T.seasonRun; for (let g = 0; g < 60 && window.on() !== what; g++) if (R.state()) R.step(); else if (C.run()) C.askTap(0); else window.auto(); return window.on(); }, what); if (up !== what) lone.push(`${what} never came up`);
        const was = await game(), b = await page.locator(sel).boundingBox(), rest = !!place; place = [b.x + b.width/2, b.y + b.height/2]; await wait(480); if (rest) await touch('touchEnd'); else await finger(...place); await wait(150); if (await game() !== was) lone.push(`${how} on ${what}: ${was}, then ${await game()}`);
        await wait(1000); await finger(...place); await wait(200); if (await game() === was) lone.push(`${what}: a tap a second later did nothing`); await page.evaluate(() => { if (window.__tryline.seasonRun.state()) document.getElementById('hx-stop').click(); }); } }
    ok(!lone.length, at + `one tap half a second after a dilemma or the season's end came up, and a finger resting since before it: neither presses anything, and a tap a second later does${lone.length ? ': ' + lone.join(' | ') : ''}`);
    // a controller's A, pressed on through a dilemma that comes up
    const pad = await page.evaluate(async () => { const T = window.__tryline, C = T.club, R = T.seasonRun, z = ms => new Promise(r => setTimeout(r, ms)), ring = () => (document.querySelector('.padfocus') || {}).id || ''; window.asks(false); window.club(76); window.auto(); await z(520); T.setFocus(null); T.navPress(0); const r1 = ring(); T.navMove(0, -1, 0); const r2 = ring(); await z(500); T.navPress(0); const fast = document.getElementById('hx-fast').textContent; R.step(); R.step(); const r3 = ring(); await z(500); T.navPress(0); const slow = document.getElementById('hx-fast').textContent;
      window.asks(true); T.setFocus(document.getElementById('hx-fast')); for (let g = 0; g < 40 && R.state(); g++) R.step(); const up = window.on(), g0 = C.games(C.job); for (const t = performance.now(); performance.now() - t < 1300;) { T.navPress(0); await z(150); } const still = window.on() === up && C.games(C.job) === g0; T.setFocus(null); return { r:[r1, r2, r3].join(), fast, slow, up, still }; });
    ok(pad.r === 'hx-pause,hx-fast,hx-fast' && pad.fast === 'Slower' && pad.slow === 'Faster' && pad.still, at + `a controller: Pause first, along to Faster, the ring there through two results, and A pressed on and on answers nothing that comes up (${JSON.stringify(pad)})`);
    // 8. the game's own clock; the buttons the same ones; each result said once; reduced motion
    const own = await page.evaluate(async () => { const T = window.__tryline, C = T.club, R = T.seasonRun, z = ms => new Promise(r => setTimeout(r, ms)), $ = id => document.getElementById(id); window.asks(false); window.club(5); window.auto(); R.frame(0); await z(80); const els = ['hx-stop', 'hx-fast', 'hx-pause'].map($), said = []; $('hx-fast').focus(); const O = new MutationObserver(() => said.push($('hx-live').textContent)); O.observe($('hx-live'), { childList:true, characterData:true, subtree:true });
      Object.assign(R.HX, { normal:0.3, more:0, hand:false }); const from = C.games(C.job), t = performance.now(); let slid = 0; while (C.games(C.job) < from + 4 && performance.now() - t < 6000) { await z(30); if ($('hx-main').querySelector('.hx-tbl li') && getComputedStyle($('hx-main').querySelector('.hx-tbl li')).animationName !== 'none') slid++; } await z(60); const ms = performance.now() - t; Object.assign(R.HX, { normal:2.6, more:0.9, hand:true }); O.disconnect(); await z(0);
      return { games:C.games(C.job) - from, ms:Math.round(ms), same:['hx-stop', 'hx-fast', 'hx-pause'].every((id, i) => $(id) === els[i]), focus:document.activeElement && document.activeElement.id, said:said.length, once:new Set(said).size, slid, title:$('hx-title').textContent }; });
    ok(own.games === 4 && own.ms > 1000 && own.same && own.focus === 'hx-fast' && own.said === 4 && own.once === 4 && own.slid, at + `the game's own clock: four results in ${own.ms}ms at 0.3s each, the buttons and the focus where they were, each result said once (${JSON.stringify(own)})`);
    await page.emulateMedia({ reducedMotion:'reduce' }); const calm = await page.evaluate(async () => { const T = window.__tryline, R = T.seasonRun, $ = id => document.getElementById(id); if (R.state()) $('hx-stop').click(); window.club(5); window.auto(); R.step(); const jumps = new Set(); for (let i = 0; i < 40; i++) { R.frame(R.need()/41); jumps.add($('hx-fill').style.transform); } return { jumps:jumps.size, moves:[...document.querySelectorAll('#s-coach-run *')].filter(e => getComputedStyle(e).animationName !== 'none').length }; }); await page.emulateMedia({ reducedMotion:'no-preference' });
    ok(calm.jumps === 4 && !calm.moves, at + `reduced motion: no slide, and the line in ${calm.jumps} steps`); ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  };
  for (const z of [[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]]) if (!process.env.RUN_SIZES || process.env.RUN_SIZES.split(',').includes(z.join('x'))) await one(z);
  await browser.close(); server.close();
})();
console.log(`Automatic, a result at a time: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

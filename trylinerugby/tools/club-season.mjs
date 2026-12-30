// Club mode, Club 2 (22 Dec 2026, the owner: "no club manager"; docs/head-coach/Club mode plan.md, PR 7, and Head Coach owner decisions.md):
// a playable club season without money. Headless, seeded, then in Chromium where Playwright is installed:
//   1. calibration: a fresh first seven blends back to its club's row within HC.cal (0.2), in every union's pyramid, Men and Women
//   2. no club seven above any nation: the ceiling is never past the weakest nation's row, and a top-level club grown for 12 close seasons
//      under Play never rates above the weakest nation of its category
//   3. the season flow: Manage's choice, a new club, its first season home and away (each club once on Kids), the table, the season's end,
//      the close season and season 2; promotion and relegation, the board's target, warning and sack, three clubs a level down
//   4. the save: cleanClub round trips to the byte, is tolerant of anything broken, and a national-only save loads unchanged; its size
//   5. a 10-season Skip Ahead, sacks taken as they come
//   6. an Instant bot from mid-pyramid moves a median of 0 levels (+-1) in 10 seasons (and the figure from the bottom, printed)
//   7. growth: Play >= Watch >= Instant, from the same squad and the same close season
//  7a. retirement (the owner, 26 Dec 2026: "Retirement should be closer to 35 than 30"): nobody before 33, as often at each age as said, everyone by
//      37, at 35 on average give or take half a year; one asked for another year plays it, never past 37
//  7b. Watch at a club: no input is Instant's game, closed mid-Watch it finishes the same, Kids no tactics, the nation's job untouched
//   8. no flag, crest or professional name and no em dash in anything club mode says; every phrase neutral (its money words are Club 4's,
//      allowed and checked by tools/coach.mjs section 9b and tools/club-money.mjs)
//   9. the screens: the hub's three rows, the bar and Next, every new button held as its screen comes up (careerTapEarly) and every screen
//      with a Back, lists capped at about 12 rows, the iPhone's free six games then the Full Game with the club kept
//  10. in Chromium at 844x390, 667x375 and 568x320 (touch): the home, Manage, Coach a Club, Take the Job, two games, Skip Ahead to the season's
//      end, Continue, the close season and season 2's hub, nothing off the screen and no page error; then lang-screens' club scene at
//      568x320 in every language (TRYLINE_PLAYWRIGHT=1 for both)
// node tools/club-season.mjs       (VERBOSE=1 lists every check)
process.env.SEED ??= '7';
const fs = (await import('node:fs')).default;
const { T, reseed } = await import('./harness.mjs');
const C = T.club, H = T.coach, X = T.teams, D = T.debug, S = T.store;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 22); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const K = ['pace', 'power', 'handling', 'kicking', 'stamina'], rate = t => K.reduce((a, k) => a + (+t[k] || 0), 0);
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false;
const OFF = { move:false, star:false, youth:false, deal:false, market:false };
const fresh = (o = {}) => { C.job = null; H.set(null); const j = C.start({ union:'ENG', county:'SUR', seed:5, ...o }); C.mode = true; return j; };
const bottomOffer = (union, seed, county) => C.offersAt(C.floorFor({ union, county }), seed)[0];
const lose = job => { let g = 0; while (job.stage === 'tests' && g < 60) { H.recordAs(job, H.ahead(job), { us:0, them:40, ut:0, tt:6 }, { s:H.sheet(job), stats:null, layer:'instant' }); g++; } return g; };   // every game left lost 40-0, so a side is last by its results, never by a seed's luck: skills of 1 alone finished 8th of 11 at seed 6 as this was written and 3rd once the nation's fitness rule moved the draws (23 Dec 2026)
const season = job => { let g = 0; while (job.stage === 'tests' && g < 60) { H.sim(); g++; } return g; };

// 1. calibration
{
  const worst = [];
  for (const [union, county] of [['ENG', 'SUR'], ['ENG', 'KEN'], ['FRA'], ['ESP'], ['ITA'], ['JPN'], ['ARG'], ['RSA'], ['NZL']]) for (const cat of ['men', 'women']) for (const seed of [1, 2, 3]) {
    const id = bottomOffer(union, seed, county); if (!id) { ok(false, `${union} ${cat}: a club to start at`); continue; }
    const j = fresh({ union, county, cat, seed, id }), row = C.team(j, id);
    const xi = H.firstSeven(j.pool).map(m => ({ ...m, form:0, fit:0, rs:0 })), b = H.blendOf(xi, null, 0);
    worst.push([union + '/' + cat + '/' + seed, Math.max(...K.map(k => Math.abs(b[k] - Math.min(row[k], 5 - H.HC.top))))]);
  }
  const top = worst.reduce((a, w) => (w[1] > a[1] ? w : a));
  ok(worst.length === 54 && top[1] <= H.HC.cal, `a fresh first seven blends to its club's row within HC.cal (${H.HC.cal}) in 9 unions, Men and Women, 3 seeds each: worst ${top[1].toFixed(3)} (${top[0]})`);
}

// 2. no club seven above any nation
{
  const out = [];
  for (const [union, cat] of [['ENG', 'men'], ['ENG', 'women'], ['FRA', 'men'], ['JPN', 'women'], ['RSA', 'men']]) {
    const j = fresh({ union, cat, seed:3, id:bottomOffer(union, 3, union === 'ENG' ? 'SUR' : null) });
    const nats = H.nations(cat), weak = nats.slice().sort((a, b) => rate(a) - rate(b))[0], ceil = C.ceiling(j);
    ok(K.every((k, i) => ceil[i] <= weak[k] + 1e-9), `${union} ${cat}: the ceiling (${ceil.map(v => v.toFixed(2)).join(' ')}) is never past the weakest nation's row (${weak.id}: ${K.map(k => weak[k]).join(' ')})`);
    const topDiv = j.chain[j.chain.length - 1], mine = j.chain.findIndex(c => c.ids.includes(j.id));   // the club moved to the top level, in its strongest club's place
    const best = topDiv.ids.slice().sort((a, b) => rate(C.team(j, b)) - rate(C.team(j, a)))[0];
    j.chain[mine].ids = j.chain[mine].ids.filter(x => x !== j.id); topDiv.ids = topDiv.ids.map(x => (x === best ? j.id : x));
    for (let y = 0; y < 12; y++) { for (const m of j.pool) { m.st = 30; m.sp = 30; } C.yearEnd(j); }
    const seven = C.sevenSide(j), r = rate(seven);
    out.push(`${union} ${cat} ${r.toFixed(2)} vs ${weak.id} ${rate(weak).toFixed(2)}`);
    ok(r <= rate(weak) + H.HC.cal && nats.every(n => r <= rate(n) + H.HC.cal), `${union} ${cat}: a top-level club grown 12 close seasons under Play rates ${r.toFixed(2)}, never above the weakest nation (${weak.id} ${rate(weak).toFixed(2)}) by more than HC.cal`);
  }
  console.log('top-level sevens after 12 seasons: ' + out.join('; '));
}

// 3. the season flow
let oneSeason = null;
{
  reseed(301);
  const j = fresh({ seed:12345, id:bottomOffer('ENG', 12345, 'SUR') }), i = C.your(j), n = j.chain[i].ids.length;
  ok(j.stage === 'tests' && j.year === 1 && j.round === 0 && j.board && j.board.target && ['up', 'half', 'stay'].includes(j.board.target.id) && j.board.strikes === 0, `a new club: season 1, round 1, a target (${j.board.target.id}), no strike`);
  ok(j.pool.length >= 14 && j.pool.length <= 24 && j.pool.every(m => m.s && m.sk.length === 5), `a squad of made-up players: ${j.pool.length}`);
  const f = C.ahead(j);
  ok(f && f.kind === 'club' && f.teams.length === 2 && /Round 1 of/.test(f.label) && f.league, `the next game: ${f && f.label}, ${f && f.league}`);
  const games = season(j);
  const want = 2*(n - 1);   // home and away: 2(n-1) games, a bye in each round for an odd number of clubs
  ok(j.stage === 'done' && games === want && C.games(j) === want, `home and away: ${games} games for ${n} clubs (${n % 2 ? 'a bye each round, ' : ''}${2*(n - (n % 2 ? 0 : 1))} rounds)`);
  const rows = C.table(j, i, 99);
  ok(rows.length === n && rows.every(r => r.P === want) && rows.reduce((a, r) => a + r.W, 0) === rows.reduce((a, r) => a + r.L, 0), `the table: ${n} rows, every club ${want} played, wins and losses balance`);
  const out = C.outcome(j);
  ok(out && out.place >= 1 && out.place <= n && out.w + out.d + out.l === want && ['met', 'missed', 'warn', 'sack'].includes(out.verdict), `the season's end: ${out.place} of ${n}, ${out.w}-${out.d}-${out.l}, ${out.verdict}`);
  oneSeason = { place:out.place, n, w:out.w, d:out.d, l:out.l, verdict:out.verdict, target:j.board.target.id };
  ok(C.advance() && j.stage === 'close' && j.year === 2 && j.history.length === 1 && j.report && Array.isArray(j.report.academy), `Continue: the close season, ${j.report.academy.length} from the academy, ${j.report.retired.length} retired`);
  ok(C.newSeason() && j.stage === 'tests' && j.year === 2 && j.round === 0 && j.board.target, `Start Season 2: round 1, a new target (${j.board.target.id})`);
  // promotion and relegation, the board: a club top of its league goes up, its next target Stay Up; bottom twice, below a Win Promotion target, sacked
  const up = fresh({ seed:4, id:bottomOffer('ENG', 4, 'SUR') }), ui = C.your(up);
  up.pool.forEach(m => { m.sk = m.sk.map(() => 99); });
  season(up); const uo = C.outcome(up); C.mode = true; C.hubOpen(); const upSaid = document.getElementById('cv-body').innerHTML.match(/<p class="hv-press">([^<]*)/)[1], cup = /cup-trophy" data-kind="league"/.test(document.getElementById('cv-shirt').innerHTML); C.advance();
  ok(cup === uo.champion, `champions: the league's trophy beside the shirt (${uo.place}, ${cup})`);
  ok(uo.place <= C.CLUB.up && uo.up && up.history[0].move > 0 && C.your(up) === ui + 1, `a side of 99s wins promotion: ${uo.place}${uo.champion ? ', champions' : ''}, a level up`);
  ok(up.trophies.length === 1 || !uo.champion, 'a league won is a trophy in the cabinet');
  C.newSeason(); ok(up.board.target.id === 'stay', `just promoted: the board asks to Stay Up (${up.board.target.id})`);
  { // the season's end names the league you go to, up or down (26 Dec 2026: it said Promoted, and which league only once the next season had started)
    const esc = t => t.replace(/&/g, '&amp;'), was = uo.league, now = C.ahead(up).league, dn = up; dn.board.target = { id:'stay', place:99 }; dn.board.strikes = 0; dn.funds = 1e6; lose(dn); const od = C.outcome(dn); C.hubOpen(); const downSaid = document.getElementById('cv-body').innerHTML.match(/<p class="hv-press">([^<]*)/)[1]; const sacked = od.verdict === 'sack'; C.advance(); C.newSeason(); const then = C.ahead(dn).league;
    const room = x => +(x.match(/ · Your Ground: [\d,]+ to ([\d,]+)$/) || [])[1]?.replace(/,/g, ''), bare = x => x.replace(/ · Your Ground: [\d,]+ to [\d,]+$/, ''); ok(bare(upSaid) === esc(`Up to ${now}`) && od.down && !sacked && bare(downSaid) === esc(`Down to ${then}`) && then === was && room(upSaid) > room(downSaid) && room(downSaid) === C.holds(dn), `the season's end names the league you go to, and what your ground holds there, more in the higher one: "${upSaid}", then "${downSaid}"`); }
  { let d = null; for (let q = 60; q < 120 && !d; q++) { const t = fresh({ seed:q, id:bottomOffer('ENG', q, 'SUR') }); season(t); t.funds = 1e6; const o = C.outcome(t); if (o.place >= 6 && !o.down && !o.low) d = t; }
    const at = (id, short) => { d.board.target = { id, place:C.outcome(d).place - short }; return C.outcome(d).strike; };
    const r = d && [at('up', 3), at('up', 4), at('up', 5), at('half', 2), at('half', 3), at('title', 3)]; ok(r && r.join() === 'false,false,true,false,true,true', `a strike: five places short of Win Promotion, three short of any other target (${r})`); }
  const down = fresh({ seed:6, id:bottomOffer('ENG', 6, 'SUR') });
  down.board.target = { id:'up', place:2 };
  lose(down); let o = C.outcome(down);
  ok(o.verdict === 'warn' && C.advance() && down.board.strikes === 1 && down.stage === 'close', `last when asked to Win Promotion: a warning (${o.verdict}, strikes ${down.board.strikes})`);
  C.newSeason(); down.board.target = { id:'up', place:2 }; lose(down); o = C.outcome(down);
  ok(o.verdict === 'sack' && C.advance() && down.stage === 'sacked' && down.offers.length === 3 && down.jobs.length === 1, `and again within two seasons: the sack, three clubs ask (${down.offers.join(' ')})`);
  const lvl = C.your(down), offer = down.offers[0];
  ok(down.offers.every(id => down.chain.findIndex(c => c.ids.includes(id)) === Math.max(0, lvl - 1) || down.chain.findIndex(c => c.ids.includes(id)) === lvl), 'the three clubs a level down (or the floor\'s own, at the bottom)');
  // what the sacked screen says: by whom, and on each of the three the league it is in, so nobody has to be told how many levels down that is (sacked at the bottom league, the three are its own: the review of Club 2)
  {
    C.mode = true; C.hubOpen(); const line = document.getElementById('cw-line').textContent, cards = document.getElementById('cw-clubs').innerHTML.split('<button').slice(1), in3 = j => j.offers.map(id => C.divName(j.chain.find(c => c.ids.includes(id)).k).replace(/&/g, '&amp;'));
    ok(line === `Sacked by ${T.lang.side(C.team(down, down.id))}` && cards.length === 3 && in3(down).every((k, i) => cards[i].includes(`>${k}<`)), `sacked: by whom, and the league each of the three is in on its own card ("${line}"; ${in3(down)})`);
  }
  ok(C.take(offer) && down.id === offer && down.stage === 'tests' && down.board.strikes === 0 && down.year === 3, `Take the Job: ${offer}, season ${down.year}, the board's slate clean`);
  { // sacked for the money in the season he won promotion: the three clubs are in the league he was in, with others under it (the review of 26 Dec 2026: "No league below this one")
    const rich = fresh({ seed:4, id:bottomOffer('ENG', 4, 'SUR') }), best = () => rich.pool.forEach(m => { m.sk = m.sk.map(() => 99); }); best(); season(rich); C.advance(); C.newSeason(); best(); season(rich); rich.funds = -1e7; rich.board.strikes = 1; rich.board.since = rich.year; const o2 = C.outcome(rich), was = o2.i; C.advance(); C.mode = true; C.hubOpen(); const said = document.getElementById('cw-clubs').innerHTML, at = rich.chain.findIndex(c => c.ids.includes(rich.offers[0]));
    ok(o2.up && o2.verdict === 'sack' && rich.stage === 'sacked' && at === was && at > 0 && said.split(`>${C.divName(rich.chain[was].k).replace(/&/g, '&amp;')}<`).length === 4, `sacked for the money while going up: the three say they are in the league the season was in (${at}, the season's ${was})`); }
  { // a round off (an odd league's bye), played through 26 Dec 2026: Round 1 was followed by Round 3 with nothing said, over a table still on Round 1
    const bad = []; let seen = 0, first = 0;
    for (let seed = 2; seed < 60 && (seed < 6 || !first); seed++) {   // and on to one whose first round is the one off (the review of 26 Dec 2026: the hub said No Game in Round 1 over a table on 0)
      const j = fresh({ seed, id:bottomOffer('ENG', seed, 'SUR') }), i = C.your(j), fx = C.fixtures(j, i), opens = !fx[0].some(p => p.includes(j.id)); C.mode = true; if (seed > 5 && !opens) continue; first += opens ? 1 : 0;
      for (let g = 0; g < 14; g++) {
        const f = C.ahead(j); if (!f) break;
        const off = f.round > 0 && !fx[f.round - 1].some(p => p.includes(j.id)); C.Q.n = C.Q.kids = 0; C.hubOpen(); const o = document.getElementById('cb-off'), t = o.hidden ? '' : o.textContent;
        if (off !== t.includes(`No Game in Round ${f.round}`)) bad.push(`${seed}/${f.round}: ${t}`);
        if (C.lastRound(j) !== f.round) bad.push(`${seed}: the table to round ${C.lastRound(j)} before round ${f.round + 1}`);
        if (off) { seen++; const row = C.table(j, i, C.lastRound(j)); if (row.find(r => r.id === j.id).P !== g || row.reduce((n, r) => n + r.P, 0) !== f.round*(row.length - 1)) bad.push(`${seed}: the others' games of round ${f.round} not in the table`); }
        H.sim();
      }
    }
    ok(seen > 1 && first && !bad.length, `a round off is said on the hub and the table counts it, the season's first too: ${seen} of them (${bad.slice(0, 3).join('; ')})`);
  }
  // your own club: rated as the floor's weakest, at the floor's foot; its board never sacks you
  const own = fresh({ seed:8, made:{ name:'Ashgrove Vale', id:'ASV', kit:'#2050b0', trim:'#f2efe6', design:'hoops' } });
  const ofloor = own.chain[0].ids.filter(x => x !== own.id).map(x => rate(C.team(own, x)));
  ok(own.id === 'ASV' && C.your(own) === 0 && C.own(own) && rate(C.team(own, 'ASV')) <= Math.min(...ofloor) + 1e-9 && /Ashgrove Vale/.test(X.sideName ? X.sideName(C.side(own)) : C.side(own).name), `Create Your Own Club: ASV at the bottom, rated as its weakest (${rate(C.team(own, 'ASV'))})`);
  own.board.target = { id:'up', place:2 }; own.pool.forEach(m => { m.sk = m.sk.map(() => 1); }); season(own);
  ok(C.outcome(own).verdict === 'own' && C.advance() && own.board.strikes === 0, 'your own club last: the board never warns or sacks you');
  // Kids: each club once, no knocks, the board only cheers
  settings.kids = true; settings.diff = 0;
  const kid = fresh({ seed:9, id:bottomOffer('ENG', 9, 'SUR') }), kn = kid.chain[C.your(kid)].ids.length;
  const kg = season(kid);
  ok(kid.kids && kg === kn - 1 && kid.pool.every(m => !m.knock), `Kids: each club once (${kg} games for ${kn} clubs), no knocks`);
  { const ko = C.outcome(kid); kid.board.target = { id:'up', place:1 }; const k2 = C.outcome(kid); ok(['met', 'kids'].includes(ko.verdict) && !ko.strike && (k2.place === 1 || (k2.verdict === 'kids' && !k2.strike)), `Kids: the board only cheers, even short of Win the League (${ko.verdict}, then ${k2.verdict})`); }
  settings.kids = false; settings.diff = 1; C.job = null;
  // Kids switched on mid-season: the season keeps its adult fixtures, but the board is the Kids board at once (the review of Club 2: a
  // warning standing, a poor season, and Continue sacked the coach)
  {
    const mid = fresh({ seed:3, id:bottomOffer('ENG', 3, 'SUR') }), games = C.fixtures(mid, C.your(mid)).filter(r => r.some(p => p.includes(mid.id))).length;   // its rounds, less the byes
    mid.board.strikes = 1; mid.board.since = 1; H.sim(); H.sim();
    const before = C.mood(mid);
    settings.kids = true; settings.diff = 0;
    mid.pool.forEach(m => { m.sk = m.sk.map(() => 1); }); const g = 2 + season(mid);
    const o = C.outcome(mid), mood = C.mood(mid), adv = C.advance();
    ok(before === 'warning' && !mid.kids && g === games && o.place >= o.n - 1 && !o.strike && o.verdict !== 'sack' && mood !== 'warning' && adv && mid.stage === 'close' && !(mid.jobs || []).length,
      `Kids switched on mid-season: the adult fixtures kept (${g} of ${games}), ${o.place} of ${o.n} with a warning standing, and the board only cheers (${o.verdict}, mood ${mood}, then ${mid.stage})`);
    settings.kids = false; settings.diff = 1; C.job = null;
  }
  // fitness is gradual: a man who starts every game is due a rest, and Pick For Me rests him
  let tired = 0, rested = 0; for (let s = 1; s <= 20; s++) { const fit = fresh({ seed:s, id:bottomOffer('ENG', s, 'SUR') }); for (let g = 0; g < 4; g++) H.sim(); const due = fit.pool.filter(m => C.due(m)); if (!due.length) continue; tired++; if (C.pickSeven(fit.pool).filter(m => due.includes(m)).length < due.length) rested++; }
  ok(tired >= 15 && rested >= tired*0.5, `fitness is gradual: after 4 games ${tired} of 20 clubs have players due a rest, and Pick For Me rests some at ${rested} (one club alone until 25 Dec 2026, which passed or failed by its knocks)`);
}

// 4. the save
let saveBytes = 0;
{
  reseed(401);
  const j = fresh({ seed:21, id:bottomOffer('ENG', 21, 'SUR') });
  for (let g = 0; g < 5; g++) H.sim();
  ok(canon(C.cleanJob(JSON.parse(JSON.stringify(j)))) === canon(j), 'cleanClub round trips mid-season, to the byte');
  season(j); C.advance();
  ok(canon(C.cleanJob(JSON.parse(JSON.stringify(j)))) === canon(j), 'and at the close season, history and report and all');
  X.save(); const raw = memory['tryline.v1'], saved = JSON.parse(raw);
  saveBytes = JSON.stringify(saved.club).length;
  ok(saved.club && saveBytes < 20000, `the save carries the club: ${saveBytes} bytes (the plan's target about 15 KB)`);
  const was = canon(j); C.job = null; X.restore(JSON.parse(raw));
  ok(canon(C.job) === was, 'and loads it back exactly');
  const junk = [null, 7, 'x', [], {}, { chain:'x' }, { ...JSON.parse(JSON.stringify(j)), pool:'x' }, { ...JSON.parse(JSON.stringify(j)), chain:[{ k:'nope', ids:[1] }] }, { ...JSON.parse(JSON.stringify(j)), year:-4, round:1e9, board:{ strikes:'a' } }, { ...JSON.parse(JSON.stringify(j)), history:Array(500).fill({ year:1 }), trophies:Array(500).fill({}) }];
  let threw = null, kept = 0;
  for (const v of junk) { try { const c = C.cleanJob(v); if (c) { kept++; JSON.stringify(c); if (c.history.length > 40 || c.trophies.length > C.J.trophies) threw = 'over a cap'; } } catch (e) { threw = e.message; } }
  ok(!threw, `cleanClub is tolerant: ${junk.length} broken saves, none throws (${kept} kept as clubs, the rest dropped)${threw ? ': ' + threw : ''}`);
  // a national-only save loads unchanged, and carries no club
  C.job = null; H.set(null); H.start({ nat:'WAL', cat:'men', seed:9 }); H.announce(); H.sim(); H.sim();
  X.save(); const nat = memory['tryline.v1'], nj = canon(H.get()), ns = JSON.parse(nat);
  ok(!('club' in ns), 'a national-only save has no club key');
  H.set(null); X.restore(JSON.parse(nat));
  ok(canon(H.get()) === nj && C.job === null, 'and loads unchanged, no club made');
  X.save(); ok(canon(JSON.parse(memory['tryline.v1']).coach) === canon(ns.coach), 'and saves again the same');
  // both at once: the job in use follows the screen (hcClubMode), each saved
  const both = fresh({ seed:22, id:bottomOffer('ENG', 22, 'SUR') }); H.set(JSON.parse(canon(ns.coach)));
  C.mode = true; ok(C.jobOf() === both, 'club mode on: the job in use is the club'); C.mode = false; ok(C.jobOf() === H.get(), 'off: the nation');
  X.save(); const two = JSON.parse(memory['tryline.v1']); ok(two.club && two.coach, 'a club and a nation saved side by side');
  C.job = null; H.set(null);
}

// 5. a 10-season skip
{
  reseed(501);
  const j = fresh({ seed:31, id:bottomOffer('ENG', 31, 'SUR') });
  let stops = 0, sacks = 0, g = 0;
  while (j.year <= 10 && g++ < 200) {
    if (j.stage === 'sacked') { sacks++; C.take(j.offers[0]); continue; }
    const o = C.skip(j.stage === 'close' ? 1 : 'season', OFF); if (!o) break;
    if (o.stop) stops++;
    if (j.stage === 'done') C.advance();
  }
  ok(j.year === 11 && j.history.length === 10 && j.history.every((h, k) => h.year === k + 1), `ten seasons skipped: season ${j.year}, ${j.history.length} in the history, ${sacks} sack(s), ${stops} stop(s)`);
  const w = j.history.map(h => h.i + (h.move > 0 ? '+' : h.move < 0 ? '-' : '') + '@' + h.place).join(' ');
  console.log('the ten seasons (level, up or down, place): ' + w);
  ok(C.skip(9, OFF) === null && C.skip('nope', OFF) === null, 'a bad target skips nothing');
  // one game skipped (Next Game) says who it was against and the score, never "1 Game 1-0-0" alone (the owner's test, 25 Dec 2026)
  { const k = fresh({ seed:31, id:bottomOffer('ENG', 31, 'SUR') }), ways = new Set(); C.mode = true; C.Q.n = C.Q.kids = 0; let bad = '';
    for (let q = 0; q < 14 && k.stage === 'tests'; q++) { const o = C.skip('game', OFF); if (!o || o.tests !== 1 || o.seasons.length) break; H.skippedShow(o); const t = document.getElementById('hg-body').innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), m = t.match(/v \S.*? (Won|Lost|Drawn) (\d+) \u2013 (\d+)/);
      if (!m || m[1] !== (o.w ? 'Won' : o.l ? 'Lost' : 'Drawn') || (m[1] === 'Won') !== (+m[2] > +m[3])) bad = t.slice(0, 90); else ways.add(m[1]); }
    ok(!bad && ways.size > 1, `one game skipped: who against and the score, yours first (${[...ways].join(', ')})${bad ? ': ' + bad : ''}`); }
  // N Seasons plays N, from wherever it starts (the review of Club 2: 1 played 2 and 5 played 6), and stops at the next season's first round
  const counts = [];
  for (const to of [1, 2, 5]) for (const at of ['new', 'mid', 'end', 'close']) {
    reseed(520 + to); const k = fresh({ seed:33, made:{ name:'Ashgrove Vale', id:'AGV', kit:'#2050b0', trim:'#f2efe6', design:'plain' } });   // a club of your own: no warning stops the count
    H.set(H.create({ nat:'WAL', cat:'men', seed:1 })); C.mode = true;   // nor the Call (Club 3, always a stop: tools/club-call.mjs), which never comes while a nation is coached
    if (at === 'mid') for (let g = 0; g < 5; g++) H.sim();
    if (at === 'end' || at === 'close') season(k);
    if (at === 'close') C.advance();
    const y0 = k.year, o = C.skip(to, OFF), want = at === 'end' ? y0 + to + 1 : y0 + to;   // from the season's end the next season is the first of the N; from the close season the year is already the next's
    const played = o.seasons.length;
    counts.push(`${to}/${at}:${played}${o.stop ? '(' + o.stop.id + ')' : ''}`);
    ok(played === to && o.at.year === want && o.at.stage === 'tests' && k.round === 0 && !o.stop, `${to} Season(s) from ${at === 'new' ? 'a new season' : at === 'mid' ? 'mid-season' : at === 'end' ? "the season's end" : 'the close season'}: ${played} played (${o.seasons.map(x => x.year).join(',')}), stopped at season ${o.at.year}'s first round`);
  }
  console.log('N Seasons played (asked/from:played): ' + counts.join(' '));
  const s = C.job; C.job = null; C.job = s;
}

// 6. the Instant bot
const botRuns = {};
{
  const bot = j => { let g = 0; while (j.year <= 10 && g++ < 200) { if (j.stage === 'sacked') { C.take(j.offers[0]); continue; } const o = C.skip(j.stage === 'close' ? 1 : 'season', OFF); if (!o) break; if (j.stage === 'done') C.advance(); } };
  for (const at of [3, 0]) {
    const fl = C.floorFor({ union:'ENG', county:'SUR' }), keys = C.chainKeys(fl), d = C.div(keys[at]), moves = [];
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) { reseed(600 + seed); const id = d.ids[seed % d.ids.length], j = fresh({ seed, id }); const l0 = C.your(j); bot(j); moves.push(C.your(j) - l0); }
    moves.sort((a, b) => a - b); botRuns[at] = moves;
  }
  const med = m => (m[3] + m[4]) / 2;
  ok(Math.abs(med(botRuns[3])) <= 1, `an Instant bot from mid-pyramid (level 4 of 7) moves a median of ${med(botRuns[3])} levels in 10 seasons (8 seeds: ${botRuns[3].join(',')})`);
  console.log(`from the bottom (no way down): a median of ${med(botRuns[0])} levels up in 10 seasons (${botRuns[0].join(',')})`);
}

// 7. growth: Play >= Watch >= Instant
{
  reseed(701);
  const j = fresh({ seed:41, id:bottomOffer('ENG', 41, 'SUR') }); season(j);
  const base = JSON.stringify(j), gain = {};
  for (const as of ['play', 'watch', 'instant']) {
    const c = JSON.parse(base); for (const m of c.pool) { m.st = Math.max(m.st, 10); m.sp = as === 'play' ? m.st : 0; m.sw = as === 'watch' ? m.st : 0; m.pot = 99; m.sk = m.sk.map(v => Math.max(1, v - 30)); }   // room to grow and potential to spare: only the speed differs
    const before = c.pool.map(m => m.sk.reduce((a, v) => a + v, 0)), ids = c.pool.map(m => m.id);
    C.yearEnd(c);
    gain[as] = c.pool.filter(m => ids.includes(m.id)).reduce((a, m) => a + m.sk.reduce((x, v) => x + v, 0) - before[ids.indexOf(m.id)], 0);
  }
  ok(gain.play >= gain.watch && gain.watch >= gain.instant && gain.play > gain.instant, `growth from the same close season: Play ${gain.play} >= Watch ${gain.watch} >= Instant ${gain.instant} skill points`);
  // and a game under each layer counts its starts so
  const g2 = fresh({ seed:42, id:bottomOffer('ENG', 42, 'SUR') }); H.sim('watch'); H.sim('instant');
  const sw = g2.pool.reduce((a, m) => a + (m.sw | 0), 0), sp = g2.pool.reduce((a, m) => a + (m.sp | 0), 0);
  ok(sw === 7 && sp === 0, `a game under Watch counts the seven's Watch starts (${sw}), Instant none`);
  C.job = null;
}

// 3b. the table at the season's end is the whole season's, a bye in your last round too (Codex on PR 83: HHT, seed 7, showed sixth, was eighth)
{
  let byes = 0, seen = 0; const wrong = [];
  for (let seed = 1; seed <= 12; seed++) for (const id of C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), seed)) {
    const j = fresh({ seed, id }); season(j);
    const fx = C.fixtures(j, C.your(j)), bye = !fx[fx.length - 1].some(p => p.includes(id)), o = C.outcome(j), place = C.table(j, C.your(j), C.lastRound(j)).findIndex(r => r.id === id) + 1;
    seen++; if (bye) byes++; if (C.lastRound(j) !== fx.length || place !== o.place) wrong.push(`${id} seed ${seed}: ${place}, not ${o.place}`);
  }
  ok(byes > 0 && !wrong.length, `the season's last table has every round and your real place (${seen} seasons, ${byes} with a bye in the last round)${wrong.length ? ': ' + wrong.slice(0, 3).join('; ') : ''}`);
  C.job = null; C.mode = false;
}

// 7b. Watch at a club (Stage 5's, through hcJob()): written for the nation's job alone, it read no club until the two were merged
{
  const start = (o = {}) => fresh({ seed:43, id:bottomOffer('ENG', 43, 'SUR'), ...o });
  const plain = j => canon({ ...j, layer:0, leftCard:undefined, pool:j.pool.map(m => ({ ...m, sw:0 })) });   // all but which button it was, and the card of one left waiting to be seen (tools/left-card.mjs)
  const nat = () => H.start({ nat:'SCO', cat:'men', seed:4 });
  // no input is Instant's game, result, men and table; the nation's job beside it never moves
  let j = start(); H.sim(); const inst = plain(j), row = canon(C.table(j, C.your(j), 1));
  j = start(); const keep = j; nat(); H.announce(); C.job = keep; C.mode = true; const n0 = canon(H.get());
  const m = H.watchStart(), under = !!j.live && !!H.watchLive(), refused = H.sim() === null; const card = m && H.watchFinish();
  ok(m && under && refused && card && plain(j) === inst && canon(C.table(j, C.your(j), 1)) === row && !j.live && j.layer === 'watch', 'Watch with no input is Instant\'s game: the same result, men and table, Watch remembered');
  ok(canon(H.get()) === n0, 'a club game watched leaves the nation\'s job as it was'); H.set(null);
  // the app closed mid-Watch with a change of tactics made: the save comes back and plays out as watching on would have
  const upTo = (at = 12) => { const x = start(); H.watchStart(); const c = H.watchPlan('wide', at); H.watchMark(at + 6); return [x, c]; };
  const [a, chg] = upTo(); H.watchFinish(); const on = plain(a);
  const [b] = upTo(); const saved = C.cleanJob(JSON.parse(JSON.stringify(b))); const log = saved.live && saved.live.w; C.job = saved; C.mode = false; const left = C.liveLoad();
  ok(chg && chg.ok && log && log.lv.length === 1 && left && !saved.live && plain(saved) === on, 'closed mid-Watch, a tactics change made: the club game finishes on load exactly as watching on would');
  // Kids: Watch, no tactics, no Watch start counted
  settings.kids = true; settings.diff = 0; const k = start(); H.watchStart(); const no = H.watchPlan('wide', 5); H.watchFinish(); settings.kids = false; settings.diff = 1;
  ok(no === null && Object.keys(k.mine).length === 1 && k.pool.every(x => !x.sw), 'Kids watch a club game too, with no tactics and no bonus');
  // the sixth free game can be watched to its end, the seventh not kicked off
  if (S.setTier) {
    const f = start(); for (let g = 0; g < 5; g++) H.sim(); S.setTier('free');
    const six = !!H.watchStart() && !!H.watchFinish(), seven = H.watchStart(); S.setTier(null);
    ok(six && seven === null && Object.keys(f.mine).length === 6, 'on the iPhone the sixth free game is watched to its end, the seventh is the Full Game\'s');
  }
  C.job = null; C.mode = false;
}

// 7a. retirement (the owner, 26 Dec 2026: "Retirement should be closer to 35 than 30"): the age he turns at the close season
{
  const n = {}, gone = {}; let asked = 0, past = 0;
  for (let s = 1; s <= 24; s++) {
    const j = fresh({ seed:900 + s, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 900 + s)[0] }); season(j); j.board.strikes = 0; j.pool.forEach((m, i) => { m.age = 31 + (i + s) % 7; m.c = 3; m.st = i % 2 ? 0 : 9; });   // played or not, it is his age that decides
    const was = j.pool.map(m => [m.id, m.age + 1]), one = j.pool.find(m => m.age === 35), last = j.pool.find(m => m.age === 37); j.ask = { ...j.ask, last:{ y:j.year, id:s % 2 ? one.id : last.id, on:1 } };
    C.advance(); if (j.stage !== 'close') continue;
    for (const [id, age] of was) { const off = !H.man(j, id); if (id === j.ask?.last?.id || id === (s % 2 ? one.id : last.id)) { if (s % 2) asked += off ? 1 : 0; else past += off ? 0 : 1; continue; } n[age] = (n[age] || 0) + 1; if (off) gone[age] = (gone[age] || 0) + 1; }
  }
  const r = a => (gone[a] || 0)/n[a], want = a => (a >= H.HC.last ? 1 : H.HC.retire[a] || 0), ages = Object.keys(n).map(Number), says = ages.map(a => `${a} ${Math.round(100*r(a))}% of ${n[a]}`).join(', ');
  ok(ages.length === 7 && ages.every(a => n[a] >= 30 && (want(a) === 0 || want(a) === 1 ? r(a) === want(a) : Math.abs(r(a) - want(a)) <= 3*Math.sqrt(want(a)*(1 - want(a))/n[a]))), `retired as they turn each age: ${says}`);
  let left = 1, mean = 0; for (let a = 30; a <= H.HC.last; a++) { mean += a*left*want(a); left *= 1 - want(a); } ok(Math.abs(mean - 35) <= 0.5 && left === 0, `on average at ${mean.toFixed(1)}, closer to 35 than 30, and nobody past ${H.HC.last}`);
  ok(!asked && !past, 'one asked for another year plays it, but never past 37');
}

// 8. no flag or crest, no professional name, no em dash, every phrase neutral (the money: tools/coach.mjs 9b, Club 4)
{
  const html = read('index.html'), screens = [...html.matchAll(/<section class="screen" id="s-(?:club|manage)[\s\S]*?<\/section>/g)].map(m => m[0]).join('\n');
  const src = ['src/club.js', 'src/club-money.js', 'src/club-boards.js', 'src/ui-club.js', 'src/ui-club-deals.js'].map(read).join('\n');
  const said = [...src.matchAll(/\b(?:K_|T_|TN_)\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map(m => m[2].replace(/##.*/, ''));
  const shown = screens.replace(/<[^>]*>/g, ' ');
  ok(said.length >= 50 && /s-club-new/.test(screens) && /s-manage/.test(screens), `club mode's phrases (${said.length}) and its screens read`);
  ok(!/[\u{1F1E6}-\u{1F1FF}\u{1F3F4}]/u.test(src + screens) && !/\b(flag|crest|emblem|badge)s?\b/i.test(said.join('\n') + shown), 'no flag or crest in club mode\'s screens or words');
  ok(!/\u2014/.test(src + screens) && !/Premiership|Top 14|Pro D2|United Rugby|Super Rugby|Champions Cup|Challenge Cup|Currie Cup|League One|Six Nations|Gallagher|Heineken|Investec/i.test(said.join('\n') + shown), 'no em dash and no professional competition\'s or sponsor\'s name');
  const GENDER = /\b(he|his|him|himself|man|men|boys?|guys?|chaps?)\b/i;
  ok(!said.filter(p => !/^(Men|Women)$/.test(p)).some(p => GENDER.test(p)), `every club phrase is neutral${said.filter(p => GENDER.test(p) && !/^(Men|Women)$/.test(p)).map(p => ': ' + p).join('')}`);
  C.job = null;
}

// 9. the screens
{
  const html = read('index.html'), hub = (html.match(/<section class="screen" id="s-club"[\s\S]*?<\/section>/) || [''])[0];
  const tiles = [...hub.matchAll(/<button[^>]*id="(cb-[a-z0-9-]+)"/g)].map(m => m[1]).filter(id => !['cb-back', 'cb-reset', 'cb-play'].includes(id));
  ok(hub && tiles.join() === 'cb-hm,cb-home,cb-squad,cb-fin,cb-skip,cb-go,cb-jnat,cb-window' && /id="cb-play"/.test(hub) && /data-mn-menu/.test(hub), `the Club page's own buttons: first the bar, with Home, its tabs, the cog and what comes next, then the nation's and the open transfer window's on the card: Tactics, and ${tiles.join(' ')}`);
  fresh({ seed:61, id:bottomOffer('ENG', 61, 'SUR') }); C.hubOpen(); const drawn = [...document.getElementById('cb-card').innerHTML.matchAll(/<button[^>]*id="(cb-[a-z]+)"/g)].map(m => m[1]); C.job = null;
  ok(drawn.join() === 'cb-table,cb-info,cb-news', `and its rows, drawn with it: the league, the board and the news (${drawn.join(' ')})`);
  const ui = read('src/ui-club.js') + read('src/ui-club-leagues.js') + read('src/ui-club-news.js') + read('src/ui-club-market.js') + read('src/ui-club-deals.js') + read('src/ui-club-works.js') + read('src/ui-club-sponsors.js') + read('src/ui-club-events.js') + read('src/ui-club-history.js') + read('src/ui-club-ask.js') + read('src/ui-club-train.js') + read('src/ui-club-leagues.js'), nav = read('src/ui-manage-nav.js'), ids = [...new Set([...html.matchAll(/<section class="screen" id="s-(?:club|manage)[\s\S]*?<\/section>/g)].flatMap(m => [...m[0].matchAll(/<button[^>]*id="([a-z0-9-]+)"/g)].map(x => x[1])))];
  // the menu's tabs, of every page alike (src/ui-manage-nav.js): barTap for each prefix of MN_PRE and each of the bar's places, the page's own Tactics being -play on the two home pages
  const pre = Object.fromEntries([...((nav.match(/const MN_PRE = \{([^}]*)\}/) || [])[1] || '').matchAll(/(\w+):'([\w-]+)'/g)].map(m => [m[1], m[2]])), loop = /for \(const \[p, id\] of Object\.entries\(MN_PRE\)\) for \(const sec of \[([^\]]*)\]\) \{([\s\S]*?)\n\}/.exec(nav), secs = loop ? loop[1].replace(/[' ]/g, '').split(',') : [], body = loop ? loop[2] : '';
  const tab = id => { const [p, k] = id.split('-'), home = ['s-club', 's-coach'].includes(pre[p]); if (k === 'hm') return !!pre[p] && nav.includes("for (const [p, id] of Object.entries(MN_PRE)) barTap(p + '-hm',"); return !!pre[p] && body.includes('barTap(b.id,') && body.includes("$(p + '-' + (sec === 'team' && (p === 'cb' || p === 'hk') ? 'play' : sec))") && (k === 'team' || k === 'play' ? home === (k === 'play') && secs.includes('team') : ['home', 'squad', 'fin'].includes(k) && secs.includes(k)); };
  const held = ids.filter(id => tab(id) || ui.includes(`clubTap('${id}'`) || ui.includes(`barTap('${id}'`) || (ui.indexOf(`$('${id}').addEventListener('click', e =>`) >= 0 && ui.slice(ui.indexOf(`$('${id}').addEventListener('click', e =>`), ui.indexOf(`$('${id}').addEventListener('click', e =>`) + 220).includes('careerTapEarly')));
  const asks = new Set([...html.matchAll(/id="([a-z-]+)" data-help=/g)].map(m => m[1])), page = read('src/page-help.js').includes("e.target.closest('[data-help]')"), loose = ids.filter(id => !held.includes(id) && !(page && asks.has(id)) && !['mg-back'].includes(id));   // a ? is opened from the document, whose own hold (tapMark, src/career-life.js) has it already: tools/taps.mjs presses every one
  ok(ids.length >= 14 && !loose.length, `every new button is held as its screen comes up (careerTapEarly; a tab by the page's own hold, which goes by place): ${held.length} of ${ids.length}${loose.length ? '; not: ' + loose.join(' ') : ''} (Manage's Back is the home's, as every screen's Back to Menu)`);
  const backs = [...html.matchAll(/<section class="screen" id="(s-(?:club|manage)[a-z-]*)"[\s\S]*?<\/section>/g)].map(m => [m[1], /data-back/.test(m[0])]);
  ok(backs.length === 15 && backs.every(b => b[1]), `every screen has a Back that Escape and a controller's B reach: ${backs.map(b => b[0] + (b[1] ? '' : ' (none)')).join(' ')}`);
  const css = read('styles.css');
  ok(/\.lg-ladder,\.lg-side\{max-height/.test(css) && /\.ci-hist[^{]*\{[^}]*max-height/.test(css) && /\.cw-clubs|#cw-clubs|\.cn-clubs/.test(css), 'long lists in boxes of their own, the rest a scroll away: the table, the seasons and the trophies');
  // the iPhone: six free league games in season 1, then the Full Game with the club kept
  S.setTier('free'); C.job = null;
  const j = fresh({ seed:61, id:bottomOffer('ENG', 61, 'SUR') });
  let g = 0; while (H.sim()) g++;
  ok(g === C.J.free && Object.keys(j.mine).length === 6 && j.stage === 'tests' && !C.free() && !C.open(), `the free tier: ${g} league games, then locked (the club kept at round ${j.round + 1})`);
  ok(C.skip('season', OFF) === null || C.skip('season', OFF).stop, 'Skip Ahead plays nothing past them');
  X.save(); const kept = JSON.parse(memory['tryline.v1']).club; ok(kept && kept.id === j.id && Object.keys(kept.mine).length === 6, 'the club saved as it stands');
  H.homeNote(); const note = document.getElementById('manage-note');
  ok(!H.get() && !note.hidden && /Round 7 v /.test(note.textContent), `with only a club, the home's Manage tile says its next game (${note.textContent})`);   // the review of Club 2: it showed only a nation's
  D.goHome(); C.manageOpen(); ok(document.getElementById('mg-club').classList.contains('locked'), 'Manage\'s Coach a Club shows the lock');
  C.hubOpen(); ok(S.ui().mode === 'unlock' && S.ui().feature === 'coach', 'and opens the Unlock card, the Full Game');
  // the sixth game's Next (and Skip Ahead's Continue) opens the hub from a screen whose only way on is locked: the card comes up over
  // Manage's choice, and its Back to Manage (Escape and a controller's B press it) is Manage, never that screen again (the review of Club 2)
  // (headless the screens are stand-ins, so Manage drawn is the sign it is under the card; the Chromium flow below sees it)
  const mg = document.getElementById('mg-club'), store = document.getElementById('m-store');
  for (const from of ['s-coach-result', 's-coach-skipped']) {
    S.close(); D.careerShow(from); mg.innerHTML = ''; C.hubOpen();
    const under = /Coach a Club/.test(mg.innerHTML) && store.hidden === false && S.ui().backTo === 'Club';
    mg.innerHTML = ''; S.back();
    ok(under && store.hidden === true && /Coach a Club/.test(mg.innerHTML) && C.mode === false, `locked, the hub from ${from} opens the Unlock card over Manage, and its Back to Manage is Manage`);
  }
  C.mode = true;
  S.setTier(null); ok(C.open() && H.sim(), 'bought: the club plays on from game 7');
  C.job = null; H.set(null); C.mode = false;
}

// 10. in Chromium
await (async () => {
  if (!process.env.TRYLINE_PLAYWRIGHT) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default;
  const { fileURLToPath } = await import('node:url'), { resultsServe } = await import('./results-serve.mjs'), { execFileSync } = await import('node:child_process');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { /* not here */ }
  if (!chrome) { console.log('skip the browser checks: Playwright is not installed'); return; }
  let browser; try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    if (resultsServe(req.url, res)) return;
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const SAVE = { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, calls:0, played:5, drillSeen:['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'] } };
  const shown = page => page.evaluate(() => [...document.querySelectorAll('.screen, .modal')].filter(e => !e.hidden).map(e => e.id).join());
  const tap = async (page, id) => {                   // a real touch on the button's middle, after the screen's hold
    await wait(650);
    const p = await page.evaluate(id => { const e = id[0] === '#' ? document.querySelector(id) : document.getElementById(id); if (!e) return null; e.scrollIntoView({ block:'nearest' }); const r = e.getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2, w:r.width }; }, id);
    if (!p || !p.w) throw Error('no ' + id + ' to tap on ' + await shown(page));
    await page.touchscreen.tap(p.x, p.y); await wait(120);
    if (id[0] !== '#' && (await shown(page)).endsWith(',m-talk')) { await wait(650); await tap(page, '#tk-side'); }   // a result worth a talk asks first (the owner, 25 Dec 2026; tools/coach-talks.mjs): Say Nothing, and Next is there
    if (id[0] !== '#' && (await shown(page)).endsWith(',m-interview')) await tap(page, '#iv-no');   // and every so often the press do (26 Dec 2026; tools/coach-interview-page.mjs): No Comment
    if (!id.startsWith('#cq-') && await shown(page) === 's-club-ask') await tap(page, '#cq-opts [data-o="1"]');   // a dilemma before the next game (tools/club-ask.mjs): answered, and the club behind it
  };
  const off = page => page.evaluate(() => {                   // anything of the screen on show past the window's edges, sideways
    const s = [...document.querySelectorAll('.screen')].find(e => !e.hidden); if (!s) return [];
    return [...s.querySelectorAll('button, h2, h3, p, b, td')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.id || e.className || e.tagName).slice(0, 4);
  });
  try {
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      const kind = `${w}x${h}`;
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(), errors = [], faults = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => window.__tryline.debug.goHome());
      const step = async (id, want) => { await tap(page, id); const at = await shown(page); if (!at.includes(want)) faults.push(`${id} opened ${at}, not ${want}`); const o = await off(page); if (o.length) faults.push(`${want}: off the screen: ${o.join(' ')}`); return at; };
      const go = async (tab, to, want) => { await step(tab, 'm-pages'); return step(`#mn-list [data-page="${to}"]`, want); };   // a tab of the menu, and a page in the list under it
      await step('b-manage', 's-manage');
      await step('mg-club', 's-club-new');
      await step('cw-go', 's-club');
      const job0 = await page.evaluate(() => { const j = window.__tryline.club.job; return j && { id:j.id, year:j.year, round:j.round }; });
      for (let g = 0; g < 2; g++) { await go('cb-play', 'players', 's-coach-sheet'); await step('hz-how', 's-coach-sheet,m-how'); await step('hz-sim', 's-coach-sheet'); await step('hz-kick', 's-coach-result'); await step('hr-go', 's-club'); }
      // and the third watched: the pitch from above, then Finish Now
      await go('cb-play', 'players', 's-coach-sheet'); await step('hz-how', 's-coach-sheet,m-how'); await step('hz-watch', 's-coach-sheet'); await step('hz-kick', 's-coach-watch'); await wait(1500);
      if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/club-watch-${kind}.png` });
      const dots = await page.evaluate(() => { const W = window.__tryline.coach.watchState(), j = window.__tryline.club.job; return !!W && !!j.live && W.me.name === window.__tryline.club.side(j).name; });
      await step('hw-finish', 's-coach-result'); await step('hr-go', 's-club');
      ok(dots && await page.evaluate(() => { const j = window.__tryline.club.job; return Object.keys(j.mine).length === 3 && !j.live; }), `${kind}: a club game watched, finished with Finish Now and in the table`);
      await step('cb-table', 's-club-leagues');
      // the table scrolls in its own box (Leagues, src/ui-club-leagues.js; tools/leagues.mjs has the rest of it): a controller goes across to it and Down scrolls it to the bottom two places; the
      // keyboard's Tab reaches it and End scrolls it (the review of Club 2: neither could, so the last places were never seen); your results a tap away
      const tbl = () => page.evaluate(() => { const b = document.getElementById('lg-list'), rows = [...b.children], br = b.getBoundingClientRect(), q = rows[rows.length - 1].getBoundingClientRect();
        return { over:b.scrollHeight > b.clientHeight + 1, last:q.top >= br.top - 1 && q.bottom <= br.bottom + 1 && q.bottom <= innerHeight + 1, top:b.scrollTop }; });
      {   // a tablet: a 12-club league whole in its box, and Contracts scrolls its list, never the page (26 Dec 2026: the twelfth club was cut in half with a third of the screen empty)
        const was = page.viewportSize(); await page.setViewportSize({ width:1024, height:768 }); await wait(200); const big = await tbl(), n = await page.evaluate(() => document.querySelectorAll('#lg-list li').length);
        ok(!big.over, `${kind}: at 1024x768 the league of ${n} is whole in its box`);
        const page0 = await page.evaluate(() => { window.__tryline.club.dealsOpen(); const e = document.getElementById('s-club-deals'), d = e.scrollHeight - e.clientHeight; document.getElementById('dl-back').click(); document.getElementById('cb-table').click(); return d; });
        ok(page0 <= 1, `${kind}: at 1024x768 Contracts never scrolls the page (${page0})`);
        await page.setViewportSize(was); await wait(200); }
      let seen = await tbl(), presses = 0; const t0 = seen; await page.evaluate(() => { window.__tryline.navMove(0, 0, 0); window.__tryline.navMove(0, 1, 0); });
      while (!seen.last && presses < 14) { await page.evaluate(() => window.__tryline.navMove(0, 0, 1)); presses++; await wait(40); seen = await tbl(); }
      await page.evaluate(() => { const a = document.activeElement; if (a && a.blur) a.blur(); document.querySelectorAll('.padfocus').forEach(e => e.classList.remove('padfocus')); document.getElementById('lg-list').scrollTop = 0; document.getElementById('lg-hm').focus(); });
      let tabs = 0; for (; tabs < 14 && !(await page.evaluate(() => document.activeElement && document.activeElement.id === 'lg-list')); tabs++) await page.keyboard.press('Tab');
      await page.keyboard.press('End'); await wait(200); const kb = await tbl(); await wait(600); await page.locator('[data-view="results"]').click();
      const res = await page.evaluate(() => [...document.querySelectorAll('#lg-list .lg-res')].map(e => { const q = e.getBoundingClientRect(); return q.top >= 0 && q.bottom <= innerHeight; }));
      ok(t0.over && !t0.last && seen.last && tabs < 14 && kb.last && res.length === 3 && res[0], `${kind}: the table's last places by a controller's Down (${presses} presses) and by Tab then End (${tabs} Tabs), and the three results a tap away`);
      await step('lg-hm', 's-club');
      await step('cb-info', 's-club-info'); await step('ci-hm', 's-club');
      await step('cb-skip', 's-coach-skip');
      await page.evaluate(() => { const Q = window.__tryline.club.Q; Q.n = Q.kids = 0; window.__tryline.club.N.stop = false; });   // no dilemmas on the way (tools/club-deals.mjs has Automatic stopping for them)
      // the rest of its results at once, to where it stops (tools/season-run.mjs has them one by one), and past the moment that screen is held for; a dilemma somebody's mood brought on answered on the way
      const on = async want => { let at = ''; for (let g = 0; g < 12; g++) { await page.evaluate(() => window.__tryline.seasonRun.all()); await wait(400); at = await shown(page); if (at !== 's-club-ask') break; await tap(page, '#cq-opts [data-o="1"]'); } if (at !== want) faults.push(`Automatic stopped on ${at}, not ${want}`); };
      await step('hf-auto', 's-coach-run'); await on('s-coach-skipped');
      await step('hg-go', 's-club-market'); await step('mk-hm', 's-club'); await step('cb-skip', 's-coach-skip'); await step('hf-auto', 's-coach-run'); await on('s-club-end');   // the halfway window, its one stop on the way (25 Dec 2026), and the season's end
      await step('cv-go', 's-club-paper'); await step('cp-go', 's-coach-close');
      const youth = await page.evaluate(() => ({ list:document.querySelectorAll('#s-coach-close .hy-u20s, #s-coach-close .hy-up').length, labels:[...document.querySelectorAll('#hy-body .hy-list > .lbl')].map(e => e.textContent), gone:((window.__tryline.club.job.report || {}).retired || []).length }));   // the lists' own words, not the tiles'
      ok(!youth.list && youth.labels.join() === (youth.gone ? 'Retired,Academy' : 'Academy'), `${kind}: a club's close season has its own retirements and academy, not the nation's Under-20s (${youth.labels.join(', ')})`);
      await step('hy-go', 's-club');
      const job1 = await page.evaluate(() => { const j = window.__tryline.club.job; return j && { year:j.year, round:j.round, stage:j.stage, hist:j.history.length, title:document.getElementById('cb-title').textContent }; });
      ok(job0 && job1 && job1.year === 2 && job1.stage === 'tests' && job1.round === 0 && job1.hist === 1, `${kind}: home, Manage, Coach a Club, Take the Job (${job0 && job0.id}), two games and one watched, the table, the club's page, Skip Ahead to the season's end, Continue, the close season and season 2's hub (${job1 && job1.title})`);
      ok(!faults.length, `${kind}: every step opened its screen, nothing off the edge${faults.length ? ': ' + faults.slice(0, 4).join('; ') : ''}`);
      await step('#s-club [data-mn-menu]', 's-club,m-menu'); await step('mn-main', 's-home');
      const focus = await page.evaluate(() => document.activeElement && document.activeElement.id);
      ok(focus === 'b-manage', `${kind}: Menu, then Main Menu, the focus on Manage (${focus})`);
      // Escape from each club screen goes back
      await page.evaluate(() => window.__tryline.club.hubOpen()); await wait(700);
      await page.keyboard.press('Escape'); await wait(200);
      ok((await shown(page)).includes('s-home'), `${kind}: Escape on the club's hub is the main menu`);
      ok(!errors.length, `${kind}: no page errors${errors.length ? ': ' + errors.slice(0, 3).join('; ') : ''}`);
      await ctx.close();
    }
    // the Board page after nine seasons: a controller reaches the seasons' list and scrolls it to its end (the review of Club 2:
    // seasons past the sixth were never seen with a controller)
    for (const [w, h] of [[844, 390], [568, 320]]) {
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(); await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => { const C = window.__tryline.club; window.__tryline.debug.goHome(); C.start({ union:'ENG', county:'SUR', seed:5, made:{ name:'Ashgrove Vale', id:'AGV', kit:'#2050b0', trim:'#f2efe6', design:'plain' } }); const H = window.__tryline.coach; H.set(H.create({ nat:'WAL', cat:'men', seed:1 })); /* a nation coached: no Call stops the skip (Club 3) */ const off = { move:false, star:false, youth:false, deal:false, market:false }; C.skip(5, off); C.skip(4, off); C.hubOpen(); });
      await tap(page, 'cb-info'); await wait(650);
      const list = () => page.evaluate(() => { const b = document.querySelector('#ci-body .ci-hist'); return { n:b.children.length, over:b.scrollHeight > b.clientHeight + 1, end:b.scrollTop >= b.scrollHeight - b.clientHeight - 1 }; });
      let L = await list(), presses = 0; const L0 = L, ring = () => page.evaluate(() => { const f = document.querySelector('.padfocus'); return f ? f.id || f.dataset.page || (f.matches('.ci-hist') ? 'list' : f.className) : 'none'; });
      const clear = await page.evaluate(() => { const S = document.getElementById('s-club-info'), bar = S.querySelector('.mbar').getBoundingClientRect().bottom; return [...S.querySelectorAll('.ci-hist, .hy-list, #ci-history')].filter(e => { const r = e.getBoundingClientRect(); return r.bottom > innerHeight + 0.5 || r.top < bar - 0.5; }).map(e => e.id || e.className); });
      ok(!clear.length, `${w}x${h}: the Board page, ${L0.n} seasons: its lists and History whole, between the bar and the foot (not: ${clear.join(', ') || 'none'})`);
      const way = await page.evaluate(() => { window.__tryline.navMove(0, 0, 0); window.__tryline.navMove(0, 0, -1); }).then(ring);   // the ring lands on History, under the lists: Up is the seasons
      while (!L.end && presses < 10) { await page.evaluate(() => window.__tryline.navMove(0, 0, 1)); presses++; await wait(40); L = await list(); }
      ok(L0.over && way === 'list' && L.end && await ring() === 'list', `${w}x${h}: the Board page, ${L0.n} seasons: a controller goes up from History to the list and Down scrolls it to its end (${way}, ${presses} presses)`);
      await ctx.close();
    }
    // Escape is Back on Head Coach's screens opened from a club, and the nation's, as a controller's B is (the review of Club 2: Escape did
    // nothing on the table, Skip Ahead, the team sheet and the squad)
    {
      const ctx = await browser.newContext({ viewport:{ width:568, height:320 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(); await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => window.__tryline.debug.goHome());
      await tap(page, 'b-manage'); await tap(page, 'mg-club'); await tap(page, 'cw-go');
      const esc = async () => { await wait(650); await page.keyboard.press('Escape'); await wait(200); return shown(page); };
      const went = [];
      for (const [id, want, pg] of [['cb-table', 's-club'], ['cb-skip', 's-club'], ['cb-squad', 's-club'], ['cb-squad', 's-club', 'players'], ['cb-play', 's-club', 'players']]) { await tap(page, id); if (pg) await tap(page, `#mn-list [data-page="${pg}"]`); const from = await shown(page); const to = await esc(); went.push(`${from}>${to}`); if (to !== want) went.push('!'); }
      await tap(page, '#s-club [data-mn-menu]'); await tap(page, 'mn-main'); await tap(page, 'b-manage'); await tap(page, 'mg-nation'); const from = await shown(page); went.push(`${from}>${await esc()}`);
      ok(!went.includes('!') && went[went.length - 1] === 's-coach-new>s-manage', `Escape on Head Coach's screens goes Back: ${went.join(' ')}`);
      // the close season's Back is Back to Manage, the club's card in focus (the review of Club 2: it went to the home)
      await page.evaluate(() => { const C = window.__tryline.club; C.mode = true; let g = 0; while (C.job.stage === 'tests' && g++ < 80) window.__tryline.coach.sim(); C.advance(); C.paperGo(); });
      const close = await shown(page), label = await page.evaluate(() => document.getElementById('hy-back').textContent); await tap(page, 'hy-back');
      const back = await shown(page), on = await page.evaluate(() => (document.querySelector('.padfocus') || {}).id);   // the ring, where a controller's next press lands
      ok(close === 's-coach-close' && label === 'Back to Manage' && back === 's-manage' && on === 'mg-club', `the close season's "${label}" goes to ${back}, on ${on}`);
      await ctx.close();
    }
    // Create Your Own Club with no name at 568x320: Found the Club says why, in view (the review of Club 2: the note sat 100px above the
    // window, so the tap looked like nothing)
    {
      const ctx = await browser.newContext({ viewport:{ width:568, height:320 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(); await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => window.__tryline.debug.goHome());
      await tap(page, 'b-manage'); await tap(page, 'mg-club'); await tap(page, '#cw-clubs [data-id="own"]');
      const seen = [];
      for (const name of ['', 'Fuck City']) {
        await page.fill('#cw-name', name); await page.evaluate(() => document.getElementById('cw-name').blur());
        await tap(page, 'cw-go'); await wait(200);
        seen.push(await page.evaluate(() => { const n = document.getElementById('cw-note'), q = n.getBoundingClientRect(); return { say:n.textContent, shown:!n.hidden && !!n.textContent, top:Math.round(q.top), inView:q.top >= 0 && q.bottom <= innerHeight, job:!!window.__tryline.club.job }; }));
      }
      ok(seen.every(x => x.shown && x.inView && !x.job) && seen[0].say === 'Type a name first.' && seen[1].say !== seen[0].say, `568x320: Found the Club with no name, and with a rude one, says why in view (note at ${seen.map(x => x.top).join(' and ')}px)`);
      // a controller alone: the ring lands on the name field, A opens it for typing, Down reaches the short name, and on to Found the Club
      // (the review of Club 2: the two fields were never reached, so a controller could not found a club)
      await page.fill('#cw-name', ''); await page.evaluate(() => { document.getElementById('cw-name').blur(); document.querySelectorAll('.padfocus').forEach(e => e.classList.remove('padfocus')); });
      const r1 = await page.evaluate(() => { const T = window.__tryline; T.navMove(0, 0, 0); const at = (document.querySelector('.padfocus') || {}).id; T.navPress(0); return { at, typing:(document.activeElement || {}).id }; });
      await page.keyboard.type('Pad Vale'); await page.evaluate(() => document.getElementById('cw-name').blur());
      const r2 = await page.evaluate(() => { const T = window.__tryline, ring = () => (document.querySelector('.padfocus') || {}).id; T.navMove(0, 0, 1); const code = ring(); for (let i = 0; i < 30 && ring() !== 'cw-go'; i++) T.navMove(0, 0, 1); const go = ring(); T.navPress(0); const j = window.__tryline.club.job; return { code, go, name:j && j.made && j.made.name, screen:[...document.querySelectorAll('.screen')].find(e => !e.hidden).id }; });
      ok(r1.at === 'cw-name' && r1.typing === 'cw-name' && r2.code === 'cw-code' && r2.go === 'cw-go' && r2.name === 'Pad Vale' && r2.screen === 's-club', `568x320: a controller names a club: the ring on ${r1.at}, A types in ${r1.typing}, Down to ${r2.code}, on to ${r2.go}, founded "${r2.name}" (${r2.screen})`);
      await ctx.close();
    }
    // the free tier at 568x320, by touch: six games, the sixth's Next, the Unlock card over Manage; its Back, Escape and a controller's B each
    // land on Manage; and Automatic after the free games the same (the review of Club 2: the card closed onto the result again)
    {
      const ctx = await browser.newContext({ viewport:{ width:568, height:320 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => { window.__tryline.store.setTier('free'); window.__tryline.debug.goHome(); });
      await tap(page, 'b-manage'); await tap(page, 'mg-club'); await tap(page, 'cw-go');
      const after = [];
      for (let g = 0; g < 6; g++) { await tap(page, 'cb-play'); await tap(page, '#mn-list [data-page="players"]'); await tap(page, 'hz-how'); await tap(page, 'hz-sim'); await tap(page, 'hz-kick'); await tap(page, 'hr-go'); after.push(await shown(page)); }
      const card = after[5], cardBack = await page.evaluate(() => document.getElementById('st-back').textContent);
      ok(after.slice(0, 5).every(a => a === 's-club') && card === 's-manage,m-store', `free tier: games 1 to 5 back to the hub, the sixth's Next the Unlock card over Manage (${card}, "${cardBack}")`);
      const ways = [];
      await tap(page, 'st-back'); ways.push(await shown(page));
      for (const how of ['Escape', 'B']) {
        await tap(page, 'mg-club'); await wait(650); const up = await shown(page);   // past the card's hold (a press too soon after it comes up is held)
        if (how === 'Escape') await page.keyboard.press('Escape'); else await page.evaluate(() => window.__tryline.navBack(0));
        await wait(300); ways.push(up + ' -> ' + await shown(page));
      }
      ok(ways[0] === 's-manage' && ways.slice(1).every(a => a === 's-manage,m-store -> s-manage'), `free tier: the card's Back to Manage, Escape and a controller's B each land on Manage (${ways.join(' | ')})`);
      const sk = await page.evaluate(() => { const C = window.__tryline.club; C.job.mine = Object.fromEntries(Object.entries(C.job.mine).slice(0, 5)); C.job.round = 5; C.hubOpen(); return document.getElementById('s-club').hidden === false; });   // back to five played: one free game left for Skip Ahead
      await page.evaluate(() => { const Q = window.__tryline.club.Q; Q.n = Q.kids = 0; window.__tryline.club.N.stop = false; }); await tap(page, 'cb-skip'); await tap(page, 'hf-auto');
      const last = await page.evaluate(() => document.getElementById('s-coach-run').hidden ? '' : document.getElementById('hx-title').textContent); await page.evaluate(() => window.__tryline.seasonRun.all()); await wait(400); const cont = await shown(page);
      await tap(page, 'st-back'); const back = await shown(page);
      ok(sk && /^Round [67] of/.test(last) && cont === 's-manage,m-store' && back === 's-manage', `free tier: Automatic shows the last free game (${last}) and stops for the Full Game, the card over Manage (${cont}), Back to Manage (${back})`);
      ok(!errors.length, `free tier: no page errors${errors.length ? ': ' + errors.slice(0, 3).join('; ') : ''}`);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
  // lang-screens' club scene at 568x320 in every language
  try {
    const outp = execFileSync(process.execPath, [fileURLToPath(new URL('./lang-screens.mjs', import.meta.url)), '--size', '568x320', '--only', 'club'], { encoding:'utf8', stdio:['ignore', 'pipe', 'pipe'], env:process.env, maxBuffer:1 << 26 });
    const last = outp.trim().split('\n').slice(-1)[0];
    ok(/\b0 failed to stage, 0 faults\b/.test(last), 'lang-screens, the club scene at 568x320 in every language: ' + last);
  } catch (e) { ok(false, 'lang-screens, the club scene at 568x320: ' + String(e.stdout || e.message).trim().split('\n').slice(-3).join(' | ')); }
})();

console.log(`Club season: one season ${oneSeason ? `${oneSeason.place} of ${oneSeason.n}, ${oneSeason.w}-${oneSeason.d}-${oneSeason.l}, target ${oneSeason.target}, ${oneSeason.verdict}` : '-'}; save ${saveBytes} bytes; bot mid ${botRuns[3] ? botRuns[3].join(',') : '-'} bottom ${botRuns[0] ? botRuns[0].join(',') : '-'}`);
console.log(`Club season: ${passed + failed} checks, ${failed ? failed + ' FAILED' : 'all passed'}.`);
process.exit(failed ? 1 : 0);

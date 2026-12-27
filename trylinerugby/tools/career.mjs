// Match fingerprints use the 1.11 engine (647cfa1). Older revision labels describe the switch settings. See CHECKS.md.
// Career: club seasons. A rookie at any club, the year's phases (his club's league, the European Cup, the international window and
// the World Cup, the Home Nations Tour, the transfer window), call-ups, transfers and trophies, training and match deeds, the
// engine's career gate, championship isolation, the save (careers from before club seasons included) and the screens.
// The cup phases are the cups engine's (src/cups.js): without it they are skipped, which is checked here; with it they are
// checked against a stand-in that keeps to its contract (stubCups, through careerCups' hook), so this file needs no cups.
// node tools/career.mjs   Exits 1 on any failure.
process.env.SEED ??= '29';
import { unwrapped } from './source.mjs';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { resultsServe } from './results-serve.mjs';
const { T, flickInputs, reseed, rndCalls, bot, offRun, ruckpickProof, LOCAL_CHILD, withoutSpace, MORE_ON } = await import('./harness.mjs');
flickInputs();   // its pins are older than the runner's moves (MOVES.run, 24 Dec 2026)
const { readGameSource } = await import('./source.mjs');
const C = T.career, X = T.teams, D = T.debug, L = T.careerLife, $ = id => document.getElementById(id);
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } };
const beside = () => [...document.getElementById('ce-shirt').innerHTML.matchAll(/cup-trophy" data-kind="(\w+)"/g)].map(m => m[1]).join();   // the trophies beside his shirt as a phase ends
C.UNION.on = false;                                          // sections 1 to 15 check the career as it was before unions; section 15b turns them on
const json = v => JSON.stringify(v);
const json2 = v => JSON.parse(JSON.stringify(v));   // a plain copy, as a save reads back
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };

// 0. Non-career matches are unchanged. The fingerprint below is these seeded matches on the commit before the career
//    (bc8fabf): two AI v AI matches, an arcade match you play and a plain one, both played by the harness's bot. Run first,
//    so nothing earlier in this file can move them. If another change moves non-career play on purpose, re-pin it from
//    that change's bundle without the career sources.
/* BASE re-pinned for the county clubs' rerating (LOCAL, the owner, 14 Nov 2026: "rerate the lower clubs - farnham shouldnt be as high as
   they are"): Farnham 58 and Haslemere 43, a step down, so the two matches they play here move; the simulated pair does not. With
   LOCAL='{"on":false}' this build gives BEFORE_LOCAL, 1.6's pin, exactly, and the older pins below hold in that build as they did (both
   checked first, in a child: offRun). */
const BASE = '1qskkt8 1eof05a 17j8t64';   // re-pinned 19 Dec 2026 for the ruck's Use It (RUCKPICK.wide 4/3/2, useIt): the arcade and the plain match moved (126i8az 1jkg10f to 1eof05a 17j8t64), AI v AI did not; RUCKPICK='{"wide":[5,4,3],"useIt":0}' gives the old pin back. Before that, re-pinned at the ruck picker (1.10.1, RUCKPICK, src/duels.js), and again at its fourth cut (19 Nov: the picker shielded from opponents' shoves while the ruck is down, and the ball no longer held for a man a shove nudged just out of the box): the bot plays your side's rucks in the arcade and the plain match, so both moved; the simulated pair (AI v AI) did not. With RUCKPICK='{"on":false}' this build gives BEFORE_RUCKPICK, 8fb3bc0's pin, exactly (checked first, in a child: ruckpickProof)
const BEFORE_RUCKPICK = '1qskkt8 k9xdrl 116a698';   // 8fb3bc0 (1.10)
const BEFORE_LOCAL = '1qskkt8 143wn4d 1miitz';   // 1.6 (b9fa00d), LOCAL off   // 1.6 (2026-11-14): the possession calls and the interception rules (src/calls.js) and the kick chase (src/chase.js) together, as the game ships, both acting everywhere on purpose; with CALLS='{"on":false}' CHASE='{"on":false}' this build gives BEFORE_CALLS_CHASE, b4a25d5's pin, exactly; with the chase off alone, WITH_CALLS; with the calls off alone, WITH_CHASE (each checked first, below)
const WITH_CALLS = '1n6dxsr 143wn4d 1miitz';   // the calls on and the chase off, wt/calls' pin (a032b3a): re-pinned for the possession calls and the interception rules (src/calls.js, 2026-11-13), which act everywhere on purpose (nobody intercepts out of the passer's hands, nobody down, retiring or offside plays the ball, and the calls count their tags)
const WITH_CHASE = '12zjnnt 2t389e 109lrns';   // the chase on and the calls off, wt/chase's pin (fc90ec0): re-pinned for the kick chase (src/chase.js, 2026-11-13), which acts on every open-play kick on purpose, and again the same day for its react 0 (pace alone, the owner's choice: CHASE='{"react":0.2}' gives 98e11c8's 1s0b74m u9u1l2 1vlxyhf)
const BEFORE_CALLS_CHASE = 'ss6zh6 2t389e 15iy6u1';   // b4a25d5's pin, the calls and the chase both off: re-pinned for the knock-ons (src/knock.js, 2026-11-11), which act everywhere on purpose; with KNOCK='{"on":false}' (and the calls and the chase off) this build gives BEFORE_KNOCK, 20cbcaf's pin, exactly (checked first, below)
const BEFORE_KNOCK = '1d56gf4 11g54x7 2bxef7';   // re-pinned at the merge of pressure and the maul into wt/pr14int (2026-11-09), which together move AI v AI again on purpose; with PRESSURE='{"on":false}' MAUL='{"on":false}' this build gives 0b1293c's pin exactly, lhsdx3 1vnm2gm 70qhmw; with MAUL off alone, pressure's, 7kryop s07wn3 1imi7lm; with PRESSURE off alone, the maul's, 1m7maez 1ywgzoo 1j6vnpk. Pressure's note: re-pinned at pressure (PRESSURE, src/contact.js, 2026-11-09), which changes AI v AI and every match on purpose (the count, the spill, the egg's hops, a knock-on's beat); with PRESSURE='{"on":false}' this build gives the pin before it exactly, lhsdx3 1vnm2gm 70qhmw. The maul's note: re-pinned at the maul (src/maul.js, 2026-11-09, as reviewed: never in the carrier's own in-goal or with a man from in front of the ball, a ringed tackler let go of a maul in the world, no Tackle into one once called): the CPU calls mauls in AI v AI and in the matches the bot plays, so all three moved; with MAUL='{"on":false}' this build gives the pin before it exactly, lhsdx3 1vnm2gm 70qhmw. Before that: re-pinned at the real order (src/ratings.js, CLUB_RATED, 2026-11-09): Farnham v Haslemere, the two matches here, are 61 (12) v 46 (7), were 75 (17) v 64 (13); with CLUB_RATED=band this build gives the pin before it exactly, lhsdx3 1wmrjk7 n3fvw5 (AI v AI did not move). Before that: re-pinned at PR #14's club table (src/ratings.js, CLUB_RATED): Haslemere, Farnham's opponent here, is 64 (13), was 67 (14); with CLUB_RATED=off this build gives the pin before it exactly, lhsdx3 1wmrjk7 uge569 (the arcade match and AI v AI did not move). Before that: re-pinned at the PR #14 merge for its calmer passing (PASS_FLIGHT: the ball hangs longer and a catcher gets a moment): with PASS_FLIGHT='{"match":1,"kids":1,"grace":[0,0,0],"graceKids":0}' this build gives the old pin exactly, 1o2r2g2 1uombq7 12cy4qs. Before that: re-pinned at the Stamina merge (the arcade match moved: Stamina acts in arcade matches), and again when the nations were rated on the XV hierarchy: England and Italy, in the two AI v AI matches, have new ratings; with their old ones put back the value is the earlier 1vg5qro, so the career still changes no non-career play
// re-pinned at the official XV tables: England, France and Italy (the AI v AI matches) re-rated; with the XV hierarchy's ratings put back the value is that commit's 18qgoe5
const fingerprint = withoutSpace(() => {
  const out = [];
  reseed(23);
  out.push(json(T.simulate(2, 60, 1).map(r => [r.teams, r.score, r.tries, r.steps])));
  for (const [i, o] of [[0, { arcade:true, duels:'live' }], [1, { duels:'off' }]]) {
    reseed(100 + i);
    T.newMatch(X.CLUBS[0], X.CLUBS[1], { halfLen:60, diff:1, headless:true, humans:[true, false], ...o });
    let n = 0; while (!T.M.over && n < 200000) { bot(0); T.update(T.STEP); n++; }
    out.push(json([T.M.score, T.M.tries, T.M.stats, n]));
  }
  return out.map(fnv).join(' ');
});
const LOCAL_ON = !!(T.local && T.local.LOCAL.on), RERATE = LOCAL_ON && !!T.local.LOCAL.rerate;   // the county clubs: the older pins are 1.6's world, so they are checked where LOCAL is off (the child); RERATE, the owner's rerating (with it off, 8089294's ratings: 1.6's pin here)
if (!LOCAL_ON) { const CL = T.calls && T.calls.CALLS, CS = T.chase && T.chase.CHASE, CL0 = !!(CL && CL.on), CS0 = !!(CS && CS.on);   // the possession calls (src/calls.js) and the kick chase (src/chase.js): both off with the knock-ons (20cbcaf predates all three), both off, each alone, then as they were (CALLS= and CHASE= in the harness)
  const feats = (cl, cs) => { if (CL) CL.on = cl; if (CS) CS.on = cs; };
  if (T.knock) { T.knock.KNOCK.on = false; feats(false, false); const off = fingerprint(); T.knock.KNOCK.on = true; feats(CL0, CS0); ok(off === BEFORE_KNOCK, `with the knock-ons, the possession calls and the kick chase off (KNOCK, src/knock.js; CALLS, src/calls.js; CHASE, src/chase.js), as 20cbcaf (${off}, pinned ${BEFORE_KNOCK})`); }
  if (CL || CS) { feats(false, false); const off = fingerprint(); feats(CL0, CS0); ok(off === BEFORE_CALLS_CHASE, `with the possession calls and the kick chase off (CALLS, src/calls.js; CHASE, src/chase.js), as b4a25d5 (${off}, pinned ${BEFORE_CALLS_CHASE})`); }
  if (CL && CS) { feats(true, false); const calls = fingerprint(); feats(false, true); const chase = fingerprint(); feats(CL0, CS0);
    ok(calls === WITH_CALLS, `with the possession calls on and the kick chase off, as wt/calls (a032b3a) (${calls}, pinned ${WITH_CALLS})`);
    ok(chase === WITH_CHASE, `with the kick chase on and the possession calls off, as wt/chase (fc90ec0) (${chase}, pinned ${WITH_CHASE})`); }
}
{ const now = fingerprint();
  if (LOCAL_CHILD) { console.log(now); process.exit(failed ? 1 : 0); }   // the LOCAL off child (offRun): 1.6's pin, the older ones checked above
  if (LOCAL_ON) { const off = await offRun(new URL(import.meta.url));
    ok(!off.fails.length && off.last === BEFORE_LOCAL, `with the county clubs off (LOCAL), as 1.6 (b9fa00d), and every older pin as before (${off.last}, pinned ${BEFORE_LOCAL}${off.fails.length ? '; ' + off.fails.join('; ') : ''})`); }
  if (RERATE) { const was = await offRun(new URL(import.meta.url), { LOCAL:'{"rerate":false}' });   // 8089294's ratings, the county clubs on: its pin, which was 1.6's
    ok(!was.fails.length && was.last === BEFORE_LOCAL, `with the rerating off (LOCAL rerate), as 8089294 (${was.last}, pinned ${BEFORE_LOCAL}${was.fails.length ? '; ' + was.fails.join('; ') : ''})`); }
  if (RERATE) await ruckpickProof(new URL(import.meta.url), BEFORE_RUCKPICK, ok);
  ok(now === (RERATE ? BASE : BEFORE_LOCAL), `non-career matches play exactly as they did before the career (seeded fingerprint ${now}, pinned ${RERATE ? BASE : BEFORE_LOCAL})`); }

// the browser save, counted
const memory = {}; let writes = 0;
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; writes++; } };
const saved = () => JSON.parse(memory['tryline.v1']);
// the harness answers querySelectorAll('.screen') with its own list; the career's screens join it here, so showScreen toggles them
const SCREENS = ['s-career-new', 's-teams', 's-career-look', 's-career', 's-career-train', 's-career-table', 's-career-end'];
{ const qsa = document.querySelectorAll;
  document.querySelectorAll = sel => (sel === '.screen' ? qsa(sel).concat(SCREENS.map(id => $(id))) : qsa(sel)); }
const shown = () => ['s-home', ...SCREENS].find(id => !$(id).hidden);
const keys = C.skills().map(([k]) => k);
const ids = l => l.map(t => t.id).join();
// every game won by the higher-ranked side, the user ranked `place`: a finished season with a known table
function finish(cr, place) {
  const c = cr.season, order = [1, 2, 3, 4, 5]; order.splice(place - 1, 0, c.user);
  finishOrder(cr, order);
}
function finishOrder(cr, order) {                    // the season's six in finishing order, each beating everyone below it
  const c = cr.season, rk = i => order.indexOf(i);
  c.results = c.fixtures.map(rd => rd.map(([h, a]) => (rk(h) < rk(a) ? { h, a, hs:20, as:0, ht:4, at:0 } : { h, a, hs:0, as:20, ht:0, at:4 })));
  c.round = 5;
}
// a career match to full time through the real path: Play Match, then the hooter at the end of the second half
function playOut(us, them, deeds) {
  ok(C.play(), 'Play Match starts a career match');
  T.M.half = 2; T.M.score = [us, them]; T.M.tries = [Math.floor(us/5), Math.floor(them/5)];
  if (deeds) T.M.careerDeeds = { tries:0, tackles:0, goals:0, ...deeds };
  T.arcade.endHalf();
  D.exitMatch();
}
const skillsTo = (cr, v) => { for (const k of keys) cr.skills[k] = v; };
const overallAt = ovr => Math.ceil(1 + (ovr - 40.5)*98/59);   // the smallest skill (all five alike) that gives this overall, as careerOverall rounds it
// A stand-in for the cups engine, by its contract (career3-spec, Contracts 1): plain serialisable objects, his side at cup.user,
// his matches in order (cupFixture's home and away alternate, so a result is checked in the fixture's order), a knockout lost
// is the end, a tour goes to whoever wins two. log records every cupNew and cupRecord.
function stubCups() {
  const log = [];
  const S = {
    log,
    cupNew(id, o) {
      log.push(['new', id, o]);
      const labels = id === 'euro' ? ['Semi-Final', 'Final'] : id === 'world' ? ['Pool B', 'Pool B', 'Quarter-Final', 'Semi-Final', 'Final'] : ['Test 1 of 3', 'Test 2 of 3', 'Test 3 of 3'];
      const user = id === 'tour' ? { id:'HNT', name:'Home Nations', kit:'#c8102e', trim:'#f2efe6', pace:5, power:5, handling:5, kicking:5, stamina:3 } : o.user;
      const opps = id === 'euro' ? [X.FRANCE[0], X.CELTIC[0], X.SOUTH_AFRICA[0]] : id === 'tour' ? [X.natList(o.cat).find(t => t.id === 'NZL')] : X.natList(o.cat).filter(t => t.id !== o.user.id).slice(0, 4);
      return { id, user:0, teams:[user, ...opps].map(t => ({ ...t })), labels, results:[], won:0, lost:0 };
    },
    done:c => (c.id === 'tour' ? c.won >= 2 || c.lost >= 2 : c.lost > 0 || c.results.length >= c.labels.length),
    cupFixture(c) { if (S.done(c)) return null; const k = c.results.length, opp = 1 + (k % (c.teams.length - 1)), ko = !/^Pool/.test(c.labels[k]); return k % 2 ? { home:opp, away:c.user, label:c.labels[k], ko } : { home:c.user, away:opp, label:c.labels[k], ko }; },   // ko: a knockout or a Test, never a pool match
    cupRecord(c, r) { log.push(['record', c.id, r]); const f = S.cupFixture(c), h = f.home === c.user, us = h ? r.score[0] : r.score[1], them = h ? r.score[1] : r.score[0]; c.results.push([us, them]); if (us > them) c.won++; else c.lost++; },
    cupWinner:c => (S.done(c) ? ((c.id === 'tour' ? c.won >= 2 : c.lost === 0) ? c.user : 1) : -1),
    cupLabel(c) { const f = S.cupFixture(c); return f ? f.label : ''; },
    cleanCup:c => (c && typeof c === 'object' && Array.isArray(c.teams) && ['euro', 'world', 'tour'].includes(c.id) ? json2(c) : null),
    cupTriple:null,
  };
  return S;
}
// the Locker's medals: its own lockerEvent once it is in the build, else a stand-in here that counts them
const LOCKER = /function lockerEvent\b/.test(readGameSource()), medals = [];
const CUPS_ENGINE = /function cupNew\b/.test(readGameSource());   // the real cups engine (src/cups.js) in this build: section 3c plays it
if (!LOCKER) globalThis.lockerEvent = id => medals.push(id);
C.setCups(false);                                    // no cups unless a section brings its stand-in

// 1. a new player
{
  ok(keys.includes('stamina') && keys.slice(0, 4).join() === 'pace,power,handling,kicking', `the player's skills are the team abilities plus Stamina (${keys})`);
  ok(C.create({ pos:'B', num:4 }) === null, 'a player needs a club');
  const a = C.create({ name:'  Alfie<script>123 ', pos:'F', num:2, club:X.CLUBS[0] });
  ok(a && a.name === 'Alfiescript' && a.pos === 'F' && a.num === 2, `the name keeps letters only (${a && a.name})`);
  ok(C.create({ name:'Maximilianotheodore', pos:'B', num:5, club:X.CLUBS[0] }).name.length === 12, 'a name is at most 12 letters');
  ok(C.create({ name:'', pos:'B', num:7, club:X.CLUBS[0] }).name === '', 'the name is optional');
  ok(C.create({ pos:'F', num:5, club:X.CLUBS[0] }).num === 1 && C.create({ pos:'B', num:2, club:X.CLUBS[0] }).num === 4, 'forwards wear 1 to 3, backs 4 to 7');
  ok(C.create({ pos:'Prop', num:9, club:X.CLUBS[0] }).pos === 'B', 'an unknown position is a back');
  ok(keys.every(k => Number.isInteger(a.skills[k]) && a.skills[k] >= 1 && a.skills[k] <= 99), 'every skill is 1 to 99');
  const o = C.overall(a.skills);
  ok(o >= 58 && o <= 64, `a new player is a rookie, about 61 overall (${o})`);
  ok(C.overall(Object.fromEntries(keys.map(k => [k, 1]))) === 40 && C.overall(Object.fromEntries(keys.map(k => [k, 99]))) === 99, 'the overall runs 40 to 99, like the team cards');
  const mine = { id:'MYT', name:'My Town', kit:'#c8102e', trim:'#f2efe6', custom:true, key:'my1', pace:5, power:5, handling:3, kicking:1 };
  const rookies = [X.CLUBS[0], X.ENGLAND[0], X.SCOTLAND[9], X.FRANCE[0], mine].map(club => C.create({ pos:'B', num:5, club }));
  ok(rookies.every(r => json(r.skills) === json(rookies[0].skills)), 'a rookie whatever the club: Farnham, Bath, Selkirk, Toulouse and a team you made all start with the same skills');
  const c = a.season;
  ok(a.year === 1 && a.phase === 'league' && c && c.round === 0 && c.user === 0 && c.teams.length === 6 && c.fixtures.length === 5, 'a career starts in year 1 at its club\'s league: six sides, five rounds');
  ok(c.fixtures.every(rd => rd.length === 3 && rd.filter(p => p.includes(0)).length === 1), 'your side plays once a round');
  ok(new Set(c.fixtures.map(rd => rd.find(p => p.includes(0)).find(i => i))).size === 5, 'and everyone else once');
  ok(a.cup === null && a.offers === null && a.country === null && json(a.trophies) === '[]' && json(a.history) === '[]', 'no cup, no offers, no country and no trophies yet');
  ok(json(C.clean(a)) === json(a), 'a new career passes its own validator unchanged');
  ok(C.PHASES.join() === 'league,county,cup,intl,tour,transfer', 'a year\'s phases, in order: the league, the county cup (a Local club\'s), the European Cup, the international window, the tour, the transfer window');
}

// 2. his club's league, and his country's six
{
  const same = (t, base) => ['pace', 'power', 'handling', 'kicking', 'stamina'].every(k => t[k] === base[k]) && t.id === base.id && t.name === base.name;
  const FAR = X.CLUBS[0], cr = C.create({ pos:'B', num:4, club:FAR });
  ok(cr.league === 'sur' && C.league(cr) === 'sur' && same(C.teamFor(cr), FAR), 'Farnham: his club at full strength, in Local · Surrey');
  const opp = cr.season.teams.slice(1);
  const surrey = X.TEAM_LISTS.find(l => l.key === 'sur').teams;   // Surrey's list: its twelve, and with LOCAL every Surrey club
  ok(opp.length === 5 && opp.every(t => same(t, surrey.find(k => k.id === t.id))) && !opp.some(t => t.id === 'FAR'), 'against five other Surrey clubs, at full strength');
  for (const [id, list, key] of [['BTH', X.ENGLAND, 'eng'], ['GLA', X.CELTIC, 'cel'], ['AYR', X.SCOTLAND, 'sco'], ['AKL', X.NEW_ZEALAND, 'nzl'], ['KOB', X.JAPAN, 'jpn'], ['TLS', X.FRANCE, 'fra'], ['ADL', X.AUSTRALIA, 'aus'], ['PRE', X.SOUTH_AFRICA, 'rsa']]) {
    const p = C.create({ pos:'B', num:5, club:list.find(t => t.id === id), league:'sur' }), five = p.season.teams.slice(1);
    ok(p.league === key && C.teamFor(p).id === id && five.length === 5 && five.every(t => list.some(a => a.id === t.id && same(t, a)) && t.id !== id), `${id}: a year in its own league (${key}), against five others from it, whatever list it says it was picked on`);
  }
  // a team you made: the list it was picked on is its league; anything else is Local
  const made = { id:'MYT', name:'My Town', kit:'#c8102e', trim:'#f2efe6', custom:true, key:'my1', pace:5, power:5, handling:3, kicking:1, stamina:3 };
  const onFra = C.create({ pos:'F', num:3, club:made, league:'fra' });
  ok(onFra.league === 'fra' && onFra.season.teams[0].name === 'My Town' && onFra.season.teams[0].kicking === 1 && onFra.season.teams.slice(1).every(t => X.FRANCE.some(f => f.id === t.id)), 'a team you made, picked on National · France, plays the Top 14');
  ok(['sur', undefined, 'int', 'nope'].every(k => C.create({ pos:'F', num:3, club:made, league:k }).league === 'sur'), 'picked on Local, or on no list it can play (International, a bad key): Local · Surrey');
  // My League: an imported club plays its own league's sides, while the league is saved
  const league = { teams:[0, 1, 2, 3, 4, 5].map(i => ({ id:'IM' + 'ABCDEF'[i], name:'Import ' + 'ABCDEF'[i], kit:'#123456', trim:'#abcdef', pace:3, power:3, handling:3, kicking:3, stamina:3 })) };
  T.importer.setLeague(league);
  const imp = C.create({ pos:'B', num:5, club:{ ...league.teams[0], custom:true, key:'my0' }, league:'my' });
  ok(imp.league === 'my' && C.league(imp) === 'my' && imp.season.teams.slice(1).every(t => /^Import [B-F]$/.test(t.name)), `an imported club on My League plays the rest of it (${imp.season.teams.slice(1).map(t => t.name).join(', ')})`);
  T.importer.setLeague(null);
  ok(C.league(imp) === 'sur' && C.opponents(imp).every(t => surrey.some(k => k.id === t.id)), 'with the league removed, Local (Surrey)');
  // International: his country's six in the category's twelve
  ok(C.teamFor({ ...cr, country:'WAL' }, 'intl').name === 'Wales' && ids(C.opponents({ ...cr, country:'WAL' }, 'intl')) === 'IRE,FRA,ENG,SCO,ITA', 'International: Wales against the other five of the Six Nations, in the table\'s order');
  ok(ids(C.opponents({ ...cr, country:'NZL' }, 'intl')) === 'RSA,AUS,ARG,FIJ,JPN', 'New Zealand against the other five of the second six');
  const all = [...X.NATIONAL.flat().map(club => C.create({ pos:'B', num:5, club })).flatMap(p => p.season.teams), ...X.NAT_MEN.flatMap(id => [C.teamFor({ ...cr, country:id }, 'intl'), ...C.opponents({ ...cr, country:id }, 'intl')])];
  ok(all.every(t => ['pace', 'power', 'handling', 'kicking', 'stamina'].every(k => Number.isInteger(t[k]) && t[k] >= 1 && t[k] <= 5)), 'every side in every league and every six keeps whole abilities from 1 to 5');
  // a Legends side in the list (the Locker's, once unlocked) is never his country or an opponent he did not pick
  const men = X.natList('men'); men.push({ id:'LGD', name:'Legends', kit:'#111111', trim:'#ffffff', pace:5, power:5, handling:5, kicking:5, stamina:5, legend:true });
  ok(!C.nations('men').some(t => t.legend) && C.nations('men').length === (MORE_ON ? 14 : 12) && C.callUps({ ...cr }).length === 12 && !C.callUps({ ...cr }).some(t => t.legend) && !C.opponents({ ...cr, country:'NZL' }, 'intl').some(t => t.legend), 'a Legends side is never in the call-up\'s twelve or a country\'s six');   // the nations a career knows: the twelve, and Tonga and Samoa (NAT_MORE); a pick is of the twelve
  men.pop();
}

// 2b. Men | Women
{
  const FAR = X.CLUBS[0], men = C.create({ pos:'B', num:4, club:FAR }), women = C.create({ pos:'B', num:4, club:FAR, cat:'women' });
  ok(men.cat === 'men' && C.create({ pos:'B', num:4, club:FAR, cat:'minis' }).cat === 'men' && C.create({ pos:'B', num:4, club:FAR, cat:'x' }).cat === 'men', 'Men unless Women is picked: Career has no Minis');
  ok(women.cat === 'women' && women.season.teams.every(t => t.cat === 'women' && / Women$/.test(t.name)) && women.season.teams[0].name === 'Farnham Women', `a women's career names every side for it (${women.season.teams.map(t => t.name).join(', ')})`);
  ok(men.season.teams.every(t => !('cat' in t) && !/ Women$/.test(t.name)), 'a men\'s career is named as before');
  const R = ['pace', 'power', 'handling', 'kicking', 'stamina'], same = (a, b) => R.every(k => a[k] === b[k]) && a.id === b.id && a.kit === b.kit;
  ok(X.NATIONAL.flat().every(club => same(C.teamFor({ ...women, club }, 'league'), C.teamFor({ ...men, club }, 'league'))), 'clubs are rated the same for Men and Women: ratings, codes and kits are the men\'s');
  const engW = X.natList('women').find(t => t.id === 'ENG'), wNat = C.teamFor({ ...women, country:'ENG' }, 'intl');
  ok(same(wNat, engW) && wNat.name === 'England Women' && !same(wNat, C.teamFor({ ...men, country:'ENG' }, 'intl')) && C.opponents({ ...women, country:'ENG' }, 'intl').every(t => { const o = X.natList('women').find(n => n.id === t.id); return o && same(t, o) && t.cat === 'women'; }), 'International on Women: England Women and the other five at the women\'s ratings, not the men\'s');
  ok(C.teamFor({ ...women, country:'FIJ' }, 'intl').name === 'Fiji Women', 'the nations too');
  ok(C.clean({ ...json2(men), cat:undefined }).cat === 'men' && C.clean(json2(women)).cat === 'women' && C.clean({ ...json2(women), cat:'minis' }).cat === 'men', 'the save keeps Women; a career from before it, or a bad value, is Men');
  ok(C.clean(json2(women)).season.teams[0].cat === 'women', 'a saved season keeps its names and category');
  ok(ids(C.opponents({ ...women, country:'NZL' }, 'intl')) === 'CDN,USA,AUS,RSA,FIJ' && ids(C.opponents({ ...women, country:'WAL' }, 'intl')) === 'ENG,FRA,IRE,ITA,SCO', 'Women: New Zealand plays Canada, the USA, Australia, South Africa and Fiji; Wales the Six Nations');
  const intl = (cr, country) => C.clean({ ...json2(cr), phase:'intl', season:null, country }).country;
  ok(intl(women, 'CDN') === 'CDN' && intl(men, 'CDN') === 'ENG' && intl(women, 'JPN') === 'ENG' && intl(men, 'JPN') === 'JPN', 'Canada is a women\'s country only, Japan a men\'s; in the window a bad one is England');
  const call = (cat, pick) => { const p = C.create({ pos:'B', num:6, club:FAR, cat }); C.set(p); skillsTo(p, overallAt(C.CALL.bar)); finish(p, 3); C.advance(pick); return p; };
  const cw = call('women', 'USA');
  ok(cw.phase === 'intl' && cw.country === 'USA' && cw.season.teams[0].name === 'USA Women' && ids(cw.season.teams.slice().sort((a, b) => (a.id < b.id ? -1 : 1))) === 'AUS,CDN,FIJ,NZL,RSA,USA', 'a women\'s call-up to the USA: the USA against New Zealand, Canada, Australia, South Africa and Fiji');
  const cm = call('men', 'USA');
  ok(cm.phase === 'intl' && cm.country === 'ENG', 'a men\'s call-up cannot be the USA: England');
  const ca = call('men', 'ARG');
  ok(ca.country === 'ARG' && ca.season.teams[0].name === 'Argentina' && ca.season.teams.length === 6, 'picking Argentina starts the window as Argentina');
  C.set(null);
}

// 3. the year, without the cups engine: the league, the international window, the transfer window
{
  medals.length = 0;
  const FAR = X.CLUBS[0], cr = C.create({ pos:'B', num:6, club:FAR }); C.set(cr);
  ok(C.ahead(cr).label === 'Round 1 of 5' && C.outcome(cr) === null && !C.advance() && !C.sign('BTH'), 'mid-season there is no outcome, nothing to advance and no window');
  finish(cr, 3);
  let out = C.outcome(cr);
  ok(C.ahead(cr) === null && out.kind === 'league' && out.place === 3 && !out.won && out.next.phase === 'transfer', `third, a rookie: the transfer window next (${json(out.next)})`);
  const firstId = cr.season.id, w0 = writes;
  ok(C.advance() && cr.phase === 'transfer' && cr.season === null && cr.cup === null && writes > w0, 'Continue: the transfer window, saved');
  ok(cr.history.length === 1 && json(cr.history[0]) === json({ year:1, kind:'league', name:'Farnham', place:3, w:3, d:0, l:2 }) && json(cr.trophies) === '[]', 'the year\'s league into his history; third wins nothing');
  ok(Array.isArray(cr.offers) && cr.offers.length >= 2 && cr.offers.length <= 3 && cr.offers.every(id => X.NATIONAL.flat().some(t => t.id === id)) && new Set(cr.offers).size === cr.offers.length, `two or three offers, every one a club from the national lists (${cr.offers})`);
  ok(!C.advance() && C.outcome(cr) === null, 'the window is not Continue: an offer or Stay');
  // Stay
  ok(C.sign(null) && cr.year === 2 && cr.phase === 'league' && cr.club.id === 'FAR' && cr.league === 'sur' && cr.offers === null && cr.season.round === 0 && cr.season.id !== firstId && cr.season.teams[0].id === 'FAR', 'Stay: year 2 at Farnham, a new league season');
  ok(!C.sign(null) && cr.year === 2, 'and only in the window');
  // a title
  finish(cr, 1); out = C.outcome(cr);
  ok(out.won && out.place === 1 && out.next.phase === 'transfer', 'Farnham win the league: Surrey has no European Cup, and he is not rated for a call-up');
  C.advance();
  ok(json(cr.trophies) === json([{ kind:'league', year:2, name:'Farnham' }]), 'the title is his first trophy');
  // a transfer
  const offer = cr.offers[0], to = X.NATIONAL.flat().find(t => t.id === offer), list = X.TEAM_LISTS.find(l => l.teams.includes(to));
  ok(C.sign(offer) && cr.year === 3 && cr.club.id === offer && cr.league === list.key && cr.season.teams[0].id === offer && cr.season.teams.slice(1).every(t => list.teams.some(o => o.id === t.id && o.id !== offer)), `an offer taken: year 3 at ${to.name}, in its own league (${list.key})`);
  ok(LOCKER || medals.join() === 'transfer', `the Locker hears of the transfer (${medals})`);
  finish(cr, 4); C.advance();
  const mine = cr.club.id;
  ok(C.sign('ZZZ') && cr.club.id === mine && cr.year === 4, 'an id that was not offered is Stay');
  // the call-up: the overall at the bar at the end of the league
  medals.length = 0;
  skillsTo(cr, overallAt(C.CALL.bar));
  finish(cr, 2); out = C.outcome(cr);
  ok(C.CALL.bar === 80 && C.overall(cr.skills) === 80 && out.next.phase === 'intl' && out.next.kind === 'six' && out.next.first, `at overall ${C.CALL.bar}: called up, his first (${json(out.next)})`);
  ok(C.advance('WAL') && cr.phase === 'intl' && cr.country === 'WAL' && cr.season.teams[0].name === 'Wales' && ids(cr.season.teams.slice(1)) === 'IRE,FRA,ENG,SCO,ITA' && cr.club.id === mine, 'picking Wales: the window is Wales\'s Six Nations, a year 4 with no World Cup in the build (no cups engine), his club kept');
  ok(LOCKER || medals.join() === 'callup', `the Locker hears of his first call-up (${medals})`);
  ok(C.ahead(cr).label === 'Round 1 of 5' && C.drills(cr).length > 0 && !cr.trained, 'a full international season: five rounds, training as in the league');
  finish(cr, 1); out = C.outcome(cr);
  ok(out.kind === 'intl' && out.won && out.next.phase === 'transfer', 'the Six Nations won; no tour in a year 4, and none without the cups engine');
  C.advance();
  ok(cr.history.length === 5 && cr.history[4].kind === 'intl' && cr.history[4].name === 'Wales' && cr.trophies.filter(t => t.kind === 'league').length === 2 && cr.trophies.at(-1).name === 'Wales', 'the window into his history; his country\'s title a trophy');
  C.sign(null);
  // the next year: the same country, no picker; a Triple Crown
  medals.length = 0;
  finish(cr, 5); out = C.outcome(cr);
  ok(cr.year === 5 && out.next.phase === 'intl' && !out.next.first, 'year 5, still rated: called up again, no picker');
  C.advance('FRA');
  ok(cr.country === 'WAL' && medals.length === 0, 'his country is kept, and a later call-up is no medal');
  const T6 = cr.season.teams, at = id => T6.findIndex(t => t.id === id);
  finishOrder(cr, [at('FRA'), 0, at('IRE'), at('ENG'), at('SCO'), at('ITA')]);   // France first; Wales second, beating Ireland, England and Scotland
  out = C.outcome(cr);
  ok(out.place === 2 && out.triple && !out.won, 'second, but Wales beat the other three home nations: the Triple Crown');
  C.renderEnd();
  ok($('ce-title').textContent === 'Triple Crown' && $('ce-title').classList.contains('gold') && beside() === 'triple', 'the screen says so, the crown beside his shirt');
  C.advance();
  ok(cr.trophies.at(-1).kind === 'triple' && cr.trophies.at(-1).name === 'Wales' && cr.trophies.at(-1).year === 5, 'and it is in his cabinet');
  ok(LOCKER || medals.join() === 'triple', `and the Locker hears of it, once, as it is banked (${medals})`);
  // the transfer offers, measured
  const target = C.target;
  ok(target(61) === 58 && target(99) === 75 && target(40) === 58 && Math.abs(target(80) - 66.5) < 1e-9 && Math.abs(target(70) - (58 + 9*17/38)) < 1e-9, 'his overall 61 to 99 maps onto the national clubs\' 58 to 75, linearly and capped');
  { const lo = Math.min(...X.NATIONAL.flat().map(X.overallOf)), hi = Math.max(...X.NATIONAL.flat().map(X.overallOf)), never = X.NATIONAL.flat().filter(t => !Array.from({ length:39 }, (_, i) => target(61 + i)).some(v => Math.abs(X.overallOf(t) - v) <= 1));
    ok(lo === 58 && hi === 75 && !never.length, `the band is the national lists' own (${lo} to ${hi}), so every national club is within a point of some target, Scotland's bottom five (58) included (never: ${never.map(t => t.id)})`); }
  const near = [], counts = new Set();
  let leaguesMixed = 0, draws = 0, own = 0, sorted = true;
  for (const ovr of [61, 66, 72, 80, 88, 95, 99]) for (const club of [X.CLUBS[0], X.ENGLAND[0], X.SCOTLAND[0]]) for (let i = 0; i < 20; i++) {
    const p = C.create({ pos:'B', num:5, club }); skillsTo(p, overallAt(ovr));
    const got = C.offers(p).map(id => X.NATIONAL.flat().find(t => t.id === id));
    draws++; counts.add(got.length);
    if (got.some(t => t.id === club.id)) own++;
    near.push(Math.max(...got.map(t => Math.abs(X.overallOf(t) - target(C.overall(p.skills))))));
    const far = Math.max(...got.map(t => Math.abs(X.overallOf(t) - target(C.overall(p.skills))))), lists = t => X.TEAM_LISTS.find(l => l.teams.includes(t)).key;
    const could = new Set(X.NATIONAL.flat().filter(t => t.id !== club.id && Math.abs(X.overallOf(t) - target(C.overall(p.skills))) <= far).map(lists)).size;
    if (new Set(got.map(lists)).size === Math.min(got.length, could)) leaguesMixed++;   // as many leagues as the band holds
    if (got.some((t, j) => j && X.overallOf(t) > X.overallOf(got[j - 1]))) sorted = false;
  }
  ok(own === 0 && [...counts].sort().join() === '2,3', `two or three offers (${[...counts]}), never his own club (${own} of ${draws})`);
  ok(Math.max(...near) <= 3, `every offer within the band of his target, widened until there are two (furthest ${Math.max(...near).toFixed(2)})`);
  ok(leaguesMixed === draws && sorted, `from different leagues wherever the band has them (${leaguesMixed} of ${draws} draws), best first`);
  const r0 = rndCalls(); C.offers(cr); ok(rndCalls() > r0, 'the offers are a draw, made as the window opens');
  C.set(null);
}

// 3b. the year with the cups engine (a stand-in by its contract): the European Cup, the World Cup and the Home Nations Tour
{
  const S = stubCups(); C.setCups(S); medals.length = 0;
  const bath = C.create({ pos:'B', num:7, club:X.ENGLAND[0] }); C.set(bath); bath.year = 2;
  finish(bath, 1); let out = C.outcome(bath);
  ok(out.won && json(out.next) === json({ phase:'cup', kind:'euro' }), 'Bath win England: the European Cup next');
  C.advance();
  const made = S.log.at(-1);
  ok(bath.phase === 'cup' && bath.season === null && bath.cup && bath.cup.id === 'euro' && made[1] === 'euro' && made[2].user.id === 'BTH' && made[2].cat === 'men' && made[2].list === 'eng' && made[2].year === 2, `cupNew('euro', { user:Bath, cat, list:'eng', year })`);
  ok(bath.trophies.length === 1 && bath.trophies[0].kind === 'league', 'the league title banked first');
  ok(C.ahead(bath).label === 'Semi-Final' && C.eyebrow(bath) === 'European Cup · Semi-Final' && !L.dilemma(bath) && C.drills(bath).length > 0 && !bath.trained, 'the hub: European Cup · Semi-Final, training before it, no dilemma');
  ok(C.ahead(bath).ko === true && json(C.matchOpts(bath, C.ahead(bath))) === json({ cup:'euro', cupKO:true }), 'a cup match hands startMatch the cup and that it is a knockout (cupKO), as Championship mode\'s cup matches do');
  ok(C.play() && T.M.career === true && T.M.nat[0].id === 'BTH' && T.M.nat[1].id === 'TLS' && (CUPS_ENGINE ? T.M.cup === 'euro' && T.M.cupKO === true : !('cup' in T.M)), `Play Match: a career match; the cup's id and cupKO on it are newMatch's (the cups engine's), never set by the career (${CUPS_ENGINE ? 'cups in the build' : 'no cups in the build'})`);
  T.M.half = 2; T.M.score = [17, 5]; T.M.tries = [3, 1]; T.M.careerDeeds = { tries:1, tackles:0, goals:0 }; T.arcade.endHalf();
  const cardIn = T.M.cupResultDone === true; D.exitMatch();
  ok(json(S.log.at(-1)) === json(['record', 'euro', { score:[17, 5], tries:[3, 1] }]) && bath.cup.results.length === 1 && bath.totals.matches === 1 && C.last().gains.pace === 1, 'full time: into the cup in the fixture\'s order (his side at home), the deeds into his skills');
  ok(cardIn, 'and the result is in for the full-time card (M.cupResultDone), which reads the cup\'s line in place of table points');
  ok(C.ahead(bath).label === 'Final' && C.ahead(bath).home !== 0, 'the Final, away');
  C.play(); T.M.half = 2; T.M.score = [22, 12]; T.M.tries = [4, 2]; T.arcade.endHalf(); D.exitMatch();
  ok(json(S.log.at(-1)[2]) === json({ score:[12, 22], tries:[2, 4] }) && bath.cup.won === 2, 'away: the result handed over home side first');
  out = C.outcome(bath);
  ok(out.kind === 'euro' && out.won && out.next.phase === 'transfer', 'European Cup won; not rated for the window');
  C.renderEnd();
  ok($('ce-title').textContent === 'Winners' && $('ce-eyebrow').textContent === 'European Cup · Year 2' && beside() === 'euro', 'the screen: Winners, its trophy beside his shirt (26 Dec 2026: only the word)');
  C.advance();
  ok(bath.trophies.map(t => t.kind).join() === 'league,euro' && bath.phase === 'transfer', 'and the European Cup is in his cabinet');
  ok(LOCKER || medals.length === 0, `its medal is the cups engine's (cupRecord), never the career's too (${medals})`);
  // a European Cup lost, and a league outside Europe
  const lost = C.create({ pos:'B', num:7, club:X.FRANCE[0] }); C.set(lost); finish(lost, 1); C.advance();
  C.play(); T.M.half = 2; T.M.score = [3, 20]; T.M.tries = [0, 4]; T.arcade.endHalf(); D.exitMatch();
  out = C.outcome(lost);
  ok(lost.phase === 'cup' && out && !out.won && C.ahead(lost) === null, 'Toulouse go out in the Semi-Final');
  C.renderEnd(); ok($('ce-title').textContent === 'Knocked Out' && !beside(), 'Knocked Out, and no trophy');
  C.advance(); ok(lost.trophies.map(t => t.kind).join() === 'league', 'nothing more banked');
  for (const club of [X.AUSTRALIA[0], X.SCOTLAND[0], X.JAPAN[0], X.NEW_ZEALAND[0], X.CLUBS[0]]) {
    const p = C.create({ pos:'B', num:7, club }); C.set(p); finish(p, 1);
    ok(C.outcome(p).next.phase === (C.league(p) === 'sur' ? 'county' : 'transfer'), `${club.name}: no European Cup (${C.league(p)})${C.league(p) === 'sur' ? ', its county cup instead' : ''}`);
  }
  ok(C.EURO.join() === 'eng,fra,cel,rsa', 'the European leagues: England, France, the United Rugby Championship, South Africa');
  // the World Cup: years 4, 8, 12, his country
  // a club with no county cup and no European Cup: the window straight after the league
  const wc = C.create({ pos:'B', num:7, club:X.SCOTLAND[0], cat:'women' }); C.set(wc); wc.year = 4; wc.country = 'NZL'; skillsTo(wc, overallAt(C.CALL.bar));
  finish(wc, 2); out = C.outcome(wc);
  ok(json(out.next) === json({ phase:'intl', kind:'world', first:false }), 'year 4, rated: the World Cup');
  C.advance();
  ok(wc.phase === 'intl' && wc.season === null && wc.cup.id === 'world' && S.log.at(-1)[2].user.name === 'New Zealand Women' && S.log.at(-1)[2].cat === 'women', 'the World Cup, as New Zealand Women');
  ok(C.eyebrow(wc) === 'World Cup · Pool B' && C.teamFor(wc).id === 'NZL', 'World Cup · Pool B');
  for (const y of [8, 12]) { const p = C.create({ pos:'B', num:7, club:X.SCOTLAND[0] }); p.year = y; p.country = 'ENG'; skillsTo(p, 85); finish(p, 3); ok(C.outcome(p).next.kind === 'world', `a World Cup in year ${y}`); }
  for (const y of [3, 5, 6, 7]) { const p = C.create({ pos:'B', num:7, club:X.SCOTLAND[0] }); p.year = y; p.country = 'ENG'; skillsTo(p, 85); finish(p, 3); ok(C.outcome(p).next.kind === 'six', `his country's six in year ${y}`); }
  // the Home Nations Tour: years 2, 6, 10, after the window, for a home-nation player rated CALL.tour
  const lose = p => { while (C.ahead(p)) { C.play(); T.M.half = 2; T.M.score = [0, 10]; T.M.tries = [0, 2]; T.arcade.endHalf(); D.exitMatch(); } };   // a cup played out, lost
  const tour = (year, country, ovr) => { const p = C.create({ pos:'F', num:2, club:X.CELTIC[3] }); C.set(p); p.year = year; p.country = country; skillsTo(p, overallAt(ovr)); finish(p, 4); C.advance(); if (p.season) finish(p, 3); else lose(p); ok(C.overall(p.skills) === ovr, `overall ${ovr}`); return p; };
  let p = tour(6, 'IRE', C.CALL.tour);
  ok(C.CALL.tour === 88 && json(C.outcome(p).next) === json({ phase:'tour', kind:'tour' }), 'year 6, Ireland, overall 88: the window, then the Home Nations Tour');
  C.advance();
  ok(p.phase === 'tour' && p.cup.id === 'tour' && S.log.at(-1)[2].user.id === 'IRE' && S.log.at(-1)[2].n === 1 && C.eyebrow(p) === 'Home Nations Tour · Test 1 of 3' && C.teamFor(p).id === 'IRE', 'cupNew(\'tour\', { user:Ireland, n:1 }): Home Nations Tour · Test 1 of 3');
  for (const [y, n] of [[2, 0], [10, 2]]) { p = tour(y, 'SCO', 95); C.advance(); ok(p.phase === 'tour' && S.log.at(-1)[2].n === n, `year ${y}: the hosts' turn ${n}`); }
  for (const [y, c, o, why] of [[6, 'FRA', 95, 'not a home nation'], [6, 'WAL', 87, 'rated under 88'], [4, 'ENG', 95, 'a World Cup year'], [7, 'ENG', 95, 'year 7']]) { p = tour(y, c, o); ok(C.outcome(p).next.phase === 'transfer', `no tour: ${why}`); }
  p = tour(6, 'ENG', 95); C.advance();
  for (const [us, them] of [[20, 10], [5, 30], [25, 7]]) { C.play(); T.M.half = 2; T.M.score = [us, them]; T.M.tries = [3, 1]; T.arcade.endHalf(); D.exitMatch(); }
  out = C.outcome(p);
  ok(out.kind === 'tour' && out.won && out.next.phase === 'transfer', 'two Tests of three won: the series');
  C.renderEnd(); ok($('ce-title').textContent === 'Series Won', 'Series Won');
  medals.length = 0;
  C.advance(); ok(p.trophies.at(-1).kind === 'tour' && p.trophies.at(-1).name === 'Home Nations' && (LOCKER || medals.length === 0), `the tour in his cabinet, its medal the cups engine's (${medals})`);
  // the save: a cup is kept through cleanCup; a build without the cups moves on to the window
  const e = C.create({ pos:'B', num:7, club:X.ENGLAND[0] }); C.set(e); finish(e, 1); C.advance();
  const back = C.clean(json2(e));
  ok(back.phase === 'cup' && json(back.cup) === json(e.cup) && back.season === null, 'a career in the European Cup saves and loads with its cup');
  C.setCups(false);
  const none = C.clean(json2(e));
  ok(none.phase === 'transfer' && none.cup === null && none.offers === null, 'loaded in a build without the cups: on to the transfer window');
  C.set(none); C.open();
  ok(shown() === 's-career-end' && none.offers && none.offers.length >= 2, 'whose offers are drawn as the hub opens');
  C.set(null);
}

// 3c. calibration: a scripted player is first called up in year 3 or 4. Each round he takes a dilemma's training option when there
//     is one, trains the drill for his lowest skill, and plays a match won 20-10 with five deed points (three tackles and two goals,
//     what the harness's bot averaged in 24 two-minute career matches: 5.0 points a match); at two stars a session he is first called
//     up at the end of year 3, at one star year 4. Seasons' ids are fixed, so the dilemmas are the same every run.
{
  const DRILL = { pace:'cones', power:'tackle', handling:'egg', kicking:'kick', stamina:'circle' };
  const script = stars => {
    reseed(77);
    const cr = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(cr);
    for (let guard = 0; guard < 120 && cr.year <= 6; guard++) {
      if (cr.season && cr.season.round === 0 && !/^career-script/.test(cr.season.id)) cr.season.id = 'career-script-' + cr.year + '-' + cr.phase;
      if (!C.ahead(cr)) {
        if (cr.phase === 'transfer') { C.sign(null); continue; }
        const out = C.outcome(cr);
        if (out.next.phase === 'intl' && out.next.first) { C.set(null); return cr.year; }
        C.advance(); continue;
      }
      const d = L.dilemma(cr);
      if (d) { const j = d.opts.findIndex(o => keys.some(k => o.fx[k] > 0)); L.choose(j >= 0 ? j : 0); }
      const low = keys.reduce((a, k) => (cr.skills[k] < cr.skills[a] ? k : a), keys[0]);
      cr.trained = false; C.trainDone({ id:DRILL[low], stars, success:true, skill:low });
      C.play(); T.M.half = 2; T.M.score = [20, 10]; T.M.tries = [4, 2]; T.M.careerDeeds = { tries:0, tackles:3, goals:2 }; T.arcade.endHalf(); D.exitMatch();
    }
    C.set(null);
    return null;
  };
  const two = script(2), one = script(1);
  ok(two === 3 && one === 4, `a scripted player is first called up in year 3 (two stars a session) or year 4 (one star): ${two} and ${one}`);
}

// 3d. the real cups engine, once the build has it (src/cups.js): a career cup match is the cups engine's match (M.cup and M.cupKO,
//     from newMatch), its full-time card is the cup's own line and never table points, a level knockout goes to the Golden Try, a
//     pool match keeps its draw, and a cup won tells the Locker once (cupRecord), the career adding nothing. Without the engine,
//     careerCups() is null and every cup phase is skipped (section 3); section 3b covers the career's side of the contract.
{
  C.setCups(null);                                   // the build's own cups engine, if it has one
  if (!CUPS_ENGINE) ok(C.cups() === null, 'no cups engine in this build: none for the career (this section plays the real one once src/cups.js is in)');
  else {
    const card = () => ($('br-pts').hidden ? '' : $('br-pts').textContent);
    const full = (us, them, tu, tt) => { T.M.half = 2; T.M.score = [us, them]; T.M.tries = [tu, tt]; T.arcade.endHalf(); };
    medals.length = 0;
    const bath = C.create({ pos:'B', num:7, club:X.ENGLAND.find(t => t.id === 'BTH') }); C.set(bath); bath.year = 2;
    finish(bath, 1); C.advance();
    ok(bath.phase === 'cup' && bath.cup && bath.cup.id === 'euro' && C.ahead(bath).label === 'Semi-Final' && C.ahead(bath).ko === true && C.eyebrow(bath) === 'European Cup · Semi-Final', 'Bath win England: the European Cup, a Semi-Final, a knockout');
    C.play();
    ok(T.M.career === true && T.M.cup === 'euro' && T.M.cupKO === true && T.arcade.goldenOn(), 'Play Match: the cup\'s knockout (M.cup, M.cupKO), with the Golden Try');
    full(10, 10, 2, 2);
    ok(T.M.golden && !T.M.over && bath.cup.results.length === 0, 'level at full time: the Golden Try, nothing recorded yet');
    T.M.score = [15, 10]; T.M.tries = [3, 2]; T.arcade.endHalf();
    ok(T.M.over && T.M.cupResultDone === true && card() === 'Through to the Final', `the try wins it: the full-time card is the cup's line (${card()})`);
    D.exitMatch();
    ok(shown() === 's-career' && C.ahead(bath).label === 'Final', 'back to the hub: the Final next');
    C.play(); full(30, 0, 6, 0);
    ok(card() === 'European Cup Winners' && !/Table Point/.test(card()), `the Final won: European Cup Winners, no table points (${card()})`);
    D.exitMatch();
    ok(C.outcome(bath).won, 'European Cup won');
    C.advance();
    ok(bath.trophies.map(t => t.kind).join() === 'league,euro' && (LOCKER || medals.join() === 'euro'), `in his cabinet, and its medal told once, by the cups engine (${medals})`);
    // the Home Nations Tour: Test 1 of 3
    const p = C.create({ pos:'F', num:2, club:X.CELTIC[3] }); C.set(p); p.year = 6; p.country = 'IRE'; skillsTo(p, overallAt(95));
    finish(p, 4); C.advance(); finish(p, 3); C.advance();
    ok(p.phase === 'tour' && p.cup.id === 'tour' && C.ahead(p).label === 'Test 1 of 3' && C.ahead(p).ko === true, 'Ireland, year 6: the Home Nations Tour, Test 1 of 3');
    C.play();
    ok(T.M.cup === 'tour' && T.M.cupKO === true && T.arcade.goldenOn(), 'a Test cannot end level: the Golden Try');
    full(20, 10, 3, 1);
    ok(card() === 'Test Won · Series 1 – 0', `the card: Test Won · Series 1 – 0 (${card()})`);
    D.exitMatch();
    // the World Cup: a pool match keeps its draw
    const w = C.create({ pos:'B', num:7, club:X.SCOTLAND[0] }); C.set(w); w.year = 4; w.country = 'ENG'; skillsTo(w, overallAt(85));
    finish(w, 3); C.advance();
    ok(w.phase === 'intl' && w.cup && w.cup.id === 'world' && /^Pool [ABCD]$/.test(C.ahead(w).label) && C.ahead(w).ko === false, `England, year 4: the World Cup, ${C.ahead(w).label}, no knockout`);
    C.play();
    ok(T.M.cup === 'world' && T.M.cupKO === false && !T.arcade.goldenOn(), 'a pool match: no Golden Try');
    full(10, 10, 2, 2);
    ok(T.M.over && !T.M.golden && T.M.cupResultDone === true && card() === '+2 Table Points · Draw', `level: the draw stands, the cup's pool line (${card()})`);
    D.exitMatch();
  }
  C.setCups(false); C.set(null);
}

// 4. training: stars into skills
{
  const cr = C.create({ pos:'F', num:1, club:X.CLUBS[0] }); C.set(cr);
  const before = { ...cr.skills };
  let r = C.trainDone({ id:'egg', stars:3, success:true });
  ok(r && cr.skills.handling === before.handling + C.TRAIN[3] && cr.trained, `three stars of Bouncy Egg: +${C.TRAIN[3]} Handling`);
  ok(C.trainDone({ id:'kick', stars:3, success:true }) === null && cr.skills.kicking === before.kicking, 'one session a round');
  ok(!C.train('defend'), 'Train is closed until the next match');
  playOut(10, 12);
  ok(!cr.trained, 'a match opens training again');
  const map = C.DRILL_SKILL;
  ok(map.egg === 'handling' && map.pass === 'handling' && map.tackle === 'power' && map.scrum === 'power' && map.cones === 'pace' && map.defend === 'pace' && map.kick === 'kicking', 'each drill trains its skill');
  const gain = (res, skill) => { cr.trained = false; const b = cr.skills[skill]; C.trainDone(res); return cr.skills[skill] - b; };
  ok(gain({ id:'circle', stars:2, success:true, role:'runner', skill:'stamina' }, 'stamina') === C.TRAIN[2], 'Pass Around the Circle as the Runner trains Stamina');
  ok(gain({ id:'circle', stars:1, success:true, role:'passer', skill:'handling' }, 'handling') === C.TRAIN[1], 'and as the Passer, Handling');
  ok(gain({ id:'cones', stars:2, success:true, skill:'pace' }, 'pace') === C.TRAIN[2], 'a result that names its skill wins');
  ok(gain({ id:'tackle', stars:2, skill:'speed' }, 'power') === C.TRAIN[2], 'an unknown skill falls back to the drill\'s own');
  ok(gain({ id:'tackle', stars:0, success:false }, 'power') === C.TRAIN[0] && C.TRAIN[0] > 0, 'no stars still counts for a little');
  ok(gain({ id:'kick', stars:9 }, 'kicking') === C.TRAIN[3] && gain({ id:'kick', stars:-2 }, 'kicking') === C.TRAIN[0] && gain({ id:'kick', stars:'2' }, 'kicking') === C.TRAIN[2], 'stars are held to 0 to 3');
  cr.trained = false; const snap = json(cr.skills);
  ok(C.trainDone({ id:'mystery', stars:3 }) === null && json(cr.skills) === snap && !cr.trained, 'an unknown drill gives nothing and keeps the session');
  ok(C.trainDone(null) === null && C.trainDone('3') === null && !cr.trained, 'a missing result gives nothing');
  { const w = writes;   // a drill left before it finished (the ready card's leave button, Pause then Quit, Back): the session is still there
    ok(C.trainDone({ id:'egg', stars:0, success:false, skill:'handling', quit:true }) === null && json(cr.skills) === snap && !cr.trained && writes === w && shown() === 's-career' && !$('cr-train').disabled, 'a drill left before it finished gives nothing and keeps the session');
    ok(C.trainDone({ id:'egg', stars:3, success:true, quit:true }) === null && json(cr.skills) === snap && !cr.trained, 'even one that claims stars'); }
  { const src = readGameSource(); ok(/practiceStart\(id, \{ onDone:careerTrainDone, leaveLabel:K_\('Back to Career'\) \}\)/.test(src), 'a career drill\'s leave button reads Back to Career'); }
  cr.skills.handling = 97; ok(gain({ id:'egg', stars:3 }, 'handling') === 2 && cr.skills.handling === 99, 'skills stop at 99');
  ok(C.TRAIN.every((v, i, a) => !i || v > a[i - 1]), 'more stars, more points');
  // the drill list: every game that exists, Driving from the first year; never a contact game for the youngest (practiceBarred: the Kids level, or Minis)
  const have = C.drillIds(), contact = ['tackle', 'scrum', 'back'];
  ok(C.drills(cr).every(d => have.includes(d.id)) && C.drills(cr).length === have.filter(id => id in map).length, `the training list is the drills that exist (${C.drills(cr).map(d => d.id)})`);
  if (have.includes('scrum')) ok(cr.year === 1 && C.drills(cr).some(d => d.id === 'scrum'), 'Driving in the first year');
  { const s = D.settings(), was = s.cat; s.cat = 'minis'; ok(!C.drills(cr).some(d => contact.includes(d.id)) && C.drills(cr).some(d => d.id === 'tag'), 'no contact game on Minis, and Tag Chase is there'); s.cat = was; }
  if (have.includes('circle')) ok(json(C.drills(cr).find(d => d.id === 'circle').skills) === '["stamina","handling"]', 'the circle shows both skills');
  cr.trained = false;
  ok(!C.train('nothing-here'), 'a drill that does not exist cannot start');
  finish(cr, 2);
  ok(!C.train('egg') && C.trainDone({ id:'egg', stars:3 }) === null, 'no session once the season is over');
  cr.season.round = 4; cr.season.results.pop();
  // whichever way the drill hands back, its match is gone and the hub shows
  T.newMatch(X.CLUBS[0], X.CLUBS[1], { halfLen:60, diff:0, humans:[true, false] }); D.setMode('match'); $('hud').hidden = false;
  cr.trained = false; C.trainDone({ id:'defend', stars:2, success:true });
  ok(T.M.demo && $('hud').hidden && shown() === 's-career', 'a session handed back mid-match leaves the drill\'s match for the hub');
  cr.trained = false;
  // practice writes nothing: a result arriving while a drill is still set is ignored
  T.practice.start('pass');
  const w0 = writes, s0 = json(cr.skills);
  ok(C.trainDone({ id:'pass', stars:3 }) === null && writes === w0 && json(cr.skills) === s0, 'a result arriving mid-drill changes and writes nothing');
  T.practice.leave();
  C.set(null);
}

// 4b. Train is the Skill Games (the skills builder, at the PR #14 merge): the ten in the home's order, each game's skill from its own
//     result (the circle's from its role), a real session through each game's card and Back to Career, Energy for each, the contact
//     games and their group never for the youngest (the Kids level, or Minis), and the dilemmas' training options alongside
{
  const S = D.settings(), was = { kids:S.kids, diff:S.diff, cat:S.cat, drillSeen:S.drillSeen.slice() }, P = T.practice;
  const at = (kids, cat) => { S.kids = kids; S.diff = kids ? 0 : 1; S.cat = cat; };
  const ALL = T.drills.DRILLS.map(d => d.id), OPEN = T.drills.DRILLS.filter(d => !d.contact).map(d => d.id), CONTACT = ALL.filter(id => !OPEN.includes(id));
  S.drillSeen = ALL.slice();                                // no Watch How on a first open: it plays before the card and records nothing
  const cr = C.create({ pos:'B', num:9, club:X.CLUBS[0] }); C.set(cr); at(false, 'men');
  ok(json(C.drills(cr).map(d => d.id)) === json(ALL) && C.drills(cr).every(d => d.name === T.drills.DRILLS.find(x => x.id === d.id).name), `Train lists the ten Skill Games, in the home's order, by their names (${C.drills(cr).map(d => d.id)})`);
  ok(C.drills(cr).every(d => d.contact === CONTACT.includes(d.id)), 'and knows which are the contact games');
  // each game's skill: the chips on Train are what the game's own result hands the career (the circle's two, by role)
  ok(C.drills(cr).every(d => (d.id === 'circle' ? json(d.skills) === '["stamina","handling"]' : d.skills.length === 1 && d.skills[0] === C.DRILL_SKILL[d.id])), 'each game shows the skill it trains, the circle both');
  // a real session through each game: Train, the game's card, its result, Back to Career
  const ran = [];
  for (const id of ALL) for (const role of id === 'circle' ? ['runner', 'passer'] : [null]) {
    cr.trained = false; cr.life.energy = 80; C.open();
    const skill = id === 'circle' ? (role === 'runner' ? 'stamina' : 'handling') : C.DRILL_SKILL[id], b = cr.skills[skill];
    const started = C.train(id) && P.state() && P.state().id === id && P.state().opts && $('pr-select').textContent === 'Back to Career' && $('pr-eyebrow').textContent === 'Training';
    $(role ? 'pr-' + role : 'pr-retry').click(); P.finish(true, 'Well Played', 2);
    const handed = P.state() && P.state().done && P.state().best && P.state().best.skill === skill;
    $('pr-select').click();                                  // Back to Career: the settings restored, then the career's onDone
    ran.push(id + (role ? ':' + role : ''));
    if (!(started && handed && !P.state() && shown() === 's-career' && cr.trained && cr.skills[skill] === Math.min(99, b + C.TRAIN[2]) && cr.life.energy === 80 + L.LIFE.energy.train && C.last().kind === 'train' && json(C.last().gains) === json({ [skill]:C.TRAIN[2] })))
      ok(false, `a session of ${id}${role ? ' as the ' + role : ''}: +${C.TRAIN[2]} ${skill} for ${-L.LIFE.energy.train} Energy (${started}, ${handed}, ${shown()}, ${b} to ${cr.skills[skill]}, Energy ${cr.life.energy})`);
  }
  ok(ran.length === 11, `a real session through each of the ten games (the circle as Runner and as Passer) gives its own skill +${C.TRAIN[2]} for two stars and costs ${-L.LIFE.energy.train} Energy, back on the hub (${ran.join(', ')})`);
  { cr.trained = false; C.train('egg'); $('pr-retry').click(); P.finish(false, 'Have Another Go', 0); $('pr-retry').click(); $('pr-retry').click(); P.finish(true, 'Well Played', 3); $('pr-retry').click(); const b = cr.skills.handling; $('pr-select').click();
    ok(cr.skills.handling === b + C.TRAIN[3] && cr.trained, 'Try Again on the card: the visit\'s best run is what the career gets'); }
  { cr.trained = false; const b = json(cr.skills), e = cr.life.energy; C.train('kick'); $('pr-select').click();
    ok(json(cr.skills) === b && cr.life.energy === e && !cr.trained && shown() === 's-career', 'a game left from its card before playing gives nothing, costs nothing and keeps the session'); }
  // the youngest: the seven open games, no Contact Games group and no coach line, and a contact game never opens from the career
  for (const [kids, cat, who] of [[true, 'men', 'the Kids level'], [false, 'minis', 'Minis picked']]) {
    at(kids, cat); cr.trained = false; C.renderTrain();
    const ct = $('ct-list').innerHTML;
    ok(json(C.drills(cr).map(d => d.id)) === json(OPEN) && OPEN.every(id => ct.includes(`data-drill="${id}"`)) && !CONTACT.some(id => ct.includes(`data-drill="${id}"`)) && !/Contact Games|pr-coach/.test(ct), `${who}: Train lists the seven open games, with no Contact Games and no coach line`);
    ok(CONTACT.every(id => C.train(id) === false && !P.state()) && !cr.trained, `${who}: no contact game opens from the career`);
  }
  at(false, 'women'); C.renderTrain();
  { const ct = $('ct-list').innerHTML, g = ct.indexOf('Contact Games (U9 and Up)');
    ok(g > 0 && ct.includes(T.drills.COACH) && OPEN.every(id => ct.indexOf(`data-drill="${id}"`) < g) && CONTACT.every(id => ct.indexOf(`data-drill="${id}"`) > g), 'Women: the open games, then Contact Games (U9 and Up) with the coach line over its three'); }
  { const ct = $('ct-list').innerHTML; ok(ALL.every(id => ct.includes(`data-drill="${id}"`) && ct.includes(T.drills.icons[id])), 'each game on Train carries its Skill Games picture'); }
  // the dilemmas and the bars: a dilemma's training option and a session both move him, once each, in the same round
  at(false, 'men');
  { const c2 = C.create({ pos:'F', num:2, club:X.CLUBS[1] }); C.set(c2); c2.life.energy = 80;
    const trains = d => !!d && d.opts.some(o => Object.keys(o.fx).some(k => C.skills().some(([q]) => q === k)));
    for (let n = 0; n < 99 && !trains(L.dilemma(c2)); n++) c2.season.id = 'skills-train-' + n;   // a season whose first dilemma has a training option (the plan follows the season's id)
    const d = L.dilemma(c2), i = d ? d.opts.findIndex(o => Object.keys(o.fx).some(k => C.skills().some(([q]) => q === k))) : -1, o = i >= 0 ? d.opts[i] : null;
    const k = o && Object.keys(o.fx).find(q => C.skills().some(([s2]) => s2 === q)), b = k && c2.skills[k];
    ok(!!d && i >= 0 && L.choose(i) && c2.skills[k] === b + o.fx[k] && c2.life.energy === 80 + (o.fx.energy || 0), `round 1's dilemma: its training option (${o && o.name}) gives ${k} +${o && o.fx[k]} for ${o && -(o.fx.energy || 0)} Energy`);   // Touch Rugby costs no Energy: the season's id carries the clock, so which option comes up varies from run to run
    const e = c2.life.energy, h = c2.skills.handling;
    ok(C.train('egg') && ($('pr-retry').click(), P.finish(true, 'Well Played', 1), $('pr-select').click(), c2.trained) && c2.skills.handling === h + C.TRAIN[1] && c2.life.energy === e + L.LIFE.energy.train, 'and a session after it still trains and costs its Energy');
    c2.life.energy = 5; c2.trained = false; const e2 = c2.life.energy;
    ok(C.train('cones') && ($('pr-retry').click(), P.finish(true, 'Well Played', 3), $('pr-select').click(), c2.trained) && c2.life.energy === Math.max(0, e2 + L.LIFE.energy.train), 'a tired player can still train, Energy never under 0'); }
  C.set(null); S.kids = was.kids; S.diff = was.diff; S.cat = was.cat; S.drillSeen = was.drillSeen;
}

// 5. match deeds
{
  ok(json(C.deedGains({ tries:1 })) === '{"pace":1,"handling":1}', 'a try: a point of Pace and one of Handling');
  ok(json(C.deedGains({ tackles:3 })) === '{"power":3}' && json(C.deedGains({ goals:2 })) === '{"kicking":2}', 'a tackle a point of Power, a goal a point of Kicking');
  const big = C.deedGains({ tries:3, goals:3, tackles:5 });
  ok(Object.values(big).reduce((a, b) => a + b, 0) === C.DEED_CAP, `at most ${C.DEED_CAP} points a match`);
  ok(json(C.deedGains({ tries:-2, goals:'x' })) === '{}', 'nonsense deeds give nothing');
  const cr = C.create({ pos:'B', num:5, club:X.CLUBS[0] }); C.set(cr);
  C.play();
  const me = T.M.careerP, mate = T.M.players.find(p => p.team === 0 && p !== me), foe = T.M.players.find(p => p.team === 1);
  ok(me.n === 5 && me.team === 0, 'your player wears your number');
  ok(!T.M.cup, 'a league match is no cup\'s');
  T.arcade.scoreTry(mate);
  ok(T.M.careerDeeds.tries === 0, 'a teammate\'s try is not yours');
  T.arcade.scoreTry(me);
  ok(T.M.careerDeeds.tries === 1, 'your try is counted');
  T.M.phase = 'play'; T.M.set = null; T.M.cut = null;
  T.contact.tackle(foe, me, { tier:'wrap' });
  T.contact.tackle(foe, mate, { tier:'wrap' });
  ok(T.M.careerDeeds.tackles === 1, 'your tackle is counted, a teammate\'s is not');
  D.goalKick(0, 96, 35, 'conversion');
  ok(T.M.goal.kicker === me, 'you take your side\'s goal kicks');
  ok(Math.abs(T.M.goal.kicking - T.M.careerNat.kicking) < 1e-12, 'with your own kicking');
  T.M.cut = null; T.M.goal.ok = true; C.scoreGoal(T.M.goal);
  ok(T.M.careerDeeds.goals === 1, 'a goal you kick is counted');
  const s0 = { ...cr.skills }, t0 = { ...cr.totals };
  T.M.half = 2; T.M.score = [12, 7]; T.M.tries = [2, 1];
  T.arcade.endHalf();
  ok(cr.season.round === 1 && cr.totals.matches === t0.matches + 1 && cr.totals.tries === 1 && cr.totals.tackles === 1 && cr.totals.goals === 1, 'full time records the result and the deeds');
  ok(cr.skills.pace === s0.pace + 1 && cr.skills.handling === s0.handling + 1 && cr.skills.power === s0.power + 1 && cr.skills.kicking === s0.kicking + 1, 'and the deeds go into the skills');
  ok(json(C.last().gains) === json({ pace:1, handling:1, kicking:1, power:1 }), 'the hub is told what the match gave');
  const mine = cr.season.results[0].find(r => r.h === 0 || r.a === 0);
  ok((mine.h === 0 ? mine.hs : mine.as) === 12 && (mine.h === 0 ? mine.ht : mine.at) === 2, 'the score follows your side home or away');
  ok(cr.season.results[0].length === 3, 'the other two games are drawn');
  ok(!C.record() && cr.season.round === 1, 'a second full time records nothing');
  ok(!T.M.cupResultDone && /^\+4 Table Points · Win$/.test($('br-pts').textContent) && !$('br-pts').hidden, `a league match's full-time card: its table points, no cup's line (${$('br-pts').textContent})`);
  D.exitMatch();
  ok(shown() === 's-career', 'Continue goes back to the career hub');
  C.set(null);
}

// 6. the engine's career gate
{
  const cr = C.create({ pos:'B', num:6, club:X.CLUBS[0] }); C.set(cr);
  for (const k of keys) cr.skills[k] = 99;
  C.play();
  const M = T.M, me = M.careerP, mate = M.players.find(p => p.team === 0 && p !== me), foe = M.players.find(p => p.team === 1);
  ok(M.career === true && D.settings() && M.champ === false, 'a career match is flagged, and is not a championship match');
  ok(T.sides.ctrlOf(0) === me, 'the ring starts on your player');
  const nat = M.careerNat, team = M.nat[0];
  ok(['pace', 'power', 'handling', 'kicking'].every(k => Math.abs(nat[k] - (team[k] + (5 - team[k])*C.SHADE)) < 1e-9), 'a 99 player is half way from the team to 5 in each ability');
  ok(C.natOf(mate) === team && C.natOf(foe) === M.nat[1] && C.natOf(me) === nat, 'only your player reads his own abilities');
  for (const p of [me, mate]) { p.boost = 0; p.sprint = 0; p.stumble = 0; p.wf = 0; }
  M.surge = null;
  ok(Math.abs(T.contact.maxSpeed(me)/T.contact.maxSpeed(mate) - (7.6 + nat.pace*0.25)/(7.6 + team.pace*0.25)) < 1e-9, 'his speed follows his pace');
  const tk = (q, c) => T.contact.tackleChance(q, c, 'contact', false);
  ok(tk(me, foe) > tk(mate, foe) && Math.abs(tk(me, foe) - tk(mate, foe) - (nat.power - team.power)*0.05) < 1e-9, 'his tackling follows his power');
  ok(Math.abs(C.ability(me, 'power') - C.ability(mate, 'power') - (nat.power - team.power)) < 1e-9 && C.ability(foe, 'power') === C.ability(T.M.players.find(p => p.team === 1 && p !== foe), 'power'), 'his power is the side\'s plus his own pull, and only his');
  M.clock = 0;
  ok(C.fade(me) === 1 && C.fade(mate) === 1, 'no fade at the start of a half');
  M.clock = M.halfLen;
  ok(C.fade(me) > 1 && C.fade(mate) === 1 && Math.abs(C.fade(me) - (1 + (nat.stamina - (team.stamina || 3))*0.02)) < 1e-9, 'a fit player holds his pace late in the half');
  ok(C.sprintDrain(me) < 1 && C.sprintDrain(mate) === 1, 'and his sprint lasts longer');
  for (const k of keys) cr.skills[k] = 1;
  M.careerNat = C.natFor(team, cr.skills);
  if (team.stamina > 1) ok(C.fade(me) < 1 && C.sprintDrain(me) > 1 && T.contact.maxSpeed(me) < T.contact.maxSpeed(mate), 'and a weak one is slower and tires sooner');
  else {   // LOCAL: Farnham is 58 now, its Stamina 1, the floor, so a weak player cannot tire sooner than his side; checked on a side at 3 too
    const late = [C.fade(me), C.sprintDrain(me)]; M.clock = 0; const fast = [T.contact.maxSpeed(me), T.contact.maxSpeed(mate)]; M.clock = M.halfLen;   // speed at the half's start: late on, his side tires at Stamina 1 and he does not (fade 1)
    ok(team.stamina === 1 && M.careerNat.stamina === 1 && late[0] === 1 && late[1] === 1 && M.careerNat.pace < team.pace && fast[0] < fast[1], `and a weak one is slower, and at his side's Stamina floor, 1, tires as it does (fade ${late[0]}, drain ${late[1]}, speed ${fast.join(' v ')})`);
    team.stamina = 3; M.careerNat = C.natFor(team, cr.skills);
    ok(C.fade(me) < 1 && C.sprintDrain(me) > 1 && T.contact.maxSpeed(me) < T.contact.maxSpeed(mate), 'and on a side at Stamina 3 a weak one is slower and tires sooner');
    team.stamina = 1; M.careerNat = C.natFor(team, cr.skills);
  }
  M.clock = 0;
  // the ring at every kick-off
  T.sides.setCtrl(0, mate);
  M.headless = true; M.half = 1; T.arcade.endHalf(); M.headless = false;
  ok(M.half === 2 && T.sides.ctrlOf(0) === me, 'the second-half kick-off puts the ring back on him');
  // the mark on the pitch: drawn in a career match only
  let calls = 0; globalThis.__ctxSpy = () => { calls++; };
  const arc = M.arcade; M.arcade = false;                  // no trait stars (traitMarks): with every skill at 99 his own traits would star him outside a career too, the same calls as his career star
  D.view(844, 390); D.render(0.016); const withMark = calls;
  M.career = false; calls = 0; D.render(0.016); const without = calls; M.career = true; M.arcade = arc;
  globalThis.__ctxSpy = null;
  ok(withMark > without, `the star is drawn in a career match only (${withMark} > ${without} draw calls; PR #14: no ring of his own, the ring is who you control)`);
  // a league keeps its draws
  M.half = 2; M.score = [7, 7]; T.arcade.endHalf();
  ok(M.over && !M.golden, 'a career match level at full time is a draw, no Golden Try');
  D.exitMatch();
  // a plain match is a plain match
  T.newMatch(X.CLUBS[0], X.CLUBS[1], { halfLen:60, diff:1, headless:true, humans:[true, false] });
  const p6 = T.M.players.find(p => p.team === 0 && p.n === 6);
  ok(!T.M.career && C.natOf(p6) === T.M.nat[0] && C.fade(p6) === 1 && C.sprintDrain(p6) === 1, 'outside a career match every hook gives the team\'s own value');
  T.arcade.scoreTry(p6);
  ok(T.M.careerDeeds === undefined, 'and counts no deeds');
  ok(fingerprint() === (RERATE ? BASE : BEFORE_LOCAL), 'with a career under way, non-career matches still play exactly as before');
  C.set(null);
}

// 7. the championship and the career never touch
{
  X.setChamp(null);
  X.newChamp(X.NATIONS[0], X.NATIONS.slice(1));
  for (let i = 0; i < 2; i++) {
    const c = X.champ(), pair = c.fixtures[c.round].find(p => p.includes(c.user)), opp = pair.find(i => i !== c.user);
    T.newMatch(c.teams[c.user], c.teams[opp], { champ:true, headless:true }); T.M.score = [17, 10]; T.M.tries = [3, 1];
    X.recordChampResult();
  }
  const champBefore = json(X.champ()), histBefore = json(saved().champHistory), serial = saved().seasonSerial;
  const cr = C.create({ pos:'F', num:3, club:X.CLUBS[2] }); C.set(cr); X.save();
  for (let i = 0; i < 5; i++) { cr.trained = false; C.trainDone({ id:'pass', stars:2 }); playOut(20, 3, { tries:1 }); X.recordChampResult(); }
  C.advance(); C.sign(null);
  ok(json(X.champ()) === champBefore && json(saved().champ) === champBefore, 'a whole career season and its transfer window leave a running championship as it was');
  ok(json(saved().champHistory) === histBefore && saved().seasonSerial === serial, 'and its history and season count');
  ok(cr.history.length === 1 && cr.year === 2 && cr.phase === 'league', 'while the career moved on');
  const careerBefore = json(C.get());
  while (X.champ().round < 5) {
    const c = X.champ(), pair = c.fixtures[c.round].find(p => p.includes(c.user)), opp = pair.find(i => i !== c.user);
    T.newMatch(c.teams[c.user], c.teams[opp], { champ:true, headless:true }); T.M.score = [3, 10]; T.M.tries = [0, 1];
    ok(!C.record(), 'a championship match records nothing in the career');
    X.recordChampResult();
  }
  X.renderHub(); X.save();
  ok(json(C.get()) === careerBefore && json(saved().career) === careerBefore, 'a championship played to the end leaves the career as it was');
  ok(saved().champHistory.length === JSON.parse(histBefore).length + 1, 'the championship archived its season, and only its own');
  ok(!saved().champHistory.some(c => /^career-/.test(c.id)), 'no career season ever reaches the trophy cabinet');
  X.setChamp(null); X.save();
}


// 8. the save
{
  const cr = C.create({ name:'Isla', pos:'B', num:7, club:X.CLUBS[3] }); C.set(cr);
  playOut(15, 5, { tries:1, tackles:2 });
  cr.trained = false; C.trainDone({ id:'kick', stars:1 });
  X.save();
  const disk = saved().career;
  ok(json(disk) === json(cr), 'the career is saved whole');
  C.set(null); X.load();
  ok(json(C.get()) === json(cr), 'and loads back exactly');
  const good = json2(cr);                            // a career in its league, for the broken saves below
  C.set(cr); finish(cr, 1); C.advance(); X.save(); C.set(null); X.load();
  ok(json(C.get()) === json(cr) && C.get().phase === 'transfer' && C.get().offers.length >= 2 && C.get().trophies.length === 1, 'a transfer window, its offers and the trophies too');
  // a career saved on the live game before the real order (2026-11-09): main's Farnham as written, 75 (17), loads at Farnham as the list has
  // him now, 61 (12; 58, 11, with LOCAL: the owner's rerating, 14 Nov 2026), and so does every season after the one in progress, which keeps
  // its sides as saved, as a championship does
  {
    const abil = t => ['pace', 'power', 'handling', 'kicking', 'stamina'].map(k => t[k]).join();
    const mainFar = { ...json2(X.CLUBS[0]), pace:4, power:3, handling:4, kicking:3, stamina:3 }, p = C.create({ name:'Sam', pos:'B', num:5, club:mainFar });
    ok(X.overallOf(p.club) === 75 && X.overallOf(p.season.teams[0]) === 75, 'a main-era Farnham career, as the live game saved it (75)');
    X.restore({ career:json2(p) }); const k = C.get();
    ok(abil(k.club) === abil(X.CLUBS[0]) && X.rateOf(k.club) === X.rateOf(X.CLUBS[0]) && X.overallOf(k.club) === (RERATE ? 58 : 61) && k.club.name === 'Farnham' && k.club.kit === X.CLUBS[0].kit, `loads at Farnham as the list has him now (${X.overallOf(k.club)}, ${abil(k.club)})`);
    ok(json(k.season) === json(p.season) && X.overallOf(k.season.teams[0]) === 75, 'its season in progress kept as saved');
    const surrey = X.TEAM_LISTS.find(l => l.key === 'sur').teams;
    for (let y = 0; y < 3; y++) { C.newSeason(k); ok(X.rateOf(k.season.teams[0]) === X.rateOf(X.CLUBS[0]) && k.season.teams.slice(1).every(t => surrey.some(o => o.id === t.id && X.rateOf(o) === X.rateOf(t))), `and season ${k.seasons} plays him at 61 against Surrey as the list has it (${k.season.teams.map(t => t.id + ' ' + X.overallOf(t)).join(', ')})`); }
    const made = C.create({ name:'Sam', pos:'B', num:5, club:{ ...mainFar, custom:true } }); X.restore({ career:json2(made) });
    ok(abil(C.get().club) === abil(mainFar) && C.get().club.custom, 'a team you made with a built-in club\'s code keeps its own abilities');
    const lg = C.create({ name:'Sam', pos:'B', num:5, club:{ ...mainFar, key:'lg-FAR' } }); X.restore({ career:json2(lg) });
    ok(abil(C.get().club) === abil(mainFar), 'and so does a My League side');
    C.set(null);
  }
  // saves from before the career
  const old = { settings:{ half:1, diff:2, sound:false }, champ:null, custom:[{ name:'Old Club', id:'OLD', kit:'#123456', trim:'#abcdef', pace:2, power:2, handling:2, kicking:2 }], champHistory:[], seasonSerial:4 };
  C.set(null); X.restore(JSON.parse(json(old)));
  ok(C.get() === null && D.settings().diff === 2 && X.custom()[0].name === 'Old Club', 'a save from before the career loads as it did, with no career');
  C.set(cr); X.restore({ settings:{ sound:true } });
  ok(C.get() === cr, 'a partial restore leaves the career alone');
  X.restore({ career:null });
  ok(C.get() === null, 'a saved null is no career');
  // careers from before club seasons: Minis, Juniors, County, Pro Club and International
  const ALD = X.CLUBS[3], TLS = X.FRANCE[0], SYD = X.AUSTRALIA[0];
  const skills = { pace:61, power:57, handling:70, kicking:48, stamina:52 }, life = { energy:44, morale:71, spirit:63, done:'' }, totals = { matches:31, tries:9, tackles:40, goals:12 };
  const hist = [{ stage:0, name:'Aldershot', place:1, up:true, w:5, d:0, l:0 }, { stage:1, name:'Aldershot', place:4, up:false, w:2, d:0, l:3 }, { stage:1, name:'Aldershot', place:2, up:true, w:3, d:1, l:1 }];
  const was = (stage, o = {}) => json2({ name:'Isla', pos:'B', num:7, club:ALD, cat:'men', proMode:false, pro:null, country:null, skills, stage, seasons:hist.length + 1, season:C.create({ pos:'B', num:7, club:ALD }).season, trained:false, history:hist, totals, life, ...o });
  for (const [stage, name] of [[0, 'Minis'], [1, 'Juniors'], [2, 'County']]) {
    X.restore({ career:was(stage) });
    const k = C.get();
    ok(k && k.club.id === 'ALD' && k.league === 'ham' && k.phase === 'league' && k.year === 4 && k.season === null && k.country === null, `a ${name} career: a league year at its club (Aldershot's own list: Hampshire's, LOCAL), its Minis-style season dropped (year ${k && k.year})`);
    ok(json(k.skills) === json(skills) && json(k.totals) === json(totals) && json(k.life) === json(life) && k.name === 'Isla' && k.num === 7, 'its skills, totals, life and name kept');
    ok(json(k.history) === json([{ year:1, kind:'league', name:'Aldershot', place:1, w:5, d:0, l:0 }, { year:2, kind:'league', name:'Aldershot', place:4, w:2, d:0, l:3 }, { year:3, kind:'league', name:'Aldershot', place:2, w:3, d:1, l:1 }]), 'its history in the new shape');
    ok(json(k.trophies) === json([{ kind:'league', year:1, name:'Aldershot' }]), 'its titles are its first trophies');
    ok(!('stage' in k) && !('pro' in k) && json(Object.keys(k)) === json(Object.keys(C.create({ pos:'B', num:7, club:ALD })).filter(x => x !== 'union')), 'and nothing of the old shape is left (a career from before unions has none)');
  }
  C.open();
  ok(shown() === 's-career' && C.get().season && C.get().season.teams[0].id === 'ALD' && C.get().season.teams[0].pace === ALD.pace && C.get().phase === 'league', 'the hub draws its league season, Aldershot at full strength');
  // one whose season he had finished (its end screen seen, Continue not pressed): banked as Continue would have, the year after it next
  const doneSeason = place => { const p = C.create({ pos:'B', num:7, club:ALD }); finish(p, place); return json2(p.season); };
  for (const [stage, name, place] of [[0, 'Minis', 2], [1, 'Juniors', 6], [2, 'County', 1]]) {
    X.restore({ career:was(stage, { season:doneSeason(place) }) });
    const k = C.get();
    ok(k && k.phase === 'league' && k.season === null && k.year === 5 && k.history.length === 4 && json(k.history[3]) === json({ year:4, kind:'league', name:'Aldershot', place, w:6 - place, d:0, l:place - 1 }), `a finished ${name} season (place ${place}): into his history as year 4, and year 5 next (year ${k && k.year}, ${json(k && k.history.at(-1))})`);
    ok(json(k.trophies) === json([{ kind:'league', year:1, name:'Aldershot' }, ...(place === 1 ? [{ kind:'league', year:4, name:'Aldershot' }] : [])]), `${place === 1 ? 'its title a trophy' : 'no title, no trophy'} (${json(k.trophies)})`);
  }
  const unfinished = was(2, { season:(() => { const p = C.create({ pos:'B', num:7, club:ALD }); finish(p, 1); p.season.round = 4; p.season.results.pop(); return json2(p.season); })() });
  X.restore({ career:unfinished });
  ok(C.get().year === 4 && C.get().history.length === 3 && C.get().trophies.length === 1, 'one he had not finished is dropped, banked nowhere');
  X.restore({ career:was(2, { season:doneSeason(1), history:[], seasons:0 }) });
  ok(C.get().year === 2 && json(C.get().history) === json([{ year:1, kind:'league', name:'Aldershot', place:1, w:5, d:0, l:0 }]) && C.get().trophies.length === 1, 'with no history or season count: year 1 banked, year 2 next');
  const proSeason = C.create({ pos:'B', num:7, club:TLS }).season;
  X.restore({ career:was(3, { pro:'TLS', season:proSeason }) });
  let k = C.get();
  ok(k.club.id === 'TLS' && k.league === 'fra' && k.phase === 'league' && json(k.season) === json(proSeason), 'a Pro Club career: that side is his club, its season kept');
  X.restore({ career:was(3, { pro:'NOPE' }) });
  ok(C.get().club.id === 'ALD', 'a Pro Club side that does not exist: his own club');
  const six = (() => { const p = C.create({ pos:'B', num:7, club:SYD }); p.country = 'IRE'; p.phase = 'intl'; C.newSeason(p); return p.season; })();
  X.restore({ career:was(4, { pro:'SYD', country:'IRE', season:six }) });
  k = C.get();
  ok(k.club.id === 'SYD' && k.league === 'aus' && k.country === 'IRE' && k.phase === 'intl' && json(k.season) === json(six) && k.season.teams[0].name === 'Ireland', 'an International career: his Pro Club side, his country, in the window with its season');
  X.restore({ career:was(4, { country:'XYZ', season:{ ...six, fixtures:[] } }) });
  k = C.get();
  ok(k.club.id === 'ALD' && k.country === 'ENG' && k.phase === 'intl' && k.season === null, 'one with no Pro Club side, a bad country and a broken season: his club, England, the window');
  C.open();
  ok(shown() === 's-career' && k.season && k.season.teams[0].name === 'England' && k.season.round === 0, 'and the hub draws England\'s six');
  X.restore({ career:was(9) }); ok(C.get() && C.get().phase === 'league' && C.get().club.id === 'ALD', 'a stage that never existed: a league year at its club, never a dropped career');
  // a broken career: only a club and skills are needed
  X.restore({ champ:null, career:{ ...good, club:null } });
  ok(C.get() === null, 'no club: the career is dropped');
  X.newChamp(X.NATIONS[0], X.NATIONS.slice(1)); const champ0 = json(X.champ());
  for (const bad of [{ ...good, skills:null }, { ...good, skills:[] }, [], 'x', 7]) { X.restore({ career:bad }); ok(C.get() === null && json(X.champ()) === champ0, `no skills, or no career at all (${json(bad).slice(0, 20)}): dropped, the championship kept`); }
  X.restore({ career:{ ...good, pos:'Hooker', num:2, junk:'<b>', phase:'nope', year:-4 } });
  k = C.get();
  ok(k && k.pos === 'B' && k.num === 4 && !('junk' in k) && k.phase === 'league' && k.year === 1, 'a bad position is a back, a bad phase the league, a bad year 1, an unknown field dropped: the career kept');
  X.restore({ career:{ ...good, season:{ ...good.season, fixtures:[] } } });
  const kept = C.get();
  ok(kept && kept.season === null && kept.name === 'Isla' && json(kept.skills) === json(good.skills), 'a broken season drops the season, never the player');
  C.open();
  ok(good.phase === 'league' && kept.season && kept.season.round === 0 && kept.phase === 'league' && shown() === 's-career', 'and the hub draws a new one for the same phase');
  X.restore({ career:{ ...good, phase:'transfer', season:null, offers:['BTH', 'BTH', 'XXX', 7, 'ALD', 'TLS', 'DUB', 'PRE'] } });
  ok(json(C.get().offers) === json(['BTH', 'TLS', 'DUB']), `the window's offers: national clubs only, each once, never his own, three at most (${C.get().offers})`);
  X.restore({ career:{ ...good, phase:'transfer', season:null, offers:['ALD'] } });
  ok(C.get().offers === null, 'none left: drawn again as the hub opens');
  X.restore({ career:{ ...good, trophies:[{ kind:'league', year:2, name:'  Bath   City ' }, { kind:'lions', year:2, name:'X' }, { kind:'euro', name:'Bath' }, { kind:'world', year:4, name:'' }, ...Array(80).fill({ kind:'tour', year:6, name:'Home Nations' })] } });
  k = C.get();
  ok(k.trophies.length === 60 && k.trophies.every(t => t.kind === 'tour'), 'trophies: at most the latest 60');
  X.restore({ career:{ ...good, trophies:[{ kind:'league', year:2, name:'  Bath   City ' }, { kind:'lions', year:2, name:'X' }, { kind:'euro', name:'Bath' }, { kind:'world', year:4, name:'' }] } });
  ok(json(C.get().trophies) === json([{ kind:'league', year:2, name:'Bath City' }]), 'a kind that is not one, or no year or name, is dropped');
  X.restore({ career:{ ...good, skills:{ pace:150, power:-3, handling:'x', kicking:42.6 }, num:2, name:'<b>Bo</b>', trained:'yes', totals:{ matches:-1, tries:2.5, tackles:3 } } });
  k = C.get();
  ok(k.skills.pace === 99 && k.skills.power === 1 && k.skills.handling === 38 && k.skills.kicking === 43 && k.skills.stamina === 34, `skills are held to 1 to 99, a missing one takes the start value (${json(k.skills)})`);
  ok(k.num === 4 && k.name === 'bBob' && k.trained === false && k.totals.matches === 0 && k.totals.tries === 0 && k.totals.tackles === 3 && k.totals.goals === 0, 'the number, name, session and totals are put right');
  X.restore({ career:{ ...good, history:[{ stage:0, name:'Farnham', place:2, up:true, w:4, d:0, l:1 }, { stage:7 }, null, 'x', ...Array(60).fill({ year:3, kind:'league', name:'Farnham', place:4, w:2, d:0, l:3 })] } });
  ok(C.get().history.length === 40 && C.get().history.every(h => h.kind === 'league' && h.place === 4), 'history keeps the latest 40 good entries');
  X.restore({ career:{ ...good, country:'XYZ', league:'zzz' } });
  ok(C.get().country === null && C.get().league === 'ham', 'an unknown country or league is put right (Aldershot\'s own list: Hampshire\'s, LOCAL)');
  // the save consumes no RNG and practice never writes it
  C.set(cr); X.save();
  const r0 = rndCalls(); X.save(); X.renderHome(); C.renderHome();
  ok(rndCalls() === r0, 'saving and the home screen draw no random numbers with a career under way');
  const w0 = writes, m0 = memory['tryline.v1'];
  T.practice.start('defend'); X.save(); C.record(); C.trainDone({ id:'defend', stars:3 }); C.sign(null); C.advance(); T.practice.leave();
  ok(writes === w0 && memory['tryline.v1'] === m0, 'practice cannot write or change the career');
  X.setChamp(null); C.set(null); X.save();
}

// 9. the screens
{
  const src = readGameSource(), html = src.slice(src.indexOf('<body>'), src.indexOf('<script>'));
  const small = new Set(['a', 'an', 'the', 'and', 'or', 'of', 'on', 'to', 'in', 'for', 'as', 'at', 'by']);
  const titled = s => s.split(/[\s·]+/).filter(Boolean).every((w, i) => (i && small.has(w)) || !/^[a-z]/.test(w));
  const career = html.slice(html.indexOf('id="s-career-new"'), html.indexOf('id="s-help"'));
  const text = s => s.replace(/<[^>]+>/g, '').trim();
  const labels = [...career.matchAll(/<button[^>]*>([^<]+)<\/button>/g), ...career.matchAll(/<p class="eyebrow[^"]*"[^>]*>([^<]+)<\/p>/g), ...career.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g), ...career.matchAll(/<span class="lbl">([^<]+)<\/span>/g)].map(m => text(m[1])).filter(Boolean);
  ok(labels.length >= 18 && labels.every(titled), `every career label is Title Case (${labels.filter(l => !titled(l)).join(', ') || labels.length + ' labels'})`);
  const words = ['Transfer Window', 'Continue', 'Called Up', 'Pick Your Country', 'Winners', 'Knocked Out', 'Series Won', 'Series Lost', 'Transfers', 'Stay', 'Start New Career', 'Change Club', 'Pick Your Club', 'Back to New Player', 'European Cup', 'World Cup', 'Home Nations Tour', 'Triple Crown'];
  ok(words.every(titled) && words.every(w => src.includes(w)), 'and the ones the screens write: Transfer Window, Called Up, Stay, Winners, Series Won and the rest');
  ok(!/to Go Up|One More Season|CAREER_STAGES|CAREER_COUNTIES|CAREER_CUT/.test(src), 'no stages left: no "to Go Up", no counties');
  // Career has no Hall of Fame; Coach a Club has one of its own (24 Dec 2026), so its two files, its screen, the lines that name its files and the languages' lines are left out, and nothing else is
  const clubs = ['club-history.js', 'ui-club-history.js'].map(n => fs.readFileSync(new URL('../src/' + n, import.meta.url), 'utf8').trim());
  let rest = src.replace(/<section class="screen" id="s-club-history"[\s\S]*?<\/section>/, ''); const whole = rest.length; for (const c of clubs) rest = rest.replace(c, () => '');
  rest = rest.replace(/^ *"Hall of Fame":"[^"]*",$/gm, '').replace(/^.*club-history\.js.*$/gm, '').replace(/^ *\[K_\('Hall of Fame'\), K_\('The best three at each shirt.*$/gm, '');   // the last: the club's own, behind its History's ? (src/page-help.js)
  ok(whole - rest.length > 10000 && !/Hall of Fame/.test(rest), `and no Hall of Fame but the club's own${/Hall of Fame/.test(rest) ? ': ' + rest.match(/.{0,60}Hall of Fame.{0,40}/)[0] : ''}`);
  ok(/<button class="btn bx" id="b-career"><svg viewBox="0 0 24 24" aria-hidden="true">[\s\S]*?<\/svg><span class="bx-text"><span class="bx-name">Career<\/span><span class="bx-sub" id="career-note" hidden><\/span><\/span><\/button>/.test(src) && /\$\('b-career'\)\.addEventListener\('click', \(\) => \{ ac\(\); careerOpen\(\); \}\);/.test(src), 'Career is one of the home\'s five boxes, its picture and its word, its note under it; pressed, it opens the career (New Player, or the hub of one under way)');
  ok(/\.btn\.bx\{display:flex;[^}]*height:100%;/.test(src) && /\.home-main\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\);/.test(src), 'the box big, in a half of its row (Match | Career)');
  ok(!/[←-↙⇐-⇙]/.test(career), 'no arrow glyph on the career screens');
  for (const id of SCREENS) ok(new RegExp(`id="${id}"[\\s\\S]*?data-back>Back to (Menu|Career|New Player)<`).test(html), `${id} has a Back button`);
  ok(/id="cr-play">Play Match</.test(career) && /<div class="row2" id="cr-trow"><button class="btn" id="cr-train" data-note="verb">Train<\/button><button class="btn" id="cr-table" data-note="league">Table<\/button><\/div>/.test(career), 'the hub: Play Match on its own, Train and Table as equal halves');
  ok(/<div class="row2 one" id="ce-row"><button class="btn" id="ce-back" data-back>Back to Menu<\/button><button class="btn warn" id="ce-new" hidden>Start New Career<\/button><\/div>/.test(career) && /id="cr-reset">Start New Career</.test(career), 'between phases: Back to Menu across the row, and Start New Career in My Career (the owner, 26 Dec 2026), beside it only at a free first season\'s end');
  // home
  C.set(null); X.setChamp(null); C.renderHome();
  ok($('career-note').hidden, 'home: the Career box with no note before a career starts');
  const cr = C.create({ name:'Isla', pos:'B', num:7, club:{ id:'XSS', name:'<img src=x>', kit:'#123456', trim:'#abcdef', custom:true, pace:3, power:3, handling:3, kicking:3 } });
  C.set(cr); X.renderHome();
  ok(!$('career-note').hidden && /^Continue · Round 1 v /.test($('career-note').textContent) && $('game-note').hidden, 'with one and nothing else under way: the Career tile\'s own note says it (Continue · Round 1 v ...; 1.10, Continue having left the home), Play\'s none (it said Quick Match until 20 Dec 2026, the owner\'s five-mode menu');
  T.debug.settings().last = 'champ'; X.newChamp(X.NATIONS[0], X.NATIONS.slice(1, 6)); X.renderHome();
  { const f = C.ahead(cr), opp = f.teams[f.home === f.user ? f.away : f.home].name, safe = opp.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const menusSrc = unwrapped(fs.readFileSync(new URL('../src/ui-menus.js', import.meta.url), 'utf8'));
    ok(!$('career-note').hidden && $('career-note').textContent === 'Continue · Round 1 v ' + opp && $('career-note').dataset.fix === 'Round 1 v ' + opp && /^Continue · /.test($('game-note').textContent) && /function homeNoteSet\(el, fix, plain\) \{\s*if \(fix\) \{ el\.dataset\.fix = fix; el\.textContent = 'Continue' \+ ' · ' \+ fix; \}/.test(menusSrc) && !/career-note'\)\.innerHTML|note\.innerHTML/.test(menusSrc + fs.readFileSync(new URL('../src/ui-career.js', import.meta.url), 'utf8')) && safe !== opp === /[&<>]/.test(opp), `with a championship too (on Game's note): the Career tile's note, its fixture (Continue · Round 1 v ${opp}) with no year and no club (My Team's box names it), written as text, never markup, so the club's name never reaches it unescaped`); }
  X.setChamp(null);
  // the new player screen, and his club
  /* Build 11 (5ad43eb) draws the code-drawn man on the preview canvas while the art is not in (artPreview's figFB and paintHead), so
     the shirt now stands in only where the canvas cannot draw. Both are checked: the code-drawn man in Farnham's kit with the look's
     skin and hair, no shirt beside him; then, with no 2d context, the shirt with a back's first number, as before. */
  const fills = new Set(); globalThis.__ctxSpy = (k, a) => { if (k === 'fillStyle') fills.add(a[0]); };
  C.set(null); C.newOpen();
  globalThis.__ctxSpy = null;
  const d = C.draft(), drawnIn = (club, look) => fills.has(club.kit) && fills.has(club.trim) && fills.has(T.behind.LOOK_SKIN[look.skin]) && fills.has(T.behind.LOOK_HAIR[look.hair]);
  ok(shown() === 's-career-new' && d.club.id === 'FAR' && d.league === 'sur' && d.pos === 'B' && d.num === 4 && /Farnham/.test($('cn-mine').innerHTML) && />Surrey</.test($('cn-mine').innerHTML) && !$('cn-preview').hidden && drawnIn(d.club, d.look) && !/<b>\d<\/b>/.test($('cn-mine').innerHTML), 'New Player: Farnham of Surrey to start, the code-drawn man in his kit while the art is not in (build 11), no shirt beside him');
  { const cv = $('cn-preview'), gc = cv.getContext; cv.getContext = () => null; C.catPick(0);   // Men again: a redraw of New Player that changes nothing
    ok(cv.hidden && /<b>7<\/b>/.test($('cn-mine').innerHTML) === false && /<b>4<\/b>/.test($('cn-mine').innerHTML) && /Farnham/.test($('cn-mine').innerHTML), 'and where the canvas cannot draw, his shirt with a back\'s first number stands in');
    cv.getContext = gc; C.catPick(0); }
  ok(/data-n="4"/.test($('cn-num').innerHTML) && !/data-n="3"/.test($('cn-num').innerHTML), 'and a back\'s numbers');
  ok(/<span class="lbl">Your Player<\/span><div class="yours cr-yours"><canvas id="cn-preview" width="126" height="158" aria-hidden="true" hidden><\/canvas><span class="cr-mineline" id="cn-mine"><\/span><div class="cr-yourbtns"><button class="btn" id="cn-change">Change Club<\/button><button class="btn" id="cn-look-go">Change Look<\/button><\/div><\/div>/.test(html), 'Your Player: his picture (build 11\'s canvas, the shirt where it cannot draw), the club and its league, with Change Club over Change Look');
  const left = html.slice(html.indexOf('class="cr-left"'), html.indexOf('class="cr-form"')), right = html.slice(html.indexOf('class="cr-form"'), html.indexOf('id="s-career-look"'));
  ok(['cn-mine', 'cn-look-go', 'cn-cat', 'cn-mode'].every(id => left.includes(id)) && ['cn-name', 'cn-pos', 'cn-num', 'cn-go'].every(id => right.includes(id)) && left.indexOf('cn-mine') < left.indexOf('cn-cat') && left.indexOf('cn-cat') < left.indexOf('cn-mode'), 'Your Player, Team and Play as on the left; First Name, Position, Shirt Number and Start Career on the right, so Start Career is in view');
  ok(d.cat === 'men' && /<div class="field"><span class="lbl">Team<\/span><div class="seg" id="cn-cat"><button>Men<\/button><button>Women<\/button><\/div><\/div>/.test(html), 'Team is Men | Women, two equal buttons, Men first and picked');
  // Change Club is the team screen in its Career mode (re-pinned for the side-by-side team screen, 2026-11-11): one side, the ladder's
  // clubs only, Pick and the club; a group's whole list is the career's league, Dublin's the URC (cel)
  const PK = T.picker, at = key => { PK.group(0, PK.view(0).ladder.findIndex(g => g.key === key) - PK.view(0).gi); return PK.view(0); }, to = id => { while (PK.view(0).team.id !== id) PK.step(0, 1); };
  C.clubOpen();
  ok(shown() === 's-teams' && D.pickMode() === 'career' && $('t-eyebrow').textContent === 'New Player' && $('t-title').textContent === 'Pick Your Club' && $('t-back').textContent === 'Back to New Player' && PK.one() && PK.view(0).group.key === 'sur' && PK.view(0).team.id === 'FAR' && /Your Club/.test($('t-side0').innerHTML) && !PK.view(0).ladder.some(g => g.key === 'mine.league'), 'Change Club: the team screen, New Player · Pick Your Club, on Farnham in Local · Surrey, marked Your Club; no My League without an import');
  { const badges = [], g = PK.view(0).group, i0 = PK.view(0).i;   // LOCAL: Surrey is every Surrey club, in its pyramid's order (National League first), Farnham shown
    ok(g.teams.length === X.TEAM_LISTS.find(l => l.key === 'sur').teams.filter(t => t.id !== 'ALD').length && g.teams[i0].id === 'FAR', `Surrey: every Surrey club bar Aldershot (Hampshire's), Farnham shown (${g.teams.length})`);
    for (let i = 0; i < g.teams.length; i++) { badges.push(new RegExp(`aria-label="Overall ${X.overallOf(PK.view(0).team)}">${X.overallOf(PK.view(0).team)}<`).test($('t-side0').innerHTML) && PK.view(0).team === g.teams[(i0 + i) % g.teams.length]); PK.step(0, 1); }
    ok(badges.every(Boolean), 'each club with its rating, Surrey\'s in their order'); }
  ok(PK.view(0).ladder.every(g => !g.key.startsWith('nat.') && g.teams.every(t => !t.legend && !t.act && !X.isNation(t))), 'clubs only: no National group, no Legend, no Create Team or Add Your Team');
  ok(json(PK.view(0).ladder.filter(g => g.home === 'ENG').map(g => g.name)) === json(['Premiership', 'Championship', 'Surrey', ...X.TEAM_LISTS.filter(l => l.county && l.key !== 'sur').map(l => l.name)]), 'England\'s Premiership first, then its Championship, then Local: Surrey, then every other county A to Z (Counties\' sides are Surrey\'s)');
  at('fra'); ok(PK.view(0).group.name === 'Top 14' && X.FRANCE.every((t, i) => PK.view(0).group.teams[i] === t), 'France: the Top 14');
  ok(PK.primary() === 'Pick Toulouse', 'Pick Toulouse');
  $('t-go').click();
  ok(shown() === 's-career-new' && C.draft().club.id === 'TLS' && C.draft().league === 'fra' && />Toulouse</.test($('cn-mine').innerHTML) && />France</.test($('cn-mine').innerHTML), 'Toulouse picked: back to New Player, Toulouse of France');
  C.clubOpen();
  ok(PK.view(0).group.key === 'fra' && PK.view(0).team.id === 'TLS', 'Change Club again opens on Toulouse, in the Top 14');
  PK.step(0, 1); ok(PK.primary() === 'Pick ' + PK.view(0).team.name && PK.view(0).team === X.FRANCE[1], 'the primary follows the club shown');
  { const n = PK.view(0).ladder.length, g0 = PK.view(0).gi; for (let k = 0; k < n; k++) PK.group(0, 1); ok(PK.view(0).gi === g0, `Down through all ${n} groups comes round again`); }
  PK.filter(0, '', { dev:'touch' });
  { const leagues = [], teams = [], F = PK.filterState(), walk = c => { const col = F.cols[c]; if (col.kind === 'team') { teams.push(...col.rows); return; } for (let i = 0; i < col.rows.length; i++) { PK.filterSel(c, i); if (F.cols[c + 1].kind === 'team') leagues.push(F.cols[c + 1].head); walk(c + 1); } };
    walk(0);
    ok(!$('m-filter').hidden && PK.findWord() === 'Clubs' && !leagues.includes('National') && leagues.includes('Top 14') && leagues.includes('Surrey') && teams.every(t => !t.legend && !t.act && !X.isNation(t)), 'the Filter (Search Clubs): the clubs\' groups only, no National, no nation or Legend'); }
  PK.filterClose();
  // the URC's sides go by country, but a side picked from any of them plays the whole URC, as the career always did
  at('cel.ire'); ok(PK.view(0).group.name === 'URC' && PK.view(0).team.id === 'DUB', 'Ireland\'s URC: Dublin first');
  $('t-go').click();
  ok(shown() === 's-career-new' && C.draft().club.id === 'DUB' && C.draft().league === 'cel' && />United Rugby Championship</.test($('cn-mine').innerHTML), 'Dublin picked: New Player, Dublin of the United Rugby Championship (its key cel)');
  C.clubOpen();
  ok(PK.view(0).group.key === 'cel.ire' && PK.view(0).team.id === 'DUB', 'Change Club again opens on his club, in its group');
  at('cel.sco'); $('t-go').click();
  ok(C.draft().club.id === 'EDI' && C.draft().league === 'cel', 'Edinburgh, from Scotland\'s URC: the URC too');
  C.clubOpen(); at('rsa.urc'); $('t-go').click();
  ok(C.draft().club.id === 'PRE' && C.draft().league === 'rsa', 'Pretoria, from South Africa\'s URC: South Africa\'s list, as its own');
  C.clubOpen(); ok(!PK.view(0).ladder.some(g => g.key === 'cty'), 'no Counties group: its sides are Surrey\'s');
  at('ken'); to('TWE'); $('t-go').click();
  ok(C.draft().club.id === 'TWE' && C.draft().league === 'ken', 'Tunbridge Wells from Kent plays Kent');
  C.clubOpen(); at('ham'); to('ALD'); $('t-go').click();
  ok(C.draft().club.id === 'ALD' && C.draft().league === 'ham', 'Aldershot, shown under Hampshire, plays Hampshire');
  C.clubOpen(); at('sur'); to('GDN'); $('t-go').click();
  ok(C.draft().club.id === 'GDN' && C.draft().league === 'sur', 'and from Surrey, Surrey');
  C.clubOpen(); PK.step(0, 1); $('t-back').click();
  ok(shown() === 's-career-new' && C.draft().club.id === 'GDN', 'Back to New Player keeps the club he had');
  C.clubOpen(); at('fra'); $('t-go').click();
  C.catPick(1);
  ok(C.draft().cat === 'women' && C.draft().look.g === 1, 'Women picks it, and a female player with it: PR #14\'s Male | Female is this one control');
  // his look: Change Look opens Your Look, New Player's second step; a pick changes the picture, Back to New Player keeps it
  ok(json(C.draft().look) === json({ ...C.LOOK, g:1 }), 'the default look to start');
  // build 11: the code-drawn man for a picture while the art is not in, in his club's kit with his look; the shirt only where the canvas cannot draw
  fills.clear(); globalThis.__ctxSpy = (k, a) => { if (k === 'fillStyle') fills.add(a[0]); };
  $('cn-look-go').click();
  globalThis.__ctxSpy = null;
  ok(shown() === 's-career-look' && !$('ck-pic').hidden && $('ck-shirt').hidden && drawnIn(C.draft().club, C.draft().look), 'Change Look: Your Look, with the code-drawn man in his kit for a picture while the art is not in (build 11)');
  { const cv = $('ck-pic'), gc = cv.getContext; cv.getContext = () => null; C.lookSet('b', C.draft().look.b);
    ok(cv.hidden && !$('ck-shirt').hidden && /<b>4<\/b>/.test($('ck-shirt').innerHTML) && /--kit:/.test($('ck-shirt').innerHTML), 'and where the canvas cannot draw, his shirt for a picture');
    cv.getContext = gc; C.lookSet('b', C.draft().look.b); }
  C.lookSet('b', 1.12); C.lookSet('skin', 5); C.lookSet('hair', 3); C.lookSet('style', 9);
  ok(!$('ck-pic').hidden && $('ck-shirt').hidden, 'Your Look returns to the picture when the canvas can draw again');   // main's check (6d20a8b)
  $('ck-back').click();
  ok(shown() === 's-career-new' && C.draft().club.id === 'TLS' && json(C.draft().look) === json({ g:1, skin:5, hair:3, style:9, b:1.12 }), 'Back to New Player keeps the picks and the club');
  { const look = html.slice(html.indexOf('id="s-career-look"'), html.indexOf('id="s-career"'));
    ok(/<h2 class="title">Your Look<\/h2>/.test(look) && /<p class="eyebrow">New Player<\/p>/.test(look) && look.includes('<span class="lbl">Build</span>') && ['Hair Style', 'Hair Colour', 'Skin'].every(l => new RegExp(`role="tab"[^>]*>${l}</button>`).test(look)) && !/Male|Female|Team</.test(look), 'Your Look: Build, and Hair Style | Hair Colour | Skin as tabs (2026-12-19); no second Male | Female');
    ok(/id="ck-build"><button>Small<\/button><button>Medium<\/button><button>Big<\/button>/.test(look) && (look.match(/<button>/g) || []).length === 3 && ['style', 'hair', 'skin'].every(t => new RegExp(`id="ck-${t}" role="tabpanel"[^>]*></div>`).test(look)) && /<button class="btn" id="ck-back" data-back>Back to New Player<\/button>/.test(look), 'three builds, the three grids (built by the game: src/ui-career.js), and Back to New Player'); }
  $('cn-go').click();
  ok(C.get() && C.get().cat === 'women' && C.get().club.id === 'TLS' && C.get().league === 'fra' && C.get().season.teams[0].name === 'Toulouse Women' && saved().career.cat === 'women', 'Start Career: a women\'s career at Toulouse, in the Top 14, saved');
  ok(json(C.get().look) === json({ g:1, skin:5, hair:3, style:9, b:1.12 }) && json(saved().career.look) === json(C.get().look), 'with his look, saved');
  { const raw = JSON.parse(memory['tryline.v1']); delete raw.career.look; X.restore(raw);
    ok(json(C.get().look) === json({ ...C.LOOK, g:1 }), 'a career saved before the look builder loads with the default look, on its own body (Women: female)');
    raw.career.look = { g:0, skin:9, hair:'x', style:3, b:1.5 }; X.restore(raw);
    ok(json(C.get().look) === json({ g:1, skin:5, hair:C.LOOK.hair, style:3, b:1.12 }), 'a saved look is checked: clamped, a bad field the default, the body the career\'s Men | Women'); }
  C.set(null); C.newOpen();
  ok(C.draft().cat === 'men' && C.draft().club.id === 'FAR' && json(C.draft().look) === json(C.LOOK), 'a new player starts on Men at Farnham again, with the default look');
  // a team you made: Made Teams, keeping the league the career had (a team you made follows every list); My League with an import
  X.restore({ custom:[{ key:'my0', name:'My Town', id:'MYT', kit:'#123456', trim:'#abcdef', pace:3, power:3, handling:3, kicking:3, stamina:3 }] });
  C.clubOpen(); at('sco'); $('t-go').click();
  C.clubOpen(); at('mine.made');
  ok(PK.view(0).team.name === 'My Town' && PK.view(0).group.teams.every(t => t.custom), 'a team you made is in Made Teams');
  $('t-go').click();
  ok(C.draft().club.name === 'My Town' && C.draft().league === 'sco' && />Scotland</.test($('cn-mine').innerHTML), 'picked after Ayr: Scotland\'s Premiership is its league');
  C.clubOpen();
  ok(!PK.view(0).ladder.some(g => g.key === 'mine.league'), 'no My League to pick without an import');
  T.importer.setLeague({ teams:[0, 1, 2].map(i => ({ id:'IM' + 'ABC'[i], name:'Import ' + 'ABC'[i], kit:'#123456', trim:'#abcdef', pace:3, power:3, handling:3, kicking:3, stamina:3 })) });
  D.renderTeams(); at('mine.league');
  ok(PK.view(0).group.key === 'mine.league' && PK.view(0).team.name === 'Import A' && PK.view(0).group.teams.length === 3, 'with one: My League, its clubs');
  $('t-go').click();
  ok(C.draft().club.name === 'Import A' && C.draft().league === 'my', 'and a side of it plays My League');
  T.importer.setLeague(null); X.restore({ custom:[] });
  // the hub
  C.set(cr); C.open();
  const card = $('cr-card').innerHTML;
  ok(shown() === 's-career' && C.skills().every(([, l]) => card.includes(`>${l}<`)) && card.includes(`>${C.overall(cr.skills)}<`), 'the hub: the player card, his overall and a bar for every skill');
  ok(!card.includes('<img') && $('cr-next').innerHTML.includes('&lt;img src=x&gt;'), 'names are escaped');
  ok($('cr-title').textContent === 'Round 1 of 5' && $('cr-eyebrow').textContent === '<img src=x> · Year 1' && $('cr-line').hidden && !$('cr-table').hidden && !$('cr-trow').classList.contains('one'), 'the club, the year and the round; no line before a match');
  ok(!card.includes('cr-cab'), 'no trophies, no trophy row');
  cr.trained = false; C.trainDone({ id:'defend', stars:3 });
  ok(shown() === 's-career' && $('cr-train').disabled && $('cr-train').textContent === 'Trained' && $('cr-gain').textContent === `+${C.TRAIN[3]} Pace` && !$('cr-gain').hidden, 'after a session: Trained, and what it gave');
  playOut(20, 3); if (L.dilemma(cr)) L.choose(0); C.open();   // a dilemma waiting hides the line (career-life.js): answered first
  ok($('cr-line').textContent === X.standings(cr.season).findIndex(r => r.i === 0) + 1 + ['st', 'nd', 'rd', 'th', 'th', 'th'][X.standings(cr.season).findIndex(r => r.i === 0)] && !$('cr-line').hidden, `after a match: his place (${$('cr-line').textContent})`);
  C.renderTrain();
  ok(C.drills(cr).every(d => $('ct-list').innerHTML.includes(`data-drill="${d.id}"`)), 'the training screen lists the drills');
  C.renderTable();
  ok(($('cl-table').innerHTML.match(/<tr/g) || []).length === 6 && $('cl-eyebrow').textContent === '<img src=x> · Year 1' && !/class="[^"]*up/.test($('cl-table').innerHTML), 'the table has six rows, and no promotion places');
  // the trophy row: a cup a kind, counted, only what he has won
  cr.trophies = [{ kind:'league', year:1, name:'A' }, { kind:'league', year:2, name:'A' }, { kind:'world', year:4, name:'England' }, { kind:'triple', year:5, name:'England' }];
  C.render();
  const cab = ($('cr-card').innerHTML.match(/<p class="cr-cab"[^>]*>[\s\S]*?<\/p>/) || [''])[0];
  const named = [...cab.matchAll(/class="cr-cup"[^>]*role="img" aria-label="([^"]+)"/g)].map(m => m[1]);
  ok(named.join(' | ') === 'League, 2 | World Cup, 1 | Triple Crown, 1' && (cab.match(/class="cr-cup"/g) || []).length === 3 && /<b>2<\/b>/.test(cab) && $('cr-card').innerHTML.indexOf('cr-cab') < $('cr-card').innerHTML.indexOf('cr-skills'), `the trophy row under his name, each cup named by its own label (${named.join(' | ')}), in the card's header`);
  ok(/<p class="cr-cab" data-fit role="group" aria-label="Trophies">/.test(cab) && !/aria-label="Trophies:/.test(cab), 'the row a group named Trophies; no name on a paragraph left (the kinds are on the cups)');
  ok(/\.cr-cab\{[^}]*flex-wrap:nowrap[^}]*\}/.test(src) && /class="cr-cab" data-fit/.test($('cr-card').innerHTML), 'one line, stepped down by careerFit where the card is narrow (it fits 667x375: README)');
  const cups = [...cab.matchAll(/class="cr-cup" data-kind="(\w+)" data-metal="(\w+)" role="img" aria-label="[^"]+" title="([^"]+)"/g)].map(m => m.slice(1).join(' '));
  ok(cups.join() === 'league silver League,world gold World Cup,triple silver Triple Crown' && cups.every(c => c.split(' ')[1] === T.cups.trophyMetal(c.split(' ')[0])) && !/CAREER_CUP_COL|--k:#/.test(cab + src.slice(src.indexOf('function careerCabinetHtml'), src.indexOf('function careerTraitChips'))),
    `each cup in its kind's metal from the cups engine's map, as the Trophy Cabinet's, and named in words (${cups.join(', ')})`);
  // between phases: no Start New Career on any of them (the owner, 26 Dec 2026: "Strange place to have it constantly able to quit"); it is in My Career
  const noRestart = where => ok(shown() === 's-career-end' && $('ce-new').hidden && $('ce-row').classList.contains('one'), `${where}: Back to Menu alone in its row, no Start New Career`);
  finish(cr, 1); C.open(); noRestart('a season\'s end');
  ok(shown() === 's-career-end' && $('ce-title').textContent === 'Grand Slam' && $('ce-title').classList.contains('gold') && /id="ce-go">Continue</.test($('ce-act').innerHTML) && $('ce-body').innerHTML.includes('>Transfers<') && beside() === 'league', 'a season won: Grand Slam, its trophy, the next phase (Transfers) and Continue');
  ok($('ce-eyebrow').textContent === '<img src=x> · Year 1' && $('ce-line').textContent === '<img src=x> finish 1st', 'with the club and its place');
  skillsTo(cr, 80); C.renderEnd(); noRestart('a call-up');
  const picks = () => ($('ce-body').innerHTML.match(/data-n="([A-Z]{3})"/g) || []).map(m => m.slice(8, 11)).join();
  ok($('ce-title').textContent === 'Called Up' && picks() === X.NAT_MEN.join() && $('ce-act').innerHTML === '' && !$('ce-body').innerHTML.includes('cr-tiles'), `called up: all twelve countries are the choice, the men's in table order, with nothing else on the screen (${picks()})`);
  cr.cat = 'women'; C.renderEnd();
  ok(picks() === Object.keys(X.NAT_WOMEN).join() && $('ce-body').innerHTML.includes('>Canada<') && !$('ce-body').innerHTML.includes(' Women<'), `a women's career picks from the women's twelve, by the nation's name (${picks()})`);
  cr.cat = 'men'; skillsTo(cr, 50);
  C.advance(); C.open(); noRestart('the transfer window');
  const body = $('ce-body').innerHTML;
  ok(shown() === 's-career-end' && $('ce-title').textContent === 'Transfer Window' && $('ce-line').textContent === 'Overall ' + C.overall(cr.skills) + ' · Pick Your Club for Year 2' && $('ce-act').innerHTML === '', 'the transfer window: its title, his overall and what to do');
  ok(cr.offers.every(id => body.includes(`data-sign="${id}"`)) && (body.match(/class="team cr-offer"/g) || []).length === cr.offers.length && /class="team cr-offer stay" data-sign="">[\s\S]*?>Stay</.test(body) && body.includes(`style="--n:${cr.offers.length + 1}"`), 'each offer a club\'s card, and his own club\'s to Stay, in equal parts');
  ok(cr.offers.every(id => { const t = X.NATIONAL.flat().find(o => o.id === id); return body.includes('>' + t.name + '<') && body.includes(`>${X.overallOf(t)}<`); }), 'each with its name and rating');
  ok(/'s-career-end':\(\) => \$\('ce-go'\) \|\| \$\('ce-body'\)\.querySelector\('\.stay'\)/.test(src), 'a controller\'s first press in the window lands on Stay');
  C.sign(cr.offers[0]); C.open();
  ok(shown() === 's-career' && cr.year === 2 && $('cr-eyebrow').textContent === cr.club.name + ' · Year 2', 'an offer taken: the hub, year 2 at the new club');
  // a cup on the hub, with a stand-in that has none of the cups' screens: no draw and no line, so Train takes the row (with the real cups
  // the second button is the cup's draw: tools/career-season.mjs)
  C.setCups(stubCups());
  const b = C.create({ pos:'B', num:7, club:X.ENGLAND[0] }); C.set(b); finish(b, 1); C.advance(); C.open();
  ok(shown() === 's-career' && $('cr-eyebrow').textContent === 'European Cup · Semi-Final' && $('cr-title').textContent === 'Year 1' && $('cr-table').hidden && $('cr-trow').classList.contains('one') && $('cr-line').hidden, 'the European Cup on the hub without the cups\' screens: its stage, the year, Train across the row');
  C.setCups(false);
  // Start New Career, in My Career and at a free first season's end: a second tap, after a beat
  C.end();
  ok(C.get() === null && saved().career === null, 'ending a career leaves none, saved');
  const realNow = Date.now; let now = 1e12; Date.now = () => now; D.CONFIRM.gap = 500;
  const mash = C.create({ pos:'B', num:4, club:X.CLUBS[0] }); C.set(mash); X.save(); C.open();
  ok(shown() === 's-career' && $('cr-reset').textContent === 'Start New Career', 'a career under way opens on its hub; Start New Career is in My Career');
  $('cr-reset').click(); now += 120; $('cr-reset').click();
  ok(C.get() === mash && saved().career && shown() === 's-career' && $('cr-reset').textContent === 'Tap Again to Start New Career', 'tapped twice 120 ms apart it only asks: the career stays, saved');
  for (let i = 0; i < 8; i++) { now += 150; $('cr-reset').click(); }
  ok(C.get() === mash && saved().career, 'and so does a mash, a tap every 150 ms for more than a second');
  now += 600; $('cr-reset').click();
  ok(C.get() === null && saved().career === null && shown() === 's-career-new', 'a second tap after a beat ends it and opens New Player');
  const end = C.create({ pos:'B', num:4, club:X.CLUBS[0] }); C.set(end); X.save(); finish(end, 2); C.open(); noRestart('with the Full Game, the first season\'s end');
  T.store.setTier('free'); C.renderEnd();   // where Continue is locked, another first season is the only free way on
  ok(shown() === 's-career-end' && !$('ce-new').hidden && !$('ce-row').classList.contains('one') && $('ce-new').textContent === 'Start New Career', 'a free first season\'s end, Continue locked: Start New Career beside Back to Menu');
  ok(C.restart() === false && C.get() === end && saved().career && $('ce-new').textContent === 'Tap Again to Start New Career' && shown() === 's-career-end', 'one tap only asks again');
  C.renderEnd();
  ok($('ce-new').textContent === 'Start New Career' && C.restart() === false && C.get() === end, 'and drawing the screen again asks again');
  ok((now += 120, C.restart() === false) && C.get() === end, 'tapped twice 120 ms apart it only asks');
  now += 600;
  ok(C.restart() === true && C.get() === null && saved().career === null && shown() === 's-career-new', 'the second tap after a beat ends the career and opens New Player');
  T.store.setTier(null);
  Date.now = realNow; D.CONFIRM.gap = 0;
}

// 15b. the union (Settings, src/lang.js): a new career starts at a club of the union's country, where the game has its clubs; the first
//      call-up is the union's own side where it is one of the category's twelve, else the pick of the twelve; the union is kept on the career
{
  C.UNION.on = true;
  const U = T.lang, was = U.union(), FAR = X.ENGLAND.length && T.teams.ALL_TEAMS.find(t => t.id === 'FAR');
  U.setUnion('SCO');
  const sco = T.teams.ALL_TEAMS.filter(t => C.clubHome(t) === 'SCO').map(t => t.id), made = { custom:true, name:'Made', id:'MDE', kit:'#123456', trim:'#ffffff' };
  ok(sco.includes('AYR') && sco.includes('EDI') && sco.includes('GLA'), 'Scotland\'s clubs: its Premiership and its two URC sides (' + sco.length + ')');
  ok(C.homeFits(T.teams.ALL_TEAMS.find(t => t.id === 'AYR')) && !C.homeFits(FAR) && !C.homeFits(T.teams.ALL_TEAMS.find(t => t.id === 'DUB')) && C.homeFits(made), 'under Scotland a career starts at a Scottish club or a team you made, never Farnham or Dublin');
  const s = C.create({ pos:'B', num:6, club:T.teams.ALL_TEAMS.find(t => t.id === 'AYR') });
  ok(s.union === 'SCO' && C.callUps(s).map(t => t.id).join() === 'SCO', 'a Scottish career is called up by Scotland alone');
  C.set(s); skillsTo(s, overallAt(C.CALL.bar)); finish(s, 3);
  C.renderEnd();                                       // one country is no choice: the main button takes it (25 Dec 2026)
  ok($('ce-title').textContent === 'Called Up' && $('ce-act').innerHTML.includes('id="ce-go">Play for Scotland<') && $('ce-body').innerHTML.includes('>Your Country<'), 'called up by one country: Play for Scotland is the main button (' + $('ce-act').innerHTML + ')');
  C.advance('FRA');
  ok(s.country === 'SCO', 'and picking France changes nothing: Scotland it is');
  U.setUnion('ENG'); ok(C.clean(JSON.parse(JSON.stringify(s))).union === 'SCO' && C.callUps(s)[0].id === 'SCO', 'kept on the career: a later union in Settings never moves it');
  const w = C.create({ pos:'B', num:6, club:made, cat:'women', union:'ARG' });
  ok(w.union === 'ARG' && C.callUps(w).length === 12, "Argentina has no women's side in the twelve: she picks, as a player qualifying by residence");
  const e = C.create({ pos:'B', num:6, club:made, union:'ESP' });
  ok(C.callUps(e).length === 12 && C.homeFits(FAR, 'ESP') === !T.teams.ALL_TEAMS.some(t => C.clubHome(t) === 'ESP'), 'Spain: no side in the twelve, so a pick; and any club while the game has no Spanish club');
  ok(!C.clean({ ...JSON.parse(JSON.stringify(s)), union:'XYZ' }).union, 'a save with a union the game has not got keeps none');
  C.set(null); U.setUnion(was); C.UNION.on = false;
}

// 15c. Tonga and Samoa (NAT_MORE, src/data.js): beyond the twelve, men's only. A career under either union is called up by its own side,
//      whose window is its Pacific six (New Zealand, Australia, Fiji, Japan and the other) and whose World Cup has it in the twelfth place,
//      Japan's; no tour (not a home nation); a saved Tonga or Samoa country loads clean. Under either union a women's career picks from
//      the twelve, and a career under any other union is never offered either. NAT_MORE off: neither is in the game, nor its union.
{
  if (!MORE_ON) ok(!X.NATIONS.some(t => t.more) && !T.lang.UNIONS.some(u => ['TGA', 'SAM'].includes(u.id)) && C.nations('men').length === 12, 'NAT_MORE off: no Tonga or Samoa, as a side or a union');
  else {
    C.UNION.on = true; C.setCups(null);
    const U = T.lang, was = U.union(), FAR = T.teams.ALL_TEAMS.find(t => t.id === 'FAR'), made = { custom:true, name:'Made', id:'MDE', kit:'#123456', trim:'#ffffff' };
    for (const [id, name, other] of [['TGA', 'Tonga', 'SAM'], ['SAM', 'Samoa', 'TGA']]) {
      U.setUnion(id);
      ok(U.union() === id && T.lang.get() === 'en' && !T.lang.mph() && C.homeFits(FAR) && C.homeFits(made), `under ${name} a career may start at any club (the game has none of ${name}'s), in English, the wind in km/h`);
      const s = C.create({ pos:'B', num:6, club:X.SCOTLAND[0] });   // a club with no county cup and no European Cup: the window straight after the league
      ok(s.union === id && ids(C.callUps(s)) === id, `a career under ${name} is called up by ${name} alone`);
      C.set(s); skillsTo(s, overallAt(C.CALL.bar)); finish(s, 3); C.advance('ENG');
      ok(s.country === id && s.phase === 'intl' && s.season.teams[0].name === name && ids(s.season.teams.slice(1)) === 'NZL,AUS,FIJ,JPN,' + other, `and picking England changes nothing: ${name}'s window is its Pacific six, in table order (${ids(s.season.teams.slice(1))})`);
      ok(C.clean(JSON.parse(JSON.stringify(s))).country === id, `a saved ${name} career keeps its country`);
      const wc = C.create({ pos:'B', num:7, club:X.SCOTLAND[0] }); C.set(wc); wc.year = 4; wc.country = id; skillsTo(wc, overallAt(95));
      finish(wc, 3); const next = C.outcome(wc).next; C.advance();
      const cup = wc.cup;
      ok(json(next) === json({ phase:'intl', kind:'world', first:false }) && cup && cup.id === 'world' && cup.user === 11 && cup.teams[11].id === id && cup.teams.length === 12 && !cup.teams.some(t => t.id === 'JPN') && ids(cup.teams.slice(0, 11)) === X.natList('men').slice(0, 11).map(t => t.id).join(), `year 4: ${name}'s World Cup, in the twelfth place (Japan's), the eleven above as ever`);
      const tr = C.create({ pos:'F', num:2, club:X.SCOTLAND[0] }); C.set(tr); tr.year = 6; tr.country = id; skillsTo(tr, overallAt(95)); finish(tr, 4); C.advance(); if (tr.season) finish(tr, 3);
      ok(C.outcome(tr).next.phase === 'transfer', `no Home Nations Tour for ${name}`);
      const w = C.create({ pos:'B', num:6, club:made, cat:'women', union:id });
      ok(w.union === id && C.callUps(w).length === 12 && ids(C.callUps(w)) === ids(X.natList('women')) && C.nations('women').length === 12, `${name} has no women's side: she picks from the twelve`);
    }
    const e = C.create({ pos:'B', num:6, club:made, union:'ESP' });
    ok(ids(C.callUps(e)) === ids(X.natList('men')) && !C.callUps(e).some(t => t.more), 'by residence (Spain) a pick of the twelve: never Tonga or Samoa');
    C.set(null); C.setCups(false); U.setUnion(was); C.UNION.on = false;
  }
}

// 16. in Chromium (where Playwright is installed): Train at 844x390 and 667x375, for Men, Women, the Kids level and Minis: no scroll,
//     every target 44px, nothing over anything and no name cut off, the open games then Contact Games for the grown-up levels only, a
//     controller's ring and the keyboard's Tab reaching every game and Back to Career, and a game pressed with the ring opening its card;
//     16b, a quick double tap on Start Career, the Career box or full time's Continue answering nothing on the card it opens (tapThrough)
//     16c, a double tap or a mash on the last round's full time Continue and the season's end Continue doing what one tap does (seasonEndThrough)
await browserChecks();

console.log(`Career: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

function chromium() {
  const require = createRequire(import.meta.url);
  for (const from of [() => require('playwright'), () => require(path.join(execFileSync('npm', ['root', '-g'], { stdio:['ignore', 'pipe', 'ignore'] }).toString().trim(), 'playwright'))]) {
    try { return from().chromium; } catch (e) { /* not here */ }
  }
  return null;
}
async function browserChecks() {
  if (process.env.GAME || process.env.NO_BROWSER) { console.log('skip the browser checks (GAME or NO_BROWSER set)'); return; }
  const chrome = chromium();
  if (!chrome) { console.log('skip the browser checks: Playwright is not installed (npm i -g playwright && npx playwright install chromium)'); return; }
  let browser;
  try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    if (resultsServe(req.url, res)) return;   // the week's results.json: 404 unless RESULTS_FILE (tools/results-serve.mjs)
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const SAVE = { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:5, drillSeen:['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'] } };
  try {
    for (const [w, h] of [[844, 390], [667, 375]]) for (const touch of [true, false]) {
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
      const page = await ctx.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      const kind = `${w}x${h} ${touch ? 'touch' : 'desk'}`;
      for (const [who, kids, cat] of [['Men', false, 'men'], ['Women', false, 'women'], ['Kids', true, 'men'], ['Minis', false, 'minis']]) {
        const r = await page.evaluate(([kids, cat, desk]) => {
          const T = window.__tryline, C = T.career, X = T.teams, s = T.debug.settings(), $ = id => document.getElementById(id);
          s.kids = kids; s.diff = kids ? 0 : 1; s.cat = cat; document.body.classList.toggle('desk', desk);
          C.set(C.create({ name:'Sam', pos:'B', num:10, club:X.CLUBS[3] })); C.open(); $('cr-train').click();
          const scr = $('s-career-train'), box = el => el.getBoundingClientRect(), vis = el => !!el && !el.hidden && !el.closest('[hidden]') && box(el).width > 0;
          const btns = [...scr.querySelectorAll('button')].filter(vis), tiles = btns.filter(b => b.dataset.drill);
          const meet = (p, q) => p.left < q.right - 1 && p.right > q.left + 1 && p.top < q.bottom - 1 && p.bottom > q.top + 1;
          const over = btns.filter((a, i) => btns.some((b, j) => j > i && meet(box(a), box(b)))).map(b => b.dataset.drill || b.id);
          const off = btns.filter(b => { const q = box(b); return q.top < -0.5 || q.bottom > innerHeight + 0.5 || q.left < -0.5 || q.right > innerWidth + 0.5; }).map(b => b.dataset.drill || b.id);
          const small = btns.filter(b => box(b).height < 44 || box(b).width < 44).map(b => b.dataset.drill || b.id);
          const cut = tiles.filter(b => [...b.querySelectorAll('.nm, .cr-chip')].some(e => e.scrollWidth > e.clientWidth + 1 || !(box(e).left >= box(b).left - 0.5 && box(e).right <= box(b).right + 0.5 && box(e).top >= box(b).top - 0.5 && box(e).bottom <= box(b).bottom + 0.5))).map(b => b.dataset.drill);
          const grp = scr.querySelector('.ct-contact'), coach = scr.querySelector('.ct-contact .pr-coach');
          const below = grp ? tiles.filter(b => grp.contains(b)).map(b => b.dataset.drill) : [];
          // a controller: the first press, then every button by moving the ring; a game pressed opens its card
          T.debug.focus() && T.debug.focus().classList.remove('padfocus');
          const first = T.navMove(0, 0, 0);
          const reach = new Set(), todo = [first];
          while (todo.length) { const el = todo.shift(); if (!el || reach.has(el)) continue; reach.add(el); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { T.home.ring(el); const got = T.navMove(0, dx, dy); if (got && !reach.has(got)) todo.push(got); } }
          const unreached = btns.filter(b => !reach.has(b)).map(b => b.dataset.drill || b.id);
          return { fits:scr.scrollHeight <= scr.clientHeight + 1 && document.documentElement.scrollWidth <= innerWidth, ids:tiles.map(b => b.dataset.drill), below, coach:!!coach && vis(coach) && coach.textContent === T.drills.COACH,
            heading:!!grp && grp.querySelector('.pr-group').textContent, over, off, small, cut, first:first && (first.dataset.drill || first.id), unreached, back:vis($('ct-back')) && box($('ct-back')).bottom <= innerHeight };
        }, [kids, cat, !touch]);
        const young = kids || cat === 'minis', open = ['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend'], all = open.concat(['tackle', 'scrum', 'back']);
        ok(r.fits && r.back && !r.off.length, `${kind} ${who}: Train fits without a scroll, Back to Career on screen (${JSON.stringify({ fits:r.fits, back:r.back, off:r.off })})`);
        ok(!r.small.length && !r.over.length && !r.cut.length, `${kind} ${who}: every button 44px and more, none over another, no name or skill cut off or out of its tile (${[...r.small, ...r.over, ...r.cut].join(', ') || 'all clear'})`);
        ok(young ? json(r.ids) === json(open) && !r.heading && !r.below.length : json(r.ids) === json(all) && r.heading === 'Contact Games (U9 and Up)' && r.coach && json(r.below) === json(['tackle', 'scrum', 'back']), `${kind} ${who}: ${young ? 'the seven open games, no Contact Games' : 'the seven, then Contact Games (U9 and Up) with the coach line over Tackling, Driving and Ball Back'} (${r.ids.join(', ')})`);
        ok(r.first === 'tag' && !r.unreached.length, `${kind} ${who}: a controller's first press lands on the first game, and the ring reaches every game and Back to Career (${r.first}; ${r.unreached.join(', ') || 'all reached'})`);
        // the keyboard: Tab goes through every game in order, then Back to Career
        await page.evaluate(() => { document.activeElement && document.activeElement.blur(); });
        const cyc = [];
        for (let i = 0; i < 16; i++) { await page.keyboard.press('Tab'); const at = await page.evaluate(() => { const a = document.activeElement; return a && document.getElementById('s-career-train').contains(a) ? (a.dataset.drill || a.id) : null; }); if (at && !cyc.includes(at)) cyc.push(at); }
        const order = cyc.slice(cyc.indexOf('tag')).concat(cyc.slice(0, Math.max(0, cyc.indexOf('tag'))));   // Tab starts where focus last was: read the loop from the first game
        ok(json(order) === json((young ? open : all).concat(['ct-back'])), `${kind} ${who}: Tab goes round every game in order, then Back to Career (${order.join(', ')})`);
      }
      // press a game with the ring: its card, with Back to Career, then back to the hub
      const pressed = await page.evaluate(() => {
        const T = window.__tryline, C = T.career, s = T.debug.settings(), $ = id => document.getElementById(id);
        s.kids = false; s.diff = 1; s.cat = 'men'; C.open(); $('cr-train').click(); T.debug.focus() && T.debug.focus().classList.remove('padfocus');
        T.navMove(0, 0, 0); T.home.ring($('ct-list').querySelector('[data-drill="kick"]')); T.navPress(0);
        const card = T.drills.state() && T.drills.state().id === 'kick' && !$('m-practice').hidden && $('pr-select').textContent === 'Back to Career' && $('pr-eyebrow').textContent === 'Training';
        $('pr-select').click();
        return { card, hub:!$('s-career').hidden && !T.drills.state() };
      });
      ok(pressed.card && pressed.hub, `${kind}: a game pressed with the ring opens its card under Training with Back to Career, and Back to Career returns to the hub (${JSON.stringify(pressed)})`);
      // the Table: Back to Career beside its title, on the screen as it opens (25 Dec 2026: it was under the table, off the bottom)
      const table = await page.evaluate(() => { const $ = id => document.getElementById(id); $('cr-table').click(); const r = $('cl-back').getBoundingClientRect(); const o = { top:Math.round(r.top), bottom:Math.round(r.bottom), h:r.height }; $('cl-back').click(); return { ...o, hub:!$('s-career').hidden }; });
      ok(table.top >= 0 && table.bottom <= 80 && table.h >= 44 && table.hub, `${kind}: the Table opens with Back to Career beside its title, on screen, and it goes back (${JSON.stringify(table)})`);
      // with a controller the whole of it, the results under the table too (the review of 26 Dec 2026: its one stop was Back, so the last rounds were never seen)
      const read = await page.evaluate(() => {
        const T = window.__tryline, D = T.debug, $ = id => document.getElementById(id), cr = T.career.get(), c = cr.season, keep = [c.results, c.round];
        c.results = c.fixtures.slice(0, 4).map(rd => rd.map(([a, b]) => ({ h:a, a:b, hs:20, as:10, ht:3, at:1 }))); c.round = 4; $('cr-table').click(); const rows = [...document.querySelectorAll('#cl-table tr, #cl-results .res')], seen = new Set();
        const mark = () => rows.forEach((e, i) => { const r = e.getBoundingClientRect(); if (r.height && r.top >= -1 && r.bottom <= innerHeight + 1) seen.add(i); }); mark(); const first = seen.size; T.navMove(0, 0, 0); for (let i = 0; i < 12; i++) { T.navMove(0, 0, 1); mark(); }
        for (let i = 0; i < 12; i++) T.navMove(0, 0, -1); const back = D.focus() && D.focus().id; $('cl-back').click(); [c.results, c.round] = keep; return { rows:rows.length, first, seen:seen.size, back };
      });
      ok(read.rows >= 10 && read.seen === read.rows && read.back === 'cl-back', `${kind}: a controller reads the whole Table and every result, and goes back up to Back to Career (${JSON.stringify(read)})`);
      const brief = await page.evaluate(() => { const card = document.getElementById('cr-card'), el = document.createElement('div'); el.className = 'seven-brief'; el.innerHTML = '<span class="lbl">National Squad · 10 Caps · 5/5 Form · National Squad</span>'; card.appendChild(el); const o = { w:el.firstChild.clientWidth, box:el.clientWidth }; el.remove(); return o; });
      ok(brief.w <= brief.box, `${kind}: the squad line is held to its card, so a long one is fitted, not run off it (${JSON.stringify(brief)})`);
      // the transfer window: a new club takes two taps, moving to another offer starts again, Stay one
      const move = [];
      for (const how of ['sign', 'stay']) {
        await page.evaluate(() => {
          const T = window.__tryline, C = T.career, X = T.teams;
          const cr = C.create({ name:'Sam', pos:'B', num:7, club:X.CLUBS[3] }); cr.season = null; cr.phase = 'transfer'; cr.offers = X.NATIONAL[0].slice(0, 2).map(t => t.id); C.set(cr); C.open();
        });
        await page.waitForTimeout(700);                       // the hold on a card just shown (careerHeld)
        const at = () => page.evaluate(() => { const c = window.__tryline.career.get(); return { year:c.year, club:c.club.id, words:[...document.querySelectorAll('#ce-body .lbl')].map(e => e.textContent) }; });
        const cards = page.locator('#ce-body [data-sign]');
        if (how === 'stay') { await cards.nth(2).click(); move.push(await at()); continue; }
        await cards.nth(0).click(); await page.waitForTimeout(700); await cards.nth(1).click(); move.push(await at()); await page.waitForTimeout(700); await cards.nth(1).click(); move.push(await at());
      }
      ok(move[0].year === 1 && move[0].words[1] === 'Tap Again to Sign' && move[0].words[0] !== move[0].words[1] && move[1].year === 2 && move[1].club !== move[2].club && move[2].year === 2, `${kind}: a move takes a second tap on the same club, and Stay one (${JSON.stringify(move.map(m => [m.year, m.club, m.words[1]]))})`);
      // a key held down repeats: it asks, and never signs as well; pressed again it does
      if (!touch) {
        const offer = () => page.evaluate(() => { const T = window.__tryline, C = T.career, X = T.teams; const cr = C.create({ name:'Sam', pos:'B', num:7, club:X.CLUBS[3] }); cr.season = null; cr.phase = 'transfer'; cr.offers = X.NATIONAL[0].slice(0, 2).map(t => t.id); C.set(cr); C.open(); }), year = () => page.evaluate(() => [window.__tryline.career.get().year, [...document.querySelectorAll('.cr-offer.ask')].filter(e => e.checkVisibility()).length]), held = [];
        for (const key of ['Enter', 'Space']) {
          await offer(); await page.waitForTimeout(700); await page.locator('#ce-body [data-sign]').first().focus(); await page.keyboard.down(key); await page.waitForTimeout(550); for (let i = 0; i < 12; i++) { await page.keyboard.down(key); await page.waitForTimeout(33); } await page.keyboard.up(key); held.push([key, ...await year()]);
          if (key === 'Enter') { await page.waitForTimeout(600); await page.keyboard.press(key); held.push(['again', ...await year()]); }
        }
        ok(JSON.stringify(held) === JSON.stringify([['Enter', 1, 1], ['again', 2, 0], ['Space', 1, 1]]), `${kind}: Enter held down asks and never signs, a second press does (${JSON.stringify(held)})`);
      }
      await page.evaluate(() => { const T = window.__tryline; T.career.set(null); document.body.classList.remove('desk'); });
      ok(!errors.length, `${kind}: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    await signFits(browser, base, SAVE);
    await pagesFit(browser, base, SAVE);
    await tapThrough(browser, base, SAVE);
    await seasonEndThrough(browser, base, SAVE);
  } finally { await browser.close(); server.close(); }
}
/* 16b. (26 Dec 2026, the review of the play-through) the words of a move's second tap, "Tap Again to Sign", are fitted to the card as the club's own are:
   they ran out of it. Three offers, the longest names in the National leagues, at three phones' sizes. */
async function signFits(browser, base, SAVE) {
  const got = [];
  for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage();
    await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { const T = window.__tryline, C = T.career, X = T.teams; const cr = C.create({ name:'Sam', pos:'B', num:7, club:X.CLUBS[3] }); cr.season = null; cr.phase = 'transfer'; cr.offers = X.NATIONAL[0].slice().sort((a, b) => b.name.length - a.name.length).slice(0, 3).map(t => t.id); C.set(cr); C.open(); });
    await page.waitForTimeout(700);
    got.push(await page.evaluate(() => { const b = document.querySelector('#ce-body [data-sign]'); b.click(); const l = b.lastElementChild, g = document.createRange(); g.selectNodeContents(l); const r = g.getBoundingClientRect(), q = b.getBoundingClientRect(); return { at:innerWidth, words:l.textContent, over:Math.round(Math.max(q.left - r.left, r.right - q.right, r.bottom - q.bottom, l.scrollWidth - l.clientWidth)) }; }));
    await ctx.close();
  }
  ok(got.length === 3 && got.every(o => o.words === 'Tap Again to Sign' && o.over <= 0), `a move's second tap says so inside its card, at three sizes (${JSON.stringify(got)})`);
}
/* 16b2. (26 Dec 2026, played through on short phones) My Player's own page and what a phase ends on fit five phones with no scroll, the main button in
   view: at Safari's 340 and 320 tall his card ran under the edge, at 568 wide Play Match did, and at 320 a season's end hid Continue, a nation's as well.
   Each at its fullest: a trophy of every kind and the six traits, a World Cup's line, the season's three tiles, a cup, three offers and Stay. */
async function pagesFit(browser, base, SAVE) {
  const bad = []; let seen = 0;
  for (const [w, h] of [[844, 390], [667, 375], [844, 340], [667, 320], [568, 320]]) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage();
    await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    const got = await page.evaluate(async () => {
      const T = window.__tryline, C = T.career, X = T.teams, K = T.cups, H = T.coach, L = T.club, out = [], $ = id => document.getElementById(id), rest = () => new Promise(r => setTimeout(r, 120)); T.store.setTier('full');
      const look = async (name, screen, btn) => { await rest(); const s = $(screen), b = btn && $(btn).getBoundingClientRect(); out.push([name, s.hidden ? 'not up' : s.scrollHeight - s.clientHeight, !btn || (b.bottom <= innerHeight && b.height >= 44)]); };
      const ready = cr => { C.set(cr); if (T.careerLife.dilemma(cr)) T.careerLife.pick(0); T.careerLife.settle(); C.open(); }, long = X.ALL_TEAMS.filter(t => !X.isNation(t)).sort((a, b) => b.name.length - a.name.length)[0], cups = () => [].concat(...C.KINDS.map(k => Array.from({ length:12 }, (_, i) => ({ kind:k, year:i + 1, name:'Bath' }))));
      let cr = C.create({ name:'Montgomery', pos:'B', num:7, club:long }); cr.year = 9; cr.trophies = cups(); ready(cr); await look('his page, six traits and every trophy', 's-career', 'cr-play');
      C.start({ name:'Montgomery', pos:'B', num:7, league:'sur', cat:'men', proMode:false, club:long }); cr = C.get(); cr.year = 9; cr.trophies = cups(); ready(cr); await look('his page', 's-career', 'cr-play');
      cr.nation = 'RSA'; cr.season = null; cr.phase = 'intl'; cr.cup = K.cupNew('world', { user:X.natList('men').find(t => t.id === 'RSA') }); { const f = K.cupFixture(cr.cup); K.cupRecord(cr.cup, f.home === cr.cup.user ? { score:[30, 10], tries:[4, 1] } : { score:[10, 30], tries:[1, 4] }); } ready(cr); await look('a World Cup', 's-career', 'cr-play');
      C.start({ name:'Sam', pos:'B', num:7, league:'sur', cat:'men', proMode:false, club:X.CLUBS[3] }); cr = C.get(); { const c = cr.season, order = [0, 1, 2, 3, 4, 5].filter(i => i !== c.user); order.unshift(c.user); const rk = i => order.indexOf(i); c.results = c.fixtures.map(rd => rd.map(([a, b]) => (rk(a) < rk(b) ? { h:a, a:b, hs:20, as:0, ht:4, at:0 } : { h:a, a:b, hs:0, as:20, ht:0, at:4 }))); c.round = 5; } ready(cr); await look('a season won', 's-career-end', 'ce-go');
      cr = C.create({ name:'Sam', pos:'B', num:7, club:X.CLUBS[3] }); cr.season = null; cr.phase = 'transfer'; cr.offers = X.NATIONAL[0].slice().sort((a, b) => b.name.length - a.name.length).slice(0, 3).map(t => t.id); C.set(cr); C.open(); await look('the transfer window', 's-career-end');
      C.set(null); T.profile.get().age = 'adult'; H.end(); H.start({ nat:'NZL', cat:'men', seed:9 }); for (let g = 0; g < 60; g++) { const j = H.get(), o = j.stage === 'done' && H.outcome(j); if (o && o.won && o.kind !== 'summer') break; if (j.stage === 'done' || j.stage === 'close') H.advance(); else if (j.stage === 'squad') H.announce(); else H.sim(); } H.hub(); await look('a nation\'s window won', 's-coach-end', 'hv-go'); H.end();
      return out;
    });
    // the Journal, long: Start New Career is at the foot of the screen as it opens, with nothing over it, and the list scrolls under it (the review of 26 Dec 2026)
    const journal = await page.evaluate(async () => { const T = window.__tryline, C = T.career, $ = id => document.getElementById(id), rest = () => new Promise(r => setTimeout(r, 700)); T.debug.goHome(); C.start({ name:'Sam', pos:'B', num:7, league:'sur', cat:'men', proMode:false, club:T.teams.CLUBS[3] }); const cr = C.get(); C.open(); if (T.careerLife.dilemma(cr)) T.careerLife.pick(0); T.careerLife.settle(); C.open(); await rest(); cr.path.log = Array.from({ length:14 }, () => cr.path.log[0]); $('cr-player').click(); $('seven-tabs').children[1].click(); await rest();
      const b = $('cr-reset'), r = b.getBoundingClientRect(), s = $('s-seven'), on = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2) === b; s.scrollTop = 9999; await rest(); const q = b.getBoundingClientRect(), last = document.querySelector('#seven-list p:last-child').getBoundingClientRect(); return { log:document.querySelectorAll('#seven-list p').length, scrolls:s.scrollHeight - s.clientHeight, bottom:Math.round(r.bottom - innerHeight), h:Math.round(r.height), on, end:Math.round(last.bottom - q.top) }; });
    ok(journal.log === 14 && journal.scrolls > 100 && journal.bottom <= 0 && journal.h >= 44 && journal.on && journal.end <= 0, `${w}x${h}: Start New Career in view on a long Journal, its last line clear of it (${JSON.stringify(journal)})`);
    seen += got.length; for (const [name, over, main] of got) if (over !== 0 || !main) bad.push(`${w}x${h} ${name}: ${over}${main ? '' : ', the main button under the edge'}`);
    await ctx.close();
  }
  ok(seen === 30 && !bad.length, `My Player's page and the end of a season, a cup and a nation's window fit five phones, the main button in view (${bad.join('; ') || seen})`);
}
/* 16c. (21 Dec 2026, the review of the T1 and T2 fix) careerOpen's other screens. After the last league round full time's Continue brings the
   season's end, whose Start New Career sits under its right half at 844x390 and 667x375: a mash (a tap every 150ms) armed it and then wiped
   the career, and a double tap landed on its Back to Menu or Continue; and the season's end's Continue brings the hub, whose Training or
   Draw took the second tap. At 844x390, 667x375 and 568x320, touch, at three points across each button: a double tap 100ms apart and a mash
   of six taps 150ms apart leave the screen and the career as one tap does. Then, after a pause, Start New Career still takes two taps.
   Since 26 Dec 2026 that button is there at a free first season's end alone, so the full time played into it is the free version's. */
async function seasonEndThrough(browser, base, SAVE) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const START = { name:'Sam', pos:'B', num:10, league:'sur', cat:'men', proMode:false };
  const lastRound = page => page.evaluate(S0 => { const T = window.__tryline; T.store.setTier('free'); T.career.start({ ...S0, club:T.teams.CLUBS[3] }); const cr = T.career.get(), c = cr.season;
    const order = [1, 2, 3, 4, 5]; order.splice(0, 0, c.user); const rk = i => order.indexOf(i);
    c.results = c.fixtures.slice(0, 4).map(rd => rd.map(([h, a]) => (rk(h) < rk(a) ? { h, a, hs:20, as:0, ht:4, at:0 } : { h, a, hs:0, as:20, ht:0, at:4 }))); c.round = 4;
    T.career.open(); if (T.careerLife.dilemma(cr)) T.careerLife.pick(0); T.careerLife.settle(); T.career.play(); }, START);
  const FLOWS = {
    'the last round\'s full time Continue': { btn:'#br-go', restart:true, setup:async page => {
      await lastRound(page);
      await wait(300); await page.evaluate(() => { const T = window.__tryline, M = T.kits.M(); M.score[0] = 30; M.score[1] = 0; M.tries[0] = 6; M.tries[1] = 0; T.clarity.finishMatch(); }); await wait(300);
    } },
    'the season\'s end Continue': { btn:'#ce-go', restart:false, setup:page => page.evaluate(S0 => { const T = window.__tryline; T.store.setTier('full'); T.career.start({ ...S0, club:T.teams.CLUBS[3] }); const cr = T.career.get(), c = cr.season;
      const order = [1, 2, 3, 4, 5]; order.splice(0, 0, c.user); const rk = i => order.indexOf(i);
      c.results = c.fixtures.map(rd => rd.map(([h, a]) => (rk(h) < rk(a) ? { h, a, hs:20, as:0, ht:4, at:0 } : { h, a, hs:0, as:20, ht:0, at:4 }))); c.round = 5;
      for (const k in cr.skills) cr.skills[k] = 50; T.career.open(); }, START).then(() => wait(600)) },   // past the hold on the screen it opens, or the tap presses nothing at all (the review of 26 Dec 2026)
  };
  const read = page => page.evaluate(() => { const T = window.__tryline, c = T.career.get(), s = JSON.parse(localStorage.getItem('tryline.v1') || '{}');
    return JSON.stringify([[...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(), c && [c.name, c.year, c.phase, c.club && c.club.id], s.career ? [s.career.name, s.career.year, s.career.phase] : null, document.getElementById('ce-new').textContent]); });
  const open = async (w, h) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tryline.v1', JSON.stringify(s)); sessionStorage.setItem('seeded', '1'); } } catch (e) { /* blocked */ } }, SAVE);
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    return { ctx, page, errors };
  };
  const box = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); e.scrollIntoView({ block:'nearest' }); const r = e.getBoundingClientRect(); return { l:r.left, t:r.top, w:r.width, h:r.height }; }, sel);
  for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) for (const [name, F] of Object.entries(FLOWS)) for (const fx of [0.2, 0.5, 0.85]) {
    const kind = `${w}x${h} ${name} at ${Math.round(fx*100)}% across`, at = b => ({ x:b.l + b.w*fx, y:b.t + b.h/2 });
    let { ctx, page, errors } = await open(w, h); await F.setup(page); let p = at(await box(page, F.btn));
    ok(F.restart || (await box(page, '#ce-new')).h === 0, `${kind}: the Full Game's season's end has no Start New Career`);
    await page.touchscreen.tap(p.x, p.y); await wait(700); const one = await read(page); await ctx.close();
    ok(JSON.parse(one)[0] === (F.restart ? 's-career-end' : 's-career'), `${kind}: one tap goes on (${JSON.parse(one)[0]})`);
    for (const [how, n, gap] of [['a double tap 100ms apart', 2, 100], ['a mash of six taps 150ms apart', 6, 150]]) {
      ({ ctx, page, errors } = await open(w, h)); await F.setup(page); p = at(await box(page, F.btn));
      for (let i = 0; i < n; i++) { await page.touchscreen.tap(p.x, p.y); await wait(gap); }
      await wait(700 - gap); const got = await read(page);
      ok(got === one, `${kind}: ${how} does what one tap does (${got === one ? JSON.parse(one)[0] : one + ' -> ' + got})`);
      if (n === 6 && JSON.parse(one)[0] === 's-career-end' && F.restart) {   // the free first season's end: a pause, then Start New Career still takes two taps
        const b = await box(page, '#ce-new'), q = { x:b.l + b.w/2, y:b.t + b.h/2 };
        await page.touchscreen.tap(q.x, q.y); await wait(700); const armed = JSON.parse(await read(page));
        await page.touchscreen.tap(q.x, q.y); await wait(500); const gone = JSON.parse(await read(page));
        ok(/^Tap Again/.test(armed[3]) && armed[1] && gone[0] === 's-career-new', `${kind}: after a pause Start New Career asks again, then starts a new career (${armed[3]}; ${gone[0]})`);
      }
      ok(!errors.length, `${kind}: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
  }
}
/* 16b. (21 Dec 2026, the build 17 playtest, T1 and T2) One tap read twice across a screen change: Start Career, the home's Career box and
   full time's Continue each bring the dilemma card up where the button was, so the second tap of a quick double tap answered it (Train
   with Captain, stamina 34 to 36, saved), or Back to Menu took him home. At 844x390, 667x375 and 568x320, a real touch double tap 100ms
   apart, at a point on both the button and a button of the card that takes its place, changes nothing: his skills, Energy, Morale and Team
   Spirit, a story's answer, careerLast, the screen and the save. The same tap 500ms on answers. A mouse's double click is held too.
   Enter held on Start Career answers nothing, and Enter on a choice the moment the card is up answers it at once.
   The review of that fix (21 Dec 2026): a second press that goes down 100ms after the card and is lifted 400ms later (a finger resting, or a
   mouse held) is held too; and a controller mashed (a press every 100ms) answers nothing, while a press after a pause answers. */
async function tapThrough(browser, base, SAVE) {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const START = { name:'Sam', pos:'B', num:10, league:'sur', cat:'men', proMode:false };
  const FLOWS = {
    'Start Career': { btn:'#cn-go', setup:page => page.evaluate(() => { const T = window.__tryline, C = T.career; C.set(null); C.newOpen(); C.draft().club = T.teams.CLUBS[3]; document.getElementById('cn-name').value = 'Sam'; C.catPick(C.draft().cat === 'women' ? 1 : 0); }) },
    'the Career box': { btn:'#b-career', setup:page => page.evaluate(s => { const T = window.__tryline; T.career.start({ ...s, club:T.teams.CLUBS[3] }); T.debug.goHome(); }, START) },
    'full time\'s Continue': { btn:'#br-go', setup:async page => {
      await page.evaluate(s => { const T = window.__tryline, L = T.careerLife; T.career.start({ ...s, club:T.teams.CLUBS[3] }); T.career.open(); L.pick(0); L.settle(); T.career.play(); }, START);
      await wait(300); await page.evaluate(() => { const T = window.__tryline, M = T.kits.M(); M.score[0] = 14; M.score[1] = 7; M.tries[0] = 2; M.tries[1] = 1; T.clarity.finishMatch(); }); await wait(200);
    } },
  };
  const read = page => page.evaluate(() => { const T = window.__tryline, c = T.career.get(), l = T.career.last(), s = JSON.parse(localStorage.getItem('tryline.v1') || '{}');
    return JSON.stringify([c && c.skills, c && c.life, c && c.path && c.path.choice, l && l.kind, [...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(), s.career && s.career.life, s.career && s.career.skills]); });
  const open = async (w, h, touch) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { try { if (!sessionStorage.getItem('seeded')) { localStorage.setItem('tryline.v1', JSON.stringify(s)); sessionStorage.setItem('seeded', '1'); } } catch (e) { /* blocked */ } }, SAVE);
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    return { ctx, page, errors };
  };
  const box = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); e.scrollIntoView({ block:'nearest' }); const r = e.getBoundingClientRect(); return { l:r.left, t:r.top, w:r.width, h:r.height }; }, sel);
  const tap = (page, touch, p) => (touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y));
  for (const [w, h, touch] of [[844, 390, true], [667, 375, true], [568, 320, true], [844, 390, false]]) for (const [name, F] of Object.entries(FLOWS)) {
    const kind = `${w}x${h} ${touch ? 'touch' : 'mouse'} ${name}`;
    // where the card's buttons come up under the button: a dry run in a page of its own
    let { ctx, page, errors } = await open(w, h, touch); await F.setup(page);
    const b = await box(page, F.btn); await tap(page, touch, { x:b.l + b.w/2, y:b.t + b.h/2 }); await wait(500);
    const pt = await page.evaluate(b => { for (const sel of ['#cr-dilemma [data-o]', '#cr-ask-back']) for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const x = b.l + b.w*(i + 0.5)/9, y = b.t + b.h*(j + 0.5)/5, e = document.elementFromPoint(x, y); if (e && e.closest(sel)) return { x, y, on:sel }; } return null; }, b);
    await ctx.close();
    if (!pt) { console.log(`${kind}: none of the card's buttons comes up under the button at this size, nothing to tap through`); continue; }
    ({ ctx, page, errors } = await open(w, h, touch)); await F.setup(page); await box(page, F.btn);
    await tap(page, touch, pt); await wait(30); const before = await read(page);
    await wait(70); await tap(page, touch, pt); await wait(250);
    const mid = await read(page);
    const on = pt.on === '#cr-ask-back' ? 'Back to Menu' : 'a choice';
    ok(mid === before && JSON.parse(mid)[4] === 's-career' && JSON.parse(mid)[3] !== 'dilemma', `${kind}: a double tap 100ms apart, the second on ${on}, answers nothing on the card it opens, nor leaves it (${before === mid ? 'unchanged' : before + ' -> ' + mid})`);
    await wait(400); await tap(page, touch, pt); await wait(250);
    const after = JSON.parse(await read(page));
    ok(pt.on === '#cr-ask-back' ? after[4] === 's-home' : after[3] === 'dilemma', `${kind}: the same tap 500ms on counts (${on}: ${after[4]}, ${after[3]})`);
    ok(!errors.length, `${kind}: no page errors (${errors.join('; ')})`);
    await ctx.close();
    // a second press down 100ms after the first tap, lifted 400ms later
    ({ ctx, page, errors } = await open(w, h, touch)); await F.setup(page); await box(page, F.btn);
    await tap(page, touch, pt); await wait(30); const held0 = await read(page); await wait(70);
    if (touch) { const cdp = await ctx.newCDPSession(page); await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:pt.x, y:pt.y }] }); await wait(400); await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); }
    else { await page.mouse.move(pt.x, pt.y); await page.mouse.down(); await wait(400); await page.mouse.up(); }
    await wait(250); const held1 = await read(page);
    ok(held1 === held0, `${kind}: a second press down 100ms after the first and lifted 400ms later, on ${on}, is held too (${held0 === held1 ? 'unchanged' : held0 + ' -> ' + held1})`);
    await ctx.close();
  }
  // the keyboard: never held, and never presses through; a controller: its press held as a tap is, a mash for as long as it goes on
  for (const how of ['Enter', 'pad']) {
    const { ctx, page, errors } = await open(844, 390, false); await FLOWS['Start Career'].setup(page);
    if (how === 'Enter') { await page.focus('#cn-go'); await page.keyboard.down('Enter'); for (let i = 0; i < 4; i++) { await wait(35); await page.keyboard.down('Enter'); } await page.keyboard.up('Enter'); }
    else await page.evaluate(() => { const T = window.__tryline; T.home.ring(document.getElementById('cn-go')); T.navPress(0); T.navPress(0); });
    await wait(100);
    const held = await page.evaluate(() => ({ up:!document.getElementById('cr-ask').hidden, last:window.__tryline.career.last()?.kind || null }));
    ok(held.up && held.last !== 'dilemma', `${how === 'Enter' ? 'Enter held on Start Career (its repeats)' : 'a controller\'s second press after Start Career'}: the card is up, unanswered (${JSON.stringify(held)})`);
    if (how === 'Enter') { await page.evaluate(() => document.querySelector('#cr-dilemma .cr-opt').focus()); await page.keyboard.press('Enter'); await wait(60); }
    else {
      for (let i = 0; i < 6; i++) { await page.evaluate(() => window.__tryline.navPress(0)); await wait(100); }
      ok(await page.evaluate(() => !document.getElementById('cr-ask').hidden && window.__tryline.career.last()?.kind !== 'dilemma'), 'a controller mashed on the card, a press every 100ms for 600ms: nothing answered');
      await wait(500); await page.evaluate(() => window.__tryline.navPress(0)); await wait(60);
    }
    ok(await page.evaluate(() => window.__tryline.career.last()?.kind === 'dilemma'), how === 'Enter' ? 'Enter on a choice the moment the card is up answers it at once' : 'and a press after a pause answers it')
    ok(!errors.length, `${how}: no page errors (${errors.join('; ')})`);
    await ctx.close();
  }
  // (21 Dec 2026, the review of the hold) a click inside the hold, then the keyboard: the pointer's press was still read as Tab and Enter's,
  // seconds later, so every key press on the card or the hub was held until the next tap. The keyboard is never held: Enter 1.5s on counts
  const HUB = { btn:'#b-career', setup:page => page.evaluate(s => { const T = window.__tryline, L = T.careerLife; T.career.start({ ...s, club:T.teams.CLUBS[3] }); T.career.open(); L.pick(0); L.settle(); T.debug.goHome(); }, START) };
  for (const [name, F, key, done] of [['the dilemma card (Start Career)', FLOWS['Start Career'], '#cr-dilemma .cr-opt', 'l === "dilemma"'], ['the Career hub (the Career box)', HUB, '#cr-back', 'on === "s-home"']]) {
    const { ctx, page, errors } = await open(844, 390, false); await F.setup(page);
    const b = await box(page, F.btn), p = { x:b.l + b.w/2, y:b.t + b.h/2 };
    await page.mouse.click(p.x, p.y); await wait(100); await page.mouse.click(p.x, p.y);   // a double click: its second inside the hold
    await wait(1500);
    let found = false;
    for (let i = 0; i < 30 && !found; i++) { await page.keyboard.press('Tab'); found = await page.evaluate(k => !!document.activeElement && document.activeElement.matches(k), key); }
    await page.keyboard.press('Enter'); await wait(150);
    const got = await page.evaluate(d => { const l = window.__tryline.career.last()?.kind || null, on = [...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(); return { l, on, done:new Function('l', 'on', 'return ' + d)(l, on) }; }, done);
    ok(found && got.done, `${name}: a click inside the hold, then Tab and Enter 1.5s on: Enter counts (Tab reached ${key}: ${found}; ${JSON.stringify(got)})`);
    ok(!errors.length, `${name}, the keyboard after a click: no page errors (${errors.join('; ')})`);
    await ctx.close();
  }  // (21 Dec 2026, the review of the keyboard fix) a tap inside the hold was still read as the press of whatever clicked next, if not a key:
  // a controller's B, Android's Back and a click with neither a pointer nor a key (a screen reader's) were held for good, seconds on. A press
  // is now only its own click's, and B and Android's Back are a controller's presses: held the moment the card is up, counted 1.5s on
  for (const [name, F, act, done] of [
    ['the dilemma card, a controller\'s B', FLOWS['Start Career'], 'window.__tryline.navBack(0)', 'on === "s-home"'],
    ['the dilemma card, Android\'s Back', FLOWS['Start Career'], 'window.__tryline.native.back()', 'on === "s-home"'],
    ['the dilemma card, a click with neither a pointer nor a key on a choice', FLOWS['Start Career'], 'document.querySelector("#cr-dilemma .cr-opt").click()', 'l === "dilemma"'],
    ['the Career hub, a controller\'s B', HUB, 'window.__tryline.navBack(0)', 'on === "s-home"'],
  ]) {
    const { ctx, page, errors } = await open(844, 390, true); await F.setup(page);
    const b = await box(page, F.btn), p = { x:b.l + b.w/2, y:b.t + b.h/2 };
    await page.touchscreen.tap(p.x, p.y); await wait(100); await page.touchscreen.tap(p.x, p.y);   // a double tap: its second inside the hold
    await wait(1500);
    const got = await page.evaluate(([a, d]) => { new Function(a)(); const l = window.__tryline.career.last()?.kind || null, on = [...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(); return { l, on, done:new Function('l', 'on', 'return ' + d)(l, on) }; }, [act, done]);
    ok(got.done, `${name}: a double tap, its second inside the hold, then 1.5s on: it counts (${JSON.stringify(got)})`);
    ok(!errors.length, `${name}, after a tap: no page errors (${errors.join('; ')})`);
    await ctx.close();
  }
  // a key tapped while a finger rests on a choice (down 100ms after the card, Shift 150ms on, lifted at 600ms): the press is still held
  for (const touch of [true, false]) {
    const { ctx, page, errors } = await open(844, 390, touch); await FLOWS['Start Career'].setup(page);
    await page.evaluate(() => document.getElementById('cn-go').click()); await wait(100);
    const q = await page.evaluate(() => { const r = document.querySelector('#cr-dilemma .cr-opt').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
    if (touch) { const cdp = await ctx.newCDPSession(page); await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:q.x, y:q.y }] }); await wait(150); await page.keyboard.down('Shift'); await page.keyboard.up('Shift'); await wait(350); await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); }
    else { await page.mouse.move(q.x, q.y); await page.mouse.down(); await wait(150); await page.keyboard.down('Shift'); await page.keyboard.up('Shift'); await wait(350); await page.mouse.up(); }
    await wait(150);
    const got = await page.evaluate(() => ({ l:window.__tryline.career.last()?.kind || null, card:!document.getElementById('cr-ask').hidden }));
    ok(got.l !== 'dilemma' && got.card, `${touch ? 'a finger' : 'a mouse button'} down on a choice 100ms after the card, Shift tapped while it rests, lifted at 600ms: held (${JSON.stringify(got)})`);
    ok(!errors.length, `a key while ${touch ? 'a finger' : 'a mouse button'} rests: no page errors (${errors.join('; ')})`);
    await ctx.close();
  }
  for (const [name, act] of [['a controller\'s B', 'window.__tryline.navBack(0)'], ['Android\'s Back', 'window.__tryline.native.back()']]) {
    const { ctx, page, errors } = await open(844, 390, false); await FLOWS['Start Career'].setup(page);
    await page.evaluate(() => { const T = window.__tryline; T.home.ring(document.getElementById('cn-go')); T.navPress(0); });   // Start Career with a controller
    const at = () => page.evaluate(() => { const on = [...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(); return on + (on === 's-career' && !document.getElementById('cr-ask').hidden ? ' card' : ''); });
    await wait(100); await page.evaluate(a => new Function(a)(), act); const held = await at();
    await wait(550); await page.evaluate(a => new Function(a)(), act); const then = await at();
    ok(held === 's-career card' && then === 's-home', `${name} 100ms after the card comes up is held, as A is; 550ms on it goes to the menu (${held}; ${then})`);
    ok(!errors.length, `${name} on the card: no page errors (${errors.join('; ')})`);
    await ctx.close();
  }
}

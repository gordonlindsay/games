// Match fingerprints use the 1.11 engine (647cfa1). Older revision labels describe the switch settings. See CHECKS.md.
// The edge (src/edge.js; README.md, Easy): who has it, each lever's size, the Line Break (once a carry, a won Get Past close-up's own
// call included, its window, its call, its sound, its heat and the On Fire banner it lights, its hit-stop and the youngest's none, the
// cover's lag), On Fire's Easy numbers and the meter, and EDGE off drawing exactly as 90353c3, the build before it, with AI v AI, the
// demo, a tool's balance match, Normal, Hard and Two Player never moving at all.
// node tools/edge.mjs           (SEED=17 unless set; VERBOSE=1 lists every check)
// node tools/edge.mjs --pins    prints this build's fingerprints with EDGE off; GAME=<90353c3>/index.html node tools/edge.mjs --pins pinned BASE
process.env.SEED ??= '17';
import { unwrapped } from './source.mjs';
const { T, flickInputs, reseed, rndCalls, bot, LOCAL_ON, RERATE, LOCAL_CHILD, rerateProofs } = await import('./harness.mjs');
flickInputs();   // its pins are older than the runner's moves (MOVES.run, 24 Dec 2026)
const { LB, PROFILES, casualStep } = await import('./bot.mjs');   // the casual adult, and the Line Break rule bot.mjs watches from outside
const X = T.teams, D = T.debug, E = T.edge, C = T.career, STEP = T.STEP, M = () => T.M, $ = id => document.getElementById(id);
let passed = 0, failed = 0, group = '';
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', group + ':', msg); };
const begin = name => { group = name; }, done = name => console.log(`${name.padEnd(30)} ${failed ? 'FAIL so far ' + failed : 'ok'} (${passed} passed)`);
const json = v => JSON.stringify(v), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
const said = []; document.createTextNode = t => { said.push(String(t)); return {}; };   // every banner the game says
const made = [], mk = document.createElement; document.createElement = t => { const e = mk(t); made.push(e); return e; };   // and its parts: a banner's grade is a span over it
const heard = []; globalThis.__sfxSpy = k => { heard.push(k); };                         // every sound it asks for
const settings = D.settings();
const levelOf0 = () => T.sides.levelOf(0);   // the level your side plays at
const ready = (diff = 0) => { settings.played = 99; settings.diff = diff; settings.kids = false; settings.half = 0; };   // no gentler start, 2-minute halves

/* 0. EDGE off: the build before it, draw for draw. SAME never moves, edge or no edge: AI v AI on Easy, the demo, a tool's balance match
   on Easy (no arcade), an arcade match the bot plays on Normal and on Hard, Two Player on Easy, and their random draws. EASY moves on
   purpose: an arcade Quick Match on Easy and a Kids match at its ceiling, each the bot's; with EDGE off both play as 90353c3. */
// Re-pinned 20 Dec 2026 for Easy's arrow on the posts (src/goal-kicks.js makeGoal and aimAt, kickBot reading the path): the Easy and Two Player Easy entries moved, every other entry held; EASY_AIM=preset gives every old pin back exactly
// Re-pinned again 20 Dec 2026 for Easy's with-ball sprint, x1.06 to x1.03 (SPRINT.mulBall[0], src/duels.js; Kids keeps x1.06, SPRINT.kidsBall): every entry
// with a person carrying on Easy moved, the rest held; SPRINT='{"mulBall":[1.06,1.06,1.05]}' gives the arrow's pins above back exactly
// Re-pinned again 20 Dec 2026 for the review's fix to kickBot's path reader (tools/harness.mjs readPath: he reads the end dot at the band of
// each aim he tries, as the game redraws it): SAME's balance match on Easy and, in some worlds, its Two Player match on Easy moved, the rest held; PATH_READ=aim0 gives the sprint's pins above back exactly
// Re-pinned again 20 Dec 2026 for the sprint review's fix (a CPU side's carrier keeps the old with-ball burst, SPRINT.cpuBall, src/duels.js,
// so the trim to x1.03 is yours alone): SAME's AI v AI match on Easy is back to 1ru8ljp, its pin before the trim, the rest held; SPRINT='{"cpuBall":[1.03,1.06,1.05]}' gives the path reader's pins above back exactly
// Re-pinned again 20 Dec 2026 for Easy's sprint Fends (the owner: "Also weaken sprint fends"; CONTACT.fend.easy, src/duels.js and src/contact.js: a tackle
// your carrier breaks at a sprint on Easy is a Fend only by the power-and-margin rule, otherwise a 0.35s stumble at x0.6): SAME's Two Player match on Easy in every world, SAME's count of draws in most and, in some, EASY's arcade match on Easy (in R_SHIPS its count too) moved; AI v AI, the demo, the balance match, the Normal and Hard arcade matches and the Kids match held; CONTACT='{"fend":{"easy":null}}' gives the pins before it back exactly
const BASE = { same:'1td6t9w i8y4se 17sczbc jkle55 1mvyoyy jxexhx 1lvxxwm', easy:'9a220a w96fnz 1yihzdv' };   // GAME=<90353c3>/index.html node tools/edge.mjs --pins
const ON = 'kmtt7e 9j4x2j amg2gt';   // EASY with the edge as README.md gives it (2026-11-10, re-pinned the same day for the review: the Line Break's window widening ahead, a won Get Past as the carry's Line Break): re-pin only from a change to the edge, on purpose
const play = (seed, a, b, o, two) => { reseed(seed); T.newMatch(a, b, { halfLen:60, headless:true, humans:two ? [true, true] : [true, false], ...o }); let n = 0; while (!M().over && n < 200000) { bot(0); if (two) bot(1); T.update(STEP); n++; } return json([M().score, M().tries, M().stats, n]); };
function pins() {
  const same = [], easy = [], r0 = rndCalls();
  reseed(71); same.push(json(T.simulate(2, 60, 0).map(r => [r.teams, r.score, r.tries, r.stats, r.steps])));
  reseed(72); T.newMatch(X.NATIONS[2], X.NATIONS[1], { halfLen:1e9, diff:1, auto:true, demo:true });
  for (let i = 0; i < 2400; i++) T.update(STEP);
  same.push(json([M().score, M().stats, M().players.map(p => [p.x.toFixed(5), p.y.toFixed(5)])]));
  same.push(play(73, X.CLUBS[0], X.CLUBS[1], { diff:0, duels:'live' }));
  same.push(play(74, X.NATIONS[0], X.NATIONS[3], { diff:1, duels:'live', arcade:true }));
  same.push(play(75, X.NATIONS[1], X.NATIONS[4], { diff:2, duels:'live', arcade:true }));
  same.push(play(76, X.CLUBS[0], X.CLUBS[11], { duels:'off', arcade:true, levels:[0, 0] }, true));
  same.push(String(rndCalls() - r0));
  const r1 = rndCalls();
  easy.push(play(77, X.NATIONS[0], X.NATIONS[3], { diff:0, duels:'live', arcade:true }));
  easy.push(play(78, X.CLUBS[0], X.CLUBS[11], { diff:0, duels:'live', arcade:true, kids:true, kidsR:1 }));
  easy.push(String(rndCalls() - r1));
  return { same:same.map(fnv).join(' '), easy:easy.map(fnv).join(' ') };
}
/* The knock-ons (KNOCK, src/knock.js, 2026-11-11) act everywhere, so they move SAME and EASY both. The edge's own proof runs with them
   off (20cbcaf exactly, so BASE and ON stand as the edge pinned them); WITH_KNOCK is both on, as the game shipped at b4a25d5. */
const KN = T.knock && T.knock.KNOCK, CL = T.calls && T.calls.CALLS, CS = T.chase && T.chase.CHASE, CL0 = !!(CL && CL.on), CS0 = !!(CS && CS.on);
const WITH_KNOCK = { same:'zoqcfg i8y4se 134ioa0 13kfyyk ce96ef t2rozz 1y1h7cz', easy:'p2uozz h81jgb amg2gt' };   // the knock-ons on, the calls and the chase off, as b4a25d5 shipped: re-pin only from a change to the edge or the knock-ons, on purpose
/* The possession calls and the interception rules (CALLS, src/calls.js, 2026-11-13) and the kick chase (CHASE, src/chase.js, 2026-11-13) act
   everywhere too. Every run above is with both off (b4a25d5 exactly, so BASE, ON and WITH_KNOCK stand as pinned). WITH_CALLS is the knock-ons
   and the calls on with the chase off (wt/calls' pin, a032b3a); WITH_CHASE the knock-ons and the chase on with the calls off (wt/chase's pin,
   fc90ec0; at its react 0, pace alone, the owner's choice: CHASE='{"react":0.2}' gives 98e11c8's 1sans4x ishkxt 6s5dj3 ievgu1 1vdlusf
   1kqx1dl d5aae / 10a08ta 3aqbkz iw62m6); SHIPS the game as it ships at 1.6, all four on (2026-11-14). Re-pin only from a change to the
   edge, the knock-ons, the calls or the chase, on purpose */
const WITH_CALLS = { same:'1ru8ljp 19l7k0m 1krul94 1bj5ipc g42236 1639g7h 1m278d0', easy:'dt20gx vibvnm 1orcqpb' };
const WITH_CHASE = { same:'zoqcfg i8y4se 134ioa0 13kfyyk ce96ef t2rozz 1y1h7cz', easy:'p2uozz h81jgb amg2gt' };
const SHIPS = { same:'1ru8ljp 19l7k0m 1krul94 1bj5ipc g42236 1639g7h 1m278d0', easy:'dt20gx vibvnm 1orcqpb' };
/* The owner's rerating (LOCAL, 14 Nov 2026: "rerate the lower clubs - farnham shouldnt be as high as they are"): Farnham, Haslemere and
   Wimbledon, a step down, play three of these matches, so every pin above moves with it. In that world the chain is checked in children:
   with LOCAL off (1.6) and with the rerating off (8089294) this build gives BASE, ON and SHIPS exactly, and LOCAL off every pin above as it
   did (rerateProofs). Here the edge's own claims are checked again (EDGE on leaves SAME where EDGE off has it, and moves EASY) and the
   world's own pins are R_BASE, R_ON and R_SHIPS. */
const R_BASE = { same:'1td6t9w i8y4se 1gmcg4l jkle55 1mvyoyy b49mga 1ig98ue', easy:'9a220a 2ljohb b797m5' }, R_ON = 'kmtt7e 2ljohb 18e5sfj';
const R_SHIPS = { same:'1ru8ljp 19l7k0m 7g7mdf 1lc3cca cm2xu9 m5stle 105dncx', easy:'13y46aw 1buhxl6 1dw9x4t' };   // re-pinned 19 Dec 2026 for a won Get Past's hand-back (MOVES.past: just past the tackler, the burst built over 0.5s): the tool's balance match, the Hard arcade match, the Easy match and the count of draws moved; AI v AI, the demo, the Normal arcade match, Two Player and the Kids match did not (were same:'1ru8ljp 19l7k0m 1e69ei4 1lc3cca 1ijdt4o 1thzi6w 11b8fdc', easy:'7nbk3s 1buhxl6 18btl5s'); MOVES='{"past":{"on":false}}' gives the old pins back. Before that, re-pinned 19 Dec 2026 for the ruck's Use It (RUCKPICK.wide 4/3/2, useIt): the tool's balance match, the Normal and Hard arcade matches, Two Player and the Easy match moved, and the count of draws with them; AI v AI, the demo and the Kids match did not (were same:'1ru8ljp 19l7k0m 1lfenv2 1b0t19u 1yfw5ti 3mgif9 xx8etv', easy:'1czisr4 1buhxl6 1eckp2b'); RUCKPICK='{"wide":[5,4,3],"useIt":0}' gives the old pins back. Before that, re-pinned at the ruck picker (1.10.1, RUCKPICK, src/duels.js), and again at its fourth cut (19 Nov: the picker shielded from opponents' shoves while the ruck is down, and the ball no longer held for a man a shove nudged just out of the box): the tool's balance match and the arcade matches, where the bot plays your side's rucks, moved; AI v AI, the demo, Two Player and the Kids matches did not (the Easy match did not either until the ball was held at the base for the picker, 1.10.1's third cut, which moved it too). With RUCKPICK off this build gives R_SHIPS_RUCK, 8fb3bc0's pin, exactly (checked below); BASE, ON and the older pins are builds before it, so they are checked with it off Re-pinned again 20 Dec 2026 for the review of PR 64 (MOVES.past.fwd: a slanting run is taken on past the tackler): was easy '1bnci5d 1buhxl6 1k6lt4n' (the Easy match moved; nothing else); MOVES='{"past":{"fwd":false}}' gives that back.
const R_SHIPS_RUCK = { same:'1ru8ljp 19l7k0m 11l2mn2 1bj5ipc g42236 76u5j7 oax0dv', easy:'dt20gx 175bo9x 1v61c96' };   // 8fb3bc0 (1.10)
const line = (off, on, ships) => [off.same, off.easy, on.easy, ships.same, ships.easy].join(' / ');
if (process.argv.includes('--pins')) {
  if (E) E.EDGE.on = false; if (KN) KN.on = false; if (CL) CL.on = false; if (CS) CS.on = false;
  const p = pins(); console.log(`same:'${p.same}', easy:'${p.easy}'`); process.exit(0);
}
begin('0 EDGE off is 90353c3');
const SP = T.space && T.space.SPACE, SP0 = !!(SP && SP.on); if (SP) SP.on = false;   // Adults' moment on the ball (src/space.js, 2026-12-16) came after every build pinned here, so this section runs with it off; tools/space.mjs pins it on
const PL = T.contact.PASS_LEN, PL0 = !!(PL && PL.on); if (PL) PL.on = false;   // the hold setting the pass's length (PASS_LEN, src/passing.js, 2026-12-19) came after them too: off for this section; tools/pass-length.mjs pins it on
const GP = T.contact.MOVES.past, GP0 = !!GP.on; GP.on = false;   // a won Get Past's hand-back (MOVES.past, src/duels.js, 2026-12-19) came after them too: off for this section but the pin as the game ships; section 3 checks it on
if (LOCAL_ON) {
  const RP = T.contact.RUCKPICK, RP0 = !!(RP && RP.on);   // the ruck picker (1.10.1): off for every build before it, as in the children (offRun)
  if (KN) KN.on = false; if (CL) CL.on = false; if (CS) CS.on = false; if (RP) RP.on = false;
  E.EDGE.on = false; const off = pins(); E.EDGE.on = true; const on = pins();
  // The original Kids match ends identically with the switch on and off.
  // Keep both results pinned and require the effect in two additional matches.
  if (RERATE && !LOCAL_CHILD) {
    const kidsRuns = enabled => {
      E.EDGE.on = enabled;
      return [101, 102].map(seed => fnv(play(seed, X.CLUBS[0], X.CLUBS[11],
        { diff:0, duels:'live', arcade:true, kids:true, kidsR:1 }))).join(' ');
    };
    const kidsOff = kidsRuns(false), kidsOn = kidsRuns(true);
    ok(kidsOff === 'o95s9y 1ocyp8k' && kidsOn === 'tn7hxu 1s4r2j3', `Kids at the ceiling, seeds 101 and 102, off and on (${kidsOff} / ${kidsOn})`);
    ok(kidsOn.split(' ').every((h, i) => h !== kidsOff.split(' ')[i]), 'the switch changes both additional Kids matches');
  }
  if (KN) KN.on = true; if (CL) CL.on = CL0; if (CS) CS.on = CS0; const ships0 = pins();
  if (RP) RP.on = RP0; GP.on = GP0; const ships = RP0 || GP0 ? pins() : ships0;
  if (RERATE && RP0) ok(ships0.same === R_SHIPS_RUCK.same && ships0.easy === R_SHIPS_RUCK.easy, `with the ruck picker as 1.10 (RUCKPICK off), as 8fb3bc0 (${ships0.same} / ${ships0.easy}, pinned ${R_SHIPS_RUCK.same} / ${R_SHIPS_RUCK.easy})`);
  if (LOCAL_CHILD) { console.log(line(off, on, ships)); process.exit(failed ? 1 : 0); }   // the rerating off child (rerateProofs): 8089294's pins
  await rerateProofs(new URL(import.meta.url), line(BASE, { easy:ON }, SHIPS), ok);
  const b = RERATE ? [R_BASE, R_ON, R_SHIPS] : [BASE, ON, SHIPS];
  ok(off.same === b[0].same && off.easy === b[0].easy && on.same === off.same, `EDGE off (and the knock-ons, the possession calls and the kick chase), and EDGE on leaves AI v AI, the demo, a tool's balance match on Easy, Normal and Hard arcade matches and Two Player on Easy where it has them (${off.same} / ${off.easy}, pinned ${b[0].same} / ${b[0].easy})`);
  ok(on.easy.split(' ')[0] !== off.easy.split(' ')[0] && on.easy === b[1], `EDGE changes the Easy match and both original matches remain pinned (${on.easy}, pinned ${b[1]})`);
  ok(ships.same === b[2].same && ships.easy === b[2].easy, `and with the knock-ons, the possession calls and the kick chase, as the game ships (${ships.same} / ${ships.easy}, pinned ${b[2].same} / ${b[2].easy})`);
} else {
  if (KN) KN.on = false; if (CL) CL.on = false; if (CS) CS.on = false;
  E.EDGE.on = false; const off = pins(); E.EDGE.on = true; const on = pins();
  if (KN) KN.on = true;
  ok(off.same === BASE.same && off.easy === BASE.easy, `EDGE off (and the knock-ons, the possession calls and the kick chase): every match plays as 90353c3, with the same draws (${off.same} / ${off.easy}, pinned ${BASE.same} / ${BASE.easy})`);
  ok(on.same === BASE.same, `EDGE on: AI v AI, the demo, a tool's balance match on Easy, Normal and Hard arcade matches and Two Player on Easy do not move at all (${on.same})`);
  ok(on.easy.split(' ').slice(0, 2).every((h, i) => h !== BASE.easy.split(' ')[i]), `EDGE on moves the Easy Quick Match and the Kids match, on purpose (${on.easy})`);
  ok(on.easy === ON, `and plays them as pinned with the edge (${on.easy}, pinned ${ON})`);
  const both = pins();
  ok(both.same === WITH_KNOCK.same && both.easy === WITH_KNOCK.easy, `with the knock-ons too, the possession calls and the kick chase off as b4a25d5 (${both.same} / ${both.easy}, pinned ${WITH_KNOCK.same} / ${WITH_KNOCK.easy})`);
  if (CL) CL.on = true; const calls = pins();
  if (CL) CL.on = false; if (CS) CS.on = true; const chase = pins();
  if (CL) CL.on = CL0; if (CS) CS.on = CS0; const ships = pins();
  ok(calls.same === WITH_CALLS.same && calls.easy === WITH_CALLS.easy, `and with the possession calls, the kick chase off, as wt/calls (a032b3a) (${calls.same} / ${calls.easy}, pinned ${WITH_CALLS.same} / ${WITH_CALLS.easy})`);
  ok(chase.same === WITH_CHASE.same && chase.easy === WITH_CHASE.easy, `and with the kick chase, the possession calls off, as wt/chase (fc90ec0) (${chase.same} / ${chase.easy}, pinned ${WITH_CHASE.same} / ${WITH_CHASE.easy})`);
  ok(ships.same === SHIPS.same && ships.easy === SHIPS.easy, `and with the possession calls and the kick chase both, as the game ships (${ships.same} / ${ships.easy}, pinned ${SHIPS.same} / ${SHIPS.easy})`);
  if (LOCAL_CHILD) { console.log(line(off, on, ships)); process.exit(failed ? 1 : 0); }   // the LOCAL off child (rerateProofs): 1.6's pins, the chain checked above
}
if (SP) SP.on = SP0;
if (PL) PL.on = PL0;
GP.on = GP0;
done('0 EDGE off is 90353c3');

/* 1. Who has it */
begin('1 who');
{
  const one = o => { T.newMatch(X.NATIONS[0], X.NATIONS[1], { halfLen:60, headless:true, humans:[true, false], duels:'off', ...o }); return [E.on(0), E.on(1)]; };
  ok(json(one({ diff:0, arcade:true })) === '[true,false]', 'a match you play on Easy: your side has it, the CPU does not');
  ok(json(one({ diff:0, arcade:true, humans:[false, true] })) === '[false,true]', 'and as the away side, the same');
  ok(json(one({ diff:0, arcade:true, kids:true })) === '[true,false]' && M().kids, 'Kids (on Easy) has it');
  ok(json(one({ diff:1, arcade:true })) === '[false,false]', 'not Normal');
  ok(json(one({ diff:2, arcade:true })) === '[false,false]', 'not Hard');
  ok(json(one({ diff:0 })) === '[false,false]', 'not a tool\'s balance match (never arcade)');
  ok(json(one({ diff:0, arcade:true, humans:[true, true], levels:[0, 0] })) === '[false,false]', 'not Two Player, on Easy for both');
  T.newMatch(0, 1, { halfLen:60, diff:0, auto:true, headless:true, arcade:true }); ok(!E.on(0) && !E.on(1), 'not AI v AI, even asked for arcade');
  T.newMatch(0, 1, { halfLen:1e9, diff:0, auto:true, demo:true }); ok(!E.on(0) && !E.on(1), 'not the demo');
  ready(0);
  const drillsOn = T.drills.DRILL_IDS.filter(id => { T.practice.start(id); const on = !!(M() && (E.on(0) || E.on(1))); T.practice.leave(); return on; });
  ok(drillsOn.length === 0, `not the drills (none of ${T.drills.DRILL_IDS.length}${drillsOn.length ? ': ' + drillsOn.join(', ') : ''})`);
  E.EDGE.on = false; one({ diff:0, arcade:true }); ok(!E.on(0), 'EDGE.on false: nobody'); E.EDGE.on = true;
  // through the real paths
  ready(0); D.startMatch(X.CLUBS[0], X.CLUBS[1], false); ok(M().arcade && E.on(0) && !E.on(1), 'Quick Match on Easy'); D.exitMatch();
  ready(0); D.startMatch(X.NATIONS[0], X.NATIONS[1], true); ok(M().champ && E.on(0), 'Championship on Easy'); D.exitMatch();
  ready(1); D.startMatch(X.CLUBS[0], X.CLUBS[1], false); ok(!E.on(0), 'Quick Match on Normal: not'); D.exitMatch();
  ready(0); settings.kids = true; D.startMatch(X.CLUBS[0], X.CLUBS[1], false); ok(M().kids && E.on(0), 'Kids'); D.exitMatch(); settings.kids = false;
  ready(0); D.startMatch(X.CLUBS[0], X.CLUBS[1], false, { two:true, levels:[0, 0] }); ok(M().two && !E.on(0) && !E.on(1), 'Two Player on Easy: not'); D.exitMatch();
  ready(0); C.set(C.create({ pos:'B', num:5, club:X.CLUBS[0] })); C.play();
  ok(M().career && !M().careerPro && E.on(0) && M().players.filter(p => p.team === 0).every(p => E.man(p)), 'Career on Easy, Whole Team: every man of yours');
  D.exitMatch();
  ready(0); C.set(C.create({ pos:'B', num:5, club:X.CLUBS[0], proMode:true })); C.play();
  ok(M().careerPro && E.on(0) && E.man(M().careerP) && M().players.filter(p => p.team === 0 && p !== M().careerP).every(p => !E.man(p)), 'Pro Mode on Easy: his own player, never a teammate the computer runs');
  D.exitMatch(); C.set(null);
  // Head Coach v2 (the owner, 21 Dec 2026: "Off in Head Coach"): a played Head Coach Test on Easy has no edge, the chosen difficulty kept;
  // a Quick Match on Easy straight after it still has it
  ready(0); const HC = T.coach; HC.start({ nat:'ENG', cat:'men', seed:5 }); HC.announce();
  ok(HC.play() && M().hc && M().arcade && levelOf0() === 0 && !E.on(0) && !E.on(1) && M().players.every(p => !E.man(p)), 'a Head Coach Test on Easy: no edge, on Easy still');
  D.exitMatch(); HC.end();
  ready(0); D.startMatch(X.CLUBS[0], X.CLUBS[1], false); ok(M().arcade && !M().hc && E.on(0), 'and a Quick Match on Easy after it: the edge'); D.exitMatch();
  // Kids keep the help in Head Coach too (the owner, 21 Dec 2026: "Kids keep the help")
  { const st = D.settings(), was = [st.kids, st.diff]; st.kids = true; st.diff = 0;
    HC.start({ nat:'ENG', cat:'men', seed:6 }); HC.announce();
    ok(HC.play() && M().hc && T.kids.kidsLevel() !== false && E.on(0) && !E.on(1), 'a Head Coach Test on Kids: the edge kept');
    D.exitMatch(); HC.end(); st.kids = was[0]; st.diff = was[1]; }
  ready(1);
}
done('1 who');

/* 2. Each lever, and its size */
begin('2 levers');
{
  const V = E.EDGE;
  ok(json([V.pace, V.hold, V.step, V.bite, V.lag, V.fire, V.brk]) === json([1, 1, 1, 0, 0.3, { need:2, secs:15, pts:{ hit:1, turnover:1, try:1, line:1 } }, { lane:15, cone:1, clear:3, fwd:2.5, line:5, stop:110 }]),
    `the table as README.md gives it (${json(V)})`);
  ok(Object.keys(LB).every(k => LB[k] === V.brk[k]) && Object.keys(LB).length === 5, `tools/bot.mjs watches the Line Break by the same rule (${json(LB)})`);
  const scene = (o = {}) => { T.newMatch(X.CLUBS[0], X.CLUBS[0], { halfLen:600, headless:true, humans:[true, false], duels:'off', diff:0, arcade:true, ...o }); M().phase = 'play'; M().set = null; return M(); };
  const give = p => { const b = M().ball; b.state = 'held'; b.carrier = p; b.f = null; p.hold = 1; };
  // pace
  let m = scene(); const you = m.players[3], cpu = m.players[10];
  let s0 = E.maxSpeed(you); give(you); let s1 = E.maxSpeed(you);
  ok(near(s1/s0, V.pace), `your carrier on Easy: ${V.pace}x his pace with the ball (${(s1/s0).toFixed(4)})`);
  s0 = E.maxSpeed(cpu); give(cpu); s1 = E.maxSpeed(cpu);
  ok(near(s1/s0, 1), 'the CPU\'s carrier: unchanged');
  m = scene({ diff:1 }); s0 = E.maxSpeed(m.players[3]); give(m.players[3]); ok(near(E.maxSpeed(m.players[3])/s0, 1), 'Normal: unchanged');
  // the hold
  m = scene(); const q = m.players[10], c = m.players[3];
  q.x = c.x + 2; q.y = c.y; c.side = -1;
  const pOn = E.tackleChance(q, c, 'ai'); V.on = false; const pOff = E.tackleChance(q, c, 'ai'); V.on = true;
  ok(near(pOn/pOff, V.hold), `the CPU's tackle on your carrier holds ${V.hold} of the times it did (${pOff.toFixed(3)} to ${pOn.toFixed(3)})`);
  c.side = 0.2;
  const sOn = E.tackleChance(q, c, 'ai'); V.on = false; const sOff = E.tackleChance(q, c, 'ai'); V.on = true;
  ok(near(sOn/sOff, V.hold*V.step), `a Side Step: ${V.step}x its odds on top (${sOff.toFixed(3)} to ${sOn.toFixed(3)}, MOVES.step.odds ${T.contact.MOVES.step.odds})`);
  c.side = -1;
  const mine = E.tackleChance(c, q, 'contact'); V.on = false; const mine0 = E.tackleChance(c, q, 'contact'); V.on = true;
  ok(near(mine, mine0) && near(E.tackleChance(m.players[4], q, 'ai'), (V.on = false, E.tackleChance(m.players[4], q, 'ai'))), 'your own tackles, and your AI men\'s on their carrier: unchanged'); V.on = true;
  // the Dummy, bought 0.9 + bite of the time from your carrier (the same one draw either way)
  const buy = on => { V.on = on; let sold = 0, r0 = rndCalls(); for (let i = 0; i < 4000; i++) { m = scene(); const cc = m.players[3], r = m.players[4], d1 = m.players[10]; cc.x = 60; cc.y = 35; r.x = 57; r.y = 41; d1.x = 64; d1.y = 35; for (const p of m.players) if (p !== cc && p !== r && p !== d1) { p.x = p.team ? 110 : 12; p.y = 5 + p.n*8; } give(cc); const s = m.stats.sold0 || 0; E.dummyPass(cc, r); if ((m.stats.sold0 || 0) > s) sold++; } V.on = true; return [sold/4000, rndCalls() - r0]; };
  reseed(9001); const [bOn, nOn] = buy(true); reseed(9001); const [bOff, nOff] = buy(false);
  ok(near(bOn, T.contact.MOVES.dummy.bite[0] + V.bite, 0.012) && near(bOff, T.contact.MOVES.dummy.bite[0], 0.012), `a Dummy from your carrier is bought ${(100*bOn).toFixed(1)}% of the time, ${(100*bOff).toFixed(1)}% without the edge (Easy ${T.contact.MOVES.dummy.bite[0]} + ${V.bite})`);
  ok(nOn === nOff, `and with the same draws (${nOn}, ${nOff})`);
  // On Fire: sooner and longer for your side; the CPU's as it was
  m = scene();
  E.heat(0, 'hit'); ok(!E.onFire(0) && m.fire[0].heat === 1, 'one good moment: not yet');
  E.heat(0, 'turnover'); ok(E.onFire(0) && near(m.fire[0].t, V.fire.secs*T.stamina.staminaLasts(0)), `two unanswered light your side, for ${V.fire.secs} match seconds by its Stamina (${m.fire[0].t})`);
  m = scene(); E.heat(0, 'try'); ok(!E.onFire(0) && m.fire[0].heat === 1, 'a try is one moment, not two: on its own it does not light it');
  E.heat(0, 'line'); ok(E.onFire(0), 'a try and a Line Break do');
  m = scene(); E.heat(0, 'hit'); E.heat(1, 'break'); ok(m.fire[0].heat === 0, 'the CPU\'s broken tackle still breaks your run');
  E.heat(0, 'break'); ok(m.fire[0].heat === 0, 'and your broken tackle still builds nothing');
  E.heat(1, 'hit'); E.heat(1, 'hit'); ok(!E.onFire(1) && m.fire[1].heat === 2, 'the CPU still needs three');
  E.heat(1, 'hit'); ok(E.onFire(1) && near(m.fire[1].t, T.arcade.ARCADE.fire.secs*T.stamina.staminaLasts(1)), 'and burns its twelve');
  m = scene({ diff:1 }); E.heat(0, 'hit'); E.heat(0, 'hit'); ok(!E.onFire(0), 'Normal: three, as ever'); E.heat(0, 'hit'); ok(near(m.fire[0].t, T.arcade.ARCADE.fire.secs*T.stamina.staminaLasts(0)), 'for twelve');
  // the meter, in thirds: a run of 1 of 2 shows half full
  m = scene(); D.setMode('match'); E.heat(0, 'hit'); D.updateHud();
  ok($('h-f0').style.getPropertyValue('--n') === '1.5' && $('h-f1').style.getPropertyValue('--n') === '0', `the meter: your one point of two fills half of it (--n ${$('h-f0').style.getPropertyValue('--n')})`);
  m = scene({ diff:1 }); E.heat(0, 'hit'); E.heat(0, 'hit'); D.updateHud(); ok($('h-f0').style.getPropertyValue('--n') === '2', `Normal: two of three, as before (--n ${$('h-f0').style.getPropertyValue('--n')})`);
}
done('2 levers');

/* 3. The Line Break */
begin('3 Line Break');
{
  const V = E.EDGE, K = V.brk;
  const scene = (o = {}) => {   // your 4 running at 8 m/s from x 60 along y 35, their 11 in front of him; everyone else far off
    T.newMatch(o.a || X.NATIONS[0], o.b || X.NATIONS[1], { halfLen:600, headless:false, humans:[true, false], duels:'off', diff:0, arcade:true, ...o });
    D.setMode('match');
    const m = M(); m.phase = 'play'; m.set = null; m.clock = 30;
    for (const p of m.players) { p.x = p.team ? 20 + p.n : 15 + p.n; p.y = 4 + p.n*4; p.vx = p.vy = 0; p.down = 0; p.bind = null; }
    const c = m.players[3], q = m.players[10];
    c.x = 60; c.y = 35; c.vx = 8; c.vy = 0; q.x = 66; q.y = 35;
    const b = m.ball; b.state = 'held'; b.carrier = c; b.f = null; c.hold = 0.5;
    T.sides.setCtrl(0, c);
    said.length = 0; heard.length = 0;
    return { m, c, q };
  };
  let { m, c, q } = scene();
  ok(E.line(c) === false && m.lb && m.lb.had && !m.lb.fired, 'a man in front of him: no break yet, and the carry remembers him');
  q.x = 56; q.y = 33; c.hold = 0.6;
  const r0 = rndCalls(), stop0 = m.stop;
  ok(E.line(c) === true && m.stats.lineBreak0 === 1, 'past him, and nobody else in front within the lane: Line Break');
  ok(rndCalls() === r0, 'it draws no random number');
  ok(said.includes('Line Break'), `called: ${said.join(', ')}`);
  ok(heard.includes('whoosh') && heard.includes('cheer'), `a whoosh and the crowd (${heard.join(', ')})`);
  ok(m.fire[0].heat === 1 && (m.stats.heat_line || 0) === 1, 'a heat point towards On Fire');
  ok(near(m.stop, K.stop/1000) && stop0 === 0 && !(m.shake > 0), `a ${K.stop}ms hold, with no shake (a Big Hit's is ${T.arcade.ARCADE.hit.stop}ms)`);
  ok(K.stop < T.arcade.ARCADE.hit.stop, 'shorter than a Big Hit\'s');
  m.stop = 0; said.length = 0; c.hold = 0.8;
  ok(E.line(c) === false && m.stats.lineBreak0 === 1 && !said.includes('Line Break'), 'once a carry: not again');
  q.x = 70; c.hold = 0.9; E.line(c); q.x = 56; c.hold = 1.0;
  ok(E.line(c) === false && m.stats.lineBreak0 === 1, 'not even past another man in the same carry');
  c.hold = 0.05; q.x = 66; E.line(c); q.x = 56; c.hold = 0.1;
  ok(E.line(c) === true && m.stats.lineBreak0 === 2, 'his next carry (his time on the ball starts again at a catch) can have its own');
  // the cover's lag
  ({ m, c, q } = scene()); E.line(c); q.x = 56; q.y = 33;
  const cover = m.players[12]; cover.x = 70; cover.y = 62; cover.vx = -1; cover.vy = 2;   // 10m ahead, 27m across: outside the window (25m there)
  E.line(c);
  let tg = E.matchTargets().get(cover);
  ok(tg && near(tg.x, cover.x + cover.vx*0.5) && near(tg.y, cover.y + cover.vy*0.5) && near(tg.s, Math.hypot(cover.vx, cover.vy)), `for ${V.lag}s the CPU's cover runs on as it was running`);
  m.dclock += V.lag + 0.01; tg = E.matchTargets().get(cover);
  ok(tg && !(near(tg.x, cover.x + cover.vx*0.5) && near(tg.y, cover.y + cover.vy*0.5)), `then it reacts (${tg && tg.x.toFixed(1)}, ${tg && tg.y.toFixed(1)})`);
  // when it is not
  const notIf = (label, set, o) => { ({ m, c, q } = scene(o)); E.line(c); q.x = 56; q.y = 33; c.hold = 0.6; set(m, c, q); ok(E.line(c) === false && !m.stats.lineBreak0, label); };
  notIf('not running forward', (m, c) => { c.vx = 1; });
  notIf(`not inside ${K.line}m of the line`, (m, c) => { c.x = 106; });
  notIf(`not with a man within ${K.clear}m of him`, (m, c, q) => { q.x = 59; q.y = 33.5; });
  notIf(`not with a man in front of him ${K.lane - 1}m across`, (m, c) => { m.players[11].x = 80; m.players[11].y = 35 + K.lane - 1; });
  // the window widens ahead: the deep cover man, 15m ahead and just past the lane across, is still in front of him
  notIf('not with the cover man 15m ahead and 15.5m across (the lane widens a metre for each metre ahead)', (m, c) => { m.players[11].x = 75; m.players[11].y = 35 + 15.5; });
  notIf('not with a man 30m ahead and 34m across', (m, c) => { m.players[11].x = 90; m.players[11].y = 35 + 34; });
  ({ m, c, q } = scene()); E.line(c); q.x = 56; q.y = 33; c.hold = 0.6; m.players[11].x = 75; m.players[11].y = 35 + K.lane + 15*K.cone + 0.5;
  ok(E.line(c) === true, `but past him once he is outside it: 15m ahead and ${K.lane + 15*K.cone + 0.5}m across`);
  ({ m, c, q } = scene()); E.line(c); q.x = 56; q.y = 33; c.hold = 0.6; m.players[11].x = 60.5; m.players[11].y = 35 + K.lane + 1;
  ok(E.line(c) === true, `and a man level with him (half a metre ahead), ${K.lane + 1}m across, is not in front`);
  // the call lights On Fire: the On Fire banner carries Line Break over it, so the call is seen
  ({ m, c, q } = scene()); E.line(c); q.x = 56; q.y = 33; c.hold = 0.6; m.fire[0].heat = 1; made.length = 0;
  ok(E.line(c) === true && E.onFire(0) && said.join() === 'Line Break,On Fire', `from a run of one: Line Break, then On Fire (${said.join(', ')})`);
  const lastMsg = made.map((e, i) => [e, i]).filter(([e]) => /^msg/.test(e.className)).pop(), grade = lastMsg && made.slice(lastMsg[1]).find(e => e.className === 'grade');
  ok(lastMsg && /fire/.test(lastMsg[0].className) && grade && grade.textContent === 'Line Break', `and the banner left showing is On Fire with Line Break over it (${lastMsg && lastMsg[0].className}, ${grade && grade.textContent})`);
  ({ m, c, q } = scene()); m.fire[0].heat = 1; made.length = 0; E.heat(0, 'hit');
  const plain = made.filter(e => e.className === 'grade');
  ok(E.onFire(0) && plain.length === 0, 'On Fire lit by anything else: no grade, as before');
  ({ m, c, q } = scene()); q.x = 56; q.y = 33;
  ok(E.line(c) === false, 'not when nobody was in front of him in this carry: there was no line to break');
  notIf('not on Normal', () => {}, { diff:1 });
  ({ m, c, q } = scene()); V.on = false; E.line(c); q.x = 56; q.y = 33; ok(E.line(c) === false && !m.stats.lineBreak0 && !m.lb, 'not with EDGE off'); V.on = true;
  // the CPU's carrier never has one
  ({ m } = scene()); const k = m.players[10]; k.x = 60; k.y = 35; k.vx = -8; const own = m.players[3]; own.x = 54; own.y = 35; m.ball.carrier = k; k.hold = 0.5;
  E.line(k); own.x = 64; k.hold = 0.6; ok(E.line(k) === false && !m.stats.lineBreak1, 'the CPU\'s carrier: never');
  // the youngest: the call and the sound, no slow-motion
  for (const [label, o] of [['Kids', { kids:true, kidsR:1 }], ['Minis', { a:{ ...X.CLUBS[2], id:'MNI', cat:'minis' }, b:{ ...X.CLUBS[4], cat:'minis' } }]]) {
    ({ m, c, q } = scene(o)); E.line(c); q.x = 56; q.y = 33; c.hold = 0.6;
    ok(E.matchMild() && E.line(c) === true && said.includes('Line Break') && heard.includes('cheer') && m.stop === 0 && m.fire[0].heat === 1, `${label}: Line Break called and heard, the heat point, and no slow-motion`);
  }
  // a Get Past close-up won the right way: its verdict is Line Break with the crowd's cheer, and that is the carry's. Every other man of
  // theirs is behind him, so the moment the close-up hands back he is clear by the rule: before the review the edge called it again there
  const getPast = on => {
    V.on = on;
    T.newMatch(X.NATIONS[0], X.NATIONS[1], { halfLen:600, headless:false, humans:[true, false], duels:'live', diff:0, arcade:true });
    D.setMode('match');
    const { U, O } = D.stage('past');
    for (const p of M().players) if (p.team === 1 && p !== O) { p.x = 30 + 2*p.n; p.y = 5 + p.n*8; p.vx = p.vy = 0; }
    said.length = 0; heard.length = 0; made.length = 0;
    E.line(U);                                             // the steps before it: the carry has seen the man in front of him
    T.update(STEP);
    const k = M().cut, r = { open:!!(k && k.duel && k.kind === 'past') };
    if (!r.open) { V.on = true; return r; }
    let n = 0;
    while (M().cut === k && k.t < k.centre && n++ < 600) T.update(STEP);
    T.input.flick = k.open; T.update(STEP);
    while (M().cut === k && n++ < 1200) T.update(STEP);
    r.verdict = k.verdict; r.back = M().phase === 'play' && M().ball.carrier === U; r.at = M().lb && M().lb.at; r.dclock = M().dclock;
    r.lag = E.lag(U); const back = heard.length;
    for (let i = 0; i < 120 && M().phase === 'play' && M().ball.carrier === U; i++) { T.input.jx = 1; T.input.jy = 0; T.update(STEP); }   // two seconds of running on, clear
    r.ran = U.x - 70;
    r.calls = said.filter(w => w === 'Line Break').length + made.filter(e => e.className === 'grade' && e.textContent === 'Line Break').length;
    r.cheers = heard.filter(w => w === 'cheer').length; r.whoosh = heard.slice(back).filter(w => w === 'whoosh').length;
    r.stat = M().stats.lineBreak0 || 0; r.heat = M().fire[0].heat + (E.onFire(0) ? 99 : 0); r.lb = !!(M().lb && M().lb.c === U && M().lb.fired);
    V.on = true; T.input.jx = 0;
    return r;
  };
  let g = getPast(true);
  ok(g.open && g.verdict === 'Line Break' && g.back, `a staged Get Past on Easy, flicked the open way in the gold: ${g.verdict}, and play hands back to him`);
  ok(g.calls === 1 && g.cheers === 1 && g.whoosh === 0, `Line Break called once over the close-up and two seconds of clear running after it (${g.calls}), one cheer (${g.cheers}), no whoosh after it (${g.whoosh}), ${g.ran.toFixed(1)}m on`);
  ok(g.stat === 1 && g.lb && g.heat === 1, `and it is the carry's Line Break: counted (${g.stat}), its heat point (${g.heat}), the edge's own call spent`);
  ok(g.lag === true, 'the CPU\'s cover is slow to react from the close-up\'s hand-back');
  g = getPast(false);
  ok(g.open && g.calls === 1 && g.cheers === 1 && g.stat === 0 && g.heat === 0, `EDGE off: the close-up's own Line Break as before, nothing counted and no heat point (${g.calls}, ${g.stat}, ${g.heat})`);
  // in real matches on Easy, through the frame loop's own path: per carry, every Line Break called, the close-up's verdict and the edge's own
  // (the stat rising other than as a close-up hands back), never two; the scripted bot and the casual adult, four matches each
  const real = (who, s) => {
    reseed(300 + s); T.newMatch(X.NATIONS[s], X.NATIONS[(s + 2) % 6], { halfLen:120, diff:0, headless:true, duels:'live', arcade:true, humans:[true, false] });
    const P = PROFILES[who], S = { wobT:0, defT:0, lag:0 }, o = { calls:0, carries:0, twice:0, them:0 };
    let n = 0, carry = null, hold = 0, now = 0, seen = null;
    const end = () => { if (now > 1) o.twice++; now = 0; };
    while (!M().over && n < 400000) {
      const k0 = M().cut, l0 = M().stats.lineBreak0 || 0;
      if (P) casualStep(P, S); else bot(0);
      T.update(STEP); n++;
      const b = M().ball, k = M().cut;
      const c = b.state === 'held' && b.carrier.team === 0 ? b.carrier : (k && k.duel && k.kind === 'past' && k.own === 0 ? k.U : null);
      if (c) { if (c !== carry || c.hold < hold) { end(); carry = c; o.carries++; } hold = c.hold; }
      else if (!(k && k.duel)) { end(); carry = null; }
      if (k && k.duel && k.kind === 'past' && k.verdict === 'Line Break' && seen !== k) { seen = k; now++; o.calls++; }
      if ((M().stats.lineBreak0 || 0) > l0 && !(k0 && k0.duel && k0.out === 'break' && M().cut !== k0)) { now++; o.calls++; }
    }
    end(); o.them = M().stats.lineBreak1 || 0;
    for (const inp of T.inputs) { inp.jx = inp.jy = 0; inp.aPressed = inp.bPressed = inp.cPressed = false; inp.aDown = inp.bDown = inp.cDown = false; inp.flick = 0; }
    return o;
  };
  for (const who of ['bot', 'casual']) {
    const t = { calls:0, carries:0, twice:0, them:0 };
    for (let s = 0; s < 4; s++) { const o = real(who, s); for (const k in t) t[k] += o[k]; }
    ok(t.calls > 0 && t.calls < t.carries && t.twice === 0 && t.them === 0, `${who === 'bot' ? 'the scripted bot' : 'the casual adult'}, four Easy matches: ${t.calls} Line Breaks called in ${t.carries} carries, ${t.twice} carries with two, the CPU ${t.them}`);
  }
  /* 3b. The won Get Past's hand-back (MOVES.past, src/duels.js; 19 Dec 2026, the owner: "Line breaks jolt the player too far forward from
     the line", fixed as "put him back just past the tackler and build the burst of speed up over about half a second"). A staged Get Past
     on Easy, won in the gold, both ways: his first spot in the world is just past the tackler on his own run line, clear of him and with
     no big step sideways; from there no step of his is bigger than a stride at top pace; his pace starts at the pace he ran in at and
     builds to the burst's over about 0.5s, never snapping. With MOVES.past off, the old exit: 1.3m on and 1.2m aside, full pace at once */
  const exitRun = (dir, on = true, slant = null) => {   // slant: { u:[vx, vy], o:[vx, vy] }, a run in on a diagonal with the tackler coming across
    const XP = T.contact.MOVES.past, was = XP.on; XP.on = on;
    T.newMatch(X.NATIONS[0], X.NATIONS[1], { halfLen:600, headless:true, humans:[true, false], duels:'live', diff:0, arcade:true });
    const { U, O } = D.stage('past');
    for (const p of M().players) if (p.team === 1 && p !== O) { p.x = 30 + 2*p.n; p.y = 5 + p.n*8; p.vx = p.vy = 0; }   // every other man of theirs behind him
    if (slant) { [U.vx, U.vy] = slant.u; [O.vx, O.vy] = slant.o; const m = Math.hypot(...slant.u); T.input.jx = slant.u[0]/m; T.input.jy = slant.u[1]/m; }
    T.update(STEP);
    const k = M().cut, r = { open:!!(k && k.duel && k.kind === 'past') };
    if (!r.open) { XP.on = was; return r; }
    k.open = k.open0 = dir; k.feintAt = null;
    const e = { x:U.x, y:U.y, v:Math.hypot(U.vx, U.vy) }, sx = U.vx/e.v, sy = U.vy/e.v;   // where he went in, and his run line
    let n = 0;
    while (M().cut === k && k.t < k.centre && n++ < 600) T.update(STEP);
    T.input.flick = dir; T.update(STEP);
    while (M().cut === k && n++ < 1200) T.update(STEP);
    r.out = k.out; r.back = M().phase === 'play' && M().ball.carrier === U;
    r.past = (U.x - O.x)*sx + (U.y - O.y)*sy; r.clear = Math.hypot(U.x - O.x, U.y - O.y); r.side = (U.y - O.y)*dir;
    r.jump = Math.hypot(U.x - e.x, U.y - e.y); r.dy = Math.abs((U.x - e.x)*sy - (U.y - e.y)*sx); r.v0 = e.v;
    r.v = [Math.hypot(U.vx, U.vy)]; r.step = 0; r.rise = 0;
    for (let i = 0; i < 120 && M().phase === 'play' && M().ball.carrier === U; i++) {
      const px = U.x, py = U.y, pv = r.v[r.v.length - 1];
      T.input.jx = 1; T.input.jy = 0; T.update(STEP);
      const v = Math.hypot(U.vx, U.vy);
      r.v.push(v); r.step = Math.max(r.step, Math.hypot(U.x - px, U.y - py)); r.rise = Math.max(r.rise, v - pv);
    }
    r.top = Math.max(...r.v); r.at = s => r.v[Math.round(s/STEP)];
    T.input.jx = 0; XP.on = was;
    return r;
  };
  for (const dir of [-1, 1]) {
    const g = exitRun(dir), w = dir < 0 ? 'Step Left' : 'Step Right';
    ok(g.open && g.out === 'break' && g.back, `${w}: a staged Get Past on Easy won in the gold hands back to him (${g.out})`);
    ok(g.past > 0 && g.past <= 1.0, `${w}: he comes back just past the tackler, ${g.past.toFixed(2)}m on along his run (no more than 1m)`);
    ok(g.clear >= T.contact.CONTACT.downR && g.side > 0 && g.dy <= 1.0, `${w}: clear of him on the side he stepped to (${g.clear.toFixed(2)}m apart), ${g.dy.toFixed(2)}m sideways of his run line, ${g.jump.toFixed(2)}m from where he went in`);
    ok(g.v.length > 100 && g.step <= 0.2, `${w}: two seconds on, no step of his over 0.2m (the biggest ${g.step.toFixed(3)}m)`);
    ok(Math.abs(g.v[0] - g.v0) <= 0.3 && g.rise <= 0.15, `${w}: his pace starts at the pace he ran in at (${g.v0.toFixed(2)} to ${g.v[0].toFixed(2)} m/s) and never jumps (at most ${g.rise.toFixed(3)} m/s a step)`);
    ok(g.top >= 1.08*g.v0 && g.at(0.25) < g.top - 0.4 && g.at(0.6) >= g.top - 0.1, `${w}: the burst builds over about half a second: ${g.v0.toFixed(2)}, ${g.at(0.25).toFixed(2)} at 0.25s, ${g.at(0.6).toFixed(2)} at 0.6s, top ${g.top.toFixed(2)} m/s`);
  }
  // a slanting run in, stepping against his own drift (the review of PR 64: stepping across the run put him 1m behind the tackler along it)
  for (const dir of [-1, 1]) {
    const g = exitRun(dir, true, { u:[5, 6], o:[-6, 0] }), w = dir < 0 ? 'Step Left' : 'Step Right';
    ok(g.open && g.out === 'break' && g.back, `a slanting run, ${w}: won in the gold, hands back to him (${g.out})`);
    if (g.open) ok(g.past >= T.contact.MOVES.past.ahead - 0.01 && g.past <= 2 && g.clear >= T.contact.CONTACT.downR && g.side > 0, `a slanting run, ${w}: he comes back past the tackler along his run (${g.past.toFixed(2)}m on) and clear of him on the side he stepped to (${g.clear.toFixed(2)}m apart)`);
  }
  T.input.jy = 0;
  const old = exitRun(1, false);
  ok(old.out === 'break' && near(old.past, 1.3, 0.05) && old.dy > 1.0 && old.v[0] >= 1.08*old.v0, `MOVES.past off: the old exit, ${old.past.toFixed(2)}m past him, ${old.dy.toFixed(2)}m aside and ${old.v[0].toFixed(2)} m/s on the first step from ${old.v0.toFixed(2)}`);
  // the ramp is the Get Past exit's alone: a burst set after it, as a sold Dummy's or a Key Pass runner's, is at full pace at once
  { const C = T.contact, U = M().players[3]; C.setBoost(U, 1.09, 2.0, 0.5); U.boost = 1.9;   // a ramped burst 0.1s in
    const vR = C.maxSpeed(U); C.setBoost(U, 1.09, 2.0); const vN = C.maxSpeed(U); U.boost = 0; const v1 = C.maxSpeed(U);
    ok(!U.boostRamp && vR > v1 && vR < vN - 0.3 && near(vN, v1*(1 + (1.09 - 1)), 1e-9) && near(Math.hypot(U.vx, U.vy), vN, 1e-9), `a burst with no ramp after a ramped one: no ramp left, its full x1.09 at once (${v1.toFixed(2)} m/s plain, ${vR.toFixed(2)} 0.1s into the ramp, ${vN.toFixed(2)} unramped, and his pace set to it)`); }
}
done('3 Line Break');

/* 4. The words: Title Case, no arrow, no em dash */
begin('4 words');
{
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../src/edge.js', import.meta.url), 'utf8');
  const says = [...unwrapped(src).matchAll(/say\('([^']+)'/g)].map(m => m[1]);
  ok(says.join() === 'Line Break', `the one call: ${says.join(', ')}`);
  ok(says.every(w => w.split(' ').every(x => /^[A-Z]/.test(x))), 'Title Case');
  ok(!/[←→↑↓⇐⇒➜»›—]/.test(src), 'no arrow glyph and no em dash');
  ok(['whoosh', 'cheer'].every(k => T.sound.SND[k]), 'its two sounds exist');
}
done('4 words');

console.log(`Edge: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

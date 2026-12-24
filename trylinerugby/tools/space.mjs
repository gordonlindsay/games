// Adults' moment on the ball after a pick-up (src/space.js; README.md, Adults): who has it, how long it lasts, that the CPU's men run on
// as they were and then turn, never after a pass, and SPACE off playing exactly as 32a8e74, the build before it.
// node tools/space.mjs           (VERBOSE=1 lists every check)
// node tools/space.mjs --pins    prints this build's fingerprints with SPACE off; GAME=<32a8e74>/index.html node tools/space.mjs --pins pinned OFF
process.env.SEED ??= '17';
const { T, flickInputs, reseed, rndCalls, bot, ruckBeforeUseIt, getPastBefore } = await import('./harness.mjs');
flickInputs();   // its pins are older than the runner's moves (MOVES.run, 24 Dec 2026)
const before = fn => ruckBeforeUseIt(getPastBefore(fn));   // the ruck as it was before Use It and a won Get Past's old exit (MOVES.past off), both 19 Dec 2026
const X = T.teams, S = T.space, STEP = T.STEP, M = () => T.M;
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const play = (seed, o) => { reseed(seed); const r = rndCalls(); T.newMatch(X.NATIONS[0], X.NATIONS[3], { halfLen:90, headless:true, humans:[true, false], duels:'live', ...o }); let n = 0; while (!M().over && n < 200000) { bot(0); if (o.humans && o.humans[1]) bot(1); T.update(STEP); n++; } return fnv(JSON.stringify([M().score, M().tries, M().stats, n, rndCalls() - r])); };
const adults = () => [81, 82, 83].map(s => play(s, { diff:1, arcade:true })).join(' ');
const others = () => [play(84, { diff:0, arcade:true }), play(85, { diff:2, arcade:true }), play(86, { diff:2, arcade:true, international:true }), play(87, { diff:1 }), play(88, { diff:0, arcade:true, kids:true, kidsR:1 }),
  play(89, { arcade:true, duels:'off', humans:[true, true], levels:[1, 1] })].join(' ');   // Juniors, Professional, International, a tool's match, Minis, Two Player
const had = (t) => S.on(t) && S.SPACE.react[T.sides.levelOf ? T.sides.levelOf(t) : M().side[t].level] > 0;   // side t really gets the moment
if (process.argv.includes('--pins')) { if (S) S.SPACE.on = false; console.log(`OFF '${adults()}'\nOTHERS '${others()}'`); process.exit(0); }
// Re-pinned 20 Dec 2026 for Easy's arrow on the posts (src/goal-kicks.js makeGoal and aimAt, kickBot reading the path): OTHERS' Juniors entry moved, every other entry held; EASY_AIM=preset gives every old pin back exactly
// Re-pinned again 20 Dec 2026 for Easy's with-ball sprint, x1.06 to x1.03 (SPRINT.mulBall[0], src/duels.js; Kids keeps x1.06, SPRINT.kidsBall): every entry
// with a person carrying on Easy moved, the rest held; SPRINT='{"mulBall":[1.06,1.06,1.05]}' gives the arrow's pins above back exactly
// Re-pinned again 20 Dec 2026 for the review's fix to kickBot's path reader (tools/harness.mjs readPath: he reads the end dot at the band of
// each aim he tries, as the game redraws it): OTHERS' Juniors entry moved, the rest held; PATH_READ=aim0 gives the sprint's pins above back exactly
// Re-pinned again 20 Dec 2026 for the sprint review's fix (a CPU side's carrier keeps the old with-ball burst, SPRINT.cpuBall, src/duels.js,
// so the trim to x1.03 is yours alone): OTHERS' Juniors entry moved, the rest held; SPRINT='{"cpuBall":[1.03,1.06,1.05]}' gives the path reader's pins above back exactly
// Re-pinned again 20 Dec 2026 for Easy's sprint Fends (the owner: "Also weaken sprint fends"; CONTACT.fend.easy, src/duels.js and src/contact.js: a tackle
// your carrier breaks at a sprint on Easy is a Fend only by the power-and-margin rule, otherwise a 0.35s stumble at x0.6): OTHERS' Juniors entry moved, the rest held; CONTACT='{"fend":{"easy":null}}' gives the pins before it back exactly
const OFF = '11r9jho ord6up fys0ea', OTHERS = 'fj4fdf 1fup96j a2zs6s jcsg4b zraoxd iv4ma0';
const ON = 'y3iijd gk83bg 7lam53';   // re-pin only from a change that is meant to move Adults. Re-pinned 19 Dec 2026 for a won Get Past's hand-back (MOVES.past: just past the tackler, the burst built over 0.5s), which moves the two Adults matches with a won Get Past in them (was y3iijd 10bqsal 1xpnjjx); MOVES='{"past":{"on":false}}' gives the old pin back. Before that, re-pinned 19 Dec 2026 for the ruck's Use It (RUCKPICK.wide 4/3/2, useIt), which moves Adults on purpose (was 1hdjvbj k09eu0 3t74en); RUCKPICK='{"wide":[5,4,3],"useIt":0}' gives the old pin back Re-pinned again 20 Dec 2026 for the review of PR 64 (MOVES.past.fwd: a slanting run is taken on past the tackler): was 'y3iijd gk83bg 1o3hsqg'; MOVES='{"past":{"fwd":false}}' gives that back.

// 1. The setting, and SPACE off as the build before it. These pins came before the hold set the pass's length (PASS_LEN, src/passing.js,
// 2026-12-19), so they are taken with it off; tools/pass-length.mjs pins it on. OFF and OTHERS are 32a8e74's own, so they are taken with the
// ruck as it was before Use It too (ruckBeforeUseIt: the box 5/4/3m, no Use It), and a won Get Past's old exit (getPastBefore); tools/contact.mjs checks the ruck, tools/edge.mjs the exit
const PL = T.contact.PASS_LEN, PL0 = !!(PL && PL.on); if (PL) PL.on = false;
ok(S.SPACE.on && JSON.stringify(S.SPACE.react) === '[0,0.3,0]', 'on, 0.3 s on Adults and nothing on the other levels');
{ const o = before(others)(); ok(o === OTHERS, `Juniors, Professional, International, a tool's match, Minis and Two Player play as 32a8e74 with it on (${o}, pinned ${OTHERS})`); }
{ const a = adults(), was = before(adults)(); ok(a === ON, `Adults plays as pinned with it on (${a}, pinned ${ON})`); ok(was.split(' ').every((v, i) => v !== OFF.split(' ')[i]), 'and not as it did before (the ruck as 32a8e74 had it, so the moment alone)'); }
S.SPACE.on = false; ok(before(adults)() === OFF, 'SPACE off: Adults plays as 32a8e74, draw for draw'); S.SPACE.on = true;
if (PL) PL.on = PL0;

// 2. Who has it
const start = (o, humans = [true, false]) => { reseed(90); T.newMatch(X.NATIONS[0], X.NATIONS[3], { halfLen:90, headless:true, duels:'off', diff:1, arcade:true, humans, ...o }); };
start({}); ok(S.on(0) && !S.on(1), 'your side against the CPU, never the CPU\'s');
start({}, [false, true]); ok(S.on(1) && !S.on(0), 'the same playing away');
for (const [name, o, h] of [['a tool\'s match', { arcade:false }], ['Minis', { diff:0, kids:true, kidsR:1 }], ['Juniors', { diff:0 }], ['Professional', { diff:2 }], ['Two Player', { levels:[1, 1] }, [true, true]], ['AI v AI', { auto:true }, [false, false]]]) { start(o, h); ok(!had(0) && !had(1), `never ${name}`); }

// 3. The moment itself: from your pick-up the CPU's men keep the pace and line they had, then turn to him; after a pass they come at once
const run = seed => {
  reseed(seed); T.newMatch(X.NATIONS[0], X.NATIONS[3], { halfLen:120, headless:true, duels:'off', diff:1, arcade:true, humans:[true, false] });
  const out = { picks:0, heldWrong:0, chased:0, passed:0, passHeld:0, longest:0 }; let last = null, lastHold = 0;
  for (let n = 0; n < 60000 && !M().over; n++) {
    bot(0); T.update(STEP); const b = M().ball;
    if (M().phase !== 'play' || b.state !== 'held' || b.carrier.team !== 0) { last = null; continue; }
    const c = b.carrier, fresh = c !== last || c.hold < lastHold; last = c; lastHold = c.hold;
    const D = M().players.filter(p => p.team === 1 && p.down <= 0 && !p.bind && !(p.offside > 0)); if (!D.length) continue;
    const tg = T.edge.matchTargets(), chase = D.some(p => tg.get(p) && tg.get(p).pursue), held = S.held(c);
    if (fresh) { if (c.quick) out.picks++; else out.passed++; }
    if (held) { out.longest = Math.max(out.longest, c.hold); if (!c.quick) out.passHeld++; if (D.some(p => { const t = tg.get(p); return !t || (!(p.bite > 0) && (Math.abs(t.x - p.x - p.vx*0.5) > 1e-9 || Math.abs(t.y - p.y - p.vy*0.5) > 1e-9)); })) out.heldWrong++; }
    else if (c.quick && c.hold < 0.4 && chase) out.chased++;
  }
  return out;
};
const r = [91, 92, 93].map(run).reduce((a, b) => Object.fromEntries(Object.keys(a).map(k => [k, k === 'longest' ? Math.max(a[k], b[k]) : a[k] + b[k]])));
ok(r.picks > 20 && r.passed > 20, `pick-ups and catches both seen (${r.picks}, ${r.passed})`);
ok(r.heldWrong === 0, 'every free CPU man runs on as he was running while it lasts');
ok(r.longest > 0.2 && r.longest < 0.3, `it ends inside 0.3 s (${r.longest.toFixed(3)})`);
ok(r.chased > 0, 'then they turn to him');
ok(r.passHeld === 0, 'never after a pass');
console.log(failed ? `${failed} failed, ${passed} passed` : `${passed} checks passed`);
process.exitCode = failed ? 1 : 0;

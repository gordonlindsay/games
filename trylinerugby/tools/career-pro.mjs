// Match fingerprints use the 1.11 engine (647cfa1). Older revision labels describe the switch settings. See CHECKS.md.
// Career Pro Mode: your player alone. The choice and its save, the ring held on him, his teammates run by the computer,
// Call for Ball, Team Spirit's pull on who gets the ball, set pieces, the screens, and Pro Mode matches played to full time.
// node tools/career-pro.mjs   Exits 1 on any failure.
process.env.SEED ??= '29';
const { T, flickInputs, reseed, bot, duelBot, kickBot, dropBot, scrumBot, lineBot, offRun, LOCAL_CHILD, spreadProof, ruckpickProof, withoutSpace, historicalOpposition } = await import('./harness.mjs');
flickInputs();   // its pins are older than the runner's moves (MOVES.run, 24 Dec 2026)
const { readGameSource } = await import('./source.mjs');
const C = T.career, P = T.careerPro, X = T.teams, D = T.debug, K = T.contact, $ = id => document.getElementById(id);
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } };
const json = v => JSON.stringify(v);
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
const settings = D.settings();
const ready = () => { settings.played = 99; settings.diff = 1; settings.kids = false; settings.half = 0; };   // Normal, 2-minute halves, no gentler start: the same match every run

// 0. With Pro Mode off the game plays exactly as it did. Run first, so nothing in this file can move them.
//    NON_CAREER is career.mjs's fingerprint (two AI v AI matches, an arcade match you play and a plain one). TEAM is two whole career
//    matches through Play Match with the harness's bot, Whole Team (a back and a forward, interactive close-ups, the half-time card),
//    pinned on 30e13e2, the commit before Pro Mode. Re-pin TEAM only from a change that moves Whole Team career play on purpose (the
//    Energy, Morale and Team Spirit effects in career-life.js are one, so teamMatch sets those bars to their neutral 100, 50 and 50,
//    where they move nothing), from that change's bundle without career-pro.js.
// NON_CAREER follows career.mjs's BASE, the same seeded runs: re-pinned with it when the nations were rated on the XV rankings (its first
// value, AI v AI, moved with the ratings alone).
// TEAM re-pinned at club seasons (2026-11-08): a career's first year at Farnham and Aldershot is their Local league at full strength,
// no longer the Minis one off every ability. With the Minis' sides put back (team(true): the same draw, one off every ability) this
// build gives the pin from before Pro Mode, TEAM_MINIS, exactly.
// TEAM and TEAM_MINIS re-pinned for the county clubs (LOCAL, 2026-11-14): Farnham's league year draws five from every Surrey club, not its
// twelve, the same draws over a longer list (NON_CAREER, with no career, does not move). With LOCAL='{"on":false}' this build gives
// BEFORE_LOCAL, 1.6's pins, exactly, and the older pins below hold in that build as they did (both checked first, in a child: offRun).
// TEAM and TEAM_MINIS re-pinned again the same day, at the review of 7c864c2: Aldershot, shown under Hampshire, plays in Hampshire's draws
// only (listPlays, src/data.js), so Farnham's year draws its five from Surrey's 34, not 35. With LOCAL='{"view":false}' (Aldershot in
// Surrey's draws, as 7c864c2) this build gives BEFORE_VIEW, 7c864c2's pins, exactly (checked first, in a child: offRun).
// NON_CAREER and TEAM re-pinned for the owner's rerating (LOCAL, 14 Nov 2026: "rerate the lower clubs - farnham shouldnt be as high as they
// are"): Farnham 58 and Haslemere 43, a step down, so the matches they play move (TEAM_MINIS, its sides as saved, does not). With
// LOCAL='{"rerate":false}' this build gives BEFORE_RERATE, 8089294's pins, exactly (checked first, in a child: offRun), and with the
// county clubs off, 1.6's (BEFORE_LOCAL) as before.
// TEAM re-pinned 16 Nov 2026 (1.9.3, the owner's "Spread by Table": Counties 5 Surrey 42, 41 and 40 by place, PART_SUM, src/ratings.js):
// Farnham's year draws Merton, now 41 (was 40), into the first Whole Team match. With SPREAD_OFF (Wandsworth, Guildfordians, Egham and
// Merton back at 40, every side as b8c634e: tools/ratings.mjs section 2b) this build gives BEFORE_SPREAD, b8c634e's pins, exactly (checked
// first, in a child: spreadProof). TEAM_MINIS (its sides one off every ability, so Merton's 1.5 Pace is 1 there, as before) and NON_CAREER did not move.
const NON_CAREER = '1qskkt8 1eof05a 17j8t64', TEAM = '1prl0eg 1aaph4w', TEAM_MINIS = '1jtxckb 1msi2k8';   // re-pinned 19 Dec 2026 for a won Get Past's hand-back (MOVES.past: just past the tackler, the burst built over 0.5s): the first Whole Team match and both Minis matches moved, NON_CAREER and the second Whole Team match did not (were '10c053s 1aaph4w', '2kf3pm 1b4s5c6'); MOVES='{"past":{"on":false}}' gives the old pins back. Before that, re-pinned 19 Dec 2026 for the ruck's Use It (RUCKPICK.wide 4/3/2, useIt): all three moved but the simulated pair (were '1qskkt8 126i8az 1jkg10f', '18wz0f2 13w235q', '1xojnpn 29ceho'); RUCKPICK='{"wide":[5,4,3],"useIt":0}' gives the old pins back. Before that, re-pinned at the ruck picker (1.10.1, RUCKPICK, src/duels.js), and again at its fourth cut (19 Nov: the picker shielded from opponents' shoves while the ruck is down, and the ball no longer held for a man a shove nudged just out of the box): the bot plays your side's rucks in all three, so all three moved but the simulated pair (AI v AI); with RUCKPICK='{"on":false}' this build gives BEFORE_RUCKPICK, 8fb3bc0's pins, exactly (checked first, in a child: ruckpickProof) Re-pinned again 20 Dec 2026 for the review of PR 64 (MOVES.past.fwd: a slanting run is taken on past the tackler): was TEAM '1g8tub5 1aaph4w', TEAM_MINIS '1jtxckb h5o6d6'; MOVES='{"past":{"fwd":false}}' gives that back.
const BEFORE_RUCKPICK = ['1qskkt8 k9xdrl 116a698', '1gfuern clohw1', 'j2hm1c hiemva'];   // NON_CAREER, TEAM and TEAM_MINIS at 8fb3bc0 (1.10)
const BEFORE_SPREAD = ['1qskkt8 k9xdrl 116a698', 'ujbymz clohw1', 'j2hm1c hiemva'];   // NON_CAREER, TEAM and TEAM_MINIS at b8c634e (1.9.2), Counties 5 all 40
const BEFORE_RERATE = ['1qskkt8 143wn4d 1miitz', '8nbptn z2gynz', 'j2hm1c hiemva'];   // NON_CAREER, TEAM and TEAM_MINIS at 8089294, the county clubs on at their first ratings
const NON_CAREER_16 = '1qskkt8 143wn4d 1miitz';   // NON_CAREER at 1.6 (b9fa00d), LOCAL off, and at 8089294
const BEFORE_VIEW = ['1sfl6sc z2gynz', '7cps0b hiemva'];   // TEAM and TEAM_MINIS at 7c864c2, Aldershot in Surrey's draws too
const BEFORE_LOCAL = ['14uazbv g92pn8', '1q7b3tr pzxsz4'];   // TEAM and TEAM_MINIS at 1.6 (b9fa00d), LOCAL off, as 1.6 pinned them (2026-11-14): the possession calls and the interception rules (src/calls.js) and the kick chase (src/chase.js) together, as the game ships, both acting everywhere on purpose; with CALLS='{"on":false}' CHASE='{"on":false}' this build gives BEFORE_CALLS_CHASE, b4a25d5's pin, exactly; with the chase off alone, WITH_CALLS; with the calls off alone, WITH_CHASE (each checked first, below)
const WITH_CALLS = ['1n6dxsr 143wn4d 1miitz', '14uazbv g92pn8', 'i17f0v 15fjzwg'];   // NON_CAREER, TEAM and TEAM_MINIS with the calls on and the chase off, wt/calls' pin (a032b3a): re-pinned for the possession calls and the interception rules (src/calls.js, 2026-11-13), which act everywhere on purpose (nobody intercepts out of the passer's hands, nobody down, retiring or offside plays the ball, and the calls count their tags)
const WITH_CHASE = ['12zjnnt 2t389e 109lrns', '1j1cja ud3hio', '1yvdpu7 1u3dunr'];   // NON_CAREER, TEAM and TEAM_MINIS with the chase on and the calls off, wt/chase's pin (fc90ec0): re-pinned for the kick chase (src/chase.js, 2026-11-13), which acts on every open-play kick on purpose, and again the same day for its react 0 (pace alone, the owner's choice: CHASE='{"react":0.2}' gives 98e11c8's 1s0b74m u9u1l2 1vlxyhf and 1hv6xf2 1plls34; TEAM_MINIS, no kick falling in it, unmoved)
const BEFORE_CALLS_CHASE = ['ss6zh6 2t389e 15iy6u1', '1j1cja 1kvvmqh', '1yvdpu7 1u3dunr'];   // NON_CAREER, TEAM and TEAM_MINIS, b4a25d5's pin, the calls and the chase both off: re-pinned for the knock-ons (src/knock.js, 2026-11-11), which act everywhere on purpose; with KNOCK='{"on":false}' (and the calls and the chase off) this build gives BEFORE_KNOCK, 20cbcaf's pin, exactly (checked first, below)
const BEFORE_KNOCK = ['1d56gf4 11g54x7 2bxef7', '50qzqr cdk7v6', 'hwe4so 14gd614'];   // NON_CAREER, TEAM and TEAM_MINIS: re-pinned at the merge of pressure and the maul into wt/pr14int (2026-11-09), which together move AI v AI again on purpose; with PRESSURE='{"on":false}' MAUL='{"on":false}' this build gives 0b1293c's pin exactly, lhsdx3 1vnm2gm 70qhmw / 1ytx0j 1r23tx / 1ooxlif t7zytl; with MAUL off alone, pressure's, 7kryop s07wn3 1imi7lm / iacmpw 1nxg7v6 / 1d34wts 1oezzg9; with PRESSURE off alone, the maul's, 1m7maez 1ywgzoo 1j6vnpk / qb55oq 16axphr / qmqdm8 60gg0t. Pressure's note: re-pinned at pressure (PRESSURE, src/contact.js, 2026-11-09), which changes AI v AI and every match on purpose (the count, the spill, the egg's hops, a knock-on's beat); with PRESSURE='{"on":false}' this build gives the pin before it exactly, NON_CAREER 'lhsdx3 1vnm2gm 70qhmw', TEAM '1ytx0j 1r23tx', TEAM_MINIS '1ooxlif t7zytl'. The maul's note: re-pinned at the maul (src/maul.js, 2026-11-09, as reviewed: never in the carrier's own in-goal or with a man from in front of the ball, a ringed tackler let go of a maul in the world, no Tackle into one once called): the CPU calls mauls in AI v AI and in the matches the bot plays, and the career matches open the maul's close-up, where the bot taps (maulBot), so all of them moved; with MAUL='{"on":false}' this build gives the pin before it exactly, lhsdx3 1vnm2gm 70qhmw, 1ytx0j 1r23tx and 1ooxlif t7zytl. Before that: re-pinned at the real order (src/ratings.js, CLUB_RATED, 2026-11-09): Farnham v Haslemere in the non-career matches, 61 v 46 (were 75 v 64), and the career's Surrey league at Farnham re-rated with it; with CLUB_RATED=band this build gives the pins before it exactly, lhsdx3 1wmrjk7 n3fvw5, 1hz0lk0 66vc32 and 3wqcqk 1xh2mp. Before that: re-pinned at PR #14's club table (src/ratings.js, CLUB_RATED): Haslemere (64, was 67) in the non-career match, and the career's Local league at Farnham and Aldershot re-rated from last season's tables (Aldershot 64, was 72); with CLUB_RATED=off this build gives the pins before it exactly, lhsdx3 1wmrjk7 uge569, 1k1rp0v d3xoxp and 3wqcqk 14ancgg. Before that: re-pinned at the PR #14 merge for its calmer passing (PASS_FLIGHT: the ball hangs longer and a catcher gets a moment): with PASS_FLIGHT='{"match":1,"kids":1,"grace":[0,0,0],"graceKids":0}' this build gives the old pin exactly, 1o2r2g2 1uombq7 12cy4qs, kui40f 1x06cnw and 1c73jxu 1d1uovf
const nonCareer = withoutSpace(() => {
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
// a career match played out through the real path: Play Match, the half-time card's Second Half, a penalty card's choice
function playOut(step, limit = 400000) {
  const M = T.M; let n = 0;
  while (!M.over && n < limit) {
    if (M.phase === 'break') { $('br-go').click(); continue; }
    if (M.phase === 'menu' && !$('m-pen').hidden) { ($('p-goal').disabled ? $('p-tap') : $('p-goal')).click(); continue; }
    step(); T.update(T.STEP); n++;
  }
  return n;
}
function teamMatch(seed, o, minis) {
  reseed(seed); ready();
  const cr = C.create({ pos:o.pos, num:o.num, club:X.CLUBS[o.club] }); C.set(cr);
  if (minis) cr.season.teams = cr.season.teams.map(t => { const m = { ...t }; for (const [k] of T.stamina.ABILITIES) if (k in m) m[k] = Math.max(1, m[k] - 1); return m; });   // the Minis' sides, as careers had them before club seasons
  if (cr.life) Object.assign(cr.life, { energy:100, morale:50, spirit:50 });   // career-life.js's bars at their neutral values: Whole Team plays as on 30e13e2
  C.play();
  historicalOpposition();
  const n = playOut(() => bot(0), 200000);
  const out = json([T.M.score, T.M.tries, T.M.stats, n]);
  D.exitMatch(); C.set(null);
  return out;
}
const team = withoutSpace(minis => [teamMatch(301, { pos:'B', num:5, club:0 }, minis), teamMatch(302, { pos:'F', num:2, club:3 }, minis)].map(fnv).join(' '));
const LOCAL_ON = !!(T.local && T.local.LOCAL.on), RERATE = LOCAL_ON && !!T.local.LOCAL.rerate;
const PIN = !LOCAL_ON ? [NON_CAREER_16, ...BEFORE_LOCAL] : !RERATE ? BEFORE_RERATE : [NON_CAREER, TEAM, TEAM_MINIS];   // the pins of the world this run is in (LOCAL off, the rerating off, or as the game ships)
// the county clubs: the older pins are 1.6's world, so they are checked where LOCAL is off (the child)
if (!LOCAL_ON) { const CL = T.calls && T.calls.CALLS, CS = T.chase && T.chase.CHASE, CL0 = !!(CL && CL.on), CS0 = !!(CS && CS.on);   // the possession calls (src/calls.js) and the kick chase (src/chase.js): both off with the knock-ons (20cbcaf predates all three), both off, each alone, then as they were (CALLS= and CHASE= in the harness)
  const feats = (cl, cs) => { if (CL) CL.on = cl; if (CS) CS.on = cs; };
  if (T.knock) { T.knock.KNOCK.on = false; feats(false, false); const off = [nonCareer(), team(), team(true)]; T.knock.KNOCK.on = true; feats(CL0, CS0); ok(json(off) === json(BEFORE_KNOCK), `with the knock-ons, the possession calls and the kick chase off (KNOCK, src/knock.js; CALLS, src/calls.js; CHASE, src/chase.js), as 20cbcaf (${off.join(' / ')}, pinned ${BEFORE_KNOCK.join(' / ')})`); }
  if (CL || CS) { feats(false, false); const off = [nonCareer(), team(), team(true)]; feats(CL0, CS0); ok(json(off) === json(BEFORE_CALLS_CHASE), `with the possession calls and the kick chase off (CALLS, src/calls.js; CHASE, src/chase.js), as b4a25d5 (${off.join(' / ')}, pinned ${BEFORE_CALLS_CHASE.join(' / ')})`); }
  if (CL && CS) { feats(true, false); const calls = [nonCareer(), team(), team(true)]; feats(false, true); const chase = [nonCareer(), team(), team(true)]; feats(CL0, CS0);
    ok(json(calls) === json(WITH_CALLS), `with the possession calls on and the kick chase off, as wt/calls (a032b3a) (${calls.join(' / ')}, pinned ${WITH_CALLS.join(' / ')})`);
    ok(json(chase) === json(WITH_CHASE), `with the kick chase on and the possession calls off, as wt/chase (fc90ec0) (${chase.join(' / ')}, pinned ${WITH_CHASE.join(' / ')})`); } }
{ const a = nonCareer(), b = team(), m = team(true);
  if (LOCAL_CHILD) { console.log([a, b, m].join(' / ')); process.exit(failed ? 1 : 0); }   // the LOCAL off child (offRun): 1.6's pins, the older ones checked above
  if (LOCAL_ON) { const off = await offRun(new URL(import.meta.url)), want = [NON_CAREER_16, ...BEFORE_LOCAL].join(' / ');
    ok(!off.fails.length && off.last === want, `with the county clubs off (LOCAL), as 1.6 (b9fa00d), and every older pin as before (${off.last}, pinned ${want}${off.fails.length ? '; ' + off.fails.join('; ') : ''})`); }
  await spreadProof(new URL(import.meta.url), BEFORE_SPREAD.join(' / '), ok);   // Counties 5 back at 40: b8c634e's pins
  if (RERATE) await ruckpickProof(new URL(import.meta.url), BEFORE_RUCKPICK.join(' / '), ok);   // the ruck picker as 1.10: 8fb3bc0's pins
  if (RERATE) { const r = await offRun(new URL(import.meta.url), { LOCAL:'{"rerate":false}' }), want = BEFORE_RERATE.join(' / ');
    ok(!r.fails.length && r.last === want, `with the rerating off (LOCAL rerate), as 8089294 (${r.last}, pinned ${want}${r.fails.length ? '; ' + r.fails.join('; ') : ''})`); }
  if (LOCAL_ON && T.local.LOCAL.view) { const v = await offRun(new URL(import.meta.url), { LOCAL:'{"view":false,"rerate":false}' }), want = [NON_CAREER_16, ...BEFORE_VIEW].join(' / ');   // 7c864c2 predates the rerating
    ok(!v.fails.length && v.last === want, `with Aldershot in Surrey's draws too (LOCAL view off), as 7c864c2 (${v.last}, pinned ${want}${v.fails.length ? '; ' + v.fails.join('; ') : ''})`); }
  ok(a === PIN[0], `non-career matches play exactly as before Pro Mode (seeded fingerprint ${a}, pinned ${PIN[0]})`);
  ok(b === PIN[1], `a Whole Team career match plays as pinned (seeded fingerprint ${b}, pinned ${PIN[1]})`);
  ok(m === PIN[2], `and, with the Minis' sides it was pinned on, exactly as before Pro Mode (${m}, pinned ${PIN[2]})`); }

// The scripted Pro Mode player. The harness's bot with the ball and in defence (its Switch press does nothing here); its close-up
// bots in his duels, his goal kicks and, for a forward, the scrums and lineouts. While a teammate has the ball he runs a support
// line 3.5m behind and 6.5m wide of him, on the side he is already on, and calls for it at `call` times a second while a pass is on.
function proBot(o = {}) {
  const M = T.M, b = M.ball, me = M.careerP, inp = T.input;
  if (M.phase === 'cut' && M.cut) {
    inp.jx = 0; inp.jy = 0; const c = M.cut;
    if (c.duel) duelBot(c); else if (c.kind === 'goal') (c.g.type === 'drop' ? dropBot : kickBot)(c, M.kids ? { aim:c.g.aim } : {});   // Kids sets the aim
    else if (c.kind === 'scrum') scrumBot(0); else if (c.kind === 'lineout') lineBot(0);
    return;
  }
  const mate = M.phase !== 'play' ? null : b.state === 'held' && b.carrier.team === 0 && b.carrier !== me ? b.carrier
    : b.state === 'air' && b.f.kind === 'pass' && b.f.team === 0 && b.f.target !== me ? b.f.target : null;
  if (!mate) { bot(0); return; }
  inp.jx = 0; inp.jy = 0; inp.cDown = false;
  const s = Math.abs(me.y - mate.y) < 1 ? (mate.y < 35 ? 1 : -1) : Math.sign(me.y - mate.y);
  const tx = mate.x - 3.5 + mate.vx*0.35, ty = Math.max(4, Math.min(66, mate.y + s*6.5)), dx = tx - me.x, dy = ty - me.y, dd = Math.hypot(dx, dy);
  if (dd > 0.4) { const m = Math.min(1, dd/2); inp.jx = dx/dd*m; inp.jy = dy/dd*m; }
  if (o.call && b.state === 'held' && P.canCall() && P.open(mate, P.PRO.callOpen) && Math.random() < o.call*T.STEP) inp.aPressed = true;
}
// a Pro Mode career match to full time: the passes thrown to him, and the match
function proMatch(seed, spirit, o = {}) {
  reseed(seed); ready();
  const cr = C.create({ pos:o.pos || 'B', num:o.pos === 'F' ? 2 : 5, club:X.CLUBS[seed % 6], proMode:true }); C.set(cr);
  C.play();
  const M = T.M; if (spirit != null) M.careerLife = { energy:80, morale:60, spirit:Math.round(spirit*100) };
  let thrown = 0, air = false, ring = true; const cuts = new Set(), sets = new Set();
  const n = playOut(() => {
    proBot(o);
    const b = M.ball, now = b.state === 'air' && b.f.kind === 'pass' && b.f.team === 0 && b.f.target === M.careerP && b.f.x0 != null;
    if (now && !air) thrown++;
    air = now;
    if (T.sides.ctrlOf(0) !== M.careerP) ring = false;
    if (M.cut) cuts.add(M.cut.duel ? 'duel' : M.cut.kind);
    if (M.phase === 'set' && M.set) sets.add(M.set.kind);
  });
  return { M, cr, n, thrown, ring, cuts, sets, stats:M.stats };
}

// 1. the choice and its save
{
  const a = C.create({ pos:'B', num:5, club:X.CLUBS[0] }), b = C.create({ pos:'B', num:5, club:X.CLUBS[0], proMode:true });
  ok(a.proMode === false && b.proMode === true, 'a new career is Whole Team unless My Player is picked');
  ok(C.create({ pos:'B', num:5, club:X.CLUBS[0], proMode:'yes' }).proMode === false && C.create({ pos:'B', num:5, club:X.CLUBS[0], proMode:1 }).proMode === false, 'only a true picks My Player');
  ok(json(C.clean(b)) === json(b) && json(C.clean(a)) === json(a), 'a new career of either kind passes its own validator unchanged');
  const old = JSON.parse(json(b)); delete old.proMode;
  ok(C.clean(old).proMode === false, 'a career saved before Pro Mode loads as Whole Team');
  ok(C.clean({ ...b, proMode:'true' }).proMode === false && C.clean({ ...b, proMode:null }).proMode === false, 'a bad value is Whole Team');
  const signed = C.clean({ ...JSON.parse(json(b)), phase:undefined, stage:3, pro:'TLS' });   // a Pro Club career from before club seasons
  ok(signed.club.id === 'TLS' && signed.proMode === true && C.teamFor(signed).name === 'Toulouse' && !('pro' in signed), 'Pro Mode is its own field: a Pro Club career from before club seasons loads at the side it signed for (`pro`, now its club), still Pro Mode');
  C.set(b); X.save();
  const disk = JSON.parse(memory['tryline.v1']).career;
  C.set(null); X.restore({ career:disk });
  ok(C.get() && C.get().proMode === true && json(C.get()) === json(b), 'a Pro Mode career saves and loads back exactly');
  C.set(null);
}

// 2. who is armed
{
  ready();
  C.set(C.create({ pos:'B', num:5, club:X.CLUBS[0] })); C.play();
  ok(T.M.career === true && T.M.careerPro === false, 'a Whole Team career match is not Pro Mode');
  D.exitMatch();
  C.set(C.create({ pos:'B', num:5, club:X.CLUBS[0], proMode:true })); C.play();
  ok(T.M.career === true && T.M.careerPro === true && P.pinned(0) && !P.pinned(1), 'a My Player career match is, for your side only');
  D.exitMatch();
  T.newMatch(X.CLUBS[0], X.CLUBS[1], { halfLen:60, diff:1, headless:true, humans:[true, false] });
  ok(!T.M.careerPro && !P.pinned(0), 'with a Pro Mode career under way, a Quick Match is not Pro Mode');
  T.newMatch(X.NATIONS[0], X.NATIONS[1], { halfLen:60, champ:true, headless:true });
  ok(!T.M.careerPro, 'nor a championship match');
  T.practice.start('defend');
  ok(!T.M.careerPro, 'nor a drill');
  T.practice.leave();
  C.set(null);
}

// a Pro Mode career match staged in open play: `carrier` holds the ball (a teammate, n=1, unless he is the one), everyone else away
function stage(o = {}) {
  ready();
  const cr = C.create({ pos:o.pos || 'B', num:o.num || 5, club:X.CLUBS[0], proMode:o.pro !== false }); C.set(cr);
  C.play();
  const M = T.M, me = M.careerP;
  T.kick.stageDrop({ x:50, y:35 }, [], 0);                   // own[0] (n=1) carries at x=50; the other side 22m and more upfield
  M.phaseCount = 0; M.clock = 20; M.dclock = 20;
  for (const p of M.players) { p.hold = 2; p.side = -1; }
  if (o.me) { me.x = o.me.x; me.y = o.me.y; me.vx = me.vy = 0; }
  M.careerLife = { energy:80, morale:60, spirit:Math.round((o.spirit ?? 0.5)*100) };
  T.input.jx = T.input.jy = 0; T.input.aPressed = T.input.bPressed = T.input.cPressed = false; T.input.aDown = T.input.bDown = T.input.cDown = false;
  return { M, me, c:M.ball.carrier, mates:M.players.filter(p => p.team === 0 && p !== me && p !== M.ball.carrier), foes:M.players.filter(p => p.team === 1) };
}
const steps = n => { for (let i = 0; i < n; i++) T.update(T.STEP); };

// 3. the ring is his
{
  let s = stage({ me:{ x:46, y:43 } });
  ok(s.c.n === 1 && s.c !== s.me && T.sides.ctrlOf(0) === s.me, 'a teammate catching the ball does not take the ring: it stays on your player');
  T.sides.setCtrl(0, s.mates[0]);
  ok(T.sides.ctrlOf(0) === s.me, 'nothing can move it to a teammate');
  ok(K.switchTarget(0) === null, 'there is no Switch: no man for it to take');
  T.M.ball.carrier = s.foes[0]; s.foes[0].x = 80; s.me.x = 40;
  ok(K.sprintPick(0) === null, 'Sprint never moves the ring to a chaser, however far away he is');
  D.exitMatch();
  s = stage({ pro:false, me:{ x:46, y:43 } });
  ok(T.sides.ctrlOf(0) === s.c, 'Whole Team: the ring goes to the carrier, as before');
  D.exitMatch();
}

// 4. his teammates are run by the computer
{
  let s = stage({ me:{ x:46, y:50 } });
  const x0 = s.c.x;
  steps(60);
  ok(T.M.ball.state !== 'held' || T.M.ball.carrier !== s.c || s.c.x > x0 + 3, `the carrier runs by himself with the stick let go (${(s.c.x - x0).toFixed(1)}m)`);
  let passedOn = false;
  for (let i = 0; i < 60*8 && !passedOn; i++) { T.update(T.STEP); const b = T.M.ball; if (b.state === 'air' && b.f.kind === 'pass' && b.f.team === 0) passedOn = true; if (T.M.phase !== 'play') break; }
  ok(passedOn || T.M.stats.tackles > 0 || T.M.stats.kicks > 0, 'and passes, kicks or takes the tackle by himself');
  D.exitMatch();
  s = stage({ pro:false, me:{ x:46, y:50 } });
  steps(30);
  ok(Math.abs(s.c.x - 50) < 1.5, 'Whole Team: the same carrier is yours, and stands while the stick is let go');
  D.exitMatch();
  // a teammate's offload: he tries them as the CPU's carriers do; your player's are still your Pass press
  s = stage({ me:{ x:46, y:43 } });
  let tries = 0, mine = 0;
  for (let i = 0; i < 400; i++) {
    for (const [c, q] of [[s.c, s.foes[0]], [s.me, s.foes[1]]]) {
      const M = T.M; M.phase = 'play'; M.ball.state = 'held'; M.ball.carrier = c; M.contact = null;
      for (const p of [c, q]) { p.bind = null; p.down = 0; p.tcd = 0; }
      q.x = c.x + 1; q.y = c.y;
      const k = K.commitTackle(q, c, 'ai');
      if (k && k.aiOff != null) { if (c === s.me) mine++; else tries++; }
      if (k) K.releaseBind(k);
    }
  }
  ok(tries > 0 && mine === 0, `a teammate held in a tackle tries an offload by himself (${tries} in 400), your player never does (${mine})`);
  D.exitMatch();
  // a teammate's drop goal is the CPU's: drawn inputs, struck in the open, no close-up
  s = stage({ me:{ x:40, y:43 } });
  const kk = s.c; kk.x = 86; kk.y = 35; T.M.ball.x = kk.x; T.M.ball.y = kk.y;
  for (const q of s.foes) { q.x = 112; q.y = 10 + s.foes.indexOf(q)*8; }
  T.kick.cpuDrop(kk);
  ok(kk.drop && kk.drop.g && kk.drop.g.cpu && Number.isFinite(kk.drop.g.cpu.m), 'a teammate going for a drop goal has the CPU kicker\'s inputs');
  let threw = null;
  try { steps(40); } catch (e) { threw = e; }
  ok(!threw && !kk.drop && !T.M.cut && (T.M.ball.state === 'air' || T.M.ball.state === 'loose' || T.M.stats.dg.made[0] > 0 || T.M.phase !== 'play'), `and strikes it in the open with no close-up (${threw ? threw.message : T.M.ball.state})`);
  D.exitMatch();
  C.set(null);
}

// 5. the buttons
{
  let s = stage({ me:{ x:46, y:43 } });
  D.updateHud();
  ok($('la').textContent === 'Call for Ball' && $('btnB').hidden && !$('btnA').classList.contains('idle') && $('btnA').classList.contains('two'), 'a teammate has it: Pass is Call for Ball (two lines in the big button), and Kick is gone');
  ok(!$('btnC').hidden, 'Sprint stays');
  const M = T.M; M.ball.carrier = s.me; s.me.x = 50; s.c.x = 46;
  D.updateHud();
  ok($('la').textContent === 'Pass' && !$('btnB').hidden && /Kick|Drop Goal/.test($('lb').textContent) && !$('btnA').classList.contains('two'), 'he has it: Pass and Kick, as today');
  M.ball.carrier = s.foes[0];
  D.updateHud();
  ok($('la').textContent === 'Tackle' && $('btnB').hidden, 'defending: Tackle, and no Switch');
  D.exitMatch();
  s = stage({ pro:false });
  T.M.ball.carrier = s.foes[0]; D.updateHud();
  ok($('la').textContent === 'Tackle' && $('lb').textContent === 'Switch' && !$('btnB').hidden, 'Whole Team: Tackle and Switch, as before');
  D.exitMatch();
  ok(/\.act\.a\.two span\{[^}]*white-space:normal/.test(readGameSource()), 'Call for Ball wraps inside the big button');
  C.set(null);
}

// 6. Call for Ball
{
  const press = () => { T.input.aPressed = true; T.update(T.STEP); };
  // open, Team Spirit full: answered, a moment later
  let s = stage({ me:{ x:46, y:43 }, spirit:1 });
  for (let i = 0; i < 20 && !T.M.proCall; i++) { T.M.proLast = null; press(); if (!T.M.proCall) { s = (D.exitMatch(), stage({ me:{ x:46, y:43 }, spirit:1 })); } }
  const pend = T.M.proCall;
  ok(pend && pend.c === s.c && T.M.ball.state === 'held', 'Pass with a teammate on the ball calls for it; the carrier answers a moment later, not at once');
  ok(T.M.stats.proCalls >= 1 && T.M.proCue && T.M.proCue.p === s.me, 'the call shows as a ring going out from your player');
  let to = null; for (let i = 0; i < 30 && !to; i++) { T.update(T.STEP); const b = T.M.ball; if (b.state === 'air' && b.f.kind === 'pass') to = b.f.target; }
  ok(to === s.me, 'answered: the pass comes to him');
  D.exitMatch();
  // marked: a defender on him, so the call is never answered, whatever Team Spirit says
  s = stage({ me:{ x:46, y:43 }, spirit:1 }); s.foes[2].x = 46.8; s.foes[2].y = 44; s.foes[2].vx = s.foes[2].vy = 0;
  press();
  ok(!T.M.proCall && T.M.proNo && T.M.proNo.p === s.c && T.M.stats.proNo === 1, 'marked: a No over the carrier, no pass into trouble');
  ok(T.M.ball.carrier === s.c, 'and the carrier keeps it');
  D.exitMatch();
  // the lane to him blocked, or he is in front of the ball
  s = stage({ me:{ x:46, y:43 }, spirit:1 }); s.foes[2].x = 48; s.foes[2].y = 39; s.foes[2].vx = s.foes[2].vy = 0;
  press();
  ok(!T.M.proCall && T.M.stats.proNo === 1, 'a defender in the line to him: No');
  D.exitMatch();
  s = stage({ me:{ x:54, y:43 }, spirit:1 });
  press();
  ok(!T.M.proCall && T.M.stats.proNo === 1, 'in front of the ball: No (a pass can\'t go forward)');
  D.exitMatch();
  // one call each PRO.cool seconds
  s = stage({ me:{ x:46, y:43 }, spirit:0 }); s.foes[2].x = 46.8; s.foes[2].y = 44;
  press(); const n1 = T.M.stats.proCalls; steps(10); press();
  ok(n1 === 1 && T.M.stats.proCalls === 1, 'a second press inside the cooldown does nothing');
  T.M.dclock += P.PRO.cool; press();
  ok(T.M.stats.proCalls === 2, 'after it, he can call again');
  D.exitMatch();
  // a call still waiting when the ball moves on is dropped
  s = stage({ me:{ x:46, y:43 }, spirit:1 });
  for (let i = 0; i < 20 && !T.M.proCall; i++) { T.M.proLast = null; P.call(); }   // answered 95% of the time at Team Spirit 1: called until it is
  if (T.M.proCall) { const other = s.mates[0]; T.M.ball.carrier = other; other.hold = 2; steps(1); ok(!T.M.proCall || T.M.proCall.c !== other, 'a call the ball has moved on from is dropped'); }
  else ok(false, 'a call at Team Spirit 1 was not answered');
  D.exitMatch();
  // a call lasts one possession: the caller gives the ball to him before he answers (an offload, say), and later has it back
  // from him. The call went with the first catch, so the caller never answers it late with a pass straight back.
  {
    let cycle = null;
    for (let a = 0; a < 12 && !cycle; a++) {
      s = stage({ me:{ x:46, y:43 }, spirit:1 });
      for (let i = 0; i < 20 && !T.M.proCall; i++) { T.M.proLast = null; P.call(); }
      const M = T.M, c = s.c, me = s.me, catchBy = p => { for (let i = 0; i < 90; i++) { T.update(T.STEP); const b = M.ball; if (b.state === 'held') return b.carrier === p; if (b.state !== 'air' || M.phase !== 'play') return false; } return false; };
      if (!M.proCall || M.proCall.c !== c) { D.exitMatch(); continue; }
      K.doPass(c, me);
      if (!catchBy(me)) { D.exitMatch(); continue; }
      const gone = M.proCall == null;
      steps(30);                                               // he runs with it half a second
      if (M.ball.state !== 'held' || M.ball.carrier !== me) { D.exitMatch(); continue; }
      c.x = me.x - 3; c.y = me.y - 5; c.vx = c.vy = 0;
      const a0 = M.stats.proAnswer || 0;
      K.doPass(me, c);
      if (!catchBy(c)) { D.exitMatch(); continue; }
      let toMe = false; for (let i = 0; i < 30; i++) { T.update(T.STEP); const b = M.ball; if (b.state === 'air' && b.f.kind === 'pass' && b.f.target === me) toMe = true; }
      cycle = { gone, answered:(M.stats.proAnswer || 0) > a0, toMe };
      D.exitMatch();
    }
    ok(cycle && cycle.gone && !cycle.answered && !cycle.toMe, `a call ends with the possession: the ball going to him drops it, and the caller, given it back, does not answer it late (${json(cycle)})`);
  }
  // how often a call is answered: PRO.answer, from Team Spirit 0 to 1
  const rate = sp => {
    let yes = 0; const N = 300;
    const s0 = stage({ me:{ x:46, y:43 }, spirit:sp });
    for (let i = 0; i < N; i++) { T.M.proCall = null; T.M.proLast = null; P.call(); if (T.M.proCall) yes++; }
    D.exitMatch(); return yes/N;
  };
  const r0 = rate(0), r5 = rate(0.5), r1 = rate(1);
  ok(Math.abs(r0 - P.PRO.answer[0]) < 0.08 && Math.abs(r1 - P.PRO.answer[1]) < 0.05 && r0 < r5 && r5 < r1, `a call is answered more as Team Spirit rises (${r0.toFixed(2)} at 0, ${r5.toFixed(2)} at 0.5, ${r1.toFixed(2)} at 1)`);
  C.set(null);
}

// 7. Team Spirit: a pass the carrier was making anyway goes to him instead
{
  const share = (sp, setup) => {
    const s = stage({ me:{ x:46, y:43 }, spirit:sp }); if (setup) setup(s);
    let his = 0; const N = 400;
    for (let i = 0; i < N; i++) { const [to] = P.pass(s.c, s.mates[0], {}); if (to === s.me) his++; }
    const out = { share:his/N, s }; return out;
  };
  const a = share(0), b = share(1);
  ok(Math.abs(a.share - P.PRO.look[0]) < 0.05 && Math.abs(b.share - P.PRO.look[1]) < 0.06, `at a pass, the carrier gives it to him ${Math.round(a.share*100)}% of the time at Team Spirit 0, ${Math.round(b.share*100)}% at 1`);
  D.exitMatch();
  const m = share(1, s => { s.foes[2].x = 46.8; s.foes[2].y = 44; });
  ok(m.share === 0, 'never when he is marked');
  const [t1] = P.pass(m.s.me, m.s.c, {}), [t2] = P.pass(m.s.mates[0], m.s.c, { sure:true });
  ok(t1 === m.s.c && t2 === m.s.c, 'never his own pass, and never a won Key Pass');
  D.exitMatch();
  const keep = P.PRO.look[1]; P.PRO.look[1] = 1; const c = share(1); const [to, oo] = P.pass(c.s.c, c.s.mates[0], { long:true, skip:[1] }); P.PRO.look[1] = keep;
  ok(to === c.s.me && oo.long === false && json(oo.skip) === '[1]', 'a floater meant for the man further out becomes a flat pass to him');
  D.exitMatch();
  // an offload out of a tackle (the one pass of a teammate's that names men to skip) goes to him only inside the engine's offload
  // range, as every offload does; a pass in open play still reaches him from PRO.far
  {
    const keep = P.PRO.look[1]; P.PRO.look[1] = 1;
    const s = stage({ me:{ x:44, y:46 }, spirit:1 }), far = Math.hypot(s.me.x - s.c.x, s.me.y - s.c.y);
    const [o1] = P.pass(s.c, s.mates[0], { skip:[s.foes[0]] }), [p1] = P.pass(s.c, s.mates[0], {});
    s.me.x = 47; s.me.y = 41; const near = Math.hypot(s.me.x - s.c.x, s.me.y - s.c.y);
    const [o2] = P.pass(s.c, s.mates[0], { skip:[s.foes[0]] });
    P.PRO.look[1] = keep;
    ok(far > K.CONTACT.off.range && near < K.CONTACT.off.range && o1 === s.mates[0] && p1 === s.me && o2 === s.me, `an offload goes to him only within ${K.CONTACT.off.range}m (not from ${far.toFixed(1)}m, yes from ${near.toFixed(1)}m); an open-play pass still reaches him from ${far.toFixed(1)}m`);
    D.exitMatch();
  }
  // a teammate looks for him from at most PRO.far, and, with the hold setting the pass's length (PASS_LEN, src/passing.js) as the game
  // ships, never past the age's longest pass: 18m on Adults. With it off, PRO.far alone
  {
    const PL = K.PASS_LEN, on0 = PL.on, at = d => { const s = stage({ me:{ x:48, y:35 + Math.sqrt(d*d - 4) } }); const r = [Math.hypot(s.me.x - s.c.x, s.me.y - s.c.y)]; PL.on = true; r.push(P.open(s.c, P.PRO.open)); PL.on = false; r.push(P.open(s.c, P.PRO.open)); PL.on = on0; D.exitMatch(); return r; };
    const [d19, on19, off19] = at(19), [d17, on17, off17] = at(17);
    ok(P.PRO.far > PL.max[2] && !on19 && off19 && on17 && off17, `PASS_LEN on: a teammate never looks for him ${d19.toFixed(1)}m away, past the Adults' ${PL.max[2]}m (off: ${off19 ? 'yes' : 'no'}, inside PRO.far ${P.PRO.far}m), and does at ${d17.toFixed(1)}m (${on17 ? 'yes' : 'no'})`);
  }
  // Team Spirit is career-life.js's reader where it is merged, the match's snapshot of it otherwise
  stage({ spirit:0.2 });
  ok(Math.abs(P.spirit() - 0.2) < 1e-9, 'Team Spirit 20 reads 0.2');
  D.exitMatch();
  C.set(null);
}

// 8. set pieces, goal kicks and close-ups
{
  /* Each set piece seeded on its own (2026-11-14): unseeded, its draws follow whatever ran before, and the rerating (Farnham 58) moved the
     career's opponent draw, so a Pro back's auto-played scrum drew the 3.5% scrum penalty (autoScrum), to the other side, who kicked for touch:
     the scrum played for the team, no close-up, but a lineout still under way at 3s. Seeded, each kind's draw is the same whatever runs before it. */
  const setPiece = (o, kind) => {
    reseed(kind === 'scrum' ? 81 : 82);
    const s = stage(o); const M = T.M;
    M.ball.carrier = null; M.ball.state = 'dead';
    (kind === 'scrum' ? T.scrum : T.lineout)(0, 60, 30, 'Test');
    let cut = false; for (let i = 0; i < 60*3 && !cut && M.phase !== 'play'; i++) { T.update(T.STEP); if (M.cut && M.cut.kind === kind) cut = true; }
    const out = { cut, play:M.phase === 'play' && M.ball.state === 'held' };
    D.exitMatch(); return out;
  };
  for (const kind of ['scrum', 'lineout']) {
    const back = setPiece({ pos:'B', num:5 }, kind), fwd = setPiece({ pos:'F', num:2 }, kind), team = setPiece({ pro:false, pos:'B', num:5 }, kind);
    ok(!back.cut && back.play, `Pro Mode, a back: the ${kind} is played for the team, with no close-up`);
    ok(fwd.cut, `Pro Mode, a forward: he plays the ${kind} close-up`);
    ok(team.cut, `Whole Team: the ${kind} close-up, as before`);
  }
  const s = stage({ me:{ x:46, y:43 } });
  D.goalKick(0, 96, 35, 'conversion');
  ok(T.M.goal.kicker === s.me && T.M.cut && T.M.cut.kind === 'goal' && !T.M.goal.watch && T.M.goal.inp, 'he takes the goal kicks, and plays them');
  D.exitMatch();
  C.set(null);
}

// 9. whole matches to full time, and Team Spirit's pull measured
{
  for (const pos of ['B', 'F']) {
    const r = proMatch(pos === 'B' ? 601 : 602, 0.5, { pos, call:0.6 });
    const cr = r.cr, rd = cr.season.results[0];
    ok(r.M.over && cr.season.round === 1 && rd && rd.length === 3, `a Pro Mode match (${pos === 'B' ? 'a back' : 'a forward'}) reaches full time with a scripted player, and goes in the career's table (${r.M.score.join('-')}, ${r.n} steps)`);
    ok(r.ring, 'the ring was on him from the first whistle to the last');
    ok(r.thrown > 0 && r.stats.proCalls > 0, `the ball came to him (${r.thrown} passes, ${r.stats.proCalls} calls)`);
    const kinds = ['scrum', 'lineout'].filter(k => r.sets.has(k));
    if (pos === 'F') ok(kinds.every(k => r.cuts.has(k)), `a forward played his set pieces (${kinds.join(', ') || 'none came up'})`);
    else ok(!r.cuts.has('scrum') && !r.cuts.has('lineout'), `a back's set pieces were played for the team, with no close-up (${kinds.join(', ') || 'none came up'})`);
    D.exitMatch(); C.set(null);
  }
  // the README's numbers are 40 matches a value (the scratch tool behind them is this proBot and proMatch); ten a value here, at the ends
  const per = sp => { let n = 0; for (let i = 0; i < 10; i++) { const r = proMatch(700 + i, sp, { call:0.6 }); n += r.thrown; D.exitMatch(); C.set(null); } return n/10; };
  const lo = per(0.2), hi = per(0.9);
  ok(hi > lo*1.4 && hi - lo > 3, `passes to him a match rise with Team Spirit (${lo.toFixed(1)} at 0.2, ${hi.toFixed(1)} at 0.9)`);
}

// Kids: a My Player career match never moves the hidden Kids rating (his teammates won or lost it, so it says nothing of the
// child's level, and Quick Match and Championship read the same rating); a Whole Team career match still does
{
  const r0 = settings.kidsR;
  const kidsMatch = pro => {
    reseed(640); ready(); settings.diff = 0; settings.kids = true; settings.kidsR = 0.3;
    C.set(C.create({ pos:'B', num:5, club:X.CLUBS[0], proMode:pro })); C.play();
    const M = T.M, kids = !!M.kids;
    const kidsBot = () => { const c = M.cut; if (M.phase === 'cut' && c && !c.duel && c.kind === 'goal') { T.input.jx = T.input.jy = 0; (c.g.type === 'drop' ? dropBot : kickBot)(c, { aim:c.g.aim }); } else bot(0); };   // the harness's bot, with Kids' set aim at a goal kick
    playOut(pro ? () => proBot({ call:0.6 }) : kidsBot);
    const out = { kids, over:M.over, r:settings.kidsR, score:M.score.join('-') };
    D.exitMatch(); C.set(null); ready(); return out;
  };
  const a = kidsMatch(true), b = kidsMatch(false);
  settings.kidsR = r0;
  ok(!a.kids && a.over && a.r === 0.3, `Kids, My Player: the match plays at Easy, not Kids (${a.score}), and leaves the Kids rating at 0.3 (${a.r})`);
  ok(b.kids && b.over && b.r !== 0.3, `Kids, Whole Team: the match (${b.score}) moves it, as before (0.3 to ${b.r})`);
}
// Kids, My Player: the match plays at Easy, so a tackle your side breaks at a sprint has Easy's rule (CONTACT.fend.easy: 20 Dec 2026, the
// owner's "Also weaken sprint fends"), as it has the with-ball trim (SPRINT.mulBall[0]); a Whole Team career on Kids keeps the Fend at a
// sprint. Staged on the started match, a man of yours against one of theirs, on the same draws each time: at a sprint his Fends are the
// power-and-margin rule's (the career's ratings give him a power edge on some), as many as without the sprint; fend.easy null gives the rest back
{
  const r0 = settings.kidsR, F = K.CONTACT.fend, E = F.easy;
  const tally = sprinting => {
    reseed(1811); const m = T.M, c = m.players.find(p => p.team === 0), q = m.players.find(p => p.team === 1);
    let n = 0, fends = 0, hard = 0;
    for (let i = 0; i < 4000; i++) {
      Object.assign(c, { x:60, y:35, vx:8, vy:0, down:0, bind:null, stumble:0, stumbleMul:1, sprinting });
      Object.assign(q, { x:61.3, y:35, vx:-4, vy:0, down:0, bind:null, tcd:0 });
      m.phase = 'play'; m.ball.state = 'held'; m.ball.carrier = c; m.contact = null;
      const f0 = m.stats.fends || 0, k = K.commitTackle(q, c, 'ai');
      if (k.tier !== 'broken') { K.releaseBind(k); continue; }
      n++; if ((m.stats.fends || 0) > f0) fends++; else if (c.stumble === E[0] && c.stumbleMul === E[1]) hard++;
    }
    return { n, fends, hard };
  };
  const sprintBreaks = pro => {
    reseed(641); ready(); settings.diff = 0; settings.kids = true; settings.kidsR = 0.3;
    C.set(C.create({ pos:'B', num:5, club:X.CLUBS[0], proMode:pro })); C.play();
    const kids = !!T.M.kids, now = tally(true), walk = tally(false); F.easy = null; const old = tally(true); F.easy = E;
    D.exitMatch(); C.set(null); ready(); return { kids, now, walk, old };
  };
  const a = sprintBreaks(true), b = sprintBreaks(false);
  settings.kidsR = r0;
  ok(!a.kids && a.now.n > 1000 && a.now.n === a.walk.n && a.now.fends === a.walk.fends && a.now.fends < a.now.n && a.now.hard === a.now.n - a.now.fends, `Kids, My Player, at Easy: a tackle broken at a sprint is no Fend on its own (${a.now.fends} of ${a.now.n}, the rule's, as ${a.walk.fends} without the sprint), the rest the harder stumble (${a.now.hard})`);
  ok(a.old.n === a.now.n && a.old.fends === a.old.n, `and with fend.easy null every one is a Fend again (${a.old.fends} of ${a.old.n})`);
  ok(b.kids && b.now.n > 1000 && b.now.fends === b.now.n, `Kids, Whole Team: at a sprint every broken tackle is still a Fend (${b.now.fends} of ${b.now.n})`);
}

// 10. the new player screen
{
  const src = readGameSource(), html = src.slice(src.indexOf('id="s-career-new"'), src.indexOf('id="s-career"'));
  ok(/<span class="lbl">Play as<\/span><div class="seg" id="cn-mode"><button>Whole Team<\/button><button>My Player<\/button><\/div>/.test(html), 'New Player: Play as, Whole Team first, My Player second, one balanced row of two');
  ok(html.indexOf('id="cn-mine"') < html.indexOf('id="cn-mode"') && html.indexOf('id="cn-mode"') < html.indexOf('class="cr-form"') && html.indexOf('class="cr-form"') < html.indexOf('id="cn-go"'), 'under Your Player and Team on the left, so Start Career stays in view on the right');
  T.debug.settings().myClub = 'FAR';   // My Team's club as a fixture: since 1.10 a new game has none, and Start Career with no club opens the club picker first (tools/links.mjs)
  C.set(null); C.newOpen();
  ok(P.draft().proMode === false, 'Whole Team is picked to start');
  $('cn-go').click();
  ok(C.get() && C.get().proMode === false, 'Start Career as it comes: Whole Team');
  C.set(null); C.newOpen(); P.modePick(1);
  ok(P.draft().proMode === true, 'My Player picks Pro Mode');
  $('cn-go').click();
  ok(C.get() && C.get().proMode === true && JSON.parse(memory['tryline.v1']).career.proMode === true, 'and Start Career makes a Pro Mode career, saved');
  P.modePick(0); ok(P.draft().proMode === false, 'Whole Team picks it back');
  C.set(null);
}

// 11. and still, with Pro Mode played, nothing else moved
{ const a = nonCareer(), b = team(), m = team(true);
  ok(json([a, b, m]) === json(PIN), `after Pro Mode matches, other matches and Whole Team careers still play exactly as before (${a} / ${b} / ${m})`); }

console.log(`Career Pro: ${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

// Skip to Full Time (src/skip-time.js; the owner, 25 Dec 2026: "let's just skip the rest of the game, whatever the result is, and
// continue"). Headless, seeded:
//   1. where it is offered: Quick Match, a Championship, a cup, a career, a Head Coach Test and Kids; never Two Player, Skill Games, a
//      tutorial card or a match that is over; and beside Quit only then
//   2. it asks once: the score now and that the result stands, a double tap only asks, and Quit and Skip never both armed
//   3. from anywhere: open play, a ruck, each close-up (the four duels, a scrum, a lineout, a maul, a goal kick aimed, a goal kick watched,
//      a drop goal), the penalty card and a try just scored, it always reaches full time, by the engine's own steps, in slices, nothing
//      taken off the score, no half-time screen, no reel by itself, and hands the match back as it was
//   4. full time is recorded as a played match is: the Championship's round, the cup, the career's fixture, the Test
//   5. nothing personal from the computer's play: records, medals, your career player's deeds and the Kids level, and what you had done kept
// node tools/skip-time.mjs       (SEED=7 unless set; VERBOSE=1 lists every check)
process.env.SEED ??= '7';
const { T, reseed, bot } = await import('./harness.mjs');
const D = T.debug, X = T.teams, K = T.skip, B = T.matchday, $ = id => document.getElementById(id), M = () => T.M;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
const S = D.settings(); Object.assign(S, { sound:false, commentary:false, presentation:true, played:99, finished:3, half:0, diff:1, kids:false, tut:D.TUT_IDS.slice() });
T.store.setTier('full');
K.SKIP.least = 0;
const later = () => { D.CONFIRM.at = 0; };                 // as if the hold after the first tap had passed
const begin = (seed, o, champ = false) => { reseed(seed); D.startMatch(o?.a ?? X.CLUBS[0], o?.b ?? X.CLUBS[1], champ, o); B.skip(); return M(); };
const play = secs => { for (let i = 0; i < secs*60 && !M().over; i++) { bot(0); T.update(T.STEP); } };
const run = () => { let n = 0; while (K.running() && n < 1e5) { K.frame(); n++; } return n; };
const skip = () => { D.pause(); $('pz-skip').click(); later(); $('pz-skip').click(); };

/* 1. where */
{
  begin(1); D.pause();
  ok(K.on() && !$('pz-skip').hidden && !$('pz-leave').classList.contains('one'), 'Quick Match offers it on the pause card, beside Quit');
  M().tut = { id:'past', seat:0, step:0 }; K.offer(); ok(!K.on() && $('pz-skip').hidden, 'not while a tutorial card is up'); M().tut = null; D.resume();
  begin(2, { two:true }); D.pause(); ok(!K.on() && $('pz-skip').hidden && $('pz-leave').classList.contains('one') && !K.start(), 'never in Two Player: Quit has the row'); D.exitMatch();
  T.practice.start('kick'); ok(!K.on() && !K.start(), 'never in Skill Games'); T.practice.leave();
  S.kids = true; S.diff = 0; begin(3); ok(M().kids && K.on(), 'Kids too'); D.exitMatch(); S.kids = false; S.diff = 1;
  D.goHome(); ok(!K.on(), 'nor over the menus');
}
/* 2. it asks once */
{
  D.CONFIRM.gap = 500;                                     // the harness presses a two-tap confirm twice in one turn: here the gap is the game's own
  begin(4); M().score = [12, 7]; D.pause(); const b = $('pz-skip'), q = $('pz-quit');
  ok(/Skip to Full Time/.test(b.innerHTML), 'Skip to Full Time');
  b.click(); ok(/Again to Skip/.test(b.innerHTML) && /12.–.7 Now\. The Result Stands/.test(b.innerHTML) && M().paused, 'the first tap asks: the score now, and that the result stands');
  b.click(); ok(!K.running() && M().paused, 'a double tap only asks');
  q.click(); ok(/Again to Quit/.test(q.textContent) && /Skip to Full Time/.test(b.innerHTML), 'Quit asked: Skip is not');
  b.click(); ok(q.textContent === 'Quit Match' && /Again to Skip/.test(b.innerHTML), 'and the other way');
  D.resume(); D.pause(); ok(/Skip to Full Time/.test(b.innerHTML), 'paused afresh it asks again'); D.exitMatch();
}
/* 3. from anywhere */
const from = {
  'the kick-off':() => {}, 'open play':() => play(20), 'the second half':() => { play(20); M().half = 2; }, 'the last play':() => { play(5); M().half = 2; M().clock = M().halfLen + 1; M().hooter = true; },
  'a scrum':() => { play(8); T.scrum(0, 60, 30); for (let i = 0; i < 100 && M().cut?.kind !== 'scrum'; i++) T.update(T.STEP); },
  'a lineout':() => { play(8); T.lineout(1, 60, 5); for (let i = 0; i < 100 && M().cut?.kind !== 'lineout'; i++) T.update(T.STEP); },
  'a goal kick being aimed':() => { play(8); D.goalKick(0, 88, 30, 'penalty'); }, 'their goal kick':() => { play(8); D.goalKick(1, 30, 40, 'penalty'); },
  'a drop goal':() => { T.kick.stageDrop({ x:90, y:35 }); T.kick.startDropCut(M().ball.carrier); },
  'the penalty card':() => { play(8); D.openPenalty(80, 30, 30); },
  'a try just scored':() => { play(8); T.arcade.scoreTry(M().players[3]); },
};
for (const k of ['past', 'pass', 'tackle', 'block']) from['the duel ' + k] = () => { play(8); T.forceDuel(k, 0); };
for (const [name, go] of Object.entries(from)) {
  begin(20 + name.length); go();
  const m = M(), was = m.score.slice(), steps = m.stepN, cut = m.cut ? m.cut.kind : '', side = m.side.map(s => [s.human, s.level]);
  const wants = { 'a scrum':'scrum', 'a lineout':'lineout', 'a goal kick being aimed':'goal', 'their goal kick':'goal', 'a drop goal':'goal' }[name] || (name.startsWith('the duel ') ? name.slice(9) : null);
  if (wants) ok((m.cut?.duel ? m.cut.kind : cut) === wants, `${name}: its close-up is open (${cut})`);
  skip(); ok(K.running() && !$('m-skip').hidden && $('m-pause').hidden, `${name}: the card says it is playing on`);
  let halves = 0; const show = $('m-break'); show.hidden = true;
  let frames = 0; while (K.running() && frames < 1e5) { K.frame(); frames++; if (K.running() && !show.hidden) halves++; }
  ok(M() === m && m.over && !show.hidden && $('m-skip').hidden, `${name}: full time (${m.score.join('-')}, ${m.stepN - steps} steps, ${frames} frames)`);
  ok(m.score[0] >= was[0] && m.score[1] >= was[1] && !halves && !B.watching(), `${name}: nothing taken off, no half-time screen, no reel by itself`);
  ok(JSON.stringify(m.side.map(s => [s.human, s.level])) === JSON.stringify(side) && m.role.join() === 'human,cpu' && !m.headless && !m.skip && m.skipped, `${name}: the match handed back as it was`);
  D.exitMatch();
}
{ /* a maul, and Pause and the app going away do nothing to it */
  let done = false;
  for (let s = 0; s < 40 && !done; s++) { begin(400 + s); for (let i = 0; i < 60*100 && !M().over && !done; i++) { const c = M().contact; if (c && !c.maul && c.c.team === 0 && T.maul.can(c)) T.maul.press(0); else bot(0); T.update(T.STEP); if (M().cut?.kind === 'maul') { done = true; const m = M(); skip(); D.pause(); ok(!m.paused, 'nothing pauses it'); run(); ok(m.over, 'a maul: full time'); } } D.exitMatch(); }
  ok(done, 'a maul was reached');
  begin(60); play(5); K.SKIP.slice = 0.01; skip(); const n = run(); K.SKIP.slice = 12; ok(n > 100, `in slices, a frame each, on a slow phone (${n})`); D.exitMatch();
  begin(61); S.presentation = true; skip(); run(); const d = B.state(), t = M().tries[0] + M().tries[1]; ok(!d.reel || d.reel.filter(c => !c.kick && !c.tackle).every(c => c.number <= t), `its tries are in the reel for the button (${d.reel?.length || 0} clips, ${t} tries)`); D.exitMatch();
}
/* 4. recorded as a played match */
{
  X.newChamp(X.NATIONS[0], X.NATIONS.slice(1)); const c = X.champ(), r = c.round, p = c.fixtures[r].find(x => x.includes(c.user)), opp = p.find(i => i !== c.user);
  begin(70, { a:c.teams[c.user], b:c.teams[opp] }, true); M().score = [20, 0]; skip(); run();
  const row = c.results.at(-1)[0]; ok(c.round === r + 1 && [row.hs, row.as].sort().join() === M().score.slice().sort().join(), `the Championship has the round and its score (${M().score.join('-')})`); D.exitMatch(); X.setChamp(null);
  T.career.start({ name:'Sam', pos:'B', num:10, league:'sur', cat:'men', proMode:true, club:X.CLUBS[3] }); const cr = T.career.get();
  T.career.open(); if (T.careerLife.dilemma(cr)) T.careerLife.pick(0); T.careerLife.settle(); reseed(71); T.career.play(); B.skip();
  ok(M().career && K.on(), 'a career match offers it'); M().careerDeeds = { tries:1, tackles:2, goals:0 }; const n = cr.totals.matches, round = cr.season.round;
  skip(); run(); ok(M().careerDone && cr.season.round === round + 1 && cr.totals.matches === n + 1, 'the career has the fixture');
  ok(M().careerDeeds.tries === 1 && M().careerDeeds.tackles === 2 && cr.totals.tries === 1 && cr.totals.tackles === 2, 'your career player has what he did before the skip, and nothing after'); ok(M().careerPro === true, 'and Pro Mode is as it was'); D.exitMatch(); T.career.set(null);
  const H = T.coach; H.end(); H.start({ nat:'ENG', cat:'men', seed:5 }); H.squadSet(H.squadPick(H.get())); H.announce(); reseed(72); const went = H.play();
  if (went) { B.skip(); ok(K.on(), 'a Head Coach Test offers it'); const at = H.get().totals.tests; skip(); run(); ok(M().hc.done && H.get().totals.tests === at + 1 && !H.get().live, 'the Test is in, played through, nothing left to finish without you'); D.exitMatch(); } else ok(false, 'a Head Coach Test started');
  H.end();
}
/* 5. nothing personal from the computer's play */
{
  const L = T.locker, A = T.awards, wipe = () => { L.set(L.fresh()); A.read(null); }, n = id => L.count(id);
  wipe(); S.finished = 3; begin(80); skip(); run(); const m = M(), mine = A.values();
  ok(m.tries[0] + m.tries[1] > 0 && !Object.keys(mine).length && L.FEATS.every(f => !n(f.id)), `skipped at the kick-off (${m.score.join('-')}): no record and no medal`);
  ok(S.finished === 3, 'and not a match finished for the Your Ball sign'); D.exitMatch();
  wipe(); begin(81); Object.assign(M(), { tries:[3, 0], score:[15, 0] }); M().longestRun = 40; M().stats.tk.made[0] = 6; skip(); run();
  ok(n('hat') === 1 && A.values().tries === 3 && A.values().carry === 40 && A.values().tackles === 6, 'what you had done by then counts: the hat-trick, the tries, the run and the tackles'); ok(!n('clean') && !n('comeback') && !n('golden'), 'and nothing that needed the result'); D.exitMatch();
  wipe(); begin(82); M().score = [20, 0]; skip(); ok(L.event('euro') === true, 'a cup won from the lead you had: its medal'); run(); D.exitMatch();
  wipe(); begin(83); M().score = [0, 20]; skip(); ok(L.event('euro') === false, 'and not when the computer had to win it'); run(); D.exitMatch(); wipe();
  S.kids = true; S.diff = 0; S.kidsR = 0.4; begin(84); M().score = [40, 0]; skip(); run(); ok(S.kidsR === 0.4, 'the Kids level stays where it was'); D.exitMatch(); S.kids = false; S.diff = 1;
}
console.log(`Skip to Full Time: ${passed} checks${failed ? ', ' + failed + ' FAILED' : ', all passed'}.`);
process.exit(failed ? 1 : 0);

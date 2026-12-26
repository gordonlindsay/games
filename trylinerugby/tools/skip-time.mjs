// Skip to Full Time (src/skip-time.js; the owner, 25 Dec 2026: "let's just skip the rest of the game, whatever the result is, and
// continue"). Headless, seeded:
//   1. where it is offered: Quick Match, a Championship, a cup, a career, a Head Coach Test and Kids; never Two Player, Skill Games, a
//      tutorial card or a match that is over; under Resume, beside Tactics in a match you coach (26 Dec 2026)
//   2. it asks once: the score now and that the result stands, a double tap only asks, and Quit and Skip never both armed
//   3. from anywhere: open play, a ruck, each close-up (the four duels, a scrum, a lineout, a maul, a goal kick aimed, a goal kick watched,
//      a drop goal), the penalty card and a try just scored, it always reaches full time, by the engine's own steps, in slices, nothing
//      taken off the score, no half-time screen, no reel by itself, and hands the match back as it was
//   4. full time is recorded as a played match is: the Championship's round, the cup, the career's fixture, the Test
//   5. nothing personal from the computer's play: records, medals, your career player's deeds and the Kids level, and what you had done kept
//   6. in Chromium (TRYLINE_PLAYWRIGHT=1), at 844x390, 667x375 and 568x320 in five languages, by taps and the game's own loop: the pause card
//      whole with nothing scrolling, before and after it is asked, Skip and Quit as wide as each other and 44px or more, Resume, Skip, the
//      switches, the camera and Quit in that order; your own try replayed with
//      its Skip button inside the screen, then the conversion; half time's reel, a double tap on Skip not pressing Second Half; then
//      Skip to Full Time to the full-time screen. SHOTS=<dir> keeps the pictures
// node tools/skip-time.mjs       (SEED=7 unless set; VERBOSE=1 lists every check)
import { ALL_LANGS } from './langs.mjs';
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
  ok(K.on() && !$('pz-skip').hidden && $('pz-tac').hidden && !$('pz-leave').hidden && $('pz-leave').classList.contains('one'), 'Quick Match offers it on the pause card, a row to itself');
  M().tut = { id:'past', seat:0, step:0 }; K.offer(); ok(!K.on() && $('pz-skip').hidden, 'not while a tutorial card is up'); M().tut = null; D.resume();
  begin(2, { two:true }); D.pause(); ok(!K.on() && $('pz-skip').hidden && $('pz-leave').hidden && !K.start(), 'never in Two Player: no row for it'); D.exitMatch();
  { const U = T.coach; U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); U.playGo(); D.pause(); ok(K.on() && !$('pz-skip').hidden && !$('pz-tac').hidden && !$('pz-leave').hidden && !$('pz-leave').classList.contains('one'), 'a Test you play: Tactics and Skip to Full Time side by side'); D.resume(); D.exitMatch(); U.end(); D.goHome(); }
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
  if (went) { B.skip(); ok(K.on(), 'a Head Coach Test offers it'); const at = H.get().totals.tests; skip(); run(); ok(M().hc.done && H.get().totals.tests === at + 1 && !H.get().live, 'the Test is in, played through, nothing left to finish without you');
    const starts = k => H.get().pool.reduce((n, m) => n + (m[k] | 0), 0); ok(Array.isArray(M().hc.ht) && M().hc.ht.length === 2 && !H.talkUp(), 'its half-time score is kept for the full-time talk, and no half-time talk came up'); ok(starts('sw') === 7 && !starts('sp'), 'skipped in the first half: seven starts watched, none played'); D.exitMatch();
    if (H.play()) { B.skip(); M().half = 2; skip(); run(); ok(starts('sp') === 7, 'and skipped in the second half: played'); D.exitMatch(); } else ok(false, 'a second Test starts'); } else ok(false, 'a Head Coach Test started');
  H.end();
}
/* 5. nothing personal from the computer's play */
{
  const L = T.locker, A = T.awards, wipe = () => { L.set(L.fresh()); A.read(null); }, n = id => L.count(id);
  wipe(); S.finished = 3; begin(80); skip(); run(); const m = M(), mine = A.values();
  ok(m.score[0] + m.score[1] > 0 && !Object.keys(mine).length && L.FEATS.every(f => !n(f.id)), `skipped at the kick-off (${m.score.join('-')}): no record and no medal`);
  ok(S.finished === 3, 'and not a match finished for the Your Ball sign'); D.exitMatch();
  wipe(); begin(81); Object.assign(M(), { tries:[3, 0], score:[15, 0] }); M().longestRun = 40; M().stats.tk.made[0] = 6; skip(); run();
  ok(n('hat') === 1 && A.values().tries === 3 && A.values().carry === 40 && A.values().tackles === 6, 'what you had done by then counts: the hat-trick, the tries, the run and the tackles'); ok(!n('clean') && !n('comeback') && !n('golden'), 'and nothing that needed the result'); D.exitMatch();
  wipe(); begin(82); M().score = [20, 0]; skip(); ok(L.event('euro') === true, 'a cup won from the lead you had: its medal'); run(); D.exitMatch();
  wipe(); begin(83); M().score = [0, 20]; skip(); ok(L.event('euro') === false, 'and not when the computer had to win it'); run(); D.exitMatch(); wipe();
  // a title that was safe, whatever the match skipped came to, and a season's (26 Dec 2026: after one skip behind, the next medal was refused weeks on)
  { const X = T.teams, K = T.cups, six = X.NATIONS.slice(0, 6), win = (h, a, me, big) => (h === me ? { h, a, hs:big, as:0, ht:5, at:0 } : a === me ? { h, a, hs:0, as:big, ht:0, at:5 } : { h, a, hs:10, as:10, ht:1, at:1 });
    const table = lastBig => { X.newChamp(six[0], six.slice(1)); const c = X.champ(); c.results = c.fixtures.map((rd, r) => rd.map(([h, a]) => win(h, a, c.user, r < 4 ? 40 : lastBig))); c.round = 5; return c; };
    ok(L.safe(table(0)) === true, 'four wins of five: the title is safe'); const c = table(3); for (let r = 0; r < 3; r++) c.results[r] = c.results[r].map(m => ({ ...m, hs:10, as:10, ht:1, at:1 })); ok(L.safe(c) === false, 'and not where the last match won it');
    wipe(); begin(85); M().score = [0, 20]; skip(); ok(L.event('champ', true) === true && L.event('callup', true) === true, 'behind, and a title that was safe or a call-up: its medal'); run(); D.exitMatch(); X.newChamp(six[0], six.slice(1)); D.goHome(); wipe(); void K; }
  S.kids = true; S.diff = 0; S.kidsR = 0.4; begin(84); M().score = [40, 0]; skip(); run(); ok(S.kidsR === 0.4, 'the Kids level stays where it was'); D.exitMatch(); S.kids = false; S.diff = 1;
}
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const [{ createRequire }, fs, http, path, { fileURLToPath }] = await Promise.all([import('node:module'), import('node:fs'), import('node:http'), import('node:path'), import('node:url')]);
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(fs.readFileSync(file)); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), url = `http://127.0.0.1:${server.address().port}/index.html`;
  for (const [w, h, spoken] of ALL_LANGS ? [[844, 390, ['en']], [667, 375, ['fr', 'es']], [568, 320, ['fr', 'it', 'ja', 'en']]] : [[844, 390, ['en']], [667, 375, ['en']], [568, 320, ['en']]]) for (const lang of spoken) {
    const at = `${w}x${h} ${lang}: `, ctx = await browser.newContext({ viewport:{ width:w, height:h }, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    const shot = async n => { if (process.env.SHOTS) await page.screenshot({ path:path.join(process.env.SHOTS, `skip-${n}-${w}-${lang}.png`) }); }, wait = ms => page.waitForTimeout(ms), till = f => page.waitForFunction(f, null, { timeout:60000 });
    await page.goto(url, { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    await page.evaluate(l => { const T = __tryline; T.lang.set(l); T.lang.page(); Object.assign(T.debug.settings(), { sound:false, commentary:false, played:9, finished:9, diff:1, kids:false, coach:false, hints:false, half:0, tut:T.debug.TUT_IDS.slice() }); T.debug.startMatch(0, 1, false); T.matchday.skip(); }, lang);
    const score = team => page.evaluate(team => { const T = __tryline, m = T.M, dir = team ? -1 : 1, fin = team ? 9.6 : 110.4, c = m.players[team*7 + 3]; Object.assign(m, { phase:'play', set:null, cut:null, contact:null }); m.players.forEach((q, i) => { if (q !== c) Object.assign(q, { x:fin - dir*(12 + 3*(i%7)), y:8 + 8*(i%7), vx:0, vy:0, down:0, bind:null }); });
      Object.assign(c, { y:team ? 10 : 50, vx:8*dir, vy:0, fx:dir, fy:0, down:0, bind:null }); Object.assign(m.ball, { state:'held', carrier:c, y:c.y, z:0, f:null }); T.matchday.state().rolling = null; for (let i = 230; i >= 1; i--) { m.stepN++; c.x = m.ball.x = fin - 8*dir*i/60; T.matchday.record(1/60); } c.x = m.ball.x = fin; T.arcade.scoreTry(c); }, team);
    const box = id => page.evaluate(id => { const e = document.getElementById(id), r = e.getBoundingClientRect(); return { x:r.left, y:r.top, w:r.width, h:r.height, b:r.bottom, cut:e.scrollWidth > e.clientWidth + 1, size:parseFloat(getComputedStyle(e.querySelector('.hsub') || e).fontSize) }; }, id);
    await score(0); await till(() => __tryline.matchday.watching()); await wait(600); await shot('try'); let b = await box('md-replay-close');
    ok(b.w >= 44 && b.h >= 44 && b.y >= 0 && b.b <= h && !b.cut, at + 'your try replayed at once, its Skip a real button on the screen');
    await page.tap('#md-replay-close'); await till(() => __tryline.M.cut?.kind === 'goal'); ok(true, at + 'then the conversion');
    await page.tap('#b-pause'); await wait(150);
    // a controller: Down from Skip to Full Time is Sound, Right from it Commentary and Hints, Down from any of them the camera in use, then Quit Match; the ring whole on each switch
    const ring = await page.evaluate(() => {
      const T = __tryline, $ = id => document.getElementById(id), id = e => e && (e.id || e.textContent), at = e => { T.home.ring(e); const c = getComputedStyle(e); return [parseFloat(c.outlineOffset) <= -3, c.outlineColor !== c.backgroundColor]; };
      T.home.ring($('pz-skip')); const way = [[0, 1], [1, 0], [1, 0], [0, 1], [0, 1], [0, -1], [0, -1], [0, -1], [0, -1]].map(([x, y]) => { const e = T.navMove(0, x, y); return e && e.closest('#pz-cam') ? 'camera ' + e.getAttribute('aria-pressed') : id(e); });
      const on = ['pz-sound', 'pz-commentary', 'pz-h0'].map($), out = { way, on:on.map(at), rows:['pz-resume', 'pz-skip', 'pz-sound', 'pz-cam', 'pz-quit'].map(i => Math.round((i === 'pz-cam' ? $(i).querySelector('button') : $(i)).getBoundingClientRect().top)), small:parseFloat(getComputedStyle($('pz-sound')).fontSize) < parseFloat(getComputedStyle($('pz-skip')).fontSize) }; T.home.ring(null); return out;
    });
    ok(ring.way.join() === 'pz-sound,pz-commentary,pz-h0,camera true,pz-quit,camera true,pz-sound,pz-skip,pz-resume' && ring.on.flat().every(Boolean), at + 'a controller goes down the pause card and back up, and its ring shows on each switch (' + JSON.stringify(ring.way) + ')');
    ok(ring.rows.every((y, i) => !i || y > ring.rows[i - 1] + 30) && ring.small, at + `Resume, Skip, the smaller switches, the camera, Quit, in that order (${ring.rows})`);
    for (const asked of [false, true]) { if (asked) { await page.tap('#pz-skip'); await wait(100); } const s = await box('pz-skip'), q = await box('pz-quit'), over = await page.evaluate(() => { const m = document.getElementById('m-pause'); return m.scrollHeight - m.clientHeight; });
      await shot(asked ? 'asked' : 'pause'); ok(over <= 0 && Math.abs(s.w - q.w) < 1 && Math.abs(s.h - q.h) < 1 && s.h >= 43.9 && !s.cut && !q.cut && s.size >= 11, at + (asked ? 'asked' : 'the pause card') + `: Skip and Quit equal halves, nothing scrolls (${s.w.toFixed(0)}x${s.h.toFixed(0)}, ${over})`); }
    await page.tap('#pz-resume'); await score(1); await page.evaluate(() => { const m = __tryline.M; Object.assign(m, { phase:'play', set:null, cut:null }); __tryline.arcade.endHalf(); });
    await till(() => __tryline.matchday.watching()); await wait(700); await shot('half'); b = await box('md-replay-close');
    for (let i = 0; i < 2; i++) await page.touchscreen.tap(b.x + b.w/2, b.y + b.h/2); await wait(250);
    ok(await page.evaluate(() => !__tryline.matchday.watching() && __tryline.M.phase === 'break' && document.getElementById('br-go').checkVisibility()), at + 'half time: Skip ends the reel, and a double tap on it is not Second Half');
    await wait(800); await page.evaluate(() => { const A = __tryline.matchday; A.watch(true); const w = A.state().watch; w.n = w.list.length - 1; w.at = w.list[w.n]; w.t = w.length - 0.2; }); await till(() => !__tryline.matchday.watching()); await page.touchscreen.tap(b.x + b.w/2, b.y + b.h/2); await wait(200);
    ok(await page.evaluate(() => __tryline.M.phase === 'break'), at + 'nor is a tap aimed at Skip as the last try ends by itself');
    await wait(800); await page.tap('#br-go'); await wait(200); await page.tap('#b-pause'); await wait(100); await page.tap('#pz-skip'); await wait(700); await page.tap('#pz-skip'); await wait(60); const card = await page.evaluate(() => document.getElementById('m-skip').checkVisibility()); await shot('on');
    await till(() => __tryline.M.over && document.getElementById('m-break').checkVisibility()); await wait(150); await shot('full');
    ok(card && await page.evaluate(() => !__tryline.matchday.watching() && document.getElementById('br-go').checkVisibility() && !document.getElementById('br-reel').hidden), at + 'Skip to Full Time: the card, then the full-time screen with the reel left to its button'); ok(!errors.length, at + 'no errors ' + errors.join(' ')); await ctx.close();
  }
  await browser.close(); server.close();
})();
console.log(`Skip to Full Time: ${passed} checks${failed ? ', ' + failed + ' FAILED' : ', all passed'}.`);
process.exit(failed ? 1 : 0);

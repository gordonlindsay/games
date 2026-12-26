// The full-time card: both sides, and only numbers the match counted. Exits 1 on any failure.
// node tools/postmatch.mjs            (SEED=11 unless set)
process.env.SEED ??= '11';
const { T } = await import('./harness.mjs');
const STEP = T.STEP, M = () => T.M, D = T.debug, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } };
const near = (a, b, e) => Math.abs(a - b) <= e;
const fresh = (o = {}) => { T.newMatch(0, 1, { halfLen:240, diff:1, headless:true, duels:'live', ...o }); D.setMode('match'); };

const text = () => $('br-stats').innerHTML;
const paint = (patch, kind = 'full') => {
  const S = M().stats;
  Object.assign(S, patch);
  if (kind === 'full') M().seriesDone = true;   // showing the card must not move a two-player series
  D.showBreak(kind);
  return text();
};

fresh();
M().score = [19, 12]; M().tries = [3, 2];
{
  paint({
    conv:{ att:[3, 2], made:[2, 1] }, pen:{ att:[1, 0], made:[0, 0] },
    tk:{ att:[14, 11], made:[11, 7] }, duelN:{ att:[4, 0], won:[3, 0] }, gain:[142.4, -2.2],
  });
  M().stats.dg.att = [1, 0]; M().stats.dg.made = [1, 0];
  const html2 = paint({});
  ok(!$('br-stats').hidden && html2.includes('Conversions') && html2.includes('2/3') && html2.includes('1/2'), `conversions are made of attempted (${html2})`);
  ok(html2.includes('Penalty Goals') && html2.includes('0/1') && html2.includes('Drop Goals') && html2.includes('1/1'), 'penalty goals and drop goals show when someone attempted one');
  ok(html2.includes('Tackles') && html2.includes('11/14') && html2.includes('7/11'), 'tackles are made of attempted, by side');
  ok(html2.includes('3/4') && html2.includes('\u2013'), 'your duels are won of attempted, and the computer has a dash');
  ok(html2.includes('142') && html2.includes('\u22122') && html2.includes('Metres Made'), `metres are whole, and a side driven back reads negative (${html2})`);
  ok(html2.includes('>ENG<') && html2.includes('>FRA<') && !html2.includes('<button'), 'the columns are the team codes, and the table is not a button');
  ok($('br-tries').textContent === 'England Win · Tries 3 – 2' && $('br-go').textContent === 'Continue' && $('br-row').hidden, 'the result line and Continue are unchanged');
  D.showBreak('half');
  ok($('br-stats').hidden && $('br-eyebrow').textContent === 'Half Time' && $('br-go').textContent === 'Second Half', 'half time hides the stats');
  D.showBreak('full');
  $('br-go').click();
  ok($('m-break').hidden && !$('s-home').hidden, 'Continue is still one press back to the menu');
}

D.setMode('menu'); D.openJoin();
{
  const sel = D.twoSel(); sel.teams = [T.teams.NATIONS[0], T.teams.NATIONS[1]]; sel.levels = [1, 1];
  D.startTwo(); M().headless = true;
  M().score = [15, 17]; M().tries = [3, 3];
  M().stats.dg.att = [0, 0]; M().stats.dg.made = [0, 0];
  const html = paint({
    conv:{ att:[3, 3], made:[1, 2] }, pen:{ att:[0, 0], made:[0, 0] },
    tk:{ att:[6, 8], made:[4, 5] }, duelN:{ att:[3, 2], won:[2, 0] }, gain:[40, 55],
  });
  ok(html.includes('2/3') && html.includes('0/2') && !html.includes('\u2013') && !html.includes('Penalty Goals') && !html.includes('Drop Goals'), `two player: both duel columns, and empty kick rows stay off (${html})`);
  ok($('br-tries').textContent === 'Player 2 Wins · Tries 3 – 3' && $('br-go').textContent === 'Rematch' && !$('br-row').hidden, 'Rematch and Change Teams stay where they were');
  const series = D.series().w.slice();
  $('br-go').click();
  ok($('m-break').hidden && M().phase !== 'break' && M().nat[0].id === 'ENG' && M().nat[1].id === 'FRA' && D.series().w[0] === series[0] && D.series().w[1] === series[1], 'Rematch is still one press, the same teams, and does not count the match twice');
}

// the counts themselves
fresh({ auto:true, humans:[false, false], duels:'off' });
D.goalKick(0, 99, 35, 'conversion');
ok(M().stats.conv.att[0] === 1 && M().stats.pen.att[0] === 0 && M().stats.gk.att[0] === 1, 'a conversion attempt is counted apart from penalty goals');
{
  let n = 0; while (M().goal && !M().goal.judged && n++ < 800) T.update(STEP);
  ok(M().stats.conv.made[0] === M().stats.gk.made[0] && M().stats.conv.made[0] === (M().score[0] >= 2 ? 1 : 0), `a conversion is made only when it scores (${M().stats.conv.made[0]}, gk ${M().stats.gk.made[0]}, score ${M().score[0]})`);
}
D.goalKick(1, 21, 40, 'penalty');
ok(M().stats.pen.att[1] === 1 && M().stats.conv.att[1] === 0 && M().stats.gk.att[1] === 1, 'a penalty goal attempt is not a conversion');

fresh({ duels:'off' });
{
  const c = M().players[0], q = M().players[7];
  c.x = 60; c.y = 35; c.vx = 4; c.vy = 0; c.fx = 1; c.fy = 0; q.x = 61.2; q.y = 35; q.vx = -2; q.vy = 0;
  T.contact.commitTackle(q, c, 'ai');
  ok(M().stats.tk.att[1] === 1 && M().stats.tk.att[0] === 0, 'the tackle attempt is the tackler\'s, not the carrier\'s');
  ok(M().stats.tk.made[1] === (M().contact ? 1 : 0), `a made tackle counts and a broken one does not (made ${M().stats.tk.made[1]}, contact ${!!M().contact})`);
}

fresh({ auto:true, humans:[false, false], duels:'off' });
{
  const p = M().players[0];
  M().phase = 'play'; M().ball.state = 'held'; M().ball.carrier = p;
  p.x = 40; p.y = 20; p.vx = 0; p.vy = 0; p.down = 0; p.bind = null; p.fx = 1; p.fy = 0;
  for (const o of M().players) if (o !== p) { o.x = 100; o.y = 60; }
  const x0 = p.x;
  T.contact.moveAll(STEP);
  ok(M().stats.gain[0] > 0 && near(M().stats.gain[0], p.x - x0, 1e-6), `metres are the ground made while carrying (${M().stats.gain[0]}, moved ${(p.x - x0).toFixed(3)})`);
  const g0 = M().stats.gain[0];
  p.vx = -8; T.contact.moveAll(STEP);
  ok(M().stats.gain[0] < g0, 'ground lost while carrying comes off the total');
}

fresh({ duels:'instant' });
{
  const won = M().stats.duelsWon, att = M().stats.duelN.att[0];
  T.forceDuel('past');
  ok(M().stats.duelN.att[0] === att + 1 && M().stats.duelN.att[1] === 0, 'a duel is counted for its owner');
  ok(M().stats.duelN.won[0] - 0 === M().stats.duelsWon - won, `the card's wins are the same wins as duelsWon (${M().stats.duelN.won[0]}, duelsWon ${M().stats.duelsWon})`);
}

fresh();
M().half = 2; M().phase = 'play'; M().hooter = true; M().clock = M().halfLen + 46; M().ball.state = 'dead';
$('m-break').hidden = true;
T.update(STEP);
ok(M().over && M().phase === 'break' && $('m-break').hidden, 'a headless full time records the end and does not open the card');

T.newMatch(0, 1, { halfLen:240, diff:1, demo:true, duels:'off', humans:[false, false] });
M().half = 2; M().phase = 'play'; M().hooter = true; M().clock = M().halfLen + 46; M().ball.state = 'dead';
$('m-break').hidden = true;
T.update(STEP);
ok(!M().over && $('m-break').hidden, 'the menu demo does not stop for a full-time card');

// In Chromium, on five phones (26 Dec 2026, a playtest): Two Player's full time with every row of the stats and the highlights' buttons up,
// all three ways on in view with no scroll; the pause card in a close-up with the longest names, Skip to Full Time and Quit in view; a
// button held down keeps its own letters (the news story's .press once changed them); Switch and Sprint inside their buttons; Player 2's
// hint clear of the tick, the pause button and the scorebug; On Fire says whose; the scrum's Set gone once it is answered; a level
// knockout says how it was settled.
await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const [{ createRequire }, fs, http, path, { fileURLToPath }] = await Promise.all([import('node:module'), import('node:fs'), import('node:http'), import('node:path'), import('node:url')]);
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); res.end(fs.readFileSync(file)); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch();
  for (const [w, h] of [[844, 390], [667, 375], [844, 340], [667, 320], [568, 320]]) {
    const at = `${w}x${h}: `, ctx = await browser.newContext({ viewport:{ width:w, height:h }, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    const r = await page.evaluate(async () => {
      const T = window.__tryline, D = T.debug, X = T.teams, $ = id => document.getElementById(id), nat = (id, cat = 'men') => X.natList(cat).find(t => t.id === id), out = {}, box = el => el.getBoundingClientRect();
      const inView = id => { const b = box($(id)); return b.width > 0 && b.height >= 44 && b.top >= 0 && b.bottom <= innerHeight; }, frame = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
      const words = el => { const g = document.createRange(); g.selectNodeContents(el); return g.getBoundingClientRect(); };
      Object.assign(D.settings(), { sound:false, commentary:false, coach:false, tut:D.TUT_IDS.slice() });
      // Two Player's full time
      D.setTwo(true); D.twoSel().teams = [nat('ENG'), nat('FRA')]; D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] });
      const S = T.M.stats; for (const k of ['conv', 'pen', 'dg', 'tk']) { S[k].made = [2, 1]; S[k].att = [4, 3]; } Object.assign(T.M, { score:[20, 10], tries:[3, 1], half:2 }); D.showBreak('full');
      for (const id of ['br-reel', 'br-reel-prev', 'br-replay', 'br-reel-next', 'br-reel-all']) $(id).hidden = false; $('br-film-name').textContent = 'FRA 40:00'; $('br-film-count').textContent = 'Penalty · H1'; await frame();
      out.two = { over:$('m-break').scrollHeight - $('m-break').clientHeight, rows:$('br-stats').querySelectorAll('tbody tr').length, seen:['br-go', 'br-teams', 'br-menu'].filter(inView).length };
      $('m-break').hidden = true;
      // a match with table points, the longest name in the game and both bonuses, with medals won beside the stats and without: the points beside the result, Continue in view
      const L = T.locker, all = X.ALL_TEAMS.filter(t => !X.isNation(t)).slice().sort((a, b) => b.name.length - a.name.length); out.pts = {}; D.exitMatch(); D.setTwo(false);
      for (const kind of ['medals', 'plain']) {
        L.set(L.clean(kind === 'medals' ? {} : { n:Object.fromEntries(L.FEATS.map(f => [f.id, 99])), drills:T.drills.DRILLS.map(d => d.id) }));
        X.newChamp(all[0], all.slice(1, 6)); D.goHome(); T.home.open('champ'); $('b-champ').click(); $('hub-play').click();
        for (const k of ['conv', 'pen', 'dg', 'tk']) { T.M.stats[k].made = [3, 1]; T.M.stats[k].att = [4, 3]; } Object.assign(T.M, { score:[24, 20], tries:[4, 4], half:2 }); T.arcade.endHalf();
        for (const id of ['br-reel', 'br-reel-prev', 'br-replay', 'br-reel-next', 'br-reel-all']) $(id).hidden = false; $('br-film-name').textContent = 'FRA 40:00'; $('br-film-count').textContent = 'Penalty · H1'; await frame();
        const p = words($('br-pts')), t = words($('br-tries'));
        out.pts[kind] = { medals:$('m-break').classList.contains('lk-on'), over:$('m-break').scrollHeight - $('m-break').clientHeight, seen:inView('br-go'), points:$('br-pts').textContent, beside:Math.abs(p.top - t.top) < 4 || p.bottom < t.top, clear:p.left >= t.right + 6 || p.bottom < t.top };
        $('m-break').hidden = true; D.exitMatch();
      }
      // and the longest names there are, men's, women's and nations': the points' words never over the result's, and the card never taller than the screen
      { const sides = []; for (const t of X.ALL_TEAMS) if (!X.isNation(t)) sides.push(t, X.catTeam(t, 'women')); for (const c of ['men', 'women']) sides.push(...X.natList(c)); const long = sides.filter(Boolean).sort((a, b) => b.name.length - a.name.length).slice(0, 80);
        D.startMatch(nat('RSA'), nat('NZL'), false); document.body.classList.remove('md-intro'); const M = T.M; for (const k of ['conv', 'pen', 'dg', 'tk']) { M.stats[k].made = [3, 1]; M.stats[k].att = [4, 3]; } M.champ = true; Object.assign(M, { score:[24, 27], tries:[4, 4], half:2 }); M.lkFrom = null; out.names = { sides:long.length, longest:long[0].name, over:0, tall:0 };
        for (const t of long) { M.nat[1] = t; D.showBreak('full'); for (const id of ['br-reel', 'br-reel-prev', 'br-replay', 'br-reel-next', 'br-reel-all']) $(id).hidden = false; $('br-film-name').textContent = 'NZL 40:00'; $('br-film-count').textContent = 'Penalty · H1';
          const a = words($('br-tries')), b = words($('br-pts')), m = $('m-break'); if (!b.width || (b.left < a.right + 4 && b.top < a.bottom - 2 && a.top < b.bottom - 2)) out.names.over++; if (m.scrollHeight > m.clientHeight) out.names.tall++; } $('m-break').hidden = true; D.exitMatch(); }
      // Two Player's second match of the same pair, played to the whistle: its series line, the highlights' buttons, and the three buttons under them
      D.series().w = [0, 0]; D.series().d = 0; D.goHome(); D.setTwo(true); D.twoSel().teams = [nat('ENG'), nat('FRA')]; out.series = [];
      for (let m = 0; m < 2; m++) {
        D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] }); const s = $('md-skip'); if (s && !s.hidden) s.click(); await new Promise(f => setTimeout(f, 300));
        for (const k of ['conv', 'pen', 'dg', 'tk']) { T.M.stats[k].made = [2, 1]; T.M.stats[k].att = [4, 3]; } T.M.phase = 'play'; T.M.half = 2; T.arcade.scoreTry(T.M.players.find(p => p.team === 0)); await frame(); Object.assign(T.M, { score:[20, 10], tries:[3, 1], half:2 }); T.arcade.endHalf(); await new Promise(f => setTimeout(f, 400));
        const c = $('md-replay-close'); if (c && !c.hidden) { c.click(); await new Promise(f => setTimeout(f, 400)); }
        for (const id of ['br-reel', 'br-reel-prev', 'br-replay', 'br-reel-next', 'br-reel-all']) $(id).hidden = false; $('br-film-name').textContent = 'FRA 40:00'; $('br-film-count').textContent = 'Penalty · H1'; await frame();
        out.series.push({ up:!$('m-break').hidden, reel:!$('br-reel').hidden, line:$('br-series').hidden ? '' : $('br-series').textContent, over:$('m-break').scrollHeight - $('m-break').clientHeight, seen:['br-go', 'br-teams', 'br-menu'].filter(inView).length }); $('m-break').hidden = true;
      } D.exitMatch(); D.setTwo(false);
      L.set(L.clean({})); X.newChamp(X.NATIONS[0], X.NATIONS.slice(1, 6)); D.goHome(); D.setTwo(true); D.startMatch(nat('ENG'), nat('FRA'), false, { two:true, levels:[1, 1] });
      // Player 2's hint card
      document.body.classList.remove('md-intro'); $('hc1').classList.add('two', 'badged'); $('hc1').hidden = false; $('hc1-t').textContent = 'Goose Step'; $('hc1-r').textContent = 'Beats a Chaser'; $('hc1-b').innerHTML = '<div class="hc-row"><span class="chip">Stick</span><span>Left Twice</span></div>';
      const c = box($('hc1')), meets = b => b.width > 0 && c.left < b.right && b.left < c.right && c.top < b.bottom && b.top < c.bottom;
      out.hint = { tick:Math.round(words($('hc1-t')).right - box($('ht1')).left), pause:meets(box($('b-pause'))), bug:meets(box($('h-t1'))), off:c.right > innerWidth };
      $('hc1').hidden = true; D.exitMatch();
      // the pause card in a close-up, and a button held
      D.startMatch(nat('RSA', 'women'), nat('NZL', 'women'), false); $('md-skip').click(); T.M.phase = 'play'; D.updateHud(); await frame();
      const ink = el => { const g = getComputedStyle(el); return g.fontFamily + g.fontSize + g.padding; };
      out.held = ['btnA', 'btnB', 'btnC'].map(id => { const was = ink($(id)); $(id).classList.add('press'); const now = ink($(id)); $(id).classList.remove('press'); return was === now; }).every(Boolean);
      $('lb').textContent = 'Switch'; out.room = [['btnB', 'lb', 4], ['btnC', 'lc', 11]].map(([b, l, ring]) => Math.round(Math.min(words($(l)).left - box($(b)).left - ring, box($(b)).right - ring - words($(l)).right)));
      $('b-pause').click(); $('pz-cam-note').hidden = false; await frame();
      out.pause = { up:!$('m-pause').hidden, names:$('pz-score').textContent.length, over:$('m-pause').scrollHeight - $('m-pause').clientHeight, seen:['pz-resume', 'pz-skip', 'pz-quit'].filter(inView).length };
      $('pz-resume').click();
      // On Fire: whose
      T.clarity.say('On Fire', 'big fire', 1); out.fire = $('banner').textContent;
      // the Golden Try, by its own way in: one line inside the screen, with its rule over it
      T.clarity.say('Golden Try', 'big', null, 'Next Score Wins'); { const m = $('banner').firstChild, w = m.offsetWidth, top = $('banner').getBoundingClientRect().top + m.offsetTop; out.gold = { words:m.textContent, in:w <= innerWidth && top + m.offsetHeight <= innerHeight, lines:Math.round(m.offsetHeight/parseFloat(getComputedStyle(m).fontSize)) }; }
      // the scrum's Set, before it is answered and after
      const P = CanvasRenderingContext2D.prototype, was = P.fillText; let said = []; P.fillText = function (t, ...a) { said.push(String(t).toUpperCase()); return was.call(this, t, ...a); };
      T.scrum(0, 60, 35); for (let n = 0; n < 200 && !(T.M.cut && T.M.cut.kind === 'scrum'); n++) await frame();
      const heard = async hit => { const c = T.M.cut; c.t = 1.42; if (hit) T.input.aPressed = true; await frame(); said = []; await frame(); return said.includes('SET'); };
      out.set = [await heard(false), await heard(true), $('banner').textContent]; P.fillText = was; D.exitMatch();
      // a level knockout
      const K = T.cups, cup = K.cupNew('world', { user:nat('ENG') });
      for (let n = 0; n < 6 && !K.cupDone(cup); n++) { const f = K.cupFixture(cup), home = f.home === cup.user; K.cupRecord(cup, { score:home ? [40, 0] : [0, 40], tries:home ? [6, 0] : [0, 6] }); }
      Object.assign(cup.results[3][0], { hs:20, as:20, ht:3, at:2, w:cup.results[3][0].h, by:'tries' }); Object.assign(cup.results[3][1], { hs:13, as:13, ht:1, at:1, w:cup.results[3][1].h, by:'toss' });
      K.set(cup); D.goHome(); T.home.open('champ'); $('b-champ').click(); await frame();
      out.cup = { by:[...document.querySelectorAll('#s-cup .cb-by')].map(e => e.textContent).join(), tall:Math.max(...[...document.querySelectorAll('#s-cup .cb-row')].map(e => box(e).height)) }; K.set(null); D.goHome();
      return out;
    });
    const j = JSON.stringify;
    ok(r.two.over <= 0 && r.two.rows === 6 && r.two.seen === 3, at + `Two Player's full time, all six rows and the highlights: no scroll, and Rematch, Change Teams and Back to Menu in view (${j(r.two)})`);
    for (const [k, v] of Object.entries(r.pts)) ok(v.medals === (k === 'medals') && v.over <= 0 && v.seen && v.beside && v.clear && /Win, Try Bonus/.test(v.points), at + `full time with table points, ${k === 'medals' ? 'medals won' : 'no medals'}: the points beside the result, Continue in view (${j(v)})`);
    ok(r.names.sides === 80 && !r.names.over && !r.names.tall, at + `the 80 longest names there are: the table points never over the result, no card over the screen (${j(r.names)})`);
    ok(r.series.length === 2 && !r.series[0].line && r.series[1].line && r.series.every(m => m.up && m.reel && m.over <= 0 && m.seen === 3), at + `Two Player's second match, its series line and highlights up: no scroll, and all three buttons in view (${j(r.series)})`);
    ok(r.hint.tick <= 0 && !r.hint.pause && !r.hint.bug && !r.hint.off, at + `Player 2's hint: its words clear of the tick, and the card of the pause button and his tag (${j(r.hint)})`);
    ok(r.held, at + 'a button held down keeps its own letters'); ok(r.room.every(n => n >= 0), at + `Switch inside its button and Sprint inside its ring (${r.room})`);
    ok(r.pause.up && r.pause.over <= 0 && r.pause.seen === 3 && r.pause.names > 38, at + `the pause card in a close-up, the longest names: Resume, Skip to Full Time and Quit in view (${j(r.pause)})`);
    ok(r.set[0] && !r.set[1], at + `the scrum's Set shows until it is answered, then Good Timing has its place (${r.set})`);
    ok(r.gold.in && r.gold.lines === 1 && r.gold.words === 'Next Score WinsGolden Try', at + `Golden Try on one line, all of it on the screen, its rule over it (${j(r.gold)})`);
    ok(/FRA|NZL/.test(r.fire), at + `On Fire says whose (${r.fire})`);
    ok(r.cup.by.startsWith('Tries,Toss') && r.cup.tall < 30, at + `a level knockout says Tries or Toss, on one line (${j(r.cup)})`);
    ok(!errors.length, at + 'no page errors (' + errors.join('; ') + ')'); await ctx.close();
  }
  await browser.close(); server.close();
})();

console.log(failed ? `FAIL ${failed}` : `ok (${passed} passed)`);
process.exit(failed ? 1 : 0);

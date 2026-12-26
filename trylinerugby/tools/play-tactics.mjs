// The coach's tactics in a match you play (the owner, 26 Dec 2026; src/play-tactics.js): your own men line up and run as the team page's
// Formation shows them, and nothing else moves:
//   1. who has them: your side of a nation's or a club's match, from the job as it kicks off; not on the default, on Kids, in practice, in a
//      quick match or on the other side, where every question of them has the usual answer
//   2. the default's match is the one there was before: the same scores, tries and men to the byte with the code asked and not
//   3. where the men are sent: Left and Right put more runners that side, Flanks a man wide on both, Run closer in, Attack flatter and
//      its last man deeper, Defence deeper with nobody kept back and the line a stride off, Kick a third chaser; the other side where it was
//   4. the weak side: a tackle down the side pushed holds a little less where the other team is weak, a little more where it is strong, and is
//      what it was anywhere else
//   5. changed in the match from the pause card's Tactics: the job's and your men's at once
//   6. in Chromium (TRYLINE_PLAYWRIGHT=1), at five phone sizes: the pause card in the owner's order (Resume, Tactics and Skip to Full Time, the smaller
//      switches, the camera, Quit) and its Tactics, whole, by a finger, a controller and the keyboard
// WORTH=240 measures what each is worth instead, that many matches of the casual adult's on Normal (DIFF=0..2), about 1 s of computer each; the
// figures are in tools/CHECKS.md.
// node tools/play-tactics.mjs        (SEED=7 unless set; VERBOSE=1 lists every check). Exits 1 on any failure.
process.env.SEED ??= '7'; process.env.KITS ??= '{}';
const { T, reseed } = await import('./harness.mjs'), { PROFILES, casualStep } = await import('./bot.mjs');
const U = T.coach, C = T.club, P = U.PTAC, TAC0 = U.TAC0; let pass = 0; const fails = [], ok = (c, what) => { if (c) { pass++; if (process.env.VERBOSE) console.log('ok   ' + what); } else { fails.push(what); console.log('FAIL ' + what); } };
const calm = () => { for (const i of T.inputs) { i.jx = i.jy = 0; i.aPressed = i.bPressed = i.cPressed = false; i.aDown = i.bDown = i.cDown = false; i.flick = 0; } };
/* One match of the casual adult's with your men on tac; watch(M) is asked every few steps. */
function play(seed, tac, { diff = 1, half = 120, weak = null, watch = null } = {}) {
  reseed(700000 + seed); const a = seed % 6, b = (a + 1 + (seed % 5)) % 6; T.newMatch(a, b, { halfLen:half, diff, headless:true, duels:'live', arcade:true }); T.M.tac = tac; T.M.tacWeak = weak;
  const S = { wobT:0, defT:0, lag:0 }; let n = 0; while (!T.M.over && n < 400000) { casualStep(PROFILES.casual, S); T.update(T.STEP); if (watch && n % 6 === 0) watch(T.M); n++; }
  calm(); return T.M;
}
if (process.env.WORTH) {
  const N = +process.env.WORTH, diff = +(process.env.DIFF ?? 1), one = (name, tac, weak) => { let w = 0, f = 0, a = 0; for (let i = 0; i < N; i++) { const M = play(i, tac, { diff, weak }); w += M.score[0] > M.score[1] ? 1 : M.score[0] === M.score[1] ? 0.5 : 0; f += M.tries[0]; a += M.tries[1]; } console.log(`${name.padEnd(22)} won ${(100*w/N).toFixed(1)} in 100, tries ${(f/N).toFixed(2)} to ${(a/N).toFixed(2)}`); };
  one('the default', null); for (const [k, vs] of Object.entries(U.TAC)) for (const v of vs) if (v !== TAC0[k]) one(`${k} ${v}`, { ...TAC0, [k]:v }); one('left, their weak side', { ...TAC0, push:'left' }, 'right'); one('left, their strong side', { ...TAC0, push:'left' }, 'left'); process.exit(0);
}
// 1. who has them
{
  const st = T.debug.settings(), usual = t => U.tacRunners(t) === null && U.tacLast(t) === null && U.tacChasers(t) === 2 && U.tacHands(t, 'pass') === 1 && U.tacHold({ team:t, y:5 }) === 1, all = { shape:'attack', push:'left', style:'kick' };
  T.newMatch(0, 1, { halfLen:120, diff:1, headless:true }); ok(!T.M.tac && usual(0) && usual(1), 'a quick match has none: every question of them has the usual answer');
  T.M.tac = all; T.M.tacWeak = 'right'; ok(!usual(0) && usual(1), 'with some, your side alone has them'); T.M.kids = true; ok(usual(0), 'never on Kids'); T.M.kids = false;
  T.practice.start && T.practice.start('pass'); T.M.tac = all; ok(usual(0), 'nor in practice'); T.practice.leave && T.practice.leave();
  const kick = (tac, kids = false) => { const diff = st.diff; st.kids = kids; if (kids) st.diff = 0; U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); if (tac) for (const k in tac) U.tacSet(U.get(), k, tac[k]); U.sheetLayer && U.sheetLayer('play'); U.playGo(); const M = T.M, r = { tac:M.tac, weak:M.tacWeak, fix:U.weakOf(U.seedFor(U.get(), M.hc.kind, M.hc.round)), hc:!!M.hc, none:usual(0) }; st.kids = false; st.diff = diff; return r; };
  const d = kick(null), k = kick({ shape:'defence', push:'right' }), z = kick({ shape:'defence' }, true), same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  ok(d.hc && d.tac === null && k.hc && same(k.tac, { shape:'defence', push:'right', style:'pass' }) && k.weak === k.fix, `a Test you play has the job's as it kicks off, and the fixture's own weak side (${k.weak}); on the default none`);
  ok(z.hc && z.none && !k.none, 'on Kids a Test has none'); U.end();
}
// 2. the default is the match there was, to the byte, whatever the weak side
{
  const card = M => JSON.stringify([M.score, M.tries, M.stats, M.players.map(p => [p.x, p.y, p.vx, p.vy])]); let same = 0, n = 0;
  for (let i = 0; i < 4; i++) { const a = card(play(i, null, { half:60 })); for (const weak of ['left', 'right']) { n++; if (card(play(i, null, { half:60, weak })) === a) same++; } }
  ok(same === n, `the default with a weak side known is the same match, every man in the same place at the end (${same} of ${n})`);
}
// 3. where the men are sent: a moment of open play set up, and where the game sends each of the seven on each choice
const all7 = (tac, ball, { weak = null } = {}) => {
  reseed(5); T.newMatch(0, 1, { halfLen:900, diff:1, headless:true }); const M = T.M, b = M.ball; M.tac = tac; M.tacWeak = weak; M.phase = 'play'; M.set = null; M.contact = null; M.clock = 60;
  for (const p of M.players) { Object.assign(p, { down:0, bind:null, vx:0, vy:0, offside:0 }); p.x = p.team ? 62 : 44; p.y = 8 + (p.n - 1)*9; }
  const c = M.players.find(p => p.team === ball.team && p.n === 4); c.x = ball.x; c.y = 35; b.last = ball.team; b.x = ball.x; b.y = 35;
  if (ball.air) Object.assign(b, { state:'air', carrier:null, z:8, f:{ kind:'kick', team:ball.team, x0:ball.x, y0:35, x1:ball.x + 25, y1:35, t:0.5, T:2, target:null } }); else Object.assign(b, { state:'held', carrier:c, f:null });
  return { M, c, to:T.chase.matchTargets(), mine:M.players.filter(p => p.team === 0), his:M.players.filter(p => p.team === 1) };
};
{
  const ours = t => { const { c, to, mine } = all7(t && { ...TAC0, ...t }, { team:0, x:50 }), at = mine.filter(p => p !== c && to.get(p)).map(p => to.get(p)); return { n:at.length, left:at.filter(p => p.y < 35).length, right:at.filter(p => p.y > 35).length, wide:Math.max(...at.map(p => Math.abs(p.y - 35))), both:Math.min(Math.max(...at.map(p => 35 - p.y)), Math.max(...at.map(p => p.y - 35))), deep:at.reduce((a, p) => a + 50 - p.x, 0)/at.length }; };
  const D = ours(null), L = ours({ push:'left' }), R = ours({ push:'right' }), F = ours({ push:'flanks' }), A = ours({ shape:'attack' }), E = ours({ shape:'defence' }), N = ours({ style:'run' }), K = ours({ style:'kick' }), f = v => v.toFixed(1);
  ok(D.n === 5 && [L, R, F, A, E, N].every(x => x.n === 5) && Math.abs(D.left - D.right) === 1 && L.left === 4 && R.right === 4, `with the ball, Left sends four of the five men running with you left and Right four right, where the usual is ${D.left} and ${D.right}`);
  ok(F.both > D.both + 0.9 && F.wide > D.wide + 1.4 && F.left === D.left, `Flanks has the outside man ${f(F.wide)}m out against ${f(D.wide)}, and ${f(F.both)} against ${f(D.both)} on the side with fewer`);
  ok(N.wide < D.wide - 0.8 && N.left === D.left && U.tacHands(0, 'pass') === 1, `Run has them a little closer in: the outside man ${f(N.wide)}m out against ${f(D.wide)}`);
  { all7({ ...TAC0, style:'run' }, { team:0, x:50 }); const run = [U.tacHands(0, 'pass'), U.tacHands(0, 'kick'), U.tacHands(1, 'pass')]; all7({ ...TAC0, style:'kick' }, { team:0, x:50 }); ok(run.join() === `${P.hands.run},1,1` && U.tacHands(0, 'pass') === 1, 'and half the knock-ons from your passes, nobody else\'s'); }
  ok(A.deep < D.deep - 0.4 && E.deep > D.deep + 0.4, `Attack has the runners ${f(A.deep)}m behind the ball on average and Defence ${f(E.deep)}, against ${f(D.deep)}`);
  ok(JSON.stringify(K) === JSON.stringify(D), 'Kick leaves the runners as they are');
  const them = t => { const { M, to, mine, his } = all7(t && { ...TAC0, ...t }, { team:1, x:70 }), back = mine.filter(p => to.get(p)).map(p => 70 - to.get(p).x).sort((a, b) => b - a); return { last:back[0], line:back[3], his:JSON.stringify(his.map(p => to.get(p) || null)), M }; };
  const d = them(null), a = them({ shape:'attack' }), e = them({ shape:'defence' });
  ok(a.last > d.last + 4 && e.last < d.last - 3 && e.line > d.line + 0.8 && Math.abs(a.line - d.line) < 0.1, `without it, the last man is ${a.last.toFixed(1)}m back on Attack, against ${d.last.toFixed(1)}; on Defence nobody is kept back (${e.last.toFixed(1)}) and the line stands ${(e.line - d.line).toFixed(1)}m further off`);
  ok([{ push:'left' }, { push:'flanks' }, { style:'run' }, { style:'kick' }].every(t => them(t).last === d.last) && [{ shape:'attack' }, { shape:'defence' }, { push:'left' }, { style:'run' }].every(t => them(t).his === d.his), 'a push or a style moves nobody without it, and nothing moves the other side');
  const chase = (t, team = 0) => { const { to, mine, his } = all7(t && { ...TAC0, ...t }, { team, x:45, air:true }), x = 70; return (team ? his : mine).filter(p => to.get(p) && Math.hypot(to.get(p).x - x, to.get(p).y - 35) < 0.5).length; };
  ok(chase(null) === 2 && chase({ style:'kick' }) === 3 && chase({ style:'run' }) === 2 && chase({ style:'kick' }, 1) === 2, `your kick is chased by ${chase({ style:'kick' })} on Kick, the usual ${chase(null)} on the rest, and theirs by as many as ever`);
}
// 4. the weak side
{
  const at = (push, weak, y, team = 0) => { T.newMatch(0, 1, { halfLen:900, diff:1, headless:true }); T.M.tac = { ...TAC0, push }; T.M.tacWeak = weak; return U.tacHold({ team, y }); }, less = 1 - P.hold, more = 1 + P.hold;
  ok(at('left', 'right', 10) === less && at('left', 'left', 10) === more && at('right', 'left', 60) === less && at('right', 'right', 60) === more, `a tackle down the side pushed holds ${Math.round(100*P.hold)}% less at their weak side, and as much more at their strong one`);
  ok([['left', 'right', 35], ['left', 'right', 60], ['right', 'left', 10], ['centre', 'right', 10], ['flanks', 'left', 10], ['left', null, 10]].every(x => at(...x) === 1) && at('left', 'right', 10, 1) === 1, 'and is what it was in the middle, down the other side, with nothing pushed or no side weak, and for theirs');
  const held = weak => { let n = 0; for (let i = 0; i < 4000; i++) { if (!(i % 400)) { reseed(900 + i); T.newMatch(0, 1, { halfLen:900, diff:1, headless:true }); T.M.phase = 'play'; T.M.tac = { ...TAC0, push:'left' }; T.M.tacWeak = weak; } const M = T.M, c = M.players[3], q = M.players.find(p => p.team === 1); Object.assign(c, { x:50, y:10, vx:6, vy:0, bind:null, down:0 }); Object.assign(q, { x:51, y:10.4, vx:-3, vy:0, bind:null, down:0, tcd:0 }); M.ball.state = 'held'; M.ball.carrier = c; M.contact = null; const k = T.knock.commitTackle(q, c, 'ai'); if (k && k.tier !== 'broken') n++; M.contact = null; c.bind = q.bind = null; } return n/4000; };
  const w = held('right'), n = held(null), s = held('left'); ok(w < n && n < s && Math.abs(w/n - less) < 0.05 && s/n > 1.01, `the tackles themselves: ${(100*w).toFixed(0)} in 100 hold at their weak side, ${(100*n).toFixed(0)} with none, ${(100*s).toFixed(0)} at their strong side`);
}
// 5. changed in the match, from the pause card: the job's and your men's at once, saved; nowhere there are none
{
  const D = T.debug, $ = id => document.getElementById(id), same = (a, b) => JSON.stringify(a) === JSON.stringify(b); U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); U.playGo();
  const none = U.playTacOpen(); D.pause(); const up = U.playTacOpen(); ok(!none && up && $('m-pause').hidden && !$('m-tac').hidden && T.M.paused, 'Tactics opens from the pause card, and only from it');
  ok(T.M.tac === null && U.playTac('push', 'left') && same(T.M.tac, { ...TAC0, push:'left' }) && same(U.tac(U.get()), T.M.tac) && U.playTac('push', 'centre') && T.M.tac === null && !U.playTac('push', 'sideways'), 'a change is the job\'s and your men\'s at once, and back on the default there is none');
  D.pause(); ok(!$('m-tac').hidden && $('m-pause').hidden, 'the phone put away with it up brings no second card');
  $('m-pen').hidden = false; ok(D.navLayer().id === 'm-tac', 'over a penalty card, a controller drives Tactics'); $('m-pen').hidden = true; D.resume(); ok($('m-tac').hidden && !T.M.paused, 'and play goes on from it'); D.exitMatch(); U.end(); D.goHome();
  T.newMatch(0, 1, { halfLen:120, diff:1, headless:true }); ok(!U.playTacOn() && !U.playTac('push', 'left'), 'a quick match has none to change');
}
// 6. in Chromium (TRYLINE_PLAYWRIGHT=1): the pause card in the owner's order, and its Tactics, by a finger, a controller and the keyboard
if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)');
else {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, fs = (await import('node:fs')).default, { fileURLToPath } = await import('node:url');
  const { chromium } = createRequire(import.meta.url)('playwright'), dir = fileURLToPath(new URL('../', import.meta.url)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.json':'application/json', '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml' };
  const server = http.createServer((q, r) => { const f = path.resolve(dir, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type':TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch(), HOLD = 520;
  for (const [w, h] of [[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]]) {
    const at = `${w}x${h}: `, ctx = await browser.newContext({ viewport:{ width:w, height:h }, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), errors = [], cdp = await ctx.newCDPSession(page), wait = ms => page.waitForTimeout(ms); page.on('pageerror', e => errors.push(e.message));
    const shot = async n => { if (process.env.SHOTS) await page.screenshot({ path:path.join(process.env.SHOTS, `play-tactics-${n}-${w}x${h}.png`) }); };
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { const T = __tryline, U = T.coach; T.profile.get().age = 'adult'; Object.assign(T.debug.settings(), { sound:false, commentary:false, played:9, finished:9, diff:1, kids:false, coach:false, hints:false, half:0, tut:T.debug.TUT_IDS.slice() }); U.end(); U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); U.playGo(); T.matchday.skip(); });
    await wait(400); await page.tap('#b-pause'); await wait(250); await shot('pause');
    const fit = id => page.evaluate(id => { const m = document.getElementById(id), r = e => e.getBoundingClientRect(), bad = []; if (m.scrollHeight - m.clientHeight > 0) bad.push('scrolls by ' + (m.scrollHeight - m.clientHeight)); for (const e of m.querySelectorAll('button, h3, p, [data-hfit]')) { if (!e.offsetParent || !r(e).width) continue; const b = r(e); if (b.bottom > innerHeight + 0.5 || b.right > innerWidth + 0.5 || b.top < -0.5) bad.push('off: ' + (e.id || e.textContent)); if (e.scrollWidth > e.clientWidth + 1) bad.push('cut: ' + e.textContent); if (e.tagName === 'BUTTON' && (b.height < 43.5 || b.width < 43.5)) bad.push(`${e.id || e.textContent} ${b.width.toFixed(0)}x${b.height.toFixed(0)}`); if (e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 11) bad.push('small: ' + e.textContent); } return bad; }, id);
    const a = await page.evaluate(() => { const r = i => document.getElementById(i).getBoundingClientRect(), t = r('pz-tac'), s = r('pz-skip'); return { halves:Math.abs(t.width - s.width) < 1 && t.top === s.top && t.right < s.left, rows:['pz-resume', 'pz-tac', 'pz-sound', 'pz-cam', 'pz-quit'].map(i => Math.round(i === 'pz-cam' ? document.querySelector('#pz-cam button').getBoundingClientRect().top : r(i).top)), row:['pz-sound', 'pz-commentary', 'pz-h0'].map(i => Math.round(r(i).top)) }; }), f0 = await fit('m-pause');
    ok(a.halves && a.rows.every((y, i) => !i || y > a.rows[i - 1] + 30) && new Set(a.row).size === 1 && !f0.length, at + `the pause card: Resume, Tactics and Skip to Full Time in equal halves, the switches in one row, the camera, Quit; whole, every button 44px${f0.length ? ' (' + f0.join(', ') + ')' : ''}`);
    await page.tap('#pz-tac'); await wait(HOLD); const T2 = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints:x == null ? [] : [{ x, y }] }), now = () => page.evaluate(() => { const T = __tryline, t = T.M.tac || T.coach.TAC0; return { tac:[t.shape, t.push, t.style].join(), job:Object.values(T.coach.tac(T.coach.get())).join(), down:[...document.querySelectorAll('#pt-rows [aria-pressed="true"]')].map(b => b.dataset.v).join(), says:document.querySelector('#pt-rows .tc-does').textContent, paused:T.M.paused, cards:['m-pause', 'm-tac'].filter(i => !document.getElementById(i).hidden).join() }; });
    await page.tap('#pt-rows [data-v="left"]'); await wait(60); const L = await page.evaluate(() => { const r = document.querySelector('#pt-rows [data-tac="shape"]').closest('.tc-line').getBoundingClientRect(); return { x:r.left + 12, w:r.width - 24, y:r.top + 13 }; });
    await T2('touchStart', L.x + L.w/2, L.y); for (let i = 1; i <= 6; i++) await T2('touchMove', L.x + L.w*(0.5 + 0.45*i/6), L.y); const mid = await now(); await T2('touchEnd'); await wait(260); const b = await now(), f1 = await fit('m-tac'); await shot('card');
    ok(b.tac === 'attack,left,pass' && b.job === b.tac && b.down === b.tac && mid.tac === b.tac && b.paused && b.cards === 'm-tac' && b.says.length > 9 && !f1.length, at + `Tactics: a tap on Left and Shape slid to Attack are your men's and the job's (${b.tac}; "${b.says}"), the card whole${f1.length ? ' (' + f1.join(', ') + ')' : ''}`);
    await page.tap('#pt-go'); await wait(120); const c = await now(); await wait(300); ok(!c.paused && c.cards === '' && c.tac === 'attack,left,pass', at + 'Back to the Match plays on with them');
    await page.tap('#b-pause'); await wait(150); await page.tap('#pz-tac'); await wait(HOLD); const d = await now(); await page.evaluate(() => window.dispatchEvent(new Event('blur'))); const e = await now(); await page.keyboard.press('Escape'); await wait(80); const g = await now(); ok(d.down === 'attack,left,pass' && e.cards === 'm-tac' && !g.paused && g.cards === '', at + 'opened again it has them; losing the focus brings no second card; Escape is back to the match');
    { const tips = await page.evaluate(async HOLD => { const T = __tryline, z = ms => new Promise(r => setTimeout(r, ms)), out = []; for (const w of ['right', 'left', null]) { T.M.tacWeak = w; T.debug.pause(); T.coach.playTacOpen(); out.push(document.querySelector('#pt-rows .tc-tip').textContent); await z(20); T.debug.resume(); } return out; }, HOLD);
      ok(tips.join('|') === 'Their right side is weak. Push left.|Their left side is weak. Push right.|', at + `the card says each match's own weak side, or none (${tips.join(' | ')})`); }
    if (w === 844 && h === 390) {
      const pad = await page.evaluate(async () => { const T = __tryline, $ = i => document.getElementById(i), z = ms => new Promise(r => setTimeout(r, ms)), id = () => { const e = document.querySelector('.padfocus'); return e ? e.id || e.dataset.v : ''; }; T.debug.pause(); T.home.ring($('pz-resume')); T.navMove(0, 0, 1); const on = id(); T.navPress(0); await z(600); const first = id(), seen = new Set(); for (const [x, y] of [[0, 1], [0, 1], [1, 0], [0, 1], [0, 1], [0, -1], [0, -1], [0, -1]]) { T.navMove(0, x, y); seen.add(id()); } T.home.ring(document.querySelector('#pt-rows [data-v="flanks"]')); T.navPress(0); await z(60); const t = (T.M.tac || {}).push; T.home.ring($('pt-go')); T.navPress(0); await z(80); return { on, first, seen:[...seen], t, paused:T.M.paused }; });
      ok(pad.on === 'pz-tac' && pad.first === 'attack' && pad.seen.includes('pt-go') && pad.t === 'flanks' && !pad.paused, at + `a controller: Down from Resume is Tactics, the ring on the shape in use (${pad.first}), down to Back to the Match, and Both Flanks picked`);
    }
    ok(!errors.length, at + 'no page errors ' + errors.join('; ')); await ctx.close();
  }
  await browser.close(); server.close();
}
console.log(`Tactics in a match you play: ${pass} passed, ${fails.length} failed`); process.exit(fails.length ? 1 : 0);

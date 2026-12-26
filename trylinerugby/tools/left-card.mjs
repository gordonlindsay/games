// Head Coach and clubs: the card of a match finished without you, kept until it has been seen (the owner, 25 Dec 2026). You leave in the middle
// and the app closes; the next load finishes the match and saves the result, and Manage opens on its card. A page loaded once more before that
// (an update, a language picked, a phone short of memory) used to lose it. Headless, seeded:
//   1. a match left in every round of five years of a nation (the Championship, the Summer Tests, a World Cup's pools and knockouts) and of
//      two seasons of a club: loaded four times, the card is the first load's, word for word; the job otherwise as it was
//   2. seen once: on the screen as the page closes, it is there again; Next takes it away for good; a new result takes an old one away
//   3. a match you were watching: its Full-Time Talk is still open on it, once
//   4. a nation and a club side by side, each with a card waiting: each hub shows its own
//   5. a language picked in between: the round and the words in the new one; and the game's own start (src/boot.js) once, on a French save
//   6. the free game: the last free game of a club and of a nation left, by closing and by Quit: its card, then the store's, once; bought later, no card again
//   7. a damaged save's card is put right or dropped, never thrown on; nothing of it in the save of a match played, simmed or watched through
//   in Chromium (TRYLINE_PLAYWRIGHT=1), at 844x390 and 667x375, by taps: a match kicked off, the page closed, opened, loaded again; in French opened once
// node tools/left-card.mjs       (VERBOSE=1 lists every check)
import { langs } from './langs.mjs';
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, X = T.teams, D = T.debug, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
{ let now = Date.UTC(2026, 11, 25); Date.now = () => (now += 997); }
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v));
const S = D.settings(); S.played = 99; S.kids = false; S.diff = 1; S.calls = 0; T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0;
/* The page loaded again: the save as it stands, and a match left under way finished, as start() does (src/boot.js). */
const load = () => { const raw = JSON.parse(memory['tryline.v1']); C.job = null; H.set(null); H.setLast(null); C.mode = false; X.restore(raw); return [H.liveLoad(), C.liveLoad()]; };
const saved = club => JSON.parse(memory['tryline.v1'])[club ? 'club' : 'coach'];
/* What the card says: everything on it, a side by its shirt and its name (a Test week's opponents are weaker in the match, not on the card). */
const told = c => c && canon({ ...c, sides:c.sides.map(t => [t.id, T.lang.side(t), t.kit, t.trim, !!t.hoops, t.design || '']), talk:c.talk ? { ...c.talk } : null });
const shown = () => [$('hr-eyebrow').textContent, $('hr-title').textContent, $('hr-score').innerHTML, $('hr-news').innerHTML].join('|'), up = () => /Finished without you/.test($('hr-news').innerHTML);
const wipe = () => { for (const id of ['hr-eyebrow', 'hr-title']) $(id).textContent = ''; for (const id of ['hr-score', 'hr-news']) $(id).innerHTML = ''; };
/* The next match of the job in use left at a share of it, with a score. */
const leave = (job, o = {}) => { const f = H.ahead(job), s = H.sheet(job); job.live = { kind:f.kind, round:f.round, us:7, them:7, ut:1, tt:1, t:0.6, s:{ xi:s.xi.slice(), c:s.c, k:s.k }, ...o }; X.save(); return f; };
const nation = (o = {}) => { C.job = null; H.set(null); H.start({ nat:'SCO', cat:'men', seed:6, ...o }); C.mode = false; H.announce(); return H.get(); };
const club = (o = {}) => { H.set(null); C.job = null; const j = C.start({ union:'ENG', county:'SUR', seed:5, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 5)[0], ...o }); C.mode = true; return j; };

// 1. every kind of match
const walk = (name, isClub, step, seasons) => {
  const bad = [], kinds = {}; let n = 0, level = 0;
  for (let g = 0; g < 400; g++) {
    const job = isClub ? C.job : H.get(); C.mode = isClub;
    if ((isClub ? job.year : job.year) > seasons) break;
    if (job.stage !== 'tests') { if (!step(job)) { bad.push(`stuck at ${job.stage}`); break; } continue; }
    const f = leave(job, f0(job)), at = `${f.kind} year ${job.year} round ${f.round + 1}`, one = load();
    if (!one[isClub ? 1 : 0] || !H.last()) { bad.push(at + ': not finished on load'); break; }
    const first = told(H.last()), label = H.last().label, rest = canon({ ...saved(isClub), leftCard:0 }); if (H.last().by) level++;
    const two = load(), kept = H.last(); load(); load(); wipe(); isClub ? C.hubOpen() : H.hub();
    if (two[0] || two[1] || kept) bad.push(at + ': a second load finished something');
    if (!up() || told(H.last()) !== first) bad.push(`${at}: ${H.last() ? 'the card differs: ' + told(H.last()).slice(0, 200) + ' for ' + first.slice(0, 200) : 'no card'}`);
    if (H.last() && H.last().label !== label) bad.push(`${at}: ${H.last().label} for ${label}`);
    if (canon({ ...saved(isClub), leftCard:0 }) !== rest) bad.push(at + ': the job changed');
    $('hr-go').click(); if (saved(isClub).leftCard || (isClub ? C.job : H.get()).leftCard) bad.push(at + ': still waiting after Next');
    wipe(); load(); isClub ? C.hubOpen() : H.hub(); if (up()) bad.push(at + ': shown again after Next');
    kinds[f.kind + (f.ko ? ' knockout' : '')] = (kinds[f.kind + (f.ko ? ' knockout' : '')] | 0) + 1; n++;
  }
  ok(n > 20 && !bad.length, `${name}: ${n} matches left (${Object.entries(kinds).map(([k, v]) => k + ' ' + v).join(', ')}${level ? `, ${level} settled on tries or the toss` : ''}), each loaded four times: the first load's card, once` + (bad.length ? ': ' + bad.slice(0, 5).join(' | ') : ''));
  return kinds;
};
const f0 = job => (H.ahead(job).ko ? { us:14, them:14, ut:2, tt:2, t:1, g:1 } : { us:3*(H.ahead(job).round % 5), them:7, t:0.3 + 0.1*(H.ahead(job).round % 6) });
const K = {}; for (const [nat, seed] of [['NZL', 11], ['RSA', 2]]) { nation({ nat, seed }); for (const [k, v] of Object.entries(walk(`${nat}, five years`, false, hc => (hc.stage === 'squad' ? H.announce(H.squadPick(hc)) : hc.stage === 'done' ? H.advance() : H.newYear()), 5))) K[k] = (K[k] | 0) + v; }
ok(K.champ && K.summer && K.world && K['world knockout'], 'the Championship, the Summer Tests, a World Cup\'s pools and its knockouts among them');
club(); walk('a club, two seasons', true, j => (j.stage === 'done' ? C.advance() : j.stage === 'sacked' ? C.take(j.offers[0]) : C.newSeason()), 2);

// 2. seen once
{
  const j = nation(); leave(j); load(); H.hub(); const a = shown(); ok(up() && saved().leftCard, 'the hub opens on it, still in the save while it is up');
  wipe(); load(); H.hub(); ok(up() && shown() === a, 'the page closed with it on the screen: there again');
  $('hr-go').click(); ok(!saved().leftCard && $('hk-title').textContent, 'Next: the hub, and gone from the save');
  wipe(); load(); H.hub(); ok(!up(), 'and not shown again');
  leave(H.get()); load(); H.set(H.clean(saved())); ok(H.get().leftCard && H.sim() && !H.get().leftCard, 'a new result takes an old card away');
  const q = nation(); H.play(); T.M.score[0] = 7; T.M.tries[0] = 1; H.liveMark(0.4); T.M.hc.done = true; if (D.demo) D.demo(); H.resolveLive(q); ok(q.leftCard && saved().leftCard, 'left by Quit, its card up at once: kept too, in case the page goes before Next'); if (T.M && T.M.hc) T.M.hc = null;
}

// 3. watched
{
  const big = H.WHY.nation.big; H.WHY.nation.big = 0;   // full time is asked about only after a match worth talking about (the owner, 25 Dec 2026): here every one is
  nation({ seed:9 }); H.watchStart(); H.watchMark(14); X.save(); load(); const first = told(H.last()); ok(H.last().talk && H.last().left, 'a match being watched: finished, its Full-Time Talk open');
  load(); H.hub(); ok(up() && told(H.last()) === first && H.commentOn(), 'loaded again: the same card, the talk still open');
  const before = H.get().talk.v, said = H.comment('push'), v = H.get().talk.v; ok(said && H.get().leftCard && !H.get().leftCard.talk, 'said: the card keeps no talk to give twice');
  load(); H.hub(); ok(up() && !H.last().talk && !H.commentOn() && H.get().talk.v === v, `and loaded once more it is not offered again, the mood it left as it was (${before} to ${v})`); $('hr-go').click(); H.WHY.nation.big = big;
}

// 4. a nation and a club, side by side
{
  const j = club({ seed:8 }); H.start({ nat:'WAL', cat:'men', seed:4 }); C.mode = false; H.announce(); C.mode = false; leave(H.get()); load(); load();
  C.mode = true; leave(C.job, { us:10, them:3 }); load(); load(); const both = JSON.parse(memory['tryline.v1']); ok(both.coach.leftCard && both.club.leftCard && !C.linked(), 'both waiting');
  wipe(); C.hubOpen(); ok(up() && H.last().kind === 'club' && C.jobOf() === C.job, 'the club\'s hub: the club\'s'); wipe(); $('hr-go').click(); ok(!up() && !saved(true).leftCard && saved().leftCard, 'Next: the club\'s hub, the nation\'s still waiting');
  wipe(); H.hub(); ok(up() && H.last().kind === 'champ' && C.jobOf() === H.get(), 'the nation\'s hub: the nation\'s'); $('hr-go').click(); ok(!saved().leftCard, 'and gone too');
}

// 5. another language in between
{
  const was = T.lang.get(), bad = [], j = nation({ seed:3 }), at = canon(j);
  for (const l of langs(['fr', 'es', 'it', 'ja', 'en'])) {
    H.set(H.clean(JSON.parse(at))); T.lang.set(l); const want = H.ahead(H.get()).label; T.lang.set(l === 'en' ? 'fr' : 'en'); leave(H.get()); load(); T.lang.set(l); load(); H.hub();
    if (!H.last() || H.last().label !== want || !$('hr-eyebrow').textContent.includes(want)) bad.push(`${l}: ${H.last() && H.last().label} for ${want}`); $('hr-go').click();
  }
  T.lang.set(was); ok(!bad.length, 'a language picked before Manage is opened: the round in the new one' + (bad.length ? ': ' + bad.join(' | ') : ''));
}

// 5b. the game's own start, once: the match finished in the save's language, not the page's first (the label was made before unionSet)
{
  const cp = await import('node:child_process'), S0 = S.union, bad = []; S.union = 'FRA';
  const child = `const { T } = await import(${JSON.stringify(new URL('./harness.mjs', import.meta.url).href)}), $ = id => document.getElementById(id), club = process.env.LEFT === 'club';
    const kept = (club ? T.club.job : T.coach.get()).leftCard, label = T.coach.last() && T.coach.last().label; club ? T.club.hubOpen() : T.coach.hub(); console.log(JSON.stringify([!!kept, label, $('hr-eyebrow').textContent, $('hr-news').innerHTML.includes('Terminé sans toi')])); process.exit(0);`;
  for (const [what, make, want] of [['nation', () => nation({ nat:'FRA', seed:5 }), 'Journée 1 sur 5'], ['club', () => { H.set(null); C.job = null; const j = C.start({ union:'FRA', seed:9, id:C.offersAt(C.floorFor({ union:'FRA' }), 9)[0] }); C.mode = true; return j; }, 'Journée 1 sur 22']]) {
    leave(make()); const out = JSON.parse(cp.execFileSync(process.execPath, ['--input-type=module', '-e', child], { env:{ ...process.env, SAVE:memory['tryline.v1'], LEFT:what }, encoding:'utf8' }).trim().split('\n').pop());
    if (!out[0] || out[1] !== want || !out[2].endsWith(want) || !out[3]) bad.push(`${what}: ${JSON.stringify(out)}`);
  }
  S.union = S0; ok(!bad.length, 'opened once on a French save, by the game\'s own start: the round in French, a nation\'s and a club\'s' + (bad.length ? ': ' + bad.join(' | ') : ''));
}

// 6. the free game: its last free match left
{
  const ids = [...fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8').matchAll(/<section class="screen[^"]*"[^>]*id="([^"]+)"/g)].map(m => m[1]), all = document.querySelectorAll;
  document.querySelectorAll = s => (s === '.screen' ? ids.map($) : all.call(document, s));   // every screen, so which one is up is known
  const St = T.store, bad = [], locked = () => St.ui().mode === 'unlock' && !$('m-store').hidden, go = isClub => { wipe(); isClub ? C.hubOpen() : H.hub(); };
  for (const how of ['closed', 'quit']) for (const isClub of [true, false]) {
    St.setTier('free'); St.close(); const at = `${isClub ? 'a club\'s sixth game' : 'a nation past its free Championship'}, ${how}: `;
    const j = isClub ? club() : nation({ seed:4 }); if (isClub) for (let i = 0; i < 5; i++) H.sim(); else { St.setTier(null); while (j.stage === 'tests') H.sim(); while (j.stage !== 'tests') j.stage === 'squad' ? H.announce(H.squadPick(j)) : H.advance() || H.newYear(); St.setTier('free'); }
    if (how === 'closed') { leave(j); load(); load(); } else { leave(j); H.resolveLive(j); H.afterMatch(); }
    if (how === 'closed') go(isClub); if (!up() || locked()) bad.push(at + `the card first (${up()}, ${locked()})`);
    wipe(); $('hr-go').click(); if (up() || !locked()) bad.push(at + `then the store (${up()}, ${locked()})`); St.back(); const at2 = ids.filter(i => !$(i).hidden).join(); if (!$('m-store').hidden || at2 !== 's-manage') bad.push(at + `the store's Back is ${at2}, not Manage`);
    load(); go(isClub); if (up() || !locked()) bad.push(at + 'loaded again: the card again'); St.close(); St.setTier(null); load(); go(isClub); if (up() || (isClub ? C.job : H.get()).leftCard) bad.push(at + 'bought: the card again');
  }
  St.setTier(null); document.querySelectorAll = all; ok(!bad.length, 'the last free match left, a club\'s and a nation\'s, closed or quit: its card, then the Full Game offered over Manage, and never the card again, bought or not' + (bad.length ? ': ' + bad.slice(0, 4).join(' | ') : ''));
}

// 7. damaged, and none where none belongs
{
  const j = nation({ seed:12 }); leave(j); load(); const good = copy(saved()), L = good.leftCard, bad = []; let dropped = 0, kept = 0;
  const cases = [null, 3, 'x', [], {}, { ...L, kind:'club' }, { ...L, kind:'nope' }, { ...L, round:-1 }, { ...L, round:77 }, { ...L, opp:'ZZZ' }, { ...L, opp:7 }, { ...L, opp:'x'.repeat(99) }, { ...L, us:'7' }, { ...L, them:NaN }, { ...L, res:9 }, { ...L, news:'x' }, { ...L, news:[null, 5, { k:'<b>x</b>' }] },
    { ...L, pom:{ k:'x', v:[{ v:[{ v:[] }] }] } }, { ...L, pomId:-4 }, { ...L, week:'<img src=x onerror=alert(1)>' }, { ...L, week:{ opp:'x'.repeat(5000), us:3, them:4 } }, { ...L, week:{ opp:'nobody', us:3, them:'4' } }, { ...L, talk:[[1, 'x'], 'y', [999, 2]] }, { ...L, talk:{} }, { ...L, by:'<i>' }, Object.fromEntries(Object.entries(L).slice(0, 6))];
  for (const [i, c] of cases.entries()) {
    try { const raw = JSON.parse(memory['tryline.v1']); raw.coach = { ...copy(good), leftCard:c }; memory['tryline.v1'] = JSON.stringify(raw); wipe(); load(); H.hub(); if (/<img|<b>|<i>/.test($('hr-news').innerHTML)) bad.push(i + ': marked up'); if (up()) { kept++; $('hr-go').click(); } else dropped++; if (H.get().leftCard) bad.push(i + ': still there'); X.save(); if ('leftCard' in saved()) bad.push(i + ': saved again'); if (!$('hk-title').textContent) bad.push(i + ': no hub'); }
    catch (e) { bad.push(`${i} threw ${e.message}`); }
  }
  ok(!bad.length && dropped >= 12 && kept >= 5, `${cases.length} damaged cards: ${dropped} dropped, ${kept} put right and shown` + (bad.length ? ': ' + bad.join(' | ') : ''));
  const win = copy(good); win.season = null; { const raw = JSON.parse(memory['tryline.v1']); raw.coach = win; memory['tryline.v1'] = JSON.stringify(raw); wipe(); load(); H.hub(); ok(!up() && !H.get().leftCard && H.get().season, 'its window lost from the save: no card, and the hub opens with a new one'); }
  const none = () => !('leftCard' in saved()) && !('leftCard' in H.get());
  nation({ seed:2 }); H.sim(); X.save(); const a = none(); H.watchStart(); H.watchFinish(); X.save(); ok(a && none(), 'nothing of it in the save after a match simmed or watched to the end');
  { // a club's home day on it (26 Dec 2026): on the card however many loads later, and a damaged one left off, never the card with it
    const c = club(); for (let g = 0; g < 9 && H.ahead(c).home !== 0; g++) H.sim(); C.ideaPick('barbecue'); leave(c); load(); const kept = copy(saved(true)), d = kept.leftCard.day, odd = [], show = day => { const raw = JSON.parse(memory['tryline.v1']); raw.club = { ...copy(kept), leftCard:{ ...copy(kept.leftCard), day } }; memory['tryline.v1'] = JSON.stringify(raw); wipe(); load(); C.hubOpen(); const h = up() && ($('hr-news').innerHTML + ($('hr-day').hidden ? '' : $('hr-day').innerHTML)).replace(/<[^>]+>/g, ''); if (h) $('hr-go').click(); return h; };
    const well = show(d); if (!d || !(d.gate > 0) || !(well && well.includes(`Home Crowd ${d.crowd}`) && well.includes('Barbecue +'))) odd.push('whole: ' + well);
    for (const q of ['x', 7, [], {}, { ...d, crowd:-1 }, { ...d, gate:'449' }, { ...d, ads:1.5 }, { ...d, made:1e12 }]) { const h = show(q); if (!h || /Home Crowd|undefined|NaN/.test(h)) odd.push(JSON.stringify(q) + ': ' + h); }
    const no = show({ ...d, idea:'<img src=x>' }); if (!no || !/Home Crowd/.test(no) || /Barbecue|img|undefined/.test(no)) odd.push('an idea there is not: ' + no);
    ok(!odd.length, `a club's home day kept with its card, a damaged one left off and the card shown${odd.length ? ': ' + odd.slice(0, 3).join(' | ') : ''}`);
  }
  ok(canon(H.clean(copy(good))) === canon(good), 'read back as it was saved'); ok(JSON.stringify(L).length < 900, `small: ${JSON.stringify(L).length} characters`);
}

await (async () => {
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  const http = (await import('node:http')).default, path = (await import('node:path')).default, { createRequire } = await import('node:module'), { fileURLToPath } = await import('node:url');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chrome.launch(), url = `http://127.0.0.1:${server.address().port}/index.html`;
  await Promise.all([[844, 390, 'nation', 'ENG'], [667, 375, 'club', 'ENG'], [844, 390, 'nation', 'FRA']].map(async ([w, h, who, union]) => {   // the French one opened once only: the ordinary case
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, isMobile:true, hasTouch:true, serviceWorkers:'block' }), errors = [], fr = union === 'FRA', at = `${w}x${h}, a ${who}${fr ? ' in French' : ''}: `; let page = null;
    await ctx.addInitScript(union => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify({ settings:{ union, tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } })); }, union);
    const open = async () => { page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto(url, { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(500); };
    const tap = async s => { await wait(650); await page.locator(s).first().tap({ timeout:8000 }); await wait(250); }, on = () => page.evaluate(() => [...document.querySelectorAll('.screen')].filter(s => s.checkVisibility()).map(s => s.id).join());
    const job = who === 'club' ? 'club' : 'coach', inSave = () => page.evaluate(k => { const j = JSON.parse(localStorage.getItem('tryline.v1'))[k]; return [!!(j && j.live), !!(j && j.leftCard)].join(); }, job), manage = async () => { await tap('#b-manage'); await tap(who === 'club' ? '#mg-club' : '#mg-nation'); };
    const card = () => page.evaluate(() => { const s = document.getElementById('s-coach-result'), t = s.checkVisibility() ? s.innerText.replace(/\s+/g, ' ') : ''; const over = [...s.querySelectorAll('p,button,span,h2')].filter(e => e.checkVisibility() && !e.children.length && e.textContent.trim() && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().bottom > innerHeight + 1)).length; return { t, over }; });
    await open(); await manage(); if (who === 'club') { await tap('#cw-go'); await tap('#cb-play'); } else { await tap('#hk-go'); await tap('#hk-play'); if ((await on()) === 's-coach-squad') { await tap('#hq-go'); await tap('#hk-play'); } }
    await tap('#hz-play'); await wait(500); await tap('#hz-kick'); await wait(2500); await page.evaluate(() => document.getElementById('md-skip') && document.getElementById('md-skip').checkVisibility() && document.getElementById('md-skip').click()); await wait(1200);
    const live = await page.evaluate(() => !!(window.__tryline.M && window.__tryline.M.hc)); await page.close({ runBeforeUnload:true }).catch(() => {}); await wait(300);
    await open(); const one = await inSave(); if (!fr) for (let i = 0; i < 2; i++) { await page.reload({ waitUntil:'load' }); await wait(700); } const three = await inSave(); await manage(); const c = await card();
    ok(live && one === 'false,true' && three === 'false,true', at + `kicked off, the page closed in the middle, opened${fr ? '' : ' and loaded twice more'}: finished, its card waiting (${live}, ${one}, ${three})`);
    ok((fr ? /Terminé sans toi/i.test(c.t) && /Journée 1 sur 5/i.test(c.t) && !/Round/i.test(c.t) : /Finished without you/i.test(c.t)) && !c.over, at + 'Manage opens on it, all of it on the screen: ' + c.t.slice(0, 150)); if (process.env.SHOTS) await page.screenshot({ path:`${process.env.SHOTS}/left-${who}${fr ? '-fr' : ''}.png` });
    await tap('#hr-go'); const hub = await on(); await page.reload({ waitUntil:'load' }); await wait(700); await manage(); ok((who === 'club' ? ['s-club', 's-club-ask'] : ['s-coach']).includes(hub) && (await on()) === hub && (await inSave()) === 'false,false', at + `Next, and loaded again: straight to the hub, or a club's dilemma before its next game (${hub}, ${await on()})`);
    ok(!errors.length, at + 'no page errors ' + errors.slice(0, 2).join(' | ')); await ctx.close();
  }));
  await browser.close(); server.close();
})();
console.log(`Finished without you: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// The news, the derby's mark and the big game's card on a club's pages (src/ui-club-news.js; the owner, 26 Dec 2026: "News about other clubs and major transfers and rivalries should be
// mentioned ongoing"; Skip Ahead, "Stop at big games"; built as the pictures he approved). What the news is, who the rival is and which games are big is tools/club-world-live.mjs's. Headless,
// seeded, through the pages' own buttons, what is said read back from what is drawn:
//   1. the line on the Club page after every game of a season: the latest piece worth saying there, never a derby the word beside the next game says already; how many are not read; not there
//      with none. The card: every piece, the latest first, its kind and when; opened, read, and nothing else in the save moved; Close and Escape
//   2. Derby on every game with the rival and on no other: the Club page, the team page, the result, Skip Ahead's result; Next Game's card names a big game
//   3. the big game's card: Game by Game stops with it over the Club page, once a game; which, who, how they stand, what it settles; Let It Run plays it and goes on with Auto as it was and
//      the count carried; Pick Team, the game, and the Club page with Skip Ahead there; Escape; put away by any other page
//   4. never two cards at once, a season of interviews, talks and big games through; Minis, Kids and a nation
// and in the browser (TRYLINE_PLAYWRIGHT=1), at five phone sizes, the wide ones with an iPhone's margins:
//   5. the Club page with a line of news in every state it has, the longest names too: nothing scrolls, is cut, or is under the bar; the line 44px and the tiles whole
//   6. the News card and the big game's whole on the screen and clear of the home bar, the list scrolled by a finger, a controller and the keyboard; the marks whole on each page
//   7. a finger tapping all through a run presses nothing on the big game's card, nor does one resting since before it, nor Enter twice; a press after a pause does; Escape, B, Android's Back
// node tools/club-news.mjs        (SEED 7; SIZES=568x320 one size; VERBOSE=1 lists every check, SHOTS=dir keeps pictures)
import fs from 'node:fs';
process.env.SEED ??= '7';
const { T, reseed } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, R = T.seasonRun, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const few = (list, n = 5) => { const all = [...new Set(list)]; return all.length ? `: ${all.length}, ${all.slice(0, n).join(' | ')}` : ''; };
const memory = {}, KEY = 'tryline.v1'; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const settings = D.settings(), setAge = v => { T.profile.get().age = v; }; settings.played = 99; settings.kids = false; settings.diff = 1; setAge('adult'); T.store.setTier('full'); R.HX.hand = true;
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'), ids = c => [...html.matchAll(new RegExp(`class="${c}[^"]*" id="([^"]+)"`, 'g'))].map(m => m[1]), SCREENS = ids('screen'), CARDS = ids('modal'), qsa = document.querySelectorAll;
for (const id of CARDS) $(id).hidden = true; document.querySelectorAll = sel => (sel === '.screen' ? SCREENS.map($) : sel === '.modal' ? CARDS.map($) : sel === '.screen, .modal' ? [...SCREENS, ...CARDS].map($) : qsa(sel));
const on = () => SCREENS.filter(id => !$(id).hidden).join() || 'none', cards = () => CARDS.filter(id => !$(id).hidden), plain = t => t.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\u00a0/g, ' ').trim(), text = id => $(id).textContent.replace(/\u00a0/g, ' ');
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v)), unread = j => { const q = copy(j); q.others = { ...q.others }; delete q.others.seen; return canon(q); };
const Q0 = [C.Q.n, C.Q.kids], asks = yes => { [C.Q.n, C.Q.kids] = yes ? Q0 : [0, 0]; }, IV = T.interview, listName = t => plain(X.sideName ? X.sideName(t) : t.name);
const club = (seed, o = {}) => { D.goHome(); H.set(null); C.job = null; const at = { union:o.union || 'ENG', county:o.union ? null : 'SUR' }, j = C.start({ ...at, cat:o.cat, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; return j; };
const hub = () => { C.hubOpen(); for (let g = 0; g < 4 && on() !== 's-club'; g++) { if (on() === 's-club-ask') C.askTap(0); else if (on() === 's-club-paper') C.paperGo(); else break; } return on(); };
const next = j => C.yourGames(j)[C.games(j)], isNext = j => { const g = next(j); return !!g && j.stage === 'tests' && g.p.includes(C.rival(j)); };
/* The News card as it is drawn. */
const rows = () => [...$('hk-keylist').innerHTML.matchAll(/<li( class="hot")?><i>([^<]*)<\/i><span>([\s\S]*?)<\/span><em>([^<]*)<\/em><\/li>/g)].map(m => ({ hot:!!m[1], kind:plain(m[2]), text:plain(m[3]), when:plain(m[4]) }));
const KINDS = { derby:'Derby', transfer:'Transfer', result:'Result', bid:'Bid', rival:'Rival', table:'Table', list:'Shortlist' };
asks(false);

// 1. the line, and the card
{
  const bad = [], n = { looks:0, none:0, opened:0, kinds:new Set(), most:0, derby:0, summer:0 };
  for (const [seed, o] of [[5, {}], [7, {}], [12, { union:'FRA' }], [3, { cat:'women' }], [21, {}]]) {
    const j = club(seed, o);
    for (let y = 1; y <= 2; y++) {
      for (let g = 0; g < 60 && j.stage === 'tests'; g++) {
        if (hub() !== 's-club') { bad.push(`${seed}: on ${on()}`); break; }
        const N = C.news(j), f = next(j), want = N.list.find(x => !/next: (the derby|your rivals)$/.test(plain(x.text))), b = $('cb-news'), say = text('cb-say'), count = text('cb-new'); n.looks++; n.most = Math.max(n.most, N.list.length);
        if (b.hidden !== !want) bad.push(`${seed}, game ${g}: ${b.hidden ? 'no line' : 'a line'} with ${N.list.length} pieces`);
        if (!want) n.none++; else {
          if (say !== plain(want.text)) bad.push(`"${say}", not "${plain(want.text)}"`); if (/next: (the derby|your rivals)$/.test(say)) n.derby++; if (N.list.some(x => / next[.:]/.test(plain(x.text)) && x.round !== f.r + 1)) bad.push(`a derby played, and still next: game ${g}`);
          if (count !== (N.fresh ? N.fresh + ' New' : '')) bad.push(`"${count}" with ${N.fresh} unread`);
          if (g % 4 === 3) {
            const was = unread(j); $('cb-news').click(); const L = rows(); n.opened++;
            if (cards().join() !== 'm-hkey' || text('hk-keyq') !== 'News' || L.length !== N.list.length) bad.push(`the card: ${cards()}, "${text('hk-keyq')}", ${L.length} of ${N.list.length}`);
            L.forEach((r, k) => { const x = N.list[k]; n.kinds.add(r.kind); if (!x.round) n.summer++; if (r.text !== plain(x.text) || r.kind !== KINDS[x.kind] || r.hot !== ['derby', 'rival'].includes(x.kind) || r.when !== (x.round ? 'Round ' + x.round : 'Summer')) bad.push(`row ${k}: ${canon(r)}, not ${x.kind} "${x.text}" ${x.round}`); });
            if (L.some((r, k) => k && N.list[k].at > N.list[k - 1].at)) bad.push('not the latest first'); if (unread(j) !== was) bad.push('reading it changed the club'); if (C.news(j).fresh || text('cb-new')) bad.push(`read, and still "${text('cb-new')}"`);
            const kept = JSON.parse(memory[KEY]).club; if ((kept.others || {}).seen !== j.others.seen) bad.push('not kept as read'); $('hk-keyclose').click(); if (cards().length || on() !== 's-club' || text('cb-say') !== say) bad.push('Close');
          }
        }
        H.sim();
      }
      if (y === 1) { j.board.strikes = 0; C.advance(); if (j.stage !== 'close') break; if (j.offered) C.callNotYet(); C.newSeason(); }
    }
  }
  ok(!bad.length && n.looks > 150 && !n.none && !n.derby, `the line on the Club page after ${n.looks} games: the latest worth saying there, and how many are unread; always there, as your rival is said before the first game, and never that the derby is next, which the word beside it says${few(bad)}`);
  ok(n.opened > 25 && n.most === 30 && n.summer > 0 && n.kinds.size >= 5, `the card, opened ${n.opened} times: up to ${n.most} pieces, ${[...n.kinds].join(', ')}, the summer's called Summer; read, and nothing else in the save moved`);
  { const j = club(5), keep = C.N.keep; C.N.keep = 0; hub(); const none = $('cb-news').hidden; C.N.keep = keep; hub(); ok(none && !$('cb-news').hidden && /^Your rival: /.test(text('cb-say')), 'and with no news at all, no line'); void j; }
  const j = club(5); for (let g = 0; g < 9; g++) H.sim(); hub(); const said = C.news(j).fresh; X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory[KEY])); setAge(age); C.mode = true; hub(); ok(said > 0 && text('cb-new') === said + ' New', `the same after a reload (${said} unread)`);
}

// 2. Derby, where the next game or a result is one
{
  const bad = [], n = { games:0, derbies:0, big:0, run:0, world:0 };
  for (const seed of [5, 9, 14]) {
    const j = club(seed); C.N.stop = false;
    for (let g = 0; g < 60 && j.stage === 'tests'; g++) {
      const yes = isNext(j), B = C.bigGame(j); n.games++; n.derbies += yes; n.big += !!B;
      hub(); const tags = [!$('cb-derby').hidden]; H.skipOpen(); const chip = plain(($('hf-opts').innerHTML.match(/<button[^>]*id="hf-next"[\s\S]*?<\/button>/) || [''])[0].replace(/></g, '> <')), named = ['Title Decider', 'Promotion Decider', 'Relegation Decider', 'Title Race', 'Promotion Race', 'Relegation Battle', 'Derby', 'Rival'].filter(w => chip.includes(w));
      if (named.join() !== (B ? B.name : '')) bad.push(`Next Game says "${chip}", not ${B ? B.name : 'none'}`); if (!/Big Games/.test($('hf-opts').innerHTML)) bad.push('Game by Game does not say it stops for them');
      H.sheetOpen(); tags.push(!$('hz-derby').hidden);
      if (g % 3) { H.simGo(); tags.push(!$('hr-derby').hidden); if (on() !== 's-coach-result') bad.push('no result: ' + on()); $('hr-go').click(); }
      else { C.hubOpen(); C.skipGo('auto'); if (on() === 's-coach-skipped') $('hg-on').click(); tags.push(!$('hx-derby').hidden); n.run++; const top = C.newsTop(j), h = $('hx-main').innerHTML, m = /<p class="hx-world"[^>]*><i class="nw-k( hot)?">([^<]*)<\/i> ([^<]*)<\/p>/.exec(h); n.world += !!m; if (!!m !== !!top || (m && (plain(m[3]) !== plain(top.text) || m[2] !== KINDS[top.kind] || !!m[1] !== ['derby', 'rival'].includes(top.kind)))) bad.push(`its line of news "${m && m[0]}", not "${top && top.text}"`); R.state().t = 9; $('hx-stop').click(); }
      if (tags.some(t => t !== yes)) bad.push(`${seed}, game ${g + 1}: ${tags}, not ${yes}`);
    }
    C.N.stop = true;
  }
  ok(!bad.length && n.derbies >= 5 && n.world > 5, `${n.games} games, ${n.derbies} of them derbies: said on the Club page, the team page and the result, by hand and in Skip Ahead, and on no other; ${n.big} big games named on Next Game's card; the league's news on ${n.world} of ${n.run} of Skip Ahead's results${few(bad)}`);
  D.goHome(); C.job = null; C.mode = false; const hc = (H.start({ nat:'WAL', cat:'men', seed:4 }), H.get()); H.announce(H.squadPick(hc)); H.hub(); H.sheetOpen(); const sheet = $('hz-derby').hidden; H.skipOpen(); H.skipGo('window'); ok(sheet && $('hx-derby').hidden && !/hx-world/.test($('hx-main').innerHTML) && on() === 's-coach-run', 'a nation: no derby, and no club\'s news on its results'); D.goHome(); H.set(null);
}

// 3. the big game's card
{
  const bad = [], n = { up:0, run:0, team:0, back:0, whys:{}, stakes:0, first:0, both:0 };
  for (const seed of [2, 3, 5, 8, 14, 31]) {
    const j = club(seed); let total = 0; hub(); C.skipGo('auto');
    for (let g = 0; g < 200 && j.stage === 'tests'; g++) {
      if (R.state()) { R.step(); continue; }
      if (on() === 's-coach-skipped') { $('hg-on').click(); continue; }
      if (on() === 's-club-ask') { C.askTap(0); if (!R.state() && !C.bigUp()) { total = C.games(j); C.skipGo('auto'); } continue; }   // one a card of the club's own brings, with the rest of them off
      if (cards().join() !== 'm-big' || on() !== 's-club') { if (on() === 's-club-end') break; bad.push(`${seed}: on ${on()} ${cards()}`); break; }
      const B = C.bigGame(j), f = next(j), played = C.games(j) > 0, sides = [...$('bg-sides').innerHTML.matchAll(/<li>[\s\S]*?<b[^>]*>([\s\S]*?)<\/b>(?:<span class="bg-at">([^<]*)<\/span>)?<\/li>/g)].map(m => [plain(m[1]), plain(m[2] || '')]), table = C.table(j, C.your(j), C.lastRound(j)), at = id => { const k = table.findIndex(x => x.id === id); return `${k + 1}${['th', 'st', 'nd', 'rd'][k + 1 > 3 ? 0 : k + 1]} · ${table[k].Pts} Point${table[k].Pts === 1 ? '' : 's'}`; }; n.up++; n.whys[B.why] = (n.whys[B.why] || 0) + 1; n.first += !played; n.both += B.derby && B.why !== 'derby';
      if (text('bg-title') !== B.name || text('bg-stakes') !== plain(B.stakes) || $('bg-stakes').hidden !== !B.stakes || $('bg-derby').hidden !== !(B.derby && B.why !== 'derby')) bad.push(`"${text('bg-title')}", "${text('bg-stakes')}"`); n.stakes += !!B.stakes;
      if (!text('bg-eyebrow').startsWith(`Round ${f.r + 1} of `) || !text('bg-eyebrow').endsWith(f.p[0] === j.id ? 'Home' : 'Away')) bad.push(text('bg-eyebrow'));
      const opp = f.p.find(id => id !== j.id); if (sides.length !== 2 || sides[1][0] !== listName(C.team(j, opp)) || sides[0][1] !== (played ? at(j.id) : '') || sides[1][1] !== (played ? at(opp) : '')) bad.push(`${canon(sides)}, not ${at(j.id)}, ${at(opp)}`);
      if (!C.bigRun() || C.bigRun().tests !== C.games(j) - total) bad.push(`${C.bigRun() && C.bigRun().tests} played since it was pressed, not ${C.games(j) - total}`);
      const had = C.games(j), way = n.up % 4;
      if (way === 1 || way === 3) { n.run++; const auto = R.auto(); $('bg-run').click(); if (cards().length || on() !== 's-coach-run' || C.games(j) !== had + 1 || R.auto() !== auto || !$('hx-title').textContent.startsWith(`Round ${f.r + 1} of `)) bad.push(`Let It Run: ${on()} ${cards()}, ${C.games(j) - had} played, Auto ${R.auto()}`); if (way === 3 && !R.auto() && R.state()) $('hx-auto').click(); }
      else if (way === 2) { n.team++; $('bg-go').click(); if (cards().length || on() !== 's-coach-sheet' || C.games(j) !== had || C.run()) bad.push(`Pick Team: ${on()} ${cards()}`); H.simGo(); if (cards().includes('m-big')) bad.push('still up over the result'); if (IV.up()) { IV.shut(); } $('hr-go').click(); if (j.stage === 'done') { if (on() !== 's-club-end' || cards().length) bad.push(`the last game, then ${on()} ${cards()}`); break; } if (on() !== 's-club' || cards().length || $('cb-skip').hidden) bad.push(`then ${on()} ${cards()}`); total = C.games(j); $('cb-skip').click(); if (on() !== 's-coach-skip') bad.push('Skip Ahead: ' + on()); C.skipGo('auto'); if (cards().includes('m-big') && C.games(j) === had + 1 && !C.bigGame(j)) bad.push('stopped again for the one just played'); }
      else { n.back++; C.bigBack(true); if (cards().length || on() !== 's-club' || C.run() || C.games(j) !== had) bad.push(`its Back: ${on()} ${cards()}`); total = had; C.skipGo('auto'); if (on() !== 's-coach-run' || C.games(j) !== had + 1) bad.push(`pressed again: ${on()} ${cards()}, ${C.games(j) - had} played`); }
    }
    if (j.stage !== 'done') bad.push(`${seed}: left at ${j.stage}, game ${C.games(j)}`);
  }
  ok(!bad.length && n.up >= 12 && Object.keys(n.whys).length >= 2 && n.run && n.team && n.back, `Game by Game stops ${n.up} times over six seasons, the card over the Club page (${JSON.stringify(n.whys)}; ${n.both} a derby as well, ${n.first} before a first game): which game, who, how they stand, what it settles; Let It Run plays it and goes on (${n.run}), Pick Team is the team page, the game, and the Club page with Skip Ahead there (${n.team}), Back the Club page alone (${n.back})${few(bad)}`);
  const same = []; for (const seed of [3, 14]) { const run = stop => { reseed(seed); const j = club(seed); C.N.stop = stop; hub(); C.skipGo('auto'); for (let g = 0; g < 200 && on() !== 's-club-end'; g++) { if (R.state()) R.step(); else if (C.bigUp()) $('bg-run').click(); else if (on() === 's-club-ask') C.askTap(0); else $('hg-on').click(); } C.N.stop = true; const q = copy(j); delete q.skip; return [canon(q), R.done().tests, C.yourGames(j).length]; }, [a, b] = [run(true), run(false)]; same.push(a[0] === b[0] && a[1] === a[2] && b[1] === a[1]); } ok(same.every(Boolean), 'a season stopped for each and let run is the same to the byte as one with no stop, its games all counted at the end');
  // the app closed with the card up: opened again, Skip Ahead stops there again, until the card is answered or put away
  { const bad = []; let n = 0; for (const seed of [2, 5, 14]) { let j = club(seed); const go = () => { hub(); C.skipGo('auto'); for (let g = 0; g < 90 && (R.state() || on() === 's-club-ask') && !C.bigUp(); g++) { if (R.state()) R.step(); else { C.askTap(0); if (!R.state() && !C.bigUp()) C.skipGo('auto'); } } return C.bigUp() ? C.games(C.job) : -1; };
    const at = go(); if (at < 0) { bad.push(`${seed}: no card`); continue; } const kept = memory[KEY]; D.goHome(); memory[KEY] = kept; const age = T.profile.get().age; X.restore(JSON.parse(kept)); setAge(age); C.mode = true; j = C.job; settings.played = 99; const again = go(); n++; if (again !== at) bad.push(`${seed}: stopped after ${at}, and opened again after ${again}`);
    C.bigBack(true); const told = JSON.parse(memory[KEY]).club.skip.big; if (told !== j.year*100 + next(j).r) bad.push(`${seed}: put away, and not kept`); const on2 = go(); if (on2 === at) bad.push(`${seed}: put away, and stopped there again`); D.goHome(); } ok(!bad.length && n === 3, `the app closed with the card up: Skip Ahead stops there again, until it is answered or put away${few(bad)}`); }
  // a rival who is only the closest to you: the word is Rival, on the card, the pages and in the news
  { const j = club(8), far = (() => { D.goHome(); C.job = null; const k = C.start({ union:'ENG', county:null, seed:8, id:'RAM' }); C.mode = true; return k; })(); void j; while (!isNext(far)) H.sim(); hub(); const tag = [$('cb-derby').hidden, text('cb-derby')]; C.bigOpen({ tests:0 }); const title = text('bg-title'); C.bigBack(true); H.sheetOpen(); tag.push(text('hz-derby')); H.simGo(); tag.push(text('hr-derby')); hub(); const say = text('cb-say'); D.goHome(); const near = club(5); while (!isNext(near)) H.sim(); hub(); const was = text('cb-derby'); ok(canon(tag) === canon([false, 'Rival', 'Rival', 'Rival']) && title === 'Rival' && /your rivals|Your rivals/.test(say) && !/derby/.test(say) && was === 'Derby', `with nobody near it is Rival and not Derby: ${canon(tag)}, "${title}", "${say}"; near you, ${was}`); }
  { const j = club(5); let g = 0; hub(); C.skipGo('auto'); while (R.state() && g++ < 60) R.step(); const up = cards().join(); C.moneyShow(); const gone = !cards().length && !C.bigRun(); hub(); ok(up === 'm-big' && gone && !cards().length && j.stage === 'tests', 'any other page coming up puts it away, and it is not back'); }
}

// 4. one card at a time; the young
{
  asks(true); const bad = [], n = { asked:0, big:0, talks:0, games:0 };
  for (const seed of [4, 11, 19, 23]) {
    const j = club(seed); let auto = 0;
    for (let g = 0; g < 400 && j.stage === 'tests'; g++) {
      if (cards().length > 1) bad.push(`${cards()} at once over ${on()}`);
      if (R.state()) { if (++auto % 3) R.step(); else { R.state().t = 9; $('hx-stop').click(); } continue; }
      if (C.bigUp()) { n.big++; if (IV.up()) bad.push('an interview under it'); $('bg-go').click(); continue; }
      if (on() === 's-club-ask') { C.askTap(0); continue; } if (on() === 's-coach-skipped') { $('hg-go').click(); continue; } if (on() === 's-club-market') { $('mk-back').click(); continue; }
      if (on() === 's-coach-sheet') { H.simGo(); n.games++; if (cards().length > 1) bad.push(`${cards()} over a result`); if (IV.up()) { n.asked++; IV.pass(); IV.shut(); } if (cards().length) bad.push(`${cards()} left`); $('hr-go').click(); continue; }
      if (on() === 's-club') { C.skipGo('auto'); continue; } hub();
    }
    if (j.stage !== 'done') bad.push(`${seed}: left on ${on()} ${cards()}`);
  }
  ok(!bad.length && n.big >= 6 && n.asked >= 2, `four seasons, ${n.big} big games taken by hand and ${n.asked} interviews after them: never two cards at once${few(bad)}`); asks(false);
  const young = []; for (const [what, set] of [['Minis', () => setAge('mini')], ['Kids', () => { settings.kids = true; settings.diff = 0; }]]) { set(); let big = 0, line = 0; for (const seed of [4, 8]) { const j = club(seed); for (let g = 0; g < 60 && j.stage === 'tests'; g++) { hub(); line += !$('cb-news').hidden; if (!$('cb-news').hidden) { $('cb-news').click(); for (const r of rows()) if (['Transfer', 'Bid', 'Shortlist'].includes(r.kind) || /\bfor \d|\bk\b/.test(r.text)) young.push(`${what}: ${r.kind} ${r.text}`); $('hk-keyclose').click(); } const B = C.bigGame(j); if (B) { big++; if (B.why === 'down') young.push(what + ': going down'); } H.sim(); } } if (!line || !big) young.push(`${what}: ${line} lines, ${big} big games`); setAge('adult'); settings.kids = false; settings.diff = 1; }
  ok(!young.length, `Minis and Kids: the league's news and the derbies, with no transfers in it and nobody going down${few(young)}`);
}
C.job = null; H.set(null);

// 5 to 7. the browser
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default, { fileURLToPath } = await import('node:url');
  if (process.env.TRYLINE_PLAYWRIGHT !== '1' || process.env.NO_BROWSER) { console.log('skip the browser checks (TRYLINE_PLAYWRIGHT=1 runs them)'); return; }
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { console.log('skip the browser checks: Playwright is not installed'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms)), TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json' };
  const server = http.createServer((req, res) => { const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html'); if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chrome.launch(), base = `http://127.0.0.1:${server.address().port}/`;
  const one = async ([w, h]) => {
    const inset = w > 800 ? 47 : 0, at = `${w}x${h}: `, ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:process.env.SHOTS ? 2 : 1, isMobile:true, hasTouch:true, serviceWorkers:'block' }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), errors = []; page.on('pageerror', e => errors.push(e.message));
    if (inset) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets:{ top:0, left:inset, right:inset, bottom:21 } });
    await page.addInitScript(s => { if (!localStorage.getItem('tryline.v1')) localStorage.setItem('tryline.v1', JSON.stringify(s)); }, { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:9 } });
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready); await wait(300);
    await page.evaluate(inset => {
      const T = window.__tryline, C = T.club, H = T.coach, D = T.debug, R = T.seasonRun, $ = window.$$ = id => document.getElementById(id); T.store.setTier('full'); T.profile.get().age = 'adult'; C.Q.n = C.Q.kids = 0; R.HX.hand = true;
      window.on = () => [...document.querySelectorAll('.screen, .modal')].filter(x => !x.hidden).map(x => x.id).join();
      window.club = (seed, o = {}) => { D.goHome(); H.set(null); C.job = null; const at = { union:o.union || 'ENG', county:o.union ? null : 'SUR' }, j = C.start({ ...at, cat:o.cat, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; return j; };
      window.play = (j, until) => { for (let g = 0; g < 60 && j.stage === 'tests' && !until(j); g++) H.sim(); if (C.askNow(j)) C.askPick(1); return j; };   // a dilemma would be on the hub before the page looked at
      window.derby = j => { const g = C.yourGames(j)[C.games(j)]; return !!g && C.games(j) > 3 && g.p.includes(C.rival(j)); };
      window.decider = j => { const B = C.bigGame(j); return !!B && B.why !== 'derby'; };
      const box = e => e.getBoundingClientRect(), up = e => e.getClientRects().length && !e.closest('.sr, .hz-sr'), wide = e => { const r = document.createRange(); r.selectNodeContents(e); return box(r).width; };
      window.cut = (S, out) => { for (const e of S.querySelectorAll('*')) { if (!up(e) || e.children.length || !e.textContent.trim() || e.closest('.hz-pitch, .hz-panel, .mbar')) continue; const s = getComputedStyle(e); if (s.display !== 'inline' && (e.scrollWidth > e.clientWidth + 1 || (/hidden|clip/.test(s.overflowX) && s.whiteSpace === 'nowrap' && wide(e) > box(e).width + 0.5))) out.push('cut: ' + e.textContent.trim().slice(0, 40)); if (parseFloat(s.fontSize) < 10.9) out.push(`small, ${s.fontSize}: ${e.textContent.trim().slice(0, 30)}`); } return out; };
      /* The Club page as it is: what is wrong with it. */
      window.hub = () => { for (const a of document.getAnimations()) a.finish(); const S = $('s-club'), out = [], foot = box(S.querySelector('.mbar')).top, N = $('cb-news'), say = $('cb-say'); if (window.on() !== 's-club') return ['on ' + window.on()];
        if (S.scrollHeight > S.clientHeight || S.scrollWidth > S.clientWidth) out.push(`scrolls ${S.scrollHeight - S.clientHeight}`); const r = box(N); if (N.hidden) out.push('no line'); if (r.height < 43.9 || r.left < inset - 0.5 || r.right > innerWidth - inset + 0.5) out.push(`the line ${[r.left, r.right, r.height].map(Math.round)}`);
        if (say.scrollHeight > say.clientHeight + 1 || say.scrollWidth > say.clientWidth + 1) out.push('the news is cut: ' + say.textContent); const all = [box(S.querySelector('.cb-head')), r, ...[...S.querySelectorAll('.cb-tiles > *')].map(box)]; if (all[0].bottom > r.top + 0.5 || all[2].top < r.bottom + 3) out.push('one on another'); if (all.some(q => q.bottom > foot - 1)) out.push('under the bar');
        for (const t of S.querySelectorAll('.cb-tile')) { const q = box(t); if (q.height < 44) out.push(`${t.id} ${Math.round(q.height)} tall`); for (const c of t.children) { const k = box(c); if (!k.height) continue; if (k.top < q.top + 0.5 || k.bottom > q.bottom - 0.5 || (c.scrollWidth > c.clientWidth + 1 && !c.matches('.cb-bar'))) out.push(`${t.id}: "${c.textContent}" ${[k.top - q.top, q.bottom - k.bottom].map(x => x.toFixed(1))}`); } }
        const t = $('cb-derby'), T1 = box(t); if (!t.hidden && ([...S.querySelectorAll('.hk-headbtns .btn')].some(b => !b.hidden && box(b).left < T1.right && box(b).bottom > T1.top && box(b).top < T1.bottom) || T1.bottom > r.top)) out.push('the word Derby on something'); if (!t.hidden) { const k = document.createRange(); k.selectNodeContents($('cb-line')); const by = parseFloat(getComputedStyle($('cb-line')).fontSize)/5; if ([...k.getClientRects()].some(q => q.left < T1.right && q.right > T1.left && q.bottom - by > T1.top && q.top + by < T1.bottom)) out.push('the word Derby on the line over it'); } return window.cut(S.querySelector('.wrap'), out); };
      /* A card: whole on the screen, clear of the home bar, its buttons a thumb's size. */
      window.card = id => { for (const a of document.getAnimations()) a.finish(); const M = $(id), c = M.querySelector('.card'), r = box(c), out = []; if (M.hidden) return ['not up']; if (r.top < 0 || r.bottom > innerHeight - (inset ? 21 : 0) || r.left < inset || r.right > innerWidth - inset) out.push(`off the screen ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`); if (c.scrollHeight > c.clientHeight + 1) out.push('the card scrolls');
        const B = [...c.querySelectorAll('.btn')].map(box); if (B.some(b => b.height < 43.9 || b.width < 43.9 || b.bottom > r.bottom)) out.push('a button ' + B.map(b => Math.round(b.height))); if (id === 'm-big' && Math.abs(B[0].width - B[1].width) > 1) out.push('not equal halves'); if (id === 'm-big' && c.querySelectorAll('.primary').length !== 1) out.push('not one main button'); return window.cut(c, out); };
    }, inset);
    const shot = n => (process.env.SHOTS ? page.screenshot({ path:`${process.env.SHOTS}/news-${n}-${w}x${h}.png` }) : null), on = () => page.evaluate(() => window.on());
    // 5. the Club page
    const bad = []; let looks = 0;
    const see = async (name, f, ...a) => { await page.evaluate(f, ...a); await page.evaluate(() => { window.__tryline.club.hubOpen(); }); await wait(60); looks++; bad.push(...(await page.evaluate(() => window.hub())).map(x => name + ', ' + x)); await shot('hub-' + name.replace(/\W+/g, '-')); };
    await see('a derby next', () => { window.play(window.club(7), window.derby); }); await see('the window open', () => { const C = window.__tryline.club; window.play(window.club(5), j => C.window(j) === 'mid'); }); await see('a derby in the window', () => { const C = window.__tryline.club; for (let s = 1; s < 80; s++) { const j = window.play(window.club(s), q => C.window(q) === 'mid' && window.derby(q)); if (j.stage === 'tests') return; } });
    await see('late', () => { const C = window.__tryline.club; const j = window.play(window.club(3), j => C.yourGames(j).length - C.games(j) < 3); j.ready = ['med']; }); await see('building', () => { const j = window.play(window.club(9), j => window.__tryline.club.games(j) > 8); j.sites = [['cap', 14]]; j.funds = -2300; });
    await see('France', () => { window.play(window.club(12, { union:'FRA' }), window.derby); }); await see('women', () => { window.play(window.club(3, { cat:'women' }), window.derby); }); await see('Juniors', () => { window.__tryline.profile.get().age = 'junior'; window.play(window.club(6), window.derby); }); await see('Minis', () => { window.__tryline.profile.get().age = 'mini'; window.play(window.club(6), window.derby); }); await page.evaluate(() => { window.__tryline.profile.get().age = 'adult'; });
    // both jobs, the nation's tile among the six, in every game of a season with a derby or a round off in its line
    { const n = await page.evaluate(() => { const T = window.__tryline, C = T.club, out = []; let looks = 0; for (let s = 1; s < 12 && !looks; s++) { const j = window.club(700 + s); for (let y = 1; y <= 2; y++) { while (j.stage === 'tests') { if (C.askNow(j)) C.askPick(1); T.coach.sim(); } j.board.strikes = 0; C.advance(); if (y === 1) C.newSeason(); } if (j.stage !== 'close') continue; j.offered = true; if (!C.callTake()) continue; C.newSeason(); T.coach.announce(T.coach.squadPick(T.coach.get()));
        for (let g = 0; g < 60 && j.stage === 'tests'; g++) { C.mode = true; if (C.askNow(j)) C.askPick(1); C.hubOpen(); if (window.on() === 's-club' && !document.getElementById('cb-news').hidden && document.getElementById('cb-jnat') && (g < 2 || !document.getElementById('cb-derby').hidden || /No Game/.test(document.getElementById('cb-line').textContent))) { looks++; for (const x of window.hub()) out.push(`both jobs, game ${g + 1}, ${x}`); } C.mode = true; j.sheet = null; if (C.nationDue()) { const h = T.coach.get(); C.mode = false; if (h.stage === 'squad') T.coach.announce(T.coach.squadPick(h)); else if (h.stage === 'tests') T.coach.sim(); else T.coach.advance(); C.mode = true; } else T.coach.sim(); } } return [looks, out]; }); looks += n[0]; bad.push(...n[1]); if (n[0] < 3) bad.push(`both jobs seen ${n[0]} times`); await shot('hub-both-jobs'); }
    // the longest names there are, in every kind of piece
    bad.push(...await page.evaluate(async () => { const T = window.__tryline, C = T.club, out = [], $ = window.$$; window.play(window.club(7), window.derby); C.hubOpen(); const L = ['Leamingtonians sign B. Featherstonehaugh from Old Reigatians for 24.8k, a league record', 'London South Africa 105, Old Wimbledonian 100. 15 defeats in a row for Old Wimbledonian', 'Old Wimbledonian want B. Featherstonehaugh, on your shortlist']; for (const t of L) { $('cb-say').textContent = t; $('cb-new').textContent = '30 New'; T.hzFitAll ? T.hzFitAll($('s-club')) : window.dispatchEvent(new Event('resize')); await new Promise(r => setTimeout(r, 40)); for (const x of window.hub()) out.push('the longest names, ' + x); } return out; })); looks += 3; await shot('longest');
    ok(!bad.length, at + `the Club page with its line of news, ${looks} ways: nothing scrolls, is cut or is on another, the line 44px, the tiles whole${few(bad)}`);
    // 6. the two cards, and the marks
    const say = []; await page.evaluate(() => { window.play(window.club(23), window.decider); window.__tryline.club.hubOpen(); }); await wait(520); await page.locator('#cb-news').tap(); await wait(200); say.push(...(await page.evaluate(() => window.card('m-hkey'))).map(x => 'News, ' + x)); await shot('card');
    const L = await page.locator('#hk-keylist').boundingBox(), top = () => page.evaluate(() => document.getElementById('hk-keylist').scrollTop), x0 = L.x + L.width/2, y0 = L.y + L.height - 20; await wait(500); await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:x0, y:y0 }] }); for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ x:x0, y:y0 - 14*i }] }); await wait(16); } await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); await wait(300); const byHand = await top(); if (!(byHand > 40)) say.push(`a finger scrolls it ${byHand}`);
    await page.evaluate(() => { document.getElementById('hk-keylist').scrollTop = 0; }); await page.keyboard.press('Tab'); const tab = await page.evaluate(() => document.activeElement.id); await page.keyboard.press('PageDown'); await wait(350); const byKey = await top(); await page.keyboard.press('Tab'); const back = await page.evaluate(() => document.activeElement.id); if (tab !== 'hk-keylist' || !(byKey > 40) || back !== 'hk-keyclose') say.push(`the keyboard: ${tab}, ${byKey}, ${back}`); await page.keyboard.press('Escape'); await wait(60); const shut = await page.evaluate(() => [window.on(), document.activeElement.id].join()); if (shut !== 's-club,cb-news') say.push('Escape: ' + shut);
    const pad = await page.evaluate(async () => { const T = window.__tryline, z = ms => new Promise(r => setTimeout(r, ms)), ring = () => (document.querySelector('.padfocus') || {}).id, L = document.getElementById('hk-keylist'), out = []; await z(500); T.debug.setDev('pad'); T.setFocus(document.getElementById('cb-news')); T.navPress(0); await z(500); out.push(window.on(), ring()); T.navMove(0, 0, -1); out.push(ring()); L.scrollTop = 0; for (let i = 0; i < 30 && ring() === 'hk-keylist'; i++) T.navMove(0, 0, 1); out.push(L.scrollTop > 40, ring()); T.navBack(0); await z(60); out.push(window.on(), ring()); T.setFocus(null); T.debug.setDev('touch'); return out.join(); }); if (pad !== 's-club,m-hkey,hk-keyclose,hk-keylist,true,hk-keyclose,s-club,cb-news') say.push('a controller: ' + pad);
    for (const [name, seed, f] of [['decider', 23, 'decider'], ['derby', 7, 'derby']]) { await page.evaluate(([seed, f]) => { const C = window.__tryline.club; window.play(window.club(seed), window[f]); C.hubOpen(); C.skipGo('auto'); }, [seed, f]); await wait(80); say.push(...(await page.evaluate(() => window.card('m-big'))).map(x => `the ${name}'s card, ${x}`)); await shot('big-' + name); }
    say.push(...await page.evaluate(async () => { const $ = window.$$, out = []; $('bg-sides').querySelectorAll('b').forEach((b, i) => { b.textContent = ['Old Leamingtonians Women', 'London South Africa Women'][i]; }); $('bg-stakes').hidden = false; $('bg-stakes').textContent = 'You have won the last 14 against them'; $('bg-title').textContent = 'Relegation Decider'; window.dispatchEvent(new Event('resize')); await new Promise(r => setTimeout(r, 40)); for (const x of window.card('m-big')) out.push('its longest words, ' + x); return out; })); await shot('big-longest');
    for (const [name, f] of [['the team page', () => { window.play(window.club(7), window.derby); window.__tryline.coach.sheetOpen(); return 'hz-derby'; }], ['a result', () => { window.__tryline.coach.simGo(); window.__tryline.interview.shut(); return 'hr-derby'; }], ['Skip Ahead\'s result', () => { const C = window.__tryline.club; window.play(window.club(7), window.derby); C.N.stop = false; C.hubOpen(); C.skipGo('auto'); C.N.stop = true; return 'hx-derby'; }], ['Skip Ahead', () => { const C = window.__tryline.club; window.play(window.club(23), window.decider); C.hubOpen(); window.__tryline.coach.skipOpen(); return 'hf-next'; }]]) {
      const id = await page.evaluate(f); await wait(80); say.push(...await page.evaluate(([name, id]) => { for (const a of document.getAnimations()) a.finish(); const e = document.getElementById(id), S = e.closest('.screen'), r = e.getBoundingClientRect(), out = []; if (S.hidden || !r.width) return [`${name}: ${id} not there, ${window.on()}`]; if (S.scrollHeight > S.clientHeight + 1) out.push('scrolls ' + (S.scrollHeight - S.clientHeight)); if (r.top < 0 || r.right > innerWidth || e.scrollWidth > e.clientWidth + 1) out.push(id + ' cut'); if (id === 'hr-derby' && document.getElementById('hr-title').getBoundingClientRect().top < r.bottom - 6) out.push('the word Won beside the round, not under it'); if (e.matches('.derby')) for (const o of S.querySelectorAll('.head .btn, .head h2, .head .eyebrow, .hz-vs > *, .hz-pitch')) { const q = o.getBoundingClientRect(); if (o.getClientRects().length && q.left < r.right - 1 && q.right > r.left + 1 && q.top < r.bottom - 3 && q.bottom > r.top + 3) out.push(`${id} on ${o.id || o.className}`); } return window.cut(S.querySelector('.head'), out).map(x => name + ', ' + x); }, [name, id])); await shot('mark-' + name.replace(/\W+/g, '-')); }
    ok(!say.length, at + `the News card whole, its list scrolled by a finger, the keyboard and a controller; the big game's card whole with its longest words; Derby whole on the team page, a result and in Skip Ahead${few(say)}`);
    // 7. what is held
    const held = [], run = () => page.evaluate(() => { const C = window.__tryline.club, R = window.__tryline.seasonRun; window.play(window.club(23), j => window.decider(j) || C.yourGames(j).length - C.games(j) < 7); while (window.decider(C.job)) { window.__tryline.coach.sim(); } C.hubOpen(); C.skipGo('auto'); R.state().t = 9; return window.on(); }), last = () => page.evaluate(() => { const C = window.__tryline.club, R = window.__tryline.seasonRun; for (let g = 0; g < 30 && R.state(); g++) { const f = C.job; R.step(); void f; } return window.on(); });
    const where = async id => { const b = await page.locator('#' + id).boundingBox(); return [b.x + b.width/2, b.y + b.height/2]; }, games = () => page.evaluate(() => window.__tryline.club.games(window.__tryline.club.job));
    { await run(); await page.evaluate(() => { window.__tryline.seasonRun.HX.hand = true; }); // a finger tapping where Pick Team and Let It Run will be, as the run brings the card up
      const upNow = await last(), n0 = await games(); if (upNow !== 's-club,m-big') held.push('no card: ' + upNow); const [x, y] = await where('bg-go'), [x2, y2] = await where('bg-run'); for (let i = 0; i < 6; i++) { await page.touchscreen.tap(...(i % 2 ? [x, y] : [x2, y2])); await wait(90); } if (await on() !== 's-club,m-big' || await games() !== n0) held.push('a tapping finger pressed it: ' + await on()); await wait(1000); await page.touchscreen.tap(x2, y2); await wait(200); if (await on() !== 's-coach-run' || await games() !== n0 + 1) held.push('Let It Run after a pause: ' + await on()); }
    { await run(); const p = [w - (inset || 0) - 40, h/2]; await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:p[0], y:p[1] }] }); await wait(60); await last(); const [x, y] = await where('bg-go'); void x; await wait(1300); await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); await wait(150); if (await on() !== 's-club,m-big') held.push('a finger resting since before it, lifted: ' + await on()); void y;
      await page.keyboard.press('Escape'); await wait(80); if (await on() !== 's-club') held.push('Escape: ' + await on()); }
    { await run(); await last(); await page.keyboard.press('Escape'); await wait(60); if (await on() !== 's-club,m-big') held.push('Escape at once'); await page.keyboard.press('Enter'); await wait(60); if (await on() !== 's-club,m-big') held.push('Enter at once: ' + await on()); await wait(1000); await page.keyboard.press('Tab'); await page.keyboard.press('Tab'); const inside = await page.evaluate(() => !!document.activeElement.closest('#m-big') || document.activeElement === document.body); if (!inside) held.push('Tab got behind it'); await page.evaluate(() => document.getElementById('bg-go').focus()); await page.keyboard.press('Enter'); await wait(150); if (await on() !== 's-coach-sheet') held.push('Enter on Pick Team: ' + await on()); }
    { await run(); const got = await page.evaluate(async () => { const T = window.__tryline, R = T.seasonRun, z = ms => new Promise(r => setTimeout(r, ms)), ring = () => (document.querySelector('.padfocus') || {}).id, out = []; T.debug.setDev('pad'); for (let g = 0; g < 30 && R.state(); g++) R.step(); out.push(ring()); T.navPress(0); await z(50); out.push(window.on()); await z(1500); T.navMove(0, -1, 0); out.push(ring()); T.navMove(0, 1, 0); out.push(ring()); T.navBack(0); await z(80); out.push(window.on(), ring()); T.setFocus(null); T.debug.setDev('touch'); return out.join(); }); if (got !== 'bg-go,s-club,m-big,bg-run,bg-go,s-club,cb-go') held.push('a controller: ' + got); }
    ok(!held.length, at + `the card comes up by itself: a tapping finger, one resting since before it, Escape and Enter at once and a controller's press do nothing; after a pause each does${few(held)}`);
    ok(!errors.length, at + 'no page errors' + (errors.length ? ': ' + errors[0] : '')); await ctx.close();
  };
  for (const s of [[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]].filter(s => !process.env.SIZES || process.env.SIZES.split(',').includes(s.join('x')))) await one(s);
  await browser.close(); server.close();
})();
console.log(`Club news: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

// Club mode: crowds that follow how the club does (the owner, 26 Dec 2026: "crowds need to be changed because they're not filling enough. You're upgrading the
// stadium, you're not really seeing much change because of it. I think they should fill faster for overachievement, and that will drive revenue"). The rule is
// the following, job.fol, in src/club-works.js. Headless, seeded, through the game's own calls:
//   1. what a place against the board's target is worth: as asked the usual crowd, a tenth more for each place above, a twentieth fewer for each below, more in
//      a league of under twelve, and where it stops
//   2. after each of your games: a tenth of the way to the place you hold, less in a season's first games; won and lost seasons; what the forecast says of it
//   3. a full ground turns people away and says so; a step of it lets them in, and brings nobody where nobody waits; the screens, and the dot on Staff & Ground in the menu
//   3b. the ground a match is seen in, watched, played and in its 3D pictures: a step's own look, as full as it is; the league's own away and on Minis
//   4. going up takes it along; the summer keeps it; the sack starts again at the usual
//   5. nothing bought moves it, nor a reload; Minis and Kids neither move it nor read it, Juniors do
//   6. saves: to the byte, from before it, and damaged
//   7. three seasons hands off at 112 clubs: crowds and tickets by how a season went against what was asked
//   8b. the season's verdict says what the ground will hold in the league you go to, a stand still being built and all
//   8. real people (27 Dec 2026): each country's own crowds, rising with the league; a full ground says it is full; and the money the same in every country
// node tools/club-crowds.mjs       (VERBOSE=1 lists every check)
process.env.SEED ??= '7';
const { T } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = T.teams, W = C.W, F = W.fol;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
let now = Date.UTC(2026, 11, 26); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x)), copy = v => JSON.parse(JSON.stringify(v)), avg = l => l.reduce((a, b) => a + b, 0)/Math.max(1, l.length);
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false; C.Q.n = C.Q.kids = 0;
const setAge = v => { T.profile.get().age = v; }; setAge('adult');
const UNIONS = ['ENG', 'FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA'];
const fresh = (seed, union = 'ENG') => { C.job = null; H.set(null); const at = { union, county:union === 'ENG' ? 'SUR' : null }, j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; return j; };
const one = (j, won) => H.recordAs(j, H.ahead(j), won ? { us:40, them:0, ut:6, tt:0 } : { us:0, them:40, ut:0, tt:6 }, { s:H.sheet(j), stats:null, layer:'instant' });
const all = (j, won) => { for (let g = 0; j.stage === 'tests' && g < 60; g++) one(j, won); return j; }, season = j => { for (let g = 0; j.stage === 'tests' && g < 60; g++) H.sim(); return j; };
const on = j => { j.board.strikes = 0; C.advance(); if (j.offered) C.callNotYet(); if (j.stage === 'close') C.newSeason(); return j; };
const reload = () => { X.save(); const age = T.profile.get().age; X.restore(JSON.parse(memory['tryline.v1'])); setAge(age); C.mode = true; return C.job; };
const homeNext = j => { for (let g = 0; j.stage === 'tests' && H.ahead(j).home !== 0 && g < 9; g++) H.sim(); return j; }, size = j => j.chain[C.level(j)].ids.length, place = j => C.placeNow(j), html = id => document.getElementById(id).innerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

// 1. a place against the target
{
  const j = fresh(5), n = size(j), mid = Math.ceil(n/2), by = Math.max(1, F.size/n), asks = [1, 2, mid, n - 3], bad = [];
  ok(!('fol' in j) && C.fol(j) === 1 && Math.abs(C.want(j) - C.usualCrowd(C.level(j))) < 1e-9, 'a club starts at the usual crowd, and nothing about it is in the save');
  for (const q of asks) { const at = Math.max(q, mid), L = Array.from({ length:n }, (_, i) => C.folTo(j, i + 1, { place:q }));
    if (L[at - 1] !== 1) bad.push(`asked ${q}: ${L[at - 1]} for place ${at}`); if (L.some((v, i) => i && v > L[i - 1] + 1e-9)) bad.push(`asked ${q}: a better place brings fewer`); if (L.some(v => v < F.at[0] || v > F.at[1])) bad.push('past the limits');
    if (at > 1 && Math.abs(L[at - 2] - 1 - F.over*by) > 1e-9 || Math.abs(L[at] - 1 + F.under*by) > 1e-9) bad.push(`asked ${q}: a place is worth ${L[at - 2] - 1} and ${L[at] - 1}`); if (L[0] < 1.4) bad.push(`asked ${q}: the league won brings ${L[0]}`); }
  ok(!bad.length, `asked ${asks.join(', ')} of ${n}: the usual for what was asked, never harder to please than mid-table, a tenth more a place above, a twentieth fewer below, within ${F.at.join(' to ')}${bad.length ? ': ' + bad.join('; ') : ''}`);
  ok(C.folTo({ ...j, board:{ strikes:0 } }, 1) === 1, 'no target yet: the usual');
  // a league of any size: its champions draw about as many, and its last club about as few (the pyramids' leagues are 6 to 16 clubs)
  const of = m => ({ ...j, chain:j.chain.map((c, i) => (i === C.level(j) ? { ...c, ids:[j.id, ...Array.from({ length:m - 1 }, (_, q) => 'x' + q)] } : c)) }), R = [6, 7, 8, 9, 10, 11, 12, 13, 14, 16].map(m => [m, C.folTo(of(m), 1, { place:Math.ceil(m/2) }), C.folTo(of(m), m, { place:Math.ceil(m/2) })]);
  ok(R.every(r => r[1] >= 1.4 && r[2] <= 0.85), `won, and last, when asked for the top half: ${R.map(r => `${r[0]} clubs ${r[1].toFixed(2)} and ${r[2].toFixed(2)}`).join(', ')}`);
}

// 2. after each game
{
  const bad = []; let games = 0, up = [], down = [];
  for (const seed of [5, 9, 31, 44]) for (const won of [true, false, null]) { const j = fresh(seed);
    while (j.stage === 'tests') { const f = C.fol(j); if (won == null) H.sim(); else one(j, won); games++; const to = C.folTo(j, place(j)), part = F.pace*Math.min(1, C.games(j)/F.from), want = f + part*(to - f); if (Math.abs(C.fol(j) - want) > 0.00051) bad.push(`${seed} game ${C.games(j)}: ${f} to ${C.fol(j)}, not ${want.toFixed(4)}`); }
    if (won) up.push(C.fol(j)); else if (won === false) down.push(C.fol(j)); }
  ok(!bad.length, `${games} games, home and away, in twelve seasons: each takes it a tenth of the way to its place, less in the first ${F.from}${bad.length ? ': ' + bad.slice(0, 3).join('; ') : ''}`);
  ok(Math.min(...up) >= 1.4 && Math.max(...down) <= 0.92 && Math.min(...down) >= F.at[0], `every game won ${up.join(', ')} of the usual by the end; every game lost ${down.join(', ')}`);
  { const j = fresh(9); one(j, true); const first = C.fol(j) - 1; ok(first >= 0 && first <= 0.013, `one round says little: ${first.toFixed(3)}`); }
  // the forecast's: what it would be on average over the games left, at the place it is given (clubEndGuess reads it)
  const j = fresh(9); while (C.games(j) < 8 || place(j) !== 1) one(j, true); const left = C.yourGames(j).length - C.games(j), said = C.folAhead(j, 1, left), had = []; while (j.stage === 'tests') { had.push(C.fol(j)); one(j, true); }
  ok(had.length === left && Math.abs(avg(had) - said) < 0.002, `first with ${left} to play: ${said.toFixed(3)} of the usual on average said, ${avg(had).toFixed(3)} had`);
}

// 3. a full ground, and a step of it
{
  const j = all(fresh(31), true); on(j); C.folSet(j, F.at[1]); homeNext(j); const S = C.seats(j), more = C.seats(j, j.ground.cap + 1), V = C.works(j);
  ok(S.crowd === C.holds(j) && S.turned > 0 && more.crowd === Math.min(C.people(j, W.holds[j.ground.cap + 1]), S.crowd + S.turned) && more.take > S.take && V.turned === S.turned && V.crowd === S.crowd, `up a level with a following of ${C.fol(j)}: ${S.crowd} of ${C.holds(j)} and ${S.turned} turned away; a step on ${more.crowd}, and ${S.take} to ${more.take} a season in tickets`);
  const $ = id => document.getElementById(id), pops = $('m-pages'); pops.querySelector = q => (q === '.card' ? { style:{}, offsetWidth:200 } : null); $('mn-list').querySelector = () => null;
  const page = () => { C.hubOpen(); $('cb-home').click(); const up = pops.hidden === false; pops.hidden = true; return up ? ($('mn-list').innerHTML.match(/<button class="btn" data-page="works"[\s\S]*?<\/button>/) || [''])[0] : ''; };   // Staff & Ground in the list the Club tab brings down (src/ui-manage-nav.js)
  const says = t => t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), at = () => { C.worksOpen(); const q = C.worksState(); return `${q.tab} ${q.pick}`; }, plain = t => says(t) === 'Staff & Ground' && !/mb-dot|aria-label/.test(t);
  ok(at() === 'works cap', 'people turned away: Staff & Ground opens on the next step of the ground'); const side = html('wk-side'), list = html('wk-list'); { const n = v => v.toLocaleString('en-GB'), row = [`Now · ${n(C.holds(j))}`, `Next · ${n(C.people(j, W.holds[j.ground.cap + 1]))}`]; ok(row.every(q => side.includes(q)) && side.includes('Tickets a Season') && new RegExp(`${S.turned} Turned Away`).test(list), 'Capacity says who is turned away, and what the ground holds and a season\'s tickets now and a step on'); C.worksTab('tix'); ok(html('wk-tix').includes(` Crowd ${n(S.crowd)} `), 'and Tickets the next home crowd'); }
  { const funds = j.funds, full = new RegExp(`Capacity ${S.turned} Turned Away`); j.funds = 1e6; const t = page(), rich = (at(), html('wk-list')); j.funds = 0; const poor = page(), none = (at(), html('wk-list')); j.funds = funds;
    ok(says(t) === 'Staff & Ground Ground Full' && /mb-dot/.test(t) && plain(poor) && full.test(rich) && full.test(none), `the menu says so, with a dot on Staff & Ground while there is the money for the next step, and Capacity how many, with the money or without (${t})`); }
  { const cap = j.ground.cap, funds = j.funds; j.funds = 1e6; ok(C.build('cap'), 'the step paid for'); const t = page(); at(); ok(plain(t) && /Capacity Building: \d+ Games? Left/.test(html('wk-list')) && !/Turned Away/.test(html('wk-list')) && !/id="wk-go"/.test(document.getElementById('wk-side').innerHTML), 'and while it is being built nothing asks for it again'); delete j.sites; j.funds = funds; j.ground = { ...j.ground, cap, paid:0 }; }
  const r = H.sim(); H.setLast(r); H.resultShow(); ok(r.day.crowd === S.crowd && r.day.holds === C.holds(j) && r.day.turned === S.turned && html('hr-day').includes(`Home Crowd ${S.crowd} · ${S.turned} Turned Away`), 'the result says what the screen said');
  homeNext(j); const was = C.seats(j).crowd; j.ground = { ...j.ground, cap:j.ground.cap + 1 }; const now2 = C.seats(j).crowd; ok(now2 > was*1.15, `the step built: ${was} to ${now2}`);
  const k = homeNext(fresh(5)); delete k.fol; const a = C.seats(k), b = C.seats(k, k.ground.cap + 1); ok(a.turned === 0 && a.crowd === b.crowd && a.take === b.take, `nobody waiting: ${a.crowd} of ${W.holds[k.ground.cap]}, and ${b.crowd} of ${W.holds[k.ground.cap + 1]}, the same tickets`);
  { const n = v => v.toLocaleString('en-GB'), funds = k.funds; k.funds = 1e6; const t = page(), was = at(), list = html('wk-list'), side = html('wk-side'); k.funds = funds; C.worksOpen('tix'); const tix = html('wk-tix');
    ok(plain(t) && was === 'works cap' && !/Turned Away/.test(list) && side.includes(`Now · ${n(C.holds(k))}`) && tix.includes(`Normal Crowd ${n(a.crowd)} `), `no dot, the money there or not; how many it holds is on Capacity and how many come next on Tickets (${n(a.crowd)} of ${n(C.holds(k))})`); }
  const t = H.sim(); H.setLast(t); H.resultShow(); ok(html('hr-day').includes(`Home Crowd ${a.crowd} of ${C.holds(k)}`), 'and the result says of how many');
  C.worksOpen(); C.worksTab('look'); { const m = html('wk-look'), f = Math.round((C.fol(k) - 1)*100), way = C.folWay(k); ok(m.includes('Following') && m.includes(`Following ${f > 0 ? '+' : f < 0 ? '\u2212' : ''}${Math.abs(f)}%${way ? ' ' + (way > 0 ? 'Growing' : 'Falling') : ''} `.replace(/ $/, '')), 'Your Ground has the following, and which way it is going'); C.worksTab('ground'); C.worksPick('cap'); ok(/Tickets a Season ([\d.,]+k?) \1 /.test(html('wk-side')), 'and with nobody waiting a step brings nothing in tickets, and says so: the same, now and next'); C.moneyShow('hub'); ok(!/Crowd|Following/.test(html('cm-body')), 'none of it on Money'); }
  { const q = all(fresh(31), true); q.board.strikes = 0; C.advance(); if (q.offered) C.callNotYet(); C.folSet(q, F.at[1]); C.paperGo(); C.hubOpen(); const t = (document.getElementById('hy-body').innerHTML.match(/<button[^>]*id="hy-works"[\s\S]*?<\/button>/) || [''])[0]; ok(q.stage === 'close' && C.seats(q).turned > 0 && /cm-going/.test(t) && /Ground Full/.test(says(t)), `and the close season's page (${says(t)})`); }
}

// 3b. the ground a match is seen in (clubGroundSeen, src/club-works.js; the owner, 26 Dec 2026: "You're upgrading the stadium, you're not really seeing much change")
{
  const bad = [], away = j => { for (let g = 0; j.stage === 'tests' && H.ahead(j).home === 0 && g < 9; g++) H.sim(); return j; }, look = ['club', 'club', 'county', 'county', 'international'];
  for (let cap = 0; cap < 5; cap++) { const j = homeNext(fresh(9)); j.ground = { ...j.ground, cap }; const S = C.seats(j), G = C.groundSeen(j, H.ahead(j)); if (G.step !== cap || Math.abs(G.fill - S.crowd/C.holds(j)) > 1e-9 || !G.own) bad.push(`at home with step ${cap}: ${JSON.stringify(G)}`);
    const w = H.watchGo() && H.watchState(); if (!w || w.ground.step !== cap || w.ground.home !== 0 || Math.abs(w.ground.fill - G.fill) > 1e-9) bad.push(`watched with step ${cap}`); H.watchFinish(); }
  const built = [], thin = [], few = [];                  // the ground in the 3D close-ups and replays: how much of it there is, full, three parts empty, and all but empty
  for (let cap = 0; cap < 5; cap++) { const j = homeNext(fresh(9)); j.ground = { ...j.ground, cap }; const G = C.groundSeen(j, H.ahead(j)); if (!H.play()) { bad.push('would not play'); break; } const v = T.matchday.venue(), g = T.M.hc.ground; if (!g || g.step !== cap || v.id !== look[cap] || v.label !== 'Club ground' || Math.abs(v.fill - G.fill) > 1e-9 || v.home !== 0) bad.push(`played with step ${cap}: ${v.id}, ${v.label}, ${v.fill}`); v.fill = 1; built.push(T.replay3d.ground(v.id, false).count); v.fill = 0.25; thin.push(T.replay3d.ground(v.id, false).count); v.fill = 0.05; few.push(T.replay3d.ground(v.id, false).count); D.goHome(); }
  if (!(built[1] > built[0] && built[3] > built[2] && built[4] > built[3]) || built.some((n, i) => !(n > thin[i] && thin[i] > few[i] && few[i] > 0))) bad.push(`in 3D: ${built.join(', ')} corners full, ${thin.join(', ')} with a quarter of them in and ${few.join(', ')} with a twentieth`);   // the third step's stands take the place of the trees, which have more corners than they do
  { const j = away(fresh(9)), f = H.ahead(j), n = C.groundSeen(j, f), own = C.groundNew(j).cap; j.ground = { ...j.ground, cap:4 }; const G = C.groundSeen(j, f); if (f.home !== 1 || G.own || G.step !== own || G.step !== n.step || !(G.fill > 0.2 && G.fill <= 1)) bad.push(`away: ${JSON.stringify(G)}, the league's step ${own}`); }
  { const j = homeNext(fresh(9)); j.ground = { ...j.ground, cap:4 }; j.fol = 3; const S = C.seats(j), G = C.groundSeen(j, H.ahead(j)); if (!(S.seats > 2.4*C.usualCrowd(C.your(j)))) bad.push(`no crowd past 2.4 times the usual to look at: ${S.seats}`); if (Math.abs(G.fill - S.crowd/C.holds(j)) > 1e-9) bad.push(`a very big crowd: drawn ${G.fill.toFixed(2)} full, said ${(S.crowd/C.holds(j)).toFixed(2)}`); }   // people are counted on a gentler slope past there, and the look goes by them too (1.40)
  setAge('mini'); { const j = homeNext(fresh(9)), G = C.groundSeen(j, H.ahead(j)); if (G.own || G.step !== C.groundNew(j).cap || !(G.fill > 0.2 && G.fill <= 1)) bad.push(`Minis: ${JSON.stringify(G)}`); } setAge('adult');
  ok(!bad.length, `a match at home is seen in the ground as built and as full as it is, watched and played, each step its own look; away and on Minis the league's own${bad.length ? ': ' + bad.join('; ') : ''}`);
}

// 4. up, over the summer, and the sack
{
  let went = 0, bigger = 0; const kept = [];
  for (const seed of [5, 9, 31, 44, 77, 81]) { const j = all(fresh(seed), true), f = j.fol, l = C.level(j), last = C.want(j, 1); C.advance(); if (j.offered) C.callNotYet(); if (j.fol !== f) kept.push(`${f} to ${j.fol}`); if (j.stage === 'close') C.newSeason(); if (j.fol !== f) kept.push(`${f} to ${j.fol} as it opened`); if (C.level(j) === l + 1) { went++; if (C.want(j, 1) > 1.3*last) bigger++; } }
  ok(went >= 5 && bigger === went && !kept.length, `${went} clubs up: the following goes with them, and a third more or better want to come${kept.length ? ': ' + kept.join('; ') : ''}`);
  const j = all(fresh(9), false), low = C.fol(j); j.board.strikes = 1; C.advance(); const sacked = j.stage === 'sacked'; if (sacked) C.take(j.offers[0]); ok(sacked && low < 1 && C.fol(C.job) === 1 && !('fol' in C.job), `sacked at ${low}: the next club has the usual`);
}

// 5. what never moves it, and who has it
{
  const bad = [], j = fresh(44); for (let g = 0; g < 8; g++) one(j, true); j.funds = 1e6; const f = j.fol; ok(f > 1, `eight won: ${f}`);
  const still = (say, go) => { go(); if (C.job.fol !== f) bad.push(say); }; still('a ticket price', () => { C.tixSet(0); C.tixSet(2); C.tixSet(1); }); still('an idea', () => C.ideaPick('free')); still('fundraising', () => C.fundGo('quiz')); still('staff', () => C.staffMove('me', 1)); still('the ground', () => { C.build('cap'); C.build('pitch'); }); still('a reload', () => { reload(); reload(); });
  ok(!bad.length, `a price, an idea, fundraising, staff, the ground and a reload leave it as it was${bad.length ? ': not ' + bad.join(', ') : ''}`);
  setAge('mini'); { const m = all(fresh(44), true); ok(!('fol' in m) && C.fol(m) === 1, 'Minis: a season won and no following'); m.fol = 1.5; ok(C.fol(m) === 1, 'nor is one read'); }
  setAge('adult'); settings.kids = true; settings.diff = 0; { const m = fresh(44); for (let g = 0; g < 5 && m.stage === 'tests'; g++) H.sim(); ok(!('fol' in m), 'Kids: none'); } settings.kids = false; settings.diff = 1;
  setAge('junior'); { const m = all(fresh(44), true); ok(C.fol(m) > 1.4, `Juniors: ${C.fol(m)}`); } setAge('adult');
}

// 6. saves
{
  const j = season(fresh(12)); on(j); for (let g = 0; g < 7; g++) H.sim(); C.folSet(j, 1.237); const was = canon(reload()); ok(canon(reload()) === was && C.job.fol === 1.237, 'the save round trips');   // read once first: a week off in an odd league is passed as a save is read
  const raw = copy(C.job), bad = []; { const o = copy(raw); delete o.fol; const q = C.cleanJob(o); if (!q || 'fol' in q || C.fol(q) !== 1) bad.push('from before it'); }
  for (const [v, want] of [['x'], [null], [{}], [[]], [[1.3]], ['1.3'], [true], [NaN], [Infinity], [1], [1.0001], [0, F.at[0]], [-5, F.at[0]], [99, F.at[1]], [1.23456, 1.235]]) { const q = C.cleanJob({ ...copy(raw), fol:v }); if (!q || q.fol !== want) bad.push(`${v} gave ${q && q.fol}`); }
  ok(!bad.length, `one from before it opens at the usual; 15 damaged or odd ones cleaned${bad.length ? ': ' + bad.join('; ') : ''}`);
}

// 7. seasons
{
  const G = [[], [], []]; let n = 0;
  for (let s = 1; s <= 112; s++) { const j = fresh(s, UNIONS[s % 7]);
    for (let y = 0; y < 3 && j.stage === 'tests'; y++) { season(j);
      const asked = Math.max(j.board.target.place, Math.ceil(size(j)/2)), d = asked - place(j), U = C.unit(j), f = C.fol(j); n++; G[d >= 3 ? 0 : d <= -3 ? 2 : 1].push([f, j.ledger.gate/U]); on(j); } }
  const [a, b, c] = G.map(g => [avg(g.map(q => q[0])), avg(g.map(q => q[1])), g.length]);
  console.log(`Club crowds: ${n} seasons hands off: beat what was asked by 3 or more, ${(100*a[0]).toFixed(0)}% of the usual at the end and ${a[1].toFixed(1)} W of tickets (${a[2]}); within 2, ${(100*b[0]).toFixed(0)}% and ${b[1].toFixed(1)} W (${b[2]}); missed by 3 or more, ${(100*c[0]).toFixed(0)}% and ${c[1].toFixed(1)} W (${c[2]})`);
  ok(a[0] > 1.25 && b[0] > 0.97 && b[0] < 1.2 && c[0] < 0.97 && a[1] > b[1] + 0.8 && b[1] > c[1], 'the more a season beats what was asked, the more come and the more they bring; as asked is about the usual; short of it is fewer');
}

// 8. real people: the usual crowd of each league and what its ground holds; and the same story as the seats behind them (the review of PR 151: with one scale for a
//    whole country a ground was drawn half full and said to be a seventh full, and a foot-of-the-table Premiership club lost half its people between two games)
{
  const bad = [], usual = {}, near = (a, b, by) => Math.abs(a - b) <= by;
  for (const u of UNIONS) { const j = fresh(5, u), n = j.chain.length, put = i => { const k = copy(j), l = C.level(k), o = k.chain[i].ids[0]; if (l === i) return k; k.chain[l].ids[k.chain[l].ids.indexOf(k.id)] = o; k.chain[i].ids[0] = k.id; k.ground = C.groundNew(k); return k; };
    usual[u] = j.chain.map((c, i) => C.people(j, C.usualCrowd(i), i)); if (C.PEOPLE[j.p].length !== n) bad.push(`${u}: ${C.PEOPLE[j.p].length} crowds for ${n} leagues`);
    if (usual[u].some((v, i) => i && v <= usual[u][i - 1])) bad.push(`${u}: a league up draws no more (${usual[u]})`);
    for (let i = 1; i < n; i++) for (const h of W.holds) if (C.people(j, h, i) < C.people(j, h, i - 1)) bad.push(`${u}: ${h} seats hold fewer in league ${i} than in the one below`);
    for (let i = 0; i < n; i++) { const q = put(i), at = `${u} ${i}`; if (C.level(q) !== i) { bad.push(at + ': not put there'); continue; }
      let was = -1; for (let s = 0; s <= 6000; s += 7) { const v = C.people(q, s); if (!Number.isInteger(v) || v < was) bad.push(`${at}: ${s} seats, ${v} people`); was = v; }
      for (let cap = 0; cap < W.holds.length; cap++) for (const fol of [0.8, 1, 1.6]) for (const tix of [0, 1, 2]) { q.ground = { ...q.ground, cap }; C.folSet(q, fol); if (tix === 1) delete q.tix; else q.tix = tix;
        const S = C.seats(q), room = C.room(q), way = `${at}, step ${cap}, following ${fol}, price ${tix}`; if (S.crowd > C.holds(q) || (S.turned > 0) !== (C.people(q, S.want) > C.people(q, room))) bad.push(way + ': ' + canon(S));
        if (room <= 2.4*C.usualCrowd(i) && !near(S.crowd/C.holds(q), S.seats/room, 0.01)) bad.push(`${way}: said ${(100*S.crowd/C.holds(q)).toFixed()}% full, drawn ${(100*S.seats/room).toFixed()}%`);
        const P = C.tickets(q).prices, per = P.map((p, t) => p.take/(p.crowd*W.tix[t][1])); if (C.people(q, room) >= 1000 && room <= 2.4*C.usualCrowd(i) && !P.every((p, t) => near(per[t]/per[1], 1, 0.02))) bad.push(`${way}: people and takings part (${P.map(p => p.crowd + ' for ' + p.take).join(', ')})`); } }
    const top = put(n - 1); C.folSet(top, 0.8); if (C.people(top, C.want(top, C.M.low)) < 0.6*usual[u][n - 1]) bad.push(`${u}: the foot of its top league draws ${C.people(top, C.want(top, C.M.low))}`); }
  for (const [u, i, v] of [['ENG', 6, 14800], ['ENG', 5, 2000], ['ENG', 4, 700], ['FRA', 3, 16100], ['FRA', 2, 6400], ['JPN', 3, 9200], ['RSA', 1, 10000]]) if (usual[u][i] !== v) bad.push(`${u} ${i}: ${usual[u][i]}, not ${v}`);
  ok(!bad.length, `real crowds: the Premiership ${usual.ENG[6]}, the Top 14 ${usual.FRA[3]}, more in every league up; how full a ground is said to be, the ticket prices and who is turned away as the seats have them${bad.length ? ': ' + bad.length + ' wrong, ' + bad.slice(0, 5).join('; ') : ''}`);
}

// 8b. the verdict's Capacity is what the ground holds once Continue is pressed: up and down, with a stand still being built and without
{
  const bad = []; let ups = 0, downs = 0, built = 0;
  for (const u of ['ENG', 'FRA', 'RSA']) for (const seed of [5, 9]) for (const site of [false, true]) for (const up of [true, false]) {
    const j = fresh(seed, u); if (!up) { all(j, true); on(j); if (C.level(j) !== 1) { bad.push(`${u} ${seed}: did not go up to come down`); continue; } }
    const at = `${u} ${seed} ${up ? 'up' : 'down'}${site ? ', building' : ''}`; all(j, up);
    if (site) { j.sites = [['cap', 1]]; built++; } j.board.strikes = 0; j.funds = 1e6; C.hubOpen(); const said = (document.getElementById('cv-body').innerHTML.match(/Your Ground: ([\d,]+) to ([\d,]+)/) || []), was = C.level(j), cap = j.ground.cap, had = C.holds(j); C.advance(); if (j.offered) C.callNotYet(); const now2 = C.level(j);
    if (now2 === was) continue; if (now2 > was) ups++; else downs++;
    if (j.ground.cap !== cap + (site ? 1 : 0)) bad.push(`${at}: the step ${cap} to ${j.ground.cap}`); const n = x => +(x || '').replace(/,/g, ''); if (n(said[1]) !== had || n(said[2]) !== C.holds(j)) bad.push(`${at}: said ${said[0]}, held ${had}, holds ${C.holds(j)}`); }
  ok(!bad.length && ups >= 6 && downs >= 3 && built >= 6, `the season's verdict says what the ground will hold, a stand still being built and all (${ups} up, ${downs} down)${bad.length ? ': ' + bad.slice(0, 5).join('; ') : ''}`);
}

console.log(`Club crowds: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

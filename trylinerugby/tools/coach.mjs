// Head Coach (Stage 1, src/coach.js, coach-squad.js, coach-names.js, ui-coach.js), modelled on tools/career-season.mjs: the pool names
// against the deny-list and the name check (tools/coach-names.mjs checks every name drawn); every nation's first seven, Men and Women over
// five seeds, at the nation's row fresh and within HC.cal (0.2) fit, in form, with a captain and a happy squad, the nation's stars on its
// named men and a star going with its man; a whole four-year cycle headless through the game's own calls (Squad Day's 12 announced, every
// team sheet's seven, captain and kicker, Tests played by the harness's bot, quick-finished and simmed, the Championship's six, the Summer
// Tests' three from beyond them, the World Cup in year 4, each close season's ageing, retirements and academy with growth capped), the
// save written and read back at every step; the goal kicker you pick taking the kicks at his own Kicking; the star traits on the named
// men in a played Test; every nation's rating untouched by four years; growth to the cap and no further, then decline; a save without a
// job loading byte for byte and broken jobs dropped; Kids with no knocks and nobody Spent, a simmed Championship included; the store's
// free first Championship and the lock on everything after it; the engine's hooks only behind M.hc; the screens' wiring; no money, flag,
// crest, em dash or professional competition's name in anything it says or saves. Exits 1 on any failure.
// node tools/coach.mjs            (SEED=11 unless set; VERBOSE=1 lists every check)
process.env.SEED ??= '11';
import fs from 'node:fs';
const { T, reseed, bot } = await import('./harness.mjs');
const H = T.coach, X = T.teams, D = T.debug, S = T.store, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
{ let now = Date.UTC(2026, 11, 20); Date.now = () => (now += 997); }
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const reload = where => {                              // saved, dropped, read back: the same job
  X.save(); const was = canon(H.get()); H.set(null); X.restore(JSON.parse(memory['tryline.v1']));
  ok(canon(H.get()) === was, 'the job reloads exactly: ' + where);
};

// 1. the names
{
  const deny = new Set(Object.values(H.DENY).flatMap(s => s.split(' ')).map(w => w.replace(/_/g, ' ')));
  ok(deny.size >= 150, `a deny-list of current and recent internationals' surnames: ${deny.size}`);
  ok(H.nations('men').concat(H.nations('women')).every(t => H.FROM[t.id]) && Object.values(H.FROM).every(mix => mix.every(([k, w]) => H.POOLS[k] && w > 0)), 'every nation draws from pools that exist');
  const bad = [];
  for (const [k, pool] of Object.entries(H.POOLS)) {
    ok(new Set(pool).size === pool.length, `pool ${k}: no name twice`);
    for (const n of pool) if (!H.nameOk(n) || !T.names.ok(n) || deny.has(H.nameKey(n)) || H.nameKey(n).split(' ').some(w => deny.has(w)) || [...n].length > 12) bad.push(k + ' ' + n);
  }
  ok(!bad.length, `no pool name is on the deny-list, fails the name check or is over 12 letters${bad.length ? ': ' + bad.join(', ') : ''}`);
  ok(!H.nameOk('Smith') || !deny.has('smith'), 'the check reads the deny-list');
  for (const w of [...deny].slice(0, 40)) ok(!H.nameOk(w.replace(/\b\w/g, c => c.toUpperCase())), 'denied: ' + w);
}

// 2. every nation's pool and first seven
{
  let calib = 0, stars = 0, n = 0, dropped = 0;
  for (const cat of ['men', 'women']) for (const nat of H.nations(cat)) for (const seed of [1, 2, 3, 99, 12345]) {
    n++;
    const { men } = H.poolNew(nat, seed), row = H.row(nat), seven = H.firstSeven(men);
    const fresh = H.blendOf(seven, null, 0), best = H.blendOf(seven.map(m => ({ ...m, form:1 })), { ...seven[0], form:1 }, 1);
    if (men.length !== H.HC.pool || new Set(men.map(m => m.s)).size !== men.length || !men.every(m => H.nameOk(m.s))) ok(false, `${cat} ${nat.id} ${seed}: 21 men, each a different name that passes`);
    if (H.KEYS.some((k, i) => Math.abs(fresh[k] - H.calTarget(row[i])) > 0.05 || Math.abs(fresh[k] - row[i]) > H.HC.cal || Math.abs(best[k] - row[i]) > H.HC.cal + 1e-9)) ok(false, `${cat} ${nat.id} ${seed}: the first seven at the nation's row (fresh, or ${H.HC.top} under the engine's 5), and fit, in form, with a captain and a happy squad within ${H.HC.cal}`); else calib++;
    const a = [...T.traits.teamStars(nat).values()].flat().sort().join(), b = [...H.starsOf(seven).values()].flat().sort().join();
    if (a !== b) ok(false, `${cat} ${nat.id} ${seed}: the nation's stars (${a}) on its named men (${b})`); else stars++;
    for (const [shirt, ids] of H.starsOf(seven)) {   // his trait goes with him: his shirt's third man (a young one, half a pip under) in for him has none of it unless his own skill is there
      const sub = men.filter(m => m.pos === shirt && m !== seven[shirt - 1]).sort((x, y) => H.overall(x) - H.overall(y))[0], xi = seven.slice(); xi[shirt - 1] = sub;
      const after = H.starsOf(xi);
      for (const id of ids) {
        const tr = T.traits.TRAITS.find(t => t.id === id), i = H.KEYS.indexOf(tr.skill), anyone = tr.shirts.some(x => xi[x - 1].sk[i] >= H.HC.star);
        if ([...after.values()].flat().includes(id) !== anyone) ok(false, `${cat} ${nat.id} ${seed}: ${id} with shirt ${shirt}'s star dropped, only on a man whose own skill reaches ${H.HC.star}`); else dropped++;
      }
    }
  }
  ok(dropped > 50, `a star dropped with his man, kept only by another whose own skill reaches it (${dropped} cases)`);
  ok(calib === n, `every nation, five seeds: the calibration rule (${calib} of ${n})`);
  ok(stars === n, `every nation, five seeds: the nation's stars on its named men (${stars} of ${n})`);
  const a = H.poolNew(H.nations('men')[0], 7).men, b = H.poolNew(H.nations('men')[0], 7).men;
  ok(canon(a) === canon(b), 'a pool is the seed\'s alone');
}

// 3. a whole cycle
let cycleSave = null;                                 // the job as saved after four years, for section 9
const settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1;
const steer = () => { const M = T.M; if (M.half === 3 && M.hooter) { M.score[0] += 5; M.tries[0]++; if (M.phase === 'play') T.arcade.endHalf(); return true; } return false; };
function playTest(real, kicker) {
  const hc0 = H.get();
  if (kicker) {                                       // the sheet's kicker changed to the seven's second-best kicker: he takes the goal kicks, at his own Kicking
    const s0 = H.sheet(hc0), alt = s0.xi.filter(id => id !== s0.k).sort((a, b) => H.man(hc0, b).sk[3] - H.man(hc0, a).sk[3])[0];
    ok(H.kicker(alt) && H.sheet(H.get()).k === alt, 'the team sheet\'s goal kicker changed');
    reload('a goal kicker picked');
  }
  const hc = H.get(), f = H.ahead(hc), s = H.sheet(hc), blend = H.blend(hc, s);
  reseed(1000 + hc.totals.tests);
  ok(H.play(), `Play starts a Test (${f.kind} ${f.label})`);
  const M = T.M;
  ok(M && M.hc && !M.over && H.KEYS.every(k => Math.abs(M.nat[0][k] - blend[k]) < 1e-9), 'the seven\'s blend is the side\'s abilities at kick-off');
  ok(M.hc.kickerP && M.hc.kickerP.n === s.xi.indexOf(s.k) + 1 && H.careerKicker(0) === M.hc.kickerP && H.careerKicker(1) === null && H.careerGoalNat(0, M.hc.kickerP, 'con') === M.hc.kickNat, 'the sheet\'s kicker takes the goal kicks');
  if (kicker) ok(M.hc.kickNat.kicking === H.manAbility(H.man(hc, s.k), s.xi.indexOf(s.k) + 1, 'kicking') && M.hc.kickNat.kicking !== M.nat[0].kicking, 'the goal kicker kicks at his own Kicking, not the side\'s');
  ok(T.names.name(M.players.find(p => p.team === 0 && p.n === 1)) === H.name(H.man(hc, s.xi[0])) && T.names.name(M.players.find(p => p.team === 1)) === '', 'the scorebug names your men, and only yours');
  const stars = H.starsOf(s.xi.map(id => H.man(hc, id)));
  ok(M.players.filter(p => p.team === 0).every(p => (p.tr ? Object.keys(p.tr).sort().join() : '') === (stars.get(p.n) || []).slice().sort().join()), 'the star traits on the named men who have them, and on nobody else of yours: ' + [...stars].map(([n, t]) => n + ' ' + t.join('+')).join(', '));
  ok(D.settings().last === 'coach', 'the save records the Head Coach Test as the job played last');   // reworded 20 Dec 2026, the owner's five-mode menu: no chooser reads it now; kept so saves round-trip (persistence.js HOME_LAST)
  ok(f.kind === 'world' ? M.cup === 'world' && M.cupKO === !!f.ko : !M.cup, 'a World Cup Test is the cup\'s, nothing else is');
  let steps = 0;
  if (real) while (!M.over && steps < 600000) {
    if (M.phase === 'break') { $('br-go').click(); continue; }
    if (M.phase === 'menu' && !$('m-pen').hidden) { ($('p-goal').disabled ? $('p-tap') : $('p-goal')).click(); continue; }
    if (steer()) continue;
    bot(0); T.update(T.STEP); steps++;
  } else { M.half = 2; M.score = [21, 10]; M.tries = [3, 1]; T.arcade.endHalf(); if (!M.over && M.golden) { M.score[0] += 5; M.tries[0]++; T.arcade.endHalf(); } }
  ok(M.over && !$('m-break').hidden, 'full time');
  if (real) ok(Object.values(M.pressStats || {}).some(p => p.team === 0), 'each man\'s deeds counted for his form');
  const line = $('br-pts').hidden ? '' : $('br-pts').textContent;
  if (f.kind === 'champ') ok(/Table Point/.test(line), 'a Championship Test: the table points on the full-time card');
  if (f.kind === 'world') ok(!!line || !f.ko, 'a World Cup Test: the cup\'s line on the full-time card');
  $('br-go').click();
  return H.last();
}
{
  const hc = H.start({ nat:'ENG', cat:'men', seed:5 });
  ok(hc && hc.stage === 'squad' && hc.win === 'champ' && hc.season && hc.squad.length === 12 && hc.target, 'a new job opens on year 1\'s Squad Day, its Championship drawn and its target set');
  reload('Squad Day');
  ok(H.squadSet(H.squadPick(hc)) && H.announce(), 'Announce Squad');
  reload('the Tests');
  const allNat = ['men', 'women'].flatMap(cat => H.nations(cat)), rows0 = canon(allNat.map(t => H.row(t)));
  let played = 0, worldPlayed = false, kinds = new Set(), news = new Set(), windows = ['1:champ'], before = null, sheets = 0, sheetBad = [];
  for (let guard = 0; guard < 120; guard++) {
    const j = H.get();
    if (j.stage === 'tests') {
      const f = H.ahead(j), sh = H.sheet(j), sq = new Set(j.squad);
      sheets++;
      if (sh.xi.length !== 7 || new Set(sh.xi).size !== 7 || !sh.xi.every(id => sq.has(id)) || !sh.xi.includes(sh.c) || !sh.xi.includes(sh.k)
        || (sh.xi.some(id => H.man(j, id).knock) && j.squad.filter(id => !H.man(j, id).knock).length >= 7)) sheetBad.push(`year ${j.year} ${f.label}`);
      const card = played < 2 ? playTest(played === 0, played === 1) : f.kind === 'world' && !worldPlayed ? (worldPlayed = true, playTest(false)) : H.sim();
      played++; kinds.add(f.kind);
      ok(card && Number.isFinite(card.us) && card.news.length <= 2, 'a result card, at most two news lines');
      for (const l of card ? card.news : []) news.add(l.k);
      reload(`year ${j.year} ${j.win} ${f.label}`);
    } else if (j.stage === 'done') {
      const out = H.outcome(j);
      ok(out && out.press.length >= 1 && out.press.length <= 2, `year ${j.year} ${j.win}: the window's end and the target's line`);
      before = { year:j.year, men:new Map(j.pool.map(m => [m.id, { age:m.age, sk:m.sk.slice(), pot:m.pot, caps:m.caps, pos:m.pos }])) };
      ok(H.advance(), 'Continue'); reload('Continue');
    } else if (j.stage === 'close') {
      ok(j.report && j.pool.length >= H.HC.pool && j.pool.length <= H.HC.max, `year ${j.year}'s close season: ${j.report.retired.length} retired, ${j.report.academy.length} from the academy, ${j.pool.length} in the pool`);
      const row = H.row(H.nation(j)), fresh = new Set(j.report.academy), stay = j.pool.filter(m => !fresh.has(m.id));
      ok(stay.every(m => before.men.has(m.id) && m.age === before.men.get(m.id).age + 1 && m.caps === before.men.get(m.id).caps && m.pos === before.men.get(m.id).pos), 'everyone who stays is a year older, his caps and shirt kept');
      ok(j.report.retired.length + stay.length === before.men.size && j.report.retired.every(r => r.age >= H.HC.peak + 5 && !j.pool.some(m => H.name(m) === r.s && m.age === r.age)), 'the men gone are the retired, none under ' + (H.HC.peak + 5));
      ok(j.report.academy.length >= H.HC.academy[0] && j.pool.filter(m => fresh.has(m.id)).every(m => !before.men.has(m.id) && m.caps === 0 && m.age >= H.HC.youth[0] && m.age <= H.HC.youth[1] && m.yr === j.year + 1), 'the academy: new men, uncapped, ' + H.HC.youth.join(' to '));
      const grew = [];
      for (const m of stay) {
        const b = before.men.get(m.id), add = m.sk.reduce((a, v, i) => a + v - b.sk[i], 0);
        if (b.age < H.HC.old ? m.sk.some((v, i) => v < b.sk[i] || v > Math.max(b.sk[i], H.cap(row, m.pos, i))) || add > b.pot || m.pot !== b.pot - add : m.sk.some((v, i) => v > b.sk[i])) grew.push(`${H.name(m)} (${b.age}: ${b.sk} pot ${b.pot} to ${m.sk} pot ${m.pot}, cap ${m.sk.map((v, i) => H.cap(row, m.pos, i))})`);
      }
      ok(!grew.length, `growth capped: under ${H.HC.old} never past his potential or the cap over the nation's row, from ${H.HC.old} never up${grew.length ? ': ' + grew.join(', ') : ''}`);
      windows.push(j.year + ':close');
      if (j.year >= 4) break;
      ok(H.newYear(), 'Start the next year'); reload('a new year');
    } else {
      const want = H.calendar(j.year)[windows.filter(w => w.startsWith(j.year + ':') && w !== j.year + ':close').length];
      windows.push(j.year + ':' + j.win);
      ok(j.win === want && j.squad.length === 12 && new Set(j.squad).size === 12 && j.squad.every(id => H.man(j, id)) && canon(j.squad) === canon(H.squadPick(j)), `year ${j.year} ${j.win}'s Squad Day: the calendar's window, Pick For Me's 12 already picked`);
      ok(j.pool.every(m => m.fit === 0 && !m.knock), 'a new window: every man fresh, every knock served');
      if (j.win === 'summer') {
        const six = new Set(X.natGroup(j.nat, j.cat).map(t => t.id)), opp = j.tests.teams.slice(1);
        ok(opp.length === 3 && opp.every(t => !six.has(t.id) && t.id !== j.nat) && opp.every((t, i) => !i || X.rateOf(opp[i - 1]) <= X.rateOf(t)) && canon(j.tests.fixtures) === canon([[0, 1], [2, 0], [0, 3]]),
          `the Summer Tests: three from beyond the six (${opp.map(t => t.id).join(', ')}), weakest first, home, away, home`);
      }
      if (j.win === 'champ') ok(j.season && j.season.teams.length === 6 && canon(j.season.teams.map(t => t.id).sort()) === canon(X.natGroup(j.nat, j.cat).map(t => t.id).sort()), 'the Championship: the nation\'s six');
      if (j.win === 'world') ok(j.cup && j.cup.id === 'world' && j.cup.teams.length === 12 && j.cup.teams.some(t => t.id === j.nat), 'the World Cup: twelve, your side among them');
      ok(H.announce(), 'Announce Squad');
    }
  }
  ok(canon(windows) === canon(['1:champ', '1:summer', '1:close', '2:champ', '2:summer', '2:close', '3:champ', '3:summer', '3:close', '4:champ', '4:world', '4:close']), 'the four years: the Championship every year, the Summer Tests in years 1 to 3, the World Cup in year 4: ' + windows.join(' '));
  ok(sheets > 30 && !sheetBad.length, `every team sheet (${sheets}): seven from the 12, nobody twice, the captain and kicker among them, nobody knocked while the 12 can cover${sheetBad.length ? ': ' + sheetBad.join(', ') : ''}`);
  ok(canon(allNat.map(t => H.row(t))) === rows0, 'every nation as the game rates it, yours too, the same after four years: only the squad\'s men grow');
  X.save(); cycleSave = JSON.parse(memory['tryline.v1']).coach;
  ok(['champ', 'summer', 'world'].every(k => kinds.has(k)), 'the cycle: the Championship, the Summer Tests and the World Cup');
  ok(news.size >= 2, `the news: ${[...news].join(' / ')}`);
  ok(H.get().totals.tests === 5*4 + 3*3 + H.get().history.filter(h => h.kind === 'world').reduce((a, h) => a + h.w + h.d + h.l, 0), 'every Test counted');
}

// 3b. growth capped: a young man with all the potential in the world, year after year, never past the cap over the nation's row (HC.over,
// the plan's growth runaway), then declining from 30; a man's potential spent as he grows, never more
{
  const nat = H.nations('men').find(t => t.id === 'ITA'), row = H.row(nat), bad = [];
  for (let pos = 1; pos <= 7; pos++) {
    const m = { id:1, s:'Ashdown', age:19, pos, alt:0, sk:H.row(nat).map((v, i) => Math.max(1, Math.round(H.pts(v) - 25))), pot:500, caps:10, form:0, fit:0, knock:false, st:5 };
    const top = m.sk.map((v, i) => H.cap(row, pos, i));
    let peak = null;
    for (let y = 0; y < 16; y++) {
      const was = { sk:m.sk.slice(), pot:m.pot, age:m.age };
      m.st = 5; H.develop(m, row);
      const add = m.sk.reduce((a, v, i) => a + v - was.sk[i], 0);
      if (m.sk.some((v, i) => v > top[i]) || (was.age < H.HC.old && (add < 0 || m.pot !== was.pot - add)) || (was.age >= H.HC.old && add > 0)) bad.push(`shirt ${pos} at ${was.age}: ${was.sk} to ${m.sk}`);
      if (was.age === H.HC.old - 1) peak = m.sk.slice();
    }
    if (!peak || peak.join() !== top.join()) bad.push(`shirt ${pos}: at ${H.HC.old} he has reached the cap (${peak} for ${top})`);
    if (!m.sk.some((v, i) => v < peak[i])) bad.push(`shirt ${pos}: no decline after ${H.HC.old}`);
  }
  ok(!bad.length, `growth: each shirt's young man grows to the cap ${H.HC.over} pip over the nation's row and no further, his potential spent as he grows, then declines${bad.length ? ': ' + bad.join('; ') : ''}`);
  const m = { id:1, s:'Ashdown', age:20, pos:5, alt:0, sk:[50, 50, 50, 50, 50], pot:6, caps:0, form:0, fit:0, knock:false, st:0 };
  H.develop(m, row);
  ok(m.sk.reduce((a, v) => a + v, 0) === 256 && m.pot === 0, 'a man with little potential gains it and no more');
}

// 4. the save
{
  H.set(null); X.save(); const a = memory['tryline.v1'];
  ok(!('coach' in JSON.parse(a)), 'no job, no coach field');
  X.restore(JSON.parse(a)); X.save();
  ok(memory['tryline.v1'] === a, 'a save without a job loads and saves byte for byte');
  for (const v of [1, 'x', [], {}, { nat:'XXX', pool:[] }, { nat:'ENG', pool:[{}] }, { nat:'TGA', cat:'women', pool:[] }]) ok(H.clean(v) === null, 'a broken job is dropped: ' + JSON.stringify(v));
  const j = H.create({ nat:'FRA', cat:'women', seed:3 }), c = H.clean(JSON.parse(JSON.stringify({ ...j, season:{ broken:true } })));
  ok(c && !c.season && H.repair(c) && c.season, 'a job with its window broken keeps its men and draws the window again');
}

// 5. Kids: no knocks, nobody Spent
{
  const s = D.settings(), was = [s.kids, s.diff], men = H.poolNew(H.nations('men')[0], 4).men, xi = H.firstSeven(men);
  s.kids = true; s.diff = 0;
  let knocked = 0, spent = 0;
  for (let i = 0; i < 60; i++) { knocked += H.fitness(men, xi).length; spent += men.filter(m => m.fit > 1 || m.knock).length; }
  s.kids = was[0]; s.diff = was[1];
  ok(T.kids.kidsLevel() === false && knocked === 0 && spent === 0, 'Kids: no knocks, and nobody past Tired');
  let grown = 0;
  for (let i = 0; i < 200; i++) grown += H.fitness(men, xi).length;
  ok(grown > 0, `off Kids, knocks happen: ${grown} in 200 Tests`);
  s.kids = true; s.diff = 0;                           // a whole Championship simmed on Kids: no knock, nobody Spent, no knock in the news
  H.start({ nat:'SCO', cat:'women', seed:6 }); H.announce();
  let kn = 0, sp = 0, lines = 0;
  while (H.get().stage === 'tests') { const c = H.sim(); lines += c.news.filter(l => /knock/i.test(JSON.stringify(l))).length; kn += H.get().pool.filter(m => m.knock).length; sp += H.get().pool.filter(m => m.fit > 1).length; }
  ok(H.get().stage === 'done' && kn === 0 && sp === 0 && lines === 0, 'Kids: a Championship simmed with no knock, nobody Spent, no knock in the news');
  H.end(); s.kids = was[0]; s.diff = was[1];
}

// 6. the store: year 1's Championship free, then the Full Game's
{
  S.setTier('free');
  const j = H.start({ nat:'WAL', cat:'men', seed:9 });
  ok(H.free() && H.open() && H.announce(), 'on the free tier: a new job, its first Championship');
  while (H.get().stage === 'tests') H.sim();
  ok(H.get().stage === 'done' && H.free(), 'year 1\'s Championship played to its table, free');
  ok(!H.advance() && H.get().stage === 'done' && H.get().win === 'champ', 'Continue after it is the Full Game\'s: the job stays, locked');
  S.setTier(null);
  ok(H.advance() && H.get().win === 'summer' && !H.free(), 'with the Full Game: on to the Summer Tests');
  S.setTier('free');
  ok(!H.open() && !H.announce() && H.get().stage === 'squad', 'back on the free tier: the Summer Tests\' Squad Day locked, the job kept');
  S.setTier(null); H.announce(); S.setTier('free');
  ok(!H.play() && H.sim() === null && H.get().tests.round === 0, 'and a Test can be neither played nor simmed');
  S.setTier(null); while (H.get().stage === 'tests') H.sim(); H.advance(); S.setTier('free');
  ok(H.get().stage === 'close' && !H.newYear() && H.get().year === 1, 'nor Start Year 2');
  S.setTier(null);
  H.end();
}

// 7. the engine reads Head Coach only behind M.hc; the copy keeps the iPhone build's rules
{
  const files = JSON.parse(read('src/manifest.json')).filter(f => !/^coach|^ui-|^boot\.js$|^lang/.test(f));
  const lines = files.flatMap(f => read('src/' + f).split('\n').filter(l => /headCoach|\bhc[A-Z]\w*\(/.test(l) && !/^\s*(\/\*|\*|\/\/)/.test(l)).map(l => f + ': ' + l.trim()));
  ok(lines.every(l => /M\.hc|typeof hc|cleanCoach|headCoach = null|headCoach \|\| undefined|storeCoachFree|let headCoach/.test(l)), `every read of Head Coach outside its files is behind M.hc or the save${lines.length ? '' : ''}`);
  const own = ['src/coach.js', 'src/coach-squad.js', 'src/coach-names.js', 'src/ui-coach.js'].map(read).join('\n');
  ok(!/\u2014/.test(own), 'no em dash in Head Coach\'s files');
  ok(!/Six Nations|Rugby Championship|Pacific Nations|Autumn Nations|Lions|Sevens Series|World Series/i.test(own), 'no professional competition\'s name in Head Coach\'s files');
}

// 8. the screens (src/ui-coach.js), as far as the stand-in page goes (no layout, and only the harness's own screens hide): which screen
// drew is read from its title, emptied before each step. Manage's way to the job and its note, Career and Manage each opening their own
// (re-pinned 20 Dec 2026, the owner's five-mode menu: the Career tile's chooser and the New screen's Player | Head Coach went), Squad Day, the team sheet's amber, a Test's result card, and Kids with Pick For Me's choices only shown
{
  const U = T.coach, C = T.career, st = D.settings(), TITLES = { 's-coach':'hk-title', 's-coach-squad':'hq-title', 's-coach-sheet':'hz-title', 's-coach-result':'hr-title', 's-coach-end':'hv-title' };
  const clear = () => { for (const id of Object.values(TITLES)) { $(id).textContent = ''; $(id).innerHTML = ''; } };
  const drew = () => Object.keys(TITLES).filter(k => $(TITLES[k]).textContent || $(TITLES[k]).innerHTML).join();
  const step = fn => { clear(); fn(); return drew(); };
  const MARK = { 's-career-new':'cn-mine', 's-career':'cr-title', 's-coach-new':'hk-nations' };   // the stand-in page hides only its own screens: which drew is read from what it writes
  const opens = (fn, id) => { for (const k of Object.values(MARK)) $(k).innerHTML = $(k).textContent = ''; fn(); return Object.keys(MARK).filter(k => $(MARK[k]).innerHTML || $(MARK[k]).textContent).join() === id; };
  U.set(null); C.set(null); st.last = null; st.kids = false; st.diff = 1; D.goHome();
  ok($('manage-note').hidden && $('b-manage').dataset.saidLabel === 'Manage' && $('career-note').hidden, 'no job: Manage has no note, read as Manage');
  ok(opens(() => $('b-manage').click(), 's-coach-new') && U.draft() && U.draft().nat && /data-n="/.test($('hk-nations').innerHTML), 'and opens New: the category and the nations, one already picked (no Player | Head Coach choice: Head Coach is Manage\'s alone)');
  D.goHome();
  U.start({ nat:'IRE', cat:'men', seed:4 }); D.goHome();
  ok(/^Continue · /.test($('manage-note').textContent) && $('manage-note').textContent === 'Continue · ' + U.fix(U.get()) && String($('b-manage').dataset.saidLabel).startsWith('Manage, Continue · ') && $('career-note').hidden && $('b-career').dataset.saidLabel === 'Career', 'a job alone: Manage\'s note is the job\'s, Career has none: ' + $('manage-note').textContent);
  ok(step(() => $('b-manage').click()) === 's-coach' && $('hk-play').textContent === 'Pick Squad', 'and Manage opens the job\'s hub, Pick Squad on Squad Day');
  clear(); ok(opens(() => $('b-career').click(), 's-career-new') && drew() === '', 'Career with a job and no career: New Player, the job left alone');
  const cr = C.create({ name:'Sam', pos:'B', num:5, club:X.CLUBS[0] }); C.set(cr); st.last = 'coach'; D.goHome();
  ok(/^Continue · /.test($('career-note').textContent) && $('career-note').textContent !== $('manage-note').textContent && $('manage-note').textContent === 'Continue · ' + U.fix(U.get()), 'both saved: each its own note, whichever was played last');
  D.goHome(); clear(); ok(opens(() => $('b-career').click(), 's-career') && drew() === '', 'both saved: Career opens the career\'s hub');
  D.goHome(); ok(step(() => $('b-manage').click()) === 's-coach', 'and Manage the job\'s');
  ok(!/s-coach-pick|hw-cards|cn-kind|seven-coach|hk-newcareer/.test(read('index.html') + read('src/ui-coach.js')), 'no chooser, no Player | Head Coach, no Head Coach button in My Career, no Player Career button in the hub (20 Dec 2026, the owner\'s five-mode menu)');
  C.set(null);
  ok(step(() => U.squadOpen('pick')) === 's-coach-squad' && U.sel().size === U.HC.squad && !$('hq-go').disabled, 'Squad Day: Pick For Me\'s 12 already picked, Announce Squad on');
  // (21 Dec 2026, the build 17 playtest, T3) the squad screen comes up where Pick Squad was: for a moment (T.careerLife.hold) a pointer's
  // tap on it does nothing, so a double tap's second neither announces, picks for him nor goes back (the men: section 11, in Chromium).
  // The keyboard's Enter (a click with no count, no finger) is never held; a controller's press is (section 11).
  const hold = T.careerLife.hold, stage0 = U.get().stage, job0 = JSON.stringify(U.get());
  ok(step(() => { for (const id of ['hq-go', 'hq-auto', 'hq-back']) $(id).fire('click', { detail:1 }); }) === '' && U.get().stage === stage0 && U.sel().size === U.HC.squad, `just up, a tap on Announce Squad, Pick For Me or Back does nothing for ${hold}ms`);
  if (U.get().stage !== stage0) U.set(JSON.parse(job0));   // a failure here leaves the rest to run on Squad Day
  await new Promise(r => setTimeout(r, hold + 30));
  ok(step(() => $('hq-back').fire('click', { detail:1 })) === 's-coach', 'the moment gone, a tap on Back goes to the hub');
  ok(step(() => U.squadOpen('pick')) === 's-coach-squad' && step(() => $('hq-back').fire('click', { detail:0 })) === 's-coach', 'Enter on Back the moment the screen is up goes at once');
  U.squadOpen('pick');
  const one = [...U.sel()][0]; U.squadTap(one); ok(U.sel().size === U.HC.squad - 1 && $('hq-go').disabled, 'one out: 11, Announce Squad off'); U.squadTap(one);
  ok(step(() => $('hq-go').click()) === 's-coach' && U.get().stage === 'tests' && $('hk-play').textContent === 'Pick Team', 'announced: the hub, Pick Team');
  const hc = U.get(), xi0 = U.sheet(hc).xi.slice(); hc.pool.find(m => m.id === xi0[2]).knock = true; hc.sheet = null;
  ok(step(() => U.sheetOpen()) === 's-coach-sheet' && /amber/.test($('hz-grid').innerHTML) && /In for /.test($('hz-grid').innerHTML), 'the team sheet: a first choice with a knock left out by Pick For Me, his stand-in amber, In for him');
  st.last = null;
  ok(step(() => U.simGo()) === 's-coach-result' && /hr-sc/.test($('hr-score').innerHTML) && st.last === 'coach', 'Sim: the result card, the job played last');
  ok(step(() => $('hr-go').click()) === 's-coach', 'Next: the hub');
  U.setLast({ kind:'champ', label:'Round 3 of 5', home:true, us:20, them:10, ut:3, tt:1, opp:'France', sim:false, pom:null, news:[] });
  ok(step(() => U.afterMatch()) === 's-coach-result' && $('hr-title').textContent === 'Won', 'back from a played Test: its result card');
  U.setLast(null); ok(step(() => U.afterMatch()) === 's-coach', 'back from a Test quit: the hub');
  st.kids = true; st.diff = 0; U.end(); U.start({ nat:'IRE', cat:'men', seed:4 }); U.squadOpen('pick');
  ok($('hq-auto').hidden && /disabled/.test($('hq-cols').innerHTML), 'Kids: Squad Day shows Pick For Me\'s 12, nothing to change');
  $('hq-go').click(); U.sheetOpen(); ok($('hz-auto').hidden && !/amber/.test($('hz-grid').innerHTML) && /hz-shirt" data-s="1" disabled/.test($('hz-grid').innerHTML), 'Kids: the team sheet as Pick For Me made it, no amber, nothing to change');
  st.kids = false; st.diff = 1; U.end(); st.last = null; D.goHome();
}

// 9. no money anywhere (the owner, 2026-12-20: "squad management rather than financial transfer"), no union's crest or flag, no
// professional name: every phrase Head Coach says (K_, T_, TN_ and the press's lines in its files, and its screens in index.html), and
// the job as saved after four years
{
  const MONEY = /\b(money|cash|fees?|wages?|salar(y|ies)|budgets?|transfers?|contracts?|sponsors?|sponsorship|pay|paid|prices?|buy|sell|sold|bought|coins?|funds?|bonus(es)?|deals?)\b|[£$€¥]\s*\d/i;
  const html = read('index.html'), screens = [...html.matchAll(/<section class="screen" id="s-coach[\s\S]*?<\/section>/g)].map(m => m[0]).join('\n');
  const src = ['src/coach.js', 'src/coach-squad.js', 'src/ui-coach.js'].map(read).join('\n');
  const said = [...src.matchAll(/\b(?:K_|T_|TN_)\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map(m => m[2].replace(/##.*/, ''));
  const shown = screens.replace(/<[^>]*>/g, ' ');
  ok(said.length >= 60 && screens.includes('s-coach-sheet'), `Head Coach's phrases (${said.length}) and its screens read`);
  ok(!said.some(p => MONEY.test(p)) && !MONEY.test(shown), `no money in anything Head Coach says${said.filter(p => MONEY.test(p)).map(p => ': ' + p).join('')}`);
  const keys = new Set(); (function walk(v) { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (!Array.isArray(v)) keys.add(k); walk(x); } })(cycleSave);
  ok(cycleSave && keys.size > 20 && ![...keys].some(k => MONEY.test(k.replace(/([a-z])([A-Z])/g, '$1 $2'))), 'no money in the job as saved: ' + [...keys].filter(k => k.length > 2).slice(0, 30).join(' '));
  ok(!/[\u{1F1E6}-\u{1F1FF}\u{1F3F4}]/u.test(src + screens) && !/\b(flag|crest|emblem|badge)s?\b/i.test(said.join('\n') + shown), 'no flag or crest in Head Coach\'s screens or words');
  ok(!/\u2014/.test(screens) && !/Six Nations|Rugby Championship|Pacific Nations|Autumn Nations|Lions|Sevens Series|World Series/i.test(said.join('\n') + shown), 'no em dash and no professional competition\'s name on its screens');
}

// 10. the review's fixes (2026-12-20), each where a check can catch it
{
  const st = D.settings(), was = [st.kids, st.diff], knock0 = H.HC.knock;
  // a. each ability's own shirt leads it after the calibration (the fly-half the best kicker, the wing the quickest, the tighthead the
  // strongest), Pick For Me's kicker the fly-half, and no front-row man kicking or running like a back (England's prop was at Kicking 97)
  const lead = [], front = [];
  for (const cat of ['men', 'women']) for (const nat of H.nations(cat)) for (const seed of [1, 2, 3, 99, 12345, 7, 8]) {
    const xi = H.firstSeven(H.poolNew(nat, seed).men);
    H.KEYS.forEach((k, i) => { const best = Math.max(...xi.map(m => m.sk[i])), shirt = 1 + [0, 1, 2, 3, 4, 5, 6].reduce((a, s) => (H.PROFILE[s + 1][i] > H.PROFILE[a + 1][i] ? s : a), 0); if (xi[shirt - 1].sk[i] < best) lead.push(`${cat} ${nat.id} ${seed} ${k}`); });
    if (H.pickKicker(xi) !== xi[4]) lead.push(`${cat} ${nat.id} ${seed}: Pick For Me's kicker No. ${H.pickKicker(xi).pos}`);
    for (const m of xi.slice(0, 3)) if (m.sk[0] > 90 || m.sk[3] > 90) front.push(`${cat} ${nat.id} ${seed} No. ${m.pos} ${m.sk}`);
  }
  ok(!lead.length, `every nation, seven seeds: each ability's own shirt the seven's best at it, and Pick For Me's kicker the fly-half${lead.length ? ': ' + lead.slice(0, 12).join('; ') : ''}`);
  ok(!front.length, `no front-row man over 90 at Kicking or Pace${front.length ? ': ' + front.slice(0, 12).join('; ') : ''}`);

  // b. the goal kicker by his Kicking today: a Spent fly-half below a fresh centre three points worse on his page
  const xi = H.firstSeven(H.poolNew(H.nations('men').find(t => t.id === 'WAL'), 4).men).map(m => ({ ...m, sk:m.sk.slice() }));
  xi[5].sk[3] = xi[4].sk[3] - 3; xi[4].fit = 2;
  ok(H.pickKicker(xi) === xi[5] && H.kickers(xi)[0].m === xi[5] && H.kickers(xi)[0].v === Math.round(H.pts(H.manAbility(xi[5], 6, 'kicking'))), 'Pick For Me\'s kicker and the kickers\' order by Kicking as he kicks today: a Spent fly-half after a fresh centre');

  // c. form in a played Test: the count against the seven's mean, so a tackle each is no reason to be in form, and played Tests move men
  // both ways (every starter in form after one Test, before)
  const flat = H.firstSeven(H.poolNew(H.nations('men')[0], 2).men).map(m => ({ ...m })), stats = {};
  flat.forEach((m, i) => { stats['0-' + (i + 1)] = { team:0, n:i + 1, tries:0, goals:0, tackles:8 }; });
  H.formPlayed(flat, stats, 1); ok(flat.every(m => m.form === 0), 'a win with eight tackles each: nobody in form for it');
  stats['0-7'].tries = 2; stats['0-2'].tackles = 0; H.formPlayed(flat, stats, 0);
  ok(flat[6].form === 1 && flat[1].form === -1 && flat.filter(m => m.form).length === 2, 'a draw: two tries over the rest in form, no tackles out of it, the others level');
  st.kids = false; st.diff = 1;
  const moves = { up:0, down:0, level:0 };
  for (const nat of ['ENG', 'JPN', 'ITA']) {
    H.start({ nat, cat:'men', seed:3 }); H.announce();
    for (let t = 0; t < 3; t++) {
      const hc = H.get(), s = H.sheet(hc), before = s.xi.map(id => H.man(hc, id).form);
      reseed(700 + t); H.play(); const M = T.M; let steps = 0;
      while (!M.over && steps < 600000) { if (M.phase === 'break') { $('br-go').click(); continue; } if (M.phase === 'menu' && !$('m-pen').hidden) { ($('p-goal').disabled ? $('p-tap') : $('p-goal')).click(); continue; } bot(0); T.update(T.STEP); steps++; }
      $('br-go').click();
      s.xi.forEach((id, i) => { const d = H.man(H.get(), id).form - before[i]; moves[d > 0 ? 'up' : d < 0 ? 'down' : 'level']++; });
    }
    H.end();
  }
  const n = moves.up + moves.down + moves.level;
  ok(moves.up > 0 && moves.down > 0 && moves.up < 0.5*n, `played Tests move form both ways: ${moves.up} up, ${moves.down} down, ${moves.level} level of ${n}`);

  // d. no knock in a window's last Test (the break serves it, so "misses the next Test" would not be true); knocks before it
  H.HC.knock = 1;
  H.start({ nat:'ENG', cat:'men', seed:4 }); H.announce();
  for (let i = 0; i < 3; i++) H.sim();
  const mid = H.sim(), midKnocked = H.get().pool.filter(m => m.knock).length;
  const lastCard = H.sim();
  ok(midKnocked > 0 && mid.news.some(l => l.k === H.NEWS.knock), `a knock in round 4 of 5, with its news line (${midKnocked} knocked)`);
  ok(H.get().stage === 'done' && !H.get().pool.some(m => m.knock) && !lastCard.news.some(l => l.k === H.NEWS.knock), 'none in round 5, the window\'s last: no man knocked, no news line saying he misses the next Test');
  H.HC.knock = knock0;

  // e. the captain and kicker you pick stay for the next Test while they are in the seven, and Pick For Me forgets them
  H.advance(); H.announce();
  const s1 = H.sheet(H.get()), alt = s1.xi.find(id => id !== s1.c && id !== s1.k);
  ok(H.captain(alt) && H.kicker(alt), 'a captain and a kicker picked on the team sheet');
  reload('a captain and kicker picked'); H.sim();
  const s2 = H.sheet(H.get());
  ok(!s2.xi.includes(alt) || (s2.c === alt && s2.k === alt), `the next Test: your captain and kicker kept (${s2.c === alt}, ${s2.k === alt})`);
  ok(H.auto() && H.sheet(H.get()).c === H.pickForMe(H.get()).c && H.get().pref.c === null && H.get().pref.k === null, 'Pick For Me: its own captain and kicker, yours forgotten');

  // f. Kids from the moment it is on: a knock and a Spent man from a grown-up's Test, a sheet picked by hand and a Squad Day's 12 changed
  // by hand put right as the job's screens open
  H.HC.knock = 1; H.sim(); H.HC.knock = knock0;
  const j = H.get(), s3 = H.sheet(j); H.captain(s3.xi.find(id => id !== s3.c));
  ok(j.pool.some(m => m.knock) && j.pool.some(m => m.fit > 1) && j.sheet, 'a grown-up\'s Test: knocks, Spent men and a sheet picked by hand');
  st.kids = true; st.diff = 0; H.hub();
  ok(!j.pool.some(m => m.knock || m.fit > 1) && !j.sheet && canon(H.sheet(j)) === canon(H.pickForMe(j)), 'Kids switched on: at the hub every knock served, nobody past Tired, and the sheet Pick For Me\'s');
  st.kids = false; st.diff = 1; H.end();
  H.start({ nat:'IRE', cat:'men', seed:2 });
  const out = H.get().pool.find(m => !H.get().squad.includes(m.id)), hand = H.get().squad.slice(1).concat(out.id);
  ok(H.squadSet(hand) && canon(H.get().squad) === canon(hand), 'Squad Day: a 12 changed by hand');
  st.kids = true; st.diff = 0; T.coach.squadOpen('pick');
  ok(canon(H.get().squad) === canon(H.squadPick(H.get())) && canon([...T.coach.sel()].sort()) === canon(H.squadPick(H.get()).slice().sort()), 'Kids switched on: Squad Day\'s 12 Pick For Me\'s');
  H.announce(); ok(canon(H.get().squad) === canon(H.squadPick(H.get())), 'and announced as Pick For Me\'s');
  st.kids = false; st.diff = 1; H.end();

  // g. a World Cup knockout simmed level is through or out as the cups engine settled it, never a draw
  const w = H.create({ nat:'ENG', cat:'men', seed:6 }); w.win = 'world'; H.openWindow(w); w.stage = 'tests'; H.set(w);
  for (let g = 0; g < 8 && H.ahead(w) && !H.ahead(w).ko; g++) H.recordAs(w, H.ahead(w), { us:40, them:0, ut:6, tt:0 }, { s:H.sheet(w), stats:null });
  const f = H.ahead(w), drawn0 = w.totals.drawn, tests0 = w.totals.tests;
  ok(f && f.ko, 'through the pools to a knockout: ' + (f && f.label));
  const card = f && f.ko ? H.recordAs(w, f, { us:17, them:17, ut:2, tt:2 }, { s:H.sheet(w), stats:null }) : null;
  const m = card && w.cup.results[f.round].find(x => x.h === f.user || x.a === f.user);
  ok(card && m && m.by === 'toss' && card.res === (m.w === f.user ? 1 : -1) && card.by === 'toss' && w.totals.drawn === drawn0 && w.totals.tests === tests0 + 1 && w.totals[card.res > 0 ? 'won' : 'lost'] >= 1, `17 - 17 on two tries each: settled on the toss, counted ${card && card.res > 0 ? 'won' : 'lost'}, not drawn`);
  T.coach.setLast({ ...card, sim:false }); T.coach.afterMatch();
  ok($('hr-title').textContent === (card.res > 0 ? 'Through' : 'Out') && /on the Toss/.test($('hr-news').innerHTML), `the card: ${$('hr-title').textContent}, ${$('hr-news').textContent.slice(0, 60)}`);
  H.set(null);

  // h. locks (re-pinned 20 Dec 2026, the owner's five-mode menu: Career and Manage each their own, as a locked Career was on main; the
  // chooser in front of a locked run went): a locked job marks Manage and Manage opens the Unlock card, Career staying free for a career's
  // first season; a locked career marks Career, Manage still free for a new job. The Unlock cards of the job's screens close Back to Head
  // Coach (as careerOn's close Back to Career)
  S.setTier(null);
  H.start({ nat:'WAL', cat:'men', seed:9 }); H.announce(); while (H.get().stage === 'tests') H.sim(); H.advance();
  T.career.set(null); S.setTier('free'); D.goHome();
  ok($('b-manage').classList.contains('locked') && !$('b-career').classList.contains('locked') && /^Continue · /.test($('manage-note').textContent), 'a locked job: Manage locked, its note kept; Career free (no career: a free first season)');
  $('b-manage').click();
  ok(!$('m-store').hidden && S.ui().feature === 'coach' && !$('s-home').hidden && $('st-back').textContent === 'Back to Menu', 'Manage opens the Unlock card on the home, the job kept');
  S.close(); $('cn-mine').innerHTML = '';
  $('b-career').click(); ok($('m-store').hidden && !!$('cn-mine').innerHTML && !!T.career.draft(), 'and Career opens New Player, its first season free');
  D.goHome(); H.end();
  const cr = T.career.create({ name:'Sam', pos:'B', num:5, club:X.CLUBS[0] }); cr.year = 2; T.career.set(cr); D.goHome();
  ok($('b-career').classList.contains('locked') && !$('b-manage').classList.contains('locked'), 'a locked career: Career locked, Manage free (a new job is)');
  $('b-career').click(); ok(!$('m-store').hidden && S.ui().feature === 'career', 'Career opens the Unlock card'); S.close();
  $('hk-nations').innerHTML = '';
  $('b-manage').click(); ok($('m-store').hidden && !!$('hk-nations').innerHTML && !!T.coach.draft(), 'and Manage opens New, a free first Championship');
  D.goHome();
  T.career.set(null); H.start({ nat:'WAL', cat:'men', seed:9 }); H.announce(); while (H.get().stage === 'tests') H.sim();
  H.hub(); $('hv-go').click();
  ok(!$('m-store').hidden && S.ui().feature === 'coach' && $('st-back').textContent === 'Back to Head Coach' && $('st-msg').textContent === 'Your job is saved.', `Continue after year 1's Championship: the Unlock card, ${$('st-back').textContent}`);
  S.close(); ok(!$('s-coach-end').hidden, 'and closed, back on the window\'s end');
  S.setTier(null); H.end();
  st.kids = was[0]; st.diff = was[1]; st.last = null; D.goHome();
}

// 12. Stage 2 (Head Coach v2, the owner's decisions of 21 Dec 2026): Play and Instant (Sim renamed, no Watch button), the button last
// pressed remembered; Instant seeded per fixture (the same fixture and seven, the same result, the round's other fixtures too); no re-roll:
// a played Test left early (quit) is finished without you from its checkpoint and recorded, and Instant is refused while one is under way;
// the checkpoint at each score and at half time; a Test left when the app closed finished as the game loads and its card shown as Manage
// opens; the new fields in the save, and a save from before them loading as it did; the hub's Skip Ahead and its screens held for a moment
// after they come up (careerTapEarly)
{
  const U = T.coach, st = D.settings(), was = [st.kids, st.diff], M = () => T.M;
  st.kids = false; st.diff = 1;
  const html = read('index.html');
  ok(/<button class="btn" id="hz-sim">Instant<\/button>/.test(html) && !/>Sim</.test(html) && !/Watch/.test((html.match(/<section class="screen" id="s-coach-sheet"[\s\S]*?<\/section>/) || [''])[0]), 'the team sheet: Play and Instant, no Sim and no Watch');
  // determinism: the same fixture and the same seven, the same Instant, to the byte
  U.end(); U.start({ nat:'FRA', cat:'men', seed:12 }); U.announce();
  const snap = JSON.stringify(U.get()), a = U.sim(), ja = canon(U.get());
  reseed(4242); U.set(JSON.parse(snap)); const b = U.sim(), jb = canon(U.get());
  ok(a && b && canon({ ...a, sides:null }) === canon({ ...b, sides:null }) && ja === jb, `Instant: the same fixture and seven, the same result and the same job, whatever was drawn before (${a.us}-${a.them} both times)`);
  U.set(JSON.parse(snap)); const s0 = U.sheet(U.get()), alt = U.get().squad.find(id => !s0.xi.includes(id) && U.man(U.get(), id).pos === 7) || U.get().squad.find(id => !s0.xi.includes(id));
  const seeds = new Set([1, 2, 3, 4, 5].map(r => U.seedFor(U.get(), 'champ', r)).concat([U.seedFor(U.get(), 'summer', 0), U.seedFor(U.get(), 'world', 0), U.seedFor({ ...U.get(), year:2 }, 'champ', 0), U.seedFor({ ...U.get(), seed:13 }, 'champ', 0)]));
  ok(seeds.size === 9, 'every fixture its own seed: the round, the window, the year and the job each change it');
  ok(alt != null, 'a man from the 12 outside the seven');
  // the layer remembered: Instant pressed, Instant the yellow one and the first focus
  U.set(JSON.parse(snap)); U.sheetOpen(); U.simGo(); $('hr-go').click(); U.sheetOpen();
  ok(U.get().layer === 'instant' && $('hz-sim').classList.contains('primary') && !$('hz-play').classList.contains('primary') && U.first('s-coach-sheet') === $('hz-sim'), 'Instant pressed: the job remembers it, Instant in yellow and the first focus');
  reload('the layer remembered');
  // no re-roll: Play, a score, Instant refused, quit: the Test finished without you from the score so far, recorded, never played again
  U.set(JSON.parse(snap)); const f = U.ahead(U.get());
  ok(U.playGo() && M() && M().hc && U.get().live && U.get().live.kind === f.kind && U.get().live.round === f.round && U.get().layer === 'play', 'Play: the Test under way, its checkpoint written at kick-off (hc.live), Play remembered');
  ok(JSON.parse(memory['tryline.v1']).coach.live && JSON.parse(memory['tryline.v1']).coach.live.round === f.round, 'the checkpoint is in the save from kick-off');
  M().score = [7, 3]; M().tries = [1, 0]; U.liveTick();
  ok(U.get().live.us === 7 && U.get().live.them === 3 && U.get().live.ut === 1 && JSON.parse(memory['tryline.v1']).coach.live.us === 7, 'a score: checkpointed and saved');
  ok(U.sim() === null && U.simGo() === false && U.get().live && U.ahead(U.get()).round === f.round, 'Instant refused while the Test is under way');
  ok(U.play() === false, 'and it cannot be kicked off again');
  M().half = 2; M().clock = M().halfLen*0.5; U.liveMark();
  ok(Math.abs(U.get().live.t - 0.75) < 0.01, `the share played: ${U.get().live.t}`);
  D.exitMatch();
  const left = U.last(), j = U.get();
  ok(left && left.left && left.us >= 7 && left.them >= 3 && left.ut >= 1 && !j.live && U.ahead(j).round === f.round + 1 && j.totals.tests === 1 && j.season.results.length === 1, `quit: finished without you from 7-3 (${left && left.us}-${left && left.them}), recorded, the next Test up`);
  ok(!$('s-coach-result').hidden || /hr-sc/.test($('hr-score').innerHTML), 'quit: its card');
  ok(/Finished without you/.test($('hr-news').innerHTML) && $('hr-title').textContent, 'the card says it was finished without you: ' + $('hr-title').textContent);
  const next = U.sim(); ok(next && next.round === f.round + 1 && U.get().season.results.length === 2, 'Instant then plays the next Test, never the one left');
  // the share left: a Test left at the last play scores almost nothing more, one left at kick-off a whole match
  U.set(JSON.parse(snap)); const f2 = U.ahead(U.get()), sh = U.sheet(U.get());
  let late = 0, early = 0;
  for (let i = 0; i < 40; i++) {
    const job = JSON.parse(snap); job.seed = 1000 + i; U.set(U.clean(job)); U.get().live = { kind:f2.kind, round:f2.round, us:0, them:0, ut:0, tt:0, t:1, s:sh }; const c1 = U.resolveLive(); late += c1.us + c1.them;
    U.set(U.clean(job)); U.get().live = { kind:f2.kind, round:f2.round, us:0, them:0, ut:0, tt:0, t:0, s:sh }; const c2 = U.resolveLive(); early += c2.us + c2.them;
  }
  ok(late === 0 && early > 40*20, `the time left scales it: left at full time ${late} points in 40, at kick-off ${early}`);
  // half time's checkpoint, in a Test played by the bot
  U.set(JSON.parse(snap)); reseed(77); U.play();
  let n = 0; while (M().half === 1 && n < 400000) { if (M().phase === 'break') break; bot(0); T.update(T.STEP); n++; }
  ok(M().phase === 'break' && U.get().live.t >= 0.5 && U.get().live.us === M().score[0] && U.get().live.them === M().score[1], `half time: checkpointed (${U.get().live.us}-${U.get().live.them}, ${U.get().live.t})`);
  $('br-go').click(); for (let k = 0; k < 600 && !M().over; k++) { bot(0); T.update(T.STEP); }
  // the app closed mid-Test: the save holds the checkpoint; as the game loads it is finished without you, and Manage opens on its card
  M().score = [10, 12]; M().tries = [2, 2]; U.liveTick(); X.save();
  const saved = JSON.parse(memory['tryline.v1']), r0 = U.ahead(U.get()).round;
  ok(saved.coach.live && saved.coach.live.us === 10 && saved.coach.live.them === 12, 'closed mid-Test: the save holds the checkpoint');
  U.set(null); X.restore(saved);
  ok(U.get().live && U.get().live.us === 10 && U.ahead(U.get()).round === r0, 'loaded: the checkpoint read back, the Test not yet recorded');
  ok(U.liveLoad() && !U.get().live && U.ahead(U.get()).round === r0 + 1 && U.last().left && U.last().us >= 10 && U.last().them >= 12 && U.leftNew(), `as the game loads: finished without you from 10-12 (${U.last().us}-${U.last().them}), recorded`);
  ok(!JSON.parse(memory['tryline.v1']).coach.live, 'and saved with nothing under way');
  $('hr-title').textContent = ''; U.hub();
  ok($('hr-title').textContent && /Finished without you/.test($('hr-news').innerHTML) && !U.leftNew(), 'Manage then opens on its card');
  $('hr-title').textContent = ''; $('hr-go').click(); ok(!$('hr-title').textContent && $('hk-title').textContent, 'and Next to the hub');
  const job2 = JSON.parse(JSON.stringify(U.get())); job2.live = { kind:'champ', round:4, us:3, them:0, ut:0, tt:0, t:0.3 };
  U.set(U.clean(job2)); ok(U.liveLoad() === false && !U.get().live && U.ahead(U.get()).round === r0 + 1, 'a checkpoint that is not the next Test\'s is dropped, nothing recorded');
  // the save: the new fields, cleaned; a job from before Stage 2 loads as it did, with the defaults
  const keys = Object.keys(U.get()).sort().join();
  ok(['layer', 'live', 'skip'].every(k => keys.includes(k)), 'the job saves layer, live and skip: ' + keys);
  for (const bad of [1, 'x', [], { kind:'cup', round:0 }, { kind:'champ', round:-1, us:0, them:0, ut:0, tt:0 }, { kind:'champ', round:0, us:'7', them:0, ut:0, tt:0 }]) { const jb2 = JSON.parse(JSON.stringify(U.get())); jb2.live = bad; ok(U.clean(jb2).live === null, 'a broken checkpoint dropped: ' + JSON.stringify(bad)); }
  const okLive = { kind:'champ', round:1, us:5, them:0, ut:1, tt:0, t:2, s:{ xi:[1, 2, 3], c:1, k:2 } }, jl = JSON.parse(JSON.stringify(U.get())); jl.live = okLive;
  ok(canon(U.clean(jl).live) === canon({ kind:'champ', round:1, us:5, them:0, ut:1, tt:0, t:1, s:null }), 'a checkpoint kept, its share held to 1 and a sheet that is not one dropped');
  const pre = JSON.parse(JSON.stringify(U.get())); delete pre.layer; delete pre.live; delete pre.skip;
  const back = U.clean(pre);
  ok(back && back.layer === 'play' && back.live === null && back.skip.to === 'window' && canon({ ...back, layer:undefined, live:undefined, skip:undefined }) === canon({ ...U.clean(JSON.parse(JSON.stringify(U.get()))), layer:undefined, live:undefined, skip:undefined }), 'a job saved before Stage 2 loads with Play, nothing under way and Skip Ahead\'s defaults, the rest as it was');
  ok(U.clean({ ...pre, layer:'watch' }).layer === 'play', 'Watch is not built: a saved Watch is Play');
  // the hub's Skip Ahead, and its screens held for a moment after they come up
  const hold = T.careerLife.hold;
  U.hub(); $('hf-eyebrow').textContent = ''; $('hk-skip').fire('click', { detail:1 });
  ok(!$('hf-eyebrow').textContent, `just up, a tap on the hub's Skip Ahead does nothing for ${hold}ms`);
  await new Promise(r => setTimeout(r, hold + 30));
  $('hk-skip').fire('click', { detail:1 }); ok($('hf-eyebrow').textContent && U.skipState().to === 'window' && /aria-pressed="true"/.test($('hf-to').innerHTML), 'then it opens Skip Ahead, End of Window already chosen');
  const tests0 = U.get().totals.tests;
  $('hf-go').fire('click', { detail:1 }); ok(U.get().totals.tests === tests0, 'just up, a tap on Skip Ahead\'s own button does nothing');
  await new Promise(r => setTimeout(r, hold + 30));
  U.skipState().to = 1;                                // the choices' buttons are drawn as HTML (the browser's part: tools/lang-screens.mjs head-coach-skip)
  $('hf-go').fire('click', { detail:1 }); ok(U.get().totals.tests > tests0 && $('hg-eyebrow').textContent, `Skip Ahead: played on (${U.get().totals.tests - tests0} Tests), its summary`);
  $('hg-go').fire('click', { detail:1 }); ok(U.get().totals.tests > tests0, 'just up, a tap on Continue is held');
  U.end(); st.kids = was[0]; st.diff = was[1]; st.last = null; D.goHome();
}

// 11. in Chromium (where Playwright is installed; 21 Dec 2026, the build 17 playtest, T3): a quick double tap on Pick Squad took a man out
//     (12 to 11) or put one in (13) on the squad screen that comes up where Pick Squad was. At 844x390, 667x375 and 568x320, a real touch
//     double tap 100ms apart, and a mouse's double click at 844x390, at a point on both Pick Squad and a man, leave the 12 as they were; the
//     same tap 500ms on takes the man out. The review of that fix (21 Dec 2026): a controller mashed on Pick Squad, a press every 100ms,
//     reached Announce Squad (the screen's first focus) and announced the squad; now nothing is pressed until a pause.
await (async () => {
  const { createRequire } = await import('node:module'), http = (await import('node:http')).default, path = (await import('node:path')).default;
  const { fileURLToPath } = await import('node:url'), { resultsServe } = await import('./results-serve.mjs');
  let chrome = null; try { chrome = createRequire(import.meta.url)('playwright').chromium; } catch (e) { /* not here */ }
  if (process.env.NO_BROWSER || !chrome) { console.log('skip the browser checks' + (chrome ? ' (NO_BROWSER set)' : ': Playwright is not installed')); return; }
  let browser; try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const dir = fileURLToPath(new URL('../', import.meta.url)), wait = ms => new Promise(r => setTimeout(r, ms));
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.json':'application/json', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    if (resultsServe(req.url, res)) return;
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const SAVE = { settings:{ union:'ENG', tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop'], coach:false, played:5, drillSeen:['tag', 'egg', 'circle', 'cones', 'pass', 'kick', 'defend', 'tackle', 'scrum', 'back'] } };
  const open = async (w, h, touch) => {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:touch, hasTouch:touch, serviceWorkers:'block' });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
    await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => { const T = window.__tryline; T.coach.start({ nat:'ENG', cat:'men' }); T.coach.hub(); });
    const b = await page.evaluate(() => { const e = document.getElementById('hk-play'); e.scrollIntoView({ block:'nearest' }); const r = e.getBoundingClientRect(); return { l:r.left, t:r.top, w:r.width, h:r.height }; });
    return { ctx, page, errors, b };
  };
  const tap = (page, touch, p) => (touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y));
  const read = page => page.evaluate(() => { const s = window.__tryline.coach.sel(), on = [...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(); return JSON.stringify([s ? [...s].sort((a, b) => a - b) : null, on, window.__tryline.coach.get().stage]); });
  try {
    for (const [w, h, touch] of [[844, 390, true], [667, 375, true], [568, 320, true], [844, 390, false]]) {
      const kind = `${w}x${h} ${touch ? 'touch' : 'mouse'}`;
      let { ctx, page, b } = await open(w, h, touch);   // the dry run: where a man comes up under Pick Squad
      await tap(page, touch, { x:b.l + b.w/2, y:b.t + b.h/2 }); await wait(300);
      const pt = await page.evaluate(b => { for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const x = b.l + b.w*(i + 0.5)/9, y = b.t + b.h*(j + 0.5)/5, e = document.elementFromPoint(x, y); if (e && e.closest('#hq-cols [data-id]')) return { x, y }; } return null; }, b);
      await ctx.close();
      if (!pt) { console.log(`${kind}: no man comes up under Pick Squad at this size, nothing to tap through`); continue; }
      let errors; ({ ctx, page, errors } = await open(w, h, touch));
      await tap(page, touch, pt); await wait(30); const before = await read(page);
      await wait(70); await tap(page, touch, pt); await wait(250);
      const mid = await read(page), m = JSON.parse(mid);
      ok(mid === before && m[1] === 's-coach-squad' && m[0].length === H.HC.squad, `${kind}: a double tap 100ms apart on Pick Squad leaves Squad Day's 12 as they were (${m[0] && m[0].length} picked)`);
      await wait(400); await tap(page, touch, pt); await wait(250);
      const after = JSON.parse(await read(page));
      ok(after[0] && after[0].length !== H.HC.squad, `${kind}: the same tap 500ms on counts (${after[0] && after[0].length} picked)`);
      ok(!errors.length, `${kind}: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    {
      const { ctx, page, errors } = await open(844, 390, false);
      await page.evaluate(() => { const T = window.__tryline; T.home.ring(document.getElementById('hk-play')); });
      for (let i = 0; i < 7; i++) { await page.evaluate(() => window.__tryline.navPress(0)); await wait(100); }
      const mash = JSON.parse(await read(page));
      ok(mash[1] === 's-coach-squad' && mash[2] === 'squad' && mash[0] && mash[0].length === H.HC.squad, `a controller mashed on Pick Squad, a press every 100ms: the squad screen, the 12 as they were, nothing announced (${mash[1]}, ${mash[2]}, ${mash[0] && mash[0].length})`);
      await wait(500); await page.evaluate(() => window.__tryline.navPress(0)); await wait(100);
      const then = JSON.parse(await read(page));
      ok(then[2] === 'tests' && then[1] === 's-coach', `and a press after a pause counts: Announce Squad (${then[1]}, ${then[2]})`);
      ok(!errors.length, `the controller: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of the hold) a click inside the hold, then the keyboard: the click's press was still read as Tab and Enter's,
    // seconds later, so no key press on Squad Day counted until the next tap. The keyboard is never held: Enter on a man 1.5s on counts
    {
      const { ctx, page, errors, b } = await open(844, 390, false), p = { x:b.l + b.w/2, y:b.t + b.h/2 };
      await page.mouse.click(p.x, p.y); await wait(100); await page.mouse.click(p.x, p.y);   // a double click on Pick Squad: its second inside the hold
      await wait(1500); const before = JSON.parse(await read(page));
      let found = false;
      for (let i = 0; i < 40 && !found; i++) { await page.keyboard.press('Tab'); found = await page.evaluate(() => !!document.activeElement && document.activeElement.matches('#hq-cols [data-id]')); }
      await page.keyboard.press('Enter'); await wait(150);
      const after = JSON.parse(await read(page));
      ok(before[1] === 's-coach-squad' && before[0].length === H.HC.squad && found && after[0] && after[0].length !== H.HC.squad, `Squad Day: a click inside the hold, then Tab and Enter on a man 1.5s on: Enter counts (Tab reached a man: ${found}; ${before[0] && before[0].length} picked, then ${after[0] && after[0].length})`);
      ok(!errors.length, `Squad Day, the keyboard after a click: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of the keyboard fix) a tap inside the hold was still read as the press of whatever clicked next, if not a key:
    // a controller's B, or a click on a man with neither a pointer nor a key (a screen reader's), was held for good. Now each counts 1.5s on
    for (const [name, act, done] of [["a controller's B", 'window.__tryline.navBack(0)', a => a[1] === 's-coach'], ['a click on a man with neither a pointer nor a key', 'document.querySelector("#hq-cols [data-id]").click()', a => a[0] && a[0].length !== H.HC.squad]]) {
      const { ctx, page, errors, b } = await open(844, 390, true), p = { x:b.l + b.w/2, y:b.t + b.h/2 };
      await page.touchscreen.tap(p.x, p.y); await wait(100); await page.touchscreen.tap(p.x, p.y);   // a double tap on Pick Squad: its second inside the hold
      await wait(1500); const before = JSON.parse(await read(page));
      await page.evaluate(a => new Function(a)(), act); await wait(150);
      const after = JSON.parse(await read(page));
      ok(before[1] === 's-coach-squad' && before[0].length === H.HC.squad && done(after), `Squad Day: a double tap on Pick Squad, then ${name} 1.5s on: it counts (${before[1]}, ${before[0] && before[0].length} picked; then ${after[1]}, ${after[0] && after[0].length})`);
      ok(!errors.length, `Squad Day, ${name} after a tap: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
})();

console.log(`Head Coach: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

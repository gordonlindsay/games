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
    if (H.KEYS.some((k, i) => Math.abs(fresh[k] - row[i]) > 0.05 || Math.abs(best[k] - row[i]) > H.HC.cal + 1e-9)) ok(false, `${cat} ${nat.id} ${seed}: the first seven at the nation's row (fresh), and fit, in form, with a captain and a happy squad within ${H.HC.cal}`); else calib++;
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
  ok(D.settings().last === 'coach', 'Continue on the home picks up the Head Coach Test');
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
// drew is read from its title, emptied before each step. The Career tile's way to the job, the chooser and its note, the New screen's two
// kinds, Squad Day, the team sheet's amber, a Test's result card, and Kids with Pick For Me's choices only shown
{
  const U = T.coach, C = T.career, st = D.settings(), TITLES = { 's-coach':'hk-title', 's-coach-pick':'hw-cards', 's-coach-squad':'hq-title', 's-coach-sheet':'hz-title', 's-coach-result':'hr-title', 's-coach-end':'he-title' };
  const clear = () => { for (const id of Object.values(TITLES)) { $(id).textContent = ''; $(id).innerHTML = ''; } };
  const drew = () => Object.keys(TITLES).filter(k => $(TITLES[k]).textContent || $(TITLES[k]).innerHTML).join();
  const step = fn => { clear(); fn(); return drew(); };
  U.set(null); C.set(null); st.last = null; st.kids = false; st.diff = 1; D.goHome();
  U.start({ nat:'IRE', cat:'men', seed:4 }); D.goHome();
  ok(/^Continue · /.test($('career-note').textContent) && String($('b-career').dataset.saidLabel).startsWith('Career, Continue · '), 'a job alone: the Career tile\'s note is the job\'s: ' + $('career-note').textContent);
  ok(step(() => $('b-career').click()) === 's-coach' && $('hk-play').textContent === 'Pick Squad', 'and the tile opens the job\'s hub, Pick Squad on Squad Day');
  C.newOpen(); ok(U.kind() === 'player', 'with a job saved, New opens on Player (Head Coach\'s half off: one job at a time)');
  U.kindSet('coach'); ok(U.kind() === 'player', 'and Head Coach can\'t be picked there');
  const cr = C.create({ name:'Sam', pos:'B', num:5, club:X.CLUBS[0] }); C.set(cr); st.last = 'career'; D.goHome();
  const crNote = $('career-note').textContent;
  ok(step(() => $('b-career').click()) === 's-coach-pick' && /hw-career[\s\S]*hw-coach/.test($('hw-cards').innerHTML), 'both saved: the tile opens the chooser, the career first when it was played last');
  st.last = 'coach'; D.goHome(); ok($('career-note').textContent !== crNote && $('career-note').textContent === 'Continue · ' + U.fix(U.get()), 'the tile\'s note follows the one played last: ' + $('career-note').textContent);
  ok(step(() => $('b-career').click()) === 's-coach-pick' && /hw-coach[\s\S]*hw-career/.test($('hw-cards').innerHTML), 'and the chooser puts the job first');
  C.set(null);
  ok(step(() => U.squadOpen('pick')) === 's-coach-squad' && U.sel().size === U.HC.squad && !$('hq-go').disabled, 'Squad Day: Pick For Me\'s 12 already picked, Announce Squad on');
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

console.log(`Head Coach: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

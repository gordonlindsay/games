// Head Coach (Stage 1, src/coach.js, coach-squad.js, coach-names.js, ui-coach.js), modelled on tools/career-season.mjs: the pool names
// against the deny-list and the name check (tools/coach-names.mjs checks every name drawn); every nation's first seven, Men and Women over
// five seeds, at the nation's row fresh and within HC.cal (0.2) fit, in form, with a captain and a happy squad, the nation's stars on its
// named men and a star going with its man; a whole four-year cycle headless through the game's own calls (Squad Day's 12 announced, every
// team sheet's seven, captain and kicker, Tests played by the harness's bot, quick-finished and simmed, the Championship's six, the Summer
// Tests' three from beyond them, the World Cup in year 4, each close season's ageing, retirements and academy with growth capped), the
// save written and read back at every step; the goal kicker you pick taking the kicks at his own Kicking; the star traits on the named
// men in a played Test; every nation's rating as the game gives it untouched by four years, the rivals' drift in the job bounded (Stage 6b,
// section 3c: the rivals rise and fall, their own youth, never under 72, the save, realSide still leaving your side alone); growth to the cap and no further, then decline; a save without a
// job loading byte for byte and broken jobs dropped; Kids with no knocks and nobody Spent, a simmed Championship included; the store's
// free first Championship and the lock on everything after it; the engine's hooks only behind M.hc; the screens' wiring; no money, flag,
// crest, em dash or professional competition's name in anything it says or saves. Exits 1 on any failure.
// The wording rule, split in two (Club 4, 22 Dec 2026; the owner, 2026-12-21: "in-game money for club mode only, never bought with real
// money, no paid ads; simple wages and contracts; transfer fees allowed"; and 2026-12-22: the money a made-up coin, never a real currency):
// section 9a is the national job's, unchanged (no money anywhere in it); section 9b is club mode's (its money words allowed, everything
// that would sell it, reward it or show a real currency refused, and club money kept away from the store).
// node tools/coach.mjs            (SEED=11 unless set; VERBOSE=1 lists every check)
import { langs } from './langs.mjs';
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
      // (Stage 6a) the pool may be short here: Start Year brings the promoted and, where it is still short, the academy (checked below)
      ok(j.report && j.pool.length >= H.HC.xi && j.pool.length <= H.HC.max && j.youth.length <= H.HC.u20.max, `year ${j.year}'s close season: ${j.report.retired.length} retired, ${j.report.fresh.length} into the Under-20s (${j.youth.length} on the list), ${j.pool.length} in the pool`);
      const row = H.row(H.nation(j)), fresh = new Set(j.report.academy), stay = j.pool.filter(m => !fresh.has(m.id));
      ok(stay.every(m => before.men.has(m.id) && m.age === before.men.get(m.id).age + 1 && m.caps === before.men.get(m.id).caps && m.pos === before.men.get(m.id).pos), 'everyone who stays is a year older, his caps and shirt kept');
      ok(j.report.retired.length + stay.length === before.men.size && j.report.retired.every(r => r.age >= H.HC.peak + 5 && !j.pool.some(m => H.name(m) === r.s && m.age === r.age)), 'the men gone are the retired, none under ' + (H.HC.peak + 5));
      ok(!j.report.academy.length && j.report.fresh.every(id => { const m = H.youthMan(j, id); return m && !before.men.has(id) && m.caps === 0 && m.age >= H.HC.u20.ages[0] && m.age <= H.HC.u20.ages[1] && m.pz >= H.HC.u20.pot[0] && m.pz <= H.HC.u20.pot[1]; }) && j.youth.every(m => m.age >= H.HC.u20.ages[0] && m.age <= H.HC.u20.out), 'the Under-20s\' intake: new, uncapped, ' + H.HC.u20.ages.join(' or ') + ', no academy at the close season (Stage 6a)');
      const grew = [];
      for (const m of stay) {
        const b = before.men.get(m.id), add = m.sk.reduce((a, v, i) => a + v - b.sk[i], 0);
        if (b.age < H.HC.old ? m.sk.some((v, i) => v < b.sk[i] || v > Math.max(b.sk[i], H.cap(row, m.pos, i))) || add > b.pot || m.pot !== b.pot - add : m.sk.some((v, i) => v > b.sk[i])) grew.push(`${H.name(m)} (${b.age}: ${b.sk} pot ${b.pot} to ${m.sk} pot ${m.pot}, cap ${m.sk.map((v, i) => H.cap(row, m.pos, i))})`);
      }
      ok(!grew.length, `growth capped: under ${H.HC.old} never past his potential or the cap over the nation's row, from ${H.HC.old} never up${grew.length ? ': ' + grew.join(', ') : ''}`);
      windows.push(j.year + ':close');
      if (j.year >= 4) break;
      ok(H.newYear(), 'Start the next year'); reload('a new year');
      ok(H.get().pool.length >= H.HC.pool && H.get().pool.length <= H.HC.max && H.get().youth.every(m => m.age < H.HC.u20.out), `Start Year: the pool in its limits (${H.get().pool.length}), nobody of 21 left on the Under-20s`);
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
  ok(canon(allNat.map(t => H.row(t))) === rows0, 'every nation as the game rates it (Quick Match, Career, ALL_TEAMS), yours too, the same after four years: only the squad\'s men grow, and the rivals in the job alone');
  {                                                   // Stage 6b re-pinned "every nation's rating the same after four years" as bounded drift
    const jw = H.get(), riv = H.rivals(jw), at = riv.map(t => ({ id:t.id, own:X.overallOf(t), now:X.overallOf(H.worldOf(jw, t)), d:X.rateOf(H.worldOf(jw, t)) - X.rateOf(t) }));
    ok(at.every(x => x.now >= Math.min(H.WORLD.floor, x.own) && Math.abs(x.d) <= H.WORLD.span) && at.some(x => x.d) && !riv.some(t => t.id === jw.nat),
      `four years on, the rivals in the job within ${H.WORLD.span} pips of their own rating and never under ${H.WORLD.floor}: ${at.filter(x => x.d).map(x => `${x.id} ${x.own} to ${x.now}`).join(', ')}; ${at.filter(x => !x.d).length} where they started`);
  }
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

// 3c. the rivals rise and fall (Stage 6b, the owner's decisions of 21 Dec 2026; the plan's PR 5): each close season every rival nation of the
// job drifts (driftRow, src/drift.js) back towards its own rating, by its academy (0 to 2, drawn from the seed, again after a World Cup
// year) and a year's seeded luck; its window copy whole pips on its own shape, never under 72, within HC_WORLD.span; the save
{
  const rows0 = canon(X.ALL_TEAMS.map(t => [t.id, ...H.KEYS.map(k => t[k])])), nats0 = canon(['men', 'women'].map(c => X.natPlays(c).map(t => H.row(t))));
  // a new job: every rival's academy drawn, 0 to 2, the seed's alone; your own nation has none
  const a = H.create({ nat:'WAL', cat:'men', seed:9 }), b = H.create({ nat:'WAL', cat:'men', seed:9 });
  ok(canon(a.world) === canon(b.world) && canon(a.world.dr) === '{}' && !('WAL' in a.world.ac) && Object.keys(a.world.ac).length === H.nations('men').length - 1, `a new job: ${Object.keys(a.world.ac).length} rivals' academies, the seed's alone, nobody drifted, yours not among them`);
  const tally = [0, 0, 0];
  for (let seed = 0; seed < 60; seed++) for (const v of Object.values(H.create({ nat:'ENG', cat:'men', seed }).world.ac)) tally[v]++;
  const n = tally.reduce((x, y) => x + y, 0);
  ok(tally.every(v => v/n > 0.27 && v/n < 0.40), `the academies 0, 1 and 2 about as likely each: ${tally.map(v => (100*v/n).toFixed(0) + '%').join(', ')}`);
  // forty years of close seasons for twenty jobs on each category, straight through the drift (H.worldYear)
  const bad = [], byAc = [[0, 0], [0, 0], [0, 0]], home = [0, 0], weak = { up:0, own:0, down:0, fell:new Set() }, moved = new Set(), kinds = new Set();
  let lo = 99, hi = 0, steps = 0;
  for (const cat of ['men', 'women']) for (let seed = 0; seed < 20; seed++) {
    const hc = H.create({ nat:cat === 'men' ? 'ITA' : 'SCO', cat, seed:500 + seed });
    for (let y = 1; y <= 40; y++) {
      hc.year = y; const ac = { ...hc.world.ac }, lines = H.worldYear(hc);
      for (const l of lines) kinds.add(l.k);
      if (lines.length > H.WORLD.news || lines.some(l => !H.WORLD_LINES[l.k] || !H.rivals(hc).some(t => t.id === l.id))) bad.push(`${cat} ${seed} year ${y}: lines ${JSON.stringify(lines)}`);
      for (const t of H.rivals(hc)) {
        const c = H.worldOf(hc, t), r = X.rateOf(c), own = X.rateOf(t), dr = hc.world.dr[t.id] || 0;
        lo = Math.min(lo, X.overallOf(c)); hi = Math.max(hi, X.overallOf(c)); steps++;
        if (X.overallOf(c) < Math.min(H.WORLD.floor, X.overallOf(t)) || Math.abs(r - own) > H.WORLD.span || !Number.isInteger(r) || H.KEYS.some(k => !Number.isInteger(c[k]) || c[k] < 1 || c[k] > 5)) bad.push(`${cat} ${t.id} year ${y}: ${H.KEYS.map(k => c[k])} (${r} against ${own})`);
        if (H.KEYS.some((k, i) => H.KEYS.some((q, j) => t[k] > t[q] && c[k] < c[q]))) bad.push(`${cat} ${t.id} year ${y}: its shape lost (${H.KEYS.map(k => t[k])} to ${H.KEYS.map(k => c[k])})`);
        if (r !== own) moved.add(cat + t.id);
        if (y > 4) { byAc[ac[t.id]][0] += dr; byAc[ac[t.id]][1]++; home[0] += dr; home[1]++; if (X.overallOf(t) <= 78) { weak[r > own ? 'up' : r < own ? 'down' : 'own']++; if (r < own) weak.fell.add(cat + t.id); } }
      }
    }
  }
  const m = byAc.map(([x, k]) => x/k);
  ok(!bad.length, `${steps} rival-years: every copy whole pips 1 to 5 on its own shape, at ${H.WORLD.floor} or more, within ${H.WORLD.span} pips of its own rating (${lo} to ${hi} on the cards); the lines known${bad.slice(0, 4).map(x => '; ' + x).join('')}`);
  ok(m[0] < m[1] - 0.15 && m[1] < m[2] - 0.15 && m[2] - m[0] > 0.45, `their own youth: a rival with academy 0 drifts ${m[0].toFixed(2)} pips on average, 1 ${m[1].toFixed(2)}, 2 ${m[2].toFixed(2)} (0.83 a step once settled; a crop lasts a cycle, so a nation is still on its way when the next is drawn, and the floor holds the weakest up)`);
  ok(Math.abs(home[0]/home[1]) < 0.5, `rising and falling about their own rating: a rival ${(home[0]/home[1]).toFixed(2)} pips from it on average over 36 years`);
  // the weakest fall as well as rise (the owner, 23 Dec 2026: "Let them dip"; with the floor at their own 78 they were at it two years in three)
  { const k = weak.up + weak.own + weak.down, pc = v => (100*v/k).toFixed(0) + '%', all = ['men', 'women'].flatMap(c => H.nations(c).filter(t => X.overallOf(t) <= 78 && !(c === 'men' && t.id === 'ITA')).map(t => c + t.id));
    ok(weak.down/k > 0.12 && weak.up/k > 0.12 && all.every(x => weak.fell.has(x)), `the nations rated 78 rise and fall: up ${pc(weak.up)} of years, as rated ${pc(weak.own)}, down ${pc(weak.down)}; each of the ${all.length} below its rating at some point`); }
  ok(moved.size >= H.nations('men').length + H.nations('women').length - 4 && ['up', 'down', 'crop', 'thin'].every(k => kinds.has(k)), `${moved.size} rivals moved at some point; the lines: ${[...kinds].join(', ')}`);
  ok(canon(X.ALL_TEAMS.map(t => [t.id, ...H.KEYS.map(k => t[k])])) === rows0 && canon(['men', 'women'].map(c => X.natPlays(c).map(t => H.row(t)))) === nats0, 'ALL_TEAMS and every nation as Quick Match and Career have it, unchanged');
  // a copy round-trips through a saved season (cleanSide keeps whole pips)
  const hc = H.create({ nat:'ENG', cat:'men', seed:31 }); hc.world.dr = { FRA:2.4, IRE:-0.6 };
  const fra = H.rival(hc, H.nations('men').find(t => t.id === 'FRA'), 'men'), wal = H.rival({ ...hc, world:{ dr:{ WAL:-2 }, ac:{} } }, H.nations('men').find(t => t.id === 'WAL'), 'men');
  ok(X.rateOf(fra) === 23 && canon(X.cleanSide(fra)) === canon(X.cleanSide({ ...fra })) && H.KEYS.every(k => X.cleanSide(fra)[k] === fra[k]) && X.rateOf(wal) === 16 && X.overallOf(wal) === H.WORLD.floor, `a rival's copy: France +2.4 is 87 to ${X.overallOf(fra)} (${H.KEYS.map(k => fra[k])}), kept as it is by a saved season; Wales -2 held at ${X.overallOf(wal)}`);
  // the World Cup's twelve take the job's rivals; one outside the job does not
  const K = T.cups, me = X.cleanSide(H.nations('men').find(t => t.id === 'ENG'));
  const cup = K.cupNew('world', { user:me, cat:'men', year:4, rival:t => H.worldOf(hc, t) }), plain = K.cupNew('world', { user:me, cat:'men', year:4 });
  const at = (c, id) => c.teams.find(t => t.id === id);
  ok(X.rateOf(at(cup, 'FRA')) === 23 && X.rateOf(at(plain, 'FRA')) === 21 && X.rateOf(at(cup, 'ENG')) === X.rateOf(me), 'the World Cup in the job has its France at 23; outside it, 21; yours as you are');
  // the save: read back exactly; an older job (no world) gets a fresh one, the same every time; a broken one cleaned
  const sv = JSON.parse(JSON.stringify(hc)), back = H.clean(sv);
  ok(canon(back.world) === canon(hc.world), 'the world read back key for key');
  delete sv.world;
  ok(canon(H.clean(sv).world) === canon(H.clean(JSON.parse(JSON.stringify(sv))).world) && canon(H.clean(sv).world) === canon(H.worldNew(hc)), 'a job saved before Stage 6b: its rivals where the game rates them, its academies from the seed, the same every load');
  sv.world = { dr:{ FRA:'x', IRE:null, WAL:-99, NZL:99, SCO:1.23456, ENG:2, ZZZ:1 }, ac:{ FRA:7, IRE:2, SCO:'2', ZZZ:1 } };
  const cw = H.clean(sv).world;
  ok(canon(cw.dr) === canon({ NZL:2, SCO:1.235, WAL:-2 }) && cw.ac.IRE === 2 && cw.ac.FRA === H.worldNew(hc).ac.FRA && cw.ac.SCO === H.worldNew(hc).ac.SCO && !('ZZZ' in cw.ac) && !('ENG' in cw.ac),
    `a broken world cleaned: junk dropped, NZL held to its 25, Wales at its floor, your own nation and an unknown one out (${canon(cw)})`);
  for (const w of [1, 'x', [], { dr:[], ac:'x' }]) ok(canon(H.clean({ ...sv, world:w }).world) === canon(H.worldNew(hc)), 'a world that is not one: a fresh one: ' + JSON.stringify(w));
  const cl = { ...JSON.parse(JSON.stringify(hc)), stage:'close', report:{ year:1, retired:[], academy:[], world:[{ id:'FRA', k:'up', v:90 }, { id:'FRA', k:'up', v:'90' }, { id:'ENG', k:'down', v:80 }, { id:'IRE', k:'crop' }, { id:'IRE', k:'boom' }, null] } };
  ok(canon(H.clean(cl).report.world) === canon([{ id:'FRA', k:'up', v:90 }, { id:'IRE', k:'crop' }]), 'the close season\'s lines read back, broken ones dropped (your own nation never a rival)');
  // (23 Dec 2026, the review of Stage 6b) a kind every object has by inheritance got through and showed its code on the close season screen
  const inh = H.clean({ ...cl, report:{ ...cl.report, world:['toString', 'constructor', '__proto__', 'hasOwnProperty'].map(k => ({ id:'FRA', k, v:84 })) } }).report.world;
  ok(!inh.length, `toString, constructor, __proto__ and hasOwnProperty are no kind of line (${inh.map(l => l.k).join(', ') || 'none kept'})`);
  // realSide (src/results.js) still leaves a Head Coach side alone and gives a rival its week's form on top of its drift
  const R = T.real, src = read('src/results.js');
  ok(/function realSide\(t\) \{\n\s*const d = t && typeof t === 'object' && !t\.hc \?/.test(src), 'realSide still skips t.hc');
  R.set(JSON.parse(read('tools/fixtures/results-game/results.json')), '2026-11-17');
  const hc2 = H.create({ nat:'FRA', cat:'men', seed:2 }); hc2.world.dr = { ENG:1 };
  const eng = H.rival(hc2, H.nations('men').find(t => t.id === 'ENG'), 'men'), mine = { ...eng, hc:true };
  ok(X.rateOf(eng) === 21 && X.rateOf(R.side(eng)) === 22.5 && R.side(mine) === mine, `a rival England drifted to 21 plays its week's +1.5 on top (${X.rateOf(R.side(eng))}); a Head Coach side (hc) none`);
  R.set(null);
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
  // the key comparison: a new job as saved has exactly these keys, its players and its talk theirs, so a field added without a default
  // in cleanCoach and hcManClean is noticed here (Stage 3 added the job's talk and each player's sp, sw, dl, dc and t, Stage 4 his rs)
  H.set(null); H.start({ nat:'FRA', cat:'women', seed:3 }); X.save();
  const sj = JSON.parse(memory['tryline.v1']).coach, list = o => Object.keys(o || {}).sort().join();
  const JOB = 'cat,cup,history,layer,live,nat,nid,pool,pref,report,season,seed,sheet,skip,squad,stage,talk,target,tests,totals,trophies,win,world,year,youth';   // youth: Stage 6a's Under-20s; world: Stage 6b's rivals
  const MAN = 'age,alt,caps,dc,dl,fit,form,id,knock,pk,pos,pot,rs,rt,s,sk,sp,st,sw,t', TALK = 'id,last,run,v';   // run: results running, for a full time worth talking about (the owner, 25 Dec 2026)
    // rs: Stage 4's starts in a row (tools/coach-model.mjs); pk and rt: Stage 6a's peak age and warning (tools/coach-youth.mjs)
  ok(list(sj) === JOB, 'the job as saved has exactly its keys: ' + list(sj));
  ok(sj.pool.every(m => list(m) === MAN), 'each player as saved has exactly his keys: ' + list(sj.pool[0]));
  // an Under-20's keys: his and pz, exactly (the review of Stage 6a: a first alternative here came out as MAN itself, so one saved without
  // pz passed); the check itself refuses a list without pz and one with a key too many
  const KID = [...MAN.split(','), 'pz'].sort().join(), { pz:_pz, ...nopz } = sj.youth[0];
  ok(list(nopz) !== KID && list({ ...sj.youth[0], extra:1 }) !== KID && list(sj.youth[0]) === KID, 'the Under-20s\' key check refuses one without pz or with a key too many');
  ok(sj.youth.length === H.HC.u20.start && sj.youth.every(m => list(m) === KID), 'and each of the Under-20s his, with pz: ' + list(sj.youth[0]));
  ok(list(sj.talk) === TALK && canon(sj.talk) === canon({ v:0, last:null, id:null, run:0 }), 'and the talk: ' + list(sj.talk));
  ok(list(sj.world) === 'ac,dr' && canon(sj.world.dr) === '{}' && Object.keys(sj.world.ac).length === H.rivals(sj).length, 'and the world: every rival\'s academy, nobody drifted yet');
  const back = H.clean(JSON.parse(JSON.stringify(sj)));
  ok(list(back) === JOB && back.pool.every(m => list(m) === MAN) && list(back.talk) === TALK && back.youth.every(m => list(m) === KID), 'and they come back through clean, the same keys');
  H.end();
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
  const files = JSON.parse(read('src/manifest.json')).filter(f => !/^coach|^club(-call|-money|-market|-works|-ground-art|-history|-ask|-pairs|-mood|-sponsors|-events|-scout|-moves|-news|-train)?\.js$|^squad-face\.js$|^page-help\.js$|^ui-|^boot\.js$|^lang/.test(f));   // club.js: club mode's job, Head Coach's own family (Club 2); club-call.js: its Call and both jobs (Club 3); club-money.js: its money (Club 4); club-train.js: the session before its next game, a nation's too (26 Dec 2026); club-market.js: its transfer market (Club 5); club-history.js: its records; club-ask.js: its questions; club-pairs.js: its partnerships; club-scout.js, club-moves.js and club-news.js: the other clubs' players, their moves and the news (27 Dec 2026); squad-face.js: its players' photos (25 Dec 2026); page-help.js: what the ? of its pages says, drawn by them as the ui- files are (26 Dec 2026)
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
  const nation = () => { $('b-manage').click(); $('mg-nation').click(); };   // (Club 2, 22 Dec 2026) Manage opens its choice, Coach a Club or Coach a Nation: tools/club-season.mjs
  ok(opens(nation, 's-coach-new') && U.draft() && U.draft().nat && /data-n="/.test($('hk-nations').innerHTML), 'and Coach a Nation opens New: the category and the nations, one already picked (no Player | Head Coach choice: Head Coach is Manage\'s alone)');
  D.goHome();
  U.start({ nat:'IRE', cat:'men', seed:4 }); D.goHome();
  ok(/^Continue · /.test($('manage-note').textContent) && $('manage-note').textContent === 'Continue · ' + U.fix(U.get()) && String($('b-manage').dataset.saidLabel).startsWith('Manage, Continue · ') && $('career-note').hidden && $('b-career').dataset.saidLabel === 'Career', 'a job alone: Manage\'s note is the job\'s, Career has none: ' + $('manage-note').textContent);
  ok(step(nation) === 's-coach' && $('hk-title').textContent === 'Squad Day', 'and Coach a Nation opens the job\'s page, on Squad Day');
  clear(); ok(opens(() => $('b-career').click(), 's-career-new') && drew() === '', 'Career with a job and no career: New Player, the job left alone');
  const cr = C.create({ name:'Sam', pos:'B', num:5, club:X.CLUBS[0] }); C.set(cr); st.last = 'coach'; D.goHome();
  ok(/^Continue · /.test($('career-note').textContent) && $('career-note').textContent !== $('manage-note').textContent && $('manage-note').textContent === 'Continue · ' + U.fix(U.get()), 'both saved: each its own note, whichever was played last');
  D.goHome(); clear(); ok(opens(() => $('b-career').click(), 's-career') && drew() === '', 'both saved: Career opens the career\'s hub');
  D.goHome(); ok(step(nation) === 's-coach', 'and Coach a Nation the job\'s');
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
  const one = [...U.sel()][0]; U.squadTap(one); ok(U.sel().size === U.HC.squad - 1 && $('hq-go').disabled, 'one out: 11, Announce Squad off'); ok($('hq-line').textContent === 'Ireland · 11 of 12 picked · Pick 1 More', 'and why, by the count: ' + $('hq-line').textContent); U.squadTap(one);
  { const extra = U.get().pool.find(m => !U.sel().has(m.id)); U.squadTap(extra.id); ok($('hq-go').disabled && $('hq-line').textContent === 'Ireland · 13 of 12 picked · Take 1 Out', 'one too many: ' + $('hq-line').textContent); U.squadTap(extra.id); }
  ok(step(() => $('hq-go').click()) === 's-coach' && U.get().stage === 'tests' && /^Round 1/.test($('hk-title').textContent), 'announced: the nation\'s page, Round 1');
  const hc = U.get(), xi0 = U.sheet(hc).xi.slice(); hc.pool.find(m => m.id === xi0[2]).knock = true; hc.sheet = null;
  ok(step(() => U.sheetOpen()) === 's-coach-sheet' && !U.sheet(hc).xi.includes(xi0[2]) && new RegExp(`class="hz-pl hz-onb knock[^"]*" data-id="${xi0[2]}"[^>]*aria-label="[^"]*A Knock misses the next Test\\.`).test($('hz-blist').innerHTML), 'the team sheet (the match-day sheet since 22 Dec 2026): a first choice with a knock left out by Pick For Me, on the bench hatched and named unavailable');
  st.last = null;
  ok(step(() => U.simGo()) === 's-coach-result' && /hr-sc/.test($('hr-score').innerHTML) && st.last === 'coach', 'Sim: the result card, the job played last');
  ok(step(() => $('hr-go').click()) === 's-coach', 'Next: the hub');
  U.setLast({ kind:'champ', label:'Round 3 of 5', home:true, us:20, them:10, ut:3, tt:1, opp:'France', sim:false, pom:null, news:[] });
  ok(step(() => U.afterMatch()) === 's-coach-result' && $('hr-title').textContent === 'Won', 'back from a played Test: its result card');
  U.setLast(null); ok(step(() => U.afterMatch()) === 's-coach', 'back from a Test quit: the hub');
  st.kids = true; st.diff = 0; U.end(); U.start({ nat:'IRE', cat:'men', seed:4 }); U.squadOpen('pick');
  ok($('hq-auto').hidden && /disabled/.test($('hq-cols').innerHTML), 'Kids: Squad Day shows Pick For Me\'s 12, nothing to change');
  $('hq-go').click(); U.sheetOpen(); ok($('hz-auto').hidden && ($('hz-pitch').innerHTML.match(/class="hz-pl /g) || []).length === 7 && ($('hz-blist').innerHTML.match(/class="hz-pl /g) || []).length === 5 && !/aria-pressed/.test($('hz-pitch').innerHTML + $('hz-blist').innerHTML) && !/hz-fit f[123]/.test($('hz-pitch').innerHTML + $('hz-blist').innerHTML), 'Kids: the team sheet as Pick For Me made it, the seven and the bench all Fresh, nothing to pick up');
  st.kids = false; st.diff = 1; U.end(); st.last = null; D.goHome();
}

// 9a. the national job: no money anywhere (the owner, 2026-12-20: "squad management rather than financial transfer"), no union's crest or flag, no
// professional name: every phrase Head Coach says (K_, T_, TN_ and the press's lines in its files, and its screens in index.html), and
// the job as saved after four years
{
  const MONEY = /\b(money|cash|fees?|wages?|salar(y|ies)|budgets?|transfers?|contracts?|sponsors?|sponsorship|pay|paid|prices?|buy|sell|sold|bought|coins?|funds?|bonus(es)?|deals?)\b|[£$€¥]\s*\d/i;
  const html = read('index.html'), screens = [...html.matchAll(/<section class="screen" id="s-coach[\s\S]*?<\/section>/g)].map(m => m[0]).join('\n');
  const src = ['src/coach.js', 'src/coach-squad.js', 'src/ui-coach.js', 'src/club-call.js', 'src/ui-club-call.js'].map(read).join('\n');   // the last two: what both jobs share (Club 3), no money there either
  const said = [...src.matchAll(/\b(?:K_|T_|TN_)\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map(m => m[2].replace(/##.*/, ''));
  const shown = screens.replace(/<[^>]*>/g, ' ');
  ok(said.length >= 60 && screens.includes('s-coach-sheet'), `Head Coach's phrases (${said.length}) and its screens read`);
  ok(!said.some(p => MONEY.test(p)) && !MONEY.test(shown), `no money in anything Head Coach says${said.filter(p => MONEY.test(p)).map(p => ': ' + p).join('')}`);
  const keys = new Set(); (function walk(v) { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (!Array.isArray(v)) keys.add(k); walk(x); } })(cycleSave);
  ok(cycleSave && keys.size > 20 && ![...keys].some(k => MONEY.test(k.replace(/([a-z])([A-Z])/g, '$1 $2'))), 'no money in the job as saved: ' + [...keys].filter(k => k.length > 2).slice(0, 30).join(' '));
  ok(!/[\u{1F1E6}-\u{1F1FF}\u{1F3F4}]/u.test(src + screens) && !/\b(flag|crest|emblem|badge)s?\b/i.test(said.join('\n') + shown), 'no flag or crest in Head Coach\'s screens or words');
  ok(!/\u2014/.test(screens) && !/Six Nations|Rugby Championship|Pacific Nations|Autumn Nations|Lions|Sevens Series|World Series/i.test(said.join('\n') + shown), 'no em dash and no professional competition\'s name on its screens');
}

// 9b. club mode (Club 4): its money words allowed (money, wages, contract, ticket, prize money, ad boards, in the red, and since the owner asked
// to sign them, 25 Dec 2026, sponsors and their Win Bonus, all in the made-up coin, Ovals through the
// one formatter), never a word that sells it or rewards it, never a real currency or an amount written into a phrase, never a flag, crest,
// professional competition or em dash; every phrase of club*.js, ui-club*.js and the season playing on by itself (ui-coach-run.js), the s-club screens and the club as saved. Then the
// structure: club files never touch the store's purchase (storeHas only in clubOpen), the store never reads the club's money, no advert
// code anywhere in the game or the app, and the ad boards' names invented (not a real brand, a sponsor, a club, a league or a place)
{
  const BANNED = /\b(purchases?|purchased|buy|buying|bought|in-app|app store|real money|top(ped)? up|coins?|gems?|credits?|premium|rewards?|rewarded|unlock(s|ed)?|watch an ad|adverts?|advertisements?|(?<!^Win )bonus(es)?|pounds?|dollars?|euros?|yen|pesos?|rand|cents?|pence|quid)\b|[£$€¥₩₹]|\d\s*(k|m)\b/i;
  const html = read('index.html'), screens = [...html.matchAll(/<section class="screen(?: has-bar)?" id="s-(?:club|manage|coach-run)[\s\S]*?<\/section>/g)].map(m => m[0]).join('\n');
  const files = fs.readdirSync(new URL('../src/', import.meta.url)).filter(f => (/^(ui-)?club[a-z-]*\.js$/.test(f) && f !== 'clubs-local.js') || f === 'ui-coach-run.js');
  const src = files.map(f => read('src/' + f)).join('\n');
  const said = [...src.matchAll(/\b(?:K_|T_|TN_)\(\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map(m => m[2].replace(/##.*/, ''));
  const shown = screens.replace(/<[^>]*>/g, ' ');
  ok(files.includes('club-money.js') && files.includes('club-boards.js') && said.length >= 90 && /s-club-money/.test(screens), `club mode's phrases (${said.length}) in ${files.join(', ')} and its screens read`);
  ok(said.some(p => /Ovals/.test(p)) && said.some(p => /^Wages$/.test(p)) && said.some(p => /Stay Out of the Red/.test(p)), 'its money words are there (Ovals, Wages, Stay Out of the Red)');
  ok(!said.some(p => BANNED.test(p)) && !BANNED.test(shown), `nothing that sells, rewards or prices it in real money${said.filter(p => BANNED.test(p)).map(p => ': ' + p).join('')}`);
  const coin = said.filter(p => /Ovals/.test(p));
  ok(coin.length === 1 && /clubMoney = n => T_\('\{0\} Ovals##the club money', clubMoneyNum\(n\)\)/.test(src), `one formatter writes the coin (clubMoney): ${coin.join(' | ')}`);
  ok(!/[\u{1F1E6}-\u{1F1FF}\u{1F3F4}]/u.test(src + screens) && !/\b(flag|crest|emblem|badge)s?\b/i.test(said.join('\n') + shown) && !/\bADM\b/.test(said.join('\n') + shown), 'no flag, crest or ADM in club mode\'s screens or words');
  ok(!/\u2014/.test(src + screens) && !/Premiership|Top 14|Pro D2|United Rugby|Super Rugby|Champions Cup|Challenge Cup|Currie Cup|League One|Six Nations|Gallagher|Heineken|Investec/i.test(said.join('\n') + shown), 'no em dash and no professional competition\'s or sponsor\'s name');
  // the club as saved: money's keys allowed, nothing a purchase would leave
  const C = T.club, st = D.settings(), was = [st.kids, st.diff];
  st.kids = false; st.diff = 1; C.job = null; C.start({ union:'ENG', county:'SUR', seed:31, id:C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), 31)[0] }); C.mode = true;
  for (let g = 0; g < 60 && C.job.stage === 'tests'; g++) H.sim();
  C.advance(); X.save();
  const saved = JSON.parse(memory['tryline.v1']).club, keys = new Set();
  (function walk(v) { if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (!Array.isArray(v)) keys.add(k); walk(x); } })(saved);
  ok(saved && ['funds', 'ledger', 'last', 'c', 'w', 'jn'].every(k => keys.has(k)) && ![...keys].some(k => /owned|store|price|receipt|product|premium|coins?|gems|credits/i.test(k)), 'the club as saved: its money (funds, ledger, last, each contract) and nothing of the store\'s: ' + [...keys].filter(k => k.length > 1).slice(0, 40).join(' '));
  C.job = null; C.mode = false; st.kids = was[0]; st.diff = was[1];
  // the structure
  const STORE = /\b(storeGrant|storeRevoke|priceString|storePricesLoad)\b|store\.owned|'tryline\.full'|tryline\.fan\./;
  ok(!STORE.test(src), `club files never grant, revoke or price anything in the store${(src.match(STORE) || [''])[0] ? ': ' + src.match(STORE)[0] : ''}`);
  const has = f => [...read('src/' + f).matchAll(/storeHas\(([^)]*)\)/g)].map(m => m[1]), where = files.filter(f => has(f).length), open = /const clubOpen = \(\) => [^\n]*storeHas\('coach'\)/.test(src);
  ok(open && where.join() === 'club-call.js,club.js' && where.flatMap(has).every(x => x === "'coach'") && where.flatMap(has).length === 3, `the store is asked one thing in club files, whether the Full Game is owned: clubOpen(), and twice for the nation held beside the club (Club 3); never by the money or a screen (${where.map(f => f + ' ' + has(f).length).join(', ')})`);
  const shop = read('src/store.js') + read('src/ui-store.js');
  ok(!/\b(clubMoney\w*|clubFunds|clubLedger\w*|clubBill|clubWage\w*|funds|ledger|CLUBM|CLUB_LEDGER\w*)\b/.test(shop), 'the store (store.js, ui-store.js) never reads a club\'s money (its free six games, storeClubFree, read the season\'s games alone)');
  const ADS = /\b(admob|googlemobileads|GADMobileAds|interstitial|rewarded ?(video|ad)s?|applovin|unityads|ironsource|adcolony|chartboost|vungle|appodeal|AdMob|AppLovin)\b/i;
  const walkDir = (dir, out = []) => { if (!fs.existsSync(dir)) return out; for (const e of fs.readdirSync(dir, { withFileTypes:true })) { if (/^(node_modules|\.git|Pods|build|DerivedData|www|dist|\.gradle)$/.test(e.name)) continue; const p = dir + '/' + e.name; if (e.isDirectory()) walkDir(p, out); else if (/\.(js|mjs|cjs|ts|html|json|swift|m|h|plist|gradle|kt|java|xml)$/.test(e.name) && fs.statSync(p).size < 2e6) out.push(p); } return out; };
  const { fileURLToPath } = await import('node:url'), game = fileURLToPath(new URL('../', import.meta.url)), app = fileURLToPath(new URL('../../app/', import.meta.url));
  const ads = [...walkDir(game + 'src'), game + 'index.html', ...walkDir(app)].filter(f => !/tools\/coach\.mjs$/.test(f) && ADS.test(fs.readFileSync(f, 'utf8')));
  ok(!ads.length, `no advert code (ad SDK, rewarded or interstitial) in the game or the app${ads.length ? ': ' + ads.slice(0, 5).join(', ') : ''}`);
  // the ad boards: invented. Against the sponsors' names Head Coach refuses (HC_NAME_SPONSOR), the professional sides' marks (tools/teams.mjs
  // MARKS), real brands a phone game could meet, every club, league and ground the game has, and the name check (nameOk)
  const B = C.BOARDS, words = n => n.toLowerCase().split(/[^a-z]+/).filter(Boolean), brand = n => words(n)[0];
  const MARKS = /\b(leinster|munster|ulster|connacht|saracens|harlequins|tigers|saints|sharks|bears|chiefs|blues|crusaders|hurricanes|highlanders|steelers|wild knights|spears|sungoliath|verblitz|bluerevs|blue revs|eagles|warriors|ospreys|scarlets|dragons|benetton|zebre|falcons|red bulls|brumbies|waratahs|reds|force|rebels|stormers|bulls|lions|cheetahs|pumas|stade|racing|rugby|rfc|club|toyota|kubota|panasonic|suntory|kobelco|canon|yamaha|chieftains|hawks|watsonians?|heriots?|hutchesons|aloysians|gha|marr|accies|academicals?)\b/i;
  const REAL = 'tesco sainsbury asda aldi lidl waitrose morrisons iceland boots greggs costa starbucks nero pret mcdonald kfc subway nandos domino pizza hut cadbury nestle mars heinz kellogg walkers coca cola pepsi fanta sprite red bull lucozade gatorade powerade heineken guinness carling stella budweiser carlsberg peroni corona amstel brewdog fosters nike adidas puma umbro reebok asics mizuno canterbury gilbert kukri macron castore under armour new balance vodafone o2 ee bt sky virgin talktalk three apple google amazon samsung microsoft sony nintendo emirates qatar etihad heathrow natwest barclays lloyds hsbc santander halifax nationwide aviva prudential zurich allianz axa mastercard visa paypal investec gallagher dhl fedex ups ikea argos currys halfords screwfix toolstation wickes homebase dulux crown farrow ball b&q jewson travis perkins howdens magnet wren selco kwik fit ford audi bmw mercedes toyota honda nissan land rover jaguar vauxhall peugeot renault citroen volkswagen volvo kia hyundai mazda skoda seat shell bp esso texaco gulf jet dunelm next primark marks spencer john lewis debenhams clarks schuh kurt geiger hotter dr martens ecco rymans paperchase whsmith smiths pets home jollyes'.split(' ');
  const real = new Set(REAL.filter(w => w.length > 2));
  const X2 = T.teams, places = new Set();
  for (const t of X2.ALL_TEAMS) for (const k of ['name', 'short', 'full', 'league', 'ground']) if (typeof t[k] === 'string') for (const w of words(t[k])) if (w.length > 3) places.add(w);
  const grounds = T.grounds && T.grounds.GROUNDS ? T.grounds.GROUNDS : [];
  for (const g of Array.isArray(grounds) ? grounds : Object.values(grounds)) for (const v of Object.values(g || {})) if (typeof v === 'string') for (const w of words(v)) if (w.length > 3) places.add(w);
  const sponsor = new Set(String(H.SPONSOR || '').split(/\s+/).filter(Boolean));
  const bad = B.filter(n => MARKS.test(n) || sponsor.has(brand(n)) || words(n).some(w => sponsor.has(w)) || real.has(brand(n)) || places.has(brand(n)) || !T.names.ok(n) || !/^[A-Z][a-z]+( [A-Z][a-z]+)+$/.test(n));
  ok(B.length === 24 && new Set(B.map(brand)).size === B.length && !bad.length, `24 ad boards, each its own invented name, none a real brand, sponsor, club, league, ground or refused word${bad.length ? ': ' + bad.join(', ') : ''} (checked against ${places.size} words of the game's clubs and grounds and ${real.size} real brands)`);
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
  ok(H.pickKicker(xi) === xi[5] && H.kickers(xi)[0].m === xi[5] && H.kickers(xi)[0].v === H.shown(H.pts(H.manAbility(xi[5], 6, 'kicking'))), 'Pick For Me\'s kicker and the kickers\' order by Kicking as he kicks today: a Spent fly-half after a fresh centre');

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
  for (const id of H.sheet(H.get()).xi) H.man(H.get(), id).rs = 4;   // (22 Dec 2026) Spent comes from a run of starts now: the seven on their 5th running
  H.HC.knock = 1; H.sim(); H.HC.knock = knock0;
  const j = H.get(), s3 = H.sheet(j); H.swapMen(s3.xi[1], s3.xi[2]); H.captain(H.sheet(j).xi.find(id => id !== H.sheet(j).c));   // a seven of your own (a captain alone leaves Pick For Me's since 22 Dec 2026)
  ok(j.pool.some(m => m.knock) && j.pool.some(m => m.fit > 1) && j.sheet, 'a grown-up\'s Test: knocks, Spent men and a sheet picked by hand');
  st.kids = true; st.diff = 0; H.hub();
  ok(!j.pool.some(m => m.knock || m.fit > 1) && !j.sheet && canon(H.sheet(j)) === canon(H.pickForMe(j)), 'Kids switched on: at the hub every knock served, nobody past Tired (nobody Tired at all since the match-day sheet), and the sheet Pick For Me\'s');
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
  ok(!$('b-manage').classList.contains('locked') && !$('b-career').classList.contains('locked') && /^Continue · /.test($('manage-note').textContent), 'a locked job: Manage free (Coach a Club is, Club 2), its note kept; Career free (no career: a free first season)');
  $('b-manage').click();
  ok($('mg-nation').classList.contains('locked') && !$('mg-club').classList.contains('locked'), 'Manage\'s choice: Coach a Nation locked, Coach a Club free (a new club is)');
  $('mg-nation').click();
  ok(!$('m-store').hidden && S.ui().feature === 'coach' && !$('s-manage').hidden, 'Coach a Nation opens the Unlock card over Manage\'s choice, the job kept');
  S.close(); $('cn-mine').innerHTML = '';
  $('b-career').click(); ok($('m-store').hidden && !!$('cn-mine').innerHTML && !!T.career.draft(), 'and Career opens New Player, its first season free');
  D.goHome(); H.end();
  const cr = T.career.create({ name:'Sam', pos:'B', num:5, club:X.CLUBS[0] }); cr.year = 2; T.career.set(cr); D.goHome();
  ok($('b-career').classList.contains('locked') && !$('b-manage').classList.contains('locked'), 'a locked career: Career locked, Manage free (a new job is)');
  $('b-career').click(); ok(!$('m-store').hidden && S.ui().feature === 'career', 'Career opens the Unlock card'); S.close();
  $('hk-nations').innerHTML = '';
  $('b-manage').click(); $('mg-nation').click(); ok($('m-store').hidden && !!$('hk-nations').innerHTML && !!T.coach.draft(), 'and Coach a Nation opens New, a free first Championship');
  D.goHome();
  T.career.set(null); H.start({ nat:'WAL', cat:'men', seed:9 }); H.announce(); while (H.get().stage === 'tests') H.sim();
  H.hub(); $('hv-go').click();
  ok(!$('m-store').hidden && S.ui().feature === 'coach' && $('st-back').textContent === 'Back to Head Coach' && $('st-msg').textContent === 'Your job is saved.', `Continue after year 1's Championship: the Unlock card, ${$('st-back').textContent}`);
  S.close(); ok(!$('s-coach-end').hidden, 'and closed, back on the window\'s end');
  S.setTier(null); H.end();
  st.kids = was[0]; st.diff = was[1]; st.last = null; D.goHome();
}

// 12. Head Coach v2, Stage 1 (21 Dec 2026, the owner: "when I press on a player I should see his ratings breakdown and special skills"):
//     a man's rating as five parts that add up to it, today's number and why it differs, his special skills earned and close, his stage;
//     the sheet from Squad Day, the hub's Squad, the shirt picker, the result and the close season, and Back to each; Make Captain; the
//     armband on the captain alone, no C; the Key and the legend; the hub's Overall the seven you picked; the close season's list in the save
{
  const U = T.coach, st = D.settings(), KEYS = H.KEYS, was = [st.kids, st.diff];
  let seed = 20261221; const r = () => ((seed = (seed*16807) % 2147483647) - 1)/2147483646, int = (a, b) => a + Math.floor(r()*(b - a + 1));
  const man = o => ({ id:1, s:'Ashdown', age:25, pos:1, alt:0, sk:[50, 50, 50, 50, 50], pot:0, caps:0, form:0, fit:0, knock:false, st:0, ...o });
  // a. the parts add up: every shirt, ten thousand random men (any skills, any second shirt, any form and fitness), five whole parts, one a
  //    skill, none below nought, biggest first, each with his skill, adding up to his rating there fresh: his Overall at his own shirt
  {
    let n = 0, own = 0; const bad = [];
    for (let i = 0; i < 10000; i++) {
      const pos = int(1, 7), m = man({ id:i + 1, pos, alt:r() < 0.5 ? 0 : int(1, 7), sk:KEYS.map(() => int(1, 99)), form:int(-1, 1), fit:int(0, 2) });
      for (let s = 1; s <= H.HC.xi; s++) {
        const p = U.breakdown(m, s), sum = p.reduce((a, x) => a + x.add, 0), want = H.rating({ ...m, form:0, fit:0 }, s);
        if (p.length !== KEYS.length || new Set(p.map(x => x.k)).size !== KEYS.length || sum !== want || p.some((x, j) => !Number.isInteger(x.add) || x.add < 0 || x.v !== m.sk[KEYS.indexOf(x.k)] || (j && x.add > p[j - 1].add))) { if (bad.length < 6) bad.push(`shirt ${s} ${m.sk} (No. ${pos}): ${p.map(x => x.k + ' ' + x.add).join(', ')} for ${want}`); } else n++;
        if (s === pos && sum === H.overall(m)) own++;
      }
    }
    ok(n === 70000 && !bad.length, `a man's rating as five parts, every shirt for ten thousand random men: whole, none below nought, biggest first, adding up to his rating there (${n} of 70000)${bad.length ? ': ' + bad.join('; ') : ''}`);
    ok(own === 10000, `and at his own shirt to his Overall, as Squad Day shows it (${own} of 10000)`);
    // a skill as shown (the owner, 26 Dec 2026: a player rated 43 read Pace 1 and Kicking 1): on the rating's own 40 to 99, so a player with one
    // skill throughout is rated, at the shirt they play, what each of the five reads; every skill in order, none under 40; and his page says those numbers
    const all = Array.from({ length:99 }, (_, i) => i + 1), flat = all.filter(v => [1, 2, 3, 4, 5, 6, 7].every(s => H.rating(man({ pos:s, sk:[v, v, v, v, v] }), s) === H.shown(v)));
    ok(flat.length === 99 && H.shown(1) === 40 && H.shown(36) === 61 && H.shown(99) === 99 && all.every(v => v === 1 || H.shown(v) >= H.shown(v - 1)), `a skill reads as the rating it would make alone: 1 is 40, 36 is 61, 99 is 99 (${flat.length} of 99)`);
    // the design's worked examples (Head Coach v2 design, its appendix), from the game's own formula
    const fly = U.breakdown(man({ pos:5, sk:[70, 50, 75, 85, 65] })), wing = U.breakdown(man({ pos:7, sk:[88, 60, 62, 55, 70] }));
    ok(fly.map(x => x.k + ' ' + x.add).join() === 'kicking 43,handling 18,pace 11,stamina 9,power 4' && H.overall(man({ pos:5, sk:[70, 50, 75, 85, 65] })) === 85, 'the fly-half 70/50/75/85/65: 85, Kicking 43, Handling 18, Pace 11, Stamina 9, Power 4: ' + fly.map(x => x.k + ' ' + x.add).join(', '));
    ok(wing.map(x => x.k + ' ' + x.add).join() === 'pace 41,stamina 14,kicking 12,power 9,handling 8' && H.overall(man({ pos:7, sk:[88, 60, 62, 55, 70] })) === 84, 'the wing 88/60/62/55/70: 84, Pace 41, Stamina 14, Kicking 12, Power 9, Handling 8: ' + wing.map(x => x.k + ' ' + x.add).join(', '));
    ok([1, 4, 5, 6, 7].map(U.shirtLean).join() === 'power,handling,kicking,handling,pace', 'the skill each shirt leans on: ' + [1, 2, 3, 4, 5, 6, 7].map(U.shirtLean).join(', '));
  }
  // b. today and why: today his rating as he is at that shirt (the team sheet's number), his Overall and the reasons adding up to it, each
  //    reason there only when it moves him (out of position only away from his shirt, form only when he is in or out of it)
  {
    const bad = []; let n = 0, seen = { out:0, form:0, fit:0 };
    for (let i = 0; i < 5000; i++) {
      const pos = int(1, 7), m = man({ id:i + 1, pos, alt:r() < 0.5 ? 0 : int(1, 7), sk:KEYS.map(() => int(20, 99)), form:int(-1, 1), fit:int(0, 2) }), s = r() < 0.5 ? pos : int(1, 7);
      const w = U.reasons(m, s), add = w.parts.reduce((a, p) => a + p.d, 0);
      for (const p of w.parts) seen[p.id]++;
      if (w.today !== H.rating(m, s) || H.overall(m) + add !== w.today || w.parts.some(p => !p.d) || (s === pos && w.parts.some(p => p.id === 'out')) || (!m.form && w.parts.some(p => p.id === 'form')) || (!m.fit && w.parts.some(p => p.id === 'fit'))) { if (bad.length < 5) bad.push(JSON.stringify([m.sk, pos, s, m.form, m.fit, w])); } else n++;
    }
    ok(n === 5000 && seen.out && seen.form && seen.fit, `Today and why, five thousand men: today his rating as the team sheet reads it, his Overall and the reasons adding up to it (${n} of 5000; out of position ${seen.out}, form ${seen.form}, fitness ${seen.fit})${bad.length ? ': ' + bad.join('; ') : ''}`);
  }
  // c. special skills: earned at HC.star in a trait's skill at a shirt it fits that he plays (his own or his second), as a Test's stars
  //    give them; his own shirt's close ones from HC.near, dimmed; nothing else
  {
    const bad = []; let on = 0, off = 0;
    for (let i = 0; i < 5000; i++) {
      const pos = int(1, 7), m = man({ id:i + 1, pos, alt:r() < 0.5 ? 0 : int(1, 7), sk:KEYS.map(() => int(70, 99)) }), got = U.traitsOf(m);
      for (const tr of T.traits.TRAITS) {
        const v = m.sk[KEYS.indexOf(tr.skill)], at = [m.pos, m.alt].find(s => s && tr.shirts.includes(s)), g = got.find(x => x.tr.id === tr.id);
        const want = at && v >= H.HC.star ? 'on' : tr.shirts.includes(pos) && v >= H.HC.near && v < H.HC.star ? 'off' : '';
        if ((g ? (g.on ? 'on' : 'off') : '') !== want || (g && g.v !== v)) { if (bad.length < 5) bad.push(`${tr.id} No. ${pos}/${m.alt} ${tr.skill} ${v}: ${g ? g.on : 'none'}`); }
        else if (want === 'on') on++; else if (want === 'off') off++;
      }
      const xi = Array.from({ length:7 }, (_, s) => s + 1 === pos ? m : null), stars = (H.starsOf(xi).get(pos) || []).sort().join();
      if (stars !== got.filter(x => x.on && x.shirt === pos).map(x => x.tr.id).sort().join()) { if (bad.length < 5) bad.push(`No. ${pos} ${m.sk}: a Test's stars ${stars}`); }
    }
    ok(!bad.length && on > 500 && off > 500, `special skills: earned at ${H.HC.star} at a shirt he plays (${on}), his shirt's close ones from ${H.HC.near} dimmed (${off}), as a Test's stars give them${bad.length ? ': ' + bad.join('; ') : ''}`);
    ok([19, 23, 24, 30, 31, 37].map(a => U.stageOf({ age:a })).join() === 'grow,grow,prime,prime,decline,decline', 'his stage: Growing under 24, Prime 24 to 30, Declining from 31');
  }
  // c3. (21 Dec 2026, the review of Head Coach v2) the sheet and the card agree: a man in the next Test's seven has lit on his sheet, at his
  //     shirt there, exactly the stars his card has (hcStarsOf gives each trait to one man), every starter of 40 jobs; an earned one another
  //     man holds is dimmed with that man's name. The words say what earns each: the centre's Hand-Off Power's, the front row's Engine
  //     Stamina's (the Key said "the skill the shirt needs most", which is Handling at centre). A retired man's sheet never says "None yet."
  {
    st.kids = false; st.diff = 1; T.career.set(null);
    let men = 0, lit = 0, held = 0; const bad = [];
    for (const nat of H.nations('men').slice(0, 8)) for (let sd = 1; sd <= 5; sd++) {
      U.set(null); U.start({ nat:nat.id, cat:'men', seed:sd }); H.announce();
      const sh = H.sheet(U.get()), xi = sh.xi.map(id => H.man(U.get(), id)), stars = H.starsOf(xi);
      xi.forEach((m, i) => {
        men++;
        const got = U.traitsOf(m, xi), on = got.filter(t => t.on && t.shirt === i + 1).map(t => t.tr.id).sort().join(), card = (stars.get(i + 1) || []).slice().sort().join();
        lit += card ? card.split(',').length : 0;
        for (const t of got.filter(x => x.held != null)) { held++; if (!(stars.get(sh.xi.indexOf(t.held) + 1) || []).includes(t.tr.id)) bad.push(`${nat.id}/${sd} No. ${i + 1} ${t.tr.id} held by ${t.held}, not on his card`); }
        if (on !== card) bad.push(`${nat.id}/${sd} No. ${i + 1} ${H.name(m)}: sheet ${on || 'none'}, card ${card || 'none'}`);
      });
    }
    ok(men === 280 && !bad.length && lit > 20, `the sheet's lit special skills are his card's stars: ${men} starters of 40 jobs, ${lit} stars, ${held} held by another man${bad.length ? ': ' + bad.slice(0, 4).join('; ') : ''}`);
    // a seven whose two props both have Power 95: Crunch goes to one of them (hcStarsOf), and the other's sheet dims it with his name
    U.set(null); U.start({ nat:'FRA', cat:'men', seed:1 }); H.announce();
    const s7 = H.sheet(U.get()), p1 = H.man(U.get(), s7.xi[0]), p3 = H.man(U.get(), s7.xi[2]), PW = KEYS.indexOf('power');
    p1.sk[PW] = 96; p3.sk[PW] = 98;
    const st7 = H.starsOf(s7.xi.map(id => H.man(U.get(), id))), hn = [...st7].find(([, ids]) => ids.includes('crunch'))[0], has = H.man(U.get(), s7.xi[hn - 1]), not = has === p1 ? p3 : p1, nShirt = s7.xi.indexOf(not.id) + 1;
    U.manOpen(not.id, { to:'view' }); const c1 = $('hn-card').innerHTML;
    ok(!(st7.get(nShirt) || []).includes('crunch') && /hn-trait off[^]*?Crunch[^]*?has it in this seven/.test(c1) && c1.includes(`${H.name(has)} has it in this seven.`), `the front row's Power at 95 or more: Crunch on No. ${hn}'s card, dimmed on No. ${nShirt}'s sheet, "${H.name(has)} has it in this seven.", and no star for it on his card`);
    U.manOpen(has.id, { to:'view' }); ok(/<li class="hn-trait" [^>]*><span class="cr-trait"><b data-fit>Crunch<\/b>/.test($('hn-card').innerHTML), 'and lit on the sheet of the man whose card has it');
    // the words: what earns each special skill, by its own skill
    const centre = H.man(U.get(), s7.xi[5]); centre.sk[PW] = 70; centre.sk[KEYS.indexOf('handling')] = 97; U.manOpen(centre.id, { to:'view' });
    ok($('hn-card').innerHTML.includes('Hand-Off: earned with Power 97.') && !/Hand-Off<\/b>/.test($('hn-card').innerHTML), 'a centre with Handling 97 and Power 70: "Hand-Off: earned with Power 97." (95 as shown), not lit');
    p1.sk[PW] = 60; p1.sk[KEYS.indexOf('stamina')] = 60; U.manOpen(p1.id, { to:'view' });
    ok($('hn-card').innerHTML.includes('Crunch: earned with Power 97.') && $('hn-card').innerHTML.includes('Engine: earned with Stamina 97.'), 'a loosehead: "Crunch: earned with Power 97." and "Engine: earned with Stamina 97."');
    { const m = p1, sk = m.sk.slice(), dl = m.dl, dc = m.dc; m.sk = [1, 36, 1, 1, 60]; m.dl = [0, 10, 0, 0, -5]; m.dc = [0, 4, 0, 0, 0]; U.manOpen(m.id, { to:'view' });
      const html = $('hn-card').innerHTML, v = [...html.matchAll(/class="hn-v">(\d+)</g)].map(x => +x[1]), d = [...html.matchAll(/class="hn-dl">(.*?)<\/span><b>/g)].map(x => (x[1].match(/aria-label="([^"]+)"/) || [, ''])[1]).filter(Boolean);
      ok(v.slice().sort((a, b) => a - b).join() === '40,40,40,61,76' && d.sort().join() === 'Down 3,Up 6' && /From Your Coaching: \+2\u00a0Power/.test(html), `his page: the five as shown, and last year's changes on the same scale (${v.join(' ')}; ${d.join(', ')}; ${(html.match(/From Your Coaching: [^<]+/) || [''])[0]})`);
      m.sk = sk; m.dl = dl; m.dc = dc; }
    U.keyOpen($('hn-key')); ok($('hk-keylist').innerHTML.includes('Earned with 97 in the skill it needs, in a shirt that has it.') && !/needs most/.test($('hk-keylist').innerHTML), 'the Key: a special skill is "Earned with 97 in the skill it needs, in a shirt that has it."'); U.keyClose();
    // a retired man: a special skill he had is listed, and nothing is said of them when he had none (an empty list is not drawn: the owner, 27 Dec 2026) or an older save never kept them
    const j = JSON.parse(JSON.stringify(U.get())); j.stage = 'close'; j.report = { year:1, retired:[{ s:'Ashdown', age:34, caps:40, pos:2, sk:[60, 60, 60, 60, 60] }, { s:'Corbett', age:33, caps:20, pos:5 }, { s:'Birch', age:34, caps:60, pos:2, sk:[60, 100, 60, 100, 100] }], academy:[] }; U.set(H.clean(j));
    U.manOpen(0, { to:'close', ret:0 }); const r0 = $('hn-card').innerHTML; U.manOpen(0, { to:'close', ret:1 }); const r1 = $('hn-card').innerHTML; U.manOpen(0, { to:'close', ret:2 }); const r2 = $('hn-card').innerHTML;
    ok(![r0, r1].some(r => /None|earned with|Special Skills|hn-tr"/.test(r)) && /How the \d+ Is Made/.test(r0) && /Special Skills/.test(r2) && /hn-trait/.test(r2) && !/earned with/.test(r2), 'a retired man\'s sheet: his special skills, and nothing about them with none earned or when an older save never kept his');
    ok(H.STOPS.star === 'A Special Skill Earned' && H.STOP_LINES.star === '{0} has earned a special skill', 'Skip Ahead\'s stop: "A Special Skill Earned", the words the rest of the game uses');
    U.end();
  }
  // c2. the save (Head Coach v2 adds nothing a save must have): the close season's list keeps a retired man's skills and second shirt for
  //     his sheet; an older save's list (neither) loads as it was; skills that are not five are dropped; the player of the match's id is
  //     on the result card only (never saved)
  {
    st.kids = false; st.diff = 1; T.career.set(null); H.set(null);
    H.start({ nat:'WAL', cat:'men', seed:7 }); H.announce(); while (H.get().stage === 'tests') H.sim(); H.advance(); H.announce(); while (H.get().stage === 'tests') H.sim();
    const old = H.get().pool.slice().sort((x, y) => y.caps - x.caps)[0]; old.age = H.HC.last;   // nobody plays past it (Stage 6a)
    H.advance(); ok(H.get().stage === 'close' && H.get().report.retired.some(x => x.s === H.name(old) && x.sk && x.sk.join() === old.sk.join() && (x.alt || 0) === (old.alt !== old.pos ? old.alt : 0)), 'the close season: a man who retires, his skills and second shirt kept in its list');
    reload('the close season, a retired man\'s skills in its list');
    const j = JSON.parse(JSON.stringify(H.get()));
    j.report.retired = [{ s:'Ashdown', age:33, caps:40, pos:2 }, { s:'Brackley', age:34, caps:12, pos:5, alt:6, sk:[70, 50, 75, 85, 65] }, { s:'Corbett', age:35, caps:3, pos:7, sk:[1, 2] }];
    const c = H.clean(j);
    ok(c && canon(c.report.retired[0]) === canon({ s:'Ashdown', age:33, caps:40, pos:2 }) && canon(c.report.retired[1]) === canon({ s:'Brackley', age:34, caps:12, pos:5, alt:6, sk:[70, 50, 75, 85, 65] }) && canon(c.report.retired[2]) === canon({ s:'Corbett', age:35, caps:3, pos:7 }), 'the save: an older close-season list loads as it was, a new one keeps a man\'s skills and second shirt, skills that are not five dropped');
    H.set(null); H.start({ nat:'WAL', cat:'men', seed:7 }); H.announce(); const card = H.sim(); X.save();
    ok(!/pomId/.test(memory['tryline.v1']) && 'pomId' in card, 'the player of the match\'s id on the result card, not in the save');
    H.end();
  }
  // d. the screens, as far as the stand-in page goes: which screen drew is read from its title, emptied first
  {
    const TITLES = { 's-coach':'hk-title', 's-coach-squad':'hq-title', 's-coach-sheet':'hz-title', 's-coach-result':'hr-title', 's-coach-close':'hy-title', 's-coach-player':'hn-title' };
    const clear = () => { for (const id of Object.values(TITLES)) { $(id).textContent = ''; $(id).innerHTML = ''; } };
    const drew = fn => { clear(); fn(); return Object.keys(TITLES).filter(k => $(TITLES[k]).textContent || $(TITLES[k]).innerHTML).join(); };
    st.kids = false; st.diff = 1; T.career.set(null); U.set(null);
    U.start({ nat:'ENG', cat:'men', seed:5 });
    ok(drew(() => U.squadOpen('pick')) === 's-coach-squad' && /data-tick="\d+" aria-pressed="true"/.test($('hq-cols').innerHTML) && /class="hq-row" data-id="\d+"/.test($('hq-cols').innerHTML), 'Squad Day: each man a row to his sheet and a tick box to pick him');
    ok(($('hq-cols').innerHTML.match(/data-tick=/g) || []).length === U.get().pool.length && ($('hq-cols').innerHTML.match(/data-tick="\d+" aria-pressed="true"/g) || []).length === U.HC.squad, 'a tick box for every man, the 12 ticked');
    const one = [...U.sel()][0], him = H.man(U.get(), one);
    U.squadTap(one); ok(U.sel().size === U.HC.squad - 1 && !U.sel().has(one), 'his tick box: out of the 12 (11)');
    ok(drew(() => U.manOpen(one, { to:'squad' })) === 's-coach-player' && $('hn-title').textContent === H.name(him) && U.sel().size === U.HC.squad - 1, 'a tap on his row: his sheet, the 11 left as they were');
    const card = $('hn-card').innerHTML, parts = U.breakdown(him);
    ok(card.includes(`<b>${H.overall(him)}</b>`) && parts.every(p => card.includes(`<b>+${p.add}</b>`)) && card.includes('How the ' + H.overall(him) + ' Is Made') && /Today \d+/.test(card), `his sheet: his Overall, how it is made (${parts.map(p => p.k + ' ' + p.add).join(', ')}) and Today`);
    ok(/Growing|Prime|Declining/.test(card) && /Special Skills/.test(card) && /Starts This Year/.test(card) && /Years in Squad/.test(card) && /Caps/.test(card), 'his stage, special skills, caps, starts this year and years in the squad');
    ok(drew(() => U.manBack()) === 's-coach-squad' && U.sel().size === U.HC.squad - 1 && !U.sel().has(one), 'Back: Squad Day as it was left, the 11 kept');
    U.squadTap(one); ok(U.sel().size === U.HC.squad && U.sel().has(one), 'his tick box again: back in, 12');
    ok(U.keyOpen(null) && !$('m-hkey').hidden && ($('hk-keylist').innerHTML.match(/<li>/g) || []).length === 6 && ['Captain', 'Goal Kicker', 'Form', 'Special Skill', 'Potential', 'Fitness'].every(w => $('hk-keylist').innerHTML.includes(`<b data-fit>${w}</b>`)), 'the Key from Squad Day: Captain, Goal Kicker, Form, Special Skill, Potential and Fitness, each with what it means');
    ok(U.keyClose() && $('m-hkey').hidden && !U.keyClose(), 'Close: the Key gone');
    ok(H.announce() && U.get().stage === 'tests', 'Announce Squad');
    // the team sheet (the match-day sheet since 22 Dec 2026): the armband on the captain alone, the leaders in the pitch's corner, a player
    // picked up and the tray's buttons to their sheet, Make Captain there; tools/coach-sheet.mjs has the rest
    ok(drew(() => U.sheetOpen()) === 's-coach-sheet', 'the team sheet');
    const grid = () => $('hz-pitch').innerHTML, s0 = H.sheet(U.get());
    const capCard = () => grid().split('<button class="hz-pl').filter(c => c.includes('hk-arm hz-armb'));
    ok(capCard().length === 1 && capCard()[0].includes(`>${H.name(H.man(U.get(), s0.c))}<`) && capCard()[0].includes('>Captain<') && !/data-c=|>C</.test(grid()), 'the Captain armband on the captain\'s card alone, and no C on every card');
    const cardOf = id => grid().split('<button class="hz-pl').find(c => c.includes(`data-id="${id}"`)) || '', boots = () => grid().split('<button class="hz-pl').filter(c => c.includes('class="hz-boot"'));
    ok(!/id="hz-[ck]"/.test(grid() + $('hz-note').innerHTML) && boots().length === 1 && boots()[0] === cardOf(s0.k) && boots()[0].includes(`>${H.name(H.man(U.get(), s0.k))}<`), 'the goal kicker\'s boot on their card alone, and with nobody shown neither leader\'s button is up (29 Dec 2026)');
    const shirt = s0.xi.findIndex(id => id !== s0.c && id !== s0.k) + 1, other = s0.xi[shirt - 1], pressed = k => (new RegExp(`id="hz-${k}" aria-pressed="(true|false)"`).exec($('hz-note').innerHTML) || [])[1];
    U.sheetTap(s0.c); ok(pressed('c') === 'true' && pressed('k') === String(s0.k === s0.c), 'the captain shown: Captain and Goal Kicker in the pitch\'s corner, each a button, Captain pressed'); U.sheetCancel();
    U.sheetTap(s0.k); ok(pressed('k') === 'true' && pressed('c') === String(s0.k === s0.c), 'the kicker shown: Goal Kicker pressed'); U.sheetCancel();
    U.sheetTap(other); ok(pressed('c') === 'false' && pressed('k') === 'false', 'anybody else of the seven: both there, neither pressed');
    const tray = $('hz-tray').innerHTML;
    // (the owner, 25 Dec 2026) the panel beside the pitch shows him alone, the way in staying where it is; until then the tray took their place, with a suggested sub beside him
    ok(!$('hz-tray').hidden && !$('hz-acts').hidden && tray.includes(`data-player="${other}"`) && (tray.match(/data-player="/g) || []).length === 1 && (tray.match(/class="hz-st(?: at)?"/g) || []).length === 6, 'a player shown: him alone in the panel, his rating and five skills, his name a button to his sheet, Watch and Kick Off still there');
    ok(drew(() => U.manOpen(other, { to:'sheet', pick:other })) === 's-coach-player' && /id="hn-cap"/.test($('hn-card').innerHTML), 'the tray\'s name: their sheet, Make Captain on it (in the seven)');
    ok(U.manCaptain() && H.sheet(U.get()).c === other && !/id="hn-cap"/.test($('hn-card').innerHTML) && /hk-arm hn-arm/.test($('hn-card').innerHTML) && !U.manCaptain(), 'Make Captain on the sheet: the armband theirs, the button gone');
    ok(drew(() => U.manBack()) === 's-coach-sheet' && U.sheetState().pick === other && !$('hz-tray').hidden, 'Back: the team sheet with the player still picked up');
    ok(capCard().length === 1 && capCard()[0].includes(`>${H.name(H.man(U.get(), other))}<`), 'and the one armband on the sheet on their card');
    U.sheetCancel();
    const bench = U.get().squad.find(id => !H.sheet(U.get()).xi.includes(id));
    ok(drew(() => U.manOpen(bench, { to:'view' })) === 's-coach-player' && !/id="hn-cap"/.test($('hn-card').innerHTML), 'a man not in the seven: no Make Captain');
    // Rename behind its own button, and the sheet again with the new name
    U.renameShow(true); ok(!$('hn-name').hidden && $('hn-card').hidden, 'Rename: the name fields in place of the sheet');
    $('hn-s').value = 'Brackley'; $('hn-k').value = ''; ok(U.manSave() && $('hn-name').hidden && !$('hn-card').hidden && $('hn-title').textContent === 'Brackley', 'Save Name: back on his sheet, with the new name');
    ok(drew(() => U.manBack()) === 's-coach-squad', 'Back from a man opened from the hub\'s Squad: the squad');
    // the hub's Overall: the seven you picked, as the team sheet's shirt shows it, not the nation's own row
    const hubOvr = () => { U.hub(); return +($('hk-card').innerHTML.match(/class="cr-ovr"[^>]*><b>(\d+)<\/b>/) || [])[1]; };
    const a0 = hubOvr(), side0 = U.sevenSide(U.get()), nat = T.teams.overallOf(T.teams.catSide(H.nation(U.get()), 'men'));
    ok(a0 === T.teams.overallOf(side0) && a0 === T.teams.overallOf(H.sideFor(U.get(), H.ahead(U.get()), H.sheet(U.get()))), `the hub's Overall the seven picked, as the team sheet's shirt shows it: ${a0} (the nation's row: ${nat})`);
    const s1 = H.sheet(U.get()), weak = U.get().squad.map(id => H.man(U.get(), id)).filter(m => !s1.xi.includes(m.id)).sort((x, y) => H.overall(x) - H.overall(y))[0];
    ok(weak && H.swap(weak.pos, weak.id), `a weaker man picked at No. ${weak && weak.pos}`);
    const a1 = hubOvr();
    ok(a1 < a0 && a1 === T.teams.overallOf(U.sevenSide(U.get())), `and the hub's Overall follows him: ${a0} to ${a1}`);
    // the result: your player of the match a button to his sheet, Back to the result
    let card1 = null; for (let i = 0; i < 6 && !(card1 && card1.pomId); i++) { H.auto(); U.simGo(); card1 = H.last(); if (!card1.pomId) { $('hr-go').click(); } }
    ok(card1 && card1.pomId && $('hr-news').innerHTML.includes(`data-player="${card1.pomId}"`), 'the result: your player of the match a button to his sheet');
    ok(drew(() => U.manOpen(card1.pomId, { to:'result' })) === 's-coach-player' && drew(() => U.manBack()) === 's-coach-result', 'his sheet from the result, and Back to the result');
    $('hr-go').click();
    // the close season: a man who retires (his skills kept in the list for his sheet) and the academy's, each to his sheet and Back
    while (U.get().stage === 'tests') H.sim();
    H.advance(); H.announce(); while (U.get().stage === 'tests') H.sim();
    const old = U.get().pool.slice().sort((x, y) => y.caps - x.caps)[0]; old.age = H.HC.last;   // nobody plays past it (Stage 6a)
    H.advance();
    const R = U.get().report, ri = R.retired.findIndex(x => x.s === H.name(old));
    ok(drew(() => U.hub()) === 's-coach-close' && /data-ret="0"/.test($('hy-body').innerHTML) && U.get().youth.every(m => $('hy-prog').innerHTML.includes(`data-player="${m.id}"`)), 'the close season\'s names: each a button to his sheet (the Under-20s under the buttons, Stage 6a)');
    ok(R.world.length >= 1 && (R.world.length === ($('hy-prog').innerHTML.match(/class="hy-news"/g) || []).length) && /hy-rivals/.test($('hy-prog').innerHTML) && !$('hy-prog').hidden, `the close season's rivals (Stage 6b): ${R.world.length} lines above Progress (${$('hy-prog').innerHTML.split('class="hy-list hy-moves"')[0].replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()})`);
    ok(drew(() => U.manOpen(0, { to:'close', ret:ri })) === 's-coach-player' && /Retired/.test($('hn-line').textContent) && $('hn-rename').hidden && $('hn-card').innerHTML.includes(`<b>${H.overall({ ...old, age:35 })}</b>`), `a retired man's sheet: ${$('hn-line').textContent}, his Overall, no Rename`);
    ok(drew(() => U.manBack()) === 's-coach-close', 'Back: the close season');
    const kid = U.get().youth[0];
    ok(drew(() => U.manOpen(kid.id, { to:'close' })) === 's-coach-player' && /Growing/.test($('hn-card').innerHTML) && /hk-pot/.test($('hn-card').innerHTML) && !$('hn-rename').hidden && /Under-20s/.test($('hn-line').textContent), `an Under-20's sheet: Growing, his potential, Under-20s (age ${kid.age})`);
    ok(drew(() => U.manBack()) === 's-coach-close', 'Back: the close season');
    // an older save's retired man (no skills in its list): who he was, no breakdown
    const j = JSON.parse(JSON.stringify(U.get())); j.report.retired = [{ s:'Ashdown', age:33, caps:40, pos:2 }]; U.set(H.clean(j)); ok(drew(() => U.manOpen(0, { to:'close', ret:0 })) === 's-coach-player' && !/How the/.test($('hn-card').innerHTML) && /Retired after 40 caps/.test($('hn-card').innerHTML), 'an older save\'s retired man: who he was, no breakdown');
    // Kids: Pick For Me's 12 shown with their tick boxes off, no Make Captain
    U.end(); st.kids = true; st.diff = 0; U.start({ nat:'IRE', cat:'men', seed:4 }); U.squadOpen('pick');
    const ticks = $('hq-cols').innerHTML.match(/<button class="hq-tick"[^>]*>/g) || [];
    ok(ticks.length === U.get().pool.length && ticks.every(t => / disabled/.test(t)), `Kids: every tick box off (${ticks.length})`);
    const sel0 = U.sel().size; U.squadTap([...U.sel()][0]); ok(U.sel().size === sel0, 'Kids: a tick box picks nobody');
    H.announce(); const s2 = H.sheet(U.get()), notCap = s2.xi.find(id => id !== s2.c);
    U.manOpen(notCap, { to:'view' }); ok(!/id="hn-cap"/.test($('hn-card').innerHTML) && !U.manCaptain(), 'Kids: no Make Captain on a sheet');
    U.end(); st.kids = was[0]; st.diff = was[1]; D.goHome();
  }
  // e. the words: every one of the sheet's and the Key's translated, none of them money or a dash (section 9 reads them all)
  {
    const ui = read('src/ui-coach.js');
    ok(!/>C<\/button>|data-c="/.test(ui) && /K_\('Growing'\)/.test(ui) && /K_\('Prime'\)/.test(ui) && /K_\('Declining'\)/.test(ui) && /T_\('\{0\} \{1\}, needs \{2\}'/.test(ui), 'the sheet\'s words: no C, the stage Growing, Prime or Declining, a close skill "Kicking 92, needs 95"');
    ok(!/\b(his|him|man)\b/i.test([...ui.matchAll(/\b(?:K_|T_|TN_)\(\s*'((?:\\.|[^'])*)'/g)].map(m => m[1].replace(/##.*/, '')).filter(p => /Key|Captain|sheet|skill|young|Made/.test(p)).join('\n')), 'the Key and the sheet in words for a men\'s side and a women\'s alike');
    const LANGS = langs(['fr', 'es', 'it', 'ja']).map(l => read(`src/lang-${l}.js`));
    const mine = ['Make Captain', 'Today {0}', 'How the {0} Is Made', 'Special Skills', '{0} {1}, needs {2}', 'Growing', 'Prime', 'Declining', 'Key', 'Rename', 'Player Sheet: {0}'];
    ok(mine.every(p => LANGS.every(f => f.includes(JSON.stringify(p) + ':'))), 'each of them in French, Spanish, Italian and Japanese (tools/lang.mjs checks every phrase)');
  }
}

// 13. Stage 2 (Head Coach v2, the owner's decisions of 21 Dec 2026): Play and Instant (Sim renamed, no Watch button), the button last
// pressed remembered; Instant seeded per fixture (the same fixture and seven, the same result, the round's other fixtures too); no re-roll:
// a played Test left early (quit) is finished without you from its checkpoint and recorded, and Instant is refused while one is under way;
// the checkpoint at each score and at half time; a Test left when the app closed finished as the game loads and its card shown as Manage
// opens; the new fields in the save, and a save from before them loading as it did; the hub's Skip Ahead and its screens held for a moment
// after they come up (careerTapEarly)
{
  const U = T.coach, st = D.settings(), was = [st.kids, st.diff], M = () => T.M;
  st.kids = false; st.diff = 1;
  const html = read('index.html');
  { const sheet = (html.match(/<section class="screen" id="s-coach-sheet"[\s\S]*?<\/section>/) || [''])[0], acts = (sheet.match(/<div class="hz-acts"[\s\S]*?<\/div>/) || [''])[0], how = (html.match(/<div class="modal[^"]*" id="m-how"[\s\S]*?<\/div>/) || [''])[0], ids = s => [...s.matchAll(/<button[^>]*id="(hz-[a-z]+)"/g)].map(m => m[1]).join();
    ok(/<button[^>]* id="hz-sim"[^>]*>Instant<\/button>/.test(how) && !/>Sim</.test(html) && ids(acts) === 'hz-auto,hz-how,hz-kick' && ids(how) === 'hz-play,hz-watch,hz-sim,hz-howx' && /<button class="mb-back" id="hz-howx" data-back tabindex="-1" aria-hidden="true"><\/button>/.test(how), 'the team sheet: Pick For Me, how it is played, then Kick Off; behind the second a card of Play, Watch and Instant in that order, and the Back nobody sees (29 Dec 2026), no Sim'); }
  // determinism: the same fixture and the same seven, the same Instant, to the byte
  U.end(); U.start({ nat:'FRA', cat:'men', seed:12 }); U.announce();
  const snap = JSON.stringify(U.get()), a = U.sim(), ja = canon(U.get());
  reseed(4242); U.set(JSON.parse(snap)); const b = U.sim(), jb = canon(U.get());
  ok(a && b && canon({ ...a, sides:null }) === canon({ ...b, sides:null }) && ja === jb, `Instant: the same fixture and seven, the same result and the same job, whatever was drawn before (${a.us}-${a.them} both times)`);
  U.set(JSON.parse(snap)); const s0 = U.sheet(U.get()), alt = U.get().squad.find(id => !s0.xi.includes(id) && U.man(U.get(), id).pos === 7) || U.get().squad.find(id => !s0.xi.includes(id));
  const seeds = new Set([1, 2, 3, 4, 5].map(r => U.seedFor(U.get(), 'champ', r)).concat([U.seedFor(U.get(), 'summer', 0), U.seedFor(U.get(), 'world', 0), U.seedFor({ ...U.get(), year:2 }, 'champ', 0), U.seedFor({ ...U.get(), seed:13 }, 'champ', 0)]));
  ok(seeds.size === 9, 'every fixture its own seed: the round, the window, the year and the job each change it');
  ok(alt != null, 'a man from the 12 outside the seven');
  // Play, Watch or Instant: Watch till another is picked, then that one; Kick Off the yellow one and the first focus
  U.set(JSON.parse(snap)); U.sheetOpen();
  ok(U.get().layer === 'watch' && $('hz-how').textContent === 'Watch' && $('hz-kick').classList.contains('primary') && U.first('s-coach-sheet') === $('hz-kick') && U.first('m-how') === $('hz-watch'), 'a job where none was ever picked: Watch, Kick Off the first focus');
  U.sheetLayer('play'); ok(U.get().layer === 'play' && $('hz-how').textContent === 'Play' && U.clean(JSON.parse(JSON.stringify(U.get()))).layer === 'play', 'Play picked: kept, and Play when the save is read back');
  U.set(JSON.parse(snap)); U.sheetOpen(); U.simGo(); $('hr-go').click(); U.sheetOpen();
  ok(U.get().layer === 'instant' && $('hz-how').textContent === 'Instant' && U.first('s-coach-sheet') === $('hz-kick'), 'an Instant game: the button stays on Instant (what it shows: tools/coach-sheet.mjs)');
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
  const LP = U.LAST_PLAY, want = 0.5 + 0.5*(M().halfLen*0.5)/(M().halfLen + LP);
  ok(Math.abs(U.get().live.t - want) < 0.01, `the share played: ${U.get().live.t} (half the second half, its last play counted in the half)`);
  // (21 Dec 2026, the review) a quit in the second half's last play, after the hooter, counted as the whole match gone: nothing more
  // could be scored, so a try being run in was lost. Now the last play is part of the half: what it is worth is left to finish, held at
  // the hooter's share until the half ends (the Codex review of PR 74, below)
  M().clock = M().halfLen + 10; U.liveMark();
  ok(Math.abs(U.get().live.t - (0.5 + 0.5*M().halfLen/(M().halfLen + LP))) < 0.001 && U.get().live.t < 1, `a quit in the last play after the hooter leaves the last play to finish (${U.get().live.t})`);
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
  // half time's checkpoint, in a Test played by the bot. The seed meets a penalty card since 25 Dec 2026 (fewer interceptions, so another match): he kicks to touch
  const card = () => { if (M().phase === 'menu') $('p-touch').click(); };
  U.set(JSON.parse(snap)); reseed(77); U.play();
  let n = 0; while (M().half === 1 && n < 400000) { if (M().phase === 'break') break; card(); bot(0); T.update(T.STEP); n++; }
  ok(M().phase === 'break' && U.get().live.t >= 0.5 && U.get().live.us === M().score[0] && U.get().live.them === M().score[1], `half time: checkpointed (${U.get().live.us}-${U.get().live.them}, ${U.get().live.t})`);
  $('br-go').click(); for (let k = 0; k < 600 && !M().over; k++) { card(); bot(0); T.update(T.STEP); }
  // (21 Dec 2026, the review) a crash with no score for a while lost the time back to the last checkpoint: now each twentieth of the match
  // is checkpointed as it goes, score or not, so the save is never more than that behind
  {
    const L = U.get().live; let worst = 0, marks = 0, was = L.t;
    for (let k = 0; k < 4000 && !M().over && M().phase !== 'break'; k++) {
      card(); bot(0); T.update(T.STEP);
      const saved = JSON.parse(memory['tryline.v1']).coach.live;
      if (saved && saved.t !== was) { marks++; was = saved.t; }
      if (saved && M().half === 2) worst = Math.max(worst, (0.5 + 0.5*Math.min(M().clock, M().halfLen)/(M().halfLen + U.LAST_PLAY)) - saved.t);
    }
    ok(marks >= 3 && worst <= 0.051, `the second half checkpointed as it goes: ${marks} saves, never more than ${Math.round(worst*1000)/1000} of the match behind`);
  }
  // (21 Dec 2026, the review) half time's checkpoint is half the match, whenever the half's last play ended
  ok(U.get().live.t === 0.5 || U.get().live.t > 0.5, `half time is at least half the match gone (${U.get().live.t})`);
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
  // (21 Dec 2026, the review) golden point: a World Cup knockout level at the hooter, left in golden point, was decided by tries then the toss
  // (the share left was nothing). Now golden point's start is checkpointed (t 1, g its share played) and the Test left there is played on
  // to its first score: a try (5) or a kick (3) to one side, never both; nobody scoring is the level knockout as before
  {
    const keep = JSON.stringify(U.get());
    U.end(); U.start({ nat:'NZL', cat:'men', seed:3 }); U.skip(3, { world:true, star:false, captain:false, target:false, youth:false });
    for (let guard = 0; guard < 80; guard++) {
      const j = U.get(), fa = U.ahead(j);
      if (j.stage === 'tests' && fa && fa.kind === 'world' && fa.ko) break;
      if (j.stage === 'squad') U.announce(); else if (j.stage === 'tests') U.sim(); else if (j.stage === 'done') U.advance(); else U.newYear();
    }
    const fk = U.ahead(U.get());
    ok(fk && fk.kind === 'world' && fk.ko, `a World Cup knockout up (${fk && fk.label})`);
    const wc = JSON.stringify(U.get());
    U.play(); M().half = 2; M().clock = M().halfLen + 1; M().hooter = true; M().score = [14, 14]; M().tries = [2, 2]; U.liveTick(); T.arcade.endHalf();
    ok(M().golden && U.get().live.t === 1 && U.get().live.g === 0 && U.get().live.us === 14, `level at the hooter: golden point, checkpointed at its start (t ${U.get().live.t}, g ${U.get().live.g})`);
    const gLen = M().halfLen*0.5;
    M().clock = gLen*0.4; U.liveMark(); ok(Math.abs(U.get().live.g - gLen*0.4/(gLen + U.LAST_PLAY)) < 0.01, `golden point's share played, its last play counted in it (${U.get().live.g})`);
    // (21 Dec 2026, the Codex review of PR 74) golden point's last play: past its hooter g reached 1 and a Test left there had no time
    // left to score in, so a side ahead on tries could quit as the other side attacked and take the tiebreak. Held at the hooter's share
    // until golden point ends, as a half's last play is
    const gs = [0, 20, 44].map(d => { M().clock = gLen + d; U.liveMark(); return U.get().live.g; });
    ok(gs.every(g => g === gs[0]) && gs[0] < 1 && gs[0] > 0.5, `golden point's last play: the same share of it left at its hooter, 20s and 44s past (${gs.join(', ')})`);
    reload('a checkpoint in golden point');
    D.exitMatch(); const gc = U.last();
    ok(gc && gc.left && ((gc.us === 14 && gc.them === 14) || [17, 19].includes(Math.max(gc.us, gc.them)) && Math.min(gc.us, gc.them) === 14), `quit in golden point: played on to its first score (${gc && gc.us}-${gc && gc.them}${gc && gc.by ? ', ' + gc.by : ''})`);
    let won = 0, level = 0, bad = 0, sh = null;
    for (let i = 0; i < 60; i++) {
      const job = JSON.parse(wc); job.seed = 500 + i; U.set(U.clean(job)); sh = sh || U.sheet(U.get());
      const f3 = U.ahead(U.get()); U.get().live = U.clean({ ...U.get(), live:{ kind:f3.kind, round:f3.round, us:14, them:14, ut:2, tt:2, t:1, g:0.2, s:U.sheet(U.get()) } }).live;
      const c = U.resolveLive(); if (!c) { bad++; continue; }
      const d = Math.abs(c.us - c.them); if (c.us === c.them) level++; else if ((d === 3 || d === 5) && Math.min(c.us, c.them) === 14) won++; else bad++;
      if (c.res === 0) bad++;                          // a knockout is never left a draw: level goes through cupDecide
    }
    ok(bad === 0 && won > 30 && level >= 0, `sixty left in golden point: ${won} won by the first score (3 or 5 only), ${level} level to the tiebreak, ${bad} wrong`);
    // (21 Dec 2026, the review of the fix above) golden point's last play is the other side's alone too: level, behind on tries, a quit
    // past its hooter never wins (a score of yours, or the tiebreak); before, it drew both sides' first score
    {
      let wins = 0;
      for (let i = 0; i < 200; i++) {
        const job = JSON.parse(wc); job.seed = 500 + i; U.set(U.clean(job));
        const f3 = U.ahead(U.get()); U.get().live = U.clean({ ...U.get(), live:{ kind:f3.kind, round:f3.round, us:14, them:14, ut:2, tt:3, t:1, g:gs[0], len:gLen*2, s:U.sheet(U.get()) } }).live;
        const c = U.resolveLive(); if (c && c.res > 0) wins++;
      }
      ok(wins === 0, `left level in golden point's last play, behind on tries: ${wins} of 200 won`);
    }
    U.set(JSON.parse(wc)); const f4 = U.ahead(U.get());
    U.get().live = { kind:f4.kind, round:f4.round, us:14, them:14, ut:2, tt:2, t:1, s:U.sheet(U.get()) };
    const old = U.resolveLive(); ok(old && old.left, `a checkpoint from before (no g) left level at full time still resolves (${old.us}-${old.them})`);
    U.set(JSON.parse(keep));
  }
  // (21 Dec 2026, the Codex review of PR 74) a half's last play runs until the ball is dead, up to 45s past its hooter (movement.js), but
  // the checkpoint counted it as 15s: from 15s past the second half's hooter the match was all gone (t 1), so a Test left there had nothing
  // left to score in and a side narrowly ahead could quit as the other attacked and keep the win. Now the share gone stays at the hooter's
  // until the half ends, the last play worth what the game scores in one; and what is left is drawn from the fixture's seed, so quitting
  // again never re-rolls it
  {
    const keep = JSON.stringify(U.get()), LP = U.LAST_PLAY;
    U.set(JSON.parse(snap)); const fq = U.ahead(U.get()), sq = U.sheet(U.get()); U.play();
    const len = M().halfLen;
    M().clock = len + 20; M().hooter = true; U.liveMark();
    const t1 = U.get().live.t;
    ok(t1 < 0.5 && Math.abs(t1 - 0.5*len/(len + LP)) < 0.001, `the first half's last play, 20s past its hooter: ${t1} of the match gone, its last play still to finish`);
    M().half = 2; M().score = [12, 10]; M().tries = [2, 2];
    const ts = [0, 15, 30, 44].map(d => { M().clock = len + d; U.liveMark(); return U.get().live.t; });
    ok(ts.every(t => t === ts[0]) && ts[0] < 1, `the second half's last play: the same share gone at its hooter and 15s, 30s and 44s past (${ts.join(', ')})`);
    const tq = ts[ts.length - 1]; D.exitMatch();
    const quit = seed => { const job = JSON.parse(snap); job.seed = seed; U.set(U.clean(job)); U.get().live = { kind:fq.kind, round:fq.round, us:12, them:10, ut:2, tt:2, t:tq, len, s:sq }; return U.resolveLive(); };
    let won = 0, drew = 0, lost = 0, same = 0;
    const n = 400;
    for (let i = 0; i < n; i++) {
      const c = quit(7000 + i); if (c.res > 0) won++; else if (c.res < 0) lost++; else drew++;
      if (i < 20 && canon({ ...c, sides:null }) === canon({ ...quit(7000 + i), sides:null })) same++;
    }
    ok(same === 20, `no re-roll: the same Test left at the same moment twice, the same result (${same} of 20)`);
    ok(drew + lost >= n*0.07, `quitting 12-10 up, 44s into the last play, never locks the win: ${won} won, ${drew} drawn, ${lost} lost of ${n}`);
    // (21 Dec 2026, the review of the fix above) held at the hooter's share, a quit in the last play gave the side behind a whole last play
    // to come back in, both sides scoring in it. But from the hooter a side ahead with the ball plays for time (closeHalf, movement.js), so
    // played on that Test was all but lost: quitting was the better bet. Now the last play of the half left is the other side's alone; the
    // time before its hooter is shared as ever
    {
      const lq = U.get().live && U.get().live.len || len, behind = (seed, t) => { const job = JSON.parse(snap); job.seed = seed; U.set(U.clean(job)); U.get().live = U.clean({ ...U.get(), live:{ kind:fq.kind, round:fq.round, us:10, them:12, ut:2, tt:2, t, len:lq, s:sq } }).live; return U.resolveLive(); };
      const tally = t => { const r = { w:0, d:0, l:0 }; for (let i = 0; i < 300; i++) { const c = behind(7500 + i, t); r[c.res > 0 ? 'w' : c.res < 0 ? 'l' : 'd']++; } return r; };
      const past = tally(tq), before2 = tally(Math.round((0.5 + 0.5*(lq - 2)/(lq + LP))*1000)/1000);
      ok(past.w === 0 && past.d === 0, `quitting 10-12 down in the last play: never won or drawn (${past.w} won, ${past.d} drawn, ${past.l} lost of 300)`);
      ok(before2.w + before2.d <= 9, `quitting 10-12 down 2s before the hooter: only those 2s to come back in (${before2.w} won, ${before2.d} drawn of 300)`);
      // and against playing on, in Tests played by the bot: at the first moment the computer has the ball 2s before the hooter, at it and
      // 5s past it, 10-12 down, played on to full time and quit from that moment's checkpoint
      const S = { reached:0, playW:0, quitW:0 };
      for (let i = 0; i < 80; i++) for (const d of [-2, 0, 5]) {   // 80 seeds since 25 Dec 2026, 40 before: with fewer interceptions the computer is on the ball then in fewer of them
        { const j0 = JSON.parse(snap); j0.seed = 900 + i; U.set(U.clean(j0)); } reseed(900 + i); U.play();   // each its own fixture seed, so each quit draws its own remainder
        let job = null;
        for (let k = 0; k < 400000 && !M().over && !M().golden; k++) {
          if (M().phase === 'break') { $('br-go').click(); continue; }
          if (M().phase === 'menu' && !$('m-pen').hidden) { ($('p-goal').disabled ? $('p-tap') : $('p-goal')).click(); continue; }
          if (!job && M().half === 2 && (d >= 0) === !!M().hooter && M().clock >= len + d && M().phase === 'play' && M().ball.state === 'held' && M().ball.carrier && M().ball.carrier.team === 1) {
            M().score = [10, 12]; M().tries = [2, 2]; U.liveMark(); job = JSON.stringify(U.get());
          }
          bot(0); T.update(T.STEP);
        }
        if (!job) continue;
        S.reached++; if (M().score[0] > M().score[1]) S.playW++;
        U.set(JSON.parse(job)); const c = U.resolveLive(); if (c.res > 0) S.quitW++;
      }
      ok(S.reached >= 30 && S.quitW <= S.playW, `10-12 down with the computer on the ball at the hooter: quitting won ${S.quitW}, playing on ${S.playW}, of ${S.reached}`);
    }
    // what the last play is worth: Tests played by the bot, each score counted as in a half's last play or before it. A quit there must
    // leave at least the share of the scoring the last plays held, so quitting is never the better bet on average than playing on
    let lp = 0, all = 0;
    for (let i = 0; i < 16; i++) {
      U.set(JSON.parse(snap)); reseed(600 + i); U.play();
      let prev = M().score.slice();
      for (let k = 0; k < 400000 && !M().over && !M().golden; k++) {
        if (M().phase === 'break') { $('br-go').click(); continue; }
        if (M().phase === 'menu' && !$('m-pen').hidden) { ($('p-goal').disabled ? $('p-tap') : $('p-goal')).click(); continue; }
        bot(0); T.update(T.STEP);
        for (const t of [0, 1]) if (M().score[t] !== prev[t]) { all++; if (M().hooter) lp++; }
        prev = M().score.slice();
      }
    }
    const q = lp/all, leftHalf = 2*(1 - ts[0]);
    ok(all > 100 && leftHalf >= 0.9*q, `a half's last play is worth ${Math.round(leftHalf*1000)/1000} of the half as a quit leaves it, the last plays held ${Math.round(q*1000)/1000} of the scoring (${lp} of ${all} scores, 16 Tests, ${len}s halves)`);
    // (22 Dec 2026, the review of Stage 4) a Test left late is judged on all of it: the checkpoint keeps what each man has done so far
    // (pressCredit's count, hcLivePlayed) and the player of the match, form and the tallies read it with the model's time left. Before, they
    // read the time left alone: 28-0 up at the last hooter, nobody or their man was the player of the match
    {
      U.set(JSON.parse(snap)); U.play();
      M().pressStats = { '0-7':{ team:0, n:7, tries:2, tackles:1, goals:0 }, '1-2':{ team:1, n:2, tries:0, tackles:3, goals:0 }, '0-1':{ team:0, n:1, tries:0, tackles:0, goals:0 } };
      U.liveMark();
      const L = U.get().live, kept = U.clean(JSON.parse(JSON.stringify(U.get()))).live;
      ok(canon(L.ps) === canon({ '0-7':[2, 1, 0], '1-2':[0, 3, 0] }) && canon(kept.ps) === canon(L.ps), 'the checkpoint keeps what each man has done so far, as saved and read back: ' + JSON.stringify(L.ps));
      D.exitMatch();
      const jb = JSON.parse(JSON.stringify(U.get())); jb.live = { kind:fq.kind, round:fq.round, us:0, them:0, ut:0, tt:0, t:0.2, ps:{ '0-7':[1, 2, 'x'], '0-9':[1, 0, 0], x:[1, 1, 1], '1-3':[0, 4, 0] } };
      ok(canon(U.clean(jb).live.ps) === canon({ '1-3':[0, 4, 0] }), 'a broken count in a checkpoint dropped, row by row');
      let wing = 0, n = 100;
      for (let i = 0; i < n; i++) {
        const job = JSON.parse(snap); job.seed = 3000 + i; U.set(U.clean(job));
        U.get().live = U.clean({ ...U.get(), live:{ kind:fq.kind, round:fq.round, us:28, them:0, ut:4, tt:0, t:tq, len, s:sq, ps:{ '0-7':[4, 3, 0], '0-5':[0, 2, 4], '1-1':[0, 6, 0] } } }).live;
        const c = U.resolveLive();
        if (c && c.pomId === sq.xi[6]) wing++;
      }
      ok(wing === n, `28-0 up, quit at the last hooter, your wing with four tries before it: the player of the match ${wing} of ${n}`);
    }
    U.set(JSON.parse(keep));
  }
  // the save: the new fields, cleaned; a job from before Stage 2 loads as it did, with the defaults
  // (21 Dec 2026, the review) this read the job in memory and matched the names as text ('live' would pass inside any longer key): now it
  // reads the save itself, whole keys, and the values as saved come back through clean
  X.save();
  const savedJob = JSON.parse(memory['tryline.v1']).coach, keys = Object.keys(savedJob);
  ok(['layer', 'live', 'skip', 'talk'].every(k => keys.includes(k)) && canon(U.clean(JSON.parse(JSON.stringify(savedJob))).skip) === canon(savedJob.skip) && U.clean(JSON.parse(JSON.stringify(savedJob))).layer === savedJob.layer && canon(U.clean(JSON.parse(JSON.stringify(savedJob))).talk) === canon(savedJob.talk), 'the save holds layer, live, skip and talk (Stage 3), as whole keys, and reads them back: ' + keys.sort().join());
  { const manKeys = Object.keys(savedJob.pool[0] || {}); ok(['sp', 'sw', 'dl', 'dc', 't'].every(k => manKeys.includes(k)), 'each man as saved holds sp, sw, dl, dc and t (Stage 3: tools/coach-talks.mjs checks them): ' + manKeys.sort().join()); }
  for (const bad of [1, 'x', [], { kind:'cup', round:0 }, { kind:'champ', round:-1, us:0, them:0, ut:0, tt:0 }, { kind:'champ', round:0, us:'7', them:0, ut:0, tt:0 }]) { const jb2 = JSON.parse(JSON.stringify(U.get())); jb2.live = bad; ok(U.clean(jb2).live === null, 'a broken checkpoint dropped: ' + JSON.stringify(bad)); }
  const okLive = { kind:'champ', round:1, us:5, them:0, ut:1, tt:0, t:2, s:{ xi:[1, 2, 3], c:1, k:2 } }, jl = JSON.parse(JSON.stringify(U.get())); jl.live = okLive;
  ok(canon(U.clean(jl).live) === canon({ kind:'champ', round:1, us:5, them:0, ut:1, tt:0, t:1, s:null }), 'a checkpoint kept, its share held to 1 and a sheet that is not one dropped');
  jl.live = { ...okLive, g:0.3 }; ok(U.clean(jl).live.g === 0.3, 'golden point\'s share kept'); jl.live = { ...okLive, g:'x' }; ok(!('g' in U.clean(jl).live), 'a broken one dropped');
  const pre = JSON.parse(JSON.stringify(U.get())); delete pre.layer; delete pre.live; delete pre.skip;
  const back = U.clean(pre);
  ok(back && back.layer === 'watch' && back.live === null && back.skip.to === 'window' && canon({ ...back, layer:undefined, chose:undefined, live:undefined, skip:undefined }) === canon({ ...U.clean(JSON.parse(JSON.stringify(U.get()))), layer:undefined, chose:undefined, live:undefined, skip:undefined }), 'a job saved before Stage 2 loads with Watch, nothing under way and Skip Ahead\'s defaults, the rest as it was');
  ok(U.clean({ ...pre, layer:'watch' }).layer === 'watch' && U.clean({ ...pre, layer:'instant' }).layer === 'instant' && U.clean({ ...pre, layer:'sim' }).layer === 'watch' && U.clean({ ...pre, chose:undefined, layer:'play' }).layer === 'watch' && U.clean({ ...pre, layer:'play', chose:true }).layer === 'play', 'a saved Watch or Instant stays, and Play where it was chosen; a Play from before the slider (26 Dec 2026: every job said it, chosen or not) and a layer the game never had are Watch');
  // the hub's Skip Ahead, and its screens held for a moment after they come up
  const hold = T.careerLife.hold;
  U.hub(); $('hf-title').ariaLabel = ''; $('hk-skip').fire('click', { detail:1 });
  ok(!$('hf-title').ariaLabel, `just up, a tap on the hub's Skip Ahead does nothing for ${hold}ms`);
  await new Promise(r => setTimeout(r, hold + 30));
  $('hk-skip').fire('click', { detail:1 }); ok($('hf-title').ariaLabel && /data-to="test"/.test($('hf-opts').innerHTML) && /data-to="window"/.test($('hf-opts').innerHTML) && (($('hf-opts').innerHTML.match(/data-to/g)) || []).length === 2, 'then it opens Skip Ahead: Next Test and Automatic, and nothing else');
  const tests0 = U.get().totals.tests;                 // the two are drawn as HTML, so their hold is the browser's (tools/club-deals.mjs)
  U.skipGo('test'); ok(U.get().totals.tests === tests0 + 1 && $('hg-title').ariaLabel, 'Next Test: one Test, its summary');
  $('hg-go').fire('click', { detail:1 }); ok(!!U.skipped(), 'just up, a tap on Continue is held');
  U.hub(); U.skipOpen(); U.skipGo('window'); const one = U.get().totals.tests - tests0; T.seasonRun.all();   // Automatic: a result at a time (src/ui-coach-run.js; tools/season-run.mjs)
  ok(one === 2 && U.get().totals.tests > tests0 + 2 && U.get().stage === 'done', `Automatic: a result at a time, to the window's end (${U.get().totals.tests - tests0 - 1} Tests)`);
  $('hv-go').fire('click', { detail:1 }); ok(U.get().stage === 'done', 'just up, a tap on Continue there is held');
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
    await wait(500);                                     // the hub's own buttons are held for a moment as it comes up (hkHubAt): Pick Squad is tapped after it
    const b = await page.evaluate(() => { const e = document.getElementById('hk-now'); e.scrollIntoView({ block:'nearest' }); const r = e.getBoundingClientRect(); return { l:r.left, t:r.top, w:r.width, h:r.height }; });
    return { ctx, page, errors, b };
  };
  const tap = (page, touch, p) => (touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y));
  const read = page => page.evaluate(() => { const s = window.__tryline.coach.sel(), on = [...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(); return JSON.stringify([s ? [...s].sort((a, b) => a - b) : null, on, window.__tryline.coach.get().stage]); });
  try {
    for (const [w, h, touch] of [[844, 390, true], [667, 375, true], [568, 320, true], [844, 390, false]]) {
      const kind = `${w}x${h} ${touch ? 'touch' : 'mouse'}`;
      let { ctx, page, b } = await open(w, h, touch);   // the dry run: where a man comes up under Pick Squad
      await tap(page, touch, { x:b.l + b.w/2, y:b.t + b.h/2 }); await wait(300);
      const pt = await page.evaluate(b => { for (const sel of ['#hq-cols [data-tick]', '#hq-cols [data-id]']) for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const x = b.l + b.w*(i + 0.5)/9, y = b.t + b.h*(j + 0.5)/5, e = document.elementFromPoint(x, y); if (e && e.closest(sel)) return { x, y, tick:sel.includes('tick') }; } return null; }, b);   // a man's tick box first (Head Coach v2: the rest of his row opens his sheet)
      await ctx.close();
      if (!pt) { console.log(`${kind}: no man comes up under Pick Squad at this size, nothing to tap through`); continue; }
      let errors; ({ ctx, page, errors } = await open(w, h, touch));
      await tap(page, touch, pt); await wait(30); const before = await read(page);
      await wait(70); await tap(page, touch, pt); await wait(250);
      const mid = await read(page), m = JSON.parse(mid);
      ok(mid === before && m[1] === 's-coach-squad' && m[0].length === H.HC.squad, `${kind}: a double tap 100ms apart on Pick Squad, a man's ${pt.tick ? 'tick box' : 'row'} under it, leaves Squad Day's 12 as they were (${m[0] && m[0].length} picked, ${m[1]})`);
      await wait(400); await tap(page, touch, pt); await wait(250);
      const after = JSON.parse(await read(page));
      ok(pt.tick ? after[0] && after[0].length !== H.HC.squad : after[1] === 's-coach-player', `${kind}: the same tap 500ms on counts (${after[0] && after[0].length} picked, ${after[1]})`);
      ok(!errors.length, `${kind}: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    {
      const { ctx, page, errors } = await open(844, 390, false);
      await page.evaluate(() => { const T = window.__tryline; T.home.ring(document.getElementById('hk-now')); });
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
      for (let i = 0; i < 40 && !found; i++) { await page.keyboard.press('Tab'); found = await page.evaluate(() => !!document.activeElement && document.activeElement.matches('#hq-cols [data-tick]')); }
      await page.keyboard.press('Enter'); await wait(150);
      const after = JSON.parse(await read(page));
      ok(before[1] === 's-coach-squad' && before[0].length === H.HC.squad && found && after[0] && after[0].length !== H.HC.squad, `Squad Day: a click inside the hold, then Tab and Enter on a man 1.5s on: Enter counts (Tab reached a man: ${found}; ${before[0] && before[0].length} picked, then ${after[0] && after[0].length})`);
      ok(!errors.length, `Squad Day, the keyboard after a click: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of the keyboard fix) a tap inside the hold was still read as the press of whatever clicked next, if not a key:
    // a controller's B, or a click on a man with neither a pointer nor a key (a screen reader's), was held for good. Now each counts 1.5s on
    for (const [name, act, done] of [["a controller's B", 'window.__tryline.navBack(0)', a => a[1] === 's-coach'], ['a click on a man\'s tick box with neither a pointer nor a key', 'document.querySelector("#hq-cols [data-tick]").click()', a => a[0] && a[0].length !== H.HC.squad]]) {
      const { ctx, page, errors, b } = await open(844, 390, true), p = { x:b.l + b.w/2, y:b.t + b.h/2 };
      await page.touchscreen.tap(p.x, p.y); await wait(100); await page.touchscreen.tap(p.x, p.y);   // a double tap on Pick Squad: its second inside the hold
      await wait(1500); const before = JSON.parse(await read(page));
      await page.evaluate(a => new Function(a)(), act); await wait(150);
      const after = JSON.parse(await read(page));
      ok(before[1] === 's-coach-squad' && before[0].length === H.HC.squad && done(after), `Squad Day: a double tap on Pick Squad, then ${name} 1.5s on: it counts (${before[1]}, ${before[0] && before[0].length} picked; then ${after[1]}, ${after[0] && after[0].length})`);
      ok(!errors.length, `Squad Day, ${name} after a tap: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, Head Coach v2, Stage 1) Squad Day's tick box picks, the rest of his row opens his sheet. At 844x390, 667x375 and 568x320,
    // a touch's double tap, Pick Squad then 100ms on a man's tick box or his row, wherever it is: nothing (the 12 as they were, Squad Day up);
    // the tick box 500ms on picks; his row 500ms on opens his sheet, and a second tap there 100ms later does nothing more; a double tap on the
    // sheet's Back is Squad Day as it was, not the hub (Squad Day's own Back comes up where the sheet's was)
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) for (const kind of ['tick box', 'row']) {
      const { ctx, page, errors, b } = await open(w, h, true), at = `${w}x${h} touch, his ${kind}`;
      await page.touchscreen.tap(b.l + b.w/2, b.t + b.h/2); await wait(60);
      const p = await page.evaluate(k => { const e = document.querySelectorAll(k === 'row' ? '#hq-cols [data-id]' : '#hq-cols [data-tick]')[4]; e.scrollIntoView({ block:'nearest' }); const r = e.getBoundingClientRect(); return k === 'row' ? { x:r.left + 14, y:r.top + 10 } : { x:r.left + r.width/2, y:r.top + r.height/2 }; }, kind);
      const hit = await page.evaluate(([k, x, y]) => { const e = document.elementFromPoint(x, y); return !!e && !!e.closest(k === 'row' ? '#hq-cols [data-id]' : '#hq-cols [data-tick]'); }, [kind, p.x, p.y]);
      const before = JSON.parse(await read(page)); await page.touchscreen.tap(p.x, p.y); await wait(200);
      const mid = JSON.parse(await read(page));
      ok(hit && before[1] === 's-coach-squad' && JSON.stringify(mid) === JSON.stringify(before), `${at}: Pick Squad, then 100ms on his ${kind}: nothing (${mid[0] && mid[0].length} picked, ${mid[1]})`);
      await wait(400);
      if (kind === 'tick box') {
        await page.touchscreen.tap(p.x, p.y); await wait(200);
        const after = JSON.parse(await read(page));
        ok(after[1] === 's-coach-squad' && after[0].length !== H.HC.squad, `${at}: 500ms on, his tick box picks or drops him (${after[0].length} picked)`);
      } else {
        await page.touchscreen.tap(p.x, p.y); await wait(100); await page.touchscreen.tap(p.x, p.y); await wait(200);
        const after = JSON.parse(await read(page));
        ok(after[1] === 's-coach-player' && after[0].length === H.HC.squad, `${at}: 500ms on, a double tap on his row: his sheet, nothing else (${after[1]}, ${after[0].length} picked)`);
        await wait(500); const bb = await page.evaluate(() => { const r = document.getElementById('hn-back').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
        await page.touchscreen.tap(bb.x, bb.y); await wait(100); await page.touchscreen.tap(bb.x, bb.y); await wait(200);
        const back = JSON.parse(await read(page));
        ok(back[1] === 's-coach-squad' && back[0].length === H.HC.squad, `${at}: a double tap on his sheet's Back: Squad Day as it was, not the hub (${back[1]}, ${back[0].length} picked)`);
      }
      ok(!errors.length, `${at}: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, Head Coach v2, Stage 1) the sheet from each place, by the game's own buttons, and Back to each; the Key and Escape
    {
      const { ctx, page, errors } = await open(844, 390, false);
      const flow = await page.evaluate(() => {
        const T = window.__tryline, U = T.coach, $ = id => document.getElementById(id), q = s => document.querySelector(s), out = {};
        const on = () => [...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join();
        U.squadOpen('pick'); q('#hq-cols [data-tick]').click(); const n = U.sel().size, row = document.querySelectorAll('#hq-cols [data-id]')[2];
        row.click(); out.squad = [on(), $('hn-title').textContent === T.coach.name(T.coach.man(U.get(), +row.dataset.id))];
        $('hn-key').click(); out.key = [!$('m-hkey').hidden, document.querySelectorAll('#hk-keylist li').length]; T.navBack(0, true); out.keyEsc = $('m-hkey').hidden;
        $('hn-back').click(); out.squadBack = [on(), U.sel().size === n]; q('#hq-cols [data-tick]').click(); $('hq-go').click();
        $('hk-now').click(); const sh = T.coach.sheet(U.get()), him = sh.xi.find(id => id !== sh.c); U.sheetTap(him); q('#hz-tray .hz-who.a').click(); out.sheet = [on(), $('hn-title').textContent === T.coach.name(T.coach.man(U.get(), him))];
        $('hn-back').click(); out.sheetBack = [on(), !$('hz-tray').hidden, !!q('#hz-tray [data-player]')];
        U.sheetCancel(); const to = T.coach.sheet(U.get()).xi.find(id => id !== T.coach.sheet(U.get()).c); q(`#hz-pitch .hz-pl[data-id="${to}"]`).click(); const bare = $('hz-c').getAttribute('aria-pressed'); $('hz-c').click(); out.panelCap = [bare === 'false' && $('hz-c').getAttribute('aria-pressed') === 'true', T.coach.sheet(U.get()).c === to, U.sheetState().pick === to && !$('hz-tray').hidden, document.querySelectorAll('#hz-pitch .hz-armb').length];
        q('#hz-bar [data-mn-menu]').click(); const menu = !$('m-menu').hidden && !$('mn-help').hidden; $('mn-help').click(); out.sheetKey = menu && $('m-menu').hidden && !$('m-hkey').hidden; $('hk-keyclose').click(); out.sheetKeyClose = $('m-hkey').hidden;
        out.legend = 4;
        let pom = null, seen = null; for (let i = 0; i < 5 && !pom && U.get().stage === 'tests'; i++) { U.sheetOpen(); $('hz-how').click(); $('hz-sim').click(); $('hz-kick').click(); pom = q('#hr-news [data-player]'); seen = U.last() || seen; if (!pom) $('hr-go').click(); }
        // the last card kept before Next cleared it: after five Tests lost the fallback had nothing to use, so the check failed whenever the
        // random stream gave five defeats (the review of Stage 3: 1 run in 3; after its fixes, every run)
        if (!pom && (U.last() || seen)) { const xi = T.coach.sheet(U.get()).xi; U.setLast({ ...(U.last() || seen), sim:false, pomId:xi[3] }); U.afterMatch(); pom = q('#hr-news [data-player]'); out.pomFallback = true; }   // five Tests lost (the other side's man each time): the card as a win's would be
        if (pom) { pom.click(); out.result = on(); $('hn-back').click(); out.resultBack = on(); $('hr-go').click(); }
        while (U.get().stage === 'tests') U.sim(); U.advance(); U.announce(); while (U.get().stage === 'tests') U.sim();
        const old = U.get().pool.slice().sort((a, b) => b.caps - a.caps)[0]; old.age = U.HC.last; U.advance(); U.hub();   // nobody plays past it (Stage 6a)
        const ret = q('#hy-body [data-ret]'); if (ret) { ret.click(); out.retired = [on(), /Retired/.test($('hn-line').textContent), $('hn-rename').hidden]; $('hn-back').click(); out.retiredBack = on(); }
        const kid = q('#hy-prog .hy-u20s [data-player]'); if (kid) { kid.click(); out.academy = [on(), !!q('#hn-card .hk-pot')]; $('hn-back').click(); out.academyBack = on(); }   // an Under-20 (Stage 6a), where the academy's were
        return out;
      });
      const f = flow, J = JSON.stringify;
      ok(J(f.squad) === J(['s-coach-player', true]) && J(f.squadBack) === J(['s-coach-squad', true]), `Chromium: a man's row on Squad Day opens his sheet, Back to Squad Day with the picks kept (${J(f.squad)} ${J(f.squadBack)})`);
      ok(J(f.key) === J([true, 6]) && f.keyEsc === true, `the Key from his sheet: six marks; Escape closes it (${J(f.key)}, ${f.keyEsc})`);
      ok(J(f.sheet) === J(['s-coach-player', true]) && J(f.sheetBack) === J(['s-coach-sheet', true, true]), `the tray's name opens that player's sheet, Back to the team sheet with them still picked up (${J(f.sheet)} ${J(f.sheetBack)})`);
      ok(J(f.panelCap) === J([true, true, true, 1]), `a player, then Captain in the pitch's corner: the armband theirs, the button pressed, them still shown, one armband on the sheet (${J(f.panelCap)})`);
      ok(f.sheetKey === true && f.sheetKeyClose === true, `the team sheet's Key, by Help with This Page in Menu (${f.sheetKey}, ${f.sheetKeyClose})`);
      ok(f.result === 's-coach-player' && f.resultBack === 's-coach-result', `the player of the match opens his sheet, Back to the result (${f.result}, ${f.resultBack}${f.pomFallback ? ', after five Tests lost' : ''})`);
      ok(J(f.retired) === J(['s-coach-player', true, true]) && f.retiredBack === 's-coach-close' && J(f.academy) === J(['s-coach-player', true]) && f.academyBack === 's-coach-close', `the close season's retired and academy names open their sheets, Back to the close season (${J(f.retired)} ${f.retiredBack} ${J(f.academy)} ${f.academyBack})`);
      ok(!errors.length, `the sheet's ways in and out: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of Head Coach v2) a double tap, real touches 120ms apart, on Skip Ahead's Continue and on a man's sheet's Back
    // went through to what came up under it: Start Year 2 past the close season, the window's end skipped for the next Squad Day, the team
    // sheet opened from the hub, the hub in place of the team sheet's open picker. At 844x390, 667x375 and 568x320 the second tap is held
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) {
      for (const [to, screen, stage] of [['test', 's-coach', 'tests'], ['window', 's-coach-end', 'done'], ['year', 's-coach-close', 'close']]) {
        const { ctx, page, errors } = await open(w, h, true), at = `${w}x${h} touch, Skip Ahead to ${to}`;
        const was = await page.evaluate(to => { const U = window.__tryline.coach; U.skippedShow(U.skip(to, { world:false, star:false, captain:false, target:false, youth:false })); const j = U.get(); return { year:j.year, tests:j.totals.tests, stage:j.stage }; }, to);
        await wait(500);
        const p = await page.evaluate(() => { const r = document.getElementById('hg-go').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
        await page.touchscreen.tap(p.x, p.y); await wait(120);
        const under = await page.evaluate(p => { const e = document.elementFromPoint(p.x, p.y), b = e && e.closest('button'); return b ? b.id || b.className : ''; }, p);
        await page.touchscreen.tap(p.x, p.y); await wait(300);
        const now = await page.evaluate(() => { const U = window.__tryline.coach, j = U.get(); return { on:[...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(), year:j.year, tests:j.totals.tests, stage:j.stage }; });
        ok(now.on === screen && now.stage === stage && now.stage === was.stage && now.year === was.year && now.tests === was.tests, `${at}: Continue tapped twice: ${screen} and nothing more (the second tap on ${under || 'nothing'}; ${now.on}, ${now.stage}, year ${now.year}, ${now.tests} Tests)`);
        ok(!errors.length, `${at}: no page errors (${errors.join('; ')})`);
        await ctx.close();
      }
      const { ctx, page, errors } = await open(w, h, true), at = `${w}x${h} touch, a man's sheet from the match-day sheet's tray`;
      await page.evaluate(() => { const U = window.__tryline.coach; U.announce(); U.sheetOpen(); U.sheetTap(U.sheet(U.get()).xi[2]); document.querySelector('#hz-tray [data-player]').click(); });
      await wait(500);
      const p = await page.evaluate(() => { const r = document.getElementById('hn-back').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
      await page.touchscreen.tap(p.x, p.y); await wait(120); await page.touchscreen.tap(p.x, p.y); await wait(300);
      const now = await page.evaluate(() => ({ on:[...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join(), panel:!document.getElementById('hz-tray').hidden }));
      ok(now.on === 's-coach-sheet' && now.panel, `${at}: Back tapped twice: the team sheet with the player still picked up, not the hub (${now.on}, tray up ${now.panel})`);
      ok(!errors.length, `${at}: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of Head Coach v2) the Key and the keyboard: Escape left it open, and Tab went on to the buttons behind it. Now
    // the keyboard's Escape closes it (the focus back on the ? that opened it), and Tab stays on its Close
    {
      const { ctx, page, errors } = await open(844, 390, false);
      await page.evaluate(() => { const U = window.__tryline.coach; U.squadOpen('pick'); document.querySelector('#hq-cols [data-id]').click(); });
      await wait(500); const k = await page.evaluate(() => { const r = document.getElementById('hn-key').getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; });
      await page.mouse.click(k.x, k.y); await wait(500);
      const opened = await page.evaluate(() => !document.getElementById('m-hkey').hidden);
      await page.keyboard.press('Escape'); await wait(100);
      const esc = await page.evaluate(() => [document.getElementById('m-hkey').hidden, document.activeElement && document.activeElement.id, [...document.querySelectorAll('.screen')].filter(e => !e.hidden).map(e => e.id).join()]);
      await page.mouse.click(k.x, k.y); await wait(500);
      const tabs = []; for (let i = 0; i < 4; i++) { await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab'); tabs.push(await page.evaluate(() => document.activeElement && document.activeElement.id)); }
      const still = await page.evaluate(() => !document.getElementById('m-hkey').hidden);
      await page.keyboard.press('Enter'); await wait(100);
      const shut = await page.evaluate(() => document.getElementById('m-hkey').hidden);
      ok(opened && esc[0] === true && esc[1] === 'hn-key' && esc[2] === 's-coach-player', `the Key from a man's sheet: the keyboard's Escape closes it, the focus back on its ?, his sheet still up (${JSON.stringify(esc)})`);
      ok(still && tabs.every(id => id === 'hk-keyclose') && shut, `Tab and Shift+Tab stay on the Key's Close (${tabs.join(', ')}), and Enter closes it (${shut})`);
      ok(!errors.length, `the Key and the keyboard: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of Head Coach v2) no man's sheet could be opened with a controller: the ring never reached Squad Day's rows or
    // tick boxes, the team sheet's shirts, the player of the match or the close season's names. Now it walks to each, and A on a row opens
    // his sheet, where Make Captain and Rename are in reach
    {
      const { ctx, page, errors } = await open(844, 390, false);
      const walk = () => page.evaluate(() => { const T = window.__tryline, seen = new Set(); for (const [dx, dy] of [[0, 1], [1, 0], [0, 1], [1, 0], [0, 1], [-1, 0], [0, 1], [1, 0], [1, 0], [0, 1], [0, -1], [1, 0], [1, 0], [0, 1], [-1, 0], [0, 1], [0, 1], [1, 0], [0, -1], [0, -1], [-1, 0], [0, 1], [1, 0], [0, 1]]) { const el = T.navMove(0, dx, dy); if (el) seen.add(el.id || [...el.classList].filter(c => c !== 'padfocus' && c !== 'btn').join('.')); } return [...seen]; });
      await page.evaluate(() => { const U = window.__tryline.coach; U.squadOpen('pick'); });
      await wait(500); const squad = await walk();
      await page.evaluate(() => window.__tryline.home.ring(document.querySelector('#hq-cols [data-id]'))); await page.evaluate(() => window.__tryline.navPress(0)); await wait(150);
      const opened = await page.evaluate(() => !document.getElementById('s-coach-player').hidden);
      await wait(500); const sheet = await walk();
      await page.evaluate(() => { const U = window.__tryline.coach; document.getElementById('hn-back').click(); U.announce(); U.sheetOpen(); });
      // the team sheet: everywhere the ring can go from where it starts, in any direction (a fixed walk of moves found the leaders' corner only
      // while the action row had two buttons; Stage 5's Watch, merged 22 Dec 2026, made it three and moved where each move lands)
      const reach = (at = 's-coach-sheet') => page.evaluate(at => { const T = window.__tryline, L = document.getElementById(at), key = el => el.id || el.dataset.page || [...el.classList].filter(c => c !== 'padfocus' && c !== 'btn').join('.');
        const first = T.navMove(0, 0, 0), seen = new Map([[first, key(first)]]), q = [first];
        while (q.length) { const el = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { T.home.ring(el); const to = T.navMove(0, dx, dy); if (to && L.contains(to) && !seen.has(to)) { seen.set(to, key(to)); q.push(to); } } }
        return [...new Set(seen.values())]; }, at);
      await wait(500); const team = await reach(), homed = [], cardUp = async (press, at) => { await wait(500); await page.evaluate(s => { const T = window.__tryline; T.home.ring(document.querySelector(s)); T.navPress(0); }, press); await wait(120); const got = await reach(at); await wait(500); await page.evaluate(() => window.__tryline.navBack(0)); await wait(120); homed.push(await page.evaluate(([s, at]) => document.getElementById(at).hidden && document.activeElement === document.querySelector(s), [press, at])); return got; };
      // one of the seven shown: the leaders' two buttons too; then the three cards down from the bar, by A, and away again by B
      await page.evaluate(() => { const U = window.__tryline.coach; U.sheetTap(U.sheet(U.get()).xi[2]); }); await wait(100); const shown = await reach(); await page.evaluate(() => window.__tryline.coach.sheetCancel());
      const how = await cardUp('#hz-how', 'm-how'), menu = await cardUp('#hz-bar [data-mn-menu]', 'm-menu'), pages = await cardUp('#hz-team', 'm-pages'), away = [...homed, await page.evaluate(() => !document.getElementById('s-coach-sheet').hidden)].join();
      const pom = await page.evaluate(() => { const U = window.__tryline.coach; let b = null; for (let i = 0; i < 6 && !b && U.get().stage === 'tests'; i++) { U.sheetOpen(); U.simGo(); b = document.querySelector('#hr-news [data-player]'); } const iv = window.__tryline.interview; if (iv.up()) { iv.pass(); iv.shut(); } return !!b; });   // an interview is due after some games, and has the ring to itself until it is answered (tools/coach-interview.mjs)
      await wait(500); const result = pom ? await walk() : [];
      await page.evaluate(() => { const U = window.__tryline.coach; while (U.get().stage === 'tests') U.sim(); U.advance(); U.announce(); while (U.get().stage === 'tests') U.sim(); U.advance(); U.hub(); });
      await wait(500); const close = await walk();
      ok(squad.some(c => /hq-row/.test(c)) && squad.some(c => /hq-tick/.test(c)) && opened, `a controller on Squad Day reaches the rows and tick boxes, and A on a row opens his sheet (${squad.join(' ')}; opened ${opened})`);
      ok(sheet.includes('hn-cap') || sheet.includes('hn-rename'), `on his sheet: Rename${sheet.includes('hn-cap') ? ' and Make Captain' : ''} in reach (${sheet.join(' ')})`);
      const allOf = ['mb-cog', 'hz-home', 'hz-squad', 'hz-team', 'hz-how', 'hz-kick', 'hz-auto'], short = [...allOf.filter(id => !team.includes(id)), ...['hz-c', 'hz-k', ...allOf].filter(id => !shown.includes(id)), ...['hz-play', 'hz-watch', 'hz-sim'].filter(id => !how.includes(id)), ...['mn-help', 'mn-set', 'mn-main'].filter(id => !menu.includes(id)), ...['players', 'formation', 'scout'].filter(id => !pages.includes(id))];   // with a starter's card and a bench card, every one (the review of 22 Dec 2026: the leaders alone were asked for)
      ok(team.some(c => /hz-pl/.test(c) && !/hz-onb/.test(c)) && team.some(c => /hz-onb/.test(c)) && !short.length && away === 'true,true,true,true', `on the team sheet: all of them, the seven, the bench, the bar's Nation, Squad, Tactics, cog, Pick For Me, Watch and Kick Off; Captain and Goal Kicker with one of the seven shown; Play, Watch and Instant in their card, Help, Settings and Main Menu in the cog's, Team, Formation and Scout in Tactics' list, and B from each back to its button (${team.join(' ')}; ${shown.join(' ')}; ${how.join(' ')}; ${menu.join(' ')}; ${pages.join(' ')}; ${away}${short.length ? '; not reached: ' + short.join(' ') : ''})`);
      ok(!pom || result.some(c => /hr-player/.test(c)), `on the result: the player of the match (${pom ? result.join(' ') : 'none of ours in six Tests'})`);
      ok(close.some(c => /hy-player/.test(c)), `on the close season: the names (${close.join(' ')})`);
      ok(!errors.length, `the controller's ring: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of Head Coach v2) at 568x320 Back from a man's sheet put Squad Day back at its top, the wingers he was opened
    // from below the fold (and the team sheet's open winger's picker): now each comes back scrolled as it was, the row or the picker in sight
    {
      const { ctx, page, errors } = await open(568, 320, true);
      const r = await page.evaluate(() => {
        const U = window.__tryline.coach, $ = id => document.getElementById(id), out = {};
        U.squadOpen('pick'); const sq = $('s-coach-squad'), rows = document.querySelectorAll('#hq-cols [data-id]'), row = rows[rows.length - 1];
        row.scrollIntoView({ block:'center' }); const y0 = sq.scrollTop, id = row.dataset.id; row.click(); $('hn-back').click();
        const back = document.querySelector(`#hq-cols [data-id="${id}"]`).getBoundingClientRect();
        out.squad = { y0, y1:sq.scrollTop, on:!sq.hidden, top:Math.round(back.top), bottom:Math.round(back.bottom), vh:innerHeight };
        document.querySelector('#hq-cols [data-tick]').click(); document.querySelector('#hq-cols [data-tick]').click(); U.announce(); U.sheetOpen();
        const sh = $('s-coach-sheet'); U.sheetTap(U.sheet(U.get()).xi[6]); const z0 = sh.scrollTop;
        document.querySelector('#hz-tray [data-player]').click(); $('hn-back').click();
        const pr = $('hz-tray').getBoundingClientRect();
        out.sheet = { z0, z1:sh.scrollTop, on:!sh.hidden, open:!$('hz-tray').hidden, top:Math.round(pr.top), bottom:Math.round(pr.bottom), vh:innerHeight };
        return out;
      });
      ok(r.squad.on && r.squad.y0 > 0 && Math.abs(r.squad.y1 - r.squad.y0) <= 1 && r.squad.top >= 0 && r.squad.bottom <= r.squad.vh, `568x320: Back from a winger's sheet: Squad Day scrolled as it was (${r.squad.y0} then ${r.squad.y1}), his row in sight (${r.squad.top} to ${r.squad.bottom} of ${r.squad.vh})`);
      ok(r.sheet.on && r.sheet.open && Math.abs(r.sheet.z1 - r.sheet.z0) <= 1 && r.sheet.bottom <= r.sheet.vh, `568x320: Back to the team sheet (one screen since the match-day sheet): as it was (${r.sheet.z0} then ${r.sheet.z1}), the winger still picked up, the tray in sight (${r.sheet.top} to ${r.sheet.bottom} of ${r.sheet.vh})`);
      ok(!errors.length, `568x320, Back's scroll: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of Head Coach v2) a man's sheet with the most on it, a tighthead at hooker, out of form, Tired and with a second
    // shirt, scrolled at 568x320 in every language (Make Captain below the fold in English) and at 667x375 in Spanish: now it fits, in all five
    for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) for (const [w, h] of [[568, 320], [667, 375]]) {
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      const save = { settings:{ ...SAVE.settings, ...(lang === 'en' ? null : { lang, union:{ fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[lang] }) } };
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, save);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(lang => {
        const T = window.__tryline, U = T.coach, $ = id => document.getElementById(id);
        if (T.lang && T.lang.get() !== lang) T.lang.set(lang);
        U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); U.sheetOpen();
        const j = U.get(), tight = U.sheet(j).xi[2]; U.swap(2, tight); const m = U.man(j, tight); m.alt = 1; m.form = -1; m.fit = 1;
        U.manOpen(m.id, { to:'sheet', shirt:2 });
        const scr = $('s-coach-player'), cap = $('hn-cap');
        return { lang:T.lang ? T.lang.get() : 'en', reasons:document.querySelectorAll('.hn-today li').length, alt:!!document.querySelector('.hn-alt'), scroll:scr.scrollHeight - scr.clientHeight, cap:cap ? Math.round(cap.getBoundingClientRect().bottom) : null, vh:innerHeight };
      }, lang);
      ok(r.lang === lang && r.reasons === 3 && r.alt && r.cap != null && r.scroll <= 1 && r.cap <= r.vh, `${lang} ${w}x${h}: a man's sheet with three reasons, a second shirt and Make Captain fits (scrolls ${r.scroll}, Make Captain ends at ${r.cap} of ${r.vh})`);
      ok(!errors.length, `${lang} ${w}x${h}: the fullest sheet, no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of Head Coach v2) small text: the Captain armband was 9px everywhere; the hub's VICTORIA and DERROTA (Spanish)
    // and Squad Day's TALLONATORE (Italian) went to 9px at 667x375; and the shirt's star was read out as "Atout: Plaquage" with an English
    // colon. Now nothing in Head Coach is under 10px, and the star's name is read in the language's own way (Atout : ...)
    for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) for (const [w, h] of [[667, 375], [568, 320]]) {
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      const save = { settings:{ ...SAVE.settings, ...(lang === 'en' ? null : { lang, union:{ fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[lang] }) } };
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, save);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(lang => {
        const T = window.__tryline, U = T.coach, $ = id => document.getElementById(id), small = [];
        if (T.lang && T.lang.get() !== lang) T.lang.set(lang);
        const look = where => { for (const el of document.querySelectorAll('.screen:not([hidden]) *, .modal:not([hidden]) *')) { if (el.closest('[hidden]') || el.closest('svg') || !el.getClientRects().length || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue; const px = parseFloat(getComputedStyle(el).fontSize); if (px < 10) small.push(`${where} ${px}px "${el.textContent.trim().slice(0, 16)}"`); } };
        U.start({ nat:'ENG', cat:'men', seed:5 }); U.squadOpen('pick'); look('Squad Day');
        U.manOpen(U.sel().values().next().value, { to:'squad' }); U.keyOpen($('hn-key')); look('the Key');
        const kc = $('hk-keyclose').getBoundingClientRect(), arm = document.querySelector('#hk-keylist .hk-arm').getBoundingClientRect(), col = document.querySelector('#hk-keylist .hk-km').getBoundingClientRect();
        const keyFit = { close:Math.round(kc.bottom), vh:innerHeight, arm:Math.round(arm.width), col:Math.round(col.width), inCol:arm.left >= col.left - 1 && arm.right <= col.right + 1 }; U.keyClose();
        U.announce(); U.sheetOpen(); look('the team sheet');
        const j = U.get(), s = U.sheet(j), p = U.man(j, s.xi[0]); p.sk[1] = 99; U.sheetOpen();
        const star = document.querySelector('#hz-pitch .hz-pl .hk-star'), card = star && star.closest('.hz-pl'), label = card ? ((card.getAttribute('aria-label') || '').split(', ').find(x => /[:：]/.test(x) && !/^(No\.|N°|Nº|N\.|背番号)/.test(x)) || '') : '';   // (22 Dec 2026) the match-day sheet's card says it among the rest
        U.simGo(); U.hub(); look('the hub');
        return { lang:T.lang ? T.lang.get() : 'en', small, label, keyFit };
      }, lang);
      ok(r.keyFit.close <= r.keyFit.vh && r.keyFit.inCol, `${lang} ${w}x${h}: the Key's Close on the screen (ends at ${r.keyFit.close} of ${r.keyFit.vh}), the 10px armband inside its column (${r.keyFit.arm} of ${r.keyFit.col}px)`);
      const colon = { en:/^Special Skill: \S/, fr:/^Atout : \S/, es:/^Punto fuerte: \S/, it:/^Dote: \S/, ja:/^スター能力：\S/ }[lang];
      ok(r.lang === lang && !r.small.length, `${lang} ${w}x${h}: nothing under 10px on Squad Day, the Key, the team sheet or the hub (${r.small.join('; ') || 'none'})`);
      ok(colon.test(r.label), `${lang} ${w}x${h}: the shirt's star read as "${r.label}"`);
      ok(!errors.length, `${lang} ${w}x${h}: small text, no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of Head Coach v2) Quit in a played Test armed as "Tap Again to Quit", though a second tap does not throw the
    // Test away: it is finished without you from the score as it stands. Now the armed button says so, fits 568x320 in every language, and
    // the second tap brings the result, Finished without you, with the Test counted
    for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) {
      const ctx = await browser.newContext({ viewport:{ width:568, height:320 }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      const save = { settings:{ ...SAVE.settings, ...(lang === 'en' ? null : { lang, union:{ fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[lang] }) } };
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, save);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(lang => {
        const T = window.__tryline, U = T.coach, $ = id => document.getElementById(id);
        if (T.lang && T.lang.get() !== lang) T.lang.set(lang);
        U.start({ nat:'ENG', cat:'men', seed:5 }); U.announce(); U.sheetOpen(); $('hz-how').click(); $('hz-play').click(); $('hz-kick').click(); T.debug.pause();
        const q = $('pz-quit'); q.click();
        const b = q.getBoundingClientRect(), card = $('m-pause'), text = q.textContent;
        return { text, fits:q.scrollWidth <= q.clientWidth + 1 && b.right <= innerWidth && b.bottom <= innerHeight && b.height >= 44, font:parseFloat(getComputedStyle(q).fontSize), scroll:card.scrollHeight - card.clientHeight, h:Math.round(b.height) };
      }, lang);
      await wait(700);
      const done = await page.evaluate(() => { const T = window.__tryline, U = T.coach, $ = id => document.getElementById(id); $('pz-quit').click(); return { result:!$('s-coach-result').hidden, played:U.get().totals.tests, live:U.get().live }; });
      const want = { en:'Tap Again to Finish Without You' }[lang];
      ok((!want || r.text === want) && r.text && !/Quit|quitter|salir|abbandonare|終了$/.test(r.text) && r.fits && r.font >= 12 && r.scroll <= 1, `${lang} 568x320: Quit armed in a Head Coach Test says "${r.text}" (${r.font}px, ${r.h}px tall, fits ${r.fits}, the card scrolls ${r.scroll})`);
      ok(done.result && done.played === 1 && !done.live, `${lang}: the second tap finishes it without you: the result up, the Test counted (${done.played}), nothing left under way`);
      ok(!errors.length, `${lang}: Quit in a Head Coach Test, no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (21 Dec 2026, the review of Head Coach v2) Skip Ahead's summary over five years showed only the last six windows (Year 1 and 2 left
    // out), a World Cup's place blank, trophies as "Championship 5", and its records cut to 9px in French at 568x320. Now a year a row: every
    // year of the skip, how the World Cup ended, "Championship (Years 2, 5)", 12px or more and no scroll, in all five languages
    for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) for (const [w, h] of [[568, 320], [667, 375], [844, 390]]) {
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      const save = { settings:{ ...SAVE.settings, ...(lang === 'en' ? null : { lang, union:{ fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[lang] }) } };
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, save);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(lang => {
        const T = window.__tryline, U = T.coach, $ = id => document.getElementById(id), out = [];
        if (T.lang && T.lang.get() !== lang) T.lang.set(lang);
        for (const nat of ['NZL', 'ENG', 'ITA']) {
          U.end(); U.start({ nat, cat:'men', seed:5 }); U.hub(); const o = U.skip(5, { world:false, star:false, captain:false, target:false, youth:false }); if (o) U.skippedShow(o); if (!o) { out.push({ nat, none:true }); continue; }
          const scr = $('s-coach-skipped'), tb = document.querySelector('.hg-res'), box = tb.parentNode.getBoundingClientRect(), tds = [...tb.querySelectorAll('td')];
          const years = new Set(o.windows.map(x => x.year)).size, world = o.windows.find(x => x.kind === 'world');
          out.push({ nat, rows:tb.querySelectorAll('tr').length, years, small:Math.min(...tds.map(t => parseFloat(getComputedStyle(t).fontSize))), cut:tds.some(t => t.getBoundingClientRect().right > box.right + 1 || t.scrollWidth > t.clientWidth + 1), scroll:scr.scrollHeight - scr.clientHeight,
            worldText:world ? tb.rows[[...new Set(o.windows.map(x => x.year))].indexOf(world.year)].cells[2].textContent.trim() : '-',
            trophies:o.trophies.length, cups:$('hg-body').querySelector('.hg-row').textContent.trim() });   // the trophies: the first row, under the results
        }
        return { lang:T.lang ? T.lang.get() : 'en', out };
      }, lang);
      for (const x of r.out) ok(r.lang === lang && !x.none && x.rows === x.years && x.small >= 12 && !x.cut && x.scroll <= 1 && x.worldText && x.worldText !== '-' && (!x.trophies || /[(（]/.test(x.cups)), `${lang} ${w}x${h} ${x.nat}: five years' summary, a year a row (${x.rows} of ${x.years}), ${x.small}px or more, nothing cut, scrolls ${x.scroll}; the World Cup "${x.worldText}"; ${x.cups}`);
      ok(!errors.length, `${lang} ${w}x${h}: the summary, no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
    // (23 Dec 2026, the review of Stage 6b) the summary fits whatever the results are: with the rivals moving, England's one Triple Crown put
    // the French one 5px over at 568x320, and more than half of the seeds there scrolled, up to 52px, before that. Eight nations by eight
    // seeds, long names, trophies and all; the fullest there can be (six years, every trophy, twelve-letter names, every line, no stop, one,
    // and all four at once); and a club's; at 12px or more, every trophy and year there, every name shown or counted
    for (const lang of langs(['en', 'fr', 'es', 'it', 'ja'])) for (const [w, h] of [[568, 320], [667, 375]]) {
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      const save = { settings:{ ...SAVE.settings, ...(lang === 'en' ? null : { lang, union:{ fr:'FRA', es:'ESP', it:'ITA', ja:'JPN' }[lang] }) } };
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, save);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      const r = await page.evaluate(lang => {
        const T = window.__tryline, U = T.coach, C = T.club, $ = id => document.getElementById(id), all = q => [...$('hg-body').querySelectorAll(q)], s = $('s-coach-skipped'), bad = [];
        if (T.lang && T.lang.get() !== lang) T.lang.set(lang);
        let n = 0, most = 0, clubs = 0;
        const look = (tag, o) => {
          n++; const over = s.scrollHeight - s.clientHeight; most = Math.max(most, over);
          const small = Math.min(...all('td, .hg-row, .hg-names, .hy-none').concat($('hg-line')).map(e => parseFloat(getComputedStyle(e).fontSize)));
          const cut = all('.hy-list, td, .hg-names, .hg-yrs').some(e => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') || all('.hg-yrs, .hg-names').some(e => e.getBoundingClientRect().right > e.closest('.hy-list').getBoundingClientRect().right);
          const go = $('hg-go').getBoundingClientRect(), named = all('.hg-row').filter(e => e.querySelector('.hg-names')), gone = T.lang.T('Left the Club##contracts not renewed'), isGone = e => e.querySelector('.lbl').textContent === gone;
          // a club's: who left as their contracts ended (Club 4), in whichever list has room for them, so read by its label and counted first
          const rows = named.filter(e => !isGone(e)).map(e => e.querySelector('.hg-names').textContent), left = named.filter(isGone).map(e => e.querySelector('.hg-names').textContent); rows.splice(o.trophies.length ? 1 : 0, 0, ...left);
          const lists = [o.left, o.debuts, o.retired, o.promoted, o.released, o.risers].filter(l => l && l.length).map(l => l.length), got = rows.slice(o.trophies.length ? 1 : 0);
          const counted = got.length === lists.length && got.every((t, i) => { const k = t.split(', ').length, m = / \+(\d+)$/.exec(t); return k === lists[i] || !!m && k + +m[1] === lists[i]; });
          const kinds = new Set(o.trophies.map(t => t.kind)).size, cups = o.trophies.length ? all('.hg-yrs').length : 0;
          if (over > 1 || small < 12 || cut || go.height < 44 || go.bottom > innerHeight || kinds !== cups || !counted) bad.push(`${tag}: scrolls ${over}, ${small}px, cut ${cut}, Continue ${Math.round(go.height)}px to ${Math.round(go.bottom)}, trophies ${cups} of ${kinds}, names counted ${counted} (${got.join(' | ')})`);
        };
        const OFF = { world:false, star:false, captain:false, target:false, youth:false, move:false, deal:false, market:false }, five = J => { const o = J.skip(5, OFF); if (o) U.skippedShow(o); return !!o; };
        for (const nat of ['NZL', 'ENG', 'ITA', 'IRE', 'FRA', 'WAL', 'SCO', 'RSA']) for (const seed of [1, 2, 3, 4, 5, 6, 13, 21]) {
          U.end(); U.start({ nat, cat:'men', seed }); U.hub();
          if (!five(U)) { bad.push(`${nat} ${seed}: no summary`); continue; }
          look(`${nat} ${seed}`, U.skipped());
        }
        const names = 'mwsmwsmws'.split('').map(c => 'Wolstenhol' + c + 'e'), L = U.STOP_LINES, windows = [], trophies = [];
        for (let y = 1; y <= 6; y++) {
          windows.push({ year:y, kind:'champ', place:4, w:2, d:1, l:2, won:false, met:false }, { year:y, kind:y === 4 ? 'world' : 'summer', w:3, d:0, l:2, won:false, met:false, finish:'Quarter-Finalists' });
          trophies.push({ kind:'league', year:y }, { kind:'triple', year:y });
        }
        const full = { ...U.skipped(), windows, trophies:[...trophies, { kind:'world', year:4 }], debuts:names, promoted:names, released:names, retired:names.map(s => ({ s })), risers:names.slice(0, 3).map(s => ({ s, from:60, to:72 })) };
        const stops = [{ id:'target', line:{ k:L.target } }, ...['captain', 'star', 'youth'].map(id => ({ id, line:{ k:L[id], v:[names[0]] } }))];
        for (const st of [[], [stops[3]], stops.slice(1), stops]) { const o = { ...full, stop:st[0] || null, stops:st }; U.skippedShow(o); look(`the fullest, ${st.length} stops`, o); }
        U.skippedShow({ ...full, trophies:full.trophies.filter(t => t.kind !== 'league' || t.year !== 2) }); const years = all('.hg-yrs').map(e => e.textContent.replace(/[^\d,-]/g, ''));
        U.end();
        for (const [union, county] of [['ENG', 'SUR'], ['ESP'], ['RSA'], ['FRA']]) for (const seed of [1, 2, 3, 4]) {
          C.job = null; if (!C.start({ union, county, seed, made:{ name:'Ashgrove Vale', id:'AGV', kit:'#123456', trim:'#ffffff', design:'plain' } })) { bad.push(`${union} ${seed}: no club`); continue; }
          C.mode = true; C.hubOpen(); if (!five(C)) { bad.push(`${union} ${seed}: no club summary`); continue; }
          clubs++; look(`a club ${union} ${seed}`, U.skipped());
        }
        C.end();
        return { lang:T.lang ? T.lang.get() : 'en', n, most, clubs, bad, years:years.join(' ') };
      }, lang);
      ok(r.lang === lang && r.n === 84 && r.clubs === 16 && !r.bad.length, `${lang} ${w}x${h}: ${r.n} summaries, the fullest there can be and ${r.clubs} clubs' among them, none scrolls (${r.most}px at most), 12px or more, every trophy and every name shown or counted${r.bad.length ? '; ' + r.bad.length + ' not: ' + r.bad.slice(0, 3).join('; ') : ''}`);
      ok(r.years === '1,3-6 1-6 4', `${lang} ${w}x${h}: a trophy's years, three or more running as a range (${r.years})`);
      ok(!errors.length, `${lang} ${w}x${h}: the summaries, no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
})();

console.log(`Head Coach: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

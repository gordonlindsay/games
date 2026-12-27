// Head Coach v2, Stage 6a (the owner's decisions of 21 Dec 2026; the plan's PR 4, docs/head-coach/Club mode plan.md): the Under-20s, ageing
// and retirement. Headless through the game's own calls (tools/harness.mjs), then in Chromium where Playwright is installed:
//   1. the helpers on a plain job (club mode will reuse them): youthIntake (17 or 18, uncapped, potential in its range, the room left of
//      8, names nobody else has), youthPromote (at most 3, while the pool has room, each with his first year), retireRoll (one answer a
//      player and a seed, whatever was drawn before it), and the same seed the same intake
//   2. retirement's odds on their own: the hidden peak age 33 to 35, a third each; 35% after the season at pk, 60% after pk+1, always after
//      pk+2, nobody past 37; whole careers rolled a year at a time, the last season at 35 on average, at least 5% playing at 37 and none at 38
//   3. in the game, ten years on 24 jobs: every retirement warned a season ahead and every warning coming true, the warnings' rates by age
//      against the peak as the spec has them, at least 5% of those who play at 33 (in years 1 to 6, so four more seasons are seen) playing
//      at 37, nobody in any squad past 37
//   4. the list's limits in the game: never more than 8, 17 to 20 through the season (21 only at the close season, Last Chance), the intake
//      17 or 18, at most 3 promoted a close season, gone at 21 unless promoted; Promote by hand (a fourth refused, a second tap taking it
//      back, refused with the pool full); the academy filling the pool where it is short
//   5. an 8-year Skip Ahead with the Under-20s on, timed (the Stage 2 limit, 1.5 s on this machine), its summary listing those promoted
//   6. saves: a new job's read back key for key, the close season with picks, an older save (no peak ages, warnings or Under-20s) loading
//      with the same peak ages a new job has and its keys exactly the list, broken fields cleaned
//   7. determinism: the same seed the same intake and warnings; the year's end and Start Year drawing nothing from the game's rnd
//   8. Kids (the owner's decisions say nothing of the Under-20s on Kids, so Kids is as it was): no Under-20s, no warnings shown, the academy
//      at every close season, Promote refused, a list already held kept as it is; today's odds rolled a season ahead; a season on Kids
//      mid-career keeping every warning true and every retirement warned; Start Year on Kids promoting nobody
//   9. Skip Ahead's stop for a three-star youngster, and switched off
//  10. the screens, headless: the close season's Under-20s line and list, Promote held as it comes up (careerTapEarly), then pressed and
//      taken back; Thinking of Retiring on the close season and on a player's sheet; an Under-20's sheet; Kids' close season as it was
//  11. the words: no money word, nothing gendered, no em dash, every new phrase in French, Spanish, Italian and Japanese
//  12. in Chromium at 844x390, 667x375 and 568x320, in English and French: Start Year in view with the ring on it first, a controller
//      reaching every Promote button and pressing one (A), the keyboard's Tab and Enter doing the same, B leaving the screen, nothing wider
//      than the screen or cut, the buttons and rows 44px; a tap on Promote as the screen comes up held (careerTapEarly); a warned player's
//      sheet showing Thinking of Retiring on the screen. (Escape on a one-player menu is the browser's own, as on every other menu.)
//  13. the swap (the owner's decisions of 22 Dec 2026, "Offer a swap"): with the squad full, a promotion only with a senior released for it,
//      the senior once, three at most whatever is released, a second tap taking back both, a free pick taken back dropping a swap no longer
//      needed (in play and in a save), Start Year releasing each as his youngster joins
//      (the pool still 24, the captain's armband back to Pick For Me's); Make Room on the screen (every senior a row, the oldest first then
//      the weakest, age, Overall, stars, Thinking of Retiring), Cancel changing nothing, a row releasing him, who goes said under the list;
//      Pick For Me's three-star youngster with the squad full (the weakest senior neither the best at his shirt nor the captain released,
//      nor one whose going leaves his shirt below three, the youngsters joining counted),
//      the skip summary's Released line; saves; Kids (no swap, nobody released, the list paused and resuming where it left off)
//      and in Chromium at the three sizes in English and French: Make Room's title, line and Cancel on the screen with the list scrolling
//      inside it, every row 44px, nothing cut or wider than the screen, a tap on a row as it comes up held, a controller reaching every row
//      and Cancel with B cancelling and A releasing, Escape cancelling, Tab kept inside it and Enter releasing. SHOTS=<folder> saves a
//      picture of Make Room at 844x390 and 568x320 in each language.
// node tools/coach-youth.mjs        (SEED=11 unless set; VERBOSE=1 lists every check; NO_BROWSER=1 skips the browser). Exits 1 on any failure.
import { langs } from './langs.mjs';
process.env.SEED ??= '11';
import fs from 'node:fs';
const { T, reseed, helpSays } = await import('./harness.mjs');
const H = T.coach, X = T.teams, D = T.debug, $ = id => document.getElementById(id);
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {};
globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; } };
let now = 0; const clock = () => { now = Date.UTC(2026, 11, 22); }; clock(); Date.now = () => (now += 997);
const canon = v => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map(q => [q, x[q]])) : x));
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const reload = where => { X.save(); const was = canon(H.get()); H.set(null); X.restore(JSON.parse(memory['tryline.v1'])); ok(canon(H.get()) === was, 'the job reloads exactly: ' + where); };
const st = D.settings(); st.played = 99; st.half = 0; st.diff = 1; st.kids = false;
const OFF = { world:false, star:false, captain:false, target:false, youth:false };
const U20 = H.HC.u20;
const fresh = (nat = 'ENG', seed = 5, cat = 'men') => { H.end(); return H.start({ nat, cat, seed }); };
const nation = (id, cat = 'men') => H.nations(cat).find(t => t.id === id);
const pct = (a, b) => (b ? (100*a/b).toFixed(1) + '%' : 'n/a');
/* Play on, a step at a time through the game's own calls, to the stage asked for (Pick For Me and Instant). */
const until = (stage, cap = 400) => { for (let g = 0; g < cap && H.get().stage !== stage; g++) { const j = H.get(); if (j.stage === 'squad') H.announce(); else if (j.stage === 'tests') H.sim(); else if (j.stage === 'done') H.advance(); else H.newYear(); } return H.get().stage === stage; };

// 1. the helpers on a plain job
{
  const nat = nation('FRA'), row = H.row(nat), mk = () => { const { men, nid } = H.poolNew(nat, 77); return { seed:77, year:3, nid, pool:men, youth:[] }; };
  const J = mk(), ids0 = new Set(J.pool.map(m => m.id));
  const got = H.youthIntake(J, { n:3, potLo:60, potHi:120, row, nat:'FRA' });
  ok(got.length === 3 && J.youth.length === 3 && got.every(m => m.age >= 17 && m.age <= 18 && m.caps === 0 && m.pz >= 60 && m.pz <= 120 && m.pot === m.pz && m.pk >= 33 && m.pk <= 35 && m.rt === false && !J.pool.includes(m) && !ids0.has(m.id)),
    `youthIntake on a plain job: three, 17 or 18, uncapped, potential 60 to 120, outside the pool (${got.map(m => `${H.name(m)} ${m.age} pos ${m.pos} pz ${m.pz}`).join(', ')})`);
  const names = J.pool.concat(J.youth).map(m => H.nameKey(m.s));
  ok(new Set(names).size === names.length && J.youth.every(m => H.nameOk(m.s)), 'their names: nobody else\'s in the pool or the list, each one the name check passes');
  ok(J.youth.every(m => m.sk.every((v, i) => v >= 1 && v <= H.cap(row, m.pos, i))), 'their skills within the cap over the nation\'s row');
  const thin = [1, 2, 3, 4, 5, 6, 7].map(s => J.pool.filter(m => m.pos === s).length);
  ok(got.every(m => thin[m.pos - 1] === Math.min(...thin)), `each at a shirt the pool and the list are thinnest at (pool by shirt ${thin.join(' ')})`);
  H.youthIntake(J, { n:10, row, nat:'FRA' });
  ok(J.youth.length === U20.max && H.youthIntake(J, { row, nat:'FRA' }).length === 0, `never past ${U20.max} on the list (${J.youth.length}), and none with it full`);
  const p0 = J.pool.length, want = J.youth.slice(0, 5).map(m => m.id), up = H.youthPromote(J, want);
  ok(up.length === 3 && J.pool.length === p0 + 3 && J.youth.length === 5 && up.every((m, i) => m.id === want[i] && m.yr === 4 && Number.isFinite(m.pz) && J.pool.includes(m)), 'youthPromote: at most 3, in the order given, into the pool with his first year (4) and his stars kept');
  const K = mk(); H.youthIntake(K, { n:3, row, nat:'FRA' }); while (K.pool.length < H.HC.max) K.pool.push({ ...K.pool[0], id:++K.nid });
  ok(H.youthPromote(K, K.youth.map(m => m.id)).length === 0 && K.youth.length === 3, `none with the pool full (${H.HC.max})`);
  ok(H.youthPromote(K, [99999]).length === 0, 'an id not on the list: nothing');
  const A = mk(), B = mk(); H.youthIntake(A, { row, nat:'FRA' }); reseed(4242); H.youthIntake(B, { row, nat:'FRA' });
  ok(canon(A.youth) === canon(B.youth), 'the same seed and year: the same intake, whatever was drawn before it');
  const C = mk(); C.year = 4; H.youthIntake(C, { row, nat:'FRA' });
  ok(canon(C.youth.map(m => m.s)) !== canon(A.youth.map(m => m.s)), 'another year: another intake');
  const man = { id:12, age:34, pk:34 }, a = H.retireRoll(man, 555); reseed(9); const b = H.retireRoll(man, 555);
  ok(a === b && [1, 2, 3, 4].every(() => H.retireRoll(man, 555) === a), 'retireRoll: one answer for a player and a seed, whatever was drawn before it');
}

// 2. retirement's odds on their own
{
  const n = [0, 0, 0]; let bad = 0;
  for (let id = 1; id <= 30000; id++) { const p = H.peakOf(1000 + (id % 13), id); if (p < 33 || p > 35) bad++; else n[p - 33]++; }
  ok(!bad && n.every(c => Math.abs(c/30000 - 1/3) < 0.02), `the peak age: 33 to 35, a third each (${n.map(c => pct(c, 30000)).join(', ')})`);
  const N = 20000, rate = (pk, age) => { let y = 0; for (let i = 0; i < N; i++) if (H.retireRoll({ id:i + 1, age, pk }, 7000 + pk*100 + age)) y++; return y/N; };
  const rows = [];
  for (const pk of [33, 34, 35]) rows.push({ pk, before:rate(pk, pk - 1), at:rate(pk, pk), next:rate(pk, pk + 1), after:rate(pk, pk + 2) });
  ok(rows.every(r => r.before === 0), 'nobody retires before the season he plays at his peak age');
  ok(rows.every(r => Math.abs(r.at - 0.35) < 0.012 && Math.abs(r.next - 0.6) < 0.012 && r.after === 1),
    `35% after the season at pk (going at pk+1), 60% after pk+1, always after pk+2: ${rows.map(r => `pk ${r.pk}: ${pct(r.at*N, N)}, ${pct(r.next*N, N)}, ${pct(r.after*N, N)}`).join('; ')}`);
  ok([33, 34, 35].every(pk => rate(pk, 37) === 1) && H.retireOdds({ age:37, pk:40 }) === 1, 'at 37 every player retires at the season\'s end, whatever his peak');
  // whole careers, a year at a time from 25
  let at37 = 0, past = 0, sum = 0, last = new Map();
  for (let id = 1; id <= 20000; id++) {
    const m = { id, pk:H.peakOf(31337, id), age:25 };
    for (let y = 0; y < 15; y++) { if (H.retireRoll(m, 900 + y)) break; m.age++; }
    if (m.age === 37) at37++; if (m.age > 37) past++; sum += m.age; last.set(m.age, (last.get(m.age) || 0) + 1);
  }
  ok(at37/20000 >= 0.05 && !past && Math.abs(sum/20000 - 35) < 0.5, `whole careers: the last season at ${(sum/20000).toFixed(1)} on average (the owner, 26 Dec 2026: "closer to 35 than 30"), ${pct(at37, 20000)} play one at 37, none past it (last seasons: ${[...last].sort((a, b) => a[0] - b[0]).map(([a, c]) => a + ' ' + pct(c, 20000)).join(', ')})`);
}

// 3. in the game: warnings, retirements, ages
{
  let warns = 0, came = 0, unwarned = [], untrue = [], oldest = 0, past = [], at33 = new Set(), at37 = new Set();
  const elig = { 0:[0, 0], 1:[0, 0], 2:[0, 0] };       // warned of those at pk, pk+1, pk+2 as the warning is rolled
  const seen = j => { for (const m of j.pool) { oldest = Math.max(oldest, m.age); if (m.age > 37) past.push(`${H.name(m)} ${m.age}`); const k = jobs + ':' + m.id; if (m.age === 33 && yr <= 6) at33.add(k); if (m.age === 37 && at33.has(k)) at37.add(k); } };
  const tally = j => { for (const m of j.pool) { const d = m.age - m.pk; if (d in elig) { elig[d][0]++; if (m.rt) elig[d][1]++; } } };
  let jobs = 0, yr = 1;                               // a player 33 in year 6 or before has four more seasons to be seen at 37 in ten years
  for (const [cat, nat] of [['men', 'ENG'], ['men', 'NZL'], ['men', 'JPN'], ['men', 'FIJ'], ['women', 'FRA'], ['women', 'ENG'], ['men', 'ITA'], ['women', 'SCO']]) for (const k of [1, 2, 3]) {
    const seed = 100 + jobs*7 + k;                     // a seed each: the peak ages and the rolls are the seed's and the ids', whatever the nation
    reseed(300 + seed); clock(); fresh(nat, seed, cat); jobs++;
    yr = 1; let j = H.get(); seen(j); tally(j);
    for (let y = 1; y <= 10; y++) {
      const warned = new Set(j.pool.filter(m => m.rt).map(m => m.id)), before = new Map(j.pool.map(m => [m.id, m]));
      H.skip('year', OFF); j = H.get();
      const gone = [...before.keys()].filter(id => !j.pool.some(m => m.id === id));
      warns += warned.size; came += gone.filter(id => warned.has(id)).length;
      for (const id of gone) if (!warned.has(id)) unwarned.push(`${cat} ${nat} ${seed} y${y}: ${H.name(before.get(id))} ${before.get(id).age}`);
      for (const id of warned) if (!gone.includes(id)) untrue.push(`${cat} ${nat} ${seed} y${y}: ${H.name(before.get(id))}`);
      tally(j);
      H.youthAuto(j); H.newYear(); j = H.get(); yr = y + 1; seen(j);
    }
  }
  ok(!unwarned.length, `every retirement warned a season ahead (${came} retirements over ten years on ${jobs} jobs${unwarned.length ? ': not warned ' + unwarned.slice(0, 5).join('; ') : ''})`);
  ok(!untrue.length && came === warns, `every warning came true at the next close season (${warns} warnings${untrue.length ? ': not retired ' + untrue.slice(0, 5).join('; ') : ''})`);
  const r = d => elig[d][1]/Math.max(1, elig[d][0]);
  ok(Math.abs(r(0) - 0.35) < 0.07 && Math.abs(r(1) - 0.6) < 0.09 && r(2) === 1,
    `the warnings' rates in the game: at pk ${pct(elig[0][1], elig[0][0])} of ${elig[0][0]}, at pk+1 ${pct(elig[1][1], elig[1][0])} of ${elig[1][0]}, at pk+2 ${pct(elig[2][1], elig[2][0])} of ${elig[2][0]} (35%, 60%, always)`);
  ok(at37.size/Math.max(1, at33.size) >= 0.05 && oldest <= 37 && !past.length, `of the ${at33.size} who played a season at 33 in years 1 to 6, ${pct(at37.size, at33.size)} played one at 37 (at least 5%); the oldest in any squad ${oldest}${past.length ? ': ' + past.join(', ') : ''}`);
}

// 4. the list's limits in the game
{
  const bad = []; let promotedMax = 0, intakes = 0, starts = 0, leftAt21 = 0, kept21 = 0;
  for (const [nat, seed, cat] of [['ENG', 5, 'men'], ['WAL', 8, 'women'], ['ARG', 2, 'men'], ['SAM', 4, 'men']]) {
    reseed(40 + seed); clock(); fresh(nat, seed, cat);
    for (let y = 1; y <= 8; y++) {
      for (let g = 0; g < 400 && H.get().stage !== 'close'; g++) {
        const j = H.get();
        if (j.youth.length > U20.max || j.youth.some(m => m.age < U20.ages[0] || m.age >= U20.out)) bad.push(`${nat} y${j.year} ${j.stage}: ${j.youth.map(m => m.age).join(',')}`);
        if (j.stage === 'squad') H.announce(); else if (j.stage === 'tests') H.sim(); else H.advance();
      }
      const j = H.get(), R = j.report;
      if (j.youth.length > U20.max || j.youth.some(m => m.age < U20.ages[0] || m.age > U20.out)) bad.push(`${nat} y${j.year} close: ${j.youth.map(m => m.age).join(',')}`);
      for (const id of R.fresh) { intakes++; const m = H.youthMan(j, id); if (!m || m.age < U20.ages[0] || m.age > U20.ages[1]) bad.push(`${nat} y${j.year} intake ${m && m.age}`); }
      const old = j.youth.filter(m => m.age >= U20.out).map(m => m.id);
      const pick = j.youth.slice().sort((a, b) => b.age - a.age || a.id - b.id).map(m => m.id);   // try to promote everyone, the oldest first
      for (const id of pick) H.youthPick(id);
      const up = R.up.slice(); promotedMax = Math.max(promotedMax, up.length);
      if (up.length > U20.promote || (pick.length >= U20.promote && j.pool.length + U20.promote <= H.HC.max && up.length !== U20.promote)) bad.push(`${nat} y${j.year}: ${up.length} picked of ${pick.length}, pool ${j.pool.length}`);
      const pool0 = new Set(j.pool.map(m => m.id));
      ok(H.newYear(), 'Start Year'); starts++;
      const k = H.get();
      const moved = k.pool.filter(m => !pool0.has(m.id) && Number.isFinite(m.pz)).map(m => m.id);
      if (moved.length > U20.promote || canon(moved.slice().sort()) !== canon(up.slice().sort()) || moved.some(id => H.man(k, id).yr !== k.year)) bad.push(`${nat} y${k.year}: moved ${moved} for ${up}`);
      for (const id of old) { if (up.includes(id)) kept21++; else { leftAt21++; if (H.youthMan(k, id) || H.man(k, id)) bad.push(`${nat} y${k.year}: a 21-year-old not promoted still here`); } }
      if (k.youth.some(m => m.age >= U20.out) || k.pool.length < H.HC.pool || k.pool.length > H.HC.max) bad.push(`${nat} y${k.year} Start Year: pool ${k.pool.length}, list ${k.youth.map(m => m.age).join(',')}`);
    }
  }
  ok(!bad.length, `8 years on 4 jobs: the list never past ${U20.max}, 17 to 20 in the season, the intake 17 or 18 (${intakes} of them), at most ${U20.promote} promoted a close season (${promotedMax} at most, as many as asked while there was room), gone at 21 unless promoted (${leftAt21} gone, ${kept21} promoted at 21), the pool ${H.HC.pool} to ${H.HC.max} at each of ${starts} Start Years${bad.length ? ': ' + bad.slice(0, 6).join('; ') : ''}`);
  // Promote by hand
  reseed(7); clock(); fresh('ENG', 5); until('close');
  let j = H.get();
  while (j.youth.length < 4) H.youthIntake(j, { n:1, row:H.row(H.nation(j)), nat:j.nat, seed:j.youth.length + 99 });
  const ids = j.youth.map(m => m.id);
  ok(H.youthPick(ids[0]) && H.youthPick(ids[1]) && H.youthPick(ids[2]) && !H.youthPick(ids[3]) && j.report.up.length === 3, 'Promote: three picked, a fourth refused');
  ok(H.youthPick(ids[1]) && canon(j.report.up) === canon([ids[0], ids[2]]) && H.youthPick(ids[3]), 'a second tap takes one back, and another can be picked');
  j.report.up = []; while (j.pool.length < H.HC.max - 1) j.pool.push({ ...j.pool[0], id:++j.nid, s:'Spare' + j.nid });
  ok(H.youthPick(ids[0]) && !H.youthPick(ids[1]) && !H.youthCan(j), `with room in the pool for one (${j.pool.length} of ${H.HC.max}), only one with nobody released (part 13: the swap)`);
  ok(!H.youthPick(j.pool[0].id) && !H.youthPick(424242), 'nobody off the list');
  // the academy where the pool is short
  reseed(8); clock(); fresh('NZL', 6); until('close'); j = H.get();
  j.pool.splice(0, 5); j.report.up = [];
  const short = H.HC.pool - j.pool.length; H.newYear(); const k = H.get();
  ok(k.pool.length === H.HC.pool && k.pool.filter(m => m.caps === 0 && m.yr === k.year && !Number.isFinite(m.pz)).length >= short, `nobody promoted with the pool ${short} short: the academy fills it to ${H.HC.pool}`);
  // Pick For Me's promotions (Skip Ahead's)
  reseed(9); clock(); fresh('ENG', 5); until('close'); j = H.get();
  j.pool.splice(0, j.pool.length - H.HC.pool + 2); j.report.up = [];   // two short of the pool
  const auto = H.youthAuto(j);
  ok(auto.length <= U20.promote && auto.every(id => H.youthMan(j, id)) && j.pool.length + auto.length <= H.HC.max && auto.length >= Math.min(2, j.youth.length) && j.youth.length >= 2,
    `Pick For Me's promotions: ${auto.length}, the gap filled first (${Math.max(0, H.HC.pool - j.pool.length)} short), within the room`);
}

// 5. an 8-year Skip Ahead with the Under-20s on
{
  reseed(101); clock(); fresh();
  const t0 = performance.now(), a = H.skip(5, OFF), b = H.skip(3, OFF), ms = performance.now() - t0, j = H.get();
  ok(a && b && j.year === 9 && j.stage === 'squad', `5 then 3 years: year 9's Squad Day (year ${j.year} ${j.stage})`);
  const promoted = [...a.promoted, ...b.promoted], fromU20 = j.pool.filter(m => Number.isFinite(m.pz));
  ok(promoted.length >= 3 && fromU20.length >= 3 && j.youth.length >= 3, `the summaries list ${promoted.length} promoted (${promoted.slice(0, 6).join(', ')}...), ${fromU20.length} in the pool from the Under-20s, ${j.youth.length} on the list now`);
  ok(j.pool.length >= H.HC.pool && j.pool.length <= H.HC.max && j.youth.length <= U20.max, `the pool (${j.pool.length}) and the list (${j.youth.length}) in their limits`);
  console.log(`8 years skipped with the Under-20s: ${ms.toFixed(1)} ms (${(a.ms + b.ms).toFixed(1)} ms by its own count), ${j.totals.tests} Tests`);
  ok(ms < 1500, `eight years in under 1.5s on this machine (${ms.toFixed(0)} ms), Stage 2's limit`);
  reload('after eight years');
}

// 6. saves
{
  const list = o => Object.keys(o || {}).sort().join();
  const JOB = 'cat,cup,history,layer,live,nat,nid,pool,pref,report,season,seed,sheet,skip,squad,stage,talk,target,tests,totals,trophies,win,world,year,youth';
  const MAN = 'age,alt,caps,dc,dl,fit,form,id,knock,pk,pos,pot,rs,rt,s,sk,sp,st,sw,t', KID = [...MAN.split(','), 'pz'].sort().join();
  H.set(null); clock(); H.start({ nat:'WAL', cat:'men', seed:7 }); X.save();
  const sj = JSON.parse(memory['tryline.v1']).coach;
  ok(list(sj) === JOB && sj.pool.every(m => list(m) === MAN) && sj.youth.length === U20.start && sj.youth.every(m => list(m) === KID), `a new job as saved: its keys, each player's (pk and rt) and each Under-20's (pz too): ${list(sj.youth[0])}`);
  ok(sj.youth.every(m => m.age >= U20.ages[0] && m.age < U20.out) && new Set(sj.youth.map(m => m.age)).size >= 2, `a new job's Under-20s: ${sj.youth.length} aged ${sj.youth.map(m => m.age).join(', ')}`);
  ok(sj.pool.every(m => m.pk === H.peakOf(sj.seed, m.id)) && sj.youth.every(m => m.pk === H.peakOf(sj.seed, m.id)), 'every peak age is the seed\'s and the id\'s');
  reload('a new job');
  // an older save: no peak ages, no warnings, no Under-20s, an old close season's report
  const strip = o => { const c = JSON.parse(JSON.stringify(o)); delete c.youth; for (const m of c.pool) { delete m.pk; delete m.rt; delete m.pz; } if (c.report) { delete c.report.fresh; delete c.report.up; delete c.report.rel; delete c.report.u20; } return c; };
  const old = H.clean(strip(sj));
  ok(old && list(old) === JOB && old.youth.length === 0 && old.pool.every(m => list(m) === MAN), 'an older save loads with exactly the keys, no Under-20s');
  ok(old.pool.every((m, i) => m.pk === sj.pool[i].pk), 'each player\'s peak age the same as the new job gave him (from the seed and his id)');
  const same = Object.keys(sj).filter(k => k !== 'youth' && k !== 'pool' && k !== 'nid').every(k => canon(old[k]) === canon(sj[k]));
  const men = old.pool.every((m, i) => Object.keys(m).filter(k => k !== 'rt').every(k => canon(m[k]) === canon(sj.pool[i][k])));
  ok(same && men, 'key by key, everything else as it was (the job\'s and each player\'s, the warning aside)');
  ok(canon(H.clean(strip(sj))) === canon(old), 'and the same twice: the warnings rolled from the seed, as the last close season would have');
  H.set(old); reload('an older save, once loaded');
  // at the close season
  clock(); H.start({ nat:'WAL', cat:'men', seed:7 }); until('close'); const cj = JSON.parse(JSON.stringify(H.get()));
  const oc = H.clean(strip(cj));
  ok(oc && oc.stage === 'close' && canon(oc.report.fresh) === '[]' && canon(oc.report.up) === '[]' && canon(oc.report.rel) === '[]' && oc.report.u20 === null && oc.youth.length === 0, 'an older save at the close season: its report with no intake, picks, swaps or Under-20s season');
  // the academy an older save's close season had already brought into the pool (the review of Stage 6a, from saves made by 90b49f2: it was
  // on no list, and the panel, as it was then, said only "Nobody in the Under-20s.")
  { const k = JSON.parse(JSON.stringify(cj)); const added = H.academy(k, H.nation(k), 3); k.report.academy = added.map(m => m.id);
    const ok2 = H.clean(strip(k)); H.set(ok2); H.hub(); const html = $('hy-prog').innerHTML, names = added.map(m => H.name(m));
    ok(/hy-acads"><p class="lbl">Academy</.test(html) && added.every(m => html.includes(`data-player="${m.id}"><span class="hy-now"><b data-fit>${H.name(m)}</b><em aria-label="Overall ${H.overall(m)}">${H.overall(m)}</em>`)), `an older save's close season lists its academy, a row each, with today's Overall: ${names.join(', ')}`); }
  H.set(oc); ok(H.newYear() && H.get().pool.length >= H.HC.pool && H.get().youth.length === 0, 'and Start Year from there: the pool filled, no Under-20s until the next close season');
  // the close season with picks, saved and read back
  clock(); H.start({ nat:'WAL', cat:'men', seed:7 }); until('close'); const cs = H.get(); H.youthPick(cs.youth[0].id);
  reload('the close season, one picked');
  ok(canon(H.get().report.up) === canon([cs.youth[0].id]) && H.get().report.u20 && H.get().report.fresh.length >= 1, `the pick, the intake (${H.get().report.fresh.length}) and the season (${canon(H.get().report.u20)}) in the save`);
  // broken fields
  const b = JSON.parse(JSON.stringify(H.get()));
  b.youth = [...b.youth, ...b.youth.map(m => ({ ...m, id:m.id + 5000 })), ...b.youth.map(m => ({ ...m, id:m.id + 9000 }))];
  b.youth.push({ ...b.youth[0], id:b.pool[0].id }, { ...b.youth[0], id:77777, age:30 });
  b.report.up = [...b.youth.slice(0, 6).map(m => m.id), 31337]; b.report.u20 = { w:9, s:'Nobody' }; b.report.fresh = [31337, b.youth[0].id];
  b.pool[0].pk = 40; b.pool[1].pk = 'x'; b.pool[2].rt = 'yes';
  const bc = H.clean(b);
  ok(bc && bc.youth.length <= U20.max && !bc.youth.some(m => m.id === b.pool[0].id || m.age > U20.out) && new Set(bc.youth.map(m => m.id)).size === bc.youth.length, `broken: the list cut to ${U20.max}, nobody twice, nobody past 21`);
  ok(bc.report.up.length <= U20.promote && bc.report.up.every(id => bc.youth.some(m => m.id === id)) && bc.report.u20 === null && canon(bc.report.fresh) === canon([b.youth[0].id]), 'broken: at most three picks, each on the list; a season of nine wins dropped; the intake only those on the list');
  ok(bc.pool[0].pk === H.peakOf(bc.seed, bc.pool[0].id) && bc.pool[1].pk === H.peakOf(bc.seed, bc.pool[1].id) && bc.pool[2].rt === false, 'broken: a peak age out of range from the seed again, a warning that is not true or false none');
}

// 7. determinism
{
  const snap = () => { const j = H.get(); return canon({ youth:j.youth, rt:j.pool.map(m => [m.id, m.rt, m.pk]), report:j.report && { fresh:j.report.fresh, u20:j.report.u20, retired:j.report.retired } }); };
  reseed(1); clock(); fresh('NZL', 9); const a = snap(); reseed(2); clock(); fresh('NZL', 9); const b = snap();
  ok(a === b, 'the same seed: the same first Under-20s and the same warnings, whatever was drawn before');
  fresh('NZL', 10); ok(snap() !== a, 'another seed: another list');
  reseed(1); clock(); fresh('IRE', 3); until('done'); while (H.get().win !== 'summer' && H.get().stage === 'done' && H.calendar(H.get().year).indexOf(H.get().win) < 1) { H.advance(); until('done'); }
  const eve = JSON.stringify(H.get());
  reseed(11); H.set(H.clean(JSON.parse(eve))); H.advance(); const c1 = snap(); H.youthAuto(H.get()); H.newYear(); const n1 = canon({ pool:H.get().pool.map(m => m.id), youth:H.get().youth.map(m => m.id) });
  reseed(12345); H.set(H.clean(JSON.parse(eve))); H.advance(); const c2 = snap(); H.youthAuto(H.get()); H.newYear(); const n2 = canon({ pool:H.get().pool.map(m => m.id), youth:H.get().youth.map(m => m.id) });
  ok(H.get().stage === 'squad' && c1 === c2 && n1 === n2, 'the year\'s end and Start Year draw nothing from the game\'s rnd: the same close season and the same squad from either draw');
  reseed(55); clock(); fresh('ENG', 21); H.skip(3, OFF); const s1 = snap(); reseed(55); clock(); fresh('ENG', 21); H.skip(3, OFF);
  ok(snap() === s1, 'three years skipped twice from the same seed: the same list and warnings');
}

// 8. Kids
{
  st.kids = true; st.diff = 0; reseed(3); clock(); fresh('IRE', 4);
  ok(H.get().youth.length === 0, 'Kids: a new job has no Under-20s');
  until('close'); let j = H.get(), R = j.report;
  const acad = R.academy.map(id => H.man(j, id));
  ok(!R.fresh.length && R.u20 === null && R.academy.length >= H.HC.academy[0] && acad.every(m => m && m.caps === 0 && m.age >= H.HC.youth[0] && m.age <= H.HC.youth[1]),
    `Kids' close season as it was: the academy (${R.academy.length}, aged ${acad.map(m => m.age).join(', ')}), no intake, no Under-20s season`);
  ok(j.pool.length >= H.HC.pool && j.pool.length <= H.HC.max && R.retired.every(r => r.age >= 32), `the pool after it (${j.pool.length}), its retirements, none under 32 (${R.retired.map(r => r.age).join(', ') || 'none'})`);
  ok(!H.youthPick(1) && H.youthAuto(j).length === 0, 'Kids: no Promote, and Pick For Me promotes nobody');
  H.hub(); const body = $('hy-body').innerHTML;
  ok(/Academy/.test(body) && !/Under-20s/.test(body) && !$('hy-prog').innerHTML.includes('hy-up'), 'Kids: the close season shows the academy, no Under-20s and no Promote');
  const kw = j.pool.find(m => m.rt) || Object.assign(j.pool[0], { rt:true }); H.hub();
  ok(!/Thinking of Retiring/.test($('hy-body').innerHTML), 'Kids: no warning on the close season');
  H.manOpen(kw.id, { to:'close' }); ok(!/Thinking of Retiring/.test($('hn-card').innerHTML), 'Kids: none on a player\'s sheet'); H.manBack();
  // Kids' odds are its own, two years on from what they were (26 Dec 2026), rolled a season ahead like the warnings (the review of Stage 6a): on Kids, ten years on 24 jobs, the share
  // rolled to go by age is 35% at 33, 60% at 34 and all at 35 (34, 35 and 36 at the close season), every one of them goes, and
  // nobody plays at 36; each share within three standard errors of its odds (on 8 jobs the share at 31 was 47% of 70, by chance; on 48,
  // 37.6% of 354)
  { const by = new Map(), add = (a, y) => { const c = by.get(a) || [0, 0]; c[0]++; if (y) c[1]++; by.set(a, c); }; let rolled = 0, went = 0, oldest = 0;
    for (let seed = 1; seed <= 24; seed++) {
      reseed(700 + seed); clock(); fresh(['ENG', 'FRA', 'NZL', 'IRE', 'WAL', 'SCO', 'ITA', 'RSA'][seed % 8], seed);
      for (let y = 1; y <= 10; y++) {
        let k = H.get(); for (const m of k.pool) { add(m.age, m.rt); oldest = Math.max(oldest, m.age); }
        const w = k.pool.filter(m => m.rt).map(m => m.id);
        until('close'); k = H.get(); rolled += w.length; went += w.filter(id => !H.man(k, id)).length; H.newYear();
      }
    }
    const r = a => (by.get(a) || [0, 0]), share = a => r(a)[1]/Math.max(1, r(a)[0]), near = (a, p) => r(a)[0] >= 20 && Math.abs(share(a) - p) <= 3*Math.sqrt(p*(1 - p)/r(a)[0]);   // within three standard errors
    ok(near(33, 0.35) && near(34, 0.6) && share(35) === 1 && [...by].every(([a, c]) => a >= 33 || !c[1]) && rolled === went && oldest <= 35,
      `Kids' odds rolled a season ahead: at 33 ${pct(r(33)[1], r(33)[0])} of ${r(33)[0]}, at 34 ${pct(r(34)[1], r(34)[0])} of ${r(34)[0]}, at 35 ${pct(r(35)[1], r(35)[0])} of ${r(35)[0]}, none younger; ${went} of ${rolled} went at the next close season; the oldest ${oldest}`); }
  // a season on Kids mid-career and back (the review of Stage 6a: Kids cleared the warnings, so 4 warned players stayed and the season after
  // retired one nobody had warned): every warning still comes true and every retirement is still warned
  { let w5 = 0, w5gone = 0, after = 0, warnedGone = 0, w6 = 0, w6gone = 0;
    for (let seed = 1; seed <= 12; seed++) {
      st.kids = false; st.diff = 1; reseed(800 + seed); clock(); fresh('ENG', seed);
      for (let y = 1; y <= 4; y++) { until('close'); H.youthAuto(H.get()); H.newYear(); }
      st.kids = true; st.diff = 0;
      let k = H.get(); const a = k.pool.filter(m => m.rt).map(m => m.id);
      until('close'); k = H.get(); w5 += a.length; w5gone += a.filter(id => !H.man(k, id)).length;
      H.newYear(); st.kids = false; st.diff = 1;
      k = H.get(); const b = new Set(k.pool.filter(m => m.rt).map(m => m.id)), ids = k.pool.map(m => m.id);
      until('close'); k = H.get(); const gone = ids.filter(id => !H.man(k, id));
      after += gone.length; warnedGone += gone.filter(id => b.has(id)).length; w6 += b.size; w6gone += [...b].filter(id => !H.man(k, id)).length;
    }
    ok(w5 > 0 && w5gone === w5, `Kids on for year 5 of 12 jobs: all ${w5} warned before it went at its close season (${w5gone})`);
    ok(after > 0 && warnedGone === after && w6gone === w6, `and the adult year after it: ${after} retired, every one warned (${warnedGone}), every warning true (${w6gone} of ${w6})`); }
  // Start Year on Kids: nobody promoted, whatever was picked before Kids came on; a 21-year-old still goes
  st.kids = false; st.diff = 1; reseed(3); clock(); fresh('ENG', 3); until('close'); j = H.get();
  while (j.youth.length < 3) H.youthIntake(j, { n:1, row:H.row(H.nation(j)), nat:j.nat, seed:j.youth.length + 90 });
  const picks = j.youth.slice(0, 2).map(m => { m.age = U20.out - 2; return m.id; }), last = j.youth[2]; last.age = U20.out; picks.forEach(id => H.youthPick(id));
  st.kids = true; st.diff = 0; H.newYear(); j = H.get();
  ok(picks.length === 2 && picks.every(id => H.youthMan(j, id) && !H.man(j, id)) && !H.youthMan(j, last.id) && !H.man(j, last.id),
    'Start Year on Kids: the two picked before Kids came on stay on the list, the 21-year-old goes');
  st.kids = false; reseed(3); clock(); fresh('IRE', 4); const kept = canon(H.get().youth);
  st.kids = true; until('close');
  ok(canon(H.get().youth) === kept && !H.get().report.fresh.length, 'a list held when Kids comes on: kept as it is');
  st.kids = false; st.diff = 1;
}

// 9. Skip Ahead's stop for a three-star youngster
{
  let found = null;
  for (const [nat, seed] of [['ENG', 1], ['ENG', 2], ['FRA', 3], ['NZL', 4], ['RSA', 5], ['IRE', 6], ['WAL', 7], ['SCO', 8], ['ITA', 9], ['JPN', 10]]) {
    reseed(60 + seed); clock(); fresh(nat, seed); const o = H.skip(4, { ...OFF, youth:true }), j = H.get();
    if (o.stop && o.stop.id === 'youth') { found = { nat, seed, o, j, year:j.year }; break; }
  }
  ok(!!found, `a three-star youngster joining stops Skip Ahead (${found ? found.nat + ' ' + found.seed + ' year ' + found.year : 'none found'})`);
  if (found) {
    const { o, j } = found, who = j.youth.find(m => H.name(m) === o.stop.line.v[0]);
    ok(j.stage === 'close' && who && j.report.fresh.includes(who.id) && H.youthStars(who) === 3, `at the close season, the youngster in the intake with three stars: "${T.lang.T(o.stop.line.k, ...(o.stop.line.v || []))}"`);
    reseed(60 + found.seed); clock(); fresh(found.nat, found.seed); const o2 = H.skip(4, OFF);
    ok(!o2.stop && H.get().year > found.year, 'switched off: it goes on');
  }
}

// 10. the screens, headless (the held tap is checked in Chromium, part 12, where each row's button is its own element)
{
  reseed(5); clock(); fresh('ENG', 5); until('close');
  const j = H.get(); const warn = j.pool.find(m => !m.rt); warn.rt = true;
  while (j.youth.length < 4) H.youthIntake(j, { n:1, row:H.row(H.nation(j)), nat:j.nat, seed:j.youth.length + 7 });
  j.youth[j.youth.length - 1].age = U20.out;           // one on his last chance
  H.hub();
  const body = () => $('hy-body').innerHTML, prog = () => $('hy-prog').innerHTML;
  const season = (body().match(/<p class="hy-u20"[^>]*>([^<]*)</) || [])[1] || '';
  ok(/Under-20s/.test(body()) && /^Won \d of 5 · Player of the Year: \S/.test(season) && !/At 21|Promote up to 3 below/.test(body()), `the close season's Under-20s: "${season}"`);
  ok(body().includes('Thinking of Retiring: ') && body().includes(H.name(warn)), 'under the Retired list, who is thinking of retiring');
  const rows = (prog().match(/class="hy-yrow"/g) || []).length;
  ok(rows === j.youth.length && j.youth.every(m => prog().includes(`data-up="${m.id}" aria-pressed="false">Promote<`) && prog().includes(`data-player="${m.id}"`)) && prog().indexOf('hy-u20s') < prog().indexOf('Progress'),
    `the list under the buttons and above Progress, a row and a Promote button each (${rows})`);
  const last = j.youth.filter(m => m.age >= U20.out);
  ok(last.length >= 1 && (prog().match(/Last Chance/g) || []).length === last.length, `Last Chance on each 21-year-old's row (${last.length})`);
  const first = j.youth[0].id;
  ok(H.promoteTap(first) && canon(j.report.up) === canon([first]), 'Promote: picked');
  H.hub(); ok(prog().includes(`data-up="${first}" aria-pressed="true">Promoted<`), 'drawn again: Promoted, pressed');
  ok(H.promoteTap(first) && !j.report.up.length, 'a second tap takes it back');
  for (const m of j.youth.slice(0, 3)) H.promoteTap(m.id);
  H.hub();
  ok(j.report.up.length === 3 && j.youth.slice(3).every(m => prog().includes(`data-up="${m.id}" aria-pressed="false" disabled>`)) && !prog().includes(`data-up="${j.youth[0].id}" aria-pressed="true" disabled`), 'three picked: the others off, the picked still able to be taken back');
  H.manOpen(warn.id, { to:'close' });
  ok(/Thinking of Retiring/.test($('hn-card').innerHTML), `a warned player's sheet says so (${H.name(warn)}, ${warn.age}, peak ${warn.pk})`);
  H.manBack(); const kid = j.youth[0];
  H.manOpen(kid.id, { to:'close' });
  ok(/Under-20s/.test($('hn-line').textContent) && /hk-pot/.test($('hn-card').innerHTML) && !/Thinking of Retiring/.test($('hn-card').innerHTML), `an Under-20's sheet: "${$('hn-line').textContent}", the stars, no warning`);
  H.manBack();
  const picked = j.report.up.slice();
  ok(H.yearGo() && picked.length === 3 && picked.every(id => H.get().pool.some(p => p.id === id)) && !H.get().youth.some(m => picked.includes(m.id)), 'Start Year: the three picked in the squad, off the list');
  // the rule as the squad stands (the review of Stage 6a: with the pool full every Promote was off and the line still said "Promote up to 3
  // below", so nothing said why; since the swap, 22 Dec 2026, every Promote stays on and the rule says a promotion means releasing a player)
  reseed(5); clock(); fresh('ENG', 5); until('close');
  const f = H.get(), spare = () => { const c = JSON.parse(JSON.stringify(f.pool[0])); c.id = ++f.nid; c.s = 'Spare' + c.id; return c; };
  while (f.youth.length < 3) H.youthIntake(f, { n:1, row:H.row(H.nation(f)), nat:f.nat, seed:f.youth.length + 70 });
  while (f.pool.length < H.HC.max) f.pool.push(spare());
  H.hub();
  const lbl = () => (prog().match(/hy-u20s"><p class="lbl">([^<]*)</) || [])[1], offs = () => [...prog().matchAll(/data-up="\d+" aria-pressed="(?:true|false)"( disabled)?>/g)].map(x => !!x[1]);
  ok(body().includes(`>Squad Full (${H.HC.max})<`) && !/Promote up to/.test(body()) && lbl() === 'Promote up to 3' && offs().length === f.youth.length && offs().every(v => !v) && !H.youthPick(f.youth[0].id),
    `the pool full (${f.pool.length}): it says Squad Full, "${lbl()}" over the list, every Promote on (${offs().length}), none taken with nobody released`);
  f.pool.pop(); H.hub();
  ok(body().includes('>Room for 1 More<') && lbl() === 'Promote up to 3' && offs().every(v => !v), `room for one (${f.pool.length}): "${lbl()}", every Promote on`);
  H.promoteTap(f.youth[0].id); H.hub();
  ok(offs().every(v => !v) && !H.youthPick(f.youth[1].id) && f.report.up.length === 1, 'one picked: the others still on, a second only with someone released (part 13)');
  f.pool.splice(-2); f.report.up = []; H.hub();
  { const says = helpSays('nclose'); ok(!/Squad Full|Room for/.test(body()) && lbl() === 'Promote up to 3', `room for three or more (${f.pool.length}): "${lbl()}" alone`);
    ok(/Under-20s Promote up to 3\. At 21, any not promoted leave\./.test(says) && /Full Squad With no room left, each promotion means releasing a player\./.test(says) && says.includes(`to make ${H.HC.pool}.`), `the rules themselves behind the ? (${says})`); }
  // Start Year's academy said before it comes (the review of Stage 6a: the players it brought were announced nowhere)
  reseed(5); clock(); fresh('ENG', 5); until('close');
  const g = H.get(); while (g.youth.length < 3) H.youthIntake(g, { n:1, row:H.row(H.nation(g)), nat:g.nat, seed:g.youth.length + 80 });
  g.pool.splice(0, g.pool.length - (H.HC.pool - 2)); g.report.up = []; H.hub();
  const fill = () => ($('hy-acad').hidden ? '' : $('hy-acad').textContent);
  ok(prog().includes('id="hy-acad" data-fit="wrap">2 Join at Start Year<') && prog().indexOf('hy-acads') > prog().indexOf('hy-u20s') && fill() === '2 Join at Start Year', `the pool two short (${g.pool.length}): "${fill()}"`);
  H.promoteTap(g.youth[0].id);
  ok(fill() === '1 Joins at Start Year', `one promoted: "${fill()}"`);
  H.promoteTap(g.youth[1].id);
  ok(fill() === '', 'two promoted: no academy, the line gone');
  H.promoteTap(g.youth[1].id); const p1 = g.pool.length; H.yearGo();
  ok(H.get().pool.length === H.HC.pool && H.get().pool.filter(m => m.caps === 0 && !Number.isFinite(m.pz) && m.yr === H.get().year).length === 1 && p1 + 2 === H.HC.pool, 'Start Year: one promoted and the one the line said from the academy');
  // the skip summary's Promoted line
  reseed(6); clock(); fresh('ENG', 5); H.skippedShow(H.skip(2, { ...OFF }));
  const sum = $('hg-body').innerHTML, got = (H.skipped() || {}).promoted || [];
  ok(/Promoted/.test(sum) && got.length && got.slice(0, 4).every(n => sum.includes(n)), `the summary's Promoted line: ${got.join(', ')}`);
}

// 11. the words
{
  const MONEY = /\b(money|cash|fees?|wages?|salar(y|ies)|budgets?|transfers?|contracts?|sponsors?|sponsorship|pay|paid|prices?|buy|sell|sold|bought|coins?|funds?|bonus(es)?|deals?)\b|[£$€¥]\s*\d/i;
  const GENDER = /\b(?:he|his|him|himself|she|her|hers|herself|man|men|guy|guys|lad|lads|chap|boys?|girls?)\b/i;
  const NEW = [H.STOPS.youth, H.STOP_LINES.youth, 'Under-20s', 'Thinking of Retiring', 'Thinking of Retiring: {0}', 'Won {0} of {1}##the Under-20s’ season', 'Player of the Year: {0}',
    'Last Chance', 'Promote up to {0}', 'Promote', 'Promoted##the Promote button, pressed', 'Promoted##players moved up from the Under-20s',
    '{0} Joins at Start Year', '{0} Join at Start Year',   // the review of Stage 6a
    'Promote up to 3. At 21, any not promoted leave.', 'With no room left, each promotion means releasing a player.', 'New youngsters come at Start Year, to make {0}.',   // the rules, behind the ? since 26 Dec 2026 (src/page-help.js)
    // the swap (22 Dec 2026): the rule past the room, Make Room's title and line, who goes at Start Year, the skip summary's line
    'Room for {0} More##in the squad', 'Squad Full ({0})',
    'Make Room for {0}', 'The squad is full ({0}). Pick a player to release at Start Year.', 'Released at Start Year: {0}', 'Released##players let go to make room for the Under-20s'];
  const GONE = ['The squad has room for {0} more. At 21, any not promoted leave.', 'The squad is full ({0}): nobody can be promoted. At 21, any not promoted leave.', 'Squad Full##no room to promote'];   // the swap's: no longer said
  const plain = NEW.map(p => p.replace(/##.*/, ''));
  { const src = [...new Set(JSON.parse(read('src/manifest.json')))].filter(f => /^(ui|page|coach)/.test(f)).map(f => read('src/' + f)).join('\n'), lost = NEW.filter(p => p !== H.STOPS.youth && p !== H.STOP_LINES.youth && !src.includes(p)); ok(!lost.length, `each still said${lost.length ? ' (not ' + lost.join(', ') + ')' : ''}`); }
  ok(NEW.length === 23, `Stage 6a's ${NEW.length} new phrases (the swap's six among them; an empty list of them is not drawn since 27 Dec 2026)`);
  for (const code of ['fr', 'es', 'it', 'ja']) { const src = read(`src/lang-${code}.js`), left = GONE.filter(p => src.includes(JSON.stringify(p) + ':')); ok(!left.length, `${code}: the three phrases the swap retired are gone${left.length ? ' (still ' + left.join(', ') + ')' : ''}`); }
  ok(!plain.some(p => MONEY.test(p)), `no money word${plain.filter(p => MONEY.test(p)).map(p => ': ' + p).join('')}`);
  ok(!plain.some(p => GENDER.test(p)), `nothing gendered${plain.filter(p => GENDER.test(p)).map(p => ': ' + p).join('')}`);
  ok(!plain.some(p => /\u2014/.test(p)), 'no em dash');
  for (const code of langs(['fr', 'es', 'it', 'ja'])) {
    const src = read(`src/lang-${code}.js`), miss = NEW.filter(p => !src.includes(JSON.stringify(p) + ':'));
    ok(!miss.length, `${code}: every new phrase translated${miss.length ? ' (missing ' + miss.join(', ') + ')' : ''}`);
  }
  const was = T.lang.get(); T.lang.set('fr'); reseed(5); clock(); fresh('ENG', 5); until('close'); H.hub();
  ok(/Moins de 20 ans/.test($('hy-body').innerHTML) && /Promouvoir/.test($('hy-prog').innerHTML) && !/Promote|Under-20s/.test($('hy-body').innerHTML + $('hy-prog').innerHTML), 'the close season\'s Under-20s in French');
  T.lang.set(was);
}

// 13. the swap (the owner's decisions of 22 Dec 2026, "Offer a swap"), headless; in Chromium in part 12
{
  // a close season with the squad full (24) and at least five on the list, none of them 21
  const full = (nat = 'ENG', seed = 5) => {
    reseed(seed + 900); clock(); fresh(nat, seed); until('close'); const j = H.get();
    while (j.youth.length < 5) H.youthIntake(j, { n:1, row:H.row(H.nation(j)), nat:j.nat, seed:j.youth.length + 120 });
    for (const m of j.youth) m.age = Math.min(m.age, U20.out - 1);
    if (j.pool.length < H.HC.max) H.academy(j, H.nation(j), H.HC.max - j.pool.length);
    j.report.up = []; j.report.rel = []; return j;
  };
  // the model
  let j = full(), ids = j.youth.map(m => m.id);
  const rel = H.releasable(j), [a, b, c, d] = rel;
  ok(j.pool.length === H.HC.max && H.youthRoom(j) === 0 && !H.youthCan(j) && !H.youthPick(ids[0]) && !j.report.up.length, `the squad full (${j.pool.length}): nobody promoted with nobody released`);
  ok(rel.length === H.HC.max && rel.every((m, i) => !i || rel[i - 1].age > m.age || (rel[i - 1].age === m.age && H.overall(rel[i - 1]) <= H.overall(m))), `who may be released: every senior, the oldest first and then the weakest (${rel.slice(0, 4).map(m => `${H.name(m)} ${m.age} ${H.overall(m)}`).join(', ')}...)`);
  ok(H.youthPick(ids[0], a.id) && canon(j.report.up) === canon([ids[0]]) && canon(j.report.rel) === canon([[ids[0], a.id]]), 'a senior released for him: picked, the pair kept');
  ok(!H.releasable(j).some(m => m.id === a.id) && !H.youthPick(ids[1], a.id), 'the same senior never released twice');
  ok(!H.youthPick(ids[1], 424242) && !H.youthPick(ids[1], ids[2]), 'nobody released who is not a senior (an Under-20 included)');
  ok(H.youthPick(ids[1], b.id) && H.youthPick(ids[2], c.id) && !H.youthPick(ids[3], d.id) && j.report.up.length === 3 && j.report.rel.length === 3, 'three at most, whatever is released: a fourth refused');
  ok(H.youthPick(ids[1]) && canon(j.report.up) === canon([ids[0], ids[2]]) && !j.report.rel.some(p => p[0] === ids[1]) && H.releasable(j).some(m => m.id === b.id), 'a second tap takes back the promotion and its release: the senior stays');
  ok(H.youthPick(ids[3], b.id) && j.report.up.length === 3, 'and the place can go to another');
  j.pref.c = c.id;                                    // your captain among those released
  const pool0 = j.pool.length, up = j.report.up.slice(), gone = j.report.rel.map(p => p[1]), year = j.year;
  reload('the close season with three swaps');
  ok(canon(H.get().report.rel) === canon(j.report.rel) && H.get().pref.c === c.id, 'the swaps and the captain in the save');
  ok(H.newYear(), 'Start Year with three swaps'); let k = H.get();
  ok(k.pool.length === pool0 && up.every(id => H.man(k, id) && H.man(k, id).yr === year + 1) && gone.every(id => !H.man(k, id) && !H.youthMan(k, id)) && k.pref.c === null,
    `Start Year: the three promoted (${up.map(id => H.name(H.man(k, id))).join(', ')}), the three released gone (${gone.length}), the pool still ${k.pool.length}, the captain's armband Pick For Me's again`);
  // room for one: the first with nobody released, the next only with someone
  j = full('NZL', 6); j.pool.pop(); ids = j.youth.map(m => m.id);
  ok(H.youthRoom(j) === 1 && H.youthPick(ids[0]) && !H.youthPick(ids[1]) && H.youthPick(ids[1], H.releasable(j)[0].id) && j.report.rel.length === 1, 'room for one: the first with nobody released, the second only with a senior released');
  // the review of the swap: taking back the free pick left the swap's senior going though the squad now had a place for the second
  { const g = H.man(j, j.report.rel[0][1]);
    ok(H.youthPick(ids[0]) && canon(j.report.up) === canon([ids[1]]) && !j.report.rel.length && H.youthRoom(j) === 0 && H.releasable(j).some(m => m.id === g.id),
      `the free pick taken back: the second takes his place and the swap goes with it (${H.name(g)} stays, nobody released, no room left)`);
    reload('the free pick taken back after a swap'); j = H.get();
    ok(!H.youthPick(ids[2]) && H.youthPick(ids[2], H.releasable(j).find(m => m.id !== g.id).id) && j.report.rel.length === 1 && j.report.up.length === 2, 'and a third pick then needs a senior released, as the squad is full again (another this time)');
    H.hub(); ok($('hy-rel').textContent === `Released at Start Year: ${H.name(H.man(j, j.report.rel[0][1]))}` && !$('hy-rel').textContent.includes(H.name(g)), `who goes, under the list, the new swap only: "${$('hy-rel').textContent}"`); }
  { const p0 = j.pool.length; H.newYear(); k = H.get(); ok(k.pool.length === p0 + 1 && k.pool.length === H.HC.max, `Start Year: ${p0} + 2 promoted - 1 released = ${k.pool.length}`); }
  // and the same where a promotion with a swap is taken back while another's swap stays needed: the pool full, two swaps, one taken back
  j = full('IRE', 8); ids = j.youth.map(m => m.id);
  { const [x, y] = H.releasable(j); H.youthPick(ids[0], x.id); H.youthPick(ids[1], y.id); H.youthPick(ids[0]);
    ok(canon(j.report.rel) === canon([[ids[1], y.id]]) && H.youthRoom(j) === 0, 'the squad full, one of two swaps taken back: the other is still needed and kept'); }
  // a save from before this fix, with a swap no longer needed (the reviewer's order of taps): cleaned on load
  j = full('ITA', 9); j.pool.pop(); ids = j.youth.map(m => m.id);
  { const g = H.releasable(j)[0], sv = JSON.parse(JSON.stringify(j)); sv.report.up = [ids[1]]; sv.report.rel = [[ids[1], g.id]];
    const c2 = H.clean(sv); ok(c2 && canon(c2.report.up) === canon([ids[1]]) && !c2.report.rel.length, `a saved swap the pool no longer needs (${sv.pool.length} with one pick): dropped on load, the pick kept`);
    sv.report.up = [ids[0], ids[1]]; sv.report.rel = [[ids[1], g.id]];
    const c3 = H.clean(sv); ok(c3 && canon(c3.report.rel) === canon([[ids[1], g.id]]), 'and one it does need, kept'); }
  // saves cleaned: a pair for a senior not in the squad, a senior twice, a pair for no pick, a pick past the room with nobody released
  j = full('FRA', 4); ids = j.youth.map(m => m.id); const [s0, s1] = H.releasable(j);
  const bad = JSON.parse(JSON.stringify(j)); bad.report.up = [ids[0], ids[1], ids[2], ids[3]]; bad.report.rel = [[ids[0], s0.id], [ids[1], s0.id], [ids[2], 999999], [ids[4], s1.id], [ids[3], ids[4]], 'x', [ids[0]]];
  const bc = H.clean(bad);
  ok(bc && canon(bc.report.up) === canon([ids[0]]) && canon(bc.report.rel) === canon([[ids[0], s0.id]]), `broken swaps cleaned: ${canon(bc && bc.report.rel)} for ${canon(bc && bc.report.up)}`);
  // the screen: Make Room
  j = full(); const warn = H.releasable(j)[0]; warn.rt = true;
  const star = j.pool.find(m => m !== warn && !H.starIds(m).length); star.sk = star.sk.map(() => 99);
  H.hub(); const kid = j.youth[0], prog = () => $('hy-prog').innerHTML;
  ok(H.promoteTap(kid.id) && !$('m-hswap').hidden && H.swapFor() === kid.id && !j.report.up.length, 'Promote with the squad full: Make Room comes up, nobody picked yet');
  const html = $('hs-list').innerHTML, rows = [...html.matchAll(/data-rel="(\d+)"/g)].map(x => +x[1]);
  ok($('hs-q').textContent === `Make Room for ${H.name(kid)}` && $('hs-line').textContent === `The squad is full (${H.HC.max}). Pick a player to release at Start Year.`, `its title and line: "${$('hs-q').textContent}" "${$('hs-line').textContent}"`);
  ok(rows.length === H.HC.max && canon(rows) === canon(H.releasable(j).map(m => m.id)), `every senior a row (${rows.length}), the oldest first and then the weakest`);
  const rowOf = id => (html.match(new RegExp(`data-rel="${id}">([\\s\\S]*?)</button>`)) || [])[1] || '';
  ok(j.pool.every(m => rowOf(m.id).includes(H.name(m)) && rowOf(m.id).includes(`Age ${m.age}`) && rowOf(m.id).includes(`Overall ${H.overall(m)}`)), 'each row: the name, the shirt, the age and the Overall');
  ok(rowOf(warn.id).includes('Thinking of Retiring') && j.pool.filter(m => !m.rt).every(m => !rowOf(m.id).includes('Thinking of Retiring')), `Thinking of Retiring on the warned one's row only (${H.name(warn)}, first: the oldest)`);
  const starred = j.pool.filter(m => H.starIds(m).length);
  ok(starred.includes(star) && starred.every(m => (rowOf(m.id).match(/class="hk-star"/g) || []).length === H.starIds(m).length) && j.pool.filter(m => !H.starIds(m).length).every(m => !rowOf(m.id).includes('hs-stars')), `a special skill's star on each row for each one earned (${starred.length} with any)`);
  ok(H.swapClose() && $('m-hswap').hidden && !j.report.up.length && !j.report.rel.length && j.pool.length === H.HC.max && $('hy-rel').hidden, 'Cancel: nobody promoted, nobody released, everything as it was');
  H.promoteTap(kid.id);
  ok(H.swapPick(warn.id) && $('m-hswap').hidden && canon(j.report.up) === canon([kid.id]) && canon(j.report.rel) === canon([[kid.id, warn.id]]) && H.man(j, warn.id), 'a row picked: the youngster promoted, the senior to go at Start Year (in the squad until then)');
  ok(!$('hy-rel').hidden && $('hy-rel').textContent === `Released at Start Year: ${H.name(warn)}`, `who goes, under the list: "${$('hy-rel').textContent}"`);
  H.hub();
  ok(prog().includes(`data-up="${kid.id}" aria-pressed="true">Promoted<`) && $('hy-rel').textContent === `Released at Start Year: ${H.name(warn)}` && !$('hy-rel').hidden, 'drawn again: Promoted, and who goes still said');
  ok(H.promoteTap(kid.id) && !j.report.up.length && !j.report.rel.length && $('hy-rel').hidden && $('m-hswap').hidden, 'a second tap on Promoted takes back both, with no Make Room');
  for (const m of j.youth.slice(0, 3)) { H.promoteTap(m.id); H.swapPick(H.releasable(j)[0].id); }
  ok(j.report.up.length === 3 && !H.promoteTap(j.youth[3].id) && $('m-hswap').hidden, 'three promoted: a fourth Promote brings up no Make Room');
  H.hub(); ok(prog().includes(`data-up="${j.youth[3].id}" aria-pressed="false" disabled>`), 'and is off');
  ok($('hy-rel').textContent === `Released at Start Year: ${j.report.rel.map(p => H.name(H.man(j, p[1]))).join(', ')}`, `three released, named: "${$('hy-rel').textContent}"`);
  // Pick For Me: a three-star youngster with the squad full
  j = full('ENG', 7); const y3 = j.youth[0]; y3.age = U20.out - 1; y3.pz = 150;   // three stars, exact at 20
  for (const m of j.youth.slice(1)) m.pz = 60;        // the rest one star: Pick For Me promotes none of them into a full squad
  const best = new Set(H.firstSeven(j.pool).filter(Boolean).map(m => m.id));
  const cands = j.pool.filter(m => !best.has(m.id)).sort((x, y) => H.overall(x) - H.overall(y) || y.age - x.age || x.id - y.id);
  j.pref.c = cands[0].id;                              // the weakest of them is your captain: never released
  const auto = H.youthAuto(j), pair = j.report.rel.find(p => p[0] === y3.id);
  ok(H.youthStars(y3) === 3 && canon(auto) === canon([y3.id]) && pair && pair[1] === cands[1].id && !best.has(pair[1]),
    `Pick For Me, the squad full: the three-star youngster ${H.name(y3)} promoted and ${pair ? H.name(H.man(j, pair[1])) + ' (Overall ' + H.overall(H.man(j, pair[1])) + ')' : 'nobody'} released, the weakest who is neither the best at a shirt nor the captain (${H.name(H.man(j, cands[0].id))}, Overall ${H.overall(H.man(j, cands[0].id))})`);
  j.pref.c = null; j.report.up = []; j.report.rel = [];
  const relName = H.name(H.man(j, cands[0].id)), kidName = H.name(y3);
  H.skippedShow(H.skip(1, { ...OFF }));
  const o = H.skipped() || {}, sum = $('hg-body').innerHTML;
  ok((o.promoted || []).includes(kidName) && (o.released || [])[0] === relName && !H.man(H.get(), cands[0].id) && H.get().pool.some(m => m.id === y3.id),
    `Skip Ahead a year from there: ${kidName} promoted, ${relName} released first (the summary, over its two close seasons: promoted ${canon(o.promoted)}, released ${canon(o.released)})`);
  ok(/<span class="lbl">Released<\/span> <span class="hg-names">[^<]*/.test(sum) && sum.includes(relName), `the summary's Released line: "${(sum.match(/<span class="lbl">Released<\/span> <span class="hg-names">([^<]*)/) || [])[1]}"`);
  reseed(6); clock(); fresh('ENG', 5); H.skippedShow(H.skip(1, { ...OFF }));
  ok(!(H.skipped().released || []).length && !/>Released</.test($('hg-body').innerHTML), 'a skip that released nobody: no Released line');
  // the review of the swap: never a release that leaves his shirt below the pool's three, the youngsters joining counted. Built: the
  // weakest candidate's shirt brought to three (a spare there moved to another shirt) and him made the weakest by a distance
  { const J = full('ENG', 7), bs0 = new Set(H.firstSeven(J.pool).filter(Boolean).map(m => m.id));
    const w0 = J.pool.filter(m => !bs0.has(m.id)).sort((x, z) => H.overall(x) - H.overall(z) || z.age - x.age || x.id - z.id)[0], p = w0.pos;
    const spare = J.pool.find(m => m.pos === p && m !== w0 && !bs0.has(m.id)), at = q => J.pool.filter(m => m.pos === q).length;
    spare.pos = [4, 5, 6, 7].find(q => at(q) === H.HC.perShirt); w0.sk = w0.sk.map(v => Math.max(1, v - 25)); J.pref.c = null;
    const bs = new Set(H.firstSeven(J.pool).filter(Boolean).map(m => m.id));
    const cs = J.pool.filter(m => !bs.has(m.id)).sort((x, z) => H.overall(x) - H.overall(z) || z.age - x.age || x.id - z.id), next = cs.find(m => at(m.pos) > H.HC.perShirt);
    for (const m of J.youth) m.pz = 60;
    const y = J.youth.find(m => m.pos !== p); y.age = U20.out - 1; y.pz = 150;
    H.youthAuto(J); const p1 = J.report.rel.find(q => q[0] === y.id);
    ok(cs[0] === w0 && at(p) === H.HC.perShirt && p1 && p1[1] !== w0.id && next && p1[1] === next.id,
      `Pick For Me, the weakest (${H.name(w0)}, Overall ${H.overall(w0)}) at shirt ${p} with ${at(p)} there: kept, and ${p1 ? H.name(H.man(J, p1[1])) + ' (Overall ' + H.overall(H.man(J, p1[1])) + ', shirt ' + H.man(J, p1[1]).pos + ' with ' + at(H.man(J, p1[1]).pos) + ')' : 'nobody'} released instead`);
    J.report.up = []; J.report.rel = []; y.pos = p;
    H.youthAuto(J); const p2 = J.report.rel.find(q => q[0] === y.id);
    ok(p2 && p2[1] === w0.id, `and with the youngster joining shirt ${p}, ${H.name(w0)} released: the shirt still ${at(p)} after`);
    H.newYear(); ok(H.get().pool.filter(m => m.pos === p).length === H.HC.perShirt && !H.man(H.get(), w0.id), `Start Year: shirt ${p} at ${H.HC.perShirt}, ${H.name(w0)} gone`);
  }
  // long skips: the squad in its limits, every release one Pick For Me's rule allows, counted
  { let rels = 0, ups = 0, threes = 0, badPool = [], badRel = [];
    for (const [nat, seed] of [['ENG', 1], ['FRA', 2], ['NZL', 3], ['RSA', 4], ['IRE', 5], ['WAL', 6], ['SCO', 7], ['JPN', 8]]) {
      reseed(500 + seed); clock(); fresh(nat, seed);
      for (let y = 1; y <= 8; y++) {
        until('close'); const J = H.get(); H.youthAuto(J);
        const bestNow = new Set(H.firstSeven(J.pool).filter(Boolean).map(m => m.id)), relPos = J.report.rel.map(p => H.man(J, p[1]).pos);
        for (const [u, s] of J.report.rel) { rels++; if (bestNow.has(s) || H.youthStars(H.youthMan(J, u)) !== 3) badRel.push(`${nat} y${J.year}: ${H.name(H.man(J, s))}`); }
        ups += J.report.up.length; threes += J.youth.filter(m => H.youthStars(m) === 3).length;
        H.newYear(); const K = H.get(); if (K.pool.length < H.HC.pool || K.pool.length > H.HC.max) badPool.push(`${nat} y${K.year}: ${K.pool.length}`);
        for (const q of relPos) { const n = K.pool.filter(m => m.pos === q).length; if (n < H.HC.perShirt) badRel.push(`${nat} y${K.year}: shirt ${q} left ${n}`); }
      }
    }
    ok(!badPool.length && !badRel.length, `8 years on 8 jobs by Pick For Me: ${ups} promoted, ${rels} of them with a senior released (${threes} three-star youngsters seen at close seasons), the pool ${H.HC.pool} to ${H.HC.max} at every Start Year, every release a three-star youngster's, never the best at a shirt and never leaving a shirt below ${H.HC.perShirt}${badPool.concat(badRel).length ? ': ' + badPool.concat(badRel).slice(0, 5).join('; ') : ''}`); }
  // Kids: no Make Room, nobody released, the list paused and resuming where it left off
  j = full('WAL', 3); ids = j.youth.map(m => m.id); const r0 = H.releasable(j)[0];
  H.youthPick(ids[0], r0.id);
  st.kids = true; st.diff = 0; H.hub();
  ok(!H.promoteTap(ids[1]) && $('m-hswap').hidden && j.report.up.length === 1, 'Kids: Promote brings up no Make Room');
  H.newYear(); k = H.get();
  ok(H.man(k, r0.id) && H.youthMan(k, ids[0]) && !H.man(k, ids[0]) && k.pool.length === H.HC.max, 'Start Year on Kids with a swap picked before Kids came on: nobody promoted and nobody released');
  st.kids = false; st.diff = 1; reseed(31); clock(); fresh('ENG', 9);
  const held = H.get().youth.map(m => ({ id:m.id, age:m.age, sk:m.sk.slice(), pz:m.pz }));
  st.kids = true; st.diff = 0;
  for (let y = 0; y < 2; y++) { until('close'); ok(canon(H.get().youth.map(m => ({ id:m.id, age:m.age, sk:m.sk.slice(), pz:m.pz }))) === canon(held) && !H.get().report.fresh.length && H.get().report.u20 === null, `Kids, close season ${y + 1}: the list paused as it was (${held.length}, aged ${held.map(m => m.age).join(', ')})`); H.newYear(); }
  ok(canon(H.get().youth.map(m => m.id)) === canon(held.map(m => m.id)), 'and through two Start Years on Kids');
  st.kids = false; st.diff = 1; until('close'); k = H.get();
  const back = held.map(h => ({ h, m:H.youthMan(k, h.id) }));
  ok(back.every(({ h, m }) => m && m.age === h.age + 1 && m.sk.reduce((x, v) => x + v, 0) >= h.sk.reduce((x, v) => x + v, 0)) && back.some(({ h, m }) => m.sk.some((v, i) => v > h.sk[i])) && k.report.fresh.length >= 1 && k.report.u20,
    `Kids off: the list resumes where it left off, each a year older (${back.map(({ m }) => m.age).join(', ')}), growing again, the intake (${k.report.fresh.length}) and the Under-20s' season (${canon(k.report.u20)}) back`);
  ok(H.youthPick(held[0].id, k.pool.length >= H.HC.max ? H.releasable(k)[0].id : undefined) && k.report.up.length === 1, 'and Promote works again (somebody making room for him where the squad is full: fewer retire than did)');
}

// 12. in Chromium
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
  try {
    for (const [w, h] of [[844, 390], [667, 375], [568, 320]]) for (const lang of langs(['en', 'fr'])) {
      const kind = `${w}x${h} ${lang}`;
      const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:true, hasTouch:true, serviceWorkers:'block' });
      const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
      await page.addInitScript(s => { try { localStorage.setItem('tryline.v1', JSON.stringify(s)); } catch (e) { /* blocked */ } }, SAVE);
      await page.goto(base + 'index.html', { waitUntil:'load' }); await page.evaluate(() => document.fonts.ready);
      const setup = await page.evaluate(lang => {
        const T = window.__tryline, C = T.coach; if (lang !== 'en') T.lang.set(lang);
        C.end(); C.start({ nat:'ENG', cat:'men', seed:5 });
        for (let g = 0; g < 400 && C.get().stage !== 'close'; g++) { const j = C.get(); if (j.stage === 'squad') C.announce(); else if (j.stage === 'tests') C.sim(); else C.advance(); }
        const j = C.get(), old = j.pool.slice().sort((a, b) => b.age - a.age || a.id - b.id)[0]; old.rt = true; window.__warned = old.id;   // the oldest: In Decline, the longest stage beside it
        C.hub();
        const go = document.getElementById('hy-go').getBoundingClientRect(), doc = document.scrollingElement;
        const wide = [...document.querySelectorAll('#s-coach-close *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className || e.tagName).slice(0, 4);
        const ups = [...document.querySelectorAll('#hy-prog .hy-up')].map(b => b.getBoundingClientRect().height), rows = [...document.querySelectorAll('#hy-prog .hy-u20s .hy-player')].map(b => b.getBoundingClientRect().height);
        const cut = [...document.querySelectorAll('#s-coach-close [data-fit], #s-coach-close .hy-up')].filter(e => e.getBoundingClientRect().width > 0 && (e.scrollWidth > e.clientWidth + 1)).map(e => e.textContent).slice(0, 4);
        return { open:!document.getElementById('s-coach-close').hidden, goSeen:go.bottom <= innerHeight + 1 && go.top >= 0, wide, ups, rows, cut, n:j.youth.length, sw:doc.scrollWidth, iw:innerWidth };
      }, lang);
      ok(setup.open && setup.goSeen && !setup.wide.length && setup.sw <= setup.iw, `${kind}: the close season with ${setup.n} Under-20s, Start Year in view, nothing wider than the screen${setup.wide.length ? ' (' + setup.wide.join(', ') + ')' : ''}`);
      ok(setup.ups.length === setup.n && setup.ups.every(v => v >= 44) && setup.rows.every(v => v >= 44), `${kind}: every Promote button and row at least 44px (${setup.ups.map(Math.round).join(', ')})`);
      ok(!setup.cut.length, `${kind}: no text cut${setup.cut.length ? ': ' + setup.cut.join(' | ') : ''}`);
      if (w === 844 && lang === 'en') {                 // a tap on Promote as the close season comes up is held (careerTapEarly), then counts
        // timed by the page's own clock, not the tool's (the review of Stage 6a: with a fixed 500 ms wait it failed once in 8 runs beside five
        // other checks, the second tap read as part of a held mash): each click as the page saw it, the second tap only once the hold is
        // past the first, and the whole tried again where the machine was too slow to tap within the hold at all
        const hold = await page.evaluate(() => window.__tryline.careerLife.hold);
        // a tap with no click: a machine so busy that the touch's down and up came too far apart to be a tap (seen under a load of 350), so again
        const clicked = n => page.waitForFunction(k => window.__clicks.length >= k, n, { timeout:15000 }).then(() => true, () => false);
        let p = null, held = null, took = null, slow = 0;
        for (let t = 0; t < 6 && !took; t++) {
          p = await page.evaluate(() => {
            const C = window.__tryline.coach; C.get().report.up = [];
            if (!window.__clicks) { window.__clicks = []; window.addEventListener('click', () => window.__clicks.push(performance.now()), true); }   // before the document's hold
            window.__clicks.length = 0; C.hub(); window.__shown = performance.now();
            const b = document.querySelector('#hy-prog .hy-up'); let r = b.getBoundingClientRect();
            if (!(r.top + r.height/2 > 0 && r.top + r.height/2 < innerHeight)) { b.scrollIntoView({ block:'center' }); r = b.getBoundingClientRect(); }
            return { x:r.left + r.width/2, y:r.top + r.height/2, id:+b.dataset.up };
          });
          await page.touchscreen.tap(p.x, p.y);
          if (!(await clicked(1))) { slow++; continue; }
          const first = await page.evaluate(() => ({ dt:window.__clicks[0] - window.__shown, up:window.__tryline.coach.get().report.up.length }));
          if (first.dt >= hold) { slow++; continue; }    // the first tap came after the hold: not "as it comes up", so again
          held = first.up;
          await page.waitForFunction(h => performance.now() - window.__clicks[0] > h + 120, hold, { timeout:60000 });
          await page.touchscreen.tap(p.x, p.y);
          if (!(await clicked(2))) { slow++; continue; }
          took = await page.evaluate(() => ({ up:window.__tryline.coach.get().report.up.slice(), pressed:document.querySelector('#hy-prog .hy-up').getAttribute('aria-pressed'), text:document.querySelector('#hy-prog .hy-up').textContent, gap:Math.round(window.__clicks[1] - window.__clicks[0]) }));
        }
        ok(took && held === 0 && took.up.length === 1 && took.up[0] === p.id && took.pressed === 'true' && took.text === 'Promoted', `${kind}: a tap on Promote as the close season comes up is held, then counts: ${JSON.stringify(took)}${slow ? ` (${slow} tried again: the machine too slow for a tap within the hold, or for a tap at all)` : ''}`);
        await page.evaluate(() => { const C = window.__tryline.coach; C.get().report.up = []; C.hub(); window.scrollTo(0, 0); document.querySelector('#s-coach-close').scrollTop = 0; });
      }
      await wait(500);
      const ring = () => page.evaluate(() => { const f = document.querySelector('.padfocus'); if (!f) return null; const r = f.getBoundingClientRect(); return { id:f.id || (f.dataset.up ? 'up' : f.dataset.player ? 'player' : f.className), up:+f.dataset.up || 0, seen:r.top >= -1 && r.bottom <= innerHeight + 1 }; });
      await page.evaluate(() => window.__tryline.navMove(0, 0, 1)); await wait(60);
      const r0 = await ring();
      ok(r0 && r0.id === 'hy-go' && r0.seen, `${kind}: a controller's first press rings Start Year, in view (${r0 && r0.id})`);
      // every button the controller can reach from Start Year, a step each way from each (the game's own ring and navMove)
      const walk = await page.evaluate(() => {
        const T = window.__tryline, key = el => el.id || (el.dataset.up ? 'up' + el.dataset.up : el.dataset.player ? 'pl' + el.dataset.player : el.className);
        const start = document.getElementById('hy-go'), seen = new Map([[key(start), start]]), q = [start];
        while (q.length) { const el = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { T.home.ring(el); T.navMove(0, dx, dy); const f = document.querySelector('.padfocus'); if (f && !seen.has(key(f))) { seen.set(key(f), f); q.push(f); } } }
        const ups = [...document.querySelectorAll('#hy-prog .hy-up')];
        const up = ups[ups.length - 1]; T.home.ring(up); up.scrollIntoView({ block:'nearest' });
        const r = up.getBoundingClientRect();
        return { reached:ups.filter(b => seen.has(key(b))).length, n:ups.length, id:+up.dataset.up, seen:r.top >= -1 && r.bottom <= innerHeight + 1 };
      });
      ok(walk.reached === walk.n && walk.n === setup.n, `${kind}: the controller reaches every Promote button from Start Year (${walk.reached} of ${walk.n})`);
      await page.evaluate(() => window.__tryline.navPress(0)); await wait(80);
      const pressed = await page.evaluate(() => window.__tryline.coach.get().report.up.slice());
      ok(walk.seen && pressed.length === 1 && pressed[0] === walk.id, `${kind}: A on the last row's Promote, in view, promotes the player (${pressed})`);
      // the keyboard: Tab reaches a Promote button, Enter presses it (never held), as any button on a menu
      let tabbed = null;
      for (let i = 0; i < 40 && !tabbed; i++) { await page.keyboard.press('Tab'); tabbed = await page.evaluate(() => { const a = document.activeElement; return a && a.classList.contains('hy-up') && a.getAttribute('aria-pressed') === 'false' && !a.disabled ? +a.dataset.up : null; }); }
      if (tabbed) { await page.keyboard.press('Enter'); await wait(80); }
      const keyed = await page.evaluate(() => window.__tryline.coach.get().report.up.slice());
      ok(tabbed && keyed.includes(tabbed) && keyed.length === 2, `${kind}: the keyboard's Tab reaches a Promote button and Enter presses it (${keyed})`);
      await page.evaluate(() => window.__tryline.navBack(0)); await wait(120);
      const after = await page.evaluate(() => !document.getElementById('s-coach-close').hidden);
      ok(!after, `${kind}: B leaves the close season, Back to Menu`);
      // a warned player's sheet with no scroll
      const sheet = await page.evaluate(() => {
        const C = window.__tryline.coach, m = C.man(C.get(), window.__warned); C.hub(); C.manOpen(m.id, { to:'close' });
        const el = document.querySelector('#hn-card .hn-rt'), r = el && el.getBoundingClientRect(), s = document.getElementById('s-coach-player');
        let clipped = !!el && el.scrollWidth > el.clientWidth + 1;   // cut by a box it sits in (the review of Stage 6a: beside the stage at 568 in French it was)
        for (let a = el && el.parentElement; a && a.id !== 'hn-card'; a = a.parentElement) { const ar = a.getBoundingClientRect(); if (r.right > ar.right + 1 || r.bottom > ar.bottom + 1) clipped = true; }   // spilling out of its line or its column, under the next card
        return { has:!!el, seen:!!r && !clipped && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1, text:el ? el.textContent : '', scroll:(s.scrollHeight - s.clientHeight) };
      });
      ok(sheet.has && sheet.seen, `${kind}: a warned player's sheet shows "${sheet.text}" whole, on the screen and cut by nothing (scroll ${sheet.scroll}px)`);
      // 13, the swap: Make Room over a full squad's close season
      const C0 = await page.evaluate(() => {
        const C = window.__tryline.coach; C.end(); C.start({ nat:'ENG', cat:'men', seed:5 });
        for (let g = 0; g < 400 && C.get().stage !== 'close'; g++) { const j = C.get(); if (j.stage === 'squad') C.announce(); else if (j.stage === 'tests') C.sim(); else C.advance(); }
        const j = C.get(); C.academy(j, C.nation(j), C.HC.max - j.pool.length); j.report.up = []; j.report.rel = [];
        C.releasable(j)[0].rt = true;                    // the first row warned: Thinking of Retiring on it
        const star = j.pool.find(m => !C.starIds(m).length && m.pos === 7); star.sk = star.sk.map(() => 99);
        if (!window.__clicks) { window.__clicks = []; window.addEventListener('click', () => window.__clicks.push(performance.now()), true); }
        C.hub(); window.scrollTo(0, 0); return { kid:j.youth[0].id, n:j.pool.length };
      });
      const shut = () => page.evaluate(() => { const C = window.__tryline.coach; C.swapClose(); C.get().report.up = []; C.get().report.rel = []; C.hub(); });
      const open = () => page.evaluate(k => { const C = window.__tryline.coach; C.promoteTap(k); window.__opened = performance.now(); return !document.getElementById('m-hswap').hidden; }, C0.kid);
      ok(await open(), `${kind}: Promote with the squad full (${C0.n}) brings up Make Room`);
      await wait(300);
      const lay = await page.evaluate(() => {
        const m = document.getElementById('m-hswap'), card = m.querySelector('.card'), list = document.getElementById('hs-list'), inView = e => { const r = e.getBoundingClientRect(); return r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; };
        const rows = [...list.querySelectorAll('[data-rel]')], cut = [...m.querySelectorAll('[data-fit], .hy-last, .hs-row > span')].filter(e => e.getBoundingClientRect().width > 0 && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent).slice(0, 3);
        const wide = [...m.querySelectorAll('*')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1); }).map(e => e.className || e.tagName).slice(0, 3);
        const spill = rows.filter(b => [...b.children].some(c => { const r = c.getBoundingClientRect(), br = b.getBoundingClientRect(); return r.right > br.right + 1 || r.bottom > br.bottom + 1; })).length;
        return { title:document.getElementById('hs-q').textContent, seen:['hs-q', 'hs-line', 'hs-cancel'].every(id => inView(document.getElementById(id))), card:inView(card), scrolls:list.scrollHeight > list.clientHeight + 4,
          rows:rows.length, short:rows.filter(b => b.getBoundingClientRect().height < 44).length, cancel:document.getElementById('hs-cancel').getBoundingClientRect().height, cut, wide, spill, warned:/hy-last/.test(rows[0].innerHTML), stars:list.querySelectorAll('.hs-stars').length };
      });
      ok(lay.card && lay.seen && lay.scrolls && lay.rows === C0.n, `${kind}: Make Room ("${lay.title}") on the screen, its title, line and Cancel in view, the ${lay.rows} rows scrolling inside it`);
      ok(!lay.short && lay.cancel >= 44 && !lay.wide.length && !lay.cut.length && !lay.spill, `${kind}: every row 44px and Cancel ${Math.round(lay.cancel)}px, nothing wider than the screen, cut or spilling out of its row${lay.wide.concat(lay.cut).length ? ': ' + lay.wide.concat(lay.cut).join(' | ') : ''}`);
      ok(lay.warned && lay.stars >= 1, `${kind}: the first row (the oldest) says Thinking of Retiring, a special skill's star on ${lay.stars}`);
      if (process.env.SHOTS && (w === 844 || w === 568)) { fs.mkdirSync(process.env.SHOTS, { recursive:true }); await page.screenshot({ path:path.join(process.env.SHOTS, `make-room-${w}x${h}-${lang}.png`) }); }
      // a tap on a row as Make Room comes up (Promote tapped) is held; one after the hold releases him
      if (lang === 'en') {
        const hold = await page.evaluate(() => window.__tryline.careerLife.hold), clicked = n => page.waitForFunction(k => window.__clicks.length >= k, n, { timeout:15000 }).then(() => true, () => false);
        let res = null, slow = 0;
        for (let t = 0; t < 6 && !res; t++) {
          await shut(); await page.evaluate(() => { window.__hub = performance.now(); });
          await page.waitForFunction(h => performance.now() - window.__hub > h + 150, hold, { timeout:60000 });   // the close season's own hold past (hkCloseAt)
          const p = await page.evaluate(k => { window.__clicks.length = 0; const b = document.querySelector(`#hy-prog .hy-up[data-up="${k}"]`); b.scrollIntoView({ block:'center' }); const r = b.getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; }, C0.kid);
          await page.touchscreen.tap(p.x, p.y);
          if (!(await clicked(1))) { slow++; continue; }
          const q = await page.evaluate(() => { const m = document.getElementById('m-hswap'); if (m.hidden) return null; const b = document.querySelector('#hs-list [data-rel]'), r = b.getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2, id:+b.dataset.rel }; });
          if (!q) { slow++; continue; }
          await page.touchscreen.tap(q.x, q.y);
          if (!(await clicked(2))) { slow++; continue; }
          const r1 = await page.evaluate(() => ({ dt:window.__clicks[1] - window.__clicks[0], up:window.__tryline.coach.get().report.up.length, open:!document.getElementById('m-hswap').hidden }));
          if (r1.dt >= hold) { slow++; continue; }    // the second tap came after the hold: not "as it comes up", so again
          await page.waitForFunction(h => performance.now() - window.__clicks[1] > h + 120, hold, { timeout:60000 });
          await page.touchscreen.tap(q.x, q.y);
          if (!(await clicked(3))) { slow++; continue; }
          res = { held:r1.up === 0 && r1.open, dt:Math.round(r1.dt), ...(await page.evaluate(() => { const R = window.__tryline.coach.get().report; return { up:R.up.slice(), rel:R.rel.map(p => p.slice()), open:!document.getElementById('m-hswap').hidden }; })), id:q.id };
        }
        ok(res && res.held && !res.open && canon(res.up) === canon([C0.kid]) && canon(res.rel) === canon([[C0.kid, res.id]]), `${kind}: a tap on a row as Make Room comes up is held (${res && res.dt} ms after Promote), one after the hold releases him: ${JSON.stringify(res)}${slow ? ` (${slow} tried again: the machine too slow)` : ''}`);
      }
      // a controller: the ring on the first row, every row and Cancel reached, B cancels, A releases
      await shut(); await open();
      await page.waitForFunction(h => performance.now() - window.__opened > h + 150, await page.evaluate(() => window.__tryline.careerLife.hold), { timeout:60000 });
      const pad = await page.evaluate(() => {
        const T = window.__tryline, key = el => el.id || (el.dataset.rel ? 'r' + el.dataset.rel : el.className);
        T.navMove(0, 0, 0); const first = document.querySelector('.padfocus'), firstOk = first && first === document.querySelector('#hs-list [data-rel]');
        const seen = new Map([[key(first), first]]), q = [first];
        while (q.length) { const el = q.shift(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { T.home.ring(el); T.navMove(0, dx, dy); const f = document.querySelector('.padfocus'); if (f && !seen.has(key(f))) { seen.set(key(f), f); q.push(f); } } }
        const rows = [...document.querySelectorAll('#hs-list [data-rel]')];
        return { firstOk, reached:rows.filter(b => seen.has(key(b))).length, n:rows.length, cancel:seen.has('hs-cancel'), outside:[...seen.values()].filter(e => !e.closest('#m-hswap')).length };
      });
      ok(pad.firstOk && pad.reached === pad.n && pad.cancel && !pad.outside, `${kind}: a controller's first press rings the first row; it reaches every row (${pad.reached} of ${pad.n}) and Cancel, nothing behind the card`);
      const bk = await page.evaluate(() => { window.__tryline.navBack(0); const R = window.__tryline.coach.get().report; return { open:!document.getElementById('m-hswap').hidden, up:R.up.length, rel:R.rel.length }; });
      ok(!bk.open && !bk.up && !bk.rel, `${kind}: B is Cancel: nobody promoted, nobody released (${JSON.stringify(bk)})`);
      await open();
      await page.waitForFunction(h => performance.now() - window.__opened > h + 150, await page.evaluate(() => window.__tryline.careerLife.hold), { timeout:60000 });
      const pa = await page.evaluate(k => {
        const T = window.__tryline; T.navMove(0, 0, 0); T.navMove(0, 0, 1); const f = document.querySelector('.padfocus'), id = f && +f.dataset.rel;
        T.navPress(0); const R = T.coach.get().report, a = document.activeElement;
        return { id, up:R.up.slice(), rel:R.rel.map(p => p.slice()), open:!document.getElementById('m-hswap').hidden, back:!!a && a.classList.contains('hy-up') && +a.dataset.up === k };
      }, C0.kid);
      ok(pa.id && !pa.open && canon(pa.up) === canon([C0.kid]) && canon(pa.rel) === canon([[C0.kid, pa.id]]) && pa.back, `${kind}: A on a row releases that senior and promotes the youngster, back on his Promote button (${JSON.stringify(pa)})`);
      // the keyboard: Escape is Cancel; Tab stays in the card; Enter on a row releases him (never held)
      await shut(); await open(); await wait(80);
      await page.keyboard.press('Escape'); await wait(80);
      const esc = await page.evaluate(() => { const R = window.__tryline.coach.get().report; return { open:!document.getElementById('m-hswap').hidden, up:R.up.length, rel:R.rel.length }; });
      ok(!esc.open && !esc.up && !esc.rel, `${kind}: Escape is Cancel (${JSON.stringify(esc)})`);
      await open(); await wait(80);
      let inside = true;
      for (let i = 0; i < 30; i++) { await page.keyboard.press(i % 7 === 6 ? 'Shift+Tab' : 'Tab'); inside = inside && await page.evaluate(() => !!document.activeElement && !!document.activeElement.closest('#m-hswap')); }
      let onRow = await page.evaluate(() => { const a = document.activeElement; return a && a.dataset.rel ? +a.dataset.rel : null; });
      if (!onRow) { await page.keyboard.press('Tab'); onRow = await page.evaluate(() => { const a = document.activeElement; return a && a.dataset.rel ? +a.dataset.rel : null; }); }
      await page.keyboard.press('Enter'); await wait(80);
      const kb = await page.evaluate(() => { const R = window.__tryline.coach.get().report; return { up:R.up.slice(), rel:R.rel.map(p => p.slice()), open:!document.getElementById('m-hswap').hidden }; });
      ok(inside && onRow && !kb.open && canon(kb.up) === canon([C0.kid]) && canon(kb.rel) === canon([[C0.kid, onRow]]), `${kind}: Tab kept inside Make Room over 30 presses, Enter on a row releases him (${JSON.stringify(kb)})`);
      if (process.env.SHOTS && (w === 844 || w === 568)) { await page.evaluate(() => { const r = document.getElementById('hy-rel'); r.scrollIntoView({ block:'center' }); }); await wait(100); await page.screenshot({ path:path.join(process.env.SHOTS, `released-${w}x${h}-${lang}.png`) }); }
      ok(!errors.length, `${kind}: no page errors (${errors.join('; ')})`);
      await ctx.close();
    }
  } finally { await browser.close(); server.close(); }
})();

console.log(`Head Coach youth: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

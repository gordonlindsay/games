// The scout's report before a match (src/coach-scout.js; the owner, 26 Dec 2026: "Pre match scout report to help decide on tactics"). Headless, seeded,
// through the game's own calls:
//   1. when there is one, and what is in it: the five abilities of each side on the cards' scale, the weak side the match has, the stars its shirts have
//   2. what a club's scout knows at each level, and that a national team has all of it
//   3. Use This Plan: sets what the scout knows, leaves the rest as the coach has it, and changes nothing else
//   4. it draws nothing and changes nothing: the same job after it, and the same match
//   5. the advice pays: every plan against the default tactics in the match model, over clubs and nations: in all, for each reason it gives, and what it says it
//      is worth against what it is
// node tools/coach-scout.mjs       (SEED 7; VERBOSE=1 lists every check; QUICK=1 plays a quarter of the matches)
process.env.SEED ??= '7';
const { T, rndCalls } = await import('./harness.mjs');
const C = T.club, H = T.coach, D = T.debug, X = H.SCOUT;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const memory = {}; globalThis.localStorage = { getItem:k => memory[k] ?? null, setItem(k, v) { memory[k] = v; }, removeItem(k) { delete memory[k]; } };
const canon = v => JSON.stringify(v), settings = D.settings(); settings.played = 99; settings.half = 0; settings.diff = 1; settings.kids = false; T.profile.get().age = 'adult';
const UNIONS = ['ENG', 'FRA', 'ESP', 'ITA', 'JPN', 'ARG', 'RSA'], NATIONS = ['ENG', 'FRA', 'WAL', 'IRE', 'SCO', 'ITA', 'JPN', 'FIJ', 'ARG', 'AUS', 'NZL', 'RSA'];
const club = (seed, games = 0) => { C.job = null; H.set(null); const at = { union:UNIONS[seed % 7], county:'SUR' }, j = C.start({ ...at, seed, id:C.offersAt(C.floorFor(at), seed)[0] }); C.mode = true; for (let g = 0; g < games; g++) H.sim(); return j; };
const nation = (seed, games = 0) => { C.job = null; C.mode = false; H.set(null); H.start({ nat:NATIONS[seed % 12], cat:seed % 2 ? 'women' : 'men', seed }); const hc = H.get(); H.announce(H.squadPick(hc)); for (let g = 0; g < games && hc.stage === 'tests'; g++) H.sim(); return hc; };

// 1. what is in it
{
  const bad = new Set(); let n = 0, none = 0, stars = 0;
  for (let s = 1; s <= 60; s++) {
    const hc = s % 2 ? club(s, s % 9) : nation(s, s % 4), f = H.ahead(hc), r = H.scout(hc); if (hc.stage !== 'tests') { if (r) bad.add('a report with no match ahead'); continue; } n++;
    if (hc.staff) hc.staff.sc = 5;
    const q = H.scout(hc), tip = H.tacTip(hc);
    if (!q || canon(q.side) !== canon(f.teams[f.opp])) { bad.add('the other team'); continue; }
    if (![...q.us, ...q.them].every(v => Number.isInteger(v) && v >= 40 && v <= 99) || q.us.length !== 5 || q.them.length !== 5) bad.add('the five, 40 to 99');
    if (q.weak !== (tip ? tip.side : null) || q.plan.push !== (tip ? tip.push : 'centre')) bad.add('the weak side');
    if (canon(q.stars) !== canon([...T.traits.teamStars(q.side)].sort((a, b) => a[0] - b[0]).map(([k, ids]) => ({ n:k, ids })))) bad.add('their stars');
    if (!Object.entries(q.plan).every(([k, v]) => H.TAC[k].includes(v)) || Object.keys(q.plan).length !== 3 || q.plan.style === 'kick' || !(q.worth >= 0 && q.worth <= 12)) bad.add('the plan');
    none += !tip; stars += q.stars.length > 0;
  }
  ok(!bad.size && n >= 45, `what is in it, over ${n} matches (${[...bad].join(', ')}): the five of each side, 40 to 99, the match's own weak side, their stars by shirt, one of each tactic, never Kick`);
  ok(none > 3 && none < n/2 && stars > 0, `some have no weak side (${none}), some have stars (${stars})`);
  const hc = nation(4); hc.stage = 'squad'; ok(H.scout(hc) === null, 'none on Squad Day'); hc.stage = 'tests'; settings.kids = true; settings.diff = 0; ok(H.scout(hc) === null, 'none on Kids, who have no tactics'); settings.kids = false; settings.diff = 1; ok(!!H.scout(hc), 'and back again');
  ok(H.scoutOf(1) === 40 && H.scoutOf(5) === 99 && H.scoutOf(3) === 70, 'an ability on the cards\' scale: 1 is 40, 5 is 99');
}

// 2. what a scout knows
{
  const j = club(5), at = lv => { j.staff.sc = lv; return H.scout(j); }, L = [1, 2, 3, 4, 5].map(at);
  ok(L.every((r, i) => r.level === i + 1 && r.us.length === 5 && r.them.length === 5 && 'push' in r.plan), 'every level: the five of each side, the weak side and where to push');
  ok(canon(L.map(r => Object.keys(r.plan).join())) === canon(['push', 'push', 'push,shape', 'push,shape,style', 'push,shape,style']) && canon(L.map(r => 'worth' in r)) === canon([false, false, false, false, true]), 'level 3 adds the shape, level 4 the style, level 5 what the plan is worth');
  const top = (() => { for (let s = 1; s < 80; s++) { C.job = null; H.set(null); const q = C.start({ union:'ENG', county:'SUR', seed:s, id:C.offersAt(0, s)[0] || C.offersAt(C.floorFor({ union:'ENG', county:'SUR' }), s)[0] }); C.mode = true; q.staff.sc = 5; if (H.scout(q).stars.length) return q; } return null; })();
  if (top) { top.staff.sc = 1; const one = H.scout(top).stars.length; top.staff.sc = 2; ok(!one && H.scout(top).stars.length > 0, 'level 2 adds their stars'); } else { const hc = nation(8); ok(H.scout(hc).level === 5, 'no club here has a side with a star to name'); }
  ok(H.scout(nation(8)).level === 5 && Object.keys(H.scout(H.get()).plan).length === 3, 'a national team has all of it');
}

// 3. Use This Plan
{
  const j = club(7); j.staff.sc = 3; H.tacSet(j, 'style', 'run'); H.tacSet(j, 'push', 'flanks'); const r = H.scout(j), was = JSON.parse(canon(j)); ok(!H.scoutSet(j, r), 'not the plan yet');
  ok(H.scoutUse(j) && canon(H.tac(j)) === canon({ shape:r.plan.shape, push:r.plan.push, style:'run' }) && H.scoutSet(j, H.scout(j)), 'the shape and the push set, the style, which a level 3 scout says nothing of, left as it was');
  const now = JSON.parse(canon(j)); delete now.tac; delete was.tac; ok(canon(now) === canon(was), 'and nothing else of the job changed');
  C.job = null; H.set(null); ok(H.scout(null) === null && H.scoutUse(null) === false, 'no job: nothing to use');
}

// 4. it draws nothing and changes nothing
{
  const hc = nation(6), a = canon(hc), before = rndCalls(); for (let i = 0; i < 20; i++) H.scout(hc); ok(canon(hc) === a && rndCalls() === before, 'twenty reports: the job to the byte as it was, no random number drawn');
}

// 5. the advice pays
{
  const M = process.env.QUICK ? 300 : 1200, all = [], by = {}, said = []; const share = (a, b, tac, weak, seed) => { let w = 0; for (let i = 0; i < M; i++) { const r = H.model(a, b, { seed:seed + i, weak, levers:tac ? [{ e:0, h:1, side:0, tac }] : [] }); w += r.score[0] > r.score[1] ? 1 : r.score[0] === r.score[1] ? 0.5 : 0; } return 100*w/M; };
  for (let s = 1; s <= 72; s++) {
    const hc = s % 2 ? club(100 + s, s % 11) : nation(100 + s, s % 5); if (hc.stage !== 'tests') continue; if (hc.staff) hc.staff.sc = 5;
    const f = H.ahead(hc), r = H.scout(hc), a = H.modelUs(hc, f, H.sheet(hc)), b = H.modelThem(f), seed = 900000 + s*5000, base = share(a, b, null, r.weak, seed), g = share(a, b, r.plan, r.weak, seed) - base;
    all.push(g); said.push(r.worth); (by['push ' + r.why.push] ||= []).push(share(a, b, { push:r.plan.push }, r.weak, seed) - base); if (r.plan.shape !== 'neutral') (by['shape ' + r.why.shape] ||= []).push(share(a, b, { shape:r.plan.shape }, r.weak, seed) - base); if (r.plan.style === 'run') (by['style run'] ||= []).push(share(a, b, { style:'run' }, r.weak, seed) - base);
  }
  const mean = v => v.reduce((x, y) => x + y, 0)/v.length, se = v => Math.sqrt(v.reduce((x, y) => x + (y - mean(v))**2, 0)/Math.max(1, v.length - 1)/v.length), say = v => `${mean(v).toFixed(2)} (${se(v).toFixed(2)}, ${v.length} matches)`;
  console.log(`Scout: the plan against the default tactics, wins in 100: ${say(all)}; said ${mean(said).toFixed(2)}; ${Object.entries(by).map(([k, v]) => k + ' ' + say(v)).join('; ')}`);
  ok(mean(all) > 2 && mean(all) - 4*se(all) > 0, `the plan wins ${mean(all).toFixed(1)} more in 100 than the usual game, over ${all.length} matches`);
  ok(mean(by['push weak']) > 2, `a push at the weak side: ${mean(by['push weak']).toFixed(1)}`);
  for (const k of ['shape quicker', 'shape slower']) if ((by[k] || []).length >= 5) ok(mean(by[k]) > 0.2, `${k}: ${mean(by[k]).toFixed(1)}`);
  ok(Math.abs(mean(all) - mean(said)) < 1, `what a level 5 scout says it is worth is what it is: ${mean(said).toFixed(1)} said, ${mean(all).toFixed(1)} won`);
}
C.job = null; H.set(null);
console.log(`Scout report: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

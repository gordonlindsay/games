// The hold sets the pass's length (src/passing.js, PASS_LEN; README.md, Long pass): the owner, 2026-12-19, "huge long passes happening at a
// tap. Tap should be near pass and longer hold longer pass". Staged passes through the real shownPass, the input path and doPass, then a census
// of bot matches, and PASS_LEN off playing exactly as 32643fa, the build before it.
//   1. the table, and PASS_LEN off as 32643fa (seeded matches on every level, Minis and Two Player, against pins taken from that build), and the same six pinned with it on (ON)
//   2. a tap: the nearest man on the stick's side within a tap's reach, never the man in space further out; nobody that close is No Support
//   3. the hold: nothing for LONG.arm, then the length grows to the age's max at PASS_LEN.full, the ring stepping out man by man (gold past
//      the nearest, his faint ring kept), and it throws itself at PASS_LEN.full through the real input path
//   4. by age: Minis, Juniors and Adults reach their own max, a hold included
//   5. the ball: its pace and its flight time both grow with the length, the arc too up to its top, and a skip pass still loops over the man
//      it skips; 5b. an ordinary pass stays under the 2.3m an interceptor reaches, so a defender under its middle gets his roll at every length
//      (as with it off), and a skip pass still loops over him
//   6. the CPU keeps to the same max (bestReceiver, pickReceiver, pickLong, the team plan's outlet)
//   7. census: bot matches on each age, every tap inside a tap's reach and every pass inside the max; 7b. the Dummy sells to support past a
//      tap's reach, out to the old 22m (a dummy throws nothing)
//   8. the drawing: the length filling round the passer's ring, the ball spinning in the air, its soft shadow, the passer's follow-through,
//      and its cost over whole matches on Mid and Top (tools/camera.mjs measures its seeded matches with PASS_LEN off)
// node tools/pass-length.mjs           (VERBOSE=1 lists every check)
// node tools/pass-length.mjs --pins    prints this build's fingerprints with PASS_LEN on (ON) and off; GAME=<32643fa>/index.html node tools/pass-length.mjs --pins gives OFF
process.env.SEED ??= '31';
const { T, flickInputs, reseed, rndCalls, bot, ruckBeforeUseIt, getPastBefore } = await import('./harness.mjs');
flickInputs();   // its pins are older than the runner's moves (MOVES.run, 24 Dec 2026)
const before = fn => ruckBeforeUseIt(getPastBefore(fn));   // the ruck as it was before Use It and a won Get Past's old exit (MOVES.past off), both 19 Dec 2026
const C = T.contact, S = T.sides, X = T.teams, D = T.debug, STEP = T.STEP, M = () => T.M, P = C.PASS_LEN;
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else failed++; if (!cond || process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const fnv = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const near = (a, b, e) => Math.abs(a - b) <= e, hyp = Math.hypot;

// 1. the table, and PASS_LEN off as 32643fa
const play = (seed, o) => { reseed(seed); const r = rndCalls(); T.newMatch(X.NATIONS[0], X.NATIONS[3], { halfLen:90, headless:true, humans:[true, false], duels:'live', ...o }); let n = 0; while (!M().over && n < 200000) { if (!o.humans || o.humans[0]) bot(0); if (o.humans && o.humans[1]) bot(1); T.update(STEP); n++; } return fnv(JSON.stringify([M().score, M().tries, M().stats, n, rndCalls() - r])); };
const pins = () => [play(61, { diff:0, arcade:true }), play(62, { diff:1, arcade:true }), play(63, { diff:2 }), play(64, { diff:0, arcade:true, kids:true, kidsR:0.5 }),
  play(65, { arcade:true, duels:'off', humans:[true, true], levels:[1, 1] }), play(66, { auto:true, humans:[false, false], diff:1 })].join(' ');   // Juniors, Adults, Professional (a tool's match), Minis, Two Player, AI v AI
if (process.argv.includes('--pins')) { if (P) { P.on = true; console.log(`ON '${pins()}'`); P.on = false; } console.log(`OFF '${pins()}'`); process.exit(0); }
// Re-pinned 20 Dec 2026 for Easy's arrow on the posts (src/goal-kicks.js makeGoal and aimAt, kickBot reading the path): the Juniors entry moved, every other entry held; EASY_AIM=preset gives every old pin back exactly
// Re-pinned again 20 Dec 2026 for Easy's with-ball sprint, x1.06 to x1.03 (SPRINT.mulBall[0], src/duels.js; Kids keeps x1.06, SPRINT.kidsBall): every entry
// with a person carrying on Easy moved, the rest held; SPRINT='{"mulBall":[1.06,1.06,1.05]}' gives the arrow's pins above back exactly
// Re-pinned again 20 Dec 2026 for the review's fix to kickBot's path reader (tools/harness.mjs readPath: he reads the end dot at the band of
// each aim he tries, as the game redraws it): the Juniors entry moved, the rest held; PATH_READ=aim0 gives the sprint's pins above back exactly
// Re-pinned again 20 Dec 2026 for the sprint review's fix (a CPU side's carrier keeps the old with-ball burst, SPRINT.cpuBall, src/duels.js,
// so the trim to x1.03 is yours alone): the Juniors entry moved, the rest held; SPRINT='{"cpuBall":[1.03,1.06,1.05]}' gives the path reader's pins above back exactly
const OFF = '1v4fag8 58ottf supju7 3tzz0f q8qzyn dj7tym';   // GAME=<32643fa>/index.html node tools/pass-length.mjs --pins
const ON = '18xrg2v s8eoij e5mahk snuaob i2rxf2 1r19laj';   // the same six with PASS_LEN on, as this build ships (ee1c4fd's review): the other tools pin their matches with it off, so these are the shipped game's. Re-pin only from a change that moves them on purpose
// Re-pinned when an ordinary pass's arc was capped at PASS_LEN.top (the review of 2026-12-19, 5b): Adults (62) and AI v AI (66) each have an
// ordinary pass (18.0m and 13.8m) that the uncapped arc carried over a defender's 2.3m reach and the capped one does not, so he gets his roll
// there. With the cap lifted (PASS_LEN='{"top":99}' node tools/pass-length.mjs --pins) this build gives the pin before it,
// '1v6xehz 1j3df0t 1472fvz snuaob 1wen51f yfiav5', exactly
// Re-pinned 19 Dec 2026 for the ruck's Use It (RUCKPICK.wide 4/3/2, useIt): Juniors, Adults, Professional and Two Player moved (were
// 1v6xehz hfl28m 1472fvz and 1wen51f), Minis and AI v AI did not; RUCKPICK='{"wide":[5,4,3],"useIt":0}' gives the old ON back. OFF is
// 32643fa's own, so it is taken with the ruck as it was before Use It (ruckBeforeUseIt: the box 5/4/3m, no Use It); tools/contact.mjs checks the ruck
// Re-pinned 19 Dec 2026 for a won Get Past's hand-back (MOVES.past: just past the tackler, the burst built over 0.5s): Professional moved (was
// imzq09), the rest did not; MOVES='{"past":{"on":false}}' gives the old ON back. OFF is taken with the old exit too (getPastBefore); tools/edge.mjs checks the exit
P.on = true;   // this tool pins it on, whatever the env says (a gate run with PASS_LEN='{"on":false}' still checks it)
ok(P.on && JSON.stringify(P.tap) === '[9,9.5,10]' && JSON.stringify(P.max) === '[12,15,18]' && P.over === 1.5 && P.full === 0.75, 'on, a tap reaches 9, 9.5 and 10m (Minis, Juniors, Adults), a full hold 12, 15 and 18m at 0.75s, 1.5m of give');
{ const on = pins(), was = before(pins)(); P.on = false; const off = before(pins)(); P.on = true;
  ok(off === OFF, `PASS_LEN off: Juniors, Adults, Professional, Minis, Two Player and AI v AI play as 32643fa, draw for draw (${off}, pinned ${OFF})`);
  ok(was.split(' ').every((v, i) => v !== OFF.split(' ')[i]), 'and with it on every one of them plays differently (the ruck as 32643fa had it, so the hold alone)');
  ok(on === ON, `PASS_LEN on: the same six play as pinned (${on}, pinned ${ON})`); }

// staging: the carrier of team 0 at (60, 35) running upfield, his teammates where a test puts them (back: metres behind, wide: across, + is screen down), the other side 45m+ away
const team = id => ({ id, name:id, kit:'#1a1a1a', trim:'#f2efe6', pace:3, power:3, handling:3, kicking:3 });
const fresh = (o = {}) => { T.newMatch(team('TA'), team('TB'), { halfLen:240, diff:o.diff ?? 1, headless:true, duels:'off', humans:o.humans || [true, false], kids:!!o.kids }); const m = M(); m.phase = 'play'; m.set = null; m.clock = 30; m.dclock = 100; return m; };
function stage(men) {
  const m = M(), P2 = m.players, own = P2.filter(p => p.team === 0), opp = P2.filter(p => p.team === 1);
  for (const p of P2) Object.assign(p, { vx:0, vy:0, down:0, tcd:0, side:-1, boost:0, boostMul:1, hold:2, drop:null, quick:false, bind:null, offside:0, sprint:0, sprinting:false, stumble:0, wf:0, fend:0, think:0, fx:p.team ? -1 : 1, fy:0 });
  own.forEach((p, i) => { p.x = 8; p.y = 4 + i*4; });
  opp.forEach((p, i) => { p.x = 112; p.y = 4 + i*4; });
  const c = own[0]; Object.assign(c, { x:60, y:35, vx:6 });
  const at = men.map((w, i) => Object.assign(own[i + 1], { x:60 - w[0], y:35 + w[1], vx:3 }));
  const b = m.ball; Object.assign(b, { state:'held', carrier:c, f:null, last:0, kickInfo:null, x:c.x + 0.55, y:c.y, z:1, vx:0, vy:0, vz:0 });
  m.poss = 0; m.contact = null; m.duelPending = null; m.cut = null; m.hooter = false;
  S.setCtrl(0, c);
  for (const s of m.side) { s.pass = null; s.charging = false; }
  const i = S.inputOf(0); i.jx = i.jy = 0; i.aPressed = i.bPressed = i.cPressed = false; i.aDown = i.bDown = i.cDown = false; i.keys.clear();
  return { c, at };
}
const hold = t => { S.side(0).pass = t == null ? null : t === 'tap' ? { mode:'tap', to:null, t:0 } : { mode:'hold', to:null, t }; };
const shown = (stick, t) => { const i = S.inputOf(0); i.jx = 0; i.jy = stick; hold(t); const s = C.shownPass(M().ball.carrier); hold(null); i.jy = 0; return s; };
const said = () => M().tags.map(t => t.text || t.t || '').join('|') + '|' + JSON.stringify(M().say || '');

// 2. a tap
fresh();
{ const { c, at:[a, b2, far] } = stage([[3, 4], [4, 9], [5, 15]]);
  const free = C.pressure(far) > C.pressure(a);
  M().players.find(p => p.team === 1).x = a.x + 1.2; M().players.find(p => p.team === 1).y = a.y;   // a defender beside the nearest man, the far man in space
  ok(free, 'staged: the far man has more space than the nearest');
  const s = shown(1, 'tap'); ok(s.to === a && !s.gold, `a tap goes to the nearest man on the stick's side (${s.to === a ? 'the nearest' : s.to === far ? 'the far man' : 'another'}), not the man in space 15m off`);
  ok(C.pickReceiver(c, 1, 22) === far || C.pickReceiver(c, 1, 22) === b2, 'where the old pick took the man with more space');
  const n = shown(0, 'tap'); ok(n.to === a, 'with the stick level it is the nearest man too');
  const pl = C.passPlan(c, 1, 0); ok(pl.to === a && pl.skip === null && near(pl.len, hyp(a.x - c.x, a.y - c.y), 1e-9), `a tap's length is his distance (${pl.len.toFixed(2)}m)`);
  const other = shown(-1, 'tap'); ok(other.to === a, 'with nobody on the other side, the tilt takes the side that has a man (as before)'); }
fresh();
{ const { c, at:[a, b2] } = stage([[3, -5], [4, 6]]);
  ok(shown(1, 'tap').to === b2 && shown(-1, 'tap').to === a, 'a man on each side: the tilt picks the side, then the nearest on it'); }
fresh();
{ const { c, at:[a] } = stage([[4, 13]]);
  const d0 = hyp(a.x - c.x, a.y - c.y);
  ok(d0 > P.tap[2] + P.over && shown(1, 'tap').to === null, `a lone man ${d0.toFixed(1)}m away is out of a tap's reach: No Support`);
  ok(shown(1, P.full).to === a, 'and a full hold reaches him');
  S.inputOf(0).jy = 1; M().players[0].hold = 2; S.side(0).pass = { mode:'tap', to:null, t:0 }; T.update(STEP); S.inputOf(0).jy = 0;
  ok(M().ball.state === 'held' && M().ball.carrier === c, 'the tap throws nothing'); }

// 3. the hold
fresh();
{ const { c, at:[a, b2, f] } = stage([[3, 4], [4, 9], [5, 15]]);
  const d = [a, b2, f].map(q => hyp(q.x - c.x, q.y - c.y));
  ok(C.passFill({ mode:'hold', t:C.LONG.arm - 0.01 }) === 0 && near(C.passFill({ mode:'hold', t:(C.LONG.arm + P.full)/2 }), 0.5, 1e-9) && C.passFill({ mode:'hold', t:P.full }) === 1, `nothing fills for the tap's ${C.LONG.arm}s, then the length fills to full at ${P.full}s`);
  const seq = []; let last = null, steps = 0, back = false;
  for (let t = 0; t <= P.full + 1e-9; t += STEP) { const s = shown(1, t); if (s.to !== last) { seq.push(s.to); if (last && hyp(s.to.x - c.x, s.to.y - c.y) < hyp(last.x - c.x, last.y - c.y)) back = true; last = s.to; } steps++; }
  ok(seq.length === 3 && seq[0] === a && seq[1] === b2 && seq[2] === f && !back, `the ring steps out man by man as the hold grows: ${seq.map(q => [a, b2, f].indexOf(q) + 1).join(', ')} (${d.map(v => v.toFixed(1)).join(', ')}m)`);
  const mid = shown(1, C.LONG.arm + (P.full - C.LONG.arm)*((d[1] - d[0])/(P.max[2] - d[0])));
  ok(mid.to === b2 && mid.gold && mid.skip === a, 'a medium hold finds the second man: gold, with the nearest man\'s faint ring');
  const full = shown(1, P.full); ok(full.to === f && full.gold && full.skip === a && near(full.len, P.max[2], 1e-9), `a full hold is the ${P.max[2]}m pass, the skip to the far man`);
  ok(shown(1, C.LONG.arm).to === a && !shown(1, C.LONG.arm).gold, 'inside the tap\'s window a hold is still the tap');
  ok(D.cueOf(0) === null, 'no cue while nothing is held');
  // through the real input: press, hold, and it throws itself at PASS_LEN.full to the far man, as a long pass
  const i = S.inputOf(0); i.jy = 1; i.aPressed = true; i.aDown = true;
  let n = 0, label = null, fill = 0; while (M().ball.state === 'held' && n < 120) { T.update(STEP); n++; const p = S.side(0).pass; if (p && C.passFill(p) > 0.4 && !label) label = D.cueOf(0); if (p) fill = Math.max(fill, C.passFill(p)); }
  i.aDown = false; i.jy = 0;
  const f2 = M().ball.f;
  ok(M().ball.state === 'air' && f2 && f2.target === f && f2.long && near(n*STEP, P.full, 2*STEP), `held down, it throws itself at ${(n*STEP).toFixed(3)}s (${P.full}) to the far man as a long pass`);
  ok(label === 'Long' && fill > 0.95, `the button reads Long once the hold reaches past the nearest man, and fills (${label}, ${fill.toFixed(3)})`); }
fresh();
{ const { c, at:[a, b2] } = stage([[3, 4], [4, 9]]);
  const i = S.inputOf(0); i.jy = 1; i.aPressed = true; i.aDown = true;
  for (let k = 0; k < 6; k++) T.update(STEP);   // a finger down for 0.1s, inside the tap's window
  i.aDown = false; T.update(STEP); i.jy = 0;
  ok(M().ball.state === 'air' && M().ball.f.target === a && !M().ball.f.long, 'a quick press and lift is the tap, to the nearest man'); }

// 4. by age
for (const [name, o, k] of [['Minis', { kids:true, diff:0 }, 0], ['Juniors', { diff:0 }, 1], ['Adults', { diff:1 }, 2], ['Professional', { diff:2 }, 2]]) {
  fresh(o);
  const { c, at:[a, b2, f] } = stage([[3, 4], [5, P.max[k] - 5.5], [6, P.max[k] + 3]]);
  const dB = hyp(b2.x - c.x, b2.y - c.y), dF = hyp(f.x - c.x, f.y - c.y);
  const full = shown(1, P.full);
  ok(C.passReach(0, 'max') === P.max[k] && C.passReach(0, 'tap') === P.tap[k], `${name}: a tap reaches ${P.tap[k]}m, a full hold ${P.max[k]}m`);
  ok(full.to === b2 && full.len === P.max[k], `${name}: a full hold reaches the man at ${dB.toFixed(1)}m and not the one at ${dF.toFixed(1)}m`);
  ok(shown(1, 'tap').to === a, `${name}: a tap is the nearest man`);
}

// 5. the ball
fresh();
{ const n = M().nat[0], out = [];
  for (const w of [[2, 4], [3, 8], [4, 12], [5, 16.5]]) {
    const { c, at:[r] } = stage([w]); const dd = hyp(r.x - c.x, r.y - c.y);
    C.doPass(c, r); const f = M().ball.f, len = hyp(f.x1 - f.x0, f.y1 - f.y0); out.push({ dd, len, T:f.T, v:len/(f.T - 0.06), H:f.H });
  }
  const up = k => out.every((o, i) => !i || o[k] > out[i - 1][k]);
  const capped = o => Math.min(P.top, P.arc[0] + P.arc[1]*o.len);
  ok(up('T') && up('v') && out.every((o, i) => !i || o.H > out[i - 1].H || o.H === P.top), `flight time and pace grow with the length, the arc too until its top of ${P.top}m: ${out.map(o => `${o.len.toFixed(1)}m ${o.T.toFixed(2)}s ${o.v.toFixed(1)}m/s ${o.H.toFixed(2)}m`).join('; ')}`);
  ok(out[0].T > 0.2 && out[0].T < 0.5 && out[3].T > 0.7 && out[3].T < 1.4, `a short pass is quick and a long spin pass takes its time (${out[0].T.toFixed(2)}s, ${out[3].T.toFixed(2)}s)`);
  ok(out.every(o => near(o.H, capped(o), 1e-9)) && out[0].H < P.top && out[3].H === P.top, 'the arc is PASS_LEN.arc by the distance, no more than PASS_LEN.top');
  const { c, at:[a, f] } = stage([[3, 4], [5, 15]]); C.doPass(c, f, { long:true, skip:[a] }); const L = M().ball.f, lenL = hyp(L.x1 - L.x0, L.y1 - L.y0);
  ok(L.long && near(L.H, Math.min(6.4, 1.5 + lenL*0.11), 1e-9) && L.H > P.arc[0] + P.arc[1]*lenL, `a skip pass still loops over the man it skips (${L.H.toFixed(2)}m)`);
  const deep = o => { fresh(o); const k = stage([[8, 6]]); C.doPass(k.c, k.at[0]); return M().ball.f.T; };   // a man deep enough that the law never caps the pace
  const tA = deep({}), tK = deep({ kids:true, diff:0 });
  ok(tK > tA + 0.02, `Minis' passes hang longer on the flight lever (${tK.toFixed(3)}s against ${tA.toFixed(3)}s over 10m)`);
  P.on = false; fresh(); const o = stage([[4, 12]]); C.doPass(o.c, o.at[0]); ok(M().ball.f.H === 0.5, 'off: the old flat 0.5m arc'); P.on = true; }

// 5b. an ordinary pass stays interceptable all the way, as the flat 0.5m pass was (the review of 2026-12-19: an arc of 0.3m + 0.072m a metre
// took any pass over about 12.5m above ball.js's 2.3m reach for the middle of its flight). A defender stood on the line under the middle of the
// flight, held there: the ball comes within his reach low enough for him to get his roll at every length up to the max, on and off alike; a
// skip pass still loops over him (its own exemption in the middle of the flight)
{ const under = (w, on, o = {}) => {
    P.on = on; fresh(); const { c, at:[r] } = stage([w]); C.doPass(c, r, o); const b = M().ball, f = b.f;
    const q = M().players.find(p => p.team === 1), mx = (f.x0 + f.x1)/2, my = (f.y0 + f.y1)/2;
    let rolled = false, top = 0;
    for (let n = 0; n < 200 && b.state === 'air' && b.f === f; n++) {
      Object.assign(q, { x:mx, y:my, vx:0, vy:0, down:0, offside:0, tcd:9 }); r.x = f.x1; r.y = f.y1;
      T.update(STEP); top = Math.max(top, b.f === f ? b.z : 0); if (f.rolled.has(q) || b.carrier === q) rolled = true;
    }
    P.on = true; return { len:hyp(f.x1 - f.x0, f.y1 - f.y0), H:f.H, peak:1.1 + f.H, top, rolled };
  };
  const res = [[3, 8], [3, 11.5], [4, 13], [4, 15], [5, 16.5]].map(w => ({ on:under(w, true), off:under(w, false) }));
  ok(res.every(r => r.on.peak < 2.3 && r.on.top < 2.3), `with it on an ordinary pass never rises past 2.3m: peaks ${res.map(r => `${r.on.len.toFixed(1)}m ${r.on.peak.toFixed(2)}m`).join(', ')}`);
  ok(res.every(r => r.on.rolled && r.off.rolled), `a defender under the middle of its flight gets his roll at every length, as with it off (${res.map(r => `${r.on.len.toFixed(1)}m ${r.on.rolled ? 'yes' : 'no'}/${r.off.rolled ? 'yes' : 'no'}`).join(', ')})`);
  { P.on = true; fresh(); const k = stage([[4, P.max[2] - 0.5]]); const d0 = hyp(k.at[0].x - k.c.x, k.at[0].y - k.c.y); C.doPass(k.c, k.at[0]); const f = M().ball.f; ok(!f.long && 1.1 + f.H < 2.3, `a hold to a lone man ${d0.toFixed(1)}m away (no skip, so not a long pass) peaks at ${(1.1 + f.H).toFixed(2)}m, under the reach too`); }
  const skip = under([5, 15], true, { long:true });
  ok(!skip.rolled && skip.peak > 2.3, `a skip pass still loops over the man in the middle (${skip.peak.toFixed(2)}m, no roll)`); }

// 6. the CPU keeps to the same max
for (const [name, o, k] of [['Juniors', { diff:0 }, 1], ['Adults', { diff:1 }, 2]]) {
  fresh(o);
  const { c, at:[a, f] } = stage([[3, 4], [4, P.max[k] + 1.5]]);
  const crowd = M().players.find(p => p.team === 1); crowd.x = a.x + 1; crowd.y = a.y;
  c.team = 0; const r = C.pickReceiver(c, 0), lg = C.pickLong(c, 0, a);
  ok(r !== f && lg !== f, `${name}: pickReceiver and pickLong never reach the man at ${hyp(f.x - c.x, f.y - c.y).toFixed(1)}m`);
  ok(C.passMax(0, 32) === P.max[k] && C.passMax(0, 9) === 9, `${name}: every pass range is capped at ${P.max[k]}m (an offload's 9m stays)`);
}

// 7. census: bot matches on each age, every pass the CPU throws inside the max and every tap of yours inside a tap's reach
for (const [name, o, k] of [['Minis', { diff:0, kids:true, kidsR:0.5 }, 0], ['Juniors', { diff:0 }, 1], ['Adults', { diff:1 }, 2], ['Professional', { diff:2 }, 2]]) {
  const st = { cpu:0, cpuLong:0, you:0, youLong:0, worstCpu:0, worstTap:0 };
  for (const seed of k ? [71, 72, 73] : [71, 72, 73, 74, 75, 76, 77, 78]) {   // the CPU has the ball little against Minis
    reseed(seed); T.newMatch(X.NATIONS[0], X.NATIONS[3], { halfLen:120, headless:true, humans:[true, false], duels:'live', ...o });
    for (let n = 0; n < 200000 && !M().over; n++) {
      const b = M().ball, was = b.state === 'held' ? b.carrier : null, press = S.side(0).pass;
      bot(0); T.update(STEP);
      const f = M().ball.f;
      if (!was || M().ball.state !== 'air' || !f || f.kind !== 'pass' || f.t > STEP*1.01 || f.sure) continue;
      const dd = hyp(f.target.x - was.x, f.target.y - was.y);
      if (f.team === 1) { st.cpu++; st.worstCpu = Math.max(st.worstCpu, dd); if (dd > P.max[k] + 0.5) st.cpuLong++; }
      else if (was.team === 0 && !was.bind) { st.you++; st.worstTap = Math.max(st.worstTap, dd); if (dd > P.tap[k] + P.over + 1.6) st.youLong++; }
    }
  }
  ok(st.cpu >= 3 && st.cpuLong === 0, `${name}: the CPU's ${st.cpu} passes all inside ${P.max[k]}m (longest ${st.worstCpu.toFixed(1)}m)`);
  ok(st.you > 5 && st.youLong === 0, `${name}: the bot's ${st.you} taps all inside a tap's reach of ${P.tap[k] + P.over}m, with the 1m kept for a press held through the catch and the step's run (longest ${st.worstTap.toFixed(1)}m)`);
}

// 7b. the Dummy shows the pass and throws nothing, so the hold's length has no say in it: with nobody inside a tap's reach it still sells to
// a man out to the age's longest pass, as the CPU's Dummy (the review of 2026-12-19: shownPass's tap reach of 11.5m had killed it for support 13m wide;
// the second review: not out to the old 22m, a pass no full hold could throw),
// through the real input path (a run, the stick pulled back and pushed on, as tools/moves.mjs) and the Dummy card's trigger
{ const KD = C.MOVES.dummy, bite0 = KD.bite.slice(); KD.bite = [1, 1, 1];
  const dummy = (w, on) => {
    P.on = on; fresh(); const { c, at:[r] } = stage([w]); const q = M().players.find(p => p.team === 1), inp = S.inputOf(0); inp.gest = null;
    const hold = () => { Object.assign(q, { x:c.x + 5, y:c.y, vx:0, vy:0, tcd:9, down:0 }); };
    for (let n = 0; n < 30; n++) { inp.jx = 1; inp.jy = 0; hold(); c.x = 60; r.x = 60 - w[0]; r.y = 35 + w[1]; T.update(STEP); }
    for (const f of [[0.6, 0], [0.2, 0], [0.1, 0], [0.1, 0], [0.5, 0], [0.9, 0]]) { inp.jx = f[0]; inp.jy = f[1]; hold(); T.update(STEP); }
    inp.jx = 0; const out = { d:hyp(r.x - c.x, r.y - c.y), n:M().stats.dummies0 || 0, sold:M().stats.sold0 || 0, to:q.biteTo === r, tap:C.shownPass(c).to };
    P.on = true; return out;
  };
  const near1 = dummy([3, 6], true), wide = dummy([2, 13], true), long = dummy([3, 16.5], true), far = dummy([3, 20], true), off = dummy([3, 20], false);
  KD.bite = bite0;
  ok(near1.n === 1 && near1.to, `support ${near1.d.toFixed(1)}m away (a tap's reach): back and on is a Dummy, sold onto him`);
  ok(wide.n === 1 && wide.sold === 1 && wide.to && wide.tap === null, `support ${wide.d.toFixed(1)}m wide, past a tap's reach (no ring for a tap): still a Dummy, sold onto him (${wide.n}/${wide.sold})`);
  ok(long.n === 1 && long.to, `out to the age's longest pass: ${long.d.toFixed(1)}m on Adults (${long.n})`);
  ok(far.n === 0 && off.n === 1, `but not past it: ${far.d.toFixed(1)}m is no Dummy (${far.n}), where with it off the old 22m reach still sells it (${off.n})`);
  fresh(); const { c } = stage([[2, 13]]); M().players.find(p => p.team === 1).x = 65; const r0 = rndCalls();
  ok(C.dummyTo(c) && C.shownPass(c).to === null && rndCalls() === r0, 'the man it shows it to needs no tap\'s ring, and finding him draws nothing'); }

// 8. the drawing
{
  fresh(); const { c, at:[a, b2] } = stage([[3, 4], [4, 9]]);
  const rad = Math.max(8, 0.95*Math.min(844/54, 390/36));
  const draw = () => { const calls = []; let stroke = '', width = 0, alpha = 1; globalThis.__ctxSpy = (name, args) => { if (name === 'strokeStyle') stroke = args[0]; else if (name === 'lineWidth') width = args[0]; else if (name === 'globalAlpha') alpha = args[0]; else calls.push({ name, args, stroke, width, alpha }); }; D.view(844, 390); D.render(STEP); globalThis.__ctxSpy = null; return calls; };
  S.side(0).pass = { mode:'hold', to:null, t:(C.LONG.arm + P.full)/2 };
  const meter = draw().filter(k => k.name === 'arc' && near(k.args[2], rad*2, 0.2));
  ok(meter.length === 1 && near(meter[0].args[4] - meter[0].args[3], Math.PI, 1e-6) && meter[0].width === 4, `a half hold fills half round the passer's ring (${meter.length ? (meter[0].args[4] - meter[0].args[3]).toFixed(3) : 'none'} radians)`);
  const SS = D.settings(), cam0 = SS.cam; SS.cam = 3; D.setMode('match');
  const ground = draw().filter(k => k.name === 'ellipse' && k.width === 4 && k.args[5] === -Math.PI/2);
  ok(ground.length === 1 && near(ground[0].args[6] - ground[0].args[5], Math.PI, 1e-6), `on Mid the same half hold fills half round him on the grass (${ground.length ? (ground[0].args[6] - ground[0].args[5]).toFixed(3) : 'none'} radians)`);
  S.side(0).pass = null;
  ok(!draw().some(k => k.name === 'ellipse' && k.width === 4 && k.args[5] === -Math.PI/2), 'and nothing there with no hold');
  SS.cam = cam0;
  ok(!draw().some(k => k.name === 'arc' && near(k.args[2], rad*2, 0.2)), 'and nothing with no hold');
  // a pass in the air: the seam rolls round, the laces show while they face up, and the shadow has its soft edge
  C.doPass(c, b2); draw();                                  // the frame after the throw notes the passer
  const seams = [];
  for (let k = 0; k < 12; k++) { T.update(STEP); const roll = C.passRoll(M().ball), calls = draw(), mv = calls.filter(q => q.name === 'moveTo'); seams.push({ roll, laces:mv.length }); if (k === 2) {
    const soft = calls.filter(q => q.name === 'ellipse' || q.name === 'fill'); ok(roll > 0 && soft.length > 0, 'the ball in the air turns on its long axis'); } }
  ok(seams.every(s => s.roll != null) && seams.every((s, i) => !i || s.roll > seams[i - 1].roll), `it keeps turning through the flight (${seams[0].roll.toFixed(2)} to ${seams[11].roll.toFixed(2)} radians)`);
  ok(new Set(seams.map(s => s.laces)).size > 1, 'its laces show only while they face up');
  ok(C.ART_ARMS.p === c, 'the passer is noted for his follow-through');
  const arms = () => { const calls = draw(); return calls.filter(q => q.name === 'lineTo').length; };
  const withArms = arms(); C.ART_ARMS.at -= 1; const without = arms(); C.ART_ARMS.at += 1;
  ok(withArms >= without + 2, `the follow-through draws his two arms, for ${C.ART_ARMS.t}s only (${withArms} lines, ${without} after)`);
  const r1 = C.passRoll(M().ball); fresh(); const s2 = stage([[5, 16.5]]); C.doPass(s2.c, s2.at[0]); for (let k = 0; k < 12; k++) T.update(STEP);
  ok(C.passRoll(M().ball) > r1, 'a long pass spins faster than a short one');
  P.on = false; ok(C.passRoll(M().ball) === null, 'off: no spin, the ball drawn as before'); P.on = true;
}

// 8b. the cost: whole bot matches on Mid (camera.mjs's budget, 847 calls a warm frame at 844x390) and on Top, each frame drawn with
// PASS_LEN on and again with it off over the same state: never a non-finite value, Mid's worst frame inside the budget, and a few calls more at most
{
  const SS = D.settings(), BB = T.behind, bad = []; let ops = 0;
  const fin = v => (typeof v === 'number' ? Number.isFinite(v) : Array.isArray(v) ? v.every(fin) : typeof v === 'string' ? !/NaN|Infinity/.test(v) : true);
  globalThis.__ctxSpy = (k, a) => { ops++; if (!a.every(fin)) bad.push(k); };
  for (const [cam, seed] of [[3, 26], [0, 13]]) {
    D.view(844, 390); D.setRM(false); reseed(seed); SS.cam = cam;
    T.newMatch(0, 1, { halfLen:240, diff:1, headless:true, duels:'off', arcade:true }); D.setMode('match'); D.setTwo(false);
    let worst = 0, worstOff = 0, extra = 0, warm = 0, air = 0;
    for (let n = 0; n < 5400 && !M().over; n++) {
      bot(0); const inp = S.inputOf(0); if (cam > 0 && !M().cut) { const x = inp.jx, y = inp.jy; inp.jx = y; inp.jy = -x; }
      T.update(STEP); const b0 = BB.BV.baked; D.render(STEP);
      if (cam && BB.BV.baked !== b0 || M().cut) continue;
      ops = 0; D.render(0); const on = ops; P.on = false; ops = 0; D.render(0); const off = ops; P.on = true;
      warm++; if (C.passRoll(M().ball) != null) air++;
      worst = Math.max(worst, on); worstOff = Math.max(worstOff, off); extra = Math.max(extra, on - off);
    }
    D.setMode('menu');
    const name = cam ? 'Mid' : 'Top';
    ok(warm > 3000 && air > 50, `${name}: a whole bot match measured (${warm} warm frames, ${air} with a pass in the air)`);
    ok(!cam || worst <= 847, `${name}: its worst warm frame with the pass drawing on is ${worst} calls (${worstOff} with it off)${cam ? ", inside camera.mjs's 847" : ""}`);
    ok(extra <= 28, `${name}: a frame takes ${extra} calls more at most, the same state drawn both ways: the follow-through's arms (11), the meter, the spin and the soft shadow, or the ring and cue on the man a tap now picks`);
  }
  globalThis.__ctxSpy = null;
  ok(!bad.length, `no non-finite value reaches the canvas (${[...new Set(bad)].join(', ')})`);
}

console.log(failed ? `${failed} failed, ${passed} passed` : `Pass length: ${passed} checks passed`);
process.exitCode = failed ? 1 : 0;

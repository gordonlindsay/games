// Snowy's automatic checks. Run with: node snowy-demo-7d4a/tools/check.mjs
// They need Node and nothing else, and exercise the scripts inside index.html.
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {read, scripts, load, game, random, pilot, ski} from './harness.mjs';

const html = read(), G = game(html), {Run, RangeGame} = G;
const modes = ['race', 'targets', 'chase'], levels = [0, 1, 2, 3];
let failed = 0, passed = 0;
function check(name, body) {
  const bad = [];
  try { body((ok, text) => { if (!ok) bad.push(text); }); } catch (err) { bad.push(err.stack); }
  if (bad.length) { failed++; console.log('FAIL  ' + name); bad.slice(0, 8).forEach(t => console.log('      ' + t)); if (bad.length > 8) console.log('      and ' + (bad.length - 8) + ' more'); }
  else { passed++; console.log('ok    ' + name); }
}
const near = (a, b, tolerance) => Math.abs(a - b) <= tolerance;
const idle = {steer: 0, tuck: 0, brake: 0, jump: false, shoot: false, jumpHeld: false, aimX: 0, aimY: 0, pointer: null};
const DT = 1 / 120;

check('every script on the page parses', ok => {
  scripts(html).forEach((s, i) => { try { new Function(s); } catch (err) { ok(false, 'script ' + (i + 1) + ': ' + err.message); } });
  ok(html.includes('id="flight-status"'), 'the page must keep id="flight-status" or it will not be saved for offline play');
});

// ---------------------------------------------------------------- the hills
check('slopes join smoothly and stay within limits', ok => {
  for (const mode of modes) {
    const c = Run.course(mode), at = (d, x = 0) => c.path(d, x);
    for (let d = 1; d < c.length - 1; d += .5) {
      const slope = (at(d - .01).y - at(d + .01).y) / .02, g = at(d).grade;
      ok(near(slope, g, .004), `${mode} ${d} m: height falls ${slope.toFixed(3)} but the gradient says ${g.toFixed(3)}`);
      ok(g < .36 && g > -.16, `${mode} ${d} m: gradient ${g.toFixed(2)}`);
    }
    for (const q of c.rows) if (q.type === 'station' || q.type === 'finish') ok(Math.abs(at(q.d).grade) < .005, `${mode} ${q.type} at ${q.d} m is not level`);
  }
  const c = Run.course('chase'), a = c.path(c.length - 1e-6), b = c.path(c.length + 1e-6);
  ok(near(a.y, b.y, .001) && near(a.grade, b.grade, .001), 'the chase does not join up with itself');
});
check('every event has real descents and climbs', ok => {
  for (const mode of modes) {
    const c = Run.course(mode); let steep = 0, climb = 0;
    for (let d = 0; d < c.length; d++) { const g = c.path(d).grade; if (g > .24) steep++; if (g < -.05) climb++; }
    ok(steep > c.length * .08 && climb > c.length * .05, `${mode}: ${steep} m steep, ${climb} m climbing`);
  }
});

// ---------------------------------------------------------- logs and landings
// Seconds of take-off time from which a jump at a steady speed clears a log.
function jumpWindow(c, q, v) {
  let first = null, last = null;
  const at = c.path(q.d, q.x).y;
  for (let t = .02; t < 1.6; t += .01) {
    const d = q.d - v * t, start = c.path(d, q.x).y;
    const rise = (c.path(d + .1, q.x).y - c.path(d - .1, q.x).y) * 5 * v;
    if (start + (rise + 7.6) * t - 8.5 * t * t - at >= .79) { first ??= t; last = t; }
  }
  return first === null ? 0 : last - first;
}
// The quickest anyone reaches each log: flat out, every ramp, every trick.
function fastest(mode) {
  const c = Run.course(mode), logs = new Map();
  for (const options of [{tuck: 1}, {tuck: 1, trick: [1, 0, .72]}, {tuck: 1, trick: [0, -1, .74]}, {tuck: 1, aim: false}, {tuck: 1, aim: false, trick: [1, 0, .72]}]) {
    const p = Run.racer(0, c, 1, 2), drive = pilot(Run, RangeGame, options);
    while (!p.ended && p.time < 100 && p.d < c.length) {
      const from = p.d, I = drive(p, DT);
      Run.step(p, I, DT); p.gap = 36;
      for (const q of c.rows) if (q.type === 'log' && q.d > from && q.d <= p.d) logs.set(q, Math.max(logs.get(q) || 0, p.v));
    }
  }
  return {c, logs};
}
check('every log leaves at least 0.55 s in which to jump', ok => {
  for (const mode of modes) {
    const {c, logs} = fastest(mode);
    for (const q of c.rows.filter(q => q.type === 'log')) {
      const top = logs.get(q);
      ok(top > 20, `${mode} log at ${q.d} m was never reached`);
      for (const v of [14, 18, 22, 26, 30, top].filter(v => v <= top)) {
        const w = jumpWindow(c, q, v);
        ok(w >= .55, `${mode} log at ${q.d} m, ${v.toFixed(1)} m/s: ${w.toFixed(2)} s`);
      }
    }
  }
});
check('a ramp always lands you before the next hazard', ok => {
  for (const mode of modes) for (const level of [0, 3]) {
    const c = Run.course(mode);
    for (const q of c.rows.filter(q => q.type === 'ramp')) for (const v of [16, 20, 24, 28, 32, 36]) {
      const p = Run.racer(0, c, level, 1);
      Object.assign(p, {d: q.d - .3, x: q.x, v, gap: 36});
      p.ground = c.path(p.d, p.x).y;
      const tuck = Math.min(1, Math.max(0, (v - 19) / 11));
      let t = 0, flew = false;
      while (t < 3 && !p.ended && !(flew && !p.air)) { Run.step(p, {...idle, tuck}, DT); t += DT; flew ||= p.air > 0; }
      ok(flew, `${mode} ramp at ${q.d} m did not launch at ${v} m/s`);
      const next = c.rows.find(o => o.d > q.d && (o.type === 'log' || o.type === 'boulder'));
      const room = next ? (next.d - p.d) / p.v : 9;
      ok(room > .3, `${mode} ramp at ${q.d} m, ${v} m/s: next hazard ${room.toFixed(2)} s after landing`);
      ok(t < 2, `${mode} ramp at ${q.d} m, ${v} m/s: ${t.toFixed(2)} s in the air`);
    }
  }
});
check('big jumps are big enough for a trick, even for a gentle skier', ok => {
  for (const mode of modes) {
    const r = ski(G, mode, 0, {tuck: 0}, {limit: 120});
    const big = r.flights.filter(f => f.big && f.air > 1);
    ok(big.length >= 4, `${mode}: only ${big.length} big jumps`);
    ok(Math.min(...big.map(f => f.air)) > 1.3, `${mode}: shortest ${Math.min(...big.map(f => f.air)).toFixed(2)} s`);
  }
});
check('no stutter: the skis never leave the snow for a moment only', ok => {
  for (const mode of modes) for (const tuck of [0, .3, .6, 1]) for (const aim of [true, false]) {
    const r = ski(G, mode, 1, {tuck, aim}, {limit: 90});
    for (const f of r.flights) ok(f.air >= .2, `${mode} tuck ${tuck}: ${f.air.toFixed(2)} s hop at ${f.d.toFixed(0)} m`);
  }
});
check('nobody passes 40 m/s', ok => {
  for (const mode of modes) for (const trick of [null, [1, 0, .72]]) {
    const r = ski(G, mode, 1, {tuck: 1, trick}, {limit: 90});
    ok(r.top <= 40.001, `${mode}: ${r.top.toFixed(1)} m/s`);
  }
});

// ------------------------------------------------------------- old and new
check('on flat snow, without tricks, the skiing is what it always was', ok => {
  let before;
  try {
    before = execFileSync('git', ['show', '4b954fb:snowy-demo-7d4a/index.html'], {cwd: fileURLToPath(new URL('.', import.meta.url)), maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore']}).toString();
  } catch { console.log('      (skipped: the original page is not in this copy of the history)'); return; }
  const Old = game(before);
  for (const mode of modes) {
    const old = Old.Run.course(mode);
    const path = old.path, flat = {...old, fall: 0, path: (d, x, out) => Object.assign(path(d, x, out), {grade: 0, tilt: 0, wall: 0, y: 0})};
    const a = Old.Run.racer(0, old, 0, 2), b = Run.racer(0, flat, 0, 2), rnd = random(7);
    let I = {...idle};
    for (let i = 0; i < 120 * 40 && !a.ended && !b.ended && !a.range && !b.range; i++) {
      if (i % 40 === 0) I = {...idle, steer: Math.round(rnd() * 2 - 1), tuck: rnd() < .5 ? 1 : 0, brake: rnd() < .1 ? 1 : 0};
      const jump = i % 170 === 20;
      Old.Run.step(a, {...I, jump}, DT); Run.step(b, {...I, jump}, DT);
      if (a.range || b.range) break;
      // One physics step of difference is allowed around a take-off, and the
      // two may cross the same row a moment apart.
      const crossing = old.rows.some(q => near(q.d, a.d % old.length, 1.5));
      if (!near(a.d, b.d, .6) || !near(a.x, b.x, .5) || !near(a.v, b.v, 1) || !near(a.y, b.y, .3) || !crossing && (a.hits !== b.hits || a.bumps !== b.bumps)) {
        ok(false, `${mode} at ${a.time.toFixed(2)} s: d ${a.d.toFixed(2)}/${b.d.toFixed(2)} x ${a.x.toFixed(2)}/${b.x.toFixed(2)} v ${a.v.toFixed(2)}/${b.v.toFixed(2)} y ${a.y.toFixed(2)}/${b.y.toFixed(2)} hits ${a.hits}/${b.hits} bumps ${a.bumps}/${b.bumps}`);
        break;
      }
    }
  }
});
check('the result does not depend on the frame rate', ok => {
  for (const mode of ['race', 'targets']) for (const options of [{tuck: .3}, {tuck: 1, aim: false, jump: false}]) {
    const runs = [30, 60, 120].map(fps => ski(G, mode, 1, options, {fps}));
    const times = runs.map(r => r.p.time);
    ok(Math.max(...times) - Math.min(...times) < .6, `${mode}: ${times.map(t => t.toFixed(2)).join(', ')} s at 30, 60 and 120 frames`);
  }
});

// ------------------------------------------------------------------ tricks
// Launch from a ramp and follow a list of [from, to, input] in seconds of air.
function flight(level, plan, {mode = 'race', ramp = 0, v = 26, until = 2.6, before = {}} = {}) {
  const c = Run.course(mode), q = c.rows.filter(q => q.type === 'ramp')[ramp], p = Run.racer(0, c, level, 1), events = [];
  Object.assign(p, {d: q.d - .6, x: q.x, v, gap: 30});
  p.ground = c.path(p.d, p.x).y;
  let landed = 0, air = 0;
  for (let t = 0; t < until; t += DT) {
    const now = p.air, I = {...idle, tuck: .4, ...(now ? {} : before)};
    for (const [from, to, extra] of plan) if (now >= from && now < to && now) Object.assign(I, extra);
    Run.step(p, I, DT, name => events.push(name));
    air = Math.max(air, p.air);
    if (air && !p.air && !landed) landed = t;
  }
  return {p, events, air};
}
const hold = (x, y, more = {}) => ({jumpHeld: true, aimX: x, aimY: y, ...more});
check('each trick is recognised and rewarded', ok => {
  const cases = [
    ['180 spin', [[.1, .42, hold(1, 0)]], 1], ['360 spin', [[.1, .8, hold(-1, 0)]], 2], ['540 spin', [[.05, 1.14, hold(1, 0)]], 3],
    ['Front flip', [[.1, .84, hold(0, -1)]], 3], ['Back flip', [[.1, .84, hold(0, 1)]], 3], ['Grab', [[.1, .7, hold(0, 0)]], 1],
    ['Double front flip', [[.02, 1.5, hold(0, -1)]], 4]
  ];
  for (const level of [1, 2, 3]) for (const [name, plan, size] of cases) {
    const {p, events} = flight(level, plan);
    ok(p.top?.name.startsWith(name), `level ${level} ${name}: got ${p.top?.name || events.join(' ')}`);
    ok(p.style === size * 20, `level ${level} ${name}: ${p.style} points`);
    ok(events.includes('trick') && !events.includes('wobble') && !events.includes('wipeout'), `level ${level} ${name}: ${events.join(' ')}`);
  }
});
check('a trick is worth less than a gate', ok => {
  const {p} = flight(1, [[.02, 1.5, hold(0, -1)]]);
  ok(p.style > 0 && p.style < 100, p.style + ' points');
});
check('a half-finished turn costs what the difficulty says', ok => {
  const late = [[.75, 3, hold(0, 1)]];
  for (let k = 0; k < 6; k++) {
    const plan = [[.7 + k * .08, 3, hold(0, 1)]];
    const cruise = flight(0, plan);
    ok(!cruise.events.includes('wobble') && !cruise.events.includes('wipeout') && !cruise.p.fall && !cruise.p.stun, 'Cruise was punished: ' + cruise.events.join(' '));
  }
  const sport = flight(1, late, {until: 1.9}), expert = flight(2, late, {until: 1.9}), black = flight(3, late, {until: 1.9});
  ok(sport.events.includes('wobble') && !sport.p.falls, 'Sport: ' + sport.events.join(' '));
  ok(expert.events.includes('wipeout') && expert.p.falls === 1, 'Expert: ' + expert.events.join(' '));
  ok(black.events.includes('wipeout') && black.p.falls === 1, 'Black: ' + black.events.join(' '));
  for (const r of [sport, expert, black]) ok(!r.p.style && !r.p.tricks, 'a bad landing still scored');
});
check('letting go in time rights the skier', ok => {
  for (const level of [1, 2, 3]) {
    const {events} = flight(level, [[.1, .62, hold(1, 0)]]);
    ok(!events.includes('wobble') && !events.includes('wipeout'), `level ${level}: ${events.join(' ')}`);
  }
});
check('10,000 random Cruise flights are never punished', ok => {
  const c = Run.course('race'), rnd = random(2026), ramps = c.rows.filter(q => q.type === 'ramp');
  let tricks = 0, flights = 0;
  for (let n = 0; n < 10000; n++) {
    const p = Run.racer(0, c, 0, 1), q = ramps[n % ramps.length], jump = n % 3 === 0;
    Object.assign(p, {d: jump ? 20 + rnd() * 1300 : q.d - .3, x: q.x, v: 12 + rnd() * 24, safe: 9});
    p.ground = c.path(p.d, p.x).y;
    let I = {...idle}, flew = false;
    for (let i = 0; i < 300; i++) {
      if (i % 15 === 0) I = {...idle, tuck: rnd(), steer: rnd() * 2 - 1, jumpHeld: rnd() < .75, aimX: Math.round(rnd() * 2 - 1), aimY: Math.round(rnd() * 2 - 1)};
      p.safe = 9;
      Run.step(p, {...I, jump: jump && !i}, DT, name => { if (name === 'wobble' || name === 'wipeout') ok(false, `flight ${n}: ${name}`); });
      flew ||= p.air > 0;
      if (flew && !p.air) break;
    }
    flights += flew; tricks += p.tricks;
    ok(!p.fall && !p.stun, `flight ${n}: fall ${p.fall} stun ${p.stun}`);
    ok(Number.isFinite(p.spin + p.flip + p.y + p.x + p.d), `flight ${n}: not a number`);
  }
  ok(tricks > 2000, `only ${tricks} tricks in ${flights} flights, so this proves little`);
});
check('Cruise always touches down facing along the slope', ok => {
  const rnd = random(5);
  for (let n = 0; n < 400; n++) {
    const from = rnd() * 1.4, to = from + rnd() * 1.4, x = Math.round(rnd() * 2 - 1), c = Run.course('race');
    const p = Run.racer(0, c, 0, 1), q = c.rows.filter(q => q.type === 'ramp')[n % 8];
    Object.assign(p, {d: q.d - .3, x: q.x, v: 16 + rnd() * 20}); p.ground = c.path(p.d, p.x).y;
    let last = null;
    for (let i = 0; i < 320; i++) {
      const air = p.air;
      Run.step(p, {...idle, ...(air > from && air < to ? hold(x, x ? 0 : 1) : {})}, DT);
      if (p.air) last = [p.spin, p.flip]; else if (last) break;
    }
    const off = Math.max(Math.abs(last[0] / 180 - Math.round(last[0] / 180)) * 180, Math.abs(last[1] / 360 - Math.round(last[1] / 360)) * 360);
    ok(off < 25, `flight ${n}: ${off.toFixed(0)} degrees out at touchdown`);
  }
});
check('steering, tucking and braking never start a trick by themselves', ok => {
  for (const level of levels) {
    // Holding a direction without the jump button.
    for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const r = flight(level, [[0, 3, {aimX: x, aimY: y, steer: x}]], {before: {aimX: x, aimY: y, steer: x}});
      ok(!r.events.includes('trick') && !r.p.falls, `level ${level}: direction alone did something`);
    }
    // A short tap of jump while carving or tucking hard.
    for (const [x, y] of [[1, 0], [0, -1], [0, 1]]) {
      const r = flight(level, [[0, .15, hold(x, y)], [.15, 3, {aimX: x, aimY: y}]], {before: hold(x, y)});
      ok(!r.p.falls && !r.events.includes('wobble') && !r.p.turns && !r.p.tricks, `level ${level}: a tap turned into ${r.events.join(' ')}`);
    }
    // A tuck held from before take-off, with jump held as well.
    const r = flight(level, [[0, 3, hold(0, -1)]], {before: {aimX: 0, aimY: -1}});
    ok(!/flip/.test(r.p.top?.name || ''), `level ${level}: a held tuck became a flip`);
  }
});
check('hopping on the spot earns nothing', ok => {
  const c = Run.course('race'), p = Run.racer(0, {...c, rows: []}, 1, 1);
  Object.assign(p, {d: 560, v: 22}); p.ground = c.path(p.d, 0).y;
  let hops = 0;
  for (let i = 0; i < 120 * 4; i++) {
    const jump = !p.air; hops += jump;
    Run.step(p, {...idle, jump, ...(p.air > .02 ? hold(1, 0) : {})}, DT);
    if (p.d > 590) break;
  }
  ok(hops >= 1 && !p.style && !p.kick, `${hops} hops: ${p.style} points, ${p.kick} s of speed`);
});
check('a pause in mid-air always lands level', ok => {
  for (const level of levels) for (const when of [.2, .5, .8, 1.1, 1.3]) for (const [x, y] of [[1, 0], [0, 1], [0, -1]]) {
    const c = Run.course('race'), q = c.rows.find(q => q.type === 'ramp'), p = Run.racer(0, c, level, 1), events = [];
    Object.assign(p, {d: q.d - .3, x: q.x, v: 26}); p.ground = c.path(p.d, p.x).y;
    for (let i = 0; i < 260; i++) {
      if (p.air > when && !p.steady) Run.steady(p);
      Run.step(p, {...idle, ...(p.air && p.air < when ? hold(x, y) : {})}, DT, n => events.push(n));
    }
    ok(!events.includes('wobble') && !events.includes('wipeout') && !p.falls && !p.style, `level ${level} paused at ${when}: ${events.join(' ')}`);
  }
});
check('after a wipeout the skier is safe, slow and soon moving again', ok => {
  const {p, events} = flight(2, [[.75, 3, hold(0, 1)]], {until: 4});
  ok(p.falls === 1 && !p.fall && !p.safe && p.v > 12, `falls ${p.falls} fall ${p.fall} v ${p.v.toFixed(1)}`);
  ok(events.filter(e => e === 'wipeout').length === 1, events.join(' '));
});
check('a trick in the chase wins ground, and a wipeout loses it', ok => {
  const plain = flight(2, [], {mode: 'chase', until: 1.9}).p.gap;
  const good = flight(2, [[.1, .8, hold(1, 0)]], {mode: 'chase', until: 1.9}).p;
  const bad = flight(2, [[.75, 3, hold(0, 1)]], {mode: 'chase', until: 1.9}).p;
  ok(good.gap > plain + .8 && good.gap < plain + 4, `trick ${(good.gap - plain).toFixed(1)} m`);
  ok(bad.gap < plain - 1.5, `wipeout ${(bad.gap - plain).toFixed(1)} m`);
  ok(Run.score(good) === Math.floor(good.d), 'the chase score is distance alone');
});
check('a finish in mid-air comes down without changing the score', ok => {
  const c = Run.course('race'), p = Run.racer(0, c, 1, 1);
  Object.assign(p, {d: c.length - 6, v: 28}); p.ground = c.path(p.d, 0).y;
  Run.step(p, {...idle, jump: true, jumpHeld: true}, DT);
  while (!p.ended) Run.step(p, {...idle, ...hold(0, 1)}, DT);
  const score = Run.score(p), up = p.y;
  for (let i = 0; i < 240; i++) Run.coast(p, DT);
  ok(up > .5 && p.y === 0 && Math.abs(p.flip % 360) < 1, `y ${up.toFixed(2)} to ${p.y}, flip ${p.flip}`);
  ok(Run.score(p) === score && p.d === c.length, 'the score moved');
});
check('stopping at a range in mid-air leaves nothing behind', ok => {
  const c = Run.course('targets'), p = Run.racer(0, c, 2, 1), q = c.rows.find(q => q.type === 'station');
  Object.assign(p, {d: q.d - 9, v: 26}); p.ground = c.path(p.d, 0).y;
  Run.step(p, {...idle, jump: true}, DT);
  for (let i = 0; i < 100 && !p.range; i++) Run.step(p, {...idle, ...hold(0, 1)}, DT);
  ok(p.range && !p.y && !p.air && !p.flip && !p.axis && near(p.ground, c.path(p.d, p.x).y, 1e-9), JSON.stringify({y: p.y, air: p.air, flip: p.flip, axis: p.axis}));
});

// ------------------------------------------------------------- whole runs
check('every event can be finished cleanly at every difficulty', ok => {
  for (const level of levels) {
    const race = ski(G, 'race', level, {tuck: .3}), blitz = ski(G, 'targets', level, {tuck: .3});
    ok(race.p.ended && race.p.hits === 32 && race.p.sections.length === 3, `race ${level}: ${race.p.hits} gates`);
    ok(blitz.p.ended && blitz.p.hits === 15 && blitz.p.sections.length === 3, `blitz ${level}: ${blitz.p.hits} hits`);
    const total = race.p.sections.reduce((n, x) => n + x.score, 0) + Run.timeBonus(race.p) + race.p.style;
    ok(total === race.score, `race ${level}: sections add up to ${total}, not ${race.score}`);
  }
});
check('20 random skiers per event never break the run', ok => {
  for (const mode of modes) for (let n = 0; n < 20; n++) {
    const rnd = random(100 + n), c = Run.course(mode), p = Run.racer(0, c, n % 4, 1);
    let I = {...idle};
    for (let i = 0; i < 120 * 90 && !p.ended; i++) {
      if (i % 20 === 0) I = {...idle, steer: rnd() * 2 - 1, tuck: rnd(), brake: rnd() < .15 ? 1 : 0, jumpHeld: rnd() < .5, aimX: Math.round(rnd() * 2 - 1), aimY: Math.round(rnd() * 2 - 1), shoot: rnd() < .3};
      Run.step(p, {...I, jump: rnd() < .02}, DT);
      I.shoot = false;
      const numbers = [p.x, p.d, p.y, p.v, p.vx, p.vy, p.alt, p.spin, p.flip, p.gap, p.kick, p.style];
      if (numbers.some(x => !Number.isFinite(x)) || p.y < 0 || p.y > 14 || Math.abs(p.x) > 12.2) { ok(false, `${mode} ${n} at ${p.d.toFixed(0)} m: ${numbers.map(x => +x.toFixed(2))}`); break; }
    }
  }
});

// ------------------------------------------------- controls and records
// Stand-ins for the parts of a browser that the control code touches.
function target() {
  const all = {};
  return {
    addEventListener(type, f) { (all[type] ||= []).push(f); },
    send(type, e = {}) { for (const f of all[type] || []) f({type, preventDefault() {}, cancelable: true, target: null, ...e}); }
  };
}
function storage(start = {}) {
  const map = new Map(Object.entries(start));
  return new Proxy({getItem: k => map.has(k) ? map.get(k) : null, setItem: (k, v) => void map.set(k, String(v)), removeItem: k => void map.delete(k)}, {
    ownKeys: () => [...map.keys()], getOwnPropertyDescriptor: (_, k) => map.has(k) ? {enumerable: true, configurable: true, value: map.get(k)} : undefined
  });
}
function controls(pads = []) {
  const window = Object.assign(target(), {innerWidth: 800, innerHeight: 400}), document = Object.assign(target(), {hidden: false, getElementById: () => null});
  const {Input} = load(html, ['Input'], window, {document, navigator: {getGamepads: () => pads}, localStorage: storage()});
  let now = 0;
  return {Input, window, frame(i = 0) { Input.update(now += 1 / 60); return {...Input.read(i)}; }, key: (code, on) => window.send(on ? 'keydown' : 'keyup', {code})};
}
check('a trick needs a press that began on the piste, on every device', ok => {
  const k = controls();
  k.Input.configure(1, 'auto');
  k.key('Space', true); k.frame(); k.Input.setPlaying(true);
  ok(!k.frame().jumpHeld, 'a key held from the menu started a trick');
  k.key('Space', false); k.key('Space', true); k.key('KeyA', true);
  let I = k.frame();
  ok(I.jump && I.jumpHeld && I.aimX === -1, `space and A: ${JSON.stringify(I)}`);
  I = k.frame();
  ok(!I.jump && I.jumpHeld, 'a held key must jump only once');
  k.key('Space', false);
  ok(!k.frame().jumpHeld, 'letting go of the key');
  k.key('Space', true); k.Input.setPlaying(false); k.Input.setPlaying(true);
  ok(!k.frame().jumpHeld, 'a key held through a pause started a trick');
  k.key('Space', false); k.key('KeyA', false);
  k.window.send('mousedown', {button: 2, clientX: 400, clientY: 200});
  ok(k.frame().jumpHeld, 'right mouse button');
  k.window.send('mousemove', {buttons: 0, clientX: 401, clientY: 200});
  ok(!k.frame().jumpHeld, 'mouse button let go outside the window');
  k.window.send('mousedown', {button: 2, clientX: 400, clientY: 200}); k.Input.setRange(0, true); k.frame(); k.Input.setRange(0, false);
  ok(!k.frame().jumpHeld, 'mouse button held through a range');

  const two = controls();
  two.Input.configure(2, 'keyboard'); two.Input.setPlaying(true);
  for (const code of ['ShiftRight', 'Enter', 'NumpadEnter']) {
    two.key(code, true); two.key('ArrowUp', true);
    const a = two.frame(0), b = two.frame(1);
    ok(!a.jumpHeld && !a.jump, `${code} reached player one`);
    ok(b.jumpHeld && b.aimY === -1, `${code} for player two: ${JSON.stringify(b)}`);
    two.key(code, false); two.key('ArrowUp', false);
  }

  const pad = {connected: true, index: 0, axes: [0, 0, 0, 0], buttons: Array.from({length: 16}, () => ({pressed: false, value: 0}))};
  const g = controls([pad]), press = (n, on) => pad.buttons[n] = {pressed: on, value: +on};
  g.Input.configure(1, 'pad'); g.frame(); press(0, true); g.frame(); g.Input.setPlaying(true); g.frame();
  ok(!g.frame().jumpHeld, 'a pad button held from the menu started a trick');
  press(0, false); g.frame(); press(0, true); pad.axes = [.9, 0, 0, 0];
  I = g.frame();
  ok(I.jump && I.jumpHeld && I.aimX > .5, `pad: ${JSON.stringify(I)}`);
  g.Input.setRange(0, true); g.frame(); g.Input.setRange(0, false); g.frame();
  ok(!g.frame().jumpHeld, 'a pad button held through a range');
  press(0, false); g.frame(); press(0, true);
  ok(g.frame().jumpHeld, 'pressing the pad button again');
});
check('on a phone only the jump thumb makes a trick', ok => {
  const window = Object.assign(target(), {innerWidth: 740, innerHeight: 342});
  // Boxes roughly where the real buttons are, on a 740 x 342 screen.
  const boxes = {'ski-stick': [11, 264, 72, 72], 'ski-tap': [666, 269, 62, 62], 'ski-touch': [0, 0, 740, 342]};
  const make = () => {
    const el = Object.assign(target(), {style: {setProperty() {}}, hidden: false, className: '', children: [], textContent: '', innerHTML: '',
      setAttribute() {}, appendChild(c) { this.children.push(c); return c; }, append(...c) { this.children.push(...c); }, replaceChildren() { this.children = []; },
      setPointerCapture() {}, hasPointerCapture: () => false,
      querySelector(q) { return (this.parts ||= {})[q] ||= make(); }, querySelectorAll(q) { return (this.many ||= {})[q] ||= [make(), make(), make(), make()]; },
      getBoundingClientRect() { const [left, top, width, height] = boxes[this.className.split(' ')[0]] || [0, 0, 0, 0]; return {left, top, width, height}; }});
    const on = new Set();
    el.classList = {add: c => on.add(c), remove: c => on.delete(c), contains: c => on.has(c), toggle(c, want = !on.has(c)) { want ? on.add(c) : on.delete(c); return want; }};
    return el;
  };
  const scene = make(), document = Object.assign(target(), {hidden: false, head: make(), createElement: make, getElementById: () => scene});
  const {TouchSki} = load(html, ['TouchSki'], window, {document, navigator: {maxTouchPoints: 5}});
  const p = {y: 0, c: {}, ended: false, range: null}, frame = tilt => { TouchSki.sync({playing: true, players: [p], tilt}); return TouchSki.read(0); };
  frame();
  const layer = scene.children.find(e => e.className === 'ski-touch');
  const touch = (type, id, x, y) => (type === 'pointerdown' ? layer : window).send(type, {pointerId: id, pointerType: 'touch', clientX: x, clientY: y});
  ok(frame({steer: 1, tuck: 1, brake: 0}) === null, 'tilt alone produced touch input');
  touch('pointerdown', 1, 697, 300);
  let I = frame();
  ok(I?.jump && I.jumpHeld && I.slide && !I.aimX && !I.aimY, `press: ${JSON.stringify(I)}`);
  I = frame();
  ok(I?.jumpHeld && !I.jump, `held still: ${JSON.stringify(I)}`);
  const aim = (x, y) => { touch('pointermove', 1, 697 + x, 300 + y); const I = frame(); return [I.aimX, I.aimY].join(); };
  ok(aim(12, 3) === '0,0', 'a small wobble of the thumb'); ok(aim(20, 3) === '1,0', 'slide right'); ok(aim(11, 3) === '1,0', 'direction dropped too early');
  ok(aim(18, 21) === '1,0', 'axis changed too easily'); ok(aim(6, 24) === '0,1', 'slide down'); ok(aim(2, -24) === '0,-1', 'slide up'); ok(aim(3, -4) === '0,0', 'back to the middle');
  touch('pointerdown', 2, 47, 300); touch('pointermove', 2, 70, 300);
  I = frame();
  ok(I.steer > .5 && I.jumpHeld && !I.aimX, `steering while grabbing: ${JSON.stringify(I)}`);
  touch('pointerup', 1, 697, 300);
  I = frame();
  ok(I.steer > .5 && !I.jumpHeld && !I.slide, `after letting go: ${JSON.stringify(I)}`);
  touch('pointerup', 2, 70, 300);
  ok(frame() === null, 'nothing touched');
});
check('records start afresh and the old ones are left alone', ok => {
  const old = {'snowy.1.v4.race.1': '{"score":9999,"time":1}', 'snowy.1.v4.chase.0': '{"score":5000,"time":9}'}, localStorage = storage(old);
  const window = load(html, ['Run', 'RangeGame', 'SkiRecords'], {}, {localStorage}), {SkiRecords} = window;
  ok(SkiRecords.restarted() && SkiRecords.read('race', 1, 1) === null, 'an old record showed up');
  const {p} = ski(window, 'race', 1, {tuck: .4, trick: [1, 0, .72]});
  p.seat = 0; SkiRecords.attach(p, false); SkiRecords.update(p);
  const best = SkiRecords.read('race', 1, 1);
  ok(best?.score === Run.score(p) && best.sections.every(Boolean) && p.style > 0, JSON.stringify(best));
  for (const k in old) ok(localStorage.getItem(k) === old[k], `${k} was changed`);
  ok(Object.keys(localStorage).every(k => old[k] || k.startsWith('snowy.1.v5.')), Object.keys(localStorage).join());
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;

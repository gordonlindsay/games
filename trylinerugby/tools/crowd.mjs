// The crowd's excitement (src/sound.js: crowdTarget, crowdStep, crowdFrame) and the silent time up (the owner, 2026-12-19: "Crowd noises need to be
// more realistic. Home crowd growing louder when running towards tryline for example" and "Stop the time up buzzer sound").
// The reading off the play, its build towards the line, home against away, pace and a clear run, the murmur at a stoppage, the smooth step, the groan,
// the relief and the hold after a home score; then the real bed under a match on the audio stand-in of tools/sound.mjs: the stage on the recorded and
// synthesised crowd alike, moved only by setTargetAtTime, upstream of the ground's mood and the booth's ducking; and no horn when the clock runs out or the
// Golden Try starts. Nothing here may change the match or draw a random number. Exits 1 on any failure.
// node tools/crowd.mjs
process.env.SEED ??= '19';
import fs from 'node:fs';
import vm from 'node:vm';
const pcm = fs.readFileSync(new URL('./sound.mjs', import.meta.url), 'utf8');
const audio = vm.runInNewContext(pcm.slice(pcm.indexOf('const bad = []'), pcm.indexOf('const voiceNodes')) + ';({makeFake,bad})');
const { Ctx } = audio.makeFake();
globalThis.AudioContext = class extends Ctx {
  constructor() { super(); this.sampleRate = 48000; }      // a real rate, so the tone's top is not cut at the stand-in's 8 kHz
  createStereoPanner() { return this.node('pan', { pan:this.createGain().gain }); }
  createDelay() { return this.node('delay', { delayTime:this.createGain().gain }); }
};
const { T, rndCalls } = await import('./harness.mjs');
const D = T.debug, S = D.settings(), A = T.sound, CR = A.crowd, K = A.SOUND.crowd, X = T.teams;
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } if (process.env.VERBOSE) console.log(cond ? 'ok  ' : 'FAIL', msg); };
const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const manifest = JSON.parse(read('../src/manifest.json'));

// A match to read: the carrier of `team` at x, nobody else near him unless asked, standing still
function stage(team, x, o = {}) {
  const m = T.M, c = m.players.find(p => p.team === team);
  m.phase = 'play'; m.cut = null; m.set = null;
  for (const p of m.players) Object.assign(p, { x:60, y:p.team === team ? 5 : 65, vx:0, vy:0, down:0, bind:null });
  Object.assign(c, { x, y:35, vx:o.vx || 0 });
  if (o.blocked) { const d = m.players.find(p => p.team !== team); Object.assign(d, { x:x + (team === 0 ? 2 : -2), y:35 }); }
  Object.assign(m.ball, { state:'held', carrier:c, x, y:35, last:team, f:null });
  return { m, c };
}
const toX = (team, toLine) => team === 0 ? 110 - toLine : 10 + toLine;

// 1. the reading: towards the line it builds, gently from 50m, sharply inside the 22 and again inside the 5m
{
  T.newMatch(0, 1, { halfLen:120, diff:1, humans:[true, false], headless:true });
  const near = d => CR.near(d);
  ok(near(80) === 0 && near(K.far) === 0 && near(0) === 1, `nothing at 80m or 50m, all of it on the line (${near(80)}, ${near(K.far)}, ${near(0)})`);
  ok(Math.abs(near(K.near) - K.build[0]) < 1e-9 && Math.abs(near(K.line) - K.build[1]) < 1e-9, `the 22 reads ${K.build[0]}, the 5m ${K.build[1]}`);
  const slope = (a, b) => (near(b) - near(a))/(a - b);
  ok(slope(50, 22) < slope(22, 5) && slope(22, 5) < slope(5, 0), `steeper inside the 22 and steeper again inside the 5m (${slope(50, 22).toFixed(4)}, ${slope(22, 5).toFixed(4)}, ${slope(5, 0).toFixed(4)} a metre)`);
  const home = [], away = [];
  for (const d of [70, 50, 40, 30, 22, 15, 10, 5, 2, 0]) {
    stage(0, toX(0, d), { blocked:true }); home.push(CR.target(T.M, 0));
    stage(1, toX(1, d), { blocked:true }); away.push(CR.target(T.M, 0));
  }
  ok(home.every((t, i) => !i || t.e > home[i - 1].e || (t.e === 0 && home[i - 1].e === 0)), `a home carrier: the excitement rises all the way to the line (${home.map(t => t.e.toFixed(2)).join(' ')})`);
  ok(home[home.length - 1].e === 1 && home[0].e === 0, 'nothing at 70m out, all of it on the line');
  ok(home.every(t => t.team === 0 && t.tense === 0 && t.own === 0), 'his attack, no tension in the home crowd');
  ok(away.every((t, i) => Math.abs(t.e - home[i].e*K.away) < 1e-9 && t.tense === home[i].e && t.team === 1), `an away carrier the same distance out builds ${K.away} of it, and that much tension (${away.map(t => t.e.toFixed(2)).join(' ')})`);
  ok(away.every((t, i) => !home[i].e || t.e < home[i].e), 'so the home attack is always the louder');
  stage(1, toX(1, 5), { blocked:true }); ok(Math.abs(CR.target(T.M, 1).e - home[7].e) < 1e-9 && CR.target(T.M, 1).tense === 0, 'the side whose ground it is is the one that builds all of it: side 1 at home');
  ok(CR.home(T.M) === 0, 'a Quick Match: the side listed first is at home');
  // pace forward and a clear run add, the more so the nearer the line
  const at = (d, o) => { stage(0, toX(0, d), o); return CR.target(T.M, 0).e; };
  ok(at(30, { blocked:true, vx:8 }) > at(30, { blocked:true }) && at(30, { blocked:true, vx:-8 }) === at(30, { blocked:true }), 'running forward at pace adds to it, running back does not');
  ok(at(10, { blocked:true, vx:8 }) - at(10, { blocked:true }) > at(45, { blocked:true, vx:8 }) - at(45, { blocked:true }), 'and pace adds more near the line');
  ok(at(30, {}) > at(30, { blocked:true }), `a clear run, nobody standing in front of him: a line break adds (${at(30, {}).toFixed(3)} against ${at(30, { blocked:true }).toFixed(3)})`);
  { stage(0, toX(0, 30)); const d = T.M.players.find(p => p.team === 1); Object.assign(d, { x:toX(0, 30) + 4, y:35, down:2 }); ok(CR.target(T.M, 0).e === at(30, {}), 'a man on the ground in front of him does not stop a clear run'); }
  // a pass or kick in flight, a ruck and a set piece near the line, and the stoppages
  stage(0, toX(0, 8), { blocked:true }); const carried = CR.target(T.M, 0).e;
  Object.assign(T.M.ball, { state:'air', carrier:null }); ok(CR.target(T.M, 0).e === CRnear(8), 'a pass in flight is still that side\'s attack, by where the ball is');
  T.M.phase = 'set'; T.M.set = { kind:'ruck', team:0, x:toX(0, 8), y:35 }; ok(CR.target(T.M, 0).e === CRnear(8) && CR.target(T.M, 0).own === 0, 'a ruck 8m out keeps them up');
  T.M.set = { kind:'scrum', team:0, x:toX(0, 8), y:35 }; ok(Math.abs(CR.target(T.M, 0).e - CRnear(8)*0.6) < 1e-9, 'a scrum there a little less');
  for (const kind of ['penalty', 'knock', 'kickoff', 'dropout', 'try', 'score']) { T.M.set = { kind, team:0, x:toX(0, 8), y:35 }; ok(CR.target(T.M, 0).e === 0, `a ${kind}: a stoppage, the murmur`); }
  T.M.phase = 'play'; T.M.set = null; stage(0, toX(0, 8), { blocked:true }); T.M.cut = { kind:'goal', g:{} }; ok(CR.target(T.M, 0).e === 0, 'a close-up: the murmur');
  T.M.cut = null; ok(carried > 0.5 && carried < 0.65, `8m out with the ball, a man in front: ${carried.toFixed(2)}`);
  stage(0, toX(0, 4), { vx:6 }); const snap = () => JSON.stringify([T.M.score, T.M.phase, T.M.ball.x, T.M.ball.state, T.M.players.map(p => [p.x, p.y, p.vx, p.down])]);
  const r0 = rndCalls(), before = snap(); for (let i = 0; i < 100; i++) { CR.target(T.M, i % 2); CR.home(T.M); }
  ok(rndCalls() === r0 && snap() === before, 'reading it draws no random number and changes nothing');
}
function CRnear(d) { return CR.near(d); }

// 2. the step: smooth, peaking at the line; the groan, the relief, the hold after a home score
{
  T.newMatch(0, 1, { halfLen:120, diff:1, humans:[true, false], headless:true });
  const r0 = rndCalls(), C = { }; CR.reset(C); C.score = T.M.score.slice();
  const dt = 1/60, trace = [];
  let biggest = 0, said = [];
  for (let d = 60; d >= 0; d -= 8*dt) { stage(0, toX(0, d), { blocked:true, vx:8 }); const e0 = C.e, s = CR.step(C, T.M, dt, 0); if (s) said.push(s); biggest = Math.max(biggest, Math.abs(C.e - e0)); trace.push(C.e); }
  ok(trace.every((e, i) => !i || e >= trace[i - 1] - 1e-12), 'a home carrier running in from 60m at 8 m/s: it only ever rises');
  ok(biggest < 0.06, `and smoothly, never more than ${biggest.toFixed(3)} in a frame`);
  ok(trace[trace.length - 1] > 0.85 && trace[Math.floor(trace.length/2)] < 0.3, `quiet at halfway through the run (${trace[Math.floor(trace.length/2)].toFixed(2)}), near its top on the line (${trace[trace.length - 1].toFixed(2)})`);
  ok(!said.length, 'nothing said on the way in');
  // turned over 3m out: the groan, once, and the crowd lets go fast and dips
  stage(0, toX(0, 3), { blocked:true }); for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0);
  const high = C.e; stage(1, toX(0, 3), { blocked:true });
  const first = CR.step(C, T.M, dt, 0); let more = 0; for (let i = 0; i < 30; i++) if (CR.step(C, T.M, dt, 0)) more++;
  ok(first === 'groan' && !more, `a home attack turned over 3m out: one groan (${first}, then ${more} more)`);
  ok(C.e < high*0.3, `and it drops fast: ${high.toFixed(2)} to ${C.e.toFixed(2)} in half a second`);
  ok(CR.level({}, C) < CR.level({}, Object.assign({}, C, { sink:-1 })), 'the bed dips while it does');
  // held up: the defending side's restart says the same
  CR.reset(C); C.score = T.M.score.slice();
  stage(0, toX(0, 1), { blocked:true }); for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0);
  T.M.phase = 'set'; T.M.set = { kind:'dropout', team:1, x:toX(1, 22), y:35 }; T.M.ball.carrier = null; T.M.ball.state = 'dead';
  ok(CR.step(C, T.M, dt, 0) === 'groan', 'held up over the line, their drop-out: the groan');
  // a penalty 5m out kicked at goal and missed: the kick's verdict has its own groan, so their drop-out after it says nothing more
  CR.reset(C); C.score = T.M.score.slice();
  stage(0, toX(0, 5), { blocked:true }); for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0);
  T.M.phase = 'set'; T.M.set = { kind:'penalty', team:0, x:toX(0, 10), y:35 }; T.M.ball.carrier = null; T.M.ball.state = 'dead';
  { let said = []; for (let i = 0; i < 20; i++) said.push(CR.step(C, T.M, dt, 0));
    T.M.phase = 'cut'; T.M.set = null; T.M.cut = { kind:'goal', g:{} }; for (let i = 0; i < 20; i++) said.push(CR.step(C, T.M, dt, 0));
    T.M.cut = null; T.M.phase = 'set'; T.M.set = { kind:'score', team:0, x:toX(0, 0), y:35 }; for (let i = 0; i < 20; i++) said.push(CR.step(C, T.M, dt, 0));
    T.M.set = { kind:'dropout', team:1, x:toX(1, 22), y:35 }; for (let i = 0; i < 20; i++) said.push(CR.step(C, T.M, dt, 0));
    ok(said.every(s => s === null), `a home penalty kicked at goal 5m out and missed: no second groan at their drop-out (${said.filter(Boolean).join(', ') || 'nothing said'})`); }
  T.M.phase = 'play'; T.M.set = null;
  // an away attack stopped at the home line: relief, and no groan
  CR.reset(C); C.score = T.M.score.slice();
  stage(1, toX(1, 4), { blocked:true }); for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0);
  ok(C.tense > 0.5 && C.e < CR.target(T.M, 1).e, `an away attack 4m out: the home crowd tense (${C.tense.toFixed(2)}), the noise less than a home one's`);
  stage(0, toX(1, 4), { blocked:true }); ok(CR.step(C, T.M, dt, 0) === 'relief', 'turned over there: the relief');
  // no groan for an attack lost far out, or one that never got going
  CR.reset(C); C.score = T.M.score.slice();
  stage(0, toX(0, 35), { blocked:true }); for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0);
  stage(1, toX(0, 35), { blocked:true }); ok(CR.step(C, T.M, dt, 0) === null, 'turned over 35m out: nothing said');
  CR.reset(C); C.score = T.M.score.slice();
  stage(0, toX(0, 18), { blocked:true }); for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0);
  stage(1, toX(0, 18), { blocked:true }); ok(CR.step(C, T.M, dt, 0) === null, `turned over 18m out: nothing said (it must have reached ${K.lost}m)`);
  // a home try: no groan at the restart, the excitement held while the roar plays, then the murmur
  CR.reset(C); C.score = T.M.score.slice();
  stage(0, toX(0, 1), { blocked:true }); for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0);
  const peak = C.e; T.M.score[0] += 5; T.M.phase = 'set'; T.M.set = { kind:'try', team:0, x:toX(0, 0), y:35 }; T.M.ball.state = 'dead'; T.M.ball.carrier = null;
  let t = 0, low = 1, groaned = false;
  for (; t < K.after - 0.1; t += dt) { if (CR.step(C, T.M, dt, 0)) groaned = true; low = Math.min(low, C.e); }
  ok(low > K.joy*0.95 && low < peak, `a home try: from ${peak.toFixed(2)} it settles to ${low.toFixed(2)} and holds while the roar plays`);
  T.M.set = { kind:'kickoff', team:1, x:60, y:35 }; for (; t < K.after + 3; t += dt) { if (CR.step(C, T.M, dt, 0)) groaned = true; }
  ok(C.e < 0.05 && !groaned, `then the murmur (${C.e.toFixed(3)}), and the kick-off to them is no groan`);
  // an away try lets it down
  CR.reset(C); C.score = T.M.score.slice(); T.M.phase = 'play'; T.M.set = null;
  stage(1, toX(1, 1), { blocked:true }); for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0);
  T.M.score[1] += 5; T.M.phase = 'set'; T.M.set = { kind:'try', team:1, x:10, y:35 };
  for (let i = 0; i < 30; i++) CR.step(C, T.M, dt, 0); ok(C.e < 0.05, 'an away try: the home crowd lets go');
  ok(rndCalls() === r0, 'no random number drawn');
}

// 3. the bed under a match: the stage on both crowds, moved smoothly, upstream of the mood and the booth's ducking
{
  Object.assign(S, { sound:true, presentation:false, fieldCalls:false, commentary:false, played:7 });
  const heard = []; globalThis.__sfxSpy = k => heard.push(k);
  D.startMatch(X.CLUBS[0], X.CLUBS[1], false); A.unlock(); const c = A.ctx(); c.state = 'running';
  const m = T.M; stage(0, toX(0, 60), { blocked:true });
  A.frame(); const bed = A.voices().find(v => v.key === 'bed');
  ok(!!bed && !!bed.tone && !!bed.crowd && bed.tone.type === 'lowpass', 'the bed has its crowd stage: a low-pass and a gain');
  ok(bed.tone.on === bed.crowd && bed.crowd.on === bed.swell, 'the tone, then the level, then the swell a roar lifts');
  const into = bed.nodes.filter(n => n.on === bed.tone);
  ok(!bed.sample && into.length === 2 && into.every(n => n.kind === 'gain'), 'the synthesised crowd\'s two bands both go through it');
  let n = bed.swell; const seen = new Set(); while (n && !seen.has(n)) { seen.add(n); n = n.on; }
  ok(!!bed.mood && seen.has(bed.mood), 'and on through the ground\'s mood, where the booth ducks it for a voice');
  const tone = bed.tone.frequency, level = bed.crowd.gain, t0 = tone.log.length, g0 = level.log.length;
  const play = (secs, fn) => { for (let s = 0; s < secs; s += 1/60) { c.currentTime += 1/60; if (fn) fn(s); A.frame(); } };
  play(1); const rest = tone.log[tone.log.length - 1][1];
  play(4, s => stage(0, toX(0, 60 - s*15), { blocked:true, vx:8 }));
  const tl = tone.log.slice(t0), gl = level.log.slice(g0);
  ok(tl.length > 10 && tl.every(l => l[0] === 'tgt') && gl.every(l => l[0] === 'tgt'), `the tone and the level move only by setTargetAtTime: no jump, no zipper (${tl.length} and ${gl.length} moves)`);
  ok(tl.length < 4*60/2, `a few times a second, not every frame (${tl.length} in 5 seconds)`);
  const top = tone.log[tone.log.length - 1][1];
  ok(top > rest*2.5, `running in from 60m to the line it opens: ${Math.round(rest)} Hz to ${Math.round(top)} Hz`);
  ok(Math.abs(A.crowd.excitement() - A.crowd.state().e) < 1e-12 && A.crowd.excitement() > 0.75, `the excitement is there to read: ${A.crowd.excitement().toFixed(2)}`);
  ok(gl.every(l => Math.abs(l[1] - 1) < 1e-9), 'with the matchday director on, the level is the mood\'s: the stage keeps 1 for a home attack');
  // the groan through the real path, and the dip
  heard.length = 0; stage(1, toX(0, 1), { blocked:true }); play(0.1);
  ok(heard.filter(k => k === 'groan').length === 1, `turned over on the line: the crowd groans (${heard.join(', ')})`);
  ok(level.log[level.log.length - 1][1] < 1, 'and dips');
  // an away attack: darker and quieter
  play(3, () => stage(1, toX(1, 3), { blocked:true }));
  ok(level.log[level.log.length - 1][1] < 0.9 && tone.log[tone.log.length - 1][1] < top*0.6, `an away attack at the home line: the home crowd tense, quieter (${level.log[level.log.length - 1][1].toFixed(2)}) and darker (${Math.round(tone.log[tone.log.length - 1][1])} Hz)`);
  // the mood still rises more for the home attack than the away one, the same distance out
  const B = T.matchday, d = B.state(); stage(0, toX(0, 5), { blocked:true }); const hm = B.mood(m, d); stage(1, toX(1, 5), { blocked:true }); const am = B.mood(m, d);
  ok(hm > am, `the ground's mood: a home attack 5m out ${hm.toFixed(2)}, an away one ${am.toFixed(2)}`);
  // the director's cheer under a turnover: the home side's moment swells the bed, the away side's does not (its scarves still wave)
  const sw = bed.swell.gain.log, swells = () => sw.filter(l => l[0] === 'lin').length;
  d.climax = 0; let n0 = swells(); B.event('turnover', 1); ok(swells() === n0 && d.climax > d.now, 'an away turnover: the stands react, the home crowd does not cheer it');
  d.climax = 0; n0 = swells(); B.event('turnover', 0); ok(swells() === n0 + 1, 'a home turnover: the cheer under it');
  D.exitMatch(); A.frame(); ok(!A.bedOn() && A.crowd.state().m === null, 'leaving the match: no bed, and the excitement starts again');
  // AI v AI has no matchday director: the stage sets the level itself
  T.newMatch(0, 1, { halfLen:120, diff:1, auto:true }); D.setMode('match'); c.currentTime += 1; A.frame();
  const auto = A.voices().find(v => v.key === 'bed');
  if (auto) {
    ok(!auto.mood, 'AI v AI: no mood on the bed');
    stage(0, toX(0, 60), { blocked:true }); for (let i = 0; i < 90; i++) { c.currentTime += 1/60; A.frame(); }
    const lo = auto.crowd.gain.log[auto.crowd.gain.log.length - 1][1];
    for (let i = 0; i < 180; i++) { c.currentTime += 1/60; stage(0, toX(0, 2), { blocked:true }); A.frame(); }
    const hi = auto.crowd.gain.log[auto.crowd.gain.log.length - 1][1];
    ok(hi > lo*1.6 && hi <= K.gain[1] + 1e-9 && lo >= K.gain[0] - 1e-9, `and the level goes with the excitement: ${lo.toFixed(2)} at 60m out, ${hi.toFixed(2)} on the line`);
  } else ok(false, 'AI v AI: a bed to hear');
  D.setMode('menu'); A.frame();
  // the stage open for a measure: soundRender's bed is as it was
  ok(/bedBuild\(a, bus\.input, o\.synth\)/.test(read('../src/sound.js')), 'soundRender builds the bed with the stage left open, so its measure is unchanged');
  ok(audio.bad.length === 0, 'no value a browser would refuse');
  globalThis.__sfxSpy = null;
}

// 4. time up: Last Play said, and no hooter; the Golden Try starts on the long whistle alone
{
  const src = manifest.map(f => read('../src/' + f)).join('\n');
  ok(!/sfx\(\s*'horn'/.test(src), 'no sfx(\'horn\') anywhere in the game');
  ok(/M\.hooter = true; if \(!M\.demo\) say\(K_\('Last Play'\)\); \}/.test(read('../src/movement.js')), 'the clock running out still says Last Play');
  const heard = []; globalThis.__sfxSpy = k => heard.push(k);
  T.newMatch(0, 1, { halfLen:60, diff:1, humans:[true, false], arcade:true });
  const m = T.M; m.phase = 'play'; m.half = 2; m.clock = 59.99; m.cut = null; m.set = null;
  for (let i = 0; i < 5 && !m.hooter; i++) T.update(T.STEP);
  ok(m.hooter && !heard.includes('horn'), `the clock runs out: the hooter is up and nothing sounds it (${heard.join(', ') || 'nothing'})`);
  heard.length = 0; m.score[0] = m.score[1] = 7;
  if (T.arcade.goldenOn()) { T.arcade.endHalf(); ok(m.golden && heard.includes('long') && !heard.includes('horn'), `level at full time: the Golden Try on the long whistle, no horn (${heard.join(', ')})`); }
  else ok(false, 'a Quick Match level at full time goes to the Golden Try');
  globalThis.__sfxSpy = null;
}

console.log(`Crowd: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

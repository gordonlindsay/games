// node tools/tactics.mjs
// node tools/tactics.mjs --balance 120            (120 pairs per level and style)
// node tools/tactics.mjs --balance 300 --holdout  (fresh seeds, casual profile only)
import assert from 'node:assert/strict';
process.env.SEED ??= '71';
const { T, reseed, rndCalls } = await import('./harness.mjs');
const { PROFILES, casualStep } = await import('./bot.mjs');
let checks = 0;
const test = (ok, why) => { assert.ok(ok, why); checks++; };
const close = (a,b) => Math.abs(a-b) < 1e-9;
function start(o = {}, seed = 71) {
  reseed(seed);
  T.debug.releaseAll();
  const a = seed % 6, b = (a + 1 + seed % 5) % 6;  // rotate all 30 pairings, as tools/bot.mjs
  T.newMatch(a, b, { headless:true, halfLen:120, arcade:true, humans:[true,false], diff:1, adaptive:true, ...o });
  return T.M;
}

// Observe real flights at the point of the catch. 'sure' is a won key pass.
function catchAt(m, team, fromY, toY, result = 'catch') {
  m.phase = 'play'; m.set = null;
  const from = m.players[team*7+1], to = m.players[team*7], d = team ? -1 : 1;
  Object.assign(from, { x:42+2*d, y:fromY, down:0 });
  Object.assign(to, { x:42, y:toY, down:0 });
  T.chase.setCarrier(from); Object.assign(m.ball, { x:from.x, y:fromY });
  T.calls.doPass(from, to, { sure:true });
  m.ball.x = to.x; m.ball.y = to.y;
  if (result === 'stolen') T.chase.setCarrier(m.players[(1-team)*7]);
  else {
    if (result === 'drop') to.down = 1;
    T.calls.resolvePass();
  }
}

// Set up a clean attack with a full defensive line and one player in cover.
function line(m, team=0, y=35) {
  m.phase = 'play'; m.set = null;
  const dir = team ? -1 : 1;
  for (const p of m.players) {
    const attack = p.team === team, n = p.n-1;
    Object.assign(p, {
      x:60 + dir*(attack ? (n === 0 ? 0 : -3) : n === 6 ? 18 : 5),
      y:n === 0 || n === 6 && !attack ? y : 35 + [0,-7,7,-14,14,-21,21][n]*dir,
      down:0, offside:0, bind:null, bite:0, vx:0, vy:0,
    });
  }
  const carrier = m.players[team*7];
  T.chase.setCarrier(carrier);
  Object.assign(m.ball, { x:60, y });
  return carrier;
}
function compare(m) {
  const was = m.adaptive, draws = rndCalls();
  m.adaptive = false; const flat = T.edge.matchTargets();
  m.adaptive = true; const shifted = T.edge.matchTargets();
  m.adaptive = was;
  test(draws === rndCalls(), 'reading shape consumed no randomness');
  for (const [p,t] of shifted) {
    const f = flat.get(p);
    test(f && t.x === f.x && t.s === f.s && t.pursue === f.pursue && t.a === f.a, 'unchanged player, depth, speed, acceleration and assignments');
    if (f.pursue || p.team === m.ball.last || p.offside > 0) test(t.y === f.y, 'no change to an attacker, retiring defender or chaser');
    test(Number.isFinite(t.y) && t.y >= 0 && t.y <= 70, 'targets stay on the pitch');
  }
  return [...shifted].map(([p,t]) => t.y-flat.get(p).y).filter(v => v !== 0);
}
// Watch real movement for 0.6 seconds after the second catch. The cover
// player must move gradually and leave a measurable gap on the other wing.
function shapeTrial(team, side, diff, adaptive) {
  const m = start({diff, adaptive, humans:[team === 0, team === 1]});
  catchAt(m,team,35-side*12,35-side*6); m.dclock++;
  catchAt(m,team,35-side*6,35); line(m,team);
  const fb = m.players[(1-team)*7+6];
  for (let i = 0; i < 36; i++) {
    T.update(T.STEP);
    if (i === 11) test(close(fb.y,35), 'defence still flat after the reaction period');
  }
  return (fb.y - 35)*side;
}
function run() {
  for (const [name, o] of [
    ['unset', {adaptive:undefined}], ['off', {adaptive:false}], ['Juniors', {diff:0}], ['Minis', {diff:0,kids:true,kidsR:1}],
    ['demo', {demo:true}], ['auto', {humans:[false,false]}], ['two humans', {humans:[true,true]}], ['tool or drill', {arcade:false}],
    ['International', {diff:2,international:true}],
  ]) {
    const m = start(o);
    catchAt(m,0,20,27); catchAt(m,0,27,34);
    test(!m.wing, name + ' records no pattern');
  }
  {
    const m = start();
    catchAt(m,0,20,27,'stolen'); catchAt(m,0,27,34,'drop');
    catchAt(m,1,20,27); catchAt(m,1,27,34);
    catchAt(m,0,26,27);
    test(!m.wing, 'interceptions, drops, CPU passes and short pops do not count');
    m.careerPro = true; catchAt(m,0,20,27);
    test(!m.wing, 'Pro Mode leaves teammates alone');
    m.careerPro = false; m.rules = {id:'junior'}; catchAt(m,0,20,27);
    test(!m.wing, 'age-grade rules are out of scope');
  }
  {
    const m = start({early:true});
    catchAt(m,0,22,28); catchAt(m,0,28,35); m.dclock++;
    line(m); test(m.early && compare(m).length, 'first-match assistance keeps adaptive defence');
  }
  // Team changes only support targets and the existing read, never speed,
  // chase rules, reaction time or the amount of stamina left.
  for (const diff of [1,2]) {
    const m = start({diff,cpuPlan:'team'});
    const cover = () => Math.max(0,...compare(m).map(Math.abs));
    catchAt(m,0,21,28); m.dclock++;
    line(m); test(close(cover(),0), 'Team cannot anticipate a second pass');
    catchAt(m,0,28,35); m.dclock += 0.1;
    line(m); test(close(cover(),0), 'Team respects reaction time');
    m.dclock += 0.6;
    m.cpuIdentity = 'wide'; const wide = cover();
    m.cpuIdentity = 'territory'; const middle = cover();
    m.cpuIdentity = 'direct'; const inside = cover();
    test(close(wide, diff===1 ? 4 : 5.5) && wide > middle && middle > inside && inside > 0, 'Team marks according to its own style');
    m.spr[1].m = 0.2;
    test(cover() < inside && cover() > 0, 'tired defence holds nearer the middle');
    catchAt(m,0,35,28); m.dclock++;
    line(m); test(close(cover(),0), 'a switch cancels the read for Team');
    line(m,1); m.spr[1].m = 1;
    const support = () => [...T.edge.matchTargets()].filter(([p]) => p.team===1);
    const span = line => Math.max(...line.map(([,q])=>Math.abs(q.y-35)));
    const before = rndCalls();
    const closeLine = support();
    m.cpuIdentity = 'wide'; const spread = support();
    m.cpuPlan = 'standard'; const stock = support();
    test(span(spread) > span(stock) && span(stock) > span(closeLine), 'styles change support width');
    m.cpuPlan = 'team'; m.spr[1].m = 0.2;
    const tired = support();
    test(span(tired) < span(spread), 'low sprint reserves shorten support runs');
    test(m.spr[1].m === 0.2 && rndCalls() === before, 'forming up costs no stamina or random draws');
    for (const [p,t] of tired) {
      const fresh = spread.find(([q])=>q===p)[1];
      test(close(t.s,fresh.s) && close(t.x,fresh.x) && t.x >= 60 && t.y >= 3 && t.y <= 67, 'support remains behind with the same pace');
    }
    m.spr[1].m = 1; m.clock = m.halfLen;
    const late = support();
    test(span(late)<span(spread), 'fatigue from the match clock shortens runs too');
    m.cpuPlan = 'standard'; const stockLate = support();
    test(late.every(([p,t])=>close(t.s,stockLate.find(([q])=>q===p)[1].s)), 'existing pace fade is only applied once');
    m.clock = 0; m.half++;
    m.cpuPlan = 'team'; test(close(span(support()),span(spread)), 'fresh support returns at half-time');
    m.phase = 'set'; m.set = {kind:'ruck', x:60, y:35, team:1};
    const set = support(); m.cpuPlan = 'standard';
    test(span(set)>span(support()), 'backs reset wider at the ruck');
    for (const kind of ['scrum','lineout']) {
      m.set.kind = kind;
      const base = span(support()); m.cpuPlan='team';
      test(close(span(support()),base), kind+' shape stays unchanged');
      m.cpuPlan='standard';
    }
  }
  for (const team of [0,1]) for (const side of [-1,1]) for (const diff of [1,2]) {
    const base = shapeTrial(team,side,diff,false), read = shapeTrial(team,side,diff,true);
    test(close(base,0) && read > 0.5 && read < 2, 'cover actually drifts instead of teleporting');
    const m = start({diff, humans:[team === 0,team === 1]});
    const y = n => 35 - n*side*6;
    test(!m.wing, 'fresh match');
    catchAt(m,team,y(2),y(1)); m.dclock += 1;
    line(m,team);
    test(!compare(m).length, 'one pass is not a habit');
    catchAt(m,team,y(1),y(0)); m.dclock += 0.1;
    const c = line(m,team);
    test(!compare(m).length, 'no instant read');
    m.dclock += 0.6;
    const delta = compare(m);
    test(delta.length >= 2 && delta.every(d => d*side > 0), 'the defence drifts to the repeated side');
    test(close(Math.max(...delta.map(Math.abs)), diff === 1 ? 4 : 5.5), 'cover moves by the level allowance');
    test(delta.filter(d => Math.abs(d)>1.11).length === 1, 'the rest of the line only takes a small step');
    if (diff === 1) {
      c.quick = true; c.hold = 0.1;
      test(!compare(m).length, 'the pick-up delay survives');
    }
    line(m,team);
    const fb = m.players[(1-team)*7+6];
    fb.offside = 1;
    test(compare(m).every(d => Math.abs(d) <= 1.11), 'retiring full-back ignores the pattern');
    line(m,team);
    for (const p of m.players) if (p.team !== team && p !== fb) p.x = team ? 70 : 50;
    test(!compare(m).length, 'a clean break takes precedence');
    line(m,team); m.phase = 'set'; m.set = { kind:'ruck', x:60, y:35, team };
    test(!compare(m).length, 'the set-piece formation is unchanged');
    line(m,team,side > 0 ? 68 : 2);
    test(!compare(m).length, 'do not chase into touch');
    line(m,team); m.half++;
    test(!compare(m).length, 'half-time forgets the signal');
    m.half--; m.dclock += 9.3;
    const faded = compare(m);
    test(faded.length && Math.max(...faded.map(Math.abs)) < Math.max(...delta.map(Math.abs)), 'the cover returns gradually');
    m.dclock += 3;
    test(!compare(m).length, 'stale evidence no longer matters');
    catchAt(m,team,y(2),y(1)); m.dclock++;
    line(m,team); test(!compare(m).length, 'two old passes cannot prime a new one');
    catchAt(m,team,y(1),y(0)); m.dclock++;
    line(m,team); test(compare(m).length, 'two recent passes prime the cover again');
    catchAt(m,team,y(0),y(1)); m.dclock++;
    line(m,team); test(!compare(m).length, 'switching direction cancels the read');
  }
}
run();

// Deterministic pairs, the same teams and seed twice. Real controls only.
// 'Repeat' tries the same wing whenever possible. 'Switch' reverses every
// second pass. These scripted players measure sensitivity, not human skill.
function play(seed, diff, style, adaptive) {
  const m = start({diff, adaptive, duels:'live'}, seed);
  const state = { wobT:0, defT:0, lag:0 };
  let passes = 0, frames = 0, shaded = 0, observed = 0, ticks = 0, prior = null;
  while (!m.over && ++ticks < 100000) {
    casualStep(PROFILES.casual, state);
    const b = m.ball, c = b.carrier;
    if (m.phase === 'play' && b.state === 'held' && c.team === 0 && !m.contact && !c.bind) {
      if (style !== 'casual' && c.hold > 0.55) {
        const side = (Math.floor(seed / 30) % 2 ? 1 : -1) * (style === 'switch' && (passes % 4) >= 2 ? -1 : 1);
        const q = T.contact.pickReceiver(c, side);
        if (q && (q.y - c.y)*side > 3 && (c.y - 35)*side < 24) {
          const input = T.sides.inputOf(0);
          input.jy = side*0.6; input.jx = 0.8; input.aPressed = true;
        }
      }
      if (adaptive && ticks % 12 === 0) {
        frames++;
        if (m.wing?.formed != null) {
          const drift = T.edge.matchTargets();
          m.adaptive = false; const flat = T.edge.matchTargets(); m.adaptive = true;
          if ([...drift].some(([p,t]) => t.y !== flat.get(p).y)) shaded++;
        }
      }
    }
    T.update(T.STEP);
    if (b.f !== prior && b.f?.kind === 'pass' && b.f.team === 0) passes++;
    prior = b.f;
    if (m.wing?.formed != null) observed = 1;
  }
  assert.ok(m.over && m.players.every(p => Number.isFinite(p.x+p.y)), 'complete match, finite positions');
  return { wins:+(m.score[0] > m.score[1]), margin:m.score[0]-m.score[1], gain:m.stats.gain[0], passes, observed, frames, shaded };
}
const flag = process.argv.indexOf('--balance');
if (flag > -1) {
  const n = Number(process.argv[flag+1] ?? 60);
  assert.ok(Number.isInteger(n) && n > 0);
  const holdout = process.argv.includes('--holdout'), from = holdout ? 83400 : 72000;
  const styles = holdout ? ['casual'] : ['casual', 'repeat', 'switch'];
  for (const diff of [1,2]) for (const style of styles) {
    const pairs = Array.from({length:n}, (_,i) => [false,true].map(enabled => play(from+i,diff,style,enabled)));
    const change = (key,scale=1) => {
      const changes = pairs.map(([off,on]) => (on[key]-off[key])*scale);
      const average = changes.reduce((s,d) => s+d,0)/n;
      const se = Math.sqrt(changes.reduce((s,d) => s+(d-average)**2,0)/(n*(n-1)));
      return {delta:average.toFixed(2), pairedSE:n > 1 ? se.toFixed(2) : null};
    };
    const sums = [0,1].map(mode => {
      const sum = {};
      for (const pair of pairs) {
        const r = pair[mode];
        for (const k of Object.keys(r)) sum[k] = (sum[k] || 0) + r[k];
      }
      return { wins:sum.wins, margin:(sum.margin/n).toFixed(2), metres:(sum.gain/n).toFixed(1), passes:(sum.passes/n).toFixed(1),
        reads:sum.observed, active:sum.frames ? (100*sum.shaded/sum.frames).toFixed(1)+'%' : '-' };
    });
    console.log(JSON.stringify({diff, style, n, from, off:sums[0], on:sums[1], margin:change('margin'), winPct:change('wins',100)}));
  }
}

// Open the actual pause panel last: unlike the headless trials, this changes
// the game mode and therefore the coordinate system used by the controls.
const settings = T.debug.settings(), byId = id => document.getElementById(id);
for (const [name,diff,international,two,allowed] of [
  ['Juniors',0,false,false,false], ['Adults',1,false,false,true], ['Professional',2,false,false,true],
  ['International',2,true,false,false], ['Two players',1,false,true,false],
]) {
  Object.assign(settings, { diff, international, sound:false });
  test(T.debug.startMatch(0,1,false,{ two }), name + ': starts a fixture');
  T.matchday.skip();
  const m = T.M;
  test(m.di === diff && m.adaptive && m.cpuPlan === 'team', name + ': automatic tactics at kick-off');
  catchAt(m,0,21,28); m.dclock++;
  catchAt(m,0,28,35); m.dclock++;
  line(m);
  test((m.wing?.formed != null) === allowed, name + ': only eligible teams read repeated passes');
  test((compare(m).length > 0) === allowed, name + ': only eligible teams move their cover');
  const wing = m.wing;
  T.debug.pause();
  test(!byId('m-pause').hidden && m.paused, name + ': pause opens directly');
  const commentary = settings.commentary;
  byId('pz-commentary').click();
  test(settings.commentary !== commentary && m.paused, name + ': commentary changes without resuming');
  byId('pz-commentary').click(); T.debug.resume();
  test(!m.paused && m.adaptive && m.wing === wing, name + ': pausing preserves the read');
  T.debug.exitMatch();
}
console.log(checks + ' checks passed');

// The runner's moves (src/running-moves.js, MOVES.run; 24 Dec 2026): "Up twice goose step, down twice hand off, right left side step left,
// left right side step right, left twice dummy left, right twice dummy right". Two quick pushes in the runner's own directions, read from
// touch, keys, a pad's stick and its d-pad, for either team, both seats and every camera; what each move does and costs; how rarely
// steering sets one off; the youngest's gentler terms and Minis with no Hand-Off; the CPU as it was; and the switch, which gives main's build before them (c23dc3a) draw for draw.
//   node tools/running-moves.mjs     (SEED=5 unless set, about half a minute). Exits 1 on any failure.
process.env.SEED ??= '5';
const { T, inputs, padStub, fire, rndCalls, reseed, bot } = await import('./harness.mjs');
const { casualStep, PROFILES } = await import('./bot.mjs'), { kidStep, KID_BOTS } = await import('./kidbots.mjs');
const C = T.contact, S = T.sides, D = T.debug, STEP = T.STEP, M = () => T.M, K = C.MOVES.run, R = T.running;
let failed = 0, passed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } };
const BEFORE = { set:'1ktwarv 1t31i64 1cy7xuc quf78l', mild:'yjz6yq 1qjiijp', ai:'jw2g7r' };   // taken from c23dc3a, main before the moves, with this file's own match()
const SHIPS = '1liuzj8 182fn2y 1nenym8 fall8b e0g2ml yca9xv';   // the game as it ships, on this file's own match()
const near = (a, b, e) => Math.abs(a - b) <= e;
const section = (name, fn) => { const f = failed; try { fn(); } catch (e) { ok(false, `${name} threw ${e && e.stack}`); } console.log(`${name.padEnd(26)} ${failed > f ? 'FAIL' : 'ok'}`); };
const clear = () => { for (const inp of inputs) { inp.keys.clear(); inp.held.clear(); inp.src.a = inp.src.b = inp.src.c = 0; inp.aDown = inp.bDown = inp.cDown = false; inp.aPressed = inp.bPressed = inp.cPressed = false; inp.flick = 0; inp.jx = inp.jy = 0; inp.pk = null; inp.latch = inp.padStick = false; inp.gest = null; } };
const PAIR = { goose:'uu', hand:'dd', stepL:'rl', stepR:'lr', dummyL:'ll', dummyR:'rr' }, VEC = { u:[1, 0], d:[-1, 0], r:[0, 1], l:[0, -1] };
/* a staged carry: `team`'s man on the ball at (60, 35) running at 8 m/s, one defender `gap` m ahead and `dy` to his right who can't tackle
   (tcd), a team-mate 6m back on each side, everyone else far off. Half a second of a straight run first, everyone held in place */
function stage(team = 0, o = {}) {
  const mn = o.minis ? T.teams.natList('minis') : [0, 1];
  T.newMatch(mn[0], mn[1], { halfLen:240, diff:o.diff ?? 1, headless:true, duels:'off', humans:o.two ? [true, true] : team ? [false, true] : [true, false], ...(o.kids ? { kids:true, diff:0 } : {}) });
  D.setMode('match'); D.setTwo(!!o.two); clear();
  const m = M(), d = team ? -1 : 1, off = team ? 0 : 7, at = team ? 7 : 0, c = m.players[at + 3], q = m.players[off + 3], a = m.players[at + 4], b = m.players[at + 2], gap = o.gap ?? 5, dy = o.dy ?? 0;
  for (const p of m.players) { p.x = team ? 110 : 10; p.y = 5 + (p.n*7) % 60; p.vx = p.vy = 0; p.down = 0; p.tcd = 9; p.side = -1; p.wf = 0; p.bite = 0; p.biteTo = null; p.hold = 2; }
  const put = () => { c.x = 60; c.y = 35; q.x = 60 + gap*d; q.y = 35 + dy*d; a.x = b.x = 60 - 6*d; a.y = o.alone === 'r' ? 5 : 35 + 6*d; b.y = o.alone ? 5 : 35 - 6*d; };   // a on his right, b on his left
  put(); c.vx = 8*d; c.hold = 1; if (o.qv) { q.vx = o.qv[0]*d; q.vy = o.qv[1]*d; }
  m.phase = 'play'; m.set = null; m.cut = null; m.ball.state = 'held'; m.ball.carrier = c; m.ball.f = null; m.ball.last = team; m.clock = 20; m.dclock = 50; m.poss = team;
  S.setCtrl(team, c); if (o.two) S.setCtrl(1 - team, m.players[off]);
  const inp = S.inputOf(team), s = { m, c, q, a, b, d, inp, team, put, fired:() => Object.entries(m.stats).filter(([k]) => /^run_/.test(k)).map(([k, n]) => k.slice(4) + (n > 1 ? n : '')).join() };
  s.step = (F, Rt, n = 1) => { for (let i = 0; i < n; i++) { inp.jx = F*d; inp.jy = Rt*d; put(); if (o.qv) { q.vx = o.qv[0]*d; q.vy = o.qv[1]*d; } T.update(STEP); } };
  s.step(1, 0, 30);
  return s;
}
// two pushes on the stick, `on` steps each with `off` steps eased between: 0.08s and 0.05s
const push = (s, pair, on = 5, off = 3) => { s.step(0, 0, off); s.step(...VEC[pair[0]], on); s.step(0, 0, off); s.step(...VEC[pair[1]], on); };
const ev = code => ({ code, repeat:false, preventDefault() {} }), down = code => T.onKey(ev(code), true), up = code => T.onKey(ev(code), false);

section('1 the stick', () => {
  for (const team of [0, 1]) for (const [name, pair] of Object.entries(PAIR)) { const s = stage(team); push(s, pair); ok(s.fired() === name, `team ${team}: ${pair} is ${name} (${s.fired() || 'nothing'})`); }
  for (const seat of [0, 1]) { const s = stage(seat, { two:true }); push(s, 'rl'); ok(s.fired() === 'stepL', `Two Player, seat ${seat}: right, left is a step left (${s.fired()})`); }
  { const s = stage(); push(s, 'rl'); ok(s.c.vy < -1, `a step left goes to his left (${s.c.vy.toFixed(1)})`); const t = stage(1); push(t, 'rl'); ok(t.c.vy > 1, `and coming the other way his left is the other side (${t.c.vy.toFixed(1)})`); }
  // every camera behind him: up the screen is up his run, for either pair of hands
  const cam = D.settings().cam;
  for (const c of [1, 2, 3]) { const s = stage(); D.settings().cam = c; s.inp.gest = null;
    const raw = (x, y, n) => { for (let i = 0; i < n; i++) { s.inp.jx = x; s.inp.jy = y; s.put(); T.update(STEP); } };
    raw(0, -1, 10); raw(0, 0, 3); raw(1, 0, 5); raw(0, 0, 3); raw(1, 0, 5); ok(s.fired() === 'dummyR', `camera ${c}: right twice on the screen is a Dummy to his right (${s.fired()})`); D.settings().cam = cam; }
});

section('2 touch, keys and pads', () => {
  const zone = document.getElementById('zone');
  { // a thumb that lifts between the two: two swipes up the run, through the zone's own listeners
    const s = stage(), step = () => { s.put(); T.update(STEP); }; let id = 20;
    const swipe = () => { id++; zone.fire('pointerdown', { pointerId:id, clientX:100, clientY:250 }); step(); for (const x of [120, 150, 152]) { zone.fire('pointermove', { pointerId:id, clientX:x, clientY:250 }); step(); } zone.fire('pointerup', { pointerId:id }); step(); step(); };
    s.inp.jx = 0; step(); swipe(); ok(s.fired() === '', 'one swipe is steering'); swipe(); ok(s.fired() === 'goose', `two swipes with the thumb off the glass between them are a Goose Step (${s.fired() || 'nothing'})`); }
  { // a flick so quick it is out and off the glass inside one step still counts
    const s = stage(), step = n => { for (let i = 0; i < n; i++) { s.put(); T.update(STEP); } }; let id = 40;
    const flick = y => { id++; zone.fire('pointerdown', { pointerId:id, clientX:100, clientY:250 }); zone.fire('pointermove', { pointerId:id, clientX:100, clientY:y }); zone.fire('pointerup', { pointerId:id }); step(6); };
    s.inp.jx = 0; step(2); flick(300); flick(200); ok(s.fired() === 'stepL', `two flicks, each inside one step, right then left: a step left (${s.fired() || 'nothing'})`); }
  const KEYS = [[0, {}, { u:'KeyD', d:'KeyA', l:'KeyW', r:'KeyS' }], [0, {}, { u:'ArrowRight', d:'ArrowLeft', l:'ArrowUp', r:'ArrowDown' }], [1, { two:true }, { u:'ArrowLeft', d:'ArrowRight', l:'ArrowDown', r:'ArrowUp' }]];
  for (const [team, o, k] of KEYS) for (const [name, pair] of Object.entries(PAIR)) {
    const s = stage(team, o), run = n => { s.inp.jx = s.inp.jy = 0; for (let i = 0; i < n; i++) { s.put(); T.update(STEP); } };
    const hold = pair[0] === 'l' || pair[0] === 'r'; if (hold) { down(k.u); run(12); } else run(2);   // the run key held while he taps across
    for (const p of pair) { down(k[p]); run(5); up(k[p]); run(4); } if (hold) up(k.u);
    ok(s.fired() === name, `keys, team ${team}: ${k[pair[0]]} ${k[pair[1]]}${hold ? ' with ' + k.u + ' held' : ''} is ${name} (${s.fired() || 'nothing'})`); }
  { const s = stage(), run = n => { s.inp.jx = 0; for (let i = 0; i < n; i++) { s.put(); T.update(STEP); } }; run(2); down('KeyS'); run(5); down('KeyW'); run(2); ok(s.fired() === 'stepL', `keys rolled, the second down before the first is up: still a step (${s.fired() || 'nothing'})`); up('KeyS'); up('KeyW'); }
  const g = { index:0, mapping:'standard', connected:true, buttons:Array.from({ length:17 }, () => ({ pressed:false, value:0 })), axes:[0, 0, 0, 0] };
  padStub([g]); fire('gamepadconnected', { gamepad:g });
  const poll = (s, n) => { for (let i = 0; i < n; i++) { T.pollPads(); s.put(); T.update(STEP); } };
  { const s = stage(); s.inp.jx = 0; for (const b of [13, 12]) { g.buttons[b].pressed = true; poll(s, 5); g.buttons[b].pressed = false; poll(s, 3); } ok(s.fired() === 'stepL', `d-pad Down, Up running right on Top: a step left (${s.fired() || 'nothing'})`); }
  { const s = stage(); s.inp.jx = 0; for (const x of [-1, -1]) { g.axes[0] = x; poll(s, 5); g.axes[0] = 0; poll(s, 3); } ok(s.fired() === 'hand', `a pad's stick back twice: a Hand-Off (${s.fired() || 'nothing'})`); }
  padStub([]);
});

section('3 what is not a move', () => {
  const none = (what, fn, o) => { const s = stage(0, o); fn(s); ok(s.fired() === '', `${what} is no move (${s.fired()})`); };
  none('forward held', s => s.step(1, 0, 90));
  none('one push across', s => { s.step(0, 1, 5); s.step(1, 0, 20); });
  none('forward held, let go and pushed on', s => { s.step(0, 0, 4); s.step(1, 0, 30); });
  none('a first push held 0.3s', s => { s.step(0, 0, 3); s.step(0, 1, 18); s.step(0, 0, 3); s.step(0, -1, 5); });
  none('a gap of 0.35s', s => { s.step(0, 0, 3); s.step(0, 1, 5); s.step(0, 0, 21); s.step(0, 1, 5); });
  none('a swerve through forward, right then left', s => { for (const a of [90, 80, 60, 40, 20, 0, -20, -40, -60, -80, -90]) s.step(Math.cos(a*Math.PI/180), Math.sin(a*Math.PI/180), 1); });
  none('across twice without easing', s => { s.step(0, 1, 5); s.step(0.35, 0.8, 3); s.step(0, 1, 5); });
  none('two pushes with Pass held', s => { s.inp.aDown = s.inp.aPressed = true; push(s, 'rl'); s.inp.aDown = false; });
  none('two pushes with Kick held', s => { s.inp.bDown = s.inp.bPressed = true; push(s, 'rl'); s.inp.bDown = false; });
  none('two pushes split by a missed step (a close-up)', s => { s.step(0, 0, 3); s.step(0, 1, 5); s.step(0, 0, 2); s.inp.gest.n -= 1; s.step(0, -1, 5); });
  { const s = stage(); s.c.hold = 0; s.inp.gest = null; s.step(0, 1, 3); s.step(0, 0, 1); s.step(0, -1, 1); ok(s.fired() === '', `his first ${K.since}s on the ball (${s.fired()})`); }
  { const s = stage(); push(s, 'rr'); push(s, 'uu'); ok(s.fired() === 'dummyR', `a second move inside ${K.cd}s does nothing (${s.fired()})`); s.step(1, 0, Math.ceil(K.cd*60)); push(s, 'uu'); ok(s.fired() === 'dummyR,goose', `and after it the next one goes (${s.fired()})`); }
});

section('4 what each move does', () => {
  const odds = (s, q = s.q) => C.tackleChance(q, s.c, 'contact'), base = o => { const s = stage(0, o); return odds(s); };   // 'contact': feet (below) is an AI tackler's alone
  { const b0 = K.goose.beat, pace = C.maxSpeed(stage().c), was = base({ gap:5 }); K.goose.beat = [1, 1, 1];
    const s = stage(0, { gap:1, dy:6, qv:[6, -3] }); push(s, 'uu'); ok(s.q.wf > K.goose.wf - 0.1 && s.m.tags.some(t => t.text === 'Goose Step'), `Goose Step: a man coming across is wrong-footed and it says so (wf ${s.q.wf.toFixed(2)})`);
    ok(C.maxSpeed(s.c) < pace, 'he stutters first'); s.step(1, 0, 12); ok(near(C.maxSpeed(s.c)/pace, K.goose.burst, 1e-3), `then bursts x${K.goose.burst} (a hair less, this far into the match)`);
    const f = stage(0, { gap:5, qv:[-5, 0] }); push(f, 'uu', 5, 3); ok(f.q.wf <= 0 && !f.m.tags.some(t => t.text === 'Goose Step'), 'a man square in front is not fooled by it, and it has no name to call');
    ok(near(odds(f)/was, K.goose.risk, 1e-6), `and tackles him x${K.goose.risk} in the stutter`); K.goose.beat = b0; }
  { const was = base({ gap:2 }), behind = base({ gap:-2 }), s = stage(0, { gap:2 }); push(s, 'dd'); ok(odds(s) < was*0.8, `Hand-Off: a tackle from the front holds less (${was.toFixed(2)} to ${odds(s).toFixed(2)})`);
    const o = odds(s), p0 = s.m.nat[0].power; s.m.nat[0].power = p0 + 2; const strong = C.tackleChance(s.q, s.c, 'contact'); s.m.nat[0].power = p0; ok(strong < o*0.9, `and less again with 2 more Power (${strong.toFixed(2)})`);
    ok(R.hand(s.c) && !s.m.tags.some(t => t.text === 'Hand-Off'), 'the arm is out, with no name until it works');
    s.q.x = s.c.x - 2*s.d; const back = C.tackleChance(s.q, s.c, 'contact'); ok(back > behind, 'from behind it makes him easier to tackle');
    s.step(1, 0, Math.ceil(K.hand.secs*60)); ok(near(odds(s)/was, K.hand.risk, 1e-6), `too soon: once the arm is down he is tackled x${K.hand.risk}`); }
  { const s = stage(0, { gap:1.3 }); push(s, 'dd'); const k = { c:s.c, q:s.q, q2:null, mode:'ai', tier:'broken', t:0, T:0, margin:0.01, margin0:0.01, dp:0, cSprint:false }; C.resolveContact(k);
    ok(s.m.tags.some(t => t.text === 'Hand-Off') && s.c.stumble <= 0 && s.m.stats.handOff0 === 1 && s.m.stats.fend0 === 1, `a tackle he breaks with the arm out is a Hand-Off: named, and he keeps his pace (${s.m.tags.map(t => t.text)}; stumble ${s.c.stumble})`); }
  { const b0 = K.step.beat; K.step.beat = [0, 0, 0]; const was = base({ gap:3 }), s = stage(0, { gap:3 }); push(s, 'rl', 5, 3); ok(near(odds(s)/was, C.MOVES.step.odds, 0.01) && s.m.tags.some(t => t.text === 'Side Step'), `Side Step: x${C.MOVES.step.odds} to tackle, and named (${(odds(s)/was).toFixed(2)})`);
    s.q.y = s.c.y - 1.5*s.d; ok(odds(s)/was > C.MOVES.step.odds*1.3, `into the man he steps toward it is worth much less (${(odds(s)/was).toFixed(2)})`);
    K.step.beat = [1, 1, 1]; const w = stage(0, { gap:3 }); push(w, 'rl'); ok(w.q.wf > 0, 'a man committed on his line can be left standing'); const v = stage(0, { gap:3, dy:3 }); push(v, 'rl'); ok(v.q.wf <= 0, 'one off his line is not'); K.step.beat = b0; }
  { const D0 = C.MOVES.dummy, b0 = D0.bite; D0.bite = [1, 1, 1];
    for (const [pair, man] of [['rr', 'a'], ['ll', 'b']]) { const s = stage(); push(s, pair); ok(s.q.biteTo === s[man] && s.m.tags.some(t => t.text === 'Dummy'), `Dummy ${pair}: he buys the pass to the team-mate on that side`); }
    const pace = C.maxSpeed(stage().c), s = stage(0, { alone:'r' }); push(s, 'rr'); ok(!s.q.biteTo && s.m.tags.some(t => t.text === 'Not Fooled') && C.maxSpeed(s.c) < pace, `with nobody on that side nobody buys it, and he slows (${s.m.tags.map(t => t.text)})`);
    D0.bite = b0; }
  { // a person's ringed man is never wrong-footed by a draw
    for (const [pair, o] of [['uu', { gap:1, dy:6, qv:[6, -3] }], ['rl', { gap:3 }]]) { const G = K.goose.beat, B = K.step.beat; K.goose.beat = K.step.beat = [1, 1, 1]; const s = stage(0, { ...o, two:true }); S.setCtrl(1, s.q); push(s, pair); ok(s.fired() !== '' && s.q.wf <= 0, `Two Player: ${pair} never wrong-foots the man the other player runs`); K.goose.beat = G; K.step.beat = B; } }
  { const s = stage(), v = s.c.vx; push(s, 'dd'); ok(s.c.vx > v*0.7, `the pushes are a shape, not a stop: he runs on (${v.toFixed(1)} to ${s.c.vx.toFixed(1)} m/s)`); }
  { // and give him back no more than that: pace a knock cost him before them stays lost. Any move used to hand him his full pace again
    const s = stage(); s.step(1, 0, 4); const full = s.c.vx; s.c.vx *= 0.2; s.step(1, 0, 8); let best = s.c.vx; for (const [v, n] of [[[0, 0], 3], [VEC.u, 5], [[0, 0], 3]]) for (let i = 0; i < n; i++) { s.step(v[0], v[1]); best = Math.max(best, s.c.vx); } s.step(1, 0); ok(s.fired() === 'goose' && s.c.vx <= best + 0.5 && best < full - 2, `a runner checked from ${full.toFixed(1)} m/s, no faster than ${best.toFixed(1)} as he pushes, goes on at ${s.c.vx.toFixed(1)}`); }
  { const s = stage(0, { gap:3 }), p = C.tackleChance(s.q, s.c, 'ai'); const f = K.feet; K.feet = 1; ok(near(p/C.tackleChance(s.q, s.c, 'ai'), f, 1e-6), `a computer's man holds your carrier x${f} as often, for the flicks that no longer go off by themselves`); K.feet = f; }
});

/* 5. one on one, 150 runs each: the right move beats running straight on, and the wrong one does not */
section('5 none is always right', () => {
  const go = (kind, name, seed) => { reseed(seed); const s = stage(0, { alone:kind === 'alone' ? 'r' : null }), { m, c, q } = s, J = () => (Math.random() - 0.5)*3;
    const [x, y, vx, vy] = kind === 'chase' ? [-3, 2, 8.5, 0] : kind === 'across' ? [8, 9, 0, -6] : [14, 0, 0, 0];
    for (const p of m.players) if (p.team) p.offside = 99; q.offside = 0; q.x = 60 + x + J(); q.y = 35 + y + J(); q.vx = vx; q.vy = vy; q.tcd = 0; c.x = 45 + 15; let t = -1, n = 0;
    for (; n < 180; n++) { if (name && t < 0 && Math.hypot(q.x - c.x, q.y - c.y) <= 6.5) t = 0; let v = VEC.u; if (t >= 0) { const [a, b] = PAIR[name]; v = t < 3 ? [0, 0] : t < 8 ? VEC[a] : t < 11 ? [0, 0] : t < 16 ? VEC[b] : v; t++; } s.inp.jx = v[0]; s.inp.jy = v[1]; T.update(STEP); if (m.phase !== 'play' || m.ball.carrier !== c || c.bind || c.down > 0) return 0; }
    return 1; };
  const away = (kind, name) => { let k = 0; for (let i = 0; i < 150; i++) k += go(kind, name, 900 + i); return k/150; }, pc = v => (100*v).toFixed(0) + '%';
  const f0 = away('front', null), a0 = away('across', null), c0 = away('chase', null);
  const F = { hand:away('front', 'hand'), stepL:away('front', 'stepL'), dummyR:away('front', 'dummyR'), goose:away('front', 'goose') };
  ok(F.hand > f0 + 0.08 && F.stepL > f0 + 0.08 && F.dummyR > f0 + 0.08, `head on, a man gets away ${pc(f0)} of the time running straight, ${pc(F.hand)} with a Hand-Off, ${pc(F.stepL)} a Side Step, ${pc(F.dummyR)} a Dummy`);
  ok(F.goose <= f0 + 0.03, `and the Goose Step is no use there (${pc(F.goose)})`);
  const A = away('across', 'goose'), H = away('chase', 'goose'), h = away('chase', 'hand'), L = away('alone', 'dummyR');
  ok(A > a0 + 0.08 && H > c0 + 0.03, `against a man coming across the Goose Step takes it from ${pc(a0)} to ${pc(A)}, and chased from ${pc(c0)} to ${pc(H)}`);
  ok(h < c0, `chased, a Hand-Off costs him (${pc(c0)} to ${pc(h)})`); ok(L < f0 + 0.03, `a Dummy with nobody there costs him (${pc(f0)} to ${pc(L)})`);
});

/* 6. steering: a casual adult's thumb over matches, and a hard weaver's, set off next to none */
section('6 by accident', () => {
  const play = (n, hand, o = {}) => { let k = 0; for (let i = 0; i < n; i++) { reseed(4000 + i); T.newMatch(i % 6, (i + 1) % 6, { halfLen:120, diff:i % 3, headless:true, duels:'live', arcade:true, ...o }); clear(); const s = { wobT:0, defT:0, lag:0 }; while (!M().over) { hand(s); T.update(STEP); } k += M().stats.run0 || 0; } return k/n; };
  const casual = play(9, s => casualStep(PROFILES.casual, s));
  const weave = play(9, s => { casualStep({ ...PROFILES.casual, dummy:0 }, s); const b = M().ball, inp = T.input; s.w = (s.w || 0) + STEP*2*Math.PI/(s.p || 0.8); if (M().phase === 'play' && b.state === 'held' && b.carrier.team === 0) { if (Math.random() < STEP*2) s.p = 0.5 + Math.random()*0.8; const a = Math.sin(s.w)*1.3; inp.jx = Math.cos(a); inp.jy = Math.sin(a); } });   // side to side, 75 degrees each way, every 0.5 to 1.3s
  const kid = k => play(6, s => kidStep(KID_BOTS[k], s), { diff:0, kids:true }), six = kid('six'), eight = kid('eight');
  ok(six <= 0.35 && eight <= 0.35, `on the youngest's longer window, a 6 year old's steering makes ${six.toFixed(2)} a match and an 8 year old's ${eight.toFixed(2)}`);
  ok(casual <= 0.25, `a casual adult's steering makes ${casual.toFixed(2)} moves a match by accident`); ok(weave <= 0.5, `a thumb weaving hard all match makes ${weave.toFixed(2)}`);
});

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const match = (o, hand) => { reseed(o.seed); const r = rndCalls(); T.newMatch(o.a ?? 0, o.b ?? 1, { halfLen:90, headless:true, duels:'live', ...o }); clear(); const s = { wobT:0, defT:0, lag:0 }, m = M(); let n = 0, out = ''; while (!m.over && n++ < 100000) { if (hand) hand(s); T.update(STEP); if (n % 200 === 0) out += m.players.map(p => p.x.toFixed(6) + p.y.toFixed(6)).join(); } return hash(out + JSON.stringify([m.score, m.stats.tackles, m.stats.steps || 0, m.stats.dummies0 || 0, rndCalls() - r])); };
section('7 the youngest', () => {
  for (const [who, o] of [['Kids', { kids:true }], ['Minis', { minis:true }]]) {
    for (const [name, pair] of Object.entries(PAIR)) { const want = who === 'Minis' && name === 'hand' ? '' : name, s = stage(0, o); push(s, pair); ok(s.fired() === want, `${who}: ${pair} is ${want || 'nothing'} (${s.fired() || 'nothing'})`); }
    const s = stage(0, o); push(s, 'rl', 16, 10); ok(s.fired() === 'stepL', `${who}: slower pushes, 0.27s with 0.17s between, still count (${s.fired() || 'nothing'})`);
    const a = stage(); push(a, 'rl', 16, 10); ok(a.fired() === '', 'and on Adults they do not'); }
  { const s = stage(0, { minis:true }), p = C.maxSpeed(s.c); push(s, 'dd'); ok(C.maxSpeed(s.c) === p && !T.running.now(s.c), 'Minis: down twice costs nothing'); push(s, 'rr'); ok(s.fired() === 'dummyR', 'and holds up no other move'); }
  { const cost = o => { const s = stage(0, { ...o, alone:'r' }), p = C.maxSpeed(s.c); push(s, 'rr'); return 1 - C.maxSpeed(s.c)/p; }; const k = cost({ kids:true }), a = cost({}); ok(near(k, a*K.mild.cost, 1e-6), `a Dummy nobody buys slows a child ${(100*k).toFixed(1)}%, an adult ${(100*a).toFixed(1)}%`); }
  { // Minis loses the older Hand-Off too, the star skill, with the word Fend and the arm (Gordon, 24 Dec 2026)
    const X = T.traits, has = t => [...X.teamStars(t).values()].flat().includes('handoff'), mn = T.teams.natList('minis').map(t => ({ ...t, power:5 }));
    ok(!mn.some(has) && !mn.some(t => /Hand-Off/.test(X.teamTraitNames(t).join())) && mn.every(t => has({ ...t, cat:'men' })), 'no Minis side has the Hand-Off star, in a match or on its card; the same side as Men has it');
    ok(mn.every(t => [...X.teamStars(t).values()].flat().includes('crunch')), 'and it keeps its other stars');
    const beat = o => { const s = stage(0, { gap:1.3, ...o }); C.resolveContact({ c:s.c, q:s.q, q2:null, mode:'ai', tier:'broken', t:0, T:0, margin:0.6, margin0:0.6, dp:-3, cSprint:false }); s.arm = !!R.hand(s.c); return s; }, words = s => s.m.tags.map(t => t.text).join(), a = beat({}), b = beat({ minis:true });
    ok(words(a) === 'Fend' && a.arm, `Adults: a tackle broken clear is a Fend, with the arm out (${words(a)})`);
    ok(words(b) === '' && !b.arm && b.m.stats.fend0 === 1 && b.c.stumble <= 0, `Minis: he runs on as fast, with no word and no arm (${words(b) || 'nothing'})`); }
  { const s = stage(0, { gap:2, }); s.m.rules = { ...s.m.rules, fend:false }; push(s, 'dd'); ok(s.m.tags.some(t => t.text === 'Hand-Off') && s.q.wf > 0.4 && s.q.down <= 0, `rules with no fend (Junior): the hand keeps him off for a moment and nobody falls (wf ${s.q.wf.toFixed(2)}, down ${s.q.down})`); }
});

section('8 the switch and the CPU', () => {
  const PK = T.calls.PICKS; PK.on = false;                 // these pins are older than the cut in interceptions of 25 Dec 2026 (PICKS, src/calls.js), so this section plays without it, draw for draw as they were taken; tools/calls.mjs section 6b checks the cut
  const hand = s => casualStep(PROFILES.casual, s), minis = T.teams.natList('minis');
  const set = () => [0, 1, 2].map(diff => match({ seed:61 + diff, diff, arcade:true }, hand)).concat(match({ seed:71, diff:1 }, () => bot(0)));
  const mild = () => [match({ seed:81, diff:0, kids:true }, hand), match({ seed:82, diff:1, a:minis[0], b:minis[1] }, hand)], ai = () => match({ seed:91, diff:2, auto:true });
  const ai1 = ai(), now = set().concat(mild()).join(' ');
  K.on = false; const off = set().join(' '), m0 = mild().join(' '), ai0 = ai(); K.on = true;
  ok(off === BEFORE.set && m0 === BEFORE.mild, `MOVES='{"run":{"on":false}}' is c23dc3a draw for draw, Kids and Minis too (${off} ${m0})`); ok(now === SHIPS, `and the game as it ships plays as pinned (${now})`);
  ok(ai1 === BEFORE.ai && ai0 === BEFORE.ai, `the CPU against itself plays as c23dc3a, on or off (${ai1})`);
  let n = 0; for (const seed of [5, 6]) { match({ seed, diff:2, arcade:true }, hand); n += M().stats.run1 || 0; } ok(n === 0, 'the CPU never makes a move'); PK.on = true;
});
/* 9. a real thumb, through the zone's own listeners (the two reviews of 24 Dec 2026). The checks above set the stick itself, which never moves
   the ring. The ring follows a flick longer than its 52px, so read from it one long flick left made a Side Step to the right; read only from
   where the thumb was held, a thumb eased back to the middle made the wrong move or none. So: what the thumb did before x where the pushes
   start (where it is held, or the ring's middle after 0 to 0.3s there) x every pair x 45 to 110px x 50 to 110ms a leg x 30 to 120Hz x Adults
   and Kids, 13,392 in all; THUMB=1 does the lot, about two minutes, and without it every 11th */
const SV = { u:[0, -1], d:[0, 1], l:[-1, 0], r:[1, 0] }, ZONE = document.getElementById('zone'); let finger = 5000;
const SWEEP = 0.99;
const HIST = { 'just down':[[0, 0]], 'forward 45':[[0, -45]], 'forward 60':[[0, -60]], 'forward 90':[[0, -90]], 'back 45':[[0, 45]], 'right 45':[[45, 0]], 'left 45':[[-45, 0]], diagonal:[[34, -34]], 'a long drift':[[60, -60], [-70, -50], [20, -45]] };
function thumb({ kids, hist, from, px, leg, hz, pair, stall = 0, end = 'back', sweep = false, pace = false }) {   // pace: his speed before the pushes and on the step the move is made, too
  const s = stage(0, kids ? { kids:true } : {}), inp = s.inp, id = ++finger, fast = () => Math.hypot(s.c.vx, s.c.vy); let x = 120, y = 250, clock = 0, sent = 0, v0 = 0, v1 = 0;
  inp.jx = inp.jy = 0; inp.gest = null;
  const path = pts => {                                    // [x, y, secs] each, on one clock, so a leg is never rounded up to a step
    const t0 = clock, tot = pts.reduce((a, p) => a + p[2], 0), at = u => { let a = x, b = y; for (const [tx, ty, d] of pts) { if (u <= d) { const f = d ? u/d : 1; return [a + (tx - a)*f, b + (ty - b)*f]; } u -= d; a = tx; b = ty; } return [a, b]; };
    while (clock < t0 + tot) { clock += STEP; for (; sent < clock; sent += 1/hz) { const [a, b] = at(Math.max(0, sent - t0)); ZONE.fire('pointermove', { pointerId:id, clientX:a, clientY:b }); } s.put(); T.update(STEP); if (pace && !v1 && s.fired()) v1 = fast(); }
    [x, y] = pts.at(-1);
  };
  ZONE.fire('pointerdown', { pointerId:id, clientX:x, clientY:y }); path([[x, y, 0.05]]);
  for (const [a, b] of HIST[hist]) path([[120 + a, 250 + b, HIST[hist].length > 1 ? 0.4 : 0.15]]);
  path([[x, y, 0.45]]); v0 = fast();
  let c = [x, y]; const pts = []; if (from >= 0) { c = [inp.ox, inp.oy]; pts.push([...c, 0.07]); if (from) pts.push([...c, from]); }
  if (sweep) { const [p, q] = pair, at = v => [c[0] + SV[v][0]*px, c[1] + SV[v][1]*px]; pts.push([...at(p), leg], [...at(q), 2*leg], [...c, leg]); } else for (const p of pair) pts.push([c[0] + SV[p][0]*px, c[1] + SV[p][1]*px, leg], ...(stall ? [[c[0] + SV[p][0]*px, c[1] + SV[p][1]*px, stall]] : []), [...c, leg]);
  if (end !== 'back') pts.pop();                           // the second push is held, to run on, or lifted from there
  if (end === 'on') { const p = pts.at(-1); path([...pts, [p[0], p[1], 0.4]]); } else if (end === 'back') path([...pts, [...c, 0.4]]); else { path(pts); ZONE.fire('pointermove', { pointerId:id, clientX:x, clientY:y }); }
  ZONE.fire('pointerup', { pointerId:id }); if (end === 'lift') for (let i = 0; i < 20; i++) { s.put(); T.update(STEP); } return pace ? [s.fired(), v0, v1] : s.fired();
}
function rest({ kids, off, shake, a, hold }) {             // run forward, ease off to `off` px from the ring's middle, and leave it there 2s, shaking
  const s = stage(0, kids ? { kids:true } : {}), inp = s.inp, id = ++finger, go = (x, y) => { ZONE.fire('pointermove', { pointerId:id, clientX:x, clientY:y }); s.put(); T.update(STEP); }; inp.jx = inp.jy = 0; inp.gest = null;
  ZONE.fire('pointerdown', { pointerId:id, clientX:120, clientY:250 }); for (let i = 1; i <= 8; i++) go(120, 250 - hold*i/8); for (let i = 0; i < 30; i++) go(120, 250 - hold);
  const X = inp.ox + off*Math.cos(a), Y = inp.oy + off*Math.sin(a); for (let i = 1; i <= 5; i++) go(120 + (X - 120)*i/5, 250 - hold + (Y - 250 + hold)*i/5);
  reseed(700 + off*10 + shake); for (let i = 0; i < 120; i++) go(X + (Math.random() - 0.5)*2*shake, Y + (Math.random() - 0.5)*2*shake); ZONE.fire('pointerup', { pointerId:id }); return s.fired();
}
section('9 a real thumb', () => {
  const cam = D.settings().cam; D.settings().cam = 1;      // Mid: up the screen is up the run
  const N = {}, wrong = [], every = process.env.THUMB ? 1 : 11; let k = 0;
  for (const kids of [false, true]) for (const hist of Object.keys(HIST)) for (const from of [-1, 0, 0.03, 0.1, 0.3]) { if ((hist === 'just down' && from >= 0) || hist === 'forward 60' || hist === 'back 45') continue;
    for (const px of [45, 60, 85, 110]) for (const leg of [0.05, 0.07, 0.11]) for (const hz of [30, 60, 120]) for (const [name, pair] of Object.entries(PAIR)) { if (k++ % every) continue;
      const got = thumb({ kids, hist, from, px, leg, hz, pair }), o = N[from < 0 ? 'held' : 'middle'] ??= { n:0, right:0, none:0 }; o.n++; if (got === name) o.right++; else if (!got) o.none++; else wrong.push(`${hist}, ${from < 0 ? 'held' : `middle ${from}s`}, ${pair} ${px}px ${leg}s ${hz}Hz made ${got}`); } }
  const pc = o => `${(100*o.right/o.n).toFixed(1)}% of ${o.n}, ${o.none} did nothing`;
  ok(!wrong.length, `no thumb makes another move than the one it pushed (${wrong.length}${wrong.length ? ': ' + wrong.slice(0, 4).join('; ') : ''})`);
  ok(N.middle.right >= N.middle.n*0.95, `from the ring's middle, as How to Play draws it, the right move: ${pc(N.middle)}`);
  ok(N.held.right >= N.held.n*0.84, `and from where the thumb is held: ${pc(N.held)} (a short pull that ends just in the middle could be either, so it is neither)`);
  // (the third review, 24 Dec 2026) from a hold back to the middle, a rest there, two pushes toward the old hold, and then: run on, lift, or back to the middle
  { const bad = [], none = []; let n = 0;
    for (const kids of [false, true]) for (const [hist, pair] of [['forward 45', 'uu'], ['forward 60', 'uu'], ['forward 90', 'uu'], ['right 45', 'rr'], ['left 45', 'll'], ['back 45', 'dd']]) for (const from of [0, 0.03, 0.1, 0.3, 0.6]) for (const px of [40, 50, 60, 85]) for (const end of ['on', 'lift', 'back']) { n++; const got = thumb({ kids, hist, from, px, leg:0.07, hz:60, pair, end }), want = Object.keys(PAIR).find(k => PAIR[k] === pair);
      if (got && got !== want) bad.push(`${hist} ${from}s ${pair} ${px}px ${end} made ${got}`); else if (!got && from >= 0.1) none.push(`${hist} ${from}s ${pair} ${px}px ${end}${kids ? ' Kids' : ''}`); }
    ok(!bad.length, `two pushes toward where he had held it, then on, lifted or back: never another move (${bad.length} of ${n}${bad.length ? ': ' + bad.slice(0, 3).join('; ') : ''})`);
    ok(!none.length, `and after a rest of 0.1s or more in the middle, always the move (${none.length} did nothing${none.length ? ': ' + none.slice(0, 4).join('; ') : ''})`); }
  { // running flat out, he eases the thumb back to the middle, rests it there and pushes: he keeps the pace he had as he eased it. A longer rest is slowing down
    const kept = (kids, from) => Object.entries(PAIR).map(([name, pair]) => { const [got, v0, v1] = thumb({ kids, hist:'forward 60', from, px:60, leg:0.07, hz:60, pair, pace:true }); return got === name ? v1/v0 : 0; }), pct = a => `${(100*Math.min(...a)).toFixed(0)} to ${(100*Math.max(...a)).toFixed(0)}%`;
    for (const kids of [false, true]) { const a = [0.03, 0.1, 0.15].map(f => kept(kids, f)).flat(), b = kept(kids, 0.8); ok(a.every(v => v > 0.9 && v < 1.2) && b.every(v => v < 0.7), `${kids ? 'Kids' : 'Adults'}: a rest of up to 0.15s in the middle first costs him no pace (${pct(a)} kept, a Side Step's dart included), and one of 0.8s does (${pct(b)})`); } }
  { // one sweep: right, then left through the middle without stopping; a frame can jump the middle, so it starts at five points between two
    let right = 0, n = 0; const bad = []; for (const kids of [false, true]) for (const hist of ['just down', 'forward 45']) for (const px of [60, 85, 110]) for (const leg of [0.04, 0.05, 0.06, 0.08]) for (const hz of [30, 60]) for (const beat of [0, 0.007, 0.013, 0.02, 0.027]) for (const [name, pair] of [['stepL', 'rl'], ['stepR', 'lr']]) { n++; const got = thumb({ kids, hist, from:0.2 + beat, px, leg, hz, pair, end:'on', sweep:true }); if (got === name) right++; else if (got) bad.push(`${hist} ${pair} ${px}px ${leg}s ${hz}Hz made ${got}`); }
    ok(!bad.length, `a Side Step in one sweep is never another move (${bad.length} of ${n}${bad.length ? ': ' + bad.slice(0, 3).join('; ') : ''})`); ok(right >= n*SWEEP, `and it goes off ${(100*right/n).toFixed(1)}% of ${n} times, at 30 and 60 frames a second`); }
  { // a gentle lean and back is no push; and one real push after a gentle hold is one
    const lean = [], one = []; let n = 0; for (const kids of [false, true]) for (const px of [12, 15, 18, 22, 26, 32, 40, 50]) for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0], [0.7, -0.7]]) { HIST.lean = [[a*px, b*px]]; for (const from of [0, 0.1, 0.4]) { n++; const got = thumb({ kids, hist:'lean', from, px, leg:0.07, hz:60, pair:'' }); if (got) lean.push(`${px}px made ${got}`); for (const p of ['u', 'l', 'r', 'd']) { const g = thumb({ kids, hist:'lean', from, px:60, leg:0.07, hz:60, pair:p }); if (g) one.push(`${p} after ${px}px made ${g}`); } } } delete HIST.lean;
    ok(!lean.length, `a thumb that leans 12 to 50px and eases off makes no move (${lean.length} of ${n}${lean.length ? ': ' + lean.slice(0, 3).join('; ') : ''})`); ok(!one.length, `nor does one push after it (${one.length} of ${n*4}${one.length ? ': ' + one.slice(0, 3).join('; ') : ''})`); }
  { let k = 0, n = 0; const what = {};                     // a thumb that only rests, near the middle, with a tremor
    for (const kids of [false, true]) for (const off of [12, 13, 14, 15, 16, 18]) for (const shake of [1, 2, 3]) for (const a of [0, 1.6, 3.1, 4.7]) for (const hold of [45, 60]) { n++; const got = rest({ kids, off, shake, a, hold }); if (got) { k++; what[got] = (what[got] || 0) + 1; } }
    ok(k === 0, `a thumb resting 12 to 18px from the middle, with 1 to 3px of tremor, makes no move (${k} of ${n}${k ? ' ' + JSON.stringify(what) : ''})`); }
  { const got = []; for (const px of [44, 46, 48]) for (const hz of [30, 60, 120]) { const g = thumb({ hist:'forward 45', from:-1, px, leg:0.07, hz, pair:'dd', stall:0.05 }); if (g && g !== 'hand') got.push(`${px}px ${hz}Hz made ${g}`); } ok(!got.length, `held forward and pulled back just to the middle twice, with a short stop there, is never two pushes up (${got.length}${got.length ? ': ' + got.slice(0, 3).join('; ') : ''}). A real rest there is: that is where he holds it now`); }
  { const one = []; for (const fwd of ['just down', 'forward 45', 'right 45']) for (const px of [45, 85, 95, 120]) for (const hz of [30, 60, 120]) for (const p of ['l', 'r', 'u', 'd']) for (const from of [-1, 0]) { const got = thumb({ hist:fwd, from, px, leg:0.07, hz, pair:p }); if (got) one.push(`${p} ${px}px ${hz}Hz ${fwd} made ${got}`); } ok(!one.length, `one flick out and back is never a move (${one.length}${one.length ? ': ' + one.slice(0, 3).join('; ') : ''})`); }
  // steering by thumb: the bot's stick made a thumb's path, 110px out at 500 and 1500px/s
  const steer = (hand, v) => { let k = 0; for (let i = 0; i < 6; i++) { reseed(4000 + i); T.newMatch(i, (i + 1) % 6, { halfLen:120, diff:i % 3, headless:true, duels:'live', arcade:true }); clear(); D.settings().cam = i % 4; const q = { wobT:0, defT:0, lag:0 }, inp = T.input; let x = 0, y = 0, on = 0, left = 30000;
    while (!M().over && left-- > 0) { hand(q); const tx = inp.jx*110, ty = inp.jy*110, d = Math.hypot(tx - x, ty - y), g = Math.min(d, v*STEP), live = d > 1 || Math.hypot(tx, ty) > 1; if (d) { x += (tx - x)/d*g; y += (ty - y)/d*g; }
      const e = { clientX:120 + (i % 4 ? y : x), clientY:250 + (i % 4 ? -x : y) }; if (live && !on) { on = ++finger; ZONE.fire('pointerdown', { pointerId:on, clientX:120, clientY:250 }); } if (on) ZONE.fire('pointermove', { pointerId:on, ...e }); if (!live && on) { ZONE.fire('pointerup', { pointerId:on }); on = 0; } T.update(STEP); }
    if (on) ZONE.fire('pointerup', { pointerId:on }); k += M().stats.run0 || 0; } return k/6; };
  const plain = q => casualStep({ ...PROFILES.casual, dummy:0 }, q), weave = q => { plain(q); const b = M().ball, inp = T.input; q.w = (q.w || 0) + STEP*2*Math.PI/(q.p || 0.8); if (M().phase === 'play' && b.state === 'held' && b.carrier.team === 0) { if (Math.random() < STEP*2) q.p = 0.5 + Math.random()*0.8; const a = Math.sin(q.w)*1.3; inp.jx = Math.cos(a); inp.jy = Math.sin(a); } };
  const a = steer(plain, 1500), b = steer(weave, 500); ok(a <= 0.7 && b <= 1, `long steering by thumb sets off ${a.toFixed(2)} moves a match, weaving hard ${b.toFixed(2)}`);
  D.settings().cam = cam;
});

section('10 the review\'s others', () => {
  { const s = stage(); s.step(0, 1, 5); s.step(1, 0, 6); s.step(0, 1, 5); ok(s.fired() === 'dummyR', `a stick: right, on, right is a Dummy to the right (${s.fired() || 'nothing'})`); const o = stage(); o.step(0, 1, 5); o.step(1, 0, 6); o.step(0, -1, 5); ok(o.fired() === '', `right, on, left is still a swerve (${o.fired()})`); }
  { const s = stage(0, { two:true, gap:5, qv:[-5, 0] }); S.setCtrl(1, s.q); push(s, 'rr'); ok(s.m.tags.map(t => t.text).join() === 'Dummy', `Two Player: a Dummy with only the other player's man near has its name (${s.m.tags.map(t => t.text)})`); }
  { const say = (gap, down) => { const s = stage(0, { gap }); if (down) s.q.down = 5; push(s, 'rr'); return `${s.fired()} ${s.m.tags.map(t => t.text).join() || 'no word'}`; }, far = say(20), low = say(5, true), up = say(5); ok(far === 'dummyR no word' && low === 'dummyR no word' && up === 'dummyR Dummy', `on your own Dummy is the word for one a man bought, or had the chance to: nothing with nobody up and near (20m off: ${far}; on the ground: ${low}; up at 5m: ${up})`); }
  { const pad = (off, pair) => { const s = stage(0, { gap:30 }), v0 = Math.hypot(s.c.vx, s.c.vy); s.step(0, 0, off); s.step(...VEC[pair[0]], 5); s.step(0, 0, 3); s.step(...VEC[pair[1]], 1); return s.fired() ? Math.hypot(s.c.vx, s.c.vy)/v0 : 0; }, p = [3, 8, 12].flatMap(n => Object.values(PAIR).map(q => pad(n, q))); ok(p.every(v => v > 0.9 && v < 1.2), `on a stick let go for 0.05 to 0.2s before the first push he keeps the pace he had as he let it go (${(100*Math.min(...p)).toFixed(0)} to ${(100*Math.max(...p)).toFixed(0)}% kept, a Side Step's dart included)`); }
  { // the youngest's slowest pair, 0.28s and 0.38s: he goes on with the pace he had as it began, as after a quick one
    const pace = (on, off) => { const s = stage(0, { kids:true, gap:30 }), v0 = Math.hypot(s.c.vx, s.c.vy); s.step(...VEC.d, on); s.step(0, 0, off); s.step(...VEC.d, 1); return [s.fired(), v0, Math.hypot(s.c.vx, s.c.vy)]; }, slow = pace(17, 23), quick = pace(5, 3);
    ok(slow[0] === 'hand' && quick[0] === 'hand' && slow[2] > quick[2] - 0.3, `Kids: a slow pair of pushes costs him no more pace than a quick one (${slow[2].toFixed(1)} and ${quick[2].toFixed(1)} m/s after ${quick[1].toFixed(1)})`); }
  for (const [what, cut] of [['a close-up', s => { s.inp.gest.n -= 1; }], ['a new carrier', s => { s.inp.gest.who = null; }]]) { const s = stage(); s.step(0, 1, 5); s.step(1, 0, 3); cut(s); s.step(0, 0, 3); s.step(0, 1, 5); ok(s.fired() === '', `right, on, then ${what}: one push right after it is no Dummy (${s.fired()})`); }
  { const s = stage(0, { gap:5, qv:[-5, 0] }); push(s, 'uu'); ok(s.m.tags.map(t => t.text).join() === 'Not Fooled', `a Goose Step at a man who waits for it says so (${s.m.tags.map(t => t.text)})`); const f = stage(0, { gap:40 }); push(f, 'uu'); ok(f.m.tags.some(t => t.text === 'Goose Step'), 'and with nobody near it has its name'); }
  { const s = stage(0, { two:true, gap:5, qv:[-5, 0] }); S.setCtrl(1, s.q); push(s, 'uu'); ok(s.m.tags.map(t => t.text).join() === 'Goose Step', `Two Player: only the man the other player runs is near, whom no draw fools: it has its name (${s.m.tags.map(t => t.text)})`); }
  { // the try replay's column for a side step: a Goose Step and a Dummy are not one
    const A = T.matchday, steps = pair => { reseed(3); T.newMatch(0, 1, { halfLen:240, diff:1, duels:'off', humans:[true, false] }); D.setMode('match'); const m = M(); A.begin(); if (A.state()) A.state().intro = 0; const c = m.players[3]; m.phase = 'play'; m.set = m.cut = null; Object.assign(m.ball, { state:'held', carrier:c, f:null }); c.hold = 1; c.side = -1; c.vx = 8; S.setCtrl(0, c); A.record(STEP);
      const fired = R.fire(0, c, pair, { V:[] }); let col = 0; for (let i = 0; i < 12; i++) { m.stepN++; m.dclock += STEP; m.rt += STEP; A.record(STEP); } const r = A.state() && A.state().rolling; if (!fired || !r || r.frames.length < 3) return 'no take'; for (const f of r.frames) col = Math.max(col, Math.abs(f.poses[3*(f.poses.length/m.players.length) + 7])); return col; };
    const got = ['rl', 'uu', 'rr'].map(steps); ok(got[0] > 0 && got[1] === 0 && got[2] === 0, `the replay films a Side Step as one, and a Goose Step or a Dummy as none (${got.join(', ')})`); }
  { // a swing round the spot he holds, one place a frame at 60 a second: while the ring's middle sat on that spot its last sample was an old one, and the line from there cut through it (the fourth review, 24 Dec 2026)
    const PATH = [[0, 0], [4, -3], [8, -6], [11, -9], [15, -12], [19, -15], [23, -18, 22], [23, -34], [24, -50], [24, -66], [24, -83], [25, -92, 3], [27, -86], [32, -70], [38, -55], [43, -40], [49, -24], [54, -9], [60, 6], [65, 21], [48, 28], [27, 33], [5, 37], [-16, 42], [-38, 47], [-39, 47, 9]];
    const s = stage(0, { gap:30 }), id = ++finger; s.inp.jx = s.inp.jy = 0; s.inp.gest = null; ZONE.fire('pointerdown', { pointerId:id, clientX:200, clientY:250 }); for (const [x, y, n = 1] of PATH) for (let i = 0; i < n; i++) { ZONE.fire('pointermove', { pointerId:id, clientX:200 + x, clientY:250 + y }); s.put(); T.update(STEP); } ZONE.fire('pointerup', { pointerId:id });
    ok(s.fired() === '', `a wide swing round the held spot, never near it, is steering (${s.fired() || 'nothing'})`); }
  { // a push made while the jackal scene holds the world is no first push after it (src/scenes-3d.js, s3End)
    const go = hold => { const s = stage(), X = T.scenes3d; s.step(0, 0, 3); if (hold) X.state.ruck = { M:s.m, t:1, exit:-1, len:2 }; s.inp.pk = { x:0, y:1 }; if (hold) { X.hold(1/60); if (X.state.ruck) return 'still held'; } s.step(0, 0, 4); s.step(0, -1, 5); return s.fired(); };
    const a = go(false), b = go(true); ok(a === 'stepL' && b === '', `a flick right, then a push left: a step in play, nothing when a 3D ruck came between (${a || 'nothing'}, ${b || 'nothing'})`); }
  { // Create a Gap: its two sides are men's whoever plays, so the drill's own tags say who is tagged
    const P = T.practice, st = D.settings(), was = JSON.parse(JSON.stringify(st)), hand = o => { Object.assign(st, was, o); P.start('pass'); const m = M(), c = S.ctrlOf(0) || m.players[0]; c.hold = 1; c.side = -1; const h = R.fire(0, c, 'dd', { V:[] }), arm = !!R.hand(c), tag = P.state().tagOnly, g = R.fire(0, c, 'uu', { V:[] }); P.leave(); Object.assign(st, was); return { h, arm, tag, g }; };
    const mini = hand({ cat:'minis' }), man = hand({ cat:'men', kids:false, diff:1 }); ok(mini.tag && !mini.h && !mini.arm && mini.g, `Create a Gap for Minis has no Hand-Off, and keeps the other moves (${JSON.stringify(mini)})`); ok(!man.tag && man.h && man.arm, `an adult's has one (${JSON.stringify(man)})`); }
});
/* 11. Gordon, 24 Dec 2026: "All skill moves should have slightly decreasing effectiveness over time during the match", and "Goose step yes fall
   but depending on difficulty" */
section('11 tired, and wise to it', () => {
  const at = (half, share, o = {}) => { const s = stage(0, o); s.m.half = half; s.m.clock = s.m.halfLen*share; return s; }, left = s => { R.fire(0, s.c, 'uu', { V:[] }); return R.now(s.c).e; }, near3 = (a, b) => near(a, b, 1e-9);
  for (const diff of [0, 1, 2]) { const f = K.fade[diff], got = [[1, 0], [1, 1], [2, 0], [2, 1], [3, 0.5]].map(([h, u]) => left(at(h, u, { diff }))); ok(near3(got[0], 1) && near3(got[1], 1 - f/2) && near3(got[2], got[1]) && near3(got[3], 1 - f) && near3(got[4], 1 - f), `level ${diff}: full at kick-off, ${(100*(1 - f/2)).toFixed(1)}% either side of half time, ${(100*(1 - f)).toFixed(0)}% at full time and in extra time (${got.map(v => v.toFixed(3))})`); }
  { const late = left(at(1, 1.3)), next = left(at(2, 0)); ok(near3(late, next), `the first half's Last Play is still half time: he is never fresher after the break (${late.toFixed(3)} and ${next.toFixed(3)})`); }
  ok(K.fade[0] <= 0.05 && K.fade[0] < K.fade[1] && K.fade[1] < K.fade[2] && K.fade[2] <= 0.2, `hardly on Juniors, slightly above it (${K.fade})`);
  { const a = left(at(2, 0.5)), l = at(2, 0.5); l.m.halfLen *= 3; l.m.clock = l.m.halfLen*0.5; ok(near3(a, left(l)) && a < 1, 'by the share of the match, so a long half is as a short one'); }
  for (const [who, o] of [['Kids', { kids:true }], ['Minis', { minis:true }]]) ok(near3(left(at(2, 1, o)), 1), `${who}: nothing fades`);
  { const seat = team => { const s = stage(team, { two:true }); s.m.half = 2; s.m.clock = s.m.halfLen; R.fire(team, s.c, 'uu', { V:[] }); return R.now(s.c).e; }; ok(near3(seat(0), seat(1)) && seat(1) < 1, `Two Player: both seats fade alike (${seat(0)} and ${seat(1)})`); }
  { // each gain is smaller at the end, and still a gain; no cost is bigger
    const F = K.fade; K.fade = [0.5, 0.5, 0.5]; const S0 = K.step.beat; K.step.beat = [0, 0, 0];
    const odds = (sec, pair, gap = 2, prep) => { const s = at(sec ? 2 : 1, sec ? 1 : 0, { gap }), b = C.tackleChance(s.q, s.c, 'contact'); R.fire(0, s.c, pair, { V:[] }); if (prep) prep(s); return C.tackleChance(s.q, s.c, 'contact')/b; };
    for (const [name, pair, prep] of [['Hand-Off', 'dd'], ['Side Step', 'rl']]) { const a = odds(0, pair, 2, prep), b = odds(1, pair, 2, prep); ok(a < b && b < 1, `${name}: a tackle holds x${a.toFixed(2)} at the start, x${b.toFixed(2)} at the end with half the gain gone`); }
    const back = s => { s.q.x = s.c.x - 2*s.d; }, base = (() => { const s = at(1, 0, { gap:2 }); back(s); return C.tackleChance(s.q, s.c, 'contact'); })(), cost = sec => { const s = at(sec ? 2 : 1, sec ? 1 : 0, { gap:2 }); R.fire(0, s.c, 'dd', { V:[] }); back(s); return C.tackleChance(s.q, s.c, 'contact')/base; }; ok(near(cost(0), K.hand.risk, 1e-6) && near(cost(1), cost(0), 1e-6), `a Hand-Off's cost from behind is x${cost(0).toFixed(2)} all match`);
    { const v = sec => { const s = at(sec ? 2 : 1, sec ? 1 : 0, { gap:3 }); s.c.vy = 0; R.fire(0, s.c, 'rl', { V:[] }); return Math.abs(s.c.vy); }; ok(near(v(1)/v(0), 1 - 0.5*K.step.tire, 1e-6) && K.step.tire > 0 && K.step.tire < 1, `the Side Step's dart is shorter by x${K.step.tire} of the fade (${v(0).toFixed(1)} to ${v(1).toFixed(1)} m/s)`); }
    { const speed = (sec, pair, u, o = {}) => { const s = at(sec ? 2 : 1, sec ? 1 : 0, { gap:20, ...o }), p = C.maxSpeed(s.c); R.fire(0, s.c, pair, { V:[] }); s.m.dclock += u; return C.maxSpeed(s.c)/p; }, both = (...a) => [speed(0, ...a), speed(1, ...a)];
      const g = both('uu', 0.3); ok(near(g[0], K.goose.burst, 1e-6) && near(g[1], 1 + (K.goose.burst - 1)/2, 1e-6), `the Goose Step's burst is smaller (x${g[0].toFixed(3)} to x${g[1].toFixed(3)})`);
      const slow = { 'the stutter':both('uu', 0.05), 'the arm out':both('dd', 0.1), 'after a Side Step':both('rl', 0.5), 'a Dummy to nobody':both('rr', 0.1, { alone:'r' }) }; ok(Object.values(slow).every(([a, b]) => a < 1 && near(a, b, 1e-6)), `what a move costs him in pace is the same all match (${Object.entries(slow).map(([k, v]) => `${k} x${v.map(q => q.toFixed(2)).join(' and ')}`).join('; ')})`);
      const lost = sec => { const s = at(sec ? 2 : 1, sec ? 1 : 0, { gap:2, alone:'r' }), b = C.tackleChance(s.q, s.c, 'contact'); R.fire(0, s.c, 'rr', { V:[] }); return C.tackleChance(s.q, s.c, 'contact')/b; }, into = sec => { const s = at(sec ? 2 : 1, sec ? 1 : 0, { gap:2 }); R.fire(0, s.c, 'rl', { V:[] }); const c = dy => { s.q.y = s.c.y + dy*s.d; return C.tackleChance(s.q, s.c, 'contact'); }; return c(-1)/c(1); };
      ok(near(lost(0), K.dummy.risk, 1e-6) && near(lost(1), lost(0), 1e-6) && near(into(0), K.step.risk, 1e-6) && near(into(1), into(0), 1e-6), `and in tackles: a Dummy nobody buys x${lost(0).toFixed(2)} and x${lost(1).toFixed(2)}, a step into a man x${into(0).toFixed(2)} and x${into(1).toFixed(2)}`); }
    { const share = (sec, pair, o) => { let n = 0; for (let i = 0; i < 300; i++) { reseed(90 + i); const s = at(sec ? 2 : 1, sec ? 1 : 0, o); R.fire(0, s.c, pair, { V:[] }); if (s.q.wf > 0) n++; } return n/300; }, goose = [0, 1].map(q => share(q, 'uu', { gap:1, dy:6, qv:[6, -3] })); K.step.beat = S0; const step = [0, 1].map(q => share(q, 'rl', { gap:3 })); K.step.beat = [0, 0, 0];
      ok([goose, step].every(([a, b]) => b < a - 0.15 && b > 0), `a Goose Step and a Side Step fool fewer (${goose.map(v => (100*v).toFixed(0)).join(' to ')}%, ${step.map(v => (100*v).toFixed(0)).join(' to ')}%)`); }
    { const sold = sec => { let n = 0; for (let i = 0; i < 300; i++) { reseed(50 + i); const s = at(sec ? 2 : 1, sec ? 1 : 0); R.fire(0, s.c, 'rr', { V:[] }); if (s.q.biteTo) n++; } return n/300; }, a = sold(0), b = sold(1); ok(b < a - 0.2 && b > 0, `a Dummy is bought less (${(100*a).toFixed(0)} to ${(100*b).toFixed(0)}%)`); }
    K.fade = F; K.step.beat = S0; }
  { // the Goose Step again: he has seen it
    const W = K.wary, k0 = W.keep, b0 = K.goose.beat, u0 = W.burst; W.keep = [0, 0, 0]; W.burst = [0, 0, 0]; K.goose.beat = [1, 1, 1];
    const twice = (wait, o = {}, mid) => { const s = stage(0, { gap:1, dy:6, qv:[6, -3], ...o }); R.fire(0, s.c, 'uu', { V:[] }); const first = s.q.wf > 0; s.q.wf = 0; s.q.vx = 6; s.q.vy = -3; s.m.dclock += wait; if (mid) mid(s); const n = rndCalls(); const fired = R.fire(0, s.c, 'uu', { V:[] }); return { first, again:s.q.wf > 0, b:R.now(s.c).b, fired, draws:rndCalls() - n }; };
    const soon = twice(2), late = twice(W.secs + 0.1), half = twice(2, {}, s => { s.m.half = 2; }), kids = twice(2, { kids:true });
    ok(soon.first && soon.fired && !soon.again && soon.b === 0, `a defender who saw one 2s ago does not fall for the next, and he gets less of a start (${JSON.stringify(soon)})`); ok(late.again && late.b === 1, `${W.secs}s later he does`); ok(half.again && half.b === 1, 'and after half time'); ok(kids.again && kids.b === 1, 'and on Kids always');
    ok(soon.draws === late.draws, 'it reads no extra random number');
    { const s = stage(0, { gap:3 }); R.fire(0, s.c, 'uu', { V:[] }); s.m.dclock += 2; K.step.beat = [1, 1, 1]; const B = [0.7, 0.55, 0.4]; s.q.wf = 0; R.fire(0, s.c, 'rl', { V:[] }); ok(s.q.wf > 0, 'and it is the Goose Step alone he is wise to: a Side Step after one leaves him standing'); K.step.beat = B; }
    { W.keep = [1, 0, 0]; const lv = [0, 1, 2].map(diff => twice(2, { diff }).again); W.burst = u0; const got = [0, 1, 2].map(diff => twice(2, { diff }).b); ok(lv.join() === 'true,false,false' && got.join() === u0.join() && u0[0] === 1 && u0[1] > u0[2], `each level has its own share of both (${lv}; the burst ${got})`); W.keep = [0, 0, 0]; W.burst = [0, 0, 0]; }
    { const from = far => { const s = stage(0, { gap:1, dy:6, qv:[6, -3] }); s.q.x = s.c.x - far; s.q.y = s.c.y; R.fire(0, s.c, 'uu', { V:[] }); s.m.dclock += 2; s.put(); s.q.wf = 0; s.q.vx = 6; s.q.vy = -3; R.fire(0, s.c, 'uu', { V:[] }); return s.q.wf > 0; }; ok(!from(W.see - 1) && from(W.see + 1), `a man within ${W.see}m of it saw it, and one further off did not`); }
    { const s = stage(0, { gap:1, dy:6, qv:[6, -3] }); ok(!s.q.wf && (R.fire(0, s.c, 'uu', { V:[] }), s.q.wf > 0), 'a new match starts fresh'); }
    { const P = T.practice, st = D.settings(), was = JSON.parse(JSON.stringify(st)); Object.assign(st, was, { cat:'men', kids:false, diff:2 }); P.start('pass'); const m = M(), c = S.ctrlOf(0) || m.players[0], q = m.players.find(p => p.team !== c.team && S.ctrlOf(1) !== p), d = c.team ? -1 : 1;   // with a man coming across who saw the first (25 Dec 2026): nobody was near, so there was nobody to be wise and the check could not fail
      const go = () => { m.half = 2; m.clock = m.halfLen; c.hold = 1; c.side = -1; c.vx = 8*d; c.vy = 0; Object.assign(q, { x:c.x + d, y:c.y + 6*d, vx:6*d, vy:-3*d, down:0, bind:null, offside:0, wf:0 }); const f = R.fire(0, c, 'uu', { V:[] }), r = R.now(c); return `${f && r && r.e === 1 ? 'fresh' : 'tired'}, ${r && r.b === 1 ? 'full burst' : 'held up'}, ${q.wf > 0 ? 'fooled' : 'wise to it'}`; }, a = go(); m.dclock += 2; const b = go(); P.leave(); Object.assign(st, was); ok(a === 'fresh, full burst, fooled' && b === a, `neither rule in a Skill Game, first or again, with a man there who saw the first (${a}; ${b})`); }
    W.keep = k0; W.burst = u0; K.goose.beat = b0; ok(k0[0] >= 0.85 && k0[0] > k0[1] && k0[1] > k0[2], `less on each level up (${k0})`); }
});
/* 12. his own word stands where a possession call's plate would, over his pointer and the ball's marker, and never on such a plate, on another of his
   words, under the banner or on the other person's man (drawTags): he runs up the screen as fast as it rises, and "Not Fooled" read NOT [ball] OOLED
   on the camera behind him (24 Dec 2026, and the review the same day) */
section('12 his word is clear', () => {
  const cam = D.settings().cam, el = document.getElementById('banner'), BAN = { left:307, top:117, right:537, bottom:157 };   // a small banner, as the page lays it out at 844x390
  const banner = on => { el.firstElementChild = on ? { offsetLeft:BAN.left, offsetTop:0, offsetWidth:BAN.right - BAN.left, offsetHeight:40 } : null; el.rect = on ? { left:0, top:BAN.top, right:844, bottom:BAN.bottom, width:844, height:40 } : null; };
  const frame = () => { const at = {}; globalThis.__ctxSpy = (k, a) => { if (k === 'fillText' && /^(NOT FOOLED|PICKED UP|SIDE STEP|FEND)$/.test(a[0])) { const plate = a[0] === 'PICKED UP', w = a[0].length*(plate ? 8.5 : 7.4) + (plate ? 22 : 0); at[a[0]] = { y:a[2], left:a[1] - w/2, right:a[1] + w/2, top:a[2] - (plate ? 14 : 12), bottom:a[2] + (plate ? 12 : 0) }; } if (k === 'roundRect' && a[2] === 26 && a[3] === 17) at.mark ??= { left:a[0], right:a[0] + 26, top:a[1], bottom:a[1] + 22 }; }; D.render(1/60); globalThis.__ctxSpy = null; return at; };
  const on = (a, b) => (a && b ? Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left))*Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) : 0), hid = a => on(a, BAN)/((a.right - a.left)*(a.bottom - a.top)), show = f => Object.entries(f).map(([k, b]) => `${k} ${b.left.toFixed(0)},${b.top.toFixed(0)}`).join('  ');
  const see = (s, tags, n = 2) => { s.m.tags = tags; let f; for (let i = 0; i < n; i++) f = frame(); return f; };
  D.view(844, 390); banner(false);
  for (const two of [false, true]) for (const c of two ? [0] : [0, 1, 2, 3]) for (const team of two ? [0, 1] : [0]) { D.settings().cam = c; const s = stage(team, { two, gap:20 }), m = s.m; for (let i = 0; i < 30; i++) { s.step(1, 0); D.render(1/60); }
    const call = o => ({ text:'Picked Up', x:s.c.x, y:s.c.y, t:0, k:'#fff', call:true, p:s.c, n:m.stepN, ...o }), word = (text, o) => { const was = m.tags; m.tags = []; C.tag(text, s.c.x, s.c.y); const t = { ...m.tags[0], ...o }; m.tags = was; return t; }, name = two ? `Two Player, seat ${team}` : `camera ${c}`;
    const plate = see(s, [call()])['PICKED UP'], lone = see(s, [word('Not Fooled')]);
    ok(word('Fend').man === s.c && Math.abs(lone['NOT FOOLED'].y - plate.y) <= 8 && !on(lone['NOT FOOLED'], lone.mark), `${name}: his word is where a call's plate stands, over his marker (${show(lone)}, the plate ${plate.top.toFixed(0)})`);
    for (const [what, o] of [['over', {}], ['under', { place:'under' }]]) { const f = see(s, [call(o), word('Not Fooled')]); ok(f['NOT FOOLED'] && !on(f['NOT FOOLED'], f['PICKED UP']), `${name}: and clear of a call ${what} him (${show(f)})`); }
    { const f = see(s, [word('Not Fooled', { place:'under' }), call({ place:'under' })]); ok(!on(f['NOT FOOLED'], f['PICKED UP']), `${name}: and of a call that takes the place his word had (${show(f)})`); }
    { m.tags = [word('Side Step')]; const a = frame()['SIDE STEP']; m.tags.push(word('Fend')); frame(); const f = frame(); ok(!on(f['SIDE STEP'], f.FEND) && Math.abs(f['SIDE STEP'].y - a.y) < 2, `${name}: two of his words at once are clear of each other, and the first keeps its place (${show(f)})`); }
    { m.tags = [word('Not Fooled'), call()]; const f = [0, 1, 2, 3].map(frame), y = f.slice(1).map(q => q['NOT FOOLED'] && q['NOT FOOLED'].y); ok(f.every(q => !on(q['NOT FOOLED'], q['PICKED UP'])) && y.every(v => Math.abs(v - y[0]) < 2), `${name}: a word and a call of the same step never touch, and neither jumps (${y.map(v => v && v.toFixed(0))})`); }
    banner(true); for (const [what, tags] of [['a call', () => [call(), word('Not Fooled')]], ['another word', () => [word('Side Step'), word('Fend')]]]) { const f = see(s, tags(), 3), w = f['NOT FOOLED'] || f.FEND; ok(w && hid(w) < 0.5 && !on(w, f['PICKED UP'] || f['SIDE STEP']), `${name}: with the banner up and ${what} there too, his word is not under it (${show(f)})`); } banner(false);
    { m.tags = [word('Side Step')]; const a = frame(), y0 = a['SIDE STEP'].y, x0 = a['SIDE STEP'].left; m.ball.state = 'loose'; m.ball.carrier = null; const b = frame()['SIDE STEP']; Object.assign(m, { phase:'set', set:{ kind:'ruck', team, x:s.c.x, y:s.c.y, t:1 } }); s.c.x -= 14*s.d; s.c.y -= 12; const f = frame()['SIDE STEP'];
      ok(Math.abs(b.y - y0) < 8 && Math.abs(f.y - y0) < 10 && Math.abs(f.left - x0) < 10, `${name}: it does not drop as the ball leaves him, nor go with him to a restart (y ${y0.toFixed(0)}, ${b.y.toFixed(0)}, ${f.y.toFixed(0)}; x ${x0.toFixed(0)}, ${f.left.toFixed(0)})`); } }
  { // near the top touchline on Top the second word has no room over him; in Two Player neither side may be the other person's man
    D.settings().cam = 0; const second = (o, y, q) => { const s = stage(0, o); s.c.y = y; if (q) { S.setCtrl(1, s.q); s.q.x = s.c.x + q[0]; s.q.y = y + q[1]; } for (let i = 0; i < 90; i++) { s.m.ball.x = s.c.x; s.m.ball.y = y; D.render(1/60); } s.m.tags = []; C.tag('Side Step', s.c.x, y); frame(); C.tag('Fend', s.c.x, y); frame(); return s.m.tags.map(t => t.place).join(); };
    const top = second({ gap:20 }, 2), up = second({ gap:20, two:true }, 35, [0, -5]), down = second({ gap:20, two:true }, 35, [0, 4]); ok(/^under,(left|right)$/.test(top) && /^under,(left|right)$/.test(up) && /^over,(left|right)$/.test(down), `beside him where the other side is the frame's edge or the other person's man (${top}; ${up}; ${down})`); }
  { // a small phone, a run out from his own line: the ball's marker rises toward the top of the frame, and the word has to go up out of its way. From 14m and 16m too (25 Dec 2026): from 12m alone the marker never rose as far as the word, so the check could not fail
    D.view(568, 320); const got = [1, 2, 3].flatMap(c => [12, 14, 16].map(x0 => { D.settings().cam = c; const s = stage(0, { gap:20 }); s.c.x = x0; for (let i = 0; i < 40; i++) { s.m.ball.x = x0; D.render(1/60); } s.m.tags = []; C.tag('Side Step', s.c.x, s.c.y); const o = { c, over:0, seen:0, high:999 };
      for (let i = 0; i < 40; i++) { s.inp.jx = 1; s.inp.jy = 0; s.c.vx = 8; T.update(STEP); const f = frame(), w = f['SIDE STEP'], k = f.mark; if (!w || !k) continue; o.seen++; o.high = Math.min(o.high, k.top); o.over = Math.max(o.over, Math.min(w.bottom, k.bottom) - Math.max(w.top, k.top)); } return o; }));
    ok(got.every(o => o.over <= 1 && o.seen === 40), `568x320, from his own line: clear of the ball's marker on every camera behind, the two seen all the way (at most ${got.map(o => o.over.toFixed(0))}px on it; seen ${got.map(o => o.seen)} of 40)`);
    ok([1, 2, 3].every(c => got.some(o => o.c === c && o.high < 95)), `with the marker up where a call's plate would stop short of clear (its top at ${got.map(o => o.high.toFixed(0))})`); D.view(844, 390); }
  { const s = stage(); s.m.tags = []; C.tag('Big Hit', s.q.x, s.q.y); ok(!s.m.tags[0].man, 'a word at another man stays where it happened, as before'); K.words = false; s.m.tags = []; C.tag('Fend', s.c.x, s.c.y); ok(!s.m.tags[0].man, 'and with MOVES.run.words off, so does his'); K.words = true; }
  D.settings().cam = cam;
});
/* 13. a finger or a palm left on the glass while a controller plays (25 Dec 2026). The recogniser took the thumb whenever a finger was down, so the
   pad steered him and none of its moves came. Every frame is the page's own: the finger's events, then the pad's poll, then the step */
section('13 a finger resting', () => {
  const zone = document.getElementById('zone'), cam = D.settings().cam, g = { index:0, mapping:'standard', connected:true, buttons:Array.from({ length:17 }, () => ({ pressed:false, value:0 })), axes:[0, 0, 0, 0] };
  padStub([g]); fire('gamepadconnected', { gamepad:g }); D.settings().cam = 1; let id = 7000;   // Mid: up the screen is up the run
  const AT = { rest:() => [0, 0], shake:n => [2*Math.sin(n*2.1), 2*Math.cos(n*1.7)], drift:n => [n*0.5, -n*0.3], lean:n => (n < 6 ? [n*5, 0] : [30, 0]), out:n => (n < 6 ? [0, -n*12] : [0, -60]) };   // px from where it came down, by the frame
  const play = (finger, fn, o = {}) => { const s = stage(o.seat ?? 0, o), on = ++id; let n = 0, down = false; const at = { clientX:120, clientY:250 }; s.inp.jx = s.inp.jy = 0;
    const f = { s, on, touch(x, y) { at.clientX = 120 + x; at.clientY = 250 + y; if (!down) { down = true; zone.fire('pointerdown', { pointerId:on, ...at }); } else zone.fire('pointermove', { pointerId:on, ...at }); }, lift() { if (down) zone.fire('pointerup', { pointerId:on }); down = false; finger = null; },
      go(x, y, k) { for (let i = 0; i < k; i++) { if (finger) { const p = AT[finger](n); if (finger !== 'rest' || !down) f.touch(...p); } n++; g.axes[0] = x; g.axes[1] = y; T.pollPads(); s.put(); T.update(STEP); } }, pair(p, k = 5, e = 3) { for (const c of p) { f.go(...PADV[c], k); f.go(0, 0, e); } } };
    f.go(...PADV.u, 30); fn(f); if (down) f.lift(); g.axes[0] = g.axes[1] = 0; T.pollPads(); return s.fired(); };
  const PADV = { u:[0, -1], d:[0, 1], l:[-1, 0], r:[1, 0] }, bad = []; let n = 0;
  for (const kids of [false, true]) for (const finger of [null, ...Object.keys(AT)]) for (const [name, pair] of Object.entries(PAIR)) for (const [k, e] of [[4, 3], [6, 3], [8, 5]]) { n++; const got = play(finger, f => { f.go(0, 0, 3); f.pair(pair, k, e); f.go(0, 0, 40); }, { kids }); if (got !== name) bad.push(`${finger || 'no finger'}, ${pair}${kids ? ' Kids' : ''} made ${got || 'nothing'}`); }
  ok(!bad.length, `the pad's own move with a finger resting, shaking, drifting or left leaning, as with none (${n - bad.length} of ${n}${bad.length ? ': ' + bad.slice(0, 4).join('; ') : ''})`);
  { const none = []; for (const kids of [false, true]) for (const finger of Object.keys(AT)) for (const [what, fn] of [['the pad idle', f => f.go(0, 0, 90)], ['the pad held forward', f => f.go(0, -1, 90)], ['one push', f => { f.go(0, 0, 3); f.go(1, 0, 5); f.go(0, 0, 40); }], ['a pad stick a little off centre', f => f.go(0.24, 0.1, 90)]]) { const got = play(finger, fn, { kids }); if (got) none.push(`${finger}, ${what} made ${got}`); }
    ok(!none.length, `and the finger makes none of its own (${none.length}${none.length ? ': ' + none.slice(0, 4).join('; ') : ''})`); }
  const flick = (f, x, y) => { for (const [a, b] of [[x, y], [0, 0]]) { f.touch(a*0.5, b*0.5); f.go(...f.pad, 1); f.touch(a, b); f.go(...f.pad, 3); } }, thumb2 = (pad, fn) => play(null, f => { f.pad = pad; f.go(0, 0, 3); f.touch(0, 0); f.go(...pad, 20); fn(f); });
  for (const [what, pad] of [['at rest', [0, 0]], ['drifting a little', [0.24, 0.1]]]) { const got = thumb2(pad, f => { flick(f, 60, 0); flick(f, -60, 0); f.go(...pad, 10); }); ok(got === 'stepL', `the finger that rested, then flicks right and left, with the pad ${what}: his own Side Step (${got || 'nothing'})`); }
  { const got = thumb2([0, 0], f => { flick(f, 60, 0); f.pair('l'); f.go(0, 0, 30); }); ok(!got, `a push by the thumb and one by the pad are no pair (${got || 'nothing'})`); }
  { // both hands at once, the same move or two, together or one a little behind: one move, never two
    const two = []; let k = 0; for (const [a, b] of [['rl', 'rl'], ['rl', 'lr'], ['uu', 'rr'], ['ll', 'uu']]) for (const late of [0, 2, 4, 7, 12, 20]) { k++; const XY = { u:[0, -60], d:[0, 60], l:[-60, 0], r:[60, 0] }, seq = (p, at, v) => i => { const q = i - at; return q >= 0 && q < 4 ? v[p[0]] : q >= 7 && q < 11 ? v[p[1]] : [0, 0]; };
      const th = seq(a, 0, XY), pd = seq(b, late, PADV), got = thumb2([0, 0], f => { for (let i = 0; i < 120; i++) { f.touch(...th(i)); f.go(...pd(i), 1); } }), want = Object.keys(PAIR).filter(n => PAIR[n] === a || PAIR[n] === b); if (!want.includes(got)) two.push(`${a} by thumb, ${b} by pad ${late} frames on made ${got || 'nothing'}`); }
    ok(!two.length, `the thumb and the pad both making a move at once make one, never two (${two.length} of ${k}${two.length ? ': ' + two.slice(0, 3).join('; ') : ''})`); }
  { const got = play('rest', f => { f.go(0, 0, 3); f.go(...PADV.r, 5); f.go(0, 0, 2); f.lift(); f.go(0, 0, 1); f.go(...PADV.l, 5); f.go(0, 0, 10); }); ok(got === 'stepL', `the finger lifted between the pad's two pushes: still its move (${got || 'nothing'})`);
    const held = play('rest', f => { f.go(0, 0, 3); f.go(...PADV.r, 5); f.go(0, 0, 3); f.go(...PADV.r, 16); f.lift(); f.go(...PADV.r, 20); f.go(0, 0, 3); f.go(...PADV.r, 5); f.go(0, 0, 90); }); ok(held === 'dummyR', `lifted while the pad's second push is held: that hold is not a new push (${held})`);
    const c0 = K.cd; K.cd = 0; const lift = play('rest', f => { f.go(0, 0, 3); f.go(...PADV.r, 20); f.lift(); f.go(...PADV.r, 2); f.go(0, 0, 3); f.go(...PADV.r, 5); f.go(0, 0, 10); }); K.cd = c0; ok(!lift, `nor is one held long before the lift a tap after it (${lift || 'nothing'})`); }
  { const got = play('rest', f => { f.go(0, 0, 3); f.go(...PADV.r, 5); f.s.c.hold = 0; f.s.inp.gest.who = null; f.go(...PADV.r, 8); f.go(0, 0, 3); f.go(...PADV.r, 5); f.go(0, 0, 10); }); ok(!got, `a pad's push held into a new carry is where he starts from, never a tap (${got || 'nothing'})`); }
  { const got = play('rest', f => { f.go(0, 0, 3); f.go(...PADV.r, 3); fire('gamepaddisconnected', { gamepad:g }); const inp = f.s.inp; ok(!inp.padStick && !inp.jx, 'the pad unplugged lets go of the stick'); M().paused = false; padStub([]); f.go(0, 0, 60); }); ok(!got, `and no move comes of it (${got || 'nothing'})`); padStub([g]); fire('gamepadconnected', { gamepad:g }); }
  { // Two Player: the pad is seat 1's, the finger seat 0's
    const s = stage(1, { two:true }), step = k => { for (let i = 0; i < k; i++) { T.pollPads(); s.put(); T.update(STEP); } }; s.inp.jx = 0; g.buttons[0].pressed = false;
    zone.fire('pointerdown', { pointerId:++id, clientX:120, clientY:250 }); for (const v of 'rl') { s.step(0, 0, 3); s.step(...VEC[v], 5); } s.step(0, 0, 3); zone.fire('pointerup', { pointerId:id }); ok(s.fired() === 'stepL' && !inputs[0].padStick, `Two Player: seat 1's stick makes its move with seat 0's finger down (${s.fired() || 'nothing'})`); }
  D.settings().cam = cam; g.axes[0] = g.axes[1] = 0; T.pollPads(); padStub([]);
});
console.log(`Running moves: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

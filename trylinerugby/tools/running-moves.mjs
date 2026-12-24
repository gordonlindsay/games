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
    ok(C.maxSpeed(s.c) < pace, 'he stutters first'); s.step(1, 0, 12); ok(near(C.maxSpeed(s.c)/pace, K.goose.burst, 1e-6), `then bursts x${K.goose.burst}`);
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
  const hand = s => casualStep(PROFILES.casual, s), minis = T.teams.natList('minis');
  const set = () => [0, 1, 2].map(diff => match({ seed:61 + diff, diff, arcade:true }, hand)).concat(match({ seed:71, diff:1 }, () => bot(0)));
  const mild = () => [match({ seed:81, diff:0, kids:true }, hand), match({ seed:82, diff:1, a:minis[0], b:minis[1] }, hand)], ai = () => match({ seed:91, diff:2, auto:true });
  const ai1 = ai(), now = set().concat(mild()).join(' ');
  K.on = false; const off = set().join(' '), m0 = mild().join(' '), ai0 = ai(); K.on = true;
  ok(off === BEFORE.set && m0 === BEFORE.mild, `MOVES='{"run":{"on":false}}' is c23dc3a draw for draw, Kids and Minis too (${off} ${m0})`); ok(now === SHIPS, `and the game as it ships plays as pinned (${now})`);
  ok(ai1 === BEFORE.ai && ai0 === BEFORE.ai, `the CPU against itself plays as c23dc3a, on or off (${ai1})`);
  let n = 0; for (const seed of [5, 6]) { match({ seed, diff:2, arcade:true }, hand); n += M().stats.run1 || 0; } ok(n === 0, 'the CPU never makes a move');
});
console.log(`Running moves: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

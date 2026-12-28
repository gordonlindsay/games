// The runner's moves (src/running-moves.js, MOVES.run; 24 Dec 2026, asked for with one flick since 27 Dec): a flick of the Skill button, of a
// controller's right stick, I with a direction key, or two quick presses of the keys, read by where it points on the screen for either team,
// both seats and every camera; the running stick never makes one; what each move does and costs; the youngest's gentler terms and Minis with no
// Hand-Off; the CPU as it was; and the switch, which gives main's build before them (c23dc3a) draw for draw. tools/controls.mjs has the button
// under real fingers in Chrome, and every button of a controller.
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
const clear = () => { for (const inp of inputs) { inp.keys.clear(); inp.held.clear(); inp.src.a = inp.src.b = inp.src.c = inp.src.mv = 0; inp.aDown = inp.bDown = inp.cDown = false; inp.aPressed = inp.bPressed = inp.cPressed = false; inp.flick = 0; inp.jx = inp.jy = 0; inp.mv = inp.mvKey = inp.lastKey = null; inp.latch = inp.padStick = false; inp.gest = null; } };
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
/* one flick, the runner's way `w` ('u' on, 'd' back, 'l' and 'r' his sides), as the screen shows it now: across it on Top, up it behind him */
const flick = (s, w) => { const seat = s.inp.seat, v = [[0, -1], [0, 1], [-1, 0], [1, 0]].map(([x, y]) => ({ x, y })).find(v => R.way(seat, v, s.d) === w); return R.ask(s.inp, v); };
/* a move made as a player makes it, then `on` steps of running on. A Dummy to a chosen side is made through runFire: a tap picks its own side (section 1) */
const push = (s, pair, on = 5) => { if (pair[0] === pair[1] && /[lr]/.test(pair)) { R.fire(s.team, s.c, pair, { V:[] }); s.step(1, 0, on); } else { flick(s, { uu:'u', dd:'d', rl:'l', lr:'r' }[pair]); s.step(1, 0, on); } };
/* two quick presses of the keys, `on` steps each with `off` steps between */
const KEY = team => (team ? { u:'ArrowLeft', d:'ArrowRight', l:'ArrowDown', r:'ArrowUp' } : { u:'KeyD', d:'KeyA', l:'KeyW', r:'KeyS' });
const run = (s, n) => { s.inp.jx = s.inp.jy = 0; for (let i = 0; i < n; i++) { s.put(); T.update(STEP); } };
const press = (s, pair, on = 5, off = 3) => { const k = KEY(s.team); for (const w of pair) { down(k[w]); run(s, on); up(k[w]); run(s, off); } };
const ev = code => ({ code, repeat:false, preventDefault() {} }), down = code => T.onKey(ev(code), true), up = code => T.onKey(ev(code), false);

section('1 one flick', () => {
  const cam = D.settings().cam;
  // each way on every camera: Top runs across the screen, the rest up it. The four ways of the screen, and what each is for a runner going that way
  const SEE = { 0:{ 0:{ right:'goose', left:'hand', up:'stepL', down:'stepR' }, 1:{ left:'goose', right:'hand', down:'stepL', up:'stepR' } }, 1:{ up:'goose', down:'hand', left:'stepL', right:'stepR' } }, V = { up:[0, -30], down:[0, 30], left:[-30, 0], right:[30, 0] };
  for (const [c, team] of [[0, 0], [0, 1], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1], [3, 1]]) for (const [way, want] of Object.entries(c ? SEE[1] : SEE[0][team])) {
    const s = stage(team); D.settings().cam = c; ok(R.ask(s.inp, { x:V[way][0], y:V[way][1] }), 'asked'); s.step(1, 0, 1); ok(s.fired() === want, `camera ${c}, team ${team}: ${way} is ${want} (${s.fired() || 'nothing'})`); D.settings().cam = cam; }
  for (const seat of [0, 1]) for (const [way, want] of Object.entries(SEE[0][seat])) { const s = stage(seat, { two:true }); D.settings().cam = 2; R.ask(s.inp, { x:V[way][0], y:V[way][1] }); s.step(1, 0, 1); ok(s.fired() === want, `Two Player, seat ${seat}: ${way} is ${want} (${s.fired() || 'nothing'})`); D.settings().cam = cam; }
  { const s = stage(); push(s, 'rl'); ok(s.c.vy < -1, `a step left goes to his left (${s.c.vy.toFixed(1)})`); const t = stage(1); push(t, 'rl'); ok(t.c.vy > 1, `and coming the other way his left is the other side (${t.c.vy.toFixed(1)})`); }
  { // between two ways, the nearer: 40 degrees off up is still up, 50 is a step
    const at = a => { const s = stage(); D.settings().cam = 2; R.ask(s.inp, { x:Math.sin(a*Math.PI/180), y:-Math.cos(a*Math.PI/180) }); s.step(1, 0, 1); D.settings().cam = cam; return s.fired(); }; ok(at(40) === 'goose' && at(-40) === 'goose' && at(50) === 'stepR' && at(-50) === 'stepL' && at(130) === 'stepR' && at(140) === 'hand', `a slanting flick is the nearest of the four (${[40, -40, 50, -50, 130, 140].map(at)})`); }
  // the names a resting finger sees are what the flicks do, on every camera, with no Hand-Off in Minis
  for (const c of [0, 1, 2, 3]) { stage(); D.settings().cam = c; const n = R.names(0); ok(c ? n.u === 'Goose Step' && n.d === 'Hand-Off' && n.l === 'Side Step' && n.r === 'Side Step' : n.r === 'Goose Step' && n.l === 'Hand-Off' && n.u === 'Side Step' && n.d === 'Side Step', `camera ${c}: the names stand where the moves are (${JSON.stringify(n)})`); D.settings().cam = cam; }
  { stage(0, { minis:true }); D.settings().cam = 2; ok(R.names(0).d === '' && R.names(0).u === 'Goose Step', 'Minis: no Hand-Off among the names'); D.settings().cam = cam; }
  // a tap is a Dummy, to the side where it would do most
  const tap = (o, f) => { const s = stage(0, o); if (f) f(s); R.ask(s.inp, null); s.inp.jx = 1; T.update(STEP); return s.fired(); };
  ok(tap({ dy:2 }) === 'dummyR' && tap({ dy:-2 }) === 'dummyL', 'a tap, a team-mate each side: the way that takes the man in front further off his line');
  ok(tap({ alone:'r', dy:-2 }) === 'dummyR' || tap({ alone:'r', dy:-2 }) === 'dummyL', 'and with nobody to show it to it is still a Dummy');
  ok(tap({}, s => { s.b.y = 5; s.q.y = 33; }) === 'dummyR' && tap({}, s => { s.a.y = 5; s.q.y = 37; }) === 'dummyL', 'with one team-mate in reach, to that one, whichever side the defender is on');
  ok(tap({ gap:30 }, s => { s.a.y = 38; }) === 'dummyR' && tap({ gap:30 }, s => { s.b.y = 32; }) === 'dummyL', 'with nobody near to sell it to, to the nearer team-mate');
  { const s = stage(1, { dy:2 }); R.ask(s.inp, null); s.step(1, 0, 1); ok(s.fired() === 'dummyR', `and coming the other way his right is his right (${s.fired()})`); }
  { const s = stage(0, { dy:2 }), n = rndCalls(); R.side(s.c); ok(rndCalls() === n, 'choosing the side draws nothing'); }
});

section('2 touch, keys and pads', () => {
  const btn = document.getElementById('btnM'); let id = 40;
  { const s = stage(); id++; btn.fire('pointerdown', { pointerId:id, clientX:600, clientY:300 }); btn.fire('pointermove', { pointerId:id, clientX:600, clientY:279 }); s.step(1, 0, 1); ok(s.fired() === 'stepL', `the Move button flicked up the screen on Top, the thumb still down: a step to his left (${s.fired() || 'nothing'})`); btn.fire('pointerup', { pointerId:id }); }
  const KEYS = [[0, {}, { u:'KeyD', d:'KeyA', l:'KeyW', r:'KeyS' }], [0, {}, { u:'ArrowRight', d:'ArrowLeft', l:'ArrowUp', r:'ArrowDown' }], [1, { two:true }, { u:'ArrowLeft', d:'ArrowRight', l:'ArrowDown', r:'ArrowUp' }]];
  for (const [team, o, k] of KEYS) for (const [name, pair] of Object.entries(PAIR)) {
    const s = stage(team, o), run = n => { s.inp.jx = s.inp.jy = 0; for (let i = 0; i < n; i++) { s.put(); T.update(STEP); } };
    const hold = pair[0] === 'l' || pair[0] === 'r'; if (hold) { down(k.u); run(12); } else run(2);   // the run key held while he taps across
    for (const p of pair) { down(k[p]); run(5); up(k[p]); run(4); } if (hold) up(k.u);
    ok(s.fired() === name, `keys, team ${team}: ${k[pair[0]]} ${k[pair[1]]}${hold ? ' with ' + k.u + ' held' : ''} is ${name} (${s.fired() || 'nothing'})`); }
  { const s = stage(), run = n => { s.inp.jx = 0; for (let i = 0; i < n; i++) { s.put(); T.update(STEP); } }; run(2); down('KeyS'); run(5); down('KeyW'); run(2); ok(s.fired() === 'stepL', `keys rolled, the second down before the first is up: still a step (${s.fired() || 'nothing'})`); up('KeyS'); up('KeyW'); }
  { // I with a direction key: the key pressed while I is down, or just before it; the back key does not turn him round
    for (const [name, w] of [['goose', 'u'], ['hand', 'd'], ['stepL', 'l'], ['stepR', 'r']]) for (const first of [true, false]) { const s = stage(), k = KEY(0)[w]; run(s, 2); if (first) { down('KeyI'); down(k); } else { down(k); down('KeyI'); } run(s, 2); ok(s.fired() === name && (w !== 'd' || !s.inp.keys.has(k)), `keys: ${first ? 'I then ' + k : k + ' then I'} is ${name} (${s.fired() || 'nothing'}${w === 'd' ? ', and steers nothing' : ''})`); up(k); up('KeyI'); run(s, 2); ok(!s.inp.mvKey && s.fired() === name, 'and letting go makes no more'); }
    { const s = stage(0, { dy:2 }); run(s, 2); down('KeyD'); run(s, 20); s.inp.lastKey.at -= 1000; down('KeyI'); up('KeyI'); run(s, 1); ok(s.fired() === 'dummyR' && s.inp.keys.has('KeyD'), `keys: running on and I tapped alone is a Dummy (${s.fired() || 'nothing'})`); up('KeyD'); }
    { const s = stage(0, { two:true }); run(s, 2); down('KeyI'); down('KeyD'); run(s, 2); ok(!s.fired(), 'the halves of a shared keyboard have no I'); up('KeyD'); up('KeyI'); }
    { const s = stage(); s.m.ball.state = 'loose'; s.m.ball.carrier = null; down('KeyI'); down('KeyD'); up('KeyD'); up('KeyI'); ok(!s.inp.mv, 'and without the ball it asks for nothing'); } }
  const g = { index:0, mapping:'standard', connected:true, buttons:Array.from({ length:17 }, () => ({ pressed:false, value:0 })), axes:[0, 0, 0, 0] };
  padStub([g]); fire('gamepadconnected', { gamepad:g });
  const poll = (s, n) => { for (let i = 0; i < n; i++) { T.pollPads(); s.put(); T.update(STEP); } };
  { const s = stage(); s.inp.jx = 0; for (const b of [13, 12]) { g.buttons[b].pressed = true; poll(s, 5); g.buttons[b].pressed = false; poll(s, 3); } ok(s.fired() === '', `d-pad Down, Up: running, and no move (${s.fired() || 'nothing'})`); }
  { const s = stage(); s.inp.jx = 0; for (const x of [-1, -1]) { g.axes[0] = x; poll(s, 5); g.axes[0] = 0; poll(s, 3); } ok(s.fired() === '', `a pad's left stick back twice: running, and no move (${s.fired() || 'nothing'})`); }
  { const s = stage(); poll(s, 2); g.axes[2] = -1; poll(s, 3); g.axes[2] = 0; poll(s, 2); ok(s.fired() === 'hand', `its right stick flicked back: a Hand-Off (${s.fired() || 'nothing'})`); }
  padStub([]);
});

section('3 what is not a move', () => {
  const none = (what, fn, o) => { const s = stage(0, o); fn(s); ok(s.fired() === '', `${what} is no move (${s.fired()})`); };
  none('forward held', s => s.step(1, 0, 90));
  for (const pair of Object.values(PAIR)) none(`the running stick pushed ${pair}, as it once was made`, s => { s.step(0, 0, 3); s.step(...VEC[pair[0]], 5); s.step(0, 0, 3); s.step(...VEC[pair[1]], 5); });
  { const zone = document.getElementById('zone'), s = stage(), step = n => { for (let i = 0; i < n; i++) { s.put(); T.update(STEP); } }; let id = 20; s.inp.jx = 0; step(2);
    for (const y of [300, 200, 200, 300]) { id++; zone.fire('pointerdown', { pointerId:id, clientX:100, clientY:250 }); zone.fire('pointermove', { pointerId:id, clientX:100, clientY:y }); step(3); zone.fire('pointerup', { pointerId:id }); step(3); } ok(s.fired() === '', `nor is any swipe of the steering thumb (${s.fired() || 'nothing'})`); }
  none('a flick with Pass held', s => { s.inp.aDown = s.inp.aPressed = true; s.step(1, 0, 1); ok(!flick(s, 'l'), 'it is not even asked for'); s.inp.aDown = false; });
  none('a flick with Kick held', s => { s.inp.bDown = s.inp.bPressed = true; s.step(1, 0, 1); flick(s, 'l'); s.inp.bDown = false; });
  none('a flick held in a tackle', s => { s.c.bind = { c:s.c, q:s.q }; flick(s, 'l'); s.c.bind = null; s.step(1, 0, 3); });
  none('a flick on the pause card', s => { s.m.paused = true; flick(s, 'l'); s.m.paused = false; s.step(1, 0, 3); });
  none('a first press held 0.3s, then another', s => { const k = KEY(0); down(k.r); run(s, 18); up(k.r); run(s, 3); down(k.l); run(s, 5); up(k.l); });
  none('two presses 0.35s apart', s => { const k = KEY(0); down(k.r); run(s, 5); up(k.r); run(s, 21); down(k.r); run(s, 5); up(k.r); });
  none('two presses split by a missed step (a close-up)', s => { const k = KEY(0); down(k.r); run(s, 5); up(k.r); run(s, 2); s.inp.gest.n -= 1; down(k.l); run(s, 5); up(k.l); });
  { const s = stage(); s.c.hold = 0; flick(s, 'l'); s.step(1, 0, 2); ok(s.fired() === '', `his first ${K.since}s on the ball (${s.fired()})`); s.step(1, 0, 6); ok(s.fired() === 'stepL', `a flick in them waits for them to pass (${s.fired() || 'nothing'})`); }
  { const s = stage(); push(s, 'rr'); push(s, 'uu'); ok(s.fired() === 'dummyR' && R.cooling(s.c), `a second move inside ${K.cd}s does nothing (${s.fired()})`); s.step(1, 0, Math.ceil(K.cd*60)); ok(!R.cooling(s.c), 'then the button is bright again'); push(s, 'uu'); ok(s.fired() === 'dummyR,goose', `and the next one goes (${s.fired()})`); }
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
  { // and give him back no more than that: pace a knock cost him before them stays lost. Any move used to hand him his full pace again
    const s = stage(); s.step(1, 0, 4); const full = s.c.vx; s.c.vx *= 0.2; s.step(1, 0, 8); let best = s.c.vx; const k = KEY(0).u; for (const [on, n] of [[0, 3], [1, 5], [0, 3]]) { (on ? down : up)(k); for (let i = 0; i < n; i++) { run(s, 1); best = Math.max(best, s.c.vx); } } down(k); run(s, 1); up(k); ok(s.fired() === 'goose' && s.c.vx <= best + 0.5 && best < full - 2, `a runner checked from ${full.toFixed(1)} m/s, no faster than ${best.toFixed(1)} as he presses, goes on at ${s.c.vx.toFixed(1)}`); }
  { const s = stage(0, { gap:3 }), p = C.tackleChance(s.q, s.c, 'ai'); const f = K.feet; K.feet = 1; ok(near(p/C.tackleChance(s.q, s.c, 'ai'), f, 1e-6), `a computer's man holds your carrier x${f} as often, for the flicks that no longer go off by themselves`); K.feet = f; }
});

/* 5. one on one, 150 runs each: the right move beats running straight on, and the wrong one does not */
section('5 none is always right', () => {
  const go = (kind, name, seed) => { reseed(seed); const s = stage(0, { alone:kind === 'alone' ? 'r' : null }), { m, c, q } = s, J = () => (Math.random() - 0.5)*3;
    const [x, y, vx, vy] = kind === 'chase' ? [-3, 2, 8.5, 0] : kind === 'across' ? [8, 9, 0, -6] : [14, 0, 0, 0];
    for (const p of m.players) if (p.team) p.offside = 99; q.offside = 0; q.x = 60 + x + J(); q.y = 35 + y + J(); q.vx = vx; q.vy = vy; q.tcd = 0; c.x = 45 + 15; let t = -1, n = 0;
    for (; n < 180; n++) { if (name && t < 0 && Math.hypot(q.x - c.x, q.y - c.y) <= 6.5) t = 0; const v = VEC.u; if (t >= 0 && t++ === 10) R.fire(0, c, PAIR[name], { V:[] }); s.inp.jx = v[0]; s.inp.jy = v[1]; T.update(STEP); if (m.phase !== 'play' || m.ball.carrier !== c || c.bind || c.down > 0) return 0; }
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
  ok(six === 0 && eight === 0, `nor do a 6 year old's or an 8 year old's (${six}, ${eight})`);
  ok(casual === 0 && weave === 0, `the running stick never makes a move: a casual adult's, and one weaving hard all match (${casual}, ${weave})`);
});

const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36); };
const match = (o, hand) => { reseed(o.seed); const r = rndCalls(); T.newMatch(o.a ?? 0, o.b ?? 1, { halfLen:90, headless:true, duels:'live', ...o }); clear(); const s = { wobT:0, defT:0, lag:0 }, m = M(); let n = 0, out = ''; while (!m.over && n++ < 100000) { if (hand) hand(s); T.update(STEP); if (n % 200 === 0) out += m.players.map(p => p.x.toFixed(6) + p.y.toFixed(6)).join(); } return hash(out + JSON.stringify([m.score, m.stats.tackles, m.stats.steps || 0, m.stats.dummies0 || 0, rndCalls() - r])); };
section('7 the youngest', () => {
  for (const [who, o] of [['Kids', { kids:true }], ['Minis', { minis:true }]]) {
    for (const [name, pair] of Object.entries(PAIR)) { const want = who === 'Minis' && name === 'hand' ? '' : name, s = stage(0, o); push(s, pair); ok(s.fired() === want, `${who}: ${pair} is ${want || 'nothing'} (${s.fired() || 'nothing'})`); }
    const s = stage(0, o); press(s, 'rl', 16, 10); ok(s.fired() === 'stepL', `${who}: slower presses of the keys, 0.27s with 0.17s between, still count (${s.fired() || 'nothing'})`);
    const a = stage(); press(a, 'rl', 16, 10); ok(a.fired() === '', 'and on Adults they do not'); }
  { const s = stage(0, { minis:true }), p = C.maxSpeed(s.c); push(s, 'dd'); ok(C.maxSpeed(s.c) === p && !T.running.now(s.c), 'Minis: a flick back costs nothing'); push(s, 'rr'); ok(s.fired() === 'dummyR', 'and holds up no other move'); }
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
/* 9. the Skill button (Move in 1.41) under fingers, through its own listeners (src/input-touch.js): what is a flick, a tap and nothing at all, with the clock in
   hand. tools/controls.mjs does it with real touches in Chrome */
let finger = 5000;
section('9 the Skill button', () => {
  const $ = i => document.getElementById(i), btn = $('btnM'), cam = D.settings().cam, now0 = performance.now.bind(performance); let t = 1000, id = 0; performance.now = () => t;
  const go = (o = {}) => { D.releaseAll(); const s = stage(0, o); D.settings().cam = 2; s.at = (type, x = 0, y = 0, f = id, el = btn) => el.fire(type, { pointerId:f, clientX:600 + x, clientY:300 + y }); s.down = () => { id = ++finger; s.at('pointerdown'); }; s.n = (k = 1) => { s.inp.jx = 0; s.inp.jy = -1; for (let i = 0; i < k; i++) { s.put(); T.update(STEP); } D.updateHud(); }; $('mv-names').hidden = true; s.n(); return s; };
  const show = s => s.fired() || 'nothing';
  try {
    { const s = go(); s.down(); s.at('pointermove', 0, -15); s.n(); ok(!s.fired(), '15px is not a flick yet'); s.at('pointermove', 0, -17); s.n(); ok(s.fired() === 'goose', `17px is, with the finger still down (${show(s)})`); s.at('pointermove', 60, 40); s.at('pointermove', -80, 0); s.n(120); s.at('pointerup', -80, 0); s.n(3); ok(s.fired() === 'goose', `whatever it does after, it is one move a press (${show(s)})`); }
    { const s = go(); s.down(); s.at('pointerup', -40, 2); s.n(); ok(s.fired() === 'stepL', `a flick so quick that only the lift tells of it (${show(s)})`); }
    { const s = go(); s.down(); btn.fire('pointermove', { pointerId:id, clientX:601, clientY:300, getCoalescedEvents:() => [{ clientX:630, clientY:300 }, { clientX:601, clientY:300 }] }); s.n(); ok(s.fired() === 'stepR', `out and back inside one frame (${show(s)})`); s.at('pointerup', 1, 0); }
    { const s = go({ dy:2 }); s.down(); t += 90; s.at('pointerup', 6, 4); s.n(); ok(s.fired() === 'dummyR', `a short touch is a tap, a Dummy (${show(s)})`); }
    { const s = go(); s.down(); s.n(); ok($('mv-names').hidden, 'no names under a finger just down'); t += 400; s.n(); ok(!$('mv-names').hidden && $('mv-u').textContent === 'Goose Step' && $('mv-l').textContent === 'Side Step' && $('mv-r').textContent === 'Side Step' && $('controls').classList.contains('skill') && $('mv-d').textContent === 'Hand-Off', 'a finger that rests on it sees the four names, the other three buttons faded');
      s.at('pointerup', 3, 3); s.n(2); ok(!s.fired() && $('mv-names').hidden && !$('controls').classList.contains('skill'), `and lifting makes nothing (${show(s)})`); s.down(); t += 400; s.n(); s.at('pointermove', 0, 30); s.n(); ok(s.fired() === 'hand' && $('mv-names').hidden, `or it flicks from there, and the names go (${show(s)})`); s.at('pointerup'); }
    { const s = go(); s.down(); s.at('pointercancel'); s.n(); ok(!s.fired() && !btn._held, 'a cancelled touch makes nothing'); }
    { const s = go(); s.down(); const one = id; id = ++finger; s.at('pointerdown'); s.at('pointermove', -50, 0); s.at('pointerup', -50, 0); s.n(); ok(!s.fired() && btn._held && btn._pointerId === one, `a second finger on it makes nothing, and the first keeps it (${show(s)})`); id = one; s.at('pointermove', -50, 0); s.n(); ok(s.fired() === 'stepL', 'the first still can'); s.at('pointerup'); }
    { const s = go(); s.down(); s.m.paused = true; D.releaseAll(); s.m.paused = false; s.at('pointermove', -50, 0); s.at('pointerup', -50, 0); s.n(2); ok(!s.fired(), `a pause while it is held: nothing after (${show(s)})`); }
    { const s = go(); s.down(); s.m.ball.state = 'loose'; s.m.ball.carrier = null; D.updateHud(); ok(!btn.hidden && btn.classList.contains('off') && !btn._held, 'the ball lost while it is held: the button fades in its place, and holds nothing'); s.at('pointerdown', 0, 0, ++finger); ok(!btn._held && !s.inp.mvDown, 'and a new finger on it is on nothing'); s.m.ball.state = 'held'; s.m.ball.carrier = s.c; s.n(); ok(!btn.hidden && !btn.classList.contains('off'), 'it comes back with the ball'); s.at('pointermove', -50, 0); s.at('pointerup', -50, 0); s.n(2); ok(!s.fired(), `and that finger does nothing until it is lifted and put down again (${show(s)})`); }
    { const s = go(); s.down(); s.m.phase = 'cut'; s.m.cut = { kind:'scrum', feed:0, t:0 }; D.updateHud(); ok(btn.hidden && !btn._held, 'a close-up while it is held: gone, and nothing held'); s.at('pointermove', -50, 0); ok(!s.inp.mv, 'and nothing asked for'); s.m.phase = 'play'; s.m.cut = null; }
    { const s = go(), zone = $('zone'), z = ++finger, c = ++finger; zone.fire('pointerdown', { pointerId:z, clientX:120, clientY:300 }); zone.fire('pointermove', { pointerId:z, clientX:150, clientY:255 }); $('btnC').fire('pointerdown', { pointerId:c, clientX:700, clientY:200 }); const j = [s.inp.jx, s.inp.jy]; s.put(); T.update(STEP);
      s.down(); s.at('pointermove', 30, 0); s.put(); T.update(STEP); ok(s.fired() === 'stepR' && s.inp.stickId === z && s.inp.jx === j[0] && s.inp.jy === j[1] && s.inp.cDown, `with a thumb steering and another finger on Sprint, both as they were (${show(s)})`); s.at('pointerup'); $('btnC').fire('pointerup', { pointerId:c }); zone.fire('pointerup', { pointerId:z }); }
    { const s = go(); push(s, 'uu'); D.updateHud(); ok(btn.classList.contains('idle') && !btn.hidden, 'dimmed while a move is cooling, not faded'); s.n(Math.ceil(K.cd*60)); ok(!btn.classList.contains('idle'), 'and bright after'); }
    { const s = go(); s.c.bind = { c:s.c, q:s.q }; D.updateHud(); ok(!btn.hidden && btn.classList.contains('idle') && !btn.classList.contains('off'), 'held in a tackle it is dimmed'); s.c.bind = null; for (const [what, f] of [['a team-mate has it', () => { s.m.ball.carrier = s.a; }], ['a pass in the air', () => { s.m.ball.state = 'air'; s.m.ball.carrier = null; s.m.ball.f = { kind:'pass', team:0, target:s.a }; }], ['they have it', () => { s.m.ball.state = 'held'; s.m.ball.f = null; s.m.ball.carrier = s.q; }], ['a set piece', () => { s.m.ball.carrier = s.c; s.m.phase = 'set'; s.m.set = { kind:'ruck', team:0, x:60, y:35, t:1 }; }]]) { f(); D.updateHud(); ok(!btn.hidden && btn.classList.contains('off') && !btn.classList.contains('idle'), `${what}: Skill in its place, faded`); } }
    { const s = go(); K.on = false; D.updateHud(); ok(btn.hidden, 'and none with MOVES.run off'); K.on = true; }
  } finally { performance.now = now0; D.settings().cam = cam; D.releaseAll(); }
});

section('10 the review\'s others', () => {
  { const s = stage(0, { two:true, gap:5, qv:[-5, 0] }); S.setCtrl(1, s.q); push(s, 'rr'); ok(s.m.tags.map(t => t.text).join() === 'Dummy', `Two Player: a Dummy with only the other player's man near has its name (${s.m.tags.map(t => t.text)})`); }
  { const say = (gap, down) => { const s = stage(0, { gap }); if (down) s.q.down = 5; push(s, 'rr'); return `${s.fired()} ${s.m.tags.map(t => t.text).join() || 'no word'}`; }, far = say(20), low = say(5, true), up = say(5); ok(far === 'dummyR no word' && low === 'dummyR no word' && up === 'dummyR Dummy', `on your own Dummy is the word for one a man bought, or had the chance to: nothing with nobody up and near (20m off: ${far}; on the ground: ${low}; up at 5m: ${up})`); }
  { const keys = (off, pair) => { const s = stage(0, { gap:30 }), k = KEY(0), v0 = Math.hypot(s.c.vx, s.c.vy); run(s, off); down(k[pair[0]]); run(s, 5); up(k[pair[0]]); run(s, 3); down(k[pair[1]]); run(s, 1); up(k[pair[1]]); return s.fired() ? Math.hypot(s.c.vx, s.c.vy)/v0 : 0; }, p = [3, 8, 12].flatMap(n => Object.values(PAIR).map(q => keys(n, q))); ok(p.every(v => v > 0.9 && v < 1.2), `keys let go for 0.05 to 0.2s before the first press: he keeps the pace he had as he let go (${(100*Math.min(...p)).toFixed(0)} to ${(100*Math.max(...p)).toFixed(0)}% kept, a Side Step's dart included)`); }
  { const s = stage(0, { gap:30 }), v0 = Math.hypot(s.c.vx, s.c.vy); for (const w of ['u', 'd']) { const q = stage(0, { gap:30 }); flick(q, w); q.step(1, 0, 1); const v = Math.hypot(q.c.vx, q.c.vy); ok(v > v0*0.9 && v < v0*1.03, `a flick ${w} costs him nothing by itself: he runs on as he was (${(100*v/v0).toFixed(0)}%)`); } s.c.vx *= 0.3; const slow = s.c.vx; flick(s, 'u'); s.step(1, 0, 1); ok(s.c.vx < slow + 1, `and gives back nothing a knock had cost him (${slow.toFixed(1)} to ${s.c.vx.toFixed(1)} m/s)`); }
  { // the youngest's slowest pair, 0.28s and 0.38s: he goes on with the pace he had as it began, as after a quick one
    const pace = (on, off) => { const s = stage(0, { kids:true, gap:30 }), v0 = Math.hypot(s.c.vx, s.c.vy), k = KEY(0).d; down(k); run(s, on); up(k); run(s, off); down(k); run(s, 1); up(k); return [s.fired(), v0, Math.hypot(s.c.vx, s.c.vy)]; }, slow = pace(17, 23), quick = pace(5, 3);
    ok(slow[0] === 'hand' && quick[0] === 'hand' && slow[2] > quick[2] - 0.3, `Kids: a slow pair of presses costs him no more pace than a quick one (${slow[2].toFixed(1)} and ${quick[2].toFixed(1)} m/s after ${quick[1].toFixed(1)})`); }
  for (const [what, cut] of [['a close-up', s => { s.inp.gest.n -= 1; }], ['a new carrier', s => { s.inp.gest.who = null; }]]) { const s = stage(), k = KEY(0).r; down(k); run(s, 5); up(k); run(s, 3); cut(s); run(s, 1); down(k); run(s, 5); up(k); ok(s.fired() === '', `a press right, then ${what}: one press right after it is no Dummy (${s.fired()})`); }
  { const s = stage(0, { gap:5, qv:[-5, 0] }); push(s, 'uu'); ok(s.m.tags.map(t => t.text).join() === 'Not Fooled', `a Goose Step at a man who waits for it says so (${s.m.tags.map(t => t.text)})`); const f = stage(0, { gap:40 }); push(f, 'uu'); ok(f.m.tags.some(t => t.text === 'Goose Step'), 'and with nobody near it has its name'); }
  { const s = stage(0, { two:true, gap:5, qv:[-5, 0] }); S.setCtrl(1, s.q); push(s, 'uu'); ok(s.m.tags.map(t => t.text).join() === 'Goose Step', `Two Player: only the man the other player runs is near, whom no draw fools: it has its name (${s.m.tags.map(t => t.text)})`); }
  { // the try replay's column for a side step: a Goose Step and a Dummy are not one
    const A = T.matchday, steps = pair => { reseed(3); T.newMatch(0, 1, { halfLen:240, diff:1, duels:'off', humans:[true, false] }); D.setMode('match'); const m = M(); A.begin(); if (A.state()) A.state().intro = 0; const c = m.players[3]; m.phase = 'play'; m.set = m.cut = null; Object.assign(m.ball, { state:'held', carrier:c, f:null }); c.hold = 1; c.side = -1; c.vx = 8; S.setCtrl(0, c); A.record(STEP);
      const fired = R.fire(0, c, pair, { V:[] }); let col = 0; for (let i = 0; i < 12; i++) { m.stepN++; m.dclock += STEP; m.rt += STEP; A.record(STEP); } const r = A.state() && A.state().rolling; if (!fired || !r || r.frames.length < 3) return 'no take'; for (const f of r.frames) col = Math.max(col, Math.abs(f.poses[3*(f.poses.length/m.players.length) + 7])); return col; };
    const got = ['rl', 'uu', 'rr'].map(steps); ok(got[0] > 0 && got[1] === 0 && got[2] === 0, `the replay films a Side Step as one, and a Goose Step or a Dummy as none (${got.join(', ')})`); }
  { // a flick made just before the jackal scene holds the world is no move after it (src/scenes-3d.js, s3End)
    const go = hold => { const s = stage(), X = T.scenes3d; s.step(1, 0, 3); if (hold) X.state.ruck = { M:s.m, t:1, exit:-1, len:2 }; flick(s, 'l'); if (hold) { X.hold(1/60); if (X.state.ruck) return 'still held'; } s.step(1, 0, 4); return s.fired(); };
    const a = go(false), b = go(true); ok(a === 'stepL' && b === '', `a flick is a step in play, and nothing when a 3D ruck came between (${a || 'nothing'}, ${b || 'nothing'})`); }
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
console.log(`Running moves: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

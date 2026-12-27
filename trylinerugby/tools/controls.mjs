// The controls as the owner asked for them (27 Dec 2026, 1.41): "L1 should be change player. Triggers are either R1 or L2 or R2 should be
// sprint, that's fine. X to be switch or pass. Circle to be tackle. And we need to think about kick. I think that should be triangle", by pop-up
// "Square for the longer pass", and the runner's moves on one flick of a Move button or of a controller's right stick.
//   1. the README's own table (Controls), every moment by every button, pressed cell by cell on a stubbed controller, and that each press does it
//   2. a press keeps its job: the ball lost, won or passed while it is held, two buttons with one job, Sprint's three, a release after anything
//   3. Square: the second man out, further while it is held, the stick's side, the better side; X and its hold as they were
//   4. cards from a controller: the tutorial's, the penalty's and a page's hint, as in any menu
//   5. in Chrome with real touches: Move at every phone size with and without an iPhone's insets, over nothing and clear of the steering zone, the
//      hint card and the home bar; flicked every way in every camera with one finger steering and one on Sprint; a tap; its names; what makes nothing
//   node tools/controls.mjs   (about a minute; NO_BROWSER=1 leaves out 5). Exits 1 on any failure.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
process.env.SEED ??= '7';
const { T, inputs, padStub, fire } = await import('./harness.mjs');
const C = T.contact, S = T.sides, D = T.debug, R = T.running, STEP = T.STEP, M = () => T.M, I = T.input, $ = id => document.getElementById(id), dir = fileURLToPath(new URL('../', import.meta.url));
let passed = 0, failed = 0;
const ok = (cond, msg) => { if (cond) passed++; else { failed++; console.log('FAIL', msg); } if (process.env.VERBOSE && cond) console.log('ok  ', msg); };
const section = async (name, fn) => { const f = failed, p = passed; try { await fn(); } catch (e) { ok(false, `${name} threw ${e && e.stack}`); } console.log(`${name.padEnd(28)} ${failed > f ? 'FAIL' : 'ok'} (${passed - p})`); };

/* a controller: the usual sixteen buttons and two sticks */
const AT = { X:0, Circle:1, Square:2, Triangle:3, L1:4, R1:5, L2:6, R2:7, Share:8, Options:9, L3:10, R3:11 };
const gp = { index:0, id:'stub', mapping:'standard', connected:true, buttons:Array.from({ length:17 }, () => ({ pressed:false, value:0 })), axes:[0, 0, 0, 0] };
const set = (name, on) => { gp.buttons[AT[name]] = { pressed:!!on, value:on ? 1 : 0 }; T.pollPads(); };
const step = (n = 1) => { for (let i = 0; i < n; i++) { T.pollPads(); T.update(STEP); } };
padStub([gp]); fire('gamepadconnected', { gamepad:gp });
const edges = () => { for (const inp of inputs) { inp.aPressed = inp.bPressed = inp.cPressed = false; inp.mv = null; inp.flick = 0; } };
const letGo = () => { for (const b of gp.buttons) { b.pressed = false; b.value = 0; } gp.axes.fill(0); T.pollPads(); D.releaseAll(); edges(); };

/* a match stopped in open play: side `t` has the ball at (x, 35), his side in a line behind him, theirs in front, nobody able to tackle */
function open(t = 0, o = {}) {
  letGo(); D.setTwo(false);
  T.newMatch(0, 1, { halfLen:240, diff:1, headless:true, duels:'off', humans:[true, !!o.two] }); D.setMode('match'); D.settings().hints = false;
  const m = M(), d = t ? -1 : 1, us = m.players.filter(p => p.team === t), them = m.players.filter(p => p.team !== t), c = us[0], x = o.x ?? 50;
  for (const p of m.players) Object.assign(p, { vx:0, vy:0, down:0, tcd:99, side:-1, hold:2, bind:null, offside:0 });
  us.forEach((p, i) => { p.x = i ? x - 3*d : x; p.y = i ? 35 + (i % 2 ? 1 : -1)*Math.ceil(i/2)*(o.gap ?? 5.5) : 35; }); them.forEach((p, i) => { p.x = x + 12*d; p.y = 8 + i*9; });
  Object.assign(m, { phase:'play', set:null, cut:null, contact:null, clock:20, dclock:50, poss:t }); Object.assign(m.ball, { state:'held', carrier:c, f:null, last:t, x, y:35 });
  S.setCtrl(0, t ? them[3] : c); if (o.two) S.setCtrl(1, t ? c : them[3]);
  edges(); D.updateHud();
  return { m, c, us, them, d };
}
/* put a contact on him with an offload and a maul both on */
function held() {
  const s = open(0), k = { c:s.c, q:s.them[0], q2:null, mode:'ai', tier:'wrap', t:0.3, T:1.2, margin:0, margin0:0, dp:0, cSprint:false };
  s.them[0].x = s.c.x + 0.8; s.them[0].y = 35; s.us[1].x = s.c.x - 1.5; s.us[1].y = 37; s.us[2].x = s.c.x - 3; s.us[2].y = 30;
  s.m.contact = k; s.c.bind = s.them[0].bind = k; D.updateHud(); return s;
}
const cut = (o, f) => { const s = open(0, { two:o.two }); s.m.phase = 'cut'; s.m.cut = { t:2, ...o }; if (f) f(s); D.updateHud(); return s; };
const pro = who => { const s = open(who === 'they' ? 1 : 0), me = who === 'they' ? S.ctrlOf(0) : s.us[1]; s.m.careerPro = true; s.m.careerP = me; S.setCtrl(0, me); D.updateHud(); return s; };
const goal = (t, kind, o) => { const s = open(0); D.goalKick(t, 88, 35, kind, o); s.m.cut.t = 2; D.updateHud(); return s; };
const WHEN = {
  'You have the ball':() => open(0),
  'In range of the posts':() => open(0, { x:88 }),
  'Held in a tackle':held,
  'Your pass in the air':() => { const s = open(0); s.m.ball.state = 'air'; s.m.ball.carrier = null; s.m.ball.f = { kind:'pass', team:0, target:s.us[1], x0:50, y0:35, x1:47, y1:40, t:0, T:1, H:1, z0:1, z1:1, rolled:new Set() }; S.setCtrl(0, s.us[1]); D.updateHud(); return s; },
  'They have the ball':() => open(1),
  'A loose ball':() => { const s = open(1); s.m.ball.state = 'loose'; s.m.ball.carrier = null; D.updateHud(); return s; },
  'Pro Mode, a team-mate has it':() => pro('we'),
  'Pro Mode, they have it':() => pro('they'),
  'A ruck, a kick-off':() => { const s = open(0); s.m.phase = 'set'; s.m.set = { kind:'ruck', team:0, x:50, y:35, t:5, then() {} }; s.m.ball.state = 'dead'; s.m.ball.carrier = null; D.updateHud(); return s; },
  'Get Past':() => cut({ duel:true, kind:'past', own:0, open:1 }),
  'Key Pass':() => cut({ duel:true, kind:'pass', own:0 }),
  'Tackle, close up':() => cut({ duel:true, kind:'tackle', own:0 }),
  Block:() => cut({ duel:true, kind:'block', own:0 }),
  '2 Players, they defend your pass':() => cut({ duel:true, kind:'block', own:1, two:true }),
  'Scrum, your ball':() => cut({ kind:'scrum', feed:0 }),
  'Scrum, their ball':() => cut({ kind:'scrum', feed:1 }),
  'Lineout, your throw':() => cut({ kind:'lineout', team:0, jump:[null, null] }),
  'Lineout, their throw':() => cut({ kind:'lineout', team:1, jump:[null, null] }),
  'Maul, your ball':() => cut({ kind:'maul', team:0 }),
  'Maul, their ball':() => cut({ kind:'maul', team:1 }),
  'Conversion or penalty kick':() => goal(0, 'conversion'),
  'Drop goal, close up':() => { const s = goal(0, 'conversion'); Object.assign(s.m.cut.g, { type:'drop', stage:'wait' }); D.updateHud(); return s; },
  'Their kick':() => { const s = goal(0, 'conversion'); Object.assign(s.m.cut.g, { team:1, watch:true }); D.updateHud(); return s; },
  'The tutorial\'s card':() => { const s = cut({ kind:'scrum', feed:0 }); s.m.tut = { id:'scrum', seat:0, step:0, cut:s.m.cut }; return s; },
  'A Skill Game with a button of its own':() => { letGo(); T.practice.start('circle'); if (T.practice.state().demo) T.drills.demoSkip(); $('pr-retry').click(); D.updateHud(); return { m:M() }; },
};
/* what a press did, in the words of the screen: the slot's button it reached and the word that button reads, or what a controller has of its own */
function word(when, seat = 0) {
  const inp = inputs[seat], as = inp.as.a || inp.as.b, shown = (b, l) => ($(b).hidden ? 'None' : $(l).textContent);
  if (inp.mv) return 'Move';
  if (inp.cPressed) return $('btnC').hidden ? 'None' : 'Sprint';
  if (!inp.aPressed && !inp.bPressed) return 'None';
  if (M().tut) return inp.aPressed ? 'Next' : 'None';      // under the card the second button only stays held, for a drop goal's
  if (/^A Skill Game/.test(when)) return inp.aPressed ? 'Big Button' : $('btnB').hidden ? 'None' : $('lb').textContent;
  if (/^2 Players/.test(when)) return inp.bPressed ? 'Dummy' : 'None';   // two player has no buttons on the screen: the passer's Dummy (src/duels.js)
  if (as === 'long' && inp.aPressed && !(S.ctrlOf(0) && S.ctrlOf(0).bind)) return 'Long Pass';
  return inp.aPressed ? shown('btnA', 'la') : shown('btnB', 'lb');
}
const TABLE = (() => { const md = fs.readFileSync(path.join(dir, 'README.md'), 'utf8'), at = md.indexOf('<!-- controls:'); return md.slice(at).split('\n').filter((l, i) => i > 1).slice(0, 60).filter((l, i, a) => l.startsWith('|') && a.slice(0, i).every(p => !p || p.startsWith('|') || p.startsWith('<'))).map(l => l.split('|').slice(1, -1).map(c => c.trim())); })();

await section('1 the table', () => {
  const [head, , ...rows] = TABLE;
  ok(head && head.join() === 'When,X,Circle,Square,Triangle,L1,R1, L2, R2,Right stick', `the README's table has its columns (${head})`);
  ok(rows.map(r => r[0]).sort().join('|') === Object.keys(WHEN).sort().join('|'), `every moment in the table is pressed here, and the other way round (${rows.length})`);
  for (const [when, ...cells] of rows) for (const [i, want] of cells.entries()) for (const b of [['X'], ['Circle'], ['Square'], ['Triangle'], ['L1'], ['R1', 'L2', 'R2'], ['R3', 'flick']][i]) {
    if (!WHEN[when]) continue;
    WHEN[when](); edges();
    if (b === 'flick') { T.pollPads(); gp.axes[2] = 0.9; T.pollPads(); gp.axes[2] = 0; } else set(b, true);
    const got = word(when, 0); ok(got === want, `${when}: ${b} is ${want} (${got})`);
    if (b !== 'flick') set(b, false); T.pollPads(); const inp = I; ok(!inp.aDown && !inp.bDown && !inp.cDown, `${when}: ${b} let go holds nothing`);
    if (T.practice.state()) T.practice.leave();
  }
  letGo();
  // and the press does it
  const tally = (f, n = 3) => { f(); step(n); };
  { const s = open(0); tally(() => set('X', true)); set('X', false); step(4); ok(s.m.ball.f && s.m.ball.f.kind === 'pass', 'X passes'); }
  { const s = open(0); set('Triangle', true); step(12); ok(s.m.side[0].charging, 'Triangle held powers a kick'); set('Triangle', false); step(2); ok(s.m.stats.kicks === 1, 'and let go kicks'); }
  { const s = open(0, { x:88 }); step(2); D.updateHud(); set('Triangle', true); step(14); ok(s.m.cut && s.m.cut.kind === 'goal' && s.m.cut.g.type === 'drop', 'held in range it is the Drop Goal'); step(60); ok(s.m.cut && s.m.cut.g.stage === 'hold', `with the button still down it powers up (${s.m.cut && s.m.cut.g.stage})`); set('Triangle', false); step(2); ok(s.m.cut && s.m.cut.g.stage !== 'hold' && s.m.cut.g.stage !== 'wait', 'and let go strikes it'); }
  { const s = open(1), me = S.ctrlOf(0); me.x = s.c.x - 1.5; me.y = 35; me.tcd = 0; set('Circle', true); step(1); ok(s.m.contact || me.down > 0 || s.m.stats.tackles || me.vx, 'Circle tackles'); }
  for (const b of ['X', 'L1']) { const s = open(1), me = S.ctrlOf(0), to = C.switchTarget(0); set(b, true); step(1); ok(to && S.ctrlOf(0) === to && to !== me, `${b} without the ball changes player`); }
  for (const b of ['X', 'Triangle']) { const s = goal(0, 'conversion'); s.m.cut.t = 0.9; step(30); set(b, true); step(20); const g = s.m.cut.g; ok(g.stage === 'power' && g.m > 0, `${b} held powers a kick at goal (${g.stage})`); set(b, false); step(2); ok(g.stage === 'runup' || g.judged, `and let go kicks it (${g.stage})`); }
  { const s = open(0); set('Options', true); ok(s.m.paused, 'Options pauses'); set('Options', false); set('Circle', true); ok(!s.m.paused, 'Circle on the pause card is Resume, as before'); set('Circle', false); ok(!I.aDown && !I.bDown, 'and never a tackle under it'); }
  { open(0); const was = D.hintsOn(0); set('Share', true); set('Share', false); ok(D.hintsOn(0) !== was, 'Share turns the hints'); D.setHints(0, was); }
  { const s = open(1); set('Square', true); set('Triangle', true); step(2); set('Square', false); set('Triangle', false); step(2); ok(!s.m.stats.kicks && !s.m.contact, 'Square and Triangle do nothing without the ball'); }
  { // a pad no browser maps, of a make with an order of its own: its first two buttons do what the screen's two do
    fire('gamepaddisconnected', { gamepad:gp }); if (M().paused) D.resume(); const raw = { index:0, id:'Xbox (Vendor: 045e)', mapping:'', connected:true, buttons:gp.buttons, axes:gp.axes }; padStub([raw]); fire('gamepadconnected', { gamepad:raw });
    for (const [t, want] of [[0, ['Pass', 'Kick']], [1, ['Tackle', 'Switch']]]) for (const i of [0, 1]) { open(t); set(['X', 'Circle'][i], true); ok(word('', 0) === want[i], `an unmapped pad's button ${i} is ${want[i]} (${word('', 0)})`); set(['X', 'Circle'][i], false); }
    fire('gamepaddisconnected', { gamepad:raw }); if (M().paused) D.resume(); padStub([gp]); fire('gamepadconnected', { gamepad:gp }); T.pollPads(); }
});

await section('2 a press keeps its job', () => {
  const lose = s => { s.m.ball.carrier = s.them[0]; s.them[0].tcd = 99; S.setCtrl(0, s.us[1]); }, win = s => { const me = S.ctrlOf(0); s.m.ball.carrier = me; me.hold = 1; };
  { const s = open(0); set('X', true); step(2); ok(I.aDown, 'X down: a Pass is held'); lose(s); const me = S.ctrlOf(0); step(20); ok(S.ctrlOf(0) === me && !s.m.contact, 'the ball lost while it is held: no change of player, no tackle'); set('X', false); step(3); ok(!I.aDown && !I.bDown && S.ctrlOf(0) === me, 'nor as it is let go'); set('X', true); step(1); ok(S.ctrlOf(0) !== me, 'the next press is a change of player'); set('X', false); }
  { const s = open(0); set('X', true); lose(s); const me = S.ctrlOf(0); step(1); ok(S.ctrlOf(0) === me && !s.m.contact, 'the ball lost in the very step it is pressed: a Pass is not a Tackle'); set('X', false); }
  { const s = open(1); set('X', true); win(s); step(2); ok(!s.m.side[0].charging && s.m.ball.state === 'held', 'the ball won in the very step X is pressed to change player: it is not a kick'); set('X', false); step(2); ok(!s.m.stats.kicks, 'nor as it is let go'); }
  { const s = open(1); set('L1', true); step(1); win(s); set('Triangle', true); step(5); ok(s.m.side[0].charging, 'Triangle kicks with L1 still down from before'); set('L1', false); step(2); ok(s.m.side[0].charging, 'and L1 let go does not let the kick go'); set('Triangle', false); step(2); ok(s.m.stats.kicks === 1, 'Triangle does'); }
  { const s = open(1); set('Circle', true); step(1); win(s); set('X', true); step(2); ok(s.m.side[0].pass, 'X passes with Circle still down from a tackle'); set('X', false); step(4); ok(s.m.ball.state === 'air', 'and goes as X is let go, not held up by it'); set('Circle', false); step(1); ok(!I.aDown, 'nothing left held'); }
  { const s = open(0); set('Triangle', true); step(5); set('Options', true); set('Options', false); set('Triangle', false); D.resume(); step(3); ok(!s.m.stats.kicks && !I.bDown && !s.m.side[0].charging, 'a kick let go on the pause card never fires'); }
  { open(0); set('R1', true); set('R2', true); step(1); ok(I.cDown, 'two of Sprint\'s three down'); set('R1', false); ok(I.cDown, 'one let go: still sprinting'); set('R2', false); ok(!I.cDown, 'both: not'); set('L2', true); ok(I.cDown, 'L2 is one of them'); set('L2', false); }
  { const s = open(0, { two:true }); set('X', true); D.releaseAll(); ok(!I.aDown, 'the window losing focus lets go'); set('X', false); set('X', true); ok(I.aDown, 'and a fresh press works'); set('X', false); step(1); ok(s.m.phase === 'play', 'in two player too'); }
  { const s = open(0); set('Square', true); step(3); fire('gamepaddisconnected', { gamepad:gp }); ok(!I.aDown && M().paused, 'the pad unplugged lets go of what it held'); D.resume(); fire('gamepadconnected', { gamepad:gp }); set('Square', false); step(3); ok(s.m.ball.state === 'held', 'and throws nothing'); }
  { // the right stick held over from a card or a cut is no flick; one flick is one move
    const s = open(0); s.m.paused = true; gp.axes[3] = -1; T.pollPads(); s.m.paused = false; step(3); ok(!s.m.stats.run0, 'a right stick already over as the card shuts makes nothing'); gp.axes[3] = 0; T.pollPads(); gp.axes[2] = 1; step(40); ok(s.m.stats.run_goose === 1 && s.m.stats.run0 === 1, `one flick, one move, however long it is held (${s.m.stats.run0})`); gp.axes[2] = 0; T.pollPads(); }
  { const s = open(0); gp.axes[0] = 1; step(6); const v = s.c.vx; gp.axes[3] = 1; step(1); gp.axes[3] = 0; step(1); ok(s.m.stats.run_stepR === 1 && I.jx === 1 && s.c.vx > v, 'the left stick runs him on all the while'); gp.axes[0] = 0; step(1); }
  for (const b of ['R1', 'R2', 'L2']) for (const [ax, v, want] of [[2, 1, 'goose'], [2, -1, 'hand'], [3, -1, 'stepL'], [3, 1, 'stepR']]) { // Top's camera, so toward the line is right. The owner, 27 Dec 2026: "Mimic fifa moves for skills / I think it is R1 and right stick?" There the right stick makes them and R1 is a sprint: with a Sprint button down it is the same move, and he sprints on
    const s = open(0); set(b, true); step(2); gp.axes[ax] = v; step(1); gp.axes[ax] = 0; step(1); ok(s.m.stats['run_' + want] === 1 && s.m.stats.run0 === 1 && I.cDown, `${b} held with the right stick is ${want}, sprinting on`); set(b, false); }
  for (const kind of ['past', 'pass']) { cut({ duel:true, kind, own:0, open:1 }); M().kids = true; edges(); set('Circle', true); ok(I.aPressed, `Kids, ${kind}: any press counts, Circle too`); set('Circle', false); M().kids = false; edges(); set('Circle', true); ok(!I.aPressed, `and at the other levels Circle has no part in ${kind}`); set('Circle', false); }
  for (const b of ['X', 'Circle', 'Square', 'Triangle', 'L1']) { // the scene after a ruck won back: any button skips it, and is nothing else
    const s = open(0), X = T.scenes3d.state; X.ruck = { t:0.2, press:false }; set(b, true); ok(!X.ruck.press, `${b} already on its way as the scene comes up is not a skip`); set(b, false); X.ruck.t = 0.6; set(b, true); ok(X.ruck.press && !I.aDown && !I.bDown, `${b} skips the scene, and is no pass or kick`); X.ruck = null; set(b, false); step(3); ok(s.m.ball.state === 'held' && !s.m.stats.kicks, `nor is ${b} let go`); }
  { const s = open(0); set('R3', true); set('R3', false); step(1); ok(s.m.stats.run0 === 1 && (s.m.stats.run_dummyL || s.m.stats.run_dummyR), 'the right stick pressed in is a Dummy'); }
  letGo();
});

await section('3 the longer pass', () => {
  const plan = (o, y, b, n) => { const s = open(0, o); if (o.men) s.us.slice(1).forEach((p, i) => { p.y = 35 + (o.men[i] ?? (i % 2 ? 40 : -40)); }); gp.axes[1] = y; T.pollPads(); set(b, true); let to = null, gold = false; for (let i = 0; i < n; i++) { T.pollPads(); s.us.forEach((p, k) => { p.vx = p.vy = 0; p.x = k ? 47 : 50; if (k) p.y = 35 + (o.men ? o.men[k - 1] ?? (k % 2 ? -40 : 40) : (k % 2 ? 1 : -1)*Math.ceil(k/2)*(o.gap ?? 5.5)); else p.y = 35; }); T.update(STEP); const h = C.shownPass(s.c); to = h.to; gold = h.gold; if (s.m.ball.state === 'air') break; } if (s.m.ball.state !== 'air') { set(b, false); for (let i = 0; i < 9 && s.m.ball.state !== 'air'; i++) step(1); } gp.axes[1] = 0; const f = s.m.ball.f, r = f && f.target ? s.us.indexOf(f.target) : -1; letGo(); return { r, gold, y:r > 0 ? (o.men ? o.men[r - 1] : (r % 2 ? 1 : -1)*Math.ceil(r/2)*(o.gap ?? 5.5)) : 0 }; };
  const men = [5, 10, 15, -5, -10, -15];
  ok(plan({ men }, 1, 'X', 2).y === 5, 'a tap of X: the nearest man on the stick\'s side, as before');
  ok(plan({ men }, 1, 'Square', 2).y === 10 && plan({ men }, -1, 'Square', 2).y === -10, `a tap of Square: the second man out, on the side the stick tilts (${plan({ men }, 1, 'Square', 2).y}, ${plan({ men }, -1, 'Square', 2).y})`);
  ok(plan({ men }, 1, 'Square', 40).y === 15, `held, the next man out (${plan({ men }, 1, 'Square', 40).y})`);
  ok(plan({ men }, 1, 'Square', 80).y === 15, 'and at full length it throws itself, as a hold of X does');
  { const near = plan({ men }, 1, 'X', 18), far = plan({ men }, 1, 'X', 40); ok(near.y === 5 || near.y === 10, 'X held still steps out from the nearest'); ok(far.y > 5, `and reaches further the longer it is held (${far.y})`); }
  ok(plan({ men:[5, -5, -10] }, 0, 'Square', 2).y === -10, 'the stick level: the side with a second man');
  { const y = plan({ men }, 0, 'Square', 2).y; ok(Math.abs(y) === 10, `with one on both, one of them (${y})`); }
  ok(plan({ men:[6, -5, -10] }, 1, 'Square', 2).y === 6, 'only one man on the side it is tilted to: he gets it');
  { const s = open(0, { gap:5 }); for (const p of s.us.slice(1)) p.y = 35 + 40; set('Square', true); step(1); set('Square', false); step(9); ok(s.m.ball.state === 'held', 'nobody in reach: No Support, and he keeps it'); letGo(); }
  { const s = open(0); s.c.hold = 0; set('Square', true); step(1); set('Square', false); step(2); ok(s.m.ball.state === 'held', 'pressed in his first moments on the ball it waits'); step(9); ok(s.m.ball.state === 'air' && Math.abs(s.m.ball.f.target.y - 35) > 6, 'then goes to the second man'); letGo(); }
  { const s = open(0); set('Square', true); step(4); set('X', true); step(1); ok(s.m.side[0].pass && !s.m.side[0].pass.far, 'X pressed over it is X\'s pass'); set('Square', false); step(2); ok(s.m.ball.state === 'held' && s.m.side[0].pass, 'and Square let go does not throw it'); set('X', false); step(9); ok(s.m.ball.state === 'air', 'X does'); letGo(); }
  { const s = held(); set('Square', true); step(1); ok(!s.m.side[0].pass, 'held in a tackle it is the Offload, on the press'); letGo(); }
});

await section('4 cards from a controller', () => {
  { // the first close-up of a kind holds under a card: X steps it on, X plays it, and nothing else does
    T.newMatch(0, 1, { halfLen:240, diff:1, duels:'live' }); D.setMode('match'); D.settings().hints = true; D.settings().tut = []; letGo(); T.scrum(0, 60, 35, 'Knock-On'); for (let i = 0; i < 400 && !M().tut; i++) T.update(STEP); step(40);
    ok(M().tut && M().tut.step === 0, 'a tutorial card is up'); for (const b of ['Circle', 'Square', 'L1', 'R2']) { set(b, true); step(2); set(b, false); } ok(M().tut && M().tut.step === 0, 'Circle, Square and the shoulders leave it'); set('X', true); step(1); set('X', false); step(1); ok(M().tut && M().tut.step === 1, 'X is Next'); set('X', true); step(1); set('X', false); ok(!M().tut, 'and Play'); }
  { // its words name the new places
    D.setDev('pad'); const say = id => D.tutCards(id, 0)[1][1]; ok(/the Right Button/.test(say('tackle')) && /the Right Button/.test(say('block')) && /the Bottom Button on Gold, or the Top Button/.test(say('pass')) && /the Bottom Button/.test(say('goal')) && /the Top Button/.test(say('drop')), `the tutorial names each by its place (${say('tackle')} | ${say('pass')} | ${say('drop')})`); D.setDev('touch'); }
  { const h = $('ph-hint'); for (const b of ['X', 'Circle', 'Square', 'Triangle', 'L1', 'R2']) { open(0); h.hidden = false; set(b, true); set(b, false); ok(h.hidden, `a page's first-time hint goes at ${b}`); } h.hidden = true; }
  letGo();
});

await browserChecks();
console.log(`Controls: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);

function chromium() {
  const require = createRequire(import.meta.url);
  for (const from of [() => require('playwright'), () => require(path.join(execFileSync('npm', ['root', '-g'], { stdio:['ignore', 'pipe', 'ignore'] }).toString().trim(), 'playwright'))]) {
    try { return from().chromium; } catch (e) { /* not here */ }
  }
  return null;
}
async function browserChecks() {
  if (process.env.GAME || process.env.NO_BROWSER) { console.log('skip the browser checks (GAME or NO_BROWSER set)'); return; }
  const chrome = chromium();
  if (!chrome) { console.log('skip the browser checks: Playwright is not installed (npm i -g playwright && npx playwright install chromium)'); return; }
  let browser;
  try { browser = await chrome.launch(); } catch (e) { console.log('skip the browser checks: Chromium would not start (' + e.message.split('\n')[0] + ')'); return; }
  const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.woff2':'font/woff2', '.svg':'image/svg+xml', '.png':'image/png', '.webp':'image/webp', '.jpg':'image/jpeg', '.json':'application/json', '.webmanifest':'application/manifest+json' };
  const server = http.createServer((req, res) => {
    const file = path.resolve(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html');
    if (!file.startsWith(dir) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type':TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`, wait = ms => new Promise(r => setTimeout(r, ms));
  async function page(w, h, o = {}) {
    const ctx = await browser.newContext({ viewport:{ width:w, height:h }, deviceScaleFactor:1, isMobile:!o.desk, hasTouch:!o.desk, serviceWorkers:'block' }), P = await ctx.newPage(), errors = [], cdp = await ctx.newCDPSession(P), pts = new Map();
    P.on('pageerror', e => errors.push(e.message));
    if (o.insets) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets:{ top:0, left:47, bottom:21, right:47 } });
    await P.addInitScript(() => localStorage.setItem('tryline.v1', JSON.stringify({ settings:{ union:'ENG', cam:2, camPick:true, tut:['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop', 'maul'], coach:false, calls:0 } })));
    await P.goto(base + 'index.html'); await P.waitForFunction(() => window.__tryline?.debug); await P.evaluate(() => document.fonts.ready);
    /* open play with the ball, held still between touches: the match's own loop runs the page, and hold() puts everyone back each frame */
    await P.evaluate(() => {
      const T = window.__tryline, D = T.debug, X = T.teams; Object.assign(D.settings(), { sound:false, commentary:false, presentation:false, hints:false }); D.startMatch(X.NATIONS[0], X.NATIONS[3], false);
      window.ball = (team = 0) => { const M = T.M, us = M.players.filter(p => p.team === team), them = M.players.filter(p => p.team !== team), c = us[0], d = team ? -1 : 1; M.contact = M.set = M.cut = M.tut = null; M.phase = 'play'; M.tags = [];
        const put = () => { for (const p of M.players) Object.assign(p, { tcd:99, down:0, bind:null, offside:0 }); us.forEach((p, i) => { p.x = i ? 47 : 50; p.y = i ? 35 + (i % 2 ? 1 : -1)*Math.ceil(i/2)*6 : 35; }); them.forEach((p, i) => { p.x = 50 + 14*d; p.y = 8 + i*9; }); Object.assign(M, { clock:20 }); };
        put(); Object.assign(M.ball, { state:'held', carrier:c, f:null, x:50, y:35, last:team }); c.hold = 1; c.side = -1; if (!team) T.sides.setCtrl(0, c); M.dclock += 3; clearInterval(window.__put); window.__put = setInterval(() => { if (M.phase === 'play' && M.ball.carrier === c && !M.paused) put(); }, 8); D.updateHud(); };
      window.moves = () => Object.entries(T.M.stats).filter(([k]) => /^run_/.test(k)).map(([k, n]) => k.slice(4) + (n > 1 ? n : '')).join() || 'nothing';
      window.fresh = cam => { for (const k of Object.keys(T.M.stats)) if (/^run/.test(k)) delete T.M.stats[k]; if (cam != null) D.settings().cam = cam; window.ball(0); };
    });
    await P.waitForFunction(() => window.__tryline.M.rt > 0.5, null, { timeout:20000, polling:50 }); await P.evaluate(() => window.fresh(2)); await wait(120);
    const send = (type, list) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints:(list || [...pts]).map(([id, p]) => ({ x:p[0], y:p[1], id, radiusX:4, radiusY:4, force:1 })) });
    const F = { P, errors, ev:(f, a) => P.evaluate(f, a), close:() => ctx.close(),
      down:async (id, x, y) => { pts.set(id, [x, y]); await send('touchStart'); }, to:async (id, x, y, n = 3) => { const [a, b] = pts.get(id); for (let i = 1; i <= n; i++) { pts.set(id, [a + (x - a)*i/n, b + (y - b)*i/n]); await send('touchMove'); } },
      up:async id => { const p = pts.get(id); pts.delete(id); await send('touchEnd', [[id, p]]); }, cancel:async () => { pts.clear(); await cdp.send('Input.dispatchTouchEvent', { type:'touchCancel', touchPoints:[] }); },
      at:sel => P.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width/2, r.top + r.height/2]; }, sel) };
    return F;
  }
  const only = process.env.ONLY || '';
  try {
    if (!only || only === 'sizes') await section('5 Move at every size', async () => {
      for (const [w, h] of [[844, 390], [844, 340], [667, 375], [667, 320], [568, 320]]) for (const insets of [false, true]) {
        const F = await page(w, h, { insets }), at = `${w}x${h}${insets ? ' insets' : ''}`;
        const g = await F.ev(() => {
          const $ = id => document.getElementById(id), T = window.__tryline, R = id => { const r = $(id).getBoundingClientRect(); return { l:r.left, t:r.top, r:r.right, b:r.bottom, w:r.width, x:r.left + r.width/2, y:r.top + r.height/2, on:r.width > 0 && !$(id).hidden }; };
          const cs = getComputedStyle(document.documentElement), n = k => parseFloat(cs.getPropertyValue(k)) || 0, out = { m:R('btnM'), a:R('btnA'), b:R('btnB'), c:R('btnC'), z:R('zone'), ins:[n('--sal'), n('--sar'), n('--sab')], W:innerWidth, H:innerHeight };
          const pt = (x, y) => { const e = document.elementFromPoint(x, y); return e && (e.closest('button') || e).id; }, mid = r => [[0, 0], [-0.9, 0], [0.9, 0], [0, -0.9], [0, 0.9]].map(([x, y]) => pt(r.x + x*r.w/2, r.y + y*r.w/2)); out.hit = { m:mid(out.m), a:mid(out.a), b:mid(out.b), c:mid(out.c) };
          T.debug.settings().hints = true; T.debug.hintOpen()[0].cur = 'step'; T.debug.syncHints('Pass', 'Kick'); T.debug.hintOpen()[0].cur = 'step'; const h = T.debug.hintFor(0); out.card = h ? h.title : ''; const hc = $('hc0'); hc.hidden = false; out.hc = R('hc0'); hc.hidden = true; T.debug.settings().hints = false; T.debug.hintOpen()[0].cur = null;
          const cap = $('md-caption'); cap.textContent = 'Analyst · Australia turn defence into attack from deep inside their own half'; cap.hidden = false; out.cap = R('md-caption'); out.ring = R('stick'); cap.hidden = true;
          return out; });
        const gap = q => Math.hypot(g.m.x - q.x, g.m.y - q.y) - g.m.w/2 - q.w/2;
        ok(g.m.on && Math.abs(g.m.w - 68) < 0.5 && g.m.l >= g.ins[0] && g.m.r <= g.W - g.ins[1] && g.m.t >= 0 && g.m.b <= g.H - g.ins[2] - 6, `${at}: Move is whole, 68px, over the home bar's strip (${g.m.x.toFixed(0)}, ${g.m.y.toFixed(0)}; foot ${(g.H - g.m.b).toFixed(0)}px, inset ${g.ins[2]})`);
        ok(gap(g.a) >= 6 && gap(g.b) >= 6 && gap(g.c) >= 6, `${at}: clear of Pass, Kick and Sprint (${[g.a, g.b, g.c].map(q => gap(q).toFixed(0)).join(', ')}px)`);
        ok(g.m.l >= g.z.r + 4, `${at}: and of the steering zone (${(g.m.l - g.z.r).toFixed(0)}px)`);
        ok(g.m.x < g.b.x && g.m.y > g.b.y, `${at}: left of Kick and below it`); if (insets) ok(g.ins[0] === 47 && g.ins[2] === 21, `${at}: the insets are on (${g.ins})`);
        ok(Object.entries(g.hit).every(([k, ids]) => ids.every(id => id === { m:'btnM', a:'btnA', b:'btnB', c:'btnC' }[k])), `${at}: a finger anywhere on a button is on that one (${JSON.stringify(g.hit)})`);
        ok(g.hc.r <= g.m.l || g.hc.b <= g.m.t, `${at}: clear of the hint card`); ok(g.cap.r <= g.m.l - 4 && g.cap.l >= g.ring.r && g.cap.b <= g.H - g.ins[2] && g.cap.w > 100, `${at}: the commentary's line between the stick and Move, over neither (${g.cap.l.toFixed(0)} to ${g.cap.r.toFixed(0)}; ${g.ring.r.toFixed(0)}, ${g.m.l.toFixed(0)})`);
        // its names, under a resting finger: whole on the screen, over no other button, each clear of the rest, 11px and more
        await F.down(3, g.m.x, g.m.y); await wait(480);
        const nm = await F.ev(() => { const $ = id => document.getElementById(id); return { up:!$('mv-names').hidden, list:['mv-u', 'mv-l', 'mv-r', 'mv-d'].map(i => { const e = $(i), r = e.getBoundingClientRect(); return { t:e.textContent, l:r.left, top:r.top, r:r.right, b:r.bottom, px:parseFloat(getComputedStyle(e).fontSize), cut:e.scrollWidth > e.clientWidth + 1 }; }) }; });
        const box = (q, c) => Math.hypot(c.x - Math.max(q.l, Math.min(c.x, q.r)), c.y - Math.max(q.top, Math.min(c.y, q.b))) - c.w/2, meet = (p, q) => p.l < q.r && q.l < p.r && p.top < q.b && q.top < p.b;
        ok(nm.up && nm.list.map(q => q.t).join() === 'Goose Step,Step Left,Step Right,Hand-Off', `${at}: a finger resting on it sees the four names (${nm.list.map(q => q.t)})`);
        ok(nm.list.every(q => q.l >= 0 && q.r <= g.W && q.b <= g.H - 1 && q.px >= 11 && !q.cut && [g.a, g.b, g.c].every(c => box(q, c) >= 0)) && nm.list.every((p, i) => nm.list.every((q, k) => k <= i || !meet(p, q))), `${at}: whole, over no other button and clear of each other (${nm.list.map(q => `${q.l.toFixed(0)}-${q.r.toFixed(0)},${q.b.toFixed(0)}`)})`);
        await F.up(3); await wait(60); ok(await F.ev(() => document.getElementById('mv-names').hidden && window.moves() === 'nothing'), `${at}: letting go makes nothing, and they go`);
        await F.ev(() => window.ball(1)); await wait(60); ok(await F.ev(() => document.getElementById('btnM').hidden), `${at}: no Move without the ball`);
        ok(!F.errors.length, `${at}: no page errors (${F.errors.join('; ')})`); await F.close();
      }
    });
    if (!only || only === 'flicks') await section('6 flicked with two hands', async () => {
      const F = await page(844, 390, { insets:true }), [mx, my] = await F.at('#btnM'), [cx, cy] = await F.at('#btnC'), UP = { up:'goose', down:'hand', left:'stepL', right:'stepR' }, V = { up:[0, -45], down:[0, 30], left:[-45, 0], right:[45, 0] };
      const press = async (dx, dy, o = {}) => { await F.down(3, mx, my); if (o.hold) await wait(o.hold); await F.to(3, mx + dx, my + dy, o.n || 3); await wait(70); if (!o.keep) { await F.up(3); await wait(50); } };
      for (const cam of [1, 2, 3, 4, 0]) { // Low, Mid and High behind him, the wide one, and Top, which runs across the screen
        const want = cam ? UP : { right:'goose', left:'hand', up:'stepL', down:'stepR' };
        for (const [way, name] of Object.entries(want)) {
          await F.ev(c => window.fresh(c), cam); await F.down(1, 160, 270); await F.to(1, 172, 225, 2); await F.down(2, cx, cy); await wait(60);
          const was = await F.ev(() => { const I = window.__tryline.input; return [I.jx, I.jy, I.stickId]; }); await press(...V[way]);
          const s = await F.ev(() => { const I = window.__tryline.input; return { got:window.moves(), j:[I.jx, I.jy, I.stickId], c:I.cDown, a:I.aDown, b:I.bDown, names:document.getElementById('mv-names').hidden }; });
          ok(s.got === name, `camera ${cam}: Move flicked ${way} with one finger steering and one on Sprint is ${name} (${s.got})`);
          ok(s.j.join() === was.join() && s.j[2] !== null && s.c && !s.a && !s.b && s.names, `camera ${cam}, ${way}: the run and Sprint held through it, and nothing else pressed (${s.j}, ${s.c})`);
          await F.up(2); await F.up(1); await wait(30);
        }
      }
      const once = async (what, want, f) => { await F.ev(() => window.fresh(2)); await wait(60); await f(); await wait(60); const got = await F.ev(() => window.moves()); ok(want instanceof RegExp ? want.test(got) : got === want, `${what}: ${want} (${got})`); await F.cancel().catch(() => {}); await wait(30); };
      await once('a tap', /^dummy[LR]$/, async () => { await F.down(3, mx, my); await wait(60); await F.up(3); });
      await once('a tap with a small roll of the thumb', /^dummy[LR]$/, async () => { await F.down(3, mx, my); await F.to(3, mx + 9, my - 8, 2); await F.up(3); });
      await once('a flick 24px long', 'goose', () => press(0, -24));
      await once('a flick 17px long', 'goose', () => press(0, -17));
      await once('a tap while a frame hangs for half a second', /^dummy[LR]$/, async () => { await F.down(3, mx, my); const busy = F.ev(() => { const t = performance.now(); while (performance.now() - t < 500); }); await wait(60); await Promise.all([F.up(3), busy]); });
      await once('a flick that ends far off the button, over the pitch', 'stepL', () => press(-260, -30, { n:6 }));
      await once('a flick up, then round every way before it lifts', 'goose', async () => { await press(0, -40, { keep:true }); await F.to(3, mx - 60, my, 4); await F.to(3, mx, my + 25, 4); await F.to(3, mx + 40, my, 4); await wait(1700); await F.up(3); });
      await once('a flick after resting on it', 'stepR', () => press(45, 0, { hold:450 }));
      await once('a finger that rests on it and lifts', 'nothing', async () => { await F.down(3, mx, my); await wait(500); await F.up(3); });
      await once('a cancelled touch', 'nothing', async () => { await F.down(3, mx, my); await F.cancel(); });
      await once('a second finger flicked on it under the first', 'nothing', async () => { await F.down(3, mx - 14, my); await F.down(4, mx + 14, my); await F.to(4, mx + 14, my - 50, 3); await F.up(4); await wait(400); await F.up(3); });
      await once('a miss just outside it is still on it', 'goose', async () => { await F.down(3, mx - 41, my); await F.to(3, mx - 41, my - 45, 3); await F.up(3); });
      await once('a pause while it is held', 'nothing', async () => { await F.down(3, mx, my); await F.ev(() => { window.__tryline.debug.pause(); }); await F.to(3, mx, my - 50, 3); await F.ev(() => window.__tryline.debug.resume()); await F.to(3, mx - 50, my, 3); await F.up(3); });
      await once('the ball lost while it is held, and won back', 'nothing', async () => { await F.down(3, mx, my); await F.ev(() => window.ball(1)); await wait(60); await F.ev(() => window.ball(0)); await wait(60); await F.to(3, mx, my - 50, 3); await F.up(3); });
      await once('a close-up while it is held', 'nothing', async () => { await F.down(3, mx, my); const gone = await F.ev(async () => { const T = window.__tryline; clearInterval(window.__put); T.scrum(0, 60, 35, ''); for (let i = 0; i < 100 && !T.M.cut; i++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 60)); return !!T.M.cut && document.getElementById('btnM').hidden; }); ok(gone, 'and the button is not in the close-up'); await F.to(3, mx, my - 50, 3); await F.up(3); });
      await once('the steering thumb flicked twice, up and up', 'nothing', async () => { for (let i = 0; i < 2; i++) { await F.down(1, 160, 270); await F.to(1, 160, 200, 2); await F.up(1); } });
      await once('two flicks at once, one after the other', 'goose', async () => { await press(0, -40); await press(-40, 0); });
      { await F.ev(() => window.fresh(2)); await press(0, -40); const dim = await F.ev(() => document.getElementById('btnM').classList.contains('idle')); await F.ev(() => { window.__tryline.M.dclock += 2; }); await wait(80); ok(dim && !(await F.ev(() => document.getElementById('btnM').classList.contains('idle'))), 'dim while it cools, and bright after'); }
      ok(!F.errors.length, `no page errors (${F.errors.join('; ')})`); await F.close();
    });
    if (!only || only === 'desk') await section('7 a computer', async () => {
      const F = await page(844, 390, { desk:true }), see = id => F.ev(i => { const e = document.querySelector(i); return e ? getComputedStyle(e).display : ''; }, id);
      await F.P.keyboard.press('KeyO'); await F.ev(() => { document.body.classList.add('desk'); window.fresh(2); }); await F.P.keyboard.down('KeyW'); await wait(300);
      ok(await see('#btnM .hint.kb') !== 'none' && await see('#btnM .hint.rs') === 'none', 'on the keyboard Move wears its I');
      await F.P.keyboard.down('KeyI'); await F.P.keyboard.press('KeyA'); await F.P.keyboard.up('KeyI'); await wait(60); ok(await F.ev(() => window.moves()) === 'stepL', `I with A, running on W: a step left (${await F.ev(() => window.moves())})`); await F.P.keyboard.up('KeyW');
      await F.ev(() => { window.fresh(2); const g = window.__gp = { index:0, id:'stub', mapping:'standard', connected:true, timestamp:0, buttons:Array.from({ length:17 }, () => ({ pressed:false, value:0 })), axes:[0, 0, 0, 0] }; navigator.getGamepads = () => [g]; const e = new Event('gamepadconnected'); Object.defineProperty(e, 'gamepad', { value:g }); window.dispatchEvent(e); }); await wait(60);
      await F.ev(() => { window.__gp.axes[2] = -1; }); await wait(60); await F.ev(() => { window.__gp.axes[2] = 0; }); await wait(60); ok(await F.ev(() => window.moves()) === 'stepL', `the right stick flicked left on the page's own frames (${await F.ev(() => window.moves())})`);
      ok(await see('#btnM .hint.rs') !== 'none' && await see('#btnM .hint.kb') === 'none', 'and then it wears the right stick\'s');
      const lit = () => F.ev(() => ['pa', 'pb'].map(i => ['top', 'right', 'bottom', 'left'][[...document.getElementById(i).children].findIndex(b => b.classList.contains('on'))]).join()); const ours = await lit(); await F.ev(() => window.ball(1)); await wait(60); const theirs = await lit(); ok(ours === 'bottom,top' && theirs === 'right,bottom', `the badges light Pass at the bottom and Kick at the top, then Tackle on the right and Switch at the bottom (${ours}; ${theirs})`);
      { // the cards that come up in play, from the controller alone: the tutorial's, then the penalty's, by X; and the hint card in play by Share
        const tap = async i => { await F.ev(i => { window.__gp.buttons[i] = { pressed:true, value:1 }; }, i); await wait(70); await F.ev(i => { window.__gp.buttons[i] = { pressed:false, value:0 }; }, i); await wait(70); }, card = () => F.ev(() => { const T = window.__tryline, M = T.M; return [M.tut ? M.tut.id + M.tut.step : '', document.getElementById('m-pen').hidden ? '' : 'pen', T.debug.focus()?.id || '', document.getElementById('tu-text').textContent].join('|'); });
        await F.ev(() => { const T = window.__tryline; clearInterval(window.__put); const S = T.debug.settings(); S.hints = true; S.tut = []; T.lineout(0, 60, 0, 'Into Touch'); }); for (let i = 0; i < 80 && !(await card()).startsWith('lineout0'); i++) await wait(50); await wait(500);
        await tap(1); const one = await card(); await tap(0); const two = await card(); await tap(0); const three = await card(); ok(one.startsWith('lineout0') && two.startsWith('lineout1') && two.includes('the Bottom Button') && three.startsWith('|'), `the tutorial's card: Circle leaves it, X is Next, then Play (${one}; ${two}; ${three})`);
        await F.ev(() => { window.fresh(2); clearInterval(window.__put); window.__tryline.debug.openPenalty(88, 35, 22); }); await wait(80); const up = await card(); await tap(0); const ring = await card(); await tap(0); const gone = await card(); ok(up.includes('|pen|') && /p-goal/.test(ring) && !gone.includes('pen'), `the penalty card: X rings a choice, and takes it (${up}; ${ring}; ${gone})`);
        const hints = () => F.ev(() => window.__tryline.debug.settings().hints); const h = await hints(); await tap(8); ok(await hints() === !h, 'Share turns the hints off'); }
      ok(!F.errors.length, `no page errors (${F.errors.join('; ')})`); await F.close();
    });
  } finally { await browser.close(); server.close(); }
}

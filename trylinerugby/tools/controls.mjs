// The controls as the owner asked for them (27 Dec 2026, 1.41): "L1 should be change player. Triggers are either R1 or L2 or R2 should be
// sprint, that's fine. X to be switch or pass. Circle to be tackle. And we need to think about kick. I think that should be triangle", by pop-up
// "Square for the longer pass", and the runner's moves on one flick of a controller's right stick. Then the phone's (28 Dec, 1.46): "Three button for mobile
// app pleas / Then if keyboard or controller selected the buttons disappear off the screen". Skill stays, "but faded if not in possession, so that the
// layout remains familiar" (27 Dec).
//   1. the README's own table (Controls), every moment by every button, pressed cell by cell on a stubbed controller, and that each press does it
//   2. a press keeps its job: the ball lost, won or passed while it is held, two buttons with one job, Sprint's three, a release after anything
//   3. Square: the second man out, further while it is held, the stick's side, the better side; X and its hold as they were
//   4. cards from a controller: the tutorial's, the penalty's and a page's hint, as in any menu
//   5. in Chrome with real touches: the three places, their sizes and gaps at every phone size, with no insets, an iPhone's and a wider one's, the same
//      with the ball, without it and in a close-up, clear of everything else on the screen; Skill faded without the ball, and nothing
//   6. the stick's outer ring and Skill's one tap; Skill Games; the notch counted twice
//   7. a computer: keys, a controller, the cards from it
//   8. a turnover, both ways, with a finger on each button
//   9. a key or a controller in use: no stick and no buttons, the small line in their place, and all of it back at the first touch, which presses nothing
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
  if (inp.mv) return 'Skill';
  if (inp.cPressed) return $('now-s').hidden ? 'None' : 'Sprint';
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
    ok(M().tut && M().tut.step === 0, 'a tutorial card is up'); for (const b of ['Square', 'L1', 'R2']) { set(b, true); step(2); set(b, false); } ok(M().tut && M().tut.step === 0, 'Square and the shoulders leave it'); set('X', true); step(1); set('X', false); step(1); ok(M().tut && M().tut.step === 1, 'X is Next'); set('Circle', true); step(1); set('Circle', false); ok(!M().tut, 'and Circle too, which Tackle\'s own card asks for (28 Dec 2026): Play'); }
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
    if (o.insets) await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets:{ top:0, left:o.insets === 62 ? 62 : 47, bottom:21, right:o.insets === 62 ? 62 : 47 } });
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
    if (!only || only === 'sizes') await section('5 the three at every size', async () => {
      const IDS = [['m', 'btnM'], ['a', 'btnA'], ['b', 'btnB']], one = async (w, h, insets) => {
        const F = await page(w, h, { insets }), at = `${w}x${h}, insets ${insets}`, B = Object.fromEntries(IDS);
        const look = () => F.ev(IDS => { const o = {}; for (const [k, id] of IDS) { const e = document.getElementById(id), r = e.getBoundingClientRect(), s = e.querySelector('span'), q = document.createRange(); q.selectNodeContents(s); const t = q.getBoundingClientRect(), cs = getComputedStyle(e); o[k] = { x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, h:r.height, on:!e.hidden && r.width > 0, word:s.textContent, wl:t.left - r.left, wr:r.right - t.right, px:parseFloat(getComputedStyle(s).fontSize), dim:+cs.opacity, off:e.classList.contains('off'), idle:e.classList.contains('idle') }; } return o; }, IDS);
        await F.P.waitForFunction(() => +getComputedStyle(document.getElementById('btnM')).opacity === 1, null, { timeout:5000 }).catch(() => {}); await wait(100); const ours = await look(), g = await F.ev(IDS => {
          const $ = id => document.getElementById(id), T = window.__tryline, R = e => { const r = e.getBoundingClientRect(); return { l:r.left, t:r.top, r:r.right, b:r.bottom, w:r.width }; }, cs = getComputedStyle(document.documentElement), n = k => parseFloat(cs.getPropertyValue(k)) || 0;
          const out = { zone:R($('zone')), ring:R($('stick')), pause:R($('b-pause')), bug:R(document.querySelector('.bug')), sub:R($('h-sub')), now:$('now').hidden, ins:[n('--sal'), n('--sar'), n('--sab')], W:innerWidth, H:innerHeight };
          const pt = (x, y) => { const e = document.elementFromPoint(x, y); return e && (e.closest('button') || e).id; }, mid = id => { const r = R($(id)); return [[0, 0], [-0.9, 0], [0.9, 0], [0, -0.9], [0, 0.9]].map(([x, y]) => pt((r.l + r.r)/2 + x*r.w/2, (r.t + r.b)/2 + y*r.w/2)); }; out.hit = Object.fromEntries(IDS.map(([k, id]) => [k, mid(id)]));
          T.debug.settings().hints = true; T.debug.hintOpen()[0].cur = 'step'; T.debug.syncHints('Pass', 'Kick'); T.debug.hintOpen()[0].cur = 'step'; const hc = $('hc0'), said = T.debug.hintFor(0); out.said = said ? said.rows[0].chips[0].label + ' ' + said.rows[0].text : ''; hc.hidden = false; out.card = R(hc); hc.hidden = true; T.debug.settings().hints = false; T.debug.hintOpen()[0].cur = null;
          const cap = $('md-caption'); cap.textContent = 'Analyst · Australia turn defence into attack from deep inside their own half'; cap.hidden = false; out.cap = R(cap); cap.hidden = true;
          const st = $('h-cap'), was = st.hidden; st.hidden = false; out.star = R(st); st.hidden = was; const cue = $('practice-cue'), cw = cue.hidden; cue.hidden = false; out.cue = R(cue); cue.hidden = cw; return out; }, IDS);
        const all = Object.entries(ours), gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) - (p.w + q.w)/2, gaps = all.flatMap(([k, p], i) => all.slice(i + 1).map(([j, q]) => [k + j, gap(p, q)]));
        ok(ours.a.w === 74 && ['m', 'b'].every(k => ours[k].w === 54 && ours[k].h === 54), `${at}: Pass 74px, Kick and Skill 54 (${all.map(([k, q]) => k + ' ' + q.w).join(', ')})`);
        ok(ours.b.y < ours.a.y - 40 && ours.m.x < ours.a.x - 40 && Math.abs(ours.b.x - ours.a.x) < 1 && ours.m.y > ours.a.y, `${at}: Kick over Pass, Skill on its left, in the corner (${all.map(([k, q]) => `${k} ${q.x.toFixed(0)},${q.y.toFixed(0)}`).join('; ')})`);
        ok(gaps.every(([, d]) => d >= 6), `${at}: 6px or more between any two (${gaps.map(([k, d]) => k + ' ' + d.toFixed(0)).join(', ')})`);
        ok(all.every(([, q]) => q.on && q.x - q.w/2 >= g.zone.r + 4 && q.x + q.w/2 <= g.W - Math.max(g.ins[1], 6) && q.y - q.w/2 >= 0 && q.y + q.w/2 <= g.H - g.ins[2]) && g.W - ours.m.x + 27 < 160 + g.ins[1] && g.H - ours.b.y + 27 < 160 + g.ins[2], `${at}: whole, in the corner, clear of the steering zone, the edge and the home bar (${(g.W - ours.m.x + 27).toFixed(0)} by ${(g.H - ours.b.y + 27).toFixed(0)}px)`);
        ok(g.ins[0] === insets && g.ins[2] === (insets ? 21 : 0) && g.now, `${at}: the insets are on, and there is no line in the corner on touch (${g.ins})`);
        ok(all.every(([, q]) => q.wl >= 4 && q.wr >= 4 && Math.abs(q.wl - q.wr) <= 2 && q.px >= 11) && ours.b.word === 'Kick' && ours.a.word === 'Pass' && ['Goose Step', 'Dummy', 'Side Step'].includes(await F.ev(() => document.getElementById('lm').textContent)), `${at}: each word inside its button, in the middle (${all.map(([, q]) => `${q.word} ${q.px}px, ${q.wl.toFixed(0)} and ${q.wr.toFixed(0)}`).join('; ')})`);
        ok(Object.entries(g.hit).every(([k, ids]) => ids.every(id => id === B[k])), `${at}: a finger anywhere on a button is on that one (${JSON.stringify(g.hit)})`);
        const box = (q, c) => Math.hypot(c.x - Math.max(q.l, Math.min(c.x, q.r)), c.y - Math.max(q.t, Math.min(c.y, q.b))) - c.w/2;
        for (const k of ['pause', 'bug', 'sub', 'card', 'cap', 'star', 'cue', 'ring']) ok(all.every(([, q]) => box(g[k], q) >= 3), `${at}: clear of ${{ pause:'the pause button', bug:'the scores', sub:'the clock', card:'the hint card', cap:'the commentary\'s line', star:'the foot\'s Star and Ring line', cue:'a Skill Game\'s line', ring:'the stick' }[k]} (${all.map(([, q]) => box(g[k], q).toFixed(0)).join(', ')})`);
        ok(/^Skill Push/.test(g.said) && g.cap.w > 100 && g.cap.l >= g.ring.r + 17, `${at}: the hint card says Skill, and the commentary's line starts past the stick's outer ring (${g.said})`);
        // without the ball: the same three places; Skill faded, and nothing there for a finger
        await F.ev(() => { window.ball(1); window.__tryline.M.dclock += 3; }); await wait(200); await F.P.waitForFunction(() => +getComputedStyle(document.getElementById('btnM')).opacity < 0.34, null, { timeout:5000 }).catch(() => {}); const theirs = await look();
        ok(all.every(([k, q]) => theirs[k].on && Math.abs(theirs[k].x - q.x) < 0.5 && Math.abs(theirs[k].y - q.y) < 0.5 && theirs[k].w === q.w) && ['m', 'a', 'b'].map(k => theirs[k].word).join() === 'Skill,Tackle,Switch' && Object.values(theirs).every(q => q.wl >= 4 && q.wr >= 4), `${at}: without the ball the same three places, Tackle and Switch in Pass's and Kick's (${Object.values(theirs).map(q => q.word)})`);
        ok(theirs.m.off && !theirs.m.idle && theirs.m.dim > 0.25 && theirs.m.dim < 0.4 && !ours.m.off && ours.m.dim === 1, `${at}: Skill is there still, faded (${theirs.m.dim}), and whole with the ball`);
        const quiet = async (x, y) => { const was = await F.ev(() => { const I = window.__tryline.input; I.aPressed = I.bPressed = I.cPressed = false; return window.__tryline.sides.ctrlOf(0).num; }); await F.down(3, x, y); await wait(80); const s = await F.ev(() => { const I = window.__tryline.input; return { held:[I.aDown, I.bDown, I.cDown, !!I.mvDown, I.stickId !== null, document.getElementById('btnM')._held === true], mv:!!I.mv, num:window.__tryline.sides.ctrlOf(0).num, moves:window.moves() }; }); await F.up(3); await wait(30); return s.held.every(v => !v) && !s.mv && s.num === was && s.moves === 'nothing'; };
        for (const [dx, dy] of [[0, 0], [16, -14], [-20, 0]]) ok(await quiet(ours.m.x + dx, ours.m.y + dy), `${at}: a finger on the faded Skill (${dx}, ${dy}) does nothing`);
        await F.ev(() => window.fresh(2)); await wait(60); await F.down(3, ours.m.x, ours.m.y); await F.up(3); await wait(70); ok(/^dummy/.test(await F.ev(() => window.moves())) && (await look()).m.dim > 0.6, `${at}: the ball back, it is Skill again; and cooling after it is dimmed less than faded`);
        if (h === 390 || w === 568) { // a close-up: the big job in Pass's place, the small one in Kick's, Skill away
          const held = (q, k) => Math.abs(q[k].x - ours[k].x) < 0.5 && Math.abs(q[k].y - ours[k].y) < 0.5 && q[k].w === ours[k].w;
          const [pass, scrum] = await F.ev(IDS => { const T = window.__tryline, M = T.M, was = [M.phase, M.cut], out = []; for (const cut of [{ duel:true, kind:'pass', own:0, t:2 }, { kind:'scrum', feed:0, t:2 }]) { M.phase = 'cut'; M.cut = cut; T.debug.updateHud(); const o = {}; for (const [k, id] of IDS) { const e = document.getElementById(id), r = e.getBoundingClientRect(); o[k] = { x:r.left + r.width/2, y:r.top + r.height/2, w:r.width, on:!e.hidden && r.width > 0, word:e.querySelector('span').textContent }; } out.push(o); } [M.phase, M.cut] = was; T.debug.updateHud(); return out; }, IDS);
          ok(pass.a.word === 'Pass' && pass.b.word === 'Dummy' && held(pass, 'a') && held(pass, 'b') && !pass.m.on, `${at}: a Key Pass has Pass and Dummy, in their places`);
          ok(scrum.a.word === 'Push' && held(scrum, 'a') && !scrum.b.on && !scrum.m.on, `${at}: a scrum has Push alone, in the big one's place`); }
        ok(!F.errors.length, `${at}: no page errors (${F.errors.join('; ')})`); await F.close();
      };
      for (const [w, h] of [[844, 390], [844, 340], [725, 331], [667, 375], [667, 320], [568, 320]]) await Promise.all([0, 47, 62].map(ins => one(w, h, ins)));
      { // Minis: Skill never reads Hand-Off
        const F = await page(844, 390, { insets:47 }); await F.ev(() => { const T = window.__tryline; T.debug.settings().cat = 'minis'; window.fresh(2); T.M.rules = { ...T.M.rules, id:'minis' }; const M = T.M, q = M.players.find(p => p.team === 1); clearInterval(window.__put); q.x = M.ball.carrier.x + 2; q.y = M.ball.carrier.y; Object.assign(q, { tcd:99, vx:0, vy:0 }); T.input.jx = 0; T.input.jy = -1; T.debug.updateHud(); });
        ok(await F.ev(async () => { await new Promise(r => setTimeout(r, 320)); window.__tryline.debug.updateHud(); const e = document.getElementById('btnM'); return !e.hidden && document.getElementById('lm').textContent !== 'Hand-Off'; }), 'Minis: Skill is there, and no Hand-Off with a man in reach'); await F.close(); }
    });
    if (!only || only === 'desk') await section('7 a computer', async () => {
      const F = await page(844, 390, { desk:true });
      await F.P.keyboard.press('KeyO'); await F.ev(() => { document.body.classList.add('desk'); window.fresh(2); }); await F.P.keyboard.down('KeyW'); await wait(300);
      await F.P.keyboard.down('KeyI'); await F.P.keyboard.press('KeyA'); await F.P.keyboard.up('KeyI'); await wait(60); ok(await F.ev(() => window.moves()) === 'stepL', `I with A, running on W: a step left (${await F.ev(() => window.moves())})`); await F.P.keyboard.up('KeyW');
      await F.ev(() => { window.fresh(2); const g = window.__gp = { index:0, id:'stub', mapping:'standard', connected:true, timestamp:0, buttons:Array.from({ length:17 }, () => ({ pressed:false, value:0 })), axes:[0, 0, 0, 0] }; navigator.getGamepads = () => [g]; const e = new Event('gamepadconnected'); Object.defineProperty(e, 'gamepad', { value:g }); window.dispatchEvent(e); }); await wait(60);
      await F.ev(() => { window.__gp.axes[2] = -1; }); await wait(60); await F.ev(() => { window.__gp.axes[2] = 0; }); await wait(60); ok(await F.ev(() => window.moves()) === 'stepL', `the right stick flicked left on the page's own frames (${await F.ev(() => window.moves())})`);
      { // the cards that come up in play, from the controller alone: the tutorial's, then the penalty's, by X; and the hint card in play by Share
        const tap = async i => { await F.ev(i => { window.__gp.buttons[i] = { pressed:true, value:1 }; }, i); await wait(70); await F.ev(i => { window.__gp.buttons[i] = { pressed:false, value:0 }; }, i); await wait(70); }, card = () => F.ev(() => { const T = window.__tryline, M = T.M; return [M.tut ? M.tut.id + M.tut.step : '', document.getElementById('m-pen').hidden ? '' : 'pen', T.debug.focus()?.id || '', document.getElementById('tu-text').textContent].join('|'); });
        await F.ev(() => { const T = window.__tryline; clearInterval(window.__put); const S = T.debug.settings(); S.hints = true; S.tut = []; T.lineout(0, 60, 0, 'Into Touch'); }); for (let i = 0; i < 80 && !(await card()).startsWith('lineout0'); i++) await wait(50); await wait(500);
        await tap(2); const one = await card(); await tap(1); const two = await card(); await tap(0); const three = await card(); ok(one.startsWith('lineout0') && two.startsWith('lineout1') && two.includes('the Bottom Button') && three.startsWith('|'), `the tutorial's card: Square leaves it, Circle is Next, then X is Play (${one}; ${two}; ${three})`);
        await F.ev(() => window.fresh(2)); await wait(700); const [first, took] = await F.ev(async () => { const f = n => new Promise(r => { const go = () => (n-- ? requestAnimationFrame(go) : r()); go(); }), G = window.__gp, set = on => { G.buttons[0] = { pressed:on, value:+on }; }; clearInterval(window.__put); const t0 = performance.now(); window.__tryline.debug.openPenalty(88, 35, 22); await f(3); set(true); await f(3); const t = performance.now() - t0; set(false); await f(3); return [[document.getElementById('m-pen').hidden ? '' : 'pen', window.__tryline.debug.focus()?.id || ''].join(), t]; });
        await wait(1000); await tap(0); const gone = await card(); ok((first === 'pen,p-goal' || took > 850) && !gone.includes('pen'), `the penalty card comes up lit, holds an X meant for a pass, and takes the next (${first} at ${took.toFixed(0)}ms; ${gone})`);   // held for 0.9s (TAP_SELF): a machine slower than that has let it by
        const hints = () => F.ev(() => window.__tryline.debug.settings().hints); const h = await hints(); await tap(8); ok(await hints() === !h, 'Share turns the hints off'); }
      ok(!F.errors.length, `no page errors (${F.errors.join('; ')})`); await F.close();
    });
    if (!only || only === 'three') await section('6 the ring and one tap', async () => {
      for (const [w, h, insets] of [[844, 390, 0], [844, 390, 47], [725, 331, 0], [667, 375, 0], [568, 320, 0]]) {
        const F = await page(w, h, { insets }), at = `the ring, ${w}x${h}, insets ${insets}`;
        const g = await F.ev(() => { const R = i => { const r = document.getElementById(i).getBoundingClientRect(); return { x:r.left + r.width/2, y:r.top + r.height/2 }; }; return { m:R('btnM'), ring:R('stick'), W:innerWidth, H:innerHeight }; });
        // the stick: a run inside its ring, a sprint at the outer one, and no jitter between
        const X = g.ring.x, Y = g.ring.y, I = () => F.ev(() => { const T = window.__tryline, I = T.input, e = document.getElementById('stick'); return { c:I.cDown, edge:e.classList.contains('edge'), mag:Math.hypot(I.jx, I.jy) }; }), out = [];
        await F.down(1, X, Y); for (const d of [50, 66, 72, 63, 56, 72]) { await F.to(1, X, Y - d, 2); await wait(d === 56 ? 280 : 30); out.push(await I()); }
        ok(out.map(o => +o.c).join('') === '001101' && out.every(o => o.c === o.edge && o.mag > 0.9 && o.mag < 1.001), `${at}: a full run at 50 and 66px, a sprint at 72, kept at 63, let go at 56 (${out.map(o => +o.c)})`);
        await F.ev(() => { window.__tryline.input.cDown = false; }); await wait(70); ok((await I()).c, `${at}: let go by a stop in play, it takes hold again with the thumb still out and never moving`);
        ok(await F.ev(async () => { const T = window.__tryline, M = T.M, I = T.input, nap = () => new Promise(r => setTimeout(r, 70)); for (let i = 0; i < 6; i++) { I.reanchor(); await new Promise(r => setTimeout(r, 16)); } const off = !I.cDown; I.restore(); await nap(); const back = I.cDown && Math.hypot(I.jx, I.jy) > 0.9; M.phase = 'set'; T.debug.updateHud(); const still = !I.edge; M.phase = 'play'; await nap(); return off && back && still && I.cDown; }), `${at}: a close-up and a ruck stop the sprint, and it goes on after them`);
        await F.to(1, X, Y - 45, 1); await wait(40); const quick = (await I()).c; await F.to(1, X, Y - 73, 1); await wait(40); ok(quick && (await I()).c, `${at}: the thumb inside for a moment, as in a quick turn, is no stop`);
        ok(await F.ev(async () => { const T = window.__tryline, S = T.M.spr[0], nap = n => new Promise(r => setTimeout(r, n)); S.m = 0.2; S.spent = true; S.p = null; await nap(50); const dry = S.spent && document.getElementById('stick').classList.contains('dry'); S.m = 0.6; await nap(60); return dry && !S.spent; }), `${at}: run dry, the ring says so, and a thumb kept out sprints again from half`);
        await F.to(1, X + 90, Y - 60, 4); await wait(30); ok((await I()).c, `${at}: dragged further round, the ring follows and he sprints on`);
        // Skill with the other thumb, sprinting: one tap, and the stick says which
        const tap = async (x, y, near) => { await F.ev(near => { window.fresh(2); if (near) { const M = window.__tryline.M, q = M.players.find(p => p.team === 1); clearInterval(window.__put); q.x = M.ball.carrier.x + 2; q.y = M.ball.carrier.y; Object.assign(q, { tcd:99, vx:0, vy:0 }); } }, !!near); if (x != null) { await F.up(1); await F.down(1, X, Y); await F.to(1, X + x, Y + y, 2); } await wait(50); const word = await F.ev(() => { const q = window.__tryline.M.players.find(p => p.team === 1); window.__tryline.debug.updateHud(); return document.getElementById('lm').textContent; }); await F.down(3, g.m.x, g.m.y); await F.to(3, g.m.x - 20, g.m.y - 3, 1); await F.up(3); await wait(70); return [word, await F.ev(() => window.moves()), (await I()).c]; };
        const up = await tap(0, -72), right = await tap(72, -20), left = await tap(-72, -20), hand = await tap(0, -72, true); await F.up(1); await F.ev(() => window.fresh(2)); await wait(500); const still = await tap(null);
        ok(up.join() === 'Goose Step,goose,true', `${at}: straight on, sprinting, a tap is a Goose Step and the button said so (${up})`); ok(right.join() === 'Side Step,stepR,true' && left.join() === 'Side Step,stepL,true', `${at}: sideways, a Side Step that way (${right}; ${left})`);
        ok(hand[0] === 'Hand-Off' && hand[1] === 'hand', `${at}: a man in reach before him, a Hand-Off (${hand})`); ok(still[0] === 'Dummy' && /^dummy[LR]$/.test(still[1]) && !still[2], `${at}: the stick at rest, a Dummy (${still})`);
        // pushed and tapped in one motion, the thumb going through every angle on its way: the move is where it ended
        const sweep = async (from, to, ms) => { await F.ev(() => window.fresh(2)); await F.up(1).catch(() => {}); await wait(60); const spot = d => [X + 60*Math.sin(d*Math.PI/180), Y - 60*Math.cos(d*Math.PI/180)]; await F.down(1, X, Y); if (from != null) { await F.to(1, ...spot(from), 3); await wait(420); } const n = 8, [x0, y0] = from == null ? [X, Y] : spot(from), t0 = Date.now(); for (let k = 1; k <= n; k++) { const at = from == null ? [X + (spot(to)[0] - X)*k/n, Y + (spot(to)[1] - Y)*k/n] : spot(from + (to - from)*k/n); await F.to(1, ...at, 1); const left = t0 + ms*k/n - Date.now(); if (left > 0) await wait(left); } await F.down(3, g.m.x, g.m.y); await F.up(3); await wait(70); return F.ev(() => window.moves()); };
        const swept = []; await F.down(1, X, Y); for (const ms of [80, 150]) for (const [from, to, want] of [[0, 80, 'stepR'], [0, -80, 'stepL'], [80, 0, 'goose'], [null, 25, 'goose'], [null, 45, 'stepR'], [null, -75, 'stepL']]) { const got = await sweep(from, to, ms); if (got !== want) swept.push(`${from} to ${to} in ${ms}ms: ${got}`); }
        await F.up(1); ok(!swept.length, `${at}: a push and a tap in one motion makes the move he ended on (${swept.join('; ')})`);
        // a thumb trembling near the line between two moves, and a man coming and going at the reach of a hand: Skill does not chatter
        await F.ev(() => window.fresh(2)); await F.down(1, X, Y); await F.to(1, X + 27, Y - 45, 2); const turns = await F.ev(async () => { let n = 0, was = null; const T = window.__tryline, I = T.input, e = document.getElementById('lm'), end = performance.now() + 1300, jx = I.jx, jy = I.jy; for (let k = 0; performance.now() < end; k++) { const a = Math.atan2(jx, -jy) + (k % 2 ? 0.06 : -0.06); I.jx = Math.sin(a); I.jy = -Math.cos(a); T.debug.updateHud(); if (was != null && e.textContent !== was) n++; was = e.textContent; await new Promise(r => setTimeout(r, 12)); } return n; });
        const reach = await F.ev(async () => { const T = window.__tryline, M = T.M, I = T.input, q = M.players.find(p => p.team === 1), c = M.ball.carrier, e = document.getElementById('lm'); clearInterval(window.__put); I.jx = 0; I.jy = -1; let n = 0, was = null; for (let k = 0; k < 90; k++) { Object.assign(q, { x:c.x + (k % 2 ? 2.9 : 3.2), y:c.y, vx:0, vy:0, tcd:99 }); T.debug.updateHud(); if (was != null && e.textContent !== was) n++; was = e.textContent; await new Promise(r => setTimeout(r, 12)); } return [n, was]; }); await F.up(1);
        ok(turns <= 1 && reach[0] <= 1 && reach[1] === 'Hand-Off', `${at}: Skill's word holds still under a trembling thumb and at the reach of a hand (${turns}, ${reach})`);
        // the thumb landing near the foot has no room to go further: the page's edge is the stick's
        await F.ev(() => window.fresh(2)); await F.down(1, Math.max(45, insets + 13), g.H - 90); await F.to(1, 4, g.H - 90, 3); await wait(40); { const q = await I(); ok(q.c && q.mag > 0.9, `${at}: pushed to the page's own edge from close by, he sprints`); } await F.up(1);
        await F.ev(() => { window.ball(1); }); await wait(120);
        const num = () => F.ev(() => window.__tryline.sides.ctrlOf(0).num), was = await num(); await F.down(1, X, Y); await F.to(1, X, Y - 74, 2); await wait(60); ok((await I()).c && await num() === was, `${at}: without the ball, sprinting never changes who he runs`);
        ok(await F.ev(([x, y]) => { const T = window.__tryline, M = T.M, I = T.input, was = [M.phase, M.cut]; M.phase = 'cut'; M.cut = { kind:'scrum', feed:0, t:2 }; document.getElementById('zone').dispatchEvent(new PointerEvent('pointermove', { pointerId:I.stickId, clientX:x, clientY:y, bubbles:true })); const off = !I.edge && !I.cDown; [M.phase, M.cut] = was; return off; }, [X, Y - 80]), `${at}: no sprint in a close-up`); await F.up(1);
        ok(!F.errors.length, `${at}: no page errors (${F.errors.join('; ')})`); await F.close();
      }
      { // Skill Games: a sprint in the ones that have it, and no outer ring in the ones that do not; and no Sprint button in any
        const F = await page(844, 390); const [X, Y] = await F.at('#stick');
        const drill = async id => { await F.ev(id => { const T = window.__tryline; T.debug.settings().drillSeen = T.drills.DRILLS.map(d => d.id); T.practice.start(id); document.getElementById('pr-retry').click(); }, id); await wait(400); await F.down(1, X, Y); await F.to(1, X, Y - 74, 2); await wait(60); const q = await F.ev(() => ({ c:window.__tryline.input.cDown, ring:!document.getElementById('stick').classList.contains('still'), word:!document.getElementById('btnC') })); await F.up(1); await wait(40); return q; };
        const cones = await drill('cones'), catching = await drill('egg'); ok(cones.c && cones.ring && cones.word, `the Cones game sprints on the stick (${JSON.stringify(cones)})`); ok(catching.c === catching.ring, `a game without Sprint shows no outer ring, and one with it does (${JSON.stringify(catching)})`); await F.ev(() => window.__tryline.practice.leave());
        ok(!F.errors.length, `no page errors (${F.errors.join('; ')})`); await F.close(); }
      { // the notch counted twice: a page kept in by the browser on both sides, 100px short with 47 reported; a page as wide as the screen, and one made larger, keep their insets
        for (const [sw, want] of [[825, 0], [725, 47], [906, 47]]) { const F = await page(725, 331, { insets:47 }); await F.ev(sw => { Object.defineProperty(window, 'screen', { value:{ width:393, height:sw }, configurable:true }); window.dispatchEvent(new Event('resize')); }, sw); await wait(60); const [r, l, a] = await F.ev(() => [parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sar')) || 0, document.getElementById('zone').getBoundingClientRect().left, innerWidth - document.getElementById('btnA').getBoundingClientRect().right]); ok(r === want && l === want && Math.abs(a - (want ? 51 : 14)) < 1, `a ${sw}px screen: the right inset is ${want}, and the buttons ${a}px from the edge`); await F.close(); } }
    });
    if (!only || only === 'turnover') await section('8 a turnover under a finger', async () => {
      const F = await page(844, 390, { insets:47 }), at = {}; for (const [k, id] of [['a', 'btnA'], ['b', 'btnB'], ['m', 'btnM']]) at[k] = await F.at('#' + id);
      const see = () => F.ev(() => { const T = window.__tryline, I = T.input, M = T.M, b = M.ball; return { a:I.aDown, b:I.bDown, c:I.cDown, mv:!!I.mvDown, num:T.sides.ctrlOf(0).num, ch:!!M.side[0].charging, st:b.state, kicks:M.stats.kicks || 0, contact:!!M.contact, down:M.players.filter(p => p.team === 0 && p.down > 0).length, moves:window.moves(), word:document.getElementById('la').textContent + ' ' + document.getElementById('lb').textContent }; });
      const flip = async (k, from, to) => { await F.ev(t => { window.__tryline.M.stats.kicks = 0; t ? window.ball(1) : window.fresh(2); }, from); await wait(90); await F.down(3, ...at[k]); await wait(60); const one = await see(); await F.ev(t => window.ball(t), to); await wait(20); const two = await see(); await wait(260); const three = await see(); await F.up(3); await wait(120); const four = await see(); return { one, two, three, four }; };
      { const q = await flip('a', 0, 1); ok(q.one.a && q.two.word === 'Tackle Switch' && q.three.a && !q.three.contact && !q.three.down && q.three.num === q.two.num && !q.four.a && !q.four.down && q.four.st === 'held', `Pass held as the ball is lost is no Tackle and no change of player, held or let go (${JSON.stringify(q.four)})`); }
      { const q = await flip('b', 0, 1); ok(q.one.b && q.one.ch && q.three.num === q.two.num && !q.three.ch && q.four.num === q.two.num && !q.four.kicks, `Kick held is no Switch, and nothing is kicked as it is let go (${JSON.stringify(q.four)})`); }
      { const q = await flip('a', 1, 0); ok(q.one.a && q.three.st === 'held' && q.four.st === 'held', `Tackle held as the ball is won throws no pass (${q.three.st}, ${q.four.st})`); }
      { const q = await flip('b', 1, 0); ok(q.one.b && !q.three.ch && !q.four.kicks && q.four.st === 'held', `Switch held as the ball is won kicks nothing (${JSON.stringify(q.four)})`); }
      for (const [f, t] of [[0, 1], [1, 0]]) { const [X, Y] = await F.at('#stick'); await F.ev(t => { t ? window.ball(1) : window.fresh(2); }, f); await wait(90); await F.down(1, X, Y); await F.to(1, X, Y - 76, 2); await wait(60); const one = await see(); await F.ev(t => window.ball(t), t); await wait(280); const three = await see(); await F.up(1); await wait(80); const four = await see(); ok(one.c && three.c && !four.c && !three.a && !three.b, `the thumb at the ring is a sprint ${f ? 'as the ball is won' : 'as the ball is lost'}, until it is let go`); }
      { const q = await flip('m', 0, 1); ok(q.one.mv && !q.three.mv && /^dummy[LR]$/.test(q.four.moves) && q.four.num === q.two.num && !q.four.down, 'Skill held as the ball is lost holds nothing, and makes nothing more as it lifts'); }
      { // the ball gone in the very step of the press: the word it had is its job
        const now = await F.ev(() => { const T = window.__tryline, I = T.input, out = []; for (const [t, id] of [[0, 'btnA'], [0, 'btnB'], [1, 'btnA'], [1, 'btnB']]) { window.ball(t); I.as.a = I.as.b = null; const e = document.getElementById(id), r = e.getBoundingClientRect(), o = { bubbles:true, pointerId:90, pointerType:'pen', clientX:r.left + 40, clientY:r.top + 40 }; e.dispatchEvent(new PointerEvent('pointerdown', o)); out.push(I.as[id === 'btnA' ? 'a' : 'b']); e.dispatchEvent(new PointerEvent('pointerup', o)); I.aPressed = I.bPressed = I.aCancel = I.bCancel = false; } return out; }); ok(now.join() === 'pass,kick,tackle,switch', `a finger's press is for the word on its button (${now})`); }
      ok(!F.errors.length, `no page errors (${F.errors.join('; ')})`); await F.close();
    });
    if (!only || only === 'hands') await section('9 a key or a controller in use', async () => {
      const see = F => F.ev(() => { const on = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && c.visibility !== 'hidden' && +c.opacity > 0; }, ids = ['stick', 'btnA', 'btnB', 'btnM', 'b-pause', 'now-a', 'now-b', 'now-s'], I = window.__tryline.input, M = window.__tryline.M, txt = i => { const e = document.getElementById(i); return on(e) ? e.textContent.replace(/\s+/g, ' ').trim() : ''; }; return { up:ids.filter(i => on(document.getElementById(i))).join(), a:txt('now-a'), b:txt('now-b'), s:txt('now-s'), dev:[...document.body.classList].filter(c => /^dev-/.test(c)).join(), held:!!(I.aDown || I.bDown || I.mvDown || I.cDown || I.aPressed || I.bPressed || I.mv || I.stickId !== null), stick:I.stickId !== null, paused:M.paused, moves:window.moves(), num:window.__tryline.sides.ctrlOf(0).num, st:M.ball.state }; });
      const plug = F => F.ev(() => { const g = window.__gp = { index:0, id:'stub', mapping:'standard', connected:true, timestamp:0, buttons:Array.from({ length:17 }, () => ({ pressed:false, value:0 })), axes:[0, 0, 0, 0] }; window.__gps = [g]; navigator.getGamepads = () => window.__gps; const e = new Event('gamepadconnected'); Object.defineProperty(e, 'gamepad', { value:g }); window.dispatchEvent(e); });
      const press = async (F, i, ms = 60) => { await F.ev(i => { window.__gp.buttons[i] = { pressed:true, value:1 }; window.__gp.timestamp++; }, i); await wait(ms); await F.ev(i => { window.__gp.buttons[i] = { pressed:false, value:0 }; window.__gp.timestamp++; }, i); await wait(60); };
      const ALL = 'stick,btnA,btnB,btnM,b-pause';
      for (const [w, h, insets] of [[844, 390, 47], [725, 331, 0]]) { const F = await page(w, h, { insets }), at = `${w}x${h}`; let q = await see(F); ok(q.up === ALL && !q.dev, `${at}: on touch the stick, the three and Pause, and no line (${q.up})`);
        await plug(F); await wait(80); q = await see(F); ok(q.up === ALL, `${at}: a controller only plugged in changes nothing`);
        await press(F, 5); q = await see(F); ok(q.up === 'b-pause,now-s' && q.dev === 'dev-pad' && /Sprint/.test(q.s), `${at}: used, the stick and the buttons go; Pause stays, and the energy with Sprint's badge (${q.up}; ${q.s})`);
        const [now, W, H, sar] = await F.ev(() => { const r = document.getElementById('now').getBoundingClientRect(); return [[r.left, r.top, r.right, r.bottom], innerWidth, innerHeight, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sar')) || 0]; }); ok(now[2] <= W - Math.max(6, sar) && now[3] <= H - 6 && now[1] > H*0.7, `${at}: the line is low in the right corner, whole and off the notch (${now.map(Math.round)} of ${W}x${H})`);
        // a kick's power, on the line while Triangle is held, and gone after
        await F.ev(() => { window.__gp.buttons[3] = { pressed:true, value:1 }; window.__gp.timestamp++; }); await wait(350); q = await see(F); const f = await F.ev(() => +document.getElementById('now-b').style.getPropertyValue('--f')); ok(/Kick/.test(q.b) && f > 0.1, `${at}: a kick held fills on the line (${q.b}, ${f})`); await F.ev(() => { window.__gp.buttons[3] = { pressed:false, value:0 }; window.__gp.timestamp++; }); await F.P.waitForFunction(() => window.__tryline.M.ball.state !== 'held', null, { timeout:10000 }).catch(() => {});
        await F.ev(() => window.fresh(2)); await wait(100); ok(!(await see(F)).b, `${at}: and goes with it`);
        // the words that matter: in range, held in a tackle, a scrum
        const words = await F.ev(() => { const T = window.__tryline, M = T.M, D = T.debug, out = {}, t = i => { const e = document.getElementById(i); return e.hidden || document.getElementById('now').hidden ? '' : e.textContent.replace(/\s+/g, ' ').trim(); }; clearInterval(window.__put); const c = M.ball.carrier; c.x = 88; c.y = 35; D.updateHud(); out.range = t('now-b'); c.x = 50; D.updateHud(); out.far = t('now-a') + t('now-b'); const was = [M.phase, M.cut]; M.phase = 'cut'; M.cut = { kind:'scrum', feed:0, t:2 }; D.updateHud(); out.scrum = t('now-a'); out.none = t('now-s'); [M.phase, M.cut] = was; D.updateHud(); return out; }); ok(/Drop Goal/.test(words.range) && !words.far && /Push/.test(words.scrum) && !words.none, `${at}: Drop Goal in range, nothing out of it, Push at a scrum with no Sprint (${JSON.stringify(words)})`);
        // the first touch, on where Pass and the stick are: everything back, and nothing pressed or thrown; a thumb on the stick's half steers at once
        for (const [what, sel] of [['Pass', '#btnA'], ['the steering half', '#stick']]) { await F.ev(() => window.fresh(2)); if (!(await F.ev(() => document.body.classList.contains('dev-pad')))) await press(F, 5); const [x, y] = sel === '#btnA' ? [w - 51 - insets*0, h - 60] : [140, h - 100]; await F.down(1, x, y); await F.to(1, x + 12, y - 20, 2); await wait(80); const a = await see(F); await F.up(1); await wait(120); const b = await see(F); ok(a.up === ALL && !a.dev && !(sel === '#btnA' ? a.held : a.held && !a.stick) && a.stick === (sel === '#stick') && !b.held && b.st === 'held' && b.moves === 'nothing' && !b.paused, `${at}: the first touch, on ${what}, brings them back and presses nothing${sel === '#stick' ? ', and steers' : ''} (${a.up}; ${a.held}, ${a.stick}, ${b.held}, ${b.st})`); }
        const [sx, sy] = await F.at('#stick'); await F.down(1, sx, sy); await F.to(1, sx + 40, sy, 2); await wait(60); const again = await see(F); ok(again.stick, `${at}: and the second touch steers as ever`);
        await press(F, 5); q = await see(F); ok(!q.stick && !q.held && q.dev === 'dev-pad', `${at}: a controller taking over lets go of a thumb still on the stick`); await F.up(1);
        // unplugged in play
        await F.ev(() => { window.__gps = []; const e = new Event('gamepaddisconnected'); Object.defineProperty(e, 'gamepad', { value:window.__gp }); window.dispatchEvent(e); }); await wait(100); q = await see(F); ok(q.paused && !q.dev, `${at}: unplugged in play, the match pauses and the buttons are back`); await F.ev(() => window.__tryline.debug.resume()); await wait(120); q = await see(F); ok(q.up === ALL, `${at}: there as he goes on (${q.up})`);
        // keys on a phone or a tablet
        await F.P.keyboard.press('KeyW'); await wait(60); q = await see(F); ok(q.up === 'b-pause,now-s' && q.dev === 'dev-kb' && /L ?Sprint/.test(q.s), `${at}: a key does the same, with the keyboard's badges (${q.up}; ${q.s})`);
        const [px, py] = await F.at('#b-pause'); await F.down(1, px, py); await F.up(1); await wait(120); ok((await see(F)).paused, `${at}: Pause still answers a finger, at the first touch`);
        ok(!F.errors.length, `${at}: no page errors (${F.errors.join('; ')})`); await F.close(); }
      { // Watch How and two player
        const F = await page(844, 390); await plug(F); await press(F, 5); await F.ev(() => { window.__tryline.debug.setTwo(true); window.__tryline.M.two = true; window.__tryline.debug.updateHud(); }); ok(await F.ev(() => document.getElementById('now').hidden), 'two player: no line, each side has its own'); await F.ev(() => { window.__tryline.debug.setTwo(false); });
        const demo = await F.ev(async () => { const T = window.__tryline; T.debug.settings().drillSeen = []; T.practice.start('cones'); await new Promise(r => setTimeout(r, 900)); const on = i => document.getElementById(i).getBoundingClientRect().width > 0; const st = document.getElementById('stick'); let edge = false, lit = false; for (let i = 0; i < 500 && !lit; i++) { await new Promise(r => setTimeout(r, 50)); edge ||= st.classList.contains('edge'); lit = document.getElementById('now-s').classList.contains('lit'); } const r = i => document.getElementById(i).getBoundingClientRect(), n = r('now-s'), k = r('btnB'); return { demo:!!T.practice.state().demo, stick:on('stick'), a:document.getElementById('now-a').hidden && document.getElementById('now-b').hidden, edge, lit, clear:!k.width || n.bottom < k.top - 2 }; }); ok(demo.demo && demo.stick && demo.a && demo.lit && !demo.edge && demo.clear, `Watch How shows the stick and buttons whatever is in use, and a controller's Sprint on the line, not at the ring (${JSON.stringify(demo)})`);
        ok(!F.errors.length, `no page errors (${F.errors.join('; ')})`); await F.close(); }
      { // a computer: the buttons till its first key, so a mouse alone can play; and back for a mouse that presses on the pitch
        const F = await page(1280, 720, { desk:true }), m = F.P.mouse; let q = await see(F); ok(q.up === ALL && !q.dev, `a computer has them until its first key (${q.up})`); const [kx, ky] = await F.at('#btnB'); await m.move(kx, ky); await m.down(); await wait(200); q = await see(F); ok(q.held, 'and a mouse presses them'); await m.up(); await F.P.waitForFunction(() => window.__tryline.M.ball.state !== 'held', null, { timeout:10000 }).catch(() => {}); await F.ev(() => window.fresh(2)); await wait(80);   // that kick made first: on a slow machine it came after fresh(), and read as the next press's
        await F.P.keyboard.press('KeyW'); await wait(60); q = await see(F); ok(q.up === 'b-pause,now-s' && q.dev === 'dev-kb', `a key and they go (${q.up})`); await m.move(kx, ky); await m.down(); await wait(60); q = await see(F); await m.up(); ok(q.up === ALL && !q.held && q.st === 'held', `a mouse press where Kick was brings them back and kicks nothing (${q.up}; ${q.held})`); await m.down(); await wait(60); q = await see(F); await m.up(); ok(q.held, 'and the next one is on it'); await F.close(); }
      { // the review: a stick resting past half way; a controller's press as a finger holds the same button; the side edge; the caption beside the line
        const F = await page(725, 331); await plug(F); const lean = v => F.ev(v => { window.__gp.axes[0] = v; window.__gp.timestamp++; }, v), [sx, sy] = await F.at('#stick'); await lean(0); await wait(80); await lean(0.6); await wait(80); ok((await see(F)).dev === 'dev-pad', 'a stick pushed past half way is a controller in use'); await F.down(1, sx, sy); await wait(150); let q = await see(F); ok(q.up === ALL && !q.dev, `held there, it does not take the buttons away again after a touch (${q.up}; ${q.dev})`); await F.up(1); await lean(0); await wait(80); await lean(0.6); await wait(80); ok((await see(F)).dev === 'dev-pad', 'pushed afresh, it does'); await lean(0); await wait(60);
        await F.ev(() => { window.__tryline.debug.setDev('touch'); window.fresh(2); }); await wait(80); const [bx, by] = await F.at('#btnB'); await F.down(3, bx, by); await wait(120); await F.ev(() => { window.__tryline.M.stats.kicks = 0; window.__gp.buttons[3] = { pressed:true, value:1 }; window.__gp.timestamp++; }); await wait(200); q = await F.ev(() => ({ c:window.__tryline.input.bCancel, d:window.__tryline.input.bDown, ch:!!window.__tryline.M.side[0].charging })); await F.ev(() => { window.__gp.buttons[3] = { pressed:false, value:0 }; window.__gp.timestamp++; }); await F.P.waitForFunction(() => window.__tryline.M.ball.state !== 'held', null, { timeout:10000 }).catch(() => {}); const st = await F.ev(() => window.__tryline.M.ball.state); await F.up(3).catch(() => {}); ok(q.d && !q.c && q.ch && st !== 'held', `a controller's Kick as a finger holds Kick is a kick (${JSON.stringify(q)}, ${st})`);
        await F.ev(() => { window.__tryline.debug.setDev('touch'); window.fresh(2); }); await wait(80); await F.down(1, 30, 200); await F.to(1, 6, 200, 3); await wait(60); ok(await F.ev(() => window.__tryline.input.cDown && window.__tryline.input.jx < -0.9), 'a thumb that lands 30px from the left edge sprints left at it'); await F.up(1);
        ok(!F.errors.length, `no page errors (${F.errors.join('; ')})`); await F.close(); }
      for (const [w, h] of [[568, 320], [844, 390]]) { const F = await page(w, h); await plug(F); await press(F, 5); const gap = await F.ev(() => { const c = document.getElementById('md-caption'); c.textContent = 'Analyst · Australia turn defence into attack from deep inside their own half'; c.hidden = false; document.querySelector('#now-s b').textContent = 'スプリント'; const a = c.getBoundingClientRect(), b = document.getElementById('now-s').getBoundingClientRect(); c.hidden = true; return [b.left - a.right, a.left]; }); ok(gap[0] >= 3 && gap[1] >= 6, `${w}x${h}: a long caption is clear of the line, Japanese's too (${gap})`); await F.close(); }
      { // Japanese moves inside the button
        const F = await page(844, 390); const bad = await F.ev(() => { const e = document.getElementById('btnM'), s = document.getElementById('lm'), out = []; document.documentElement.lang = 'ja'; e.classList.add('two'); for (const w of ['グース\u200bステップ', 'ハンド\u200bオフ', 'ステップ']) { s.textContent = w; const q = document.createRange(); q.selectNodeContents(s); const t = q.getBoundingClientRect(), r = e.getBoundingClientRect(); if (t.left < r.left + 1 || t.right > r.right - 1 || t.height > 40) out.push(w + ' ' + t.width + 'x' + t.height); } return out; }); ok(!bad.length, `Japanese's moves stay inside Skill (${bad.join('; ')})`); await F.close(); }
    });
  } finally { await browser.close(); server.close(); }
}

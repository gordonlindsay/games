// Single-player touch lifecycle: pointer ownership and cancelled actions.
process.env.SEED ??= '11';
const {T, fire, padStub} = await import('./harness.mjs');
const D = T.debug, I = T.input, $ = id => document.getElementById(id);
let passed = 0;
const ok = (value, message) => { if (!value) throw Error(message); passed++; };
const event = (id, type, pointerId) => $(id).fire(type, {pointerId, clientX:700, clientY:300});
const key = (code, down) => T.onKey({code,repeat:false,preventDefault(){}},down);
function fresh(kind='past') {
  D.releaseTouch(); D.releaseAll(); D.setTwo(false);
  T.newMatch(0,1,{halfLen:240,diff:1,duels:'off'}); D.setMode('match'); D.stage(kind);
  for(const id of ['m-pause','m-break','m-pen','m-tut','m-practice']) $(id).hidden=true;
  return T.M;
}
function defence() {
  const m=fresh('tackle'), original=T.sides.ctrlOf(0), cover=m.players.find(p=>p.team===0&&p!==original);
  original.x=75; original.y=35; cover.x=45; cover.y=35;
  return {m,original,cover};
}
// A second finger over the same button never steals the original finger's hold.
{
  fresh(); event('btnB','pointerdown',21); event('btnB','pointerdown',22); event('btnB','pointerup',22);
  ok(I.bDown && $('btnB')._held, 'second finger release leaves the original Kick held');
  event('btnB','pointercancel',22);
  ok(I.bDown && !I.bCancel, 'second finger cancellation cannot cancel the original Kick');
  event('btnB','pointerup',21);
  ok(!I.bDown && !$('btnB')._held, 'owning finger still releases Kick');
}
// Canvas release fallback is scoped to the finger that began each action.
{
  fresh(); event('btnC','pointerdown',31); event('btnB','pointerdown',32);
  event('cv','pointerup',99);
  ok(I.cDown && I.bDown, 'unrelated pitch finger releases neither action');
  event('cv','pointercancel',99);
  ok(I.cDown && I.bDown && !I.cCancel && !I.bCancel, 'unrelated pitch cancellation leaves both actions intact');
  event('cv','pointerup',31);
  ok(!I.cDown && I.bDown, 'canvas fallback releases only the matching Sprint finger');
  event('cv','pointercancel',32);
  ok(!I.bDown && I.bCancel, 'canvas fallback cancels the matching Kick finger');
}
// Cancellation before the next simulation frame must not perform a defender switch.
for (const [id, action] of [['btnB','Switch'],['btnC','Sprint']]) {
  const {original,cover}=defence();
  ok((id==='btnB' ? T.contact.switchTarget(0) : T.contact.sprintPick(0))===cover, action+' would select the nearer defender');
  event(id,'pointerdown',41); event(id,'pointercancel',41); T.update(T.STEP);
  ok(T.sides.ctrlOf(0)===original, 'cancelled '+action+' does not change defender');
  ok(!I.bCancel && !I.cCancel, 'action cancellations are consumed once per frame');
  event(id,'pointerdown',42); T.update(T.STEP);
  ok(T.sides.ctrlOf(0)===cover, 'fresh '+action+' works after cancellation');
  event(id,'pointerup',42);
}
// Pointer ownership must not disturb the independent keyboard source bit.
{
  fresh(); key('KeyL',true); event('btnC','pointerdown',51); event('btnC','pointerup',51);
  ok(I.cDown && I.src.c===1, 'touch release leaves a keyboard Sprint hold intact');
  key('KeyL',false); ok(!I.cDown && I.src.c===0, 'keyboard source releases independently');
}
// Cancelling the touch source must not cancel a simultaneous valid keyboard action.
{
  const {cover}=defence(); key('KeyL',true);
  event('btnC','pointerdown',55); event('btnC','pointercancel',55); T.update(T.STEP);
  ok(T.sides.ctrlOf(0)===cover && I.cDown && I.src.c===1, 'touch cancel preserves a valid keyboard Sprint and defender switch');
  key('KeyL',false);
  const m=fresh(); key('KeyK',true); T.update(T.STEP);
  event('btnB','pointerdown',56); event('btnB','pointercancel',56); T.update(T.STEP);
  ok(m.side[0].charging && I.bDown && I.src.b===1, 'touch cancel preserves an ongoing keyboard Kick hold');
  key('KeyK',false); T.update(T.STEP);
  ok(m.stats.kicks===1, 'keyboard Kick releases normally after touch cancellation');
}
// Rotation clears ownership so a new finger can operate the button immediately.
{
  fresh(); event('btnB','pointerdown',61); D.phoneUpright(); D.resume();
  ok(!$('btnB')._held && $('btnB')._pointerId==null && !I.bDown, 'rotation clears the owning touch');
  event('btnB','pointerdown',62); T.update(T.STEP);
  ok(T.M.side[0].charging, 'new finger can charge Kick after rotation');
  event('btnB','pointerup',62);
}
// Losing focus may lose the old pointerup entirely. A fresh finger must still work.
{
  fresh(); event('btnB','pointerdown',101); T.update(T.STEP);
  fire('blur');
  ok(T.M.paused && !$('btnB')._held && $('btnB')._pointerId==null && !$('btnB').classList.contains('press'), 'blur clears the old button owner and pressed appearance');
  D.resume(); event('btnB','pointerdown',102); T.update(T.STEP);
  ok(T.M.side[0].charging && I.bDown && $('btnB')._pointerId===102, 'fresh Kick finger works after a lost release on blur');
  event('btnB','pointerup',101);
  ok(I.bDown && $('btnB')._pointerId===102, 'late release from before blur cannot release the new finger');
  event('btnB','pointerup',102);
}
// The same all-input reset is used on a new match or input-scheme change.
{
  fresh(); event('zone','pointerdown',111); event('btnC','pointerdown',112);
  D.setTwo(false);
  ok(I.stickId===null && !$('btnC')._held && $('btnC')._pointerId==null && !I.cDown, 'scheme reset clears stick and action pointer ownership');
  event('zone','pointerdown',113);
  ok(I.stickId===113, 'a fresh stick finger is accepted after reset');
  key('KeyL',true); ok(I.cDown && I.src.c===1, 'keyboard routing still accepts Sprint after reset');
  key('KeyL',false); event('zone','pointerup',113);
}
// A PlayStation controller, whatever order the browser hands its buttons over in (1.40; the owner on a Mac: "it thinks square is X").
{
  const NAMES = ['X','Circle','Square','Triangle','L1','R1','L2','R2','Share','Options','L3','R3','Up','Down','Left','Right'];
  const RAW = { Square:0, X:1, Circle:2, Triangle:3, L1:4, R1:5, L2:6, R2:7, Share:8, Options:9, L3:10, R3:11 }, REST = 9/7;
  const DIAL = { Up:-1, Right:-3/7, Down:1/7, Left:5/7 }, off = () => ({ pressed:false, value:0 }), on = () => ({ pressed:true, value:1 });
  const make = kind => {
    const g = { index:0, connected:true, id:kind === 'standard' ? 'DUALSHOCK 4 Wireless Controller Extended Gamepad' : 'Wireless Controller (Vendor: 054c Product: 09cc)', mapping:kind === 'standard' ? 'standard' : '', axes:kind === 'dial' ? [0,0,0,0,0,0,0,0,0,0] : [0,0,0,0], buttons:Array.from({ length:kind === 'dial' ? 14 : kind === 'dpad' ? 18 : 17 }, off) };
    const set = (name, down) => { if (kind === 'dial' && name in DIAL) g.axes[9] = down ? DIAL[name] : REST; else g.buttons[kind === 'standard' ? NAMES.indexOf(name) : name in RAW ? RAW[name] : 14 + ['Up','Down','Left','Right'].indexOf(name)] = down ? on() : off(); };
    return { g, set, poll:() => T.pollPads(), tap(name) { set(name, true); T.pollPads(); const r = [I.src.a & 4 ? 'big' : '', I.src.b & 4 ? 'small' : '', I.src.c & 4 ? 'sprint' : '', ...I.keys].filter(Boolean).join(); const paused = T.M.paused; set(name, false); T.pollPads(); if (paused) { D.resume ? D.resume() : (T.M.paused = false); } return paused ? 'pause' : r; } };
  };
  const has = t => { const m = T.M, c = m.players.find(p => p.team === t); m.phase = 'play'; m.set = m.cut = null; Object.assign(m.ball, { state:'held', carrier:c, f:null }); if (t === 0) T.sides.setCtrl(0, c); };   // whose ball: a button's job goes by it (1.41; tools/controls.mjs has the whole table)
  const REST_OF = { R1:'sprint', L2:'sprint', R2:'sprint', Share:'', L3:'', R3:'', Up:'PadUp', Down:'PadDown', Left:'PadLeft', Right:'PadRight', Options:'pause' };
  const WANT = [{ X:'big', Circle:'', Square:'big', Triangle:'small', L1:'', ...REST_OF }, { X:'small', Circle:'big', Square:'', Triangle:'', L1:'small', ...REST_OF }];   // with the ball: Pass, nothing, the longer pass, Kick, nothing. Without it: Switch, Tackle, nothing, nothing, Switch
  for (const kind of ['standard','dial','dpad']) {
    fresh(); const p = make(kind); padStub([p.g]); fire('gamepadconnected', { gamepad:p.g }); p.poll();
    ok(!I.keys.size && !I.src.a && !I.src.b && !I.src.c, `${kind}: a controller at rest presses nothing, a dial not touched yet included`);
    if (kind === 'dial') { p.g.axes[9] = REST; p.poll(); }
    for (const t of [0, 1]) for (const [name, want] of Object.entries(WANT[t])) { has(t); const got = p.tap(name); ok(got === want, `${kind}, ${t ? 'without' : 'with'} the ball: ${name} is ${want || 'nothing in play'}, not ${got || 'nothing'}`); }
    { has(0); T.contact.MOVES.run.on = true; const c = T.sides.ctrlOf(0); c.hold = 1; const ax = p.g.axes, at = kind === 'dial' ? 5 : 3; I.mv = null; ax[at] = -1; p.poll(); ok(I.mv && I.mv.y === -1 && !I.mv.x, `${kind}: the right stick flicked up asks for a move`); I.mv = null; ax[at] = -0.9; p.poll(); ok(!I.mv, `${kind}: once`); ax[at] = 0; p.poll(); ax[2] = 1; p.poll(); ok(I.mv && I.mv.x === 1, `${kind}: and again from the middle`); ax[2] = 0; I.mv = null; p.set('R3', true); p.poll(); ok(I.mv && I.mv.tap, `${kind}: pressed in, a Dummy`); p.set('R3', false); p.poll(); I.mv = null; }
    if (kind === 'dial') { p.g.axes[9] = -5/7; p.poll(); ok(I.keys.has('PadUp') && I.keys.has('PadRight') && I.keys.size === 2, 'dial: between two is both'); p.g.axes[9] = REST; p.poll(); ok(!I.keys.size, 'and let go is neither'); }
    fire('gamepaddisconnected', { gamepad:p.g }); padStub([]);
  }
  // a copy of one under no name we know, and the hints
  { fresh(); const p = make('dial'); p.g.id = 'Gamepad (Vendor: 1a34 Product: 0836)'; padStub([p.g]); fire('gamepadconnected', { gamepad:p.g }); has(0); ok(p.tap('X') === 'big' && p.tap('Triangle') === 'small', 'a copy under another name is read the same way');
    const was = D.hintsOn(0); p.tap('Share'); const mid = D.hintsOn(0); p.tap('Share'); ok(mid === !was && D.hintsOn(0) === was, 'Share turns the hints in play off, and on again');
    const h = $('ph-hint'); h.hidden = false; p.tap('Triangle'); ok(h.hidden, 'a page\'s first-time hint goes at any press'); fire('gamepaddisconnected', { gamepad:p.g }); padStub([]); }
  // another make with no mapping is not taken for one: its first two buttons and its stick, as before
  { fresh(); const p = make('dpad'); p.g.id = 'Xbox Wireless Controller (Vendor: 045e Product: 0b13)'; padStub([p.g]); fire('gamepadconnected', { gamepad:p.g }); has(0); const first = p.tap('Square'), second = p.tap('X'); ok(first === 'big' && second === 'small', `another make: its own first two buttons (${first}, ${second})`); fire('gamepaddisconnected', { gamepad:p.g }); padStub([]); }
}
console.log('Input lifecycle: '+passed+' assertions passed');

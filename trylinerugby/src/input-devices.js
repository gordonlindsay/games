/* ---------- keyboard ----------
   By e.code, so the physical positions hold on any layout. One player (and the lone keyboard seat in two player) has the
   solo map; two seats on one keyboard take a half each: Player 1 on W A S D with F G H, Player 2 on the arrows with / . ,
   (or Numpad 1 2 3). I is the runner's moves (src/running-moves.js), on the solo map alone. Ctrl, Cmd and Alt are never bound. */
const KB = {
  solo:  { m:['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], a:['KeyJ', 'Space'], b:['KeyK', 'ShiftLeft', 'ShiftRight'], c:['KeyL'], mv:['KeyI'] },
  left:  { m:['KeyW', 'KeyA', 'KeyS', 'KeyD'], a:['KeyF'], b:['KeyG'], c:['KeyH'] },
  right: { m:['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'], a:['Slash', 'Numpad1'], b:['Period', 'Numpad2'], c:['Comma', 'Numpad3'] },
};
// the seats: who sits where. Both start on the keyboard, so a keyboard-only pair has nothing to set up; a controller claims a seat with one press
const two = { on:false, lost:[], swapped:false, seats:[{ dev:'kb', half:'left', pad:null }, { dev:'kb', half:'right', pad:null }] };   // lost: the seat whose pad went, waiting to be claimed back; swapped: Swap Players has put Player 1 on the right half
function seatScheme(s) {
  if (!two.on) return s === 0 ? 'solo' : null;
  const seat = two.seats[s];
  if (seat.dev !== 'kb') return null;
  return two.seats[1 - s].dev === 'kb' ? seat.half : 'solo';   // the lone keyboard seat keeps the keys it already knows
}
const ROUTES = new Map();
function rebuildRoutes() {
  ROUTES.clear();
  for (const s of [0, 1]) { const sch = seatScheme(s); if (!sch) continue; for (const act of ['m', 'a', 'b', 'c', 'mv']) for (const code of KB[sch][act] || []) ROUTES.set(code, [s, act]); }
  for (const code of ['KeyP', 'Escape']) ROUTES.set(code, [null, 'pause']);
}
const keyRoute = code => ROUTES.get(code) || null;         // [seat, act] with act one of m a b c mv pause, or null for an unbound key
function releaseAll() {                                    // a scheme change, or the window losing focus: nothing held can stick
  releaseTouch(); // a lost pointer release must not leave a button owned by an old finger
  for (const inp of inputs) { inp.keys.clear(); inp.held.clear(); inp.src.a = inp.src.b = inp.src.c = 0; inp.aDown = inp.bDown = inp.cDown = false; inp.gest = null; inp.mv = inp.mvKey = null; }
  rebuildRoutes();
}
rebuildRoutes();
function setTwo(on) { two.on = !!on; if (!on) two.lost = []; releaseAll(); }
function lightKey(code, on) {                              // the join screen's legend: a keycap lights while its key is held (so it is also the rollover test)
  if ($('s-join').hidden) return;
  for (const el of document.querySelectorAll('#s-join [data-code="' + code + '"]')) el.classList.toggle('on', on);
}
function lightPad(seat, which, on) { for (const el of document.querySelectorAll('#s-join .seat.s' + seat + ' [data-pad="' + which + '"]')) el.classList.toggle('on', on); }
function onKey(e, down) {
  const code = e.code, r = keyRoute(code);
  if (down && typeof dayWatching === 'function' && dayWatching()) {
    if (['Enter','Space','Escape','KeyP','Tab'].includes(code)) {
      e.preventDefault?.();
      if (!e.repeat && code !== 'Tab') daySkipReplay();
    }
    return;
  }
  if (down && ['Enter','Space','Escape','KeyP'].includes(code) && dayHeld()) { e.preventDefault?.(); return; }   // the press that skipped a replay, made twice (src/ui-replay.js)
  if (down && typeof dayIntroOn === 'function' && dayIntroOn()) {
    const skip = ['Enter','Space','Escape','KeyP'].includes(code);
    if (skip || r) e.preventDefault?.();
    if (skip && !e.repeat) daySkipIntro();
    return;
  }
  if (down && halfSheetOpen()) {
    if (code === 'Escape') { e.preventDefault?.(); if (!e.repeat) halfCloseSheet(); }
    if (code === 'Tab') { setFocus(null); setDev('kb'); }
    return;
  }
  if (down && !two.on && M && M.phase === 'break' && e.target?.closest?.('#m-break, #m-talk')) return;
  if (demoOn()) { if (down) demoKeyDown(e, r); return; }   // Watch How: Escape or P skips, and nothing else reaches the slots
  if (practice && (practice.done || practice.ready) && down && code === 'Escape' && !e.repeat) { if (e.preventDefault) e.preventDefault(); practiceChoose(); return; }
  if (e.target && e.target.tagName === 'INPUT') return;    // typing a team name
  if (two.on && r && r[0] != null) lightKey(code, down);
  if (!down) {
    for (const inp of inputs) { inp.keys.delete(code); inp.held.delete(code); }
    if (r && r[1] === 'mv') runKeyUp(inputs[r[0]]);
    else if (r && r[0] != null && r[1] !== 'm') btn(inputs[r[0]], r[1], 1, false);
    return;
  }
  if (r) setDev('kb');
  if (!playing()) { if (two.on && r && !e.repeat) navKey(r, e); return; }   // one player keeps the browser's own Tab, Enter and Space on the menus
  if (M.paused && !two.on) { if (!e.repeat && r && r[1] === 'pause') { if (e.preventDefault) e.preventDefault(); resume(); } return; }   // one player: the browser's own Space and Enter on the pause card, as before
  if (r || (two.on && code === 'Quote')) { if (e.preventDefault) e.preventDefault(); }   // Quote opens Firefox's Quick Find
  if (M.paused) { if (!e.repeat && r && r[1] === 'pause') resume(); else if (two.on && r && !e.repeat) navKey(r, e); return; }
  if (two.on && (M.phase === 'menu' || M.phase === 'break')) { if (r && !e.repeat) navKey(r, e); return; }   // the penalty card and the half-time and full-time cards: the keys drive the card, as a pad's buttons do, and never reach the slots
  if (!r) return;
  const [s, act] = r;
  if (act === 'pause') { if (!e.repeat) pause(); return; }
  const inp = inputs[s];
  if (act === 'm') {
    if (e.repeat) return;                                 // keydown started on a card or during the introduction
    if (M.cut && M.cut.duel && !e.repeat && !inp.held.has(code)) { const d = KEYDIR[code]; if (d[0]) inp.flick = d[0]; }   // a step is a fresh sideways key during a duel
    if (inp.mvKey && runKeyMove(inp, code)) return;        // I and a direction: a runner's move, and the key back toward his own line steers nothing
    inp.lastKey = { code, at:performance.now() };
    inp.keys.add(code);
    return;
  }
  if (e.repeat) return;                                    // a repeat never presses
  if (act === 'mv') { runKeyDown(inp); return; }
  btn(inp, act, 1, true);
}
function navKey(r, e) {                                    // two player only: the routed keys drive the menus and cards
  const [s, act] = r;
  if (act === 'm') { const d = KEYDIR[e.code]; navMove(s, d[0], d[1]); }
  else if (act === 'a') navPress(s);
  else if (act === 'b' || act === 'pause') navBack(s, true);
  else if (act === 'c' && typeof pickShoulder === 'function') pickShoulder(s, 1);   // Sprint, a pad's shoulder on the keyboard: the team screen's next country
  if (e.preventDefault) e.preventDefault();
}
window.addEventListener('keydown', e => onKey(e, true));
window.addEventListener('keyup', e => onKey(e, false));

/* ---------- controllers ----------
   Nothing runs until the first gamepadconnected, so phones pay nothing. Pads are polled once a frame, before the step loop.
   Buttons are mapped by position (0 bottom, 1 right, 2 left, 3 top, 4-7 the shoulders and triggers, 9 Start, 11 the right stick
   pressed, 12-15 the d-pad), never by letter. In one player every pad drives slot 0; in two player a pad drives the seat it claimed. */
const PADS = new Map();                                    // by gp.index: { b:[], does, rs, stick, owner, used, std, act, navT, navDir }
let padsOn = false;
const BMAP = { big:0, small:1, left:2, top:3, l1:4, start:9, rs:11, dpad:{ 12:'PadUp', 13:'PadDown', 14:'PadLeft', 15:'PadRight' } };
const isShoulder = i => i >= 4 && i <= 7;
/* A PlayStation controller some browsers hand over as it comes, with no mapping (the owner, 27 Dec 2026, on a Mac: "it thinks square is X"): its own order is
   Square, X, Circle, Triangle, then the four shoulders, Share, Options, the two stick clicks, PS and the touchpad, and its d-pad is one dial (axis 9: -1 is up, round
   clockwise in sevenths of two, past 1 let go) or four buttons after the touchpad. Read here into the places every other controller uses. */
const PAD_SONY = [1, 2, 0, 3, 4, 5, 6, 7, 8, 9, 10, 11];    // by the usual place, where it is in a PlayStation controller's own order
// Not by name alone: a copy of one comes under any name, and most plain USB pads keep the same order (their left button first). A dozen buttons and no mapping, then, but for the makes with an order of their own
// (their maker's number, or their name, unless it names a PlayStation's too: a copy for every machine has PlayStation's order)
const padOther = id => /(^|vendor: ?)0?(45e|57e|2dc8)\b/i.test(id) || (/xbox|x-box|microsoft|nintendo|switch|joy-?con|8bitdo/i.test(id) && !/playstation|\bps ?[345]\b|dualshock|dualsense/i.test(id));
const padSony = gp => gp.mapping !== 'standard' && gp.buttons.length >= 12 && !padOther(gp.id || '');
const PAD_UP = { pressed:false, value:0 }, PAD_ON = { pressed:true, value:1 };
function padDial(gp, P, axis = 9) {                                   // the dial as [up, down, left, right]. It says 0 until it is first touched, which would be down and to the right: nothing until it has been seen let go, or straight up, which no resting dial says
  const v = gp.axes.length > axis ? gp.axes[axis] : null; if (v == null) return null;
  if (v > 1.05 || v <= -0.95) P.dial = true;
  if (!P.dial || v > 1.05 || v < -1.05) return [0, 0, 0, 0];
  const at = Math.round((v + 1)*3.5) % 8; return [at === 7 || at <= 1, at >= 3 && at <= 5, at >= 5 && at <= 7, at >= 1 && at <= 3];
}
function padButtons(gp, P) {                                // the buttons in the usual places
  if (P.map) return padMapped(gp, P);
  if (!P.sony) return gp.buttons;
  const out = PAD_SONY.map(i => gp.buttons[i] || PAD_UP), dial = padDial(gp, P), last = gp.buttons.length >= 18 ? 14 : -1;
  for (let k = 0; k < 4; k++) out.push((dial && dial[k]) || (last > 0 && padDown(gp.buttons[last + k], 12, false)) ? PAD_ON : PAD_UP);
  return out;
}
function padMapped(gp, P) {                                 // as Set Up Controller learnt it (src/pad-setup.js)
  const m = P.map, out = m.b.map(i => gp.buttons[i] || PAD_UP), d = m.d;
  let four = null;
  if (d && d.b != null) four = (d.b === 4 ? [0, 2, 3, 1] : [0, 1, 2, 3]).map(k => padDown(gp.buttons[d.b + k] || PAD_UP, 12, false));   // up, down, left, right; round the clock on a PlayStation 3's
  else if (d && d.dial != null) four = padDial(gp, P, d.dial);
  else if (d && d.hat != null) { const y = gp.axes[d.hat] || 0, x = gp.axes[d.hat - 1] || 0; four = [y < -0.5, y > 0.5, x < -0.5, x > 0.5]; }
  else if (m.sony && (gp.mapping !== 'standard' || gp.axes.length > 9)) four = padDial(gp, P) || [0, 1, 2, 3].map(k => gp.buttons.length >= 18 && padDown(gp.buttons[14 + k], 12, false));
  else four = [0, 1, 2, 3].map(k => padDown(gp.buttons[12 + k] || PAD_UP, 12, false));
  for (const on of four || [0, 0, 0, 0]) out.push(on ? PAD_ON : PAD_UP);
  return out;
}
/* What each button is for (27 Dec 2026). The owner: "L1 should be change player. Triggers are either R1 or L2 or R2 should be sprint, that's
   fine. X to be switch or pass. Circle to be tackle. And we need to think about kick. I think that should be triangle", and by pop-up "Square
   for the longer pass", with the moves on the right stick. By position, so any make of pad is the same: X is the bottom one, Circle the
   right, Square the left, Triangle the top.
   padDoes is asked once, as a button goes down, and answers which of the slot's three it presses (a the big button's, b the small one's, c
   Sprint) and what for, or null for nothing. The press keeps that answer until it is let go (padPress, padLift): a Pass whose ball is lost
   under the thumb never becomes a change of player, and a release always reaches what the press began. In a close-up X is the big button and
   Triangle the small one, Circle the big one too when the ball is theirs, and Triangle as well as X kicks at goal. The whole table is in the
   README (Controls) and tools/controls.mjs holds it. A pad with no mapping of any kind (P.std) has only its first two buttons, the big and
   the small, which do what the screen's do. */
function cutHas(c) {                                       // whose ball it is in a close-up
  if (c.duel) return c.kind === 'past' || c.kind === 'pass' ? c.own : 1 - c.own;
  return c.kind === 'goal' ? c.g.team : c.kind === 'scrum' ? c.feed : c.team;
}
function padDoes(P, seat, i) {
  if (!P.std) return i === BMAP.big ? ['a'] : i === BMAP.small ? ['b'] : null;
  if (isShoulder(i) && i !== BMAP.l1) return ['c'];
  const t = teamOfSeat(seat), c = M.cut;
  if (i > BMAP.l1 || t < 0) return null;
  if (M.tut) return i === BMAP.big || i === BMAP.small ? ['a'] : i === BMAP.top ? ['b'] : null;   // the tutorial's card: X steps it on, and Circle, which Tackle's and Block's own words ask for (28 Dec 2026). A drop goal's Triangle may be down under it
  if (c) {
    if (i === BMAP.big) return ['a'];
    if (i === BMAP.top) return c.kind === 'goal' && (c.g.type !== 'drop' || c.g.watch) ? ['a'] : ['b'];
    return i === BMAP.small && (c.after || cutHas(c) !== t || (M.kids && c.duel)) ? ['a'] : null;   // Kids: any press counts (kidsDuelAct)
  }
  if (practice && practice.space) return i === BMAP.big || i === BMAP.small ? ['a'] : i === BMAP.top ? ['b'] : null;   // a Skill Game with one button of its own: X, and Circle, which is Tackle
  if (M.phase !== 'play') return null;                     // a kick-off, a ruck: the ball is nobody's to play yet
  const ours = ourBall(t), b = M.ball;
  if (ours && !(b.state === 'held' && b.carrier === ctrlOf(t))) return i === BMAP.big && proCalling(t) ? ['a', 'pass'] : null;   // his pass is in the air; in Pro Mode a team-mate has it, and X calls for it
  if (i === BMAP.big) return ours ? ['a', 'pass'] : proPinned(t) ? ['a', 'tackle'] : ['b', 'switch'];   // Pro Mode: he is always himself, so with nobody to change to it tackles too
  if (i === BMAP.l1) return ours || proPinned(t) ? null : ['b', 'switch'];
  if (i === BMAP.small) return ours ? null : ['a', 'tackle'];
  return !ours ? null : i === BMAP.left ? ['a', 'long'] : ['b', 'kick'];
}
function padPress(P, inp, i, does, bit) {
  const [k, as] = does;
  if (k !== 'c') for (const j in P.does) if (P.does[j] === k) { delete P.does[j]; btn(inp, k, bit, false); }   // the later press has it: a pass is not held up by a thumb still on Tackle
  P.does[i] = k;
  if (k !== 'c' || !inp.cDown) btn(inp, k, bit, false);
  btn(inp, k, bit, true, as);
}
function padLift(P, inp, i, bit) {
  const k = P.does[i]; if (!k) return;
  delete P.does[i];
  if (!Object.values(P.does).includes(k)) btn(inp, k, bit, false);   // Sprint has three: held while any of them is
}
function padRight(gp, P) {                                 // the right stick as [across, down]
  const r = P.map && P.map.rs; if (r) return [(gp.axes[r.x] || 0)*r.sx, (gp.axes[r.y] || 0)*r.sy];
  return [gp.axes[2] || 0, gp.axes[P.sony && gp.mapping !== 'standard' && gp.axes.length > 5 ? 5 : 3] || 0];
}
function padFlick(P, gp, inp, live) {                      // the right stick: one flick is one move (src/running-moves.js), and it comes back to the middle before the next. Its axes are 2 and 3, or 2 and 5 on a PlayStation controller as it comes, with its triggers between
  const [x, y] = padRight(gp, P), m = hyp(x, y);
  if (m < 0.35) P.rs = false;
  if (m < 0.6 || P.rs || !P.std) return;
  P.rs = true;
  if (live && (two.on || !padTwin(gp, 16))) { setDev('pad'); runAsk(inp, { x, y }); }
}
/* Where a button is, for the words and the badges (padDots, padName): Tackle and its like on the right, a change of player at the bottom,
   the big button's other jobs at the bottom too, and the small one's at the top. word: the English word on the button. */
const PAD_RIGHT = new Set(['Tackle', 'Block', 'Pull Tag', 'Squeeze']);
function padPlace(act, word) {
  const w = String(word || '').split('##')[0];
  return act === 'a' ? (PAD_RIGHT.has(w) ? 'right' : 'bottom') : act === 'b' ? (w === 'Switch' ? 'bottom' : 'top') : act;
}
const PAD_SPOTS = ['top', 'right', 'bottom', 'left'];
const padDots = at => PAD_SPOTS.map(s => (s === at ? '<b class="on"></b>' : '<b></b>')).join('');   // the diamond, one of its four lit
const PAD_NAMES = { bottom:K_('Bottom Button'), right:K_('Right Button'), top:K_('Top Button'), left:K_('Left Button'), c:K_('Trigger##controller button'), mv:K_('Right Stick') };
const padName = (act, word) => T_(PAD_NAMES[padPlace(act, word)] || K_('Stick##joystick'));
function padOf(gp) {
  let P = PADS.get(gp.index); const sig = padSign(gp);
  if (!P) { P = { index:gp.index, b:[], does:{}, rs:true, stick:false, owner:null, used:false, dial:false, act:null, navT:0, navDir:'', waitCentre:'new' }; PADS.set(gp.index, P); }   // waitCentre: a stick counts once it has been seen at rest, so a thing with none that says -1 for ever never drags the ring about
  if (P.sig !== sig) {                                     // new here, or read another way since (28 Dec 2026: it was read once, as it was first seen, and a cable pulled could change it)
    if (P.sig !== undefined) { const s = padSeat(P); if (s != null) for (const i of Object.keys(P.does)) padLift(P, inputs[s], i, 4 << P.index); }
    const map = padKept(gp), sony = map ? !!map.sony : padSony(gp);
    Object.assign(P, { sig, map, sony, std:!!map || gp.mapping === 'standard' || sony, dial:false });
  }
  return P;
}
const padSeat = P => (two.on ? P.owner : 0);
const onMenu = () => !playing() || M.paused || M.phase === 'menu' || M.phase === 'break';
function padDown(b, i, was) {                              // triggers count as down at 0.35 and up below 0.25, so a resting trigger never flickers
  const v = b.value != null ? b.value : (b.pressed ? 1 : 0);
  return isShoulder(i) ? (was ? v >= 0.25 : v >= 0.35) : !!(b.pressed || v > 0.5);
}
function padRise(gp, P) {                                  // an unowned pad in two player: any press on 0-7 or 9 claims a seat, and nothing else reaches the game
  let rise = false; const B = padButtons(gp, P);
  for (let i = 0; i < Math.min(B.length, 10); i++) { const was = !!P.b[i], now = padDown(B[i], i, was); P.b[i] = now; if (now && !was && i !== 8) rise = true; }
  return rise;
}
/* One controller a browser lists twice (28 Dec 2026): in one player both drive the same slot, and a press made twice turned a switch on and off again.
   The same place on another one, down a moment ago or still down, is the same press. */
const PAD_TWIN = 150, padWent = [];
function padTwin(gp, i) {
  const w = padWent[i], now = performance.now(), o = w && w.index !== gp.index ? PADS.get(w.index) : null;
  if (o && (now - w.at < PAD_TWIN || o.b[i])) return true;
  padWent[i] = { index:gp.index, at:now }; return false;
}
/* A controller's ring on whatever has just come up (the owner, 28 Dec 2026: "the pop-ups are still not able to be selected by the game's controller").
   Every card and page opened with nothing lit, so the first X only lit a button, and a quick second one was held as a double tap. Now the button X
   will press is lit as it opens. What comes up by itself in play (PAD_SELF) holds an X meant for a pass, as Skip Ahead's cards do (tapSelf), and
   the stick he was running with moves nothing until it has been let go. */
const PAD_SELF = ['m-pen', 'm-break', 'm-talk'];
let padNavBy = null;                                       // the stick that moves the ring: another one's push with it is the same push
function padNavTwin(gp, m) {
  const now = performance.now(); if (m < 0.5) return false;
  if (padNavBy && padNavBy.index !== gp.index && now - padNavBy.at < PAD_TWIN) return true;
  padNavBy = { index:gp.index, at:now }; return false;
}
let padLayer = null, padRingAt = 0, padQuiet = false;       // padQuiet: a finger or the mouse was last, so no ring is put on till the controller is used again: a list he had scrolled jumped to the ring (the review)
document.addEventListener('pointerdown', () => { padQuiet = true; }, true);
function padRing() {
  if (two.on || padQuiet || lastDev !== 'pad' || !onMenu()) { padLayer = null; return; }
  const l = navLayer(); if (!l) return;
  if (l !== padLayer) {
    padLayer = l; padRingAt = 0;
    if (PAD_SELF.includes(l.id) && playing() && !tapShown.has(l)) { tapSelf(l); for (const P of PADS.values()) P.waitCentre = true; }
  }
  if (l.id === 's-teams' || l.id === 's-join' || l.id === 'm-tut') return;   // the team screen has a ring of its own
  if (focusEl && focusEl.isConnected !== false && l.contains(focusEl) && !focusEl.closest('[hidden], [inert]')) return;
  const now = performance.now(); if (now < padRingAt) return;
  padRingAt = now + 100;                                   // a page with nothing to press yet is asked again, not every frame
  const cands = navCands(l), d = DEFAULT_FOCUS[l.id], el = d && d(); if (!cands.length) return;
  const to = el && cands.includes(el) ? el : cands[0], seg = to.closest('.seg');   // a row of choices: on the one chosen, so an X too many changes nothing
  setFocus((seg && cands.find(c => seg.contains(c) && c.getAttribute('aria-pressed') === 'true')) || to);
}
let padAskAt = 0;
function pollPads() {
  if (!padsOn) {                                           // a browser may list a controller and never say it came (after a reload): asked twice a second
    const now = performance.now(); if (now < padAskAt) return; padAskAt = now + 500;
    let l = null; try { l = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) { return; }
    const gp = l && [...l].find(g => g && g.connected !== false && g.buttons && g.buttons.length); if (!gp) return;
    padConnected(gp);
  }
  let gps;
  try { gps = navigator.getGamepads ? navigator.getGamepads() : null; } catch (e) { return; }   // Chrome throws on an insecure origin
  if (!gps) return;
  const watching = typeof dayWatching === 'function' && dayWatching();
  const opening = typeof dayIntroOn === 'function' && dayIntroOn();
  if (!padSetUp() && !watching && !opening && !demoOn()) padRing();
  for (const gp of gps) {
    if (!gp || gp.connected === false) continue;
    if (padSetUp()) { padSetPoll(gp); continue; }          // Set Up Controller: every press is an answer (src/pad-setup.js)
    const P = padOf(gp), bit = 4 << gp.index, menu = onMenu();
    P.act = gp.vibrationActuator || null;
    if (two.on && P.owner == null) { if (padRise(gp, P)) twoClaim(P); continue; }
    if (demoOn()) { demoPad(gp, P); continue; }            // Watch How: Start skips, and nothing else reaches the slots
    const seat = padSeat(P), inp = inputs[seat], join = two.on && !$('s-join').hidden;
    if (P.held) { P.held = false; P.b = [...padButtons(gp, P)].map((b, i) => padDown(b, i, false)); P.rs = true; P.waitCentre = 'new'; P.first = null; continue; }   // Set Up Controller just closed: what is down now was its
    const B = padButtons(gp, P), n = P.std ? Math.min(B.length, 16) : Math.min(B.length, 2);   // a pad with no standard mapping: axes 0/1 and buttons 0/1 only, best effort
    for (let i = 0; i < n; i++) {
      const was = !!P.b[i], now = padDown(B[i], i, was);
      if (now === was) continue;
      P.b[i] = now;
      if (now && !two.on && padTwin(gp, i)) continue;
      const hint = now && menu && (i === BMAP.big || i === BMAP.small) && $('ph-hint') && $('ph-hint').hidden === false;
      if (now) { setDev('pad'); padQuiet = false; if (playing()) P.used = true; if (typeof phShut === 'function') phShut(); }   // a page's first-time hint goes at any press, as at a tap or a key (the owner, 27 Dec 2026: "I was unable to select them with the controller")
      if (hint) continue;                                  // X or Circle with that hint up is for the hint: Circle left the page too, and the words never came back (28 Dec 2026)
      // on a menu or a card a rise navigates, and a release still reaches the slot: a button let go there can't stay held into play
      if (now && watching) {
        if (i === BMAP.big || i === BMAP.small || i === BMAP.start) daySkipReplay();
        continue;
      }
      if (now && (i === BMAP.big || i === BMAP.small || i === BMAP.start) && dayHeld()) continue;   // the press that skipped a replay, made twice
      if (now && opening) {
        if (i === BMAP.big || i === BMAP.small || i === BMAP.start) daySkipIntro();
        continue;                                         // ignore simultaneous buttons on both pads even on the skip frame
      }
      if (!now) padLift(P, inp, i, bit);
      else if (!menu && i <= BMAP.l1 && typeof S3 !== 'undefined' && S3.ruck) { if (S3.ruck.t > 0.35) S3.ruck.press = true; }   // a scene in play: any button skips it, as any touch does, and is nothing else
      else if (!menu) { const does = padDoes(P, seat, i); if (does) padPress(P, inp, i, does, bit); else if (i === BMAP.rs && P.std) runAsk(inp, null); }   // the right stick pressed in: a Dummy
      if (i === BMAP.big) { if (now && menu) navPress(seat); }
      else if (i === BMAP.small) { if (now && menu) { if (M && M.paused && !(practice && (practice.done || practice.ready))) resume(); else navBack(seat); } }
      else if (isShoulder(i)) { if (now && menu && typeof pickShoulder === 'function') pickShoulder(seat, i % 2 ? 1 : -1); }   // on the team screen a shoulder jumps a country: the left ones back, the right ones on
      else if (i === BMAP.start) { if (now) padStart(); }
      else if (i === 8) { if (now && playing() && typeof setHints === 'function') setHints(seat, !hintsOn(seat)); }   // Share: the hints in play off, and on again; their tick is for a finger or a mouse
      else if (i === 2 || i === 3) { if (now && menu) { if (typeof hkPadInfo === 'function' && hkPadInfo()) { /* the match-day sheet: the player sheet */ } else if (typeof pickLift === 'function') pickLift(seat); } }   // X or Y on the team screen: the ring off a card onto its side's buttons, and back; on Head Coach's match-day sheet, the player sheet of the one under the ring (src/ui-coach.js)
      else if (BMAP.dpad[i]) {
        const code = BMAP.dpad[i], d = KEYDIR[code];
        if (!now) { inp.keys.delete(code); inp.held.delete(code); }
        else if (menu) navMove(seat, d[0], d[1]);
        else { if (M.cut && M.cut.duel && !inp.held.has(code)) { if (d[0]) inp.flick = d[0]; } inp.keys.add(code); }
      }
      if (join) { if (i === BMAP.big) lightPad(seat, 'big', now); else if (i === BMAP.small) lightPad(seat, 'right', now); else if (i === BMAP.top) lightPad(seat, 'small', now); else if (isShoulder(i) && i !== BMAP.l1) lightPad(seat, 'sh', now); }
    }
    padFlick(P, gp, inp, !menu && !watching && !opening);
    if (join && P.rs !== !!P.rsLit) { P.rsLit = P.rs; lightPad(seat, 'rs', P.rs); }
    // the left stick: a 0.20 radial dead zone, rescaled to 0..1; a latched stick writes nothing until it is back inside 0.25
    const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0, m = hyp(ax, ay);
    if (!P.first) P.first = [ax, ay];
    if (watching || opening || P.waitCentre) {
      if (m < 0.20 || (P.waitCentre === 'new' && hyp(ax - P.first[0], ay - P.first[1]) > 0.5)) P.waitCentre = false; else P.waitCentre ||= true;   // a worn stick that never rests under 0.20 is let in once it has plainly moved
      if (inp.padStick && P.stick) { inp.jx = inp.jy = 0; inp.padStick = P.stick = false; }
      continue;
    }
    if (inp.latch && m < 0.25) inp.latch = false;
    if (m < 0.4) P.far = false;
    if (m >= 0.20 && !inp.latch) { const k = Math.min(1, (m - 0.20)/0.80)/m; inp.jx = ax*k; inp.jy = ay*k; inp.padStick = true; P.stick = true; if (m >= 0.5 && !P.far) { P.far = true; setDev('pad'); } }   // as it passes half way, never again while it is held there: a stick that rests off centre took the screen's buttons away as often as a finger brought them back
    else if (m < 0.20 && P.stick) { P.stick = false; if (inp.padStick) { inp.jx = inp.jy = 0; inp.padStick = false; } }   // zeroed once, and only if the stick was the last writer
    if (join && (m >= 0.5) !== !!P.stickLit) { P.stickLit = m >= 0.5; lightPad(seat, 'stick', P.stickLit); }
    if (m >= 0.20 || P.b.some(Boolean)) offlineInput();    // a button held or the stick off centre is input on every poll, so no update applies on the home mid-press and the quiet starts at the release (offline-client.js)
    if (menu && !watching && (two.on || !padNavTwin(gp, m))) padNav(P, seat, ax, ay, m);
  }
  if (padSetUp()) padSetFrame();
}
function padNav(P, seat, ax, ay, m) {                      // the stick on a menu: a move, then repeats after 400ms and every 150ms while held
  const dir = m < 0.5 ? '' : Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'r' : 'l') : (ay > 0 ? 'd' : 'u');
  if (!dir) { P.navDir = ''; return; }
  const now = performance.now();
  if (dir !== P.navDir) { P.navDir = dir; P.navT = now + 400; }
  else if (now < P.navT) return;
  else P.navT = now + 150;
  setDev('pad'); padQuiet = false; if (typeof phShut === 'function') phShut();
  navMove(seat, dir === 'r' ? 1 : dir === 'l' ? -1 : 0, dir === 'd' ? 1 : dir === 'u' ? -1 : 0);
}
function padStart() {
  if (halfSheetOpen()) { halfCloseSheet(); return; }
  if (demoOn()) { demoSkip(); return; }
  if (practice && (practice.done || practice.ready)) return;                                      // Start: pause and resume, and Second Half on the break card
  if (!playing()) { const l = navLayer(); if (l && l.id === 's-coach-watch' && typeof hwEscape === 'function') hwEscape(); return; }   // Watch: Options pauses it and plays on, as Circle does
  if (M.paused) resume();
  else if (M.phase === 'break') { const go = $('br-go'); if ($('m-talk').hidden && !$('m-break').hidden && go.click) go.click(); }   // never past a team talk over the card
  else if (M.phase !== 'menu') pause();
}
function twoClaim(P) {                                     // an unowned pad's first press. Once a seat has lost its pad (two.lost) the press takes that seat back, in any phase; otherwise only the join screen seats a pad: seat 0 if it isn't on one, else seat 1, else nothing (a third pad)
  let s = null;
  if (two.lost.length) { s = two.lost.shift(); if (two.lost.length) seatLost(two.lost[0]); else seatFound(); }   // the seats that lost their pads, in the order they went
  else if (!$('s-join').hidden) s = two.seats[0].dev !== 'pad' ? 0 : two.seats[1].dev !== 'pad' ? 1 : null;
  if (s == null) return;
  const old = two.seats[s].pad != null ? PADS.get(two.seats[s].pad) : null; if (old) old.owner = null;
  two.seats[s] = { dev:'pad', half:two.seats[s].half, pad:P.index }; P.owner = s;
  releaseAll(); seatsChanged();
}
function twoRelease(s) {                                   // back to the keyboard. With both seats on it the halves go by seat, Player 1 on the left (the other way round after Swap Players), whatever a solo spell left stored; a lone keyboard seat keeps its own side
  const o = two.seats[1 - s], left = two.swapped ? 1 : 0, half = s === left ? 'left' : 'right';
  const P = two.seats[s].pad != null ? PADS.get(two.seats[s].pad) : null; if (P) P.owner = null;
  two.seats[s] = { dev:'kb', half, pad:null };
  if (o.dev === 'kb') o.half = half === 'left' ? 'right' : 'left';
  releaseAll(); seatsChanged();
}
function twoSwap() { two.seats.reverse(); two.swapped = !two.swapped; for (const P of PADS.values()) if (P.owner != null) P.owner = 1 - P.owner; releaseAll(); seatsChanged(); }
function resetSeats() { two.seats = [{ dev:'kb', half:'left', pad:null }, { dev:'kb', half:'right', pad:null }]; two.lost = []; two.swapped = false; for (const P of PADS.values()) P.owner = null; }   // a fresh visit to the join screen: the halves in order, every pad back to Press Any Button
function padGone(index) {
  const P = PADS.get(index); if (!P) return;
  const seat = padSeat(P), bit = 4 << index;
  if (seat != null) {
    const inp = inputs[seat];
    for (const k of ['a', 'b', 'c']) btn(inp, k, bit, false);
    if (P.stick && inp.padStick) { inp.jx = inp.jy = 0; inp.padStick = false; }
    for (const code of Object.values(BMAP.dpad)) { inp.keys.delete(code); inp.held.delete(code); }
  }
  PADS.delete(index);
  setDesk();                                               // body.desk follows the pads actually connected: How to Play's desk-only rows and the in-play key or button hints (no Two Player button on the home since 2026-11-09)
  if (two.on && P.owner != null) { if (!two.lost.includes(P.owner)) two.lost.push(P.owner); twoRelease(P.owner); if (playing()) { pause(); seatLost(two.lost[0]); } }   // the seat falls back to the keyboard and is held for the next pad press, on the pause card, the half-time card or in play
  else { if (lastDev === 'pad' && !PADS.size) setDev('touch'); if (P.used && playing()) pause(); }   // the buttons on the screen are back under the pause card. One player: a pad that was never used this match (one that slept over half time) can't interrupt
}
function seatLost(s) { for (const id of ['pz-seat', 'br-seat']) { const el = $(id); if (el) { el.textContent = T_('Player {0}', s + 1) + ' · ' + T_('Press Any Button'); el.hidden = false; el.classList.toggle('s1', s === 1); } } }   // on the pause card and the half-time card alike
function seatFound() { for (const id of ['pz-seat', 'br-seat']) { const el = $(id); if (el) el.hidden = true; } }
function padConnected(gp) {
  padsOn = true;
  if (gp) padOf(gp);
  setDesk();
}
window.addEventListener('gamepadconnected', e => padConnected(e.gamepad));
window.addEventListener('gamepaddisconnected', e => padGone(e.gamepad.index));
function rumble(seat, ms) {                                // Chrome and Edge only; feature-checked, so anywhere else it is a no-op
  if (!padsOn || seat == null) return;
  for (const P of PADS.values()) {
    if (padSeat(P) !== seat || !P.act || !P.act.playEffect) continue;
    try { P.act.playEffect('dual-rumble', { duration:ms, strongMagnitude:0.6, weakMagnitude:0.3 }); } catch (e) { /* unsupported */ }
  }
}

/* ---------- menus and cards from a controller ----------
   A chalk ring (.padfocus) on the current button, moved spatially; the real DOM focus never moves, so a native Enter can't
   double-fire. In one player the keyboard keeps its native Tab, Enter and Space, so nothing changes for today's keyboard players. */
let focusEl = null;
const navLog = [];                                         // the tools read who tried to navigate and whether the layer was his: [fn, seat, owned]
const logNav = (fn, seat) => { navLog.push([fn, seat, navOwner(seat)]); if (navLog.length > 40) navLog.shift(); };
function navLayer() {                                      // the top layer: the pause card over anything (it can sit over the penalty card), then an open card, then the visible screen
  const pg = $('m-gate'); if (pg && !pg.hidden) return pg;   // the grown-up check (kids.js) sits over everything, another card included
  const mn = $('m-minis'); if (mn && !mn.hidden) return mn;   // then Leave Minis? (kids.js), over any card it was asked from
  const rm = $('m-remove'); if (rm && !rm.hidden) return rm;   // Remove {0}? (src/ui-players.js), over Who's Playing?
  const pz = $('m-pause'); if (pz && !pz.hidden) return pz;
  if (typeof ptUp === 'boolean' && ptUp) return $('m-tac');   // Tactics on it, over the penalty card too (src/ui-coach-tactics.js)
  for (const m of document.querySelectorAll('.modal')) if (!m.hidden) return m;
  for (const s of document.querySelectorAll('.screen')) if (!s.hidden) return s;
  return null;
}
function navCands(layer) {
  const out = [];
  for (const el of layer.querySelectorAll('.btn, .team, .seg button, .sw, .ck-tile, .step, summary, .app-action, .fl-r, .my-box[role="button"], .hq-row, .hq-find, .hq-tick, .hz-pl, .hz-lead, .hz-who, .hr-player, .hy-player, .wk-price, .cb-tile, .lg-rung, .hc-tick, .hw-range, .tc-set button, [data-scroll], .pad-field, .book button')) {   // [data-scroll]: a list that scrolls in its own box (club mode's table and its page's lists), so a controller can land on it and scroll it; .pad-field: a name field (Create Team's, Create Your Own Club's), which A opens for typing   // Head Coach's men (src/ui-coach.js): Squad Day's rows and tick boxes, the match-day sheet's players, leaders and the tray's two names, the player of the match and the close season's names, so a man's sheet opens with a controller too; .fl-r: the team screen's Filter's rows; the home's My Team box, one button (src/ui-menus.js); .ck-tile: Your Look's portraits, locks and faces (src/ui-career.js)
    if (el.disabled || el.hidden || el.getAttribute('aria-disabled') === 'true' || (el.closest && el.closest('[hidden], [inert]'))) continue;
    const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (el !== focusEl && el.hasAttribute && el.hasAttribute('data-scroll') && !navScrolls(el) && r.top >= 0 && r.bottom <= (typeof innerHeight === "number" ? innerHeight : Infinity)) continue;   // a short list all in view: nothing to scroll or bring into view, so never a stop, but where the ring is already: brought into view by it, the list was dropped and Down went back to the top (26 Dec 2026)
    out.push(el);
  }
  for (const el of out.filter(e => e.hasAttribute && e.hasAttribute('data-scroll'))) if (out.some(c => c !== el && el.contains(c))) out.splice(out.indexOf(el), 1);   // a list with stops of its own is none itself: the ring went from its fifth player to the list, and out past the rest (28 Dec 2026)
  if (layer.id === 'm-filter' && layer.classList && layer.classList.contains('fl-embed')) for (const id of ['t-sback', 't-skip']) { const b = $(id); if (b && !b.hidden && b.getBoundingClientRect().width) out.push(b); }   // the setup's Club holds its Filter in the step: the step's Back and Skip are in reach (src/ui-menus.js)
  return out;
}
/* A list that scrolls ([data-scroll]: club mode's table, its results and its page's lists): Up and Down scroll it while it has room that way,
   in its own box, or, a list taller than the window, its screen, until its end is in view; then the ring moves on as usual. The keyboard's
   Tab reaches it (tabindex), and the browser's own arrows, Page Down and End scroll it. */
const navScrolls = el => el.scrollHeight > el.clientHeight + 1;
function navScroll(el, dy) {
  if (!dy || !el || !el.hasAttribute || !el.hasAttribute('data-scroll')) return false;
  const step = h => Math.max(24, Math.round(h*0.6));
  if (navScrolls(el)) {
    const room = dy > 0 ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop;
    if (room > 1) { el.scrollTop += Math.sign(dy)*Math.min(room, step(el.clientHeight)); return true; }
  }
  const r = el.getBoundingClientRect(), H = innerHeight, past = dy > 0 ? r.bottom - H : -r.top;
  if (past <= 1) return false;
  return navPage(el, Math.sign(dy)*Math.min(past, step(H)));
}
/* The page el stands in, scrolled by so much. Past the last stop that way it is what a press does, so what lies under it (a championship's first
   round, under its own stats line, with Start Fresh gone from the foot: 26 Dec 2026) can still be read, and a title over the first one. */
function navPage(el, by) {
  let p = el.parentElement;
  while (p && !(navScrolls(p) && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement;
  if (!p) return false;
  const was = p.scrollTop; p.scrollTop += by;
  return p.scrollTop !== was;
}
/* Up or Down never passes over a list on the way: the nearest list that way, nearer than the ring's next stop, is the stop (a list wide
   and below a Back in the corner sits outside the ring's 60 degrees). */
function navListBetween(cands, el, dy, best) {
  if (!dy || !el) return best;
  const over = c => { const q = c.getBoundingClientRect(), e = el.getBoundingClientRect(); return Math.min(q.right, e.right) > Math.max(q.left, e.left); };
  const cy = r => r.top + r.height/2, y0 = cy(el.getBoundingClientRect()), lim = best ? (cy(best.getBoundingClientRect()) - y0)*dy : Infinity;
  let pick = best, at = lim;
  for (const c of cands) {
    if (c === el || !c.hasAttribute || !c.hasAttribute('data-scroll')) continue;
    if (best && over(best) && !over(c)) continue;          // beside the way, never on it: the Locker's tabs run down past the list on their right
    const a = (cy(c.getBoundingClientRect()) - y0)*dy;
    if (a > 0 && a < at) { at = a; pick = c; }
  }
  return pick;
}
function setFocus(el) {
  if (focusEl && focusEl !== el) focusEl.classList.remove('padfocus');
  focusEl = el || null;
  if (focusEl) {
    focusEl.classList.add('padfocus');
    if (focusEl.scrollIntoView) focusEl.scrollIntoView({ block:'nearest' });
  }
  if (typeof pickHint === 'function') pickHint();          // the team screen's hint for the lift follows the ring (src/ui-menus.js)
}
const DEFAULT_FOCUS = { 's-home':() => $('b-quickgame'), 's-hub':() => ['hub-play', 'hub-euro', 'hub-new'].map(id => $(id)).find(e => e && e.isConnected !== false) || $('hub-back'), 's-join':() => $('j-go'), 'm-pen':() => ($('p-goal').disabled ? $('p-touch') : $('p-goal')), 'm-break':() => $('br-go'), 'm-pause':() => $('pz-resume') };
let navOnly = null;                                        // two player: the one seat that may act on the top layer (the team pick, the penalty card), or null for either
function navOwner(seat) { return (M && M.paused) || navOnly == null || seat == null || seat === navOnly; }   // the pause card is anyone's, whatever card it covers
function navSide(seat) {                                   // the one button a restricted seat may still press: none since the team screen gave each seat its own side (2026-11-11)
  return null;
}
/* The nearest of cands from el in the direction (dx, dy): within 60 degrees of it, by the distance along it plus twice the sideways offset.
   Left and Right take the next one on the same row first (Skip to Full Time to Quit Match, never up to the camera row, which sits nearer).
   The ring's move, and the home's arrow keys (src/ui-menus.js). */
function navNearest(cands, el, dx, dy) {
  const r0 = el.getBoundingClientRect(), cx = r0.left + r0.width/2, cy = r0.top + r0.height/2;
  let best = null, bs = 1e9;
  for (const c of cands) {
    if (c === el) continue;
    const r = c.getBoundingClientRect(), ex = r.left + r.width/2 - cx, ey = r.top + r.height/2 - cy;
    const along = ex*dx + ey*dy, side = Math.abs(ex*dy - ey*dx);
    if (along <= 0 || side > along*1.732) continue;
    const s = along + 2*side - (dx && side < Math.min(r0.height, r.height)/2 ? 1e6 : 0);  // the same row: its middle inside this one's half height, so the nearest on it comes first
    if (s < bs) { bs = s; best = c; }
  }
  return best;
}
/* A control with nothing within 60 degrees of straight up or down goes to the nearest one it lies over that way, the one it overlaps most
   on a tie (the review of 22 Dec 2026, Head Coach's match-day sheet: at 844x390 Down stopped on the bench cards over the wide Play and
   over the line between Play and Watch; every screen since 26 Dec). */
function navOver(cands, el, dy) {
  const r0 = el.getBoundingClientRect();
  let best = null, bs = 1e9;
  for (const c of cands) {
    if (c === el) continue;
    const r = c.getBoundingClientRect(), gap = dy > 0 ? r.top - r0.bottom : r0.top - r.bottom, over = Math.min(r.right, r0.right) - Math.max(r.left, r0.left);
    if (gap < -1 || over <= 0) continue;
    const s = Math.round(Math.max(0, gap))*1e4 - over;
    if (s < bs) { bs = s; best = c; }
  }
  return best;
}
/* A page in one column whose controls stand left and right of each other (a championship's: a round's stats line, then Start Fresh on the right): the next one down it, or up it, wherever it stands. */
function navPast(cands, el, dy) {
  const r0 = el.getBoundingClientRect(), gap = c => { const r = c.getBoundingClientRect(); return dy > 0 ? r.top - r0.bottom : r0.top - r.bottom; };
  return cands.filter(c => c !== el && gap(c) >= -1).sort((a, b) => gap(a) - gap(b))[0] || null;
}
/* Your Look's tabs, Hair Style | Hair Colour | Skin (src/ui-career.js): Left and Right step along them, a controller's and the arrow keys alike. The
   nearest that way would often be a portrait in the grid under them, which sits nearer a wide tab's side than the next tab's middle does. */
function navTabStep(el, dx, dy) {
  if (dy || !dx || !el || typeof el.closest !== 'function' || el.getAttribute('role') !== 'tab' || !el.closest('#ck-tabs')) return null;
  const tabs = [...el.closest('#ck-tabs').querySelectorAll('[role="tab"]')];
  return tabs[tabs.indexOf(el) + dx] || null;
}
function navMove(seat, dx, dy) {                           // the nearest candidate within 60 degrees of the direction: the distance along it plus twice the sideways offset
  logNav('move', seat);
  if (!navOwner(seat)) return null;
  const layer = navLayer(); if (!layer) return null;
  if (layer.id === 's-teams' && typeof pickNav === 'function' && pickNav(seat, dx, dy)) return focusEl;   // the team screen: a side's team and group (src/ui-menus.js)
  const cands = navCands(layer); if (!cands.length) return null;
  if (!focusEl || !cands.includes(focusEl)) { const d = DEFAULT_FOCUS[layer.id], el = d && d(); setFocus(el && cands.includes(el) ? el : cands[0]); return focusEl; }   // the first press puts the ring on the default button
  if (!dx && !dy) return focusEl;
  if (navScroll(focusEl, dy)) return focusEl;              // a list in its own box: scrolled while it has room that way
  // The pause card's rows, top to bottom (two players' Hints are a row of their own): Up and Down go to the next one's camera in use, or its first button, Left and Right along the row and no further.
  if (layer.id === 'm-pause' && !layer.classList.contains('cam-preview')) {
    const cams = $('pz-cam').querySelectorAll ? [...$('pz-cam').querySelectorAll('button')] : [], hints = [$('pz-h0'), $('pz-h1')], audio = [$('pz-sound'), $('pz-commentary')], rows = [[$('pz-resume')], [$('pz-tac'), $('pz-skip')], ...(cands.includes($('pz-h1')) ? [audio, hints] : [[...audio, ...hints]]), cams, [$('pz-quit')]].map(r => r.filter(b => cands.includes(b))).filter(r => r.length);
    const at = rows.findIndex(r => r.includes(focusEl)), next = at < 0 || !dy ? null : rows[at + dy];
    if (at >= 0 && dx) { const to = rows[at][rows[at].indexOf(focusEl) + dx]; if (to) setFocus(to); return focusEl; }
    if (next) { const to = next.find(b => cams.includes(b) && b.getAttribute('aria-pressed') === 'true') || next[0]; setFocus(to); return to; }
    if (at >= 0) return focusEl;
  }
  if (layer.id === 'm-break' && dy) {
    const to = dy < 0 && focusEl.id === 'br-go' ? $('br-replay') :
      dy > 0 && (focusEl.id === 'br-replay' || focusEl.id?.startsWith('br-reel-')) ? $('br-go') : null;
    if (to && cands.includes(to)) { setFocus(to); return to; }
  }
  if (layer.id === 's-home' && typeof homeNavTo === 'function') { const to = homeNavTo(focusEl, dx, dy, cands); if (to !== undefined) { if (to) setFocus(to); return to; } }   // the home's boxes (src/ui-menus.js)
  if (layer.id === 'm-import' && typeof importNav === 'function') { const to = importNav(focusEl, dx, dy); if (to && cands.includes(to)) { setFocus(to); return to; } }   // Add Your Team's link step: Paste and Import (src/import.js)
  if (layer.id === 'm-filter' && typeof pickFilterNav === 'function') { const to = pickFilterNav(focusEl, dx, dy); if (to !== undefined) { if (to) setFocus(to); return to; } }   // the team screen's Filter: its rows and columns, the field passed over (src/ui-menus.js)
  if (layer.id === 's-coach-watch' && typeof hwNav === 'function') { const to = hwNav(focusEl, dx, dy); if (to) return to; }   // Watch's Decisions slider (src/ui-coach-watch.js)
  if (typeof mnNav === 'function' && MN_ALL.includes(layer.id)) { const to = mnNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // Manage's bar (src/ui-manage-nav.js)
  if (layer.id === 's-coach-sheet' && typeof hzNav === 'function' && focusEl.closest && !focusEl.closest('[hidden]')) { const to = hzNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // the match-day sheet: the pitch, and the panel's list beside it (src/ui-coach.js)
  if (layer.id === 's-coach-squad' && typeof hqNav === 'function') { const to = hqNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // the squad's panel (src/ui-squad.js)
  if (layer.id === 's-club-works' && typeof wkNav === 'function') { const to = wkNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // staff and the ground, the same way (src/ui-club-works.js)
  if ((layer.id === 's-club' || layer.id === 's-coach-close') && typeof clubDeskNav === 'function') { const to = clubDeskNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // the club's tiles (src/ui-club.js)
  if (layer.id === 's-club-leagues' && typeof lgNav === 'function') { const to = lgNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // Leagues: the ladder, and the table across from it (src/ui-club-leagues.js)
  if (layer.id === 's-club-sponsors' && typeof spNav === 'function') { const to = spNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // the sponsors, the same way (src/ui-club-sponsors.js)
  if (layer.id === 's-club-train' && typeof tnNav === 'function') { const to = tnNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // training: the six, or the squad, and what is beside them (src/ui-club-train.js)
  if (layer.id === 's-club-deals' && typeof cdNav === 'function') { const to = cdNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // contracts, the same way (src/ui-club-deals.js)
  if (layer.id === 's-club-market' && typeof mkNav === 'function') { const to = mkNav(focusEl, dx, dy, cands); if (to) { setFocus(to); return to; } }   // the transfer market: a row across to Sign, and back (src/ui-club-market.js)
  { const to = navTabStep(focusEl, dx, dy); if (to && cands.includes(to)) { setFocus(to); return to; } }   // along Your Look's tabs
  const skip = layer.id === 's-teams' && typeof pickSkip === 'function' ? pickSkip : null;   // the team screen: a ring lifted off a card passes over the cards (src/ui-menus.js)
  let best = layer.id === 's-setup' || layer.id === 's-profile' ? profileNav(cands, focusEl, dx, dy) : navNearest(skip ? cands.filter(el => !skip(el)) : cands, focusEl, dx, dy);   // the profile's screens: the nearest that way, or anywhere on that side (src/profile.js)
  if (dy < 0 && !dx && layer.id === 's-coach-close' && focusEl.id === 'hy-go') best = navOver(cands, focusEl, dy) || best;   // the close season: Up from the wide Start Season is what is right over it (a club's Market and Contracts), never past it to the academy
  if (dy && !dx && layer.id === 's-hub') best = navOver(cands, focusEl, dy) || best || navPast(cands, focusEl, dy);   // a championship: from Back, in the corner, Down is Play Match under it. It was past 60 degrees, so the ring went on to Start Fresh (the review of 26 Dec 2026)
  if (dy && !dx && layer.id === 'm-interview') best = navOver(cands, focusEl, dy) || best;   // an interview: from No Comment, in the corner, Down is the first answer under it, never the second (over 60 degrees off, on the short phones)
  if (!best && dy && !dx) best = navOver(skip ? cands.filter(el => !skip(el)) : cands, focusEl, dy);   // Up and Down never stop short of what is right there but over 60 degrees off, on any screen: the wide Play under the sheet's cards, Cancel under Make Room's last row, a Back in the corner over a wide list (26 Dec 2026)
  if (!best && dy && !dx && typeof MN_ALL !== 'undefined' && MN_ALL.includes(layer.id)) best = navPast(cands, focusEl, dy) || (dy < 0 && !focusEl.closest('nav.mbar') && cands.find(c => c.matches('.mb-tab[aria-current]'))) || null;   // Manage: up from anywhere on a page to its bar, and down from a tab with nothing right under it
  if (best && typeof best.closest === 'function' && best.getAttribute('role') === 'tab') {   // into a tablist from outside it (the home's bar): on its chosen tab, as Tab lands, never the nearest one
    const list = best.closest('[role="tablist"]'), sel = list && !list.contains(focusEl) && list.querySelector('[role="tab"][aria-selected="true"]');
    if (sel && cands.includes(sel)) best = sel;
  }
  { const bar = best && best.closest && best.closest('.mb-tab, .mb-cog') && best.closest('nav.mbar'), sel = bar && !bar.contains(focusEl) && bar.querySelector('.mb-tab[aria-current]'); if (sel && cands.includes(sel)) best = sel; }   // Manage's tabs the same way: on the one you are in
  if (best && dy && typeof best.closest === 'function' && best.closest('#bd-design')) {   // Create Team's Design strip from above or below: on the design chosen, never the nearest
    const strip = best.closest('#bd-design'), sel = !strip.contains(focusEl) && strip.querySelector('[aria-pressed="true"]');
    if (sel && cands.includes(sel)) best = sel;
  }
  if (!dx) best = navListBetween(cands, focusEl, dy, best);
  if (best) setFocus(best);
  else if (dy && !dx && navPage(focusEl, dy*Math.round(innerHeight*0.6))) return focusEl;
  return best;
}
let navPressing = false;                                   // a controller's press is clicking: careerTapEarly (src/career-life.js) holds one that comes too soon
function navClick(el) { navPressing = true; try { el.click(); } finally { navPressing = false; } }
function navPress(seat) {
  logNav('press', seat);
  if (!navOwner(seat)) { const el = navSide(seat); if (el && el.click) { navClick(el); return true; } return false; }
  const layer = navLayer(); if (!layer) return false;
  if (layer.id === 's-teams' && typeof pickPress === 'function' && pickPress(seat)) return true;   // 2 Players: each seat sets its own side, then Kick Off
  if (!focusEl || !navCands(layer).includes(focusEl)) { if (typeof tapRing === 'function') tapRing(layer); navMove(seat, 0, 0); return false; }   // the ring put on: a press all the same, held in a mash (src/career-life.js)
  if (focusEl.classList && focusEl.classList.contains('pad-field')) { if (focusEl.focus) focusEl.focus(); return true; }   // a name field: A puts the caret in it (the phone's keyboard comes up), as a tap does; the review of Club 2: a controller alone could not name a club
  if (focusEl.click) navClick(focusEl);
  return true;
}
function navBack(seat, key) {                             // key: Escape from the keyboard, never held (careerTapEarly); a controller's B and Android's Back are presses, as A is
  if (demoOn()) { demoSkip(); return true; }
  if (practice && (practice.done || practice.ready)) { practiceChoose(); return true; }
  logNav('back', seat);
  const layer = navLayer();
  if (!navOwner(seat) && !(layer && layer.id === 'm-filter')) return false;   // the team screen's Filter: either seat's B closes it, though only its side's seat drives it (src/ui-menus.js)
  if (!layer) return false;
  if (layer.id === 's-teams' && typeof pickBack === 'function' && pickBack(seat)) return true;   // 2 Players: B frees the seat's own side first
  if (layer.id === 's-coach-squad' && typeof hqShut === 'function' && hqShut()) return true;   // the squad: a player's panel first (src/ui-squad.js)
  if (layer.id === 's-coach-sheet' && typeof hzCancel === 'function' && hzCancel()) return true;   // Head Coach's match-day sheet: B puts down what is picked up first (src/ui-coach.js)
  if (layer.id === 'm-big') { clubBigBack(); return true; }   // a big game's card: the Club page under it (src/ui-club-news.js)
  for (const el of layer.querySelectorAll('[data-back]')) if (!el.hidden && !(el.closest && el.closest('[hidden]'))) { if (el.click) { if (key) el.click(); else navClick(el); } return true; }
  return false;
}

/* ---------- housekeeping ---------- */
document.addEventListener('pointerdown', () => ac(), true);   // a controller press is not a user activation, so it can't start sound; any key or click can
document.addEventListener('keydown', () => ac(), true);
window.addEventListener('blur', () => { releaseAll(); pause(); });   // a run can't stick after Cmd-Tab
const deskQuery = (() => { try { return matchMedia('(hover: hover) and (pointer: fine)'); } catch (e) { return null; } })();   // the primary pointer, on purpose: any-* would put the button on hybrid tablets
function setDesk() { const b = document.body; if (b) b.classList.toggle('desk', PADS.size > 0 || !!(deskQuery && deskQuery.matches)); }   // a computer, or a controller connected right now: a phone that had a pad goes back to its own layout when it is unplugged
const isDesk = () => !!(document.body && document.body.classList.contains('desk'));
if (deskQuery) { if (deskQuery.addEventListener) deskQuery.addEventListener('change', setDesk); else if (deskQuery.addListener) deskQuery.addListener(setDesk); }
/* A phone's or a tablet's own keyboard never comes up by itself, only for a tap on a text field (the owner, 2026-11-14, on his iPhone:
   "Take out the keyboard when selecting teams unless I press keyboard as it smothers the screen"). lastPress is the last press anywhere:
   a pointerdown's own pointerType ('mouse', 'touch' or 'pen'), or 'key' for a key pressed outside a text field (a phone's own keyboard
   only ever types into one). A click's pointerType is never asked: iOS gives a finger's tap a click whose pointerType is "mouse", or none. */
let lastPress = '';
document.addEventListener('pointerdown', e => { lastPress = (e && e.pointerType) || ''; }, true);
document.addEventListener('keydown', e => { const t = e && e.target; if (!(t && (/^(INPUT|TEXTAREA)$/.test(t.tagName || '') || t.isContentEditable))) lastPress = 'key'; }, true);
const touchFirst = () => { try { return typeof matchMedia === 'function' && !!(matchMedia('(pointer: coarse)').matches || matchMedia('(hover: none)').matches); } catch (e) { return false; } };   // the primary pointer a finger, or one that cannot hover: a phone or a tablet (an iPad with a trackpad too), never a computer
const fieldMayFocus = () => lastPress === 'key' || (!touchFirst() && lastPress !== 'touch' && lastPress !== 'pen');   // a text field may take the focus by itself: after a key, or on a computer whose last press was not a finger's or a pen's


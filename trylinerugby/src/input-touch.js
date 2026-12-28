/* =========================================================
   Input
   One slot a seat. Slot 0 is fed by touch, the keyboard and (in one player) every controller; in two player the keyboard is
   split in halves and a controller feeds the seat that claimed it. A button is a bitmask of the sources holding it (1 the
   keyboard, 2 touch, 4 << index a controller), so an idle pad can never let go of a key you are holding. The tools write
   aDown / aPressed directly, as they always have. as: what a controller's or a finger's press was for when it was made (padDoes,
   src/input-devices.js; touchDoes, below); nothing from a key, whose button does what its word says. mv: a runner's move asked for (runAsk, src/running-moves.js).
   ========================================================= */
const KEYDIR = { KeyW:[0,-1], ArrowUp:[0,-1], PadUp:[0,-1], KeyS:[0,1], ArrowDown:[0,1], PadDown:[0,1], KeyA:[-1,0], ArrowLeft:[-1,0], PadLeft:[-1,0], KeyD:[1,0], ArrowRight:[1,0], PadRight:[1,0] };
const zone = $('zone'), stick = $('stick'), knob = $('knob');
const STICK_R = 52;
/* Three buttons and the stick's edge (28 Dec 2026), to be tried on the owner's phone before it takes the diamond's place. He, of the diamond: "Right hand
   side controls are too large, spread out and need a rethink. The skill button with flick doesn't work on mobile", and of the sketches: "A".
   Pass, Kick and Skill sit in the corner. The thumb that steers sprints too: pulled past the stick's ring to the outer one (TAPS.edge), and eased back
   inside TAPS.back it stops. Skill is one tap, made as the finger lands, and the stick says which (skillPick, src/running-moves.js); the button reads it.
   The page's address with #buttons=new turns it on for this phone, and #buttons=old off again. No iPhone browser lets a page buzz the phone, so the
   edge is seen and heard: the outer ring fills in, with a tick. */
const TAPS = { on:false, edge:70, back:60, grace:200, keep:30, drag:78, side:[0.5, 0.7], reach:0.6, rest:0.3, word:250, late:150 };   // px from the stick's middle: a sprint begins; ends; and the ring starts to follow. grace, keep: ms a thumb turning him quickly may be inside back, no nearer than keep. side: how far off straight ahead is sideways, to stay so and to become so. reach: metres further a man goes to be out of reach than to come into it. rest: a stick this slight is at rest. word: ms a move stays on Skill before a doubtful change; late: a tap this soon after one is for the word before
let tapsNamed = '', tapsLink = null;                       // the move Skill last read (updateHud); and what a link has said this visit, whatever the phone will keep
function tapsRead() {                                      // the address says, or what it last said on this phone
  try {
    const m = /[#&]buttons=(new|old)\b/.exec(location.hash || '');
    if (m) { tapsLink = m[1]; const rest = location.hash.slice(1).split('&').filter(q => !/^buttons=/.test(q)).join('&'); history.replaceState(history.state, '', location.pathname + location.search + (rest ? '#' + rest : '')); }   // a club's link beside it stays for linkRead
  } catch (e) { /* no address */ }
  let kept = null;
  try { if (tapsLink) { if (tapsLink === 'new') localStorage.setItem('tryline.buttons', 'new'); else localStorage.removeItem('tryline.buttons'); } kept = localStorage.getItem('tryline.buttons'); } catch (e) { /* nothing is kept here */ }
  tapsSet((tapsLink || kept) === 'new');
}
try { window.addEventListener('hashchange', tapsRead); } catch (e) { /* no window */ }
function tapsSet(on) { TAPS.on = !!on; const c = $('controls'); if (c && c.classList) c.classList.toggle('taps', TAPS.on); if (!on && typeof input !== 'undefined') { input.out = 0; stickEdge(true); } }
const sprintHere = () => playing() && !!M && !M.cut && !demoOn() && (practice && practice.space ? !!drillLabels().c : M.phase === 'play');   // in a Skill Game, where its buttons have Sprint
/* input.out is how far out the thumb is: past the edge it holds Sprint, as the button did. Asked as the thumb moves and once a frame (quiet), so that a
   thumb which never moved sprints on after a stop, and one that is gone never does */
function stickEdge(quiet) {
  const m = input.out || 0, now = performance.now(); if (m >= TAPS.back) input.outAt = now;
  const out = TAPS.on && sprintHere() && (m >= TAPS.edge || (!!input.edge && (m >= TAPS.back || (m >= TAPS.keep && now - (input.outAt || 0) < TAPS.grace))));
  if (out && !input.cDown && (input.src.c & 2)) input.src.c &= ~2;   // a stop in play let it go: the thumb is still out there, so it takes hold again
  if (out !== !!input.edge) {
    input.edge = out; stick.classList.toggle('edge', out);
    if (out && !quiet) { sfx('tick'); buzz(12, teamOfSeat(0)); }
  }
  btn(input, 'c', 2, out);
}
const stickSprints = t => TAPS.on && lastDev === 'touch' && isHuman(t) && seatOfTeam(t) === 0;   // sprinting with the stick he is steered by: it never changes who that is. Switch does, and on Kids the game
function makeInput(seat) {
  const inp = {
    seat, jx:0, jy:0, aDown:false, bDown:false, cDown:false, aPressed:false, bPressed:false, cPressed:false, aCancel:false, bCancel:false, cCancel:false,
    keys:new Set(), held:new Set(), flick:0, pre:null, mv:null, mvKey:null, lastKey:null,
    src:{ a:0, b:0, c:0, mv:0 }, as:{ a:null, b:null }, latch:false, padStick:false,   // which sources hold each button; a pad stick latched until it comes back to centre
    // a duel re-centres the stick under the thumb, so a held run doesn't read as a step; a held pad stick is latched the same way
    reanchor() {
      if (!this.pre) this.pre = { x:this.jx, y:this.jy, out:this.out || 0 };   // out: how far the thumb was, taken once, though this is asked every frame of an opening
      if (this.seat === 0) { if (this.stickId !== null) { this.ox = this.px; this.oy = this.py; placeStick(this.ox, this.oy); } knob.style.transform = ''; }
      if (this.padStick) this.latch = true;
      if (this.seat === 0) { this.out = 0; stickEdge(true); }
      this.jx = this.jy = 0;
    },
    // and afterwards the thumb's spot reads as the pre-duel direction, so the run carries on
    restore() {
      const pre = this.pre || { x:0, y:0 };
      if (this.seat === 0 && this.stickId !== null) {
        const far = TAPS.on ? Math.max(STICK_R, pre.out || 0) : STICK_R; this.out = hyp(pre.x, pre.y)*far;   // as far out as the thumb was
        this.ox = this.px - pre.x*far; this.oy = this.py - pre.y*far; placeStick(this.ox, this.oy);
        this.jx = pre.x; this.jy = pre.y; knob.style.transform = `translate(${pre.x*far}px,${pre.y*far}px)`;
      } else { this.jx = this.jy = 0; if (this.seat === 0) knob.style.transform = ''; }
      this.flick = 0; this.held.clear(); this.pre = null; this.latch = false; this.gest = null;   // and a gesture begun before the close-up can't finish after it
    },
    // keys win over the stick: any key for a direction counts once, so two keys for the same direction still read 1
    world() {
      let x = this.jx, y = this.jy;
      let px = 0, nx = 0, py = 0, ny = 0;
      for (const code of this.keys) { const d = KEYDIR[code]; if (!d) continue; if (d[0] > 0) px = 1; else if (d[0] < 0) nx = 1; if (d[1] > 0) py = 1; else if (d[1] < 0) ny = 1; }
      const kx = px - nx, ky = py - ny;
      if (kx || ky) { const m = hyp(kx, ky); x = kx/m; y = ky/m; }
      const t = stickTurn(this.seat); if (t) { const sx = x; x = -y*t; y = sx*t; }   // a behind view: up is toward the opposition's line, across is across the screen
      const mag = hyp(x, y);
      return { x, y, mag };
    },
    keyX() {                                               // the keys' sideways intent, ignoring any held into a close-up
      let px = 0, nx = 0;
      for (const code of this.keys) { const d = KEYDIR[code]; if (!d || this.held.has(code)) continue; if (d[0] > 0) px = 1; else if (d[0] < 0) nx = 1; }
      return px - nx;
    },
    sideX() {                                              // a duel chooser's sideways intent, -1 0 1: fresh keys, else the stick when it isn't latched. A key or stick held into the cut-in is never a choice
      const kx = this.keyX();
      return kx || (!this.latch && Math.abs(this.jx) >= 0.5 ? Math.sign(this.jx) : 0);
    },
  };
  if (seat === 0) Object.assign(inp, { stickId:null, ox:0, oy:0, px:0, py:0, stickType:'', stickAt:0, stickTid:null, stickNo:null, retook:false });   // the touch stick feeds seat 0 only; who holds it (src/input-touch.js, a finger the page lost)
  return inp;
}
const inputs = [makeInput(0), makeInput(1)];
const input = inputs[0];
function btn(inp, k, bit, down, as) {                      // one source's edge on one button: Pressed only on a rise from nothing held, Down while any source holds it
  const was = inp.src[k], now = down ? (was | bit) : (was & ~bit);
  if (now === was) return;
  inp.src[k] = now;
  if (!was) { inp[k + 'Pressed'] = true; inp.as[k] = as || null; }
  inp[k + 'Down'] = now !== 0;
}
let lastDev = 'touch';
function setDev(d) {                                       // the last device that acted: the on-screen hints follow it
  if (d === lastDev) return;
  lastDev = d;
  const b = document.body;
  if (b) { b.classList.toggle('dev-kb', d === 'kb'); b.classList.toggle('dev-pad', d === 'pad'); }
  if (typeof pickHint === 'function') pickHint();          // the team screen's hint for the lift: a controller's only (src/ui-menus.js)
}
function platesFloor() {                                   // the Step Left | Step Right plates never go under the hints card (a thumb a little high on a phone put them under Flick on Gold): its bottom while it is up, else the clock line
  const hc = $('hc0'), r = hc && !hc.hidden && typeof hc.getBoundingClientRect === 'function' ? hc.getBoundingClientRect() : null;
  return Math.max(0.07*window.innerHeight + 6, r ? r.bottom + 6 : 0);
}
function safeInsets() {                                   // --sal and the rest are the safe-area env()s. No layout (the tools) reads as 0, which is today's placement
  let read = null;
  try { const cs = getComputedStyle(document.documentElement); if (cs && cs.getPropertyValue) read = k => cs.getPropertyValue(k); } catch (e) { /* no layout */ }
  const n = k => { if (!read) return 0; const x = parseFloat(read(k)); return Number.isFinite(x) ? x : 0; };
  return { t:n('--sat'), r:n('--sar'), b:n('--sab'), l:n('--sal') };
}
/* A browser that already keeps the page off the notch may still report the notch to it, and the buttons were then moved in twice (28 Dec 2026: the
   owner's phone, 725px of page on an 852px screen, and 59 reported at the right). Known by the page being short of the screen by about twice what is
   reported at the right: then neither side is counted again. A page as wide as the screen, on the home screen or in the app, keeps every pixel of it */
function insetTwice() {
  const root = document.documentElement; if (!root || !root.classList) return;
  root.classList.remove('inpage'); const r = safeInsets().r, S = window.screen; if (!r || !S || !(S.width > 0) || window.innerWidth <= window.innerHeight) return;
  const gap = Math.max(S.width, S.height) - window.innerWidth; root.classList.toggle('inpage', gap >= 2*r - 2 && gap <= 2*r + 24);   // far more than that is a page made larger, not one kept in
}
function stickRest(W, H, ins) {                            // the ring is 124px. Insets 0 stays at (96, H-118). A notch on the left moves it in until the ring is 8px clear, still left of the buttons
  ins = ins || { t:0, r:0, b:0, l:0 };
  const R = 62, edge = 8;
  const x = clamp(Math.max(96, ins.l + R + edge), R + edge, Math.max(R + edge, 0.52*W - R - edge));
  const y = clamp(H - Math.max(118, ins.b + R + edge), 64 + R + edge, Math.max(64 + R + edge, H - R - edge));
  return { x, y };
}
const tagRoom = () => (TAPS.on ? { side:140, foot:74 } : TAG_ROOM);
const TAG_ROOM = { side:208, foot:187 };                    // what the four buttons take of the right side (to Skill's left edge) and of the foot (to Sprint's top), over their margins: a word on the pitch keeps out of it
function tagBox(ins) {                                     // where an on-pitch tag may sit. Insets 0: top 76, left 60, and 8px left of the diamond's Skill
  ins = ins || safeInsets();
  return { top:Math.max(76, ins.t + 68), left:Math.max(60, ins.l + 8), right:Math.max(20, ins.r + 6) + tagRoom().side };
}
function bigLeft(ins) {                                    // where the big button starts across the screen, 8px clear of it: a close-up's bar and meter stop there. Two Player has no buttons on the screen
  ins = ins || safeInsets();
  return V.W - (M && M.two ? 0 : Math.max(20, ins.r + 6) + (TAPS.on ? 82 : 156));
}
function placeStick(x, y) {
  stick.style.left = x + 'px'; stick.style.top = y + 'px';
  const pl = $('plates');
  if (pl) { const top = y - 102, ins = safeInsets(); pl.style.left = clamp(x - 82, Math.max(8, ins.l), window.innerWidth/2 - 172) + 'px'; pl.style.top = (top < platesFloor() ? y + 72 : top) + 'px'; }
}
function restStick() { const p = stickRest(window.innerWidth, window.innerHeight, safeInsets()); placeStick(p.x, p.y); }
/* ---------- a finger the page lost (2026-11-11)
   The stick and each action belong to one finger until its own lift or cancel. A lift the page never heard used to leave that finger
   holding on for good: the run carried on with no thumb on the glass, every new thumb on the zone was ignored, a Sprint stayed held,
   until a blur, the phone upright or Quit (the owner: "the joystick got jammed/stuck on a recent test game for some reason and we had to
   quit"). An iPhone can drop a touch's end in an interruption (a call, the Home swipe, Control Centre), and a lost capture sends the lift
   wherever the thumb is. So a held finger now also lets go:
   - on its own lift or cancel anywhere on the page: the window hears it first (below);
   - when the zone loses its capture and can't take it back (lostpointercapture);
   - when the page is hidden, as a blur already did (src/ui-menus.js);
   - at any new press, anywhere, when the stick or the button no longer holds its finger's capture (the browser saw it end), or the new
     press has the old finger's own id: the new finger, if it pressed that stick or button, takes over at once;
   - at every touchstart, touchend and touchcancel, when the touch's own list of the fingers on the glass doesn't have it (below), and
     when that list is empty nothing touch holds stays held.
   A finger still on the glass is none of these, so a second finger never takes a stick or a button from a live one: a palm on the zone
   is ignored, as before. A stale press is let go as cancelled, never fired as a kick. */
let touchGen = 0;                                          // touchstarts heard so far: a hold made since the last one belongs to the next (a touch's pointerdown comes before its touchstart, in the same task)
const touchy = type => type !== 'mouse' && type !== 'pen'; // a hold the glass's count speaks for (a test's events carry no type)
const TOUCH_NEAR = 24;                                     // a pointerdown and its own touch share one spot (0px apart in Chromium); two fingertips never land this close
function fingerGone(el, id, e) {                           // at a new press, is el's finger (the zone's, or a button's) plainly off the glass?
  if (e.pointerId === id) return true;                     // one pointer can't go down twice: the old one ended unheard
  try { return typeof el.hasPointerCapture === 'function' && !el.hasPointerCapture(id); } catch (err) { return false; }   // the browser saw it end and let the capture go
}
const tidOf = e => (e && e.tid != null ? e.tid : null);   // the touch identifier a hold carries over from a finger turned away (a real event has none: its touchstart names it)
const fingerOf = e => ({ pointerId:e.pointerId, pointerType:e.pointerType, clientX:e.clientX, clientY:e.clientY, gen:touchGen, tid:tidOf(e) });   // a press turned away, kept in case its own touchstart shows the holder gone
const freed = { by:null, keys:new Set() };                // the buttons the latest press let go of, stale, before it reached its own target
function grabStick(e) {                                    // a finger takes the stick: the ring under it, the pointer captured by the zone
  input.stickId = e.pointerId; input.stickType = e.pointerType || ''; input.stickAt = touchGen; input.stickTid = tidOf(e); input.stickNo = null; input.retook = false;
  input.ox = input.px = e.clientX; input.oy = input.py = e.clientY; input.latPeak = null;
  try { zone.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  placeStick(e.clientX, e.clientY); stick.classList.add('on');
}
zone.addEventListener('pointerdown', e => {
  if (demoOn()) return;                                    // Watch How: the pilot has the stick
  if (M && M.cut && ((M.cut.duel && M.cut.after) || (M.cut.kind === 'goal' && (M.cut.after || M.cut.g.watch)))) input.aPressed = true;   // tap to skip the verdict, or a CPU kick
  setDev('touch');
  if (input.stickId !== null && fingerGone(zone, input.stickId, e)) endStick({ pointerId:input.stickId });   // the old thumb is off the glass: this one takes over
  if (input.stickId !== null) { input.stickNo = fingerOf(e); return; }   // a second finger on the zone, the first still down: ignored
  e.preventDefault();
  grabStick(e);
  ac();
});
function notePeak(samples) {                               // the largest sideways deflection in this move, from the origin as it was. The run still follows the last sample
  if (!samples || !samples.length) return;
  let best = input.latPeak || 0;
  for (const p of samples) {
    const dx = p.clientX - input.ox, dy = p.clientY - input.oy, m = hyp(dx, dy);
    if (m < 1e-6) continue;
    const t = stickTurn(0), uy = (t ? dx*t : dy)/m*Math.min(1, m/STICK_R);
    if (Math.abs(uy) > Math.abs(best)) best = uy;
  }
  if (Math.abs(best) >= 0.12) input.latPeak = best;
}
function onStickMove(e) {
  if (e.pointerId !== input.stickId) return;
  if (e.getCoalescedEvents) notePeak(e.getCoalescedEvents());
  input.px = e.clientX; input.py = e.clientY;
  let dx = e.clientX - input.ox, dy = e.clientY - input.oy;
  const m = hyp(dx, dy);
  const far = TAPS.on && !(M && M.cut) ? TAPS.drag : STICK_R;   // how far the thumb goes before the ring follows it
  if (m > far) {
    const ex = m - far;
    input.ox += dx/m*ex; input.oy += dy/m*ex; placeStick(input.ox, input.oy);
    dx = dx/m*far; dy = dy/m*far;
  }
  if (TAPS.on) {                                            // the edge of the page is the edge of the stick: no room is left there for the thumb to go further
    const tight = (dx < -40 && e.clientX <= 10) || (dy > 40 && e.clientY >= window.innerHeight - 10);
    input.out = tight ? TAPS.edge : Math.min(m, far); if (tight && m < STICK_R) { dx *= STICK_R/m; dy *= STICK_R/m; }
  }
  const run = Math.max(STICK_R, hyp(dx, dy)); input.jx = dx/run; input.jy = dy/run; input.padStick = false;
  if (TAPS.on) stickEdge();
  if (hyp(input.jx, input.jy) < 0.12) { input.jx = 0; input.jy = 0; }
  knob.style.transform = `translate(${dx}px,${dy}px)`;
}
zone.addEventListener('pointermove', onStickMove);
zone.addEventListener('pointerrawupdate', onStickMove);   // Chromium delivers this a frame ahead of pointermove. Where it doesn't exist, nothing calls it
const endStick = e => {
  if (!e || e.pointerId !== input.stickId) return;
  input.stickId = null; input.stickTid = null; input.jx = input.jy = 0; if (!(input.gest && input.gest.pairs)) input.gest = null; input.latPeak = null; input.retook = false;   // a lifted thumb clears the old flick's history, but not the keys' (src/running-moves.js)
  if (TAPS.on) { input.out = 0; stickEdge(true); }
  knob.style.transform = ''; stick.classList.remove('on'); restStick();
};
zone.addEventListener('pointerup', endStick);
zone.addEventListener('pointercancel', endStick);
zone.addEventListener('lostpointercapture', e => {         // the capture gone with the thumb still down (Chromium never does it to the zone; another browser may): take it back once, else let go, since its lift could land anywhere
  if (e.pointerId !== input.stickId) return;
  let kept = false;
  if (!input.retook) { input.retook = true; try { zone.setPointerCapture(e.pointerId); kept = zone.hasPointerCapture(e.pointerId); } catch (err) { /* the pointer is gone */ } }
  if (!kept) endStick(e);
});
const ACTS = [['btnA', 'a'], ['btnB', 'b'], ['btnC', 'c'], ['btnM', 'mv']];
const HIT_SLOP = 12;                                       // how far outside the diamond a miss still counts
/* The button nearest the point, by its edge, Pass being the bigger: within HIT_SLOP of it, or anywhere between the four, where a thumb that meant
   nothing does not land. Hidden or unlaid-out buttons are not there, nor is Skill without the ball: a finger on it is on nothing. */
function nearestAct(x, y) {
  let best = null, bd = Infinity;
  const mid = id => { const el = $(id), r = el && !el.hidden ? el.getBoundingClientRect() : null; return r && r.width > 0 ? { x:r.left + r.width/2, y:r.top + r.height/2 } : null; };
  const A = mid('btnA'), C = mid('btnC'), between = !!(A && C) && Math.abs(x - A.x)/Math.abs(C.x - A.x) + Math.abs(y - C.y)/Math.abs(A.y - C.y) <= 1.15;   // 1.15: past the line from centre to centre, or the outer half of a gap was nobody's
  for (const [id, key] of ACTS) {
    const el = $(id);
    if (!el || el.hidden) continue;
    const r = el.getBoundingClientRect();
    if (!(r.width > 0)) continue;
    const d = hyp(x - r.left - r.width/2, y - r.top - r.height/2) - r.width/2;
    if (skillOff(el)) { if (d <= 0) return null; continue; }
    if ((d <= HIT_SLOP || between) && d < bd) { bd = d; best = { el, key, d }; }
  }
  return best;
}
const skillOff = el => el.classList.contains('off');        // Skill without the ball (updateHud)
/* What a finger's press is for, in open play: the word on the button as it went down, which it keeps, as a controller's does (padDoes,
   src/input-devices.js). The ball lost or won in the very step of the press, a Pass is no Tackle and a Switch no Kick. */
function touchDoes(key) {
  if ((key !== 'a' && key !== 'b') || !M || M.cut || M.tut || M.phase !== 'play' || (practice && practice.space)) return null;
  const t = teamOfSeat(0); if (t < 0) return null;
  return ourBall(t) ? (key === 'a' ? 'pass' : 'kick') : key === 'a' ? 'tackle' : 'switch';
}
function beginAct(el, key, e) {
  if (demoOn() || skillOff(el)) return;
  if (el._held && e && e.pointerId != null && fingerGone(el, el._pointerId, e)) endAct(el, key, false, { pointerId:el._pointerId });   // its old finger is off the glass: let go (the frame sees this press, never a release) and this one takes it
  if (el._held) { if (e && e.pointerId != null) el._no = fingerOf(e); return; } // one finger owns an action until its own release or cancellation
  if (e && e.preventDefault) e.preventDefault();
  try { if (e && e.pointerId != null) el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  el._held = true; el._pointerId = e && e.pointerId != null ? e.pointerId : null; el._type = (e && e.pointerType) || ''; el._at = touchGen; el._no = null; el.classList.add('press');
  el._tid = tidOf(e); el._x = e ? +e.clientX || 0 : 0; el._y = e ? +e.clientY || 0 : 0;   // where it went down: its touch is named by that (the glass's own list, below)
  if (key === 'mv') { el._spent = false; el._when = performance.now(); el._ts = e ? +e.timeStamp || 0 : 0; }
  setDev('touch'); btn(input, key, 2, true, touchDoes(key));
  if (key === 'mv' && TAPS.on) { el._spent = true; if (!runAsk(input, skillTap()) || runCooling(ctrlOf(teamOfSeat(0)))) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); } }   // one tap, now. A shake of the button when nothing can come of it
  if (e && freed.by === e.pointerId && freed.keys.delete(key)) input[key + 'Cancel'] = false;   // this press let go of the button's stale hold on its way here: a fresh press, never a cancel
  ac();
}
function endAct(el, key, cancel, e) {
  if (!el._held || (el._pointerId != null && (!e || e.pointerId !== el._pointerId))) return;
  if (key === 'mv' && !cancel) moveLift(el, e);
  el._held = false; el._pointerId = null; el._tid = null; el.classList.remove('press'); btn(input, key, 2, false);
  if (cancel && !input[key + 'Down']) input[key + 'Cancel'] = true; // cancel this action only when no other source still holds it
}
function bindAct(el, key) {
  el.addEventListener('pointerdown', e => beginAct(el, key, e));
  el.addEventListener('pointerup', e => endAct(el, key, false, e));
  el.addEventListener('pointercancel', e => endAct(el, key, true, e));
  el.addEventListener('contextmenu', e => e.preventDefault());
}
for (const [id, key] of ACTS) bindAct($(id), key);
/* ---------- the Skill button (27 Dec 2026; Move in 1.41)
   The owner: "I've been trying to play on mobile with a double flick for the special moves and it's not working", then, from pictures: a
   button of its own, flicked with the right thumb while the left one steers. The flick counts as soon as the finger has gone FLICK.px from
   where it landed, whatever it does next, and is read by where it points on the screen (runAsk, src/running-moves.js). Let go inside
   FLICK.tap s without one it is a tap, a Dummy; held longer the four names come up round it (moveNames) and letting go does nothing. One
   finger owns it as it does Kick: a second one on it, a cancel, a pause, a close-up or the ball gone make nothing. Without the ball in open
   play it stays in its place, faded (.off, updateHud), and is not there for a finger: no move, no sound, nothing pressed. */
const FLICK = { px:16, tap:0.30 };
function moveFlick(el, x, y) {                             // is the finger far enough from where it landed? Then that is the flick, once a press
  const dx = x - el._x, dy = y - el._y;
  if (el._spent || !(hyp(dx, dy) >= FLICK.px)) return false;
  el._spent = true; runAsk(input, { x:dx, y:dy });
  return true;
}
function moveMove(e) {
  const el = $('btnM'); if (!el._held || el._spent || e.pointerId !== el._pointerId) return;
  const all = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
  for (const p of all && all.length ? all : [e]) if (moveFlick(el, p.clientX, p.clientY)) return;   // out and back inside one frame is still a flick
}
function moveLift(el, e) {                                 // its own finger up: a flick so quick that only the lift tells of it, else a tap
  if (el._spent || (e && Number.isFinite(e.clientX) && moveFlick(el, e.clientX, e.clientY))) return;
  const up = e ? +e.timeStamp || 0 : 0;                    // by the fingers' own clock: a frame that hangs between the two is no rest of the thumb
  if ((el._ts && up ? up - el._ts : performance.now() - el._when) < FLICK.tap*1000) runAsk(input, null);
}
$('btnM').addEventListener('pointermove', moveMove);
$('btnM').addEventListener('pointerrawupdate', moveMove);
function moveDrop() { const el = $('btnM'); if (el._held) endAct(el, 'mv', true, { pointerId:el._pointerId }); }   // the button is going (updateHud): the finger on it holds nothing, and needs a fresh press
let moveNamed = '';
function moveNames() {                                     // a finger resting on it: what each way would do, on this camera (updateHud, once a frame)
  const el = $('btnM'), on = !el.hidden && el._held && !el._spent && performance.now() - el._when >= FLICK.tap*1000;
  const names = on ? runNames(0) : null, key = names ? JSON.stringify(names) : '';
  if (key === moveNamed) return;
  moveNamed = key; $('mv-names').hidden = !names; $('controls').classList.toggle('skill', !!names);   // the other three fade while they are up
  if (names) for (const k of ['u', 'l', 'r', 'd']) { const n = $('mv-' + k); n.hidden = !names[k]; n.textContent = names[k]; }
}
cv.addEventListener('pointerdown', e => {                 // a tap in the gap falls through to the pitch. If it is within HIT_SLOP of a button, that button takes it
  if (!playing() || $('controls').hidden || demoOn()) return;
  const hit = nearestAct(e.clientX, e.clientY);
  if (hit) beginAct(hit.el, hit.key, e);
});
const endActs = (cancel, e) => { for (const [id, key] of ACTS) endAct($(id), key, cancel, e); };
cv.addEventListener('pointerup', e => endActs(false, e));    // capture sends the release to the button; if it could not, the pitch still lets go
cv.addEventListener('pointercancel', e => endActs(true, e));
for (const type of ['pointerup', 'pointercancel']) window.addEventListener(type, e => {   // a lift or cancel anywhere on the page: the window hears it before the zone or a button could miss it (their capture gone)
  endStick(e); endActs(type === 'pointercancel', e);
  if (input.stickNo && input.stickNo.pointerId === e.pointerId) input.stickNo = null;   // a finger turned away and lifted is no longer waiting
  for (const [id] of ACTS) { const el = $(id); if (el._no && el._no.pointerId === e.pointerId) el._no = null; }
}, true);
window.addEventListener('pointerdown', e => {              // any new press, before its own target hears it: a hold whose capture the browser has let go of saw its finger end, so it lets go, a button as cancelled (a stale Kick is never a kick). A press on that same stick or button then takes it fresh
  freed.by = e.pointerId; freed.keys.clear();
  if (input.stickId !== null && fingerGone(zone, input.stickId, e)) endStick({ pointerId:input.stickId });
  for (const [id, key] of ACTS) {
    const el = $(id);
    if (!el._held || el._pointerId == null || !fingerGone(el, el._pointerId, e)) continue;
    const was = input[key + 'Cancel'];
    endAct(el, key, true, { pointerId:el._pointerId });
    if (!was && input[key + 'Cancel']) freed.keys.add(key);
  }
}, true);
/* The glass's own list. Each touch event lists the fingers on the glass (e.touches), whatever the page heard before, so every touchstart,
   touchend and touchcancel checks each touch hold against it: a hold whose finger isn't listed lets go, a button as cancelled (a stale
   Kick is never a kick), and with no finger listed nothing touch holds stays held. A finger that this touchstart's own press turned away
   from that stick or button takes its place. A pointer's id need not be its touch's identifier (in Chromium it is not), so a hold is named
   by where it went down: a touch's pointerdown and its touchstart share one spot (0px apart in Chromium), two fingertips never land within
   TOUCH_NEAR of each other, and the touchstart that comes with a press (after its pointerdown, in the same task) names it. A browser that
   sent the touchstart first has the hold named at the next touch event, by where its finger is then. A hold still unnamed (no touch heard
   at its spot) lets go only when the list is empty, or at a touchstart whose fingers are all new. A mouse's or a pen's hold is not the
   glass's to judge, nor are the keys or a pad. */
function nameHolds(all) {                                  // each unnamed touch hold, and each finger turned away, takes the identifier of the touch at its spot
  const named = new Set(), want = [];
  const note = (type, tid, x, y, put) => { if (!touchy(type)) return; if (tid != null) named.add(tid); else want.push({ x, y, put, done:false }); };
  if (input.stickId !== null) note(input.stickType, input.stickTid, input.px, input.py, t => { input.stickTid = t; });
  const sn = input.stickNo; if (sn) note(sn.pointerType, sn.tid, sn.clientX, sn.clientY, t => { sn.tid = t; });
  for (const [id] of ACTS) {
    const el = $(id), n = el._no;
    if (el._held) note(el._type, el._tid, el._x, el._y, t => { el._tid = t; });
    if (n) note(n.pointerType, n.tid, n.clientX, n.clientY, t => { n.tid = t; });
  }
  if (!want.length) return;
  const pairs = [];
  for (const w of want) for (const t of all) { const d = hyp(t.clientX - w.x, t.clientY - w.y); if (!named.has(t.identifier) && d <= TOUCH_NEAR) pairs.push({ w, t, d }); }
  pairs.sort((a, b) => a.d - b.d);                         // the nearest first: two fingers landing in one touchstart each get their own
  for (const { w, t } of pairs) if (!w.done && !named.has(t.identifier)) { w.done = true; named.add(t.identifier); w.put(t.identifier); }
}
const GONE = {};                                           // a hold's touch that ended unheard: never on the glass again
function onGlass(e, start, end) {
  const all = Array.from(e.touches || []), fresh = start ? Array.from(e.changedTouches || []) : [];
  const done = end ? new Set(Array.from(e.changedTouches || []).map(t => t.identifier)) : null;   // the fingers this touchend says lifted
  if (start) {                                             // a browser may give an ended touch's identifier to the next finger: a hold older than this touch whose identifier just started again lost its finger unheard
    const born = new Set(fresh.map(t => t.identifier)), reborn = (tid, at) => tid != null && tid !== GONE && at !== touchGen && born.has(tid);
    if (input.stickId !== null && reborn(input.stickTid, input.stickAt)) input.stickTid = GONE;
    for (const [id] of ACTS) { const el = $(id); if (el._held && reborn(el._tid, el._at)) el._tid = GONE; }
  }
  nameHolds(all);
  const on = new Set(all.map(t => t.identifier));
  const allNew = start && fresh.length > 0 && all.length <= fresh.length;   // no finger from before on the glass
  const off = (tid, at) => (tid != null ? !on.has(tid) : !all.length || (allNew && at !== touchGen));   // named: not listed. Unnamed: the glass empty, or all new and the hold older than this touch
  const mine = no => (start && no && touchy(no.pointerType) && no.gen === touchGen && (no.tid == null || on.has(no.tid)) ? no : null);   // a finger this touch's own press turned away, on the glass
  if (input.stickId !== null && touchy(input.stickType) && off(input.stickTid, input.stickAt)) {
    const no = mine(input.stickNo);
    endStick({ pointerId:input.stickId });
    if (no) grabStick(no);
  }
  for (const [id, key] of ACTS) {
    const el = $(id);
    if (!el._held || !touchy(el._type) || !off(el._tid, el._at)) continue;
    const no = mine(el._no), lift = !!done && el._tid != null && done.has(el._tid);   // its own finger's end heard: a lift, whatever order the browser sent it in, so Kick kicks
    endAct(el, key, !no && !lift, { pointerId:el._pointerId });
    if (no) beginAct(el, key, no);
  }
  const lifted = no => !!no && (!all.length || (no.tid != null && !on.has(no.tid)));   // a finger turned away and off the glass is no longer waiting
  if (lifted(input.stickNo)) input.stickNo = null;
  for (const [id] of ACTS) { const el = $(id); if (lifted(el._no)) el._no = null; }
  if (start) touchGen++;
}
for (const type of ['touchstart', 'touchend', 'touchcancel']) window.addEventListener(type, e => onGlass(e, type === 'touchstart', type === 'touchend'), { capture:true, passive:true });
function releaseTouch() {                                  // the phone turned, the page hidden, or the stick has to come up: the ring goes home and no button stays pressed
  input.stickId = null; input.stickTid = null; input.jx = input.jy = 0; input.gest = null; input.latPeak = null; input.stickNo = null; input.retook = false;
  input.edge = false; input.out = 0; knob.style.transform = ''; stick.classList.remove('on', 'edge'); restStick();
  for (const [id, key] of ACTS) { const el = $(id); el._held = false; el._pointerId = null; el._tid = null; el._no = null; el.classList.remove('press'); }
  for (const inp of inputs) {
    inp.jx = inp.jy = 0; inp.latPeak = null; inp.gest = null;
    inp.src.a = inp.src.b = inp.src.c = inp.src.mv = 0; inp.mv = inp.mvKey = null; inp.mvDown = inp.mvPressed = false;
    inp.aDown = inp.bDown = inp.cDown = false;
    inp.aPressed = inp.bPressed = inp.cPressed = false;
    inp.aCancel = inp.bCancel = inp.cCancel = false;
  }
}

/* ---------- a card's button under a second finger (2026-11-11)
   A browser makes a click from a tap only when no other finger is on the glass, and every card and the Pause button act on a click. So
   with a thumb on the stick, or on Sprint, a tap on the tutorial card's Next, Skip or Play, on Pause or Resume, on the penalty card, on
   Second Half or Continue did nothing until every other finger lifted. The tutorial card holds the match still, and on a new phone the
   first scrum, lineout, maul, duel and kick each bring one up mid-run, so the stick and the game looked jammed. Now a finger lifted on a
   button in play clicks it whatever else is down: inside the button (a tap's slop) and near where it went down (a scroll is no tap).
   preventDefault on the touch's end stops the browser's own click, so a tap acts once. Chromium makes a touch's end uncancelable once
   another finger in the same touches has moved (the thumb steering): then the lift clicks only if another finger was down during it,
   when the browser makes no click of its own. A browser's click that comes anyway, before the next touch and at the tap, is eaten. The
   tutorial card's tap anywhere is the card's own click. A mouse, the keys and a controller click as before; a menu outside play is
   untouched. */
const TAP = { layers:'#m-tut, #m-pen, #m-break, #m-talk, #m-pause, #m-tac, #md-skip, #md-replay-close, #m-practice, #b-pause, .hc, #demo-skip', slop:12, move:16, near:48, gap:500, from:new Map(), eat:false, x:0, y:0, at:0 };
function tapTarget(start) {                                // what a touch begun on start clicks when it lifts: a shown, enabled button in play, or the tutorial card itself
  const layer = start && typeof start.closest === 'function' ? start.closest(TAP.layers) : null;
  if (!layer || layer.closest('[hidden]')) return null;
  const b = start.closest('button');
  if (b && layer.contains(b)) return b.disabled || b.closest('[hidden]') ? null : b;
  return layer.id === 'm-tut' ? layer : null;
}
function tapLift(e) {                                      // a touch's end: the touch that began on a target and lifted on it clicks it
  const el = tapTarget(e.target), r = el ? el.getBoundingClientRect() : null;
  let hit = null, many = false;
  for (const t of e.changedTouches || []) {
    const s = TAP.from.get(t.identifier); TAP.from.delete(t.identifier);
    if (!r || !s || hit) continue;
    const inside = t.clientX >= r.left - TAP.slop && t.clientX <= r.right + TAP.slop && t.clientY >= r.top - TAP.slop && t.clientY <= r.bottom + TAP.slop;
    if (inside && hyp(t.clientX - s.x, t.clientY - s.y) <= TAP.move) { hit = t; many = s.many; }
  }
  if (!hit || e.defaultPrevented) return;
  if (e.cancelable === false) { if (!many) return; }       // the browser's own click can't be stopped: only a tap it won't click, one made beside another finger
  else if (e.preventDefault) e.preventDefault();
  el.click();
  TAP.eat = true; TAP.x = hit.clientX; TAP.y = hit.clientY; TAP.at = performance.now();
}
document.addEventListener('touchstart', e => {             // where each touch began, and whether another finger was down beside it (then the browser makes no click of it)
  TAP.eat = false;
  const fresh = e.changedTouches || [], many = (e.touches ? e.touches.length : fresh.length) > 1;
  if (fresh.length) for (const s of TAP.from.values()) s.many = true;
  for (const t of fresh) TAP.from.set(t.identifier, { x:t.clientX, y:t.clientY, many });
}, { capture:true, passive:true });
document.addEventListener('touchcancel', e => { for (const t of e.changedTouches || []) TAP.from.delete(t.identifier); }, { capture:true, passive:true });
document.addEventListener('touchend', tapLift, { passive:false });
document.addEventListener('click', e => {                  // the browser's own click from a tap already clicked: eaten once, if it comes before the next touch, at the tap, within the gap
  if (!TAP.eat || !e.isTrusted || !(e.detail > 0)) return;
  TAP.eat = false;
  if (performance.now() - TAP.at > TAP.gap || hyp((+e.clientX || 0) - TAP.x, (+e.clientY || 0) - TAP.y) > TAP.near) return;
  if (e.preventDefault) e.preventDefault();
  e.stopImmediatePropagation();
}, true);

/* ---------- Set Up Controller ----------
   The owner, 28 Dec 2026, with a PS4 controller: "it's still confusing X with circle ... there just seems to be a mismatch on the controller that maybe I
   could help here. I've got the controller attached, so I could press a button and map it that way." A browser may call a controller standard and still
   hand its buttons over in the maker's own order, which nothing in what it says gives away. So Settings has Set Up: each button lights up in turn, he
   presses it, and the last step says what any button does before it is kept. Shown as a mock-up first ("Build the set-up").
   What is learnt is a map (padKept): where each of the usual places is on this controller, its d-pad and its right stick. It is kept on this device by
   the controller's own name, how the browser reads it and how many buttons it has, so another make, or the same one read another way, keeps its own.
   While the card is up no press reaches the game (pollPads hands every controller here). Every controller connected learns at once: a browser may
   list the same one twice. A step skipped keeps the place it had; all of them skipped forgets the map. */
const PAD_KEEP = 'tryline.pads', PAD_ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], PAD_PS3 = [14, 13, 15, 12, 10, 11, 8, 9, 0, 3, 1, 2];   // a PlayStation 3 one's own order, where X is the fifteenth
const padSign = gp => `${gp.id || ''}|${gp.mapping || ''}|${gp.buttons.length}`;
const padWhole = (v, top) => Number.isInteger(v) && v >= 0 && v < top;
function padMapOk(m) {                                       // what storage says is only used if it is whole
  if (!m || !Array.isArray(m.b) || m.b.length !== 12 || !m.b.every(i => padWhole(i, 64)) || new Set(m.b).size !== 12) return false;
  const d = m.d, r = m.rs;
  return (d == null || ['b', 'dial', 'hat'].some(k => padWhole(d[k], 64))) && (r == null || (padWhole(r.x, 32) && padWhole(r.y, 32) && Math.abs(r.sx) === 1 && Math.abs(r.sy) === 1));
}
let padHeld = {};                                            // what was learnt since the page opened, for a browser that will not store it
function padMaps() { let o = null; try { o = JSON.parse(localStorage.getItem(PAD_KEEP)); } catch (e) { /* none, or no JSON */ } return { ...(o && typeof o === 'object' && !Array.isArray(o) ? o : {}), ...padHeld }; }
function padKept(gp) { const all = padMaps(), k = padSign(gp), m = Object.prototype.hasOwnProperty.call(all, k) ? all[k] : null; return padMapOk(m) ? m : null; }
function padKeep(list) { for (const [k, m] of list) padHeld[k] = m; try { const all = padMaps(); for (const k of Object.keys(all)) if (!all[k]) delete all[k]; localStorage.setItem(PAD_KEEP, JSON.stringify(all)); } catch (e) { /* nothing is stored here: padHeld has it until the page goes */ } }
/* The map from what was pressed: got is { step: what }. X at 1 and Square at 0 is the order a PlayStation controller has as it comes, so what was
   not asked (the triggers, Share, the stick clicks) is read in that order too. A place that takes another's button gives it its own. */
function padLearn(gp, got) {
  if (!Object.keys(got).length) return null;
  const was = padKept(gp), sony = got.bottom === 1 && got.left === 0, ps3 = got.bottom === 14 && got.top === 12, b = (ps3 ? PAD_PS3 : sony ? PAD_SONY : was ? was.b : padSony(gp) ? PAD_SONY : PAD_ORDER).slice();
  for (const s of PAD_STEPS) if (s.at != null && got[s.id] != null) { const from = b.indexOf(got[s.id]); if (from >= 0) b[from] = b[s.at]; b[s.at] = got[s.id]; }
  const R = got.right2, U = got.up2, old = was && was.rs, x = R ? R.i : old ? old.x : 2, trig = gp.axes[x + 1] < -0.9 || (gp.mapping !== 'standard' && sony);   // each way on its own: one skipped keeps what it had, or the usual axis (the second of the pair, or past the triggers)
  const rs = R || U ? { x, sx:R ? R.s : old ? old.sx : 1, y:U ? U.i : old ? old.y : trig && gp.axes.length > 5 ? 5 : x + 1, sy:U ? -U.s : old ? old.sy : 1 } : old || null;
  if (rs && rs.x === rs.y) rs.y = x + 1;
  return { b, sony:ps3 ? false : sony || (was ? !!was.sony : padSony(gp)), d:got.up || (was && was.d) || null, rs };
}

/* ---------- the card ---------- */
const PAD_STEPS = [
  { id:'bottom', at:0, where:K_('The bottom one of the four.') },
  { id:'right', at:1, where:K_('The one on the right.') },
  { id:'left', at:2, where:K_('The one on the left.') },
  { id:'top', at:3, where:K_('The top one.') },
  { id:'l1', at:4, where:K_('On the front, at the top left.') },
  { id:'start', at:9, where:K_('The small one near the middle, on the right.') },
  { id:'up', where:K_('The cross on the left.') },
  { id:'right2', where:K_('Then let it go.') },
  { id:'up2', where:K_('Then let it go.') },
];
const PAD_ASK = {                                           // PlayStation's names, unless the controller says it is another make's
  ps:{ bottom:K_('Press X##a controller button'), right:K_('Press Circle##a controller button'), left:K_('Press Square##a controller button'), top:K_('Press Triangle##a controller button'), l1:K_('Press L1##a controller button'), start:K_('Press Options##a controller button'), end:K_('Press any button to see what it does. Options is Done.') },
  xb:{ bottom:K_('Press A##a controller button'), right:K_('Press B##a controller button'), left:K_('Press X##a controller button'), top:K_('Press Y##a controller button'), l1:K_('Press LB##a controller button'), start:K_('Press Menu##a controller button'), end:K_('Press any button to see what it does. Menu is Done.') },
  nin:{ bottom:K_('Press B##a controller button'), right:K_('Press A##a controller button'), left:K_('Press Y##a controller button'), top:K_('Press X##a controller button'), l1:K_('Press L##a controller button'), start:K_('Press Plus##a controller button'), end:K_('Press any button to see what it does. Plus is Done.') },
  all:{ up:K_('Press Up on the D-Pad'), right2:K_('Push the Right Stick Right'), up2:K_('Push the Right Stick Up') },
};
const PAD_JOB = [K_('Pass or Switch'), K_('Tackle'), K_('Long Pass'), K_('Kick'), K_('Switch'), K_('Sprint'), K_('Sprint'), K_('Sprint'), K_('Hints'), K_('Pause'), null, K_('Skill##button'), K_('Run'), K_('Run'), K_('Run'), K_('Run')];
const PAD_FACE = {
  ps:{ top:'<path d="M12 4.5 20.5 19h-17Z"/>', right:'<circle cx="12" cy="12" r="7.5"/>', bottom:'<path d="M5.5 5.5l13 13M18.5 5.5l-13 13"/>', left:'<path d="M5.5 5.5h13v13h-13Z"/>' },
  xb:{ top:'Y', right:'B', bottom:'A', left:'X' }, nin:{ top:'X', right:'A', bottom:'B', left:'Y' },
};
const PS = { gap:120, twin:250, push:0.6, rest:0.3 };       // ms everything is let go before the next step; ms in which a second listing of the same controller has the same press; how far a stick or a dial goes to count, and is back
let padSet = null;                                          // the open card: { step, look: Map(index: { b, ax, got }), at, back, ring, inert, tried }
const padSetUp = () => !!padSet;
function padMake() {                                        // whose names: the controllers there now
  const ids = [...padSet.names.values()].join(' ');
  return /xbox|x-box|microsoft|(^|vendor: ?)0?45e/i.test(ids) && !/playstation|ps[345]|054c|dual/i.test(ids) ? 'xb' : /nintendo|joy-?con|pro controller|(^|vendor: ?)0?57e/i.test(ids) ? 'nin' : 'ps';
}
function padSetOpen() {
  if (padSet) padSetClose();
  const pad = lastDev === 'pad', act = document.activeElement || null, ring = pad && focusEl ? focusEl : null, m = $('m-padset'), body = document.body;
  padSet = { step:0, look:new Map(), names:new Map(), maps:[], at:0, from:pad ? performance.now() + PS.twin : 0, back:ring || act, ring:!!ring, inert:[], tried:-1 };
  let gps = []; try { gps = [...(navigator.getGamepads() || [])]; } catch (e) { /* none to read */ }
  for (const gp of gps) if (gp && gp.connected !== false) padLook(gp, true);   // what is held as it opens is no answer
  if (act && act.blur) act.blur();
  if (body && body.children) for (const el of body.children) if (el !== m && el.id !== 'rotate' && !el.inert) { el.inert = true; padSet.inert.push(el); }
  setFocus(null); m.hidden = false; padSetDraw(); const c = m.querySelector ? m.querySelector('.card') : null; if (c && c.focus) c.focus({ preventScroll:true });
}
function padSetClose() {
  const g = padSet; if (!g) return;
  padSet = null; $('m-padset').hidden = true; setFocus(null);
  for (const el of g.inert) el.inert = false;
  for (const i of [...PADS.keys()]) { const P = PADS.get(i); P.sig = null; P.held = true; }   // read afresh, by what is kept now; a button still down from the card is no press
  if (g.ring || lastDev === 'pad') setFocus(g.ring ? g.back : $('b-padset')); else if (g.back && g.back.focus) g.back.focus();   // on Set Up again: left to itself the ring went on the page's first button, and his next X put the game on Minis
}
function padLook(gp, held) {
  let L = padSet.look.get(gp.index);
  if (!L && !held && padSet.step > 0 && padSet.step < PAD_STEPS.length) {   // the one half set up has gone and this has come (a cable pulled, and it came back another way): from the start
    const had = [...padSet.look].filter(([, l]) => Object.keys(l.got).length); let gps = []; try { gps = [...(navigator.getGamepads() || [])]; } catch (e) { /* none to read */ }
    if (had.length && !had.some(([i]) => gps.some(g => g && g.index === i && g.connected !== false))) { padSet.look.clear(); padSet.names.clear(); Object.assign(padSet, { step:0, at:0, again:false }); }
  }
  if (!L || L.sig !== padSign(gp)) { L = { sig:padSign(gp), b:gp.buttons.map(b => !!held && padRaw(b)), ax:gp.axes.map(padRest), got:{}, was:null }; padSet.look.set(gp.index, L); padSet.names.set(gp.index, gp.id || ''); if (!held) padSetDraw(); }
  return L;
}
const padRaw = b => !!b && (b.pressed || b.value > 0.5);
const padRest = v => (v < -0.9 || v > 1.05 ? v : 0);         // where an axis rests: a trigger's at -1, the dial past 1, a stick in the middle, wherever it is now
/* A controller's turn, once a frame (pollPads). */
function padSetPoll(gp) {
  const g = padSet, now = performance.now(), fresh = !g.look.has(gp.index), L = padLook(gp);
  const rose = []; for (let i = 0; i < gp.buttons.length; i++) { const on = padRaw(gp.buttons[i]); if (on && !L.b[i]) rose.push(i); L.b[i] = on; }
  if (fresh) L.ax = gp.axes.map(padRest);
  gp.axes.forEach((v, i) => { if (v > 1.05) L.ax[i] = v; });   // the dial, once it has been touched and let go: it says 0 until then
  if (rose.length) setDev('pad');
  if (g.step >= PAD_STEPS.length) { padTry(gp, L); return; }
  const s = PAD_STEPS[g.step], away = gp.axes.map((v, i) => v - (L.ax[i] || 0)), v = L.got[s.id], ax = v && typeof v === 'object' ? v.i ?? v.dial ?? v.hat : null;
  if (L.b.some(Boolean) || (ax != null && Math.abs(gp.axes[ax] - (L.ax[ax] || 0)) > PS.rest)) g.busy = now;
  if (g.at) {                                               // answered: the same press on a second listing counts there too, then all let go, and on
    if (now - g.at < PS.twin && L.got[s.id] == null) padAnswer(s, gp, L, rose, away);
    return;
  }
  if (s.at == null && L.set !== g.step) { if (away.some((d, i) => padStickAx(L, i) && Math.abs(d) > PS.rest)) return; L.set = g.step; }   // a stick pushed before it was asked for: let go first
  if (now - (g.from || 0) < PS.gap) return;                 // the last answer's button may still be bouncing
  if (padAnswer(s, gp, L, rose, away)) { g.at = now; padSetDraw(); menuSound('press'); }
}
const padStickAx = (L, i) => i > 1 && L.ax[i] === 0;          // an axis that rests in the middle: never a trigger's or the dial's
function padAnswer(s, gp, L, rose, away) {
  let v = null;
  if (s.at != null) { const i = rose.find(i => !Object.values(L.got).includes(i)); if (i != null) v = i; else if (rose.length) { padSet.again = true; padSetDraw(); } }
  else if (s.id === 'up') {
    const i = rose.find(i => !Object.values(L.got).includes(i)), a = away.findIndex((d, k) => k >= 4 && Math.abs(d) > PS.push && gp.axes[k] < -0.9);
    if (i != null) v = { b:i }; else if (a >= 0) v = Math.abs(L.ax[a]) > 1.05 || a === 9 ? { dial:a } : { hat:a };
  } else {
    const R = L.got.right2; let k = -1, top = PS.push;
    away.forEach((d, i) => { if (padStickAx(L, i) && i !== (R && s.id === 'up2' ? R.i : -1) && Math.abs(d) > top) { top = Math.abs(d); k = i; } });
    if (k >= 0) v = { i:k, s:Math.sign(away[k]) };
  }
  if (v == null) return false;
  L.got[s.id] = v; padSet.again = false; return true;
}
function padSetFrame() {                                    // after every controller's turn: on to the next step once all is let go
  const g = padSet; if (!g || !g.at) return;
  const now = performance.now(); if (now - g.at < PS.twin || now - (g.busy || 0) < PS.gap) return;
  g.at = 0; g.from = now; padSetStep();
}
function padSetStep() {
  const g = padSet; g.step++; g.at = 0; g.again = false;
  if (g.step >= PAD_STEPS.length) {                          // the maps, tried before they are kept
    let gps = []; try { gps = [...(navigator.getGamepads() || [])]; } catch (e) { /* none */ }
    const most = Math.max(0, ...[...g.look.values()].map(L => Object.keys(L.got).length)), none = !most;   // one that answered fewer is somebody else's, pressed once
    g.maps = []; for (const gp of gps) { const L = gp && g.look.get(gp.index); if (L && (none || Object.keys(L.got).length > most/2)) g.maps.push([padSign(gp), padLearn(gp, L.got)]); }
    g.try = new Map();
  }
  padSetDraw();
}
function padTry(gp, L) {                                    // any button says what it does, read as the game will read it; Options is Done
  const g = padSet, k = padSign(gp), m = (g.maps.find(x => x[0] === k) || [])[1] || null; let T = g.try.get(gp.index);
  if (!T) { T = { b:[], map:m, sony:m ? m.sony : padSony(gp), dial:true, std:true }; g.try.set(gp.index, T); T.b = padButtons(gp, T).map((b, i) => padDown(b, i, false)); T.rs = true; return; }
  const B = padButtons(gp, T); let at = -1;
  for (let i = 0; i < Math.min(16, B.length); i++) { const was = !!T.b[i], on = padDown(B[i], i, was); T.b[i] = on; if (on && !was) at = i; }
  const [x, y] = padRight(gp, T), far = hyp(x, y); if (far > 0.6 && !T.rs) at = 11; T.rs = far > (T.rs ? 0.35 : 0.6);
  if (at === 9) { padSetDone(); return; }
  if (at >= 0 && PAD_JOB[at]) { g.tried = at; padSetDraw(); }
}
function padSetDone() { padKeep(padSet.maps); menuSound('press'); padSetClose(); }
/* The picture: the four buttons with the one asked for lit; the rest of the controller drawn where it is. */
function padPic(on, done) {
  const F = PAD_FACE[padMake()], face = PAD_SPOTS.map(s => `<b class="${s}${s === on ? ' on' : done.includes(s) ? ' ok' : ''}">${F[s].startsWith('<') ? `<svg viewBox="0 0 24 24">${F[s]}</svg>` : F[s]}</b>`).join('');
  const other = on === 'l1' || on === 'sh' ? '<i class="ps-sh"><u class="on"></u><u></u></i>' : on === 'start' ? '<i class="ps-mid"><u></u><u class="on"></u></i>'
    : on === 'up' || on === 'dpad' ? `<i class="ps-dpad${on === 'up' ? ' up' : ' all'}"><u></u><u></u></i>` : on === 'right2' || on === 'up2' || on === 'mv' ? `<i class="ps-stick ${on}"><u></u></i>` : '';
  return other ? `<div class="ps-pic">${other}</div>` : `<div class="ps-pic dia4" translate="no">${face}</div>`;
}
function padSetDraw() {
  const g = padSet; if (!g) return;
  const end = g.step >= PAD_STEPS.length, s = PAD_STEPS[g.step], mk = PAD_ASK[padMake()];
  const got = [...g.look.values()].flatMap(L => Object.keys(L.got)), t = g.tried;
  $('ps-ask').textContent = end ? (t >= 0 ? T_(PAD_JOB[t]) : T_('Now Try It')) : T_(mk[s.id] || PAD_ASK.all[s.id]);
  $('ps-where').textContent = end ? T_(mk.end) : !g.look.size ? T_('No controller yet. Press any button on it.') : g.at ? T_('Got it. Let go.') : g.again ? T_('That one is done already. Try another.') : T_(s.where);
  $('ps-pic').innerHTML = end ? padPic(t < 0 ? '' : t < 4 ? ['bottom', 'right', 'left', 'top'][t] : t < 8 ? 'sh' : t < 10 ? 'start' : t === 11 ? 'mv' : 'dpad', []) : padPic(s.id, got);
  $('ps-dots').innerHTML = PAD_STEPS.map((q, i) => `<i class="${i < g.step || (i === g.step && g.at) ? 'ok' : i === g.step ? 'on' : ''}"></i>`).join('');
  const id = end && g.look.size ? [...g.look].map(([, L]) => { const [n, m, c] = L.sig.split('|'), q = L.got; return `${n.slice(0, 90)} · ${m || 'no mapping'} · ${c} · ${['bottom', 'right', 'left', 'top'].map(k => q[k] ?? '-').join(' ')}`; }).join('  /  ') : '';
  $('ps-id').textContent = id; $('ps-id').hidden = !id;     // what the browser says of it, for whoever helps him
  $('ps-skip').hidden = end; $('ps-back').textContent = end ? T_('Start Again') : T_('Cancel'); $('ps-done').hidden = !end;
  if (end && $('ps-done').focus && (document.activeElement === document.body || document.activeElement === $('ps-skip'))) $('ps-done').focus({ preventScroll:true });   // Skip had the focus, and has gone
}
$('m-padset').hidden = true;                                 // closed until asked for (the test harness's stand-in elements start open)
$('b-padset').addEventListener('click', () => { ac(); padSetOpen(); });
$('ps-back').addEventListener('click', () => { if (!padSet) return; if (padSet.step < PAD_STEPS.length) { padSetClose(); return; } const { back, ring, inert } = padSet; padSet = null; for (const el of inert) el.inert = false; padSetOpen(); Object.assign(padSet, { back, ring }); });
$('ps-skip').addEventListener('click', () => { if (padSet && padSet.step < PAD_STEPS.length) { padSet.from = performance.now(); padSetStep(); } });
$('ps-done').addEventListener('click', () => { if (padSet) padSetDone(); });
window.addEventListener('keydown', e => {                    // while the card is open no key reaches the game: Escape is Cancel, Tab, Enter and Space are the browser's own
  if (!padSet) return;
  if (e.stopPropagation) e.stopPropagation();
  if (e.key === 'Escape') { if (e.preventDefault) e.preventDefault(); padSetClose(); }
}, true);

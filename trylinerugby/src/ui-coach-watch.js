/* =========================================================
   Head Coach's Watch screen (s-coach-watch; Stage 5, the owner's decisions of 21 Dec 2026; the rules in src/coach-watch.js). You look down
   on the whole pitch from the stand: the fourteen as numbered dots in their kit colours (the game's own pitch, no flags or crests), the
   match model's events played out at the speed you pick. Phone first, landscape: nothing covers the pitch, even at 568x320.
   - The top strip: the score, the clock, a momentum bar that swings to the side on top, Pause, the speed (Highlights to start with, then
     Normal and Fast: a tap moves it on) and Finish Now, which records the match as watching on would.
   - Beside the pitch: the three battles (Up Front, Halves, Out Wide), each Winning, Even or Losing and a button to its players with a match
     rating each; tackles made of attempted, possession and territory; Tactics (never on Kids; the owner, 26 Dec 2026): the team page's own
     Shape, Push and Style (tacRows, src/ui-coach-tactics.js), any of them changed at any time from the next phase, with whether they are
     working under them, and while they are open the push drawn on the pitch. Under the pitch, the live text (src/coach-live.js): what happens, by
     name, and between, a hint of what is working and what is not. A try flashes up over the pitch once, with the side, its colours and who scored.
   - Highlights: Fast between the big moments, Normal for about four seconds around a try, a long line break or a turnover in a 22.
   - Decisions (never on Kids; the rules in src/coach-watch.js): the slider over Tactics, Full Auto to Every Moment, moved at any time and
     remembered. At a penalty of yours it asks about, the match waits and the panel is the call: Posts, Corner and Tap, the assistant's marked.
   - Half time: the half-time talk's pop-up (Play's own three, the same draw; src/ui-coach-talk.js) over the momentum line so far, then Second Half. The break holds until
     Second Half is pressed, whatever panel is open (Tactics at half time included); the break is itself a stop, so Pause goes and Second
     Half always plays on. Full time: the whole line, and Result, the result's Full-Time Talk as after Play.
   - Every button is held for a moment as its panel comes up (careerTapEarly). A controller's ring reaches every button; Escape and B pause,
     or close the open panel, or at full time go on to the result; on the half-time card they do nothing (Second Half is chosen). With reduced motion asked for (the phone's setting), the dots jump.
   ========================================================= */
const HW = { normal:1/210, fast:4, slow:[0.012, 0.006], step:0.05, gap:5.2 };   // Normal: the whole 80 in 210s; Fast and Highlights' fast: x4; the slow window around a key moment (share before, after); a checkpoint every 5% of the match; gap: a dot's width in metres till the pitch is drawn (hwDraw)
/* A scene held before what comes at its moment (hwHold): the model gives a try and its conversion one moment (and a penalty goal and the
   kick-off after it, a penalty missed and the kick that clears it, golden point's call and its kick-off, the last play and the whistle), and
   the frame took them all before drawing, so the ticker went straight to the conversion and the dots to the kicker (the review). Seconds on
   the screen at Normal (Highlights is Normal there) and at Fast; the line break that scored, the last play before the whistle and a kick to
   touch before its lineout, half as long (0.8s, and 0.5s at Fast: every kick to touch has its lineout at its moment, so Kick to touch was
   never on the screen, 1,618 of 1,618 in the third review). Not held: a carry before the turnover or penalty at its breakdown, a set piece
   before what it gave (the later line says the same play, and a beat at each would add minutes at Fast). Past a half's hooter the model's clock stops at
   the half's end (its last play fitted in, hcmShare), so every phase played on comes at that one moment: each is held half a beat there,
   or eight carries and the try they made went by in one frame (the second review: 29 of 200 Tests showed a phase there for no time at
   all). Display only: the events, and so the result, are the model's. */
const HW_BEAT = { normal:1.6, fast:1 }, HW_HELD = { try:1, goal:1, wide:1, golden:1, break:0.5, touch:0.5, tap:0.5, whistle:0.5 };
const HW_HELD_BEFORE = { break:'try', touch:'lineout' };   // held only before this
const HW_SPEEDS = { key:K_('Highlights'), normal:K_('Normal##speed'), fast:K_('Fast##speed') };
/* The live text (the owner, 25 Dec 2026): a line stays up long enough to read, at every speed: read (seconds: a start, one more for so many letters, a
   Japanese one for two, between a least and a most), whatever comes in the meantime waiting its turn; only what the whole ground looks at (now) goes
   straight up. big: what may wait three events for its turn (wait), where a carry gives way to the next. After hint lines of play, a hint, if one is true;
   and one after rest seconds with nothing new to say. soon: about how long a carry's line takes to read (hwSoon). flash: how long a try's flash is up, the match held for it, so never two in a second. */
const HW_LIVE = { read:{ base:0.8, per:26, min:1.5, max:3.2 }, hint:2, rest:1, wait:3, soon:1.8, flash:1.2 };
const HW_NOW = { try:1, conv:1, miss:1, goal:1, wide:1, golden:1, half:1, full:1 }, HW_BIG = { break:1, error:1, turnover:1, penalty:1 }, HW_TOLD = { try:1, goal:1, golden:1, half:1, full:1 };   // told: a screen reader's, the rest would never stop
let hkW = null, hkWatchAt = -Infinity, hkWPanelAt = -Infinity;
const hwCalm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const hwShown = () => !!hkW && !$('s-coach-watch').hidden;
/* The crowd under Watch (boot.js matchBedWanted): while the match runs, never paused or at a break. */
const hcWatchBed = () => hwShown() && !hkW.paused && !hkW.brk && ['stats', 'tactics', 'unit', 'call'].includes(hkW.mode);

/* The two sides' colours for the bars and the charts, which lie on the dark panel: the kit where it shows there (HW_INK.see, a contrast);
   a dark colour (navy, maroon, bottle green) brightened till it does, so it is still the side's own; black or grey by its trim, else
   lightened. Never like the other side's kit, and theirs never like yours (HW_INK.apart, colorDist). A near-black or navy side's bars could
   not be seen (the live page, 23 Dec 2026). The dots keep the kit: they are ringed, on the grass. */
const HW_INK = { panel:'#17271d', chalk:'#f4f1e8', see:2.2, apart:70, grey:40 };
function hwInks(kit) {
  const see = c => (relLum(c) + 0.05)/(relLum(HW_INK.panel) + 0.05) >= HW_INK.see, apart = (a, b) => colorDist(a, b) >= HW_INK.apart;
  const ways = k => {
    const c = hexRgb(k.fill), up = [0.35, 0.5, 0.65, 0.8].map(u => mixHex(k.fill, HW_INK.chalk, u));
    const own = [1.3, 1.6, 2, 2.5, 3, 3.5].map(x => '#' + c.map(v => Math.min(255, Math.round(v*x)).toString(16).padStart(2, '0')).join(''));   // its own colour, brighter
    return [k.fill, ...(Math.max(...c) - Math.min(...c) < HW_INK.grey ? [k.trim, ...up] : [...own, ...up, k.trim])].filter(x => HEX.test(x || '') && see(x));
  };
  const A = ways(kit[0]), a = A.find(c => apart(c, kit[1].fill)) || A[0] || HW_INK.chalk;
  return [a, ways(kit[1]).find(c => apart(a, c)) || ['#e2483d', '#4f8fe0', HW_INK.chalk].find(c => apart(a, c))];
}

/* ---------- in and out ---------- */
/* Watch on the team sheet: locked past the free year as Play is, then kick-off. */
function hcWatchGo() {
  if (!hcGate(hcWatchGo)) return false;
  hkFix = hcFixNow(); hcLast = null;
  const m = hcWatchStart();
  if (!m) return false;
  hwOpen(m);
  return true;
}
function hwOpen(m) {
  const hc = hcJob(), f = hcAhead(hc), L = hc.live, me = f.teams[f.user], opp = f.teams[f.opp];
  hkW = { m, at:L.w.at || 0, p:0, beat:0, flash:0, live:null, speed:'key', paused:false, brk:false, mode:'stats', unit:0, kids:hkKids(), me, opp, kit:[{ fill:me.kit, trim:me.trim }, awayKit(me, opp)],
    names:hcSheetMen(hc, L.s && hcSheetOk(hc, L.s) ? L.s : hcSheet(hc)).xi.map(hcName), pos:null, ball:null, said:'', talk:null, mark:0, lastSaid:null, view:null };
  const k1 = hkW.kit[1]; hkW.worn = { id:opp.id, kit:k1.fill, trim:k1.trim, design:k1.design, hoops:k1.hoops, third:k1.third, edge:k1.edge };   // their shirt in the strip as worn: the change kit where the two clash, as the dots
  hkW.ink = hwInks(hkW.kit);
  hkW.ground = { ...(hcIsClub(hc) ? clubGroundSeen(hc, f) : { step:HW_ROWS.length - 1, fill:0.97, own:false }), home:f.home === f.user ? 0 : 1 };   // the ground round the pitch (hwStands)
  hkW.p = hkW.at ? m.events[hkW.at - 1].t : 0;
  hkW.live = { t:Infinity, need:0, wait:null, plays:0, used:{}, hint:null, last:[], tire:hcLiveTire(hcSheetMen(hc, L.s && hcSheetOk(hc, L.s) ? L.s : hcSheet(hc)).xi, hkW.kids) };
  $('hw-flash').hidden = true; $('hw-live').textContent = '';
  hwView();
  hkWatchAt = hkWPanelAt = performance.now();
  careerShow('s-coach-watch');
  hwRender();
}
/* Leaving a Test mid-Watch: nothing to do, the log is saved; the hub finishes it as watching on would (hcResolveLive). */
function hwFinish() {
  if (!hkW) return false;
  const card = hcWatchLive() ? hcWatchFinish() : hcLast;
  if (!card) return false;
  hkW = null;
  hcResultShow();
  if (card.res) menuSound(card.res > 0 ? 'cheer' : 'groan');
  return true;
}

/* ---------- the play ---------- */
function hwView() { hkW.view = hcWatchView(hkW.m.events, hkW.at); return hkW.view; }
/* Once a frame (boot.js frame, while the screen shows): the cursor on at the speed, each event reached shown, the dots moved, drawn. */
function hcWatchFrame(dt) {
  const W = hkW; if (!W) return;
  if (W.flash > 0 && (W.flash -= dt) <= 0) $('hw-flash').hidden = true;   // paused or not, a flash is over in its time
  const ev = W.m.events, n = ev.length;
  if (W.call) {}                                         // the match waits for the call
  else if (W.beat > 0 && !W.paused && !W.brk && W.mode !== 'full') W.beat -= dt;   // a scene held (hwHold): the clock and the cursor wait, the dots and the crowd go on
  else if (!W.paused && !W.brk && W.mode !== 'full' && W.at < n) {   // the half-time break (brk) holds until Second Half, whatever panel is open
    W.p += dt*HW.normal*hwRate(W);
    let changed = false, halved = false;
    while (W.at < n && ev[W.at].t <= W.p + 1e-9) {
      const e = ev[W.at++]; changed = true;
      hwSay(e);
      if (e.k === 'half') { W.mode = 'half'; W.brk = true; W.p = e.t; hkWPanelAt = performance.now(); hcWatchMark(W.at); W.mark = e.t; halved = true; break; }
      if (hcWatchLive() && hcWatchAsks(W.m, W.at)) { W.call = e.call; W.from = W.mode; W.mode = 'call'; W.p = e.t; W.live.wait = null; hwLiveUp(T_('Penalty · {0} m out', 100 - e.x), 0); hkWPanelAt = performance.now(); hcWatchMark(W.at); W.mark = e.t; menuSound('message'); break; }
      if (e.p || e.t - W.mark >= HW.step) { hcWatchMark(W.at); W.mark = e.t; }   // a score, or another twentieth of the match
      const hold = hwHold(e, ev[W.at]);
      if (hold) { W.beat = Math.max(hold*(W.speed === 'fast' ? HW_BEAT.fast : HW_BEAT.normal), e.k === 'try' ? HW_LIVE.flash : 0); W.p = e.t; break; }
    }
    if (W.at >= n) { hwWhistle(); changed = true; }
    if (changed) { hwView(); hwRender(); if (W.call && focusEl) setFocus(DEFAULT_FOCUS['s-coach-watch']()); }
    if (halved) hwTalkAsk();
  }
  if (!W.paused && !W.brk && !W.call && W.mode !== 'full') hwLive(dt);
  hwStep(dt);
  hwDraw();
  if (typeof crowdWatch === 'function') crowdWatch(hcWatchBed() ? hwExcite(W) : 0);
}
/* How long to hold a scene (a share of the beat; 0 for none) before the next event, when that one comes at the same moment: a try, a kick at
   goal, golden point's call, the line break that scored, a kick to touch before its lineout, the last play before the whistle, and any
   phase past a half's hooter (its clock stopped, hwCapped). */
function hwHold(e, next) {
  if (e.k === 'try') return HW_HELD.try;                 // always, for its flash (HW_BEAT, and never less than the flash: hcWatchFrame)
  if (!next || next.t > e.t + 1e-9) return 0;
  if (HW_HELD[e.k] && (!HW_HELD_BEFORE[e.k] || next.k === HW_HELD_BEFORE[e.k])) return HW_HELD[e.k];
  return next.k === 'half' || next.k === 'full' || hwCapped(e) ? HW_HELD.whistle : 0;
}
/* An event at its period's last moment: the model's clock past the hooter (the half's end, or golden point's), as it rounds it. */
const hwCapped = e => e.t >= Math.round(hcmShare(e.h, Infinity, GOLD_SHARE())*10000)/10000 - 1e-9;
/* The speed now: Fast, Normal, or in Highlights Fast but for the slow window round a key moment. */
function hwRate(W) {
  if (W.speed === 'normal') return 1;
  if (W.speed === 'fast') return HW.fast;
  const ev = W.m.events;
  for (let i = Math.max(0, W.at - 3); i < Math.min(ev.length, W.at + 12); i++) {
    const e = ev[i]; if (!hcWatchKey(e, ev[i + 1])) continue;
    if (W.p >= e.t - HW.slow[0] && W.p <= e.t + HW.slow[1]) return 1;
  }
  return HW.fast;
}
function hwWhistle() {
  const W = hkW; if (W.mode === 'full') return;
  W.mode = 'full'; W.paused = false; hkWPanelAt = performance.now();
  W.card = hcWatchLive() ? hcWatchFinish() : hcLast;   // recorded now: the job moves on whether or not Result is pressed
  if (W.card && W.card.res) menuSound(W.card.res > 0 ? 'cheer' : 'groan');
}
/* The ticker's line for an event, and the crowd's swell on a score. */
function hwWho(s, n) {
  const W = hkW;
  if (s === 0) return T_('No. {0} {1}##shirt number and name', n, W.names[n - 1] || '');
  return T_('{0} No. {1}##a side’s player, by shirt number', sideName(W.opp), n);
}
function hwLine(e) {
  const W = hkW;
  if (e.k === 'half') return T_('Half Time');
  if (e.k === 'full') return T_('Full Time');
  if (e.k === 'golden') return T_('Level at full time. The first score wins.');   // Golden Try is under the clock already, and a penalty wins it too
  const k = hcLiveKind(e); if (!k) return '';
  // the wording goes round, from the fixture's seed on, each time its kind is said, so none comes twice in a row
  const u = W.live.used, n = u[k] = (u[k] || 0) + 1, L = HC_LIVE[k];
  return T_(L[(W.m.seed + n) % L.length], hwLineOf(e, k));
}
const hwLineOf = (e, k) => (k === 'penalty' ? sideName(e.s === 0 ? hkW.me : hkW.opp) : hwWho(e.s, e.n));
/* How long a line takes to read, in seconds (HW_LIVE.read). */
function hwRead(text) { const R = HW_LIVE.read; return clamp(R.base + [...text].reduce((a, c) => a + (c > '\u2e7f' ? 2 : 1), 0)/R.per, R.min, R.max); }
/* A line up now: its words, whose it is (side 0 or 1, its colour at the line's edge; null for a hint), its time begun. */
function hwLiveUp(text, side, hint = null) {
  const L = hkW.live;
  hkW.said = text; hkW.saidOf = side; L.t = 0; L.need = hwRead(text); L.hint = hint;
  hwTick();
}
function hwTick() {
  const W = hkW, el = $('hw-tick'); if (el.textContent !== W.said) el.textContent = W.said;
  el.style.setProperty('--k', W.saidOf == null ? 'var(--chalk-dim)' : W.ink[W.saidOf]);
  el.classList.toggle('hint', !!W.live.hint);
}
/* The line's turn over (hwSay puts the great moments straight up): what waited, or after a couple of lines of play a hint. */
function hwLive(dt) {
  const W = hkW, L = W.live; L.t += dt;
  const hints = L.hint || L.t >= L.need ? hwHints() : [];
  if (L.hint && !hints.some(h => h.key === L.hint)) L.t = Math.max(L.t, L.need);   // no longer so: not a moment longer
  if (L.t < L.need) return;
  if (L.wait) { const now = W.m.events[W.at - 1]; if (now.s !== L.wait.e.s && now.k !== 'scrum') L.wait = null; }   // the other side plays on already (past a knock-on's scrum): not said late
  if (!L.wait || (L.plays >= HW_LIVE.hint && !L.wait.kind)) {
    const h = L.wait || L.t >= L.need + HW_LIVE.rest || (L.hint && !hints.some(q => q.key === L.hint)) ? hwHintNext(hints) : null;
    if (h) { L.plays = 0; hwLiveUp(h.text, null, h.key); L.last = [h.key, ...L.last].slice(0, 3); return; }
  }
  if (L.wait && (L.wait.kind || !W.said || !hwSoon())) { const e = L.wait.e; L.wait = null; L.plays++; hwLiveUp(hwLine(e), e.s); }
  else if (L.hint && !hints.some(q => q.key === L.hint)) hwLiveUp(hwLine(hwLastTold()), hwLastTold().s);
}
/* A break, a knock-on, a turnover or a penalty before a carry's line could be read: the carry's is not begun, so the bigger one goes up as it happens. It
   used to wait its turn, and "drops it" came with the other side already on the ball (played through, 25 Dec 2026: half of Highlights' knock-ons). As
   hwLasts, only when a line goes up is decided here. */
function hwSoon() {
  const W = hkW, ev = W.m.events, end = W.p + HW_LIVE.soon*HW.normal*(W.speed === 'normal' ? 1 : HW.fast);
  for (let i = W.at; i < ev.length && ev[i].t <= end; i++) if (HW_BIG[ev[i].k]) return true;
  return false;
}
/* The last thing that happened with a line of its own. */
const hwLastTold = () => { const W = hkW; for (let i = W.at - 1; i >= 0; i--) if (hcLiveKind(W.m.events[i])) return W.m.events[i]; return W.m.events[0]; };
function hwHints(at = hkW.at, view = hkW.view) {
  const W = hkW, w = hcWatchLive();
  return hcLiveHints(W.m.events, at, view, { tacs:W.kids || !w ? null : hcWatchTacs(w.w), tire:W.live.tire });
}
/* What comes while a hint would be up: how long it can stay, by key (seconds are the match's: secs*HW.normal at this speed), before a score or a call
   takes its place or it is no longer so. Only whether to put it up now or later is decided here; its words are of what has been shown. One
   hint in seven went before it could be read, some in the frame they came (the review, 25 Dec 2026). */
function hwLasts(key, secs, ahead) {
  const W = hkW, ev = W.m.events, end = W.p + secs*HW.normal*(W.speed === 'normal' ? 1 : HW.fast);
  for (let i = W.at; i < ev.length && ev[i].t <= end; i++) {
    const e = ev[i], next = ev[i + 1];
    if (HW_NOW[e.k] || (e.k === 'break' && next && next.k === 'try') || (hcWatchLive() && hcWatchAsks(W.m, i + 1))) return false;
    if (!(ahead[i] = ahead[i] || hwHints(i + 1, hcWatchView(ev, i + 1))).some(h => h.key === key)) return false;
  }
  return true;
}
/* The next hint: one not among the last three, each wording once a match (a player's, once for each), the kind said least first. */
function hwHintNext(hints) {
  const W = hkW, L = W.live, u = L.used, said = h => u['hint ' + h.id] || 0; if (L.none === W.at) return null;   // none would last from here: not asked again till the match moves on
  const list = hints.filter(h => !L.last.includes(h.key) && (u[h.key] || 0) < HC_HINTS[h.id][h.to].length).sort((a, b) => said(a) - said(b));
  const ahead = {};
  for (const h of list) {
    const words = HC_HINTS[h.id][h.to], n = (u[h.key] || 0) + 1, about = h.id === 'plan' ? T_(HC_TAC_NAME[hcWatchTacNow((hcWatchLive() || {}).w).push]) : h.n ? W.names[h.n - 1] : '';
    const text = T_(words[(W.m.seed + n + (h.n || 0)) % words.length], about);
    if (!hwLasts(h.key, hwRead(text), ahead)) continue;
    u[h.key] = n; u['hint ' + h.id] = said(h) + 1;
    return { key:h.key, text };
  }
  L.none = W.at; return null;
}
function hwSay(e) {
  const W = hkW, L = W.live, kind = HW_NOW[e.k] ? 2 : HW_BIG[e.k] ? 1 : hcLiveKind(e) ? 0 : -1, next = W.m.events[W.at];
  if (kind === 2 || (e.k === 'break' && next && next.k === 'try')) { L.wait = null; L.plays++; hwLiveUp(hwLine(e), e.s != null && e.n ? e.s : null); }
  else if (kind >= 0 && (!L.wait || kind >= L.wait.kind || W.at - L.wait.at > HW_LIVE.wait)) L.wait = { e, kind, at:W.at };
  if (HW_TOLD[e.k]) { const v = hcWatchView(W.m.events, W.at).score; $('hw-live').textContent = W.said + ' ' + sideName(W.me) + ' ' + v[0] + ', ' + sideName(W.opp) + ' ' + v[1]; }
  if (e.k === 'try') hwFlash(e);
  if (e.k === 'try' && typeof bedSwell === 'function') bedSwell(e.s === 0 ? 'roar' : 'cheer');
  if (e.k === 'try' && W.speed !== 'fast') menuSound(e.s === 0 ? 'cheer' : 'groan');
}
/* A try (the owner, 25 Dec 2026: "when you score a try, it should flash"): over the pitch and the panel, once, the word, the side in its own colours and
   who scored, for HW_LIVE.flash seconds, the match held for them (hwHold). It fades in and out; with reduced motion asked for it is simply there, then gone. */
function hwFlash(e) {
  const W = hkW, el = $('hw-flash'), k = W.kit[e.s], on = luma(k.fill) > 0.55 ? '#111111' : '#ffffff';
  el.style.cssText = `--kit:${k.fill};--trim:${HEX.test(k.trim) ? k.trim : on};--on:${on}`;
  el.innerHTML = `<b>${T_('Try')}</b><span class="hw-fs"><span data-fit>${esc(sideName(e.s === 0 ? W.me : W.opp))}</span></span><span class="hw-fw">${esc(hwWho(e.s, e.n))}</span>`;
  el.hidden = true; void el.offsetWidth; el.hidden = false; W.flash = HW_LIVE.flash; W.upFor = e.s;   // the crowd up for it too, if it is the home side's (hwStands)
  careerFit(el);
}
/* The crowd's excitement: the ball's nearness to the line its side attacks. */
function hwExcite(W) {
  const e = W.at ? W.m.events[W.at - 1] : null; if (!e) return 0;
  const to = e.s === 0 ? 100 - e.x : e.x;
  return clamp((50 - to)/45, 0, 1);
}

/* ---------- the dots ---------- */
/* Where everyone stands for an event, on the game's pitch (0 to 120 along, the try lines at 10 and 110; 0 to 70 across): the side on the
   ball attacking its way (your side, a, to the right), the man on it at the ball, his side spread behind, the other side's line in front,
   the tackler at the ball; set pieces bound and lined out; kick-offs and the breaks each side in its half; then pushed apart so no dot
   covers another's number (hwSpread). Display only. */
function hwPlace(e, i) {
  const r = hwSpot(e, i);
  hwSpread(r.p, r.car, (hkW && hkW.gap) || HW.gap);
  return r;
}
/* The dots pushed apart until no two overlap at the size they are drawn (gap: a dot's width in metres on this screen), the ball carrier
   held where the play puts him, all kept on the field. On a small phone a breakdown's forwards and their markers stood about 2 metres
   apart under 5 metres of dot: 3.8 of the 14 numbers hidden on average at 568x320, the carrier under another dot in 63 of 86 phases
   (the review). The same event always lands the same way. */
function hwSpread(p, car, gap) {
  const all = [];
  for (const s of [0, 1]) for (let i = 0; i < 7; i++) all.push({ q:p[s][i], fix:!!car && car[0] === s && car[1] === i + 1 });
  for (let it = 0; it < 40; it++) {
    let moved = false;
    for (let a = 0; a < all.length; a++) for (let b = a + 1; b < all.length; b++) {
      const A = all[a], B = all[b]; if (A.fix && B.fix) continue;
      let dx = B.q[0] - A.q[0], dy = B.q[1] - A.q[1], d = Math.hypot(dx, dy);
      if (d >= gap) continue;
      if (d < 1e-6) { dx = 0; dy = B.q[1] < 35 ? 1 : -1; d = 1; }   // one on the other: apart across the pitch, toward the middle
      const push = gap - Math.min(d, gap) + 0.02, wa = A.fix ? 0 : B.fix ? 1 : 0.5, n = Math.hypot(dx, dy);
      A.q[0] -= dx/n*push*wa; A.q[1] -= dy/n*push*wa; B.q[0] += dx/n*push*(1 - wa); B.q[1] += dy/n*push*(1 - wa);
      moved = true;
    }
    for (const o of all) { o.q[0] = clamp(o.q[0], 1, 119); o.q[1] = clamp(o.q[1], 1, 69); }
    if (!moved) break;
  }
}
/* How far across a run of yours goes while you push down a side: the lane of the shirt on the ball (hcChannelOf: 1 and 6 the left, at the top as you attack
   to the right; 3 and 7 the right). Null where nothing is pushed, and for everything else: anywhere across the pitch. */
function hwLane(e, i) {
  if (!hkW || !e || e.s !== 0 || !['tackle', 'break', 'error', 'try'].includes(e.k)) return null;
  const L = hcWatchLive(); if (!L || hcWatchTacNow(L.w, i - 1).push === 'centre') return null;
  return { left:16, centre:35, right:54 }[hcChannelOf(e.n)] ?? null;
}
function hwSpot(e, i) {
  const X = x => 10 + clamp(x, 0, 100), out = [[], []];
  const wave = Math.sin(i*0.9 + (hkW ? hkW.m.seed % 7 : 0)), lane = hwLane(e, i), lat = lane == null ? 35 + 22*wave : lane + 7*wave;
  if (!e || e.k === 'half' || e.k === 'full' || e.k === 'golden' || e.k === 'ko') {
    const kicker = e && e.k === 'ko' ? e.s : -1;
    for (const s of [0, 1]) for (let n = 1; n <= 7; n++) {
      const d = s === 0 ? -1 : 1, back = kicker === s ? 0 : kicker >= 0 ? 16 + (n > 4 ? 8 : 0) : 6 + (n > 4 ? 6 : 0);
      out[s][n - 1] = [60 + d*(1 + back), 8 + (n - 1)*9];
    }
    if (kicker >= 0) out[kicker][4] = [60 + (kicker === 0 ? -1 : 1), 35];   // the fly-half on the ball at the halfway spot
    return { p:out, ball:[60, 35], car:kicker >= 0 ? [kicker, 5] : null };
  }
  const s = e.s, o = 1 - s, d = s === 0 ? 1 : -1;
  let bx = X(e.x), by = clamp(lat, 9, 61);
  const side = by < 35 ? 1 : -1;                         // the open side: toward the middle
  if (e.k === 'lineout' || e.k === 'touch') {
    by = lat < 35 ? 1.5 : 68.5; const into = by < 35 ? 1 : -1;
    for (let n = 1; n <= 7; n++) {
      out[s][n - 1] = n <= 3 ? [bx - d*0.8, by + into*(4 + 2*n)] : [bx - d*(4 + 2*n), by + into*(8 + 6*(n - 3))];
      out[o][n - 1] = n <= 3 ? [bx + d*0.8, by + into*(4 + 2*n)] : [bx + d*(6 + 2*n), by + into*(8 + 6*(n - 3))];
    }
    out[s][1] = [bx, by];
    return { p:out, ball:[bx, by], car:[s, 2] };
  }
  if (e.k === 'scrum') {
    for (let n = 1; n <= 7; n++) {
      out[s][n - 1] = n <= 3 ? [bx - d*1, by + (n - 2)*1.4] : n === 4 ? [bx - d*0.6, by + 2.6] : [bx - d*(4 + 3*(n - 4)), by + side*(6*(n - 4))];
      out[o][n - 1] = n <= 3 ? [bx + d*1, by + (n - 2)*1.4] : n === 4 ? [bx + d*0.6, by - 2.6] : [bx + d*(6 + 2*(n - 4)), by + side*(6*(n - 4))];
    }
    return { p:out, ball:[bx, by + 1.6], car:[s, 4] };
  }
  if (e.k === 'try') bx = s === 0 ? 112 : 8;
  if (['conv', 'miss', 'goal', 'wide'].includes(e.k)) {
    const gx = s === 0 ? 110 : 10, kx = e.k === 'conv' || e.k === 'miss' ? gx - d*15 : bx;
    for (let n = 1; n <= 7; n++) { out[s][n - 1] = [kx - d*(8 + n), 20 + n*4]; out[o][n - 1] = [gx + d*2, 22 + n*3.5]; }
    out[s][e.n - 1] = [kx, 35];
    return { p:out, ball:[kx + d*0.8, 35], car:[s, e.n] };
  }
  // open play: the side on the ball spread behind it, the other side's line in front
  const att = [[-1.5, -2], [-2.2, 0], [-1.5, 2], [-3, 4], [-6, 9], [-8.5, 15], [-11, 21]];
  const def = [[2, -2], [2, 0.5], [2, 2.5], [2.5, 5], [3, 10], [3.5, 16], [12, 6]];
  for (let n = 1; n <= 7; n++) {
    out[s][n - 1] = [bx + d*att[n - 1][0], clamp(by + side*att[n - 1][1], 1, 69)];
    out[o][n - 1] = [bx + d*def[n - 1][0], clamp(by + side*def[n - 1][1], 1, 69)];
  }
  const cn = e.n;                                         // the player on the ball (a turnover's: the one who won it)
  if (cn >= 1 && cn <= 7) out[s][cn - 1] = [bx, by];
  if (e.d >= 1 && e.d <= 7 && e.k !== 'try') out[o][e.d - 1] = [bx + d*1.1, by + 0.4];
  if (e.k === 'error') out[o][(e.d || 2) - 1] = [bx + d*1.1, by];
  return { p:out, ball:[bx + d*0.6, by], car:cn >= 1 && cn <= 7 ? [s, cn] : null };
}
/* The dots moved toward where the last event shown puts them, quicker at a quicker speed; at once with reduced motion. */
function hwStep(dt) {
  const W = hkW, tgt = hwPlace(W.at ? W.m.events[W.at - 1] : null, W.at);
  W.car = tgt.car;
  if (!W.pos || hwCalm()) { W.pos = tgt.p.map(r => r.map(q => q.slice())); W.ball = tgt.ball.slice(); return; }
  const k = 1 - Math.exp(-dt*(W.paused ? 6 : 5*hwRate(W)));
  for (const s of [0, 1]) for (let i = 0; i < 7; i++) for (const j of [0, 1]) W.pos[s][i][j] += (tgt.p[s][i][j] - W.pos[s][i][j])*k;
  for (const j of [0, 1]) W.ball[j] += (tgt.ball[j] - W.ball[j])*Math.min(1, k*1.6);
}
/* The ground round the pitch, as it is built and as full as it is (clubGroundSeen, src/club-works.js; the owner, 26 Dec 2026: "You're upgrading the stadium,
   you're not really seeing much change because of it"): on every side with room for them, more rows for each step. First a line of people at the rail; then stands,
   their empty seats in the home side's colour, longer and deeper; a roof over the back rows from the third step, and the corners filled from the fourth. Painted
   once for a size (a watched match draws sixty times a second), again with the crowd on its feet while a try of the home side's is up. */
const HW_ROWS = [1, 2, 4, 6, 9], HW_SPAN = [0.72, 0.62, 0.84, 1, 1], HW_FOLK = ['#cbc9b9', '#d8d2c2', '#943526', '#466084', '#7d8f7f', '#996e3d', '#8c8271', '#c7a46a'];
let hwGround = null;
function hwStands(w, h, s, ox, oy, dpr) {
  const W = hkW, G = W.ground, up = !!(W.flash > 0 && W.upFor === G.home) && !hwCalm(), key = [w, h, G.step, Math.round(G.fill*100), G.home, W.kit[0].fill, W.kit[1].fill, up].join();
  if (hwGround && hwGround.key === key) return hwGround.canvas;
  const c = hwGround ? hwGround.canvas : document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext && c.getContext('2d'); if (!g) { hwGround = null; return null; }
  const home = W.kit[G.home], away = W.kit[1 - G.home], stand = G.step > 0, X = 120*s, Y = 70*s, apron = Math.max(3*dpr, 0.8*s), seat = mixHex(home.fill, '#13231a', 0.7), bank = '#22332a';
  // each side: its middle, along it, out from the pitch, its length, the room outside it
  const sides = [[ox + X/2, oy, 1, 0, 0, -1, X, oy], [ox + X/2, oy + Y, 1, 0, 0, 1, X, h - oy - Y], [ox, oy + Y/2, 0, 1, -1, 0, Y, ox], [ox + X, oy + Y/2, 0, 1, 1, 0, Y, w - ox - X]];
  sides.forEach(([mx, my, ax, ay, nx, ny, long, room], q) => {
    const avail = room - apron - dpr, most = HW_ROWS[HW_ROWS.length - 1], row = clamp(avail/most, 2.2*dpr, 1.1*s), fit = Math.floor(avail/row + 1e-6); if (fit < 1) return;
    const rows = fit >= most ? HW_ROWS[G.step] : Math.max(1, Math.round(fit*HW_ROWS[G.step]/most));   // where the biggest ground does not fit, a share of what does: every step is deeper than the last on any phone
    const at = (a, o) => [mx + ax*a + nx*o, my + ay*a + ny*o], bowl = G.step > 2, half = o => long*HW_SPAN[G.step]/2 + (bowl ? o : 0);
    const strip = (o0, o1, col) => { const e = half(o0), f = half(o1), P = [at(-e, o0), at(e, o0), at(f, o1), at(-f, o1)]; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = col; g.fill(); };
    const deep = apron + rows*row;
    if (stand) { strip(apron, deep, bank); strip(deep, deep + Math.max(dpr, 0.25*s), 'rgba(244,241,232,.34)'); }
    else strip(apron - 1.5*dpr, apron - 0.8*dpr, 'rgba(244,241,232,.5)');      // the rail
    for (let r = 0; r < rows; r++) {
      const o = apron + (r + 0.5)*row, e = half(o), gap = Math.max(row*0.92, 2.6*dpr), n = Math.floor(2*e/gap), rad = Math.min(row*0.4, gap*0.42);
      for (let i = 0; i < n; i++) {
        const a = -e + (i + 0.5)*2*e/n, k = i*7 + r*131 + q*977, aisle = stand && i % 14 === 13; if (aisle) continue;
        const [x, y] = at(a + (stand ? 0 : (turfHash(k, 3) - 0.5)*gap*0.7), o), here = turfHash(k, 11) < G.fill;
        if (!here) { if (stand) { g.fillStyle = seat; g.fillRect(x - rad*0.7, y - rad*0.7, rad*1.4, rad*1.4); } continue; }
        const them = q === 3 && a > e*0.5, fan = turfHash(k, 17); g.fillStyle = them ? away.fill : fan < 0.5 ? home.fill : fan < 0.62 ? home.trim : HW_FOLK[Math.floor(turfHash(k, 23)*HW_FOLK.length)];
        const jump = up && !them && turfHash(k, 29) < 0.6 ? row*0.3 : 0; g.beginPath(); g.arc(x, y - jump, rad, 0, Math.PI*2); g.fill();
        g.fillStyle = LOOK_SKIN[Math.floor(turfHash(k, 37)*LOOK_SKIN.length)]; g.beginPath(); g.arc(x, y - jump, rad*0.52, 0, Math.PI*2); g.fill();   // a face over the coat, or a navy side's people were lost against its seats
      }
    }
    if (G.step > 1 && rows > 2) { strip(apron + 2*row, deep, 'rgba(5,13,9,.24)'); strip(apron + 2*row, apron + 2*row + Math.max(dpr, 0.18*s), 'rgba(244,241,232,.42)'); }   // under a roof, its front edge
  });
  hwGround = { key, canvas:c };
  return c;
}
/* The pitch from above, as the match draws it (render-pitch.js drawPitch: its surround, its stripes, its lines and posts, each in-goal
   tinted with its side's kit), then the dots: kit colour, the shirt number in black or white for contrast, the ball carrier ringed. */
function hwDraw() {
  const cv = $('hw-pitch'), W = hkW; if (!cv || !W || !cv.getContext) return;
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width*dpr), h = Math.round(r.height*dpr);
  if (!w || !h) return;
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const g = cv.getContext('2d'); if (!g) return;
  const s = Math.min(w/124, h/74), ox = (w - 120*s)/2, oy = (h - 70*s)/2, P = (x, y) => [ox + x*s, oy + y*s];
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = C.surround; g.fillRect(0, 0, w, h);
  const round = W.ground && hwStands(w, h, s, ox, oy, dpr); if (round) g.drawImage(round, 0, 0);
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? C.grassA : C.grassB; g.fillRect(ox + i*10*s, oy, 10*s + 0.5, 70*s); }
  g.globalAlpha = 0.14; g.fillStyle = W.kit[0].fill; g.fillRect(ox, oy, 10*s, 70*s); g.fillStyle = W.kit[1].fill; g.fillRect(ox + 110*s, oy, 10*s, 70*s); g.globalAlpha = 1;
  g.strokeStyle = C.line; g.lineWidth = Math.max(1, 0.32*s);
  const line = (x0, y0, x1, y1) => { const a = P(x0, y0), b = P(x1, y1); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  g.strokeRect(ox, oy, 120*s, 70*s);
  for (const x of [10, 110, 32, 88, 60]) line(x, 0, x, 70);
  g.setLineDash([2*s, 2*s]); for (const x of [50, 70, 15, 105]) line(x, 0, x, 70);
  g.setLineDash([s, 4*s]); for (const y of [5, 15, 55, 65]) line(10, y, 110, y);
  g.setLineDash([]);
  g.strokeStyle = '#f7f5ee'; g.lineWidth = Math.max(1.5, 0.5*s);
  for (const px of [10, 110]) line(px, 32.2, px, 37.8);
  if (W.mode === 'tactics' && hcWatchLive()) {             // where they push, on the pitch while it is chosen: you attack to the right, so your left is the top
    const push = hcWatchTacNow(hcWatchLive().w).push, d = 3.2*s;
    g.strokeStyle = g.fillStyle = C.ctrl; g.globalAlpha = 0.85; g.lineWidth = Math.max(2, 0.9*s); g.lineCap = 'round';
    for (const y of { left:[9], centre:[35], right:[61], flanks:[9, 61] }[push]) { const a = P(46, y), b = P(84, y); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] - d, b[1]); g.stroke(); g.beginPath(); g.moveTo(b[0] + d*0.4, b[1]); g.lineTo(b[0] - d, b[1] - d*0.72); g.lineTo(b[0] - d, b[1] + d*0.72); g.closePath(); g.fill(); }
    g.globalAlpha = 1; g.lineCap = 'butt';
  }
  if (!W.pos) return;
  const rad = Math.max(7*dpr, 1.9*s), font = Math.round(rad*1.15);
  W.gap = 2.08*rad/s;                                    // the dots' width in metres here, for hwSpread: none covers another's number
  g.font = `900 ${font}px ${getComputedStyle(document.documentElement).getPropertyValue('--body') || 'sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const car = W.car ? [W.car[0], W.car[1] - 1] : null, order = [];
  for (const side of [1, 0]) for (let i = 0; i < 7; i++) if (!car || car[0] !== side || car[1] !== i) order.push([side, i]);
  if (car) order.push(car);                              // the ball carrier drawn last, on top
  for (const [side, i] of order) {
    const [x, y] = P(W.pos[side][i][0], W.pos[side][i][1]), fill = W.kit[side].fill;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI*2); g.fillStyle = fill; g.fill();
    g.lineWidth = Math.max(1.5, rad*0.18); g.strokeStyle = car && car[0] === side && car[1] === i ? C.ctrl : C.outline; g.stroke();
    g.fillStyle = luma(fill) > 0.55 ? '#111111' : '#ffffff'; g.fillText(String(i + 1), x, y + font*0.05);
  }
  let [bx, by] = P(W.ball[0], W.ball[1]);
  if (car) {                                             // the ball at the carrier's edge, never over his number
    const [cx, cy] = P(W.pos[car[0]][car[1]][0], W.pos[car[0]][car[1]][1]); let dx = bx - cx, dy = by - cy, d = Math.hypot(dx, dy);
    if (d < rad*1.05) { if (d < 1e-6) { dx = car[0] === 0 ? 1 : -1; dy = 0; d = 1; } bx = cx + dx/d*rad*1.05; by = cy + dy/d*rad*1.05; }
  }
  if (W.call && W.call.g) { const a = P(W.ball[0], W.ball[1]), b = P(110, 35); g.strokeStyle = C.line; g.lineWidth = Math.max(1.5, 0.35*s); g.setLineDash([1.6*s, 1.2*s]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); }   // the kick on offer
  g.beginPath(); g.ellipse(bx, by, rad*0.55, rad*0.36, 0.5, 0, Math.PI*2); g.fillStyle = '#f2e6c8'; g.fill(); g.lineWidth = Math.max(1, rad*0.12); g.strokeStyle = C.outline; g.stroke();
}
/* The momentum line, at half time and full time: your side's above the middle, theirs below, the half marked. */
function hwChart(cv) {
  const W = hkW; if (!cv || !cv.getContext || !W) return;
  const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), w = Math.round(r.width*dpr), h = Math.round(r.height*dpr);
  if (!w || !h) return;
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); if (!g) return;
  const line = W.view.line, end = Math.max(1, line.length ? line[line.length - 1][0] : 1), X = t => 4*dpr + (w - 8*dpr)*clamp(t/end, 0, 1), Y = v => h/2 - v*(h/2 - 3*dpr);
  g.fillStyle = C.surround; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(244,241,232,.35)'; g.lineWidth = dpr; g.beginPath(); g.moveTo(0, h/2); g.lineTo(w, h/2); g.stroke();
  g.setLineDash([3*dpr, 3*dpr]); g.beginPath(); g.moveTo(X(0.5), 0); g.lineTo(X(0.5), h); g.stroke(); g.setLineDash([]);
  for (const side of [0, 1]) {
    g.beginPath(); g.moveTo(X(0), h/2);
    for (const [t, v] of line) g.lineTo(X(t), Y(side === 0 ? Math.max(0, v) : Math.min(0, v)));
    g.lineTo(X(line.length ? line[line.length - 1][0] : 0), h/2); g.closePath();
    g.globalAlpha = 0.75; g.fillStyle = W.ink[side]; g.fill(); g.globalAlpha = 1;
  }
  g.strokeStyle = C.line; g.lineWidth = 1.5*dpr; g.beginPath();
  line.forEach(([t, v], i) => (i ? g.lineTo(X(t), Y(v)) : g.moveTo(X(t), Y(v)))); g.stroke();
}

/* ---------- the strip and the panel ---------- */
function hwRender() {
  const W = hkW; if (!W) return;
  const v = W.view, last = W.at ? W.m.events[W.at - 1] : null, next = W.m.events[W.at] || last;
  $('hw-score').innerHTML = `<span class="hw-team">${jersey(W.me)}<b>${v.score[0]}</b></span><span class="hw-dash">–</span><span class="hw-team r"><b>${v.score[1]}</b>${jersey(W.worn)}</span>`;
  $('hw-score').setAttribute('aria-label', `${sideName(W.me)} ${v.score[0]}, ${sideName(W.opp)} ${v.score[1]}`);
  const ck = hcWatchClock(W.brk || W.mode === 'full' ? last : { t:W.p, h:next ? (next.k === 'half' ? 1 : next.h) : 1 });
  $('hw-clock').textContent = hcWatchClockText(ck.mins);
  $('hw-half').textContent = W.brk ? T_('Half Time') : W.mode === 'full' ? T_('Full Time') : ck.h >= 3 ? T_('Golden Try') : ck.h === 2 ? T_('2nd Half') : T_('1st Half');
  const mom = clamp(v.mom, -1, 1);
  $('hw-mom-bar').style.cssText = `--a:${W.ink[0]};--b:${W.ink[1]};left:${mom >= 0 ? 50 : 50 + 50*mom}%;width:${Math.abs(50*mom)}%;background:${mom >= 0 ? W.ink[0] : W.ink[1]}`;
  $('hw-mom').setAttribute('aria-label', T_('Momentum: {0}', mom > 0.15 ? sideName(W.me) : mom < -0.15 ? sideName(W.opp) : T_('Even##a battle on the pitch')));
  const pz = $('hw-pause'); pz.textContent = W.paused ? T_('Resume') : T_('Pause'); pz.setAttribute('aria-pressed', String(W.paused)); pz.hidden = W.brk || W.mode === 'full';
  $('hw-speed').innerHTML = `<span data-fit>${T_(HW_SPEEDS[W.speed])}</span>`; $('hw-speed').hidden = W.mode === 'full';
  $('hw-finish').hidden = W.mode === 'full';
  hwTick();
  // Escape and B: the open panel's Back, else Pause (Result at full time; nothing on the half-time card, the break already a stop)
  if (W.mode === 'stats' || W.mode === 'call') pz.dataset.back = ''; else delete pz.dataset.back;
  // the panel moved on in place when only its words, numbers and bars changed (hwMorph: every button stays the one pressed); drawn afresh
  // for a new shape, wired, and a controller's ring kept on the same button
  const side = $('hw-side'), html = hwPanel(W, v);
  if (W.drawn !== html) {
    const ring = focusEl && side.contains && side.contains(focusEl) ? hwRingKey(focusEl) : null;
    W.drawn = html;
    if (hwMorph(side, html)) { hwWire(); if (ring) setFocus(hwQ(ring) || DEFAULT_FOCUS['s-coach-watch']()); }
  }
  if (W.mode === 'half' || W.mode === 'full') hwChart($('hw-chart'));
  careerFit($('s-coach-watch'));
}
function hwPanel(W, v) {
  const hc = hcJob(), L = hcWatchLive(hc), t = L ? hcWatchTacNow(L.w) : HC_TAC0;
  const half = W.mode === 'half', tac = W.kids ? '' : `<button class="btn hw-tac${half ? ' two' : ''}" id="hw-tac"${L ? '' : ' disabled'}><span class="lbl" data-fit>${T_('Tactics')}</span><b data-fit${half ? '="wrap"' : ''}>${tacSay(t)}</b></button>`;   // at half time it shares its row with Second Half, so its three words may take two lines
  if (W.mode === 'tactics') {
    return `<p class="lbl hw-ph" data-fit>${T_('Tactics')}</p><div class="hw-tacs">${tacRows(t, 'hw-t', 'data-fit')}</div>
      <p class="hw-said" id="hw-said" role="status" data-fit="wrap">${esc(hwTacSay(L))}</p>
      <button class="btn primary hw-go" id="hw-back" data-back><span data-fit>${W.brk ? T_('Back') : T_('Back to the Match')}</span></button>`;
  }
  if (W.mode === 'unit') {
    const u = HC_WATCH_UNITS[W.unit], b = v.battles[W.unit];
    const rows = u.n.map(n => `<li><b>${n}</b><span data-fit>${esc(W.names[n - 1] || '')}</span><em>${hcWatchRating(v.deeds['0-' + n]).toFixed(1)}</em></li>`).join('');
    return `<p class="lbl hw-ph" data-fit>${T_(u.name)} · ${T_(HC_WATCH_STATES[b.state])}</p><ul class="hw-unit">${rows}</ul>
      <button class="btn hw-back" id="hw-back" data-back>${T_('Back')}</button>`;
  }
  if (W.mode === 'half') {
    return `<p class="lbl hw-ph" data-fit>${T_('Half Time')}</p><canvas class="hw-chart big" id="hw-chart" aria-hidden="true"></canvas>
      <div class="hw-foot">${tac}<button class="btn primary hw-go" id="hw-go"><span data-fit>${T_('Second Half')}</span></button></div>`;
  }
  if (W.mode === 'call') {
    const c = W.call, gain = c.m > 2 ? T_('{0} m gained', c.m) : T_('5 m from the line');
    const row = (k, says) => `<button class="btn hw-call" data-call="${k}"${k === c.a ? ' data-own' : ''}><span class="hw-ct"><b data-fit>${T_(HC_CALL.names[k])}</b>${k === c.a ? `<span class="lbl" data-fit>${T_('Assistant##the assistant coach’s choice')}</span>` : ''}</span><span class="hw-cs" data-fit="wrap">${says}</span></button>`;
    return `<p class="lbl hw-ph" role="status" data-fit>${T_('Your Call')}</p><div class="hw-calls">${c.g ? row('posts', T_('3 points · {0}% chance', c.g)) : ''}${row('corner', c.z ? T_('{0}, then the whistle##metres gained', gain) : T_('{0}, then a lineout##metres gained', gain))}${row('tap', T_('Run it from here'))}</div>`;
  }
  if (W.mode === 'full') {
    return `<p class="lbl hw-ph" data-fit>${T_('Full Time')}</p><canvas class="hw-chart big" id="hw-chart" aria-hidden="true"></canvas>
      <div class="hw-foot"><button class="btn primary hw-go" id="hw-go" data-back><span data-fit>${T_('Result')}</span></button></div>`;
  }
  const bat = HC_WATCH_UNITS.map((u, i) => { const b = v.battles[i]; return `<button class="btn hw-bat ${b.state}" data-unit="${i}"><span class="hw-bt"><span class="lbl" data-fit>${T_(u.name)}</span><b data-fit>${T_(HC_WATCH_STATES[b.state])}</b></span><span class="hw-bb" aria-hidden="true"><i style="width:${Math.round(100*b.share)}%;background:${W.ink[0]}"></i><i style="background:${W.ink[1]}"></i></span></button>`; }).join('');
  const tk = v.tackles, pair = (a, b) => `<b>${a}</b><span>${b}</span>`;
  return `<div class="hw-bats">${bat}</div>
    <dl class="hw-stats${W.kids ? '' : ' few'}"><div><dt data-fit>${T_('Tackles')}</dt><dd>${pair(`${tk[0].made}/${tk[0].att}`, `${tk[1].made}/${tk[1].att}`)}</dd></div>
    <div><dt data-fit>${T_('Possession')}</dt><dd>${pair(v.possession[0] + '%', v.possession[1] + '%')}</dd></div>
    <div><dt data-fit>${T_('Territory')}</dt><dd>${pair(v.territory[0] + '%', v.territory[1] + '%')}</dd></div></dl>
    ${W.kids ? '' : `<label class="hw-dec"><span class="hw-bt"><span class="lbl" data-fit>${T_('Decisions')}</span><b data-fit>${T_(HC_CALL.modes[settings.calls])}</b></span><input type="range" id="hw-dec" class="hw-range" min="0" max="2" step="1" value="${settings.calls}" aria-label="${T_('Decisions')}" aria-valuetext="${T_(HC_CALL.modes[settings.calls])}"><span class="hw-ends" aria-hidden="true"><span data-fit>${T_(HC_CALL.modes[0])}</span><span data-fit>${T_(HC_CALL.modes[2])}</span></span></label>`}
    <div class="hw-foot">${tac}</div>`;
}
/* The panel brought up to date in place. Drawn afresh with innerHTML at nearly every event (the tackle counts and the bars change), a mouse
   click whose press and release straddled a redraw went to the panel and was lost, about one in four on Tactics or a battle (the review).
   When the new markup has the same shape (the same elements, ids and data- keys, in the same order) only the text and the attributes that
   changed are set, so every button stays the element pressed; the controller's ring (padfocus), careerFit's sizes on data-fit and a
   chart's drawn size stay. Otherwise, and where there is no real page (the tools' stand-in), drawn afresh: true, to be wired. */
function hwMorph(box, html) {
  const t = typeof document.createElement === 'function' ? document.createElement('template') : null;
  if (!t || !t.content || !box.childNodes) { box.innerHTML = html; return true; }
  t.innerHTML = html;
  const key = n => (n.nodeType === 1 ? n.nodeName + '#' + n.id + '|' + [...n.attributes].map(a => a.name).filter(a => a.startsWith('data-')).sort().join() : String(n.nodeType));
  const same = (a, b) => a.childNodes.length === b.childNodes.length && [...a.childNodes].every((c, i) => key(c) === key(b.childNodes[i]) && same(c, b.childNodes[i]));
  if (!same(box, t.content)) { box.innerHTML = html; return true; }
  const keep = (a, name) => (name === 'style' && a.hasAttribute('data-fit')) || (a.nodeName === 'CANVAS' && (name === 'width' || name === 'height'));
  const held = a => tacHeld && tacHeld.on && tacHeld.line === a;   // a tactics line whose knob is in the hand (src/ui-coach-tactics.js): left as it is
  const sync = (a, b) => {
    if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
    const ring = a.classList.contains('padfocus');
    if (!held(a)) for (const { name } of [...a.attributes]) if (!b.hasAttribute(name) && !keep(a, name) && !(ring && name === 'class')) a.removeAttribute(name);
    if (!held(a)) for (const { name, value } of [...b.attributes]) { const v = ring && name === 'class' ? value + ' padfocus' : value; if (a.getAttribute(name) !== v) a.setAttribute(name, v); }
    if (ring && !a.classList.contains('padfocus')) a.classList.add('padfocus');
    a.childNodes.forEach((c, i) => sync(c, b.childNodes[i]));
  };
  box.childNodes.forEach((c, i) => sync(c, t.content.childNodes[i]));
  return false;
}
const hwQ = sel => (typeof document.querySelector === 'function' ? document.querySelector('#hw-side ' + sel) : null);
const hwRingKey = el => (el.id ? '#' + el.id : ['tac', 'v', 'unit', 'call'].map(k => (el.dataset[k] != null ? `[data-${k}="${el.dataset[k]}"]` : '')).join('') || null);
const hwHeld = e => careerTapEarly(e, Math.max(hkWatchAt, hkWPanelAt));
function hwWire() {
  const side = $('hw-side'), each = (sel, f) => { for (const b of side.querySelectorAll ? side.querySelectorAll(sel) : []) b.addEventListener('click', e => { if (!hwHeld(e)) f(b); }); };
  each('[data-unit]', b => hwPanelSet('unit', +b.dataset.unit));
  each('#hw-tac', () => hwPanelSet('tactics'));
  each('#hw-back', () => hwPanelSet(hkW.brk ? 'half' : 'stats'));
  each('[data-tac]', b => { const p = tacPress(b, hwTacNow()); if (p) hwTac(...p); });
  each('[data-call]', b => hwCall(b.dataset.call));
  const dec = hwQ('#hw-dec');
  if (dec && dec.addEventListener) { dec.addEventListener('input', () => hwDecide(+dec.value)); dec.addEventListener('click', () => { if (navPressing) hwDecide((settings.calls + 1) % 3); }); }   // a controller's A moves it on, its Left and Right step it (hwNav)
  each('#hw-go', () => { if (hkW.mode === 'full') hwFinish(); else hwSecondHalf(); });
}
function hwPanelSet(mode, unit) {
  const W = hkW; if (!W) return;
  if (mode === 'tactics' && (W.kids || !hcWatchLive())) return;
  if (W.call) mode = 'call';                             // the call waits, whatever is pressed
  if (W.brk ? mode !== 'half' && mode !== 'tactics' : mode === 'half') mode = W.brk ? 'half' : 'stats';   // at half time only its card or Tactics, till Second Half
  W.mode = mode; if (unit != null) W.unit = unit;
  hkWPanelAt = performance.now();
  hwRender();
  const first = mode === 'tactics' ? hwQ('[aria-pressed="true"]') : mode === 'unit' ? hwQ('#hw-back') : mode === 'half' ? hwQ('#hw-go') : hwQ('#hw-tac') || hwQ('[data-unit]');
  if (focusEl && first) setFocus(first);              // a controller's ring follows into the panel and back
}
/* One of the tactics picked: from the next phase, the match recomputed (what was shown stands). At any time, as often as you like. */
const hwTacNow = () => { const L = hcWatchLive(); return L ? hcWatchTacNow(L.w) : HC_TAC0; };
function hwTac(key, v) {
  const W = hkW; if (!W) return false;
  const r = hcWatchTac(key, v, W.at);
  if (!r || !r.ok) return false;
  W.m = hcWatchMatch(); hwView(); menuSound('magnet');
  hwRender();
  return true;
}
/* Under them, that a change is in from the next phase, till that phase comes; then whether they are working (hcTacWorking, src/coach-live.js: read from
   what has been shown since the push came in), with the line breaks down the side they push, or that it is early. */
function hwTacSay(L) {
  const W = hkW, lv = L ? L.w.lv : [];
  if (lv.length && lv[lv.length - 1].e >= W.at) return T_('From the next phase.');
  const w = L ? hcTacWorking(W.m.events, W.at, hcWatchTacs(L.w)) : null;
  if (!w) return T_('Too early to say.');
  const n = w.breaks, on = w.channel === 'left' ? TN_(n, '{0} line break down the left', '{0} line breaks down the left') : w.channel === 'right' ? TN_(n, '{0} line break down the right', '{0} line breaks down the right')
    : w.channel === 'flanks' ? TN_(n, '{0} line break out wide', '{0} line breaks out wide') : TN_(n, '{0} line break##the whole side, no side of the pitch favoured', '{0} line breaks##the whole side, no side of the pitch favoured');
  return w.id === 'good' ? T_('Working: {0}.##the tactics, and what they have brought', on) : w.id === 'poor' ? T_('Not working: {0}.##the tactics, and what they have brought', on) : T_('Even so far: {0}.##the tactics, and what they have brought', on);
}
/* The call made: the match recomputed from the penalty (what was shown stands), and on at once, paused or not, as Second Half does; back in
   Tactics if it was open. */
function hwCall(c) {
  const W = hkW; if (!W || !W.call || !hcWatchCall(c, W.at)) return false;
  W.call = null; W.m = hcWatchMatch(); W.mode = W.from === 'tactics' ? 'tactics' : 'stats'; W.paused = false; hwLiveUp(T_(HC_CALL.names[c]), 0);
  hkWPanelAt = performance.now(); menuSound('magnet'); hwView(); hwRender();
  if (focusEl) setFocus((W.mode === 'tactics' && hwQ('[aria-pressed="true"]')) || DEFAULT_FOCUS['s-coach-watch']());   // back in Tactics, the ring too: it went to the speed button
  return true;
}
/* The Decisions slider moved. */
function hwDecide(n) {
  if (n === settings.calls || !hkW || hkW.kids || !hcCallsSet(n)) return false;
  menuSound('press'); hwRender(); const r = hwQ('#hw-dec'); if (r) r.value = String(n);
  return true;
}
/* A controller's Left and Right on the slider: a stop at a time, never off it sideways. */
function hwNav(el, dx, dy) { if (!el || el.id !== 'hw-dec' || !dx || dy) return null; hwDecide(clamp(settings.calls + dx, 0, 2)); return el; }
/* The half-time talk's pop-up, up with the whistle (src/ui-coach-talk.js), and what is said in it: the match recomputed with the second half's mood. */
function hwTalkAsk() {
  const W = hkW; if (!W || W.talk || !hcWatchTalkOn(W.at)) return false;
  const L = hcWatchLive();
  return hcTalkAsk({ half:true, score:W.view.score.slice(), seed:hcSeedFor(hcJob(), L.kind, L.round), me:W.me, opp:W.opp, men:W.names, give:hwTalk, next:() => $('hw-go') });
}
function hwTalk(id) {
  const W = hkW; if (!W || !W.brk || W.talk) return null;
  const said = hcWatchTalk(id, W.at);
  if (!said) return null;
  W.talk = { ...said, kind:'half' }; W.m = hcWatchMatch(); hwView();
  hwRender();
  return W.talk;
}
/* Second Half: play on at once, never paused, the cursor on to the second half's kick-off (the first half's clock past its hooter is no wait). */
function hwSecondHalf() {
  const W = hkW; if (!W || !W.brk) return;
  hcTalkShut();
  W.mode = 'stats'; W.brk = false; W.paused = false;
  const ko = W.m.events[W.at]; if (ko && ko.t > W.p) W.p = ko.t;
  hkWPanelAt = performance.now(); hwRender();
  if (focusEl) setFocus(DEFAULT_FOCUS['s-coach-watch']());
}
/* The game's pause (ui-menus.js pause: the window losing the focus, the page hidden or left, the phone turned upright under Turn Your Phone
   Sideways) stops Watch as its own Pause does, Resume on the button, and it stays stopped till Resume is pressed (or a call is made), as Play's
   pause card does; the half-time break and full time are stops already. True when Watch is the screen (the game's pause then has nothing else to
   stop). */
function hcWatchHold() {
  const W = hkW; if (!hwShown()) return false;
  if (!W.paused && !W.brk && W.mode !== 'full') { W.paused = true; hwRender(); }
  return true;
}
/* The page hidden or left (ui-menus.js pageHidden, on visibilitychange and on pagehide, as Play's checkpoint is saved): the checkpoint at
   the event shown. Before, only a hidden document saved it, and an iPhone may send pagehide alone (the third review). */
function hcWatchPageHidden() {
  const W = hkW; if (!hwShown() || W.mode === 'full') return false;
  return hcWatchMark(W.at);
}
function hwPauseTap() { const W = hkW; if (!W || W.brk || W.mode === 'full') return; W.paused = !W.paused; hwRender(); }
function hwSpeedTap() { const W = hkW; if (!W) return; const k = Object.keys(HW_SPEEDS); W.speed = k[(k.indexOf(W.speed) + 1) % k.length]; hwRender(); }
/* The keyboard's Escape, as a controller's B (navBack): the open panel's Back, else Pause or play on, at full time the result. On menus the
   keyboard's Escape is not routed to Back for one player, so the screen listens for it itself. */
function hwEscape() {
  const W = hkW; if (!W) return false;
  if (W.mode === 'tactics' || W.mode === 'unit') hwPanelSet(W.brk ? 'half' : 'stats');
  else if (W.mode === 'full') hwFinish();
  else if (W.mode === 'stats' || W.mode === 'call') hwPauseTap();
  else return false;                                     // half time: the talk or Second Half, chosen
  return true;
}
window.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || e.defaultPrevented || e.repeat || !hwShown() || (typeof navLayer === 'function' && navLayer() !== $('s-coach-watch'))) return;
  if (hwEscape() && e.preventDefault) e.preventDefault();
});
$('hw-pause').addEventListener('click', e => { if (!careerTapEarly(e, hkWatchAt)) { hwPauseTap(); tapHold($('hw-pause')); } });   // tapHold (src/career-life.js): it says Resume now, so the second of a quick double tap does not take the first back
$('hw-speed').addEventListener('click', e => { if (!careerTapEarly(e, hkWatchAt)) hwSpeedTap(); });
$('hw-finish').addEventListener('click', e => { if (!careerTapEarly(e, hkWatchAt)) hwFinish(); });
tacDrag($('hw-side'), { since:() => Math.max(hkWatchAt, hkWPanelAt), now:hwTacNow, set:hwTac });
DEFAULT_FOCUS['s-coach-watch'] = () => (hkW && hkW.mode === 'call' ? hwQ('[data-own]') || $('hw-speed') : hkW && hkW.mode === 'half' ? $('hw-go') : hkW && hkW.mode === 'full' ? $('hw-go') : $('hw-tac') || $('hw-speed'));

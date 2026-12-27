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
   - Decisions (never on Kids; the rules in src/coach-watch.js and src/coach-calls.js): the slider over Tactics, Full Auto to Every Moment, moved at any time and
     remembered. At a moment it asks about, the match waits and the panel is the card for it (look B, the owner, 26 Dec 2026: "I like it"):
     a scrum of yours (Left, Keep Hold, Right, as they lie on the pitch, the three ways out of it drawn there, the one under the finger or the ring in
     gold), a man of yours through (on with it himself, or the pass), a penalty of yours (Posts, Corner, Tap and Scrum, the assistant's marked). The
     words and numbers are the question's own (hcWatchAsk); the line under the pitch says the call as it is made, the run goes the way called, a
     try from it says Your Call on its flash, and full time names the one that mattered most (hcWatchCredit). Nothing here moves the match.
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
const HW_LOST = 0.75;                                     // a scrum you called and lost, a share of the beat: no other set piece is held (above)
const HW_RUN = { normal:1.4, fast:0.9 };                 // seconds from a call at a scrum, or of a man through, to what comes of it: at the least, and in Highlights about so many whatever its clock (Keep Hold's is three times a run's), so the line that says it is read and the run is seen
const HW_SPEEDS = { key:K_('Highlights'), normal:K_('Normal##speed'), fast:K_('Fast##speed') };
/* The live text (the owner, 25 Dec 2026): a line stays up long enough to read, at every speed: read (seconds: a start, one more for so many letters, a
   Japanese one for two, between a least and a most), whatever comes in the meantime waiting its turn; only what the whole ground looks at (now) goes
   straight up. big: what may wait three events for its turn (wait), where a carry gives way to the next. After hint lines of play, a hint, if one is true;
   and one after rest seconds with nothing new to say. soon: about how long a carry's line takes to read (hwSoon). flash: how long a try's flash is up, the match held for it, so never two in a second. */
const HW_LIVE = { read:{ base:0.8, per:26, min:1.5, max:3.2 }, hint:2, rest:1, wait:3, soon:1.8, flash:1.2, yours:2 };   // yours: a flash that says Your Call as well, long enough to read both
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
  hkW.his = HW_HIS[hcCat(hc)]; hkW.asked = {}; hkW.made = (L.w.cl || []).slice(); hkW.across = {}; hkW.ran = hkW.press = hkW.credit = null;   // the calls (below): the words of the men's game or the women's; each question by its event; every call made (hwLog); how far across the pitch a run was called; the call last made; the button under a finger; what they brought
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
      const e = ev[W.at++], q = hcWatchLive() && hcWatchAsk(W.m, W.at); changed = true;
      if (q) { W.p = e.t; hwAsk(q); hcWatchMark(W.at); W.mark = e.t; break; }
      hwSay(e);
      if (e.k === 'half') { W.mode = 'half'; W.brk = true; W.p = e.t; hkWPanelAt = performance.now(); hcWatchMark(W.at); W.mark = e.t; halved = true; break; }
      if (e.p || e.t - W.mark >= HW.step) { hcWatchMark(W.at); W.mark = e.t; }   // a score, or another twentieth of the match
      const hold = hwHold(e, ev[W.at]);
      if (hold) { W.beat = Math.max(hold*(W.speed === 'fast' ? HW_BEAT.fast : HW_BEAT.normal), e.k === 'try' ? W.flash : 0); W.p = e.t; break; }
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
   goal, golden point's call, the line break that scored, a kick to touch before its lineout, the last play before the whistle, a scrum you
   called and lost, and any phase past a half's hooter (its clock stopped, hwCapped). */
function hwHold(e, next) {
  if (e.k === 'try') return HW_HELD.try;                 // always, for its flash (HW_BEAT, and never less than the flash: hcWatchFrame)
  if (!next || next.t > e.t + 1e-9) return 0;
  if (e.k === 'scrum' && hkW.ran && hkW.ran.c === 'scrum' && hkW.ran.at === hkW.at - 1) return HW_LOST;   // the one you called at a penalty: seen to be packed before the ball is theirs
  if (HW_HELD[e.k] && (!HW_HELD_BEFORE[e.k] || next.k === HW_HELD_BEFORE[e.k])) return HW_HELD[e.k];
  return next.k === 'half' || next.k === 'full' || hwCapped(e) ? HW_HELD.whistle : 0;
}
/* An event at its period's last moment: the model's clock past the hooter (the half's end, or golden point's), as it rounds it. */
const hwCapped = e => e.t >= Math.round(hcmShare(e.h, Infinity, GOLD_SHARE())*10000)/10000 - 1e-9;
/* The speed now: Fast, Normal, or in Highlights Fast but for the slow window round a key moment and what a call at a scrum, or of a man through, brings. */
function hwRate(W) {
  if (W.speed === 'normal') return 1;
  if (W.speed === 'fast') return HW.fast;
  if (hwRunning(W)) return W.ran.rate;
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
  W.credit = hwCredit(W);                              // before the match is recorded, which puts its log away
  W.card = hcWatchLive() ? hcWatchFinish() : hcLast;   // recorded now: the job moves on whether or not Result is pressed
  if (W.card && W.card.res) menuSound(W.card.res > 0 ? 'cheer' : 'groan');
  if (W.credit && W.credit.best) hwTell($('hw-live').textContent, hwYours() + ': ' + hwWas(W.credit.best), hwWhen(W.credit.best), hwBrought(W.credit.best));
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
    if (HW_NOW[e.k] || (e.k === 'break' && next && next.k === 'try') || (hcWatchLive() && hcWatchAsk(W.m, i + 1))) return false;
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
  // what comes of a call at a scrum, or of a man through, is said as it comes: it never waits its turn, nor gives way to a hint
  const ran = W.ran && W.ran.q !== 'pen' && W.at === W.ran.at + 1 ? W.ran : null, caught = ran && ran.q === 'through' && (ran.c === 'go' ? W.m.events[ran.at - 1].tk : e.k === 'tackle');
  if (kind === 2 || (e.k === 'break' && next && next.k === 'try')) { L.wait = null; L.plays++; hwLiveUp(hwLine(e), e.s != null && e.n ? e.s : null); }
  else if (caught) { L.wait = ran.c === 'go' && kind >= 0 ? { e, kind, at:W.at } : null; L.plays++; hwLiveUp(T_('{0} is caught short of the line.', hwMan(ran.n)), 0); }
  else if (ran && kind >= 0 && e.s === 0) { L.wait = null; L.plays++; hwLiveUp(hwLine(e), 0); }
  else if (kind >= 0 && (!L.wait || kind >= L.wait.kind || W.at - L.wait.at > HW_LIVE.wait)) L.wait = { e, kind, at:W.at };
  const mine = e.k === 'try' && e.s === 0 && hcWatchLive() ? hcWatchCredited(W.m, W.at, hwLog()) : null;   // the call it came from
  if (HW_TOLD[e.k]) { const v = hcWatchView(W.m.events, W.at).score; $('hw-live').textContent = W.said + ' ' + sideName(W.me) + ' ' + v[0] + ', ' + sideName(W.opp) + ' ' + v[1]; if (mine) hwTell($('hw-live').textContent, hwYours() + ': ' + hwWas(mine)); }
  if (e.k === 'try') hwFlash(e, mine);
  if (e.k === 'try' && typeof bedSwell === 'function') bedSwell(e.s === 0 ? 'roar' : 'cheer');
  if (e.k === 'try' && W.speed !== 'fast') menuSound(e.s === 0 ? 'cheer' : 'groan');
}
/* A try (the owner, 25 Dec 2026: "when you score a try, it should flash"): over the pitch and the panel, once, the word, the side in its own colours and
   who scored, for HW_LIVE.flash seconds, the match held for them (hwHold). It fades in and out; with reduced motion asked for it is simply there, then gone.
   One that came from a call of yours (mine) says so under them, and what the call was, and stays a little longer to be read. */
function hwFlash(e, mine = null) {
  const W = hkW, el = $('hw-flash'), k = W.kit[e.s], on = luma(k.fill) > 0.55 ? '#111111' : '#ffffff', secs = mine ? HW_LIVE.yours : HW_LIVE.flash;
  el.style.cssText = `--kit:${k.fill};--trim:${HEX.test(k.trim) ? k.trim : on};--on:${on};--secs:${secs}s`;
  el.innerHTML = `<b>${T_('Try')}</b><span class="hw-fs"><span data-fit>${esc(sideName(e.s === 0 ? W.me : W.opp))}</span></span><span class="hw-fw">${esc(hwWho(e.s, e.n))}</span>${mine ? `<span class="hw-fc"><i>${hwYours()}</i><b data-fit>${esc(hwWas(mine))}</b></span>` : ''}`;
  el.hidden = true; void el.offsetWidth; el.hidden = false; W.flash = secs; W.upFor = e.s;   // the crowd up for it too, if it is the home side's (hwStands)
  careerFit(el);
}
/* ---------- the calls ---------- */
/* What you are asked (hcWatchAsk, src/coach-calls.js), on its card: every word is here, every number and reason the question's own. A call has its word on
   the button (name), what it is called afterwards, on a try's flash and at full time (was; its name where it has none), and what the line under the pitch
   says as it is made (now, else that); {0} is the player it goes to. The men's game and the women's have their own words for a player who goes on alone,
   and for who scored (HW_HIS). */
const HW_CALLS = {
  left:{ name:K_('Left##a call at your scrum'), now:K_('Left It Goes: {0}'), was:K_('Left, to {0}') },
  hold:{ name:K_('Keep Hold##a call at your scrum'), now:K_('We Keep Hold') },
  right:{ name:K_('Right##a call at your scrum'), now:K_('Right It Goes: {0}'), was:K_('Right, to {0}') },
  pass:{ name:K_('Pass##a call: to the player outside'), was:K_('Pass to {0}') },
  scrum:{ name:K_('Scrum##a penalty call') },
};
const HW_HIS = {
  men:{ name:K_('Back Himself##a call: on with it alone'), was:K_('{0} Backs Himself'), scored:K_('He scored.') },
  women:{ name:K_('Back Herself##a call: on with it alone'), was:K_('{0} Backs Herself'), scored:K_('She scored.') },
};
/* The reasons, by the question's own ids: the word for one that adds to the chance, and for one that takes from it. A special skill (star) has its own name.
   near and far are how far there is to go: near helps the one who goes on alone and far the one outside him, so neither says how far that is, which the line does. */
const HW_WHY = {
  quick:[K_('Quicker##than the player facing them'), K_('Slower##than the player facing them')], hands:[K_('Good Hands'), K_('Poor Hands')],
  fresh:[K_('Fresher##than the player facing them'), K_('Tired')], weak:[K_('Their Weak Side'), K_('Their Strong Side')], seen:[K_('They Expect It'), K_('They Expect It')],
  near:[K_('Within Reach##of the try line'), K_('Less Room##for the player outside')], far:[K_('More Room##for the player outside'), K_('Long Way Out')], safe:[K_('Safest##of the calls on offer')],
};
const HW_COUNT = ['', '', K_('two##points'), K_('three##points'), K_('four##points'), K_('five##points'), K_('six##points'), K_('seven##points'), K_('eight##points'), K_('nine##points'), K_('ten##points')];
const hwMan = n => hkW.names[n - 1] || '';
const hwWords = c => (c === 'go' ? hkW.his : HW_CALLS[c] || { name:HC_CALL.names[c] });
const hwYours = () => T_('Your Call##the call that was made, named afterwards');   // the penalty card's heading, Your Call, asks for one: another phrase in most languages
const hwWas = k => { const w = hwWords(k.c); return T_(w.was || w.name, hwMan(k.n)); };   // a call made ({ c, n }, as hcWatchCredit has it), as it is named afterwards
const hwNow = k => { const w = hwWords(k.c); return w.now ? T_(w.now, hwMan(k.n)) : hwWas(k); };
/* A question comes up: the match waits, the panel is its card, the line under the pitch says where, and a screen reader is told it all. On W.call it has a
   penalty's own offer beside it (its odds and metres, and a, the assistant's pick) and, for a man through, a: on with it, what he does anyway. */
const hwAskOf = q => ({ ...q.call, ...q, a:q.call ? q.call.a : q.q === 'through' ? 'go' : null });
function hwAsk(q) {
  const W = hkW;
  W.call = hwAskOf(q); W.asked[W.at] = q; W.from = W.mode; W.mode = 'call'; W.live.wait = null;
  const x = Math.round(q.x);
  hwLiveUp(q.q === 'scrum' ? T_('Scrum, our ball, {0} metres out.', x) : q.q === 'through' ? T_('{0} is through! {1} metres to go.', hwMan(q.n), x) : T_('Penalty · {0} m out', x), 0);
  hwTell(...(q.q === 'pen' ? [hwAskHead(q)[0], W.said] : [W.said, hwAskHead(q)[1]]), ...q.opts.map(o => hwOptSay(hwOpt(W.call, o))));
  hkWPanelAt = performance.now(); menuSound('message');
}
const hwTell = (...says) => { $('hw-live').textContent = says.filter(Boolean).map(s => (/[.!?。！]$/.test(s) ? s : s + '.')).join(' '); };   // a screen reader's, each a sentence
const hwAskHead = q => (q.q === 'scrum' ? [T_('Your Scrum'), T_('Chance of a Big Gain')] : q.q === 'through' ? [T_('{0} Is Through', hwMan(q.n)), T_('Chance of a Try')] : [T_('Your Call'), '']);
/* A button's words, the same for the eye and for a screen reader: the call, a scrum's side, who, the chance, the reasons with what each adds in points (at
   most the question's two), and Riskier with no number; a penalty's as they were: what it brings, and whether it is the assistant's. */
function hwOpt(q, o) {
  const name = T_(hwWords(o.id).name), pen = q.q === 'pen';
  if (pen) {
    const gain = q.m > 2 ? T_('{0} m gained', q.m) : T_('5 m from the line');
    return { id:o.id, name, own:!!o.own, tags:[], says:o.id === 'posts' ? T_('3 points · {0}% chance', q.g) : o.id === 'corner' ? (q.z ? T_('{0}, then the whistle##metres gained', gain) : T_('{0}, then a lineout##metres gained', gain)) : o.id === 'tap' ? T_('Run it from here') : T_('Pack down, then pick a side') };
  }
  const tags = (o.tags || []).map(t => {
    const w = t.id === 'star' ? TRAIT_BY[t.t] && [TRAIT_BY[t.t].name] : HW_WHY[t.id]; if (!w || (t.id !== 'safe' && !t.v)) return null;
    return { text:T_(w[t.v < 0 ? 1 : 0] || w[0]), n:t.id === 'safe' ? '' : (t.v < 0 ? '−' : '+') + Math.abs(t.v), k:t.id === 'safe' ? '' : t.v < 0 ? 'down' : 'up' };
  }).filter(Boolean).slice(0, 2);
  if (o.risky) tags.push({ text:T_('Riskier##than the other calls'), n:'', k:'down risk' });
  return { id:o.id, name, side:o.side === 'short' ? T_('Short Side##of a scrum') : o.side === 'open' ? T_('Open Side##of a scrum') : '', who:o.id === 'hold' ? T_('Forwards') : hwMan(o.n), p:o.p + '%', tags };
}
const hwOptSay = w => [w.name, w.side, w.who, w.says, w.own && T_('Assistant##the assistant coach’s choice'), w.p, ...w.tags.map(t => t.text + (t.n && ' ' + t.n))].filter(Boolean).join(', ');
function hwCard(q) {
  const [head, small] = hwAskHead(q), opts = q.opts.map(o => hwOpt(q, o));
  if (q.q === 'pen') return `<p class="lbl hw-ph" data-fit>${head}</p><div class="hw-calls${opts.length > 3 ? ' four' : ''}">${opts.map(w => `<button class="btn hw-call" data-call="${w.id}"${w.own ? ' data-own' : ''}><span class="hw-ct"><b data-fit>${w.name}</b>${w.own ? `<span class="lbl" data-fit>${T_('Assistant##the assistant coach’s choice')}</span>` : ''}</span><span class="hw-cs" data-fit="wrap">${w.says}</span></button>`).join('')}</div>`;
  return `<p class="hw-qh"><b data-fit>${esc(head)}</b><span data-fit>${small}</span></p><div class="hw-qs">${opts.map(w => `<button class="btn hw-q" data-call="${w.id}" aria-label="${esc(hwOptSay(w))}"><span class="hw-qn"><b data-fit>${w.name}</b>${w.side ? `<i>${w.side}</i>` : ''}</span><span class="hw-qw"><em data-fit>${esc(w.who)}</em>${w.tags.map(t => `<span class="hw-why${t.k ? ' ' + t.k : ''}">${t.text}${t.n && ` <b>${t.n}</b>`}</span>`).join('')}</span><span class="hw-qp">${w.p}</span></button>`).join('')}</div>`;
}
/* The card made to fit once it is drawn: its heading and the small words beside it on one line, where a point or two smaller does it (HW_HEAD px at the
   least; else they take two); and where its buttons run past their place, as they can on the smallest phones or in the longer languages, the one with
   the most to say gives up the smaller of its two reasons, then another; its last only where Riskier is there to stay. The buttons are of one height
   (styles.css), nothing is cut, and nothing is smaller than can be read. */
const HW_HEAD = 16;
function hwRoom() {
  const box = hwQ('.hw-qs'), head = hwQ('.hw-qh b'), small = hwQ('.hw-qh span'); if (!box || !box.clientHeight) return;
  const under = () => small.getBoundingClientRect().top > head.getBoundingClientRect().top + head.getBoundingClientRect().height*0.8, was = head.style.fontSize;
  for (let px = parseFloat(getComputedStyle(head).fontSize); under() && px > HW_HEAD;) head.style.fontSize = --px + 'px';
  if (under()) head.style.fontSize = was;
  const over = b => b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1, why = b => [...b.querySelectorAll('.hw-why:not(.risk):not([hidden])')];
  while (over(box) || [...box.children].some(over)) {
    const most = [...box.children].filter(b => why(b).length > (over(b) && b.querySelector('.risk') ? 0 : 1)).sort((a, b) => over(b) - over(a) || b.querySelectorAll('.hw-why:not([hidden])').length - a.querySelectorAll('.hw-why:not([hidden])').length)[0]; if (!most) return;
    why(most).pop().hidden = true;
  }
}
/* How far across the pitch (0 to 70, your left the top) a scrum of yours is packed, nearer its short side, and the three ways out of it, as they are drawn (hwLanes). */
const HW_OUT = { short:[2.5, 14.5], hold:[17, 31], open:[33.5, 67.5], run:{ short:9, hold:24, open:54 } };
const hwFlip = (q, y) => (q.short === 'right' ? 70 - y : y), hwSideOf = (q, c) => (c === 'hold' ? 'hold' : c === q.short ? 'short' : 'open');
const hwWay = (q, c) => HW_OUT[hwSideOf(q, c)].map(y => hwFlip(q, y)).sort((a, b) => a - b);
/* The call under a finger or the mouse, a controller's ring or the keyboard's focus: its way is the gold one. */
function hwLit() {
  const key = typeof document.activeElement === 'object' && document.activeElement, el = focusEl && focusEl.dataset && focusEl.dataset.call ? focusEl : key && key.matches && key.matches('[data-call]:focus-visible') ? key : null;
  return hkW.press || (el ? el.dataset.call : null);
}
/* On the pitch while the card is up: the three ways out of a scrum, faint, the one lit in gold, which stays till the run comes; of a man through, the way ahead of him or the pass, once lit. */
function hwLanes(g, s, P, rad) {
  const W = hkW, q = W.call || (hwRunning(W) && W.ran.q === 'scrum' ? W.ran : null); if (!q || q.q === 'pen') return;
  const lit = W.call ? hwLit() : q.c, px = Math.max(1.6, 0.42*s);
  const lane = ([y0, y1], x0, x1, on) => {
    const [x, y] = P(x0, y0), w = (x1 - x0)*s, h = (y1 - y0)*s, r = Math.min(1.7*s, h/3);
    g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h);
    g.fillStyle = on ? 'rgba(20,40,20,.55)' : 'rgba(20,40,20,.22)'; g.fill(); g.lineWidth = on ? px*1.25 : px; g.strokeStyle = on ? C.ctrl : 'rgba(244,241,232,.42)'; g.stroke();
  };
  if (q.q === 'scrum') {
    const from = 110 - q.x + 12.5, x1 = from < 95 ? Math.min(109, from + 26) : 119, x0 = Math.min(from, x1 - 14);   // from just past their line, so far on, or to the try line (over it from close in)
    for (const c of ['left', 'hold', 'right'].sort((a, b) => (a === lit) - (b === lit))) if (W.call || c === lit) lane(hwWay(q, c), x0, x1, c === lit);
    return;
  }
  const at = W.pos && W.pos[0][q.n - 1], to = (q.opts.find(o => o.id === 'pass') || {}).n, man = to && W.pos && W.pos[0][to - 1]; if (!at || !lit) return;
  if (lit === 'go') { const x1 = at[0] < 92 ? 109 : 119, y = clamp(at[1], 7, 63); lane([y - 6, y + 6], Math.min(at[0] + 4, x1 - 8), x1, true); }
  else if (man) { const a = P(at[0], at[1]), b = P(man[0], man[1]); g.strokeStyle = C.ctrl; g.lineWidth = px*1.4; g.setLineDash([1.6*s, 1.2*s]); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(b[0], b[1], rad*1.35, 0, Math.PI*2); g.stroke(); }
}
/* The call made at a scrum or of a man through, and its run not shown yet. */
const hwRunning = W => !!W.ran && W.ran.q !== 'pen' && W.ran.at === W.at;
/* The seven and theirs at a scrum you are asked about: packed nearer its short side, the scrum-half and the fly-half on the open side of it, a wide man of yours out on
   each side with theirs facing (your No. 6 the left, their No. 7). */
function hwPack(q, bx) {
  const y = v => hwFlip(q, v), rows = [19, 23, 27].map(y).sort((a, b) => a - b), top = q.short === 'right' ? 12 : 9, foot = q.short === 'right' ? 61 : 58, wide = c => bx - (c === q.short ? 10 : 14);
  const us = [...rows.map(v => [bx - 1.8, v]), [bx - 4, y(31)], [bx - 12, y(38)], [wide('left'), top], [wide('right'), foot]];
  const them = [...rows.map(v => [bx + 1.9, v]), [bx + 4.4, y(31)], [bx + 10, y(40)], [bx + 10, foot], [bx + 10, top]];
  return { p:[us, them], ball:[bx, y(28)], car:[0, 4] };
}
/* A man of yours through, where he went through (never how far he will get): the men he beat behind him, their last one ahead, the player the pass would go to at his
   shoulder on the open side. */
function hwClear(q, by) {
  const bx = 10 + q.from, side = by < 35 ? 1 : -1, to = (q.opts.find(o => o.id === 'pass') || {}).n, at = ([x, y]) => [clamp(bx + x, 1, 119), clamp(by + side*y, 1, 69)], us = [];
  const spots = [...(to ? [] : [[-3, 11]]), [-9, 29], [-7, 21], [-15, 11.5], [-13, 20.5], [-19, 17]];   // a small phone's dot, 5.6 metres, between any two of them
  us[q.n - 1] = [bx, by]; if (to) us[to - 1] = at([-3, 11]);
  [7, 6, 5, 4, 3, 2, 1].filter(n => n !== q.n && n !== to).forEach((n, i) => { us[n - 1] = at(spots[i]); });
  return { p:[us, [[-8, 2], [-14.5, 5], [-10, 15.5], [-9.5, 8], [15, 8], [-6.5, -5], [-4, 33]].map(at)], ball:[bx + 0.6, by], car:[0, q.n] };
}
/* And once it is called and is a try, the run to the line, whoever has it: the rest strung out behind, their last man beaten too. */
function hwHome(q, by, n) {
  const r = hwClear(q, by), run = r.p[0][n - 1], on = 109 - run[0], side = by < 35 ? 1 : -1;
  for (const p of r.p) for (const v of p) if (v !== run) v[0] = clamp(v[0] + 0.8*on, 1, 104);
  r.p[1][4] = [103.5, clamp(run[1] + side*6, 1, 69)]; run[0] = 109;
  return { p:r.p, ball:[109.6, run[1]], car:[0, n] };
}
/* The log with every call made on this screen in it, for what they brought: the match's own keeps only those that change it, and on with it himself, or the
   assistant's penalty, was your call too when you pressed it. */
const hwLog = () => ({ ...hcWatchLive().w, cl:hkW.made });
/* What the calls brought, for full time (hcWatchCredit, src/coach-calls.js): the points of all their attacks, and the one that mattered most, with who scored from it (by). */
function hwCredit(W) {
  const K = !W.kids && hcWatchLive() ? hcWatchCredit(W.m, hwLog(), W.at) : null;
  return K && { pts:K.pts, best:K.best };
}
/* When it was made, and how the match stood; then what came of it. */
function hwWhen(b) {
  const at = hcWatchClockText(b.mins), n = Math.abs(b.d), many = n > 1 ? T_(HW_COUNT[n] || String(n)) : '';
  return !n ? T_('At {0}, level.##the score', at) : b.d < 0 ? (n > 1 ? T_('At {0}, {1} points down.', at, many) : T_('At {0}, one point down.', at)) : n > 1 ? T_('At {0}, {1} points up.', at, many) : T_('At {0}, one point up.', at);
}
const hwBrought = b => (b.by ? (b.by === b.n ? T_(hkW.his.scored) : T_('{0} scored.', hwMan(b.by))) : b.tries ? T_('It led to a try.') : T_('It brought {0} points.', T_(HW_COUNT[b.pts] || String(b.pts))));

/* The crowd's excitement: the ball's nearness to the line its side attacks. */
function hwExcite(W) {
  const e = W.at ? W.m.events[W.at - 1] : null; if (!e) return 0;
  const to = W.call ? W.call.x : e.s === 0 ? 100 - e.x : e.x;   // a man through: from where he went through, till you have called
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
  const X = x => 10 + clamp(x, 0, 100), out = [[], []], q = hkW && hkW.asked[i], called = hkW ? hkW.across[i] : null;   // a question's own event; a run the way it was called
  const wave = Math.sin(i*0.9 + (hkW ? hkW.m.seed % 7 : 0)), lane = hwLane(e, i), lat = called != null ? called : lane == null ? 35 + 22*wave : lane + 7*wave;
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
  if (e.k === 'scrum' && q && q.q === 'scrum') return hwPack(q, bx);
  if (q && q.q === 'through' && hkW.call && hkW.call.at === i) return hwClear(q, by);   // till it is answered: after it, how far he got
  if (q && q.q === 'through' && hwRunning(hkW) && hkW.ran.at === i) {   // the run, with whoever it was called to
    const next = hkW.m.events[i]; e = { ...e, n:hkW.ran.n || e.n }; if (next && next.k === 'try' && next.s === 0) return hwHome(q, hkW.ran.y, e.n);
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
  const k = 1 - Math.exp(-dt*(W.paused ? 6 : W.call ? 5 : hwRunning(W) ? 2.5 : 5*hwRate(W)));   // to a question at a run, whatever the speed, and a man through seen to run
  for (const s of [0, 1]) for (let i = 0; i < 7; i++) for (const j of [0, 1]) W.pos[s][i][j] += (tgt.p[s][i][j] - W.pos[s][i][j])*k;
  const run = hwRunning(W) && W.ran.q === 'through' && W.car ? W.pos[0][W.car[1] - 1] : null;   // a man through has the ball with him, or it is on its way to the one it was passed to, who then has it: never on ahead of either
  if (run && Math.hypot(run[0] - W.ball[0], run[1] - W.ball[1]) < 4) W.ran.held = true;
  for (const j of [0, 1]) W.ball[j] += run ? (run[j] + (j ? 0 : 0.8) - W.ball[j])*(W.ran.held ? 1 : 1 - Math.exp(-dt*14)) : (tgt.ball[j] - W.ball[j])*Math.min(1, k*1.6);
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
  const rad = Math.max(7*dpr, 1.9*s); hwLanes(g, s, P, rad);
  if (!W.pos) return;
  const font = Math.round(rad*1.15);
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
  if (W.mode === 'call') hwRoom();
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
  if (W.mode === 'call') return hwCard(W.call);
  if (W.mode === 'full') {                               // the call that mattered most in the line's place, and the points of them all; no call made, or none that brought a point, the line
    const K = W.credit, best = K && K.best, [us, them] = v.score, all = K && K.pts ? `<div class="hw-wc"><span class="lbl" data-fit>${T_('All Your Calls')}</span><b data-fit>${T_('{0} of Your {1} Points', K.pts, us)}</b></div>` : '';
    return (best ? `<p class="hw-qh"><b data-fit>${T_('Full Time')}</b><span data-fit>${us > them ? T_('Won {0} – {1}', us, them) : us < them ? T_('Lost {0} – {1}', us, them) : T_('Drew {0} – {1}', us, them)}</span></p>
      <div class="hw-wc one"><span class="lbl" data-fit>${hwYours()}</span><b data-fit="wrap">${esc(hwWas(best))}</b><p>${esc(hwWhen(best) + ' ' + hwBrought(best))}</p></div>` : `<p class="lbl hw-ph" data-fit>${T_('Full Time')}</p><canvas class="hw-chart big" id="hw-chart" aria-hidden="true"></canvas>`) + `${all}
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
  if (W.call) { const q = hcWatchAsk(W.m, W.at); if (q) { W.call = hwAskOf(q); W.asked[W.at] = q; } }   // a line let go as a question came up: its numbers with the tactics as they are now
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
/* The call made: the match recomputed from the question (what was shown stands), and on at once, paused or not, as Second Half does; back in
   Tactics if it was open. The line says the call, and the run after it goes the way it was called (across). A scrum called at a penalty is packed there and then,
   its own question next; a man through is seen to run before what comes of it. Only a button on the card is a call; the tools can also pass a question over (c: its own
   a, null at a scrum), and the match does what it would have done. */
function hwCall(c) {
  const W = hkW, q = W && W.call, o = q && q.opts.find(x => x.id === c); if (!q || (!o && c !== q.a) || !hcWatchCall(c, W.at)) return false;
  const n = (o && o.n) || 0, was = q.q === 'through' ? hwPlace(W.m.events[W.at - 1], W.at).p[0] : null;   // where the seven stood as you were asked
  W.call = W.press = null; W.m = hcWatchMatch(); W.mode = W.from === 'tactics' ? 'tactics' : 'stats'; W.paused = false; hkWPanelAt = performance.now();
  if (!o) { W.ran = null; hwView(); hwRender(); return true; }
  W.ran = { ...q, c, n };
  W.made.push({ e:W.at, ...(q.q === 'pen' ? null : { q:q.q }), c });
  if (q.q === 'scrum') W.across[W.at + 1] = hwFlip(q, HW_OUT.run[hwSideOf(q, c)]);
  const next = W.m.events[W.at], wait = next ? (next.t - W.p)/HW.normal : 0;   // till what comes of it, in seconds at Normal
  W.ran.rate = clamp(wait/HW_RUN.normal, 1, HW.fast);  // Highlights' speed till then
  if (q.q !== 'pen') W.beat = Math.max(0, (W.speed === 'fast' ? HW_RUN.fast : HW_RUN.normal) - wait/hwRate(W));
  if (was) { W.ran.y = was[q.n - 1][1]; W.across[W.at] = W.across[W.at + 1] = was[(n || q.n) - 1][1]; }
  if (q.q === 'pen' && c === 'scrum' && next && next.k === 'scrum') W.p = Math.max(W.p, next.t);
  hwLiveUp(hwNow(W.ran), 0); $('hw-live').textContent = W.said;
  menuSound('magnet'); hwView(); hwRender();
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
/* The call under a finger, or the mouse over it: its way lit on the pitch while it is there (hwLit). Lifted off it, nothing is called. */
{
  const over = e => { const b = e && e.target && e.target.closest ? e.target.closest('[data-call]') : null; if (hkW) hkW.press = b ? b.dataset.call : null; }, off = () => { if (hkW) hkW.press = null; };
  $('hw-side').addEventListener('pointerdown', over);
  $('hw-side').addEventListener('pointerover', e => { if (e && e.pointerType === 'mouse') over(e); });
  $('hw-side').addEventListener('pointerleave', off);
  for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, e => { if (!e || e.pointerType !== 'mouse') off(); });
}
tacDrag($('hw-side'), { since:() => Math.max(hkWatchAt, hkWPanelAt), now:hwTacNow, set:hwTac });
/* A question's: the assistant's pick at a penalty, Keep Hold in the middle of a scrum's three (Up is left, Down is right), on with it for a man through. */
DEFAULT_FOCUS['s-coach-watch'] = () => (hkW && hkW.mode === 'call' ? hwQ('[data-own]') || hwQ('[data-call="hold"]') || hwQ('[data-call]') || $('hw-speed') : hkW && hkW.mode === 'half' ? $('hw-go') : hkW && hkW.mode === 'full' ? $('hw-go') : $('hw-tac') || $('hw-speed'));

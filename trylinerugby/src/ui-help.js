/* =========================================================
   Hints and the tutorial (2026-10-17: Gordon's "Close-Ups and Key Moves" and "Pause and Step Through")
   The hints card (#hc0 top-left for Player 1 and one player, #hc1 top-right for Player 2) names the close-up and its one control for
   the device in use, through every duel's slow run-in to the verdict, the scrum to its result, the lineout to the catch, a goal kick or
   drop from the cut-in to the strike, and once a match each in open play (Long Pass, Sprint, Side Step, Dummy, Offload, Drop Goal, 3s
   each, 4s apart; never in a drill, whose cue names its controls, and nothing behind a drill's ready or result card). hintFor(seat)
   is pure: it reads the match and returns the words, or null. syncHints runs from updateHud and writes the DOM only when the content
   changes. The open-play triggers read the labels updateHud already computed (cueOf in two player), so
   dropZone is never run again and nothing random is drawn. The tutorial pauses the first time each moment comes up on this device
   (while that seat's Hints are On): the close-up holds its first frame under a card or two, Next then Play, a tap anywhere or the
   pass key advancing, the match clock and the world frozen. Nothing replays them: Replay Tutorial, which only forgot them, left How to
   Play on 2026-11-09 (tutReset stays, for the tools). How to Play is now a picture of the controls; renderHowTo fills its two rows.
   ========================================================= */
const hintShown = [null, null], hintKey = ['', ''], HO = [null, null];   // what each card shows now (the tools read it); the last content key; open-play state per seat
const OPEN_HINTS = ['offload', 'drop', 'long', 'sprint', 'step', 'dummy', 'goose', 'hand'], OPEN_SECS = 3.0, OPEN_GAP = 4.0;
const CHIP_LABEL = { a:K_('Pass'), b:K_('Kick'), c:K_('Sprint'), x:K_('Stick##joystick'), v:K_('Stick##joystick'), back:K_('Stick##joystick'), fwd:K_('Stick##joystick'), l:K_('Stick##joystick'), r:K_('Stick##joystick') };
const teamOfSeat = s => (M ? M.side.findIndex(x => x.human && x.seat === s) : -1);
const hintsOn = s => (s == null ? false : two.on ? settings.twoHints[two.swapped ? 1 - s : s] : settings.hints);   // two player: per player, stored by keyboard half like twoDiff
function setHints(s, on) {
  if (two.on) settings.twoHints[two.swapped ? 1 - s : s] = !!on; else settings.hints = !!on;
  save(); renderHintSwitches(); if (M) syncHints();
}
function hintReset() { for (const s of [0, 1]) { HO[s] = { shown:new Set(), cur:null, until:-9, last:-99 }; } for (const s of [0, 1]) renderHint(s, null); }
function hintCut() { for (const s of [0, 1]) if (HO[s]) HO[s].cur = null; }   // a close-up ends an open-play card
function hintDev(s) { return two.on ? (seatScheme(s) ? 'kb' : 'pad') : lastDev; }   // one player: the last device that acted; two player: the seat's own
const card = (title, rule, rows, kick) => ({ title, rule, rows, kick:!!kick });
const row = (chips, text) => ({ chips, text });
const chip = (act, label, at) => ({ act, label:label || T_(CHIP_LABEL[act]), at:at || padPlace(act) });   // at: where the button is on a controller (padPlace, src/input-devices.js), for its badge
/* Tackle and Block are the right button, Switch the bottom one: named here in English, as the button is, for the badge (chip). */
const chipOf = (act, word) => chip(act, T_(word), padPlace(act, word));
function hintFor(s) {                                      // the card for seat s now, or null
  if (!M || M.demo || M.auto || !hintsOn(s)) return null;
  if (practice && (practice.ready || practice.done)) return null;   // a drill's ready and result cards: no card behind them (the Driving drill stages its scrum under the ready card)
  const t = teamOfSeat(s); if (t < 0) return null;
  const dev = hintDev(s), kb = dev === 'kb', c = M.cut;
  if (c) {
    if (M.phase !== 'cut') return null;
    if (c.duel) {
      if (c.out != null) return null;
      const own = seatOfTeam(c.own) === s, k = c.kind;
      if (own) return k === 'past' ? card(T_('Get Past'), T_('To Their Open Side'), [row([chip('x')], kb ? T_('Step on Gold##ring') : T_('Flick on Gold##ring'))])
        : k === 'pass' ? card(T_('Key Pass'), T_('Dummy If They Drift'), [row([chip('a', T_('Pass')), chip('b', T_('Dummy'))], T_('On Gold##ring'))])
        : k === 'tackle' ? card(T_('Tackle##move'), T_('They May Step'), [row([chipOf('a', K_('Tackle'))], T_('On Gold##ring'))])
        : card(T_('Block##move'), T_('They May Dummy'), [row([chipOf('a', K_('Block'))], T_('On Gold##ring'))]);
      if (!M.two || c.locked) return null;                   // the chooser's card goes at his lock, as his bottom-bar cue does
      return k === 'past' ? card(T_('Get Past'), T_('Before Gold##ring'), [row([chip('x')], T_('Guard a Shoulder'))])
        : k === 'pass' ? card(T_('Key Pass'), T_('Before Gold##ring'), [row([chip('x')], T_('Drift or Rush##defence'))])
        : k === 'tackle' ? card(T_('Tackle##move'), T_('Before Gold##ring'), [row([chip('x')], T_('Step Left or Right'))])
        : card(T_('Block##move'), T_('Before the Pass'), [row([chip('b', T_('Dummy'))], T_('Tap It##button'))]);
    }
    if (c.kind === 'scrum' && practice) return c.result || practice.ready ? null : card(T_('Driving'), T_('Stay Low in the Green'), [row([chip('a', T_('Push'))], T_('Push on Set')), row([chip('a', T_('Push'))], T_('Then Keep Tapping'))]);   // the game's own card, and none on its ready card
    if (c.kind === 'scrum') return c.result ? null : card(T_('Scrum'), c.feed === t ? T_('Your Ball') : T_('Steal Their Ball'), [row([chip('a', T_('Push'))], T_('Push on Set')), row([chip('a', T_('Push'))], T_('Then Tap Fast'))]);
    if (c.kind === 'lineout') return c.outcome != null ? null : card(T_('Lineout'), c.team === t ? T_('Your Throw') : T_('Steal Their Throw'), [row([chip('a', T_('Jump'))], T_('Ball Halfway'))]);
    if (c.kind === 'maul') return maulHint(c, t, kb);        // src/maul.js
    if (c.kind === 'goal') {
      const g = c.g;
      if (g.watch || g.team !== t || c.t < CUT_IN || c.after || g.out) return null;
      if (g.type === 'drop') return g.stage === 'wait' || g.stage === 'hold' ? card(null, T_('Before They Reach You'), [...(M.kids ? [] : [row([chip('x')], T_('Steer'))]), row([chip('b', T_('Kick'))], T_('Let Go in the Gold'))], true) : null;
      return g.stage === 'aim' || g.stage === 'power' ? card(null, T_('Let Go in the Gold'), [...(M.kids ? [] : [row([chip('x')], T_('Steer the Arrow'))]), row([chip('a', T_('Kick'))], T_('Hold It##button'))], true) : null;   // Kids sets the aim, so there is nothing to steer
    }
    return null;
  }
  const o = HO[s] && HO[s].cur;
  if (!o) return null;
  return o === 'long' ? card(T_('Long Pass'), T_('Skips a Player'), [dev === 'pad' ? row([chip('a', T_('Long##pass'), 'left')], T_('Tap It##button')) : row([chip('a', T_('Pass'))], T_('Hold It##button'))])   // a controller has a button of its own for it
    : o === 'sprint' ? card(T_('Sprint##move'), '', [dev === 'touch' ? row([chip('x')], T_('To the Outer Ring')) : row([chip('c', T_('Sprint'))], T_('Hold It##button'))])   // a thumb pulls the stick out to it (TAPS)
    : runMoves() && (o === 'step' || o === 'dummy' || o === 'goose' || o === 'hand') ? runHint(s, o)
    : o === 'step' ? card(T_('Side Step'), T_('Near a Tackler'), [row([chip('v')], kb ? T_('Tap Across##key') : T_('Flick Across##stick'))])
    : o === 'dummy' ? card(T_('Dummy##move'), T_('Fakes the Pass'), [row([chip('back')], kb ? T_('Tap Back##key') : T_('Pull Back, Push On'))])
    : o === 'offload' ? card(T_('Offload##move'), T_('As You’re Tackled'), [row([chip('a', T_('Offload'))], T_('Tap It##button'))])
    : card(T_('Drop Goal'), T_('In Range'), [row([chip('b', T_('Drop Goal'))], T_('Hold It##button'))]);
}
/* The runner's moves (src/running-moves.js) are named by where the flick goes on the screen, so the card is right on every camera and for
   either side: up is the way he runs on the behind views, and across the screen on Top and in Two Player. A finger taps Skill and
   the stick it steers with says which, a controller flicks its right stick; the keys keep their two quick presses, which every keyboard seat has. */
const RUN_FLICK = { u:K_('Flick Up'), d:K_('Flick Down'), l:K_('Flick Left'), r:K_('Flick Right') };
const RUN_SAY = { u:{ one:K_('Up##stick'), two:K_('Up Twice') }, d:{ one:K_('Down##stick'), two:K_('Down Twice') }, l:{ one:K_('Left##stick'), two:K_('Left Twice') }, r:{ one:K_('Right##stick'), two:K_('Right Twice') } };
function runScreen(s, dir) {                               // a runner's up, down, left or right, as seat s pushes it on the screen
  if (stickTurn(s)) return dir;
  return (dirOf(Math.max(0, teamOfSeat(s))) > 0 ? { u:'r', d:'l', l:'u', r:'d' } : { u:'l', d:'r', l:'d', r:'u' })[dir];
}
function runHint(s, o) {
  const dev = hintDev(s);
  if (dev === 'touch') {                                    // one tap of Skill, and the stick says which (skillPick)
    const way = o === 'step' ? T_(RUN_SAY[runScreen(s, (HO[s] && HO[s].side) || 'r')].one) : '', tap = [chip('mv', T_('Skill##button'))];
    return o === 'goose' ? card(T_('Goose Step'), T_('Beats a Chaser'), [row(tap, T_('Tap, Straight On'))])
      : o === 'hand' ? card(T_('Hand-Off'), T_('As They Come In'), [row(tap, T_('Tap, Once in Reach'))])
      : o === 'dummy' ? card(T_('Dummy##move'), T_('Toward a Teammate'), [row(tap, T_('Tap, Stick at Rest'))])
      : card(T_('Side Step'), T_('Beats Who’s in Front'), [row(tap, T_('Push {0} and Tap', way))]);
  }
  if (dev === 'pad') {
    const way = o === 'goose' ? 'u' : o === 'hand' ? 'd' : (HO[s] && HO[s].side) || 'r', ch = [chip('mv', T_('Right Stick'))], flick = T_(RUN_FLICK[runScreen(s, way)]);
    return o === 'goose' ? card(T_('Goose Step'), T_('Beats a Chaser'), [row(ch, flick)])
      : o === 'hand' ? card(T_('Hand-Off'), T_('As They Come In'), [row(ch, flick)])
      : o === 'dummy' ? card(T_('Dummy##move'), T_('Toward a Teammate'), [row(ch, T_('Press It In##stick'))])
      : card(T_('Side Step'), T_('Beats Who’s in Front'), [row(ch, flick)]);
  }
  const at = d => RUN_SAY[runScreen(s, d)], go = (HO[s] && HO[s].side) || 'r', from = go === 'r' ? 'l' : 'r';   // side: the way worth going when the card came up (hintOpenStep)
  return o === 'goose' ? card(T_('Goose Step'), T_('Beats a Chaser'), [row([chip('fwd')], T_(at('u').two))])
    : o === 'hand' ? card(T_('Hand-Off'), T_('As They Come In'), [row([chip('back')], T_(at('d').two))])
    : o === 'dummy' ? card(T_('Dummy##move'), T_('Toward a Teammate'), [row([chip(go)], T_(at(go).two))])
    : card(T_('Side Step'), T_('Beats Who’s in Front'), [row([chip('v')], T_('{0} Then {1}', T_(at(from).one), T_(at(go).one)))]);
}
function hintOpenPick(s, t, la, lb) {                       // which open-play card, if any, is due for seat s now: the first unseen trigger that holds
  const H = HO[s], c = ctrlOf(t), b = M.ball;
  if (!c) return null;
  const carry = b.state === 'held' && b.carrier === c && !c.bind, d = dirOf(t);
  const cands = [];
  if (la === 'Offload') cands.push('offload');
  if (lb === 'Drop Goal') cands.push('drop');
  if (carry && c.hold >= 0.8 && pressure(c) >= 5 && (passLenOn() ? passPlan(c, inputOf(t).world().y, 1).skip : passAim(c, inputOf(t).world().y).far)) cands.push('long');   // PASS_LEN: a full hold would skip a man
  if (sprintOn(t) && ((carry && gapAhead(c) >= 8) || (b.state === 'held' && b.carrier.team !== t && dist(c, b.carrier) <= 12 && cleanThrough(b.carrier, t)))) cands.push('sprint');
  if (carry) {
    let front = 99, ai = 99;
    for (const q of M.players) { if (q.team === t || !onFeet(q) || (q.x - c.x)*d <= 0.5) continue; const dd = dist(q, c); if (Math.abs(q.y - c.y) < 3) front = Math.min(front, dd); if (!ringed(q)) ai = Math.min(ai, dd); }
    if (front >= 3.5 && front <= 6) cands.push('step');
    if (runMoves()) {                                       // the runner's moves: a team-mate on one side for the Dummy, a man coming across or chasing for the Goose Step, one close in front for the Hand-Off
      if (ai >= 4 && ai <= 9 && (runDummyTo(c, 1) || runDummyTo(c, -1))) cands.push('dummy');
      const K = MOVES.run.goose; if (front > 9 && runMen(c, K.range, q => !ringed(q) && hyp(q.vx, q.vy) > K.moving).length) cands.push('goose');
      if (front >= 4 && front <= 8 && !runNoHand()) cands.push('hand');
    } else if (ai >= 3 && ai <= 7 && dummyTo(c)) cands.push('dummy');   // the man the Dummy would show it to (dummyTo, src/passing.js)
  }
  for (const id of OPEN_HINTS) if (cands.includes(id) && !H.shown.has(id)) return id;
  return null;
}
function hintOpenStep(s, t, la, lb) {
  const H = HO[s]; if (!H) return;
  if (!(M.phase === 'play' && !M.cut && !M.tut && hintsOn(s)) || practice) { H.cur = null; return; }   // a drill names its own controls in the cue at the top, where an open-play card would sit on it
  if (H.cur) {
    const lost = H.cur !== 'sprint' && M.ball.state === 'held' && M.ball.carrier.team !== t;   // a carrier's move, and the other side has the ball now: never a Goose Step card beside Stop Them
    if (!lost && M.dclock < H.until) return;
    H.cur = null;
    if (lost) return;
  }
  if (M.dclock < H.last + OPEN_GAP || careerCaption()) return;   // and so does the card
  const id = hintOpenPick(s, t, la, lb);
  if (!id) return;
  if (runMoves()) { const c = ctrlOf(t), d = dirOf(t); H.side = id === 'dummy' ? (runDummyTo(c, d) ? 'r' : 'l') : (35 - c.y)*d >= 0 ? 'r' : 'l'; }   // a Dummy toward a team-mate; a Side Step toward the middle, where there is room
  H.cur = id; H.shown.add(id); H.last = M.dclock; H.until = M.dclock + OPEN_SECS;
}
function syncHints(la, lb) {                               // la, lb: what seat 0's buttons read this frame (one player); two player reads each side's cue
  if (!M) return;
  for (const s of [0, 1]) {
    const t = teamOfSeat(s);
    if (t < 0) { renderHint(s, null); continue; }
    if (M.two) { const cue = cueOf(t); hintOpenStep(s, t, cue === 'Offload' ? 'Offload' : '', cue === 'Drop Goal' ? 'Drop Goal' : ''); }
    else hintOpenStep(s, t, la, lb);
    renderHint(s, hintFor(s));
  }
}
function keycapsFor(s, act) {                             // the keycaps a chip wears on a keyboard: the seat's own keys
  const sch = seatScheme(s) || 'solo', R = sch === 'right', kc = code => (ARROW_KEY[code] ? `<kbd class="kc ar ${ARROW_KEY[code]}"></kbd>` : `<kbd class="kc">${keyCap(code)}</kbd>`);
  if (act === 'a' || act === 'b' || act === 'c') return kc(KB[sch][act][0]);
  if (act === 'x') return R ? kc('ArrowLeft') + kc('ArrowRight') : kc('KeyA') + kc('KeyD');
  const behind = stickTurn(s);                             // a behind view: across the run is across the screen, and back is the down key
  if (act === 'v') return behind ? (R ? kc('ArrowLeft') + kc('ArrowRight') : kc('KeyA') + kc('KeyD')) : R ? kc('ArrowUp') + kc('ArrowDown') : kc('KeyW') + kc('KeyS');
  if (act === 'l' || act === 'r') { const w = runScreen(s, act); return kc(R ? { u:'ArrowUp', d:'ArrowDown', l:'ArrowLeft', r:'ArrowRight' }[w] : { u:'KeyW', d:'KeyS', l:'KeyA', r:'KeyD' }[w]); }   // one side of the runner: a Dummy's key
  const fwd = act === 'fwd';
  if (behind) return kc(R ? (fwd ? 'ArrowUp' : 'ArrowDown') : fwd ? 'KeyW' : 'KeyS');
  const d = dirOf(Math.max(0, teamOfSeat(s)))*(fwd ? -1 : 1);   // back: the key toward his own line; fwd: the one toward theirs
  return kc(R ? (d > 0 ? 'ArrowLeft' : 'ArrowRight') : (d > 0 ? 'KeyA' : 'KeyD'));
}
function padGlyph(at, id) {                                // a controller's part, drawn by its place: the diamond with one dot lit, the four at the top (Sprint's three lit, or L1 alone), the right stick, else the left. id: the join screen lights it while it is held
  const d = id ? ` data-pad="${id}"` : '', on = '<b class="on"></b>', off = '<b></b>';
  return PAD_SPOTS.includes(at) ? `<i class="pad dia"${d}>${padDots(at)}</i>`
    : at === 'c' ? `<i class="pad sh"${d}>${on + on + off + on}</i>` : at === 'l1' ? `<i class="pad sh"${d}>${off + off + on + off}</i>`
    : at === 'mv' ? `<i class="pad stick rs" translate="no"${d}>R</i>` : `<i class="pad stick"${d}></i>`;
}
function chipHtml(s, ch) {
  const dev = hintDev(s), cls = ch.act === 'a' || ch.act === 'b' || ch.act === 'c' ? ch.act : ch.act === 'mv' ? 'b' : 'x';   // Skill is dark, as on the pitch
  const badge = dev === 'kb' ? keycapsFor(s, ch.act) : dev === 'pad' ? padGlyph(ch.at || padPlace(ch.act)) : '';
  const wide = (badge.match(/<kbd/g) || []).length > 1 ? ' wide' : /pad sh/.test(badge) ? ' mid' : '';   // a two-keycap badge (A D, the arrow pair) or the shoulder glyph hangs over the chip's right end: the chip pads out so the badge never sits on its own label
  return `<span class="chip ${cls}${wide}">${esc(ch.label)}${badge ? '<span class="badges">' + badge + '</span>' : ''}</span>`;
}
function renderHint(s, h) {
  hintShown[s] = h;
  const el = $('hc' + s); if (!el) return;
  const key = h ? JSON.stringify([h.title, h.rule, h.rows, h.kick, hintDev(s), seatScheme(s), teamOfSeat(s), stickTurn(s)]) : '';
  const c = M && M.cut, dim = !!(h && h.kick && c && c.kind === 'goal' && c.g.hcOver);
  el.classList.toggle('dim', dim); el.classList.toggle('two', !!(M && M.two));   // two player: the narrower limit, clear of the seat tags
  if (key === hintKey[s]) return;
  hintKey[s] = key;
  el.hidden = !h;
  if (!h) return;
  const dev = hintDev(s);
  el.classList.toggle('kick', h.kick); el.classList.toggle('notitle', !h.title); el.classList.toggle('badged', dev === 'kb' || dev === 'pad');   // badged: the chips wear keycaps or pad glyphs, which stand 9px above the row, so the rows start lower (the badges sat on the rule line)
  $('hc' + s + '-t').textContent = h.title || ''; $('hc' + s + '-r').textContent = h.rule || '';
  $('ht' + s).hidden = h.kick;                              // kick cards sit inside the stick zone: no tick a steering thumb could hit
  $('hc' + s + '-b').innerHTML = h.rows.map(r => `<div class="hc-row">${r.chips.map(ch => chipHtml(s, ch)).join('<span class="hc-or">' + T_('or##buttons') + '</span>')}<span>${esc(r.text)}</span></div>`).join('');
}
function renderHintSwitches() {                            // the pause card's rows, the join cards' ticks, the penalty card's tick and sublines
  const pair = !!(M && M.two && mode === 'match');
  $('pz-hl0').textContent = pair ? T_('Player 1 Hints') : T_('Hints'); $('pz-h1').hidden = !pair; $('pz-cam').hidden = pair || !!practice;
  for (const s of [0, 1]) $('pz-h' + s).setAttribute('aria-pressed', String(hintsOn(s)));
  for (const s of [0, 1]) $('jt' + s).classList.toggle('off', !settings.twoHints[two.swapped ? 1 - s : s]);
  const ps = penCtx && M && M.two ? seatOfTeam(penCtx.team) : 0, on = hintsOn(ps);
  $('m-pen').classList.toggle('nohints', !on); $('ht-pen').classList.toggle('off', !on);
  $('p-goal-s').textContent = $('p-goal').disabled ? T_('Out of Range') : T_('3 Points');
}
/* the tutorial */
function tutMoment(c) { return c.duel ? c.kind : c.kind === 'goal' ? (c.g.watch || !isHuman(c.g.team) ? null : c.g.type === 'drop' ? 'drop' : 'goal') : c.kind; }
function tutSeatOf(c) {                                    // whose first time it is: the duel's owner, the kicker, the feeding or throwing side's player, else the human in it
  const t = c.duel ? c.own : c.kind === 'goal' ? c.g.team : c.kind === 'scrum' ? c.feed : c.team;
  const s = seatOfTeam(t); return s != null ? s : seatOfTeam(1 - t);
}
function tutStart(c) {
  const id = tutMoment(c); if (!id) return;
  const s = tutSeatOf(c); if (s == null) return;
  if (tutSeen(id)) return;
  tutMark(id);                                             // remembered at its first time whether or not the card shows, so the first-time aids come once
  if (!interactive() || !hintsOn(s)) return;
  M.tut = { id, seat:s, step:0, cut:c };
  renderTut();
}
/* a card's words name the control for the device: on a keyboard every key is a {code} token (KeyJ, Slash), which renderTut draws as a
   keycap through tutHtml, as the hint chips do, so Player 2's / . , never read as punctuation in the sentence and A and D never as words */
function tutHtml(text) { return text.split(/(\{[A-Za-z0-9]+\})/).map(part => (/^\{[A-Za-z0-9]+\}$/.test(part) ? `<kbd class="kc">${esc(keyCap(part.slice(1, -1)) || part.slice(1, -1))}</kbd>` : esc(part))).join(''); }
function tutCards(id, s) {
  const dev = hintDev(s), kb = dev === 'kb', pad = dev === 'pad', sch = seatScheme(s) || 'solo', R = sch === 'right';
  const PAD = { bottom:T_('the Bottom Button'), right:T_('the Right Button'), top:T_('the Top Button') };
  const key = act => '{' + KB[sch][act][0] + '}';
  const name = (act, word, en) => (kb ? key(act) : pad ? PAD[padPlace(act, en)] : word);   // a keycap, the Bottom Button, or the button's own word. en: that word in English, where it moves the button (padPlace)
  const steer = kb ? (R ? T_('the Arrows') : T_('{0} and {1}', '{KeyA}', '{KeyD}')) : T_('the Stick'), aim = !(M && M.kids);   // Kids sets the aim
  switch (id) {
    case 'past': return [[T_('Get Past'), T_('Beat the Last Defender')], [T_('Get Past'), !kb ? T_('Flick the Stick Away From Them When the Ring Turns Gold') : R ? T_('Tap an Arrow Away From Them When the Ring Turns Gold') : T_('Tap {0} or {1} Away From Them When the Ring Turns Gold', '{KeyA}', '{KeyD}')]];
    case 'pass': return [[T_('Key Pass'), T_('Two on One')], [T_('Key Pass'), T_('Press {0} on Gold, or {1} If They Drift to Your Runner', name('a', T_('Pass')), name('b', T_('Dummy')))]];
    case 'tackle': return [[T_('Tackle##move'), T_('You Are the Last Defender')], [T_('Tackle##move'), T_('Press {0} When the Ring Turns Gold. They May Step', name('a', T_('Tackle'), 'Tackle'))]];
    case 'block': return [[T_('Block##move'), T_('Their Pass Crosses Your Player')], [T_('Block##move'), T_('Press {0} on the Real Release, Not the Dummy', name('a', T_('Block'), 'Block'))]];
    case 'scrum': return [[T_('Scrum'), T_('Crouch, Bind, Set')], [T_('Scrum'), T_('Press {0} on Set, Then Tap It Fast', name('a', T_('Push')))]];
    case 'lineout': return [[T_('Lineout'), T_('One Jumper Each')], [T_('Lineout'), T_('Press {0} So Your Jumper Is Up When the Ball Arrives', name('a', T_('Jump')))]];
    case 'maul': return maulTutCards(name, kb ? (stickTurn(s) ? (R ? T_('the Arrows') : T_('{0} and {1}', '{KeyA}', '{KeyD}')) : R ? T_('the Arrows') : T_('{0} and {1}', '{KeyW}', '{KeyS}')) : T_('the Stick'));   // src/maul.js: the stick's up and down (across the screen in a behind view)
    case 'goal': return [[T_('Goal Kick'), T_('Kick Between the Posts')], [T_('Goal Kick'), aim ? T_('Steer With {0}, Hold {1}, Let Go in the Gold', steer, name('a', T_('Kick'))) : T_('Hold {0}, Let Go in the Gold', name('a', T_('Kick')))]];
    default: return [[T_('Drop Goal'), T_('Three Points From Open Play')], [T_('Drop Goal'), aim ? T_('Hold {0}, Steer With {1}, Let Go in the Gold Before They Reach You', name('b', T_('Kick')), steer) : T_('Hold {0}, Let Go in the Gold Before They Reach You', name('b', T_('Kick')))]];
  }
}
function renderTut() {
  const T = M && M.tut, el = $('m-tut');
  if (!T) { el.hidden = true; return; }
  const [title, text] = tutCards(T.id, T.seat)[T.step], eb = $('tu-eye');
  eb.textContent = M.two ? T_('Player {0}', T.seat + 1) + ' · ' + T_('Tutorial') : T_('Tutorial'); eb.classList.toggle('p1', M.two && T.seat === 0); eb.classList.toggle('p2', M.two && T.seat === 1);
  $('tu-title').textContent = title; $('tu-text').innerHTML = tutHtml(text);
  $('tu-row').hidden = T.step !== 0; $('tu-play').hidden = T.step === 0;
  setFocus(null); el.hidden = false;
}
function tutAdvance() { if (!M || !M.tut) return; if (M.tut.step === 0) { M.tut.step = 1; renderTut(); } else tutPlay(); }
function tutPlay() {                                        // Play (or Skip): the close-up runs from its first frame
  if (!M || !M.tut) return;
  const c = M.tut.cut; M.tut = null; $('m-tut').hidden = true;
  if (c && c.kind === 'goal' && c.g.type === 'drop' && !c.g.out) { c.g.started = false; c.g.stage = 'hold'; c.g.m = 0; c.g.pt = 0; }   // the thumb still down carries over as at the press; one lifted needs a fresh press
  if (c && c.duel) { c.slowFrom = c.t; c.acc = 0; }
  for (const inp of inputs) { inp.aPressed = inp.bPressed = inp.cPressed = false; inp.flick = 0; }
}
for (const s of [0, 1]) {
  $('ht' + s).addEventListener('click', () => setHints(s, false));
  $('jt' + s).addEventListener('click', () => setHints(s, !hintsOn(s)));
  $('pz-h' + s).addEventListener('click', () => setHints(s, !hintsOn(s)));
}
$('ht-pen').addEventListener('click', () => { const s = penCtx && M && M.two ? seatOfTeam(penCtx.team) : 0; setHints(s, !hintsOn(s)); });
$('m-tut').addEventListener('click', e => { if (e.target && e.target.closest && e.target.closest('button')) return; tutAdvance(); });   // a tap anywhere advances; the buttons speak for themselves
$('tu-next').addEventListener('click', tutAdvance);
$('tu-skip').addEventListener('click', tutPlay);
$('tu-play').addEventListener('click', tutPlay);
/* How to Play's two rows on a computer or with a controller (.desk-only): the solo map's first key for each job, as the buttons' corner
   keycaps show them (the arrows as CSS triangles, never a glyph), and the pad's glyphs by position, as the hint chips draw them */
function renderHowTo() {
  $('h-moves').hidden = !MOVES.run.on; $('h-flick').hidden = MOVES.run.on; $('h-move').hidden = !MOVES.run.on;   // the flick and the pull back only with the switch off (src/running-moves.js)
  $('h-hand').hidden = settings.cat === 'minis';           // tag rugby has no Hand-Off
  const kc = code => (ARROW_KEY[code] ? `<kbd class="kc ar ${ARROW_KEY[code]}"></kbd>` : `<kbd class="kc">${esc(keyCap(code) || code.replace(/^Key/, ''))}</kbd>`);
  const caps = (codes, alt) => `<span class="ctl-kk${alt ? ' alt' : ''}">${codes.map(kc).join('')}</span>`, glyph = g => `<span class="ctl-kk">${g}</span>`;
  const cell = (badge, label) => `<span class="ctl-k">${badge}${esc(label)}</span>`, K = KB.solo, on = MOVES.run.on;
  $('h-kb').innerHTML = '<span class="lbl">' + T_('Keyboard') + '</span>' + cell(caps(K.m.slice(0, 4)) + caps(['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'], true), T_('Run'))
    + cell(caps([K.a[0]]), T_('Pass')) + cell(caps([K.b[0]]), T_('Kick')) + cell(caps([K.c[0]]), T_('Sprint')) + (on ? cell(caps([K.mv[0]]), T_('Skill##button')) : '') + cell(caps(['KeyP']), T_('Pause'));
  $('h-pad').innerHTML = '<span class="lbl">' + T_('Controller') + '</span>' + cell(glyph(padGlyph('x')), T_('Run')) + cell(glyph(padGlyph('bottom')), T_('Pass or Switch'))
    + cell(glyph(padGlyph('left')), T_('Long Pass')) + cell(glyph(padGlyph('top')), T_('Kick')) + cell(glyph(padGlyph('right')), T_('Tackle')) + cell(glyph(padGlyph('l1')), T_('Switch')) + cell(glyph(padGlyph('c')), T_('Sprint'))
    + (on ? cell(glyph(padGlyph('mv')), T_('Skill##button')) : '') + cell(glyph('<i class="pad st"></i>'), T_('Pause'));
}

/* ---------- first-match coach (2026-10-30)
   One short line the first time each open-play move comes up on this device, through say() so it stays a banner (the on-pitch
   tags stay capped at two, and reduced motion already drops the banner's pop). Play is not frozen. One line at a time, and
   none while a game banner is up or two tags are already out. Headless, auto and the menu demo stay quiet.
   The first duel and the first goal kick keep the tutorial card, the hints card and the first-kick path: those already teach
   the moment, so the coach remembers the line and leaves the card and the path to speak. With Hints off and no card up, the
   first duel still gets its one line. A drop goal is the tutorial's own moment. */
function coachClear() { coachLast = null; coachUntil = 0; }
function bannerBusy() { const el = $('banner'); return !!(el && el.innerHTML); }
function coachStepNear(c) {                               // the Side Step hint's window: a standing defender ahead, 3.5–6m off and within 3m across
  const d = dirOf(c.team); let front = 99;
  for (const q of M.players) {
    if (q.team === c.team || !onFeet(q) || (q.x - c.x)*d <= 0.5) continue;
    if (Math.abs(q.y - c.y) < 3) front = Math.min(front, dist(q, c));
  }
  return front >= 3.5 && front <= 6;
}
function coachOpen(t) {                                   // which lines this human's buttons would earn right now
  const due = [], c = ctrlOf(t); if (!c) return due;
  const b = M.ball, k = M.contact, held = b.state === 'held' && b.carrier === c;
  if (held && c.bind && k && k.c === c && (k.tier === 'soft' || k.tier === 'wrap') && canOffload(k)) due.push('offload');
  if (!ourBall(t) && canDive(c)) due.push('tackle');
  if (held && !c.bind) { if (coachStepNear(c)) due.push('step'); due.push('pass'); }
  if (sprintOn(t)) due.push('sprint');
  return due;
}
function coachCut() {                                     // a duel or a place kick. Returns a line to say, or null after remembering one the existing aids already cover
  const c = M.cut; if (!c || c.after) return null;
  if (c.duel && isHuman(c.own) && !tipSeen('duel')) {
    const s = seatOfTeam(c.own);
    if (M.tut || (s != null && hintsOn(s))) { coachMark('duel'); return null; }   // the tutorial card or the hints card already names the gold ring
    if (c.t >= CUT_IN) return 'duel';
  }
  const g = c.kind === 'goal' ? c.g : null;
  if (g && g.type !== 'drop' && !g.watch && isHuman(g.team) && !tipSeen('kick')) {
    const s = seatOfTeam(g.team);
    if (M.tut || g.aid === 'path' || tutSeen('goal') || (s != null && hintsOn(s))) { coachMark('kick'); return null; }   // Easy's path, the card, or a kick this device has already had
    if (c.t >= CUT_IN && (g.stage === 'aim' || g.stage === 'power')) return 'kick';
  }
  return null;
}
function coachPick() {
  const due = [];
  if (M.phase === 'set' && M.set && M.set.kind === 'ruck' && isHuman(M.set.team)) due.push('ruck');   // once: coachTick still waits for a clear banner, and tipSeen keeps it to the first ruck
  if (M.phase === 'cut' && M.cut) { const id = coachCut(); if (id) due.push(id); }
  else if (M.phase === 'play' && !M.cut) for (const t of [0, 1]) if (isHuman(t)) due.push(...coachOpen(t));
  for (const id of COACH_IDS) if (due.includes(id) && !tipSeen(id)) return id;
  return null;
}
function coachStep() {                                    // the Side Step's line, in the words of the device of whoever has the ball
  const t = [0, 1].find(t => isHuman(t) && coachOpen(t).includes('step')), dev = hintDev(t == null ? 0 : seatOfTeam(t));
  return !runMoves() ? 'flick' : dev === 'kb' ? 'stepKey' : dev === 'pad' ? 'stepPad' : 'step';
}
function coachShow(id) {
  coachMark(id);
  coachLast = COACH_LINE[id === 'step' ? coachStep() : id === 'sprint' && hintDev(0) === 'touch' && !two.on ? 'sprintTouch' : id];
  say(coachLast, 'coach');
  coachUntil = performance.now() + 1700;
}
function coachTick() {
  if (!settings.coach || !M || !interactive() || M.paused || M.over || M.tut || M.phase === 'menu' || M.phase === 'break') return;
  const id = coachPick();
  if (!id || performance.now() < coachUntil || bannerBusy() || M.tags.length >= 2 || careerCaption()) return;   // one thing to read at a kick-off: the line waits for the caption
  coachShow(id);
}


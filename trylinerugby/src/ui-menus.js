/* penalty choice: the card's kick is built now, so the card and the kick share one wind */
let penCtx = null;
function openPenalty(team, x, y, dP) {                     // the card for the human side the penalty went to; headless runs choose as the CPU does
  if (M.headless) { cpuPenalty(team, x, y, dP); return; }
  M.phase = 'menu';
  const g = makeGoal(team, penSpot(team, x), y, 'penalty', null);
  penCtx = { team, x, y, g };
  $('p-meta').textContent = T_('{0}m to the Posts', Math.round(g.dist)) + '\u00a0· ' + (g.W.mph < KICK.wind.calm ? T_('Calm##wind') : (windMph() ? T_('Wind {0} MPH', Math.round(g.W.mph)) : T_('Wind {0} km/h', Math.round(g.W.mph*1.609344)))   /* the other languages' players read km/h */);   // breaks after the dot, never before it
  $('p-goal').disabled = g.mClear > KICK.range;
  const s = M.two ? seatOfTeam(team) : null, eb = $('p-eyebrow');   // two player: the card names its player, in his colour, and only his seat acts on it (the mouse always can)
  eb.textContent = s == null ? T_('Penalty') : T_('Penalty') + ' · ' + T_('Player {0}', s + 1); eb.classList.toggle('p1', s === 0); eb.classList.toggle('p2', s === 1);
  navOnly = s;
  renderHintSwitches();                                    // the sublines (3 Points, or Out of Range) and the tick, for this player's Hints
  setFocus(null);
  $('m-pen').hidden = false;
}
for (const [id, c] of [['p-goal','goal'],['p-touch','touch'],['p-tap','tap']]) {
  $(id).addEventListener('click', () => { if (!penCtx) return; $('m-pen').hidden = true; navOnly = null; const p = penCtx; penCtx = null; penChoice(p.team, p.x, p.y, c, p.g); });
}

/* half time and full time */
let breakKind = 'half';
function fillScore(prefix) {
  $(prefix + 'n0').textContent = M.nat[0].id; $(prefix + 'n1').textContent = M.nat[1].id;
}
/* Full time only. Every number is one the match already counted: a slash is made of attempted, a dash is a side
   that does not play duels, and Metres Made is ground gained with the ball toward that side's try line. */
function fillMatchStats() {
  const el = $('br-stats');
  if (breakKind !== 'full') { el.hidden = true; return; }
  const S = M.stats, of = (made, att) => made + '/' + att;
  const row = (label, a, b) => `<tr><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
  const rows = [row(T_('Conversions'), of(S.conv.made[0], S.conv.att[0]), of(S.conv.made[1], S.conv.att[1]))];
  if (S.pen.att[0] + S.pen.att[1]) rows.push(row(T_('Penalty Goals'), of(S.pen.made[0], S.pen.att[0]), of(S.pen.made[1], S.pen.att[1])));
  if (S.dg.att[0] + S.dg.att[1]) rows.push(row(T_('Drop Goals'), of(S.dg.made[0], S.dg.att[0]), of(S.dg.made[1], S.dg.att[1])));
  rows.push(row(T_('Tackles'), of(S.tk.made[0], S.tk.att[0]), of(S.tk.made[1], S.tk.att[1])));
  const duel = t => isHuman(t) ? of(S.duelN.won[t], S.duelN.att[t]) : '\u2013';
  rows.push(row(T_('Duels'), duel(0), duel(1)));
  const metres = t => { const n = Math.round(metresMade(t)); return n < 0 ? '\u2212' + (-n) : String(n); };
  rows.push(row(T_('Metres Made'), metres(0), metres(1)));
  const head = t => `<th scope="col">${esc(M.nat[t].id)}</th>`;
  el.innerHTML = `<table><thead><tr><th scope="col"></th>${head(0)}${head(1)}</tr></thead><tbody>${rows.join('')}</tbody></table><p class="key">${T_('Made / attempted. Metres Made is ground gained with the ball.')}</p>`;
  el.hidden = false;
}
function showBreak(kind) {
  matchdayEvent(kind);
  dayReelMenu();
  breakKind = kind;
  fillScore('br-');
  if (two.lost && two.lost.length) seatLost(two.lost[0]); else $('br-seat').hidden = true;
  $('br-eyebrow').textContent = kind === 'half' ? T_('Half Time') : T_('Full Time');
  $('br-sc').textContent = M.score[0] + ' – ' + M.score[1];
  $('br-tries').textContent = T_('Tries {0} – {1}', M.tries[0], M.tries[1]);
  $('br-pts').hidden = true;
  $('br-go').textContent = kind === 'half' ? T_('Second Half') : M.two ? T_('Rematch') : T_('Continue');
  const pair = kind === 'full' && !!M.two;
  $('br-t0').hidden = $('br-t1').hidden = !M.two;          // the seat tags on the score row: a mirror match has two Farnhams
  if (kind === 'full') {
    const [a, b] = M.score;
    const res = M.two ? (a > b ? T_('Player {0} Wins', 1) : a < b ? T_('Player {0} Wins', 2) : T_('Draw##result')) : a > b ? T_('{0} Win', sideName(M.nat[0])) : a < b ? T_('{0} Win', sideName(M.nat[1])) : T_('Draw##result');   // two player names the player, since both can be Farnham
    $('br-tries').textContent = res + ' · ' + T_('Tries {0} – {1}', M.tries[0], M.tries[1]);
    const cupLine = M.cup && M.cupResultDone && typeof cupBreakLine === 'function' ? cupBreakLine() : '';   // a cup match: Through to the Final, Series 1–0 (src/ui-cups.js)
    if (cupLine) { $('br-pts').textContent = cupLine; $('br-pts').hidden = false; }
    else if (M.champ || M.career || (M.hc && M.hc.kind === 'champ')) {   // a Head Coach Championship Test too
      const mp = matchPoints(a, b, M.tries[0]);
      $('br-pts').textContent = TN_(mp.p, '+{0} Table Point', '+{0} Table Points') + (mp.why.length ? ' · ' + mp.why.join(', ') : '');
      $('br-pts').hidden = false;
    }
    if (pair) {                                              // two player: the series between the two players, counted once a match, Player 1's wins first
      if (!M.seriesDone) { M.seriesDone = true; if (a > b) series.w[0]++; else if (a < b) series.w[1]++; else series.d++; }
      $('br-series').textContent = T_('Series {0} – {1}', series.w[0], series.w[1]) + (series.d ? ' · ' + TN_(series.d, '{0} Draw', '{0} Draws') : '');
    }
  }
  $('br-series').hidden = !pair || series.w[0] + series.w[1] + series.d < 2; $('br-row').hidden = !pair;   // a series needs two matches
  fillMatchStats();
  halfReview(kind);
  lockerCard(kind);                                        // full time: a row for each medal won (src/ui-locker.js)
  setFocus(null);
  $('m-break').hidden = false;
}
function finishMatch() {
  if (!M.two && !practice && !M.skipped && settings.finished < 99) { settings.finished++; save(); }   // one player's own matches, played right through: quitting doesn't count (the Your Ball sign, ui-match.js)
  if (M.champ && champ) { const was = champ.round; recordChampResult(); if (champ.round > was && typeof cupTripleAfter === 'function') cupTripleAfter(champ); }   // a Triple Crown completed by this result tells the Locker (src/cups.js)
  if (M.cup && !M.career && !M.hc && cup && typeof cupRecordMatch === 'function') cupRecordMatch();   // a cup in Championship mode (src/ui-cups.js)
  if (M.career) careerRecordResult();
  if (M.hc && typeof hcRecordResult === 'function' && hcRecordResult() && M.cup) M.cupResultDone = true;   // a Head Coach Test (src/coach.js); a World Cup one has the cup's full-time line too (cupBreakLine)
  if (M.kids) kidsAdapt();                                  // a completed Kids match moves the hidden rating (kids.js): Quick Match, Championship and a Whole Team career alike
  formMatch();                                              // the games played as My Team, for the home's box (src/persistence.js)
  lockerMatch();                                            // the Locker: the feats done this match, and a Championship won (src/locker.js)
  showBreak('full');
  if (!M.skipped) dayReelPlay();                            // every try of the match, by themselves (src/ui-replay.js); after Skip to Full Time only if asked for
}
$('br-go').addEventListener('click', () => {
  if (typeof hcTalkShut === 'function') hcTalkShut();
  $('m-break').hidden = true;
  if (breakKind === 'half') { M.phase = 'set'; secondHalf(); }
  else if (M.two) startTwo();                               // Rematch: the same teams and levels, the series kept
  else exitMatch();
});
$('br-teams').addEventListener('click', () => { $('m-break').hidden = true; startDemo(); openTeams('two'); });   // Change Teams: Player 1's team stays until he changes it, the series kept
$('br-menu').addEventListener('click', () => { $('m-break').hidden = true; exitMatch(); });

/* pause */
// Keep the pause and settings cameras in sync without redrawing the home screen.
function syncCameraButtons() {
  for (const seg of document.querySelectorAll('.seg[data-key]')) {
    if (seg.dataset.key === 'cam') [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', String(CAMERA_IDS[i] === settings.cam)));
  }
}
// The pause card docks at the foot of the screen to compare cameras on the same passage of play.
// Keep the original camera buttons and Resume so gamepad focus and touch still work. Back never restarts play.
function pauseCameraPreview(on) {
  $('m-pause').classList.toggle('cam-preview', on);
  $('pz-cam-back').hidden = !on;
  if (on && quitArmed) { quitArmed = false; $('pz-quit').textContent = T_('Quit Match'); }
}
$('pz-cam-back').addEventListener('click', () => {
  pauseCameraPreview(false);
  const selected = $('pz-cam').querySelectorAll('button')[CAMERA_IDS.indexOf(settings.cam)];
  if (focusEl) setFocus(selected);
  else if (selected && lastPress === 'key') selected.focus();
});
function pause() {
  if (typeof hcWatchHold === 'function' && hcWatchHold()) return;   // Head Coach's Watch has its own Pause, and stops by it (src/ui-coach-watch.js)
  if (typeof hcRunHold === 'function' && hcRunHold()) return;   // and so has a season playing on, a result at a time (src/ui-coach-run.js)
  if (demoOn()) { demoStop(); return; }                    // Watch How has no pause card: a hidden app, a lost focus or a turned phone ends it on the ready card, so nothing can stay held or paused
  if (practice && (practice.done || practice.ready)) return;
  if (!playing() || M.over || M.phase === 'break' || M.skip || ptUp) return;   // ptUp: its Tactics card is up, so it is paused already (src/ui-coach-tactics.js)
  matchdayPause();
  M.paused = true;
  $('pz-score').textContent = practice ? T_(practice.name) : sideName(M.nat[0]) + ' ' + M.score[0] + '\u00a0–\u2060\u00a0' + M.score[1] + ' ' + sideName(M.nat[1]);   // the score never splits across lines (the joiner stops a break after the dash); a drill has no score, so its name
  $('pz-quit').textContent = practice ? practiceBackText() : T_('Quit Match'); quitArmed = false;   // a drill goes back to where it came from (practice.js)
  skipOffer();                                             // Skip to Full Time beside it, against the computer (src/skip-time.js)
  if (two.lost && two.lost.length) seatLost(two.lost[0]); else $('pz-seat').hidden = true;
  renderHintSwitches();
  syncAudioControls();
  syncCameraButtons();
  pauseCameraPreview(false);
  $('pz-cam-note').hidden = true;
  setFocus(null);
  $('m-pause').hidden = false;
  // In another language only (src/lang.js): a longer side's name (Angleterre 0 – 0 France) made smaller to stay on one line as the English
  // does; one still too long at 26px wraps, and the card scrolls, as a long club's name does in English
  const sc = $('pz-score'); langFit(sc, 26, () => { const r = document.createRange(); r.selectNodeContents(sc); return r.getClientRects().length <= 1; });
}
function resume() {
  if (practice && (practice.done || practice.ready)) return;
  if (!M) return;
  M.paused = false; $('m-pause').hidden = true; ptShut();
  pauseCameraPreview(false);
  for (const inp of inputs) { inp.keys.clear(); inp.aPressed = inp.bPressed = inp.cPressed = false; inp.cDown = false; inp.flick = 0; inp.gest = inp.mv = inp.mvKey = null; }
  clearCharge(); // a Kick released on the pause card must not fire when play resumes
  for (const s of M.side) s.pass = null;
  const c = M.cut;
  if (c && c.duel && !c.after) duelResume(c);
  else if (c && c.kind === 'goal' && !c.after) goalResume(c);
  // scrums and lineouts give the thumb a moment too, without replaying a throw backwards
  else if (c && c.kind === 'lineout' && c.outcome == null) { c.t = Math.max(CUT_IN, c.t >= c.throwT ? c.throwT : 0, c.t - 0.6); if (c.t <= c.throwT) c.thrown = false; }   // back to the hooker's hands: the picture throws again, and the throw is heard again with it (src/set-pieces.js)
  else if (c && c.kind === 'scrum' && !c.engaged) c.t = Math.max(CUT_IN, c.t - 0.6);
  else if (c && c.kind === 'maul' && !c.after) maulResume(c);   // src/maul.js
}
/* A two-tap confirm (Quit, Delete Team, Start Fresh, Start New Career, Remove League): the first tap asks again, and the second
   counts only once CONFIRM.gap has passed since the last one, so a quick double tap (one tap read twice) only asks, and so does a mash, for as
   long as it goes on (six taps in a second ended a career: the review of 26 Dec 2026). */
const CONFIRM = { gap:500, at:0, open:0 };
function confirmArm(open) { CONFIRM.at = Date.now(); if (open !== undefined) CONFIRM.open = open ? CONFIRM.at : 0; else CONFIRM.open = 0; }   // open: a card that only asks which (1 Player | 2 Players, Your Union), so a controller's mash on it ends (tapEnough, src/career-life.js); one that throws something away never does
const confirmSoon = () => { const now = Date.now(), soon = now - CONFIRM.at < CONFIRM.gap && !(CONFIRM.open && navPressing && now - CONFIRM.open > TAP_ENOUGH); if (soon) CONFIRM.at = now; return soon; };
/* A held Enter repeats: what it armed it never confirms as well (the review of 26 Dec 2026: held for a second it asked and signed). A new press does. */
let confirmKeyAt = 0;
if (document.addEventListener) document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  if (!e.repeat) confirmKeyAt = Date.now(); else if (CONFIRM.at >= confirmKeyAt) e.preventDefault();
}, true);
let quitArmed = false;
$('b-pause').addEventListener('click', pause);
$('pz-resume').addEventListener('click', resume);
$('pz-quit').addEventListener('click', () => {
  if (!quitArmed) { quitArmed = true; skipDisarm(); confirmArm(); $('pz-quit').textContent = isDesk() ? (practice ? T_('Press Again to Leave') : M.hc ? T_('Press Again to Finish Without You') : T_('Press Again to Quit')) : practice ? T_('Tap Again to Leave') : M.hc ? T_('Tap Again to Finish Without You') : T_('Tap Again to Quit'); return; }   // a Head Coach Test is not thrown away by a quit: it is played on to its end without you, from the score as it stands (src/coach.js hcResolveLive), and the second press says so
  if (confirmSoon()) return;
  if (practice) practiceChoose(true); else exitMatch();   // a drill: Back to Skill Games, or Back to Career for a caller (which hears it as a quit); a duel's Leave Duel, asked here already
});
function pageHidden() { releaseAll(); pause(); if (M && M.hc && typeof hcLiveMark === 'function') hcLiveMark(); if (typeof hcWatchPageHidden === 'function') hcWatchPageHidden(); }   // a Head Coach Test's checkpoint too, played or watched (src/ui-coach-watch.js): closed from the back, it is finished from here (src/coach.js)           // an app switch, the Home swipe, a call or the lock: nothing held can stick, as on a blur (an iPhone may never send the thumb's lift, and a home-screen app may send no blur)
document.addEventListener('visibilitychange', () => { if (document.hidden) pageHidden(); });
window.addEventListener('pagehide', pageHidden);
const uprightPhone = window.matchMedia('(orientation: portrait) and (pointer: coarse)');
function phoneUpright() { pause(); releaseTouch(); }        // the cover pauses the match; the stick and the buttons let go too, so nothing is left held when the phone comes back
function onOrientation() { if (uprightPhone.matches) phoneUpright(); }
if (uprightPhone.addEventListener) uprightPhone.addEventListener('change', onOrientation);
else if (uprightPhone.addListener) uprightPhone.addListener(onOrientation);

/* home. The left column: the wordmark and My Team's box; the right: the five modes (the owner, 20 Dec 2026), Play | Career, then Manage |
   Train Skills, in two even rows of halves, and the Quick Match bar across their foot in the floodlight's yellow ("Maybe squashed so quick game
   along the bottom if so in a different colour"; it said Quick Game until later that day, the owner's call: "Quick match", "Train skills on
   the menu"); then Sound | Commentary and the Settings gear in the corner. The Quick Match bar is first in the markup,
   so the focus and a controller's first press land on it, and a press opens Pick Your Team for one match. Play opens its step (Continue
   Championship while one is saved, Competitions, Skills Duel) and carries a one-line note while a championship or a cup is saved (Continue
   · Round 3 v Wimbledon); Career (the Player career) and Manage (Head Coach, src/ui-coach.js) carry theirs while one is saved. Train Skills opens
   Skill Games, and the gear Team and Settings on its Game tab. My Team's box is one button, to Team and Settings' Team tab; with no club it
   is My Team and Pick Your Club and nothing else. Each step shows in the home's place (HOME_STEPS), Back at its top left; Team and Settings
   has two tabs, Team | Game, in its top bar in place of the title. The arrow keys move between the modes as a controller's ring does. Two
   Player has no button here (the owner: "take out 2 player from the menu. doesn't work for mobile"): openJoin is its way in, kept with the
   mode. Before 20 Dec 2026 the four tiles were Play (Quick Match inside it) | Career (Player or Head Coach) and Skill Games | Settings. */
const BOOL = { hints:1, coach:1 };
const HOME_STEPS = {                                         // each step: its title, its Back's words, the box it opened from, and the step Back goes to
  match:{ title:K_('Play'), back:K_('Back to Menu'), from:'b-match' },   // the owner, 2026-12-09: "Game should be "play"" (the tile, its step and Competitions' Back; Team and Settings' Game tab is another thing and keeps its name)
  champ:{ title:K_('Competitions'), back:K_('Back to Play'), from:'b-comps', up:'match' },
  drills:{ title:K_('Skill Games'), back:K_('Back to Menu'), from:'b-drills' },
  settings:{ title:K_('Team and Settings'), back:K_('Back to Menu'), from:'b-set' },
};
const HOME_STEP_IDS = { match:/^b-(gcont|comps|duel)$/, champ:/^(b-champ|hc-)/, drills:/^(pr-|b-help$)/, settings:/^(b-grown|b-lang|b-my|b-players|b-import|b-locker|b-cabinet)$/ };   // a step's buttons by id, where an element cannot say (the tools' stand-in DOM)
const HOME_TAB_IDS = /^(b-my|b-players|b-import|b-locker|b-cabinet)$/;   // Team and Settings' Team tab's buttons by id (the rest of the step is its Game tab)
let homeStep = null;                                         // the step on show (a HOME_STEPS key), or null for the modes
let homeTab = 'game';                                        // Team and Settings' tab on show: 'team' (My Team's box opens it) or 'game' (the tile opens it)
const homePanel = k => (k === 'settings' && homeTab === 'team' ? $('ts-team') : $('hp-' + k));   // a step's panel on show
function renderHome() {
  $('ver').textContent = T_('Version {0}', GAME_VERSION);  // small, at the foot of Team and Settings' Game tab (data.js)
  if (typeof langHome === 'function') langHome();          // the Language button's name (src/ui-lang.js)
  syncAudioControls();                                     // Sound and Commentary: the home's switches, Settings and Pause (src/ui-matchday.js)
  storeRender();                                           // the locks, Grown-Ups, the Super Fan's colours on My Team's box (src/ui-store.js)
  for (const seg of document.querySelectorAll('.seg[data-key]')) {
    const key = seg.dataset.key;
    if (key === 'sound' || key === 'commentary') continue;
    const val = key === 'diff' ? kidsSegIndex() : BOOL[key] ? ((key === 'hints' ? settings.hints || settings.coach : settings[key]) ? 0 : 1) : settings[key];   // Difficulty is Kids | Easy | Normal | Hard (kids.js)
    [...seg.children].forEach((b, i) => b.setAttribute('aria-pressed', String((key === 'cam' ? CAMERA_IDS[i] : i) === val)));
  }
  if (typeof profileSettings === 'function') profileSettings();   // Age Group under Difficulty: the profile's answer (src/profile.js)
  myHome();
  homeCabinet();
  champHome();
  homeGame();
  renderCareerHome();
  if (typeof renderManageHome === 'function') renderManageHome();   // Manage's note: Head Coach's job (src/ui-coach.js)
  practiceGroups();                                         // Skill Games: the contact games hidden for the youngest and Driving for a Junior, the grown-ups' panel shut (practice.js)
  lockerHome();                                             // a dot on Locker while a new medal waits (src/ui-locker.js)
  if (typeof importHome === 'function') importHome();      // Add Your Team on the Team tab, where the team screen's Add Your Team card would show (src/import.js)
  homeSetNote();
  if (typeof playersHome === 'function') playersHome();     // the player's badge beside the gear, and the Team tab's player row (src/ui-players.js)
  homeStepDraw();
  homeNotesFit();                                           // Play's, Career's and Manage's notes, written in full just above, fitted again to their line (a redraw with no homeFit after it: the store's prices, Add Your Team shut, My Profile)
}
/* The Settings gear's dot: Move Up to Easy waiting in Grown-Ups (the Game tab), or a new medal in the Locker (the Team tab), said in its
   name. Touched only when it changes. */
function homeSetNote() {
  const b = $('b-set'), ready = typeof storeLive === 'function' && storeLive() && typeof kidsReady === 'function' && kidsReady(), fresh = typeof lockerNew === 'function' && lockerNew();
  const label = T_('Settings') + (ready ? ', ' + T_('a suggestion waiting') : '') + (fresh ? ', ' + T_('a new medal') : '');
  if (b.classList.contains('note') !== (ready || fresh)) b.classList.toggle('note', ready || fresh);
  homeSay(b, 'Label', label);
}
/* The modes, or one step in their place with its title and Back (hidden while For Grown-Ups, which has its own Back to Skill Games, is
   open), Offline Ready, Install Game and Updating going with whichever shows. Team and Settings shows its tabs in the title's place and the
   tab chosen's panel. */
function homeStepDraw() {
  const k = HOME_STEPS[homeStep] ? homeStep : null, st = k && HOME_STEPS[k], set = k === 'settings';
  homeStep = k;
  $('home-side').hidden = $('home-main').hidden = !!k; $('home-step').hidden = !k;
  for (const id of Object.keys(HOME_STEPS)) $('hp-' + id).hidden = id !== k || (set && homeTab !== 'game');
  $('ts-team').hidden = !(set && homeTab === 'team');
  $('ts-tabs').hidden = !set; $('hs-title').hidden = set;
  for (const [b, tab] of [[$('ts-tab-team'), 'team'], [$('ts-tab-game'), 'game']]) { const on = tab === homeTab; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }
  if (st) { $('hs-title').textContent = T_(st.title); $('hs-back').textContent = T_(st.back); }
  $('hs-back').hidden = k === 'drills' && !$('pr-grownups').hidden;
  const tools = $('app-tools'), at = $(k ? 'hs-head' : 'home-mark');   // Offline Ready, Install Game and Updating: beside the wordmark, or at a step's top right, so they show wherever the home is
  if (at && typeof at.appendChild === 'function' && tools.parentNode && tools.parentNode !== at) at.appendChild(tools);
}
/* A note under Continue Championship: Bath · Round 2 of 5. The team's name (and its separator) is a span of its own (.rn-name); a long one
   ends in an ellipsis on a phone held sideways (styles.css). */
function homeNote(el, text, name) {
  const i = name ? text.indexOf(name + ' · ') : -1;
  el.innerHTML = i < 0 ? esc(text) : esc(text.slice(0, i)) + '<span class="rn-name">' + esc(name + ' · ') + '</span>' + esc(text.slice(i + name.length + 3));
  el.hidden = false;
}
const homeSay = (el, k, v) => { const key = 'said' + k; if (!el.dataset || el.dataset[key] === v) return; el.dataset[key] = v; el.setAttribute(k === 'Label' ? 'aria-label' : k === 'Role' ? 'role' : 'tabindex', v); };   // an attribute set only when it changes, so a home drawn again touches no control (tools/store.mjs)
const homeLive = b => !!b && !b.hidden && !b.disabled && !(b.closest && b.closest('[hidden]')) && (!b.getBoundingClientRect || b.getBoundingClientRect().width > 0 || !b.closest);
/* Where the focus and a controller's first press land: the Quick Match bar on the modes; a step's first button that can be pressed. */
function homeFirst(ring) {                                   // ring: false for the keyboard's focus
  if (!homeStep) return $('b-quickgame');
  const p = homePanel(homeStep), all = sel => (p && p.querySelectorAll ? [...p.querySelectorAll(sel)] : []);
  if (homeStep === 'match' && homeLive($('b-gcont'))) return $('b-gcont');   // Play: Continue Championship on top while one is saved
  const lvl = ring !== false && homeStep === 'settings' && homeTab === 'game' ? all('[data-key="diff"] button').find(b => homeLive(b) && b.getAttribute && b.getAttribute('aria-pressed') === 'true') : null; if (lvl) return lvl;   // Settings under a controller: the level in use, never Minis: a second X there changed the whole game
  return (homeStep === 'champ' ? all('.btn').find(homeLive) : null)   // Competitions: Continue Championship, or the tier's first competition, before the tiers
    || all('.btn, .seg button').find(homeLive) || $('hs-back');
}
DEFAULT_FOCUS['s-home'] = homeFirst;
function homeStepOf(el) {                                    // the step a button is in, or null for the modes and My Team's box
  if (!el) return null;
  const at = typeof el.closest === 'function' ? el.closest('[data-step]') : null;
  if (at && at.dataset) return at.dataset.step;
  return Object.keys(HOME_STEP_IDS).find(k => HOME_STEP_IDS[k].test(el.id || '')) || null;
}
const homeTabOf = el => (el && ((typeof el.closest === 'function' && el.closest('#ts-team')) || HOME_TAB_IDS.test(el.id || '')) ? 'team' : 'game');   // the Team and Settings tab a button is on
/* The home: on the modes, or, for focus inside a step (a drill just played, How to Play, the Locker), on that step (and its tab) with
   the focus there. */
function goHome(focus) {
  const ring = navPressing || !!focusEl;                    // a controller brought us: its ring is on the button we came from, or its next press would start a Quick Match (27 Dec 2026)
  if (typeof nativePutBack === 'function') nativePutBack();   // the app: a save Preferences gave back late goes in first (native.js)
  if (typeof profileRun !== 'undefined' && profileRun) {   // a first launch's setup under way ends with nothing set (src/profile.js): the home is for a game that is set up, the app's late copy of a save included
    const R = profileRun; profileRun = null;
    if (typeof playersSetupDone === 'function') playersSetupDone();   // a player just added is a player from here (20 Dec 2026): no Cancel at their next setup, as there is none
    if (R.unionLive) { profileAbandon(); return; }         // the page in a union picked but not kept: loaded again in the save's own language, quietly
    if (R.union) unionSet(settings.union);                 // likewise a union in the same language: the save's own put back, nothing to load
  }
  navOnly = null;
  homeStep = homeStepOf(focus);
  if (homeStep === 'settings') homeTab = homeTabOf(focus);
  resultsSync();                                             // a results file that came during a pick or a match is used from here (src/results.js)
  renderHome();
  showScreen('s-home');
  homeFit();
  const b = homeLive(focus) && typeof focus.focus === 'function' ? focus : homeFirst(false);   // a click's Event passed in as goHome's handler is no button: the first one then, never the page's body
  if (b && typeof b.focus === 'function') b.focus();
  if (ring && b && b === focus) setFocus(b);
  if (linkWait) linkLater();                                 // a team link that came while the home was not showing (linkBoot)
}
function homeFocus(b, ring) {                                // the focus on b, and a controller's ring with it where the ring was showing
  if (!b) return;
  setFocus(ring ? b : null);
  if (typeof b.focus === 'function') b.focus({ preventScroll:true });
}
/* A step shown in the home's place: its first button focused (or focus, a button in it). Team and Settings on a tab: tab. */
function homeOpen(k, focus, tab) {
  if (!HOME_STEPS[k]) return;
  const ring = !!focusEl;
  if (k === 'settings') homeTab = tab === 'team' || tab === 'game' ? tab : focus ? homeTabOf(focus) : homeTab;
  homeStep = k; renderHome(); homeFit();
  homeFocus(homeLive(focus) ? focus : homeFirst(ring), ring);
}
/* Team and Settings' tabs: the tab pressed shown, the focus staying on it (a controller's ring too). */
function homeTabPick(tab) {
  if (homeStep !== 'settings' || (tab !== 'team' && tab !== 'game')) return;
  const ring = !!focusEl, b = tab === 'team' ? $('ts-tab-team') : $('ts-tab-game');
  homeTab = tab; renderHome(); homeFit();
  homeFocus(b, ring);
}
/* Back: Competitions to Play, any other step to the modes, the focus on what opened it (Team and Settings' Team tab: My Team's box). */
function homeBack() {
  const st = HOME_STEPS[homeStep]; if (!st) return;
  if (st.up) { homeOpen(st.up, $(st.from)); return; }
  const ring = !!focusEl, box = homeStep === 'settings' && homeTab === 'team' && !!myClubTeam();   // the Team tab: back on My Team's box, which opens it
  homeStep = null; renderHome(); homeFit();
  homeFocus(box ? $('my-box') : $(st.from), ring);
}
/* The home on a step (Competitions, after New Championship or a cup put away), or on the modes. */
function homeShow(k, focus) { goHome(focus); if (HOME_STEPS[k] && homeStep !== k) homeOpen(k, focus); }
/* The Quick Match bar: Pick Your Team for one match, Back to Menu returning to it (the owner, 20 Dec 2026: Quick Match was inside Play until then;
   the bar said Quick Game until later that day, the owner's call, and now uses the team screen's own Quick Match key). */
$('b-quickgame').addEventListener('click', () => { ac(); openTeams('quick', null, { from:$('b-quickgame') }); });
/* Play: its step, Competitions | Skills Duel (src/duel.js). While a championship or a cup is saved (Play's note says Continue), Continue
   Championship on top of it, across the row, as Competitions has it (champHome), and the focus on it: picking it up is one press from the
   step Play opens. */
$('b-match').addEventListener('click', () => { ac(); homeOpen('match'); });
$('b-gcont').addEventListener('click', () => champGo());     // as Competitions' own Continue does: its lock, the cup's or the championship's hub
$('b-comps').addEventListener('click', () => { ac(); homeOpen('champ'); });   // locked on the free tier, as Championship's headline was: each competition opens the Unlock card
$('b-drills').addEventListener('click', () => { ac(); homeOpen('drills'); });
$('b-set').addEventListener('click', () => { ac(); homeOpen('settings', null, 'game'); });   // the gear: the Game tab, the settings one press away as before
$('hs-back').addEventListener('click', () => homeBack());
$('pr-grown').addEventListener('click', () => { $('hs-back').hidden = true; });          // For Grown-Ups: its own Back to Skill Games (practice.js)
$('pr-grown-back').addEventListener('click', () => { $('hs-back').hidden = false; });
$('ts-tab-team').addEventListener('click', () => { ac(); homeTabPick('team'); });
$('ts-tab-game').addEventListener('click', () => { ac(); homeTabPick('game'); });
/* My Team's box: one button, to Team and Settings' Team tab (a press or Enter or Space on it, its role a button's). With no club it is not a
   button: Pick Your Club inside it is (myHome). */
function homeBoxGo() { if (!myClubTeam()) return; ac(); homeOpen('settings', null, 'team'); }
$('my-box').addEventListener('click', e => { if (e && e.target && typeof e.target.closest === 'function' && e.target.closest('#b-mypick')) return; homeBoxGo(); });
$('my-box').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === $('my-box')) { if (e.preventDefault) e.preventDefault(); homeBoxGo(); } });
$('b-mypick').addEventListener('click', () => { ac(); myClubOpen($('b-mypick')); });
/* The home's own moves, for the arrow keys and a controller's ring alike (navMove asks it first); undefined leaves the move to the nearest
   button that way (navNearest). On the modes: Down from Manage or Train Skills is the Quick Match bar and Up from Sound, Commentary or the gear is the bar; Up from the bar goes
   back to the tile Down came from (else Manage) and Down to Sound. Left from the modes' first column (the Quick Match bar and Sound among them) goes to My Team's box (or its Pick Your Club), and
   Right from it goes back to the tile Left came from (homeNavLeft), else the tile level with it, so Left then Right is where it started;
   Up and Down from the box go nowhere. On a step, Down from Back (or from Team and Settings' tabs) lands on the step's first row
   (Competitions' tiers, which sit to its right), and Up from that row goes back up (Team and Settings: to the tab on show); Down from Play's Continue Championship, across its top, is Competitions, and Up from either half is it; in Team and
   Settings' Game tab Up and Down go a row at a time, to the button nearest across (Difficulty, Half Length | Union, Sound | Commentary | Match Help
   with Grown-Ups a fourth on the app; Age Group and Camera are hidden there), the last row's Down to nothing, and Left and Right stay in their row, nothing past either end; along the top bar, Left
   and Right go Back, Team, Game. */
let homeNavLeft = null;                                      // the last Left from a tile into My Team's column: { at:the button it landed on, box:the tile it left }
let homeNavBar = null;                                       // the tile (Manage or Train Skills) the last Down into the Quick Match bar came from, where Up from the bar goes back
const HOME_ABOVE_BAR = ['b-manage', 'b-drills'], HOME_FOOT = ['home-sound', 'home-commentary', 'b-player', 'b-set'];   // the row over the Quick Match bar, and the row under it (b-player: the player's badge, with two players or more: src/ui-players.js)
function homeNavTo(from, dx, dy, cands) {
  if (!from || $('s-home').hidden) return undefined;
  const to = homeNavPick(from, dx, dy, cands);
  if (dx < 0 && !dy && to && $('home-main').contains(from) && $('home-side').contains(to)) homeNavLeft = { at:to, box:from };
  if (dy > 0 && !dx && to === $('b-quickgame') && HOME_ABOVE_BAR.includes(from.id)) homeNavBar = from;
  return to;
}
function homeNavPick(from, dx, dy, cands) {
  const main = $('home-main'), side = $('home-side'), r = el => el.getBoundingClientRect(), mid = (el, k) => { const q = r(el); return k === 'x' ? q.left + q.width/2 : q.top + q.height/2; };
  if (homeStep) {
    const back = $('hs-back'), p = homePanel(homeStep), inside = cands.filter(el => p.contains(el)), top = Math.min(...inside.map(el => r(el).top));
    const tabs = homeStep === 'settings' ? [$('ts-tab-team'), $('ts-tab-game')].filter(el => cands.includes(el)) : [], head = [back, ...tabs].filter(el => cands.includes(el));
    if (head.includes(from) && dx && !dy) { const i = head.indexOf(from) + dx; return head[i] || null; }   // along the top bar: Back, Team, Game
    if (head.includes(from) && !dx && dy > 0) {                     // Down from the top bar: the step's first row, never past it
      const row = inside.filter(el => r(el).top - top < 4).sort((a, b) => Math.abs(mid(a, 'x') - mid(from, 'x')) - Math.abs(mid(b, 'x') - mid(from, 'x')));
      return row[0] || null;
    }
    if (head.includes(from) && !dx && dy < 0) return null;
    if (!head.includes(from) && !dx && dy < 0 && inside.includes(from) && r(from).top - top < 4) {   // Up from the step's first row: Back, or the tab on show
      const tab = tabs.find(el => el.getAttribute('aria-selected') === 'true');
      return tab || (cands.includes(back) ? back : null);
    }
    if (homeStep === 'settings' && homeTab === 'game' && dx && !dy && inside.includes(from)) {   // the Game tab: Left and Right along the row only (Match Help's Off once went to the Camera, Grown-Ups' Right to Gender), nothing past its end
      const f0 = r(from).bottom, x0 = mid(from, 'x'), row = inside.filter(el => el !== from && Math.abs(r(el).bottom - f0) <= 8 && (mid(el, 'x') - x0)*dx > 4);   // a row by its foot, as Up and Down read it
      return row.sort((a, b) => Math.abs(mid(a, 'x') - x0) - Math.abs(mid(b, 'x') - x0))[0] || null;
    }
    if (homeStep === 'settings' && !dx && dy && inside.includes(from)) {   // Team and Settings: Up and Down a row at a time, on its button nearest across (Age Group's thirds over Sound's halves would otherwise send Junior two rows down)
      const foot = el => r(el).bottom, f0 = foot(from), way = inside.filter(el => (foot(el) - f0)*dy > 8);   // a row by its foot: Grown-Ups stands on Sound's
      if (!way.length) return null;                                       // the last row: nothing under it
      const near = way.reduce((a, el) => (Math.abs(foot(el) - f0) < Math.abs(foot(a) - f0) ? el : a));
      return way.filter(el => Math.abs(foot(el) - foot(near)) <= 8).sort((a, b) => Math.abs(mid(a, 'x') - mid(from, 'x')) - Math.abs(mid(b, 'x') - mid(from, 'x')))[0];
    }
    if (homeStep === 'settings' && homeTab === 'team' && dx && !dy && inside.includes(from)) return null;   // the Team tab's rows: one control a row
    if (homeStep === 'match' && from === $('b-gcont') && !dx && dy > 0 && cands.includes($('b-comps'))) return $('b-comps');   // Play's Continue across the top: Down on Competitions, the first half, at any width
    if (homeStep === 'match' && (from === $('b-comps') || from === $('b-duel')) && !dx && dy < 0 && cands.includes($('b-gcont'))) return $('b-gcont');   // and Up from either half on it, never past it to Back
    return undefined;
  }
  const bar = $('b-quickgame');                                     // the Quick Match bar, across the modes' foot: the rows over and under it go to it, never past it
  if (bar && cands.includes(bar) && !dx && dy > 0 && HOME_ABOVE_BAR.includes(from.id)) return bar;
  if (bar && cands.includes(bar) && !dx && dy < 0 && HOME_FOOT.includes(from.id)) return bar;
  if (from === bar && !dx && dy < 0) return homeNavBar && cands.includes(homeNavBar) ? homeNavBar : cands.includes($('b-manage')) ? $('b-manage') : undefined;   // Up: back to the tile Down came from, else Manage
  if (from === bar && !dx && dy > 0) return cands.includes($('home-sound')) ? $('home-sound') : undefined;   // Down: Sound, the row's first
  if (from === bar && dx > 0 && !dy) return null;                    // the bar is the row: nothing to its right
  if (side.contains(from) && dy && !dx) return cands.filter(el => el !== from && side.contains(el) && (mid(el, 'y') - mid(from, 'y'))*dy > 0).sort((a, b) => (mid(a, 'y') - mid(b, 'y'))*dy)[0] || null;   // My Team's column: its box, and Install Game over it where the browser offers one (the ring stuck on that, 28 Dec 2026)
  if (dx > 0 && !dy && side.contains(from)) {                        // Right from My Team's column: back to the tile Left came from, else the tile level with it
    if (homeNavLeft && homeNavLeft.at === from && cands.includes(homeNavLeft.box)) return homeNavLeft.box;
    const y = mid(from, 'y'), boxes = cands.filter(el => main.contains(el)).sort((a, b) => Math.abs(mid(a, 'y') - y) - Math.abs(mid(b, 'y') - y) || r(a).left - r(b).left);
    return boxes[0] || null;
  }
  if (dx < 0 && !dy && main.contains(from) && r(from).left - r(main).left < 2) {   // Left from the modes' first column: My Team's box, or its Pick Your Club
    const left = cands.filter(el => side.contains(el));
    return left.find(el => el.id !== 'b-install') || left[0] || null;
  }
  return undefined;
}
/* The arrow keys on the home move the focus to the nearest button that way, as a controller's ring moves (navNearest, src/input-devices.js):
   Down from Play to Manage, Right from Play to Career, Up from the Quick Match bar to Manage or Train Skills. Escape on a step is Back. */
$('s-home').addEventListener('keydown', e => {
  if (e.key === 'Tab' && focusEl && lastDev === 'pad' && !e.altKey && !e.ctrlKey && !e.metaKey) { setFocus(null); setDev('kb'); }   // Tab after a controller: the keyboard's, and its focus the one outline again (Settings hides any other while a ring shows)
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (e.key === 'Escape' && homeStep && !$('hs-back').hidden) { if (e.preventDefault) e.preventDefault(); homeBack(); return; }
  const d = { ArrowUp:[0, -1], ArrowDown:[0, 1], ArrowLeft:[-1, 0], ArrowRight:[1, 0] }[e.key];
  if (!d) return;
  const cands = navCands($('s-home')), at = document.activeElement;
  let to = cands.includes(at) ? homeNavTo(at, d[0], d[1], cands) : homeFirst(false);
  if (to === undefined) to = navNearest(cands, at, d[0], d[1]);
  if (e.preventDefault) e.preventDefault();
  if (to && typeof to.focus === 'function') { to.focus(); if (focusEl) setFocus(to); }
});
for (const seg of document.querySelectorAll('.seg[data-key]')) {
  [...seg.children].forEach((btn, i) => btn.addEventListener('click', () => {
    const key = seg.dataset.key;
    if (key === 'sound' || key === 'commentary') { setAudioPreference(key, i === 0); return; }
    if (key === 'diff' && i >= 3 && !storeGate('hard', () => btn.click())) return;   // Hard is in the Full Game (src/store.js)
    if (key === 'diff' && kidsLevel() && i !== 0 && minisOn()) { minisAsk(() => { kidsSegSet(i); save(); renderHome(); }); return; }   // a Mini taking the game off the Kids level is asked Leave Minis? first, and Keep Minis leaves it as it was; anyone else switches at once, with no grown-up check (the owner, 2026-11-14: kids.js)
    if (key === 'diff') kidsSegSet(i); else if (BOOL[key]) settings[key] = i === 0; else settings[key] = key === 'cam' ? CAMERA_IDS[i] : i;
    if (key === 'cam') {
      settings.camPick = true;                              // a Top explicitly picked here survives a reload
      if (M && M.paused && !$('m-pause').hidden) {
        if (M.cut) $('pz-cam-note').hidden = false;
        else if (!practice && !M.two && !M.tut && M.phase !== 'menu') pauseCameraPreview(true);
        save(); syncCameraButtons(); return;
      } else if (!$('s-home').hidden) BV.peekUntil = performance.now() + BV_DEMO_PEEK;
    }
    if (key === 'hints') settings.coach = settings.hints; // one home switch for control hints and coach tips
    save(); renderHome();
  }));
}

/* What is under way. 'champ' is a championship (live or at its Final Table) or a cup, 'career' a career; with both, the one played last
   (settings.last, set as a match of either starts); null is nothing. Since 1.10 each has its own tile's note (Game's, Career's), so the home
   asks this nowhere; the save keeps settings.last and the tools read it. */
function homeUnder() {
  const ch = !!cup || !!(champ && champ.teams && champ.teams[champ.user]), cr = !!career;
  return ch && cr ? (settings.last === 'career' ? 'career' : 'champ') : ch ? 'champ' : cr ? 'career' : null;
}
const homeStage = label => { const s = String(label || '').replace(/ of \d+$/, ''), round = /^Round (\d+)$/.exec(s); return round ? T_('Round {0}', round[1]) : typeof cupSay === 'function' ? cupSay(s) : T_(s); };   // a fixture's label, kept in English (Round 3 of 5, Test 2 of 3, Pool A, Semi-Final), as shown: cupSay, src/ui-cups.js
const homeVs = (label, t) => [homeStage(label), t ? T_('v {0}', listName(t)) : ''].filter(Boolean).join(' ');
/* A career's fixture, as the Career tile says it: Round 2 v Bath, Pool A v France, Transfer Window; once the year's matches are played, how
   it ended (careerResult: the title chase, Winners, Knocked Out, Series Won). */
function homeCareerFix(cr) {
  if (cr.phase === 'transfer') return T_('Transfer Window');
  const f = typeof careerAhead === 'function' ? careerAhead(cr) : null;
  if (f) return homeVs(f.label, f.teams[f.home === f.user ? f.away : f.home]);
  return typeof careerResult === 'function' && typeof careerOutcome === 'function' ? careerResult(cr, careerOutcome(cr)) : T_('Year {0}', cr.year);
}
/* What is under way, in full: Championship · Round 3 v Wimbledon, World Cup · Semi-Final v France, Career · Round 2 v Bath; Quick Match for
   nothing. The tiles' notes say it without its first part (homeNoteSet). */
function homeContinueLine(w) {
  if (w === 'champ' && cup && typeof cupFixture === 'function') {
    const fx = cupFixture(cup);
    return cupTitle(cup) + ' · ' + (fx ? homeVs(fx.label, cup.teams[fx.opp]) : cupSay(cupLabel(cup)));   // a cup by its own name (cupTitle, src/cups.js: a county cup's is on the cup)
  }
  if (w === 'champ') return T_('Championship') + ' · ' + (champ.round >= 5 ? T_('Final Table') : homeVs('Round ' + (champ.round + 1), champ.teams[userFixture(champ).opp]));
  if (w === 'career') return T_('Career') + ' · ' + homeCareerFix(career);
  return T_('Quick Match');
}
/* A line in its parts, each kept whole (styles.css, .bx-sub .nw): Championship · | Round 3 | v Wimbledon. Kept for the tools; the tiles'
   notes are one line since 1.10 (homeFit). */
function homeChunks(text) {
  return String(text).split(' · ').flatMap((part, i, all) => {
    const m = part.match(/^(.+?) (v .+)$/), bits = m ? [m[1], m[2]] : [part];
    if (i < all.length - 1) bits[bits.length - 1] += ' ·';
    return bits;
  }).map(b => '<span class="nw">' + esc(b) + '</span>').join(' ');
}
function homeLine(el, text) { el.textContent = text; el.innerHTML = homeChunks(text); el.hidden = false; }   // the text first: the tools' stand-in DOM keeps no children
/* A tile's note, one line: Continue · and what is under way (fix), fitted by homeFit, which steps it down to 13px, then drops Continue ·,
   then the round, never the opponent; or a plain word (Quick Match), fix null. */
function homeNoteSet(el, fix, plain) {
  if (fix) { el.dataset.fix = fix; el.textContent = T_('Continue') + ' · ' + fix; }
  else { delete el.dataset.fix; el.textContent = plain || ''; }
  if (el.style) el.style.fontSize = '';
  el.hidden = !fix && !plain;
}
/* Play's tile: Continue · Round 3 v Wimbledon while a championship or a cup is saved (a press then opens Play's step with Continue
   Championship on top: champHome), read out with the tile's name; no note otherwise (it said Quick Match until 20 Dec 2026, when Quick
   Game became a mode of its own). */
function homeGame() {
  const ch = !!cup || !!(champ && champ.teams && champ.teams[champ.user]), n = $('game-note');
  homeNoteSet(n, ch ? homeContinueLine('champ').split(' · ').slice(1).join(' · ') : null, '');
  homeSay($('b-match'), 'Label', ch ? T_('Play') + ', ' + n.textContent : T_('Play'));
}

/* My Team: your club and your country, picked on the team screen (openTeams('my')) and kept as settings.myClub and myNat. A club is any side
   the team picker offers bar a nation: a national league's, Local's, one you made or imported, or a side of My League. Since 1.10 there is
   no default club (the owner, 2026-11-16: "Don't start with Farnham unless directed to it via a specific team sign-up link ... Start
   generically with the ability to search from the top of the hierarchy"): unset, or gone (a team deleted, its league removed), it is the
   Super Fan's club (a purchase is a club choice, as a team link is), else no club at all (null), bar a save from before 1.10, which keeps
   Farnham (settings.myClubLegacy, persistence.js). Every caller handles no club: the home's box says Pick Your Club, Quick Match's Your Team
   and Career's club open the Filter at its top, Championship offers no side to play as, Competitions' Local tier offers Pick Your County,
   My Profile's My Team row reads Pick Your Club and the look stands in a plain kit (MY_PLAIN). The country unset is England. Quick Match
   and 2 Players only offer the club first in Player 1's list, marked My Team, and never pick it; Championship (the club for a league, the
   country for an international competition) and a new Career pick it for you, to change there. */
function myClubFind(k) {
  if (typeof k !== 'string' || !k) return null;
  return custom.find(t => t.key === k) || (importLeague && importLeague.teams.find(t => keyOf(t) === k))
    || TEAM_LISTS.filter(l => l.tier > 0).map(l => l.teams.find(t => t.id === k)).find(Boolean) || null;
}
const myClubTeam = () => myClubFind(settings.myClub) || storeHomeTeam() || (settings.myClubLegacy ? DEFAULT_TEAM : null);
const MY_PLAIN = { name:'', kit:'#888888', trim:'#f2efe6' };   // the kit with no club: plain, in the shirt's own fallback colours (jersey)
function myNatTeam(cat) { const id = settings.myNat || 'ENG'; return cat ? natPlays(cat).find(n => n.id === id) || null : NATIONS.find(n => n.id === id); }   // in the category's twelve or beyond it (NAT_MORE: Tonga), or null (Canada on Men, Tonga on Women)
function myPool() {                                       // the list My Team's club is on: a built-in list, My League, or (a team you made, which follows every list, or no club) null
  const t = myClubTeam();
  if (!t || t.custom) return null;
  if (importLeague && importLeague.teams.includes(t)) return IMPORT_POOL;
  const l = listHomeOf(t);
  return l ? l.key : 'sur';
}
/* My Team's picker with no club yet (the home's Pick Your Club, Team and Settings' and My Profile's): the team screen on My Team, its Filter
   open at the top, nothing chosen; with a club, on that club as ever. from: the button it opened from, where Back goes. */
function myClubOpen(from) {
  openTeams('my', null, { from });
}
/* ---------- team links (1.10, web) ----------
   A club's own sign-up link, as a URL or a QR code made of it (the owner, 2026-11-16: "Don't start with Farnham unless directed to it via a
   specific team sign-up link, for example, a QR code or a custom URL"): the game's address with #club=<the club's code or name>, e.g.
   .../trylinerugby/#club=farnham or #club=FAR. The code is matched against every club's, in any case; the name as its slug (pickSlug:
   farnham, old-wimbledonians), or a Super Fan club's key (FAN_CLUBS). A hash, not a query: the service worker serves a #link from its cache
   offline, as the game itself (sw.js passes a ?query to the network). Read once as the game starts (linkBoot, boot.js), then taken off
   the address (history.replaceState), so a reload or a bookmark never asks again. A first launch's setup opens its Club on that club's
   card, Pick Farnham (profileRun.link, src/profile.js); after the setup, a club that is not My Team's already asks once: Make Farnham My
   Team?, Change | Keep (linkAsk). An unknown club is ignored. Web only: an installed home-screen copy keeps its own storage, and the app
   cannot take a link until it has one of its own. */
function linkFind(v) {
  const k = String(v == null ? '' : v).trim().toLowerCase(); if (!k || k.length > 64) return null;
  const slug = pickSlug(k);                                  // a name typed or encoded (Old%20Alleynians) as its slug
  const fan = typeof FAN_CLUBS !== 'undefined' ? FAN_CLUBS.find(c => c.key === k || c.key === slug) : null, ft = fan && typeof storeTeamOf === 'function' ? storeTeamOf(fan) : null;
  if (ft) return ft;
  const clubs = TEAM_LISTS.filter(l => l.tier > 0).flatMap(l => l.teams);
  return clubs.find(t => String(t.id).toLowerCase() === k) || clubs.find(t => pickSlug(t.name) === slug)
    || clubs.find(t => t.full && pickSlug(t.full) === slug) || null;   // a club's own name before another's full name (#club=melbourne: Melbourne, not Melbourne Derbys, whose full name it is)
}
function linkRead() {                                        // #club=<v> on the address: its club (or null), the hash taken off
  let h = '';
  try { h = String((typeof location !== 'undefined' && location.hash) || ''); } catch (e) { return null; }
  const m = /^#(?:[^#]*&)?club=([^&#]*)/i.exec(h); if (!m) return null;
  try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { /* a page with no history: nothing to tidy */ }
  let v = m[1];
  try { v = decodeURIComponent(v.replace(/\+/g, ' ')); } catch (e) { /* a malformed escape: as typed */ }
  return linkFind(v);
}
let linkPending = null;                                      // a first launch's link, where the setup opens later (the tools': profileSetupOpen takes it)
let linkWait = null;                                         // a link that came while the home was under something else: asked as it comes back (linkLater)
function linkBoot() {
  const t = linkRead(); if (!t) return null;
  if (typeof profileRun !== 'undefined' && profileRun) { profileRun.link = t; return t; }   // the setup under way: its Club opens on this club's card
  if (typeof profileFirst !== 'undefined' && profileFirst) { linkPending = t; return t; }
  if (myIs(t)) return t;                                     // already My Team's: nothing to ask
  const busy = $('s-home').hidden || linkCard || (typeof document !== 'undefined' && document.querySelector && document.querySelector('.modal:not([hidden]):not(#m-link)'));
  if (busy) linkWait = t; else linkAsk(t);                   // the home under something else (a match, the team screen, a card): asked as the home comes back (goHome)
  return t;
}
/* A link opened while the game is already open in the tab (the address's hash changed, the page kept): read as at the start, the hash
   taken off, the question asked on the home. */
function linkLater() { const t = linkWait; linkWait = null; if (t && !myIs(t) && !linkCard) linkAsk(t); }
try { if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('hashchange', () => linkBoot()); } catch (e) { /* no window: the tools */ }
/* Make Farnham My Team?, Change | Keep, as Leave Minis? is asked (minisAsk, kids.js): over the home, the rest inert, the focus on Keep, a
   double tap that opened it never going on to Change, Escape and a controller's B as Keep. Change makes the club My Team's (the country as it
   was), and the home shows it. */
let linkCard = null;                                         // the open card: { team, back, ring, inert }
function linkAsk(t) {
  if (linkCard) linkClose(false);
  const pad = lastDev === 'pad', act = document.activeElement || null, ring = pad && focusEl ? focusEl : null;
  linkCard = { team:t, back:ring || act, ring:!!ring, inert:[] };
  const m = $('m-link'), body = document.body;
  $('ln-q').textContent = T_('Make {0} My Team?', t.name);
  const none = !myClubTeam(); $('ln-go').textContent = none ? T_('Make This My Team') : T_('Change'); $('ln-keep').textContent = none ? T_('Not Now') : T_('Keep');   // no club yet: nothing to change or keep, so Add Your Team's own pair
  if (pad && act && act.blur) act.blur();
  if (body && body.children) for (const el of body.children) if (el !== m && el.id !== 'rotate' && !el.inert) { el.inert = true; linkCard.inert.push(el); }   // Turn Your Phone Sideways stays live
  m.hidden = false;
  confirmArm();
  if (pad) setFocus($('ln-keep'));
  else { setFocus(null); const k = $('ln-keep'); if (k && k.focus) k.focus(); }
}
function linkClose(go) {
  const g = linkCard; if (!g) return;
  linkCard = null;
  $('m-link').hidden = true; setFocus(null);
  for (const el of g.inert) el.inert = false;
  if (go) {
    settings.myClub = keyOf(g.team); save();
    if (!$('s-home').hidden) { renderHome(); homeFit(); const b = $('my-box'); if (g.ring) setFocus(b); if (b.focus) b.focus(); return; }
  }
  const shown = !!g.back && !(g.back.closest && g.back.closest('[hidden]'));
  if (g.ring && shown) setFocus(g.back);
  else if (shown && g.back.focus) g.back.focus();
}
$('ln-go').addEventListener('click', () => { if (linkCard && !confirmSoon()) linkClose(true); });
$('ln-keep').addEventListener('click', () => linkClose(false));
$('m-link').hidden = true;                                   // closed until asked for (the test harness's stand-in elements start open)
DEFAULT_FOCUS['m-link'] = () => $('ln-keep');
window.addEventListener('keydown', e => {                  // while the card is open no key reaches the game: Escape is Keep, the arrows go between the two
  if (!linkCard) return;
  if (e.stopPropagation) e.stopPropagation();
  const k = e.key, to = { ArrowLeft:'ln-go', ArrowUp:'ln-go', ArrowRight:'ln-keep', ArrowDown:'ln-keep' }[k];
  if (k === 'Escape') linkClose(false);
  else if (to) { const b = $(to); if (b && b.focus) b.focus(); if (focusEl) setFocus(b); }
  else return;
  if (e.preventDefault) e.preventDefault();
}, true);
/* A built-in club's own list: the first it is on, or the county it is shown under (LOCAL_VIEW: Aldershot is Hampshire's). null for none. */
function listHomeOf(t) {
  const v = t && LOCAL_VIEW[t.id] && TEAM_LISTS.find(x => x.key === LOCAL_VIEW[t.id] && x.teams.includes(t));
  return v || TEAM_LISTS.find(x => x.tier > 0 && x.teams.includes(t)) || null;
}
const myIs = t => { if (!t) return false; if (isNation(t)) return !t.legend && t.id === (settings.myNat || 'ENG'); const c = myClubTeam(); return !!c && keyOf(t) === keyOf(c) && !t.custom === !c.custom; };   // no club: no club side is My Team's
/* My Team's club, last season (PR #14's Your Team info): its league and place, as its list has them. Real figures from the club's list, so
   only a built-in club with a line has one; a nation, a team you made or imported, a My League side and a club with no figures (Quins, New
   Zealand, Japan, Scotland) show none, never an invented one. myRecordLine is the rest of PR #14's line (won, lost, scored, conceded):
   since 2026-11-11 the game shows it nowhere (the home's box shows the games you have played as the club instead), and only the tools
   read it (tools/home.mjs 6b), kept so the figures stay checked against the club's list. A club whose league published no table (most of
   Counties 1, LOCAL) has its place only, and no record line. */
const myLeagueLine = t => (t && t.league ? t.league + ' · ' + ordinal(t.place) + ' Last Season' : '');
const myRecordLine = t => (t && t.league && t.w != null ? ['Won ' + t.w, ...(t.d ? ['Drew ' + t.d] : []), 'Lost ' + t.l, t.pf + ' Scored', t.pa + ' Conceded'].join(' · ') : '');
const FORM_WORD = { W:K_('Won'), D:K_('Drawn'), L:K_('Lost') };
const FORM_LETTER = { W:K_('W##won'), D:K_('D##drawn'), L:K_('L##lost') };   // the letter on the chip, as the tables' heads write it
/* My Team's box: the club's shirt, name, stars and league line; the games you have played as it (formOf, src/persistence.js) and its last
   five results, the latest on the right of them; the country's shirt and name; Change | Add Your Team | Locker. */
/* The club's latest first team result (src/results.js), in the last five's place: one line with the outcome a coloured word (Won 38-34
   v Old Alleynians), then its date with this week's Form beside it; Home or Away and the Form's last day in its title and read out. The
   Form shows only where the player's matches would have it: the club's Men side, never at the Kids level. Your Games then heads the
   games played in the game, so the club's real record and yours are never read as one. No result: the box exactly as it was. */
function myReal(c, e, place = e) {             // place: its place this season, which can stand when no result does (src/results.js): Your Games then heads your own all the same
  const box = $('my-real'), cat = settings.cat || 'men', d = e && cat === 'men' ? realDelta(c) : 0;
  $('my-box').classList.toggle('real', !!(e || place));
  $('my-sub').hidden = !(e || place); box.hidden = !e;
  if (!e) { box.innerHTML = ''; box.title = ''; return; }
  const o = e.res, opp = realOpp(e), until = f => T_('{0} until {1}', f, realDay(e.until)), where = e.ha === 'h' ? T_('Home##match') : e.ha === 'a' ? T_('Away##match') : T_('Neutral##match');
  box.innerHTML = `<span aria-hidden="true" class="rr-shown"><b class="rr-line"><span class="rr-out ${o.toLowerCase()}">${T_(REAL_WORD[o])}</span> ${esc(realScore(e))} <span class="rr-v">${T_('v##versus')}</span> ${esc(opp)}</b>`
    + `<span class="rr-sub"><span class="rr-when">${esc(realDay(e.date))}</span>${d ? `<span class="gap form ${d > 0 ? 'up' : 'down'}">${esc(realForm(d))}</span>` : ''}</span></span>`
    + `<span class="sr">${esc(T_('Last Result: {0}', realLine(e)) + ', ' + where + ', ' + realDay(e.date) + (d ? '. ' + until(realFormSaid(d)) : ''))}</span>`;
  box.title = where + ' · ' + e.comp + (d ? ' · ' + until(realForm(d)) : '');
}
/* My Country's last Test, in its title and read out only (there is no room for a line of its own): the women's table on Women. */
function myNatReal(n) {
  const cat = settings.cat || 'men', e = realNews(n, cat), t = cat === 'men' || cat === 'women' ? natList(cat).find(x => x.id === n.id) : null, d = e && t ? realDelta(t) : 0;
  return e ? { text:T_('Last Test: {0}', realLine(e)) + (d ? ', ' + realForm(d) : ''), said:T_('Last Test: {0}', realLine(e)) + (d ? ', ' + realFormSaid(d) : '') } : null;
}
/* Your latest game as My Team's club (formOf's sc and vs, src/persistence.js), in the band between the league and Played, Won, Drawn and
   Lost: Last Game, then the outcome a coloured word, the score and the opponent (Won 24-17 v Guildfordians), on one line that steps down
   and then ends short where the opponent is long (homeFit). Your own game only, never a real club's: the club's real result, where the web
   shows one, has the band instead (myReal). No score saved (a new record, an old save): the box exactly as it was. */
const LAST_WORD = { W:K_('Won'), D:K_('Drew'), L:K_('Lost') };   // as a result line says it (Drew 10-10), where the chips' words are Won, Drawn, Lost
function myLast(f) {
  const el = $('my-last'), on = !!(f && Array.isArray(f.sc) && f.vs);
  el.hidden = !on;
  if (!on) { el.innerHTML = ''; return; }
  const o = formRes(f.sc[0], f.sc[1]), word = T_(LAST_WORD[o]), line = T_('{0} {1}-{2} v {3}##your last game: Won 24-17 v Guildfordians', word, f.sc[0], f.sc[1], f.vs);
  el.innerHTML = `<span class="ml-k" aria-hidden="true">${esc(T_('Last Game'))}</span><b class="ml-line" aria-hidden="true"><span class="rr-out ${o.toLowerCase()}">${esc(word)}</span> ${f.sc[0]}-${f.sc[1]} <span class="rr-v">${esc(T_('v##versus'))}</span> ${esc(f.vs)}</b><span class="sr">${esc(T_('Last Game: {0}', line))}</span>`;
}
function myHome() {
  const c = myClubTeam(), n = myNatTeam(null), box = $('my-box'), none = !c;
  /* No club (1.10): the box is My Team and Pick Your Club, nothing else, and not a button itself; Team and Settings' My Team row is My Team
     with Change (My Profile, whose My Team row reads Pick Your Club, and the only way to the look). */
  box.classList.toggle('none', none); $('my-none').hidden = !none;
  if (none) {
    if (typeof box.removeAttribute === 'function' && typeof box.getAttribute === 'function' && box.getAttribute('role')) { box.removeAttribute('role'); box.removeAttribute('tabindex'); }   // not a button itself: Pick Your Club inside it is
    if (box.dataset) { delete box.dataset.saidRole; delete box.dataset.saidTab; }
    homeSay(box, 'Label', T_('My Team'));
    myReal(null, null); myLast(null);
    $('ts-shirt').innerHTML = ''; $('ts-shirt').hidden = true; $('ts-name').textContent = T_('My Team'); $('ts-league').textContent = '';
    homeSay($('b-my'), 'Label', T_('Change My Profile'));
    homeFit();
    return;
  }
  const f = formOf(c), g = formOf(n), played = r => r.w + r.d + r.l;
  const figs = r => [T_('Played {0}', played(r)), T_('Won {0}', r.w), T_('Drawn {0}', r.d), T_('Lost {0}', r.l)].join(', ');
  $('my-shirt').innerHTML = jersey(c);
  if (typeof profileHomePic === 'function') profileHomePic(c);   // your player in My Team's kit in the shirt's place, once there is a look and the art is in (src/profile.js)
  $('my-name').textContent = listName(c);
  $('my-stars').innerHTML = ratedStars(c);
  const re = realNews(c, 'men'), rp = realPlace(c), moved = realMoved(c);   // the club's last result and its place this season from results.json, each while it stands (src/results.js); last season's line otherwise, its place left out for a club in another league now
  $('my-league').innerHTML = rp ? `<span>${esc(rp.league)}</span><span class="sep"> · </span><span>${esc(ordinal(rp.pos))}${rp.pts != null ? `<span class="pts">${esc(' · ' + T_('{0} Pts', rp.pts))}</span>` : ''}</span>`
    : moved ? `<span>${esc(realLeague(c))}</span>`
    : c.league ? `<span>${esc(c.custom ? c.league : T_(c.league))}</span><span class="sep"> · </span><span>${esc(T_('{0} Last Season', ordinal(c.place)))}</span>` : '';   // myLeagueLine, the league over its place
  myReal(c, re, rp);
  myLast(re ? null : f);
  $('my-rec').innerHTML = [[T_('Played##matches'), played(f)], [T_('Won##matches'), f.w], [T_('Drawn##matches'), f.d], [T_('Lost##matches'), f.l]].map(([w, v]) => `<div><dt>${w}</dt><dd>${v}</dd></div>`).join('');
  const last = f.last.split('');
  $('my-form').innerHTML = last.map(x => `<li class="fm ${x.toLowerCase()}"><span aria-hidden="true">${T_(FORM_LETTER[x])}</span><span class="sr">${T_(FORM_WORD[x])}</span></li>`).join('') + '<li class="fm none" aria-hidden="true"></li>'.repeat(FORM_LAST - last.length);   // the letter seen, the word read out
  $('my-form').setAttribute('aria-label', last.length ? TN_(last.length, 'Last Result', 'Last {0} Results') : T_('No Results Yet'));
  const nat = $('my-nat'), nr = myNatReal(n);
  nat.innerHTML = `${jersey(n, 'mini')}<b aria-hidden="true">${esc(listName(n))}</b><span class="sr">${esc(T_('My Country: {0}', listName(n)) + (played(g) ? ', ' + figs(g) : '') + (nr ? '. ' + nr.said : ''))}</span>`;   // read out with its own record (a span takes no aria-label)
  nat.setAttribute('title', listName(n) + (played(g) ? ': ' + figs(g) : '') + (nr ? (played(g) ? '. ' : ': ') + nr.text : ''));
  homeSay(box, 'Role', 'button'); homeSay(box, 'Tab', '0');   // one button, to Team and Settings' Team tab (homeBoxGo)
  homeSay(box, 'Label', T_('My Team: {0}, Change in Team and Settings', listName(c)));
  /* Team and Settings' Team tab: My Team's row, the shirt, the name and the league with its place (this season's while a result is fresh),
     and Change, which opens My Profile (src/profile.js), whose own Change is My Team's picker. */
  $('ts-shirt').innerHTML = jersey(c); $('ts-shirt').hidden = false; $('ts-name').textContent = listName(c);
  $('ts-league').textContent = rp ? rp.league + ' · ' + ordinal(rp.pos) : moved ? realLeague(c) : c.league ? (c.custom ? c.league : T_(c.league)) + ' · ' + T_('{0} Last Season', ordinal(c.place)) : '';
  homeSay($('b-my'), 'Label', T_('Change My Profile: {0}, {1}', listName(c), listName(n)));
  homeFit();
}
/* The Trophy Cabinet's row on Team and Settings' Team tab: each kind won, its trophy in its metal and the count (2 Titles · 1 Crown), the
   Super Fan's rosette; shown once a season or a cup is finished, or a Super Fan trophy is held, as the Trophy Cabinet's button always was. */
const CAB_STRIP = [['league', 'champions', n => TN_(n, '{0} Title', '{0} Titles'), n => TN_(n, 'Title##trophy', 'Titles##trophies')], ['triple', 'tripleCrowns', n => TN_(n, '{0} Triple Crown', '{0} Triple Crowns'), n => TN_(n, 'Crown##trophy', 'Crowns##trophies')],
  ['euro', 'euro', n => TN_(n, '{0} European Cup', '{0} European Cups'), n => TN_(n, 'Cup##trophy', 'Cups##trophies')], ['world', 'world', n => TN_(n, '{0} World Cup', '{0} World Cups'), n => TN_(n, 'Cup##trophy', 'Cups##trophies')], ['tour', 'tour', n => TN_(n, '{0} Home Nations Tour', '{0} Home Nations Tours'), n => TN_(n, 'Tour##rugby tour', 'Tours##rugby tours')]];   // the count in full, read out, and the short word beside the number
function homeCabinet() {
  const fans = typeof lockerFanClubs === 'function' ? lockerFanClubs() : [], b = $('b-cabinet');
  b.hidden = !champHistory.length && !fans.length;
  if (b.hidden) return;
  const t = savedHonours(), metal = k => (typeof trophyMetal === 'function' ? trophyMetal(k) : 'silver');
  const won = CAB_STRIP.filter(([, key]) => (t[key] || 0) > 0).map(([k, key, name, word]) => ({ k, n:t[key], name:name(t[key]), word:word(t[key]) }));
  $('tc-list').innerHTML = won.map(x => `<span class="tc-it"><span class="cup-trophy" data-kind="${x.k}" data-metal="${metal(x.k)}" aria-hidden="true"></span>${x.n}<span class="tc-w">&nbsp;${x.word}</span></span>`).join('')
    + fans.map(() => `<span class="tc-it"><span class="cup-trophy" data-kind="fan" data-metal="${metal('fan')}" aria-hidden="true"></span></span>`).join('');
  const said = [...won.map(x => x.name), ...fans.map(f => T_('Super Fan Trophy') + ', ' + f.club.name)];
  b.setAttribute('aria-label', T_('Trophy Cabinet') + (said.length ? ': ' + said.join(', ') : ''));
  homeFit();
}
/* My Team's box steps down a level at a time (styles.css, .my-box[data-fit]) until it holds everything it shows: while its lines are too
   many for its height, and while the league or the country is cut short, for the levels that only shrink (up to 3: a smaller shirt leaves
   the words more room), never dropping a line for a long name. Long names then step down until they fit (Christchurch, Bloemfontein), the
   Trophy Cabinet row's words go where its trophies need the room, and the tiles' notes are fitted to their one line, once the home has a
   size (again once the game's typefaces load). */
const HOME_FIT_SHRINK = 3;
function homeFit() {
  if ($('s-home').hidden) return;
  homeNotesFit();
  const strip = $('b-cabinet');
  if (!strip.hidden && strip.dataset && strip.getBoundingClientRect && strip.getBoundingClientRect().width > 0) {
    delete strip.dataset.fit;
    const list = $('tc-list');
    if (list.scrollWidth > list.clientWidth + 0.5) strip.dataset.fit = 'short';
  }
  const box = $('my-box'), name = $('my-name');
  if (!box.dataset || !name.style || !name.getBoundingClientRect || box.getBoundingClientRect().height === 0) return;
  name.style.fontSize = '';
  delete box.dataset.fit;
  if (box.classList.contains('none')) return;               // no club: My Team and Pick Your Club, nothing to step down
  const cut = e => !!e && e.offsetWidth > 0 && e.scrollWidth > e.clientWidth + 0.5;
  const over = lvl => box.scrollHeight > box.clientHeight + 0.5 || (lvl < HOME_FIT_SHRINK && [...box.querySelectorAll('.my-league > span, .my-nat b')].some(cut));
  for (let lvl = 1; lvl <= 6 && over(lvl - 1); lvl++) box.dataset.fit = String(lvl);
  let px = parseFloat(getComputedStyle(name).fontSize) || 30;
  while (name.scrollWidth > name.clientWidth + 0.5 && px > 16) { px -= 1; name.style.fontSize = px + 'px'; }
  /* your last game: a long opponent steps the line down to 16px; then Last Game gives way (.short) and the line steps on to 13px (the floor)
     before the opponent's end goes */
  const ml = box.querySelector('.ml-line'), last = $('my-last');
  if (ml && ml.style && last.classList) {
    const step = floor => { for (let n = parseFloat(getComputedStyle(ml).fontSize) || 20; cut(ml) && n > floor; ) { n -= 1; ml.style.fontSize = n + 'px'; } };
    last.classList.remove('short'); ml.style.fontSize = ''; step(16);
    if (cut(ml)) { last.classList.add('short'); ml.style.fontSize = ''; step(13); }
  }
  const rr = box.querySelector('.rr-line');   // real results: a long opponent (v United Services, Portsmouth) steps the result line down, to 13px (the floor) at the least, before its end goes
  if (rr && rr.style) { rr.style.fontSize = ''; for (let n = parseFloat(getComputedStyle(rr).fontSize) || 20; cut(rr) && n > 13; ) { n -= 1; rr.style.fontSize = n + 'px'; } }
}
/* Play's, Career's and Manage's notes, one line each: Continue · Round 3 v Wimbledon where it fits; else a pixel at a time down to 13px (the floor);
   then without Continue ·; then without the round, v Wimbledon, the opponent never the part cut. A county club too long for the half even
   so (v Old Caterhamians at 568 wide) takes a second line rather than lose its end (.two). A line that already fits keeps its size. */
function homeNotesFit() {
  for (const note of [$('game-note'), $('career-note'), $('manage-note')]) {
    if (!note || note.hidden || !note.style || !note.dataset || !note.dataset.fix || !note.getBoundingClientRect || note.getBoundingClientRect().width === 0) continue;
    const fix = note.dataset.fix, wide = () => note.scrollWidth > note.clientWidth + 0.5, vs = fix.match(new RegExp('(?:^| )(' + T_('v {0}', '\n').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace('\n', '.+') + ')$'));
    note.style.fontSize = ''; note.classList.remove('two'); note.classList.remove('any'); note.textContent = T_('Continue') + ' · ' + fix;
    for (let n = parseFloat(getComputedStyle(note).fontSize) || 14; wide() && n > 13; ) { n -= 1; note.style.fontSize = n + 'px'; }
    if (wide()) note.textContent = fix;
    if (wide() && vs) note.textContent = vs[1];
    if (wide()) note.classList.add('two');
    /* (20 Dec 2026) Japanese keeps a word whole on its two lines (styles.css, keep-all) and the language fitter makes it smaller, to 10px
       (src/lang.js); a name still too long for the line at 10px (a side typed or imported, 東京ラグビーフットボールクラブ) would be cut, so
       it breaks where it must instead (.any), every character shown */
    if (langCode === 'ja' && note.classList.contains('two')) { const was = note.style.fontSize; note.style.fontSize = '10px'; if (wide()) note.classList.add('any'); note.style.fontSize = was; }
  }
}
$('b-my').addEventListener('click', () => { ac(); profileOpen(); });   // My Profile (src/profile.js): the age group and look, and My Team's picker, its old job, one press on

/* Competitions (Match's second step): Continue first while a championship or a cup is saved (its hub then has New Championship or Start
   Fresh); otherwise International | National | Local, the team screen's tier names, and that tier's competitions: the nation's championship
   (its six), the World Cup and the Home Nations Tour; each national league, a trophy on the four that lead to the European Cup; Surrey,
   Counties and My League. Each goes to the team screen with only that competition's sides. All of it is the Full Game's (src/store.js). */
let homeTier = null;                                       // the tier on show, while the game runs: first the one My Team's club is on
const champComps = tier => (tier === 0 ? [['int', K_('Championship')], ['world', K_('World Cup')], ['tour', K_('Home Nations Tour')]]
  : tier === 1 ? TEAM_LISTS.filter(l => l.tier === 1 && (!l.world || l.key === myPool())).map(l => [l.key, l.name])   // the world's amateur leagues (WORLD): only your own club's
  : LOCAL.on ? [...(myCounty() ? [[myCounty(), TEAM_LISTS.find(l => l.key === myCounty()).name], ['county', K_('Other County')]] : [['county', K_('Pick Your County')]]), ...(importLeague ? [[IMPORT_POOL, K_('My League')]] : [])]   // no club (1.10): Pick Your County, the Filter on the County column
  : [...TEAM_LISTS.filter(l => l.tier === 2).map(l => [l.key, l.name]), ...(importLeague ? [[IMPORT_POOL, K_('My League')]] : [])]);
/* LOCAL (the owner, 14 Nov 2026, Build): Local's competitions are your county, Other County and My League. Your county is the one My Team's
   club is shown under (Aldershot: Hampshire); Surrey for a club with none (a nation's, a professional side, one you made or imported).
   Other County is the team screen on every county, the Filter open on County | Teams: a club picked plays its own county's championship.
   With no club at all (1.10) there is no county of yours (null): Pick Your County in their place, the same team screen with its Filter at
   the top, no county chosen. */
function myCounty() {
  const t = myClubTeam(); if (!t) return null;
  const l = !t.custom && !isNation(t) ? listHomeOf(t) : null;
  return l && l.tier === 2 && l.county ? l.key : 'sur';
}
let champCounty = false;                                   // Championship's Other County: the team screen on the county ladder
$('hc-tier').innerHTML = TEAM_TIERS.map((n, i) => `<button data-tier="${i}">${n}</button>`).join('');   // plain words (data.js)
for (const b of $('hc-tier').querySelectorAll('[data-tier]')) b.addEventListener('click', () => { homeTier = +b.dataset.tier; champHome(); });
function champHome() {
  const note = $('champ-note');
  const live = champ && champ.teams && champ.teams[champ.user] && champ.round < 5;
  const done = champ && champ.teams && champ.teams[champ.user] && champ.round >= 5;
  const saved = !!cup || !!live || !!done;
  $('hc-go').hidden = !saved; $('hc-new').hidden = saved;
  if (cup && typeof cupHomeNote === 'function') {           // a cup under way, or finished and not yet put away (src/ui-cups.js)
    $('b-champ').textContent = cupFixture(cup) ? T_('Continue {0}##a cup or a tour under way', cupTitle(cup)) : T_('Final Result');   // by its own name: Competitions offers a Championship, a World Cup and a Tour as three things, and all three read Continue Championship (26 Dec 2026)
    cupHomeNote(note, cup);
  } else if (live) {
    $('b-champ').textContent = T_('Continue Championship');
    homeNote(note, champNote(champ), sideName(champ.teams[champ.user]));
  } else if (done) {
    $('b-champ').textContent = T_('Final Table');
    homeNote(note, champNote(champ), sideName(champ.teams[champ.user]));
  } else { $('b-champ').textContent = T_('Continue Championship'); note.hidden = true; }
  storeMark($('b-champ'), 'champ');
  $('b-gcont').hidden = !saved; $('b-gcont').textContent = $('b-champ').textContent; storeMark($('b-gcont'), 'champ'); $('hp-match').classList.toggle('go', saved);   // Play's step: the same Continue on top
  $('hc-fresh').textContent = T_('New Competition'); freshArmed = false;
  if (homeTier == null) homeTier = poolTier(myPool() || 'sur');
  for (const b of $('hc-tier').querySelectorAll('[data-tier]')) b.setAttribute('aria-pressed', String(+b.dataset.tier === homeTier));
  const comps = champComps(homeTier), key = comps.map(c => c.join(':')).join() + (storeLive() && !storeHas('champ') ? ':locked' : '');
  const box = $('hc-comps');
  if (box.dataset.key !== key) {                            // drawn again only when the tier or a lock changes, so a controller's ring stays put; a long name (the United Rugby Championship) is .long: its lock goes in the corner (styles.css)
    box.dataset.key = key;
    box.className = 'hc-comps n' + comps.length;
    box.innerHTML = comps.map(([k, n]) => `<button class="btn hc-comp${n.length > 20 ? ' long' : ''}" id="hc-${k}" data-comp="${k}">${typeof cupEuroLeague === 'function' && cupEuroLeague(k) ? `<span class="cup-trophy" data-kind="euro" data-metal="${trophyMetal('euro')}" role="img" aria-label="${T_('European Cup')}"></span>` : ''}<span>${esc(T_(n))}</span></button>`).join('');
    for (const b of box.querySelectorAll('[data-comp]')) { b.addEventListener('click', e => champPick(b.dataset.comp, e)); storeMark(b, 'champ'); }
  }
}
function champPick(k, e) {
  ac();
  if (!storeGate('champ', () => champPick(k))) return;     // locked: the Unlock card
  if (cup || champ) { champGo(); return; }                 // one is saved: its own hub (the home shows Continue then)
  const how = k === 'county' && typeof pickFilterHow === 'function' ? pickFilterHow(e, $('hc-county')) : null;
  openTeams('champ', k, { from:$('hc-' + k) });             // Back comes back to it
  if (k === 'county') pickFilter(0, '', { dev:how, from:'sheet', top:!myCounty() });   // Other County: the Filter open on County | Teams, your county marked; Pick Your County (no club): at its top, no county chosen
}
/* Continue Championship, in Competitions and on top of Play, is this, never one button pressing the other: a click inside a click has no finger of
   its own, so the double tap's hold (tapMark, src/career-life.js) lost the press behind the hub, and on a device stalled for a moment a second
   tap played its match unseen (the review, 25 Dec 2026). */
function champGo() {
  ac();
  if (!storeGate('champ', champGo)) return;                // locked: the Unlock card; a championship under way stays saved
  if (cup) { renderCup(); showScreen('s-cup'); }          // a cup under way (src/ui-cups.js)
  else if (champ) { renderHub(); showScreen('s-hub'); }
  else homeOpen('champ');
}
$('b-champ').addEventListener('click', () => champGo());
/* New Championship (the owner, 15 Nov 2026: "Choosing game needs to allow a new game here"): under Continue, the saved championship or cup
   put away, then the tiers and competitions: the one way out of it since 26 Dec 2026, when Start Fresh went from its hub. One with matches left asks again first (the two-tap confirm);
   a finished one goes at once, as its hub's own New Championship does. */
let freshArmed = false;
$('hc-fresh').addEventListener('click', () => {
  ac();
  const open = cup ? !!cupFixture(cup) : !!(champ && champ.round < 5);
  if (open && !freshArmed) { freshArmed = true; confirmArm(); $('hc-fresh').textContent = isDesk() ? T_('Press Again to Start New') : T_('Tap Again to Start New'); return; }
  if (open && confirmSoon()) return;
  if (cup) { cupRetain(cup); cup = null; } else if (champ) { archiveChampionship(champ); champ = null; }
  save(); homeOpen('champ');                                  // the tiers and competitions, the focus on the first
});
$('b-cabinet').addEventListener('click', () => { renderCabinet('home-history'); showScreen('s-cabinet'); $('s-cabinet').scrollTop = 0; });
$('cab-back').addEventListener('click', () => goHome($('b-cabinet')));
$('b-help').addEventListener('click', () => { renderHowTo(); showScreen('s-help'); });
$('h-back').addEventListener('click', () => goHome($('b-help')));

/* two player: the join screen (openJoin: no button on the home since 2026-11-09, the mode and its checks kept), then the team screen
   for each player, then the match.
   Both seats start on the keyboard halves, so a keyboard pair has nothing to set up; a controller takes a seat with one press on this
   screen (the seats model is switched on here, so pads can claim), Use Keyboard gives it back, Swap Players swaps the halves and the
   Difficulty that goes with them. Each player's Difficulty is his own and is remembered. Each seat's card carries its legend: the
   keycaps or pad buttons for Run, Pass, Kick and Sprint, lit while held, so a pair learns the keys here and sees a keyboard that can't
   hold them all. Player 1 picks his team first, then Player 2. */
let twoSel = { teams:[DEFAULT_TEAM, null], levels:[1, 1], picking:0 }, series = { w:[0, 0], d:0 };
const KEY_LEGEND = {
  left:[[K_('Run'), ['KeyW', 'KeyA', 'KeyS', 'KeyD']], [K_('Pass'), ['KeyF']], [K_('Kick'), ['KeyG']], [K_('Sprint'), ['KeyH']]],
  right:[[K_('Run'), ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']], [K_('Pass'), ['Slash']], [K_('Kick'), ['Period']], [K_('Sprint'), ['Comma']]],
  solo:[[K_('Run'), ['KeyW', 'KeyA', 'KeyS', 'KeyD']], [K_('Pass'), ['KeyJ']], [K_('Kick'), ['KeyK']], [K_('Sprint'), ['KeyL']]],
};
const ARROW_KEY = { ArrowUp:'u', ArrowLeft:'l', ArrowDown:'d', ArrowRight:'r' };
function seatDev(s) { return seatScheme(s) ? T_('Keyboard') : T_('Controller'); }
function legendHtml(s) {                                   // the seat's legend: Run Pass Kick Sprint, keycaps by the scheme (arrows as CSS triangles, never a glyph) or the pad's glyphs by position, with Tackle and Skill, which have buttons of their own there
  const cell = (caps, label, four) => `<span class="lg"><span class="caps${four ? ' four' : ''}">${caps}</span><span class="lbl">${T_(label)}</span></span>`;
  const sch = seatScheme(s);
  if (!sch) return cell(padGlyph('x', 'stick'), K_('Run')) + cell(padGlyph('bottom', 'big'), K_('Pass')) + cell(padGlyph('top', 'small'), K_('Kick'))
    + cell(padGlyph('c', 'sh'), K_('Sprint')) + cell(padGlyph('right', 'right'), K_('Tackle')) + cell(padGlyph('mv', 'rs'), K_('Skill##button'));
  const kc = code => (ARROW_KEY[code] ? `<kbd class="kc ar ${ARROW_KEY[code]}" data-code="${code}"></kbd>` : `<kbd class="kc" data-code="${code}">${keyCap(code)}</kbd>`);
  return KEY_LEGEND[sch].map(([label, codes]) => cell(codes.map(kc).join(''), label, codes.length > 1)).join('');
}
function openJoin() {
  resetSeats(); setTwo(true); navOnly = null;
  twoSel = { teams:[DEFAULT_TEAM, null], levels:settings.twoDiff.slice(), picking:0 }; series = { w:[0, 0], d:0 };
  renderJoin(); showScreen('s-join'); $('s-join').scrollTop = 0;
}
function renderJoin() {
  for (const s of [0, 1]) {
    $('j-dev' + s).textContent = seatDev(s);
    $('j-kb' + s).hidden = two.seats[s].dev !== 'pad';   // its row keeps its height either way, so the two Difficulty rows stay level
    $('j-leg' + s).innerHTML = legendHtml(s); $('j-leg' + s).classList.toggle('six', !seatScheme(s));
    [...$('j-diff' + s).children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === twoSel.levels[s])));
  }
  $('j-pad').hidden = two.seats[0].dev === 'pad' && two.seats[1].dev === 'pad';
  storeJoinRender();
  renderHintSwitches();                                    // the Hints ticks: by half, so they follow Swap Players and show the saved state when the screen opens
}
function seatsChanged() { if (two.on && !$('s-join').hidden) renderJoin(); }   // a pad claiming a seat, Use Keyboard, Swap Players or a pad unplugged: the join screen follows
function startTwo() {                                    // Men | Women | Minis: the team screen's, a nation as that category's own side
  const a = catTeam(twoSel.teams[0], settings.cat), b = catTeam(twoSel.teams[1], settings.cat);
  if (!a || !b) return;
  navOnly = null; startMatch(a, b, false, { two:true, levels:twoSel.levels.slice() });
}
$('j-back').addEventListener('click', () => { setTwo(false); goHome(); });
const saveTwoDiff = () => { settings.twoDiff = two.swapped ? twoSel.levels.slice().reverse() : twoSel.levels.slice(); save(); };   // stored by half (left, right): a fresh visit puts the halves back in order
function swapPlayers() { twoSwap(); twoSel.levels.reverse(); saveTwoDiff(); renderJoin(); }   // Swap Players: the device, the half and the Difficulty go with the player
function useKeyboard(s) { twoRelease(s); renderJoin(); }
$('j-swap').addEventListener('click', swapPlayers);
$('j-go').addEventListener('click', () => { ac(); openTeams('two'); });
for (const s of [0, 1]) {
  $('j-kb' + s).addEventListener('click', () => useKeyboard(s));
  [...$('j-diff' + s).children].forEach((b, i) => b.addEventListener('click', () => { if (i === 2 && !storeGate('hard', () => b.click())) return; twoSel.levels[s] = i; saveTwoDiff(); renderJoin(); }));
}

/* team select */
const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c]);
const keyOf = t => t.key || t.id;
/* A side's shirt icon. Its design and third colour (1.8, src/kit-design.js) as the background, the collar and shoulder flash to suit
   (kitAccent, kitFlash); Plain and two-colour Hoops as 1.7 drew them, and KITS off is 1.7's markup exactly. A Plain shirt with a third
   (kitEdgeOf) is 1.7's shirt with the third inside the collar's trim and under the sleeves' (.jersey.edge, styles.css); a dark third
   (luma under 0.2) goes outside the collar's trim instead (.out), or it melts into the neck hole beside it. */
function jersey(t, cls) {
  const k = HEX.test(t.kit) ? t.kit : '#888888', tr = HEX.test(t.trim) ? t.trim : '#f2efe6', d = kitDesignOf(t), th = kitThirdOf(t), e = kitEdgeOf(t);
  if (e) return `<span class="jw ${cls || ''}"><span class="jersey edge${luma(e) < 0.2 ? ' out' : ''}" style="--kit:${k};--trim:${tr};--third:${e}"></span></span>`;
  if (!KITS.on || (d === 'plain' || d === 'hoops') && !th) return `<span class="jw ${cls || ''}"><span class="jersey${d === 'hoops' ? ' hoops' : ''}" style="--kit:${k};--trim:${tr}"></span></span>`;
  return `<span class="jw ${cls || ''}"><span class="jersey d-${d}" style="--kit:${k};--trim:${tr}${th ? ';--third:' + th : ''};--acc:${kitAccent(t)};--flash:${kitFlash(t)};background:${kitCss(t)}"></span></span>`;
}
/* A side's stars, from its overall on the one scale (starsOf, src/ratings.js): drawn beside its overall's badge wherever a team is picked or
   listed (the team screen's sides, My Team, the career's transfer offers and call-up). Named ratedStars, not teamStars: that is the star
   traits' (src/traits.js). The badge says the number; the stars carry their words for a screen reader. */
const ratedStars = (t, quiet) => starsHtml(starsOf(t), quiet);
const jerseyRated = (t, cls) => jersey(t, cls).replace(/<\/span>$/, `<span class="ovr" aria-label="${T_('Overall {0}', overallOf(t))}">${overallOf(t)}</span></span>`);   // the shirt with its overall's badge
function pips(v) { let s = ''; for (let i = 1; i <= 5; i++) s += `<i class="${i <= v ? 'on' : ''}"></i>`; return `<span class="pips" aria-label="${T_('{0} of 5', v)}">${s}</span>`; }

/* ---------- The team screen: Your Team v Opponent (the owner, 2026-11-11) ----------
   "Rebuild the team select screen ... as a side-by-side picker in the style of EA FC's kick-off screen": Your Team on the left, the
   Opponent on the right, a big V between them (Championship, Career, My Team and the cups show one side, centred). Each side shows one
   team: its shirt with its overall, its name and stars, five bars, the league it plays in. Left and Right change the team within its group;
   Up and Down step through every group in order, ONE LADDER (his answer, the same day: "like EA FC"), the hemisphere and the country above
   it (a swipe down a card for the next group: the owner's "Next Group Down"); a shoulder button, Page Up or Page Down, or a long press on
   Previous or Next jumps a whole country. The top of the ladder is Northern Hemisphere | Southern Hemisphere | My Clubs | Favourites |
   Recent (PICK_HEMI, below); Men | Women | Minis stays the top switch. Each wraps. The search icon and each side's group button open the
   Filter: the ladder as columns, and a search (below).
   The ladder (pickLadder) is a view of the lists, never new data: TEAM_LISTS cut by country (LIST_HOME, URC_HOME in src/data.js) and by
   league where a list holds two (South Africa's URC and Currie Cup), each group named for its competition, the nations in the category's
   own order with their Legends, then My Clubs (Made Teams with Create Team, My League with Add Your Team), the teams starred and each side's
   last three picks. A side picked from a group plays as its list always has: a championship from Dublin is the URC's.
   A side is set (Pick Farnham, a tap on its card, a controller's A) and Kick Off starts the match once both are; moving a side sets it free
   again. Pick Opponent never shows your own side, and opens on its league's rivals (Wimbledon for Farnham) until the opponent is moved.
   Each side's last pick, its last three (Recent) and the teams starred (Favourites) are kept (settings.pick, recent, fav: persistence.js),
   so the screen reopens where each side was. Nothing here draws a random number (tools/importer.mjs counts them). */
let teamList = [];                                         // the active side's group: its teams, for the tools
const PICK = { ms:200, swipe:36, ratio:1.4, hold:500 };      // one quick move (opacity and transform, none with reduced motion); a swipe's distance and how much straighter than across it must be; a long press
/* The areas, the top of the ladder, by their keys (a group's hemi: 'north', 'south', 'mine', 'fav', 'recent'), which is all a save holds (a
   group's key, never its area's name). Their names (the owner, 2026-11-14: "Change Northern hemisphere / Southern hemisphere / My clubs.
   Shorten to 'hemi' if needed for mobile UI"): Northern Hemisphere, Southern Hemisphere, My Clubs, then Favourites and Recent as they were.
   The short form, Northern Hemi and Southern Hemi (PICK_HEMI_SHORT), is the full name's start, so it is drawn as the full name with its end
   in a span (pickHemiHtml) that the CSS leaves out where the full name does not fit (styles.css, .hx), decided per place and measured in
   Chromium at 844x390, 667x375, 844x340, 667x320 and 568x320 (tools/picker.mjs):
   - a card's context line over its group button: Northern Hemi where two sides share the screen (the full name is cut at 844x390 on
     England's Championship, where the line has 118px), the full name where a card has the screen to itself (329px and up, one line at
     every size). The area leads the line only where the whole line then fits on one line; where it would not (a long county's two-line
     button beside it, or 568x320), it is left off that card's line (pickFit, .off), so the line reads England and never wraps for the
     area's sake, both cards' heads level. With LOCAL the line has no Local (the group's button names the county): Northern Hemi · England
     on the opening screen at every size but 568x320. It is still read out: drawn at no size, not removed;
   - the Filter's Area column: the full name where the column holds Hemisphere on a line (two lines in the 44px row, as the League
     column's United Rugby Championship: 844 wide), Northern Hemi where it does not (667 and 568 wide); no form is one line there;
   - a search match's path (Northern Hemisphere · France · Top 14): the full name at every size, one line with room to spare.
   A screen reader hears the full name everywhere: the Filter's rows are labelled with it, and on a card the end (.hx) and an area left off
   are drawn at no size rather than removed. Its text, everywhere (pickWhere, flPath, a row's name), is the full name. */
const PICK_HEMI = { north:K_('Northern Hemisphere'), south:K_('Southern Hemisphere'), mine:K_('My Clubs'), fav:K_('Favourites'), recent:K_('Recent') };
const PICK_HEMI_SHORT = { north:K_('Northern Hemi'), south:K_('Southern Hemi') };
const pickHemiHtml = h => { const n = T_(PICK_HEMI[h] || ''), s = T_(PICK_HEMI_SHORT[h]); return s && n.startsWith(s) && n.length > s.length ? `${esc(s)}<span class="hx">${esc(n.slice(s.length))}</span>` : esc(n); };
const PICK_MAKE = { act:'create', name:K_('Create Team') }, PICK_ADD = { act:'import', name:K_('Add Your Team') };   // My Clubs' two ways in, an entry each, gated as ever (storeGate)
const pickKey = t => (!t ? '' : t.act ? '+' + t.act : keyOf(t));
/* A side Quick Match does not play on this tier (storeTeamFree, src/store.js): shown with the lock, and its Pick opens the Unlock card (All Teams). */
const pickPaid = t => pickMode === 'quick' && typeof storeTeamFree === 'function' && !storeTeamFree(t, pickCat());
const motionOn = () => { try { return !matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
const natName = id => (NATIONS.find(n => n.id === id) || { name:COUNTRY_ONLY[id] || String(id) }).name;   // Spain, which has clubs and no nation's side (WORLD), by COUNTRY_ONLY's name
const pickSlug = v => String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const pickHome = (list, t) => (list === 'cel' ? URC_HOME[t.id] : LIST_HOME[list]) || null;   // a club's country
/* The countries with something to show, in the category's own table order, then any with clubs only (Japan, for the women). One with
   neither (Argentina for the women, Canada and the USA for the men) has no group and is not shown. */
function pickCountries(cat, every) {
  const ranked = natPlays(cat).map(t => t.id), more = [];   // the twelve, then the sides beyond it (NAT_MORE: Tonga and Samoa, men's only)
  for (const l of TEAM_LISTS) if (l.tier) for (const t of l.teams) { const h = pickHome(l.key, t); if (h && !ranked.includes(h) && !more.includes(h)) more.push(h); }
  if (every) for (const n of NATIONS) if (!ranked.includes(n.id) && !more.includes(n.id)) more.push(n.id);   // My Team with no switch: every country (pickLadder's every)
  return [...ranked, ...more];
}
/* A country's club groups, in TEAM_LISTS order (so Local's Surrey and Counties come last): each list's sides from that country, cut by
   league where every side has one and they differ (South Africa), named for the competition they all share, else LIST_GROUP's name, else
   Clubs; Local's lists keep their own names. LOCAL: Surrey, then every other county A to Z, each named by its label, Counties hidden (its
   sides are Surrey's), a club under the county LOCAL_VIEW gives it (Aldershot, Hampshire), each county in its pyramid's order (pickLevel).
   WORLD: a world league's pools, groups or zones are its groups (Nationale 2's two pools), keyed by the list's own slugs, which fit a save's
   group key where the pool's name would not. */
const pickLevel = t => (t.league ? compOwnLevel(t) || 99 : 5.5);   // a club's level for a county's order; one with no line (Quins, rated with Farnham) after Regional 1
const pickLocalOrder = ts => ts.map((t, i) => ({ t, i })).sort((a, b) => pickLevel(a.t) - pickLevel(b.t) || (a.t.place || 0) - (b.t.place || 0) || a.i - b.i).map(x => x.t);
function pickClubGroups(home) {
  const out = [];
  for (const l of TEAM_LISTS) {
    if (!l.tier || l.hide) continue;
    let teams = l.teams.filter(t => pickHome(l.key, t) === home && (!LOCAL_VIEW[t.id] || LOCAL_VIEW[t.id] === l.key));
    if (l.county) teams = pickLocalOrder(teams);
    if (!teams.length) continue;
    const local = LIST_LOCAL.includes(l.key), leagues = [...new Set(teams.map(t => t.league || ''))], split = !local && leagues.length > 1 && !leagues.includes('');
    for (const lg of split ? leagues : ['']) {
      const ts = split ? teams.filter(t => t.league === lg) : teams;
      const name = local ? l.name : ts.every(t => t.league && t.league === ts[0].league) ? LEAGUE_SHORT[ts[0].league] || ts[0].league : LIST_GROUP[l.key] || K_('Clubs');
      out.push({ key:[l.key, ...(l.key === 'cel' ? [home.toLowerCase()] : []), ...(split ? [(l.slugs && l.slugs[lg]) || pickSlug(name)] : [])].join('.'), list:l.key, home, local, name, ...(l.county ? { county:l.county, wraps:!!l.wraps } : {}), teams:ts });
    }
  }
  return out;
}
const pickLegends = (home, cat) => (typeof lockerLegends === 'function' ? lockerLegends(cat).filter(t => t.nation === natName(home)) : []);   // England 2003 after England (src/locker.js)
/* A saved key (a pick, a favourite, a recent one) to its team in this category, or null for one gone: a made team deleted, a league
   removed, Canada on Men, a Legend not unlocked. */
function pickFind(k, cat) {
  if (typeof k !== 'string' || !k) return null;
  return custom.find(t => t.key === k) || (importLeague && importLeague.teams.find(t => keyOf(t) === k)) || natPlays(cat).find(t => t.id === k)
    || (typeof lockerLegends === 'function' && lockerLegends(cat).find(t => t.id === k)) || TEAM_LISTS.filter(l => l.tier > 0).map(l => l.teams.find(t => t.id === k)).find(Boolean) || null;
}
/* The ladder, top to bottom. o: nations (each country's National group, its nation then, with legends, its Legends), every (every one of
   the fourteen countries, the category's twelve and the two it has not got: My Team once the profile decides the category, as there is no
   switch to reach Canada and the USA on Men or Minis, or Argentina and Japan on Women), clubs, mine ('all': Made Teams with Create Team and
   My League with Add Your Team, so both stay in reach; 'teams': their sides only), fav, recent (a side's index), fits (what this screen can
   pick). Empty groups are left out. */
function pickLadder(cat, o) {
  const out = [], fits = o.fits || (() => true);
  for (const hemi of ['north', 'south']) for (const home of pickCountries(cat, o.nations && o.every)) {
    if (NATION_HEMI[home] !== hemi) continue;
    const nat = o.nations && (natPlays(cat).find(t => t.id === home) || (o.every ? catSide(NATIONS.find(t => t.id === home), cat) : null));
    if (nat) out.push({ key:'nat.' + home.toLowerCase(), list:'int', hemi, home, name:K_('National'), teams:[nat, ...(o.legends ? pickLegends(home, cat) : [])] });
    if (o.clubs) for (const g of pickClubGroups(home)) out.push({ ...g, hemi });
  }
  if (o.mine) {
    const all = o.mine === 'all';
    out.push({ key:'mine.made', list:null, hemi:'mine', name:K_('Made Teams'), teams:[...custom, ...(all && custom.length < MAX_CUSTOM ? [PICK_MAKE] : [])] });
    out.push({ key:'mine.league', list:IMPORT_POOL, hemi:'mine', name:'My League', teams:[...(importLeague ? importLeague.teams : []), ...(all && importShown() ? [PICK_ADD] : [])] });
  }
  const saved = keys => keys.map(k => pickFind(k, cat)).filter(t => t && fits(t));
  if (o.fav) out.push({ key:'fav', list:null, hemi:'fav', name:K_('Favourites'), teams:saved(settings.fav) });
  if (o.recent != null) out.push({ key:'recent', list:null, hemi:'recent', name:K_('Recent'), teams:saved(settings.recent[o.recent] || []) });
  return out.map(g => (g.hemi === 'fav' || g.hemi === 'recent' ? g : { ...g, teams:g.teams.filter(t => t.act || fits(t)) })).filter(g => g.teams.length);
}
/* Where a team lives: its group and country for the card's league line (Clubs · Japan, National · England), whichever group shows it. */
function pickHomeLine(t, cat) {
  if (t.league) return t.custom ? t.league : T_(t.league);
  if (t.custom) return T_('Made Teams');
  if (importLeague && importLeague.teams.includes(t)) return T_('My League');
  const home = isNation(t) || t.legend ? (t.legend ? NATIONS.find(n => n.name === t.nation) || {} : t).id : null;
  if (home) return T_('National') + ' · ' + T_(natName(home));
  for (const l of TEAM_LISTS) if (l.tier && l.teams.includes(t)) { const h = pickHome(l.key, t), g = pickClubGroups(h).find(x => x.teams.includes(t)); return g ? T_(g.name) + ' · ' + T_(natName(h)) : ''; }
  return '';
}

/* The screen's state: each side's place in its ladder (a group's key and a team's, so a ladder drawn again finds it), whether it is set,
   and whether it has been moved (an Opponent not yet moved follows Your Team to its rivals). on: the side the primary, the title and the
   keys act on. opener: the side that opened Create Team or Add Your Team, which shows what it made. */
const pickSide = () => ({ g:null, k:null, gi:0, i:0, set:false, touched:false });
let pick = { sides:[pickSide(), pickSide()], on:0, opener:0, made:null, lifter:null };
let pickView = [null, null];                               // each side as drawn: { ladder, gi, i, group, team }
const FL = { open:false, s:0, path:[], q:'', from:null, cols:[], hits:[], refit:false, vv:null, only:null, top:false, embed:false };   // the Filter (below): open or not, its side, the path its columns show, the text, what opened it ('find' or 'sheet'), the window resized under it, the one seat it answers (2 Players)
const pickOne = () => pickMode !== 'quick' && pickMode !== 'two';   // Championship, Career, My Team and the cups: one side, centred
const pickCat = () => (pickMode === 'career' && careerDraft ? careerDraft.cat : pickMode === 'setup' && typeof profileSetupCat === 'function' ? profileSetupCat() : settings.cat);   // the setup's Club: the category its answers give (src/profile.js)
/* Men | Women | Minis is the profile's once it decides the category (profileDecides: a Mini, or a Junior or an Adult who has made a player;
   changed on My Profile): Quick Match, Championship and My Team play it, with no switch on the screen. 2 Players keeps the switch (two people
   share the device, and the profile is one of them's); Career and the setup have their own category, as ever. null: the switch as it was. */
const pickCatFixed = () => (pickMode === 'two' || pickMode === 'career' || pickMode === 'setup' || typeof profileDecides !== 'function' ? null : profileDecides());
/* Championship's World Cup or Home Nations Tour, chosen on the home: its title, its list, its side and its primary (src/ui-cups.js);
   null for a league or the nation's championship, and for every other mode. */
const teamsView = () => (pickMode === 'champ' && typeof cupTeamsView === 'function' ? cupTeamsView() : null);
const champListName = pool => (pool === 'int' ? K_('International') : pool === IMPORT_POOL ? K_('My League') : (listOf(pool) || TEAM_LISTS[0]).name);
/* Each side's ladder in this mode. Quick Match and 2 Players: everything; Player 1's side has My Team's club first in its group (offered,
   never picked), and Pick Opponent never has Your Team's side and has its league's rivals first. Championship: the competition's sides
   (the Legends after the twelve on International, the Super Fan's club first: storeFirst), then Made Teams; a cup, its fixed list. My Team:
   no Legends. Career: clubs only, as ever, the Super Fan's club first. */
function pickLadderOf(s, left) {
  const cat = pickCat();
  if (pickMode === 'champ') {
    const view = teamsView();
    if (view) return [{ key:'cup.' + view.comp, list:null, hemi:null, name:view.name, ctx:view.yours ? T_('Your Side') + ' · ' + listName(view.yours) : T_('International'), fixed:true, teams:view.list.slice() }];   // a tour: the Home Nations against the host picked here
    if (champCounty) return pickClubGroups('ENG').filter(g => g.local).map(g => ({ ...g, hemi:null, ctx:T_('Local'), teams:storeFirst(g.teams) }));   // Other County: every county, Up and Down or the Filter's County column to choose
    const pool = teamPool();
    let teams = poolTeams(pool).slice();
    if (pool === 'int') teams.splice(natList(cat).length, 0, ...natMore(cat), ...(typeof lockerLegends === 'function' ? lockerLegends(cat) : []));   // after the twelve: the sides beyond it (NAT_MORE), then the Legends
    const own = listOf(pool), county = own && own.county ? { county:own.county, wraps:!!own.wraps } : {};   // a county's (LOCAL): in its pyramid's order, and its group button may take two lines
    if (own && own.county) teams = pickLocalOrder(teams);
    const made = [...custom, ...(custom.length < MAX_CUSTOM ? [PICK_MAKE] : []), ...(importShown() ? [PICK_ADD] : [])];
    return [{ key:'comp', list:pool, hemi:null, name:champListName(pool), ctx:T_(TEAM_TIERS[poolTier(pool)]), ...county, teams:storeFirst(teams) }, ...(made.length ? [{ key:'mine.made', list:null, hemi:'mine', name:K_('Made Teams'), teams:made }] : [])];
  }
  if (pickMode === 'career') return pickLadder(cat, { clubs:true, mine:'teams', fav:true, fits:t => !isNation(t) && !t.legend && careerHomeFits(t) }).map(g => ({ ...g, teams:storeFirst(g.teams) }));
  if (pickMode === 'my') return pickLadder(cat, { nations:true, every:!!pickCatFixed(), clubs:true, mine:'all', fav:true, fits:t => !t.legend });   // with no switch, every country: My Team's is where you are from, whatever the category plays
  if (pickMode === 'setup') return pickLadder(cat, { clubs:true, mine:'all', fav:true, fits:t => !isNation(t) && !t.legend });   // the first launch's Club (src/profile.js): My Team's ladder, clubs only; the country comes with the club
  const all = pickLadder(cat, { nations:true, legends:true, clubs:true, mine:'all', fav:true, recent:s });
  if (s === 0) return all.map(g => { if (g.hemi === 'fav' || g.hemi === 'recent') return g; const i = g.teams.findIndex(t => !t.act && !isNation(t) && myIs(t)); return i > 0 ? { ...g, teams:[g.teams[i], ...g.teams.slice(0, i), ...g.teams.slice(i + 1)] } : g; });
  if (pickMode !== 'quick' || !left || left.act) return all;
  const lk = keyOf(left), lg = left.league, rival = t => !!lg && t.league === lg;
  return all.map(g => {
    let ts = g.teams.filter(t => t.act || keyOf(t) !== lk);
    if (ts.some(rival)) ts = [...ts.filter(rival), ...ts.filter(t => !rival(t))];
    return { ...g, teams:ts };
  }).filter(g => g.teams.length);
}
/* Where a side opens. Quick Match and 2 Players: each side's last pick (Quick Match's set as it was left, so Kick Off is a press away; 2
   Players' for each player to set again); else Your Team on My Team's club (offered, not picked) and the Opponent where pickFollow puts it. Championship: My Team (teamDefault) or a cup's own pick. My Team: the club. Career:
   his club, on its league's list. The setup's Club: a team link's club, or the club picked and come back to. Where there is nothing to open
   on (1.10: no club, no link, no last pick), the side is marked top: openTeams opens its Filter at the top, nothing chosen (pickFilter). */
function pickOpen(s) {
  const st = pick.sides[s] = pickSide(), cat = pickCat();
  const at = (team, list) => { if (!team) { st.top = true; return; } st.k = keyOf(team); st.g = list || null; };
  if (!pickOne()) {
    const p = settings.pick[s], t = p && pickFind(p.id, cat);
    if (t) { st.k = p.id; st.g = p.g; st.set = pickMode === 'quick' && (!t.legend || storeHas('legends')) && !pickPaid(t); st.touched = true; return; }   // 2 Players: each player sets his own again (A), as at a rematch's Change Teams; a Legend, or a side outside the free tier's (pickPaid), is set again only while the Full Game is had (a purchase taken back, or My Team's club changed, leaves it shown, locked)
    if (s === 0) { const c = myClubTeam(); at(c, c && c.custom ? 'mine.made' : null); if (c) st.list = myPool(); if (pickMode !== 'quick') st.top = false; }   // 2 Players: Player 1 opens on the ladder's first side with no club, as Player 2 does
    return;
  }
  if (pickMode === 'champ') { const view = teamsView(), d = view ? view.pick : teamDefault(); if (d) at(d, d.custom ? 'mine.made' : null); return; }   // no side to play as: on the competition's first, nothing set
  if (pickMode === 'my') { const c = myClubTeam(); at(c, c && c.custom ? 'mine.made' : null); if (c) st.list = myPool(); else st.club = true; return; }   // no club (Pick Your Club): its Filter's Close leaves the card on the ladder's first club, never a nation (pickResolve)
  if (pickMode === 'setup') { const c = profileSetupClub(); at(c, c && c.custom ? 'mine.made' : null); return; }
  if (pickMode === 'career' && careerDraft) { const c = careerDraft.club; at(c, c && c.custom ? 'mine.made' : null); if (c) st.list = careerDraft.league; }
}
/* A side found again in a ladder drawn afresh: its group by key, and its team in it by key; failing that, the team in another group (its
   list's first), then the group now in its place. A side whose team has gone (Canada on Men, a team deleted) is no longer set. */
function pickResolve(st, ladder) {
  if (!ladder.length) return null;
  let gi = st.g ? ladder.findIndex(g => g.key === st.g && g.teams.some(t => pickKey(t) === st.k)) : -1;
  if (gi < 0 && st.k) gi = ladder.findIndex(g => g.hemi !== 'fav' && g.hemi !== 'recent' && (!st.list || g.list === st.list) && g.teams.some(t => pickKey(t) === st.k));
  if (gi < 0 && st.k) gi = ladder.findIndex(g => g.hemi !== 'fav' && g.hemi !== 'recent' && g.teams.some(t => pickKey(t) === st.k));
  if (gi < 0 && st.g) gi = ladder.findIndex(g => g.key === st.g);
  if (gi < 0 && st.club && !st.k) gi = ladder.findIndex(g => g.hemi !== 'fav' && g.hemi !== 'recent' && g.teams.some(t => !t.act && !isNation(t)));   // Pick Your Club: a club's group first
  if (gi < 0) gi = clamp(st.gi, 0, ladder.length - 1);
  const g = ladder[gi];
  let i = g.teams.findIndex(t => pickKey(t) === st.k);
  if (i < 0) { i = st.k ? clamp(st.i, 0, g.teams.length - 1) : 0; st.set = false; }
  st.g = g.key; st.gi = gi; st.i = i; st.k = pickKey(g.teams[i]); delete st.list;
  if (g.teams[i].act) st.set = false;
  return { ladder, gi, i, group:g, team:g.teams[i] };
}
/* The Opponent, until it is moved, follows Your Team: Your Team's group, its first side there (its league's rivals come first: Wimbledon
   for Farnham; in a county with none, the side nearest its level), or, where that group has nothing left (a nation and no Legend), the
   next country's National group. 2 Players: the next side in Player 1's group as the screen opens, and from then on Player 2's own (a
   mirror match is still a press away). */
function pickFollow(st, ladder, lv) {
  if (st.touched || !lv) return;
  const saved = g => g.hemi === 'fav' || g.hemi === 'recent', real = g => g.teams.some(t => !t.act), lk = pickKey(lv.team);
  let lg = lv.group;
  if (saved(lg)) lg = lv.ladder.find(g => !saved(g) && g.teams.some(t => pickKey(t) === lk)) || lg;   // Your Team from Favourites or Recent: its own group, so its rivals still come first
  let gi = ladder.findIndex(g => g.key === lg.key && real(g));   // a group left with only Create Team (your one made team) is passed over
  if (pickMode === 'quick' && gi < 0 && lg.key.startsWith('nat.')) { const li = lv.ladder.indexOf(lg); for (let n = 1; n <= lv.ladder.length && gi < 0; n++) { const g = lv.ladder[(li + n) % lv.ladder.length]; if (g.key.startsWith('nat.')) gi = ladder.findIndex(x => x.key === g.key && real(x)); } }
  if (gi < 0 && myClubTeam()) { const c = keyOf(myClubTeam()); gi = ladder.findIndex(g => !saved(g) && g.teams.some(t => !t.act && keyOf(t) === c)); }   // then My Team's club's group (Surrey)
  if (gi < 0) gi = ladder.findIndex(g => !saved(g) && real(g));
  if (gi < 0) gi = 0;
  const g = ladder[gi], j = g.teams.findIndex(t => pickKey(t) === lk);
  let i = pickMode === 'two' && j >= 0 ? (j + 1) % g.teams.length : 0;
  if (g.teams[i].act) i = Math.max(0, g.teams.findIndex(t => !t.act));
  /* A county (LOCAL) with no rival of Your Team's league in it (Aldershot, Counties 3, alone in Hampshire): the side nearest its level, then
     its overall, not the county's strongest (Havant, National League). With a rival there, its rivals still come first. */
  const me = lv.team;
  if (pickMode === 'quick' && g.county && me && !me.act && !isNation(me) && !(me.league && g.teams[i].league === me.league)) {
    const lvl = pickLevel(me), ov = overallOf(me), far = t => [Math.abs(pickLevel(t) - lvl), Math.abs(overallOf(t) - ov)];
    let best = -1, bf = null;
    g.teams.forEach((t, k) => { if (t.act) return; const f = far(t); if (!bf || f[0] < bf[0] || (f[0] === bf[0] && f[1] < bf[1])) { best = k; bf = f; } });
    if (best >= 0) i = best;
  }
  st.g = g.key; st.k = pickKey(g.teams[i]); st.gi = gi; st.i = i; st.set = false;
  if (pickMode === 'two') st.touched = true;                 // Player 2's side is his own from the start: it never moves while Player 1 looks
}
function pickBuild() {
  const one = pickOne();
  for (const s of [0, 1]) {
    if (one && s === 1) { pickView[1] = null; continue; }
    const left = s === 1 && pickView[0] ? pickView[0].team : null, ladder = pickLadderOf(s, left), was = pick.sides[s].set;
    if (s === 1) pickFollow(pick.sides[1], ladder, pickView[0]);
    pickView[s] = pickResolve(pick.sides[s], ladder);
    if (!one && was && !pick.sides[s].set) pick.on = s;      // a side set to a team that has gone (Canada on Men): it is the one to pick again
  }
  if (one) pick.on = 0;
  const v = pickView[pick.on];
  teamList = v ? v.group.teams.filter(t => !t.act) : [];
  quickPick = pickMode === 'quick' && pick.sides[0].set && pickView[0] ? pickView[0].team : null;   // Your Team, once it is set (the tools and the builder read it)
  twoSel.picking = pick.on;
}
const pickReady = () => !pickOne() && [0, 1].every(s => pick.sides[s].set && pickView[s] && !pickView[s].team.act);

/* ---------- moving, setting, and the primary ---------- */
function pickTo(s, gi, i, how) {
  const v = pickView[s]; if (!v) return;
  const g = v.ladder[gi], st = pick.sides[s];
  st.g = g.key; st.gi = gi; st.i = i; st.k = pickKey(g.teams[i]); st.set = false; st.touched = true; pick.on = s;
  renderTeams();
  pickSlide(s, how);
}
function pickStep(s, d) {                                   // Left and Right: the next team in the group, round again at its end
  const v = pickView[s]; if (!v) return;
  const n = v.group.teams.length;
  if (n > 1) pickTo(s, v.gi, (v.i + d + n) % n, d > 0 ? 'next' : 'prev');
}
function pickGroupStep(s, d, how) {                        // Up and Down: the next group on the ladder, round again at its ends (how: where the card slides in from, a swipe's own)
  const v = pickView[s]; if (!v) return;
  const n = v.ladder.length;
  if (n > 1 && !v.group.fixed) pickTo(s, (v.gi + d + n) % n, 0, how || (d > 0 ? 'down' : 'up'));
}
/* A whole country: the first group of the next one (or of this one's start, going back, then the one before). My Clubs, Favourites and
   Recent each count as one. */
const pickPlace = g => g.hemi + '.' + (g.home || '');
function pickCountry(s, d) {
  const v = pickView[s]; if (!v || v.ladder.length < 2 || v.group.fixed) return;
  const L = v.ladder, n = L.length, start = gi => { let j = gi; while (j > 0 && pickPlace(L[j - 1]) === pickPlace(L[gi])) j--; return j; };
  let gi = start(v.gi);
  if (d > 0) { let j = gi; do j = (j + 1) % n; while (j !== gi && pickPlace(L[j]) === pickPlace(L[gi])); gi = j; }
  else gi = start((gi - 1 + n) % n);
  if (gi !== v.gi) pickTo(s, gi, 0, d > 0 ? 'down' : 'up');
}
/* A side set as it shows (Pick Farnham, a tap on its card, A): on to the other side, then Kick Off. One side: the screen's own action
   (Play as, Pick, Tour). An entry (Create Team, Add Your Team) opens its card instead; a Legend is played with the Full Game. */
function pickSet(s) {
  const v = pickView[s], t = v && v.team; if (!t) return false;
  if (t.act) { pickAct(s, t.act); return false; }
  if (t.legend && !storeGate('legends', () => pickSet(s))) return false;
  if (pickPaid(t) && !storeGate('teams', () => pickSet(s))) return false;   // a side outside the free tier's (src/store.js): the Unlock card, All Teams
  if (pickOne()) { pickTeam(t); return true; }
  pick.sides[s].set = true; pick.sides[s].touched = true;
  pick.on = s === 0 && !pick.sides[1].set ? 1 : s === 1 && !pick.sides[0].set ? 0 : s;
  renderTeams();
  return true;
}
function pickAct(s, act) { pick.opener = s; pick.on = s; pick.made = null; if (act === 'create') openBuilder(null); else if (typeof importOpen === 'function') importOpen(); }
/* The one primary: Kick Off once both sides are set; before that Pick and the side's team (Your Team first); on an entry, the entry. One
   side: Play as Farnham (Championship, the World Cup), Tour Scotland, Pick Bath (Career), and on My Team, Pick or Done. Play as and Tour
   name the category as the side's own name does (Play as England Minis, Tour New Zealand Women; Men has no word): with the profile deciding
   it there is no Men | Women | Minis on the screen to say so. */
function pickPrimary() {
  const view = teamsView(), cat = pickCat(), v = pickView[pick.on], t = v && v.team;
  if (t && t.act) return T_(t.name);
  if (pickOne()) {
    if (!t) return '';
    if (view) return view.comp === 'tour' ? T_('Tour {0}##button', sideName(t)) : T_('Play as {0}', sideName(catTeam(t, cat) || t));
    if (pickMode === 'champ') return T_('Play as {0}', sideName(catTeam(t, cat) || t));
    if (pickMode === 'my' && myIs(t)) return T_('Done');
    return T_('Pick {0}', listName(t));
  }
  if (pickReady()) return T_('Kick Off');
  const s = pickTarget(), p = pickView[s].team;
  return T_('Pick {0}', sideName(catTeam(p, cat) || p));            // the side as it will play: Pick Farnham Women on Women
}
const pickTarget = () => (!pick.sides[pick.on].set ? pick.on : pick.sides[0].set ? 1 : 0);   // the side the primary sets: the active one, or the first not yet set
function pickGo() {
  const v = pickView[pick.on], t = v && v.team; if (!t) return;
  if (t.act) { pickAct(pick.on, t.act); return; }
  if (pickOne()) {
    if (pickMode === 'my' && myIs(t)) { myDone(); return; }
    pickSet(0); return;
  }
  if(pickMode==='quick'&&pickView.every(v=>v?.team&&!v.team.act)){
    if(!pick.sides[0].set && !pickSet(0))return;
    if(!pick.sides[1].set && !pickSet(1))return;
    pickKickOff();return;
  }
  if (pickReady()) { pickKickOff(); return; }
  pickSet(pickTarget());
  if (typeof tapHold === 'function') tapHold($('t-go'));   // now Pick the other side, or Kick Off: the tap that set this side presses neither (src/career-life.js)
}
/* Kick Off: each side's pick kept (its team, its category, its group) and put first in its Recent, then the match. */
function pickKickOff() {
  if (!pickReady()) return false;
  const [a, b] = [pickView[0].team, pickView[1].team], cat = settings.cat;
  if ((a.legend || b.legend) && !storeGate('legends', pickKickOff)) return false;   // a Legend kept from before a purchase was taken back: the Unlock card, never the match
  if ((pickPaid(a) || pickPaid(b)) && !storeGate('teams', pickKickOff)) return false;   // likewise a side outside the free tier's
  for (const s of [0, 1]) {
    const k = keyOf(pickView[s].team);
    settings.pick[s] = { id:k, cat, g:pickView[s].group.key };
    settings.recent[s] = [k, ...settings.recent[s].filter(x => x !== k)].slice(0, PICK_RECENT);
  }
  save();
  if (pickMode === 'two') { twoSel.teams = [a, b]; startTwo(); return true; }
  const us = catTeam(a, cat), them = catTeam(b, cat);
  if (us && them) startMatch(us, them, false);
  return true;
}
function pickFav(s) {                                      // Favourite: the team on show starred, or not, newest first, twelve at most
  const t = pickView[s] && pickView[s].team; if (!t || t.act) return;
  const k = keyOf(t), was = settings.fav.includes(k);
  settings.fav = was ? settings.fav.filter(x => x !== k) : [k, ...settings.fav].slice(0, PICK_FAV);
  save(); renderTeams();
}
/* A team made on Create Team, or a club added on Add Your Team, from the team screen: on the side that asked for it, in Made Teams. Made
   while picking Your Team (or Player 1's), it is the one played as, and the Opponent is next, as it always was. On My Team the builder's
   Save makes it the club (and saves); a club imported there is offered as ever (Make This My Team | Not Now, src/import.js). */
function pickMade(t) {
  const s = pickOne() ? 0 : pick.opener, st = pick.sides[s];
  st.g = 'mine.made'; st.k = keyOf(t); st.touched = true; st.set = false; pick.on = s; pick.made = s;
  if (!pickOne() && s === 0) { st.set = true; pick.on = 1; }
}
/* A league added on Add Your Team from the team screen: its sides in view. Championship's competition becomes My League, as it did; else
   the side that asked shows My League (the Opponent, when Your Team has just been set to the club that came with it). */
function pickLeague() {
  const made = pick.made; pick.made = null;
  if (pickMode === 'champ') { settings.pool = IMPORT_POOL; pick.sides[0] = pickSide(); return; }
  const s = !pickOne() && pick.opener === 0 && pick.sides[0].set ? 1 : pickOne() ? 0 : pick.opener, st = pick.sides[s];
  if (made === s) return;                                   // that side shows the club that came with the league (My Team's Add Your Team): it stays on it
  st.g = 'mine.league'; st.k = importLeague && importLeague.teams[0] ? keyOf(importLeague.teams[0]) : null; st.gi = 0; st.i = 0; st.touched = true; st.set = false; pick.on = s;
}

/* ---------- drawing ---------- */
function pickWho(s) {                                      // the side's own name, over its place on the ladder
  const view = teamsView(), t = pickView[s] && pickView[s].team;
  if (pickMode === 'two') return T_('Player {0}', s + 1);
  if (pickMode === 'quick') return s ? T_('Opponent') : T_('Your Team');
  if (view) return view.comp === 'tour' ? T_('Host##tour') : T_('Your Nation');
  if (pickMode === 'my') return t && !t.act && isNation(t) ? T_('My Country') : T_('My Club');
  if (pickMode === 'setup') return T_('Your Club');
  if (pickMode === 'career') return T_('Your Club');
  return T_('Your Team');
}
/* The arrows (the owner, 14 Nov 2026: "Team selection should be a little more obvious - arrows to show how to select/filter?"): one
   chevron, drawn in the text's own colour (currentColor), so it takes no new colour; never read out. */
const pickIco = (cls, d, box) => `<svg class="pk-ico ${cls}" viewBox="${box}" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
const PICK_ICO = { prev:pickIco('l', 'M8 2 3 8l5 6', '0 0 11 16'), next:pickIco('r', 'M3 2l5 6-5 6', '0 0 11 16'), down:pickIco('d', 'M2 3l5 5 5-5', '0 0 14 11'),
  cprev:pickIco('cl', 'M8.5 2 2 12l6.5 10', '0 0 10 24'), cnext:pickIco('cr', 'M1.5 2 8 12l-6.5 10', '0 0 10 24') };
/* A card's own chevrons, at its left and right edges: Previous and Next for a finger or a mouse (a tap, and a long press for a country),
   never a stop for Tab or a controller's ring (a span, not a button) and never read out, Previous and Next under the card being the same
   buttons for everyone. pickAt reads them as prev and next. */
const PICK_CHEV = { cprev:'prev', cnext:'next' };
const pickChev = (d, off) => `<span class="pk-chev ${d}${off ? ' off' : ''}" data-act="c${d}" aria-hidden="true">${PICK_ICO['c' + d]}</span>`;
function pickWhere(g) {                                    // Northern Hemisphere · England, My Clubs (Northern Hemisphere · England · Local with LOCAL off); a competition's tier
  if (g.ctx) return g.ctx;
  if (g.home) return [T_(PICK_HEMI[g.hemi]), T_(natName(g.home)), ...(g.local && !LOCAL.on ? [T_('Local')] : [])].join(' · ');   // LOCAL: the group button names the county
  return g.hemi === 'mine' ? T_(PICK_HEMI.mine) : '';
}
function pickTag(s, t) {                                   // Stronger Side (the Opponent, as ever) or My Team (where it is offered or picked)
  if (t.act) return '';
  if (pickMode === 'quick' && s === 1 && pickView[0] && !pickView[0].team.act && outmatched(pickView[0].team, t)) return `<span class="gap">${T_('Stronger Side')}</span>`;
  if (pickMode === 'career') return careerDraft && careerSame(t, careerDraft.club) ? `<span class="gap mine">${T_('Your Club')}</span>` : '';
  if (pickMode === 'setup') return profileRun && profileRun.club && careerSame(t, profileRun.club) ? `<span class="gap mine">${T_('Your Club')}</span>` : '';   // picked, and come back to
  const tour = teamsView() && teamsView().comp === 'tour';   // the tour's hosts are never the player's own side
  if (s === 0 && !tour && myIs(t)) return `<span class="gap mine">${T_('My Team')}</span>`;   // Your Team's (or Player 1's, or the one side's): never the Opponent's
  return '';
}
/* This week's Form on a side's card (src/results.js): a chip after My Team or Stronger Side, and on each bar the point gained in yellow or
   lost in coral, its number beside the ability's name (+1.5 shows as +1 on one bar and +0.5 on another, as realSide plays it). The fixture adds the step. The side as the category plays it (a club's Women or Minis side has none). The
   overall, the stars, the star traits and Stronger Side stay on the side as it is. */
/* The championship hub's next fixture: a side's name, with this week's Form under it when its next match will have one (the saved side
   as it is kept, which is what startMatch boosts). Without one, the name exactly as before. */
const realStep = d => (d >= 1 ? T_('they play a step up this week') : d <= -1 ? T_('they play a step down this week') : '');
const realHub = t => { const d = realDelta(t); return d ? `<span class="fx-nm"><span>${esc(sideName(t))}</span>${realChip(d)}${realStep(d) ? `<span class="fx-step">${esc(realStep(d))}</span>` : ''}</span>` : `<span>${esc(sideName(t))}</span>`; };
const realChip = (d, at = '') => (d ? `<span class="gap form ${d > 0 ? 'up' : 'down'}${at}"><span aria-hidden="true">${esc(realForm(d))}</span><span class="sr">${esc(realFormSaid(d))}</span></span>` : '');
function realCard(t, cat) {
  const side = !t || t.act ? null : cat ? catTeam(t, cat) : t, d = side ? realDelta(side) : 0;
  return { d, side:d ? realSide(side) : null };
}
function pickPanel(s) {
  const v = pickView[s], g = v.group, t = v.team, st = pick.sides[s], cat = pickCat();
  const where = pickWhere(g), many = v.ladder.length > 1 && !g.fixed;
  const two = g.county ? ' two' : '';                         // a county's name may take two lines (Notts Lincs & Derbyshire), never cut
  const group = many ? `<button class="btn pk-group${two}" data-act="sheet" aria-haspopup="dialog"><span class="pk-gn">${esc(T_(g.name))}</span>${PICK_ICO.down}</button>` : `<span class="pk-group fixed${two}">${esc(T_(g.name))}</span>`;   // the down chevron: it opens a list (the owner, 14 Nov 2026)
  const real = !t.act, fav = real ? `<button class="btn pk-fav" data-act="fav" aria-pressed="${settings.fav.includes(keyOf(t))}" aria-label="${T_('Favourite')}"><i aria-hidden="true"></i><span>${T_('Favourite')}</span></button>` : '';
  const edit = real && t.custom ? `<button class="btn pk-edit" data-act="edit">${T_('Edit')}</button>` : '';   // a team you made: Edit, in the card's corner
  const count = `<span class="pk-n">${T_('{0} of {1}', v.i + 1, g.teams.length)}</span>`;
  const one = v.group.teams.length > 1 ? '' : ' disabled';
  let card;
  if (!real) card = `<button class="team pk-pick pk-make" data-act="pick" data-make="${t.act}"><span class="plus${t.act === 'import' ? ' link' : ''}" aria-hidden="true">${t.act === 'import' ? '' : '+'}</span><span class="tname">${esc(T_(t.name))}</span></button>`;
  else {
    const stars = teamTraitNames(t), line = (t.league && realLeague(t)) || pickHomeLine(t, cat), rc = realCard(t, cat);   // a club's league this season from results.json, all season: clubs have moved
    card = `<button class="team pk-pick" data-act="pick"${t.legend ? ' data-legend="1"' : pickPaid(t) ? ' data-teams="1"' : ''} aria-pressed="${st.set}">${jerseyRated(t, 'big')}<span class="tid"><span class="tname">${esc(listName(t))}</span><span class="pk-rate">${ratedStars(t)}${pickTag(s, t)}${realChip(rc.d)}</span>${line ? `<span class="pk-league${line === T_(g.name) && !rc.d ? ' dup' : ''}">${rc.d ? realChip(rc.d, ' pk-lf') + `<span class="pk-lt">${esc(line)}</span>` : esc(line)}</span>` : rc.d ? `<span class="pk-league pk-lfo">${realChip(rc.d, ' pk-lf')}</span>` : ''}${stars.length ? `<span class="tstars" aria-label="${T_('Star Traits: {0}', esc(stars.join(', ')))}" data-names="${esc(stars.join('|'))}">${pickTraitsHtml(stars)}</span>` : ''}</span></button>`
      + `<span class="pk-stats">${ABILITIES.map(([k, l]) => { const a = abilityOf(t, k), b = rc.d ? abilityOf(rc.side, k) : a, dv = Math.round((b - a)*10)/10, pip = v => langNum(Math.round(v*10)/10);   // the real change, to a tenth: +1.5 is +1 on one ability and +0.5 on the next (realSide)
          if (!dv) return `<span class="pk-st"><span class="lbl">${T_(l)}</span><span class="pk-bar" role="img" aria-label="${T_('{0} {1} of 5', T_(l), langNum(Math.round(a*100)/100))}"><i style="--v:${(a/5).toFixed(2)}"></i></span></span>`;   // a part point (Counties 5's 41 and 42: PART_SUM) shown and said as it is, Pace 1.75 of 5
          const up = dv > 0, mark = `<em class="pk-${up ? 'up' : 'down'}" aria-hidden="true">${up ? '+' : '\u2212'}${pip(Math.abs(dv))}</em>`;   // the week's point, beside the name: +1, +0.5 or −1
          return `<span class="pk-st"><span class="lbl">${T_(l)}${mark}</span><span class="pk-bar" role="img" aria-label="${T_('{0} {1} of 5', T_(l), pip(b))}, ${realFormSaid(dv)}"><i style="--v:${(Math.min(a, b)/5).toFixed(2)}"></i><b class="pk-real ${up ? 'up' : 'down'}" style="--a:${(Math.min(a, b)/5).toFixed(2)};--w:${(Math.abs(b - a)/5).toFixed(2)}"></b></span></span>`; }).join('')}</span>${edit}`;
  }
  card = card.replace(/^(<button class="team pk-pick[^]*?<\/button>)/, m => `<div class="pk-row">${pickChev('prev', one)}${m}${pickChev('next', one)}</div>`);   // the chevrons either side of the shirt and name; the bars under them keep the card's full width
  const ctx = where ? `<span class="pk-ctx"><span>${where.split(' · ').map((w, i) => (!i && !g.ctx && w === T_(PICK_HEMI[g.hemi]) ? `<span class="pk-area">${pickHemiHtml(g.hemi)}</span>` : `<span>${esc(w)}</span>`)).join(' ')}</span></span>` : '';   // Northern Hemi · England · Local: it breaks between parts, never after a dot
  return `<div class="pk-head"><p class="pk-where"><span class="pk-who">${pickWho(s)}</span>${ctx}</p>${group}${fav}</div>`
    + `<div class="pk-card${st.set ? ' pk-set' : ''}${edit ? ' made' : ''}">${card}</div>`
    + `<div class="pk-step"><button class="btn" data-act="prev"${one}>${PICK_ICO.prev}${T_('Previous')}</button>${count}<button class="btn" data-act="next"${one}>${T_('Next')}${PICK_ICO.next}</button></div>`;   // Previous and Next in equal halves, the count between
}
const pickTraitsHtml = names => names.map(n => `<b>${esc(n)}</b>`).join(' · ');
/* The keyboard's focus and a controller's ring are on a side's control as it is drawn again: the same control after (Previous stays on
   Previous), so moving through teams never drops them. */
const pickAt = el => { const side = el && typeof el.closest === 'function' && el.closest('.pk-side'); return side && el.dataset ? { s:+side.dataset.side, act:PICK_CHEV[el.dataset.act] || el.dataset.act } : null; };
function pickEl(s, act) { const p = $('t-side' + s); return (p && p.querySelector && p.querySelector(`[data-act="${act}"]`)) || null; }
/* The team screen, for m: 'quick' (Quick Match: Your Team v the Opponent; nothing picked for you), 'two' (2 Players: Player 1 v Player 2),
   'champ' (a competition chosen on the home: comp is 'int' for the nation's championship, 'world', 'tour', or a league's list key; My Team
   on show, to play as or change), 'my' (My Team: the club, then the country) or 'career' (Career's club: New Player's Change Club). */
let pickFrom = null;                                       // the home's button that opened the team screen, where Back goes (Quick Match, Play, a competition)
function openTeams(m, comp, o) {
  const how = (o && o.dev) || (focusEl ? 'pad' : lastPress === 'key' ? 'kb' : pickFilterHow(null, null));   // how it was asked for, for a Filter opened at the top: a controller's ring, a key, a computer's mouse or a finger (pickFilter)
  resultsSync();                                             // a results file that came while the home was not showing (src/results.js)
  $('s-teams').classList.remove('compare');$('compare').hidden=m!=='quick';$('compare').textContent=T_('Compare Stats');$('compare').setAttribute('aria-pressed','false');
  pickMode = m; quickPick = null; pick = { sides:[pickSide(), pickSide()], on:0, opener:0, made:null, lifter:null }; pickView = [null, null];
  pickFrom = (o && o.from) || null;
  champCounty = m === 'champ' && comp === 'county';         // Other County (LOCAL): every county on the ladder, your county first in view
  if (m === 'champ') {
    const k = (champCounty ? myCounty() : comp) || myPool() || 'sur', cupId = k === 'world' || k === 'tour' ? k : 'league';
    if (typeof cupCompSet === 'function') cupCompSet(cupId);   // the World Cup or the Home Nations Tour have their own sides (src/ui-cups.js)
    settings.pool = cupId !== 'league' ? 'int' : poolKey(k) === k ? k : 'sur';
  } else if (m !== 'career') settings.pool = myPool() || 'sur';
  if (!pickOne()) { const cats = settings.pick.filter(Boolean).map(p => p.cat); if (cats.length && cats.every(c => c === cats[0]) && TEAM_CATS.some(c => c.id === cats[0])) settings.cat = cats[0]; }   // Quick Match and 2 Players reopen in the category their sides were picked in (Championship may have moved it)
  const decided = pickCatFixed(); if (decided) settings.cat = decided;   // a profile that decides the category: the teams follow it, and a side remembered in another falls back as a category changed does (pickOpen)
  pickOpen(0); if (!pickOne()) pickOpen(1);
  if (m === 'two') twoSel.picking = 0;
  renderTeams();
  showScreen('s-teams'); $('s-teams').scrollTop = 0;
  if (typeof pickFit === 'function') pickFit();
  if (pick.sides[0].top && m !== 'setup' && m !== 'quick') pickFilter(0, '', { dev:how, from:'sheet', top:true });   // nothing to open on (no club): the Filter at its top; the setup's Club opens its own (profileStep)
}
function renderTeams() {
  const ring = focusEl && pickAt(focusEl), typed = pickAt(document.activeElement);
  pickBuild();
  const one = pickOne(), view = teamsView(), quick = pickMode === 'quick', pair = pickMode === 'two', cat = pickCat();
  const eb = $('t-eyebrow');
  const setup = pickMode === 'setup';
  eb.textContent = quick ? T_('Quick Match') : pair ? T_('2 Players') : pickMode === 'my' ? T_('My Team') : pickMode === 'career' ? T_('New Player') : view ? view.name : T_('Championship');
  if (setup) eb.innerHTML = profileDots(profileAt('club'));   // the setup's place, as on its other steps (src/profile.js)
  eb.classList.remove('p1'); eb.classList.remove('p2');
  const t0 = pickView[0] && pickView[0].team;
  $('t-title').textContent = view ? view.title : pair ? T_('Pick Teams') : pickMode === 'my' ? (t0 && !t0.act && isNation(t0) ? T_('Pick Your Country') : T_('Pick Your Club')) : quick && pick.on === 1 ? T_('Pick Opponent') : pickMode === 'career' || setup ? T_('Pick Your Club') : T_('Pick Your Team');
  $('t-cat').hidden = pickMode === 'career' || setup || !!pickCatFixed();   // Men | Women is New Player's; the setup's category comes from its answers; a profile that decides it, in Settings
  $('t-find').hidden = !pickFilterable(pickView[pick.on]); $('t-find').setAttribute('aria-label', pickFindWord() === 'Clubs' ? T_('Filter Clubs') : T_('Filter Teams'));   // the Filter's icon, for the side being set: none on a fixed list (the World Cup, the tour)
  $('t-sback').hidden = $('t-skip').hidden = !setup; $('t-back').hidden = setup;   // the setup's Back and Skip along the top, as on its other steps (src/profile.js)
  $('s-teams').classList.toggle('pk-setup', setup);
  for (const b of $('t-cat').querySelectorAll('[data-cat]')) b.setAttribute('aria-pressed', String(b.dataset.cat === settings.cat));
  $('t-sides').classList.toggle('one', one);
  $('t-v').hidden = one; $('t-side1').hidden = one;
  for (const s of one ? [0] : [0, 1]) {
    const p = $('t-side' + s);
    p.innerHTML = pickPanel(s);
    p.classList.toggle('on', !one && pick.on === s); p.classList.toggle('pk-set', !one && pick.sides[s].set);
    p.classList.toggle('p1', pair && s === 0); p.classList.toggle('p2', pair && s === 1);
    p.setAttribute('aria-label', pickWho(s));
  }
  const fast = quick && pickView.every(v=>v?.team&&!v.team.act);
  $('s-teams').classList.toggle('simple',quick);
  if(quick){
    $('t-title').textContent=T_('Choose teams');
    $('t-find').hidden=true;
    for(const side of [0,1]){
      const btn=pickEl(side,'sheet');
      if(btn){btn.querySelector('.pk-gn').textContent=T_('Change');btn.setAttribute('aria-label',side?T_('Change opponent'):T_('Change your team'))}
      const card=pickEl(side,'pick');
      if(card&&!pickView[side].team.act)card.setAttribute('aria-label',T_('Change {0}',sideName(pickView[side].team)));
    }
  }
  const go = $('t-go'), label = fast?T_('Kick off'):pickPrimary();
  go.textContent = label; go.hidden = !label;
  $('t-back').textContent = pair ? T_('Back to Players') : pickMode === 'career' ? T_('Back to New Player') : pickMode === 'my' && pickFrom && pickFrom.id === 'pf-team' ? T_('Back to Profile') : T_('Back to Menu');   // My Team's picker from My Profile goes back there (myDone)
  navOnly = FL.open && FL.only != null ? FL.only : null;     // 2 Players: each seat drives its own side (pickNav); the open Filter, its side's seat
  storeTeamsRender();                                        // locks on Create Team, Edit, Add Your Team and the Legends (src/ui-store.js)
  if ($('s-teams').hidden) fitNames(); else pickFit();
  const live = el => !!el && !el.disabled;
  if (ring) { const el = [ring.act, 'sheet', 'fav', 'pick'].map(a => pickEl(ring.s, a)).find(live); if (el) setFocus(el); }   // a ring off the card stays off it
  if (typed) { const el = [typed.act, 'pick'].map(a => pickEl(typed.s, a)).find(live); if (el && el.focus) el.focus({ preventScroll:true }); }
  if (FL.open) pickFilterDraw(0);
  pickHint();                                                // the lift's hint, on the side as drawn again
}
/* A move seen: the card slides in from where the team came from (Next from the right, Down from below), opacity and transform only, and
   nothing with reduced motion. */
function pickSlide(s, how) {
  if (!how || !motionOn()) return;
  const el = $('t-side' + s).querySelector && $('t-side' + s).querySelector('.pk-card');
  if (!el || typeof el.animate !== 'function') return;
  const from = { next:'translateX(28px)', prev:'translateX(-28px)', down:'translateY(18px)', up:'translateY(-18px)' }[how];
  el.animate([{ opacity:0, transform:from }, { opacity:1, transform:'none' }], { duration:PICK.ms, easing:'cubic-bezier(.2,.7,.2,1)' });
}
/* A name too long for its card steps down in size until its longest word fits. */
function fitNames() {
  for (const el of $('s-teams').querySelectorAll('.tname')) {
    el.style.fontSize = '';
    let px = parseFloat(getComputedStyle(el).fontSize) || 24;
    const over = () => { if (el.scrollWidth > el.clientWidth + 0.5) return true; if (typeof document.createRange !== 'function' || !el.getBoundingClientRect) return false; const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width > el.getBoundingClientRect().width + 0.01; };   // to the fraction of a pixel: scrollWidth rounds, and a name 0.2px over showed an ellipsis (1.8.1, a made team beside Edit at 667)
    while (over() && px > 13) { px = Math.max(13, px - 1); el.style.fontSize = px + 'px'; }   // never under 13px
  }
}
/* A side's star traits, whole names only: two lines at most (one at data-fit 3), the last ones dropped where they would not fit, never one
   cut mid-word. A screen reader hears them all (its label). */
function pickTraits() {
  for (const el of $('s-teams').querySelectorAll('.pk-pick .tstars')) {
    const all = (el.dataset.names || '').split('|').filter(Boolean); if (!all.length) continue;
    el.innerHTML = pickTraitsHtml(all);
    for (let k = all.length - 1; k >= 1 && el.scrollHeight > el.clientHeight + 0.5; k--) el.innerHTML = pickTraitsHtml(all.slice(0, k));
  }
}
const PICK_NAME_MIN = 16;                                    // a name steps the shirt down (data-fit) before it goes under this
/* The screen never scrolls on a phone held sideways: where a long name or a Legend's six traits would make it, or a long name would go under
   16px, the shirt and the name step down together (data-fit 1 to 3, styles.css) until it fits. A swipe on a card takes its own direction
   only where the screen does not scroll after all (touch-action), so it never fights the page's own. The bottom row: on a phone held
   sideways Back and the primary share it in halves, Back on the left, so Back comes first for Tab too; taller, the primary has its own row
   over Back. */
function pickFit() {
  const scr = $('s-teams'); if (!scr || scr.hidden || !scr.querySelectorAll || !scr.dataset) return;
  const go = $('t-go'), back = $('t-back'), foot = go.parentNode;
  let short = false; try { short = matchMedia('(max-height:440px)').matches; } catch (e) { /* none */ }
  if (pickMode!=='quick' && foot && foot.insertBefore && (back.nextElementSibling === go) !== short) foot.insertBefore(short ? back : go, short ? go : back);   // the order on screen is the order for Tab
  else if (pickMode === 'quick' && foot && foot.insertBefore && foot.firstElementChild !== back) foot.insertBefore(back, foot.firstElementChild);   // Quick Match: Back | Compare Stats | Kick off, as the page has them, whatever a one-side screen moved before it
  go.style.fontSize = '';
  for (let px = parseFloat(getComputedStyle(go).fontSize) || 22; go.scrollWidth > go.clientWidth + 0.5 && px > 14; ) { px -= 1; go.style.fontSize = px + 'px'; }   // Pick Wolverhampton on one line
  const groups = [...scr.querySelectorAll('.btn.pk-group')];
  for (const g of groups) g.classList.add('bare');            // first each group's button as 1.8 drew it, no chevron, so the card's line is measured as it was
  const oneLine = box => { const parts = [...box.children], r = box.getBoundingClientRect(), top = parts[0].getBoundingClientRect().top; return !parts.some(p => { const q = p.getBoundingClientRect(); return Math.abs(q.top - top) > 2 || q.right > r.right + 0.5; }); };
  for (const a of scr.querySelectorAll('.pk-ctx .pk-area')) {   // the area leads a card's line only where the whole line fits on one line (PICK_HEMI); else it is left off (.off), its country saying where
    a.classList.remove('off');
    const box = a.parentNode; if (!box.getClientRects().length) continue;
    a.classList.toggle('off', !oneLine(box));
  }
  for (const g of groups) {                                   // then the chevron after a group's name only where the card's line keeps what it showed: the area where it fitted, one line, nothing cut; else it is left off (.bare), so the arrow never costs the line its hemisphere
    const box = g.parentNode.querySelector('.pk-ctx > span'); g.classList.remove('bare');
    if (box && box.children.length && box.getClientRects().length && !oneLine(box)) g.classList.add('bare');
  }
  const small = () => [...scr.querySelectorAll('.tname')].some(el => parseFloat(el.style.fontSize) < PICK_NAME_MIN), over = () => scr.scrollHeight > scr.clientHeight + 0.5;
  delete scr.dataset.dup;
  for (let n = 0; n <= 3; n++) { scr.dataset.fit = String(n); fitNames(); pickTraits(); if (!over() && !small()) break; }
  delete scr.dataset.form;   // real results (src/results.js): a Form chip that would scroll the screen first goes compact, then moves to the start of the league line (pk-lf), so a card with traits, Stronger Side and Form keeps one line for each
  for (const f of ['1', '2']) { if (!over() || !scr.querySelector('.pk-rate > .gap.form')) break; scr.dataset.form = f; fitNames(); pickTraits(); }
  if (over()) { scr.dataset.dup = '1'; fitNames(); pickTraits(); }   // the last step: a league line that only says its group's name again (Made Teams under Made Teams) goes
  scr.classList.toggle('scrolls', scr.scrollHeight > scr.clientHeight + 1);   // styles.css: a card's own vertical swipe only where the page cannot scroll
  for (const g of groups) {                                   // last, once the screen has its size and no scroll bar: the chevron kept only where the name keeps its room too: else it is left off (Championship at 568), the name never cut, Your Team on one line, the head 44px
    if (g.classList.contains('bare')) continue;
    const gn = g.querySelector('.pk-gn'), who = g.parentNode.querySelector('.pk-who'); if (!gn || !g.getClientRects().length) continue;
    if (gn.scrollWidth > gn.clientWidth + 0.5 || g.getBoundingClientRect().height > 44.5 || (who && who.getBoundingClientRect().height > 1.5*parseFloat(getComputedStyle(who).lineHeight))) g.classList.add('bare');
  }
}
/* The window resized (boot.js): the screen fitted again, but never under the open Filter, where a phone's keyboard is what resizes some
   browsers' windows; it is fitted once the Filter shuts (pickFilterShut). */
function pickResize() {
  if ($('s-teams').hidden) return;
  if (FL.open) { FL.refit = true; flEmbedTop(); return; }   // held in the setup's step: under its top bar at the new size
  fitNames(); pickFit();
}

/* ---------- the Filter: the side's ladder as columns, and a search ----------
   The owner, 2026-11-11: "set up a search bar for club selection and show the hierarchy starting at the top", then "Filter pops up with
   nested team list and search. Have a search icon." A modal over the screen for one side, opened by the search icon in the top bar (the
   side being set), by a side's group button (that side) or by a letter or a digit typed on the screen (one player). Along its top a Search
   field and Close; under them the side's own ladder as columns: Area (Northern Hemisphere, Southern Hemisphere, My Clubs, Favourites,
   Recent, each with a count; Northern Hemi and Southern Hemi where the column is narrow: PICK_HEMI), Country, League and the group's
   Teams. It is built from pickView[s].ladder, pickLadderOf's, so the Filter obeys every rule the card does (Pick Opponent's lock, Career's
   clubs, storeFirst, Create Team under MAX_CUSTOM). My Clubs has no country: its League column is Made Teams and My League. Favourites
   and Recent go straight to their Teams; Championship (its competition and Made Teams) is a League column and Teams.
   The side's own path is marked as it opens, each column scrolled to its mark; a row of Area, Country or League takes its column's place
   and fills the columns after it, each on its first; a team is picked for the side as a tap on its card picks it (pickSet, every gate
   included), and the focus moves on as it does from the card. Typing swaps the columns for one list of matches. While it is open
   everything else is inert, as the grown-up check makes it (src/kids.js). The World Cup and the tour are fixed lists: no Filter. */
let pickInert = [];                                          // what the open Filter made inert, to give back as it shuts (kept apart from pick, which a new screen replaces)
const FL_HEAD = { area:K_('Area'), country:K_('Country'), league:K_('League') };
const FL_NOUN = { country:k => TN_(k, '{0} Country', '{0} Countries'), league:k => TN_(k, '{0} League', '{0} Leagues'), team:k => TN_(k, '{0} Team', '{0} Teams'), club:k => TN_(k, '{0} Club', '{0} Clubs') };
const pickFilterable = v => !!v && v.ladder.length > 1 && !v.group.fixed;
const flClubsOnly = () => pickMode === 'my' && FL.top;    // My Team's picker with no club yet (Pick Your Club): its Filter at the top lists and counts the clubs, no nation (a country is under Area, Country, National)
const pickFindWord = () => (pickMode === 'career' || pickMode === 'setup' || flClubsOnly() ? K_('Clubs') : K_('Teams'));   // the clubs only (Career's Change Club, the setup's Club, Pick Your Club): Search Clubs
const flSearchWords = () => (pickFindWord() === 'Clubs' ? T_('Search Clubs') : T_('Search Teams'));
const flNoneWords = () => (pickFindWord() === 'Clubs' ? T_('No Clubs Found') : T_('No Teams Found'));
const flSomeWords = (n, all) => (pickFindWord() === 'Clubs' ? T_('{0} of {1} Clubs', n, all) : T_('{0} of {1} Teams', n, all));
const flSaved = g => g.hemi === 'fav' || g.hemi === 'recent';
/* The tree: Area, then Country, then League, each league one group of the ladder (gi). Favourites and Recent are one group each, straight
   to their teams; Championship's groups (no area) are the League column itself. */
function filterRoot(L) {
  const league = gi => ({ kind:'league', name:L[gi].name, gi });
  if (L.some(g => !g.hemi)) return { kids:L.map((g, gi) => league(gi)) };
  const areas = [];
  L.forEach((g, gi) => {
    let a = areas.find(x => x.hemi === g.hemi);
    if (!a) areas.push(a = flSaved(g) ? { kind:'area', hemi:g.hemi, name:PICK_HEMI[g.hemi], gi } : { kind:'area', hemi:g.hemi, name:PICK_HEMI[g.hemi] || g.name, kids:[] });
    if (!a.kids) return;
    if (!g.home) { a.kids.push(league(gi)); return; }        // My Clubs: Made Teams, My League
    let c = a.kids.find(x => x.home === g.home);
    if (!c) a.kids.push(c = { kind:'country', home:g.home, name:natName(g.home), kids:[] });
    c.kids.push(league(gi));
  });
  return { kids:areas };
}
function filterPathTo(node, gi, at = []) {                  // the rows that lead to a group: the side's own path, as the Filter opens
  if (!node.kids) return node.gi === gi ? at : null;
  for (let i = 0; i < node.kids.length; i++) { const p = filterPathTo(node.kids[i], gi, [...at, i]); if (p) return p; }
  return null;
}
/* The columns the path shows: each level's rows and the one chosen, then the Teams of the group it ends on (headed by its name), the
   side's own team marked where it is that group.
   At the top (FL.top, 1.10: the owner, 2026-11-16, "Start generically with the ability to search from the top of the hierarchy. That way
   players will see that there's lots of different clubs"): a level with nothing chosen yet shows its rows with none marked, the levels
   under it are headed and empty, and the last column is every club under what is chosen so far, A to Z, from the start (flAz), at most
   FL_CAP drawn with "200 of 555 Clubs" under them, as the search says it; each choice narrows it. Every count at the top is a count of
   clubs (Northern Hemisphere 536), never of the rows under it. Once a group is reached, its own Teams column as ever. */
function filterCols() {
  const v = pickView[FL.s]; if (!v) return [];
  const L = v.ladder, cols = [];
  let node = filterRoot(L);
  const head = kind => (champCounty && kind === 'league' ? K_('County') : FL_HEAD[kind]);   // Other County's first column is County
  for (let c = 0; node.kids; c++) {
    const rows = node.kids, kind = rows[0].kind;
    if (FL.top && FL.path[c] == null) {                      // the top: nothing chosen at this level
      cols.push({ kind, head:head(kind), rows, sel:-1 });
      for (const k of kind === 'area' ? ['country', 'league'] : kind === 'country' ? ['league'] : []) cols.push({ kind:k, head:head(k), rows:[], sel:-1 });
      const az = flAz(L, node), shown = az.slice(0, FL_CAP);
      cols.push({ kind:'team', head:pickFindWord(), rows:shown.map(h => h.t), az:shown, all:az.length, sel:-1, cur:-1 });
      FL.path.length = c;
      return cols;
    }
    const sel = clamp(FL.path[c] | 0, 0, rows.length - 1);
    FL.path[c] = sel;
    cols.push({ kind, head:head(kind), rows, sel });
    node = rows[sel];
  }
  FL.path.length = cols.length;
  const g = L[node.gi];
  cols.push({ kind:'team', head:g.name, wraps:!!g.wraps, gi:node.gi, rows:g.teams, sel:-1, cur:node.gi === v.gi ? v.i : -1 });
  return cols;
}
const flAzName = t => (t.legend ? t.nation + ' ' + t.year : isNation(t) ? natName(t.id) : listName(t));   // the order keeps the names' English, in every language
/* The sides under a row of the tree (or under the whole tree), each once: the row's own group where it is one (Favourites, a league), else
   every group under it bar Favourites and Recent, which only repeat them; Create Team and Add Your Team are not sides. sorted: A to Z. */
function flAz(L, n, sorted = true) {
  const gis = [], walk = (x, top) => { if (x.kids) for (const k of x.kids) walk(k, false); else if (x.gi != null && (top || !flSaved(L[x.gi]))) gis.push(x.gi); };
  walk(n, true);
  const seen = new Set(), out = [];
  const clubs = flClubsOnly();
  for (const gi of gis) L[gi].teams.forEach((t, i) => { const k = pickKey(t); if (t.act || (clubs && isNation(t)) || seen.has(k)) return; seen.add(k); out.push({ t, gi, i }); });
  return sorted ? out.sort((a, b) => flAzName(a.t).localeCompare(flAzName(b.t), 'en-GB')) : out;
}
const flCount = (L, n) => (FL.top ? flAz(L, n, false).length : n.kids ? n.kids.length : L[n.gi].teams.filter(t => !t.act).length);   // at the top, a count of clubs. Create Team and Add Your Team are not sides
function flRowHtml(L, c, n, i, on) {
  const k = flCount(L, n), w = FL_NOUN[FL.top ? (pickFindWord() === 'Clubs' ? 'club' : 'team') : n.kids ? n.kids[0].kind : 'team'](k);
  const nm = n.kind === 'area' && n.name === PICK_HEMI[n.hemi] ? pickHemiHtml(n.hemi) : esc(T_(n.name));   // an area: Northern Hemi where the column is narrow (styles.css); its label, the full name
  const num = !k ? '' : `<span class="fl-n" aria-hidden="true">${langNum(k)}</span>`;   // no 0 beside My Clubs or Made Teams before a team is made
  return `<button class="fl-r" data-col="${c}" data-i="${i}"${on ? ' aria-current="true"' : ''} tabindex="${on ? 0 : -1}" aria-label="${esc(T_(n.name))}, ${w}"><b>${nm}</b>${num}</button>`;
}
function flTeamHtml(s, t, attrs, path) {                    // a team's row: its shirt, its name (and where it lives, in the matches), My Team where the card says it, its stars
  if (t.act) return `<button class="fl-r fl-t" ${attrs} data-make="${t.act}"><span class="fl-plus${t.act === 'import' ? ' link' : ''}" aria-hidden="true">${t.act === 'import' ? '' : '+'}</span><span class="fl-nm"><b>${esc(T_(t.name))}</b></span></button>`;
  const tag = pickTag(s, t), mine = tag.includes('gap mine') ? tag : '';   // My Team, or Your Club: never Stronger Side, which is the card's to say
  return `<button class="fl-r fl-t" ${attrs}${t.legend ? ' data-legend="1"' : pickPaid(t) ? ' data-teams="1"' : ''}>${jersey(t)}<span class="fl-nm"><b>${esc(listName(t))}</b>${path ? `<small>${esc(path)}</small>` : ''}${mine}</span><span class="fl-st">${ratedStars(t)}</span></button>`;   // the tag under the name, so the name keeps the row's width
}
function flLocks(box) {                                      // the padlocks the card would show: Create Team, Add Your Team, the Legends, a side outside the free tier's (src/ui-store.js)
  if (typeof storeMark !== 'function' || !box.querySelectorAll) return;
  for (const b of box.querySelectorAll('[data-make="create"]')) storeMark(b, 'create');
  for (const b of box.querySelectorAll('[data-make="import"]')) storeMark(b, 'import');
  for (const b of box.querySelectorAll('[data-legend]')) storeMark(b, 'legends');
  for (const b of box.querySelectorAll('[data-teams]')) storeMark(b, 'teams');
}
const flCentre = (l, row) => { if (l) l.scrollTop = !row || row.offsetTop + row.offsetHeight <= l.clientHeight ? 0 : Math.max(0, row.offsetTop - (l.clientHeight - row.offsetHeight)/2); };   // a column scrolled to show its mark: from its top where the mark is in view there, else with the mark in the middle
/* The Filter drawn: the matches while there is text, else the columns. from: the first column whose rows changed; those before it keep
   their scroll, the rest show their mark. */
function pickFilterDraw(from = 0) {
  const v = pickView[FL.s], box = $('fl-cols'), res = $('fl-res'), q = $('fl-q'); if (!v) return;
  q.placeholder = pickMode === 'quick' ? (FL.s ? T_('Find an opponent') : T_('Find your team')) : flSearchWords(); q.setAttribute('aria-label', flSearchWords());
  $('m-filter').setAttribute('aria-label', pickWho(FL.s));
  const find = !!FL.q.trim();
  box.hidden = find; res.hidden = !find;
  if (find) {
    const all = filterSearch(v.ladder, FL.q);
    FL.hits = all.slice(0, FL_CAP);                            // LOCAL: at most FL_CAP drawn (a letter matches hundreds of clubs), the count of all said under them
    res.innerHTML = FL.hits.length ? FL.hits.map((h, r) => flTeamHtml(FL.s, h.t, `data-r="${r}" tabindex="${r ? -1 : 0}"`, h.path)).join('') + (all.length > FL.hits.length ? `<p class="fl-none fl-more">${flSomeWords(FL.hits.length, all.length)}</p>` : '') : `<p class="fl-none">${flNoneWords()}</p>`;
    res.scrollTop = 0;
    $('fl-said').textContent = all.length > FL.hits.length ? flSomeWords(FL.hits.length, all.length) : FL.hits.length ? FL_NOUN[pickFindWord() === 'Clubs' ? 'club' : 'team'](FL.hits.length) : flNoneWords();   // cut at FL_CAP: what the line under them says
    flLocks(res);
    return;
  }
  FL.hits = []; $('fl-said').textContent = '';
  const was = box.querySelectorAll ? [...box.querySelectorAll('.fl-list')].map(l => l.scrollTop) : [];
  FL.cols = filterCols();
  box.dataset.n = String(FL.cols.length); box.dataset.first = FL.cols[0] ? FL.cols[0].kind : '';   // the columns' widths (styles.css): Championship's League column wider than an Area
  const colHtml = (col, c) => {
    const rows = col.kind === 'team'
      ? col.rows.map((t, i) => flTeamHtml(FL.s, t, `data-col="${c}" data-i="${i}"${i === col.cur ? ' aria-current="true"' : ''} tabindex="${i === Math.max(0, col.cur) ? 0 : -1}"`)).join('')
        + (col.az && col.all > col.rows.length ? `<p class="fl-none fl-more">${flSomeWords(col.rows.length, langNum(col.all))}</p>` : '')   // at the top, cut at FL_CAP: said as the search says it
      : col.rows.map((n, i) => flRowHtml(v.ladder, c, n, i, i === col.sel)).join('');
    return `<div class="fl-col" role="group" aria-labelledby="fl-h${c}"><p class="fl-h${col.wraps ? ' two' : ''}" id="fl-h${c}">${esc(T_(col.head))}</p><div class="fl-list">${rows}</div></div>`;
  };
  /* A row chosen (from > 0): the columns before it stay as they are, so the row pressed keeps the focus (a click, a tap, a screen
     reader's double tap) and a screen reader its place; only the chosen column's mark moves, and the columns after it are drawn anew. */
  const kept = from > 0 && box.children && box.insertAdjacentHTML ? [...box.children] : [];
  if (kept.length >= from && kept.length && kept.slice(0, from).every(k => k.classList && k.classList.contains('fl-col'))) {
    for (const k of kept.slice(from)) k.remove();
    const col = FL.cols[from - 1];
    [...kept[from - 1].querySelectorAll('.fl-r')].forEach((r, i) => { const on = i === col.sel; if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current'); r.tabIndex = on ? 0 : -1; });
    box.insertAdjacentHTML('beforeend', FL.cols.slice(from).map((col, k) => colHtml(col, from + k)).join(''));
  } else box.innerHTML = FL.cols.map(colHtml).join('');
  flLocks(box);
  if (box.querySelectorAll) [...box.querySelectorAll('.fl-list')].forEach((l, c) => { if (c < from) { if (!kept.length && was[c] != null) l.scrollTop = was[c]; } else flCentre(l, l.querySelector('[aria-current="true"]')); });
}
/* The search: team names, folded for accents and case, and the names of countries and groups (Premiership lists both Premierships' clubs),
   a group's competition by its full name as well (United Rugby Championship, where the group says URC), and with LOCAL a county by its
   full name (Buckinghamshire, where the group says Bucks), each club's own league, and a club's full name where its card's is cut
   (Weston-super-Mare, Saracens Amateurs). Names that start with the text
   first, then those with a word that does, then those that hold it, then the clubs of a country or group whose name matches in the same
   three steps; ladder order within each. Each team once, under its own group (Favourites and Recent only repeat it). */
const flFold = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
function flPath(g) {                                         // Northern Hemisphere · England · Premiership; My Clubs · Made Teams; Favourites; a competition's tier and name
  const parts = g.hemi ? [T_(PICK_HEMI[g.hemi]), g.home ? T_(natName(g.home)) : null, flSaved(g) ? null : T_(g.name)] : [g.ctx, T_(g.name)];
  return parts.filter((p, i, a) => p && p !== a[i - 1]).join(' · ');
}
const flLeague = g => { const l = g.teams[0] && g.teams[0].league; return l && g.teams.every(t => t.league === l) ? l : ''; };   // the competition a group's clubs all play in, by its full name: a group called URC found as United Rugby Championship too
const FL_CAP = LOCAL.on ? 200 : Infinity;                    // the matches drawn at most: above 1.6's worst, so LOCAL off draws every one as before
function filterSearch(L, q) {
  const f = flFold(q); if (!f) return [];
  const rank = text => { const n = flFold(text); return n.startsWith(f) ? 0 : n.split(/[\s'-]+/).some(w => w.startsWith(f)) ? 1 : n.includes(f) ? 2 : -1; };
  const seen = new Set(), hits = [], order = L.map((g, gi) => gi).sort((a, b) => flSaved(L[a]) - flSaved(L[b])), clubs = flClubsOnly();   // a team's own group first; Pick Your Club: the clubs only
  for (const gi of order) {
    const g = L[gi], by = flSaved(g) ? [] : [g.name, T_(g.name), g.county || '', g.home ? natName(g.home) : '', g.home ? T_(natName(g.home)) : '', flLeague(g)].filter(Boolean).map(rank).filter(r => r >= 0), there = by.length ? 3 + Math.min(...by) : -1;
    g.teams.forEach((t, i) => {
      const k = pickKey(t); if (t.act || (clubs && isNation(t)) || seen.has(k)) return;
      const line = LOCAL.on && !flSaved(g) && t.league ? rank(t.league) : -1;   // LOCAL: a club's own league too (Regional 2 Thames), at its group's step
      const nm = rank(listName(t)), fu = t.full ? rank(t.full) : langCode !== 'en' && (isNation(t) || t.legend) ? rank(flAzName(t)) : -1, own = nm >= 0 && fu >= 0 ? Math.min(nm, fu) : Math.max(nm, fu);   // LOCAL: a club's full name too, where its card's is cut (Weston-super-Mare)
      const r = own >= 0 ? own : there >= 0 && line >= 0 ? Math.min(there, 3 + line) : there >= 0 ? there : line >= 0 ? 3 + line : -1;
      if (r < 0) return;
      seen.add(k); hits.push({ t, gi, i, r, n:hits.length, path:flPath(g) });
    });
  }
  return hits.sort((a, b) => a.r - b.r || a.n - b.n);
}
/* Open: for side s, with q typed (a letter on the screen) or none. how.dev is how it was asked for: 'pad' (a controller's A: the ring on
   the side's mark), 'kb' (a key: the focus in the field), 'desk' (a computer's mouse: the field too), 'touch' (a finger, and anything
   else on a phone or a tablet: the field never takes the focus, so the phone's keyboard comes up only on a tap there; pickFilterHow).
   how.from: 'find' (the icon) or 'sheet' (the group's button), where Close puts the focus back. */
function pickFilter(s, q, how) {
  const v = pickView[s], m = $('m-filter'), o = how || {};
  if ($('s-teams').hidden || !pickFilterable(v)) return false;
  pickFilterShut();
  FL.open = true; FL.s = s; FL.q = String(q || ''); FL.from = o.from || 'sheet'; FL.refit = false;
  FL.top = !!o.top || (pickMode === 'quick' && !!pick.sides[s].top && !FL.q); FL.embed = FL.top && pickMode === 'setup';   // at the top, nothing chosen (filterCols); the setup's Club holds it in the step, under its Back, dots, title and Skip
  FL.path = FL.top ? [] : filterPathTo(filterRoot(v.ladder), v.gi) || [];
  m.classList.toggle('fl-top', FL.top); m.classList.toggle('fl-embed', FL.embed);
  if (two.on && !pickOne()) { FL.only = s; navOnly = s; }      // 2 Players: only the seat whose side it is drives it, as each drives only his own card (B is either's: navBack)
  const f = $('fl-q'), card = $('fl-card'), body = document.body;
  f.value = FL.q;
  if (body && body.children) for (const el of body.children) if (el !== m && el.id !== 'rotate' && !(FL.embed && el.id === 's-teams') && !el.inert) { el.inert = true; pickInert.push(el); }   // Turn Your Phone Sideways stays live, as it does for the grown-up check; held in the setup's step, the step's Back and Skip stay live too
  m.hidden = false;
  flEmbedTop();
  pickFilterDraw(0);
  if (o.dev !== 'pad' && focusEl) setFocus(null);
  if (o.dev === 'kb' || o.dev === 'desk') { if (f.focus) f.focus({ preventScroll:true }); if (f.setSelectionRange) f.setSelectionRange(f.value.length, f.value.length); }
  else { if (card.focus) card.focus({ preventScroll:true }); if (o.dev === 'pad') setFocus(DEFAULT_FOCUS['m-filter']()); }
  if (motionOn() && typeof card.animate === 'function') card.animate([{ opacity:0, transform:'translateY(8px)' }, { opacity:1, transform:'none' }], { duration:160, easing:'cubic-bezier(.2,.7,.2,1)' });
  return true;
}
/* The setup's Club holds the Filter in the step: its top edge under the step's top bar (Back, the dots, Pick Your Club, Skip), measured as it
   opens and as the window resizes (pickResize). */
function flEmbedTop() {
  const m = $('m-filter'); if (!FL.embed || !m.style || !m.style.setProperty || typeof document.querySelector !== 'function') return;
  const tb = document.querySelector('#s-teams .pk-top'); if (!tb || !tb.getBoundingClientRect) return;
  m.style.setProperty('--fl-top', Math.round(tb.getBoundingClientRect().bottom + 8) + 'px');
}
/* A double tap never goes through the Filter. A tap that opens it, picks a team in it or closes it puts something else under the finger at
   once, so for a moment (FL_TAP.gap) the next press is eaten whole, down to its click: the second tap of a double tap (a child's, or one tap
   read twice) would otherwise land on whatever is beneath, Kick Off, the Opponent's Next, Minis, the Unlock card, the hub's Play, Your Look
   or the field (and the phone's keyboard). On the document, before anything else hears it, so it covers the screen that comes next too.
   Only a press near the first (FL_TAP.near px), as a double tap's second is: one aimed somewhere else is meant. A pointer's click only
   (detail above 0): a key's, a controller's A and a screen reader's are never doubled.
   (24 Dec 2026) A slow phone took so long to put the team on the screen that the moment had gone by the time it was drawn, so a second
   tap just after pressed Kick Off. So the moment starts again once the new screen has been drawn (flTapDrawn), and a press is judged by when the finger
   landed (the event's own time), not by when the phone got round to it. */
const FL_TAP = { gap:400, near:48, until:0, eat:0, x:0, y:0 };
function flTapGuard(e) { if (e && e.detail > 0) { FL_TAP.until = performance.now() + FL_TAP.gap; FL_TAP.x = +e.clientX || 0; FL_TAP.y = +e.clientY || 0; } }
function flTapDrawn(e) {                                     // the pick or the close is done: the moment again from now, and again once the frame that shows it is drawn
  flTapGuard(e); if (!(e && e.detail > 0) || typeof requestAnimationFrame !== 'function') return;
  const mine = FL_TAP.until;
  requestAnimationFrame(() => setTimeout(() => { if (FL_TAP.until === mine) FL_TAP.until = performance.now() + FL_TAP.gap; }, 0));   // the timer comes after that frame's drawing; a newer guard keeps its own
}
function flTapEat(e) {
  const now = performance.now(), at = tapLanded(e);         // when the finger landed (src/career-life.js)
  if (e.type === 'pointerdown') FL_TAP.eat = at < FL_TAP.until && Math.hypot((+e.clientX || 0) - FL_TAP.x, (+e.clientY || 0) - FL_TAP.y) <= FL_TAP.near ? now + 1000 : 0;   // a press that starts in the gap, by the first, is eaten to its end (at most a second)
  if (!(now < FL_TAP.eat) || (e.type === 'click' && !(e.detail > 0))) return;
  if (e.type === 'click') FL_TAP.eat = 0;
  if (e.cancelable && e.preventDefault) e.preventDefault();   // the touch's end: no click and no focus follow it; the mouse's down: no focus
  if (e.stopPropagation) e.stopPropagation();
}
for (const t of ['pointerdown', 'mousedown', 'touchend', 'mouseup', 'click']) document.addEventListener(t, flTapEat, { capture:true, passive:false });
/* How the Filter was asked for (pickFilter): 'pad', a controller's A (the ring on the button); 'kb', Enter or Space on the focused button
   (a click with no detail), on a phone or a tablet only where a key was the last press; 'desk', a computer's mouse (the last press a mouse's,
   on a computer: touchFirst); else 'touch', a finger. The last pointerdown decides (lastPress, src/input-devices.js), never the click's own
   pointerType: iOS gives a finger's tap a click whose pointerType is "mouse", which read as a computer's, put the focus in the field and
   brought the phone's keyboard up over the screen (the owner on 1.6, 2026-11-14). */
const pickFilterHow = (e, el) => (focusEl && focusEl === el ? 'pad'
  : e && e.detail === 0 && document.activeElement === el && (lastPress === 'key' || !touchFirst()) ? 'kb'
  : (lastPress || (e && e.pointerType) || '') === 'mouse' && !touchFirst() ? 'desk' : 'touch');
const flHas = el => !!el && typeof el.closest === 'function' && !!el.closest('#m-filter');
function pickFilterShut() {                                  // the Filter put away, nothing else: also whenever another screen is shown (showScreen)
  const m = $('m-filter');
  if (!FL.open && m.hidden && !pickInert.length) return;
  FL.open = false; m.hidden = true; m.classList.remove('kb'); m.classList.remove('fl-top'); m.classList.remove('fl-embed'); FL.top = FL.embed = false;
  if (FL.only != null) { if (navOnly === FL.only) navOnly = null; FL.only = null; }   // 2 Players: both seats on their own cards again
  filterVv(false);
  for (const el of pickInert) el.inert = false;
  pickInert = [];
  const f = $('fl-q'); if (document.activeElement === f && f.blur) f.blur();
  if (focusEl && flHas(focusEl)) setFocus(null);
  if (FL.refit) { FL.refit = false; pickResize(); }          // the window resized while it was open (a phone's keyboard, on some browsers): the screen fitted now
}
function pickFilterBack(el, ring, typed) {                   // the ring or the focus back on the team screen, where it is still the top layer (not under an Unlock card or the builder)
  if (!el || $('s-teams').hidden || navLayer() !== $('s-teams')) return;
  if (ring) setFocus(el);
  if (typed && el.focus) el.focus({ preventScroll:true });
}
function pickFilterClose() {                                 // Close (B, Escape): the side as it was, the focus back where the Filter was opened from
  if (!FL.open) return;
  if (FL.embed) { $('t-sback').click(); return; }           // held in the setup's Club, it is the step: B and Escape are its Back (to Difficulty)
  const ring = flHas(focusEl), typed = flHas(document.activeElement), s = FL.s, from = FL.from;
  pickFilterShut();
  pickFilterBack(from === 'find' && !$('t-find').hidden ? $('t-find') : pickEl(s, 'sheet') || pickEl(s, 'pick'), ring, typed);
}
/* A team picked here: the side moved to it and set, as a tap on its card sets it (pickSet: an entry opens its card, a Legend asks for
   the Full Game), then the focus or the ring moves on as from the card: Your Team, the Opponent, Kick Off. */
function pickFilterPick(gi, i) {
  const s = FL.s, v = pickView[s], g = v && v.ladder[gi]; if (!g || !g.teams[i]) return;
  const ring = flHas(focusEl), typed = flHas(document.activeElement);
  pickFilterShut();
  if (gi !== v.gi || i !== v.i) pickTo(s, gi, i, null);
  if (typed) { const c = pickEl(s, 'pick'); if (c && c.focus) c.focus({ preventScroll:true }); }   // the keys' focus on the side's card first, as a pick on the card has it: what opens next (the Unlock card, the grown-up check) gives it back there
  const was = pick.on, done = pickSet(s);
  if (!done || pickOne()) { pickFilterBack(pickEl(s, 'pick'), ring, typed); return; }
  pickFilterBack(pickReady() ? $('t-go') : pick.on !== s || was !== pick.on ? pickEl(pick.on, 'pick') : pickEl(s, 'pick'), ring, typed);
}
function filterSel(c, i) {                                   // a row of Area, Country or League chosen: the columns after it filled, each on its first (the one already chosen keeps them as they are)
  const col = FL.cols[c]; if (!FL.open || !col || col.kind === 'team' || i < 0 || i >= col.rows.length) return;
  if (FL.path[c] !== i) { FL.path[c] = i; FL.path.length = c + 1; }
  pickFilterDraw(c + 1);
}
function pickFilterTap(c, i) {                               // a row pressed: a team picked, any other row chosen
  const col = FL.cols[c]; if (!FL.open || !col) return;
  if (col.kind === 'team') { if (col.az) { const h = col.az[i]; if (h) pickFilterPick(h.gi, h.i); return; } pickFilterPick(col.gi, i); } else filterSel(c, i);   // the top's A to Z: each club in its own group
}
function pickFilterType(q) {                                 // the text: the matches, or, cleared, the columns as they were
  FL.q = String(q || '');
  const f = $('fl-q'); if (f.value !== FL.q) f.value = FL.q;
  if (FL.open) pickFilterDraw(0);
}
const flRow = (c, i) => { const b = $('fl-cols'); return (b.querySelector && b.querySelector(`[data-col="${c}"][data-i="${i}"]`)) || null; };
const flHit = r => { const b = $('fl-res'); return (b.querySelector && b.querySelector(`[data-r="${r}"]`)) || null; };
const flAt = c => { const col = FL.cols[c]; return col ? flRow(c, Math.max(0, col.kind === 'team' ? col.cur : col.sel)) : null; };   // a column's mark (the Teams column's: the side's team, else its first; at the top, a column with nothing chosen: its first)
const flNext = (c, d) => { for (let k = c + d; k >= 0 && k < FL.cols.length; k += d) if (FL.cols[k].rows.length) return flAt(k); return null; };   // the next column that way with rows (at the top, the empty ones under a level not yet chosen are passed over)
const flFirst = () => (FL.q.trim() ? flHit(0) : flAt(FL.cols.length - 1));   // the way in: the first match, or the Teams column's mark
/* One step of the keys or the d-pad from el: Up and Down within a column (choosing as it goes, so the columns after it follow), Left and
   Right between columns (onto each one's mark), Up from a column's first row to top (the field for the keys; Close for a controller, which
   passes over the field), Down from the top into the rows. null: nowhere to go. */
function filterStep(el, dx, dy, top) {
  const d = el && el.dataset; if (!d) return null;
  if (d.r != null) { if (dx || !dy) return null; const r = +d.r + dy; return r < 0 ? top : flHit(Math.min(r, FL.hits.length - 1)); }
  if (d.col == null) return dy > 0 ? flFirst() : null;
  const c = +d.col, i = +d.i, col = FL.cols[c]; if (!col) return null;
  if (dy) {
    const j = i + dy;
    if (j < 0) return top;
    if (j >= col.rows.length) return null;
    if (col.kind !== 'team') filterSel(c, j);
    return flRow(c, j);
  }
  return flNext(c, dx > 0 ? 1 : -1);
}
/* A controller's d-pad (navMove, src/input-devices.js). Held in the setup's step (FL.embed), the step's Back and Skip are the top (navCands
   adds them): Up from a column's first row, and Left and Right along them, go to the nearest that way (undefined); Down from them, the rows. */
const pickFilterNav = (el, dx, dy) => {
  if (!FL.open) return undefined;
  if (FL.embed && (el === $('t-sback') || el === $('t-skip'))) {   // the step's Back and Skip: along to the other, Down into the rows
    if (dx && !dy) return el === $('t-skip') ? (dx < 0 ? $('t-sback') : null) : (dx > 0 ? $('t-skip') : null);
    return dy > 0 && !dx ? flFirst() : null;
  }
  const to = filterStep(el, dx, dy, FL.embed ? undefined : $('fl-close'));
  return to === undefined ? undefined : to;
};
function flShow(el) {                                        // a row brought into its column's view, no further than it needs
  const l = el && el.parentNode; if (!l || typeof l.scrollTop !== 'number' || typeof el.offsetTop !== 'number') return;
  if (el.offsetTop < l.scrollTop) l.scrollTop = el.offsetTop;
  else if (el.offsetTop + el.offsetHeight > l.scrollTop + l.clientHeight) l.scrollTop = el.offsetTop + el.offsetHeight - l.clientHeight;
}
function flFocus(el) { if (!el) return; if (el.focus) el.focus({ preventScroll:true }); if (el !== $('fl-q')) flShow(el); }
/* The phone's keyboard: while the field has the focus, the card takes what the keyboard leaves of the screen (visualViewport), so two
   matches or more stay above it. Nothing else is fitted again for it: pickResize waits for the Filter to shut. */
function pickFilterKb() {
  const m = $('m-filter'), vv = FL.vv, h = vv ? vv.height : 0;
  const on = FL.open && !!vv && document.activeElement === $('fl-q') && h > 0 && h < innerHeight - 40;
  m.classList.toggle('kb', on);
  if (on && m.style && m.style.setProperty) { m.style.setProperty('--vvh', Math.round(h) + 'px'); m.style.setProperty('--vvt', Math.round(vv.offsetTop || 0) + 'px'); }
  return on;
}
function filterVv(on) {
  if (FL.vv) { FL.vv.removeEventListener('resize', pickFilterKb); FL.vv.removeEventListener('scroll', pickFilterKb); FL.vv = null; }
  const vv = window.visualViewport;
  if (on && vv && vv.addEventListener) { FL.vv = vv; vv.addEventListener('resize', pickFilterKb); vv.addEventListener('scroll', pickFilterKb); }
  pickFilterKb();
}
$('m-filter').hidden = true;                                 // shut until the icon, a group's button or a letter opens it
$('fl-close').addEventListener('click', e => { flTapGuard(e); pickFilterClose(); flTapDrawn(e); });
$('fl-q').addEventListener('input', () => pickFilterType($('fl-q').value));
$('fl-q').addEventListener('focus', () => filterVv(true));
$('fl-q').addEventListener('blur', () => filterVv(false));
$('m-filter').addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('.fl-r') : null; if (!b || !b.dataset) return;
  if (b.dataset.r != null) { const h = FL.hits[+b.dataset.r]; if (h) { flTapGuard(e); pickFilterPick(h.gi, h.i); flTapDrawn(e); } return; }
  const c = +b.dataset.col, col = FL.cols[c]; if (!col) return;
  const ring = focusEl === b, typed = e.detail === 0 && document.activeElement === b;
  if (col.kind === 'team') flTapGuard(e);
  pickFilterTap(c, +b.dataset.i);
  if (col.kind === 'team') flTapDrawn(e);
  if (col.kind !== 'team' && (ring || typed)) { const el = flNext(c, 1); if (ring) setFocus(el); if (typed) flFocus(el); }   // A or Enter opens it: on into the next column
});
$('m-filter').addEventListener('focusin', e => {             // one row a column takes Tab's stop: the one last focused there
  const b = e.target; if (!b || !b.classList || !b.classList.contains('fl-r') || !b.parentNode) return;
  for (const r of b.parentNode.children) r.tabIndex = r === b ? 0 : -1;
});
/* The Filter's keys (one player; in 2 Players the seat whose side it is drives its ring through navKey, as each drives his own card): the
   arrows as filterStep, Home and End to a column's ends, Enter on a row presses it (opens it, or picks the team), Down or Enter from the
   field goes in, a letter or a digit goes to the field from anywhere, and Escape clears the text, then closes. */
document.addEventListener('keydown', e => {
  if (!FL.open) return;
  const k = e.key, a = document.activeElement, f = $('fl-q'), stop = () => { if (e.stopPropagation) e.stopPropagation(); if (e.preventDefault) e.preventDefault(); };
  if (k === 'Escape') { stop(); if (FL.q) { pickFilterType(''); if (!two.on) flFocus(f); } else pickFilterClose(); return; }
  if (two.on || e.ctrlKey || e.metaKey || e.altKey) return;
  if (a === f) { if (k === 'ArrowDown' || k === 'Enter') { stop(); flFocus(flFirst()); } return; }   // the rest is the field's own: the text, its caret, Home and End
  if ((typeof k === 'string' && k.length === 1 && k !== ' ') || k === 'Backspace') { stop(); flFocus(f); pickFilterType(k === 'Backspace' ? FL.q.slice(0, -1) : FL.q + k); return; }
  const dir = { ArrowUp:[0, -1], ArrowDown:[0, 1], ArrowLeft:[-1, 0], ArrowRight:[1, 0] }[k];
  if (dir) { stop(); flFocus(filterStep(a, dir[0], dir[1], f)); return; }
  if ((k === 'Home' || k === 'End') && a && a.classList && a.classList.contains('fl-r') && a.parentNode) {
    stop();
    const rows = [...a.parentNode.children], j = k === 'Home' ? 0 : rows.length - 1, d = rows[j].dataset;
    if (d.col != null && FL.cols[+d.col] && FL.cols[+d.col].kind !== 'team') { filterSel(+d.col, j); flFocus(flRow(+d.col, j)); } else flFocus(rows[j]);
  }
});
DEFAULT_FOCUS['m-filter'] = () => flFirst() || $('fl-close');   // a controller's first press: the side's own mark

/* ---------- input: touch and the mouse, the keyboard, a controller ---------- */
let pickSwiped = -Infinity, pickSwiper = null; const pickHolds = new Map();   // when the last swipe or long press was read or let go; the press that swiped, while it is down; every press on a card or its buttons, by its finger (2 Players: both at once)
const pickHit = e => {                                       // the control a tap or a press is on: anywhere on a card bar Edit is its team (the shirt, the name, the bars)
  const t = e.target && e.target.closest ? e.target : null; if (!t) return null;
  const b = t.closest('[data-act]'); if (b) return b;
  const card = t.closest('.pk-card');
  return card && card.querySelector ? card.querySelector('[data-act="pick"]') : null;
};
function pickClick(e) {
  const b = pickHit(e); if (!b) return;
  const at = pickAt(b); if (!at) return;
  if (e.detail !== 0 && performance.now() - pickSwiped < 400) return;   // the click a swipe or a long press ends with, never a new press's own (pointerdown, below; a controller's A or a key's is never one)
  const s = at.s, wasTyped = document.activeElement === b, wasRing = focusEl === b;
  if (at.act === 'prev' || at.act === 'next') pickStep(s, at.act === 'next' ? 1 : -1);
  else if (at.act === 'sheet') { if (pickFilter(s, '', { dev:pickFilterHow(e, b), from:'sheet' })) flTapGuard(e); }
  else if (at.act === 'fav') pickFav(s);
  else if (at.act === 'edit') { const t = pickView[s].team; pick.opener = s; if (t && t.custom) openBuilder(t); }
  else if (at.act === 'pick') {
    if(pickMode==='quick' && !pickView[s].team.act && pickFilterable(pickView[s]) && !wasRing){
      if(pickFilter(s,'',{dev:pickFilterHow(e,b),from:'sheet'}))flTapGuard(e);return;
    }
    const was = pick.on;
    if (!pickSet(s) || pickOne()) return;
    const next = pickReady() ? $('t-go') : pick.on !== s || was !== pick.on ? pickEl(pick.on, 'pick') : null;   // A moves on: Your Team, the Opponent, Kick Off
    if (next) { if (wasRing) setFocus(next); if (wasTyped && next.focus) next.focus({ preventScroll:true }); }
  }
}
for (const s of [0, 1]) $('t-side' + s).addEventListener('click', pickClick);
$('compare').addEventListener('click',()=>{const show=$('s-teams').classList.toggle('compare');$('compare').textContent=show?T_('Hide Stats'):T_('Compare Stats');$('compare').setAttribute('aria-pressed',String(show));pickFit()});
$('t-go').addEventListener('click', () => { ac(); pickGo(); });
$('t-find').addEventListener('click', e => { if (pickFilter(pick.on, '', { dev:pickFilterHow(e, $('t-find')), from:'find' })) flTapGuard(e); });   // the search icon: the Filter for the side being set
$('t-back').addEventListener('click', () => {
  if (pickMode === 'two') { navOnly = null; renderJoin(); showScreen('s-join'); return; }
  if (pickMode === 'career') { renderCareerNew(); careerShow('s-career-new'); return; }
  if (pickMode === 'my') { myDone(); return; }
  goHome(pickFrom);                                          // back to the button that opened it (Quick Match, Play, a competition)
});
/* My Team's picker done with (Done, or Back): back to My Profile where it was opened from there (Change, src/profile.js), else home. */
function myDone() {
  if (pickFrom && pickFrom.id === 'pf-team' && typeof profileOpen === 'function') { profileOpen(pickFrom); return; }
  goHome(pickFrom && pickFrom.id === 'b-mypick' ? $('my-box') : $('b-my'));   // the home's own Pick Your Club: back to the tiles, on My Team's box; else Team and Settings' Team tab
}
$('t-sback').addEventListener('click', () => profileStep(profileAt('club') - 1));   // the setup's Club: Back to Difficulty, Skip to Your Look (src/profile.js)
$('t-skip').addEventListener('click', () => profileSkip());
/* A swipe across a card: left for the next team, right for the one before; down it for the next group (the owner: "Swipe down for drill
   down", "Next Group Down"), the card coming in from above with the finger, up it for the one before. A long press on Previous or Next jumps
   a country. */
const pickHoldDrop = id => { const h = pickHolds.get(id); if (h && h.timer) clearTimeout(h.timer); pickHolds.delete(id); return h; };   // each finger's own: one pressed while another held Next left that one's timer running, and it jumped a country after a tap (26 Dec 2026)
$('t-sides').addEventListener('pointerdown', e => {
  pickSwiped = -Infinity; pickSwiper = null;                // a new press is its own: a team swiped to and tapped at once is set (26 Dec 2026: within 400ms of the swipe the tap was lost)
  const b = pickHit(e), at = b && pickAt(b);
  pickHoldDrop(e.pointerId);
  if (!at) return;
  if (at.act === 'pick') pickHolds.set(e.pointerId, { id:e.pointerId, s:at.s, x:e.clientX, y:e.clientY, swipe:true });
  else if (at.act === 'prev' || at.act === 'next') {
    const d = at.act === 'next' ? 1 : -1;
    const h = { id:e.pointerId, s:at.s, fired:false, timer:0 }; pickHolds.set(e.pointerId, h);
    if (PICK_CHEV[b.dataset.act]) Object.assign(h, { x:e.clientX, y:e.clientY, swipe:true });   // a card's chevron is the card's edge: a swipe from it is the card's (a tap and a long press stay Previous's and Next's)
    h.timer = setTimeout(() => { h.fired = true; h.timer = 0; pickSwiped = performance.now(); pickCountry(at.s, d); }, PICK.hold);
  }
});
$('t-sides').addEventListener('pointermove', e => {
  const h = pickHolds.get(e.pointerId); if (!h || !h.swipe || h.fired) return;
  const dx = e.clientX - h.x, dy = e.clientY - h.y, ax = Math.abs(dx), ay = Math.abs(dy);
  const scr = $('s-teams'), scrolls = scr.scrollHeight > scr.clientHeight + 1;
  const done = () => { pickHoldDrop(h.id); pickSwiper = h.id; pickSwiped = performance.now(); };   // a swipe from a chevron: no long press after it
  if (ax >= PICK.swipe && ax > ay*PICK.ratio) { done(); pickStep(h.s, dx < 0 ? 1 : -1); }
  else if (!scrolls && ay >= PICK.swipe && ay > ax*PICK.ratio) { done(); pickGroupStep(h.s, dy > 0 ? 1 : -1, dy > 0 ? 'up' : 'down'); }
});
const pickLetGo = e => { const h = pickHoldDrop(e.pointerId); if (h) { if (h.fired) pickSwiped = performance.now(); } else if (pickSwiper === e.pointerId && e.type !== 'pointerleave') { pickSwiper = null; pickSwiped = performance.now(); } };   // a long press let go: the click it ends with is not a step as well
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) $('t-sides').addEventListener(ev, pickLetGo);
/* The keyboard, one player (2 Players' halves come through navKey): the arrows act on the side the focus is in (or the active side when
   nothing is focused), Page Up and Page Down jump a country; a letter or a digit opens the Filter with it typed, for the side the focus
   is in, else the side being set; Tab and Enter are the browser's own. */
function pickKeyDown(e) {
  if ($('s-teams').hidden || two.on || navLayer() !== $('s-teams') || (e.target && e.target.tagName === 'INPUT')) return false;
  const a = document.activeElement, at = pickAt(a), free = !a || a === document.body || a === $('s-teams');
  const k = e.key;
  if (typeof k === 'string' && k.length === 1 && /[\p{L}\p{N}]/u.test(k) && !e.ctrlKey && !e.metaKey && !e.altKey) {
    if (!pickFilter(at ? at.s : pick.on, k, { dev:'kb', from:'find' })) return false;
    if (e.preventDefault) e.preventDefault();               // the letter is in the field already: not typed twice
    return true;
  }
  const s = at ? at.s : free ? pick.on : null;
  if (s == null) return false;
  if (k === 'ArrowLeft' || k === 'ArrowRight') pickStep(s, k === 'ArrowRight' ? 1 : -1);
  else if (k === 'ArrowUp' || k === 'ArrowDown') pickGroupStep(s, k === 'ArrowDown' ? 1 : -1);
  else if (k === 'PageUp' || k === 'PageDown') pickCountry(s, k === 'PageDown' ? 1 : -1);
  else return false;
  if (e.preventDefault) e.preventDefault();
  return true;
}
document.addEventListener('keydown', pickKeyDown);
/* A controller (and 2 Players' keys): navMove, navPress and navBack ask here first on the team screen (src/input-devices.js).
   On a card the d-pad drives that side: Left and Right a team, Up and Down a group, a shoulder a country; A sets it and moves on (Your
   Team, the Opponent, then Kick Off; one side: the screen's own action). X or Y lifts the ring off the card onto that side's buttons, and
   from there it moves as on every screen, the cards passed over, so Men | Women | Minis, the group's button (the Filter), Favourite, Edit, Previous and
   Next, the primary and Back are all in reach; X or Y again puts it back on the card. B is Back, as everywhere.
   2 Players: each seat drives its own side wherever the ring is, A sets it (then Kick Off once both are), B frees it (then Back); a seat's
   X or Y lifts the ring onto his side's buttons, and that seat's d-pad and A then work the ring, until his X or Y again. */
const pickCard = el => !!el && !!el.dataset && el.dataset.act === 'pick' && !!pickAt(el);
function pickLifted(seat) {                                  // the ring is on one of the screen's buttons, not a card (2 Players: and this seat lifted it)
  if (!focusEl || pickCard(focusEl) || $('s-teams').hidden || navLayer() !== $('s-teams') || !navCands($('s-teams')).includes(focusEl)) return false;
  return !(two.on && !pickOne()) || seat === pick.lifter;
}
const pickSkip = el => pickCard(el);                         // a lifted ring passes over the cards (navMove), so it reaches the buttons above and below them
function pickNav(seat, dx, dy) {
  if ($('s-teams').hidden || (!dx && !dy)) return false;
  if (pickLifted(seat)) {
    const go = $('t-go'), back = $('t-back');
    if(pickMode==='quick' && dx && !dy && focusEl.closest?.('.pk-foot'))return false;
    if (dx && (focusEl === go || focusEl === back)) {        // the bottom row's halves: Left and Right along it, before anything above
      const o = focusEl === go ? back : go, a = focusEl.getBoundingClientRect(), b = o.getBoundingClientRect();
      if (!o.hidden && b.width && Math.abs(a.top - b.top) < 4 && (b.left - a.left)*dx > 0) { setFocus(o); return true; }
    }
    const cat = $('t-cat'), chosen = !cat.hidden && cat.querySelector && cat.querySelector('[aria-pressed="true"]'), up = chosen || (pickCatFixed() && !$('t-find').hidden ? $('t-find') : null);
    if (dy < 0 && !dx && up && focusEl.closest && focusEl.closest('.pk-head')) { setFocus(up); return true; }   // Up from either side's head: Men | Women | Minis, on the one chosen; with no switch (the profile decides the category), the search icon, the top bar's one control
    return false;                                            // the ring moves as on every screen (navMove)
  }
  let s = null;
  if (two.on && !pickOne()) s = seat === 1 ? 1 : 0;
  else { const at = focusEl && pickAt(focusEl); if (at && at.act === 'pick') s = at.s; }
  if (s == null) return false;
  if (dx) pickStep(s, dx); else pickGroupStep(s, dy);
  return true;
}
function pickPress(seat) {
  if ($('s-teams').hidden || !two.on || pickOne() || pickLifted(seat)) return false;   // a lifted ring: A presses what it is on (navPress)
  const s = seat === 1 ? 1 : 0;
  if (!pick.sides[s].set) { pick.on = s; pickSet(s); } else if (pickReady()) pickKickOff();
  return true;
}
function pickBack(seat) {
  if ($('s-teams').hidden || !two.on || pickOne()) return false;
  const s = seat === 1 ? 1 : 0;
  if (!pick.sides[s].set) return false;
  pick.sides[s].set = false; pick.on = s; renderTeams();
  return true;
}
function pickShoulder(seat, d) {                           // a shoulder button, or 2 Players' Sprint: a whole country (never under a card or the Filter)
  if ($('s-teams').hidden || navLayer() !== $('s-teams')) return false;
  const at = focusEl && pickAt(focusEl);
  const s = two.on && !pickOne() ? (seat === 1 ? 1 : 0) : at ? at.s : pick.on;
  pickCountry(s, d);
  return true;
}
/* X or Y: the ring off the card onto its side's first button (the group's, else Favourite, Previous or Next, else the primary), or back onto
   the card from wherever it is (the side it is on; from the top or the bottom row, the active side's). 2 Players: the seat's own side. */
function pickLift(seat) {
  if ($('s-teams').hidden || navLayer() !== $('s-teams')) return false;
  const pair = two.on && !pickOne(), at = focusEl && pickAt(focusEl), s = pair ? (seat === 1 ? 1 : 0) : at ? at.s : pick.on;
  if (pickLifted(seat)) { pick.lifter = null; setFocus(pair ? null : pickEl(s, 'pick')); return true; }   // 2 Players: back to driving his own side, no ring
  const el = ['sheet', 'fav', 'prev', 'next'].map(a => pickEl(s, a)).find(e => e && !e.disabled) || $('t-go');
  pick.lifter = pair ? s : null;
  setFocus(el);
  return true;
}
/* A controller's first press: the active side's card. */
DEFAULT_FOCUS['s-teams'] = () => pickEl(pick.on, 'pick') || $('t-go');
/* The lift's hint (the owner, 2026-11-11: "Keep, Show a Hint"): a small chip under the count of the side the ring is on (else the active
   side, where X or Y would take it), X: Buttons while the d-pad drives the card and X: Team while the ring is off it, so the same press reads
   as the way back. Only while a controller acted last (lastDev), so never on touch or the keyboard; one player only (2 Players is left as
   it is for now). It sits under the count between Previous and Next, so it takes no room the screen needs (styles.css, .pk-hint). The code
   names no PlayStation button, so it says X. setFocus, setDev and renderTeams keep it in step; null where it is not shown. */
function pickHintState() {
  const scr = $('s-teams');
  if (!scr || scr.hidden || lastDev !== 'pad' || two.on) return null;
  const at = focusEl && pickAt(focusEl);
  return { s:at ? at.s : pick.on, text:pickLifted(0) ? T_('X: Team') : T_('X: Buttons') };
}
function pickHint() {
  const h = pickHintState(), scr = $('s-teams');
  if (!scr || typeof scr.querySelector !== 'function') return h;
  const step = h ? scr.querySelector('#t-side' + h.s + ' .pk-step') : null;
  let chip = scr.querySelector('.pk-hint');
  for (const st of scr.querySelectorAll('.pk-step')) st.classList.toggle('hinted', st === step);
  if (!step) { if (chip) chip.remove(); return h; }
  if (!chip) { chip = document.createElement('span'); chip.className = 'chip pk-hint'; chip.innerHTML = `<span>${T_('X: Buttons')}</span><span>${T_('X: Team')}</span>`; }   // both wordings in one cell, the other unseen and unread, so the chip keeps the wider's width and nothing beside it shifts as X is pressed
  if (chip.parentNode !== step) step.appendChild(chip);
  for (const w of chip.children) { if (w.textContent === h.text) w.removeAttribute('aria-hidden'); else w.setAttribute('aria-hidden', 'true'); }
  return h;
}
$('s-teams').addEventListener('pointerdown', e => { if (!two.on && (e.pointerType === 'touch' || e.pointerType === 'pen')) setDev('touch'); }, true);   // one player: a finger on the screen is the last device, as one in play is (a mouse leaves it be; 2 Players as it was)
/* Men | Women | Minis: the sides follow to the category's own (England to England Women); one it has not got (Canada on Men) is the
   next one there, and no longer set. */
$('t-cat').innerHTML = TEAM_CATS.map(c => `<button data-cat="${c.id}">${esc(c.name)}</button>`).join('');
for (const b of $('t-cat').querySelectorAll('[data-cat]')) b.addEventListener('click', () => catPick(b.dataset.cat));
function catPick(id) {
  if (!TEAM_CATS.some(c => c.id === id)) return;
  settings.cat = id;
  save(); renderTeams();
}
const listOf = k => TEAM_LISTS.find(l => l.key === k);
function teamPool() { const k = poolKey(settings.pool); return k === IMPORT_POOL && !importLeague ? 'sur' : k; }   // My League with no league saved is Surrey
const poolTier = k => (k === IMPORT_POOL ? 2 : (listOf(k) || TEAM_LISTS[0]).tier);
function poolTeams(k) {                                   // International is the category's twelve (natList); a list that does not exist is International
  if (k === IMPORT_POOL) return importTeams();
  const l = listOf(k) || TEAM_LISTS[0];
  return l.key === 'int' ? natList(settings.cat) : listPlays(l);   // a county's own (LOCAL: Surrey's championship never has Aldershot, shown under Hampshire)
}
/* The side on show when Championship opens: My Team (the club, if the league has it or it is one you made; the country on International and
   in the World Cup), or a tour's host in turn. null where nothing is offered: Quick Match, 2 Players, My Team. */
function teamDefault() {
  if (pickMode !== 'champ') return null;
  const view = teamsView();
  if (view) return view.pick || null;
  const pool = teamPool();
  if (pool === 'int') return myNatTeam(settings.cat);
  const c = myClubTeam();
  return c && (c.custom || poolTeams(pool).includes(c)) ? c : null;   // no club (1.10): nothing offered to play as
}
/* A championship is your team and five others from the list on screen. A nation's are the rest of its six in the category's twelve,
   as Career's International stage draws them (natGroup): the Six Nations, so the Triple Crown is still there to win, or the other
   six (Men: New Zealand, South Africa, Australia, Argentina, Fiji and Japan; Women: New Zealand, Canada, the USA, Australia, South
   Africa and Fiji). Tonga and Samoa (NAT_MORE, men's and Minis) play their Pacific six with New Zealand, Australia, Fiji and Japan.
   A team you made, on International, gets five of the twelve. Men | Women | Minis names every side of it, or both
   of a match, and a nation is the category's own side (catTeam). */
const champFrom = (pool, t, cat) => (isNation(t) ? natGroup(t.id, cat) : poolTeams(pool));
/* A team committed, as a tap on its card commits it: Championship starts (a cup as that nation, or a tour to that host), My Team keeps it,
   Career takes the club; Quick Match and 2 Players set it on the active side (where that side's ladder has it). */
function pickTeam(t) {
  if (!t) return;
  if (t.legend && !storeGate('legends', () => pickTeam(t))) return;   // a Legends side is played with the Full Game (src/store.js); unlocked on any tier
  if (pickMode === 'my') { myPick(t); return; }
  if (pickMode === 'setup') { const v = pickView[0]; profileClubPick(t, v && v.team === t ? v.group : null); return; }
  if (pickMode === 'career') { const v = pickView[0]; careerClubPick(t, v && v.team === t ? v.group.list : null); return; }
  if (pickMode === 'champ') {
    const view = teamsView();
    if (view) { view.start(t); return; }                   // a World Cup as that nation, or a tour to that host (src/ui-cups.js)
    const pool = champCounty && pickView[0] && pickView[0].group.list ? pickView[0].group.list : teamPool(), cat = settings.cat, me = catTeam(t, cat);   // Other County: the county the club was picked from
    if (!me) return;
    const others = pool === IMPORT_POOL ? importOthers(t) : shuffle(champFrom(pool, t, cat).filter(o => keyOf(o) !== keyOf(t)));
    newChamp(me, others.slice(0, 5).map(o => catTeam(o, cat))); renderHub(); showScreen('s-hub'); return;
  }
  const s = pick.on, v = pickView[s]; if (!v) return;
  let gi = v.ladder.findIndex(g => g.teams.some(o => !o.act && keyOf(o) === keyOf(t)));
  if (gi < 0) return;                                       // not on this side (Canada on Men, Your Team's own side on Pick Opponent)
  if (v.gi !== gi && v.group.teams.some(o => !o.act && keyOf(o) === keyOf(t))) gi = v.gi;
  const st = pick.sides[s]; st.g = v.ladder[gi].key; st.k = keyOf(t); st.touched = true;
  renderTeams(); pickSet(s);
}

/* My Team picked on the team screen: a nation is the country, anything else the club. A club picked, the side goes on to the country (the
   club, then the country); the country picked, it stays, marked. */
function myPick(t) {
  if (isNation(t)) settings.myNat = t.id; else settings.myClub = keyOf(t);
  save();
  if (!isNation(t)) { const st = pick.sides[0], n = myNatTeam(settings.cat) || (pickCatFixed() ? myNatTeam(null) : null); if (n) { st.g = 'nat.' + n.id.toLowerCase(); st.k = n.id; } }   // on to the country: with no switch, one the category has not got too (every country is listed)
  renderTeams();
}

/* create team */
let draft = null, editing = null, codeTouched = false, delArmed = false;
let builderMade = false;                                   // its level list, swatches, abilities and listeners: made once, the first time it opens, so in the language set by then
let levelChoosing = false, levelNote = '';                 // a new team starts on the level list; the note says what a lower level took off
const spent = d => ABILITIES.reduce((a, [k]) => a + d[k] - 1, 0);
/* A level's stars, drawn: five star shapes, the lit ones over the dim, so a half star is half lit and half dim at any size. Inline, like the home's icons, so there is nothing to load. n is a whole or half star count
   (starsOfOverall, src/ratings.js). The picture carries its words for a screen reader, or quiet leaves them out where the same words are already beside it. On the levels, and beside every
   team's overall badge (ratedStars). */
const STAR_SHAPE = (i, half) => {
  const pts = []; for (let k = 0; k <= (half ? 5 : 9); k++) { const r = k % 2 ? 4.5 : 9.8, a = (-90 + (half ? -36 : 36)*k)*Math.PI/180; pts.push((10 + 20*i + r*Math.cos(a)).toFixed(1) + ' ' + (10.6 + r*Math.sin(a)).toFixed(1)); }
  return 'M' + pts.join('L') + 'Z';
};
const STAR_OFF = [0, 1, 2, 3, 4].map(i => STAR_SHAPE(i)).join('');
function starsHtml(n, quiet) {
  const whole = Math.floor(n), on = [0, 1, 2, 3, 4].filter(i => i < whole).map(i => STAR_SHAPE(i)).join('') + (n > whole ? STAR_SHAPE(whole, true) : '');
  return `<svg class="rstars" viewBox="0 0 100 20" ${quiet ? 'aria-hidden="true"' : `role="img" aria-label="${starsWords(n)}"`}><path class="off" d="${STAR_OFF}"/><path class="on" d="${on}"/></svg>`;
}
/* Setting the level sets the team's ability: a team set at four stars is a four-star team, with nothing more to do. The abilities go through cleanTeam's own cut, so what you see here is what it saves as, and any that came down are named; any points the level has left go on from what the team has now (abilitiesFor), and can be moved about. */
function builderLevel(id) {
  const l = TEAM_LEVELS.find(v => v.id === id); if (!l || !draft) return;
  const cut = cleanTeam({ ...draft, level:id }, 0), down = ABILITIES.filter(([k]) => cut[k] < draft[k]).map(([, n]) => T_(n));
  for (const [k] of ABILITIES) draft[k] = cut[k];
  const room = l.budget - spent(draft);
  if (room > 0) Object.assign(draft, abilitiesFor(draft, ABILITIES.length + l.budget));
  draft.level = id; levelChoosing = false;
  levelNote = down.length > 1 ? TN_(l.budget, '{1} has {0} point, so {2} and {3} came down.', '{1} has {0} points, so {2} and {3} came down.', T_(l.name), down.slice(0, -1).join(', '), down[down.length - 1]) : down.length ? TN_(l.budget, '{1} has {0} point, so {2} came down.', '{1} has {0} points, so {2} came down.', T_(l.name), down[0]) : room > 0 ? T_('Your points are shared out. Take one off an ability to add it to another.') : '';
  renderBuilder(); $('s-build').scrollTop = 0;
}
function buildBuilder() {
  $('bd-level-grid').innerHTML = TEAM_LEVELS.map(l => `<button class="btn lv" data-level="${l.id}"><span class="lv-name">${T_(l.name)}</span><span class="lv-sub">${starsHtml(l.stars)}<span>${TN_(l.budget, '{0} Point', '{0} Points')}</span></span></button>`).join('');
  for (const b of $('bd-level-grid').querySelectorAll('[data-level]')) b.addEventListener('click', () => builderLevel(b.dataset.level));
  $('bd-level-change').addEventListener('click', () => { levelChoosing = true; renderBuilder(); $('s-build').scrollTop = 0; });
  $('bd-level-keep').addEventListener('click', () => { levelChoosing = false; renderBuilder(); });
  const sw = id => KIT_COLOURS.map(([n, h]) => `<button class="sw" style="--k:${h}" data-c="${h}" aria-label="${T_(n)}"></button>`).join('');
  for (const [id, key] of [['bd-kit', 'kit'], ['bd-trim', 'trim']]) {
    $(id).innerHTML = sw();
    for (const b of $(id).querySelectorAll('.sw')) b.addEventListener('click', () => { draft[key] = b.dataset.c; renderBuilder(); });
  }
  $('bd-abs').insertAdjacentHTML('beforeend', ABILITIES.map(([k, l]) => `
    <div class="ab"><span class="lbl">${T_(l)}</span>
      <button class="step" data-ab="${k}" data-d="-1" aria-label="${T_('Less {0}', T_(l))}">−</button>
      <span id="bd-p-${k}"></span>
      <button class="step" data-ab="${k}" data-d="1" aria-label="${T_('More {0}', T_(l))}">+</button>
    </div>`).join(''));
  for (const b of $('bd-abs').querySelectorAll('.step')) b.addEventListener('click', () => {
    const k = b.dataset.ab, d = +b.dataset.d;
    if (d > 0 && (draft[k] >= 5 || spent(draft) >= teamBudget(draft))) return;
    if (d < 0 && draft[k] <= 1) return;
    draft[k] += d; renderBuilder();
  });
  // Design (1.8): seven shirts in the draft's own colours, the chosen one named on the label's line; Third Colour under Trim, None first.
  // KITS off offers Plain and Hoops alone, as 1.7's Pattern did, and no Third Colour (src/kit-design.js)
  $('bd-design').innerHTML = KIT_DESIGNS.map(d => `<button data-design="${d}" aria-label="${T_(KIT_DESIGN_NAMES[d])}"></button>`).join('');
  for (const b of $('bd-design').children) b.addEventListener('click', () => { draft.design = b.dataset.design; draft.hoops = draft.design === 'hoops'; renderBuilder(); });
  $('bd-third').innerHTML = `<button class="sw none" data-c="">${T_('None##third colour')}</button>` + sw();   // named by what it says, so a voice can tap it; the row's label names the group
  for (const b of $('bd-third').querySelectorAll('.sw')) b.addEventListener('click', () => { if (b.dataset.c) draft.third = b.dataset.c; else delete draft.third; renderBuilder(); });
  $('bd-name').addEventListener('input', () => {
    draft.name = $('bd-name').value; builderNote('');
    if (!codeTouched) $('bd-code').value = autoCode(draft.name.trim() || 'My Team', editing && editing.key);
    renderBuilder();
  });
  $('bd-code').addEventListener('input', () => {
    codeTouched = true; builderNote('');
    const v = $('bd-code').value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
    if ($('bd-code').value !== v) $('bd-code').value = v;
  });
  for (const id of ['bd-name', 'bd-code']) $(id).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  $('bd-save').addEventListener('click', () => {
    if (!builderNamesOk()) return;                          // a name or short name the check turns away stays on the screen, with why (src/names.js)
    const t = { ...draft, name:$('bd-name').value, id:codeFor($('bd-code').value, $('bd-name').value) };
    if (editing) {
      const i = custom.findIndex(c => c.key === editing.key);
      custom[i] = cleanTeam({ ...t, key:editing.key }, i);
      twoSel.teams = twoSel.teams.map(o => (o && keyOf(o) === editing.key ? custom[i] : o));   // a Rematch plays it as it now is
    } else {
      const made = cleanTeam({ ...t, key:'my' + Date.now().toString(36) }, custom.length);
      custom.push(made);
      pickMade(made);                                        // on the side that asked: played as, made while picking Your Team
      if (pickMode === 'my') settings.myClub = made.key;     // made on My Team: it is the club (saved just below)
    }
    save(); renderTeams(); showScreen('s-teams');
  });
  $('bd-back').addEventListener('click', () => { renderTeams(); showScreen('s-teams'); });
  $('bd-del').addEventListener('click', () => {
    if (!delArmed) { delArmed = true; confirmArm(); $('bd-del').textContent = T_('Confirm Delete'); return; }
    if (confirmSoon()) return;
    custom = custom.filter(c => c.key !== editing.key);
    twoSel.teams = twoSel.teams.map(o => (o && keyOf(o) === editing.key ? null : o));   // a side showing it moves on as the screen is drawn (pickResolve)
    save(); renderTeams(); showScreen('s-teams');
  });
}
function openBuilder(t) {
  if (!storeGate('create', () => openBuilder(t))) return;   // Create Team is in the Full Game (src/store.js)
  if (!builderMade) { builderMade = true; buildBuilder(); }
  editing = t;
  draft = t ? { ...t } : { name:'', kit:'#2050b0', trim:'#f2efe6', ...Object.fromEntries(ABILITIES.map(([k]) => [k, 1])) };
  if (t && Array.isArray(t.names)) draft.names = t.names.map(e => e && { ...e });   // its own copy, so Back to Teams leaves the saved names as they were
  builderNote('');
  codeTouched = !!t;
  $('bd-name').value = draft.name;
  $('bd-code').value = t ? t.id : autoCode('My Team');
  $('bd-eyebrow').textContent = t ? T_('Edit Team') : T_('Create Team');
  delArmed = false; $('bd-del').textContent = T_('Delete Team');
  levelChoosing = !t; levelNote = '';                        // a new team starts by choosing its level; a saved one opens as it is, with no level if it was made before them
  renderBuilder(); showScreen('s-build'); $('s-build').scrollTop = 0;
}
function renderBuilder() {
  $('bd-title').textContent = draft.name.trim() || T_('My Team');
  const named = squadCount(draft.names);
  $('bd-squad-n').textContent = named ? T_('{0} of {1} Named', named, SQUAD_SIZE) : T_('No Names Yet');
  const dsg = kitDesignOf(draft);
  $('bd-jersey').innerHTML = jersey(dsg === 'plain' ? { ...draft, third:undefined } : draft);   // Plain keeps no third (kitClean), so a third left from another design shows no edge
  if (draft.third && (draft.third === draft.kit || draft.third === draft.trim)) delete draft.third;   // a third colour is never the shirt's or the trim's: changing either onto it clears it
  let shown = 0;
  for (const b of $('bd-design').children) {
    const d = b.dataset.design; b.setAttribute('aria-pressed', String(d === dsg));
    b.hidden = !(KITS.on || d === 'plain' || d === 'hoops'); shown += !b.hidden;   // KITS off: Plain and Hoops alone, as 1.7's Pattern
    b.innerHTML = jersey({ kit:draft.kit, trim:draft.trim, third:d === 'plain' ? undefined : draft.third, design:d, hoops:d === 'hoops' });
  }
  $('bd-design').style.setProperty('--n', shown);           // the strip in as many equal places as it shows: seven, or two halves with KITS off
  $('bd-dname').textContent = T_(KIT_DESIGN_NAMES[dsg]);
  $('bd-third-f').hidden = !KITS.on || dsg === 'plain';     // Plain takes no third colour
  let gone = 0;
  for (const b of $('bd-third').querySelectorAll('.sw')) {
    const c = b.dataset.c, out = !!c && (c === draft.kit || c === draft.trim); b.hidden = out; gone += out;
    b.setAttribute('aria-pressed', String(c ? c === draft.third : !draft.third));
  }
  for (const b of $('bd-third').querySelectorAll('.none')) b.classList.toggle('two', gone === 2);   // None takes two places when both are left out: two full rows of six, as Shirt and Trim
  for (const [id, key] of [['bd-kit', 'kit'], ['bd-trim', 'trim']])
    for (const b of $(id).querySelectorAll('.sw')) b.setAttribute('aria-pressed', String(b.dataset.c === draft[key]));
  const lv = teamLevelOf(draft), left = teamBudget(draft) - spent(draft);
  $('bd-levels').hidden = !levelChoosing; $('bd-form').hidden = levelChoosing; $('bd-save').hidden = levelChoosing;
  const keep = levelChoosing && !!(lv || editing), del = !levelChoosing && !!editing;   // the row under the screen: Keep This Level or Delete Team beside Back, so the level list fits a phone sideways
  $('bd-level-keep').hidden = !keep; $('bd-del').hidden = !del; $('bd-row').classList.toggle('one', !keep && !del);
  for (const b of $('bd-level-grid').querySelectorAll('[data-level]')) b.setAttribute('aria-pressed', String(!!lv && b.dataset.level === lv.id));
  $('bd-level-name').textContent = lv ? `${T_(lv.name)} · ${starsWords(lv.stars)}` : `${T_('No Level Set')} · ${T_('{0} Points', BUDGET)}`;
  $('bd-level-stars').innerHTML = lv ? starsHtml(lv.stars, true) : '';
  const note = lv && left > 0 ? TN_(left, 'Spend {0} more point to reach {1}.', 'Spend {0} more points to reach {1}.', starsWords(lv.stars)) : levelNote;   // points taken off and not put back: why the shirt reads under the level
  $('bd-level-note').textContent = note; $('bd-level-note').hidden = !note;
  $('bd-left').textContent = T_('Points Left {0}', left); $('bd-left').classList.toggle('spent', left === 0);
  for (const [k] of ABILITIES) {
    $('bd-p-' + k).innerHTML = pips(draft[k]);
    for (const b of $('bd-abs').querySelectorAll(`.step[data-ab="${k}"]`)) b.disabled = +b.dataset.d > 0 ? draft[k] >= 5 || left <= 0 : draft[k] <= 1;
  }
}

/* Create Team's name check (src/names.js): the team's name and short name, as Save Team is pressed. The note says why and the field
   takes the focus; nothing is saved until both pass. A short name filled in for you never needs it (autoCode skips one the check turns away). */
function builderNote(text) { $('bd-name-note').textContent = text; $('bd-name-note').hidden = !text; }
function builderNamesOk() {
  const bad = !nameOk($('bd-name').value) ? $('bd-name') : !nameOk($('bd-code').value, 'code') ? $('bd-code') : null;
  if (!bad) return true;
  builderNote(T_(NAME_SAY));
  if (bad.focus) bad.focus();
  return false;
}

/* Name Your Squad (1.11, the owner, 2026-12-11; src/names.js): a card over Create Team, one shirt at a time so it fits a phone sideways
   with its keyboard up. The seven shirts in the team's own kit along the top, the shirt's number and role, then Surname and Nickname.
   What is typed goes into the draft as it is typed, so Save Team keeps it and Back to Teams throws it away with the rest. A name the
   check turns away is never kept: the note says so, and the card stays on that shirt until it is changed or cleared. Done (or Back,
   Escape, a controller's B) closes the card alone, never Create Team. */
let squadAt = 0;
const squadOpenNow = () => !$('m-squad').hidden;
function squadNames() { if (!Array.isArray(draft.names)) draft.names = Array(SQUAD_SIZE).fill(null); return draft.names; }
function squadOpen() {
  if (!draft) return;
  const names = Array.isArray(draft.names) ? draft.names : [];
  squadAt = Math.max(0, Array.from({ length:SQUAD_SIZE }, (_, i) => names[i]).findIndex(e => !e));
  $('sq-title').textContent = draft.name.trim() || T_('My Team');
  $('m-squad').hidden = false;
  squadShow(true);
}
function squadShow(focus) {
  const e = (Array.isArray(draft.names) && draft.names[squadAt]) || {};
  $('sq-s').value = e.s || ''; $('sq-k').value = e.k || '';
  squadNote('');
  squadRender();
  setFocus(null);
  if (focus && lastDev !== 'pad' && fieldMayFocus() && $('sq-s').focus) $('sq-s').focus();   // on a phone no keyboard springs up until a field is tapped
}
function squadRender() {
  const names = Array.isArray(draft.names) ? draft.names : [];
  $('sq-shirts').innerHTML = Array.from({ length:SQUAD_SIZE }, (_, i) => {
    const e = names[i], who = e ? e.k || e.s : '';
    return `<button class="sq-shirt${e ? ' named' : ''}" data-n="${i}" aria-pressed="${i === squadAt}" aria-label="${T_('No. {0}##shirt', i + 1)}, ${T_(SQUAD_ROLES[i])}${who ? ', ' + esc(who) : ''}">${jersey(draft)}<b>${i + 1}</b></button>`;
  }).join('');
  for (const b of $('sq-shirts').querySelectorAll('[data-n]')) b.addEventListener('click', () => squadGo(+b.dataset.n));
  $('sq-role').textContent = `${T_('No. {0}##shirt', squadAt + 1)} · ${T_(SQUAD_ROLES[squadAt])}`;
  $('sq-next').textContent = squadAt === SQUAD_SIZE - 1 ? T_('First Shirt') : T_('Next Shirt');
}
function squadNote(text) { $('sq-note').textContent = text; $('sq-note').hidden = !text; }
/* What is typed for this shirt, kept if the check lets it be: true when the card may move on. */
function squadKeep() {
  const s = $('sq-s').value, k = $('sq-k').value, bad = !nameOk(s) ? $('sq-s') : !nameOk(k) ? $('sq-k') : null;
  if (bad) { squadNote(T_(NAME_SAY)); return false; }
  squadNames()[squadAt] = squadEntry({ s, k });
  if (!draft.names.some(Boolean)) delete draft.names;      // none named: no field, as a team never named
  squadNote('');
  return true;
}
function squadGo(i) {
  if (!squadKeep()) { const f = !nameOk($('sq-s').value) ? $('sq-s') : $('sq-k'); if (f.focus) f.focus(); return; }
  squadAt = (i + SQUAD_SIZE) % SQUAD_SIZE;
  squadShow(document.activeElement === $('sq-s') || document.activeElement === $('sq-k'));
}
function squadClose() {
  if (!squadKeep()) { const f = !nameOk($('sq-s').value) ? $('sq-s') : $('sq-k'); if (f.focus) f.focus(); return; }
  $('m-squad').hidden = true; $('m-squad').classList.remove('kb');
  setFocus(null);
  renderBuilder();
  if (lastDev !== 'pad' && $('bd-squad').focus) $('bd-squad').focus();
}
/* The phone's keyboard: while a field has the focus the card takes what the keyboard leaves (visualViewport), the shirts and the note
   about the device set aside, so the field, the role and Next Shirt stay in view (as the Filter does, pickFilterKb). */
function squadKb() {
  const vv = window.visualViewport, h = vv ? vv.height : 0, f = document.activeElement;
  const on = squadOpenNow() && !!vv && (f === $('sq-s') || f === $('sq-k')) && h > 0 && h < innerHeight - 40;
  $('m-squad').classList.toggle('kb', on);
  if (on && $('m-squad').style && $('m-squad').style.setProperty) { $('m-squad').style.setProperty('--vvh', Math.round(h) + 'px'); $('m-squad').style.setProperty('--vvt', Math.round(vv.offsetTop || 0) + 'px'); }
}
$('m-squad').hidden = true;                                 // shut until Name Your Squad opens it (the test harness's stand-in elements start open)
$('bd-squad').addEventListener('click', squadOpen);
$('sq-next').addEventListener('click', () => squadGo(squadAt + 1));
$('sq-done').addEventListener('click', squadClose);
for (const id of ['sq-s', 'sq-k']) {
  $(id).addEventListener('input', () => { if (!$('sq-note').hidden) squadNote(''); });
  $(id).addEventListener('focus', squadKb);
  $(id).addEventListener('blur', () => setTimeout(squadKb, 0));
}
$('sq-s').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if ($('sq-k').focus) $('sq-k').focus(); } });
$('sq-k').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (squadAt === SQUAD_SIZE - 1) squadClose(); else squadGo(squadAt + 1); } });
if (typeof window !== 'undefined' && window.visualViewport && window.visualViewport.addEventListener) { window.visualViewport.addEventListener('resize', squadKb); window.visualViewport.addEventListener('scroll', squadKb); }
DEFAULT_FOCUS['m-squad'] = () => $('sq-next');

/* hub */
/* Saved progression uses counted scores for every fixture; detailed counters belong only to played matches. */
function seasonRecord(s) {
  return T_('{0} W · {1} D · {2} L##won, drawn, lost', s.won, s.drawn, s.lost);
}
function recordedStatsHtml(s, label = K_('Recorded Match Stats')) {
  const pair = (v, made = 'made') => v[made] + '/' + v.att;
  const row = (label, value) => `<tr><th scope="row">${label}</th><td>${value}</td></tr>`;
  return `<table class="saved-stats"><caption>${T_(label)} · ${T_('your team')}</caption><tbody>${
    row(T_('Conversions'), pair(s.conv)) + row(T_('Penalty Goals'), pair(s.pen)) + row(T_('Drop Goals'), pair(s.dg))
    + row(T_('Tackles'), pair(s.tk)) + row(T_('Duels'), pair(s.duelN, 'won')) + row(T_('Metres Made'), Math.round(s.gain))
  }</tbody></table><p class="stat-note">${T_('Made / attempted; duels won / attempted. Metres Made is ground gained with the ball.')}</p>`;
}
/* The Trophy Cabinet: league seasons and, beside them, finished cups (src/ui-cups.js), each marked in its kind's metal (TROPHY_METAL,
   src/cups.js: gold or silver) with its kind's name, and a trophy in its kind's shape (TROPHY_SHAPE, by data-kind); the tally counts each kind won, a cup's only once one is kept. A trophy is drawn
   only for silverware held (data-won): an entry won (a title or a Grand Slam, a cup or a tour's series) and a count above 0. An entry
   not won keeps a dot in its kind's metal, and a count of 0 no mark at all. An entry without a kind is a league season. */
function renderCabinet(id) {
  const history = champHistory.slice().reverse();
  const totals = savedHonours();
  const tally = [['league', totals.champions, n => TN_(n, '{0} Title', '{0} Titles')], ['league', totals.grandSlams, n => TN_(n, '{0} Grand Slam', '{0} Grand Slams')], ['triple', totals.tripleCrowns, n => TN_(n, '{0} Triple Crown', '{0} Triple Crowns')],
    ...[['euro', n => TN_(n, '{0} European Cup', '{0} European Cups')], ['world', n => TN_(n, '{0} World Cup', '{0} World Cups')], ['tour', n => TN_(n, '{0} Tour', '{0} Tours')]].map(([k, say]) => [k, totals[k] || 0, say]).filter(t => t[1] > 0)];
  const metal = k => (typeof trophyMetal === 'function' ? trophyMetal(k) : 'silver');   // a build without the cups: every entry is a League
  const won = on => (on ? ' data-won' : '');
  const kindTag = (k, on) => `<span class="cup-kind" data-kind="${k}" data-metal="${metal(k)}"${won(on)}>${T_({ league:K_('League'), euro:K_('European Cup'), world:K_('World Cup'), tour:K_('Home Nations Tour'), county:K_('County Cup') }[k])}</span>`;
  $(id).innerHTML = (typeof lockerFanCabinet === 'function' ? lockerFanCabinet() : '')   // Super Fan trophies first, their own kind, never in the tally (src/ui-locker.js)
    + (history.length ? `<p class="cabinet-tally">${tally.map(([k, n, say]) => `<span class="ck" data-kind="${k}" data-metal="${metal(k)}"${won(n > 0)}>${say(n)}</span>`).join(' · ')}</p>` + history.map((c, i) => {
      if (c.kind && c.kind !== 'league') return cupEntryHtml(c, i, kindTag(c.kind, cupWinner(c.cup) === c.cup.user));
      const rows = standings(c), place = rows.findIndex(r => r.i === c.user) + 1, s = seasonSummary(c);
      const awards = honours(c, rows).filter(h => h[1] === c.user).map(h => h[0]);
      return `<article class="season-entry"><p class="eyebrow">${kindTag('league', awards.includes('Champions') || awards.includes('Grand Slam'))}${i === 0 ? T_('Most Recent') : T_('Earlier Season')}</p><h3>${esc(sideName(c.teams[c.user]))} · ${ordinal(place)}</h3><p>${s.played ? seasonRecord(s) : T_('No matches played')}</p><p>${T_('Points {0} for / {1} against', s.pointsFor, s.pointsAgainst)} · ${T_('Tries {0} for / {1} against', s.triesFor, s.triesAgainst)}</p><p class="season-awards">${awards.length ? awards.map(h => T_(h)).join(' · ') : T_('No honours')}</p></article>`;
    }).join('') : `<p class="stat-note">${T_('None yet.##trophies')}</p>`);
}
function renderSeasonSummary(c) {
  const s = seasonSummary(c);
  $('hub-summary').innerHTML = `<p class="eyebrow">${T_('Your Season')} · ${T_('{0} of 5 Played', s.played)}</p><p class="season-record">${s.played ? seasonRecord(s) : T_('No matches played')}</p><p>${T_('Points {0} for / {1} against', s.pointsFor, s.pointsAgainst)} · ${T_('Tries {0} for / {1} against', s.triesFor, s.triesAgainst)}</p>`
    + (s.detailedMatches ? `<details class="season-details"><summary>${T_('Recorded Season Stats')} · ${TN_(s.detailedMatches, '{0} Match', '{0} Matches')}</summary>${recordedStatsHtml(s.stats, K_('Recorded Season Totals'))}<p class="stat-note">${s.legacyMatches ? TN_(s.detailedMatches, 'Totals cover {0} recorded match; older matches have scores and tries only.', 'Totals cover {0} recorded matches; older matches have scores and tries only.') : TN_(s.detailedMatches, 'Totals cover {0} recorded match.', 'Totals cover {0} recorded matches.')}</p></details>` : `<p class="stat-note">${c.round >= 5 ? T_('This season has scores and tries only.') : T_('Detailed stats appear here after your next played match.')}</p>`);
}
function renderHub() {
  const c = champ; if (!c) return;
  archiveChampionship(c);
  renderSeasonSummary(c); renderCabinet('hub-history');
  const done = c.round >= 5;
  const T = c.teams;
  const rows = standings(c);
  const title = chaseTitle(c, rows);
  $('hub-eyebrow').textContent = T_('Championship') + ' · ' + sideName(T[c.user]);
  $('hub-title').textContent = T_(title);
  const prize = title === 'Grand Slam' || title === 'Champions' || title === 'Triple Crown';
  $('hub-title').classList.toggle('gold', done && (title === 'Grand Slam' || title === 'Champions'));
  $('hub-chase').textContent = chaseLine(c, rows);
  $('hub-chase').classList.toggle('payoff', (done && prize) || (!done && c.round > 0 && chaseFacts(c, rows).clinched));
  if (!done) {
    const { pair } = userFixture(c);
    const [h, a] = pair;
    const stake = fixtureStake(c, rows);
    const mates = c.fixtures[c.round].filter(p => p !== pair).map(p => T_('{0} v {1}', esc(sideName(T[p[0]])), esc(sideName(T[p[1]]))));
    const later = [];
    for (let r = c.round + 1; r < 5; r++) {
      const p = c.fixtures[r].find(x => x[0] === c.user || x[1] === c.user);
      later.push(T_('Round {0}', r + 1) + ' · ' + esc(sideName(T[p[0] === c.user ? p[1] : p[0]])));
    }
    const foe = T[h === c.user ? a : h];
    $('hub-next').innerHTML = `
      <div class="stack">
        <div class="fixture">
          <span class="fx-team">${jersey(T[h])}${realHub(T[h])}</span>
          <span class="fx-v">${T_('V##fixture')}</span>
          <span class="fx-team r">${realHub(T[a])}${jersey(T[a])}</span>
          ${stake ? `<p class="stake">${stake}</p>` : ''}
        </div>
        ${outmatched(T[c.user], foe) ? `<p class="eyebrow">${T_('Stronger Side')}</p>` : ''}
        <button class="btn primary" id="hub-play">${T_('Play Match')}</button>
        ${mates.length || later.length ? `<div class="path">
          ${mates.length ? `<p class="eyebrow">${T_('Also This Round')}</p><p class="ln">${mates.join(' · ')}</p>` : ''}
          ${later.length ? `<p class="eyebrow">${T_('Still to Come')}</p><p class="ln">${later.join(' · ')}</p>` : ''}
        </div>` : ''}
      </div>`;
    $('hub-play').addEventListener('click', () => { const { opp } = userFixture(champ); startMatch(champ.teams[champ.user], champ.teams[opp], true); });
    $('hub-hon').hidden = true;
  } else {
    if (typeof cupEuroHub === 'function' && cupEuroHub(c, rows)) { /* won a European league: Play European Cup or Not Now (src/ui-cups.js) */ }
    else {
      $('hub-next').innerHTML = `<button class="btn primary" id="hub-new">${T_('New Competition')}</button>`;
      $('hub-new').addEventListener('click', () => { archiveChampionship(champ); champ = null; save(); homeShow('champ'); });   // the competitions are on the home
    }
    $('hub-hon').innerHTML = honours(c, rows).map(([t, i, gold]) => `<div class="hon${gold ? ' gold' : ''}"><span class="eyebrow">${T_(t)}</span><b>${esc(sideName(T[i]))}</b></div>`).join('');
    $('hub-hon').hidden = false;
  }
  $('hub-table').innerHTML = rows.map((r, n) => `
    <tr class="${r.i === c.user ? 'me' : ''}">
      <td class="rk">${c.round ? n + 1 : '–'}</td>
      <td class="t"><span class="chip" style="--k:${HEX.test(T[r.i].kit) ? T[r.i].kit : '#888888'}"></span>${esc(sideName(T[r.i]))}</td>
      <td>${r.P}</td><td>${r.W}</td><td>${r.D}</td><td>${r.L}</td><td>${r.PD > 0 ? '+' : ''}${r.PD}</td><td>${r.BP}</td><td class="pts">${r.Pts}</td>
    </tr>`).join('');
  // a round is a stop for a controller's ring, or its Recorded Match Stats is where there is one: with the whole list a stop, the ring went through it past every one of them (the review of 26 Dec 2026)
  $('hub-results').innerHTML = c.results.map((rd, k) => ({ rd, k })).reverse().map(({ rd, k }) => `
    <div class="rd"${rd.some(r => r.stats && (r.h === c.user || r.a === c.user)) ? '' : ` data-scroll tabindex="0" role="group" aria-label="${T_('Round {0}', k + 1)}"`}><p class="eyebrow">${T_('Round {0}', k+1)}</p>
      ${rd.map(r => { const mine = r.h === c.user || r.a === c.user; return `<div class="result-entry"><div class="res${mine ? ' me' : ''}"><span class="h">${esc(sideName(T[r.h]))}</span><span class="sc">${r.hs} – ${r.as}</span><span>${esc(sideName(T[r.a]))}</span></div>${mine && r.stats ? `<details class="match-details"><summary>${T_('Recorded Match Stats')}</summary>${recordedStatsHtml(r.stats)}</details>` : ''}</div>`; }).join('')}
    </div>`).join('');
}
$('hub-back').addEventListener('click', goHome);


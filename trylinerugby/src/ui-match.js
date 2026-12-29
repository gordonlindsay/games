/* =========================================================
   UI
   ========================================================= */
let mode = 'menu';           // 'menu' | 'match'
let pickMode = 'champ', quickPick = null;   // quickPick: Quick Match's Player 1 side, once he has picked it (nothing is picked for him)
let bannerTimer = 0, coachLast = null, coachUntil = 0;   // coachUntil: wall-clock ms until another coach line may speak (one at a time)
const playing = () => mode === 'match' && M && !M.demo;

function showScreen(id) {
  if (typeof offlineScreen === 'function') offlineScreen(id);
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  if (typeof pickFilterShut === 'function') pickFilterShut();   // the team screen's Filter never outlives it (src/ui-menus.js)
  if (typeof hcTalkShut === 'function') hcTalkShut();       // nor a team talk what it was over (src/ui-coach-talk.js)
  if (typeof hcIvShut === 'function') hcIvShut();           // nor an interview the result it is about (src/ui-coach-interview.js)
  if (typeof clubBigShut === 'function') clubBigShut();     // nor a big game's card the Club page (src/ui-club-news.js)
  setFocus(null);
  if (id === 's-teams') fitNames();
  if (id === 's-cup' && typeof cupFit === 'function') cupFit($('s-cup'));   // the cup hub's long names, once it has a size (src/ui-cups.js)
  if (id !== 's-home') { const a = document.activeElement; if (a && typeof a.blur === 'function') a.blur(); }   // a focused menu button must not fire on Enter once it is hidden
  if (typeof mnDraw === 'function') { mnShut(false); mnDraw(id); }   // Manage's bar and page row (src/ui-manage-nav.js)
  if (typeof phUp === 'function') phUp(id);              // its hint, the first time (src/page-help.js)
  if (id && typeof tapUp === 'function') tapUp(document.getElementById(id));   // just up, even if it was up already (the setup's next step): the tap that brought it presses nothing on it (src/career-life.js)
}
function clearBanner() { clearTimeout(bannerTimer); const el = document.getElementById('banner'); if (el) el.innerHTML = ''; }
function say(text, size, team, grade, low, who) {   // who: the named man's name under the word (Name Your Squad, src/names.js), or nothing
  if (!M || M.demo || M.headless) return;
  if (text === 'Line Break' || grade === 'Line Break') matchdayEvent('break');
  if (text === 'On Fire' && team != null && !who) who = M.nat[team].id;   // whose, by the scorebug's own code: the word is the same yellow for both sides
  sayNote(text, size, team);                                // On Fire waits for this one if it was lit in this step (src/calls.js)
  const el = $('banner');
  const k = team != null ? bannerInk(text, team) : 'var(--flood)';   // Intercepted and Turnover lightened where the side's colour would not show on the plate (src/calls.js)
  el.innerHTML = '';
  el.classList.toggle('cut', !!M.cut);
  el.classList.toggle('lo', !!low);                       // a goal verdict sits under the crossbar while the ball is up at the posts
  const m = document.createElement('div');
  m.className = 'msg' + (size ? ' ' + size : '');
  m.style.setProperty('--k', k);
  if (grade) { const g = document.createElement('span'); g.className = 'grade'; g.textContent = T_(grade); m.appendChild(g); }
  m.appendChild(document.createTextNode(T_(text)));
  if (who) { const sr = document.createElement('span'), n = document.createElement('span'); sr.className = 'sr'; sr.textContent = ': '; n.className = 'who'; n.textContent = who; m.appendChild(sr); m.appendChild(n); }   // read out as "Try: Smith", seen as TRY over SMITH
  el.appendChild(m);
  if (langCode !== 'en' && size !== 'coach') m.style.whiteSpace = 'nowrap';   // another language's banner on one line, as the English always is, then smaller to fit
  langFit(m, 18, () => { const o = el.getBoundingClientRect(), x = o.left + (el.clientWidth - m.offsetWidth)/2, r = { left:x, right:x + m.offsetWidth, top:o.top + m.offsetTop, bottom:o.top + m.offsetTop + m.offsetHeight, width:m.offsetWidth }; return m.offsetWidth <= el.clientWidth - 32 && r.bottom <= innerHeight - 4 && !['btnA', 'btnB', 'btnM', 'stick'].some(id => { const c = $(id); return c && !c.hidden && langMeet(r, c.getBoundingClientRect()); }); });   /* measured as laid out, not as the pop animation has it scaled */   // a long word in another language: smaller, inside the screen and clear of the controls (src/lang.js)
  if (langCode === 'en' && /^big/.test(size || '')) {      // the big letters stay on one line too: Golden Try broke in two on a small phone and TRY ran off the bottom
    m.style.whiteSpace = 'nowrap'; const room = el.clientWidth - 32, w = m.offsetWidth; if (w > room && room > 0) m.style.fontSize = Math.floor(parseFloat(getComputedStyle(m).fontSize)*room/w) + 'px';
  }
  clearTimeout(bannerTimer);
  const ms = size === 'big' ? 1700 : size === 'coach' ? 1600 : size === 'small' ? 900 : 1300;
  bannerTimer = setTimeout(() => { el.innerHTML = ''; }, size === 'coach' ? ms : ms/matchPace());   // a banner lasts as long against the play as it always did. A coach line is for reading, and stays in real time with coachUntil
}

function actFit(btn, w) {   // another language's word inside its round button: on two lines if it has a space, then smaller (src/lang.js). Once a word, and only when shown: the buttons are hidden when their words change at a kick-off
  if (langCode === 'en' || btn.hidden || btn.langFit === w.textContent || !w.getClientRects().length) return;
  btn.langFit = w.textContent;
  const k = getComputedStyle(btn), inner = btn.clientWidth - parseFloat(k.paddingLeft) - parseFloat(k.paddingRight) - 2;
  w.style.fontSize = '';
  if (/ /.test(w.textContent) && w.offsetWidth > inner) btn.classList.add('two');
  langFit(w, 11, () => w.offsetWidth <= inner && w.scrollWidth <= w.offsetWidth + 0.5 && w.offsetHeight <= btn.clientHeight - 14);
}
function startDemo() {   // a men's match: every side but the women's-only nations (Canada and the USA), in the order the demo always drew from
  matchdayEnd(); r3Rest();                                  // a Skill Game's 3D goes as a match's does
  soundQuiet();                                            // every way out of a match or a drill comes through here
  const men = natList('men'), all = ALL_TEAMS.filter(t => !isNation(t) || men.includes(t)), a = Math.floor(rnd()*all.length); let b = Math.floor(rnd()*(all.length-1)); if (b >= a) b++;
  newMatch(all[a], all[b], { halfLen:1e9, diff:1, auto:true, demo:true });
  mode = 'menu';
  $('hud').hidden = true; $('controls').hidden = true; $('b-pause').hidden = true;
  for (const m of document.querySelectorAll('.modal')) m.hidden = true;
}
function lockLandscape() {
  if (typeof nativeOn === 'function' && nativeOn()) return;   // the Try Line app is landscape with no bars from the start (native.js); its web views have no fullscreen to ask for
  if (!window.matchMedia('(pointer: coarse)').matches) return;
  try {
    const el = document.documentElement;
    const fs = el.requestFullscreen ? el.requestFullscreen({ navigationUI:'hide' }) : null;
    const lock = () => { try { const p = screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape'); if (p && p.catch) p.catch(() => {}); } catch (e) { /* unsupported */ } };
    if (fs && fs.then) fs.then(lock, () => {}); else lock();
  } catch (e) { /* unsupported */ }
}
function startMatch(u, c, isChamp, o) {
  if (!sidesMeet(teamOf(u), teamOf(c))) return false;        // the team screen never offers this; men's never plays women's
  lockLandscape();
  ac();
  for (const P of PADS.values()) P.used = false;             // a pad unplugged mid-match pauses only if it was used in that match
  const pair = !!(o && o.two);                               // two player: both sides human, each at the level they picked; the seats model routes the keyboard halves and the pads
  setTwo(pair);
  const ease = !pair && settings.diff === 1 && settings.played < EARLY.games;   // counted as the match starts, so quitting does not play the kinder game again
  if (!pair) { settings.played = Math.min(99, settings.played + 1); save(); }
  u = realSide(teamOf(u)); c = realSide(teamOf(c));          // this week's Form (src/results.js): a copy of a boosted side for this match only, the side itself otherwise
  newMatch(u, c, { adaptive:true, cpuPlan:'team', halfLen:HALF_SECONDS[settings.half], diff:settings.diff, champ:isChamp, cup:o && o.cup, cupKO:o && o.cupKO, duels:'live', early:ease, international:!pair && settings.diff === 2 && settings.international, arcade:true, kids:!pair && kidsLevel() && !(o && o.easy), kidsR:settings.kidsR,   // the switch is gone: a match you play always has duels; Kids is one player's, at the child's own rating
    humans:pair ? [true, true] : null, levels:pair ? (o.levels || [settings.diff, settings.diff]) : null });
  M.you = !pair && typeof profileYou === 'function' ? profileYou() : null;   // your profile's look on one man of your side, the fly-half (src/profile.js): drawing only, made after the match so nothing in it moves
  if (!pair && (M.champ || M.cup) && settings.last !== 'champ') { settings.last = 'champ'; save(); }   // the home's Continue picks up the one played last (ui-menus.js); a career's own cup match is the career's (careerArm)
  mode = 'match';
  showScreen(null);
  $('hud').hidden = false; $('controls').hidden = pair; $('b-pause').hidden = false;   // two player: the stick and the buttons are seat 0's touch controls, and nobody is touching; each player's marks are drawn on the pitch
  $('h-t0').hidden = $('h-t1').hidden = !pair;             // the seat tags either side of the scorebug
  $('h-n0').textContent = M.nat[0].id; $('h-n1').textContent = M.nat[1].id;
  $('h-k0').style.setProperty('--k', showCol(0)); $('h-k1').style.setProperty('--k', showCol(1));
  lastHud = ''; restStick();
  lastStat = null; lastCap = false; $('h-stat').hidden = $('h-cap').hidden = true;
  matchdayBegin();
  return true;
}
function exitMatch() {
  if (practice) { practiceLeave(); return; }
  const wasChamp = M && M.champ, wasCareer = M && M.career, wasCup = M && M.cup, wasHc = !!(M && M.hc);
  const completed = !!(M && !M.auto && !M.headless && !M.demo && (wasCareer ? M.careerDone : M.hc?.done));
  const left = wasHc && !completed && !M.demo && typeof hcLiveMark === 'function' && hcLiveMark();   // a Head Coach Test quit: its score and time now, then finished without you (hcResolveLive), never left open to play again or sim
  setTwo(false);                                           // the menus are one player's again; the join screen switches the seats back on
  series = { w:[0, 0], d:0 }; navOnly = null;              // a two-player series ends with the visit to the menu
  startDemo();
  if (wasHc && typeof hcBack === 'function') {
    if (left && typeof hcResolveLive === 'function') hcResolveLive();
    hcBack();
    if (completed && hcLast?.news.some(line => line.k === HC_NEWS_LINES.debut)) menuSound('applause', 0);
  }
  else if (wasCareer && career) careerOpen(completed);   // after startDemo quietens the pitch, and only a finished match advances the player
  else if (wasChamp && champ) { renderHub(); showScreen('s-hub'); }
  else if (wasCup && cup) { renderCup(); showScreen('s-cup'); }   // a cup in Championship mode (src/ui-cups.js)
  else goHome();
}

let lastHud = '', lastBtn = '', lastStat = null, lastCap = false;
/* What to do now, as a word and a shape under the clock, for your first matches. A matter of the moment, so nothing about it is stored but the count. */
const STATUS_MATCHES = 5;                                   // finished matches it stays for; always at the Kids level
const STATUS_INK = '#08110b';
const BALL_STATUS = {
  ours:{ word:K_('Your Ball'), icon:`<svg viewBox="0 0 22 14" aria-hidden="true"><ellipse cx="11" cy="7" rx="10" ry="6.5" fill="currentColor"/><path d="M6 7h10M8.5 5v4M11 5v4M13.5 5v4" stroke="${STATUS_INK}" stroke-width="1.3" fill="none"/></svg>` },
  stop:{ word:K_('Stop Them'), icon:`<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M5.5 1h7L17 5.5v7L12.5 17h-7L1 12.5v-7z" fill="currentColor"/><rect x="4" y="7.4" width="10" height="3.2" fill="${STATUS_INK}"/></svg>` },
  loose:{ word:K_('Get the Ball'), icon:`<svg viewBox="0 0 26 18" aria-hidden="true"><ellipse cx="13" cy="10" rx="7" ry="4.6" fill="currentColor"/><path d="M1.5 10h3.2M21.3 10h3.2M4.5 2.8l2.4 2.4M21.5 2.8l-2.4 2.4M13 .8v3" stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none"/></svg>` },
};
function statusWanted() {                                   // whose match it shows in: one player's, for a while. The Match Help switch turns it off, except at the Kids level, where it stays
  return !!(M && playing() && !M.two && !M.auto && !practice && (M.kids || (settings.hints && settings.finished < STATUS_MATCHES)));
}
function statusOf() {                                       // which of BALL_STATUS, or null. Pure: it reads the match, and the tools read it too
  if (!statusWanted() || M.cut || M.tut || M.paused || M.over) return null;
  const t = teamOfSeat(0), b = M.ball;
  if (t < 0) return null;
  if (M.phase === 'set') return M.set && M.set.kind === 'ruck' ? (M.set.team === t ? 'ours' : 'stop') : null;   // a ruck has a side: every other stop in play has its own banner
  if (M.phase !== 'play') return null;
  if (b.state === 'held') return b.carrier.team === t ? 'ours' : 'stop';
  if (b.state === 'air') return b.f && b.f.kind === 'pass' ? (b.f.team === t ? 'ours' : 'stop') : 'loose';   // a pass still belongs to a side; a kick is anyone's till it is caught
  return b.state === 'loose' ? 'loose' : null;
}
function statusSync() {
  const key = statusOf();
  if (key !== lastStat) {
    lastStat = key;
    const el = $('h-stat');
    el.hidden = !key;
    if (key) { el.className = 'bstat ' + key; $('h-stat-i').innerHTML = BALL_STATUS[key].icon; $('h-stat-w').textContent = T_(BALL_STATUS[key].word); }
  }
  const cap = careerCaption();
  if (cap !== lastCap) { lastCap = cap; $('h-cap').hidden = !cap; }
}
function cutLabels(c) {
  if (c.kind === 'scrum') return [K_('Push'), null];
  if (c.kind === 'lineout') return [K_('Jump'), null];
  if (c.kind === 'maul') return [K_('Push'), null];
  return duelLabels(c);
}

function fmtClock() {
  if (M.realClock) { const s = Math.floor(Math.min(M.clock, periodLen())/M.realClock + 1e-6); return Math.floor(s/60) + ':' + String(s % 60).padStart(2, '0'); }   // a Kids match: each half (and the Golden Try) on a real clock, 0:00 to 2:00 (match.js)
  const mins = M.golden ? 80 + Math.min(M.clock/periodLen(), 1)*10 : (M.half-1)*40 + Math.min(M.clock/M.halfLen, 1)*40;   // extra time runs 80 to 90
  const mm = Math.floor(mins), ss = Math.floor((mins-mm)*60);
  return String(mm).padStart(2,'0') + ':' + String(ss).padStart(2,'0');
}
/* With a key or a controller in use there are no buttons on the screen (handsOff, src/input-touch.js), and this small line has their corner: the energy left
   for a sprint; and a button's job, with the key for it, only when it is worth a look: every one in a close-up or a Skill Game, whose jobs are its own, and
   in open play Offload, Maul, Drop Goal, a Switch that helps, and a pass or a kick as it is held, filling up. The hint card's own chips (chipHtml) */
const NOW_PLAIN = new Set(['Pass', 'Tackle', 'Kick', 'Switch']);
let nowKey = '';
function nowLine(la, lb, o) {
  const el = $('now'), demo = demoOn(), on = handsOff() && (!demo || o.sprint); if (el.hidden === on) el.hidden = !on;
  if (!on) { nowKey = ''; return; }
  const plain = w => NOW_PLAIN.has(String(w).split('##')[0]), a = !demo && !!la && o.aOn && (o.own || o.a || o.pass > 0 || !plain(la)), b = !demo && !!lb && o.bOn && (o.own || o.b || o.kick > 0 || !plain(lb));
  const key = [lastDev, langCode, a ? la : '', b ? lb : '', o.sprint, o.on, seatScheme(0)].join('|');
  if (key !== nowKey) {
    nowKey = key; const chip = (act, w) => chipHtml(0, { act, label:T_(w), at:padPlace(act, w) });
    $('now-a').hidden = !a; $('now-a').innerHTML = a ? chip('a', la) : ''; $('now-b').hidden = !b; $('now-b').innerHTML = b ? chip('b', lb) : '';
    $('now-s').hidden = !o.sprint; $('now-s').classList.toggle('dry', !o.on); $('now-k').innerHTML = lastDev === 'pad' ? padGlyph('c') : keycapsFor(0, 'c');
  }
  $('now-s').classList.toggle('lit', demo && !!input.cDown); $('now-a').classList.toggle('cue', !!o.a); $('now-b').classList.toggle('cue', !!o.b);
  $('now-a').style.setProperty('--f', o.pass.toFixed(3)); $('now-b').style.setProperty('--f', o.kick.toFixed(3)); $('now-s').style.setProperty('--s', o.s.toFixed(3));
}
function updateHud() {
  if (!playing()) return;
  const sub = M.golden ? '<span class="lp">' + T_('Golden Try') + '</span>' : M.hooter ? '<span class="lp">' + T_('Last Play') + '</span>' : (M.phaseCount > 0 ? T_('Phase {0}', M.phaseCount) : (M.half === 1 ? T_('1st Half') : T_('2nd Half')));
  const fire = M.arcade ? M.fire.map(F => F.t > 0 ? 'on' : String(F.heat)).join('|') : '';
  const key = M.score[0] + '|' + M.score[1] + '|' + fmtClock() + sub + fire;
  if (key !== lastHud) {
    lastHud = key;
    $('h-s0').textContent = M.score[0]; $('h-s1').textContent = M.score[1];
    $('h-sub').innerHTML = fmtClock() + ' · ' + sub;
    for (const t of [0, 1]) { const el = $('h-f' + t), F = M.fire[t]; el.hidden = !M.arcade; el.className = 'heat' + (F.t > 0 ? ' on' : ''); el.style.setProperty('--n', F.t > 0 ? ARCADE.fire.need : F.heat*ARCADE.fire.need/fireNeed(t)); }   // the run towards On Fire, under each side's code, in thirds of the meter: on Easy yours needs EDGE.fire.need (src/edge.js)
  }
  const cut = M.phase === 'cut' && M.cut;
  const goal = cut && M.cut.kind === 'goal';
  const ctrl = M.ctrl, ht = ctrl ? ctrl.team : 0, k = M.contact, held = !!(k && ctrl && k.c === ctrl), play = M.phase === 'play';   // seat 0's side: the on-screen buttons are its. held: your carrier is in a tackle
  const ours = ourBall(ht), S0 = sideOf(ht), P0 = S0.pass;
  const b = M.ball;
  let passCharge = 0, passLong = false;
  if (P0 && P0.mode === 'hold' && play && ctrl && b.state === 'held' && b.carrier === ctrl && !ctrl.bind) {
    passCharge = passFill(P0);                                // the length while the hold sets it (PASS_LEN), or the old fill
    passLong = passLenOn() ? !!shownPass(ctrl).gold : (P0.far || P0.t >= LONG.arm) && !!passAim(ctrl, inputOf(ht).world().y).far;
  }
  let la, lb, cueA, cueB, aAct, bAct;
  const gs = goal ? M.cut.g.stage : '';
  const D = practice && practice.space ? drillLabels() : null;   // a training space sets its own buttons
  if (D) { la = D.a; lb = D.b; cueA = !!D.cueA; cueB = false; aAct = !!D.aOn; bAct = !!D.bOn; }
  else if (goal) { [la, lb, cueA, cueB] = goalLabels(M.cut); aAct = bAct = !M.cut.after && !M.cut.g.out && (M.cut.g.watch || gs === 'aim' || gs === 'power' || gs === 'hold' || gs === 'wait'); }
  else if (cut) { [la, lb] = cutLabels(M.cut); cueA = !!(!M.cut.after && la); cueB = !!(!M.cut.after && lb); aAct = bAct = !M.cut.after; }
  else if (ours && proCalling(ht)) { la = K_('Call for Ball'); lb = null; cueA = cueB = false; aAct = play && proCanCall(); bAct = false; }   // Pro Mode: a teammate has it (career-pro.js)
  else if (ours) { const carrying = b.state === 'held' && b.carrier === ctrl, maul = held && maulCan(k); la = held && canOffload(k) ? K_('Offload') : passLong ? K_('Long##pass') : K_('Pass'); lb = ctrl ? kickLabel(M.ctrl.team) : K_('Kick'); if (maul) lb = K_('Maul'); cueA = la === 'Offload'; cueB = maul; aAct = play && carrying && (!held || cueA); bAct = play && carrying && (!held || maul); }   // held with a man near, B is the Maul (src/maul.js); the kick label is still read, as before   // own pass in flight: neither action can act; held in a tackle, only an available Offload lights Pass
  else { const tagging = practice && practice.tagOnly; la = tagging ? K_('Pull Tag') : K_('Tackle'); lb = proPinned(ht) ? null : K_('Switch'); cueA = false; cueB = switchUseful(ht); aAct = play && (tagging ? drillCanPull(ctrl) : canDive(ctrl)); bAct = play; }   // Tackle (Pull Tag for the youngest's drills) lights up only when a press would act now. Switch pulses when the man in the ring can still meet the ball and yours is behind it
  const S = M.spr[ht], sprOn = D ? !!D.cOn : !cut && sprintOn(ht) && (lastDev !== 'touch' || sprintable(ctrl)), sprCue = sprOn && S.cue > 0;   // Sprint: dim exactly when it would do nothing (the same test the press makes; a thumb's sprint is always the ringed man's, stickSprints)
  const duel = cut && M.cut.duel;
  const mvOn = !D && !cut && play && ours && runMoves() && b.state === 'held' && b.carrier === ctrl, mvOff = mvOn && (!!ctrl.bind || runCooling(ctrl));   // Skill: your man has the ball in open play. Dimmed while one would do nothing: he is held, or his last is cooling
  const mvUp = !cut && runMoves() && (!D || !!(D.a && D.b && D.c));   // its place holds without the ball, faded (the owner, 27 Dec 2026: "so that the layout remains familiar"). In a close-up, or a Skill Game with buttons of its own, it goes as Sprint does
  const mvName = mvOn ? skillName(skillNow()) : '';   // one tap: the button says what it would be now
  const bk = mvName + la + '|' + lb + aAct + bAct + cueA + cueB + (duel ? M.cut.kind + (M.cut.after ? 1 : 0) : '') + gs + '|' + (cut ? 'h' : sprOn ? 'r' : 'i') + sprCue + (passLong ? 'L' : '') + (D ? (D.c ? 'C' : 'c') : '') + (mvOn ? (mvOff ? 'n' : 'm') : mvUp ? 'o' : '');
  if (bk !== lastBtn) {
    lastBtn = bk;
    $('la').textContent = T_(la || '');
    $('lb').textContent = T_(lb || '');
    $('btnA').hidden = !la;
    $('btnB').hidden = !lb;
    $('btnA').classList.toggle('cue', cueA);
    $('btnB').classList.toggle('cue', cueB);
    $('btnB').classList.toggle('two', lb === 'Drop Goal');   // two lines inside the small button
    $('btnA').classList.toggle('two', la === 'Call for Ball');   // and inside the big one
    if (!mvOn) moveDrop();
    $('btnM').hidden = !mvUp; $('btnM').classList.toggle('off', mvUp && !mvOn); $('btnM').classList.toggle('idle', mvOff);
    { tapsNamed = mvName; $('lm').textContent = T_(mvName || 'Skill##button').replace(/^(グース|ハンド)/, '$1\u200b'); $('btnM').classList.toggle('two', !!mvName && mvName !== 'Dummy'); }
    $('pa').innerHTML = padDots(padPlace('a', la)); $('pb').innerHTML = padDots(padPlace('b', lb));   // a controller's badge: the button's place for the job it has now
    $('btnA').langFit = $('btnB').langFit = $('btnM').langFit = null;          // fitted again for the new words, once they can be measured (actFit below)
    $('plates').hidden = !(duel && M.cut.kind === 'past' && !M.cut.after);
    $('btnA').classList.toggle('idle', !aAct); $('btnB').classList.toggle('idle', !bAct);
    $('hud').classList.toggle('gk', !!goal);   // the clock line hides under a goal close-up
  }
  $('btnB').style.setProperty('--c', S0.charging ? S0.charge.toFixed(3) : goal && gs === 'hold' ? M.cut.g.m.toFixed(3) : 0);   // the ring shows the charge, or a drop's meter
  { stickEdge(true); stick.style.setProperty('--s', S.m.toFixed(3)); stick.classList.toggle('dry', !sprOn); stick.classList.toggle('still', !!cut || !!(D && !D.c)); }
  $('btnA').classList.toggle('hold', passCharge > 0);
  $('btnA').style.setProperty('--p', passCharge.toFixed(3)); // the Pass ring fills while a long pass charges
  actFit($('btnA'), $('la')); actFit($('btnB'), $('lb')); actFit($('btnM'), $('lm'));
  nowLine(la, lb, { a:cueA, b:cueB, aOn:aAct, bOn:bAct, own:!!cut || !!D, sprint:!cut && (!D || !!D.c), on:sprOn, s:S.m, pass:passCharge, kick:S0.charging ? S0.charge : goal && gs === 'hold' ? M.cut.g.m : 0 });
  syncHints(la, lb);
  coachTick();
  statusSync();
}


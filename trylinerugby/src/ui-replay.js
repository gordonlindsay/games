/* The break stays open behind the replay. No result is recorded twice and no
   live input or match time passes while the camera is running.
   Two of them start by themselves (the owner, 25 Dec 2026: "when scoring a try, that should play the replay there and then, with the option to
   skip"; "at the end of half, end of game, it should automatically just play the highlights and again give the option to skip"; "all tries"):
   - live: your own try, a moment after it is given and before its conversion (dayTryDue, from the frame loop). The world holds.
   - auto: at half time and full time every filmed try of both sides so far, in order, then the screen (dayReelPlay). At full time that is
     the whole match, not the second half alone: he asked for all of them. No tries, or none filmed: straight to the screen.
   Neither plays in Practice, Skill Games, the demo or AI v AI (dayCurrent), nor after Skip to Full Time (src/skip-time.js). Skip ends the
   lot. In the first `grace` seconds a key or a controller's button is one still being pressed from the play, and does not skip; and for
   `hold` ms after a replay ends, a key or a button pressed again is that press made twice, not Second Half, Continue or Pause (dayHeld). */
const DAY_SHOW = { at:0.7, after:0.1, grace:0.4, hold:450 };   // at, after: match seconds left of the try's moment (1.9, scoreTry) when its replay starts, and when it hands back; hold: as long as a finger's double tap is held (CAREER_PICK_HOLD, src/career-life.js)
let dayEndAt = -Infinity;                                  // when a press or its own end last closed a replay
/* The review of 25 Dec 2026: Enter, Space, a controller's A or its Start pressed twice on Skip started the second half, or left the match at
   full time, since only a finger's second tap was held. A mash is held for as long as it goes on. */
function dayHeld() {
  const now = performance.now(); if (now - dayEndAt >= DAY_SHOW.hold) return false;
  dayEndAt = now; return true;
}
const dayWatching = () => !!dayCurrent()?.watch;
// A clip keeps its words in English (try-replay.js, booth-replays.js); they are put into the language here, as they are shown.
const dayClipPeriod = c => c.period === 'ET' ? T_('ET##extra time, short') : /^H\d$/.test(c.period) ? T_('H{0}##half of the match, short: H1, H2', c.period.slice(1)) : c.period;
function dayClipDetail(c) {
  const n = /^(\d+) passes$/.exec(c.detail || '');
  return n ? TN_(+n[1], '{0} pass##in a move before a try', '{0} passes##in a move before a try') : c.detail ? T_(c.detail) : c.detail;
}
function dayReelMenu(step = 0) {
  const d = dayCurrent(), n = d?.reel?.length || 0;
  if (step && (!n || dayWatching() || M.phase !== 'break' || $('m-break').hidden)) return;
  $('br-reel').hidden = $('br-replay').hidden = !n;
  for (const id of ['prev','next','all']) $('br-reel-'+id).hidden = n < 2;
  if (!n) return;
  d.reelAt = step ? (d.reelAt+step+n)%n : n-1;
  const clip = d.reel[d.reelAt], label = M.nat[clip.credit ?? clip.team].id+' '+clip.clock;
  // Use the actual try number, including scores too short to replay.
  const name = clip.kick || clip.tackle ? dayClipDetail(clip) : T_('Try {0}##a try numbered in the match: Try 1, Try 2', clip.number);
  $('br-film-name').textContent = label;
  $('br-film-count').textContent = name+' · '+dayClipPeriod(clip);
  $('br-replay').setAttribute('aria-label',T_('Watch {0}, {1}, {2}, clip {3} of {4}', name, label, dayClipPeriod(clip), d.reelAt+1, n));
}
function dayStartReplay(all = false) {
  const d = dayCurrent();
  if (dayWatching() || !d?.reel?.length || M.phase !== 'break' || $('m-break').hidden) return;
  daySilence();
  dayShowReplay({ list:all ? d.reel.map((c,i) => i) : [d.reelAt], all });
}
function dayShowReplay(watch) {                            // list: the clips to show, by their place in the reel
  const d = dayCurrent(), at = watch.list[0];
  d.watch = { t:0, n:0, at, pad:!!focusEl, ...watch, length:dayReplayDuration(d.reel[at],watch.live) };
  setFocus(null);
  if (!watch.live) $('m-break').inert = true;
  document.body?.classList?.add('md-watching');
  const close = $('md-replay-close');
  close.textContent = watch.live || watch.auto ? T_('Skip') : T_('Back to Score');
  close.hidden = false;
  close.focus?.({preventScroll:true});
}
function dayReelPlay() {                                   // half time or full time has just come up (endHalf, finishMatch)
  const d = dayCurrent();
  if (!d || dayWatching() || !settings.presentation || M.phase !== 'break' || $('m-break').hidden || document.hidden) return false;
  const list = (d.reel || []).flatMap((c,i) => dayIsTry(c) && !(c === d.shown && c.period === 'ET') ? [i] : []);   // a Golden Try of yours was replayed the moment before: not the same clip twice running (your last try in normal time, their Golden Try after it, is still in)
  if (!list.length) return false;
  daySilence();                                            // the half's own call waits for the screen (dayStopReplay)
  dayShowReplay({ list, all:true, auto:true });
  return true;
}
function dayTryDue() {                                     // your try's replay, once its moment has been seen
  const d = dayCurrent(), clip = d?.tryDue, s = M?.set;
  if (!clip) return false;
  if (M.phase !== 'set' || s?.kind !== 'try' || clip !== d.lastTry) { d.tryDue = null; return false; }
  if (s.t > DAY_SHOW.at || M.paused || M.tut || document.hidden) return false;
  d.tryDue = null;
  const at = d.reel.indexOf(clip);
  if (at < 0) return false;
  d.shown = clip;
  dayShowReplay({ list:[at], live:true });                 // the commentary on the try goes on over it
  return true;
}
function daySkipReplay() {                                 // a key or a controller's button
  const w = dayState?.watch;
  if (!w || ((w.live || w.auto) && w.t < DAY_SHOW.grace)) return;
  dayStopReplay();
  dayEndAt = performance.now();
}
function dayStopReplay(over = false) {                     // over: it came to its own end
  const shot = dayState?.watch;
  if (!shot) return;
  boothClipEnd(shot);
  dayState.watch = null;
  r3Rest();
  document.body?.classList?.remove('md-watching');
  $('md-replay-close').hidden = true;
  if (shot.live) {                                         // back to the try, and on to its conversion
    for (const inp of inputs) { inp.aPressed = inp.bPressed = inp.cPressed = false; inp.flick = 0; inp.pk = inp.gest = null; }   // the press that skipped it is no pass
    if (M?.set?.kind === 'try') M.set.t = Math.min(M.set.t,DAY_SHOW.after);
    return;
  }
  $('m-break').inert = false;
  if (typeof tapUp === 'function') tapUp($('m-break'));     // the screen is new under the finger: a second tap on Skip never presses Second Half (src/career-life.js)
  if (over && typeof tapShown !== 'undefined' && !tapShown.has($('m-break'))) { const now = performance.now(); tapShown.set($('m-break'),{ at:now, seen:now, from:null }); }   // nor one aimed at Skip as the last try ended by itself: Continue comes up where Skip was
  if (!$('m-break').hidden && dayCurrent()) {
    if (shot.auto) {                                       // the reel held the half's call back, and a Head Coach's half-time talk (endHalf)
      matchdayEvent(breakKind);
      if (!(M.hc && breakKind === 'half' && hcTalkHalf()) && !shot.pad && lastPress === 'key') $('br-go').focus?.({preventScroll:true});
      return;
    }
    const origin = $(shot.all ? 'br-reel-all' : 'br-replay');
    if (shot.pad) setFocus(origin);
    else origin.focus?.({preventScroll:true});
  }
}
function dayWatchFrame(dt) {
  const d = dayCurrent(), shot = d?.watch;
  if (!shot || (shot.live ? M.phase !== 'set' : M.phase !== 'break' || $('m-break').hidden)) { dayStopReplay(); return; }
  const progress = clamp(shot.t/shot.length,0,1);
  const clip = d.reel[shot.at];
  if (!dayDrawReplay(progress,clip)) { dayStopReplay(); return; }
  if (!shot.started && !document.hidden) {
    shot.started = true;
    // Two recorded exchanges refer to male players. Use the actual fixture.
    const eligible = !['35','36'].includes(clip.booth) || M.nat.every(t => teamSide(t) === 0);
    if (eligible && !shot.live && clip.booth && settings.sound && settings.commentary && typeof selectedReplay === 'function') {
      shot.voice = clip.booth;
      selectedReplay(clip.booth);
    }
  }
  const w = V.W, h = V.H, s = clamp(Math.min(w/40,h/23),13,28);
  const x = Math.max(w*0.07,30), y = h*0.055;
  ctx.save();
  ctx.setTransform(V.dpr,0,0,V.dpr,0,0);
  // the yellow tab says Highlights in the reel that plays itself, and is as wide as that word needs; Replay's is as it always was
  ctx.font = '700 '+s+'px "Atkinson Hyperlegible",sans-serif';
  const word = shot.auto ? T_('Highlights').toLocaleUpperCase() : T_('REPLAY');
  const tab = shot.auto ? clamp((ctx.measureText(word)?.width || 0)+1.2*s,5.1*s,9*s) : 5.1*s, team = x+tab;
  ctx.fillStyle = '#071715e8'; ctx.fillRect(x,y,tab+4*s,1.85*s);
  ctx.fillStyle = '#ffcf3d'; ctx.fillRect(x,y,tab,1.85*s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0a1c19'; ctx.fillText(word,x+tab/2,y+0.94*s,tab-0.8*s);
  ctx.fillStyle = '#fff9e9'; ctx.fillText(M.nat[clip.credit ?? clip.team].id,team+2*s,y+0.94*s,3.2*s);
  const timed = d.reel.length > 1 || clip.kick || clip.tackle, after = team+(timed ? 11.2 : 4)*s;
  if (timed) {
    ctx.fillStyle = '#071715e8'; ctx.fillRect(team+4*s,y,7.2*s,1.85*s);
    ctx.fillStyle = '#fff9e9'; ctx.fillText(dayClipPeriod(clip)+'  '+clip.clock,team+7.6*s,y+0.94*s,6.5*s);
  }
  if (clip.detail && w >= after+8.5*s) {
    ctx.fillStyle = '#071715e8'; ctx.fillRect(after,y,8.5*s,1.85*s);
    ctx.fillStyle = '#ffcf3d'; ctx.fillText(dayClipDetail(clip),after+4.25*s,y+0.94*s,7.8*s);
  }
  const count = shot.list.length, cell = w/count;
  for (let i=0; i<count; i++) {
    const line = cell-(count > 1 ? 3 : 0), pos = shot.n;
    ctx.fillStyle = '#ffffff40'; ctx.fillRect(i*cell,h-4,line,4);
    ctx.fillStyle = '#ffcf3d'; ctx.fillRect(i*cell,h-4,line*(i < pos ? 1 : i === pos ? progress : 0),4);
  }
  ctx.restore();
  if (shot.t >= shot.length) {
    if (shot.n+1 < count) {
      boothClipEnd(shot);
      shot.at = shot.list[++shot.n]; shot.t = 0; shot.cheer = false;
      shot.length = dayReplayDuration(d.reel[shot.at]);
    } else { dayEndAt = performance.now(); dayStopReplay(true); }
    return;
  }
  if (!document.hidden && !uprightPhone.matches) {         // nor on under Turn Your Phone Sideways, where nobody sees it
    shot.t += dt;
    if (shot.answerAt && shot.t>=shot.answerAt) { shot.answerAt=0; shot.playReply?.(); }
    if (!shot.cheer && progress >= 0.84) { shot.cheer = true; sfx('cheer'); }
  }
}
$('br-replay').addEventListener('click', () => dayStartReplay());
$('br-replay').addEventListener('keydown', e => {
  if (M?.two || !['ArrowLeft','ArrowRight'].includes(e.code)) return;
  e.preventDefault();
  if (!e.repeat) dayReelMenu(e.code === 'ArrowLeft' ? -1 : 1);
});
$('br-reel-all').addEventListener('click', () => dayStartReplay(true));
$('br-reel-prev').addEventListener('click', () => dayReelMenu(-1));
$('br-reel-next').addEventListener('click', () => dayReelMenu(1));
$('md-replay-close').addEventListener('click', () => dayStopReplay());

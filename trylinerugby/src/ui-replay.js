/* The break stays open behind the replay. No result is recorded twice and no
   live input or match time passes while the camera is running. */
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
  const at = all ? 0 : d.reelAt;
  d.watch = { t:0, at, all, length:dayReplayDuration(d.reel[at]), pad:!!focusEl };
  setFocus(null);
  $('m-break').inert = true;
  document.body?.classList?.add('md-watching');
  const close = $('md-replay-close');
  close.hidden = false;
  close.focus?.({preventScroll:true});
}
function dayStopReplay() {
  const shot = dayState?.watch;
  if (!shot) return;
  boothClipEnd(shot);
  dayState.watch = null;
  r3Rest();
  document.body?.classList?.remove('md-watching');
  $('md-replay-close').hidden = true;
  $('m-break').inert = false;
  if (!$('m-break').hidden && dayCurrent()) {
    const origin = $(shot.all ? 'br-reel-all' : 'br-replay');
    if (shot.pad) setFocus(origin);
    else origin.focus?.({preventScroll:true});
  }
}
function dayWatchFrame(dt) {
  const d = dayCurrent(), shot = d?.watch;
  if (!shot || M.phase !== 'break' || $('m-break').hidden) { dayStopReplay(); return; }
  const progress = clamp(shot.t/shot.length,0,1);
  const clip = d.reel[shot.at];
  if (!dayDrawReplay(progress,clip)) { dayStopReplay(); return; }
  if (!shot.started && !document.hidden) {
    shot.started = true;
    // Two recorded exchanges refer to male players. Use the actual fixture.
    const eligible = !['35','36'].includes(clip.booth) || M.nat.every(t => teamSide(t) === 0);
    if (eligible && clip.booth && settings.sound && settings.commentary && typeof selectedReplay === 'function') {
      shot.voice = clip.booth;
      selectedReplay(clip.booth);
    }
  }
  const w = V.W, h = V.H, s = clamp(Math.min(w/40,h/23),13,28);
  const x = Math.max(w*0.07,30), y = h*0.055;
  ctx.save();
  ctx.setTransform(V.dpr,0,0,V.dpr,0,0);
  ctx.fillStyle = '#071715e8'; ctx.fillRect(x,y,9.1*s,1.85*s);
  ctx.fillStyle = '#ffcf3d'; ctx.fillRect(x,y,5.1*s,1.85*s);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '700 '+s+'px "Atkinson Hyperlegible",sans-serif';
  ctx.fillStyle = '#0a1c19'; ctx.fillText(T_('REPLAY'),x+2.55*s,y+0.94*s,4.3*s);
  ctx.fillStyle = '#fff9e9'; ctx.fillText(M.nat[clip.credit ?? clip.team].id,x+7.1*s,y+0.94*s,3.2*s);
  const timed = d.reel.length > 1 || clip.kick || clip.tackle;
  if (timed) {
    ctx.fillStyle = '#071715e8'; ctx.fillRect(x+9.1*s,y,7.2*s,1.85*s);
    ctx.fillStyle = '#fff9e9'; ctx.fillText(dayClipPeriod(clip)+'  '+clip.clock,x+12.7*s,y+0.94*s,6.5*s);
  }
  if (clip.detail && w >= 28*s) {
    const left = x+(timed ? 16.3 : 9.1)*s;
    ctx.fillStyle = '#071715e8'; ctx.fillRect(left,y,8.5*s,1.85*s);
    ctx.fillStyle = '#ffcf3d'; ctx.fillText(dayClipDetail(clip),left+4.25*s,y+0.94*s,7.8*s);
  }
  const count = shot.all ? d.reel.length : 1, cell = w/count;
  for (let i=0; i<count; i++) {
    const line = cell-(count > 1 ? 3 : 0), pos = shot.all ? shot.at : 0;
    ctx.fillStyle = '#ffffff40'; ctx.fillRect(i*cell,h-4,line,4);
    ctx.fillStyle = '#ffcf3d'; ctx.fillRect(i*cell,h-4,line*(i < pos ? 1 : i === pos ? progress : 0),4);
  }
  ctx.restore();
  if (shot.t >= shot.length) {
    if (shot.all && shot.at+1 < count) {
      boothClipEnd(shot);
      shot.at++; shot.t = 0; shot.cheer = false;
      shot.length = dayReplayDuration(d.reel[shot.at]);
    } else dayStopReplay();
    return;
  }
  if (!document.hidden) {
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
$('md-replay-close').addEventListener('click', dayStopReplay);

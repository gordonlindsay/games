/* ---------- Skip to Full Time ----------
   The owner, 25 Dec 2026: "in the pause menu you should be able to skip ahead there as well. So for example, I'm playing, okay, I'm well
   ahead, let's just skip the rest of the game, whatever the result is, and continue."
   On the pause card of every match against the computer: Quick Match, the Championship, the cups, a career, a Head Coach Test or a club's
   game you are playing. Never in Two Player, Skill Games, or while a tutorial card is up. It asks once, with the score now and that the
   result stands, as Quit does (CONFIRM, src/ui-menus.js).
   Then the match's own engine plays out what is left, both sides run by the computer on the computer's terms, as AI v AI is fair (cpuSide,
   src/match.js), at the level it was being played at. A close-up open at the time is settled as the computer settles its own. It runs in
   slices of a frame (SKIP.slice), a card showing the score and the clock as they go, so a slow phone never stands still without a word.
   Full time is then the match's own (finishMatch): the table, the cup, the career's fixture and the squad's form have it as a match
   played, and the reel has every try, but it does not play by itself (dayReelPlay).
   Nothing personal comes of the computer's play. What you had done yourself by then counts, and nothing after it:
   - the records and the medals for a match's feats are read from M.skipped, taken as the skip begins (matchBests, lockerMatch);
   - the ones that need the result (Clean Sheet, Comeback, the Golden Try, a 0-0 or a 7-7) are not given;
   - a competition's medal (lockerEvent) is given if you were ahead when you skipped, as then the lead was yours, or if it was won already
     whatever this match came to (lockerSafe); a coach's always, as with Instant;
   - your career player's tries, tackles, goals, passes and metres stop there, and so do the skills they earn;
   - the Kids level does not move (kidsAdapt), and it is not a match finished for the Your Ball sign;
   - a Head Coach match skipped in its first half counts for the squad's growth as one watched, not one played (hcRecordResult). */
const SKIP = { slice:12, least:700, chunk:20 };            // ms of play worked out a frame; the least time the card is up, so it is read and never a flash; steps between two looks at the clock
let skipArmed = false, skipRun = null;
const skipOn = () => !!(playing() && !practice && !M.two && !M.auto && !M.over && !M.tut && !M.skip && M.side.some(s => s.human));
function skipLabel() {
  $('pz-skip').innerHTML = skipArmed ? esc(isDesk() ? T_('Press Again to Skip') : T_('Tap Again to Skip')) + '<small class="hsub">' + esc(T_('{0} Now. The Result Stands', M.score[0] + '\u00a0–\u00a0' + M.score[1])) + '</small>' : esc(T_('Skip to Full Time'));
}
function skipOffer() {                                     // the pause card has come up: Tactics (src/ui-coach-tactics.js) and Skip to Full Time, whichever there are, side by side under Resume
  const on = skipOn(), tac = ptOn();
  skipArmed = false;
  $('pz-skip').hidden = !on; $('pz-tac').hidden = !tac; $('pz-leave').hidden = !on && !tac; $('pz-leave').classList.toggle('one', !on || !tac);
  if (on) skipLabel();
}
function skipDisarm() { if (skipArmed) { skipArmed = false; skipLabel(); } }
function skipSettle() {                                    // whatever the pause stopped, brought back to open play with the computer on both sides
  if (penCtx) {                                            // the penalty card: the computer's own choice
    const p = penCtx; penCtx = null; navOnly = null; $('m-pen').hidden = true; M.phase = 'play';
    cpuPenalty(p.team, p.x, p.y, hyp(oppLine(p.team) - p.x, p.y - 35));
    return;
  }
  const c = M.cut; if (!c) return;
  const back = fn => { M.cut = null; M.phase = 'play'; fn(); };
  if (!c.after) {
    if (c.kind === 'scrum') return back(() => autoScrum({ team:c.feed, x:c.x, y:c.y }));
    if (c.kind === 'lineout') return back(() => autoLineout({ team:c.team, x:c.x, y:c.y }));
    if (c.kind === 'goal') {
      const g = c.g;
      if (!g.X) { g.cpu ||= cpuKickInputs(g); strikeGoal(g, g.cpu.m, g.cpu.aim); }   // not struck yet
      if (!g.X.land || g.type !== 'drop') scoreGoal(g);
      return back(() => g.type === 'drop' ? applyDrop(c) : settleGoal(g));
    }
    if (c.kind === 'maul') {
      c.auto = true;
      c.base = c.base.map((b, t) => b || (diffOf(t).scrumCpu + (powerOf(t) - 3)*0.06)*(0.75 + rnd()*0.5));   // your pack's shove was your taps (maulNew)
      for (let n = 0; n < 1200 && !c.after; n++) { c.t += STEP; updateMaul(c, STEP); }
    } else duelInstant(c);
  }
  if (c.after) back(c.after);
}
function skipStart() {
  if (!skipOn() || !M.paused) return false;
  const me = M.side.findIndex(s => s.human), S = M.stats;
  M.skipped = { me, half:M.half, ahead:M.score[me] > M.score[1 - me], tries:M.tries[me], goals:S.conv.made[me] + S.pen.made[me], hits:S['dom' + me] || 0, fires:S['fire' + me] || 0, tackles:S.tk.made[me] };
  skipRun = { M, at:performance.now(), human:M.side.map(s => s.human), role:M.role.slice(), pro:M.careerPro, deeds:M.careerDeeds, life:M.careerLifeStats };
  skipArmed = false;
  M.paused = false; $('m-pause').hidden = true; pauseCameraPreview(false);
  releaseAll(); clearCharge(); clearBanner(); daySilence();
  for (const s of M.side) { s.human = false; s.pass = null; s.ctrl = s.ctrlPrev = null; }
  M.role = ['cpu', 'cpu']; M.careerPro = false; M.careerDeeds = M.careerLifeStats = null;
  M.duelPending = null; M.stop = 0; M.runStart = null;
  if (dayState) dayState.rolling = dayState.tryDue = null;
  M.skip = true; M.headless = true;                        // no close-ups, sounds, banners or half-time screen: the engine alone
  skipSettle();
  $('sk-score').textContent = $('pz-score').textContent; skipShow();
  setFocus(null); $('m-skip').hidden = false;
  return true;
}
function skipShow() {
  const n = M.nat, s = M.score;
  $('sk-score').textContent = sideName(n[0]) + ' ' + s[0] + '\u00a0–\u2060\u00a0' + s[1] + ' ' + sideName(n[1]);
  $('sk-clock').textContent = (M.golden ? T_('ET##extra time, short') : T_('H{0}##half of the match, short: H1, H2', M.half)) + ' · ' + fmtClock();
}
/* A frame of it, from the game's own loop: true while it has the frame. */
function skipFrame() {
  const R = skipRun; if (!R) return false;
  if (R.M !== M) { skipRun = null; $('m-skip').hidden = true; return false; }
  const from = performance.now();
  while (!M.over && performance.now() - from < SKIP.slice) for (let i = 0; i < SKIP.chunk && !M.over; i++) { dayRecord(STEP); update(STEP); }
  skipShow();
  if (!M.over || performance.now() - R.at < SKIP.least) return true;
  skipRun = null;
  M.side.forEach((s, t) => { s.human = R.human[t]; });
  M.role = R.role; M.careerPro = R.pro; M.careerDeeds = R.deeds; M.careerLifeStats = R.life;
  M.headless = M.skip = false; M.tags = []; M.fx = [];
  $('m-skip').hidden = true;
  finishMatch();
  dayEndAt = performance.now();                            // a key or a controller's button pressed at the card is not Continue (dayHeld, src/ui-replay.js); a tap is held as on any new screen
  return true;
}
$('pz-skip').addEventListener('click', () => {
  if (!skipOn()) return;
  if (!skipArmed) {
    skipArmed = true; confirmArm();
    if (quitArmed) { quitArmed = false; $('pz-quit').textContent = T_('Quit Match'); }
    skipLabel(); return;
  }
  if (!confirmSoon()) skipStart();
});

/* The matchday director owns all memory for these calls. None of these
   observers decides a result or advances the match clock. */
function selectedPlayCue(id) {
  const d = dayCurrent();
  if (d && !d.intro && !d.watch && !M.skip && !M.auto && !M.over && !M.paused && !M.tut &&
      !document.hidden && settings.commentary && settings.sound) selectedCue(id);
}
function selectedRuckOut(s) {
  // The referee has ruled and the ball has actually come back to the attack.
  // The picker may have kept a nominally quick ruck on the floor for longer.
  if (!s.tier || s.tier === 'dom' || !(s.tA + RUCK.quickLead < s.tD) ||
      M.ball.state !== 'held' || M.ball.carrier?.team !== s.team) return;
  const delay = (s.fronted || 0) + (s.waited || 0) - (s.cut || 0);
  if (delay <= STEP + 1e-6) selectedPlayCue('10');
}
function selectedScrumDrive(c) {
  const d = dayCurrent();
  // Look for real displacement, not the starting advantage on the scrum bar.
  if (!d || d.selectedScrum === c || Math.abs(c.pos) < SCRUM_DOM * 0.55 ||
      c.pos * (c.mine - c.theirs) <= 0) return;
  const team = c.pos > 0 ? 0 : 1;
  // Let a possible pushover near the line have the whole scoring call.
  if (Math.abs(oppLine(team) - clamp(c.x + dirOf(team)*SCRUM_DOM,15,105)) <= 8) return;
  d.selectedScrum = c;
  selectedPlayCue('17');
}
function selectedPlayEvent(d, kind, team) {
  if (kind === 'try') {
    const fromMaul = d.selectedMaulTeam === team;
    d.selectedBreak = null;
    return fromMaul && !M.golden ? '18' : null;
  }
  if (kind === 'break') {
    // The same break may also light the On Fire banner on this exact step.
    const prev = d.selectedBreak, owner = M.ball.carrier?.team ?? M.poss;
    if (prev && prev.step === M.stepN && prev.time === d.now) return null;
    d.selectedBreak = { team:owner, time:d.now, step:M.stepN, half:M.half };
    if (prev && owner === prev.team && M.half === prev.half &&
        d.now - prev.time >= 0.6 && d.now - prev.time <= 8) return '11';
  } else if (['intercept','turnover','half','full','drop','penalty','convert','miss'].includes(kind)) {
    d.selectedBreak = null;
  }
  // 13 is intentionally reserved. doPass clamps every pass at the passer.
  // A knock-on or a loose catch is not evidence of a forward pass.
  return null;
}
function selectedPlayFrame(d) {
  if (d.selectedBreak && (d.selectedBreak.team !== M.poss || d.selectedBreak.half !== M.half ||
      d.now - d.selectedBreak.time > 8 || (M.phase === 'set' && M.set?.kind !== 'ruck') ||
      (M.cut && !M.cut.duel && M.cut.kind !== 'maul') ||
      M.ball.state === 'loose' || M.ball.f?.kind === 'kick')) d.selectedBreak = null;
  if (d.selectedScrum && M.cut !== d.selectedScrum) d.selectedScrum = null;
  const f = M.ball.f;
  if (!f || f.kind !== 'kick') { d.selectedRace = null; return; }
  // A kick alone says nothing about a race. Give both sides a moment to turn.
  if (d.selectedRace === f || M.phase !== 'play' || M.ball.state !== 'air' ||
      f.t < 0.18 || f.t > 0.64 || f.T - f.t < 0.55 || !f.onside ||
      f.y1 < 1 || f.y1 > 69 || f.x1 < 10 || f.x1 > 110 ||
      (f.x1 - f.x0)*dirOf(f.team) < 7) return;
  let home = Infinity, away = Infinity;
  for (const p of M.players) {
    if (!onFeet(p) || p.offside > 0 || (p.team === f.team && !f.onside.has(p))) continue;
    const dx = f.x1 - p.x, dy = f.y1 - p.y, dist = hyp(dx,dy);
    if (dist < 3.5) { d.selectedRace = f; return; } // already covered
    if (p.vx * dx + p.vy * dy < 2.5 * dist) continue;
    if (p.team === f.team) home = Math.min(home, dist);
    else away = Math.min(away, dist);
  }
  if (Math.max(home,away) > 26 || Math.abs(home-away) > 7) return;
  d.selectedRace = f;
  selectedPlayCue('12');
}

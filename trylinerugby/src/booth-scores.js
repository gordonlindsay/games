// Observe a verdict once the referee has changed the score. Nothing here changes
// the result, starts a timer in the simulation or draws from its random stream.
function selectedScore(d, id, team) {
  const m = M;
  if (!d || !m || m.over || (d.match && d.match !== m)) return null;
  const [a,b] = m.score, gap = Math.abs(a-b);
  const led = d.seenLeads || 0;
  if (gap) d.seenLeads = led | (a>b ? 1 : 2);
  const points = m.rules?.points;
  if (!points) return null;
  if (id === 'golden') {
    return m.golden && m.half === 3 && m.score[team]-m.score[1-team] === points.try ? '32' : null;
  }
  if (id === 'half') {
    if (m.half !== 1 || m.phase !== 'break' || m.golden) return null;
    // A scoreless half also qualifies for the more specific no-tries exchange.
    if (m.tries?.[0] === 0 && m.tries?.[1] === 0) return '31';
    if (!gap) return '29';
    const behind = a<b ? 0 : 1, conv = m.stats?.conv;
    if (gap === 2 && points.conversion === 2 && conv?.att?.[behind]-conv?.made?.[behind] === 1) return '30';
    return null;
  }
  if (id === 'close') {
    const left = m.halfLen - m.clock;
    return m.half === 2 && !m.golden && !m.hooter && !m.cut && m.phase === 'play' &&
      gap === 1 && left > 0 && left < 25 ? '33' : null;
  }

  if (id !== 'convert' && id !== 'penalty' && id !== 'miss' && id !== 'drop') return null;
  // M.goal retains the last place kick into open play. An open-play drop goal
  // must never inherit a bar strike from a previous cut.
  const g = m.cut?.kind === 'goal' ? m.cut.g : m.phase === 'goal' ? m.goal : null;
  if (!g?.judged || g.team !== team || (team !== 0 && team !== 1)) return null;
  const value = points[g.kind === 'drop' ? 'dropGoal' : g.kind];
  if (!(value > 0)) return null;
  if (id === 'miss') {
    if (g.ok !== false) return null;
    if (g.kind === 'penalty' && g.res === 'short') return '21';
    // gradeOf has already re-flown the actual strike in still air. "Just
    // wide" also needs a small miss past the upright, at scoring height.
    if (g.kind === 'conversion' && g.grade && langBare(g.grade) === 'Wind' && !g.X?.land && g.X?.h >= KICK.bar) {
      const outside = g.res === 'wideL' ? KICK.upL - g.X.y : g.res === 'wideR' ? g.X.y - KICK.upR : NaN;
      if (outside >= 0 && outside <= 1.5) return '02';
    }
    return null;
  }
  if (!g.ok || g.kind !== (id === 'convert' ? 'conversion' : id)) return null;
  if (g.res === 'barIn') return '01';
  if (id === 'penalty' && g.res === 'goal' && g.dist >= 40 && !g.X?.land && g.X?.h >= KICK.bar+1) return '23';
  if (id !== 'convert') return null;
  const margin = m.score[team]-m.score[1-team];
  // "Back" needs a lead earlier in this fixture AND a change at the kick.
  if (margin > 0 && margin <= value && (led & (1<<team))) {
    if (!m.hooter && selectedAwaySide(m) === team && selectedCrowdLive()) {
      d.boothHush = {at:d.now, a, b, bed:BED, quietAt:null};
      return '22';
    }
    return {id:'22',reply:false};
  }
  if (value === 2 && Math.abs(g.wy-35) > 22) return '19';
  return null;
}

// Quick matches list the home team first. In organised fixtures the user's
// team is always side zero, including when they play away.
function selectedAwaySide(m) {
  if (!m.champ && !m.cup && !m.career) return 1;
  const c = m.career ? (career?.season || career?.cup) : m.cup ? cup : champ;
  if (!c || !Number.isInteger(c.user)) return null;
  const round = c.fixtures?.[c.round];
  const pair = Array.isArray(round) && round.find(p => Array.isArray(p) && p.includes(c.user));
  if (!pair || pair.length !== 2 || pair[0] === pair[1]) return null;
  return pair[0] === c.user ? 1 : 0;
}
function selectedCrowdLive() {
  return typeof BED !== 'undefined' && !!BED?.mood?.gain && BED.a?.state === 'running';
}
function selectedHushLive(d) {
  const h = d?.boothHush;
  return !!h && !!M && selectedCrowdLive() && h.bed === BED && !M.hooter && !M.over &&
    M.score[0] === h.a && M.score[1] === h.b && d.now >= h.at && d.now-h.at < 3.4;
}
function selectedCrowdLevel(d, level) {
  if (!d?.boothHush) return level;
  if (!selectedHushLive(d)) { d.boothHush = null; return level; }
  const h = d.boothHush, t = d.now-h.at;
  // Let the away end celebrate the kick, then pull back the stand ambience.
  if (t < 0.45) return level;
  if (h.quietAt == null) h.quietAt = d.now;
  return level * (0.16 + 0.84 * Math.max(0,(t-2.8)/0.6));
}
function selectedReplyAllowed(d, code) {
  if (code !== '22') return true;
  // A silent, suspended, rebuilt or as-yet undipped crowd cannot justify
  // Philip's observation, even when the scoreboard would have allowed it.
  return selectedHushLive(d) && d.boothHush.quietAt != null &&
    d.now - d.boothHush.quietAt >= 0.22 && d.now - d.boothHush.at <= 2.8;
}

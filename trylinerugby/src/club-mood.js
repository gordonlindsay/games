/* =========================================================
   Character and mood (the owner, 26 Dec 2026: "build a richer scenario and player management element", clubs only; the choices he made that day:
   everyone's character always shown, and at worst an unhappy player refuses a new contract). A special skill is called a trait in the code, so this is
   never called one.

   The rules, all of them here (the numbers are in CLUBF):
   - Everyone at a club has one character for as long as they are there, from the club's seed and their id, so an older save has them too and nothing
     is drawn: Ambitious, Loyal, Hot-Headed or Professional.
   - Mood runs from CLUBF.lo to CLUBF.hi and shows as a word: Happy, Fine, Unhappy or Wants Out. It moves once a game, played, watched, Instant or
     skipped alike (clubMoodGame, from hcRecord). A start lifts it. Left out for a second game running or more, it falls for a player with a claim to
     the shirt: every game for one better than whoever has it, every other for one as good or close (CLUBF.near, CLUBF.every). With no claim, a low mood mends by itself.
     A knock, a game off or a call-up is never being left out.
   - Ambitious: a claim from further off, and a losing run hurts. Loyal: a claim only when at least as good, and never Wants Out for being left out. Hot-Headed:
     up and down faster. Professional: form never drops for it.
   - What it does: going Unhappy costs a step of form, once, and CLUBF.ask on what is asked for a new contract; Wants Out signs none. In the team's
     mood each happy starter and each unhappy player counts a little (clubMoodTeam), inside the limit every mood shares (hcMoodNow, src/coach.js),
     so it never decides a game.
   - Over the summer, one who Wants Out and has grown into the best seven will sign after all, unless a worse player had kept them out (clubMoodClose).
     Start Season halves every mood, and a new contract is a fresh start.
   - Kids and Minis: none of it, kept or shown. Juniors: no lower than Unhappy, so nobody there refuses.

   The save, on each player: md the mood and lo the games left out running, neither there at 0.
   ========================================================= */
const CLUBF = { lo:-12, hi:8, happy:5, low:-6, out:-10, up:2, every:[1, 2], hot:1, near:{ amb:4, loy:0, hot:2, pro:2 }, young:21, run:3, ask:0.15, team:{ up:0.03, down:0.04, max:0.15, min:-0.25 } };
const CLUB_CHARS = [
  { id:'amb', name:K_('Ambitious##a character'), say:K_('Wants to start and to win.') },
  { id:'loy', name:K_('Loyal##a character'), say:K_('Patient, and slow to leave.') },
  { id:'hot', name:K_('Hot-Headed##a character'), say:K_('Quick to sulk, quick to forgive.') },
  { id:'pro', name:K_('Professional##a character'), say:K_('Never lets it show on the pitch.') },
];
const CLUB_MOODS = { happy:K_('Happy##a player’s mood'), fine:K_('Fine##a player’s mood'), low:K_('Unhappy##a player’s mood'), out:K_('Wants Out##a player’s mood') };
const clubCharOf = (job, m) => CLUB_CHARS[clubIdHash(`${job.seed}/char/${m.id}`) % CLUB_CHARS.length];
const clubMoodOn = job => !hcKidsOn() && clubMoneyBand(job) !== 'none';
const clubMoodFloor = job => (clubMoneyBand(job) === 'full' ? CLUBF.lo : CLUBF.out + 1);   // Juniors: Unhappy at the worst
const clubMoodStep = v => (v >= CLUBF.happy ? 'happy' : v <= CLUBF.out ? 'out' : v <= CLUBF.low ? 'low' : 'fine');
/* How a player feels, a key of CLUB_MOODS: Fine where there is none of it. */
const clubMoodOf = (job, m) => (clubMoodOn(job) ? clubMoodStep(Math.max(m.md | 0, clubMoodFloor(job))) : 'fine');
const clubMoodLow = (job, m) => ['low', 'out'].includes(clubMoodOf(job, m));
const clubMoodOut = (job, m) => clubMoodOf(job, m) === 'out';   // signs nothing (clubRenewSet, clubExtendWhy, clubAssist)
const clubMoodAsk = (job, m) => (clubMoodLow(job, m) ? 1 + CLUBF.ask : 1);
function clubMoodSet(m, v, lo) { if (v) m.md = v; else delete m.md; if (lo) m.lo = lo; else delete m.lo; }
/* A player's claim to their shirt against whoever started in it: 2 better, 1 as good or close, 0 none. Their form and fitness that day apart. */
function clubMoodClaim(job, m, on) {
  if (!on) return 0;
  const gap = hcRating({ ...on, form:0, fit:0, knock:false }, m.pos) - hcOverall(m), c = clubCharOf(job, m).id;
  return gap < 0 ? 2 : gap <= CLUBF.near[c] - (m.age < CLUBF.young ? 2 : 0) ? 1 : 0;
}
/* A game done (hcRecord, before its knocks): everyone's mood moved on. xi: the ids by shirt; res 1, 0 or -1; run: the games lost running, this one in.
   The news it makes, the worst first: [line, player]. */
function clubMoodGame(job, xi, run) {
  if (!clubMoodOn(job)) return [];
  const here = new Set(job.squad || []), floor = clubMoodFloor(job), news = [];
  for (const m of job.pool) {
    const c = clubCharOf(job, m).id, was = clamp(m.md | 0, floor, CLUBF.hi), started = xi.includes(m.id), hot = c === 'hot' ? CLUBF.hot : 0;
    let v = was, lo = m.lo | 0;
    if (started) {
      lo = 0;
      v = c === 'amb' && run >= CLUBF.run ? Math.min(was, Math.max(CLUBF.out + 1, was - 1)) : was + (was < 0 ? CLUBF.up + hot : 1);
    } else if (m.knock || !here.has(m.id)) {}            // hurt, given the game off, or away with the nation
    else {
      lo++;
      const claim = clubMoodClaim(job, m, hcMan(job, xi[m.pos - 1]));
      if (!claim) v = was + Math.sign(-was);
      else if (lo > 1 && (lo - 2) % CLUBF.every[2 - claim] === 0) { v = was - 1 - (lo % 4 ? 0 : hot); if (claim < 2) v = Math.max(v, Math.min(was, CLUBF.out)); else if (v === CLUBF.out) v--; if (c === 'loy') v = Math.min(was, Math.max(CLUBF.out + 1, v)); }
    }
    v = clamp(v, floor, CLUBF.hi);
    clubMoodSet(m, v, Math.min(99, lo));
    const a = clubMoodStep(was), b = clubMoodStep(v);
    if (b === 'low' && (a === 'fine' || a === 'happy')) { if (c !== 'pro') m.form = Math.max(-1, m.form - 1); news.push([CLUB_NEWS.low, m]); }
    if (b === 'out' && a !== 'out') news.unshift([CLUB_NEWS.out, m]);
  }
  return news;
}
/* What it adds to the mood a seven kicks off with. */
function clubMoodTeam(job, s) {
  if (!s || !clubMoodOn(job)) return 0;
  const T = CLUBF.team, up = s.xi.filter(id => { const m = hcMan(job, id); return m && clubMoodOf(job, m) === 'happy'; }).length, down = job.pool.filter(m => clubMoodLow(job, m)).length;
  return clamp(T.up*up - T.down*down, T.min, T.max);
}
/* The players' year done, before the asks (clubContractsOpen): one who Wants Out, kept out by someone as good or better, and is now one of the best
   seven, has the shirt to win and will sign (Unhappy). CLUBF.out itself is kept for them: one a worse player kept out, or who Wants Out over an answer
   (clubAskFeel, src/club-ask.js), is always lower, and will not. */
function clubMoodClose(job) {
  if (!clubMoodOn(job)) return;
  const seven = clubBestSeven(job);
  for (const m of job.pool) if ((m.md | 0) === CLUBF.out && seven.has(m.id)) clubMoodSet(m, CLUBF.out + 1, m.lo | 0);
}
/* Start Season (clubContractsDone): the summer halves it. */
function clubMoodSummer(job) { for (const m of job.pool) clubMoodSet(m, Math.trunc((m.md | 0)/2), 0); }
/* Why, in a line under the word on the player's sheet. */
function clubMoodWhy(job, m) {
  const lo = m.lo | 0, run = job.talk ? job.talk.run | 0 : 0, low = clubMoodLow(job, m);
  const owed = clubAskOwes(job, m.id); if (owed) return T_('Promised a start by Round {0}.', owed.by + 1);   // src/club-ask.js
  if (lo > 1 && (low || (m.md | 0) < 0)) return TN_(lo, 'Left out {0} game running.', 'Left out {0} games running.');
  if (low) return clubCharOf(job, m).id === 'amb' && run <= -CLUBF.run ? T_('Fed up with losing.') : T_('Still sore, but coming round.');
  if (clubMoodOf(job, m) === 'happy') return lo ? T_('Happy after your talk.') : T_('Enjoying a run in the team.');
  return T_('Nothing to complain about.');
}
/* The save's, put right (cleanClub): anything broken is a mood of nothing. */
function clubMoodClean(job, raw) {
  const by = new Map((Array.isArray(raw) ? raw : []).filter(m => m && typeof m === 'object').map(m => [m.id, m]));
  for (const m of job.pool) { const r = by.get(m.id) || {}; clubMoodSet(m, hcIntOf(r.md, CLUBF.lo, CLUBF.hi) ?? 0, hcIntOf(r.lo, 0, 99) ?? 0); }
}

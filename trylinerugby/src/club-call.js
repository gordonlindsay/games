/* =========================================================
   Club mode, Club 3: the Call and both jobs (the plan's PR 8 and its section 3 in docs/head-coach/, as the owner's decisions of 21 and 22
   Dec 2026 amend them: "Tests woven into the club calendar", "both jobs can be held at once"). No money here (Club 4).

   - Union Watch (club.uw, 0 to 100): at each season's end (clubAdvance) promotion +40, the league title +20, the board's target met +10,
     beaten by 3 places or more +10 more, relegation -30, the sack back to 0 (CLUB_UW; a county cup's +10 waits for the cup). Kept in the
     save; shown as a bar under the club's card, and on the club's own page with its rule. An interview moves the bar a little (hcIvRep,
     src/coach-interview.js), never past what the league holds; the seasons' own points, and with them the Call, are worked out without it.
   - The Call (club.offered): at a close season once the bar is at 100, never before the end of season 2, and never while you already
     coach a nation. Take Both Jobs starts the national job exactly as Coach a Nation does (hcNew), from the next Championship, marked
     via 'club' with the club season its year 1 falls in (base); your union's own side in the club's category, or, for a union with none,
     a pick of the twelve (as Career's call-up). Not Yet drops the bar to 60, and the Call comes back when it reaches 100 again. Skip Ahead
     always stops for it.
   - One calendar (the owner: "Tests fall in the club calendar the way the real calendar runs, not in separate blocks"): every club season
     has five Test weeks, the Championship's, from about 45% of the way through its rounds (clubTestStart); the league carries on through
     them, but at most a third of a season's rounds are played in them (CLUB_CALL.part): in a short league (under 15 rounds) some Tests have
     a week to themselves, with no league round (clubTestsWithRound; the review of Club 3, 23 Dec 2026: on Kids, Japan's six-club league had
     all five of its rounds in Test weeks, so with both jobs a season passed with no club game to play). The Summer Tests or the World Cup come after the league's last round, as the real tours do; then one close season for both.
     Each job's next step has a place in that calendar (clubKeyOf, hcKeyOf: the club season and the week), and the earlier goes first
     (clubNext), the Test before the club game of its week. With both jobs you manage the Test, and that week's club game plays itself
     from your plan (the team sheet as you left it, else Pick For Me), as Instant does, with no bonus (clubWeekSweep). Neither job's step
     can be taken out of turn (clubTurnOk, read by the engine's Play, Instant, Announce Squad, Continue and Start Season).
   - Called up: in a Test week the clubs of the top two levels lose their internationals. Your own club's best men (two at the top level,
     one at the level under it) miss that week's game (clubCalledUp: out of the squad, so neither Pick For Me nor the team sheet can pick
     them); every rival there is weaker that week by CLUB_CALL.dip (clubDipAt) in its game with you (two rivals playing each other lose the
     same on both sides, so the rest of the round is left as it was). Every season, with or without the national job: the real calendar
     runs either way.
   - A close season for both (clubNewSeason): Start Season N starts the club's season and the nation's year together (hcNewYear does the
     same from the nation's screen). Sacked at the club with the national job held: the three clubs ask you at once, and the one you take
     waits in its close season for the nation's summer, so the close season is still one. Losing the club keeps the nation, still
     joined (the sack, or Start Fresh at the club: the owner, 23 Dec 2026). Between the clubs after Start Fresh the nation plays on by itself,
     its own hub and its own Skip Ahead, from where its year stands; the next club joins it there (clubJoinAt): in the season the nation is
     in while none of that year's Tests are played, else, as after the sack, waiting in its close season for the nation's year to end.
     Nothing of the nation's year is lost, skipped or played twice, and there is no Call while it is held. With the Full Game since lost, the
     next club is season 1's six free games by itself, and the nation keeps its own calendar. Ending the national job keeps the club, its Union Watch from 0.
   A national job started directly (Coach a Nation) keeps its own calendar, exactly as before: only a job the Call gave (via 'club') is
   woven in.
   ========================================================= */
const CLUB_UW = { up:40, title:20, cup:10, met:10, beat:10, four:30, down:-30, max:100, back:60, from:2, by:3, show:4, wait:70, rung:10 };   // by: places better than the target for the extra +10; show, four: a finish in the top so many of the top league, and what it is worth; wait: the most without one, rung less for each league under the one below the top
const CLUB_CALL = { at:0.45, tests:5, part:3, last:999, men:{ top:2, next:1 }, dip:{ top:0.5, next:0.25 } };   // at: the share of the season's rounds before the first Test week; part: at most one round in this many is in a Test week; last: the last season a club's save can be in (clubNew, clubWorldClean); dip: pips off a rival's row in a Test week
const CLUB_TEST_ROUNDS = [[], [2], [1, 3], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4]];   // which of the five Tests (0 to 4) have a league round in their week, by how many do
const CLUB_CALL_STOP = K_('The Call has come.');
let clubAutoOn = false;                                // a Test week's club game playing itself (clubWeekSweep): the turn is the club's

/* ---------- both jobs ---------- */
const clubLinked = () => !!(typeof clubJob !== 'undefined' && clubJob && headCoach && headCoach.via === 'club');
/* The club season a national year falls in: its year 1 is the season after the Call (base). */
const hcSeasonOf = hc => Math.max(1, hc && Number.isInteger(hc.base) ? hc.base : 1) + (hc ? hc.year : 1) - 1;
/* The Championship's Tests with a league round in their week, in a season of n rounds: all five from 15 rounds up, else a third of n. */
const clubTestsWithRound = n => CLUB_TEST_ROUNDS[clamp(Math.floor(n/CLUB_CALL.part), 0, CLUB_CALL.tests)];
/* The first round in a Test week, in a season of n rounds: about 45% of the way through, all of them within the season. */
const clubTestStartOf = n => clamp(Math.round(n*CLUB_CALL.at), 0, Math.max(0, n - clubTestsWithRound(n).length));
const clubRoundsOf = (job, i = clubYour(job)) => clubFixtures(job, Math.max(0, i)).length;
const clubTestStart = job => clubTestStartOf(clubRoundsOf(job));
/* Which Championship weekend round r is in a division of n rounds: 0 to 4, or -1 for a week without a Test. */
const clubTestWeekOf = (r, n) => clubTestsWithRound(n)[r - clubTestStartOf(n)] ?? -1;
const clubTestWeek = (job, r) => clubTestWeekOf(r, clubRoundsOf(job));
/* A rival's internationals away in a Test week: pips off its row, at the top two levels only. */
function clubDipAt(job, i, r, n) {
  const lvl = job.chain.length - 1 - i;
  if (lvl > 1 || clubTestWeekOf(r, n) < 0) return 0;
  return lvl === 0 ? CLUB_CALL.dip.top : CLUB_CALL.dip.next;
}
/* A side with pips off its row, spread over its five abilities (as a club's drift is, clubRowOf). */
function clubDipped(t, pips) {
  if (!pips) return t;
  const out = { ...t };
  for (const [k] of ABILITIES) out[k] = clamp(abilityOf(t, k) - pips/ABILITIES.length, 1, 5);
  return out;
}
/* Your men called up for round r: the best by Overall (none knocked), two at the top level and one at the level under it, in a Test week. */
function clubCalledUp(job, r) {
  const i = clubYour(job), top = job.chain.length - 1;
  if (i < 0 || i < top - 1 || clubTestWeek(job, r) < 0) return [];
  const want = i === top ? CLUB_CALL.men.top : CLUB_CALL.men.next;
  return job.pool.filter(m => !m.knock).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id).slice(0, want).map(m => m.id);
}

/* ---------- the calendar ---------- */
/* A step's place: [club season, week]. The club's: its next round (a round number is its week), the season's end after the league
   (80), the sack's three clubs (81), the close season (99, the season just played). */
function clubKeyOf(job) {
  if (job.stage === 'tests') { const f = clubAhead(job); return [job.year, f ? f.round : 79]; }
  if (job.stage === 'done') return [job.year, 80];
  if (job.stage === 'sacked') return [job.year - 1, 81];
  return [job.year - 1, 99];
}
/* The nation's: the Championship's Squad Day before its first Test week, each Test just before its week's club round (one with a week to
   itself before the next round), its end after the fifth; the Summer Tests or the World Cup after the league (90 on), their end (96); the close season (99). */
function hcKeyOf(hc, job) {
  const S = hcSeasonOf(hc), n = clubRoundsOf(job), c0 = clubTestStartOf(n), weeks = clubTestsWithRound(n), champ = hc.win === 'champ', k = hc.season ? hc.season.round : 0;
  if (hc.stage === 'close') return [S, 99];
  if (hc.stage === 'squad') return [S, champ ? c0 - 0.5 : 90];
  if (hc.stage === 'tests') return [S, champ ? c0 + weeks.filter(w => w < k).length - 0.25 : 91];
  return [S, champ ? c0 + weeks.length - 0.5 : 96];
}
const clubKeyLess = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
/* Is the nation's step next? Only with both jobs held; on a tie (the close season) the club's comes first, and starts both. */
const clubNationDue = () => clubLinked() && clubKeyLess(hcKeyOf(headCoach, clubJob), clubKeyOf(clubJob));
/* What comes next across both jobs: { job:'nation' | 'club', stage, f } (f the fixture, or null). */
function clubNext() {
  const job = clubJob; if (!job) return null;
  if (clubNationDue()) return { job:'nation', stage:headCoach.stage, f:hcAhead(headCoach) };
  return { job:'club', stage:job.stage, f:job.stage === 'tests' ? clubAhead(job) : null };
}
/* The club's next game is a Test week's and that week's Test is played: it plays itself. */
function clubWeekAuto(job = clubJob) {
  if (!clubLinked() || job !== clubJob || job.stage !== 'tests') return false;
  const f = clubAhead(job); if (!f) return false;
  const k = clubTestWeek(job, f.round); if (k < 0) return false;
  const hc = headCoach, S = hcSeasonOf(hc);
  if (S !== job.year) return S > job.year;
  return hc.win !== 'champ' || hc.stage === 'done' || hc.stage === 'close' || (hc.stage === 'tests' && !!hc.season && hc.season.round > k);
}
/* Whose turn: a job's step taken out of the calendar's order is refused (the engine's Play, Instant, Announce Squad, Continue). */
function clubTurnOk(hc) {
  if (!hc || !clubLinked()) return true;
  if (hc === headCoach) return clubNationDue();
  if (hc === clubJob) return !clubNationDue() && (clubAutoOn || !clubWeekAuto(hc));
  return true;
}
/* Can the club's next season start? With both jobs: once the nation's year is over too (its close season), or already the new season's. */
function clubSeasonReady(job = clubJob) {
  if (!clubLinked() || job !== clubJob) return true;
  const S = hcSeasonOf(headCoach);
  return S >= job.year || (headCoach.stage === 'close' && S === job.year - 1);
}
/* A Test week's club games, each played by itself from your plan (Instant, no bonus), the card on screen kept as it was and told of them
   (week: the score as a line). The cards, or none. most: how many of them (one, where each is to be seen: clubWeekFirst, and Automatic). */
function clubWeekSweep(most = CLUB_CALL.tests) {
  const job = clubJob, cards = [];
  if (practice || !clubLinked() || job.live) return cards;
  const keep = hcLast, hush = hcHush;
  clubAutoOn = true; hcHush = true;
  try {
    for (let g = 0; g < most && clubWeekAuto(job); g++) { clubAskSeat(job); const c = hcSim('instant', job); if (!c) break; cards.push(c); }
  } finally { clubAutoOn = false; hcHush = hush; hcLast = keep; }
  if (cards.length) {
    if (keep && keep.kind !== 'club') { const c = cards[cards.length - 1]; keep.week = clubWeekLine(c); keep.weekOf = { opp:c.sides[1].id, home:!!c.home, us:c.us, them:c.them }; const back = cards.find(x => x.said); if (back && !keep.said) keep.said = back.said; }   // weekOf: the same with no words in it, for a card kept until it is seen (hcLeftKeep); said: what you told the press about the club, come back with its game, which has no card of its own
    if (!hush) save();
  }
  return cards;
}
const clubWeekLine = c => { const me = sideName(c.sides[0]), them = sideName(c.sides[1]); return c.home ? `${me} ${c.us} – ${c.them} ${them}` : `${them} ${c.them} – ${c.us} ${me}`; };

/* ---------- Union Watch and the Call ---------- */
/* A season's points (clubOutcome's o), or null for the sack (back to 0). */
function clubUwPoints(o) {
  if (!o || o.verdict === 'sack') return null;
  let v = 0;
  if (o.up) v += CLUB_UW.up;
  if (o.champion) v += CLUB_UW.title;
  if (o.met) v += CLUB_UW.met;
  if (o.target && o.place <= o.target.place - CLUB_UW.by) v += CLUB_UW.beat;
  if (o.top && o.place <= CLUB_UW.show) v += CLUB_UW.four;
  if (o.down) v += CLUB_UW.down;
  return v;
}
/* Something shown at the top (the owner, 26 Dec 2026: a nation called a coach in the second league up from the bottom, "not realistic"): a season in the
   pyramid's top league finished in its first CLUB_UW.show, a title among them. i, place: that season's; n: the leagues of the chain. */
const clubUwShown = (i, place, n) => i === n - 1 && place > 0 && place <= CLUB_UW.show;
/* The most the bar holds without one: CLUB_UW.wait in the top two leagues, CLUB_UW.rung less for each one under them (England's seven: 20, 30, 40, 50, 60, 70, 70). */
const clubUwMost = (i, n) => CLUB_UW.wait - CLUB_UW.rung*Math.max(0, n - 2 - i);
function clubUwOn(job, o) {
  const v = clubUwPoints(o), was = job.uw | 0, n = job.chain.length, i = o && Number.isInteger(o.i) ? o.i : clubYour(job);
  job.uw = v == null ? 0 : clamp(was + v, 0, clubUwShown(i, o.place, n) ? CLUB_UW.max : Math.max(was, clubUwMost(i, n)));
  return job.uw;
}
/* As a save is read: one from before that rule may hold more than its league does now, and a Call waiting in it. The bar comes down to what its league holds,
   and the Call goes unless the season just played earned it. A nation already coached is left alone. */
function clubUwClean(job) {
  const n = job.chain.length, H = job.history || [], h = H[H.length - 1], shown = x => !!x && clubUwShown(x.i, x.place, n);
  if (!H.some(shown)) job.uw = Math.min(job.uw, clubUwMost(clubYour(job), n));
  if (job.offered && !(h && h.year === job.year - 1 && shown(h))) job.offered = false;
}
/* The nations that can call: the union's own side in the club's category, else the twelve (Career's call-up by residence). */
function clubCallNations(job = clubJob) {
  const cat = job && job.cat === 'women' ? 'women' : 'men', own = job ? hcNationOf(job.union, cat) : null;
  return own ? [own] : natList(cat).filter(t => !t.legend && hcNationOf(t.id, cat));
}
/* After the season's end has opened the close season: the Call, at 100, from season 2's end on, with no national job held. */
function clubCallCheck(job, o) {
  job.offered = !!(job.stage === 'close' && !headCoach && (job.uw | 0) >= CLUB_UW.max && o && o.year >= CLUB_UW.from && clubUwShown(o.i, o.place, job.chain.length) && clubCallNations(job).length);
  return job.offered;
}
/* The Call waiting to be answered: never on screen while a nation is held (the review of Club 3: one started from Manage with the Call
   waiting left the Call up, its Take Both Jobs doing nothing). It is back if that job is ended in the same close season. */
const clubCallWaiting = job => !!(job && job.stage === 'close' && job.offered && !headCoach);
/* Take Both Jobs: the national job, as Coach a Nation starts it, its year 1 the next club season. nat: the pick of the twelve, where the
   union has no side of its own. */
function clubCallTake(nat) {
  const job = clubJob;
  if (practice || !job || job.stage !== 'close' || !job.offered || headCoach) return false;
  const opts = clubCallNations(job), t = opts.find(x => x.id === nat) || opts[0];
  if (!t) return false;
  const hc = hcNew({ nat:t.id, cat:job.cat, seed:(job.seed ^ Math.imul(job.year + 3, 0x9E3779B1)) >>> 0 });
  if (!hc) return false;
  hc.via = 'club'; hc.base = job.year;
  headCoach = hc; job.offered = false; hcLast = null;
  save();
  return true;
}
function clubCallNotYet() {                            // Not Yet: the bar back to 60, the Call again at 100
  const job = clubJob;
  if (practice || !job || !job.offered) return false;
  hcIvUwOut(job); job.offered = false; job.uw = CLUB_UW.back;
  save();
  return true;
}
/* A new club while the nation the Call gave is held (after Start Fresh): { year, wait }, the season it joins in and whether it waits in its
   close season for the nation's year to end. The nation's own season while none of its year's Tests are played, the next one after that.
   null with no such nation: season 1, by itself, a nation started directly beside it or not. null too where the two could not play on
   together, and the nation then carries on by itself (clubStart): the Full Game not owned (bought once, since lost: both jobs are its, and a
   new club is always free, season 1 with its six games), or a season past the calendar's last (a damaged save). */
function clubJoinAt() {
  const hc = headCoach; if (!hc || hc.via !== 'club' || (typeof storeHas === 'function' && !storeHas('coach'))) return null;
  const S = hcSeasonOf(hc), unplayed = hc.win === 'champ' && (hc.stage === 'squad' || (hc.stage === 'tests' && !(hc.season && hc.season.round)));
  const year = unplayed ? S : S + 1;
  return year > CLUB_CALL.last ? null : { year, wait:!unplayed };
}
/* The national job on its own calendar for good: where a damaged save cannot say which season it is in (clubJobsFix), or the next club cannot
   join it (clubJoinAt). The national job
   ended: the club carries on, its Union Watch from 0 (clubNationGone). */
function clubUnlinkNation() { if (headCoach && headCoach.via === 'club') { delete headCoach.via; delete headCoach.base; } }
/* As a save is read (restore, src/persistence.js): the two jobs' calendars made to agree. A nation the Call gave with no club in the save is
   between clubs (Start Fresh), and stays joined; one whose club could not be read (lost) carries on by itself; one whose years are not the club's is put in step with the
   club's season, or carries on by itself where it cannot be. A sound save is left as it is. */
function clubJobsFix(lost = false) {
  const hc = headCoach, job = clubJob; if (!hc || hc.via !== 'club') return;
  if (!job) { if (lost) clubUnlinkNation(); return; }
  const S = hcSeasonOf(hc), over = job.stage === 'close' || job.stage === 'sacked';   // over: the nation may still be in the season just played
  if (S === job.year || (over && S === job.year - 1)) return;
  const base = (over && hc.stage === 'close' ? job.year - 1 : job.year) - hc.year + 1;
  if (base >= 1) hc.base = base; else clubUnlinkNation();
}
function clubNationGone() { if (clubJob) { hcIvUwOut(clubJob); clubJob.uw = 0; clubJob.offered = false; } }

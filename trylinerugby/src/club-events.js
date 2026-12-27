/* =========================================================
   Club mode: match-day ideas and fundraising (the owner, 25 Dec 2026, asked how a club should bring money in: "Match-day ideas, Fundraising events").
   The rules only. In Ovals (src/club-money.js), never real money; each has something given for what it brings, and all of it is said first.

   - A match-day idea (CLUBE.ideas): one for each home game, picked at any time before it, changed or dropped as often as you like until then
     (job.idea). It counts as that game is booked (clubIdeaGame), and then rests for CLUBE.rest of your home games, so they go round.
   - Fundraising (CLUBE.funds): each once a season, at least CLUBE.gap of your games apart, done at once (clubFundGo). What the auction brings is drawn from
     the seed and the year, so a reload never changes it; its least and most are said, and it can lose a little.
   - Only where the full money game is on, in the season, with no game under way (clubEventsWhy). Automatic picks none.
   The save: idea { r (your home games played as it was picked), id }, ideas { id: your home games played when it was last used }, funded { id: your games played }.
   ========================================================= */
const CLUBE = {
  rest:3, gap:4,
  ideas:{ barbecue:{ gain:0.1 }, cakes:{ gain:0.07 }, reunion:{ gain:0.03, mood:1 }, free:{ gain:-0.08, crowd:1.12, mood:1 }, show:{ gain:0.15, mood:-1 } },   // money in W; crowd: times the tickets' (never past the ground); mood: the squad's for that game, as a dilemma's
  funds:{ quiz:{ gain:0.2 }, run:{ gain:0.35, tired:3 }, auction:{ gain:[-0.1, 0.7] } },   // tired: how many of your seven it leaves Tired
};
const CLUB_IDEAS = Object.keys(CLUBE.ideas), CLUB_FUNDS = Object.keys(CLUBE.funds);
const clubEventsWhy = job => (clubMoneyBand(job) !== 'full' || !clubPriced(job) ? 'none' : job.stage !== 'tests' ? 'stage' : '');
const clubEventMoney = (job, by, co = clubLv(job, 'co')) => { const v = by*clubUnit(job)*(by > 0 ? CLUBW.ads[co - 1] : 1); return Math.round(v/10)*10; };   // what comes in with the commercial manager's part, what goes out without
const clubHomesPlayed = job => clubHomes(job).filter(g => job.mine && job.mine[g.r]).length;
/* The idea picked for the next home game, or null; and how many home games one still rests (0: ready). */
const clubIdeaOn = job => (job.idea && !clubEventsWhy(job) && clubNextHome(job) >= 0 && job.idea.r === clubHomesPlayed(job) && CLUBE.ideas[job.idea.id] ? job.idea.id : null);
const clubIdeaRest = (job, id) => { const at = (job.ideas || {})[id]; return at == null ? 0 : Math.max(0, at + 1 + CLUBE.rest - clubHomesPlayed(job)); };
function clubIdeaPick(id) {                            // the one picked again drops it
  const job = clubJob; if (practice || !job || job.live || clubEventsWhy(job) || !CLUBE.ideas[id] || clubNextHome(job) < 0 || clubIdeaRest(job, id)) return false;
  if (clubIdeaOn(job) === id) delete job.idea; else job.idea = { r:clubHomesPlayed(job), id };
  save(); return true;
}
/* The next home crowd's part from the idea picked, for the screens (clubTickets, src/club-works.js), and from what was said in an interview (hcIvCrowd, src/coach-interview.js). */
const clubIdeaCrowd = job => ((CLUBE.ideas[clubIdeaOn(job)] || {}).crowd || 1)*hcIvCrowd(job);
/* A home game booked (clubMoneyGame, before its tickets): the crowd's part, its money, and its rest begun. */
function clubIdeaGame(job) {
  const said = hcIvCrowdGame(job), id = clubIdeaOn(job); if (!id) { delete job.idea; return said; }   // picked, then Kids or Minis switched on: gone with its game
  const x = CLUBE.ideas[id]; job.ideas = { ...job.ideas, [id]:clubHomesPlayed(job) }; delete job.idea;
  if (x.gain > 0) clubBook(job, 'events', clubEventMoney(job, x.gain)); else clubBook(job, 'extras', -clubEventMoney(job, x.gain));
  return (x.crowd || 1)*said;
}
/* What the idea does to the squad's mood, for the next game if it is that home game (hcMoodNow, src/coach.js). */
function clubIdeaMood(job) { const id = clubIdeaOn(job), x = id && CLUBE.ideas[id], f = x && x.mood ? clubAhead(job) : null; return f && f.home === 0 ? CLUBQ.mood*x.mood : 0; }
/* Fundraising: how many of your games until one can be held (0: now), or -1 done this season; what it brings, [least, most]. */
function clubFundWait(job, id) { const F = job.funded || {}; if (F[id] != null) return -1; const last = Math.max(-99, ...Object.values(F)); return Math.max(0, last + CLUBE.gap - clubGames(job)); }
const clubFundRange = (job, id) => { const g = CLUBE.funds[id].gain; return (Array.isArray(g) ? g : [g, g]).map(v => clubEventMoney(job, v, clubLvPaid(job))); };
function clubFundGo(id) {                              // { got, tired:[names] }, or null
  const job = clubJob; if (practice || !job || job.live || clubEventsWhy(job) || !CLUBE.funds[id] || clubFundWait(job, id)) return null;
  const [a, b] = clubFundRange(job, id), got = a === b ? a : Math.round((a + (b - a)*driftRng(clubSeedFor(job.seed, job.year, 95, CLUB_FUNDS.indexOf(id), 0))())/10)*10, tired = [];
  if (got > 0) clubBook(job, 'events', got); else if (got < 0) clubBook(job, 'extras', -got);
  const s = hcSheet(job); for (const p of (s ? s.xi : []).map(q => hcMan(job, q)).filter(q => q && !(q.fit | 0) && !q.knock).slice(0, CLUBE.funds[id].tired || 0)) { p.fit = 1; tired.push(hcName(p)); }
  job.funded = { ...job.funded, [id]:clubGames(job) };
  save(); return { got, tired };
}
const clubEventsOver = job => { delete job.idea; delete job.ideas; delete job.funded; };   // as a season opens or ends
function clubEventsClean(job, c) {
  if (job.stage !== 'tests' && job.stage !== 'done') return;
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), pick = (v, ids, hi) => { const o = Object.fromEntries(ids.filter(k => Number.isInteger(obj(v)[k]) && v[k] >= 0 && v[k] <= hi).map(k => [k, v[k]])); return Object.keys(o).length ? o : null; };
  const a = pick(c.ideas, CLUB_IDEAS, clubHomesPlayed(job)), b = pick(c.funded, CLUB_FUNDS, clubGames(job)); if (a) job.ideas = a; if (b) job.funded = b;
  const i = obj(c.idea); if (CLUB_IDEAS.includes(i.id) && i.r === clubHomesPlayed(job)) job.idea = { r:i.r, id:i.id };
}

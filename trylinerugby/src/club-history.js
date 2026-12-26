/* =========================================================
   Club history (the owner, 24 Dec 2026: "history first"; docs/head-coach/Club mode plan.md): the club's records, its Hall of Fame and the
   season-end paper. All of it fills itself from what the game already counts, draws no random number and is read by nothing a match, the
   money or the board uses. Its screens are src/ui-club-history.js.

   - Only games for you count. A new squad's players come with games already behind them (caps), so each player's games since you took over
     are counted apart (g on the player); his tries, tackles and goals (t) have only ever been counted under you.
   - Records: the most games, tries, tackles and goals of anyone who has played for you, still here or gone; the biggest win, the longest
     unbeaten run (it goes on from one season to the next), the highest finish (the level first, then the place) and the highest fee paid and
     received. The first to a mark keeps it until it is beaten.
   - Hall of Fame: the best HALL.keep at each shirt, of those who have left (retired, sold, released or let go) with HALL.games or more for
     you, by the game's own count: five a try, two a goal, one a tackle.
   - The paper (news): made as the season ends (clubAdvance), kept in the save until its Continue, so closing the app never loses it. None
     after the sack, and none for a season Skip Ahead plays on past.
   - A new club after the sack starts a history of its own.

   Saved on the job as hist: { p:{ games, tries, tackles, goals: { id, s, n, y } }, win:{ us, them, y }, run:{ now, n, y }, fin:{ k, i, place, n, y },
     paid:{ n, y }, got:{ n, y }, hall:[{ s, pos, g, v }], yr:{ id:[tries, tackles, goals] }, left:{ s, g } | null, news | null }
   y: the season it was set in (0: before the game kept them). id: 0 once he has left. yr: this season's counts. late: only on a save from
   before it, taken up part way through this season. left: who has left since the
   season began, the one with the most games. A save from before it is filled in from what it does hold (clubHistClean).
   ========================================================= */
const HALL = { games:40, keep:3, worth:[5, 1, 2], run:3 };   // worth: a try, a tackle, a goal (the order of a player's t); run: the shortest unbeaten run the paper calls a record
const CLUB_REC = ['games', 'tries', 'tackles', 'goals'];
const CLUB_REC_NAMES = { games:K_('Most Games'), tries:K_('Most Tries'), tackles:K_('Most Tackles'), goals:K_('Most Goals'), win:K_('Biggest Win'), run:K_('Longest Unbeaten Run'), paid:K_('Highest Fee Paid'), got:K_('Highest Fee Received') };
const CLUB_PAPER = { champ:K_('{0} Are Champions'), up:K_('{0} Go Up'), down:K_('{0} Go Down'), place:K_('{0} Finish {1}##a side and its place in the table, a headline') };

const clubHistNew = () => ({ p:{}, win:null, run:{ now:0, n:0, y:0 }, fin:null, paid:null, got:null, hall:[], yr:{}, left:null, news:null });
const clubHist = job => job.hist || (job.hist = clubHistNew());
const clubCounts = m => [m.g | 0, ...[0, 1, 2].map(i => (m.t && m.t[i]) | 0)];   // his games, tries, tackles and goals for you, in CLUB_REC's order
const clubWorth = t => HALL.worth.reduce((a, w, i) => a + w*(t[i] | 0), 0);

/* A player's counts against the records. year: 0 for what an older save held. */
function clubHistMan(H, m, year) {
  clubCounts(m).forEach((n, i) => {
    const k = CLUB_REC[i], r = H.p[k];
    if (!n || (r && r.id !== m.id && n <= r.n)) return;
    if (r && r.id === m.id) { r.n = Math.max(r.n, n); r.s = hcName(m); }
    else H.p[k] = { id:m.id, s:hcName(m), n, y:year };
  });
}
function clubHistRun(H, us, them, year) {              // a result on the run, and the biggest win
  const R = H.run;
  if (us < them) R.now = 0;
  else if (++R.now > R.n) { R.n = R.now; R.y = year; }
  if (us > them && (!H.win || us - them > H.win.us - H.win.them)) H.win = { us, them, y:year };
}
/* A club game recorded (hcRecord, src/coach.js), once its tallies are in: men the seven by shirt, stats what each did. */
function clubHistGame(job, r, men, stats) {
  const H = clubHist(job);
  clubHistRun(H, r.us, r.them, job.year);
  men.forEach((m, i) => {
    if (!m) return;
    m.g = (m.g | 0) + 1;
    const row = stats && stats['0-' + (i + 1)];
    if (row) { const t = H.yr[m.id] || (H.yr[m.id] = [0, 0, 0]); [row.tries, row.tackles, row.goals].forEach((n, j) => { t[j] += n | 0; }); }
  });
  for (const m of men) if (m) for (const k of CLUB_REC) if (H.p[k] && H.p[k].id === m.id) H.p[k].n = Math.max(H.p[k].n, clubCounts(m)[CLUB_REC.indexOf(k)]);   // the holders' own first, so a player who only draws level never takes a record
  for (const m of men) if (m) clubHistMan(H, m, job.year);
}
/* A player leaving, however he goes, just before he does: the records keep his name, and the Hall of Fame weighs him up. */
function clubHistLeft(job, m) {
  const H = clubHist(job), s = hcName(m), g = m.g | 0;
  clubPairLeft(job, m.id); clubAskLeft(job, m.id); delete H.yr[m.id];           // his partnerships end (src/club-pairs.js), and his season's figures go with him
  for (const k of CLUB_REC) if (H.p[k] && H.p[k].id === m.id) { H.p[k].s = s; H.p[k].id = 0; }
  if (g && (!H.left || g > H.left.g)) H.left = { s, g };
  if (g >= HALL.games) H.hall = clubHallKeep([...H.hall, { s, pos:m.pos, g, v:clubWorth(m.t || []) }]);
}
const clubHallAt = (hall, pos) => hall.filter(x => x.pos === pos).sort((a, b) => b.v - a.v || b.g - a.g).slice(0, HALL.keep);
const clubHallKeep = hall => [1, 2, 3, 4, 5, 6, 7].flatMap(pos => clubHallAt(hall, pos));
/* A fee paid (paid) or received (got): the summer's, so the season about to start's. */
function clubHistFee(job, k, n) { const H = clubHist(job); if (n > 0 && (!H[k] || n > H[k].n)) H[k] = { n, y:job.year }; }
const clubFinBetter = (a, b) => !b || a.i > b.i || (a.i === b.i && a.place < b.place);

/* The season over (clubAdvance), before the year moves on: the finish, and what the paper will say. out: clubOutcome's. */
function clubHistSeason(job, out) {
  const H = clubHist(job), fin = { k:out.k, i:out.i, place:out.place, n:out.n, y:out.year };
  if (clubFinBetter(fin, H.fin)) H.fin = fin;
  const best = H.late === out.year ? null : job.pool.map(m => ({ m, t:H.yr[m.id] || [0, 0, 0] })).filter(x => clubWorth(x.t)).sort((a, b) => clubWorth(b.t) - clubWorth(a.t) || a.m.id - b.m.id)[0];
  const by = best ? best.t.map((n, i) => n*HALL.worth[i]) : [], of = by.indexOf(Math.max(...by));   // what he is named for: whichever of the three counts most for him
  H.news = { year:out.year, place:out.place, n:out.n, say:out.champion ? 'champ' : out.up ? 'up' : out.down ? 'down' : 'place',
    top:best ? { id:best.m.id, s:hcName(best.m), pos:best.m.pos, of:CLUB_REC[of + 1], n:best.t[of] } : null, rec:clubHistNewRec(H, out.year, clubHasMoney(job)), left:null };
  H.yr = {}; delete H.late;
}
/* The record of the season for the paper: one set or beaten in it, the first of these that was. */
function clubHistNewRec(H, y, money) {
  if (H.win && H.win.y === y) return { k:'win', n:H.win.us, m:H.win.them };
  if (H.run.y === y && H.run.n >= HALL.run) return { k:'run', n:H.run.n };
  for (const k of ['tries', 'goals', 'tackles', 'games']) if (H.p[k] && H.p[k].y === y) return { k, n:H.p[k].n };
  if (money) for (const k of ['paid', 'got']) if (H[k] && H[k].y === y) return { k, n:H[k].n };
  return null;
}
/* The close season's retirements done: who left goes in the paper, and the next one starts afresh. */
function clubHistPaper(job) { const H = clubHist(job); if (H.news) H.news.left = H.left; H.left = null; }
const clubHistRead = job => { if (job && job.hist) job.hist.news = null; };   // read, or skipped past

/* ---------- the save ---------- */
/* c: the job as saved; job: as cleaned so far, its pool and results in. With no hist (a save from before it), it is filled in from what
   the save holds: each player's tallies, his games since you took over, this season's results so far and every season's finish at this
   club. Earlier results, fees and the players who had gone were never kept. */
function clubHistClean(job, c) {
  const H = job.hist = clubHistNew(), S = c.hist, obj = x => (x && typeof x === 'object' && !Array.isArray(x) ? x : null), int = hcIntOf;
  if (!obj(S)) { clubHistOld(job, H); return; }
  const at = new Map(job.pool.map(m => [m.id, m])), name = s => nameText(s, SQUAD_SURNAME), yr = y => int(y, 0, 9999) ?? 0, P = obj(S.p) || {};
  for (const k of CLUB_REC) {
    const r = obj(P[k]), s = r && name(r.s), n = r && int(r.n, 1, 99999);
    if (s && n) H.p[k] = { id:at.has(r.id) ? r.id : 0, s, n, y:yr(r.y) };
  }
  const w = obj(S.win), us = w && int(w.us, 1, 999), them = w && int(w.them, 0, 999);
  if (us && them != null && us > them) H.win = { us, them, y:yr(w.y) };
  const R = obj(S.run) || {}, now = int(R.now, 0, 99999) ?? 0;
  H.run = { now, n:Math.max(now, int(R.n, 0, 99999) ?? 0), y:yr(R.y) };
  const f = obj(S.fin), i = f ? job.chain.findIndex(x => x.k === f.k) : -1, place = f && int(f.place, 1, CLUB.max), size = f && int(f.n, 1, CLUB.max);
  if (i >= 0 && place && size) H.fin = { k:f.k, i, place, n:size, y:yr(f.y) };
  for (const k of ['paid', 'got']) { const v = obj(S[k]), n = v && int(v.n, 1, CLUBM.most); if (n) H[k] = { n, y:yr(v.y) }; }
  H.hall = clubHallKeep((Array.isArray(S.hall) ? S.hall : []).slice(0, 60).map(x => obj(x) && { s:name(x.s), pos:int(x.pos, 1, 7), g:int(x.g, HALL.games, 99999), v:int(x.v, 0, 1e6) }).filter(x => x && x.s && x.pos && x.g && x.v != null));
  for (const [id, t] of Object.entries(obj(S.yr) || {})) if (at.has(+id) && Array.isArray(t) && t.length === 3) H.yr[id] = t.map(n => int(n, 0, 9999) ?? 0);
  const gone = x => { const s = obj(x) && name(x.s), g = s && int(x.g, 1, 99999); return g ? { s, g } : null; };
  H.left = gone(S.left);
  if (S.late === job.year && job.stage !== 'close') H.late = job.year;
  const N = job.stage === 'close' ? obj(S.news) : null, year = N && int(N.year, 1, 9999), np = N && int(N.place, 1, CLUB.max), nn = N && int(N.n, 1, CLUB.max);
  if (year && np && nn && Object.hasOwn(CLUB_PAPER, N.say)) {
    const T = obj(N.top), tn = T && int(T.n, 1, 9999), ts = tn && name(T.s), pos = ts && int(T.pos, 1, 7), Q = obj(N.rec), qn = Q && int(Q.n, 1, CLUBM.most);
    H.news = { year, place:np, n:nn, say:N.say, top:pos && CLUB_REC.slice(1).includes(T.of) ? { ...(int(T.id, 1, 1e6) ? { id:T.id } : null), s:ts, pos, of:T.of, n:tn } : null,
      rec:qn && Object.hasOwn(CLUB_REC_NAMES, Q.k) ? { k:Q.k, n:qn, ...(Q.k === 'win' ? { m:int(Q.m, 0, 999) ?? 0 } : null) } : null, left:gone(N.left) };
  }
}
function clubHistOld(job, H) {
  const from = job.from || 1, first = new Map(hcPoolNew(clubNat(job, clubRowOf(job, job.id)), clubSquadSeed(job.seed, from)).men.map(m => [m.id, m]));   // the squad you took over, made again from its seed: the games each came with
  for (const m of job.pool) {
    const was = first.get(m.id), g = Math.max(0, m.caps - (was ? was.caps : 0));
    if (g) m.g = g;
    clubHistMan(H, m, 0);
  }
  for (const r of Object.keys(job.mine).map(Number).sort((a, b) => a - b)) {
    const f = (clubFixtures(job, clubYour(job))[r] || []).find(p => p.includes(job.id)), v = job.mine[r];
    if (f) clubHistRun(H, f[0] === job.id ? v.hs : v.as, f[0] === job.id ? v.as : v.hs, job.year);
  }
  if (Object.keys(job.mine).length && job.stage !== 'close') H.late = job.year;   // part of this season played before anyone's counts were kept: its paper names no top player
  for (const h of job.history) if (h.year >= from && h.i >= 0 && h.place) { const x = { k:h.k, i:h.i, place:h.place, n:h.n, y:h.year }; if (clubFinBetter(x, H.fin)) H.fin = x; }
}

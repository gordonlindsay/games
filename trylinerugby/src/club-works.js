/* =========================================================
   Club mode, Club 6: staff and the ground (the plan's PR 11 in docs/head-coach/ and its section 2, "Staff" and "Ground"). The rules only; the
   screen (src/ui-club-works.js) goes through clubWorks(job), clubStaffMove and clubBuild. Everything is in Ovals (src/club-money.js), never real money.

   - Changed in the close season only, from the season's end to Start Season, as the market is (clubWorksWhy): never on Minis or the Kids level (no
     money), never at a club you have just taken that waits in its close season. What is changed counts from the new season.
   - Staff (job.staff): a scout (sc), a physio (md), media (me) and commercial (co), each at level 1 to 3, paid by the season (CLUBW.pay, in W of the
     level the club plays at): four at level 1 cost what the staff cost before Club 6. Each moves one level a summer, up or down, and back
     again until the season starts. None moves up while the club is in the red; down always.
     The scout: 2 or 3 from the academy a year, then always 3, with better potential at each level; how sure a youngster's stars are (a guess; exact
     from 21; exact); and how many of the other clubs' players the market shows. The physio: fewer knocks, and at level 3 half of those out
     come back Fresh. Media: bigger crowds, and a talk that goes wrong costs less (never past HC.mood). Commercial: more from the ad boards.
   - The ground (job.ground): how many it holds (cap, a step of CLUBW.holds), the pitch, the training centre and the medical room, each level
     1 to 3, built once and paid for at once; one step of each a summer, never past the money there is. A club you take, and one saved before Club
     6, has the ground its level needs (clubGroundNew: room for its crowd in the top three), so nobody lost a crowd to the update.
     Holding more: the crowd is never bigger than the ground, and each step built brings an ad board. The pitch: bigger crowds and fewer knocks at home,
     never how anyone plays. Training: everyone grows a little faster in every layer, never higher. Medical: some knocks do not cost the next game.
   - The price is the plan's, and never under CLUBW.least of the level's W, so nothing pays for itself inside a season at a rich club.
     Upkeep is CLUBM.upkeep W and CLUBW.keep (5%) a season of what you have paid to build.
   - Money never wins a match: nothing here is read by a match. It reaches the pitch by who is fit, how fast players grow and who can be paid.
   - The money game (clubMoneyBand): a season that books nothing (Minis, Kids) has everyone at level 1 and the ground's extras idle (clubLv), as
     nothing is paid for them. What Juniors' near-endless money pays for stays with it: the club's own staff and ground are put by and come back
     with its own money (clubWorksTo).
   - Skip Ahead never hires or builds: it keeps what there is.
   The save: staff { sc, md, me, co }, ground { cap, had (the step it came with), pitch, train, med, paid }, keptW (both, put by while on Juniors'
   money), and in the close season, once something has changed, works { season, staff (as the summer opened), built }.
   ========================================================= */
const CLUBW = {
  pay:[0.5, 1.5, 3],                                   // one role's season by level, in W
  academy:[2, 3, 3], pot:[0, 8, 16], shown:[6, 9, 12], // the scout: the fewest from the academy a year; their potential; the market's list
  knock:[1, 0.75, 0.5], fresh:[0, 0, 0.5],             // the physio: the chance of a knock (of HC.knock); of coming back from one Fresh
  crowd:[1, 1.05, 1.1], talk:[1, 0.75, 0.5],           // media: the crowd; what is left of a talk that went wrong
  ads:[1, 1.15, 1.35],                                 // commercial: the ad boards (a little under its cost with the boards a club starts with, over it once the ground has more)
  usual:[150, 250, 375, 600, 1000, 1600, 2600],        // the usual crowd at each level of the chain
  holds:[300, 500, 900, 1700, 3300],                   // what the ground holds, by step
  pitch:[1, 1.05, 1.1], home:[1, 0.9, 0.8],            // the pitch: the crowd; the chance of a knock at home
  train:[1, 1.04, 1.08], med:[0, 0.25, 0.5],           // training: growth; medical: the chance a knock does not cost the next game
  price:{ cap:[2000, 8000, 20000, 50000], pitch:[3000, 12000], train:[6000, 25000], med:[3000, 12000] },   // each next step, in Ovals
  least:{ cap:[3, 3.5, 3.5, 4], pitch:[2, 3], train:[3, 5], med:[2, 3] },                                  // and never under this, in W
  keep:0.05,                                           // a season's upkeep of what was paid to build
};
const CLUB_STAFF = ['sc', 'md', 'me', 'co'], CLUB_GROUND = ['cap', 'pitch', 'train', 'med'];
const clubStaffNew = () => Object.fromEntries(CLUB_STAFF.map(k => [k, 1]));
const clubUsualCrowd = i => CLUBW.usual[clamp(i, 0, CLUBW.usual.length - 1)];
/* The ground a club at this level has: the first step with room for its crowd in the top three. */
function clubGroundNew(job, i = clubLevel(job)) {
  const need = clubUsualCrowd(i)*CLUBM.top, at = CLUBW.holds.findIndex(h => h >= need), cap = at < 0 ? CLUBW.holds.length - 1 : at;
  return { cap, had:cap, pitch:1, train:1, med:1, paid:0 };
}
function clubWorksNew(job) { job.staff = clubStaffNew(); job.ground = clubGroundNew(job); delete job.works; delete job.keptW; }

/* ---------- what each level does ---------- */
/* The level that counts for a season: 1 in one that books nothing. */
const clubLv = (job, k) => (clubBooks(job) ? (CLUB_STAFF.includes(k) ? (job.staff || {})[k] : (job.ground || {})[k]) || 1 : 1);
/* The scout as the summer opened: who is hired in it starts with the season, so the lists and the stars never change under you. */
const clubScout = job => (clubBooks(job) ? (job.works && job.works.season === job.year ? job.works.staff : job.staff || {}).sc || 1 : 1);
const clubMarketShown = job => CLUBW.shown[clubScout(job) - 1];
/* Is a player of yours known for certain: his stars are his potential's, no guess (hkPotOf, src/ui-coach.js). */
function clubScoutSure(m) {
  const job = clubJob; if (!hcClubMode || !job || !m) return false;
  const lv = clubScout(job); if (lv < 2 || (lv === 2 && m.age < 21)) return false;
  const q = hcMan(job, m.id); return !!q && q.s === m.s;
}
const clubPotStars = pot => (pot >= 90 ? 3 : pot >= 70 ? 2 : 1);
/* A game's knocks (clubFitness, src/club.js): { knock: the chance for a starter, back: that it does not cost the next game, fresh: that he comes back Fresh }. */
const clubCare = (job, home) => ({ knock:HC.knock*CLUBW.knock[clubLv(job, 'md') - 1]*(home ? CLUBW.home[clubLv(job, 'pitch') - 1] : 1), back:CLUBW.med[clubLv(job, 'med') - 1], fresh:CLUBW.fresh[clubLv(job, 'md') - 1] });
const clubTrain = job => CLUBW.train[clubLv(job, 'train') - 1];
const clubTalkSoft = (job, v) => (v < 0 ? v*CLUBW.talk[clubLv(job, 'me') - 1] : v);   // a talk that went wrong, the next game's mood (hcComment, src/coach.js)

/* ---------- the money of it ---------- */
const clubStaffPay = (job, staff = job.staff) => (clubBooks(job) ? CLUB_STAFF.reduce((a, k) => a + CLUBW.pay[((staff || {})[k] || 1) - 1], 0) : CLUBM.staff)*clubUnit(job);   // a season's staff, in Ovals, not rounded (clubMoneyGame shares it out)
const clubUpkeep = job => CLUBM.upkeep*clubUnit(job) + CLUBW.keep*((job.ground || {}).paid || 0);
const clubHolds = job => CLUBW.holds[clamp((job.ground || {}).cap | 0, 0, CLUBW.holds.length - 1)];
const clubBoardsNow = job => clubBoardsN(clubLevel(job)) + Math.max(0, (job.ground ? job.ground.cap - job.ground.had : 0));   // the level's, and one for each step built
const clubAds = job => CLUBM.ads*clubUnit(job)*clubBoardsNow(job)/clubBoardsN(clubLevel(job))*CLUBW.ads[clubLv(job, 'co') - 1];
/* The crowd for the table's part in it (clubCrowd), never more than the ground holds; and the same as a share of the level's usual, for the tickets. */
const clubCrowdNow = (job, by = 1) => Math.min(clubHolds(job), clubUsualCrowd(clubLevel(job))*by*CLUBW.crowd[clubLv(job, 'me') - 1]*CLUBW.pitch[clubLv(job, 'pitch') - 1]);
const clubGate = (job, by = 1) => clubCrowdNow(job, by)/clubUsualCrowd(clubLevel(job));
const clubFull = job => clubUsualCrowd(clubLevel(job))*CLUBM.top*CLUBW.crowd[clubLv(job, 'me') - 1]*CLUBW.pitch[clubLv(job, 'pitch') - 1] > clubHolds(job) + 0.5;   // too small for the crowds a good season brings
/* The next step's price, in Ovals to two figures; 0 with nothing left to build. */
function clubBuildPrice(job, k) {
  const n = k === 'cap' ? job.ground.cap : job.ground[k] - 1, p = CLUBW.price[k][n]; if (!p) return 0;
  const v = Math.max(p, CLUBW.least[k][n]*clubUnit(job)), step = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  return Math.round(v/step)*step;
}

/* ---------- the summer's changes ---------- */
/* Why nothing can be changed now, or '': 'stage' (not the close season), 'none' (no money: Minis, Kids), 'new' (a club just taken, waiting). */
const clubWorksWhy = job => { const w = clubMarketWhy(job); return w === 'red' ? '' : w; };
const clubWorksDid = job => (job.works && job.works.season === job.year ? job.works : { season:job.year, staff:job.staff, built:[] });
function clubWorksMine(job) {
  if (!job.works || job.works.season !== job.year) job.works = { season:job.year, staff:{ ...job.staff }, built:[] };
  return job.works;
}
/* Why a role cannot move a level (d: 1 up, -1 down), or '': shut (clubWorksWhy's), 'end' (level 1 or 3), 'once' (a level moved this summer), 'red'. */
function clubStaffWhy(job, k, d) {
  const shut = clubWorksWhy(job); if (shut) return shut;
  const to = job.staff[k] + d;
  if (to < 1 || to > 3) return 'end';
  if (Math.abs(to - clubWorksDid(job).staff[k]) > 1) return 'once';
  return d > 0 && clubMoneyBand(job) === 'full' && job.funds < 0 ? 'red' : '';
}
function clubStaffMove(k, d) {
  const job = clubJob; if (practice || !job || job.live || !CLUB_STAFF.includes(k) || Math.abs(d) !== 1) return false;
  clubDealsReady(job);
  if (clubStaffWhy(job, k, d)) return false;
  const W = clubWorksMine(job);
  job.staff = { ...job.staff, [k]:job.staff[k] + d };
  if (!W.built.length && CLUB_STAFF.every(q => W.staff[q] === job.staff[q])) delete job.works;   // put back as it was: nothing done
  save();
  return true;
}
/* Why a step cannot be built, or '': shut, 'end' (nothing left), 'once' (one of it built this summer), 'red', 'money' (it costs more than there is). */
function clubBuildWhy(job, k) {
  const shut = clubWorksWhy(job); if (shut) return shut;
  const p = clubBuildPrice(job, k);
  if (clubWorksDid(job).built.includes(k)) return 'once';
  if (!p) return 'end';
  return job.funds < 0 ? 'red' : p > job.funds ? 'money' : '';
}
function clubBuild(k) {
  const job = clubJob; if (practice || !job || job.live || !CLUB_GROUND.includes(k)) return false;
  clubDealsReady(job);
  if (clubBuildWhy(job, k)) return false;
  const p = clubBuildPrice(job, k);
  clubWorksMine(job).built.push(k);
  clubBook(job, 'build', p);
  job.ground = { ...job.ground, [k]:job.ground[k] + 1, paid:job.ground.paid + p };
  save();
  return true;
}
/* Would the next season likely end in the red with this done: the market's own forecast (clubRedAhead), on a copy with the role a level up, or
   the step built and paid for. */
function clubWorksRed(job, k) {
  const staff = CLUB_STAFF.includes(k), p = staff ? 0 : clubBuildPrice(job, k);
  return clubRedAhead(staff ? { ...job, staff:{ ...job.staff, [k]:Math.min(3, job.staff[k] + 1) } } : { ...job, funds:job.funds - p, ground:{ ...job.ground, [k]:job.ground[k] + 1, paid:job.ground.paid + p } });
}
/* All of it for the screen: { why, money, pay (a season's staff), upkeep, crowd (the usual one), holds, full, staff:[{ id, level, was, pay, up, down (why
   not, or ''), more, less (the season's difference) }], ground:[{ id, level, max, price, why, built }] }. */
function clubWorks(job) {
  clubDealsReady(job);
  const did = clubWorksDid(job), W = clubUnit(job), pay = n => Math.round(CLUBW.pay[n - 1]*W);
  return { why:clubWorksWhy(job), money:job.funds, pay:Math.round(clubStaffPay(job)), upkeep:Math.round(clubUpkeep(job)), crowd:Math.round(clubCrowdNow(job)), holds:clubHolds(job), full:clubFull(job),
    staff:CLUB_STAFF.map(id => { const n = job.staff[id]; return { id, level:n, was:did.staff[id], pay:pay(n), up:clubStaffWhy(job, id, 1), down:clubStaffWhy(job, id, -1), more:n < 3 ? pay(n + 1) - pay(n) : 0, less:n > 1 ? pay(n) - pay(n - 1) : 0 }; }),
    ground:CLUB_GROUND.map(id => ({ id, level:id === 'cap' ? job.ground.cap + 1 : job.ground[id], max:id === 'cap' ? CLUBW.holds.length : 3, price:clubBuildPrice(job, id), why:clubBuildWhy(job, id), built:did.built.includes(id) })) };
}
/* The money game changes as a season opens (clubMoneyTo): onto Juniors' money the club's own staff and ground are put by; off it they come back, so
   what near-endless money paid for never comes across. A club that has only had Juniors' money has a new club's, a ground no smaller than it came with. */
function clubWorksTo(job, was, now) {
  if (was === 'simple' && now !== 'simple') {
    const K = job.keptW, had = job.ground && job.ground.had;
    job.staff = K ? { ...K.staff } : clubStaffNew();
    job.ground = K ? { ...K.ground } : clubGroundNew(job);
    if (!K && had > job.ground.cap) job.ground.cap = job.ground.had = had;
    delete job.keptW;
  }
  if (now === 'simple' && was && was !== 'simple') job.keptW = { staff:{ ...job.staff }, ground:{ ...job.ground } };
}

/* ---------- the save ---------- */
/* As a save reads it back (clubMoneyClean, before the money): levels in range, no ground under the one it came with. None in it: four at level 1 and
   the ground the level needs. */
function clubWorksClean(job, c) {
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null), int = (v, lo, hi, or) => (Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : or), top = CLUBW.holds.length - 1;
  const staff = S => Object.fromEntries(CLUB_STAFF.map(k => [k, int(obj(S) ? S[k] : null, 1, 3, 1)]));
  const ground = G => { const fit = clubGroundNew(job); if (!obj(G)) return fit; const had = int(G.had, 0, top, fit.had); return { cap:int(G.cap, had, top, had), had, pitch:int(G.pitch, 1, 3, 1), train:int(G.train, 1, 3, 1), med:int(G.med, 1, 3, 1), paid:int(G.paid, 0, CLUBM.most, 0) }; };
  job.staff = staff(c.staff); job.ground = ground(c.ground);
  if (c.band === 'simple' && obj(c.keptW)) job.keptW = { staff:staff(c.keptW.staff), ground:ground(c.keptW.ground) };
  const D = obj(c.works);
  if (job.stage !== 'close' || !D || D.season !== job.year) return;
  const was = staff(D.staff), built = [...new Set(Array.isArray(D.built) ? D.built : [])].filter(k => CLUB_GROUND.includes(k));
  for (const k of CLUB_STAFF) was[k] = clamp(was[k], job.staff[k] - 1, job.staff[k] + 1);   // never more than a level from where it is
  if (built.length || CLUB_STAFF.some(k => was[k] !== job.staff[k])) job.works = { season:job.year, staff:was, built };
}

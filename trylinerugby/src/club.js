/* =========================================================
   Club mode, Club 2: a playable season (the plan's PR 7 in docs/head-coach/, as the owner's decisions of 21 Dec 2026 amend it).
   The league engine is Club 1's (src/club-world.js); this is the job that plays it, and src/ui-club.js its screens. Club 3
   (src/club-call.js) adds Union Watch, the Call and the one calendar of both jobs; the money is Club 4's (src/club-money.js: income, wages,
   contracts, the board's money target), the transfer market Club 5's (src/club-market.js), the staff and the ground Club 6's
   (src/club-works.js).

   The job (clubJob, the save's field club, cleaned by cleanClub; null with none) is the world's (clubWorldNew: the union, the pyramid, the
   chain, the drift, your results) and the men's, shaped as the national job is (pool, nid, squad, sheet, pref, layer, live, skip, talk, seed,
   year, stage), so the team sheet, a game, the talks, a game left early and the men's own rules (coach-squad.js) run on it unchanged through
   hcJob() (src/coach.js):
   - Starting (clubNew): a union (its own pyramid where the world's leagues give one, else England's), Men or Women (the same clubs, the
     owner's "women use the same clubs"), a floor of that pyramid to start in (the county's own by default) and one of three of its clubs from
     its bottom half by strength, or a club of your own (its name, code and colours, Create Team's pieces) in place of the floor's weakest.
   - The men: 21, made as a national squad is (hcPoolNew) about your club's own row, its first seven fresh and level at that row within
     HC.cal; names from the pyramid's country (CLUB_NAMES_OF). The squad is the whole pool (14 to 24 men): no Squad Day at a club.
   - A season: every league round in order (adults home and away, Kids each club once: the engine's fixtures), a round you sit out passing
     by itself. Each game is the team sheet's Play (you play it), Watch (Stage 5's, src/coach-watch.js, through hcJob() as the rest) or
     Instant (the match model, as a Test's). Your result is recorded with clubRecord, the round's other games are the engine's.
   - Fitness (the owner's decisions: "builds up gradually within a match and over a season ... bites only if a man plays non-stop rather than
     every few games"): a start never makes a club man Tired (clubFitness); his starts in a row (rs) tire him a little faster in the match model
     from the fourth (HCM.load), and Pick For Me rests a man on such a run where another is close (clubPickSeven). Knocks as a Test's.
   - The board (the plan's "The board"): a target as the season opens (clubTargetFor: Win the League or Win
     Promotion for one of the two strongest sevens, Top Half, else Stay Up; a club just promoted always Stay Up), then at the season's end
     met or missed. A strike: 3 places or more below the target (5 for Win Promotion: a near miss is
     forgiven, the owner, 23 Dec 2026, as good signings earned that target and then the sack), relegated when the target was more than staying up, or the floor's bottom
     two; and (Club 4, the full money game only) a season that ends in the red, the money target missed. The first is a warning; a second
     within two seasons the sack; both targets met take one away. Never on Kids (a board that only praises) and never at a club of your
     own (the club is yours).
   - The season's end (clubAdvance): 2 up and 2 down (the engine's clubSeasonEnd), a league won into the cabinet, then the close season (the
     men a year older, retirements, growth and the academy, as the national job's: clubYearEnd), then Start Season N. Sacked: three clubs a
     level down (the same level at the floor) ask you, and you take one; the world goes on, your path with it (jobs).
   - Growth's ceiling: a man grows towards the level his club plays at, and past it by what the training centre brings (CLUBW.high, src/club-works.js),
     never past the chain's top level's mean row plus half a pip
     (CLUBJ.ceil, the plan's "club ceiling row", carried up from National League 1 to the top since the owner put the professional leagues on
     the ladder) and never past the weakest nation of his category, so no club seven is ever above a nation.
   - Skip Ahead (clubSkip): to the next game, the season's end, or 1 to 5 seasons, its assistant picking every seven (Pick For Me), Instant
     playing every game, close seasons running themselves (its contracts: clubAssist). It stops for the board's warning and the sack
     (always), a season ended in the red (always), the Full Game's refusal (always), and, each switchable, promotion or relegation, a
     special skill earned, a 3-star youngster arriving, the contract of one of the squad's best three running out, and the market opening.
   - The store: club mode is the Full Game's ('coach'), the first 6 league games of season 1 free on every tier (storeClubFree); the club is
     then kept, locked, as a national job is.
   Seams for later stages: Stage 6a's Under-20s and retirement (youthIntake, youthPromote, retireRoll
   take clubYearEnd's academy and retirements once merged); Club 3's Tests in the calendar and the Call (the world's clubRounds give the
   weeks). The money reads a club's level and its players' quality, never a result's strength, and no match reads the money.
   ========================================================= */
const CLUBJ = { miss:3, missUp:5, free:6, within:2, jobs:10, trophies:60, ceil:0.5, offers:3, dev:1, near:0.25, rest:[0, 0.15, 0.35] };   // miss, missUp: how many places short of the target is a strike, and of Win Promotion; free: the iPhone's free league games in season 1; within: seasons for a second strike to sack; ceil: the ceiling above the top level's mean row, in pips; dev: how far under the club's row its men's growth tops out, in HC.over (1: at the row, so a bot drifts 0 levels mid-pyramid); near: the board's tie, in rating; rest: how far under Pick For Me reads a man Tired from a knock, and one Spent or due a rest, in pips
const CLUB_NAMES_OF = { eng:'ENG', fra:'FRA', esp:'ARG', ita:'ITA', jpn:'JPN', arg:'ARG', rsa:'RSA', uni:'RSA' };   // the men's names by the pyramid's country (Spain's from the Spanish names Argentina's draw on)
const CLUB_TARGET = { title:K_('Win the League'), up:K_('Win Promotion'), half:K_('Top Half'), stay:K_('Stay Up') };
const CLUB_MOOD = { happy:K_('Happy'), watching:K_('Watching'), warning:K_('Warning') };
const CLUB_NEWS = { debut:K_('First game for {0}'), caps:K_('{0} reaches {1} games'), knock:K_('{0} takes a knock and misses the next game'),
  form:K_('{0} is in form'), low:K_('{0} is unhappy'), out:K_('{0} wants to leave'), owed:K_('{0} was promised a start'), met:K_('Target met: {0}'), missed:K_('Target missed: {0}') };
const CLUB_VERDICT = { met:K_('The board is pleased.'), missed:K_('The board expected more.'), warn:K_('The board has given you a warning.'),
  sack:K_('The board has sacked you.'), kids:K_('The club is proud of the season.'), own:K_('The members want more next season.') };
const CLUB_SKIP_TO = ['game', 'auto', 'season', 1, 2, 3, 4, 5];   // the screen offers the first two (the owner, 25 Dec 2026: "either automatic and prompt for decisions and dilemmas and so on, or skip ahead next game"); the rest are the checks', and an old save's
const CLUB_STOPS = { move:K_('Promoted or Relegated'), star:K_('A Special Skill Earned'), youth:K_('A 3-Star Youngster Arrives'), deal:K_('A Top-Three Contract Ends'), market:K_('The Market Opens') };
const CLUB_STOP_LINES = { move:K_('Stopped for promotion or relegation'), star:K_('{0} has earned a special skill'), youth:K_('{0} has joined, a 3-star youngster'), u20:K_('{0} joins the Under-20s with three stars'),
  warn:K_('The board has given you a warning.'), sack:K_('The board has sacked you.'), locked:K_('The Full Game is needed to go on'), call:K_('The Call has come.'),
  red:K_('The season ended in the red'), deal:K_('{0}: contract ending'), market:K_('The transfer window is open'), window:K_('The transfer window is open'), ask:K_('A dilemma needs your answer'), big:K_('A big game next: {0}'), squad:K_('Squad Day: the nation’s squad to pick') };
const CLUB_NAT_STOPS = ['world', 'captain', 'target'];   // both jobs: the nation's own stops (HC_STOPS, src/coach.js) in the club's Skip Ahead, kept on the nation's job (hc.skip) as its own Skip Ahead keeps them; a special skill and a 3-star youngster are one switch for both
const CLUB_STAGES = ['tests', 'done', 'close', 'sacked'];
let clubLeftNew = false;                               // a game left when the app closed, finished as the game loaded: its card first as the hub opens

/* ---------- sides ---------- */
const clubNameOf = job => CLUB_NAMES_OF[job && job.p] || 'ENG';
/* A side in club mode: its name and kit as the game has them (a club of your own's from the job), its strength the job's row for it, marked
   hc so this week's real form (realSide, src/results.js) never moves it; named for the category (the same clubs as women's sides). */
function clubTeam(job, id) {
  const m = job.made && job.made.id === id ? job.made : null;
  const base = m ? { id, key:'club-' + id, name:m.name, kit:m.kit, trim:m.trim, hoops:!!m.hoops, ...(m.design ? { design:m.design } : null), ...(m.third ? { third:m.third } : null), custom:true }
    : clubWorld().byId.get(id) || { id, name:id, kit:'#2050b0', trim:'#f2efe6' };
  return catSide({ ...base, ...clubRowOf(job, id), id, hc:true }, job.cat);
}
const clubSide = job => clubTeam(job, job.id);
const clubLeague = job => { const i = Math.max(0, clubYour(job)); return clubDivName(job.chain[i].k); };
/* The side as the seven would play now, for the hub's Overall and the board's ranking: the next game's sheet, else Pick For Me's seven. */
function clubSevenSide(job) {
  const side = clubSide(job);
  if (job.stage === 'tests' && hcAhead(job)) return { ...side, ...hcBlend(job, hcSheet(job)), hc:true };
  const xi = clubPickSeven(job.pool);
  return { ...side, ...hcBlendOf(xi, hcPickCaptain(xi), 0), hc:true };
}
/* The pool's row as hcPoolNew and the academy read it: { id (the names' country), five abilities }. */
const clubNat = (job, row) => ({ id:clubNameOf(job), ...Object.fromEntries(HC_KEYS.map((k, i) => [k, Array.isArray(row) ? row[i] : abilityOf(row, k)])) });
/* The ceiling: the chain's top level's mean row plus CLUBJ.ceil, never above the weakest nation of the category in any ability. */
function clubCeiling(job) {
  const top = clubNorm(job.chain[job.chain.length - 1].k), nats = hcNations(job.cat);
  const weak = nats.slice().sort((a, b) => rateOf(a) - rateOf(b))[0];
  return HC_KEYS.map(k => Math.min(abilityOf(top, k) + CLUBJ.ceil/HC_KEYS.length, weak ? abilityOf(weak, k) : 5));
}
/* The row a club man grows towards (hcDevelop's and the academy's): the level his club plays at, and what its training centre (lv, its level) puts on
   top, held so that a pip above it (HC.over) is never past the ceiling. */
function clubDevRow(job, lv = clubLv(job, 'train')) {
  const i = Math.max(0, clubYour(job)), norm = clubNorm(job.chain[i].k), ceil = clubCeiling(job);
  return HC_KEYS.map((k, j) => Math.max(0, Math.min(abilityOf(norm, k) + CLUBW.high[lv - 1] - CLUBJ.dev*(HC.over), ceil[j] - HC.over)));   // under 1 is fine: hcCap adds HC.over back and hcPts clamps at 1, so with no training centre the bottom's men top out at its own norm, not a pip over
}

/* ---------- the job ---------- */
const clubOpen = () => typeof storeHas !== 'function' || storeHas('coach') || (typeof storeClubFree === 'function' && storeClubFree());   // the Full Game's, or season 1's first six league games
const clubLocked = () => typeof storeLive === 'function' && storeLive() && !clubOpen();
/* The three clubs that ask you to take over at a floor: its bottom half by strength, drawn by the seed (clubOffers, by the floor itself). */
function clubOffersAt(k, seed = 1, n = CLUBJ.offers, not = []) {
  const d = clubDiv(k); if (!d) return [];
  const W = clubWorld(), ids = d.ids.filter(id => !not.includes(id));
  const half = ids.slice().sort((a, b) => rateOf(clubBaseOf(W, a)) - rateOf(clubBaseOf(W, b)) || (a < b ? -1 : 1)).slice(0, Math.max(n, Math.ceil(ids.length/2)));
  const R = driftRng(clubSeedFor(seed, 0, 7, 1, 0)), out = [];
  while (out.length < Math.min(n, half.length)) { const id = half[Math.floor(R()*half.length)]; if (!out.includes(id)) out.push(id); }
  return out;
}
/* A new job (not yet saved): o = { union, cat, county, floor, id | made:{ name, id, kit, trim, design }, seed }. Your own club's strength is
   the floor's weakest club's, whose place it takes. year, wait: the season it starts in, and whether it waits for it in its close season
   (clubJoinAt, src/club-call.js: a club taken while the nation the Call gave is held); season 1 at once with neither. null where the world refuses it (another union's club, a floor too small). */
function clubNew(o = {}) {
  const seed = Number.isInteger(o.seed) ? o.seed >>> 0 : Math.floor(rnd()*4294967296) >>> 0, cat = o.cat === 'women' ? 'women' : 'men', kids = hcKidsOn();
  let made = null;
  if (o.made && typeof o.made === 'object') {
    const k = o.floor && clubStartOk(o.floor) ? o.floor : clubFloorFor({ union:o.union, county:o.county }), d = clubDiv(k);
    if (!d) return null;
    const W = clubWorld(), weakest = d.ids.slice().sort((a, b) => rateOf(clubBaseOf(W, a)) - rateOf(clubBaseOf(W, b)) || (a < b ? -1 : 1))[0];
    made = { ...o.made, row:clubBaseOf(W, weakest) };
  }
  const w = clubWorldNew({ union:o.union || 'ENG', county:o.county || null, id:made ? null : o.id, made, seed, kids, cat, floor:o.floor || null });
  if (!w) return null;
  if (Number.isInteger(o.year)) w.year = clamp(o.year, 1, 999);
  const job = { ...w, county:typeof o.county === 'string' ? o.county.slice(0, 8) : null, stage:'tests', round:0, pool:[], nid:0, squad:[], sheet:null, pref:{ c:null, k:null },
    layer:'watch', live:null, skip:clubSkipClean(null), talk:hcTalkClean(null), board:{ target:null, strikes:0, since:0 }, report:null, offers:null,
    totals:{ tests:0, won:0, drawn:0, lost:0, debuts:0 }, trophies:[], jobs:[], from:w.year, uw:0, offered:false, hist:clubHistNew() };   // uw, offered: Union Watch and the Call (Club 3, src/club-call.js)
  clubSquadNew(job);
  clubMoneyNew(job);                                   // a new club's money, waiting for its season or not
  if (o.wait) clubSeasonWait(job); else clubSeasonOpen(job);
  return job;
}
/* A club just taken whose season waits: in its close season, so the nation's year ends first and the close season is one for both (Club 3:
   after the sack, and after Start Fresh). */
function clubSeasonWait(job) { job.stage = 'close'; job.report = { year:Math.max(1, job.year - 1), retired:[], academy:[] }; job.offered = false; clubMoneySettle(job); }   // its money a new club's, and nothing booked till its season opens (Club 4)
function clubStart(o) {                                // Take the Job (or Found the Club) on the start screen; with the Call's nation held, in step with it (clubJoinAt)
  if (practice) return null;
  const at = typeof clubJoinAt === 'function' ? clubJoinAt() : null, job = clubNew({ ...o, ...at }); if (!job) return null;
  if (!at && typeof clubUnlinkNation === 'function') clubUnlinkNation();   // no season to share: each its own calendar
  clubJob = job; hcLast = null;
  save();
  return job;
}
function clubEnd() { if (practice) return; clubJob = null; hcLast = null; save(); }   // Start Fresh: a national job the Call gave plays on, still joined, and the next club shares its season (the owner, 23 Dec 2026; clubJoinAt, src/club-call.js)
const clubSquadSeed = (seed, year) => (seed ^ Math.imul(year + 7, 0x9E3779B1)) >>> 0;   // a new squad's own seed: the year you took over
/* A new squad for the club the job now has: 21 men about its row, from the seed and the year (a new club after the sack, new men). */
function clubSquadNew(job) {
  const { men, nid } = hcPoolNew(clubNat(job, clubRowOf(job, job.id)), clubSquadSeed(job.seed, job.year));
  job.pool = men; job.nid = nid; job.squad = men.map(m => m.id); job.sheet = null; delete job.away; delete job.trn; job.pref = { c:null, k:null }; job.live = null;
}
/* The squad is the whole pool, less the men called up for the next game (a Test week at the top two levels, clubCalledUp, src/club-call.js):
   hcSheetOk, the shirt picker and Pick For Me read it. */
function clubSquadSync(job) {
  const f = job.stage === 'tests' && typeof clubCalledUp === 'function' ? clubAhead(job) : null, out = new Set(f ? clubCalledUp(job, f.round) : []);
  job.squad = job.pool.filter(m => !out.has(m.id)).map(m => m.id);
}
/* A saved seven whose only fault is that some of it are called up now (hcCarry covers them, as after a game). */
function clubSheetCover(job, s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.xi)) return;
  const squad = job.squad;
  job.squad = job.pool.map(m => m.id);
  const ok = hcSheetOk(job, s); job.squad = squad;
  if (ok) { job.sheet = { xi:s.xi.slice(), c:s.c, k:s.k }; hcCarry(job); }
}
/* A season opens: every man fresh, the round at the first, the board's target, the team sheet Pick For Me's. Kids as it is now: each club once. */
function clubSeasonOpen(job) {
  hcRest(job.pool); clubSquadSync(job);
  job.kids = hcKidsOn(); job.sheet = null; delete job.away; job.round = 0; job.mine = {}; job.live = null; job.report = null; job.offers = null;
  job.stage = 'tests'; job.eg = 2;                     // this season's other results by the gap as your own games have it (clubResult)
  clubMoneyOpen(job);
  job.board = { ...(job.board || { strikes:0, since:0 }), target:clubTargetFor(job) };
  if (!clubAhead(job)) job.stage = 'done';
  clubSquadSync(job);                                  // the first game's call-ups, if it is a Test week's
}
/* The next league game: { kind:'club', teams:[yours, theirs], home, away, user:0, opp:1, round, f, label, league, ko:false }, or null once
   the season's games are played. A round you sit out (an odd league's bye) passes by itself. Reads the world, draws nothing. */
function clubAhead(job) {
  if (!job || job.stage !== 'tests') return null;
  const i = clubYour(job); if (i < 0) return null;
  const fx = clubFixtures(job, i);
  for (let r = Math.max(0, job.round | 0); r < fx.length; r++) {
    const f = fx[r].findIndex(p => p.includes(job.id));
    if (f < 0 || (job.mine && job.mine[r])) continue;
    const [h, a] = fx[r][f], home = h === job.id, opp = clubTeam(job, home ? a : h);
    const dip = typeof clubDipAt === 'function' ? clubDipAt(job, i, r, fx.length) : 0;   // a Test week: their internationals away (src/club-call.js)
    return { kind:'club', teams:[clubSide(job), dip ? clubDipped(opp, dip) : opp], home:home ? 0 : 1, away:home ? 1 : 0, user:0, opp:1, round:r, f,
      label:T_('Round {0} of {1}', r + 1, fx.length), league:clubDivName(job.chain[i].k), ko:false };
  }
  return null;
}
/* Your game's result into the world (hcRecord, src/coach.js): home first as the fixture stands, and the round on. */
function clubRecordGame(job, f, res) {
  const home = f.home === 0 && clubBooks(job) && clubMoneyBand(job) === 'full', was = home ? { ...job.ledger } : {}, idea = home ? clubIdeaOn(job) : null, seats = home ? clubSeats(job) : null, holds = clubHolds(job);
  clubMoneyGame(job, f);                               // the gate, the boards and a share of the costs, the crowd as the game kicked off (src/club-money.js)
  clubRecord(job, f.round, res);
  clubFolGame(job);                                    // the crowds to come, by the table with this game in it (src/club-works.js)
  if ((f.home === 0 ? res.hs - res.as : res.as - res.hs) > 0) clubSponsorWin(job);   // a sponsor's win bonus
  const got = k => (job.ledger[k] | 0) - (was[k] | 0), day = home ? { crowd:seats.crowd, holds, turned:seats.turned, gate:got('gate'), ads:got('ads'), idea, made:got('events') - got('extras') } : null;   // the home day, for the result's card (26 Dec 2026): who came, of how many the ground holds, and what it brought
  job.round = f.round + 1;                             // the next game's call-ups are worked out after its knocks (hcRecord)
  clubDerbyDone(job, f, res); clubShortTick(job);      // the rival's record, and the shortlist watched (src/club-news.js, src/club-scout.js)
  clubScoutTick(job); clubSitesTick(job); clubMidOpen(job); clubMovesTick(job);   // the scout's games, what is built by now, and the halfway window if this game brings it (the owner, 25 Dec 2026)
  return day;
}
const clubGames = job => (job && job.mine ? Object.keys(job.mine).length : 0);   // league games played this season
/* After a club game (hcRecord): a knock as a Test's (none on Kids), served by the game after; a man a knock left Spent is Tired the game
   after that, then fresh. care (clubCare, src/club-works.js; Club 6): the physio's, the pitch's and the medical room's part in it. A start never tires a man here: the season's tiredness is his run of starts in the match model. */
function clubFitness(squad, xi, more = true, care = null) {
  const kids = hcKidsOn(), knocked = [], C = care || { knock:HC.knock, back:0, fresh:0 };
  for (const m of squad) { m.knock = false; m.fit = Math.max(0, m.fit - 1); }
  if (!kids && more) for (const m of xi) if (rnd() < C.knock) {
    if (C.back && rnd() < C.back) { m.fit = 1; continue; }   // over it for the next game, a little short of his best
    m.knock = true; m.fit = C.fresh && rnd() < C.fresh ? 1 : 2; knocked.push(m);
  }
  return knocked;
}
/* A man due a rest: he has started HCM.load.from games or more in a row, so the next one tires him faster (the match model). */
const clubDue = m => !!m && !m.knock && (m.rs | 0) >= HCM.load.from;
/* Pick For Me's seven at a club: a man due a rest is read CLUBJ.rest[2] of a pip under his rating today, so another within that much of him
   starts in his place and he is fresh for the next one (a first choice rested about one game in four); with nobody close he plays on. One
   Tired or Spent from a knock is read a little under too. These are who is picked only: what the nation's Tired and Spent cost until the
   team sheet's review of 22 Dec 2026, kept here, since the nation's margins since (HC.rest) would rest a club's first choices more. */
const clubPickVal = (m, shirt) => { const f = clubDue(m) ? 2 : clamp(m.fit | 0, 0, 2); return f ? hcRating({ ...m, fit:0, sk:m.sk.map(v => v - CLUBJ.rest[f]*98/4) }, shirt) : hcRating(m, shirt); };
const clubPickSeven = (men, read = clubPickVal) => hcPickSeven(men, true, read);

/* ---------- the board ---------- */
const clubTargetPlace = (id, n) => (id === 'title' ? 1 : id === 'up' ? CLUB.up : id === 'half' ? Math.ceil(n/2) : Math.max(1, n - CLUB.down));
/* The season's target: your seven ranked against the division's rows; one of the two strongest Win Promotion (the top division's strongest
   Win the League), the top half Top Half, else Stay Up; a club just promoted Stay Up. { id, place }: the place it needs, or better. */
function clubTargetFor(job) {
  const i = clubYour(job); if (i < 0) return null;
  const c = job.chain[i], n = c.ids.length, top = i === job.chain.length - 1, mine = rateOf(clubSevenSide({ ...job, tix:1 }));   // the ticket price never moves the target
  const rank = 1 + c.ids.filter(id => id !== job.id && rateOf(clubRowOf(job, id)) >= mine - CLUBJ.near).length;   // a club level with yours, give or take CLUBJ.near, is ranked above it: the captain's lift alone never sets Win Promotion
  const h = job.history || [], promoted = h.length > 0 && h[h.length - 1].move > 0 && h[h.length - 1].i === i - 1;
  const id = promoted ? 'stay' : top ? (rank === 1 ? 'title' : rank <= Math.ceil(n/2) ? 'half' : 'stay') : rank <= CLUB.up ? 'up' : rank <= Math.ceil(n/2) ? 'half' : 'stay';
  return { id, place:clubTargetPlace(id, n) };
}
const clubTargetText = t => (t && CLUB_TARGET[t.id] ? T_(CLUB_TARGET[t.id]) : '');
/* A board that only cheers: the season opened on Kids (its fixtures each club once), or Kids is on now. Switching Kids on mid-season keeps
   the season's adult fixtures but brings the Kids board at once, so no warning shows and none is given (the review of Club 2: a family
   that switched to Kids mid-season still got the adult board, and the sack). */
const clubKindBoard = job => !!job.kids || hcKidsOn();
/* The board's mood in a word: Warning with a strike standing, Watching while the table has you short of the target, else Happy. */
function clubMood(job) {
  if (!clubKindBoard(job) && job.board && job.board.strikes > 0 && !clubOwn(job)) return 'warning';
  const t = job.board && job.board.target, played = clubGames(job);
  if (!clubKindBoard(job) && clubMoneyBand(job) === 'full' && job.funds < 0 && job.stage === 'tests') return 'watching';   // in the red
  if (!t || !played || job.stage !== 'tests') return 'happy';
  const i = clubYour(job), place = clubPlaceNow(job, i);
  return place > t.place ? 'watching' : 'happy';
}
/* How that compares, in a few words beside the mood: the red, your place against the target's, or the warning that stands from before. Nothing before a game. */
function clubBoardStand(job) {
  const b = job.board || {}, t = b.target, kind = clubKindBoard(job);
  if (!kind && clubMoneyBand(job) === 'full' && job.funds < 0 && job.stage === 'tests') return T_('In the Red');
  const d = !t || !clubGames(job) || job.stage !== 'tests' ? null : t.place - clubPlaceNow(job);
  if (d < 0) return TN_(-d, '{0} Place Short', '{0} Places Short##of the board’s target');
  if (clubMood(job) === 'warning') return b.since === job.year - 1 ? T_('From Last Season##a warning') : T_('Still Standing##a warning');
  return d === null ? '' : d ? TN_(d, '{0} Place Clear', '{0} Places Clear##of the board’s target') : T_('On Target');
}
/* A club's last five results in your league i, oldest first, to the round the table counts. */
function clubForm(job, i, id) {
  const fx = clubFixtures(job, i), out = [];
  for (let r = clubLastRound(job) - 1; r >= 0 && out.length < FORM_LAST; r--) fx[r].forEach((p, f) => {
    if (p[0] !== id && p[1] !== id) return;
    const m = clubResult(job, i, r, f, fx); out.unshift(m.h === id ? formRes(m.hs, m.as) : formRes(m.as, m.hs));
  });
  return out;
}
/* Whom your club plays next in the league, by id; null past the last. */
const clubOppId = (job, i) => { const g = clubYourGames(job)[clubGames(job)]; return g ? (g.p[0] === job.id ? g.p[1] : g.p[0]) : null; };
const clubOwn = job => !!(job.made && job.made.id === job.id);   // a club of your own: its board never sacks you
/* The places that would move your club at a season's end: the first so many go up (none from the top league), the last so many go down. From the lowest
   league of the chain nobody of yours can (clubSeasonEnd: its last two are swapped for others, never you), though the board minds the last two there. */
const clubMoves = (job, i = clubYour(job)) => ({ up:i < job.chain.length - 1 ? CLUB.up : 0, down:i > 0 ? CLUB.down : 0 });
/* Your place in the table after the rounds played so far (every club's games to the last round you have played). */
function clubPlaceNow(job, i = clubYour(job)) {
  const r = clubLastRound(job);
  return clubTable(job, i, r).findIndex(x => x.id === job.id) + 1;
}
/* The rounds the table counts: to the last you have played, and one you sit out straight after it; the whole season once it is over, a last round you sat out (an odd league's
   bye) too, or the table opened from the season's end disagreed with the place it gave (Codex on PR 83). */
const clubLastRound = job => {
  const fx = clubFixtures(job, clubYour(job));
  if (job.stage === 'done') return fx.length;
  const ks = Object.keys(job.mine || {}).map(Number); let r = ks.length ? Math.max(...ks) + 1 : 0;
  while (r < fx.length && !fx[r].some(p => p.includes(job.id))) r++;   // the round you sit out, before your next game: the others have played it (26 Dec 2026: the hub on Round 3, the table on Round 1)
  return r;
};
/* The season just played, for its end screen: { year, k, i, league, place, n, w, d, l, pts, up, down, low, champion, top, target, met, strike,
   verdict, press }, or null while a game is left. verdict: 'met', 'missed', 'warn', 'sack' (or 'kids' on Kids, 'own' at your own club for a
   strike). press: at most two lines (pressLine), the target first. */
function clubOutcome(job) {
  job = job || clubJob;
  if (!job || job.stage !== 'done') return null;
  const i = clubYour(job), n = job.chain.length, tbl = clubTable(job, i), place = tbl.findIndex(r => r.id === job.id) + 1, me = tbl[place - 1] || { W:0, D:0, L:0, Pts:0 };
  const size = tbl.length, top = i === n - 1, go = clubMoves(job, i), up = place <= go.up, down = place > size - go.down, low = i === 0 && place > size - CLUB.down;
  const t = (job.board && job.board.target) || { id:'stay', place:clubTargetPlace('stay', size) };
  const met = place <= t.place, kids = clubKindBoard(job), own = clubOwn(job), b = job.board || { strikes:0, since:0 };
  const o = { i, place, n:size }, red = !kids && clubRed(job, o), money = clubHasMoney(job) ? clubMoneyEndFunds(job, o) : null;   // the money target (Club 4): the full game only
  const strike = !kids && ((!met && (place - t.place >= (t.id === 'up' ? CLUBJ.missUp : CLUBJ.miss) || (down && t.id !== 'stay') || low)) || red);
  const verdict = kids ? (met ? 'met' : 'kids') : !strike ? (met ? 'met' : 'missed') : own ? 'own' : b.strikes >= 1 && job.year - b.since <= CLUBJ.within ? 'sack' : 'warn';
  const press = [pressLine(met ? CLUB_NEWS.met : CLUB_NEWS.missed, pressLine(CLUB_TARGET[t.id]))];
  if (red) press.push(pressLine(CLUB_NEWS.missed, pressLine(CLUB_MONEY_TARGET)));
  return { year:job.year, k:job.chain[i].k, i, league:clubDivName(job.chain[i].k), place, n:size, w:me.W, d:me.D, l:me.L, pts:me.Pts, up, down, low, champion:place === 1, top,
    target:t, met, red, money, strike, verdict, press };
}
/* Continue at the season's end: the board's verdict kept, a league won into the cabinet, the world's close season (2 up and 2 down, the
   floor's swaps, the rivals' drift: clubSeasonEnd), then the men's (clubYearEnd), or, sacked, the three clubs that ask you. False while
   locked or with a game still to play. */
function clubAdvance() {
  const job = clubJob, out = clubOutcome(job);
  if (practice || !out || !clubOpen() || (typeof clubTurnOk === 'function' && !clubTurnOk(job))) return false;
  const b = job.board = clubBoardClean(job.board);     // { target, strikes, since }, in the order a save reads it back
  if (out.met && !out.red) b.strikes = Math.max(0, (b.strikes | 0) - 1);   // both targets met
  if (out.strike && out.verdict !== 'own') { b.strikes = out.verdict === 'sack' ? 0 : Math.min(9, (b.strikes | 0) + 1); b.since = job.year; }
  if (out.champion) { job.trophies = [...job.trophies, { kind:'league', year:job.year, name:String(clubDiv(out.k).name).slice(0, 24).trim() }].slice(-CLUBJ.trophies); hcLocker('champ'); }
  const was = job.id, press = hcIvUwOut(job);          // Union Watch goes by the seasons: what interviews put in the bar is out of it first (src/coach-interview.js)
  if (typeof clubUwOn === 'function') clubUwOn(job, out);   // Union Watch (src/club-call.js)
  if (out.verdict !== 'sack') clubHistSeason(job, out);   // the finish and the season-end paper (src/club-history.js)
  clubMoneyClose(job, out);                            // the prize money in, the season's ledger kept as last season's (src/club-money.js)
  if (out.verdict !== 'sack') clubContractsRun(job);   // a year off every contract
  const end = clubSeasonEnd(job);                      // the world: the year on, the chain moved, your line in the history
  clubMidShut(job);                                    // the halfway window's signings and sales on the other clubs' strength, whoever coaches there next
  clubOthersYear(job, end);                            // who went up and down, the rival, last season's transfers done with (src/club-moves.js)
  if (out.verdict === 'sack') {
    job.jobs = [...(job.jobs || []), { id:was, name:clubTeam(job, was).name, from:job.from || 1, to:out.year, why:'sack' }].slice(-CLUBJ.jobs);
    job.offers = clubSackOffers(job); job.stage = 'sacked'; job.report = { year:out.year, retired:[], academy:[] }; clubWorksOver(job); clubEventsOver(job); hcIvNew(job);
  } else {                                             // the players' year, then the contracts that have run out, the assistant's choices ready
    clubYearEnd(job); clubWorksEnd(job); clubEventsOver(job); clubHistPaper(job); hcIvOver(job, press); clubContractsOpen(job); clubWindowOpens(job);
    if (typeof clubCallCheck === 'function') clubCallCheck(job, out);   // the Call, at 100 (src/club-call.js)
  }
  hcLast = null;
  hcSave();
  return true;
}
/* Sacked: three clubs a level below the one your old club now plays at (the floor's own at the floor), from its bottom half, by the seed. */
function clubSackOffers(job) {
  const at = Math.max(0, clubYour(job)), lvl = Math.max(0, at - 1);
  const W = clubWorld(), ids = job.chain[lvl].ids.filter(id => id !== job.id && !(job.made && job.made.id === id));
  const half = ids.slice().sort((a, b) => rateOf(clubRowOf(job, a)) - rateOf(clubRowOf(job, b)) || (a < b ? -1 : 1)).slice(0, Math.max(CLUBJ.offers, Math.ceil(ids.length/2)));
  const R = driftRng(clubSeedFor(job.seed, job.year, 13, 0, 0)), out = [];
  while (out.length < Math.min(CLUBJ.offers, half.length)) { const id = half[Math.floor(R()*half.length)]; if (!out.includes(id)) out.push(id); }
  void W;
  return out;
}
/* Take one of the three after the sack: its own men, a clean slate with its board, and the new season. */
function clubTake(id) {
  const job = clubJob;
  if (practice || !job || job.stage !== 'sacked' || !(job.offers || []).includes(id)) return false;
  job.id = id; job.offers = null; job.from = job.year; job.hist = clubHistNew(); clubOthersTake(job); delete job.ask; delete job.pairs; delete job.arm; if (job.talk) { job.talk.v = 0; job.talk.run = 0; }   // the new club's own history, and no question or partnership of the last one's
  job.board = { target:null, strikes:0, since:0 };
  clubSquadNew(job);
  clubMoneyNew(job);                                   // the new club's own money
  // with the national job held and its year not yet over, the new club waits in its close season, so the close season is one (Club 3)
  if (typeof clubLinked === 'function' && clubLinked() && hcSeasonOf(headCoach) < job.year) clubSeasonWait(job);
  else clubSeasonOpen(job);
  hcLast = null;
  save();
  return true;
}
/* The close season, the men's (hcYearEnd's rules, src/coach.js): retirements decided on the season just played, then everyone grows or
   declines and is a year older towards the club's level (clubDevRow), then the academy (two or three, more if the pool is short, at most
   HC.max with those under contract: a contract that has just run out makes the room, as you renew it or let him go). Until 26 Dec 2026 a player with
   no contract left could stop at 28 to make that room, or from 29 after a season without a start. Until 33 nobody under contract stops playing (the review of
   Club 5: first choices of 28 to 30 with years left, some just paid for, were gone as retired), then some do each year (HC.retire) and everyone at
   HC.last, 37 (the owner, 26 Dec 2026: "Retirement should be closer to 35 than 30"; until then from 32, and nobody past 34). One you asked for
   another year plays it, but nobody plays past 37. Drawn from the job's own seed and the year, so a reload never changes it. Stage 6a's youth helpers take its academy and
   retirements once merged. */
function clubYearEnd(job) {
  const row = clubDevRow(job), nat = clubNat(job, row), retired = [], scout = clubScoutYear(job), train = clubTrain(job), fade = clubFade(job);   // the season's scout and training centre (Club 6)
  hcSeeded(clubSeedFor(job.seed, job.year, 21, 0, 0), () => {
    for (const m of job.pool.slice()) {
      const age = m.age + 1, on = clubAskLast(job, m), would = rnd() < (age >= HC.last ? 1 : HC.retire[age] || 0), go = age > HC.last || (on === null ? would : !on);   // on: asked about it in the season (src/club-ask.js)
      if (go && job.pool.length > HC.xi) { clubHistLeft(job, m); retired.push(hcRetiredOf(m)); job.pool.splice(job.pool.indexOf(m), 1); }
    }
    const n = clamp(Math.max(HC.academy[0] + (rnd() < 0.5 ? 1 : 0), CLUBW.academy[scout - 1], HC.pool - job.pool.length), 0, Math.max(0, HC.max - job.pool.filter(m => m.c > 0).length));
    for (const m of job.pool) hcDevelop(m, row, train*clubAskGrow(job, m), fade);
    if (job.talk) job.talk.v = 0;
    if (job.pref) for (const k of ['c', 'k']) if (!hcMan(job, job.pref[k])) job.pref[k] = null;
    clubLeft(job, retired.map(r => r.s));              // no player of the same name on the next lists (Club 5, src/club-market.js)
    const fresh = n > 0 ? hcAcademy(job, nat, n) : [];
    for (const m of fresh) m.pot += CLUBW.pot[scout - 1];   // growth still stops at the ceiling (hcCap)
    clubTalents(fresh, row, scout, clubLv(job, 'train'));
    job.report = { year:job.year - 1, retired:retired.slice(0, 12), academy:fresh.map(m => m.id) };
  });
  job.stage = 'close'; job.sheet = null; delete job.away; clubSquadSync(job);
}
function clubNewSeason() {                             // Start Season N on the close season's screen
  const job = clubJob;
  if (practice || !job || job.stage !== 'close' || !clubOpen() || (typeof clubSeasonReady === 'function' && !clubSeasonReady(job))) return false;
  const both = typeof clubLinked === 'function' && clubLinked() && headCoach.stage === 'close';   // both jobs: the nation's year starts with it (Club 3)
  if (both && typeof storeHas === 'function' && !storeHas('coach')) return false;   // never the club's season without the nation's year
  clubHistRead(job);                                   // a paper never opened goes with the summer
  clubContractsDone(job);                              // renewed, or gone
  clubHist(job).left = null;                           // the paper tells who left in the season or retired at its end, never last summer's
  const was = clubWorksDid(job).staff, now = job.staff; delete job.works;   // the summer's staff and building done (Club 6)
  clubMovesSummer(job);                                // the other clubs' transfers (src/club-moves.js)
  clubMarketShut(job);                                 // the summer's signings and sales on the other clubs' strength (Club 5)
  clubSeasonOpen(job); job.offered = false; clubWorksSeason(job, was, now);
  if (both) hcNewYearOwn();
  hcLast = null;
  hcSave();
  return true;
}
/* What the job says on Manage's Coach a Club: Round 3 v Cobham; the season's end, the close season, or Sacked. */
function clubFix(job) {
  if (job.stage === 'close') return T_('Close Season');
  if (job.stage === 'sacked') return T_('Sacked');
  if (job.stage === 'done') { const o = clubOutcome(job); return o ? clubOutcomeWord(o) : T_('Season Over'); }
  const f = clubAhead(job);
  return f ? homeVs('Round ' + (f.round + 1) + ' of ' + clubFixtures(job, clubYour(job)).length, f.teams[f.opp]) : T_('Season {0}', job.year);
}
const clubOutcomeWord = o => (o.verdict === 'sack' ? T_('Sacked') : o.champion ? T_('Champions') : o.up ? T_('Promoted') : o.down ? T_('Relegated') : T_('Season Over'));
/* A 3-star youngster (the scout's guess, as Squad Day shows it: hkPotOf, src/ui-coach.js): an uncapped man under HC.peak at 90 or more. */
const clubStar3 = m => !!m && !m.caps && m.age < HC.peak && (clubScoutSure(m) ? m.pot : m.pot + ((m.id*37) % 21) - 10) >= 90;

/* ---------- Skip Ahead ---------- */
function clubSkipClean(k) {
  const K = k && typeof k === 'object' && !Array.isArray(k) ? k : {}, S = K.stops && typeof K.stops === 'object' ? K.stops : {};
  return { to:CLUB_SKIP_TO.includes(K.to) ? K.to : 'auto', stops:Object.fromEntries(Object.keys(CLUB_STOPS).map(id => [id, S[id] !== false])), ...(hcIntOf(K.mid, 1, 9999) != null ? { mid:K.mid } : null), ...(hcIntOf(K.big, 1, 999999) != null ? { big:K.big } : null) };   // mid: the season whose halfway window you have been told of (clubMidTold); big: the last big game stopped for (clubBigTold, src/club-news.js)
}
/* Skip Ahead's switches as its screen shows them: the club's, and with both jobs the nation's own three as its job keeps them. */
function clubSkipStops(job) {
  const nat = clubLinked() ? hcSkipClean(headCoach.skip).stops : null;
  return { ...clubSkipClean(job.skip).stops, ...(nat ? Object.fromEntries(CLUB_NAT_STOPS.map(id => [id, nat[id]])) : null) };
}
/* The nation's target missed n windows running, as its own skip says it (hcSkip): twice, or how many. */
const clubMissAt = (stopAt, n) => (n > 2 ? stopAt('target', n, HC_STOP_LINES.targets) : stopAt('target'));
/* Both jobs: the nation's close season in a club's skip, every stop that comes told, in its own skip's order (hcSkip): its target missed
   twice or more (target: how many running, 0 for none), its captain retired, and the two the jobs share (a special skill earned, a 3-star youngster) for its players too. */
function clubSkipNation(hc, on, stopAt, stars, eyes, target) {
  const capGone = eyes.captainGone();
  if (target) clubMissAt(stopAt, target);
  if (on.captain && capGone != null) stopAt('captain', capGone);
  eyes.year();
  const starMan = hc.pool.find(m => stars.has(m.id) && hcStarIds(m).length > stars.get(m.id));
  const kid = ((hc.report && hc.report.fresh) || []).map(id => hcYouthMan(hc, id)).find(m => m && hcYouthStars(m) === 3);
  for (const m of hc.pool) stars.set(m.id, Math.max(stars.get(m.id) || 0, hcStarIds(m).length));
  if (on.star && starMan) stopAt('star', hcName(starMan));
  if (on.youth && kid) stopAt('u20', hcName(kid));
}
/* The halfway window calls you: open, not told of yet, and something to do in it: anything out of the red, and in it a free agent who can be signed to
   keep 14 (clubSignWhy). Told once Automatic has stopped for it, or Transfers has been opened while it is (clubMidTold, kept with the skip's own choices).
   So however it was come by, by Stop Here on the very result that opened it, the app closed there, or a game of your own, Automatic stops for it once, and
   never twice (the review of 26 Dec 2026: only a run that saw it open stopped, and the next one went past it without a word). */
function clubMidCalls(job) {
  if (clubWindow(job) !== 'mid' || (job.skip && job.skip.mid === job.year)) return false;
  const why = clubMarketWhy(job);
  return !why || (why === 'red' && clubMarketFree(job).some(x => !clubSignWhy(job, x)));
}
function clubMidTold(job) {                            // true where that is news
  if (clubWindow(job) !== 'mid' || (job.skip && job.skip.mid === job.year)) return false;
  job.skip = { ...clubSkipClean(job.skip), mid:job.year };
  return true;
}
/* Skip Ahead at a club: Instant in bulk to `to` (CLUB_SKIP_TO), the assistant picking every seven (Pick For Me) and running every close
   season; 'auto' plays on to whatever needs you first and leaves it to you: a dilemma before a game (ask), a big game, once each (big: clubBigGame, src/club-news.js; asked again it plays it and goes on), the halfway transfer window, once
   (window: clubMidCalls), the nation's Squad Day or a window's last screen with both jobs, or the season's end; stopping at the Full Game's
   refusal, the board's warning and the sack, and at each stop switched on (with both jobs the nation's own three as well, CLUB_NAT_STOPS, by the
   rules of its own skip). It never buys, sells, answers a bid or builds, so skipping keeps a club going and never improves it: only a squad under
   14 is made up, with the cheapest free agents
   (signed: their names; clubMarketKeep, src/club-market.js). Saves once a season and at the end. The
   summary, or null when it cannot start (a game under way, practice, no job, a bad `to`):
   { to, from:{ year }, at:{ year, stage }, stop, stops:[{ id, line, big (a big game's: { round, opp, why }) }], tests, w, d, l, seasons:[{ year, league, place, n, w, d, l, up, down, champion, met }],
     trophies:[{ kind, year, nat }] (nat: the nation's, with both jobs; year is always the season), debuts:[names], retired:[{ s, age, caps, pos }], risers:[{ s, pos, from, to }], ms } */
function clubSkip(to, stops) { const run = clubSkipRun(to, stops); let r = run.next(); while (!r.done) r = run.next(true); if (r.value && r.value.stop && r.value.stop.id === 'big') clubBigTold(clubJob); return r.value; }   // all of it at once, with no card to answer
/* The same, a game at a time: each result handed over as it goes into the book (its card, hcLast's shape), and on from there when asked; false ends it, with
   nothing more played. With both jobs a Test week's club game is played once its Test has been looked at and not with it, so it is never in the book unseen:
   ended on the Test, it waits, and plays itself as either hub opens, its result first (clubWeekFirst, src/ui-club-call.js; the review of 26 Dec 2026). */
function* clubSkipRun(to, stops) {
  const job = clubJob;
  if (practice || !job || job.live || !CLUB_SKIP_TO.includes(to) || job.stage === 'sacked') return null;
  const was = hcClubMode; hcClubMode = true;           // the job in use is the club's while it runs (hcSim)
  job.skip = clubSkipClean({ ...job.skip, to, stops:stops || (job.skip && job.skip.stops) });
  const eyes = clubLinked() ? hcSkipEyes(headCoach) : null;   // both jobs: the nation's captain and its targets missed
  if (eyes) {
    const N = hcSkipClean(headCoach.skip);
    for (const id of CLUB_NAT_STOPS) if (stops && id in stops) N.stops[id] = stops[id] !== false;
    headCoach.skip = N;
  }
  const on = { ...job.skip.stops, ...(eyes ? Object.fromEntries(CLUB_NAT_STOPS.map(id => [id, headCoach.skip.stops[id]])) : null) }, t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const before = new Map(job.pool.map(m => [m.id, { ovr:hcOverall(m), caps:m.caps }])), stars = new Map(job.pool.map(m => [m.id, hcStarIds(m).length]));
  const out = { to, from:{ year:job.year }, at:null, stop:null, stops:[], tests:0, w:0, d:0, l:0, seasons:[], trophies:[], debuts:[], retired:[], left:[], signed:[], promoted:[], released:[], risers:[], ms:0, nat:{ tests:0, w:0, d:0, l:0 } };   // nat: the national job's Tests, promoted and released its Under-20s' moves, with both jobs (Club 3)
  const natStars = new Map(clubLinked() ? headCoach.pool.map(m => [m.id, hcStarIds(m).length]) : []);
  const stopAt = (id, name, say = CLUB_STOP_LINES[id] || HC_STOP_LINES[id]) => { out.stops.push({ id, line:name == null ? pressLine(say) : pressLine(say, name) }); out.stop = out.stops[0]; };   // the nation's own three in its own words
  // N seasons: the season under way (or about to start) is the first, and the skip stops as the Nth's close season opens the next one, at
  // its first round (the nation's N years stop at the next Squad Day). From the season's end screen or the close season the one just played
  // is over, so the season opened first is the first of the N (the review of Club 2: 1 Season played 2, 5 played 6, as the count only
  // stopped the season after next from starting)
  let free = job.stage === 'close' || job.stage === 'done';
  let steps = 0, seasons = 0, mine = { w:0, d:0, l:0 }, natMine = 0;   // natMine: the nation's Tests played in its window under way
  let on1 = true, back = null;                           // asked to go on; what you told the press, come back with a game of it (src/coach-interview.js)
  const show = function* (c) { if (c.said) back = c.said; hcHush = false; hcClubMode = was; on1 = (yield c) !== false; hcHush = true; hcClubMode = true; };   // the game's own state back while the result is looked at
  hcHush = true;
  const count = c => { const res = c.res > 0 ? 'w' : c.res < 0 ? 'l' : 'd'; out.tests++; out[res]++; mine[res]++; };
  const week = function* () { for (let c; on1 && (c = clubWeekSweep(1)[0]);) { count(c); job.sheet = null; delete job.away; yield* show(c); } };   // both jobs: a Test week's club game plays itself, and Pick For Me's from here on
  try {
    for (let guard = 0; guard < 4000 && !out.stop && on1; guard++) {
      // both jobs (Club 3, src/club-call.js): a Test week's club game still to play, before anything else
      yield* week(); if (!on1) break;
      // the halfway transfer window, whoever played the game that opened it: with both jobs a Test week's plays itself (the review: it went by unseen)
      if (to === 'auto' && clubMidCalls(job)) { clubMidTold(job); stopAt('window'); break; }
      // and the nation's step goes first where it is due
      if (typeof clubLinked === 'function' && clubLinked()) {
        if (clubNationDue()) {
          const hc = headCoach;
          hcClubMode = false;
          try {
            if (hc.stage === 'squad') {
              if ((steps || to === 'auto') && on.world && hc.win === 'world') { stopAt('world'); break; }
              if (to === 'auto') { stopAt('squad'); break; }   // pressed on Squad Day too: the card says it stops for it (the review of 26 Dec 2026: Pick For Me's squad played, never seen)
              if (!hcAnnounce(hcSquadPick(hc))) { stopAt('locked'); break; }
            } else if (hc.stage === 'tests') {
              eyes.test();
              const card = hcSim(); hc.sheet = null;   // Pick For Me from here on, as the nation's own skip (hcSkip)
              if (!card) { stopAt('locked'); break; }
              const res = card.res > 0 ? 'w' : card.res < 0 ? 'l' : 'd'; out.nat.tests++; out.nat[res]++; natMine++;
              yield* show(card); yield* week();        // its week's club game, once it has been seen
              if (to === 'game' && hc.stage !== 'done') { steps++; break; }   // a Test that ends its window goes on to the window's end, to be counted there, as the nation's own skip
            } else if (hc.stage === 'done') {
              // what the window won, as the nation's own skip lists it (hcSkip): only one this skip played Tests in (the review of Club 3:
              // the nation's trophies were never told, a World Cup's summary saying "None this time.")
              const o = hcOutcome(hc), miss = eyes.misses(o), target = on.target && natMine > 0 && miss >= 2 ? miss : 0;
              if (natMine) { const year = hcSeasonOf(hc); for (const [kind, won] of [['league', o.kind === 'champ' && o.won], ['triple', o.triple], ['world', o.kind === 'world' && o.won]]) if (won) out.trophies.push({ kind, year, nat:true }); }
              natMine = 0;
              if ((to === 'game' || to === 'auto') && steps) { if (target) clubMissAt(stopAt, target); break; }   // stopped on the window's last screen
              if (!hcAdvance()) { stopAt('locked'); break; }
              eyes.window(miss);
              if (hc.stage === 'close') clubSkipNation(hc, on, stopAt, natStars, eyes, target); else if (target) clubMissAt(stopAt, target);
            }
            else break;
          } finally { hcClubMode = true; }
          steps++;
          continue;
        }
      }
      if (job.stage === 'tests') {
        if (!clubOpen()) { stopAt('locked'); break; }
        if (to === 'auto' && clubAskNow(job)) { stopAt('ask'); break; }
        const big = to === 'auto' ? clubBigCalls(job) : null; if (big) { stopAt('big', pressSide(big.side.name)); out.stops[out.stops.length - 1].big = { round:big.round, opp:big.opp, why:big.why }; break; }
        clubAskSeat(job); const card = hcSim();
        job.sheet = null; delete job.away;             // Pick For Me picks every seven a skip plays after its first, as the nation's (hcSkip): a seven of your own carries only game by game
        if (!card) { stopAt('locked'); break; }
        count(card); yield* show(card);
        if (to === 'game' && job.stage !== 'done') { steps++; break; }
      } else if (job.stage === 'done') {
        const o = clubOutcome(job), played = mine.w + mine.d + mine.l > 0;
        if (played) {
          out.seasons.push({ year:o.year, league:o.league, place:o.place, n:o.n, w:o.w, d:o.d, l:o.l, up:o.up, down:o.down, champion:o.champion, met:o.met });
          if (o.champion) out.trophies.push({ kind:'league', year:o.year });
        }
        mine = { w:0, d:0, l:0 };
        if (to === 'auto' || ((to === 'game' || to === 'season') && steps)) break;   // stopped on the season's end screen, its verdict to see: Automatic never goes past one unseen, wherever it is pressed
        if (!clubAdvance()) { stopAt('locked'); break; }
        clubHistRead(job);                             // the summary tells the seasons a skip plays, not the paper
        if (o.verdict === 'sack') { stopAt('sack'); break; }
        if (job.offered) stopAt('call');                // the Call: always (Club 3)
        if (o.verdict === 'warn') stopAt('warn');
        if (o.red) stopAt('red');
        if (on.move && (o.up || o.down)) stopAt('move');
        const R = job.report || { retired:[], academy:[] };
        out.retired.push(...R.retired);
        for (const m of job.pool) if (!stars.has(m.id)) stars.set(m.id, hcStarIds(m).length);
        const starMan = job.pool.find(m => hcStarIds(m).length > stars.get(m.id)), kid = (R.academy || []).map(id => hcMan(job, id)).find(clubStar3);
        for (const m of job.pool) stars.set(m.id, Math.max(stars.get(m.id), hcStarIds(m).length));
        if (on.star && starMan) stopAt('star', hcName(starMan));
        if (on.youth && kid) stopAt('youth', hcName(kid));
        const best = job.pool.slice().sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id).slice(0, 3).find(m => m.c === 0);
        if (on.deal && best && clubHasMoney(job)) stopAt('deal', hcName(best));
        if (on.market && !clubMarketWhy(job)) stopAt('market');
        if (out.stop) break;
      } else if (job.stage === 'close') {
        if ((to === 'season' || to === 'auto') && steps) break;
        // both jobs: the nation's Under-20s promoted as its own skip does (Pick For Me's, unless you picked), and who came and went
        const N = clubLinked() && headCoach.stage === 'close' ? headCoach : null;
        if (N && N.report && !hcKidsOn() && !(N.report.up || []).length) hcYouthAuto(N);
        const ups = ((N && N.report && N.report.up) || []).map(id => hcYouthMan(N, id)).filter(Boolean).map(m => [m.id, hcName(m)]);
        const rels = ((N && N.report && N.report.rel) || []).map(p => hcMan(N, p[1])).filter(Boolean).map(m => [m.id, hcName(m)]);
        clubDealsReady(job); const off = clubHasMoney(job) ? clubLeaving(job).map(hcName) : [];   // contracts not renewed, the assistant's choices: named on the summary (the review of Club 4)
        if (!clubNewSeason()) { stopAt('locked'); break; }
        out.left.push(...off); out.signed.push(...clubKept);
        out.promoted.push(...ups.filter(([id]) => hcMan(N, id)).map(x => x[1])); out.released.push(...rels.filter(([id]) => !hcMan(N, id)).map(x => x[1]));
        if (free) free = false; else seasons++;
        save();                                        // once a season
        if (typeof to === 'number' && seasons >= to) { steps++; break; }   // the Nth season played: stopped at the next one's first round
      } else break;                                    // sacked: the three clubs wait
      steps++;
    }
  } finally { hcHush = false; hcClubMode = was; }
  for (const m of job.pool) {
    const b = before.get(m.id);
    if (m.caps > 0 && (!b || b.caps === 0)) out.debuts.push(hcName(m));
    if (b && hcOverall(m) > b.ovr) out.risers.push({ s:hcName(m), pos:m.pos, from:b.ovr, to:hcOverall(m) });
  }
  out.risers.sort((a, b) => (b.to - b.from) - (a.to - a.from) || b.to - a.to).splice(3);
  if (back && to === 'game') out.stops.push({ id:'said', line:back.line });   // Next Game's result has no card but this summary: said with why it stopped
  out.at = { year:job.year, stage:job.stage };
  out.ms = Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0)*10)/10;
  hcLast = null;
  save();
  return out;
}

/* ---------- a game left when the app closed ---------- */
function clubLiveLoad() {                              // as the game loads (start, src/boot.js): a club game left under way is finished without you now
  if (!clubJob || !clubJob.live) { clubLeftNew = !!(clubJob && clubJob.leftCard); return false; }   // finished on an earlier load, its card not seen yet (hcLeftKeep, src/coach.js)
  const was = hcClubMode; hcClubMode = true;           // the job in use is the club's while it is finished (hcJob)
  try { clubLeftNew = !!hcResolveLive(clubJob); } finally { hcClubMode = was; }
  if (!clubLeftNew) save();
  return clubLeftNew;
}

/* ---------- the save ---------- */
function clubBoardClean(b) {
  const B = b && typeof b === 'object' && !Array.isArray(b) ? b : {}, T = B.target && typeof B.target === 'object' ? B.target : null;
  return { target:T && CLUB_TARGET[T.id] ? { id:T.id, place:hcIntOf(T.place, 1, CLUB.max) ?? 1 } : null, strikes:hcIntOf(B.strikes, 0, 9) ?? 0, since:hcIntOf(B.since, 0, 9999) ?? 0 };
}
/* A saved club job, rebuilt and checked: the world (clubWorldClean: null for one that cannot be played) and the men (hcManClean, as the
   national job's). Never throws: anything else broken is put right (a game left with no checkpoint, a round out of step: worked out again
   from the results). Fixtures are the seed's, never saved. A save without one loads as it did. */
function cleanClub(c) {
  try {
    const w = clubWorldClean(c);
    if (!w) return null;
    const pool = [], ids = new Set();
    for (const raw of (Array.isArray(c.pool) ? c.pool : []).slice(0, 40)) { const m = hcManClean(raw, 0, true); if (m && !ids.has(m.id)) { ids.add(m.id); pool.push(m); } }
    if (pool.length < HC.xi) return null;
    let stage = CLUB_STAGES.includes(c.stage) ? c.stage : 'tests';
    const job = { ...w, county:typeof c.county === 'string' && /^[A-Z]{2,8}$/.test(c.county) ? c.county : null, stage, round:hcIntOf(c.round, 0, 99) ?? 0, pool,
      nid:Math.max(hcIntOf(c.nid, 0, 1e6) ?? 0, ...pool.map(m => m.id)), squad:pool.map(m => m.id), sheet:null, pref:{ c:null, k:null },
      ...hcLayerOf(c), live:null, skip:clubSkipClean(c.skip), talk:hcTalkClean(c.talk), board:clubBoardClean(c.board),
      report:null, offers:null, totals:{ tests:0, won:0, drawn:0, lost:0, debuts:0 }, trophies:[], jobs:[], from:hcIntOf(c.from, 1, 9999) ?? 1,
      uw:hcIntOf(c.uw, 0, 100) ?? 0, offered:stage === 'close' && c.offered === true };   // Union Watch and the Call waiting (Club 3); none in a save before it
    Object.assign(job, hcTacKept(c.tac));             // the tactics (26 Dec 2026, src/coach.js); a save from before them has none
    const P = c.pref && typeof c.pref === 'object' ? c.pref : {};
    job.pref = { c:ids.has(P.c) ? P.c : null, k:ids.has(P.k) ? P.k : null };
    const T = c.totals && typeof c.totals === 'object' ? c.totals : {};
    for (const k of Object.keys(job.totals)) job.totals[k] = hcIntOf(T[k], 0, 1e6) ?? 0;
    if (Array.isArray(c.trophies)) for (const t of c.trophies.slice(-CLUBJ.trophies)) {
      if (!t || typeof t !== 'object' || t.kind !== 'league') continue;
      const year = hcIntOf(t.year, 1, 9999), name = String(t.name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
      if (year != null && name) job.trophies.push({ kind:'league', year, name });
    }
    if (Array.isArray(c.jobs)) for (const j of c.jobs.slice(-CLUBJ.jobs)) {
      if (!j || typeof j !== 'object' || typeof j.id !== 'string' || !/^[A-Z]{3}$/.test(j.id)) continue;
      const name = String(j.name || '').replace(/\s+/g, ' ').trim().slice(0, 32) || j.id;
      job.jobs.push({ id:j.id, name, from:hcIntOf(j.from, 1, 9999) ?? 1, to:hcIntOf(j.to, 1, 9999) ?? 1, why:j.why === 'sack' ? 'sack' : 'left' });
    }
    clubLeft(job, (Array.isArray(c.ex) ? c.ex : []).filter(s => typeof s === 'string' && s && s.length <= 24));   // the names of those who left lately (Club 5)
    clubHistClean(job, c);                             // the records, the Hall of Fame and the paper (src/club-history.js)
    trnClean(c.trn, job);                              // the session before the next game (src/club-train.js)
    clubPairClean(job, c);                             // the partnerships (src/club-pairs.js)
    clubMoodClean(job, c.pool);                        // how each player feels (src/club-mood.js)
    clubOthersClean(job, c);                           // the other clubs' players and moves, the shortlist, the rival (src/club-scout.js)
    clubAskClean(job, c); clubArmClean(job, c);                              // the dilemmas (src/club-ask.js)
    clubMoneyClean(job, c, c.pool);                    // the money and each player's contract (Club 4; a save from before it: a new club's)
    if (stage === 'tests' || stage === 'done') {
      // the round worked out again from the results: the first game of yours with none, so a save out of step never replays or skips one
      const i = clubYour(job), fx = clubFixtures(job, i);
      let r = 0; while (r < fx.length && (job.mine[r] || !fx[r].some(p => p.includes(job.id)))) r++;
      job.round = r; job.stage = stage = r < fx.length ? 'tests' : 'done';
      clubSquadSync(job);                              // the next game's call-ups (Club 3)
      if (stage === 'tests') {
        if (c.sheet && hcSheetOk(job, c.sheet)) job.sheet = { xi:c.sheet.xi.slice(), c:c.sheet.c, k:c.sheet.k };
        else clubSheetCover(job, c.sheet);             // a save from before Club 3, in a Test week: its seven with anyone called up covered
        const A = (job.sheet && !job.away && Array.isArray(c.away) ? c.away : []).filter(p => Array.isArray(p) && (p.length === 2 || (p.length === 3 && p[2] === 1)) && ids.has(p[0]) && !job.sheet.xi.includes(p[0]) && job.sheet.xi.includes(p[1]));
        if (A.length) job.away = A.slice(0, HC.xi).map(p => p.slice());
        job.live = hcLiveClean(c.live, job);
      }
      if (!job.board.target) job.board.target = clubTargetFor(job);
    } else if (stage === 'close') {
      const R = c.report && typeof c.report === 'object' ? c.report : {};
      job.report = { year:hcIntOf(R.year, 1, 9999) ?? Math.max(1, job.year - 1), retired:(Array.isArray(R.retired) ? R.retired : []).slice(0, 12).map(hcRetiredClean).filter(x => x && x.s),
        academy:(Array.isArray(R.academy) ? R.academy : []).filter(id => ids.has(id)).slice(0, 12) };
    } else {                                           // sacked: the three clubs, drawn again where the save's are not all in the level below
      const want = clubSackOffers(job), got = Array.isArray(c.offers) ? c.offers.filter(id => want.includes(id)) : [];
      job.offers = got.length === want.length ? got : want;
      job.report = { year:Math.max(1, job.year - 1), retired:[], academy:[] };
    }
    clubUwClean(job);                                  // Union Watch and the Call by the rule as it is now (src/club-call.js)
    hcIvClean(job, c);                                 // the interviews (26 Dec 2026, src/coach-interview.js), before anything reads the club's reputation; a save from before them has none
    clubMarketClean(job, c); clubMidOpen(job);         // what the transfer window has seen done (Club 5; none in a save before it)
    const L = stage === 'tests' || stage === 'done' ? hcLeftClean(c.leftCard, job) : null; if (L) job.leftCard = L;   // a game finished without you, its card not seen yet (src/coach.js)
    hcIvHold(job);
    return job;
  } catch (e) { return null; }
}

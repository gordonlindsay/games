/* =========================================================
   Club mode, Club 5: the transfer market (the plan's PR 10 in docs/head-coach/ and its section 2 "Transfers", as the owner's answers of 21 to
   23 Dec 2026 amend it). The rules only; the screen (src/ui-club-market.js) goes through clubMarket(job), clubSign, clubBidAccept and clubBidDecline.
   Everything is in Ovals (src/club-money.js), never real money, and reaches a match only through who is in the squad.

   - When (clubWindow): two transfer windows a season (the owner, 25 Dec 2026: "upgrades to squad should be in transfer windows twice a season").
     The summer's is the close season, from the season's end to Start Season, up to CLUBT.signings (4). The halfway one opens once half of your
     games are played and stays open for CLUBT.mid.games (3) more, up to CLUBT.mid.signings (2), with a shorter list of its own and one bid at
     most. Never on Minis or the Kids level (no money, so no market), never at a club you have just taken that waits in its close season (its
     own halfway window comes round in its first season), and never for the national job, which has no market at all (clubMarketWhy).
   - Free agents (clubMarketFree): 6 to 8, for a wage and no fee, one year's contract: released Under-20s, veterans and players whose
     contracts ended, all from other clubs (never one you let go: yours leave as the season starts, after the market has shut). Rated from 6
     under the division's norm at their shirt to 2 over, rarely over, and the best of them 1 to 9 better by the club's reputation (CLUBW.free, Club 6).
   - Players at other clubs (clubMarketRivals): each club of your division and the one above has one or more of its squad listed (about 24 in
     all), of those it would sell. They are the same people from one window to the next (26 Dec 2026, src/club-scout.js, which also has everybody else's:
     clubSearch looks through them all, at any time), as good as the club's row this season makes them.
     A list shows the best 6 to 12 by the scout's level (Club 6), of everyone or of the Front, the Halves or the Backs, half of them at a
     wage the level usually pays where there are as many. They keep the contract they have: its years left.
   - The fee (clubFee): twice the yearly wage the quality earns, times the years left (1: 0.5, 2: 1, 3: 1.5), times the age (23 or under 1.5, 24
     to 30 1, 31 or over 0.5). No haggling. From the division above they want half as much again in wages, less with a better reputation (CLUBW.drop, Club 6).
   - Bids for yours (clubBids, src/club-moves.js): 1 to 4 a summer and 0 to 2 at halfway, from a club of your division or the one above, at CLUBT.bid (0.8 to
     1.05) of the fee. Accept, decline, ask for more, or leave it: it goes as the window shuts. Declining costs nothing.
   - Names (clubMarketName, clubMarketIni): the name pools are small (38 to 128 surnames a country), so the same surnames come round. Nobody
     listed has the surname of one of yours, or of one of the last CLUBT.ex to leave you (job.ex) while the country's names allow; and each
     is listed with an initial: a free agent's a new one each summer, so the same surname a year on is plainly someone else (the review of Club 5); a club's player
     keeps his name and his initial for good, as he is the same person.
   - Fair play: nobody signed or promoted is sold inside 12 months (jn, the season he joined: only from the next summer; one signed at halfway joins the next season's, so from the summer after); the squad 14 to 24
     (counting those staying); no signing past the wage limit or the money there is; in the red the market is shut, except free agents while
     fewer than 14 could stay: those you let go but could still renew count (clubCouldStay), or letting players go, signing and renewing them
     again walked round it (the review of Club 5). The club a player leaves is a little weaker from the new season, the one he joins a little stronger: his
     shirt's weight times how far he is over the next there (share), on that club's drift.
   - Start Season (clubContractsDone): fewer than 14 left and the cheapest free agents make it up, by the same rules, then the academy as before.
     So Skip Ahead, which only starts seasons, never buys, sells or answers a bid.
   The lists come from the job's seed, the year and the rivals as the summer opens, so a reload shows the same ones; the save has only what
   you did (job.market, in the close season once something was done): season (the year), gone (each signing: its id in the lists and in your
   squad), done (your players no longer to be bid for: sold, declined or released), off (the surnames of those gone: no listing ever
   has a name your squad had as the summer opened), dr (each club's change in strength, in pips, put on its drift as the season starts, so the
   summer's lists never move under you), bids (the window's own, src/club-moves.js: [your player's id, the club, the bid, 1 asked for more, 2 back again]). Beside it job.ex: the surnames of the last CLUBT.ex to leave the club, for the next lists.
   ========================================================= */
const CLUBT = {
  signings:4,                                          // the most signed in a summer
  mid:{ signings:2, games:3, free:[4, 6], listed:16 },   // the halfway window: the most signed; how many of your games it is open for; its free agents, its listed players
  free:[6, 8], from:[-6, 2], lean:1.5,                 // free agents a summer; their rating against the division's norm; how far that leans to the lower end (1: evenly)
  listed:24,                                           // about how many players the other clubs list between them (how many a list shows is the scout's: CLUBW.shown)
  usual:[1, 2],                                        // what the level usually pays, in W: the wage, and the fee (half of a list shown: clubMarketRivals)
  oldest:32,                                           // the oldest player another club lists, as before they lasted: past it he may stop playing any summer (HC.retire). A search finds the rest
  fee:2, left:[0, 0.5, 1, 1.5],                        // the fee: yearly wages; by the years left
  age:[[23, 1.5], [30, 1], [99, 0.5]],                 // and by age, up to and including: half from HC.old, once a player declines
  bid:[0.8, 1.05],                                     // a bid against the fee (how many: CLUBV.bids, src/club-moves.js)
  ex:10,                                               // the last players to leave you whose surnames the lists keep off
  red:0.25,                                            // how far under nothing the season's end is guessed, in W, before a signing is warned of (clubRedAhead)
  over:[0.1, 0.5],                                     // how far over the next at his shirt a player is read, in pips (share)
};
const CLUB_GROUPS = { front:[1, 2, 3], halves:[4, 5], backs:[6, 7] };   // the list's filters
const CLUB_MARKET_NONE = { season:0, gone:[], done:[], off:[], dr:{} };

/* ---------- when ---------- */
/* The halfway window: open once this many of your season's games are played, until that many are ([opens, shuts]). */
function clubMidAt(job) { const n = clubYourGames(job).length, a = n >> 1; return [a, Math.min(Math.max(a + 1, n - 1), a + CLUBT.mid.games)]; }
/* The transfer window open now: 'summer', 'mid', or ''. */
function clubWindow(job) {
  if (!job || job.stage === 'close') return job ? 'summer' : '';
  if (job.stage !== 'tests' || clubYour(job) < 0) return '';
  const g = clubGames(job), [a, b] = clubMidAt(job);
  return g >= a && g < b ? 'mid' : '';
}
const clubSignings = job => (job.stage === 'close' ? CLUBT.signings : CLUBT.mid.signings);
/* The rounds the halfway window opens after, is first open for and shuts after, as the table numbers them, for the words. */
function clubMidRounds(job) { const G = clubYourGames(job), [a, b] = clubMidAt(job), r = q => (G[q - 1] ? G[q - 1].r + 1 : 0); return { opens:r(a), from:r(a + 1), shuts:r(b) }; }
/* Why the market is shut, or '' when it is open: 'none' (no money: Minis, Kids), 'stage' (no window open), 'new' (a club just taken,
   waiting for its first season), 'red' (the full game, the money below nothing: free agents to keep 14 only). */
function clubMarketWhy(job) {
  const w = clubWindow(job); if (!w) return 'stage';
  if (!clubHasMoney(job)) return 'none';
  if (w === 'summer' && (job.from || 1) >= job.year) return 'new';
  return clubMoneyBand(job) === 'full' && job.funds < 0 ? 'red' : '';
}
const clubMarketKey = job => (job.stage === 'close' ? 'market' : 'mid');   // each window's own record
const clubMarketDid = job => { const M = job[clubMarketKey(job)]; return M && M.season === job.year ? M : CLUB_MARKET_NONE; };   // what was done in this window, to read
function clubMarketMine(job) {                         // and to write
  const k = clubMarketKey(job);
  if (k === 'mid') clubMidOpen(job); else if (!job.market || job.market.season !== job.year) job.market = { season:job.year, gone:[], done:[], off:[], dr:{}, bids:clubBidsDraw(job) };
  if (!job[k].bids) job[k].bids = clubBidsDraw(job);    // a window opened before the bids were kept (26 Dec 2026)
  return job[k];
}
/* The halfway window as it opens (clubRecordGame, the game that brings it): the scout and the reputation its lists are drawn by, kept, so hiring
   one or building while it is open never changes who is on them. */
function clubMidOpen(job) {
  if (clubWindow(job) !== 'mid' || (job.mid && job.mid.season === job.year)) return;
  job.mid = { season:job.year, gone:[], done:[], off:[], dr:{}, sc:clubLv(job, 'sc'), rep:clubRep(job, true) };
  job.mid.bids = clubBidsDraw(job); clubWindowOpens(job); clubBidsBack(job);   // the bids for yours, and who is after those on your shortlist (src/club-moves.js)
}
const clubMidKept = (job, k, or) => (job.mid && job.mid.season === job.year && job.mid[k]) || or;
const clubListScout = job => (job.stage === 'close' ? clubScout(job) : clubMidKept(job, 'sc', clubLv(job, 'sc')));   // the scout and the reputation the lists are drawn by: as the window opened
const clubListRep = job => (job.stage === 'close' ? clubRep(job) : clubMidKept(job, 'rep', clubRep(job, true)));
const clubMarketMove = (M, id, d) => { const v = Math.round(((M.dr[id] || 0) + d)*1000)/1000; if (v) M.dr[id] = v; else delete M.dr[id]; };   // a club's change in strength, nothing kept where a sale and a signing cancel out (a reload dropped it)
const clubGoneIs = (job, id) => clubMarketDid(job).gone.some(g => g[0] === id);   // signed already
const clubStaying = job => job.pool.reduce((n, m) => n + ((m.c | 0) > 0 || m.rn > 0 ? 1 : 0), 0);   // the squad as the season would start: under contract or renewed

/* The most who could stay: those staying, and as many of those let go as the wage limit would still renew, the cheapest first. */
function clubCouldStay(job) {
  const cap = clubMoneyBand(job) === 'full' ? clubWageCap(job) : Infinity; let n = clubStaying(job), bill = clubBill(job, true);
  for (const m of job.stage === 'close' ? clubLeaving(job).sort((a, b) => (a.ask | 0) - (b.ask | 0)) : []) { bill += m.ask | 0; if (bill > cap) break; n++; }
  return n;
}

/* ---------- what a player costs ---------- */
/* The division's norm at a shirt, on the players' own 40 to 99. */
const clubNormRating = (k, pos) => Math.round(40 + (clubNormVal(k, pos) - 1)*59/4);
/* The fee for a player with this many years left, in Ovals to the nearest 50: 0 with none. */
function clubFee(job, m, years = m.c) {
  return clubRound(CLUBT.fee*clubWageOf(job, m)*CLUBT.left[clamp(years | 0, 0, 3)]*CLUBT.age.find(([a]) => m.age <= a)[1]);
}
/* What a player is worth to a club, in pips of its row's total: his shirt's weight in the side times how far he is over the next there. */
function clubShareOf(pos, over) {
  let w = 0; for (const k of HC_KEYS) w += HC_W[k][pos - 1];
  return Math.round(w*clamp(over, CLUBT.over[0], CLUBT.over[1])*1000)/1000;
}

/* ---------- the lists ---------- */
/* Players who have left the club (retired, released, sold or let go): the last CLUBT.ex surnames, the latest last. */
function clubLeft(job, names) {
  const all = [...new Set([...names.slice().reverse(), ...(job.ex || []).slice().reverse()])].slice(0, CLUBT.ex).reverse();
  if (all.length) job.ex = all;
}
/* A listed player's initial, by the country's own first names: the surname's place in them moved on one each year, so the surname a summer
   later never has the same one. */
const CLUB_INITIALS = { ENG:'ABCDEGHJKLMNRST', FRA:'ABCDEFGJLMNPRST', ITA:'ABCDEFGILMNPRSV', ARG:'ABCDEFGIJLMNPRST', JPN:'AHKMNRSTY', RSA:'ABCDEGHJKLMNPRST' };
function clubMarketIni(job, s) {
  const from = CLUB_INITIALS[clubNameOf(job)] || CLUB_INITIALS.ENG, h = [...hcNameKey(s)].reduce((a, c) => a*31 + c.charCodeAt(0) | 0, job.seed | 0) >>> 0;
  return from[(h + job.year + (job.stage === 'close' ? 0 : 5)) % from.length];   // the halfway window's another again
}
/* The surnames the lists never use: your squad's and the summer's leavers' (names), then the latest of those who left before while enough of
   the country's own are free for the lists (South Africa has 38 in all, so there it is the initial alone that tells them apart). */
function clubMarketAvoid(job, names) {
  const own = new Set((HC_NAME_FROM[clubNameOf(job)] || HC_NAME_FROM.ENG).flatMap(([k]) => HC_NAME_POOLS[k].map(hcNameKey))), used = new Set(names);
  let free = [...own].filter(k => !used.has(k)).length - CLUBT.free[1] - CLUBT.listed;
  for (const k of (job.ex || []).map(hcNameKey).reverse()) { if (used.has(k)) continue; if (own.has(k) && --free < 0) break; used.add(k); }
  return used;
}
/* A player for the lists: a shirt's skills at a row, gap pips under it, each a little off; then, with a rating wanted (at), moved alike to
   it. Never past the club ceiling at the shirt, as growth never is, so no signing takes a club past the weakest nation. */
function clubMarketMan(job, R, row, pos, o) {
  const ceil = clubCeiling(job), most = HC_KEYS.map((k, i) => Math.min(99, Math.round(hcPts(Math.min(5, ceil[i] + HC_PROFILE[pos][i])))));
  const fit = sk => sk.map((v, i) => clamp(Math.round(v), 1, most[i]));
  let raw = HC_KEYS.map((k, i) => hcPts(row[i] + HC_PROFILE[pos][i]) - (o.gap || 0)*98/4 + (R()*6 - 3));
  const m = hcManMake(R, { id:0, s:hcNameDraw(R, clubNameOf(job), o.used), age:hcInt(R, o.age[0], o.age[1]), pos, sk:fit(raw), pot:hcInt(R, o.pot[0], o.pot[1]), caps:0 });
  if (o.at != null) for (let n = 0; n < 60; n++) {                       // whole steps first, then a skill point at a time: a rating is rounded, so a whole one can step over it
    const d = o.at - hcOverall(m); if (!d) break;
    raw = raw.map(v => v + (n < 6 ? d*98/59 : Math.sign(d)*0.4)); m.sk = fit(raw);
  }
  return m;
}
/* A young listed player's stars, as a scout sees them: from his potential, a little off (his own draw, none of the lists'), and kept as a promoted
   Under-20's are (pz, hcYouthStars), so the player signed has the stars the list showed. None from HC.peak on: the game shows none. */
function clubMarketScout(job, id, m) {
  if (m.age >= HC.peak) return m;
  const lv = clubListScout(job), sure = m.age >= CLUBW.sure[lv - 1], x = m.pot + (sure ? 10 : clubSeedFor(job.seed, job.year, 73 + clubSalt(job), m.pos*100 + m.age, [...id].reduce((a, c) => a*31 + c.charCodeAt(0) | 0, 7) >>> 0) % 21) - 10;
  m.pz = x >= 90 ? HC.u20.stars[1] + 10 : x >= 70 ? HC.u20.stars[0] + 12 : HC.u20.stars[0] - 12;   // hkPotOf's three bands, each clear of hcYouthStars' own blur
  return m;
}
/* The summer's lists, whole: { free:[...], rivals:[...] }, each { id (as saved), kind, club (its code, or null), m (the player; id 0 till signed),
   ini (the initial shown), years, wage, fee, drop, share }. From the seed, the year, the two divisions and your squad's names as the summer opened, so signing, selling
   or releasing never changes them; the last ones asked for are kept. */
let clubMarketKept = { key:'', lists:null };
const clubSalt = job => (job.stage === 'close' ? 0 : 100);   // the halfway window's own draws
function clubMarketLists(job) {
  const i = clubLevel(job), at = [i, i + 1].filter(j => job.chain[j]);
  const did = clubMarketDid(job), mine = new Set(did.gone.map(g => g[1])), names = job.pool.filter(m => !mine.has(m.id)).map(m => hcNameKey(m.s)).concat(did.off.map(hcNameKey)).sort();
  const mid = job.stage !== 'close', salt = clubSalt(job), many = mid ? CLUBT.mid : CLUBT, key = [mid ? 'mid' : '', job.seed >>> 0, job.year, job.id, clubListScout(job), clubListRep(job), clubNameOf(job), job.cat, job.made ? job.made.id + HC_KEYS.map(k => job.made.row[k]) : '', ...at.map(j => job.chain[j].k + ':' + job.chain[j].ids.map(id => id + (job.drift[id] || 0)).join()), names.join(), (job.ex || []).join()].join('/');
  if (clubMarketKept.key === key) return clubMarketKept.lists;
  const used = clubMarketAvoid(job, names), shuffled = (a, R) => { a = a.slice(); for (let j = a.length - 1; j > 0; j--) { const x = Math.floor(R()*(j + 1)); [a[j], a[x]] = [a[x], a[j]]; } return a; };
  const rep = clubListRep(job) - 1, asks = (m, drop) => clubAsked(job, clubWageOf(job, m)*(drop ? CLUBW.drop[rep] : 1), rep + 1);   // the club's reputation (src/club-works.js)
  const F = driftRng(clubSeedFor(job.seed, job.year, 71 + salt, 0, 0)), norm = HC_KEYS.map(k => abilityOf(clubNorm(job.chain[i].k), k)), kinds = shuffled(['youth', 'old', 'ended', 'youth', 'old', 'ended', 'ended', 'ended'], F).slice(0, hcInt(F, many.free[0], many.free[1]));
  let shirts = [];
  const free = kinds.map((kind, n) => {
    if (!shirts.length) shirts = shuffled([1, 2, 3, 4, 5, 6, 7], F);
    const pos = shirts.pop(), span = CLUBT.from[1] + CLUBW.free[rep] - CLUBT.from[0] + 1, at = clubNormRating(job.chain[i].k, pos) + CLUBT.from[0] + Math.floor(span*Math.pow(F(), CLUBT.lean));
    const m = clubMarketMan(job, F, norm, pos, { at, used, age:kind === 'youth' ? [19, 21] : kind === 'old' ? [32, 34] : [24, 30], pot:kind === 'youth' ? [40, 100] : kind === 'old' ? [0, 0] : [0, 10] });
    clubMarketScout(job, 'free' + n, m);
    return { id:'free' + n, kind, club:null, m, ini:clubMarketIni(job, m.s), years:1, wage:asks(m, false), fee:0, drop:false, share:0 };
  });
  // the other clubs': as many each as makes about CLUBT.listed, of the players they would sell (src/club-scout.js), who are the same people from one window to the
  // next; picked by their places as the window opened, so one who signs for another club while it is open goes, and nobody takes his line
  const clubs = at.flatMap(j => job.chain[j].ids.filter(id => id !== job.id)), each = clamp(Math.round(CLUBT.listed/Math.max(1, clubs.length)), 1, 3), moved = clubMovedNow(job), turn = (id, q) => clubSeedFor(job.seed, job.year, 135 + salt, clubIdHash(id), q), rivals = [], had = [0, 0, 0, 0, 0, 0, 0];
  for (const id of clubs.slice().sort((a, b) => turn(a, 99) - turn(b, 99)).slice(0, mid ? Math.ceil(CLUBT.mid.listed/each) : clubs.length)) {
    const slots = Array.from({ length:14 }, (_, q) => q).filter(q => clubSeedFor(job.seed, job.year, 133, clubIdHash(id), q)/4294967296 < CLUBX.keen).sort((a, b) => had[a >> 1] - had[b >> 1] || turn(id, a) - turn(id, b));   // the shirts listed least first, so every group has its share
    let n = 0; for (const slot of slots) {
      const [code, off] = clubAt(job, id, slot), P = clubManOf(job, code); if (n >= each) break;
      if (moved.has(code) || P.n > job.year*2) { n++; had[slot >> 1]++; continue; }   // gone since the window opened, or come in for one who has
      const x = clubListing(job, code, id, slot, off); if (!x.keen || x.ended || x.m.age > CLUBT.oldest || used.has(x.name)) continue;
      used.add(x.name); rivals.push(clubStarred(job, x)); n++; had[slot >> 1]++;
    }
  }
  clubMarketKept = { key, lists:{ free, rivals } };
  return clubMarketKept.lists;
}
const clubIsFree = x => !x.club && !x.land;                // a free agent: no club, and not from abroad either
const clubListBest = (a, b) => hcOverall(b.m) - hcOverall(a.m) || a.fee - b.fee || (a.id < b.id ? -1 : 1);
const clubMarketFree = job => clubMarketLists(job).free.filter(x => !clubGoneIs(job, x.id)).sort(clubListBest);   // the free agents still there, the best first
/* The other clubs' players still there, the best of them, as many as the scout finds (clubMarketShown, src/club-works.js): of everyone, or of a group (CLUB_GROUPS: front, halves, backs).
   Half of those shown, where the lists have as many, ask what the level usually pays (CLUBT.usual): the best alone are the dearest, and at more than half
   of clubs a coach's first summer showed six and all six were over the wage limit (played through, 25 Dec 2026). Never by the money there is, so a signing,
   a sale or a release moves nobody on the list. Best first, as ever. */
function clubMarketRivals(job, group = null) {
  const shirts = CLUB_GROUPS[group], n = clubMarketShown(job), W = clubUnit(job), all = clubMarketLists(job).rivals.filter(x => (!shirts || shirts.includes(x.m.pos)) && !clubGoneIs(job, x.id)).sort(clubListBest);
  const usual = all.filter(x => x.wage <= CLUBT.usual[0]*W && x.fee <= CLUBT.usual[1]*W).slice(0, n >> 1);
  return [...usual, ...all.filter(x => !usual.includes(x)).slice(0, n - usual.length)].sort(clubListBest);
}
/* A player by the id a list has him under: a free agent in the window, or anybody's (his code), whoever's list he is on and with no window open too (src/club-scout.js). */
function clubMarketFind(job, id) { return typeof id !== 'string' || clubGoneIs(job, id) ? null : CLUB_CODE.test(id) ? clubManFind(job, id) : (clubWindow(job) && clubMarketLists(job).free.find(x => x.id === id)) || null; }

/* ---------- signing ---------- */
/* Your first windows at a club, the halfway one and the summer after it, nobody signed yet: a free agent may be that first signing over the wage limit
   (the owner, 23 Dec 2026: room for one signing always, as at a third of clubs everybody listed was refused the first time a coach opened the
   market). Never another club's player: with those let in too, a coach who took the dearest went from 64 seasons in the red to 137, of 349 (the review). Not in the red. */
const clubFirstFree = job => job.year - (job.stage === 'close' ? 1 : 0) === (job.from || 1) && !clubMarketWhy(job) && clubMoneyBand(job) === 'full' && !clubMarketDid(job).gone.length;
/* The money the season is likely to end with (in the close season, the next one), with a listed player (x) signed, or nobody: the money after the
   fee and what is still to come in, less what is still to go out, at a place. In the close season that is halfway between your seven's rank in the
   division and mid-table; in the season the table's own counts for as much as is played. */
function clubEndGuess(job, x = null) {
  const i = clubLevel(job), men = job.pool.filter(m => (m.c | 0) > 0 || m.rn > 0).concat(x ? [x.m] : []).map(m => ({ ...m, knock:0, fit:0, rs:0 })), xi = hcPickSeven(men, false, clubPickVal);
  const n = job.chain[i].ids.length, mine = xi.every(Boolean) ? rateOf(hcBlendOf(xi, hcPickCaptain(xi), 0)) : -1, rank = 1 + job.chain[i].ids.filter(id => id !== job.id && rateOf(clubRowOf(job, id)) > mine).length;
  const G = clubYourGames(job), g = job.stage === 'tests' ? clubGames(job) : 0, left = g ? 1 - g/G.length : 1, homes = clubHomes(job), home = g ? homes.filter(q => !job.mine[q.r]).length/Math.max(1, homes.length) : 1;
  const at = (rank + (n + 1)/2)/2, place = clamp(Math.round(g ? at + (clubPlaceNow(job, i) - at)*(1 - left) : at), 1, n);
  return job.funds - (x ? x.fee + x.wage*left : 0) - (clubBill(job, true, true) + Math.round(clubStaffPay(job)) + Math.round(clubUpkeep(job)))*left
    + clubUsual(job).gate*clubTixTake({ ...job, fol:clubFolAhead(job, place, G.length - g) }, clubCrowd(place, n))*home + Math.round(clubSponsorGuess(job, place, n, home, left)) + clubPrize(job, i, place, n)
    + (job.stage === 'tests' && job.back ? Math.max(0, job.back - (job.ledger.board | 0)) : 0);   // what is left of the first season's backing
}
/* Would it likely end in the red: CLUBT.red W under nothing. The sums are close once the place is known; the place is the guess, so it is said
   seldom, and is then usually right. Over 3,088 second seasons across every starting club of eight leagues (23 Dec 2026) it was said of 16 and all 16
   ended in the red; so did 179 of the rest (6%), nearly all by finishing low, which nobody can know as he signs. The full game only. */
function clubRedAhead(job, x = null) {
  if (clubMoneyBand(job) !== 'full' || (job.stage === 'close' && clubMoneyBase() !== 'full') || clubYour(job) < 0) return false;   // clubMoneyBase: the money the next season opens with (Juniors chosen since the last one ended)
  return clubEndGuess(job, x) < -CLUBT.red*clubUnit(job);
}
/* What a listed player adds to this season's wages: at halfway only the games still to come, so the wage limit counts what he costs, not a year he did
   not play (over 42 clubs, 25 Dec 2026: with the whole year counted 16 of 42 could sign nobody at all in their second season). */
const clubWageNow = (job, x) => Math.round(x.wage*clubLeftShare(job));
/* Why a listed player cannot be signed now, or '' when one can: the market shut (clubMarketWhy's word; in the red a free agent still signs
   while fewer than 14 could stay; 'own': fewer are staying, but only because you let go some you could renew), 'most' (this window's signings made), 'squad' (24 staying), 'limit' (past the wage limit; never a free agent as the first signing of your first summer, clubFirstFree), 'money' (the fee is
   more than the money). */
function clubSignWhy(job, x) {
  if (!x || (x.key && clubMovedNow(job).has(x.id))) return 'gone';   // or he has signed for another club this season
  const shut = clubMarketWhy(job), staying = clubStaying(job);
  if (shut && !(shut === 'red' && clubIsFree(x) && staying < CLUBM.min)) return shut;
  if (shut && clubCouldStay(job) >= CLUBM.min) return 'own';
  if (clubMarketDid(job).gone.length >= clubSignings(job)) return 'most';
  if (staying >= HC.max) return 'squad';
  if (clubMoneyBand(job) === 'full' && !(clubIsFree(x) && clubFirstFree(job)) && clubBill(job, true) + clubWageNow(job, x) > clubWageCap(job)) return 'limit';
  return x.fee > Math.max(0, job.funds) ? 'money' : '';
}
function clubSignNow(job, x) {                         // the signing itself, once nothing stands in its way: under contract, the fee booked
  const M = clubMarketMine(job), id = ++job.nid;
  const m = { ...x.m, id, sk:x.m.sk.slice(), ...hcManNew(), pk:hcPeakOf(job.seed, id), c:x.years, w:x.wage, jn:job.year + (job.stage === 'close' ? 0 : 1), yr:job.year, sf:x.fee };   // sf: what was paid, for the bids (clubBidMost)
  if (job.pool.some(q => hcNameKey(q.s) === hcNameKey(m.s))) m.s = nameText(x.ini + ' ' + m.s, SQUAD_SURNAME);   // two of a name: this one with an initial
    // yr: his first season here is the one about to start (Seasons at the Club)
  job.pool.push(m); M.gone.push([x.id, id]); const O = job.others;
  if (O && clubShortOf(job, x.id)) clubShortOff(job, x.id); if (O && O.want) { O.want = O.want.filter(w => w[0] !== x.id); if (!O.want.length) delete O.want; } clubOthersNone(job);
  if (x.fee > ((O && O.rec) || [])[clubLevel(job)]) O.rec[clubLevel(job)] = x.fee;   // the league's record
  if (x.fee) { clubBook(job, 'buys', x.fee); clubHistFee(job, 'paid', x.fee); }
  if (x.club && job.chain.some(c => c.ids.includes(x.club))) clubMarketMove(M, x.club, -x.share);   // one of the clubs you could meet
  clubSquadSync(job);
  return m;
}
/* Sign a listed player (its id in the lists): the player as he now is in your squad, or null when he cannot be (clubSignWhy). */
function clubSign(id) {
  const job = clubJob; if (practice || !job || job.live) return null;
  clubDealsReady(job);
  const x = clubWindow(job) ? clubMarketFind(job, id) : null;
  if (!x || clubSignWhy(job, x)) return null;
  const m = clubSignNow(job, x);
  hcLast = null; save();
  return m;
}

/* ---------- bids for yours ---------- */
/* Can he be bid for: under contract past this summer, a year or more at the club, and better than the division's norm at his shirt. */
const clubBidFor = (job, m) => (m.c | 0) > 0 && (m.jn || 1) < job.year && hcOverall(m) > clubNormRating(job.chain[clubLevel(job)].k, m.pos);
/* A new deal signed while a window is open (clubExtend): the bids stay on the years he had, or a year's contract made three was three times the bid for nothing. */
function clubBidKeep(job, m) { if (clubWindow(job) && clubHasMoney(job) && !clubMarketWhy(job)) { const M = clubMarketMine(job); M.yr = { ...M.yr, [m.id]:(M.yr || {})[m.id] ?? m.c }; } }
const clubBidWhy = job => (clubStaying(job) <= CLUBM.min ? 'squad' : '');   // why no bid can be accepted: 14 staying, the fewest a squad keeps
/* Accept a bid for one of yours (his id): the money in, the player gone. False when there is no bid, or the squad is at its least. */
function clubBidAccept(id) {
  const job = clubJob; if (practice || !job || job.live) return false;
  clubDealsReady(job);
  const b = clubBids(job).find(x => x.id === id);
  if (!b || clubBidWhy(job)) return false;
  const M = clubMarketMine(job), row = clubRowOf(job, b.club), its = { pos:b.m.pos, sk:HC_KEYS.map((k, i) => hcPts(abilityOf(row, k) + HC_PROFILE[b.m.pos][i])) };
  clubMarketFreed(job, b.m); clubMarketMove(M, b.club, clubShareOf(b.m.pos, clubManVal(b.m) - clubManVal(its)));
  clubBook(job, 'sales', b.amount); clubHistFee(job, 'got', b.amount); clubHistLeft(job, b.m);
  job.pool.splice(job.pool.indexOf(b.m), 1);
  if (job.pref) for (const k of ['c', 'k']) if (job.pref[k] === id) job.pref[k] = null;
  clubSquadSync(job); clubSheetWithout(job, id);
  hcLast = null; save();
  return true;
}
function clubBidDecline(id) {                          // Decline: nothing else changes
  const job = clubJob; if (practice || !job || !clubBids(job).some(x => x.id === id)) return false;
  const b = clubBids(job).find(x => x.id === id);
  clubMarketMine(job).done.push(id); clubBidMayBack(job, b);
  clubAskLater(job, 'bid', id);                        // and has something to say about it (src/club-ask.js)
  save();
  return true;
}
/* One of yours sold, released or let go while a window is open, before he goes: one who could have been bid for is done with, so the bids stay as they
   were drawn, and his name kept, so the lists do. */
function clubMarketFreed(job, m) {
  if (!clubWindow(job) || !clubHasMoney(job)) return;
  const M = clubMarketMine(job);
  if (clubBidFor(job, m) && !M.done.includes(m.id)) M.done.push(m.id);   // one whose bid was declined is there already
  if (!M.gone.some(g => g[1] === m.id)) M.off.push(m.s);
}

/* ---------- the market for a screen ---------- */
/* All of it at once: { why (clubMarketWhy's, '' when open), window (clubWindow's), left (signings), staying, min, max, money, bill, cap (null with no limit),
   free, rivals (the group's), bids }, first (a free agent may be the first signing over the limit), each listing with its own why (clubSignWhy's) and each bid with clubBidWhy's. */
function clubMarket(job, group = null) {
  clubDealsReady(job);
  const why = clubMarketWhy(job), on = !why || why === 'red', full = clubMoneyBand(job) === 'full', say = x => ({ ...x, why:clubSignWhy(job, x) });
  return { why, window:clubWindow(job), left:Math.max(0, clubSignings(job) - clubMarketDid(job).gone.length), staying:clubStaying(job), min:CLUBM.min, max:HC.max,
    money:job.funds, bill:clubBill(job, true), cap:full ? clubWageCap(job) : null, first:clubFirstFree(job),
    free:on ? clubMarketFree(job).map(say) : [], rivals:on ? clubMarketRivals(job, group).map(say) : [], bids:clubBids(job).map(b => ({ ...b, why:clubBidWhy(job) })) };
}

/* ---------- Start Season ---------- */
/* Fewer than 14 left as the season starts (clubContractsDone): the cheapest free agents the rules allow, the shirt with fewest first where
   two cost the same. The names signed. */
function clubMarketKeep(job) {
  const out = [];
  while (job.pool.length < CLUBM.min) {
    const at = s => job.pool.filter(m => m.pos === s).length;
    const x = job.stage === 'close' && clubMarketFree(job).filter(y => !clubSignWhy(job, y)).sort((a, b) => a.wage - b.wage || at(a.m.pos) - at(b.m.pos) || clubListBest(a, b))[0];
    if (!x) break;
    out.push(hcName(clubSignNow(job, x)));
  }
  return out;
}
/* The market shuts (clubNewSeason): the summer's moves on to the clubs' strength (their drift, evenly over the five abilities as a year's is,
   so each year's pull towards the level's norm wears them off), and nothing of it left in the save. */
function clubMarketShut(job) { const M = clubMarketDid(job); clubMarketMoves(job, M); clubLeft(job, M.off); delete job.market; }
/* The halfway window's, once the season's tables are final and the year has moved on (clubAdvance). */
function clubMidShut(job) { const M = job.mid; if (M && M.season === job.year - 1) { clubSignedIn(job, M.gone); clubMarketMoves(job, M); clubLeft(job, M.off); } delete job.mid; }
function clubMarketMoves(job, M) {
  for (const [id, d] of Object.entries(M.dr)) {
    if (id === job.id || !d) continue;
    const now = clubRowOf(job, id), to = Object.fromEntries(HC_KEYS.map(k => [k, clamp(abilityOf(now, k) + d/HC_KEYS.length, 1, 5)])), v = clubDriftOf(clubBaseRow(job, id), to);
    job.drift = { ...job.drift, [id]:v };
    if (!v) delete job.drift[id];
  }
}

/* ---------- the save ---------- */
/* What a save says was done in the window (cleanClub): in the close season the summer's (job.market), in the season the halfway one's (job.mid, with
   the scout and the reputation it opened with), only this year's, in the shape it is kept in, no more than can have been signed, and changes to
   clubs of the chain. Anything else is left out; with nothing done in the summer, no market in the job. */
function clubMarketClean(job, c) {
  const close = job.stage === 'close', M = c && (close ? c.market : c.mid);
  if ((!close && job.stage !== 'tests' && job.stage !== 'done') || !M || typeof M !== 'object' || M.season !== job.year) return;
  const list = v => (Array.isArray(v) ? v : []), clubs = new Set(job.chain.flatMap(x => x.ids)), out = { season:job.year, gone:[], done:[], off:[], dr:{}, ...(Array.isArray(M.bids) ? { bids:clubBidsClean(job, M.bids) } : null) };
  for (const g of list(M.gone)) if (Array.isArray(g) && typeof g[0] === 'string' && /^(?:free\d|[A-Z]{3}(?:\d|[a-n][0-9A-Za-z]{2})|[a-z]{3}\d[a-n][0-9A-Za-z]{2})$/.test(g[0]) && Number.isInteger(g[1]) && g[1] > 0 && g[1] <= job.nid && !out.gone.some(q => q[0] === g[0] || q[1] === g[1]) && out.gone.length < clubSignings(job)) out.gone.push([g[0], g[1]]);
  out.done = [...new Set(list(M.done))].filter(id => Number.isInteger(id) && id > 0 && id <= job.nid).slice(0, HC.max);
  out.off = list(M.off).filter(s => typeof s === 'string' && s && s.length <= 24).slice(0, HC.max);
  for (const [id, v] of Object.entries(M.dr && typeof M.dr === 'object' && !Array.isArray(M.dr) ? M.dr : {})) if (clubs.has(id) && id !== job.id && Number.isFinite(v) && v) out.dr[id] = clamp(v, -2, 2);
  const yr = Object.entries(M.yr && typeof M.yr === 'object' ? M.yr : {}).filter(([id, y]) => job.pool.some(m => m.id === +id) && [1, 2, 3].includes(y)); if (yr.length) out.yr = Object.fromEntries(yr);
  if (!close) { const lv = (v, hi) => (Number.isInteger(v) && v >= 1 && v <= hi ? v : 1); job.mid = { ...out, sc:lv(M.sc, CLUB_TOP), rep:lv(M.rep, 5) }; return; }
  if (out.gone.length || out.done.length || out.off.length || out.yr || out.bids) job.market = out;
}

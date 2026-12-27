/* =========================================================
   Club mode, Club 4: money (the plan's PR 9 in docs/head-coach/ and its section 2, as the owner's answers of 21 and 22 Dec 2026 amend it).
   The rules, the owner's:
   - In-game only. A club's money is a made-up coin, the Oval, never a real currency and never a currency's sign. It can never be bought
     with real money, earned by watching an ad, or swapped for anything outside the club, and nothing here touches the store (src/store.js):
     tools/coach.mjs section 9b proves it. One formatter, clubMoney: 950 Ovals, 12.5k Ovals, 1.2m Ovals.
   - Money buys players, never wins: the match (src/coach-model.js, simMatch) never reads a club's money (tools/club-money.mjs plays the
     same season with different money and gets the same scores).
     The one tie, by the owner's decision of 24 Dec 2026: the ticket price moves a home crowd, and the crowd the squad's mood (src/club-works.js).
   - By age group (clubMoneyBand): Minis, and the Kids level, no money at all (no money screen, no wages, no contracts to look after: they
     renew themselves); Juniors a simple game with near-endless money (the money is topped back up as each season opens, no wage limit, and
     the board sets no money target); everyone else the full game. With no age group given the Difficulty row says it (its Minis, Juniors
     and Adults).
   - The money game is fixed as a season opens (job.band, clubMoneyOpen). One opened on Minis or Kids books nothing all season; one opened on
     the full game or Juniors' books every game, those played on Minis or Kids too, out of sight: they show no money, and the season's books
     are the same whichever games they were (the review of Club 4: only the away games on Minis made money from nothing, only the home games
     brought the board's warning).
   The full game:
   - Wages by quality (clubWageOf): a player good enough for a level earns CLUBM.unit Ovals doubled for each level up the chain (500 at the
     floor, 1,000 a level up and so on), in proportion between levels (read from the levels' rows at run time, never from a club's place),
     at least CLUBM.fringe of the floor's.
   - The level unit W (clubUnit): about a fourteenth (CLUBM.ref) of what the division's usual squad earns: the median of its other clubs' wage bills
     (each club's own row this season, at run time; CLUBM.ref; about 500 Ovals at the floor), so every figure below sits on
     the wages a club of that division really pays whatever the gaps between the levels' rows are (a stronger league draws more), and
     each level up roughly doubles crowds, wages, ad boards and prize money. A club stronger than its division's middle pays more than
     14 W, a weaker one less. Every figure is in W of the level the club plays at (CLUBM).
   - Income: tickets at each home game (a mid-table season's CLUBM.gate W shared over the home games, a fifth more in the top three, a
     sixth less in the bottom three; in a smaller league its top and bottom quarter; and all of it times the club's following, which grows while it is above
     the board's target: clubFol, src/club-works.js), the ad boards (CLUBM.ads W a season shared over the home games, round more boards the higher the
     level; their names invented: src/club-boards.js) and prize money at the season's end, sliding evenly from the champions' CLUBM.prize
     W to nothing for last.
   - Costs: wages, shared over the season's games; the staff by their levels and the ground's upkeep (Club 6, src/club-works.js).
   - Contracts: 1 to 3 years at a fixed wage (c: seasons left, w: the wage, jn: the season the player joined), 1 year only from 32. At the
     close season a contract that has run out asks for the wage the player's quality now earns, less by the club's reputation (clubAsked, src/club-works.js), a tenth more for one who started more than
     half the games (ask); Renew or Let Go, the assistant's choice ready (clubAssist). Letting a player go is free. Releasing one early costs
     half the wages left on the contract (clubReleaseCost); past the money there is, only one that saves more in wages by the season's end
     than it costs (clubReleaseWhy), so a club in the red can still help itself.
   - The wage limit: no renewal takes next season's wage bill past CLUBM.cap of last season's income (a first season: the level's usual);
     the Money screen says so under it.
   - The board's money target, Stay Out of the Red: a season that ends with the money below nothing is a strike (src/club.js clubOutcome),
     as a badly missed place is; meeting both targets takes one away.
   - With the national job as well (Club 3, src/club-call.js): a Test week's club game that plays itself books its money as any game does, once
     (clubRecordGame); a player called up is under contract and paid as the rest are; the nation has no money at all. A club taken part way
     through the nation's years starts with a new club's money, waiting for its season or not, and nothing is booked for a season it did
     not play.
   The save (the club job): funds (whole Ovals), ledger (this season), last (last season's, with its end), band (the money game this season
   is played by, clubMoneyOpen: 'none', 'simple' or 'full'), kept (while on Juniors' money: the club's own, clubMoneyTo), part (2: a save from
   before club money, this season's games so far not in the books), auto (the close season's choices made with no money), and on each player c, w, jn and, at the close season, ask and rn (the choice:
   years to renew, 0 to let go). Cleaned by clubMoneyClean, settled by clubMoneySettle.
   The market (Club 5, src/club-market.js) books its fees under buys and sales. Staff and the ground (Club 6, src/club-works.js) set the staff, upkeep, crowd and ad boards from their levels and book build.
   ========================================================= */
const CLUBM = {
  unit:500,                                            // the wage of a player good enough for the floor, in Ovals; doubled at each level up
  ref:13.6,                                            // W: the wage bill of a squad made for the division's median club, over this (a mid-table season then ends a few per cent up)
  squad:14,                                            // a squad's usual wage bill at its level, in W (the board pays any more in a coach's first season, clubMoneyNew)
  start:5.5,                                           // the money a new club starts with, in W of its level: enough that a first season does not dip under nothing before its prize money comes (4 while the ad boards paid more by themselves)
  back:1.5,                                            // the board's backing in a coach's first season at a club, in W, with what a dear squad costs over the usual on top (the owner, 25 Dec 2026: gentler, and harder from the second)
  fringe:0.5,                                          // the least wage, of the floor's
  gate:8, top:1.2, low:5/6,                            // a season's tickets at mid-table, in W; the crowd in the top three; in the bottom three
  ads:4.5, boards:[6, 12],                             // the sponsors' season at their steady price, in W (CLUBSP.slot, src/club-sponsors.js; 5.5 when the ad boards came by themselves); 6 boards at the floor and one more a level, at most 12
  prize:8,                                             // the champions' prize money, in W
  staff:2, upkeep:1,                                   // a season's staff (four at level 1) and the ground's upkeep with nothing built, in W (clubStaffPay, clubUpkeep: src/club-works.js)
  cap:0.9,                                             // the wage limit, of last season's income (0.85 while the ad boards brought more by themselves: the same limit for a club nobody looks after, more for one that raises money)
  rise:0.1,                                            // the wage asked over the quality's, by a player who started more than half the games
  years:[1, 3], old:32, assist:2,                      // contracts' years; one year only from this age, the first a player can retire after (HC.retire; 31 until 26 Dec 2026); the assistant's renewals
  min:14,                                              // the fewest players a squad keeps (releases stop here; the academy tops it up)
  simple:100,                                          // Juniors: the money topped back up to this many W as each season opens
  most:1e9,                                            // the most the money is kept at, either way
};
const CLUB_LEDGER_IN = ['gate', 'ads', 'events', 'board', 'prize', 'cup', 'sales', 'photo'];
const CLUB_LEDGER_OUT = ['wages', 'release', 'staff', 'upkeep', 'build', 'buys', 'extras'];
const CLUB_LEDGER = [...CLUB_LEDGER_IN, ...CLUB_LEDGER_OUT];
const CLUB_LEDGER_NAMES = { gate:K_('Tickets'), ads:K_('Sponsors'), events:K_('Events##money raised'), board:K_('First-Season Backing##money the board gives a new coach'), prize:K_('Prize Money'), cup:K_('Cup'), sales:K_('Players Sold'), photo:K_('Photo Day'), extras:K_('Extras##dilemmas paid for'), wages:K_('Wages'),
  release:K_('Released Early'), staff:K_('Staff'), upkeep:K_('Ground Upkeep'), build:K_('Building'), buys:K_('Players Signed') };
const CLUB_MONEY_TARGET = K_('Stay Out of the Red');   // the board's money target, every season of the full money game
const clubLedgerNew = () => Object.fromEntries(CLUB_LEDGER.map(k => [k, 0]));

/* ---------- the money in words ---------- */
/* Ovals as the game shows them: 950, 12.5k, 125k, 1.2m, in the language's own decimal mark (999,500 is 1m, never 1,000k). The one
   formatter (tools/coach.mjs 9b). */
function clubMoneyNum(n) {
  const v = Math.round(+n || 0), a = Math.abs(v), sign = v < 0 ? '-' : '';
  const one = x => (typeof langNum === 'function' ? langNum(x) : String(x));
  if (a < 1000) return sign + one(a);
  if (a < 999500) { const k = a/1000; return sign + one(k >= 100 ? Math.round(k) : Math.round(k*10)/10) + 'k'; }
  const m = a/1e6; return sign + one(m >= 100 ? Math.round(m) : Math.round(m*10)/10) + 'm';
}
const clubMoney = n => T_('{0} Ovals##the club money', clubMoneyNum(n));
/* The coin (the owner, 23 Dec 2026): a gold coin with a rugby ball on it, drawn before an amount as a currency sign is. Flat fills, sized by the
   text beside it (.oc, styles.css). An amount on its own is the coin and the number, read out as clubMoney says it; one inside a phrase takes
   the coin where the number goes (clubCoinIn), so the language still orders the words. HTML, so never through esc(). */
const CLUB_COIN = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="10" r="9.6" fill="#a37522"/><circle cx="10" cy="10" r="8.4" fill="#ffcf3d"/><g transform="rotate(-35 10 10)"><ellipse cx="10" cy="10" rx="6.8" ry="4.1" fill="#5b3a06"/><path d="M5 10h10M8.3 8.6v2.8M10 8.6v2.8M11.7 8.6v2.8" fill="none" stroke="#ffe9a3" stroke-width="1" stroke-linecap="round"/></g></svg>';
const clubCoin = (n, show = clubMoneyNum(n)) => `<i class="oc" role="img" aria-label="${esc(clubMoney(n))}">${CLUB_COIN}${esc(show)}</i>`;
const clubCoinIn = (say, n) => esc(say('\u0001')).replace('\u0001', () => clubCoin(n));
const clubMoneySigned = n => (Math.round(+n || 0) > 0 ? '+' : '') + clubMoneyNum(n);   // a change: +1.2k, -350

/* ---------- who has money ---------- */
/* The money game now: 'none' (Minis, or the Kids level: no money at all), 'simple' (Juniors: near-endless money) or 'full'. The age group's;
   with none given (a new player is never asked one) the Difficulty row's, so its Juniors is Juniors' money as its Minis is none (the review
   of Club 4: Juniors picked there still had the adults' money, the warnings and the sack). */
function clubMoneyBase() {
  if ((typeof minisOn === 'function' && minisOn()) || hcKidsOn()) return 'none';
  const age = typeof profile !== 'undefined' && profile ? profile.age : null;
  return age === 'junior' || (!age && settings.diff === 0) ? 'simple' : 'full';
}
/* What the club shows and plays by. None is read now, so a family that switches to Minis or Kids sees no money from the next screen; else it is
   the season's own, set as it opened (job.band, clubMoneyOpen), so switching mid-season changes neither the money's rules nor the board's
   money target until the next season (the review of Club 4: switching to Juniors before Continue turned a season in the red into a target
   met and wiped the warning). A season opened with no money has none to its end, and the close season after it is the money game's now. */
function clubMoneyBand(job) {
  const now = clubMoneyBase();
  if (now === 'none' || !job || !job.band) return now;
  return job.band === 'none' && job.stage === 'close' ? now : job.band;
}
const clubBooks = job => (job.band || clubMoneyBase()) !== 'none';   // this season is in the books, seen or not
const clubHasMoney = job => clubMoneyBand(job) !== 'none';

/* ---------- the level unit and wages ---------- */
const clubLevel = job => Math.max(0, clubYour(job));
/* A shirt's value at a level: the level's row at that shirt's lean, weighted as the shirt weighs it (in pips), cached by the division's key. */
const clubNormVals = new Map();
function clubNormVal(k, pos) {
  const key = k + '/' + pos;
  if (!clubNormVals.has(key)) {
    const norm = clubNorm(k) || {};
    let a = 0, w = 0;
    HC_KEYS.forEach((s, i) => { const x = HC_W[s][pos - 1]; a += x*clamp(abilityOf(norm, s) + HC_PROFILE[pos][i], 1, 5); w += x; });
    clubNormVals.set(key, a/w);
  }
  return clubNormVals.get(key);
}
const clubManVal = m => { let a = 0, w = 0; HC_KEYS.forEach((s, i) => { const x = HC_W[s][m.pos - 1]; a += x*hcAbil(m.sk[i]); w += x; }); return a/w; };
/* The level a player is good enough for, as a fraction of the chain's levels (0 the floor's row at his shirt, 1 the next level's), read
   past either end by the nearest step. */
function clubManLevel(job, m) {
  const v = clubManVal(m), n = job.chain.length, vals = job.chain.map(c => clubNormVal(c.k, m.pos));
  const step = j => Math.max(0.05, vals[j + 1] - vals[j]);
  if (n < 2) return 0;
  if (v <= vals[0]) return (v - vals[0])/step(0);
  for (let j = 0; j < n - 1; j++) if (v <= vals[j + 1]) return j + (v - vals[j])/step(j);
  return Math.min(n, n - 1 + (v - vals[n - 1])/step(n - 2));
}
/* A season's wage for a player's quality now, in Ovals, to the nearest 50: the floor's W at its row, doubled at each level, at least the
   fringe's. */
const clubRound = v => Math.round(v/50)*50;
const clubWageOf = (job, m) => Math.max(clubRound(CLUBM.fringe*CLUBM.unit), clubRound(CLUBM.unit*Math.pow(2, clubManLevel(job, m))));
/* W at level i of the job's chain this season: the wage bill of a squad hcPoolNew makes (its own seed: no chance of the game's spent) for
   the division's median club, over CLUBM.ref. The median is read from every other club's bill as hcPoolNew shapes a squad at its row
   (three at each shirt, the second and third HC.gap under the first in skill points, unjittered; cheap), and the squad then made for that
   club (for two, when the count is even) has the jitter and the calibration a real squad has: one or two pools a division a season. Cached
   by the season, the division's clubs and their drift. A season has the W its summer had (clubUnitKeep, src/club-moves.js), whoever signs whom as it starts. */
const clubUnits = new Map();
function clubUnit(job, i = clubLevel(job)) {
  const chain = job.chain, kept = clubUnitKept(job, Math.min(i, chain.length - 1)); if (kept) return kept;
  const c = chain[Math.min(i, chain.length - 1)], ids = c.ids.filter(id => id !== job.id);
  const key = (job.seed >>> 0) + '/' + job.year + '/' + c.k + '/' + ids.map(id => id + ((job.drift || {})[id] || 0)).join('');   // the clubs and their drift, so a summer's moves (Club 5) read the same before and after a reload
  if (!clubUnits.has(key)) {
    if (clubUnits.size > 400) clubUnits.clear();
    const at = { chain }, bills = ids.map(id => {
      const row = hcRow(clubNat(job, clubRowOf(job, id))); let sum = 0;
      for (let pos = 1; pos <= HC.xi; pos++) {
        const top = row.map((v, j) => hcPts(v + HC_PROFILE[pos][j]));
        for (let r = 0; r < HC.perShirt; r++) sum += clubWageOf(at, { pos, sk:r ? top.map((v, j) => clamp(Math.round(v - HC.gap[r]*98/4), 1, Math.min(99, hcCap(row, pos, j)))) : top });
      }
      return [id, sum];
    }).sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)), h = bills.length >> 1;
    const mid = !bills.length ? [] : bills.length % 2 ? [bills[h][0]] : [bills[h - 1][0], bills[h][0]];
    let sum = 0;
    mid.forEach((id, n) => { sum += hcPoolNew(clubNat(job, clubRowOf(job, id)), clubSeedFor(job.seed, job.year, 61, i, n)).men.reduce((a, m) => a + clubWageOf(at, m), 0); });
    clubUnits.set(key, Math.max(1, sum/Math.max(1, mid.length)/CLUBM.ref));
  }
  return clubUnits.get(key);
}
/* The crowd for the place before a home game: a fifth more in the top three, a sixth less in the bottom three (in a smaller league,
   its top and bottom quarter). No place yet: the usual. */
const clubCrowd = (place, size) => { const e = Math.min(3, Math.floor(size/4)); return !place || !e ? 1 : place <= e ? CLUBM.top : place > size - e ? CLUBM.low : 1; };
/* The wage bill for a season: every player under contract (c above 0), or, at the close season, those staying (renewed at what they ask). Once games
   are played it is what the season's wages come to: those paid, and today's players for the games left, so one signed at halfway counts for the
   games he is here for, and one sold or released frees only what he had still to earn. rate: a full season of today's players, what each game is shared from. */
function clubBill(job, next = false, rate = false) {
  let s = 0;
  for (const m of job.pool) {
    if ((m.c | 0) > 0) s += m.w | 0;
    else if (next && m.rn > 0) s += m.ask | 0;
  }
  return rate || job.stage === 'close' ? s : clubPaid(job) + Math.round(s*clubLeftShare(job));
}
/* The part of the season still to play (1: all of it), and the wages paid in it. A season the books have only part of (part) reads as none played. */
const clubLeftShare = job => { const n = clubYourGames(job).length; return (job.stage !== 'tests' && job.stage !== 'done') || job.part || !clubBooks(job) || !n ? 1 : (n - clubGames(job))/n; };
const clubPaid = job => (clubLeftShare(job) < 1 ? job.ledger.wages | 0 : 0);

/* ---------- a season's money ---------- */
const clubYourGames = job => { const i = clubYour(job); return i < 0 ? [] : clubFixtures(job, i).map((rd, r) => ({ r, p:rd.find(p => p.includes(job.id)) })).filter(x => x.p); };
const clubBoardsN = i => Math.min(CLUBM.boards[1], CLUBM.boards[0] + i);
/* The level's usual season, mid-table, in Ovals: { gate, ads, prize, staff, upkeep, income }, for the wage limit's first season and the
   money screen. */
function clubUsual(job, i = clubLevel(job)) {
  const W = clubUnit(job, i), n = job.chain[i] ? job.chain[i].ids.length : 12;
  const gate = Math.round(CLUBM.gate*W), ads = Math.round(CLUBM.ads*W), prize = clubPrize(job, i, Math.ceil(n/2), n);
  return { gate, ads, prize, staff:Math.round(CLUBM.staff*W), upkeep:Math.round(CLUBM.upkeep*W), income:gate + ads + prize };
}
const clubPrize = (job, i, place, n) => (n < 2 ? 0 : Math.round(CLUBM.prize*clubUnit(job, i)*(n - place)/(n - 1)));
/* The wage limit for next season (or this one, mid-season): CLUBM.cap of last season's income; the level's usual for a first season, or
   after one that had money for only part of it (last.part), whose few lines would let nobody be renewed. In a coach's first season the limit has
   what a dear squad costs over the usual on top, as the board pays it (clubMoneyCover, in job.back): 4 clubs in 112 were handed over with
   wages past their own limit, so nobody could be signed at halfway (played through, 25 Dec 2026). */
function clubWageCap(job) {
  const L = job.last, cover = !L && job.back ? Math.max(0, job.back - Math.round(CLUBM.back*clubUnit(job))) : 0;
  const income = L && !L.part ? CLUB_LEDGER_IN.reduce((a, k) => a + (k === 'board' ? 0 : L[k] | 0), 0) : clubUsual(job).income;   // never the first season's backing: it is not there to pay the next one's wages
  return Math.round(CLUBM.cap*income + cover);
}
function clubBook(job, k, v) {                         // money in (an income key) or out (a cost key), into the ledger and the funds
  v = Math.round(v); if (!v) return;
  job.ledger[k] = (job.ledger[k] | 0) + v;
  job.funds = clamp(job.funds + (CLUB_LEDGER_IN.includes(k) ? v : -v), -CLUBM.most, CLUBM.most);
}
const clubShare = (total, k, n) => (n > 0 ? Math.round(total*(k + 1)/n) - Math.round(total*k/n) : 0);   // the k-th of n even shares of total, so the n add up to it
/* A game of yours: the tickets (home), the ad boards (home), and a share of the wages, the staff and the upkeep. Called as the result is
   recorded (clubRecordGame, src/club.js), before it is: the crowd is the table's as the game kicked off. A game played on Minis or Kids in
   a season that has money is booked as any other, out of sight. */
function clubMoneyGame(job, f) {
  if (!clubBooks(job)) return;
  const i = clubLevel(job), W = clubUnit(job, i), games = clubYourGames(job), n = games.length, k = games.findIndex(g => g.r === f.round);
  if (k < 0) return;
  const homes = games.filter(g => g.p[0] === job.id), h = homes.findIndex(g => g.r === f.round);
  clubSponsorsFill(job);                               // a place still free as the season starts (src/club-sponsors.js)
  if (h >= 0) {
    const size = job.chain[i].ids.length, place = clubGames(job) ? clubPlaceNow(job, i) : 0;
    const derby = clubDerbyCrowd(job), take = clubTixTake(job, clubCrowd(place, size)*derby*clubIdeaGame(job));   // the crowd, never more than the ground holds (Club 6), at the ticket price
    clubBook(job, 'gate', clubShare(CLUBM.gate*W, h, homes.length)*take);
    clubSponsorPay(job, h, homes.length);
    if ((job.band || clubMoneyBase()) === 'full') clubBook(job, 'board', clubShare(job.back | 0, h, homes.length));   // the first season alone
  }
  clubBook(job, 'wages', clubShare(clubBill(job, false, true), k, n));
  clubBook(job, 'staff', clubShare(clubStaffPay(job), k, n));
  clubBook(job, 'upkeep', clubShare(clubUpkeep(job), k, n));
}
/* The money as the season will end: the funds now and the prize money for the place (the season's end screen, before Continue). */
const clubMoneyEndFunds = (job, out) => job.funds + (clubBooks(job) ? clubPrize(job, out.i, out.place, out.n) + clubSponsorEnd(job, out.place, out.n) : 0);
/* In the red at the season's end: the full game only, and never the season a save from before club money was in the middle of (part 2). */
const clubRed = (job, out) => clubMoneyBand(job) === 'full' && job.part !== 2 && clubMoneyEndFunds(job, out) < 0;
/* The season's end (clubAdvance): the prize money booked, the ledger kept as last season's (with the money it ended on), a new one open.
   A season with no money (opened on Kids or Minis) leaves no last season: an older one's lines were never this one's. */
function clubMoneyClose(job, out) {
  if (clubBooks(job)) { clubBook(job, 'prize', clubPrize(job, out.i, out.place, out.n)); clubBook(job, 'ads', clubSponsorEnd(job, out.place, out.n)); }
  job.last = clubBooks(job) ? { ...job.ledger, end:job.funds, year:out.year, ...(job.part ? { part:true } : null) } : null;
  delete job.part; delete job.back; delete job.hag;                     // a season on Kids never took the summer's asks away (clubSponsorsFill)
  job.ledger = clubLedgerNew();
}
/* A new club's money (a new job, or a club taken after the sack): CLUBM.start W of its level. And the board's backing (job.back, the owner,
   25 Dec 2026: "Gentler" for a first season, "Sign sponsors and use the match-day ideas, and nearly any club ends season one with a small
   profit. It gets harder from season two"): CLUBM.back W and what the squad it hands you costs over its level's usual wages (CLUBM.squad W), paid
   over the first season's home games as a line of its own. Until then the dear squad's part was in the opening money, so the books read as a loss
   for wages the coach never chose. Nothing booked, no last season. */
const clubMoneyCover = job => Math.max(0, clubBill(job, false, true) - CLUBM.squad*clubUnit(job));
const clubMoneyStart = job => Math.round(CLUBM.start*clubUnit(job));
function clubMoneyNew(job) {
  job.ledger = clubLedgerNew(); job.last = null; delete job.part; delete job.auto; delete job.band; delete job.kept; delete job.market; delete job.mid; delete job.ex; delete job.deals; delete job.keptD; delete job.hag; clubEventsOver(job); clubWorksNew(job);
  for (const m of job.pool) clubContract(job, m, null);
  job.funds = clubMoneyStart(job); job.back = Math.round(CLUBM.back*clubUnit(job) + clubMoneyCover(job));
}
/* The wages signed over the level's usual (CLUBM.squad W a season), for as long as the contracts run. */
function clubOver(job) {
  const W = clubUnit(job); let s = 0;
  for (let y = 1; y <= CLUBM.years[1]; y++) s += Math.max(0, job.pool.reduce((a, m) => a + ((m.c | 0) > 0 ? (m.c >= y ? m.w | 0 : 0) : (m.rn | 0) >= y ? m.ask | 0 : 0), 0) - CLUBM.squad*W);
  return Math.round(s);
}
/* The money game changes, as a season opens (or in the close season after one with no money, clubMoneyBack):
   - to Juniors': the club's own money is put by (kept) and the money topped up (near-endless), as it is each season;
   - from Juniors': the club's own money comes back as it was, a debt too, so the near-endless money never comes across and a season of it never
     wipes a debt (the review of Club 4), nor do the summer's lines paid with it stay in the new season's books (the review of Club 6). A club that has only had Juniors' money keeps no more than a new club's (clubMoneyStart);
   - to the full game from either: no less than a new club's money at the level it plays at now, unless it is in debt, and the wages signed
     over the level's usual while there was no limit are covered (clubOver), so the seasons without money never put it in the red (the review:
     after six on Minis 17 of 120 ended their first with money there, against none that had it throughout). */
function clubMoneyTo(job, now) {
  const was = job.band;
  clubWorksTo(job, was, now); clubSponsorsTo(job, was, now);   // the staff and the ground go with the money (Club 6), and the sponsors signed with them
  if (was === 'simple' && now !== 'simple') { job.ledger = clubLedgerNew(); job.funds = Number.isInteger(job.kept) ? job.kept : Math.min(job.funds, Math.round(clubMoneyStart(job) + clubMoneyCover(job))); delete job.kept; }
  if (now === 'simple') { if (was && was !== 'simple') job.kept = job.funds; job.funds = Math.max(job.funds, Math.round(CLUBM.simple*clubUnit(job))); }
  if (now === 'full' && was && was !== 'full') { const over = clubOver(job); job.funds = job.funds < 0 ? job.funds + over : Math.max(job.funds, Math.round(CLUBM.start*clubUnit(job)) + over); }
  job.band = now;
}
/* A season opens: its money game fixed (job.band) and the money made ready for it. */
function clubMoneyOpen(job) {
  job.ledger = job.ledger || clubLedgerNew(); delete job.part; delete job.auto; clubEventsOver(job);
  clubMoneyTo(job, clubMoneyBase());
}
/* The close season after a season with no money, the money now on: what it has is made ready at once, once the contracts are chosen, so the
   screens never show money the next season would not open with. */
const clubMoneyBack = job => { if (job.band === 'none' && job.stage === 'close' && clubHasMoney(job)) clubMoneyTo(job, clubMoneyBase()); };

/* ---------- contracts ---------- */
const clubYearsMax = m => (m.age >= CLUBM.old ? 1 : CLUBM.years[1]);
/* A contract at the wage the player's quality earns: `years` (1 to 3, one from 32), or drawn from the job's seed and the player's id. */
function clubContract(job, m, years) {
  const y = years == null ? 1 + ((clubSeedFor(job.seed, job.year, 31, m.id, 0) >>> 8) % 3) : years;
  m.c = clamp(y | 0, 1, clubYearsMax(m)); m.w = clubWageOf(job, m); m.jn = job.year;
  delete m.ask; delete m.rn;
}
/* The close season, as the season ends (before the players' year, clubYearEnd): a year off every contract, and a contract that has run out
   marked for what the player started (more than half the games: the ask goes up a tenth). */
function clubContractsRun(job) {
  const n = clubYourGames(job).length;
  for (const m of job.pool) {
    if (!Number.isInteger(m.c)) clubContract(job, m, null);
    m.c = Math.max(0, m.c - 1);
    if (!m.c) m.hf = (m.st | 0)*2 > n ? 1 : 0;
  }
}
/* After the players' year (clubYearEnd): the academy's new players signed for 3 years, each run-out contract's ask at the quality now, and
   the assistant's choices ready (Renew or Let Go). With no money (Minis, Kids) every run-out contract renews itself (auto: the money back on
   before the season starts, the assistant chooses then, clubDealsReady). */
function clubContractsOpen(job) {
  for (const m of job.pool) if (!Number.isInteger(m.c)) clubContract(job, m, 3);
  clubMoodClose(job);                                  // one who has grown into the best seven will sign after all (src/club-mood.js)
  for (const m of job.pool) if (m.c === 0) { m.ask = clubAsked(job, clubWageOf(job, m)*(m.hf ? 1 + CLUBM.rise : 1)*clubMoodAsk(job, m)); delete m.hf; m.rn = 0; }
  delete job.auto;
  if (!clubHasMoney(job)) { clubRenewAll(job); job.auto = true; return; }
  clubAssist(job); clubMoneyBack(job);
}
/* Every run-out contract not already renewed renews itself, as a club with no money has it. */
const clubRenewAll = job => {
  for (const m of clubEnding(job).sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id)) if (!(m.rn > 0) && clubStaying(job) < HC.max) m.rn = Math.min(CLUBM.assist, clubYearsMax(m));   // the best first: past 24 only with signings made before Kids was switched on (Club 5)
};
/* Kids or Minis switched off in the close season: the choices were made with no money, so the assistant makes them now, to the wage limit. */
function clubDealsReady(job) { if (job.auto && job.stage === 'close' && clubHasMoney(job)) { delete job.auto; clubAssist(job); clubMoneyBack(job); } }
const clubEnding = job => job.pool.filter(m => m.c === 0);
const clubLeaving = job => clubEnding(job).filter(m => !(m.rn > 0));   // those let go as Start Season comes
/* Your best seven, by id: Pick For Me's from the whole pool, everyone fit and Fresh (a knock or tired legs never cost a contract). */
const clubBestSeven = job => new Set(hcPickSeven(job.pool.map(m => ({ ...m, knock:0, fit:0, rs:0 })), false, clubPickVal).filter(Boolean).map(m => m.id));
/* The assistant's choices (Skip Ahead's, and every close season's to start with), for CLUBM.assist years (one from 32) while the wage limit
   allows: your best seven first (Pick For Me's from everyone, all fit; the owner, 23 Dec 2026: one of them was let go in about 1 in 5 first
   close seasons, the limit reached by dearer cover), then the best two at each shirt, the best first in both; the rest let go. */
function clubAssist(job) {
  const end = clubEnding(job), cap = clubMoneyBand(job) === 'full' ? clubWageCap(job) : Infinity;
  for (const m of end) m.rn = 0;
  const staying = job.pool.filter(m => m.c > 0), seven = clubBestSeven(job), top = m => (clubAskLast(job, m) ? 2 : seven.has(m.id) ? 1 : 0);   // asked for one more year: first of all
  for (const m of end.slice().sort((a, b) => top(b) - top(a) || hcOverall(b) - hcOverall(a) || a.id - b.id)) {
    const better = staying.filter(x => x.pos === m.pos && hcOverall(x) >= hcOverall(m)).length;
    if (clubMoodOut(job, m) || (better >= 2 && !top(m)) || clubStaying(job) >= HC.max || clubBill(job, true) + m.ask > cap) continue;
    m.rn = Math.min(CLUBM.assist, clubYearsMax(m)); staying.push(m);
  }
}
/* Renew (years 1 to 3) or let go (0) a run-out contract at the close season. False where the wage limit refuses it, or, after signings, a
   squad of 24 already staying. */
function clubRenewSet(job, id, years) {
  const m = hcMan(job, id);
  if (!m || m.c !== 0 || job.stage !== 'close') return false;
  const y = clamp(years | 0, 0, clubYearsMax(m));
  if (y > 0 && clubMoodOut(job, m)) return false;      // Wants Out signs nothing (src/club-mood.js)
  if (y > 0 && !(m.rn > 0) && clubMoneyBand(job) === 'full' && clubBill(job, true) + m.ask > clubWageCap(job)) return false;   // one already renewed is in the bill: only the years change
  if (y > 0 && !(m.rn > 0) && clubStaying(job) >= HC.max) return false;
  m.rn = y;
  return true;
}
/* The next choice for a run-out contract, a tap at a time: Renew 1, 2, 3 Years (as many as the age allows), Let Go. False where the wage
   limit refuses to renew one let go: nothing changes, and the row says why (clubManDeal, src/ui-club.js; the review of Club 4). */
function clubRenewNext(job, id) {
  const m = hcMan(job, id); if (!m || m.c !== 0) return false;
  const y = (m.rn | 0) + 1;
  return clubRenewSet(job, id, y <= clubYearsMax(m) ? y : 0);
}
/* A new deal before the old one runs out: in the last year of a contract, in the season or its close season, a year or two more (one from
   CLUBM.old), at the wage the player's quality earns now, less by the club's reputation, a tenth more for one who has started more than half the games so far, and paid from
   now on. clubExtendWhy: '' where it can be signed, 'no' (not the last year, or a game under way), 'mood' (Wants Out: src/club-mood.js), 'last' (retires this summer), or 'limit' (past the wage limit). */
const clubExtendYears = m => (m && m.age >= CLUBM.old ? 1 : 2);
const clubExtendAsk = (job, m) => clubAsked(job, clubWageOf(job, m)*(job.stage === 'tests' && (m.st | 0)*2 > clubGames(job) ? 1 + CLUBM.rise : 1)*clubMoodAsk(job, m));
function clubExtendWhy(job, m) {
  if (!m || m.c !== 1 || job.live || (job.stage !== 'tests' && job.stage !== 'close') || !clubHasMoney(job)) return 'no';
  if (clubMoodOut(job, m)) return 'mood';
  if (clubAskGoing(job, m.id)) return 'last';          // a farewell season (src/club-ask.js)
  const ask = clubExtendAsk(job, m), more = Math.round((ask - (m.w | 0))*clubLeftShare(job));   // one who asks for no more than now adds nothing, whatever the bill is already
  return more > 0 && clubMoneyBand(job) === 'full' && clubBill(job, job.stage === 'close') + more > clubWageCap(job) ? 'limit' : '';
}
function clubExtend(id, years) {
  const job = clubJob, m = job && hcMan(job, id);
  if (practice || !m || clubExtendWhy(job, m)) return false;
  clubBidKeep(job, m);                                 // a bid already made is for the contract he had
  m.w = clubExtendAsk(job, m); m.c = 1 + clamp(years | 0, 1, clubExtendYears(m));
  clubMoodSet(m, Math.max(0, m.md | 0), 0);            // wanted: a fresh start (src/club-mood.js)
  save();
  return true;
}
/* Start Season N (clubNewSeason): the choices made. Renewed at the ask; let go, gone (free). A squad left under CLUBM.min is made up with the
   cheapest free agents the market's rules allow (clubMarketKeep, Club 5; their names kept in clubKept for Skip Ahead's summary), then from
   the academy. With no money now (Kids switched on in the close season) nobody goes: every run-out contract renews itself (the review of
   Club 4: the assistant's Let Gos were still acted on, with no screen left to change them). */
let clubKept = [];
function clubContractsDone(job) {
  const gone = [];
  clubDealsReady(job);
  if (!clubHasMoney(job)) clubRenewAll(job);
  for (const m of job.pool.slice()) {
    if (m.c !== 0) continue;
    if (m.rn > 0) { m.c = m.rn; m.w = m.ask | 0; delete m.ask; delete m.rn; clubMoodSet(m, Math.max(0, m.md | 0), 0); continue; }   // a new contract, a fresh start
    clubMarketFreed(job, m);                           // the summer's free agents stay as they were listed
    clubHistLeft(job, m);
    gone.push(hcName(m)); job.pool.splice(job.pool.indexOf(m), 1);
  }
  clubMoodSummer(job);                                 // before anyone new comes (src/club-mood.js)
  if (job.pref) for (const k of ['c', 'k']) if (!hcMan(job, job.pref[k])) job.pref[k] = null;
  clubKept = clubMarketKeep(job);
  if (job.pool.length < CLUBM.min) {
    const fresh = hcSeeded(clubSeedFor(job.seed, job.year, 23, 0, 0), () => hcAcademy(job, clubNat(job, clubDevRow(job)), CLUBM.min - job.pool.length));
    for (const m of fresh) clubContract(job, m, 3);
  }
  return gone;
}
/* Releasing a player early: half the wages left on the contract (this season's games still to come and every season after), in Ovals. */
function clubReleaseCost(job, m) {
  if (!m || !(m.c > 0)) return 0;
  const games = clubYourGames(job), n = games.length, left = job.stage === 'tests' ? Math.max(0, n - clubGames(job)) : 0;
  const seasons = job.stage === 'tests' ? m.c - 1 : job.stage === 'done' ? m.c - 1 : m.c;
  return clubRound(((m.w | 0)*Math.max(0, seasons) + (n ? (m.w | 0)*left/n : 0))/2);
}
/* What releasing him saves in wages by the season's end (at the close season, the next one's): his share of the games still to come. */
function clubReleaseSaves(job, m) {
  if (!m || !(m.c > 0) || job.stage === 'done') return 0;
  const n = clubYourGames(job).length;
  return job.stage !== 'tests' ? m.w | 0 : n ? Math.round((m.w | 0)*Math.max(0, n - clubGames(job))/n) : 0;
}
/* Why a player cannot be released now, or '' when one can: the squad at its least, a game under way, or the money not there. In the red (or
   going below nothing for it) a release still goes ahead where it saves more by the season's end than it costs: the season ends better for
   it (the review of Club 4: every release was refused in the red, and the coach could do nothing but win). */
function clubReleaseWhy(job, m) {
  if (!m || !(m.c > 0) || job.live || job.stage === 'sacked') return 'no';
  if (job.pool.length <= CLUBM.min) return 'squad';
  if (clubMoneyBand(job) === 'full' && job.funds - clubReleaseCost(job, m) < 0 && clubReleaseCost(job, m) >= clubReleaseSaves(job, m)) return 'money';
  return '';
}
function clubRelease(id) {
  const job = clubJob, m = job && hcMan(job, id);
  if (practice || !m || clubReleaseWhy(job, m)) return false;
  if (clubBooks(job)) clubBook(job, 'release', clubReleaseCost(job, m));
  clubMarketFreed(job, m);
  if (!clubWindow(job)) clubLeft(job, [m.s]);          // with a transfer window open as it shuts, so its lists stay put
  clubHistLeft(job, m);
  job.pool.splice(job.pool.indexOf(m), 1); clubSquadSync(job); clubSheetWithout(job, id);
  if (job.pref) for (const k of ['c', 'k']) if (job.pref[k] === id) job.pref[k] = null;
  hcLast = null;
  save();
  return true;
}

/* The team sheet once one of yours has gone, released or sold (id): Pick For Me's again where he was on it. */
function clubSheetWithout(job, id) {
  const s = job.sheet;
  if (s && s.xi.includes(id)) { job.sheet = null; delete job.away; }
  else if (s && !hcSheetOk(job, s)) clubSheetCover(job, s);   // a Test week: with the best one gone the next best is called up, and is covered in your seven (Club 3)
}

/* ---------- the save ---------- */
/* The money as a save reads it back (cleanClub): whole Ovals within CLUBM.most, a ledger of the known keys only, and each player's contract
   (raw: the saved pool, by id) put right: a player with none gets one as a new club's would. A club saved before Club 4 (no money in it) gets
   a new club's money for the squad it has, and the season it is in the middle of is never judged for the red (part 2). */
function clubMoneyClean(job, c, raw) {
  const int = (v, lo, hi) => (Number.isFinite(+v) ? clamp(Math.round(+v), lo, hi) : null);
  const led = L => Object.fromEntries(CLUB_LEDGER.map(k => [k, int(L && L[k], 0, CLUBM.most) ?? 0]));
  if (['none', 'simple', 'full'].includes(c.band)) job.band = c.band;   // nothing there: clubMoneySettle, once the profile is read
  if (c.band === 'simple' && typeof c.kept === 'number' && int(c.kept, -CLUBM.most, CLUBM.most) != null) job.kept = int(c.kept, -CLUBM.most, CLUBM.most);
  clubWorksClean(job, c);                              // the staff and the ground (Club 6)
  clubEventsClean(job, c); clubSponsorsClean(job, c);  // match day and the sponsors (src/club-events.js, src/club-sponsors.js)
  job.ledger = c.ledger && typeof c.ledger === 'object' ? led(c.ledger) : clubLedgerNew();
  const L = c.last && typeof c.last === 'object' && !Array.isArray(c.last) ? c.last : null;
  job.last = L ? { ...led(L), end:int(L.end, -CLUBM.most, CLUBM.most) ?? 0, year:int(L.year, 1, 9999) ?? Math.max(1, job.year - 1), ...(L.part === true ? { part:true } : null) } : null;
  const by = new Map((Array.isArray(raw) ? raw : []).filter(m => m && typeof m === 'object').map(m => [m.id, m]));
  for (const m of job.pool) {
    const r = by.get(m.id) || {}, cc = int(r.c, 0, 3), w = int(r.w, 0, CLUBM.most);
    if (cc == null || w == null || (cc === 0 && job.stage !== 'close')) { clubContract(job, m, null); continue; }
    m.c = cc; m.w = w; m.jn = int(r.jn, 1, 9999) ?? job.year; if (r.sf != null && int(r.sf, 0, CLUBM.most) != null) m.sf = int(r.sf, 0, CLUBM.most);   // sf: what was paid for him (src/club-market.js)
    if (m.c === 0) { m.ask = int(r.ask, 0, CLUBM.most) ?? clubWageOf(job, m); m.rn = clamp(int(r.rn, 0, 3) ?? 0, 0, clubYearsMax(m)); }
  }
  const funds = typeof c.funds === 'number' ? int(c.funds, -CLUBM.most, CLUBM.most) : null, on = job.stage === 'tests' || job.stage === 'done';
  job.funds = funds ?? Math.round(clubMoneyStart(job) + clubMoneyCover(job));   // after the contracts: what they cost is in it, for a season already under way
  if (!job.last && int(c.back, 1, CLUBM.most) != null && c.back > 0) job.back = int(c.back, 1, CLUBM.most);   // the first season's backing, still being paid
  if (on && (funds == null || c.part === 2)) job.part = 2;
  if (job.stage === 'close' && c.auto === true) job.auto = true;
}
/* A club just read from a save, once the age group is known too (restore, src/persistence.js, reads the profile after the club): one with
   no band yet, from before club money, takes the age group's, and on Juniors its near-endless money at once. A season opened on Kids has none
   to its end. */
function clubMoneySettle(job) {
  if (!job || job.band || job.stage === 'sacked') return;
  clubMoneyTo(job, job.kids && job.stage !== 'close' ? 'none' : clubMoneyBase());
}

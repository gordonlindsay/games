/* =========================================================
   Club mode, Club 6: staff and the ground (the plan's PR 11 in docs/head-coach/ and its section 2, "Staff" and "Ground"). The rules only; the
   screen (src/ui-club-works.js) goes through clubWorks(job), clubStaffMove and clubBuild. Everything is in Ovals (src/club-money.js), never real money.

   - Changed at any time (the owner, 25 Dec 2026: "upgrades to staff and stadium facilities can be at any point during the season, not just at the
     end"; clubWorksWhy): in the season, and in the close season, where what is changed counts from the new one. Never on Minis or the Kids level (no
     money), nor on the season's last screen, nor at a club you have just taken that waits in its close season.
     In the season: a member of staff moves a level and counts, and is paid, from your next game; he can be put back until it is played, and then has
     CLUBW.settle (5) of your games before he moves again (job.hired), so nobody is hired for the home games alone. A step of the ground is paid for
     at once and takes CLUBW.build of your games (job.sites), the season's end at the latest; what was there serves until it is ready.
   - Staff (job.staff): a scout (sc), a physio (md), media (me) and commercial (co), each at level 1 to 5 (the owner, 25 Dec 2026: "Five levels of scouts and medic etc should be there too"; three until then, which are now 1, 3 and 5), paid by the season (CLUBW.pay, in W of the
     level the club plays at): four at level 1 cost what the staff cost before Club 6. Each moves one level a summer, up or down, and back
     again until the season starts. None moves up while the club is in the red; down always.
     The scout: 2 or 3 from the academy a year, then always 3, with better potential at each level (the level he has been at for at least half of the
     season's games: job.scn), and at each level a better chance that one of them is a real talent (below); how sure a youngster's stars are (a guess; exact
     from 21; exact); and how many of the other clubs' players the market shows. The physio: fewer knocks, and at level 3 half of those out
     come back Fresh. Media: bigger crowds, and a talk that goes wrong costs less (never past HC.mood). Commercial: more from sponsors, ideas and events.
   - The ground (job.ground): how many it holds (cap, a step of CLUBW.holds), the pitch, the training centre and the medical room, each level
     1 to 5 (the owner, 24 Dec 2026: five steps of each), built once and paid for at once; one step of each a summer, and one at a time in the season, never past the money there is. A club you take, and one saved before Club
     6, has the ground its level needs (clubGroundNew: room for its crowd in the top three), so nobody lost a crowd to the update.
     Holding more: the crowd is never bigger than the ground, and each step built brings an ad board. How many want to come is the club's following
     (below), so a step of it shows in the crowd once a club has done better than it was asked to. What each brings, by what it is for:
     earnings: capacity (the crowd it can hold, the boards) and the pitch (the crowd); injuries: the pitch (knocks at home) and training (knocks
     anywhere); recovery: medical (fit for the next game after a knock, or back Fresh after missing it); development: training (your players grow faster,
     and higher: past the league's own level by CLUBW.high, still under the ceiling, clubDevRow in src/club.js; those of HC.old and over fade slower; and a
     better chance of a real talent). Never how anyone plays on the day.
   - The price is the plan's, and never under CLUBW.least of the level's W, so nothing pays for itself inside a season at a rich club.
     Upkeep is CLUBM.upkeep W and CLUBW.keep (5%) a season of what you have paid to build.
   - What a well-run club is for (the owner, 26 Dec 2026: "I've been unable to attract better players to be able to build and go beyond ... I actually got
     demoted, even though my facilities are 4 or 5 out of 5, my staff are 4 or 5 out of 5"; asked what they should bring, he chose better players who
     want to join, his own players growing, stars from the academy, and still a premium to drop a league; and about ten seasons for the six promotions
     when a club is run well). Until then staff cost more than they gave, the training centre grew players faster but never higher, and a good name
     saved nothing on a renewal: over 24 clubs of 16 seasons one that built and hired all it could was at level 3.2 of 7, and one that only bought
     players at 4.2.
     A real talent (clubTalents, as the academy's players come): from the scout's level and the training centre's, each its own chance (CLUBW.gem.odds), so up to two
     a summer; CLUBW.gem.up skill points a skill better than the academy's usual, with CLUBW.gem.pot more potential, so always three stars.
   - Reputation (clubRep; the owner, 24 Dec 2026: "Better facilities add to the team reputation and make signings easier"): 1 to 5, from every step you
     have built and the leagues won at this club, and a little from what you say in interviews (the owner, 26 Dec 2026; hcIvRep, src/coach-interview.js: at most
     a quarter of a level either way, only after a game, and halved as the season ends, so a window's lists stay as they opened). Players ask less, to sign, to
     renew and for a new deal (CLUBW.ask, clubAsked), those from the division above
     want less of the extra to drop a level, but always a quarter more than their wage (CLUBW.drop), and the best free agents are better (CLUBW.free). As
     the window opened: what is built after it counts from the next, so the lists and prices never move under you. Fees and what you sell for are
     untouched, as they go by quality alone: no buying cheap to sell dear.
   - Money never wins a match, but for the ticket price's part in the squad's mood (clubTixMood). The rest reaches the pitch by who is fit, how fast and how high players grow, who comes from the academy and who can be paid.
   - The money game (clubMoneyBand): a season that books nothing (Minis, Kids) has everyone at level 1 and the ground's extras idle (clubLv), as
     nothing is paid for them. What Juniors' near-endless money pays for stays with it: the club's own staff and ground are put by and come back
     with its own money (clubWorksTo).
   - Skip Ahead never hires or builds: it keeps what there is.
   - The following (job.fol; the owner, 26 Dec 2026: "crowds need to be changed because they're not filling enough. You're upgrading the stadium, you're
     not really seeing much change because of it. I think they should fill faster for overachievement, and that will drive revenue"): how many come,
     against the level's usual crowd (1: the usual), carried from game to game and from season to season. Until then the crowd was the level's own but
     for a fifth more in the top three and a sixth less in the bottom three, so a stand built early filled no seats, and going up brought no more people
     than the old ground held while wages, staff and upkeep doubled.
     One rule moves it (clubFolGame): after each of your games it goes CLUBW.fol.pace (a tenth) of the way to where your place in the table takes it
     (clubFolTo): a tenth more people for each place above the board's target, a twentieth fewer for each below, within CLUBW.fol.at. In a league of under
     twelve (CLUBW.fol.size) each place counts for more, or the champions of a league of seven would draw half of what those of a league of fourteen do. A board
     that asks for more than mid-table never makes a crowd harder to please than mid-table does, or the best side in the league would lose people by finishing
     third. So the further above what was asked the faster they come, a run of wins shows within a few home games, a league won brings nearly the most there are,
     a club that does as it was asked keeps the usual crowd and the small profit it had, and a poor season empties the seats again. In a season's first games it
     moves less (CLUBW.fol.from): a table says little after one round. It is a share of the level's usual, so a club that goes up takes its people into a league
     with bigger crowds: that is when the next step of the ground has somebody waiting to come in.
     Everything about a crowd reads it (clubWant): the tickets, the ticket prices, the ground's picture, the season's forecast. Nothing bought moves it (no
     price, idea, member of staff or step of the ground), so nobody can pay for a crowd; and the sack starts a new club at the usual. A season that books
     nothing (Minis, Kids) neither moves it nor reads it. Where more want to come than the ground holds, how many are turned away is said (clubSeats).
     Measured, the game before it against this one, over 48 clubs of ten seasons: a coach whose side plays 3 points better than its skills and who builds the
     next stand as soon as he can pay for it has tickets of 8.9 against 12.0 W a season, 3.9 against 5.9 W left over, and 1.4 against 1.8 steps and hires.
     A new stand's seats were 9% filled in its first year and 18% in its second, now 24% and 42%, and 47 of 74 stands had nobody in them all that first year,
     now 19 of 77. The same coach's clubs that finish where they were asked to (or mid-table) about break even, -0.9 against -0.2 W, and one whose side plays
     6 points worse ends as many seasons in the red, 46% against 45%.
   - Ticket prices (job.tix; the owner, 24 Dec 2026): Low, Normal or High, for the next home game, changed at any time up to its kick-off and kept
     until changed. Low brings a bigger crowd, and a bigger crowd lifts the squad's mood for that game (clubTixMood); High a smaller one, which
     dips it, and more money (CLUBW.tix). What moves the mood is the crowd that comes, so a ground already full gains nothing from Low, and one
     with more wanting in than it holds can charge High and stay full. Inside the mood's own limit (HC.mood). Normal is the game as it was.
     Only the full money game has them: on Juniors, Minis and Kids tickets are Normal.
   The save: staff { sc, md, me, co }, five (1: its levels are of five), ground { cap, had (the step it came with), pitch, train, med, paid }, keptW (both, put by while on Juniors'
   money), tix (the ticket price, 0 or 2: none is Normal), fol (the following: none is the usual, 1), and in the close season, once something has changed, works { season, staff (as the summer opened), built }.
   In the season, where there is anything to keep: hired { role: [the level before, your games played then] }, sites [[part, your games played when it is
   ready]], scn [your games in the books, those with the scout at 2 or more, 3 or more, 4 or more, at 5], and ready (what was finished and not looked at yet).
   ========================================================= */
const CLUBW = {
  pay:[0.5, 0.7, 0.9, 1.1, 1.3],                       // one role's season by level, in W (up to 3 until 26 Dec 2026: four at level 5 took 12 W of about 16 coming in)
  academy:[2, 2, 3, 3, 3], pot:[0, 4, 8, 12, 16], shown:[6, 7, 9, 10, 12], sure:[99, 23, 21, 20, 0],   // the scout: the fewest from the academy a year; their potential; the market's list; the age from which a youngster's stars are exact
  knock:[1, 0.88, 0.75, 0.62, 0.5], fresh:[0, 0, 0, 0.25, 0.5],             // the physio: the chance of a knock (of HC.knock); of coming back from one Fresh
  crowd:[1, 1.025, 1.05, 1.075, 1.1], talk:[1, 0.88, 0.75, 0.62, 0.5],           // media: the crowd; what is left of a talk that went wrong
  ads:[1, 1.08, 1.16, 1.27, 1.4],                                 // commercial: the ad boards (a little under its cost with the boards a club starts with, over it once the ground has more)
  usual:[150, 250, 375, 600, 1000, 1600, 2600], two:[150, 375],   // the usual crowd at each level of the chain, in seats: the money's own measure, the same in every country (clubPeople turns seats into people); a chain of two leagues has further to climb
  fol:{ over:0.1, under:0.05, size:12, pace:0.1, from:5, at:[0.8, 1.6] },   // the following: more people for each place above what was asked, and fewer for each below, a place counting for more in a league of under this many clubs (size); how far of the way each game takes it, less in a season's first games (from); the least and the most, of the usual crowd
  holds:[300, 500, 900, 2000, 3300],                   // what the ground holds, by step, in seats
  pitch:[1, 1.03, 1.05, 1.08, 1.1], home:[1, 0.95, 0.9, 0.85, 0.8],   // the pitch: the crowd; the chance of a knock at home
  train:[1, 1.1, 1.2, 1.35, 1.5], high:[0, 0.12, 0.25, 0.4, 0.55],    // training: how fast your players grow; how far above the league's own level they can, in pips (clubDevRow)
  fade:[1, 0.9, 0.8, 0.7, 0.6], fitter:[1, 0.97, 0.95, 0.92, 0.9],    // and what those of HC.old and over lose a year; the chance of a knock anywhere
  gem:{ odds:[0, 0.15, 0.3, 0.6, 1], up:20, pot:40 },  // a real talent from the academy: the chance by the scout's level, and again by the training centre's; how much better than the usual, in skill points a skill; how much more potential
  med:[0, 0.1, 0.25, 0.4, 0.5], rest:[0, 0.1, 0.2, 0.3, 0.4],         // medical: the chance a knock does not cost the next game; that one who misses it comes back Fresh
  price:{ cap:[2000, 8000, 20000, 50000], pitch:[1500, 3000, 6000, 12000], train:[3000, 6000, 12000, 25000], med:[1500, 3000, 6000, 12000] },   // each next step, in Ovals
  least:{ cap:[3, 3.5, 4.4, 4], pitch:[1, 1.5, 2, 3], train:[1.5, 2.5, 3.5, 5], med:[1, 1.5, 2, 3] },                                  // and never under this, in W
  rep:{ base:20, step:3.5, won:8, most:3, at:[0, 36, 52, 68, 84] },   // reputation, in points: to start with; for each step built; for each league won at the club, this many at most; what each of its five levels takes
  ask:[1, 0.85, 0.72, 0.6, 0.5], drop:[1.5, 1.4, 1.35, 1.3, 1.25], free:[1, 3, 5, 7, 9],   // by reputation: the wage a player asks, signing or staying; and to drop a level; how much better the best free agents are
  keep:0.05,                                           // a season's upkeep of what was paid to build
  settle:5, build:{ cap:4, pitch:2, train:3, med:3 },  // in the season, in your games: before a member of staff moves again; how long a step of each part takes
  tix:[[1.15, 0.82], [1, 1], [0.85, 1.22]], lift:0.5,    // ticket prices, Low, Normal and High: the crowd, and the price; the most a price moves the mood (-1 to 1) either way, as much as a good talk (HC_TALK.step)
};
const CLUB_STAFF = ['sc', 'md', 'me', 'co'], CLUB_GROUND = ['cap', 'pitch', 'train', 'med'];
const CLUB_TOP = 5;                                    // the last level of every part of the ground, and of the staff
const clubStaffNew = () => Object.fromEntries(CLUB_STAFF.map(k => [k, 1]));
/* The real people a country's seats stand for (the owner, 27 Dec 2026: "Review crowd attendee sizes for French and English Premiership clubs especially ...
   Currently, the leagues are showing something like 2.6k"). Until then every country had England's crowds, counted from its lowest league up, so a Top 14 club drew 600.
   Each is [seats, people], rising, read in a straight line between two of them; the seats are the usual crowds and the grounds above, and a club near the foot of a big league (a sixth under the usual), so that it does not fall to the crowds of the league below. Only what is
   shown goes through it (clubPeople): the money, the mood and how full a ground looks still go by the seats, so no club is richer or poorer for it.
   The usual crowds with a source, as searches gave them on 27 Dec 2026 (the season's average a match): England's Premiership 14,769 and Championship 2,053
   (2025-26), National League 1 694 (2024-25); France's Top 14 16,114 (2024-25), Pro D2 6,396 (2025-26); Japan's Division 1 9,174 (2023-24). South Africa's
   10,000 is ours: the Stormers drew 25,153 and the Bulls 14,245 (2024-25), and three smaller sides share the league. Every other one, and every ground, is
   the game's own guess. */
const CLUB_PEOPLE = {
  eng:[[150, 100], [250, 160], [300, 200], [375, 250], [500, 350], [600, 400], [900, 650], [1000, 700], [1600, 2000], [2000, 5000], [2150, 9500], [2600, 14800], [3300, 20000]],
  fra:[[150, 400], [250, 1200], [300, 2000], [310, 4200], [375, 6400], [500, 9000], [600, 16100], [900, 20000], [2000, 27000], [3300, 35000]],
  jpn:[[150, 300], [250, 700], [300, 1000], [375, 2000], [490, 5500], [500, 6000], [600, 9200], [900, 15000], [2000, 25000], [3300, 35000]],
  rsa:[[150, 500], [300, 2000], [310, 6500], [375, 10000], [500, 14000], [900, 20000], [2000, 30000], [3300, 45000]],
  uni:[[150, 800], [300, 2000], [375, 3000], [500, 5000], [900, 8000], [2000, 12000], [3300, 20000]],
  arg:[[150, 500], [300, 1500], [375, 2500], [500, 4000], [900, 7000], [2000, 12000], [3300, 20000]],
  esp:[[150, 200], [300, 600], [375, 1000], [500, 2000], [900, 4000], [2000, 8000], [3300, 15000]],
  ita:[[150, 250], [300, 800], [375, 1500], [500, 3000], [900, 5000], [2000, 10000], [3300, 15000]],
};
function clubPeople(job, seats) {
  const P = CLUB_PEOPLE[job.p] || CLUB_PEOPLE.eng; let a = [0, 0], b = P[0];
  for (let i = 1; i < P.length && seats > b[0]; i++) { a = b; b = P[i]; }   // past the last of them, on at its slope
  return Math.round(a[1] + (b[1] - a[1])*(seats - a[0])/(b[0] - a[0]));
}
const clubUsualCrowd = (job, i = clubLevel(job)) => { const U = job.chain.length === 2 ? CLUBW.two : CLUBW.usual; return U[clamp(i, 0, U.length - 1)]; };
/* The ground a club at this level has: the first step with room for its crowd in the top three. */
function clubGroundNew(job, i = clubLevel(job)) {
  const need = clubUsualCrowd(job, i)*CLUBM.top, at = CLUBW.holds.findIndex(h => h >= need), cap = at < 0 ? CLUBW.holds.length - 1 : at;
  return { ...(job.chain.length === 2 ? { v:2 } : null), cap, had:cap, pitch:1, train:1, med:1, paid:0 };   // v: a chain of two leagues, its grounds counted since 27 Dec 2026 (clubWorksClean)
}
function clubWorksNew(job) { job.five = 1; job.staff = clubStaffNew(); job.ground = clubGroundNew(job); delete job.works; delete job.keptW; delete job.tix; delete job.fol; clubWorksOver(job); }
const clubWorksOver = job => { delete job.hired; delete job.sites; delete job.scn; delete job.ready; };   // nothing of a season's own left

/* ---------- what each level does ---------- */
/* The level that counts for a season: 1 in one that books nothing. */
const clubLv = (job, k) => (clubBooks(job) ? (CLUB_STAFF.includes(k) ? (job.staff || {})[k] : (job.ground || {})[k]) || 1 : 1);
/* The commercial manager sponsors and fundraisers deal with, and the scout whose report you read (src/coach-scout.js): a move counts once a game has
   been played with it, as it can be put back until then (the reviews of 25 and 26 Dec 2026: up for the signing and back down, three seasons were signed
   at a level never paid for; up for the report and back down, the whole plan was read for nothing). */
function clubLvPaid(job, k = 'co') { const h = clubHired(job, k); return !clubBooks(job) ? 1 : (job.stage === 'close' ? clubWorksDid(job).staff || {} : h && h.back ? { [k]:h.was } : job.staff || {})[k] || 1; }
/* The scout as the summer opened: who is hired in it starts with the season, so the lists and the stars never change under you. In the season, now. */
const clubScout = job => (clubBooks(job) ? (job.works && job.works.season === job.year ? job.works.staff : job.staff || {}).sc || 1 : 1);
const clubMarketShown = job => CLUBW.shown[clubListScout(job) - 1];
/* The scout the year's academy goes by (clubYearEnd): the best level he has been at for at least half of the season's games, so one hired for the last
   of them brings nobody. A save from before this has the level he is at. */
function clubScoutYear(job) { const [n, ...at] = job.scn || [0]; return !clubBooks(job) || !n ? clubLv(job, 'sc') : 1 + at.filter(v => v*2 >= n).length; }
/* The club's reputation, 1 to 5 (now: with this summer's building, for the screen). */
function clubRep(job, now = false) {
  if (!clubBooks(job) || !job.ground) return 1;
  const g = job.ground, late = !now && job.works && job.works.season === job.year ? job.works.built.length : 0, steps = Math.max(0, g.cap - g.had) + g.pitch + g.train + g.med - 3 - late;
  const won = (job.trophies || []).filter(t => t.kind === 'league' && t.year >= (job.from || 1)).length, R = CLUBW.rep, pts = R.base + R.step*steps + R.won*Math.min(R.most, won) + ((job.iv && job.iv.rep) | 0);   // iv: what you have said after matches (hcIvRep, src/coach-interview.js)
  return R.at.filter(p => pts >= p).length;
}
/* Is a player of yours known for certain: his stars are his potential's, no guess (hkPotOf, src/ui-coach.js). */
function clubScoutSure(m) {
  const job = clubJob; if (!hcClubMode || !job || !m) return false;
  const h = clubHired(job, 'sc'), lv = h && h.back ? h.was : clubScout(job); if (m.age < CLUBW.sure[lv - 1]) return false;
  const q = hcMan(job, m.id); return !!q && q.s === m.s;
}
/* What a player asks for, from his wage by quality (v) and the reputation (rep): to the nearest 50, or 10 once the reputation brings it down, as to 50 a
   few per cent of a starting club's wages was nothing (the review of Club 6). A signing's (src/club-market.js), a renewal's and a new deal's (src/club-money.js). */
const clubAsked = (job, v, rep = clubRep(job)) => (rep > 1 ? Math.round(v*CLUBW.ask[rep - 1]/10)*10 : clubRound(v));
const clubPotStars = pot => (pot >= 90 ? 3 : pot >= 70 ? 2 : 1);
/* A game's knocks (clubFitness, src/club.js; bog: a dilemma's, src/club-ask.js): { knock: the chance for a starter, back: that it does not cost the next game, fresh: that he comes back Fresh }. */
const clubCare = (job, home, bog = 1) => ({ knock:bog*HC.knock*CLUBW.knock[clubLv(job, 'md') - 1]*CLUBW.fitter[clubLv(job, 'train') - 1]*(home ? CLUBW.home[clubLv(job, 'pitch') - 1] : 1), back:CLUBW.med[clubLv(job, 'med') - 1], fresh:1 - (1 - CLUBW.fresh[clubLv(job, 'md') - 1])*(1 - CLUBW.rest[clubLv(job, 'med') - 1]) });   // the physio's chance and the medical room's, either one
const clubTrain = job => CLUBW.train[clubLv(job, 'train') - 1], clubFade = job => CLUBW.fade[clubLv(job, 'train') - 1];
const clubGrowTo = (job, lv) => { const row = clubDevRow(job, lv); return Math.round([1, 2, 3, 4, 5, 6, 7].reduce((a, pos) => a + hcOverall({ pos, sk:HC_KEYS.map((k, i) => hcCap(row, pos, i)) }), 0)/7); };   // the Overall your players can grow to here with the training centre at a level, over the seven shirts, for the screen
/* The year's real talents (clubYearEnd, src/club.js; the chance from its own seed): of the academy's new players (men), one by the scout's year and one by the
   training centre. row: the row the club's players grow towards, as growth still stops there (hcCap). */
function clubTalents(men, row, scout, train) {
  const G = CLUBW.gem; let n = 0;
  for (const lv of [scout, train]) if (rnd() < G.odds[lv - 1] && n < men.length) { const m = men[n++]; m.pot += G.pot; m.sk = m.sk.map((v, i) => Math.max(v, Math.min(hcCap(row, m.pos, i), v + G.up))); }
}
const clubTalkSoft = (job, v) => (v < 0 ? v*CLUBW.talk[clubLv(job, 'me') - 1] : v);   // a talk that went wrong, the next game's mood (hcComment, src/coach.js)

/* ---------- the money of it ---------- */
const clubStaffPay = (job, staff = job.staff) => (clubBooks(job) ? CLUB_STAFF.reduce((a, k) => a + CLUBW.pay[((staff || {})[k] || 1) - 1], 0) : CLUBM.staff)*clubUnit(job);   // a season's staff, in Ovals, not rounded (clubMoneyGame shares it out)
const clubUpkeep = job => CLUBM.upkeep*clubUnit(job) + CLUBW.keep*((job.ground || {}).paid || 0);
const clubRoom = job => CLUBW.holds[clamp((job.ground || {}).cap | 0, 0, CLUBW.holds.length - 1)], clubHolds = job => clubPeople(job, clubRoom(job));   // in seats; and in people, as it is shown
const clubBoardsNow = job => clubBoardsN(clubLevel(job)) + Math.max(0, (job.ground ? job.ground.cap - job.ground.had : 0));   // the level's, and one for each step built
/* The crowd for the table's part in it (clubCrowd): how many want to come (clubWant), and how many do, never more than the ground holds; and that as a
   share of the level's usual, for the tickets. */
const clubWant = (job, by = 1) => clubUsualCrowd(job)*clubFol(job)*by*CLUBW.crowd[clubLv(job, 'me') - 1]*CLUBW.pitch[clubLv(job, 'pitch') - 1];
const clubCrowdNow = (job, by = 1) => Math.min(clubRoom(job), clubWant(job, by));
const clubGate = (job, by = 1) => clubCrowdNow(job, by)/clubUsualCrowd(job);
const clubFull = job => clubWant(job, CLUBM.top) > clubRoom(job) + 0.5;   // too small for the crowds a good season brings
/* ---------- the following ---------- */
const clubFol = job => (clubBooks(job) && job.fol ? job.fol : 1);
/* Where a place in the table takes it: against the board's target, or against mid-table where the board asks for more than that (t: a target). No target
   (a season not open yet): the usual. */
const clubFolTo = (job, place, t = job.board && job.board.target) => { const F = CLUBW.fol, n = job.chain[clubLevel(job)].ids.length, up = t ? (Math.max(t.place, Math.ceil(n/2)) - place)*Math.max(1, F.size/n) : 0; return clamp(1 + up*(up > 0 ? F.over : F.under), ...F.at); };
function clubFolSet(job, v) { v = Math.round(clamp(v, ...CLUBW.fol.at)*1000)/1000; if (v === 1) delete job.fol; else job.fol = v; }
/* One of your games in the table (clubRecordGame), home or away, whoever played it. */
function clubFolGame(job) { if (clubBooks(job)) clubFolSet(job, clubFol(job) + CLUBW.fol.pace*Math.min(1, clubGames(job)/CLUBW.fol.from)*(clubFolTo(job, clubPlaceNow(job)) - clubFol(job))); }
/* What it is likely to be over the games left (in the close season, over the next season's, against the target the board would set), finishing at a place:
   for the forecast (clubEndGuess, src/club-market.js). */
function clubFolAhead(job, place, left) {
  const f = clubFol(job), q = 1 - CLUBW.fol.pace, to = clubFolTo(job, place, job.stage === 'close' ? clubTargetFor(job) : undefined);
  return left > 0 ? to + (f - to)*(1 - Math.pow(q, left))/(left*(1 - q)) : f;
}
/* Which way it is going: 1, 0 or -1, for the place now; 0 before the season's first game and after its last. */
const clubFolWay = job => { if (job.stage !== 'tests' || !clubGames(job)) return 0; const d = clubFolTo(job, clubPlaceNow(job)) - clubFol(job); return Math.abs(d) < 0.03 ? 0 : Math.sign(d); };
/* ---------- ticket prices ---------- */
const clubPriced = job => (job.band || clubMoneyBase()) === 'full' && clubMoneyBand(job) !== 'none';   // the full money game, by the season's own books; Normal while Kids is on
const clubTix = job => (clubPriced(job) && [0, 2].includes(job.tix) ? job.tix : 1);
/* The crowd at a price, for the table's part in it; a home game's tickets, as a share of the level's usual. */
const clubTixCrowd = (job, by = 1, tix = clubTix(job)) => clubCrowdNow(job, by*CLUBW.tix[tix][0]);
const clubTixTake = (job, by = 1, tix = clubTix(job)) => clubTixCrowd(job, by, tix)/clubUsualCrowd(job)*CLUBW.tix[tix][1];
const clubHomes = job => clubYourGames(job).filter(g => g.p[0] === job.id);
const clubNextHome = (job, homes = clubHomes(job)) => (job.stage === 'tests' ? homes.findIndex(g => g.r >= (job.round | 0) && !(job.mine && job.mine[g.r])) : -1);   // which of them is next, or -1: none left this season
/* The table's part in the next home crowd, as the tickets are booked by (clubMoneyGame); none left this season, the next one's opening crowd. */
const clubByNow = job => clubCrowd(clubGames(job) && clubNextHome(job) >= 0 ? clubPlaceNow(job, clubLevel(job)) : 0, job.chain[clubLevel(job)].ids.length);
/* What the price does to the squad's mood at home (-1 to 1; hcMoodNow, src/coach.js): CLUBW.lift for the whole of a price's change to the crowd, less
   for less of it, against the crowd Normal would bring. clubTixMood: for the next game, nothing away. */
const clubTixLift = (job, tix = clubTix(job)) => { const by = clubByNow(job)*clubDerbyCrowd(job), was = clubTixCrowd(job, by, 1); return tix === 1 || !was ? 0 : clamp(CLUBW.lift*(clubTixCrowd(job, by, tix)/was - 1)/(CLUBW.tix[0][0] - 1), -CLUBW.lift, CLUBW.lift); };
function clubTixMood(job) {
  if (clubTix(job) === 1 || !clubHasMoney(job)) return 0;
  const f = clubAhead(job); return f && f.home === 0 ? clubTixLift(job) : 0;
}
/* The next home crowd at the price and with the idea picked, in the ground as it is or a step of it on (cap): { crowd (people), seats (the money's measure of them), want (of all who want to come), turned (how many it has no room
   for), take (a season's tickets at crowds like it) }. */
function clubSeats(job, cap = job.ground.cap) {
  const j = cap === job.ground.cap ? job : { ...job, ground:{ ...job.ground, cap } }, at = clubByNow(job), by = at*clubIdeaCrowd(job)*clubDerbyCrowd(job), seats = clubTixCrowd(j, by), want = clubWant(j, by*CLUBW.tix[clubTix(job)][0]), crowd = clubPeople(j, seats);
  return { crowd, seats, want, turned:Math.max(0, clubPeople(j, want) - crowd), take:Math.round(clubUsual(job).gate*clubTixTake(j, at)) };
}
/* The ground a match is played on, as it is seen round the pitch (the owner, 26 Dec 2026: "You're upgrading the stadium, you're not really seeing much change
   because of it"): { step (0 to 4, by what it holds), fill (0 to 1, how full), own }. At home the club's own, as built, with the crowd this game brings; away the
   ground the other club's league needs, and its usual crowd for where that club stands. With no money (Minis, Kids) the league's own at home too. */
function clubGroundSeen(job, f) {
  const i = clubLevel(job), top = CLUBW.holds.length - 1;
  if (f.home === 0 && clubHasMoney(job)) return { step:clamp(job.ground.cap | 0, 0, top), fill:clamp(clubSeats(job).seats/clubRoom(job), 0, 1), own:true };
  const step = clubGroundNew(job).cap, id = f.teams[f.home === 0 ? f.user : f.opp].id, n = job.chain[i].ids.length, at = clubGames(job) ? clubTable(job, i, clubLastRound(job)).findIndex(x => x.id === id) + 1 : 0;
  return { step, fill:clamp(clubUsualCrowd(job, i)*clubCrowd(at, n)/CLUBW.holds[step], 0, 1), own:false };
}
/* Is a bigger ground wanted: people turned away from the next home game, a step of it left to build, and none being built. */
const clubWanted = job => clubMoneyBand(job) === 'full' && !(job.sites || []).some(s => s[0] === 'cap') && clubBuildPrice(job, 'cap') > 0 && clubSeats(job).turned > 0;
function clubTixSet(tix) {
  const job = clubJob;
  if (practice || !job || job.live || job.stage === 'sacked' || ![0, 1, 2].includes(tix) || clubMoneyBand(job) !== 'full' || !clubPriced(job)) return false;
  if (tix === 1) delete job.tix; else job.tix = tix;
  save();
  return true;
}
/* For the screen: { opp (the next home game's other side, or null: none left this season), prices:[{ tix, on, crowd, take (that game's tickets, in Ovals),
   mood (1 up, 0 none, -1 down) }] }. */
function clubTickets(job) {
  const by = clubByNow(job)*clubIdeaCrowd(job)*clubDerbyCrowd(job), homes = clubHomes(job), h = clubNextHome(job, homes), next = homes[h], usual = clubShare(CLUBM.gate*clubUnit(job), Math.max(0, h), Math.max(1, homes.length));
  const comes = tix => clubPeople(job, clubTixCrowd(job, by, tix));
  return { opp:next ? clubTeam(job, next.p[1]) : null, prices:[0, 1, 2].map(tix => ({ tix, on:clubTix(job) === tix, crowd:comes(tix), take:Math.round(usual*clubTixTake(job, by, tix)), mood:comes(tix) === comes(1) ? 0 : Math.sign(Math.round(100*clubTixLift(job, tix))) })) };
}
/* The next step's price, in Ovals to two figures; 0 with nothing left to build. */
function clubBuildPrice(job, k) {
  const n = k === 'cap' ? job.ground.cap : job.ground[k] - 1, p = CLUBW.price[k][n]; if (!p) return 0;
  const v = Math.max(p, CLUBW.least[k][n]*clubUnit(job)), step = Math.pow(10, Math.floor(Math.log10(v)) - 1);
  return Math.round(v/step)*step;
}

/* ---------- the changes ---------- */
/* Why nothing can be changed now, or '': 'none' (no money: Minis, Kids), 'stage' (the season's last screen, or sacked), 'new' (a club just taken, waiting in its close season). */
const clubWorksWhy = job => (!clubHasMoney(job) ? 'none' : job.stage === 'tests' ? '' : job.stage !== 'close' ? 'stage' : (job.from || 1) >= job.year ? 'new' : '');
const clubWorksDid = job => (job.works && job.works.season === job.year ? job.works : { season:job.year, staff:job.staff, built:[] });
function clubWorksMine(job) {
  if (!job.works || job.works.season !== job.year) job.works = { season:job.year, staff:{ ...job.staff }, built:[] };
  return job.works;
}
/* In the season. A role's last move: { was (the level before it), wait (your games until it can move again, 0: now), back (can still be put back) }, or null. */
function clubHired(job, k) {
  const h = job.stage === 'tests' && job.hired && job.hired[k]; if (!h) return null;
  const g = clubGames(job) - h[1]; return { was:h[0], wait:Math.max(0, CLUBW.settle - g), back:g === 0 };
}
/* A part being built: your games until it is ready (more than are left: the season's end), or 0 with no work on it. */
const clubSite = (job, k) => { const s = (job.sites || []).find(x => x[0] === k); return s ? Math.max(1, s[1] - clubGames(job)) : 0; };
/* Why a role cannot move a level (d: 1 up, -1 down), or '': shut (clubWorksWhy's), 'end' (level 1 or 5), 'once' (a level moved this summer), 'settle' (moved
   lately, in the season), 'red'. Putting one back is always allowed. */
function clubStaffWhy(job, k, d) {
  const shut = clubWorksWhy(job); if (shut) return shut;
  const to = job.staff[k] + d, h = clubHired(job, k), was = job.stage === 'close' ? clubWorksDid(job).staff[k] : h && h.back ? h.was : null;
  if (to < 1 || to > CLUB_TOP) return 'end';
  if (job.stage === 'close' && Math.abs(to - was) > 1) return 'once';
  if (h && h.wait && to !== was) return 'settle';
  return d > 0 && to !== was && clubMoneyBand(job) === 'full' && job.funds < 0 ? 'red' : '';
}
function clubStaffMove(k, d) {
  const job = clubJob; if (practice || !job || job.live || !CLUB_STAFF.includes(k) || Math.abs(d) !== 1) return false;
  clubDealsReady(job);
  if (clubStaffWhy(job, k, d)) return false;
  const h = clubHired(job, k), was = job.staff[k], W = job.stage === 'close' ? clubWorksMine(job) : null;
  job.staff = { ...job.staff, [k]:was + d };
  if (!W) {                                            // from the next game; put back before it, as if never moved
    job.hired = { ...job.hired, [k]:[was, clubGames(job)] };
    if (h && h.back && h.was === was + d) delete job.hired[k];
    if (!Object.keys(job.hired).length) delete job.hired;
  } else if (!W.built.length && CLUB_STAFF.every(q => W.staff[q] === job.staff[q])) delete job.works;   // put back as it was: nothing done
  save();
  return true;
}
/* Why a step cannot be built, or '': shut, 'end' (nothing left), 'once' (one of it built this summer), 'busy' (one under way), 'red', 'money' (it costs more than there is). */
function clubBuildWhy(job, k) {
  const shut = clubWorksWhy(job); if (shut) return shut;
  const p = clubBuildPrice(job, k);
  if (clubSite(job, k)) return 'busy';
  if (clubWorksDid(job).built.includes(k)) return 'once';
  if (!p) return 'end';
  return job.funds < 0 ? 'red' : p > job.funds ? 'money' : '';
}
function clubBuild(k) {
  const job = clubJob; if (practice || !job || job.live || !CLUB_GROUND.includes(k)) return false;
  clubDealsReady(job);
  if (clubBuildWhy(job, k)) return false;
  const p = clubBuildPrice(job, k), close = job.stage === 'close';
  if (close) clubWorksMine(job).built.push(k); else job.sites = [...(job.sites || []), [k, clubGames(job) + CLUBW.build[k]]];
  clubBook(job, 'build', p);
  job.ground = { ...job.ground, [k]:job.ground[k] + (close ? 1 : 0), paid:job.ground.paid + p };
  save();
  return true;
}
/* After each of your games (clubRecordGame), and once the season is over (all: clubAdvance, after the players' year): what is finished is opened,
   and kept as news for the hub until the ground is next looked at (job.ready). */
function clubSitesTick(job, all = false) {
  const g = clubGames(job), done = (job.sites || []).filter(s => all || s[1] <= g).map(s => s[0]); if (!done.length) return;
  job.ground = { ...job.ground }; for (const k of done) job.ground[k]++;
  job.sites = job.sites.filter(s => !done.includes(s[0])); if (!job.sites.length) delete job.sites;
  job.ready = [...new Set([...(job.ready || []), ...done])];
}
/* The season over (clubAdvance, once the players' year has read the scout's games): what is still being built is ready for the next one. */
function clubWorksEnd(job) { clubSitesTick(job, true); delete job.hired; delete job.scn; }
/* Each of your games in the books: the scout's level that day, for the academy (clubScoutYear). */
function clubScoutTick(job) { if (!clubBooks(job)) return; const s = job.scn || [0, 0, 0, 0, 0], v = clubLv(job, 'sc'); job.scn = s.map((q, i) => q + (v > i ? 1 : 0)); }
/* A season opens (clubNewSeason): the summer's moves are the season's first, so they can be put back until its first game and then have their games to settle. */
function clubWorksSeason(job, was, now) {
  clubWorksOver(job);
  if (job.staff !== now) return;                       // the money game changed: another club's staff (clubWorksTo)
  const moved = CLUB_STAFF.filter(k => was[k] !== now[k]); if (moved.length) job.hired = Object.fromEntries(moved.map(k => [k, [was[k], 0]]));
}
/* Would the season (in the close season, the next one) likely end in the red with this done: the market's own forecast (clubRedAhead), on a copy with
   the role a level up, or the step paid for and, in the close season, built. */
function clubWorksRed(job, k) {
  const staff = CLUB_STAFF.includes(k), p = staff ? 0 : clubBuildPrice(job, k);
  return clubRedAhead(staff ? { ...job, staff:{ ...job.staff, [k]:Math.min(CLUB_TOP, job.staff[k] + 1) } } : { ...job, funds:job.funds - p, ground:{ ...job.ground, [k]:job.ground[k] + (job.stage === 'close' ? 1 : 0), paid:job.ground.paid + p } });
}
/* All of it for the screen: { why, money, pay (a season's staff), upkeep, crowd (the next home game's), turned (how many the ground has no room for), holds, full, staff:[{ id, level, was, pay, up, down (why
   not, or ''), more, less (the season's difference), wait (in the season: your games until he can move again), late (it will be the season's end) }], ground:[{ id, level, max, price, why, built,
   site (your games until the work under way is ready), late (it will be the season's end) }] }. was, built: changed this summer, or since your last game. */
function clubWorks(job) {
  clubDealsReady(job);
  const did = clubWorksDid(job), W = clubUnit(job), S = clubSeats(job), pay = n => Math.round(CLUBW.pay[n - 1]*W), left = clubYourGames(job).length - clubGames(job), was = (id, n) => { const h = clubHired(job, id); return job.stage === 'close' ? did.staff[id] : h && h.back ? h.was : n; };
  return { why:clubWorksWhy(job), money:job.funds, pay:Math.round(clubStaffPay(job)), upkeep:Math.round(clubUpkeep(job)), crowd:S.crowd, turned:S.turned, holds:clubHolds(job), full:clubFull(job),
    staff:CLUB_STAFF.map(id => { const n = job.staff[id]; return { id, level:n, was:was(id, n), wait:(clubHired(job, id) || { wait:0 }).wait, late:(clubHired(job, id) || { wait:0 }).wait > left, pay:pay(n), up:clubStaffWhy(job, id, 1), down:clubStaffWhy(job, id, -1), more:n < CLUB_TOP ? pay(n + 1) - pay(n) : 0, less:n > 1 ? pay(n) - pay(n - 1) : 0 }; }),
    ground:CLUB_GROUND.map(id => ({ id, level:id === 'cap' ? job.ground.cap + 1 : job.ground[id], max:CLUB_TOP, price:clubBuildPrice(job, id), why:clubBuildWhy(job, id), built:did.built.includes(id), site:clubSite(job, id), late:(clubSite(job, id) || CLUBW.build[id]) > left })) };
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
  // the full game after seasons that could not build: a ground no smaller than the level the club plays at now fills, as its money is made ready
  // (clubMoneyTo; the review of Club 6: a club three levels up on Minis came back to 300 places, and a third of them ended that season in the red)
  if (now === 'full' && was && was !== 'full') { const more = clubGroundNew(job).cap - job.ground.cap; if (more > 0) job.ground = { ...job.ground, cap:job.ground.cap + more, had:job.ground.had + more }; }
  if (now === 'simple' && was && was !== 'simple') job.keptW = { staff:{ ...job.staff }, ground:{ ...job.ground } };
}

/* ---------- the save ---------- */
/* As a save reads it back (clubMoneyClean, before the money): levels in range, no ground under the one it came with. None in it: four at level 1 and
   the ground the level needs. */
function clubWorksClean(job, c) {
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : null), int = (v, lo, hi, or) => (Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : or), top = CLUBW.holds.length - 1;
  const staff = S => Object.fromEntries(CLUB_STAFF.map(k => [k, c.five === 1 ? int(obj(S) ? S[k] : null, 1, CLUB_TOP, 1) : 2*int(obj(S) ? S[k] : null, 1, 3, 1) - 1]));   // saved with three levels: 1, 3 and 5 are what they were
  const ground = G => { const fit = clubGroundNew(job); if (!obj(G)) return fit; const old = job.chain.length === 2 && G.v !== 2 ? fit.had : 0, had = Math.max(old, int(G.had, 0, top, fit.had)); return { ...(job.chain.length === 2 ? { v:2 } : null), cap:int(G.cap, had, top, had), had, pitch:int(G.pitch, 1, CLUB_TOP, 1), train:int(G.train, 1, CLUB_TOP, 1), med:int(G.med, 1, CLUB_TOP, 1), paid:int(G.paid, 0, CLUBM.most, 0) }; };
  job.five = 1; job.staff = staff(c.staff); job.ground = ground(c.ground);
  if (c.tix === 0 || c.tix === 2) job.tix = c.tix;
  if (Number.isFinite(c.fol)) clubFolSet(job, c.fol);   // none in a save from before it: the usual crowd, as it was, and it grows from the next game
  if (c.band === 'simple' && obj(c.keptW)) job.keptW = { staff:staff(c.keptW.staff), ground:ground(c.keptW.ground) };
  if (job.stage !== 'sacked') clubWorksOwn(job, c);
  const D = obj(c.works);
  if (job.stage !== 'close' || !D || D.season !== job.year) return;
  const was = staff(D.staff), built = [...new Set(Array.isArray(D.built) ? D.built : [])].filter(k => CLUB_GROUND.includes(k));
  for (const k of CLUB_STAFF) was[k] = clamp(was[k], job.staff[k] - 2, job.staff[k] + 2);   // never more than a level from where it is, which was two of today's in a save with three levels
  if (built.length || CLUB_STAFF.some(k => was[k] !== job.staff[k])) job.works = { season:job.year, staff:was, built };
}
/* The season's own part of it: who has moved lately, what is being built, the scout's games and what is finished and not looked at yet. */
function clubWorksOwn(job, c) {
  const R = [...new Set(Array.isArray(c.ready) ? c.ready : [])].filter(k => CLUB_GROUND.includes(k)); if (R.length) job.ready = R;
  if (job.stage === 'close') return;
  const g = clubGames(job), n = clubYourGames(job).length, whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, top = k => (k === 'cap' ? CLUBW.holds.length - 1 : CLUB_TOP);
  const H = c.hired && typeof c.hired === 'object' ? CLUB_STAFF.filter(k => { const h = c.hired[k]; return Array.isArray(h) && whole(h[0], 1, CLUB_TOP) && whole(h[1], 0, g) && [1, 2].includes(Math.abs(h[0] - job.staff[k])); }) : [];
  if (H.length) job.hired = Object.fromEntries(H.map(k => [k, c.hired[k].slice(0, 2)]));
  const S = (Array.isArray(c.sites) ? c.sites : []).filter((s, i, a) => Array.isArray(s) && CLUB_GROUND.includes(s[0]) && whole(s[1], g + 1, g + CLUBW.build[s[0]]) && job.ground[s[0]] < top(s[0]) && a.findIndex(q => Array.isArray(q) && q[0] === s[0]) === i);
  if (S.length) job.sites = S.map(s => s.slice(0, 2));
  if (Array.isArray(c.scn) && c.scn.length === CLUB_TOP && whole(c.scn[0], 1, n) && c.scn.every((v, i) => !i || whole(v, 0, c.scn[i - 1]))) job.scn = c.scn.slice();
  else if (g && clubBooks(job)) job.scn = [0, 1, 2, 3, 4].map(i => (job.staff.sc > i ? g : 0));   // a save from before it: the scout there is has been there all season, as staff only changed in the summer
}

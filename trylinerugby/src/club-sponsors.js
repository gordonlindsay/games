/* =========================================================
   Club mode: sponsors to sign and haggle with (the owner, 25 Dec 2026: "Looks like ad revenue was automatically decided. I wasn't involved in
   signing anything or anyone"). The rules only. Everything is in Ovals (src/club-money.js): never real money, never a real company (the names
   are CLUB_BOARDS', invented), and nothing here reaches a match.

   - Three places to sell (CLUBSP.slot): the Shirt, the Ad Boards and the Ground's Name. Together at a steady price they bring a little less than the
     ad boards alone did (CLUBM.ads): a club nobody looks after about breaks even at mid-table, and good deals, ideas and fundraising make the profit.
   - Whenever a place is free, three offers stand for it (clubSponsorOffers), one of each kind, from the seed and the year, so a reload shows the same:
     Steady, the same every season; Win Bonus, less, and an amount for each win; Big Finish, less, and an amount for the top half, more for the
     top three. Each runs 1 to 3 seasons and is fixed as it is signed: a long one is safe if you go down and cheap if you go up.
   - What they offer grows with the league (W), the commercial manager, the club's reputation and, but for the shirt, how much has been added to the ground.
   - Haggle (clubHaggle): once an offer, for 10, 20 or 35 per cent more, the odds said first. A no to 10 leaves the offer as it was; a no to more and
     they may walk away. Drawn from the seed, so a reload never asks twice. One offer always stays, so nobody is left with none.
   - Signed at any time from the season's end to its first game (clubSponsorsWhy). A place still free as that game kicks off goes to the Steady
     offer for a season (clubSponsorsFill): so do Skip Ahead's, and those of a club with nobody looking.
   - Paid (clubSponsorPay) over the home games; a win's bonus as it is won, home or away; a finish with the prize money. All in the ledger's Sponsors.
   The save: deals { shirt|boards|ground: { n (whose name), k (the kind), v, b (a season's money, and the bonus), to (the last season of it) } } and,
   while on Juniors' money, keptD (the club's own deals, clubSponsorsTo); while a place is free, hag { y, slot+offer: 1 (yes), 0 (no, it stands), -1 (gone) with the ask }.
   ========================================================= */
const CLUBSP = {
  slot:{ shirt:2, boards:1.7, ground:0.8 },           // a season at the steady price, in W: 4.5 between them, less than the ad boards alone brought (CLUBM.ads), so signing well, ideas and fundraising make the rest
  kind:{ steady:[1, 0], win:[0.6, 0.95], finish:[0.7, 0.4] },   // of that price: every season; the bonus (win: for winning every game; finish: the top half, CLUBSP.top times it in the top three)
  top:2, spread:[0.92, 1.08], rep:0.04,              // the top three's part of a finish bonus; how far offers differ; more for each level of reputation
  ask:[[0.1, 0.75, 0], [0.2, 0.5, 0.5], [0.35, 0.25, 1]],       // haggling: how much more, the chance of a yes, the chance that a no is the end of it
};
const CLUB_SLOTS = ['shirt', 'boards', 'ground'], CLUB_KINDS = ['steady', 'win', 'finish'];
const clubSponsorOn = job => clubBooks(job);
const clubSponsorOf = (job, slot) => { const d = (job.deals || {})[slot]; return d && d.to >= job.year ? d : null; };   // under contract this season (in the close season, the one to come)
/* Why nothing can be signed, or '': 'none' (no money), 'stage' (the season is under way or over). */
const clubSponsorsWhy = job => (!clubHasMoney(job) ? 'none' : job.stage === 'close' || (job.stage === 'tests' && !clubGames(job) && !job.live) ? '' : 'stage');
const clubSponsorBase = (job, slot) => CLUBSP.slot[slot]*clubUnit(job)*CLUBW.ads[clubLvPaid(job) - 1]*(1 + CLUBSP.rep*(clubRep(job, true) - 1))*(slot === 'shirt' ? 1 : clubBoardsNow(job)/clubBoardsN(clubLevel(job)));   // a bigger ground: more boards, and more for its name
const clubSponsorRound = v => (v < 1000 ? Math.round(v/10)*10 : Math.round(v/50)*50);
/* A free place's offers: [{ id, slot, k, n, v, b (a win's; or the top half's), top (the top three's), years, hag (undefined, 1, 0), ask }], those who walked away left out. */
function clubSponsorOffers(job, slot) {
  if (clubSponsorOf(job, slot) || clubYour(job) < 0) return [];
  const R = driftRng(clubSeedFor(job.seed, job.year, 91, CLUB_SLOTS.indexOf(slot), 0)), base = clubSponsorBase(job, slot), games = Math.max(1, clubYourGames(job).length);
  const names = CLUB_BOARDS.slice(); for (let j = names.length - 1; j > 0; j--) { const x = Math.floor(R()*(j + 1)); [names[j], names[x]] = [names[x], names[j]]; }
  const own = new Set(CLUB_SLOTS.map(s => (clubSponsorOf(job, s) || {}).n)), free = names.filter(n => !own.has(n) && CLUB_BOARDS.indexOf(n) % 3 === CLUB_SLOTS.indexOf(slot));   // each place its own third of the names, so no one is at two
  const H = job.hag && job.hag.y === job.year ? job.hag : {};
  return CLUB_KINDS.map((k, i) => {
    const by = CLUBSP.spread[0] + (CLUBSP.spread[1] - CLUBSP.spread[0])*R(), years = 1 + Math.floor(R()*3), h = H[slot + i], up = h && h[1] === 1 ? 1 + CLUBSP.ask[h[0]][0] : 1, at = q => clubSponsorRound(base*by*up*q);
    const [v, b] = CLUBSP.kind[k]; return { id:slot + i, slot, k, n:free[i], v:at(v), b:k === 'win' ? Math.max(1, Math.round(base*by*up*b/games)) : k === 'finish' ? at(b) : 0, years, hag:h ? h[1] : null, ask:h ? h[0] : null };
  }).filter(o => o.hag !== -1);
}
/* Ask an offer (id) for more, a (0 to 2: CLUBSP.ask): 1 yes, 0 no and it stands, -1 gone; null when it cannot be asked. The last one left never goes. */
function clubHaggle(id, a) {
  const job = clubJob, slot = CLUB_SLOTS.find(s => String(id).startsWith(s)), o = slot && !practice && job && !clubSponsorsWhy(job) ? clubSponsorOffers(job, slot).find(x => x.id === id) : null;
  if (!o || o.hag != null || !CLUBSP.ask[a]) return null;
  const R = driftRng(clubSeedFor(job.seed, job.year, 92, CLUB_SLOTS.indexOf(slot)*3 + CLUB_KINDS.indexOf(o.k), 0)), [, yes, go] = CLUBSP.ask[a], u = R(), w = R();   // one draw for every ask, so a smaller one is never refused where a bigger one was not
  const r = u < yes ? 1 : w < go && clubSponsorOffers(job, slot).length > 1 ? -1 : 0;
  job.hag = { ...(job.hag && job.hag.y === job.year ? job.hag : { y:job.year }), [id]:[a, r] };
  save();
  return r;
}
function clubSponsorSet(job, o, years = o.years) { job.deals = { ...job.deals, [o.slot]:{ n:o.n, k:o.k, v:o.v, b:o.b, to:job.year + years - 1 } }; }
function clubSponsorSign(id) {
  const job = clubJob, slot = CLUB_SLOTS.find(s => String(id).startsWith(s)), o = slot && !practice && job && !clubSponsorsWhy(job) ? clubSponsorOffers(job, slot).find(x => x.id === id) : null;
  if (!o) return false;
  clubSponsorSet(job, o); save();
  return true;
}
/* As the season's first game is booked: what is still free, at the steady price for a season. */
function clubSponsorsFill(job) {
  for (const s of CLUB_SLOTS) if (!clubSponsorOf(job, s)) { const L = clubSponsorOffers(job, s), o = L.find(x => x.k === 'steady') || L[0]; if (o) clubSponsorSet(job, o, 1); }
  delete job.hag;
}
/* A game's sponsors' money (clubMoneyGame): the h-th of the home games' share (h -1 away). A win's bonus is booked once it is known (clubSponsorWin). */
function clubSponsorPay(job, h, homes) { if (h >= 0) clubBook(job, 'ads', CLUB_SLOTS.reduce((a, s) => { const d = clubSponsorOf(job, s); return a + (d ? clubShare(d.v, h, homes) : 0); }, 0)); }
const clubSponsorBonus = (job, k) => CLUB_SLOTS.reduce((a, s) => { const d = clubSponsorOf(job, s); return a + (d && d.k === k ? d.b : 0); }, 0);
const clubSponsorWin = job => { if (clubBooks(job)) clubBook(job, 'ads', clubSponsorBonus(job, 'win')); };
/* The finish bonuses for a place of n. */
const clubSponsorEnd = (job, place, n) => { const b = clubSponsorBonus(job, 'finish'); return Math.round(place <= 3 ? b*CLUBSP.top : place <= Math.floor(n/2) ? b : 0); };
/* What the deals are still likely to bring at a place of n, for the forecast (clubEndGuess, src/club-market.js), with that share of the home games
   and of all the games left; a free place at its steady offer. */
function clubSponsorGuess(job, place, n, home = 1, left = 1) {
  const games = clubYourGames(job).length, wins = games*clamp(1 - (place - 0.5)/n, 0.1, 0.9);
  return CLUB_SLOTS.reduce((a, s) => { const d = clubSponsorOf(job, s) || clubSponsorOffers(job, s)[0]; return a + (!d ? 0 : d.v*home + (d.k === 'win' ? d.b*wins*left : d.k === 'finish' ? (place <= 3 ? d.b*CLUBSP.top : place <= Math.floor(n/2) ? d.b : 0) : 0)); }, 0);
}
/* The money game changes as a season opens (clubMoneyTo): deals signed on Juniors' money, at the price of staff and a ground it paid for, never come across;
   the club's own from before it do, for what is left of them. */
function clubSponsorsTo(job, was, now) {
  if (was === 'simple' && now !== 'simple') { const K = Object.entries(job.keptD || {}).filter(([, d]) => d.to >= job.year); if (K.length) job.deals = Object.fromEntries(K); else delete job.deals; delete job.keptD; delete job.hag; }
  if (now === 'simple' && was && was !== 'simple' && job.deals) job.keptD = { ...job.deals };
}
/* The save (clubMoneyClean). */
function clubDealsClean(job, v) {
  const D = v && typeof v === 'object' ? v : {}, whole = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi, out = {};
  for (const s of CLUB_SLOTS) { const d = D[s]; if (d && typeof d === 'object' && CLUB_BOARDS.includes(d.n) && CLUB_KINDS.includes(d.k) && whole(d.v, 0, CLUBM.most) && whole(d.b, 0, CLUBM.most) && whole(d.to, 1, job.year + 2)) out[s] = { n:d.n, k:d.k, v:d.v, b:d.b, to:d.to }; }
  return Object.keys(out).length ? out : null;
}
function clubSponsorsClean(job, c) {
  const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, own = clubDealsClean(job, c.deals); if (own) job.deals = own;
  const kept = job.band === 'simple' && clubDealsClean(job, c.keptD); if (kept) job.keptD = kept;
  const H = c.hag; if (H && typeof H === 'object' && H.y === job.year) { const q = { y:job.year }; for (const s of CLUB_SLOTS) for (let i = 0; i < 3; i++) { const h = H[s + i]; if (Array.isArray(h) && whole(h[0], 0, 2) && whole(h[1], -1, 1)) q[s + i] = [h[0], h[1]]; } if (Object.keys(q).length > 1) job.hag = q; }
}
/* What the sponsors signed bring for certain this season (in the close season, the one to come). */
const clubSponsorSure = job => CLUB_SLOTS.reduce((a, s) => { const d = clubSponsorOf(job, s); return a + (d ? d.v : 0); }, 0);

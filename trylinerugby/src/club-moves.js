/* =========================================================
   Club mode: the other clubs' transfers, and their bids for yours (the owner, 26 Dec 2026: "Other clubs should be more active with transfers and bids"; "Other
   clubs show some but there should be a wider range"). The rules only. The players are src/club-scout.js's, what is said of it all src/club-news.js.

   - Between them (clubMovesMake): CLUBV.summer (8 to 12) moves a summer among the clubs of your league and the one each side of it, done as the season starts,
     and CLUBV.mid (3 to 5) at halfway, done after each of the window's games of yours. A club signs somebody better than who it has at a shirt, from its own
     league or a neighbour; the first few are the best there are to be had, for a club near the top. He is as good after it as before, somebody comes in for
     him at the club he left, and whoever he replaced leaves the game.
   - Each changes the two clubs' strength by a sale's own rule (clubShareOf), the summer's as the season starts and halfway's once it is over (never while it
     is on: a result already seen would change). What a league as a whole gains or loses by it is given back by the clubs that dealt, so no league drifts.
   - Somebody on your shortlist (clubWantDraw): as a window opens, or as he goes on the list with one open, another club wants him about one time in
     three, never more than a third of the list. The list says so (Want Them Too), and he goes to them unless you sign him first: in the summer as the season
     starts, at halfway after a game of yours at the soonest.
   - The record fee in each league (rec) stands until it is beaten, yours counted.
   - Bids for yours (clubBidsDraw): CLUBV.bids: 1 to 4 a summer and 0 to 2 at halfway, more for a club doing well, fewer for one that sold last season, likelier for better players; at
     CLUBT.bid of the fee. Never for one who came in the last year. For one you signed, no more than he has cost you, fee and wages, until he has been here CLUBV.own
     seasons: buying to sell on makes nothing. Drawn as the window opens and kept with it (bids in job.market or job.mid) once anything is done.
   - Accept, Decline (src/club-market.js), or Ask for More (clubBidAsk): once a bid, CLUBV.more of it more, or they walk away about one time in three. One turned down may
     come back once, better (CLUBV.back): a summer's at halfway, one at halfway after your next game while the window is open.
   The save: job.others.want [[who, the club after him, your games as it was said]], mv [[your games then (0 as the season started), who, to, the fee, 1 big 2 a league record
   4 off your shortlist, from (where it is not the club he started at)]] this season's, rec [by league, lowest first], back [[your player, the club, the bid, your games then, -1 the summer]], w { league: its W } this season's.
   ========================================================= */
const CLUBV = {
  summer:[8, 12], mid:[3, 5], big:3, better:[1, 9], old:30, keep:24,   // moves a window; how many of them are big; how much better than who he replaces, in rating; the age from which one steps down a league; the most kept
  want:0.3, share:1/3,                                 // how often a player on your shortlist is wanted; the most of the list at once
  rec:4.5,                                             // a league's record fee to start with, in its W
  best:5, bids:{ close:[0.3, 0.65, 0.9], mid:[0.3, 0.8], well:0.2, sold:[0.4, 1.5] },   // how many of your best a bid can be for, whatever the league; a bid more past each of these; how far doing well moves the draw; and how far sales last season (all of it from so many W of them) move it down
  more:[1.1, 1.2], walk:1/3, back:0.4, own:3,          // Ask for More; how often they walk away from it, and one turned down comes back; the seasons one you signed never brings more than he cost
};
const clubMovesOn = job => clubScoutOn(job) && clubBooks(job);

/* ---------- between the clubs ---------- */
/* The record fee in a league (its place in the chain), and a fee put against it: true where it is the record now. One rule for the clubs' and for yours. */
const clubFeeRecord = (job, j) => (((job.others || {}).rec || [])[j]) || Math.round(CLUBV.rec*clubUnit(job, j));
function clubFeeIn(job, j, fee) {
  if (!(fee > clubFeeRecord(job, j))) return false;
  const O = clubOthers(job); O.rec = job.chain.map((c, q) => (q === j ? fee : (O.rec || [])[q] || 0)); return true;
}
/* n moves, the first few big, those wanted off your shortlist (take) before any: who goes where, the news of it, and each club's change in strength, in pips.
   rated: a list to put each and the rating he had in. */
function clubMovesMake(job, n, salt, take = [], rated = null) {
  const O = clubOthers(job), i = clubLevel(job), R = driftRng(clubSeedFor(job.seed, job.year, 140, salt, 0)), at = [i - 1, i, i + 1].filter(j => job.chain[j]), dr = {}, g = job.stage === 'close' ? 0 : clubGames(job);
  const clubs = at.flatMap(j => job.chain[j].ids.filter(id => id !== job.id).map(id => ({ id, j }))), rate = new Map(clubs.map(c => [c.id, rateOf(clubRowOf(job, c.id))])), pick = a => a[Math.floor(R()*a.length)];
  const off = new Set([...clubMovedNow(job), ...clubMarketDid(job).gone.map(x => x[0]), ...(O.short || []).map(s => s[0]), ...(O.want || []).map(w => w[0])]);
  const names = new Set((O.mv || []).map(v => clubManOf(job, v[1])).map(P => P.ini + P.key)), named = x => x.ini + x.name;   // never two of a name among a season's transfers
  const there = (key, slot) => { const [code, o] = clubAt(job, key, slot); return clubListing(job, code, key, slot, o); };
  const go = (x, to, slot, flag) => {                  // x to a place at a club
    const was = there(to, slot), gap = Math.max(0, clubManVal(x.m) - clubManVal(was.m)), j = clubLvlOf(job, to), from = x.key, share = clubShareOf(x.m.pos, gap);
    const home = clubManOf(job, x.id).home; if (clubFeeIn(job, j, x.fee)) flag |= 2;
    clubPut(job, from, x.slot, null);
    clubPut(job, to, slot, x.id, clubOffFor(job, x.id, to, slot, x.ovr)); if (rated) rated.push([x.id, x.ovr]);
    O.mv = [...(O.mv || []), [g, x.id, to, x.fee, flag, ...(home === from ? [] : [from])]].slice(-CLUBV.keep); off.add(x.id); names.add(named(x));
    if (rate.has(from)) dr[from] = (dr[from] || 0) - share; if (rate.has(to)) dr[to] = (dr[to] || 0) + share;
  };
  let made = 0;
  for (const [id, to] of take) {
    const w = clubWhereIs(job, id); if (!w || clubGoneIs(job, id) || w.key === to) continue;
    const x = clubListing(job, id, w.key, w.slot, w.off), s = (x.m.pos - 1)*2, room = [s, s + 1].filter(q => !off.has(there(to, q).id)).sort((q, r) => there(to, q).ovr - there(to, r).ovr); if (!room.length) continue;   // never in the place of another on your shortlist, who would be gone with nobody signing them
    go(x, to, room[0], 4); made++;
  }
  for (let t = 0; t < n*30 && made < n; t++) {
    const big = made < Math.min(CLUBV.big, n - 1) && t < n*12, B = pick(clubs); if (big && rate.get(B.id) < [...rate.values()].reduce((a, v) => a + v, 0)/rate.size) continue;
    const pos = 1 + Math.floor(R()*7), slot = (pos - 1)*2 + (R() < 0.55 ? 1 : 0), was = there(B.id, slot); if (off.has(was.id)) continue;
    const can = clubs.filter(c => c.id !== B.id && Math.abs(c.j - B.j) <= 1).flatMap(c => [0, 1].map(r => ({ c, x:there(c.id, (pos - 1)*2 + r) })))
      .filter(({ c, x }) => !off.has(x.id) && !names.has(named(x)) && !clubManNew(job, clubManOf(job, x.id)) && x.ovr >= was.ovr + CLUBV.better[0] && x.ovr <= was.ovr + CLUBV.better[1] && (c.j <= B.j || (x.slot & 1) || x.m.age >= CLUBV.old));
    if (!can.length) continue;
    const { x } = big ? can.sort((a, b) => b.x.fee - a.x.fee || (a.x.id < b.x.id ? -1 : 1))[Math.floor(R()*Math.min(3, can.length))] : pick(can);
    go(x, B.id, slot, big ? 1 : 0); made++;
  }
  for (const j of at) {                                // the league as a whole as strong as it was
    const ids = Object.keys(dr).filter(id => job.chain[j].ids.includes(id)), net = ids.reduce((a, id) => a + dr[id], 0)/Math.max(1, ids.length); for (const id of ids) dr[id] -= net;
  }
  return Object.fromEntries(Object.entries(dr).map(([id, v]) => [id, Math.round(v*1000)/1000]).filter(x => x[1]));
}
/* W for your league and the one each side of it, kept as the season starts and until it is over, so that no transfer, theirs or yours, moves the wage limit, the wages or the
   prices you have just settled the summer by (it moved the limit by up to 7%: 27 Dec 2026). */
function clubUnitKeep(job) { const i = clubLevel(job); delete clubOthers(job).w; job.others.w = Object.fromEntries([i - 1, i, i + 1].filter(j => job.chain[j]).map(j => [j, clubUnit(job, j)])); }
const clubUnitKept = (job, i) => (job.stage !== 'close' && job.others && job.others.w ? job.others.w[i] : 0) || 0;
/* The summer's, as the season starts (clubNewSeason, before the market shuts): on the clubs' strength at once. And somebody comes in for each one you signed. */
function clubMovesSummer(job) {
  if (clubMovesOn(job)) {
    clubUnitKeep(job);
    const O = clubOthers(job), R = driftRng(clubSeedFor(job.seed, job.year, 141, 0, 0)), take = (O.want || []).map(w => w.slice(0, 2)), rated = []; delete O.want;
    clubMarketMoves(job, { dr:clubMovesMake(job, hcInt(R, ...CLUBV.summer), 0, take, rated) });
    for (const [id, ovr] of rated) { const w = clubWhereIs(job, id); if (w) clubPut(job, w.key, w.slot, id, clubOffFor(job, id, w.key, w.slot, ovr)); }   // his new club a little stronger for him, and he no better
  }
  clubSignedIn(job); clubShortOver(job); clubOthersNone(job);
}
/* The clubs those you signed came from: somebody in their place (the window's record with them in it goes next). */
function clubSignedIn(job, gone = clubMarketDid(job).gone) {
  for (const [id] of gone) if (CLUB_CODE.test(id)) { const w = clubWhereIs(job, id); if (w) clubPut(job, w.key, w.slot, null); }
}
/* Halfway: after each of your games with the window open or just shut. */
function clubMovesTick(job) {
  if (!job.mid || job.mid.season !== job.year || !clubMovesOn(job)) return;
  const [a, b] = clubMidAt(job), g = clubGames(job); if (g <= a || g > b) return;
  const O = clubOthers(job), n = hcInt(driftRng(clubSeedFor(job.seed, job.year, 141, 1, 0)), ...CLUBV.mid), did = (O.mv || []).filter(v => v[0] > a).length;
  const due = w => g >= b || g >= w[2] + 1 + clubIdHash(w[0] + job.year) % 2, take = (O.want || []).filter(due); if (take.length) { O.want = O.want.filter(w => !due(w)); if (!O.want.length) delete O.want; }
  const now = Math.max(take.length, Math.round(n*(g - a)/(b - a)) - did);
  if (now > 0) for (const [id, v] of Object.entries(clubMovesMake(job, now, g, take.map(w => w.slice(0, 2))))) clubMarketMove(job.mid, id, v);
  clubBidsBack(job);
  if (g >= b) { clubShortOver(job); delete O.back; }
  clubOthersNone(job);
}
const clubOthersNone = job => { if (job.others && !Object.keys(job.others).length) delete job.others; };   // nothing kept, nothing in the save

/* ---------- after yours ---------- */
/* Another club after a player on your shortlist, with a window open: one draw for each a window. */
function clubWantDraw(job, id) {
  if (!clubMovesOn(job) || !clubWindow(job) || clubMarketWhy(job) === 'new' || !CLUB_CODE.test(id)) return false;
  const O = clubOthers(job), W = O.want || [], n = (O.short || []).length, salt = clubSalt(job), g = job.stage === 'close' ? 0 : clubGames(job), R = driftRng(clubSeedFor(job.seed, job.year, 142 + salt, clubIdHash(id), 0));
  if (W.some(w => w[0] === id) || W.length >= Math.max(1, Math.round(n*CLUBV.share)) || R() >= CLUBV.want) return false;
  const at = clubWhereIs(job, id), i = clubLevel(job), clubs = [i, i + 1].filter(j => job.chain[j]).flatMap(j => job.chain[j].ids).filter(c => c !== job.id && (!at || c !== at.key));
  if (!at || clubManOf(job, id).last < clubManAge(clubManOf(job, id), job.year)) return false;
  O.want = [...W, [id, clubs[Math.floor(R()*clubs.length)], g]];
  return true;
}
/* A window opens (clubAdvance, clubMidOpen): who is wanted off your shortlist, in the order they went on it. */
function clubWindowOpens(job) { for (const [id] of (job.others || {}).short || []) clubWantDraw(job, id); }
/* The year on (clubAdvance, once the league tables are final): last season's moves done with, and who has gone off the shortlist. end: clubSeasonEnd's. */
function clubOthersYear(job, end) {
  clubNewsYear(job, end);                              // who went up and down, and the rival (src/club-news.js)
  clubShortOver(job, true); const O = job.others; if (!O) return;
  delete O.mv; delete O.want; delete O.back; delete O.w;
  clubAtTidy(job); clubOthersNone(job);
}
/* A new club after the sack: the world as it was, and nothing of the last club's. */
function clubOthersTake(job) { const O = job.others; if (!O) return; job.others = { ...(O.at ? { at:O.at } : null), ...(O.rec ? { rec:O.rec } : null) }; clubOthersNone(job); }

/* ---------- bids for yours ---------- */
/* The most anyone bids for one you signed: what he has cost you, until he has been here CLUBV.own seasons. */
const clubBidMost = (job, m) => (m.sf == null || job.year - (m.jn || 1) >= CLUBV.own ? Infinity : m.sf + (m.w | 0)*Math.max(0, job.year - (m.jn || 1)));
/* A window's bids as they are made: [[your player's id, the club, the bid, 0]]. From the seed, the year and the squad as it stands. */
function clubBidsDraw(job) {
  if (!clubHasMoney(job)) return [];
  const mid = job.stage !== 'close', salt = clubSalt(job), did = clubMarketDid(job), i = clubLevel(job), h = (job.history || [])[(job.history || []).length - 1], place = mid ? clubPlaceNow(job, i) : h ? h.place : 0, size = mid ? job.chain[i].ids.length : h ? h.n : 0;
  const well = !size ? 0 : !mid && h.move > 0 ? 1 : 1 - 2*(place - 1)/Math.max(1, size - 1), u = driftRng(clubSeedFor(job.seed, job.year, 74 + salt, clubIdHash(job.id), 0))() + CLUBV.bids.well*well - CLUBV.bids.sold[0]*Math.min(1, ((job.last && job.last.sales) | 0)/(CLUBV.bids.sold[1]*clubUnit(job))), n = (mid ? CLUBV.bids.mid : CLUBV.bids.close).filter(v => u >= v).length + (mid ? 0 : 1);
  const norm = m => hcOverall(m) - clubNormRating(job.chain[i].k, m.pos), here = m => (m.c | 0) > 0 && (m.jn || 1) < job.year && clubFee(job, m) > 0 && clubBidMost(job, m) >= 0.5*clubFee(job, m), best = job.pool.filter(here).sort((a, b) => norm(b) - norm(a) || a.id - b.id);
  const can = best.filter((m, q) => q < CLUBV.best || norm(m) > 0);   // the best you have, and anybody better than the league's norm
  const clubs = [i, i + 1].filter(j => job.chain[j]).flatMap(j => job.chain[j].ids).filter(id => id !== job.id), key = m => Math.log(driftRng(clubSeedFor(job.seed, job.year, 75 + salt, m.id, 0))() + 1e-9)/(1 + Math.max(0, norm(m))/3);
  return can.map(m => [m, key(m)]).sort((a, b) => b[1] - a[1] || a[0].id - b[0].id).slice(0, n).filter(([m]) => !did.done.includes(m.id)).map(([m]) => {
    const R = driftRng(clubSeedFor(job.seed, job.year, 76 + salt, m.id, 0)), club = clubs[Math.floor(R()*clubs.length)];
    return [m.id, club, clubRound(Math.min(clubBidMost(job, m)/CLUBV.more[1], clubFee(job, m, (did.yr || {})[m.id] ?? m.c)*(CLUBT.bid[0] + (CLUBT.bid[1] - CLUBT.bid[0])*R()))), 0];
  }).filter(b => b[2] > 0);
}
const clubBidList = job => clubMarketDid(job).bids || clubBidsDraw(job);
/* The bids still to answer: [{ id (your player's), m, club, amount, asked (they have been asked for more), back (turned down once, and better) }]. */
function clubBids(job) {
  if (clubMarketWhy(job)) return [];
  const done = clubMarketDid(job).done;
  return clubBidList(job).filter(b => !done.includes(b[0])).map(([id, club, amount, st]) => ({ id, m:hcMan(job, id), club, amount, asked:!!(st & 1), back:!!(st & 2) })).filter(b => b.m);
}
/* Ask for More: { amount } the better bid, { walked:true } where they have walked away, or null where it cannot be asked (once a bid). */
function clubBidAsk(id) {
  const job = clubJob; if (practice || !job || job.live) return null;
  clubDealsReady(job);
  const b = clubBids(job).find(x => x.id === id); if (!b || b.asked) return null;
  const M = clubMarketMine(job), R = driftRng(clubSeedFor(job.seed, job.year, 143 + clubSalt(job), id, b.back ? 1 : 0));
  if (R() < CLUBV.walk) { M.done.push(id); save(); return { walked:true }; }
  const amount = Math.max(b.amount + 50, clubRound(b.amount*(CLUBV.more[0] + (CLUBV.more[1] - CLUBV.more[0])*R()))); M.bids = M.bids.map(x => (x[0] === id ? [id, x[1], amount, x[3] | 1] : x));
  save();
  return { amount };
}
/* One turned down (clubBidDecline): it may be back. */
function clubBidMayBack(job, b) {
  if (b.back || driftRng(clubSeedFor(job.seed, job.year, 144 + clubSalt(job), b.id, 0))() >= CLUBV.back) return;
  const O = clubOthers(job); O.back = [...(O.back || []), [b.id, b.club, b.amount, job.stage === 'close' ? -1 : clubGames(job)]];
}
/* Those turned down who are back: a summer's as the halfway window opens, one at halfway after the next game. */
function clubBidsBack(job) {
  const O = job.others, M = job.mid; if (!O || !O.back || !M || clubWindow(job) !== 'mid') return;
  const g = clubGames(job), due = O.back.filter(b => b[3] < g); O.back = O.back.filter(b => b[3] >= g); if (!O.back.length) delete O.back;
  for (const [id, club, was] of due) {
    const m = hcMan(job, id); if (!m || !(m.c > 0) || !job.chain.some(c => c.ids.includes(club)) || M.bids.some(b => b[0] === id && !M.done.includes(id))) continue;
    const R = driftRng(clubSeedFor(job.seed, job.year, 145, id, 0)), amount = clubRound(Math.min(clubBidMost(job, m)/CLUBV.more[1], was*(CLUBV.more[0] + (CLUBV.more[1] - CLUBV.more[0])*R())));
    if (amount <= was) continue;                       // no better: not worth coming back for
    M.bids = [...M.bids.filter(b => b[0] !== id), [id, club, amount, 2]]; M.done = M.done.filter(q => q !== id);
  }
}
/* A saved window's bids (clubMarketClean). */
const clubBidsClean = (job, v) => (Array.isArray(v) ? v : []).filter(b => Array.isArray(b) && Number.isInteger(b[0]) && b[0] > 0 && b[0] <= job.nid && b[1] !== job.id && job.chain.some(c => c.ids.includes(b[1])) && Number.isInteger(b[2]) && b[2] > 0 && b[2] <= CLUBM.most && [0, 1, 2, 3].includes(b[3])).filter((b, i, a) => a.findIndex(x => x[0] === b[0]) === i).map(b => b.slice(0, 4)).slice(0, 8);

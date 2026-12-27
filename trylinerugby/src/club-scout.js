/* =========================================================
   Club mode: who is out there, the search and the shortlist (the owner, 26 Dec 2026: "Allow me to scout and shortlist players outside the window by
   searching for position", "a wider range including foreign players once in a higher league", "Certain scout and reputation level unlocks local then
   continent then worldwide players"). The rules only, for a screen through clubSearch, clubPlaces and clubShort. The other clubs' moves and the bids are
   src/club-moves.js, the news src/club-news.js, the market itself src/club-market.js.

   - The players: every club has two at each shirt, its first and its second, who last. One of them is a code, and nothing else: the club, the place in it
     (a to n: shirt 1's first and second, shirt 2's and so on) and when he came (two letters or numbers of base 62: the year twice over, one more for halfway;
     00 was there from the start): TRIa00. Everything about him (name, age, potential, contract, how good against the club's row) is drawn from that and the
     job's seed (clubManOf), so he is the same person from one week and one window to the next, a year older each summer, and nothing of him is saved.
   - He leaves by age, at 33 to 37 by the chances yours go by (HC.retire), or by a transfer, and somebody else has his place (clubAt). Only who is not where they started, once
     somebody has moved, is in the save (job.others.at), a few letters each.
   - How good: the club's row as it is this season, as a squad's of its own would be (clubMarketMan's rule), so a club that rises has better players. Never past
     the ceiling. Rows still decide the matches.
   - Where to look (clubPlaces): Local always, your league and the one each side of it; Continent at scout level 3 and reputation 3, your country's
     other leagues about your level (the CLUBX.land nearest) and the other countries near it; Worldwide at scout level 5 and reputation 4, everybody else's. Someone abroad has a
     country, no club, and is as good as one of the leagues from yours to two above it.
   - The search (clubSearch): how many it finds is the scout's (CLUBX.found), the best first, half of them at what the level usually pays (CLUBT.usual) where
     there are as many. Nobody with the surname of one of yours, of one who has lately left you or of another on the shortlist.
   - The terms are the market's: the fee by the wage his quality earns, his years left and his age (clubFee), half as much again where the club would
     rather keep him (CLUBX.keen, CLUBX.hard; settled for a season), nothing where his contract has just run out and he has not signed again (CLUBX.free; in its last season he is said to be leaving); the
     wage less by your reputation and more for each league he would drop (clubAskFor).
   - The shortlist (clubShort): up to CLUBX.most, at any time, kept by who they are. Two of your games on it (CLUBX.watch) and his stars are certain. Where he
     stands: the fee, his contract ending, a club that wants him too, or signed for another, who stays until the season ends; one who has retired is said to have, for the summer.
   - Never with no money (Minis, Kids), and never for the nation.
   The save, job.others (none until there is something): { at:{ club or country: the places not as they started }, short:[[who, your games watched]],
   want, back, mv, rec, w (src/club-moves.js), rv, vs, last, seen (src/club-news.js) }.
   ========================================================= */
const CLUBX = {
  found:[8, 10, 12, 15, 18], most:10, watch:2,         // how many a search finds, by scout level; the most on the shortlist; the games of yours until the stars are certain
  open:{ land:[3, 3], world:[5, 4] },                  // the scout level and the reputation a place needs
  keen:0.45, hard:1.5, free:0.3, up:2, land:8,         // the share their club would sell; what the others cost, times the fee; how many leave with no new deal as their contract runs out; how far above your league those abroad go; how many of your country's other leagues Continent has
  deal:[2, 4],                                         // how long their contracts are: so that one, two and three seasons left (the most anybody signs for: clubYearsMax) are as common as each other, as they were on the lists before the players lasted
  young:[1.2, 24], off:2.5,                            // skill points a skill: a year short of 24, and how far one is from the usual for his place
};
const CLUB_AGES = { any:[0, 99], young:[0, 23], prime:[24, 29], old:[30, 99] };
const CLUB_WHERE = { local:K_('Local##where to look for players'), land:K_('Continent##where to look for players'), world:K_('Worldwide##where to look for players') };
/* The countries the game has names for, and which are near each other: its name, its part of the world, the names' country. */
const CLUB_LANDS = { ENG:[K_('England'), 'eu'], WAL:[K_('Wales'), 'eu'], SCO:[K_('Scotland'), 'eu'], IRE:[K_('Ireland'), 'eu'], FRA:[K_('France'), 'eu'], ITA:[K_('Italy'), 'eu'], ESP:[K_('Spain'), 'eu', 'ARG'],
  ARG:[K_('Argentina'), 'am'], USA:[K_('USA'), 'am'], CDN:[K_('Canada'), 'am'], JPN:[K_('Japan'), 'pa'], AUS:[K_('Australia'), 'pa'], NZL:[K_('New Zealand'), 'pa'], FIJ:[K_('Fiji'), 'pa'], TGA:[K_('Tonga'), 'pa'], SAM:[K_('Samoa'), 'pa'], RSA:[K_('South Africa'), 'af'] };
const CLUB_LAND_OF = { eng:'ENG', fra:'FRA', esp:'ESP', ita:'ITA', jpn:'JPN', arg:'ARG', rsa:'RSA', uni:'RSA' };   // a pyramid's country
/* The clubs' players' names, wider than a national squad's: 500 of them, and a country has 38 to 50 of its own, 21 of them in your squad. */
const CLUB_NAME_MIX = { ENG:[['eng', 5], ['wal', 2], ['iri', 2], ['sco', 2]], FRA:[['fra', 6], ['arg', 1], ['ita', 1], ['fij', 1]], ITA:[['ita', 7], ['arg', 2]], ARG:[['arg', 7], ['ita', 3]], JPN:[['jpn', 7], ['tga', 1], ['nzl', 1], ['sam', 1]], RSA:[['saf', 7], ['eng', 2], ['iri', 1]] };
const CLUB_CODE = /^([A-Z]{3}|[a-z]{3}\d)([a-n])([0-9A-Za-z]{2})$/, CLUB_62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const clubWhenCode = n => { n = clamp(n, 0, 3843); return CLUB_62[Math.floor(n/62)] + CLUB_62[n % 62]; };
const clubScoutOn = job => !!job && job.stage !== 'sacked' && clubYour(job) >= 0 && clubHasMoney(job);
const clubOthers = job => job.others || (job.others = {});

/* ---------- a player ---------- */
const clubNameLists = new Map();
function clubNamesFrom(nat) {                          // the names a country's players have, each pool's allowed ones, with its weight
  if (!clubNameLists.has(nat)) clubNameLists.set(nat, (CLUB_NAME_MIX[nat] || HC_NAME_FROM[nat] || CLUB_NAME_MIX.ENG).map(([k, w]) => [HC_NAME_POOLS[k].filter(hcNameOk), w]));
  return clubNameLists.get(nat);
}
/* The last age somebody plays at, by the chances yours go by as they turn each age (HC.retire): v from 0 to 1. */
function clubManLast(v) { let a = HC.old + 1; for (let on = 1; a < HC.last; a++) { on *= 1 - (HC.retire[a + 1] || 0); if (v >= on) break; } return Math.min(a, HC.last - 1); }
/* What the years take off his skills from HC.old on, by skill: what they take off yours (HC.dev.decline, twice it from HC.dev.late), with no training centre to slow it. */
const clubManFade = (age, i) => HC.dev.decline[i]*(Math.max(0, age - HC.old) + Math.max(0, age - HC.dev.late));
/* What never changes about a player, from his code: { home, slot, pos, second, y0 (his first year there), a0 (his age in it), last (the last age he plays at),
   q (against the usual), jit, pot, alt, s, ini, key }. Kept, as a search reads thousands. */
const clubMenKept = new Map();
function clubManOf(job, code) {
  const key = (job.seed >>> 0) + code; let P = clubMenKept.get(key); if (P) return P;
  const [, home, l, at] = CLUB_CODE.exec(code), n = CLUB_62.indexOf(at[0])*62 + CLUB_62.indexOf(at[1]), slot = l.charCodeAt(0) - 97, second = slot & 1, pos = (slot >> 1) + 1;
  const R = driftRng(clubSeedFor(job.seed, 0, 130, clubIdHash(code), 0)), last = clubManLast(R()), land = home[3] ? home.slice(0, 3).toUpperCase() : null;
  const nat = land ? (CLUB_LANDS[land] || [])[2] || land : clubNameOf(job), from = clubNamesFrom(nat), inis = CLUB_INITIALS[nat] || CLUB_INITIALS.ENG;
  P = { home, slot, pos, second, land, n, y0:n ? n >> 1 : 1, a0:n ? (second ? hcInt(R, 19, 25) : hcInt(R, 21, 27)) : hcInt(R, second ? 19 : 21, last), last, q:(R()*2 - 1)*CLUBX.off, jit:HC_KEYS.map(() => R()*6 - 3), pot:R() };
  let w = R()*from.reduce((a, x) => a + x[1], 0), pool = from[0][0]; for (const [list, x] of from) { w -= x; if (w < 0) { pool = list; break; } }
  P.s = pool[Math.floor(R()*pool.length)]; P.key = hcNameKey(P.s); P.ini = inis[Math.floor(R()*inis.length)]; P.alt = R() < 0.6 ? HC_ALT[pos][Math.floor(R()*HC_ALT[pos].length)] : 0;
  if (clubMenKept.size > 9000) clubMenKept.clear();
  clubMenKept.set(key, P);
  return P;
}
/* His contract: { left (this season's one of them), fresh (it starts this season: the one before has just run out), len }. From his code alone, a deal after a deal. */
function clubManDeal(job, code, y = job.year) {
  const P = clubManOf(job, code), R = driftRng(clubSeedFor(job.seed, 0, 131, clubIdHash(code), 0));
  let s = P.y0 - (P.n ? 0 : hcInt(R, 0, CLUBX.deal[1] - 1)), len = 0;
  for (let g = 0; g < 60; g++) { len = P.a0 + s - P.y0 >= CLUBM.old ? 1 : hcInt(R, CLUBX.deal[0], CLUBX.deal[1]); if (s + len > y) break; s += len; }
  return { left:Math.max(1, s + len - y), fresh:s === y && s > P.y0, len };
}
/* Does his contract run out as a summer comes (y the season after it) with no new one: he can be had for no fee that summer. The rest have signed again with their club. */
const clubManFree = (job, code, y = job.year) => clubManDeal(job, code, y).fresh && clubSeedFor(job.seed, y, 136, clubIdHash(code), 0)/4294967296 < CLUBX.free;
const clubManAge = (P, y) => P.a0 + y - P.y0;
const clubManNew = (job, P) => P.n > 0 && P.y0 >= job.year;   // he came this season: his club does not sell him again in it

/* ---------- who is where ---------- */
/* The places of a club (or a country's side) that are not as they started: { place: [his code, off] }, off how much better he is than the usual there, in skill
   points, for one who came from another club (so a transfer never changes how good he is). Read from its letters: a place, then a time (one of its own) or a
   whole code and a letter for off. */
const clubSlotsKept = new Map(), CLUB_NOBODY = {};
function clubSlots(job, key) {
  const v = job.others && job.others.at && job.others.at[key]; if (!v) return CLUB_NOBODY;
  const k = key + v; let S = clubSlotsKept.get(k); if (S) return S;
  S = {}; for (const t of v.split(' ')) S[t.charCodeAt(0) - 97] = t.length === 3 ? [key + t, 0] : [t.slice(1, -1), CLUB_62.indexOf(t[t.length - 1]) - 31];
  if (clubSlotsKept.size > 600) clubSlotsKept.clear();
  clubSlotsKept.set(k, S);
  return S;
}
/* Who is at a place in a year: whoever was last put there, or was there from the start, and whoever came as each left by age. [code, off] */
function clubAt(job, key, slot, y = job.year, own = false) {
  const l = String.fromCharCode(97 + slot); let [code, off] = (!own && clubSlots(job, key)[slot]) || [key + l + '00', 0];
  for (let g = 0; g < 200; g++) { const P = clubManOf(job, code), end = P.y0 + P.last + 1 - P.a0; if (end > y) break; code = key + l + clubWhenCode(end*2); off = 0; }
  return [code, off];
}
/* Somebody put at a place (or, with no code, whoever comes in for the one who has gone). Nothing kept where it is who would be there anyway. */
function clubPut(job, key, slot, code, off = 0) {
  const l = String.fromCharCode(97 + slot), O = clubOthers(job), S = { ...clubSlots(job, key) };
  if (!code) { const [was] = clubAt(job, key, slot), P = clubManOf(job, was); let n = job.year*2 + 1; if (P.home === key && P.slot === slot) n = Math.max(n, P.n + 1); code = key + l + clubWhenCode(n); }
  delete S[slot]; const usual = clubAt(job, key, slot, job.year, true)[0];
  if (usual !== code || off) S[slot] = [code, off];
  const text = Object.keys(S).map(Number).sort((a, b) => a - b).map(q => { const [c, o] = S[q], P = CLUB_CODE.exec(c); return P[1] === key && P[2].charCodeAt(0) - 97 === q && !o ? P[2] + P[3] : String.fromCharCode(97 + q) + c + CLUB_62[clamp(Math.round(o), -31, 30) + 31]; }).join(' ');
  O.at = { ...O.at }; if (text) O.at[key] = text; else delete O.at[key];
  if (!Object.keys(O.at).length) delete O.at;
}
/* Where a player is now: { key, slot, off }, or null for one who has stopped playing (or come to you). */
function clubWhereIs(job, code) {
  const p = CLUB_CODE.exec(code); if (!p) return null;
  const home = p[1], own = p[2].charCodeAt(0) - 97, at = (key, slot) => { const q = clubAt(job, key, slot); return q[0] === code ? { key, slot, off:q[1] } : null; };
  const near = at(home, own); if (near) return near;
  for (const [key, v] of Object.entries((job.others && job.others.at) || {})) if (v.includes(code)) for (const slot of Object.keys(clubSlots(job, key))) { const q = at(key, +slot); if (q) return q; }
  return null;
}
/* How much better than the usual there (off) makes a player at a place the rating he had, or the nearest to it. */
function clubOffFor(job, code, key, slot, ovr) {
  const pos = clubManOf(job, code).pos, row = clubKeyRow(job, key), ceil = clubCeiling(job); let best = null;
  for (let o = -31; o <= 30; o++) { const e = Math.abs(hcOverall({ pos, sk:clubManSkills(job, code, key, slot, o, row, ceil) }) - ovr); if (!best || e < best[0] || (e === best[0] && Math.abs(o) < Math.abs(best[1]))) best = [e, o]; }
  return best[1];
}
/* A summer gone: places whose player has left by age go back to who would be there anyway, where that is somebody just come (never one who has been seen elsewhere). */
function clubAtTidy(job) {
  const O = job.others; if (!O || !O.at) return;
  const near = new Set([-1, 0, 1].flatMap(d => (job.chain[clubLevel(job) + d] || { ids:[] }).ids)), keep = new Set((O.short || []).map(s => s[0]));
  const away = new Set(Object.keys(O.at).flatMap(key => Object.values(clubSlots(job, key)).filter(([c]) => clubManOf(job, c).home !== key).map(x => x[0])));   // at a club that is not where they started
  for (const key of Object.keys(O.at)) {
    const S = clubSlots(job, key), chain = job.chain.some(c => c.ids.includes(key));
    if (chain && !near.has(key) && !Object.keys(S).some(q => keep.has(S[q][0]) || away.has(clubAt(job, key, +q, job.year, true)[0]))) { delete O.at[key]; continue; }   // two leagues away: nobody can look, and it is a new squad by the time you are back
    for (const slot of Object.keys(S).map(Number)) {
      const [code, off] = clubAt(job, key, slot), usual = clubAt(job, key, slot, job.year, true)[0];
      if (code === S[slot][0]) continue;               // still there
      const next = clubManOf(job, usual).y0 >= job.year - 1 ? usual : code; clubPut(job, key, slot, away.has(next) ? null : next, away.has(next) ? 0 : off);   // who would be there anyway may be playing somewhere else: somebody new then, never one player at two clubs
    }
  }
  if (O.at && !Object.keys(O.at).length) delete O.at;
}

/* ---------- a player as the scout lists him ---------- */
/* What a player asks to come to you: the wage his quality earns, less by your reputation as the lists have it, more for each league he would drop. */
function clubAskFor(job, m, down = 0) {
  const rep = clubListRep(job), v = clubWageOf(job, m)*Math.pow(CLUBW.drop[rep - 1], down);
  return clubAsked(job, v, rep);
}
/* The league a club plays at, as a place in your chain (0 its lowest), or a country's side's. */
function clubLvlOf(job, key) {
  if (key[3]) return clamp(+key[3], 0, job.chain.length - 1);
  const i = job.chain.findIndex(c => c.ids.includes(key)); if (i >= 0) return i;
  const d = clubDiv(clubWorld().of.get(key)); return d ? clamp(job.chain.length - 1 - d.t, 0, job.chain.length - 1) : 0;
}
const clubLandRows = new Map();
function clubKeyRow(job, key) {                        // a club's row, or a country's side's: its league's norm, a little its own
  if (!key[3]) return HC_KEYS.map(k => abilityOf(clubRowOf(job, key), k));
  const c = job.chain[clubLvlOf(job, key)].k, id = (job.seed >>> 0) + key + c;
  if (!clubLandRows.has(id)) { const R = driftRng(clubSeedFor(job.seed, 0, 132, clubIdHash(key), 0)), n = clubNorm(c); clubLandRows.set(id, HC_KEYS.map(k => clamp(abilityOf(n, k) + (R()*2 - 1)*0.12, 1, 5))); }
  return clubLandRows.get(id);
}
/* His skills now, at a place: the row there at his shirt, the second's gap, his own difference, his age. One who came from another club is as strong as his new
   one but keeps the skills he had, best to worst: the row's shape is that of the club he started at. */
function clubManSkills(job, code, key, slot, off, row = clubKeyRow(job, key), ceil = clubCeiling(job)) {
  const P = clubManOf(job, code); if (P.home !== key) { const own = clubKeyRow(job, P.home), by = HC_KEYS.reduce((a, k, i) => a + row[i] - own[i], 0)/HC_KEYS.length; row = own.map(v => v + by); }
  const age = clubManAge(P, job.year), by = P.q + off - (slot & 1 ? HC.gap[1]*98/4 : 0) - Math.max(0, CLUBX.young[1] - age)*CLUBX.young[0];
  return HC_KEYS.map((k, i) => clamp(Math.round(hcPts(row[i] + HC_PROFILE[P.pos][i]) + by + P.jit[i] - clubManFade(age, i)), 1, Math.min(99, Math.round(hcPts(Math.min(5, ceil[i] + HC_PROFILE[P.pos][i]))))));
}
let clubListed = { of:[], by:new Map(), rows:new Map(), ceil:null };   // this season's (or summer's) listings, kept while nothing that prices them has moved
function clubListedNow(job) {
  const of = [job.seed, job.id, job.year, job.stage === 'close', job.cat, clubListRep(job), job.drift, job.made, job.chain];   // the clubs' strength and the leagues are new objects whenever they change
  if (of.some((v, i) => v !== clubListed.of[i])) clubListed = { of, by:new Map(), rows:new Map(), ceil:clubCeiling(job) };
  return clubListed;
}
/* { id (his code), kind ('club' or 'abroad'), club (its code, or null), land (his country's code, or null), m (the player; id 0 till signed), ovr, ini, years, wage, fee,
   drop, down (how many leagues he would drop), keen (his club would sell), ended (his contract has just run out), left (seasons on it), share, key, slot }.
   The same object until something moves: never changed by whoever reads it. */
function clubListing(job, code, key, slot, off = 0) {
  const L = clubListedNow(job), id = code + key + slot + '/' + off; let x = L.by.get(id); if (x) return x;
  if (!L.rows.has(key)) L.rows.set(key, clubKeyRow(job, key));
  const P = clubManOf(job, code), age = clubManAge(P, job.year), D = clubManDeal(job, code), summer = job.stage === 'close', ended = summer && D.fresh && clubManFree(job, code), down = Math.max(0, clubLvlOf(job, key) - clubLevel(job));
  const pot = Math.round(age <= 22 ? 60 + 45*P.pot - 8*Math.max(0, age - 19) : age < HC.peak ? 10 + 20*P.pot : 10*P.pot);
  const m = { id:0, s:P.s, age, pos:P.pos, alt:P.alt, sk:clubManSkills(job, code, key, slot, off, L.rows.get(key), L.ceil), pot, caps:0, form:0, fit:0, knock:false, st:0, ...hcManNew(), pk:HC.pk[1], ...(P.land ? { nt:P.land } : null) };
  const keen = ended || (!clubManNew(job, P) && clubSeedFor(job.seed, job.year, 133, clubIdHash(key), slot)/4294967296 < CLUBX.keen), years = Math.min(ended ? D.len : D.left, clubYearsMax(m));
  x = { id:code, kind:P.land ? 'abroad' : 'club', club:key[3] ? null : key, land:P.land, m, ovr:hcOverall(m), ini:P.ini, years, wage:clubAskFor(job, m, down), fee:ended ? 0 : clubRound(clubFee(job, m, years)*(keen ? 1 : CLUBX.hard)), drop:down > 0, down, keen, ended, left:D.left,
    ending:!summer && D.left === 1 && age < P.last && clubManFree(job, code, job.year + 1), share:key[3] ? 0 : clubShareOf(P.pos, slot & 1 ? HC.gap[1] : 0), key, slot, name:P.key };
  L.by.set(id, x);
  return x;
}
/* His stars as the scout has them, kept once signed (pz), from his own potential: certain with a scout good enough, or once watched for two of your games. */
function clubStarred(job, x) {
  if (x.m.age >= HC.peak || !x.key) return x;
  const lv = clubLvPaid(job, 'sc'), s = clubShortOf(job, x.id), sure = x.m.age >= CLUBW.sure[lv - 1] || (!!s && s[1] >= CLUBX.watch), v = x.m.pot + (sure ? 0 : clubSeedFor(job.seed, 0, 134, clubIdHash(x.id), 0) % 21 - 10);
  return { ...x, sure, m:{ ...x.m, pz:v >= 90 ? HC.u20.stars[1] + 10 : v >= 70 ? HC.u20.stars[0] + 12 : HC.u20.stars[0] - 12 } };
}
/* Who has signed for another club since the season (or this summer) began, by code: not to be had again until the next one. */
const clubMovedNow = job => new Set(((job.others || {}).mv || []).map(v => v[1]));
/* A listed player by his code, wherever he is, or null: gone from the game, or yours already. */
function clubManFind(job, id) {
  if (!clubScoutOn(job) || !CLUB_CODE.test(id) || clubGoneIs(job, id)) return null;
  const at = clubWhereIs(job, id); return at ? clubStarred(job, clubListing(job, id, at.key, at.slot, at.off)) : null;
}

/* ---------- where to look ---------- */
const clubLandOf = job => CLUB_LAND_OF[job.p] || 'ENG';
const clubLandName = id => (CLUB_LANDS[id] ? T_(CLUB_LANDS[id][0]) : '');
/* The scout and the reputation the places go by: the scout as he has been paid for a game (one moved up can be put back until it is played), the reputation now. */
const clubReach = job => [clubLvPaid(job, 'sc'), clubRep(job, true)];
/* Where a coach can look: [{ id ('local', 'land', 'world'), open, need:[scout, reputation] or null, you:[scout, reputation] }]. */
function clubPlaces(job) {
  const you = clubReach(job);
  return Object.keys(CLUB_WHERE).map(id => { const need = CLUBX.open[id] || null; return { id, open:!need || (you[0] >= need[0] && you[1] >= need[1]), need, you }; });
}
/* The clubs and the countries' sides of a place. */
function clubKeysAt(job, where) {
  const i = clubLevel(job), n = job.chain.length;
  if (where === 'local') return [i - 1, i, i + 1].flatMap(j => (job.chain[j] ? job.chain[j].ids : [])).filter(id => id !== job.id);
  const own = clubLandOf(job), part = CLUB_LANDS[own][1], lands = Object.keys(CLUB_LANDS).filter(c => c !== own && (where === 'world' || CLUB_LANDS[c][1] === part));
  const abroad = lands.flatMap(c => Array.from({ length:CLUBX.up + 1 }, (_, u) => i + u).filter(j => j < n).map(j => c.toLowerCase() + j));
  if (where === 'world') return abroad;
  const ps = [job.p, ...Object.entries(CLUB_LAND_OF).filter(([p, c]) => c === own && p !== job.p).map(x => x[0])], inn = new Set(job.chain.flatMap(c => c.ids)), t = n - 1 - i;
  const ups = k => { const out = []; for (let d = clubDiv(k); d; d = d.up ? clubDiv(d.up) : null) out.push(d.k); return out; }, mine = ups(job.chain[i].k), far = k => { const q = ups(k).findIndex(u => mine.includes(u)); return q < 0 ? 99 : q; };   // how far up the leagues it is until the two meet
  const near = [...clubWorld().divs.values()].filter(d => ps.includes(d.p) && Math.abs(d.t - t) <= 1 && !job.chain.some(c => c.k === d.k)).sort((a, b) => far(a.k) - far(b.k) || (a.k < b.k ? -1 : 1)).slice(0, CLUBX.land);
  return [...new Set(near.flatMap(d => d.ids))].filter(id => !inn.has(id)).concat(abroad);
}
/* Look for players: o { pos (1 to 7, or none for every shirt), where ('local', 'land', 'world'), age (a key of CLUB_AGES) }. The best first, each { ...clubListing's (or a
   free agent's, clubMarketLists'), sure, short (on the shortlist), why (clubSignWhy's: '' where he can be signed now) }. [] in a place that is not open. Nothing drawn,
   nothing saved. */
function clubSearch(job, o = {}) {
  const where = CLUB_WHERE[o.where] ? o.where : 'local', place = clubScoutOn(job) && clubPlaces(job).find(p => p.id === where); if (!place || !place.open) return [];
  const pos = hcIntOf(o.pos, 1, 7), [lo, hi] = CLUB_AGES[o.age] || CLUB_AGES.any, moved = clubMovedNow(job), short = new Set(((job.others || {}).short || []).map(s => s[0])), W = clubUnit(job), all = [];
  const names = clubNamesOff(job), on = new Set([...short].filter(id => CLUB_CODE.test(id)).map(id => clubManOf(job, id).key));
  for (const key of clubKeysAt(job, where)) for (let slot = pos ? pos*2 - 2 : 0, end = pos ? pos*2 : 14; slot < end; slot++) {
    const [code, off] = clubAt(job, key, slot), P = clubManOf(job, code), age = clubManAge(P, job.year);
    if (age < lo || age > hi || moved.has(code) || clubGoneIs(job, code) || names.has(P.key) || (on.has(P.key) && !short.has(code))) continue;
    all.push(clubListing(job, code, key, slot, off));
  }
  const open = clubMarketWhy(job); if (where === 'local' && (!open || open === 'red')) all.push(...clubMarketFree(job).filter(x => (!pos || x.m.pos === pos) && x.m.age >= lo && x.m.age <= hi).map(x => ({ ...x, ovr:hcOverall(x.m) })));
  const best = (a, b) => b.ovr - a.ovr || a.fee - b.fee || (a.id < b.id ? -1 : 1), seen = new Set(), n = CLUBX.found[clubLvPaid(job, 'sc') - 1];
  const list = all.sort(best).filter(x => { const k = x.ini + x.m.s; return !seen.has(k) && seen.add(k); });   // two of the same name and initial: the better of them
  const usual = list.filter(x => x.wage <= CLUBT.usual[0]*W && x.fee <= CLUBT.usual[1]*W).slice(0, n >> 1), pick = new Set(usual);
  return [...usual, ...list.filter(x => !pick.has(x)).slice(0, n - usual.length)].sort(best).map(x => ({ ...clubStarred(job, x), short:short.has(x.id), why:clubSignWhy(job, x) }));
}
/* The surnames a search leaves out: your squad's, and those of the last to leave you while the country has enough of its own. */
function clubNamesOff(job) {
  const did = clubMarketDid(job);
  return new Set([...job.pool.map(m => hcNameKey(m.s)), ...did.off.map(hcNameKey), ...(job.ex || []).map(hcNameKey)]);
}

/* ---------- the shortlist ---------- */
const clubShortOf = (job, id) => ((job.others || {}).short || []).find(s => s[0] === id) || null;
/* A player on the shortlist or off it (id: his code, or a free agent's in this window). False where it cannot be: full, on it already, nobody of that code. */
function clubShortAdd(id) {
  const job = clubJob; if (practice || !clubScoutOn(job) || job.live || clubShortOf(job, id)) return false;
  const O = clubOthers(job), x = clubMarketFind(job, id); if (!x || clubMovedNow(job).has(id) || (O.short || []).length >= CLUBX.most) return false;
  O.short = [...(O.short || []), [id, 0]];
  clubWantDraw(job, id);                               // with a window open, another club may be after him (src/club-moves.js)
  save();
  return true;
}
function clubShortDrop(id) {
  const job = clubJob; if (practice || !job || !clubShortOf(job, id)) return false;
  clubShortOff(job, id); save();
  return true;
}
function clubShortOff(job, id) { const O = job.others; O.short = O.short.filter(s => s[0] !== id); if (!O.short.length) delete O.short; }
/* The shortlist for a screen, as it was made: each { ...clubSearch's, state, to, seen, say, note }. state: 'fee' (nothing to add: his fee), 'free' (a free agent), 'ending' (his contract:
   this season its last, or run out this summer), 'wanted' (to: the club after him too), 'signed' (to: the club he has gone to; no more to be done), 'retired'. seen: your games watched.
   say: where he stands, in words ('' for 'fee'); note: 'No Fee in Summer' where that is so. */
function clubShort(job) {
  if (!clubScoutOn(job)) return [];
  const O = job.others || {}, mv = O.mv || [];
  return (O.short || []).map(([id, seen]) => {
    const x = clubMarketFind(job, id), gone = mv.find(v => v[1] === id), want = !gone && (O.want || []).find(w => w[0] === id), side = c => sideName(clubTeam(job, c));
    if (!x) { const P = CLUB_CODE.test(id) ? clubManOf(job, id) : null; return P ? { id, kind:'gone', club:null, land:P.land, m:null, ini:P.ini, s:P.s, pos:P.pos, state:'retired', to:null, seen, say:T_('Retired'), note:'', why:'gone', short:true } : null; }
    const state = gone ? 'signed' : want ? 'wanted' : !x.key ? 'free' : x.ending || x.ended ? 'ending' : 'fee', to = gone ? gone[2] : want ? want[1] : null;
    const say = state === 'signed' ? T_('Signed for {0}##a player, another club', side(to)) : state === 'wanted' ? T_('{0} Want Them Too##a player on the shortlist', side(to)) : state === 'free' ? T_('Free Agent') : state === 'ending' ? (x.ended ? T_('Contract Ended') : T_('Contract Ending')) : '';
    return { ...x, state, to, seen, say, note:state !== 'signed' && x.ending ? T_('No Fee in Summer') : '', why:gone ? 'gone' : clubSignWhy(job, x), short:true };
  }).filter(Boolean);
}
/* One of your games: everybody on it watched once more. */
function clubShortTick(job) { const O = job.others; if (O && O.short && clubHasMoney(job)) O.short = O.short.map(([id, n]) => [id, Math.min(CLUBX.watch, n + 1)]); }
/* A window over: its free agents are gone, and so off the list, and anyone who has retired. The season over (all): those signed elsewhere. */
function clubShortOver(job, all = false) {
  const O = job.others; if (!O || !O.short) return;
  const moved = all ? clubMovedNow(job) : new Set();
  O.short = O.short.filter(([id]) => CLUB_CODE.test(id) && !moved.has(id) && (all || clubWhereIs(job, id)));
  if (!O.short.length) delete O.short;
}
/* The surnames on it, for the academy (hcAcademy): nobody comes through with one of them. */
const clubShortNames = job => ((job.others || {}).short || []).filter(s => CLUB_CODE.test(s[0])).map(s => clubManOf(job, s[0]).key);

/* ---------- the save ---------- */
/* job.others as a save reads it back (cleanClub): places and codes of the right shape, clubs and countries there are, no more of anything than there can be. */
function clubOthersClean(job, c) {
  const o = c && c.others; if (!o || typeof o !== 'object' || Array.isArray(o)) return;
  const out = {}, list = v => (Array.isArray(v) ? v.filter(Array.isArray) : []), club = id => typeof id === 'string' && /^[A-Z]{3}$/.test(id) && (clubWorld().byId.has(id) || (job.made && job.made.id === id));
  const key = k => club(k) || (/^[a-z]{3}\d$/.test(k) && !!CLUB_LANDS[k.slice(0, 3).toUpperCase()]), code = s => { const p = typeof s === 'string' && CLUB_CODE.exec(s); return !!p && key(p[1]); }, int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  const at = {}; for (const [k, v] of Object.entries(o.at && typeof o.at === 'object' && !Array.isArray(o.at) ? o.at : {})) {
    if (!key(k) || typeof v !== 'string') continue;
    const got = new Set(), ts = v.split(' ').filter(t => /^[a-n]/.test(t) && !got.has(t[0]) && (t.length === 3 ? /^[a-n][0-9A-Za-z]{2}$/.test(t) : code(t.slice(1, -1)) && /[0-9A-Za-z]$/.test(t) && (t.slice(1, -1).match(CLUB_CODE)[2].charCodeAt(0) - 97 >> 1) === (t.charCodeAt(0) - 97 >> 1)) && got.add(t[0])).sort();
    if (ts.length) at[k] = ts.join(' ');
  }
  if (Object.keys(at).length) out.at = at;
  const once = a => a.filter((x, i) => a.findIndex(y => y[0] === x[0]) === i), year = job.stage === 'close' || job.stage === 'tests' || job.stage === 'done';
  const short = once(list(o.short).filter(s => (code(s[0]) || /^free\d$/.test(s[0])) && int(s[1], 0, CLUBX.watch)).map(s => s.slice(0, 2))).slice(0, CLUBX.most); if (short.length && year) out.short = short;
  const want = once(list(o.want).filter(s => (code(s[0])) && club(s[1]) && int(s[2], 0, 99)).map(s => s.slice(0, 3))).slice(0, CLUBX.most); if (want.length && year) out.want = want;
  const back = once(list(o.back).filter(s => int(s[0], 1, job.nid) && club(s[1]) && int(s[2], 1, CLUBM.most) && int(s[3], -1, 99)).map(s => s.slice(0, 4))).slice(0, 6); if (back.length && year) out.back = back;
  const mv = list(o.mv).filter(s => int(s[0], 0, 99) && code(s[1]) && club(s[2]) && int(s[3], 0, CLUBM.most) && int(s[4], 0, 7) && (s.length < 6 || key(s[5]))).map(s => s.slice(0, 6)).slice(0, CLUBV.keep); if (mv.length && year) out.mv = mv;
  const rec = Array.isArray(o.rec) ? o.rec.slice(0, job.chain.length).map(v => (int(v, 0, CLUBM.most) ? v : 0)) : []; if (rec.some(Boolean)) out.rec = rec;
  if (club(o.rv) && o.rv !== job.id && job.chain[clubLevel(job)].ids.includes(o.rv)) { out.rv = o.rv; if (Array.isArray(o.vs) && o.vs.length === 4 && o.vs.slice(0, 3).every(v => int(v, 0, 999)) && int(o.vs[3], -999, 999)) out.vs = o.vs.slice(); }
  const w = o.w && typeof o.w === 'object' && !Array.isArray(o.w) ? Object.entries(o.w).filter(([k, v]) => /^\d$/.test(k) && +k < job.chain.length && typeof v === 'number' && v >= 1 && v <= CLUBM.most) : []; if (w.length && year && job.stage !== 'close') out.w = Object.fromEntries(w);
  const L = o.last && typeof o.last === 'object' ? o.last : null, two = v => (Array.isArray(v) ? v.filter(club).slice(0, 2) : []); if (L && club(L.top)) out.last = { top:L.top, up:two(L.up), down:two(L.down), ...(club(L.rv) ? { rv:L.rv } : null) };
  if (int(o.seen, 1, 99999)) out.seen = o.seen;
  if (Object.keys(out).length) job.others = out;
}

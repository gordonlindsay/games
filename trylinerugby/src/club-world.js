/* =========================================================
   Club mode, Club 1: the league engine (the plan's PR 6 in docs/head-coach/, as the owner's decisions of 21 Dec 2026 amend it). Headless:
   nothing on screen yet. Club 2 puts a season on screen from it (src/club.js, the hub, the Table), Club 3 weaves the Tests into its
   calendar, Club 4 adds the money; none of that is here.

   The world (CLUB_PYRAMID, src/club-pyramid.js, written by tools/club-pyramid.mjs):
   - A pyramid is a country's leagues from the top: England's Premiership and England 2 (the owner: "clubs climb through the professional
     leagues as well", by their plain names on the iPhone, as the data already has them), National League 1 and 2, Regional 1 and 2 and
     Counties 1; France, Spain, Italy, Japan, Argentina and South Africa from the world's lists (src/clubs-world.js), and South Africa's
     universities their own. A player of a union with one starts in it (France, Spain, Italy, Japan, Argentina, South Africa); every
     other union's player starts in England's (CLUB_UNION).
   - Your chain is one division at each tier, from the floor (index 0) to the top: your floor, its parent, that one's parent and so on.
     For a Surrey club: Counties 1 Surrey/Sussex, Regional 2 South Central, Regional 1 South Central, National League 2 East, National
     League 1, England 2, the Premiership. Only the chain plays; every other division stands still until a club of its is needed.
   - A league's name is read from the data (clubLeagueName: no sponsor's word), never written here, so the iPhone game's plain names show.
   - Strength is read at run time (abilityOf, the rows as this build has them: the web's from last season, the iPhone's generated), never
     from a club's place or record. A level's norm is the mean row of every club of its tier in its pyramid, as the game loads.
   - Each division stands at least half a pip (CLUB.step) above every division under it and the level under it, a tenth in each ability,
     so going up is always harder: where the rows give less, every club of that division carries the difference (its lift, clubBaseOf) in
     club mode only. The iPhone's
     generated rows give National League 2, National League 1 and England 2 the same points (and France's and Japan's middle levels), so
     there the lift does the climbing. Quick Match and Career never see it.

   A season (the owner: adults home and away, 22 games in a 12-club league and 26 in a 14-club one; Kids each club once):
   - clubRounds(n, single): a Berger table, every club once a round (an odd league a bye), each pair once at home and once away, the second
     half the first's mirror; single, the first half alone, home games split as evenly as they go (5 or 6 of 11). Never roundRobin
     (src/championship.js), which pairs a side with itself for an odd number.
   - Each division's order is shuffled by the job's seed and the year, so the fixtures change each season and stay the same on reload.
   - Every fixture is its own seeded simMatch, a gap between the clubs counting as it does in your own games (hcmEdge, src/coach-model.js; job.eg,
     set as a season opens, so one begun before 25 Dec 2026 keeps the results it had) (the job's seed, the year, the division, the round and the fixture: clubSeedFor), so any
     table at any round can be worked out again and the save keeps only your own results (job.mine), whatever played them (Club 2: Play,
     Watch or Instant on the match model). A fixture of yours with no result recorded plays by simMatch like the rest (the headless runs).
   - The table as the Championship's (src/championship.js standings): 4 a win, 2 a draw, a bonus point for 4 tries and for losing by 7
     or fewer; points, then difference, then tries, then the code.

   The close season (clubSeasonEnd):
   - 2 up and 2 down between each pair of neighbours in the chain (CLUB.up), so every division keeps its size. The top has nowhere to go.
   - The floor (plan: "Counties 1 is the floor"): its bottom 2 leave the chain and the best of its sibling leagues (the floors under the
     same parent, Counties 1's from the same Regional 2; its own clubs that left before; nearer floors first when those run out: clubPool)
     come in, by their rows as they now are. You are never put out: in the bottom 2 at the floor you stay, and only the other goes.
   - Every club in play drifts (driftRow, src/drift.js) towards the norm of the level it plays at next, with its own academy (0 to 2,
     seeded from the job and the club: rival clubs' own youth, until Stage 6a's youth helpers reach them) and a year's luck. Your own club
     never drifts: its strength is your squad's (Club 2). Drift is kept off the club's row (job.drift), only for the clubs in play: the
     pips of its total, the same for all five abilities, or, once one of them has stopped at 1 or 5, the five apart (clubDriftOf).

   The job's world here (Club 2 keeps it in the save's club job; no version field, clubWorldClean tolerant):
   { union, p, cat, kids, seed, year, id, made:{ id, name, row } | null, chain:[{ k, ids }], drift:{ id:pips | [five] }, mine:{ round:{ hs, as, ht, at } },
     history:[{ year, k, i, place, n, move }], eg:1 }
   cat: 'men' or 'women', the same clubs either way (the owner: women's sides of the same clubs first). kids: each club once.
   Seams for later stages: Watch (Stage 5) and Play record your result with clubRecord; the Under-20s (Stage 6a: youthIntake, youthPromote,
   retireRoll) give your own club its youth in Club 2, and a rival's academy here stands for its youth; Tests in the calendar (Club 3)
   read clubRounds' length to place the weeks; money (Club 4) reads a club's tier, never its strength.
   ========================================================= */
const CLUB = { up:2, down:2, startMin:6, min:6, max:16, history:40, step:0.5, drift:20 };   // step: the least a level stands above the one under it, in pips; drift: the most a club's drift is kept at (past it every ability is at 1 or 5 whatever its row)
const CLUB_UNION = { ENG:'eng', FRA:'fra', ESP:'esp', ITA:'ita', JPN:'jpn', ARG:'arg', RSA:'rsa' };   // a union with its own pyramid; every other starts in England's
/* A league's name as the game shows it in club mode: a sponsor's word after the tier's (an all-capitals word) left out. */
const clubLeagueName = name => String(name || '').replace(/^([A-Z][a-z]+ \d+) [A-Z]{2,5}(?= )/, '$1');
let clubWorldCache = null;
function clubWorld() {
  if (clubWorldCache) return clubWorldCache;
  const byId = new Map();
  for (const t of ALL_TEAMS) if (!t.custom && !byId.has(t.id)) byId.set(t.id, t);
  const divs = new Map();
  for (const d of CLUB_PYRAMID) {
    let ids = [], name = '';
    if (d.list) {
      const l = TEAM_LISTS.find(x => x.key === d.list);
      ids = l ? listPlays(l).map(t => t.id) : [];
      const lgs = new Set(l ? l.teams.map(t => t.league || '') : []);
      name = lgs.size === 1 && [...lgs][0] ? clubLeagueName([...lgs][0]) : l ? l.name : '';
    } else {
      const of = byId.get(d.of), lg = of && of.league;
      ids = lg ? ALL_TEAMS.filter(t => !t.custom && t.league === lg).map(t => t.id) : [];
      name = clubLeagueName(lg);
    }
    ids = [...new Set(ids)].sort();
    divs.set(d.k, { k:d.k, p:d.p, t:d.t, up:d.up, name, ids, n:ids.length, kids:[] });
  }
  for (const d of divs.values()) if (d.up && divs.has(d.up)) divs.get(d.up).kids.push(d.k);
  const of = new Map(), tiers = new Map();
  for (const d of divs.values()) for (const id of d.ids) if (!of.has(id)) of.set(id, d.k);
  for (const d of divs.values()) { const key = d.p + '/' + d.t; tiers.set(key, [...(tiers.get(key) || []), ...d.ids]); }
  // the lift: each division at least CLUB.step above every division under it and above the level under it, from the floor up, and in
  // every ability (a fifth of the step each), so a promotion is always to stronger sides whatever a match reads (simMatch leaves Stamina
  // out). The iPhone's generated rows give National League 2, National League 1 and England 2 the same points, its England 2 the least
  // Handling of the three, so without it a promotion there made the games easier. Worked out on the rows as club mode reads them (each
  // ability kept within 1 to 5), so the step holds where one is full. Every club of a division carries its lift wherever it plays.
  const W = { byId, divs, norms:new Map(), of, lift:new Map() };
  const mean = (ids, k) => ids.reduce((a, id) => a + clubBaseOf(W, id)[k], 0)/Math.max(1, ids.length);
  const step = CLUB.step/ABILITIES.length;
  for (const p of new Set([...divs.values()].map(d => d.p))) {
    let below = null;
    for (const t of [...new Set([...divs.values()].filter(d => d.p === p).map(d => d.t))].sort((a, b) => b - a)) {
      for (const d of [...divs.values()].filter(e => e.p === p && e.t === t)) {
        const up = {};
        W.lift.set(d.k, up);
        for (const [k] of ABILITIES) {
          up[k] = 0;
          const want = Math.max(below ? below[k] : -Infinity, ...d.kids.map(c => mean(divs.get(c).ids, k))) + step;
          for (let i = 0, m = mean(d.ids, k); i < 20 && m < want - 1e-9; i++, m = mean(d.ids, k)) up[k] += want - m;
        }
      }
      const ids = tiers.get(p + '/' + t);
      below = Object.fromEntries(ABILITIES.map(([k]) => [k, mean(ids, k)]));
      W.norms.set(p + '/' + t, below);
    }
  }
  W.base = new Map([...of.keys()].map(id => [id, clubBaseOf(W, id)]));   // read once a season per fixture: kept
  return (clubWorldCache = W);
}
/* A club's row in club mode before any drift: its row as this build has it, plus its own division's lift. */
function clubBaseOf(W, id) {
  if (W.base && W.base.has(id)) return W.base.get(id);
  const t = W.byId.get(id), up = W.lift.get(W.of.get(id)) || {}, out = {};
  for (const [k] of ABILITIES) out[k] = clamp(abilityOf(t || {}, k) + (up[k] || 0), 1, 5);
  return out;
}
const clubDiv = k => clubWorld().divs.get(k) || null;
const clubNorm = k => { const d = clubDiv(k); return d ? clubWorld().norms.get(d.p + '/' + d.t) : null; };
const clubDivName = k => { const d = clubDiv(k); return d ? T_(d.name) : ''; };
const clubPyramidOf = union => CLUB_UNION[union] || 'eng';
const CLUB_ALSO = { rsa:['uni'] };   // a union's other ladders: South Africa's universities
const clubPyramidOk = (union, p) => p === clubPyramidOf(union) || (CLUB_ALSO[clubPyramidOf(union)] || []).includes(p);
const clubFloors = p => [...clubWorld().divs.values()].filter(d => d.p === p && !d.kids.length);
const clubStartOk = k => { const d = clubDiv(k); return !!d && !d.kids.length && d.n >= CLUB.startMin && d.n <= CLUB.max; };
/* The floor a club's chain stands on: its own division if that is a floor, else down through the children (the one with most clubs of its
   county, then the larger, then the key) to one. A county with no club in any floor takes the pyramid's largest. */
function clubFloorOf(k, county) {
  const W = clubWorld();
  let d = W.divs.get(k);
  while (d && d.kids.length) {
    const kids = d.kids.map(c => W.divs.get(c)).filter(c => c.n >= CLUB.startMin || !d.kids.some(o => W.divs.get(o).n >= CLUB.startMin));
    const near = c => (county ? c.ids.filter(id => CLUB_COUNTY[id] === county).length : 0);
    d = kids.sort((a, b) => near(b) - near(a) || b.n - a.n || (a.k < b.k ? -1 : 1))[0];
  }
  return d ? d.k : null;
}
/* Where a new job starts: the union's pyramid, the floor with most clubs of the county (England's). A county whose own floor is too small to
   start in (Counties 1 Hertfordshire's five) starts in the nearest one that can: the floors under its parent (Middlesex's, then Southern
   North's, under Regional 2 Thames), then its grandparent's and so on, never the far end of the country. No county, or one with no club
   in any floor: the pyramid's largest. */
function clubFloorFor({ union, county } = {}) {
  const p = clubPyramidOf(union), floors = clubFloors(p);
  const near = d => (county ? d.ids.filter(id => CLUB_COUNTY[id] === county).length : 0);
  const order = (a, b) => near(b) - near(a) || b.n - a.n || (a.k < b.k ? -1 : 1);
  const home = floors.slice().sort(order)[0];
  for (let a = home && near(home) ? home : null; a; a = a.up ? clubDiv(a.up) : null) {
    const can = clubFloorsUnder(a.k).filter(d => d.p === p && clubStartOk(d.k));
    if (can.length) return can.sort(order)[0].k;
  }
  const best = floors.filter(d => clubStartOk(d.k)).sort(order)[0];
  return best ? best.k : null;
}
const clubChainKeys = floor => { const out = []; for (let d = clubDiv(floor); d; d = d.up ? clubDiv(d.up) : null) out.push(d.k); return out; };
/* The three clubs that ask you to take over (the plan): from the bottom half of the floor by strength, drawn by the seed. */
function clubOffers({ union, county, seed = 1, n = 3 } = {}) {
  const k = clubFloorFor({ union, county }), d = clubDiv(k);
  if (!d) return [];
  const W = clubWorld(), half = d.ids.slice().sort((a, b) => rateOf(W.byId.get(a)) - rateOf(W.byId.get(b)) || (a < b ? -1 : 1)).slice(0, Math.ceil(d.n/2));
  const R = driftRng(clubSeedFor(seed, 0, 7, 0, 0)), out = [];
  while (out.length < Math.min(n, half.length)) { const id = half[Math.floor(R()*half.length)]; if (!out.includes(id)) out.push(id); }
  return out;
}
/* The code of a club of your own: three capitals no side in the game has (every club and nation, and your own teams), never one the name
   check turns away (nameOk, src/names.js). The one asked for if it is free, else letters of the name in order (autoCode's way: Farnham
   Phoenix is FAN, not FAR), else the name's first letter and any two, else any three. Codes are three capitals everywhere (cleanSide). */
function clubCode(name, wish) {
  const used = new Set([...ALL_TEAMS, ...(typeof NATIONS !== 'undefined' ? NATIONS : []), ...(Array.isArray(custom) ? custom : [])].map(t => t && t.id));
  for (const d of clubWorld().divs.values()) for (const id of d.ids) used.add(id);
  const free = c => /^[A-Z]{3}$/.test(c) && !used.has(c) && (typeof nameOk !== 'function' || nameOk(c, 'code'));
  const w = String(wish || '').toUpperCase().trim();
  if (free(w)) return w;
  const L = String(name || '').toUpperCase().replace(/[^A-Z]/g, '') || 'CLUB', A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let j = 1; j < L.length; j++) for (let k = j + 1; k < L.length; k++) if (free(L[0] + L[j] + L[k])) return L[0] + L[j] + L[k];
  for (const a of L[0] + A) for (const b of A) for (const c of A) if (free(a + b + c)) return a + b + c;
  return null;
}
/* A new job's world. id: a club of a pyramid (its chain the one under its own division, down to a floor); or made: a club of your own
   ({ name, id, row }: its name, the code asked for and its five abilities), which starts at the bottom of its union's pyramid in place of
   that floor's weakest club, under a code of its own (clubCode: the one asked for if no side has it, else one made from the name).
   null for a club in no pyramid or in another union's (a French coach never starts in Kent), or whose floor is too small to start in. p is
   the chain's pyramid (a union's own, South Africa's universities for South Africa too, or England's). */
function clubWorldNew({ union = 'ENG', county = null, id = null, made = null, seed = 1, kids = false, cat = 'men', floor:at = null } = {}) {
  const W = clubWorld();
  let floor, mine = id;
  if (made && typeof made === 'object') {
    // the floor picked on the start screen (Club 2: its league stepper) when it is a start of the union's own pyramid, else the county's
    floor = at && clubStartOk(at) && clubPyramidOk(union, clubDiv(at).p) ? at : clubFloorFor({ union, county });
    mine = clubCode(made.name, made.id);
  } else {
    const home = W.of.get(id);
    if (!home || !clubPyramidOk(union, clubDiv(home).p)) return null;   // a union's coach starts in its own pyramid (the owner), never another's
    floor = clubFloorOf(home, county || CLUB_COUNTY[id] || null);
  }
  if (!floor || !clubStartOk(floor)) return null;   // never a league too small to start in (a club of Counties 1 Hertfordshire's five)
  const keys = clubChainKeys(floor);
  const chain = keys.map(k => ({ k, ids:clubDiv(k).ids.slice() }));
  if (made && typeof made === 'object') {
    if (!mine) return null;
    const row = {}; for (const [k] of ABILITIES) row[k] = clamp(+made.row?.[k] || 1, 1, 5);
    const ids = chain[0].ids, out = ids.slice().sort((a, b) => rateOf(W.byId.get(a)) - rateOf(W.byId.get(b)) || (a < b ? -1 : 1))[0];
    ids[ids.indexOf(out)] = mine;
    ids.sort();   // as every division is kept (and read back), so year 1's fixtures are the same before and after a reload
    made = { id:mine, name:clubMadeName(made.name, mine), row, ...clubMadeKit(made) };
  } else made = null;
  return { union, p:clubDiv(floor).p, cat:cat === 'women' ? 'women' : 'men', kids:!!kids, seed:seed >>> 0, year:1, id:mine, made, chain, drift:{}, mine:{}, history:[], eg:2 };
}
const clubMadeName = (name, id) => String(name || '').replace(/\s+/g, ' ').trim().slice(0, 24) || id;   // as cleanSide keeps a side's name
/* A club of your own's colours (Club 2: Create Your Own Club's pieces, Create Team's): its shirt, trim and design, as kitClean keeps a team's. */
function clubMadeKit(m) {
  const hex = v => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : null);
  const out = { kit:hex(m && m.kit) || '#2050b0', trim:hex(m && m.trim) || '#f2efe6' };
  return typeof kitClean === 'function' ? kitClean(m || {}, out) : { ...out, hoops:false };
}
/* ---------- strength ---------- */
const clubBaseRow = (job, id) => (job.made && job.made.id === id ? job.made.row : clubBaseOf(clubWorld(), id)) || {};
function clubRowOf(job, id) {
  const base = clubBaseRow(job, id), v = job.drift && job.drift[id], out = { id };
  ABILITIES.forEach(([k], i) => { out[k] = clamp(abilityOf(base, k) + (Array.isArray(v) ? +v[i] || 0 : (+v || 0)/ABILITIES.length), 1, 5); });
  return out;
}
/* The drift that turns a club's own row into the row driftRow gave: one number (its total) while the five have moved alike, the five apart
   once one of them has stopped at 1 or 5. One number for those too would share out the part that stopped, and the row read back would not
   be the one the drift gave. Kept as a save reads it back, so a reload never changes a table. */
function clubDriftOf(base, to) {
  const n = ABILITIES.length, five = ABILITIES.map(([k]) => to[k] - abilityOf(base, k));
  const cut = (v, m) => Math.round(clamp(v, -m, m)*1000)/1000 || 0;
  return five.every(v => Math.abs(v - five[0]) < 1e-3) ? cut(five.reduce((a, v) => a + v, 0), CLUB.drift) : five.map(v => cut(v, CLUB.drift/n));
}
const clubIdHash = id => { let h = 0x811C9DC5; for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0; return h; };
/* A rival's academy, 0 to 2 (a quarter 0, half 1, a quarter 2): its own youth, from the job's seed and its code, never saved. */
const clubAcademy = (job, id) => { const x = (clubSeedFor(job.seed, 0, 11, clubIdHash(id), 0) >>> 8)/16777216; return x < 0.25 ? 0 : x < 0.75 ? 1 : 2; };
/* ---------- fixtures ---------- */
/* A seed for each fixture: the job's, the year, the division's place in the chain, the round and the fixture, mixed (hcSeedFor's way). */
function clubSeedFor(seed, year, i, round, f) {
  let h = ((seed >>> 0) ^ 0x7F4A7C15) >>> 0;
  for (const v of [year | 0, (i | 0) + 3, (round | 0) + 1, (f | 0) + 1]) { h = Math.imul(h ^ v, 0x85EBCA6B) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35) >>> 0; h ^= h >>> 16; }
  return h >>> 0;
}
/* Berger's table for n clubs (indexes): rounds of [home, away], every club once a round (a bye for an odd n), each pair once; single
   gives that, the home games within one of half; otherwise the second half is the first's mirror, each pair once at home and once away. */
function clubRounds(n, single = false) {
  const m = n % 2 ? n + 1 : n, half = [];
  for (let r = 0; r < m - 1; r++) {
    const pr = [];
    for (let i = 0; i < m/2; i++) {
      const a = (r + i) % (m - 1), b = i === 0 ? m - 1 : (m - 1 - i + r) % (m - 1);
      if (a >= n || b >= n) continue;   // the bye
      const home = i === 0 ? (r % 2 ? b : a) : (i % 2 ? a : b);
      pr.push(home === a ? [a, b] : [b, a]);
    }
    half.push(pr);
  }
  return single ? half : half.concat(half.map(rd => rd.map(([h, a]) => [a, h])));
}
/* A division's fixtures this season, by club code: its order shuffled by the job's seed, the year and the division. */
function clubFixtures(job, i) {
  const c = job.chain[i];
  if (!c) return [];
  const R = driftRng(clubSeedFor(job.seed, job.year, i, 99, 0)), ids = c.ids.slice();
  for (let j = ids.length - 1; j > 0; j--) { const x = Math.floor(R()*(j + 1)); [ids[j], ids[x]] = [ids[x], ids[j]]; }
  return clubRounds(ids.length, job.kids).map(rd => rd.map(([h, a]) => [ids[h], ids[a]]));
}
const clubYour = job => job.chain.findIndex(c => c.ids.includes(job.id));
/* fn with every draw the game makes (rnd) from the seed's own stream, then rnd as it was (the Skills Duel's pattern, as Head Coach's). */
function clubSeeded(seed, fn) {
  const was = rnd;
  rnd = driftRng(seed);
  try { return fn(); } finally { rnd = was; }
}
/* A fixture's result: yours as recorded (job.mine, your division only), else its own seeded simMatch on the clubs' rows. */
function clubResult(job, i, r, f, fx = clubFixtures(job, i)) {
  const [h, a] = fx[r][f];
  if (i === clubYour(job) && (h === job.id || a === job.id) && job.mine && job.mine[r]) return { h, a, ...job.mine[r] };
  const H = clubRowOf(job, h), A = clubRowOf(job, a);
  const m = clubSeeded(clubSeedFor(job.seed, job.year, i, r, f), () => simMatch({ teams:[H, A] }, 0, 1, 1, 1, job.eg === 2 ? hcmUp : job.eg ? hcmUp1 : null));
  return { h, a, hs:m.hs, as:m.as, ht:m.ht, at:m.at };
}
/* Record your own result for a round (Club 2's Play, Watch or Instant): { hs, as, ht, at } as the fixture stands, home first. */
function clubRecord(job, r, res) {
  const i = clubYour(job), fx = clubFixtures(job, i);
  if (!fx[r] || !fx[r].some(p => p.includes(job.id))) return false;
  const n = v => clamp(Math.round(+v || 0), 0, 999);
  job.mine = { ...(job.mine || {}), [r]:{ hs:n(res.hs), as:n(res.as), ht:n(res.ht), at:n(res.at) } };
  return true;
}
/* The table after `upTo` rounds (all of them unless given). */
function clubTable(job, i, upTo) {
  const c = job.chain[i];
  if (!c) return [];
  const fx = clubFixtures(job, i), rows = new Map(c.ids.map(id => [id, { id, P:0, W:0, D:0, L:0, PF:0, PA:0, TF:0, BP:0, Pts:0 }]));
  const last = upTo == null ? fx.length : clamp(upTo | 0, 0, fx.length);
  for (let r = 0; r < last; r++) fx[r].forEach((p, f) => {
    const m = clubResult(job, i, r, f, fx), H = rows.get(m.h), A = rows.get(m.a);
    H.P++; A.P++; H.PF += m.hs; H.PA += m.as; A.PF += m.as; A.PA += m.hs; H.TF += m.ht; A.TF += m.at;
    if (m.hs > m.as) { H.W++; A.L++; H.Pts += 4; if (m.hs - m.as <= 7) A.BP++; }
    else if (m.hs < m.as) { A.W++; H.L++; A.Pts += 4; if (m.as - m.hs <= 7) H.BP++; }
    else { H.D++; A.D++; H.Pts += 2; A.Pts += 2; }
    if (m.ht >= 4) H.BP++;
    if (m.at >= 4) A.BP++;
  });
  const out = [...rows.values()];
  for (const r of out) { r.Pts += r.BP; r.PD = r.PF - r.PA; }
  return out.sort((a, b) => b.Pts - a.Pts || b.PD - a.PD || b.TF - a.TF || (a.id < b.id ? -1 : 1));
}
/* ---------- the close season ---------- */
/* The floor's replacements: the floors under the floor's parent (its own included), less every club in the chain, best row first. When
   they have none to spare, the floors under the grandparent, and so on up: Counties 1 Surrey/Sussex takes Hampshire's first, then the
   rest of Regional 1 South Central's, never a club from the far end of the country while a nearer one is left. Clubs of the chain's own
   higher leagues that fell out of the floor are in it too. */
const clubFloorsUnder = k => { const d = clubDiv(k); return !d ? [] : d.kids.length ? d.kids.flatMap(clubFloorsUnder) : [d]; };
function clubPool(job) {
  const floor = clubDiv(job.chain[0].k), inChain = new Set(job.chain.flatMap(c => c.ids));
  let pool = [];
  for (let a = floor.up ? clubDiv(floor.up) : floor; a && !pool.length; a = a.up ? clubDiv(a.up) : null)
    pool = [...new Set(clubFloorsUnder(a.k).flatMap(d => d.ids).filter(id => !inChain.has(id)))];
  // and every club of the chain's own leagues that has dropped out of the floor (a Premiership club that sank all the way): never lost to
  // the world, it drifts with the floor's spare clubs and comes back when it is among the best of them
  pool = [...new Set([...pool, ...job.chain.flatMap(c => clubDiv(c.k).ids).filter(id => !inChain.has(id))])];
  const rate = new Map(pool.map(id => [id, rateOf(clubRowOf(job, id))]));
  return pool.sort((a, b) => rate.get(b) - rate.get(a) || (a < b ? -1 : 1));
}
function clubSeasonEnd(job) {
  const n = job.chain.length, tables = job.chain.map((c, i) => clubTable(job, i));
  const you = clubYour(job), youPlace = you >= 0 ? tables[you].findIndex(r => r.id === job.id) + 1 : 0;
  const next = job.chain.map(c => c.ids.slice()), up = job.chain.map(() => []), down = job.chain.map(() => []);
  for (let i = 0; i < n - 1; i++) {
    const rise = tables[i].slice(0, CLUB.up).map(r => r.id), fall = tables[i + 1].slice(-CLUB.down).map(r => r.id);
    up[i] = rise; down[i + 1] = fall;
  }
  for (let i = 0; i < n; i++) next[i] = next[i].filter(id => !up[i].includes(id) && !down[i].includes(id)).concat(i > 0 ? up[i - 1] : [], i < n - 1 ? down[i + 1] : []);
  // the floor: its bottom two out (never you), the best spare floor clubs in
  const pool = clubPool(job), out = tables[0].slice(-CLUB.down).map(r => r.id).filter(id => id !== job.id && !up[0].includes(id)), inn = pool.slice(0, out.length);
  next[0] = next[0].filter(id => !out.slice(0, inn.length).includes(id)).concat(inn);
  const left = out.slice(0, inn.length);
  // the history line, before the year moves on
  const move = you < 0 ? 0 : up[you].includes(job.id) ? 1 : down[you].includes(job.id) ? -1 : 0;
  const line = { year:job.year, k:job.chain[Math.max(0, you)].k, i:you, place:youPlace, n:you >= 0 ? job.chain[you].ids.length : 0, move };
  // drift: every club in play next season, and the spare floor clubs, towards next year's level; never yours
  const drift = {}, keep = new Set([...next.flat(), ...pool.filter(id => !inn.includes(id)), ...left]);
  for (const id of keep) {
    if (id === job.id) continue;
    const at = next.findIndex(ids => ids.includes(id)), k = job.chain[Math.max(0, at)].k, now = clubRowOf(job, id);
    const to = driftRow(now, { norm:clubNorm(k), academy:clubAcademy(job, id), seed:clubSeedFor(job.seed, job.year, 50, clubIdHash(id), 0) });
    const d = clubDriftOf(clubBaseRow(job, id), to);
    if (d) drift[id] = d;
  }
  const result = { year:job.year, tables, up, down, out:left, in:inn, you:line };
  job.chain = job.chain.map((c, i) => ({ k:c.k, ids:next[i].sort() }));
  job.drift = drift;
  job.history = [...(job.history || []), line].slice(-CLUB.history);
  job.year++;
  job.mine = {};
  return result;
}
/* The world as a save reads back: anything broken gives null (a chain that is not a whole one from a start floor to the top, a division
   out of size, a club in it twice), a stray field goes, a division's ids are kept only as clubs it can play. */
function clubWorldClean(w) {
  if (!w || typeof w !== 'object' || Array.isArray(w) || !Array.isArray(w.chain) || !w.chain.length) return null;
  const W = clubWorld(), id = typeof w.id === 'string' && /^[A-Z]{3}$/.test(w.id) ? w.id : null;   // a code as create gives it, never cut
  // a club of your own: yours, or (Club 2) one you were sacked from, still playing in the chain under its own code
  const mid = w.made && typeof w.made === 'object' && typeof w.made.id === 'string' && /^[A-Z]{3}$/.test(w.made.id) && !W.byId.has(w.made.id) ? w.made.id : null;
  const made = mid && (mid === id || w.chain.some(c => c && Array.isArray(c.ids) && c.ids.includes(mid)))
    ? { id:mid, name:clubMadeName(w.made.name, mid), row:Object.fromEntries(ABILITIES.map(([k]) => [k, clamp(+w.made.row?.[k] || 1, 1, 5)])), ...clubMadeKit(w.made) } : null;
  // the whole chain from a floor a job can start in to the top, each division CLUB.min to CLUB.max clubs (never fewer than the 2 up and 2
  // down it trades, or a club would rise and fall at once and the sizes drift)
  const keys = w.chain[0] && typeof w.chain[0].k === 'string' && clubStartOk(w.chain[0].k) ? clubChainKeys(w.chain[0].k) : [];
  if (keys.length !== w.chain.length || w.chain.some((c, i) => !c || c.k !== keys[i])) return null;
  const seen = new Set(), chain = [];
  for (const c of w.chain) {
    const d = W.divs.get(c.k);
    if (!Array.isArray(c.ids)) return null;
    const ids = c.ids.filter(x => typeof x === 'string' && (W.byId.has(x) || (made && x === made.id)));
    if (ids.length < CLUB.min || ids.length > CLUB.max) return null;
    for (const x of ids) { if (seen.has(x)) return null; seen.add(x); }   // a club twice, here or in another division, would play itself
    chain.push({ k:d.k, ids:ids.sort() });
  }
  if (!id || !seen.has(id)) return null;
  const drift = {};
  for (const [k, v] of Object.entries(w.drift || {})) if (seen.has(k) || W.byId.has(k)) {
    const five = Array.isArray(v), m = five ? CLUB.drift/ABILITIES.length : CLUB.drift, x = (five ? v : [v]).map(Number);
    if (x.every(Number.isFinite) && (!five || x.length === ABILITIES.length)) { const c = x.map(n => clamp(n, -m, m)); drift[k] = five ? c : c[0]; }
  }
  const mine = {};
  for (const [r, v] of Object.entries(w.mine || {})) if (/^\d+$/.test(r) && v && typeof v === 'object') mine[r] = Object.fromEntries(['hs', 'as', 'ht', 'at'].map(k => [k, clamp(Math.round(+v[k] || 0), 0, 999)]));
  const history = (Array.isArray(w.history) ? w.history : []).filter(h => h && typeof h === 'object').slice(-CLUB.history)
    .map(h => ({ year:Math.max(1, h.year | 0), k:W.divs.has(h.k) ? h.k : chain[0].k, i:h.i | 0, place:Math.max(0, h.place | 0), n:Math.max(0, h.n | 0), move:clamp(h.move | 0, -1, 1) }));
  const union = typeof w.union === 'string' ? w.union.slice(0, 3) : 'ENG';
  return { union, p:clubDiv(chain[0].k).p, cat:w.cat === 'women' ? 'women' : 'men', kids:!!w.kids, seed:(+w.seed >>> 0), year:clamp(w.year | 0, 1, 999), id, made, chain, drift, mine, history, ...(w.eg === 1 || w.eg === 2 ? { eg:w.eg } : null) };
}

/* =========================================================
   Head Coach (Stage 1): you run a national side over a four-year cycle by picking its players, and nothing else (the owner, 2026-12-20:
   "Start with international only. Slightly different approach with squad management rather than financial transfer", then "Yes, build
   it"). No money anywhere: no fees, wages or transfers. The men and what changes them are in src/coach-squad.js, their names in
   src/coach-names.js. The state is `headCoach` (persistence.js), saved as the save's own field `coach` and cleaned by cleanCoach.

   The rules, all of them here:
   - The job: one nation of Men or Women (no Minis), any side in natPlays (Men's twelve and Tonga and Samoa; Women's twelve). A coach is not
     bound by residence: the default is the union's own side where the category has it (as careerOwnSide), else England.
   - A year (hc.year, from 1) has two windows (hcCalendar): the Championship every year (hc.win 'champ': the nation's six in natGroup, five
     rounds, the championship's table, bonus points and honours, src/championship.js), then three Summer Tests in years 1 to 3 ('summer':
     single Tests against three sides from natPlays outside the six, home, away, home, weakest first), or in year 4 the World Cup ('world':
     cupNew('world'), 12 sides, pools of three, then the knockouts, src/cups.js). Then the cycle again. Tonga or Samoa take the World Cup's
     twelfth place, so Japan is left out on Men (cupNew's rule for a side not on the list: a known, written choice).
     cupNew('tour') is not reused: a non-host there is the Home Nations composite, not your side.
   - Each window runs in stages (hc.stage): 'squad' (Squad Day: the 12 already picked, Pick For Me, change them or Announce Squad),
     'tests' (each Test: the team sheet, then Play or Sim), 'done' (the window's last screen: the table or the cup's end), then hcAdvance
     to the next window's Squad Day, or 'close' (the close season: everyone a year older, retirements and the academy, one screen), then
     hcNewYear to Start Year N.
   - A Test: the seven, a captain and a goal kicker from the 12 (hc.sheet, or Pick For Me's when none is set, with the captain and the
     kicker you last picked yourself kept while they are in its seven: hc.pref, until Pick For Me is pressed). Play starts the match with
     the side's five abilities set at kick-off to the seven's blend (hcBlend, coach-squad.js), the whole match as Whole Team plays now; Sim
     plays it by simMatch on the same blend. The engine reads the blend as any side's abilities, so nothing else changes in it. In a played
     Test (M.hc) only: the kicker you pick takes your goal kicks at his own Kicking (careerKicker, careerGoalNat), the star traits go to the
     named men (hcStarsOf, traitsArm), each man's tries, tackles and goals are counted for his form (pressCredit), and the scorebug's names
     are your men's (squadName). Every such hook reads M.hc, which only a Head Coach Test sets.
   - The blend is rebuilt at every kick-off from the squad and never saved: the season and cup copies keep the nation's own side (cleanSide
     rounds to whole pips), and the save keeps the men.
   - After a Test: caps, starts, form, fitness and knocks (coach-squad.js), and at most two news lines (a first cap, a knock, a 25th or 50th
     cap, a man in form). On Kids there are no knocks and nobody is Spent; a simmed Test never moves the Kids rating (kidsAdapt is a played
     match's only). The news never names a dropped player. Kids is Pick For Me from the moment it is on (hcKids: a knock or a Spent man
     from a grown-up's Test, and a 12 or a sheet picked by hand, are put right as the job's screens open and before a Test).
   - A World Cup knockout simmed level is settled as the cups engine settles it (cupDecide: on tries, then the toss), and the Test counts
     as won or lost by that (form, the record, the card's Through or Out).
   - Success: each window has a soft target from where the nation stands (hcTargetFor: by rating in its six, against the three Summer
     opponents, in the World Cup's twelve), and the press says whether it was met. No sacking in Stage 1.
   - Honours: the existing kinds, 'league' for the Championship, 'triple' and 'world', with the Locker's existing events (champ, triple,
     world: cupRecord tells the World Cup's). No new medals in Stage 1.
   - The store: Head Coach is the Full Game's ('coach', src/store.js), year 1's Championship free on every tier (storeCoachFree); the job is
     then saved but locked, as Career is.
   ========================================================= */
const HC_WINDOWS = { champ:K_('Championship'), summer:K_('Summer Tests'), world:K_('World Cup') };
const HC_STAGES = ['squad', 'tests', 'done', 'close'];
const HC_EVERY = 4;                                    // a World Cup every fourth year (4, 8, 12), in place of the Summer Tests
const HC_SUMMER = { tests:3, fixtures:[[0, 1], [2, 0], [0, 3]] };   // home, away, home: teams[0] is your side, 1 to 3 the opponents weakest first
const HC_KINDS = ['league', 'triple', 'world'];       // a trophy's kind (career.js's names), in the cabinet's order
const HC_HISTORY = 40, HC_TROPHIES = 60, HC_NEWS = 2;
/* The soft targets. A Championship's by the nation's rating among its six; the Summer Tests' a number of wins (TN_); the World Cup's by
   its rating among the twelve. */
const HC_TARGET = {
  win:K_('Win the Championship'), two:K_('Finish in the top two'), three:K_('Finish in the top three'), four:K_('Finish in the top four'),
  spoon:K_('Avoid the Wooden Spoon'), final:K_('Reach the Final'), semi:K_('Reach the Semi-Finals'), quarter:K_('Reach the Quarter-Finals'),
  pool:K_('Win a pool match'),
};
const HC_PLACE = { win:1, two:2, three:3, four:4, spoon:5 }, HC_REACH = { pool:0, quarter:3, semi:4, final:5 };   // the place a target needs; the World Cup round (cupStage's k)
const HC_NEWS_LINES = { debut:K_('First cap for {0}'), caps:K_('{0} reaches {1} caps'), knock:K_('{0} takes a knock and misses the next Test'),
  form:K_('{0} is in form'), met:K_('Target met: {0}'), missed:K_('Target missed: {0}') };
let hcLast = null;                                     // the last Test's card, for the result screen: never saved (as careerLast)
const hcLocker = id => { if (typeof lockerEvent === 'function') lockerEvent(id); };

/* ---------- the job ---------- */
const hcCat = hc => (hc && hc.cat === 'women' ? 'women' : 'men');
const hcNations = cat => natPlays(cat === 'women' ? 'women' : 'men').filter(t => !t.legend);   // Men's twelve and the sides beyond it, or Women's twelve
const hcNationOf = (id, cat) => hcNations(cat).find(t => t.id === id) || null;
const hcNation = hc => (hc ? hcNationOf(hc.nat, hcCat(hc)) : null);   // the side as the game rates it now (the iPhone build's too)
const hcDefaultNation = cat => hcNationOf(typeof unionId === 'string' ? unionId : 'ENG', cat) || hcNationOf('ENG', cat);
const hcCalendar = year => ['champ', year % HC_EVERY === 0 ? 'world' : 'summer'];
const hcSide = (t, cat) => catSide(cleanSide(t), cat);   // a side for the window's copy: whole pips, named for its category
const hcMan = (hc, id) => (hc && Array.isArray(hc.pool) ? hc.pool.find(m => m.id === id) || null : null);
const hcSquadMen = hc => (hc && Array.isArray(hc.squad) ? hc.squad.map(id => hcMan(hc, id)).filter(Boolean) : []);
const hcOpen = () => typeof storeHas !== 'function' || storeHas('coach') || (typeof storeCoachFree === 'function' && storeCoachFree());   // the Full Game's, or year 1's Championship
const hcLocked = () => typeof storeLive === 'function' && storeLive() && !hcOpen();
/* A new job (not yet saved): o = { nat, cat, seed }. The pool is made from the seed; its first window opens at Squad Day. */
function hcNew(o) {
  const cat = o && o.cat === 'women' ? 'women' : 'men';
  const nat = hcNationOf(o && o.nat, cat) || hcDefaultNation(cat);
  if (!nat) return null;
  const seed = o && Number.isInteger(o.seed) ? o.seed >>> 0 : Math.floor(rnd()*4294967296) >>> 0;
  const { men, nid } = hcPoolNew(nat, seed);
  const hc = { cat, nat:nat.id, seed, year:1, win:'champ', stage:'squad', pool:men, nid, squad:null, sheet:null, pref:{ c:null, k:null }, season:null, tests:null, cup:null,
    target:null, history:[], trophies:[], totals:{ tests:0, won:0, drawn:0, lost:0, debuts:0 }, report:null };
  hcOpenWindow(hc);
  return hc;
}
function hcStart(o) {                                  // Start on the new job's screen
  if (practice) return null;
  const hc = hcNew(o); if (!hc) return null;
  headCoach = hc; hcLast = null;
  save();
  return hc;
}
function hcEnd() { if (practice) return; headCoach = null; hcLast = null; save(); }   // a new job, or Start Fresh

/* ---------- a window ---------- */
function hcChampNew(hc, me) {                          // the nation's six as a season: the weakest first and the strongest last, as newChamp
  const cat = hcCat(hc), five = natGroup(hc.nat, cat).filter(t => t.id !== hc.nat && !t.legend).map(t => hcSide(t, cat)).slice(0, 5);
  if (five.length < 5) return null;
  const ranked = five.map((t, i) => ({ i:i + 1, r:rateOf(t) })).sort((a, b) => a.r - b.r || a.i - b.i);
  const order = [0, ranked[4].i, ranked[3].i, ranked[2].i, ranked[1].i, ranked[0].i];
  return { user:0, teams:[me, ...five], round:0, fixtures:roundRobin(order), results:[], id:'coach-' + Date.now().toString(36) + '-' + hc.year.toString(36) };
}
function hcTestsNew(hc, me) {                          // three sides from beyond the six, drawn now, weakest first
  const cat = hcCat(hc), six = new Set(natGroup(hc.nat, cat).map(t => t.id));
  const three = shuffle(hcNations(cat).filter(t => !six.has(t.id) && t.id !== hc.nat)).slice(0, HC_SUMMER.tests).map(t => hcSide(t, cat))
    .sort((a, b) => rateOf(a) - rateOf(b));
  if (three.length < HC_SUMMER.tests) return null;
  return { teams:[me, ...three], fixtures:HC_SUMMER.fixtures.map(p => p.slice()), results:[], round:0 };
}
/* Into a window: its fixtures drawn now, once, and saved; every man fresh; the 12 picked (Pick For Me); its target set; Squad Day. */
function hcOpenWindow(hc) {
  const nat = hcNation(hc), me = hcSide(nat, hcCat(hc)), K = careerCups();
  hc.season = hc.tests = hc.cup = null; hc.sheet = null; hc.report = null;
  hcRest(hc.pool);
  if (hc.win === 'champ') hc.season = hcChampNew(hc, me);
  else if (hc.win === 'world') hc.cup = K ? K.cupNew('world', { user:me, cat:hcCat(hc), year:hc.year }) : null;
  if (hc.win === 'world' && !hc.cup) hc.win = 'summer';   // a build without the cups: the Summer Tests instead
  if (hc.win === 'summer') hc.tests = hcTestsNew(hc, me);
  hc.squad = hcPickSquad(hc.pool).map(m => m.id);
  hc.target = hcTargetFor(hc);
  hc.stage = 'squad';
}
/* The next Test: { kind, teams, home, away, user, opp, round, label, ko }, or null (no Test to come in this window, or not in one). Reads
   the window, draws nothing. */
function hcAhead(hc) {
  if (!hc || (hc.stage !== 'squad' && hc.stage !== 'tests')) return null;
  let f = null;
  if (hc.season) {
    const c = hc.season;
    if (c.round < 5) { const { pair } = userFixture(c); f = { kind:'champ', teams:c.teams, home:pair[0], away:pair[1], user:c.user, round:c.round, label:T_('Round {0} of 5', c.round + 1), ko:false }; }
  } else if (hc.tests) {
    const t = hc.tests;
    if (t.round < t.fixtures.length) { const p = t.fixtures[t.round]; f = { kind:'summer', teams:t.teams, home:p[0], away:p[1], user:0, round:t.round, label:T_('Test {0} of {1}', t.round + 1, HC_SUMMER.tests), ko:false }; }
  } else if (hc.cup) {
    const K = careerCups(), x = K ? K.cupFixture(hc.cup) : null;
    if (x) f = { kind:'world', teams:hc.cup.teams, home:x.home, away:x.away, user:careerCupUser(hc.cup), round:x.round, label:typeof cupSay === 'function' ? cupSay(x.label) : T_(x.label), ko:!!x.ko };
  }
  if (f) f.opp = f.home === f.user ? f.away : f.home;
  return f;
}

/* ---------- Kids ---------- */
/* Kids is Pick For Me, no knocks and nobody Spent from the moment it is switched on, not from the next Test (the review, 2026-12-20): every
   knock served, nobody past Tired, a sheet picked by hand dropped and, on Squad Day, the 12 Pick For Me's. True when anything changed. */
const hcKidsOn = () => typeof kidsLevel === 'function' && !!kidsLevel();
function hcKids(hc) {
  hc = hc || headCoach;
  if (!hc || !hcKidsOn() || !Array.isArray(hc.pool)) return false;
  let moved = false;
  for (const m of hc.pool) { if (m.knock) { m.knock = false; moved = true; } if (m.fit > 1) { m.fit = 1; moved = true; } }
  if (hc.sheet) { hc.sheet = null; moved = true; }
  if (hc.stage === 'squad') { const pick = hcSquadPick(hc); if (!hc.squad || pick.join() !== hc.squad.join()) { hc.squad = pick; moved = true; } }
  return moved;
}

/* ---------- Squad Day ---------- */
function hcSquadOk(hc, ids) {
  return Array.isArray(ids) && ids.length === HC.squad && new Set(ids).size === HC.squad && ids.every(id => !!hcMan(hc, id));
}
function hcSquadSet(ids) {                             // the 12 changed on Squad Day
  const hc = headCoach;
  if (practice || !hc || hc.stage !== 'squad' || !hcSquadOk(hc, ids)) return false;
  hc.squad = ids.slice(); hc.sheet = null;
  save();
  return true;
}
const hcSquadPick = hc => hcPickSquad(hc.pool).map(m => m.id);   // Pick For Me's 12
function hcAnnounce(ids) {                             // Announce Squad: the 12 (as given, or as they are), and on to the Tests
  const hc = headCoach;
  if (practice || !hc || hc.stage !== 'squad' || !hcOpen()) return false;
  if (ids != null && !hcSquadOk(hc, ids)) return false;
  if (ids && !hcKidsOn()) hc.squad = ids.slice();
  hcKids(hc);
  if (!hcSquadOk(hc, hc.squad)) hc.squad = hcSquadPick(hc);
  hc.stage = hcAhead(hc) ? 'tests' : 'done';
  hc.sheet = null;
  save();
  return true;
}

/* ---------- the team sheet ---------- */
/* A sheet: { xi:[seven ids, shirts 1 to 7], c, k } from the 12, nobody knocked, the captain and the kicker among the seven. */
function hcSheetOk(hc, s) {
  if (!s || typeof s !== 'object' || !Array.isArray(s.xi) || s.xi.length !== HC.xi || new Set(s.xi).size !== HC.xi) return false;
  const squad = new Set(hc.squad || []);
  return s.xi.every(id => squad.has(id) && hcFree(hcMan(hc, id)) || (squad.has(id) && hcFreeCount(hc) < HC.xi)) && s.xi.includes(s.c) && s.xi.includes(s.k);
}
const hcFreeCount = hc => hcSquadMen(hc).filter(hcFree).length;
function hcPickForMe(hc) {                             // the seven, captain and kicker Pick For Me makes from the 12
  const men = hcSquadMen(hc), xi = hcPickSeven(men);
  for (let s = 1; s <= HC.xi; s++) if (!xi[s - 1]) xi[s - 1] = men.filter(m => !xi.includes(m)).sort((a, b) => hcRating(b, s) - hcRating(a, s))[0] || null;   // more knocked than the 12 can cover: one plays on
  const ids = xi.map(m => m && m.id);
  return { xi:ids, c:(hcPickCaptain(xi) || {}).id, k:(hcPickKicker(xi) || {}).id };
}
/* The sheet for the next Test: the one set, else Pick For Me's with the captain and kicker you last picked yourself where they are in its
   seven (hc.pref: a choice made once stays for every Test, the review, 2026-12-20). On Kids, Pick For Me's alone. */
function hcSheet(hc) {
  hc = hc || headCoach;
  if (!hc) return null;
  const kids = hcKidsOn();
  if (!kids && hc.sheet && hcSheetOk(hc, hc.sheet)) return { xi:hc.sheet.xi.slice(), c:hc.sheet.c, k:hc.sheet.k };
  const s = hcPickForMe(hc), p = hc.pref;
  if (!kids && p) { if (s.xi.includes(p.c)) s.c = p.c; if (s.xi.includes(p.k)) s.k = p.k; }
  return s;
}
/* Pick For Me on the team sheet: its seven, captain and kicker, and your own picks of captain and kicker forgotten. */
function hcAuto() {
  const hc = headCoach;
  if (practice || !hc || hc.stage !== 'tests') return false;
  hc.pref = { c:null, k:null };
  return hcSheetSet(hcPickForMe(hc));
}
function hcSheetMen(hc, s) { return { xi:s.xi.map(id => hcMan(hc, id)), c:hcMan(hc, s.c), k:hcMan(hc, s.k) }; }
function hcSheetSet(s) {
  const hc = headCoach;
  if (practice || !hc || hc.stage !== 'tests' || !hcSheetOk(hc, s)) return false;
  hc.sheet = { xi:s.xi.slice(), c:s.c, k:s.k };
  save();
  return true;
}
/* Man id into shirt (1 to 7): swapped with the shirt he had, else in for the man there. A captain or kicker left out is replaced by Pick
   For Me's choice among the new seven. */
function hcSwap(shirt, id) {
  const hc = headCoach, s = hc && hcSheet(hc);
  if (!s || hc.stage !== 'tests' || !Number.isInteger(shirt) || shirt < 1 || shirt > HC.xi || !(hc.squad || []).includes(id) || !hcFree(hcMan(hc, id))) return false;
  const at = s.xi.indexOf(id), was = s.xi[shirt - 1];
  s.xi[shirt - 1] = id; if (at >= 0) s.xi[at] = was;
  const men = s.xi.map(x => hcMan(hc, x));
  if (!s.xi.includes(s.c)) s.c = hcPickCaptain(men).id;
  if (!s.xi.includes(s.k)) s.k = hcPickKicker(men).id;
  return hcSheetSet(s);
}
function hcCaptainSet(id) { const hc = headCoach, s = hc && hcSheet(hc); if (!s || !s.xi.includes(id)) return false; s.c = id; if (!hcSheetSet(s)) return false; hc.pref = { ...(hc.pref || {}), c:id }; save(); return true; }
function hcKickerSet(id) { const hc = headCoach, s = hc && hcSheet(hc); if (!s || !s.xi.includes(id)) return false; s.k = id; if (!hcSheetSet(s)) return false; hc.pref = { ...(hc.pref || {}), k:id }; save(); return true; }
/* The two or three men a shirt can have from the 12, best first, with their rating there: the shirt picker. */
function hcShirtOptions(shirt, hc = headCoach) { return hc ? hcShirtMen(hcSquadMen(hc), shirt).map(m => ({ id:m.id, rating:hcRating(m, shirt) })) : []; }
/* The squad's mood, -1 to 1: its form, the captain's counted twice. */
function hcMood(hc, s) {
  const men = hcSquadMen(hc), c = s ? hcMan(hc, s.c) : null;
  return men.length ? (men.reduce((a, m) => a + m.form, 0) + (c ? c.form : 0))/(men.length + (c ? 1 : 0)) : 0;
}
function hcBlend(hc, s) { hc = hc || headCoach; s = s || hcSheet(hc); const men = hcSheetMen(hc, s); return hcBlendOf(men.xi, men.c, hcMood(hc, s)); }
/* Your side for this Test: the window's copy (its name, kit and code) with the seven's abilities. hc marks it, so this week's real Form
   (realSide, src/results.js) never moves a squad of made-up men. */
const hcSideFor = (hc, f, s) => ({ ...f.teams[f.user], ...hcBlend(hc, s), hc:true });
/* The side as the seven you have picked would play now, for the hub's Overall (the nation's own row was shown until Head Coach v2): the
   next Test's sheet while there is a 12, else Pick For Me's seven from the whole pool with its captain, the squad's mood level. */
function hcSevenSide(hc) {
  const me = hcNation(hc); if (!me) return null;
  const side = catSide(me, hcCat(hc));
  if (hc.squad && hcSquadOk(hc, hc.squad)) return { ...side, ...hcBlend(hc, hcSheet(hc)), hc:true };
  const xi = hcPickSeven(hc.pool);
  return { ...side, ...hcBlendOf(xi, hcPickCaptain(xi), 0), hc:true };
}

/* ---------- a Test ---------- */
function hcPlay() {                                    // Play on the team sheet
  const hc = headCoach, f = hcAhead(hc);
  if (practice || !f || hc.stage !== 'tests' || !hcOpen()) return false;
  hcKids(hc);
  const s = hcSheet(hc);
  if (startMatch(hcSideFor(hc, f, s), f.teams[f.opp], false, f.kind === 'world' ? { cup:'world', cupKO:f.ko } : undefined) === false) return false;
  hcArm(hc, s, f);
  return true;
}
/* Straight after startMatch: this match is a Head Coach Test. The kicker and his own Kicking, the named men's stars, a fresh count of
   each man's deeds, and the home's Continue on the one played last. */
function hcArm(hc, s, f) {
  if (!M || !hc) return;
  const men = hcSheetMen(hc, s), kn = s.xi.indexOf(s.k) + 1;
  M.hc = { ids:s.xi.slice(), c:s.c, k:s.k, kind:f.kind, round:f.round, names:men.xi.map(hcName), stars:hcStarsOf(men.xi), done:false };
  M.hc.kickerP = M.players.find(p => p.team === 0 && p.n === kn) || null;
  M.hc.kickNat = { ...M.nat[0], kicking:hcManAbility(men.k, kn, 'kicking') };
  M.pressStats = {};
  if (settings.last !== 'coach') { settings.last = 'coach'; save(); }   // the job played last, kept in the save so it round-trips (persistence.js HOME_LAST); since 20 Dec 2026 (the owner's five-mode menu, no Player or Head Coach chooser) the home reads it nowhere, only homeUnder for the tools, as no Career
  traitsArm();                                         // the stars on the named men (hcStarsOf)
}
/* The engine's hooks, read only behind M.hc: the name a man goes by (squadName), and his shirt's stars (traitsArm). */
const hcManName = n => (M && M.hc && Array.isArray(M.hc.names) ? M.hc.names[n - 1] || '' : '');
const hcTeamStars = () => (M && M.hc && M.hc.stars instanceof Map ? M.hc.stars : new Map());
/* Full time in a played Test (finishMatch): the result in, the men moved on. */
function hcRecordResult() {
  const hc = headCoach, f = hcAhead(hc);
  if (!hc || !f || !M || !M.hc || M.demo || M.two || practice || M.hc.done || hc.stage !== 'tests' || f.kind !== M.hc.kind || f.round !== M.hc.round) return false;
  M.hc.done = true;
  hcRecord(hc, f, { us:M.score[0], them:M.score[1], ut:M.tries[0], tt:M.tries[1] }, { s:{ xi:M.hc.ids, c:M.hc.c, k:M.hc.k }, stats:M.pressStats || {} });
  save();
  return true;
}
/* Sim on the team sheet: the Test by simMatch on the seven's blend, recorded as a played one is. The card, or null. */
function hcSim() {
  const hc = headCoach, f = hcAhead(hc);
  if (practice || !f || hc.stage !== 'tests' || !hcOpen()) return null;
  hcKids(hc);
  const s = hcSheet(hc), teams = f.teams.slice();
  teams[f.user] = hcSideFor(hc, f, s);
  const m = simMatch({ teams }, f.home, f.away), home = f.home === f.user;
  const card = hcRecord(hc, f, home ? { us:m.hs, them:m.as, ut:m.ht, tt:m.at } : { us:m.as, them:m.hs, ut:m.at, tt:m.ht }, { s, stats:null });
  save();
  return card;
}
/* A Test's result (r: { us, them, ut, tt }, your side first) into the window, then the men: caps and starts, form, fitness and knocks,
   the player of the match and the news. o.stats: the played Test's count by shirt (pressCredit), or null for a simmed one. */
function hcRecord(hc, f, r, o) {
  const home = f.home === f.user, hs = home ? r.us : r.them, as = home ? r.them : r.us, ht = home ? r.ut : r.tt, at = home ? r.tt : r.ut;
  if (f.kind === 'champ') {
    const c = hc.season, { pair } = userFixture(c), rd = [{ h:pair[0], a:pair[1], hs, as, ht, at }];
    for (const p of c.fixtures[c.round]) if (p !== pair) rd.push(simMatch(c, p[0], p[1]));
    c.results.push(rd); c.round++;
  } else if (f.kind === 'summer') {
    const t = hc.tests; t.results.push({ h:f.home, a:f.away, hs, as, ht, at }); t.round++;
  } else careerCups().cupRecord(hc.cup, { score:[hs, as], tries:[ht, at] });
  let res = r.us > r.them ? 1 : r.us < r.them ? -1 : 0, by = null;
  if (f.kind === 'world' && f.ko && !res) {            // a knockout simmed level: through or out as cupDecide settled it (tries, then the toss)
    const m = (hc.cup.results[f.round] || []).find(x => (x.h === f.user || x.a === f.user) && x.w != null);
    if (m) { res = m.w === f.user ? 1 : -1; by = m.by || null; }
  }
  const men = hcSheetMen(hc, o.s), xi = men.xi.filter(Boolean);
  const lines = { debut:[], knock:[], caps:[], form:[] }, upBefore = new Set(xi.filter(m => m.form === 1));
  for (const m of xi) {
    m.caps++; m.st++;
    if (m.caps === 1) { lines.debut.push(pressLine(HC_NEWS_LINES.debut, hcName(m))); hc.totals.debuts++; }
    else if (HC.caps.includes(m.caps)) lines.caps.push(pressLine(HC_NEWS_LINES.caps, hcName(m), m.caps));
  }
  if (o.stats) hcFormPlayed(men.xi, o.stats, res); else hcFormSimmed(men.xi, res);
  for (const m of xi) if (m.form === 1 && !upBefore.has(m)) lines.form.push(pressLine(HC_NEWS_LINES.form, hcName(m)));
  for (const m of hcFitness(hcSquadMen(hc), xi, !!hcAhead(hc))) lines.knock.push(pressLine(HC_NEWS_LINES.knock, hcName(m)));   // no knock in the window's last Test: the break serves it
  const T = hc.totals; T.tests++; T[res > 0 ? 'won' : res < 0 ? 'lost' : 'drawn']++;
  hc.sheet = null;
  if (!hcAhead(hc)) hc.stage = 'done';
  const pom = hcPom(hc, men.xi, o.stats, res, f.teams[f.opp].name);
  hcLast = { kind:f.kind, label:f.label, round:f.round, home, us:r.us, them:r.them, ut:r.ut, tt:r.tt, res, by, opp:f.teams[f.opp].name, sim:!o.stats,
    pom:pom.line, pomId:pom.id, news:[...lines.debut, ...lines.knock, ...lines.caps, ...lines.form].slice(0, HC_NEWS) };
  return hcLast;
}
/* The player of the match: in a played Test the clear best by the press's count (5 a try, 2 a goal, 1 a tackle, either side); in a simmed
   one, on a win or a draw one of your seven by his rating, on a loss one of theirs. { line, id }: the line (pressLine, shown with pressSay)
   or null, and your man's id when he is yours (his sheet opens from the result), else null. */
function hcPom(hc, xi, stats, res, oppName) {
  const ours = m => ({ line:pressLine(K_('Player of the match · {0}'), hcName(m)), id:m.id }), theirs = n => ({ line:pressLine(K_('Player of the match · {0}'), pressLine(K_('{0} No. {1}##a side’s player, by shirt number'), pressSide(oppName), n)), id:null });
  if (stats) {
    const pts = p => 5*p.tries + 2*p.goals + p.tackles, rows = Object.values(stats).sort((a, b) => pts(b) - pts(a)), top = rows[0];
    if (!top || pts(top) < (rows[1] ? pts(rows[1]) + 1 : 1)) return { line:null, id:null };
    const m = top.team === 0 ? xi[top.n - 1] : null;
    return m ? ours(m) : theirs(top.n);
  }
  if (res < 0) return theirs(1 + Math.floor(rnd()*HC.xi));
  const w = xi.map((m, i) => (m ? Math.max(1, hcRating(m, i + 1) - 55) : 0)), sum = w.reduce((a, b) => a + b, 0);
  let x = rnd()*sum, i = 0;
  while (i < w.length - 1 && (x -= w[i]) >= 0) i++;
  return xi[i] ? ours(xi[i]) : { line:null, id:null };
}

/* ---------- the target ---------- */
function hcTargetFor(hc) {
  const me = hcNation(hc); if (!me) return null;
  const above = list => list.filter(t => t.id !== me.id && rateOf(t) > rateOf(me)).length;
  if (hc.season) { const rank = above(hc.season.teams) + 1; return { id:rank === 1 ? 'win' : rank === 2 ? 'two' : rank === 3 ? 'three' : rank === 4 ? 'four' : 'spoon' }; }
  if (hc.tests) { const r = rateOf(me), o = hc.tests.teams.slice(1); return { id:'summer', n:Math.max(1, o.filter(t => rateOf(t) < r).length + Math.floor(o.filter(t => rateOf(t) === r).length/2)) }; }   // a win for each side rated below, one for every two level
  if (hc.cup) { const rank = above(hc.cup.teams) + 1; return { id:rank <= 2 ? 'final' : rank <= 4 ? 'semi' : rank <= 8 ? 'quarter' : 'pool' }; }
  return null;
}
/* The target as a line (pressLine, shown with pressSay or hcTargetText). */
function hcTargetLine(t) {
  if (!t) return '';
  return t.id === 'summer' ? pressCount(t.n, K_('Win {0} Summer Test'), K_('Win {0} Summer Tests')) : pressLine(HC_TARGET[t.id] || HC_TARGET.spoon);
}
const hcTargetText = t => pressSay(hcTargetLine(t));
/* The furthest World Cup round your side played (cupStage's k: 0 to 2 the pools, 3 the Quarter-Finals, 4 the Semi-Finals, 5 the Final),
   and whether it won a pool match. */
function hcCupReach(c) {
  let last = -1, poolWin = false;
  c.results.forEach((rd, k) => rd.forEach(m => {
    if (m.h !== c.user && m.a !== c.user) return;
    last = k;
    if (k < 3 && ((m.h === c.user && m.hs > m.as) || (m.a === c.user && m.as > m.hs))) poolWin = true;
  }));
  return { last, poolWin };
}

/* ---------- the window's end ---------- */
/* The window just finished, for its last screen: { kind, year, place, won, slam, triple, finish, w, d, l, target, met, press }, or null
   while a Test is still to play. press: at most two lines (pressLine), the target met or missed first. */
function hcOutcome(hc) {
  hc = hc || headCoach;
  if (!hc || hc.stage !== 'done') return null;
  const out = { kind:hc.win, year:hc.year, place:null, won:false, slam:false, triple:false, finish:null, w:0, d:0, l:0, target:hc.target, met:false, press:[] };
  const K = careerCups(), name = hcNation(hc) ? hcNation(hc).name : hc.nat;
  if (hc.season) {
    const c = hc.season, rows = standings(c), me = rows.find(r => r.i === c.user), s = seasonSummary(c);
    out.place = rows.indexOf(me) + 1; out.won = out.place === 1; out.slam = !!me.gs; out.triple = careerTriple(c);
    Object.assign(out, { w:s.won, d:s.drawn, l:s.lost });
    out.met = !!hc.target && out.place <= (HC_PLACE[hc.target.id] || 6);
  } else if (hc.tests) {
    for (const m of hc.tests.results) { const us = m.h === 0 ? m.hs : m.as, them = m.h === 0 ? m.as : m.hs; out[us > them ? 'w' : us < them ? 'l' : 'd']++; }
    out.won = out.w >= 2;
    out.met = !!hc.target && out.w >= (hc.target.n || 1);
  } else if (hc.cup && K) {
    const c = hc.cup, rec = typeof cupRecordOf === 'function' ? cupRecordOf(c) : { won:0, drawn:0, lost:0 }, reach = hcCupReach(c);
    out.won = K.cupWinner(c) === careerCupUser(c);
    out.finish = K.cupFinish ? K.cupFinish(c) : null;
    Object.assign(out, { w:rec.won, d:rec.drawn, l:rec.lost });
    const t = hc.target && hc.target.id;
    out.met = t === 'pool' ? reach.poolWin || reach.last >= 3 : reach.last >= (HC_REACH[t] ?? 6) || out.won;
  } else return null;
  if (hc.target) out.press.push(pressLine(out.met ? HC_NEWS_LINES.met : HC_NEWS_LINES.missed, hcTargetLine(hc.target)));
  if (out.won && out.kind !== 'summer') out.press.push(pressLine(K_('{0} win the {1}'), pressSide(name), pressLine(HC_WINDOWS[out.kind])));
  return out;
}
function hcTrophy(hc, kind, name) {
  hc.trophies.push({ kind, year:hc.year, name:String(name).slice(0, 24) });
  hc.trophies = hc.trophies.slice(-HC_TROPHIES);
}
function hcBank(hc, out) {                             // the window into the history and the cabinet, and the Locker's events
  const name = hcNation(hc) ? hcNation(hc).name : hc.nat;
  hc.history.push({ year:hc.year, kind:out.kind, place:out.place, w:out.w, d:out.d, l:out.l, won:out.won, met:out.met, ...(out.slam ? { slam:true } : null) });
  hc.history = hc.history.slice(-HC_HISTORY);
  if (out.kind === 'champ' && out.won) { hcTrophy(hc, 'league', name); hcLocker('champ'); }
  if (out.triple) { hcTrophy(hc, 'triple', name); hcLocker('triple'); }
  if (out.kind === 'world' && out.won) hcTrophy(hc, 'world', name);   // its medal is the cups engine's (cupRecord)
}
/* Continue on the window's last screen: banked, then the next window's Squad Day, or the close season. False while locked (the Full Game's
   after year 1's Championship) or with nothing finished. */
function hcAdvance() {
  const hc = headCoach, out = hcOutcome(hc);
  if (practice || !out || (typeof storeHas === 'function' && !storeHas('coach'))) return false;
  hcBank(hc, out);
  const cal = hcCalendar(hc.year), at = cal.indexOf(hc.win);
  if (at >= 0 && at < cal.length - 1) { hc.win = cal[at + 1]; hcOpenWindow(hc); }
  else hcYearEnd(hc);
  hcLast = null;
  save();
  return true;
}
/* The close season: retirements decided on the year just played (age, and no start this year at 30 or more while the pool is full, and
   room made for the academy), then everyone grows or declines and is a year older, then the academy (two or three, more if the pool is
   short). The report is for its one screen. */
/* A man who retires, as the close season lists him: his name, the age he goes at, caps, shirt, and his skills and second shirt for his sheet
   (an older save's list has no skills: his sheet then shows who he was without the breakdown). */
const hcRetiredOf = (m, age) => ({ s:hcName(m), age, caps:m.caps, pos:m.pos, ...(m.alt && m.alt !== m.pos ? { alt:m.alt } : null), sk:m.sk.slice() });
function hcYearEnd(hc) {
  const nat = hcNation(hc), row = hcRow(nat), retired = [];
  const crowded = () => hc.pool.length > HC.pool;
  for (const m of hc.pool.slice()) {
    const age = m.age + 1, go = rnd() < (age >= 34 ? 1 : HC.retire[age] || 0) || (age >= HC.old && m.st === 0 && crowded() && rnd() < 0.5);
    if (go && hc.pool.length > HC.xi) { retired.push(hcRetiredOf(m, age)); hc.pool.splice(hc.pool.indexOf(m), 1); }
  }
  let n = Math.max(HC.academy[0] + (rnd() < 0.5 ? 1 : 0), HC.pool - hc.pool.length);
  while (hc.pool.length + n > HC.max) {                // no room for the academy: the oldest of those with the fewest starts this year retires
    const m = hc.pool.filter(x => x.age + 1 >= HC.peak + 5).sort((a, b) => a.st - b.st || b.age - a.age || hcOverall(a) - hcOverall(b))[0];
    if (!m) { n = Math.max(0, HC.max - hc.pool.length); break; }
    retired.push(hcRetiredOf(m, m.age + 1)); hc.pool.splice(hc.pool.indexOf(m), 1);
  }
  for (const m of hc.pool) hcDevelop(m, row);
  if (hc.pref) for (const k of ['c', 'k']) if (!hcMan(hc, hc.pref[k])) hc.pref[k] = null;   // your captain or kicker retired: Pick For Me's again
  const fresh = n > 0 ? hcAcademy(hc, nat, n) : [];
  hc.report = { year:hc.year, retired:retired.slice(0, 12), academy:fresh.map(m => m.id) };
  hc.stage = 'close'; hc.season = hc.tests = hc.cup = null; hc.squad = null; hc.sheet = null; hc.target = null;
}
function hcNewYear() {                                 // Start Year N on the close season's screen
  const hc = headCoach;
  if (practice || !hc || hc.stage !== 'close' || (typeof storeHas === 'function' && !storeHas('coach'))) return false;
  hc.year++; hc.win = 'champ';
  hcOpenWindow(hc);
  hcLast = null;
  save();
  return true;
}
/* A window with nothing drawn (dropped on load): drawn again as the hub opens; a Test stage with no Test left is the window's end. */
function hcRepair(hc) {
  hc = hc || headCoach;
  if (!hc) return false;
  if (hc.stage === 'close') return false;
  if (!hc.season && !hc.tests && !hc.cup) { const stage = hc.stage; hcOpenWindow(hc); if (stage === 'tests') hc.stage = hcAhead(hc) ? 'tests' : 'done'; return true; }
  if (!hcSquadOk(hc, hc.squad)) { hc.squad = hcSquadPick(hc); return true; }
  if (hc.stage === 'tests' && !hcAhead(hc)) { hc.stage = 'done'; return true; }
  return false;
}
/* Back from a played Test (exitMatch): the job's screens (hcAfterMatch, src/ui-coach.js: the result, or the hub for a Test quit), else the home. */
function hcBack() { if (typeof hcAfterMatch === 'function') hcAfterMatch(); else goHome(); }
/* Rename a man (Name Your Squad's rules: a surname up to 12 letters, a nickname up to 10, each passing nameOk; '' takes it off). */
function hcRename(id, s, k) {
  const hc = headCoach, m = hcMan(hc, id);
  if (practice || !m) return false;
  const r = nameText(s, SQUAD_SURNAME), n = nameText(k, SQUAD_NICK);
  if ((r && !nameOk(r)) || (n && !nameOk(n))) return false;
  if (r && r !== m.s) m.r = r; else delete m.r;
  if (n) m.k = n; else delete m.k;
  save();
  return true;
}

/* ---------- the save ---------- */
const hcIntOf = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);
function hcManClean(m) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
  const id = hcIntOf(m.id, 1, 1e6), pos = hcIntOf(m.pos, 1, 7), s = nameText(m.s, SQUAD_SURNAME);
  if (id == null || pos == null || !s || !Array.isArray(m.sk) || m.sk.length !== HC_KEYS.length || !m.sk.every(v => Number.isFinite(v))) return null;
  const out = { id, s, age:hcIntOf(m.age, 15, 45) ?? 25, pos, alt:(hcIntOf(m.alt, 1, 7) ?? 0) === pos ? 0 : hcIntOf(m.alt, 1, 7) ?? 0,
    sk:m.sk.map(v => clamp(Math.round(v), 1, 99)), pot:hcIntOf(m.pot, 0, 500) ?? 0, caps:hcIntOf(m.caps, 0, 9999) ?? 0, form:hcIntOf(m.form, -1, 1) ?? 0,
    fit:hcIntOf(m.fit, 0, 2) ?? 0, knock:m.knock === true, st:hcIntOf(m.st, 0, 99) ?? 0 };
  const r = nameText(m.r, SQUAD_SURNAME), k = nameText(m.k, SQUAD_NICK);
  if (r) out.r = r;
  if (k) out.k = k;
  if (hcIntOf(m.yr, 1, 9999) != null) out.yr = m.yr;
  return out;
}
/* A retired man in the close season's list: { s, age, caps, pos } as every save has it, and his second shirt and skills where it has them
   (Head Coach v2's sheet; an older save's man loads as he was, with neither). */
function hcRetiredClean(x) {
  if (!x || typeof x !== 'object') return null;
  const out = { s:nameText(x.s, SQUAD_SURNAME), age:hcIntOf(x.age, 15, 50) ?? 33, caps:hcIntOf(x.caps, 0, 9999) ?? 0, pos:hcIntOf(x.pos, 1, 7) ?? 1 };
  const alt = hcIntOf(x.alt, 1, 7);
  if (alt && alt !== out.pos) out.alt = alt;
  if (Array.isArray(x.sk) && x.sk.length === HC_KEYS.length && x.sk.every(v => Number.isFinite(v))) out.sk = x.sk.map(v => clamp(Math.round(v), 1, 99));
  return out;
}
function hcTestsClean(t, nat) {
  if (!t || typeof t !== 'object' || !Array.isArray(t.teams) || t.teams.length !== HC_SUMMER.tests + 1 || !Array.isArray(t.results)) return null;
  const teams = t.teams.map(cleanSide);
  if (teams.some(x => !x) || teams[0].id !== nat || t.results.length > HC_SUMMER.tests || t.round !== t.results.length) return null;
  const fixtures = HC_SUMMER.fixtures.map(p => p.slice()), results = [];
  for (let i = 0; i < t.results.length; i++) {
    const m = t.results[i], [h, a] = fixtures[i];
    if (!m || m.h !== h || m.a !== a) return null;
    const hs = ptsOf(m.hs), as = ptsOf(m.as), ht = ptsOf(m.ht), at = ptsOf(m.at);
    if (hs == null || as == null || ht == null || at == null) return null;
    results.push({ h, a, hs, as, ht, at });
  }
  return { teams, fixtures, results, round:results.length };
}
/* A saved job, rebuilt and checked; null for one that cannot be played (no nation of its category, too few men). Never throws: anything
   else broken is put right (a window dropped is drawn again as the hub opens, hcRepair). A save without one loads as it did. */
function cleanCoach(c) {
  try {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
    const cat = c.cat === 'women' ? 'women' : 'men', nat = hcNationOf(c.nat, cat);
    if (!nat || !Array.isArray(c.pool)) return null;
    const pool = [], ids = new Set();
    for (const raw of c.pool.slice(0, 40)) { const m = hcManClean(raw); if (m && !ids.has(m.id)) { ids.add(m.id); pool.push(m); } }
    if (pool.length < HC.xi) return null;
    const win = ['champ', 'summer', 'world'].includes(c.win) ? c.win : 'champ', K = careerCups();
    let stage = HC_STAGES.includes(c.stage) ? c.stage : 'squad';
    const hc = { cat, nat:nat.id, seed:Number.isInteger(c.seed) && c.seed >= 0 ? c.seed >>> 0 : 0, year:hcIntOf(c.year, 1, 9999) ?? 1, win, stage, pool,
      nid:Math.max(hcIntOf(c.nid, 0, 1e6) ?? 0, ...pool.map(m => m.id)), squad:null, sheet:null, pref:{ c:null, k:null }, season:null, tests:null, cup:null, target:null,
      history:[], trophies:[], totals:{ tests:0, won:0, drawn:0, lost:0, debuts:0 }, report:null };
    const P = c.pref && typeof c.pref === 'object' ? c.pref : {};
    hc.pref = { c:ids.has(P.c) ? P.c : null, k:ids.has(P.k) ? P.k : null };   // the captain and kicker you picked, while they are in the pool
    if (stage !== 'close') {
      if (win === 'champ' && c.season != null) { const s = cleanChamp(c.season); hc.season = s && s.user === 0 && s.teams[0].id === nat.id ? s : null; }
      if (win === 'summer' && c.tests != null) hc.tests = hcTestsClean(c.tests, nat.id);
      if (win === 'world' && c.cup != null && K && K.cleanCup) { const x = K.cleanCup(c.cup); hc.cup = x && x.id === 'world' && x.teams[careerCupUser(x)].id === nat.id ? x : null; }
      if (hcSquadOk(hc, c.squad)) hc.squad = c.squad.slice();
      if (hc.squad && c.sheet && hcSheetOk(hc, c.sheet)) hc.sheet = { xi:c.sheet.xi.slice(), c:c.sheet.c, k:c.sheet.k };
      const t = c.target;
      if (t && typeof t === 'object' && (t.id in HC_TARGET || t.id === 'summer')) hc.target = t.id === 'summer' ? { id:'summer', n:hcIntOf(t.n, 1, HC_SUMMER.tests) ?? 1 } : { id:t.id };
    } else if (c.report && typeof c.report === 'object') {
      const R = c.report;
      hc.report = { year:hcIntOf(R.year, 1, 9999) ?? hc.year, retired:(Array.isArray(R.retired) ? R.retired : []).slice(0, 12).map(hcRetiredClean).filter(x => x && x.s),
        academy:(Array.isArray(R.academy) ? R.academy : []).filter(id => ids.has(id)).slice(0, 12) };
    }
    if (Array.isArray(c.history)) for (const h of c.history.slice(-HC_HISTORY)) {
      if (!h || typeof h !== 'object' || !['champ', 'summer', 'world'].includes(h.kind)) continue;
      const e = { year:hcIntOf(h.year, 1, 9999), kind:h.kind, place:hcIntOf(h.place, 1, 6), w:hcIntOf(h.w, 0, 9), d:hcIntOf(h.d, 0, 9), l:hcIntOf(h.l, 0, 9), won:h.won === true, met:h.met === true };
      if (e.year == null || e.w == null || e.d == null || e.l == null) continue;
      if (h.slam === true) e.slam = true;
      hc.history.push(e);
    }
    if (Array.isArray(c.trophies)) for (const t of c.trophies.slice(-HC_TROPHIES)) {
      if (!t || typeof t !== 'object' || !HC_KINDS.includes(t.kind)) continue;
      const year = hcIntOf(t.year, 1, 9999), name = String(t.name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
      if (year != null && name) hc.trophies.push({ kind:t.kind, year, name });
    }
    const T = c.totals && typeof c.totals === 'object' ? c.totals : {};
    for (const k of Object.keys(hc.totals)) hc.totals[k] = hcIntOf(T[k], 0, 1e6) ?? 0;
    if (stage === 'close' && !hc.report) hc.report = { year:hc.year, retired:[], academy:[] };
    return hc;
  } catch (e) { return null; }
}

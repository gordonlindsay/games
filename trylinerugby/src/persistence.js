/* =========================================================
   Persistence. One browser key holds the settings, the teams
   you make, and the championship: its six sides, the fixtures,
   the results and the round. A match in progress is not stored.
   Leaving it, or reloading, comes back to that round to play
   again. Duels are always on, including a save from when the
   switch could turn them off. Anything missing or broken is
   ignored, and the rest of the save is kept.
   ========================================================= */
const STORE = 'tryline.v1';
/* hints: the card in the top corner naming each close-up's control (one player); twoHints: the same per player in two player, stored
   by keyboard half like twoDiff. tut: the tutorial moments this device has seen (TUT_IDS), each shown once; tutReset empties it (only
   the tools call it since How to Play lost Replay Tutorial, 2026-11-09).
   It replaces the old duelSeen and kickSeen flags: the first-duel window aid and the first-kick path aid key off it too.
   coach: Coach Tips on the home row, on for a new game. tips: the coach lines this device has already heard (COACH_IDS), each once.
   Since several players can share a phone (20 Dec 2026, src/players.js), tut, tips and drillSeen are each player's own, kept in their save:
   a child added after a parent sees the tutorial moments, the coach lines and Watch How again. Sound, Commentary, the camera, the two player
   rows and the last Skills Duel are the phone's (PLAYERS_PHONE), carried from one player's save to the next. */
const TUT_IDS = ['past', 'pass', 'tackle', 'block', 'scrum', 'lineout', 'goal', 'drop', 'maul'];   // appended only: a save's list is kept in this order
const DRILL_IDS = ['egg', 'circle', 'cones', 'tackle', 'kick', 'scrum', 'defend', 'pass', 'tag', 'back'];   // drillSeen: the drills whose Watch How has played on this device, each opened with it once (drill-demo.js)
const COACH_IDS = ['offload', 'step', 'tackle', 'duel', 'kick', 'pass', 'sprint', 'ruck'];   // fleeting moments first, then the ones that stay available. Appended only: a save's list is kept in this order
const COACH_LINE = {
  offload: K_('Tap Pass: offload!'),
  step: K_('Push to a side and tap Skill: side step'),
  stepPad: K_('Flick the right stick to a side: side step'),
  stepKey: K_('Tap one way, then the other: side step'),   // the keys' two quick presses (coachShow picks by the device)
  flick: K_('Flick across: side step'),              // the old input's line, with MOVES.run off (coachShow)
  tackle: K_('Tap Tackle: they\u2019re in reach'),
  duel: K_('Wait for gold, then go'),
  kick: K_('Hold it, let go in the gold'),
  pass: K_('Tap Pass to move it'),
  sprint: K_('Hold Sprint for a burst'),
  sprintTouch: K_('Push the stick to its outer ring: sprint'),
  ruck: K_('Steer your player to the ball. The referee decides the rest'),
};
const HOME_LAST = ['champ', 'career', 'coach'];   // what Continue on the home picks up where both are under way: the one whose match started last (settings.last); coach: a Head Coach Test (src/coach.js), apart from the player career's. Since 20 Dec 2026 (the owner's five-mode menu) each has its own box's note and the home reads this nowhere: kept so saves round-trip, and for the tools (homeUnder)
const PICK_KEY = /^[A-Za-z0-9-]{1,24}$/, PICK_GROUP = /^[a-z0-9.-]{1,24}$/;   // a team's key (keyOf: a code, a made team's, a My League side's) and a ladder group's (pickLadder)
const PICK_RECENT = 3, PICK_FAV = 12;   // Recent: a side's last three picks; Favourites: twelve at most, the oldest dropped
// Keep the saved-value readers usable on their own in season migrations.
const CPU_PLAN_KEYS = ['standard', 'team', 'wide', 'direct', 'territory'];
const cpuPlan = key => CPU_PLAN_KEYS.includes(key) ? key : 'standard';
let settings = { half:0, diff:1, international:false, sound:true, commentary:false, weather:'auto', venue:'auto', duels:true, hints:true, twoHints:[true, true], tut:[], coach:true, tips:[], helped:[], pool:'int', cat:'men', twoDiff:[1, 1], played:0, kids:false, kidsR:0, kidsTop:0, last:null, myClub:null, myClubLegacy:false, myNat:null, drillSeen:[], camPick:false, finished:0, pick:[null, null], recent:[[], []], fav:[], sduel:null, calls:1 };   // calls: Watch's Decisions, 0 Full Auto, 1 Key Moments, 2 Every Moment (src/coach-watch.js); sduel: the last Skills Duel's two names and its length, { names:[a, b], len:3|5 }, or null (src/duel.js); pool: the team screen's list (TEAM_LISTS); cat: Men | Women | Minis (TEAM_CATS); twoDiff: each player's Difficulty in two player; played: one-player matches started, for the gentler start; finished: one-player matches played to full time, for the Your Ball sign under the clock (ui-match.js); kids: the Kids level, a flag on Easy, and kidsR its hidden rating, 0 to 1 (kids.js); last: what the home's Continue picks up where a championship and a career are both under way, the one played last (HOME_LAST, ui-menus.js); myClub and myNat: My Team, a club's key and a nation's code, myClub null for no club (myClubTeam, ui-menus.js); myClubLegacy: a save from before 1.10, whose My Team with no club picked stays Farnham (cleanSettings); drillSeen: the games whose Watch How has played (drill-demo.js); camPick: the camera row has been used (cleanSettings)
// These switches let headless fixtures isolate open play. Never expose them
// as preferences or copy them into a save, including a drill's snapshot.
Object.defineProperties(settings, {
  presentation:{ value:true, writable:true },
  fieldCalls:{ value:true, writable:true }
});
let champ = null, custom = [], champHistory = [], seasonSerial = 0;
let career = null;   // the player career (src/career.js): its own seasons, never the championship's
let headCoach = null;   // the Head Coach job (src/coach.js), saved as the field coach: kept apart from the career, and written only while there is one
let clubJob = null;     // club mode's job (src/club.js), saved as the field club beside it: written only while there is one, so a save without one is as it was
let cup = null, cupTurn = 0;   // Championship mode's cup under way (src/cups.js), and how many Home Nations Tours it has started, for the host in turn; saved only once there is one
let importLeague = null;   // an imported league's other sides, { teams }, cleaned by cleanImportLeague (src/import.js)
/* The profile (src/profile.js): the age group, the gender (the player's sex, set with the look) and the look, asked once on a new game's first launch and changed from My
   Team's Change. { age:'mini'|'junior'|'adult'|null, gender:'male'|'female'|'na'|null, look:{ g, skin, hair, style, b }|null }, each checked
   as a save loads (cleanProfile); saved as profile only once something is set, so a save from before it is as it was, and loads as one with
   none. Since 20 Dec 2026 (several players, src/players.js) it may hold a name too, an optional first name or nickname to tell players
   apart, kept only once one is given, so a save without one writes as it did. profileFirst: this launch found no save at all (load), or the
   active player is one Add Player has just made (playersFresh): the times the setup may run. */
let profile = { age:null, gender:null, look:null }, profileFirst = false;
let storeBought = [];   // the app's purchases, product ids in the order bought (src/store.js); saved as store:{ owned } only once there is one, so a web save is as it was
const SEASON_LIMIT = 10;
/* The Trophy Cabinet (champHistory) holds completed league seasons, as it always has, and finished cups beside them as
   { kind, id, cup } (src/cups.js). An entry without a kind is a league season: every old one. It keeps the last SEASON_LIMIT of
   each, leagues and cups, in the order they finished. */
const cabinetKind = e => (e && typeof e === 'object' && e.kind != null && e.kind !== 'league' ? e.kind : 'league');
function cabinetTrim(list) {
  const leagues = list.filter(e => cabinetKind(e) === 'league').slice(-SEASON_LIMIT), cups = list.filter(e => cabinetKind(e) !== 'league').slice(-SEASON_LIMIT);
  return list.filter(e => leagues.includes(e) || cups.includes(e));
}
function cabinetClean(raw) {
  if (cabinetKind(raw) !== 'league') return typeof cleanCupEntry === 'function' ? cleanCupEntry(raw) : null;
  const c = cleanChamp(raw);
  return c && c.round === 5 ? c : null;
}
/* Only the user's full-time card is retained. Optional broken detail never invalidates a result. */
function cleanSeasonStats(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return null;
  const out = {};
  for (const key of ['conv', 'pen', 'dg', 'tk', 'duelN']) {
    const v = s[key], made = key === 'duelN' ? 'won' : 'made';
    if (!v || !Number.isInteger(v.att) || v.att < 0 || v.att > 100000 || !Number.isInteger(v[made]) || v[made] < 0 || v[made] > v.att) return null;
    out[key] = { att:v.att, [made]:v[made] };
  }
  if (typeof s.gain !== 'number' || !Number.isFinite(s.gain) || Math.abs(s.gain) > 1000000) return null;
  out.gain = Math.round(s.gain);
  return out;
}
/* The legacy fingerprint uses only validated season data, never the simulation RNG. */
function legacySeasonId(c) {
  const text = JSON.stringify([c.user, c.teams, c.fixtures, c.results.map(rd => rd.map(({h,a,hs,as,ht,at}) => ({h,a,hs,as,ht,at})))]);
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return 'legacy-' + (h >>> 0).toString(36);
}
const HEX = /^#[0-9a-f]{6}$/i;
/* A team someone made, or one read back from storage: anything off is put right, never trusted. */
function cleanTeam(t, i) {
  if (!t || typeof t !== 'object') return null;
  const name = String(t.name || '').replace(/\s+/g, ' ').trim().slice(0, 16) || 'My Team';
  const team = { key:String(t.key || 'my' + i).slice(0, 24), id:codeFor(t.id, name), name, custom:true,
    kit:HEX.test(t.kit) ? t.kit : '#2050b0', trim:HEX.test(t.trim) ? t.trim : '#f2efe6', hoops:!!t.hoops };
  kitClean(t, team);                                         // design and third (1.8, src/kit-design.js): a 1.7 save reads as Plain or Hoops, as it was
  // spent in ABILITIES order, so an overspent team loses from the last; a team without Stamina (saved before it, or an import) has its 3
  // set aside first, so a cut falls on the other four. A team saved before Stamina spent at most 10, so nothing of it is cut.
  // The budget is the team's own level's; a team with no level (saved before levels) keeps BUDGET, and is cut as it always was.
  const keys = ABILITIES.map(([k]) => k), hasStamina = !keys.includes('stamina') || (typeof t.stamina === 'number' && Number.isFinite(t.stamina));
  const got = {};
  let left = teamBudget(t);
  for (const k of hasStamina ? keys : ['stamina', ...keys.filter(x => x !== 'stamina')]) { const v = clamp(Math.round(abilityOf(t, k) || 1), 1, 5); const spend = Math.min(v - 1, left); got[k] = 1 + spend; left -= spend; }
  for (const k of keys) team[k] = got[k];
  if (teamLevelOf(t)) team.level = teamLevelOf(t).id;            // no level is no field, so an old team reads and saves as it did; a level that has gone saves as the one it reads as (LEVEL_WAS)
  const names = typeof squadClean === 'function' ? squadClean(t.names) : null;   // Name Your Squad (1.11, src/names.js): only once a shirt is named, so a team without names saves as it did
  if (names) team.names = names;
  return team;
}
/* The short name filled in for you skips codes already on the scoreboard elsewhere: Farnham Minis is FAN, not FAR. */
function autoCode(name, own) {
  const L = String(name || '').toUpperCase().replace(/[^A-Z]/g, '') || 'MYTEAM';
  const used = new Set([...ALL_TEAMS, ...custom.filter(t => t.key !== own)].map(t => t.id));
  for (let j = 1; j < L.length; j++) for (let k = j + 1; k < L.length; k++) { const c = L[0] + L[j] + L[k]; if (!used.has(c) && (typeof nameOk !== 'function' || nameOk(c, 'code'))) return c; }   // never one the name check turns away (src/names.js)
  return codeFor('', L);
}
function codeFor(s, name) { const l = v => String(v || '').toUpperCase().replace(/[^A-Z]/g, ''); return (l(s) + l(name) + 'XXX').slice(0, 3); }
function idx6(n) { return Number.isInteger(n) && n >= 0 && n <= 5; }
const PTS_MAX = 999;   // far past any real score: a level 90 side on Easy with long halves has passed 260, and a real result must never cost a saved season
function ptsOf(n) {
  if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > PTS_MAX) return null;
  return Math.round(n);
}
/* A side inside a saved championship. A built-in side keeps its home-nation flag and its change kit. */
function cleanSide(t) {
  if (!t || typeof t !== 'object') return null;
  const name = String(t.name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
  if (!name) return null;
  const id = /^[A-Z]{3}$/.test(t.id) || /^[LW]\d{2}$/.test(t.id) ? t.id : codeFor(t.id, name);   // a Legends side keeps its code (L87, W91: src/locker.js), and so does one dropped since (W94)
  const team = { id, name, kit:HEX.test(t.kit) ? t.kit : '#2050b0', trim:HEX.test(t.trim) ? t.trim : '#f2efe6', hoops:!!t.hoops };
  // a side's design and third colour (src/kit-design.js), kept with it. A club's side saved before 1.8 has neither: it takes its club's,
  // where its shirt and trim are still the club's, so a championship, cup or career under way shows the club as everywhere else
  const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
  const club = !t.custom && !('design' in t) && !('third' in t) && typeof ALL_TEAMS !== 'undefined' ? ALL_TEAMS.find(c => c.id === id && ('design' in c || 'third' in c) && same(c.kit, team.kit) && same(c.trim, team.trim)) : null;
  kitClean(club ? { ...t, design:club.design, third:club.third } : t, team);
  if (t.home) team.home = true;
  if (t.custom) team.custom = true;
  if (t.key) team.key = String(t.key).slice(0, 24);
  if (HEX.test(t.alt)) team.alt = t.alt;
  if (HEX.test(t.altTrim)) team.altTrim = t.altTrim;
  if (t.cat != null && catOf(t) === t.cat) team.cat = t.cat;   // Men | Women | Minis, kept as it was started; a side saved before it has none and is men's
  // whole pips, but a built-in club's part point (Counties 5's 41 and 42: PART_SUM, src/ratings.js) is put back where the side holds exactly
  // its club's own part now, so a championship, cup or career saved with it reads as saved; one saved before (whole) keeps its whole pips
  const own = !t.custom && !String(t.key || '').startsWith('lg-') && typeof ALL_TEAMS !== 'undefined' ? ALL_TEAMS.find(c => c.id === id && !c.custom) : null;
  for (const [k] of ABILITIES) { const v = abilityOf(t, k); team[k] = own && !Number.isInteger(own[k]) && own[k] === v ? v : clamp(Math.round(v || 1), 1, 5); }   // a side saved before Stamina gets 3
  return team;
}
/* null means the championship cannot be shown or played, so it is dropped instead of crashing the table. */
function cleanChamp(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c) || !idx6(c.user)) return null;
  if (!Number.isInteger(c.round) || c.round < 0 || c.round > 5) return null;
  let teams;
  if (!Array.isArray(c.teams)) teams = NATIONS.slice(0, 6).map(n => ({ ...n }));   // saved before clubs existed: indexes into the first six NATIONS, in that order
  else {
    if (c.teams.length !== 6) return null;
    teams = c.teams.map(cleanSide);
    if (teams.some(t => !t)) return null;
  }
  if (!Array.isArray(c.fixtures) || c.fixtures.length !== 5 || !Array.isArray(c.results) || c.results.length !== c.round) return null;
  const fixtures = [], results = [];
  for (const rd of c.fixtures) {
    if (!Array.isArray(rd) || rd.length !== 3) return null;
    const seen = new Set(), pairs = [];
    for (const p of rd) {
      if (!Array.isArray(p) || p.length !== 2 || !idx6(p[0]) || !idx6(p[1]) || p[0] === p[1] || seen.has(p[0]) || seen.has(p[1])) return null;
      seen.add(p[0]); seen.add(p[1]);
      pairs.push([p[0], p[1]]);
    }
    if (seen.size !== 6) return null;
    fixtures.push(pairs);
  }
  for (const rd of c.results) {
    if (!Array.isArray(rd) || rd.length !== 3) return null;
    const seen = new Set(), out = [];
    for (const m of rd) {
      if (!m || typeof m !== 'object' || !idx6(m.h) || !idx6(m.a) || m.h === m.a || seen.has(m.h) || seen.has(m.a)) return null;
      const hs = ptsOf(m.hs), as = ptsOf(m.as), ht = ptsOf(m.ht), at = ptsOf(m.at);
      if (hs == null || as == null || ht == null || at == null) return null;
      seen.add(m.h); seen.add(m.a);
      const result = { h:m.h, a:m.a, hs, as, ht, at };
      const detail = cleanSeasonStats(m.stats);
      if ((m.h === c.user || m.a === c.user) && detail) result.stats = detail;
      out.push(result);
    }
    if (seen.size !== 6) return null;
    results.push(out);
  }
  const out = { user:c.user, teams, round:c.round, fixtures, results };
  out.id = typeof c.id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(c.id) ? c.id : legacySeasonId(out);
  return out;
}
function cleanSettings(g) {
  if (!g || typeof g !== 'object' || Array.isArray(g)) return;
  if (g.half === 0 || g.half === 1 || g.half === 2) settings.half = g.half;
  if (typeof g.union === 'string' && unionOf(g.union)) settings.union = g.union;   // the union chosen in Settings, and with it the language; without one, the device's (src/lang.js)
  if (g.diff === 0 || g.diff === 1 || g.diff === 2) settings.diff = g.diff;
  settings.international = g.diff === 2 && g.international === true;
  if (typeof g.sound === 'boolean') settings.sound = g.sound;
  // Retire the old plan, defence, intro and caller preferences, even on existing saves.
  if (typeof g.commentary === 'boolean') settings.commentary = g.commentary;
  // Earlier saves could force a venue and weather. Every fixture now picks its own.
  settings.weather = settings.venue = 'auto';
  if (typeof g.hints === 'boolean') settings.hints = g.hints;
  if (Array.isArray(g.twoHints) && g.twoHints.length === 2 && g.twoHints.every(v => typeof v === 'boolean')) settings.twoHints = [g.twoHints[0], g.twoHints[1]];
  if (Array.isArray(g.tut)) settings.tut = TUT_IDS.filter(id => g.tut.includes(id));   // only moments the game knows, each once, in the game's order
  if (typeof g.coach === 'boolean') settings.coach = g.coach;
  if (Array.isArray(g.tips)) settings.tips = COACH_IDS.filter(id => g.tips.includes(id));   // coach lines already heard, in the game's order, unknown ones dropped
  if (Array.isArray(g.helped)) settings.helped = [...new Set(g.helped.filter(id => typeof id === 'string' && id.length < 16))].slice(0, 40);   // the pages whose hint has been up (src/page-help.js)
  if ('pool' in g) settings.pool = poolKey(g.pool);   // an old save's index goes to the list it was (POOL_OLD)
  if (TEAM_CATS.some(c => c.id === g.cat)) settings.cat = g.cat;   // a save from before Men | Women | Minis is Men
  if (Array.isArray(g.twoDiff) && g.twoDiff.length === 2 && g.twoDiff.every(v => v === 0 || v === 1 || v === 2)) settings.twoDiff = [g.twoDiff[0], g.twoDiff[1]];
  if (Number.isInteger(g.played) && g.played >= 0 && g.played <= 99) settings.played = g.played;
  if (Number.isInteger(g.finished) && g.finished >= 0 && g.finished <= 99) settings.finished = g.finished;   // a save from before it has none, so an old player gets the sign for a few matches too: it is new to them
  if (typeof g.kids === 'boolean') settings.kids = g.kids;
  if (typeof g.kidsR === 'number' && Number.isFinite(g.kidsR) && g.kidsR >= 0 && g.kidsR <= 1) settings.kidsR = Math.round(g.kidsR*1000)/1000;   // a save from before the rating has none, and starts at 0
  if (Number.isInteger(g.kidsTop) && g.kidsTop >= 0 && g.kidsTop <= 99) settings.kidsTop = g.kidsTop;   // the run of big wins at the top of Kids (Move Up to Easy)
  if ([0, 1, 2].includes(g.calls)) settings.calls = g.calls;
  if (HOME_LAST.includes(g.last)) settings.last = g.last;   // a championship or a career, whichever was played last, for the home's Continue; a save from before it has none (a championship first). A save's old hl (the headline last chosen) is dropped: the home opens on its five boxes
  if (typeof g.myClub === 'string' && /^[A-Za-z0-9-]{1,24}$/.test(g.myClub)) settings.myClub = g.myClub;   // My Team's club, by its key (a built-in club's code, a made or imported team's key, a My League side's); one no longer there reads as no club (myClubTeam)
  /* 1.10 (the owner, 2026-11-16: "Don't start with Farnham unless directed to it via a specific team sign-up link"): no club picked is no club,
     where it used to be Farnham. A save from before 1.10 has no myClubLegacy (every save since writes it), and keeps Farnham for no club
     picked, so nobody's game changes under them: set once here, as the save is read, and kept with the save from then on. */
  settings.myClubLegacy = typeof g.myClubLegacy === 'boolean' ? g.myClubLegacy : true;
  if (typeof g.myNat === 'string' && NATIONS.some(n => n.id === g.myNat)) settings.myNat = g.myNat;   // My Team's country; a save from before My Team has neither, and is the Super Fan's club or Farnham (myClubLegacy), and England
  if (Array.isArray(g.drillSeen)) settings.drillSeen = DRILL_IDS.filter(id => g.drillSeen.includes(id));   // only drills the game knows, each once; a save from before Watch How has none, so each plays once
  if (typeof g.camPick === 'boolean') settings.camPick = g.camPick;
  if (g.cam === 1 || g.cam === 2 || g.cam === 3 || g.cam === 4 || g.cam === 5 || (g.cam === 0 && g.camPick === true)) settings.cam = g.cam === 2 ? 3 : g.cam;   // a save with no cam starts on the default, Mid (render-behind.js). So does a Top nobody chose: one build wrote cam 0 into every save as its default, so a 0 counts only with camPick, set by the camera row
  /* The team screen (src/ui-menus.js): each side's last pick (its team's key, its category and the ladder group it was in), each side's
     last three picks (Recent) and the teams starred (Favourites, newest first). Keys only, each checked as myClub is; a key no longer
     there (a team deleted, a league removed) is skipped where the screen reads it (pickFind). A save from before them has none. */
  const key = v => typeof v === 'string' && PICK_KEY.test(v);
  if (Array.isArray(g.pick) && g.pick.length === 2) settings.pick = g.pick.map(p => (p && typeof p === 'object' && !Array.isArray(p) && key(p.id) && TEAM_CATS.some(c => c.id === p.cat) && (p.g == null || (typeof p.g === 'string' && PICK_GROUP.test(p.g))) ? { id:p.id, cat:p.cat, g:p.g || null } : null));
  if (Array.isArray(g.recent) && g.recent.length === 2) settings.recent = g.recent.map(r => (Array.isArray(r) ? [...new Set(r.filter(key))].slice(0, PICK_RECENT) : []));
  if (Array.isArray(g.fav)) settings.fav = [...new Set(g.fav.filter(key))].slice(0, PICK_FAV);
  /* The last Skills Duel's two names and length (src/duel.js), so a rematch tomorrow starts where it was. Nothing else of a duel is kept. A
     name is cleaned as it was typed (duelName); one that cleans to nothing, or a length that is not 3 or 5, drops the whole entry. */
  if (g.sduel && typeof g.sduel === 'object' && Array.isArray(g.sduel.names) && g.sduel.names.length === 2 && (g.sduel.len === 3 || g.sduel.len === 5)) {
    const names = g.sduel.names.map(n => (typeof n === 'string' ? sduelName(n) : ''));
    if (names.every(Boolean)) settings.sduel = { names, len:g.sduel.len };
  }
}
/* The games played as My Team (the home's box, src/ui-menus.js). For each side that has been My Team, by its key ('c:' and a club's code or
   key, 'm:' and a team you made's key, 'n:' and a nation's code): won, drawn and lost (played is their sum) and the last five results, oldest
   first ('WWLDW'). Counted at full time in a match you play as My Team's club or its country (formMatch: Quick Match, Championship, a cup, a
   career, any level), never AI v AI, the demo, a drill, a tool's match or Two Player, and nothing random is drawn for it. Twelve sides at
   most, the one played as last first. A save from before it has none, so every side starts at nought.
   The latest game's score and opponent (the owner, 2026-12-17: "it should have the score or something for the most recent result"):
   sc, your score then theirs, and vs, the opponent's name as the game showed it then. Kept only with each other and only where the score
   agrees with the last result's letter; a save from before them, or one that does not agree, has neither and shows no score. */
const FORM_KEEP = 12, FORM_LAST = 5, FORM_MAX = 99999, FORM_SCORE = 999, FORM_VS = 40;
const FORM_KEY = /^[cmn]:[A-Za-z0-9-]{1,24}$/;
const formRes = (us, them) => (us > them ? 'W' : us < them ? 'L' : 'D');
const formVs = v => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, FORM_VS) : '');
let formRec = [];
function cleanForm(v) {
  const out = [], n = x => (Number.isInteger(x) && x >= 0 && x <= FORM_MAX ? x : 0);
  if (!Array.isArray(v)) return out;
  for (const r of v.slice(0, 64)) {
    if (!r || typeof r !== 'object' || Array.isArray(r) || typeof r.k !== 'string' || !FORM_KEY.test(r.k) || out.some(o => o.k === r.k)) continue;
    const rec = { k:r.k, w:n(r.w), d:n(r.d), l:n(r.l), last:'' };
    const last = typeof r.last === 'string' && /^[WDL]{1,5}$/.test(r.last) ? r.last : '';
    if ([...'WDL'].every(x => last.split(x).length - 1 <= rec[x.toLowerCase()])) rec.last = last;   // never more of a result in the five than in the counts
    const sc = Array.isArray(r.sc) && r.sc.length === 2 && r.sc.every(x => Number.isInteger(x) && x >= 0 && x <= FORM_SCORE) ? r.sc : null, vs = formVs(r.vs);
    if (sc && vs && rec.last && rec.last.slice(-1) === formRes(sc[0], sc[1])) { rec.sc = [sc[0], sc[1]]; rec.vs = vs; }   // the latest game's score, only where it is the last result's
    out.push(rec);
    if (out.length === FORM_KEEP) break;
  }
  return out;
}
const formKey = t => (isNation(t) ? 'n:' + t.id : (t.custom ? 'm:' : 'c:') + (t.key || t.id));
function formOf(t) { const k = t ? formKey(t) : ''; return formRec.find(r => r.k === k) || { k, w:0, d:0, l:0, last:'' }; }
/* Full time (finishMatch): the result counted for My Team's side, once a match. The side you play is the human one; its team is My Team's
   club or country (myIs, src/ui-menus.js), in any category (Farnham Women is Farnham's). Returns 'W', 'D' or 'L', or null when nothing counts. */
function formMatch() {
  if (!M || M.formDone || !M.arcade || M.demo || M.auto || M.two || practice) return null;
  const me = M.side.findIndex(s => s.human), t = me >= 0 ? M.nat[me] : null;
  if (!t || typeof myIs !== 'function' || !myIs(t)) return null;
  M.formDone = true;
  const us = M.score[me], them = M.score[1 - me], res = formRes(us, them), k = formKey(t), vs = formVs(M.nat[1 - me] ? listName(M.nat[1 - me]) : '');
  const r = formRec.find(x => x.k === k) || { k, w:0, d:0, l:0, last:'' }, key = res.toLowerCase();
  r[key] = Math.min(FORM_MAX, r[key] + 1);
  r.last = (r.last + res).slice(-FORM_LAST);
  if (vs && us <= FORM_SCORE && them <= FORM_SCORE) { r.sc = [us, them]; r.vs = vs; } else { delete r.sc; delete r.vs; }   // the latest game's score and opponent
  formRec = [r, ...formRec.filter(x => x !== r)].slice(0, FORM_KEEP);
  save();
  return res;
}
function restore(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s)) return;
  readRecords(s.records);
  const hadPlayed = !!(s.settings && Number.isInteger(s.settings.played) && s.settings.played >= 0 && s.settings.played <= 99);
  cleanSettings(s.settings);
  settings.duels = true;
  if (Array.isArray(s.custom)) custom = s.custom.map(cleanTeam).filter(Boolean).slice(0, MAX_CUSTOM);
  if (Number.isSafeInteger(s.seasonSerial) && s.seasonSerial >= 0) seasonSerial = s.seasonSerial;
  if ('champHistory' in s) {
    champHistory = [];
    if (Array.isArray(s.champHistory)) for (const raw of s.champHistory.slice(-100)) {
      const c = cabinetClean(raw);
      if (c && !champHistory.some(old => old.id === c.id)) champHistory.push(c);
    }
    champHistory = cabinetTrim(champHistory);
  }
  if ('champ' in s) champ = s.champ == null ? null : cleanChamp(s.champ);
  if ('career' in s) career = s.career == null || typeof cleanCareer !== 'function' ? null : cleanCareer(s.career);
  if ('coach' in s) headCoach = s.coach == null || typeof cleanCoach !== 'function' ? null : cleanCoach(s.coach);   // a save from before Head Coach has none, and loads as it did
  if ('club' in s) clubJob = s.club == null || typeof cleanClub !== 'function' ? null : cleanClub(s.club);   // a save from before club mode has none, and loads as it did; an older build drops it
  if (typeof clubJobsFix === 'function') clubJobsFix(s.club != null);   // both jobs: one calendar, or two (src/club-call.js)
  const moved = new Map();                                 // league sides recoded as the league is read (importRecode, once the rest is read too)
  if ('importLeague' in s) importLeague = s.importLeague == null ? null : cleanImportLeague(s.importLeague, moved);
  if ('store' in s) storeBought = typeof cleanStore === 'function' ? cleanStore(s.store) : [];
  careerBests(career);
  if ('locker' in s) locker = typeof cleanLocker === 'function' ? cleanLocker(s.locker) : locker;   // medals, the ball and boots picked (src/locker.js); a save from before it has none
  if ('cup' in s) cup = s.cup == null || typeof cleanCup !== 'function' ? null : cleanCup(s.cup);   // a save from before the cups has none
  if ('form' in s) formRec = cleanForm(s.form);   // the games played as My Team; a save from before it has none, and a new game starts at nought (formRec's [])
  if ('profile' in s) profile = typeof cleanProfile === 'function' ? cleanProfile(s.profile) : profile;   // the age group, gender and look (src/profile.js); a save from before it has none
  if (typeof clubMoneySettle === 'function') clubMoneySettle(clubJob);   // a club saved before club money: the age group's money game (src/club-money.js), now the profile is read
  if ('cupTurn' in s) cupTurn = Number.isInteger(s.cupTurn) && s.cupTurn >= 0 && s.cupTurn <= 9999 ? s.cupTurn : 0;
  if (typeof importRecode === 'function') importRecode(moved);   // after everything that holds a side: a recoded league side is followed into the career, the championship, a cup, My Team, the picks and its record
  if (settings.myClub && typeof myClubFind === 'function' && !myClubFind(settings.myClub)) settings.myClub = null;   // a My Team since deleted, or its league removed: no club again (Farnham for a save from before 1.10: myClubLegacy)
  retainCompletedSeason(champ);
  if (typeof cupRetain === 'function') cupRetain(cup);
  if (!hadPlayed && (settings.tut.length > 0 || champ)) settings.played = EARLY.games;   // a save from before the gentler start has already been played
}
function load() {
  try { if (typeof playersBoot === 'function') playersBoot(); } catch (e) { /* the index is settled at the next launch */ }   // several players (src/players.js): any change cut short settled first, from tryline.v1's own who
  try {
    const raw = localStorage.getItem(STORE);
    profileFirst = !raw;                                     // no save at all: a first launch (storage that throws is not one: nothing could be kept)
    if (!profileFirst && typeof playersFresh === 'function' && playersFresh()) profileFirst = true;   // an added player not yet set up (src/players.js)
    if (raw) restore(JSON.parse(raw));
  } catch (e) { /* missing, blocked, or not JSON: keep a fresh game */ }
  settings.duels = true;
}
/* The write itself, with the settings to keep: save()'s own, or a drill's snapshot (drill-demo.js: Watch How seen, written while save() stands down). */
function saveWith(s) {
  if (typeof playersLeaving !== 'undefined' && playersLeaving) return;   // a change of player is committed: the next player's save is in, and this page's globals are the last player's (src/players.js)
  if (typeof playersStale === 'function' && playersStale()) { playersGone(); return; }   // another tab or window has changed player since this page read the index: written from here, one player's game would go over another's (src/players.js, 20 Dec 2026)
  if (!M?.career || !M.careerDone || M.lockerDone) careerBests(career);
  if (typeof nativeMirror === 'function') nativeMirror();   // the Try Line app copies this save into Preferences once it is written (native.js)
  try { localStorage.setItem(STORE, JSON.stringify({ records:Object.keys(records).length?records:undefined, settings:s, champ, custom, champHistory, seasonSerial, career, importLeague, cup:cup || undefined, cupTurn:cupTurn || undefined, coach:headCoach || undefined, club:clubJob || undefined, store:storeBought.length ? { owned:storeBought } : undefined, locker:typeof lockerSaved === 'function' ? lockerSaved() : undefined, form:formRec.length ? formRec : undefined, profile:typeof profileSaved === 'function' ? profileSaved() : undefined, who:typeof playersOn === 'function' ? playersOn() || undefined : undefined })); } catch (e) { /* private mode, or full */ }   // who: the player this save is, once a phone has several (src/players.js); none on a phone with one, so its save is as it was
}
function save() {
  if (practice) return; // practice never writes settings, tutorial progress or a championship
  settings.duels = true;
  retainCompletedSeason(champ);
  if (typeof cupRetain === 'function') cupRetain(cup);
  saveWith(settings);
}
const tutSeen = id => settings.tut.includes(id);           // has this device had the moment's tutorial (or its first time with Hints off)?
function tutMark(id) { if (!tutSeen(id)) { settings.tut.push(id); save(); } }
function tutReset() { settings.tut = []; settings.helped = []; save(); }
const tipSeen = id => settings.tips.includes(id);          // has this device already heard this coach line?
function coachMark(id) { if (!tipSeen(id)) { settings.tips.push(id); save(); } }


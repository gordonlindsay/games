/* =========================================================
   Head Coach (Stage 1): you run a national side over a four-year cycle by picking its players, and nothing else (the owner, 2026-12-20:
   "Start with international only. Slightly different approach with squad management rather than financial transfer", then "Yes, build
   it"). No money in the national job: no fees, wages or transfers; club mode's money (the owner, 2026-12-21, a made-up coin) lives only
   in club files (src/club-money.js; tools/coach.mjs section 9b). The men and what changes them are in src/coach-squad.js, their names in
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
     (Instant since Stage 2) played it by simMatch on the same blend, and since Stage 4 by the match model (below). The engine reads the
     blend as any side's abilities, so nothing else changes in it. In a played Test (M.hc) only: the kicker you pick takes your goal kicks
     at his own Kicking (careerKicker, careerGoalNat), the star traits go to the named men (hcStarsOf, traitsArm), each man's tries,
     tackles and goals are counted for his form (pressCredit), and the scorebug's names are your men's (squadName). Every such hook reads M.hc, which only a Head Coach Test sets.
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
   Stage 2 (Head Coach v2, the owner's decisions of 21 Dec 2026: fair layers and Skip Ahead):
   - A Test is Play (you play it) or Instant (straight to the score: today's Sim, renamed). The job remembers the last (hc.layer). Watch
     came in Stage 5 (src/coach-watch.js). Since 26 Dec 2026 the three are a slider, on Watch until it is moved (hcLayerOf).
   - Instant is seeded per fixture (hcSeedFor: the job's seed, the year, the window and the round), so the same fixture with the same seven
     is the same result, every time; the whole of its recording (the round's other fixtures, form, fitness, the player of the match) draws
     from that stream too. The result is locked at kick-off: a Test once started can never be played again, nor simmed instead.
   - A played Test writes hc.live at kick-off ({ kind, round, us, them, ut, tt, t, s }: the score so far, your side first, t the share of the
     match played, s the sheet), checkpointed at each score, at half time, when the app goes to the back and on a quit. Leaving it early
     (Quit, the app closed, a crash) finishes it without you (hcResolveLive): the fixture's seeded match (simMatch until Stage
     4; since, the match model played on from the checkpoint and its score), what each side scored in the time left (the last play of the
     half left the other side's alone) added to the checkpointed score, recorded as Instant is, with a line on its card saying so. On quit
     at once; otherwise as the game next loads.
     Instant is refused while hc.live stands.
   - The Easy edge is off in a Head Coach Test (edgeOn, src/edge.js): the chosen difficulty still applies.
   - Skip Ahead (hcSkip): to the next Test, the end of the window, the end of the year, or 1 to 5 years, as Instant in bulk. Pick For Me
     picks, Instant plays, close seasons run themselves, and the Full Game's refusals stop it as they stop a tap (hcAnnounce, hcSim,
     hcAdvance, hcNewYear). It stops early (each switchable, hc.skip.stops): a World Cup Squad Day, a man earning a star trait, the
     captain retiring, a target missed in two windows running. It saves once a year and once at the end, and returns its summary.
   Stage 3 (the owner's decisions of 21 Dec 2026: talks, comments and growth; the plan's PR 1, docs/head-coach/):
   - Your words move form and mood, never the result directly. The mood's whole part in the side's abilities stays within HC.mood (0.04)
     either way: the squad's form, the carry from your last full-time words (hc.talk.v) and a half-time talk all go through hcBlendOf's
     one clamp.
   - Both are asked on a pop-up set as a scene, full time only when there is something worth saying (the owner, 25 Dec 2026: src/coach-talk.js).
   - Half time, in a Test you play (Kids too): one of Keep Going, Lift It or Not Good Enough (hcHalfTalk). The score decides which suits
     (hcTalkFit): the right one usually lifts the second half, the wrong one usually costs it, and any of them can backfire. Drawn from the
     fixture's own seed, so the same words in the same Test always land the same way.
   - Full time, after a Test you play right through (Kids too; never Instant, nor a Test finished without you): Praise, Demand More, or A
     Quiet Word with one of the seven (hcComment), or nothing at all. Praise and Demand More set the mood for the next Test (hc.talk.v);
     a quiet word moves that man's form, judged on how he played (its backfire, with him already out of form as far as he goes, the
     next Test's mood). Praise straight after praise counts for half, and so does a second
     quiet word in a row with the same man, Test to Test: the half-time talk in between never resets it (Keep Going straight after Praise
     counts for half too).
   - Growth: each man's starts under Play (sp) and Watch (sw) this year speed his growth (hcGrowth, coach-squad.js); Instant adds nothing,
     Kids counts neither. hcSim('watch') is the seeded Test Watch shows with no input (the Instant result, src/coach-watch.js), credited
     as Watch: the tools' stand-in for a Test watched through.
   - Each man's tallies (t: tries, tackles, goals, player of the match) from his Tests: the deeds of a played one (pressCredit), the player
     of the match of any.
   Stage 4 (the owner's decisions of 21 Dec 2026; the plan's PR 2, docs/head-coach/): the match model behind Instant (src/coach-model.js).
   - Your own Tests that you do not play right through (Instant, Skip Ahead, Watch's Test, a Test left early) are played by modelMatch: a
     match of possessions and phases between your seven as they are today and the other nation's row, from the fixture's seed, so it is still
     the same result for the same fixture and seven, every time (and Stage 5's Watch, with no input, shows that very match). Stamina and the
     star traits count in it; a World Cup knockout level at full time goes to golden point, its first score winning it. Every other fixture
     (the round's other matches, the cups engine's) stays on simMatch.
   - Form, the tallies and the player of the match come from what each player did in it (hcFormPlayed, the rule a played Test uses), not a
     roll on his rating and the result (hcFormSimmed, gone).
   - A season's tiredness: each man's starts in a row (rs), reset by a Test off, a new window and the close season; the model tires a man who
     has started more than HCM.load.from in a row a little faster. Never counted on Kids.
   The match-day sheet (the owner's report of 22 Dec 2026: "Squad selection is off ... on match days they can't be swapped (or at least it's
   not intuitive). Players then tire and lose. Pick for me didn't work"):
   - Fitness comes from each man's run of starts in a row (hcFitOf, coach-squad.js): Tired at his 3rd start running (so his next would be
     his 4th), Spent from his 4th, Fresh again after a Test off; slight (HC.fit). Before, one start made a man Tired, so after one Test
     nearly the whole seven was, and Pick For Me kept them (Tired cost less than the next man's gap); now Pick For Me rests a Tired or
     Spent man for a fresh one close to him (HC.rest).
   - Two ways to pick, and the sheet shows which: Pick For Me (its button pressed, no sheet set) picks the seven afresh for every Test,
     resting the tired, with your captain and kicker kept while in it (hc.pref); a seven you change by hand (hc.sheet) stays yours from Test
     to Test in the window until you press Pick For Me (hcCarry). The review of 22 Dec 2026 found the first build put a hand-picked seven
     back to Pick For Me's after every Test, saying so only to a screen reader and tagging the player taken out Rested, which is the owner's
     own complaint ("I select ... but then on match days"). Nothing changes unseen: a carried seven loses a player with a knock to the
     bench's best fit at that shirt, and the sheet opens saying so, and who in it is Tired or Spent; Pick For Me's seven says who it rested
     (hcRested: only the Tired and Spent), and Pick For Me always answers how many changes it made.
   - Changes are swaps that keep seven (hcSwapMen): two starters trade shirts, or a bench player comes on for a starter.
   - A club's (src/club.js) is the same sheet on the job in use (hcJob): its bench is the whole squad not in the seven, up to 17; your seven
     carries from game to game until the season ends; and its fitness is the club's own (clubFitness): a start never tires a man, so
     Rested there is one due a rest after a long run of starts (clubDue), or still Tired from a knock, left out.
   Stage 6a (the owner's decisions of 21 Dec 2026: the Under-20s, ageing and retirement; the plan's PR 4, docs/head-coach/). The helpers are
   coach-squad.js's (youthIntake, youthPromote, retireRoll), taking any job, for club mode later:
   - The Under-20s (hc.youth): up to 8 young players aged 17 to 20, outside the pool, so never in a squad. A new job starts with four (17 to
     20). Each close season they grow half as fast again as an uncapped senior, play a season of their own (five games: one line, "Won 3 of
     5", and their player of the year, hcYouthSeason), and up to three new ones join, aged 17 or 18, while the list has room.
   - Promotion: on the close season's screen you pick up to three to promote (hc.report.up, hcYouthPick); at 21 a player not promoted
     leaves. With the pool full (HC.max, picks counted), a promotion releases a senior of your choice (the owner's "Offer a swap", 22 Dec
     2026: hc.report.rel, [[his id, the senior's id]], the chooser in src/ui-coach.js; Cancel picks nobody). All of it happens as you press
     Start Year (hcYouthOn: each one released as the player paired with him joins), and then, if the pool is still short of HC.pool,
     today's academy fills the gap. Skip Ahead promotes as Pick For Me would (hcYouthAuto: the gap first, then anyone who would be one of
     his shirt's three, then any three-star youngster, with the pool full releasing for him the weakest senior who is neither the best at
     his shirt nor your captain, nor one whose going leaves his shirt below three), unless you have picked already; its summary lists who
     was released.
   - Retirement: each player has a hidden peak age (pk, 33 to 35). At each close season, after everyone is a year older, retireRoll decides
     who retires at the end of the coming season, and his sheet says "Thinking of Retiring" (rt) all season; at the next close season he goes.
     35% after the season he plays at pk, 60% after pk+1, always after pk+2, and nobody plays past 37 (the owner, 26 Dec 2026:
     "Retirement should be closer to 35 than 30"; two years younger until then). A man forced out by his age with no
     warning (a save edited by hand) still goes. The age the close season shows for a retired player is his last
     season's (before Stage 6a, the age he would have been).
   - Skip Ahead also stops for a three-star youngster joining the Under-20s, and its summary lists who was promoted.
   - All of it from the job's seed and the year (hcYearSeed), so Skip Ahead and a save always give the same intake and the same warnings.
   - Kids: the owner's decisions say nothing of the Under-20s or retirement on Kids, so Kids stays as it was: no Under-20s and no warnings
     shown, its own odds (after the season at 33, 34 or 35) and its own academy at every close season. Kids' odds are rolled a season ahead like the warnings, and
     a warning is kept either way, so switching Kids on or off mid-career never retires an unwarned player on the adult game nor keeps a
     warned one (the review of Stage 6a). A list already held waits as it is on Kids (no ageing, growth, intake or promotion); Start Year
     on Kids promotes nobody, and a 21-year-old still goes.
   - An older save: each player's pk from the seed and his id, the same as a new job's would be; his warning rolled as the last close
     season would have; no Under-20s until the next close season brings its first intake.
   Stage 6b (the owner's decisions of 21 Dec 2026, "Rival sides rise and fall over the years and have their own youth"; the plan's PR 5,
   docs/head-coach/): the rival nations move, in the job only (hc.world, below).
   - Each close season every rival nation of the job's category drifts (driftRow, src/drift.js, the rule club mode's rival clubs use): 30%
     of the way back to its own rating as the game gives it, plus its academy's pull, plus a year's seeded luck. Its academy (0 to 2, 1 the
     usual) is drawn from the job's seed at the start and again at the close of every World Cup year, so a nation's good crop lasts a cycle.
   - The job keeps each rival's drift in pips (hc.world.dr, fractions too) and its academy (hc.world.ac); a window's copies of the rivals
     are whole pips (abilitiesFor on the nation's own shape, so a quick side stays quick), never under 72 (HC_WORLD.floor) and never more
     than HC_WORLD.span pips from the nation's own rating. Quick Match, Career, the cups outside the job and ALL_TEAMS never change, and
     your own nation is your men (realSide still leaves t.hc alone).
   - The close season's screen says who moved (a rival up or down a point on the cards, your Championship's first) and one line of youth
     news (hc.report.world).
   Tactics (the owner, 26 Dec 2026: "Formation should allow basic tactics ie attack, neutral, defence. Push via a certain area ... Pass v kick v
   run"): a shape, a push and a style (HC_TAC, src/coach-model.js), set on the job (hc.tac, hcTacSet) and kept from match to match, a club's
   apart from the nation's. Instant and Skip Ahead play with them from kick-off, Watch starts from them and can change them at any time
   (hcWatchTac, src/coach-watch.js), and a match finished without you goes on with those in force. A job that has never set any has none, the
   default, and plays every match as it did before. A match you Play has no part in them yet (the owner: Watch and Instant first). Kids have none.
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
const HC_LAYERS = ['play', 'watch', 'instant'];        // the team page's slider (src/ui-coach-tactics.js), kept with the job (hc.layer)
/* The slider as a save has it: Watch until it is moved (the owner, 26 Dec 2026: "It should be watch by default", and then his last choice). Every job saved
   before then says Play, chosen or not, so Play counts only where it was chosen since (hc.chose: the slider moved to it, or a match played). */
const hcLayerOf = c => (HC_LAYERS.includes(c.layer) && (c.layer !== 'play' || c.chose === true) ? { layer:c.layer, ...(c.layer === 'play' ? { chose:true } : null) } : { layer:'watch' });
const hcLayerTo = (hc, k) => { hc.layer = k; if (k === 'play') hc.chose = true; else delete hc.chose; };   // the slider moved, or a match gone into
/* Skip Ahead: where it can go (the next Test, the window's end, the year's end, or 1 to 5 years), and the moments it stops for, each
   switchable and on to start with. */
const HC_SKIP_TO = ['test', 'window', 'year', 1, 2, 3, 4, 5];
const HC_STOPS = { world:K_('World Cup Squad Day'), star:K_('A Special Skill Earned'), captain:K_('Captain Retiring'), target:K_('Target Missed Twice'), youth:K_('A 3-Star Youngster') };
const HC_STOP_LINES = { world:K_('Stopped for the World Cup Squad Day'), star:K_('{0} has earned a special skill'), captain:K_('Your captain, {0}, has retired'),
  target:K_('Target missed twice running'), targets:K_('Target missed {0} times running'), locked:K_('The Full Game is needed to go on'), youth:K_('{0} joins the Under-20s with three stars') };
const HC_U20_GAMES = 5;                                // the Under-20s' season (Stage 6a): five games, one line
/* Stage 3: the half-time talk's three choices and the full-time words (Nothing is not a button: Next says nothing). */
const HC_HALF = { keep:K_('Keep Going'), lift:K_('Lift It'), demand:K_('Not Good Enough') };
const HC_SAY = { praise:K_('Praise'), push:K_('Demand More'), word:K_('A Quiet Word') };
/* step: what one talk moves the mood (-1 to 1, so 0.5 is half of HC.mood, 0.02 on every ability); spill: what a quiet word's backfire with
   a player already out of form as far as he goes takes off the next Test's mood (0.01 on every ability, about one player's form step
   shared over the seven); odds: the chance it lands [up, down] as it
   suits the moment, so every choice can backfire, the right one rarely; salt: each choice's own draw from the fixture's seed. */
const HC_TALK = { step:0.5, spill:0.25, odds:{ right:[0.6, 0.1], even:[0.3, 0.25], wrong:[0.1, 0.55] },
  salt:{ keep:0x1b873593, lift:0x2c1b3c6d, demand:0x297a2d39, praise:0x5e2d58d9, push:0x6b43a9b5, word:0x165667b1 } };
/* What a quiet word's reaction says, and a repeat's note; every other talk's are src/coach-talk.js's. */
const HC_TALK_LINES = { spill:K_('That went down badly with the squad.'), twice:K_('Praise twice running counts for half.'), wordUp:K_('{0} takes it on board.'), wordDown:K_('It unsettles {0}.'),
  wordNone:K_('{0} just nods.'), wordTwice:K_('A second quiet word in a row counts for half.') };
let hcHush = false;                                    // Skip Ahead under way: the steps' saves stand down, and it saves once a year
const hcSave = () => { if (!hcHush) save(); };
const hcLocker = id => { if (typeof lockerEvent === 'function') lockerEvent(id, true); };   // a season's, never one match's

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
/* Club 3 (src/club-call.js): a national job the Call gave (via 'club', base: the club season its year 1 falls in) shares one calendar with the
   club. Each step of either job is refused out of turn (clubTurnOk: Announce Squad, Play, Instant, Continue), a Test week's club game plays
   itself once its Test is in the book (hcWeekAfter: played, watched, simmed or left), Start Year N starts both (hcNewYear), and Skip
   Ahead is the club's, which runs both. A national job started directly is as it was.
   Club mode (Club 2, src/club.js): a club job (clubJob, the save's field club) is shaped as this one is (pool, nid, squad, sheet, pref, layer,
   live, skip, talk, seed, year, stage), so the team sheet, a game (a Test here), the talks, the checkpoint of a game left early and the men's
   rules (coach-squad.js) run on it unchanged. hcJob() is the job in use: a game's own while one is under way (M.hc.club), else the club while
   club mode's screens are up (hcClubMode, set by src/ui-club.js and cleared by the national hub), else the national job (headCoach). The
   national job's own steps (Squad Day, a window's end, the close season, Skip Ahead) read headCoach alone. */
let hcClubMode = false;
const hcIsClub = hc => !!(hc && Array.isArray(hc.chain));
function hcJob() {
  const club = typeof clubJob !== 'undefined' ? clubJob : null;
  if (M && M.hc && typeof M.hc.club === 'boolean') return (M.hc.club ? club : headCoach) || null;
  return (hcClubMode ? club : headCoach) || null;
}
const hcOpen = (hc = hcJob()) => (hcIsClub(hc) ? typeof clubOpen !== 'function' || clubOpen() : typeof storeHas !== 'function' || storeHas('coach') || (typeof storeCoachFree === 'function' && storeCoachFree()));   // the Full Game's, or year 1's Championship (a club's: its first six league games, clubOpen)
const hcLocked = () => typeof storeLive === 'function' && storeLive() && !hcOpen();
/* A new job (not yet saved): o = { nat, cat, seed }. The pool is made from the seed; its first window opens at Squad Day. */
function hcNew(o) {
  const cat = o && o.cat === 'women' ? 'women' : 'men';
  const nat = hcNationOf(o && o.nat, cat) || hcDefaultNation(cat);
  if (!nat) return null;
  const seed = o && Number.isInteger(o.seed) ? o.seed >>> 0 : Math.floor(rnd()*4294967296) >>> 0;
  const { men, nid } = hcPoolNew(nat, seed);
  const hc = { cat, nat:nat.id, seed, year:1, win:'champ', stage:'squad', pool:men, nid, squad:null, sheet:null, pref:{ c:null, k:null }, season:null, tests:null, cup:null,
    target:null, history:[], trophies:[], totals:{ tests:0, won:0, drawn:0, lost:0, debuts:0 }, report:null, layer:'watch', live:null, skip:hcSkipClean(null), talk:hcTalkClean(null), youth:[] };
  hcYouthStart(hc, nat);
  hc.world = hcWorldNew(hc);                           // Stage 6b: the rivals where the game rates them, their academies drawn
  hcOpenWindow(hc);
  return hc;
}
/* Stage 6a, a new job: year 1's warnings (who retires at its end) and its first Under-20s, HC.u20.start of them aged 17 to 20, from the
   job's own stream for year 0. On Kids no Under-20s (Kids as it was). */
function hcYouthStart(hc, nat) {
  const seed = hcYearSeed(hc, 0);
  for (const m of hc.pool) m.rt = hcWarnRoll(m, seed, hcKidsOn());
  if (!hcKidsOn()) youthIntake(hc, { n:HC.u20.start, row:hcRow(nat), nat:nat.id, ages:[HC.u20.ages[0], HC.u20.out - 1], seed });
}
function hcStart(o) {                                  // Start on the new job's screen
  if (practice) return null;
  const hc = hcNew(o); if (!hc) return null;
  headCoach = hc; hcLast = null;
  save();
  return hc;
}
function hcEnd() { if (practice) return; if (headCoach && headCoach.via === 'club' && typeof clubNationGone === 'function') clubNationGone(); headCoach = null; hcLast = null; save(); }   // a new job, or Start Fresh (the club carries on, Club 3)
const hcTurn = hc => typeof clubTurnOk !== 'function' || clubTurnOk(hc);   // both jobs: this job's turn in the one calendar (src/club-call.js)
/* Both jobs: a Test of the nation's is in the book, however it was played (Play, Watch, Instant, or left and finished without you), so its
   week's club game plays itself (clubWeekSweep, src/club-call.js), and the Test's card tells of it. */
const hcWeekAfter = hc => { if (!hcIsClub(hc) && typeof clubWeekSweep === 'function') clubWeekSweep(); };

/* ---------- a window ---------- */
function hcChampNew(hc, me) {                          // the nation's six as a season: the weakest first and the strongest last, as newChamp
  const cat = hcCat(hc), five = natGroup(hc.nat, cat).filter(t => t.id !== hc.nat && !t.legend).map(t => hcRival(hc, t, cat)).slice(0, 5);
  if (five.length < 5) return null;
  const ranked = five.map((t, i) => ({ i:i + 1, r:rateOf(t) })).sort((a, b) => a.r - b.r || a.i - b.i);
  const order = [0, ranked[4].i, ranked[3].i, ranked[2].i, ranked[1].i, ranked[0].i];
  return { user:0, teams:[me, ...five], round:0, fixtures:roundRobin(order), results:[], id:'coach-' + Date.now().toString(36) + '-' + hc.year.toString(36) };
}
function hcTestsNew(hc, me) {                          // three sides from beyond the six, drawn now, weakest first
  const cat = hcCat(hc), six = new Set(natGroup(hc.nat, cat).map(t => t.id));
  const three = shuffle(hcNations(cat).filter(t => !six.has(t.id) && t.id !== hc.nat)).slice(0, HC_SUMMER.tests).map(t => hcRival(hc, t, cat))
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
  else if (hc.win === 'world') hc.cup = K ? K.cupNew('world', { user:me, cat:hcCat(hc), year:hc.year, rival:t => hcWorldOf(hc, t) }) : null;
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
  if (hcIsClub(hc)) return typeof clubAhead === 'function' ? clubAhead(hc) : null;   // a club's next league game (src/club.js)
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
/* Kids is Pick For Me, no knocks and nobody tired from the moment it is switched on, not from the next Test (the review, 2026-12-20): every
   knock served, everyone Fresh (since the team sheet's review of 22 Dec 2026 nobody's run of starts counts on Kids; before, nobody past
   Tired), a sheet picked by hand dropped and, on Squad Day, the 12 Pick For Me's. True when anything changed. */
const hcKidsOn = () => typeof kidsLevel === 'function' && !!kidsLevel();
function hcKids(hc) {
  hc = hc || hcJob();
  if (!hc || !hcKidsOn() || !Array.isArray(hc.pool)) return false;
  let moved = false;
  for (const m of hc.pool) { if (m.knock) { m.knock = false; moved = true; } if (m.fit > 0) { m.fit = 0; moved = true; } }   // nobody's run counts on Kids: everyone Fresh
  if (hc.sheet) { hc.sheet = null; moved = true; }
  if (moved && hcIsClub(hc)) clubSquadSync(hc);        // nobody knocked now: the call-ups are the best again (Club 3)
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
  if (practice || !hc || hc.stage !== 'squad' || !hcOpen(hc) || !hcTurn(hc)) return false;
  if (ids != null && !hcSquadOk(hc, ids)) return false;
  if (ids && !hcKidsOn()) hc.squad = ids.slice();
  hcKids(hc);
  if (!hcSquadOk(hc, hc.squad)) hc.squad = hcSquadPick(hc);
  hc.stage = hcAhead(hc) ? 'tests' : 'done';
  hc.sheet = null;
  hcSave();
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
/* The window's last Test is next: a Championship's 5th round, the Summer Tests' last, a World Cup final. */
function hcLastTest(hc) {
  const f = hcAhead(hc); if (!f || f.kind === 'club') return false;   // a club's season has no last Test: Pick For Me there rests by its own rule (clubPickSeven)
  if (f.kind === 'champ') return f.round >= 4;
  if (f.kind === 'summer') return f.round >= hc.tests.fixtures.length - 1;
  const K = careerCups(), x = K && hc.cup ? K.cupFixture(hc.cup) : null;
  return !!(x && x.ko && x.label === 'Final');
}
/* Each of the sheet's seven out of position, by shirt: what the side gains by it today in rating points (hcSwitches), null for cover, where nobody
   who plays there is free. Pick For Me's own are always a gain or cover (hcPickSeven); a seven of yours is what you make it. */
function hcOutNow(hc, s) {
  const read = hcIsClub(hc) && typeof clubPickVal === 'function' ? clubReadOwed(hc, m => s.xi[m.pos - 1] === m.id) : (m, n) => hcPickVal(m, n, !hcLastTest(hc));
  return new Map(hcSwitches(s.xi.map(id => hcMan(hc, id)), hcSquadMen(hc), read).flatMap(w => w.out.map(n => [n, w.d])));
}
function hcPickForMe(hc) {                             // the seven, captain and kicker Pick For Me makes from the 12
  const men = hcSquadMen(hc), xi = hcIsClub(hc) && typeof clubPickSeven === 'function' ? clubPickSeven(men, clubReadOwed(hc)) : hcPickSeven(men, !hcLastTest(hc));   // a club's: a man on a long run of starts rested where another is close (src/club.js); a nation's: no rest margin in a window's last Test
  for (let s = 1; s <= HC.xi; s++) if (!xi[s - 1]) xi[s - 1] = men.filter(m => !xi.includes(m)).sort((a, b) => hcRating(b, s) - hcRating(a, s))[0] || null;   // more knocked than the 12 can cover: one plays on
  if (hcIsClub(hc)) { const owed = clubAskOwed(hc), held = new Set(owed.map(m => m.id)); for (const m of owed) if (!xi.includes(m) && men.includes(m)) { const i = clubAskShirt(xi, m, held); if (i >= 0) xi[i] = m; } }   // a promise due in this game kept (src/club-ask.js): the seven is picked round them (clubReadOwed), so this is for two owed the same shirt
  const ids = xi.map(m => m && m.id);
  return { xi:ids, c:(hcPickCaptain(xi) || {}).id, k:(hcPickKicker(xi) || {}).id };
}
/* The sheet for the next Test: the one set, else Pick For Me's with the captain and kicker you last picked yourself where they are in its
   seven (hc.pref: a choice made once stays for every Test, the review, 2026-12-20). On Kids, Pick For Me's alone. */
function hcSheet(hc) {
  hc = hc || hcJob();
  if (!hc) return null;
  const kids = hcKidsOn();
  if (!kids && hc.sheet && hcSheetOk(hc, hc.sheet)) return { xi:hc.sheet.xi.slice(), c:hc.sheet.c, k:hc.sheet.k };
  const s = hcPickForMe(hc), p = hc.pref;
  if (!kids && p) { if (s.xi.includes(p.c)) s.c = p.c; if (s.xi.includes(p.k)) s.k = p.k; }
  return s;
}
/* Pick For Me on the team sheet: its seven, captain and kicker, picked afresh for every Test from now (no sheet set), and your own picks of
   captain and kicker forgotten. */
function hcAuto() {
  const hc = hcJob();
  if (practice || !hc || hc.stage !== 'tests') return false;
  hc.pref = { c:null, k:null }; hc.sheet = null; delete hc.away;
  save();
  return true;
}
/* After a Test (hcRecord): a seven set by hand carries into the window's next Test (Pick For Me's is picked afresh). A player in it with a
   knock goes off for the fittest cover, the bench's best at that shirt today, the captain and kicker following as a swap's do (yours kept
   while in the seven; else the armband stays, and the boot goes to the best kicker). hcCarried says what it did, for the sheet's note: the
   Test it is for, and each [off, on] (ko a knock; at a club, up one called up and back one home again, below), kept by the job, so a club's game never wipes the nation's; and only while the sheet is still the
   seven it carried (the review of 23 Dec 2026: after a swap, a skip or Kids it spoke for a seven begun since), so an Undo brings it back. On Kids, at a window's end (a club's
   season's), or with no cover, no sheet: Pick For Me's.
   A club's (Club 3): a player of your seven called up for a Test week is covered as a knock is, and has the shirt back once home, as long as
   the cover still wears it (hc.away: [[off, on]], in the save while anyone is; without it one Test week put a hand-picked club seven back
   to Pick For Me's for the rest of the season). */
const hcCarriedBy = new WeakMap(), hcCarried = (hc = hcJob()) => { const r = hc && hc.sheet && hcCarriedBy.get(hc); return r && r.xi === hc.sheet.xi.join() ? r : null; };
function hcCarry(hc) {
  let arm = null;
  const s = hc.sheet, f = hcAhead(hc), was = hc.away || [], last = hcCarried(hc), had = f && last && last.at === f.kind + ':' + f.round ? last : null;   // had: carried once already for this game, then a player given it off
  hcCarriedBy.delete(hc);
  hc.sheet = null; delete hc.away;
  if (!s || !f || hcKidsOn()) return;
  const xi = s.xi.slice(), ko = had ? had.ko.slice() : [], up = had ? had.up.slice() : [], back = had ? had.back.slice() : [], rest = [], in12 = id => (hc.squad || []).includes(id), away = [];
  // a club's (Club 3): one called up who is back takes the shirt from whoever covered for them, while the cover still has it
  for (const [off, on, led] of was) {                  // led: who had the armband as well, until then (clubAskSeat)
    const i = xi.indexOf(on); if (i < 0 || xi.includes(off) || !hcMan(hc, off)) continue;
    if (in12(off) && hcFree(hcMan(hc, off))) { xi[i] = off; back.push([on, off]); if (led) arm = off; } else away.push(led ? [off, on, led] : [off, on]);
  }
  for (let i = 0; i < xi.length; i++) {
    if (in12(xi[i]) && hcFree(hcMan(hc, xi[i]))) continue;
    const b = hcSquadMen(hc).filter(m => hcFree(m) && !xi.includes(m.id)).sort((x, y) => hcRating(y, i + 1) - hcRating(x, i + 1) || x.id - y.id)[0];
    if (!b) continue;
    const p = away.find(q => q[1] === xi[i]);          // the cover hurt or called up as well: the shirt is still the first one's to come back to
    const off = hcIsClub(hc) && clubAskOff(hc, xi[i]);   // given the game off (src/club-ask.js): covered, and the shirt back after it
    if (p) p[1] = b.id; else if (off || !in12(xi[i])) away.push([xi[i], b.id]);
    (off ? rest : in12(xi[i]) ? ko : up).push([xi[i], b.id]);
    xi[i] = b.id;
  }
  const men = xi.map(id => hcMan(hc, id)), p = hc.pref || {};
  const next = { xi, c:p.c != null && xi.includes(p.c) ? p.c : arm != null && xi.includes(arm) ? arm : xi.includes(s.c) ? s.c : hcPickCaptain(men).id, k:p.k != null && xi.includes(p.k) ? p.k : hcPickKicker(men).id };
  if (!hcSheetOk(hc, next)) return;
  hc.sheet = next;
  if (away.length) hc.away = away;
  hcCarriedBy.set(hc, { at:f.kind + ':' + f.round, xi:xi.join(), ko, up, back, rest });
}
function hcSheetMen(hc, s) { return { xi:s.xi.map(id => hcMan(hc, id)), c:hcMan(hc, s.c), k:hcMan(hc, s.k) }; }
function hcSheetSet(s) {
  const hc = hcJob();
  if (practice || !hc || hc.stage !== 'tests' || !hcSheetOk(hc, s)) return false;
  hc.sheet = { xi:s.xi.slice(), c:s.c, k:s.k };
  save();
  return true;
}
/* The match-day sheet's one change (src/ui-coach.js; the owner, 22 Dec 2026: "Allow a drag and drop swap in or out"): two of the 12 (at a
   club, of the squad) trade places. Two starters swap shirts; a starter and a bench player swap in and out, the bench player taking the starter's shirt. It always
   keeps seven: two bench players never swap, and a knocked player never comes on. The captain and the goal kicker follow: one you picked
   yourself (hc.pref) keeps the armband or the boot while in the seven; a captain Pick For Me picked keeps the armband while still in
   the seven, else it goes to Pick For Me's choice among the new seven (the most caps); a kicker Pick For Me picked is always the new
   seven's best kicker today, so a fly-half brought on takes the kicks unless you chose a kicker. The sheet then is yours for this Test (hc.sheet). { on, off, swap } (ids: who came on and went off, or the two who swapped shirts), or null when it cannot be. */
function hcSwapMen(a, b) {
  const hc = hcJob(), s = hc && hc.stage === 'tests' && !practice ? hcSheet(hc) : null;
  if (!s || a === b || !(hc.squad || []).includes(a) || !(hc.squad || []).includes(b)) return null;
  const ia = s.xi.indexOf(a), ib = s.xi.indexOf(b);
  if (ia < 0 && ib < 0) return null;                   // two from the bench: nobody goes off
  if ((ia < 0 && !hcFree(hcMan(hc, a))) || (ib < 0 && !hcFree(hcMan(hc, b)))) return null;   // a knocked player never comes on
  const before = { c:s.c, k:s.k, xi:s.xi.slice() };
  if (ia >= 0 && ib >= 0) { s.xi[ia] = b; s.xi[ib] = a; } else if (ia >= 0) s.xi[ia] = b; else s.xi[ib] = a;
  const men = s.xi.map(x => hcMan(hc, x)), p = hc.pref || {};
  const pc = p.c != null && s.xi.includes(p.c), pk = p.k != null && s.xi.includes(p.k);
  s.c = pc ? p.c : s.xi.includes(before.c) ? before.c : hcPickCaptain(men).id;   // the armband stays on a captain still in the seven
  s.k = pk ? p.k : hcPickKicker(men).id;
  if (!hcSheetSet(s)) return null;
  return ia >= 0 && ib >= 0 ? { swap:[a, b] } : { on:ia >= 0 ? b : a, off:ia >= 0 ? a : b };
}
/* Player id into shirt (1 to 7): swapped with the shirt they had, else in for the player there (hcSwapMen). True when it is done. */
function hcSwap(shirt, id) {
  const hc = hcJob(), s = hc && hcSheet(hc);
  if (!s || hc.stage !== 'tests' || !Number.isInteger(shirt) || shirt < 1 || shirt > HC.xi || !(hc.squad || []).includes(id) || !hcFree(hcMan(hc, id))) return false;
  if (s.xi[shirt - 1] === id) return hcSheetSet(s);
  return !!hcSwapMen(id, s.xi[shirt - 1]);
}
/* The sheet as it stands, for Undo on the match-day sheet: the sheet set (or none, Pick For Me's), the captain and kicker you picked, and the
   Test it is for (an Undo never reaches past a Test). */
function hcSheetSnap(hc = hcJob()) {
  const f = hc && hcAhead(hc);
  return { sheet:hc && hc.sheet ? { xi:hc.sheet.xi.slice(), c:hc.sheet.c, k:hc.sheet.k } : null, pref:{ c:null, k:null, ...(hc && hc.pref) }, away:hc && hc.away ? hc.away.map(p => p.slice()) : null, at:f ? f.kind + ':' + f.round : '' };
}
function hcSheetRestore(snap) {
  const hc = hcJob(), f = hc && hcAhead(hc);
  if (practice || !hc || hc.stage !== 'tests' || !snap || !f || snap.at !== f.kind + ':' + f.round || (snap.sheet && !hcSheetOk(hc, snap.sheet))) return false;
  hc.sheet = snap.sheet ? { xi:snap.sheet.xi.slice(), c:snap.sheet.c, k:snap.sheet.k } : null;
  hc.pref = { c:snap.pref.c ?? null, k:snap.pref.k ?? null };
  if (snap.away) hc.away = snap.away.map(p => p.slice()); else delete hc.away;
  save();
  return true;
}
/* The places a player picked up on the match-day sheet can go (hcPlaces, coach-squad.js), from the next Test's sheet: the seven and the bench. */
function hcSheetPlaces(id, hc = hcJob()) {
  const s = hc && hcSheet(hc); if (!s) return [];
  return hcPlaces(s.xi.map(x => hcMan(hc, x)), hcBench(hc, s), id);
}
/* The bench: the 12 (a club's whole squad) not in the seven, by their own shirt, then their rating there. */
function hcBench(hc, s) {
  s = s || hcSheet(hc);
  return hcSquadMen(hc).filter(m => !s.xi.includes(m.id)).sort((x, y) => x.pos - y.pos || hcRating(y, y.pos) - hcRating(x, x.pos) || x.id - y.id);
}
/* Who is resting: Tired or Spent (a run of starts in a row, so they started the last Test), fit, and not in this seven. Never a player
   who is Fresh: one left out for someone better is not resting (the review of 22 Dec 2026: a player brought on by hand and back on the
   bench next Test was tagged Rested after one start). At a club a start never makes a player Tired, so there it is one due a rest after a
   long run of starts, as its Pick For Me reads him (clubDue), or one still Tired from a knock. On Kids nobody's run counts, so nobody. */
function hcRested(hc, s) {
  hc = hc || hcJob(); s = s || hcSheet(hc);
  if (!hc || !s || hcKidsOn()) return [];
  const club = hcIsClub(hc);
  return hcSquadMen(hc).filter(m => ((m.fit | 0) > 0 || (club && clubDue(m))) && !s.xi.includes(m.id) && hcFree(m));
}
/* The armband or the boot to one of the seven, kept for every Test while they are in it (hc.pref). Under Pick For Me (no sheet set) it is
   only that: the seven stays Pick For Me's, picked afresh each Test; with a seven of your own it is set on it too. */
function hcLeaderSet(id, key) {
  const hc = hcJob(), s = hc && hc.stage === 'tests' && !practice ? hcSheet(hc) : null;
  if (!s || !s.xi.includes(id)) return false;
  if (hc.sheet) { s[key] = id; if (!hcSheetSet(s)) return false; }
  hc.pref = { c:null, k:null, ...(hc.pref || {}), [key]:id }; save();
  return true;
}
const hcCaptainSet = id => hcLeaderSet(id, 'c'), hcKickerSet = id => hcLeaderSet(id, 'k');
/* The two or three men a shirt can have from the 12, best first, with their rating there: the shirt picker. */
function hcShirtOptions(shirt, hc = hcJob()) { return hc ? hcShirtMen(hcSquadMen(hc), shirt).map(m => ({ id:m.id, rating:hcRating(m, shirt) })) : []; }
/* The squad's mood, -1 to 1: its form, the captain's counted twice. */
function hcMood(hc, s) {
  const men = hcSquadMen(hc), c = s ? hcMan(hc, s.c) : null;
  return men.length ? (men.reduce((a, m) => a + m.form, 0) + (c ? c.form : 0))/(men.length + (c ? 1 : 0)) : 0;
}
/* The mood a Test kicks off with: the squad's (hcMood), the carry from your last full-time words (hc.talk.v) and, at a club, what the ticket
   price does to a home crowd (clubTixMood, src/club-works.js) the last dilemma's answer (clubAskMood, src/club-ask.js) and its partnerships (clubPairMood, src/club-pairs.js), how its players feel (clubMoodTeam, src/club-mood.js) and the derby just played (clubDerbyMood, src/club-news.js), and what
   was said in an interview (hcIvMood, src/coach-interview.js), one sum held to -1 to 1, so its part in every ability stays within HC.mood. */
const hcMoodNow = (hc, s) => clamp(hcMood(hc, s) + hcTalkV(hc) + hcIvMood(hc) + (hcIsClub(hc) ? clubTixMood(hc) + clubIdeaMood(hc) + clubAskMood(hc) + clubPairMood(hc, s) + clubMoodTeam(hc, s) + clubDerbyMood(hc) : 0), -1, 1);
/* The seven's abilities with the mood they kick off with, or with mood (-1 to 1) where one is given: a half-time talk's, for what is left
   of a Test left after it (hcResolveLive). */
function hcBlend(hc, s, mood = null) { hc = hc || hcJob(); s = s || hcSheet(hc); const men = hcSheetMen(hc, s), b = hcBlendOf(men.xi, men.c, Number.isFinite(mood) ? clamp(mood, -1, 1) : hcMoodNow(hc, s)); return hcLift(hc, b); }
/* What the next game has on top of the blend: a club dilemma's rest (src/club-ask.js), and the session before it (trnLift, src/club-train.js). */
function hcLift(hc, b) { const up = hcIsClub(hc) ? clubAskStam(hc) : 0; if (up) b.stamina = clamp(b.stamina + up, 1, 5); return trnLift(hc, b); }
/* Your side for this Test: the window's copy (its name, kit and code) with the seven's abilities. hc marks it, so this week's real Form
   (realSide, src/results.js) never moves a squad of made-up men. */
const hcSideFor = (hc, f, s, mood = null) => ({ ...f.teams[f.user], ...hcBlend(hc, s, mood), hc:true });
/* The side as the seven you have picked would play now, for the hub's Overall (the nation's own row was shown until Head Coach v2): the
   next Test's sheet while there is a 12, else Pick For Me's seven from the whole pool with its captain, the squad's mood level. */
function hcSevenSide(hc) {
  if (hcIsClub(hc)) return clubSevenSide(hc);          // a club's (src/club.js)
  const me = hcNation(hc); if (!me) return null;
  const side = catSide(me, hcCat(hc));
  if (hc.squad && hcSquadOk(hc, hc.squad)) return { ...side, ...hcBlend(hc, hcSheet(hc)), hc:true };
  const xi = hcPickSeven(hc.pool);
  return { ...side, ...hcBlendOf(xi, hcPickCaptain(xi), 0), hc:true };
}

/* ---------- tactics ---------- */
/* The job's own tactics, whole: the default where none are set, and always on Kids (as Watch has no tactics there), whose own wait until Kids is off. */
const hcTac = (hc = hcJob()) => hcTacClean(hc && !hcKidsOn() ? hc.tac : null);
/* One part set (key: shape, push or style), and saved: it stays from match to match. False on Kids, in practice, with no job, or for a part or a
   choice there is not. A match being watched has its own (hcWatchTac, src/coach-watch.js). */
const hcTacIs = (key, value) => Object.hasOwn(HC_TAC, key) && HC_TAC[key].includes(value);
function hcTacSet(hc, key, value) {
  hc = hc || hcJob();
  if (practice || !hc || hcKidsOn() || !hcTacIs(key, value)) return false;
  hc.tac = { ...hcTac(hc), [key]:value };
  save();
  return true;
}
/* The match being played has the job's tactics for your own men (src/play-tactics.js), null on the default; hcPlayTac changes one from its pause card,
   from the moment play goes on: the job's too, as from the team page. */
function hcTacArm(hc) { const t = hcTac(hc); M.tac = hcTacOn(t) ? t : null; }
function hcPlayTac(key, value) {
  const hc = hcJob(); if (!hc || !M || !M.hc || M.over || M.kids || !hcTacSet(hc, key, value)) return false;
  hcTacArm(hc); return true;
}
/* What is known of the next match's other team, or null: { push, side }, side the one of their sides that is weak and push yours that meets it
   ("Their right side is weak. Push left."). One fixture in five has none; Kids are never told, having no tactics. */
function hcTacTip(hc = hcJob()) {
  const f = hcAhead(hc), side = f && !hcKidsOn() ? hcmWeak(hcSeedFor(hc, f.kind, f.round)) : null;
  return side ? { push:HC_FACING[side], side } : null;
}
/* What the tactics add to a match the model plays right through or finishes (hcSim, hcResolveLive): the fixture's weak side, and the job's own from its start,
   none for the default, so that match is the one it always was. */
const hcTacPlay = (hc, f) => { const tac = hcTac(hc); return { weak:hcmWeak(hcSeedFor(hc, f.kind, f.round)), levers:hcTacOn(tac) ? [{ e:0, h:1, side:0, tac }] : [] }; };
/* Tactics as a save keeps them, on the job and in Watch's log: only where there are some, so a save from before them reads back as it was. */
const hcTacKept = v => (v && typeof v === 'object' && !Array.isArray(v) ? { tac:hcTacClean(v) } : null);

/* ---------- a Test ---------- */
function hcPlay() {                                    // Play on the team sheet
  const hc = hcJob(), f = hcAhead(hc);
  if (practice || !f || hc.stage !== 'tests' || !hcOpen(hc) || !hcTurn(hc)) return false;
  hcKids(hc);
  const s = hcSheet(hc);
  if (hc.live) return false;                           // a Test already started is finished without you, never kicked off again (hcResolveLive)
  if (startMatch(hcSideFor(hc, f, s), f.teams[f.opp], false, f.kind === 'world' ? { cup:'world', cupKO:f.ko } : undefined) === false) return false;
  hcArm(hc, s, f);
  hcLayerTo(hc, 'play');
  hc.live = { kind:f.kind, round:f.round, us:0, them:0, ut:0, tt:0, t:0, s:{ xi:s.xi.slice(), c:s.c, k:s.k } };   // locked at kick-off
  save();
  return true;
}
/* Straight after startMatch: this match is a Head Coach Test. The kicker and his own Kicking, the named men's stars, a fresh count of
   each man's deeds, and the home's Continue on the one played last. */
function hcArm(hc, s, f) {
  if (!M || !hc) return;
  const men = hcSheetMen(hc, s), kn = s.xi.indexOf(s.k) + 1;
  M.hc = { ids:s.xi.slice(), c:s.c, k:s.k, kind:f.kind, round:f.round, names:men.xi.map(hcName), stars:hcStarsOf(men.xi), done:false, mood:hcMoodNow(hc, s), talk:null,
    club:hcIsClub(hc), job:hcIsClub(hc) ? 'club' : 'nation' };   // club: a club's league game (hcJob reads the job from it while the game is under way)   // mood: the one it kicked off with (a half-time talk moves it, hcHalfTalk)
  if (M.hc.club) { M.hc.ground = { ...clubGroundSeen(hc, f), home:f.home === f.user ? 0 : 1 }; if (typeof matchdayGround === 'function') matchdayGround(); }   // the ground it is played on, as that club has built it (src/grounds.js)
  hcTacArm(hc); M.tacWeak = hcmWeak(hcSeedFor(hc, f.kind, f.round));   // the job's tactics for your own men, and the other team's weak side (src/play-tactics.js)
  M.hc.kickerP = M.players.find(p => p.team === 0 && p.n === kn) || null;
  M.hc.kickNat = { ...M.nat[0], kicking:clamp(hcManAbility(men.k, kn, 'kicking') + trnUp(hc, 'kicking'), 1, 5) };
  M.pressStats = {};
  if (settings.last !== 'coach') { settings.last = 'coach'; save(); }   // the job played last, kept in the save so it round-trips (persistence.js HOME_LAST); since 20 Dec 2026 (the owner's five-mode menu, no Player or Head Coach chooser) the home reads it nowhere, only homeUnder for the tools, as no Career
  traitsArm();                                         // the stars on the named men (hcStarsOf)
}
/* The engine's hooks, read only behind M.hc: the name a man goes by (squadName), and his shirt's stars (traitsArm). */
const hcManName = n => (M && M.hc && Array.isArray(M.hc.names) ? M.hc.names[n - 1] || '' : '');
const hcTeamStars = () => (M && M.hc && M.hc.stars instanceof Map ? M.hc.stars : new Map());
/* Full time in a played Test (finishMatch): the result in, the men moved on. */
function hcRecordResult() {
  const hc = hcJob(), f = hcAhead(hc);
  if (!hc || !f || !M || !M.hc || M.demo || M.two || practice || M.hc.done || hc.stage !== 'tests' || f.kind !== M.hc.kind || f.round !== M.hc.round) return false;
  M.hc.done = true;
  hc.live = null;                                      // played through: nothing to finish without you
  hcRecord(hc, f, { us:M.score[0], them:M.score[1], ut:M.tries[0], tt:M.tries[1] }, { s:{ xi:M.hc.ids, c:M.hc.c, k:M.hc.k }, stats:M.pressStats || {}, layer:M.skipped && M.skipped.half === 1 ? 'watch' : 'play', ht:M.hc.ht || null });   // skipped to full time before half time: a match watched, not played, for the squad's growth (src/skip-time.js)
  hcWeekAfter(hc);                                     // both jobs: this Test week's club game plays itself (Club 3)
  if (hcLast.talk) hcLeftKeep(hc, hcLast, true);       // its Full-Time Talk still to give: a page loaded again asks for it
  save();
  return true;
}
/* Instant on the team sheet (Sim until Stage 2): the Test by the match model (simMatch until Stage 4) on the seven as they are, with the job's
   tactics from kick-off (26 Dec 2026), recorded as a played one is, all of it drawn from the fixture's own seed (the model's own stream, and hcSeeded for the rest): the same fixture and the
   same seven, the same result. Refused while a Test is under way or was left (hc.live: hcResolveLive finishes it). The card, or null.
   as: the layer the Test is credited to for growth (Stage 3): 'instant' (the default, the team sheet's Instant and Skip Ahead), or 'watch',
   Watch's own Test (Stage 5 shows this same seeded Test: watching with no input is the Instant result), or 'play', the tools' stand-in for a
   Test played right through (tools/coach-talks.mjs's growth gate; the team sheet's Play plays the match itself). Nothing else differs. */
function hcSim(as = 'instant', job = null) {           // job: the job to play it for, else the one in use (Club 3's Test week plays the club's)
  const hc = job || hcJob(), f = hcAhead(hc), layer = ['play', 'watch'].includes(as) ? as : 'instant';
  if (practice || !f || hc.stage !== 'tests' || !hcOpen(hc) || hc.live || !hcTurn(hc)) return null;
  hcKids(hc);
  if (hcHush || job) trnAuto(hc);                      // nobody there to train for it: the coach takes the session (src/club-train.js)
  const s = hcSheet(hc), seed = hcSeedFor(hc, f.kind, f.round);
  const card = hcSeeded(seed, () => {
    const m = modelMatch(hcModelUs(hc, f, s), hcModelThem(f), { seed, knockout:hcKO(f), ...hcTacPlay(hc, f) });
    return hcRecord(hc, f, { us:m.score[0], them:m.score[1], ut:m.tries[0], tt:m.tries[1] }, { s, stats:null, model:m, layer });
  });
  if (!hcHush && layer === 'instant') hcLayerTo(hc, 'instant');                 // Skip Ahead's Instants leave the button you last pressed as it was
  if (!hcHush) hcWeekAfter(hc);                        // both jobs: this Test week's club game plays itself (Club 3; Skip Ahead sweeps and counts it itself)
  hcSave();
  return card;
}
/* Stage 4: the two sides as the match model (src/coach-model.js) plays them. Yours: the seven as they are today (their own skills, form,
   fitness and shirts, and their starts in a row for a season's tiredness), on the side's row as a played Test kicks off (hcSideFor: the
   blend with the captain and the mood, or mood where given), the kicker you picked taking the kicks, and on Kids nobody's starts in a row
   counting (kids); always the model's side a, so its side 0 is yours. Theirs: the nation's row, its seven made from it. Home as the
   fixture has it (a World Cup's too, as simMatch had it). */
function hcModelUs(hc, f, s, mood = null) {
  const men = hcSheetMen(hc, s);
  return { men:men.xi, row:hcSideFor(hc, f, s, mood), k:s.xi.indexOf(s.k) + 1, home:f.home === f.user, kids:hcKidsOn() };   // kids: no season's tiredness
}
const hcModelThem = f => ({ row:f.teams[f.opp], home:f.home === f.opp, kids:hcKidsOn() });
const hcKO = f => f.kind === 'world' && !!f.ko;   // a World Cup knockout: level at full time goes to golden point
/* A fixture's own seed: the job's seed, the year, the window and the round (for a World Cup, the cup's round), mixed. Nothing is saved for
   it: the same fixture always has the same one. */
function hcSeedFor(hc, kind, round) {
  let h = ((hc && hc.seed) ^ 0x9E3779B9) >>> 0;
  for (const v of [hc ? hc.year : 0, ['champ', 'summer', 'world'].indexOf(kind) + 2, (round | 0) + 1]) {
    h = Math.imul(h ^ v, 0x85EBCA6B) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35) >>> 0; h ^= h >>> 16;
  }
  return h >>> 0;
}
/* fn with every draw the game makes (rnd) from seed's own stream (hcRng), then rnd as it was: the Skills Duel's pattern (sduelDeal). */
function hcSeeded(seed, fn) {
  const was = rnd;
  rnd = hcRng(seed);
  try { return fn(); } finally { rnd = was; }
}

/* ---------- Stage 6b: the rivals rise and fall ---------- */
/* floor: no rival's copy under 72 on the cards, two pips under the weakest nations' own 78, so they fall as well as rise (the owner, 23 Dec
   2026; the plan's PR 5 had 78, and those rated 78 could only go up); span: no rival more than 3 pips (about 9 points) from its own rating;
   news: the close season's lines at most; still: the tools' fixed world, for comparison only (nothing in the game sets it). */
const HC_WORLD = { floor:72, span:3, news:4, still:false };
const HC_WORLD_LINES = { up:K_('{0} up to {1}##a rival nation’s rating on the cards'), down:K_('{0} down to {1}##a rival nation’s rating on the cards'),
  crop:K_('{0} have a fine crop of young players coming through'), thin:K_('{0} have few young players coming through') };
const hcRivals = hc => hcNations(hcCat(hc)).filter(t => t.id !== hc.nat);
const hcWorldLo = t => Math.min(rateOf(t), sumOfOverall(HC_WORLD.floor));   // the lowest a rival goes: the floor, or its own rating if lower
const hcWorldHi = t => Math.min(5*ABILITIES.length, rateOf(t) + HC_WORLD.span);
const hcWorldR = v => Math.round(v*1000)/1000;         // drift kept to a thousandth of a pip, so the save reads back exactly
/* A rival's seed for a year (or an academy draw): the job's seed, the year, the nation's place in the list and a salt, mixed. */
function hcWorldSeed(hc, year, i, salt) {
  let h = ((hc && hc.seed) ^ salt) >>> 0;
  for (const v of [year | 0, (i | 0) + 1]) { h = Math.imul(h ^ v, 0x85EBCA6B) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35) >>> 0; h ^= h >>> 16; }
  return h >>> 0;
}
/* Each rival's academy for a cycle (0 to 2, as likely each), drawn from the job's seed and the cycle: the same job, the same crops. */
const hcAcademies = (hc, cycle) => Object.fromEntries(hcRivals(hc).map((t, i) => [t.id, Math.floor(driftRng(hcWorldSeed(hc, cycle, i, 0x3C6EF372))()*3)]));
const hcWorldNew = hc => ({ dr:{}, ac:hcAcademies(hc, 0) });
const hcWorldDr = (hc, id) => (hc && hc.world && Number.isFinite(hc.world.dr[id]) ? hc.world.dr[id] : 0);
/* A rival as the job has it this year: its whole-pip row from its drift, on its own shape (abilitiesFor), or the side itself undrifted. */
function hcWorldOf(hc, t) {
  const dr = t && t.id !== (hc && hc.nat) ? hcWorldDr(hc, t.id) : 0;
  if (!dr) return t;
  const sum = clamp(Math.round(rateOf(t) + dr), hcWorldLo(t), hcWorldHi(t));
  return sum === rateOf(t) ? t : { ...t, ...abilitiesFor(t, sum) };
}
const hcRival = (hc, t, cat) => hcWorldOf(hc, hcSide(t, cat));   // a window's copy of a rival
/* The close season's drift: every rival a year on, the academies drawn again after a World Cup year, and the lines for the screen (the
   rivals who moved a point on the cards, your Championship's first, the biggest move first; then one line of youth news). */
function hcWorldYear(hc) {
  if (HC_WORLD.still) return [];
  const cat = hcCat(hc), w = hc.world || (hc.world = hcWorldNew(hc)), six = new Set(natGroup(hc.nat, cat).map(t => t.id)), moved = [];
  hcRivals(hc).forEach((t, i) => {
    const base = rateOf(t), was = overallOf(hcWorldOf(hc, t)), now0 = hcWorldDr(hc, t.id);
    // the drift on the total alone, spread evenly so no ability at 5 swallows a rise (driftRow keeps each within 1 to 5); the copy takes
    // the nation's own shape back from the total (hcWorldOf)
    const even = Object.fromEntries(ABILITIES.map(([k]) => [k, (base + now0)/ABILITIES.length]));
    const row = driftRow(even, { norm:base, academy:w.ac[t.id] ?? 1, seed:hcWorldSeed(hc, hc.year, i, 0x5BD1E995) });
    const dr = hcWorldR(clamp(rateOf(row) - base, hcWorldLo(t) - base, hcWorldHi(t) - base));
    if (dr) w.dr[t.id] = dr; else delete w.dr[t.id];
    const now = overallOf(hcWorldOf(hc, t));
    if (now !== was) moved.push({ id:t.id, k:now > was ? 'up' : 'down', v:now, d:Math.abs(now - was), six:six.has(t.id) });
  });
  if (hc.year % HC_EVERY === 0) w.ac = hcAcademies(hc, hc.year/HC_EVERY);
  moved.sort((a, b) => b.six - a.six || b.d - a.d || a.id.localeCompare(b.id));
  const lines = moved.slice(0, HC_WORLD.news - 1).map(({ id, k, v }) => ({ id, k, v }));
  const youth = hcRivals(hc).filter(t => six.has(t.id) && w.ac[t.id] !== 1);   // your Championship's rivals with a crop or without one, in turn
  if (youth.length) { const t = youth[hc.year % youth.length]; lines.push({ id:t.id, k:w.ac[t.id] > 1 ? 'crop' : 'thin' }); }
  return lines;
}
/* A saved world: each drift a number within the rival's bounds, each academy 0 to 2 (one missing drawn again from the seed); a job saved
   before Stage 6b gets a fresh world, its rivals where the game rates them and its academies drawn. */
function hcWorldClean(w, hc) {
  const out = hcWorldNew(hc);
  if (!w || typeof w !== 'object' || Array.isArray(w)) return out;
  const D = w.dr && typeof w.dr === 'object' && !Array.isArray(w.dr) ? w.dr : {}, A = w.ac && typeof w.ac === 'object' && !Array.isArray(w.ac) ? w.ac : {};
  for (const t of hcRivals(hc)) {
    const v = D[t.id], base = rateOf(t);
    if (typeof v === 'number' && Number.isFinite(v)) { const dr = hcWorldR(clamp(v, hcWorldLo(t) - base, hcWorldHi(t) - base)); if (dr) out.dr[t.id] = dr; }
    if (Number.isInteger(A[t.id]) && A[t.id] >= 0 && A[t.id] <= 2) out.ac[t.id] = A[t.id];
  }
  return out;
}
/* A close season's line as saved, or null. */
function hcWorldLineClean(x, hc) {
  if (!x || typeof x !== 'object' || !Object.prototype.hasOwnProperty.call(HC_WORLD_LINES, x.k) || !hcRivals(hc).some(t => t.id === x.id)) return null;
  if (x.k === 'up' || x.k === 'down') { const v = hcIntOf(x.v, 40, 99); return v == null ? null : { id:x.id, k:x.k, v }; }
  return { id:x.id, k:x.k };
}

/* ---------- Stage 3: your words at half time and full time ---------- */
/* The job's talk as saved: v the mood your last full-time words set for the next Test (-1 to 1, used by it), last the kind of the last
   full-time words you gave (HC_SAY's; the half-time talk never writes it) and id the man of the last quiet word, so a repeat counts for
   half. run: results running, up for wins and down for losses, for the full time worth talking about (hcTalkWhy, src/coach-talk.js). */
function hcTalkClean(t) {
  const T = t && typeof t === 'object' && !Array.isArray(t) ? t : {};
  const last = Object.prototype.hasOwnProperty.call(HC_SAY, T.last) ? T.last : null;
  return { v:Number.isFinite(T.v) ? clamp(Math.round(T.v*1000)/1000, -1, 1) : 0, last, id:last === 'word' ? hcIntOf(T.id, 1, 1e6) : null, run:hcIntOf(T.run, -9999, 9999) || 0 };
}
const hcTalkV = hc => (hc && hc.talk && Number.isFinite(hc.talk.v) ? hc.talk.v : 0);
/* How well words suit the moment: 'right', 'even' or 'wrong', by the margin (your side's points less theirs) and, at full time, the result.
   Half time: Keep Going suits a lead or level and not a deficit past a converted try; Lift It a close game or one slipping away, not a big
   lead; Not Good Enough a side behind, never one ahead. Full time: Praise a win, not a heavy defeat; Demand More a defeat, not a clear win. */
function hcTalkFit(id, margin, res = 0) {
  if (id === 'keep') return margin >= 0 ? 'right' : margin <= -8 ? 'wrong' : 'even';
  if (id === 'lift') return margin >= 15 ? 'wrong' : margin >= -14 && margin <= 4 ? 'right' : 'even';
  if (id === 'demand') return margin >= 1 ? 'wrong' : margin <= -5 ? 'right' : 'even';
  if (id === 'praise') return res > 0 ? 'right' : margin < -14 ? 'wrong' : 'even';
  if (id === 'push') return res < 0 ? 'right' : margin > 7 ? 'wrong' : 'even';
  return 'even';
}
/* Whether words land: 1 up, 0 nothing, -1 backfired, from the fixture's seed and the choice's own salt (and the man, for a quiet word), so
   the same words in the same Test always land the same way, and nothing the match draws (rnd) is touched. up: a repeat's lower chance. */
function hcTalkDraw(seed, salt, fit, up) {
  const [u, d] = HC_TALK.odds[fit] || HC_TALK.odds.even, x = hcRng((seed ^ salt) >>> 0)();
  const pu = up == null ? u : up;
  return x < pu ? 1 : x < pu + d ? -1 : 0;
}
/* The half-time talk is open: a Test you are playing (hc.live is this Test), at its half-time break, not yet given. Kids too. */
function hcHalfTalkOn() {
  const hc = hcJob(), H = M && M.hc, L = hc && hc.live;
  return !!(H && !H.done && !H.talk && !H.talked && !M.demo && !M.two && !practice && M.phase === 'break' && M.half === 1 && L && L.kind === H.kind && L.round === H.round);
}
/* The half-time talk (id: HC_HALF's). Its mood for the second half: the side's abilities blended again from the seven as they kicked off,
   with the mood moved (half as far for Keep Going straight after praise), the whole of it held within HC.mood. The checkpoint keeps the
   mood the second half is played with (hm), so a Test left later is finished with that same mood. { id, out, fit, twice, d }, or null. */
function hcHalfTalk(id) {
  if (!hcHalfTalkOn() || !HC_HALF[id]) return null;
  const hc = hcJob(), H = M.hc;
  hc.talk = hcTalkClean(hc.talk);
  const fit = hcTalkFit(id, M.score[0] - M.score[1]), twice = id === 'keep' && hc.talk.last === 'praise';
  const out = hcTalkDraw(hcSeedFor(hc, H.kind, H.round), HC_TALK.salt[id], fit);
  const m1 = clamp(H.mood + out*HC_TALK.step*(twice ? 0.5 : 1), -1, 1), d = Math.round((m1 - H.mood)*1000)/1000;
  if (d) {
    const men = H.ids.map(x => hcMan(hc, x)), c = hcMan(hc, H.c);
    if (men.every(Boolean)) {
      const b = hcLift(hc, hcBlendOf(men, c, m1));     // with the rest and the training it kicked off with: until 26 Dec 2026 any talk that moved the mood lost them
      for (const k of HC_KEYS) M.nat[0][k] = b[k];
      if (H.kickNat) H.kickNat = { ...M.nat[0], kicking:H.kickNat.kicking };   // the kicker's own Kicking as before; the rest as the side's now
    }
  }
  H.mood = m1;
  H.talk = { id, out, fit, twice, d };
  // the full-time words' memory (last, id) is left as it was: every played Test has a half-time talk between two full-time ones, so
  // writing it here wiped it, and praise after praise, or a second quiet word with the same player, counted in full (the review of
  // Stage 3, 21 Dec 2026). Keep Going reads it, and is halved straight after Praise
  // the mood itself, not its change: the change was taken after the kick-off mood was held to -1 to 1, so adding it to the unheld sum
  // again let a backfire vanish for a Test left at once (the review of Stage 3, 21 Dec 2026: +0.02 on every ability for quitting)
  hc.live.hm = m1;
  save();
  return H.talk;
}
/* The full-time words are open: the last Test's card is one you played right through (or watched), worth talking about (hcTalkWhy: the owner, 25
   Dec 2026, "When it matters"; before, after every one), and nothing said yet. */
const hcCommentOn = () => !practice && !!hcJob() && !!(hcLast && hcLast.talk && !hcLast.talk.said);
/* Full-time words (kind: HC_SAY's; id: one of the seven, for A Quiet Word). Praise and Demand More set the next Test's mood (hc.talk.v),
   half as far for praise straight after praise. A quiet word moves his form a step, judged on how he played: his count against the seven's
   mean (hcDeeds) and his form, a poor game the right time for it and a good one the wrong time; a second in a row with him halves the
   chance it lands. A backfire with a man already at the bottom of his form takes HC_TALK.spill off the next Test's mood instead.
   { kind, id, out, fit, twice, spill }, or null. */
function hcComment(kind, id) {
  const hc = hcJob(), C = hcLast && hcLast.talk;
  if (!hcCommentOn() || !HC_SAY[kind]) return null;
  hc.talk = hcTalkClean(hc.talk);
  let fit, twice, out, spill = false;
  if (kind === 'word') {
    const m = C.xi.includes(id) ? hcMan(hc, id) : null; if (!m) return null;
    const p = C.perf && Number.isFinite(C.perf[id]) ? C.perf[id] : 0;
    fit = p >= 2 || m.form > 0 ? 'wrong' : p <= -2 || m.form < 0 ? 'right' : 'even';
    twice = hc.talk.last === 'word' && hc.talk.id === id;
    out = hcTalkDraw((C.seed ^ Math.imul(id, 0x9E3779B1)) >>> 0, HC_TALK.salt.word, fit, twice ? HC_TALK.odds[fit][0]/2 : null);
    // a backfire with a player already as far out of form as he goes cannot lower it, so the squad feels it instead: the next Test's mood
    // down by HC_TALK.spill, about what one player's form step is worth to the side. Before, the quiet word most natural to give was free
    // (the review of Stage 3, 21 Dec 2026: 110 backfires in 1,000, his form never fell)
    spill = out < 0 && m.form <= -1;
    if (spill) hc.talk.v = clamp(hc.talk.v - HC_TALK.spill, -1, 1);
    else if (out) hcFormStep(m, out > 0 ? 5 : 1);
    hc.talk.id = id;
  } else {
    fit = hcTalkFit(kind, C.margin, C.res); twice = kind === 'praise' && hc.talk.last === 'praise';
    out = hcTalkDraw(C.seed, HC_TALK.salt[kind], fit);
    hc.talk.v = clamp(out*HC_TALK.step*(twice ? 0.5 : 1), -1, 1);
    hc.talk.id = null;
  }
  if (hcIsClub(hc) && hc.talk.v < 0) hc.talk.v = clubTalkSoft(hc, hc.talk.v);   // a club's media staff (src/club-works.js)
  hc.talk.last = kind;
  C.said = { kind, id:kind === 'word' ? id : null, out, fit, twice, ...(spill ? { spill } : null) };
  hcTalkSpent(hc);
  save();
  return C.said;
}
/* The full-time words given, or Say Nothing pressed: never asked again. A page loaded again shows a card finished without you without them, and
   not at all one played or watched to the end (kept only for its talk). */
function hcTalkSpent(hc) {
  if (!hc || !hc.leftCard) return;
  if (hc.leftCard.full) delete hc.leftCard; else delete hc.leftCard.talk;
}
function hcTalkPass() {
  const C = hcLast && hcLast.talk; if (!hcCommentOn()) return false;
  C.said = { kind:null }; hcTalkSpent(hcJob()); save();
  return true;
}
/* ---------- a Test left early: finished without you ---------- */
/* The share of a played Test gone: each half is half of it, its last play past the hooter included (HC_LAST_PLAY), so a quit as the
   hooter goes still leaves that play to be finished; golden point counts as the end of the 80 (its own share is L.g, hcLiveMark).
   The last play runs until the ball is dead, up to 45s past the hooter (matchUpdate, src/movement.js), so the share stays at the hooter's
   until the half (or golden point) actually ends: endHalf's own mark (0.5, 1) moves it on. Before (the Codex review of PR 74, 21 Dec
   2026) it ran on to the whole half 15s past the hooter, so a Test left later in its last play had nothing left to score in, and a side
   narrowly ahead could quit as the other attacked and keep the win.
   HC_LAST_PLAY is what the last play is worth in match seconds, its scoring counted: Tests played by the harness's bot put 15 to 17% of a
   120s half's scores in its last play (tools/coach.mjs measures it), 7.5% of a 240s half's and 5% of a 360s half's (about 13s of play,
   scored in faster than the rest), so 24 leaves a quit there at least that share of the half.
   The last play of the half you leave is the other side's alone (hcResolveLive): from the hooter a side ahead with the ball plays for time
   (closeHalf, src/movement.js), so a Test played on is all but lost when the computer leads and has the ball, while a quit there with both
   sides scoring in what is left gave the side behind a whole last play to come back in (the review of the fix, 21 Dec 2026: 19 quits won
   of 79 such moments 5s past the hooter, 2 played on). The half's time before its hooter is shared as ever, and later halves in full. */
const HC_LAST_PLAY = 24;
const hcPeriodShare = len => (len > 0 ? clamp(Math.min(M.clock, len)/(len + HC_LAST_PLAY), 0, 1) : 0);   // the share of a period gone, held at its hooter's through the last play
function hcLiveShare() {
  if (!M) return 0;
  if (M.half >= 3 || M.golden || M.over) return 1;
  return clamp((M.half - 1)*0.5 + 0.5*hcPeriodShare(M.halfLen), 0, 1);
}
/* The checkpoint (hc.live) brought up to the match as it stands: at each score (hcLiveTick), half time, the app going to the back and a
   quit. at: the least share it may say (half time's 0.5, golden point's start 1), as the share is held at the hooter's through the last
   play (hcPeriodShare). In golden point L.g is the share of it played. Saved. Only a Head Coach Test that is still this job's next one and not yet recorded. */
function hcLiveMark(at) {
  const hc = hcJob(), L = hc && hc.live;
  if (!M || !M.hc || M.hc.done || M.demo || M.two || practice || !L || L.kind !== M.hc.kind || L.round !== M.hc.round) return false;
  Object.assign(L, { us:M.score[0], them:M.score[1], ut:M.tries[0], tt:M.tries[1], t:Math.max(L.t, +at || 0, Math.round(hcLiveShare()*1000)/1000), len:M.halfLen });   // len: a half's length, for the last play's share (hcResolveLive)
  L.ps = hcLivePlayed(M.pressStats);                   // what each man has done so far (pressCredit), so a Test left is judged on all of it
  if (M.golden) L.g = Math.max(L.g || 0, Math.round(hcPeriodShare(M.halfLen*ARCADE.golden.len)*1000)/1000);   // its last play counted in it, as a half's
  save();
  return true;
}
/* The played part's count by shirt (pressCredit's rows: tries, tackles, goals) as the checkpoint keeps it: { '0-3':[tries, tackles, goals] },
   a man who has done nothing left out. */
function hcLivePlayed(stats) {
  const out = {};
  for (const [key, r] of Object.entries(stats || {})) {
    const v = r ? [r.tries, r.tackles, r.goals].map(x => (Number.isInteger(x) ? clamp(x, 0, 999) : 0)) : null;
    if (/^[01]-[1-7]$/.test(key) && v && v.some(Boolean)) out[key] = v;
  }
  return out;
}
/* Once a step in a played Test (matchUpdate): a score since the checkpoint, or another twentieth of the match gone without one,
   checkpointed. A crash or a killed app (no pagehide) loses at most that much: before, a scoreless spell was lost back to the last score or
   half time, and that time was played again by the sim (the review, 21 Dec 2026). Draws nothing. */
const HC_LIVE_STEP = 0.05;
function hcLiveTick() {
  const J = hcJob(), L = J && J.live;
  if (L && M && M.hc && !M.hc.done && (L.len == null || M.score[0] !== L.us || M.score[1] !== L.them || M.tries[0] !== L.ut || M.tries[1] !== L.tt || hcLiveShare() - L.t >= HC_LIVE_STEP)) hcLiveMark();   // the first step marks the half's length too
}
/* A played Test left before full time, finished without you: the fixture's own match model (another stream of its seed, so it is never the
   Instant result) played on from the checkpoint (its share of the match and its score, so the score decides who kicks out at a hooter and
   whether golden point comes), and what each side scored in the time left added to the checkpointed score (hcResolveLive's shares, below),
   then recorded as Instant records (the round's other fixtures, form and the tallies from what each player did, the checkpoint's count
   before you left and the model's in the time left, fitness, the player of the match on all of it). A knockout level at full time goes
   to golden point, the model's own or, when your score was cut at your hooter, played whole from another stream. hc.live cleared. The card (left: true), or null with nothing to finish (a checkpoint that is
   not the next Test's is dropped). */
function hcResolveLive(hc) {
  hc = hc || hcJob();
  const L = hc && hc.live, f = hcAhead(hc);
  if (!L) return null;
  if (L.w) return hcWatchResolve(hc, true);           // a Test being watched: its lever log played out, exactly as watching on (Stage 5)
  if (practice || !f || hc.stage !== 'tests' || f.kind !== L.kind || f.round !== L.round) { hc.live = null; return null; }
  const s = L.s && hcSheetOk(hc, L.s) ? L.s : hcSheet(hc);
  const us = hcModelUs(hc, f, s, L.hm), them = hcModelThem(f), tac = hcTacPlay(hc, f);   // a half-time talk's mood for what is left, all of it the second half or later (Stage 3); the job's tactics for all of it
  hc.live = null;
  const golden = L.g != null && hcKO(f) && L.us === L.them;   // left level in golden point: played on to its first score
  // what is left, each side's: the other side's all of it; yours stops at the hooter of the half (or golden point) you left, its last play
  // theirs alone (HC_LAST_PLAY), later halves in full. A checkpoint without the half's length (before 21 Dec 2026) shares it all. In the
  // model's own time (the share of the match each event happened at, src/coach-model.js): the events in each side's stretch count
  const lp = L.len > 0 ? 0.5*HC_LAST_PLAY/(L.len + HC_LAST_PLAY) : 0, glp = L.len > 0 ? HC_LAST_PLAY/(L.len*ARCADE.golden.len + HC_LAST_PLAY) : 0;
  const seed = (hcSeedFor(hc, f.kind, f.round) ^ 0x5bd1e995) >>> 0, G = GOLD_SHARE();
  const card = hcSeeded(seed, () => {
    // the match model from the checkpoint: from the share gone (golden point's, past the 80), from its score, so the score as it stands
    // decides who kicks a ball out at a hooter and whether golden point is needed; the scoring in each side's stretch counts. A knockout
    // left level when golden point is not then played (your score cut at your hooter) plays it whole, from its own stream
    const from = golden ? 1 + G*clamp(L.g, 0, 1) : L.t;
    const m = modelMatch(us, them, { seed, knockout:hcKO(f), from, score:[L.us, L.them], tries:[L.ut, L.tt], ...tac });
    const mine = golden ? [[from, 1 + G*(1 - glp)]] : L.t < 0.5 ? [[L.t, 0.5 - lp], [0.5, 1]] : [[L.t, 1 - lp]];
    const r = modelTally(m.events, [mine, [[from, golden ? 1 + G : 1]]]);
    const g = { us:L.us + r.score[0], them:L.them + r.score[1], ut:L.ut + r.tries[0], tt:L.tt + r.tries[1] };
    if (!golden && hcKO(f) && g.us === g.them) {
      // golden point: the model's own if its full time was level too, else golden point played whole from its own stream
      const x = m.golden ? modelTally(m.events, [[[1, 1 + G]], [[1, 1 + G]]]) : modelTally(modelMatch(us, them, { seed:(seed ^ 0x68e31da4) >>> 0, start:'golden', ...tac }).events, [[[1, 1 + G]], [[1, 1 + G]]]);
      g.us += x.score[0]; g.them += x.score[1]; g.ut += x.tries[0]; g.tt += x.tries[1];
      for (const k of Object.keys(r.deeds)) for (const q of ['tries', 'tackles', 'goals', 'breaks', 'turnovers', 'carries', 'metres', 'errors']) r.deeds[k][q] += x.deeds[k][q];
    }
    // and what each man did before you left (the checkpoint's count), so form, the tallies and the player of the match read the whole Test
    for (const [key, v] of Object.entries(L.ps || {})) if (r.deeds[key]) { r.deeds[key].tries += v[0]; r.deeds[key].tackles += v[1]; r.deeds[key].goals += v[2]; }
    return hcRecord(hc, f, g, { s, stats:null, model:{ deeds:r.deeds, pom:hcmPom(r.deeds) } });
  });
  card.left = true;
  hcWeekAfter(hc);
  hcLeftKeep(hc, card);
  save();
  return card;
}
/* The card of a match finished without you, kept in the job until it has been seen (the owner, 25 Dec 2026). It was only in memory: the first
   load finished the match and saved the result, so a page loaded again before Manage was opened (an update, a language picked, a phone short of
   memory) lost the card, and the result was in the book with no word of it. Only what cannot be worked out again is kept: the sides, the
   label and the league are read from the window, still the same one, so they are right in the language it is opened in. talk: the seven and how
   each played, for the Full-Time Talk of a match you were watching, until you have said something. It goes as the hub opens past it.
   full: a match played or watched to the end with its Full-Time Talk still to give (the owner, 25 Dec 2026), kept the same way so that the talk
   survives a page loaded again, and gone once it is given; its card says nothing of being finished without you. An interview's question is kept
   by it too (hcIvPut, src/coach-interview.js; the owner, 26 Dec 2026), after any result you took yourself. said: what you told the press, come back with it. */
function hcLeftKeep(hc, card, full = false) {
  const C = card.talk, opp = card.sides && card.sides[1];
  if (!opp || typeof opp.id !== 'string') return;
  hc.leftCard = { kind:card.kind, round:card.round, opp:opp.id, home:!!card.home, us:card.us, them:card.them, ut:card.ut, tt:card.tt, res:card.res, by:card.by || null, pom:card.pom || '', pomId:card.pomId ?? null, news:card.news.slice(),
    ...(card.weekOf ? { week:{ ...card.weekOf } } : null), ...(card.day ? { day:{ ...card.day } } : null), ...(C ? { talk:C.xi.map(id => [id, (C.perf && C.perf[id]) || 0]), why:C.why } : null), ...(card.said && card.said.line ? { said:{ good:card.said.good, line:card.said.line } } : null), ...(full ? { full:true } : null) };
}
/* It as saved, or null: every part checked, a man of the match or of the talk who is not in the pool left out. */
function hcLeftWeek(w) {                               // both jobs: the week's club game told on it
  const us = w && typeof w === 'object' ? ptsOf(w.us) : null, them = us == null ? null : ptsOf(w.them);
  return them == null || typeof w.opp !== 'string' || w.opp.length > 24 ? null : { opp:w.opp, home:w.home === true, us, them };
}
function hcLeftDay(d) {                                // a club's home day told on it (clubRecordGame): the crowd and what it brought, or null
  const whole = (v, lo) => (Number.isInteger(v) && v >= lo && v <= CLUBM.most ? v : null), n = d && typeof d === 'object' ? [whole(d.crowd, 0), whole(d.gate, 0), whole(d.ads, 0), whole(d.made, -CLUBM.most)] : [null];
  const holds = n.includes(null) ? null : whole(d.holds, Math.max(1, n[0])), turned = whole(holds && d.turned, 0);   // the ground it came to, and how many it had no room for: neither on a card kept before 26 Dec 2026
  return n.includes(null) ? null : { crowd:n[0], ...(holds ? { holds, turned:turned || 0 } : null), gate:n[1], ads:n[2], idea:CLUB_IDEAS.includes(d.idea) ? d.idea : null, made:n[3] };
}
function hcLeftClean(L, hc) {
  if (!L || typeof L !== 'object' || Array.isArray(L) || !(hcIsClub(hc) ? ['club'] : ['champ', 'summer', 'world']).includes(L.kind) || typeof L.opp !== 'string' || L.opp.length > 24) return null;
  const round = hcIntOf(L.round, 0, 99), us = ptsOf(L.us), them = ptsOf(L.them), ut = ptsOf(L.ut), tt = ptsOf(L.tt), ids = new Set(hc.pool.map(m => m.id));
  if (round == null || us == null || them == null || ut == null || tt == null || ![-1, 0, 1].includes(L.res)) return null;
  const week = L.kind === 'club' ? null : hcLeftWeek(L.week), day = L.kind === 'club' && L.home === true ? hcLeftDay(L.day) : null;
  const talk = Array.isArray(L.talk) ? L.talk.filter(x => Array.isArray(x) && ids.has(x[0]) && Number.isFinite(x[1])).slice(0, HC.xi).map(x => [x[0], clamp(x[1], -999, 999)]) : [];
  const why = Object.prototype.hasOwnProperty.call(HC_FULL_SCENES, L.why) ? L.why : null, said = talk.length && why;   // a card saved before 25 Dec 2026 has no why: its talk goes with the rule that asked after every match
  if (L.full === true && !said && !(hc.iv && hc.iv.now)) return null;   // kept for a talk, or for an interview's question (src/coach-interview.js), and there is neither
  const back = L.said && typeof L.said === 'object' ? pressClean(L.said.line) : '';
  return { kind:L.kind, round, opp:L.opp, home:L.home === true, us, them, ut, tt, res:L.res, by:['tries', 'toss'].includes(L.by) ? L.by : null, pom:pressClean(L.pom), pomId:ids.has(L.pomId) ? L.pomId : null,
    news:(Array.isArray(L.news) ? L.news : []).slice(0, HC_NEWS).map(x => pressClean(x)).filter(Boolean), ...(week ? { week } : null), ...(day ? { day } : null), ...(said ? { talk, why } : null), ...(back && back.k ? { said:{ good:L.said.good === true, line:back } } : null), ...(L.full === true ? { full:true } : null) };
}
/* The card itself again (hcLast's shape), or null when its match is not in the book any more (a window dropped from a damaged save). */
function hcLeftCard(hc) {
  const L = hc && hc.leftCard; if (!L) return null;
  const club = hcIsClub(hc), W = club ? null : hc.season || hc.tests || hc.cup, side = id => (W && W.teams.find(t => t.id === id)) || null;
  if (club ? !clubWorld().byId.has(L.opp) : !W || (L.kind === 'champ') !== !!hc.season || (L.kind === 'summer') !== !!hc.tests) return null;
  const sides = club ? [clubSide(hc), clubTeam(hc, L.opp)] : [side(hc.nat), side(L.opp)], n = club ? clubFixtures(hc, Math.max(0, clubYour(hc))).length : W.fixtures.length;
  if (!sides[0] || !sides[1] || !(club ? hc.mine && hc.mine[L.round] : L.round < W.results.length)) return null;
  const label = club ? T_('Round {0} of {1}', L.round + 1, n) : L.kind === 'champ' ? T_('Round {0} of 5', L.round + 1) : L.kind === 'summer' ? T_('Test {0} of {1}', L.round + 1, HC_SUMMER.tests)
    : (typeof cupSay === 'function' ? cupSay : T_)(cupStage(hc.cup, L.round));
  const w = L.week && clubLinked() && clubWorld().byId.has(L.week.opp) ? clubWeekLine({ ...L.week, sides:[clubSide(clubJob), clubTeam(clubJob, L.week.opp)] }) : '';
  return { kind:L.kind, label, round:L.round, home:L.home, us:L.us, them:L.them, ut:L.ut, tt:L.tt, res:L.res, by:L.by, opp:sides[1].name, sim:true, sides, pom:L.pom || null, pomId:L.pomId, news:L.news.slice(), ...(club ? { league:clubLeague(hc) } : null), ...(w ? { week:w, weekOf:{ ...L.week } } : null), ...(L.day ? { day:{ ...L.day } } : null), ...(L.said ? { said:{ good:L.said.good, text:pressSay(L.said.line), line:L.said.line } } : null), left:!L.full,
    ...(L.talk ? { talk:{ seed:hcSeedFor(hc, L.kind, L.round), res:L.res, margin:L.us - L.them, xi:L.talk.map(x => x[0]), perf:Object.fromEntries(L.talk), why:L.why, said:null } } : null) };
}
/* As the game loads (start, src/boot.js): a Test left when the app closed or crashed is finished now. True when one was, so its card can be
   shown as Manage next opens (hcLeftCard, src/ui-coach.js). */
let hcLeftNew = false;
function hcLiveLoad() {
  if (!headCoach || !headCoach.live) { hcLeftNew = !!(headCoach && headCoach.leftCard); return false; }   // finished on an earlier load, its card not seen yet: still waiting
  hcLeftNew = !!hcResolveLive(headCoach);
  if (!hcLeftNew) save();
  return hcLeftNew;
}
/* A Test's result (r: { us, them, ut, tt }, your side first) into the window, then the men: caps and starts, form, fitness and knocks,
   the player of the match and the news. o.stats: the played Test's count by shirt (pressCredit), or null for a simmed one. */
function hcRecord(hc, f, r, o) {
  delete hc.leftCard;                                  // the card of an earlier one left: done with
  const hurt = hc.pool.filter(m => m.knock).map(m => m.id);   // who could not play in it, before it serves their knocks
  const stake = hcTalkStake(hc, f);                    // what rides on it, before it goes in the book (src/coach-talk.js)
  const home = f.home === f.user, hs = home ? r.us : r.them, as = home ? r.them : r.us, ht = home ? r.ut : r.tt, at = home ? r.tt : r.ut;
  let day = null;
  if (f.kind === 'club') day = clubRecordGame(hc, f, { hs, as, ht, at });   // a club's league game: its table and its next round, and a home day's crowd and money (src/club.js)
  else if (f.kind === 'champ') {
    const c = hc.season, { pair } = userFixture(c), rd = [{ h:pair[0], a:pair[1], hs, as, ht, at }];
    for (const p of c.fixtures[c.round]) if (p !== pair) rd.push(simMatch(c, p[0], p[1], 1, 1, hcmUp));   // a gap counts there as it does in yours (hcmUp)
    c.results.push(rd); c.round++;
  } else if (f.kind === 'summer') {
    const t = hc.tests; t.results.push({ h:f.home, a:f.away, hs, as, ht, at }); t.round++;
  } else careerCups().cupRecord(hc.cup, { score:[hs, as], tries:[ht, at] });
  let res = r.us > r.them ? 1 : r.us < r.them ? -1 : 0, by = null;
  if (f.kind === 'world' && f.ko && !res) {            // a knockout simmed level: through or out as cupDecide settled it (tries, then the toss)
    const m = (hc.cup.results[f.round] || []).find(x => (x.h === f.user || x.a === f.user) && x.w != null);
    if (m) { res = m.w === f.user ? 1 : -1; by = m.by || null; }
  }
  const men = hcSheetMen(hc, o.s), xi = men.xi.filter(Boolean), layer = o.layer || 'instant', kids = hcKidsOn(), club = hcIsClub(hc), NL = club && typeof CLUB_NEWS !== 'undefined' ? CLUB_NEWS : HC_NEWS_LINES;   // a club's news says games, never caps or Tests
  const stats = o.stats || (o.model ? o.model.deeds : null);   // what each player did: a played Test's count (pressCredit), else the match model's (Stage 4)
  const lines = { debut:[], knock:[], caps:[], form:[] }, upBefore = new Set(xi.filter(m => m.form === 1));
  for (const m of hc.pool) if (!xi.includes(m)) m.rs = 0;   // a Test off (or out of the 12): his run of starts ends
  for (const m of xi) {
    m.caps++; m.st++;
    m.rs = kids ? 0 : Math.min(99, (m.rs | 0) + 1);   // his starts in a row, for a season's tiredness (the match model's load); never on Kids
    if (!kids && layer === 'play') m.sp = (m.sp | 0) + 1;   // a start under Play or Watch speeds his growth (hcGrowth); never on Kids
    if (!kids && layer === 'watch') m.sw = (m.sw | 0) + 1;
    if (m.caps === 1) { lines.debut.push(pressLine(NL.debut, hcName(m))); hc.totals.debuts++; }
    else if (HC.caps.includes(m.caps)) lines.caps.push(pressLine(NL.caps, hcName(m), m.caps));
  }
  const perf = stats ? hcDeeds(men.xi, stats) : null;   // each man's count against the seven's mean, for a quiet word (hcComment)
  // form from what each man did, played or in the match model, by the same rule (Stage 4: hcFormSimmed, which rolled it on his rating and
  // the result, is gone); the tallies too
  if (stats) hcFormPlayed(men.xi, stats, res);
  if (stats) men.xi.forEach((m, i) => { const row = m && stats['0-' + (i + 1)]; if (row) hcTally(m, [row.tries, row.tackles, row.goals, 0]); });
  if (club) clubPairGame(hc, o.s.xi);                  // one more start together (src/club-pairs.js)
  const felt = club ? clubMoodGame(hc, o.s.xi, res < 0 ? 1 - Math.min(0, hcTalkClean(hc.talk).run) : 0) : [];   // how each player feels about it (src/club-mood.js), before its knocks
  const broke = [];                                    // the promises broken in it, by whose they were
  if (club) felt.push(...clubAskGame(hc, f, o.s.xi, o.s.c, felt.filter(x => x[0] === CLUB_NEWS.out).map(x => x[1]), broke));   // the promises it keeps or breaks (src/club-ask.js)
  if (club) clubHistGame(hc, r, men.xi, stats);        // the club's records (src/club-history.js)
  for (const m of xi) if (m.form === 1 && !upBefore.has(m)) lines.form.push(pressLine(HC_NEWS_LINES.form, hcName(m)));
  for (const m of club ? clubFitness(hc.pool, xi, !!hcAhead(hc), clubCare(hc, home, clubAskBog(hc, f.round))) : hcFitness(hcSquadMen(hc), xi, !!hcAhead(hc))) lines.knock.push(pressLine(NL.knock, hcName(m)));   // a club's whole pool: a man called up still mends (Club 3)   // a club: a knock, never Tired from a start (its season's tiredness is the match model's, src/club.js)   // no knock in the window's last Test: the break serves it
  if (club) clubSquadSync(hc);                         // the next game's call-ups, now the knocks are known: the squad a save reads back
  const T = hc.totals; T.tests++; T[res > 0 ? 'won' : res < 0 ? 'lost' : 'drawn']++;
  hcCarry(hc);                                         // a seven of your own carries to the next Test, a knock covered; Pick For Me's is picked afresh
  if (!hcAhead(hc)) hc.stage = 'done';
  hc.live = null;
  const pom = hcPom(hc, men.xi, o.stats, res, f.teams[f.opp].name, o.model);
  if (pom.id != null) hcTally(hcMan(hc, pom.id), [0, 0, 0, 1]);
  hc.talk = hcTalkClean(hc.talk); hc.talk.v = 0;        // your last full-time words were for this Test: used
  hc.talk.run = res > 0 ? Math.max(0, hc.talk.run) + 1 : res < 0 ? Math.min(0, hc.talk.run) - 1 : 0;
  hcLast = { kind:f.kind, label:f.label, round:f.round, home, us:r.us, them:r.them, ut:r.ut, tt:r.tt, res, by, opp:f.teams[f.opp].name, sim:!o.stats, sides:[f.teams[f.user], f.teams[f.opp]],
    pom:pom.line, pomId:pom.id, news:[...lines.knock, ...felt.map(([k, m]) => pressLine(k, hcName(m))), ...lines.debut, ...lines.caps, ...lines.form].slice(0, HC_NEWS), ...(club ? { league:f.league || '' } : null), ...(day ? { day } : null) };
  const why = layer !== 'instant' ? hcTalkWhy(f, r, res, o.ht || hcTalkHalfOf(o.model), hcTalkRode(hc, f, stake, res), hc.talk.run) : null;
  if (why) hcLast.talk = { seed:hcSeedFor(hc, f.kind, f.round), res, margin:r.us - r.them, xi:xi.map(m => m.id), perf, why, said:null };   // the full-time words are open (hcComment)
  const said = hcIvGame(hc, res, o.s.xi, broke); if (said) hcLast.said = said;   // what you told the press, come back with it (src/coach-interview.js)
  if (!hcHush) hcIvOf = { card:hcLast, xi:o.s.xi.slice(), hurt };   // one you took yourself: they may ask you about it (hcIvNow)
  return hcLast;
}
/* Each man's count in a played Test (pressCredit: 5 a try, 2 a goal, 1 a tackle) against the seven's mean, by id: how he played, for a quiet
   word (hcComment). */
function hcDeeds(xi, stats) {
  const pts = xi.map((m, i) => { const row = stats && stats['0-' + (i + 1)]; return row ? 5*row.tries + 2*row.goals + row.tackles : 0; });
  const n = xi.filter(Boolean).length, mean = n ? pts.reduce((a, v, i) => a + (xi[i] ? v : 0), 0)/n : 0, out = {};
  xi.forEach((m, i) => { if (m) out[m.id] = Math.round((pts[i] - mean)*10)/10; });
  return out;
}
/* His tallies (t: tries, tackles, goals, player of the match) moved on. */
function hcTally(m, add) {
  if (!m) return;
  if (!Array.isArray(m.t) || m.t.length !== 4) m.t = [0, 0, 0, 0];
  add.forEach((v, i) => { m.t[i] = Math.min(99999, m.t[i] + (v | 0)); });
}
/* The player of the match: in a played Test the clear best by the press's count (5 a try, 2 a goal, 1 a tackle, either side); in one the
   match model played (Instant, Skip Ahead, a Test left early), the model's own from what each player did (hcmPom: the same count, a line
   break or a turnover won worth 2, either side), so a man can be it in a defeat and the other side's in a win. { line, id }: the line
   (pressLine, shown with pressSay) or null, and your man's id when he is yours (his sheet opens from the result), else null. */
function hcPom(hc, xi, stats, res, oppName, model) {
  const ours = m => ({ line:pressLine(K_('Player of the match · {0}'), hcName(m)), id:m.id }), theirs = n => ({ line:pressLine(K_('Player of the match · {0}'), pressLine(K_('{0} No. {1}##a side’s player, by shirt number'), pressSide(oppName), n)), id:null });
  if (stats) {
    const pts = p => 5*p.tries + 2*p.goals + p.tackles, rows = Object.values(stats).sort((a, b) => pts(b) - pts(a)), top = rows[0];
    if (!top || pts(top) < (rows[1] ? pts(rows[1]) + 1 : 1)) return { line:null, id:null };
    const m = top.team === 0 ? xi[top.n - 1] : null;
    return m ? ours(m) : theirs(top.n);
  }
  const p = model && model.pom;
  if (!p) return { line:null, id:null };
  if (p.s === 1) return theirs(p.n);
  return xi[p.n - 1] ? ours(xi[p.n - 1]) : { line:null, id:null };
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
  if (practice || !out || (typeof storeHas === 'function' && !storeHas('coach')) || !hcTurn(hc)) return false;
  hcBank(hc, out);
  const cal = hcCalendar(hc.year), at = cal.indexOf(hc.win);
  if (at >= 0 && at < cal.length - 1) { hc.win = cal[at + 1]; hcOpenWindow(hc); }
  else hcYearEnd(hc);
  hcLast = null;
  hcSave();
  return true;
}
/* The close season. Since Stage 6a (above): the Under-20s' season on the list as it played it; the players warned last close season retire
   (and anyone his age forces out); everyone grows or declines and is a year older, the Under-20s half as fast again; the warnings for the
   coming season; the Under-20s' intake. Promotion, the 21-year-olds leaving and the academy wait for Start Year (hcYouthOn). On Kids it is
   as before Stage 6a: retirements by Kids' odds (hcKidsAge) and room, then the academy, two or three, more if the pool is
   short; Kids' odds are rolled a season ahead as the warnings are (never shown), so the warned go whichever level the next close season is
   played on. All drawn from the job's stream for the year (hcYearSeed). The report is for its one screen. */
/* The warning for the coming season (rt): his own peak age, or on Kids its own odds (35% after the season at 33, 60% at 34, always at 35,
   which are a peak of 33's), so a player warned is the one who goes whichever of the two the next close season is on (the review of
   Stage 6a: a season on Kids cleared the warnings, and the season after it retired players nobody had warned). */
const hcKidsAge = m => ({ id:m.id, age:m.age, pk:HC.pk[0] });
const hcWarnRoll = (m, seed, kids) => retireRoll(kids ? hcKidsAge(m) : m, seed);
/* A man who retires, as the close season lists him: his name, his last season's age, caps, shirt, and his skills and second shirt for his
   sheet (an older save's list has no skills: his sheet then shows who he was without the breakdown). */
const hcRetiredOf = m => ({ s:hcName(m), age:m.age, caps:m.caps, pos:m.pos, ...(m.alt && m.alt !== m.pos ? { alt:m.alt } : null), sk:m.sk.slice() });
function hcYearEnd(hc) {
  const nat = hcNation(hc), row = hcRow(nat), retired = [], seed = hcYearSeed(hc, hc.year), R = hcRng(seed), kids = hcKidsOn();
  if (!Array.isArray(hc.youth)) hc.youth = [];
  let academy = [], fresh = [], u20 = null;
  const out = m => { retired.push(hcRetiredOf(m)); hc.pool.splice(hc.pool.indexOf(m), 1); };
  if (kids) {
    // the warned go (warned on Kids at its odds, or before Kids came on at their own), anyone 36 at this close season, and room as before
    const crowded = () => hc.pool.length > HC.pool;
    for (const m of hc.pool.slice()) {
      const go = m.rt || hcRetireOdds(hcKidsAge(m)) >= 1 || (m.age + 1 >= HC.pk[0] && m.st === 0 && crowded() && R() < 0.5);
      if (go && hc.pool.length > HC.xi) out(m);
    }
    const n = Math.max(0, Math.min(HC.max - hc.pool.length, Math.max(HC.academy[0] + (R() < 0.5 ? 1 : 0), HC.pool - hc.pool.length)));   // no room for them all: fewer come, and nobody stops early for it
    for (const m of hc.pool) hcDevelop(m, row);
    for (const m of hc.pool) m.rt = hcWarnRoll(m, seed, true);   // never shown on Kids: kept so a season after Kids is switched off is warned
    academy = n > 0 ? hcAcademy(hc, nat, n) : [];
  } else {
    u20 = hcYouthSeason(hc, R);
    for (const m of hc.pool.slice()) if ((m.rt || hcRetireOdds(m) >= 1) && hc.pool.length > HC.xi) out(m);
    for (const m of hc.pool) hcDevelop(m, row);
    for (const m of hc.youth) hcDevelop(m, row, HC.u20.grow);
    for (const m of hc.pool) m.rt = hcWarnRoll(m, seed, false);
    // never a name retired this close season: its screen would seem to list one player twice (a name retired in an earlier year may come
    // back, as surnames do)
    fresh = youthIntake(hc, { row, nat:nat.id, seed, avoid:retired.map(r => r.s) });
  }
  if (hc.talk) hc.talk.v = 0;                          // a new year: no words carried into it
  hcIvOver(hc);                                        // nor anything said to the press (src/coach-interview.js)
  if (hc.pref) for (const k of ['c', 'k']) if (!hcMan(hc, hc.pref[k])) hc.pref[k] = null;   // your captain or kicker retired: Pick For Me's again
  const world = hcWorldYear(hc);                       // Stage 6b: the rivals a year on
  hc.report = { year:hc.year, retired:retired.slice(0, 12), academy:academy.map(m => m.id), fresh:fresh.map(m => m.id), up:[], rel:[], u20, world };
  hc.stage = 'close'; hc.season = hc.tests = hc.cup = null; hc.squad = null; hc.sheet = null; hc.target = null;
}
/* The Under-20s' season (Stage 6a): five games against the nation's Championship rivals' young sides, won more often the stronger the
   nation is against them and the better the list's potential, from the year's stream; their player of the year the best of them now. null
   with nobody on the list. */
function hcYouthSeason(hc, R) {
  if (!hc.youth.length) return null;
  const mean = t => hcRow(t).reduce((a, v) => a + v, 0)/HC_KEYS.length, them = natGroup(hc.nat, hcCat(hc)).filter(t => t.id !== hc.nat && !t.legend);
  const gap = them.length ? mean(hcNation(hc)) - them.reduce((a, t) => a + mean(t), 0)/them.length : 0;
  const pz = hc.youth.reduce((a, m) => a + (Number.isFinite(m.pz) ? m.pz : m.pot), 0)/hc.youth.length;
  const p = clamp(0.5 + 0.3*gap + (pz - 90)/400, 0.1, 0.9);
  let w = 0;
  for (let i = 0; i < HC_U20_GAMES; i++) if (R() < p) w++;
  const best = hc.youth.slice().sort((a, b) => hcOverall(b) - hcOverall(a) || a.id - b.id)[0];
  return { w, s:hcName(best) };
}
const hcYouthMan = (hc, id) => (hc && Array.isArray(hc.youth) ? hc.youth.find(m => m.id === id) || null : null);
/* The places left in the pool this close season: HC.max, less the pool, less those picked, plus those released for them (the swap). */
const hcYouthRoom = hc => { const R = hc.report || {}; return HC.max - hc.pool.length - (R.up || []).length + (R.rel || []).length; };
/* Whether one more can be promoted this close season with no one released: fewer than HC.u20.promote picked, and a place left for him. */
const hcYouthCan = hc => { const up = (hc.report && hc.report.up) || []; return up.length < HC.u20.promote && hcYouthRoom(hc) > 0; };
/* The seniors who may be released for a promotion (the swap): the pool, less those already released for another, the oldest first and
   then the weakest (the owner's decisions of 22 Dec 2026: "the oldest or weakest first is fine"). */
const hcReleasable = hc => { const gone = new Set(((hc.report && hc.report.rel) || []).map(p => p[1])); return hc.pool.filter(m => !gone.has(m.id)).sort((a, b) => b.age - a.age || hcOverall(a) - hcOverall(b) || a.id - b.id); };
/* Promote on the close season's screen: picks him for the pool as Start Year is pressed, or a second tap takes it back (and the senior
   released for him, if any, stays). With the pool full (HC.max, the picks counted) he needs a senior released for him (rel, the chooser's
   pick, src/ui-coach.js): without one he is refused. A take-back that frees a place also drops the latest swap the place now covers: a
   senior goes only while the pool is full (the review of the swap: taking back a free pick left a swap's senior going for nothing). Not on
   Kids. */
function hcYouthPick(id, rel) {
  const hc = headCoach, R = hc && hc.report;
  if (practice || !hc || hc.stage !== 'close' || !R || hcKidsOn() || !hcYouthMan(hc, id)) return false;
  if (!Array.isArray(R.up)) R.up = [];
  if (!Array.isArray(R.rel)) R.rel = [];
  const at = R.up.indexOf(id);
  if (at >= 0) { R.up.splice(at, 1); R.rel = R.rel.filter(p => p[0] !== id); while (R.rel.length && hcYouthRoom(hc) > 0) R.rel.pop(); }
  else if (hcYouthCan(hc)) R.up.push(id);
  else if (R.up.length < HC.u20.promote && rel != null && hcReleasable(hc).some(m => m.id === rel)) { R.up.push(id); R.rel.push([id, rel]); }
  else return false;
  hcSave();
  return true;
}
/* Pick For Me's choice of who to release for a three-star youngster (the owner's decisions of 22 Dec 2026): the weakest senior who is
   neither the best at his shirt (hcFirstSeven) nor your captain, nor released already, nor one whose going would leave his shirt below
   the pool's three (HC.perShirt; the youngsters joining counted, the one the place is made for too: kid); the older first on a tie. null
   with nobody. (The review of the swap: with no floor a release left a shirt one senior deep in 3 of 57 releases over 12 nations x 12
   years; with this one, none, and 64 releases.) */
function hcReleaseAuto(hc, kid) {
  const best = new Set(hcFirstSeven(hc.pool).filter(Boolean).map(m => m.id)), cap = hc.pref && hc.pref.c, R = hc.report || {};
  const gone = new Set((R.rel || []).map(p => p[1])), up = (R.up || []).map(id => hcYouthMan(hc, id)).filter(Boolean).concat(kid ? [kid] : []);
  const at = s => hc.pool.filter(m => m.pos === s && !gone.has(m.id)).length + up.filter(m => m.pos === s).length;
  return hcReleasable(hc).filter(m => !best.has(m.id) && m.id !== cap && at(m.pos) > HC.perShirt).sort((a, b) => hcOverall(a) - hcOverall(b) || b.age - a.age || a.id - b.id)[0] || null;
}
/* Pick For Me's promotions (Skip Ahead): the best first, as many as the pool is short of HC.pool, then anyone who would be one of his shirt's
   three, up to HC.u20.promote and the room in the pool; then any three-star youngster left, up to HC.u20.promote, with the pool full a
   senior released for him (hcReleaseAuto). Sets hc.report.up and .rel and returns the picks. None on Kids. */
function hcYouthAuto(hc) {
  const R = hc && hc.report;
  if (!R || !Array.isArray(hc.youth) || hcKidsOn()) return [];
  const room = Math.min(HC.u20.promote, HC.max - hc.pool.length), short = HC.pool - hc.pool.length, up = [];
  const third = s => { const at = hc.pool.filter(m => m.pos === s).map(hcOverall).sort((a, b) => b - a); return at.length < HC.perShirt ? -Infinity : at[HC.perShirt - 1]; };
  const order = hc.youth.slice().sort((a, b) => hcOverall(b) - hcOverall(a) || b.age - a.age || a.id - b.id);
  for (const m of order) if (up.length < room && (up.length < short || hcOverall(m) >= third(m.pos))) up.push(m.id);
  R.up = up; R.rel = [];
  for (const m of order) {
    if (up.length >= HC.u20.promote || up.includes(m.id) || hcYouthStars(m) !== 3) continue;
    if (hcYouthRoom(hc) > 0) { up.push(m.id); continue; }
    const g = hcReleaseAuto(hc, m); if (!g) continue;
    up.push(m.id); R.rel.push([m.id, g.id]);
  }
  return up;
}
/* Start Year's part for the Under-20s (Stage 6a): those picked into the pool, anyone on the list at 21 gone, and today's academy where the
   pool is still short of HC.pool. Before the year moves on (the academy's men start in the new year). */
function hcYouthOn(hc) {
  if (!Array.isArray(hc.youth)) hc.youth = [];
  // on Kids nobody is promoted, whatever was picked before Kids came on (the review of Stage 6a: a Kids Start Year promoted them); a
  // 21-year-old still goes, as the close season told him
  // on Kids nobody released either: a senior goes only as the player he made room for joins (the swap)
  const left = [], up = hcKidsOn() ? [] : youthPromote(hc, (hc.report && hc.report.up) || [], { rel:(hc.report && hc.report.rel) || [], left }), gone = hc.youth.filter(m => m.age >= HC.u20.out), nat = hcNation(hc);
  hc.youth = hc.youth.filter(m => m.age < HC.u20.out);
  if (hc.pref) for (const k of ['c', 'k']) if (left.some(m => m.id === hc.pref[k])) hc.pref[k] = null;   // your captain or kicker released: Pick For Me's again
  const n = HC.pool - hc.pool.length, academy = n > 0 && nat ? hcAcademy(hc, nat, n) : [];
  return { up, gone, academy, left };
}
function hcNewYear() {                                 // Start Year N on the close season's screen; with both jobs, the club's season too (Club 3)
  if (typeof clubLinked === 'function' && clubLinked()) return clubNewSeason();
  return hcNewYearOwn();
}
function hcNewYearOwn() {
  const hc = headCoach;
  if (practice || !hc || hc.stage !== 'close' || (typeof storeHas === 'function' && !storeHas('coach'))) return false;
  hcYouthOn(hc);
  hc.year++; hc.win = 'champ';
  hcOpenWindow(hc);
  hcLast = null;
  hcSave();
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
  const hc = hcJob(), m = hcMan(hc, id) || hcYouthMan(hc, id);   // an Under-20 too (Stage 6a)
  if (practice || !m) return false;
  const r = nameText(s, SQUAD_SURNAME), n = nameText(k, SQUAD_NICK);
  if ((r && !nameOk(r)) || (n && !nameOk(n))) return false;
  if (r && r !== m.s) m.r = r; else delete m.r;
  if (n) m.k = n; else delete m.k;
  save();
  return true;
}

/* ---------- Skip Ahead ---------- */
/* The stops as saved: each of HC_STOPS on unless switched off. */
function hcSkipClean(k) {
  const K = k && typeof k === 'object' && !Array.isArray(k) ? k : {}, S = K.stops && typeof K.stops === 'object' ? K.stops : {};
  return { to:HC_SKIP_TO.includes(K.to) ? K.to : 'window', stops:Object.fromEntries(Object.keys(HC_STOPS).map(id => [id, S[id] !== false])) };
}
/* A man's star traits as his own skills earn them: each trait of his shirt (or his second shirt) whose skill is HC.star or more, as
   hcStarsOf gives a seven theirs. */
const hcStarIds = m => (typeof TRAITS === 'undefined' ? [] : TRAITS.filter(tr => (tr.shirts.includes(m.pos) || (m.alt && tr.shirts.includes(m.alt))) && m.sk[HC_KEYS.indexOf(tr.skill)] >= HC.star).map(tr => tr.id));
/* What the captain's and the target's stops remember through a skip (hcSkip, and with both jobs the club's clubSkip, src/club.js).
   They see what came before the skip too (the review, 21 Dec 2026: a skip a window at a time never stopped for a target missed twice
   running, and a skip from a window's end never for the captain retiring, as neither counted what it had not played itself): the windows
   missed running at the end of the history, and the captain as he stands (yours, else the one Pick For Me would name). After that the
   captain is the one who led the most of this year's Tests in the skip, the latest of them on a tie (Stage 3: a stand-in who had the
   armband for the year's last Test, the captain rested, hid the captain's retirement, tools/coach-skip.mjs). */
function hcSkipEyes(hc) {
  let missed = 0, captain = null, name = '';
  const led = new Map();
  for (let i = hc.history.length - 1; i >= 0 && hc.history[i].met === false; i--) missed++;
  const c0 = hc.pref && hcMan(hc, hc.pref.c) ? hc.pref.c : hc.squad && hc.stage !== 'close' ? (hcSheet(hc) || {}).c : null;
  if (c0 != null && hcMan(hc, c0)) { captain = c0; name = hcName(hcMan(hc, c0)); }
  return {
    test() {                                           // before each Test: who leads it
      const s = hcSheet(hc); if (!s || !hcMan(hc, s.c)) return;
      led.set(s.c, (led.get(s.c) || 0) + 1);
      if (captain == null || !led.has(captain) || led.get(s.c) >= led.get(captain)) { captain = s.c; name = hcName(hcMan(hc, s.c)); }
    },
    misses:o => (o.target && !o.met ? missed + 1 : 0),   // the windows missed running, this one (hcOutcome's o) with them
    window(n) { missed = n; },                         // the window banked
    captainGone:() => (captain != null && !hcMan(hc, captain) ? name : null),
    year() { led.clear(); }                            // a new year: its own captain
  };
}
/* Skip Ahead: Instant in bulk, to `to` (HC_SKIP_TO), Pick For Me picking every squad and every seven, close seasons running themselves,
   stopping at the Full Game's refusals and at each stop switched on. Saves once a year and once at the end. The summary, or null when
   it cannot start (a Test under way, practice, no job, a bad `to`):
   { to, from:{ year, win }, at:{ year, win, stage }, stop:{ id, line } | null, stops:[{ id, line }], tests, w, d, l, windows:[{ year, kind, place, w, d, l, won, met, finish }],
     trophies:[{ kind, year }], debuts:[names], retired:[{ s, age, caps, pos }], promoted:[names], released:[names], risers:[{ s, pos, from, to }], ms }
   Each window whose end the skip reached having played Tests in it, its w, d and l those Tests (so the windows add up to the skip's own),
   its place, won, met and finish the window's as it ended; its trophies with it. stop: the first of stops, every stop that came at once
   (a close season can see a target missed twice, the captain retiring and a special skill earned together: each is told). */
function hcSkip(to, stops) { const run = hcSkipRun(to, stops); let r = run.next(); while (!r.done) r = run.next(true); return r.value; }   // all of it at once
/* The same, a Test at a time (clubSkipRun, src/club.js). */
function* hcSkipRun(to, stops) {
  const hc = headCoach;
  if (practice || !hc || hc.live || !HC_SKIP_TO.includes(to) || (typeof clubLinked === 'function' && clubLinked())) return null;   // both jobs: the club's Skip Ahead runs them (Club 3)
  hc.skip = hcSkipClean({ to, stops:stops || (hc.skip && hc.skip.stops) });
  const on = hc.skip.stops, t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const before = new Map(hc.pool.map(m => [m.id, { ovr:hcOverall(m), caps:m.caps }]));
  // each man's special skills as the stop counts them: the pool's as the skip starts, and an academy recruit's as he joins (the Codex
  // review of PR 74, 21 Dec 2026: a man who joined during the skip and earned one later never stopped it), so joining with one does not stop it
  const stars = new Map(hc.pool.map(m => [m.id, hcStarIds(m).length]));
  const out = { to, from:{ year:hc.year, win:hc.win }, at:null, stop:null, stops:[], tests:0, w:0, d:0, l:0, windows:[], trophies:[], debuts:[], retired:[], promoted:[], released:[], risers:[], ms:0 };
  const stopAt = (id, name, say = HC_STOP_LINES[id]) => { out.stops.push({ id, line:name == null ? pressLine(say) : pressLine(say, name) }); out.stop = out.stops[0]; };
  const missAt = n => (n > 2 ? stopAt('target', n, HC_STOP_LINES.targets) : stopAt('target'));   // three running said "twice" (played through, 25 Dec 2026)
  // N years from the close season: it is a year's end already, as a Squad Day is a year's start, so the new year it opens is not one of
  // them (the review, 21 Dec 2026: 1 Year from there played no Test, stopping at the next Squad Day; End of Year from there plays the year)
  const fromClose = hc.stage === 'close';
  let steps = 0, years = 0, mine = { w:0, d:0, l:0 };   // mine: this skip's Tests in the window under way
  const eyes = hcSkipEyes(hc);
  let on1 = true, back = null;                           // back: what you told the press, come back with a Test of it (src/coach-interview.js)
  hcHush = true;
  try {
    for (let guard = 0; guard < 2000 && !out.stop && on1; guard++) {
      if (hc.stage === 'squad') {
        if (typeof to === 'number' && years >= to) break;
        if (steps && on.world && hc.win === 'world') { stopAt('world'); break; }
        if (!hcAnnounce(hcSquadPick(hc))) { stopAt('locked'); break; }
      } else if (hc.stage === 'tests') {
        eyes.test();
        const card = hcSim();
        hc.sheet = null;                               // Pick For Me picks every seven a skip plays after its first (a seven of your own carries only Test by Test)
        if (!card) { stopAt('locked'); break; }
        const res = card.res > 0 ? 'w' : card.res < 0 ? 'l' : 'd';
        out.tests++; out[res]++; mine[res]++;
        if (card.said) back = card.said;
        out.one = out.tests === 1 ? { opp:card.sides[1], us:card.us, them:card.them, res:card.res, by:card.by || null } : null;   // a skip of one Test tells its score, and how a level knockout was settled (hcResultSay)
        hcHush = false; on1 = (yield card) !== false; hcHush = true;
        if (to === 'test' && hc.stage !== 'done') { steps++; break; }   // a Test that ends its window goes on to the window's end, to be counted there
      } else if (hc.stage === 'done') {
        // the window's end: in the summary when this skip played Tests in it, with those Tests, and only then (the Codex review of PR 74,
        // 21 Dec 2026: End of Window stopped here before counting it, so its summary had no window and the next skip's had this one, a
        // Championship listed for three Summer Tests). Its place, trophy and target are the window's own, as it ended (a World Cup's how
        // far), even where the Full Game stops the skip on its last screen. A window ended before the skip (its last screen already seen)
        // is banked and counted towards the target, but neither listed again nor stopped for: a target missed twice stops the skip once
        const o = hcOutcome(hc), played = mine.w + mine.d + mine.l > 0, miss = eyes.misses(o);
        if (played) {
          out.windows.push({ year:o.year, kind:o.kind, place:o.place, w:mine.w, d:mine.d, l:mine.l, won:o.won, met:o.met, ...(o.finish ? { finish:o.finish } : null) });
          if (o.kind === 'champ' && o.won) out.trophies.push({ kind:'league', year:o.year });
          if (o.triple) out.trophies.push({ kind:'triple', year:o.year });
          if (o.kind === 'world' && o.won) out.trophies.push({ kind:'world', year:o.year });
        }
        mine = { w:0, d:0, l:0 };
        if ((to === 'window' || to === 'test') && steps) {   // stopped on its last screen, and for a target missed twice running if it was
          if (on.target && played && miss >= 2) missAt(miss);
          break;
        }
        if (!hcAdvance()) { stopAt('locked'); break; }
        eyes.window(miss);
        const targetStop = on.target && played && miss >= 2;
        if (hc.stage === 'close') {                     // the year's end: its retirements, and who has earned a star
          const R = hc.report || { retired:[] };
          out.retired.push(...R.retired);
          for (const m of hc.pool) if (!stars.has(m.id)) stars.set(m.id, hcStarIds(m).length);   // the academy's, as they join
          const capGone = eyes.captainGone(), starMan = hc.pool.find(m => hcStarIds(m).length > stars.get(m.id));
          const kid = (R.fresh || []).map(id => hcYouthMan(hc, id)).find(m => m && hcYouthStars(m) === 3);   // Stage 6a: a three-star youngster in the intake
          for (const m of hc.pool) stars.set(m.id, Math.max(stars.get(m.id), hcStarIds(m).length));
          // every stop that comes here, each told (the review, 21 Dec 2026: a target or the captain stopping it hid a special skill earned
          // the same close season, as the count above has moved past it and the next skip counts from there)
          if (targetStop) missAt(miss);
          if (on.captain && capGone != null) stopAt('captain', capGone);
          if (on.star && starMan) stopAt('star', hcName(starMan));
          if (on.youth && kid) stopAt('youth', hcName(kid));
          eyes.year();
          if (out.stop) break;
          if (to === 'year') { steps++; break; }
        } else if (targetStop) { missAt(miss); break; }
      } else if (hc.stage === 'close') {
        if (to === 'year' && steps) break;
        // Stage 6a: Pick For Me's promotions, unless you picked on the close season's screen; who they were for the summary
        if (hc.report && !hcKidsOn() && !(hc.report.up || []).length) hcYouthAuto(hc);
        const ups = ((hc.report && hc.report.up) || []).map(id => hcYouthMan(hc, id)).filter(Boolean).map(m => [m.id, hcName(m)]);
        const rels = ((hc.report && hc.report.rel) || []).map(p => hcMan(hc, p[1])).filter(Boolean).map(m => [m.id, hcName(m)]);   // the swap: those released for them
        if (!hcNewYear()) { stopAt('locked'); break; }
        out.promoted.push(...ups.filter(([id]) => hcMan(hc, id)).map(x => x[1]));
        out.released.push(...rels.filter(([id]) => !hcMan(hc, id)).map(x => x[1]));
        for (const m of hc.pool) if (!stars.has(m.id)) stars.set(m.id, hcStarIds(m).length);   // the promoted and the academy's, as they join
        if (!(fromClose && !steps)) years++;
        save();                                        // once a year
      }
      steps++;
    }
  } finally { hcHush = false; }
  for (const m of hc.pool) {
    const b = before.get(m.id);
    if (m.caps > 0 && (!b || b.caps === 0)) out.debuts.push(hcName(m));
    if (b && hcOverall(m) > b.ovr) out.risers.push({ s:hcName(m), pos:m.pos, from:b.ovr, to:hcOverall(m) });
  }
  out.risers.sort((a, b) => (b.to - b.from) - (a.to - a.from) || b.to - a.to).splice(3);
  if (back && to === 'test') out.stops.push({ id:'said', line:back.line });   // Next Test's result has no card but this summary (clubSkipRun, src/club.js)
  out.at = { year:hc.year, win:hc.win, stage:hc.stage };
  out.ms = Math.round(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0)*10)/10;
  hcLast = null;
  save();
  return out;
}

/* ---------- the save ---------- */
const hcIntOf = (v, lo, hi) => (Number.isInteger(v) && v >= lo && v <= hi ? v : null);
function hcManClean(m, seed = 0, club = false) {
  if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
  const id = hcIntOf(m.id, 1, 1e6), pos = hcIntOf(m.pos, 1, 7), s = nameText(m.s, SQUAD_SURNAME);
  if (id == null || pos == null || !s || !Array.isArray(m.sk) || m.sk.length !== HC_KEYS.length || !m.sk.every(v => Number.isFinite(v))) return null;
  const out = { id, s, age:hcIntOf(m.age, 15, 45) ?? 25, pos, alt:(hcIntOf(m.alt, 1, 7) ?? 0) === pos ? 0 : hcIntOf(m.alt, 1, 7) ?? 0,
    sk:m.sk.map(v => clamp(Math.round(v), 1, 99)), pot:hcIntOf(m.pot, 0, 500) ?? 0, caps:hcIntOf(m.caps, 0, 9999) ?? 0, form:hcIntOf(m.form, -1, 1) ?? 0,
    fit:hcIntOf(m.fit, 0, 2) ?? 0, knock:m.knock === true, st:hcIntOf(m.st, 0, 99) ?? 0, ...hcManNew() };
  // Stage 3's fields: an older save's man loads with none of them (hcManNew's zeros)
  out.sp = Math.min(out.st, hcIntOf(m.sp, 0, 99) ?? 0); out.sw = Math.min(out.st - out.sp, hcIntOf(m.sw, 0, 99) ?? 0);
  const ints = (v, n, lo, hi) => (Array.isArray(v) && v.length === n && v.every(x => Number.isInteger(x)) ? v.map(x => clamp(x, lo, hi)) : null);
  out.dl = ints(m.dl, 5, -98, 98) || out.dl; out.dc = ints(m.dc, 5, 0, 98) || out.dc; out.t = ints(m.t, 4, 0, 99999) || out.t;
  out.rs = hcIntOf(m.rs, 0, 99) ?? 0;                  // Stage 4's run of starts: an older save's man has none
  if (!club) out.fit = Math.min(out.fit, hcFitOf(out.rs));   // fitness from the run (the team sheet's review, 22 Dec 2026): a save from before, Tired after one start, loads Fresh. Never a club man's: his is a knock's (clubFitness), kept as it is
  // Stage 6a: his peak age (always from the seed and his id, so a save from before the ages moved, 26 Dec 2026, has him play two years longer), his
  // warning (an older save's rolled by cleanCoach; none before anyone retires now, so one given under the old ages is dropped),
  // and an Under-20's potential as he joined (pz: kept after promotion, for his stars)
  out.pk = (club ? hcIntOf(m.pk, HC.pk[0], HC.pk[1]) : null) ?? hcPeakOf(seed, id);   // a club man's is never read (HC.retire is his), and kept as it is
  out.rt = m.rt === true && out.age >= HC.pk[0];
  if (Number.isFinite(m.pz)) out.pz = clamp(Math.round(m.pz), 0, 500);
  const r = nameText(m.r, SQUAD_SURNAME), k = nameText(m.k, SQUAD_NICK);
  if (r) out.r = r;
  if (k) out.k = k;
  if (hcIntOf(m.yr, 1, 9999) != null) out.yr = m.yr;
  if (club && typeof m.nt === 'string' && CLUB_LANDS[m.nt]) out.nt = m.nt;   // the country one signed from abroad came from (src/club-scout.js)
  { const tp = trnParts(m.tp); if (tp) out.tp = tp; }   // training's parts of a point (src/club-train.js)
  if (club && hcIntOf(m.g, 1, 9999) != null) out.g = m.g;   // his games for you (src/club-history.js)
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
/* A played Test's checkpoint as saved (hcPlay, hcLiveMark), or null: its kind and round, the score so far (your side first), the share of
   the match played, and the sheet it kicked off with (dropped, Pick For Me's is used, when it is no longer a sheet of the 12). */
function hcLiveClean(L, hc) {
  if (!L || typeof L !== 'object' || Array.isArray(L) || !['champ', 'summer', 'world', 'club'].includes(L.kind)) return null;   // club: a club's league game (src/club.js)
  const round = hcIntOf(L.round, 0, 99), us = ptsOf(L.us), them = ptsOf(L.them), ut = ptsOf(L.ut), tt = ptsOf(L.tt), t = Number.isFinite(L.t) ? clamp(L.t, 0, 1) : 0;
  if (round == null || us == null || them == null || ut == null || tt == null) return null;
  const S = L.s && typeof L.s === 'object' ? L.s : null, s = S && Array.isArray(S.xi) && hcSheetOk(hc, S) ? { xi:S.xi.slice(), c:S.c, k:S.k } : null;
  const g = Number.isFinite(L.g) ? clamp(L.g, 0, 1) : null;   // golden point's share played, when it was left in golden point
  const len = Number.isFinite(L.len) && L.len > 0 ? Math.min(L.len, 3600) : null;   // a half's length in seconds, for the last play's share
  const hm = Number.isFinite(L.hm) ? clamp(L.hm, -1, 1) : null;   // the mood after the half-time talk (Stage 3), for what is left
  const ps = L.ps && typeof L.ps === 'object' && !Array.isArray(L.ps) ? Object.fromEntries(Object.entries(L.ps).filter(([k, v]) => /^[01]-[1-7]$/.test(k) && Array.isArray(v) && v.length === 3 && v.every(x => Number.isInteger(x) && x >= 0 && x <= 999))) : null;   // the played part's count (hcLivePlayed); none before 22 Dec 2026
  const w = L.w != null ? hcWatchClean(L.w) : null;    // a Test being watched: its lever log (Stage 5)
  return { kind:L.kind, round, us, them, ut, tt, t, s, ...(g == null ? null : { g }), ...(len == null ? null : { len }), ...(hm == null ? null : { hm }), ...(ps == null ? null : { ps }), ...(w == null ? null : { w }) };
}
/* A saved job, rebuilt and checked; null for one that cannot be played (no nation of its category, too few men). Never throws: anything
   else broken is put right (a window dropped is drawn again as the hub opens, hcRepair). A save without one loads as it did. */
/* A saved close season's picks and swaps: at most HC.u20.promote picks, each on the list; a swap [his id, a senior's id] only for a pick and
   a senior in the pool, each of them once, and only while the pool, the picks counted, has no place for him (the latest dropped first, as
   hcYouthPick does); a pick with no swap only while the pool has a place for him. { up, rel } */
function hcUpClean(R, inYouth, pool) {
  const up0 = [...new Set(Array.isArray(R.up) ? R.up : [])].filter(inYouth).slice(0, HC.u20.promote), rel = [];
  for (const p of Array.isArray(R.rel) ? R.rel : []) if (Array.isArray(p) && p.length === 2 && up0.includes(p[0]) && pool.some(m => m.id === p[1]) && !rel.some(q => q[0] === p[0] || q[1] === p[1])) rel.push([p[0], p[1]]);
  let free = HC.max - pool.length;
  const up = up0.filter(id => rel.some(p => p[0] === id) || free-- > 0), kept = rel.filter(p => up.includes(p[0]));
  while (kept.length && HC.max - pool.length - up.length + kept.length > 0) kept.pop();
  return { up, rel:kept };
}
function cleanCoach(c) {
  try {
    if (!c || typeof c !== 'object' || Array.isArray(c)) return null;
    const cat = c.cat === 'women' ? 'women' : 'men', nat = hcNationOf(c.nat, cat);
    if (!nat || !Array.isArray(c.pool)) return null;
    const pool = [], ids = new Set(), seed = Number.isInteger(c.seed) && c.seed >= 0 ? c.seed >>> 0 : 0;
    for (const raw of c.pool.slice(0, 40)) { const m = hcManClean(raw, seed); if (m && !ids.has(m.id)) { ids.add(m.id); pool.push(m); } }
    if (pool.length < HC.xi) return null;
    const youth = [];                                  // Stage 6a's Under-20s: an older save has none
    for (const raw of (Array.isArray(c.youth) ? c.youth : []).slice(0, HC.u20.max)) {
      const m = hcManClean(raw, seed);
      if (m && !ids.has(m.id) && m.age <= HC.u20.out) { if (!Number.isFinite(m.pz)) m.pz = m.pot; ids.add(m.id); youth.push(m); }
    }
    const win = ['champ', 'summer', 'world'].includes(c.win) ? c.win : 'champ', K = careerCups();
    let stage = HC_STAGES.includes(c.stage) ? c.stage : 'squad';
    const hc = { cat, nat:nat.id, seed, year:hcIntOf(c.year, 1, 9999) ?? 1, win, stage, pool,
      nid:Math.max(hcIntOf(c.nid, 0, 1e6) ?? 0, ...pool.map(m => m.id), ...youth.map(m => m.id)), squad:null, sheet:null, pref:{ c:null, k:null }, season:null, tests:null, cup:null, target:null,
      history:[], trophies:[], totals:{ tests:0, won:0, drawn:0, lost:0, debuts:0 }, report:null, ...hcLayerOf(c), live:null, skip:hcSkipClean(c.skip),
      talk:hcTalkClean(c.talk), youth };              // Stage 3's talk: an older save's job has none (no words carried, no repeat)
    Object.assign(hc, hcTacKept(c.tac));              // the tactics (26 Dec 2026); a save from before them has none
    trnClean(c.trn, hc);                              // the session before the next game (src/club-train.js); none in a save before it
    if (c.via === 'club') { hc.via = 'club'; hc.base = hcIntOf(c.base, 1, 9999) ?? 1; }   // the Call's (Club 3): woven into the club's calendar
    // an older save's players have no warning: each rolled as the last close season would have (Stage 6a)
    c.pool.slice(0, 40).forEach(raw => { const m = raw && typeof raw === 'object' && typeof raw.rt !== 'boolean' ? pool.find(x => x.id === raw.id) : null; if (m) m.rt = retireRoll(m, hcYearSeed(hc, stage === 'close' ? hc.year : hc.year - 1)); });
    hc.world = hcWorldClean(c.world, hc);             // Stage 6b: an older save's rivals where the game rates them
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
      hc.live = hcLiveClean(c.live, hc);              // a Test left mid-match: finished without you as the game loads (hcLiveLoad)
    } else if (c.report && typeof c.report === 'object') {
      const R = c.report;
      const inYouth = id => youth.some(m => m.id === id), U = R.u20 && typeof R.u20 === 'object' ? R.u20 : null, poy = U ? nameText(U.s, SQUAD_SURNAME) : '';
      hc.report = { year:hcIntOf(R.year, 1, 9999) ?? hc.year, retired:(Array.isArray(R.retired) ? R.retired : []).slice(0, 12).map(hcRetiredClean).filter(x => x && x.s),
        academy:(Array.isArray(R.academy) ? R.academy : []).filter(id => ids.has(id) && !inYouth(id)).slice(0, 12),
        // Stage 6a: the intake, your promotions so far (at most three, while the pool has room, or with a senior released for each past it:
        // the swap, 22 Dec 2026) and the Under-20s' season; none in an older save
        fresh:(Array.isArray(R.fresh) ? R.fresh : []).filter(inYouth).slice(0, HC.u20.max), ...hcUpClean(R, inYouth, pool),
        u20:U && hcIntOf(U.w, 0, HC_U20_GAMES) != null && poy ? { w:U.w, s:poy } : null,
        world:(Array.isArray(R.world) ? R.world : []).slice(0, HC_WORLD.news).map(x => hcWorldLineClean(x, hc)).filter(Boolean) };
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
    if (stage === 'close' && !hc.report) hc.report = { year:hc.year, retired:[], academy:[], fresh:[], up:[], rel:[], u20:null, world:[] };
    hcIvClean(hc, c);                                  // the interviews (26 Dec 2026, src/coach-interview.js); a save from before them has none
    const L = stage !== 'close' ? hcLeftClean(c.leftCard, hc) : null; if (L) hc.leftCard = L;   // a match finished without you, its card not seen yet
    hcIvHold(hc);
    return hc;
  } catch (e) { return null; }
}

// Zero-dependency checks. Full stochastic/balance sweeps are opt-in.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2), part = (args.find(a => /^--part=[1-9]\d*\/[1-9]\d*$/.test(a)) || '--part=1/1').slice(7).split('/').map(Number);
const flags = new Set(args.filter(a => !/^--part=[1-9]\d*\/[1-9]\d*$/.test(a)));
if ([...flags].some(flag => !['--full', '--two-player', '--help'].includes(flag)) || part[0] > part[1]) {
  console.error('Usage: node tools/check.mjs [--full] [--two-player] [--part=1/4]');
  process.exit(2);
}
if (flags.has('--help')) {
  console.log('Usage: node tools/check.mjs [--full] [--two-player] [--part=1/4]\nDefault: build drift/syntax and focused gameplay/UI regressions.\n--full: add existing contact, duel, kicking, movement, passing, team and set-piece suites.\n--two-player: also run the two-player suite (see tools/CHECKS.md).\n--part=1/4: one part of it, the parts together being the whole (GitHub runs four side by side).');
  process.exit(0);
}

const cwd = fileURLToPath(new URL('../', import.meta.url));
const jobs = [
  ['Build', ['tools/build.mjs', '--check']],
  ['version', ['tools/version.mjs']],                       // the version at the foot of Settings: higher than main's wherever the game's files are not main's (26 Dec 2026)
  ...['offline-core', 'offline-ui', 'practice', 'polish', 'feedback', 'transitions', 'input-lifecycle', 'tutorial', 'hints', 'howto', 'postmatch', 'season-data', 'season-ui', 'season-flow', 'arcade', 'camera', 'stamina', 'career', 'career-pro', 'traits', 'cups', 'county', 'local', 'world', 'importer', 'import-service', 'drills', 'drilldemo', 'training', 'tagchase', 'together', 'kids', 'store', 'listing', 'native', 'ratings', 'yourteam', 'sides', 'sound', 'career-audio', 'crowd', 'whistles', 'clarity'].map(name => [name, [`tools/${name}.mjs`]]),
  ['career-life', ['tools/career-life.mjs']],               // the career's Energy, Morale, Team Spirit and dilemmas
  ['locker', ['tools/locker.mjs']],                         // medals, balls and boots, the Legends (its browser part runs where Playwright is installed)
  ['coach', ['tools/coach.mjs']],                           // Head Coach (Stage 1): every nation's first seven calibrated, a whole four-year cycle headless with the save read back at every step, growth capped, Kids, the free first Championship and the lock after it, no money
  ['coach-sheet', ['tools/coach-sheet.mjs']],               // Head Coach's match-day sheet (22 Dec 2026): fitness from a run of starts, every swap keeping seven, Pick For Me resting the tired and always answering, Undo, Kids; in Chromium every one of the 12 to every shirt by tap, finger and mouse at three sizes, the tray's numbers; at a club a squad of 24, its bench of 17 in pages of five, best fit first for a starter picked up
  ['coach-names', ['tools/coach-names.mjs']],               // Head Coach's names: every pool name and every name drawn (every nation, Men and Women, 200 seeds, ten years of academy) passes nameOk and is on no deny-list; never translated; renamable
  ['coach-skip', ['tools/coach-skip.mjs']],                 // Head Coach's Skip Ahead (Stage 2): eight years seeded headless (every window and Test counted, the same seed the same years), each stop, the Full Game's refusals past the free year, never with a Test under way, the save once a year and read back, the time it took; Stage 6b's rivals rising and falling over twelve years (near their rating rank, no plateau, no easier)
  ['coach-talks', ['tools/coach-talks.mjs']],               // Head Coach's talks (Stage 3): every half-time talk and full-time word can backfire, the wrong one more often; praise twice counts for half; the mood held within HC.mood; growth faster under Play, never past potential or the cap; four years Play >= Watch >= Instant, at most 3 points apart; Kids talk with no growth; old saves load; (25 Dec 2026) the talks as pop-up scenes, full time only when worth it, a talk owed kept over a reload; the words in every language; in Chromium a controller, Escape and the hold
  ['coach-decisions-page', ['tools/coach-decisions-page.mjs']],   // the match decisions on the page (26 Dec 2026): every word and number on a card the question's own, the match waiting and never moved by the page, the pitch drawn as it was called, Your Call on its try and at full time; in Chromium by touch, a mouse, the keyboard and a controller, whole at five sizes
  ['coach-interview', ['tools/coach-interview.mjs']],       // interviews after a match (26 Dec 2026): how often and never two running; all 51 questions, each true when it comes up; every answer does what its chips say and nothing else, beside a job that said nothing; what comes back however the next game is played; Reputation's limits, the Call the same with and without them, the crowd once; saves; the words; sixty clubs, three seasons, every way of answering
  ['coach-model', ['tools/coach-model.mjs']],               // Head Coach's match model (Stage 4): equal sides 50 +-1.5% with 2 to 4% drawn and 5.0 to 5.5 tries, each ability and the Six Nations near simMatch, golden point in knockouts, Stamina and the stars the right way and each star sized, fatigue late in a half, a season's tiredness slight and never on Kids, the timeline tallied the result, seeded with no global random, levers capped, G4 (each plan within 0.5 of Balanced), tactics (26 Dec 2026: the default every match as it was, no choice better by itself, a push at the weak side worth 2 to 4 in 100), under 2 ms a match, G9's places against simMatch's pinned figures, Skip Ahead's balance at the level the owner kept on 22 Dec 2026, no money
  ['coach-watch', ['tools/coach-watch.mjs']],               // Head Coach's Watch (Stage 5): G1 (no input is Instant to the byte, Finish Now at 108 moments is watching on), a Test left mid-Watch replayed from its lever log as the game loads, G3 (the best of 64 lever bots at most +1 a hundred over Instant, out of sample, both sides; with real uneven sides at most +1 on average, Kick for Territory not following the kicking gap), G4 (each plan within 0.5 of Balanced and a real trade), the lever cap, tactics (26 Dec 2026: any change at any time, saved and played out the same, a sensible coach worth 3 to 6 in 100), two changes of plan a half with a third refused in words, half time held whatever panel is open with no Pause, the live text readable, true and never repeated, each try one flash with the match held (25 Dec 2026), no substitutions, Kids with no Tactics, the words in every language; in Chromium the sheet's Watch, a controller, Escape and the hold at three sizes, clicks landing as the panel updates, no number covered on the pitch, reduced motion
  ['coach-scout', ['tools/coach-scout.mjs']],               // the scout's report before a match (26 Dec 2026): what is in it and what a scout of each level knows; Use This Plan; nothing drawn; the plan against the default tactics over 72 matches, and what it says it is worth; in Chromium at five sizes whole at every level
  ['coach-calls', ['tools/coach-calls.mjs']],               // Watch's penalty calls and the Decisions slider: the assistant's call every time is Instant to the byte, what is offered is true, who is asked and how often, a call leaving what was shown as it was, Finish Now and a match left, no way of calling worth more than about 6 wins in 100, saves; in Chromium by touch, a controller and the keyboard at three sizes, five languages
  ['coach-decisions', ['tools/coach-decisions.mjs']],       // Watch's other calls (26 Dec 2026): your own scrum (Left, Keep Hold, Right), a man through (Back Himself or Pass) and Scrum at a penalty: nobody asked, or left alone, today's match to the byte, a log from the version before as it played; every number within 1 in 100 of what comes; who is asked when; the card's shape and reasons; a match opened again after any call; what your calls brought; the bigger number right for a man through; read well worth more than any fixed rule (DEEP=1 has the whole table)
  ['coach-youth', ['tools/coach-youth.mjs']],               // Head Coach's Under-20s and retirement (Stage 6a): youthIntake, youthPromote and retireRoll on any job; the peak age 31 to 33 and 35/60/100% after it, nobody past 35, at least 5% playing at 35; every retirement warned a season ahead; the list's limits (8, 17 to 20, 3 promoted, gone at 21); an 8-year skip timed; old saves; the same seed the same intake; Kids as before; the close season's Promote held, a controller and the keyboard reaching it, at three sizes in English and French (its browser part runs where Playwright is installed)
  ['club', ['tools/club.mjs']],                             // club mode's league engine (Club 1): the pyramids (one parent each, checked against the real 2026-27 moves; every union's own or England's), fair fixtures (home and away, 22 or 26 games; Kids each club once), 20 seasons x 50 seeds with every division its size, 2 up and 2 down, level means near their norms, your own club at the bottom, rivals rising and falling, deterministic, under 20 ms a season, the match model's parity with simMatch, the save read back, no money, the iPhone build's names
  ['club-season', ['tools/club-season.mjs']],               // club mode's playable season (Club 2): a fresh seven at its club's row within HC.cal; no club seven past the weakest nation; the season home and away, the table, promotion and relegation, the board's target, warning, sack and three clubs; your own club never sacked; Kids each club once; cleanClub round trip and tolerance, a national-only save unchanged; 10 seasons skipped; an Instant bot a median 0 levels from mid-pyramid; Play >= Watch >= Instant; no money (section 9a); the hub's tiles, the hold, Back, capped lists; six free games then the Full Game; with TRYLINE_PLAYWRIGHT=1 the flow in Chromium at three sizes
  ['club-call', ['tools/club-call.mjs']],                   // the Call and both jobs (Club 3): Union Watch and when the Call comes; 12 seasons of both in one calendar; Play, Watch and Instant of either in its turn, the app closed mid-game; four national years to the byte as Coach a Nation's; the close season of both, the Under-20s in it; a club seven through the Test weeks; Skip Ahead, the sack; saves from before it; with TRYLINE_PLAYWRIGHT=1 the flow in Chromium at two sizes
  ['club-history', ['tools/club-history.mjs']],             // the club's records, Hall of Fame and season-end paper: ten seasons against a count kept there; only games for you; every way of leaving; fees; the paper once, over a reload, never after a sack or a skip; saves from before it and damaged ones; read by no rule of the match, the money or the board; its screens at their fullest in five languages and three sizes
  ['club-market', ['tools/club-market.mjs']],               // the transfer market's rules (Club 5): the fee's examples; the lists of 63 summers in every pyramid and the same after a reload; every reason a signing or a bid is refused; the squad always 14 to 24 and every Oval accounted for under a random coach; a signing weakening the club left; Minis and Kids none, Juniors, both jobs, old and damaged saves; Skip Ahead's stop; buying to sell back never paying; a sensible coach and a spend-everything one against the assistant; its screen by touch, controller and keyboard in five languages
  ['club-works', ['tools/club-works.mjs']],                 // staff and the ground (Club 6): each level's part, growth's ceiling, prices against what they bring, every refusal, the money exact, the ages, saves, a careful coach over ten seasons, a match that never reads them; in Chromium by touch, a controller and the keyboard at two sizes (where Playwright is installed)
  ['club-tickets', ['tools/club-tickets.mjs']],             // ticket prices: Normal as it was to the Oval; each price's crowd, money and morale, for the next home game only; when it can change and whose; the mood's limit; every home game books what the screen says; saves; in Chromium by touch, a controller and the keyboard at three sizes, five languages
  ['club-crowds', ['tools/club-crowds.mjs']],               // crowds that follow how the club does (26 Dec 2026): what a place against the board's target brings, game by game; a full ground turns people away and a step of it lets them in, on every screen that says so; up a league, over the summer and after the sack; nothing bought moves it; saves; three seasons at 112 clubs
  ['club-ask', ['tools/club-ask.mjs']],                     // club dilemmas: when and which over many seasons; each answer does what its chips say, for one game; the money exact; Kids no money and nothing bad; unanswered nothing happens; saves; sixteen pictures; in Chromium by touch, a controller and the keyboard at three sizes, five languages
  ['club-pairs', ['tools/club-pairs.mjs']],                 // partnerships: starts together counted alike however a game is played, kept over a summer, over when one leaves; what each is worth; Kids and Minis nothing; the warning before a sale or a release; saves; in Chromium the links on the team sheet at three sizes, five languages
  ['club-world-live', ['tools/club-world-live.mjs']],         // the other clubs' players, moves and bids, the search and the shortlist, the news, the rival and the big games (26 Dec 2026): the same people week to week and year to year, the same world after a reload and by any route, the leagues level over 20 seasons, nothing made by buying to sell on, a shortlist loses a third at most, Minis and Kids as they were, saves under 3 KB more
  ['club-mood', ['tools/club-mood.mjs']],                   // character and mood: the four characters, what lifts and lowers a mood, Unhappy asks more and Wants Out signs nothing, Kids and Minis none of it, saves, seasons left to the assistant; in Chromium the player's sheet, the squad and Contracts at five sizes
  ['leagues', ['tools/leagues.mjs']],                       // Leagues, a club's table page (26 Dec 2026): the ladder in every union, every league's table counted again from its fixtures and results, who goes up and down, what a league brings, your results, nothing saved or drawn; in Chromium at five sizes by touch, keys and a controller, and on a slow phone
  ['club-seen', ['tools/club-seen.mjs']],                   // what the testers saw (24 Dec 2026): Skip Ahead's season whole, a battle's bar as its word; in Chromium at four phone sizes, five languages: names and leagues inside their boxes and clear of the ratings, accents, the captain and kicker's targets, the lines that were missing, both jobs' buttons, Market's Back
  ['club-deals', ['tools/club-deals.mjs']],                 // contracts on their own screen and Skip Ahead's Automatic (25 Dec 2026): a tap only shows a player, Release asks and undoes to the byte, a year or two more, the close season's choices, the hub's tiles; Automatic stops for every dilemma and plays the same season as one played a game at a time; in Chromium by touch, a controller and the keyboard at three sizes, five languages
  ['squad', ['tools/squad.mjs']],                           // Squad from the hub (26 Dec 2026): a card each and the panel a tap opens: a tap only shows, a new contract, Release that asks and undoes to the byte, Full Profile and back; in Chromium at five sizes everyone in view, every state of the panel whole, by touch, keyboard and controller
  ['manage-bar', ['tools/manage-bar.mjs']],                 // Club, Team and Squad along the foot of Manage's pages (26 Dec 2026): where each leads for a club, a nation and both jobs, the pages with no bar, Back; in Chromium at five sizes the tabs in one place, nothing under the bar, touch, keyboard and controller
  ['club-news', ['tools/club-news.mjs']],                   // the news on the Club page and its card, Derby on the next game and the result, and the big game's card (26 Dec 2026): what each says against the rules, once each, Let It Run the same season to the byte, never two cards at once; in Chromium at five sizes everything whole, the list scrolled three ways, and nothing pressed on a card that came up by itself
  ['season-run', ['tools/season-run.mjs']],                 // Automatic, a result at a time (26 Dec 2026): a club, both jobs and a nation the same to the byte as Instant one by one, whatever is pressed and wherever the app is closed; each result as the book and the table have it; every stop; in Chromium at five sizes the page whole, Pause, Escape, the app hidden, and a finger tapping all through a season answering no dilemma
  ['page-help', ['tools/page-help.mjs']],                   // how a page works, behind its ? (26 Dec 2026): the table; the ? pressed on every page of Manage by every kind of club, a nation and both jobs; the hint once a page; and the rule, no line on those pages saying how something works; in Chromium at five sizes the hint, the ? and its card by touch, keyboard and controller, a dashed button pressed by nothing, and the rule over what is drawn
  ['club-sponsors', ['tools/club-sponsors.mjs']],           // sponsors, match-day ideas and fundraising (25 Dec 2026): the offers and what they are worth, haggling at the odds it says, paid to the Oval, an idea a home game and its rest, an event once a season, none on Minis, Kids or Juniors, saves, a small profit by place, hands off and looked after; with Chromium the screens at three sizes in five languages
  ['left-card', ['tools/left-card.mjs']],                   // the card of a match finished without you (25 Dec 2026): a nation's and a club's in every kind of round, the same card however many loads later, seen once; its Full-Time Talk once; both jobs; another language; damaged saves; in Chromium the page closed in the middle of a match and loaded three times
  ['club-money', ['tools/club-money.mjs']],                 // club money (Club 4): the coin and its one formatter; the ledger exact; mid-table and the first season up at every level; contracts, the wage limit, releases; the board's warning and sack for the red; Minis, Kids, Juniors and a switch between them; both jobs (a Test week booked as Instant, once; the nation never shows money; one close season; the sack and Start Fresh); the iPhone's free six games; saves from before it in every stage; money never changing a score
  ['career-season', ['tools/career-season.mjs']],           // scripted careers end to end with the real cups, old saves, every phase's screens
  ['taps', ['tools/taps.mjs']],                             // a double tap on any button that changes screen presses nothing on the next (21 Dec 2026): every such button mapped, each double-tapped 30 to 300ms apart at three sizes by touch and mouse, the tap 500ms on pressed (where Playwright is installed)
  ['home', ['tools/home.mjs']],                             // the home's headlines, My Team, the competitions by tier, the Legends' gate (its browser part runs where Playwright is installed)
  ['picker', ['tools/picker.mjs']],                         // the team screen side by side: the ladder, Left Right Up Down and a country, the swipe, the lock, the picks kept, each one-side mode, GAME_VERSION (its browser part runs where Playwright is installed)
  ['links', ['tools/links.mjs']],                           // 1.10: no default club, the Filter at the top, the setup's Difficulty, team links (#club=farnham, offline too), an old save's Farnham, Team and Settings' tabs (its browser part runs where Playwright is installed)
  ['players', ['tools/players.mjs']],                       // several players on one phone (20 Dec 2026): a phone with one player byte for byte, today's save into player 1 (backup, every field, twice), players kept apart, a crash and a full phone at every write, the app's copy in order and put back, Remove, names and badges, the size budget
  ['profile', ['tools/profile.mjs']],                       // the profile: the first launch's setup (age group, level, club, look), the player made setting the sex and the teams, My Profile, the save field, your player in the box, New Career and every match you play, no draw moved (its browser part runs where Playwright is installed)
  ['pressure', ['tools/pressure.mjs']],                     // pressure, the spill and the egg's bounce; PRESSURE off pinned to b706c3e
  ['maul', ['tools/maul.mjs']],                             // the maul: the trigger and its gates, the CPU's call, each result, the wheel, the world's maul, two player, the cards, MAUL off as before (its browser part runs where Playwright is installed)
  ['edge', ['tools/edge.mjs']],                             // Easy's edge: who has it, each lever's size, the Line Break, On Fire's Easy numbers, EDGE off as 90353c3
  ['adults-match', ['tools/adults-match.mjs']],
  ['last-play', ['tools/last-play.mjs']],
  ['play-tactics', ['tools/play-tactics.mjs']],             // the coach's tactics in a match you play (26 Dec 2026): who has them, the default untouched, where each man is sent, the weak side, the pause card's Tactics
  ['skip-time', ['tools/skip-time.mjs']],                   // Skip to Full Time (25 Dec 2026): where it is offered, asked once, from every close-up to full time by the engine, recorded as played, nothing personal from the computer's play (its browser part runs where Playwright is installed)
  ['matchday', ['tools/matchday.mjs']],
  ['pause-controls', ['tools/pause-controls.mjs']],
  ['grounds', ['tools/grounds.mjs']],
  ['kit-wear', ['tools/kit-wear.mjs']],
  ['kicker-art', ['tools/kicker-art.mjs']],
  ['contact-art', ['tools/contact-art.mjs']],
  ['opposition', ['tools/opposition.mjs','1','--opening']],
  ['half-review', ['tools/half-review.mjs']],
  ['coach-board', ['tools/coach-board.mjs']],
  ['try-replay', ['tools/try-replay.mjs']],
  ['replay-3d', ['tools/replay-3d.mjs']],                   // the 3D replay: the models, the poses, a planted foot, the camera, the scorer over the line, the match untouched, and the 2D replay where there is no WebGL 2 (its browser part runs where Chrome is)
  ['scenes-3d', ['tools/scenes-3d.mjs']],                   // the duels and the jackal in 3D: the ring where the 2D one is, every outcome shown as it was decided, a match the same with it on and off (its browser part runs where Chrome is)
  ['ground-3d', ['tools/ground-3d.mjs']],                   // the club's ground in 3D: every step of every part seen, flags in the club's two colours, the camera clear of the stands, and the flat picture wherever 3D cannot be drawn (its browser part needs TRYLINE_PLAYWRIGHT=1)
  ['voice-pack', ['tools/voice-pack.mjs']],
  ['conditions', ['tools/conditions.mjs']],
  ['tactics', ['tools/tactics.mjs']],
  ['space', ['tools/space.mjs']],                           // Adults' moment on the ball after a pick-up: who has it, its length, never after a pass, no draw, SPACE off as 32a8e74
  ['pass-length', ['tools/pass-length.mjs']],               // the hold sets the pass's length: a tap to the nearest man, the hold stepping out to each age's max, the CPU capped, the pace, arc, spin and follow-through, PASS_LEN off as 32643fa
  ['knock', ['tools/knock.mjs']],                           // the knock-ons: each lever's size, the Big Hit's spill yours only, the Knock-On tag, one draw a catch, KNOCK off as 20cbcaf
  ['calls', ['tools/calls.mjs']],                           // the possession calls and the interception rules: each call, colour and sound, On Fire after its moment, the Line Break held, no interception out of the hands, nobody down, retiring or offside playing the ball, CALLS off as b4a25d5 (its browser part runs where Playwright is installed)
  ['running-moves', ['tools/running-moves.mjs']],           // the runner's moves: each pair of pushes on touch, keys and pads, what is steering, what each does and costs, how rarely one goes off by accident, Kids and the CPU as they were, MOVES.run off as c23dc3a
  ['chase', ['tools/chase.mjs']],                           // the kick chase: the gate, the onside chasers, the pace and its end, the catching side late but never your own input, no new draw, CHASE off as b4a25d5, the win-back rates
  ['stick', ['tools/stick.mjs']],                           // the touch stick and the buttons never stay stuck, and a card's button works under a second finger (its browser part runs where Playwright is installed)
  ['results-game', ['tools/results-game.mjs']],             // real results: results.json's checks, the UK date and the Form's window, who has a boost (never Kids or Minis), the copy a match plays, RESULTS off and no file as before, fetching on the web and in the app, the box, the cards and the hub (its browser part, the fit at five sizes, runs where Playwright is installed)
  ['kits', ['tools/kits.mjs']],                           // kit designs and a third colour: the data, kitPaint, the icons, the close-ups, the clash rule, the saves, no draw, the Top camera plain, KITS off as 02b9700 (its browser part, the sprite bake and Create Team's rows, runs where Playwright is installed)
  ['results', ['tools/results.mjs']],
  ['results-run', ['tools/results-run.mjs']],               // the weekly job start to finish over made-up weeks: one league's or one club's trouble stays its own
  ['duel', ['tools/duel.mjs']],                             // the Skills Duel: the draw (random, no repeats, the youngest's games only), the same seed and draws for both players, scoring and tiebreaks, the decider, nothing written, free on every tier                       // real results, the weekly job's side: the parsers against saved pages, the owner's boost rules and window, the validator, the refusals, robots.txt, the mapping against the game, results.json, the PR-only workflow (no network)
  ['lang', ['tools/lang.mjs']],                             // the languages: every phrase has a line in each, with its places; a match the same in every language; the Language setting
  ['names', ['tools/names.mjs']],                           // Name Your Squad and the name check (1.11): every listed word and its disguises turned away, real names and every side let through, the save, the card, the banners, no draw moved, nothing sent
];
if (flags.has('--full')) {
  for (const name of ['contact', 'duels', 'goalkicks', 'moves', 'passing', 'teams', 'setpieces', 'browser']) jobs.push([name, [`tools/${name}.mjs`]]);
}
if (flags.has('--two-player')) jobs.push(['two-player', ['tools/twoplayer.mjs']]);

let passed = 0, failed = 0;
// a merge once listed the club check twice (23 Dec 2026, the review of Stage 6b) and left its section twice in CHECKS.md
const twice = jobs.map(([name]) => name).filter((name, i, all) => all.indexOf(name) !== i);
const notes = readFileSync(new URL('./CHECKS.md', import.meta.url), 'utf8').split('\n').filter((line, i, all) => line.length > 200 && all.indexOf(line) !== i);
if (twice.length || notes.length) {
  console.error(`Listed twice: ${[...twice, ...notes.map(line => 'CHECKS.md, ' + line.slice(0, 60))].join('; ')}`);
  process.exit(1);
}

/* One part of it: the build's check first in every part, then the suites dealt out longest first, each to the part with the least to do so far.
   Seconds on GitHub's machine, 25 Dec 2026; any other is taken as 3. A suite missing here, or slower since, only makes a part longer. */
const SECONDS = { 'club-market':144, 'coach-interview':60, 'play-tactics':8, 'coach-watch':113, coach:100, 'scenes-3d':98, 'coach-model':92, chase:72, 'career-life':53, locker:53, 'club-call':50, club:45, players:44, 'running-moves':41, 'career-pro':40, 'club-money':39, camera:35, 'club-works':110, 'club-world-live':18, kids:32, knock:27, edge:25, calls:22, training:21, 'career-season':19, maul:17, 'results-game':15, 'coach-skip':15, pressure:14, home:14, cups:14, 'coach-scout':24, 'replay-3d':12, 'pass-length':12, career:12, 'coach-calls':13, 'coach-decisions':25, 'coach-decisions-page':10, 'skip-time':10, 'coach-talks':9, kits:9, traits:8, 'club-sponsors':8, 'season-run':8, 'page-help':7, hints:8, whistles:8, 'club-ask':7 };
if (part[1] > 1) {
  const load = new Array(part[1]).fill(0), mine = new Set(['Build']);
  for (const [name] of jobs.slice(1).sort((a, b) => (SECONDS[b[0]] || 3) - (SECONDS[a[0]] || 3))) { const at = load.indexOf(Math.min(...load)); load[at] += SECONDS[name] || 3; if (at === part[0] - 1) mine.add(name); }
  console.log(`Part ${part[0]} of ${part[1]}: ${mine.size - 1} of ${jobs.length - 1} suites, about ${Math.round(load[part[0] - 1]/60)} minutes on GitHub`);
  jobs.splice(0, jobs.length, ...jobs.filter(([name]) => mine.has(name)));
}

const started = performance.now();
for (const [name, args] of jobs) {
  const start = performance.now();
  const result = spawnSync(process.execPath, args, { cwd, encoding:'utf8', maxBuffer:32*1024*1024 });
  const seconds = ((performance.now() - start)/1000).toFixed(1);
  if (result.status === 0 && !result.error) {
    passed++;
    const lines = result.stdout.trim().split('\n').filter(Boolean);
    const summary = [...lines].reverse().find(line => /\b(?:assertions? passed|passed,? \d*|checks? passed|passed\b|unchanged|verified|up to date)/i.test(line));
    console.log(`PASS ${name} (${seconds}s)${summary ? ' · ' + summary.trim() : ''}`);
  } else {
    failed++;
    console.error(`FAIL ${name} (${seconds}s)${result.signal ? ' · signal ' + result.signal : ''}`);
    if (result.stdout) process.stderr.write(result.stdout);
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.error) console.error(result.error.message);
    // A stale/invalid bundle makes every subsequent result misleading.
    if (name === 'Build') break;
  }
}
console.log(`${passed} passed, ${failed} failed · ${((performance.now() - started)/1000).toFixed(1)}s`);
process.exitCode = failed ? 1 : 0;

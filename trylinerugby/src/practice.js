/* =========================================================
   Skill Games: the drill picker (the home's Skill Games step), the ready and result card, and the rules every drill keeps.
   No championship result, played count or tutorial memory is written here. The drills themselves are in training.js.
   practiceStart(id, { onDone, leaveLabel? }) runs a drill for a caller (the career): every way out of it (the card's Back to
   Career, or leaveLabel; Back or Escape on the card; Pause then Back to Career) restores the settings exactly as leaving does,
   shows the home screen, then calls onDone({ id, stars, success, skill, role? }) once. It reports the best finished run of the visit, so
   Try Again never costs what was won; a visit with no finished run reports quit: true and 0 stars.
   opts.once (a session in Manage, src/club-train.js): one go, so no Try Again and Continue is the result card's one way on, and opts.onStart is called as the
   run starts, with the save written then (practiceKeep): before that, leaving is as if it had never been opened. opts.onFinish is called with the result as the card with it comes up, and
   saved: closing the app there loses nothing, and Continue only goes back.
   A Skills Duel's turn (src/duel.js) is a caller's drill with opts.sduel ({ seed, role, eyebrow }): its draws come from the duel's seed
   (sduelDeal), Pass Around the Circle plays the role drawn, there is no Watch How by itself, no Try Again and no Next Game, the result card's
   one way on is Continue, and leaving before the end is Leave Duel, pressed twice. It writes nothing: no stars to the Locker, no drillSeen.
   onDone hears the run's result with sduel: { stars, line, v } (sduelResult) added.
   ========================================================= */
const PRACTICE_DRILLS = [                                   // tag and handling first; contact marks the games under Contact Games (U9 and Up), which the youngest never reach (practiceBarred), and adult the one an Adult's only
  { id:'tag', name:K_('Tag Chase'), objective:K_('Keep Your Tags, Pull Theirs'), limit:70 },
  { id:'egg', name:K_('Bouncy Egg'), objective:K_('Catch the Ball'), limit:75 },
  { id:'circle', name:K_('Pass Around the Circle'), objective:K_('Beat the Ball Home'), limit:110, roles:true },
  { id:'cones', name:K_('Cones'), objective:K_('Beat the Clock'), limit:45 },
  { id:'pass', name:K_('Create a Gap'), objective:K_('Draw Your Defender, Then Pass'), cue:K_('Run at your defender. Pass when the ring turns gold.'), limit:22 },   // the id from when it was Create a Two-on-One: saves, stars, the career and the Locker read it
  { id:'kick', name:K_('Kicking'), objective:K_('Five Goal Kicks'), cue:K_('Aim the arrow with your run controls. Hold Kick and let go in the gold band.'), limit:150, kids:true },
  { id:'defend', name:K_('Defend a Breakaway'), objective:K_('Get Across and Stop the Runner'), tagObjective:K_('Get Across and Pull the Tag'), tackles:true, cue:K_('Press Switch, run across and Tackle. Sprint closes the gap.'), tagCue:K_('Press Switch, run across and Pull Tag. Sprint closes the gap.'), limit:18 },
  { id:'tackle', name:K_('Tackling'), objective:K_('Set, Aim, Tackle, Squeeze'), limit:90, contact:true },
  { id:'scrum', name:K_('Driving'), objective:K_('Win the Drive'), limit:60, contact:true, kids:true, adult:true },   // adult: an Adult's only (practiceBarred)
  { id:'back', name:K_('Ball Back'), objective:K_('Hands, Landing, Ball Back'), limit:60, contact:true },
];
const PRACTICE_COACH = K_('Learn Real Tackling With a Club Coach. Not One to Try at Home.');
/* The youngest: the Kids level, Minis picked on the team screen (Men | Women | Minis), or the profile's Mini age group whatever the level
   and the side (src/profile.js), in free play as much as on the career's own list. */
const practiceYoung = () => kidsLevel() || settings.cat === 'minis' || profile.age === 'mini';
/* The one rule, for every route in (the owner, 2026-11-14: "Remove the contact mini games for mini players. Same for scrums until adult",
   the scrums "Driving Game Only"): no contact game for the youngest, and Driving from Adults difficulty upwards, unless the profile is a Junior.
   Juniors can play Tackling and Ball Back. */
function practiceBarred(id) {
  const d = PRACTICE_DRILLS.find(x => x.id === id);
  if (!d || !d.contact) return false;
  return practiceYoung() || (!!d.adult && (settings.diff === 0 || profile.age === 'junior'));
}
function practiceNextId(id) {                              // Next Game: the next one this player may play
  const n = PRACTICE_DRILLS.length, i = PRACTICE_DRILLS.findIndex(d => d.id === id);
  for (let k = 1; k <= n; k++) { const d = PRACTICE_DRILLS[(i + k) % n]; if (!practiceBarred(d.id)) return d.id; }
  return id;
}
function practiceGroups() {                                // the picker as this player sees it, the grown-ups' panel shut
  const open = PRACTICE_DRILLS.filter(d => d.contact && !practiceBarred(d.id));
  for (const d of PRACTICE_DRILLS) if (d.contact) $('pr-' + d.id).hidden = !open.includes(d);   // a barred card is gone, not greyed: a Junior's Driving
  $('pr-contact').hidden = !open.length;                   // no contact game left (the youngest): no group and no coach line
  $('pr-contact').classList.toggle('n2', open.length === 2);   // a Junior's two in equal halves of the three's places (styles.css)
  $('pr-games').hidden = false; $('pr-grownups').hidden = true;
}
function practiceInstructions(id) {
  const name = drillName;
  if (id === 'defend' && drillIsTouch()) return T_('Press {0}, run across and {1}. The stick’s outer ring is a sprint.', name(K_('Switch'), 'b'), name(practiceYoung() ? K_('Pull Tag') : K_('Tackle'), 'a'));
  if (id === 'defend') return T_('Press {0}, run across and {1}. {2} closes the gap.', name(K_('Switch'), 'b'), name(practiceYoung() ? K_('Pull Tag') : K_('Tackle'), 'a'), name(K_('Sprint'), 'c'));
  if (id === 'pass') return T_('Run at your defender. {0} when the ring turns gold.', name(K_('Pass'), 'a'));
  const kit = DRILL_KIT[id];
  return kit && kit.howTo ? kit.howTo() : '';
}
function practiceRestore() {
  if (!practice) return;
  if (practice.demo) demoClean();
  sduelUndeal();                                            // a Skills Duel's turn draws from its own seed: the game's own draws again from here (src/duel.js)
  const snapshot = practice.settings;
  for (const key of Object.keys(settings)) delete settings[key];
  Object.assign(settings, snapshot);
  practice = null;
  $('practice-cue').hidden = true; $('m-practice').hidden = true; $('drill-hud').hidden = true;
  for (const id of ['m-pause', 'm-break', 'm-tut', 'm-pen']) $(id).hidden = true;
  releaseAll(); clearBanner();
  lockerFlush();                                           // a drill's first three stars reach the save now, with the settings back as they were (src/locker.js)
}
function practiceResult(p) {                               // a run as a caller hears it: the stars shown on its result card, or quit when it was left unfinished
  const kit = DRILL_KIT[p.id], done = !!p.done;
  return { id:p.id, stars:done ? p.stars : 0, success:done && !!p.won, ...(kit && kit.result ? kit.result() : {}), ...(done ? {} : { quit:true }) };
}
const practiceBest = (a, b) => (!a ? b : !b ? a : b.stars >= a.stars ? b : a);   // a caller's better finished run: more stars, the later on a tie
function practiceHandBack() {                              // a caller's drill ends: settings back as leaving puts them, the home screen up, then its onDone, once, with the visit's best finished run
  const p = practice, fn = p.opts.onDone;
  const res = p.best || practiceResult(p);
  if (p.sduel && p.sduelRes && !res.quit) res.sduel = p.sduelRes;   // a Skills Duel's turn: its stars, its line and the measure that breaks a tie (src/duel.js)
  p.opts = null;
  practiceRestore(); exitMatch();
  fn(res);
}
function practiceLeave() { if (practice && practice.opts) { practiceHandBack(); return; } practiceRestore(); exitMatch(); }
function practiceChoose(sure) {                            // Back to Skill Games: the home, on Skill Games where every drill is picked, the drill just played in focus. sure: the pause card asked already
  if (practice && practice.sduel && !practice.done && !sure && !practiceLeaveArmed()) return;   // Leave Duel on the ready card, or Back: asked once more, so a stray press never ends a duel
  if (practice && practice.opts) { practiceHandBack(); return; }
  const id = practice && practice.id;
  practiceRestore();
  setTwo(false); startDemo();
  $('hud').hidden = $('controls').hidden = $('b-pause').hidden = true;
  practiceGroups();                                        // the contact group shown or hidden for this player, the grown-ups' panel shut
  goHome(id ? $('pr-' + id) : null);                       // a drill never writes the settings: back on the home's Skill Games step, where it was picked
}
/* The two sides on a drill's pitch play at these ability sums, whatever their clubs are rated this season: a drill's timing and its stars are the drill's, and don't move when a league's band does. */
const DRILL_SUMS = [13, 8];
function practiceStart(id, opts, noDemo) {                 // noDemo: Watch How rebuilding its own drill
  const drill = PRACTICE_DRILLS.find(d => d.id === id); if (!drill || practiceBarred(id)) return;
  const tagOnly = practiceYoung();                         // read before the run's own settings: for the youngest, no open-play game ever ends in a tackle (training.js)
  const kit = DRILL_KIT[id];
  const keep = opts && typeof opts.onDone === 'function' ? opts : null;
  practiceRestore(); releaseAll(); setTwo(false); lockLandscape(); ac();
  const turn = keep && keep.sduel ? keep.sduel : null;       // a Skills Duel's turn (src/duel.js)
  const firstTime = !settings.drillSeen.includes(id) && !noDemo && !turn;   // Watch How plays the first time this device opens the drill, until it has really been seen (demoMark); never by itself in a duel, where it is a press away
  practice = { ...drill, tagOnly, ...(tagOnly && drill.tagCue ? { cue:drill.tagCue } : {}), opts:keep, sduel:turn, best:null, settings:JSON.parse(JSON.stringify(settings)), elapsed:0, done:false, switched:false, completedPass:false, stars:0, won:false, space:false, cam:null, cueKey:'', role:null };
  sduelDeal('setup');                                       // a duel's turn: the pitch, the sides and the first draws from its seed, the same for both players (src/duel.js)
  // Existing hints remain available; first-time tutorial cards and coach memory belong to normal matches.
  settings.tut = TUT_IDS.slice(); settings.coach = false;
  // Every game plays on Easy, its two sides at DRILL_SUMS whatever their clubs are rated. At Kids, Kicking (and Driving, which the Kids
  // level never reaches: a contact game) also take a Kids match's own help (kids.js: the aim set for you, a wider gold band and a slower
  // meter), as the career's Train sends a Kids player to them. They take it at the start of the Kids scale (newMatch is given no kidsR),
  // the help they always had, whatever the child's rating. The others stay as they are: the training spaces never read M.kids, and Kids'
  // automatic switch would play Defend a Breakaway for you.
  newMatch({ ...DEFAULT_TEAM, ...abilitiesFor(TEAM_FLAVOUR.get(DEFAULT_TEAM.id), DRILL_SUMS[0]) }, { ...CLUBS[1], ...abilitiesFor(TEAM_FLAVOUR.get(CLUBS[1].id), DRILL_SUMS[1]) }, { halfLen:120, diff:0, duels:'off', humans:[true, false], kids:!!drill.kids && kidsLevel() });
  M.practice = id; M.phase = 'play'; M.set = null; M.cut = null; M.goal = null; M.kit = DV_KITS;
  const own = M.players.filter(p => p.team === 0), cpu = M.players.filter(p => p.team === 1);
  kit.setup(own, cpu);
  const roles = drill.roles && !(turn && turn.role);         // Pass Around the Circle: Runner | Passer is the start, unless a duel drew the role
  if (drill.roles && !roles) kit.role(turn.role);
  if (practice.cam) { M.cam.x = practice.cam.x; M.cam.y = practice.cam.y; }
  mode = 'match'; showScreen(null);
  $('hud').hidden = true; $('controls').hidden = false; $('b-pause').hidden = false;   // a drill shows its own bar, not the scorebug
  $('h-t0').hidden = $('h-t1').hidden = true;
  $('h-n0').textContent = M.nat[0].id; $('h-n1').textContent = M.nat[1].id;
  $('h-k0').style.setProperty('--k', showCol(0)); $('h-k1').style.setProperty('--k', showCol(1));
  $('pr-objective').textContent = T_((tagOnly && drill.tagObjective) || drill.objective); $('pr-cue').textContent = practiceInstructions(id);
  $('practice-cue').hidden = true; $('drill-hud').hidden = true; drillHudKey = ''; lastHud = ''; lastBtn = ''; restStick();
  practice.ready = true; M.paused = true;
  $('pr-icon').innerHTML = drillIconSvg(id);
  $('pr-result').textContent = T_(drill.name); $('pr-feedback').textContent = practiceInstructions(id);
  $('pr-stars').hidden = true; $('pr-tip').hidden = true; $('pr-coach').hidden = !(drill.contact || (drill.tackles && !tagOnly));
  $('pr-roles').hidden = !roles; $('pr-retry').hidden = roles;
  $('pr-watch').hidden = false; $('pr-go').classList.toggle('one', roles);
  if (turn) $('pr-feedback').textContent = (drill.roles ? (turn.role === 'passer' ? T_('You Are the Passer.') : T_('You Are the Runner.')) + ' ' : '') + practiceInstructions(id);
  $('pr-retry').textContent = T_('Play##start the game'); $('pr-next').hidden = true;
  practiceLeaveLabel();
  $('m-practice').hidden = false; $('controls').hidden = true; $('b-pause').hidden = true;
  const first = roles ? $('pr-runner') : $('pr-retry');
  if (first.focus) first.focus();
  if (firstTime) demoStart();
}
const practiceOnce = () => !!(practice && (practice.sduel || (practice.opts && practice.opts.once)));   // one go: a duel's turn, or a session in Manage
const practiceBackText = () => (practiceOnce() && practice.done ? T_('Continue') : practice.opts ? T_(practice.opts.leaveLabel || K_('Back to Career')) : T_('Back to Skill Games'));   // the card's leave button and the pause card's; a duel's finished turn goes on to the next player
function practiceLeaveLabel() {                            // Back to Skill Games on its own row, or beside Next Game; a caller's drill goes Back to Career unless it names its own
  $('pr-eyebrow').textContent = practice.sduel ? practice.sduel.eyebrow : practice.opts ? T_('Training') : T_('Skill Games');   // the place it came from: the home's Skill Games, or a caller's training (the career's Train); a duel's turn, whose turn and which game
  $('pr-select').textContent = practiceBackText(); practiceArmed = 0;
  $('pr-select').classList.toggle('primary', !!(practiceOnce() && practice.done));   // one go's Continue: the one way on, so the yellow one
  $('pr-row').classList.toggle('one', !!$('pr-next').hidden);
}
/* The save written while a drill has the settings (save stands down in one): with those it puts back, as demoMark does. */
function practiceKeep() { saveWith(practice.settings); }
function practiceGo() {                                    // the ready card's Start: the drill runs
  practice.ready = false; M.paused = false; releaseAll();
  if (practice.opts && practice.opts.onStart) { practice.opts.onStart(); practiceKeep(); }
  if (!practice.sduel) demoMark();                          // started by hand: no demo on its next open (a duel writes nothing)
  for (const inp of inputs) inp.aPressed = inp.bPressed = inp.cPressed = false;
  $('m-practice').hidden = true; $('controls').hidden = false; $('b-pause').hidden = false;
  $('practice-cue').hidden = !(practice.id === 'defend' || practice.id === 'pass');
  $('drill-hud').hidden = false; drillHudKey = ''; drillHudSync();
}
function practiceFinish(won, feedback, stars) {
  if (!practice || practice.done) return;
  if (practice.demo) { demoEnd(!!won); return; }           // Watch How records nothing: no stars, no best, no card
  stars = stars == null ? (won ? 3 : 0) : clamp(Math.round(stars), 0, 3);
  practice.ready = false; practice.done = true; practice.won = !!won; practice.stars = stars; M.paused = true;
  if (practice.sduel) practice.sduelRes = sduelResult(feedback, stars);   // a Skills Duel's turn: kept for the duel, and nothing for the Locker (src/duel.js)
  else lockerDrill(practice.id, stars);                    // three stars: Star Pupil (src/locker.js), saved when the drill is left
  if (practice.opts) practice.best = practiceBest(practice.best, practiceResult(practice));   // taken now, while the run (its role included) is as shown
  if (practice.opts && practice.opts.onFinish) { practice.opts.onFinish(practice.best); practiceKeep(); }
  $('pr-retry').textContent = T_('Try Again'); $('pr-retry').hidden = practiceOnce(); $('pr-roles').hidden = true;   // one go each in a duel, and in a session
  $('pr-watch').hidden = true; $('pr-go').classList.add('one');
  $('pr-next').hidden = !!practice.opts;                   // a caller picks the next drill itself
  practiceLeaveLabel();
  $('pr-result').textContent = won ? T_('Well Played') : practiceOnce() ? T_('Good Effort') : T_('Have Another Go');   // one go each in a duel
  $('pr-stars').innerHTML = drillStarsHtml(stars); $('pr-stars').setAttribute('aria-label', TN_(stars, '{0} Star', '{0} Stars')); $('pr-stars').hidden = false;
  $('pr-feedback').textContent = feedback;
  { const kit = DRILL_KIT[practice.id], tip = kit && kit.tip ? kit.tip() : ''; $('pr-tip').textContent = tip; $('pr-tip').hidden = !tip; }   // a short line on what worked
  $('m-practice').hidden = false; $('practice-cue').hidden = true; $('drill-hud').hidden = true;
  $('controls').hidden = true; $('b-pause').hidden = true;
  releaseAll(); setFocus(null);
  const go = practiceOnce() ? $('pr-select') : $('pr-retry');
  if (go.focus) go.focus();
}
function practiceTick(dt) {
  if (!practice || practice.done || !M || M.paused) return;
  practice.elapsed += dt;
  const kit = DRILL_KIT[practice.id];
  if (kit.tick) kit.tick(dt);
  if (!practice || practice.done) return;
  if (kit.cue && !practice.demo) { const c = kit.cue(); if (c) drillCue(c[0], c[1]); else drillCue('', ''); }
  if (practice.elapsed >= practice.limit) {
    if (kit.timeUp) kit.timeUp();
    else practiceFinish(false, practice.opts && practice.opts.once ? practiceInstructions(practice.id) : T_('Try again: {0}', T_(practice.cue)), 0);
  }
  if (practice && !practice.done) drillHudSync();
}
for (const d of PRACTICE_DRILLS) { $('pr-' + d.id).addEventListener('click', () => sduelAsk(d.id)); $('pi-' + d.id).innerHTML = drillIconSvg(d.id); }   // a card asks 1 Player | 2 Players first (src/duel.js)
$('pr-retry').addEventListener('click', () => {
  if (!practice) return;
  if (!practice.ready) { const best = practice.best; practiceStart(practice.id, practice.opts); if (practice && practice.opts) practice.best = best; return; }   // a caller keeps the best run so far
  practiceGo();
});
for (const role of ['runner', 'passer']) $('pr-' + role).addEventListener('click', () => {   // Pass Around the Circle: the role is the start
  if (!practice || !practice.ready || !practice.roles) return;
  DRILL_KIT[practice.id].role(role);
  practiceGo();
});
$('pr-watch').addEventListener('click', () => { if (practice && practice.ready) demoStart(); });
$('pr-next').addEventListener('click', () => practiceStart(practiceNextId(practice.id), practice.opts));
$('pr-grown').addEventListener('click', () => { $('pr-games').hidden = true; $('pr-grownups').hidden = false; setFocus(null); const b = $('pr-grown-back'); if (b.focus) b.focus({ preventScroll:true }); $('pr-grownups').scrollTop = 0; });   // opens at its top (it scrolls inside the panel), with Back to Skill Games a key press away
$('pr-grown-back').addEventListener('click', () => { $('pr-games').hidden = false; $('pr-grownups').hidden = true; setFocus(null); const b = $('pr-grown'); if (b.focus) b.focus(); });
$('pr-select').addEventListener('click', () => practiceChoose());
/* Leave Duel, before a duel's turn is done: the first press asks again (Tap Again to Leave), and the second counts once CONFIRM.gap has
   passed, as the pause card's Leave does (src/ui-menus.js). practiceArmed: when it was asked, 0 for not. */
let practiceArmed = 0;
function practiceLeaveArmed() {
  if (practiceArmed && !confirmSoon()) { practiceArmed = 0; return true; }
  if (!practiceArmed) { practiceArmed = 1; confirmArm(); $('pr-select').textContent = isDesk() ? T_('Press Again to Leave') : T_('Tap Again to Leave'); }
  return false;
}

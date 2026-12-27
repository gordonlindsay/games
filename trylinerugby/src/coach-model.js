/* =========================================================
   Head Coach v2 Stage 4: the match model (the owner's decisions of 21 Dec 2026; the plan's PR 2, docs/head-coach/). A Test played as a
   sequence of possessions, each a run of phases, each phase one contest between the man on the ball and the man who meets him. It is what
   Instant and Skip Ahead play, what finishes a Test left early (hcResolveLive), and what Stage 5's Watch will draw as dots: watching with
   no input is this same stream, event for event, so it is exactly the Instant result.

   modelMatch(a, b, { seed, knockout, levers, start, from, weak, ask }): a and b are sides { men, row, home, k, kids }:
   - row: the side's five abilities (any object abilityOf reads: a nation, a club, a blend of seven), the only thing a side must have, so a
     club reuses the model unchanged;
   - men: the seven by shirt, 1 to 7 (src/coach-squad.js's players), or nothing. With them each man plays as he is today (hcManAbility: his
     own skills, form, fitness and shirt) and the stars go to the named players (hcStarsOf); without them the seven are made from the row by
     each shirt's lean (HC_PROFILE) and the stars are the side's own (teamStars). Either way the seven are then moved alike, ability by
     ability, until their weighted sum (HC_W) is the row exactly: the row is the side, the seven only who does what in it (so a blend's
     captain and mood, already in its row, reach every player);
   - home: the home side's small lift (HCM.home); neither is neutral;
   - k: the goal kicker's shirt (else the seven's best kicker);
   - kids: true on Kids, where nobody's run of starts counts (a season's tiredness, below).
   from (with score and tries): a share of the match already gone and the score then, so a Test left early is finished from where it was
   (hcResolveLive): play restarts there, the score as it stood deciding who kicks a ball out at a hooter and whether golden point is
   needed; past 1 it is that far into golden point (level). The events are the time left's alone.
   seed: the model's own stream (hcRng), never the game's rnd or Math.random, so the same seed and sides are the same match, whatever else
   has drawn. knockout: level at full time goes to golden point (ARCADE.golden.len, half a half): the first score wins it, a try (no
   conversion) or a goal; still level at its end, the draw stands and the cups engine settles it (cupDecide), as a played Test. start:
   'golden' plays golden point alone, from level (from 1). levers: what a coach changes, [{ t, side, tac }] with t the share of the match
   (below) from which that side plays those tactics (HC_TAC; the owner, 26 Dec 2026), as many as they like and t 0 from kick-off;
   [{ t, side, plan }] a plan (HCM_PLANS), which Watch's logs held until then, at most HCM.levers a half each, the rest ignored; [{ t, side, row }]
   gives a side a new row from t (a half-time talk's mood) and is not counted. None at all is the Instant match of a coach on the default
   tactics. Watch logs its levers by e instead of t ({ e, h, side, tac }, and as e the others): due from the first phase after e events, so
   every event already shown stands as it was, and a plan is counted in h, the half it was made in.
   weak: which of side b's own sides is weak, 'left' or 'right' (hcmWeak gives a fixture's), the other then strong, or nothing for neither.
   Only side a reads it: pushing left or right, and in a call to its left or right (ask).

   ask: side a's coach asked what to do, in a match being watched (the owner, 24 Dec 2026, penalties, and 26 Dec 2026, his scrums and a man through;
   src/coach-watch.js, src/coach-calls.js): ask(e, call, now, q), e the number of the event the question hangs on, the last one shown, now { x, d (ahead by), t }
   and q the question, which has its own call and answers:
   - 'pen', a penalty side a wins: call { a, g, m, z }: a the call the side makes itself ('posts' or 'corner', drawn as ever), g a kick at goal's odds in
     hundredths (0 out of range), m the metres a kick to touch gains, z true when any kick is the half's last play. 'posts', 'corner', 'tap' (run from there: HCM.tap)
     or 'scrum' (packed there; the next question at once if it is won). The same call rides on the penalty's event.
   - 'scrum', its own scrum won, the half not over: call { short, opts }, 'left', 'hold' or 'right', none of them what the side does anyway.
   - 'through', a line break of its own whose run is in the balance: call { a:'go', n, from, opts }, 'go' or 'pass'. It is asked before that run is looked at, so his event, already up,
     says who went through and when, and only once it is answered how far (its m, x and tk).
   Nothing, or an answer there is not, is what the side does anyway, and so is a: with none asked, all left alone, or a every time, the match is Instant's, draw for
   draw. What the answers do and what their numbers are made of: HCM_CALLS. The questions put are kept beside the match, in order, as m.asks (only with ask given, and not enumerable, so the
   match itself reads to the byte as one nobody was asked in): { q, at (e), x (metres to their line), d, t, h, said (the answer, null for the side's own), led (a scrum's or a man
   through's that follows from the call before it), call (a penalty's), short, n, from, opts }.

   It returns { score, tries, events, deeds, pom, golden, seed }, and m.asks beside them (above):
   - score and tries by side (a first);
   - events: the whole match in order, one for each phase and moment, each { t, h, k, s, n, x } and sometimes d: t the share of the match
     (each half 0.5 of it, its last play inside it: hcmShare; golden point past 1, GOLD_SHARE of it), h the period (1, 2, 3 golden point),
     k the kind (HCM_KINDS), s the side on the ball (or scoring, or kicking), n his shirt, x where it happened in metres from side a's own
     try line (0 to 100), d the other side's man (the tackler, the man a turnover or a knock-on went to). A score's event carries p, the
     points; a carry's (tackle, break) m, its metres, and a line break stopped short tk, the tackle that stopped it (one passed on has neither tk nor the line: the
     next event is the man it went to, his try, his drop or his tackle). A set piece lost (a
     scrum or lineout won against the feed or the throw) is a turnover to the hooker who won it;
   - deeds: what each player did, by side and shirt as the press counts a played Test ('0-1' to '1-7': { team, n, tries, tackles, goals,
     breaks, turnovers, carries, metres, errors }), so form (hcFormPlayed) and the tallies read an Instant Test as a played one;
   - pom: the player of the match { s, n } by the press's count (5 a try, 2 a goal, 1 a tackle) and a line break or a turnover worth 2,
     ties to the more metres then side a then the lower shirt; null when nobody did anything (a Test left at its last whistle);
   - golden: true when golden point was played.

   How it plays (HCM):
   - A half is a clock from 0 to its hooter (1), each phase taking a little of it (HCM.dt). The side that does not kick off the first half
     (a toss, from the seed) kicks off the second; a side that scores kicks off (sevens' rule). Past the hooter the play goes on until the
     ball is dead (a score, a knock-on, a kick, a penalty, a turnover), a side ahead kicking it out at once (closeHalf, src/movement.js).
   - A phase: in its own half a side may kick for territory (the fly-half's Kicking and Long Boot, whoever kicks the goals); otherwise a
     man carries (by shirt, HCM_CARRY) into a tackler (HCM_TACKLE). He breaks the line (his Pace and Handling, and his side's, against
     the tackler's Pace, Power and Handling and his side's, HCM.lb.w; Burst, Hand-Off), knocks on (his Handling against the pressure;
     Safe Hands on his own carries), or is tackled for metres (Power), then the breakdown: a turnover (the packs' Power and the sides'
     Handling, HCM.brk; Crunch on the tackler), a penalty either way, or the next phase. Over the line is a try, the conversion and the
     goal kicks by the kicker's Kicking (simMatch's own odds for a conversion; Long Boot); a penalty in range is a kick at goal, else to
     touch and a lineout.
   - Every contest is a logistic on the difference between the two sides' abilities (HCM.k a pip), so equal sides are even whatever their
     level, and a side a pip better wins it more often in the same measure everywhere. Each ability's gap counts by its weight (HCM.gap,
     hcmFit), so that one ability at a time moves a match as it moves simMatch's, which the round's other fixtures play by.
   - The gap between the two sides' overall ratings counts for more than simMatch gives it (HCM.edge, hcmEdge; the owner, 25 Dec 2026: Instant
     "seemed to heavily go against me ... even with a slightly better squad", and "About 2 in 3" for a squad four or more better on the cards,
     upsets kept: simMatch's own measure gave it 56 in 100). It goes by the overall, whichever ability the gap is in, so the cards' number says
     what it is worth; and by less as the gap grows, so the best nation against the weakest is still a match. The round's other fixtures in a
     coach's season go by the same (simMatch's edge: clubResult, hcRecord), so a table is made as your own results are.
   - The stars are sized so that one is worth about a point of win share and all six about six (tools/coach-model.mjs), each as the played
     game has it where the model can: Burst and Hand-Off on his line breaks, Crunch on his tackles at the breakdown, Safe Hands on his own
     knock-ons (a tenth as likely, TRAIT.safe), Long Boot on his kicks from hand and at goal, Engine his fatigue (TRAIT.engine.fade).
   - Fatigue: each man tires as the half goes on, slowly at first and faster late (the clock squared), less with more Stamina, much less
     with Engine (HCM.tire.engine), never quite recovering at half time (HCM.tire). Both sides tire, so it is the difference that counts:
     Stamina matters more late in each half. A season's tiredness is a hook, slight: a man who has started HCM.load.from Tests in a row or more (his rs,
     src/coach.js) tires HCM.load.per more for each start past it, at most HCM.load.max more; every few games off and it never bites, and
     never on Kids. The other side has no men named, so it carries HCM.load.side, a season's usual (until 25 Dec 2026 only yours tired, two wins in
     a hundred lost to it even with Pick For Me's rests).
   - Tactics (HC_TAC, below; the owner, 26 Dec 2026): a shape, a push and a style move those same contests, for a side whose coach has set them.
   - No substitutions, ever, in any layer (the owner's decision).
   ========================================================= */
const HCM = {
  k:0.1,                                              // a contest's slope: logit per pip of difference
  home:0.22,                                           // the home side's lift in every contest, in pips
  last:0.12,                                           // a half's last play in the share of the match: the clock past its hooter is fitted into the half's 0.5 up to 1 + this
  dt:{ phase:0.0155, kick:0.03, set:0.03, score:0.045, pen:0.035 },   // the clock a moment takes, a half being 1
  ko:{ back:-1.9, x:30 },                              // a kick-off: the chance the kicking side wins it back (logit), and where the catchers start
  kick:{ zone:35, p:0.18, gain:50, per:3, boot:1.5, spread:16, by:5 },   // a kick for territory from inside this, its chance a phase, metres, a pip of Kicking's, Long Boot's, the spread; the fly-half kicks it
  lb:{ base:-2.5, gain:18, spread:42, per:4, burst:0.4, handoff:0.3, w:[0.6, 0.4, 0.4, 0.3, 0.3] },   // a line break: logit, metres and their spread, a pip of Pace's, the stars' lift; the carrier's and his side's Pace and Handling against the tackler's and his side's Pace, Power and Handling
  err:{ base:-3.0, per:0.75, safe:2.3 },                // a knock-on: logit, a pip of Handling against the pressure; Safe Hands' cut, on his own carries (a tenth as likely, TRAIT.safe)
  gain:{ base:3, spread:5, per:0.1, min:-2, max:12 },    // a tackle's metres
  to:{ base:-2.85, crunch:0.35 },                      // a turnover at the breakdown: logit; Crunch on the tackler
  pen:{ base:-2.8, range:52, shot:0.85, goal:0.65, per:0.55, far:0.035, boot:0.1, touch:18 },   // a penalty either way: logit; a shot at goal from here (metres), its chance taken; a goal's logit, a pip of Kicking's, a metre's cost, Long Boot's; a kick to touch's metres
  tap:{ lb:1.4, lost:0.1, dt:0.0155 },                    // a penalty run from the mark (only ever a coach's call): the next phase's line break (logit), lost at once this often, its clock
  conv:{ base:0.5, per:0.06, boot:0.02 },              // a conversion: simMatch's own odds (0.5 + 0.06 a pip of Kicking) and Long Boot's
  brk:{ pack:0.5, hands:0.5 },                         // the breakdown and the set pieces: the packs' Power and the sides' Handling, each a share of a pip
  lineout:0.86, scrum:0.9,                             // the throwing side keeps a lineout, the feeding side a scrum, this often (shaded by the packs' Power)
  finish:0.55,                                         // a forward's line break: the chance a back runs it in
  tire:{ per:1.3, carry:[0, 0.2, 0.45], stam:0.35, engine:0.15 },   // fatigue: pips at the hooter for Stamina 3, what carries into each period, a pip of Stamina's share, Engine's (the played game's, TRAIT.engine.fade)
  load:{ from:3, per:0.1, max:0.3, side:0.1 },         // a season's tiredness: from the 4th start in a row, 10% more a start, at most 30% more; side: a side with no men named, whose season has been as long
  gap:[0.77, 0.85, 1.68, 0.92, 0.5],                    // each ability's gap between the sides as it counts (hcmFit), in HC_KEYS order
  edge:{ by:1.75, soft:1 },                            // and what the overall gap counts for on top (hcmEdge): by times itself for a small gap, less as it (pips an ability) nears soft and passes it
  card:[0.03, -0.016, 0.208, -0.116, -0.104],           // what a pip of each ability wins here over an average one, as a share of a pip of all five (HC_KEYS order): taken back (hcmFit), so squads level on the cards are level in the match
  sim:[0.03, 0.03, 0.25, -0.1, -0.2],                   // the same for simMatch, which plays the round's other fixtures (hcmUp)
  levers:2,                                            // changes of plan a half for each side (Stage 5: a log from before 26 Dec 2026; tactics since have no limit)
  tac:{ open:0.45, own:{ kick:0.42, run:0.18, flanks:-0.14 }, carry:2.2, meet:2.4, weak:0.3, strong:-0.33, odds:0.4 },   // tactics (HC_TAC, below): open a shape's line breaks at both ends (logit), own how much more or less it counts with the ball, by style and push; pushed down one side, carry and meet how many times their usual share your players there carry and theirs facing them tackle, weak and strong those carries' line breaks at a weak side and a strong one (logit); odds how often each of their sides is the weak one
};
/* What side a's coach can call in a match being watched (the owner, 26 Dec 2026: "would be good if that was more frequent, like pass out of scrum left or
   right with gains % increased by that sides wingers ability, freshness etc"; modelMatch's ask; which are put to him, src/coach-calls.js). Nobody asked, or nothing said, none of it is read.
   - His own scrum, won with the half still on: LEFT goes to his No. 6 against their No. 7, RIGHT to his No. 7 against their No. 6, KEEP HOLD to shirts 1 to 4. One side is the
     short side, by where the scrum is on the pitch (hcmShort, a stream of its own). The number is the chance of a line break, a whole per cent, and it is the odds the match then
     plays; a man stopped goes through the breakdown as after any tackle. What moves it, in logits: how he compares with the man facing him (pace and hands, each man against the usual
     one at his shirt and against his own seven, so the gap between the two squads is in neither and a weaker side's number is as good); who is fresher, each against his own seven's
     legs, a season's Tired or Spent with it; their weak side or strong one (HCM.tac.weak and strong); Burst and Hand-Off (HCM.lb); and each time that side
     has been called already. Shape, style and push add to it the points they add to a line break in any phase, and they are in Keep Hold's as in any carry's. The three are made to pull apart,
     so none is right all the time: the open side breaks the line most and goes furthest, and is lost clearly most often, a stopped man caught behind it; the short side breaks it less
     and not so far, and is safe; Keep Hold goes nowhere much, but it is the safest of all, the better for a stronger pack, and it runs the clock.
   - A man through whose run is in the balance: BACK HIMSELF is the run he makes anyway, its number worked out from that run's metres (the match's own, so with the squads'
     gap in it, and with no tactics, which never move a run). PASS goes to the better placed of the others out wide; its number is a try from it, a dropped pass counted.
   - SCRUM at a penalty: packed at the mark, and the first question at once if it is won.
   Measured by tools/coach-decisions.mjs, which says what each is worth and when; the numbers were tuned to its pass marks. */
const HCM_CALLS = {
  pace:1.5, hands:1, most:0.7,                         // a wide man against the man facing him: logits a pip of Pace, and of Handling (against his man's Power and Handling); the most either can add or take
  fresh:2,                                             // and a pip of fatigue between them (HCM.tire: a tired man late in a half is a few tenths behind his side)
  feed:0.97,                                           // a scrum chosen at a penalty is kept this often (HCM.scrum any other): their pack has just been penalised
  seen:-0.2,                                           // each time that side has been called before in this match: they expect it
  risky:0.06,                                          // said to be riskier when it is lost this much oftener than the other side
  short:{ lb:-1.8, err:-1.1, gain:8, spread:36, stop:1, dt:0.0155 },                    // the short side: the odds before any reason (logit); against any other carry, its knock-ons (logit) and the metres when stopped; a break's metres and their spread; its clock
  open:{ lb:-0.6, err:2.3, gain:25, spread:46, stop:-10, dt:0.0155 },                  // the open side
  hold:{ err:-1, to:-0.85, gain:18, spread:42, stop:-4.7, push:1, dt:0.05, carries:3 }, // Keep Hold: to its turnovers and penalties against (logit); push metres a carry for a pip of the packs' Power; dt a carry's clock, so many carries
  ask:[0.15, 0.85],                                     // a man through is asked about when his own chance of the line is between these: less is no run, more is a try
  pass:{ lb:0.1, far:0.006, mid:39, pace:1.5, fresh:2, drop:-3.2, hands:1, on:8, short:0.5 },   // the pass: a try's odds (logit) at mid metres out, what a metre further adds (there is more room outside him), his Pace, his legs; a drop's, a pip of his Handling; given after on metres, and a man caught is brought down over the last of the way, this share of what a run stopped short has left
};
const HCM_KINDS = ['ko', 'tackle', 'break', 'error', 'turnover', 'kick', 'scrum', 'lineout', 'penalty', 'tap', 'touch', 'try', 'conv', 'miss', 'goal', 'wide', 'out', 'half', 'full', 'golden'];
/* The plans Stage 5's Tactics offered until 26 Dec 2026 (since then Flanks, Kick and Run, HC_TAC below, and what a log from before it still plays;
   CPU_PLANS' own names, src/opposition.js), each a trade-off that nets out (G4: held all match by one
   of two equal sides, each wins within half a point of Balanced at 4 a pip and within a point at 3 and 5, tools/coach-model.mjs): a lift
   and its cost, in logits on the contests above (lb a line break, err a knock-on, to a turnover), kick the chance of a kick for territory
   (zone: from inside this), gain its metres, fwd the forwards' share of the carries (none uses it: a lean to the backs or the forwards
   moved the carries onto or off a side's starred men, so the plan's worth followed its stars). Balanced is the default and moves nothing.
   A kick for territory is worth about the ball it gives away (HCM.kick.gain), so kicking more or less is no lever on its own.
   kdt: a kick's clock under the plan (a share of HCM.dt.kick). Stage 5 (G3, tools/coach-watch.mjs): a side ahead switching to Kick for
   Territory to play the clock down, and to Play Wide behind, gained 1.5 points over Instant at 2.2 times the kicks and a kick's full
   clock; kicking each as quickly as a phase, and a little less often, it is about half a point, the plan's mean unchanged (G4).
   cover: the other side drops back against a kicking game, the more the better the boot it faces: the plan's kicks lose this share of
   the kicking edge (the two fly-halves' Kicking in metres, and Long Boot's). Without it the plan's worth followed the kicking gap, a
   lever on real sides that the equal sides of G3 and G4 never show: England's fly-half (Kicking 4.9) against Fiji's (2.05) gained 2.0
   wins in 100 over Instant just by holding it from kick-off (30,000 matches; G3 with real sides, tools/coach-watch.mjs). At equal Kicking
   it moves nothing, so G4 and every equal-side figure stand. Drawing nothing, it leaves Instant's match as it was. */
const HCM_PLANS = {
  standard:{},
  direct:{ lb:-0.24, err:-0.2, to:-0.12 },                // Keep It Tight: fewer knock-ons and turnovers, fewer line breaks
  wide:{ lb:0.2, err:0.22, to:0.08 },                      // Play Wide: more line breaks, more knock-ons and turnovers
  territory:{ kick:1.6, zone:50, gain:2.05, kdt:0.5, cover:0.3 },   // Kick for Territory: kicks more, from further out, a little longer, each no longer than a phase, met by cover
};
/* Tactics (the owner, 26 Dec 2026: "Formation should allow basic tactics ie attack, neutral, defence. Push via a certain area - left right central
   flanks. Pass v kick v run"): a shape, a push and a style in place of the four plans, changed as often as a coach likes. Each is a trade-off,
   none is best all the time, and the three add up (hcmTac). The default moves nothing: every match on it is the one there was before, event
   for event (T1). What the rest are worth is measured, T2 to T5 in tools/coach-model.mjs and tools/coach-watch.mjs.
   - shape: Attack opens the game at both ends, more line breaks for you and as many more against you (HCM.tac.open); Defence closes it at both.
     Level sides win as often either way. More of a game suits the better side, and the side behind with time running out; less of one the
     weaker side, and the side ahead. own: a side that kicks has less of the ball and one that keeps it tight breaks less often, so with the ball
     its shape counts for more, and for less when it goes wide, or Attack with Kick would lose 3 in 100 and Defence with Kick win 3.
     What counts is the mean of the shape a side last played with the ball and the one it last played without it: half from the next phase, the
     rest once the ball has changed hands, all of it from a half's kick-off. Counted at once, attacking with the ball and defending without
     it, changed every time it changed hands, won 17 more in 100; so, it wins about 1.
   - push: Left or Right sends about half the carries down that side (a third go there anyway), and your players there meet theirs who
     face them, so it is worth more where yours are the better ones. Each fixture's other team has a weak side and a strong one or
     neither (hcmWeak): carries at the weak side break the line more often, at the strong side as much less (HCM.tac.weak and strong).
     Flanks sends about four carries in five wide, down either side, where two in three go anyway, to meet their wide men, with what Play Wide
     brought and cost (HCM_PLANS.wide): more line breaks, more knock-ons and turnovers. Centre is the default, no side favoured.
   - style: Kick is Kick for Territory as it was (HCM_PLANS.territory), Run is Keep It Tight (HCM_PLANS.direct), Pass the default. */
const HC_TAC = { shape:['attack', 'neutral', 'defence'], push:['left', 'centre', 'right', 'flanks'], style:['pass', 'kick', 'run'] };
const HC_TAC0 = { shape:'neutral', push:'centre', style:'pass' };
/* Whole tactics from anything (a save, a lever): a part missing or not one of its three or four is the default's. */
const hcTacClean = v => Object.fromEntries(Object.keys(HC_TAC).map(k => [k, v && HC_TAC[k].includes(v[k]) ? v[k] : HC_TAC0[k]]));
const hcTacDiffer = (a, b) => Object.keys(HC_TAC).some(k => a[k] !== b[k]), hcTacOn = t => hcTacDiffer(t, HC_TAC0);   // on: anything but the default
/* The shirts by channel, a side's own left and right. The other side's mirror them, so your left (1 and 6) meets their right (3 and 7). */
const HC_CHANNEL = { left:[1, 6], centre:[2, 4, 5], right:[3, 7] }, HC_FACING = { left:'right', centre:'centre', right:'left' };
const hcChannelOf = shirt => Object.keys(HC_CHANNEL).find(c => HC_CHANNEL[c].includes(shirt)) || null;
const hcPushed = push => (push === 'flanks' ? [...HC_CHANNEL.left, ...HC_CHANNEL.right] : HC_CHANNEL[push]);   // the shirts a push sends the ball to
/* Which of the other team's sides is weak in a fixture, 'left' or 'right' (their own), the other then strong, or null for neither (one in five):
   from the fixture's seed (hcSeedFor, src/coach.js) by a stream of its own, never the match's, so the same fixture always has the same. */
const hcmWeak = seed => { const u = hcRng((seed ^ 0x71C9A3B7) >>> 0)(), q = HCM.tac.odds; return u < q ? 'left' : u < 2*q ? 'right' : null; };
/* Tactics as the match plays them, a plan's own fields with the three added up: lb, err and to in logits, the style's kicking, open the shape (1
   Attack, -1 Defence) and own its weight with the ball, and for a push its lane: whose it is, who carries and who meets them by
   shirt, and what their line breaks gain or lose there (on both flanks nothing, their weak side and their strong one each met as often).
   weak: hcmWeak's, for the side it is known to. */
const HCM_TACS = { attack:1, defence:-1, flanks:HCM_PLANS.wide, kick:HCM_PLANS.territory, run:HCM_PLANS.direct };
function hcmTac(tac, weak = null) {
  const t = hcTacClean(tac), X = HCM.tac, style = HCM_TACS[t.style] || {}, push = HCM_TACS[t.push] || {};
  const p = { ...style, open:HCM_TACS[t.shape] || 0, own:1 + (X.own[t.style] || 0) + (X.own[t.push] || 0) };
  for (const k of ['lb', 'err', 'to']) p[k] = (style[k] || 0) + (push[k] || 0);
  if (t.push !== 'centre') {
    const ours = hcPushed(t.push), face = HC_FACING[t.push], more = (w, shirts, x) => w.map((v, i) => (shirts.includes(i + 1) ? v*x : v));
    p.lane = { ours, carry:more(HCM_CARRY, ours, X.carry), meet:more(HCM_TACKLE, face ? HC_CHANNEL[face] : ours, X.meet), lb:!face || !weak ? 0 : weak === face ? X.weak : X.strong };
  }
  return p;
}
const HCM_CARRY = [1.0, 0.9, 1.0, 0.55, 0.7, 1.0, 0.9];   // who carries, by shirt (forwards' share moved by a plan's fwd)
const HCM_TACKLE = [1.0, 1.0, 1.0, 0.8, 0.7, 1.0, 0.8];   // who makes the tackle
const HCM_SIG = x => 1/(1 + Math.exp(-x));
const hcmHolders = w => w.map((v, i) => (i < 4 ? v : 0));   // who carries when a scrum is kept hold of: the forwards and the scrum-half, in their usual shares
/* Which side of a scrum is the short one, 'left' or 'right' (side a's own), by where it is on the pitch: from the fixture's seed and the scrum's event, by a stream of its own. */
const hcmShort = (seed, e) => (hcRng((seed ^ Math.imul(e + 1, 0x9E3779B1) ^ 0x5C2A71D3) >>> 0)() < 0.5 ? 'left' : 'right');
const GOLD_SHARE = () => 0.5*(typeof ARCADE === 'object' && ARCADE.golden ? ARCADE.golden.len : 0.5);   // golden point's share of the match
const hcmShare = (h, c, gold) => (h >= 3 ? 1 + gold*Math.min(c/(2*gold), 1 + HCM.last)/(1 + HCM.last) : (h - 1)*0.5 + 0.5*Math.min(c, 1 + HCM.last)/(1 + HCM.last));
/* A side as the model plays it: each man's five abilities (moved alike to sum to the row), his stars, how fast he tires. ab0 is the row's
   own; ab, mean and the rest are what the match plays (hcmFit: the gaps between the two sides as they count). */
function hcmSide(S) {
  S = S || {};
  const row = S.row || {}, men = Array.isArray(S.men) && S.men.length === HC.xi && S.men.every(Boolean) ? S.men : null;
  const ab0 = HC_KEYS.map((k, ki) => {
    const v = new Array(HC.xi); let sum = 0;
    for (let i = 0; i < HC.xi; i++) { v[i] = men ? hcManAbility(men[i], i + 1, k) : clamp(abilityOf(row, k) + HC_PROFILE[i + 1][ki], 1, 5); sum += HC_W[k][i]*v[i]; }
    const off = abilityOf(row, k) - sum;
    for (let i = 0; i < HC.xi; i++) v[i] += off;
    return v;
  });
  const stars = men ? hcStarsOf(men) : (typeof teamStars === 'function' ? teamStars(row) : new Map());
  const has = id => Array.from({ length:HC.xi }, (_, i) => (stars.get(i + 1) || []).includes(id));
  const L = HCM.load, load = Array.from({ length:HC.xi }, (_, i) => {   // a season's tiredness: never on Kids (S.kids)
    const rs = men && !S.kids && Number.isInteger(men[i].rs) ? men[i].rs : 0;
    return 1 + (men || S.kids ? 0 : L.side) + Math.min(L.max, L.per*Math.max(0, rs - L.from));
  });
  let k = Number.isInteger(S.k) && S.k >= 1 && S.k <= HC.xi ? S.k : 0;
  if (!k) { k = 5; for (let i = 0; i < HC.xi; i++) if (ab0[3][i] > ab0[3][k - 1] + 1e-9) k = i + 1; }
  return { ab0, load, k, home:S.home ? 1 : 0, plan:HCM_PLANS.standard, name:row.name || '', fit:men ? men.map(m => HC.fit[clamp(m.fit | 0, 0, 2)]) : new Array(HC.xi).fill(0),
    burst:has('burst'), crunch:has('crunch'), handoff:has('handoff'), safe:has('safe'), boot:has('boot'), engine:has('engine') };
}
/* The two sides as the match plays them. Each ability's gap between them (the sides' weighted means) counts by its weight (HCM.gap), so
   that each moves a match about as much as it moves simMatch's, the round's other fixtures (Handling, in both simMatch's attack and its
   defence, the most; Stamina, which simMatch leaves out, a little, as the owner's fatigue): each side's men are moved alike by half the
   difference, the two sides' sum the rows'; and the overall gap on top (hcmEdge), shared over the five. Then what each side plays with: its means, its pack's Power, how fast each man tires (Stamina,
   Engine, the season's load). */
const hcmEdge = g => HCM.edge.by*HCM.edge.soft/(HCM.edge.soft + Math.abs(g));   // what a gap between two sides counts for on top of itself (g: in pips an ability, over all five, as the cards' overall has it)
/* What the gap between two sides is worth on top in simMatch (its `edge`: the round's other fixtures in a coach's season), on side h's tries and off
   side a's: the overall gap's (hcmEdge), and what their abilities win there over the average taken back (HCM.sim). hcmUp1 has the first alone: a
   club season begun on 25 Dec 2026 keeps the results it had (job.eg, src/club-world.js). */
const hcmGaps = (H, A) => HC_KEYS.map(k => abilityOf(H, k) - abilityOf(A, k));
const hcmUp1 = (H, A) => { const g = hcmGaps(H, A).reduce((a, v) => a + v, 0)/HC_KEYS.length; return hcmEdge(g)*g; };
const hcmUp = (H, A) => hcmUp1(H, A) - hcmGaps(H, A).reduce((a, g, ki) => a + HCM.sim[ki]*g, 0);
function hcmFit(A, B) {
  const G = HCM.gap, gaps = HC_KEYS.map((key, ki) => { const w = HC_W[key], m = S => S.ab0[ki].reduce((a, v, i) => a + w[i]*v, 0); return m(A) - m(B); });
  const all = gaps.reduce((a, g) => a + g, 0)/gaps.length, more = hcmEdge(all)*all - gaps.reduce((a, g, ki) => a + HCM.card[ki]*g, 0);
  for (let ki = 0; ki < HC_KEYS.length; ki++) {
    const sh = ((G[ki] - 1)*gaps[ki] + G[ki]*more)/2;
    A.ab = A.ab || []; B.ab = B.ab || [];
    A.ab[ki] = A.ab0[ki].map(v => v + sh); B.ab[ki] = B.ab0[ki].map(v => v - sh);
  }
  for (const S of [A, B]) {
    S.mean = HC_KEYS.map((key, ki) => S.ab[ki].reduce((a, v, i) => a + HC_W[key][i]*v, 0));
    S.tire = S.ab[4].map((st, i) => clamp(1 + (3 - st)*HCM.tire.stam, 0.3, 2)*(S.engine[i] ? HCM.tire.engine : 1)*S.load[i]);
    S.tireMean = S.tire.reduce((a, v) => a + v, 0)/HC.xi; S.pack = S.tire.slice(0, 3).reduce((a, v) => a + v, 0)/3;
    S.packPow = (S.ab[1][0] + S.ab[1][1] + S.ab[1][2])/3;
  }
  return [A, B];
}
/* The match. */
function modelMatch(a, b, o = {}) {
  const R = hcRng((o.seed >>> 0) ^ 0x2545F491), gold = GOLD_SHARE();
  let sides = hcmFit(hcmSide(a), hcmSide(b));
  const rows = [a, b];
  // a lever is due at a share of the match (t) or, as Watch logs them, once so many events have been shown (e: from the next phase after
  // the e-th event, so all that was shown stands); a log is one or the other, in its own order
  const levers = (Array.isArray(o.levers) ? o.levers : []).filter(L => L && (Number.isFinite(L.t) || Number.isInteger(L.e)) && (L.side === 0 || L.side === 1) && (HCM_PLANS[L.plan] || L.row || L.tac)).slice().sort((x, y) => (Number.isInteger(x.e) ? x.e : x.t) - (Number.isInteger(y.e) ? y.e : y.t));
  const used = {}, events = [], deeds = {};
  const pts0 = v => (Array.isArray(v) && v.length === 2 && v.every(q => Number.isInteger(q) && q >= 0) ? v.slice() : [0, 0]);
  const score = pts0(o.score), tries = pts0(o.tries);   // a Test finished from a checkpoint starts from its score
  for (const s of [0, 1]) for (let n = 1; n <= HC.xi; n++) deeds[s + '-' + n] = { team:s, n, tries:0, tackles:0, goals:0, breaks:0, turnovers:0, carries:0, metres:0, errors:0 };
  const D = (s, n) => deeds[s + '-' + n];
  const asks = [], seen = { left:0, right:0 };             // the questions side a's coach was asked, in order, and how often each side of a scrum has been called
  let h = 1, c = 0, att = 0, x = 0, li = 0, hoot = 1, tapped = 0, packed = null;   // x: metres from the side on the ball's own line; packed: a scrum side a has just won, its call to come before the next phase
  // the shape each side last played with the ball, and without it: the mean is what counts (HC_TAC). All of it from a half's kick-off (settle), for what was
  // set before that kick-off was shown (kicked: the events by then), until a phase has been played
  const shape = [[0, 0], [0, 0]], settle = i => { shape[i][0] = shape[i][1] = sides[i].plan.open || 0; }, shaped = i => (shape[i][0] + shape[i][1])/2;
  let kicked = 0, played = false;
  const absX = () => Math.round(att === 0 ? x : 100 - x);
  const ev = (k, s, n, more) => { const e = { t:Math.round(hcmShare(h, c, gold)*10000)/10000, h, k, s, n, x:absX() }; if (more) Object.assign(e, more); events.push(e); return e; };
  const pick = (w, extra) => { let sum = 0; for (let i = 0; i < HC.xi; i++) sum += w[i]*(extra && i < 3 ? extra : 1); let r = R()*sum; for (let i = 0; i < HC.xi; i++) { r -= w[i]*(extra && i < 3 ? extra : 1); if (r < 0) return i; } return HC.xi - 1; };
  const fat = (S, i) => HCM.tire.per*S.tire[i]*(Math.min(c, 1 + HCM.last)**2 + HCM.tire.carry[Math.min(h, 3) - 1]);   // man i's fatigue now, in pips
  const fatT = S => HCM.tire.per*S.tireMean*(Math.min(c, 1 + HCM.last)**2 + HCM.tire.carry[Math.min(h, 3) - 1]);
  const fatP = S => HCM.tire.per*S.pack*(Math.min(c, 1 + HCM.last)**2 + HCM.tire.carry[Math.min(h, 3) - 1]);
  const lift = s => (sides[s].home - sides[1 - s].home)*HCM.home;
  // the levers due by now, in order: a plan counts towards the half's limit, tactics and a row do not
  const pull = () => {
    const t = hcmShare(h, c, gold), due = L => (Number.isInteger(L.e) ? events.length >= L.e : L.t <= t);
    while (li < levers.length && due(levers[li])) {
      const L = levers[li++], key = L.side + ':' + (L.h === 1 || L.h === 2 ? L.h : Math.min(h, 2));   // h: the half Watch made it in (a change at a half's last whistle is that half's)
      if (L.row) { const was = sides[L.side]; sides[L.side] = hcmSide({ ...rows[L.side], row:L.row }); sides[L.side].plan = was.plan; sides = hcmFit(sides[0], sides[1]); continue; }
      if (L.tac) { sides[L.side].plan = hcmTac(L.tac, L.side === 0 ? o.weak : null); if (!played && !(L.e > kicked)) settle(L.side); continue; }
      if ((used[key] = (used[key] || 0) + 1) <= HCM.levers) sides[L.side].plan = HCM_PLANS[L.plan];
    }
  };
  const score3 = (s, n, k, pts) => { score[s] += pts; if (k === 'try') { tries[s]++; D(s, n + 1).tries++; } else D(s, n + 1).goals++; };
  // a kick-off by side s: the other side catches it, or the kickers win it back
  const kickOff = s => {
    const S = sides[s], O = sides[1 - s];
    att = 1 - s; x = HCM.ko.x;
    const back = HCM_SIG(HCM.ko.back + HCM.k*(HCM.brk.pack*(S.packPow - fatP(S) - O.packPow + fatP(O)) + HCM.brk.hands*(S.mean[2] - O.mean[2]) + lift(s)));
    ev('ko', s, S.k, null);
    if (R() < back) { att = s; x = 100 - HCM.ko.x - 10; }
    c += HCM.dt.set;
  };
  const turnOver = () => { att = 1 - att; x = clamp(100 - x, 5, 95); };
  // a goal kick by side s's kicker from x metres out (x from his own line): its odds, and true when it goes over
  const goalOdds = (s, conv, at) => {
    const S = sides[s], kick = S.ab[3][S.k - 1] - fat(S, S.k - 1)*0.5, boot = S.boot[S.k - 1];
    return conv ? clamp(HCM.conv.base + HCM.conv.per*kick + (boot ? HCM.conv.boot : 0), 0.05, 0.97)
      : HCM_SIG(HCM.pen.goal + HCM.pen.per*(kick - 3) - HCM.pen.far*Math.max(0, 100 - at - 22) + (boot ? HCM.pen.boot : 0));
  };
  const goalKick = (s, conv, at) => R() < goalOdds(s, conv, at);
  const tryScored = (n, golden) => {
    const s = att; score3(s, n, 'try', 5); ev('try', s, n + 1, { p:5 });
    if (golden) return true;
    // the conversion is part of the try: at its moment, so a stretch of the match that holds the try holds its conversion (hcResolveLive)
    if (goalKick(s, true, 100)) { score3(s, sides[s].k - 1, 'conv', 2); ev('conv', s, sides[s].k, { p:2 }); } else ev('miss', s, sides[s].k, null);
    c += HCM.dt.score;
    return false;
  };
  // a scrum fed by the side on the ball: won, or lost to the other side's hooker. Won by side a, what comes next can be called (led: whatever has been asked)
  const scrum = led => {
    const won = led ? HCM_CALLS.feed : HCM.scrum, keep = HCM_SIG(Math.log(won/(1 - won)) + HCM.k*HCM.brk.pack*(sides[att].packPow - fatP(sides[att]) - sides[1 - att].packPow + fatP(sides[1 - att])));
    ev('scrum', att, 2, null);
    if (R() >= keep) { turnOver(); D(att, 2).turnovers++; ev('turnover', att, 2, null); return false; }
    if (o.ask && att === 0) packed = { led:!!led };
    return true;
  };
  // a penalty won by side s, on the ball at x: what it does (a, the assistant's own), or what you say when it is yours: what is offered rides on the event
  const callOf = (s, pe, a) => {
    if (s !== 0) return a;
    const near = x >= HCM.pen.range;
    pe.call = { a, g:near ? Math.round(100*goalOdds(s, false, x)) : 0, m:Math.round(Math.min(95, x + HCM.pen.touch) - x), z:c >= hoot };
    if (!o.ask) return a;
    const now = { x, d:score[0] - score[1], t:pe.t }, said = o.ask(events.length, pe.call, now, 'pen'), ok = said === 'corner' || said === 'tap' || said === 'scrum' || (said === 'posts' && near);
    asks.push({ q:'pen', at:events.length, x:100 - x, d:now.d, t:now.t, h, call:pe.call, said:ok ? said : null });
    return ok ? said : a;
  };
  // the call played, given at c1 on the clock (by: their man on the spot): what it leads to, or null for the kick to touch
  const called = (s, call, c1, by) => {
    if (call === 'tap') {                                                    // run from the mark: the next phase with the other side still getting back
      c = c1 + HCM.tap.dt; ev('tap', s, 4, null);
      if (R() < HCM.tap.lost) { D(1 - s, by + 1).turnovers++; ev('turnover', 1 - s, by + 1, { d:4 }); turnOver(); return 'dead'; }
      tapped = HCM.tap.lb; return 'on';
    }
    if (call === 'scrum') { c = c1 + HCM.dt.set; x = clamp(x, 5, 95); return scrum(true) ? 'on' : 'dead'; }   // packed at the mark, five metres out at the nearest: won, the half goes on, however late
    if (call !== 'posts') return null;
    const at = x, k = sides[s].k;
    if (goalKick(s, false, at)) { score3(s, k - 1, 'pen', 3); ev('goal', s, k, { p:3 }); return 'score'; }
    ev('wide', s, k, null); turnOver(); x = 22; return 'dead';
  };
  // what man ci of side s on the ball and man di who meets him bring to it, as they are now, and the odds of a line break (lb, a logit); down: a carry down the side pushed
  const meet = (s, ci, di, down) => {
    const A = sides[s], B = sides[1 - s], P = A.plan, ab = A.ab, bb = B.ab;
    const tac = HCM.tac.open*(shaped(s)*(P.own || 1) + shaped(1 - s)) + (down ? P.lane.lb : 0);   // what both shapes and the lane do to a line break
    const fa = fat(A, ci), fd = fat(B, di), fta = fatT(A), ftb = fatT(B), home = lift(s);
    const pace = ab[0][ci] - fa, power = ab[1][ci] - fa, hands = ab[2][ci] - fa, dPace = bb[0][di] - fd, dPower = bb[1][di] - fd;
    const dHands = bb[2][di] - fd;
    const W = HCM.lb.w, q = 0.5*(W[0]*pace + W[1]*hands) + 0.5*(W[0]*A.mean[0] + W[1]*A.mean[2] - fta);
    const d = 0.5*(W[2]*dPace + W[3]*dPower + W[4]*dHands) + 0.5*(W[2]*B.mean[0] + W[3]*B.mean[1] + W[4]*B.mean[2] - ftb);
    return { pace, power, hands, dPace, dPower, fta, ftb, home, lb:HCM.lb.base + HCM.k*(q - d + home) + (A.burst[ci] ? HCM.lb.burst : 0) + (A.handoff[ci] ? HCM.lb.handoff : 0) + (P.lb || 0) + tac };
  };
  // the breakdown's odds after a tackle by man di on side s's ball: the packs' Power and both sides' Handling (packs), a turnover, a penalty for and against
  const ruck = (s, di, fta, ftb, home, more = 0) => {
    const A = sides[s], B = sides[1 - s], packs = HCM.brk.pack*((A.packPow - fatP(A)) - (B.packPow - fatP(B))) + HCM.brk.hands*((A.mean[2] - fta) - (B.mean[2] - ftb)) + home;
    return { packs, to:HCM_SIG(HCM.to.base - HCM.k*packs + (B.crunch[di] ? HCM.to.crunch : 0) + (A.plan.to || 0) + more), won:HCM_SIG(HCM.pen.base + 0.5*HCM.k*packs), lost:HCM_SIG(HCM.pen.base - 0.5*HCM.k*packs + more) };
  };
  const spill = (s, ci, Z, more = 0) => HCM_SIG(HCM.err.base - HCM.err.per*HCM.k*(Z.hands - ((Z.dPace + Z.dPower)/2 - Z.home)) - (sides[s].safe[ci] ? HCM.err.safe : 0) + (sides[s].plan.err || 0) + more);   // a knock-on's odds
  // the calls (HCM_CALLS). skill: how much more of an ability man i has than the usual man at his shirt (HC_PROFILE), against the same for his seven as a whole, so what lifts them all is not in it;
  // legs: his fatigue now, worn: a season's Tired or Spent in him, each against his seven's too
  const above = v => v[0] - v[1].reduce((a, u) => a + u, 0)/HC.xi, worn = (S, i) => above([S.fit[i], S.fit]), legs = (S, i) => fat(S, i) - fatT(S);
  const skill = (S, i, ki) => { const v = S.ab[ki].map((a, n) => a - HC_PROFILE[n + 1][ki]); return above([v[i], v]) - worn(S, i); }, soft = v => HCM_CALLS.most*Math.tanh(v/HCM_CALLS.most);
  const whole = p => Math.round(100*clamp(p, 0.01, 0.95));                   // a number as it is shown, and as it is played
  const total = (l, parts) => parts.reduce((a, [, v]) => a + v, l);
  const adds = (l, parts) => parts.filter(([, v]) => v).map(([id, v, t]) => ({ id, v:Math.round(100*(HCM_SIG(l) - HCM_SIG(l - v))), ...(t ? { t } : null) }));   // each reason and the points it adds: the number less what it would be without it
  // a question put at the at-th event, and kept: the option said, or null for one there is not, or for what the side does anyway
  const put = (q, at, call, more) => {
    const now = { x, d:score[0] - score[1], t:hcmShare(h, c, gold) }, id = o.ask(at, call, now, q), said = (id !== call.a && call.opts.find(z => z.id === id)) || null;
    asks.push({ q, at, x:100 - x, d:now.d, t:now.t, h, ...more, opts:call.opts, said:said && said.id });
    return said;
  };
  // side a's own scrum, just won: LEFT, KEEP HOLD or RIGHT. An option has its number (p), its reasons (why), how often it is lost (in 100, the ball theirs by the end of it) and how it is played (play);
  // odds, for the tools: with the line not broken, a knock-on (e), then a turnover, a penalty for and one against (to, won, lost), the metres it is held for and what his pace adds to a break's (run)
  const scrumCall = led => {
    const X = HCM_CALLS, A = sides[0], B = sides[1], P = A.plan, L = P.lane, short = hcmShort(o.seed, events.length), home = lift(0);
    const any = HCM_SIG(HCM.lb.base), tac = HCM_SIG(HCM.lb.base + (P.lb || 0) + HCM.tac.open*(shaped(0)*(P.own || 1) + shaped(1))) - any;   // the points the shapes, the style and the push add to a line break in any phase
    const drive = Y => (Y.push || 0)*(A.packPow - fatP(A) - B.packPow + fatP(B));
    const comes = (p, Y, e, K, run) => ({ lost:Math.round(100*(1 - p/100)*(e + (1 - e)*(K.to + K.lost))), odds:{ e, to:K.to, won:K.won, lost:K.lost, held:(Y.carries || 1)*(HCM.gain.base + HCM.gain.spread/2 + Y.stop + drive(Y)), run }, play:Y });
    const wide = way => {
      const i = way === 'left' ? 5 : 6, j = 11 - i, side = way === short ? 'short' : 'open', Y = X[side], weak = !o.weak ? 0 : o.weak === HC_FACING[way] ? HCM.tac.weak : HCM.tac.strong;
      const parts = [['quick', soft(X.pace*(skill(A, i, 0) - skill(B, j, 0)))], ['hands', soft(X.hands*(skill(A, i, 2) - (skill(B, j, 1) + skill(B, j, 2))/2))],
        ['fresh', X.fresh*(legs(B, j) - legs(A, i)) + (X.pace + X.hands)*worn(A, i)], ['weak', weak],
        ['star', A.burst[i] ? HCM.lb.burst : 0, 'burst'], ['star', A.handoff[i] ? HCM.lb.handoff : 0, 'handoff'], ['seen', X.seen*seen[way]]];
      const l = total(Y.lb + HCM.k*home, parts), p = whole(HCM_SIG(l) + tac), Z = meet(0, i, j);
      return { id:way, n:i + 1, side, p, why:adds(l, parts), ...comes(p, Y, spill(0, i, Z, Y.err), ruck(0, j, Z.fta, Z.ftb, home), HCM.lb.per*(Z.pace - Z.dPace)), ci:i, di:j };
    };
    // Keep Hold's: the odds of any carry, over who may have it and who may meet him
    const w = hcmHolders(L ? L.carry : HCM_CARRY), sum = v => v.reduce((a, u) => a + u, 0); let ph = 0, eh = 0, th = 0;
    w.forEach((v, i) => { if (!v) return; const down = !!L && L.ours.includes(i + 1), m = down ? L.meet : HCM_TACKLE; m.forEach((u, j) => { const Z = meet(0, i, j, down), f = v/sum(w)*u/sum(m); ph += f*HCM_SIG(Z.lb); eh += f*spill(0, i, Z, X.hold.err); th += f*ruck(0, j, Z.fta, Z.ftb, home, X.hold.to).to; }); });
    const p = whole(ph), left = wide('left'), right = wide('right'), hold = { id:'hold', p, why:[], ...comes(p, X.hold, eh, { ...ruck(0, 0, fatT(A), fatT(B), home, X.hold.to), to:th }, 0) };
    left.risky = left.lost - right.lost >= 100*X.risky; right.risky = right.lost - left.lost >= 100*X.risky;
    const said = put('scrum', events.length, { short, opts:[left, hold, right] }, { led, short });
    if (said && said.n) seen[said.id]++;
    return said;
  };
  // man ci through the line at x, met by di: run on, as he does anyway (G: a run's metres), or PASS, where the line is in the balance. The pass said, or null
  const throughCall = (ci, di, Z, G, led) => {
    const X = HCM_CALLS, Y = X.pass, A = sides[0], B = sides[1], left = 100 - x, per = HCM.lb.per, go = left <= 8 ? 1 : clamp(1 - (left - G.gain - per*(Z.pace - Z.dPace))/G.spread, 0, 1);   // the run's own metres (phase), past the line
    if (go < X.ask[0] || go > X.ask[1]) return null;
    const how = t => (t.id === 'near' && left > (t.mid || Y.mid) ? { id:'far', v:t.v } : { id:t.id, v:t.v, ...(t.t ? { t:t.t } : null) }), mid = G.gain + G.spread/2, pts = v => Math.round(100*per*v/G.spread);
    const why = [{ id:'near', v:pts((mid - left)/per), mid }, { id:'quick', v:pts(A.ab[0][ci] - A.fit[ci] - B.ab[0][di]) }, { id:'fresh', v:pts(fat(B, di) - fat(A, ci) + A.fit[ci]) }].filter(t => t.v).map(how);
    const pass = [6, 5].filter(i => i !== ci).map(i => {
      const parts = [['near', Y.far*(left - Y.mid)], ['quick', soft(Y.pace*skill(A, i, 0))], ['fresh', Y.pace*worn(A, i) - Y.fresh*legs(A, i)], ['star', A.burst[i] ? HCM.lb.burst : 0, 'burst']];
      const l = total(Y.lb, parts), drop = HCM_SIG(Y.drop - Y.hands*(skill(A, i, 2) + worn(A, i)));
      return { id:'pass', n:i + 1, p:whole(HCM_SIG(l)*(1 - drop)), why:adds(l, parts).map(how), lost:Math.round(100*drop), drop, ci:i };
    }).sort((a, b) => b.p - a.p)[0];
    return put('through', events.length + 1, { a:'go', n:ci + 1, from:Math.round(x), opts:[{ id:'go', n:ci + 1, p:Math.round(100*go), why }, pass] }, { led, n:ci + 1, from:Math.round(x) });
  };
  // one phase for the side on the ball: 'on' to go on, 'dead' for a dead ball (it may end a half past its hooter), 'score' for a score
  const phase = () => {
    const s = att, A = sides[s], B = sides[1 - s], P = A.plan;
    shape[s][0] = P.open || 0; shape[1 - s][1] = B.plan.open || 0; played = true;
    const say = packed ? scrumCall(packed.led) : null, C = say && say.play; packed = null;   // a scrum of yours called: who carries, and how it differs from any other phase
    const zone = P.zone || HCM.kick.zone, run = tapped; tapped = 0;
    if (!say && !run && x < zone && R() < HCM.kick.p*(P.kick || 1)) {                       // a kick for territory: the ball to the other side
      const f = HCM.kick.by - 1, kick = A.ab[3][f] - fat(A, f)*0.5;
      const edge = P.cover ? P.cover*(HCM.kick.per*(kick - (B.ab[3][f] - fat(B, f)*0.5)) + HCM.kick.boot*((A.boot[f] ? 1 : 0) - (B.boot[f] ? 1 : 0))) : 0;   // the other side's cover against a better boot
      const gain = HCM.kick.gain + HCM.kick.per*(kick - 3) + (A.boot[f] ? HCM.kick.boot : 0) + (P.gain || 0) - edge + (R() - 0.5)*HCM.kick.spread;
      ev('kick', s, f + 1, null);
      x = clamp(x + gain, x + 5, 95); turnOver(); c += HCM.dt.kick*(P.kdt || 1);
      return 'dead';
    }
    const L = P.lane, carry = L ? L.carry : HCM_CARRY, down = i => !!L && L.ours.includes(i + 1), met = i => pick(down(i) ? L.meet : HCM_TACKLE);   // down: a carry down the side pushed
    let ci = say && say.n ? say.ci : pick(say ? hcmHolders(carry) : carry, P.fwd || 1), di = say && say.n ? say.di : met(ci), Z = meet(s, ci, di, down(ci));
    D(s, ci + 1).carries++;
    c += C ? C.dt : HCM.dt.phase;
    if (R() < (say ? say.p/100 : HCM_SIG(Z.lb + run))) {   // a line break
      const G = C || HCM.lb, gain = Math.max(8, G.gain + R()*G.spread + HCM.lb.per*(Z.pace - Z.dPace)), pass = o.ask && s === 0 ? throughCall(ci, di, Z, G, !!say) : null;
      D(s, ci + 1).breaks++;
      if (pass) {                                          // called: the ball to the man outside him, who scores, drops it or is brought down
        const Y = HCM_CALLS.pass, r = R(), n = pass.ci, j = 11 - n, left = 100 - x;
        if (r < pass.p/100) { D(s, ci + 1).metres += Math.round(left); ev('break', s, ci + 1, { d:di + 1, m:Math.round(left) }); x = 100; tryScored(n, h >= 3); return 'score'; }
        const m = Math.min(Y.on, left/2); D(s, ci + 1).metres += Math.round(m); x += m; ev('break', s, ci + 1, { d:di + 1, m:Math.round(m) }); D(s, n + 1).carries++;
        if (r < pass.p/100 + pass.drop) return knockOn(s, n, j);
        // brought down, nearer the line than a run stopped short (least: the shortest that run can be)
        const least = Math.max(8, G.gain + HCM.lb.per*(Z.pace - Z.dPace)), g = Math.max(0.5, left - m - (left - least)*Y.short*(1 - R())); x += g; D(s, n + 1).metres += Math.round(g); D(1 - s, j + 1).tackles++; ev('tackle', s, n + 1, { d:j + 1, m:Math.round(g) });
        return 'on';
      }
      if (x + gain >= 100) {
        const n = ci < 3 && R() < HCM.finish ? 5 + Math.floor(R()*2) : ci;   // a forward's break run in by the centre or the wing
        D(s, ci + 1).metres += Math.round(100 - x);
        ev('break', s, ci + 1, { d:di + 1, m:Math.round(100 - x) }); x = 100;
        tryScored(n, h >= 3);
        return 'score';
      }
      D(s, ci + 1).metres += Math.round(gain); x += gain;
      ev('break', s, ci + 1, { d:di + 1, m:Math.round(gain), tk:1 });
      D(1 - s, di + 1).tackles++;
      return 'on';
    }
    if (R() < spill(s, ci, Z, C && C.err)) return knockOn(s, ci, di);
    const more = C ? C.stop + (C.push || 0)*(A.packPow - fatP(A) - B.packPow + fatP(B)) : 0;   // a called carry's metres against any other's
    for (let left = C && C.carries || 1; ; left--) {     // tackled: once, or for a scrum kept hold of a few times over, the forwards and the scrum-half in turn
      const gain = clamp(HCM.gain.base + R()*HCM.gain.spread + HCM.gain.per*(Z.power - Z.dPower + Z.home) + more, HCM.gain.min + Math.min(0, more), HCM.gain.max);
      x += gain; if (C && x < 1) x = 1; D(s, ci + 1).metres += Math.round(gain); D(1 - s, di + 1).tackles++;
      if (x >= 100) { x = 100; ev('tackle', s, ci + 1, { d:di + 1, m:Math.round(gain) }); tryScored(ci, h >= 3); return 'score'; }   // driven over
      ev('tackle', s, ci + 1, { d:di + 1, m:Math.round(gain) });
      if (left <= 1) break;
      ci = pick(hcmHolders(carry)); di = met(ci); Z = meet(s, ci, di, down(ci)); D(s, ci + 1).carries++; c += C.dt;
    }
    // the breakdown
    const K = ruck(s, di, Z.fta, Z.ftb, Z.home, C && C.to), r = R(), pTo = K.to, pFor = K.won, pAgainst = K.lost;
    if (r < pTo) { D(1 - s, di + 1).turnovers++; ev('turnover', 1 - s, di + 1, { d:ci + 1 }); turnOver(); return 'dead'; }
    if (r < pTo + pFor) {                                                    // their penalty: a shot at goal, else to touch
      const pe = ev('penalty', s, ci + 1, null), c1 = c; c += HCM.dt.pen;
      const call = callOf(s, pe, x >= HCM.pen.range && R() < HCM.pen.shot ? 'posts' : 'corner'), done = called(s, call, c1, di); if (done) return done;
      x = Math.min(95, x + HCM.pen.touch); ev('touch', s, A.k, null);
      const keep = HCM_SIG(Math.log(HCM.lineout/(1 - HCM.lineout)) + HCM.k*K.packs);
      ev('lineout', s, 2, null);
      if (R() >= keep) { turnOver(); D(att, 2).turnovers++; ev('turnover', att, 2, null); }
      return 'dead';
    }
    if (r < pTo + pFor + pAgainst) {                                         // a penalty against them: the other side kicks to touch
      const pe = ev('penalty', 1 - s, di + 1, null), c1 = c; c += HCM.dt.pen; turnOver();
      const done = called(att, callOf(att, pe, 'corner'), c1, ci); if (done) return done;
      x = Math.min(95, x + HCM.pen.touch); ev('touch', att, sides[att].k, null);
      ev('lineout', att, 2, null);
      return 'dead';
    }
    return 'on';
  };
  // a knock-on by man ci of side s, met by man di: their scrum
  const knockOn = (s, ci, di) => {
    D(s, ci + 1).errors++;
    ev('error', s, ci + 1, { d:di + 1 });
    turnOver(); c += HCM.dt.set;
    scrum(false);
    return 'dead';
  };
  // a period: kicked off by side ko, played to its hooter (end, in the clock) and on until the ball is dead
  const period = (ko, end, c0 = 0) => {
    c = c0; hoot = end; tapped = 0; packed = null; kicked = events.length; played = false; settle(0); settle(1); kickOff(ko);
    for (let guard = 0; guard < 400; guard++) {
      pull();
      if (c >= end && score[att] > score[1 - att] && h < 3) { ev('out', att, sides[att].k, null); return; }   // ahead at the hooter: kicked out
      const r = phase();
      if (h >= 3 && r === 'score') return;
      if (c >= end && r !== 'on') return;
      if (r === 'score') kickOff(att);
    }
  };
  // where it starts: kick-off, or a share of the match already gone (from: a Test finished from its checkpoint, hcResolveLive), its clock
  // in that period (golden point's from its own share, its last play counted in it as the checkpoint counts it), the toss's side kicking off
  const toss = R() < 0.5 ? 0 : 1, from = Number.isFinite(o.from) ? Math.max(0, o.from) : o.start === 'golden' ? 1 : 0;
  const at = (t0, p) => clamp((t0 - p*0.5)/0.5, 0, 1)*(1 + HCM.last);
  let golden = false;
  if (from < 0.5) { period(toss, 1, at(from, 0)); ev('half', 0, 0, null); }
  if (from < 1) { h = 2; period(from < 0.5 ? 1 - toss : toss, 1, from < 0.5 ? 0 : at(from, 1)); ev('full', 0, 0, null); }
  if (from >= 1 || (o.knockout && score[0] === score[1])) {
    const g0 = from > 1 ? clamp((from - 1)/gold, 0, 1)*(1 + HCM.last)*2*gold : 0;
    golden = true; h = 3; c = g0; ev('golden', 0, 0, null);
    period(R() < 0.5 ? 0 : 1, 2*gold, g0);   // golden point's hooter: its share of the match in the clock's halves
    ev('full', 0, 0, null);
  }
  const out = { score, tries, events, deeds, pom:hcmPom(deeds), golden, seed:o.seed >>> 0 };
  return o.ask ? Object.defineProperty(out, 'asks', { value:asks }) : out;
}
/* The player of the match from the deeds (5 a try, 2 a goal, 1 a tackle, 2 a line break or a turnover won), ties to the more metres, then
   side a, then the lower shirt; null when nobody did anything. */
function hcmPom(deeds) {
  let best = null, bs = 0, bm = 0;
  for (const d of Object.values(deeds)) {
    const s = 5*d.tries + 2*d.goals + d.tackles + 2*d.breaks + 2*d.turnovers;
    if (s > bs || (s === bs && s > 0 && d.metres > bm)) { best = d; bs = s; bm = d.metres; }
  }
  return best ? { s:best.team, n:best.n } : null;
}
/* What the events in a stretch of the match add up to: the points and tries each side scored in it (from < t <= to; mine and theirs each
   its own stretch where given, as hcResolveLive shares what is left of a Test), and the deeds of that stretch. */
function modelTally(events, win) {
  const out = { score:[0, 0], tries:[0, 0], deeds:{} };
  for (const s of [0, 1]) for (let n = 1; n <= HC.xi; n++) out.deeds[s + '-' + n] = { team:s, n, tries:0, tackles:0, goals:0, breaks:0, turnovers:0, carries:0, metres:0, errors:0 };
  const inside = (s, t) => (win[s] || []).some(([a, b]) => t > a && t <= b);
  for (const e of events) {
    if (!inside(e.s, e.t)) continue;
    const me = out.deeds[e.s + '-' + e.n], them = e.d ? out.deeds[(1 - e.s) + '-' + e.d] : null;
    if (e.k === 'try') { out.score[e.s] += 5; out.tries[e.s]++; if (me) me.tries++; }
    else if (e.k === 'conv') { out.score[e.s] += 2; if (me) me.goals++; }
    else if (e.k === 'goal') { out.score[e.s] += 3; if (me) me.goals++; }
    else if (e.k === 'tackle' || e.k === 'break') {
      if (me) { me.carries++; me.metres += e.m || 0; if (e.k === 'break') me.breaks++; }
      if (them && (e.k === 'tackle' || e.tk) && inside(1 - e.s, e.t)) them.tackles++;   // a break stopped short (tk) is a tackle too
    }
    else if (e.k === 'turnover') { if (me) me.turnovers++; }
    else if (e.k === 'error') { if (me) { me.carries++; me.errors++; } }
  }
  return out;
}

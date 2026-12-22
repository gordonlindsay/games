# Head Coach v2: one design

This design builds on the systems-first design, which scored best overall. It takes the player sheet and the talks from player-first, and the long-game fixes from build-first. Everything here was checked against the read-only copy of main at 0e68eff. Nothing in the repo was edited.

---

## 1. What you will see

### 1.1 Tapping a player opens his sheet

**What the marks next to players mean today.** None of them is explained on screen. Each meaning is only in hidden labels that a phone never shows. These are the marks in the code now:

| Mark | Where | What it means today |
|---|---|---|
| **C** in a circle | Top corner of all seven team-sheet cards | Captain. It is filled in only on the captain. Tapping another man's C moves the armband to him. The letter is fixed in the code and never translated. |
| Small white boot | One team-sheet card | Goal kicker |
| Green up or red down triangle | Squad screen, team sheet, shirt picker | In form or out of form |
| 1 to 3 gold stars | Squad screen, uncapped men only | A scout's guess at how good he could become (potential) |
| Amber TIRED, SPENT, KNOCK | Squad screen and team sheet | Fitness. Knock means he misses the next Test. |
| Big number | Everywhere | His rating. The squad screen shows it fresh, at his own shirt. The team sheet shows it as he is today, at the shirt you have put him in, so the two numbers can differ. |

The C on every card is almost certainly the "initials" you saw. Star traits (special skills) already exist, but no Head Coach screen shows them. You only ever see them as a gold star on a player during a match.

**What changes:**
- **The C becomes a small armband with the word Captain.** It sits on the captain's card only. You make someone else captain from his sheet or from the shirt picker.
- **Every marked screen gets a "?" Key button.** It names every mark in your own language.
- **A one-line key sits under the team sheet:** Captain · Goal Kicker · Form · Star.

**The sheet itself (fits a 667x375 phone screen in all five languages):**
- **Header:** his name, shirt, age, years in the squad, caps, and starts this year.
- **"How his 85 is made".** One coloured bar split into five parts, one per skill. The parts add up exactly to his rating. Underneath, one row per skill, biggest first. Fly-half example, worked out from the game's own formula:

  | Skill | His value | Adds to his rating |
  |---|---|---|
  | Kicking | 85 | +43 |
  | Handling | 75 | +18 |
  | Pace | 70 | +11 |
  | Stamina | 65 | +9 |
  | Power | 50 | +4 |
  | **Total** | | **85** |

  A wing with Pace 88 gets 41 of his 84 from Pace alone. One plain line explains why: "Fly-halves live on Kicking."
- **Today against fresh.** For example "Today 80: Tired −3, In Form +1, out of position −3". This explains the different number on the team sheet.
- **Other shirts.** For example "Also plays Centre: 77".
- **Special skills (star traits)**, each with a one-line meaning:
  - Burst (wing, Pace)
  - Crunch (front row, Power)
  - Hand-Off (centre, Power)
  - Safe Hands (scrum-half, Handling)
  - Long Boot (fly-half, Kicking)
  - Engine (front row, Stamina)

  A man earns one with 95 in that skill while playing in that shirt. A trait he has is lit gold. One he is close to shows dimmed, for example "Long Boot: Kicking 92, needs 95". That gives every young player a goal you can see.
- **Growth:**
  - A stage word: Growing (under 24), Prime (24 to 29) or Declining (30 and over).
  - Potential stars for everyone under 24.
  - "Last year: +6 Pace, +3 Handling".
  - "+1 from your coaching", once that is in (section 2).
- **Career line:** Tests, tries, tackles, goals and player of the match. It starts counting from this update.
- **Rename** moves behind a small button to free up space.

**Where it opens from:**
- **Squad Day.** Each row gets a tick box. Tap the tick to pick him in one tap, as fast as today. Tap anywhere else on the row to open his sheet.
- **Team sheet.** Each man in the shirt picker gets an info button.
- **Other screens.** The player of the match on the result screen, and the retired and academy names at the close season.
- **Back** always returns you to where you came from.

**One small fix.** The hub card's Overall shows the nation's fixed rating, not your squad's. It will show the rating of the seven you have picked.

### 1.2 Three ways to manage a match

The team sheet's two buttons, Play and Sim, become three. You choose for each Test, and the game remembers your last choice.

| Button | What happens |
|---|---|
| **Play** | Player-manager. You play the match as now. |
| **Watch** | Watching manager. You watch from the stand, see the battles and step in. |
| **Instant** | Straight to the score. This is today's Sim, made fair (section 2). |

The hub also gets **Skip Ahead**: to the next Test, the end of this window, the end of the year, or 1 to 5 years. Skip Ahead is Instant in bulk:
- Pick For Me picks every squad.
- Close seasons run by themselves.
- It still stops where the Full Game is needed.

It pauses for moments that matter, each of which you can switch off:
- a World Cup Squad Day;
- a man earning a star trait;
- a 3-star youngster arriving;
- the captain retiring;
- a target missed twice.

It ends on a summary: results by window, trophies, debuts, retirements and the biggest risers. An eight-year skip ran in about 9 thousandths of a second on the Mac. It has not been timed on a phone.

### 1.3 The Watch view

You look down on the whole pitch, with the players shown as numbered dots in kit colours. No flags or crests.
- **Top strip:**
  - score and clock;
  - a momentum bar that swings towards the side on top;
  - speed buttons.
- **Battle bars**, each saying Winning, Even or Losing:
  - Up Front (props and hooker: breakdown and scrums);
  - Halves (scrum-half and fly-half: kicks, territory, errors);
  - Out Wide (centre and wing: line breaks).

  Tap a bar to see that unit's men with a match rating each.
- **Tackling:** made out of attempted for each side, live. Possession and territory as percentages.
- **A one-line ticker,** for example "Turnover · No. 4 Reid", "Line break · No. 7".
- **Crowd.** The game's existing crowd sound rises and groans with the play.
- **Highlights.** Tries, line breaks and big turnovers slow to normal speed for about 4 seconds while the dots run the move.
- **At half time and full time,** a line chart shows how momentum moved across the match, so you can see where it turned.
- **Speeds:** Normal, x2, x4, Key Moments (fast between the big moments, normal speed for them) and Finish Now.
  - Target length is about 3½ minutes a match at Normal and about 1 to 1½ minutes in Key Moments. Both are estimates until we build it.
- **Stepping in.** A Tactics button gives four game plans: Balanced, Keep It Tight, Play Wide, Kick for Territory.
  - Each is a trade-off. Play Wide makes more line breaks and more intercepts.
  - Substitutions from your bench of five come in a later stage.

**Why dots rather than the real players.** The real match engine, left to play itself, is dull at short halves. With 2-minute halves, about a third of matches ended 0-0, at 0.68 tries a match (measured). Getting the real players on screen would also mean unlocking a long list of things that switch off when nobody is playing. A purpose-built match model gives lively matches of about 5 tries. It also gives exactly the same result as Instant for the same squad, which keeps things fair. This is decision 6, because it is the biggest build in the plan.

### 1.4 Half-time and full-time talks (Play and Watch)

**Half time: pick one of three.** Keep Going, Lift It, or Not Good Enough.
- The right talk for the score and momentum gives your side a small lift for the second half. The wrong one costs a little.
- A one-line reaction shows straight away, for example "The forwards look fired up" or "Heads have dropped". You learn what works.

**Full time: one team line and up to two men.**
- **Team:** Proud, Fair, or Not Good Enough. It sets the mood for the next Test.
- **Men:** Praise or Gee Up, judged against how each man actually played that match:
  - Praise a man who played well: about a 60% chance his form goes up.
  - Gee up a man who played badly: 50% up, 25% down.
  - Get it wrong (praise a poor game, or gee up a star): nothing happens, or it backfires.
  - Praising the same man two Tests running counts for half.
- **Press.** A comment can make one of the two news lines, for example "Coach praises Reid".

Instant has no talks.

### 1.5 Youth, development and ageing

**Under-20s.** This is a list of up to 8 young players kept outside the senior pool, which stays at 21 to 24.
- **Intake:** 3 join each close season, aged 17 or 18. They go to the thinnest positions.
- **Growth:** they grow faster than uncapped seniors.
- **Scouting:** their potential stars are a rough guess at 17 and accurate by 20.
- **Promotion:** at each close season you promote up to 3 into the senior pool. At 21 a player must be promoted, or he goes back to his club.
- **Their season:** one line ("Under-20s won 3 of 5") and a youth player of the year.
- **Today's academy** becomes "promoted from the Under-20s". If the pool ever runs short, today's academy rule fills the gap.

**Development.** Today's rules stay, because they are sound:
- full growth under 24 and half from 24 to 29;
- faster growth for men who are capped and who start;
- decline from 30, doubled from 32.

What changes is that you can see it:
- the "Last year" line and the stage word on the sheet;
- "Starts this year 2 of 3 for faster growth", which shows a rule that is hidden today;
- a close-season review listing every man's change with arrows.

**Ageing and retirement.** Today's odds stay: 35% at 32, 60% at 33, and always at 34. New: from 31, a man can show "Thinking of retiring" a season ahead, so you can plan for it.

**The long game.** Your squad levels off by about year 5, because rival nations never change (measured over 30 runs of 8 years). Letting rivals rise and fall is a later stage and your call (decision 18).

---

## 2. How the benefit gradient works

**The idea.** Nothing tilts a match result much. The benefit comes through form, mood and development, it is small, and you can see it every week.

| | Play | Watch | Instant / Skip |
|---|---|---|---|
| **Match result** | Your own skill. No added bonus. | Talk plus Tactics, capped at +0.04 on the team's abilities (about +0.7 wins in 100) | No change from today |
| **Half-time talk** | Yes, up to +0.04 for the second half | Yes, inside the same +0.04 cap | No |
| **Full-time comments** | 1 team line plus 2 men | 1 team line plus 2 men | None |
| **Growth for men who start** | ×1.10 | ×1.05 | ×1.00 (today's rate) |
| **Form after the Test** | From what each man did | From what each man did | From what each man did in the match model (same rule) |
| **Shown to you** | "Coaching bonus" line after each Test and in the year review | Same | Nothing |

**What these numbers mean in practice:**
- **Growth bonus.** A capped young starter gains about 60 skill points a year. ×1.10 makes that about 66, roughly +1 on his rating, which shows on his sheet as "+1 from your coaching". It never raises his ceiling: his hidden potential and the cap above the nation's level still apply. So it gets him to his best sooner, never higher. Measured across the first seven, a bonus of this size adds at most +0.4 in years 3 and 4 and nothing after year 5. That is why it is shown, not hidden.
- **Form is the strongest weekly lever.** A man in form plays +0.08 better on every skill, twice the size of the talk, so two good comments a week matter.
- **The talk's +0.04** is the same size as the captain's lift today.
- **Instant gets one change.** Its form will come from the match itself, using the same rule as Play. Today's Instant form rule leans on rating and can quietly favour a strong, winning side.

**What playing already gives you.** A casual adult player beat the computer in 94% of matches on Easy, 77% on Normal and 15% on Hard. That was measured on Quick Match, not Head Coach, but a played Test is the same kind of match. Head Coach Play on Easy also gets the Easy edge (Line Break and the rest). That already dwarfs any "slight" bonus, which is why decision 4 matters.

**Why it cannot be gamed:**
- **No re-rolls.** Today you can quit a losing played Test and then press Sim to get a fresh result. From Stage 2 the result is locked in at kick-off. Quitting or closing the app finishes the match from the current score without you.
- **Same squad, same result.** Instant and Watch use the same seeded match. Watching with no input gives exactly the Instant score, and Finish Now gives the same result as watching on. Switching between them never changes the outcome.
- **The Watch cap sits at or below Play's.** That keeps the order Play, then Watch, then Instant.
- **Talks reward judgement, not tapping.** Every choice can backfire at the wrong moment, and repeated praise counts for half.
- **The growth bonus is counted per man,** from the Tests he started under each layer. Switching layers or skipping cannot bank it.
- **No friendlies,** so there are no extra Tests to farm.

---

## 3. Stages: each one can ship on its own

1. **Player sheet and Key** (small to medium)
   - The breakdown that adds up, today's figure with reasons, other shirts.
   - Traits with "needs 95".
   - The sheet opening from every screen, Back to where you were.
   - The tick box on Squad Day, the armband, the Key and the one-line legend.
   - The hub showing your seven's rating.
   - This answers your first two complaints, and no save change is needed.
2. **Fair layers and Skip Ahead** (small to medium)
   - Sim renamed Instant and made fair (seeded, locked at kick-off).
   - Quit finishes without you.
   - Your Easy edge decision applied.
   - The third button shown as "Coming soon", or hidden until Stage 5.
   - Skip Ahead with its stops and summary.
3. **Talks, comments and the coaching bonus** (medium)
   - The half-time talk and full-time comments for Play.
   - Growth ×1.10 for men who start.
   - The "Coaching bonus" line, the close-season review with arrows, and career tallies.
4. **The match model, behind Instant** (medium to large, nothing new to look at)
   - Instant moves onto the new match model, tuned so results read as today: equal sides win about 50%, with about 5 tries a match.
   - Stamina and star traits start to count in Instant.
   - Form and player of the match come from what each man did.
   - Knockouts go to golden point, not a coin toss.
5. **Watch** (large)
   - The pitch from above, momentum, battle bars, tackling, the ticker and the crowd.
   - Highlights, speeds and Finish Now.
   - Tactics, and talks and comments for Watch.
   - Growth ×1.05 for men who start.
6. **Under-20s, retirement warnings and substitutions in Watch** (medium)
   - This can come before Stage 5 if you would rather have depth before the watch view.
7. **A world that moves** (medium, your call)
   - Rival nations rise and fall over the seasons, so long skips do not end in the same plateau.

---

## 4. Decisions needed from you

You do not need to answer everything at once. **Questions 1 to 5 and 12 are needed before Stages 1 and 2**; the rest can wait.

1. **Which marks did you mean?**
   - Options: a) the C on the team-sheet cards; b) the boot; c) the triangles or stars; d) something else.
   - **Recommended:** send a screenshot. All of them get explained anyway.
2. **How should the rating read?**
   - Options:
     - a) Keep the 40 to 99 rating, with five parts that add up to it.
     - b) Show it as "40 base plus skill points".
     - c) Change it to a plain average of the five skills, so an 85 becomes about 75.
   - **Recommended: a).** Nothing you know changes, and the sum now makes sense.
3. **Squad Day taps.**
   - Options: a) a tick box picks him and a tap on the row opens his sheet; b) a tap opens the sheet, so picking takes two taps; c) a long press opens the sheet.
   - **Recommended: a).** Long presses are hard to discover.
4. **The Easy edge in Head Coach Play.**
   - Options:
     - a) Keep it.
     - b) Switch it off in Head Coach Tests, keeping your chosen difficulty.
     - c) Fix Head Coach Play at Normal.
     - d) Set the difficulty from the opponent's strength.
   - **Recommended: b).** The edge on its own makes playing far more than "slight". Note that on Hard, playing is worse than Instant for most people. That is your choice to make, not something the game forces.
5. **Does the player-manager also pick the team?**
   - Options: a) yes, always; b) yes, with Pick For Me as a one-tap default and no penalty; c) Play skips picking.
   - **Recommended: b).**
6. **What Watch looks like.**
   - Options:
     - a) Dots on a whole pitch, driven by a new match model (lively, and matches Instant exactly).
     - b) The real players from the real engine (looks like the game, but low scoring with lots of 0-0s, and a lot of unlocking work).
     - c) Text, bars and crowd only, with no pitch, as a first step.
   - **Recommended: a).** Build c) first if you want something sooner.
7. **Watch speed and length.**
   - Options: a) Normal, about 3½ minutes; b) x2; c) Key Moments, about 1 to 1½ minutes; d) always start on Finish Now.
   - **Recommended: c) as the default,** with the others one tap away.
8. **Stepping in during a match: free or limited?**
   - Options: a) unlimited; b) up to 2 Tactics changes a half; c) only at half time.
   - **Recommended: b).** Every effect is capped either way.
9. **Substitutions.**
   - Options: a) none; b) in Watch only, from the bench of five; c) in Watch, and in Play at half time.
   - **Recommended: b).** The match engine has no substitutions today, so c) is engine work. The real sevens limit on replacements still needs checking before we fix the number.
10. **What the benefit affects.**
    - Options: a) growth only; b) form, mood and growth; c) b) plus a small result lift for Play; d) result lift only.
    - **Recommended: b).**
11. **How big "slight" is.**
    - Options:
      - a) As proposed: ×1.10 / ×1.05 growth and a +0.04 talk.
      - b) Double it: ×1.20 / ×1.10.
      - c) Smaller, growth only.
    - **Recommended: a)** to start. Each one is a single number we can turn up.
12. **Leaving a match early (quit, app closed, crash).**
    - Options: a) finish from the current score without you, with no bonus; b) count it as a loss; c) replay from kick-off.
    - **Recommended: a).** c) is today's re-roll.
13. **How far Skip Ahead goes.**
    - Options: a) only to the end of the year; b) up to 5 years with stops; c) up to 10 years.
    - **Recommended: b),** with the World Cup squad stop on by default.
14. **"Week by week".**
    - Options:
      - a) Next fixture, as now.
      - b) A short "Between Tests" screen: news, a word with one player, a training focus.
      - c) A full weekly calendar.
    - **Recommended: a) now, b) later.** There are no weeks in the game today.
15. **Youth age band for sevens.**
    - Options: a) Under-18s (16 to 18); b) Under-20s (17 to 20); c) keep today's academy (19 to 21, straight into the senior pool).
    - **Recommended: b).**
16. **A youngster not promoted by 21.**
    - Options: a) he goes back to his club; b) he goes into the senior pool regardless; c) he stays on the list.
    - **Recommended: a).** No money or transfer wording.
17. **Retirement ages.**
    - Options: a) keep 32 / 33 / 34; b) a hidden peak age per man, so some last to 35; c) earlier, 30 to 32, as sevens careers are short.
    - **Recommended: a)** plus the one-season warning.
18. **Rival nations over the seasons.**
    - Options: a) fixed, as now; b) a slow rise and fall; c) rise and fall plus their own youth.
    - **Recommended: b),** in Stage 7.
19. **Kids level.**
    - Options:
      - a) Play and Instant only.
      - b) Add Watch with the talks but no Tactics, and no gradient.
      - c) The same as adults.
    - **Recommended: b).**
20. **Names on the buttons.**
    - Options: a) Play / Watch / Instant; b) Play the Test / Coach from the Stand / Result Only; c) your own.
    - **Recommended: a).** Short names fit Japanese at 667 wide.
21. **Career tallies for existing saves.**
    - Options: a) start at zero, marked "since this update"; b) estimate them from past results.
    - **Recommended: a).**

---

## For Claude: technical appendix

### Basis and status
- **Main at 0e68eff.** `HC_W` columns do not sum to 1; `hcRating` divides by the column sum. So the breakdown part for skill k at shirt s is `(w_ks/Σw_s) × (40 + (careerAbil(v_k) − 1) × 59/4)`, with largest-remainder rounding to `hcRating`.
  - Verified in /private/tmp/claude-501/s/071901183221/scratchpad/hc2/bd.mjs.
  - Fly-half 70/50/75/85/65 gives 85: Kicking 43, Handling 18, Pace 11, Stamina 9, Power 4.
  - Wing 88/60/62/55/70 gives 84: Pace 41, Stamina 14, Kicking 12, Power 9, Handling 8.
  - Two of the earlier designs had wrong examples because they did not normalise by the column sum.
- **Traits:** `TRAITS` (traits.js:22-29) with shirts burst [7], crunch [1,2,3], handoff [6], safe [4], boot [5], engine [1,2,3]. The Head Coach threshold is `HC.star` 95 (coach-squad.js).
- **The "C"** is a literal at ui-coach.js:259 (`hz-c`). The boot is at :260.

### Stage 1: player sheet and Key
- **src/ui-coach.js:**
  - `renderHcMan` rebuilt: stacked bar, parts, today's reasons, other shirts, trait chips via `careerTraitChips`, stage word, potential for under-24s.
  - `hcManOpen(id, from)` with a return target. Replace the hard-wired Back at :230.
  - Squad Day tick box: split `hcSquadTap` into pick and open.
  - Info button in `renderHcPanel`.
  - Armband on the captain only, replacing the `hz-c` C; Make Captain moves to the panel and the sheet.
  - Key overlay and team-sheet legend.
  - `hcCardHtml` overall from `jerseyRated(hcSideFor(...))`.
  - `careerTapEarly` guard on every new target.
- **src/coach-squad.js:**
  - `hcBreakdown(m, shirt)` (normalised, largest remainder).
  - `hcReasons(m, shirt)` (form, fit and out terms from `hcManAbility`, in rating points).
  - `hcTraitNear(m)`.
- **index.html** `s-coach-player` markup and the Key. **styles.css:** the sheet at 667x375 and 568x320 (≤620px single column), tick box at least 44px.
- **src/lang-fr.js, lang-es.js, lang-it.js, lang-ja.js** for every new `T_`/`K_`. **src/boot.js:** `T.coach` exports for the new functions.
- **Checks:**
  - `tools/coach.mjs` §8: the sheet opens from Squad Day, the shirt panel, the result screen and the close season, and Back returns to the caller. Parts sum to `hcOverall` for every shirt over about 10k random men.
  - §11: double-tap at 844x390, 667x375 and 568x320 on the tick box and row.
  - §9: wording.
  - `tools/lang-screens.mjs`: add 568x320; shots man-from-squad-day, man-from-sheet, man-traits, key.
  - Rebuild `game.js` (`tools/build.mjs --check`).

### Stage 2: fair layers and Skip Ahead
- **src/coach.js:**
  - `hcSeedFor(hc, kind, round)`, derived from `hc.seed`, year, window and round.
  - `hcSim` runs `simMatch` inside a seeded `rnd` swap (the pattern in duel.js `sduelDeal`).
  - `hcPlay` writes `hc.live = {kind, round, mode, us, them, ut, tt, t}`, checkpointed at each score and at half time. `hcRecordResult` clears it.
  - `hcResolveLive(hc)` on load and on quit: seeded `simMatch` scaled to the time left, added to the checkpointed score, recorded as Instant.
  - `hcSkip(hc, to, stops)` loops `hcSquadPick`/`hcAnnounce`/`hcSim`/`hcAdvance`/`hcYearEnd`/`hcNewYear`, saving once a year and respecting the `hcAdvance`/`hcNewYear` Full Game refusals.
- **src/ui-match.js** exitMatch (:94-108): a Head Coach quit calls `hcResolveLive` instead of leaving the Test open.
- **src/edge.js** `edgeOn`: add `&& !M.hc` if decision 4 is b). **src/ui-coach.js:** three buttons (:311-327), `hc.layer` remembered, Skip Ahead sheet and summary screen.
- **Checks:**
  - New `tools/coach-skip.mjs`: SEED, 8 years, stops fire, gate refuses past the free year, save round trip, time.
  - `tools/coach.mjs`:
    - a reroll test (start Play, quit, the Test is recorded and Sim is refused);
    - determinism (same seed gives the same Instant result);
    - a close-app test (`hc.live` resolved on load from the checkpoint);
    - §4 save keys.

### Stage 3: talks, comments and growth
- **src/half-review.js:** `halfEligible` admits `M.hc`; a Head Coach board with 3 talk choices. The effect is a second-half mood term written into `M.nat[0]` (read live; build-first spot-checked `match.js:150`, `contact.js:57`, `passing.js:106`).
- **src/ui-menus.js** `showBreak` wiring. **src/ui-coach.js:** a full-time comments step on the result screen, the "Coaching bonus" line, and the close-season review with per-skill arrows.
- **src/coach.js:**
  - `hcTalk` and `hcComment` act through `hcFormStep` and a `hc.talk` mood carry.
  - Keep the total within the `HC.mood` ±0.04 band.
  - A news line within `HC_NEWS_LINES`.
- **src/coach-squad.js** `hcDevelop`: rate × (1 + 0.10 × sp/st + 0.05 × sw/st), applied before the `pot`/`hcCap` limits. Reset `sp`/`sw` with `st`. Save `dl[5]`.
- **Checks:**
  - Talks and comments: a scenario table showing every option can backfire, and repeated praise counts for half.
  - Mood stays within the cap.
  - G5: growth changes speed, not ceiling (final skills ≤ pot and hcCap).
  - Development gate over 4 years: Play ≥ Watch ≥ Instant, and Play minus Instant ≤ 3 rating points on the first seven.
  - `pressCredit` tallies feed `t`.

### Stage 4: match model behind Instant
- **New src/coach-model.js** (add to `src/manifest.json`):
  - phase-level, about 10 possessions a half;
  - contests (carry and tackle, breakdown, line break, handling error, kick and territory, set piece) as logistics on per-man `hcManAbility`;
  - the opposition spread from the nation row by `HC_PROFILE`;
  - stars via `hcStarsOf` and `teamStars`;
  - fatigue by Stamina;
  - per-man deeds and a match rating;
  - golden point in knockouts;
  - its own `hcRng`, never the global `rnd` or `Math.random`.
- **src/coach.js:** own Tests use the model; other fixtures stay on `simMatch`. `hcFormSimmed` retired in favour of `hcFormPlayed` on model deeds. `hcPom` from deeds. `hcResolveLive` finishes with the model.
- **Checks:** new `tools/coach-model.mjs`:
  - equal sides 50 ± 1.5% wins, 2-4% draws, 5.0-5.5 tries;
  - a 0.5-pip gap at 61 ± 2% (in line with `simMatch`, measured);
  - stamina and stars change the win rate in the right direction;
  - a timed run, target under 2 ms a match (assumed, measure it);
  - G9: a 12-year all-Instant run for six nations over 50 seeds, finishing place within ±0.5 of rating rank, and the blend within ±0.25 pip of the row.

### Stage 5: Watch
- **New src/ui-coach-watch.js** and `s-coach-watch` in index.html and styles.css: a whole-pitch canvas with dots, top strip, battle bars, ticker, and a Tactics sheet (no overlays covering the pitch at 568x320).
- **coach-model.js** emits an event stream: positions per phase, momentum (display only, a decaying sum of events), per-unit battle counts.
- **Speeds:** Normal, x2, x4, Key Moments, Finish Now. Finish Now continues the same stream.
- **Levers:** a lever log saved in `hc.live` and replayed on resume. Plans map to the `CPU_PLANS` names (opposition.js:3-9) but are implemented in the model.
- **Crowd:** drive `bedBuild`/`bedSwell` (sound.js:514-575) from the model's excitement. This reuse is assumed; check it on device.
- **Checks:** new `tools/coach-watch.mjs`:
  - G1: Watch with no input equals Instant, and Finish Now from any minute equals watching on.
  - G3: a perfect-information lever bot gains at most +1 win point over 20k equal-side matches; a random-lever bot sits between −2 and +0.5.
  - G4: each plan against Balanced is within ±0.5.
  - The lever cap holds at +0.04.
  - lang-screens watch shots at 568x320 and 667x375; §9 wording.

### Stage 6: Under-20s and depth
- **src/coach-squad.js:** `hcAcademy` becomes `hcYouthIntake` (ages 17-18, potential 60-120, ×1.5 growth); `hcPromote`; the fallback academy fill if the pool falls below 21.
- **src/coach.js:** `hcYearEnd` handles the youth list, promotion choices, the aged-21 rule and the `rt` warning roll; Skip Ahead stops.
- **Model subs** from the bench of five in Watch: reblend, names and stars.
- **Checks:**
  - youth wording through §9 (no fee, wage, transfer, contract, sponsor or price);
  - `tools/coach-names.mjs` pool depth for the extra names;
  - an 8-year skip with youth on;
  - pool and youth limits.

### Stage 7: moving rivals (only with the owner's say-so)
- **What changes:** rival rating drift in `src/coach.js`, with `realSide` still skipping `t.hc`.
- **Checks:** re-pin the "every nation's rating the same after four years" rule in `tools/coach.mjs` and `tools/CHECKS.md:72`; update G9.

### Save migration
- **Structure stays the same.** One key, `tryline.v1`, field `coach`. No version field: keep the tolerant rebuild in `cleanCoach` (coach.js:508-553) and `hcManClean` (:479-491), with defaults for every new field.
- **New job fields:**
  - `layer` ('play'|'watch'|'instant', default 'play');
  - `live` (null or object, as above, plus the lever log);
  - `talk` (−1..1, default 0);
  - `skip` (last choice and the stops toggles);
  - `youth` ([], at most 8, man shape plus `yr`);
  - a mode letter on new history entries.
- **New fields on each man:**
  - `sp` and `sw` (starts this year under Play and Watch, default 0);
  - `dl[5]` (last year's change, default zeros; hide the line while zero);
  - `t[4]` (tries, tackles, goals, player of the match, default zeros);
  - `rt` (retiring next close season, default false).
- **Defaults and caps:** fixture seeds are derived, so nothing is saved for them. Caps are unchanged (history 40, trophies 60, pool 40), plus youth 8.
- **Downgrade.** It is inferred that an older build drops the unknown fields; verify against `cleanCoach` before TestFlight. Youth and tallies would be lost, and a lost `live` behaves like today's quit.
- **Other copies.** `tryline.p.<id>` and `nativeMirror` carry the same object. Skip Ahead saves once a year to limit mirror writes.
- **Checks:** update the key-for-key comparison in `tools/coach.mjs` §4 each stage. Add a v1-save fixture that loads with no loss.

### Standing constraints
- **House rules for the iPhone app:**
  - no professional club, competition or sponsor names;
  - no flags or crests (kit colours only);
  - "Under-20s" is a generic age-grade name;
  - no commercial game's names, screens or look.
- **Text:**
  - every screen fits 667x375 in all five languages, and new Head Coach screens also at 568x320;
  - every new phrase is translated;
  - no em dashes in phrases (§9).
- **Engine:** reads Head Coach only behind `M.hc`. The Easy edge stays human-only (`edgeOn`).
- **Open unknowns to measure:**
  - phone speed for the model and Skip Ahead;
  - win rate without the Easy edge in a Head Coach Test (use `tools/bot.mjs`);
  - whether the crowd sounds right driven by the model.

### Paths
- Read-only copy: /Users/gordon/Claude Files/games-coach-read/trylinerugby
- Breakdown check: /private/tmp/claude-501/s/071901183221/scratchpad/hc2/bd.mjs

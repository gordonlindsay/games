# iPhone release: build 5 and the real-device checks

The iPhone app is the standalone build (owner's direction, 13 December 2026): the web game with its own generated team ratings, no real results, league places, records or world rankings, and no request of its own over the internet. `npm run sync:ios` (in `app/`) stages it, checks it in `www/` and again in the Xcode project, and stops if either check fails. `npm run sync:ios:web` copies the web game unchanged, for comparison only; never archive that for the App Store.

The web version is unchanged: it keeps its results feed and bundled ratings.

## TestFlight: What to Test (build 5)

Paste into the build's What to Test field once the build is uploaded and processed. 4,000 characters at most.

<!-- copy:testflight.build5 -->
```text
Build 5: the standalone iPhone game.

Team ratings are now the game's own. Every club and nation has abilities set by the game, with no real results, league places, records or world rankings. Clubs keep their names, kits and leagues. Nations are listed A to Z.

No live data. The app makes no internet requests of its own and plays fully offline. Only buying or restoring the Full Game goes online, through the App Store.

Gameplay fixes since build 4: pass receivers stay in view, midfield support runs mirror the play, and passing and Team Spirit in Career are corrected.

Please try: a Quick Match in aeroplane mode, a Career season, the Championship, and buying then restoring the Full Game with a Sandbox account. Tell us if any team's rating looks wrong for its level.
```

## Real-device checklist

On a real iPhone with build 5 from TestFlight. Note the iPhone model and iOS version, and tick each line or write what happened.

### First launch
- [ ] Delete any earlier build first. Install build 5 and open it: the age group cards (Mini, Junior, Adult) appear, landscape, no status bar. (From the build with several players on one phone, 20 Dec 2026, Your Union comes first, then Your Name, then the age group cards.)
- [ ] Skip works on every setup step. Play a Quick Match from the setup starts a match at once.
- [ ] An earlier build's save: install build 4, play a match, then install build 5 over it. The save, club and profile are kept, and no result line or "Last Season" label appears anywhere.

### Offline play
- [ ] Aeroplane mode on, force-quit, reopen: the game loads, with sounds and the drawn players.
- [ ] Quick Match, a Skill Game, Career and Championship all play offline.

### Quick Match
- [ ] Easy, Normal and Hard each play a full match; the Pick Up label and the ruck box work as in build 4.
- [ ] Pick Your Team: Men, Women and Minis; the ratings and stars look sensible for each level (a Counties club below a National League club, a professional city side above both).
- [ ] Nations show A to Z, with no world ranking anywhere.

### Career and Championship (Full Game)
- [ ] Career: start at a club, play a season through, and check transfers and call-ups.
- [ ] Championship: five rounds, the table and bonus points.
- [ ] International: a championship of six, a world cup and a tour.

### Saved progress
- [ ] Mid-season, force-quit and reopen: the career and championship carry on where they were.
- [ ] Settings, made teams and Name Your Squad names survive a restart.

### Full Game purchase (Sandbox)
- [ ] Settings, App Store, Sandbox Account: sign in with a Sandbox tester (App Store Connect, Users and Access, Sandbox).
- [ ] Tap a locked mode: the Unlock card shows £1.99, and the grown-up check comes first.
- [ ] Buy: the purchase sheet names Full Game, and every lock opens.
- [ ] Cancel a purchase part way: nothing unlocks and nothing breaks.

### Restore
- [ ] Delete the app, reinstall from TestFlight, then Team and Settings, Game, Grown-Ups, Restore Purchases: the grown-up check, then the Full Game comes back.

### Grown-up controls
- [ ] The grown-up check stands in front of every purchase, Restore Purchases and the privacy and support links.
- [ ] Two wrong answers make it wait, and closing and reopening the app does not skip the wait.
- [ ] Choosing Mini hides Contact Games; Leave Minis? needs no grown-up check.

### Support and privacy links
- [ ] Both open in Safari, outside the app, after the grown-up check.
- [ ] The privacy page says the iPhone app sends nothing of its own over the internet (it changes when this work is merged and GitHub Pages publishes it).
- [ ] support@signcheck.ai is a mailbox someone reads.

### Network
- [ ] Optional, with a proxy such as Charles or the Mac's network log: from launch through a Quick Match the app makes no request at all.

## The regression suite and the standalone build (13 December 2026)

`node tools/check.mjs --full` on main's web game: 67 of 67 suites pass. With `GAME=` pointing at a staged copy:

| Build | Suites passed | Failing checks |
|---|---|---|
| Web (main, e6ea06d) | 67 of 67 | 0 |
| Standalone candidate | 42 of 67 | 281 |
| Feeds half only (`standalone({ data:false })`: results and rankings off, labels changed, web ratings kept) | 63 of 67 | 62 |
| Data half only (`standalone({ feeds:false })`: generated ratings, feeds still on) | 42 of 67 | 238 |

Every failing check of the candidate fails in one of the halves; none comes from the two together. One check fails in the data half alone (My Team's box at a place-only club reads "undefinedth Last Season") and passes in the candidate, because the feeds half takes that label away: the two halves ship together.

- **Feeds half, 4 suites (results-game, ratings, home, local):** each failing check tests a feature the standalone build turns off on purpose: the results feed and its Form, the ratings feed and its dated line, the Last Season place and record lines. Every match replay pin holds, tools/kids.mjs's included (295 of 295).
- **Data half, 25 suites:** about 90 seeded match replays (tools/kids.mjs's four among them) move because every side's abilities move; about 150 checks pin the web's own data (the researched club lines, each league's band and table order, the bundled rankings, the picker's ranking order); and a few balance checks.
- **Balance:** the casual adult's Quick Match results are the same within their margin (Easy 98% and 97%, Normal 73% and 76%, Hard 21% and 25%, web and standalone, 120 matches each).
- **Tag Chase:** the drill plays your own club's abilities. With Farnham at 2,2,2,2,2 (the standalone's), running straight at the carrier and hammering Pull Tag wins every Pull on Easy and 8 of 24 on Normal and Hard, and a casual adult wins 4.65 of 6 on Normal. The web build does the same with Farnham given those abilities, and the standalone build passes with Farnham's web abilities, so this is the drill's, not the standalone's: any low-rated club shows it on the web today.

tools/kids.mjs's four failures are replays of matches between real sides. They were not re-pinned: the same data change moves replay pins in 18 other suites, and pins of the standalone's data would need recording again after every gameplay change. Whether to keep the web suite as the gameplay gate and gate the standalone by `check-standalone.mjs` and an exact list of its expected differences, or to carry a second set of pins, is the owner's decision.

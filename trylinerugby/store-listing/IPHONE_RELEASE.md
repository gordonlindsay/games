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
- [ ] Delete any earlier build first. Install build 5 and open it: the age group cards (Mini, Junior, Adult) appear, landscape, no status bar.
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

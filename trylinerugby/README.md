# Try Line Rugby

Mobile rugby sevens. A 2.5D view from behind your player (Top, the old top-down view, is a setting away), one stick and four buttons,
and a five-round championship. Play as one of twelve nations (and on Men and Minis Tonga and Samoa), a side from eight national leagues, a club from any English county (every
club of England's National League 1 and 2, Regional 1, Regional 2 and Counties 1), or a team you make yourself, as men, women or minis. Professional sides go by their city, Scotland's club sides by their town, never by the club's name.

**Play:** https://gordonlindsay.github.io/games/trylinerugby/

## Home

**Five modes (2026-12-20).** The owner, of Quick Game, Play, Career, Manage and Train: "Maybe squashed so quick game along the bottom if so in a different colour". Five tiles across two rows truncated the words (Japanese at 667x375 cut each name to two characters), so the home's right column is **Play | Career** over **Manage | Train Skills**, with the **Quick Match** bar, full-width and yellow (the flood, `--flood`, its words 12.8:1), along their foot, and Settings a small gear in the corner beside Sound and Commentary. The Quick Match bar is first in the markup, so it takes the focus and is first in the Tab order. The Player | Head Coach chooser and Career's Player | Head Coach switch went: Career is the Player career only, as on main, and Head Coach is reached through Manage alone. The same day the owner named three of them again: "Quick match", "Train skills on the menu" and "Manage as in run a sports team". So the bar says **Quick Match** (Quick Game until 20 Dec 2026, the owner's call), the same key and words as the team screen it opens, in every language; the tile says **Train Skills** (Train until then; its own key, as Career's Train button keeps `Train##verb`), the step it opens still Skill Games; and Manage stays Manage, Italian's Dirigi now Gestisci and Japanese's 監督する now 監督モード (the owner allowed "'Boss mode' or similar if needed"), which s-coach-new's eyebrow shares.

The owner, 2026-11-16 (1.10): "remove the main play quick game yellow button and just have the 4 ... Match ... change to Game", and of My Team's buttons, "Put those within settings ... Maybe change settings to game settings and team management". His answers: **Team and Settings**, with two tabs inside, **Team | Game**; with no club, **Pick Your Club** in My Team's box. Before 1.10 (2026-11-11) the home had five boxes, a yellow Continue across the top, and Change | Add Your Team | Locker and the Trophy Cabinet's strip under My Team's box.

**The left column.** The wordmark on one line at the top, big (58px at 844x390), with Offline Ready, Install Game and Updating beside it where the browser offers them (never in the app). It keeps its size for each screen with Offline Ready beside it (which an installed game always shows), on two lines where it needs them, and with Updating in Offline Ready's place while an update goes in; only Install Game (the web, before it is installed) makes it a little smaller. Under it **My Team's box**, the rest of the column: My Team's club's shirt, its name and stars, its country's shirt and name beside the stars (under them where both do not fit), its league line (Regional 1 South Central, and under it 7th Last Season, from PR #14's figures; none for a club without them, never an invented one; a league too long for the column, the United Rugby Championship, on two lines rather than cut), the club's real result (Real results, below), and the games you have played as My Team (Played, Won, Drawn, Lost) over the last five results. **The box is one button** (1.10): a press, Enter or Space, or a controller's A opens Team and Settings on its **Team** tab; read out as My Team: Farnham, Change in Team and Settings. **With no club** (1.10: no default club, My Team below) the box is **My Team** and a yellow **Pick Your Club** under it, full width and 48px, and nothing else, and the box itself is not a button: Pick Your Club opens My Team's picker at the top of its Filter.

**Your player in the box.** With a profile look (Profile, below) and the rendered art in, the shirt's place holds your player standing in My Team's kit (`profileHomePic`, `artPreview`), on a small grass tile in the shirt's own tile, so any kit reads on it as the shirt does, cropped close to him (68 by 148 of the art's picture) and a little taller than the shirt (1.3 of its size), stepping down with the shirt at every `homeFit` level. Until the art is in, or with no look, the shirt as before; the art arriving redraws it (`profileArtIn`). The box holds everything at all five sizes with him in it (`tools/profile.mjs`).

**The right column: four tiles in two even rows of equal halves**, each a drawn picture beside a big Title Case word, centred in the tile from top to bottom, with a note's line under the word only while one is saved (so a tile with a note sits its word a little higher than one without): **Play | Career**, then **Manage | Train Skills**; under them the **Quick Match** bar, the one yellow mode, as wide as both; under that Sound | Commentary and the **Settings** gear (Team and Settings until 2026-12-20, which it still opens).

- **Quick Match**, the bar (2026-12-20; Play's Quick Match before, and Quick Game until 20 Dec 2026, the owner's call) opens the Quick Match team screen: My Team offered first in Your Team's list, never picked for you; with no club and no last pick, its Filter at the top. It is free.

- **Play** (Match before 1.10, Game until 2026-12-09, the owner: "Game should be "play"") has no note with nothing saved (it said **Quick Match** until 2026-12-20), and while a championship or a cup is saved, **Continue ·** and what a press picks up (Continue · Round 3 v Wimbledon, Continue · Semi-Final v Bath, Continue · Final Table). A note is one line (`homeNoteSet`, `homeNotesFit`): the full line first; where it is too wide, a pixel at a time down to 13px; then without Continue ·; then without the round (v Wimbledon), the opponent never the part cut; a county club too long even so (v Old Caterhamians at 568 wide) takes a second line rather than lose its end. It is read out whole with the tile's name (Play, Continue · Round 3 v Wimbledon). Play opens a step with two big boxes, **Competitions** | **Skills Duel** (the owner, 2026-12-09: "quick match, championship and skill duel should be in the sub menu"; Quick Match left it for the home's Quick Match bar on 2026-12-20), each name sized to its half; while a championship or a cup is saved, **Continue Championship** (Final Table, Final Result, as Competitions words it) across the top of that step, the focus on it, the two boxes under it, so picking it up is one press from the step Play opens (the plan's "Game opens its step with Continue Championship on top, as Competitions does today"). Competitions is a second step: while a championship or a cup is saved, **Continue Championship** (Final Table, Final Result) with its note and New Championship; otherwise **International | National | Local**, the team screen's tier names, and that tier's competitions as big buttons: International the nation's **Championship**, the **World Cup** and the **Home Nations Tour**; National each country's league, the European Cup's trophy on the four whose winner goes on to it; Local your county, **Other County** and **My League** (with an import), or with no club **Pick Your County**, the team screen with its Filter at the top of the County column. Back is **Back to Play**.
- **Career** (the Player career only, as on main) opens the career: New Player with none, its hub (or the screen between phases) with one. While a career is saved its note is always shown (1.10; before, only while Continue showed something else): Continue · Round 2 v Bath, Continue · Transfer Window, one line by the same rule as Play's (`homeCareerFix`).
- **Manage** (2026-12-20) is Head Coach: with a job its hub, with none the New screen (Men | Women, Pick Your Nation, Take the Job). While a job is saved its note reads Continue · and the next fixture, by Career's rule. Locked (past the job's free first Championship, `storeCoachFree`) it carries the lock and opens the Unlock card; its Unlock cards close **Back to Head Coach**.
- **Train Skills** (Train for a day, 2026-12-20, the owner's words then: "Train skills on the menu"; Skill Games until 2026-12-20; Skills Mini Games and Training Drills before that; the keys and saves are as they were) opens a step with PR #14's ten games in rows of four, How to Play among them, then **Contact Games (U9 and Up)** (hidden for the youngest) and **For Grown-Ups**, which opens its panel there with its own Back to Skill Games (the step's Back put away meanwhile). **Back to Skill Games** after a game (and on the pause card) comes back to this step, the game just played in focus. A drill's card reads Skill Games over its name; a career's drill reads Training. A game's card first asks **1 Player | 2 Players** (the owner, 2026-12-09: "skill games show the full skills menu and can prompt 1 or 2 player once an individual game is selected"): 1 Player is the game as ever, 2 Players a Skills Duel of that one game (Skill Games: Skills Duel).
- **Settings**, the gear (Team and Settings, a tile, from 1.10 to 2026-12-20; Settings before 1.10), named Settings for a screen reader and in its title, opens a step with two tabs, **Team | Game**, a segmented control of equal halves in the step's top bar beside Back to Menu, in place of the title. The gear opens it on **Game**; My Team's box on **Team**. Its dot (`homeSetNote`) shows while Move Up to Easy waits in Grown-Ups or a new medal waits in the Locker, read out with its name.
  - **Team**: one card of divider rows, each 48px: **My Team** (its shirt, name, and league with its place, this season's while a result is fresh; **Change**, which opens My Profile as Change in the box did; with no club, My Team and Change, to My Profile, whose My Team row reads Pick Your Club: My Profile is the way to the look, so it stays one press away with no club), **Add Your Team** (the Full Game's gate, `storeGate('import')`, and off in the app until `STORE_IMPORT`), **Locker** (its new-medal dot), and **Trophy Cabinet** once a season or a cup is finished or a Super Fan trophy is held, each kind won with its trophy in its metal and the count (1 Title · 1 Crown; the words go where the trophies need the room). The Locker, the Trophy Cabinet, My Profile and My Team's picker come back here (`goHome` on their buttons: `homeStepOf`, `homeTabOf`), each with **Back to Settings** (Back to Team until 2026-12-26), as does the Unlock card from that tab (from the Game tab it is Back to Menu, as Settings' was; from the setup's Difficulty, **Back to Difficulty**).
  - **Game**: the rows as build 12 and main's Farnham review merged them: Difficulty across, then Half Length | **Union** (two thirds and one third), then Sound | **Commentary** | Match Help in thirds, each label over its control, with **Grown-Ups** a fourth quarter after Match Help where the store is live. **Age Group** (the profile's answer, changed on My Profile: Profile, below), and Camera stay in the page but are hidden on this tab. The game's version is at its foot (`GAME_VERSION`, src/data.js): since 26 Dec 2026 it goes up by one with every change that goes live, so whoever is testing can say which copy they have, and `node tools/version.mjs` holds a pull request to it. Its rows fit at every landscape height from 320 up, at any width, with no scroll inside the step: under 375 tall (844x340, and Safari on the 852x393 and 874x402 phones) the rows close up and each segment stands at the 44px floor with its edge drawn inside it, and at 336 tall and under (667x320, 568x320, and Safari on an 812x375 phone) each label sits 1px over its own row and 4px under the one before.

**A step** takes the home's place, both columns, with **Back to Menu** (Competitions: **Back to Play**) and its title (Team and Settings: its tabs) along the top; Offline Ready, Install Game and Updating move to the step's top right. Escape, and a controller's B, are Back; Back from the Team tab lands on My Team's box. Two Player has left the home on every device since 2026-11-09; the mode, its screens and `tools/twoplayer.mjs` are kept, and `openJoin` is its way in. Its phone-first replacement is the **Skills Duel** (2026-12-09), in Play and on each Skill Games card: two players taking turns on one phone, no controllers (Skill Games: Skills Duel).

Every paid entry keeps its lock and its Unlock card (`storeHas`, `storeGate`, `storeMark`): Competitions and each competition, Continue Championship, the Career tile past a career's free first season (`storeSeasonFree`), Manage past a job's free first Championship (`storeCoachFree`; with no job a new one is free), Hard, Add Your Team (the Full Game's, once `STORE_IMPORT` is true), and in Quick Match every side outside the free tier's (All Teams, below). The Quick Match bar, Play, Train Skills, the Skills Duel, Settings, the Locker and Change are free; a championship saved on the free tier keeps Play's note, and Continue Championship carries the lock. On the web while `STORE_WEB_TIER` is `'full'` nothing shows a lock.

**The games played as My Team** (`formMatch`, `formOf`, `cleanForm` in `src/persistence.js`; the save's own `form` field). At full time in a match you play as My Team's club, in any mode (Quick Match, Championship, a cup, a career, any level and category: Farnham Women is Farnham's), the result is counted for the club; as My Team's country, for the country. Never AI v AI, the demo, a drill, a tool's match or Two Player (the record is one player's against the game), and nothing random is drawn for it. Each side that has been My Team keeps its own record (`'c:'` and a club's code or key, `'m:'` and a made team's, `'n:'` and a nation's code: won, drawn, lost and the last five, oldest first), twelve sides at most, the one played as last first, so changing My Team and back finds the old record. The box shows the club's; the country's is read out with it. **Your last game** (the owner, 2026-12-17): the latest game's score and opponent are saved with the record (`sc`, `vs`; kept only where the score agrees with the last result, so an old save simply has none) and shown in the box's middle band, between the league line and the four figures: Last Game, then "Won 24-17 v Guildfordians", the outcome a coloured word. A long opponent steps the line down, then Last Game gives way. On the web, where a club's real result is fresh, that result has the band instead (`myLast`, `src/ui-menus.js`).

**A Super Fan of My Team's club** (the owner, 2026-11-09: "a team themed UI / menu page"; 2026-11-11: the My Team box is where it shows strongest). With a Super Fan unlock in the app for the club that is My Team's (with no club picked, the Super Fan's club is My Team's: a purchase is a club choice), **My Team's box** takes the club's colours: its ground the kit, darkened toward the night only where neither chalk nor the night's ink would read on it at 4.5:1, every word on it in whichever of the two reads better, and its edge the trim where the trim shows on the dark (`storeTheme`). On the box's top edge, a **tab** of the tier's marks: the **Super Fan** badge with a plain shield in the kit colours, or the club's crest only where `FAN_CLUBS` has one and the club has agreed, and the Super Fan trophy's rosette once held. The tiles keep their own ground. **A touch of the club's third colour** (the owner, 2026-12-17: "black, white with a bit of yellow"): the side's own `third`, else one given on its `FAN_CLUBS` entry where its shirt has none, fills the Super Fan tab and writes Last Game (where it reads at 4.5:1). Farnham's is its crest yellow, `#f9e606`, on `FAN_CLUBS` so its hoops in a match stay black and white.

**Keyboard and controllers.** The focus, and a controller's first press, land on the Quick Match bar (Quick Game until 20 Dec 2026, the owner's call; Play until 2026-12-20; a step's: its first button; Competitions': Continue Championship or the tier's first competition; the Team tab: Change). The arrow keys move between the modes as a controller's ring does (`homeNavTo`, then `navNearest`): Down from Play to Manage, Right to Career and Train Skills, Down from Manage or Train Skills to the Quick Match bar, Down from the bar to Sound (Right on to Commentary and the gear), Up from that row to the bar and Up from the bar back to the tile Down came from (else Manage), nothing past the edges; Left from the first column to My Team's box (or its Pick Your Club), and Right from it back to the tile Left came from; Up and Down from the box go nowhere. On a step Down from Back lands on its first row, and Up from that row goes back to Back; on Team and Settings Up from the first row goes to the tab on show, Down from either tab into the tab on show's rows, and along the top Left and Right go Back, Team, Game; the Game tab's rows a row at a time to the button nearest across, Left and Right staying in their row; the Team tab's one control a row. Tab reaches My Team's box, every mode and the gear; on the Team tab, Back, the tab on show (the other by the arrows) and every row.

**Fit.** At 844x390, 667x375, Safari's 844x340 and 667x320, and 568x320 the page never scrolls, in every state: a phone or a computer, the web or the app, Install, Offline Ready and Updating showing or not, a Trophy Cabinet or not, nothing under way, a championship, a cup, a career or a championship and a career, the free tier's locks or not, a Super Fan's box (its shield or a club's crest) or not, on the tiles, on every step and on each of Team and Settings' tabs. Every target is 44px or more (the gear 52 by 44 at least), the Team tab's rows 48px. My Team's box holds everything it shows: where it cannot (Install and Updating, the smaller phones) `homeFit` steps it down a level at a time (`data-fit`: the league line to the league alone, then the shirt, the name, the figures and the results smaller, then smaller again, then the league line goes, then the country, and last the stars); a long club name steps down to 16px at the least, and a long opponent in the real result line to 13px. The freed height (no Continue, no buttons, no strip) is the box's.

The screens are `renderHome`, `homeOpen`, `homeBack`, `homeTabPick`, `homeGame`, `myHome`, `homeCabinet`, `homeFit`, `homeNotesFit`, `homeNavTo` and `champHome` in `src/ui-menus.js`, `renderCareerHome` in `src/ui-career.js`, Add Your Team `importHome` in `src/import.js`, the Super Fan's box `storeRender` and `storeThemeHome` in `src/ui-store.js`; the styles are the `home` block of `styles.css` and its `1.10` block. `node tools/home.mjs` and `node tools/links.mjs` check them (below).

## My Team

Your club and your country, picked once on the team screen (`openTeams('my')`, from My Team's Change on My Profile, itself Change on Team and Settings' Team tab, or Pick Your Club in the home's box with no club; one side, The team screen below; a new player's first launch picks the club on the setup's Club step, Profile below): any club the ladder offers (a national league's, Local's, a team you made or imported, a side of My League), then a country from the category's twelve. **Pick Bath** keeps the club and moves the side on to the country; **Pick Wales** keeps the country; each is marked My Team, and **Done** (while the side shown is already My Team's) or Back goes back to My Profile (home, where it was opened any other way). They are kept as `settings.myClub` (the club's key: a built-in club's code, a made or imported team's key, a My League side's) and `settings.myNat` (a nation's code), each checked as a save loads; a club no longer there (deleted, its league removed) is no club again. Unset it is the Super Fan's club if there is one (a purchase is a club choice, as a team link is), else **no club at all** (1.10, the owner, 2026-11-16: "Don't start with Farnham unless directed to it via a specific team sign-up link ... Start generically with the ability to search from the top of the hierarchy. That way players will see that there's lots of different clubs"), and England (`myClubTeam`, `myNatTeam`). A save from before 1.10 keeps Farnham for no club picked: `settings.myClubLegacy` is set once as such a save loads (a save with no `myClubLegacy` field is one from before it; every save since writes it), so nobody's existing game changes under them. An older copy of the game writing over a 1.10 save (a second tab still on 1.9.3) drops the field, as it drops anything it does not know, and that save then reads as one from before 1.10. `DEFAULT_TEAM` (Farnham) stays only as a fixture: the drills' side, 2 Players' placeholder and that legacy.

**No club** (`myClubTeam()` null): the home's box is My Team and Pick Your Club; Quick Match's Your Team, with no last pick, opens its Filter at the top with nothing set; Championship offers no side of yours (the competition's first on show, nothing picked or marked); Competitions' Local tier offers **Pick Your County** in place of your county and Other County; Career's New Player shows My Team in a plain kit with **Pick Your Club** (the club picker at the top of its Filter), and Start Career asks for a club first; My Profile's My Team row reads My Team with **Pick Your Club**; the look stands in a plain kit (`MY_PLAIN`, the shirt's own fallback colours); the Team tab's row is My Team, Change still to My Profile.

- **Quick Match and 2 Players pick nothing for you** (the owner: "Have a default selection club team but don't force that selection on a quick game. Just have it there as an option alongside others for player one"). The team screen opens Your Team (Player 1's side) on My Team's club, first in its group and marked My Team (its country marked on its National group): offered, never set, never started. Player 2's side and the Opponent's are as they always were. A team made, or a club imported, while Player 1 picks is the one he plays as, as before.
- **Championship picks it for you, to change there.** The competition's primary is Play as Bath (the club, in a league that has it, or a team you made in any league) or Play as England (the country, on International and in the World Cup); any other card starts it instead. A league without My Team's club picks nothing. The Home Nations Tour is the Home Nations, as ever.
- **A new Career** starts at My Team's club, on its list; Change Club changes it.
- **Its stars and last season** (PR #14's Your Team info): the home's box shows the club's stars and its league line (Home, above); last season's won, lost, scored and conceded (`myRecordLine`) has given way there to the games you have played as My Team. On My Team's screen the club and the country each show their stars beside their names, as every card does.
- **Add Your Team**, once a club is saved, offers **Make This My Team | Not Now** (from the home's button or the team screen's card alike). It asks nothing when the club is My Team already.
- The Super Fan's club still comes first where `storeFirst` put it: Championship's team lists and Career's clubs.

## Team Links

A club's own sign-up link (1.10, the owner, 2026-11-16: "Don't start with Farnham unless directed to it via a specific team sign-up link, for example, a QR code or a custom URL"; his answer, **Web Link Now**). For a club: the game's address with `#club=` and the club's code or name, e.g. **https://gordonlindsay.github.io/games/trylinerugby/#club=farnham** (or `#club=FAR`). A QR code is that address made into one with any QR generator.

- **The club** (`linkFind`): its code in any case (FAR, far), its name as a slug (farnham, old-wimbledonians: lower case, every run of other characters a hyphen, so `#club=Old%20Alleynians` finds Old Alleynians; a county club's full name too, where no club has it as its name: `#club=melbourne` is Melbourne, and Melbourne Derbys is `#club=melbourne-derbys` or `#club=MEB`), or a Super Fan club's key (`FAN_CLUBS`). An unknown club, a nation, an empty or overlong one is ignored. A hash, never a query: the service worker sends a query to the network, and serves a navigation's page from its cache whatever its fragment (`sw.js` ignores a navigation's fragment), so a link works offline once the game has been installed or opened.
- **Read once** as the game starts (`linkBoot`, after the setup may have opened), then taken off the address (`history.replaceState`), so a reload or a bookmark never asks again. A link opened in a tab where the game is already open (the address's hash changes, the page stays) is read the same way; one that comes during a match or over another card is asked as the home comes back (`linkWait`).
- **A first launch**: the setup's Club opens on that club's card, as Farnham's did before 1.10, with **Pick Farnham**; nothing is picked until it is pressed, and Skip leaves no club.
- **After the setup**, a link to a club that is not My Team's asks once: **Make Farnham My Team?**, **Change | Keep**, in the game's confirm card (as Leave Minis?: the rest of the screen inert, the focus on Keep, a double tap that opened it never going on to Change, Escape and a controller's B as Keep). Change makes it My Team's club (the country as it was). A link to My Team's own club asks nothing; with no club yet it asks the same with **Make This My Team | Not Now**, as there is nothing to keep.
- **Web only, for now**: an installed home-screen copy keeps its own storage, so a link opened in the browser sets up the browser's game, not the installed one; the iPhone app cannot take a link until it has URL types or associated domains, which come with the App Store launch.

`linkFind`, `linkRead`, `linkBoot`, `linkAsk` in `src/ui-menus.js`; `node tools/links.mjs` checks them, a link opened offline through the real service worker included.

## Real results

The owner, 15 Nov 2026: "My club should show the most recent first team result for the club / league status. Key results from the week should be shared to provide a temporary performance boost".

**Real results.** Each week a job reads the clubs' public results pages and publishes one file, `results.json`, beside `ratings.json` on the game's own site (its contract is `docs/results-schema.md`). Every player sees the same results and the same boosts, and the last good copy keeps working offline. With no file the game is exactly as it was: no result, no Form, every match the same.

- **My Team's box** shows the club's latest first team result in place of the last five games: "Won 38-34 v Old Alleynians", the outcome a coloured word (Won yellow, Lost coral, Drew silver), then the date ("Sat 14 Nov") with this week's Form beside it. The league line is this season's from the file ("Regional 1 South Central" over "5th · 16 Pts"), and a small Your Games label, under a hairline, sits beside Played, Won, Drawn and Lost on one line (the owner, 15 Nov 2026: "Squeeze the Games Row"), which stay the games you have played in the game. Home or Away and the Form's last day are in the result's title and read out. My Country's title and read-out carry its last Test. Each part goes by its own age (the owner, 26 Dec 2026, of a place three weeks old: "They are not accurate nor current"; `realUntil`, `src/results.js`). The place and points stand until a week after the club's next game, 30 days from the day its league was read at the most (`read` in the file); where no next game is known, or it had already gone by, ten days from then. The result stays while the place does, never past 30 days after the match or a week after a next game that nothing newer came in for: then the place shows with your own Last Game in the result's band, Your Games still over your own. The league a club is in this season stands to the end of June, here and on the team picker's card (146 of the 460 clubs have moved): with no place to show, a club still in last season's league has last season's place, one that has moved the league alone. A club with no entry, a team you made and a My League side show the box exactly as before.
- **A busy box.** With a Trophy Cabinet, or on a short screen, the box steps down (the shirt, the name, the result and the figures smaller, then every line set tight, then the country, then the stars) and never drops Your Games or the place: the league stays whole over "5th · 16 Pts", on two lines where a long one needs them (Counties 1 Midlands West (South)), never cut short and never joined to the place (the owner, 15 Nov 2026). The Trophy Cabinet strip is slimmer, at its 44px floor with no padding over it and a notch smaller type, and sits closer under the box. On the week of 14 Nov every one of the 366 clubs with a result fits at the five sizes: the plain home at level 0 everywhere, and with a Trophy Cabinet at level 4 at the most (44 clubs with a two-line league at 667x320 and 568x320), the country and the stars kept (`tools/results-game.mjs`'s census).
- **Form.** A win is +1, a win by 15 or more or over a side placed higher before the match +1.5, a loss -1, a draw 0 (the owner, 15 Nov 2026, softening the first +2: "Soften to +1.5"). It runs from the day after the match to the day before the side's next fixture, 7 days at most, by the UK date, and ends on its own last day even offline. It moves ability points (one point added where the side is strongest, or taken where it is weakest, each ability held to 1 to 5; +1.5 is a whole point there and a real half point on the ability `abilitiesFor` would give its next point to, the strongest still below 5, which the match plays as a half: the engine reads abilities as given) on a copy of the side made at kick-off, so it works in Quick Match, 2 Players, a Championship (a saved one's next match too), the cups and a career, and nothing saved is ever changed. The demo, the drills and the Skill Games never have it.
- **Where it shows.** A Form +1.5, Form +1 or Form −1 chip on the side's team card (after My Team), with the point gained in yellow or lost in coral on its bars and the real change by the ability's name (+1.5 shows as +1 on one ability and +0.5 on the next, half a pip on its bar); and under each side's name in the Championship's next fixture. Where a card with star traits would not fit a short screen, the chip goes compact, then to the start of the league line, so the screen never scrolls (that second step approved by the owner on 15 Nov 2026: "Keep It"). A long opponent's name steps the result line down before its end goes. The cup hub and the career's next match play it but show no chip yet.
- **What stays.** The card's overall, its stars and its star traits are the side as it is, so they never move week to week, and Stronger Side reads the sides as they are too: for one week a card can call a side Stronger while the match plays the other one up.
- **Who.** A built-in club's own side (Premiership, Championship, National 1 and 2, Regional 1 and 2, Counties 1) and the nations, men's and women's each from their own Tests. Never a club's Women or Minis side, a Minis nation, a team you made, a My League side or a Legend.
- **Balance (measured 15 Nov 2026, the boosted side's wins, a draw counted half).** The same matches with and without a file, seeded, two-minute halves: AI v AI on Normal (n=1200, six club pairings, ends swapped), the tools' bot as the player on Easy, Normal and Hard (n=400; the boosted side is the player's unless the column says otherwise), the casual profile on Easy (n=600) and the bot on Hard with nations (England v Scotland, Ireland v France, Italy v Wales, n=400). The first figures were at +2; the owner's +1.5 came after.

  | Setup | No file | +2 v -1 (first build) | +1.5 v -1 | +1 v -1 | +1.5 v 0 | +1 v 0 | -1 v 0 | 0 v +1.5 | -1 v +1.5 |
  | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
  | AI v AI, Normal | 47.9% | 68.4% | 63.1% | 57.2% | 60.3% | 55.5% | 45.5% | | |
  | Bot, Easy (margin) | +40.9 | +54.9 | +52.0 | +47.9 | +52.2 | +47.0 | +39.3 | +32.1 | +30.9 |
  | Bot, Normal | 98.3% | 99.5% | 99.5% | 98.8% | 99.5% | 99.5% | 96.1% | 84.6% | 83.9% |
  | Bot, Hard | 52.5% | 87.4% | 81.4% | 76.0% | 80.3% | 74.8% | 49.4% | 27.4% | 22.9% |
  | Casual, Easy | 95.4% | 99.8% | 99.8% | | 98.1% | 97.2% | 92.8% | 85.9% | |
  | Nations, Hard | 45.4% | 81.8% | 74.3% | | 69.0% | 65.3% | 38.6% | | 20.8% |

  So +1.5 sits between +1 and the first +2 everywhere: the Hard even match goes from 52.5% to 81.4% at +1.5 v -1 (87.4% at +2 v -1, 76.0% at +1 v -1), and its half point on the side's next ability is worth about 5 of those points (80.3% against 74.8% with no -1 opposite). -1 alone costs little (49.4% on Hard, 45.5% AI v AI), since its point comes off the weakest ability, as built. Scripts and results: the balance runs of 15 Nov (`run.mjs`, `worker.mjs`, `analyse.mjs`, outside the repository).
- **Kids.** No boost at the Kids level and none for Minis, for anyone: Kids sets its own difficulty for the child. The result itself still shows on the home.
- **The clock.** The window is checked against the device's clock (the UK date at that moment), so a device with its clock set back keeps an old boost. Acceptable for an offline game.
- **Permission.** Pitchero's terms forbid copying its pages without written permission; the owner has switched this on accepting that risk, as with the ratings feed below.

## Profile

The owner, 2026-11-11: "Profile setup for a new user? Allows them to create the avatar, gender (male/female/na), club and set age group (mini, junior, adult)". His answers: Junior is **Easy, by Gender**; Not Say is **Mixed by Default**; the avatar shows in **the My Team box, Career's New Player and Your Player in Matches**; and **New Players Only** get the setup. `src/profile.js`; `node tools/profile.mjs` checks it.

**No gender question** (the owner, 2026-12-17: "when the player sets their character, they set the sex then, and it's done then, rather than upfront upon registration ... depending on how the player sets their character, that then sets the sex of the opposition teams"). The setup's Gender step, and the Gender rows on My Profile and in Settings, are gone. **Your Look's Body row, Male | Female, is the one place the sex is set**, in the setup and from Change Look alike, and it sets the teams: Men or Women, yours and the opposition, in Quick Match, Championship and the cups, and where Career's New Player starts (a career then keeps its own Men | Women). **Before a player is made** there is no gender: the game plays Men, its own default, or Minis for a Mini, and Men | Women | Minis on the team screen changes it. Not Say is no longer offered; a save that holds it keeps it, and plays as it did, until Male or Female is pressed.

**First match.** After the age question, on Difficulty, **Play a Quick Match** starts a free club game against the computer at the difficulty marked, on what has been answered so far (a player who has come back from further on keeps the club and the player made there). The fixture leaves My Team open. Choose **Pick Your Club** from Home afterwards, or continue with setup before playing.

**The setup, on a first launch and for a player just added.** With no save in storage at all (`profileFirst`, set by `load`), or for a player just made with Add Player (Players on one phone, below), as the game starts and over the home, one step a screen. Since 20 Dec 2026 it opens on **Your Union** (every union as a button, its shirt from `unionKit` and its own name in its own language, no crest or flag, Settings' Union card's line under the title; a union in the game's language goes on at once, one in another language loads the page again in it and goes on at Your Name, the setup so far kept in this tab's `sessionStorage` under `tryline.setup` and nowhere else) and **Your Name** (one box, First Name or Nickname, Kept on This Phone in the iPhone app and Kept on This Device on the web (since 20 Dec 2026, the owner: "Say Kept on This Phone"; the save goes into the phone's own backup, so never Only), twelve characters kept as Career's First Name is, and the same name check, a name it refuses staying on the step with Let's try a different name. in place of the line under the box; Skip leaves it blank, and the player is Player 1, Player 2 and so on), then **Age Group** (**Mini** Up to 11 | **Junior** 12 to 17 | **Adult** 18 and Over, the Mini band ending at `MIXED_THROUGH`, the oldest mixed age group, so the two never part), **Difficulty** (1.10, the owner: "Difficulty level needs setting at the start too"; his answer, **Build With Hard**: four cards in equal quarters, **Kids | Easy | Normal | Hard**, one to four chalk balls piled on one ground, the pitch's `--rule-hi`, so no level reads as an age group's card; the age group's level arrives marked and focused, Mini Kids, Junior Easy, Adult or none Normal, `profileSuggest`; Skip keeps it, and changing the age group clears a level picked; Hard carries the game's lock on the free tier and opens the Unlock card; a Mini picking anything but Kids is asked Leave Minis? at the tap, Keep Minis leaving the step as it was), **Club** (the team screen in its one-side mode, `pickMode` `'setup'`: My Team's ladder, the Northern and Southern Hemispheres, every country's groups, My Clubs with Create Team and Add Your Team, Favourites; clubs only, the country coming with the club) and **Your Look** (New Player's builder, `lookFor` `'setup'`: a **Body** row, Male | Female, then build, skin, hair colour and hair style on the club's kit; it opens on Male with Short hair, and Female brings a Long Bob until a hair style is picked). Each step has **Back** at the top left (none on the first, which has nothing before it: its slot is kept empty so the title stands where it does on every step) and **Skip** at the top right, the step's name as the title with where the setup is over it, a short bar a step (read out as 1 of 4; a picture rather than "Step 1 of 4", the game's rule that a child reads a game, not a lesson: `tools/training.mjs`); Age Group is three big cards, each a picture on its own colour (a player at each age group's height), a big word and its ages, a card picked moving on; Club opens (1.10) on its **Filter at the top**, held in the step under its Back, dots, title and Skip: Search Clubs across the full width, then **Area** (Northern Hemisphere and Southern Hemisphere with counts of their clubs, My Clubs) | **Country** | **League** | **Clubs**, nothing chosen and Country and League empty, **Clubs listed A to Z from the start** and narrowing with each choice, at most `FL_CAP` drawn with "200 of 555 Clubs" under them; one tap on a club picks it and moves on (the keys, a controller and a finger as the Filter's; its Escape and B the step's Back, to Difficulty; Up from its top row to Back or Skip for a controller); a team link's club (Team Links, below) opens on its card instead, its primary **Pick Farnham**, as does a club picked and come back to; Your Look ends with **Done**, and its Skip, which ends with no look, is there only until a pick is made: from the first pick it goes, so a look a child has begun is never thrown away by the button beside the title (`profileLookBegun`). Nothing is set until the end, so a step skipped keeps what it would have set as it was, and Skip on every step leaves today's defaults (Normal, Men, no club and England; the task named Easy as today's default, but a new game has started on Normal since the Kids level: Kids, below). The end saves, so the setup never comes back; a reload before then shows it again. (Until 2026-11-11's review the first step had **Not Now** in Back's place, which ended the setup for good beside a Skip that looked the same; Skip four times does what it did.) No birthday and nothing personal beyond that optional first name or nickname is asked or typed; the setup is six steps (1 of 6), and for a player just added the first step's Back slot reads **Cancel**, which removes that player and puts back the one who added them. Left for the home part-way, a first launch keeps nothing (the language the save had is put back), while a player just added is a player from there, with what they set so far.

Never for an existing save (any save at all, one that cannot be read included), never where storage refuses (nothing could be kept, so it would come back every launch), never the demo, a tool (the stand-in page has no body; Playwright sets `navigator.webdriver`: `profileAuto`) or a hot reload with its data, and never the app's copy of a save put back (`nativeBoot` writes it to storage before the game starts; one that comes back late arrives through `goHome`, which ends a setup under way with nothing set).

**What each answer sets** (`profileCat`, `profileLevel`, `profileSet`), when it is given:

| Age group | Level (Difficulty row) | Male | Female | Not Say (old saves) | No player made |
|---|---|---|---|---|---|
| Mini | Kids (Kids on, Easy under it, as the Kids button does) | Minis | Minis | Minis | Minis |
| Junior | Easy, Kids off | Men | Women | Men | Men |
| Adult | Normal, Kids off | Men | Women | Men | Men |
| None | as it was | Men | Women | Men | as it was |

An answer left blank keeps the side as it is rather than the table's Men (`profileCat`'s third argument, `settings.cat`): with no gender, Junior and Adult keep Men or Women and move only Minis (to Men); with no age group, a side on Minis stays on Minis whatever the gender (they are mixed, so a gender alone never brings Contact Games back). A first launch starts on Men, so the setup plays the table as it stands; the difference is on My Profile, where a player who picked Women and then gives only an age group stays on Women. A first player made there starts on the side being played (Female on Women), so making one moves nobody.

**The Skill Games by age group** (the owner, 2026-11-14: "Remove the contact mini games for mini players. Same for scrums until adult"; asked which scrums: "Driving Game Only", so matches are unchanged). The age group decides which of the Contact Games a player sees, at every level and on every side, as well as setting the level and the side once:

| Age group | Contact Games |
|---|---|
| Mini | None: Tackling, Driving and Ball Back gone, Tag Chase and the tag forms (Defend a Breakaway's Pull Tag, Create a Gap's tag) as the youngest play |
| Junior | Tackling and Ball Back; no Driving |
| Adult, or none | All three |

The Kids level and Minis still hide all three whatever the age group, so the age group only ever adds to them. Changed in Settings or on My Profile, it shows on Skill Games at once. The rule and every way in are in Skill Games (Age and safety); `node tools/profile.mjs` section 5b checks them.

Not Say is mixed wherever the game is (Minis, through `MIXED_THROUGH`), otherwise Men. **Club**: My Team's club (`settings.myClub`), and My Team's country from the club's where the ladder knows it (its group's country, else its list's: `pickHome`; Bath England, Dublin Ireland, Edinburgh Scotland, Ayr Scotland, Cape Town South Africa), else as it was (a team you made, My League's sides). **Gender**: Career's New Player starts on Men or Women by it (Female Women, Male Men, none or an old Not Say following the category: Women only where it is Women, Minis playing Men), on the profile's look (`profileCareerCat`, `profileCareerLook`). **Nothing locks**: the Difficulty row and My Team change as ever afterwards, and changing them never rewrites the age group or the gender. Men | Women | Minis is the profile's once it decides the category, changed with Change Look (below); with an answer missing it changes on the team screen as ever.

**My Profile** (Change on Team and Settings' Team tab, for every player, the setup seen or not; 1.10, Change in My Team's box before). **Back to Settings** (Back to Team until 2026-12-26, a tab the game no longer names; Back to Menu before 1.10) and its title along the top; your player on the left on grass, in My Team's kit (his shirt while the art loads, or with no look), with **Change Look** under him (**Make Your Look** with none); on the right **Age Group** (Mini | Junior | Adult, each with its ages) and **My Team** (its shirt, the club and the country) with **Change**, My Team's picker, its old job, one press on, coming back here (its Back reads **Back to Profile** when it was opened from here). The home's Change is read out as **Change My Profile** with the club and country (Change My Profile: Farnham, England), since that is where it goes; My Profile's own Change is **Change My Team**. An age group pressed is set at once, as Settings' rows are, with what it sets above (the one already chosen, pressed again, sets nothing); there is no grown-up check here (the Kids section), and a Mini leaving Mini is asked **Leave Minis?** first, as on the Difficulty row, where Keep Minis sets nothing. Change Look opens Your Look (`lookFor` `'profile'`) with **Back to Profile**, each pick kept at once. Its Body row sets the gender, and so the category, never the level (`profileLookPicked`, `profileGender`); any other pick leaves the gender as it was, but for a first player made with no gender given, who is the one on the screen.

**In Settings** (the owner, 2026-11-11: "once gender / age section chosen, have them in settings to change - don't include on the team selection page the filter for age"; the mock-up he approved). Under Difficulty, **Age Group** (Mini | Junior | Adult), Title Case names alone as the other rows have, none pressed where the profile has no answer; the matchday menus' styles hide the row, so My Profile is where it is changed today. **Gender** was beside it until 2026-12-17. A tap does what My Profile's does, through the same functions (`profileSeg` builds both screens' rows; a press is `profileAge`): the table above, the level for an age group (Mini the Kids level, Junior Easy, Adult Normal) and the category; no grown-up check, and a Mini leaving Mini is asked **Leave Minis?** first, where Keep Minis changes nothing; the answer already chosen, pressed again, sets nothing. The Difficulty row moves at once, and Difficulty changed afterwards never rewrites the profile. My Profile and Settings read the one profile, so each shows what the other set. No new save field: the save's `profile` and `settings.cat`, checked as ever.

**On the team screen** (`profileDecides`, `pickCatFixed`). Once the profile decides the category (a Mini; or a Junior or an Adult who has made a player, an old Not Say playing Men) **Men | Women | Minis is hidden** in Quick Match, Championship (the cups among it) and My Team, and the screen opens in the profile's category (`openTeams`: `settings.cat` from `profileCat`); the search icon and the Filter are as they were, the icon at the top bar's right end, and Up from a side's head, which reached the switch, reaches the icon. With an answer missing (no player made, the age group skipped, a save from before the profile) the switch stays and the category picked on it is kept, until both are given. **2 Players keeps the switch** (two people share the device and the profile is one of them's; the owner: leave Two Player for now), and its category is never overwritten. Career and the setup hide it as ever (New Player has its own Men | Women; the setup's Club plays its answers). A side remembered in a category the profile no longer plays falls back as a category changed always has: a club is in every category, so Bath picked on Women is Bath on Men, set; Canada, Women only, is gone from Men, so Your Team opens on My Team's club, not set.

With the switch gone, **My Team lists every country**, the two the category has not got among them (Canada and the USA on Men or Minis, Argentina and Japan on Women): My Team's country is where you are from, whatever the category plays, and the switch was the only way to reach them. A country the category has not got is offered nowhere else, as ever (Quick Match on Men has no Canada). The category is named where a side is: **Play as England Minis**, **Pick Farnham Women**, and the Home Nations Tour's **Tour New Zealand Women** (Men has no word, as its sides have none).

Two consequences the owner may want to change (2026-11-11 review): **Not Say decides** (it plays Men, as the brief set: "Not Say Men"), so a Not Say Junior or Adult (old saves only, since 2026-12-17) has no switch and reaches women's sides only by choosing Female on Your Look; and an Adult who wants one Minis match now picks Mini (the Kids level with it), and coming back to Adult asks Leave Minis? (Change) and lands on Normal, so a Hard player picks Hard again. 2 Players keeps its switch for playing another category without touching the profile.

**Your Player in Matches.** In every match you play against the computer, Quick Match, a championship match and a cup match (the European Cup, the World Cup, the Home Nations Tour), one man of your side wears your look: **the fly-half, No. 5**, at the heart of the play (`profileYou`, `PROFILE_NUM`; traits.js names the sevens shirts). `startMatch` sets `M.you` once the match is made, and `lookOf` (`src/looks.js`) reads it for that man. His skin, hair colour, hair style and build are yours, his height his shirt's as every man's is; **his body is the side's**: male on a men's side, female on a women's side, whatever the look says, and your own on the mixed Minis. A career keeps its own player (its side brings his squad entry, and `lookOf` reads `M.you` only outside a career). Never AI v AI, the demo, Two Player (left as it is for now), a drill or a tool's match, none of which comes through `startMatch` with a human side against the computer. It is drawing data only: it draws no random number and moves nothing in a match, so the same seeded match with a profile and without gives the same score, statistics, steps and random draws (`tools/profile.mjs` section 0). He shows in the behind views (Low, Mid, High: Mid is the default) and the art; Top and the close-ups draw every man in the default look, as they do the career player.

**The save** (`src/persistence.js`, `cleanProfile`): its own `profile` field, `{ age:'mini'|'junior'|'adult'|null, gender:'male'|'female'|'na'|null, look:{ g, skin, hair, style, b }|null, name? }` (the name since 20 Dec 2026, a string of at most twelve characters, left out when blank), written only once something is set, so a save from before it is as it was and loads with none. Each answer is one the game knows or null; the look is checked as the career's is (`careerLook`: clamped, a build the nearest of the three), its body the gender's (Male 0, Female 1, Not Say or none its own); anything else in the field is dropped.

**Fit and input.** At 844x390, 667x375, Safari's 844x340 and 667x320, and 568x320 every step, My Profile, Settings with its Age Group (the web, and the app with Grown-Ups) and the home after never scroll, every target 44px or more, Title Case labels, no arrow glyph. Your Look stands in two columns at every size since 2026-12-19 (three before, and it scrolled at 568x320 before that), the picture with Body and Build on the left, Hair Style | Hair Colour | Skin and their grid on the right (More hair, under Career). The keyboard: the arrow keys from the start (the screen itself takes the focus, so nothing looks chosen for a finger), Enter picks, Escape is Back on every step (on the Club too, where the team screen has no Escape of its own for one player: a keydown in `src/profile.js` presses its Back, never past the Filter, which takes Escape first), Tab in order; the Club opened from the keyboard puts the focus on the card, so the arrows step the clubs and Enter picks; a controller's ring reaches every button (`profileNav`: the nearest that way, else the nearest on that side, so Up from the middle card reaches Back or Skip), and B is Back. In Settings Tab goes Difficulty, then Age Group, then the rest, and the arrows and the ring go a row at a time (Home: Keyboard and controllers). Reduced motion changes nothing: nothing here moves.

**Privacy.** Kept on the device (and, on an iPhone, in the phone's own backup with everything else, as PRIVACY.md says), in the save (`tryline.v1`, and each other player's under `tryline.p.<id>`), like everything else: the name, the age group, the gender, the look and My Team's club. Nothing leaves the device. My Profile's **Name** row changes the name, with Kept on This Phone under it in the app and Kept on This Device on the web (`profileKept`, by `nativeOn`); Career's New Player starts its First Name from it. PRIVACY.md (and privacy.html), the App Store notes and For Grown-Ups say so. **For the owner (App Review):** a Kids-category app asking an age group may draw a question (it asks no gender since 2026-12-17), though nothing is collected (Apple's "collected" means sent off the device, so the label stays Data Not Collected). The age group is three self-declared bands used only to pick the level and the side, not a birthday or age assurance. Mini turns on the Kids level and Minis, which hide Contact Games. Leaving them asks no grown-up check (the owner, 2026-11-14: "remove the calculation for anybody - the game isn't violent so i am ok with switching back"); a Mini is asked Leave Minis? first, with Change | Keep Minis. Mini also hides Contact Games at any level and on any side, and Junior hides Driving (the owner, 2026-11-14); Adult only sets the level and the side. Every step can be skipped (Skip on every step). It is worth a line in the review notes, and worth checking against Apple's age-assurance guidance on the day (the Declared Age Range API) before submitting. No store setting is changed here.

## Players on one phone

The owner, 20 Dec 2026: "Separate branch needed for player setup with new game or new profile on existing saves. This allows selecting minis, gender, appearance, difficulty etc". He chose **several players** on one phone (a parent and a child, say), each with their own age group, difficulty, look, club, career, championships, cups, Locker and records, and set the setup's steps as today's four with "Player name, Language and union" added. `src/players.js` keeps the saves, `src/ui-players.js` draws the screens; `node tools/players.mjs` checks both.

- **A phone with one player is as it was.** No index, no badge, no picker, its storage byte for byte. Nothing changes until a second player is added.
- **Add Player** is on Settings' Team tab, under My Team, beside the player's own badge and name. It runs the setup above for the new player, Cancel on its first step putting back the player who added them. Six players at most, as two rows of the picker fit at 568x320; with no room on the device it says Not Enough Space on This Device and adds nobody.
- **Who's Playing?** opens at a cold launch on a phone with two players or more (never after the game's own reloads): a card a player with their badge (a coloured initial), name, age group and Playing Now on the one playing, and Add Player while there is room. A long name is made smaller until it fits whole, never cut and never on two lines (the owner, 20 Dec 2026: "Shrink names to fit"; it was cut from 10 letters at 568x320): `careerFit`'s steps down to 12px, and a name still too wide there (twelve wide letters, or twelve Japanese kana) takes a column away, three across and then two, on three rows at most (two in Manage Players). On Safari's bars and the smallest phone, where the pictures give way, the name has the card's whole width on its top line and the badge sits under it beside the age group. The home shows the playing player's badge beside the gear from two players up; it opens the picker, read out as Switch Player: and the name.
- **Remove** is a grown-up's: Manage Players asks the grown-up check first, then puts a Remove under every card but the player playing now. **Remove {0}?** says the player's career, Head Coach, championships, cups, Locker and records go from this device and that it cannot be undone, with Keep focused and Escape as Keep.
- **What is the phone's, not a player's:** Sound, Commentary, the camera, the two Two Player rows, the last Skills Duel, the purchases (one family, one set of unlocks) and the grown-up check's rest. Everything else is the player's, the union (language, units and advice) included.

**How it is kept** (the comment at the top of `src/players.js` has the detail). `tryline.v1` stays the playing player's save in today's shape, so the app's copy and every tool keep working on it. The first Add Player keeps the save exactly as it was under `tryline.v1.before-players`, read back before anything else is written, and never overwritten; it goes only with the player it was made from, when a grown-up removes them, so a removed player's game is gone from the device as the Remove card says. From then on `tryline.players` is the index, `tryline.v1` carries `who`, and each other player's save is parked under `tryline.p.<id>`. A change of player happens in storage, a key a write and each read back, and then the page loads again, so nothing is ever put back over a live game; a launch settles any change cut short from `tryline.v1`'s own `who`. The app's copy holds every key (`src/native.js`).

## Arcade: On Fire, Big Hit, Golden Try

Matches you play are arcade; AI v AI, the demo, practice and the balance tools are not, so their numbers are unchanged.

- **On Fire.** A Big Hit or a turnover won is worth a point, a try two; three unanswered lights the side for 12 seconds (on Easy, your side against the CPU: two good moments, a Line Break one of them, for 15 seconds; Easy, below): 6% quicker and half the handling errors, an orange glow and trail, and a banner. Any good moment by the other side, a broken tackle included, resets the run, and conceding a try puts the fire out. The meter beside each team code on the scorebug fills towards it. Both sides can catch fire; about two a match at the middle length. Its banner waits for the banner of the moment that lit it (Turnover, Intercepted, a Big Hit, a Try) and follows it once that one has had its time, instead of replacing it (Possession calls, 2026-11-13); lit by a Line Break it shows at once, with Line Break over it.
- **Big Hit.** Your dominant tackle now takes the full banner, a 180ms freeze and a harder shake, and spills the ball 12 points more often (21% of the time at average hands, where any Big Hit spills it 9%). Taking one shakes the screen too, and that is all: the CPU's Big Hit on yours spills it no more than a Big Hit in any other match (until 2026-11-11 it did, against this line: `KNOCK.hit`, Catching and knock-ons). In Two Player both sides are yours.
- **Golden Try.** Quick Match and Two Player level at full time go to sudden-death extra time, half a half long. Any score wins it; a try needs no conversion. Still level at its hooter, the draw stands. A championship keeps its draws; a cup's knockout or Test has the Golden Try too, and is never left level (Silverware).

Tuning lives in `ARCADE` in `src/arcade.js`; `node tools/arcade.mjs` checks it.

## Stamina

Stamina is the fifth ability, after Kicking: a fifth pip row on every team card and a fifth row in Create Team. Like the arcade, it only acts in matches you play. AI v AI, the demo, practice and the balance tools are unchanged: `node tools/stamina.mjs` plays seeded runs at different Stamina and compares them step for step, and the same kind of runs matched the build before Stamina exactly when it went in.

- **Sprint.** The meter lasts 10% longer for each point of Stamina above 3 and 10% shorter for each below. A full meter held without the ball: 1.6s at Stamina 1, 2.0s at 3 (as before), 2.4s at 5. The CPU side's meter follows its own Stamina.
- **On Fire.** Burns by the same measure: 9.6s at Stamina 1, 12s at 3, 14.4s at 5.
- **Fade.** Each side's Power falls in a straight line through each half and is back at half time; Golden Try extra time starts fresh. Lost by the hooter: 2.0 at Stamina 1, 1.55 at 2, 1.1 at 3, 0.65 at 4, 0.2 at 5. Top speed fades the same way, a little: 5% by the hooter at Stamina 1, 2.5% at 3, none at 5 (`staminaPace`, read by `maxSpeed`). Every engine read of Power goes through `powerOf`: the tackle, the Big Hit and the Fend, the ruck turnover, your scrum push, the CPU's push and the scrum played for you, and the Get Past and Tackle duel windows. Where Power meets Power (the tackle, the ruck, the scrums) two sides of the same Stamina fade together, so only a difference between them counts. The Fend needs a point of Power edge to the nearest point, so the fade moves it only once the two sides are half a point apart. The Get Past and Tackle windows set Power against Pace, so by the hooter a tired defender is a little easier to get past and a tired tackler a little less sure, whatever the other side's Stamina.
- **Ratings.** Nations: England 4, France 5, Ireland 5, Italy 4 (3 until the XV ratings), Scotland 4, Wales 4 (and, since the twelve, New Zealand 5, South Africa 5, Australia 4, Argentina 4, Fiji 4, Japan 4); clubs 2 to 4. Create Team now has 12 points on top of 1 in each of the five (17 in all, still the strongest club's total). A team made before Stamina keeps every point and comes back with Stamina 3; a championship side saved without it, or any team without it, reads as 3, and a team without it that spends over the budget keeps its 3 and loses points from the other four. The overall badge is the five abilities (5 to 25) on 40 to 99: South Africa and New Zealand 96, France and Ireland 93, England 90 (84 until the XV ratings), a team you make 75 at most. Stronger Side still compares the other four abilities, 3 points apart, so it marks the same sides it did before Stamina. The championship's running order, weakest first, counts all five as the badge does, so a side with more Stamina can come later than it did: at the ratings of the time, Toulouse drawn with Bordeaux, La Rochelle, Toulon, Nanterre and Paris met La Rochelle last, not first.
- **Worth its point.** The first cut (one point of Power lost at Stamina 1, no pace fade) left Stamina a poor buy: a made team that dumped it to 1 for the other four beat a balanced one by 6.8 points a match in CPU v CPU arcade runs. The owner chose a stronger fade over a separate Stamina budget. Measured now (80 seeded matches each, 2-minute halves): Stamina 5 against 1 on otherwise identical teams is worth +4.0 a match (was +1.4); 5,5,5,1,1 against 5,5,3,1,3 is level (-0.7, se 0.65); 4,4,3,3,3 beats 4,4,4,4,1 by +2.4; 5,5,5,1,1 against 4,3,3,2,5 is +3.2 (was +6.8), the rest being Pace and Power.
- The championship's simulated fixtures (`simMatch`) ignore Stamina, as they ignore the rest of the open game.

Tuning lives in `STAMINA` in `src/stamina.js`.

## Teams: International, National, Local

The lists are **International | National | Local**: International the category's twelve; National each country's league (**England | England 2 | France | United Rugby Championship | Scotland | South Africa | Australia | New Zealand | Japan**); Local **Surrey**, then every other English county A to Z (1.7: Local by county, below), and **My League** once a league is imported (England 2 and Counties are PR #14's lists, 2026-11-09; Counties is kept for the saves, its sides now Surrey's). They are what a championship, a career and the home's Championship are built from, and their names are the home's and Career's (`TEAM_TIERS`, `TEAM_LISTS` and `TEAM_CATS` in `src/data.js`). The team screen shows them as one ladder (below).

### The team screen (2026-11-11)

The owner: "Rebuild the team select screen ... as a side-by-side picker in the style of EA FC's kick-off screen". **Your Team** on the left, the **Opponent** on the right, a big **V** between them; Championship, Career, My Team and the cups show one side, centred. Each side shows one team at a time: its shirt (in its design and third colour since 1.8: Kits, below) with its overall's badge, its name, its stars, five bars (Pace, Power, Handling, Kicking, Stamina), the league it plays in (its own league line, else its group and country: Clubs · Japan, National · England), its star traits, and **Stronger Side** (the Opponent, as ever) or **My Team** (where it is offered or picked). Over it: who the side is (Your Team, Opponent; Player 1, Player 2; My Club, Your Club, Your Nation, Host), where it is on the ladder (**Northern Hemisphere · England** where a card has the screen to itself; where two sides share it, Northern Hemi, or the area left off where the line would not fit on one line: below; North · England · Local before 1.7, when the group's button came to name the county) and its group as a button that opens **the Filter** for that side (below), and **Favourite**. In the top bar, before **Men | Women | Minis**, a search icon opens the Filter for the side being set; once the profile decides the category the switch is gone and the icon stands at the bar's right end (Profile: On the team screen). Under it: **Previous | Next** in equal halves, the count between them (**3 of 10**). At the bottom, one primary over **Back**; on a phone held sideways (440 tall or less) **Back | the primary** share the row in equal halves, Back first for Tab too, since a row each does not fit at 320 tall (measured: 28px over at 667x320 even with the smallest shirt; the owner's call whether to keep the halves). The context line breaks only between its parts and never starts or ends a line with its dot. 2 Players has one title, **Pick Teams**: the sides say whose is whose, in each player's colour.

- **The ladder** (his answer, the same day: "Looks Right", and "ONE LADDER (like EA FC)"). Up and Down step through every group in order, the hemisphere and the country shown over it; Left and Right change the team within the group; a shoulder button, Page Up or Page Down, or a long press on Previous or Next jumps a whole country. Each wraps. The top of the ladder is **Northern Hemisphere | Southern Hemisphere | My Clubs | Favourites | Recent** (the areas' names, below), with **Men | Women | Minis** the switch over everything (where it shows: on 2 Players always, elsewhere only while the profile leaves the category open). The Northern and Southern Hemispheres are the category's nations in its own table's order (Japan in the Northern Hemisphere), each country's **National** group first (the nation, then the Legends unlocked so far, England 2003 after England), then its lists' groups, named for the competition every side in it shares (**Premiership**, **Championship**, **Top 14**, **URC**, **Currie Cup**), else **Provinces** (New Zealand) or **Clubs** (Australia, Japan), and England's **Local** last (**Surrey**, then **Counties**). The URC's sides go by country (Ireland's four, Scotland's two, Wales's four, Italy's two) and South Africa's by their own league (the URC's four, the Currie Cup's three). On Women the women's twelve, Canada and the USA National only, Japan its clubs only and Argentina not shown; the clubs are named for the category as they play (Farnham Women). Minis are the men's ladder. **My Clubs** is **Made Teams** (with **Create Team** while there is room) and **My League** (with **Add Your Team**), always there so both stay in reach, gated as ever; **Favourites** (the teams starred) and **Recent** (that side's own last three) show once they hold something. The ladder is a view (`pickLadder` in `src/ui-menus.js`, from `TEAM_LISTS`, `natList`, each side's league line and the small country maps `NATION_HEMI`, `LIST_HOME`, `URC_HOME` in `src/data.js`): the lists, their keys (`cel` included), every save, the European Cup, Championship and Career are as they were, and a side picked from a group plays its whole list (Dublin plays the URC).
- **The areas' names** (the owner, 2026-11-14: "Change Northern hemisphere / Southern hemisphere / My clubs. Shorten to 'hemi' if needed for mobile UI"). North, South and Mine are **Northern Hemisphere**, **Southern Hemisphere** and **My Clubs**; Favourites and Recent are as they were. The short form, **Northern Hemi** and **Southern Hemi**, is used where the full name does not fit, decided per place, not per screen, from measurements in Chromium at 844x390, 667x375, 844x340, 667x320 and 568x320 (`PICK_HEMI` and `PICK_HEMI_SHORT` in `src/ui-menus.js`; `tools/picker.mjs` pins each place at each size). **A card's context line**: Northern Hemi where two sides share the screen (Quick Match, 2 Players), as the full name would be cut on England's Championship even at 844x390, where the line has 118px for its 131; the full name where a card has the screen to itself (My Team, Career, Championship, the setup's Club), one line at every size there (329px and up). The area leads a card's line only where the whole line then fits on one line; where it would not, it is left off that card's line (`pickFit`, `.off`), which then reads **England**. Since 1.7 the line has no Local (the group's button names the county, two lines where it needs them), so it is the area and the country, **Northern Hemi · England** on the opening screen (Farnham v Old Alleynians) at every size but 568x320, where both cards read England. Measured at 1.7 over every group of Quick Match and 2 Players, men and women, up to three sides each (559 Quick Match lines and 556 2 Players lines a size, the 28 counties' long names and two-line buttons included), the hemisphere shows on: Quick Match 317 and 2 Players 306 at 844x390, 147 and 148 at 667x375, 379 and 368 at 844x340, 265 and 262 at 667x320, 43 and 48 at 568x320; a card with the screen to itself shows it on all 94. Wrapping would be a layout change: the side's name over a two-line line sits about 7px higher than its neighbour's. No card's line wraps at any of the five sizes and the two sides' names are level in all 564 pairs a size (`PICK_AREAS=1 node tools/picker.mjs` prints the counts). A screen reader hears the full name on every card, the area left off included: the short form's end and an area left off are drawn at no size, not removed. **The Filter's Area column**: the full name where the column holds Hemisphere on a line (137px wide, at 844), Northern Hemi where it does not (112px at 667, 100px at 568); either takes two lines in the row's 44px, as United Rugby Championship does in the League column beside it, and nothing there is one line. **A search match's path**: the full name at every size (Northern Hemisphere · France · Top 14), one line with room to spare. A Filter row is labelled with the full name for a screen reader, whatever it shows, and every place's text is the full name (the short form leaves its end out in CSS, `.hx`). Saves are untouched: a pick holds its group's key (`mine.made`, `nat.eng`), never an area's name, so a save from before the rename opens where it was. Search does not match an area's name, as it did not before: "north" finds Northampton and London North by their own names, "hemisphere" and "my clubs" nothing.
- **Setting a side.** A side is set by its card (a tap, Enter, a controller's A) or by the primary, which says what it will do: **Pick Farnham** (Your Team first, then the Opponent), then **Kick Off** once both are set. Moving a set side frees it. **Pick Opponent** never shows Your Team's side (2 Players may mirror, FA2, as ever) and, until the Opponent is moved, follows Your Team to its group with its league's rivals first: Old Alleynians for Farnham (61 v 61, both Regional 1 South Central; Wimbledon, 61 v 58, before 1.7), Effingham for Haslemere (Kingston before 1.7). In Quick Match and 2 Players Your Team opens on My Team's club, first in its group and marked My Team, offered and never set. From Favourites or Recent the Opponent follows Your Team's own group (Cardiff from Recent: Wales's URC, its rivals first). A team made on Create Team, or a club added on Add Your Team, is shown on the side that asked; made while picking Your Team it is the one played as, set, and the Opponent is next, as before, on a real side: a group left with only Create Team is passed over for My Team's (Surrey). A league added shows on My League; the side that a club came in on stays on it. On My Team, a team made there is the club (saved); a club imported there is offered as from anywhere else (**Make This My Team | Not Now**), My Team untouched until it is answered.
- **One side.** Championship: its competition's sides only (the Legends after the twelve on International, the Super Fan's club first, `storeFirst`), then Made Teams; My Team on show, and the primary **Play as Farnham** (Play as Farnham Women on Women) plays whichever side is shown. The World Cup (its twelve) and the Home Nations Tour (its three hosts, the one in turn first, **Tour Scotland**) are fixed lists: Left and Right only. Career's **Change Club** is the same screen with the clubs only (no nation, no Legend), Made Teams and My League, his club on show; **Pick Bath** takes it with its group's list as its league and goes back to New Player. **My Team** is the club, then the country: **Pick Bath** keeps the club and moves on to the country, **Pick Wales** keeps that, and **Done** goes home while the side shown is already My Team's.
- **Remembered** (`settings.pick`, `recent`, `fav`, each checked as a save loads, a key no longer there skipped; a save from before them opens as before). Kick Off keeps each side's pick (its team's key, its category and its group) and puts it first in that side's Recent (three a side). Quick Match reopens where each side was, in the category they were picked in (Championship may have moved Men | Women | Minis since), both set, so Kick Off is one press away; 2 Players reopens on them for each player to set again. A Legend is set again only while the Full Game is had: with a purchase taken back it is shown, locked, and its Pick (or Kick Off itself) opens the Unlock card, never the match. Favourites are twelve at most, newest first, the oldest dropped.
- **Input.** A finger: a swipe anywhere on a card, the bars included (left for the next team), down it for the next group and up it for the one before (the owner's "Swipe down for drill down": **Next Group Down**, the card coming in from above with the finger; a card takes its own vertical swipe only where the screen cannot scroll, so it never fights the page), a tap anywhere on it to set it, Previous and Next, a long press on either for a country, the group's button or the search icon for the Filter. **The phone's keyboard comes up only when the Filter's Search field is tapped** (the owner on 1.6, 2026-11-14, on his iPhone: "Take out the keyboard when selecting teams unless I press keyboard as it smothers the screen"): nothing on the team screen puts the focus in a text field by itself on a phone or a tablet (The Filter, below). The keyboard: the arrows act on the side the focus is in (the active side when nothing is focused), Page Up and Page Down a country, Tab between the sides and the buttons, Enter sets a side and moves the focus on (Your Team, the Opponent, Kick Off); a button switched off under the focus (Next on a group of one) hands it to the card. A controller: the first press lands on Your Team's card, and the d-pad there drives it (Left and Right a team, Up and Down a group), the shoulders a country (the left ones back), A sets the side and moves the ring on (left, then right, then Kick Off), B is Back. **X or Y lifts the ring off the card** onto that side's buttons (its group's button first); from there the ring moves as on every screen, passing over the cards, so Men | Women | Minis (Up from a side's head; with the switch gone, Up from a side's head is the search icon), the search icon, Favourite, Edit, the group's button (the Filter), Previous and Next, the primary and Back are all in reach, and X or Y again puts it back on the card. While a controller acted last, a small chip under the count of the side the ring is on says what X will do (`pickHint`, the owner's "Keep, Show a Hint"): **X: Buttons** on the card, **X: Team** off it; a key or a finger hides it, and 2 Players has none (left as it is for now). Left and Right along the bottom row go between Back and the primary. 2 Players: each seat drives its own side wherever the ring is, A sets it (then Kick Off once both are), B frees it (then Back), and Sprint, a pad's shoulder on the keyboard, jumps a country; a seat's X or Y lifts the ring onto his side's buttons for his d-pad and A, until his X or Y again (the keyboard halves have Tab and Enter). Nothing behind a card moves: with the Unlock card, Add Your Team or the Filter up, the arrows, Page keys and shoulders leave the sides alone.
- **The arrows** (1.8.1; the owner, 14 Nov 2026, on this screen: "Team selection should be a little more obvious - arrows to show how to select/filter? Otherwise great"). This is his exception, for the team screen only, to the rule of no arrow glyphs: shown mock-ups on the real game, he chose Option A on 15 Nov. The top bar's search icon is a **Filter** button, the magnifier and the word (named Filter Teams, or Filter Clubs where only clubs are listed); at 568 wide, where Men | Women | Minis shares the bar, the icon shows alone and Filter is still its name. Each side's group button reads **Surrey** with a down chevron after the name, as it opens a list. The card has a large chevron at its left edge and one at its right, either side of the shirt and name: a tap goes back or forward and a long press jumps a country, the same as Previous and Next. **Previous** and **Next** carry a chevron pointing the way each goes. Every chevron is an inline SVG drawn in its text's own colour (chalk on a button, chalk-dim on the card), never a character, and never read out; the card's are spans, so neither Tab nor a controller's ring stops on them, Previous and Next being the same steps for the keyboard, a controller and a screen reader. The fit, measured at the five sizes: the group's chevron takes its room from the button's padding (8px left, 4px right, a 3px gap, 9px wide; at 568 wide 6px, 3px and 3px), so the button is as wide as 1.8's and the card's line beside it keeps its hemisphere exactly as 1.8 drew it, every line of every state; `pickFit` leaves the chevron off (`.bare`, the button then exactly 1.8's) only where it would still cost that line, cut the group's name, push Your Team to two lines or the head past 44px, which happens only at 568x320 (Leicestershire, Championship, National and Clubs on some cards). The card's chevrons sit in an 18px gutter inside the card's edge (28px where the sides are unframed, 340 and 320 tall), each target 44px wide, running past the card's edge into the space round it, so they never cover the shirt, the name or the bars; at 568x320 they are hidden (a 44px target would need a gutter that made the screen scroll), Previous and Next keeping theirs, and so at any height 620 wide and under (a computer's small window, where with the sides framed the targets ran 4px off the screen and onto the other side's across the V). A swipe that starts on a chevron is the card's, as from anywhere on it. With the keyboard's focus or a controller's ring on the card its two chevrons step aside, since the ring would run through them; Previous and Next are the keyboard's and the controller's. On a team you made both sit in the bottom 44px of the row, and Edit sits just inside the right one's gutter, so no point is both Edit's and the chevron's. The card's own button keeps the row's full width between them, and the sides are clipped 16px out (the screen's padding), so a card sliding in never carries its chevrons, or the page, sideways. A locked Legend's name stops 26px short of the button's edge, clear of its padlock (it was 16px, which let a name fitted to its box run under the lock once the chevrons made New Zealand 1987 fit at 667). The cost is room beside the shirt: a league line wraps to two lines more often at 667 wide (men's Quick Match, 567 teams: 79 to 108 at 667x375, 24 to 68 at 667x320; none at 844, 68 as before at 568x320), never with a scroll, and the space round the card leaves no narrower gutter that keeps a 44px target on the screen and clear of the other side's.
- **The Filter** (the owner, 2026-11-11: "set up a search bar for club selection and show the hierarchy starting at the top", then "Filter pops up with nested team list and search. Have a search icon."; shown a mock-up on the real game, he chose the columns: "Nice that works"). A card over the screen for one side: along its top a **Search Teams** field (**Search Clubs** where the list is clubs only: Career's Change Club and the setup's Club) with the magnifier in it, and **Close**; under them the side's own ladder as columns with small Title Case headings, **Area** (Northern Hemisphere, Southern Hemisphere, My Clubs, Favourites, Recent, each with a count, only those the side's ladder has; Northern Hemi and Southern Hemi where the column is narrow), **Country** (that area's countries in ladder order, each with its count of leagues), **League** (that country's groups: National, Premiership, Championship, Surrey, Counties and so on, each with its count of teams) and the group's **Teams** under its own name (a small shirt, the name, its stars; My Team or Your Club where the card says it; a padlock where the card has one). **My Clubs** has no country: its League column is Made Teams and My League (Create Team and Add Your Team in their Teams). **Favourites** and **Recent** go straight to their Teams. **Championship** is a League column (its competition, then Made Teams) and the competition's Teams. The World Cup and the tour stay fixed lists: no Filter, no icon, no group button. It opens on the side's own path, each column scrolled to its mark (the floodlight's bar), the Teams column marking the side's team; a row of Area, Country or League fills the columns after it, each on its first (pressed again, it keeps them); a team is picked for the side exactly as a tap on its card picks it (`pickSet`: a Legend asks for the Full Game, Create Team and Add Your Team open their cards and gates), the Filter shuts and the focus moves on as from the card (the Opponent, then Kick Off). **Close** leaves the side as it was. It is built from the side's own ladder (`pickLadderOf`), never a second copy of its rules, so Pick Opponent never offers Your Team's side, Career has clubs only, Create Team shows only under four made teams, and storeFirst's order holds. **Search**: typing swaps the columns for one list of matches, each its shirt, name, where it lives (**Northern Hemisphere · France · Top 14**) and stars; team names, folded for case and accents (BÁTH finds Bath, a made Béziers is found by "bez"), and the names of countries and groups ("Premiership" lists both Premierships' clubs, England's then Scotland's), a group's competition by its full name too ("United Rugby Championship" finds the clubs of every group called URC); names that start with the text first, then a word that does, then those holding it, then the clubs of a matching country or group, ladder order within each; each team once, under its own group (Favourites and Recent only repeat it); **No Teams Found** (No Clubs Found) when nothing matches. Clearing the text brings the columns back as they were. **Input**: the keys walk it (Up and Down within a column, choosing as they go so the columns after follow; Left and Right between columns, onto each one's mark; Home and End; Enter opens a row, into the next column, or picks a team; Down or Enter from the field goes in, Up from a column's top back to it; a letter or a digit from anywhere goes to the field; Escape clears the text, then closes). One player, a letter or a digit typed on the team screen opens the Filter with it typed (Ctrl and Cmd shortcuts left alone; 2 Players' halves keep their keys). A controller's d-pad walks it the same way (its rows are ring targets), passing over the field to Close; A opens a row or picks a team; B closes, the ring back on the button that opened it. 2 Players: each seat's group button opens it for his side, and only that side's seat drives it (his d-pad, A and keys), as each seat drives only his own card; either seat's B closes it. **The phone's keyboard**, only for a tap on the field (the owner, 2026-11-14: "Take out the keyboard when selecting teams unless I press keyboard as it smothers the screen"): opened by a finger the field never takes the focus, and on a phone or a tablet (a coarse pointer, or one that cannot hover: an iPad's trackpad too) never unless a key opened it (Enter or Space on the icon or a group's button, a letter typed, which a tablet's keyboard can do); from the keyboard or a computer's mouse the field has the focus at once. The last pointerdown decides, never the click's own pointerType (`pickFilterHow`; `lastPress`, `touchFirst` and `fieldMayFocus` in `src/input-devices.js`): iOS gives a finger's tap a click whose pointerType is "mouse", which 1.6 read as a computer's mouse, so the field took the focus and the keyboard came up over the screen. A controller's A leaves the field be. **The phone's keyboard**: while the field is focused, the card takes the visual viewport the keyboard leaves (`pickFilterKb`), with no edge, padding, gap or headings round its rows, so the field and two whole matches fit in 132px, and at 128px (about what a landscape iPhone leaves with QuickType and the form bar) the second match's name, path and stars still show whole; 128 cannot hold the 44px field and two 44px rows (measured with a stand-in visualViewport at 844x390 and 667x375, scrolled too); the screen behind is never fitted again under it (`pickResize` waits for it to shut). A row of Area, Country or League chosen leaves its column as it is (only the columns after it are drawn again), so the row pressed keeps the focus, from a click, a tap or a screen reader's double tap, and a screen reader keeps its place. A gated team picked by the keys (a Legend without the Full Game, Create Team, Add Your Team) puts the focus on the side's card first, so the Unlock card or the grown-up check hands it back there, as from the card. **A double tap never goes through**: a tap that opens it, picks a team in it or closes it puts something else under the finger at once, so for 400ms a press near it is eaten whole, to its click (`FL_TAP`, on the document, so the screen that comes next is covered too); the second tap of a child's double tap never presses Kick Off, the Opponent's Next, Minis, the Unlock card, the hub's Play or Your Look, nor focuses a field (and brings up the phone's keyboard). A tap aimed elsewhere still counts, and a key's, a controller's or a screen reader's press is never held. It is a modal: everything else is inert while it is open, so Tab stays in it, one row a column taking Tab's stop; another screen shown shuts it. It fits 844x390, 667x375, 844x340, 667x320 and 568x320 with no page scroll (each column scrolls itself), every row and target 44px, no label cut (long names take two lines; at 568 wide the Teams column puts the stars under the name), and the icon fits the top bar beside the title at 568. The field's edge at rest is 3.7:1 on the card (`--rule-in`), the chalk ring once focused. It comes in by opacity and transform in 160ms, not at all with reduced motion. `pickFilter`, `filterRoot`, `filterCols`, `filterSearch`, `filterStep`, `pickFilterPick` and the keys in `src/ui-menus.js`; the d-pad's hook `pickFilterNav` from `navMove` (`src/input-devices.js`).
- **Fit and motion.** At 844x390, 667x375, Safari's 844x340 and 667x320, and 568x320 the screen never scrolls: both sides, the V, the primary and Back in view, every target 44px or more, Title Case labels and no arrow character (the chevrons are drawn, the owner's exception: The arrows, above). Where a long name or a Legend's six traits would make it scroll, or a long name would go under 16px, the shirt and the name step down together (`pickFit`, `data-fit` in `styles.css`), a name never under 13px (a sixteen-letter one ends in an ellipsis rather than run under Edit). Traits take two lines at most (one at the smallest), whole names only, the last ones dropped rather than one cut mid-word, read in full to a screen reader. As the very last step a league line that only repeats its group's name (Made Teams under Made Teams) goes. The overall's badge has its own room under the shirt, clear of the bars; a made team's name, stars, Stronger Side and league line keep clear of Edit in the card's corner. Below 760 wide Favourite is its star alone (its name read out): its word does not fit beside the context line and the group's button at 667 and 568 wide, the owner's call whether to move it. A move slides the card in from where the team came from (opacity and transform, 200ms; a swipe down brings the next group in from above, with the finger), none with reduced motion. `pickPanel`, `renderTeams`, `pickStep`, `pickGroupStep`, `pickCountry`, `pickSet`, `pickGo` and the input in `src/ui-menus.js`; the controller's hooks `pickNav`, `pickPress`, `pickBack`, `pickShoulder`, `pickLift` and `pickSkip` from `src/input-devices.js`; `node tools/picker.mjs` checks it (Development source and checks). It replaced Fold to One Line (2026-11-09), whose controls folded under one line over a grid of cards (Decided).
- **The United Rugby Championship** (the owner, 9 November: "rename the 'celtic and italy' league to the real name (it is generic enough to be OK IMO)"): the one list named for its competition, his exception to the rule that lists go by country or county and competitions get a neutral name (the European Cup; never the Lions). Its key is still `cel`, as the European Cup's draws, saves and `settings.pool` hold it; `CELTIC` in `src/data.js` is still its sides.
- **International** is twelve a category, each category's own top twelve from World Rugby's official tables in table order (`natList(cat)` in `src/data.js`): Men South Africa, New Zealand, Ireland, France, England, Scotland, Australia, Argentina, Fiji, Wales, Italy, Japan; Women England, New Zealand, Canada, France, Ireland, USA, Australia, Italy, Scotland, South Africa, Wales, Fiji; Minis the men's. `NATIONS` holds these fourteen, append only (the six first, as saved championships index into them, then NZL, RSA, AUS, ARG, FIJ, JPN, then Canada and the USA for the women's list), and after them Tonga and Samoa (below). Canada is CDN, since CAN is Canberra's; nation codes clash with no club's. Only England, Ireland, Scotland and Wales are home nations. A championship as a nation is the rest of its six, by who is in it (`natGroup`), as Career's international window draws them: the Six Nations for England, France, Ireland, Italy, Scotland and Wales on either list, so the Triple Crown is unchanged, and the other six for the rest (Men: New Zealand, South Africa, Australia, Argentina, Fiji, Japan; Women: New Zealand, Canada, USA, Australia, South Africa, Fiji). A team you made, on International, gets five of the category's twelve. The cards show the nation's name (England), as the club cards do; the sides are named for the category (England Women).
- **Tonga and Samoa** (the owner, 2026-12-18; build 12) are played beside each twelve, never inside it: rows with `more` (their hemisphere) after the fourteen in `NATIONS`, men's ratings only, so they are on Men and Minis and not on Women. `natList`, `NAT_MEN`, `NAT_WOMEN` and `SIX_NATIONS` are as they were, so no existing six, draw or pick moves; `natMore(cat)` is the two, `natPlays(cat)` the twelve then the two. On the ladder each is a National group last in the Southern Hemisphere (Tonga, then Samoa); International's Championship lists them after the twelve, before the Legends; the World Cup lists them after the twelve. Each plays its own six (`rivals` and itself in table order): the Pacific six, New Zealand, Australia, Fiji, Japan, Tonga and Samoa; no nation of the twelve has either in its six, and a team you made still draws five of the twelve. In a World Cup either takes the twelfth place, Japan's, as any side not on the list does (`cupNew`; on the iPhone, whose men's list is A to Z, Wales's). Tonga is TGA and Samoa SAM (World Rugby's codes; WSM is Weston-super-Mare's). Both are rated 18 (78: Pace 4, Power 5, Handling 4, Kicking 2, Stamina 3), level with Fiji and Japan, so every nation stays above every club; World Rugby's men's table has Tonga 17th and Samoa lower (`RATINGS_BUNDLED`), so this is the game's floor, not their points. Kits: Tonga crimson `#b5121b` with white trim and a white change kit (the owner's shade: the 2026 shirt samples `#ce0a0c` on its plain panels and `#b90a0a` across its pattern; not Wales's and Japan's `#c8102e`, and either meeting Tonga changes), Samoa royal blue `#3a5bc9` with white trim and a white change kit trimmed `#2c47ae`, from its 2026 shirt; both pass `tools/kits.mjs`. Store copy still says twelve national sides (`store-listing/LISTING.md`), the owner's to change. `NAT_MORE` in `src/data.js` is the switch: `NAT_MORE='{"on":false}'` (`tools/harness.mjs`) takes both out as the game loads, their unions with them, and is build 12's fourteen nations exactly; `NAT_MORE='{"drop":["SAM"]}'` is Tonga alone (its six then takes Argentina, the lowest of the other six, for Samoa).
- **National** leagues, every side by its city or region, never the club's registered name or nickname (the owner's trademark rule; Quins in Local is the deliberate exception): England 10 (Bath, Bristol, Exeter, Gloucester, Leicester, Newcastle, Northampton, Sale, London North, London West), France 14 as before, the United Rugby Championship 12 (Dublin, Limerick, Belfast, Galway, Edinburgh, Glasgow, Cardiff, Swansea, Llanelli, Newport, Treviso, Parma), South Africa 7 as before, Australia 6 as before (Adelaide is still invented: Melbourne left Super Rugby in 2024 and no sixth professional side exists), New Zealand 6 (Auckland, Hamilton, Wellington, Christchurch, Dunedin, Taranaki), Japan 7 (Tokyo, Saitama, Funabashi, Aichi, Kobe, Shizuoka, Yokohama). Kits follow the real clubs'; ratings come from last season's tables (below), no league side above a team you can make (17). Codes are unique across every list, the nations and the career's counties. Every list offers at least six sides, since a championship is your side and five from the list on screen.
- **Scotland** is the Scottish Premiership, the top amateur club league, as it was in 2025-26 (Scottish Rugby's table): Ayr, Currie, Goldenacre (Heriot's), Myreside (Watsonians), Kelso, Giffnock (GHA), Hawick, Melrose, Anniesland (Glasgow Hawks) and Selkirk. Each goes by its town, or in Edinburgh and Glasgow by its district or ground; Edinburgh and Glasgow themselves are the professional sides and stay in the United Rugby Championship, so no side is in two lists. Codes AYR CUR GOL MYR KEL GIF HAW MLR ANN SEL. Amateur sides rate below every professional side, and none above any England 2 side (the top five level with its foot, 61): the table's top five 12 (61), the bottom five 11 (58), a step under the 13 and 12 written in the list (the real order, below). Nothing from an old save lands on Scotland.
- **England 2 and Counties** (PR #14's lists, the owner's "main's tiers + PR #14's data"). **England 2**, under National after England, is England's second tier, the English Championship 2025-26 in its table's order (regular season): Ealing, Bedford, Coventry, Worcester, Chinnor, Hartpury, Cornwall, Doncaster, Nottingham, Ampthill, Caldy, Richmond, Cambridge. Thirteen of its fourteen: the side from London is left out, London being taken by the top flight's sides, and it was relegated. **Counties**, under Local after Surrey, is the foot of the game: Counties 3 Surrey's Effingham, then Counties 5 Surrey in its table's order, Wandsworth, Guildfordians, Egham, Merton, Mitcham, Feltham. Guildfordians is Surrey's own object, so it is one team with one code in both lists (`ALL_TEAMS` holds every side once). Codes EAL BED COV WOR CHN HPY CWL DON NOT AMP CAL RIC CAM and EFF WAN EGH MER MIT FEL, none another side's. Kits are PR #14's: no two sides on a list wear the same shirt, trim and pattern at a glance or share a table chip, and where a side's colours could not be sourced they are a free choice, flagged as PR #14 flagged them, beside each in `src/data.js`: Chinnor, Hartpury's hoops, Cornwall's trim, Doncaster, Nottingham's hoops, Ampthill's shade and hoops, Caldy's hoops, Egham and Mitcham. A saved My League side whose code one of them took is recoded as it loads (`cleanImportLeague`), and My Team, a career at it (its club and season) and a championship with it go with it in the same pass (`importRecode`), so an old career at Merton or Bedford Athletic stays on My League rather than being taken for Counties' Merton or England 2's Bedford. A career never takes a My League side for the built-in club with its code (`careerListOf`). Each has a championship, from the team screen and on the home (National's nine, Local's Surrey and Counties); neither leads to the European Cup.
- **Ratings follow the XV game** (the owner: "treat the hierarchy and approach as the 15s game, i.e. rankings based on international men's rugby at test level for the full rugby 15s"). The nations follow World Rugby's official tables (api.wr-rims-prod.pulselive.com, `rankings/mru` and `rankings/wru`, fetched 8 November 2026), five-ability sums by the points so the overall sits near them (23 is 93, 22 is 90, 21 is 87, 20 is 84, 19 is 81, 18 is 78), never below 18, so every nation is above every club (17, 75). **Men**, effective 3 November 2026: South Africa 93.09 and New Zealand 92.27 23; Ireland 88.08 and France 87.43 21; England 85.68, Scotland 84.78 and Australia 84.43 20; Argentina 82.24 19; Fiji 77.85, Wales 76.38, Italy 76.30 and Japan 76.23 18. Every men's overall is within two of its points. **Women**, effective 2 November 2026 (the owner: "womens rankings differ btw"): England 94.20 and New Zealand 93.18 23; Canada 91.68 22; France 85.00 21; Ireland 78.29, USA 77.50 and Australia 77.18 20; Italy 71.99 and Scotland 71.25 19; South Africa 70.76, Wales 70.12 and Fiji 66.65 18, by rank band on the men's scale, the bottom held at 18 above the clubs. Argentina and Japan (13th, 65.00) are not on the women's list. Each keeps its style on both: Fiji's pace, South Africa's power, Ireland's handling and kicking. The men's ratings are in `NATIONS`, the women's in `NAT_WOMEN`. **The clubs follow PR #14's last-season tables, in the real order** (2026-11-09, the owner, first: "use PR #14's last-season club tables (place, scored, conceded) to order and rate clubs inside main's club band (nations stay above every club; no Bordeaux-90 exception)"; then, choosing between that band and the order of the tiers: "Pro leagues on top, then England 2, then Counties and Local clubs by their tables (Farnham about 61 to 64)"). PR #14 rated each club from its place, scored and conceded (its `CLUB_RATED` at 05886e6, over 40 to 90). `CLUB_RATED` in `src/ratings.js` holds those ratings on the ladder below, and `abilitiesFor` turns each into abilities from the side's own flavour (the abilities written in its list), so a side keeps how it plays. **Top flights** (the Premiership, the Top 14, the URC for its own list and South Africa's four, Super Rugby Pacific for Australia, the Currie Cup's three): PR #14's own figure, 67 to 75, its 64 and 61 held up to 67 so every top-flight side is above England 2; only a national champion is 75 (Northampton, Toulouse, Dublin, the play-off winners: Glasgow, first in the URC table, is 72), and Bordeaux is 70, by its table (8th), not PR #14's 90. **England 2**: PR #14's own figures, 64 with a winning record and 61 without, under every top-flight side. **Scotland's Premiership** (no figures, in its table's order): 61 for the top five and 58 for the rest, a step under the 13 and 12 written in its list, so no Scottish amateur side is above an England 2 side. **Local and Counties**: PR #14's ladder a step up, so Farnham (Regional 1 South Central, 7th) is 61, the foot of the owner's 61 to 64, and nothing local is above any England 2 side: Farnham 61 and Wimbledon 58 (Regional 1); Ironsides 55 and Guildford 52 (Regional 2); Cobham and Weybridge 52, Old Ruts 49 (Counties 1); Kingston, Haslemere, Aldershot and Effingham 46 (Counties 3); Guildfordians and the rest of Counties 5 43. Quins (no figures) stays level with Farnham, as main had them. **Dunedin**, Super Rugby's 9th, is held to Sydney's 67 (8th) so the one table reads in order across Australia and New Zealand. The orders that follow: the Premiership Northampton, Bath, Exeter, Leicester, London North, Bristol (PR #14's figures put London North 5th; main had them the other way), Sale, Gloucester, London West, Newcastle; the URC Dublin, then Glasgow, Limerick, Cardiff, Galway, Belfast, Swansea and the rest. **Not on the table**, keeping the ratings written in their lists: the nations (the official tables, above), New Zealand and Japan (no figures: main's place-based ratings, 67 to 75). Within a league no side is rated under one it finished above, the champions apart. `CLUB_RATED=band` in the tools restores the table as it was in main's band (Farnham 75, England 2 67 and 64, Scotland and Quins as written), the proof behind every re-pin the real order moved; `CLUB_RATED=off` rates no club from its table, the proof behind the re-pins before it.
- **League lines.** A club with figures carries PR #14's `league, place, w, d, l, pf, pa` in its list, real figures from last season, by main's codes (PR #14's BAT, LON, HAR, NEW and PMA are main's Bath, London North, London West, Newcastle and Parma). They are read from the list and never saved (`cleanSide`, `cleanTeam`, a championship, a career, a saved league keep none). Quins, Melbourne, Adelaide, New Zealand, Japan, Scotland and the nations have none, and none is invented. My Team's club shows its line on the home (Home).
- **Stars beside the overall's badge** (PR #14's star display, `starsHtml`, as `ratedStars` in `src/ui-menus.js`: main's `teamStars` is the star traits'). Every team card shows its stars under its name, beside the badge on its shirt; so do the picked side's bar (Quick Match, 2 Players), My Team's screen (the club and the country), the home's My Team line, the career's club picker, its transfer offers (between the name and the league) and its call-up, and the Locker's Legends (beside the year, under the name). The one place they are left off is the Legends tab on a 667-wide phone: a tile there is 90px, too narrow for the year and 60px of stars, and the tab has no height for a line of them, so at 731px and under they are hidden (the team cards, where a Legend is picked, keep them). One scale for every side (`starsOfOverall`): 43 and 46 is 2 stars, 49 and 52 is 2.5, 55 and 58 is 3, 61 to 67 is 3.5, 70 and 72 is 4, 75 to 87 is 4.5, 90 and up is 5, so a club is 2 to 4.5 stars (Farnham 3.5, Haslemere 2) and only South Africa, New Zealand (93) and the women's England, New Zealand and Canada reach 5. Inline SVG, 12px a star at the smallest, carrying its words for a screen reader (4.5 Stars). Clubs and leagues keep the same ratings for every category; only International differs, Minis taking the men's. The league lists keep their order on screen (append only); only the ratings follow the tables. International shows its table's order.
- **Men | Women | Minis** names the sides of the match or championship being set up (England Women, Farnham Minis, and the button: Play as Farnham Women). International is the category's own twelve at its ratings (`natList`, `catTeam`); everything else keeps the men's ratings, kit, scoreboard code and engine. A nation already picked follows the category to its own side; Canada or the USA, picked on Women, is unpicked on Men or Minis, and the home screen's demo, a men's match, never draws them. A women's or minis side carries `cat` ('women' or 'minis') on the team objects newMatch gets and in the saves, for the drawing; a side without one is men's (`catOf`), so on Men a match gets the very teams it always did. The choice is saved (`settings.cat`; a save from before it is Men). A championship keeps the category it was started with: its six sides are saved named.
- **Saves.** `settings.pool` is now a list's key. A save from before the hierarchy held an index into the old row (International, Local, France, Australia, South Africa, My League) and lands where it was: 0 International, 1 Local · Surrey, 2 National · France, 3 National · Australia, 4 National · South Africa, 5 Local · My League (Surrey while no league is saved). Anything else is International, as a bad choice always was. Championship opens on the competition picked on the home; the team screen's sides on their last picks, or on My Team's club (The team screen, above).

**The ladder** (the real order, 2026-11-09; from Regional 1 down a step lower in 1.7, the owner's "rerate the lower clubs - farnham shouldnt be as high as they are", 14 November), each tier's range in overall and stars. Every nation is above every club, every top-flight side above every England 2 side, and no Scottish, National League, Local or Counties side is above an England 2 side (61 is the one value they share). With `LOCAL` off the Local rows are 1.6's (Regional 1 61 to 58 down to Counties 5 43, Quins 61).

| Tier | Overall | Stars | Who |
|---|---|---|---|
| Nations | 78 to 93 | 4.5 to 5 | Each category's twelve, by World Rugby's tables (above) |
| Top flights | 67 to 75 | 3.5 to 4.5 | England, France, the United Rugby Championship, South Africa, Australia by last season's tables (75 only for Northampton, Toulouse, Dublin); New Zealand and Japan as written |
| England 2 | 61 to 64 | 3.5 | 64 with a winning record (Ealing to Doncaster), 61 without (Nottingham to Cambridge) |
| Scotland | 58 to 61 | 3 to 3.5 | The Premiership's top five 61, the rest 58 |
| National League 1 (1.7) | 61 | 3.5 | 14 clubs by county, all 61: the owner's "just above Regional 1 and below England 2", level with England 2's foot, as the scale has no step between 61 and 64 |
| National League 2 (1.7) | 58 to 61 | 3 to 3.5 | 42 clubs by county (North, East and West): 61 in the top seven twelfths of its table, else 58 |
| Regional 1 | 55 to 58 | 3 | Farnham 58, Wimbledon 55; 72 clubs by county, 58 in the top seven twelfths of its table, else 55 |
| Regional 2 | 49 to 52 | 2.5 | Ironsides 52, Guildford 49; 139 clubs by county, 52 or 49 the same way |
| Counties 1 | 46 to 49 | 2 to 2.5 | Cobham and Weybridge 49, Old Ruts 46; 192 clubs by county, 49 or 46 the same way |
| Counties 3 and 5 | 40 to 43 | 1 to 2 | Counties 3 43 (Kingston, Haslemere, Aldershot, Effingham); Counties 5 by last season's table (1.9.3): Wandsworth (3rd) and Guildfordians (4th) 42, Egham (5th) and Merton (6th) 41, by part points (an ability sum of 5.75 and 5.5, the part on Pace), Mitcham (7th) and Feltham (10th) 40, the scale's floor, every ability 1; all six 1 star; Quins 58, level with Farnham |

**Levels** for a team you make or import (`TEAM_LEVELS`) are on the same ladder, each the best built-in side of its league, so a level means what a side of that league means: Counties 5 40 (no points to spend: the scale's floor; its own sides are 42 to 40 since 1.9.3, by part points a level cannot spend, so this one is the league's foot), Counties 3 43, Counties 1 49, Regional 2 52, Regional 1 58 (1.6, and `LOCAL` off: 43, 46, 52, 55 and 61; a saved team at one of these levels comes down with it) (and an imported page's "National League", England's third and fourth tiers, so no import listed under Local is above an England 2 side), Championship 64 (England 2, and the page's "RFU Championship" or "Champ Rugby"; its id is still `nat`, as saves hold it), Top Flight 72 and National Champions 75. PR #14's European Champions (90) went with Bordeaux's 90: no club is above a nation, and a team saved at it reads and saves as National Champions (`LEVEL_WAS`). With nothing known an import is Regional 1, level with Farnham, the best Local club (`importTop`).

**Quick Match's first pairing.** Quick Match has no set opponent: Your Team opens on its last pick, else on My Team first (Local · Surrey for Farnham); with no club and no last pick (1.10) its Filter opens at the top, nothing chosen, in the way the controls opened it (the keys in Search, a controller's ring on the first Area row). The Opponent shows the picked side's own league first, where its group has a rival of his, and the rest in the group's own order (`pickLadderOf`), so Farnham's first opponent is Old Alleynians (1.7: 61 v 61, both Regional 1 South Central, the first of Surrey's in its pyramid order; Wimbledon, 61 v 58, before Local by county): a fair derby. Only the order changes. A side with no rival in the group (Rosslyn Park on Surrey, anyone in another group) sees the group as it is. The tools still play Farnham v Haslemere (61 v 46), the list's first two, as "the Quick Match"; their pins are unchanged. On Kids, a scripted 7 to 8 year old settles winning Farnham v Wimbledon 89% by 1.7 tries and Farnham v Haslemere 98% by 2.8, at 2 real minutes a half (Kids, Calibration). Farnham v Quins is level.

`node tools/teams.mjs` checks the lists (England 2 and Counties too, and Guildfordians one team in two lists), the codes, the six-a-list floor, the hierarchy, the clubs' table (every side at its overall, the bands, the order of each league's table, champions apart, the real order's tiers and their ranges, `CLUB_RATED=off` giving main's ratings exactly and `CLUB_RATED=band` the band's table), the league lines and that nothing saves them, England 2's and Counties' kits, the stars beside every card's badge and in the picked bars, a recoded My League side keeping My Team, each category's twelve (its table's order, the sums, Canada and the USA only under Women and never in the demo), a nation's championship from the team screen for each category (its own six, and England's Triple Crown on Men and Women), a pick following the category, every old pool value, the category's names and storage (Play as Farnham Women included), and old saves (a saved championship keeps its sides as saved).

### Local by county (2026-11-14, 1.7)

The owner, 13 November: "Other teams need adding in. I can only see Surrey. May need to filter though as lots could be added". He chose every club in England's 2025-26 Regional 1, Regional 2 and Counties 1 leagues, **By County**, England only. On 14 November, shown a mock-up on the real game: the layout **Build**; National League 1 and 2 **Add Them** (to their counties, rated just above Regional 1 and below England 2); Jersey, Guernsey Raiders and Douglas **Include** (under Hampshire, Hampshire and Cheshire, the unions they play in).

- **The clubs.** 459 clubs in 28 counties, first XVs only (36 second XVs left out): National League 1 14, National League 2 42 (Guernsey Raiders among them), Regional 1 72 (Jersey among them), Regional 2 139 (Douglas among them), Counties 1 192, plus the game's own Surrey and Hampshire clubs below Counties 1. Each county is a Local list (`TEAM_LISTS`, key its code in lower case: `ken`, `nld`); **Surrey** is every Surrey club, its own twelve, then Counties' sides, then its new ones. Aldershot stays on Surrey's list (lists only grow) and is shared into Hampshire's, where it shows and plays: Surrey's championship and a Surrey career's league leave it out, and a career at it, a 1.6 one saved on Surrey too, plays Hampshire's (`listPlays`). Counties stays a list for the saves, off the ladder and the home: a saved `cty` (a list, a career's league) is Surrey. The research is `docs/clubs-local.json` (every club's sources, its kit's confidence and the decisions), turned into `src/clubs-local.js` by `node tools/clubs-local.mjs`, which validates it loudly first. Names are the game's card names (16 at most, never the same to the game as another side's); a kit is the club's own colours as the research found them, the 2 still guessed marked `// colours a free choice` where they are written. A league with no 2025-26 table on Wikipedia (most of Counties 1, Regional 2 North East and Thames) takes its lines from the league's 2025-26 table on Pitchero (RFU data); 2 clubs carry no W-D-L, their place only, and nothing is invented (10 until 1.9.2: below). **The Pitchero pass** (the owner, 14 November: "see what you can do to fill in the colors for the remaining kits through subagents"): 103 of the 187 guessed kits are the club's own Pitchero colours now, and 192 of the 202 clubs with no line have one, 168 from complete tables and 24 from the three short of unplayed fixtures (Counties 1 Kent, Midlands East (North), Durham & Northumberland), where a club played the full games and Pitchero's rank is its place; the other 10 there stayed place only. **Last season's lines** (the owner, 15 November, "Research Last Season"; 1.9.2): 8 of those 10 have theirs now, the table's line plus the league games it lacks, taken from the clubs' own Pitchero fixture lists and checked by a second agent (Ryton 20-0-2, Bishop Auckland 7-0-15, Novocastrians 21-0-1, Medicals 13-1-8; Deal & Betteshanger 17-0-5, Beccehamian 7-1-14, Heathfield & Waldron 17-0-5, Crowborough 10-1-11), each club's sources saying which games were added and why. University of Nottingham and Market Rasen & Louth keep their place only: their missing game was the one at Market Rasen, a Nottingham win, so 18-1-3 and 18-0-4 are known, but both its points figures rest on search snippets alone (62-36 in one, 45-36 in another, Rasen's 36 in each), so neither club's points for or against are known, and a line is written whole or not at all (`No line:` in their sources says what is known). Places are unchanged, so no rating moved (`localRated` reads league and place). Pitchero gives colours, never a pattern, so where a Pitchero kit looked the same as another in its county its hoops (7) or trim (12) is a free choice, marked `// hoops a free choice` or `// trim a free choice` (`kitFree` in the research): Windermere, the same as Kendal, has a sky blue trim; Cullompton, the same as Teignmouth, plays plain. Cobham keeps the game's line (PA 412; Pitchero has 411). How a club plays (its flavour) is the game's own: 3 in each ability, one up and one down, from its code.
- **Kits: 71 confirmed, 379 reported, 2 guesses** of the 452 new clubs (70, 376 and 6 before 1.9.2; 70, 298 and 84 before the owner's research). **The last six** (the owner, 15 November, on the research of that day and its second check; 1.9.2), each a plain shirt whose pattern is not known (`design` plain): Spalding maroon with navy trim, **confirmed** (the club's rules, rule 14: "navy blue and maroon"); Old Crossleyans navy with gold trim, reported (its old Pitchero site and the Halifax Courier); Ledbury green with black trim, reported and unconfirmed (one search summary); Portsmouth gold with black trim as before, reported and unconfirmed, with white its third, drawn as a collar and cuff band (the 13th Plain club with one). Gateshead and Syston stay guesses, the research's findings in their sources (Syston's kit supplier is Samurai). The look-alike guard, re-run: Old Crossleyans now looks like Leodiensian (navy and gold), Guisborough and Wensleydale (black and gold) in Yorkshire, none in its league; all four are sourced, so all stay (the decided entry's `lookAlikesKept`). Spalding, Ledbury and Portsmouth look like no kit in their counties. **The owner's research** (14 November): he researched the 84 clubs whose kits were still guesses (a sheet of shirt colour, second colour, observed design, extra colours, a suggested game design, an evidence status, notes and source URLs). 78 are his now, `reported`, each source line saying "the owner's research (14 Nov 2026)" and its evidence status (Pattern supported, Colours supported, Provisional; the 12 Provisional rows say so); Gateshead, Portsmouth, Syston, Ledbury, Spalding and Old Crossleyans were unresolved and stay guesses. A kit is hooped exactly where his suggested design is Hoops; Drybrook, Bromyard, Old Halesonians and Witney (chest band) and HAC (halves) were drawn plain in 1.7, and in their designs since 1.8. He then said "Quad sections are ok and add third colour too for completeness": designs and a third colour are drawn in 1.8, so 1.7 keeps them in the data only, `design` (plain, hoops, halves, quarters, stripes, sash, band) and `third` (the first extra colour, in the palette's hex) on the club in `docs/clubs-local.json`, carried by the generator into `src/clubs-local.js`'s `designs` (78, 33 with a third), which 1.7 read nothing of, so no screen or fingerprint moved. 1.8 draws them (Kits: designs and a third colour, below). Where the sheet has no second colour (9 clubs) the trim is a free choice, marked `// trim a free choice`: the most readable palette colour free in the club's county, never taken from shorts or socks, as the sheet asks (Paignton and Stewarts & Lloyds yellow, Sidmouth, Ryton, Daventry, Ipswich YM and Longlevens white, Royal Wootton Bassett silver, Jersey yellow). The look-alike guard, re-run in every county (`tools/local.mjs`), moved what was free and kept what was sourced: Portsmouth's guess turns round to gold with black trim (it looked like Winchester's), Tunbridge Wells' Pitchero trim is white (it looked like Old Colfeians'; hoops would look like Sevenoaks'), Keyworth's Pitchero hoops go plain (they looked like West Bridgford's); 27 pairs where an owner's kit looks like another sourced kit stay, listed in the decided entry (`lookAlikesKept`), and the guard holds the list.
- **The ladder and the Filter** (the owner's layout). England lists **National, Premiership, Championship, then Surrey, then every other county A to Z**, each county in its pyramid's order (level, then place; Quins, with no line, after Regional 1). The card's group button names the county, taking two lines where it needs them (Notts Lincs & Derbyshire, Eastern Counties); the small line above it is **Northern Hemisphere · England** (Northern Hemi where two sides share the screen, the area left off where the line would not fit on one line), no Local. Short labels where a name would not fit: **Bucks**, **Glos**, Northumberland breaking at a soft hyphen. Beside a two-line button, Your Team (or Opponent) stays one line and the button gives way, so the head keeps its 44px and both sides' cards start level. The search finds any club with its path (**Northern Hemisphere · England · Kent**), by its own full name where its card's is cut (Weston-super-Mare, Saracens Amateurs: `full` in `src/clubs-local.js`), a county by its full name (Buckinghamshire) and a club by its own league (Regional 2 Thames); at most 200 are drawn, with the count of all under them, and a screen reader hears the same count. Quick Match's Opponent, until it is moved, opens on Your Team's league rival; in a county with none (Aldershot, Counties 3, in Hampshire) on the side nearest its level, then its overall (Millbrook, 46), never the county's strongest.
- **Competitions' Local tier** is **your county** (My Team's club's: Kent for Tunbridge Wells, Hampshire for Aldershot; Surrey for a club with none, a professional side or one you made or imported) | **Other County** | **My League** (when one is imported). Other County opens the team screen with the Filter on **County | Teams**; a club picked starts that county's championship (your side and five from the county's list).
- **Ratings** (`localRated`, `src/ratings.js`), by the rule the game's own clubs already follow, which gives the seven of them with a line from Regional 1 to Counties 1 exactly: the top of its league's band in the top seven twelfths of its table (place at most `round(7n/12)`, n its clubs, second XVs counted), else the band's foot. **National League 1 61, National League 2 61 or 58, Regional 1 58 or 55, Regional 2 52 or 49, Counties 1 49 or 46.** The owner asked for National League "just above Regional 1 and below England 2", and the one overall scale has no value between 61 and 64: overall comes from the sum of five whole abilities, and a sum of 12 is 61 and 13 is 64 (`overallOf`, `sumOfOverall`). Asked, he had the clubs under it come down instead (14 November: "rerate the lower clubs - farnham shouldnt be as high as they are"), so everything from Regional 1 down is a step lower, the game's own clubs with it (`LOCAL_STEPPED`: Farnham 58, Wimbledon 55, Ironsides 52, Guildford 49, Cobham and Weybridge 49, Old Ruts 46, Counties 3 43, Counties 5 40, Quins 58; Counties 5 spread 42 to 40 by its table since 1.9.3, below), and so are the levels a made or imported team can take (`TEAM_LEVELS`, Regional 1 58). The scale goes low enough: 40 is its floor, a sum of 5 (every ability 1), and Counties 5 takes it. Every nation stays above every club, no Local side is above an England 2 side, and within a league no side is under one it finished above. With `LOCAL` off every rating is 1.6's.
- **County cups** (`src/competitions.js`). Every club has its county; a county with cups sourced by level plays them (Kent Cup, Shield and Vase; Yorkshire Cup to level 6), a level under its county's sourced cups the plain table's cup for it, and a county with names only or none the plain table (County Cup, Trophy, Shield, Bowl), never an invented name. Surrey's and Hampshire's tables are as they were. A county cup draws your own county's clubs first, nearest your level, topped up from the others where your county has too few; a made side draws from every county, at the level of the club nearest its rating from Regional 1 down, as 1.6 matched it a step up (a made side at 58, Regional 1's top, or above is a Regional 1 side, never one drawn against National League clubs). The tables are in `docs/grassroots-competitions.md`.
- **Merton** plays in plain black with its gold trim (its hoops were never sourced; Camberley's are).
- **The switch.** `LOCAL` in `src/data.js` (`// LOCAL_TUNE`, and `LOCAL='{"on":false}'` in `tools/harness.mjs`): off, the game is 1.6 (b9fa00d) draw for draw and screen for screen, the proof behind every re-pin (`BEFORE_LOCAL`, checked in a spawned copy: `offRun`). What moved, on purpose: a Farnham career's season (it draws five from every Surrey club), Farnham's county cup draw (Surrey's own now), the menu demo's pair (it draws from every side) and Quick Match's first opponent for Farnham. National League's levels exist only with it; the home's notes (since 1.10 Game's and Career's one line each, a home 1.6 never had) step down whatever the switch. `LOCAL='{"view":false}'` puts Aldershot back in Surrey's draws, as 7c864c2 had it: the proof behind the review's re-pins (`BEFORE_VIEW` in `tools/career-pro.mjs` and `tools/career-life.mjs`). `LOCAL='{"rerate":false}'` puts back 8089294's ratings (National League level with Regional 1's top, Farnham 61), before the owner's rerating: the proof behind its re-pins, each checked in a child beside the LOCAL-off proof of 1.6's (`rerateProofs` in `tools/harness.mjs`; `R_` and `BEFORE_RERATE` pins in the tools that moved: career, career-pro, career-life, cups, kids, locker, home, pressure, edge, knock, calls, chase).

### Kits: designs and a third colour (2026-11-14, 1.8)

The owner, after researching his clubs' kits (a sheet of 84, 78 of them now his): "Quad sections are ok and add a third colour too for completeness". He approved the mock-ups on the real game with **Build**, and Create Team's Design row with **Include**, then **Build**.

- **Seven designs**: **Plain, Hoops, Halves, Quarters, Stripes, Sash, Chest Band**, each with an optional **third colour**; on Plain a club's third is an edge at the collar and cuffs (below). A kit is `{ kit, trim, design?, third? }` (`src/kit-design.js`). `hoops:true` is Hoops, so every 1.7 save and every hooped side reads as it did, and a hooped design is always written with `hoops:true` too, so an older build shows its hoops. A design is written only where it says more than `hoops` does, and a third only where it shows: a hex, on a design past Plain, and never the shirt's or the trim's own colour.
- **Whose.** The 78 county clubs of the owner's research take theirs from `src/clubs-local.js`'s `designs`, put on each club in one place (`src/data.js`): HAC halves (navy and maroon), Bromyard, Drybrook, Witney and Old Halesonians a chest band (Drybrook's and Old Halesonians' edged in a third colour, Old Halesonians' in red), 30 hooped, 19 of them with a third (High Wycombe black, green and white; Wilmslow sky, maroon and white), and 43 plain. The 12 plain clubs the research gives a third (Wimborne, West Norfolk, Woodford, Stanford-le-Hope, Tottonians, Old Colfeians, Oadby Wyggs, Vipers, Grasshoppers, Malvern, Stamford, Old Coventrians) show it as a collar trim (below), and since 1.9.2 so does Portsmouth (white, the owner's answer of 15 November). The game's own clubs and the nations keep what they had: nothing is invented for them. A team you make takes any of the seven (below); an import is plain or hooped, as before, and a re-import of one of yours keeps your design.
- **Where it is drawn**, everywhere a club's kit shows. The **shirt icons** (the team screen, the Filter, the home, the cups, Career, the Locker) draw it in CSS (`kitCss`): where the trim is half the shirt (Halves, Quarters, Stripes, Sash) the collar takes the third, and the shoulder flash goes or takes the third (in the trim it reads as a blot on one sleeve). The **match sprites** on the Low, Mid and High cameras have it painted per pixel as each picture is baked: the atlas has no left half or chest, so each picture finds his body from what it carries (its three baked hoops are rings at known heights, which give the scale and the height of every shirt pixel, lean and lie with him; the number's point is the middle of his back and the head's point, less an idle man's offset, gives which way is up), once per atlas row and mirror, and a design that differs left to right (Halves, Quarters, Sash) is baked mirrored where the art is mirrored. The **close-ups** (scrums, lineouts, the maul, the duels, goal kicks, the behind views' fallback men) paint the torso in rows of runs (`kitPaintBox`), 16 rows at a scrum's size and a row about every 3 device pixels on a bigger man (to 48), so a goal kicker's sash runs smooth, each sleeve its own shoulder's colour; side on, Halves and Quarters show the far half at his back and his chest, the outer sixth of the torso each, so both colours read at a glance. The number is stroked in the shirt colour on every design but Plain, as on Hoops, so it reads across a seam. **The Top camera stays plain**, as before: a man there is an ellipse about 7px across. One rule (`kitPaint`) decides the colour at every point, in the wearer's own body space: Halves his right in the shirt colour, Quarters his right shoulder, the Sash from his left shoulder to his right hip.
- **Plain with a third** (the owner, 15 Nov 2026: **Show It as a Collar Trim**): a Plain shirt's third is a thin edge beside the trim at the collar and cuffs (`kitEdgeOf`, kept apart from a design's third, `kitThirdOf`, so the clash rule and the saves are untouched). The **icon** grows the collar's V a little to hold the trim with the third inside it, and edges the sleeve band in the third (`.jersey.edge`); a dark third (luma under 0.2: Woodford, Vipers and Grasshoppers in black) goes outside the trim instead, against the shirt (`.jersey.edge.out`), as inside it melted into the neck hole. The **sprites** paint it as a band of its own alongside the trim at the collar and cuffs, on the shirt's pixels beside the trim and away from his skin, never by the sock tops (`artEdgeFrame`, once an atlas row): the trim keeps its full width, so at match size the third reads as a second line rather than a darker trim (painted on the trim's own pixels, as first built, it could not be told apart at native scale). The **close-ups** draw a thin line in the third along the collar (figFB) or the trim (fig) and a cuff at each sleeve's end. A Plain shirt with no third is drawn exactly as before, icon, close-up calls and baked pixels. A club's side in a championship, cup or career keeps no third on Plain in the save, so it takes its club's edge while its shirt and trim are the club's; a made side never has one, as Create Team gives Plain no Third Colour. The away side keeps its edge on its own kit or that kit turned round, and loses it with a change kit, white or black.
- **Side on, Halves and Quarters** (the owner, 15 Nov 2026: **Widen the Strip**): 1.8 showed the near half with a thin strip of the far half, so a split shirt seen side on read as one colour. The far half is now about a fifth of the shirt's pixels at his back and again at his chest in the sprites (`ART_FAR`), and the outer sixth of the torso each in the close-ups. Measured in the baked sprites by hue, each shirt pixel against the colour his near half gives at its height (as `tools/kits.mjs` samples): standing, the far half was 0.21 of the shirt and is 0.32 and 0.37 (the two idle frames); in every frame of the run it was 0.13 to 0.39 and is 0.38 to 0.41, the sprint 0.13 to 0.44 and 0.39 to 0.41, the carry 0.21 to 0.25 and 0.39 to 0.40, Halves and Quarters alike, facing either way (every one pinned, 0.28 to 0.42). In the close-ups' side view (fig) on a phone (a scrum's man at 2x and 3x) it was 0.21 to 0.23 and is 0.33 to 0.36; on a big man 0.374 for Halves and Quarters alike, each cell against his near half's colour at its height. Front and back views are unchanged.
- **The clash rule.** The shirts decide, as ever, and every pairing with no split shirt changes when 1.7's did, into the same kit, bar one case: Hoops at home show both their colours, so an away side that has to change goes into a kit clear of the hoops as well, where it has one (26 Dec 2026: Kirkby Lonsdale's black trimmed red, away to Creighton's navy and red hoops, came out in plain red; it is white now). The scoreboard's two bars, and every mark in a side's colour, are never alike (`showCol`): a side's own two colours first, then its shirt lightened (navy and red hoops v red showed two red bars, England v New Zealand two white ones). A split shirt (Halves, Quarters) shows one half at a time side on, so it reads as either of its two colours: it clashes where either is near a colour the other side shows (its shirt, or either half of a split shirt), at home or away. A split shirt is never turned round, since its colours swapped are the same shirt mirrored: it goes to its change kit, white or black. Where every option shares a colour with a split home shirt (white and black Halves v white and black or black and white split), the tie goes first to an option not in exactly the home side's colours, then to the shirt furthest from the home shirt by 1.7's shirt distance (1.8.1; 1.8 kept the away side's own split shirt or its mirror). For white and black Halves at home that is plain black; for black and white Halves at home it is plain white, and an away side in the home side's two colours may keep its own design with its colours swapped (white and black Halves v white and black Hoops: black hoops). The kit kept carries its design and third; a change kit, white or black is plain, and white or black is never trimmed in its own colour. HAC, home and away against every side in the game, is always readable.
- **What it costs.** A frame whose pictures are all baked costs nothing more: every baked picture is cached, as before, and Plain and two-colour Hoops bake exactly as they did. A designed picture's body is found once an atlas row and mirror (kept for the session) and its colour map once a row a match (shared by every man of the side, whatever his look), so a bake then reads a byte a pixel. Measured headless at 667x375 at 2x with the CPU slowed 4x, as a phone, 1200 frames of a Mid camera match against 1.7 with the same seed (two runs each): a fully cached frame 3.0 ms against 3.2 to 3.8 ms (no bakes in either); a bake 1.17 to 1.39 ms a picture against 0.83 to 0.93 ms (HAC's halves and Old Halesonians' chest band against plain), the difference being each row's first time; the first 5 s of a match 0 to 2 ms a frame more while its pictures are first baked; HAC's halves bake 6% more pictures (1625 against 1534), its mirrored facings. Drawing draws no random number: AI v AI, the demo and every simulation play exactly as with KITS off.
- **The switch.** `KITS` in `src/data.js` (`// KITS_TUNE`, and `KITS='{"on":false}'` in `tools/harness.mjs`): off, every side is drawn plain or hooped exactly as 1.7 (02b9700), icon for icon and canvas call for call (`tools/kits.mjs`). A save keeps its design either way. A championship, cup or career saved by 1.7 holds its clubs with no design: each takes its club's on loading, where its shirt and trim are still the club's, so HAC is in halves there as everywhere else.
- **Create Team** (the owner's Include, then Build): the old Plain | Hoops control is one **Design** row of seven shirt buttons in that order, each drawn in the draft's own colours, the chosen one named at the right of the Design label; then Shirt, Trim and a new **Third Colour** row, None first, with the shirt's and the trim's colours left out (None then takes two places, so it keeps their two rows of six), hidden while Plain is chosen. A shirt or trim changed to the third colour clears it. At 667x375 the seven buttons are 41px wide and 44 tall: the owner saw it in the mock-up and approved it, so the panel is not widened and the strip does not run into its padding. Touch, keyboard (Tab through the seven, Enter or Space picks) and a controller (Down from Change Level onto the design chosen, Left and Right along it) all reach it. None is named None, as it reads, in a group named Third Colour. With KITS off the row is Plain and Hoops in two equal halves, as 1.7's Pattern.

## Name Your Squad (1.11)

The owner, 2026-12-11: a made team's players can have names, so a try says who scored ("Smith scores"). In the Full Game, with Create Team.

- **Where.** Create Team (and Edit) has a **Squad** row, "No Names Yet" or "3 of 7 Named", with **Name Your Squad**. It opens a card over the builder, one shirt at a time so it fits a phone sideways with its keyboard up: the seven shirts in the team's kit along the top (a dot on a named one), the shirt's number and role (1 to 3 Forward, 4 Scrum-Half, 5 Fly-Half, 6 Centre, 7 Wing), then **Surname** (12 letters at most) and **Nickname** (10, optional), then **Next Shirt | Done**. Enter on Surname goes to Nickname, Enter on Nickname to the next shirt. Done, Back, Escape and a controller's B close the card alone, never Create Team. With the keyboard up the card takes what the keyboard leaves, the shirts set aside (`squadKb`, as the Filter's `pickFilterKb`). What is typed goes into the draft: **Save Team** keeps it and **Back to Teams** throws it away with everything else.
- **In a match.** A named man is named under his moment's word, TRY then SMITH, read out as "Try: Smith": Try and Golden Try, a conversion, penalty goal or drop goal made (never one missed), Big Hit, Intercepted, Line Break, and on the Intercepted and Turnover plates over him. The nickname wins over the surname. A side with no names, a built-in side, the career's own player, AI v AI, the demo and the drills are named nowhere, and the words themselves are unchanged (the stats and the calls key on them). After a refund of the Full Game the names are kept but not shown. Names are read from the team itself by its key, so an Edit during a championship shows the new names from the next match.
- **Saved.** On the made team only, as `names`: seven slots, each null or `{ s, k }` (`cleanTeam`, `squadClean`), and only once a shirt is named, so a team without names saves exactly as before. Never in a championship's copy of the team (`champSide`), a cup's or a career's (`cleanSide`), an import or any request: the names stay on the device (PRIVACY.md, APP_STORE.md and GOOGLE_PLAY.md say so; the App Store's User-Generated Content answer stays No).
- **The name check** (`nameOk`, `src/names.js`). A light, on-device list of strong swearing, sexual slang that is not also a common name, slurs and hate words, kept ROT13 so none of it is plain in the source or in game.js. Digits and symbols typed for letters are read as those letters, a letter may be repeated, and three or more single letters in a row are read as one word. A stem matches from the start of a word with a short ending (Hancock, Scunthorpe and Yamashita pass); a short word only as itself or its plural (Dick, Cockburn and Cumming pass). It runs where a name is typed: the squad's names, a made team's name and short name on Save Team (and the short name filled in for you skips one it turns away), the career's first name on Start Career, the duel's names on Start Duel, and a player's own name on the setup's Your Name and My Profile (since 20 Dec 2026's review: that name becomes Career's First Name, so one Career would refuse is never kept, nor put there). The note says "Let's try a different name." and nothing is kept. It never runs on a save as it loads, so an old save and an imported club are as they were.
- `node tools/names.mjs` checks it (Development source and checks).

## Career

One player, club seasons. **New Career** under the home's Career makes your player: a first name (optional, 12 letters at most, kept on this device), Forward or Back, a shirt number (forwards 1 to 3, backs 4 to 7 in sevens), his club, and the team, **Men | Women** (Men first, or Women where the profile's player is female, or where there is none and Women is being played: Profile; Career has no Minis), which is also his body: PR #14's Male | Female is this one control, so a women's career is a female player. **Your Player** shows his picture (as Your Look's, below; his shirt with his number only where the canvas cannot draw), the club and its league, with **Change Club** over **Change Look**, two equal buttons; **Change Club** opens Pick Your Club, with the team screen's rows: National | Local, then a national league (Scotland's included) or Surrey, and My League while an import is saved, each club with its kit and rating. The teams you made follow every list, and the list a made team is picked on is its league (an imported club's is My League). So is the list a built-in club is picked on, when it is on it: Guildfordians, on Surrey and on Counties, plays Counties picked there (its own league, Counties 5 Surrey) and Surrey picked there; a club shown on a list it is not on (the Super Fan's, first on every list) plays its own. The Super Fan's club is first on its list; My Team's club (the Super Fan's until another is picked) starts picked. Whatever the club, he starts a rookie, at about 61. New Player keeps Start Career in view at 844x390 and 667x375 with no scroll: Your Player, Team and Play as on the left, First Name, Position, Shirt Number and Start Career on the right. **Change Look** opens **Your Look**, New Player's second step (PR #14's player builder): his picture, the rendered player standing three-quarters on in his club's kit (`artPreview`; the code-drawn man in the same kit and look stands in while the art is not in, or if it never comes, and his shirt only where the canvas cannot draw), with **Build** (Small | Medium | Big, the art's three bodies) under it; three tabs, **Hair Style | Hair Colour | Skin**, over one grid at a time: twenty-one styles, twelve colours and six skins (More hair, below); and **Back to New Player**, which keeps the picks. Every pick changes the picture at once. It fits 844x390 and 667x375 with no scroll, and a controller's ring reaches every button on both screens. New Player starts on the profile's look where there is one (`profileCareerLook`), on the career's body. Start Career saves the look with the career (`career.look`: `g`, `skin`, `hair`, `style`, `b`, checked by `careerLook`: a field out of range is clamped, a missing one is `CAREER_LOOK`'s, the build the nearest of the three, `g` always the career's Men | Women); a career saved before it gets the default look on its own body. In his matches it goes on his squad entry (for that match only; the season's side is untouched), so `lookOf` gives him his look in the behind views and the art; his height is his shirt's, as every man's is. Top, Two Player and the close-ups draw him as before. A women's career names every side it plays as the team screen does (Farnham Women) and changes nothing else (clubs are rated the same; the international window is the women's own twelve); a career saved before it is Men.

**More hair** (the owner, 2026-12-19: "Have more hair colour and styles with improved graphics when selecting even if not fully realised within the actual game"). Your Look, in the profile's setup, on My Profile's Change Look and in a career's New Player alike (`src/ui-career.js`, `src/looks.js`):

- **Twelve hair colours** (`LOOK_HAIR`): the six there were, Black, Dark Brown, Brown, Light Brown, Blonde and Red, then Auburn, Strawberry Blonde, Platinum, Grey, White and Dyed Blue. The grid shows them dark to light (`CAREER_HAIR_ORDER`); each is a lock of hair with a sheen and strands (`.ck-lock`), never a flat square.
- **Twenty-one hair styles** for either body: the art's twelve (Short, Shaved, Big Hair, Scrum Cap, Headband, Bun, Ponytail, Plait, Long Plait, Bunches, High Ponytail, Long Bob), then Curly Top, Afro, Cornrows, Dreadlocks, Mohawk, Braids, Long Straight, Long Curly and Bald. The grid runs short to long (`CAREER_STYLE_ORDER`). Each is a head-and-shoulders portrait (`lookPortrait`), in the look's skin and hair colour and the club's shirt and trim, drawn by the game itself, so there is nothing new to download. The Skin grid shows the chosen style on each skin.
- **Tabs, one grid at a time.** Hair Style | Hair Colour | Skin sit over the grid (`role="tablist"`, each grid its tab's `tabpanel`); it opens on Hair Style. Two columns: the picture with Body and Build on the left, the tabs and grid on the right, so 568x320 fits with no scroll and every tile is 44px or more. The picture's caption names the style and colour (Afro · Auburn). A screen reader hears each tile by its row and name: Hair Style: Afro, Hair Colour: Auburn, Skin 2 (`aria-pressed` on the chosen one). Left and Right step along the tabs, for a controller and the arrow keys alike (`navTabStep`); the ring reaches every tile (`.ck-tile` in `navCands`).
- **The match draws the nine new styles as their nearest** (`LOOK_ART_STYLE`, `lookArtStyle`, the one table): Curly Top and Cornrows as Short, Afro as Big Hair, Dreadlocks, Long Straight and Long Curly as the Long Bob, Braids as the Long Plait, Mohawk and Bald as Shaved. The art (`artPreview`, `artBake`, `artHairOf`) and the code-drawn man (`paintHead`) both read it, so Your Look's picture beside the grid is the match's man and the portraits are the only place the new styles are drawn as themselves, as the owner allowed. The new colours are drawn in the match as they are, with long hair lightened or darkened clear of the face and shirt as before.
- **Saves keep working.** The new colours and styles are added after the old ones, so a saved look means what it did; `cleanLook` now clamps the hair to 0 to 11 and the style to 0 to 20. The squads still deal from the first six colours and the art's styles, so every side looks as it did. `node tools/sides.mjs` (14c) checks all of this.

- **A year** (`career.year`) runs in phases (`career.phase`), each only when he has earned it: his club's **league** (his club and five drawn from its list, a season of the championship's shape: six sides, five rounds, the same points); at a Local club, its **county cup** (the Surrey Cup, Trophy, Shield or Bowl by its level: Silverware); the **European Cup** after winning the England, France, United Rugby Championship or South Africa league; the **international window** when his overall is 80 or more at the end of the league (or the cup): his country's six in the career's Men or Women twelve (`natList`, `natGroup`: the Six Nations, or the other six; Tonga's or Samoa's, the Pacific six), or in years 4, 8 and 12 the **World Cup**; the **Home Nations Tour** in years 2, 6 and 10, after the window, for an England, Ireland, Scotland or Wales player rated 88 or more; then the **transfer window**, and the next year at his club's league. The cups are the cups engine's (`src/cups.js`, Silverware); without it they are skipped and a World Cup year is his country's six. His country is picked at his first call-up from the twelve, by their kits (a men's call-up cannot be Canada or the USA), and kept. The bar is set so a scripted player (a drill a round for his lowest skill, the training option in every dilemma that has one, and five deed points a match, what the tools' bot averaged over 24 two-minute career matches) is first called up at the end of year 3 training at two stars, year 4 at one star. Once called up he plays both, so he climbs faster: that player is 88 by year 4 and 99 by year 5 or 6.
- **The hub** reads the phase above the round: Bath · Year 2, England · International, European Cup · Semi-Final, World Cup · Pool B, Home Nations Tour · Test 2 of 3 (a cup's title is the year, the cup's own line under it: Win to reach the Final, 2nd in Pool B · top two go through, Series 1 – 0). Training, one session before each match, and the dilemmas in league and international rounds, as ever. In a cup the Table button is the cup's draw, named for what it shows (Pools, Knockouts, Series): a screen laid out as Championship mode's cup hub, the stage, its line and the last round's card on the left with Back to Career, the pools, the bracket or the Tests on the right (`s-career-draw`, built from `src/ui-cups.js`'s own pieces). The fixture's names step down where a word will not fit, and where a name would take three lines (South Africa Women at 667x375), so the hub never scrolls. The home's note is the year, the side (left out on a phone held sideways) and the round or stage: Year 2 · Round 1 of 5.
- **Between phases** the screen shows how it went (the championship's own words for a season: Champions, Grand Slam, Runners-Up, Triple Crown, Wooden Spoon; Winners for a cup, or how far he went: Runners-Up, Semi-Finalists, Quarter-Finalists, Pool Stage; Series Won or Series Lost for the tour, with who won it under the title: Bath win the European Cup), his overall and what is next, and Continue. The first call-up is Called Up and the twelve countries, or, where his union's side is the only one, that side with **Play for {country}** as the main button; the transfer window is his offers and Stay: a new club takes a second tap (**Tap Again to Sign**), Stay one. There is no career end. **Start New Career** (two taps, as Start Fresh; it opens New Player) is in My Career, at the foot of the Journal, and on none of these screens (the owner, 26 Dec 2026: "Strange place to have it constantly able to quit"), but for the end of a free first season, where Continue is locked and another first season is the only free way on.
- **Transfers.** Two or three offers, never from his own club: his overall (61 to 99) maps onto the national clubs' band (58 to 75, Scotland's bottom five to the national champions) linearly and capped (`careerTarget`), and the offers are clubs from the national lists within a point of that, the band widened a point at a time until there are two, from different leagues wherever the band has them, best first. Each is its club's card (kit, name, rating badge, league; a league too wide for one line even stepped down, South Africa in a quarter of 667x375, wraps at its own size, and one with a word wider than its column, the United Rugby Championship's Championship, puts every card's league under its shirt, across the card, and every card's name stays on the same line); Stay, his own club's card, is always there. The new club's league is the next year's. A made, imported or Local club he started at is his to stay at; offers are always from the national lists. A rookie (61) is offered Scotland's bottom five (58), the foot of the national lists, and as he improves the 61s (England 2's sides without a winning record and Scotland's top five), then England 2's winners (64), then from about 80 the top flights (67 and up). Every national club can be offered.
- **Trophies.** A league or his country's six won, a county cup (by its name), the European Cup, the World Cup, the Home Nations Tour (its series) and the Triple Crown (a home nation beating the other three in its six) go into `career.trophies`. Medals (the Locker): the career tells it of his first call-up, a transfer and a Triple Crown (as it is banked); a cup he wins is the cups engine's to tell (`cupRecord`), never the career's as well. The player card shows them under his name: a trophy for each kind he has won, in its shape and metal as in the Trophy Cabinet (gold for the European Cup, the World Cup and the Home Nations Tour, silver for a League and the Triple Crown; Silverware), with the count, always in that order (League, European Cup, World Cup, Home Nations Tour, Triple Crown); each trophy's own label (for a screen reader, in a group named Trophies) and its title name the kind in words. One line, sized to step down where the card is narrow, so the card still fits 667x375 with all five kinds and twelve titles.
- **Your player** has Pace, Power, Handling, Kicking and Stamina from 1 to 99, and an overall on the team cards' 40 to 99 scale. A session of training between matches (one a round) adds points to the game's skill by its stars (1, 3, 5 or 8): Bouncy Egg, Create a Gap and Ball Back train Handling, Pass Around the Circle Stamina as the Runner and Handling as the Passer, Tackling and Driving Power, Tag Chase, Cones and Defend a Breakaway Pace, and the Kicking game Kicking (PR #14's ten). **Train** lists them as the home's Skill Games does, in its order and with its pictures, each with the skill it trains under its name: the seven open games in rows of four, then **Contact Games (U9 and Up)** with the coach line and Tackling, Driving and Ball Back. The youngest (the Kids level, Minis picked on the team screen, or a Mini) see the seven and no group (`practiceBarred`), and a Junior the nine, Tackling and Ball Back with no Driving; so the youngest have no game that trains Power: their Power comes from tackles in a match and the dilemmas' Tackle Drills and Gym Session. On a phone held sideways the title and Back to Career stand on the left, as the Locker's do, and the games fill the right, so all ten fit 844x390 and 667x375 with no scroll; the ring and Tab reach every game. His tries, tackles and goals in a match add a little more, six points at most.
- **In a career match only**, your player wears a star in the kit's trim. The star is your player and the ring is who you control now, and only one of each is drawn (PR #14): the ring starts on him at every kick-off and moves with Switch and passes, an edge arrow with a star points to him when he is off the screen, and a short caption (Star: Your Player. Ring: Who You Control.) shows in a player's first three career matches with Match Help on (`CAREER_CAP`). He takes your side's goal kicks, and his ratings pull his own speed, catching, tackling, kicking, sprint and late-half pace from the team's halfway towards his own. A career season is a league, so it keeps its draws. A cup match is the cups engine's: Play Match hands `startMatch` the cup and whether the match is a knockout or a Test (`cup`, `cupKO`, as Championship mode's cup matches do), so a level knockout or Test has the Golden Try and a pool match keeps its draw, and the full-time card reads the cup's line (Through to the Final, Test Won · Series 1 – 0) in place of table points. Every other match plays exactly as before. In the behind views the star stands over his head (`render-behind.js`), and he wears his own look (Your Look); Pro Mode's call ring and No sign are drawn there too (Behind views, Main's marks).
- **Pro Mode.** New Player's **Play as** row is Whole Team | My Player. Whole Team is first and picked: Pro Mode is the harder way. With My Player (`career.proMode`, chosen with the career and kept for it; a career saved before it is Whole Team) every career match is played as him alone. The ring stays on him all match and the stick moves only him. With the ball, Pass, Kick and Sprint are as ever; while a teammate has it, the big button is **Call for Ball**; defending, Tackle and Sprint are as ever and Switch is gone. His teammates, the carrier too, are run by the computer as the CPU side's men are: they run, pass, kick, drop for goal, offload and tackle by themselves, on your side's usual terms. He takes the goal kicks and plays only his own duels. A forward plays the scrums and lineouts; a back's are played for the team, with no close-up. On Kids a My Player match plays at Easy (`careerPlay` asks `startMatch` for `easy`): with Kids' gentler side his teammates won by themselves, 11 of 12 at the Kids start with him standing still (6 to 35 points). At Easy the same idle player won 4, drew 5 and lost 3, never by more than 6, so what he does decides it. A My Player match never moves the hidden Kids rating that Quick Match and Championship share (`kidsAdapt`).
- **Team Spirit decides how often they look for him** (the life bars' Team Spirit, 0 to 1; the middle until it is there). A teammate passes to him only when he is a sensible option: level with or behind the ball, 3 to 20m away, no defender within 4m of him (2.5m when he called for it) and none within 1.5m of the line to him. Never into trouble. An offload out of a tackle goes to him only within the engine's 9m offload range, as every offload does. At a pass the carrier was making anyway, he gives it to him instead 10% of the time at Team Spirit 0, up to 80% at 1. A carrier who has had it 0.4s, with no open grass of his own (a defender within 8m ahead), passes to him unprompted 0.05 times a second at 0, up to 0.7 at 1. A call is answered 25% of the time at 0, up to 95% at 1, 0.2s later; otherwise a No sign (a crossed-out circle) shows over the carrier. One call each 0.8s, and a call lasts one possession: if the ball goes to anyone before the answer, him included, the call is gone. Measured over 40 matches a value (Normal, 2-minute halves, a back, a scripted player who runs a support line 3.5m behind and 6.5m wide of the carrier and calls when a pass is on): passes to him a match, 7.6 at Team Spirit 0.2, 11.8 at 0.5 and 14.7 at 0.9; 6.8, 9.9 and 14.0 when he never calls. His side scores about 6 a match and concedes about 2 there; the same scripted player controlling the whole team scores 15 and concedes 5.
- **Dilemmas.** Before three of a season's five rounds (always the first, and never two rounds running without one, a season's end included) the hub asks a short question in place of the fixture and Play Match: two big buttons, each a name and chips for what it does, such as Extra Training (Handling +2, Energy −15) or Team Pizza Night (Team Spirit +12, Morale +6). Play Match comes back once one is picked. Twelve dilemmas, seven from a career's first year, two more from the second (Rest or Gym, Help Coach the Minis) and three from the third (Physio or Bike Ride, Autographs or Sprints, Swim or Long Run). Training gives a skill (2 points) for Energy, resting gives Energy, going out with the team gives Team Spirit and Morale; the only cost is ever Energy, and every dilemma has an option that costs none. Which rounds, and which dilemmas, follow from the season (a hash of its id, never the game's random numbers), so a reload shows the same card and no match changes. Nothing grown-up: no drink, no money.
- **Energy, Morale and Team Spirit**, 0 to 100, are three thin bars under the skills on the player card, with what last moved them beside each. A new career starts at 80, 60 and 50, and so does one saved before them. At each full time: Energy comes back by a fifth of what is missing (at least 5); Morale goes a fifth of the way back to 50, then +8 for a win, +2 a draw, −6 a loss, and +1 for each of his tries, tackles and goals (3 at most); Team Spirit fades 4, and 1 more for every 10 it stands above 50 (9 at 100), then +1 for every six passes he throws or is thrown and +2 for each try he scores (6 at most): the more he is in the game the less it fades, but the higher it is the faster it goes, so only going out with the team keeps it high. A cup match (the European Cup, the World Cup, the Home Nations Tour) leaves Team Spirit alone, no fade and no gain whatever his part in it, and a cup has no dilemma: the bar holds where the league (or his country's six) left it and goes on from there in the next league or international season. Energy and Morale move at a cup match as at any other. A training session costs 8 Energy. Measured, before club seasons, over twelve scripted careers of five seasons, through the stages careers then had (Minis, Juniors, County, Pro Club, International), with real matches (the tools' bot, two-minute halves) and a drill every round: a player who always takes the training option goes into matches at Energy 65 on average in the Minis, where two dilemmas have no training option and he rests, then 47 from the Juniors on (most matches between 30 and 70, the lowest 13) and about 40 at Pro Club and International, and lets Team Spirit slide from 50 to about 35 by International (25 to 45); started at Team Spirit 100, the same player is down to about 78 in the Juniors and 57 at International. One who never answers lets it slide to about 30 by International. One who always rests stays near Energy 88. One who always goes out with the team takes Team Spirit to 80 in the Juniors and the high 80s from County on, often 95 to 100. Morale follows the results: the bot wins most of its matches and keeps it at 90 to 100 from the Juniors on. With club seasons and the cups (`tools/career-season.mjs`, six years each, a drill every round): a back who always takes the training option goes into matches at Energy 46 to 80 and lets Team Spirit fall to 0 by year 4 (his cups held it at 39, 19 and 9 on the way); a forward on My Player who always goes out with the team keeps it between 30 and 62, at 57 right through the World Cup.
- **What they do in a match**, read once at kick-off so nothing moves mid-match. Energy under 60 takes up to 2.5 points off his Stamina ability for the match (all of it at 0, down to 0), through the career's own sprint and late-half terms: for a new player, Energy 30 drains his sprint 10% faster and leaves him 2.5% slower by the hooter than at 60, Energy 0 18% and 4%. Morale plays his skills up to 5% higher at 100 and 5% lower at 0. Team Spirit, when you play as the whole team: while a teammate has the ball, his support line sits up to 70% closer to the ball at 100 (70% further out at 0, never tighter than 3.5m across and 1.2m behind), and a pass to him or from him is knocked on up to 30% less often (30% more at 0). Measured with the tools' scripted player, 100 seeded matches each with one-minute halves: passes to him 3.5 a match at Team Spirit 20, 4.6 at 50, 6.1 at 90; the ball in his hands 6.1, 7.9 and 11.4 times; 22.6m, 14.3m and 8.1m from the carrier on average; his side's score unchanged (11.6, 11.1 and 10.6 points). At Energy 60 or more, Morale 50 and Team Spirit 50 a career match plays exactly as it did before the bars, and no other match ever reads them. In Pro Mode, Team Spirit works through your teammates instead (Pro Mode's own rules).
- **Traits.** At 80 in a skill he earns its star trait (Hand-Off at Power 90), on him only; the hub shows all six as chips, a locked one dimmed with what it needs. See Star Traits.
- **Saving.** The career is its own field (`career`) in the browser save, with its own seasons, cup (`career.cup`, kept through the cups engine's `cleanCup`), offers and trophies. It never touches the championship, its cups or the Trophy Cabinet, and the championship never touches it. A broken season is dropped and redrawn for the same phase, and a window's lost offers are drawn again; a cup that cannot be kept (a build without the cups) moves on to the transfer window. A club and skills are the career: anything else broken is put right, never the whole career dropped. A career from before club seasons loads: Minis, Juniors or County as a league year at its club (a new season drawn; one it had finished but not yet moved on from is banked first, into its history and, a title, its trophies, and the year after it is the one it starts), Pro Club at the side it signed for with its season, International at that side (or its club) with its country, in the window with its season; its skills, history, totals and life are kept, and the titles in its history are its first trophies.

The rules and every number are in `src/career.js` (`CAREER_CALL`, `CAREER_MOVE`), the screens in `src/ui-career.js`; `node tools/career.mjs` checks them, the cup phases against a stand-in for the cups engine. Pro Mode's are in `src/career-pro.js` (`PRO`), and `node tools/career-pro.mjs` checks them, Whole Team and every other match playing exactly as before it included. The bars and dilemmas are in `src/career-life.js` (`CAREER_LIFE`, `CAREER_DILEMMAS`); `node tools/career-life.mjs` checks them, and pins AI v AI, a Quick Match, a championship match, the demo, a drill and a career match at rest against the build before them.

## Head Coach (Stage 1, in progress)

You coach a national side over a four-year cycle by picking its players: no money, no transfers (the owner, 2026-12-20: "Start with international only. Slightly different approach with squad management rather than financial transfer"). It lives in the home's **Manage** tile (2026-12-20, the owner's five-mode menu): Manage opens the job's hub, or with no job its own New screen (Men | Women, Pick Your Nation, Take the Job). Until then it lived in the Career tile, behind a Player | Head Coach chooser; Career is now the Player career only.

- **The job.** Men or Women (no Minis), any side the category plays internationally. A pool of 21 made-up men drawn from the job's seed, three to a shirt, centred on the nation's own ratings when the job starts. Surnames come from seeded pools by country (`src/coach-names.js`), each passing the name check (`nameOk`) and a deny-list of current and recent internationals' surnames; never translated, and renamable.
- **The year.** The Championship every year (the nation's six, the championship's table and bonus points), then three Summer Tests against sides from beyond the six in years 1 to 3, or the World Cup in year 4. Then the close season: everyone a year older, growth by age and starts, decline from 31, retirements after a season at 33 to 37 ("Retirement should be closer to 35 than 30", the owner, 26 Dec 2026; two years later than it was), and the Under-20s to promote from (on Kids two or three from the academy).
- **Each window.** Squad Day (12 from the pool, Pick For Me or your own), then each Test's team sheet (the seven, a captain, a goal kicker) and Play or Instant. At kick-off your side's five abilities are the seven's blend: each man's skills weighted by his shirt, with his form, fitness and the captain's lift. A fresh, level first seven matches the nation's own ratings (where a rating is the engine's top, 5, it is 0.15 under, so the props need not kick like fly-halves); in form with a captain it is at most 0.2 away in any skill, and each skill's own shirt (the fly-half's kicking, the wing's pace) is the seven's best at it. The captain and goal kicker you pick stay for the next Test while they play; Pick For Me forgets them. Pick For Me's kicker is the best at kicking today, form and fitness counted. Nothing else in the match engine changes.
- **After a Test.** Caps, form, fitness and light knocks (none on Kids, and none in a window's last Test, whose break serves them), at most two news lines, and a player of the match. In a played Test form follows each man's tries, goals and tackles against the rest of the seven's, with the result. A World Cup knockout simmed level goes through or out on tries or the toss, as the cups engine settles it. Kids is Pick For Me from the moment it is switched on. Each window has a soft target, and the press says whether it was met. No sacking in Stage 1.
- **Play, Instant and Skip Ahead (Stage 2, the owner's decisions of 21 Dec 2026).** Play is the Test played; Instant (Sim until then) its result at once, drawn from the fixture's own seed (the job's seed, year, window and round), so the same seven in the same fixture gets the same result. The button last pressed is remembered. Easy's edge is off in a Head Coach Test: playing it should be only a slight help. On Kids it stays on (the owner, the same day: there is no growth bonus on Kids to exploit). Once Play kicks off the Test is locked: Instant is refused, and leaving early (quit, the app closed, a crash) finishes it without you from the score at the last checkpoint (each score and half time, saved as `hc.live`), a seeded Instant for the time left added on, recorded, its card saying it was finished without you. That card stays in the save until it has been seen, however many times the page loads before Manage is opened (25 Dec 2026; `tools/left-card.mjs`). The hub's Skip Ahead has two choices, each a button that goes at once (the owner, 25 Dec 2026: "it should only really be skip ahead either automatic and prompt for decisions and dilemmas and so on, or skip ahead next game"): Next Test, or Automatic, which plays on by itself a result at a time (the owner, 26 Dec 2026: "you should still stop for results ... to be able to see what's going on with the season"; `src/ui-coach-run.js`). Each is up for 2.6 seconds, 1.2 with Faster, and 0.9 more where it matters: the score, a home game's crowd and tickets, a line of news, your last three, and the table round your place, with what comes next along the foot beside Stop Here, Faster and Pause. It is in the save before it is seen, and nothing after it is. The season is the one Instant gives a game at a time with Pick For Me's team, to the byte; a seven of your own plays the first game of it and no more, as it always has with Skip Ahead. The app left, the focus lost, the phone turned upright, Escape, a controller's B and Android's Back all pause it, until Carry On. A nation's goes to the window's last screen, and a club's to whatever needs you first: a dilemma, which comes up at once with how it has gone so far over it; the halfway transfers, once a season however you come to them, on a page with Transfers and Carry On; with both jobs the nation's Squad Day or a window's end; the season's end, never past it. A dilemma's answer, Announce Squad and a window's Continue carry it on while the club has games left. With both jobs a Test week's club game, which plays itself, is the next result after its Test; stop on the Test, or close the app there, and the club's page plays it and shows its result first. Presses on what it brings up by itself are held for a moment, Escape too (`tapSelf`), so a finger tapping at the run answers nothing, and a finger down on its bar holds the time, so a press is for the result it went down on. Pick For Me picks and Instant plays; `hcSkip` and `clubSkip` still take the longer runs (a year, five years, a list of stops), for the checks. Watch (a view from above) is not built.
- **Team talks as a scene, Watch's live text and a try's flash (the owner, 25 Dec 2026).** A team talk is a pop-up laid out as a dilemma (`src/ui-coach-talk.js`; the words and when in `src/coach-talk.js`): a line on how the match stands, the talk's three choices each with a picture, then on the same card what the dressing room did, one of the seven, and a Morale chip. The words go round by the job's matches (`hcTalkRound`), so two talks running never read alike, and a talk about the title or the drop is given only if the last table bears it out (`hcTalkRode`). At every half time of a match you Play or Watch, for a nation and a club; at full time only when something is worth saying (`hcTalkWhy`: the title or the drop on it, a heavy win or loss, a comeback, a lead lost, an upset, a third win or loss running; about one match in three), else no talk and nothing lost. Say Nothing passes it, once. What a talk does is unchanged (`hcHalfTalk`, `hcComment`, `hcWatchTalk`). A full-time talk still owed is kept in the save (`leftCard.full`). Watch's text (`src/coach-live.js`, shown by `hwLive`) says what happens by name and, between, a hint read from the panel's own numbers: a battle, the plan, the end of the field, a player's good or poor game, who is tiring. A line stays up long enough to read at every speed unless a score takes its place; a hint that a score or a turn in the game would take down before it could be read is not put up (`hwLasts`); a carry's line is not begun when a break, a knock-on, a turnover or a penalty is about to come (`hwSoon`), so those are told as they happen, and one that would only come up with the other side already playing on is not said; nothing in it draws a random number, so the match is the same to the byte. A try flashes once for 1.2 seconds, the match held for it, still under reduced motion. `tools/coach-talks.mjs` (9 to 11) and `tools/coach-watch.mjs` (7d, 7f) check them.
- **Match decisions: the cards (the owner, 26 Dec 2026).** "Like the decisions element, would be good if that was more frequent, like pass out of scrum left or right with gains % increased by that sides wingers ability, freshness etc"; shown a plan with pictures, he said "I like it" to look B. A watched match stops for a card in the panel (`src/ui-coach-watch.js`, "the calls"; the questions, their numbers and how often are the rules', `src/coach-calls.js`):
  - **Your scrum**: Left, Keep Hold and Right, from the top of the panel to the foot as they lie on the pitch, since you attack to the right. The three are of one height. A button has the call, Short Side or Open Side, who it goes to, at most two reasons with what each adds (`Quicker +6`, `Tired −3`; green and a plus, or red and a minus), Riskier on the one lost clearly more often, and its chance of a big gain. On the pitch the scrum is packed nearer its short side with a wide man of yours out on each side and theirs facing, and three ways out of it are drawn ahead: the one under a finger, the mouse, a controller's ring or the keyboard's focus is gold, and stays gold till the run comes, down that side.
  - **A man through**: Go Alone or Pass, each with its chance of a try. He is drawn where he went through, the men he beat behind him, and nothing says how far he gets until it is answered; the way ahead of him, or the pass, is lit as a scrum's side is. Then he, or the one it was passed to, is seen to run.
  - **Your penalty**: the card it had, with Scrum beside Posts, Corner and Tap (four at 568x320, each 44px or more). The scrum is packed there and then, its own card next. Only this card marks the assistant's pick.
  - A call goes on at once, the line under the pitch saying it (`Right It Goes: Fennessy`), and what comes of it is shown about a second and a half later in Highlights, however much of the clock it takes, and said as it comes: who has it, or `Rowbotham is caught short of the line.` A try in its attack says Your Call and what it was on its flash, up two seconds. Full time names the one call that mattered most and the points your calls' attacks brought (`12 of Your 19 Points`), never how many came off; with nothing to say it is the momentum line, as before. A call that is what the match does anyway (he backs himself, the assistant's penalty) is yours too when you press it (`hwLog`), though the match's own log has no need of it.
  - A controller's ring starts on Keep Hold (Up is Left, Down is Right), on Go Alone, on the assistant's pick; B and Escape pause, the card still up. Every card is held as it comes up, so a double tap answers nothing. A screen reader is told the question and each answer in full, then the call. On the smallest phones a button with no room for both reasons keeps the bigger. The page draws no random number and never moves the match. `tools/coach-decisions-page.mjs` checks it all.
  - **What they are worth** (`tools/coach-decisions.mjs`, 200,000 matches a line; the table is in `docs/head-coach/Club mode plan.md`): read well, 2.2 to 3.2 more wins in 100 on top of penalties called well, for a side anywhere from 15 worse on the cards to 7 better; always taking the bigger number earns less than half of that. Every number comes true within 1 in 100. Two marks of the plan are missed, both for sides much the stronger, and accepted: read well adds only 1.2 for a side 15 better (the mark is 2 to 4; it wins 89 in 100 already), and the open side is the best answer at 17 scrums in 100 for a side 7 better and 12 for one 15 better (the mark is 20).
- **Interviews after a match (the owner, 26 Dec 2026: "post match interview can help with team performance / reputation - every so often with questions to the media... the current interview button shows Q&A but with no real point to it", and "have an image or a few different ones for media, journos, bloggers etc").** After about one result in four of those you take yourself (Play, Watch or Instant), at a club and with a nation, somebody from the media asks you one question, in a pop-up over the result: a television reporter, the local paper (a Sunday paper with a nation), a blogger or a podcaster, two faces of each, who take turns and come back. Their photo fills the left (`assets/media`, eight people who are made up), with the question, No Comment and three answers beside it; an answer makes a headline on the same card, and Continue is back to the result (`src/ui-coach-interview.js`). Of the two layouts he was shown this is the first, the big picture; he saw it on the real screens and said yes (27 Dec 2026). One function draws it (`ivInside`). What they ask follows from what has just happened and how things stand, by the save and nothing else: 35 questions at a club (a run, the table against the board's target, a full or an empty ground, a bid turned down, a player left out, a first game, a knock, the end of the season) and 16 with a nation, all in `src/coach-interview.js`; never about something settled already, as a title won or a drop that is certain. Each has three answers, and what an answer does is on it before you pick: the squad's morale for the next game, the club's Reputation and Union Watch a little up or down, a bigger crowd at the next home game, how one player feels, a start promised. None is as good as another at everything. A bold answer comes back with the job's next result, however it is played: "You said a win would pick the music. You won: Reputation Up." No Comment is always there and does nothing. Never two results running, on a result with a team talk, on Kids or at Minis, while Skip Ahead plays, or on a match finished without you. It helps, it does not decide: the same way of answering for three seasons moves a club's finish by less than a fifth of a place and its money by under 0.4 of a W a season, half of what was said for its name is left each summer, and the Call goes by the seasons alone. It took the place of full time's Interview button. `node tools/coach-interview.mjs` holds the rules, and `LIST=1` prints every question with its answers; `tools/coach-interview-page.mjs` holds the pop-up.
- **What a better squad is worth (the owner, 25 Dec 2026).** Instant "seemed to heavily go against me ... even with a slightly better squad"; asked, he chose about 2 in 3 for a squad four or more better on the cards, upsets kept. Instant had been tuned to `simMatch`, where such a squad won 56 in 100, and a club's finishing place hardly followed its squad. Now the gap between the two overall ratings counts for more (`HCM.edge`, `hcmEdge`): level squads split evenly, five better wins 67 and loses 30, fifteen better 84. And level on the cards is level in the match whichever abilities a side has (`HCM.card`, and `HCM.sim` for the other results): Handling wins about twice what Pace or Power does and Stamina half, so against sides level with them South Africa had won 37 in 100 and lost 60, and England 39 and 57, while Fiji won 55. Each nation is now within a few of even, so England's Skip Ahead share goes from 55 to 62 in 100 and Scotland's from 68 to 63. The other results of a coach's season go by the same rule (`simMatch`'s `edge`; a season begun before it keeps the results it had, `job.eg`), and a season's tiredness, which only your players carried, is on both sides (`HCM.load.side`). Cups, Career, the Championship and matches you play are as they were. `node tools/coach-model.mjs` section 1b holds it.
- **(Changed in 1.47 to one line along the top, Club, Squad, Tactics and Finances, each with a list of pages: One menu for Manage, below, and `src/ui-manage-nav.js`.) Club, Team and Squad along the bottom (the owner, 26 Dec 2026: "Screen menu should have club, team, squad along the bottom to free up screen space for each submenu").** Shown two wireframes and then the first of them built, he chose it. Manage's three pages have one bar at the foot of the screen (`.mbar`, `mbarOn` and `manageTeam` in `src/ui-coach.js`): Back, the job's own page (Club, or Nation), Team and Squad, the page you are on lit along its top, and on the right what the page does: Skip Ahead and, in gold, what comes next (Pick Team, Pick Squad, or Club Game First on the nation's page, which goes where Team goes), or the way in and Kick Off. The Club page is what you run, six tiles with how each stands: Money, Sponsors, Staff & Ground, Match Day, the Board, and Union Watch or the nation you coach as well; the club's name, its place and what comes next are over them, with Table and History (`clubTilesHtml`, `src/ui-club.js`). While the transfer window is open a button at the top of the Club page says so, until when, and how many bids wait, which the Squad tab counts too. Team is the team page itself, for whoever plays next, a nation's Squad Day first, and a dilemma waiting before a club's match; with both jobs the three are the side's whose match or squad it is. Squad has Contracts, with how many are ending, and Transfers, with the bids waiting; Back from either is Squad. On its cards the whole face shows, at the card's right. A nation's page keeps its card and its next match. The bar is on those pages alone: what they open has the whole screen and a Back, and so have Squad Day's picking and the close season. Back on Team and Squad is the first page, and there it is Manage. `node tools/manage-bar.mjs` checks it.
- **The team page (the owner, 26 Dec 2026).** "Play, watch, instant should be a smaller slider. It should be watch by default. Have player view and an option to view formation via a toggle. The substitute player column can be shorter to accommodate if needed." Shown wireframes, he chose this one (`src/ui-coach-tactics.js`). At the top, over the right-hand column, **Players | Formation** (and Scout since, below); it stood over the pitch until the bar came. Players is the seven and the bench, as above. Formation is the seven lined up as the tactics have them, with an arrow for the push and the ball's way for the style, and Shape, Push and Style where the bench was. Each is a knob on a line with the usual game in the middle: Defence to Attack, Left to Right, Kick to Run, with Both Flanks beside Push, which puts a knob at each end. They were buttons for a morning; he asked for "alternative UI approaches for the right hand side selections. Sliders?" and, shown four, chose these. The knob goes with the finger and picks the stop nearest it on the way; a tap on a stop, a key or a controller picks one too, for each is a button. Under the rows, what the assistant has seen of the other team ("Their right side is weak. Push left.") and what the choice just made does. A push left on from the last match that is the wrong way for this one is said on the pitch as the page opens, till it is changed. Its two columns and its margins are the watched match's ("Have consistent width - use the bottom screenshot as the standard"): `--side` in `styles.css` is the right one's width on both, what stands at the top is over it on both, and `node tools/coach-watch.mjs` checks that they line up. In the bar under that column, one slider, **Play | Watch | Instant**, and **Kick Off**, the page's one yellow button. The slider is kept with the job (`job.layer`) as it moves, and is on Watch until it is moved: every job saved before this said Play, chosen or not, so Play counts only where it has been chosen since (`job.chose`). With it on Play, what a choice does is said for your own men ("More of your runners on the left."). Two players side by side on a short phone have that end of the bar as well, and the slider and Kick Off are away till the two are done with. Kids have the slider and no Formation. In a match being watched the same three rows are its Tactics, any of them changed at any time, with whether they are working under them ("Working: 4 line breaks out wide.", counted since that push came in; on Centre, which favours no side, every line break) and the push drawn on the pitch.
- **Tactics (the owner, 26 Dec 2026).** "Formation should allow basic tactics ie attack, neutral, defence. Push via a certain area - left right central flanks. Pass v kick v run." A shape (Attack, Neutral, Defence), a push (Left, Centre, Right, Flanks) and a style (Pass, Kick, Run), kept on the job from match to match (`job.tac`, `hcTacSet`), a club's apart from the nation's; never on Kids. They came to Watch and Instant first, by the owner's choice, and to matches you Play the same day (next). Instant and Skip Ahead play with them from kick-off. In a match you watch, any of the three changes at any time from the next phase, as often as you like (`hcWatchTac`; until then it was four plans, two changes a half), and the next match starts with what the last one ended on. Attack opens the game at both ends and Defence closes it, so one suits the better side and the side behind late, the other the weaker side and the side ahead. Left and Right send half your carries down that side, worth about 3 more wins in 100 at the other team's weak side and 3 fewer at its strong one, which each fixture has from its own seed (`hcTacTip`: push left, their right side is weak). Flanks sends four in five out wide, down either side, where two in three go anyway, with what Play Wide brought and cost. Kick and Run are Kick for Territory and Keep It Tight as they were. The default moves nothing: every match on it is the one there was before, event for event. No one choice wins by itself between level sides; a sensible coach, who pushes at the weak side and changes shape by the score late on, wins about 4 more in 100 than Instant on the default. The rules are in `src/coach-model.js` (`HC_TAC`); `node tools/coach-model.mjs` section 6b and `node tools/coach-watch.mjs` section 5b hold them.
- **The scout's report (the owner, 26 Dec 2026: "Pre match scout report to help decide on tactics").** The team page's third view, Players | Formation | Scout (`src/coach-scout.js` the rules, `src/ui-coach-scout.js` the page), at a club and with a nation; never on Kids, who have no tactics. On the left the next match's other team: how they stand, their five abilities against your seven's as picked (the card's 40 to 99, the better lit with a triangle) and their stars by shirt. On the right the pitch in three as you attack it, their weak side lit with an arrow; a plan, one of each tactic; why, in a line or two; and Use This Plan, which sets them as Formation's lines would. The plan says only what the match model was measured to pay (`HC_SCOUT`): a push at the weak side about 3 more wins in 100, Attack for the quicker or fitter side and Defence for the slower about 1 for each step of it, Run for a side well short of pace; Kick was worth nothing to anybody, so no scout says it. A club's scout knows more at each level: the abilities and the weak side, then the stars, the shape, the style, and what the plan is worth, and Staff & Ground says so. A national team has it all. `node tools/coach-scout.mjs` plays every plan against the default tactics and holds what the report says it is worth to what it is.
- **Tactics in a match you play (the owner, 26 Dec 2026).** The same three, for your own men (`src/play-tactics.js`; `M.tac`, from the job as it kicks off). The ball, the stick and every choice stay yours: they are how the men you are not steering line up. Attack has your runners up close behind the ball and your last man further back without it; Defence has them deeper, and without the ball nobody kept back and the line a stride off. Left and Right put more of your runners that side, Both Flanks spreads them, Run brings them closer in, with half the knock-ons from your passes, and Kick sends a third man after your kicks. The other team's weak side is this fixture's own, as in Watch: pushing at it, a tackle down that side holds you a little less often, and at their strong side a little more. On the default nothing is read, so every other match plays as it did, draw for draw; never on Kids, never for the other side. `node tools/play-tactics.mjs` holds it, and `tools/CHECKS.md` has what each is worth.
- **Photos for every scene (the owner, 26 Dec 2026: "Make sure all images in the game are updated via gamma including things like stadium upgrades").** The pictures still drawn in code gave their places to photos made with Gamma, as the club's dilemmas had: each step of the ground in Facilities, now and next (`assets/ground`: the stand, the pitch, the training centre and the medical room, a cell a level and one while it is built), every choice of the career's dilemmas and stories, and the team talks (`assets/scenes`). One reader draws them all (`src/photo-strips.js`), in the club's colours: the shirts, the stands' roofs and the post pads are royal blue on the photo and nothing else is. Your Ground keeps its model, which shows any mix of levels. Kids, Minis and Juniors keep the drawings for the choices, as the people in the photos are adults; the ground's are for all. A drawing also shows if its photo cannot be read. `python3 tools/scene-photos.py <folder>` cuts them from the sheets, which are not kept here.
- **The pause card (the owner, 26 Dec 2026).** "On the pause menu. Tactics and skip should be above the sound toggles which should be smaller." Resume; then Tactics, in a match you coach, beside Skip to Full Time; then Sound, Commentary and Hints as three small switches in one row (Hints was a row of its own with On and Off; two players have a switch each); then the camera, and Quit Match at the foot. Tactics opens the three sliders on a card of their own; what you change counts from the moment you are back, and for the next match too. Every way out of the card is back to the match.
- **A club's contracts (the owner, 25 Dec 2026).** On their own screen (`src/ui-club-deals.js`), from Squad, as Transfers are (in the close season, from its tiles). A tap on a player only shows them. In the last year of a contract a player signs for a year or two more at any time; one that has run out is Let Go or 1 to 3 Years, changed as often as you like until the season starts; Release asks first, with Keep where the finger is, and can be undone. `node tools/club-deals.mjs` checks it.
- **Squad (the owner, 26 Dec 2026: "From squad I should be able to click on the player and see them, their mood / profile and contract status. I should be ok to release from there or renew contract").** Shown wireframes first (`src/ui-squad.js`). One of the bar's three pages, both jobs: a photo card for everyone in the seven shirts' columns, all in view with no scroll (five deep at one shirt may, on a phone, over the bar), with the Overall, form, a young one's potential and one line, the most pressing thing about them: called up, a knock, tired, a low mood, else how long the contract has left (Ending in gold), or a nation's caps. A tap only shows: the player's panel comes up over the side of the page away from the card, with the photo, age, Overall, character, mood and why, and the contract. The contract is the Contracts page's own part and rules (`cdSide`), so a year or two more, who stays in the close season, and Release, which asks first with Keep where the finger is and Undo after, are the same in both places. Full Profile is the player's page, and Back from it has the panel up again. Escape, a controller's B, its × and a tap beside it put it away before Back leaves the page. Squad Day's picking is as it was. `node tools/squad.mjs` checks it.
- **Two transfer windows, and staff and building all season (the owner, 25 Dec 2026).** "Upgrades to squad should be in transfer windows twice a season, but upgrades to staff and stadium facilities can be at any point during the season." The summer's window is as it was (four signings, until the season starts). The second opens once half of your games are played and stays open for three more (`CLUBT.mid`, `clubWindow`): two signings, one bid at most, a shorter list, drawn as it opens so nothing done while it is open moves it. The wage limit counts only the games a signing will be paid for. The Transfers tile says the round it is open from or until. Staff have five levels, as the facilities do ("Five levels of scouts and medic etc should be there too"); the three there were are now 1, 3 and 5, with the same effect and cost, and a save carries over. A member of staff moves a level at any time, counts and is paid from the next game, can be put back until then, and moves again after five games. A step of the ground is paid for at once and takes 2 to 4 games (`CLUBW.build`), the season's end at the latest, with scaffolding on the picture and Finished on the tile. The academy goes by the scout of at least half the season, so nobody is hired for the last game. Automatic stops once for the halfway window, with Transfers and Carry On.
- **Picking the team (the owner, 25 Dec 2026).** "Show the squad with their headshots as well when picking the team"; "a separate sublist that pops out that you scroll down on. At the moment it's scrolling along the bottom ... it's not obvious"; "I then want to click on a player to look at their stats ... It just selects suggested subs". The team sheet, a nation's and a club's, is the seven on the pitch and a panel beside them whose list is the one thing that scrolls (Play, Watch and Instant were three buttons under the pitch until the slider, below). Nobody shown, it is the bench. A tap on a player on the pitch shows him there: photo, name, shirt, age, fitness, form, potential, his rating at that shirt and his five skills, and, where another shirt suits him better, which ("Out of Position · Best at Winger: 87"). Under him, Who Could Come In: the bench, the best at that shirt first, whoever cannot play last with why (Knock, Called Up), then the other six under Swap Shirts. A tap on one puts the two side by side and changes nothing; the yellow button (Bring On, Swap Shirts) does it, with Undo. A bench player shown lists the seven shirts, his rating at each. A drag still swaps as it is dropped, a finger up or down the list scrolls it, and a controller's ring and the keyboard go everywhere a finger does, and are never lost as the panel changes. A double tap on a player leaves him shown. The photos (`src/squad-face.js`) come from one sheet, which one from the player's own id, so his face never changes; a bigger sheet is one table to edit (`SQUAD_SHEET`). They are adults, so Minis, Juniors and Kids have the shirt instead. The pitch's seven have them too, with the shirt's number on each (`SQUAD_SHEET.pitch`), and so has a player's own page. The sheet is 48 people made up for the game with Gamma's image tool (the owner: "Photo, make more"), four men and four women of each skin tone, cut by `tools/squad-sheet.py`. `node tools/coach-sheet.mjs` checks it. The season's paper shows its top player with the same photo, and the shirt for the same three (the review of 25 Dec 2026: it had another man, and a man's photo for children).
- **Out of position (the owner, 26 Dec 2026: "Pick for me should show if out of position but net positive").** A card on the pitch says it along its foot in words, with what the side gains or loses by it in rating points today: the ratings at the shirts that changed hands, less those of the seven Pick For Me would name with everyone in his own position (`hcSwitches`, `src/coach-squad.js`), so it agrees with what the panel offers beside it. Players who moved because of one another are one switch, so each card in it has the same number. Cover, in place of a number, on a shirt nobody free plays. Pick For Me only does it for a gain, with nobody left on the bench who plays there and is as good there, or as cover. Until then about one in four of its switches was no gain on the day, level or up to 4 points down, to rest somebody; a rest is now by somebody whose own shirt it is, so in a window's fourth Test two of the seven are Tired where 1.8 were. It also finds a change it used to miss, one of the seven across with the next of his own shirt in for him. Results are as they were: over 7,200 Tests 47.7% won (47.6% before), over 12,960 club games 45.2% (45.2%). Your own picks say what they cost. Nothing on Minis.
- **A player's skills on his rating's scale (the owner, 26 Dec 2026: "Yes, 40 to 99").** A nation's and a club's players show their five skills on the 40 to 99 their rating is on (`hcShown`, `src/coach-squad.js`), where a man rated 76 had read Kicking 13. It is only how a skill is shown: matches, training, growth and saves read the 1 to 99 underneath. A gain or a loss shown is the difference between the two numbers on the screen (`hcShownMove`), so the page always adds up. My Player's own skills, the free career's, stay on 1 to 99.
- **Leagues (the owner, 26 Dec 2026).** "I'm in national league 2 north it's unclear what the structure look like. Let me see the league above and what's happening nationally so I can see what progress can look like"; built as the picture he approved. A club's **Table** opens it (`src/ui-club-leagues.js`): on the left the ladder, the top league first, each with who leads and how many go up, yours in gold with where you stand; on the right the league tapped, its whole table with a line for the places that go up and one for those that go down, and what it brings: its average rating, usual crowd and money a season (none on Minis or Kids). It opens on yours, with Results beside Back. Every table is the true one for the round yours has played (`clubTable`), and nothing is saved. In the lowest league there is no line for going down, as none of its clubs has a league to go to (`clubMoves`). A nation keeps its own table page.
- **Training (the owner, 26 Dec 2026).** "Incorporate training ie the training individual games for focused player or team improvement"; shown a picture, "Yes build all". One session before each of your games, a club's or a nation's, from the Training button in the bar of Team and of Squad (`src/club-train.js`, `src/ui-club-train.js`): five Skill Games, each for the skill it is about (Kicking; Create a Gap, Handling; Cones, Pace; Tackling, Power; Defend a Breakaway, Stamina), and Rest Day. For **One Player** the stars are worth +0.3, +0.6 and +1 of that skill as the pages show it, for good, never past the potential left or the most they can reach there, and taken off the potential as a year's growth is; for the **Whole Team** a little of it in the next game only (+0.4, +0.7 and +1.2, never more than a good talk). **Play** is the game itself, one go, and the session is had from the moment it starts, its stars given and saved as its result card comes up; **Coach Takes It** is one star or two at once. Rest Day is a little Stamina for the next game, and tired players a step fresher. In Skip Ahead, Next Game and Automatic alike, the coach takes it at one star for the player you last picked, or while they cannot gain from it (at their limit, hurt, gone) for whoever has the best use of it, before each game you have not had a session for; with nobody ever picked, nobody trains. A season of three-star sessions is worth less than any one step of the training centre (0.2 to 0.7 on the best seven's Overall, against 0.8 to 1.9), and never lifts a player past what the centre lets them reach. A lift for the team is in the match however it is taken, one watched and its calls too, beside whatever you told the press. How it works is behind the page's ?; the page has only the numbers. The youngest have no Tackling, as everywhere. Fixed with it: a half-time talk that moved the mood lost the Stamina a dilemma's rest had given.
- **Sponsors, match-day ideas and fundraising (the owner, 25 Dec 2026).** "Managing felt hard to be able to turn a profit. Looks like ad revenue was automatically decided. I wasn't involved in signing anything or anyone." Asked how money should come in, he chose sponsors to sign, haggling, match-day ideas and fundraising, and "Small profit". The ad boards' own money is gone. Before each season three places are for sale, the Shirt, the Ad Boards and the Ground's Name, with three offers each (`src/club-sponsors.js`): Steady, Win Bonus and Big Finish, one to three seasons, fixed as signed. Each offer can be asked for more once: 10% with a 75% chance, 20% with 50%, 35% with 25%; a no to the bigger two can end it. A place nobody signs goes to its steady offer for a season. Until the first game the Sponsors tile is yellow while a place is free, and Skip Ahead says what becomes of it before you press. Match Day has the tickets, an idea for each home game (money, crowd or morale, then three home games' rest) and three fundraising events, once a season each (`src/club-events.js`). For a day it was the only way to the ticket prices, and it opens on the ideas: "The money management piece from the ground ticket sales has gone missing. Put it behind the money button and facilities" (the owner, 26 Dec 2026). So Money has a `Ticket Prices` button that says the price, with Back to Money, and Staff & Ground a Tickets view beside Facilities, all year round (`clubWorksOpen('price')`, `src/ui-club-works.js`). He had found it by then: "I found the existing ticket prices detail but could be more obvious". So the Club page's own Match Day tile says `Tickets: Normal`, in gold (`evPrice`, `src/ui-club-events.js`). Money shows who has signed and the likely figure at the season's end. Over three seasons at 56 clubs, counted in the level's own unit (a season's wage bill is about 14), with the crowds as they are since 26 December (below): hands off, a club that beats what the board asked by three places or more makes 7.4, one within two places of it 2.0, and one that misses it by three or more loses 1.1; looked after, they make 10.2, 3.7 and 1.5 (the first season's backing, below, is in it). The wage limit is 90% of last season's income (it was 85%, when the boards paid more by themselves), and a new club starts with a little more, so a first season does not dip under nothing before its prize money.
- **A gentler first season (the owner, 25 Dec 2026).** Asked how hard money should be in a first season at a club, he chose "Gentler": "Sign sponsors and use the match-day ideas, and nearly any club ends season one with a small profit. It gets harder from season two." The board backs a new coach for that season alone (`job.back`, `CLUBM.back`): 1.5 of the money unit, about a tenth of a season's wages, and what a dear squad costs over its level's usual, paid with each home game and shown on Money as First-Season Backing. The dear squad's part used to be in the opening money, so the books read as a loss for wages the coach never chose. Looked after, 78 of 84 clubs end the first season in profit (64 before). It never counts towards the next season's wage limit, and there is none on Juniors, Minis or Kids. `node tools/club-money.mjs` section 5b and `tools/club-sponsors.mjs` section 8 hold it.
- **The other clubs, in the round (the owner, 26 Dec 2026).** "Allow me to scout and shortlist players outside the window by searching for position for example. Other clubs should be more active with transfers and bids. News about other clubs and major transfers and rivalries should be mentioned ongoing"; "a wider range including foreign players once in a higher league"; "Certain scout and reputation level unlocks local then continent then worldwide players"; and of Skip Ahead, "Stop at big games". The rules (`src/club-scout.js`, `src/club-moves.js`, `src/club-news.js`; `tools/club-world-live.mjs`):
  - Every club has two players at each shirt who last from season to season, drawn from the club's seed; the save keeps only who has moved. A search finds 8 to 18 of them by the scout's level: Local always, Continent at scout and reputation 3, Worldwide at scout 5 and reputation 4. Up to ten go on a shortlist, at any time.
  - They live by the rules your own players do: they stop at 33 to 37 by the same chances (`HC.retire`), fade from 31, and ask what the club's reputation takes off a wage (`clubAsked`), with the premium for each league they would drop. The wage limit and every price you settled the summer by hold for the season, whoever signs whom as it starts.
  - **On Transfers** (`src/ui-club-market.js`, built as the pictures he approved; `tools/club-market.mjs`), open all season: Search, Shortlist and Bids, the last two with how many. Search's Position, Where and Age each open a card: your best's rating at each shirt, and what opens a place beside where you stand. Whoever is picked is beside your best, line by line. With no window open Add to Shortlist is the page's yellow button, and once on the list a dashed Sign says when; a row still says who you could not pay for. In a window it is Sign, with the second tap as before, and a bid has Accept, Ask for More (once) and Decline. A shirt's name on Squad opens Search at it.
  - The clubs of your league and its neighbours make 8 to 12 transfers a summer and 3 to 5 at halfway, sometimes of a player on your shortlist, which says so first; no league drifts for it over 20 seasons. They bid for yours 1 to 4 times a summer and up to twice at halfway, and can be asked for more once a bid. Buying to sell on makes nothing.
  - Each club has a rival, the nearest in its league (its county, then its part of the country: `CLUB_PARTS`, `src/competitions.js`), said in the news as each season comes. The two games with them are derbies: a bigger crowd, and a little more riding on them for the squad's mood. With nobody near in the league the rival is only the closest in the table, and the word is **Rival** and not Derby. Skip Ahead stops before each and before each late game that can settle promotion, the title or going down while you are in the race for it, until its card has been answered or put away. **Decider** is only a game where a win or a defeat settles it for certain; one that only could is a **Promotion Race**, a **Title Race** or a **Relegation Battle**.
  - **On the pages** (`src/ui-club-news.js`, built as the pictures he approved; `tools/club-news.mjs`): a line of news on the Club page over its tiles, the latest piece and how many are unread, and behind it the News card with the season's last thirty, in a list that scrolls inside the card. The line leaves out that the derby is next: the word **Derby** beside the next game says so, there and on the team page, and beside the round on a result, by hand or in Skip Ahead. A result in Skip Ahead has one line of the league's news where the phone has room for it. Next Game's card names a big game, and Game by Game stops before one with a card over the Club page: which game, the two sides with their places and points, what it settles, and **Let It Run** or **Pick Team**. The card comes up by itself, so every press on it is held for a moment, as on a dilemma; Escape leaves the Club page.
- **Crowds that follow how the club does (the owner, 26 Dec 2026).** After several seasons: "crowds need to be changed because they're not filling enough. You're upgrading the stadium, you're not really seeing much change because of it. I think they should fill faster for overachievement, and that will drive revenue", and after a promotion or two he was "treading water financially". Asked how rich success should make a club, he chose "One big step a season". The crowd was the level's own, a fifth more in the top three and a sixth less in the bottom three, so the best side in England's first league drew 180 to a ground that holds 300: two new stands in five had nobody in the new seats all year, while each promotion doubled wages, staff and upkeep.
  - **The following** (`job.fol`, `src/club-works.js`): how many come, against the level's usual. After each of your games it moves a tenth of the way to where the table puts it: a tenth more people for each place above the board's target, a twentieth fewer for each below, from 80% to 160% of the usual. A place counts for more in a league of under twelve, a board that asks for more than mid-table never makes a crowd harder to please than that, and a season's first five games move it less. It is kept from season to season and goes up a league with the club. Nothing bought moves it, and the sack starts a new club at the usual. Minis and Kids have none.
  - **Where it shows:** a home game's result (`Home Crowd 162 of 300`, or `Home Crowd 300 · 96 Turned Away`); the Club page's Staff & Ground tile, a bar of how full the next home game will be, in gold as `Ground Full · 96 Turned Away` while a bigger ground would let them in, and a tap then opens on Capacity; Capacity itself, with the next home crowd and a season's tickets now and a step on, the same twice where nobody is waiting; and Crowds on the Money page.
  - **The ground in a match** (the same words of his: "not really seeing much change because of it"). Every club match was in one small ground, whatever had been built. Now a home match is in yours (`clubGroundSeen`, `src/club-works.js`), as full as the crowd that came, your people nearly everywhere and theirs at one end; an away match is in the ground that league needs. Watched from above, the stands stand round the pitch (`hwStands`, `src/ui-coach-watch.js`): a line of people at a rail, then a deeper stand on every side for each of the five steps, with the crowd on its feet for a home try. Played, and in the replays and close-ups, the five are the pavilion and the trees; a small stand either side of it; low stands down both sides; higher ones, roofed at the ends too; and two tiers all the way round (`DAY_CLUB_GROUNDS`, `src/grounds.js`), each a little louder than the last.
  - **What it does,** measured on careers of ten seasons, before and after, with coaches who build the ground first: in a new stand's first year 24% to 48% of the new seats are filled (9% to 35% before), and one new stand in eight has nobody in them all year (it was two in five). Beating what was asked by five places or more leaves 8.4 units a season (6.0 before), which pays for about one big step. A club that does as it was asked about breaks even before its match-day ideas and fundraising, as it did, and a bad season ends in the red as often. `node tools/club-crowds.mjs` and `tools/club-sponsors.mjs` section 8 hold it.
- **Past the plateau (the owner, 26 Dec 2026).** "I've plateaued a few times where I've been unable to attract better players to be able to build and go beyond ... I actually got demoted, even though my facilities are 4 or 5 out of 5, my staff are 4 or 5 out of 5." Asked what they should bring, he chose better players who want to join, his own players growing and stars from the academy, still at a premium to drop a league, and about ten seasons for the six promotions when a club is run well. Until then staff cost more than they gave, the training centre grew players faster but never higher, and a good name saved nothing on a renewal: a club that built and hired all it could ended lower than one that only bought players.
  - **Reputation:** players ask 15%, 28%, 40% and then 50% less, to sign, to renew and for a new deal (`clubAsked`, `src/club-works.js`); those a league above still want at least a quarter more than their wage; the best free agents are up to 9 points better than the usual best. Fees and bids go by quality alone, so buying to sell back still never pays.
  - **The training centre:** players grow 10% to 50% faster and past the league's own level, by up to about 8 on their Overall, still under the club ceiling (`CLUBW.high`, `clubDevRow`), so by less near the top. Its page says the Overall they grow to, now and a level on.
  - **Real talents:** the scout and the training centre each bring one from the academy some summers, 15%, 30%, 60% and then every one (`clubTalents`): 20 skill points a skill better than the usual and three stars.
  - **Staff** cost 0.5 to 1.3 of the money unit a role, not 0.5 to 3.
  - **Retirement:** a club's players stop from 33, half of those left at 35, and all by 37 (`HC.retire`), and decline from 31 rather than 30. Nobody stops at 28 to make room for the academy any more: one whose contract has run out is yours to renew or let go. A nation's players stop after a season at 33 to 37 (31 to 35 before), Kids' after 33 to 35.
  - **What it does,** 24 clubs of 16 seasons each on Instant, England, the league they are in after 5, 10 and 16 seasons (of 7): building and hiring all it can, 2.5, 4.5 and 5.6 (2.1, 2.8 and 3.2 before); played or watched well, 3.4, 6.5 and 6.8 (3.0, 4.0 and 5.0), in the top league by season 10 at the median; signing players and building nothing, 2.7, 4.1 and 4.3. A club nobody looks after is where it was (3.0 and 3.2 before, over 48), and one that plays badly still ends two seasons in five in the red. `node tools/club-works.mjs` sections 3, 8c and 10b hold it.
- **Played start to finish (the owner, 25 Dec 2026: "Play it and fix faults").** Matches, a club, a nation and the rest, in English at 844x390, 667x375 and 568x320. Beside words that were cut and buttons under the edge, it settled these.
  - A home game's result says who came and what it brought, beside Won or Lost: `Home Crowd 150`, `Tickets +479 · Sponsors +260 · Barbecue +70` (`clubRecordGame` gives the day, `hcLast.day`, `clubDaySay` the words; the full money game only, so nothing once Kids is on). It takes no line from the news, where a man hurt is told first. With one game or Test skipped, Skip Ahead says who it was against and the score.
  - The corners played after it (26 Dec 2026): in a league of odd size the round a club sits out is said on its hub (No Game in Round 2) and the table counts it (`clubLastRound`); the season's paper names whose a player's new record is; a coach relegated and then sacked is told the three clubs are two levels down; golden point on Watch says the first score wins; Start Fresh on the nation's hub goes back to Manage, as the club's does; and the season's end names the league you go to (Counties 1 Surrey/Sussex · Up to Regional 2 Thames).
  - And in a match and the rest: Metres Made counted ground nobody had run (the Drop Goal label runs the real step half a second ahead, every frame: 500 m where 46 were made), so every card and the half-time advice read it through `metresMade`, never `stats.gain`, whose total the pinned matches hold; Golden Try stays on one line and says Next Score Wins; a lost final says Final Lost, never Out; a duel names the Difficulty as Settings does and passes the phone only when it changes hands; a ring always shows on the half picked; and what opens from Settings says Back to Settings.
  - The Locker fits all five sizes (its Back was under the edge at 320 tall); a locked ball or boot shows the pips its feat must have, one for Bronze and two for Silver, and a locked Legend its Golds in words, so nothing is told by colour alone. A cup, a league or a Triple Crown won shows its trophy beside the shirt as the season ends: My Player's, a club's and a nation's (`trophyMarks`).
  - The first players' sizes left out Safari's 844x340 and 667x320, where a link is played with the address bar up. There My Player's page ran under the edge, at 568 wide Play Match did, and a season's end hid Continue: all fit now, at their fullest (`tools/career.mjs`, pagesFit).
  - Then every scene was swept at those sizes. Start Career, Announce Squad, Take the Job, Save Club, Start Season with both jobs (at 844x390 too), a skill game's Back and a child's full time with five medals sat under the edge: rows closer and titles smaller, nothing moved (the end of `styles.css`, and `practice.css`). At 568 wide New Player and Pick Your Club keep the columns every other size has, and Announce Squad stays on the screen while its list scrolls. `tools/short-phones.mjs` asks it of every menu at five sizes on GitHub; the pages meant to scroll to their button are named in `tools/lang-screens.mjs` (`FIT_OK`): Create Team, Create Your Own Club, and Add Your Team's colours at 568 wide.
  - Half of the other clubs' players a list shows ask what the level usually pays (`CLUBT.usual`, never the money there is, so nothing you do moves the list), and those who can be signed come first: over 112 clubs a coach's first summer showed six and all six over the wage limit at 57%, now 47% (39% have nobody listed anywhere who fits). In a coach's first season the wage limit has the dear squad's cost on top, as the board pays it: 4 clubs in 112 were handed over past their own limit. Money says what the board adds before the first game.
  - Watch never tells a line of play once the other side plays on (`hwSoon`, `HW_LIVE.soon`), and a penalty kicked out or tapped has its own words.
  - A talk's picture is how it landed: what was said where it lifted them, else the quiet room (`talk.flat`).
  - With both jobs, the club's first close season says `You Coach England Too`, and the nation's card says after which of the club's rounds its next Test comes until it is next (`clubNatWhen`). Squad and Table are the job's whose page you are on, as the title over them is: the Club page's the club's, the nation's page the nation's (the owner, 26 Dec 2026; with both jobs they had opened the club's under the nation's name). The Call says what Not Yet does before it is tapped: Union Watch down to 60, and the Call again at 100.
  - A nation calls a coach who has shown it in the top league (the owner, 26 Dec 2026: England wanted him "whilst I'm still in the second division, which is not realistic"): Union Watch passes 70 only with a season there finished in the first four, a title among them (`clubUwShown`, `CLUB_UW.show`), and each league lower holds ten less (`clubUwMost`: in England's seven 20, 30, 40, 50, 60, 70, 70), marked on its bar. The Call comes at the end of such a season, once the bar is full. A save from before the rule has its bar brought down to its league's and a Call it had not earned taken away; a nation already coached stays (`clubUwClean`, `src/club-call.js`).
  - Full time puts table points beside the result, or over the medals, so Continue shows on every phone with the highlights' buttons up. On Fire says whose, a level knockout says Tries or Toss, and the scrum's Set waits while Good Timing is up.
  - A list a page scrolls to is a stop for a controller's ring (`data-scroll`), or its end is never seen: a championship's and My Player's table and results, and the Locker's achievements. Up and Down go to what is right there, however wide or far to the side its middle is (`navOver`, on every screen): a Back in the corner over a wide list, Cancel under Make Room's last row. Left and Right take the same row first, whose middles may stand a little apart (No. 7 beside No. 6 on the match-day sheet). A list with controls inside it is not itself a stop: a championship's rounds are, or the round's stats line where it has one. A championship's page starts the ring on Play Match.
  - A key held down asks and never confirms: `Tap Again to Sign`, Start Fresh and the rest need a second press (`confirmKeyAt`).
  - One style name must not serve two things: the news story's `.press` changed the letters of every button held in a match, and the control words' `.chip` made the tables' slim colour bars 44px blocks. The story is `article.press`; the bar undoes the chip's box.
- **The store and the save.** The Full Game's (`coach`), with year 1's Championship free on every tier. A locked job marks Manage and Manage opens the Unlock card (closing Back to Head Coach); a locked career marks Career alone, so neither hides the other's free start. The job is its own save field, `coach`; a save without one loads as it did.

The rules and every number are in `src/coach.js` and `src/coach-squad.js` (`HC`); `node tools/coach.mjs` checks them, `node tools/coach-skip.mjs` checks Skip Ahead, and `node tools/season-run.mjs` its Automatic.

## Star Traits

A few men with something special, as FIFA's players have traits. A team's 5s bring them and your career player earns them. Like Stamina and the arcade, they only act in matches you play: AI v AI, the demo, practice and the balance tools are unchanged. `node tools/traits.mjs` pins seeded AI v AI, demo and tool matches between star sides to the build before traits (30e13e2), and the same comparison over AI v AI, `simulate()`, the demo, two drills, a tool's match and an arcade match between sides with no star matched that build exactly when traits went in.

- **Burst** (Pace, the wing, No. 7). Sprinting, 8% more top speed at full burst and 40% more acceleration.
- **Crunch** (Power, a forward). His made tackles: 15 points more chance of a Big Hit and 5 more of jolting the ball loose.
- **Hand-Off** (Power, the centre, No. 6). A tackle on him holds 80% as often (an ankle tap from behind as ever), and every one he breaks is a Fend: he keeps his speed. Not in Minis, which is tag rugby (Gordon, 24 Dec 2026: "lose it from minis"): no side has it there, on the pitch or on its card, and a tackle broken clear, which still keeps his speed, has no Fend over it and no arm out.
- **Safe Hands** (Handling, the scrum-half, No. 4). A knock-on at the catch a tenth as likely, and his offloads go astray 40% as often.
- **Long Boot** (Kicking, the fly-half, No. 5). His tactical kick lands where the cross says, then runs on twice as far; his side's penalty kick to touch goes 10m further; he takes his side's conversions and penalty goals, with a band 35% wider.
- **Engine** (Stamina, a forward). He feels 15% of the Power and pace his side loses over a half, and his sprint drains the meter half as fast.

Who has them:

- **Teams.** Each ability at 5 brings its trait, each on its own man; Power brings two. Which forward carries Crunch or Engine follows the team's name, so a side keeps its stars from match to match. England and Pretoria: Crunch and Hand-Off. France: Burst, Crunch, Hand-Off and Engine. Ireland: Safe Hands, Long Boot and Engine. Scotland: Burst. A team you make or import has them as soon as it has a 5 (12 points buy three 5s: four stars at most). Nothing is saved: they come from the abilities, so every old save has them.
- **Your career player.** Each at 80 in its skill, Hand-Off at Power 90, on him only. In a career match his shirt is his own: a team star that would wear it moves to the next shirt that fits. His traits come from his skills, so nothing new is saved either.

Showing them: a small gold star on each star's shoulder in the top view (not on your career player, who has his own star); one line on the team card under the ability rows naming them (three or four take a second line at 844 and 667 wide); and when a trait decides a moment, its name over the man. A moment it decides is one that would have gone the other way without him, read off the same draw: a Big Hit or a jolt only Crunch made; a tackle Hand-Off broke, or one that broke anyway and was a stumble without him and is a Fend with him; a catch or an offload that would have gone astray without Safe Hands. A Long Boot's kick, a Burst sprint and an Engine sprint late in a half always are. At most one every 4 seconds of play for each man: about 9 a match France v Ireland.

**What they are worth.** Measured as Stamina was: seeded CPU v CPU arcade matches, 2-minute halves, Normal, the same side at both ends with its stars kept on one and taken off the other, played both ways round on the same seeds, 2,000 matches a row over two seed sets (`node tools/traits.mjs --balance`, then again with `BAL_SEED=77000 BAL_STEP=104729`). Sides score about 4 points a match here.

- France's four stars: +0.55 a match (se 0.16; +0.70 and +0.40 on the two sets), won 46%, lost 39%. Ireland's three: +1.04 (se 0.17; +1.18 and +0.89), won 47%, lost 38%. Pretoria's two: +0.25 (se 0.13). All six on one side: +1.73 (se 0.18), won 53%, lost 35%. Never decisive: a side with every star still loses a third of its matches to the same side without them. The brief's aim of a few points a match for three or four stars is not met with the computer at both ends; France's Burst and Engine wait on sprints the computer seldom makes.
- One star on a side of 3s (first seed set, then the second where it ran): Long Boot +0.8, Hand-Off +0.4 and +0.3, Engine +0.3, Safe Hands +0.1 and 0.0, Crunch +0.1 and -0.1, Burst 0.0 and +0.1 (se 0.16 to 0.18): only Long Boot clearly counts on its own. Burst and Engine act mostly on a sprint, and the computer seldom sprints, so they are the player's: with the harness's player at the controls (Normal, duels live, 200 matches a row), France's stars add about 2 points a match to his margin (+17.8 to +20.0, se 0.8) and the computer's France about 0.7 to its own; Ireland's about 1 and 0.6.
- A stronger set (Hand-Off 0.72, Crunch 0.2 and 0.06, Long Boot 1.4 and 2.5, the rest a step up) moved France, Ireland and all six by nothing measurable (+0.8, +1.1 and +1.6 over 600 matches), so the gentler set stayed.

Tuning lives in `TRAIT` in `src/traits.js`; `node tools/traits.mjs` checks it.

## Skill Games

The home's **Skill Games** (Skills Mini Games until 2026-11-11, Training Drills until 2026-11-09, the Training Ground's own screen before that, and before that Practice Ground) is PR #14's ten games (its Training Ground) on the step its box opens: seven tag and handling games, each a drawn picture and a name, with How to Play, then **Contact Games (U9 and Up)** with the coach line, and **For Grown-Ups**. Every game is short, has a ready card with one line on what to do, shows 0 to 3 stars on its result with a short line on what worked, and offers Try Again, Watch How, Next Game and Back to Skills. The career's **Train** keeps its name: it trains his skills, and its game's card reads Training. Games never write the settings, the tutorial memory or a championship. Two saves a game can cause: `drillSeen`, the first time this device sees its Watch How, and the Locker's, a game's first three stars counting toward Star Pupil (its Gold is three stars in every game the player can see: all ten, the nine a Junior sees, or the seven the youngest see), saved as the game hands back the player's own settings (see Locker).

**The rule: the technique is how you win.** There are no lessons and no reading before play. The right habit earns the stars and a line afterwards says what worked. Grown-ups get the explanation in the For Grown-Ups panel on the same screen.

- **Tag Chase** (`tag`, Pace). New. Six reps, taking turns. Keep: you carry for the line while a tagger stays in front of you wherever you run, until you are close, then goes for you, reading the way you have really been drifting (`DRILL_TAG.keep.read`) and leaning after you as they come (`track`): change direction as they go and they run past; keep on your line, or wiggle before they go, and they pull your tag. On the first rep they go early enough (`trigger`) for a dodge 0.8 s after they set off to work; after that the reps get harder (below). Pull: a carrier runs for your line: reach a hip and tap Pull Tag. From the front you can't reach a hip, a missed grab costs a moment, and a bump is No Contact and the rep is gone. Stars at 2, 4 and 6 reps.
- **Bouncy Egg** (`egg`, Handling). A thrower faces you. The first three throws are a Bounce Pass, a Flat Pass and a High Ball, each named as thrown; after that about two in three are a Bounce Pass and the rest a Flat Pass or a High Ball, the surprise, and you only know at the release (`DRILL_EGG.bounce`, 0.9 a throw; never three the same in a row caps it, 0.63 measured over 14,985 seeded throws). A bounce pass tumbles off in several hops at odd angles, each smaller than the last (`keep`, 0.66 to 0.8 of the last hop's speed: the second hop stands about 0.9 m and the third about 0.45 m off its shadow, some 17 and 9 px at 667x375), and can only be caught once it has hit the ground, then on any hop until it stops, so it always bounces. The gold ring is a help, not the game (`eggRing`, the one gate, reading the settings and nothing random): the Kids level and Minis picked see it on every throw, Easy and Normal on the first three, Hard never, Minis on Hard included (a Mini on another level and side gets Easy's or Normal's three: the age group bars contact games and does not change this help), and Watch How always. Where it goes after the third, the card says Watch the ball in. A flat pass stays low all the way, its top `DRILL_EGG.flatTop` (1.8 m) at any range, so running at it meets it anywhere on its way and it reads as flat beside the High Ball. A flat pass or a high ball that lands untouched costs a heart, and hops away; a bounce pass that stops untouched costs one too. Three hearts. A catch on the run scores 2 and a catch standing waiting scores 1. Stars at 8, 14 and 20 points (`DRILL_EGG`), set against measured play so that a career's points hold: twelve catches standing still is one star. You can come no nearer the thrower than six metres.
- **Pass Around the Circle** (`circle`, Stamina as the Runner, Handling as the Passer). A ring of six. The runner passes, runs round the outside and must be home before the ball has gone all the way round; five rounds. A small ring is easiest for a runner and a large one for a passer, so the Runner's ring grows a metre each round (5 m to 9 m) and the Passer's shrinks a metre each round (9 m to 5 m, `circleRadius`). Pick Runner (push the stick the way the lap goes, with a gold arrow to follow, and Sprint from the meter; a stick pushed some other way only shuffles, `DRILL_CIRCLE.follow` and `offLine`) or Passer: every pass is a timed tap as the rings meet, and a small picture in the corner shows the ball coming down past a catcher: on the gold is a Chest pass and quickest, early goes Too High and is fumbled, late drops Too Low and hangs. The Runner's passers are graded at random the same way, with the same words and flights (`DRILL_CIRCLE.cpu`): more Chest passes as the rounds go on (15% to 55%), more Too High fumbles early (25% to 5%), Too Low late passes throughout, Good the rest. The round's passes are drawn as it starts (`circlePlan`, seeded) and their holds scaled so the ball's lap is the one the single fixed hold made before, to the step (`lapT`), so a Runner's stars are exactly as they were; a draw with too many fumbles for the round's time (`cpuMin`) is drawn again. The first pass of a round is timed on the same ring in both roles: the Runner gets away already moving off a pass to the chest. `runF` makes each part count: no Sprint is two rounds, Sprint with a start not timed to the chest is four, and all five need both. `passG` is set so each Passer round keeps about the same seconds to spare as it had when the ring grew in both roles. It gives the Passer's first round room for a tap 0.4 s late, and an early tap's fumble (`fumble`, 1.1 s) costs more than spamming pays. Stars at 1, 3 and 5 rounds.
- **Cones** (`cones`, Pace). Through a zig-zag of five gates, round the flag and back through three: a missed gate adds two seconds, a clipped cone one. A clean line through the middle of a gate is the short way round and says Clean. Sprint has less grip to turn on (`DRILL_CONES.slide`), so it runs wide through the zig-zag: save it for the straight back. Three stars inside 11.5 seconds, two inside 16, one for finishing.
- **Create a Gap** (`pass`, Handling; Create a Two-on-One until the rounds, on the same id, so saves, stars, the career and the Locker carry on). Five rounds, always one over, more men each round: 2 on 1, 3 on 2, 4 on 3, 4 on 3 with quicker defenders who wait closer, then 5 on 4 (the owner's "you can add more players", chosen over 4 on 3 at full pace). Your runners stand in lanes 6 m apart, each 2.5 m deeper than the one inside, and each defender marks one of them, the outside runner free (`DRILL_GAP`). Run at your defender and pass once they come to you: the ring round them turns gold inside 6.5 metres (`DRILL_GAP.draw`). A pass from further out is Too Early and ends the run there and then, since that defender would only drift on to the next runner. A drawn defender stays on the runner who drew them; the next keeps 7.5 m off their runner (`hold`) until that runner has the ball, then comes at them, so every runner draws their own. A runner who has passed is offered no pass again (`gapSpent`, the one hook in `passing.js`), so the next man out is always the pass. A try after a drawn pass wins the round; held, tagged (Kids and Minis), the ball lost (a turnover, a kick, a loose ball, touch) or a pass too early ends the run. A pass dropped by the catcher plays the round again: that is the match's own handling roll, which no button changes, and it ended a run in about a third of five-round runs. Each round has its own clock (22 to 30 seconds).
- **Kicking** (`kick`, Kicking). Five goal kicks, each further out and wider, the wind rising from calm to 22 mph and always across the kick, so never steering the arrow costs about a star. Aim, then a controlled strike in the gold. The match's own goal kick. Stars at 2, 3 and 5 made.
- **Defend a Breakaway** (`defend`, Pace). Five rounds (`DRILL_DEFEND`): the chase as it always was (round one sets up exactly as the one-round game did, and wins and loses the same seeds); a longer start, the cover 7 m across from the runner's line rather than 4; a support runner the carrier may pass to (the match's own carrier: under pressure, or held too long); the same with quicker runners; and two cover defenders to Switch between, the runners quicker still. Switch into cover, get across and stop whoever carries. A try, the clock (18 seconds a round) or a tackle without the Switch ends the run; a dropped pass of theirs or a loose ball plays the round again. Only your ringed player commits here (a hook in `contact.js` `tackleChecks`), so a cover defender left standing can neither win it nor lose it. Once you have switched the ring never goes back to the beaten defender: not by Sprint, as before, and not when their pass is caught far from your player or with them down after a missed dive (`defendRepick`, the one hook in `setCarrier`), where a match would hand the ring to the nearest player. A Tackle pressed with nothing in reach stumbles you (`DRILL_WHIFF`), so timing beats spamming. At the Kids level, on Minis (a career's too) and for a Mini it is a game of tag: the button is Pull Tag, a press in reach wins the round, and nobody dives, binds or goes to ground (`practice.tagOnly`). Create a Gap follows the same rule there in every round: a defender still in it reaching the carrier ends the run with "Tagged".

Both are games of rounds (`DRILL_ROUNDS`, `src/training.js`), as Pass Around the Circle is: stars by rounds won, 1, 3 and all 5 (`drillStarsOf` with `[1, 3, 5]`), the Circle's five pips and the round's clock in the drill bar, and a result card naming the rounds ('3 Rounds', 'All 5 Rounds') with a line on why the run ended. Between rounds the world holds (`practice.space`, so `update()` skips the match flow as it does for a training space): the round's word on the pitch (Try, Stopped), in the place of any word put down at that spot in the same moment (Got It, Big Hit), so there is one word to read, then the next line-up under a Round N card naming it, then play, with nothing pressed under the card carried into it. Watch How plays round one and ends on it.
- **Tackling** (`tackle`, Power). One runner a rep, five reps. On the pitch, get into their path, on short steps with feet balanced by the time they are close: anything up to a jog (`DRILL_TACKLE.still`, 4.5 m/s) is Set, and arriving flat out is Not Set (Position). Then a front-on look: they step to one side and your head goes behind them, away from where they are going, marked by a tick, with a cross on the other side (Head, a safety point: the wrong side fails the rep whatever else went well). Then a side-on close-up with the body banded red, green and amber: aim at the thighs with the stick (too high is always a fail, the other safety point; too low and they step out), hold Tackle and let go on the gold (Timing, Power), then Squeeze with taps or a hold. Six chips name how each part went, and the verdict gives its reason in a few words: Too High says "That Can Hurt. Aim for the Legs." Stars at 1, 2 and 4 good reps. Young players can steer the bracket at full deflection with a 0.4 s reaction and still hold the green through the gold.
- **Driving** (`scrum`, Power). Three of the match's own scrums, the other pack stronger each time. Only here, body shape counts: the stick keeps you low and strong in the green, and you rise out of it as you push. Out of the green your pack shoves `DRILL_DRIVE.shape.bad` (0.22) of its usual, however fast you tap. The first pack is soft (`cpu[0]`, 0.35), so three taps a second in the green earns a star and spam out of it mostly does not. A drive is won when your pack gains half a metre. Stars by drives won. A match's scrum is untouched: the one hook checks `practice.drive`.
- **Ball Back** (`back`, Handling). New. Being tackled, side on, five reps. Tap Both Hands in the gold before the tackler reaches you; going down, push the stick to the safe landing, bottom then shoulder, marked by a tick, not a hand out, marked by a cross; on the ground, push it towards your team, who arrive on either side. Each choice is a fresh push: a thumb left on the stick from before makes none. The landing and the team change sides rep to rep. Stars at 1, 3 and 5 good reps.

**Tag Chase gets harder as it goes** (the owner, 14 Nov 2026, playing 1.6: "Tag chase game is a bit too easy"). Every rep was the same and the Difficulty played no part: a casual adult won 5.6 of 6, three stars in 63 runs in 100, and a player reacting as slowly as 0.4 s still won all six. Now each rep plays at a level, its share of the climb (`DRILL_TAG.ramp.rep`: 0, 0.5, 0.7, 0.8, 0.9 and 1, so the first rep is the game as it was) times how steep the Difficulty makes it (`ramp.diff`: Easy 0.4, Normal 0.9, Hard 1), and each lever goes that share of the way to its top, as Create a Gap and Defend a Breakaway get harder round by round. So the six reps play at 0, 0.2, 0.28, 0.32, 0.36 and 0.4 of the climb on Easy, 0, 0.45, 0.63, 0.72, 0.81 and 0.9 on Normal, and 0, 0.5, 0.7, 0.8, 0.9 and 1 on Hard. Keep: the tagger goes later and closer (`trigger`, 13 m to 6.5 m), so the change of direction has to come sooner after they go, and they lean after you harder (`track`, 2 to 5 m/s) and read your drift sooner (`read`, 0.7 s to 0.3 s), so going before they do is no way round it. Pull: the carrier runs a touch quicker (`pace`, 0.68 to 0.73 of your pace), steps away harder as you close (`step`, 2.6 to 3.4 m/s), and a hip is in reach only closer in (`reach`, 1.9 m to 1.6 m). The tagger's quicker recovery after a lunge (`rest`) and more weave from the carrier were tried and left out: the first changed nothing measured, and the second made the Pull easier for the casual adult, not harder. The youngest (the Kids level, or Minis picked) play every rep at level 0, the game exactly as it was, and so does Watch How. A Mini's age group on another level and side plays that level's climb, as Bouncy Egg's ring keeps to the Kids level and Minis: the age group bars the contact games and leaves the level to the Difficulty row (`tagLevel`, merged with 1.6.1's Skill Games by age group). No new random number is drawn, and nothing on screen changed.

**The lane drawn decides nothing.** The review found the late Pulls turned on where the carrier started. The weave always set off the same way, so a carrier starting on one side came into you and one on the other went away: the casual adult won Normal's rep 6 13 times in 100 from the first side and 35 from the other. And one starting near the middle came straight at you: over reps 4 and 6 on Normal, 21 in 100 from within a metre of the middle and 58 from 3 m or more out. On a ramped rep the carrier now starts 3 m off the middle (`ramp.lane`), on the side the old draw gives, and weaves towards the middle first, so either side is the same rep mirrored, step for step. Away from the middle was tried first, as the review suggested, and was worse: a run straight at the carrier with Pull Tag pressed all the time then won every ramped Pull on every Difficulty, and the directed spam in `tools/training.mjs` went from 1.00 star to 1.35, above a child playing it properly with a 0.4 s lag. Towards the middle it wins no Pull, and 0.00 stars. Every carrier coming in made the casual adult's Pulls harder (3.57 reps on Normal), so `reach` stops at 1.6 m and not 1.4 m.

**What wins it is timing.** On the first rep a change of direction keeps the tags from 0.35 s before the tagger goes to 0.9 s after; on Normal's last Keep from 0.45 s before to 0.3 s after, and on Hard's from 0.45 s before to 0.2 s after: `trigger` closes the late side, and `track` and `read` hold the early side (without them a move 0.6 s early gets through there). A reaction of 0.2 s is about the quickest a person manages on a phone, where the screen and the touch add their own lag, so Hard's last Keep is won by reading the gap rather than by reaction alone: changing direction as the tagger closes to 7 or 8 m keeps the tags on every Keep at every level. A sharp player reacting in about 0.25 s, built separately in review, wins all six in 82 runs in 100 on Normal and 49 on Hard. In the Pull it is leading the carrier, going for where the hip will be and not where it is.

| Player, Difficulty | Reps won (of 6) | Stars 0 / 1 / 2 / 3 (% of runs) | Won by rep 1 to 6 (%) | Keep (%) | Pull (%) |
|---|---|---|---|---|---|
| Before: sharp, any | 6.00 | 0 / 0 / 0 / 100 | 100 100 100 100 100 100 | 100 | 100 |
| Before: casual, any | 5.59 | 0 / 0 / 37 / 63 | 100 86 99 87 100 89 | 100 | 87 |
| Sharp, Easy | 6.00 | 0 / 0 / 0 / 100 | 100 100 100 100 100 100 | 100 | 100 |
| Sharp, Normal | 6.00 | 0 / 0 / 0 / 100 | 100 100 100 100 100 100 | 100 | 100 |
| Sharp, Hard | 6.00 | 0 / 0 / 0 / 100 | 100 100 100 100 100 100 | 100 | 100 |
| Casual, Easy | 5.30 | 0 / 3 / 51 / 46 | 100 81 97 81 94 79 | 97 | 80 |
| Casual, Normal | 3.90 | 1 / 35 / 57 / 7 | 100 72 83 46 55 35 | 79 | 51 |
| Casual, Hard | 3.44 | 2 / 52 / 43 / 3 | 100 67 77 43 40 18 | 72 | 43 |
| Casual leading the carrier, Easy | 5.87 | 0 / 0 / 13 / 87 | 100 99 97 99 94 99 | 97 | 99 |
| Casual leading the carrier, Normal | 5.30 | 0 / 0 / 56 / 44 | 100 99 83 99 55 96 | 79 | 98 |
| Casual leading the carrier, Hard | 5.10 | 0 / 1 / 71 / 29 | 100 99 77 99 40 96 | 72 | 98 |
| Casual, Kids level or Minis | 5.59 | 0 / 0 / 37 / 63 | 100 86 99 87 100 89 | 100 | 87 |

Measured with two seeded players over 200 runs each (`node tools/tagchase.mjs --balance`; Keep is reps 1, 3 and 5, Pull 2, 4 and 6; before is the ramp off, which plays as b9fa00d did, step for step). The sharp player has near-perfect timing: a 0.15 s reaction, changing direction the moment the tagger goes, and reading the carrier's run to a hip, tapping as it comes in reach. That reaction is quicker than most people manage on a phone; it stands for a player who reads the play. The casual adult reacts in 0.3 s (sd 0.08), a further 0.2 to 0.4 s late one rep in six, goes before the tagger one Keep in six, changes direction less sharply, heads for where the carrier was rather than where they are going, comes at the front one Pull in four and taps once from the front one in five. Its Pull losses come mostly from not leading the carrier: the same player allowing for its own reaction, as the sharp player does, wins about 5 of 6 on Normal (the rows above). That meets the aim: on Easy a casual adult still takes two stars nearly every run; on Normal they win about 3 or 4 of 6, often two stars, sometimes one, rarely three, while a sharp player still wins all six but has to time every rep; Hard is the hardest, and three stars there need a sharp player. On two other blocks of seeds the casual adult wins 5.26, 3.69 and 3.31 (`TC_BASE=5000`) and 5.26, 3.73 and 3.33 (`TC_BASE=50001`) on Easy, Normal and Hard. The sharp player slowed, nothing else changed, wins all six at any reaction up to 0.4 s before, and after wins 6.00, 5.96, 5.59, 5.08 and 4.88 on Normal at 0.2, 0.25, 0.3, 0.35 and 0.4 s (5.88, 5.35, 5.01, 4.88 and 4.30 on Hard; all six on Easy). The late Pulls (reps 4 and 6) the casual adult wins from below the middle and from above: 36 and 44 in 100 on Normal, 27 and 33 on Hard, and 38 and 34, 30 and 29 on the second block, no further apart than chance gives over 200 runs, where 65fdb42 gave 13 and 35 on Normal's rep 6.

Tag Chase's stars train Pace in a career (`CAREER_TRAIN`: 1, 3, 5 or 8 points for 0 to 3 stars), at the Difficulty in Settings. So a casual adult's session now earns about 6.3 points on Easy, 4.5 on Normal and 4.0 on Hard, against 6.9 before; a sharp player's still earns 8, and Cones and Defend a Breakaway train Pace as before.

`node tools/tagchase.mjs`, in the default gate, checks the table, each rep's level and levers at every Difficulty, each Pull's carrier 3 m off the middle and weaving towards it, the same rep from either side (a set player's run mirrored step for step, and the casual adult with every Pull moved across winning and losing the very same reps), the directed spam winning no Pull (and every one with the weave sent away from the middle), the youngest, Watch How and the ramp off against fingerprints taken from b9fa00d, the draws, the stars, the timing window, the gap that wins every Keep, and a short band of the aim. Two checks in `tools/training.mjs` pinned the old flat game, a child's (a dodge 0.5 to 0.8 s after the tagger goes keeping the tags, and following the cue at 0.8 s beating a blind wiggle): they now run at the Kids level, where a child plays it, which is that game step for step.

A caller can run a drill with `practiceStart(id, { onDone, leaveLabel })`: any way out of it (Back to Career, or the caller's `leaveLabel`, on the card; Back or Escape on the card; Pause then the pause card's Back to Career) restores the settings, shows the home screen and calls `onDone({ id, stars, success, skill })` once, with `role` for the circle. It reports the best finished run of the visit, so Try Again never loses a result already won; a visit with no finished run reports `quit: true` (0 stars). Each game names the ability it trains: the circle's runner stamina and passer handling, Tag Chase, Cones and Defend pace, Tackling and Driving power, Kicking kicking, Bouncy Egg, Create a Gap and Ball Back handling.

**Age and safety.** Tackling, Driving and Ball Back carry `contact` in `PRACTICE_DRILLS` and sit under Contact Games (U9 and Up). The game asks no age, only an age group on a first launch (Mini, Junior or Adult: Profile), kept on the device; Mini turns on the Kids level and Minis.

**By age group** (the owner, 2026-11-14: "Remove the contact mini games for mini players. Same for scrums until adult"; asked which scrums: "Driving Game Only", the Driving game for Mini and Junior players, matches unchanged). A **Mini** has no Contact Games at all, at any level and on any side; a **Junior** has Tackling and Ball Back, no Driving; an **Adult**, or a player with no age group, has all three. The Kids level and Minis keep barring all three as before, whatever the age group: the rule adds to them and never loosens them. Before it, nothing here read the age group. Mini was kept out only through the Kids level and Minis it turns on, and both can move: a Mini who left the Kids level past the grown-up check and then picked Men on 2 Players' switch (the profile never decides 2 Players' category) saw all three again, and a Junior saw Driving at every level but Kids.

`practiceBarred` is the one rule for every way in: a contact game is barred for the youngest (`practiceYoung`: the Kids level, Minis picked on the team screen, or a Mini; Men | Women | Minis: main's career has no Minis stage, so PR #14's "a career's Minis" became the Minis category in the merge), and Driving, the one game marked `adult` in `PRACTICE_DRILLS`, for a Mini or a Junior. A barred game's card is gone from the screen, not greyed (`practiceGroups`, drawn each time the home renders, so a change in Settings shows at once); with none left the group and its coach line go too. A Junior's two stand in equal halves of the three's places, For Grown-Ups still in the fourth under How to Play, so nothing is left where Driving was (on a narrow window held upright, a row of halves with For Grown-Ups under them). No barred game can start by its card, Next Game (it passes over to the next the player may play), Try Again, a direct start, Watch How or the career's Train, in free play as much as in the career, and Tag Chase is there in Tackling's place for the youngest. The game keeps no last drill to come back to: a save only remembers each game's Watch How seen and the Locker's stars, and a save put back with a Junior's profile offers no Driving however it was starred. The youngest play the tag forms (`practice.tagOnly`, from `practiceYoung`): Defend a Breakaway's Pull Tag and Create a Gap's tag. So a parent who has picked Minis gets no Contact Games until Men or Women is picked; the panel says so. Leaving the Kids level asks no grown-up check (2026-11-14: the Kids section); a Mini is asked Leave Minis? first, and Keep Minis leaves the level as it was. Watch How shows the coach line on its overlay, since a first open plays before any card. The picker's group, a contact game's ready card and the career's training list carry one line: "Learn Real Tackling With a Club Coach. Not One to Try at Home." Nothing invites practising at home.

**For Grown-Ups** (a button under the games on Skill Games, opening a panel there with Back to Skill Games; plain text, no links): what each game builds, short concussion advice (stop playing straight away and see a doctor), and "Coaching Tips Written Independently, in Line With Rugby Governing Body Guidance. Not Endorsed by Any Rugby Body. Not a Substitute for a Qualified Coach." No governing body is named on screen and all the copy is written fresh, nothing copied from any governing body.

**Sources, per game.** Read on 2026-11-08. Reference only, never a text source. "RFU" means read directly on englandrugby.com; "World Rugby" means from passport.world.rugby in earlier research, not confirmed on an RFU page.

| Game | What the game says | Source |
|---|---|---|
| Tag Chase | Two tags on the hips, no contact, no guarding, a tag stands for the tackle | RFU: [U7 rules of play](https://www.englandrugby.com/run/rules-governance/rfu-rules-and-regulations/regulation-15-age-grade-rugby/regulation-15-appendix-1-u7-rules-of-play), [early years to U8](https://www.englandrugby.com/play/ways-to-play/age-grade-rugby/early-years-u8-kids-first-rugby-eyfs-year-2); evasion in the [Kids First Skills Series](https://www.englandrugby.com/run/coaching/kids-first/skills-series). "Change direction as they go" is the game's own wording of evasion. "Reach a hip" follows from the tags being on the hips |
| Bouncy Egg | Move onto the ball, watch it in | World Rugby: [receiving the ball](https://passport.world.rugby/coaching/key-factor-analysis/handling/receiving-the-ball/) |
| Pass Around the Circle | Passes finish towards a chest-height target | World Rugby: [passing the ball](https://passport.world.rugby/coaching/key-factor-analysis/handling/passing-the-ball/) |
| Cones | Footwork, change of direction, clean lines | RFU: [Kids First Skills Series](https://www.englandrugby.com/run/coaching/kids-first/skills-series) (evasion and movement). Sprint's lost grip on a turn is game design, not a coaching claim |
| Create a Gap | Run at your defender, then pass, with more players a side as the rounds go on | RFU: [U9 rules of play](https://www.englandrugby.com/run/rules-governance/rfu-rules-and-regulations/regulation-15-age-grade-rugby/regulation-15-appendix-3-u9-rules-of-play) (emphasis on running, evasion, support running and passing). The 6.5 metres is the game's own number |
| Kicking | Aim, a controlled strike | RFU: [Kids First Skills Series](https://www.englandrugby.com/run/coaching/kids-first/skills-series) (kicking control). The wording is the game's own |
| Defend a Breakaway | Get across to help | No direct source found. U9's running and support emphasis is the nearest. It is worded as game sense, not as a technique. For the coach's review |
| Tackling | Below the base of the sternum, arms used, no leading with the head; head behind or beside, eyes up, shoulder low, wrap, leg drive | RFU: [law variations on tackle height](https://www.englandrugby.com/follow/news-and-media/law-variations-approved-to-lower-tackle-height-in-community-rugby-union), [U9 rules](https://www.englandrugby.com/run/rules-governance/rfu-rules-and-regulations/regulation-15-age-grade-rugby/regulation-15-appendix-3-u9-rules-of-play). World Rugby: [the tackle](https://passport.world.rugby/injury-prevention-and-risk-management/rugby-ready/the-tackle/), [shoulder tackle, front on](https://passport.world.rugby/coaching/key-factor-analysis/tackling-and-contact/shoulder-tackle-front-on/) |
| Driving | Low and strong, hips lower than the shoulders. The tip is a ruck point applied to a scrum: for the coach | World Rugby: [rucking](https://passport.world.rugby/coaching/key-factor-analysis/unit-skills/rucking/). RFU: [U9 rules](https://www.englandrugby.com/run/rules-governance/rfu-rules-and-regulations/regulation-15-age-grade-rugby/regulation-15-appendix-3-u9-rules-of-play) (shoulders not below hips, for a carrier) |
| Ball Back | Both hands on the ball, land bottom then shoulder, no hand to break the fall, present towards your team | World Rugby: [the tackle](https://passport.world.rugby/injury-prevention-and-risk-management/rugby-ready/the-tackle/) |
| Contact Games (U9 and Up), the coach line | Contact can start from U9; contact needs planned, skilled delivery | RFU: [U9 to U13](https://www.englandrugby.com/run/coaching/age-grade-rugby/about-age-grade-rugby/under-9s-under-13s-year-4-year-8), [contact guidance](https://www.englandrugby.com/run/coaching/coach-resources/contact-guidance) |
| Head knocks in the panel | Stop at once; see a doctor or call NHS 111 within a day; no sport for at least 24 hours; a phased return, no match for at least 21 days | UK Government and Sport and Recreation Alliance: [UK Concussion Guidelines for Grassroots Sport](https://www.sportandrecreation.org.uk/policy/research-publications/concussion-guidelines), November 2024, read from the PDF. RFU: [HEADCASE](https://www.englandrugby.com/run/player-welfare/headcase) for the 21 days |

Known gaps, for the owner and the coach review before store release. The RFU's own tackle coaching detail (Tackle Safe, First Contact, the Tackle Height hub's graphics) could not be read, so the head side, the wrap and the leg drive rest on World Rugby. RFU U9 rules have no rucks, mauls or scrums and a tackled carrier passes within three seconds, so Driving and Ball Back's placing go further than U9 itself plays, though both are listed under Contact Games (U9 and Up) as the plan says. The panel now says this plainly; the heading stays until the owner decides. Scrum engagement has no source here: the screen says Push on Set and Good Timing, never a hit. These lines are the game's own instructions with no source behind them, for the coach: Cones' clean lines, Kicking's aim and gold, Create a Gap's draw your defender, all of Defend a Breakaway. Kicking also sits in the open group though U7 and U9 play no kicking. World Rugby's terms allow personal or non-commercial educational use only: it is reference here, and no text is reused. A rugby-qualified coach should review Tackling and Ball Back, and legal advice on the panel's line is the owner's call.

### The games' look (PR #14's Training Ground)

Its own place, not a copy of a match: daylight, mown diagonal stripes, a faint ten-metre grid, worn patches, a hedge, a white fence and a plain shed, no posts unless a kick needs them, no boards, stands, scoreboard, numbers or broadcast bars. Everyone trains in blue, and the other side in an orange bib (`DV_KITS`). All of it is in `src/render-drill.js`; `behindOn()` stays false, so a match's camera, sizes and Two Player are untouched, and Top's canvas call log hashes the same as before this work (below).

| Game | View | Why | Stick |
|---|---|---|---|
| Tag Chase | Behind you, following | A dodge reads across the screen, and both hips show | Turned, as a behind view is |
| Bouncy Egg | Low from the side, leaning a little after you | A gold ring the size of your reach shows where the ball comes down, from release and again after every hop (`E.aim`), where `eggRing` allows: every throw at the Kids level and on Minis, the first three on Easy and Normal, none on Hard, and always in Watch How. A hop's height reads above its shadow. A dotted trail, a stem to the shadow and a puff on each landing make the hops plain | As Top |
| Pass Around the Circle | High from the side, closing in while the ring is small | The whole ring, with the rings on the grass | As Top (any direction runs) |
| Cones | From the side, running with you, an edge arrow to the next gate if it is off the frame | The next gate is what matters | As Top |
| Create a Gap | From the side, following, up the line with the ball and further out for 4 and 5 a side | How near your defender is reads as a distance; the 6.5 m that draws them is a ring on the grass | As Top |
| Defend a Breakaway | From the side, between the runner and the cover, the field high on the screen and a touch out (`DEFEND_VIEW`, by round) | The gap closing, with every player clear of the stick, the buttons and the card at 667x375 | As Top |
| Tackling | Behind you to get in their path, then the front-on and side-on close-ups | Lining up reads best from behind; height reads best side on | Turned to get in their path, as the screen in the close-ups |
| Ball Back | The side-on close-up | Hands, landing and ball back all read side on | As the screen |
| Kicking | The kick close-up, on the training field, with a tee | It already was the right view | As it was |
| Driving | The scrum close-up, on the training field | Body shape reads side on | As it was |

A turned stick goes through `stickTurn` and `world()` as a match's does, so touch, keys and a pad agree; Watch How's `go` writes through the same turn, so the ghost thumb goes the way the man goes. `tools/training.mjs` checks it on the screen: right is right, up is up, by stick, by key and by a pad's stick, in the turned and the side views.

**Players.** Blender art in all ten, close-ups included. New poses, seven clips, hands at chest height or well clear of the shorts in every one: `crouch` (Set, three depths), `catch` (chest, high), `reach` (tag pull, tag held up; rendered at the height of the ribs), `bind` (scrum, head and shoulders above the hips), `land` (knees, bottom, shoulder, ball hugged and no hand out), `place` (ball tucked, arms long), `kick` (plant, strike, follow through). The wrong landing shows the old `fall`, hands out, because that is the mistake it names. A code-drawn man (`tackleBody`, `paintMan`) shows if the art never loads, in the same bib colours. **Props** are each painted once to a small canvas and drawn with one `drawImage`: cones, saucers, the flag, tackle bags, a net of balls, the tee. Tag belts and tags, rings and markers are drawn on the grass by projection, so a large ring stays under the men on it.

**Art.** 3.18 MB to 4.39 MB, then 4.56 MB with the four long hair styles, under the 5 MB target and the 8 MB stop. `node tools/blender/regenerate.mjs --only crouch,catch,reach,bind,land,place,kick` adds or redoes clips in each body's cached render and leaves the rest as it was.

**Measured** in headless Chrome on a Mac at 844x390, DPR 3 (canvas 1266x585, the same 1.5 cap as a behind view), CPU throttled by CDP, each game in Watch How after 1.8 s to warm, 4 s sampled. Watch How runs at 0.4 speed, so it bakes fewer pictures than a live rep would.

| | 1x fps / busy | 4x fps / busy | 6x fps / busy |
|---|---|---|---|
| Behind-view match, 14 men (for comparison) | 60 / 6.5% | 60 / 9.7% | 60 / 12.2% |
| Tag Chase | 60 / 3.7% | 60 / 6.8% | 60 / 11.3% |
| Bouncy Egg | 60 / 5.3% | 60 / 7.9% | 60 / 13.0% |
| Circle | 60 / 6.1% | 60 / 10.5% | 60 / 16.4% |
| Cones | 60 / 5.7% | 60 / 9.1% | 60 / 13.4% |
| Tackling | 60 / 5.0% | 60 / 9.8% | 60 / 8.9% |
| Driving | 60 / 7.2% | 60 / 17.3% | 60 / 21.3% |

At 1x only (before the rounds): the Two-on-One, now Create a Gap, 56.8 fps with one 217 ms frame (a Watch How restart building a new match, as far as I can tell; not caught in the act), busy 7.9%; Defend 60 / 8.0%; Ball Back 60 / 4.7%; Kicking 60 / 5.9%. A bake averaged 0.13 to 0.27 ms at 1x and 0.45 to 0.79 ms at 6x. **Memory:** 51 MB of decoded pages, plus sheets of 4 MB each (6 after all ten games in one sitting, a behind match first; the cap of 7 holds, 28 MB), plus backdrops of up to 3.6 MB that go when the Training Ground is left. A Top or Two Player match after a drill frees the art as before; a drill that follows a Top match loads it. **Not measured:** a real phone, GPU fill on one, and whether WebP ids survive on iOS Safari (if not, `artBadPage` falls back to the code-drawn men).

**Top unchanged.** A 6000-frame Top match at 844x390, 2000 at 667x375, a 3000-frame Two Player match, a kick and a scrum close-up in a Top match, and 2000 frames of a behind-view match without art all gave the same canvas call hash as a copy of the game taken before this work.

**Known weak spots.** At 667x375 everything is a fifth smaller than at 844x390, and the behind views show more sky. Close-ups upscale the 64 px a metre art about 2x, so they are a little soft at DPR 3. The far row of a pack in Driving hardly shows behind the near row, and isn't dimmed as the match's is. A player who chose Top for a weak phone still gets these views in the Training Ground: Camera doesn't apply here. Create a Gap shows no match hint card at 667x375 or 844x390: open-play cards are off in every drill (`hintOpenStep`), so nothing sits on the objective line or the Round N card, and a Kick press ends the round as Ball Lost before any kick card comes up (checked by screenshot, every round).

**Career points and ladder, before and after this rework** (scripted players, 30 runs a game, `CAREER_TRAIN` unchanged at 1, 3, 5, 8). Points a session over the Minis list: good player 7.28 to 7.25, young player 6.05 to 6.00. Over the full list: 7.31 to 7.41, 5.96 to 6.16. A player training their weakest skill every round, no match deeds counted: good player reaches International in season 7 before and after; young player in season 8 before and after. After the review fixes (the good player times the Runner's first pass, and the Runner's thumb follows the lap): Minis list 7.42 and 6.14, full list 7.53 and 6.26; weakest skill International in season 7 and 8, whole list in season 7 and 9, the same as before. The Minis has no Power session now that Tackling is out, so Power there rises only from match deeds. The only cuts that moved are Egg's, which now count points and not catches: mean stars 2.10 to 2.13 and 1.97 to 1.97, though with fewer no-star and three-star runs than before (young player 3, 8, 6, 13 to 0, 4, 23, 3 of 30 at 0, 1, 2, 3 stars). Tag Chase in Tackling's place is level at 8 points for these players, and in Tag Chase a reaction slower than about 0.45 s loses the Keep reps.

Tag Chase, Bouncy Egg, the circle, Cones, Tackling and Ball Back run in a training space: a practice field of its own and the controls of a match with none of its flow (`practice.space` makes `update()` skip `matchUpdate`, and the drill moves the men and the ball). Kicking and Driving use the match's goal-kick and scrum close-ups. Every engine hook checks `practice` first, so matches, AI v AI, the demo and the balance tools run exactly as before (checked: the same seeded AI v AI results and random draws as before the drills).

A caller can run a drill with `practiceStart(id, { onDone, leaveLabel })`: any way out of it (Back to Career, or the caller's `leaveLabel`, on the card; Back or Escape on the card; Pause then Quit) restores the settings, shows the home screen and calls `onDone({ id, stars, success, skill })` once, with `role` for the circle. It reports the best finished run of the visit, so Try Again never loses a result already won; a visit with no finished run reports `quit: true` (0 stars). Each drill names the ability it trains: the circle's runner stamina and passer handling, Tag Chase, Cones and Defend pace, Tackling and Driving power, Kicking kicking, Bouncy Egg, Create a Gap and Ball Back handling.

The drills are in `src/training.js` and the picker and card rules in `src/practice.js`; their styles are in `practice.css`. `node tools/drills.mjs` checks every drill's setup, a scripted success and failure, the star thresholds, `onDone`, isolation, Egg's mix of throws and its gold ring at every level, a Mini's and a Junior's age group among them. `node tools/training.mjs` checks that the technique is what scores (bots following it against mashing and against a child's reaction, in every game), Egg's throws and hops, the Circle's CPU passes and their lap, every route into a contact game, the panel and the copy.

**Pace.** `DRILL_PACE.live` (0.75, `src/training.js`) is the one lever: `update()` scales a live drill's dt by it, so its windows, meters and clocks stretch together, Kicking, Driving, Defend and Create a Gap included. A match is never scaled. Star thresholds are unchanged numbers on the drill's own clock, so stars come easier wherever a person's reactions or tapping count, and so do the career's training points, which follow the stars.

**Watch How** (`src/drill-demo.js`). The first time a device opens a drill, and from the ready card's Watch How button, the game plays one good rep of the real drill (Bouncy Egg: all three named throws, the bounce pass left to hop first; Tag Chase: one Keep and one Pull) at `DEMO.rate` (0.4), easing to `DEMO.slow` (0.25) at the moment that matters. A small pilot per drill writes the same input object a thumb or a key does, and the real stick and buttons show it with a ghost thumb and finger; a caption names each step, with the key or controller button off a touch screen. Skip, Escape, P, a controller's Start or its X (on Skip, since 1.45), a hidden app, a lost focus or a turned phone all end it on a freshly built ready card; a controller's other buttons do nothing, because a caption may name them. Real input is ignored and nothing is recorded: `practiceFinish` stops at the demo, and the stats go with its thrown-away match. `settings.drillSeen` holds the drills seen: a drill counts once its demo has run `DEMO.seen` (4) real seconds, has ended, was skipped on purpose, or the player pressed Play. An interruption before that leaves it to play on the next open. Defend and Create a Gap show round one only: a round one lost is rebuilt and tried again, since a dive is about two in three; `DEMO.cap` (75 real seconds) ends anything that goes wrong. `node tools/drilldemo.mjs` checks all of it.

### Skills Duel

The owner, 2026-12-09, asking for a phone-friendly way for two to play after 2 Players left the home: a **Skills Duel**, two players taking turns on one device in the Skill Games, **free** on every tier. `src/duel.js`; `node tools/duel.mjs` checks it. The same day he moved it into Play and gave every Skill Games card a 1 Player | 2 Players question (his answers: the duel in Play stays as built, and 2 Players on one game is one turn each).

- **Two ways in**, neither with a lock or an Unlock card on any tier (no `storeGate`):
  - **Skills Duel**, Play's third box (`b-duel`, two players and a ball): a duel of games drawn at random, Best of 3 or 5. Its Back is **Back to Play**.
  - **2 Players** on a game's card in Skill Games: the card asks **1 Player | 2 Players** over the game's name, with **Back to Skill Games** (`m-players`, `sduelAsk`; the focus on 1 Player, the arrow keys between the three, Escape and a controller's B its Back, a double tap on the card never starting the game too). 1 Player starts the game as ever. 2 Players opens the setup on that one game: no Best of, **Start**, one turn each on the same seed, then the result card (**Sam Wins**, or **A Tie** for the same stars and measure, no decider), **Rematch** (the same game on a new seed) and **Back to Skill Games**. A game Skill Games bars this player asks nothing, as it opened nothing before.
- **Setup** (`s-duel`): two names, **Player 1** and **Player 2** unless typed (letters, digits, an apostrophe, a hyphen and spaces, twelve at most, `sduelName`; two the same get a 2 on the second), **Best of 3 | Best of 5** (not for one game), a line saying both play the same version of each game at the Difficulty set (Kids, Easy, Normal or Hard), and **Start Duel** (**Start** for one game). No keyboard comes up by itself: the focus goes to Start Duel. The keyboard keeps Tab, Enter and Space, as on every menu, and Escape is the Back in view here (Back to Play or Back to Skill Games, or Leave Duel on the pass screen), as on the step it came from; in a name field it leaves the field first. A controller's ring and B work as on any screen.
- **The draw:** a game at a time, at random, never one twice in a duel (`sduelDraw`), from the games Skill Games shows this player (`practiceBarred`): all ten for an adult, the nine with no Driving for a Junior, the seven tag and handling games for the youngest (the Kids level, Minis, a Mini). Pass Around the Circle comes with its role drawn too, Runner or Passer, and both play it. A game of your own choice is 2 Players on its card in Skill Games.
- **Each game:** the **pass screen** (Game 1 of 3, or 2 Players for one game; the score, but for one game; the game and its picture, **Pass the Phone to Sam**, **Sam: Tap to Start**), then the game's own ready card (whose turn and which game over its name, Play, Watch How and **Leave Duel**), the game, and its result card with one way on, **Continue**. Then the pass screen for the other player, who sees the first player's stars and score. Who goes first swaps each game (Player 1 in games 1, 3 and 5, Player 2 in 2 and 4), so neither always knows the score to beat. Leave Duel, on the pass screen or the ready card, asks once more (Tap Again to Leave); the pause card's Leave Duel asks as it does for any drill.
- **The same version for both:** a game's turns share its seed (`sduelDeal`). During a turn every draw the game makes (`rnd`, src/data.js, swapped back to `Math.random` as the turn ends) comes from that seed, dealt afresh at each moment a drill draws at: each throw of Bouncy Egg, each round of Pass Around the Circle, Defend a Breakaway and Create a Gap (a round played again included), each rep of Tag Chase, Tackling and Ball Back, each kick and each scrum. So the throws, the runners' lanes and sides, the CPU passes and the wind are the same for both players at every moment both reach, however the moments before went. Cones draws nothing. What a player does still moves what follows, as in any game (a hop off the ball, a tackle that lands). `node tools/duel.mjs` plays every game twice on one seed the same way (the same result, to the step) and by different players (the same draws at every moment). All ten games can be seeded fairly, so none is left out of the draw.
- **Scoring:** each game is won on its own result: stars first, then the game's own measure (`sduelMeasure`): Bouncy Egg's points (a catch on the run scores double, shown with the catches: 1 Catch, 1 Point), Pass Around the Circle's, Create a Gap's and Defend a Breakaway's rounds, Cones' time to the tenth shown (quicker wins; Out of Time is the least), the kicks, good tackles, drives won, tags and balls back. The same stars and measure is a true tie, half a point each (1½). Best of 3 or 5 ends once the one behind cannot catch up (2–0 in a Best of 3 is the end). Level after all of them: **one more** game at random, the **Decider**. A decider that is a true tie too leaves the duel **shared**.
- **The result card:** **Sam Wins** (or **Shared Duel**) under the score, and a row a game: its name (Decider marked), each player's stars and line, the winner's lit, and the winner's name (Shared for a tie). **Rematch** (the same names and length, a new draw) and **Back to Play**. It fits 844x390, 667x375 and 568x320 with a Best of 5 and its decider.
- **Kept apart:** a duel's turn is a caller's drill (`practiceStart` with `opts.sduel`), so it writes no stars and nothing to the Locker (no Star Pupil), no Watch How marked seen (`drillSeen`, and no Watch How plays by itself in a duel), nothing to a career, a championship or My Team. The one thing saved is `settings.sduel`, the last two names and the length (2 Players on one game keeps the last length), as Start Duel or Start is pressed, so the setup opens on them next time.
- **Kept as it was:** the old 2 Players (`openJoin`, `startTwo`, `tools/twoplayer.mjs`) is untouched and still has no way in from the home.

## Locker

The home's **Locker**, at the top beside My Team, holds what a player has won: medals for feats, the balls and boots they unlock, the Legends, and a Super Fan's trophy. Nothing in it is sold: no price, no store link and no ad anywhere in it.

**The Super Fan trophy.** Owning a club's Super Fan unlock in the app earns a gold trophy for that club, once (`lockerFanAward`, src/locker.js): after the purchase, after Restore Purchases, at the start's read-back, or at the home for an unlock bought before the trophies. It is the first thing on the Medals tab, a tile a club: a gold cup with ribbons, a shield and a band in the club's kit colours, Super Fan, the club's name and nothing more; ringed once as new, with the dot on the home's Locker button until it is seen. On a phone 667 wide the medals' pictures step down a little under it, so the tab still fits without a scroll. Two clubs' trophies share the row (on a phone 667 wide each tile is compact: a smaller cup, the club's name and Join the Supporters' Wall each on two lines, a name never broken inside a word); a third wraps under them. It is in the Trophy Cabinet too, first, its own kind (Super Fan, in gold), and is never a medal, a league or a cup won: no tier moves, no Legends side unlocks, and the cabinet's tally leaves it out. The Trophy Cabinet's button shows with a Super Fan trophy alone. A refund takes it back with the unlock (`lockerFanDrop`); the web, whatever `STORE_WEB_TIER` says, owns no unlock and earns none. For a club whose unlock the device owns, the tile carries **Join the Supporters' Wall** (Purchases).

**Legends are played with the Full Game** (the owner, 2026-11-08: "Legendary teams in paid only. Unlockable in free but not playable"). Gold medals unlock them on every tier as before, and they show in the Locker and on the team screen's International list; playing one is the Full Game's (`'legends'` in `STORE_FULL_HAS`, src/store.js). On the free tier an unlocked side's team card and Locker tile carry the lock (`storeMark`) and picking it opens the Unlock card (`storeGate`), which offers the Full Game and nothing more. On the web while `STORE_WEB_TIER` is `'full'` nothing changes.

**What the Full Game gates (an open question for the owner, 2026-11-08).** Two medals come from paid modes: Champions needs a Championship and Call-Up a career, and both are in the Full Game on the app's free tier (and on the web once `STORE_WEB_TIER` is `'free'`; `storeHas`, src/store.js). So a player who has not bought it can win 9 Golds at most (the eight match feats and Star Pupil), and Silver Boots, the Gold Ball, the Rainbow Ball and Boots and the 10th men's Legends side (South Africa 2023) stay locked; all five women's sides come with the first five Golds. A locked item shows the medal that unlocks it (Champions), which a child can read as a reason to ask for the Full Game. Either this stays and is accepted, or every ball, boots and Legend gets a way in without a purchase (say, a Legends side for any 10 Golds with a free feat standing in for each paid one). Silverware and Call-Up cannot be won by anyone on this build yet (below).

**Medals.** Twelve feats, each with Bronze, Silver and Gold for doing it 1, 3 and 10 times. A feat counts once in a match at most, at full time, in any match you play: Quick Match, Championship, Career and Two Player, at any level, Kids included. AI v AI, the demo, a drill's match and a tool's headless match never count, and nor does a match left before full time. In Two Player the medals are Player 1's (side 0): one device, one Locker, and that is the simplest rule a child can follow. The full-time card shows them under Player 1's seat tag, so Player 2 never takes them for their own.

| Feat | What it asks | Bronze unlocks | Silver unlocks |
|---|---|---|---|
| Hat-Trick | Score 3 tries in a match. | White Ball | Red Boots |
| Sharpshooter | Kick 3 goals in a match (conversions, penalty goals and drop goals). | White Boots | Sky Blue Ball |
| Big Hitter | Make 3 Big Hits in a match (in open play or a Tackle duel). | Red Ball | Blue Boots |
| Clean Sheet | Win and let in no tries. | Sky Blue Boots | Blue Ball |
| Golden Try | Win in Golden Try. | Orange Ball | Yellow Boots |
| Comeback | Win after losing at half time. | Orange Boots | Purple Ball |
| Drop Goal | Score a drop goal (a drop kick or any kick through the posts in play). | Pink Ball | Pink Boots |
| On Fire Twice | Go On Fire twice in a match. | Neon Green Boots | Neon Ball |
| Champions | Win a Championship. | Silver Boots | Gold Ball |
| Star Pupil | Get 3 stars in a mini game. | Purple Boots | Stripes Ball |
| Silverware | Win a cup or a crown. | Silver Ball | Gold Boots |
| Call-Up | Get called up. | Rainbow Boots | Rainbow Ball |

Every Gold unlocks the next Legends side of each list while it has one. **Star Pupil** counts the Skill Games, each once, at three stars: Bronze and Silver are any 1 and any 3 of them, and its Gold is three stars in every game the player can see (`lockerPupilGames`). That is all ten on Men or Women at Easy, Normal or Hard, the nine a Junior sees (no Driving), and the seven open games at the Kids level, with Minis picked or for a Mini, where `practiceBarred` hides Tackling, Driving and Ball Back, so the youngest can win the Gold without a contact game. On the way to it the tile counts the games starred of the ones the player can see (5/7 at Kids, 7/10 on Normal). A Gold once won is kept (`pupil` in the save, written as the save is): a child who wins it on the seven keeps it when a grown-up moves them up to all ten, and the Legends side it unlocked stays. The cost is that a player with the seven open games starred gets the Gold by picking Minis, since Minis shows only those seven; the owner's rule is every game the player can see, and that is what Minis sees. A contact game starred before a move down still counts toward Bronze and Silver, but never stands in for one of the seven. A Gold won on the live game before PR #14 (main, f20adc4, where Star Pupil's Gold was three stars in all eight of its drills: Bouncy Egg, Pass Around the Circle, Cones, Tackling, Kicking, Driving, Defend a Breakaway and Create a Two-on-One, now Create a Gap on the same id) is kept too, on every level, with the Legends side it unlocked: main's saves have no `pupil` key, so `cleanLocker` reads all eight starred and no key as that Gold (`LOCKER_PUPIL_MAIN`). A save written here with those eight starred and no Gold carries `pupil:false`, so a player on 8/10 is never turned Gold by a reload. Champions counts a Championship won (first in the final table); Silverware and Call-Up count what the silverware and career work report (below), so on this build they cannot be won yet.

**Balls and boots.** Thirteen balls (Classic, the ball as it always was, and twelve more: White, Pink, Neon, Sky Blue, Orange, Red, Blue, Purple, Silver, Stripes, Rainbow, Gold) and thirteen pairs of boots (Black, the default, and White, Red, Blue, Neon Green, Pink, Orange, Sky Blue, Purple, Yellow, Silver, Rainbow, Gold). The chosen ball is the ball in matches you play, in the top view and the close-ups; the chosen boots are your side's, their toes showing under each man as he runs in the top view and on the close-ups' figures (in a career match, his boots only; Rainbow gives each man his own colour). Classic and Black draw exactly as before, and AI v AI, the demo and the drills always do.

**Legends.** The sides that won a World Cup, named by nation and year only: never a player's name, likeness or nickname. Ten men's, every winner, and five women's, spread over the years and the nations (the owner, 2026-11-09: "just have a few female legends teams as they are less prominent. red roses WC winners and similar make sense over the years", then "Maybe some other women's legendary clubs not just England"): USA 1991, the first winners; New Zealand 1998, the first of their four in a row; England 2014; New Zealand 2017; and England 2025. The nth Gold unlocks the nth side of each list, in date order, so Golds 1 to 5 bring a men's and a women's side and Golds 6 to 10 a men's side only; a Locker with more Golds than a list has sides simply shows them all. They join the team screen's International list once unlocked, after the nations, for Quick Match, Two Player, or as your own Championship side; they never enter a draw the player did not pick (no championship opponent, no demo, no career). Ratings are made up, at the top of the scale: every ability 5 (overall 99) or one 4 (96); the style is the side's strength. Kits are the nation's colours. The years were checked on 2026-11-08.

| Gold | Men | Code | Style | Overall | Women | Code | Style | Overall |
|---|---|---|---|---|---|---|---|---|
| 1 | New Zealand 1987 | L87 | Pace | 96 | USA 1991 Women | W91 | Pace | 96 |
| 2 | Australia 1991 | L91 | Handling | 96 | New Zealand 1998 Women | W98 | Handling | 96 |
| 3 | South Africa 1995 | L95 | Power | 96 | England 2014 Women | W14 | Kicking | 96 |
| 4 | Australia 1999 | L99 | Stamina | 96 | New Zealand 2017 Women | W17 | Pace | 96 |
| 5 | England 2003 | L03 | Kicking | 96 | England 2025 Women | W25 | Power | 99 |
| 6 | South Africa 2007 | L07 | Power | 96 | | | | |
| 7 | New Zealand 2011 | L11 | Handling | 96 | | | | |
| 8 | New Zealand 2015 | L15 | Pace | 99 | | | | |
| 9 | South Africa 2019 | L19 | Power | 96 | | | | |
| 10 | South Africa 2023 | L23 | Stamina | 99 | | | | |

A women's side is already named Women and carries `cat:'women'`, so the team screen's Men | Women | Minis (`catSide`) leaves its name alone. `lockerLegends(cat)` returns the unlocked sides of one list: `'men'` or `'women'`, with Minis playing the men's. The two lists are not the same length, so nothing reads one by the other's index: `lockerList(cat)` is one list, and the full-time card's New Legends (`lockerNews`) takes each new Gold's men's side and its women's side only while there is one. On this build `renderTeams` adds them to International in one guarded line; under the new hierarchy that line moves into `natList(cat)`.

**Sides dropped (2026-11-09).** An earlier build had ten women's sides; England 1994 and New Zealand 2002, 2006, 2010 and 2021 (W94, W02, W06, W10, W21) went when the list became five, each kept side keeping its style, kit and code. A save from then loads safely: a Locker with six Golds or more shows the five, a saved Championship (or one in the Trophy Cabinet) keeps its side as it was saved (`cleanSide` keeps an L or W code), and a My Team or settings value naming a dropped code falls back to the default as any unknown code does (`myClubFind`, the `myNat` check).

**The screens.** The Locker is a row of Team and Settings' Team tab, under My Team and Add Your Team (Home; on My Team's box before 1.10); with a Trophy Cabinet the tab still fits without a scroll, and its new-medal dot shows on the Settings gear too (on the Team and Settings tile until 2026-12-20). A dot on it means a medal is waiting unseen. The Locker itself is four tabs, Medals, Ball, Boots and Legends, with Back to Settings (Back to Team until 2026-12-26); on a phone held sideways the title, the tabs and Back to Settings stand on the left and each tab fits the right without a scroll at 844x390, 667x375, 844x340, 667x320 and 568x320 (the tally gives up its line at 340 and under). Medals: a tile a feat, its picture, name and one line, three pips in bronze, silver and gold, and the count to the next (2/3). Ball and Boots: each drawn in its colours; a locked one is dimmed with the pip and name of the medal that unlocks it. Legends: Men, two rows of five, then Women, one row of five; each unlocked side's shirt, overall, nation and year, and a locked one a padlock and the Gold count it needs (the nth side of either list, n). The full-time card shows a row for each medal that match won (the medal in its colour, the feat, and what it unlocked), and a New Legends line for a Gold. Only that match's: the Locker's tiers are noted as the match begins counting (`lockerFrom`, kept on `M.lkFrom`), so a medal won between matches (Star Pupil in a drill, an event from a menu) is never shown as the next match's, won or lost, and keeps the dot on the home's Locker button and its ring in the Locker instead. On a phone held sideways the card widens and they stand beside the score and the stats, spanning just the rows the mode shows; the left column keeps the card's own width, so the medals never make the card taller, in Quick Match, Two Player (with its series and Change Teams | Back to Menu), a Championship or a career.

**For other work.** `lockerEvent(id)` counts a moment from elsewhere in the game, and returns true when it counted. Callers outside `src/locker.js` use `typeof lockerEvent === 'function' && lockerEvent(id)`.

- `'champ'`: Champions. The Championship's own league win already calls it (`lockerMatch`, at full time).
- `'euro'`, `'world'`, `'tour'`, `'triple'`: Silverware (European Cup, World Cup, Home Nations Tour, Triple Crown).
- `'callup'`: Call-Up.
- `'transfer'`: no medal yet; it counts nothing and returns false.

Inside a match you play, one medal counts once a match however many of its ids come; between matches each call counts and saves. Nothing counts from inside a drill.

**For the new player art.** The renderer's only links to the Locker are two reads, so a new renderer carries them over by calling the same two:

- `lockerBall()`: the ball's look in a match you play, `{ id, name, fill, line, band?, rainbow?, shine? }`, or `null` for the classic ball (`#f6f3ea`, outlined `#3b2f22`). `band` is a stripe colour (two stripes a third of the way in from each end), `rainbow` the colours along its length (`LOCKER_RAINBOW`), `shine` a white sheen across it. `lockerBallFill(look, rx)` turns a look into a canvas fill along the ball's own length; the current renderer uses it in `drawBall` (top view) and `cutBall` (close-ups).
- `lockerBoots(team, p)`: the colour of man `p`'s boots, or `null` for none (the top view) or black (a close-up). `p` may be `null` for a close-up figure that is no one in particular: the side's colour, or `null` in a career match, where only his are coloured. The current renderer draws the toes with `lockerFeet(colour, r, p)` in `drawPlayer`, and `kitOf(team, p)` carries `boots` to the close-ups' figures. The behind views pass each man too: the code-drawn men (`paintMan`) and the rendered art (`artPalette` tints the art's boots part with them) wear them, Rainbow's by shirt and only his in a career; with the default Black the art keeps its own dark boots. The ball there is `cutBall`'s, and the carrier's marker and the laces take the Locker's ball and its line colour. A close-up that knows the man it draws passes him as `p` (the goal kick its kicker, a duel its two or three men), so in a career match his own boots show on him there too; a figure that is no one in particular (a scrum, a lineout) passes nothing. A new renderer's close-up of a known man passes him the same way.

**The save.** One field, `locker`: `{ n:{ feat:count }, drills:[ids], ball, boots, seen:{ feat:tier } }`, with `pupil:true` only once Star Pupil's Gold is won (read back only with the seven open games or main's eight starred) and `pupil:false` only when main's eight are starred without it (Star Pupil above), and `fan:[club keys]` and `fanSeen` only once a Super Fan trophy is held, written only once something is in it, so a save with nothing earned is exactly as it was and an old save loads with nothing earned. `cleanLocker` puts anything broken right (unknown feats and drills dropped, counts whole and capped at 9999, a ball or boots not unlocked by those counts back to the default, `seen` no higher than won). No names and no personal data. A drill's three stars are held until the drill hands back the player's settings, then saved once.

**Engine hooks.** Three plain counters, made only in a match you play and never drawing a random number: `lockerTally('drops', team)` in `dropGoal`, `lockerTally('hits', team)` on a Tackle duel's Big Hit, and `lockerHalf()` at the second half's kick-off (the half-time score, for Comeback). Big Hits in open play, On Fire, tries and goals are read from what the match already counts.

The rules are in `src/locker.js` and the screens in `src/ui-locker.js`; the styles are the `locker` block at the end of `styles.css`. `node tools/locker.mjs` checks the tables and the Legends (the ten men's and five women's sides in date order with their codes, the unlock order by Gold for both lists, the New Legends over Golds 4 to 7, the Legends tab's tiles and padlocks at 0, 3, 7 and 11 Golds, and old saves naming every dropped code); every feat counted from real played matches (seeded Quick Matches, a Kids match, a career match, Two Player and a Championship's last round, played to full time); tiers, events, unlocks and Star Pupil's save; nothing counted in AI v AI, the demo, a drill or a tool's match; the save; the full-time card, the home dot, the screens and the team screen's hook; the render hooks; and a fingerprint pinning AI v AI, the demo, a balance tool's match, a tool's match, a played Quick Match and a drill (with their random draws) to d6192ad, the build before the Locker. Where Playwright is installed it also checks, in Chromium, the home in all eight states (phone or computer, web or app, with or without a championship and a career under way) at 844x390 and 667x375, and the same eight with a Trophy Cabinet (the Locker adds no height), every Locker tab at both sizes, its keyboard and controller reach, Continue on a full-time card with medals, and full time in Quick Match, Two Player (series shown), a Championship and a career with and without medals (never taller with them).

## Easy

The owner plays on Easy (2026-11-10): "Provide more of an edge", then, choosing More Edge for You v the CPU, "It Just Feels Flat: nothing is wrong exactly; I want to feel more powerful: bigger runs, more line breaks, more tries for me".

**Who has it.** A side a person plays against the CPU on Easy: Quick Match, Championship, Career (in Pro Mode, his own player only, never a teammate the computer runs) and Kids, which is Easy underneath. Never a Head Coach Test (`M.hc`; the owner, 21 Dec 2026: the bonus for playing should be slight) unless on Kids (Kids keep the help, the owner's call the same day), Two Player, AI v AI, the demo, the drills, Normal or Hard, and never a tool's balance match: `edgeOn` reads `M.arcade`, which only `startMatch` asks for. One table, `EDGE` in `src/edge.js`, with an on switch; `EDGE='{"on":false}'` in the harness plays exactly as 90353c3, draw for draw.

- **Line Break.** Your carrier gets past the last man in front of him: no standing defender ahead of him inside a window 15m across beside him (the lane the CPU's Sprint calls a clean break by) that widens a metre for every metre ahead, so the deep cover man, 15m ahead and 16m across, is still in front of him while he is placed to come across; where one was earlier in the same carry; none within 3m of him at all; running forward at 2.5 m/s or more, 5m or more out. Once a carry: **Line Break** is called (the small banner in your colour, so the run stays in sight), a whoosh and the crowd, a point towards On Fire, and a 110ms hold with no shake (a Big Hit's is 180ms). If that point lights On Fire, the On Fire banner carries Line Break over it, so the call is still seen; so does an On Fire banner already showing (Possession calls, 2026-11-13). Not within a second of a turnover or an interception on the same carrier: that moment's call is Turnover or Intercepted, and the Line Break is called once the second is up if he is still clear. A Get Past close-up won the right way already says Line Break with its cheer, so that is the carry's Line Break: its point and the cover's lag, and no second call when play hands back. Kids and Minis get the call, the sound and the point, and no hold. For 0.3 seconds after it the CPU's cover runs on as it was running before it reacts.
- **On Fire sooner and longer.** Your side lights after two good moments unanswered, a try, a Line Break, a Big Hit and a turnover won one each, and burns 15 match seconds instead of 12 (each by Stamina). Every other side keeps three points, a try two, and 12 seconds. With a try worth two on Easy as well (need 2 and 15 seconds on the old points), the casual adult below went On Fire 4.4 times a match, since every try lit it, and the call stopped being one.
- **A stronger carrier**, against the CPU only (its own carriers are as they were):

| Lever (`EDGE`) | Value | What it does |
|---|---|---|
| `pace` | 1 | Your carrier's top speed with the ball. Off: Juniors is the Line Break and On Fire |
| `hold` | 1 | The CPU's tackle on your carrier holds as often as it did (open play and a close-up's fallback) |
| `step` | 1 | A Side Step's tackle odds, on top of `MOVES.step.odds` (0.65 stays 0.65) |
| `bite` | 0 | A Dummy is bought at Easy's 0.9 |
| `lag` | 0.3s | The CPU's cover after a Line Break |
| `fire` | 2 moments, 15s | On Fire (`ARCADE.fire`: 3 points, 12s) |
| `brk` | 15m and 1m a metre ahead, 3m, 2.5 m/s, 5m, 110ms | The Line Break's window, clear space, pace, distance out and hold |

**Measured against a person, not the perfect bot.** `PROFILE=casual node tools/bot.mjs` is a casual adult, built from `kidbots.mjs`'s children: he reacts about 0.3s late to a change of possession, defends nine tenths of the time (in a lapse he lets go of the stick, or keeps pushing at the try line), presses Tackle on 12% of the steps a carrier is in reach, sprints after a clean break on 40% of them and presses Switch now and then; with the ball a light weave, a step away from the man in front on half his carries (the other half he runs into contact), Sprint into space on half, a pass when a tackler is on him now and then, a Dummy on a fifth of carries, an offload on 30% of the cues; in a close-up he presses 95% of the time about the gold with a 0.12s spread, the right way four times in five. Easy, Quick Match's rules, 2-minute halves, 400 matches on SEED 7, each match on its own seed, so before (EDGE off, which is 90353c3) and after are the same draws until the edge changes them:

| Casual adult on Easy | Before | After |
|---|---|---|
| Won | 80% (W321 D13 L66) | 90% (W361 D13 L26) |
| Score | 12.4-3.1 | 18.1-2.6 |
| Tries for and against | 1.71-0.34 | 2.59-0.28 |
| Line Breaks a match | 1.18 | 1.75 |
| Broken tackles (the CPU's) | 36.3 (19.2) | 40.8 (18.1) |
| Fends | 5.5 | 6.6 |
| On Fire a match (the CPU's) | 1.34 (0.58) | 3.35 (0.43) |
| Dummies sold | 2.93 of 3.27 | 3.45 of 3.56 |
| Metres carried | 409 | 466 |

A Line Break here is counted by the rule above, a won Get Past included, watched from outside the game (`lbWatch`), so the build before counts the same moments; the game's own count after agrees (1.75). After the review (2026-11-10) the rule is stricter: the window used to be 15m across however far ahead, so a quarter of the calls came with the deep cover man still ahead at about 45 degrees, and only a third of those runs scored, against three quarters with nobody ahead. Now three in four calls lead to a try within 10 seconds (under two in three on the old window), and the counts are lower than the first measurement's (1.54 before and 2.15 after on the old window). A won Get Past used to be called twice, by the close-up and again by the edge as play handed back, on a quarter of the casual adult's calls.

**The owner's choice (2026-11-10): As Built.** The casual adult wins 80% before the edge; with it he wins 90%, by half as many tries again, and makes 1.75 Line Breaks a match. The measured options he chose from, the same 400 seeds:

| Casual adult on Easy | Won | Tries | Line Breaks | On Fire |
|---|---|---|---|---|
| Before (EDGE off) | 80% | 1.71-0.34 | 1.18 | 1.34 |
| The Line Break and On Fire alone (`pace` 1, `hold` 1, `step` 1, `bite` 0, `lag` 0) | 85% | 1.89-0.32 | 1.48 | 3.30 |
| As built (`pace` 1.03, `hold` 0.92) | 90% | 2.59-0.28 | 1.75 | 3.35 |
| A stronger carrier (`pace` 1.05, `hold` 0.88) | 91% | 2.88-0.31 | 2.04 | 3.65 |

Two Line Breaks a match costs a stronger carrier, and nothing here gets back to 80%: what he loses comes from elsewhere, so the levers buy tries and Line Breaks far more than wins. Before the review, on the old window (200 matches each, before 81% by 1.78 tries), the Side Step and Dummy levers and the cover's lag moved nothing a casual adult's results could show (86% by 1.97, 85% by 2.00), so they are there for the feel, and `pace` 1.04 with `hold` 0.88 was 94% by 2.81. Kids is Easy underneath, so a stronger carrier would take the 7 to 8 year old further from 81% too (Kids, below).

The levers that ship are the smaller measured option: Line Break and On Fire, with the carrier levers off (`pace` 1, `hold` 1, `step` 1, `bite` 0). That row was 85% and 1.89 tries with `lag` at 0 as well. `lag` stays at 0.3 so a break still feels like one. That 85% was not re-run with the lag left on.

The scripted bot (`bot()`, the perfect player) with Quick Match's rules (`PROFILE=bot`, the same 400 seeds): won 100% before and after, tries 5.34-0.13 before and 7.47-0.14 after, Line Breaks 3.50 and 5.28, On Fire 3.10 and 5.72, metres 590 and 686. `node tools/bot.mjs` as it always ran (18 matches a level at SEED 1, 4-minute halves, a tool's balance match) prints the same lines before and after: the edge is never in it.

**The children** (`kidbots.mjs at`, 200 matches each, SEED 7; Easy as played is 120 simulated seconds a half, a Kids half 90, so Easy at 90 is like for like with the ceiling):

| Child | Easy as played, before / after | Easy at 90, before / after | Kids ceiling (r 1), before / after |
|---|---|---|---|
| 6 year old | 58% by 0.96 / 78% by 2.44 | 64% by 1.02 / 73% by 1.61 | 60% by 0.95 / 69% by 1.62 |
| 7 to 8 year old | 77% by 1.85 / 89% by 3.07 | 77% by 1.60 / 86% by 2.35 | 81% by 2.04 / 90% by 3.02 |
| sharp 10 year old | 100% by 5.38 / 100% by 7.27 | 98% by 4.17 / 100% by 5.39 | 99% by 4.35 / 100% by 5.77 |

**Kids at Most Easy**, by margin and by matches won, the ceiling against Easy at the same half (each share won ± about 3 points):

| Child | Margin, before / after | Matches won, before / after |
|---|---|---|
| 6 year old | -0.07 / +0.01 | -4 / -4 |
| 7 to 8 year old | +0.44 / +0.67 | +4 / +4 |
| sharp 10 year old | +0.18 / +0.38 | +1 / 0 |

By margin the ceiling is at least as easy as Easy for every child; for the 6 year old it is level, and by matches won 4 points under Easy (69% against 73%), the same gap as before the edge and inside the noise. Kids is Easy underneath, so it has the same edge. The 7 to 8 year old no longer settles near 81%: 16 runs of 150 from r 0 (settled from match 61) put him at 0.984 ± 0.002, winning 89 ± 1% by 3.07 (median 3), where before they put him at 0.957 ± 0.005, winning 82 ± 1% by 2.20 (median 2). He settles at the ceiling, so what he wins is what the ceiling gives him, and the ceiling may not be harder than Easy, which is easier for him now. Two recalibrations were measured at the ceiling before the review and not kept: Kids with half of the carrier levers, 87% by 2.62 for him and 63% by 1.25 for the 6 year old; with none of them, 86% by 2.29 and 58% by 1.08. Either brings him nearer, and either makes the ceiling harder than Easy for the 6 year old, by margin and by matches won (Easy at 90 was then 75% by 1.64), which the rule does not allow. Move Up to Easy now comes up in 4 of his 16 runs (median match 97), 1 of 16 before. **Open for the owner:** 89% against the 81% aim. Which way to go is his: a smaller edge on Easy (which brings both down), Kids without the carrier levers (harder than Easy for the youngest), or Kids as it is.

`node tools/edge.mjs`, in the default gate, checks who has it, each lever's size, the Line Break (its window, its call, once a carry with a won Get Past's own call counted, the On Fire banner it lights carrying the call), On Fire's Easy numbers and the meter, and EDGE off drawing as 90353c3. The meter by each team code fills in thirds: a run of one moment of two shows half.

**Sprint with the ball, trimmed (20 Dec 2026).** The owner, passing on a 9 year old tester's verdict: "the sprint is maybe just a little bit too powerful. The duration's fine. It was able to break through". His choice was With the Ball: your carrier's burst on Easy is x1.03 (`SPRINT.mulBall[0]`, `src/duels.js`), half of the x1.06 it was. The chase sprint (x1.25), the meter (2 seconds, 1.5x the drain with the ball, the refill), Normal and Hard are as they were, and Kids keeps x1.06 (`SPRINT.kidsBall`), draw for draw: `kidbots.mjs` prints the same lines. It is yours alone: a CPU side's carrier keeps the old table (`SPRINT.cpuBall`, x1.06 / x1.06 / x1.05). The CPU never chooses to sprint with the ball on Easy, but a man who gathers the ball at the end of a chase keeps his burst while the gap is over 2.5m, and an ease-out can run on with it; the review of 20 Dec 2026 found those carriers trimmed too, so `cpuBall` was added. It is not an `EDGE` lever, so Two Player on Easy has it too, and Two Player chosen on Kids plays as Easy (`M.kids` is never set for two players), so both seats there get x1.03. So does a Kids child's My Player career, which plays as Easy (`{ easy:true }` in `careerMatchOpts`, `src/career.js`, the owner's call); A Kids Quick Match, and a Kids career that is not My Player, keep x1.06. Quick Match's rules as `tools/bot.mjs` plays them (arcade, live duels, 2-minute halves), 480 matches at each of SEED 7 and 11, so 960 a row, with this build's goal kicks and `SPRINT.cpuBall` (re-run 20 Dec 2026 after the review, which found the first table came from a scratch runner no tool could repeat): `PROFILE=casual node tools/bot.mjs 480 120 --diff 0`, with `SPRINT='{"mulBall":[1.06,1.06,1.05]}'` for x1.06 and `NOSPRINTBALL=1` for never sprinting with the ball, and `PROFILE=bot` for the scripted bot:

| Easy, Quick Match | Won | Score | Margin | Tries | Line Breaks | Broken tackles | Fends |
|---|---|---|---|---|---|---|---|
| Casual adult, x1.06 (before) | 90.6% | 19.1-2.8 | 16.3 | 2.70-0.28 | 1.73 | 41.3 | 6.09 |
| Casual adult, x1.03 (after) | 91.7% | 18.3-2.7 | 15.6 | 2.59-0.26 | 1.67 | 41.3 | 6.36 |
| Casual adult, never sprinting with the ball | 90.6% | 18.0-2.6 | 15.5 | 2.57-0.26 | 1.62 | 41.7 | 6.21 |
| The scripted bot, x1.06 / x1.03 | 99.6% / 99.5% | 39.4-1.3 / 38.1-1.4 | 38.2 / 36.7 | 5.81 / 5.62 | 3.75 / 3.48 | 36.3 / 36.7 | 6.28 / 6.62 |

The trim is about feel more than results: the casual adult wins about 91% at every value (each share ± about 1 point; never sprinting with the ball, the two seeds give 93% and 88%), x1.03 takes off most of what the with-ball sprint was worth to him (0.7 of 0.85 points a match), and the bot's margin drops by 1.5 points. It does not cut tackle breaks: broken tackles stay at about 41 a match and Fends do not fall. What a child sees as breaking through when he keeps Sprint held into a tackle is likely the Fend: a carrier sprinting as the tackle comes in has every broken tackle counted as a Fend, keeping his speed (`src/contact.js`, `k.cSprint`), and the trim left that rule as it was (the next change takes it on).

**Sprint Fends weakened (20 Dec 2026).** The owner's second choice on the same verdict: "Also weaken sprint fends". On Easy a tackle your carrier breaks at a sprint is no longer always a Fend. It is one only by the rule without the sprint (the roll 0.35 over the odds, with a power edge); otherwise he stumbles for 0.35 seconds at x0.6 (`CONTACT.fend.easy`, `src/duels.js`; an ordinary broken tackle's stumble is 0.15 seconds at x0.9), so the cover can get back to him. How often he breaks the tackle is unchanged. Its reach is the with-ball trim's: yours alone, and both seats of Two Player on Easy; Kids, Normal, Hard and the CPU's carriers keep the Fend at a sprint, and `kidbots.mjs` prints the same lines. Kids here is a Kids Quick Match and a Kids career that is not My Player: a Kids child's My Player career plays as Easy (`{ easy:true }`, the owner's call), so it has the change, as it has the trim (`tools/career-pro.mjs` checks both careers). The Skill Games have it whatever the Difficulty, as they have the trim, since every game plays on Easy (`src/practice.js`); a Kids game keeps the Fend. Create a Gap is the one where your carrier sprints into a tackle (`tools/drills.mjs` checks it from a Hard player's settings). It draws no random number of its own, but a stumble moves the match after it, so the pinned matches where a person on Easy breaks a tackle at a sprint moved; `CONTACT='{"fend":{"easy":null}}'` gives every earlier pin back. Measured as the table above (`tools/bot.mjs`, `SEEDS=7,11`, 480 at each, so 960 a row; before is `CONTACT='{"fend":{"easy":null}}'`), with a third player: the casual adult holding Sprint into contact, as a child does (`HOLDSPRINT=1`; without it he lets go once a defender ahead is within 6m, so he breaks a tackle at a sprint about once in four matches). Carry on is how far he runs from the broken tackle until the carry ends; not sprinting, it is 3.6m (casual), 3.8m (holding) and 6.6m (the bot), before and after:

| Easy, Quick Match | Won | Score | Tries | Line Breaks | Broken tackles | Fends | At a sprint | Fends at a sprint | Carry on after one | A try from it |
|---|---|---|---|---|---|---|---|---|---|---|
| Casual adult, before / after | 91.7% / 91.6% | 18.2-2.6 / 18.0-2.7 | 2.58 / 2.55 | 1.66 / 1.66 | 41.2 / 41.1 | 6.36 / 6.15 | 0.25 / 0.26 | 0.25 / 0.04 | 17.1m / 13.0m | 34% / 28% |
| Holding Sprint into contact, before / after | 92.6% / 89.2% | 18.7-2.5 / 17.7-2.6 | 2.67 / 2.51 | 1.72 / 1.58 | 41.5 / 40.9 | 17.34 / 5.95 | 13.0 / 13.0 | 13.0 / 1.9 | 4.7m / 3.5m | 3% / 3% |
| The scripted bot, before / after | 99.5% / 99.6% | 38.1-1.4 / 37.0-1.5 | 5.62 / 5.46 | 3.48 / 3.36 | 36.7 / 37.0 | 6.61 / 5.43 | 1.39 / 1.58 | 1.39 / 0.26 | 23.3m / 18.3m | 51% / 39% |

A tackle broken at a sprint now carries him about a quarter less far, and a try from that carry falls from 34% to 28% (casual adult) and from 51% to 39% (the bot). Carry on runs from each break to the end of its carry, a second break in the same carry included (the PR 69 review found the first count stopping at the second break; corrected 20 Dec 2026). The child holding Sprint into contact loses his Fends at a sprint (13.0 a match to 1.9) and wins 89% where he won 93%. Easy's balance hardly moves: broken tackles stay at about 41 a match, and never sprinting with the ball leaves them at 41.7, so they are not the sprint's. What changes is how a sprint into a tackle feels.

## Adults

A moment on the ball after a pick-up (`src/space.js`, 2026-12-16). The owner, playing Adults on his iPhone: "the opposition's almost suffocating ... tackled almost immediately and then having to pick up ... there's no flow to the game".

When your man picks the ball up from a ruck, or takes it from a scrum or a lineout, the CPU's men run on as they were running for 0.3 seconds before they turn to him (`SPACE.react`). After a pass they come at once, as before. It is for a person against the CPU on Adults only: Juniors, Minis, Professional, International, Two Player, AI v AI and the drills play as they did.

Measured over 320 two-minute-half matches a row, on seeds it was not tuned on, with three scripted players. They are stand-ins, not people.

| Player | Setting | Won | Average score | Pick-ups hit within 1 s | Metres after a pick-up |
|---|---|---|---|---|---|
| Newer (slow to react, seldom passes) | off | 81% | 20.8-9.1 | 48% | 7.1 |
| Newer | on | 91% | 26.2-7.9 | 29% | 9.2 |
| Casual (passes a lot) | off | 72% | 12.4-6.5 | 9% | 2.2 |
| Casual | on | 76% | 14.1-5.3 | 5% | 2.6 |
| Runner (keeps the ball, good hands) | off | 95% | 27.5-4.5 | 38% | 6.6 |
| Runner | on | 98% | 32.7-4.1 | 23% | 8.6 |

Tried and left out: the CPU's line standing 3 to 5 m back at the ruck instead of 1.6 m, and fewer men coming at the carrier. Neither gave him longer. The same delay after every catch as well made the casual player win 92%.

## Kids

A level below Easy for 6 to 10 year olds, and a grown-up check in front of anything that costs money or leaves the game.

**No grown-up check on switching** (the owner, 2026-11-14: "remove the calculation for anybody - the game isn't violent so i am ok with switching back"; and the same day, "for minis flag that it's different and that they should stay as is unless they're sure"). The grown-up check guards money and the ways out of the game alone: a purchase, Restore Purchases, Get the App, Privacy and Support, the Supporters' Wall, Add Your Team and installing the web version, as Apple asks of a Kids-category app (store-listing/APP_STORE.md). Switching the game itself happens at once for everyone, with the same end state a right answer used to give: the Difficulty row off Kids, an age group in Settings or on My Profile, and Grown-Ups' Move Up to Easy and Reset Kids Level. A Mini (`profile.age` `'mini'`) leaving Mini for another age group, or taking the game off the Kids level (the Difficulty row, Move Up to Easy), is asked first instead (`minisAsk(onGo, onKeep)`, src/kids.js; `#m-minis`): **Leave Minis?**, one line, "Minis is tag rugby, with no tackles or contact games.", then **Change | Keep Minis** in equal halves, 48px tall (44 on a short landscape phone). Change switches at once; Keep Minis, Escape and a controller's (or Android's) Back leave everything as it was. Nobody else is asked anything. The focus starts on Keep Minis (a controller's ring there, with no DOM focus), the arrow keys go between the two, the page under it is inert but Turn Your Phone Sideways, the ring goes back on the button that asked, and a double tap that opened it never reaches Change (`CONFIRM.gap`). Over the Grown-Ups card (Move Up to Easy) the card hides under it and comes back either way, as it did for the check. It sits over every card but the grown-up check. `tools/kids.mjs` (sections 1 and 11b), `tools/profile.mjs`, `tools/home.mjs` and `tools/together.mjs` pin it. The home's Difficulty row (under Settings) reads **Kids | Easy | Normal | Hard**; a new game starts on Normal as before, and an old save loads on the level it had.

**How it is stored.** `settings.kids`, a flag layered on Easy: Kids saves `diff:0, kids:true`. Every lever table in the engine (`DIFF`, `KICK.fill` and `band`, `SPRINT`, `CONTACT.contact`, the duel windows, `COVER`, `MOVES.dummy.bite`) is an array by level 0..2, and the save keeps `diff` as 0..2, so a fourth level would mean a fourth entry everywhere or a shift in what a saved value means. As a flag, a saved `diff` means what it always did, a save without the flag loads unchanged, and anything that reads `settings.diff` or `levelOf` sees Easy, the nearest level. The flag counts only with `diff` 0.

**Who gets it.** `newMatch(..., { kids:true })` sets `M.kids` only for one player on Easy: never AI v AI, the demo or two player, whatever is asked. `startMatch` passes `kids:kidsLevel()` and the rating, so Quick Match, Championship and Career play it. In Skill Games only the Kicking and Driving drills ask for it (`kids:true` in `PRACTICE_DRILLS`), so at Kids the kicks have the aim set and the wider, slower band, and your pack has the extra shove; the training spaces never read `M.kids`, and Defend a Breakaway and Create a Gap stay on Easy (Kids' automatic switch would play Defend for you). Every lever reads `M.kids`, so the sims, the demo and the balance tools draw exactly what they drew before: AI v AI at all three levels, the bot's matches at all three levels and the demo hash identically to the build before Kids (SEED 5).

**The half: 2 real minutes** (the owner, 2026-11-09: "for kids have 2 minute halves default", then "2 Real Minutes"). A Kids half lasts the half chosen in Settings (2, 4 or 6 minutes) on a real clock; before, 2 match minutes at the Kids pace took about 2:40. The match still runs at `MATCH_PACE.kids` (0.75), so `newMatch` makes the half that share of the chosen half in simulated seconds (`M.halfLen` 90, 180 or 270, `M.realClock` 0.75), and the Golden Try, half a half, is 45 simulated seconds at 2 minutes, a real minute. The scorebug's clock reads real time in a Kids match, the simulated clock divided by the pace (`fmtClock`): each half counts up from 0:00 to 2:00 at the hooter and holds there through Last Play, the Golden Try to 1:00. Every other match keeps the match clock, 00:00 to 40:00, then on to 80:00 and 90:00. The pause card and the full-time card show no clock. Play stays at the slower pace, so a quarter less happens in a half. The close-up quota is read off the simulated half like everything else in it (`duelGate`), so it is one a half at 2 minutes instead of two, and it binds: settled, the 7 to 8 year old has 2.2 close-ups a match, where a quota of two would give him 2.6 and the 120-second half gave him 3.0 (16 runs of 150, SEED 7, matches 61 to 150; at r 0.97 over 200 matches, 2.1, 2.4 and 2.9). Per real minute of match clock that is the rate he had before, 0.55 against 0.56 (a quota of two would give 0.65), and he wins 82% by 2.2 tries with either quota. A quota read off the real half would give him back two a half, at a sixth more close-ups a minute than before, and the calibration below would need measuring again. Only where the Kids pace runs: a drill that takes the Kids help keeps its own clock (`matchPace` is 1 there), and Quick Match off Kids, Championship, a career off Kids (and My Player on Kids, which plays Easy), Two Player, AI v AI, the demo, the drills and the balance tools are as they were (`tools/kids.mjs` section 14 pins a seeded fingerprint of them to 909fe3a, the build before).

**The rating.** Kids is a scale, not one setting, and it starts easy and gets harder as the child wins. One hidden number, `settings.kidsR`, runs from 0, where every child starts (Kids exactly as it was before the scale), to 1, the ceiling, where every lever on the scale but the passing pace and the offload is 85% of the way from there to Easy. A local mismatch at that ceiling (the other side weaker by the Stronger Side gap, nations left as they are) plays the CPU's contest at Juniors' terms, never past them; below the ceiling the scale is unchanged, so a six-year-old is not made harder than Juniors. The 81% aim and the local derby were not remeasured. The passing pace (how long a pass hangs, both sides', and your catcher's moment before an AI man can commit) runs from PR #14's calm Kids passing at the start to the old pace at the ceiling, the one the calibration below was measured at (the owner, 2026-11-09: "Keep Kids at Most Easy"), so on those two the ceiling passes Easy's. The ceiling as a whole is still a little easier than Easy (Calibration). As a Kids match starts, `kidsTune(r)` puts each lever in `KIDS_SCALE` on the straight line between its start and its ceiling. Four aids hold all the way up the scale: the aim set at a goal kick (the path shows it, the stick does nothing, the hints and tutorial say so) and a release in the gold struck true, any button acting in a close-up (a button in a Get Past goes the open way), the ring moving to your best defender once it has sat 0.5s on a man, and your man chasing the ball at 80% of his pace when you let go of the stick. Quick Match, Championship and Career all play the child's one rating (`startMatch` passes it). The Kicking and Driving drills keep the help they always had, the start of the scale, whatever the rating.

**Reset Kids Level.** One device keeps one rating, so siblings share it. Grown-Ups (in the app, and on the web once it is on the free tier) shows **Reset Kids Level** under Privacy and Support once the rating has moved; pressed, it puts `settings.kidsR` back to 0 at once (no grown-up check since 2026-11-14) and says so. `tools/together.mjs` section 12 pins it.

**Move Up to Easy.** A child who has outgrown Kids gets a quiet nudge to a grown-up, never to the child: after five Kids wins in a row by 4 or more tries at the top of the scale (`KIDS_EASY` in src/kids.js), the home's Grown-Ups button carries a dot and Grown-Ups offers **Move Up to Easy**, at once (no grown-up check since 2026-11-14; a Mini is asked Leave Minis? first). The threshold comes from replaying the calibration's settle runs: by 5 or more, it never came up for the 7 to 8 year old (0 of 32 runs), the 6 year old or the stick masher, and came up for every sharp 10 year old (median match 39). Since the half went to a real clock (The half) a quarter less happens in a match, and 5 or more came up for only 5 of 16 of the 10 year olds, so it is 4 or more now (Calibration, At 2 real minutes). The Kids rating is kept for a sibling. `tools/together.mjs` section 13 pins it.

| Lever (`KIDS_SCALE`, `src/kids.js`) | Easy | Kids start (r 0) | Kids ceiling (r 1) |
|---|---|---|---|
| The other side's pace (`diff.cpuSpeed`) | 0.97 | 0.92 | 0.96 |
| Their tackle on your carrier (`diff.cpuTackle`) | 0.56 | 0.45 | 0.54 |
| Their interceptions, ruck turnover edge (`cpuIntercept`, `turnover`) | 0.10, -0.03 | 0.05, -0.05 | 0.09, -0.035 |
| Their scrum, lineout contest and jump spread (`scrumCpu`, `lineContest`, `lineSigma`) | 0.60, 0.55, 0.19 | 0.45, 0.35, 0.28 | 0.57, 0.51, 0.21 |
| Your ringed man's contact tackle and dive (`tackle`) | as set | +0.10 | +0.02 |
| Your side's knock-ons on a catch (`hands`) | as set | a tenth | 0.82 of them |
| The ball jolted from your tackled carrier (`jolt`) | as set | 0.15 of it | 0.83 |
| Your offloads that get away (`offload`) | 70-85% | 95% | 85% |
| How far your passes stray (`passErr`) | as set | 0.4 of it | 0.88 |
| The gold ring in a close-up (`duelWin`) | as set | 0.2s longer | 0.04s longer |
| A close-up you get wrong, early, late or the wrong way (`save`) | lost | always comes off | comes off 20% of the time |
| Goal kicks: the gold band, its cap, the meter, drop-goal chargers (`kick`) | as set, 0.24, as set, full pace | twice as wide, 0.34, 1.6x slower, 65% | 1.2x, 0.26, 1.12x slower, 93% |
| Your scrum shove and lineout reach (`scrum`, `reach`) | | +0.25, +0.12m | +0.05, +0.03m |
| How long a pass hangs, both sides' (`flight`, from `PASS_FLIGHT`) | 1.2 | 1.4 | 1, the old pace |
| Your catcher's moment before an AI man can commit (`grace`) | 0.25s | 0.35s | none |

After each completed one-player Kids match (`kidsAdapt`, called from `finishMatch`: full time only, so never a match quit early, and never practice, AI v AI, the demo, two player or a career's My Player match, which his teammates play) the rating takes one fixed step, by the result in the child's side's points and tries (`KIDS_ADAPT`):

- a win by more than 3 tries: up 0.05;
- any other win (a win on a kick included): up 0.01;
- a draw: down 0.01;
- a loss: down 0.05, or 0.10 by two tries or more.

A step is the same size anywhere on the scale; 0 and 1 only stop it. So a loss near the start lowers the rating as surely as one near the top, and a child who loses more often than he wins goes back to the start. (The first version moved it a share of the way to the ceiling or the start, so near the start a loss barely moved it, and at 0 not at all, while a win still lifted it: a child who lost most of his matches was held above the start, where he lost more. It also shrank each step up by what was left to the ceiling, which held the 7 to 8 year old at about 0.85, short of the top, winning by 3.2 tries.) No match moves it more than a tenth of the scale, and twenty big wins in a row take it from the start to the ceiling. It settles where a child's wins and losses balance: below that point his wins outweigh his losses and it climbs, above it the other way, and the nearer it gets the more nearly they cancel, so it drifts in more and more slowly rather than swinging from end to end. It is saved with the settings, a number from 0 to 1 kept to three places; anything else is ignored, and a save from before the rating starts at 0. Nothing on screen shows it, and nothing says the game got harder.

**Calibration.** `node tools/kidbots.mjs` plays scripted children against the CPU through the real input path, 2-minute halves (120 simulated seconds a half until the half went to a real clock, 90 since: At 2 real minutes, below), Quick Match's rules (On Fire, the Golden Try), each match on its own seed (SEED 7), the six nations at the ratings it was measured with (from before the XV ratings, so the figures below reproduced until PR #14's passing came in; with the passing pace on the scale they are near again: Since the PR #14 merge, below):

- **6 year old**: defends a quarter of the time, and for 40% of the rest still pushes the stick at the try line (otherwise he lets go of it, and the chase takes over); reacts about 0.9s late to a change of possession; a weaving run, a pass or a chip now and then at random, no side step, no Sprint; presses in 60% of close-ups at a random moment; a goal kick released anywhere within 0.25s of the gold's centre; slow scrum taps.
- **7 to 8 year old** (the one the level is aimed at): defends 60% of the time, and for a quarter of the rest pushes the stick at the try line; reacts about 0.5s late; passes when a tackler is on him now and then, steps away from the man in front on 40% of his carries, sprints into space on 30%, offloads on a fifth of the cues; presses in 90% of close-ups about the gold (0.2s spread), the right way three times in four; a kick released within about 0.12s of the centre.
- **sharp 10 year old**: the harness's average player (`bot`), the aim left to Kids.
- **stick masher** (`masher`, run only when named): the 6 year old, except that he never defends, keeps the stick pushed at the try line 70% of the time instead of letting go, and presses in every close-up at a random moment. He is there to check that a child who struggles is taken back down.

| Child | Easy | Kids start (r 0) | Where r settles | Settled | Kids ceiling (r 1) |
|---|---|---|---|---|---|
| 6 year old | 15-11, tries 2.3-1.4, won 57% | 42-7, tries 6.0-0.9, won 94% | 0.73 ± 0.01 | 26-13, tries 3.9-1.8, won 72% | 21-15, tries 3.2-2.2, won 60% |
| 7 to 8 year old | 17-7, tries 2.5-0.9, won 74% | 47-2, tries 6.7-0.2, won 100% | 0.96 ± 0.004 | 24-7, tries 3.6-0.9, won 81% | 24-7, tries 3.6-0.9, won 80% |
| sharp 10 year old | 36-2, tries 5.2-0.25, won 96% | 65-1, tries 9.2-0.05, won 100% | 1.00 (0.999) | 40-2, tries 5.8-0.13, won 99% | 40-2, tries 5.9-0.14, won 99% |
| stick masher | 15-14, tries 2.4-2.0, won 55% | 39-20, tries 5.5-3.0, won 76% | 0.12 ± 0.01 | 36-22, tries 5.1-3.3, won 69% | 20-32, tries 3.0-4.8, won 35% |

Each fixed column is 200 matches (`node tools/kidbots.mjs at easy`, `at 0,1`); the try margin's standard error there is about 0.2 tries (0.3 for the masher). Where r settles is 16 runs of 150 matches from r 0 (`node tools/kidbots.mjs settle`): the mean rating over matches 61 to 150 of each run, ± the standard error across the 16 runs, and Settled is those 1,440 matches (the margin's standard error 0.07 to 0.11 tries counting each match on its own; across the runs, where the rating's feedback holds each run's results together, 0.03 to 0.06). The runs' mean rating is within 0.05 of where it settles by match 36 for the 7 to 8 year old, 52 for the 6 year old, 22 for the 10 year old and 6 for the masher, and stays there to match 150, so the runs have stopped climbing well before the matches counted. The same runs on another seed (SEED 13) agree: the 6 year old settles at 0.72 ± 0.02, winning 73% by 2.14 ± 0.09 tries, and the 7 to 8 year old at 0.96 ± 0.004, winning 81% by 2.74 ± 0.07.

Settled, the 7 to 8 year old sits at the top of the scale (0.96) and wins 81% of his matches by 2.70 ± 0.07 tries (median 3): 38% by 4 tries or more, 27% by 2 or 3, 17% by 1 or less or on a kick, and he draws or loses the rest. He concedes no try in 46% of them, one in 31% and two or more in 23%. That is the aim (most matches won, by about 2 to 3 tries, a try conceded now and then), but at the top of its range rather than in the middle: 2.7 tries is the least margin the scale gives him (2.72 ± 0.20 at r 1), and his margin spreads about ±2.8 tries from match to match, so a win by 4 or more is still his single commonest result. Bringing him nearer 2.5 would take a firmer ceiling, and the ceiling is already only 0.1 tries of margin easier than Easy for the 6 year old. The 6 year old still wins most (72%, by 2 tries at the median) at 0.73. The 10 year old reaches the ceiling within about 25 matches, still wins 99% there by 6, and belongs on Easy. The masher is held near the start (0.12), winning 69%; under the first rule he would have been held at about 0.48, winning 55% (that figure is the rule replayed over the fixed-rating matches, every 0.1 of the scale, not a run of its own).

**Since the PR #14 merge** (measured 2026-11-09, 16 runs of 150, SEED 7). PR #14's calmer passing, all the way up the scale, took the settled 7 to 8 year old to 0.99, winning 92% by 3.51 ± 0.07 tries (with `PASS_FLIGHT='{"match":1,"kids":1,"grace":[0,0,0],"graceKids":0}'` the same runs gave 0.97, 84% by 2.7). With the passing pace on the scale (PR #14's at the start, the old pace at the ceiling) he settles at 0.97 ± 0.003 and wins 83 ± 1% by 2.69 ± 0.07 tries (median 3), back on the aim. At the ceiling he wins 84% by 2.85 and on Easy 81% by 2.23 (200 matches each), so the ceiling is still easier than Easy. The 6 year old, the 10 year old and the masher were not re-measured. The real order did not move the six nations: `CLUB_RATED=band` gives the same results byte for byte.

**Against local sides the gap remains.** `SIDES=FAR,WIM` plays one pairing instead of the six nations. Weak sides score little, so a local derby gives more wins for the same margin, and no Kids setting at or under Easy brings one to 81% won: Easy itself wins Farnham v Wimbledon 89% by 1.57. So at the top of Kids a 7 to 8 year old wins about 91 to 100% of his local matches:

| Pairing (7 to 8 year old, settled) | Before (PR #14's passing all the way up) | After (the passing pace on the scale) |
|---|---|---|
| The six nations (the calibration) | 0.99, won 92% by 3.51 | 0.97, won 83% by 2.69 |
| Farnham v Wimbledon (61 v 58, Quick Match's first opponent until 1.7) | 0.995, won 96% by 2.82 | 0.99, won 91% by 2.18 |
| Farnham v Haslemere (61 v 46, the tools' Quick Match) | 1.00, won 100% by 4.24 | 1.00, won 100% by 3.69 |

A child who keeps winning big at the top of Kids has Move Up to Easy offered to his grown-up (above), which takes him up a level.

**At 2 real minutes** (2026-11-09, the owner's "2 Real Minutes"). A Kids half is now 90 simulated seconds where it was 120 (The half), so the same runs again: 16 of 150 matches from r 0, settled from match 61, SEED 7 unless named. Before is the build before (909fe3a): the six nations and the local sides as measured for the real order above, and the 6 year old and the masher measured again on it (8 runs each), since their figures in the first table predate PR #14's passing.

| Child, sides | Before (120 simulated seconds a half) | After (90: 2:00 on a real clock) |
|---|---|---|
| 7 to 8 year old, the six nations | 0.97, won 83% by 2.69 (median 3) | 0.97 (0.966 ± 0.004), won 82 ± 1% by 2.23 ± 0.06 (median 2) |
| the same, SEED 13 | 0.96, won 81% by 2.74 (before PR #14) | 0.97 (0.966 ± 0.004), won 82 ± 1% by 2.18 ± 0.06 (median 2) |
| 6 year old | 0.79 ± 0.02, won 73 ± 2% by 2.03 (median 2) | 0.75 ± 0.02, won 74 ± 1% by 1.86 (median 2) |
| sharp 10 year old | 1.00, won 99% by 5.8 (before PR #14) | 1.00 (0.999), won 98% by 4.33 (median 4); SEED 13 99% by 4.36 |
| stick masher | 0.24 ± 0.02, won 72 ± 2% by 2.24 | 0.20 ± 0.01, won 73 ± 1% by 1.93 |
| 7 to 8 year old, Farnham v Wimbledon | 0.99, won 91% by 2.18 | 0.97, won 89 ± 1% by 1.68 (median 2) |
| 7 to 8 year old, Farnham v Haslemere | 1.00, won 100% by 3.69 | 1.00 (0.998), won 98% by 2.84 (median 3) |
| 7 to 8 year old at the ceiling (r 1, 200 matches) | won 84% by 2.85 | won 84 ± 3% by 2.04 ± 0.16 |
| 7 to 8 year old on Easy (200 matches) | won 81% by 2.23 at 120 (Easy as played: its half is unchanged) | won 74 ± 3% by 1.51 ± 0.15 at 90 (`HALF=90`, like for like) |

The share won holds and the margin shrinks with the half. The 7 to 8 year old still settles at the top of the scale and wins 82% (the aim's 81%); his margin, 2.2 tries, is about three quarters of 2.7 because the half is three quarters as long (per real minute of match clock it is a little more: 0.56 tries against 0.50), still in the aim's 2 to 3. `KIDS_ADAPT` is unchanged: it can only take the rating down from the top, which would buy margin back with a share of wins above the aim, and the ceiling cannot go up (the owner, 2026-11-09: "Keep Kids at Most Easy"). The 6 year old settles about where he did (0.75 from 0.79, winning 74% from 73%), and the struggling child is still held near the start (0.20 from 0.24), winning about three in four. The ceiling stays easier than Easy: at the same half it wins 84% by 2.04 where Easy wins 74% by 1.51, and against Easy as played (120 simulated seconds) it wins more by a little less. Local sides still win more for the same margin: 89 to 98% now, from 91 to 100%.

Move Up to Easy was the one thing the shorter half broke: by 5 or more tries it came up for only 5 of 16 sharp 10 year olds (median match 137; 10 of 16 on SEED 13, median 81), where it had come up for 16 of 16 by match 39, since a quarter less happens in a match. By 4 or more (`KIDS_EASY.margin` 3, was 4: the old 5 tries scaled by the shorter half) it comes up for 14 of 16 (median match 51; 14 of 16 on SEED 13, median 43) and still never for the 7 to 8 year old on the six nations (0 of 16 on each seed), the 6 year old (0 of 16) or the masher (0 of 16). Four in a row, or a margin of 3 or more, would have caught 7 to 8 year olds (4 of 16 and 2 of 16), and staying at 5 or more would have left 17 of the 32 10 year olds on Kids. Against Farnham v Wimbledon, Quick Match's first opponent, it never comes up for the 7 to 8 year old; against Farnham v Haslemere, where he wins 98%, it does for 4 of 16, which is what Move Up is for (above).

Easy against the ceiling, the ceiling is a little easier for each of the first three children: 0.1 tries more margin for the 6 year old, 1.1 for the 7 to 8 year old, 0.7 for the 10 year old. The always-on aids are most of that; with the scaled levers at 90% of the way to Easy instead of 80%, the 6 year old did no better than on Easy. Not for the masher: he wins 55% on Easy and 35% at the ceiling, because the automatic switch hands his stick to the man best placed to tackle and he runs that man towards the wrong try line. The rule keeps him near the start, where Kids still helps him.

Before the scale (Easy against Kids for the same player, scratch bots, SEED 7 and 11): the harness's average player went from 30-2 to 60-1, a rough child who defends half the time from 13-6 to 37-1, and one who never defends from 9-13 to 35-2. The hands-off chase is what saves a child who never defends: without it that child conceded 3.1 tries a match even on Kids; with it, 0.2. Its pace hardly matters (0.15 to 0.2 tries against from 60% to 80%; 0.03 at full pace), so it runs at 80%, a little behind his teammates.

AI v AI at all three levels (asked to play Kids or not), the demo, the harness's player at Easy, Normal and Hard (with and without Quick Match's arcade) and two player at three pairs of levels all hash identically to 0397251, the build before the rating (SEED 5 and SEED 41, with the fixed-step rule), with the same number of random draws: nothing outside Kids changes.

**Since the edge on Easy** (2026-11-10, Easy above). Kids is Easy underneath, so it has the edge too: the Line Break (called and heard, no hold), On Fire after two good moments for 15 seconds, and the stronger carrier. The ceiling is still at most Easy at the same half for each child by margin, and for the 6 year old 4 points under it by matches won, as before the edge; the 7 to 8 year old now settles at the ceiling (0.984), winning 89% by 3.1 tries where he won 82% by 2.2. Bringing him back nearer 81% would take a ceiling harder than the new Easy for the 6 year old; the owner chose to keep the edge in Kids (2026-11-10), so children win more and Move Up to Easy comes sooner.

**Since the knock-ons** (2026-11-11, Catching and knock-ons). The levers act in Kids too, `KIDS.hands` still on top for your side. The 7 to 8 year old settles at 0.988 where he settled at 0.984, both at the ceiling, winning 91% by 3.21 tries against 89% by 3.07, and Move Up to Easy comes up in 8 of his 16 runs (median match 78) against 4 (97). The ceiling is still at most Easy at the same half for each child by margin, and for the 6 year old 1 point under it by matches won where it was 4.

**Two Player** keeps Easy | Normal | Hard per player. Kids there would need its own per-player store, per-side levers and a rule for a close-up the other player chooses; Two Player is for computers, so it is left as it is.

**The grown-up check.** `parentGate(onPass, onCancel)` opens `#m-gate`: "Ask a Grown-Up", a multiplication written in words (a teen times six to nine with a three-figure answer: 22 questions, 102 to 171), and ten figure keys with Delete | Cancel (two rows of five on a screen under 560px). Only the right answer calls `onPass`; a wrong one asks a new question, and a second wrong one in a row rests the keys ("Wait", the keys dimmed and a bar running down) for 10s, then 20s, 40s and 60s at most until a right answer. The rest outlives the card, so shutting it and opening it again does not skip it; in the app it outlives the game too (the rest's end and the count of rests are kept under `tryline.gate` and read back at start), so closing the app does not skip it either. Tapping 9 and 0 in turn, which passed the first cut in about 100 taps, now never passes, and a thousand random guesses take about eight hours of rests. Touch, the keyboard (figures, Backspace, Escape, Tab inside the card: the rest of the page is inert) and a controller (the card is the nav layer; Back is Cancel) all reach it. Opened by touch or the keyboard, the DOM focus starts on 1; opened from a controller, the chalk ring does and there is no DOM focus, so only one key is outlined. The card sits over every other card and under Turn Your Phone Sideways (`#rotate`, raised to z-index 40 so it covers the practice card as well). Where the game reaches outside itself:

- **Install Game** (the browser's install prompt): behind the check.
- **Import** (App Store build): the import code calls the check before it fetches.
- **Updates**: not gated, and nothing to tap. A new version is the game's own files, already downloaded from the game's own site, and it goes in by itself on a quiet home menu.
- **The service worker** and **Google Fonts**: automatic loads of the game's own files and its two typefaces, not something a child opens. There are no ads or share buttons; every purchase, Restore Purchases and the Privacy and Support links are behind the check too ([store/README.md](store/README.md)).

[PRIVACY.md](PRIVACY.md) says what the game stores and that it collects nothing.

**App Store Kids category checklist.**

- Done: no ads, no analytics, no tracking, no accounts or chat, and every purchase behind the grown-up check (`tools/kids.mjs` checks the bundle for the usual ad and analytics names and the page for links); nothing about the player leaves the device; the grown-up check before installing and before import; a privacy note; a level a 6 year old can play.
- Remains for the native build: bundle the two fonts so no request goes to Google; host PRIVACY.md and give its address, with a contact address, in App Store Connect; choose the age band (6-8 suits Kids) and declare Data Not Collected; add no SDK that collects anything (analytics, crash reporting, ads) to the Capacitor project; put `parentGate` in front of every native-only way out (import's fetch, any support, rating or privacy link); hide Install Game and Updating, which mean nothing in the app; check the card on an iPhone and an iPad, VoiceOver included.

**The home on a small phone.** Settings is its own step now (Home, its box on the home): Difficulty across the top, Sound | Match Help (and Grown-Ups in thirds with them where the store is live), then Half Length | Camera, every target 44px (Camera's four at least 44px wide at 568px), and it fits 844x390 and 667x375 without a scroll. At 320px tall the three rows fit too, each label still over its control (the panel's padding a little tighter), so the ring steps down a row at a time.

**The ring in a tackle.** On Kids the ring never leaves your man while he is bound in his own tackle, so a dominant one still reads as his (Stopped, in place of Big Hit, with no freeze or shake, here and in a career's Minis: `matchMild`; Tripped and Ankle Tap are his too). Whether a Kids match should have tackles and scrums at all is for the owner.

`node tools/kids.mjs` checks the setting, the save (a round trip, old saves on each level, partial and bad ones), each lever on in Kids and off on Easy and in AI v AI, the ring staying on a bound tackler, the rating (the scale's start and ceiling lever by lever, the straight line between them, bounds, the update rule and its step sizes, each step the same size anywhere on the scale, a child who loses every other match going back to the start and one who wins big climbing to the top, its save, old saves, and who moves it: Quick Match, Championship and Career at full time, never a match quit early, Easy, two player, AI v AI, the demo or a drill), the check's pass and cancel paths, its three-figure answers, its rests (two keys in turn and random taps), the controller's focus, its place over the other cards, and the half (section 14: a Kids half at each length is the chosen half times the Kids pace in simulated seconds and the chosen half in real time, the Golden Try half of it, in Quick Match, Championship and a Whole Team career; the scorebug's real clock, 0:00 to 2:00 each half and holding at the hooter; a whole Kids half through the real frame loop taking 2:00 of real time while the clock runs; and every other match, Easy, Normal and Hard at each length, Two Player, My Player on Kids, AI v AI, the demo and a drill, keeping its half and its clock, with a seeded fingerprint pinned to 909fe3a). `node tools/kidbots.mjs` is the calibration above: tens of minutes long, so not part of `check.mjs`.
## Sound

The game carries 58 mono AAC recordings at 48 kHz. The new ElevenLabs set comprises 22 match takes and seven for Head Coach and Career. It replaces the eight previous tackle, hit and miss recordings, retained in `tools/legacy-sounds/` outside the app. Existing crowd, ball and boot sounds remain. See [assets/sounds/LICENCES.md](assets/sounds/LICENCES.md) for sources, prompts and processing.

- A penalty has its own firm whistle. Half-time and the start of a Golden Try use one long blast. The end of a match has two short blasts and a long one.
- Head Coach uses a magnet click for squad or role changes and a clipboard snap for announcing the squad. Simulated Tests use the existing crowd for wins and losses. A new decision or union target triggers a phone vibration. Opening a newspaper story rustles the page once per session. A first cap and a retirement use different applause takes.
- Each menu cue replaces the ordinary tap on that action. The sound effects switch controls them independently of commentary. Kick-off contact, Tick, Menu Tap and Gather remain synthesised.

- The first gesture starts up to four loads in parallel, with one recording per effect before alternate takes. A stalled request or decode times out after 12 seconds. Missing recordings use their synthesised fallback. Later taps retry missing files only. The offline cache and the app carry the same audio.
- **Playing.** `sfx(key)` plays a random take, a little faster or slower and louder or softer (`Math.random`, never `rnd()`), through the same voice, gap, rank, node cap and bus as before. The crowd bed is a 10 second loop of a stadium murmuring with no audible seam, started from a random place, with the rouse, a 12 second loop of an excited crowd, beside it (What it moves, below); it swells under a roar or a cheer from a crowd at rest, and gives way under them at full cry (The try, again).
- **The crowd's takes.** Since 2026-12-20 the bed, the rouse and the roars are the owner's own three takes (Ambient, Rising and Celebrating), made in ElevenLabs and picked by ear. Each is ten seconds, too short to loop as it is, so each loop is the take's steady stretch, then the same stretch again a little slower (6 to 7% lower and longer, so the two passes are not the same crowd twice), overlapping by a second at equal power and levelled slowly (`even` in `tools/sound-make.py`) so the take's own surges do not pulse with the loop: 1.8 dB from the loudest 400 ms to the quietest in the bed's loop, 3.6 in the rouse's (Rising itself surges about 18). The roars are Celebrating from its start, which erupts in a quarter of a second, the second a little slower and lower. Longer takes would loop with less repetition. The cheers and the groans are still the 2026-12-19 takes: four takes of each prompt were made, and the ones used were picked by measurement, since nobody on this work could listen: the two with the clearest rise and fall (left out: a cheer cut off 15 dB in a fifth of a second, a cheer with the most pitched lines and voiced frames, a groan that starts at full level, and a groan with one strong line at 604 Hz that may be one voice standing out). A simple voice check (syllable-rate modulation and runs of voiced frames) found no take with one voice standing out, which is not the same as hearing none: the owner's ears decide.
- **The try, again** (the owner played build 13 on 2026-12-19: "the new sounds have loaded, or well, some of them have. The animation has loaded, but the sounds I'm not really hearing. It still looks like a white noise cheer when I scored the try. So maybe check that."). Measured, not heard, since nobody on this work could listen:
  - *The crowd was too quiet to hear.* The bed at rest was 44 dB under full scale through the bus (RMS, Chrome), 23 dB under the roar. `SOUND.bed.peak` is 3.2 (it was 1), which lifts the recording and the synthesised bed alike by 10 dB, and the bed's file is high-passed at 200 Hz (it was 100), so less of it is rumble a phone cannot play: the share under 300 Hz went from 12.7% to 7.5%. The stage's range is 0.85 to 1.4 (it was 1.75) and the rouse at full cry 0.7 (it was 1), so the excited crowd does not crowd out the roar. At rest it is now -34 dB, at full cry -27.
  - *The roar was a wash.* Build 13's roars had less chest and voice than build 12's (voicing 0.31 and 0.33 against 0.41 and 0.44; the 250 Hz octave 11 and 13 dB under the loudest, against 3), so a second set of voice-led prompts was made ("Huge rugby stadium crowd", three or four takes each). On their own they were no better (voicing 0.30 to 0.32, 250 Hz 14 to 17 dB down), but they had less clapping and hiss and held their peak. Each roar now layers a take with its own 150 to 380 Hz band 13 to 15 dB up (the crowd's chest voices); the first is two takes, the second starting 1.1 s in, and holds within 6 dB of its peak for 2.4 s. Built: voicing 0.38 and 0.36, 250 Hz 4 dB down, no clap transients. None reaches 0.4 voicing, the bar that was set; build 12's did. The first cheer is a voice-led take (voicing 0.53), the second the first set's cheer with the same chest band (0.43); the groans and the rouse are as they were. `SOUND.level.roar` is 0.85 (it was 0.6), and the swell under a roar is 1.4 (it was 2.2), because over the louder bed 2.2 brought the crowd's own loops level with the roar. In Chrome the roar's loudest 400 ms is now 6.3 dB over the crowd's loudest at full cry and 4 dB over the crowd swelled under it; the bus's limiter takes at most 0.7 to 0.8 dB off the try and the crowd after it is itself (no pumping). Those are AI v AI's numbers, with no director; a match you play is below (*The try in a match you play*).
  - *The ground let go at the try.* The matchday director's mood read the instant excitement, which is 0 in a try's set piece, so the ground fell to its rest as the roar began. It reads the held excitement now (`crowdExcitement()`; the director's own territory reading when the sound code is not loaded, as before), so it stays up while the roar plays. And the try's own call ducks the ground to three quarters, not half: every other voice (half time and full time included) still halves it.
  - *The try in a match you play* (the review of 2026-12-19). Every match you play has the matchday director, and nothing had measured the try through it. The review's own emulation put the roar 9.0 dB over the crowd at full cry at a club ground, 5.1 at an international one and 3.4 there late in a one-score game, under the 6 dB that was the aim. `tools/crowd-mix.mjs` now plays the moment through the real game in Node and writes down every value the game sets on the crowd bed, and `tools/browser.mjs` plays that through the real bed, ground and bus in Chrome, in stereo. That found the review's emulation 3 dB too loud for the crowd: it had no stereo panner, and the ground's panner at the centre takes 3 dB off the mono bed in a stereo context. Measured that way, before this change the roar stood 10.8 dB over the crowd at full cry at a club ground, 7.1 at an international one and 5.6 there late in a one-score game, and 10.0, 6.5 and 5.0 over the crowd while it played; with no director 6.6 and 5.5; and a line break's cheer near the line was 2.8 dB under the crowd with no director. Two changes:
    - *The stands' ceiling* (`DAY_CEILING`, `src/grounds.js`). Past 1 the ground's mood rises at 0.4 of the rate. A home attack on the line late in a one-score game at an international ground had the mood at 2.1; now 1.44. Every ground at rest, and a club ground nearly all the way to the line, are as they were. An international or county ground in open play is up to about 1.2 dB quieter, and inside the 10m 1.7 to 2.6 dB quieter (3.3 at full cry late in a one-score game), which is the room the try needs.
    - *A crowd at full cry gives way* (`SOUND.swell`, its fourth number, and `bedSwellTo` in `src/sound.js`). The swell is the crowd's rise to meet a roar or a cheer. From a crowd at rest it still rises (the roar to 1.4; the cheer to 1.35, 1.6 until this change, because a conversion's cheer with no director stood only 3.3 dB over the crowd rising under it). A crowd already at full cry has no rise left, so it dips instead, like a sidechain: to 0.8 under a roar and 0.5 under a cheer, and in between by the excitement. A try is scored at full cry, so under its roar the crowd's loops now step back while the recording, the same crowd erupting, carries the moment; at rest, as at a drop goal from range or the booth's welcome at an international ground, nothing changes.
    - Now, in Chrome over four seeded renders: the roar stands 11.5 dB over the crowd at full cry at a club ground (10.9 late in a one-score game), 9.7 at an international ground (8.9 late), and 13.7 to 14.3 at a club ground and 11.7 to 12.5 at an international one over the crowd while it plays; with no director 6.6 and 9.4. The review's own measure (mono, no panner, the crowd held at full cry) now reads 9.0, 8.1, 7.1 and 6.2 over full cry and 9.2 to 11.8 over the crowd under the roar, and 6.3 and 7.3 with no director. Every cheer and groan measured (a conversion, a missed kick, a line break 5m out, the relief and the groan at a turnover 3m out, with no director, at a club ground and an international one) stands 4.8 dB or more over the crowd in its own loudest 400 ms. The bus's limiter takes at most 0.6 dB off any of them, and the crowd after each is itself, so nothing pumps.
  - Both ways side by side: a listening page with each new file beside build 13's, a full cry mix (bed, rouse at full, roar) rendered both ways, and a try at each ground in a match you play, made the same way from build 13's code and from this one's, was made for the owner outside the repository. What it sounds like is still the owner's call.
- The stadium hooter sounds once at Last Play. Play continues until a stoppage, when the referee signals the break or full-time.
- **The crowd follows the play** (the owner, 2026-12-19: "Crowd noises need to be more realistic. Home crowd growing louder when running towards tryline for example"). Every frame the crowd has an excitement from 0 to 1 (`crowdTarget` reads it off the play, `crowdStep` follows it; `SOUND.crowd` holds every number). It is how near the carrier is to the line he attacks: nothing from 50m out, 0.2 by the 22 (gently, 0.007 a metre), 0.65 by the 5m (sharply, 0.026 a metre) and 1 on the line (0.07 a metre). His pace forward adds up to 0.12, and a clear run, nobody standing in front of him in a lane that widens ahead (a line break), up to 0.2, both counting more the nearer he is. A pass or a kick in flight is still his side's attack, a ruck or a tap near the line keeps the crowd up, a scrum or a lineout there a little less (0.6), and any other stoppage (a penalty, a knock-on, a kick-off, a drop-out, a try, a close-up) settles it to a murmur. The home crowd is the louder: a home attack builds all of it, an away attack 0.45 of it, and the home crowd's own measure of the away attack is its tension, which darkens the sound and takes up to 30% off its level. The home side is the fixture's (side 0 in a Quick Match; in a championship, cup or career, from the fixture list), as the booth's away-end line reads it.
  - *What it moves.* The bed has a crowd stage before its swell: a low-pass that opens from 3,200 Hz at rest to 12,000 Hz at full cry, and a gain. Where the matchday director runs (every match you play), its mood sets the level and now reads this excitement for the attack in place of the old flat build from 42m out, so the ground, the late one-score lift, the hush before a strike at goal and the booth's ducking under a voice all stand as they were; the stage adds the tension and the dip. In AI v AI, which has no director, the stage's gain does it alone: 0.85 at rest to 1.4 at full cry (1.75 until the bed went up 10 dB, The try, again). Both the recording and the synthesised crowd go through it. The recording has two loops into the stage, each through its own gain: the murmur and the rouse. The rouse is silent up to 0.15 of the excitement, then takes over from the murmur on an equal-power crossfade (`SOUND.crowd.rouse`): at full cry it is at 0.7 and the murmur under it at half (`[0.15, 0.7, 0.5]`; the rouse was at 1 until 2026-12-19), so an attack nearing the line changes what the crowd sounds like, not only how loud it is. In Chrome, with no director, the recorded crowd at full cry is about 7 dB over the crowd at rest (7.3 on 2026-12-19, 4.3 of it the stage's gain; it was 12, 6.3 of it the stage's, before the bed went up). It is under the swell, the ground's mood and the booth's ducking like the murmur. It comes in after the first tap like every recording, added at 0 to a bed already running if it arrives after the murmur; if it cannot be had the murmur stays whole and the bed follows the play as it did before. The synthesised crowd has no rouse. It moves only by `setTargetAtTime` (0.12s), about twelve times a second, so there is no step and no zipper; it rises over about 0.3s and falls over about 0.9s.
  - *Anticipation, release, deflation.* It peaks as the carrier reaches the line, and on a home score it lets go to 0.55 and holds there for 2.6 seconds while the roar plays over it, then settles to the murmur. The ground's mood reads this held excitement too (since 2026-12-19), so it does not fall to its rest under the roar. An attack that got within 10m of the line and to 0.4 or more, then lost (turned over, intercepted, or held up and the other side's restart; a missed kick at goal is not, since the kick's own groan has it), is a groan from the home crowd when it was the home side's, and the stage drops away fast (0.2s) and dips to 65% for 1.6 seconds; when it was the away side's, it is a cheer of relief. A charge-down is no end of an attack while the ball is loose off the defender (the side that gathers it says), and a close-up a home man wins against an away attack (an interception at his own line) has the verdict's own cheer, so the turnover after it is not cheered a second time (the review of 2026-12-19). An away score lets it down the same way. The cheer the matchday director swells the bed with under a Line Break, an interception or a turnover is the home side's moment only now, so the home crowd never cheers the away side taking the ball off it at its own line (that side's scarves in the stands still wave).
  - It reads the match and never changes it or draws a random number; it runs only with the bed (never headless, in the demo, a drill or with Sound Off). `T.sound.crowd` exposes it (`excitement()`, `state()`, `target`, `step`, `rouse`). `soundRender` measures the bed with the stage open, so the levels below are unchanged. Nobody on this work could hear it: the owner's ears decide the numbers.
- Audio levels are compared against the fallback in the game mixer. The 29 new recordings were checked with an offline Web Audio render. The browser check measures the loudest 50 ms for each of these effects.
- **Phones.** The first tap makes the context, resumes it and plays the silent sample iOS wants; a stuck context is rebuilt after three taps; a hidden page plays nothing. The ring and silent switch silences it all on an iPhone, on purpose.
- Run `python3 tools/sound-make.py <downloads> --write` with the CC0 sources and ElevenLabs masters in the paths named by the script. Put the 29 edited MP3s in `<downloads>/elevenlabs/`. Use `--only` with comma-separated cue names to regenerate a subset. Run `node tools/build.mjs` afterwards.
- Open `sounds.html` to play individual takes with the phone's media controls or play the new 29 in sequence. The mixer below compares recordings against synthesised fallbacks. Only the game itself is cached offline.

`node tools/sound.mjs`, `node tools/crowd.mjs` and `node tools/browser.mjs` check it: see [tools/CHECKS.md](tools/CHECKS.md). Nobody on this work could hear it: the owner's ears decide.

## Seeing what is going on (2026-11-09)

From an iPhone playtest: a match felt quick and it was unclear where the ball was and what to do. `node tools/clarity.mjs` checks all of this; `tools/browser.mjs` measures the sign's layout.

**Pace.** `MATCH_PACE` in `src/data.js` is one lever: `{ match:0.88, kids:0.75 }`. `frame()` feeds `acc` and `render` dt times `matchPace()`; `STEP` stays 1/60 and `update()` doesn't know, so a seeded match per simulated second, every bot and every headless tool are unchanged. Two Player and the menu demo run at `match`, the Kids level at `kids`, a drill at its own `DRILL_PACE`. A tutorial card freezes the world and has no slow motion of its own, so nothing doubles there; a duel's own slow run-in does stack with it, as all match play does.

| Half Length | Clock runs | At 0.88 | Kids: clock runs | At 0.75 (Kids) |
|---|---|---|---|---|
| 2 min | 120s | 2:16 | 90s | 2:00 |
| 4 min | 240s | 4:33 | 180s | 4:00 |
| 6 min | 360s | 6:49 | 270s | 6:00 |

Those are clock time only (the clock stops for a try and a close-up). A Kids half is the half chosen on a real clock (the owner, 2026-11-09: "2 Real Minutes"; 2 match minutes at 0.75 took about 2:40): `newMatch` gives it the chosen half times `MATCH_PACE.kids` in simulated seconds, and its scorebug reads real time (Kids, The half). Every window a person has to hit in real time widens by the same factor, 1.14 or 1.33. Real clocks in match play: the banner's timer is scaled so it lasts as long against the play; a coach line stays in real time for reading; the Big Hit's hit-stop stays real time; the crowd and the sounds are untouched. A frame with no step (one in eight at 0.88, one in four at 0.75) would hitch, so `renderPaced` draws the last step blended, a step behind, and puts every position back before anything else reads it. A close-up does the same with its clocks and what moves on them (`PACE_CUT`: the scrum's shove, the maul's metres, slide and wheel; `PACE_KICK`): what is judged reads them after they have gone back. The Side Step's window is the one thing that does not widen: it tells a flick from a steer by the thumb's speed, and a thumb is in real time, so `gestureStep` measures its 67ms with `stepGap`, the real time between steps, which only the frame loop sets. A plain `update(STEP)` is as it was. The Dummy's windows are on the match clock and do widen.

**The ball, Low, Mid and High only.** A chalk bubble with a white laced ball stands over whoever has the ball, either side (`bvCarryMark`), under the star and over the pointer: `bvStack` is the order. A loose ball is at least 8.5px half-length (it was 5), 7 in the air, laced, with a shadow to match, and a loose one has a pale patch and rays on the grass (`bvLooseMark`), no ring, since a ring means something else. A dead ball waiting among the men at a kick-off or a ruck keeps its old size. The bubble, the ball and the edge tag all show the same laced ball (`ballLaces`). Off the frame the ball or its carrier gets an edge tag, `bvChevron` with a badge (`edgeTag`), clear of the notch, the scorebug, pause, the stick's resting place, the buttons and the career caption. A ball in the air counts from where it is drawn, not its shadow, and gets the tag too while it is behind the scorebug, the clock, the sign or pause (`bvHudHides`). None of it in a drill, the demo, a set piece or a close-up, though a ruck keeps its arrow. Top is as it was.

**What to do.** `Your Ball`, `Stop Them` or `Get the Ball` with a shape under the clock (`statusOf`, `BALL_STATUS`, in the scorebug's own column), for the first `STATUS_MATCHES` (5) finished one-player matches, counted in `settings.finished`, and always at the Kids level. A pass in the air is still its side's; a kick is `Get the Ball`. Hidden in Two Player, the demo, drills and every close-up, and with Match Help off, except at the Kids level. It sits fine on Top, so it stays there too.

## Replays, highlights and Skip to Full Time (25 Dec 2026)

The owner, after playing: "when scoring a try, that should play the replay there and then, with the option to skip the replay, not just the highlights reel, which is not obvious at the end of the half. So I think actually at the end of half, end of game, it should automatically just play the highlights and again give the option to skip"; on which tries, "My tries in games all tries at half time and full time"; and "in the pause menu you should be able to skip ahead there as well. So for example, I'm playing, okay, I'm well ahead, let's just skip the rest of the game, whatever the result is, and continue."

- **Your try, at once** (`dayTryDue`, `src/ui-replay.js`; `DAY_SHOW`). A little over a second after the try is given, before its conversion: the world holds, the same replay as at a break plays for at most five seconds, and Skip, a button at the foot of the screen, Enter, Space, Escape, P, or a controller's A, B or Start takes you to the kick. A key or a controller's button in its first 0.4 seconds is one still being pressed from the play and does nothing; so does a tap anywhere but the button. In Two Player each player's tries. Never the computer's, never in Skill Games, the demo or AI v AI. A pause ends it. For 0.45 seconds after a replay or the highlights end, the press that skipped them made twice (a tap, a key, a controller's A or Start, Android's Back) presses nothing that comes up under it (`dayHeld`).
- **The highlights, by themselves** (`dayReelPlay`). At half time every try of both sides so far, and at full time every try of the match, first half included, since he asked for all of them; then the half-time or full-time screen as before, and the result called as it comes up. Skip ends the lot. No tries: straight to the screen. A Golden Try of yours has just been replayed when they start, so it is left out of them and kept for the reel's button. They wait while the app is hidden or the phone is upright. In a Head Coach match you play, the half-time talk waits for them: the tries, then the talk over the card, then the card. The reel's own buttons on the screen stay, and also have the goals and cover tackles.
- **The reel keeps every filmed try** (`DAY_REEL`: up to 24, about 30 KB each, then the oldest goes) and the best three others. It kept the best four of any kind before. A try with under half a second of open play before it (from a maul, a pushover scrum, a pick-up on the line) has no film, so no replay.
- **Skip to Full Time** (`src/skip-time.js`), under Resume on the pause card of every match against the computer, beside Tactics in one you coach: Quick Match, the Championship, the cups, a career, a Head Coach Test and a club's game you are playing. Never in Two Player, Skill Games or with a tutorial card up. The first tap asks, with the score now and The Result Stands; the second plays the rest out in the match's own engine, both sides run by the computer on the same terms, a slice of each frame, with a card showing the score and the clock as they go. A close-up open at the time is settled as the computer settles its own. Full time is recorded exactly as a match played (`finishMatch`), then its screen comes up; the reel, with the tries of the skipped part too, waits for its button.
- **Nothing personal from the computer's play.** What you had done yourself by the skip counts: a hat-trick already scored is a hat-trick, and your longest run, tries and tackles are the ones you made. Nothing after it does: no records, medals, career player's tries, tackles, goals, passes or metres, or the skills they earn. The medals and hidden achievements that need the result (Clean Sheet, Comeback, the Golden Try, 0-0, 7-7) are not given. A competition's medal is given only if you were ahead when you skipped. The Kids level does not move. My Team's record does, as the result stands. A Head Coach match skipped in its first half counts for the squad's growth as one watched, not one played; its half-time score is kept, so a comeback is still one worth talking about.
- **Checked** by `node tools/skip-time.mjs` and `node tools/try-replay.mjs`.

## Behind views (trial, 2026-11-08)

**Camera** is a row in the home's Settings and on the pause card (Top | Low | Mid | High), as main placed it; PR #14's icon buttons beside the logo and its clock button for Half Length are not in the merged game, and Half Length stays a Settings row. Paused, a change takes effect in that match; in a close-up the card says the camera changes after it (`pz-cam-note`). It isn't on the pause card in Two Player or a drill, where it doesn't apply. Mid is the default for a new game or a save with no camera in it (PR #14). A save holding Low, Mid or High keeps it. A save holding Top keeps it only if the camera row chose it (`settings.camPick`): one build wrote Top into every save as its default, so a Top nobody chose opens on Mid. Two Player and the drills stay on Top, and a drill has its own view (The Training Ground's look). The behind views look along your team's run with a fixed height and tilt: only depth and a little lateral follow move, with no yaw, roll, bob or shake. Up on the stick is always toward the opposition's line and right is always screen right, for either team.

| Preset | Height, back | Feet at | px per metre at 844x390 | Carrier |
|---|---|---|---|---|
| Low | 7.5m, 19m | 0.60H | 25.7 | 46px |
| Mid (try this first) | 10m, 22m | 0.58H | 22.2 | 40px |
| High | 13m, 25m | 0.58H | 19.5 | 35px |

Low has the mockup's height and distance, not its 12 degree tilt: it works out at about 17 degrees. Two Player and simulate always draw Top, the Training Ground has its own views, and the menu demo is always Mid; the saved choice is kept for the next match.

**The demo behind the menus** plays with the rendered men on Mid, whatever camera is chosen (`menuDemo` in `render-behind.js`). On a phone held sideways the ball is framed in the gap the home's two columns leave (`BV_DEMO_AT`), and the home's dim, panels and buttons are thin enough for the men to show through. Pressing Camera on the home shows that height behind the menu for 2.5 s (`BV_DEMO_PEEK`), Top included, then goes back to Mid, so the word has a picture. Pressing Camera on the pause card in a close-up says the camera changes after it. It reads and writes nothing saved, draws no random number beyond the ones its match always drew, and leaves nothing behind for a real match: the same seeded match and the same canvas calls with it or without it. The art loads at boot in every case. While it loads the demo is an empty pitch; then the men fade in over 0.6s, every one of them the art from the first frame. If the art fails they are the code-drawn men, faded in the same way. The home has a lighter dim than the other menus, so the men show between the panels; the panels are nearly solid and the loose type has a shadow.

It draws at about 30 frames a second, on one sheet per shape at the smaller tier (`artTrim` hands a match's extra sheets back on the way to the menus), and it waits under Turn Your Phone Sideways. Behind the pause card the real match's picture stands still and draws only when the camera, the size or the art changes it. Measured 2026-11-08 at 667x375 in a desktop browser with the pane hidden, not on a phone: the art in, 59MB of JS heap (51MB of it the decoded pages) plus 8MB of sheets, against 7MB of heap and 1.4MB of cells with the art failed; about 0.7ms of script a drawn frame (2.2ms at the 99th percentile) and 4.3 tints a drawn frame, against 0.26ms with the art failed.

How it stays out of the way:

- **Top is protected by an early return.** `render` runs its clocks, then returns to `renderBehind` when `behindOn()`. `toS` gains one line that issues no canvas call. A throwaway ctx log hash over 600 frames at 844x390, seed 11, matched a pinned copy of the previous commit exactly, as did a 3000-frame run through live close-ups and a run at 667x375.
- **The engine doesn't know.** `world()` turns the thumb before the match reads it; `jx`, `jy`, `sideX` and `keyX` stay raw for close-ups. The same seed under cam 0 and cam 2 gives the same players, ball, score, stats and random draws. The only gameplay line touched is `dirKeyHeld` in `movement.js`, an identity on Top.
- **Looks are data, not save fields.** `lookOf` in `src/looks.js` derives height, build, skin, hair and a head style (six on a male body, the `LOOK_FEMALE` eight on a female one) from the team and shirt number with a local generator. It draws no game random number and adds nothing to `M.players` or a save. Each squad is dealt its heights, builds, skin tones and hair from a shuffled deck, so no team's spread rests on chance and no tone belongs to a team. A team is seeded by its key or name, because `newMatch` rewrites a clashing id for one match; a mirror match is therefore twins in different kits. A squad entry's `look` overrides it: the career player's, from Your Look, rides on his side's squad entry in his matches.
- **Existing art, cached (now the fallback; see Rendered player art).** `paintMan` points `ctx`, `SKIN` and `HAIR` at one man, so `figFB` and `fig` paint a sprite cell with their bodies unchanged, then redraws a slightly larger head in his style. Sprites come in two sizes, up to six baked a frame. The man you run and bound tacklers are drawn fresh; men on the floor have a lying sprite, because a pile-up drawn live broke the frame budget. A back view shows his number; a side view is `fig`, whose torso and socks differ from `figFB`, so a turn visibly pops.

**Rendered player art** (`src/render-art.js`, `tools/blender/`). In Low, Mid and High the men are low-poly sprites rendered in Blender and tinted in the browser. Blender is a development tool only: the assets are committed, the engine stays Canvas 2D, and the build and every check run without it. Regenerate them with one command:

```sh
node tools/blender/regenerate.mjs                     # renders 6 bodies in Blender, packs assets/players/, rebuilds sw.js. About 6 minutes
python3 tools/blender/contact_sheet.py sheet.png      # a tinted contact sheet of what was packed (needs Pillow)
```

`build_players.py` builds everything from code, downloading nothing: one rig and one set of actions, six bodies (slim, medium and stocky, each male or female, in the same kit), twelve hair styles, 3,546 sprites. Run, sprint and carry have eight frames; idle, the pass follow-through, the tackle lunge and dive, going down, lying and getting up have their own. Five facings mirror to eight; the pass and the Side Step render all eight because a mirrored one is the move the other way. An atlas pixel holds one part's light: R the shade, G the part id x 16, B the coverage. So every kit, skin and hair colour comes from a tint, with no combination rendered. Rendered at the Mid camera's elevation only: at the men's real depths the ground squash runs from about 0.3 to 1 on every preset (`ch/z`), far more than the 0.39 to 0.52 between presets, and the screenshots on Low and High read fine, so no extra elevations.

- **At runtime.** `artLoad` fetches `players.json` and the WebP pages in the background; any failure (or a browser that alters the ids) leaves the code-drawn `paintMan`. `artPose` picks a clip from render-only state, keyed by ground covered at the art's own stride, so feet don't skate. `artBake` tints a picture into a slot on a fixed set of sheets, six a frame plus the man you run, and reuses the slot unseen for longest. A shirt number is drawn in type, so a mirrored man keeps it readable. Nothing draws `rnd` or `Math.random`, and nothing is added to the players.
- **The Side Step.** `sideStep` and the CPU's own step call `artStepped`, which only notes who and which way for six pictures over 0.36s: the feint and shoulder dip, the plant, the push and the step. A Get Past he wins plays it as he comes out of the close-up. Movement and timing are untouched.
- **`look.g`.** 0 male (the default), 1 female, per player, from a squad entry's `look` and validated in `cleanLook`, as is `style` 0 to 7 (6 ponytail, 7 plait). The seeded looks all stay `g:0` until a rule for it is decided. The code-drawn fallback shows no difference and draws the last two styles as a bun.
- **Still code-drawn:** Top (the same canvas hash with the art in or out), Two Player and every close-up, kick and set piece in a match. The Training Ground draws its close-ups with the art: see [The Training Ground's look](#the-training-grounds-look).
- **Weight:** 4.39 MB in all (four lossless WebP pages and the 147 KB manifest; 3.18 MB and three pages before the Training Ground's seven poses), precached by the service worker. Memory: 51 MB of decoded pages (36 MB before those poses, so a behind-view match holds 15 MB more than it did), plus sheets at 4 MB each, seven at most (28 MB); a long match reaches all seven, so tinting goes on all match (about 1.6 pictures a frame in a 300 s census, per-bake cost on a phone unmeasured). `artFree` drops both when a match is played without the art, and the next behind view or drill loads them again.
- **Measured** on a Mac in headless Chrome at 844x390, DPR 3, CPU throttled by CDP, in a real match of 14 (sevens) and with 16 cloned men to make 30. A bake averaged 0.15 to 0.22ms at 1x and 0.47 to 0.52ms at 6x. Warm frame rate held 60 at 1x, 4x and 6x, code-drawn or rendered; main-thread busy at 6x went from 22% to 24% with 14 men and from 25% to 33% with 30. **Not measured:** a real iPhone or an older phone. Throttling slows only the main thread here, so GPU fill on a phone is still unknown, as is whether WebP ids survive exactly on iOS Safari (if not, `artBadPage` falls back to the code-drawn men).

**The 3D replay (2026-12-23, a first version).** A try or a cover tackle watched at a break is drawn in real 3D: the camera opens high and wide behind the attack, as the opening pan does, comes round the touchline and finishes low, usually in front of the scorer, or at his side when someone is in the way. It plays the frames `src/try-replay.js` already records. `src/replay-3d-men.js` is the men as numbers (the bodies, hair and poses of `tools/blender/build_players.py`, built in the browser, and the stride); `src/replay-3d.js` is the clip's clock and camera, the ground and the WebGL 2 drawing.

- **No library and no download.** The men, the stands, the crowd and the boards are made in the browser from the match's own kits, looks, weather and ground. The boards carry the game's own name and the two sides' colours, nobody else's.
- **The engine is still Canvas 2D.** The 3D picture is drawn on a canvas of its own and laid on the match's, so the banner, the clock and the bar are untouched. Where WebGL 2 is missing, fails, keeps being lost or is too slow, `r3Draw` answers false and the 2D replay plays as before. A slow phone gets a smaller picture first (`REPLAY3D.drop`); under about four frames a second it goes straight to 2D. The memory goes back 20 seconds after the last watch.
- **Drawing only.** No random number, no player, clock, live camera or save is touched. `REPLAY3D.on = false` (`// REPLAY3D_TUNE`) is every replay as it was.
- **What it adds to the film.** The recording stops as the ball reaches the line, so the dive and the grounding after it are the replay's own, and so is the end of a tackle's fall or of a get-up. A try from a loose ball is grounded by the nearest of the attack on his feet, because the engine doesn't keep who. After a duel the match puts a man straight where he ends up, as much as 2.8 m in one step; the replay shares that over the frames round it, as a lunge (`r3Lunge`), and he still ends where the match had him.
- **Reduced Motion** keeps one steady camera at the side, wide enough from the start for a kick ahead. A goal kick keeps its own 2D view, and so does the opening pan.
- **Checked** by `node tools/replay-3d.mjs` (default gate): the models, no pose more than a few centimetres into the ground, a planted foot that stays put, the camera inside the boards with the ball in the picture, the scorer down over the line, nobody jumping from one frame to the next, a slow phone's way back to 2D, the match and its luck unchanged, the 2D replay call for call without WebGL 2, and in Chrome each ground in each weather with the scorer, the ball and the turf where the camera says they are, a lost context and a page without WebGL 2. **Not measured:** a real iPhone.

**Set Up Controller, and the pop-ups under a controller (2026-12-28, 1.45).** The owner, with a PS4 controller on 1.44: "the pop-ups are still not able to be selected by the game's controller ... it's still confusing X with circle ... there just seems to be a mismatch on the controller that maybe I could help here. I've got the controller attached, so I could press a button and map it that way." Shown a mock-up: "Build the set-up".

- **Why X was Circle.** Not proven: his controller has not been read. What fits both his reports is a browser that calls a controller standard and hands its buttons over in PlayStation's own order; 1.41 looked only at one with no mapping. Nothing a page can read tells the two apart, so it asks.
- **Set Up** (`src/pad-setup.js`) is in Settings beside Union, on a computer or with a controller connected. Nine things light up in turn: X, Circle, Square, Triangle, L1, Options, Up on the d-pad, the right stick right and up. Then any button says what it does, and Options or Done keeps it. An Xbox or Nintendo controller is asked for by its own letters. Skip This One leaves a button where it was; all of them skipped forgets the map.
- **What is kept** (`tryline.pads` on the device) is by the controller's name, its mapping and how many buttons it has. A map that is not whole is passed over. The last step also shows what the browser says of the controller, in small print, for whoever helps him.
- **A ring on whatever comes up** (`padRing`). Every card and page opened with nothing lit, so the first X only lit a button and looked dead. The button X will press is lit as it opens. The penalty, half-time and talk cards, which come up by themselves in play, hold an X meant for a pass for 0.9 seconds, and a stick still held moves nothing until it is let go.
- **Pressing again and again** on a card where nothing can be lost (Your Union, 1 Player | 2 Players, a ? card, a Skill Game's) answers after 1.2 seconds (`TAP_ENOUGH`, `TAP_ENDS`), where it was held for as long as he went on. Every other screen still waits for a pause.
- **A mouse or a finger** takes the ring's place: none is put on till the controller is used again (`padQuiet`). Settings opens on the level in use, not on Minis.
- **X or Circle on a page's first-time hint** only puts the hint away. Circle left the page with it.
- **Circle** now goes back from a Skill Game's ready and result cards, steps the tutorial's cards on (Tackle's and Block's own words ask for it) and skips the introduction. **X** presses Watch How's Skip. **Options** pauses Head Coach's Watch. The hint card's tick is hidden with a controller: nothing could reach it, and Share turns the hints off.
- **Reading a controller:** one a browser lists twice counts once (`padTwin`); one read another way since it was first seen is read afresh; one listed but never announced is found; a stick counts once it has been seen at rest; and a copy that names several machines is PlayStation's order.
- **The ring reaches** every player in Contracts and Transfers going down, the career scrapbook's stories, and My Team's box beside Install Game.
- **Checked** by `tools/pad-setup.mjs` in Chrome with eleven made-up controllers. **Not measured:** a real one.

**Home, the Club page and the team in formation (2026-12-30, 1.49).** The owner, of the manager game: "needs a home icon top left continually"; of its home page, "include position in the league", "board status "happy" OK but perhaps some more detail on how they compare versus the board objective", and "form on the bottom underneath the team jersey as simple icons W/L/D as you do in the main game"; and "try and show the team selection in a similar format to the formation. If not in shape, at least include the position of the player playing within the frame". Shown both as mock-ups on the real screens: "Build both pages".

- **Home** is a house at the bar's very left on every page (`mnTop`, `src/ui-manage-nav.js`): the Club page, or a nation's own where that is the only job. It is in no tab's list. On an iPhone with a camera cut-out it stands in the empty corner above it, where the owner drew it, and the tabs start where the page does (1.50). With both jobs, joined or each begun by itself, a nation's pages have the tab Nation, which is that page.
- **The Club page** (`clubTilesHtml`, `clubFormSide`, `src/ui-club.js`): your place of how many and the points, or how many clubs before a game; the board's target as a place, and how you compare with it under the mood (`clubBoardStand`, `src/club.js`: the red first, then places short, a warning that stands, clear or on target); and under each shirt its club's place and last five league results (`clubForm`), in the chips of the home's My Team.
- **The team page** (`hzLayout`, `src/ui-coach.js`): the seven stand where Formation has them, to the nearest third, whatever the tactics. Along each card's foot are the shirt and its position, and Out of Position in red (Out on a small card; where another language has no room for both, the shirt's number stands for the place: `hzFootFit`). Captain, Goal Kicker and the notes have the room beside the centre.

**One menu for Manage (2026-12-29, 1.47).** The owner: "It still feels a little bit complex with some extra buttons. I feel like we need to have club, squad, tactics, finances, something like that as top line menus. Let's have a look at how we can wireframe something to declutter", and, shown a wireframe to tap through, "Build the new menu". `src/ui-manage-nav.js`.

- **One line along the top, and no other way about.** Club (or Nation), Squad, Tactics, Finances and a cog, on every page, always in their places, the one you are in lit with its page's name under it. A tap on one brings its pages down under it: Home, Leagues, Staff & Ground and Board; Players, Transfers, Contracts and Training; Team, Formation and Scout; Money, Tickets, Sponsors and Fundraising. So any page is two taps away. A dot on a tab is something there that needs you, and the list says what. A section with one page opens it.
- **How it got there.** It was built first with the sections along the foot and each one's pages in a row at the top. The owner, of the pictures: "that's duplicating the menu on the top. So you can get rid of that", and "You might need a settings cog there as well". Shown two more wireframes, one line or two, "Build A".
- **At the line's right end** only what the page needs: Skip Ahead and Pick Team on Club; Pick For Me, Play, Watch or Instant, and Kick Off on Tactics; the money where it is spent; Undo on Squad.
- **What went.** The bar at the foot and its 50px, the title, the ?, Back and the ways across in the corner of every page. Contracts, Training, Tickets, History and Skip Ahead each had two places and have one. Help with This Page, Settings and Main Menu are under the cog. Back is Escape's, a controller's and Android's: a list away, the Club page, then the main menu.
- **The Club page** is the next match and three rows: your league and your place, the board, the news. The money is in Finances and at the end of the line where it is spent.
- **Staff & Ground** is one list, Your Ground first, with a panel beside it, and so is **Fundraising** (a match-day idea, then the events): a tap shows, a button does. **Contracts** has those ending first in one list. **Sponsors** with nothing to sign is its three places. **Leagues** has Results under your table.
- **Team.** Captain and Goal Kicker come up in the pitch's corner with one of the seven shown, and set that player. Play, Watch or Instant is a button beside Kick Off that says which and brings up the three.
- **In the close season** a club's pages open from that screen and go Back to it, with their heads as they were.
- **Checked** by `tools/manage-bar.mjs`, and every page's own check followed it.

**The player you make, in 3D (2026-12-29, 1.48).** The owner: "player creation on v22 seems like the older style graphics"; of what to do, "Build with 3D faces" and "update all the player creation". Matches had the 3D people since 1.33; every picture of your own player was still the old one, and Your Look's faces were drawn.

- **One picture everywhere** (`src/person-3d.js`): New Player, Your Look, the first-time setup, My Profile, Who's Playing? and My Team's box all ask `artPreview`, and it asks here first. The player is the match's own body, in the club's kit, with the build, skin and hair picked.
- **Your Look's tiles** are heads of the same people. A style tied or plaited behind is turned to show it. The hair colour is the one picked: a match still lightens long dark hair off a dark shirt.
- **All twenty-one styles in 3D.** The people's file has hair for eleven. High Ponytail and the picker's nine (Curly Top, Afro, Cornrows, Dreadlocks, Mohawk, Braids, Long Straight, Long Curly, Bald) are made on the phone, out of that hair and of twists laid on the scalp (`personHair`), so there is nothing new to download. **In a match** those nine are still drawn as their nearest (`LOOK_ART_STYLE`).
- **Up close** the head has a whole skull behind, brows, and smaller pupils (`uFace`, set for these pictures only). The match, the replay and the close-ups are drawn as before.
- **Ready in the quiet.** The file and the shaders are made a few milliseconds at a time from when a picture is first wanted; its place waits empty till then, and a match that follows finds them done. A pick redraws only what it changes.
- **Without it** (no WebGL 2, no file within six seconds, or a failure) the pictures of before stand. `PERSON3D={"on":false}` in the source is the game before it.
- **Checked** by `tools/person-3d.mjs` in Chrome, about half a minute. **Not measured:** how long the first picture takes on a real iPhone.

**Three buttons for everyone, and none with a keyboard or a controller (2026-12-28, 1.46).** The owner, of the diamond on his phone: "Right hand side controls are too large, spread out and need a rethink. The skill button with flick doesn't work on mobile". Of three sketches he chose "A", and having tried it behind a link in 1.44: "Three button for mobile app pleas / Then if keyboard or controller selected the buttons disappear off the screen". The link and the diamond are gone.

- **Pass, Kick and Skill** in the corner: 74px and two of 54, 12px apart, in about 155 by 155px where the diamond took 220 by 250.
- **Sprint is the stick's outer ring** (`stickEdge`, `src/input-touch.js`): the thumb pulled 70px out begins it, eased back inside 60 for a fifth of a second ends it, and the page's own edge counts as the ring's. The ring is its energy too: run dry it goes thin and grey, and a thumb kept out sprints again from half. It holds through a ruck or a close-up. It never changes who you run; Switch does, and on Kids the game.
- **Skill is one tap** (`skillPick`, `src/running-moves.js`), made as the finger lands. Sideways, a Side Step that way; a man in reach in front, a Hand-Off; straight on, a Goose Step; the stick at rest or pulled back, a Dummy. The button reads the move, and shakes when none can be made. A plain push of the stick changes the word at once, a doubtful one only after a quarter of a second, so it never chatters (`skillNow`).
- **With a key or a controller in use** (`handsOff`) the stick and the three buttons are off the screen. Pause stays, for a finger or a mouse. A computer has them until its first key, so the game can still be played with a mouse alone.
- **What the buttons said** is a small line in their corner (`nowLine`, `src/ui-match.js`). Sprint's energy is always there, with its key or button. A job is named only when it is not the usual one: Offload, Maul, Drop Goal, a Switch worth making, and every job of a close-up or a Skill Game. A pass or a kick being held fills it.
- **The first touch brings them all back** and presses none of them, even where Pass is. A thumb landing on the stick's half steers at once. A mouse does the same with a press on the pitch; on the menus it changes nothing. A controller's stick that rests off centre takes them away once, as it passes half way, and not again while it stays there.
- **A controller unplugged or gone to sleep in play** pauses the match, as before, and the buttons are there under the pause card.
- **A controller only plugged in** changes nothing until a button is pressed or a stick moved. Two Player has no buttons on the screen, as before, and no line. Watch How shows the stick and the buttons whatever is in use; with keys or a controller Sprint lights on the line, with its key or button, where a finger's demo goes out to the ring.
- **The hints, the coach, the tutorial, How to Play and Watch How** tell of the three buttons and the ring. New lines are in English and wait for translation.
- **No buzz on an iPhone:** its browsers give a page no vibration. The edge ticks and lights up; an Android phone buzzes too.
- **The notch counted twice** (`insetTwice`, 1.44): a browser that keeps the page off the notch may still report it, and the buttons were moved in 59px too far. Everything on the page reads `--sal` and `--sar`, and both are 0 on such a page.
- **Checked** by `tools/controls.mjs` with real touches and a made-up controller in Chrome: the places at six sizes and three insets, the ring and the tap, a turnover under a finger, and everything above about a key or a controller in use. **Not measured:** a real iPhone, or a real controller on one.

**The phone's buttons in a diamond (2026-12-27, 1.43; three buttons since 1.46).** The owner, of the buttons on the phone: "it's got buttons all over the screen, just looks ugly and confusing ... the buttons should be arranged in a similar diamond pattern to a PS controller, just with a slightly larger pass/tackle". From pictures he chose this one.

- **Four places that never move:** Pass or Tackle at the bottom, larger (96px) and the one yellow button; Kick or Switch at the top; Sprint on the right with a thin ring for its energy; **Skill** on the left. A scrum's Push, a lineout's Jump and every other close-up's jobs are on the same two, the big one and the top one.
- **Skill is 1.41's Move**, renamed everywhere. The flicks are as they were: up Goose Step, left or right Side Step, down Hand-Off, a tap a Dummy. Under a resting thumb it turns yellow, the other three fade, and the names stand round it. "Yes, keep the skill button there, but faded if not in possession, so that the layout remains familiar": without the ball it stays, faded, and does nothing.
- **A long pass** is still a long press of Pass. A controller's and a keyboard's buttons are as in 1.41, and their badges sit on the new places.
- **A press keeps its job.** A finger on Pass as the ball is lost is no Tackle, even in the very step it is pressed, as a controller's was already.
- **How to Play** has the diamond too, with each button's jobs in a row beside it.
- **The close-ups make room:** a kick's power meter, and the bars under a scrum and a maul, stop short of the big button on the small phones (`bigLeft`, `src/input-touch.js`), and a Skill Game's line moves left of the top one on a short one.
- **What the moves do**, the computer's play and the random numbers are untouched.
- **Checked** by `tools/controls.mjs`, in Chrome with real touches: the places, sizes and gaps at five sizes and three insets, the same with the ball, without it and in a close-up, and clear of everything else on the screen; the faded Skill touched, rested on and flicked; a turnover with a finger on each button. New lines are in English and wait for translation. **Not measured:** a real iPhone.

**A Move button, and a controller as asked (2026-12-27, 1.41).** The owner: "I've been trying to play on mobile with a double flick for the special moves and it's not working", and a list of what each of a PlayStation controller's buttons should be. From pictures he chose the Move button, flicked itself.

- **On a phone** the runner's moves are one flick of **Move**: up Goose Step, left or right a Side Step, down Hand-Off, a tap a Dummy. The double flick is gone. See [Controls](#controls).
- **On a controller** X passes or changes player, Circle tackles, Triangle kicks, Square is the longer pass, L1 changes player, R1, L2 and R2 sprint, and the right stick makes the moves: flicked, or pressed in for a Dummy. The whole table, every moment by every button, is under [Controls](#controls).
- **On a keyboard** I with a direction is a move, and two quick presses still are.
- **What the moves do**, cost and how often they come off is as it was, and a match nobody makes one in is the same to the draw (`tools/running-moves.mjs`, section 8: its pins did not move).
- **Everything that says what to press** follows: the hint cards, How to Play (a short window shows the keyboard's row or the controller's, whichever was used last), the tutorial, the Skill Games, Watch How, the buttons' corner badges and the join screen. New lines are in English and wait for translation.
- **Checked** by `tools/controls.mjs`: the README's own table pressed cell by cell, presses held while the ball changes hands, the longer pass, and in Chrome with real touches Move flicked every way in every camera with one finger steering and one on Sprint, at every phone size.

**Small faults (2026-12-27, 1.40).** The owner, of a list of what was left: "Yes".

- **A controller keeps its place.** Leaving Manage, or any page the main menu opened, the ring is on the button you came from. It was nowhere, and the next press started a Quick Match (`goHome`, `src/ui-menus.js`).
- **A packed ground looks it.** The crowd drawn round the pitch is as full as its number says (`clubGroundSeen`, `src/club-works.js`). Past 2.4 times the usual crowd the two went by different counts, and the drawn one fell behind.
- **Hoops with an even edge.** On the 3D players a hoop stepped up and down where the shirt bends, worst at the back of the waist: the pattern's place was kept at each corner of long thin triangles and carried straight across them. In the full finish each dot of a patterned shirt now works out its own place, back through the bones (`p3Sewn`, `src/people-3d.js`). A plain shirt and the cheap finish are the same to the dot. A nick is left where the cloth folds over itself, at the hip in a dive.
- **Far grass** in the close-ups and replays is 11 to 13% sharper from 15 metres off (`r3Sharp`, `src/replay-3d.js`).
- **A PlayStation controller's own order.** The owner, on a Mac: "it thinks square is X and some of the control mapping seems to be off". A browser that does not know the controller hands its buttons over in its own order, Square first, and the game read them by place: Square was Pass, X was Kick, and the rest did nothing. A controller with a dozen buttons and no mapping is read in that order now, its d-pad's dial too (`padSony`, `padButtons`, `src/input-devices.js`), which is most plain pads' order as well. The makes with an order of their own keep their first two buttons and the stick, as before.
- **Hints with a controller.** "Some of the pop-ups that were showing hints, I was unable to select them with the controller": a page's first-time hint goes at any press, Share turns the hints in play off and on, and the Hints tick on a card can be reached.
- **Checked** by `tools/people-3d.mjs` (every hoop's edge, five poses, two builds), `tools/look-people.mjs`, `tools/manage-bar.mjs`, `tools/club-crowds.mjs` and `tools/input-lifecycle.mjs` (every button, in each of the three ways a browser may give them).
**Top in 3D (2026-12-27, 1.42).** The owner, after the Skill Games: "Yes update top view also". Open play in Top has the match's players, in one player and Two Player. The controls, the camera and the game are as they were.

- **How** (`topCam`, `src/render-match.js`): the grass is still seen from straight above, and the players stand on it as from High, half as large again and a little more (`TOP3D.size`). `topCam` is a camera so far off that nothing shrinks with distance, so the behind views' own drawing lays a player, a tackle and a ruck where Top's marks are.
- **Marks:** the rings stay on the grass. The pointer, the words, the seat tags and your player's star stand clear of his head (`BV.tall`).
- **The ball** is in the carrier's hands. In the air it leaves and meets them at their height.
- **Still the figures seen from above:** until the 3D players are made, and if the graphics fail.
- **Checked** by `tools/match-3d.mjs`: two matches in a row, the same match with them and without, his feet on his mark and one ball.

**The Skill Games in 3D (2026-12-27, 1.39).** The owner, of a plan with samples: "Build Skill Games". All ten have the match's players, on the field and in the close-ups. The controls, the timing and the scoring are as they were.

- **On the field** they come the way the match's do (`drawManBehind`, `m3Draw`). In a close-up `dvManAt` stands one by hand (`dvMan3`, `src/render-drill.js`): at his own height, so that the height bands stay true, with his shadow under him and the ball on him.
- **When they come in** (`m3Quiet`): on the ready card, in Watch How, or in the first moment and a half of a go (or of a round, where a game counts each from nought), never later in one. Play pressed before they are made and drawn once: the pictures of before for that go. Another go, or the next game, keeps the ground and the kits of the last (`stage.drill`), so it has them from its first picture. The memory goes when the Skill Games are left.
- **Ball Back** runs with the ball loose in one hand, then in both once Both Hands is pressed (the clip `hold`). **Driving** stands the packs closer, for these are slimmer. Training tops have no numbers, as before.
- **Still the pictures of before:** the match behind the menus, which the home covers (and open play in Top, until the entry above).
- **Checked** by `tools/match-3d.mjs`: Watch How plays each game through with them and without, and every step and every random draw is the same.

**The ball goes over in sight (2026-12-27, 1.38).** What the last review of 1.36 left for later. The owner: "keep going until 1.38 is live". `src/match-3d.js`.

- **From one side of him to the other** the ball goes over in a few hundredths of a second, on the lens's side of him, and does not jump: stood with it in both hands and turning, a hand held out put away, or changed for the other (`m3Slip`). Turning on the spot it crossed 0.60 m in one picture; now 0.15 m at the most.
- **A goose step to the left** is the mirror of one to the right, with the ball in his left arm. It lay on his back all the way through.
- **The left hand held out**, turning back towards straight: the ball goes back beside him sooner (`MATCH3D.turn`), at 45 degrees and not 42.
- **Checked** by `tools/match-3d.mjs`, whose pages now run side by side in a Chrome each: it had outgrown its own time limit on a slow machine.

**Manage says less (2026-12-27, 1.37).** The owner: "Take out the subheaders and superfluous text. Make the UI cleaner. There's a lot of detail on a number of the screens that I think could overwhelm, specifically with the manager game", and, shown pictures of two looks, "build the trimmed layout with the bolder Club page". The rules are in `AGENTS.md`.

- **The Club page** is the next match on one card and four rows: Money, Staff & Ground (Crowd, the next home one of what the ground holds), Match Day and Board, each one figure, with a dot where something needs the player. News is a button with how many are new. Sponsors is opened from Money (with how many places are open), Union Watch is on the Board page, and a nation's button or the transfer window's is at the foot of the card.
- **Every other page of Manage** has no small line over its title and no explanation under a name. Team shows freshness only when it is not full; Squad a contract only when it is ending (the rest in the player's panel); Leagues the ladder's names alone; Transfers name, age, fee and rating (club, wage and contract in the panel); Money no empty panel.
- **Staff & Ground:** a narrow list and a wide panel, with the pictures of now and next first and as large as it lets them be ("The facilities screen should have the pictures larger. Move the vertical divider further left as there is plenty of dead space between the items and their cost"). How many a ground holds is on its picture, and Tickets a Season stays under it even when a bigger ground would sell no more. On a small phone the staff list keeps its half: a wage is longer than a price.
- **Resign** is on the nation's own page, two taps ("Allow me to resign from national coach too"). A nation that called a club's coach: the club carries on, its Union Watch from 0. Alone: back to Pick a Job. Until then only Start Fresh on Manage did it. In a nation's close season it is on that page.
- **The season and your record** are at the foot of your own league's table, over its usual crowd.

**The ball in sight, and a way out (2026-12-27, 1.36).** The owner: "how do i exit manager mode to main menu? doesn't seem obvious from the summary screen", and to keep going with the smaller jobs.

- **Menu.** The bare < on the Club page and the Nation page says Menu, and goes to the main menu in one tap (Escape, a controller's B and Android's back too). It is as wide as it was, so the tabs do not move. With both jobs the nation's page keeps <, which goes back to the club's; so do Team and Squad.
- **A hand held out** never has the ball in it. A player stood in a tackle with his right hand out did. Under the arm further off, the ball is lower, not up by his shoulder, and either beside him or, when he runs across the picture, before him: one or the other, with a margin (`MATCH3D.turn`), since between the two is his own back. Over a third of it is seen from every two degrees round, in every view. A ball in two hands stays in them, left as right, and goes there from under an arm without a jump (`m3Ball`, `m3Slip`, `src/match-3d.js`).
- **A tackler in the way.** Met from the front as he runs at the camera, the carrier takes the ball up his own chest (`m3Hoist`). In 320 staged tackles from every side, in four cameras, over half of it is always to be seen; it was under a third at the worst.
- **Edges.** The trim of a collar, a sleeve and a sock is never thinner than a dot of the picture, in the full finish. The steps in a hoop where a shirt bends were left as the body's own. They were not, and are gone since: each dot of a patterned shirt finds its own place on the flat shirt, by the way back through his bones (`p3Sewn`, `src/people-3d.js`), in place of one kept at each corner and carried straight across a long thin triangle. `tools/people-3d.mjs` measures the edges. In the close-ups and replays the pitch is read with four looks, not one, so the grass is not soft from 15 metres off (`r3Sharp`).
- **Checked** by `tools/match-3d.mjs`, which also fails now if the full finish does not come up, and `tools/manage-bar.mjs`.

**Real crowds (2026-12-27, 1.35).** The owner: "Review crowd attendee sizes for French and English Premiership clubs especially to help guide the top level ... Currently, the leagues are showing something like 2.6k attendance"; and yes to the plan. Every country had England's scale, counted up from its lowest league, so a Top 14 club drew 600. `src/club-works.js`.

- **What a league draws**, mid-table: England's Premiership 14,800, Championship 2,000, National League 1 700; France's Top 14 16,100, Pro D2 6,400; Japan's top league 9,200; South Africa's 10,000. Those are real averages found by search on 27 Dec 2026, rounded, but South Africa's, which is a guess between its big four and the smaller sides beside them. Every other league, and what every ground holds, is the game's own guess (`CLUB_PEOPLE`, with the seasons).
- **Only what is shown changed.** The money, the morale and how full a ground looks go by seats (`CLUBW.usual`, `CLUBW.holds`), the same in every country. `clubPeople` turns seats into people by the league the club is in, in a straight line, so how full the ground is said to be, the ticket prices and who is turned away all agree with the seats.
- **Grounds are made ready for the league.** The same ground holds more people the day its club goes up: a Championship club's 2,500 is 11,400 in the Premiership, still too few for the 14,800 who usually come, so there is a stand to build. The season's verdict says what it held and what it will, a step still being built counted in, and the ? on Staff & Ground says why. The fourth step is 2,000 seats, not 1,700, and costs a little more; a Premiership club starts with room for 18,800, a Top 14 one for 24,150. A second effect on money, and the only other one: a Championship club newly taken comes with that fourth step, where it came with the fifth, so one that goes up and never builds takes about a fifth less in tickets in the Premiership than it did.
- **Checked** by `tools/club-crowds.mjs` (8), with `club-money`, `club-works` and `club-tickets` holding the balance.

**The opening in 3D (2026-12-27, 1.34).** The owner: "The cutscene at the start of the game comes in and looks like the old animation." The players in the opening are now the match's (`dayStander`, `src/try-replay.js`), standing at the halfway line and shifting their weight. Its first moment holds, dark and empty, until they are made, 2.5 seconds at most (`DAY_TUNE.wait`, `m3Soon`), so nobody changes his body in the middle of it; a tap skips it as before. Their file loads while the menus are up. With no WebGL 2, or no file, it does not wait and the pictures of before play. The 2D replay, for a phone too slow for the 3D one, keeps them too.

**The match's players in 3D (2026-12-27, 1.33).** The owner, of samples beside the pictures of before: "Build the sturdier ones"; and "i think any modern phone is ok so no need to ... build an inferior low grade version". The players of a match are the 3D replay's own people, in its own finish, 8% larger and a tenth broader, with a faint dark edge. There is one version, and no setting. `src/match-3d.js`.

- **Where.** Open play and rucks in Low, Mid, High and Side; and in every view, Top and Two Player too, scrums, lineouts, mauls, kicks at goal and a kick's replay. Top's own overhead figures are as they were. The Skill Games, the menus' demo and a match of more than sixteen keep the pictures.
- **Drawn as they are needed**, not from pictures: every stride and every way they face, a change of movement going over into the next within a few hundredths of a second (`M3_EASE`), in the match's own kits, numbers, hair, mud and weather. Nothing new is downloaded. `artPose` and the set pieces still choose the clip and frame, so what a player is doing is decided where it was.
- **How.** What one frame asks for is drawn together at the start of the next (`m3Frame`), each player in a cell of one 1,024-pixel WebGL picture, copied once to a canvas; one canvas for the pitch, one for a set piece over it. The match lays the cells down in its own order, so rings, posts and the loose ball keep their places. The replay's canvas now has an alpha channel, which `r3PaintFrame` leaves full.
- **The ball** he carries is a third larger than life, and from behind it is out past his hip, so his back does not hide it. It is under the arm nearer the lens (the left when he runs to the left of the picture, with a hold so that it does not go to and fro), never across his back, and has the same dark rim as in the air and on the grass (`MATCH3D.rim`). A Hand-Off is his own arm, pointed at the man it is for, and the ball goes to the other. In a tackle that becomes a ruck the ball is in his hands as they are drawn, all the way down (`m3Presents`). At a lineout, a maul and a kick it is in his real hands (`m3Hands`).
- **The pictures of before** show only until the people are in, with no WebGL 2, or if the graphics fail. Bodies change only at a stop. If a phone takes the graphics back while the game is away, they are made again at the next stop. `MATCH3D.on = false` (`// MATCH3D_TUNE`) is the game before it.
- **Heat and battery.** Drawn about sixty times a second at most, whatever the screen's speed, and a player too far off for it to be seen throws no shadow on himself. Only the rows of the picture in use are copied.
- **Under a close-up, a 3D replay or a stolen ruck** the last cells stay as they are: one 3D picture, one user at a time. A close-up or replay too slow for the phone still goes to its cheaper finish, the men of before or 2D; the match does not follow it (`m3Fine`, `m3May`, `r3Tired`). The camera changed on the pause card: they are drawn again for the new view.
- **Checked** by `node tools/match-3d.mjs` (default gate): a pose for every clip on six bodies, and the cells; in Chrome, the match step for step and draw for draw the same with them and without, the set pieces, Reduced Motion, the graphics lost and found, the camera changed while paused, a close-up too slow, the ball and its rim in sight at sixteen headings in four views, and the ball at a maul, a lineout and on the run up to a kick. The page's own work a frame, 14 players: 0.4 ms before, 1.3 ms now; slowed six times, 3.2 and 9.8 ms. **Not measured:** a real iPhone, its speed, heat or battery over a whole match.

**The replay's new people (2026-12-27, 1.31).** The owner: "I think we can do more with the level of animation. Too cartoony and blobby currently", and of a proof beside the old men, "Yes put in to new 3d model". The 3D replay, the close-ups and the stolen ruck are played by real bodies: shoulders, hands, a face, hair and a kit with folds in it. `src/people-3d.js`; `tools/people` makes the file.

- **One body, six builds.** Slim, medium and stocky, male and female, from one mesh of 5,524 corners on 32 bones, in the match's own kits, numbers, skins and hair. All twelve hair styles have something to wear, the scrum cap and headband too. Heads differ a little by shirt and side. Adult shapes only.
- **The same poses.** A man's pose is still `src/replay-3d-men.js`'s list of numbers, so everything the replay and the close-ups know works on both bodies. `r3Body`, `r3Solve`, `r3Stride`, `r3Gait` and `r3Settle` ask which one it is. Made again for the new body: the stride (longer, fewer steps, up on the toes, the ball under one arm at a run), the sidestep, the tackle, being knocked back, and the dive. A tackler's shoulder goes to the other man's belt and his arms round him, for any two sizes (`p3Into`, `p3Grip`). Every move is made by hand; no recording is used.
- **One file, 0.9 MB** (0.7 MB zipped), named by its content's hash and precached for offline play. It loads in the background as a match begins, and is on the graphics chip before the first scene.
- **The men of before are the fallback.** Until the file is in, if it never comes, or on a phone too slow for the new people (`p3Drop`), the old men play, still in 3D; only a phone too slow for those goes to 2D. Bodies change only as a scene begins, except when a slow phone gives way. `PEOPLE3D.on = false` (`// PEOPLE3D_TUNE`) is the replay before it.
- **Licences:** all public domain (CC0), listed in `tools/people/LICENCES.md`.
- **Checked** by `node tools/people-3d.mjs` (default gate): the file, every pose on every body, a planted foot, the replay's and the close-ups' own checks again with the new people in, and in Chrome that they come in by themselves, are drawn, give way on a slow phone, and that a missing file changes nothing. **Not measured:** a real iPhone.
- **After two readers' review, before release.** The warm-up draws the new people once out of sight, so the first scene does not wait for the graphics chip; a file that comes late is made ready in the next quiet; a scene begun part of the way through finishes what was begun, once. In a hand-off the ball crosses to the other arm and no longer jumps there: the arm, the ball and his speed begin from the press, for the old men too. Legs clear of the tackler's neck after a big hit, and cloth, socks, plaits and the scrum cap no longer show through one another in a bend or a fall (the vertex shader's `bend`).
- **Known rough edges:** hoops wander a little on a twisted shirt, and a hand can sink a few centimetres into the turf under a man lying on it. The Skill Games still use the small pictures from `tools/blender`.

**The close-ups in 3D (2026-12-24, a first version).** Tackle, Get Past, Key Pass and Block are drawn with the 3D replay's men, ground and lights, and a stolen ruck now shows the man who stole it. `src/scenes-3d.js`.

- **Where everyone is comes from `duelPose`**, the 2D close-up's own rule, so a scene can only show what the engine decided. The ring and the open lane are the same shapes for both (`duelCues`), and until the press is judged the 3D lens is the 2D one exactly: the ring is the same size on the same pixels. After it, the camera goes round to the hit.
- **The ring lies on the grass.** The 2D close-up draws it before its men, so they stand on it. The 3D one gives it the depth of the turf behind each pixel (`r3Cue`), so a nearer man covers it there too. In the first version it was laid over the finished picture and tinted the boots and any man in front. In 1,174 close-ups from simulated matches the men never hide more than about half of its line (51%), and 7 or 8% is usual.
- **Nobody stands in the lens's way.** A man who is not in the duel can be where the camera is going. Faded out as it reached him, he was see-through and taller than the screen in 21 of 873 close-ups. The lens is known ahead, so now he goes before it is near (`s3InWay`): one the run-in passes is not there at all, and one the look round comes within 3.4 m of is gone a tenth of a second after the press. In 1,174 close-ups after the change there was none.
- **What makes repeats differ** is the moment's own: where the two men were (`s3Seed`), how the press was judged, and the side stepped. A tackle is a drive, a wrap, or the legs taken; a miss is a hand-off, a step, or a dive gone over. No random number is read.
- **The jackal is watched, not played.** `resolveRuck` has already given the ball away when it calls `s3Ruck`. The world holds for about two seconds of real time, as for the Big Hit's hit-stop, with no step of the match taken; a press skips it. Every steal is shown unless one was in the last 45 match seconds (`SCENE3D.gap`), and one held ruck a half after a dominant tackle, with the thief cleared out. The game has no contest for the ball at a ruck to play: this does not add one, so the rule against a steal to play (Gordon's choice, in the list of what is not in, below, and the checks in `tools/contact.mjs` and `tools/pressure.mjs`) stands as it was. Those checks ban the word from the code, so there it is a stolen ruck.
- **Kids and Minis** get the wrap where others get the Big Hit's drive, and no jackal. Reduced Motion keeps the one steady view.
- **The 2D close-up is the fallback**, as for the replay: no WebGL 2, a lost context, too slow, and always in Train Skills. `SCENE3D.on = false` (`// SCENE3D_TUNE`) is the game before it. The ground is made at kick-off (`s3Warm`), not as a ring closes, and its memory is kept until the match is left.
- **Checked** by `node tools/scenes-3d.mjs` (default gate): the numbers in Node, and in Chrome the ring on the grass against the 2D one, pixel for pixel, with the boots standing in it uncovered. **Not measured:** a real iPhone, its speed, its heat or its memory.

**How the 3D pictures are finished (2026-12-27).** The replay, the close-ups and the club's ground have texture: folds and a weave in the kit, a shine for each material, light through the edge of skin, blades of grass near the lens, wear and mud, puddles and dew that show the sky and the lamps, a shadow where each boot and body touches, turf and water thrown up, lamp beams at night and in the rain, cloud shadows over the club's ground, and a gentle grade for each weather. `src/look-3d.js`; `tools/look-3d.mjs` checks it.

- **Each part is a switch in `LOOK3D`** (`cloth`, `shine`, `skin`, `blades`, `wet`, `contact`, `spray`, `beams`, `grade`). `LOOK3D.on = false` (`// LOOK3D_TUNE`) is the picture as it was, to the pixel.
- **The cheap setting is that same picture.** A phone whose frames are slower than `REPLAY3D.drop` goes to it by itself, before its picture is made smaller. A driver that refuses a new shader gets it too.
- **The same moment is the same picture.** What is in the air is worked out from the stride, the fall or the bounce, not kept from the frame before. No random number is read. Reduced Motion: nothing thrown up, no sway, no ripple.
- **Nothing is downloaded for it.** Two small textures are made in the code as a match warms up. The blades have no depth of their own, so the ring and the shadows lie on them.
- **What it costs.** Judge a change by timing the old and the new by turns in one browser. That browser draws without a graphics chip, where reading a texture is dear, so it is not a phone's own number. Men and stands that are out of the picture are no longer drawn, which pays for part of it.
- **No motion blur.** It needs the whole picture drawn again.

**That finish on the new people (2026-12-27, 1.32).** The people have shaders of their own for the full setting (`p3Full`, `src/people-3d.js`): the ground's light and grade, a knit and the light on its nap, hollows of the folds darker, mud that is specks and smears, water on wet kit, light through the edge of skin, strands in the hair. The folds are the hung cloth's own. The dark on the turf is laid from their own joints (`p3Marks`, `src/look-3d.js`).
- **The cheap setting is 1.31's people, to the pixel**, and pays nothing for the rest. `tools/people/as-1.31.js` is that drawing, frozen, for the check.
- **A slow phone** gives up the finish first, then the size of the picture, then the new people. What the cheap setting needs is made in the quiet before play (`r3SpareStep`), so going to it in play makes nothing. If play came first, it is made a piece a frame behind the full picture, and those frames are not counted in the phone's pace (`r3Pace`).
- **The finish takes nothing away.** Where the picture of grass blades fades, a few metres out, 1.31's nap takes over. A dark face keeps its brown in the rain, a dark hairline, an eye and a black boot stay dark, and a shaved head keeps its stubble. The check holds each of these against the cheap setting's own picture.
- **Where each picture sits on the graphics chip** is `R3_UNIT` (`src/replay-3d.js`): one place each. A new picture needs a new one.
- **Checked** by `node tools/look-people.mjs` (default gate).

**The club's ground in 3D (2026-12-24, a first version).** The big picture on Your Ground (Staff & Ground, in club mode) is a model of the ground that the camera goes slowly round. `src/ground-3d.js`.

- **The same ground.** It is made from the object the flat picture is made from (`wkArt`): each step of the stands, the pitch, the training centre and the medical room, the ad boards, how full it is, and scaffolding on what is being built this summer. Flags are plain halves of the club's two colours. No crest, no country's flag, no words.
- **A finger turns it.** It goes on by itself 2.4 seconds after the finger lifts. Reduced Motion: a still, which a finger can still turn.
- **The flat picture is always underneath.** It is what shows with no WebGL 2, on a phone too slow for it, and after a third lost context. The small now-and-next pictures are always flat. `GROUND3D.on = false` is the screen as before.
- **Drawing only.** No chance of the game's is drawn and nothing is saved. At most 30 frames a second, and its memory is given back on leaving the screen.
- **Checked** by `node tools/ground-3d.mjs` (default gate; the browser part needs `TRYLINE_PLAYWRIGHT=1`). **Not measured:** a real iPhone, its speed, its heat or its memory.

**Main's marks (2026-11-09, the career builder).** What Top draws for main's features is drawn in the behind views too, each at its man's own depth: a star player's gold star on his right shoulder (`traitMarks`' shape and gold, `bvTraitStar`, baked once and drawn after him, so a nearer man covers it; not on your career player, who has his own star); Pro Mode's call ring going out from your player on the grass under the men, fading (`bvProCall`), and its No sign at the top of the carrier's stack over the ball's marker (`bvStack`'s `no`, `bvNoSign`); the Locker's boots on every code-drawn man and on the art, and its ball in the carrier's marker and laces (above, Locker). Already there before: On Fire's glow and trail, the sprint's streaks, the career star and its edge tag, the ring, the trait call-outs (they are tags, `drawTags`). Not canvas marks, so the same in every view: the Sprint meter (the Sprint button's ring) and stamina (it lengthens the meters; nothing of its own on screen), Your Ball and the other prompts, the career caption. The Kids aids draw nothing in any view. Still Top only, on purpose: Two Player's seat marks and its Sprint arcs (Two Player is always Top), and Top's vignette. Still missing: the career player's look in a close-up (a duel, a goal kick, a set piece draws every man, him included, in the default code-drawn look, Known limits below) and in the career's Train games, which draw their own players; and the Big Hit's shake. Top is exactly as it was: `TOP_HASH=1 node tools/camera.mjs` prints Top's canvas calls hashed over eight seeded scenarios (plain and live close-ups at both sizes, star sides with Rainbow ball and boots and On Fire, Gold and Neon, a Pro Mode career calling for the ball with a look, a women's Kids career, AI v AI), and run against 7f79b3c (`GAME=`) every line matched.

Known limits, on purpose: close-ups keep today's default look, so the same man looks generic in a duel. The Big Hit doesn't shake a behind view, its impact ring stays a circle on the screen, and there is no pass-target depth pull: a target off the frame gets an edge chevron. The canvas caps at 1.5x in a behind view, close-ups included.

Measured on the seeded bot at 844x390, Mid (`node tools/camera.mjs`): the worst warm frame without a close-up is 806 ctx calls over 94,968 frames (whole matches on 11 seeds, plus arcade matches on 4 seeds, home and away), against a worst of 944 and a mean of about 841 on Top over the same seeds before the calmer pass; the ring man is on screen 99.8% of play frames and the pass target 92.4% (95.8% before the calmer pass, on few matches: not yet known whether that is the change or the sample). These are bot figures and a call count. **Not yet measured:** frame rate on a real phone, how the art reads at 40px on one, thumb cover, and whether a child runs the right way without being told. No tool replaces that trial: about 50 fps on the oldest phone available is the bar.

Later: Side broadcast view as the route for Two Player; after PR 13 lands, grep its `render-match.js` and `render-pitch.js` diff for new overlays such as stamina and port them, and grep for `jx`, `jy`, `KEYDIR` and left or right wording. `render-duels.js:128` draws `Math.random` during the duel shake, in every view; a fix can shift seeded duel tests, so it is a separate decision.

## Practice + Polish (review branch)

The home's Skill Games holds **How to Play** with the drills (it paired How to Play and Practice Ground in matching buttons). **Match Help** switches control hints and first-match coach tips together, retaining existing browser saves. Practice Ground offered: defend a breakaway, create a two-on-one (now the rounds of Create a Gap), and kick a conversion. Each drill uses the match engine and controls, with feedback, retry, next drill and return to selection. Practice does not advance a championship or write match settings, played count or tutorial progress.

The deployed page remains buildless. `index.html` holds the screens, `styles.css` the existing styling, `practice.css` the practice layout and committed `game.js` the generated browser script. Serve this folder over HTTP; playing needs no package installation or build step. Development sources live in `src/`, with the build and checks below.

Pass and Kick now dim while your pass is airborne, then reactivate on the catch. Opponent possession still offers defensive controls. A pressured selected receiver now also reads **Marked**, and useful defensive cover reads **Switch**. Resuming from pause cancels a tactical kick charge, preventing an unintended kick when the button was released while paused. Match balance is unchanged. Touch actions now track their owning finger: lifting another finger does not release a held action, and cancelled Switch/Sprint presses do not switch defenders. Cancelling touch preserves other input sources; losing browser focus clears touch ownership so the next press works.

Run the new checks with `node tools/practice.mjs` and `node tools/polish.mjs`. Existing checks use `tools/source.mjs` to read external sources; `GAME=/absolute/path/to/index.html` still supports old inline snapshots for comparisons.

## Championship progression

Played championship fixtures now retain your team's full-time counters, with expandable match details and season totals. Older results keep their scores and tries; the summary states how many matches have detailed stats. Opponents' simulated fixtures have scores and tries only.

The Trophy Cabinet keeps the last ten completed seasons on this device, including your team, finishing place, win/draw/loss record, points, tries and honours. **New Competition** in Competitions puts the current championship or cup away while preserving completed seasons; **Start Fresh**, for a club or a nation you coach, is on Manage, under that job's card, and Career's Start New Career is in My Career. None is on a page you play from (the owner, 26 Dec 2026: "Strange place to have it constantly able to quit"). Each takes a second tap, as every confirm in the game does (Quit, Delete Team, Remove League), and the second tap counts only half a second or more after the first (`CONFIRM` in src/ui-menus.js), so a quick double tap only asks. Older completed campaigns can be imported without duplicate awards; identical legacy season records without an ID count as one saved season. Practice, demos and ordinary simulations do not add records.

The hub and the home's Championship (the Trophy Cabinet button, onto its own screen) provide cabinet access. Expandable stats and cabinet panels work with touch, keyboard and controller navigation. Nothing changes scoring, match balance or the championship table rules.

## Silverware

The home's Championship lists the competitions by tier (Home): a league, the nation's Championship, the **World Cup** and the **Home Nations Tour**, each opening the team screen with only its sides (the team screen's League | World Cup | Home Nations Tour row is gone). Winning a league can lead to a fourth, the **European Cup**, and a six-nation championship can bring the **Triple Crown**. The same rules and the same cup objects serve Career, where the club seasons bring them (`career.cup`).

- **European Cup.** Win a league with a side from England, France, the United Rugby Championship or South Africa, and the final table offers **Play European Cup** (with a trophy) or **Not Now**. Not Now leaves the final table and New Championship as they were. The other three entrants are one side from each of the other three leagues, drawn weighted by rating ((rating − 12)², so a 17 (75) is six times as likely as a 14 (67)), never from your own. Semi-Finals then the Final, one match each, the higher-rated side at home. Play European Cup puts the league season in the Trophy Cabinet first.
- **World Cup.** Pick any of the category's twelve (`natList`: the men's or the women's table, Legends never drawn). Four pools of three, drawn at the start with one side from each band of four in the rankings. You play two pool matches (the weaker side first); the third round of your pool is played for you. A pool scores as a league does (4 a win, 2 a draw, the bonus points) and keeps its draws. The top two go through: Quarter-Finals (A1 v B2, C1 v D2, B1 v A2, D1 v C2), Semi-Finals, Final. A finalist plays five matches.
- **Home Nations Tour.** You are the Home Nations, in red: each ability the best of England's, Ireland's, Scotland's and Wales's on the category's list, capped at 5 (Men 5, 5, 5, 5, 3; Women all 5s). They tour New Zealand, South Africa and Australia in turn (the primary reads Tour New Zealand, Tour New Zealand Women or Tour New Zealand Minis by the category), or you pick the host from its three cards. Three Tests, all at the host's; the series goes to whoever wins two, and ends there. The name is neutral on purpose: never the Lions, a registered trademark.
- **County cups (Career).** A career at a Local club (Surrey or Counties) plays its county's cup every year, straight after its league: eight sides, Quarter-Finals, Semi-Finals and a Final, every tie a knockout. The cup is the one its county runs for the club's level, from its 2025-26 league: Surrey Cup (level 5), Surrey Trophy (6 to 8), Surrey Shield (9 and 10) or Surrey Bowl (11 and below); Aldershot play Hampshire's (Hampshire Cup, Bowl, Plate). A made club plays the plain County Cup, Trophy, Shield or Bowl, at the level of the Local club nearest its rating, from Regional 1 down (1.7's National League clubs left out of the match). The other seven are the Local clubs (both lists) nearest the club's level. A club's level is read from its league (Quins, with none, are 11, written down). A professional club has none, so a transfer ends them. The cup is kind `county` (`CUPS.county`, its own name on the cup as `name`), drawn in silver as a tankard; a won one is in his cabinet by its name. The data (each club's level and county, each county's cups) is `src/competitions.js`, from `docs/grassroots-competitions.md`; `node tools/county.mjs` checks it.
- **Triple Crown.** A home nation that beats the other three home nations in its six-nation championship (the Six Nations, on Men or Women). The final table's honour is as it was; `cupTriple(season)` reads the same thing from any season, and Career uses it.
- **Never level.** A knockout or a Test you play goes to the Golden Try when level at full time (`M.cupKO`, src/arcade.js). Still level at its hooter, the side with more tries goes through, then the toss. Simulated ties go the same way: tries, then the toss. A pool match keeps its draw, as a league does.
- **The cup hub**: the stage as the title (Semi-Final, Pool B, Test 2 of 3), a line under it (Win to reach the Final, 2nd in Pool B · top two go through, Series 1 – 0), your fixture and Play Match and Back to Menu on the left; on the right the last round's result card (your match and what it meant: Through to the Final, Pool C Winners, Test 1 Won) and the bracket, the pools or the Tests, each side by its kit colour, and in the World Cup's knockouts and a tour's Tests (three columns) by its code (ENG, HNS, AUS): Australia or Home Nations would not fit a column at 667x375, and a name is never broken inside a word. A tour's result card is the series score. Knocked out, the rest of the cup is played for you at once and the winner's card names who won, with New Championship. Full time says what the match meant (Through to the Final, +5 Table Points, Test Won · Series 1 – 0). It fits 844x390 and 667x375 with Play and Back in view; a World Cup's knockouts show the bracket and a plain **Pools** button that swaps the pools in for it (**Bracket** swaps back): no disclosure triangle, here or on any summary in the game.
- **Women and Minis** name every side as a league does (England Women); the World Cup's twelve and the tour's hosts are the women's own, at their ratings, on Women.
- **Trophy Cabinet.** A finished cup goes in once, beside the league seasons, as `{ kind, id, cup }`; the cabinet keeps the last ten league seasons and the last ten cups. Each entry shows its kind in words, in its metal, and the tally counts each kind won. A trophy is drawn only for silverware held: beside an entry won (a title or a Grand Slam, a cup, a tour's series) and a count above 0, each in its metal. An entry not won (a league lost, a pool exit, a series lost) has a dot in its kind's metal, and a count of 0 no mark. An entry from before the cups has no kind, and is a League.
- **Gold or silver.** Every trophy is real silverware, in its kind's metal (`TROPHY_METAL` in `src/cups.js`, the one map): gold for the European Cup, the World Cup and the Home Nations Tour; silver for a title (a league, Championship mode's or a career's, or a nation's championship, its Grand Slam with it) and the Triple Crown. The Trophy Cabinet's trophies, tags and tallies (a trophy only for silverware held), the career's trophy row (Career), the home's note and its European Cup trophies, and a cup's winner's card all read it, so they match; the words always say which kind (the home's note keeps the cup's name on a phone held sideways too). The tones are `--gold` (#dcab42, darker than the floodlight) and `--silver` (#c3ccd3, cooler than the chalk), with a slight sheen on a trophy; text drawn in them reads at 7.4:1 and more on every panel.
- **A shape for each kind.** So the kinds tell apart in the same metal (the owner: "different shapes"): a title (its Grand Slam too) a shield, the European Cup a cup with big handles, the World Cup a cup with a ball on top, the Home Nations Tour a plate on its stand, the Triple Crown a crown, and a rosette ready for the Super Fan's trophy (kind `fan`). One map, `TROPHY_SHAPE` in `src/cups.js` beside the metals, drawn the same on the career's row, the Trophy Cabinet's trophies and tallies, the home's notes and a cup's winner's card.
- **Saving.** Championship mode's cup is its own field (`cup`), beside `cupTurn` (the tours started, for the host in turn), each written only once there is one, so a save without a cup has exactly the fields it had. `cleanCup` rebuilds a saved cup and checks it: the drawn rounds' shape, every later round remade from the results and compared, and each result against its fixture (a knockout's winner and why). Anything that does not hold is dropped and the rest of the save kept. Every random draw happens in `cupNew` or `cupRecord`, never in a render, a save or the validator.
- **Purchases.** All of it is Championship's, behind the Full Game, as the button to it is. A cup under way stays saved while locked.
- **The Locker** hears `lockerEvent('euro')`, `'world'` or `'tour'` once when your side wins one, in Championship or Career, and `'triple'` once, in the round that completes a Triple Crown (`cupTripleAfter`).

Nothing changes AI v AI, the demo, practice, Quick Match or a league: `node tools/cups.mjs` pins them, seeded, against the build before the cups (ed37be5). The rules are `src/cups.js` (`CUPS`, `cupNew`, `cupFixture`, `cupRecord`, `cupDone`, `cupWinner`, `cupUserOut`, `cupLabel`, `cleanCup`, `cupTriple`), the screens `src/ui-cups.js`; `node tools/cups.mjs` checks them.

## Add Your Team (Import)

**Add Your Team**, beside Create Team on the team screen and at the top of the home beside My Team (one card and one name, shown under the same rules; they were Import Club and Import Data until 2026-11-09), takes a Pitchero or tournament link and builds your club and its league. Once a club is saved the card offers **Make This My Team | Not Now** (My Team). Your club joins your teams like one you made, with its name and shirt colours, the whole budget spent evenly over every ability (the odd points to pace and handling), and an Edit button. The league's other sides, at most 16, are saved too, and **My League** then appears under Local, beside Surrey. A championship picked from My League is your club and five drawn from the league; a league of fewer than five is topped up with Local clubs. Ratings are made up, as the built-in clubs' are, over every ability: a table's leader totals what a team you make can (14 with four abilities), its foot one point an ability less, and fixture opponents fall between. Sides whose names would shorten to the same keep their labels (Sevenoaks A, Sevenoaks B), or the later one is left out. With four teams made, Add Your Team stays while a league is saved, to refresh or remove it, and brings in a league without its club.

Fetching happens after a grown-up check (`parentGate`, from the kids work), in the app and on the web alike. In the Try Line app the game fetches the page itself, through Capacitor's native HTTP. On the web a browser cannot read these pages from another site (Pitchero sends no CORS header), so the link goes once, as the body of a text/plain POST, to the game's own import service (`IMPORT_SERVICE`, `https://tryline-import.vercel.app/api/import`; the code and its set-up are in [import-service/](import-service/README.md)). The service makes the same requests under the same rules and answers only club and team names, shirt colours and table numbers, never the page, the link or a header, and nothing is stored or logged. The game does not trust that answer: `importClean` puts it through the same checks again before anything is shown or saved. On the web Back while it imports aborts the request, it gives up after 50 seconds, a busy service says **Too many imports. Try again in a minute.**, a service that is down or broken says **Import isn’t working. Try again later.** (never that the link is wrong), and an offline device says so before the grown-up check. Only where neither way exists (a page not loaded over http or https, or a browser with no fetch) does the card say **Works in the Try Line App**. Inside the card the steps keep their verbs: Paste Your Link, then **Import** (Importing while it fetches), Save Club or Save League. The link field takes the focus by itself only on a computer or after a key: on a phone or a tablet, or after a finger on a computer's touch screen, the keyboard comes up only when the field is tapped (`fieldMayFocus`, as the team screen's Filter; the Supporters' Wall's name field the same). One import makes at most three requests, all to the pasted page's site: the page, then its league table and its fixtures while no league has turned up. Redirects are followed by the game, not the platform: each Location is checked as a pasted link is and counts as one of the three. Back while it imports stops the requests. Each request has a 12-second timeout, and Pitchero gets five seconds between them, as its robots.txt asks. The only header that names the game is a plain `TryLineRugby` User-Agent. Links must be http or https (sent as https). IP addresses, local names, logins, odd ports and other schemes are refused, and tracking parameters are stripped.

The parsers, the safeguarding filter and the fetch-and-follow live in `src/import-core.js`, which has no screen and is shared with the service: `node tools/build.mjs` writes it, with `colorDist` and the two lines it needs, into `import-service/lib/import-core.cjs`, and the build check fails while that copy is stale. The network is handed in (`importFetch(url, { http })`): Capacitor's in the app, `node:https` behind the service's own address check on Vercel. The game's side (`importHttp`, `importRequest`, `importService`, `importClean`) and the card stay in `src/import.js`.

The Pitchero adapter follows real pages (see `tools/fixtures/import/README.md`). Everything is in `__NEXT_DATA__`: the club at `props.club`, the season's table and the fixtures under `props.initialReduxState.teams`, with the club's own row marked `is_highlighted`. Minis pages usually have no table, as age-grade rugby publishes none, so their fixture opponents become the league. Any other page is read by its standings table (a Team column with P, W, D, L and Pts), JSON-LD, og:site_name, theme-color and any embedded JSON.

Safeguarding: only club and team names, shirt colours and table numbers leave a parser. Subtrees that can hold people (squads, players, staff, contacts, authors, reports, photos, leaderboards, rankings) are never read, JSON rows are read as a table only under a key that names one (standings, table, rows), and a page title gives a club name only where it says it is a club (RFC, Rugby, Club, FC). Every name is checked, and anything shaped like a person ("J Smith", "Joe S", a first name and a surname), an email, a phone number, a link or a role is dropped. Nothing about a person, the link or the page is kept. `node tools/importer.mjs` checks every parser path on the fixtures, links, the filter, the native fetch with a stubbed Capacitor, the web's service path with a stubbed fetch (one POST, the answer cleaned, a hostile answer dropped, busy, offline, the timeout and Back), the message with nothing to fetch with, the save field (`importLeague`, validated by `cleanImportLeague`), old saves and My League. `node tools/import-service.mjs` checks the service itself (see its README) and plays the web build against a local copy of it by touch.

## Purchases

A free download with one-off unlocks, no subscriptions and no ads. Free: a career's first season, Quick Match, Skill Games, the Skills Duel, Kids, Easy, Normal, How to Play, 2 Players (no longer on the home), Settings, the Locker (every medal, ball, boots and Legends side it unlocks) and My Team. **Full Game** (`tryline.full`, £1.99): the rest of Career, Championship and International modes, Create Team, Hard, playing the Legends sides (`'legends'` in `STORE_FULL_HAS`; the owner: "Legendary teams in paid only. Unlockable in free but not playable") and every team in Quick Match (`'teams'`, All Teams); the Unlock card lists them in that order (Career · Championship · International · Create Team · Professional and International Levels · Legends · All Teams). **The free tier's teams** (the owner, 2026-12-09; `storeTeamFree`, `storeFreeKeys` in `src/store.js`): Quick Match plays, on both sides, your own club (My Team's), every other club in its league (the clubs sharing its league line; a club with none, the sides of its list and country that have none either; My League's club, My League; a team you made, the Premiership), and the category's twelve nations. With no club picked, England's Premiership stands in. Every other side shows the lock on its card and its Filter row, and its Pick (or Kick Off, for a pick saved before) opens the Unlock card, All Teams, as a Legends side does. Changing My Team (the setup's Club, My Profile, Pick Your Club) is free and moves the league with it, so your own club is never locked. Minis stay unlimited, every side free (the owner, 2026-12-09: "keep minis unlimited for now"; minis rugby has no leagues). My Team and the setup are never limited, and 2 Players is unlimited while it is off the menu (not yet the owner's ruling), and Championship and Career are the Full Game's already. A last pick that is now locked opens shown, locked and not set. **Super Fan** of a partner club (`tryline.fan.<key>`, £3.99, one product a club, Farnham RUFC first): the Full Game, Add Your Team, the home in the club's colours with its shield and name (Home), a gold Super Fan trophy (Locker), the club offered first in Career and Championship, and the Supporters' Wall (Add Your Team was Super Fan's alone until 2026-12-17; it is the Full Game's now). The club gets a stated share of what we receive for each one (Farnham's 50%), and its offer shows only once the club has agreed that share in writing (`agreed:true` in `FAN_CLUBS`). A locked control keeps its label with a small lock and opens the Unlock card; a championship or career under way stays saved, only locked. A Legends side the Locker has unlocked shows the same lock on its team card and its Locker tile, and picking it opens the Unlock card (Legends); nothing else is sold for it. **Grown-Ups**, under the home's Settings, has the purchases, Restore Purchases, Privacy and Support. Every purchase and every link out asks a grown-up first.

**The free first season and Add Your Team** (the owner, 2026-12-17). A career's first season, year 1's league with its five rounds and the screen that ends it, plays on every tier (`storeSeasonFree`, `src/store.js`): the Career tile has no lock while there is no career or it is in that season, and `careerOpen` lets it through. Continue on the screen that ends it (or the country at a first call-up) goes through `careerOn` (`src/ui-career.js`), which opens the Unlock card over it with **Your career is saved.** and **Back to Career**, and carries straight on once bought; nothing in the career moves until then. Start New Career, beside Back to Menu there and in My Career's Journal, gives another first season. Add Your Team (`'import'`) is in `STORE_FULL_HAS` now, so the Full Game and every Super Fan unlock it, but `STORE_IMPORT` (false) keeps it out of the app, bought or not, and out of the free web's locks and its Get the App list, until Pitchero's terms are settled (store-listing/LAUNCH_CHECKLIST.md). The web on `'full'` has it as before. `node tools/store.mjs` section 5b checks the season, section 5 the switch.

The store copy is the owner's (2026-11-09: "play as and support your club", "career, championship, international modes"): the App Store subtitle **Play as and support your club** (29 of 30), the Full Game's App Store description **Career, Championship and International modes** (44 of 45), and its Google Play description **Play as and support your club: Career, Championship and International modes, Create Team, the Hard level and the Legends sides. A one-off unlock.** (145 of 200); every page and draft that repeats them says the same.

**The Supporters' Wall** (the owner: "named fan if paying as likely only adults can pay?", then "or depending on age, approve name (their choice ...)"). Opt-in, adults only, and the app still collects nothing: no server, no accounts, Data Not Collected. For a club whose Super Fan unlock the device owns, the Locker's Super Fan tile and the Grown-Ups panel (on the Super Fan's line, beside the club's name) offer **Join the Supporters' Wall**: the grown-up check (`parentGate`), then a short card (`#m-wall`): **Are you 18 or over?** with **Yes, I'm 18 or Over | Cancel** in halves, then **How Your Name Appears** (a first name and a town or an initial, 40 characters at most) with **Continue | Cancel**. Continue opens the grown-up's own email app (`storeWallMail`, a `mailto:` link through `storeOpenUrl`, the game's one way out) to support@signcheck.ai, subject "Supporters' Wall: (club)", with the name as typed, the club, and "I am 18 or over. I agree to be listed on the Supporters' Wall by this name, and I can ask to be removed at any time." The game sends nothing itself, and keeps no name: the field is emptied however the card closes and nothing of it is saved. Sign Check Ltd checks each request by hand and lists the name on superfan.html's Supporters' Wall, keeping only the name and the club (PRIVACY.md; the owner's steps are in store-listing/LAUNCH_CHECKLIST.md). superfan.html is in this public repository, so a name taken off the page stays in its history: PRIVACY.md, privacy.html and superfan.html say so, and the checklist has the owner deciding where the names live before the first goes up. It is never called a donation or charity.

Purchases are the app's, through `@capgo/native-purchases` (StoreKit 2 and Google Play Billing, nothing in between), kept on the device in the save's `store` field. The web stays fully unlocked while `STORE_WEB_TIER` is `'full'`, and plays exactly as before; from launch it is `'free'`, with Get the App (an Android browser stays on `'full'` until the Google Play page is set). The product ids, the store setup, adding a partner club and the launch flip are in [store/README.md](store/README.md); the code is in `src/store.js` and `src/ui-store.js`, and `node tools/store.mjs` checks it.

## PR #14's teams, ratings and sides (its design, kept for the teams builder)

**Not live as written.** These two sections are PR #14's own description of its teams, ratings and men's, women's and mixed sides, kept so the builders have its reasoning and numbers. The merged game keeps main's tiers, natList and the official World Rugby tables and main's Men | Women | Minis. Live since the teams builder (Teams, above): its England 2 and Counties lists, its league lines, its club ratings moved onto main's band (no Bordeaux at 90), its star display beside every overall badge, and its Your Team info (stars and last season) as the home's line under Play. Not live: its 22 nations, Twickenham (HAR) in Local, its Ireland and Wales, Scotland and Italy lists (main's one list, now the United Rugby Championship), its tabs, Men's | Women's, its career stages and the ladder; what is still to do is under Integration with PR #14 below. PR #14's data (its lists with league, place, w, d, l, pf, pa, and `CLUB_RATED`) is at commit 05886e6, `src/data.js` and `src/ratings.js`.

### Ratings and Your Team (PR #14)

Every side's overall comes from something real. `src/ratings.js` holds two tables and one function: the nations' table (`RATINGS_BUNDLED`, from the world rankings and recent results, with its date), the clubs' table (`CLUB_RATED`, from last season's results), and `abilitiesFor`, which takes a side's flavour (the abilities written in its list, which say how it plays) and a target ability sum, and gives whole abilities 1 to 5: short of the sum, a point goes to where the side is already strong; over it, a point comes off where it is weakest, each ability in turn, the same way every time. Fiji stay pace and handling, South Africa and Georgia power, Japan pace and stamina. Clubs stay at 72 or below, under a team you can make (75); nations may go above it, to South Africa's 96. `tools/ratings.mjs` pins every team's overall to the table.

**Lists.** `POOLS` keeps its indexes, append only: England and Ireland are 5 and 6, and the team screen's tabs put them in their own order (`POOL_TABS`): International, Local, England, Ireland, France, Australia, South Africa, My League. Twickenham (code HAR, the one professional side in Local) is one object in Local and England. `NATIONS` keeps its six in order; `MORE_NATIONS` holds the other 16 (Canada is CDA, since Canberra has CAN), and International shows all 22, strongest first. My League is `POOLS.length`, which was 5: `settings.poolV` says which numbering a save uses, so an old save's 5 still means My League and a new one's 5 means England.

**Nations.** A Six Nations side plays those six, in a championship and in a career. Any other nation plays the five nearest in rating, strongest last. A country outside the Six Nations can be your career's country.

**The ladder.** The ratings took Local clubs from 64 to 75 down to 46 to 64, which left County (67 to 75) above the professional lists (55 to 72). The county sides each lose four points, to 55 to 64. Stage averages are now Minis 46, Juniors 52, County 60, Pro Club 66, International 80 (before: 56, 65, 71, 72, 83). `CAREER_CUT`, the bars (64, 70, 77, 85) and `EARLY` are unchanged. An imported league now runs 49 to 64 instead of 61 to 75, and an imported club starts at 64 instead of 75 (with budget left to edit), so a local club sits with the Local list and under the professional lists. Saved leagues and teams keep what they had. The numbers behind this are under Decided.

**Wider bands, stars and levels (2026-11-09).** Each league now has its own band, so a step between leagues shows in the rating: Counties 5 is 40, Counties 3 43, Counties 1 46 to 49, Regional 2 49 to 52, Regional 1 55 to 58, England's second tier 61 to 64, a top flight 64 to 72. The national champions of the top flights (Northampton, confirmed by the 26-17 win over Exeter in the final; Toulouse; Dublin) are 75, and Bordeaux, the European champion, is 90, the one named exception to the club cap of 75 (`CLUB_CAP`, `CLUB_OVER_CAP`). `starsOfOverall` is one scale for every side: 40 is 1 star, 43 to 46 is 2, 49 to 52 is 2.5, 55 to 58 is 3, 61 to 67 is 3.5, 70 to 72 is 4, 75 to 87 is 4.5, 90 and up is 5. Sides at each: 1 star 6, 2 stars 6, 2.5 stars 7, 3 stars 8, 3.5 stars 34, 4 stars 30, 4.5 stars 9, 5 stars 3 (Bordeaux, South Africa, New Zealand). Only five stars is under the six the brief hoped for, and it is meant to be rare. Stars are drawn beside a side wherever one is picked or listed (`starsHtml`, `teamStars` in `src/ui-menus.js`): team cards and the call-up list beside the overall's badge, the Your Team panel, the picked-team bar, the career club list, fixtures, both league tables, the builder's level choice and Import Club's level. They are inline SVG, never under 12px a star, and carry their words for a screen reader, or stay out of its way where the same words are printed beside them. A team you are making shows the stars its points come to, on the same scale; choosing a level spends them, so it reads its level's stars at once. The overall's badge sits clear of a Stronger Side label under it.

**Levels.** A team you make or import is set at a level, one table in `TEAM_LEVELS`: Counties 5 (40, 0 points to spend), Counties 3 (43, 1), Counties 1 (49, 3), Regional 2 (52, 4), Regional 1 (58, 6), National League (61, 7), Top Flight (72, 11), National Champions (75, 12), European Champions (90, 17). `cleanTeam` reads the team's own budget (`teamBudget`), and a team with no level keeps `BUDGET`, 12, so an old save loads to the point as it did. Create Team opens on the level list, and the level sets the team's ability: its points are shared out as it is chosen (`builderLevel`, through `abilitiesFor`), so a team saved with nothing else touched is that level's overall and stars, and they can be moved about. A lower level cuts through `cleanTeam`'s own rule and says what came down; a higher one shares out the new points; points taken off and not put back get a line saying how many are left to reach the level's stars. A saved championship or career holds no level: it keeps the abilities it was saved with. Import Club offers a level in its preview, preset from the page's league name when it gives one (`importLevelFrom` keeps only the level, never the words), else Regional 1, level with the best Local club (`importTop`, which leaves Twickenham out). The club spends its level in full, and its league runs from that rating down five points, so the default still sits with the Local list at 58 to 43. Importing a club you already have keeps your team as you made it, as it always has, so there the level is the league's alone: the preview labels it League, shows your own shirt, says your team stays as you made it, and its button reads Save League. (Live in the merged game: Create Team and Add Your Team set a level, as here.)

**New lists.** `POOLS` 7 is Wales, Scotland and Italy, eight United Rugby Championship sides under their places; 8 is England 2, thirteen of the second tier's fourteen, 64 with a winning record and 61 without. The fourteenth is left out because London is already the top flight's side, and it was relegated. 9 is Counties, the foot of the game so a one or two star side has peers: five from Counties 5 Surrey at 40 and Effingham from Counties 3 at 43, with Guildfordians, the Local list's own object. My League moved from 7 to 10, so `settings.poolV` is 3 and a save at `poolV` 2 reads its 7 as My League. A saved league side whose code a new list took is recoded, and Your Team follows that side, even when the new code was another side's old one. On England 2 no two sides read alike: a pair with close colours differs in hoops or shade, and the league tables' chip shows shirt over trim. Where a side's colours could not be sourced they are a free choice: Chinnor, Hartpury's hoops, Cornwall's trim, Doncaster, Nottingham's hoops, Ampthill's shade and hoops, Caldy's hoops, and Egham and Mitcham on Counties. A drill's pitch keeps its sides at fixed ability sums (`DRILL_SUMS`), so the bands move no drill's stars. (Live: `DRILL_SUMS`.)

**The ladder with the bands.** Minis and Juniors read a club's sum on to a lower range (`CAREER_CUT`), keeping its character: Minis 40 to 46, one and two stars; Juniors 46 to 55. Counties are 58 to 64, between Local's top and the top flights' foot. Bars and the new player's 61 are unchanged.

**Each stage is a step up.** You always met your peers, so the ratings rose and the win rate did not. Three things moved, and the Minis none of them:
- Your rivals are above you: a point on you in the Juniors, under the same top (`CAREER_CUT`'s `up`); Surrey at the counties' foot, 58; a first Pro Club signing under its list.
- The rival plays a little harder each stage (`CAREER_PUSH`): a share of the step from Normal's levers to Hard's, added to the level you chose, in a career match only. 0, 0.08, 0.15, 0.25, 0.55. Hard stays Hard, and a Kids match keeps its own terms. The lever is strong: the whole step took the bot from 80% to 30% at Pro Club.
- `careerSign` no longer lets the draw decide how hard Pro Club is (`CAREER_SIGN`): only a side whose rivals average at least the best county's 64, and which is 2.5 to 7 under them. Thirteen sides, from five lists: Sale, Gloucester, Twickenham, Newcastle, Bayonne, Lyon, Perpignan, Parma, Melbourne, Adelaide, Kimberley, Bloemfontein, Mbombela. That leaves out England 2, whose rivals are the counties' level; Dublin (98%, +26), Bordeaux (99%, +32) and the other sides clear of their list. They are still there to meet, and a saved career already at one stays.

`node tools/ladder.mjs` plays whole seasons by bot, at the rating a player arrives with (61, 64, 70, 77, 85). Win rate, male / female, Normal, 600 matches a cell (SEEDs 23 and 29), about 4 points either way. The bot's own "before" is 300 matches a cell at SEED 7 (PR #14's career stages; the merged game keeps main's club seasons, and `tools/ladder.mjs` waits on the career builder):

| Stage | Overall, men, you v rivals | Bot, before | Bot, now | Idle 45%, before | Idle 45%, now | Top two, bot, now | Top two, idle, now |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Minis | 44 v 44 | 79 / 83 | 85 / 86 | 62 / 54 | 57 / 54 | 94 / 97 | 54 / 54 |
| Juniors | 51 v 54 | 88 / 86 | 77 / 77 | 62 / 59 | 52 / 54 | 79 / 87 | 44 / 45 |
| County | 58 v 60 | 91 / 89 | 70 / 69 | 65 / 64 | 43 / 47 | 76 / 65 | 33 / 25 |
| Pro Club | 64 v 69 | 82 / 88 | 66 / 64 | 66 / 63 | 44 / 39 | 65 / 59 | 22 / 18 |
| International | 80 v 80 | 76 / 70 | 60 / 59 | 59 / 56 | 47 / 46 | 53 / 37 | 36 / 33 |

These are the scripted bot's numbers, not a child's, and only on Normal. A weak player's top-two rate at Pro Club is low, so the bar is the way up there; nobody has played a whole career with training since this moved. A match that a bot leaves stuck aiming a goal kick is dropped with its season (about 1 season in 60).

A saved score may be anything to 999 (`ptsOf`): it was 200, and a level 90 side on Easy with long halves passed it, which dropped the whole season on the next load. (Live.)

**League lines.** A club with data carries `league, place, w, d, l, pf, pa` in its list, real figures from last season. They are read from the list and never saved. Melbourne, Adelaide and the nations have none, and a team you made or imported shows none.

**Your Team.** The panel under the home buttons shows the team in `settings.myTeam`, a validated key that reads as Farnham when it names no side (a deleted team, a removed league). Play as opens Quick Match with that team picked, as Quick Match itself now does; Quick Match stays the only gold button. Change Team opens the team screen as a picker, with Create Team and Import Club, and a team made or imported there becomes your team. A new career's club starts on your team when it is in that list.

**Live ratings.** Players' devices never contact a rankings service or any other third party. At boot, on the web, the game reads `ratings.json` from its own site (offline too, when a service worker controls the page, so a device keeps its last good copy and its date line doesn't move back and forth), checks it strictly (exactly the known nations, each a whole overall on the scale, a real date no older than the bundled one, not in the future) and otherwise keeps the bundled table. A good file is used from the next pick on: a saved championship and a season under way keep their teams. A new career season reads the Local list for your club, so an old save's copy doesn't stand above re-rated rivals; a team you made or imported has only its copy. The service worker serves it network first with the cached copy as fallback, in a cache of its own that outlives shell updates, and it is not part of the shell. It keeps a response only if it is shaped like the file, so a host's 200 fallback page or one broken publish can't replace a good copy. The harness has no `location`, so tests never fetch it. (Live: the fetch, the checks and the worker's cache. Not live: applying it, since main's nations are rated from the official tables.)

`tools/ratings/update.mjs` is a developer script that ports the formula: ranking points plus form, where form is how far the last ten results beat what the rankings expected, held to 3 either way. It reads two endpoints of the feed behind the world rankings site (`/rankings/{mru|wru}` and `/match`, pages of 100), writes `ratings.json` at the game root, and refuses to write if a nation is missing, its ranking points are outside 0 to 110 or moved further than the matches played since the last update can move them (6 a match), an overall is out of range, the date goes backwards, or a nation moves more than 2 steps without its points and results explaining it. The last file is the baseline only if it holds a date and a rating for every nation; otherwise it is the bundled table. `--dry-run` writes nothing. **That feed is unofficial and no permission to use it has been seen.** Get permission before relying on it.

To turn it on: `.github/workflows/tryline-ratings.yml` at the repo root is manual only (`workflow_dispatch`), and GitHub lists a manual workflow once the file is on the default branch. After that, Actions, Try Line ratings, Run workflow. It has no schedule on purpose: adding one needs the owner's approval on main. The women's table is bundled and refreshed with the men's, and the women's nations read it. **This path has not run:** nothing happens until someone presses Run, and clubs have no live path at all (`CLUB_RATED` is a table in the source). Until then the screen keeps saying Updated 7 Nov 2026.

### Men's, Women's and Mixed (PR #14)

A team has a side: `g` is 0 men's or boys', 1 women's or girls', `'mixed'`. A team with no `g` is men's and nothing writes a 0, so an old save reads and saves exactly as it did. Men's never plays women's (`sidesMeet`, on the team screen and in `startMatch`). Mixed plays either. (In the merged game `teamSide` reads main's category instead: Women is 1, Minis is mixed, anything else 0; no team carries `g`.)

- **The lever.** `MIXED_THROUGH = 11` in `src/data.js`, the oldest age group that plays mixed. The game follows England: mixed through U11, girls-only from U12. Ireland and Australia run through U12, New Zealand through U13, and World Rugby's law is the end of the season a player turns 12. Wales and Scotland were not confirmed.
- **Bodies.** `lookOf` in `src/looks.js`: a men's squad is exactly what it was; a women's squad is all female bodies and walks the eight hair styles that read from the front as well as the back (`LOOK_FEMALE`: long plait, bunches, high ponytail, long bob, bun, big hair, scrum cap, short), so seven different in a squad and at least three of the long four; a mixed squad is three or four of seven, by a deal of its own, so nothing leans on skin or shirt. The code-drawn player on Top, Two Player and the close-ups has no body difference. (Live, through main's category.)
- **Quick Match and Championship.** Men's | Women's on the team screen, saved in settings, goes for the whole pick. International shows the 15 women's nations at the women's ratings (their own team objects, sharing kits). Club tabs are the same clubs at the same ratings with women's bodies: **no real women's club results have been gathered**. A picked team becomes its own other side; one with none (Georgia, or a men's team you made) is put down and you pick again. Your own teams keep their side and show only where they can play, and the toggle goes with your team when it opens on one. Two Player has no toggle and plays men's ratings. A championship under way keeps its teams.
- **Career.** (In the merged game: New Player's Team, Men | Women, is the body, and the pickers are a second step, Your Look; see Career.) New Player has Player: Male | Female, Skin, Hair Colour, Hair Style and Build, with the real sprite beside them once the art is in and the shirt until then. Player comes first and Start Career sits in a bar that stays on screen while the rest scrolls, so nobody starts as the default without seeing the choice; the look column is wide enough for 44px swatches at 844x390. The look is stored as `career.look` and goes on the squad entry in the match. Minis: every side mixed. Juniors on: every side is your player's. A female player's country list is the 15 women's nations. A career saved before this has no look and stays men's in every season, with its country.
- **Create Team.** Team: Men's | Women's | Mixed, default Men's.
- **Import.** `importSideOf` reads the side from the whole name before it is shortened: U11 and under (the lever), Minis or Mixed is mixed; Girls, Ladies, Women or Womens is women's; everything else is men's, U12 and above included, and U12 and above with Girls is women's. A league side with nothing in its name plays as the club does.
- **The art.** The female bodies differ from the male in shoulder and hip shape only, modest on purpose (`tools/blender/build_players.py`). At game size hair says far more than the body does. The old ponytail and plait hang behind the head, so from the front they look like short hair: they stay in the picker and left the squads, as did the headband, a coloured ring round the head. The four appended styles change the shape from both sides: a long plait gathered across the nape and down the chest, bunches past the ears, a high ponytail standing above the crown, a long bob to the shoulders. They are drawn on the male medium body like all hair, hang off the head bone, and use a `lock` part a step off the hair colour so a tail shows against the head it falls over. `artHairOf` shifts a long style's colour by the smallest step that clears the shirt and the face. Hair is rendered at five facings and mirrored, like the bodies, so a long plait changes shoulder as a player turns through straight on. The code-drawn player on Top, Two Player and the close-ups shows all four as a bun. (Live.)

`node tools/sides.mjs` checks all of this.

## Integration with PR #14 (2026-11-09)

PR #14 (branch `claude/tryline-25d-camera`, 05886e6) was built on 261ac61 and merged here onto main with the cameras (8df969d). The owner's four decisions decided every conflict: main's home, teams, career and store; PR #14's games. This is what came in, how each clash was settled, and what is left for the builders.

**Came in whole.** The behind cameras with Mid the default (`settings.camPick` keeps a Top somebody chose); the Blender players (`src/render-art.js`, `assets/players`, 4.6 MB, precached with the shell so a phone offline still has them and copied into the app with it, through `shellAssets`); the looks and the four long hair styles; `MATCH_PACE` (0.88, 0.75 at Kids) with `renderPaced`; the ball marker and the edge tag; Your Ball, Stop Them and Get the Ball; the career's star and caption (the ring is who you control); the sounds (`src/sound.js`, Sound Off, `sounds.html` as a dev page); the sidestep feint; calmer passing (`PASS_FLIGHT`); a made or imported team's level (`TEAM_LEVELS`, Create Team's level list, Add Your Team's level); `ratings.json`, its checks, the service worker's cache for it and the hand-run workflow; the ten games with Watch How, Tag Chase, Ball Back, the contact group and For Grown-Ups; gender-neutral words on screen; `ptsOf` to 999; only a grown-up leaves the Kids level (until 2026-11-14: the Kids section).

**How each clash was settled.**
- Home: main's (the five headlines, My Team, Locker, Add Your Team, no Two Player). Camera stays a row in Settings and on the pause card, where 8df969d put it, and the pause card says when a close-up holds the old view (`pz-cam-note`); PR #14's icon buttons, its Your Team panel and its lighter home are not in.
- Skills Mini Games (Skill Games since 2026-11-11, a step of the home now: Home): PR #14's ten games under the home's bar, in rows of four with How to Play, Contact Games (U9 and Up) with its coach line, and For Grown-Ups (its panel scrolls in the headline's room, Back to Skills at its foot, Back to Skill Games now). Back to Skills and Next Game on the card; the pause card's way out is Back to Skills (both Back to Skill Games now). `training.js` is PR #14's, with main's Tackling distance (`tackleRunScale`) and Kids Kicking help kept.
- The youngest: PR #14's "a career's Minis" is main's Minis category. `practiceBarred` and `matchMild` read the Kids level or `settings.cat === 'minis'`; the career's Train uses `practiceBarred` too.
- Teams: main's data and ratings (`src/data.js`). `src/ratings.js` keeps PR #14's helpers (`abilitiesFor`, `starsOfOverall`, `TEAM_LEVELS`, `teamBudget`) and the ratings.json machinery; the re-rating of nations is out. (Since the teams builder, `CLUB_RATED` rates the clubs from PR #14's tables, in the real order of the tiers since the owner's call: Teams.) `teamSide` reads main's category (Women is 1, Minis is mixed), so the Blender bodies follow Men | Women | Minis; a team's own `g` still wins.
- Career: main's club seasons. PR #14's stages, `CAREER_PUSH`, `CAREER_SIGN` and the counties are not in. The ten games are on Train, grouped as on Skill Games (Skills Mini Games then; the skills builder, below). Its look builder came in with the career builder (2026-11-09): Your Look, New Player's second step, with Male | Female as main's Men | Women, so a career PR #14's build saved as Female (look.g 1, no cat) loads as Women, a season it had under way kept with its sides made women's.
- Store, Locker, cups, traits, Pro Mode, dilemmas, Super Fan: main's, untouched.
- `src/persistence.js`: main's save, with `drillSeen`, `camPick` and `finished` added; `saveWith` writes main's whole save.

**Re-pinned, with the proof.** PR #14's calmer passing moves every seeded match. With `PASS_FLIGHT='{"match":1,"kids":1,"grace":[0,0,0],"graceKids":0}'` this build gives every old pin exactly: `tools/career.mjs`, `career-pro.mjs` (all three), `career-life.mjs` (all three), `cups.mjs`, `home.mjs`, `traits.mjs`, and `locker.mjs` once its drill's own pace and sides are set back too (`DRILL_PACE.live` 1, and Farnham v Haslemere at their list ratings in place of `DRILL_SUMS`). `tools/sides.mjs`'s men's squad hash moved only by the new `g:0` field on each look: with it left out, this build and 8df969d both give w2eoig. Behaviour, not numbers: Driving is a contact game the Kids level never reaches (`together.mjs`, `kids.mjs`), the Kicking cue reads Aim, the Driving game has its own hint card, the drills' markup and the home's are the ten games', a saved score may be up to 999 (`cups.mjs`), Easy from Kids asked a grown-up (`home.mjs`; since 2026-11-14 it asks only a Mini, by Leave Minis?: the Kids section), the career star is drawn with no ring (`career.mjs`), and the career-season bot trains only a game the player can see (no Power game at Kids).

**Re-pinned by the teams builder, with the proof.** PR #14's club table re-rates Local (Haslemere 64, was 67; Aldershot 64, was 72), and England 2 and Counties enlarge `ALL_TEAMS`, which the menu demo draws from. `CLUB_RATED=off` (the harness rates no club from its table) gives every old pin back exactly: `tools/home.mjs`, `career.mjs`, `career-pro.mjs` (all three), `cups.mjs` and `locker.mjs`; `career-life.mjs` with `NEW_LISTS=off` as well (its demo). `tools/traits.mjs`'s clubs with a 5 gain Ironsides (72, its Power to 5). `tools/teams.mjs` re-pins its Local and table lines (each with a note) and spawns the `CLUB_RATED=off` run itself.

**Re-pinned for the real order, with the proof** (2026-11-09, the owner's "Pro leagues on top, then England 2, then Counties and Local clubs by their tables (Farnham about 61 to 64)"). Farnham is 61 (was 75), Haslemere and Aldershot 46 (were 64), England 2 64 and 61, Scotland 61 and 58, so every seeded match with a Local side moved. `CLUB_RATED=band` (the harness puts back the table as the teams builder left it, main's band) gives every old pin back exactly: `tools/career.mjs`, `career-pro.mjs` (all three), `career-life.mjs` (all three), `cups.mjs`, `home.mjs`, `locker.mjs` and `traits.mjs` (Ironsides, 55 now, has no 5); AI v AI, the demo's nations and the drills did not move. `career-life.mjs` has a second proof: its new career match pin is its old Minis pin, since Farnham and Quins at 61 are their band's 43433 one off every ability. `tools/teams.mjs` re-pins its ladder lines with notes and spawns the `CLUB_RATED=band` run itself; `ratings.mjs`, `stamina.mjs` and `importer.mjs` re-pin the levels (Regional 1 is 61 and 3.5 stars, European Champions read as National Champions). `locker.mjs`'s feat search plays Farnham v Wimbledon (61 v 58) where it played Aldershot, too far under Farnham now for a match level at the hooter (no Golden Try in 60 seeds). The Kids calibration's own sides, the six nations at the ratings it was measured with, did not move: `node tools/kidbots.mjs` gives the same results byte for byte with `CLUB_RATED=band` (Kids, Calibration).

**Pending checks.** `tools/ratings.mjs`, `yourteam.mjs` and `sides.mjs` record the sections that test what is still to come as pending and name them on their last line; a builder that brings one in takes its `pending(` off. `tools/ladder.mjs` (PR #14's stage ladder, not in the gate) does not run against club seasons.

**The skills builder (wt/pr14-skills).** Train takes the Skill Games' order, pictures and groups (Skills Mini Games then), and fits both phone sizes with ten (it scrolled at 486px tall once the ten came in). Star Pupil counts the ten, its Gold every game the player can see (Locker). The checks: `tools/drills.mjs` (the ten as one set, Watch How on every card, Next Game round all ten, each game's skill), `tools/career.mjs` (a real session through each game, the youngest's seven, the dilemmas alongside, and Train in Chromium), `tools/locker.mjs` (Star Pupil at every level) and `tools/home.mjs` (Skill Games for Men, Kids and Minis in Chromium).

**The Settings fit (wt/settingsfit).** 8df969d's Settings panel overflowed 844x390 and 667x375 with the Camera row (four rows, the last under the bar), so the Settings rows of `tools/home.mjs` (overlap, Down to the bar, the ring, 320px heights) failed. It is three rows now (Home): Difficulty, Sound | Match Help (| Grown-Ups), Half Length | Camera, on six columns so the halves and the thirds share their lines, and Grown-Ups follows Match Help in the markup, so Tab reaches it in the order it is seen. `tools/home.mjs`, `store.mjs`, `camera.mjs` and `contact.mjs` re-pin the markup and the grid, each with a note; no check was loosened. `tools/home.mjs` also walks the ring row by row on Settings at all four sizes: Down from every control lands on the row under it, never two rows down (a label beside Difficulty's control at 320px tall once skipped a row).

**To do, for the builders** (do not build these in the merge):
- Teams, **done by the teams builder (2026-11-09)**: England 2 under National and Counties under Local; PR #14's club tables rating and ordering the clubs inside main's band, nations above every club, Bordeaux 70; the star display beside every overall badge (`ratedStars`); the league lines. **Done with the real order (2026-11-09)**: `TEAM_LEVELS` on the clubs' ladder, each level the best built-in side of its league, and an import with nothing known at Regional 1, level with Farnham (Teams, Levels). **Still to do**: wire `ratings.json` into `natList` or regenerate it from main's official tables (it is PR #14's 22 nations, CDA for Canada where main has CDN); say whether a made or imported team carries a category (PR #14's Create Team side and `importSideOf` are not in); and take `pending(` off in `tools/ratings.mjs` and `tools/sides.mjs` as each comes in (their club sections are PR #14's own design and stay pending: `tools/teams.mjs` section 12 pins main's).
- My Team, **done by the teams builder**: the club's stars and last season (league, place, won and lost, scored and conceded) on the home, under Play, and the stars on My Team's screen. `tools/yourteam.mjs` stays pending: it is PR #14's panel, Play as and Change Team, none of which main has.
- Career: done (2026-11-09): the New Player look builder, Your Look, with its Male | Female as main's Men | Women, one control; the career player drawn with it in the behind views and the art; PRIVACY.md's line for the look; the behind-view overlays for main-only features (Behind views, Main's marks); Star Pupil over the ten games (the skills builder). Still to do: the youngest have no Power game now (Tackling and Driving are contact); `tools/ladder.mjs` against club seasons.
- Also: the menu demo is framed for PR #14's home (`BV_DEMO_AT`), so check it behind main's; the Skill Games wording needs a qualified coach and a legal review before a store release (store-listing/LAUNCH_CHECKLIST.md, section 6).

## Languages

The game is in English, French, Spanish, Italian and Japanese. The player picks a **union**, not a language: Settings' **Union** (the country's shirt and its own name) opens Your Union, seventeen of them, six to a row: England, Scotland, Wales, Ireland, France, Italia, España, Argentina, 日本, New Zealand, Australia, South Africa, Fiji, Tonga, Samoa, Canada and the USA (Tonga and Samoa from build 12, in English, the wind in km/h; en-TO is Tonga and en-WS Samoa). On a phone held sideways the card is three rows of 44px shirts under a smaller heading, so it fits 568x320 with no scroll; at 568 wide the names are 12px, so New Zealand and South Africa stay whole. The union sets three things: the language (Argentina and España play in Spanish, the English-speaking unions in English), the wind in miles an hour (England, Scotland, Wales and the USA) or km/h, and the advice in For Grown-Ups (below). With no choice the game follows the device: the first of the phone's languages the game has, and its region's union where that union speaks it (es-AR is Argentina, en-IE Ireland, en-US the USA), else that language's home union. The device's own union chosen there is kept as no choice, so the game goes on following the device. The page loads again for a new union. Badges are the game's own national shirts, never a union's crest.

**Each union's For Grown-Ups** (`src/union-advice.js`): when contact starts in that union's rugby, the heading over the contact Skill Games, and what to do after a knock to the head (the union's rest and return, and its own helpline), each in the union's language and from that union's published guidance. The game's own levels are the same for every union. Tonga's and Samoa's are short, because their unions publish little: Tonga Rugby offers tag for beginners but has not yet published age grades, and Samoa's union offers QuickRip with no age given, so both say to follow the club's and union's rules for tackling, Driving and Ball Back (Contact Games (Club Rules)); for a knock, World Rugby's 21 days and phased return, with 933 (Tonga) or 911 (Samoa) in an emergency. Sources and reviewers' notes are in `docs/union-advice.json`.

**Career follows the union** (the owner, 2026-12-18): a new career starts at a club of the union's country, where the game has that country's clubs (Change Club shows only those, and a team you made or imported); transfer offers come from anywhere after. The first call-up is the union's own side where it is one of the career's twelve, or on Men Tonga or Samoa, with no pick; else (Spain, the men's Canada and USA, the women's Argentina, Japan, Tonga and Samoa) the player picks from the twelve, as before. A pick by residence is always of the twelve, never Tonga or Samoa. Tonga's or Samoa's window is its Pacific six, and its World Cup has it in the twelfth place; neither is a home nation, so neither tours. `tools/career.mjs` section 15c checks it. The union is kept on the career as it starts (`career.union`), so changing it in Settings never moves a career already under way; a career from before unions has none and picks. `tools/career.mjs` section 15b checks it; the rest of the Career tools run with the union's rules off (`CAREER_UNION.on`), as the career was.

How it works (`src/lang.js`):

- An English phrase is its own key, and `src/lang-fr.js`, `lang-es.js`, `lang-it.js` and `lang-ja.js` give its line. `T_('Half Time')` is called where the words are drawn, never as the game loads. In English it hands back the very text it was given, so the English game is the one it was: `tools/lang-screens.mjs` compares every screen of the two in a real browser.
- A word with two meanings carries a note after `##` that is never shown (`T_('Back##position')`). Counts take a phrase for one and one for many (`TN_`). Phrases kept in data are marked `K_`.
- The data, the saves, the codes and every comparison stay English. A nation's name is shown in the language (`sideName`); a club keeps its name, and nothing someone has typed is ever looked up.
- A phrase with no line shows in English, never a gap.
- The press (`src/press-local.js`, `src/scrapbook.js`, `careerPress`) reads in the game's language (the owner, build 12). A cutting is kept as what it says: each line its English phrase and the values that fill it (`cutting.say`), said in the language only as it is shown, so a new language changes every cutting, the saved ones too; the save keeps the same lines in English beside them. The made-up names (The Touchline Gazette, Touchline TV, Touchline Desk) stay as they are; County Rugby is a description, so it is translated. The local paper's own edition, in the language of the side it covers, and its language button are gone: a side the local paper covers still gets the local paper's lines, in the game's language like the rest. A cutting kept before build 12 shows its English, or its local edition where that is in the game's language.
- Words too long for their place, in another language only, are set a pixel smaller at a time until they fit, to a floor (`langFit`, and `langWatch` for every screen, again when the screen turns or its room changes). Wind is in km/h outside English. The Try Line wordmark is never translated (`translate="no"`).
- The sounds are the ball, the hits and the crowd. The recorded commentary clips are English and play only in English. In another language the commentary is spoken by a voice on the device in that language where it has one, and otherwise shows as captions only, so nothing needs recording.
- The App Store page in each language is drafted in `store-listing/STORE_LANGUAGES.md`, not uploaded.

`node tools/lang.mjs` (in the default gate) finds every phrase in the source and the page and checks that each language has exactly those, with the same `{0}` places and nothing a screen cannot show, and no professional club or league in any of them. It also plays one match in every language and checks it is the same match as in English, draw for draw, and checks the choice: the device's languages and region, the save, the card, each union's language and wind. `node tools/lang-screens.mjs` (needs Playwright) walks all 96 scenes (build 11's matchday intro, replays, booth captions, half-time review and scrapbook among them) at three iPhone sizes in each language and reports words that are cut, spill or overlap where English does not, words that never went through translation (`--lang xx`, a test language that brackets every translated phrase), and with `--dump` and `--compare` any change to the English game.

## Install and offline play

The game includes a web app manifest, app icons and a scoped service worker. On a supported HTTPS browser, visit online and wait for **Offline Ready** before relying on cached play. The home offers **Install Game**, under the wordmark, when the browser provides an install prompt. Installation does not move your browser save between browsers or devices.

The worker caches only this game's local shell and checks downloaded file hashes against the generated version. The shell includes the game's own typefaces (`fonts/`, under the Open Font License), so offline play keeps the look and no page calls Google Fonts. It does not cache other games, arbitrary requests or browser saves. Cache storage must remain available; verified files can refill missing entries when online. A mismatched or incomplete new deployment leaves the working version in place. An update downloads only what changed: a file whose hash is the one the phone already holds is checked and copied from the last version's cache (`heldResponse`, `src/service-worker.js`), so a change of code is `game.js`, the page and its styles, never the pictures and sounds again. While a version comes in the home says **Updating** (`offlineApp.loading`).

Updates go in by themselves, on the home menu only (the owner, 2026-11-09: "make updates apply automatically on the home menu"; a reload had still shown the old version, as a new one waited for a tap on Update Game). When a new version has downloaded and is waiting, the home applies it once all of these hold, and otherwise it waits and looks again:

- **The home is showing.** A match, a drill, a championship or career screen, the team picker or any other screen holds it until the home is back. `offlineScreen` hears every screen change; `playing()` and a drill under way hold it too.
- **The home has been quiet for 1.5 s** (`OFFLINE.idle`): no tap, pointer movement, touch, key, scroll or controller input, and 1.5 s since the home showed or the game came back to the front. Never in the middle of a tap: a press still down holds it however still it is held (a mouse button, a finger, a key, a controller button or its stick off centre), and the 1.5 s counts from the release. `offlineEvent` keeps what is down (pointers by id, keys by code, the browser's count of fingers), and `pollPads` reports a controller on every poll while a button is held. A release that never arrives can't hold an update back for good: a mouse moving with no button down, a touch count of 0, a new first finger, Command let go (macOS sends no keyup for keys pressed with it), the window losing the focus or the game going to the back each clear what was held.
- **Nothing is open over it:** no card (`.modal`: the grown-up check, the store and its Grown-Ups, the Supporters' Wall, Add Your Team and its confirm), not the For Grown-Ups panel, not the browser's install prompt, and no text field taking typing.
- **This is the game's only window.** The new worker serves only its own generation's files, so a second tab in a match must never have its files switched under it. The worker counts the windows that have the game open (`clients.matchAll`, the game's page only: a Privacy or Support tab does not count) and takes over only for one; told no, the home asks again 5 s later. With two games open neither switches; close one and the other updates from its quiet home.

The home asks in two steps, so that what switches is a home that was quiet a moment ago. An idle worker is stopped and has to start first: asked in one step, the switch landed up to 400 ms after the ask in Chromium, and a tap in that gap left the page on the team picker under the new generation. Now `GAME_WINDOWS` wakes the waiting worker and counts the windows, switching nothing; the home then checks again that it is quiet, with nothing over it, and only then sends `SKIP_WAITING` with `alone` to the worker now awake, which counts again (a window may have opened) and takes over. What is left is one message to a running worker, 3 to 6 ms in Chromium. A tap inside that still leaves the home under the new generation: that page shows nothing and reloads from its next quiet home, as for a switch another window made. Every later worker has to keep answering both messages, since pages already open send them.

Then **Updating** shows where Update Game was, the worker takes over and the game reloads on the new version. If the switch never comes (a newer version replaced the one asked for), Updating goes after 4 s and the home asks again. Settings, championships and careers are saved as they change, so the home has nothing unsaved and a reload keeps them. A page under a newer worker that it did not ask for (an older page's Update Game in another tab, or this page's own switch landing after Play) reloads only from its own quiet home, never mid-match. A game left open (a home-screen app back from the background) checks for a new version from the home at most once an hour. The first update to this version still waits for a tap on the old Update Game, or for the game to be closed, since the old page is what is running. Old generations' caches go at the switch, kept only while a second game window is still open. Install Game takes touch, the keyboard and a controller; Updating is a status, never a button.

Use HTTPS to test real service-worker installation. The HTTP development preview remains playable but cannot demonstrate a secure-browser install. The focused offline suites exercise worker and browser events in controlled runtimes; physical-device installation and airplane-mode play still need a device check.

## Store listing

`store-listing/` holds what the App Store (at launch, as Tryline Rugby Sevens, sold by Sign Check Ltd) and Google Play (phase 2) need that is not code: the owner's launch checklist, the App Store Connect and Play Console answers (Sports category, 4+, Data Not Collected, the Families policy, Data Safety, IARC), draft listing copy, the Super Fan club partnership outline, and the screenshots at the stores' sizes. Start with [store-listing/README.md](store-listing/README.md). The owner chose the Sports category, not Apple's Kids category (2026-11-08); the kids-safe behaviour above stays.

The stores link three pages beside the game, served by GitHub Pages and styled by `pages.css`: `privacy.html` (made from [PRIVACY.md](PRIVACY.md) by `node tools/listing.mjs --write`), `support.html` (Restore Purchases, the unlocks, answers for parents) and `superfan.html` (Super Fan, each partner club with its share once the club has agreed in writing, and the Supporters' Wall, empty until the owner adds the names he has checked). They load nothing from another site and carry no script.

`node tools/listing.mjs` checks the pack: every file there, the pages linking each other, no em dashes, the copy inside each store's limits and free of the banned words, Apple's copy naming no audience by age (guideline 2.3.8), every share stated as a share of what we receive, privacy.html matching PRIVACY.md, PRIVACY.md's fonts line matching index.html, superfan.html naming only the `FAN_CLUBS` marked `agreed:true`, with their shares, `storeShareLine` in the game using superfan.html's words, the owner's wording of 2026-11-09 (the subtitle and the Full Game's descriptions) and every copy that repeats it in step, the Supporters' Wall on superfan.html (its steps, a list only for an agreed club), in PRIVACY.md and the launch checklist (a name taken off the page stays in the public repository's history, said plainly), a crest only with the club's written permission, and every screenshot at its exact size. `node tools/listing-shots.mjs` re-shoots the screenshots with Playwright; they need doing again once the new graphics land.

## The App

`app/` at the repository root wraps the game for the App Store (Google Play in phase 2) with Capacitor; `app/README.md`
has the steps on a Mac. The app carries the same files the site serves, and its native projects are landscape either
way up. What it does differently is in `src/native.js`, and none of it runs in a browser (`nativeOn()` is false there):
no service worker, no Install Game or Updating, no status bar, haptics through the phone's
own engine, `results.json` asked of the game's own site by its address with its last good copy kept on the phone (`tryline.results`), the save copied into the app's own storage and put back if the web view loses it, and Android's Back as the
game's own. `node tools/native.mjs` checks it under a stand-in Capacitor, the web build unchanged, the typefaces and the
app's scripts.

## Real results: the weekly job

`trylinerugby/results.json`, served beside `ratings.json`, holds each side's latest real result: its first XV's last league or cup match (a Test for a nation), its league place this season, and its Form boost. A scheduled GitHub job rebuilds it every week, opens a pull request, checks it and merges it, which publishes the week. Every player sees the same file, and players' devices never contact Pitchero, Wikipedia or World Rugby. The file's contract is `docs/results-schema.md`; how the game uses it is the game's own section.

**Permission.** The owner switched this on on 15 Nov 2026 knowing the terms. **Pitchero's terms of service (clauses 20.1 and 23.1) forbid copying or reusing its content without Pitchero's written permission, and none has been sought or given**; the league tables and results on it are the RFU's league data. **World Rugby's terms (Own Non-Commercial Use) forbid spidering, storing or publishing its data, statistics or live scoring without permission, and none has been given**; the feed is the same unofficial one the ratings feed uses (Ratings and Your Team). Wikipedia's text is CC BY-SA, so the game's credits should name it; scores themselves are facts. If any of them asks, switch the schedule off (delete the two `cron` lines) and the file simply stops changing: every boost runs out on its own date within a week.

**When.** `.github/workflows/tryline-results.yml` runs on Sunday at 22:17 UTC (Saturday's results and most of Sunday's are in) and Monday at 08:43 UTC (late results, corrections, Monday's world rankings, and the backstop for a missed Sunday), and by hand from the Actions tab. GitHub's cron is UTC: 22:17 is 22:17 in winter and 23:17 in summer. It never pushes to `main`. When `results.json` changed it commits it, with `tools/results/last-tables.json`, to a branch `results/<the week's Monday>` and opens a pull request to `main` titled "Try Line results: week of <date>", or updates the one the Sunday run opened, and closes any earlier week's results pull request still open, so an older week is never merged over a newer one. Then its `publish` job puts the file on `main` as it would be, runs the checks that read it (`results`, `results-run`, `results-game`, `home`, `local`, `picker`, `profile`, `offline-core`), merges the pull request at the commit it checked, has the page built and sees the week on it (the owner, 27 Dec 2026: "Results go live alone"; until then each was merged by hand). A failed check, or any file in it but the results' two, leaves the pull request open, the page as it was and the run red. Delete the `publish` job to go back to merging by hand. Every run's summary, a refused one with its reasons, is on the run's page in the Actions tab. Two settings matter:
- **"Allow GitHub Actions to create and approve pull requests"** (Settings, Actions, General, Workflow permissions) must be on, or the pull request step fails. It is off by default.
- A schedule runs only from the default branch, so nothing runs until the workflow is on `main`, and GitHub stops the schedules of a public repository after 60 days with no activity.
- A pull request left open by a failed check is for the owner to merge or close before the next Sunday. The job starts from `main`, so the tables on `main` are its baseline, or from this week's own pull request where an earlier run left a newer file on it (26 Dec 2026: Monday's run, with a league in trouble, would have put the week before's results back over Sunday's). `last-tables.json` keeps each league's last table and the one that run read against, and a run reads against the newest taken on or before the Friday before its weekend's round, so a Monday run after Sunday's pull request was merged still reads against last week's table. Two weeks unmerged and a club without a page of its own played twice since: its result is read only from an opponent's page in the league's latest round (else the run keeps last week's, with this week's place); games played may then rise by one more a week before the run refuses.

**Where each result comes from.** `docs/results-clubs.json` says where each club plays this season (`tools/results/discover.mjs` writes it).
- Premiership, Championship, National League 1 and the three National League 2 leagues (79 clubs): the Wikipedia season pages, `/wiki/` only. Each match there carries its bonus points, so the table is built from the results (Wikipedia's own table lags a week or two), and the places before a match are exact. A page that lists only some rounds (the Championship's, National League 2 East's) gives its own table as of the date under it ("Updated to match(es) played on 8 November 2026"), plus the results it lists after that date; the places before a later match are that table plus the results before it. A name in a page's matches that its table writes another way is the table's one team of the same words (`tableName`: Nottingham Rugby is Nottingham, Ding's Crusaders is Dings Crusaders); one its table does not hold in any spelling holds that league until `tools/results/aliases.json` explains it ("Cadly" is Caldy).
- Regional 1, Regional 2 and Counties 1, and wherever a club has moved this season: Pitchero. One 1st XV league-table page gives the whole RFU table. The 1st XV fixtures pages of the clubs with a Pitchero site give their own results, cup matches and next fixtures. A page that lists nothing this season (13 clubs' pages stopped between 2018 and 2025), or has nothing since last week while the club's table line has a game more, is read as no page. A club without a site gets its result from an opponent's page when its table line agrees, or from the change in its table line since last week: one more game, the points for and against give the score, home or away points give the venue, and the one club whose line mirrors it is the opponent. When none of that is certain the club keeps last week's result. The places before the match are last week's table, when both clubs have played exactly one game since.
- Nations: World Rugby's match and rankings feed, the men's and women's twelve the game holds, the rankings in force at kick-off for "higher placed". The feed gives only the current rankings and the ones before them, so a Test more than a week before the latest release has no rankings: the women's Tests, all earlier than that this autumn, never count as "higher placed" until a weekly rankings snapshot is kept (Canada's 31-22 win over top-ranked England on 24 Oct got +1, not +1.5). A venue the feed names "United States" is the USA's home.

**The boost (the owner's, 15 Nov 2026).** A win +1; a win by 15 or more, or over a side placed higher before the match, +1.5 (both together still +1.5; first set at +2, softened the same day); a loss -1; a draw 0. Nobody counts as higher placed in the first two rounds. A walkover, a conceded or void match gives nothing; a postponed or cancelled fixture is neither a result nor a next fixture. The boost runs from the day after the match to the day before the side's next fixture, 7 days at most; with no next fixture known, 6 days, so it never runs into a match day nobody listed. Dates are UK dates.

**What holds a league (26 Dec 2026).** One league in trouble keeps last week's entries, where they still pass the validator, and the rest go ahead (`holdLeague`; the run's summary says HELD, which and why): a page that does not answer, a name its table does not hold, Essex's bulletin unread, an entry the validator turns down, or its games played gone backwards for more than one club or jumped by more than 3 (one more for each further week the baseline has stood). Until then any one of these refused the whole week, and two names written another way kept every club's results back from 8 to 26 December. Every league line says the day it is right as of (`read`: the day a Pitchero table was read, the last result on a Wikipedia page, Essex's bulletin's own date), and the game drops it by itself once that is old, so a held league goes quiet, never wrong. A club its table no longer lists, or whose latest score two pages disagree on, keeps last week's result, and only that club. The nations are held the same way when their feed is down. A club withdrawing mid-season has its results struck off, so every club in its league goes back a game: name the league in `tools/results/overrides.json` (`{ "shrink": ["Counties 1 Kent"] }`) for that week.

**What stops a week.** The job writes nothing, and the run goes red, when any entry fails the validator (`tools/results/lib.mjs`: unknown ids, a boost that does not match the score, a window past 7 days, HTML or an over-long name, a date after the run, a club's result more than 60 days old, a friendly), the file would be over 300 KB, fewer sides have an entry than 90% of last week's (an entry that aged past 60 days is not counted as lost), more than 8 of the 51 leagues are held (`HELD_MOST`: a host given up after 3 different pages failed in a row, or the 45-minute deadline, comes to this), a league is in trouble with no last file to hold it from, or the last file is newer than this run. A last file with an entry that no longer passes loses that entry alone (`sift`). No file is the safe state: every boost runs out on its own date.

**Politeness.** `tools/results/fetch.mjs` is the job's one way to the network: User-Agent `TryLineRugby` and nothing that names anyone, no cookies, no logins; each host's `robots.txt` read every run and honoured (Pitchero's Crawl-delay 5, Wikipedia `/wiki/` only); one request at a time with 5.5 seconds or more between two to one host; at most 2 retries a page, 15 and 45 seconds apart; a host given up for the run once 3 different pages fail in a row (a page counts once, after its retries, so one broken club page costs only that club), at most 3 redirects a page, and nothing fetched after 45 minutes, so a blocked host refuses the week with its summary rather than running into the job's timeout; every page cached for the run. A week reads about 200 pages (6 from Wikipedia, about 180 from Pitchero, about a dozen from the feed): about 20 minutes. The job's timeout is 60.

**By hand**, from `trylinerugby/`:
```sh
node tools/results/update.mjs --dry-run      # fetch, check, print the summary, write nothing
node tools/results/update.mjs                # the same, then write results.json and tools/results/last-tables.json
node tools/results/discover.mjs --fetch 40   # re-place the clubs (a new season, a club that moved); writes docs/results-clubs.json
node tools/results.mjs                       # the checks, offline, against saved pages in tools/fixtures/results/
```
`--cache DIR` keeps the pages (default `tools/results/.cache`, not committed), `--now ISO` re-runs a week from the cache, and `--offline` reads the cache at any age and fetches nothing.

**The first run (15 Nov 2026).** The mapping placed 460 of the 482 clubs in their 2026-27 leagues (51 leagues: 6 from Wikipedia, 45 Pitchero tables; 136 clubs with a Pitchero site tied to them; Nottingham Uni as "University of Nottingham XV" in Regional 2 Midlands North, by `aliases.json`). The 22 not placed: Pirates Amateurs, Penryn, Ambleside, Windermere, Millom, Plymstock Oaks, Swindon, Ely, Ipswich YM, Upminster, Cranbrook, Charlton Park, Aspull, Ashby, Kidderminster, Telford Hornets, Kesteven, Notts Moderns, Bridgwater, Beverley, Acklam and Leodiensian, mostly relegated into a Counties 2 league no page read so far shows; they get no entry until `aliases.json` gives a lead (`sites`) and `discover.mjs` runs. The run read 210 pages in 22 minutes. Its baseline, the tables before the 14 Nov round, was the research run's cache of 14 Nov (fetched 11:09 to 13:17 UTC, before kick-off), given with `--baseline`; from the next week `last-tables.json` on `main` is the baseline. The review of that file found 12 clubs carrying results years old from pages their clubs had left behind, and the Championship's and National League 2 East's lines a round behind, so the same pages were read again from the cache (`--offline --now 2026-11-15T12:42:50Z`) with the fixes: 366 clubs with a result and a place (79 from Wikipedia, 287 from Pitchero) and all 24 nations. Sudbury, Whitehaven, Egremont and Spalding now carry their 14 Nov losses, Weston-super-Mare its 51-43 win at Topsham, and Hartpury and Westcombe Park their wins over sides placed higher (+1.5). The northern leagues had a weekend off, so a club there without a Pitchero site of its own and no opponent's page showing its last game has no entry this week. Farnham's line is the real one: won 38-34 away at Old Alleynians on 14 Nov, 5th with 16 points, +1 (6th beat 8th, by 4) from 15 to 20 Nov.

**Not covered.** A walkover's look on Pitchero has not been seen, so only a status that says so (walkover, conceded, awarded, void) is read as one; an awarded score with no status reads as a played match. A cup match is read only from the club's own page. A club with no Pitchero site whose round was postponed keeps last week's result. A new season needs `discover.mjs` run again in August, after the RFU's tables go up; last season's tables in `last-tables.json` are never a baseline for the new one (a snapshot from another season, or of another table id, is ignored), so the first weeks have no places before a match until a run has kept a table.

## Development source and checks

Edit `src/*.js`, then run these commands from `trylinerugby/`:

```sh
node tools/build.mjs
node tools/build.mjs --check
node tools/check.mjs
```

The build has no dependencies. It follows `src/manifest.json` and writes `game.js` and versioned `sw.js`; commit the edited sources, shell assets and both generated scripts. `--check` rejects syntax errors or stale generated game/service-worker scripts without rewriting them. Both stop at a stylesheet with a bracket left open, naming the line: a browser says nothing about one, and every rule after it is lost. Direct gameplay checks also reject a stale current bundle. `GAME=/absolute/path/to/index.html` still reads a separate old snapshot for comparisons.

**On a pull request GitHub runs all of it, side by side** (`.github/workflows/`): `tryline-ios.yml` the default gate without a browser in four parts (`tools/check.mjs --part=1/4`), the iPhone archive and the store's screenshots; `tryline-browser.yml` the suites again with their browser parts, dealt out to a dozen machines; `tryline-taps.yml` the double-tap walk in eight parts. On one machine the last two take well over an hour. A suite that finds no browser there fails, where here it passes on what is left.

**English first (the owner, 25 Dec 2026).** "For game development focus on English. We can run heavy rebuild for other languages once the game is fully ready as it's slowing progress." So the checks draw the game in English alone (`tools/langs.mjs`), and a new phrase may wait for its French, Spanish, Italian and Japanese lines: it shows in English there, and `node tools/lang.mjs --missing` lists it. `ALL_LANGS=1` before any suite puts all five back. Before a release: write the missing lines, then run `tryline-browser.yml` by hand (Actions, Tryline browser checks, Run workflow), which checks the suites and walks every screen in all five.

The source files are **shared-closure sections, not independent ES modules**. Each is valid JavaScript with complete declarations and functions; the build places them in their existing order inside one private function. Cross-file names, initialisation order and execution remain shared. Moving declarations or adding top-level side effects requires care. This stage creates clear editing boundaries while retaining the existing engine and test interfaces.

| Source | Responsibility |
|---|---|
| `src/data.js`, `src/persistence.js` | Teams, tuning, settings and browser saves |
| `src/names.js` | Name Your Squad's names (`squadClean`, `squadName`) and the name check on what is typed (`nameOk`) |
| `src/clubs-local.js` | The county clubs (LOCAL, 1.7): one function, `localCounties()`, written by `node tools/clubs-local.mjs` from `docs/clubs-local.json`, never by hand. After `data.js` in the manifest (which holds `'use strict'`); a hoisted declaration, so `data.js` calls it |
| `src/competitions.js` | Where a Local club sits in the English game: its level, its county and the county cup it plays |
| `src/ratings.js` | The ratings tables, abilities from a rating, `ratings.json` |
| `src/results.js` | Real results: `results.json` read and checked, the UK date, this week's Form and the boosted copy a match plays (`RESULTS`, `realSide`) |
| `src/match.js`, `src/ball.js` | Match state, restarts, possession and ball flight |
| `src/passing.js`, `src/contact.js`, `src/movement.js` | Passing, tackling, sprint, team movement and match update |
| `src/goal-kicks.js`, `src/set-pieces.js`, `src/duels.js` | Goal logic, scrums, lineouts and duel rules |
| `src/maul.js`, `src/render-maul.js` | The maul: the call, the close-up's drive, the maul driven in the world with nobody in it, and its close-up's drawing |
| `src/knock.js` | The knock-on levers (`KNOCK`, read through `knockLv`): the unforced base, the interception's term, the Big Hit's spill yours only, the Knock-On tag |
| `src/calls.js` | The possession calls and the interception rules (`CALLS`, read through `callsLv`): the call over the new carrier, its flash, sound and beat, On Fire after its moment's banner, the Line Break held after a turnover, nobody intercepting out of the passer's hands, nobody down, retiring or offside playing the ball |
| `src/play-tactics.js` | The coach's tactics in a match you play: how your own men line up and run for each, and the other team's weak side |
| `src/skip-time.js` | Skip to Full Time on the pause card: where it is offered, the close-up settled, the rest of the match played out in slices, and what is kept from your own part of it |
| `src/chase.js` | The kick chase (`CHASE`, read through `chaseLv`): an open-play kick's onside chasers quicker for 1.5s, the catching side reacting at once (pace alone, the owner's choice; its late start kept, idle at react 0) |
| `src/championship.js` | Fixtures, results, standings and title race |
| `src/cups.js`, `src/ui-cups.js` | Silverware: the European Cup, World Cup, Home Nations Tour and Triple Crown, their screens and the Trophy Cabinet's kinds |
| `src/render-*.js` | Pitch, players, close-up scenes and match drawing; `render-behind.js` is the optional behind views |
| `src/match-3d.js` | The match's players in 3D: which pose, the cells they are drawn in, laying them down |
| `src/people-3d.js` | The 3D replay's new people: the file they come in, their skeleton, stride and big moves, and their drawing (`tools/people` makes the file) |
| `src/replay-3d-men.js`, `src/replay-3d.js` | The 3D replay: the men as numbers, then the clip's clock, its camera and the WebGL 2 drawing (the 2D replay is `src/try-replay.js`) |
| `src/look-3d.js` | How the 3D pictures are finished: cloth, skin, grass, wet turf, contact shadows, spray, beams and the grade, each with a switch |
| `src/scenes-3d.js` | The duels in 3D, and the jackal at a stolen ruck (the 2D duels are `src/render-duels.js`) |
| `src/ground-3d.js` | The club's ground in 3D on Your Ground (the flat picture is `src/club-ground-art.js`) |
| `src/looks.js` | Player height, build, skin, hair and head style for the behind views |
| `src/sound.js` | Every sound: the recordings' table and loader, the recipes that stand in for them, the bus and the node cap; the crowd bed and its excitement (`crowdTarget`, `crowdStep`); waking on a phone; rumble. Also loaded as it is by `sounds.html` |
| `src/input-touch.js`, `src/input-devices.js` | Input slots, touch, keyboard, controllers and navigation |
| `src/ui-match.js`, `src/ui-help.js`, `src/ui-menus.js` | HUD, hints, tutorial, pause, the team screen (side by side, its ladder and its input) and menus |
| `src/practice.js` | Isolated drills and practice feedback |
| `src/profile.js` | The profile: the first launch's setup, My Profile, the save field's checks, your player in the box and in matches |
| `src/native.js` | The Try Line app (Capacitor): `nativeOn()`, haptics, the save's copy, bars, the `.web-only` swap and Back |
| `src/offline-client.js` | Optional browser installation, offline status and updates that go in by themselves on a quiet home menu |
| `src/service-worker.js` | Separate worker template; cached shell and integrity checks (outside the game bundle) |
| `src/boot.js` | Frame loop, diagnostic API and startup |

The browser still loads only `game.js`; `src/` and the Node tools are development inputs (the one exception is `sounds.html`, a test page outside the game, which loads `src/sound.js`). See [tools/CHECKS.md](tools/CHECKS.md) for the quick gate, full gameplay checks and separate two-player suite.

## Decided

### Local by county (2026-11-14)

**The owner's** (13 and 14 November): every club in England's 2025-26 Regional 1, Regional 2 and Counties 1, By County, England only;
the layout Build (the Filter's England National, Premiership, Championship, Surrey, then every other county A to Z; search finding a club
with its path; the county on the card's group button, two lines allowed, and North · England above it; Competitions' Local your county |
Other County | My League); National League 1 and 2 Add Them, to their counties, just above Regional 1 and below England 2; Jersey,
Guernsey Raiders and Douglas Include, under Hampshire, Hampshire and Cheshire.

**The owner's rerating** (14 November). Asked whether National League should share 61 with Regional 1's top or Regional 1 should come
down: "rerate the lower clubs - farnham shouldnt be as high as they are". National League 1 61; National League 2 61 or 58 by the place
rule; Regional 1 58 or 55 (Farnham 61 to 58, Wimbledon 58 to 55); Regional 2, Counties 1 to 5, Quins and the made-team and import levels
each a step lower, the ladder's order and each league's place rule kept. Counties 5 goes to 40, the scale's floor (`LOCAL_STEPPED`,
`LOCAL_BAND` and `TEAM_LEVELS` in `src/ratings.js`, all behind `LOCAL`).

**Counties 5 spread by its table** (16 November, 1.9.3). All six Counties 5 Surrey sides were 40, every ability 1. The owner's "Spread
by Table" (42, 41 and 40 by place) could not be met with whole abilities: the overall is `round(40 + (sum - 5) * 59/20)` (`overallOf`),
so a sum of 5 is 40 and 6 is 43, with nothing between. Told so, he chose part points: by 2025-26 place, Wandsworth (3rd) and
Guildfordians (4th) are three quarters of a point above the floor (a sum of 5.75, 42.21, shown 42), Egham (5th) and Merton (6th) a half
(5.5, 41.475, shown 41), and Mitcham (7th) and Feltham (10th) stay at 5 (40). The part goes where `abilitiesFor` would put the next
whole point, the strongest ability still below 5, which for all four is Pace (1.75 and 1.5); no random draw. Part sums exist only for
41 and 42 (`PART_SUM`, `sumOfRated`), under 43 where no whole sum reaches, so no other side moves: `sumOfOverall` still gives whole sums
(a quarter step everywhere would have moved 64), ratings.json's nations still take only an overall a whole sum gives, a made or imported
Counties 5 team stays 40 with no points to spend, Quins stays 58, and with `LOCAL` rerate off Counties 5 is 43 as before. The team card's
Pace bar shows the part (a screen reader hears Pace 1.75 of 5), the badge reads 42 or 41, and each is 1 star. Saves keep whole pips, so
`cleanSide` puts a club's part point back where a saved side holds exactly its club's own part now (a championship or career saved with
the spread reads as saved; one saved before keeps its sides as saved, as every rerating has), and `careerRated` gives a career's club its
list's part point unrounded. Its Form moves it by exactly the boost (42 with Form +1 plays at a sum of 6.75). The harness's
`CLUB_RATED='{"GDN":40,"WAN":40,"EGH":40,"MER":40}'` (`SPREAD_OFF`) puts the four back at 40, which gives every side in the game exactly
as b8c634e had it: the proof behind the spread's re-pins (`spreadProof` in `tools/harness.mjs`; `BEFORE_SPREAD` in the tools that moved).

**The Pitchero pass** (14 November). The owner: "see what you can do to fill in the colors for the remaining kits through subagents".
103 guessed kits became the club's own Pitchero colours and 168 clubs with no line took theirs from a complete 2025-26 Pitchero table;
the orchestrator then had the 24 clubs of the three tables short of unplayed fixtures that played the full games, ranked at their place,
take theirs too (10 stay place only), and Pitchero's missing pattern made a free choice: where a Pitchero kit looked the same as
another club's in its county, its hoops (7 clubs) or, where hoops would clash in turn, its trim (12), each marked where it is written.
Cobham keeps the game's PA (412; Pitchero 411).

**The owner's kit research** (14 November). He researched the 84 clubs whose kits were still guesses and sent the sheet; 78 applied
(`reported`), 6 unresolved stay guesses. Then: "Quad sections are ok and add third colour too for completeness", so each club keeps its
design and a third colour for 1.8, in the data only in 1.7. The build's, which he can overrule: the 9 trims his sheet leaves blank are a
free choice (the most readable palette colour free in the county); Portsmouth's guess, Tunbridge Wells' Pitchero trim and Keyworth's
Pitchero hoops moved off his kits; 27 sourced look-alike pairs with his kits stay. One entry in `docs/clubs-local.json`'s `decided`
("Kits from the owner's research").

**The orchestrator's**, from the research's open questions, recorded as such so the owner can overrule any of them (each is one entry in
`docs/clubs-local.json`'s `decided`, or in `src/clubs-local.js`'s `kits`):

- Farnham keeps its black and white hoops (his own club, the game's long-standing kit), and Sutton & Epsom its sourced hoops too: a
  match swaps the away side's kit where the shirts are alike.
- Merton becomes plain black with a gold trim: its hoops were never sourced, Camberley's are. (The research notes plain black with gold
  looks like Esher's and the game's Guildford at its distance of 60; gold with a black trim is free, `gameKitChanges[0].alternative`.)
- Sourced kits that look alike stay as sourced: only guesses were moved apart, since changing a sourced kit would invent a colour. A
  Pitchero kit is the exception: its pattern was never sourced, so its hoops or trim tell it apart (the Pitchero pass, above).
- The six amateur sides of professional clubs (Ealing 1871, Pirates Amateurs, Doncaster Phoenix, Scottish Lions, Saracens Amateur,
  Moseley Oak) stay as separate clubs, each its own entry in its league.
- Card names Sale FC Cheshire, Melbourne Derbys and Wellington Som (each different, to the game, from its Sale, Melbourne and Wellington).
- Short labels Bucks and Glos; Northumberland keeps its name and may break at a soft hyphen; Notts Lincs & Derbyshire and Eastern
  Counties take two lines.

**The build's**, where the brief left a choice (each one line to change):

- **National League at 61** went to the owner: no overall lies between 61 and 64 (a sum of 12 abilities is 61, 13 is 64), so the
  other way was to bring Regional 1 down a step, Farnham with it. He chose that (below).
- **League sizes count second XVs** (the table a place is in): Counties 1 Surrey/Sussex is 11, as Uckfield withdrew before the season.
- **County cups only as sourced.** A cup with both ends of its levels sourced, or the last to start at a sourced level running to the
  foot (Leicestershire Bowl); names alone, or two cups starting at the same level (Yorkshire's Shield and Trophy), give the plain table.
  The game's plain-name rule (`tools/county.mjs`) leaves out Somerset's and Dorset & Wilts' Senior Vase (the RFU's own national cup's
  name) and Staffordshire's Owen Cup (a person's name). A level under its county's sourced cups takes the plain table's cup for it.
- **Surrey in its pyramid's order** on the screen (its list keeps its order and only grows; a championship draws from it, less Aldershot), so
  Farnham's first Quick Match opponent is Old Alleynians, 4th in Regional 1 South Central, ahead of Wimbledon (9th). Quins, with no
  line, comes after Regional 1, where its rating puts it.
- **Search draws at most 200** with the count of all under them ("200 of 567 Teams"), above 1.6's worst, so LOCAL off draws as before.
- **Three codes changed from the research's:** Hertford HFD, Manchester MCR and Sheffield SHF, not HER, MAN and SHE, since a code is
  shown on the scoreboard and the game keeps gendered words out of what it shows (`tools/sides.mjs`); `tools/clubs-local.mjs` refuses
  such a code. Recorded in `docs/clubs-local.json`'s `decided`.
- **The home's notes step down** a pixel at a time, to 11px at the least, where a county club's name is wider than the Career box's half
  at 568 wide (v Old Wimbledonian); a line that fits keeps its size. With LOCAL on only.

**The review's** (two reviews of 7c864c2, fixed the same day; each one line to change):

- **Aldershot plays where it shows**, in Hampshire: Surrey's championship (34 clubs, as the ladder shows it) and a Surrey career's year
  no longer draw it (`listPlays`, `LOCAL.view`).
- **A made side is matched from Regional 1 down** for its county cup's level, as 1.6 matched it.
- **Quick Match's Opponent in a county with no rival** opens on the side nearest Your Team's level, then its overall: 13 county clubs
  opened 9 or more overall from it before (Aldershot 46 v Havant 61), none now.
- **A club is found by its full name** where its card's is cut (63 clubs). The card names themselves are unchanged: the ones that drop a
  plural or cut a word (Saracens Amateur, Old Rishworthian, Old Wimbledonian, Deal & Bettes, Liverpool St H, Worcester Wdrs, Devonport
  Svcs, Donc. Phoenix, N. Ribblesdale, Dudley K, Nuneaton Old Eds, Lboro Students, S&L Corby, ONs, Weston-s-Mare, Chosen Hill FP) are
  the owner's to choose, as Sale FC Cheshire, Melbourne Derbys and Wellington Som were.
- **A My League side recoded** because a county club now has its code (Rams, Clifton: most codes a 1.6 league was given) keeps its
  favourite, recent, picks, games played and a cup under way, as well as My Team, its career and its championship (`importRecode`, last
  in `restore`).

### Ratings from real results (2026-11-08)

What the new ratings did, measured with the scripted bot, before and after:

| Stage | Sides, before | Sides, after |
|---|---|---|
| Local | 64 to 75, average 70.8 | 46 to 64, average 57.3 |
| Minis | 49 to 61, average 56.3 | 40 to 52, average 46.0 |
| Juniors | 58 to 70, average 65.3 | 40 to 58, average 51.5 |
| County | 67 to 75, average 71.3 | 55 to 64, average 60.0 (the one change) |
| Pro Club | 61 to 75, average 71.5 | 55 to 72, average 66.2 |
| Six Nations | 72 to 93, average 83.0 | 70 to 87, average 80.3 |

| Match, your bot first | Before | After |
|---|---|---|
| First Quick Match, Farnham v Haslemere | 100% wins, 32-1 | 100%, 35-1 |
| First Quick Match, Farnham v Italy | 100%, 29-1 | 99%, 23-2 |
| First Quick Match, Farnham v England | 90%, 18-4 | 70%, 12-6 |
| First Quick Match, Farnham v France | 69%, 12-6 | 43%, 7-8 |
| First Quick Match, Haslemere v Cobham | 100%, 26-1 | 80%, 11-2 |
| First Quick Match, Guildfordians v Weybridge | 98%, 21-2 | 82%, 11-3 |
| Normal, Farnham v France | 35%, 8-12 | 12%, 5-15 |
| Minis, Farnham v Haslemere | 100%, 25-1 | 100%, 27-1 |
| Minis, Haslemere v Farnham | 90%, 14-3 | 76%, 10-4 |
| Minis, Guildfordians v Cobham | 90%, 14-2 | 67%, 8-3 |
| Juniors, Haslemere v Farnham | 84%, 14-4 | 60%, 7-5 |
| Juniors, Guildfordians v Cobham | 91%, 15-3 | 56%, 7-5 |
| County, Surrey v Middlesex | 86%, 14-4 | 87%, 16-4 |
| County, Surrey v Berkshire | 99%, 21-2 | 99%, 27-1 |

These replace an earlier table that read 68% for Farnham v France and 40% on Normal: that one played `newMatch` with arcade off, which no real match does. This one plays through `startMatch`, as a match you start does: arcade and duels on, 200 two-minute Normal matches a row, so about 7 points either way. "Before" is this tree with the rating lines taken out. All of it is the scripted bot, not a child.

The ladder would have gone backwards at County, so that is what moved, and only that. `CAREER_CUT` stays: the Minis to Juniors step still rises, though Haslemere and Guildfordians hit the floor of all ones in the Minis (40), and Guildfordians are 40 in the Juniors too. The Local list's real spread makes the bottom clubs a hard start: a player who picks Guildfordians in the Juniors meets sides 18 points stronger, where the old table's widest gap was 12. A new player is still 61 overall and the bars still 64, 70, 77 and 85, in the player's own scale; the player now stands above a Minis side (61 against an average of 46) instead of level with one. `EARLY` stays: the Stronger Side gap is still 3, it marks more sides because the real gaps are wider (from Farnham: England, France, Ireland, Scotland, New Zealand, South Africa, Australia, Argentina, Toulouse, Cape Town, Northampton, Bath, Leicester and Dublin; no Local club), and the bot's first Quick Match against the two strongest sides measured reads England 70%, France 43%: France is now a loss more often than a win for the bot, and that is the owner's to weigh, not settled here.

**County and Pro Club.** Overall alone does not set how a stage plays. At Surrey's first flavour (Pace 2) County played harder than Pro Club: bot margin +14.9 a match against +25.7, and a bot left idle 45% of the time won 5% against 19%. Surrey now keeps its 61 with Pace 4, the same mix as Hampshire: County bot +26.0, idle bot 12% wins, level with Pro Club rather than above it (120 matches a stage at fixed player skill, 61, 64, 70, 77, 85). So the ladder's overalls rise (46, 52, 60, 66) and County no longer spikes, but the measured play is level from County to Pro Club, not rising. Signing for a Pro Club now never takes you under Surrey's 61 (`careerSign`): Ballymena, Montauban, Newcastle and Mbombela can't come up as your club.

**Same overall, different play.** `abilitiesFor` counts Pace and Power one point up when it decides where points go or come off, because in play they matter most. 17 of 97 sides changed, none in overall. Bot margin at International, 60 matches a nation: Ireland (87) +25.0 to +33.6 against France's +48.7; Scotland (84) +36.6 to +39.5 against England's +37.0; Ireland's women (72) +19.4 to +27.6 against the USA's +33.3. That narrows it and does not close it: France and Ireland still show the same 87 and play some way apart.

**For the owner: International's difficulty depends on the pick.** Not changed, because who plays whom there is a set rule (the Six Nations play each other, others the five nearest). A lopsided pick is a walkover: England's women (96) against an average of 67.8, France's men (87) against 79. A pick low on the table plays opponents below County's rating. The call-up list now shows each nation's overall, so at least the choice is informed.



- **Sevens**, not fifteens (2026-10-11). Seven a side on a full-size pitch keeps a phone screen readable.
- **Mid is the default camera** (2026-11-08, Gordon's call after the phone trial; this replaces "Top-down stays the default" from
  earlier the same day and "2D top-down for now" from 2026-10-11). A new player or a save with no camera opens on Mid; a save holding
  one keeps it, and a device that saved the old default Top moves to Mid once, while a Top chosen on the camera row stays (`settings.camPick`). Top, Low and High stay a choice on the camera row, in the
  home's Settings and on the pause card. Two Player stays on Top, and the games (Skill Games) have views of their own. See [Behind views](#behind-views-trial-2026-11-08).
- **Landscape only** (2026-10-12). Upright play was glitchy. A phone held upright gets a "Turn Your Phone Sideways"
  cover and the match pauses underneath. Phone browsers can't be forced to turn: Android gets a best-effort
  fullscreen and landscape lock on Play, and iPhone ignores it.
- **Duels** (2026-10-12): four chase-cam close-ups. The gold ring means "now", and a win gives a small burst. Always on
  (2026-10-14): the On / Off switch is gone, and a save from when it existed still plays with them on. AI v AI, the
  menu demo and the headless tools can still run without them.
- **Dummy** (2026-10-12): in a Key Pass, the small button fakes the pass. It's right when the defender drifts onto
  your runner, and wrong when he comes at you. On Normal and Hard he sometimes fakes the drift.
- **One repo for all the games** (2026-10-12): this game lives in `gordonlindsay/games`, alongside Farnham Fighters
  and The Wedding Crashers, and away from SignCheck.
- **Teams** (2026-10-12): the team screen has an **International | Local** switch.
  - International is the six nations. Local is Farnham, then Haslemere, Guildford, Aldershot, Weybridge, Quins
    and Cobham (Gordon's list), then the clubs at two minis festivals on 11 October 2026: Guildfordians, Ironsides
    (Battersea), Kingston, Old Ruts and Wimbledon. The festivals' "Irish" and "OCs" squads are left out, by
    Gordon's choice (2026-10-12).
  - Kit colours are the clubs' own, with hoops where the club plays in them. **Club ratings are made up**: locals
    total 11–14 across the four abilities, and the nations total 13–18.
  - **Create Team:** a name, a three-letter short name for the scoreboard, a Design (Plain, Hoops, Halves, Quarters, Stripes, Sash or
    Chest Band; Plain or Hoops before 1.8), a shirt and a trim colour, a Third Colour on any design but Plain (1.8),
    and **10 points to spend** on top of 1 in each ability, 5 at most in any one. The total, 14, matches the
    strongest club. You can keep up to four teams. They're saved in the browser and show in both lists.
  - **A championship is your team and five others from the list on screen.** Pick a nation and you get the Six
    Nations (since the twelve, a nation's own six: the Six Nations, or the other six). Pick a club, or your own team, and
    you get five random others from that list. The Triple Crown only
    counts when all four home nations are in it. A championship keeps its own copy of its six teams, so editing or
    deleting a team doesn't change one that's under way.
  - **Farnham is the default** (2026-10-12). The team screen always opens on Local. Quick Match starts with Farnham
    as your team (Change Team to swap), then any opponent from either list; a team you make there becomes yours
    while Farnham is still the untouched default. Championship has a Play as Farnham button, or pick any card.
  - **Quick Match is the first button** (2026-10-14). It is the gold one, and it takes the keyboard focus.
    Championship sits under it, beside How to Play. With one under way the button reads Continue Championship, and
    the line under it is your team, your place and the round. A finished season reads Final Table, with the prize.
- **A gentler start** (2026-10-30). A player who has not learned to turn and chase — the stick stays forward — was
  losing the games a player who chases wins easily. Measured with that stick-forward player as Farnham, 4-minute
  halves, duels live, the same 10 seeds: Haslemere 48–39 (W7 D1 L2, 5.8 tries against) and Quins 46–56 (W4 L6,
  7.9 against), while the scripted player who chases won both 10 from 10 (52–6 and 34–14). France, four rating
  points stronger, was 19–69, none won. The first two one-player matches on Normal (the default; Easy and Hard are
  left as set) move two CPU levers and nothing else: `cpuSpeed` −0.03, so the other side runs at Easy's pace, and
  `myTackle` +0.14, so your teammates tackle a little more surely than on Easy, because one defender is still being
  pulled out of the tackle. The same seeds then read Haslemere 52–30 (W8 L2, 4.3 against) and Quins 51–36
  (W8 D1 L1, 5.0 against). France stayed 22–61, none won. A chaser's France result moved from 16–28 (W1) to 23–21
  (W5) for those two matches, then Normal again. Duels, scrums, your own tackle and sprint, and every later match
  are untouched. Headless runs, AI v AI and the demo are not eased unless a tool asks. A save that already has a
  tutorial moment or a championship counts as past the two games. A championship's five opponents are still a
  random draw; you play the weakest of them first and the strongest last. A side three or more rating points above
  yours is marked **Stronger Side** on the Quick Match card, on the fixture, and at the match's first kick-off (said once,
  not again after a try or at half time: the owner, 2026-12-09).
- **Team hierarchy, and Men | Women | Minis** (2026-11-08). Team selection goes International | National | Local, with each country's league under National and fuller leagues (England, Celtic and Italy, New Zealand and Japan added; France, South Africa and Australia as they were), and six more nations. On the category the owner said: "we can select men/women/minis on the team. simple and doesn't change much else downstream. career as men / women only for simplicity". So it is a name and a `cat` field only. See Teams, above.
- **Ratings on the XV hierarchy** (2026-11-08). The owner said the nation ratings looked like sevens: "treat the hierarchy and approach as the 15s game, i.e. rankings based on international men's rugby at test level for the full rugby 15s". Nations follow World Rugby's men's ranking, leagues their last completed tables; Local is left alone for Kids. See Teams, above.
- **Official XV rankings, men and women** (2026-11-08). The owner pointed at world.rugby/rankings, then: "womens rankings differ btw". The nations are re-rated from the official men's table (3 November 2026) and Women's International is the official women's top twelve (2 November 2026), Canada and the USA appended to `NATIONS`. Canada's code is CDN because Canberra already has CAN and saved careers name it. See Teams, above.
- **Scotland's clubs in National** (2026-11-08). The owner: "needs scottish clubs too", then "scottish prem". Scotland is its own National league of the Premiership's ten amateur clubs, by town or district; the professional Edinburgh and Glasgow stay in Celtic and Italy (the United Rugby Championship since 9 November). See Teams, above.
- **The team screen folds to one line; the United Rugby Championship** (2026-11-09). The owner, from Safari sideways on Pick Opponent, where the controls and the your-team bar filled the screen: "have the team selection menus collapsable - i can't see half the screen once i'm in to specific clubs". Of the options he chose Fold to One Line: "Pick a list and the controls fold into one line, e.g. 'Men · National · Australia', with a Change button. The cards fill the rest of the screen. Tap Change to open them again." And: "rename the 'celtic and italy' league to the real name (it is generic enough to be OK IMO)", the one exception to lists by country or county (its key stays `cel`). See Teams, above. Replaced on 2026-11-11 by the side-by-side team screen (next).
- **The team screen, side by side; GAME_VERSION 1.2** (2026-11-11). The owner: "Rebuild the team select screen (src/ui-menus.js, renderTeams and the fold) as a side-by-side picker in the style of EA FC's kick-off screen": Your Team on the left, the Opponent on the right, V between, one team a side (big jersey, name, stars, stat bars, its league), Left and Right a team, Up and Down the hierarchy, Men | Women | Minis kept as the top switch, everything the old picker did kept (made and imported teams, My League, Pick Opponent's own-side lock, controller focus, reduced motion), the last pick per side remembered. On seeing the hierarchy: "Looks Right" with Japan in the North; Up and Down ONE LADDER ("like EA FC: up/down steps through every league group in order, the hemisphere and country shown above it; left/right changes team; a shoulder button, Page Up/Down or a long press jumps a whole country"); the top choice North | South | Mine | Favourites | Recent (Mine: made teams and My League; Favourites: teams starred with a Favourite button on the shown team; Recent: that side's own last three picks; Legends sit with their nation). There was no GAME_VERSION when this was built; main's PR #17 then added 1.1 after the home's tagline, and the merge keeps one constant at 1.2 and drops that line with the tagline: `const GAME_VERSION = '1.2'` (src/data.js), small at the foot of Settings and on `window.__tryline`; the app's own 1.0.0 is left alone. Built as decided here: the primary picks each side in turn (Pick Farnham, then the Opponent), then Kick Off; Quick Match reopens both sides set, 2 Players for each player to set again; the Opponent follows Your Team (rivals first) until moved; Career's Change Club and My Team are the same screen with one side. Left open on its PR for him to play before it merges. See Teams: The team screen.
- **A profile for new players; GAME_VERSION 1.3** (2026-11-11). The owner: "Profile setup for a new user? Allows them to create the avatar, gender (male/female/na), club and set age group (mini, junior, adult)". A first launch runs four steps (Age Group, Gender, Club, Your Look); everyone else reaches the same profile from My Team's Change. See Profile.
- **The Filter and fewer knock-ons; GAME_VERSION 1.4** (2026-11-11). The owner: "set up a search bar for club selection and show the hierarchy starting at the top. Swipe down for drill down", then "Filter pops up with nested team list and search. Have a search icon"; shown a mock-up, he chose the columns ("Nice that works") and Next Group Down for a downward swipe. And: "Reduce the knock ons a bit. Happening too randomly", choosing Cut the Unexplained. See Teams: The team screen, and Catching and knock-ons.
- **Age Group and Gender in Settings, goal kicks on Normal and Hard, and the stuck stick; GAME_VERSION 1.5** (2026-11-12). The owner: "once gender / age section chosen, have them in settings to change - don't include on the team selection page the filter for age" (shown a mock-up, Build); "Normal and hard difficulty shouldn't have the kick aligned with the wind... For normal difficulty, you get a few seconds maybe of the arrow. Hard, you don't get any" (Build, with Arrow While Steering); and "the joystick got jammed/stuck", twice in iPhone Safari, the stick stuck at full deflection and the player running on. See Profile, goal kicks, and A finger the page lost.
- **Possession calls and the kick chase; GAME_VERSION 1.6** (2026-11-14). The owner: "There's sometimes a glitch where the ball is passed, the tackle is made by CPU and suddenly the ball is with my player on a breakaway - or did I miss the switch?", choosing Interceptions Stay Automatic, Clearly Called; and "When kicking and chasing down the ball as an attacker, they should have a boost as they have caught the defender by surprise", choosing Pace Alone. Every change of ball where you play is called (Picked Up, Intercepted, Turnover, Offload) in the winning side's colour, with a ring flash, the Gather sound and an 80ms beat (no beat for Kids or Minis); On Fire waits behind the moment that lit it, and a Line Break a second after a turnover; nobody intercepts within 1.5m of the passer's hands, and a man down, retiring or offside cannot intercept, take a missed pass or pick up a loose ball; after your own kick the ring goes to a man who may play the bounce. On every open-play kick the kicking side's onside chasers run 8% quicker for 1.5s, and your ringed man is now always one of them. See Possession calls, and Kicking and the chase.
- **Local by county, with no phone keyboard by itself, Tag Chase harder, Skill Games by age group, Northern and Southern Hemisphere, and no grown-up check on switching; GAME_VERSION 1.7** (2026-11-14). The owner, 13 November: "Other teams need adding in. I can only see Surrey. May need to filter though as lots could be added", choosing every club in England's 2025-26 Regional 1, Regional 2 and Counties 1 leagues, By County, England only; on 14 November, shown a mock-up on the real game, Build for the layout, Add Them for National League 1 and 2, Include for Jersey, Guernsey Raiders and Douglas. See Teams: Local by county, and Local by county (2026-11-14) below. Then, the same day, Regional 1 and every level under it a step down so National League sits above it ("rerate the lower clubs - farnham shouldnt be as high as they are": Farnham 58), and the Pitchero pass (103 guessed kits and 192 missing lines filled). Folded in with it, the five changes made as 1.6.1 (never released on its own: its check and release went into this one), each its own branch and review. **The keyboard:** The owner, playing 1.6 on his iPhone: "Take out the keyboard when selecting teams unless I press keyboard as it smothers the screen". The cause: the Filter read how it was opened from the click's own pointerType, and iOS gives a finger's tap a click whose pointerType is "mouse", which read as a computer's mouse, so the Search field took the focus and the keyboard came up over the screen. Now the last pointerdown decides, and a phone or a tablet (a coarse pointer, or one that cannot hover) is a finger's unless a key opened it: the keyboard comes up only when the Search field is tapped, while a computer's mouse or a key still puts the focus in the field at once. Add Your Team's link field and the Supporters' Wall's name field follow the same rule (`fieldMayFocus`). See Teams: The team screen. **Tag Chase** ("Tag chase game is a bit too easy"): the reps get harder as they go, steeper on Easy, Normal and Hard in turn (`DRILL_TAG.ramp`), the first rep the game as it was, and the Kids level and Minis play every rep as before (`tools/tagchase.mjs`). See Skill Games. **Skill Games by age group** ("Remove the contact mini games for mini players. Same for scrums until adult"; the scrums "Driving Game Only"): a Mini has no Contact Games at any level and on any side, a Junior plays Tackling and Ball Back with no Driving, and an Adult all three (`practiceBarred`). See Profile and Skill Games. **The areas' names** ("Change Northern hemisphere / Southern hemisphere / My clubs. Shorten to 'hemi' if needed for mobile UI"): North, South and Mine on the team screen and in the Filter are Northern Hemisphere, Southern Hemisphere and My Clubs, Northern Hemi and Southern Hemi where the full name does not fit, and a card's line stays one line, leaving the area off where it would wrap (with Local by county the line is the area and the country, Northern Hemi · England, as the group's button names the county). See Teams: The team screen. **No grown-up check on switching** ("remove the calculation for anybody - the game isn't violent so i am ok with switching back", and for minis "flag that it's different and that they should stay as is unless they're sure"): the Difficulty row, the age group, Move Up to Easy and Reset Kids Level switch at once, a Mini leaving Minis is asked Leave Minis? first (Change | Keep Minis), and the check stays in front of purchases, the links out, the Supporters' Wall, Add Your Team and installing. A Mini who changes through Leave Minis? lands on the new age group's Skill Games at once. See Kids.
- **Kit designs and a third colour; GAME_VERSION 1.8** (2026-11-14). The owner, after researching his clubs' kits: "Quad sections are ok and add a third colour too for completeness"; Build on the mock-ups, and Include then Build for Create Team's Design row. Plain, Hoops, Halves, Quarters, Stripes, Sash and Chest Band, each with an optional third colour (Plain takes none), on the shirt icons, the match sprites on every camera but Top, the set-piece, maul and duel close-ups, goal kicks and the behind views; the 78 researched county clubs drawn in theirs; Create Team's Design and Third Colour rows; the clash rule for split shirts; saves that keep both and read 1.7's as Plain or Hoops. `KITS` off is 1.7's drawing exactly, and nothing draws a random number. See Teams: Kits: designs and a third colour.
- **The team screen's arrows, and the away kit's tie; GAME_VERSION 1.8.1** (2026-11-15). The owner, 14 Nov, on the team screen: "Team selection should be a little more obvious - arrows to show how to select/filter? Otherwise great"; shown mock-ups, he chose Option A: the search icon a Filter button, a down chevron on each group's button, a chevron at each edge of the card (a tap a step, a long press a country) and on Previous and Next, all inline SVG in the text's own colour, his exception to the no-arrows rule for this screen only. The card's line keeps its hemisphere exactly as 1.8 drew it at every size, Edit and the card's right chevron no longer share a point, a team's name is fitted to the fraction of a pixel (a made team's name showed an ellipsis 0.2px over), a locked Legend's name stays clear of its padlock, and a card sliding in no longer moves the page sideways; a swipe from a card's chevron is the card's, the chevrons step aside under the keyboard's focus or a controller's ring, and 620 wide and under they are hidden at any height. And 1.8's verify's one low finding: when every option for the away side shares a colour with a split home shirt (white and black Halves or Quarters v white and black split), the tie no longer goes to the away side's own kit or its mirror but to the option furthest from the home shirt, which for white and black Halves at home is plain black, as e0821ce gave; no club in the game meets it, and all 323,192 pairings of the game's sides keep the kit they had. See Teams: The team screen: The arrows, and Kits. And Competitions (the owner, 15 Nov: "Choosing game needs to allow a new game here"): with a championship or cup saved, **New Competition** sits under Continue Championship; with matches left it asks again first (Tap Again to Start New), a finished one goes at once, and the tiers and competitions then show.
- **Add Your Team on the web; GAME_VERSION 1.8.2** (2026-11-15). The owner, on the web card that said Works in the Try Line App: "This should be live now to allow import"; he chose a Vercel import service. On the web the card now posts the link to `tryline-import.vercel.app/api/import`, which fetches the page server side with the same checks and safeguarding as the app and sends back only club and team names, colours and the table. The app still fetches directly. A failure of the service itself reads Import isn't working. Try again later. See Add Your Team and `import-service/README.md`.
- **Real results; GAME_VERSION 1.9** (2026-11-15). The owner: "My club should show the most recent first team result for the club / league status. Key results from the week should be shared to provide a temporary performance boost". A weekly job (`tools/results/`, `.github/workflows/tryline-results.yml`) reads the clubs' public results pages and opens a pull request with `results.json`; My Team's box shows the club's last real first team result and its league place this season, and a side's card and the Championship's next fixture show its Form: +1.5 for a win by 15 or more or over a side placed higher, +1 for a win, -1 for a loss, for 7 days at most, none at the Kids level. The owner's answers of 15 Nov: "Soften to +1.5" (it was +2; a whole point and a real half point, shown as +1 and +0.5 on the card), "Squeeze the Games Row" (Your Games beside the four on one line, a slimmer Trophy Cabinet strip, the league always whole over its place) and "Keep It" (the card's second Form step). See Real results, and Real results: the weekly job.
- **No default club, team links, the setup's Difficulty and a calmer home; GAME_VERSION 1.10** (2026-11-16). The owner: "Don't start with Farnham unless directed to it via a specific team sign-up link, for example, a QR code or a custom URL. Start generically with the ability to search from the top of the hierarchy", "remove the main play quick game yellow button and just have the 4 ... Match ... change to Game", "Maybe change settings to game settings and team management" and "Difficulty level needs setting at the start too". His answers on the mock-ups: Filter at the Top, Pick Your Club Box, Web Link Now, Team and Settings with Team | Game, Build With Hard. A new game has no club (an old save keeps Farnham: `myClubLegacy`); the setup's Club and every club picker with nothing to open on start at the Filter's top, its Clubs A to Z; the setup gains Difficulty, third of five; `#club=<code or name>` links (Team Links); the home's four tiles, Game | Career and Skill Games | Team and Settings, with Game's and Career's one-line notes, My Team's box one button to the Team tab, and Change, Add Your Team, the Locker and the Trophy Cabinet on that tab. The service worker serves a navigation's page whatever its fragment, so a link works offline. `tools/links.mjs` is new in the default gate.
- **The ruck picker from behind the ball; GAME_VERSION 1.10.1** (2026-11-18). The owner: "when running through ... occasionally it snaps back to another player who is through on goal away from others". The cause: your carrier tackled into a ruck, the ring went to the man nearest the mark wherever he stood, and a thumb still pushing forward drove him on through the defence for the ruck's 0.7 to 1.5s, so the ball came out to a man clear upfield with no pass. The picker now comes from behind the ball and the stick places him only in a box behind it (0.5m back from the ruck line, 5m either side of the mark); a man outside it runs in, stick held or let go, and the ball waits at the base for him (1s at most) rather than going to another man, so the man you control is the man who takes it, and it is never moved onto him from afar. No opponent's shove moves him while the ruck is down, and a man a shove nudged just outside takes it at once on the box's edge rather than being waited on. A man in front of the ruck line goes round it to a little past the point where he turns in, so he never stands still just short of it. See Contact: Ruck control.
- **No gender question: the player made sets it** (2026-12-17). The owner, on the opening steps: "with the player setup selection of male, female, not say. I think when the player sets their character, they set the sex then, and it's done then, rather than upfront upon registration. Feels like it's a bit too in your face." The setup is four steps (Age Group, Difficulty, Club, Your Look), Play a Quick Match moves to Difficulty, and Your Look's Body row, Male | Female, sets the gender and with it Men or Women for both sides. The Gender rows on My Profile and in Settings went with it. Saves holding a gender, Not Say included, load as they were. See Profile.
- **Counties 5 spread by its table; GAME_VERSION 1.9.3** (2026-11-16). The owner's "Spread by Table" for Counties 5 Surrey, choosing part points once told whole abilities cannot give 41 or 42: by 2025-26 place, Wandsworth (3rd) and Guildfordians (4th) 42 (an ability sum of 5.75, Pace 1.75), Egham (5th) and Merton (6th) 41 (5.5, Pace 1.5), Mitcham (7th) and Feltham (10th) 40. No other side, level or save moves; the team card's Pace bar shows the part point. See Local by county (2026-11-14), Counties 5 spread by its table.
- **Last season's lines and the last six kits; GAME_VERSION 1.9.2** (2026-11-15). The owner's answers: "Research Last Season" for the ten Counties 1 clubs with no 2025-26 line (8 have one now, the table's plus the league games it lacked; Nottingham and Market Rasen keep their place only, both points figures for their missing game resting on search snippets; no rating moves, as places are unchanged), and the six kits still guessed (Spalding confirmed, Old Crossleyans, Ledbury and Portsmouth reported, Portsmouth with a white collar band; Gateshead and Syston still guesses). His second answer, "Spread by Table" for Counties 5 Surrey (42, 41 and 40 by place), is not in: the overall is the five abilities' sum on the 40 to 99 scale, whose steps are 40, 43, 46, so no side can be 41 or 42 (`overallOf`, `sumOfOverall`); it waits on his choice. See Local by county.
- **Kits seen side on, and a Plain shirt's third; GAME_VERSION 1.9.1** (2026-11-15). The owner's answers on 1.8's open calls: Halves and Quarters seen side on, **Widen the Strip** (the far half now about a third of the shirt's width side on, in the sprites and the close-ups, up from about a fifth; front and back unchanged); the 12 Plain clubs whose research gives a third colour, **Show It as a Collar Trim** (a band in the third beside the collar and cuff trim, on the icon, the sprites and the close-ups; Plain with no third drawn exactly as 1.8); where every away option clashes, **Best of a Bad Set Is Fine** (no change). Also a Super Fan's Games hairline drawn in the club's ink again (1.9's squeeze had moved it to a border the old rule no longer reached). See Kits.
- **Saving** (2026-10-14): half length, difficulty, sound, Hints (and each player's Hints in two player, by keyboard
  half like each player's Difficulty), the tutorial moments this device has seen, Coach Tips and the coach lines already
  heard, up to four teams you make, and the championship are kept in this browser (`localStorage`, key `tryline.v1`).
  The championship stores its six teams, the five rounds of fixtures, every result and the round you are on. Continue Championship resumes the next match. New
  Competition under it, confirmed with a second tap, puts that championship away and leaves your settings and teams. A missing or broken
  save is ignored. A match in progress is not stored mid-play: quitting or reloading leaves that fixture to play
  again, and the table updates when the match finishes.
- **The chase** (2026-10-30): the table, the next match and the end of the season say where the championship stands.
  The points are unchanged (4 a win, try bonus at 4, losing bonus within 7, +3 for a Grand Slam). The table is numbered.
  One line gives the place and the gap (clear of second, behind the leader, or level on points), then still in it, or out of the title when even
  a win and a try bonus from every game left, plus the Grand Slam if you are still unbeaten, cannot reach the leader's points
  now. The next match says so when this game decides something: For the Grand Slam, A draw is enough, A win takes the title,
  A try-bonus win takes the title, or Must win to stay in it. A win takes the title only when every win does, counting the
  losing bonus the other side can still take and the best return of the sides you are not playing. The other two games this
  round are listed, and so are the opponents still to come. Before a ball is kicked the line is "Five rounds. Top the table."
  With the title already safe it reads Champions, with the rounds left. When the season is over the button reads Final Table,
  the title is the prize (Grand Slam, Champions, Triple Crown, Wooden Spoon, or the place) and the line says how it was won
  or lost, including a tie decided on points difference or tries. Full time stays the score, the result and the table points.
  Headless runs, the menu demo and AI v AI never open the hub.
- **Goal kicks** (2026-10-12): pitch-level close-up, sevens drop kicks, Normal = CPU parity. Conversions and
  penalty goals cut to a still shot from behind the kicker: steer the arrow, hold Kick, let go in the gold. The CPU's
  kicks play the same shot with a Skip button.
- **Drop goals** (2026-10-13; the label geometry alone since 2026-10-17): in range the small button reads **Drop Goal**;
  a tap is still a chip, a 0.20s hold freezes play and cuts to the same shot with the thumb still down, the meter
  filling while you hold and the nearest defenders charging at the lens. The label is offered whenever the kick is
  viable: in range (a calm pure strike reaches the bar) and at a bearing that can go between the posts, judged on the
  hold as it will really play (the kicker's own run on his stick), whatever the chargers are doing (Gordon, 2026-10-17:
  "drop kick should snap to the 3d version if kick is between the posts and therefore viable"). Until then it was only
  offered when a pure strike would also get away from them, by the charging rule that decides the outcome. They still
  charge in the close-up, from where they stood, and still smother or charge it down: the pressure is yours to read.
  What the button says when you press it is what you get: a Drop Goal press opens the close-up at 0.20s whatever moves
  in the meantime (nobody can tackle a kicker in that 0.20s hold, `dropHolding`: a man close enough is judged as a
  charger in the close-up instead, so he smothers it there rather than ending it before it opens), a Kick press stays a kick. The CPU still drops only when the charging rule says its strike would get
  away (`cpuDropOffer`), in the top-down view, on the clock its strike keeps, so a man of yours closing on him can
  charge it down.
- **Contact** (2026-10-13): a tackle is a commit and a 0.25s bind, not a coin flip at 1.5m. A made tackle is a Big Hit,
  a Wrap or a Soft tackle, the carrier runs down (or is driven back) while the tackler hangs off his hip, a second
  defender can join, and the ruck that follows has the tackler rolling away and retiring. A missed tackler slides off
  the hip, never into the carrier's path, so nobody runs over a man on the ground. Men on the ground are stepped round.
  Offloads, the ball jolted loose, Ankle Taps, Tripped and Fends are in. **Not** in, by Gordon's choice: breakdown
  steals (no jackal, no Steal prompt), new penalties (no Not Releasing, Off Your Feet, Not Rolling Away or High Tackle)
  and sin bins. The ruck stays automatic: a flat turnover roll (base raised to 0.11 so turnovers per match hold as
  rucks fall), the losing side wrong-footed, and today's flat ruck penalty. A **pressure spill** (2026-11-09, Contact
  above) is not a breakdown steal: it is the ball knocked loose in the tackle itself, before there is any ruck, by the
  same jolt roll as ever made likelier by the defence's pressure, and it is a Loose Ball anyone can gather. The ruck,
  its one turnover roll and its penalty are untouched, and there is still no jackal, no Steal prompt and no new penalty.
  The maul (2026-11-09) keeps all of that: it has no penalty of its own, a maul that stops is Held Up and a scrum to
  the defence, and nothing in it is a breakdown steal (the ball is never taken at a ruck: a held-up maul goes to a
  scrum, as a knock-on does).
- **Ruck control** (2026-10-31): while a ruck is down, the ring leaves the tackled man and sits on the teammate who
  will pick the ball up. The stick places him; with the stick let go he still runs to the ball. Pass, Kick and Tackle
  stay dead until the ball is out. No jackal, no steal, and no new penalty — the ruck's length and the penalty and
  turnover rolls are the ones drawn when the tackle ends.
  **From behind the ball, at its base** (1.10.1, 2026-11-18; the owner: "when running through ... occasionally it snaps
  back to another player who is through on goal away from others"). The picker is the nearest free man at or behind
  the ruck line who can reach its base in time (the box below, no more than 4m back, at full pace with 0.1s to spare,
  timed on the run he will actually make); failing that, the nearest behind it who can with the ball held for him
  (below); failing that, whoever of all gets there soonest, who can be a man ahead of the ball. While the ruck is down
  the stick moves him only inside a box behind the ball: from 0.5m behind the ruck line back, within 4m either side of
  the mark on Juniors (Easy), 3m on Adults (Normal) and 2m on Professional and International (Hard), 5m on Kids, and
  0.5m in from touch, sliding along its edge (`RUCKPICK` in `src/duels.js`). A man outside the box, one
  who stood wide or ahead, or was pushed out, runs into it at full pace whatever the stick says, held or let go,
  through his own team-mates, and round the tackled man and the tackler when he starts in front of the ball beside the
  ruck (running straight back, they held him up 1.3m in front of the line), aimed a little past the 2.4m aside where he
  turns in, so he never pulls up just short of it. No opponent's shove moves him while the
  ruck is down, in the box or on his way in: a man running across to his own ruck spot steps round him. If the ruck's
  time is up and he is still outside, the ball waits at the base for him and comes out on the step he gets in. On
  Juniors and Kids it waits 1s at most, or 3s when nobody else is behind the ball to take it, and then a team-mate at
  the base takes it (below). On Adults and up it waits quietly for 0.6s (0.3s on Professional and International); then
  the referee calls Use It (a banner and the whistle) and it waits 1.5s more on Adults, 1s on Professional and
  International; not in by then, it is a scrum to the other side, labelled Not Used, with no penalty or turnover roll
  (restart `ruckUnused`), and no team-mate takes it. The maul's own quick ruck (it has called Use It already) and, in
  Pro Mode, a picker the computer runs (the ring stays on your man) keep the quiet wait and the hand-off at every level.
  How it got here: Normal and Hard were tightened on 11 December 2026 (the owner, on build 3: the pick-up "seems like
  it's pretty generous") to a 4m and 3m box and a 0.6s and 0.3s wait (2s and 1s with nobody else behind), Easy and
  Kids keeping the 1.10.1 box (5m) and wait. With the shorter wait a picker who had not got in could lose the ball to a
  team-mate at the base, and the ring went with it: about once in 600 rucks on Normal and Hard in 40 casual-bot matches
  a level, never on Easy. On 19 December 2026 the owner asked for a smaller box "for adults at least" and a "use it"
  call: the box went to 4m, 3m and 2m (Kids keeping 5m), and on Adults and up Use It and the Not Used scrum took the
  place of the hand-off. Measured in 20 casual-bot matches a level and stick: Use It at 2 to 6% of your rucks on Adults
  and 7 to 20% on Professional, a scrum at none on Adults and up to 1.7% on Professional with the stick held sideways;
  never on Juniors. The defence holds its ruck line and the tackler stays down while the ball waits, and a CPU side
  never waits. A man a shove has nudged just outside (0.35m or less) and who is not running in is not waited on: he
  takes it at once, put back on the box's edge. Where there is no Use It (Juniors, Kids, the maul's own ruck, a Pro
  Mode picker the computer runs), if he is still further out after the wait he is not moved at all, and the nearest
  free man to the mark at or behind the ruck line takes it where he stands. So the man you control is the man who takes
  the ball, at the base, and it never jumps its carrier: in 4,000
  casual-bot matches on Easy and Normal on fresh seeds (the stick held forward, let go, or held 41 or 60 degrees off
  forward through every ruck), the ring never changed man at a release, against once (6.45m) for 1.10.1's fourth cut
  on the same seeds, 7 times over 3m in 2,000 for its third and 1.35 times a match up to 17m for its second with the
  stick let go; no release moved its carrier more than 0.17m and none came out past the ruck line. The ball waited at
  about 6% of your rucks, a quarter of a second on average. The second to fourth cuts aimed a picker in front of the
  ruck line at exactly 2.4m aside, the point where he turns in, and he could stand still just short of it (a run stops
  within 0.05m of its target), so the ball waited its whole second and went to another man about once in 3,000
  matches (6.47m, 6.45m). The third cut held the ball for a picker an opponent had shoved 0.03m out
  of the box while the same man shoved him on out of reach, so with the stick held at an angle the ring went to
  another man about once in 700 matches (7.7m, 7.68m, 3.24m). Before, the ring
  could go to a man standing ahead of the ruck, and a thumb still pushing forward from the run drove him 4 to 11m
  through the gap the defence leaves, where the ball appeared on him with no pass: in 40 casual-bot matches with the
  stick held forward through every ruck, 6 a match, none with it let go. A CPU side has no picker, so AI v AI and the
  demo are unchanged; `RUCKPICK='{"on":false}'` is 1.10 (8fb3bc0) draw for draw.
  **Re-pinned for Use It, with the proof** (19 December 2026). The narrower box and Use It move every seeded match the
  bot plays your side's rucks in, Juniors and Two Player included (the box is narrower there too); AI v AI, the demo
  and the Kids matches did not move. With `RUCKPICK='{"wide":[5,4,3],"useIt":0}'` this build gives every old pin
  exactly. Re-pinned, each with a note: `tools/career.mjs`, `career-pro.mjs` (all three), `career-life.mjs` (all
  three), `cups.mjs`, `home.mjs`, `kids.mjs`, `locker.mjs` and `traits.mjs`; the as-shipped pins of `edge.mjs`,
  `knock.mjs`, `calls.mjs` and `chase.mjs` (`R_SHIPS`); `space.mjs`'s Adults with the moment on and
  `pass-length.mjs`'s six with the hold on. Their proof chains (`RUCKPICK` off in a child, 8fb3bc0) did not move. The
  pins taken from an older build's bundle are taken with the ruck as it was (`ruckBeforeUseIt` in
  `tools/harness.mjs`): `space.mjs`'s 32a8e74 pins and `pass-length.mjs`'s 32643fa pin. `kits.mjs`'s KITS-off child
  draws the ruck box at 5/4/3m, so both its baselines hold. `career-season.mjs` plays its scripted careers with the
  ruck as it was, as it does with `PASS_LEN` off: with Use It, B's year 1 European Cup draws differently, Dublin Women
  miss year 2's league on the draws that follow, and her call-up and Team Spirit move with it.
- **Sprint** (2026-10-13): a third button, in a fan with B round A. It is a **meter that refills**, used by **holding**:
  it drains while held (2s from full) and refills while not (10s from empty, 7s on Easy). A sprint needs a fifth of
  the meter to start, and letting go stops it at once with a 0.3s ease-out. **Taps buy nothing:** the ease-out is
  charged to the meter at its level, nothing refills while one runs, and a press inside it climbs back from where it
  is instead of snapping to full speed, so every burst-second costs the same whatever the thumb does (the first build
  gave the ease-out away, and a 5Hz tapper won 88% on Normal against 85% holding). Anyone you control sprints: your
  chaser at x1.25 (x1.20 on Hard), your carrier at a lower x1.06 (x1.03 on Easy, x1.05 on Hard; Kids keeps x1.06) that drains 1.5x as fast, so it is a
  burst, not a runaway. The button is dim exactly when a press would do nothing, and a press on a dim button does
  nothing, not even a switch. The CPU runs the same meter and the same burst on every level, choosing its moments by
  level: only for a runner who is clean through.
- **Switch** (2026-10-31). Without the ball the small button takes a defender, and a dashed ring in your colour shows who before you press. It is the defender nearest the ball. If that is already you, it is the next nearest: that used to happen with nothing drawn. When your man is already behind the ball (the attack is past him by the same 0.3m an Ankle Tap calls behind, judged on the carrier, or on the ball itself during their pass or kick), the ring moves to the nearest teammate still in front — level with that spot, or goal-side of it — even when a beaten teammate is closer. If nobody is still in front, it stays the next nearest. The button pulses, as Offload does, when your man is behind and the man in the ring can still meet the ball. A switch onto someone already beaten does not pulse, and the press still takes the man the ring shows. A loose ball keeps the nearest rule, since there is no line to be behind. In two player the chip under your man reads Switch (G or .) in the same case it would pulse, and Tackle when a dive is on and Switch would not.
- **Line break** (2026-10-14): when you are through the defensive line, the last defender comes up onto your inside
  shoulder and tries the tackle, turning the run toward the near touch, instead of holding his depth. Easy brings
  only that last man, and slower, so a step still beats him. Normal and Hard bring the last two. A line that is
  still set keeps its fullback deep, and the men you have already beaten keep chasing.
  Checked with `bot.mjs`, 12 matches a difficulty at SEED 1, 4-minute halves, duels live, against the same run
  before the change. Tries (you–CPU) went 9.3–0.3 → 5.6–0.3 on Easy (still 12 wins from 12), 5.8–1.3 → 3.3–0.6
  on Normal (10 wins → 9) and 1.8–2.3 → 2.1–2.3 on Hard (4 wins → 6). Get Past fires more often, because the
  last man now arrives in that window.
- **Two player, head to head on one computer** (2026-10-16). Gordon's decisions: one computer, Player 2 in pink (`#ff5fd2`),
  Two Player shown only on computers (a fine pointer or a connected controller) and never on phones, each player picking their
  own Difficulty on the join screen, duels always on in two player too, and controllers in one player as well. What is built:
  - **The home.** On a computer the buttons are Quick Match (gold, the focus), then Championship | Two Player, then How to Play
    on a row of its own. A phone keeps Quick Match, then Championship | How to Play: the Two Player button is `desk-only`, so a
    phone never sees it.
  - **The join screen** (Two Player · Players). Player 1 (gold) and Player 2 (pink) side by side, each card badged with its seat
    tag and laid out in four fixed rows so the two always line up: the seat, the device (Keyboard or Controller, with Use Keyboard
    in that row when he is on a pad), a legend, and a Difficulty of his own (remembered in the save as `twoDiff`). The legend is
    the seat's keys: W A S D Run, F Pass, G Kick, H Sprint for the left half; four arrow keycaps (CSS triangles, no glyph), / . ,
    for the right; W A S D, J K L for the lone keyboard seat; the stick, the diamond with its bottom or right dot lit, and a
    shoulder tab for a controller. A keycap or glyph lights while its key or button is held, so a laptop keyboard that can't hold
    both players' keys shows it here. Both start on the keyboard halves, so a keyboard pair has nothing to set up. "Controller ·
    Press Any Button": a pad takes a seat with one press, and the lone keyboard seat then shows the solo map. Swap Players swaps
    the device, the half and the Difficulty with the player. Pick Teams opens the team screen (Pick Teams), Player 1's side
    in gold and Player 2's in pink, each seat driving its own (The team screen, under Teams); a mirror match is allowed (FAR v
    FA2); Kick Off starts the match once both are set. The mouse always can. A fresh visit from the home starts from the defaults (halves in order, every pad back to Press Any
    Button).
  - **The match.** The stick and the buttons are off (they are seat 0's touch controls). The scorebug carries a seat tag at
    each end. Each player's man carries a numbered tag in his colour where the pointer sits in one player, the Sprint meter is
    an arc round his ring (dim exactly when a press would do nothing), and under him a chip reads his key and the word the
    button would (F · Offload, G · Drop Goal, G · Switch, / · Tackle; Long on its own, being a state) only while it matters. Either player
    pauses (P or Escape, or Start on either pad). The penalty card names its player ("Penalty · Player 2") and takes only his
    seat, from his keys as well as his pad (his run keys move the ring, Pass presses, Kick goes back); the Half Time and Full
    Time cards take either seat's keys; the pause card is anyone's, even over the penalty card. A pad unplugged mid-match pauses
    with "Player N · Press Any Button", and the next press of any unclaimed pad takes that seat back (not the first free seat):
    a pad lost on the half-time card, or two lost at once on a shared dongle, come back the same way, in the order they went.
    A pad pressed on the team screen claims nothing. When a release leaves both seats on the keyboard the halves go by seat,
    Player 1 on the left (the other way round after Swap Players).
  - **Close-ups head to head.** Scrums are a pack a side (the shove bar in each player's colour, Early and Good Hit as a tag in
    his colour over his own pack, an Easy pack's shove +0.10), lineouts a jumper a side (the throwing side's reach +0.10 instead
    of one player's +0.06, an Easy jumper's +0.06), goal kicks and drop goals by whoever kicks, from his own slot, with his
    own level's aim and arrow (until 2026-11-11 each player's first kick of the match got the path aid). A seat tag sits over each pack, each jumper, the two men in a duel and the
    kicker. Each close-up's bottom bar names each player's cue in his colour with his own key: "Player 1 · F · Push", "Player 2 ·
    / · Jump", "Player 2 · Hold / · Kick" (the goal kick is the Pass key), "Player 1 · G · Drop Goal", and in a duel both roles
    (below). Every other player's slot is latched through a close-up he doesn't own and reads live the moment it hands back.
  - **Duels head to head.** The owner is the timer, acting on the ring as ever; the other player is the chooser, who makes the
    choice the CPU draws in one player. The CPU's plan is drawn exactly as in one player and runs unless the chooser moves
    first: his first fresh input before the lock takes over and cancels what is left of the plan, so a chooser who does nothing
    defends exactly as the CPU does (no free win against an idle child). In Get Past he guards a shoulder with his run keys or
    stick (Guard Left · Guard Right, shown with the feint's own animation; at most a feint and back); in Key Pass he holds toward
    the runner to drift onto him, in plain view, or away to rush, and a drift let go before the lock is a fake; in a Tackle he is
    the carrier and makes one step (Step Left · Step Right, which moves the contact and the ring 0.10s later with the approach
    easing to the new pace, as the AI's step does); in a Block he is the passer and presses Kick for a Dummy before the pump,
    which plays the release sound once, at the real release. The lock is `DUEL_LOCK` at the timer's level before the plain
    window (0.40 Easy, 0.32 Normal, 0.24 Hard; the pump at 0.75s for a Block), so a child timer gets longer to read a late
    switch; a plan event due after the lock shows at the lock. A key or stick held into the cut-in is never a choice; a push in
    the first 0.30s counts. Each owner has his own quota (2 a half at 4-minute halves), his own "never the same kind twice
    running", his own first-duel and two-fails aids; the 30s gap and the Last Play bonus are shared. The chooser's ring moves
    to the man in the close-up and stays on him. The ring is in the owner's colour.
  - **Full Time.** "Player 1 Wins · Tries 3 – 2" (the player, not the team: a mirror match has two Farnhams), the seat tags on
    the score row, Rematch (the same teams and levels), then Change Teams (back to Player 1's pick) | Back to Menu, with a
    Series line ("Series 2 – 1 · 1 Draw", Player 1's wins first) kept across rematches and team changes and ended by Back to
    Menu or Quit Match.
  - **The input layer.** One input slot a seat (`inputs[0]`, `inputs[1]`; `input` is still slot 0). Touch feeds slot 0. The
    keyboard is routed by `e.code`: one player keeps the solo map (WASD or arrows, J K L, Space and Shift, P or Escape); two
    seats on one keyboard take a half each, Player 1 on W A S D with F (Pass) G (Kick) H (Sprint), Player 2 on the arrows
    with / (Pass) . (Kick) , (Sprint), or Numpad 1 2 3. A controller claims a seat with any press on the menus; the lone
    keyboard seat then keeps the solo map. Buttons are a bitmask of the sources holding them, so an idle pad never lets go of
    a key you are holding. Controllers: mapped by position (bottom button Pass, right button Kick, any shoulder or trigger
    Sprint with hysteresis, Start pauses, d-pad as keys with a radial 0.20 dead zone on the stick), polled once a frame,
    nothing running until the first `gamepadconnected`. A pad drives the menus and cards with a chalk ring on the current
    button; the real DOM focus never moves. The last device used puts a keycap or a pad glyph in each button's corner on a
    computer; phones see nothing new. Unplugging a pad that was used this match pauses it. A button let go on a card (the
    pause, penalty or half-time card) is released on the slot, so Sprint or a d-pad run can't carry on by itself after it.
    `body.desk` follows the pointer or the pads connected right now, so a phone that had a pad goes back to its own layout
    when it is unplugged.
  - **A finger the page lost** (2026-11-11, the owner: "the joystick got jammed/stuck on a recent test game for some reason
    and we had to quit"). The game records nothing, so it was reproduced in Chromium with real touches on 1.3 and 1.4 alike.
    The stick and each of Pass, Kick and Sprint belong to one finger until its own lift or cancel, and only that used to let
    go: a lift the page never heard (an interruption that drops the touch's end, a capture lost with the thumb then lifted on
    the pitch) left the run held with no thumb on the glass and every new thumb on the zone ignored, until a blur, the phone
    upright or Quit. Now a held finger also lets go on its own lift anywhere on the page (the window hears it first), when the
    zone loses its capture and can't take it back, and when the page is hidden or `pagehide` (as a blur already did: a
    home-screen app may send no blur). At any new press anywhere, before it reaches its own target, a stick or a button that
    no longer holds its finger's capture (the browser saw the lift), or whose finger's id the new press has, lets go, and the
    new finger takes it if it pressed that one. And the glass has the last word (the review's follow-up, the same day, after
    the owner saw it stuck at full deflection twice in iPhone Safari): every touchstart, touchend and touchcancel lists the
    fingers really down, and a hold whose finger isn't listed lets go whatever the pointer events said, a finger this
    touchstart's own press turned away from it taking its place; with no finger listed, nothing touch holds is held. So the
    release no longer hangs on which event WebKit drops: the pointerup, the capture or the touch's end each does it alone,
    and a dead thumb's run stops at the next touch of any finger, with Sprint held or the browser still claiming its capture.
    A pointer's id need not be its touch's identifier (in Chromium a thumb's pointer id can be Sprint's touch
    identifier), so each hold is named with its touch by where it went down: the touchstart that comes with its pointerdown
    (after it, in the same task) has a touch at that spot (0px apart in Chromium; two fingertips never land within 24px), and
    a browser that sent the touchstart first has the hold named at the next touch event, by where its finger is then. A hold
    never named lets go only when no finger is listed, or at a touchstart whose fingers are all new. A finger still on the
    glass is none of these, so a second finger never takes the stick or a button from a live one (a palm on the zone is
    ignored, as before), and a stale Kick is let go as cancelled, never fired. A mouse's or a pen's hold, the keys and a pad
    are not the glass's to judge. Nothing here draws a random number.
  - **A card under a second finger** (the same day). A browser makes a click from a tap only when no other finger is on the
    glass, and every card and Pause act on a click, so with a thumb on the stick or on Sprint a tap on the tutorial card's
    Next, Skip or Play, on Pause, Resume, the penalty card, Second Half or Continue did nothing until every other finger
    lifted. The tutorial card holds the match still, and on a new phone the first scrum, lineout, maul, duel and kick each
    bring one up mid-run: that looked like a jammed stick and game. Now a finger lifted on a button in play (the cards, Pause,
    the hints card's tick, Watch How's Skip) clicks it whatever else is down, inside the button and near where it went down;
    preventDefault on the touch's end stops the browser's own click, and where Chromium makes that end uncancelable (another
    finger in the touch has moved) the lift clicks only beside another finger, when the browser makes none. A mouse, the keys
    and a controller click as before. Under a duel's or a goal kick's card the stick's knob stays at the centre under a moving
    thumb: that is the duel's re-centring (a held run must not read as a step), not a stuck stick. `node tools/stick.mjs`
    checks every case.
  - **Sides.** `M.side[t]` holds whether a human plays team t, its seat, the man under its ring, its level, its kick charge and
    its Pass press. `isHuman`, `inputOf`, `ctrlOf`, `setCtrl`, `levelOf` read it; `ringed(p)` is the man under a human's
    ring. `newMatch(u, c, { humans:[a, b], levels:[l0, l1] })` seats any mix: `[true, false]` is one player, `[false, true]`
    one player as the away side (the lone human sits in seat 0), `[true, true]` two player. Every user action is per side:
    the pass in hand and the long pass, the kick charge, Sprint on each side's own meter, Switch, Tackle, goal kicks and drop
    goals from the kicker's own slot. Duels run in their owner's frame through `toFrame`/`toWorld` (the kick frame): a team 1
    duel is a team 0 duel mirrored, Step Right is always the owner's right, and the outcomes land at the mirror. The surge
    after a Big Hit goes to the side that made it. A Block can take over a human's pressure pass too.
  - **Roles.** Balance terms are keyed by role, not team number: `cpuSide(t)` plays the CPU terms (cpuSpeed, cpuTackle, the
    intercept and turnover edges, the scrum pack's formula, the CPU jumper, the CPU kicker's spread) at its own level, which
    for a CPU side is the human's it plays against; a human side plays the human terms at the level it picked. Two player has
    no CPU terms at all. The scrum is a pack a side (each human's taps on its own slot; the stick plays no part) and the
    lineout a jumper a side. In two player an AI tackler reads `TWO.tackle` at the carrier's level (0.72 /
    0.80 / 0.88: the scoring lever) and an AI interceptor `cpuIntercept` at the passer's level, as the CPU does against a human.
    **AI v AI and the menu demo are now fair:** team 0 used to keep the human terms there because `team === 1` was the test for
    the CPU. `sim.mjs` is re-baselined below.
  - Checked by `tools/twoplayer.mjs` (717 asserts on seeds 1, 2 and 11, a paired mirrored-bot symmetry run with the set pieces
    contested and the chooser's hand driven through the real key and stick paths, a lock sweep under `--lock`, and the full gate
    under `--sym 400`); every one-player tool's output is byte-identical to `main` (3f11088) on the spec's golden set, `sim.mjs`
    alone moving, by the fairness change.
- **Full time stats** (2026-10-30). The full-time card keeps the score, who won and the tries, and adds both sides under that.
  Conversions, tackles and duels are made of attempted (2/3). Penalty Goals and Drop Goals show only when somebody
  attempted one. Duels belong to the side that played them, so a computer's column is a dash. Metres Made is ground
  gained with the ball, toward that side's try line, and it can be negative. Half time stays the score and the tries.
  Continue, Rematch and Second Half are still one press. A headless run, the menu demo and AI v AI do not open the card.
  New played championship results now also retain these user-side counters; older results keep their score and tries. Checked by `tools/postmatch.mjs`.
- Championship uses Six Nations table rules (4 a win, try bonus at 4+, losing bonus within 7, +3 Grand Slam)
  but not the name, crests or player names. Those are licensed, so a wider release needs a licence or made-up names.
  The chase between fixtures reads that table. It does not change the points.

- **Playtest fixes** (2026-10-17). Gordon played on his phone: scrums were lost on Normal, passing was flat with no
  gain, there was no way to step or dummy in open play, duels came too fast to react to, and nothing on screen said
  what to do. Six changes, each measured (Measured baseline, below):
  - **Scrums: Push alone drives the shove.** `scrumPush` used to scale the taps by the stick's direction (1 forward,
    0.55 at rest, 0.2 held back) and nothing on screen said so, so a thumb off the stick got 55% of its shove and a
    thumb still pulled back from chasing 20%; and a steal on Normal needed about 8 taps a second, while a phone thumb
    manages 5-7. Now the taps alone are the shove (`rate/1.25`: full shove at 5 a second, the most at about 6.5), the
    stick is not read, and the one penalty line is `SCRUM_DOM` 2.4m (from 2.0; the bar fills exactly there and the
    steal line sits half way), which keeps penalties on your own ball near where they were while steals rise. The
    levels are untouched. On Normal, 7 taps a second with a Good Hit and the thumb off the stick: your put-in kept
    100%, theirs stolen about a third (31-35%), no penalties against; a penalty on your own ball 7-13%. The rows
    with the stick at rest, forward and back are identical, on both sides and in both seats.
  - **Passing leads the receiver.** A pass used to be thrown at where the receiver stood, and while it was in the air he
    braked for it (the Chasers bug, on the attack), so a completed pass was caught about 5m behind the passer at 3.4
    m/s with 38% of catches standing; a thumb left on the stick dropped about 21 passes a match. Now the ball goes
    where he will be running on (`leadPass`: pick-up at 18 m/s² to top speed, half his sideways drift kept, capped
    0.4m behind the passer and never forward after the handling error), he runs onto it whatever the stick says
    (`runOnTarget`, with pursue; the stick takes over at the catch; a won Key Pass's sure pass is as it was), and the
    support slots lead upfield while the ball is in the air so the line keeps running. The CPU's receivers run on
    at 0.65 of top speed (`RUNON.cpu`, the balance lever); the Key Pass runner box is 7.5m (from 6). Your passes are
    now caught about 2.6m behind the passer at 5.7 m/s, 4% standing, 0–0.17 dropped a match; the CPU's at about
    5 m/s. More tries are scored at every level with the win rates held on Easy and Normal; two player rises to
    about 9.4 tries a match (the investigation's estimate was 8.5; accepted; `TWO.tackle` is the lever to pull it back); the Tackle duel got rare (about 0.15 a
    match from 0.6) until its trigger was retuned later the same day, below; AI v AI scores more too (sim.mjs re-baselined below).
  - **Side Step and Dummy, on the stick.** The old open-play step was a turn-rate test (`p.turn`) that a single flick on
    the floating stick could never reach, and most of its 53 fires a match came on the first step after a catch. It is
    gone. **Side Step** is one sharp flick across the run near a tackler (within 4m): x0.65 tackle odds for 0.35s and a
    5 m/s dart along the stick, with a 1.25s cooldown, tagged Side Step. **Dummy** is a quick pull back and push on
    along the run with the ring on a teammate: the nearest AI defender ahead (1.5-9m) buys it 90 / 75 / 60% of the time
    by your level and drifts onto the man in the ring for 0.6s, wrong-footed and unable to tackle for 0.4s (tagged
    Dummy, or Not Fooled); you keep the pace you had before the pull; 2.5s cooldown, kept on the carrier at the match
    clock (a lifted thumb clears the gesture's shape, never the cooldown). No new button; both are
    world-relative (`gestureStep`, per human slot), so keys, pads and either seat read the same: a fresh across key is
    a flick, and on keys the pull must be the back key itself (forward let go and pressed again is not a Dummy). The
    CPU dummies on Hard only, about 4 a match, never selling your ringed man, and draws nothing in AI v AI. Every
    lever is in `MOVES`, beside `CONTACT`. The Key Pass duel keeps its small-button Dummy.
  - **Duels start in slow motion** (Gordon: they came too fast to react to; his choice "slow mo with longer slow for easy
    v hard"). After the slide-in the run-in plays at 0.4x for 1.2 / 0.9 / 0.6s of real time by the timer's level, then
    ramps to full speed (`DUEL_SLOW`: a 0.10s scene ramp, done 0.03s before the ring opens), so the gold window, the
    tells and the verdict are untouched in scene time: the scene clock steps whole frames, held back by an
    accumulator, and the drawing adds the fraction back so the motion is smooth. A bot acting on the scene clock sees
    exactly the duel it always saw (`bot.mjs` 60 a level at SEED 1 is byte-identical with and without it, `frozen`
    aside); a person gets real time to read which duel it is. The ring now opens about 1.6 / 1.5 / 1.35s after the cut
    (Easy / Normal / Hard) instead of 0.84 / 0.89 / 0.93; Easy's early ring clips its slow phase to about 1.1s on a Get
    Past. Resume before the ring opens starts the slow phase again from there. Instant mode has no close-up. Measured
    with a modelled human under Measured baseline: a player who needs 0.6s to get his bearings goes from 27% to 70% of
    Normal duels, a child needing 0.8s from 8% to 71%, and the bots don't move.
  - **The Tackle duel comes up often again** (Gordon: "The tackle duel should be as before - it's the time not the frequency
    that was the challenge. Otherwise gameplay becomes too one dimensional", then "Tackling happens often in a real game so
    should here too"). The led pass had the CPU's receivers reaching your line at pace with team-mates level, and the duel
    fell from 0.6 to 0.15 a match: its trigger wanted the carrier 0.5s on the ball and nobody else of yours within 10m
    unless a metre behind him. Now (`TDUEL`) the carrier needs 0.3s on the ball and the last-defender test is "no other
    standing man of yours goal-side of him within 7m" (a man level with him or behind him is not between him and the
    line); front-on (your man goal-side of him by 0.5m, 2.9-6m off, your stick toward him) and the rest are as they were.
    It fires 1.7 / 1.8 / 1.8 a match (Easy / Normal / Hard), about as often as Get Past (1.7 / 1.8 / 1.4), from 0.09 /
    0.14 / 0.19, with wins moving -0.6 / +0.2 / -0.4. Total duels go from 3.1 / 3.8 / 3.6 a match back to the 4.7 / 5.2 /
    5.0 the game had before the led pass, and the frozen time with them, 8.3 / 9.5 / 8.3s to 12.3 / 13.0 / 11.5s, each
    duel now carrying its slow run-in; `DUEL_GAP` (30s) and the per-half cap are the levers if that is too much. The
    measurements and the sweep are under Measured baseline.
  - **Drop Goal is offered whenever the kick is viable** (Gordon: "Same for drop kick should snap to the 3d version if kick
    is between the posts and therefore viable"). The label no longer asks whether a late strike would get away from the
    chargers: it is in range and in front, judged where the 0.20s hold will leave him, or it is Kick. The chargers in the
    close-up (`rushersOf`, `blockedBy`) are untouched, so a drop taken with a man on you is smothered. On Normal the label
    is now on for all of the time the bot carries in range (8.6 spells a match, from 2.3); a bot that holds B the instant
    it appears takes 9.2 drops a match with 15% made and 63% smothered, one that waits for 5m of space 2.2 a match with
    45% made and 28% charged down, against 2.3 a match at 59% made and nothing blocked under the old label. The CPU's own
    drops are unchanged.
  - **Hints** (Gordon's "Close-Ups and Key Moves"). A card in the top corner (Player 1's top-left, Player 2's top-right
    in his colour) names each close-up and its one control for the device in use: every duel from the cut to the
    verdict (the chooser's card to his lock in two player), the scrum to its result ("Your Ball" or "Steal Their
    Ball": Push, Hit on Set; Push, Then Tap Fast), the lineout to the catch (Jump, Ball Halfway), a goal kick or drop
    goal from the cut-in to the strike (under the wind chip, no tick, as it sits in the stick zone), and once a match
    each in open play for three seconds, four seconds apart: Long Pass, Sprint, Side Step, Dummy, Offload, Drop Goal,
    when the chance is there. The chip is the on-screen button's own look with a keycap or pad glyph badge for the
    device, so a keyboard player reads J or A D and a controller the diamond's lit dot. A 44px tick on the card turns
    that seat's Hints off; the home has a fourth row, Hints On | Off, under Sound; the pause card a switch each (two in
    two player); the join cards a tick each; the penalty card a tick and, while Hints are on, a subline under each
    choice (3 Points or Out of Range, Lineout Upfield, Play On Now). Every word is Title Case; every duel card is one
    row, measured not to cover a figure or the ring at 667x375 up to 932x430 (`hints.mjs` pins it over bot matches).
    Nothing random is drawn and `dropZone` is never run again: the open-play triggers read the labels the HUD computed.
  - **A first-time tutorial** (Gordon's "Pause and Step Through"). The first time each duel kind, the scrum, the lineout,
    a goal kick and a drop goal comes up on this device, with Hints on, the close-up holds its first frame under a
    card: "Get Past: Beat the Last Man", then the control and its timing for the device ("Flick the Stick Away From
    Him When the Ring Turns Gold"; "Tap A or D" on a keyboard with A and D drawn as keycaps, as the hint chips do (every
    key a card names is a keycap, so Player 2's / and . never read as a full stop and a typo), "the Bottom Button" on a
    pad, Player 2's own keys in two player). Skip | Next, then Play, balanced 44px buttons; a tap anywhere, or the pass key or button, advances;
    either player can skip; the world and the clock are frozen and nothing is judged. The chosen rule: it shows while
    that seat's Hints are On (Hints Off is one switch for both), and the moment is remembered either way, per device,
    in `settings.tut`, so the old `duelSeen` and `kickSeen` flags are gone: the first-duel window aid (+0.08s) now
    comes once per duel kind, keyed off the same memory (the first-kick path aid for a goal kick and a drop did too,
    until 2026-11-11, when Normal and Hard stopped getting it). Nothing replays them: Replay Tutorial, which only forgot them (a press showed nothing until each close-up's
    next first time), left How to Play on 2026-11-09, and `tutReset` stays for the tools. A drop goal's thumb
    still down carries over Play as at the press; one lifted under the card needs a fresh press.
- **Phone landscape** (2026-10-30). The fan, Sprint-as-hold and the resting stick at 96, H−118 with no inset stay as
  they are. Four things that were fiddly on a phone, each checked rather than redesigned:
  - **Safe area.** The stick zone starts after the left inset and stops at the home indicator, and its right edge stays
    at 52% so it never reaches the buttons. The resting stick moves in only when the notch would cover the ring (left
    inset 59: centre at 129, the ring 8px clear) and lifts only when the home indicator would (a 21px one does not; it
    already cleared it). On-pitch tags keep today's clamp when the insets are 0, and step in with the buttons when the
    right inset is 59 (200px clear becomes 239).
  - **Near misses.** A tap that misses a button and lands on the pitch, within 12px of a button's circle, goes to the
    nearest one. The gap between Kick and Sprint is 17px between the circles, so a thumb that lands in it now hits one
    of them. A direct hit is unchanged, and Sprint takes none of these while it is hidden in a close-up. The pause
    glyph stays 44px; its hit target grows inward, off the corner.
  - **A coalesced flick.** Chrome can deliver a fast Side Step as one move whose last sample is back in the dead zone.
    The peak across the run is what the Side Step reads; the run itself still follows where the thumb is now. A move
    with no intermediate samples is unchanged, and so is every step the tools drive by setting the stick directly.
  - **Short landscape and turning upright.** Under 420px tall (a phone in Safari, sideways) the home settings sit in
    two columns, labels above the controls, so Half, Difficulty, Sound and Hints fit on a 320px-tall screen with a
    21px home indicator and every control stays 44px (the headlines home replaced that screen on 2026-11-08: Home, Fit,
    has how it fits 320px tall now, measured in Chromium by `tools/home.mjs`). The scorebug tightens from about 65px to about 45px. Turning the
    phone upright still pauses, and now also lets go of the stick and the buttons, so a cancel that arrives late cannot
    leave the ring on.
- **A first-match coach** (2026-10-30). Coach Tips starts On. The first time Pass, Tackle, an offload (Pass pulsing in a
  Soft or a Wrap), Sprint or a side-step window comes up, one short line shows on the banner and play carries on. Each
  line once per device, one at a time, kept in `settings.tips` inside `tryline.v1`. Headless, auto and demo matches stay
  quiet. The first duel and the first goal kick keep the tutorial card and the hints card (the first-kick path went on
  2026-11-11). With
  Hints off and no card up, the first duel also gets "Wait for gold, then go". The home row turns Coach Tips off.
- **Support on the open shoulder** (2026-10-31). One runner is held on the open shoulder, still behind the ball. The
  open shoulder is the side the nearest defender up on the carrier is not standing on; with him head-on, it is the side
  with more room to the touchline. He starts 5m wide and 2.6m behind (`SUPPORT`), and slides wider along that shoulder,
  then a little deeper, while a defender is within 5m of the spot. He stays behind the ball and inside the Key Pass box
  (4–12m wide, at most 6.4m behind). The rest of the line stays on the flat shelf. A set piece keeps that shelf. The pass
  ring is white when the man it is on is free and tints (`#ff8466`) when a defender is within 5m of him, so a pass is a
  read. A long pass stays gold, with that tint drawn inside the gold when the further man is marked. The stick still
  chooses the man. The CPU's refusal of a pass into pressure is unchanged.
  Checked with `bot.mjs`, 24 matches a difficulty at SEED 1, 4-minute halves, duels live, against the same run before
  the change. Key Passes a match went 0.50 → 0.54 on Easy, 0.46 → 0.42 on Normal and 0.25 → 0.58 on Hard. The runner
  is placed inside the 7.5m box. Easy and Normal stayed in the same band; Hard rose by about a third of a duel a
  match. Tries (you–CPU) went 9.0–0.5 → 8.5–0.2 on Easy (24 wins from 24), 6.6–1.1 → 5.5–1.1 on Normal (20 wins from
  24) and 3.0–2.9 → 2.5–1.8 on Hard (13 wins → 16).
- **The home tidied** (2026-11-11). The owner: "Menu could do with tidying up too. Larger boxes: Continue, Match, Career, Skill
  Games, Settings. With my team info on the left with games/form and trophy cabinet there too", and on the wireframe: "Make the
  'my team' area larger and reduce the size of the trophy area" and "This allows the my team element to stand out once we have
  super fan / supporter tier". His answers: Match opens Quick Match | Competitions; Continue picks up what is under way and says what,
  else reads Play and starts a Quick Match with My Team set and the Opponent ready to change; Add Your Team lives in My Team's box (and
  the team screen's Mine). Skills Mini Games became Skill Games everywhere it shows (the store copy and support page too), the keys and
  saves unchanged. As built: the headlines' bar, its saved headline (`settings.hl`, dropped as a save loads) and the top row are
  gone; My Team's last-season record line under Play gave way to the games played as My Team (its league line stays in the box);
  the tagline (Mobile Rugby · Sevens) went with the stacked logo, the wordmark now on one line. A Super Fan whose My Team is another
  club sees the plain box (the theme follows My Team's club), and Continue keeps the floodlight's yellow for a Super Fan too (it was
  filled with the kit); the country's record is kept and read out, not drawn. Home, above.
- **Home wording** (2026-11-09). The owner, after seeing the headlines: "what's the difference between 'quick match' and a
  game?", so the first headline is **Quick Match** and its panel one big **Play**; "change training to 'Skills Mini Games' -
  more compelling", so the drills' headline and card say **Skills Mini Games**, and Back to Skills where a half row has no room
  for it (the career's Train keeps its name); "take out 2 player from the menu. doesn't work for mobile", so 2 Players has no
  home button on any device, the mode itself kept; and "instead of 'import data' change to 'add your team'", so the home's
  button and the team screen's card, one flow, are both **Add Your Team**, in the store copy too. The saved headline keys stay
  `'game'` and `'drills'`, so every save opens where it did.
- **The pack ahead wins the ball** (2026-11-09). Gordon: "if a team wins a scrum, they should also win possession". The
  feeding pack used to keep the ball unless the other got 1.2m up the bar, so a pack could be ahead on the bar, lose the
  ball and hear Scrum Won said for the other side. Now the ball goes to whichever pack is ahead of the bar's middle when
  the scrum ends, and that middle is the line that decides it: the feeding pack starts `SCRUM_HEAD` 1.2m ahead of it, so
  the bar leans the feeder's way from Crouch, a ball by one side's name shows whose ball it is as the shove stands, and
  the corner tag names the winner once it is won. Dead level, nearer the line than `SCRUM_TIE` (5cm), is the feeder's.
  Against the Head when the other pack ends ahead, Go-Forward Ball past 0.8m gained, Scrum Won otherwise, each said for
  the side with the ball. `SCRUM_DOM`, the Pushover, the never-pushed rule and the physics are as they were; each half of
  the bar fills at its own pack's penalty line. The packs on screen show the shove from the line as well, not from the
  mark (`scrumShown`, from review): level on the line they meet in the middle, and they lean the way of the pack ahead,
  each side stretched so a penalty lands where it always did. Before, on their put-in your pack could be seen driving
  theirs back up to 1.2m while the ball went to them. `autoScrum` (AI v AI, the demo, the balance tools) is untouched,
  and the Driving drill's line is the mark, so its bar, its packs and its scoring read as before. Possession by the sign
  of the shove alone, or a bigger feeder's edge, was measured and turned down (duels.mjs's cells, Farnham v Haslemere,
  300 a cell, SEED 1):

  | Variant | Normal 7 a second + hit: own kept / penalty on own | Steals Easy / Normal / Hard (7 + hit) | Hard 6 + hit | Normal 7, no hit | Normal 8 + hit: penalty on own |
  |---|---|---|---|---|---|
  | Before (steal line 1.2m) | 100 / 2.3 | 67.7 / 26.7 / 12.0 | 0.3 | 0 | 16.7 |
  | By sign, edge 0.08 | 100 / 2.3 | 100 / 97.3 / 79.3 | 50 | 46.7 | 16.7 |
  | By sign, edge 0.30 | 100 / 66.3 | 78 / 42.3 / 14 | 0.3 | 0 | 88.3 |
  | By sign, the feeder 1.1m up at Set | 100 / 70.7 | 76.3 / 33.3 / 13 | 0 | 0 | 91.7 |
  | By sign, a 0.25 hold for the feeder | 100 / 3.0 | 87 / 48.7 / 32.7 | 7.7 | 28.7 | 19.7 |
  | **The line 1.2m on, shown on the bar** | **100 / 2.3** | **63.7 / 24.7 / 9.7** | **0** | **0** | **16.7** |

  A bigger edge, or a head start in the shove itself, puts the feeder 1.1-1.2m nearer its own penalty line, so penalties
  on your own ball go from 2% to 66-92%; the hold makes the Good Hit irrelevant (steals with no hit 20-35%). The line on
  the bar keeps every pinned rate, 2-4 points fewer steals than before from the dead-level band: `setpieces.mjs` (ENG v
  FRA) Normal 7 a second with a hit steals 32% (35% before), 8 a second 46% (49%), Easy and Hard at 7 63% and 15% (67%
  and 17%). Kids (start of the scale) keeps its own put-in at every row as before and steals at 4 a second late 32% (39%),
  4 with a hit 96% (98%), 5 late 87% (91%), and 100% from 5 with a hit up, as before. Two player at levels Normal and Normal, Player 1's put-in at 5 to 8
  taps a second each, and 7 v 6, 8 v 6, 8 v 7 either way: the feeder keeps 100%, before and after.

## Controls

| | With the ball | Without it |
|---|---|---|
| Stick | Run. It never makes a runner's move | Run. In a ruck, place the teammate who will pick the ball up. Pass, Kick and Tackle stay dead until it is out |
| Big button, in the corner | Pass to the ringed teammate. A tap is a short pass to the nearest man on your side; the ring is white when he is free and tints when a defender is on him. Hold for a longer pass: the length fills round your man and the ring steps out man by man, gold once it is past the nearest (it throws itself at 0.75s), with the tint inside the gold when that man is marked. Tilt to pick a side. Held in a tackle it reads Offload on the press, when a man is within 9m, and pulses. At a goal kick, hold to power and let go in the gold | Tackle: a dive at a carrier within 2.8m, an Ankle Tap from behind, a join on a carrier already held. It is dim when a press would do nothing |
| Kick, over it | Hold to power a kick, release to kick. A tap is a chip. In range it reads Drop Goal: hold it 0.2s for the close-up | Switch to the man in the dashed ring: the defender nearest the ball, or the next one if that is already you. If your man is behind the ball, the nearest teammate still in front. It pulses when he can still meet the ball |
| Skill, on its left | Tap it for a runner's move (below): the stick says which, and the button reads it. It is dimmed a little while the last one cools and in a tackle | In its place still, faded, and it does nothing at all. Away in a close-up |
| The stick's outer ring | Sprint: a burst of speed (x1.03 to x1.06 with the ball, by level) for as long as the thumb is out there. The ring is the meter: it drains while you sprint (and through the ease-out after) and refills when you stop | Run a man down (x1.25, x1.20 on Hard). It never changes who you run. A key's or a controller's Sprint does: a press moves the ring to the man best placed to chase if yours is down or over 4m further off |

**The phone's three buttons (2026-12-28, 1.46).** The owner: "Three button for mobile app pleas". They stand in the bottom right corner (`.act`, `styles.css`), in the same places through open play and every close-up: the big button, 74px and the only one in solid yellow; Kick or Switch, and any close-up's second job, over it; Skill on its left. Those two are 54px. "Keep the skill button there, but faded if not in possession, so that the layout remains familiar" (27 December). A close-up shows only the buttons with a job, each in its place, and so does a Skill Game. A miss within 12px of a button goes to the one whose edge is nearest (`nearestAct`, `src/input-touch.js`). A finger's press is for the word on the button as it went down, as a controller's is (`touchDoes`): a Pass whose ball is lost under the thumb is no Tackle, and a Kick no Switch, held or let go. With a key or a controller in use none of them is on the screen, nor the stick: a small line in the corner has the energy and any unusual job, with its badge. The first touch brings them back.

Keyboard: arrows or WASD, J, K, L (Sprint), P to pause. I with a direction key is a runner's move, and I by itself a Dummy; two quick presses of the direction keys make one too, as before (the only way on half a shared keyboard, which has no I). J tapped is a short pass; held longer, a longer pass. At a goal kick the arrows steer and J is Kick; K held is Drop Goal.

**A controller's buttons (2026-12-27, 1.41).** The owner: "L1 should be change player. Triggers are either R1 or L2 or R2 should be sprint, that's fine. X to be switch or pass. Circle to be tackle. And we need to think about kick. I think that should be triangle", and by pop-up "Square for the longer pass". By position, so any make of pad is the same: X is the bottom button, Circle the right, Square the left, Triangle the top. The left stick or the d-pad runs, in every row. Options (Start) pauses, Share turns the hints off and on. Switch is changing player, as the button on the screen says it.

<!-- controls: tools/controls.mjs reads this table and presses every cell -->

| When | X | Circle | Square | Triangle | L1 | R1, L2, R2 | Right stick |
|---|---|---|---|---|---|---|---|
| You have the ball | Pass | None | Long Pass | Kick | None | Sprint | Skill |
| In range of the posts | Pass | None | Long Pass | Drop Goal | None | Sprint | Skill |
| Held in a tackle | Offload | None | Offload | Maul | None | Sprint | None |
| Your pass in the air | None | None | None | None | None | Sprint | None |
| They have the ball | Switch | Tackle | None | None | Switch | Sprint | None |
| A loose ball | Switch | Tackle | None | None | Switch | Sprint | None |
| Pro Mode, a team-mate has it | Call for Ball | None | None | None | None | Sprint | None |
| Pro Mode, they have it | Tackle | Tackle | None | None | None | Sprint | None |
| A ruck, a kick-off | None | None | None | None | None | Sprint | None |
| Get Past | None | None | None | None | None | None | None |
| Key Pass | Pass | None | None | Dummy | None | None | None |
| Tackle, close up | Tackle | Tackle | None | None | None | None | None |
| Block | Block | Block | None | None | None | None | None |
| 2 Players, they defend your pass | None | None | None | Dummy | None | None | None |
| Scrum, your ball | Push | None | None | None | None | None | None |
| Scrum, their ball | Push | Push | None | None | None | None | None |
| Lineout, your throw | Jump | None | None | None | None | None | None |
| Lineout, their throw | Jump | Jump | None | None | None | None | None |
| Maul, your ball | Push | None | None | None | None | None | None |
| Maul, their ball | Push | Push | None | None | None | None | None |
| Conversion or penalty kick | Kick | None | None | Kick | None | None | None |
| Drop goal, close up | None | None | None | Kick | None | None | None |
| Their kick | Skip | Skip | None | Skip | None | None | None |
| The tutorial's card | Next | Next | None | None | None | None | None |
| A Skill Game with a button of its own | Big Button | Big Button | None | None | None | Sprint | None |

- **In a close-up** X is the big button and Triangle the small one, Circle is the big one too when the ball is theirs, and a verdict on the screen is skipped by any of the three. The stick or the d-pad steps, guards, steers and aims there, as before.
- **The penalty card, the pause card and every menu** are as they were: X chooses, Circle is Back (Resume on the pause card), the shoulders jump a country on the team screen, Square and Triangle lift the ring there. **Watch How**: X presses its Skip, Options skips too, and nothing else ends it.
- **A press keeps the job it was pressed for** (`padDoes`, `padPress`, `padLift`, `src/input-devices.js`). A Pass whose ball is lost under the thumb is not a change of player, and if the ball changes hands in the very step it is pressed it does nothing. A release always reaches what its press began. Two buttons with one job (X, then Square) never hold each other up: the later has it. Sprint lasts while any of its three is down.
- **Square, the longer pass**: the second man out at once, on the side the stick tilts, and further out man by man while it is held, as a hold of X goes (`passPlan`, `src/passing.js`). With the stick level it goes to the usual side if there is a second man there, else to the other. With one man that side, he gets it. Holding X still lengthens a pass as it did.
- **A pad no browser maps**, of a make with an order of its own, has its first two buttons and its left stick only, as before: they do what the big and the small button on the screen do.

(Any computer browser with the Gamepad API.) Press any button to connect it.

Two player on one keyboard: Player 1 W A S D with F G H (Pass, Kick, Sprint), Player 2 the arrows with / . , (or Numpad 1 2 3). A controller takes a seat with one press on the join screen, and the other seat keeps the solo map. The Pass key (F or /) is also Tackle, Push at a scrum, Jump at a lineout and the goal kick (hold it, let go in the gold); it holds for a longer pass. The Kick key (G or .) is also Switch, Drop Goal (hold it in range) and Dummy. Sprint (H or ,) is a hold on that side's own meter. P, Escape or Start pauses from either seat. In a duel the other player guards, drifts or steps with his run keys or stick before the ring opens, or presses Kick for a Dummy as the passer. On the menus and cards in two player W A S D and the arrows move the ring, F and / press, G, . and Escape go back; a pad's stick, bottom and right buttons do the same. The join screen's legend lights each key while it is held: a laptop keyboard that can't hold both players' keys at once shows it there, and a second USB keyboard fixes the rollover (the browser can't tell keyboards apart, so nothing needs setting).

Controllers need HTTPS or localhost (the Gamepad API is off on an insecure page), and a pad shows up only after a press. A pad press can't start the sound; any key or click does. Steam's desktop layout can turn a pad into arrow keys and Escape, which would drive Player 2's half and pause the match: turn Steam Input off for the browser.

**The runner's moves (2026-12-24; one flick since 2026-12-27).** They were two quick pushes of the stick. The owner, three days on: "I've been trying to play on mobile with a double flick for the special moves and it's not working. So I've been thinking about whether we need to use another button, so a button and a direction to denote a skill." From pictures he chose a **Move** button, flicked by the right thumb while the left one steers; on a controller the right stick. Directions are the runner's own whichever camera is on: up is toward the line he attacks, right is his right. On Top and in Two Player he runs across the screen, so his up is across it: a flick is read by where it points on the screen and turned as the running stick is (`runWay`, `src/running-moves.js`). On a phone the flick did not work for him, and since 1.46 it is one tap of Skill, and the running stick says which.

| A controller's flick, or I with a key | Move | What it does | What it costs |
|---|---|---|---|
| Up, the way he runs | Goose Step | A stutter, then a burst (x1.10 for 0.9s). A defender chasing or coming across may be left at half pace for 0.6s, more often with more Pace | A tackler square in front is not fooled, and holds x1.25 in the stutter |
| Down | Hand-Off | For half a second a tackle from the front or side holds x0.6, less 0.06 for each point of Power over theirs. One he breaks is a Hand-Off and he keeps his pace | Nothing from behind (x1.2). A little slower with the arm out, and x1.2 for 0.4s if nobody came |
| Left or right | Side Step, that way | A dart to that side: tackles hold x0.65 for 0.35s, and a man committed on his line may be left standing | Slower for half a second. Into a man on that side it is worth much less |
| A tap; the right stick pressed in; I alone | Dummy | Shows a pass to the nearest team-mate on the side where it would do most: with one on each side, the one that takes the man in front further off his line. The nearest defender ahead may go with it | Nobody to show it to, or he isn't fooled: slower and x1.15 to tackle for half a second |

- **The Skill button** (`src/input-touch.js`) works only while your man has the ball in open play. Without it, it stays there faded to a third, holds nothing and lets a finger through to whatever is under it. One tap, made as the finger lands: the stick sideways, a Side Step that way; a man within reach in front, a Hand-Off; straight on, a Goose Step; at rest or pulled back, a Dummy. The button reads the move first. It works while another thumb steers and sprints. A second finger on it, a pause, a close-up or the ball gone make nothing.
- **The right stick** counts past 0.6 of its way, once, and must come back inside 0.35 before the next. One held over from a card or a close-up is not a flick. Pressing it in is the Dummy: the simplest thing a thumb already on it can do.
- **The keyboard** has I with a direction key, pressed while I is down or up to 0.15s before it. The run goes on; the key back toward his own line does not turn him round. Two quick presses are as they were: the first no longer than 0.22s, the second within 0.25s of its end (0.30s and 0.40s on Kids and Minis), read once a step.
- **Steering never makes a move now**, on any device: the stick, a swiping thumb and the d-pad only run. The two readers that told a thumb's pushes from its steering (`runThumb`, 24 and 25 December) are gone with the double push. A flick in his first 0.1s on the ball waits for it to pass.
- **One at a time.** 1.5s between moves, whichever they are; Skill is dimmed a little meanwhile, clearly less than without the ball. He runs on with the pace he has. After two presses of the keys that is the pace he had as he began, or as he let go of them for it (up to 0.25s, 0.40s on Kids and Minis), and no more. At first he took his best pace of the last 0.6s, which gave back what a swerve or a knock had just cost him, whether the move worked or not.
- **They fade a little.** The owner, 24 Dec 2026: "All skill moves should have slightly decreasing effectiveness over time during the match". What each of the six gains shrinks steadily with the share of the match played, by up to 3% on Juniors, 12% on Adults and 18% on Professional at full time (`fade`). Half time does not reset it, a half's Last Play counts as that half's end, and extra time stays at the full-time level. The Side Step's dart does most of its work, so it loses only x0.6 of that (`step.tire`): losing all of it, the whole move faded twice as fast as the others. In Two Player both sides fade alike. Two points are inferred, not his words: that the size follows the difficulty, and that only gains fade, so a move that fails never costs more late on. Kids, Minis and the Skill Games have no fade.
- **A Goose Step they have just seen.** The owner, the same day: "Goose step yes fall but depending on difficulty". Computer-run defenders within 20m of a Goose Step are wary of another for 6s: they fall for it 0.9 as often on Juniors, 0.25 on Adults and 0.1 on Professional, and he gets all, a quarter or none of the burst (`wary`). It is that move only, forgotten at half time and in a new match, and off for Kids, Minis and the Skill Games. The two rules multiply, so a fresh Goose Step late in a match still keeps at least 82% of its worth.
- **His word** ("Goose Step", "Not Fooled" and the rest) stands clear of the marker of the runner you steer, on every camera, by the rules the possession call uses. Two at once (Side Step, then Fend) never share a place. Once play stops a word stays where it was, as a restart moves him. `MOVES='{"run":{"words":false}}'` is the drawing before it, which `kits.mjs` uses for its older baseline.
- **Who has them.** Every level and every mode you carry the ball in (the owner, the same day: "Implement those controls for all"). Minis is tag rugby, so it has no Hand-Off ("Ok yes minis no handoff"): a flick back does nothing there, at no cost, and How to Play, the hints and the Skill button leave it out. The Skill Games the youngest play with tags have none either. On Kids and Minis every cost is halved (`mild`). Under rules with no fend (Junior in `src/data.js`, which no match plays yet) the Hand-Off is a gentle one: it keeps the nearest man off for 0.6s and nobody falls. The CPU makes none of them; its own step, its Hard dummy and the fend that happens by itself are as they were. In Two Player no draw ever wrong-foots the man the other player runs.
- **A steadier runner.** The old flick went off by itself about 20 times a match whenever a runner swerved near a tackler. Without it a player who makes no move would lose more often, so a computer-run defender's tackle on your ringed carrier now holds x0.87 as often (`feet`; x0.95 on Kids and Minis, whose thumbs rarely set the old flick off).
- **The levers** are `MOVES.run` in `src/duels.js`; the rules and the asking are `src/running-moves.js`. `MOVES='{"run":{"on":false}}'` is the old inputs for everyone, draw for draw. `RUN_MOVES=0.6 PROFILE=casual node tools/bot.mjs` plays a casual adult who uses them.

Measured on the first version (PR 99, two pushes of the stick, before the fade, the wariness and the pace fix above), with a casual adult (`PROFILE=casual`, 2-minute halves, 300 matches a cell, SEED 7). Used well is about 20 moves a match on Juniors and Adults and 15 on Professional:

| | Before | No moves | Used well |
|---|---|---|---|
| Juniors, won | 91 ± 2% | 90 ± 2% | 94 ± 1% |
| Juniors, tries | 2.54-0.25 | 2.67-0.27 | 3.33-0.22 |
| Adults, won | 69 ± 3% | 64 ± 3% | 77 ± 2% |
| Adults, tries | 1.70-0.74 | 1.78-0.80 | 2.28-0.71 |
| Professional, won | 16 ± 2% | 19 ± 2% | 23 ± 2% |
| Professional, tries | 0.51-1.94 | 0.69-1.90 | 0.81-1.83 |

The tackles made on his side fall with `feet`: 54 to 49% on Juniors, 62 to 55% on Adults, 70 to 62% on Professional. On Kids at the top of its scale, making no moves (`kidbots.mjs at 1 150`), the 6 year old wins 69 ± 4% (61 ± 4% before), the 7 to 8 year old 84 ± 3% (81 ± 3%) and the 10 year old 99 ± 1% (97 ± 1%). The table under this one has children who use the moves well. Pressed at random (120 Adults matches on an earlier tuning) the moves cost him tries.

Children who use the moves well, also on the first version (the children of `kidbots.mjs` making them as the casual adult does, 14 to 24 a match; 2-minute halves, 200 matches a cell). The ceiling is the top of the Kids scale. Minis is measured without the Hand-Off star:

| At the ceiling, won, and tries | Before | No moves | Used well |
|---|---|---|---|
| Kids, 6 year old | 62 ± 3%, 2.96-1.78 | 65 ± 3%, 3.10-1.76 | 65 ± 3%, 3.42-1.63 |
| Kids, 7 to 8 year old | 83 ± 3%, 3.33-0.68 | 86 ± 2%, 3.32-0.71 | 89 ± 2%, 4.04-0.62 |
| Kids, 10 year old | 98 ± 1%, 4.87-0.17 | 99 ± 1%, 3.93-0.13 | 100%, 5.08-0.12 |
| Minis, 6 year old | 67 ± 3%, 3.20-1.68 | 67 ± 3%, 3.03-1.84 | 75 ± 3%, 3.46-1.67 |
| Minis, 7 to 8 year old | 90 ± 2%, 3.42-0.70 | 87 ± 2%, 3.31-0.81 | 94 ± 2%, 3.94-0.78 |
| Minis, 10 year old | 99 ± 1%, 4.76-0.17 | 98 ± 1%, 3.94-0.14 | 100%, 4.97-0.12 |

Where every child starts (the bottom of the scale) each wins 97 to 100% with or without the moves, as before them.

**Pass length (2026-12-19).** The owner, after a game: "Pass mechanics - huge long passes happening at a tap. Tap should be near pass and longer hold longer pass to avoid unrealistic physics". A tap used to go to the teammate with the most space within 22m, so half the scripted player's taps on Adults went 14m or more and the longest 22m. Now how long you hold Pass sets how far it goes (`PASS_LEN` in `src/passing.js`):

- **A tap** (let go inside 0.18s) is a pass to the nearest teammate on the stick's side. With the stick level it is the free shoulder man's side, or else the nearest man's. He must be within 10m (Adults and Professional), 9.5m (Juniors) or 9m (Minis), plus 1.5m of give. Nobody that close is No Support, and a hold can still reach further. A Here! call keeps its man for one tap while he stays within that reach and 1m more.
- **A hold** builds the length from 0.18s, the tap's own window: from the nearest man out to 18m (Adults and Professional), 15m (Juniors) or 12m (Minis) at 0.75s, when it throws itself. The ring sits on the man whose distance best matches the length, never one more than 1.5m past it, so a medium hold finds the second man and a full one the far man. Past the nearest man it is the skip pass: the ring turns gold, a faint ring marks the man it skips and the button reads Long. Before, any hold past 0.18s jumped straight to the next man out, within 32m, and threw itself at 0.6s.
- **The meter.** As you hold, the length fills round your man from the top: a thick arc outside his ring on Top and the overhead views, an arc on the grass on Mid and the behind views. The Pass button fills too.
- **The CPU** keeps to the same lengths: the man it passes to, its long pass, the team plan's wide outlet and a Pro Mode teammate's pass to your player all stay inside the age's longest pass. Its longest on Adults went from 20m to 18m.
- **The Dummy** shows the pass and throws nothing, so the hold's length has no say in it: with nobody inside a tap's reach it still shows the pass to the man the ring used to pick, out to the age's longest pass (18m Adults, 15m Juniors, 12m Minis, as the CPU's Dummy: never a pass no full hold could throw), and its hint card shows for him too (`dummyTo`; the review of 2026-12-19 found a man 13m wide had stopped it, and a second review that the old 22m sold passes nobody could throw).
- **Kept as they were:** the skip pass's loop over the man it skips, its accuracy, knock-on and interception rules (an ordinary pass's arc stays low enough for a defender to take it anywhere in its flight, as the flat pass was); the catch gate (a press in the first 0.12s after a catch is kept and thrown as soon as that gate opens, to the man the ring was on); offloads (the press itself, never waiting for a hold, and a hold under way is cancelled by the tackle). Drills keep their own passing.

**How a pass looks (2026-12-19).** The owner: "Ball pass animation needs improving". Every pass used to fly at one pace whatever its length, 0.5m high. Now:

- **Pace follows the length**, from the old pace at 5m to 15% harder at 18m, so it still takes longer: at handling 3 a 5m pop takes about 0.39s, as before, and an 18m spin pass about 1.09s, before the lead. A Kids match is slower on its flight lever, as before.
- **A gentle arc**, 0.3m and 0.072m a metre: 0.66m over 5m, 1.02m over 10m, and never more than 1.15m (from about 12m). Thrown and caught at 1.1m, an ordinary pass then peaks at 2.25m, under the 2.3m a defender can reach, so it can be intercepted anywhere in its flight, as the flat 0.5m pass could. An uncapped arc (1.6m over 18m) took any pass over about 12.5m out of reach for the middle of its flight; the review of 2026-12-19 caught it (`PASS_LEN.top`). A skip pass keeps its own higher loop, and its own pass over the men in between.
- **The spin.** In the air the ball turns on its long axis, from 2.5 turns a second on a 5m pop to 6 at 18m: its seam rolls round, the laces show only while they face up and fade round the far side, and its nose drifts a touch (Top, the overhead views and the behind views).
- **The shadow** gets a soft edge that widens and fades as the ball climbs off it.
- **The follow-through.** For 0.3s after the ball leaves, the passer's arms sweep across his body to the target and on past it, fading (the code-drawn men on Top and the overhead views; on Mid the art's own pass pose plays, as before).

Measured with the scripted bot, 6 matches a row, 4-minute halves, SEED 3, `PASS_LEN` off (32643fa) then on. Distances are to the receiver when the ball leaves:

| | Before | After |
|---|---|---|
| Adults (Normal): your taps, median / longest | 14.3m / 22.1m | 6.9m / 11.5m |
| Adults: the CPU's passes, median / longest | 15.1m / 20.1m | 14.8m / 18.1m |
| Adults: a tap's flight, median | 0.85s | 0.44s |
| Juniors (Easy): your taps / the CPU's, longest | 22.0m / 20.0m | 11.6m / 15.1m |
| Minis: your taps / the CPU's, longest (few passes) | 20.9m / 18.9m | 10.6m / 11.7m |
| Adults: the bot's score, won | 41.5-6.5, 6 of 6 | 32.3-3.8, 6 of 6 |

These are bot figures, measured before the arc's cap (`PASS_LEN.top`), which moves the matches a long ordinary pass is thrown in. **Not measured:** how the hold feels under a thumb on a phone, whether 0.75s to a full hold is right for a child, the follow-through on a real screen, and a human's results. With `on` false (`PASS_LEN='{"on":false}'` in the harness) the game plays exactly as 32643fa, draw for draw. `node tools/pass-length.mjs` checks all of this (tools/CHECKS.md).

Before the hold set the length, the long pass was checked with `bot.mjs`, 36 matches a difficulty at SEED 1 and again at SEED 2 (72 matches, 4-minute halves, duels live). Wins were 100% / 84.7% / 55.6% (Easy / Normal / Hard), against 99.0 / 87.8 / 52.0 in the measured table below. The scripted player still taps, so every long pass in that run was the CPU's: about 2.6 / 3.4 / 3.5 a match.

### How to Play (2026-11-09)

Since 1.46 the picture has the three buttons in their corner and the stick with its outer ring. Beside the ring are Run and Outer Ring: Sprint. Each
button's jobs are in a row beside it: Kick's Tap Chip, Switch and Drop Goal at the top, Pass's five under them, Skill's four at the bottom. On a phone
Skill's say what the stick is doing (Straight On, To a Side, In Reach, At Rest) over "Tap Skill: the Stick Says Which"; with keys or a controller, the way
to push. The picture is smaller up to 380px tall and up to 600 wide (`--s`), and on a desk; the pause button is smaller up to 460 tall. The Controller
row has nine parts, by place, on two lines; in a window up to 460px tall only the row of the device used last shows. What follows is how it first was, and
the rest of it.

Gordon: "'how to play' says 'repeat tutorial' but none ever shows. it's a block of text - better to show controls from a UI
perspective and leave it there". It is now a picture of the match screen sideways: the stick's ring and knob in its resting
corner and Sprint, Kick and Pass where `.act c/b/a` sit in play (the HUD's own offsets and sizes times `--s`: .8; .68 up to
380px tall, and on a desk up to 460; .6 on a desk up to 380), in their own colours, with the pause button top right. Beside
each part are its jobs as pills in its colour, one per job: the stick's Drag Run, Flick Across Side Step and Pull Back Dummy in
the knob's chalk; Kick's Tap Chip, Switch and Drop Goal, dark with a ring; Pass's Scrum Push, Lineout Jump, Hold Long Pass,
Tackle and Offload in gold; Pause. On a computer the stick reads Run, Tap Across Side Step and Tap Back Dummy, the hint card's
words for keys (Run's keys are in the row under it), and with a controller acting last (`body.dev-pad`) Flick Across and Pull
Back again; CSS swaps them, so they follow the device as it changes. A duel's own words (Block, and Dummy on Kick in a Key
Pass) stay with that duel's hint card, which names its button: the picture has no room for them at 667x375. Under it the scoring
strip (Try 5, Conversion 2, Penalty 3, Drop Goal 3), and on a computer or with a controller (`.desk-only`) two rows of keycaps
filled by `renderHowTo` from `KB.solo` and the hint chips' pad glyphs: W A S D (and the arrows, drawn by CSS, where the row
has room) Run, J Pass, K Kick, L Sprint, P Pause; the stick, bottom, right, shoulder and Start. Two Players stays off it, as on
the home. Back to Menu is the one button, a full row. It fits one screen with no scroll at 844x390 (an iPhone's insets too,
Back sitting on the home bar's inset) and 667x375, touch and desk, and at 640x360 and 740x360 (Android's common height),
812x375 with an iPhone X's insets and a controller on a Pro Max's 926x428; where the row of Pass's jobs reaches under the
stick's, the stick's sit higher than the ring's middle. At 568x320 it scrolls. Replay Tutorial went (it only emptied
`settings.tut`, so a press showed nothing), and with it every prose row: Hints, Tutorial, The Ball, Coach, Table, First
Matches, 50:22, Saving and Install & Offline. Nothing moved to Settings: no check or PWA flow needs the install line, since
Install Game, Offline Ready and Update Game are on the home. `node tools/howto.mjs` checks it.

### Close-ups

Scrums, lineouts, duels and goal kicks open a close-up: the pitch and the clock freeze while it runs.

- **Scrum:** the referee calls Crouch, Bind, Set. Press Push on Set for a good hit, then tap it fast. The taps alone
  are the shove, on every device and in both seats (see Decided, 2026-10-17). The scrum moves with your shove, and the
  ball comes out where it ends up. The middle of the bar is the line that decides the ball: the pack ahead of it when
  the scrum ends has the ball, the packs lean that pack's way, and a ball beside one side's name shows whose it is as
  the shove stands (see Decided, 2026-11-09). The side putting in starts 1.2m ahead (`SCRUM_HEAD`), so the bar and the
  packs lean its way from Crouch; drive them back past the line on their ball to steal it. Dead level, nearer the line
  than `SCRUM_TIE` (5cm), is the put-in's. Dominate to win a penalty (each half of the bar fills exactly at that pack's
  penalty line, `SCRUM_DOM` 2.4m from the mark), or a pushover try within 8m of their line. Not pushing at all loses the
  ball, nothing worse.
- **Lineout:** one jumper each in the middle. The hooker dummies, then throws. Press Jump so your jumper is at full
  height when the ball arrives. On their throw, beating their jumper to it is a steal.
- **Maul** (grown-up matches only): your carrier held in a Soft or Wrap tackle with a teammate within 4m, B reads Maul;
  press it and he binds on, Maul is called and the close-up opens. Bind, then Drive: tap Push to drive, the stick's up
  and down wheels it across the pitch. Over the line is a maul try, a metre or more is Use It, less is Held Up and a
  scrum to them. The CPU mauls too, more near your line, and you hold it up the same way. The numbers are in The maul,
  below.
- **Duels** fire at last-man moments, and only when you're running at the man. Steer away and none fires. There's
  at most one every 30s, never the same kind twice, 2–4 a half, plus one Last Play bonus after the hooter. Each one's
  run-in plays in slow motion after the slide-in (0.4x for 1.2 / 0.9 / 0.6s real by your level, `DUEL_SLOW`), ramping
  to full speed before the ring opens; the window itself is the length it always was. The Tackle duel wants the CPU
  carrier 0.3s on the ball, your ringed man goal-side of him by 0.5m and 2.9-6m off with your stick toward him, and no
  other standing man of yours goal-side of him within 7m (`TDUEL`; until 2026-10-17 the hold was 0.5s and the last-man
  test "nobody within 10m unless a metre behind him", which the led pass had made rare).

| Duel | When | You | Win |
|---|---|---|---|
| Get Past | You carry at the last defender | Flick the stick: Step Left / Step Right, against his shoulder (he may feint) | Line Break and a burst |
| Key Pass | A two-on-one with a support runner | Pass if he comes at you; Dummy if he drifts to your runner | Draw and Pass: a sure pass, and the runner gets the burst. Dummy: you go through the gap with the burst |
| Tackle | You're the last defender, front-on | Tackle as he arrives (he may step) | Big Hit: a dominant ruck, then Line Speed |
| Block | Their pressure pass crosses your man | Block on the real release, not the dummy | Intercepted (inner window) or Knocked Down |

A mistimed duel falls back to the odds the open game would have given, so a duel is never a trap. A tap after the
verdict skips the replay.

A won Get Past hands back with the tackler down where the close-up met him and your man just past him on his own run line,
0.5m on and at least 1m clear on the side he stepped to, and the burst's extra pace builds over 0.5s from the pace he ran in
at (`MOVES.past`; 19 December 2026, the owner after build 14: "Line breaks jolt the player too far forward from the line").
Before, he came back 1.3m on along the line to the tackler and 1.2m aside, 2.9 to 4.7m from where he went in and up to 4m
sideways, at full burst pace on the first step; now 2.0 to 3.1m, mostly straight on, with no step in his pace. The burst's
size and length are as before. `MOVES='{"past":{"on":false}}'` gives the old exit exactly.

Head to head, the other player is the man opposite, the chooser: he guards a shoulder in Get Past (at most a feint and back),
drifts or rushes in a Key Pass (a drift let go before the lock is a fake), makes one step as the carrier in a Tackle, and
dummies as the passer in a Block. The CPU's plan is drawn as in one player and runs until his first fresh input, so a still
hand defends as the CPU does. His hand shows live until the lock, `DUEL_LOCK` before the ring opens by the timer's level (0.40
Easy, 0.32 Normal, 0.24 Hard; the pump at 0.75s in a Block), and is fixed from there. The owner's timing is judged exactly as
against the CPU. The sweep that pins the leads is under Measured baseline.

### Hints and the tutorial

The hints card (`#hc0` top-left, `#hc1` top-right for Player 2) names the close-up and its control: the duel's name and
"Flick on Gold" / "Pass or Dummy On Gold" / "Tackle On Gold" / "Block On Gold" (the chooser's "Guard a Shoulder", "Drift
or Rush", "Step Left or Right", "Dummy: Tap It" in two player), the scrum's two rows, the lineout's one, the maul's two (Steer With the Stick, Steer on a keyboard; Tap Push to Drive), the kick cards
("Let Go in the Gold": Steer the Arrow, Hold It; "Before They Reach You": Steer, Let Go in the Gold), and the open-play
cards (Long Pass: Skips a Man, Hold It, or on a controller its own button, Tap It; Sprint: Hold It; the runner's moves, with the Skill
chip and Flick Up, Flick Left and so on, by where it goes on the screen, the Right Stick on a controller and two quick presses on keys; Offload: As You're Tackled, Tap It; Drop Goal: In Range, Hold It), with
Step on Gold on a keyboard. A controller's badge is the button's place for the job it has at that moment (`padPlace`, `src/input-devices.js`). The tick on the card, the Hints row on the home, the pause card's switch, the join cards' ticks and
the penalty card's tick all set the same thing (`settings.hints`, or `settings.twoHints` by half in two player) and save
it as they are pressed. The card's limit is `min(340px, 50% - 116px)` from 12px in; in two player (`.hc.two`) the
scorebug's seat tags reach 116px either side of centre, so Player 1's limit is `50% - 140px` and Player 2's, 62px in by
the pause button, `50% - 190px`: 12px short of the tags from either side (it used to reach FRA at 683 wide), and a card
its limit binds wraps its rule and its row rather than spilling. On a keyboard or a controller the card is `badged`: its
rows start 7px lower so the keycap badges clear the rule line, and a chip with a two-keycap badge (A D, the arrows) or the
shoulder glyph pads out (`wide`, `mid`) so the badge never sits on its own label. The Step Left | Step Right plates flip
below the stick whenever their top would reach the card's bottom (`platesFloor`), not only the clock line, so a thumb a
little high on a phone no longer slides them under Flick on Gold. On the pause card Hints is a small switch beside Sound and
Commentary (26 Dec 2026), one for each player in two player. The tutorial card (`#m-tut`) holds the first close-up of each kind on this
device: Skip | Next, then Play; while it holds, two player re-centres only the owner's stick (as the grace does), so the
chooser's push during the card counts on a pad as it does on keys. The words are
pinned by `hints.mjs` and `tutorial.mjs`.

### Contact

Every number here is in six one-line constants in `index.html`, `CONTACT`, `RUCK`, `SPRINT`, `RUNON` (passing),
`MOVES` (the Side Step, the Dummy and a won Get Past's hand-back) and `TDUEL` (the Tackle duel's trigger), and the harness overrides them from the environment:
`CONTACT='{"bind":0.3}' SPRINT='{"mul":[1.25,1.25,1.2]}' RUNON='{"cpu":0.6}' MOVES='{"step":{"push":4}}' TDUEL='{"hold":0.5}' node tools/bot.mjs`.
Arrays are by level (Easy, Normal, Hard). New engine code reads the two-player shims (`isHuman`, `inputOf`, `ctrlOf`,
`levelOf`, `setCtrl`), never `team === 0` or `M.ctrl`, so a second human seat slots in without a rewrite.

- **Commit.** An AI defender commits within 1.5m of the carrier; your ringed man commits automatically within 1.35m
  (0.58 / 0.42 / 0.42 by level) and dives on Tackle within 2.8m (0.66 within 1.7m, 0.50 beyond). The roll is drawn at
  the commit: `tackleChance` as before, x1.10 side-on, x0.75 from behind, x0.65 (`MOVES.step.odds`) against a stepping
  carrier (0.35s after a Side Step, his or the AI's). The first
  man to commit takes the carrier; nobody else rolls while he is bound. A dive from more than 0.3m behind is an
  **Ankle Tap**, a flat 0.55 and always Soft.
- **The tier,** if it sticks: **Big Hit** 0.14, +0.04 a power point, +0.03 front-on with closing speed over 6 m/s,
  +0.08 for a dive within 1.7m, +0.10 for a sprinting tackler, +0.03 for the CPU on Hard (-0.03 on Easy); **Soft**
  0.22, +0.25 from behind, +0.08 against a carrier over 7 m/s, -0.04 a power point; **Wrap** is the rest.
- **The bind** lasts 0.25s. The carrier runs down to nothing (Wrap), falls forward about 1.1m (Soft) or is stopped by
  40% and driven back (Big Hit); the tackler is pulled to 0.7m off his hip on the side he came from, at 12/s of the
  gap, capped at 8 m/s so a dive reads as a lunge. A bound carrier who crosses the line scores. A standing defender
  within 1.3m joins as the **Second Man**: a Wrap becomes a Big Hit 35% of the time, a Soft a Wrap 35%. Your Tackle
  press on a held carrier joins too.
- **Broken tackle:** no bind. The tackler lands 0.5m behind and 0.95m beside the carrier's line (his run, or his
  facing when he is standing still, or the line from the tackler: never on top of him), down 0.5s (0.75s after a
  dive) with a 1.0s cooldown; the carrier stumbles at x0.9 for 0.15s. Every broken tackle shows a 0.2s fend
  (an arm line in the carrier's trim colour). A **Fend** proper, with no stumble and a tag when it is yours, is a tackle
  beaten by a clear margin (roll 0.35 over the odds) with a power edge, or beaten at a sprint (not your carrier's on Easy:
  `CONTACT.fend.easy`, below in Easy). 40% of missed Ankle
  Taps trip the runner (**Tripped**): x0.5 for 0.5s, so a second chaser can finish him.
- **Offload.** Held in a Soft or Wrap, with a receiver level or behind within 9m, A reads Offload and pulses: 0.85
  (Soft) or 0.70 (Wrap), x(1 + 0.05 a handling point over 3). The label, the press and the dashed ring all use one
  receiver (`offloadTarget`): the stick's side within 9m, else the nearest within 9m, so a lit Offload always goes
  somewhere. The pass can't be intercepted by the men in the tackle.
  Half the failures are held (an ordinary ruck); the rest are 55% Knock-On, 45% Loose Ball. The CPU tries one in
  0.10 x (0.6 + 0.2 x (handling - 3)) of its Soft and Wrap binds, never from a Big Hit (about 2 a match; it was 0.30
  and 5.7 a match, and that rate cost a player who never sprints about a point on Normal and four on Hard).
- **The ball jolted loose:** 9% of Big Hits, 2% of Wraps, 1% of Softs, x(1 + 0.15 a handling point under 3), and in a
  match you play 12 points more for your Big Hit (`ARCADE.hit.jolt`), never the CPU's on yours (`KNOCK.hit`, 2026-11-11:
  before, the CPU's had it too). Measured with the bot on Normal (80 matches, Catching and knock-ons has every level),
  yours / the CPU's a match before then after: knock-ons from the spill alone 0.50 / 0.21, 0 / 0.29; from the tiers
  0.57 / 0.30, 0.64 / 0.30; failed offloads 0.60 / 0.05, 0.71 / 0.05; balls jolted loose in all 1.94 / 0.93, 1.13 / 0.95. 55%
  Knock-On (a scrum to the tacklers), 45% **Loose Ball**: it pops 2–5 m/s back towards the carrier's own line, for
  anyone. Those are the rates at no pressure; pressure adds to them (below). The Loose Ball hops as an egg, and the
  Knock-On hops for 0.8s before its whistle (The egg, below).
- **Pressure** (2026-11-09, `PRESSURE` in `src/contact.js`). Gordon: "after an amount of pressure, let's say consistent
  big hits or multiple tackles in a row, for example, and the ball's not really moving, this could spark a loose ball".
  Each side has a count, `M.pressure[t]`, of the pressure on its possession, built by the other side's tackles. A made
  tackle (one that goes to a ruck) adds 1 when the carrier had gained under 3m past the last ruck's mark, or past where
  the possession began; a Big Hit adds 2 anywhere short of a real gain; a tackle 3 to 10m on holds it. It goes back to
  0 on a real gain (the carrier 10m past the mark), a kick, a loose ball, a change of possession, a set piece and a
  try. At 4, the line, **Pressure On** is tagged over the carrier, the first time in a possession only. From the line
  the tackle's jolt chance is multiplied by 1 + 4 x (count - 3) and capped at 25%, never under the chance at no
  pressure: at 4 a Wrap jolts 10%, a Soft 5% and a Big Hit 25%; at 5 a Wrap 18%; from 6 a Wrap 25%. The share the
  pressure adds is a **pressure spill**: always a Loose Ball, never a Knock-On scrum, so it can be fought for, and the
  side that gathers it from the other gets the surge (x1.08 pace, as after a won scrum) for 2s. Both sides play the
  same rule, so the defence's pressure works against you as much as yours against them. Kids and Minis cap it at 8%
  (`capMild`), at Kids `KIDS.jolt` still applies to your carrier, and Stopped is as it was. A pressure spill is the
  ball knocked loose in the tackle, before any ruck: it is not a breakdown steal (Decided, Contact).
  With the maul off too, `PRESSURE='{"on":false}' MAUL='{"on":false}' node tools/sim.mjs` plays exactly as b706c3e,
  draw for draw; `PRESSURE='{"on":false}'` alone plays as the maul's own build (wt/maul c4980b8).
- **The egg** (2026-11-09). A ball jolted loose or spilled by a failed offload, and a knocked-on ball, hops like
  Bouncy Egg's. It is one model, `hopMove` and `hopBounce` in `src/ball.js`, shared with the drill (whose throws and
  hops are unchanged, pinned in `tools/pressure.mjs`), at the match's own levers, `PRESSURE.egg`: a first hop of 3.4
  to 5.2 m/s up (0.6 to 1.4m high) and 2 to 4 m/s along, each hop after it keeping 55 to 72% of the last one's lift
  and 72% of its pace, turned 0.45 to 1.6 rad either way at random, then a roll once a hop would be under 1.15 m/s.
  It tumbles end over end on Top and in the behind views (`b.tumble`, set in the sim; drawing draws no random number).
  A hopping egg is gathered only below 0.5m, by the knees (any other loose ball at 1.0m, as ever), so a spill is a
  short scramble. The CPU runs for where the hop comes down (at most 0.6s ahead) and sprints its nearest man at it from
  2.5 to 12m. A knock-on hops forward for 0.8s (`PRESSURE.knock`), nobody may gather it, and then the whistle and the
  scrum at the spot. The dead ball is decided at the knock-on, so one before the hooter keeps its scrum when the hooter
  goes in the beat, and one after it ends the half at the whistle, as it always did. Kicks, dropped passes,
  charge-downs and a ball off the posts keep the old bounce. A hopping egg goes into touch, over the dead-ball line or
  into goal by the rules any loose ball always had. A spill is gathered in about 0.65s (nine in ten inside 1.4s), a
  little over half of them after a hop, by either side about as often.
- **The ruck.** The ball goes 0.4m behind the tackled man, who is down until the ruck ends + 0.15s. The tackler
  rolls to 1.0m beyond and 1.1m aside, down until the ruck ends + 0.25s, then retiring 0.6s more: he can't tackle
  and is never picked as a chaser. A Second Man retires for the same time, and Tackle stays dim for a retiring man
  (a press does nothing). Length: **0.7s** when the attack's first support beats the defence's first man
  (other than the tackler) to the ball by 0.3s, **1.0s** otherwise, **1.5s** after a Big Hit. Then the flat rolls:
  a 4.5% penalty, and a turnover at 0.11 + 0.02 a power point (+ the level's `turnover`), clamped 0.03–0.18. After a
  turnover the losing side within 3m is **wrong-footed**: no tackle for 0.7s and x0.5 speed. Duels and the drop-goal
  smother call `tackle()` with no tier and keep the old body: the 1.05s ruck (1.6s for the duel Big Hit), no
  roll-away, and no new random draw. While it is down, a human attacker's ring is on the teammate who will pick the
  ball up (the nearest teammate still on his feet to the mark, 1.6m behind the ball). The stick places that man; with the
  stick let go he runs to the mark as before, and he takes the ball when the attack keeps it. Pass, Kick and Tackle do
  nothing until the ball is out. A CPU side is unchanged, and a turnover still goes to the other side's nearest man.
- **Collisions** (`collide()`): standing men push apart at 1.25m as before, and team-mates lose the closing part of
  their relative velocity so pairs stop jostling; opponents are not damped (a shadowing defender must not become a
  wall). A standing man is pushed to 0.95m from a man on the ground, or from a man bound in a tackle; the man on the
  ground or in the bind does not move, and the two (or three) men in one bind are left to `bindMove`. A push is at
  most 0.2m a step, so a man who gets up inside a crowd is eased out rather than shoved, and two men on the same
  spot are parted along the touchline axis.
- **Sprint.** One meter a side (`M.spr[t]`): drain 2s full to empty (x1.5 with the ball), refill 7 / 10 / 10s, a
  0.2 floor to start, a hold that runs it dry must be let go before the next (letting go in a ruck counts), a 0.3s
  ease-out on release. The ease-out is charged to the meter at its level and nothing refills while one runs; a press
  inside it climbs back at the same rate rather than snapping to 1, and a meter run dry ends any ease-out at once, so
  taps buy exactly what a hold buys. Your chaser runs at x1.25 (x1.20 on Hard), your carrier at x1.06 (x1.03 on Easy
  since 20 Dec 2026, x1.05 on Hard; Kids x1.06, `SPRINT.kidsBall`; a CPU carrier x1.06, `SPRINT.cpuBall`); a duel's burst and the surge never stack with it (the bigger one applies). A tackler sprinting at the commit
  (the hold itself, not an ease-out) gets +0.10 Big Hit and his sprint ends when he commits; a duel zeroes every
  sprint and keeps the meters; the meters freeze in every close-up and keep filling through rucks. The button is dim
  exactly when a press would do nothing, judged on the man the press would go to (yours, or the best chaser when
  yours is down or over 4m further off), and a dim press moves nobody. The
  CPU side's policy: chase a runner who is clean through (no CPU man standing ahead of him within 15m of his line)
  from 2.5–12m, level or behind, deciding every 0.25s at 0.10 / 0.12 / 0.20; carry into a clean break at 0 / 0.05 /
  0.30 when the nearest defender ahead is over 6m off, letting go inside 2.5m. About 2 / 2 / 3 CPU sprints a match.
- **What you see.** The tackler bound across the carrier's hips; the carrier leaning into a Soft, upright in a Wrap,
  recoiling from a Big Hit; a white impact ring on a Big Hit, with a 70ms hit-stop and a 3px shake when it is yours
  (no shake under reduced motion); the slide-off and the roll-away smoothed over at most 9 m/s, with a quarter turn;
  a wobble while tripped; the gold trail and two speed streaks on a sprint; and on-pitch tags (Big Hit, Ankle Tap,
  Tripped, Fend, Offload, Loose Ball, Pressure On, Knock-On), at most two at a time. In the census (`tools/contact.mjs`:
  120 bot matches on Normal, 4-minute halves, both sides' tags, the bot's Side Steps apart) that is about 52 a match: 38
  under the census's bar of 40 (35.5 before the knock-ons, which leave more phases to tag), Pressure On 6.5 and Knock-On
  7.8, each held by a ceiling of its own (12 and 10). Counted with the rest, Knock-On takes them to about 46, over the
  bar; that is open for the owner (Catching and knock-ons). Sounds: 'tackle' at the
  bind, 'hit', 'whiff', 'trip', 'whoosh' when a sprint starts, 'tick' when the meter fills.

**Measured** (`bot.mjs`, 4-minute halves, duels live, 12 seeds x 120 matches a cell; `census.mjs`-style census of 60
Normal matches at SEED 9032, the previous game measured on the same seeds with the same bot). "Tackled within" means a
made tackle.

| Per match, Normal | Previous game | Now |
|---|---|---|
| Tackle attempts / made | 250 / 128 (51%) | 184 / 81 (52%) |
| Broken tackles | 123 | 89 |
| Rucks (quick / normal / slow) | 127 | 81 (43 / 22 / 15) |
| Run-overs (the carrier within 0.9m of a man on the ground) | 87.6 | 0.6 |
| Ruck ball tackled within 0.5s of the pick-up | 44.3% | 5.4% |
| Turnover ball tackled within 1s | 66.3% | 15.7% |
| Turnovers / penalties / knock-ons | 9.3 / 6.0 / 6.4 | 9.8 / 4.4 / 9.5 |
| Big Hits (yours / the CPU's) | none | 7.6 / 9.3 |
| Offloads made (yours / the CPU's) of tried | none | 8.6 / 1.9 of 13.5 (1.5 held) |
| Fends (yours / the CPU's), ball jolted loose (Knock-On / Loose Ball) | none | 7.0 / 8.7, 1.3 / 1.1 |
| Ankle Taps made of tried, Tripped | none | 5.5 of 10.0, 1.8 |
| Sprints (yours, seconds; the CPU's) | none | 50 (35s); 2.2 |
| Tags | none | 30 (Offload 8.6, Fend 7.0, Big Hit 5.4, Ankle Tap 5.1, Tripped 1.8, Loose Ball 1.8) |

CPU sprints a match by level: 2.4 / 2.2 / 2.9 (2.1s of sprint on Hard). Big Hits on Hard: 8.4 yours, 11.2 theirs.
Your offloads rose from 6.2 to 8.6 a match once the label and the press picked the same receiver (a fifth of the
bot's presses on a lit Offload had been doing nothing). Win rates with and without Sprint are in Measured baseline
below.

**Pressure measured** (AI v AI, `tools/sim.mjs`'s matches one at a time, 4-minute halves, seeds 300000 up; 300 matches on
Normal, 150 on Easy and Hard; `PRESSURE` off, then on). Off is b706c3e exactly. That build had no mauls: pressure with
the maul is under The maul, below.

| Per match, off / on | Easy | Normal | Hard |
|---|---|---|---|
| Tries | 1.67 / 1.62 | 1.08 / 1.06 | 0.87 / 0.85 |
| Points | 13.8 / 13.5 | 10.6 / 10.4 | 9.4 / 9.4 |
| Turnovers (rucks, loose balls) | 8.93 / 9.18 | 12.63 / 13.00 | 17.07 / 16.85 |
| Balls jolted loose (pressure spills) | 2.90 / 4.17 (1.35) | 2.99 / 4.13 (1.23) | 3.29 / 4.14 (1.03) |
| Pressure spills gathered by the tacklers | 0 / 0.61 | 0 / 0.54 | 0 / 0.47 |
| Pressure On (both sides) | 0 / 8.4 | 0 / 8.9 | 0 / 8.7 |
| Knock-ons | 11.53 / 11.41 | 13.32 / 12.98 | 14.91 / 14.86 |
| Rucks | 103.8 / 101.9 | 111.4 / 109.3 | 121.0 / 116.6 |
| CPU sprints (now also at a hopping ball) | 0.85 / 7.93 | 1.79 / 9.18 | 3.55 / 10.39 |

Of the tackles on Normal, 54% come at no pressure, 18% at 1, 13% at 2, 7% at 3 and 9% at the line or over. Against the scripted
player (`bot.mjs`, 24 matches a level, SEED 1) Pressure On is tagged 6.0 / 6.5 / 7.4 times a match (Easy / Normal / Hard,
both sides together), a little more often than a Big Hit, and Loose Ball 2.4 / 3.2 / 3.0 (2.7 / 2.0 / 2.6 without).

### The maul

Gordon, 2026-11-09: "For adult games, we could look at potentially having the ball carrier gets tackled, slows down, and
maybe you could switch and have another player join. And obviously that creates a ruck or a maul situation that you
could then drive. So it could bring up maul, for example, as a call out, and then you're into having to direction and
tap like you would a scrum in order to drive." He chose a close-up like the scrum's. Every number is in `MAUL`
(`src/maul.js`; the drawing is `src/render-maul.js`); `MAUL='{"cpu":{"base":0.1}}' node tools/maul.mjs --balance cut`
tries values without an edit, and `MAUL='{"on":false}'` is the game before it exactly: b706c3e on its own branch, and on
wt/pr14int, where pressure came first, the pressure merge (with `PRESSURE='{"on":false}'` as well, b706c3e again).

- **Where.** Grown-up matches only: never Kids, never Minis (`matchMild`), never a drill.
- **Calling it.** Your carrier held in a Soft or Wrap tackle (not a Big Hit, not a broken tackle) in the field of play
  with a teammate on his feet within 4m (`MAUL.r`), level with the ball or behind it: B reads Maul and pulses, and Pass
  can read Offload at the same time (both are there). Held in his own in-goal there is no maul: the tackle is Held in
  Goal, a scrum to them, as ever. A man more than 0.3m in front of the ball is offside and never the one who joins.
  The press lands in the tackle's 0.25s bind, as the Offload's does. The nearest teammate binds on (never a man under a
  ring: Pro Mode's own player stays his own), there is no offload after it, Maul is called, and the close-up opens 0.3s
  later (`MAUL.join`). With nobody within 4m B stays the dim Kick and does nothing. In two player the carrier's seat
  presses its own Kick key (G or .), and the word under him is Maul when no Offload is lit.
- **The CPU calls it** once a bind, 0.12s in, on the same terms (a Soft or Wrap in the field of play, a man within 4m
  level or behind) and with no offload planned: 5%, +5% for a forward (1 to 3), +10% within 15m of the line it
  attacks, +3% a Power point of edge, at most 35%. A back mid-field 5%, a forward 10%, a forward near your line 20%.
  You defend it in the close-up.
- **The close-up.** Bind (1.0s), then Drive (3.0s). Taps on Push are the shove, read as the scrum reads them (5 a
  second is a full shove, about 6.5 the most). A press from 0.08s before Drive to 0.28s after it is Good Timing,
  0.3m; a press in the Bind call is Early and forfeits that, nothing more. A CPU pack's shove is the scrum's, its
  level's `scrumCpu` plus 0.06 a Power point over 3, x0.75 to 1.25 drawn as it forms, with a 22% wave; your pack's is
  0.06 a Power point over 3 and your taps (two player adds `SCRUM_LEVEL`). The maul moves 3.4 m/s for each unit of
  the attack's shove plus 0.2 over the defence's (`speed`, `edge`).
- **The wheel.** The stick's up and down (across the pitch, as the Driving drill reads it) turns the maul at 0.9
  rad/s, at most 0.6 rad either way; it moves along its heading and slides 0.8 m/s along its turn, and never comes
  within 6m of touch. Both humans' sticks count in two player; the CPU's attack drifts towards the middle. It shows as
  the maul's turn (the far men slide as it turns) and on the pitch strip. A direction held from the run is not a steer,
  as in a duel or a kick: as the close-up opens the touch stick re-centres under the thumb, a controller's stick waits
  until it is back in the middle, and a key held into it counts once it is pressed again. That goes for the side
  defending a CPU maul too.
- **The verdict.** Over the try line: a maul try. A metre or more when the Drive ends: Use It, a 0.5s ruck at the back
  of it (the stick places the scrum-half, as in any ruck) and a quick ball; 3m or more and the attack surges for 2s.
  Under a metre, or driven 1.5m back at any time: Held Up, and a scrum to the defence where it stopped. No penalty
  either way. The restart follows the metres and the wheel, and after a close-up every other man moves with it. The
  metres count as carried on the full-time card.
- **With nobody in it** (AI v AI, the demo, a headless tool's match, Pro Mode as a back): driven in the world by the
  same model, both packs on the CPU's terms, the men bound to the carrier moving with him, tagged Maul and then Use It
  or Held Up. It draws one random number for the call, three as it forms (two packs, the wave) and none as it drives.
  A man under a ring is never bound into it: when Pro Mode's back made the tackle he is let go as it forms, rolling
  away and retiring as from a ruck of the usual length (down 1.25s, back in the game 0.6s later), and nobody's Tackle
  joins a maul once it is called.
- **What you see.** Four a side, side-on; Bind, then Drive; at the foot, the bar from the Held Up line behind to the
  try line (or 8m) ahead, with ticks where it started and at Use It; top right (bottom right in two player, where
  Player 2's hints card is), the pitch strip with where it started, where it is and the way it is turned. The hints card: Maul, Your Ball or Hold Them Up, Stick: Steer With the Stick
  (Steer on a keyboard, with W S or the arrows), Push: Tap Push to Drive. The tutorial's two cards: Maul, Steer With the
  Stick; Maul, Tap Push to Drive (the keys on a keyboard, the Bottom Button on a controller). `maul` is appended to
  `TUT_IDS`. Screenshots: `SHOTS=<dir> node tools/maul.mjs`.

**Measured** (`node tools/maul.mjs --balance`, 2026-11-09, as reviewed: no maul in the own in-goal, no man from in front
of the ball). AI v AI, 300 matches, 4-minute halves, Normal, seeds 5000 to 5299, the same seeds with the maul off and
on, per match:

| AI v AI | Off | On |
|---|---|---|
| Tries / points | 1.07 / 10.29 | 1.23 / 11.52 |
| Turnovers / jolts | 12.63 / 2.91 | 12.20 / 2.76 |
| Mauls (tries / Use It / Held Up) | none | 2.64 (0.03 / 1.93 / 0.68) |
| Metres a maul | none | 2.12 |
| Scrums / rucks | 11.52 / 112.4 | 12.29 / 108.7 |
| Knock-ons / penalties | 12.60 / 5.41 | 12.75 / 5.27 |

The harness's player against the CPU, 90 matches a level, headless (so every maul is driven in the world, his pack
on the CPU's terms; he never calls one), per match:

| Bot v CPU | Off: won, points, tries | On: won, points, tries | The CPU's mauls |
|---|---|---|---|
| Easy | 100%, 68.7-2.4, 10.13-0.17 | 100%, 66.9-3.3, 9.79-0.27 | 0.77 |
| Normal | 98.9%, 44.9-6.2, 6.77-0.68 | 98.9%, 47.1-6.3, 7.06-0.69 | 1.03 |
| Hard | 53.3%, 19.5-16.1, 2.92-2.16 | 58.9%, 18.4-15.6, 2.74-1.97 | 1.30 |

The same player in matches you play (`--balance ibot`: interactive, so the CPU's mauls open the close-up and he taps 5.5
a second in it), 30 matches a level, per match:

| Bot v CPU, played | Off: won, points, tries | On: won, points, tries | The CPU's mauls (held up, tries) |
|---|---|---|---|
| Easy | 100%, 57.1-5.0, 8.27-0.60 | 100%, 61.7-6.3, 8.93-0.67 | 1.03 (0.77, 0) |
| Normal | 90.0%, 39.4-10.8, 5.83-1.40 | 80.0%, 37.9-12.2, 5.57-1.43 | 1.20 (0.60, 0) |
| Hard | 30.0%, 14.6-21.4, 2.00-2.90 | 33.3%, 12.3-25.2, 1.60-3.50 | 1.90 (0.53, 0) |

Thirty matches a level is a small sample (a match's points vary by about 15, so a level's average by about 3), so
these say the maul tilts nothing far: on Easy a 5.5-a-second thumb holds up most of the CPU's mauls and the scrums that
follow are his ball; on Normal and Hard the CPU's mauls are worth a point to a few a match to it, inside what thirty
matches can tell apart.

The close-up, 200 a cell, ENG v FRA (equal Power), taps jittered 18%, the stick left alone: tries / Use It / Held Up
in percent, and the metres on average. Attacking, from mid-field (from 5m out the same, but for the tries):

| Taps a second | Easy | Normal | Hard |
|---|---|---|---|
| None | 0 / 0 / 100, -1.5m | 0 / 0 / 100, -1.5m | 0 / 0 / 100, -1.5m |
| 4 | 0 / 86 / 14, 2.3m | 0 / 55 / 46, 1.1m | 0 / 45 / 56, 0.5m |
| 5 | 0 / 100 / 0, 3.7m | 0 / 79 / 21, 2.5m | 0 / 69 / 32, 1.8m |
| 6 | 0 / 100 / 0, 4.8m | 0 / 100 / 1, 3.7m | 0 / 90 / 11, 3.0m |
| 7 | 0 / 100 / 0, 5.8m | 0 / 100 / 0, 4.6m | 0 / 99 / 2, 4.0m |

From 5m out, the share that ends in a try at 5 / 6 / 7 taps a second: Easy 17 / 52 / 80%, Normal 2 / 22 / 47%, Hard
0 / 11 / 37%. Defending the CPU's maul, mid-field:

| Taps a second | Easy | Normal | Hard |
|---|---|---|---|
| None | 0 / 100 / 0, 8.0m | 0 / 100 / 0, 9.3m | 0 / 100 / 0, 10.1m |
| 4 | 0 / 65 / 36, 1.7m | 0 / 97 / 4, 3.0m | 0 / 100 / 0, 3.8m |
| 5 | 0 / 31 / 69, 0.3m | 0 / 68 / 33, 1.7m | 0 / 83 / 17, 2.5m |
| 6 | 0 / 5 / 95, -0.6m | 0 / 38 / 63, 0.6m | 0 / 56 / 45, 1.3m |
| 7 | 0 / 0 / 100, -1.1m | 0 / 21 / 80, -0.2m | 0 / 36 / 65, 0.4m |

From 5m out, defending: no taps and every one is a try; at 4 / 5 a second the tries are Easy 0 / 0%, Normal 10 / 0%,
Hard 28 / 4%. The rows add to 100 give or take the rounding. With equal packs and nobody in it the maul is Use It
about two times in three (`tools/maul.mjs` section 6 measures 4,000).

What it changed, on purpose: AI v AI scores a little more (a few more tries come from the 2m a maul makes and its
quick ball) and has four fewer rucks and nearly one more scrum a match (the held-up mauls). The review's two law fixes
(no maul in the own in-goal, no man joining from in front of the ball) took about a fifth of AI v AI's mauls away:
3.41 a match became 2.64, and the bot's CPU opponents' 1.34 / 1.62 / 1.72 became 0.77 / 1.03 / 1.30. The close-up's
tables above are staged with the man behind and were not moved by them. Against the headless bot the CPU's mauls are
a small cost to it on Hard: driven in the world with the bot's pack at Hard's own strength about a quarter of them were
held up when measured before the review, a turnover a ruck gives only 11% of the time. In a match you play the maul is yours to defend in the
close-up instead (the matches-you-play table above).

**Pressure and the maul together** (the merge into wt/pr14int, 2026-11-09): the AI v AI table's seeds again (300 matches,
4-minute halves, Normal, seeds 5000 to 5299), each switch on its own and both, per match. Both off is 0b1293c exactly
(the table's Off column), and the maul alone is its On column exactly.

| AI v AI | Both off | Pressure | Maul | Both on |
|---|---|---|---|---|
| Tries / points | 1.07 / 10.29 | 1.18 / 10.75 | 1.23 / 11.52 | 1.32 / 11.79 |
| Turnovers | 12.63 | 12.69 | 12.20 | 12.64 |
| Balls jolted loose (pressure spills) | 2.91 (0) | 4.12 (1.12) | 2.76 (0) | 3.77 (1.15) |
| Pressure On (both sides) | 0 | 8.79 | 0 | 8.20 |
| Mauls (tries / Use It / Held Up) | none | none | 2.64 (0.03 / 1.93 / 0.68) | 2.63 (0.02 / 1.91 / 0.69) |
| Metres a maul | none | none | 2.12 | 2.09 |
| Scrums / rucks | 11.52 / 112.4 | 11.32 / 109.3 | 12.29 / 108.7 | 12.22 / 105.5 |
| Knock-ons / penalties | 12.60 / 5.41 | 12.40 / 5.43 | 12.75 / 5.27 | 12.65 / 5.00 |

The two add up rather than fight: tries rise by what each adds alone (0.11 and 0.16, 0.25 together), the rucks fall
by about the sum of what each takes away (3.1 and 3.7, 6.9 together), and the mauls are as many with pressure as without.

### Passing

Every lever is in `RUNON` (`RUNON='{"cpu":0.6}' node tools/bot.mjs` tries a value without an edit).

**How long a pass hangs** (2026-11-08) is `PASS_FLIGHT`, beside `RUNON`, and it is the lever to retune after the kid test (`PASS_FLIGHT='{"match":1.25,"kids":1.5}' node tools/bot.mjs` tries values without an edit; 1 is the old pace and reproduces it exactly). The owner's phone playtest found passing in a match a little hectic while the overall speed was right, so only the ball slows: `passSpeed` divides by `match` 1.2, or in a Kids match by `kids` 1.4 at the start of the Kids scale, back to 1, the old pace, at its ceiling (`KIDS_SCALE.flight`, Kids below), and the lead, the Block lane and the sure pass aim for that slower ball. It applies in every mode, Two Player and Training included; the six known Two Player failures did not grow. Run speed, the match clock and Stamina are untouched.

Bot v CPU, 150 seeded matches a level, 4-minute halves, the old pace then now (`RUNON.cpu` 0.65 in both). "Tackled" is your catcher bound in a tackle that soon after the catch, of your catches:

| Level | Your pass in the air | CPU pass in the air | Tackled within 0.3s | Tackled within 0.5s | Intercepted | Bot's win rate |
|---|---|---|---|---|---|---|
| Kids | 0.415 to 0.504s | 0.792 to 1.016s | 23.1 to 0.1% | 35.3 to 28.4% | 1.4 to 0.9% | 97 to 99% |
| Easy | 0.413 to 0.464s | 0.770 to 0.913s | 26.8 to 26.9% | 40.4 to 40.0% | 2.3 to 2.7% | 99 to 100% |
| Normal | 0.408 to 0.461s | 0.765 to 0.894s | 31.6 to 30.9% | 47.4 to 45.4% | 4.2 to 4.8% | 89 to 96% |
| Hard | 0.405 to 0.454s | 0.766 to 0.889s | 35.6 to 41.2% | 52.7 to 56.7% | 6.0 to 6.6% | 54 to 56% |

The slower ball on its own took those tackled rates up by 6 to 12 points at 0.3s, and it was not only the defence closing in the air: slowing the AI defenders during the flight, then the receiver too, moved them by a point or two. So the catcher gets a moment: `PASS_FLIGHT.grace` by level and `graceKids` (Kids' start, none at its ceiling: `KIDS_SCALE.grace`), your side's catches only, in which no AI man can commit. A CPU catcher has none, so theirs are tackled more than before (Kids 32 to 38% at 0.3s, Normal 23 to 29%), and the bot's win rates go up with it, Normal most. Hard's moment is shorter (0.15s against 0.25s) because 0.25s took Hard to about 61% in 800 matches, against 57% at 0.15s in 400 on the same seeds, so Hard keeps a rise of about 5 points in 0.3s. The bot is scripted, so these are before-and-after gaps, not what a child will see.

A long pass stays off the lever: it hangs already, and with the lever on top the longest ran to 2.67s on Kids in a real match. Forcing long passes into 60 matches a level through `doPass` (the bot's own side throws none, so the table above has none): intercepted Kids 1.0 to 1.2%, Normal 4.1 to 2.6%, Hard 5.9 to 6.2%; those sizes are indicative, the throw timing is not a real player's. A short pass to a man already level has its spot fixed by the law 0.4m behind the passer, so `capSpeed` throws it only as slowly as he can run onto it: he takes it at 4.82 m/s at handling 5 and about 4.3 at handling 3 and on Kids, as at the old pace. `RUNON.cpu` stays 0.65: on paired seeds 0.65 and 0.68 could not be told apart (Hard 61 and 60% v 61 and 59%, 400 matches each). The child test is what can say whether this is calmer.

- **The lead** (`leadPass`, shared with `blockSpec` so the Block close-up's lane is the line the ball takes): the ball is
  aimed where the receiver will be if he runs on upfield from his upfield speed now, picking up at 18 m/s² to top speed
  × pace (1 for a human's receiver, `RUNON.cpu` 0.65 for the CPU's), keeping half his sideways drift, iterated four times
  on the flight time. The landing spot is capped 0.4m behind the passer at release; the handling error is added after
  that, and the spot is capped again at the passer's line, so no pass lands forward (it used to, 0.1% of the time by up
  to 0.27m, because the error came after the clamp). A won Key Pass's sure pass is aimed and sought exactly as before.
- **The receiver runs onto it** (`runOnTarget`): while a pass to him is in the air he heads for the landing spot at
  min(top speed × pace, distance left / time left), pursuing, so he arrives with the ball at pace instead of braking for
  it. Your receiver does this whatever the stick says, as a won Key Pass already did; the stick takes over at the catch.
  A thumb pressed toward touch no longer drops the ball.
- **The line keeps running**: while a pass is in the air the support slots round the landing spot carry an upfield
  lead of 0.95 × the receiver's top speed × `RUNON.line` 0.45s. Without it the line pulls up round the spot: your
  supports fall to a third of their speed during the flight and the CPU's to about 0.5 m/s.
- **The Key Pass runner box** is `RUNON.kpBack` 7.5m behind the carrier (from 6): with the ball moving faster the line
  sits deeper, and at 6m Key Passes fell from 0.7 to 0.2 a match.
- **The open shoulder** (2026-10-31): `holdShoulder` keeps one support runner on the open shoulder, `SUPPORT.lat` 5m
  wide and `SUPPORT.back` 2.6m behind the ball, sliding out to `latMax` 11.2 and `backMax` 6.4 while a defender is
  inside `clear` 5m. The pass ring tints (`SUPPORT.tint`) when a defender is inside `mark` 5m of the man it is on.
  `passing.mjs` pins the spot, the slide, the mirror and the ring. The Key Pass count is under Decided.
- Checked by `tools/passing.mjs` (46 asserts): the lead and its exact mirror for team 1, a CPU passer leading less (under
  0.9 of the human's lead, measured 0.83; the human's is taken before the CPU's pass is staged, which parks team 0 40m away),
  5,000 random staged passes never landing forward, the receiver catching within 0.6m of the spot at pace with the
  stick upfield, toward touch, let go and pulled back, an AI receiver at his side's pace, the sure pass's target and
  seek unchanged to the bit, the line in the air (your supports keep at least 0.8 of their speed, the CPU's stay
  moving), the Block lane, a census guard over 12 bot matches a level with the thumb holding its direction, and the
  open shoulder (the spot, the slide, the mirror, and the white, tinted and gold rings).

### Catching and knock-ons

The owner, 2026-11-11: "Reduce the knock ons a bit. Happening too randomly." He chose **Cut the Unexplained**: about a
third fewer, the drops with no visible cause cut, the earned ones kept. Every lever is in `KNOCK` (`src/knock.js`), read
through `knockLv`, and acts everywhere (AI v AI, the demo, Two Player, the drills), so the game reads the same to watch as
to play. `KNOCK='{"on":false}' node tools/sim.mjs` plays exactly as 20cbcaf, the build before, draw for draw;
`KNOCK='{"base":0.6}' node tools/bot.mjs` tries other values.

A catch (`catchBall`, src/match.js) draws one number against a chance that is a sum of terms, then its multipliers:

- **The base**, 0.015 + 0.01 a handling point under 5 (3.5% at handling 3), on every catch. Alone it is the clean catch
  dropped with nobody of the other side within 1.8m, the drop with no cause anyone can see. Now **half of it**
  (`KNOCK.base` 0.5): 1.75% at handling 3.
- **Marked**, a man of the other side within 1.8m: +0.04. **A long pass**: +`LONG.knock` 0.03. **A kick**: +0.05. Kept,
  but the halved base sits under each, so these catches knock on about a fifth less often (at handling 3 a marked catch
  7.5% to 5.75%, a kick 8.5% to 6.75%, a long pass 6.5% to 4.75%; Measured, below).
- **An interception**: +0.2 before, now **`KNOCK.intercept` 0.07**. Most are a pass your man ran into: the man under your
  ring takes one he is within 1.1m of 40% of the time and an AI teammate 18%, with no button pressed (src/ball.js, as
  before), and then dropped it about one time in four. Now about one in ten. The CPU's interceptions are the same rule.
  Since 2026-11-13 never out of the passer's hands, and never by a man down, retiring or offside (Possession calls).
- Then, as before: On Fire x0.5, Kids `KIDS.hands` (your side), a career's Team Spirit, Safe Hands x0.1.

In the tackle (Contact), the arcade Big Hit's 0.12 (`ARCADE.hit.jolt`) now spills the ball only when the tackler's side is
a person's (`KNOCK.hit`), as its comment and the Big Hit line in Arcade always said; until now the CPU's Big Hit on your
carrier had it too. The
other contact knock-ons, the jolt's tiers, a failed offload and pressure (always a Loose Ball, never a scrum), are as they
were. A knock-on of any kind in a match you play now shows **Knock-On** over the man who dropped it (`KNOCK.tag`), as Loose Ball
does (AI v AI and the demo show no tags, as ever); it draws nothing. It is about 8 a match in the contact census, both
sides together, under a ceiling of its own (Open for the owner: the tag stream, below).

A catch draws one number whatever its chance, and a jolt one whatever its size, so only outcomes move: with KNOCK on and
off the same seed draws the same number, and a catch falls the other way only when that number lies between the two chances
(`tools/knock.mjs`).

**Measured** (`node tools/knock.mjs --balance`, SEED 7, the same seeded matches with KNOCK off then on). Knock-ons a match,
yours / the CPU's (AI v AI: home / away), before then after. Unforced is a clean catch dropped with nobody within 1.8m;
the spill is a Big Hit's knock-on that only the arcade 0.12 made, on your carrier the CPU's (gone) and on the CPU's yours.

| Source | AI v AI, Normal | Bot, Easy | Bot, Normal | Bot, Hard | Casual adult, Easy |
|---|---|---|---|---|---|
| Unforced catch | 1.08 / 1.12, 0.63 / 0.53 | 1.01 / 0.35, 0.39 / 0.21 | 0.84 / 0.40, 0.50 / 0.15 | 1.09 / 0.61, 0.61 / 0.19 | 1.35 / 0.41, 0.76 / 0.10 |
| Marked catch | 1.43 / 1.32, 0.98 / 0.97 | 0.26 / 0.17, 0.38 / 0.09 | 0.45 / 0.35, 0.33 / 0.23 | 0.44 / 0.39, 0.39 / 0.23 | 0.71 / 0.35, 0.61 / 0.22 |
| Long pass | 0.15 / 0.27, 0.17 / 0.21 | 0 / 0.10, 0 / 0.05 | 0 / 0.03, 0 / 0.05 | 0 / 0.10, 0 / 0.07 | 0 / 0.10, 0 / 0.05 |
| Kick catch | 0.25 / 0.19, 0.23 / 0.15 | 0.35 / 0.09, 0.30 / 0.14 | 0.38 / 0.10, 0.29 / 0.10 | 0.25 / 0.15, 0.23 / 0.11 | 0.44 / 0.15, 0.31 / 0.15 |
| Interception | 2.35 / 2.52, 1.01 / 1.28 | 0.86 / 0.35, 0.36 / 0.23 | 1.54 / 0.72, 0.61 / 0.30 | 1.74 / 0.91, 0.64 / 0.38 | 1.16 / 0.80, 0.58 / 0.17 |
| Big Hit: the spill | 0 / 0, 0 / 0 | 0.33 / 0.19, 0 / 0.14 | 0.50 / 0.21, 0 / 0.29 | 0.59 / 0.34, 0 / 0.44 | 0.51 / 0.24, 0 / 0.31 |
| Big Hit, Wrap, Soft | 0.79 / 0.69, 0.77 / 0.84 | 0.34 / 0.26, 0.35 / 0.25 | 0.57 / 0.30, 0.64 / 0.30 | 0.49 / 0.40, 0.58 / 0.38 | 0.44 / 0.38, 0.53 / 0.34 |
| Failed offload | 0.19 / 0.24, 0.17 / 0.20 | 0.45 / 0.06, 0.47 / 0.07 | 0.60 / 0.05, 0.71 / 0.05 | 0.50 / 0.07, 0.57 / 0.10 | 0.40 / 0.06, 0.53 / 0.05 |
| **All** | **12.60, 8.15** | **5.17, 3.42** | **7.01, 4.54** | **8.06, 4.90** | **7.50, 4.71** |
| Yours / the CPU's | 6.24 / 6.36, 3.96 / 4.19 | 3.60 / 1.57, 2.25 / 1.18 | 4.86 / 2.15, 3.08 / 1.46 | 5.09 / 2.98, 3.01 / 1.89 | 5.01 / 2.49, 3.32 / 1.39 |
| Unexplained (unforced, interception, the spill on you) | 7.07, 3.45 | 2.90, 1.19 | 4.01, 1.56 | 4.93, 1.81 | 4.23, 1.61 |
| Earned (the rest) | 5.53, 4.71 | 2.28, 2.24 | 3.01, 2.97 | 3.13, 3.08 | 3.27, 3.10 |
| Clean interceptions: yours of their passes / theirs of yours | 7.61 / 7.62, 9.16 / 8.97 | 3.25 / 1.35, 3.00 / 1.75 | 4.58 / 2.54, 5.03 / 3.09 | 5.50 / 3.08, 5.63 / 4.10 | 3.94 / 2.04, 4.46 / 2.62 |
| Won (yours; AI v AI the home side's) | 45%, 46% | 100%, 100% | 95%, 95% | 46%, 54% | 86%, 91% |

AI v AI is 120 matches at 4-minute halves; the bot (the scripted average player, Quick Match's rules, 2-minute halves) 80
a level; the casual adult (`PROFILE=casual`, Easy, 2-minute halves) 100. His 86% to 91% is mostly the 100's noise: over 400
it is 90% to 91%, by 2.59 to 2.69 tries scored and 0.28 to 0.29 conceded (SEED 31's 100 go 94% to 88%, the other way). The
bot on Hard wins 51% then 55% over 320. About a third fewer everywhere (35, 34, 35, 39 and 37%). A second seed (SEED 31,
the same matches a level) gives the same picture, quoted below where it differs.

**The unexplained, one category at a time.** Together they fall by more than half (51 to 63%; SEED 31, 54 to 61%), but
not each one by count. The chance of an unforced drop is exactly halved per catch, yet there are more catches to drop (yours
on Normal, 56 to 61 a match), so your unforced knock-ons fall by 40 to 61% (Easy 61, Normal 40, Hard 44, the casual adult
44, AI v AI 42 and 53% home and away; SEED 31, 39 to 52%): about 40 to 50% fewer, not always half. Interceptions knocked on fall by 49
to 63% (SEED 31, 54 to 67%), and the CPU's Big Hit spill on you is gone. For the unforced count itself halved, `KNOCK.base`
0.45 comes nearer (`KNOCK='{"base":0.45}' node tools/knock.mjs --balance`, SEED 7: yours 44 to 61% fewer, both sides 51 to
58%; all knock-ons 36, 34, 36, 43 and 40% fewer). That is the owner's call; 0.5 stays.

**The earned: the terms kept, the counts not.** The earned terms are unchanged, but the halved base sits under every
catch, so a marked, kick or long-pass catch knocks on about a fifth less often (Catching, above), and those knock-ons fall
by about a quarter in every mode: marked, long and kick together 23 to 25% (AI v AI, the bot on Normal and Hard, the casual
adult; the bot on Easy 1%), and on SEED 31 17 to 26% in all five. The Earned row looks flat where you play only because more
phases bring more tackles and offloads, whose knock-ons rise about 15% (Normal, Hard, the casual adult). On SEED 31 the
earned count falls 13% on Easy, 8% on Normal, 5% on Hard, 7% for the casual adult and 17% in AI v AI (15% here). What each
term is worth, in knock-ons a match across both sides (Normal, the bot): base 1.99 to 1.05, marked 0.70 to 0.69, long 0.04
to 0.04, kick 0.26 to 0.27, interception 1.75 to 0.59 (AI v AI: base 4.13 to 2.12, marked 2.12 to 2.09, interception 4.02
to 1.43). To keep the earned counts flat instead, the base could be halved only under a plain catch with nobody near (the
unforced category itself) and left whole under marked, kick and long catches. That is on offer, the owner's call.

**Open for the owner: the CPU's interceptions.** The interception's term is the catch's, so it applies to the CPU's
interceptions of your passes too, and a CPU interception it would have dropped is now a clean one. Measured again on
larger samples (320 matches a level for the bot, 400 for the casual adult), the CPU's clean interceptions of your passes
go from 1.41 to 1.71 a match on Easy for the bot (+0.30), 2.63 to 3.05 on Normal (+0.42), 3.31 to 4.11 on Hard, and 2.17
to 2.81 for the casual adult on Easy (+0.64). That is more than the 0.3 a match the brief allowed on Normal and for the
casual adult. Yours of the CPU's passes rise as well (Normal 4.60 to 5.02), and the matches are no harder: the casual adult
wins 90% then 91% over the 400, the bot on Normal 94% then 95% over the 320. Left as it is, not tuned away; the choice is his.

**Open for the owner: the tag stream.** The contact census (`tools/contact.mjs`: 120 bot matches on Normal, 4-minute
halves, both sides' tags, the bot's Side Steps apart) holds the on-pitch tags under 40 a match: a few a match, not a
stream. Knock-On is 7.8 a match there. Counted with the rest (37.7, where KNOCK off gives 35.5) it makes 45.5, over the
bar. The bar is left at 40 for the rest, and Knock-On is held by a ceiling of its own, at most 10 a match, as Pressure On
is (at most 12; it is 6.5). Raising the bar, or showing Knock-On less often (only on your side's, say), is his call.

**Kids.** The 7 to 8 year old (`node tools/kidbots.mjs settle eight`, 16 runs of 150 from r 0, settled from match 61, SEED 7)
settles at 0.988 ± 0.001 where he settled at 0.984 ± 0.002, both at the ceiling, winning 91 ± 1% by 3.21 ± 0.06 tries
against 89 ± 1% by 3.07 ± 0.06; Move Up to Easy comes up in 8 of his 16 runs (median match 78) against 4 (97). Kids is
still at most Easy: each child at the ceiling (`at 1`, 90 simulated seconds a half) against Easy at the same half
(`HALF=90 at easy`), 200 matches each, before then after:

| Child | Ceiling, before | Easy, before | Ceiling, after | Easy, after |
|---|---|---|---|---|
| 6 year old | 69% by 1.62 | 73% by 1.61 | 73% by 1.87 | 74% by 1.80 |
| 7 to 8 year old | 90% by 3.02 | 86% by 2.35 | 92% by 3.31 | 89% by 2.67 |
| Sharp 10 year old | 100% by 5.77 | 100% by 5.39 | 100% by 5.93 | 100% by 5.67 |

By margin the ceiling is at least as easy as Easy for every child, before and after.

### Possession calls

The owner, 2026-11-13: "There's sometimes a glitch where the ball is passed, the tackle is made by CPU and suddenly the ball is
with my player on a breakaway - or did I miss the switch?" It was his own pass, the CPU tackled his receiver, the ball popped loose
and his support man had it running free. Nothing went to the wrong side: when your side gathered a loose ball the ring jumped to the
new man with no call, no sound and no beat, and the only cue was a 0.7s Loose Ball tag over the tackled man, which the two-tag cap
could push off. Intercepted and Turnover were small yellow banners for either side, On Fire replaced them in the same step, and a
Line Break (Easy) up to a second later replaced them too. He chose **Interceptions Stay Automatic, Clearly Called**. Every lever is
in `CALLS` (`src/calls.js`), read through `callsLv`; none draws a random number, so `CALLS='{"on":false}' CHASE='{"on":false}'
node tools/sim.mjs` plays exactly as b4a25d5, the build before, draw for draw (the kick chase, merged with the calls for 1.6, is
the other half of that: with the calls off alone the game plays as the chase does on its own).

- **The call.** Whenever the ring of a side a person plays goes to a new carrier for any reason but that person's own pass, a word
  over him, following him for 0.9s on a dark plate edged in his side's colour: **Picked Up** (your side gathers a loose ball it did
  not win from the other: its own spill, its own dropped pass, or any kick, a kick-off and a drop-out among them, since a kick is
  anyone's), **Intercepted**, **Turnover** (a ruck won, or a loose ball gathered from the other side, a pressure spill among them)
  and **Offload** (in Pro Mode, a teammate the computer runs offloads in the tackle and your player takes it; that offload used to be
  silent). Where the side's colour would not show on the plate (under 3:1, ten sides of the 26, Scotland's navy at 1.4:1 among
  them) it is lightened towards chalk until it does, keeping its hue; in Two Player the plate is edged in the seat's gold or pink, as
  that player's ring and seat mark are. It stands over his pointer, under his ring where the banner would sit on it or between it and
  him, or beside him where both are taken. That is chosen once, on its first frame, against the banner's laid-out box (not the box
  its pop is still growing), so it never jumps. In Two Player it never sits on the other player's man, and beside him it goes on the
  side away from that man. A place counts as clear only if the plate stays clear all the way up its rise; where none is (the banner
  over him and the other player's man under him), it takes the one least on that man, then least on his own, then least under the
  banner, never falling back onto that man (1.6's review: it once fell back to under him). While he is off the frame its clock
  waits for him, for up to a second, so the call is there when the camera finds him. It rises 6px (it holds still under reduced
  motion) and is never dropped by the two-tag cap for a plain tag while it lasts. His ring flashes for 0.4s, a ring going out and
  fading (none under reduced motion), and the **Gather** sound plays, a synth recipe (the catch's slap, then two notes going up a
  fifth apart, made to carry on a phone speaker): no recording was reused.
  When the ball comes from the other side, an 80ms hold with no shake, never for Kids or Minis. Only where the ring is on him: in
  Pro Mode a teammate who wins the ball gets no call, and nothing at all for the CPU, whose banner is its call. None of it in AI v
  AI, the demo or a drill. Kicks caught on the full, a ruck's own ball, a scrum or a lineout and a pass that goes to the wrong man of
  yours are not called: the ring follows the ball there as it always did. A kick-off or a drop-out gathered off the bounce by the
  side receiving it is no longer a Turnover (banner, count or heat point), as a tactical kick and a goal kick already were not.
- **The banners.** Intercepted and Turnover in the winning side's colour, as Line Break already was, lightened as the call's is. On
  Fire waits for the banner of the moment that lit it: a turnover or an interception's 0.9s, a Big Hit's 1.3s, a Try's 1.7s, then On
  Fire, instead of replacing it in the same step (and not at all if the fire has gone out by then). It also waits for any banner said
  while it waits, and for open play: a try's On Fire shows once the conversion's close-up is over and the kick-off is taken, not
  0.2s before the close-up wipes it. The crowd's roar and the buzz go with its banner, whenever that shows. A Line Break still
  lights it with its word over it at once. A Line Break is not called within a second of a turnover or an interception on the same
  carrier: that moment's call is the turnover's. Once the second is up he gets it if he is still clear, carried over On Fire's
  banner if that is showing.
- **No interception out of the passer's hands.** Interceptions stay automatic at the same odds (`pI`, src/ball.js), but nobody rolls
  for one until the ball is **1.5m** from where it left the passer's hands. That is further than the 1.1m an interceptor reaches, so
  a man standing at the passer's hands can never take it, and past the swing of his arms: about the first 0.1s of a flat pass's
  flight. A long pass is the same at its start, and a missed pass that comes down inside 1.5m of the hands is dropped, not taken.
  At b4a25d5 about a third of all interceptions were inside 1.5m of the release (AI v AI 7.3 of 20.4 a match).
- **Nobody who may not play the ball does.** A man down (as before), retiring from a ruck or a maul (`p.offside`), or offside
  cannot intercept, take a missed pass or pick up a loose ball, and the AI no longer sends him after a loose ball. Offside is open
  play's law: a man more than 0.5m (the kick's margin) in front of the teammate who last played the ball as it was played, the
  passer, the kicker or the tackled man who spilled it, until he has been back behind that line. The other side is never offside.
  At your own kick the ring goes to the nearest man who may play its bounce, the kicker or a man behind him, not to a man in front
  of the kicker who would run over the bouncing ball and not be allowed it.

**Measured** on wt/calls, before the kick chase was merged with it for 1.6 (`node tools/calls.mjs --balance`, SEED 7, the same
seeded matches with CALLS off then on). A match, yours / the
CPU's (AI v AI: home / away), before then after:

| | AI v AI, Normal | Bot, Easy | Bot, Normal | Bot, Hard | Casual adult, Easy |
|---|---|---|---|---|---|
| Interceptions | 10.17 / 10.25, 9.00 / 9.09 | 3.36 / 1.98, 3.31 / 1.79 | 5.64 / 3.39, 5.16 / 3.06 | 6.26 / 4.47, 6.63 / 3.69 | 5.04 / 2.79, 4.64 / 2.65 |
| **Both sides** | **20.42, 18.09** | **5.34, 5.10** | **9.03, 8.22** | **10.74, 10.31** | **7.83, 7.29** |
| Clean (not knocked on) | 9.16 / 8.97, 8.13 / 8.16 | 3.00 / 1.75, 3.08 / 1.65 | 5.03 / 3.09, 4.64 / 2.83 | 5.63 / 4.10, 5.90 / 3.23 | 4.46 / 2.62, 4.24 / 2.40 |
| Inside 1.5m of the release | 3.77 / 3.48, 0 | 1.09 / 0.91, 0 | 1.91 / 1.68, 0 | 2.36 / 2.38, 0 | 1.99 / 1.36, 0 |
| By a man retiring | 0.54 / 0.55, 0 | 0.21 / 0.10, 0 | 0.35 / 0.23, 0 | 0.42 / 0.17, 0 | 0.27 / 0.24, 0 |
| Turnovers, both sides | 14.05, 13.21 | 5.28, 4.46 | 6.67, 6.54 | 7.21, 6.95 | 6.67, 6.64 |
| Your calls: Picked Up, Intercepted, Turnover | | 0.49, 3.08, 2.27 | 1.11, 4.64, 2.67 | 1.26, 5.90, 2.04 | 1.20, 4.24, 3.12 |
| Won (yours; AI v AI the home side's) | 46%, 45% | 100%, 100% | 95%, 90% | 54%, 50% | 91%, 87% |

AI v AI is 120 matches at 4-minute halves; the bot (Quick Match's rules, 2-minute halves) 80 a level; the casual adult
(`PROFILE=casual`, Easy) 100. The casual adult's column was measured again after the review fixes (his rare chips now ring a man
who may play the bounce); the others did not move. Interceptions fall by 4 to 13% (both sides), not by the third that came out of the hands: most of
those men still had their roll a step or two later, once the ball was 1.5m out and still within their reach. The ones taken from
the hands and by a man retiring are gone. The bot's 95% to 90% on Normal is mostly the 80's noise: over 320 it is 95% to 93%
(± 1), interceptions 8.84 to 8.00 a match, yours 5.51 to 5.00 and the CPU's 3.34 to 3.00; the casual adult over 400 wins 91%
then 92% (± 1), interceptions 8.33 to 7.11. Fewer interceptions both ways cost a side that intercepts more than it is intercepted
a little, which is you. The man under your ring met a loose ball he may not pick up (retiring or offside) once in 240 matches
(the bot on Easy and on Normal and the casual adult, 80 each), but the bot never kicks in open play and the casual adult only
chips now and then. Your own kicks, staged 150
times at each of two lengths in bot matches (SEED 7): before the ring went to a man who may play the bounce, it went to a man in
front of the kicker 43 times in 150 at each length, and he reached the ball and could not have it 6 times in 300; now 0 and 0, with
the ball kept 19 and 13 times in 150 (19 and 12 before). Offload is 0 here: the bot and the casual adult play Whole Team, where
the offload is yours to press. The calls are 6 to 9 a match where you play (2-minute halves), about two a minute of play, counted
apart from the tags (`call_*`, not `tag_*`), so the contact census's tag stream is as it was.

**About half as many interceptions (25 Dec 2026).** The owner, after a game: "There's quite a lot of interceptions in the game I just played." `PICKS` (src/calls.js) times every man's chance to pick a pass off: by 0.52 for a person's side and 0.42 for the computer's, at every level, Kids to International, cups, club and nation matches, Two Player and AI v AI. So the levels keep their order, and `cpuIntercept` in the tables above is still each level's number before the cut. A person's side keeps a little more because it picks off twice what the computer does: with the same 0.45 for both it lost more than it gave back, and the computer scored more. Not cut: Block, whose Intercepted is your own timing in the close-up, and Skill Games. It draws nothing, so PICKS off (`PICKS='{"on":false}'`) plays draw for draw as before it, which is how every older pin still holds.

**Measured** (`node tools/calls.mjs --balance bot --picks`, and `casual`, `casualN`, `ai`; SEED 7, the same seeded matches with PICKS off then on; 2-minute halves, 4 for AI v AI). A match, yours / the CPU's (AI v AI: home / away), before then after:

| | AI v AI, Normal (40) | Bot, Easy (80) | Bot, Normal (80) | Bot, Hard (80) | Casual adult, Easy (160) | Casual adult, Normal (160) |
|---|---|---|---|---|---|---|
| Interceptions | 9.65 / 9.82, 4.38 / 4.65 | 3.49 / 1.45, 1.79 / 0.68 | 4.59 / 2.34, 2.74 / 0.90 | 6.04 / 2.90, 3.49 / 1.18 | 3.64 / 1.97, 2.12 / 0.85 | 5.04 / 2.54, 2.94 / 1.16 |
| **Both sides** | **19.48, 9.03** | **4.94, 2.46** | **6.92, 3.64** | **8.94, 4.66** | **5.61, 2.97** | **7.58, 4.11** |
| Score | 6.1-5.3, 6.7-6.0 | 33.7-1.7, 34.5-1.6 | 25.7-3.2, 24.3-4.7 | 9.8-7.6, 10.0-9.8 | 17.8-2.6, 17.7-2.8 | 12.6-6.9, 11.9-6.6 |
| Won (yours; AI v AI the home side's) | 48%, 50% | 100%, 99% | 95%, 90% | 54%, 51% | 90%, 91% | 64%, 62% |

The casual adult's matches did not move: his wins and both scores are within the sampling error (2 to 4 points of wins). The scripted bot, who picks off far more than a person does, loses up to 5 points of wins (each figure ± 2 to 6), and the computer scores 1.5 to 2 points more against him on Normal and Hard. Nothing else was changed to answer that. International and Kids were not measured in whole matches; their chances are checked one pass at a time (section 6b).
### Kicking and the chase

The owner, 2026-11-13: "When kicking and chasing down the ball as an attacker, they should have a boost as they have caught
the defender by surprise." He chose **every kicking side** (the CPU's kicks too) and **small**, tuned by how often the kicking
side wins the ball back, noticeable and not a walkover. **His decision for 1.6** (13 November 2026), asked which chase ships
once he had seen that react 0.2 let a chip-spammer win 67% of his matches on Normal (45% before) and 98% on Easy: "Pace Alone
(Recommended): Chasers 8% quicker for 1.5s, and defenders react normally. Chips won back about 11 to 16 points more, so no
chip-spam walkover." So the chase is its pace alone. It is `src/chase.js`, every lever in `CHASE` and read through `chaseLv`:

| Lever | Value | What it does |
|---|---|---|
| `on` | true | `CHASE='{"on":false}' CALLS='{"on":false}' node tools/sim.mjs` plays exactly as b4a25d5, the build before, draw for draw |
| `pace` | 1.08 | the chasers' top speed, times this |
| `secs` | 1.5 | for this long from the kick, easing back to 1 over the last third (the last 0.5s) |
| `react` | 0 | how late the catching side's men the computer runs start: 0, at once, as before the chase (the owner's Pace Alone) |

- **Which kicks.** Every open-play kick (`kickBall`'s kind `kick`: a chip, a long kick, a clearance, a territory kick), by
  either side, in every match: AI v AI, the demo, Two Player, a career, Kids and Minis (it is speed, not contact). Not a
  restart (the kick-off and the 22 drop-out), a drop goal or a charge-down (the ball never gets away), and never in a drill.
- **The chasers.** The kicking side's men onside at the kick (`f.onside`: level with or behind the kicker, by kickBall's
  half-metre), the kicker himself among them, and your ringed man with them. At your own kick the ring goes to the nearest
  man who may play its bounce (`kickRing`, Possession calls), the kicker or a man behind him, so he is always onside and
  always chasing: the kick-chaser's first 100 chips on Normal, played (9 seeded matches, SEED 29, `tools/chase.mjs` section
  3), put the ring on an onside chaser 100 times in 100. On wt/chase, before the calls were merged with it (or with CALLS
  off), the ring jumped to your man nearest where it came down wherever he stood: in 30 of the kick-chaser's matches on
  Normal that man was in front of the kicker, offside, after 139 of his 372 chips (37%; 43 of those 100 with CALLS off),
  and ran at his own pace with no trail. Each carries his seconds left (`p.chase`), read in `maxSpeed` with the other factors, so nothing snaps his velocity as
  `setBoost` would; under a Sprint the bigger of the two applies, never both. It ends the step the other side takes the ball
  (a catch, a gather, its pass) or the ball is dead (touch, a knock-on, a try, the half), and runs on to its 1.5s while his
  own side has it. A chaser shows the gold trail a burst shows.
- **The catching side.** It reacts at once, as before the chase: `react` is 0, the owner's Pace Alone. The late start is kept
  and tunable (`CHASE='{"react":0.2}'`): above 0 its men the computer runs carry on as they were running (`edgeHold`, the
  Easy cover's lag) for that long after the kick instead of going for where it comes down or into their kick shape, and your
  own input is never late (the ring still goes at the kick to your man nearest where it comes down who may play it,
  `kickBall`, and your stick drives him from the next step). At 0 it is idle: a build with its one line cut (`CHASE_LATE=off` in the harness)
  plays exactly as the game ships, draw for draw, and at 0.2 that build plays as 0 does (`tools/chase.mjs`, section 0).
- **No new draw.** Nothing in it draws a number, so CHASE off, with the possession calls off too, is b4a25d5 exactly
  (`tools/chase.mjs`, and the proof behind every fingerprint re-pinned for the two, each kept as `BEFORE_CALLS_CHASE` or as
  its tool names it); CHASE off alone plays as the calls do on their own (`WITH_CALLS`). `CHASE='{"react":0.2}'` tries other
  levers.

**Rejected: react 0.2**, as 98e11c8 had it (the floor of the owner's first band, 0.2 to 0.4; SEED 7, CHASE off then on): the
staged chip 8% to 17%, on Normal the casual adult's chips 31% to 72% and the kick-chaser's 36% to 65% with his wins 45% to
67%, on Easy his wins 87% to 98% (as react 0 gives on those 100 matches: below); the late start, not the pace, won a person's
chips back (he chips over a defence rushing him, and its nearest men ran on the wrong way), 20 to 41 points more where the
aim was 10 to 15.

**Kids and Minis** play the same rule. The Kids chase (`kidsChase`, a child who lets go of the stick has his ringed man run
for the ball at 0.80 of his pace) needs nothing: it reads `maxSpeed`, so on his own side's kick he chases at 0.80 x 1.08, and
on the CPU's he goes at once, as before. Measured (`node tools/kidbots.mjs at 1 200`, and `HALF=90 ... at easy 200`), each
child at the Kids ceiling and then on Easy at the same half, CHASE off then on, his wins and his try margin a match:

| 200 matches each | Ceiling, SEED 7 | Easy, SEED 7 | Ceiling, SEED 11 | Easy, SEED 11 |
|---|---|---|---|---|
| 6 year old | 73% by 1.87 to 79% by 2.15 | 74% by 1.80 to 77% by 2.01 | 75% by 1.86 to 73% by 2.06 | 75% by 2.02 to 81% by 2.23 |
| 7 to 8 year old | 92% by 3.31 to 94% by 3.62 | 89% by 2.67 to 84% by 2.54 | 91% by 3.26 to 90% by 3.15 | 90% by 2.78 to 88% by 2.83 |
| Sharp 10 year old | 100% by 5.93 to 100% by 5.92 | 100% by 5.67 to 100% by 5.59 | 100% by 5.90 to 100% by 6.00 | 100% by 5.61 to 99% by 5.64 |

The children chip now and then, and win a few more of them back; each margin moves by a third of a try or less, about its
noise (± 0.2 a line). By margin the ceiling stays at least as easy as Easy for the 7 to 8 and 10 year olds on both seeds; for
the 6 year old the two tie inside their noise, as they did before the chase (2.15 against 2.01 at SEED 7, 2.06 against 2.23
at SEED 11).

**Measured** at react 0 on wt/chase, before the possession calls were merged with it for 1.6 (`node tools/chase.mjs
--balance`, SEED 7 and SEED 11, the same seeds with CHASE off, as b4a25d5, then on). Every open-play kick is watched from outside the game: a chip is under 20m, a clearance 20m or more from inside the
kicker's own 22, a long kick any other. It is **won back** when the kicking side holds it next (caught in the air, or gathered
off the ground, or grounded for a try), **lost** when the other side does, and **run back** when that side then carries it
10m or more past where it was aimed to come down.

The staged kicks are two even sides (3 in every ability), AI v AI on Normal, 240 seeds a side, both sides kicking: a chip
(11 to 15m, as a person's are) over the last man by a kicker through the line, with the sweeper 8 to 12m ahead and the
beaten men turning; a long kick (aiKick's territory kick) from the kicker's own 40 and a clearance from 12m out, both into the
game's own defence. A person's chips are the casual adult's (`PROFILE=casual`, his occasional tap of Kick) and the
kick-chaser's (the casual adult tapping it ten times as often), against the CPU as played, 2-minute halves.

| Won back, before then after (kicks) | Chips | Long kicks | Clearances |
|---|---|---|---|
| Staged, SEED 7 (480 each) | 8% to 20% (home 11 to 24, away 6 to 16) | 0% to 0% | 0% to 0% |
| Staged, SEED 11 (480 each) | 5% to 17% (home 4 to 15, away 6 to 19) | 0% to 0% | 0% to 0% |
| AI v AI, Normal, 4-minute halves, SEED 7 (120 matches) | none kicked | 2% to 0% (53, 48) | 0% to 0% (401, 413) |
| AI v AI, Normal, 4-minute halves, SEED 11 (120) | none kicked | 0% to 0% (48, 48) | 0% to 0% (410, 438) |
| Casual adult, Easy, SEED 7 (100) | 46% to 55% (195, 182) | 0% to 0% (19, 19) | 1% to 2% (88, 83) |
| Casual adult, Easy, SEED 11 (100) | 44% to 52% (227, 190) | 0% to 0% (17, 16) | 0% to 1% (99, 97) |
| Kick-chaser, Easy, SEED 7 (100) | 46% to 56% (1450, 1599) | 0% to 3% (28, 38) | 0% to 2% (120, 129) |
| Kick-chaser, Easy, SEED 11 (100) | 47% to 58% (1459, 1509) | 0% to 0% (29, 29) | 2% to 2% (132, 117) |
| Casual adult, Normal, SEED 7 (100) | 31% to 47% (147, 161) | 4% to 7% (24, 30) | 1% to 2% (110, 103) |
| Casual adult, Normal, SEED 11 (100) | 31% to 47% (159, 165) | 6% to 4% (35, 26) | 2% to 1% (89, 104) |
| Kick-chaser, Normal, SEED 7 (100) | 36% to 48% (1221, 1271) | 2% to 6% (57, 52) | 1% to 2% (152, 123) |
| Kick-chaser, Normal, SEED 11 (100) | 36% to 48% (1174, 1246) | 6% to 5% (49, 55) | 1% to 5% (149, 132) |

A chip won back is caught in the air nine times in ten, before and after. Of the chips the other side took, the share run
back 10m or more falls with them (the kick-chaser at SEED 7, 9% of all his chips to 7% on Easy, 16% to 13% on Normal). The
CPU's own kicks hardly come back either way (0% to 5% a run): it never chips, and its long kicks and clearances land on a man
or in touch.

| Matches, before then after | Won, SEED 7 | Won, SEED 11 | Tries, SEED 7 | Tries, SEED 11 |
|---|---|---|---|---|
| AI v AI (home's share) | 46% to 47% | 47% to 39% | 0.68-0.47 to 0.65-0.55 | 0.59-0.60 to 0.49-0.59 |
| Casual adult, Easy | 91% to 92% | 99% to 89% | 2.71-0.29 to 2.70-0.23 | 2.88-0.28 to 2.61-0.31 |
| Kick-chaser, Easy | 87% to 98% | 91% to 95% | 2.64-0.44 to 3.26-0.25 | 2.93-0.31 to 3.40-0.31 |
| Casual adult, Normal | 47% to 50% | 50% to 56% | 0.97-0.82 to 1.07-0.93 | 1.13-0.94 to 1.22-0.83 |
| Kick-chaser, Normal | 44% to 57% | 54% to 59% | 1.14-0.96 to 1.37-0.81 | 1.04-0.83 to 1.33-0.88 |

The rows whose change was near its noise (± 3 to 5 at 100 matches) again on wider samples, the first 100 matches the same,
and the two Normal rows at a third seed, SEED 23 (the independent check's, 2026-11-14):

| Wider, before then after | Matches | Won | Chips won back |
|---|---|---|---|
| Kick-chaser, Easy, SEED 7 | 300 | 90% to 95% | 47% to 57% (4379, 4697) |
| Kick-chaser, Easy, SEED 11 | 300 | 90% to 94% | 46% to 58% (4395, 4569) |
| Kick-chaser, Normal, SEED 7 | 300 | 44% to 58% | 37% to 48% (3500, 3731) |
| Kick-chaser, Normal, SEED 23 | 300 | 40% to 59% | 37% to 48% (3384, 3565) |
| Casual adult, Normal, SEED 23 | 300 | 49% to 48% | 41% to 48% (500, 507) |
| Casual adult, Easy, SEED 11 | 300 | 95% to 93% | 47% to 55% (629, 568) |
| AI v AI, Normal, SEED 11 (home's share) | 360 | 45% to 40% | none kicked |

**Against the owner's aim.** A person's chips come back 7 to 12 points more often over the wider samples (the casual adult
+11 on Normal over 400 matches at SEED 7, below, +7 on Normal over 300 at SEED 23 and +8 on Easy over 300; the kick-chaser +10
to +12 in all four of his 300-match rows; over 100 matches, +8 to +16), where the aim is about +10 to 15 and the owner was
shown 11 to 16: the casual adult at SEED 23 (41% to 48%, ± 3 on the gain) falls a little short of both. The staged chip +12
on both seeds.
For a player who kicks now and then it is a chip that comes back more often and not a different match: the casual adult's
results move inside their noise (SEED 11's 99% to 89% on Easy is 95% to 93% over 300). On Easy the chip-spammer wins 4 or 5
points more over 300 matches (90% to 95%, 90% to 94%: SEED 7's 87% to 98% over its first 100 was mostly noise), and scores
0.4 to 0.55 tries a match more. AI v AI plays as it did inside its noise (its kicks are long, and the catching side fields
them either way): SEED 11's home share, 47% to 39% over 120 (± 5) and 45% to 40% over 360 (± 3), against 46% to 47% at
SEED 7. **For the owner: the chip-spammer on Normal** still gains more than the aim's "within about 10 points": 44% to 58%
over 300 matches at SEED 7, 54% to 59% over 100 at SEED 11 and 40% to 59% over 300 at SEED 23 (+19), against 45% to 67% at
react 0.2 (SEED 7, 100 matches). On SEED 23's first 60 he goes 35% to 62% as it ships and 35% to 63% at react 0.2: as many
matches won as the rejected late start, by less (a mean score of 8.9-6.3 against 13.2-6.9). His chips come back +11
to +12 there, in the aim; it is the tries they lead to (1.05 to 1.38 a match at SEED 7 and 0.98 to 1.26 at SEED 23,
over 300) that tip his matches. Pace and secs are the owner's (1.08 and 1.5) and stay as he set them; a smaller pace
(1.06, say) or a shorter chase would be his call.

**The band.** `node tools/chase.mjs --balance band` holds a person's chips to the owner's aim from here on: the casual adult
on Normal, 400 matches at SEED 7, CHASE off then on, must win back more of his chips and at most 20 points more. It measures
37% to 48% (+11.1 points, on 641 and 659 chips). At 1.6, with the possession calls merged in (the same 400 matches, the calls
on in both runs, 2026-11-14), it measures 38.7% to 47.1% (+8.5 points, on 631 and 660 chips): inside the band, a little under
the aim of about +10 to 15. `tools/chase.mjs` bands the staged chip in the gate too (section 7).

**Long kicks** miss their aim of a little more where the computer fields them (staged 0% to 0% on both seeds; AI v AI 2% to
0% and 0% to 0%, 0% to 1% over 360): a long kick hangs longer than the chase lasts (doKick's 0.8s plus its length over 28:
2.2s at 40m, 2.9s at 60m), and the catching side's sweeper is under it either way. In a person's matches they come back a few
points more or less either way (0% to 7% a run, on 16 to 57 kicks), so loosely.

**Closed at 1.6: your man after your own chip.** On wt/chase this was open for the owner: the ring jumped to your man nearest
where it came down, 37% of the time he was in front of the kicker and did not chase, and making him always chase would have been
a change of behaviour and a re-pin. The possession calls made that change for their own reason (a man in front of the kicker
may not play the bounce, so the ring goes to one who may: `kickRing`), and it settles this too: the ringed man is now always
onside, so always a chaser, after 100 of a person's chips in 100 (The chasers, above). No chase lever moved; the re-pin is the
1.6 merge's.

### Side Step and Dummy

Every lever is in `MOVES` (`MOVES='{"step":{"push":4}}' node tools/bot.mjs`). `gestureStep` runs once a step for each human
slot after `userStep`, only while his ringed man carries in open play with neither Pass nor Kick held (both aim with the
stick). It reads `inputOf(t).world()` only: L = j.y across the pitch, F = j.x × dirOf(t) along the run, so either team,
either seat, touch, pad and keys are one rule. The history is cleared at a new carrier, at any step he is not carrying in
open play (a cut, a set piece, the ball in the air: `M.stepN` counts every update, close-ups included, and a gap resets it),
on a lifted thumb, on the stick's restore after a duel, at `newMatch`, on a seat change and on resume.

- **Side Step.** The last 4 steps of L are kept (67ms of real time, however slow the match: `stepGap`). It fires toward sign(L) when |L| ≥ 0.45, |j| ≥ 0.6 and L has risen 0.45
  inside the window; it is armed from each carry, any flick disarms it (acting or not: outside a tackler's reach a flick
  is steering), and it re-arms once |L| < 0.3. It acts with a standing opponent within 4m, 1.25s since the last step
  (side back to -0.9) and 0.10s on the ball: `side = 0.35` (x0.65 tackle odds while it lasts, no Get Past or Key Pass
  cut-in), a 5 m/s dart along the stick (the AI's own step stays 4), the Side Step tag, the whoosh and a 15ms buzz on
  his seat. A Pass inside 0.15s drops the tag (that flick was an aim). A fresh up or down key is a flick on its own.
- **Dummy.** The run held at F ≥ 0.7 for 0.20s, F pulled to ≤ 0.3 within 0.15s, then back to ≥ 0.6 within 0.30s,
  with the ring on a teammate (`shownPass(c).to`) and a standing AI defender ahead within 1.5-9m who is not a human's
  ringed man; 2.5s cooldown, on the carrier (`c.dumAt` against `M.dclock`, as the CPU's is), so a lifted thumb, a pause
  or a duel's restore clears the gesture's shape but never the cooldown (inside `inp.gest` it was one Dummy every 0.3-0.5s
  with a lift between). He bites with chance `bite[level]` 0.9 / 0.75 / 0.6 at the carrier's level: for 0.6s his
  `computeTargets` target is the man in the ring (`p.bite`, `p.biteTo`), wrong-footed (x0.5 pace for 0.5s), shoved
  3 m/s that way and unable to tackle for 0.4s; the carrier keeps the pace he had before the pull. Tagged Dummy
  (with the whoosh and buzz) or Not Fooled. On keys the pull has to be a fresh press of the back key (A or Left
  attacking right, D or Right attacking left), with forward held or let go.
- **The CPU** dummies from `aiCarrier`'s think when its nearest man ahead is 2.5-7m off, `bestReceiver` exists and 2.5s
  have passed, with chance `cpu[level]` 0 / 0 / 0.04 a think (Hard only, about 4 a match), only when a human
  defends, so AI v AI draws nothing (`sim.mjs` is byte-identical to the build before it); it never sells your ringed man.
- **Measured** (`.claude/specs/scratch/feedback/build/del.mjs`, 500 child-like thumb paths each through the game's own
  floating stick into a staged carry): a single flick fires the Side Step 91% of the time (median 67ms from the
  gesture's start), flick-and-return 90%, a double tap 95% (on its first leg), back-and-on fires the Dummy 99%
  (217ms) and the Side Step never, a waggle fires a step on its first leg, a slow swerve 6%, a lift and replace nothing.
  On keys a single tap across fires 100% at once and back tapped with forward held is a Dummy 100% (100ms); forward
  let go and pressed again is nothing. False fires from ordinary steering (`ff.mjs`, 40 Normal matches a device model)
  are under Measured baseline.
- Checked by `tools/moves.mjs` (95 asserts) and additions to `contact.mjs` and `duels.mjs`.

### Goal kicks

A conversion or a penalty goal cuts to a still, floodlit shot from behind the kicker, at pitch level, with the posts
centre-screen. Every kick at goal is a drop kick, as sevens law requires. The camera never moves; only the arrow does.

- **Aim.** The stick steers a gold arrow on the grass (18°/s at full tilt, clamped to ±30° of the posts' centre). On
  Normal and Hard the arrow starts on the posts' centre on every kick, your first ever included, and allowing for the
  wind is the skill (until 2026-11-11 the first kick ever had the Easy aids). A dotted chalk line runs on from the
  arrow to the goal line and ends in a tick, so you can see which upright you are pointing at. Normal shows the arrow
  and its line for 3 seconds from the end of the cut-in (match time: about 3.4 real seconds at the match's pace), then
  fades them over 0.3s; Hard never shows them at rest. On both, steering shows them, and they fade out from 0.6s after
  the stick stops (the owner, 2026-11-11: "Normal and hard difficulty shouldn't have the kick aligned with the wind. It
  should just be aiming at the posts and then the player has to adjust. For normal difficulty, you get a few seconds
  maybe of the arrow. Hard, you don't get any", and Arrow While Steering for how you know the aim). The numbers are
  `KICK.show` and one helper, `arrowShow(level, since the aim was yours, since the stick last moved it)`, reads them.
  Holding Kick shows nothing new, so Power is no way to peek; a pause resumes with Normal's 3 seconds afresh; a drop
  goal is the same, on the chargers' clock. On Easy the arrow starts on the posts too, but always shows, and the aid
  is the real flight path, 16 dots ending in a gold dot where the ball would cross, or a chalk cross where it would
  land short. The path bends with this kick's wind, so you see the drift and aim off yourself, and it follows the
  arrow as you steer (the owner, 20 Dec 2026, passing on a 9 year old tester's verdict: "the conversions being a bit
  too easy because the arrow is set up perfectly for the wind"; until then Easy's arrow started on the wind-corrected
  line). The band follows the arrow too (`aimAt`), so the gold is honest for the aim you have; a drop's gold stays
  where it opened, set for the kick aimed off along the path, because its meter fills while you steer. Kids keeps the
  arrow set for him on the wind-corrected line, as before. While you hold, the path follows the live meter: you watch
  it fall short, clear the bar, then hook left.
- **Power.** Hold **Kick**. The meter beside the ball fills in about a second, chalk below the band, gold inside it,
  coral above. Let go in the gold. Under the band the ball is slower, flies lower and fades right; over it hooks
  left. The band is derived from the flight for this spot, kicker and wind, so it moves up, narrows and fills faster
  with distance. A release under 12% is ignored, a cancelled touch is never a kick, and a finger already down when
  the cut-in ends must lift and press again.
- **Strike.** Two strides, the ball meets the ground on the mark as the boot arrives, a 70ms hit-stop, a thump.
- **Wind.** Drawn once per match (30% at 0–3 mph, 45% at 4–11, 25% at 11–18), turned round at half time, and gusted a
  little for each kick. The coral pennants on the posts stream downwind, and the chip at top-left gives the number;
  under 2 mph it reads Calm and there is no hidden breeze. The wind is a constant push on the ball. It only acts on
  kicks at goal; punts, chips and restarts are unchanged.
- **Verdict.** A grade over the result: Pure Strike, Overcooked, Under-Hit, Wind (it would have scored in still air),
  Off the Post, Off the Bar. The ball is judged against the real uprights and the 3m bar, with the ball's radius: a
  post hit below the bar can't score. The points go on at the crossing. A tap from 0.25s after the verdict skips the
  rest.
- **CPU kicks** play the same shot from behind their kicker, in any interactive match, with a chalk arrow that swings
  to show their aim-off and no meter. The big button reads **Skip**: the result was fixed when the kick was set up, so
  skipping can't change it. Headless runs, AI v AI and the menu demo fly the kick instantly on the top-down pitch.
- **Penalty card:** "34m to the Posts · Wind 9 MPH", or "· Calm". Kick at Goal is disabled when this kicker can't
  reach the bar in this wind, and a kick at goal is taken from at least 10m out.
- **Drop goals.** Carrying the ball 6–40m from their line, within 42m of the posts and 40° of square, with the stick
  not pointed at touch or back, the small button reads **Drop Goal** whenever the kick is viable: in range (a calm pure
  strike reaches the bar) and at a bearing that can go between the posts, whatever the defenders are doing (until
  2026-10-17 it also had to be sure a pure strike released 0.1s late would get away from them). A tap is still a chip. Hold it 0.20s and play freezes and cuts in with your thumb
  still down: the meter fills while you hold (faster than a placed kick: 0.80s at 12m on Normal, with a band 1.3x
  wider), the stick steers the arrow as you hold, and the nearest three defenders charge from where they stood,
  accelerating to their top speed. Let go and he drops it, striking the half-volley 0.25s later. A charger within
  1.0m before you release is **Smothered** (a tackle and a ruck); within 1.0m before the strike, or a ball that
  passes within 0.9m of him under 2.4m, is **Charged Down** (a loose ball). Otherwise it flies as a placed kick: a
  goal is 3 points and a kickoff, wide or dead is their 22 drop-out, off the woodwork is a loose ball in front of
  the posts, and a drop that falls short cuts out 0.6s after the strike with the ball still live, so both sides
  chase it. One rule (`blockedBy`) decides the outcome, and one posts rule (`judgeCross`) judges every
  ball that crosses a goal line, ordinary kicks included. The label runs the game's own step on the whole world
  through the 0.20s hold (the kicker on his stick, the AI's chasers and line as the AI drives them, collisions
  included, everyone put back afterwards, nothing random drawn), judges range and bearing where that leaves him, and
  notes the chargers as the hold will leave them: every opponent ahead of him or level within 15m, and behind him only one
  inside the shoulder radius (`shoulder`, 4m): a man on his shoulder is a charger, a chaser 5m behind at full tilt is
  not, at the label and in the close-up alike. The hold is counted in steps: the press opens the close-up on the 12th
  (the ceiling of `hold`/STEP) and the label projects exactly the 11 that run before it. In the close-up the kicker, the ball and the chargers are
  drawn in one list by depth, so a charger closing from behind or beside him goes over him, not under; he is not drawn
  until 2m in front of the lens, fades in over the next 2m, never stands taller than 0.6 of the screen, and one who
  stops the kick lands on the side he came from. The label is
  decided at the press. A Drop Goal press opens the close-up on the 0.20s step whatever moves in the meantime, and
  reads Drop Goal throughout; a Kick press stays a kick. The aim and the arrow follow the placed kick's rules above.
  No kick's hand-back is a turnover: a charged-down drop regathered by either side, a rebound off
  the post or a short drop gathered by the defence are kicked balls, as a punt is. The CPU drops only when the
  charging rule says its strike would get away (`cpuDropOffer`, the test the label used to share), judged on the clock its strike keeps (the world projected through his 0.25s wind-up, then a
  strike with your players given 0.30s to react), winds up for 0.25s in the open (a tackle then is a normal
  tackle), is checked against every one of your players where they really stand, and flies in the top-down view
  with no close-up. A man of yours closing on him charges it down: 4% of offered CPU drops when your man sprints at
  him from 2–11m away, with 13 more tackled in the wind-up per 2,760. A tactical kick's charge-down (the 30% roll)
  is unchanged: the defender stays where he stood.

Balance: Normal equals the CPU's own kicking rate (the only rate the old game had measured), Easy is 10 points above
it and Hard 10 below, and sitters under the posts never miss. Measured with `goalkicks.mjs --rates 4000` at each of
SEED 11, 42 and 3 and averaged (12,000 kicks a cell, good to about half a point), kicking 3, the match wind
distribution; you are the headless bot driving the real input path, the CPU is `cpuKickInputs`. Each cell is Easy /
Normal / Hard.

| Spot | You | CPU |
|---|---|---|
| Conversion, in front | 100 / 100 / 100 | 100 / 100 / 100 |
| Conversion, on the 15m line | 79 / 62 / 53 | 56 / 63 / 66 |
| Conversion, touchline | 52 / 41 / 34 | 37 / 44 / 45 |
| Penalty 22m, in front | 89 / 83 / 75 | 76 / 81 / 84 |
| Penalty 30m, 15m off centre | 78 / 64 / 54 | 57 / 65 / 68 |
| Penalty on the 15m line, 30m out | 66 / 54 / 46 | 48 / 56 / 57 |
| Penalty touchline, 22m out | 54 / 44 / 37 | 39 / 46 / 49 |
| Penalty 40m, in front | 74 / 61 / 47 | 54 / 61 / 65 |
| Penalty 45m, 10m off centre | 63 / 50 / 43 | 45 / 51 / 55 |

You are 2.1 points rms from the build spec's bot column and the CPU 1.1 from its. Easy runs a few points above the
spec on wide kicks: its band follows the aim you steer to, so a kick aimed off along the path really does score with a
band-centre release. Since 20 Dec 2026 Easy's arrow starts on the posts and the Easy column is a person reading the
bent path (`kickBot`: he steers until the path's end dot, drawn at the band of the aim he has, is between 20% and 80% of
the way in from the near post, with half a degree of thumb); it was 100 / 80 / 55 / 89 / 79 / 67 / 57 / 76 / 64 with the
arrow handed to him.

**Easy's arrow on the posts (20 Dec 2026).** The aim is now his job. A player who reads the path loses little; one who
never steers pays in the wind. A player who steers the path's end dot to the middle of the posts has the aim Easy used to
hand him, so for him kicks are no harder than before: steering the dot (drawn at the band of each aim) to the middle
with half a degree of thumb, 3,000 kicks a spot at SEED 11, he makes 79, 54, 89, 79, 66, 57 and 75 at the seven spots
below, against 80, 55, 90, 79, 66, 57 and 75 for `kickBot` before with the arrow handed to him (scratch runs, the review
of 20 Dec 2026). The change bites for a child who does not steer, or stops short of the middle. Easy, kicking 3, 3,000
kicks a spot at SEED 11 (`kickBot`'s release, the arrow never moved), against the same kicker before, when the arrow he
never moved was already aimed off:

| Easy, never steering | Before | After | After, by wind under 4 / 4 to 11 / 11 mph and over |
|---|---|---|---|
| Conversion, on the 15m line | 80 | 67 | 81 / 73 / 40 |
| Conversion, touchline | 54 | 35 | 52 / 32 / 18 |
| Penalty 22m, in front | 88 | 87 | 89 / 88 / 84 |
| Penalty 30m, 15m off centre | 80 | 70 | 79 / 77 / 47 |
| Penalty on the 15m line, 30m out | 68 | 56 | 67 / 62 / 32 |
| Penalty touchline, 22m out | 59 | 40 | 58 / 39 / 20 |
| Penalty 40m, in front | 76 | 64 | 76 / 68 / 39 |

In a match, the casual adult on Easy (`PROFILE=casual`'s open play, 480 Quick Matches of 2-minute halves at SEED 7,
arcade, live duels) converted 84.6% and kicked 85.6% of his penalties before. After, reading the path, 86.0% and 81.1%
(about 180 penalties a run, so ±3 points is noise; 85.0% and 81.7% before the review's fix to the reader, which now
reads the path at the band of each aim, as the game redraws it); never steering, 73.7% and 79.8%, his wide conversions
(22m or more off centre) down from 72% to 51%. He won 90% of those matches before and after, and 87% never steering. In
the Kicking drill (600 runs) the mean stars are 2.60 before and 2.60 reading the path (2.52 before the reader's fix),
and 1.70 never steering, so never steering the arrow costs about a star, as the drill's card says. Kids, its aim still
set for him, plays exactly as before: `kidbots.mjs` prints the same lines, digit for digit. The levers are all in `KICK`
in `index.html`, and
`GKTUNE='{"band":[0.15,0.13,0.10]}' node tools/goalkicks.mjs --rates 2000` tries values without an edit: `band` is
the main dial (±0.01 is about ±3 points at 30m), `bandMin` floors the width on long and wide kicks, `fill` is the
meter speed, `hook` and `push` the curl, `kw` the wind's pull, `cpuSig` and `cpuAim` the CPU.

**Drop goals**, the headless bot through the real path (press, the 0.20s hold, the close-up), kicking 3, pace 3, the
match wind distribution, 2,000 drops a cell at each of SEED 11, 42 and 3 and averaged. Each cell is Easy / Normal /
Hard; the spec's table is in brackets.

| Drop | Made, no charger | Full tilt charger 12m away as the meter starts: made / charged down |
|---|---|---|
| 20m, in front | 87 / 81 / 72 (86 / 79 / 71) | 88/1 · 82/1 · 73/2 |
| 30m, 10m off centre | 70 / 56 / 44 (71 / 56 / 42) | 71/0 · 56/1 · 45/1 |
| 35m, in front | 70 / 54 / 41 (68 / 56 / 39) | 70/0 · 54/3 · 39/8, offered 6% of the time on Hard |

Every no-charger cell is within 2 points of the spec. A charger standing 6m off is never offered. One jogging in
from 10m is offered only on Easy at 30m (80% of the time, and the average bot is charged down on 14% of those), and a
full-tilt charger 12m away at the press only on Easy, plus one time in five on Normal at 30m (a sixth of those
charged): those cells sit on the offer's boundary, where a release 0.1s late is the promise and the bot's late tail
and 4% fumbles land on the wrong side of it. An offered drop released on time got away every time measured: 0 of 23
charged or smothered over 108 bot matches, and 0 of 48 at the standing-charger boundary. The drop levers are
`dropBand`, `dropFill`, `elev.drop`, `rushMul`, `rushAcc`, `block`, `lat`, `reach`, `offerLate` (how late a release
the label still covers), `hold` (the B hold that opens the cut), `shoulder` (how far behind the kick spot a chaser
still counts) and `cpuReact` (the CPU's reaction margin).

**Offers.** The shoulder radius sets how often the label comes on. Measured with the verifier's `press` probe: 36
matches of 120s halves (12 a difficulty, SEED 21), the carrier pressing B on 8% of the steps the label reads Drop
Goal, once with the stick held at the posts and once with the average bot's own stick, every offered drop released on
the band's centre.

| `shoulder` | At the posts: label on / presses a match | Bot's own stick: label on / presses a match | On-time drops stopped |
|---|---|---|---|
| 3m | 4.3 / 3.3 | 1.75 / 1.4 | 2 of 185 (98.9% away) |
| **4m** (shipped) | 3.2 / 2.3 | 0.9 / 0.7 | 0 of 102 (100% away) |
| 6m | 1.4 / 0.7 | 0.14 / 0.1 | 0 of 34 (100% away) |

Counting every chaser within 15m (the build before the radius) the bot saw the label once in seven matches; 4m puts
a carrier running at the posts at two or three a match and the bot at about one, with the man on the shoulder still
a charger.

## Files

- `index.html` is the whole game in one page. GitHub Pages serves it from `main`.
- `docs/clubs-local.json` is the county clubs' research (1.7): every club of England's 2025-26 National League 1 and 2, Regional 1,
  Regional 2 and Counties 1 by county, with its sources, its kit's confidence (confirmed, reported or a guess), its design and third
  colour where the owner's research gives them (for 1.8), the second XVs left out, the county cups by level and every decision made for it. `node tools/clubs-local.mjs` turns it into `src/clubs-local.js`, refusing on
  any code not unique against the game and the nations, a name over 16 or the same to the game as another side's, a kit not hex, a level
  not its league's, a county under six, a cup not plain or out of level order, a design not one of plain, hoops, halves, quarters, stripes,
  sash and band (or hooped when it is not hoops), a third not hex; `--check` says whether the file is current.
  - **`node tools/local.mjs`:** the county clubs, in the default gate (tools/CHECKS.md has the whole list): the build with LOCAL off as
    1.6 (in a child), every research club once, ids and names, six a county, the Pitchero kits and lines (none of its kits looking the
    same as another in its county), the owner's kits (no guess or free choice looking like another kit in its county, the sourced pairs
    as decided, designs carried and read by nothing), the ratings in their bands and their tables' order (from Regional 1 down a step, Farnham 58), the
    county cups and their rivals, the ladder, the Filter and the search, the home's Local tier and Other County, saves with the new keys,
    the place-only lines; its browser part, every new club's card and the Filter at the five sizes.
- `tools/` runs the engine headless in Node. `SEED=n` makes a run repeatable. Run the tools after any change to
  speed, tackling, AI, set pieces or duels.
  - **`node tools/duels.mjs`:** 200 asserts (SEED 1 unless set). It checks:
    - every duel fires from a staged position, and none fires when you steer away;
    - the Tackle duel's trigger (2026-10-17): it fires with the carrier 0.35s on the ball and not at 0.25, with a man of
      yours level with the carrier or half a metre behind him, or goal-side 7.6m off, and not with one goal-side 5.8 or
      6.5m off; front-on (0.4m goal-side is refused) and the 6m band as they were; `TDUEL` pinned as decided (reverted
      with `TDUEL='{"hold":0.5,"lastBack":1,"lastR":10}'`, five asserts fail);
    - the world freezes during a close-up;
    - the Step Left / Step Right direction pin;
    - the sure-pass target, and that the Key Pass burst runs upfield;
    - the three Dummy outcomes;
    - outcomes, fallbacks and the gate;
    - that scrums release at the mark;
    - the scrum (2026-10-17): the stick at rest, forward and back giving the same shove at every step and the same result
      (home side and one player as the away side), the Normal rates at 6 and 7 taps a second with and without a Good Hit
      (your put-in kept, theirs stolen 20-45%, no penalties against), the steal order Easy > Normal > Hard, the penalty
      line at `SCRUM_DOM`, the Pushover from 10m out, the same line in `updateScrum` (both packs stilled, a shove staged
      0.2m short runs on, at the line it ends on the next step), 8 taps a second winning a penalty or pushover on your own
      put-in over 10% of the time (0% with the scrum ending at the old 2.0), and that neither the Help page nor the README
      tells the player to hold the stick;
    - the ball to the pack ahead (2026-11-09), staged with both packs stilled: 0.3m past the line on their put-in is yours,
      Against the Head said in your colour, 0.3m short (and 0.3m up from the mark) theirs, Scrum Won said in theirs; on your
      put-in 0.3m ahead of the line kept, 0.3m behind it lost Against the Head, 1.0m gained Go-Forward Ball; dead level on
      the line and inside `SCRUM_TIE` the put-in's both ways, 5cm past it not; the corner tag naming the put-in, then the
      side that won the ball; at every 1cm of the shove on both put-ins the bar's fill leaning the way of the side whose
      ball it is (none at dead level); `drawScrum`'s bar a third full your way at the mark, empty on the line, half full
      their way 0.6m behind it and a whole half at `SCRUM_DOM` either way, with the ball drawn by the name of the side
      whose ball it is; its packs meeting a third of the way your way at the mark, in the middle on the line, half way
      their way 0.6m behind it and where they always did at `SCRUM_DOM`, on their put-in 0.3m short of the line their
      pack seen driving yours back and 0.3m past it yours driving theirs, leaning the way of the side whose ball it is
      at every 1cm on both put-ins, and a drill's exactly where the shove puts them; two player both seats, staged (0.3m
      past the line on the other's put-in wins it, said for that player; 0.3m short leaves it) and played (7 taps a
      second each keeps the feeder's ball 10 of 10 both ways, 8 a second against an idle pack takes it); and Kids' line
      and shove (`KIDS.scrum`);
    - the Key Pass runner box (7m fires, 8m is a Get Past), and the gesture history cleared by the stick's restore after a duel;
    - slow motion (2026-10-17): for every kind at every level, the windows, tells, plan, verdict, judged time and random draws
      are the same with and without it on one seed, the scene clock is always on a whole frame and the slide-in is not slowed,
      the ring opens about 0.6 x secs later in real time (full speed by then), the slow phase is longest on Easy then Normal
      then Hard, the rate schedule (0.4 through the slow phase, 1 from 0.03s before the ring, a rising ramp between with
      frames part way up it, not a jump), Resume before the ring starting the slow phase again, instant mode untouched, two
      player's lock on the same frame, the drawing mid slow phase using the held-back fraction (the same frame drawn with 0
      and 0.9 of a frame held back gives different canvas calls, and drawn twice the same) with nothing non-finite, a bot
      match the same match with more frames frozen,
      and that the Help page and this README say it. On a build without it, 12 of these fail.
  - **`node tools/bot.mjs [n] [half] --duels live|instant|off`:** a scripted average player against the CPU on each
    difficulty, with duel counts and win rates, goal-kick rates for both sides (`kicks us 70% (378) them 69% (109)`),
    and three contact lines: tackles, broken, rucks by length, Big Hits by side; turnovers by kind, offloads, fends,
    jolts, Ankle Taps, Tripped; sprints by side with seconds, penalties, knock-ons by kind, and the tags a match. The
    bot holds Sprint to run down a carrier who is clean through and to carry into space, offloads on 40% of cues and
    never presses Pass in a tackle, and a line of Side Steps and Dummies by side; `HABITS=0` is the old bot exactly (it mashes Pass in a tackle), `NOSPRINT=1`,
    `NOSPRINTBALL=1` and `NODIVE=1` turn single habits off. `GAME=path` runs any tool against another copy of the game.
    `--arcade` plays Quick Match's rules (and on Easy the edge). `PROFILE=casual` plays the casual adult on Easy (2026-11-10),
    `PROFILE=bot` the scripted bot the same way: Quick Match's rules, 2-minute halves, each match on its own seed (SEED 7 unless
    set) over `JOBS` processes, reporting wins, tries, Line Breaks, broken tackles, Fends, On Fire, Side Steps and Dummies (Easy),
    and the tackles your carrier breaks at a sprint: how many, how many were Fends, how far he carries on and a try from it (20 Dec
    2026). `SEEDS=7,11` plays the matches at each seed as one row; `HOLDSPRINT=1` has the casual adult keep Sprint held into contact.
  - **`node tools/edge.mjs`:** the edge on Easy (2026-11-10), in the default gate: who has it, each lever's size, the Line
    Break and its call, On Fire's Easy numbers and the meter, EDGE off drawing exactly as 90353c3 (Easy).
  - **`node tools/knock.mjs`:** the knock-ons (2026-11-11), in the default gate: each lever's size, the Big Hit's spill
    yours only (yours, the CPU's, Two Player, AI v AI), the Knock-On tag, one draw a catch whatever its chance, KNOCK off
    drawing exactly as 20cbcaf (its Two Player match re-pinned on 2026-11-11, when each player's first kick of the
    match lost its Easy path: f83a6f3 with only that change gives the new pin). `--balance` measures the tables in Catching and knock-ons.
  - **`node tools/calls.mjs`:** the possession calls and the interception rules (2026-11-13), in the default gate: each
    path's call, colour and sound, On Fire after its moment, the Line Break held, the call in the tag cap, no interception
    out of the hands, nobody down, retiring or offside playing the ball, Kids and Minis without the beat, AI v AI and the
    demo silent, reduced motion, CALLS off (with the kick chase off) drawing exactly as b4a25d5, both on as the game ships,
    and screenshots of each call in Chromium. `--balance` measures the tables in Possession calls.
  - **`node tools/skip-time.mjs`:** Skip to Full Time (25 Dec 2026), in the default gate: where it is offered, asked once,
    from every close-up to full time by the engine, recorded as played, nothing personal from the computer's play, and the
    pause card, the try's replay and half time's reel in Chromium at three phone sizes and five languages. The replays that
    start by themselves are checked in `node tools/try-replay.mjs`, the cut in interceptions in `node tools/calls.mjs` (6b).
  - **`node tools/chase.mjs`:** the kick chase (2026-11-13), in the default gate: the gate (open-play kicks by either side,
    never a restart, a drop goal or a charge-down), the onside chasers, the pace and its easing and end, the catching side
    at once as it ships (a build without the late start plays the same, draw for draw) and late only when tuned, never your
    own input, no new draw, CHASE off (with the possession calls off) drawing exactly as b4a25d5, both on as the game ships,
    the staged win-back rates in bands. `--balance` measures
    the tables in Kicking and the chase; `--balance band` checks a person's chips against the owner's aim.
  - **`node tools/pressure.mjs`:** pressure, the spill and the egg (2026-11-09), in the default gate: the count's rises
    and resets, the jolt's scaling and cap (measured at counts either side of the line), Pressure On once a possession
    and for either side, a pressure spill always a live Loose Ball, the surge to the side that gathers it from the
    other, the egg's hops (seeded, each smaller, turned at least 0.45 rad, on the pitch or out by the old rules), the
    chase's lead and the CPU's sprint at it, a knock-on's 0.8s beat (its scrum kept when the hooter goes in it), Kids
    and Minis at the gentle cap with `KIDS.jolt` and Stopped as they were, 320 drawn frames with no random draw, the
    words and this README. Its first section pins `PRESSURE` off to b706c3e (AI v AI, the demo, a tool's match, a Kids
    and a Minis match, draw for draw; the maul, merged after it, off too), `PRESSURE` alone off to the maul's own build
    (wt/maul c4980b8), and Bouncy Egg, with it on or off, to the build before pressure (0b1293c, with the Skills Mini
    Games fixes): `GAME=<b706c3e>/index.html node tools/pressure.mjs --pins` gives the first pin,
    `GAME=<0b1293c>/index.html` the last and `GAME=<c4980b8>/index.html` the second (its third line).
  - **`node tools/contact.mjs`:** 336 asserts over the contact engine and Sprint, green on seeds 1, 2, 3, 5, 7, 14, 33
    and 99 (every staged bind that must end in a ruck runs with the jolt switched off, so no seed's draw can turn it into
    a scrum). It checks:
    - a sprint that ends in a fall or a bind charges nothing more to the meter, and the push parts standing men 0.4m a
      step (0.2m round a man on the ground or bound), so nobody sinks into anybody;
    - a staged front-on stick: the bind's length, the tackler on the hip, Wrap / Soft / Big Hit speeds, one commit,
      a ruck of its tier, `contactGuard` releasing a bind whose carrier lost the ball, a third man neither rolling
      nor binding, a bound carrier scoring, a pending pass dying;
    - a forced broken tackle: no bind, the carrier's speed, the slide off the hip and the down times, the fend arm
      set at the commit, and a standing carrier (the slide takes his facing, then the line from the tackler, so the
      two never end on one spot);
    - the tier and stick rates against the closed form, 20,000 commits a case: front-on, side-on, from behind, a
      dive, a sprinting tackler, the Ankle Tap, the CPU's Hard edge;
    - the Second Man's reach and his two tier changes against their own levers; `moveAll` collisions: a man on the
      ground, a bound pair (stepped round, not moved, not parted), the 0.2m-a-step cap, an exact overlap parted;
      the roll-away, retiring (the tackler and the Second Man alike), the ruck race (quick / normal / slow), and that
      duel tackles keep the old body with no random draw;
    - the ring in a ruck: it leaves the tackled man for the teammate who will pick the ball up, the stick places him
      and draws nothing random, a let-go still runs him to the mark and he takes the ball, Pass Kick and Tackle stay
      dead until it is out (and Pass and Kick light again once he has it), a turnover still goes to the defence, a CPU
      side is not moved, and in two player only the attacking ring moves;
    - Switch: the dashed ring, the press and the pulse name one man (nearest the ball, the next if that is you,
      the nearest teammate still in front when yours is behind);
    - wrong-footing after a forced turnover; every timer running out in its stated time give or take a step
      (retiring, with the man a chaser and a sprinter again after it and a ringed Second Man's Tackle dim until
      then; wrong-footed; a stumble; a trip; the Sprint ease-out); your automatic tackle base by level; the Tackle
      press rule, A's dim state, and no second join;
    - the Sprint meter: hold, drain, floor, latch (cleared by a release in any phase), the ease-out charged to the
      meter with no refill while it runs, a re-press climbing back instead of snapping, taps in four patterns buying
      exactly the hold's rate, the multipliers, no stacking with a burst, the ring and the ready / dim states judged
      on the man a press would go to (lit while your man is down if a chaser can be picked, a dim press moving
      nobody), KeyL; the carrier's sprint and drain, control moving the sprint, a duel zeroing it, the meter frozen
      in a scrum and a goal close-up, the hold let go at a close-up's open, its close and `resume()`; the ring moving
      to the best chaser;
    - the CPU's meter on every level (floor, drain, refill, no refill while an ease-out is still running — a tackle that cancels one may refill that step — range, the same burst),
      sparing on Easy, the policy's shape (rates rising by level, clean breaks only) and its gates staged with the
      odds forced to 1 (a man ahead in the lane, 4m of space, letting go inside 2.5m), and the staged 14m / 8m chase;
      staged breakaways (4m back is caught with Sprint, 8m is gone);
    - offloads (one receiver for the label, the press and the ring, whatever the stick says), the ball jolted loose,
      Tripped, fends; a census of 120 bot matches (run-overs, ruck ball hit at once, turnover ball hit at once, the
      last tackler, no steals, no new penalty words, the tag list and count);
    - the words, the four buttons' layout at 667x375, 932x430 and 932x430 with insets (three since 1.46), the stick
      zone and the resting stick under a notch and a home indicator, a near miss within 12px of a circle, the short
      landscape home fitting at 44px, and the stick and Sprint letting go when the phone turns upright; and a render
      smoke test (nothing non-finite, no drawn man jumping over 0.3m a frame, drawing draws no random number);
    - a staged line break: the fullback commits to the tackle within 2.8 / 2.2 / 2.2s (Easy / Normal / Hard), coming
      from the inside shoulder; Easy with two men still in front chases with the near one and keeps a sweeper;
      Normal commits both of the last two while a man behind chases; a retiring last man does not come up; a set
      line of seven keeps exactly one sweeper.
  - **`node tools/goalkicks.mjs [--rates N]`:** about 700 asserts (699 at SEED 11; one line counts its retries). It checks:
    - the closed-form flight against a 1ms integration, the judge's fixtures, and the mirror for the CPU's end;
    - that band-centre strikes score, the band is honest at its edges, over hooks left and under fades right;
    - the wind's drift, headwind and tailwind, and that a kick steered off along the Easy path to `aimFor`, its band
      following, scores in any wind; the first kick ever on Normal and Hard starts on the posts with the line, its band
      at aim 0 and its random draws those of any kick; Easy starts on the posts with the path, the path's end outside
      the posts in a 15 mph crosswind, and Kids keeps the path and the aim set for him;
    - the live close-up end to end in a headless user match, the input guards (a finger already down, a release under
      12%, a cancelled touch, pause and resume), and that no random number is drawn between the release and the verdict;
    - the CPU's watch cut, that Skip gives the same result as watching, the instant path under the menu demo's flags for
      both teams, and that the same inputs through the live cut and the instant path give the same result, score and
      restart (a missed penalty's drop-out included);
    - the rate table above, at N kicks per cell (default 1,200): each cell within the sampling noise of the measured
      table (never under 6 points), each table within 3.5 points rms of the build spec's, and the ordering between
      spots, difficulties and kicking ratings;
    - the wind's range, the half-time turn, the labels and the penalty card;
    - a render smoke test: every spot, every difficulty's aid, both teams and every stage at four phone sizes, and once
      under reduced motion, with no non-finite number reaching the canvas (arguments, dash arrays and property sets)
      and the posts, ball, meter and chip where the spec puts them; early in the aim your arrow is drawn on Easy and
      Normal and not on Hard, the line on Normal only, and the CPU's chalk arrow on every watched kick;
    - the drawn woodwork: 0.5s after a contact the ball is between the uprights and beyond the line on screen exactly
      when the kick scores, and a miss is back in play; the held ball sits at the kicker's hip and does not jump at
      the drop; the flight zoom moves under 0.08 a frame on an in-front conversion; and the verdict banner is clear of
      the ball and the A button at 844x390 and 667x375;
    - drop goals (groups 23–30): the zone (on with a standing charger brought from 14m to 2m in front and with one 6m off
      at full tilt, the man standing 3m in front then smothering the kick in the cut), the B tap v the 0.20s hold through the real input path,
      a release during the cut-in, pause and resume; the charging geometry (12m standing gets away, 6m full tilt is
      Charged Down, no release is Smothered, and with a standing charger at eleven distances the label on at every one
      while the late strike turns from blocked to clear once); every
      hand-back (3 points and a kickoff, the 22 drop-out, the live `g3d` ball with chasers on it, the loose ball off the
      woodwork, the charger 1.2m in front); the CPU's drop (blocked by your man 2m in front, scoring only through
      `judgeCross`, a wide one their 22, the real AI trigger); the one posts rule on ordinary kicks; the drop-rate table
      above; and a render smoke test of every drop stage with two chargers at three sizes;
    - the press decides (groups 31–35): a Drop Goal press opens the cut on the 0.20s step though the stick went to
      touch or a charger landed 3m off, the label holds through the hold, a Kick press stays a kick, a flick to touch
      costs nothing, and the zone is judged where the hold ends; the label's projection is the real step (the kicker's
      run with the stick forward or let go, the chaser turning in, every player put back, nothing random), the label on
      at 31 of 31 distances with a standing charger 7-10m off while the late pure strike is blocked at the near 13 and
      clear beyond, a man on the shoulder in the label's set and the charger in the cut (he stops it with the stick
      forward; with the stick let go he dives at the braking kicker during the hold and misses), and a chaser 5m behind
      out of the set and the cut alike (the `shoulder` lever); the CPU's offer on its strike's clock (your man standing 5m off is offered and charges
      it down by sprinting; 3m, or 8m sprinting, is not), with nothing random drawn; no hand-back is a turnover and a
      tactical kick's charge-down leaves the defender where he stood; and the first drop on a device starts on the posts
      with the line on Normal and Hard (Easy the path, the arrow on the posts), its cut-in marking the tutorial's drop moment
      seen;
    - one step count and the lens (groups 36–38): the press opens the cut on `holdSteps()` and the label projects
      exactly the steps before it, bit for bit, at holds of 0.20, 0.205, 0.22 and 0.25s; a charger 10m behind (staged
      with the radius widened) and one beside the kicker are drawn in depth order over him, none until 2m in front of
      the lens, none taller than 0.6H, no NaN on the canvas, and one who smothers or charges down from behind lands
      behind the kicker; and `kickLabel(t)` reads its own seat, with the HUD passing its team;
    - the thumb (group 39): a Drop Goal label still gives a drop if the stick is let go on the press frame or during
      the hold, a chaser who closes into the shoulder radius as the kicker brakes stays out of the cut (the cut judges
      the chargers behind him that the label saw), and a drop charged down from behind bounces away from the man
      who blocked it;
    - the arrow (group 40): `arrowShow` level by level at and around each edge (Easy always; Normal to 3s then a 0.3s
      fade; Hard never at rest; steering on both until 0.6s after, then the fade; the larger of the two), and the
      drawn arrow and line through the real input path, read off the canvas calls: Normal at 1s, 2.95s, fading at
      3.15s and gone at 4s, back while steering, held 0.5s after, fading at 0.75s, gone at 1s; Power after 3s showing
      nothing and a release under 12% back in Aim still hidden; a pause showing it afresh; Power and the run-up inside
      3s at 0.6 as before and the strike's fade as before; Hard with nothing for 6s at rest and in the cut-in, shown
      while steering either way and gone 0.95s after; the keyboard's D and the pad's d-pad the same on Hard (the aim
      moved and the arrow shown after 0.3s held, gone 0.95s after the release), a key held into the cut-in neither
      steering nor showing it; Easy and Kids at 5s as before; the CPU's chalk arrow on Hard as before; a drop on
      Normal shown at 1s and gone at 3.5s, on Hard none at rest and shown while steering as you hold; steering drawing
      what resting draws and a drawn frame nothing; and the pulse inside the show with motion on.
  - **`node tools/sim.mjs`:** AI v AI matches, with no duels, both sides' goal-kick rates and the CPU's drop goals.
  - **`node tools/twoplayer.mjs [--sym N] [--lock]`:** 717 asserts over the input layer, the sides, the roles, the join screen
    and the match head to head, green on seeds 1, 2 and 11 in about 37s. `--sym N` plays N pairs at 4-minute halves (400 by
    default) and adds the away-side, AI v AI and handicap runs (about 12 minutes); `--lock` runs the lock sweep (about 40s). The
    default symmetry sample is 100 pairs at 2-minute halves. It checks:
    - the keyboard routing (the solo map, the two halves, the lone keyboard seat, preventDefault, repeats, releases, blur,
      the native menu keys in one player, a step from a fresh key in a duel);
    - controllers (edges, the dead zone, trigger hysteresis, an idle pad leaving held keys held, the d-pad as keys and as
      the aim, Start, a mapping-less pad, the stick latched through a cut-in, disconnects in one and two player);
    - the seats (claiming, Use Keyboard, Swap Players, a third pad ignored, a pad on a menu never reaching the slots);
    - the mirror: a team 1 duel (one player as the away side) equals the team 0 duel in the owner's frame to 1e-9 — the
      triggers, the frame data, the camera, the drawing with the kits swapped, and every outcome landing at the mirror;
      the kick-aim cross, the penalty card and the drop zone mirror too;
    - two player: a whole match played by two bots, the pass in hand, the kick charge, a drop goal and a conversion from
      seat 1's slot, Sprint on each side's own meter, a pass and a dive on one step, Switch per seat;
    - the roles: no cpuSpeed or cpuTackle in two player, each side at its own level, the away side's CPU terms on team 0,
      AI v AI fair at every level, a pack a side at the scrum and a jumper a side at the lineout;
    - one player as the away side, played to the end by the bot;
    - the home and the join screen: no Two Player button on the home on any device (2026-11-09), the join screen reached through
      its own entry, `openJoin`, and `body.desk` following the pads connected now, Title Case labels and no arrow glyph in the markup, both seats on the halves on a fresh visit, each card's legend
      (the keycaps by scheme, arrows as CSS triangles, the pad glyphs, lit from onKey and pollPads) and its fixed rows, a pad
      claiming a seat and the screen following, Swap Players (the Difficulty going with the player), Use Keyboard giving the
      halves by seat, a Difficulty each (saved, and cleaned on load), and the team flow (Player 1 picks first, then Player 2
      with Change Team pressed from Player 1's own seat, a mirror match allowed, the pick starting the match at both levels with
      the touch controls off and the scorebug tags on; Quick Match's screen and a one-player match unchanged);
    - the match head to head: the tags 1 and 2 and the Sprint arcs drawn in each player's colour (and not in one player), the
      arc as the meter, the cue chips reading the key and what the button would (. · Drop Goal, / · Tackle, F · Offload, Long),
      Start on either pad, the pause card naming a lost pad's player, the penalty card naming its player and taking only his
      seat from his keys and his pad (and nothing left on a slot), the pause card over it anyone's, the half-time card taking
      either seat's keys, the close-up cues naming each player's key for scrums, lineouts, a conversion and a drop, and a pad
      seat's cues naming its buttons by position;
    - the duel locks, for both owners: a Get Past push in the grace guarding the side it points at with the feint's animation,
      a feint and back allowed and a third change ignored, the guard fixed at the lock (a step to the open side breaks, into the
      guard is Wrong Way), an idle chooser playing the drawn feint, a Hard timer's later lock, the chooser's run key held into
      the cut making no choice and a fresh key making one; Key Pass's live drift, fake and drift again before the lock (Dummy
      sells a drifter, Pass draws a rusher, a still hand on a plain plan is a rush), a drawn drift and a drawn fake kept for an
      idle chooser, an Easy timer's drift pulled back to its lock; the Tackle's one step moving the contact, the window and the
      end by 0.10s with the approach eased and the camera reframed, a second push ignored, a drawn step at the lock, a held key
      no step; the Block's Dummy pressed in the grace and kept until the pump, the release sounding once at 1.05 (and once at
      0.75 for a plain release), a press after the pump ignored, a drawn dummy kept; the chooser's ring handed to O; the owner's
      stick re-centred through the grace; the cues naming both players' keys; and that one player's duels have no lock;
    - Full Time head to head: Player 1 Wins / Player 2 Wins / Draw with the seat tags (a mirror match named by player), Rematch
      with the same teams and levels, the Series line (wins, draws, counted once a match), Change Teams going back to Player 1's
      pick with the series kept, Back to Menu ending both, and one player's cards unchanged;
    - cards and pads: Sprint and the d-pad let go on the penalty card, A on the half-time and pause cards, released on the slot
      with a fresh edge after (one player and two), a pad lost mid-match claimed back into its own seat by the next press, the
      halves by seat after a release (and as a swap left them), both pads lost at once reseated in order, a pad lost on the
      half-time card back with one press, a pad pressed on the team screen claiming nothing, and a stick held through a duel,
      a drop goal or a CPU conversion reading live the moment the cut hands back;
    - the tutorial hold: Player 2's first Key Pass held under his card, Player 1 pushing away from the runner during it and
      holding through Play, read as a rush on keys and on a pad alike (and as without the card): only the owner's stick is
      re-centred by the hold, so the chooser's pad is never latched;
    - the handicap: an Easy player against a Hard one gets his own windows, lock lead, path aid (the Hard player the line
      from the posts, his first kick too, and his own arrow: Normal's shown 1s in and gone at 4s, Hard's hidden until he
      steers it, the other player's stick moving neither), refill, shove and reach, the
      AI tacklers at his own rate and interceptors at the passer's level, per-owner quotas (two each a half, never the same kind
      twice running, the bonus shared), the first-duel and two-fails aids per owner (one player's are the tutorial's
      per-device memory), and `M.di` forced to 2 changing nothing a player faces;
    - render smoke at 1024x600, 1280x720, 1440x900 and 1920x1080: open play, a scrum (the cues, the tags over both packs, an
      Early tag in pink, the bar gold to the right and pink to the left inside W·0.38), a lineout, every duel with each side as
      timer (both cues in their colours, the tags over U and O, the live ring in the owner's colour), both conversions and a drop
      goal, with no non-finite number on the canvas; and a phone-sized one-player scrum drawing none of it;
    - isolation: Player 1's conversion ignoring Player 2's slot until the verdict, the timer's and the chooser's other buttons
      doing nothing in a Get Past, each pack pushed from its own keys, Player 2's arrows moving only his man;
    - the paired symmetry run: N pairs of two-bot matches (the set pieces contested, the chooser's hand by keys on one seat and
      the stick on the other, the owner with a 0.25s reaction model, the penalty and half-time cards pressed as a player would),
      each seed played both ways round: Player 1's share of the decided matches and his paired margin, tries, goal-kick
      percentage, duels owned and won, scrum and lineout retention by side, and the frozen duel time against one player's at
      the same half length (per duel within 15%, the match within 1.8 x: since the slow run-in, 2026-10-17, the old 1.6 x a
      match only measured that two player has about 1.75 x the duels), plus the mirror match; under `--sym` the away-side comparison (win rate within 5 points, tries
      within 0.3), AI v AI's share over 500 matches (0.45–0.55) and the handicap (Easy beats Hard over 60%, swapped within 8);
    - under `--lock`: the sweep (below), and the shipped `DUEL_LOCK` within 8 points of one player in every cell.
  - **`node tools/teams.mjs`:** 112 asserts. It checks:
    - every pairing of built-in teams has shirts far enough apart, and hooped sides keep their hoops;
    - the nations keep their order, and Farnham leads Local;
    - a team you make is cleaned up and held to the budget;
    - its automatic short name skips codes in use, and two sides never share one on the scoreboard;
    - a black away shirt still shows on the dark scoreboard and plates;
    - opponents are drawn fairly (the old random-comparator sort was badly skewed in Safari);
    - Local and mixed championships, including when the Triple Crown is awarded;
    - the chase between fixtures: the place and the gap, still in it or out of the title, a clinched title, the next
      match's stake (the slam, a draw, a win, a try-bonus win, a must-win), the other games and the run-in, and the
      final prize. Full time stays the score, the result and the table points;
    - the gentler start: the first two Normal matches, a stronger side, and the weakest opponent first;
    - that a championship saved before clubs existed still loads;
    - that Quick Match is the gold button, the Duels switch is gone, and a save round-trips the championship, the
      settings and a team you made, with duels forced on. A broken championship, bad settings and unreadable storage
      are dropped without taking the rest with them, and a full storage still starts the championship.
  - **`node tools/postmatch.mjs`:** the full-time card and the counts behind it. Conversions are kept apart from penalty
    goals, a tackle is charged to the tackler, metres are the ground made while carrying, a duel belongs to its owner,
    the card is hidden at half time, and a headless finish and the menu demo do not open it. Continue and Rematch are
    still one press.
  - **`node tools/setpieces.mjs`:** scrums at 4-8 taps a second (jittered 18%, the thumb off the stick, with a Good Hit or
    a late first tap; SEED 1 unless set) and lineouts at different jump timings. ENG v FRA, equal packs.
  - **`node tools/maul.mjs`:** about 260 asserts over the maul (SEED 5 unless set; the default gate runs it): the trigger
    and every gate, the CPU's call and its rates, each result, the wheel, the maul driven in the world, two player, the
    cards and `TUT_IDS`, MAUL off giving the build before it exactly (with `PRESSURE` off too, b706c3e's fingerprint),
    the drawing, the words, and in Chromium the
    close-up's fit at 844x390 and 667x375. `--balance [ai|bot|ibot|cut] [n]` measures the tables under The maul;
    `SHOTS=<dir>` writes the close-up's screenshots.
  - **`node tools/passing.mjs`:** 46 asserts over the led pass and the open shoulder (above, under Passing).
  - **`node tools/moves.mjs`:** 99 asserts over the Side Step and the Dummy (SEED 5 unless set): each fires from each team each
    way, tags, the x0.65 odds and the dart; does not fire with no tackler inside 4m, inside the cooldown, for a slow swerve,
    for a man handed the ball with the stick already across, for a receiver whose stick swung through the flight, on the
    restore after a duel, inside a drop goal's projection, with Kick or a long Pass held, or split by a missed step; the
    rules that geometry used to pass for, each with the defender held in place every step and a positive control beside
    it: the first 0.10s with the ball (a flick at once with a tackler 2.5m off, the same flick 0.15s on), the armed and
    re-arm rule (a steering flick at 6m spends the flick; a rise from 0.5 to 0.98 that never passes under 0.3 does nothing,
    after a step too; a jump from 0.7 straight to -0.7 does nothing, the same move through the centre fires); a Pass inside
    0.15s drops the tag; keys (a fresh across key, up then down, Player 2's arrows, A with D held is a Dummy, forward let go
    and re-pressed is not); the Dummy sold and Not Fooled by the bite draw, the defender's drift target and its end, his
    tackle held off 0.4s from tcd 0 (untouched when Not Fooled), the carrier's pace kept, the bite by level; not for a long
    pull (over 0.30s back; 0.13s is one), a thumb eased back over 0.4s (0.1s is one), a swerve, a waggle, no defender inside
    9m, no ring receiver, a second back-and-on 0.35s on (2.5s on is a second), a lift and re-touch through the zone's own
    pointer listeners, nor a lift between two back-and-ons inside 2.5s (the cooldown is the carrier's), or a run under 0.20s;
    two player never selling the chooser's ringed man; a Side Step flick Chrome coalesced into one move (the peak across
    the run counts, the same endpoint with no intermediate samples does not); the CPU dummying on Hard only, never selling
    the ringed man, and drawing no random number in AI v AI (the same stretch from one seed at cpu 0 and 0.5: the same count of draws and every
    man on the same spot); the d-pad and an analog stick on a pad; and every tag Title Case with the Help naming both.
    `MOVE_BOT=dummy|step|both` gives the harness bot the moves (half the time, `MOVE_P`), for `bot.mjs` and `twoplayer.mjs --sym`.
  - **`node tools/taps.mjs`:** a quick double tap on any button that changes screen presses nothing on the screen, card or
    home step that comes up (21 Dec 2026, the owner: "fix it now"), in the default gate where Playwright is installed: every
    such button mapped from the home and each mode's first screen, each double-tapped 30 to 300ms apart at 844x390, 667x375
    and 568x320 by touch and by mouse, and the tap 500ms after the second pressed; a controller's A mashed on Pick Team, Pick
    Squad, Take the Job and My Career presses nothing until a pause; and Two Player's Pick, Pick, Kick Off button tapped
    three times quickly sets only the first side; and on a phone slowed six times, a second tap as the team picked in
    the Filter comes up never starts the match under it (24 Dec 2026), nor one on Change Club as the team screen comes up picks
    a team there (25 Dec 2026) (tools/CHECKS.md has the whole of it). On one machine it takes the best part of an hour, so on a
    pull request GitHub runs it in eight parts side by side (`TAPS_PART=2/8`, `.github/workflows/tryline-taps.yml`).
  - **`node tools/hints.mjs`:** 145 asserts over the hints card (SEED 3 unless set): the settings (defaults, cleaning, the save
    round-trip, one player's switch, each player's by half and following Swap Players, the card ticks, every switch saving the
    moment it is pressed: the card tick, the pause rows, a join tick and the home row, which stores a boolean); the words for
    every duel on touch, keyboard and controller, the chooser's cards, the badges (F, A D, W S and the back key for Player 1;
    /, the arrows for Player 2; J K L in one player; the pad glyphs; a keyboard or pad card badged so its rows start 7px
    lower, clear of the rule line, and a two-keycap or shoulder chip wide or mid so its badge never sits on its own label),
    the scrum both ways, the lineout both ways, a goal kick and a
    drop from the real B hold (no card before the cut-in, none after the strike, the tick hidden), no card for the CPU's kick,
    every open-play card, Title Case, no arrow glyph, the width budget (title 9, rule 21, row 18 characters: the 217px limit
    at 667x375) and one row per duel card; when it shows (the first frame of the cut to the verdict, the chooser's to his
    lock, Hints Off, the canvas tag yielding to a titled card and staying under a kick card, nothing in the demo); clearance
    over bot-match duels at 667x375, 740x360, 844x390 and 932x430 (no figure's head and no ring under the card); the open-play
    triggers staged one by one (a defender 4.5m ahead, the ring on a team-mate, a man to skip to after 0.8s held, space with
    the meter full, the Offload and Drop Goal labels), 3s up, 4s apart, once a match, never in a cut or a set piece, each seat
    its own in two player, no random number drawn; the penalty card's sublines and tick, the pause rows (one grid, so the two
    On | Off controls share a left edge), the home's four rows, the two-player card limits (12px short of the scorebug's seat
    tags from either side, a bound card wrapping rather than spilling), the join ticks through the screen's own flow (Two
    Player opening on the saved halves, Swap Players swapping them), the markup and the Help entry; and the Step Left |
    Step Right plates never meeting the card for a thumb anywhere from y 70 to 200 at 667x375 and 844x390 (the card's
    measured box, the floor its bottom while it is up). On a build without the card it exits at once with one failure.
  - **`node tools/tutorial.mjs`:** 76 asserts over the first-time tutorial (SEED 2 unless set): the first Get Past's card at the
    cut, the hold (10s of frames: nothing moves, no clock, no random draw, a flick not judged, the stick re-centred), a press
    for Next and one for Play, then the slow run-in; every other moment once (Next, Skip and Play by button and by a tap
    anywhere, the scrum held before Crouch then played out, the goal kick's card with the line on Normal (Easy's first with the path) then the kick from Aim, the
    drop's thumb still down carrying over Play and one lifted needing a fresh press); the words on every device and for each
    seat, Title Case, no arrows, every key a `{code}` token drawn as a keycap by `tutHtml` (Player 2's / and . as `<kbd>` in
    the sentence; with the keycaps read as a word, no card on any device or seat names a key as bare punctuation or a lone
    letter), no Tutorial entry or Replay Tutorial on How to Play, and the card's markup; Hints Off giving no card but the memory and the +0.08
    aid once per kind; headless never pausing; the save round-trip and cleaning; `tutReset`; pause under the card; two
    player naming the owner with either seat advancing and the memory the device's; a CPU scrum's card yours; no card for the
    CPU's kick; Quit Match taking the card down. On a build without it, it exits at once with one failure.

### Measured baseline

Measured 2026-10-13 with `bot.mjs`, after the contact review's fixes (the ease-out charged to the meter, one offload
receiver, the Second Man retiring, bound pairs stepped round) and the retune: 1,440 matches per row (SEED 1–12 x
120), 4-minute halves, duels with the Dummy and `BURST` at x1.09 (x1.14 Perfect). The standard error is about 0.3 /
1.0 / 1.3 points (Easy / Normal / Hard), so a difference between two rows is good to about ±1.4 / ±1.8. The first
row is the bot with its habits (Sprint held with the ball into space and to run down a clean break, offloads on 40%
of cues, no Pass in a tackle), the second the same bot never touching Sprint, the third the old bot exactly
(`HABITS=0`), and the last the previous game (206958f) on the same seeds, so the deltas are like for like.

| | Wins, duels off | Wins, duels live | Tries, live (us–them) | Duel win rate | Goal kicks, live (us / them) |
|---|---|---|---|---|---|
| Easy, with Sprint | 98.6% | 99.0% | 9.3–0.5 | 82% | 83% / 66% |
| Normal, with Sprint | 82.4% | 87.8% | 5.6–1.0 | 67% | 70% / 77% |
| Hard, with Sprint | 47.4% | 52.0% | 2.6–2.0 | 50% | 59% / 78% |
| Easy, no Sprint | 97.2% | 98.4% | 8.6–0.5 | 82% | 83% / 67% |
| Normal, no Sprint | 80.2% | 83.1% | 5.0–1.1 | 67% | 70% / 76% |
| Hard, no Sprint | 40.5% | 45.9% | 2.4–2.3 | 51% | 61% / 78% |
| Easy, old bot | 97.3% | 99.1% | 8.8–0.5 | 81% | 83% / 66% |
| Normal, old bot | 77.9% | 82.7% | 5.1–1.2 | 67% | 70% / 75% |
| Hard, old bot | 40.4% | 46.3% | 2.5–2.4 | 50% | 59% / 79% |
| Easy, previous game | 97.8% | 99.0% | 9.3–0.4 | 83% | 83% / 65% |
| Normal, previous game | 80.6% | 86.3% | 5.1–0.9 | 66% | 70% / 75% |
| Hard, previous game | 44.9% | 47.6% | 2.4–2.0 | 49% | 60% / 78% |

- **With Sprint** (duels live) is 0.0 / +1.5 / +4.4 on the previous game on the same seeds; **no Sprint** is -0.6 /
  -3.2 / -1.7, and the **old bot** +0.1 / -3.6 / -1.3. A second block of seeds (13–24, live) read 87.7 / 54.4 with
  Sprint, 83.1 / 44.2 without and 85.6 / 50.6 for the previous game on Normal / Hard. An independent check on 20
  more seeds (101–120) read the sprint user +1.0 / +1.5 and the non-user -2.0 / -3.0. **Pooled over 5,280 matches a
  cell, the sprint user is +1.4 / +2.9 on the previous game and the non-user -2.4 / -3.6** (Normal / Hard; each about
  ±0.6). The non-user's loss is about the 3-point limit Gordon set; the sprint user's gain on Normal is small, about a
  point and a half, because the contact engine alone costs 2–3 points. Sprint itself is worth about +3.9 on Normal and
  +6.5 on Hard (with against without); it was worth more before the ease-out was charged.
  The table this replaces (the first build, with the free ease-out and the CPU at chase 0.40 and offload 0.30) read
  83.3 / 87.8 (Normal) and 46.9 / 51.0 (Hard) with Sprint and 77.7 / 82.2 and 40.6 / 45.9 without, and the one
  before contact 98.2 / 99.2 (Easy), 81.0 / 84.9 (Normal) and 44.4 / 50.2 (Hard), on other seeds.
  **Stronger Sprint (2026-10-17, Gordon: "make the sprint a bit stronger").** The chaser went from x1.20 (x1.15 Hard)
  to x1.25 (x1.20 Hard) and the carrier from x1.05 (x1.04) to x1.06 (x1.05). Measured against the old values on the
  same 6 seeds x 120 matches (duels live; each cell about ±1.5): a Sprint user +1.8 on Normal and +1.5 on Hard; a player
  who never sprints +1.1 on Normal (noise) and -4.2 on Hard, because the CPU's chases are stronger too. Sprint is now
  worth about +3.4 on Normal and +6.7 on Hard against not using it. A longer burst (2.5s) or x1.30 only made the CPU's
  sprints hurt a non-user more (-2 Normal, -5.5 Hard) without helping the user.
- **Levers.** `SPRINT.mulBall` is the with-ball lever: x1.08 gave the sprint user +7 / +10 on Normal / Hard (a
  runaway), x1.04–1.06 about +4 / +5. `SPRINT.cpu.chase` and `cpu.carry` set how often the CPU sprints: a CPU that
  chased every runner past all but its last man (14 sprints a match on Hard) took 9 points off a player who never
  sprints. With the ease-out charged, the three CPU-side edges were each switched off in turn against the no-Sprint
  bot (1,440 matches a cell, the same seeds; noise about ±1.4 on a difference): on Hard the CPU's chase sprint at
  0.40 (4.2 a match) cost that player 4.2 points and the CPU's offloads at 0.30 (5.7 a match) 4.2 more, while on
  Normal nothing moved it beyond the noise (offloads +0.9, Big Hits +0.7, jolts and the turnover base nothing).
  The chase sprint is a tax on the player who does not sprint: halving it to 0.20 gave him +4 on Hard and the sprint
  user +0.8. So three CPU-side levers were trimmed, none of Sprint's own: `SPRINT.cpu.chase[2]` 0.40 → 0.20 (about
  2.8 CPU sprints a match on Hard), `CONTACT.off.cpu` 0.30 → 0.10 (about 2 CPU offloads a match) and
  `CONTACT.dom.front` 0.06 → 0.03 (the front-on bonus mostly fell to the CPU, because the bot runs straight at the
  line; CPU Big Hits on Normal 10.2 → 9.3 a match). The dials left if Gordon wants the non-user closer still:
  `CONTACT.off.cpu` 0 is worth about another point on Normal, `SPRINT.cpu.chase[2]` 0.10 about one on Hard.
- **Playtest fixes (2026-10-17): the baseline moved, by the led pass and the Side Step.** Measured with `bot.mjs`,
  1,920 matches a row (SEED 1-16 x 120), 4-minute halves, duels live, the previous game (2463dfa) on the same seeds. The
  standard error on a row is about 0.3 / 0.8 / 1.1 points (Easy / Normal / Hard), so a difference is good to about ±0.4 /
  ±1.1 / ±1.6. The first two rows are the plain bot (its habits as above, no deliberate gesture: its swerves still fire
  about 47 Side Steps a match, a thumb's steering fires 0.3-11, see below); the next two give it the moves half the time
  it could use them (`MOVE_BOT=dummy`, `MOVE_BOT=both`; 960 matches a row, seeds 1-8).

  | | Wins | Tries (us-them) | Duels a match (Tackle) | Intercepts | Knock-ons |
  |---|---|---|---|---|---|
  | Easy, previous game | 97.4% | 5.47-0.29 | 4.59 (0.48) | 6.8 | 9.4 |
  | Easy, this build | 99.1% | 9.22-0.58 | 3.13 (0.09) | 8.7 | 11.1 |
  | Normal, previous game | 84.4% | 3.67-0.74 | 4.99 (0.60) | 9.1 | 10.2 |
  | Normal, this build | 86.5% | 6.13-1.41 | 3.77 (0.13) | 11.8 | 12.2 |
  | Hard, previous game | 47.0% | 1.59-1.58 | 4.71 (0.68) | 10.5 | 10.6 |
  | Hard, this build | 44.5% | 2.77-3.00 | 3.53 (0.17) | 14.3 | 12.9 |
  | Easy, with the Dummy habit | 98.8% | 9.31-0.61 | 2.97 | 8.7 | 11.2 |
  | Normal, with the Dummy habit | 82.4% | 5.96-1.49 | 3.52 | 11.5 | 12.1 |
  | Hard, with the Dummy habit | 42.0% | 2.64-3.10 | 3.42 | 14.1 | 12.8 |
  | Easy, both moves | 98.2% | 9.01-0.60 | 2.90 | 8.9 | 10.9 |
  | Normal, both moves | 83.4% | 6.06-1.46 | 3.57 | 11.7 | 12.1 |
  | Hard, both moves | 41.6% | 2.65-3.08 | 3.35 | 14.4 | 12.7 |

  - **Wins** move +1.7 / +2.1 / -2.5 (Easy / Normal / Hard), inside the 3-point limit on every level, with the levers left
    at the investigation's values (`RUNON.cpu` 0.65, `MOVES.step.push` 5, `MOVES.step.range` 4). The two changes pull
    opposite ways: the led pass alone (measured before the moves, same seeds) was +1.5 / +1.0 / -3.6, the Side Step
    then +0.2 / +1.1 / +1.1 on top. `RUNON.cpu` 0.6 on seeds 1-8 gave +2.6 on Hard and +0.4 on Normal against 0.65, if
    Hard is ever to come back up.
  - **Tries** roughly double at every level (the ball lands in front of the receiver and he takes it at pace), the CPU's
    too; intercepts and knock-ons rise because catches happen nearer defenders. **Duels** fall by about a match: a step
    blocks the Get Past and Key Pass cut-ins, and the **Tackle duel** (the CPU carrier at your last man) falls from 0.6
    to 0.15 a match, because he now reaches your line at pace with team-mates round him. Gordon accepted both for now;
    the Tackle trigger was retuned the same day (**The Tackle duel's trigger and the Drop Goal label**, below).
  - **The CPU's Dummy** on Hard: 4.3 a match, about 2.4 of them sold (the `cpu dummies` column of `bot.mjs`).
  - **With the Dummy habit** the bot does worse, not better (-4.1 on Normal and -2.5 on Hard against the plain bot on the
    same eight seeds), unlike the investigation's +0.9. Pulled apart on seeds 1-4 x 120 (the plain bot there 99.8 / 86.9 /
    45.4): the same habit with the bite forced to 0, so no dummy is ever sold, reads 99.0 / 85.0 / 40.4, and with it forced
    to 1 reads 99.6 / 86.0 / 42.3. So the move itself is worth about +1.0 / +1.9 (Normal / Hard) when it sells, and what
    costs the bot is its own check: it pulls back to -0.3 for five frames, halves its swerve while it does, and runs on
    straight at a man 3.5-7m off whether or not anyone bit. The move is for a thumb that picks its moment; the harness
    bot is kept honest about it rather than tuned to like it.
  - **Two player** (twop.mjs, the symmetry drivers, 240 matches): 6.72 → 9.40 tries a match (the investigation's
    estimate was 8.5; the Side Step adds the rest), Player 1's share 50.2% (se 3.2). The band was provisional and the
    bots score more than people will; `TWO.tackle` +0.08 is worth about -0.45 tries if it needs pulling back.
  - **False fires** (`.claude/specs/scratch/feedback/build/ff.mjs`: the bot's wanted direction through a device model, 40
    Normal matches each, nobody making a deliberate gesture): Side Steps a match on touch with a closed-loop thumb 0.3,
    a displacement thumb 10.8, a thumb that runs onto the pass 9.5, a nervy thumb (1.5 jabs a second) 52.9; a pad 7.2;
    keys 23.2, keys with corrective taps 30.7; the raw bot 45.8. Dummies: 0 on every device (the back-key rule removed
    the 2 a match the keys model gave in the investigation). Every one of these is a sharp reversal near a tackler, which
    is what the move is.
  - **Scrums** (duels.mjs, 300 a cell, Farnham v Haslemere, jittered taps, thumb off the stick; `scrum.mjs` at 400): on
    Normal at 7 taps a second with a Good Hit your put-in is kept 100%, theirs stolen 31-33% (Against the Head), with no
    penalty against and a penalty on your own ball 7-8%; at 6 a second 100% / 7-8% / 0 / 0; at 5 a second 100% / 0; at
    8 a second 100% / 47-48% / 0 / 21-22%; with a late first tap (no hit) 7 a second keeps 100% and steals 0 (since the
    ball goes to the pack ahead, 2026-11-09, steals run 2-4 points lower: see Decided). Easy
    steals 7 / 40 / 65 / 87% at 5 / 6 / 7 / 8 a second, Hard 0 / 1 / 14 / 29%. The rows with the stick at rest, forward
    and back are identical; the away side (SEED 3) reads 0 / 9 / 29 / 49% on Normal; against Guildford (power 4) Normal
    steals 1 / 17 / 34% at 6 / 7 / 8. Before: 7 a second with the thumb off the stick kept 85-87% of your own and stole
    0% of theirs, with a penalty against on 10-14% of theirs; 6 a second kept 67-73% and conceded 27%.
  - **Passing census** (`passing.mjs` at its default SEED 1, 12 bot matches a level, the thumb holding its direction through
    the flight): your completed passes (93 / 87 / 72 a match on Easy / Normal / Hard) are caught 2.6-2.7m behind the passer
    at 5.7-5.8 m/s upfield, 4% standing, 0.08 / 0.00 / 0.17 dropped a match, and the ball is past the release line 1.5s on
    (+0.58 / +0.31 / +0.25m); the CPU's receivers catch at 4.97 / 5.15 / 5.33 m/s. Before (the same census on 2463dfa):
    -2.9m at 5.3-5.4 m/s but 17-28 passes a match dropped with the thumb held, the ball -2.5 to -2.7m 1.5s on, and the
    CPU's receivers catching at 0.7-0.9 m/s.
- **The Tackle duel's trigger and the Drop Goal label (2026-10-17).** Measured with `bot.mjs`, 1,440 matches a row (SEED 1-12
  x 120), 4-minute halves, duels live: the game before the led pass, the build as shipped that afternoon (ff17545) and this
  one, on the same seeds (`.claude/specs/scratch/tackleduel/rates.mjs`). The standard error on wins is about 0.3 / 1.0 / 0.8
  points (Easy / Normal / Hard).

  | | Wins | Get Past a match | Tackle a match | Duels a match | Frozen |
  |---|---|---|---|---|---|
  | Easy, before the led pass | 98.2% | 2.39 | 0.49 | 4.57 | 8.6s |
  | Easy, ff17545 | 99.5% | 1.58 | 0.09 | 3.13 | 8.3s |
  | Easy, this build | 98.9% | 1.70 | 1.70 | 4.68 | 12.3s |
  | Normal, before the led pass | 85.7% | 2.56 | 0.60 | 5.00 | 9.4s |
  | Normal, ff17545 | 86.7% | 1.77 | 0.14 | 3.79 | 9.5s |
  | Normal, this build | 86.9% | 1.82 | 1.76 | 5.21 | 13.0s |
  | Hard, before the led pass | 48.9% | 2.17 | 0.68 | 4.73 | 8.9s |
  | Hard, ff17545 | 44.8% | 1.49 | 0.19 | 3.58 | 8.3s |
  | Hard, this build | 44.4% | 1.42 | 1.80 | 4.98 | 11.5s |

  - **What blocked it** (`.claude/specs/scratch/tackleduel/probe2.mjs`: every condition of `findTackleDuel` judged on its own
    over 30 Normal matches): with everything else right, your man was behind the carrier on 165 steps a match (3-6m behind
    him: the chaser), another man of yours within 10m on 28, and the hold under 0.5s on 7 (nearly all under 0.1s: the
    catch). Relaxing the last-man test alone (goal-side within 7m) gave 8 eligible steps a match, the hold alone (0.2s) 1,
    both 22. The sweep (4 seeds x 60): `lastR` 8 with `hold` 0.3 gave 1.5 / 1.5 / 1.5 Tackles a match, `lastR` 7 with
    `hold` 0.2 1.8 / 1.9 / 2.0, `lastR` 6 with `far` 7 2.4 / 2.5 / 2.6, `ctrlT` 0.3 2.5 / 2.7 / 2.8; the chosen `hold`
    0.3 and `lastR` 7 sit at Get Past's rate. The duel win rate is 81 / 66 / 50% (83 / 67 / 52 before). The frozen time is
    the one cost: each duel carries its slow run-in, so the total is 3-4s a match more than the game Gordon played that
    morning, at the duel count the game had before the led pass.
  - **The Drop Goal label** (`.claude/specs/scratch/tackleduel/dropprobe.mjs`, 30 Normal matches at SEED 3, the bot carrying):
    the label is on for 100% of the steps the carrier is in range and in front with the stick forward (506 a match, in 8.6
    spells), from 19% (94 steps, 2.3 spells) under the charger rule. A bot that holds B the instant the label appears takes
    9.2 drops a match: 15% made, 11% wide, 10% charged down, 63% smothered (Easy 10.8 a match, 19% made, 63% smothered; Hard
    5.4, 9% made, 61% smothered). One that waits until nobody is within 5m takes 2.2 a match: 45% made, 26% wide, 28%
    charged down, none smothered. Under the old label the same bot took 2.3 a match, 59% made, 32% wide, nothing blocked.
- **Why the goal-kick note moved:** before goal kicks the headless bot converted 100% of its kicks, because the old
  modal's timing only ran in `frame()`. It kicks through the live close-up at 83% on Easy, 70% on Normal and 60% on
  Hard, and the CPU kicks at its own rate on every level. The table before goal kicks read 98.9 / 99.4 (Easy),
  83.5 / 88.3 (Normal) and 48.9 / 53.3 (Hard).
- The bot lets go of Kick on the step nearest its planned release. `update` adds a step before it sees the release,
  so a bot that waits for `pt + STEP/2` strikes a full step (17ms) late on average; the first measurement of this table
  was taken that way. Ours are up to 2 points higher than it (Easy unchanged), and the CPU's are slightly lower.
- **Duels:** about 4.7 / 4.8 / 5.1 a match (Easy / Normal / Hard, `bot.mjs` 60 a level at SEED 1; Tackle 1.7 / 1.7 / 1.9 of
  them), freezing 12.3 / 12.0 / 11.8s in total with the slow run-in (8.9 / 9.1 / 9.6s without it: `DUEL_SLOW='{"rate":1}'`).
  Before the Tackle trigger's retune the same run read 3.0 / 3.7 / 3.7 a match and 7.9 / 9.2 / 8.5s (5.7 / 7.0 / 7.0s
  without the slow run-in), the runs with and without it byte-identical, and identical to the build before slow motion
  (`feedback/build/s4.html`) on the same seed.
- **The slow run-in, with a modelled human (2026-10-17):** `.claude/specs/scratch/feedback/build2/orient2.mjs`, 400 duels a
  kind a cell at SEED 1, the four kinds pooled, one player. He can read nothing until an orientation time after the slide-in;
  then he registers what is shown with a lag of 0.25 ± 0.05s, aims at the window centre with the bot's 0.095s spread, needs
  0.15s more to choose in a Get Past or Key Pass, and 5% never press. Wall time is one update a frame. Win %:

  | Level | Needs to orient | Before (no slow motion) | Shipped (1.2 / 0.9 / 0.6s at 0.4x) |
  |---|---|---|---|
  | Easy | 0.2s | 84.1 | 82.9 |
  | Easy | 0.6s | 35.9 | 82.9 |
  | Easy | 0.8s | 0.3 | 83.0 |
  | Easy | mixed N(0.5, 0.15) | 52.7 | 83.2 |
  | Easy | child N(0.8, 0.15) | 9.2 | 83.4 |
  | Easy | none (the bot) | 82.9 | 82.9 |
  | Normal | 0.2s | 71.8 | 69.7 |
  | Normal | 0.6s | 26.7 | 69.7 |
  | Normal | 0.8s | 2.1 | 72.1 |
  | Normal | mixed N(0.5, 0.15) | 42.9 | 72.5 |
  | Normal | child N(0.8, 0.15) | 7.7 | 71.1 |
  | Normal | none (the bot) | 69.4 | 69.7 |
  | Hard | 0.2s | 57.2 | 55.3 |
  | Hard | 0.6s | 22.1 | 57.0 |
  | Hard | 0.8s | 3.6 | 50.2 |
  | Hard | 1.0s | 0.8 | 24.9 |
  | Hard | mixed N(0.5, 0.15) | 36.7 | 60.5 |
  | Hard | child N(0.8, 0.15) | 7.8 | 48.7 |
  | Hard | none (the bot) | 55.3 | 55.3 |

  The ring opens 0.84 / 0.89 / 0.93s real after the cut before and 1.59 / 1.49 / 1.35s shipped (Easy / Normal / Hard). The
  window is unchanged, so the bot's rate barely moves (the Normal and Hard bot rows differ by 0.3 and 0.1 because the 0.25s
  lag covers less of the scene in slow motion, so a feint registers a hair sooner); a player who orients instantly gains
  nothing and loses nothing. The first defaults (a 0.15s ramp, 0.05s lead) clipped Easy's slow phase to 0.95s because its
  ring opens earliest (0.80s scene) and left its run-in no longer than Normal's; the shipped 0.10 / 0.03 keep Easy's at
  about 1.1s on a Get Past and the full 1.2s on a Block. A player who needs a full second still loses on Hard (25%): the
  ring is 1.35s away and he needs 1.6s with his lag and his choice. Every number here is a model, not a person.
- **Burst size:**
  - x1.12 (x1.18 Perfect) put Normal at +6.8 win points, over the +6 target.
  - x1.06 (x1.10) was inside every target but barely felt.
  - The middle value sits at +4.9.
  - To try other values without editing the game: `BURST='{ ok:[1.1,2], perfect:[1.15,2.5], knock:[1.06,1.2] }' node tools/bot.mjs`.
- **AI v AI (`sim.mjs`):** re-baselined 2026-10-17 after the led pass (`SEED=1 node tools/sim.mjs`, 24 matches of 4-minute
  halves at Normal): about 1.8 tries and 14.9 points a match, 112 tackles, 170 passes, 13 intercepts, 11.5 knock-ons, 13.5
  turnovers, 4.9 offloads, 3.1 balls jolted loose, 2.8 CPU sprints. The scrum, the step levers and the CPU's Dummy draw
  nothing here (the output is byte-identical with and without them); the led pass is what moved it, since both AI sides
  lead and run onto their passes. The 2026-10-16 fairness re-baseline on the same seed read about 1 try and 9.3 points a
  match, 102 tackles, 5.3 offloads (3.1 / 2.2, both sides at the CPU's 0.10 rate), 2.8 balls jolted loose, 11.4 turnovers,
  1 CPU sprint a match between the two sides (nobody is a human to run down). The same seeds on the build before it read 1 try, 8.7 points, 92 tackles, 4.1 offloads, 2.3 jolts: team 0
  used to play the human terms (no cpuSpeed, myTackle, no intercept or turnover edge, a Normal kicker) against a team 1 on
  the CPU terms, so the demo was not a fair match. Now both sides play the CPU terms at the match's level.
- **Two player is fair (`twoplayer.mjs --sym 400`, re-run 2026-10-17 after the slow run-in):** 400 pairs of two-bot matches
  at 4-minute halves, Normal v Normal, five team pairings each played both ways round (which team is Player 1 swaps within a
  pair), the set pieces contested (`scrumBot` at 6 taps a second, `lineBot` with a 0.10s spread), every duel head to head with
  the owner on `ownerBot`'s 0.25s reaction model and the chooser's hand through the real key path on one seat and the stick on
  the other, the penalty and half-time cards pressed as a player would: Player 1 394 wins, Player 2 398, 8 draws, a 49.8% share
  with a standard error of 1.8 points, and a paired margin of +0.29 points a pair (0.2 standard errors); 33.3 v 33.2 points
  and 4.69 v 4.69 tries a match (9.38 in all); goal kicks 70% v 70%; duels owned 3.22 v 3.19 and won 73% v 76% by the owner; the
  feeding pack keeps 100% v 100% of scrums (equal packs, equal taps: the put-in's 0.08 edge holds, and the stick no longer
  counts) and the throwing side 86% v 85% of lineouts; 16.1s a match frozen in duels over 6.41 of them, 2.51s a duel against
  one player's 2.49s (9.8s over 3.9 duels; the gate is per duel within 15% and 1.8 x a match since the slow run-in, which adds
  the same real time to every duel; the old 1.6 x a match had only measured two player's 1.75 x the duels). The mirror match
  (France v France, 200 matches) gives Player 1 49.3% (se 3.5). One player as the away side wins 83.5% against the home side's
  79.8% over the same 200 seeds (4.53 v 4.21 tries), AI v AI gives team 0 49.2% of 500 matches, and an Easy player beats a
  Hard one 87.8% of the time as Player 1 and 88.0% as Player 2 (200 each); 711 of 711 asserts. The run before the slow run-in
  (the same seeds, earlier on 2026-10-17) read 391 / 402 / 7, 49.3% (se 1.8), −0.43 a pair, 33.1 v 33.4, 4.66 v 4.71, the
  mirror 52.3%, Easy over Hard 86.8% / 88.0%, 12.3s frozen: the head-to-head bots move a little because the scripted chooser's
  hand moves between frames and slow motion gives it one more frame to land in, the one-player bot not at all. With
  both gestures on both seats (`MOVE_BOT=both`, `--sym 100`): share 54.3% (se 3.5), paired margin +0.87 a pair (0.3 se), 4.84
  v 4.80 tries, 707 of 707 asserts; an Easy player beats a Hard one 90.5% as Player 1 and 89.5% as Player 2. The 2026-10-16
  run read 51.0% (se 1.8), −0.8 a pair, 3.37 v 3.48 tries (6.85), 13.4s frozen against one player's 10.0s, the mirror 52.5%,
  the away side 78.3% v 77.8%, AI v AI 48.6%, Easy over Hard 74.0% / 80.8%. The whole gate is 711 asserts in
  about 10 minutes. The suite's own run is 100 pairs at 2-minute halves
  (53.3% on seed 11, a paired margin of 0.9 standard errors) plus a 50-match mirror; it has the power to catch a seat bias of a
  few points, not a tenth off one side's tackle rate, which the direct `tackleChance` asserts catch instead.
- **The duel lock (`twoplayer.mjs --lock`, 2026-10-16):** the timer's win rate against a chooser who feints or fakes 30% of the time
  (switching up to 0.1s before the lock, a Tackle step 30%, a Block dummy 15%), the timer with a 0.25 ± 0.05s reaction, 600 duels
  a cell, beside the same timer against the CPU in one player. The shipped leads, `DUEL_LOCK = [0.40, 0.32, 0.24]`, are the
  ones that reproduce one player's rate at each level (every cell within 8 points, pinned by the sweep's asserts):

  | Timer | Duel | One player | Lead 0.15 | 0.24 | 0.32 | 0.40 |
  |---|---|---|---|---|---|---|
  | Easy | Get Past | 84.0% | 77.0 | 81.5 | 83.7 | **84.0** |
  | Easy | Key Pass | 77.0% | 72.7 | 76.0 | 77.3 | **77.3** |
  | Easy | Tackle | 85.3% | 85.3 | 85.3 | 85.3 | **85.3** |
  | Easy | Block | 78.2% | 75.2 | 75.2 | 75.2 | **75.2** |
  | Normal | Get Past | 73.7% | 67.3 | 71.2 | **74.5** | 75.0 |
  | Normal | Key Pass | 66.2% | 60.7 | 65.5 | **66.8** | 66.8 |
  | Normal | Tackle | 73.8% | 73.8 | 73.8 | **73.8** | 73.8 |
  | Normal | Block | 69.5% | 67.5 | 67.5 | **67.5** | 67.5 |
  | Hard | Get Past | 58.5% | 55.2 | **59.0** | 63.2 | 64.2 |
  | Hard | Key Pass | 56.3% | 51.5 | **55.3** | 57.5 | 57.5 |
  | Hard | Tackle | 61.0% | 61.0 | **61.0** | 61.0 | 61.0 |
  | Hard | Block | 58.2% | 55.8 | **55.8** | 55.8 | 55.8 |

  The Tackle rows barely move with the lead (under a point): the chooser's trick step now comes just before the lock, and
  a step at that point changes the timer's odds very little. The Block rows don't move at all, because a Block's lock is
  the 0.75s pump by design. So the Get Past and Key Pass leads carry the level. (Today's `duelBot`, which bites on half the tricks, is
  printed alongside with `LOCK_DUELBOT=1`.)
- **`TWO.tackle` (2026-10-16):** the two-player scoring lever, how hard a side's AI men tackle the other player's carrier, read
  at the carrier's level. Measured with the symmetry bots at 4-minute halves, Normal v Normal, 120 matches a value (the
  default symmetry run's drivers, set pieces contested): a Normal rate of 0.64 (one player's `cpuTackle`) gives 8.2 tries a
  match, 0.72 gives 7.7, 0.80 gives 7.1 and 0.88 gives 6.9, about 0.45 tries per +0.08. Shipped at the spec's provisional
  `[0.72, 0.80, 0.88]` (7.1 tries at Normal, the top of the 5–7 target): the bots score more than people will, since the timer
  bot wins about 80% of head-to-head duels against a chooser who feints 30% of the time, and pushing the AI tackle past
  one player's Hard (0.72) to reach the band would make carrying harsher for a child than one player is. Retune in Phase D
  with real people.
- **Set pieces on Normal (`setpieces.mjs`, 2026-10-17: ENG v FRA, equal packs, 300 a cell at SEED 1, taps jittered 18%,
  the thumb off the stick):**
  - Scrums: tapping 7 a second with a good hit keeps your put-in every time and steals theirs about a third of the time
    (35%); 8 a second steals about half (49%) and wins a penalty or pushover on your own ball about a quarter of the time
    (24%); 6 a second with a good hit keeps every one and steals 12%; 5 a second with a late first tap keeps 99%, 4 a
    second 82%. The CPU never wins a penalty against a pack tapping 5 a second or more. The stick plays no part.
  - Lineouts: a perfectly timed jump keeps your throw about 91% of the time and steals theirs about 27%.

## Preview and release

- **Preview:** run `python3 -m http.server 3061` in this folder and open http://localhost:3061/.
- **Release:** push `gordonlindsay/games` to `main`. Pages redeploys in about a minute.
- History: this game started as a claude.ai artifact (https://claude.ai/artifact/TYrVkqhDFLNyxYhTNPq82b), then had its
  own repo, `gordonlindsay/trylinerugby`. Both are frozen; this folder is the source.

## Engine notes

- World units are metres. x runs 0–120 between the dead-ball lines, with try lines at 10 and 110. y runs 0–70 between
  the touchlines. Your team always attacks +x, which is right on screen.
- **Duel camera:** it looks along +x of the owner's frame, so screen-right in a duel is frame +y: world +y for a team 0
  owner (Step Left is world −y, screen-up back on the pitch; `duels.mjs` pins this) and world −y for a team 1 owner
  (`twoplayer.mjs` pins the mirror).
- **Debug hook:** `window.__tryline` exposes the engine (`simulate`, `newMatch`, `update`, `input`, `inputs`, `scrum`,
  `lineout`, `forceDuel`, `pollPads`, `onKey`, `keyRoute`, `sides`, `debug`, `teams`, `contact`, `M`). `debug` also holds
  `DUEL_SLOW` and `cutRate` (the slow run-in), `hintFor`, `hintShown`, `hintOpen`, `hintsOn`, `setHints`, `syncHints`,
  `chipHtml`, `keycapsFor`, `renderHintSwitches`, `placeStick`, `platesFloor` (the hints card and the plates under it),
  `tutCards`, `tutHtml`, `tutStart`, `tutAdvance`, `tutPlay`, `tut`, `tutSeen`, `tutMark`, `tutReset`, `TUT_IDS` (the
  tutorial); the harness marks every tutorial moment seen on load, so no tool pauses, and takes `DUEL_SLOW='{"rate":1}'`
  like the other levers. Its element stubs keep `innerHTML`, answer `getBoundingClientRect` from an `el.rect` a test sets,
  and give the home's `.seg[data-key]` rows and the pause card's Hints rows their two buttons, so a test can press them.
  `__tryline.forceDuel('past')` stages and starts a duel in the console (`forceDuel('past', 1)` the mirrored one, in a
  match made with `humans:[false, true]`); `__tryline.contact` holds `CONTACT`, `RUCK`, `SPRINT` and the contact and
  Sprint functions the tests drive (`commitTackle`, `resolveContact`, `tackle`, `collide`, `sprintTick`, `cpuSprintWant`,
  `canOffload`, `switchTarget`, `switchUseful`, …); `__tryline.sides` the sides helpers; `__tryline.debug.setTwo`, `two`, `twoClaim`, `twoRelease`,
  `twoSwap`, `pads` the seats model; `__tryline.debug.startMatch(u, c, false, { two:true, levels:[0, 2] })` a
  two-player match from the console, `debug.openJoin()` the join screen, `debug.twoSel()` the join selection (`teams`,
  `levels`, `picking`), `debug.series()` the series, `debug.cueOf(t)` a side's chip word, `debug.cutCues(c)` a close-up's cues,
  `debug.navOnly()` the one seat allowed on the top layer.
- **Sides and roles:** `M.side[t]` is the side's table (`human`, `seat`, `ctrl`, `ctrlPrev`, `ctrlT`, `level`, `charging`,
  `charge`, `holdN`, `pass`, `duel`); `M.ctrl`, `M.charging` and the rest are accessors onto side 0 for the tools and the
  console. `M.role[t]` is `'human'` or `'cpu'`; `cpuSide(t)` and `diffOf(t)` (`DIFF[levelOf(t)]`) key every balance term.
  `M.di` and `M.diff` are the match's one level, kept for the tools; new engine code reads `levelOf(t)`. The seats model
  (`two.on`, `two.seats`) lives in the input layer: `openJoin` resets the seats (`resetSeats`) and switches it on so pads can
  claim, `startMatch` keeps it on for a two-player match, and `exitMatch` switches it off. `twoSel` holds the join selection,
  `series` the wins and draws, `navOnly` the one seat allowed to act on the top layer (`navSide` the one button a restricted
  seat may still press: Player 1's Change Team), `two.lost` the seats waiting to claim a pad back, `two.swapped` whether
  Player 1 is on the right half. A duel in a two-player match is set up by `duelHeadToHead` (the CPU's plan drawn as in one
  player and kept, the lock `DUEL_LOCK[levelOf(owner)]` before the plain window, plan events clamped to it) and read by
  `duelOther` every step from the cut-in through `inp.sideX()` (fresh keys, an unlatched stick); `c.lock`, `c.locked`,
  `c.taken`, `c.changes`, `c.stepped`, `c.tkAt`, `c.lean`, `c.dummyPress` and `c.reachT` exist only there, so one player's
  duels are the objects they always were. The other two-player-only constants are `TWO.tackle`, `SCRUM_LEVEL` and
  `LINE_LEVEL`; `M.side[t].duel` carries each owner's quota, last kind, failures and first-duel flag (`M.side[t].kickFirst`, his
  first kick's path, went on 2026-11-11 with the path itself on Normal and Hard); one player's first-time aids key off `settings.tut`, the tutorial's per-device memory. `globalThis.__sfxSpy` and `debug.navLog` are hooks for the tools, like `__ctxSpy`. The byte-identity
  proof (the spec's golden set run against the 3f11088 archive, `golden.sh` / `check.sh`) lives in the repo's `.claude/specs/
  scratch/golden/`, not in `tools/`, because its outputs are 2 MB of fixed runs.
- **Hints and the tutorial** live in the UI block after `updateHud`: `hintFor(seat)` is pure (the match in, the words out
  or null), `syncHints` runs from `updateHud` and `renderHint` writes the DOM only when the content key changes; the open-play
  state is `HO[seat]` (what has shown this match, the card up, its end, the last start on `M.dclock`); `hintShown[seat]` is
  what the card shows now, read by `drawCut` to skip the canvas tag under a titled card and by the tools. The tutorial is
  `M.tut` (`{ id, seat, step, cut }`), set in `startCut` by `tutStart`; `updateCut` holds the close-up's first frame while
  it is up (the slide-in's last step taken, presses advancing the card, the stick re-centred) and `tutPlay` lets it run
  (a drop's `g.started` reset so the thumb's state is read afresh). The slow run-in is `cutRate(c)` in `updateCut`: whole
  frames only, `c.acc` the fraction held back for the drawing, `c.slowFrom` where Resume restarted it.
- **Contact and Sprint** live in the tackling block and the Sprint block of `index.html`, with the drawing in
  `drawPlayer` and `drawTags`. A player carries `bind` (the contact he is in), `offside` (retiring), `sprint` and
  `sprinting`, `stumble`, `wf` (wrong-footed), and render-only `drawFrom` (a teleport being smoothed) and `fend`.
  `M.contact` is the bind under way, `M.spr[t]` the Sprint meter a side, `M.tags` and `M.fx` the tags and impact
  rings. `moveAll`'s hold keys (`HOLD_KEYS`, for the drop-goal offer's projection) include the new timers.
- **Teams:** `newMatch` takes a team object, or an index into `NATIONS` (the tools use indexes).
  - **`NATIONS` must keep its order.** Championships saved before clubs existed hold indexes into it, and `restore()`
    turns them into a team list in that order. `restore()` also forces duels on, keeps only settings it understands,
    and drops a championship whose teams, fixtures, results or round don't hold together. `load()` swallows a missing
    key and bad JSON. The key is `tryline.v1`.
  - `CLUBS` is append-only.
  - A clash of shirts is settled by `awayKit()`. It tries, in order: the change kit, the colours swapped, then white,
    then black.
- **Goal kicks** run in the kick frame: every kick is computed as if the kicker attacks +x at posts on x = 110, with
  the uprights at y = 32.2 and 37.8; team 1 is mirrored in (`toFrame`), so the CPU shares the code path and left and
  right in a verdict are always the kicker's. The flight is closed form (`posAt`), so it has no integrator and no
  frame-rate dependence, and the result is fixed at the release: a live kick, a skipped CPU kick and the instant
  headless path all give the same crossing. `M.wind` is drawn in `newMatch` and turned at half time; each kick's wind
  is drawn once in `makeGoal`. The close-up's rig is `kickCam`: a still camera `8 + 0.2·D` metres behind the mark at
  2.2m, with the lens solved so the mark sits at 0.80H and the upright tops just under the scoreboard. The drawn ball
  comes from `ballAt` (the trail samples it too): the closed form, then for 0.5s a cosmetic rebound in the kick's own
  axes, so the woodwork reads on screen the way the verdict does. A scoring contact carries on behind the posts (a
  post nudges it in, the bar pops it over); a miss comes back into play, and a post miss away from its upright. The
  flight camera is `kickView`: the zoom starts at the ball's screen apex but at least 0.4s before the crossing, and
  is held continuously to the largest Z that keeps the ball in frame. The verdict banner (`say(…, low)`) sits under
  the crossbar while the ball is up at the posts (`verdictLow`) and up top when it has dropped short.
- **Receivers:** the same rule on the attack (2026-10-17): a receiver who seeks the landing spot arrive-style catches
  standing still. `runOnTarget` pursues at min(top speed × pace, distance / time left) and the pass is led to where he
  will be (`leadPass`), so he takes it at pace.
- **Chasers:** defenders who are chasing must pursue at full speed (`pursue: true`). With arrive-style steering they
  slow as they close and can never catch a runner. That bug once made a scripted player score 15+ tries a match.
- **Line break:** `COVER` (by level: how many last men, their speed and acceleration, the inside shade, a small
  goal-side bias) and `commitPoint`. A break is at most `COVER.last` defenders still goal-side of the carrier
  (1 on Easy, 2 on Normal and Hard). Those men pursue an intercept on his inside shoulder and, once they are close
  or level, the man himself, so the path crosses the 1.5m tackle. A man who has drawn level, within 4m behind,
  stays on that commit: flipping him onto the chase lead runs him past the tackle. `assignMarks` posts no 18m
  sweeper during a break. Men behind still chase with `pursue`. A formed line keeps one sweeper 18m deeper at
  0.85 speed, not pursuing. Easy's single last man and lower speed leave the break beatable. Chase-sprint counts
  per match move with how often a break stays clean; the sprint rates themselves are unchanged.
- **Balance levers:** bursts are the lever for duel balance. Shrinking duel windows barely moves results, because a
  mistime falls back to the open game. If windows are ever narrowed, update `INSTANT` to match.

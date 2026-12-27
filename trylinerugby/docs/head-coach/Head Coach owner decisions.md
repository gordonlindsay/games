# Head Coach v2 and club mode: owner decisions (binding)

Gordon's answers of 21 December 2026. They override "Club mode plan.md" and "Head Coach v2 design.md" wherever the two differ.

## Layers and benefit
- There are three layers: Play (player-manager), Watch, and Instant with Skip Ahead.
- The benefit gradient runs Play > Watch > Instant. The benefit improves form, mood and growth, never the result directly.
  - Growth: x1.10 for Play and x1.05 for Watch.
  - Talks: capped at +0.04.
- The Easy edge is off in Head Coach Tests, except on Kids, which keeps it. (Done in PR 74.)

## Watch view
- Numbered dots on the whole pitch, driven by the new match model.
- Watching with no input gives exactly the Instant result.
- Watch starts at Key Moments speed.
- Up to 2 tactics changes a half.
- No substitutions at all, in any layer.

## Youth, ageing and rivals
- Under-20s aged 17 to 20. Up to 3 can be promoted a year. Any not promoted by 21 are released.
- Retirement varies by player: each man has a hidden peak age, and some last until 35. A "Thinking of retiring" warning shows a season ahead.
- Rival sides rise and fall over the years and have their own youth.

## Kids
- Watch has talks, but no tactics and no bonus.

## Club mode
- **Clubs:** the game's existing amateur clubs and leagues. On iPhone there are no professional names; see tryline-team-names-rule.
- **Ladder:** clubs climb through the professional leagues as well, which use plain or place names on iPhone, as the game already does for them.
- **Your own club:** the player can also create a club of their own and start from scratch at the bottom.
- **Other unions:** a player of another union starts in their own country's pyramid once it exists. France, Spain, Italy, Japan and Argentina are coming in the world leagues PR. Until a union has its own pyramid, its players start in England's.
- **Path to the nation:** start at a club, with promotion and relegation. Doing well brings an offer of your union's national job, and both jobs can be held at once. "Coach a Nation" stays as a direct start too.
- **Season length:** adults play home and away (22 games in a 12-club league, 26 in a 14-club one). Kids play each club once.
- **Tests woven into the club calendar:**
  - Tests fall in the club calendar the way the real calendar runs, not in separate blocks.
  - The league carries on through Test weeks. Called-up men miss their club games, and so do rival clubs' internationals.
  - A coach holding both jobs manages the Test. The club round that week plays itself from your plan, as Instant does, with no bonus.
- **Fatigue:** builds up gradually within a match and over a season. The season effect is slight, and it bites only if a man plays non-stop rather than every few games. This replaces the plan's "Tired after 3 in a row" rule.
- **Women:** the same clubs as women's sides in the first pass. Note where the top women's leagues differ, for later.
- **By age band:**
  - Under 8 (Minis): no money at all.
  - 8 and up (Kids and Juniors): a simple mode with near-endless money.
  - Adults: full hiring and budgets.
- **Money:** in-game only, never bought with real money, and no paid adverts.
  - The currency is a made-up coin, never a real currency symbol. The owner's example name is "Rugbybucks", a working name.
  - Simple wages and contracts of 1 to 3 years.
  - Free agents, and transfer fees for players under contract.
  - Staff: scout, doctor or physio, media and commercial, one per role at levels 1 to 3.
  - Stadium upgrades.
  - Income from tickets, ad boards (made-up brands only) and prize money.
  - The board sets targets, then gives warnings, then sacks you.
  - The old "no money in Head Coach" wording rule is replaced for club mode.
- **Free on iPhone:** the first 6 league games of season 1, then the Full Game. The club is kept.

## Process
- Every stage is its own PR.
- Merge only when every check run is live-green on GitHub.
- Build 18 and any TestFlight upload need the owner's word.
- Never copy a commercial game's names, screens or look.

## Answers of 22 December 2026
- **Watch, half time:** the match waits for Second Half, as Play's break does, so the talk and a tactics change are never cut short.
- **Tactics plans:** they may suit some sides a little (England's Kick for Territory against France is worth about 1.5 points). Keep that; do not flatten the plans.
- **France on the Stage 4 model:** about 61% of Tests over 12 years, against 55% before. Fine as it is.
- **Leaving a Test early:** your side's scoring stops for the rest of that half every time, not only when behind.
- **Tap guard:** the mash rule stays at 0.6 seconds.
- **The Quiet Word:** stays outside the +0.04 talks cap (it moves one player).
- **Play's growth boost:** stays per player.
- **Under-20s, full squad:** promoting a youngster when the squad is full (24) offers a swap: you choose a senior player to release, and Cancel leaves everything as it was. Skip Ahead makes room the same way, never releasing the captain.
- **Under-20s on Kids:** the list pauses while Kids is on and resumes when it is off.
- **Team sheet:** to be rebuilt as a formation with a bench, drag and drop or tap to swap, the players who can fill a shirt lit up, and a side-by-side stats comparison; Pick For Me must rest tired players; one Test must not tire a whole seven. Screenshots go to Gordon before it merges.

## Answers of 23 December 2026

- Rival nations can dip a few points below 78 (72 at the lowest), so the weaker ones fall as well as rise. This replaces the plan's "never below 78".
- Club money is called Ovals: a made-up coin, never real currency.
- Its symbol is a gold coin with a rugby ball on it, shown before the amount (23 December 2026).
- On the team sheet, where two or more of two players' skills match, the comparison shows their age and potential instead.

After Club 3, the Call (all 23 December 2026):

- **Short leagues:** at most a third of a season's rounds fall in Test weeks, so in the shortest leagues some Tests have a week with no league round. This amends "the league carries on through Test weeks".
- **Skip Ahead with both jobs:** it also offers the nation's own stops: World Cup Squad Day, the captain retiring, the target missed twice.
- **How soon the Call comes with Instant only:** kept as it is (about 74% of clubs by season 7). Replaced on 26 December: a nation calls only from the top league.
- **Start Fresh at the club while holding both jobs:** the nation stays joined, the same as after a sack, so the next club shares its season.

After Club 4, club money (23 December 2026):

- **Club money goes live before signings:** the money, contracts and the board's money target ship as soon as they are green; signings follow.
- **The assistant's renewals:** your best seven come first, as far as the wage limit allows; others are let go before them.
- **Wage Limit:** one line on the Money screen says no renewal can take wages over it.

After Club 5, signings (23 December 2026):

- **First market:** in your first summer at a club, the wage limit always leaves room for one signing, a free agent.
- **The board:** when the target is promotion, a warning for your place needs five places short, not three. Other targets are unchanged.
- **Waiting bids:** Start Season mentions them, as it does players leaving, on the nation's screen too with both jobs.
- **Money warning:** Sign says when the season will probably end in the red.

After signings went live (24 December 2026):

- **Money warning:** stays as it is; it does not name the place needed.
- **The two starting clubs with squads too dear for their league** (one French, one Japanese): left as they are.
- **Staff and ground (Club 6):** build to the plan. Screenshots before it merges.
- **Five steps:** every part of the ground has five, each with its own worked-out benefit to earnings, injuries, recovery or development (the table is in the plan, PR 11). Staff keep levels 1 to 3.
- **Reputation:** better facilities add to the club's reputation and make signings easier.
- **The ground in 3D:** once the mechanics are set, with flags in the club's own colours (never a country's, never a crest).
- **A picture of the ground:** stadium and facility upgrades have a picture that shows progress, with a trophy cabinet, as players like to see their world evolve.

## Answers of 24 December 2026

- **Club history first:** the records, the Hall of Fame and the season-end paper come before Club 6. The wireframes were approved as drawn.
- **Watch, later:** a Decisions setting for how much plays itself (full auto, key moments, or moments as decisions). Watch's "Key Moments" speed becomes "Highlights" with it. Layout approved, to be built after club history and Club 6.
- **Lineouts from a corner kick** stay at 86%.

Later on 24 December 2026, the rest of the mechanics borrowed from other management games, each its own pull request in this order:

- **Ticket prices:** just Low, Normal and High, for the next match, not the season: a bigger crowd lifts morale. (The season's price first approved was replaced the same day.)
- **Staff & Ground's header** says Capacity for the crowd and what the ground holds (150 / 300).
- **Penalty calls:** as approved above (the Decisions setting in Watch, and "Highlights").
- **Club dilemmas:** build all eight. Six a season for adults and Juniors; three for Kids, with no money and only good results. New drawings in Career's style.
- **Partnerships:** clubs only, not the national side.
- **Merging:** each one is merged once every GitHub check is green, and the real screenshots are sent.

## Answers of 26 December 2026

- **Tactics:** "Formation should allow basic tactics ie attack, neutral, defence. Push via a certain area - left right central flanks. Pass v kick v run." They replace the four plans and the limit of two changes a half.
- **When they change:** at any time in a match being watched, from the next phase, with no limit.
- **Where they count:** Watch and Instant first, then matches you Play: how your own men line up, the ball still yours.
- **In a match you Play:** changed "on the pause menu" (shown that and a button beside Pause). "Tactics and skip should be above the sound toggles which should be smaller."
- **Formation:** Shape, Push and Style beside the pitch, the pitch redrawn to match. Chosen from two wireframes; the other had the push on the pitch alone.
- **Sliders:** "Look at alternative UI approaches for the right hand side selections. Sliders?" Shown four, he chose a knob on a line for each of the three, the usual game in the middle, and Both Flanks a small button by Push. The others were the way in's own slider three times, the push on the pitch, and a choice changed from either side.
- **Width:** "Have consistent width - use the bottom screenshot as the standard." The team page has the watched match's columns, margins and buttons at the top.
- **The way in:** one slider, Play, Watch, Instant, on Watch until moved, then his last choice, and Kick Off.
- **Players and Formation:** a toggle over the pitch. The bench is shorter to make room.
- **Out of position:** "Pick for me should show if out of position but net positive." The card says so with the gain, and Pick For Me does it for a gain or as cover, never to rest somebody.
- **Not Yet on The Call:** it says it drops Union Watch to 60, and that the Call comes again at 100.
- **Both jobs:** Squad and Table are the job's whose page you are on, as the title is.
- **Version:** a number at the foot of Settings, up by one with every change that goes live.
- **Scout:** "Pre match scout report to help decide on tactics." On the team page beside Players and Formation. A better scout at a club tells more; a national team has the whole report. One tap uses its plan.
- **Squad:** "From squad I should be able to click on the player and see them, their mood / profile and contract status. I should be ok to release from there or renew contract." Shown wireframes. A tap only shows them, and Release asks once more, as he let two players go by accident before.
- **Club, Team and Squad along the bottom:** "to free up screen space for each submenu." Shown two wireframes, A (small tabs with the way in and Kick Off beside them) and B (three wide tabs), then A built: "A: as in the picture". Contracts and Transfers are buttons on Squad, not a toggle, as they open pages of their own.

After playing several seasons, the same afternoon:

- **Crowds and money:** "they're not filling enough ... they should fill faster for overachievement, and that will drive revenue"; after a promotion or two he was "treading water financially". Beating the board's target should pay for about one big improvement a season, all the way up. Built as a following: more people for each place above the target, a few fewer for each below, kept from season to season. A mid-table club keeps its small profit, and a badly run one still gets into trouble.
- **Ticket prices:** "The money management piece from the ground ticket sales has gone missing. Put it behind the money button and facilities." A Ticket Prices button on Money, a Tickets view beside Facilities, and Match Day as it was. Then: "I found the existing ticket prices detail but could be more obvious": the price is on the Club page itself.
- **Skip Ahead:** "I could skip forward a number of years very quickly, which was a bit too far". Asked how, he picked "Every result, by itself". The season plays on by itself, every result shown for a couple of seconds, with pause, speed and stop; it stops for decisions and always at the season's end. (Not asked yet: that it carries on by itself once he has announced a nation's squad or continued from its window's end, as it does from a dilemma's answer; and that a team he picked himself plays only the first game.) Shown two wireframes. A is built first: the result, the last three and the table. B can take its place if he prefers it: one big result, his place, and a strip of W and L.
- **Decisions in a match being watched:** "Like the decisions element, would be good if that was more frequent, like pass out of scrum left or right with gains % increased by that sides wingers ability, freshness etc." Asked for a plan first, he was shown two looks in pictures, A (tap the side of the pitch) and B (buttons beside it, that side lit up), and approved the plan with look B: "I like it. Push." Your own scrum, a man through, and Scrum as a fourth choice at a penalty.
- **The national call:** never from a lower division. Only once the club is in the top division and has finished in the top four or won a trophy there.
- **Development:** "was okay". Left as it is.
- **Interviews:** "post match interview can help with team performance / reputation - every so often with questions to the media... the current interview button shows Q&A but with no real point to it", and "have an image or a few different ones for media, journos, bloggers etc". Told how it would work: after about one match in four, never on top of a team talk; each answer shows what it does first (morale, reputation, the next crowd or a player's mood); a bold answer comes back to him after the next result; the old Interview button goes. Shown two layouts, then the first of them, the big picture, on the real screens, he said yes (27 Dec 2026): live once its checks are green.
- **Training:** "Incorporate training ie the training individual games for focused player or team improvement". Shown a picture: "Yes build all". One session before each game, the five Skill Games or a Rest Day, for one player for good or the whole team for the next game; the coach can take it.

Later on 26 December 2026, a richer scenario and player management part for clubs. Layouts approved from pictures of the real screens, each stage its own pull request:

- **First version:** personality, mood and promises. Leaders and feuds later.
- **Personality:** always visible. It is called Character on screen, as the special skills are traits in the code.
- **At worst:** an unhappy player refuses a new contract, after a warning and a chance to put it right. Nobody asks to leave in the season.
- **Dilemmas:** up to nine a season, not six: six as now and up to three your own choices bring. From 8 cards to 24, a third answer where it is a real choice.
- **Pictures:** photos, as the squad portraits are, recoloured to the club, no faces, the player's own portrait beside the question. Career and Kids keep their drawings.

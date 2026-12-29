/* =========================================================
   How a page works, behind its ?, or Help with This Page in Menu on the pages with Manage's bar (src/ui-manage-nav.js) (the owner, 26 Dec 2026, on "You can put this back until the next game. Can change again in 5 games.": "Remove the subtext here. It can pop
   up as a hint if needed for the overall page otherwise it's clutter. Remove similar elsewhere and have a ? that a user can press if needed. For a first time user it can pop
   up as a hint").

   A page says what is: numbers, names, news, what a choice does, and on a button that cannot be pressed yet why not, in two or three words (phOff). It never says how it
   works. That is here, a page at a time (PAGE_HELP), by the id on the ? in the page's head (data-help):
   - rows: what the ? brings up, on the Key's own card (m-hkey, src/ui-coach.js): a word or two, and a line about it. Three to five of them, and nothing scrolls.
     on: a row (its third part) or a whole page only where it is true: Juniors' money never runs out, a board that only cheers.
   - hint: the one thing to know on a first look, a line or two. It comes up under the ? by itself, once a page on this device (settings.helped), a moment after the page
     does. It asks for nothing: the next press anywhere puts it away and still does what it was for (a press on the hint itself only puts it away, and so does a controller's X or Circle, which cannot be aimed past it: 28 Dec 2026), and so do a key, the page
     going and PH.up seconds. Never with Hints off in Settings (settings.coach, which goes with it), in a skill game, or with a card over the page; it waits for the next visit.
   Words about something in particular belong on it: the reason on the button, the sum in its row. Nothing here is needed to use a page.
   ========================================================= */
const PH = { after:650, up:9, wide:284 };              // ms the page has first; seconds a hint is up; px across, at most
const phMoves = () => clubMoves(clubJob, lgPick);   // who goes up and down from the league shown: nobody up from the top one, nobody down from the lowest
const phFull = () => clubMoneyBand(clubJob) === 'full', phJob = () => !clubKindBoard(clubJob) && !clubOwn(clubJob);
const PAGE_HELP = {
  // a club's staff and ground, and its match days (src/ui-club-works.js, src/ui-club-events.js)
  works:{ name:K_('Staff & Ground'), hint:K_('Staff are paid by the season. Facilities are paid for once.'), rows:[
    [K_('Staff##of a club'), K_('Paid every season. After a change they settle in for {0} games. Until your next game you can still change your mind.'), () => wkStaff(wkPick), () => [CLUBW.settle]],
    [K_('Facilities'), K_('Paid for once. A step takes a few games to build, or the summer. Every step adds to the upkeep.'), () => CLUB_GROUND.includes(wkPick)],
    [K_('Capacity'), K_('The higher your league, the more your ground holds.'), () => !wkStaff(wkPick)],
    [K_('Training Centre'), K_('Your players grow faster and higher, and pick up fewer knocks.'), () => CLUB_GROUND.includes(wkPick)],
    [K_('Academy Talent##the chance of one a summer'), K_('The chance of a much better youngster each summer.'), () => wkPick !== 'look'],
    [K_('Following##how many come, against the league’s usual crowd'), K_('Above the board’s target more people come. Below it, fewer.'), () => wkPick === 'look'],
    [K_('Reputation'), K_('Build, and win leagues. The better your name, the less players ask for, to join or to stay.')]] },
  tix:{ name:K_('Tickets'), rows:[
    [K_('Tickets'), K_('Dearer tickets bring fewer people, unless the ground is full. A small crowd dips the squad’s mood.')],
    [K_('Following##how many come, against the league’s usual crowd'), K_('Above the board’s target more people come. Below it, fewer.')],
    [K_('Capacity'), K_('The higher your league, the more your ground holds.')]] },
  day:{ name:K_('Fundraising'), hint:K_('Pick an idea for your next home game. Some bring in money, some lift the squad.'), on:() => !clubEventsWhy(clubJob), rows:[
    [K_('Tickets'), K_('Dearer tickets bring fewer people, unless the ground is full. A small crowd dips the squad’s mood.')],
    [K_('Ideas##for a match day'), K_('One for each home game. Then it rests for your next {0} home games.'), null, () => [CLUBE.rest]],
    [K_('Fundraising'), K_('Each once a season, and at least {0} games apart. The money comes in at once.'), null, () => [CLUBE.gap]]] },
  // its money, its board and its past (src/ui-club.js, src/ui-club-history.js)
  money:{ name:K_('Money'), hint:K_('The board wants the club out of the red at every season’s end.'), on:phFull, rows:[
    [K_('The Red##owing money'), K_('The board wants the club out of the red at every season’s end.'), phFull],
    [K_('Juniors'), K_('On Juniors the money never runs out.'), () => !phFull()],
    [K_('Season’s End##the money likely then'), K_('What you have now, with the games still to come counted in.'), phFull],
    [K_('Wages'), K_('No signing or renewal can take wages over the limit.'), () => phFull() && !clubFirstFree(clubJob)],
    [K_('Wages'), K_('Only your first free agent can go over the wage limit.'), () => phFull() && clubFirstFree(clubJob)],
    [K_('Crowds'), K_('Above the board’s target more people come. Below it, fewer.')],
    [K_('First Season'), K_('The board adds {0} over its home games.'), () => phFull() && !clubJob.last && !!clubJob.back && clubJob.stage !== 'close', () => [clubMoney(clubJob.back)]]] },
  leagues:{ name:K_('Leagues'), rows:[
    [K_('Up and Down##between leagues'), K_('At the season’s end the top {0} go up a league and the bottom {0} go down.'), () => phMoves().up && phMoves().down, () => [CLUB.up]],
    [K_('Up and Down##between leagues'), K_('The top league: the bottom {0} go down at the season’s end.'), () => !phMoves().up && phMoves().down, () => [CLUB.down]],
    [K_('Up and Down##between leagues'), K_('At the season’s end the top {0} go up. Nobody goes down from here.'), () => phMoves().up && !phMoves().down, () => [CLUB.up]],
    [K_('Average Rating'), K_('{0} for the clubs of this league.'), null, () => [lgRating(clubJob.chain[lgPick].k)]],
    [K_('Money a Season'), K_('A usual club of this league brings in {0}.'), () => clubHasMoney(clubJob), () => [clubMoney(clubUsual(clubJob, lgPick).income)]]] },
  board:{ name:K_('The Board'), hint:K_('Meet the board’s target and stay out of the red, and your job is safe.'), on:() => phJob() && phFull() && !clubJob.board.strikes, rows:[
    [K_('Target'), K_('On Minis the board only cheers.'), () => clubKindBoard(clubJob)],
    [K_('Target'), K_('Your own club: the board never sacks you.'), () => !clubKindBoard(clubJob) && clubOwn(clubJob)],
    [K_('Target'), K_('A warning stands: miss badly again, or end in the red, and you are out.'), () => phJob() && phFull() && clubJob.board.strikes > 0],
    [K_('Target'), K_('A warning stands: miss badly again and you are out.'), () => phJob() && !phFull() && clubJob.board.strikes > 0],
    [K_('Target'), K_('Miss a target badly, or end a season in the red, twice and you are out.'), () => phJob() && !(clubJob.board.strikes > 0) && phFull()],
    [K_('Target'), K_('Miss the target badly twice and you are out.'), () => phJob() && !(clubJob.board.strikes > 0) && !phFull()],
    [K_('Union Watch'), K_('A top-four finish in this league fills it, and a national team asks you to coach it.'), () => !headCoach && clubYour(clubJob) === clubJob.chain.length - 1],
    [K_('Union Watch'), K_('Up to {0} in this league. A top-four finish in the top one makes it 100, and a national team calls.'), () => !headCoach && clubYour(clubJob) < clubJob.chain.length - 1, () => [clubUwMost(clubYour(clubJob), clubJob.chain.length)]]] },
  history:{ name:K_('History'), rows:[
    [K_('Records'), K_('From the games you have coached here.')],
    [K_('Hall of Fame'), K_('The best three at each shirt, from players who leave with {0} games or more.'), null, () => [HALL.games]]] },
  // players in and out (src/ui-club-market.js, src/ui-club-deals.js) and the club's sponsors (src/ui-club-sponsors.js)
  market:{ name:K_('Transfers'), hint:K_('Pick a position, then tap a player to see them beside your best.'), rows:[
    [K_('Search##for players'), K_('A better scout and reputation: more players, from further away.')],
    [K_('Shortlist##of players'), K_('Up to {0}, at any time. After {1} of your games there, a young player’s potential is certain.'), null, () => [CLUBX.most, CLUBX.watch]],
    [K_('Fees'), K_('A fee now, and then a wage. A player wants more to drop a level.'), () => !phFull()],
    [K_('Fees'), K_('A fee now, and then a wage, more to drop a level. No signing can go over the wage limit.'), () => phFull() && clubJob.funds >= 0 && !clubFirstFree(clubJob)],
    [K_('Fees'), K_('A fee now, and then a wage, more to drop a level. Only your first free agent can go over the wage limit.'), () => phFull() && clubJob.funds >= 0 && clubFirstFree(clubJob)],
    [K_('The Red##owing money'), K_('Free agents only, and only to keep {0} players.'), () => phFull() && clubJob.funds < 0, () => [CLUBM.min]],
    [K_('Bids##for your players'), K_('Ask for more once: they pay it, or walk away. Say no and the player stays, but may have something to say.')],
    [K_('The Window##when players can be signed'), K_('Open in the summer and halfway through a season. There are free agents only then.')]] },
  deals:{ name:K_('Contracts'), hint:K_('Tap a player to see their contract. Nothing changes until you press a button.'), rows:[
    [K_('Renew##a contract'), K_('In the last season of a contract you can add a year or two.')],
    [K_('Release##let a player go'), K_('It costs half the wages left. The squad needs at least {0} players.'), null, () => [CLUBM.min]],
    [K_('Ending##contracts'), K_('In the summer you decide who stays. You can change it until the season starts.')],
    [K_('Mood'), K_('An unhappy player may not sign a new contract.')]] },
  sponsors:{ name:K_('Sponsors'), hint:K_('Three places to fill. Each offer pays in its own way.'), on:() => !clubSponsorsWhy(clubJob), rows:[
    [K_('Steady##a sponsor’s offer'), K_('The same every season.')],
    [K_('Win Bonus'), K_('Less for certain, more for every win.')],
    [K_('Big Finish'), K_('Less for certain, more for the top half, and more again for the top three.')],
    [K_('Ask for More##of a sponsor'), K_('Once for each offer. A big ask can end the offer.')],
    [K_('When##a sponsor signs'), K_('Sponsors sign between the season’s end and the first game.')]] },
  // Skip Ahead, a club's and a nation's (src/ui-club.js, src/ui-coach.js)
  skip:{ name:K_('Skip Ahead'), hint:K_('Game by Game plays the season on. Each result waits for you.'), rows:[
    [K_('Next Game##the next league game'), K_('Pick For Me picks the team, and the result comes at once.')],
    [K_('Game by Game##skip ahead'), K_('Every result, one at a time, until a dilemma, the transfers or the season’s end.')],
    [K_('Big Games##what Automatic stops for'), K_('It stops once before a game with your rival, or one that could settle your season.')],
    [K_('Your Own Team##one you picked yourself'), K_('It plays the first game. After that, Pick For Me picks.')],
    [K_('Sponsors'), K_('A sponsor’s place left free goes to its Steady offer.'), () => clubHasMoney(clubJob) && !clubSponsorsWhy(clubJob) && CLUB_SLOTS.some(s => !clubSponsorOf(clubJob, s))]] },
  nskip:{ name:K_('Skip Ahead'), hint:K_('Test by Test plays the window on. Each result waits for you.'), rows:[
    [K_('Next Test'), K_('Pick For Me picks the team, and the result comes at once.')],
    [K_('Test by Test##skip ahead'), K_('Every result, one at a time, to the end of the window.')],
    [K_('Your Own Team##one you picked yourself'), K_('It plays the first Test. After that, Pick For Me picks.')]] },
  // the summer, a club's and a nation's (src/ui-coach.js)
  close:{ name:K_('Close Season'), hint:K_('Contracts, transfers, sponsors and staff: see to them here, before the new season.'), on:() => phFull(), rows:[
    [K_('Contracts'), K_('Those that have run out leave at Start Season, unless you renew them.'), () => clubHasMoney(clubJob)],
    [K_('Transfers'), K_('Open until you start the season. Bids for your players end then too.'), () => clubHasMoney(clubJob)],
    [K_('Staff & Ground'), K_('Each can move one level a summer.'), () => clubHasMoney(clubJob)],
    [K_('Under-20s'), K_('Promote up to 3. At 21, any not promoted leave.')],
    [K_('Full Squad'), K_('With no room left, each promotion means releasing a player.')]] },
  nclose:{ name:K_('Close Season'), hint:K_('Promote your best youngsters here, then start the new year.'), rows:[
    [K_('Under-20s'), K_('Promote up to 3. At 21, any not promoted leave.')],
    [K_('Full Squad'), K_('With no room left, each promotion means releasing a player.')],
    [K_('Academy'), K_('New youngsters come at Start Year, to make {0}.'), null, () => [HC.pool]]] },
  // the session before a game, a club's and a nation's (src/ui-club-train.js)
  train:{ name:K_('Training'), hint:K_('One session before each game. Play it yourself, or let the coach take it.'), rows:[
    [K_('One Session##of training'), K_('One before each game. It is spent once the game starts, even if you leave it.')],
    [K_('One Player'), K_('The gain is for good, up to their potential and what they can reach here.')],
    [K_('Whole Team'), K_('A lift for the next game only.')],
    [K_('Coach Takes It##the training, without you'), K_('One star or two. Play it yourself for three.')],
    [K_('Skip Ahead'), K_('The coach trains the player you picked last, for one star. At their limit, somebody else.')]] },
  // the team page's two other views (src/ui-coach-tactics.js, src/ui-coach-scout.js); its first has the Key
  tactics:{ name:K_('Tactics'), hint:K_('Move a slider and the pitch shows how the team will play.'), rows:[
    [K_('Shape##how a team lines up'), K_('Attack brings more line breaks for both sides. Defence brings fewer.')],
    [K_('Push##where a team attacks'), K_('Where more of the ball goes. Their weak side is the place. Both Flanks: more line breaks, more knock-ons.')],
    [K_('Style##how a team attacks'), K_('Kick for more territory and less of the ball. Run for fewer knock-ons and fewer line breaks.')],
    [K_('Play##a match you play yourself'), K_('Your own players line up for it. The rest is up to you.')]] },
  scout:{ name:K_('Scout Report'), hint:K_('What your scout knows about them. A better scout tells you more.'), on:() => hcIsClub(hcJob()) && clubHasMoney(clubJob), rows:[
    [K_('Weak Side##of the other team'), K_('Push that way and you find more space.')],
    [K_('Use This Plan'), K_('Sets the shape, push and style your scout would pick.')],
    [K_('A Better Scout'), K_('Level 2 names their stars, 3 picks your shape, 4 your style, and 5 says what the plan is worth.'), () => hcIsClub(hcJob()) && clubHasMoney(clubJob)]] },
  // outside Manage (src/duel.js, src/ui-menus.js)
  duel:{ name:K_('Skills Duel'), rows:[
    [K_('One Phone'), K_('Passed between you, a go each.')],
    [K_('Games'), K_('Drawn at random. You both play the same version of each.'), () => !sduelOne],
    [K_('The Game##one skill game for two'), K_('One go each, at the same version of it.'), () => !!sduelOne]] },
};

/* ---------- the card ---------- */
const phRows = id => PAGE_HELP[id].rows.filter(r => !r[2] || r[2]()).map(([k, line, , vals]) => `<li><b data-fit="wrap">${T_(k)}</b><span>${T_(line, ...(vals ? vals() : []))}</span></li>`).join('');
/* The ? pressed: from is the button, which has the focus back at Close. */
function phOpen(id, from) {
  phShut(); if (!PAGE_HELP[id]) return false;
  return hcKeyCard(id === 'duel' && sduelOne ? T_(PRACTICE_DRILLS.find(x => x.id === sduelOne).name) : T_(PAGE_HELP[id].name), phRows(id), from, 'ph-rows');
}
document.addEventListener('click', e => { const b = e.target && e.target.closest ? e.target.closest('[data-help]') : null; if (b) phOpen(b.dataset.help, b); });   // the one hold for a page just up is the document's (src/career-life.js), so nothing more is asked of the tap here

/* ---------- the first time ---------- */
let phWait = 0, phTimer = 0;                           // a page just up, its hint still to come; the one that is up
/* A page is up (showScreen, src/ui-match.js), or another view of it. */
function phUp(id) { phShut(); clearTimeout(phWait); phWait = setTimeout(() => phFirst(id), PH.after); }
function phFirst(id) {
  const s = $(id), bar = !!s && !s.hidden && s.classList.contains('has-bar'), b = s && !s.hidden && s.querySelector ? s.querySelector(bar ? '[data-mn-menu]' : '[data-help]') : null, p = !b || !b.dataset ? '' : bar ? mnHelpId(id) : b.dataset.help, H = PAGE_HELP[p];   // under the ?, or over Menu, which has it on the pages with the bar (src/ui-manage-nav.js)
  if (!H || !H.hint || (H.on && !H.on()) || !b.getClientRects().length || !settings.coach || practice || settings.helped.includes(p) || [...document.querySelectorAll('.modal')].some(m => !m.hidden)) return;
  settings.helped.push(p); save();
  const h = $('ph-hint'), r = b.getBoundingClientRect(), side = Math.max(8, innerWidth - r.right - 6), wide = Math.min(PH.wide, bar ? innerWidth - r.left - 16 : innerWidth - side - 8);
  h.textContent = T_(H.hint); h.style.width = wide + 'px'; h.classList.toggle('over', bar); if (bar) { h.style.right = h.style.top = ''; h.style.left = (r.left + 8) + 'px'; h.style.bottom = (innerHeight - r.top + 11) + 'px'; } else { h.style.left = h.style.bottom = ''; h.style.right = side + 'px'; h.style.top = (r.bottom + 11) + 'px'; }
  h.style.setProperty('--at', Math.round(innerWidth - side - r.left - r.width/2 - 7) + 'px');   // its point, under the middle of the ?
  h.hidden = false; clearTimeout(phTimer); phTimer = setTimeout(phShut, PH.up*1000);
}
function phShut() { const h = $('ph-hint'); if (!h || h.hidden) return; clearTimeout(phTimer); h.hidden = true; }
document.addEventListener('pointerdown', e => { if (!(e.target && e.target.id === 'ph-hint')) phShut(); }, true);   // before the press does what it is for
$('ph-hint').addEventListener('click', phShut);
document.addEventListener('keydown', phShut, true);
if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('resize', phShut);

/* A button that cannot be pressed yet: there all the same, dashed, with what it would do and in a few words why not or when (the owner: a line beside it was clutter). */
const phOff = (name, why) => `<button class="btn ph-off" disabled><span class="mk-go" data-hfit>${name}</span><span class="hsub" data-hfit="11">${why}</span></button>`;
